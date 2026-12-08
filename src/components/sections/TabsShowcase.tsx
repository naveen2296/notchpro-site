"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useInView } from "motion/react";
import { ProductIsland, TABS } from "@/components/island/ProductIsland";
import type { PanelTab } from "@/components/island/panels";
import { ONYX } from "@/components/island/themes";
import { FitScale } from "@/components/island/FitScale";
import { prefersReducedMotion } from "@/lib/gsap";

// Inside the island: its tabs next to the island itself, open on that tab. It steps through them on its
// own while you look, until you pick one. On phones the island is drawn narrow (cards stacked, scrolling inside)
// at full size, so it stays readable.

const COPY: Record<PanelTab, string> = {
  home: "Clock, weather, music, sound, Bluetooth.",
  music: "Any player, synced lyrics. Pause: your history.",
  alerts: "Every app's notifications, grouped.",
  controls: "Wi-Fi, Bluetooth, Night light, Focus, power.",
  clipboard: "All you copied, searchable. Plus a file shelf.",
  pdf: "33 tools. Big files open at once.",
  meetings: "Recorded when you say so. Transcribed on your PC.",
  bot: "Type or say it. The bot does it.",
  timer: "Focus sessions, streaks, a mascot.",
  desktops: "Every virtual desktop and its windows.",
};

const STEP_MS = 5200;
const NARROW = { w: 0, h: 470 };

function useWidth<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [w, setW] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setW(e.contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, w] as const;
}

export function TabsShowcase() {
  const section = useRef<HTMLElement>(null);
  const inView = useInView(section, { amount: 0.4 });
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState(false);
  const [stage, stageW] = useWidth<HTMLDivElement>();
  const tab = TABS[i].id;
  const narrow = stageW > 0 && stageW < 640;

  // Step through the tabs while the section is on screen, until someone picks one.
  useEffect(() => {
    if (!inView || picked || prefersReducedMotion()) return;
    const id = window.setInterval(() => setI((x) => (x + 1) % TABS.length), STEP_MS);
    return () => window.clearInterval(id);
  }, [inView, picked]);

  const pick = (k: number) => {
    setPicked(true);
    setI(k);
  };

  return (
    <section ref={section} id="tabs" className="relative py-[clamp(48px,6vw,88px)]" data-island="Inside the island" data-tone="brand">
      <div className="mx-auto grid w-full max-w-[1560px] items-center gap-8 px-[clamp(20px,3.5vw,56px)] lg:grid-cols-[minmax(0,0.6fr)_minmax(0,1.4fr)] lg:gap-10">
        <div>
          <div className="eyebrow">Inside the island</div>
          <h2 className="display-md mt-4">
            Every tab. <span className="accent-grad font-serif font-normal italic">One hover.</span>
          </h2>
          <ol className="mt-8 hidden space-y-1 lg:block">
            {TABS.map((t, k) => {
              const on = k === i;
              return (
                <li key={t.id}>
                  <button
                    onClick={() => pick(k)}
                    aria-pressed={on}
                    className={`group relative flex w-full items-center gap-4 overflow-hidden rounded-[20px] px-4 py-2.5 text-left transition-all duration-500 ${on ? "glass" : "hover:bg-white/[0.04]"}`}
                  >
                    <span className={`grid size-9 shrink-0 place-items-center rounded-[12px] transition-colors ${on ? "bg-white text-[#0a0a0b]" : "bg-white/[0.06] text-ink/60"}`}>
                      <t.Icon size={17} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className={`block font-display text-[clamp(18px,1.6vw,24px)] font-semibold tracking-[-0.03em] transition-colors ${on ? "text-white" : "text-ink/35 group-hover:text-ink/70"}`}>{t.label}</span>
                      <AnimatePresence initial={false}>
                        {on && (
                          <motion.span initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="block overflow-hidden text-[13.5px] text-ink/60">
                            {COPY[t.id]}
                          </motion.span>
                        )}
                      </AnimatePresence>
                    </span>
                    {/* How long until the next tab. */}
                    {on && !picked && inView && (
                      <motion.span key={`p-${k}`} aria-hidden className="absolute inset-x-4 bottom-1 h-[2px] origin-left rounded-full bg-white/40" initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: STEP_MS / 1000, ease: "linear" }} />
                    )}
                  </button>
                </li>
              );
            })}
          </ol>
        </div>

        {/* The island on a black stage, lit from above. */}
        <div className="glass relative flex flex-col justify-center overflow-hidden rounded-[30px] p-3 sm:rounded-[36px] sm:p-[clamp(16px,3vw,40px)] lg:min-h-[520px]">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.div
              key={tab}
              aria-hidden
              className="pointer-events-none absolute inset-x-0 bottom-[-0.12em] hidden select-none text-center font-display text-[clamp(90px,12vw,200px)] font-bold leading-none tracking-[-0.06em] text-transparent [-webkit-text-stroke:1px_rgba(255,255,255,.12)] lg:block"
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
          <div ref={stage} className="relative" data-cursor="native">
            {narrow ? (
              <div className="flex justify-center">
                <ProductIsland state={{ mode: "open", tab }} theme={ONYX} shape="pill" radius={30} openSize={{ ...NARROW, w: stageW }} onTab={(t) => pick(TABS.findIndex((x) => x.id === t))} />
              </div>
            ) : (
              stageW > 0 && (
                <FitScale width={900} height={318}>
                  <ProductIsland state={{ mode: "open", tab }} theme={ONYX} shape="pill" radius={36} onTab={(t) => pick(TABS.findIndex((x) => x.id === t))} />
                </FitScale>
              )
            )}
          </div>
          <AnimatePresence mode="wait" initial={false}>
            <motion.p key={tab} className="relative mt-4 px-2 text-center text-[14px] text-ink/60 lg:hidden" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
              <span className="font-semibold text-ink">{TABS[i].label}.</span> {COPY[tab]}
            </motion.p>
          </AnimatePresence>
          <div className="relative mt-5 flex items-center gap-1.5 px-2 lg:mt-8 lg:px-0">
            {TABS.map((t, k) => (
              <button key={t.id} onClick={() => pick(k)} aria-label={`Show ${t.label}`} className="flex h-4 flex-1 items-center">
                <span className="h-[3px] w-full overflow-hidden rounded-full bg-white/10">
                  <span className="block h-full rounded-full bg-white transition-transform duration-700" style={{ transform: `scaleX(${k <= i ? 1 : 0})`, transformOrigin: "left" }} />
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
