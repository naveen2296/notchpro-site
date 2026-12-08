"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import {
  AlarmClock,
  ArrowRight,
  Bot,
  Calculator,
  Code2,
  CornerDownLeft,
  Download,
  FileText,
  HelpCircle,
  History,
  Home,
  LayoutGrid,
  Moon,
  Music,
  Palette as PaletteIcon,
  Phone,
  Search,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Zap,
  Mic,
} from "lucide-react";
import { THEMES } from "@/components/island/themes";
import { hasPlayground, sendPlay } from "@/lib/playBus";
import { scrollToTarget } from "@/components/fx/SmoothScroll";
import { SITE } from "@/lib/site";

// The site's own command palette, like NotchPro's: Ctrl+Shift+Space (or Ctrl+K, or /) anywhere. It drives
// the island on the home page, jumps to sections and pages, switches the island's theme, and does sums.

const EVENT = "notchpro:palette";
export const openPalette = () => window.dispatchEvent(new Event(EVENT));

type Item = { id: string; group: string; label: string; hint?: string; Icon: typeof Home; run: () => void; words?: string };

/** A tiny, safe arithmetic parser (no eval): + - * / % ^ and brackets. */
function calc(src: string): number | null {
  const s = src.replace(/\s+/g, "").replace(/×/g, "*").replace(/÷/g, "/");
  if (!/^[\d.+\-*/%^()]+$/.test(s) || !/[+\-*/%^]/.test(s)) return null;
  let i = 0;
  const num = (): number => {
    if (s[i] === "(") {
      i++;
      const v = expr();
      if (s[i++] !== ")") throw 0;
      return v;
    }
    if (s[i] === "-") {
      i++;
      return -num();
    }
    const m = s.slice(i).match(/^\d+(\.\d+)?/);
    if (!m) throw 0;
    i += m[0].length;
    return parseFloat(m[0]);
  };
  const pow = (): number => {
    const b = num();
    if (s[i] === "^") {
      i++;
      return Math.pow(b, pow());
    }
    return b;
  };
  const term = (): number => {
    let v = pow();
    while (s[i] === "*" || s[i] === "/" || s[i] === "%") {
      const op = s[i++];
      const r = pow();
      v = op === "*" ? v * r : op === "/" ? v / r : v % r;
    }
    return v;
  };
  const expr = (): number => {
    let v = term();
    while (s[i] === "+" || s[i] === "-") {
      const op = s[i++];
      const r = term();
      v = op === "+" ? v + r : v - r;
    }
    return v;
  };
  try {
    const v = expr();
    return i === s.length && Number.isFinite(v) ? v : null;
  } catch {
    return null;
  }
}

