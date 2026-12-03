"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUp } from "lucide-react";
import { ProductIsland, type IslandState } from "@/components/island/ProductIsland";
import type { ActivityKind } from "@/components/island/activities";
import type { PanelTab } from "@/components/island/panels";
import { THEMES, type IslandTheme } from "@/components/island/themes";
import { fmtTime, useNow } from "@/components/island/ui";

// A Windows desktop with the island at the top. It plays live activities on its own; point at the notch
// (or tap it) and it opens, exactly like the app.

const LOOP: { kind: ActivityKind; ms: number }[] = [
  { kind: "timeweather", ms: 3000 },
  { kind: "music", ms: 3600 },
  { kind: "download", ms: 4200 },
  { kind: "cat", ms: 4200 },
  { kind: "approval", ms: 5200 },
  { kind: "timer", ms: 3400 },
  { kind: "message", ms: 3600 },
];

export const SCREEN = { w: 1240, h: 700 };

export const WALLPAPERS = {
  dusk: "radial-gradient(80% 70% at 15% 10%, #3a288c 0%, transparent 60%), radial-gradient(70% 60% at 90% 30%, #107896 0%, transparent 60%), radial-gradient(60% 60% at 60% 100%, #ff5ac8aa 0%, transparent 60%), linear-gradient(160deg, #0e1030, #1a1446 50%, #0b2a3a)",
  ocean: "radial-gradient(90% 70% at 80% 0%, #1fb6c9 0%, transparent 55%), radial-gradient(80% 80% at 0% 100%, #2a3cff 0%, transparent 60%), linear-gradient(180deg, #06223a, #0a1540)",
  paper: "radial-gradient(70% 60% at 20% 20%, #ffd9ec 0%, transparent 60%), radial-gradient(70% 60% at 85% 30%, #d9e8ff 0%, transparent 60%), linear-gradient(180deg, #f4f1fb, #e9eef8)",
} as const;

export type Wallpaper = keyof typeof WALLPAPERS;

function Taskbar({ light }: { light?: boolean }) {
  const now = useNow(30000);
  return (
    <div
      className="absolute inset-x-0 bottom-0 flex h-[52px] items-center justify-center gap-2.5"
      style={{
        background: light ? "rgba(255,255,255,.55)" : "rgba(14,15,34,.62)",
        backdropFilter: "blur(20px)",
        borderTop: light ? "1px solid rgba(20,20,60,.06)" : "1px solid rgba(255,255,255,.06)",
      }}
    >
      {["#4cc2ff", "#ffd166", "#8f7cff", "#30d158", "#ff7ab8", "#6ef5ff"].map((c, i) => (
        <span key={c} className="grid size-[34px] place-items-center rounded-[6px]" style={{ background: i === 0 ? (light ? "rgba(20,20,60,.08)" : "rgba(255,255,255,.08)") : "transparent" }}>
          <span className="size-[20px] rounded-[5px]" style={{ background: `linear-gradient(135deg, ${c}, ${c}88)` }} />
        </span>
      ))}
      <span className="absolute right-5 text-right text-[12px] leading-tight" style={{ color: light ? "#15162a" : "#e8e9f6" }}>
        {fmtTime(now)}
      </span>
    </div>
  );
}

/** A faint app window on the desktop, so the island's frosted glass has something to blur. */
function DesktopWindow({ light }: { light?: boolean }) {
  return (
    <div
      className="absolute left-[7%] top-[46%] h-[34%] w-[38%] overflow-hidden rounded-[7px]"
      style={{
        background: light ? "rgba(255,255,255,.75)" : "rgba(20,21,44,.72)",
        boxShadow: "0 30px 60px -20px rgba(0,0,0,.5), 0 0 0 1px rgba(255,255,255,.06)",
      }}
    >
      <div className="flex h-7 items-center gap-1.5 px-3" style={{ background: light ? "rgba(20,20,60,.05)" : "rgba(255,255,255,.04)" }}>
        {[0, 1, 2].map((i) => (
          <span key={i} className="h-[7px] w-[18px] rounded-[2px]" style={{ background: light ? "rgba(20,20,60,.12)" : "rgba(255,255,255,.12)" }} />
        ))}
      </div>
      <div className="space-y-2.5 p-4">
        {[80, 62, 90, 45, 70].map((w, i) => (
          <div key={i} className="h-[7px] rounded-[2px]" style={{ width: `${w}%`, background: light ? "rgba(20,20,60,.08)" : "rgba(255,255,255,.07)" }} />
        ))}
      </div>
    </div>
  );
}

