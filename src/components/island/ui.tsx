"use client";

import { useEffect, useRef, useState } from "react";
import clsx from "clsx";

/** The current time, ticking. Null until mounted, so the static HTML and the first render agree. */
export function useNow(intervalMs = 1000) {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    const tick = () => setNow(new Date());
    tick();
    const id = window.setInterval(tick, intervalMs);
    return () => window.clearInterval(id);
  }, [intervalMs]);
  return now;
}

export const fmtTime = (d: Date | null) =>
  d ? d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" }) : "09:41";

export const fmtDate = (d: Date | null) =>
  d ? d.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" }) : "Thursday, 3 December";

export const fmtShortDate = (d: Date | null) =>
  d
    ? d.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" }).replace(",", "")
    : "Thu 3 Dec";

/** A card inside the island, as the app draws them: bevelled (a lit top edge, a shaded bottom), as in NotchPro 0.4.1. */
export function Card({ className, children, style }: { className?: string; children: React.ReactNode; style?: React.CSSProperties }) {
  return (
    <div
      className={clsx("relative overflow-hidden rounded-[16px]", className)}
      style={{ background: "linear-gradient(180deg, rgba(255,255,255,.05), transparent 60%), var(--is-card)", boxShadow: "inset 0 1px 0 rgba(255,255,255,.09), inset 0 -1px 0 rgba(0,0,0,.28), inset 0 0 0 1px var(--is-line)", ...style }}
    >
      {children}
    </div>
  );
}

/** A horizontal slider you can drag, like the island's volume and brightness bars. */
export function Slider({
  value,
  onChange,
  className,
  gradient = false,
}: {
  value: number;
  onChange?: (v: number) => void;
  className?: string;
  gradient?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const set = (clientX: number) => {
    const el = ref.current;
    if (!el || !onChange) return;
    const r = el.getBoundingClientRect();
    onChange(Math.round(Math.min(1, Math.max(0, (clientX - r.left) / r.width)) * 100));
  };
  return (
    <div
      ref={ref}
      role="slider"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={value}
      tabIndex={onChange ? 0 : -1}
      onKeyDown={(e) => {
        if (!onChange) return;
        if (e.key === "ArrowRight" || e.key === "ArrowUp") onChange(Math.min(100, value + 5));
        if (e.key === "ArrowLeft" || e.key === "ArrowDown") onChange(Math.max(0, value - 5));
      }}
      onPointerDown={(e) => {
        if (!onChange) return;
        e.stopPropagation();
        (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
        set(e.clientX);
      }}
      onPointerMove={(e) => {
        if (e.buttons === 1) set(e.clientX);
      }}
      className={clsx("group relative h-[6px] cursor-pointer touch-none rounded-full", className)}
      style={{ background: "var(--is-track)" }}
    >
      <div
        className="absolute inset-y-0 left-0 rounded-full transition-[width] duration-150 ease-out"
        style={{
          width: `${value}%`,
          background: gradient
            ? "linear-gradient(90deg, color-mix(in srgb, var(--is-accent) 55%, #6ef5ff), var(--is-accent), #ff5ac8)"
            : "var(--is-accent)",
          backgroundSize: gradient ? "200% 100%" : undefined,
          animation: gradient ? "aurora-pan 3s ease-in-out infinite alternate" : undefined,
        }}
      />
      <div
        className="absolute top-1/2 h-[14px] w-[6px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-white shadow-[0_1px_4px_rgba(0,0,0,.45)] transition-[left] duration-150 ease-out"
        style={{ left: `${value}%` }}
      />
    </div>
  );
}

/** Equalizer bars that dance while music plays. */
export function Spectrum({ playing = true, bars = 5, className, color = "var(--is-accent)" }: { playing?: boolean; bars?: number; className?: string; color?: string }) {
  return (
    <div className={clsx("flex h-[14px] items-end gap-[2px]", className)} aria-hidden>
      {Array.from({ length: bars }).map((_, i) => (
        <span
          key={i}
          className="block h-full w-[3px] origin-bottom rounded-[1.5px]"
          style={{
            background: color,
            transform: playing ? undefined : "scaleY(.25)",
            animation: playing ? `eq ${0.7 + ((i * 37) % 5) / 10}s ease-in-out ${i * 0.09}s infinite` : "none",
          }}
        />
      ))}
    </div>
  );
}

/** Our own album art for the demo song: no third-party covers anywhere on the site. */
const ART = [
  "linear-gradient(160deg, #1b0f3a 0%, #3a288c 42%, #ff5ac8 78%, #ffb36b 100%)",
  "linear-gradient(160deg, #2a1208 0%, #8a3a1c 40%, #ff8a4c 74%, #ffd88a 100%)",
  "linear-gradient(160deg, #0c0c0e 0%, #3a3a40 45%, #a1a1aa 80%, #f4f4f5 100%)",
  "linear-gradient(160deg, #041a1c 0%, #0d5a5e 42%, #39d0b8 78%, #d6fff2 100%)",
  "linear-gradient(160deg, #1a0712 0%, #6a1438 42%, #ff4d6d 76%, #ffd0a8 100%)",
  "linear-gradient(160deg, #0b1020 0%, #24306a 45%, #8aa0ff 80%, #eef0ff 100%)",
  "linear-gradient(160deg, #141006 0%, #5a4a12 42%, #e6c84a 76%, #fff6cc 100%)",
  "linear-gradient(160deg, #10061a 0%, #4a1a6a 42%, #c06bff 78%, #ffd6f5 100%)",
  "linear-gradient(160deg, #061408 0%, #1f5a28 42%, #7ae07a 78%, #eaffd6 100%)",
  "linear-gradient(160deg, #1c0c06 0%, #6a2a10 40%, #ff7a3a 72%, #ffe2b0 100%)",
];

export function CoverArt({ className, size = 64, variant = 0 }: { className?: string; size?: number; variant?: number }) {
  return (
    <div
      className={clsx("relative shrink-0 overflow-hidden rounded-[16px]", className)}
      style={{
        width: size,
        height: size,
        background: ART[variant % ART.length],
      }}
      aria-hidden
    >
      <div
        className="absolute inset-x-[18%] top-[22%] h-[34%] rounded-[7px]"
        style={{ background: "linear-gradient(180deg,#ffe6a8,#ff7ab8)", boxShadow: "0 0 24px rgba(255,140,190,.7)" }}
      />
      {[0, 1, 2, 3].map((i) => (
        <div key={i} className="absolute inset-x-[18%] h-[2px] bg-[#2a1550]" style={{ top: `${40 + i * 5}%` }} />
      ))}
      <div
        className="absolute inset-x-0 bottom-0 h-[42%]"
        style={{
          background:
            "linear-gradient(transparent 0 0), repeating-linear-gradient(90deg, rgba(110,245,255,.55) 0 1px, transparent 1px 12%), repeating-linear-gradient(0deg, rgba(110,245,255,.45) 0 1px, transparent 1px 22%), #120a2a",
          transform: "perspective(60px) rotateX(38deg)",
          transformOrigin: "bottom",
        }}
      />
    </div>
  );
}

/** A thin progress bar inside the island. */
export function Bar({ value, className, color = "var(--is-accent)" }: { value: number; className?: string; color?: string }) {
  return (
    <div className={clsx("h-[4px] overflow-hidden rounded-full", className)} style={{ background: "var(--is-track)" }}>
      <div className="h-full rounded-full transition-[width] duration-500 ease-out" style={{ width: `${value}%`, background: color }} />
    </div>
  );
}
