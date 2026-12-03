"use client";

import { useRef, useState } from "react";
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "motion/react";
import { FitScale } from "@/components/island/FitScale";
import type { PanelTab } from "@/components/island/panels";
import { THEMES } from "@/components/island/themes";
import { scrollToTarget } from "@/components/fx/SmoothScroll";
import { Desktop } from "./DemoScreen";

// "Point at it. It opens." A pinned stage: scrolling walks the open island through its tabs.

const STEPS: { tab: PanelTab; kicker: string; title: string; body: string }[] = [
  {
    tab: "home",
    kicker: "Home",
    title: "A Home page you arrange",
    body: "Pick from 22 cards: clock, weather, now playing, volume, Bluetooth, calendar, screen time and more. Drag them around and resize them on a simple grid.",
  },
  {
    tab: "music",
    kicker: "Music",
    title: "Your music, right at the top",
    body: "Spotify, YouTube Music, Apple Music, your browser or any Windows player. Album art, scrubbing, per-app volume and synced lyrics.",
  },
  {
    tab: "controls",
    kicker: "Controls",
    title: "Quick settings, quicker",
    body: "Brightness and volume, Wi-Fi, Bluetooth, Night light, Focus and Mute, plus a Battery, Balanced or Performance switch.",
  },
  {
    tab: "clipboard",
    kicker: "Clipboard & shelf",
    title: "Everything you copied",
    body: "Search your clipboard history, even the text inside screenshots, read on your PC. Password managers are skipped. Drop files on the shelf for later.",
  },
  {
    tab: "pdf",
    kicker: "PDF Studio",
    title: "33 PDF tools, built in",
    body: "Merge, split, compress, convert, organize, sign, protect and more, all on your PC. A 1,500-page file opens at once.",
  },
  {
    tab: "meetings",
    kicker: "Meetings",
    title: "Notes from your calls",
    body: "Record a meeting when you choose to. It's transcribed on your PC by Whisper, with a written summary and the action items.",
  },
];

export function Tour() {
  const ref = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState(0);
  const [manual, setManual] = useState<PanelTab | null>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });

  useMotionValueEvent(scrollYProgress, "change", (p) => {
    const i = Math.min(STEPS.length - 1, Math.max(0, Math.floor(p * STEPS.length)));
    if (i !== step) {
      setStep(i);
      setManual(null);
    }
  });

  const s = STEPS[step];
  const goTo = (i: number) => {
    const el = ref.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    const range = el.offsetHeight - window.innerHeight;
    scrollToTarget(top + range * ((i + 0.5) / STEPS.length), 0);
  };

  return (
    <section id="tour" ref={ref} className="relative" style={{ height: `${STEPS.length * 90 + 60}vh` }} data-island="The tour">
      <div className="sticky top-0 flex h-screen flex-col justify-center overflow-hidden py-[clamp(64px,9vh,100px)]">
        <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(60%_50%_at_50%_60%,rgba(58,40,140,.35),transparent_70%)]" />
        <div className="container-x">
          <div className="grid items-end gap-6 md:grid-cols-[1fr_1.1fr]">
            <div>
              <div className="eyebrow">Point at it. It opens.</div>
              <div className="relative mt-3 h-[clamp(84px,11vw,124px)]">
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.h2
                    key={s.title}
                    className="absolute inset-0 text-[clamp(32px,4.8vw,64px)] font-semibold leading-[1] tracking-[-0.04em]"
                    initial={{ y: 40, opacity: 0, filter: "blur(10px)" }}
                    animate={{ y: 0, opacity: 1, filter: "blur(0px)" }}
                    exit={{ y: -40, opacity: 0, filter: "blur(10px)" }}
                    transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                  >
                    {s.title}
                  </motion.h2>
                </AnimatePresence>
              </div>
            </div>
            <div className="relative min-h-[84px]">
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.p
                  key={s.body}
                  className="absolute inset-x-0 bottom-0 max-w-[52ch] text-[clamp(15px,1.35vw,17.5px)] leading-relaxed text-ink/65"
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1, transition: { delay: 0.08, duration: 0.5, ease: [0.16, 1, 0.3, 1] } }}
                  exit={{ y: -14, opacity: 0, transition: { duration: 0.2 } }}
                >
                  {s.body}
                </motion.p>
              </AnimatePresence>
            </div>
          </div>

          <div className="mx-auto mt-[clamp(20px,4vh,44px)] max-w-[min(1100px,calc((100svh-330px)*2.6))]">
            <FitScale width={1000} height={384}>
              <div className="h-[384px] overflow-hidden rounded-[7px] [mask-image:linear-gradient(#000_80%,transparent)]">
                <Desktop
                  width={1000}
                  height={384}
                  state={{ mode: "open", tab: manual ?? s.tab }}
                  theme={THEMES[1]}
                  onTab={(t) => setManual(t)}
                />
              </div>
            </FitScale>
          </div>

          <div className="mx-auto mt-6 flex max-w-[1100px] gap-1.5 overflow-x-auto pb-1 [scrollbar-width:none]">
            {STEPS.map((x, i) => (
              <button
                key={x.tab}
                onClick={() => goTo(i)}
                className="group flex min-w-[110px] flex-1 flex-col gap-2 rounded-[7px] px-1 py-1 text-left"
                aria-current={i === step ? "step" : undefined}
              >
                <span className="relative h-[3px] w-full overflow-hidden rounded-[2px] bg-white/10">
                  <motion.span
                    className="absolute inset-y-0 left-0 rounded-[2px] bg-[linear-gradient(90deg,#6ef5ff,#8f7cff,#ff5ac8)]"
                    initial={false}
                    animate={{ width: i < step ? "100%" : i === step ? "100%" : "0%", opacity: i <= step ? 1 : 0 }}
                    transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                  />
                </span>
                <span className={`text-[12.5px] transition-colors ${i === step ? "text-ink" : "text-ink/40 group-hover:text-ink/70"}`}>
                  {x.kicker}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
