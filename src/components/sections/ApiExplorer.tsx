"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useInView } from "motion/react";
import clsx from "clsx";
import { Bell, Check, ChevronDown, Copy, Eye, EyeOff, KeyRound, MessageSquare, Play, Power, Send, Square, Terminal, Zap } from "lucide-react";
import { notifyIsland } from "@/lib/islandBus";
import type { Notice } from "@/components/island/activities";
import { ProductIsland } from "@/components/island/ProductIsland";
import { ONYX } from "@/components/island/themes";

// The Developer API, shown instead of described. Every field and default here is from docs/DEVELOPER_API.md.

/* ------------------------------------------------------------------ 1 · Turn it on */

export function Steps() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const [on, setOn] = useState(false);
  const [show, setShow] = useState(false);
  const [copied, setCopied] = useState(false);
  const [pong, setPong] = useState(false);
  useEffect(() => {
    if (!inView) return;
    const a = window.setTimeout(() => setOn(true), 500);
    const b = window.setTimeout(() => setPong(true), 1600);
    return () => {
      window.clearTimeout(a);
      window.clearTimeout(b);
    };
  }, [inView]);

  const tile = "glass flex flex-col rounded-[26px] p-5";
  const num = "grid size-8 place-items-center rounded-[10px] bg-white font-mono text-[13px] font-bold text-black";
  return (
    <div ref={ref} className="grid gap-3 md:grid-cols-3">
      <div className={tile}>
        <div className="flex items-center gap-3">
          <span className={num}>1</span>
          <span className="text-[16px] font-semibold">Switch it on</span>
        </div>
        <button onClick={() => setOn((v) => !v)} aria-pressed={on} className="mt-5 flex items-center justify-between rounded-[18px] border border-white/[0.08] bg-white/[0.03] px-4 py-3 text-left">
          <span className="flex items-center gap-3">
            <Power size={17} className={on ? "text-white" : "text-white/35"} />
            <span className="leading-tight">
              <span className="block text-[13.5px] font-medium">Developer API</span>
              <span className="block text-[11.5px] text-white/45">Settings › Developer</span>
            </span>
          </span>
          <span className={`relative h-[22px] w-[38px] rounded-[12px] transition-colors duration-300 ${on ? "bg-[#30d158]" : "bg-white/15"}`}>
            <span className={`absolute top-[3px] size-[16px] rounded-[6px] bg-white shadow transition-all duration-300 ${on ? "left-[19px]" : "left-[3px]"}`} />
          </span>
        </button>
      </div>

      <div className={tile}>
        <div className="flex items-center gap-3">
          <span className={num}>2</span>
          <span className="text-[16px] font-semibold">Copy your token</span>
        </div>
        <div className="mt-5 flex items-center gap-2 rounded-[18px] border border-white/[0.08] bg-white/[0.03] px-3 py-2.5">
          <KeyRound size={16} className="shrink-0 text-white/45" />
          <span className="min-w-0 flex-1 truncate font-mono text-[12.5px] text-white/75">{show ? "np_7f3c…demo…a91e" : "••••••••••••••••"}</span>
          <button onClick={() => setShow((v) => !v)} aria-label={show ? "Hide token" : "Show token"} className="grid size-8 place-items-center rounded-[10px] text-white/50 hover:bg-white/[0.07] hover:text-white">
            {show ? <EyeOff size={14} /> : <Eye size={14} />}
          </button>
          <button
            onClick={() => {
              setCopied(true);
              window.setTimeout(() => setCopied(false), 1400);
            }}
            className="flex h-8 items-center gap-1.5 rounded-[10px] bg-white px-2.5 text-[12px] font-semibold text-black"
          >
            {copied ? <Check size={13} /> : <Copy size={13} />} {copied ? "Copied" : "Copy"}
          </button>
        </div>
        <div className="mt-2.5 font-mono text-[11.5px] text-white/40">Authorization: Bearer &lt;token&gt;</div>
      </div>

      <div className={tile}>
        <div className="flex items-center gap-3">
          <span className={num}>3</span>
          <span className="text-[16px] font-semibold">Send a request</span>
        </div>
        <button onClick={() => (setPong(false), window.setTimeout(() => setPong(true), 500))} className="mt-5 rounded-[18px] border border-white/[0.08] bg-black/40 px-4 py-3 text-left font-mono text-[12.5px]">
          <div className="text-white/80">
            <span className="text-white/40">GET</span> 127.0.0.1:9999/v1/ping
          </div>
          <div className="mt-1.5 flex h-[18px] items-center gap-2">
            {pong ? (
              <motion.span initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }} className="flex items-center gap-1.5 text-[#30d158]">
                <Check size={13} /> 200 · listening
              </motion.span>
            ) : (
              <span className="text-white/35">…</span>
            )}
          </div>
        </button>
        <div className="mt-2.5 text-[11.5px] text-white/40">Port 9999, change it in Settings</div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ 2 · Endpoints */

type Ep = { m: "GET" | "POST" | "DELETE"; p: string; what: string; I: typeof Bell; fields: string[]; code: string; notice?: Notice };

