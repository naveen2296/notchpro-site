"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { ArrowRight, ClipboardList, Cloud, FileText, Lock, Mic, Music2, NotebookPen, Settings2, Timer } from "lucide-react";
import { Reveal, SplitWords } from "@/components/fx/Reveal";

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

export function PrivacySection() {
  return (
    <section className="relative overflow-hidden py-[clamp(72px,9vw,128px)]" data-island="Privacy">
      <div className="container-x">
        <div className="grid gap-14 lg:grid-cols-[1.05fr_1fr] lg:items-center">
          <div>
            <Reveal>
              <div className="eyebrow">Private by design</div>
            </Reveal>
            <h2 className="mt-4 text-[clamp(36px,5.4vw,74px)] font-semibold leading-[1] tracking-[-0.045em]">
              <SplitWords text="Your data stays on your PC." accent={["your", "PC."]} />
            </h2>
            <Reveal delay={0.15}>
              <p className="mt-6 max-w-[54ch] text-[clamp(16px,1.4vw,18px)] leading-relaxed text-ink/65">
                No account, no ads, no analytics, no telemetry, and no server of its own. NotchPro only goes online for
                a feature that needs it, sends the least it can, straight to the service named, and adds no identifiers.
              </p>
            </Reveal>
            <Reveal delay={0.25}>
              <div className="mt-8 flex flex-wrap gap-2">
                {["No account", "No ads", "No analytics", "No telemetry", "No server of its own"].map((c, i) => (
                  <motion.span
                    key={c}
                    className="rounded-[7px] border border-white/10 bg-white/[0.04] px-3 py-1.5 text-[13px] text-ink/80"
                    initial={{ opacity: 0, scale: 0.9 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.3 + i * 0.07, type: "spring", stiffness: 300, damping: 20 }}
                  >
                    {c}
                  </motion.span>
                ))}
              </div>
            </Reveal>
            <Reveal delay={0.3}>
              <Link href="/privacy" className="group mt-9 inline-flex items-center gap-2 text-[15px] font-medium text-cyan">
                Read the privacy policy <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
              </Link>
            </Reveal>
          </div>

          <Reveal delay={0.1}>
            <div className="relative rounded-[7px] border border-white/[0.08] bg-[linear-gradient(180deg,rgba(255,255,255,.04),rgba(255,255,255,.01))] p-5 sm:p-7">
              <div className="flex items-center gap-2 text-[13px] text-ink/60">
                <Lock size={14} className="text-mint" /> Stays on this PC
              </div>
              <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
                {LOCAL.map(({ I, l }, i) => (
                  <motion.div
                    key={l}
                    className="flex items-center gap-2.5 rounded-[7px] border border-mint/15 bg-mint/[0.05] px-3 py-3 text-[13px]"
                    initial={{ opacity: 0, y: 10 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.2 + i * 0.06 }}
                  >
                    <I size={15} className="shrink-0 text-mint" /> {l}
                  </motion.div>
                ))}
              </div>

              <div className="my-6 flex items-center gap-3">
                <span className="h-px flex-1 bg-white/[0.08]" />
                <span className="whitespace-nowrap font-mono text-[11px] uppercase tracking-[0.14em] text-ink/40">Online only when you use it</span>
                <span className="h-px flex-1 bg-white/[0.08]" />
              </div>

              <div className="space-y-2">
                {ONLINE.map(({ I, f, s, w }, i) => (
                  <motion.div
                    key={f}
                    className="grid grid-cols-[auto_1fr] items-center gap-x-3 rounded-[7px] bg-white/[0.03] px-3 py-2.5 sm:grid-cols-[auto_1fr_1.2fr]"
                    initial={{ opacity: 0, x: 12 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.4 + i * 0.08 }}
                  >
                    <I size={15} className="text-ink/50" />
                    <span className="text-[13.5px] font-medium">
                      {f} <span className="font-normal text-ink/45">· {s}</span>
                    </span>
                    <span className="col-start-2 text-[12.5px] text-ink/50 sm:col-start-auto sm:text-right">{w}</span>
                  </motion.div>
                ))}
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
