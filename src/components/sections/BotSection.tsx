"use client";

import { AudioLines, MousePointerClick, ShieldCheck, WifiOff } from "lucide-react";
import { Reveal } from "@/components/fx/Reveal";
import { SplitReveal } from "@/components/fx/Split";
import { BotDemo } from "@/components/island/AgentBot";

// Agent Bot (0.3.7), live talk and working inside apps (0.3.9). Facts from the release notes.
const FACTS = [
  { I: WifiOff, t: "Works offline", s: "Apps, volume, timers, sums" },
  { I: MousePointerClick, t: "Inside your apps", s: "Reads, clicks and fills" },
  { I: AudioLines, t: "Live talk", s: "Answers in about a second" },
  { I: ShieldCheck, t: "Asks first", s: "Before it sends or deletes" },
];

export function BotSection() {
  return (
    <section className="relative py-[clamp(48px,6vw,88px)]" id="bot" data-island="Agent Bot" data-tone="teal">
      <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(40%_50%_at_70%_50%,rgba(232,247,255,.08),transparent_70%)]" />
      <div className="mx-auto grid w-full max-w-[1560px] items-center gap-8 px-[clamp(20px,3.5vw,56px)] lg:grid-cols-[minmax(0,0.75fr)_minmax(0,1.25fr)] lg:gap-12">
        <div>
          <Reveal>
            <div className="eyebrow flex items-center gap-2">
              <span className="rounded-[8px] bg-white px-1.5 py-0.5 text-[10px] tracking-[0.08em] text-black">New</span> Agent Bot
            </div>
          </Reveal>
          <SplitReveal className="display-md mt-4 max-w-[14ch]">
            Say it. <span className="accent-grad font-serif font-normal italic">It&apos;s done.</span>
          </SplitReveal>
          <Reveal delay={0.1}>
            <p className="mt-5 max-w-[40ch] text-[clamp(16px,1.4vw,18px)] leading-relaxed text-ink/60">Talk to your PC from the island. It answers out loud.</p>
          </Reveal>
          <div className="mt-7 grid grid-cols-2 gap-2">
            {FACTS.map(({ I, t, s }, i) => (
              <Reveal key={t} delay={0.12 + i * 0.05}>
                <div className="glass glass-thin flex h-full items-start gap-3 rounded-[18px] p-3.5">
                  <span className="grid size-9 shrink-0 place-items-center rounded-[11px] bg-white/[0.08] text-white">
                    <I size={17} />
                  </span>
                  <span className="min-w-0 leading-tight">
                    <span className="block text-[14px] font-semibold">{t}</span>
                    <span className="mt-0.5 block text-[12.5px] text-ink/50">{s}</span>
                  </span>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
        <Reveal delay={0.1}>
          <BotDemo />
        </Reveal>
      </div>
    </section>
  );
}
