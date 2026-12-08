"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useInView } from "motion/react";
import clsx from "clsx";
import { ProductIsland } from "./ProductIsland";
import type { ActivityKind } from "./activities";
import type { PanelTab } from "./panels";
import { ONYX, THEMES, type IslandTheme } from "./themes";
import { FitScale } from "./FitScale";
import { prefersReducedMotion } from "@/lib/gsap";

/** Width of an element, kept up to date. */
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

/** A black stage lit from above, with a faint grid: where the demo islands sit. */
export function Stage({ children, className, label }: { children: React.ReactNode; className?: string; label?: string }) {
  return (
    <div className={clsx("glass relative overflow-hidden rounded-[30px] p-3 sm:p-6", className)} data-cursor="native">
      <div aria-hidden className="absolute inset-0 bg-[radial-gradient(70%_60%_at_50%_0%,rgba(255,255,255,.13),transparent_70%)]" />
      <div aria-hidden className="absolute inset-0 opacity-[0.06] [background-image:linear-gradient(rgba(255,255,255,.7)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.7)_1px,transparent_1px)] [background-size:40px_40px] [mask-image:linear-gradient(#000,transparent)]" />
      {label && (
        <div className="relative mb-3 flex items-center gap-2 px-1 text-[11.5px] font-medium text-ink/45 sm:mb-4">
          <span className="size-1.5 rounded-full bg-[#30d158] shadow-[0_0_8px_#30d158]" /> {label}
        </div>
      )}
      <div className="relative">{children}</div>
    </div>
  );
}

/**
 * The open island on one tab, as in the app. Wide screens draw the 900 px island scaled to fit; phones draw it
 * narrow (cards stacked, scrolling inside) at full size so it stays readable. Mounted when first near the screen.
 */
export function IslandTab({ tab, theme = ONYX, height = 440, onTab }: { tab: PanelTab; theme?: IslandTheme; height?: number; onTab?: (t: PanelTab) => void }) {
  const [ref, w] = useWidth<HTMLDivElement>();
  const seen = useInView(ref, { once: true, margin: "400px 0px" });
  const [cur, setCur] = useState(tab);
  const [prev, setPrev] = useState(tab);
  if (prev !== tab) {
    setPrev(tab);
    setCur(tab);
  }
  const narrow = w > 0 && w < 640;
  const pick = (t: PanelTab) => {
    setCur(t);
    onTab?.(t);
  };
  return (
    <div ref={ref} style={{ minHeight: w ? undefined : 200 }}>
      {seen && w > 0 &&
        (narrow ? (
          <div className="flex justify-center">
            <ProductIsland state={{ mode: "open", tab: cur }} theme={theme} shape="pill" radius={30} openSize={{ w, h: height }} onTab={pick} />
          </div>
        ) : (
          <FitScale width={900} height={318}>
            <ProductIsland state={{ mode: "open", tab: cur }} theme={theme} shape="pill" radius={36} onTab={pick} />
          </FitScale>
        ))}
    </div>
  );
}

const CYCLE: { kind: ActivityKind; label: string }[] = [
  { kind: "music", label: "Music" },
  { kind: "message", label: "Message" },
  { kind: "download", label: "Download" },
  { kind: "approval", label: "Claude Code" },
  { kind: "timer", label: "Timer" },
  { kind: "usb", label: "USB drive" },
  { kind: "charging", label: "Charging" },
  { kind: "cat", label: "Resting" },
];

/** The closed island growing into one live activity after another. Tap a label to show it. */
export function ActivityCycle({ kinds = CYCLE }: { kinds?: { kind: ActivityKind; label: string }[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.3 });
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState(false);
  useEffect(() => {
    if (!inView || picked || prefersReducedMotion()) return;
    const id = window.setInterval(() => setI((x) => (x + 1) % kinds.length), 2800);
    return () => window.clearInterval(id);
  }, [inView, picked, kinds.length]);
  return (
    <div ref={ref}>
      {/* A strip of screen with the notch at its top edge. */}
      <div className="relative h-[150px] overflow-hidden rounded-[22px] border border-white/[0.06] bg-[linear-gradient(180deg,#0b0b0d,#050506)] sm:h-[170px]">
        <div aria-hidden className="absolute inset-0 bg-[radial-gradient(60%_70%_at_50%_0%,rgba(255,255,255,.08),transparent_70%)]" />
        <div className="absolute inset-x-0 top-0 flex justify-center">
          <div className="origin-top scale-[.86] sm:scale-100">
            <ProductIsland state={{ mode: "activity", kind: kinds[i].kind }} theme={ONYX} />
          </div>
        </div>
      </div>
      <div className="mt-3 flex flex-wrap justify-center gap-1.5">
        {kinds.map((k, j) => (
          <button
            key={k.kind}
            onClick={() => {
              setPicked(true);
              setI(j);
            }}
            className={clsx("relative rounded-[12px] px-2.5 py-1 text-[12px] transition-colors", j === i ? "text-black" : "text-ink/55 hover:text-ink")}
          >
            {j === i && <motion.span layoutId="act-chip" className="absolute inset-0 rounded-[12px] bg-white" transition={{ type: "spring", stiffness: 420, damping: 34 }} />}
            <span className="relative">{k.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

/** The island in any of the 13 themes: pick a swatch and it repaints. */
export function ThemePicker() {
  const all = [ONYX, ...THEMES];
  const [t, setT] = useState(() => all.find((x) => x.name === "Ember") ?? ONYX);
  return (
    <div>
      <IslandTab tab="home" theme={t} height={420} />
      <div className="mt-4 flex flex-wrap items-center justify-center gap-1.5">
        {all.map((x) => (
          <button
            key={x.name}
            onClick={() => setT(x)}
            title={x.name}
            aria-label={`Theme: ${x.name}`}
            aria-pressed={t.name === x.name}
            className="h-7 w-10 rounded-[9px] transition-transform hover:-translate-y-0.5"
            style={{ background: `linear-gradient(${x.angle + 90}deg, ${x.bg}, ${x.grad})`, boxShadow: t.name === x.name ? "0 0 0 2px #fff, 0 8px 18px -6px rgba(0,0,0,.8)" : "inset 0 0 0 1px rgba(255,255,255,.2)" }}
          />
        ))}
      </div>
      <AnimatePresence mode="wait">
        <motion.div key={t.name} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-2 text-center text-[12.5px] text-ink/50">
          <span className="font-semibold text-ink/80">{t.name}</span> · {t.note}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