const EPS: Ep[] = [
  {
    m: "POST",
    p: "/v1/notify",
    what: "A notice for a few seconds",
    I: Bell,
    fields: ["title", "message?", "glyph?", "accent?", "seconds?", "priority?"],
    code: `curl -X POST http://127.0.0.1:9999/v1/notify \\
  -H "Authorization: Bearer $NOTCHPRO_TOKEN" \\
  -d '{"title":"Deploy finished","message":"prod · 2m 14s","accent":"#FF30D158"}'`,
    notice: { title: "Deploy finished", message: "prod · 2m 14s", accent: "#30d158", icon: "check" },
  },
  {
    m: "POST",
    p: "/v1/activity",
    what: "A live activity; same id updates it",
    I: Zap,
    fields: ["id", "title", "detail?", "progress? 0–1", "accent?", "priority?", "ttlSeconds?"],
    code: `$body = @{ id = "build"; title = "Building…"; progress = 0.6 } | ConvertTo-Json
Invoke-RestMethod http://127.0.0.1:9999/v1/activity -Method Post \`
  -Headers $h -ContentType application/json -Body $body`,
    notice: { title: "Building…", message: "60% · live activity", accent: "#c7c7cc", icon: "terminal" },
  },
  {
    m: "DELETE",
    p: "/v1/activity/{id}",
    what: "Removes a live activity",
    I: Square,
    fields: ["id in the path"],
    code: `Invoke-RestMethod http://127.0.0.1:9999/v1/activity/build -Method Delete -Headers $h`,
  },
  {
    m: "POST",
    p: "/v1/claude",
    what: "Claude Code hooks: approvals, activity",
    I: Terminal,
    fields: ["PermissionRequest", "UserPromptSubmit", "PostToolUse", "Notification", "Stop"],
    code: `"PermissionRequest": [{ "hooks": [{ "type": "http",
  "url": "http://127.0.0.1:9999/v1/claude", "timeout": 600,
  "headers": { "Authorization": "Bearer <your token>" } }] }]`,
    notice: { title: "Claude wants to run a command", message: "npm test · Allow or Deny on the island", accent: "#e88a63", icon: "terminal" },
  },
  {
    m: "POST",
    p: "/v1/codex",
    what: "Codex's notify payload",
    I: MessageSquare,
    fields: ["Codex's own payload"],
    code: String.raw`# %USERPROFILE%\.codex\config.toml
notify = ["powershell.exe", "-NoProfile", "-File", "C:\\path\\to\\codex-notify.ps1"]
# the script POSTs Codex's JSON payload to /v1/codex`,
    notice: { title: "Codex finished", message: "Refactor done · 3 files changed", accent: "#c7c7cc", icon: "check" },
  },
  {
    m: "POST",
    p: "/v1/shell",
    what: "Long commands as live activities",
    I: Send,
    fields: ['event "start" | "end"', "id", "command", "exitCode?", "seconds?", "minSeconds? (10)"],
    code: `{ "event": "start", "id": "42", "command": "npm run build" }
{ "event": "end",   "id": "42", "command": "npm run build", "exitCode": 0, "seconds": 74 }`,
    notice: { title: "Command finished", message: "npm run build · 1m 14s", accent: "#30d158", icon: "terminal" },
  },
];

