"use client";

import { useEffect, useState } from "react";
import { ProductIsland, type IslandState } from "@/components/island/ProductIsland";
import { FitScale } from "@/components/island/FitScale";
import { THEMES } from "@/components/island/themes";
import type { ActivityKind } from "@/components/island/activities";
import { ScrollWords, SplitReveal } from "@/components/fx/Split";
import { TiltCard } from "@/components/fx/TiltCard";
import { Reveal } from "@/components/fx/Reveal";

/* ------------------------------------------------------------------ The statement */

export function Statement() {
  return (
    <section className="relative py-[clamp(110px,16vw,220px)]" data-island="Why NotchPro" data-tone="deep">
      <div className="container-x">
        <div className="eyebrow mb-8">Why NotchPro</div>
        <ScrollWords
          className="max-w-[22ch] font-display text-[clamp(34px,5.2vw,78px)] font-semibold leading-[1.04] tracking-[-0.045em]"
          accent={["island", "away"]}
          text="Every PC has a strip at the top of the screen that does nothing. NotchPro turns it into a living island for your music, files, meetings and the hundred small jobs in between, then gets out of the way."
        />
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ How it works */

function useCycle<T>(items: T[], ms: number) {
  const [i, setI] = useState(0);
  useEffect(() => {
    const id = window.setInterval(() => setI((x) => (x + 1) % items.length), ms);
    return () => window.clearInterval(id);
  }, [items.length, ms]);
  return items[i];
}

const STAGE = "radial-gradient(90% 120% at 50% 0%, rgba(58,40,140,.55), transparent 70%), radial-gradient(60% 80% at 90% 100%, rgba(16,120,150,.45), transparent 70%), linear-gradient(180deg,#0d0f26,#070816)";

function StepOpen() {
  const state = useCycle<IslandState>([{ mode: "activity", kind: "time" }, { mode: "open", tab: "home" }], 2600);
  return (
    <FitScale width={960} height={360} max={1}>
      <div className="relative flex h-[360px] justify-center" data-cursor="native">
        <ProductIsland state={state} theme={THEMES[1]} />
        {/* A pointer that rises to the top edge, like your mouse. */}
        <svg
          viewBox="0 0 24 24"
          className="absolute left-[56%] size-[44px] drop-shadow-[0_4px_10px_rgba(0,0,0,.6)] transition-all duration-[1200ms] ease-[cubic-bezier(.16,1,.3,1)]"
          style={{ top: state.mode === "open" ? 40 : 250 }}
          aria-hidden
        >
          <path d="M5 3l14 8-6 1.6L10 19z" fill="#fff" stroke="#0a0b1d" strokeWidth="1.2" strokeLinejoin="round" />
        </svg>
      </div>
    </FitScale>
  );
}

function StepAlive() {
  const kind = useCycle<ActivityKind>(["music", "download", "message", "timer"], 2600);
  return (
    <FitScale width={460} height={172} max={1.25}>
      <div className="flex h-[172px] justify-center pt-0">
        <ProductIsland state={{ mode: "activity", kind }} theme={THEMES[1]} />
      </div>
    </FitScale>
  );
}

function StepYours() {
  const theme = useCycle([THEMES[1], THEMES[10], THEMES[3], THEMES[11], THEMES[2], THEMES[12]], 1800);
  return (
    <FitScale width={420} height={172} max={1.3}>
      <div className="flex h-[172px] flex-col items-center gap-5">
        <ProductIsland state={{ mode: "activity", kind: "timeweather" }} theme={theme} />
        <div className="flex gap-1.5">
          {[THEMES[1], THEMES[10], THEMES[3], THEMES[11], THEMES[2], THEMES[12]].map((t) => (
            <span
              key={t.name}
              className="h-5 w-8 rounded-[5px] transition-all duration-500"
              style={{
                background: `linear-gradient(${t.angle + 90}deg, ${t.bg}, ${t.grad})`,
                boxShadow: t === theme ? `0 0 0 2px #fff, 0 0 18px ${t.accent}` : "inset 0 0 0 1px rgba(255,255,255,.15)",
              }}
            />
          ))}
        </div>
        <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-white/50">{theme.name}</span>
      </div>
    </FitScale>
  );
}

const STEPS = [
  { n: "01", t: "Point at the top", b: "Move your mouse to the top-centre of the screen and the island opens. Move away and it tucks itself back in. No clicks, no new window.", V: StepOpen, color: "110,245,255" },
  { n: "02", t: "It comes alive", b: "Songs, downloads, timers, notifications and AI agents appear on the pill as they happen, then step aside when they're done.", V: StepAlive, color: "255,90,200" },
  { n: "03", t: "Make it yours", b: "Thirteen themes, frosted glass, your own size and shape, the tabs you want in the order you want. Settings shows it all live.", V: StepYours, color: "180,140,255" },
];

export function HowItWorks() {
  return (
    <section id="how" className="relative scroll-mt-10 py-[clamp(80px,10vw,140px)]" data-island="How it works" data-tone="violet">
      <div className="container-x">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <div className="eyebrow">How it works</div>
            <SplitReveal className="display-lg mt-5 max-w-[12ch]">Three seconds to learn.</SplitReveal>
          </div>
          <Reveal delay={0.1}>
            <p className="max-w-[42ch] text-[17px] leading-relaxed text-ink/65">
              NotchPro sits quietly at the top-centre of your main screen, on any Windows 10 or 11 PC, notch or no notch.
              There&apos;s nothing to set up before it&apos;s useful.
            </p>
          </Reveal>
        </div>

        <div className="mt-14 grid gap-4 lg:grid-cols-3">
          {STEPS.map(({ n, t, b, V, color }, i) => (
            <Reveal key={n} delay={i * 0.1}>
              <TiltCard className="h-full" color={color}>
                <div className="flex h-full flex-col">
                  <div className="relative m-2 overflow-hidden rounded-[6px] border border-white/[0.06]" style={{ background: STAGE }}>
                    <div className="flex h-[200px] items-start justify-center overflow-hidden">
                      <div className="w-full">
                        <V />
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-1 flex-col p-6 pt-4">
                    <span className="font-mono text-[12px] text-ink/40">{n}</span>
                    <h3 className="mt-2 text-[24px] font-semibold tracking-[-0.03em]">{t}</h3>
                    <p className="mt-2 text-[15px] leading-relaxed text-ink/60">{b}</p>
                  </div>
                </div>
              </TiltCard>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