export function Desktop({
  state,
  theme,
  wallpaper = "dusk",
  shape,
  radius,
  glass,
  onTab,
  onPointerEnter,
  onPointerLeave,
  onIslandClick,
  children,
  width = SCREEN.w,
  height = SCREEN.h,
}: {
  width?: number;
  height?: number;
  state: IslandState;
  theme?: IslandTheme;
  wallpaper?: Wallpaper;
  shape?: "notch" | "pill";
  radius?: number;
  glass?: boolean;
  onTab?: (t: PanelTab) => void;
  onPointerEnter?: (e: React.PointerEvent) => void;
  onPointerLeave?: (e: React.PointerEvent) => void;
  onIslandClick?: () => void;
  children?: React.ReactNode;
}) {
  const light = wallpaper === "paper";
  return (
    <div
      className="relative overflow-hidden rounded-[7px]"
      style={{
        width,
        height,
        background: WALLPAPERS[wallpaper],
        boxShadow: "0 60px 140px -40px rgba(0,0,0,.85), 0 0 0 1px rgba(255,255,255,.08), inset 0 0 0 1px rgba(255,255,255,.04)",
      }}
    >
      <DesktopWindow light={light} />
      <div
        className="absolute left-1/2 z-10 -translate-x-1/2"
        style={{ top: shape === "pill" ? 10 : 0 }}
        onPointerEnter={onPointerEnter}
        onPointerLeave={onPointerLeave}
        onClick={onIslandClick}
      >
        <ProductIsland state={state} theme={theme} shape={shape} radius={radius} glass={glass} onTab={onTab} />
      </div>
      {children}
      <Taskbar light={light} />
    </div>
  );
}

export function DemoScreen() {
  const [i, setI] = useState(0);
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<PanelTab>("home");
  const [touched, setTouched] = useState(false);
  const closeTimer = useRef<number | undefined>(undefined);

  useEffect(() => {
    if (open) return;
    const t = window.setTimeout(() => setI((x) => (x + 1) % LOOP.length), LOOP[i].ms);
    return () => window.clearTimeout(t);
  }, [i, open]);

  const state: IslandState = open ? { mode: "open", tab } : { mode: "activity", kind: LOOP[i].kind };

  return (
    <Desktop
      state={state}
      theme={THEMES[1]}
      onTab={setTab}
      onPointerEnter={(e) => {
        if (e.pointerType !== "mouse") return;
        window.clearTimeout(closeTimer.current);
        setOpen(true);
        setTouched(true);
      }}
      onPointerLeave={(e) => {
        if (e.pointerType !== "mouse") return;
        closeTimer.current = window.setTimeout(() => setOpen(false), 380);
      }}
      onIslandClick={() => {
        setTouched(true);
        setOpen(true);
      }}
    >
      <AnimatePresence>
        {!touched && (
          <motion.div
            className="pointer-events-none absolute left-1/2 top-[132px] z-0 flex -translate-x-1/2 flex-col items-center gap-2 text-[15px] font-medium text-white/85"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0, transition: { delay: 1.6 } }}
            exit={{ opacity: 0, y: -10 }}
          >
            <ArrowUp size={20} style={{ animation: "float-y 1.6s ease-in-out infinite" }} />
            <span className="rounded-[7px] bg-black/30 px-3 py-1.5 backdrop-blur">Point at the notch</span>
          </motion.div>
        )}
      </AnimatePresence>
      {open && (
        <button
          className="absolute right-4 top-4 z-20 rounded-[6px] bg-black/40 px-2.5 py-1 text-[12px] text-white/80 backdrop-blur md:hidden"
          onClick={() => setOpen(false)}
        >
          Close
        </button>
      )}
    </Desktop>
  );
}
