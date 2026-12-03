"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { motion, useInView } from "motion/react";
import clsx from "clsx";
import { ArrowRight, Check, Copy, Play } from "lucide-react";
import { Reveal, SplitWords } from "@/components/fx/Reveal";
import { notifyIsland } from "@/lib/islandBus";
import type { Notice } from "@/components/island/activities";

type Snip = { id: string; label: string; lang: string; code: string; notice: Notice };

export const SNIPPETS: Snip[] = [
  {
    id: "curl",
    label: "curl",
    lang: "bash",
    code: `curl -X POST http://127.0.0.1:9999/v1/notify \\
  -H "Authorization: Bearer $NOTCHPRO_TOKEN" \\
  -H "Content-Type: application/json" \\
  -d '{"title":"Deploy finished","message":"prod · 2m 14s","accent":"#FF30D158"}'`,
    notice: { title: "Deploy finished", message: "prod · 2m 14s", accent: "#30d158", icon: "check" },
  },
  {
    id: "ps",
    label: "PowerShell",
    lang: "powershell",
    code: `$h = @{ Authorization = "Bearer $env:NOTCHPRO_TOKEN" }
$body = @{ id = "build"; title = "Building…"; progress = 0.6 } | ConvertTo-Json
Invoke-RestMethod http://127.0.0.1:9999/v1/activity -Method Post \`
  -Headers $h -ContentType application/json -Body $body`,
    notice: { title: "Building…", message: "60% · live activity", accent: "#8f7cff", icon: "terminal" },
  },
  {
    id: "claude",
    label: "Claude Code",
    lang: "json",
    code: `{
  "hooks": {
    "PermissionRequest": [{ "hooks": [{
      "type": "http",
      "url": "http://127.0.0.1:9999/v1/claude",
      "timeout": 600,
      "headers": { "Authorization": "Bearer <your token>" }
    }] }]
  }
}`,
    notice: { title: "Claude wants to run a command", message: "npm test · Allow or Deny on the island", accent: "#e88a63", icon: "terminal" },
  },
];

