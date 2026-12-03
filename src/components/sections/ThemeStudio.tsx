"use client";

import { useState } from "react";
import { motion } from "motion/react";
import clsx from "clsx";
import { FitScale } from "@/components/island/FitScale";
import type { PanelTab } from "@/components/island/panels";
import { THEMES } from "@/components/island/themes";
import { Reveal, SplitWords } from "@/components/fx/Reveal";
import { Desktop, SCREEN, type Wallpaper } from "./DemoScreen";

function Seg<T extends string>({ value, options, onChange, label }: { value: T; options: { v: T; l: string }[]; onChange: (v: T) => void; label: string }) {
  return (
    <div role="radiogroup" aria-label={label} className="relative grid rounded-[7px] bg-white/[0.05] p-1" style={{ gridTemplateColumns: `repeat(${options.length},1fr)` }}>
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

export function ThemeStudio() {
  const [ti, setTi] = useState(1);
  const [shape, setShape] = useState<"notch" | "pill">("notch");
  const [radius, setRadius] = useState(28);
  const [glass, setGlass] = useState<"on" | "off">("on");
  const [wall, setWall] = useState<Wallpaper>("dusk");
  const [tab, setTab] = useState<PanelTab>("music");
  const theme = THEMES[ti];

  return (
    <section className="relative py-[clamp(72px,9vw,128px)]" data-island="Make it yours">
      <div
        aria-hidden
        className="absolute inset-0 -z-10 transition-[background] duration-700"
        style={{ background: `radial-gradient(50% 50% at 70% 45%, color-mix(in srgb, ${theme.accent} 18%, transparent), transparent 70%)` }}
      />
      <div className="container-x">
        <div className="max-w-[820px]">
          <Reveal>
            <div className="eyebrow">Make it yours</div>
          </Reveal>
          <h2 className="mt-4 text-[clamp(34px,5vw,68px)] font-semibold leading-[1] tracking-[-0.045em]">
            <SplitWords text="Thirteen themes. Endless ways to tune them." accent={["Endless"]} />
          </h2>
          <Reveal delay={0.15}>
            <p className="mt-6 max-w-[58ch] text-[clamp(16px,1.4vw,18px)] leading-relaxed text-ink/65">
              Seven dark themes and six light ones, frosted glass, gradients or your own picture, size, shape and
              corners. Settings shows a live preview, just like this one. Go on, play.
            </p>
          </Reveal>
        </div>

        <div className="mt-14 grid gap-6 lg:grid-cols-[340px_1fr]">
          <Reveal className="order-2 lg:order-1">
            <div className="glass space-y-6 rounded-[7px] p-5">
              <div>
                <div className="mb-3 flex items-baseline justify-between">
                  <span className="text-[13px] font-semibold">Theme</span>
                  <span className="text-[12px] text-ink/50">{theme.name}</span>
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
                        i === ti ? "ring-2 ring-white ring-offset-2 ring-offset-[#0b0c1e]" : "ring-1 ring-white/10",
                      )}
                      style={{ background: `linear-gradient(${t.angle + 90}deg, ${t.bg}, ${t.grad})` }}
                    >
                      <span className="absolute bottom-1.5 right-1.5 size-[8px] rounded-[2px]" style={{ background: t.accent }} />
                    </button>
                  ))}
                </div>
                <p className="mt-2.5 text-[12px] text-ink/45">{theme.note}</p>
              </div>

              <div>
                <div className="mb-2 text-[13px] font-semibold">Style</div>
                <Seg
                  label="Style"
                  value={shape}
                  onChange={setShape}
                  options={[
                    { v: "notch", l: "Notch" },
                    { v: "pill", l: "Floating pill" },
                  ]}
                />
              </div>

              <div>
                <div className="mb-2 flex justify-between text-[13px]">
                  <span className="font-semibold">Corner radius</span>
                  <span className="font-mono text-ink/50">{radius}</span>
                </div>
                <input
                  type="range"
                  min={6}
                  max={40}
                  value={radius}
                  onChange={(e) => setRadius(+e.target.value)}
                  className="w-full accent-[var(--color-cyan)]"
                  aria-label="Corner radius"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <div className="mb-2 text-[13px] font-semibold">Frosted glass</div>
                  <Seg
                    label="Glass"
                    value={glass}
                    onChange={setGlass}
                    options={[
                      { v: "on", l: "On" },
                      { v: "off", l: "Off" },
                    ]}
                  />
                </div>
                <div>
                  <div className="mb-2 text-[13px] font-semibold">Wallpaper</div>
                  <Seg
                    label="Wallpaper"
                    value={wall}
                    onChange={setWall}
                    options={[
                      { v: "dusk", l: "Dusk" },
                      { v: "ocean", l: "Sea" },
                      { v: "paper", l: "Light" },
                    ]}
                  />
                </div>
              </div>
            </div>
          </Reveal>

          <Reveal delay={0.1} className="order-1 lg:order-2">
            <div className="lg:sticky lg:top-24">
              <FitScale width={SCREEN.w} height={520}>
                <div className="h-[520px] overflow-hidden rounded-[7px] [mask-image:linear-gradient(#000_80%,transparent)]">
                  <Desktop
                    state={{ mode: "open", tab }}
                    theme={theme}
                    wallpaper={wall}
                    shape={shape}
                    radius={radius}
                    glass={glass === "on"}
                    onTab={setTab}
                  />
                </div>
              </FitScale>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
