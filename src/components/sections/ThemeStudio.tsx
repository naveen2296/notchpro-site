"use client";

import { useState } from "react";
import { motion } from "motion/react";
import clsx from "clsx";
import { FitScale } from "@/components/island/FitScale";
import type { PanelTab } from "@/components/island/panels";
import { THEMES } from "@/components/island/themes";
import { Reveal } from "@/components/fx/Reveal";
import { SplitReveal } from "@/components/fx/Split";
import { Desktop, SCREEN, type Wallpaper } from "./DemoScreen";

function Seg<T extends string>({ value, options, onChange, label }: { value: T; options: { v: T; l: string }[]; onChange: (v: T) => void; label: string }) {
  return (
    <div role="radiogroup" aria-label={label} className="relative grid rounded-[7px] bg-black/25 p-1 shadow-[inset_0_1px_2px_rgba(0,0,0,.3)]" style={{ gridTemplateColumns: `repeat(${options.length},1fr)` }}>
      {options.map((o) => (
        <button
          key={o.v}
          role="radio"
          aria-checked={value === o.v}
          onClick={() => onChange(o.v)}
          className={clsx("relative h-8 rounded-[6px] text-[13px] transition-colors", value === o.v ? "text-[#0a0b1d]" : "text-ink/60 hover:text-ink")}
        >
          {value === o.v && <motion.span layoutId={`seg-${label}`} className="absolute inset-0 rounded-[6px] bg-white" transition={{ type: "spring", stiffness: 400, damping: 32 }} />}
          <span className="relative">{o.l}</span>
        </button>
      ))}
    </div>
  );
}

function Controls({
  ti,
  setTi,
  shape,
  setShape,
  radius,
  setRadius,
  glass,
  setGlass,
  wall,
  setWall,
}: {
  ti: number;
  setTi: (i: number) => void;
  shape: "notch" | "pill";
  setShape: (v: "notch" | "pill") => void;
  radius: number;
  setRadius: (v: number) => void;
  glass: "on" | "off";
  setGlass: (v: "on" | "off") => void;
  wall: Wallpaper;
  setWall: (v: Wallpaper) => void;
}) {
  const theme = THEMES[ti];
  return (
    <div className="space-y-6">
      <div>
        <div className="mb-3 flex items-baseline justify-between">
          <span className="text-[13px] font-semibold">Theme</span>
          <span className="text-[12px] text-ink/60">{theme.name}</span>
        </div>
        <div className="grid grid-cols-5 gap-2" role="radiogroup" aria-label="Theme">
          {THEMES.map((t, i) => (
            <button
              key={t.name}
              role="radio"
              aria-checked={i === ti}
              aria-label={`${t.name}: ${t.note}`}
              title={t.name}
              onClick={() => setTi(i)}
              className={clsx(
                "relative aspect-[4/3] rounded-[6px] transition-transform duration-300 hover:-translate-y-0.5",
                i === ti ? "ring-2 ring-white ring-offset-2 ring-offset-transparent" : "ring-1 ring-white/15",
              )}
              style={{ background: `linear-gradient(${t.angle + 90}deg, ${t.bg}, ${t.grad})` }}
            >
              <span className="absolute bottom-1.5 right-1.5 size-[8px] rounded-[2px]" style={{ background: t.accent }} />
            </button>
          ))}
        </div>
        <p className="mt-2.5 text-[12px] text-ink/55">{theme.note}</p>
      </div>
      <div>
        <div className="mb-2 text-[13px] font-semibold">Style</div>
        <Seg label="Style" value={shape} onChange={setShape} options={[{ v: "notch", l: "Notch" }, { v: "pill", l: "Floating pill" }]} />
      </div>
      <div>
        <div className="mb-2 flex justify-between text-[13px]">
          <span className="font-semibold">Corner radius</span>
          <span className="font-mono text-ink/55">{radius}</span>
        </div>
        <input type="range" min={6} max={40} value={radius} onChange={(e) => setRadius(+e.target.value)} className="w-full accent-[var(--color-cyan)]" aria-label="Corner radius" />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <div className="mb-2 text-[13px] font-semibold">Frosted glass</div>
          <Seg label="Glass" value={glass} onChange={setGlass} options={[{ v: "on", l: "On" }, { v: "off", l: "Off" }]} />
        </div>
        <div>
          <div className="mb-2 text-[13px] font-semibold">Wallpaper</div>
          <Seg label="Wallpaper" value={wall} onChange={setWall} options={[{ v: "dusk", l: "Dusk" }, { v: "ocean", l: "Sea" }, { v: "paper", l: "Light" }]} />
        </div>
      </div>
    </div>
  );
}

export function ThemeStudio() {
  const [ti, setTi] = useState(1);
  const [shape, setShape] = useState<"notch" | "pill">("notch");
  const [radius, setRadius] = useState(28);
  const [glass, setGlass] = useState<"on" | "off">("on");
  const [wall, setWall] = useState<Wallpaper>("dusk");
  const [tab, setTab] = useState<PanelTab>("music");
  const theme = THEMES[ti];
  const props = { ti, setTi, shape, setShape, radius, setRadius, glass, setGlass, wall, setWall };

  return (
    <section className="relative py-[clamp(80px,10vw,140px)]" data-island="Make it yours" data-tone="pink">
      <div
        aria-hidden
        className="absolute inset-0 -z-10 transition-[background] duration-700"
        style={{ background: `radial-gradient(50% 50% at 50% 55%, color-mix(in srgb, ${theme.accent} 20%, transparent), transparent 70%)` }}
      />
      <div className="container-x">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <div className="eyebrow">Make it yours</div>
            <SplitReveal className="display-lg mt-5 max-w-[13ch]">
              Thirteen themes. <span className="accent-grad font-serif font-normal italic">Endless</span> ways to tune them.
            </SplitReveal>
          </div>
          <Reveal delay={0.1}>
            <p className="max-w-[44ch] text-[16.5px] leading-relaxed text-ink/65">
              Seven dark themes and six light ones, frosted glass, gradients or your own picture, size, shape and corners.
              Settings shows a live preview, just like this one. Go on, play.
            </p>
          </Reveal>
        </div>

        <Reveal delay={0.1}>
          <div className="relative mt-14">
            {/* The preview desktop, with the Settings panel floating over its wallpaper like a macOS window. */}
            <FitScale width={SCREEN.w} height={SCREEN.h}>
              <div data-cursor="native">
                <Desktop state={{ mode: "open", tab }} theme={theme} wallpaper={wall} shape={shape} radius={radius} glass={glass === "on"} onTab={setTab} />
              </div>
            </FitScale>
            <div className="glass glass-dark right-6 z-10 mt-4 w-full rounded-[7px] lg:absolute lg:top-[33%] lg:mt-0 lg:w-[360px]">
              {/* A Windows 11-style title bar: NotchPro is a Windows app. */}
              <div className="flex items-center gap-2 border-b border-white/10 py-2.5 pl-5 pr-3">
                <span className="text-[12.5px] text-ink/70">NotchPro Settings › Appearance</span>
                <span aria-hidden className="ml-auto flex items-center gap-4 pr-1 text-[13px] leading-none text-ink/45">
                  <span>—</span>
                  <span className="inline-block size-[10px] rounded-[2px] border border-current" />
                  <span>✕</span>
                </span>
              </div>
              <div className="p-5">
                <Controls {...props} />
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
