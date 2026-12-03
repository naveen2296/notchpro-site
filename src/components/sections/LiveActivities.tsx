"use client";

import { useEffect, useRef, useState } from "react";
import { useInView } from "motion/react";
import clsx from "clsx";
import { ProductIsland } from "@/components/island/ProductIsland";
import { ACTIVITY_SIZE, type ActivityKind } from "@/components/island/activities";
import { FitScale } from "@/components/island/FitScale";
import { THEMES } from "@/components/island/themes";
import { Reveal, SplitWords } from "@/components/fx/Reveal";
import { Spotlight } from "@/components/fx/Spotlight";

const CARDS: { kind: ActivityKind; title: string; body: string; wide?: boolean; replay?: number; spot?: string }[] = [
  { kind: "approval", title: "Claude Code asks, you answer", body: "When an agent needs permission, Allow or Deny right on the island. Try it.", wide: true, replay: 12000, spot: "232,138,99" },
  { kind: "music", title: "Now playing", body: "Cover, title and a live spectrum of what you hear." },
  { kind: "download", title: "Downloads", body: "From any browser, no extension. Show it in its folder.", replay: 7000 },
  { kind: "timer", title: "Pomodoro", body: "Focus sessions with streaks and a mascot that runs along." },
  { kind: "usb", title: "USB drives", body: "Plug in, see the space, eject safely in one click. Try it.", replay: 12000 },
  { kind: "volume", title: "Volume and brightness", body: "A slim gradient bar that glides as you change it." },
  { kind: "message", title: "Notifications", body: "Other apps' notifications slide out of the notch, with an unread count.", spot: "48,209,88" },
  { kind: "shell", title: "Long commands", body: "Builds and scripts become live activities, then tell you when they're done.", replay: 8000 },
  { kind: "charging", title: "Battery", body: "Charging, unplugged and full-charge alerts.", spot: "48,209,88" },
  { kind: "caps", title: "Caps Lock", body: "Never type a whole line in capitals again." },
  { kind: "reminder", title: "Reminders", body: "Due now? Snooze it or tick it off without leaving what you're doing. Try it.", replay: 12000, spot: "255,214,10" },
];

function Stage({ kind, replay }: { kind: ActivityKind; replay?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { margin: "0px 0px -10% 0px" });
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!replay || !inView) return;
    const id = window.setInterval(() => setN((x) => x + 1), replay);
    return () => window.clearInterval(id);
  }, [replay, inView]);
  const size = ACTIVITY_SIZE[kind];
  const w = size.w + 70;
  return (
    <div
      ref={ref}
      className="relative overflow-hidden rounded-[6px] border border-white/[0.05]"
      style={{ background: "radial-gradient(90% 120% at 50% 0%, rgba(58,40,140,.5), transparent 70%), linear-gradient(180deg,#0d0f26,#080918)" }}
    >
      <FitScale width={w} height={124} max={1.3}>
        <div className="flex h-[124px] justify-center">{inView && <ProductIsland key={n} state={{ mode: "activity", kind }} theme={THEMES[1]} />}</div>
      </FitScale>
    </div>
  );
}

export function LiveActivities() {
  return (
    <section className="relative py-[clamp(72px,9vw,128px)]" data-island="Live activities">
      <div className="container-x">
        <div className="max-w-[900px]">
          <Reveal>
            <div className="eyebrow">Live activities</div>
          </Reveal>
          <h2 className="mt-4 text-[clamp(36px,5.6vw,76px)] font-semibold leading-[1] tracking-[-0.045em]">
            <SplitWords text="It comes alive when something happens." accent={["alive"]} />
          </h2>
          <Reveal delay={0.15}>
            <p className="mt-6 max-w-[60ch] text-[clamp(16px,1.4vw,18px)] leading-relaxed text-ink/65">
              Music, timers, downloads, drives, reminders, notifications and AI agents appear on the pill as they happen,
              side by side when there&apos;s more than one, then tuck away.
            </p>
          </Reveal>
        </div>

        <div className="mt-14 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {CARDS.map((c, i) => (
            <Reveal key={c.kind} delay={(i % 3) * 0.08} className={clsx(c.wide && "sm:col-span-2")}>
              <Spotlight className="h-full p-2.5" color={c.spot}>
                <Stage kind={c.kind} replay={c.replay} />
                <div className="px-2.5 pb-2 pt-4">
                  <h3 className="text-[16px] font-semibold tracking-tight">{c.title}</h3>
                  <p className="mt-1 text-[14px] leading-relaxed text-ink/55">{c.body}</p>
                </div>
              </Spotlight>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
