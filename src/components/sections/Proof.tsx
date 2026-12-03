"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowRight,
  BookOpen,
  Brush,
  Check,
  ClipboardList,
  Cloud,
  Code2,
  Cpu,
  FileText,
  Lock,
  Mic,
  MonitorSmartphone,
  Music2,
  NotebookPen,
  Settings2,
  ShieldCheck,
  Timer,
  Users,
} from "lucide-react";
import { CountUp } from "@/components/fx/CountUp";
import { SplitReveal } from "@/components/fx/Split";
import { Reveal } from "@/components/fx/Reveal";
import { TiltCard } from "@/components/fx/TiltCard";
import { SITE } from "@/lib/site";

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
];

const ONLINE = [
  { I: Cloud, f: "Weather", s: "Open-Meteo", w: "Your places' coordinates" },
  { I: Music2, f: "Lyrics", s: "LRCLIB", w: "Song title, artist and length" },
  { I: FileText, f: "Meeting summaries", s: "Anthropic, only with your key", w: "The transcript, never the audio" },
];

export function Numbers() {
  return (
    <section className="relative py-[clamp(80px,10vw,140px)]" data-island="Light and private" data-tone="mint">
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
              NotchPro runs on your PC and goes online only for a feature that needs it, sending the least it can,
              straight to the service named, with no identifiers. Text inside pictures and meeting speech are read on your
              own PC.
            </p>
          </Reveal>
        </div>

        <div className="mt-14 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {NUMBERS.map((n, i) => (
            <Reveal key={n.l} delay={i * 0.07}>
              <TiltCard className="h-full" color="40,230,210" max={5}>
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
          <div className="glass mt-4 grid gap-8 rounded-[7px] p-6 sm:p-8 lg:grid-cols-[1fr_1.15fr]">
            <div>
              <div className="flex items-center gap-2 text-[13px] text-ink/70">
                <Lock size={14} className="text-mint" /> Stays on this PC
              </div>
              <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
                {LOCAL.map(({ I, l }) => (
                  <div key={l} className="flex items-center gap-2.5 rounded-[7px] border border-mint/20 bg-mint/[0.07] px-3 py-3 text-[13px]">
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
                  <div key={f} className="grid grid-cols-[auto_1fr] items-center gap-x-3 rounded-[7px] bg-white/[0.05] px-3 py-2.5 sm:grid-cols-[auto_1fr_1.1fr]">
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

/* ================================================================== Made for */

const PERSONAS = [
  {
    id: "students",
    I: BookOpen,
    label: "Students",
    title: "Lectures, notes and deadlines in one place",
    points: [
      "Record a lecture or study call and get the transcript and summary, made on your PC",
      "Pomodoro sessions with streaks to keep revision going",
      "Reminders in plain English: “essay due Friday 5pm”",
      "Merge, compress and convert PDFs without uploading your work",
    ],
    color: "#6ef5ff",
  },
  {
    id: "developers",
    I: Code2,
    label: "Developers",
    title: "Your agents and builds, without the tab-switching",
    points: [
      "Answer Claude Code's permission requests from the island",
      "Long builds and scripts as live activities that ping when they finish",
      "Claude Code, Codex, Copilot and Antigravity limits on the pill",
      "A local API on 127.0.0.1 for your own scripts and CI",
    ],
    color: "#e88a63",
  },
  {
    id: "creators",
    I: Brush,
    label: "Creators",
    title: "Files, colours and captures at hand",
    points: [
      "A shelf for files you drag in now and out later, with zip and image conversion",
      "Colour picker with a loupe, and region capture on any monitor",
      "Text inside screenshots is read and searchable in clipboard history",
      "Hidden from screen recordings with one switch",
    ],
    color: "#ff5ac8",
  },
  {
    id: "teams",
    I: Users,
    label: "Remote teams",
    title: "Calls that run themselves",
    points: [
      "Join buttons for Zoom, Meet and Teams from your calendar",
      "Mute every microphone at once from a shortcut you pick, so every call app goes quiet",
      "Notes, summaries and action items from the meetings you record",
      "Notifications from Teams, Outlook and others, with private text if you want",
    ],
    color: "#8f7cff",
  },
];

export function Personas() {
  const [i, setI] = useState(0);
  const p = PERSONAS[i];
  return (
    <section className="relative py-[clamp(80px,10vw,140px)]" data-island="Made for" data-tone="violet">
      <div className="container-x">
        <div className="eyebrow">Made for</div>
        <SplitReveal className="display-lg mt-5 max-w-[14ch]">
          Whatever your day looks like.
        </SplitReveal>

        <div className="mt-12 grid gap-4 lg:grid-cols-[320px_1fr]">
          <div role="tablist" aria-label="Made for" className="glass glass-thin flex gap-1 self-start overflow-x-auto rounded-[7px] p-1.5 lg:flex-col lg:overflow-visible">
            {PERSONAS.map((x, k) => (
              <button
                key={x.id}
                role="tab"
                aria-selected={k === i}
                onClick={() => setI(k)}
                className="relative flex shrink-0 items-center gap-3 rounded-[6px] px-4 py-3.5 text-left text-[15px] font-medium transition-colors"
              >
                {k === i && (
                  <motion.span layoutId="persona-bg" className="absolute inset-0 rounded-[6px] bg-white/[0.12] shadow-[inset_0_1px_0_rgba(255,255,255,.2)]" transition={{ type: "spring", stiffness: 380, damping: 32 }} />
                )}
                <x.I size={18} className="relative" style={{ color: k === i ? x.color : undefined }} />
                <span className={`relative ${k === i ? "text-ink" : "text-ink/55"}`}>{x.label}</span>
              </button>
            ))}
          </div>

          <div className="glass relative min-h-[340px] overflow-hidden rounded-[7px] p-7 sm:p-10">
            <div aria-hidden className="absolute -right-20 -top-24 size-[420px] opacity-40 blur-3xl transition-colors duration-700" style={{ background: `radial-gradient(closest-side, ${p.color}, transparent)` }} />
            <AnimatePresence mode="wait">
              <motion.div key={p.id} className="relative" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}>
                <p.I size={28} style={{ color: p.color }} />
                <h3 className="mt-5 max-w-[22ch] text-[clamp(26px,3vw,40px)] font-semibold leading-[1.05] tracking-[-0.035em]">{p.title}</h3>
                <ul className="mt-8 grid gap-3 sm:grid-cols-2">
                  {p.points.map((pt, k) => (
                    <motion.li
                      key={pt}
                      className="flex gap-3 rounded-[7px] bg-white/[0.05] p-4 text-[14.5px] leading-relaxed text-ink/80 shadow-[inset_0_1px_0_rgba(255,255,255,.07)]"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0, transition: { delay: 0.1 + k * 0.06 } }}
                    >
                      <Check size={16} className="mt-1 shrink-0" style={{ color: p.color }} />
                      {pt}
                    </motion.li>
                  ))}
                </ul>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ================================================================== What you need */

const SPECS = [
  { I: MonitorSmartphone, k: "Windows", v: `${SITE.requirements}. Any PC, notch or no notch; one island on the display you choose.` },
  { I: ShieldCheck, k: "Buying", v: "A one-time purchase in the Microsoft Store. No subscription, no account. Microsoft handles payment and refunds." },
  { I: Cpu, k: "Footprint", v: "About 0.2% of the processor while the island is closed. Heavy views sleep when you're not using them." },
  { I: FileText, k: "Optional helpers", v: "Office conversions use Microsoft Word or LibreOffice; strongest compression and PDF/A use Ghostscript; on-PC AI uses Ollama." },
  { I: Lock, k: "Privacy", v: "Everything it saves stays in its own folder on your PC. Uninstalling the Store version removes it." },
  { I: Code2, k: "For developers", v: "A local HTTP API on 127.0.0.1, off until you switch it on, with a token per install." },
];

export function Specs() {
  return (
    <section className="relative py-[clamp(80px,10vw,140px)]" data-island="What you need" data-tone="deep">
      <div className="container-x">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <div className="eyebrow">What you need</div>
            <SplitReveal className="display-md mt-5 max-w-[16ch]">The details, before you buy.</SplitReveal>
          </div>
          <Link href="/features" className="group inline-flex items-center gap-2 text-[15px] font-medium text-cyan">
            See every feature <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
        <Reveal delay={0.1}>
          <dl className="glass mt-12 grid overflow-hidden rounded-[7px] sm:grid-cols-2 lg:grid-cols-3">
            {SPECS.map(({ I, k, v }) => (
              <div key={k} className="border-white/[0.07] p-6 sm:p-7 [&:not(:last-child)]:border-b sm:[&:nth-child(odd)]:border-r lg:[&:nth-child(odd)]:border-r-0 lg:[&:not(:nth-child(3n))]:border-r lg:[&:nth-last-child(-n+3)]:border-b-0">
                <dt className="flex items-center gap-2.5 text-[13px] font-medium uppercase tracking-[0.1em] text-ink/50">
                  <I size={15} /> {k}
                </dt>
                <dd className="mt-3 text-[15px] leading-relaxed text-ink/85">{v}</dd>
              </div>
            ))}
          </dl>
        </Reveal>
      </div>
    </section>
  );
}
