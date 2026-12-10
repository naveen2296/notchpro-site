"use client";

import { useEffect, useRef, useState } from "react";
import type { MouseEvent } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useScroll, useSpring } from "motion/react";
import { ArrowUpRight, Check, Command, MessageSquare, Terminal, X } from "lucide-react";
import { NAV, SITE, asset } from "@/lib/site";
import { onIslandNotice } from "@/lib/islandBus";
import type { ActivityKind, Notice } from "@/components/island/activities";
import { ProductIsland } from "@/components/island/ProductIsland";
import { ONYX } from "@/components/island/themes";
import { openPalette } from "@/components/palette/SitePalette";

// The site's menu is a NotchPro island: a small glass pill on the top edge that shows where you are and how far
// you've read, and pops notices (try Run in the developer section). Click it and it grows, from its own shape,
// into a full-screen menu.
//
// No flicker: the pill never moves while the menu is open (the menu grows out of it and shrinks back onto it), the
// page behind keeps its place when the scrollbar goes away (see html[data-menu-open] in globals.css), and a link
// to another page keeps the menu up until that page is in, so the old page never flashes on the way out.

const SPRING = { type: "spring", stiffness: 340, damping: 30, mass: 0.9 } as const;
const PAGE_LABEL: Record<string, string> = {
  "/": "NotchPro",
  "/features": "Features",
  "/developers": "Developers",
  "/changelog": "Changelog",
  "/support": "Support",
  "/privacy": "Privacy",
};
const MENU_ACTS: ActivityKind[] = ["music", "timer", "download", "cat", "message", "charging"];

/** Where the pill sat when the menu opened, as clip-path insets from the window's edges. */
type Origin = { top: number; right: number; bottom: number; left: number; r: number };

function lockScroll() {
  const html = document.documentElement;
  // The scrollbar goes away while the menu is open; padding the page by its width keeps everything still.
  html.style.setProperty("--lock-gap", `${Math.max(0, window.innerWidth - html.clientWidth)}px`);
  html.dataset.menuOpen = "";
}

function unlockScroll() {
  const html = document.documentElement;
  delete html.dataset.menuOpen;
  html.style.removeProperty("--lock-gap");
}

