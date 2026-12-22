"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Bluetooth, Camera, Code2, FolderOpen, Globe, LayoutGrid, Mail, MessageCircle, Moon, Music, Pause, SlidersHorizontal, Sun, Volume2, Wifi } from "lucide-react";
import { Slider, useNow } from "./ui";

// The Dock family, all off until you switch them on: the Dock along the bottom (frosted black glass with round ends, a
// Windows button, icons that grow under the pointer, a clock in AM/PM or 24-hour), the Top bar, and the Quick panel that
// opens from the Dock on the same glass. Demo apps only.

const APPS = [
  { I: FolderOpen, c: "#f5c84c", name: "Files", on: true },
  { I: Globe, c: "#e5e5ea", name: "Browser", on: true },
  { I: Mail, c: "#8ab4ff", name: "Mail", on: false },
  { I: MessageCircle, c: "#30d158", name: "Chat", on: true },
  { I: Music, c: "#ff5ac8", name: "Music", on: true },
  { I: Code2, c: "#b48cff", name: "Code", on: true },
  { I: Camera, c: "#a1a1aa", name: "Camera", on: false },
] as const;

/** The Dock for a demo this wide: 40 px icons on a desktop, smaller and fewer on a phone so the whole Dock fits (same design). */
export function dockFit(width: number) {
  const small = width < 560;
  const apps = small ? 4 : APPS.length;
  const gap = small ? 6 : 10;
  const items = apps + 3; // the Windows button, All apps and the Quick panel
  const clock = small ? 50 : 66;
  const room = width - 24 - 28 - clock - 2 - (items + 1) * gap;
  return { small, apps, gap, icon: Math.max(22, Math.min(40, Math.floor(room / items))) };
}

/** The same frosted black glass under the Dock and the Quick panel: no border, no shine. */
const GLASS = "bg-[#0e0f12]/70 backdrop-blur-xl shadow-[0_20px_44px_-16px_rgba(0,0,0,.85)]";

/** The wallpaper: silver light in the dark, bright enough low down for the glass to show what is behind it. */
const WALL =
  "radial-gradient(46% 60% at 26% 92%, rgba(226,226,234,.62), transparent 70%), radial-gradient(40% 52% at 78% 70%, rgba(176,170,190,.5), transparent 72%), radial-gradient(70% 60% at 60% 0%, rgba(120,120,132,.45), transparent 75%), linear-gradient(160deg, #2b2b31, #131316 70%)";

const clockText = (d: Date | null, ampm: boolean) =>
  d ? d.toLocaleTimeString("en-US", { hour: ampm ? "numeric" : "2-digit", minute: "2-digit", hourCycle: ampm ? "h12" : "h23" }) : ampm ? "9:41 AM" : "09:41";

/** The Windows button: four panes in a line of light. */
function Panes({ size }: { size: number }) {
  return (
    <span className="grid grid-cols-2 gap-[8%]" style={{ width: size, height: size }}>
      {[0, 1, 2, 3].map((i) => (
        <span key={i} className="rounded-[18%]" style={{ background: `linear-gradient(135deg, #fff, ${i % 2 ? "#c9ccd4" : "#e6e8ee"})` }} />
      ))}
    </span>
  );
}

function Icon({ I, c, size }: { I: typeof Music; c: string; size: number }) {
  return (
    <span
      className="grid place-items-center rounded-[28%] text-black shadow-[0_6px_16px_-6px_rgba(0,0,0,.6),inset_0_1px_0_rgba(255,255,255,.45),inset_0_-1px_0_rgba(0,0,0,.25)]"
      style={{ width: size, height: size, background: `linear-gradient(180deg, color-mix(in srgb, ${c} 82%, #fff), ${c})` }}
    >
      <I size={Math.round(size * 0.46)} />
    </span>
  );
}