export function SitePalette() {
  const router = useRouter();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [sel, setSel] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const show = () => {
      setOpen(true);
      setQ("");
      setSel(0);
    };
    const key = (e: KeyboardEvent) => {
      const typing = (e.target as HTMLElement)?.closest("input, textarea, [contenteditable]");
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.code === "Space") {
        e.preventDefault();
        show();
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        show();
      } else if (e.key === "/" && !typing) {
        e.preventDefault();
        show();
      }
    };
    window.addEventListener(EVENT, show);
    window.addEventListener("keydown", key);
    return () => {
      window.removeEventListener(EVENT, show);
      window.removeEventListener("keydown", key);
    };
  }, []);

  useEffect(() => {
    if (open) window.setTimeout(() => input.current?.focus(), 30);
  }, [open]);

  const items: Item[] = (() => {
    const close = () => setOpen(false);
    const home = pathname === "/";
    const island = (label: string, Icon: typeof Home, act: Parameters<typeof sendPlay>[0], words = ""): Item => ({
      id: `i-${label}`,
      group: "On the island",
      label,
      Icon,
      words,
      run: () => {
        close();
        if (!hasPlayground()) router.push("/");
        window.scrollTo({ top: 0, behavior: "smooth" });
        window.setTimeout(() => sendPlay(act), hasPlayground() ? 250 : 900);
      },
    });
    const section = (label: string, sel: string, Icon: typeof Home): Item => ({
      id: `s-${sel}`,
      group: "Go to",
      label,
      Icon,
      run: () => {
        close();
        if (home) scrollToTarget(sel, 0);
        else {
          router.push("/");
          window.setTimeout(() => scrollToTarget(sel, 0), 900);
        }
      },
    });
    const page = (label: string, href: string, Icon: typeof Home, hint: string): Item => ({
      id: `p-${href}`,
      group: "Pages",
      label,
      hint,
      Icon,
      run: () => {
        close();
        router.push(href);
      },
    });
    return [
      island("Play music", Music, { act: "music" }, "song spotify"),
      island("Start a focus timer", AlarmClock, { act: "timer" }, "pomodoro"),
      island("Ring me", Phone, { act: "call" }, "call teams"),
      island("Download a file", Download, { act: "download" }),
      island("Talk to Agent Bot", Mic, { act: "bot" }, "voice assistant hey notch speak"),
      island("Ask Claude for permission", Bot, { act: "claude" }, "agent ai"),
      island("Plug in the charger", Zap, { act: "charging" }, "battery"),
      island("Turn on Focus", Moon, { act: "focus" }, "do not disturb"),
      island("Open the island", LayoutGrid, { panel: true, tab: "home" }, "panel"),
      island("Open PDF Studio", FileText, { panel: true, tab: "pdf" }),
      section("Inside the island", "#tabs", Sparkles),
      section("Live activities", "#live", Zap),
      section("Agent Bot", "#bot", Mic),
      section("Themes", "#themes", PaletteIcon),
      section("Developers", "#dev", Code2),
      section("Questions", "#faq", HelpCircle),
      page("Every feature", "/features", LayoutGrid, "Features"),
      page("Developer API", "/developers", Code2, "Docs"),
      page("What's new", "/changelog", History, `v${SITE.version}`),
      page("Support and refunds", "/support", HelpCircle, "Help"),
      page("Privacy policy", "/privacy", ShieldCheck, "Privacy"),
      ...[{ name: "Black", note: "black glass" }, ...THEMES].map((t) => island(`Theme: ${t.name}`, PaletteIcon, { theme: t.name }, `theme colour ${t.note}`)).map((x) => ({ ...x, group: "Island theme" })),
      { id: "store", group: "Get NotchPro", label: "Get it from the Microsoft Store", Icon: ShoppingBag, run: () => window.location.assign(SITE.storeUrl), words: "buy download install" },
    ];
  })();

  const result = calc(q);
  const t = q.trim().toLowerCase();
  const filtered = !t
    ? items.filter((i) => i.group !== "Island theme").slice(0, 14)
    : items.filter((i) => `${i.label} ${i.group} ${i.words ?? ""} ${i.hint ?? ""}`.toLowerCase().includes(t));

  const all: Item[] = result !== null ? [{ id: "calc", group: "Sum", label: `= ${+result.toFixed(6)}`, hint: "Copy", Icon: Calculator, run: () => navigator.clipboard?.writeText(String(+result.toFixed(6))) }, ...filtered] : filtered;
  const run = (i: number) => all[i]?.run();

  useEffect(() => {
    list.current?.querySelector(`[data-i="${sel}"]`)?.scrollIntoView({ block: "nearest" });
  }, [sel]);

  let last = "";
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[95] flex items-start justify-center px-3 pt-[14vh]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <div className="absolute inset-0 bg-[#050505]/55 backdrop-blur-sm" onClick={() => setOpen(false)} />
          <motion.div
            role="dialog"
            aria-label="Command palette"
            className="glass glass-thick frost relative flex max-h-[64vh] w-[min(640px,100%)] flex-col overflow-hidden rounded-[28px]"
            initial={{ y: -24, scale: 0.96, opacity: 0 }}
            animate={{ y: 0, scale: 1, opacity: 1 }}
            exit={{ y: -12, scale: 0.98, opacity: 0 }}
            transition={{ type: "spring", stiffness: 420, damping: 32 }}
          >
            <div className="flex items-center gap-3 border-b border-white/10 px-5 py-4">
              <Search size={18} className="text-ink/50" />
              <input
                ref={input}
                value={q}
                onChange={(e) => {
                  setQ(e.target.value);
                  setSel(0);
                }}
                onKeyDown={(e) => {
                  if (e.key === "ArrowDown") {
                    e.preventDefault();
                    setSel((s) => Math.min(all.length - 1, s + 1));
                  } else if (e.key === "ArrowUp") {
                    e.preventDefault();
                    setSel((s) => Math.max(0, s - 1));
                  } else if (e.key === "Enter") {
                    e.preventDefault();
                    run(sel);
                  } else if (e.key === "Escape") setOpen(false);
                }}
                placeholder="Play music, open PDF Studio, Sakura, 12*7…"
                className="w-full bg-transparent text-[16px] outline-none placeholder:text-ink/35"
                style={{ outline: "none" }}
                aria-label="Search actions"
              />
              <kbd className="rounded-full bg-white/10 px-2.5 py-1 font-mono text-[11px] text-ink/60">Esc</kbd>
            </div>
            <div ref={list} className="overflow-y-auto p-2" data-lenis-prevent>
              {all.length === 0 && <div className="px-4 py-10 text-center text-[14px] text-ink/50">Nothing for “{q}”. Try “music”, “pdf” or “2+2”.</div>}
              {all.map((it, i) => {
                const head = it.group !== last ? (last = it.group) : null;
                return (
                  <div key={it.id}>
                    {head && <div className="px-3 pb-1.5 pt-3 font-mono text-[10.5px] uppercase tracking-[0.14em] text-ink/40">{head}</div>}
                    <button
                      data-i={i}
                      onMouseEnter={() => setSel(i)}
                      onClick={() => run(i)}
                      className={`flex w-full items-center gap-3 rounded-[16px] px-3 py-2.5 text-left text-[14.5px] transition-colors ${i === sel ? "bg-white/[0.12] text-white" : "text-ink/80"}`}
                    >
                      <span className={`grid size-8 place-items-center rounded-[32%] ${i === sel ? "bg-white/15" : "bg-white/[0.06]"}`}>
                        <it.Icon size={16} />
                      </span>
                      <span className="flex-1">{it.label}</span>
                      {it.hint && <span className="text-[12px] text-ink/40">{it.hint}</span>}
                      {i === sel && <CornerDownLeft size={14} className="text-ink/50" />}
                    </button>
                  </div>
                );
              })}
            </div>
            <div className="flex items-center gap-4 border-t border-white/10 px-5 py-3 text-[11.5px] text-ink/45">
              <span>↑ ↓ to move</span>
              <span>Enter to run</span>
              <span className="ml-auto flex items-center gap-1">
                The app has one too <ArrowRight size={12} /> Ctrl Shift Space
              </span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
