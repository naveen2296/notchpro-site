"use client";

import { useEffect, useRef, useState } from "react";
import { useInView } from "motion/react";
import { gsap, useGSAP } from "@/lib/gsap";
import { ProductIsland } from "@/components/island/ProductIsland";
import { ACTIVITY_SIZE, type ActivityKind } from "@/components/island/activities";
import { FitScale } from "@/components/island/FitScale";
import { THEMES } from "@/components/island/themes";
import { SplitReveal } from "@/components/fx/Split";

// Live activities as a gallery you scroll through sideways (pinned on wide screens, swipeable on phones).

const CARDS: { kind: ActivityKind; title: string; body: string; replay?: number; wall: string; tag?: string }[] = [
  { kind: "approval", title: "Claude Code asks, you answer", body: "When an agent needs permission, Allow or Deny right on the island.", replay: 12000, wall: "#e88a63", tag: "Try it" },
  { kind: "music", title: "Now playing", body: "Cover, title and a live spectrum of what you hear.", wall: "#ff5ac8" },
  { kind: "download", title: "Downloads", body: "From any browser, no extension. Show it in its folder.", replay: 7000, wall: "#4cc2ff" },
  { kind: "message", title: "Notifications", body: "Other apps' notifications slide out of the notch, with an unread count.", wall: "#30d158" },
  { kind: "timer", title: "Pomodoro", body: "Focus sessions with streaks and a mascot that runs along.", wall: "#ff6b6b" },
  { kind: "usb", title: "USB drives", body: "Plug in, see the space, eject safely in one click.", replay: 12000, wall: "#8f7cff", tag: "Try it" },
  { kind: "reminder", title: "Reminders", body: "Due now? Snooze it or tick it off without leaving what you're doing.", replay: 12000, wall: "#ffd60a", tag: "Try it" },
  { kind: "shell", title: "Long commands", body: "Builds and scripts that run longer than ten seconds become live activities.", replay: 8000, wall: "#28e6d2" },
  { kind: "volume", title: "Volume and brightness", body: "A slim gradient bar that glides as you change it.", wall: "#6ef5ff" },
  { kind: "charging", title: "Battery", body: "Charging, unplugged and full-charge alerts.", wall: "#30d158" },
];

function Card({ c, i }: { c: (typeof CARDS)[number]; i: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { margin: "0px 200px 0px 200px" });
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!c.replay || !inView) return;
    const id = window.setInterval(() => setN((x) => x + 1), c.replay);
    return () => window.clearInterval(id);
  }, [c.replay, inView]);
  const size = ACTIVITY_SIZE[c.kind];
  return (
    <article ref={ref} data-card className="glass w-[min(84vw,420px)] shrink-0 overflow-hidden rounded-[7px]">
      <div
        className="relative m-2 h-[230px] overflow-hidden rounded-[6px]"
        style={{ background: `radial-gradient(80% 90% at 50% 0%, ${c.wall}55, transparent 70%), radial-gradient(70% 70% at 100% 100%, #3a288c88, transparent 70%), linear-gradient(180deg,#0e1030,#080918)` }}
        data-cursor="native"
      >
        <FitScale width={size.w + 80} height={230} max={1.35}>
          <div className="flex h-[230px] justify-center">{inView && <ProductIsland key={n} state={{ mode: "activity", kind: c.kind }} theme={THEMES[1]} />}</div>
        </FitScale>
        {c.tag && <span className="absolute bottom-3 right-3 rounded-[5px] bg-white/90 px-2 py-0.5 text-[11px] font-semibold text-[#07081a]">{c.tag}</span>}
      </div>
      <div className="px-6 pb-6 pt-3">
        <span className="font-mono text-[12px] text-ink/40">{String(i + 1).padStart(2, "0")}</span>
        <h3 className="mt-1.5 text-[21px] font-semibold tracking-[-0.03em]">{c.title}</h3>
        <p className="mt-1.5 text-[14.5px] leading-relaxed text-ink/60">{c.body}</p>
      </div>
    </article>
  );
}

export function ActivitiesGallery() {
  const section = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(min-width: 900px) and (prefers-reduced-motion: no-preference)", () => {
        const distance = () => track.current!.scrollWidth - window.innerWidth + 80;
        const scrollTween = gsap.to(track.current, {
          x: () => -distance(),
          ease: "none",
          scrollTrigger: {
            trigger: section.current,
            start: "top top",
            end: () => `+=${distance()}`,
            pin: true,
            scrub: 1,
            invalidateOnRefresh: true,
            onUpdate: (self) => bar.current && gsap.set(bar.current, { scaleX: self.progress }),
          },
        });
        // Cards lean a touch as they slide in.
        gsap.utils.toArray<HTMLElement>("[data-card]", section.current).forEach((card) => {
          gsap.fromTo(card, { rotateY: -14, opacity: 0.4 }, {
            rotateY: 0,
            opacity: 1,
            ease: "none",
            scrollTrigger: { trigger: card, containerAnimation: scrollTween, start: "left 100%", end: "left 60%", scrub: true },
          });
        });
      });
      return () => mm.revert();
    },
    { scope: section },
  );

  return (
    <section ref={section} className="relative overflow-hidden py-[clamp(70px,9vw,110px)] lg:flex lg:h-[100svh] lg:flex-col lg:justify-center lg:py-0" data-island="Live activities" data-tone="pink">
      <div className="container-x flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
        <div>
          <div className="eyebrow">Live activities</div>
          <SplitReveal className="display-lg mt-5 max-w-[13ch]">
            It comes <span className="accent-grad font-serif font-normal italic">alive</span> when something happens.
          </SplitReveal>
        </div>
        <p className="max-w-[40ch] text-[16.5px] leading-relaxed text-ink/65">
          Several at once sit side by side, ranked by priority, then tuck away. Some of these you can press.
        </p>
      </div>
      <div className="mt-10 [perspective:1600px] lg:mt-14">
        <div ref={track} className="flex w-max gap-4 px-[clamp(20px,4vw,44px)] max-lg:w-auto max-lg:snap-x max-lg:snap-mandatory max-lg:overflow-x-auto max-lg:pb-4 [&>*]:max-lg:snap-start" data-lenis-prevent-touch>
          {CARDS.map((c, i) => (
            <Card key={c.kind} c={c} i={i} />
          ))}
        </div>
      </div>
      <div className="container-x mt-8 hidden lg:block">
        <div className="h-[2px] overflow-hidden rounded-[1px] bg-white/10">
          <div ref={bar} className="h-full origin-left scale-x-0 bg-[linear-gradient(90deg,#6ef5ff,#8f7cff,#ff5ac8)]" />
        </div>
      </div>
    </section>
  );
}