function useSectionLabel(pathname: string) {
  const [label, setLabel] = useState(PAGE_LABEL[pathname] ?? "NotchPro");
  useEffect(() => {
    const base = PAGE_LABEL[pathname] ?? "NotchPro";
    const update = () => {
      let current = base;
      const line = window.innerHeight * 0.45;
      for (const m of Array.from(document.querySelectorAll<HTMLElement>("[data-island]"))) if (m.getBoundingClientRect().top <= line) current = m.dataset.island || base;
      setLabel(current);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [pathname]);
  return label;
}

function MenuIsland() {
  const [i, setI] = useState(0);
  useEffect(() => {
    const id = window.setInterval(() => setI((x) => (x + 1) % MENU_ACTS.length), 2600);
    return () => window.clearInterval(id);
  }, []);
  return <ProductIsland state={{ mode: "activity", kind: MENU_ACTS[i] }} theme={ONYX} shape="pill" />;
}

export function NavIsland() {
  const raw = usePathname() || "/";
  const pathname = raw.length > 1 ? raw.replace(/\.html$/, "").replace(/\/+$/, "") || "/" : raw;
  const label = useSectionLabel(pathname);
  const [open, setOpen] = useState(false);
  const [origin, setOrigin] = useState<Origin | null>(null);
  const [notice, setNotice] = useState<Notice | null>(null);
  const [vw, setVw] = useState(1440);
  const [hot, setHot] = useState<number | null>(null);
  const pillEl = useRef<HTMLButtonElement>(null);
  const noticeTimer = useRef<number | undefined>(undefined);
  const leaveTimer = useRef<number | undefined>(undefined);
  const isOpen = useRef(false);
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 24 });

  useEffect(() => {
    const f = () => setVw(window.innerWidth);
    f();
    window.addEventListener("resize", f);
    return () => window.removeEventListener("resize", f);
  }, []);

  // A new page is in: once it has painted (two frames, so its own start-up work doesn't eat the animation), the
  // menu shrinks back onto the pill and shows it.
  useEffect(() => {
    window.clearTimeout(leaveTimer.current);
    let inner = 0;
    const outer = requestAnimationFrame(() => (inner = requestAnimationFrame(() => setOpen(false))));
    return () => {
      cancelAnimationFrame(outer);
      cancelAnimationFrame(inner);
    };
  }, [pathname]);
  useEffect(() => unlockScroll, []);

  useEffect(
    () =>
      onIslandNotice((n) => {
        setNotice(n);
        window.clearTimeout(noticeTimer.current);
        noticeTimer.current = window.setTimeout(() => setNotice(null), 4200);
      }),
    [],
  );

  useEffect(() => {
    isOpen.current = open;
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const pill = notice ? { w: 380, h: 64, r: 26 } : { w: 250, h: 40, r: 20 };
  const pw = Math.min(pill.w, vw - 24);

  const openMenu = () => {
    // Measure the pill before the scrollbar goes, so the menu starts exactly on top of it.
    const b = pillEl.current?.getBoundingClientRect();
    if (b) setOrigin({ top: Math.max(0, b.top), right: window.innerWidth - b.right, bottom: window.innerHeight - b.bottom, left: b.left, r: pill.r });
    lockScroll();
    setOpen(true);
  };

  // Same page: just close. Another page: stay up until it's in (see the pathname effect above), with a fallback in case
  // the visit never happens (a new tab, say).
  const leaveTo = (href: string) => (e: MouseEvent<HTMLAnchorElement>) => {
    if (href === pathname || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return setOpen(false);
    window.clearTimeout(leaveTimer.current);
    leaveTimer.current = window.setTimeout(() => setOpen(false), 2500);
  };

  // The full-screen menu grows out of the pill's own shape and shrinks back onto it.
  const o = origin ?? { top: 0, right: (vw - pw) / 2, bottom: 900 - pill.h, left: (vw - pw) / 2, r: pill.r };
  const from = `inset(${o.top}px ${o.right}px ${o.bottom}px ${o.left}px round 0px 0px ${o.r}px ${o.r}px)`;
  const to = "inset(0px 0px 0px 0px round 0px 0px 0px 0px)";
  const EASE = [0.76, 0, 0.24, 1] as const;

  return (
    <>
      <div className="pointer-events-none fixed inset-x-0 top-0 z-50 flex justify-center px-3" style={{ right: "var(--lock-gap, 0px)" }}>
        <motion.button
          ref={pillEl}
          aria-label={notice ? notice.title : `Open the menu. You're at: ${label}`}
          aria-expanded={open}
          onClick={openMenu}
          initial={{ y: -60 }}
          animate={{ y: 0, width: pw, height: pill.h, borderBottomLeftRadius: pill.r, borderBottomRightRadius: pill.r }}
          transition={SPRING}
          className="pointer-events-auto relative overflow-hidden text-left text-[#f5f5f7]"
          style={{
            background: "linear-gradient(180deg, rgba(10,10,11,.82), rgba(22,22,24,.72))",
            backdropFilter: "blur(22px) saturate(180%)",
            WebkitBackdropFilter: "blur(22px) saturate(180%)",
            boxShadow: "0 20px 50px -16px rgba(0,0,0,.85), inset 0 -1px 0 rgba(255,255,255,.22), inset 1px 0 0 rgba(255,255,255,.06), inset -1px 0 0 rgba(255,255,255,.06)",
          }}
        >
          <AnimatePresence mode="popLayout" initial={false}>
            {notice ? (
              <motion.span key="n" role="status" className="absolute inset-0 flex items-center gap-3 px-4" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0, transition: { delay: 0.1 } }} exit={{ opacity: 0 }}>
                <span className="grid size-9 shrink-0 place-items-center rounded-[12px]" style={{ background: `color-mix(in srgb, ${notice.accent ?? "#f5f5f7"} 22%, transparent)`, color: notice.accent ?? "#f5f5f7" }}>
                  {notice.icon === "terminal" ? <Terminal size={18} /> : notice.icon === "message" ? <MessageSquare size={18} /> : <Check size={18} />}
                </span>
                <span className="min-w-0 leading-tight">
                  <span className="block truncate text-[14px] font-semibold">{notice.title}</span>
                  {notice.message && <span className="block truncate text-[12px] text-white/60">{notice.message}</span>}
                </span>
              </motion.span>
            ) : (
              <motion.span key="r" className="absolute inset-0 flex items-center gap-3 px-3.5" initial={{ opacity: 0 }} animate={{ opacity: 1, transition: { delay: 0.1 } }} exit={{ opacity: 0 }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={asset("/icon.svg")} alt="" width={20} height={20} className="rounded-[4.5px]" />
                <span className="relative flex-1 overflow-hidden text-[13px] font-medium">
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.span key={label} className="block truncate" initial={{ y: 12, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -12, opacity: 0 }} transition={{ duration: 0.25 }}>
                      {label}
                    </motion.span>
                  </AnimatePresence>
                </span>
                <span className="relative h-[4px] w-[34px] overflow-hidden rounded-full bg-white/15">
                  <motion.span className="absolute inset-y-0 left-0 w-full origin-left rounded-full bg-white" style={{ scaleX: progress }} />
                </span>
                <span className="flex flex-col gap-[3px] pl-1" aria-hidden>
                  <span className="block h-[1.5px] w-3.5 rounded-full bg-white/80" />
                  <span className="block h-[1.5px] w-2.5 rounded-full bg-white/80" />
                </span>
              </motion.span>
            )}
          </AnimatePresence>
        </motion.button>
      </div>

      <AnimatePresence onExitComplete={() => !isOpen.current && unlockScroll()}>
        {open && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            className="fixed inset-0 z-[90] overflow-y-auto overflow-x-hidden overscroll-contain text-white"
            // It starts as the pill and fades in over it (so the pill's label melts away instead of blinking out),
            // and on the way back it lands on the pill and fades, showing the pill that waited underneath.
            initial={{ clipPath: from, opacity: 0 }}
            animate={{ clipPath: to, opacity: 1, transition: { clipPath: { duration: 0.75, ease: EASE }, opacity: { duration: 0.18, ease: "linear" } } }}
            exit={{ clipPath: from, opacity: 0, transition: { clipPath: { duration: 0.6, ease: EASE, delay: 0.1 }, opacity: { duration: 0.16, ease: "linear", delay: 0.56 } } }}
            style={{ background: "radial-gradient(60% 55% at 70% 0%, rgba(255,255,255,.10), transparent 70%), radial-gradient(40% 40% at 0% 100%, rgba(255,255,255,.06), transparent 70%), #060607" }}
          >
            <div className="absolute inset-0 opacity-[0.06] [background-image:linear-gradient(rgba(255,255,255,.7)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.7)_1px,transparent_1px)] [background-size:80px_80px]" aria-hidden />
            <div className="relative mx-auto flex min-h-full w-full max-w-[1560px] flex-col px-[clamp(20px,3.5vw,56px)] pb-10 pt-6">
              <div className="flex items-center justify-between">
                <Link href="/" onClick={leaveTo("/")} className="flex items-center gap-2.5 text-[16px] font-semibold">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={asset("/icon.svg")} alt="" width={30} height={30} className="rounded-[7px]" />
                  NotchPro
                </Link>
                <button onClick={() => setOpen(false)} className="flex h-11 items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-5 text-[14px] transition hover:bg-white/[0.12]" aria-label="Close the menu">
                  Close <X size={16} />
                </button>
              </div>

              <div className="mt-[4vh] grid flex-1 gap-8 sm:mt-[6vh] lg:grid-cols-[1.4fr_1fr] lg:gap-12">
                <nav aria-label="Main" onMouseLeave={() => setHot(null)}>
                  <ul>
                    {NAV.map((n, k) => {
                      const active = n.href === "/" ? pathname === "/" : pathname.startsWith(n.href);
                      return (
                        <li key={n.href} className="overflow-hidden border-b border-white/[0.08]">
                          <motion.div initial={{ y: "100%" }} animate={{ y: 0, transition: { delay: 0.28 + k * 0.05, duration: 0.8, ease: [0.16, 1, 0.3, 1] } }} exit={{ y: "100%", transition: { duration: 0.3 } }}>
                            <Link
                              href={n.href}
                              onClick={leaveTo(n.href)}
                              onMouseEnter={() => setHot(k)}
                              className="group flex items-baseline gap-3 py-[clamp(8px,1.4vh,16px)] transition-opacity duration-300 sm:gap-5"
                              style={{ opacity: hot === null || hot === k ? 1 : 0.28 }}
                            >
                              <span className="w-6 shrink-0 font-mono text-[12px] text-white/40 sm:w-8">{String(k + 1).padStart(2, "0")}</span>
                              <span className="font-display text-[clamp(40px,6.2vw,96px)] font-bold leading-[0.95] tracking-[-0.055em] transition-transform duration-500 ease-[cubic-bezier(.16,1,.3,1)] group-hover:translate-x-4">
                                {n.label}
                              </span>
                              {active && <span className="rounded-full bg-white px-2.5 py-0.5 font-mono text-[10.5px] font-semibold text-black">HERE</span>}
                              <span className="ml-auto hidden text-[14px] text-white/45 sm:block">{n.hint}</span>
                              <ArrowUpRight size={26} className="shrink-0 -translate-x-2 opacity-0 transition-all duration-500 group-hover:translate-x-0 group-hover:opacity-100" />
                            </Link>
                          </motion.div>
                        </li>
                      );
                    })}
                  </ul>
                </nav>

                <motion.aside initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0, transition: { delay: 0.45, duration: 0.8 } }} exit={{ opacity: 0 }} className="flex flex-col gap-4">
                  <div className="glass relative hidden min-h-[240px] place-items-center overflow-hidden rounded-[32px] sm:grid">
                    <div aria-hidden className="absolute inset-0 bg-[radial-gradient(60%_70%_at_50%_30%,rgba(255,255,255,.12),transparent_70%)]" />
                    <div className="relative lg:scale-[1.25]">
                      <MenuIsland />
                    </div>
                    <span className="absolute bottom-4 font-mono text-[11px] uppercase tracking-[0.16em] text-white/40">Live on the island</span>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      onClick={() => {
                        setOpen(false);
                        window.setTimeout(() => openPalette(), 450);
                      }}
                      className="glass flex flex-col items-start gap-6 rounded-[26px] p-5 text-left transition hover:bg-white/[0.08]"
                    >
                      <Command size={22} />
                      <span>
                        <span className="block text-[16px] font-semibold">Command palette</span>
                        <span className="text-[13px] text-white/50">Ctrl Shift Space</span>
                      </span>
                    </button>
                    <a href={SITE.newIssueUrl} className="glass flex flex-col items-start gap-6 rounded-[26px] p-5 transition hover:bg-white/[0.08]">
                      <MessageSquare size={22} />
                      <span>
                        <span className="block text-[16px] font-semibold">Report a problem</span>
                        <span className="text-[13px] text-white/50">GitHub issues</span>
                      </span>
                    </a>
                  </div>
                  <a href={SITE.storeUrl} className="btn btn-primary w-full justify-between">
                    Get it from the Microsoft Store <ArrowUpRight size={18} />
                  </a>
                  <div className="flex justify-between font-mono text-[11.5px] text-white/35">
                    <span>v{SITE.version}</span>
                    <span>No account · No ads · No tracking</span>
                  </div>
                </motion.aside>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
