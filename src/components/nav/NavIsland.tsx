"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useScroll, useSpring } from "motion/react";
import { ArrowUpRight, Check, MessageSquare, Terminal } from "lucide-react";
import { NAV, SITE, asset } from "@/lib/site";
import { onIslandNotice } from "@/lib/islandBus";
import type { Notice } from "@/components/island/activities";

// The site's navigation is a NotchPro island: it hugs the top edge, shows where you are and how far you've
// read, opens into the menu when you point at it, and pops notices (try "Run" in the developer section).

const SPRING = { type: "spring", stiffness: 340, damping: 30, mass: 0.9 } as const;

const PAGE_LABEL: Record<string, string> = {
  "/": "NotchPro",
  "/features": "Features",
  "/developers": "Developers",
  "/changelog": "Changelog",
  "/support": "Support",
  "/privacy": "Privacy",
};

function useSectionLabel(pathname: string) {
  const [label, setLabel] = useState(PAGE_LABEL[pathname] ?? "NotchPro");
  useEffect(() => {
    const base = PAGE_LABEL[pathname] ?? "NotchPro";
    const update = () => {
      const marks = Array.from(document.querySelectorAll<HTMLElement>("[data-island]"));
      let current = base;
      const line = window.innerHeight * 0.45;
      for (const m of marks) if (m.getBoundingClientRect().top <= line) current = m.dataset.island || base;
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

export function NavIsland() {
  // With trailingSlash the path can be "/privacy/"; compare without the slash.
  const raw = usePathname() || "/";
  // The Store links open /privacy.html and /support.html: treat them as /privacy and /support.
  const pathname = raw.length > 1 ? raw.replace(/\.html$/, "").replace(/\/+$/, "") || "/" : raw;
  const label = useSectionLabel(pathname);
  const [open, setOpen] = useState(false);
  const [notice, setNotice] = useState<Notice | null>(null);
  const [booted, setBooted] = useState(false);
  const [vw, setVw] = useState(1440);
  const closeTimer = useRef<number | undefined>(undefined);
  const noticeTimer = useRef<number | undefined>(undefined);
  const root = useRef<HTMLDivElement>(null);
  const navRef = useRef<HTMLElement>(null);
  // On the home page the hero's own island owns the top edge; the menu drops in once it scrolls away.
  const [heroOwnsTop, setHeroOwnsTop] = useState(false);
  useEffect(() => {
    const hero = document.querySelector("[data-hero-notch]");
    if (!hero) return;
    const io = new IntersectionObserver(([e]) => setHeroOwnsTop(e.intersectionRatio > 0.35), { threshold: [0, 0.35, 1] });
    io.observe(hero);
    return () => {
      io.disconnect();
      setHeroOwnsTop(false);
    };
  }, [pathname]);
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 24 });

  useEffect(() => {
    const t = window.setTimeout(() => setBooted(true), 350);
    const onResize = () => setVw(window.innerWidth);
    onResize();
    window.addEventListener("resize", onResize);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  // Close the menu when the page changes.
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setOpen(false);
  }

  useEffect(
    () =>
      onIslandNotice((n) => {
        setOpen(false);
        setNotice(n);
        window.clearTimeout(noticeTimer.current);
        noticeTimer.current = window.setTimeout(() => setNotice(null), 4200);
      }),
    [],
  );

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const onDown = (e: PointerEvent) => {
      if (root.current && !root.current.contains(e.target as Node)) setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onDown);
    };
  }, [open]);

  // Open on a deliberate hover (not when the mouse just passes on its way to the browser's tabs).
  const enter = useCallback((e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    window.clearTimeout(closeTimer.current);
    closeTimer.current = window.setTimeout(() => setOpen(true), 320);
  }, []);
  const leave = useCallback((e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    closeTimer.current = window.setTimeout(() => setOpen(false), 260);
  }, []);

  const mode = open ? "open" : notice ? "notice" : "rest";
  const size = mode === "open" ? { w: 560, h: 292 } : mode === "notice" ? { w: 380, h: 64 } : { w: booted ? 236 : 120, h: 38 };
  const r = mode === "open" ? 30 : mode === "notice" ? 26 : 19;

  return (
    <div ref={root} className="pointer-events-none fixed inset-x-0 top-0 z-50 flex justify-center px-3">
      <motion.nav
        ref={navRef}
        aria-label="Main"
        onPointerEnter={enter}
        onPointerLeave={leave}
        initial={{ y: -60 }}
        animate={{
          y: heroOwnsTop && !notice ? -70 : 0,
          width: Math.min(size.w, vw - 24),
          height: size.h,
          borderBottomLeftRadius: r,
          borderBottomRightRadius: r,
        }}
        transition={SPRING}
        className="pointer-events-auto relative overflow-hidden text-[#f2f3fb]"
        style={{
          // Liquid glass: see-through, frosted and saturated, with a bright lower rim where light catches it.
          background:
            "radial-gradient(120% 90% at 50% 0%, rgba(255,255,255,.08), transparent 60%), linear-gradient(180deg, rgba(16,17,40,.58), rgba(12,13,32,.46))",
          backdropFilter: "blur(24px) saturate(200%) brightness(1.05)",
          WebkitBackdropFilter: "blur(24px) saturate(200%) brightness(1.05)",
          boxShadow:
            "0 24px 60px -18px rgba(0,0,0,.75), inset 0 -1px 0 rgba(255,255,255,.28), inset 1px 0 0 rgba(255,255,255,.08), inset -1px 0 0 rgba(255,255,255,.08), inset 0 -14px 24px -18px rgba(180,170,255,.35)",
        }}
      >
        <AnimatePresence mode="popLayout" initial={false}>
          {mode === "rest" && (
            <motion.button
              key="rest"
              onClick={() => setOpen(true)}
              aria-expanded={false}
              aria-label={`Open menu. You're at: ${label}`}
              className="absolute inset-0 flex items-center gap-3 px-3.5"
              initial={{ opacity: 0, filter: "blur(4px)" }}
              animate={{ opacity: 1, filter: "blur(0px)", transition: { delay: 0.1, duration: 0.3 } }}
              exit={{ opacity: 0, transition: { duration: 0.12 } }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={asset("/icon.svg")} alt="" width={20} height={20} className="rounded-[12px]" />
              <span className="relative flex-1 overflow-hidden text-left text-[13px] font-medium">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.span
                    key={label}
                    className="block truncate"
                    initial={{ y: 12, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: -12, opacity: 0 }}
                    transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                  >
                    {label}
                  </motion.span>
                </AnimatePresence>
              </span>
              <span className="relative h-[4px] w-[38px] overflow-hidden rounded-full bg-white/15">
                <motion.span
                  className="absolute inset-y-0 left-0 w-full origin-left rounded-full bg-[linear-gradient(90deg,#6ef5ff,#8f7cff,#ff5ac8)]"
                  style={{ scaleX: progress }}
                />
              </span>
            </motion.button>
          )}

          {mode === "notice" && notice && (
            <motion.div
              key="notice"
              role="status"
              className="absolute inset-0 flex items-center gap-3 px-4"
              initial={{ opacity: 0, y: 8, filter: "blur(6px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)", transition: { delay: 0.1, duration: 0.35 } }}
              exit={{ opacity: 0, transition: { duration: 0.12 } }}
            >
              <span
                className="grid size-9 shrink-0 place-items-center rounded-[32%]"
                style={{ background: `color-mix(in srgb, ${notice.accent ?? "#6ef5ff"} 22%, transparent)`, color: notice.accent ?? "#6ef5ff" }}
              >
                {notice.icon === "terminal" ? <Terminal size={18} /> : notice.icon === "message" ? <MessageSquare size={18} /> : <Check size={18} />}
              </span>
              <span className="min-w-0 leading-tight">
                <span className="block truncate text-[14px] font-semibold">{notice.title}</span>
                {notice.message && <span className="block truncate text-[12px] text-white/60">{notice.message}</span>}
              </span>
            </motion.div>
          )}

          {mode === "open" && (
            <motion.div
              key="open"
              className="absolute inset-0 flex flex-col p-3 pt-3.5"
              initial={{ opacity: 0, y: 10, filter: "blur(6px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)", transition: { delay: 0.12, duration: 0.35, ease: [0.16, 1, 0.3, 1] } }}
              exit={{ opacity: 0, y: -6, transition: { duration: 0.12 } }}
            >
              <div className="grid flex-1 grid-cols-2 gap-1.5 sm:grid-cols-3">
                {NAV.map((n, i) => {
                  const active = n.href === "/" ? pathname === "/" : pathname.startsWith(n.href);
                  return (
                    <motion.div
                      key={n.href}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0, transition: { delay: 0.14 + i * 0.03 } }}
                    >
                      <Link
                        href={n.href}
                        onClick={() => setOpen(false)}
                        className={`group flex h-full flex-col justify-between rounded-[26px] p-3 transition-colors ${
                          active ? "bg-white/[0.14] shadow-[inset_0_1px_0_rgba(255,255,255,.2)]" : "bg-white/[0.05] hover:bg-white/[0.1] shadow-[inset_0_1px_0_rgba(255,255,255,.08)]"
                        }`}
                      >
                        <span className="flex items-center justify-between text-[14px] font-semibold">
                          {n.label}
                          <ArrowUpRight size={14} className="opacity-0 transition group-hover:opacity-60" />
                        </span>
                        <span className="text-[11.5px] text-white/50">{n.hint}</span>
                      </Link>
                    </motion.div>
                  );
                })}
              </div>
              <div className="mt-2 flex items-center gap-2">
                <a
                  href={SITE.storeUrl}
                  className="flex h-10 flex-1 items-center justify-center gap-2 rounded-[26px] bg-white text-[13.5px] font-semibold text-[#0a0b1d] transition hover:bg-[#e8fbff]"
                >
                  Get it from the Microsoft Store <ArrowUpRight size={15} />
                </a>
                <span className="hidden h-10 items-center rounded-[26px] bg-white/[0.05] px-3 font-mono text-[11.5px] text-white/55 sm:flex">
                  v{SITE.version}
                </span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.nav>
    </div>
  );
}
