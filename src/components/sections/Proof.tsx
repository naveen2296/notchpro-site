"use client";

import Link from "next/link";
import {
  ArrowRight,
  Bot,
  ClipboardList,
  Cloud,
  FileText,
  History,
  KeyRound,
  Languages,
  Lock,
  Mic,
  Music2,
  NotebookPen,
  Settings2,
  Timer,
} from "lucide-react";
import { CountUp } from "@/components/fx/CountUp";
import { SplitReveal } from "@/components/fx/Split";
import { Reveal } from "@/components/fx/Reveal";
import { TiltCard } from "@/components/fx/TiltCard";

/* ================================================================== Light and private, in numbers */

const NUMBERS = [
  { v: 0.2, dec: true, unit: "%", l: "Processor use while the island sits closed", note: "Measured on release 0.3.1. Animations only run while you can see them." },
  { v: 33, unit: "", l: "PDF tools in one tab", note: "Merge, split, compress, convert, sign, protect, OCR, compare and more." },
  { v: 22, unit: "", l: "Home cards to arrange", note: "Clock, weather, now playing, calendar, Bluetooth, screen time…" },
  { v: 0, unit: "", l: "Accounts, ads or trackers", note: "No sign-in, no analytics, no telemetry, no server of its own." },
];

const LOCAL = [
  { I: ClipboardList, l: "Clipboard history" },
  { I: NotebookPen, l: "Notes & reminders" },
  { I: Settings2, l: "Settings" },
  { I: Mic, l: "Meeting recordings" },
  { I: Timer, l: "Screen time" },
  { I: FileText, l: "Your PDFs" },
  { I: History, l: "Music history" },
  { I: KeyRound, l: "Your keys, encrypted" },
  { I: Bot, l: "Agent Bot chats" },
];

const ONLINE = [
  { I: Cloud, f: "Weather", s: "MET Norway", w: "Your places' coordinates" },
  { I: Languages, f: "Translation", s: "MyMemory", w: "The text you translate" },
  { I: Music2, f: "Apple Music links", s: "Apple's song search", w: "Song title and artist" },
  { I: Bot, f: "Agent Bot", s: "Gemini or Claude, only with your key", w: "What you ask it" },
  { I: FileText, f: "Meeting summaries", s: "Claude, only with your key", w: "The transcript, never the audio" },
];

export function Numbers() {
  return (
    <section className="relative py-[clamp(48px,6vw,88px)]" data-island="Light and private" data-tone="mint">
      <div className="container-x">
        <div className="grid gap-12 lg:grid-cols-[1fr_1fr] lg:items-end">
          <div>
            <div className="eyebrow">Light and private</div>
            <SplitReveal className="display-lg mt-5 max-w-[12ch]">
              Your data stays on <span className="accent-grad font-serif font-normal italic">your PC.</span>
            </SplitReveal>
          </div>
          <Reveal delay={0.1}>
            <p className="max-w-[48ch] text-[17px] leading-relaxed text-ink/65">
              No account, no ads, no tracking. Online only when a feature needs it.
            </p>
          </Reveal>
        </div>

        <div className="mt-14 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {NUMBERS.map((n, i) => (
            <Reveal key={n.l} delay={i * 0.07}>
              <TiltCard className="h-full" color="235,235,240" max={5}>
                <div className="flex h-full flex-col p-6">
                  <div className="font-display text-[clamp(56px,6vw,88px)] font-bold leading-none tracking-[-0.06em] text-chrome">
                    {n.dec ? (
                      <>
                        0.<CountUp to={2} />
                      </>
                    ) : (
                      <CountUp to={n.v} />
                    )}
                    <span className="text-[0.5em] text-ink/50">{n.unit}</span>
                  </div>
                  <div className="mt-4 text-[15.5px] font-medium">{n.l}</div>
                  <p className="mt-1.5 text-[13.5px] leading-relaxed text-ink/50">{n.note}</p>
                </div>
              </TiltCard>
            </Reveal>
          ))}
        </div>

        <Reveal delay={0.1}>
          <div className="glass mt-4 grid gap-8 rounded-[26px] p-6 sm:p-8 lg:grid-cols-[1fr_1.15fr]">
            <div>
              <div className="flex items-center gap-2 text-[13px] text-ink/70">
                <Lock size={14} className="text-mint" /> Stays on this PC
              </div>
              <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
                {LOCAL.map(({ I, l }) => (
                  <div key={l} className="flex items-center gap-2.5 rounded-[26px] border border-mint/20 bg-mint/[0.07] px-3 py-3 text-[13px]">
                    <I size={15} className="shrink-0 text-mint" /> {l}
                  </div>
                ))}
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2 text-[13px] text-ink/70">
                <Cloud size={14} className="text-cyan" /> Online only when you use it
              </div>
              <div className="mt-4 space-y-2">
                {ONLINE.map(({ I, f, s, w }) => (
                  <div key={f} className="grid grid-cols-[auto_1fr] items-center gap-x-3 rounded-[26px] bg-white/[0.05] px-3 py-2.5 sm:grid-cols-[auto_1fr_1.1fr]">
                    <I size={15} className="text-ink/50" />
                    <span className="text-[13.5px] font-medium">
                      {f} <span className="font-normal text-ink/45">· {s}</span>
                    </span>
                    <span className="col-start-2 text-[12.5px] text-ink/50 sm:col-start-auto sm:text-right">{w}</span>
                  </div>
                ))}
              </div>
              <Link href="/privacy" className="group mt-5 inline-flex items-center gap-2 text-[14.5px] font-medium text-cyan">
                Read the privacy policy <ArrowRight size={15} className="transition-transform group-hover:translate-x-1" />
              </Link>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

