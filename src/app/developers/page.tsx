import type { Metadata } from "next";
import { KeyRound, Lock, Network, Plug, Power } from "lucide-react";
import { PageHero } from "@/components/layout/PageHero";
import { Reveal } from "@/components/fx/Reveal";
import { Terminal } from "@/components/sections/DevSection";
import { ClaudeFlow, Endpoints, Steps } from "@/components/sections/ApiExplorer";

export const metadata: Metadata = {
  title: "Developer API",
  description: "Put notices and live activities on the NotchPro island from scripts, CI and AI agents, and answer Claude Code permission requests from the notch.",
};

// The hooks config NotchPro copies for you (Settings › Developer › Copy Claude Code hooks config).
const CLAUDE_CONFIG = `{
  "hooks": {
    "PermissionRequest": [{ "hooks": [{ "type": "http", "url": "http://127.0.0.1:9999/v1/claude", "timeout": 600,
                                         "headers": { "Authorization": "Bearer <your token>" } }] }],
    "UserPromptSubmit": [{ "hooks": [{ "type": "http", "url": "http://127.0.0.1:9999/v1/claude", "timeout": 5, "headers": { "...": "..." } }] }],
    "PostToolUse":      [{ "hooks": [{ "type": "http", "url": "http://127.0.0.1:9999/v1/claude", "timeout": 5, "headers": { "...": "..." } }] }],
    "Notification":     [{ "hooks": [{ "type": "http", "url": "http://127.0.0.1:9999/v1/claude", "timeout": 5, "headers": { "...": "..." } }] }],
    "Stop":             [{ "hooks": [{ "type": "http", "url": "http://127.0.0.1:9999/v1/claude", "timeout": 5, "headers": { "...": "..." } }] }]
  }
}`;

const FACTS = [
  { I: Network, t: "127.0.0.1 only" },
  { I: Plug, t: "Port 9999" },
  { I: KeyRound, t: "A token per install" },
  { I: Power, t: "Off with one switch" },
];

function Head({ n, title, line }: { n: string; title: string; line: string }) {
  return (
    <Reveal className="mb-5 flex flex-wrap items-end justify-between gap-x-6 gap-y-1">
      <div className="flex items-baseline gap-3">
        <span className="font-mono text-[12px] text-ink/35">{n}</span>
        <h2 className="text-[clamp(26px,3vw,38px)] font-semibold leading-none tracking-[-0.035em]">{title}</h2>
      </div>
      <p className="text-[14.5px] text-ink/50">{line}</p>
    </Reveal>
  );
}

export default function DevelopersPage() {
  return (
    <>
      <PageHero eyebrow="Developer API" title="Your scripts, on the island." accent={["island."]} lead="Builds, scripts and AI agents, right at the top. Press Run.">
        <Reveal delay={0.3} className="mt-6 flex flex-wrap gap-2">
          {FACTS.map(({ I, t }) => (
            <span key={t} className="glass glass-thin flex items-center gap-2 rounded-[14px] px-3 py-1.5 text-[13px] text-ink/75">
              <I size={14} /> {t}
            </span>
          ))}
        </Reveal>
        <Reveal delay={0.4} className="mt-8 max-w-[820px]">
          <Terminal />
        </Reveal>
      </PageHero>

      <section className="py-[clamp(32px,5vw,64px)]" id="start" data-island="Turn it on" data-tone="teal">
        <div className="container-x">
          <Head n="01" title="Turn it on" line="Three steps, one minute." />
          <Reveal delay={0.05}>
            <Steps />
          </Reveal>
        </div>
      </section>

      <section className="py-[clamp(32px,5vw,64px)]" id="endpoints" data-island="Endpoints" data-tone="deep">
        <div className="container-x">
          <Head n="02" title="Endpoints" line="Pick one. Run it." />
          <Reveal delay={0.05}>
            <Endpoints />
          </Reveal>
          <Reveal delay={0.1}>
            <div className="mt-3 flex flex-wrap gap-2 text-[12.5px] text-ink/50">
              {[
                ["accent", "#AARRGGBB, e.g. #FF30D158"],
                ["priority", "Low · Normal · High · Critical"],
                ["glyph", "a Segoe Fluent Icons character"],
                ["Focus on", "low priority stays quiet"],
              ].map(([k, v]) => (
                <span key={k} className="rounded-[12px] bg-white/[0.04] px-2.5 py-1">
                  <span className="font-mono text-ink/80">{k}</span> {v}
                </span>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      <section className="py-[clamp(32px,5vw,64px)]" id="claude-code" data-island="Claude Code" data-tone="amber">
        <div className="container-x">
          <Head n="03" title="Claude Code" line="Allow or Deny, from the notch." />
          <Reveal delay={0.05}>
            <ClaudeFlow config={CLAUDE_CONFIG} />
          </Reveal>
        </div>
      </section>

      <section className="pb-28 pt-[clamp(32px,5vw,64px)]" id="security" data-island="Security" data-tone="teal">
        <div className="container-x">
          <Head n="04" title="Safe by default" line="This PC only, and only with your key." />
          <div className="grid gap-3 sm:grid-cols-3">
            {[
              { I: Power, t: "Off with one switch", s: "Settings › Developer" },
              { I: Lock, t: "127.0.0.1 only", s: "Other devices can't reach it" },
              { I: KeyRound, t: "A token per install", s: "Treat it like a password" },
            ].map(({ I, t, s }, i) => (
              <Reveal key={t} delay={i * 0.06}>
                <div className="glass flex h-full items-center gap-4 rounded-[24px] p-5">
                  <span className="grid size-11 shrink-0 place-items-center rounded-[14px] bg-white text-black">
                    <I size={19} />
                  </span>
                  <span className="leading-tight">
                    <span className="block text-[15.5px] font-semibold">{t}</span>
                    {s && <span className="mt-0.5 block text-[13px] text-ink/50">{s}</span>}
                  </span>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
