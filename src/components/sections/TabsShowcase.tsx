"use client";

import { useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useGSAP, ScrollTrigger } from "@/lib/gsap";
import { ProductIsland, TABS } from "@/components/island/ProductIsland";
import type { PanelTab } from "@/components/island/panels";
import { ONYX } from "@/components/island/themes";
import { FitScale } from "@/components/island/FitScale";

// Inside the island: its eight tabs as a list you can scroll through (or click), next to the island itself,
// open on that tab. Pinned on wide screens.

const COPY: Record<PanelTab, string> = {
  home: "22 cards you arrange: clock, music, sound, Bluetooth.",
  music: "Any player, album art, scrubbing, synced lyrics.",
  controls: "Wi-Fi, Bluetooth, Night light, Focus and power.",
  clipboard: "Everything you copied, searchable, plus a file shelf.",
  pdf: "33 tools. A 1,500-page file opens at once.",
  meetings: "Recorded when you say so, transcribed on your PC.",
  timer: "Focus sessions, streaks and a mascot that runs.",
  desktops: "Every virtual desktop and its windows.",
};

export function TabsShowcase() {
  const section = useRef<HTMLElement>(null);
  const [i, setI] = useState(0);
  const tab = TABS[i].id;

  useGSAP(
    () => {
      ScrollTrigger.create({
        trigger: section.current,
        start: "top top",
        end: () => `+=${window.innerHeight * 3}`,
        pin: window.innerWidth >= 1024,
        onUpdate: (self) => setI(Math.min(TABS.length - 1, Math.floor(self.progress * TABS.length * 0.999))),
      });
    },
    { scope: section },
  );

  return (
    <section ref={section} id="tabs" className="relative" data-island="Inside the island" data-tone="brand">
      <div className="mx-auto grid min-h-[100svh] w-full max-w-[1560px] items-center gap-10 px-[clamp(20px,3.5vw,56px)] py-16 lg:grid-cols-[minmax(0,0.72fr)_minmax(0,1.28fr)] lg:items-stretch">
        <div>
          <div className="eyebrow">Inside the island</div>
          <h2 className="display-md mt-4">
            Eight tabs. <span className="accent-grad font-serif font-normal italic">One hover.</span>
          </h2>
          <ol className="mt-8 space-y-1">
            {TABS.map((t, k) => {
              const on = k === i;
              return (
                <li key={t.id}>
                  <button
                    onClick={() => setI(k)}
                    className={`group flex w-full items-center gap-4 rounded-[20px] px-4 py-3 text-left transition-all duration-500 ${on ? "glass" : "hover:bg-white/[0.04]"}`}
                  >
                    <span className={`grid size-10 shrink-0 place-items-center rounded-[12px] transition-colors ${on ? "bg-white text-[#0a0a0b]" : "bg-white/[0.06] text-ink/60"}`}>
                      <t.Icon size={18} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className={`block font-display text-[clamp(20px,1.8vw,28px)] font-semibold tracking-[-0.03em] transition-colors ${on ? "text-white" : "text-ink/35 group-hover:text-ink/70"}`}>{t.label}</span>
                      <AnimatePresence initial={false}>
                        {on && (
                          <motion.span initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="block overflow-hidden text-[14px] text-ink/60">
                            {COPY[t.id]}
                          </motion.span>
                        )}
                      </AnimatePresence>
                    </span>
                    <span className="font-mono text-[11px] text-ink/30">{String(k + 1).padStart(2, "0")}</span>
                  </button>
                </li>
              );
            })}
          </ol>
        </div>

        {/* The island on a black stage, lit from above. */}
        <div className="glass relative flex h-full min-h-[560px] flex-col justify-center overflow-hidden rounded-[36px] p-[clamp(16px,3vw,40px)]">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.div
              key={tab}
              aria-hidden
              className="pointer-events-none absolute inset-x-0 bottom-[-0.12em] select-none text-center font-display text-[clamp(90px,13vw,220px)] font-bold leading-none tracking-[-0.06em] text-transparent [-webkit-text-stroke:1px_rgba(255,255,255,.12)]"
              initial={{ y: 60, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -40, opacity: 0 }}
              transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            >
              {TABS[i].label}
            </motion.div>
          </AnimatePresence>
          <div aria-hidden className="absolute inset-0 bg-[radial-gradient(70%_60%_at_50%_0%,rgba(255,255,255,.14),transparent_70%)]" />
          <div aria-hidden className="absolute inset-0 opacity-[0.06] [background-image:linear-gradient(rgba(255,255,255,.7)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.7)_1px,transparent_1px)] [background-size:40px_40px] [mask-image:linear-gradient(#000,transparent)]" />
          <div className="relative" data-cursor="native">
            <FitScale width={900} height={318}>
              <ProductIsland state={{ mode: "open", tab }} theme={ONYX} shape="pill" radius={36} onTab={(t) => setI(TABS.findIndex((x) => x.id === t))} />
            </FitScale>
          </div>
          <div className="relative mt-8 flex items-center gap-1.5">
            {TABS.map((t, k) => (
              <span key={t.id} className="h-[3px] flex-1 overflow-hidden rounded-full bg-white/10">
                <span className="block h-full rounded-full bg-white transition-transform duration-700" style={{ transform: `scaleX(${k <= i ? 1 : 0})`, transformOrigin: "left" }} />
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
