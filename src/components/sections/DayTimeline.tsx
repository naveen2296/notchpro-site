"use client";

import { useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { gsap, useGSAP } from "@/lib/gsap";
import { ProductIsland, type IslandState } from "@/components/island/ProductIsland";
import { ACTIVITY_SIZE } from "@/components/island/activities";
import { FitScale } from "@/components/island/FitScale";
import { THEMES } from "@/components/island/themes";
import { SplitReveal } from "@/components/fx/Split";

// "A day with NotchPro": one ordinary workday, hour by hour, and what the island does at each moment.
// The big clock on the left follows the moment in the middle of the screen.

const MOMENTS: { time: string; title: string; body: string; state: IslandState }[] = [
  {
    time: "08:55",
    title: "Your first meeting, one click away",
    body: "Calendar alerts come with a Join button for Zoom, Meet or Teams, from the Google, Outlook or iCloud calendars you link.",
    state: { mode: "notice", notice: { title: "Standup in 5 minutes", message: "Join on Teams", icon: "calendar", accent: "#8f7cff" } },
  },
  {
    time: "09:00",
    title: "Standup, written down for you",
    body: "NotchPro asks before it records. Press Record and the call is transcribed on your PC, with a summary and the action items when it ends.",
    state: { mode: "notice", notice: { title: "Recording · Standup", message: "Transcribed on this PC", icon: "mic", accent: "#ff453a" } },
  },
  {
    time: "10:30",
    title: "Deep work, with a timer that keeps you honest",
    body: "Start a Pomodoro from the island or the command palette. Low-priority islands stay quiet while Focus is on.",
    state: { mode: "activity", kind: "timer" },
  },
  {
    time: "12:40",
    title: "Lunch, and your playlist",
    body: "What's playing sits on the pill. Skip, scrub and read the lyrics without hunting for the player's window.",
    state: { mode: "activity", kind: "music" },
  },
  {
    time: "14:15",
    title: "The contract arrives",
    body: "The download shows up on the island. Drop it on PDF Studio to sign, protect or compress it, without uploading it anywhere.",
    state: { mode: "activity", kind: "download" },
  },
  {
    time: "16:05",
    title: "Your agent needs a yes",
    body: "Claude Code asks permission on the island. Allow or Deny without switching to the terminal.",
    state: { mode: "activity", kind: "approval" },
  },
  {
    time: "17:30",
    title: "The build finishes while you're elsewhere",
    body: "Long commands become live activities and tell you when they finish, or that they failed.",
    state: { mode: "activity", kind: "shell" },
  },
  {
    time: "19:00",
    title: "Off for the day",
    body: "When nothing's going on, the island rests: the time, the weather, or a pixel cat strolling along the top of your screen.",
    state: { mode: "activity", kind: "cat" },
  },
];

function Stage({ state }: { state: IslandState }) {
  const size = state.mode === "notice" ? ACTIVITY_SIZE.notice : state.mode === "activity" ? ACTIVITY_SIZE[state.kind] : { w: 900, h: 318 };
  return (
    <div
      className="relative overflow-hidden rounded-[6px] border border-white/[0.06]"
      style={{ background: "radial-gradient(90% 120% at 50% 0%, rgba(58,40,140,.6), transparent 70%), radial-gradient(60% 80% at 100% 100%, rgba(16,120,150,.45), transparent 70%), linear-gradient(180deg,#0e1030,#080918)" }}
      data-cursor="native"
    >
      <FitScale width={size.w + 90} height={112} max={1.25}>
        <div className="flex h-[112px] justify-center">
          <ProductIsland state={state} theme={THEMES[1]} />
        </div>
      </FitScale>
    </div>
  );
}

export function DayTimeline() {
  const section = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);

  useGSAP(
    () => {
      gsap.utils.toArray<HTMLElement>("[data-moment]", section.current).forEach((el, i) => {
        gsap.fromTo(el, { opacity: 0.25, y: 40 }, { opacity: 1, y: 0, ease: "power2.out", scrollTrigger: { trigger: el, start: "top 85%", end: "top 55%", scrub: true } });
        gsap.timeline({ scrollTrigger: { trigger: el, start: "top 55%", end: "bottom 55%", onToggle: (self) => self.isActive && setActive(i) } });
      });
      gsap.fromTo("[data-line]", { scaleY: 0 }, { scaleY: 1, ease: "none", scrollTrigger: { trigger: "[data-list]", start: "top 55%", end: "bottom 55%", scrub: true } });
    },
    { scope: section },
  );

  const m = MOMENTS[active];
  return (
    <section ref={section} className="relative py-[clamp(80px,10vw,140px)]" data-island="A day with NotchPro" data-tone="amber">
      <div className="container-x">
        <div className="eyebrow">A day with NotchPro</div>
        <SplitReveal className="display-lg mt-5 max-w-[15ch]">
          From the first meeting to the <span className="accent-grad font-serif font-normal italic">last build.</span>
        </SplitReveal>

        <div className="mt-16 grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
          <div className="hidden lg:block">
            <div className="sticky top-[22vh]">
              <div className="glass glass-thick rounded-[7px] p-8">
                <div className="eyebrow !text-[11px]">Now</div>
                <div className="relative mt-3 h-[clamp(84px,9vw,132px)] overflow-hidden">
                  <AnimatePresence mode="popLayout" initial={false}>
                    <motion.div
                      key={m.time}
                      className="absolute inset-0 font-display text-[clamp(84px,9vw,132px)] font-bold leading-none tracking-[-0.06em] tabular-nums text-chrome"
                      initial={{ y: "100%", opacity: 0 }}
                      animate={{ y: "0%", opacity: 1 }}
                      exit={{ y: "-100%", opacity: 0 }}
                      transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                    >
                      {m.time}
                    </motion.div>
                  </AnimatePresence>
                </div>
                <div className="mt-6 h-[3px] overflow-hidden rounded-[2px] bg-white/10">
                  <div
                    className="h-full rounded-[2px] bg-[linear-gradient(90deg,#ffb36b,#ff5ac8,#8f7cff)] transition-[width] duration-700 ease-[cubic-bezier(.16,1,.3,1)]"
                    style={{ width: `${((active + 1) / MOMENTS.length) * 100}%` }}
                  />
                </div>
                <div className="mt-3 flex justify-between font-mono text-[11px] text-ink/40">
                  <span>08:00</span>
                  <span>20:00</span>
                </div>
              </div>
            </div>
          </div>

          <ol data-list className="relative space-y-5 pl-8 lg:pl-10">
            <span aria-hidden className="absolute left-[9px] top-2 bottom-2 w-px bg-white/10 lg:left-[13px]" />
            <span aria-hidden data-line className="absolute left-[9px] top-2 bottom-2 w-px origin-top bg-[linear-gradient(#ffb36b,#ff5ac8,#8f7cff)] lg:left-[13px]" />
            {MOMENTS.map((x, i) => (
              <li key={x.time} data-moment className="relative">
                <span
                  aria-hidden
                  className="absolute -left-8 top-6 size-[19px] rounded-[5px] border transition-all duration-500 lg:-left-10 lg:size-[27px] lg:rounded-[7px]"
                  style={{
                    background: i <= active ? "linear-gradient(135deg,#ffb36b,#ff5ac8)" : "rgba(10,11,29,.9)",
                    borderColor: i <= active ? "transparent" : "rgba(255,255,255,.15)",
                    boxShadow: i === active ? "0 0 24px rgba(255,90,200,.6)" : "none",
                  }}
                />
                <div className="glass rounded-[7px] p-2">
                  <Stage state={x.state} />
                  <div className="p-4 pb-3">
                    <div className="font-mono text-[12.5px] text-amber/90">{x.time}</div>
                    <h3 className="mt-1 text-[20px] font-semibold tracking-[-0.025em]">{x.title}</h3>
                    <p className="mt-1.5 text-[14.5px] leading-relaxed text-ink/60">{x.body}</p>
                  </div>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