export function DockDemo() {
  const now = useNow();
  const box = useRef<HTMLDivElement>(null);
  const [fit, setFit] = useState(() => dockFit(900));
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setFit(dockFit(e.contentRect.width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const bar = useRef<HTMLDivElement>(null);
  const [x, setX] = useState<number | null>(null);
  const [open, setOpen] = useState<"quick" | "start" | null>(null);
  const [ampm, setAmpm] = useState(true);
  const [toggles, setToggles] = useState({ wifi: true, bt: true, night: false });
  const [bright, setBright] = useState(70);
  const [vol, setVol] = useState(45);

  // Each icon grows with how close the pointer is (none when it's away).
  const { icon: BASE, gap, small } = fit;
  const scale = (i: number) => {
    if (x === null || small) return 1;
    const center = 14 + i * (BASE + gap) + BASE / 2;
    return 1 + 0.55 * Math.max(0, 1 - Math.abs(x - center) / 110);
  };
  const toggle = (what: "quick" | "start") => setOpen((o) => (o === what ? null : what));

  return (
    <div ref={box} className="relative h-[300px] overflow-hidden rounded-[22px] border border-white/[0.06] sm:h-[320px]" style={{ background: WALL }}>
      {/* Top bar */}
      <div className="flex h-7 items-center gap-3 bg-black/45 px-3 text-[11.5px] text-white/80">
        <span className="font-semibold text-white">Music</span>
        <span className="hidden text-white/50 sm:inline">File · Edit · View</span>
        <span className="ml-auto flex items-center gap-2.5 text-white/70">
          <Wifi size={12} /> <Volume2 size={12} /> <span className="tabular-nums">{clockText(now, ampm)}</span>
        </span>
      </div>

      {/* Quick panel */}
      <AnimatePresence>
        {open === "quick" && (
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            transition={{ type: "spring", stiffness: 380, damping: 32 }}
            className={`absolute bottom-[78px] right-3 w-[250px] rounded-[24px] p-2.5 text-white sm:right-6 ${GLASS}`}
          >
            <div className="grid grid-cols-3 gap-1.5">
              {([
                ["wifi", Wifi, "Wi-Fi"],
                ["bt", Bluetooth, "Bluetooth"],
                ["night", Moon, "Night light"],
              ] as const).map(([k, I, label]) => (
                <button
                  key={k}
                  onClick={() => setToggles((t) => ({ ...t, [k]: !t[k] }))}
                  className="flex flex-col items-start gap-1.5 rounded-[16px] p-2 text-left text-[10.5px] font-medium transition active:scale-95"
                  style={toggles[k] ? { background: "#f5f5f7", color: "#000" } : { background: "rgba(255,255,255,.08)" }}
                >
                  <I size={14} /> {label}
                </button>
              ))}
            </div>
            <div className="mt-2 space-y-2 rounded-[16px] bg-white/[0.07] p-2.5" style={{ "--is-track": "rgba(255,255,255,.18)", "--is-accent": "#f5f5f7" } as React.CSSProperties}>
              <div className="flex items-center gap-2">
                <Sun size={13} className="text-white/60" />
                <Slider value={bright} onChange={setBright} className="flex-1" />
              </div>
              <div className="flex items-center gap-2">
                <Volume2 size={13} className="text-white/60" />
                <Slider value={vol} onChange={setVol} className="flex-1" />
              </div>
            </div>
            <div className="mt-2 flex items-center gap-2 rounded-[16px] bg-white/[0.07] p-2">
              <span className="size-8 rounded-[8px] bg-[linear-gradient(135deg,#ff5ac8,#7a3cff)]" />
              <span className="min-w-0 flex-1 leading-tight">
                <span className="block truncate text-[12px] font-semibold">Neon Avenue</span>
                <span className="block truncate text-[10.5px] text-white/55">Midnight Static</span>
              </span>
              <Pause size={14} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* What the Windows button opens */}
      <AnimatePresence>
        {open === "start" && (
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            transition={{ type: "spring", stiffness: 380, damping: 32 }}
            className={`absolute bottom-[78px] left-3 w-[230px] rounded-[24px] p-3 text-white sm:left-6 ${GLASS}`}
          >
            <div className="text-[12px] font-semibold">Start</div>
            <div className="mt-2.5 grid grid-cols-4 gap-x-2 gap-y-2.5">
              {APPS.map((a) => (
                <span key={a.name} className="flex flex-col items-center gap-1 text-[10px] text-white/70">
                  <Icon I={a.I} c={a.c} size={34} />
                  {a.name}
                </span>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Dock */}
      <div className="absolute inset-x-0 bottom-3 flex justify-center">
        <div
          ref={bar}
          onMouseMove={(e) => setX(e.clientX - (bar.current?.getBoundingClientRect().left ?? 0))}
          onMouseLeave={() => setX(null)}
          className={`flex items-end rounded-full px-[14px] py-[9px] ${GLASS}`}
          style={{ gap }}
        >
          <button onClick={() => toggle("start")} aria-label="Windows Start" aria-expanded={open === "start"} title="Windows Start">
            <motion.span
              className="grid place-items-center rounded-[28%] transition-colors hover:bg-white/10"
              animate={{ width: BASE * scale(0), height: BASE * scale(0) }}
              transition={{ type: "spring", stiffness: 500, damping: 36 }}
            >
              <Panes size={Math.round(BASE * scale(0) * 0.56)} />
            </motion.span>
          </button>
          {APPS.slice(0, fit.apps).map((a, i) => {
            const s = scale(i + 1);
            return (
              <div key={a.name} className="relative flex flex-col items-center" title={a.name}>
                <motion.div animate={{ width: BASE * s, height: BASE * s }} transition={{ type: "spring", stiffness: 500, damping: 36 }}>
                  <Icon I={a.I} c={a.c} size={BASE * s} />
                </motion.div>
                <span className={`absolute -bottom-[6px] size-[4px] rounded-full ${a.on ? "bg-white/80" : "bg-transparent"}`} />
              </div>
            );
          })}
          <span className="h-7 w-px shrink-0 self-center bg-white/15" />
          {[
            { I: LayoutGrid, name: "All apps", on: false, run: () => toggle("start") },
            { I: SlidersHorizontal, name: "Quick panel", on: open === "quick", run: () => toggle("quick") },
          ].map((b, j) => {
            const s = scale(fit.apps + 1 + j + 0.2);
            return (
              <button key={b.name} onClick={b.run} aria-label={b.name} title={b.name}>
                <motion.span
                  className="grid place-items-center rounded-[28%]"
                  animate={{ width: BASE * s, height: BASE * s }}
                  transition={{ type: "spring", stiffness: 500, damping: 36 }}
                  style={{ background: b.on ? "#f5f5f7" : "rgba(255,255,255,.12)", color: b.on ? "#000" : "#fff" }}
                >
                  <b.I size={Math.round(BASE * s * 0.44)} />
                </motion.span>
              </button>
            );
          })}
          <button
            onClick={() => setAmpm((v) => !v)}
            aria-label="Clock: switch between AM/PM and 24-hour"
            title="AM/PM or 24-hour"
            className="shrink-0 self-center whitespace-nowrap text-center font-semibold tabular-nums text-white"
            style={{ width: small ? 50 : 66, fontSize: small ? 11 : 14 }}
          >
            {clockText(now, ampm)}
          </button>
        </div>
      </div>
    </div>
  );
}
