"use client";

import { useEffect, useRef, useState } from "react";
import clsx from "clsx";
import { ACTS, Compact, Expanded, useDemoLive, type ActId, type Live } from "@/components/playground/acts";
import { ONYX, themeVars } from "@/components/island/themes";
import { SplitReveal } from "@/components/fx/Split";
import { Reveal } from "@/components/fx/Reveal";

// Live activities as a wall: every tile is a real island, in full, filling its tile. One shared live state
// drives them all (the timer counts, the song plays, the call rings, the buttons work).

type Tile = { id: ActId; span: string; title: string; note: string; compact?: boolean };

const TILES: Tile[] = [
  { id: "music", span: "lg:col-span-7", title: "Now playing", note: "Cover, lyrics, scrubbing" },
  { id: "call", span: "lg:col-span-5", title: "Calls", note: "Answer from the notch" },
  { id: "timer", span: "lg:col-span-4", title: "Focus", note: "A rim that counts down" },
  { id: "claude", span: "lg:col-span-4", title: "AI agents", note: "Allow or deny Claude Code", compact: true },
  { id: "message", span: "lg:col-span-4", title: "Notifications", note: "With an unread count" },
  { id: "download", span: "lg:col-span-4", title: "Downloads", note: "Any browser, no extension" },
  { id: "buds", span: "lg:col-span-4", title: "Earbuds", note: "Every bud and the case" },
  { id: "idle", span: "lg:col-span-4", title: "At rest", note: "Time, weather, next event" },
  { id: "charging", span: "lg:col-span-6", title: "Charging", note: "Plugged in, unplugged, full" },
  { id: "focus", span: "lg:col-span-6", title: "Focus mode", note: "Low-priority islands stay quiet" },
];

function FitIsland({ id, live, compact }: { id: ActId; live: Live; compact?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setW(e.contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const A = ACTS[id];
  const [iw, ih] = compact ? A.compact : A.expanded;
  const s = w ? Math.min(1.12, (w - 40) / iw) : 0;
  const r = compact ? Math.min(ih / 2, 30) : 36;
  return (
    <div ref={ref} className="flex w-full justify-center" style={{ height: ih * s }}>
      <div
        className="relative shrink-0 overflow-hidden"
        style={{
          ...themeVars(ONYX),
          width: iw,
          height: ih,
          transform: `scale(${s})`,
          transformOrigin: "top center",
          borderRadius: r,
          color: "var(--is-fg)",
          background: "linear-gradient(190deg, #18181a, #030303)",
          boxShadow: "0 30px 70px -26px rgba(0,0,0,.95), inset 0 -1px 0 rgba(255,255,255,.14), inset 0 0 0 1px rgba(255,255,255,.06)",
          fontFamily: '"Segoe UI Variable Text", "Segoe UI", var(--font-sans)',
        }}
      >
        {compact ? <Compact id={id} live={live} /> : <Expanded id={id} live={live} />}
      </div>
    </div>
  );
}

export function ActivityWall() {
  const live = useDemoLive();
  return (
    <section id="live" className="relative py-[clamp(48px,6vw,88px)]" data-island="Live activities" data-tone="brand">
      <div className="mx-auto w-full max-w-[1560px] px-[clamp(20px,3.5vw,56px)]">
        <div className="mb-8 grid items-end gap-6 lg:grid-cols-[1fr_auto]">
          <div>
            <div className="eyebrow">Live activities</div>
            <SplitReveal className="display-md mt-4">
              It comes <span className="accent-grad font-serif font-normal italic">alive</span> when something happens.
            </SplitReveal>
          </div>
          <p className="max-w-[36ch] text-[15px] text-ink/55 lg:text-right">Every tile is the real island. Press the buttons.</p>
        </div>

        <div className="grid auto-rows-[minmax(230px,auto)] gap-3 sm:grid-cols-2 lg:grid-cols-12">
          {TILES.map((t, i) => (
            <Reveal key={t.id} delay={(i % 4) * 0.05} className={clsx(t.span)}>
              <div className="glass group relative flex h-full flex-col overflow-hidden rounded-[30px]">
                {/* A spotlight from the top, where the island hangs. */}
                <div aria-hidden className="absolute inset-0 bg-[radial-gradient(55%_65%_at_50%_42%,rgba(255,255,255,.09),transparent_70%)]" />
                <div aria-hidden className="absolute inset-0 opacity-[0.07] [background-image:linear-gradient(rgba(255,255,255,.7)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.7)_1px,transparent_1px)] [background-size:28px_28px] [mask-image:radial-gradient(60%_60%_at_50%_45%,#000,transparent)]" />
                <div className="relative flex flex-1 items-center px-3 pt-8" data-cursor="native">
                  <FitIsland id={t.id} live={live} compact={t.compact} />
                </div>
                <div className="relative flex items-end justify-between gap-3 px-6 pb-5 pt-4">
                  <div>
                    <div className="font-mono text-[11px] text-ink/35">{String(i + 1).padStart(2, "0")}</div>
                    <h3 className="mt-1 text-[19px] font-semibold tracking-[-0.03em]">{t.title}</h3>
                  </div>
                  <span className="text-right text-[13px] text-ink/50">{t.note}</span>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