/** Minimal colouring for the snippets: strings, flags, keys and URLs. */
function highlight(code: string) {
  const parts = code.split(/("(?:[^"\\]|\\.)*"|'[^']*'|https?:\/\/[^\s"']+|\s-{1,2}[A-Za-z]+|\$[\w:]+|@\{|\}\s*\|)/g);
  return parts.map((p, i) => {
    if (!p) return null;
    let c = "";
    if (/^https?:/.test(p)) c = "text-[#6ef5ff]";
    else if (/^["']/.test(p)) c = p.endsWith('":') || /^"[A-Za-z]+"$/.test(p) ? "text-[#b48cff]" : "text-[#ffb36b]";
    else if (/^\s-/.test(p)) c = "text-[#ff7ab8]";
    else if (/^\$/.test(p)) c = "text-[#28e6d2]";
    return (
      <span key={i} className={c}>
        {p}
      </span>
    );
  });
}

export function Terminal() {
  const [tab, setTab] = useState(0);
  const [shown, setShown] = useState(0);
  const [copied, setCopied] = useState(false);
  const [ran, setRan] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -20% 0px" });
  const code = SNIPPETS[tab].code;

  // Type the snippet out the first time it's seen, then show tabs instantly.
  useEffect(() => {
    if (!inView) return;
    if (shown >= code.length) return;
    const t = window.setTimeout(() => setShown((n) => Math.min(code.length, n + 3)), 12);
    return () => window.clearTimeout(t);
  }, [inView, shown, code.length]);

  return (
    <div ref={ref} className="overflow-hidden rounded-[7px] border border-white/[0.09] bg-[#070817] shadow-[0_40px_100px_-30px_rgba(0,0,0,.9)]">
      <div className="flex items-center gap-1 border-b border-white/[0.07] bg-white/[0.02] px-2 py-1.5">
        {SNIPPETS.map((s, i) => (
          <button
            key={s.id}
            onClick={() => {
              setTab(i);
              setShown(SNIPPETS[i].code.length);
              setRan(false);
            }}
            className={clsx("relative h-8 rounded-[6px] px-3 text-[12.5px] transition-colors", i === tab ? "text-white" : "text-white/45 hover:text-white/75")}
          >
            {i === tab && <motion.span layoutId="term-tab" className="absolute inset-0 rounded-[6px] bg-white/[0.08]" />}
            <span className="relative">{s.label}</span>
          </button>
        ))}
        <button
          onClick={() => {
            navigator.clipboard?.writeText(code);
            setCopied(true);
            window.setTimeout(() => setCopied(false), 1400);
          }}
          className="ml-auto grid size-8 place-items-center rounded-[6px] text-white/50 transition hover:bg-white/[0.06] hover:text-white"
          aria-label="Copy snippet"
        >
          {copied ? <Check size={14} className="text-mint" /> : <Copy size={14} />}
        </button>
      </div>
      <pre className="min-h-[188px] overflow-x-auto p-5 font-mono text-[12.5px] leading-[1.75] text-[#d6d9f5] sm:text-[13.5px]" data-lenis-prevent>
        <code>{highlight(code.slice(0, shown))}</code>
        {shown < code.length && <span className="inline-block h-[15px] w-[7px] translate-y-[2px] bg-cyan" style={{ animation: "blink 1s steps(1) infinite" }} />}
      </pre>
      <div className="flex items-center justify-between gap-3 border-t border-white/[0.07] px-4 py-3">
        <span className="text-[12.5px] text-white/45">{ran ? "Look up: it's on the island at the top of this page ↑" : "Try it on this page's island"}</span>
        <button
          onClick={() => {
            notifyIsland(SNIPPETS[tab].notice);
            setRan(true);
          }}
          className="inline-flex h-9 items-center gap-2 rounded-[7px] bg-white px-3.5 text-[13px] font-semibold text-[#0a0b1d] transition hover:bg-[#e8fbff] active:scale-[.97]"
        >
          <Play size={13} className="fill-current" /> Run
        </button>
      </div>
    </div>
  );
}

export function DevSection() {
  return (
    <section className="relative py-[clamp(72px,9vw,128px)]" data-island="For developers">
      <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(45%_50%_at_75%_50%,rgba(255,90,200,.14),transparent_70%)]" />
      <div className="container-x grid gap-12 lg:grid-cols-[1fr_1.15fr] lg:items-center">
        <div>
          <Reveal>
            <div className="eyebrow">For developers</div>
          </Reveal>
          <h2 className="mt-4 text-[clamp(34px,5vw,68px)] font-semibold leading-[1] tracking-[-0.045em]">
            <SplitWords text="Put your builds, agents and scripts on the island." accent={["island."]} />
          </h2>
          <Reveal delay={0.15}>
            <p className="mt-6 max-w-[52ch] text-[clamp(16px,1.4vw,18px)] leading-relaxed text-ink/65">
              A local HTTP API that only listens on your own PC (127.0.0.1), off until you switch it on, with a token per
              install. Send notices and live activities from CI, scripts or AI agents, and answer Claude Code&apos;s
              permission requests from the notch.
            </p>
          </Reveal>
          <Reveal delay={0.25}>
            <ul className="mt-8 grid gap-2 font-mono text-[12.5px] text-ink/70 sm:grid-cols-2">
              {["POST /v1/notify", "POST /v1/activity", "DELETE /v1/activity/{id}", "POST /v1/claude", "POST /v1/codex", "POST /v1/shell"].map((e) => (
                <li key={e} className="rounded-[6px] border border-white/[0.07] bg-white/[0.03] px-3 py-2">
                  <span className="text-pink">{e.split(" ")[0]}</span> {e.split(" ")[1]}
                </li>
              ))}
            </ul>
          </Reveal>
          <Reveal delay={0.3}>
            <Link href="/developers" className="group mt-8 inline-flex items-center gap-2 text-[15px] font-medium text-cyan">
              Read the API docs <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
            </Link>
          </Reveal>
        </div>
        <Reveal delay={0.1}>
          <Terminal />
        </Reveal>
      </div>
    </section>
  );
}
