"use client";

import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { ProductIsland } from "@/components/island/ProductIsland";
import type { ActivityKind } from "@/components/island/activities";
import { THEMES } from "@/components/island/themes";
import { Reveal } from "@/components/fx/Reveal";
import { SplitReveal } from "@/components/fx/Split";

const FACES: { kind: ActivityKind; label: string }[] = [
  { kind: "time", label: "Time" },
  { kind: "date", label: "Date" },
  { kind: "weather", label: "Weather" },
  { kind: "battery", label: "Battery" },
  { kind: "timeweather", label: "Time + weather" },
  { kind: "cpu", label: "CPU" },
  { kind: "cat", label: "Cat" },
  { kind: "dog", label: "Dog" },
  { kind: "bunny", label: "Napping bunny" },
];

export function Resting() {
  const [pick, setPick] = useState<number | "turns">("turns");
  const [turn, setTurn] = useState(6);

  useEffect(() => {
    if (pick !== "turns") return;
    const id = window.setInterval(() => setTurn((t) => (t + 1) % FACES.length), 2600);
    return () => window.clearInterval(id);
  }, [pick]);

  const face = FACES[pick === "turns" ? turn : pick];

  return (
    <section className="relative overflow-hidden py-[clamp(64px,8vw,112px)]" data-island="Resting faces" data-tone="teal">
      <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(50%_60%_at_80%_50%,rgba(16,120,150,.25),transparent_70%)]" />
      <div className="container-x grid items-center gap-14 lg:grid-cols-[1fr_1.1fr]">
        <div>
          <Reveal>
            <div className="eyebrow">Resting faces</div>
          </Reveal>
          <SplitReveal className="display-md mt-5 max-w-[14ch]">
            When nothing&apos;s going on, it <span className="accent-grad font-serif font-normal italic">rests</span> your way.
          </SplitReveal>
          <Reveal delay={0.15}>
            <p className="mt-6 max-w-[52ch] text-[clamp(16px,1.4vw,18px)] leading-relaxed text-ink/65">
              Show the time, the date, the weather, your battery or CPU. Or keep a pixel pet: a cat, dog or bunny that
              walks, sits, blinks and naps while you&apos;re away. Or let them take turns.
            </p>
          </Reveal>
          <Reveal delay={0.25}>
            <div className="mt-8 flex flex-wrap gap-2" role="radiogroup" aria-label="Resting face">
              <button
                role="radio"
                aria-checked={pick === "turns"}
                onClick={() => setPick("turns")}
                className={`h-9 rounded-[26px] px-3.5 text-[13.5px] font-medium transition ${
                  pick === "turns" ? "bg-white text-[#0a0b1d]" : "glass glass-thin text-ink/80"
                }`}
              >
                Take turns
              </button>
              {FACES.map((f, i) => (
                <button
                  key={f.kind}
                  role="radio"
                  aria-checked={pick === i}
                  onClick={() => setPick(i)}
                  className={`h-9 rounded-[26px] px-3.5 text-[13.5px] transition ${
                    pick === i ? "bg-white text-[#0a0b1d]" : "glass glass-thin text-ink/80"
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </Reveal>
        </div>

        <Reveal delay={0.1}>
          <div
            className="glass relative flex aspect-[16/11] justify-center overflow-hidden rounded-[26px]"
            data-cursor="native"
            style={{
              background:
                "radial-gradient(70% 60% at 30% 20%, rgba(58,40,140,.7), transparent 65%), radial-gradient(60% 60% at 90% 90%, rgba(16,120,150,.55), transparent 65%), linear-gradient(160deg,#0e1030,#0b0c22)",
            }}
          >
            <div className="origin-top scale-[1.35] sm:scale-[1.6]">
              <ProductIsland state={{ mode: "activity", kind: face.kind }} theme={THEMES[0]} />
            </div>
            {/* A soft reflection of the pill on the "desk" below. */}
            <div aria-hidden className="absolute inset-x-[20%] top-[38%] h-[30%] bg-[radial-gradient(closest-side,rgba(143,124,255,.22),transparent)] blur-2xl" />
            <div aria-hidden className="absolute inset-x-0 bottom-0 h-1/2 bg-[repeating-linear-gradient(90deg,rgba(255,255,255,.035)_0_1px,transparent_1px_56px),repeating-linear-gradient(0deg,rgba(255,255,255,.035)_0_1px,transparent_1px_56px)] [mask-image:linear-gradient(transparent,#000)]" />
            <motion.div
              key={face.label}
              className="absolute bottom-6 left-1/2 -translate-x-1/2 font-mono text-[12px] tracking-[0.14em] text-white/50 uppercase"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
            >
              {face.label}
            </motion.div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