export function Endpoints() {
  const [i, setI] = useState(0);
  const [ran, setRan] = useState(false);
  const [copied, setCopied] = useState(false);
  const e = EPS[i];
  return (
    <div className="glass glass-dark grid overflow-hidden rounded-[28px] md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]" data-cursor="native">
      <ul className="flex gap-1 overflow-x-auto border-b border-white/[0.07] p-2 [scrollbar-width:none] md:flex-col md:overflow-visible md:border-b-0 md:border-r">
        {EPS.map((x, k) => (
          <li key={x.p + x.m} className="shrink-0">
            <button
              onClick={() => {
                setI(k);
                setRan(false);
              }}
              className={clsx("relative flex w-full items-center gap-3 rounded-[18px] px-3 py-2.5 text-left transition-colors", k === i ? "text-white" : "text-white/55 hover:text-white/85")}
            >
              {k === i && <motion.span layoutId="ep-bg" className="absolute inset-0 rounded-[18px] bg-white/[0.08]" transition={{ type: "spring", stiffness: 420, damping: 34 }} />}
              <span className={clsx("relative w-[54px] shrink-0 rounded-[8px] py-0.5 text-center font-mono text-[10.5px] font-bold", x.m === "GET" ? "bg-white/10" : x.m === "DELETE" ? "bg-[#ff453a]/20 text-[#ff8a80]" : "bg-white text-black")}>{x.m}</span>
              <span className="relative min-w-0">
                <span className="block font-mono text-[13px]">{x.p}</span>
                <span className="hidden truncate text-[12px] text-white/45 md:block">{x.what}</span>
              </span>
            </button>
          </li>
        ))}
      </ul>
      <div className="min-w-0 p-5 sm:p-6">
        <AnimatePresence mode="wait">
          <motion.div key={e.p + e.m} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.25 }}>
            <div className="flex items-center gap-3">
              <span className="grid size-10 place-items-center rounded-[13px] bg-white/[0.08]">
                <e.I size={18} />
              </span>
              <div className="leading-tight">
                <div className="font-mono text-[14px]">
                  <span className="text-white/45">{e.m}</span> {e.p}
                </div>
                <div className="text-[13px] text-white/55">{e.what}</div>
              </div>
            </div>
            <div className="mt-4 flex flex-wrap gap-1.5">
              {e.fields.map((f) => (
                <span key={f} className={clsx("rounded-[10px] border px-2 py-0.5 font-mono text-[11.5px]", f.includes("?") ? "border-white/10 text-white/50" : "border-white/25 bg-white/[0.06] text-white")}>
                  {f}
                </span>
              ))}
            </div>
            <div className="relative mt-4">
              <pre className="overflow-x-auto rounded-[18px] border border-white/[0.07] bg-black/45 p-4 font-mono text-[12px] leading-[1.7] text-white/80" data-lenis-prevent>
                <code>{e.code}</code>
              </pre>
              <button
                onClick={() => {
                  navigator.clipboard?.writeText(e.code);
                  setCopied(true);
                  window.setTimeout(() => setCopied(false), 1400);
                }}
                aria-label="Copy"
                className="absolute right-2 top-2 grid size-8 place-items-center rounded-[10px] text-white/45 hover:bg-white/[0.08] hover:text-white"
              >
                {copied ? <Check size={14} /> : <Copy size={14} />}
              </button>
            </div>
            {e.notice && (
              <div className="mt-4 flex items-center justify-between gap-3">
                <span className="text-[12.5px] text-white/45">{ran ? "Look up: it's on this page's island ↑" : "See it on this page's island"}</span>
                <button
                  onClick={() => {
                    notifyIsland(e.notice!);
                    setRan(true);
                  }}
                  className="inline-flex h-9 items-center gap-2 rounded-[14px] bg-white px-3.5 text-[13px] font-semibold text-black transition active:scale-[.97]"
                >
                  <Play size={13} className="fill-current" /> Run
                </button>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ 3 · Claude Code */

const HOOKS = [
  { h: "PermissionRequest", show: "Allow / Deny on the island" },
  { h: "UserPromptSubmit · PostToolUse", show: "“Claude · working” and the tool" },
  { h: "Notification", show: "“Claude is waiting for your input”" },
  { h: "Stop", show: "“Claude finished”" },
];

export function ClaudeFlow({ config }: { config: string }) {
  const [open, setOpen] = useState(false);
  const [k, setK] = useState(0);
  return (
    <div className="grid gap-3 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
      <div className="glass relative flex min-h-[260px] flex-col items-center justify-center overflow-hidden rounded-[28px] p-5" data-cursor="native">
        <div aria-hidden className="absolute inset-0 bg-[radial-gradient(60%_60%_at_50%_0%,rgba(232,138,99,.16),transparent_70%)]" />
        <div className="relative scale-[.86] sm:scale-110 lg:scale-[1.2]">
          <ProductIsland key={k} state={{ mode: "activity", kind: "approval" }} theme={ONYX} shape="pill" />
        </div>
        <button onClick={() => setK((x) => x + 1)} className="relative mt-5 text-[12.5px] text-white/45 underline-offset-4 hover:text-white hover:underline">
          Ask again
        </button>
      </div>
      <div className="glass flex flex-col rounded-[28px] p-5">
        <ul className="space-y-1.5">
          {HOOKS.map((x, i) => (
            <li key={x.h} className="flex items-start gap-3 rounded-[16px] bg-white/[0.03] px-3 py-2.5">
              <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-[8px] bg-white/[0.08] font-mono text-[11px]">{i + 1}</span>
              <span className="min-w-0 leading-tight">
                <span className="block font-mono text-[12px] text-white/50">{x.h}</span>
                <span className="block text-[13.5px]">{x.show}</span>
              </span>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-[12.5px] text-white/45">Answer in the terminal and the island clears. No answer in 9 minutes? Claude Code asks as usual.</p>
        <button onClick={() => setOpen((v) => !v)} className="mt-3 flex items-center gap-2 self-start rounded-[14px] bg-white/[0.07] px-3 py-2 text-[13px] hover:bg-white/[0.11]" aria-expanded={open}>
          <ChevronDown size={15} className={clsx("transition-transform", open && "rotate-180")} /> The hooks config
        </button>
      </div>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden lg:col-span-2">
            <div className="glass glass-dark rounded-[24px] p-4">
              <div className="mb-2 text-[12.5px] text-white/50">
                NotchPro copies it for you: <span className="text-white/80">Settings › Developer › Copy Claude Code hooks config</span>. Merge it into{" "}
                <code className="font-mono text-[12px]">%USERPROFILE%\.claude\settings.json</code>.
              </div>
              <pre className="overflow-x-auto rounded-[16px] bg-black/45 p-4 font-mono text-[11.5px] leading-[1.7] text-white/80" data-lenis-prevent>
                <code>{config}</code>
              </pre>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
