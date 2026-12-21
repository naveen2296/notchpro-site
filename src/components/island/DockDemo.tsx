"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Bluetooth, Camera, Code2, FolderOpen, Globe, LayoutGrid, Mail, MessageCircle, Moon, Music, Pause, SlidersHorizontal, Sun, Volume2, Wifi } from "lucide-react";
import { Slider, fmtTime, useNow } from "./ui";

// The Dock family from NotchPro 0.4.0, all off until you switch them on: the Dock along the bottom (icons grow under
// the pointer, a dot under running apps), the Top bar, and the Quick panel that opens from the Dock. Demo apps only.

const APPS = [
  { I: FolderOpen, c: "#f5c84c", name: "Files", on: true },
  { I: Globe, c: "#e5e5ea", name: "Browser", on: true },
  { I: Mail, c: "#8ab4ff", name: "Mail", on: false },
  { I: MessageCircle, c: "#30d158", name: "Chat", on: true },
  { I: Music, c: "#ff5ac8", name: "Music", on: true },
  { I: Code2, c: "#b48cff", name: "Code", on: true },
  { I: Camera, c: "#a1a1aa", name: "Camera", on: false },
] as const;

/** Icon size for a demo this wide: 40 on a desktop, smaller on a phone so the whole Dock fits (same design). */
export const dockIcon = (width: number) => Math.max(24, Math.min(40, Math.floor((width - 40) / 10) - 10));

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
  const [BASE, setBase] = useState(40);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setBase(dockIcon(e.contentRect.width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const bar = useRef<HTMLDivElement>(null);
  const [x, setX] = useState<number | null>(null);
  const [quick, setQuick] = useState(false);
  const [toggles, setToggles] = useState({ wifi: true, bt: true, night: false });
  const [bright, setBright] = useState(70);
  const [vol, setVol] = useState(45);

  // Each icon grows with how close the pointer is (none when it's away).
  const scale = (i: number) => {
    if (x === null) return 1;
    const center = 10 + i * (BASE + 10) + BASE / 2;
    return 1 + 0.55 * Math.max(0, 1 - Math.abs(x - center) / 110);
  };

  return (
    <div ref={box} className="relative h-[300px] overflow-hidden rounded-[22px] border border-white/[0.06] sm:h-[320px]" style={{ background: "radial-gradient(120% 90% at 20% 0%, #3a3a40, #121214 60%, #070708)" }}>
      {/* Top bar */}
      <div className="flex h-7 items-center gap-3 bg-black/45 px-3 text-[11.5px] text-white/80">
        <span className="font-semibold text-white">Music</span>
        <span className="hidden text-white/50 sm:inline">File · Edit · View</span>
        <span className="ml-auto flex items-center gap-2.5 text-white/70">
          <Wifi size={12} /> <Volume2 size={12} /> <span className="tabular-nums">{fmtTime(now)}</span>
        </span>
      </div>

      {/* Quick panel */}
      <AnimatePresence>
        {quick && (
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            transition={{ type: "spring", stiffness: 380, damping: 32 }}
            className="absolute bottom-[78px] right-3 w-[250px] rounded-[18px] bg-[#1c1c1f]/95 p-2.5 text-white shadow-[0_20px_50px_-12px_rgba(0,0,0,.8),inset_0_1px_0_rgba(255,255,255,.1),inset_0_-1px_0_rgba(0,0,0,.4)] sm:right-6"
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
                  className="flex flex-col items-start gap-1.5 rounded-[12px] p-2 text-left text-[10.5px] font-medium transition active:scale-95"
                  style={toggles[k] ? { background: "#f5f5f7", color: "#000" } : { background: "rgba(255,255,255,.08)" }}
                >
                  <I size={14} /> {label}
                </button>
              ))}
            </div>
            <div className="mt-2 space-y-2 rounded-[12px] bg-white/[0.06] p-2.5">
              <div className="flex items-center gap-2">
                <Sun size={13} className="text-white/60" />
                <Slider value={bright} onChange={setBright} className="flex-1" />
              </div>
              <div className="flex items-center gap-2">
                <Volume2 size={13} className="text-white/60" />
                <Slider value={vol} onChange={setVol} className="flex-1" />
              </div>
            </div>
            <div className="mt-2 flex items-center gap-2 rounded-[12px] bg-white/[0.06] p-2">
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

      {/* Dock */}
      <div className="absolute inset-x-0 bottom-3 flex justify-center">
        <div
          ref={bar}
          onMouseMove={(e) => setX(e.clientX - (bar.current?.getBoundingClientRect().left ?? 0))}
          onMouseLeave={() => setX(null)}
          className="flex items-end gap-[10px] rounded-[20px] bg-white/[0.1] px-[10px] pb-[8px] pt-[8px] shadow-[0_18px_40px_-14px_rgba(0,0,0,.8),inset_0_1px_0_rgba(255,255,255,.18),inset_0_-1px_0_rgba(0,0,0,.35)] backdrop-blur-md"
        >
          {APPS.map((a, i) => {
            const s = scale(i);
            return (
              <div key={a.name} className="relative flex flex-col items-center" title={a.name}>
                <motion.div animate={{ width: BASE * s, height: BASE * s }} transition={{ type: "spring", stiffness: 500, damping: 36 }}>
                  <Icon I={a.I} c={a.c} size={BASE * s} />
                </motion.div>
                <span className={`absolute -bottom-[6px] size-[4px] rounded-full ${a.on ? "bg-white/80" : "bg-transparent"}`} />
              </div>
            );
          })}
          <span className="mx-0.5 h-8 w-px self-center bg-white/20" />
          {[
            { I: LayoutGrid, name: "All apps", run: () => {} },
            { I: SlidersHorizontal, name: "Quick panel", run: () => setQuick((q) => !q) },
          ].map((b, j) => {
            const s = scale(APPS.length + j + 0.2);
            return (
              <button key={b.name} onClick={b.run} aria-label={b.name} title={b.name}>
                <motion.span
                  className="grid place-items-center rounded-[28%] text-white shadow-[inset_0_1px_0_rgba(255,255,255,.2),inset_0_-1px_0_rgba(0,0,0,.3)]"
                  animate={{ width: BASE * s, height: BASE * s }}
                  transition={{ type: "spring", stiffness: 500, damping: 36 }}
                  style={{ background: b.name === "Quick panel" && quick ? "#f5f5f7" : "rgba(255,255,255,.14)", color: b.name === "Quick panel" && quick ? "#000" : "#fff" }}
                >
                  <b.I size={Math.round(BASE * s * 0.44)} />
                </motion.span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
