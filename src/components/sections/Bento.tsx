"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import clsx from "clsx";
import { Bell, CalendarDays, Camera, Coffee, CornerDownLeft, EyeOff, Mail, MessageSquare, Mic, Pipette, Search, SquareArrowOutUpRight, Users } from "lucide-react";
import { Reveal } from "@/components/fx/Reveal";
import { SplitReveal } from "@/components/fx/Split";
import { TiltCard } from "@/components/fx/TiltCard";

/* ---------- Little live illustrations, one per card ---------- */

const QUERIES = [
  { q: "con", r: ["Controls tab", "Convert Word to PDF", "Bluetooth: connected devices"] },
  { q: "12*7+4", r: ["= 88", "Copy result", "Open calculator"] },
  { q: "tim", r: ["Timer tab", "Start a 25-minute focus", "World clocks"] },
];

function PaletteCard() {
  return (
    <div className="relative w-full">
      <div aria-hidden className="absolute -inset-10 -z-10 bg-[radial-gradient(50%_60%_at_50%_50%,rgba(143,124,255,.28),transparent_70%)] blur-xl" />
      <div className="scale-100 md:scale-[1.12]">
        <Palette />
      </div>
    </div>
  );
}

function Palette() {
  const [qi, setQi] = useState(0);
  const [typed, setTyped] = useState("");
  useEffect(() => {
    const q = QUERIES[qi].q;
    if (typed.length < q.length) {
      const t = window.setTimeout(() => setTyped(q.slice(0, typed.length + 1)), 120);
      return () => window.clearTimeout(t);
    }
    const t = window.setTimeout(() => {
      setTyped("");
      setQi((i) => (i + 1) % QUERIES.length);
    }, 2400);
    return () => window.clearTimeout(t);
  }, [typed, qi]);
  const done = typed.length === QUERIES[qi].q.length;
  return (
    <div className="mx-auto w-full max-w-[440px] overflow-hidden rounded-[7px] border border-white/10 bg-[#0d0f24]/55 backdrop-blur-xl shadow-[0_30px_60px_-20px_rgba(0,0,0,.7)]">
      <div className="flex items-center gap-2.5 border-b border-white/[0.07] px-4 py-3 text-[14px]">
        <Search size={15} className="text-white/40" />
        <span className="font-mono">
          {typed}
          <span className="ml-px inline-block h-[15px] w-[2px] translate-y-[2px] bg-cyan" style={{ animation: "blink 1s steps(1) infinite" }} />
        </span>
        <span className="ml-auto rounded-[4px] bg-white/[0.07] px-1.5 py-0.5 font-mono text-[10.5px] text-white/45">Ctrl Shift Space</span>
      </div>
      <div className="h-[126px] p-1.5">
        <AnimatePresence mode="wait">
          {done && (
            <motion.ul key={qi} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              {QUERIES[qi].r.map((r, i) => (
                <motion.li
                  key={r}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0, transition: { delay: i * 0.06 } }}
                  className={clsx("flex items-center justify-between rounded-[6px] px-3 py-2 text-[13.5px]", i === 0 ? "bg-white/[0.08] text-white" : "text-white/60")}
                >
                  {r}
                  {i === 0 && <CornerDownLeft size={13} className="text-white/40" />}
                </motion.li>
              ))}
            </motion.ul>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

function Reminder() {
  const parts = [
    { t: "call Sam", c: "#6ef5ff", l: "What" },
    { t: "tomorrow", c: "#b48cff", l: "Day" },
    { t: "9am", c: "#ff5ac8", l: "Time" },
  ];
  return (
    <div className="w-full">
      <div className="rounded-[7px] border border-white/10 bg-[#0d0f24]/55 backdrop-blur-xl px-4 py-3 font-mono text-[14px]">
        {parts.map((p, i) => (
          <motion.span
            key={p.t}
            className="mr-2 rounded-[4px] px-1 py-0.5"
            initial={{ backgroundColor: "rgba(0,0,0,0)" }}
            whileInView={{ backgroundColor: `${p.c}26`, color: p.c }}
            viewport={{ once: false, amount: 0.8 }}
            transition={{ delay: 0.4 + i * 0.35, duration: 0.4 }}
          >
            {p.t}
          </motion.span>
        ))}
      </div>
      <div className="mt-3 flex gap-2">
        {parts.map((p, i) => (
          <motion.span
            key={p.l}
            className="rounded-[6px] border px-2.5 py-1 text-[12px]"
            style={{ borderColor: `${p.c}55`, color: p.c }}
            initial={{ opacity: 0, y: 8 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: false, amount: 0.8 }}
            transition={{ delay: 0.6 + i * 0.35 }}
          >
            {p.l}: {i === 0 ? "Call Sam" : i === 1 ? "Tomorrow" : "09:00"}
          </motion.span>
        ))}
      </div>
    </div>
  );
}

function Keys() {
  // Only these two have keys out of the box; the rest are yours to set in Settings › Keys.
  const combos = [
    { k: ["Ctrl", "Shift", "Space"], l: "Command palette" },
    { k: ["Ctrl", "Shift", "N"], l: "Open / close the island" },
    { k: ["Your keys"], l: "Mute the microphone" },
    { k: ["Your keys"], l: "Next audio output" },
  ];
  const [i, setI] = useState(0);
  useEffect(() => {
    const id = window.setInterval(() => setI((x) => (x + 1) % combos.length), 1800);
    return () => window.clearInterval(id);
  }, [combos.length]);
  return (
    <div className="w-full space-y-2">
      {combos.map((c, j) => (
        <div key={c.l} className={clsx("flex items-center justify-between rounded-[7px] px-3 py-2 transition-colors duration-300", j === i ? "bg-white/[0.08]" : "bg-transparent")}>
          <span className={clsx("text-[13px] transition-colors", j === i ? "text-white" : "text-white/45")}>{c.l}</span>
          <span className="flex gap-1">
            {c.k.map((k) => (
              <kbd
                key={k}
                className={clsx(
                  "rounded-[5px] border px-1.5 py-0.5 font-mono text-[11px] transition-all duration-200",
                  j === i ? "translate-y-[1px] border-cyan/40 bg-cyan/10 text-cyan shadow-none" : "border-white/10 bg-white/[0.04] text-white/55 shadow-[0_2px_0_rgba(255,255,255,.08)]",
                )}
              >
                {k}
              </kbd>
            ))}
          </span>
        </div>
      ))}
    </div>
  );
}

function Toasts() {
  const all = [
    { a: "Messages", m: "Sam: running 5 min late", c: "#30d158", I: MessageSquare },
    { a: "Mail", m: "Invoice #2041 is ready", c: "#4cc2ff", I: Mail },
    { a: "Calendar", m: "Design review in 10 min", c: "#ff5ac8", I: CalendarDays },
    { a: "Chat", m: "Priya: shipped it 🚀", c: "#8f7cff", I: Users },
  ];
  const [n, setN] = useState(1);
  useEffect(() => {
    const id = window.setInterval(() => setN((x) => (x >= all.length ? 1 : x + 1)), 1600);
    return () => window.clearInterval(id);
  }, [all.length]);
  return (
    <div className="relative h-[150px] w-full">
      <div className="absolute right-0 top-0 flex items-center gap-1.5 rounded-[6px] bg-white/[0.06] px-2 py-1 text-[11.5px] text-white/70">
        <Bell size={12} /> <span className="rounded-[4px] bg-[#ff453a] px-1.5 font-semibold text-white">{n}</span>
      </div>
      <div className="absolute inset-x-0 top-9 flex flex-col gap-2">
        <AnimatePresence initial={false}>
          {all
            .slice(0, n)
            .reverse()
            .slice(0, 2)
            .map((t) => (
              <motion.div
                key={t.a}
                layout
                initial={{ opacity: 0, y: -16, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ type: "spring", stiffness: 300, damping: 26 }}
                className="flex items-center gap-3 rounded-[7px] border border-white/[0.08] bg-[#11132c]/60 backdrop-blur-xl px-3 py-2.5"
              >
                <span className="grid size-7 place-items-center rounded-[6px] text-[#0a0b1d]" style={{ background: t.c }}>
                  <t.I size={14} />
                </span>
                <span className="min-w-0 leading-tight">
                  <span className="block text-[12.5px] font-semibold">{t.a}</span>
                  <span className="block truncate text-[12px] text-white/55">{t.m}</span>
                </span>
              </motion.div>
            ))}
        </AnimatePresence>
      </div>
    </div>
  );
}

function Usage() {
  const rows = [
    { n: "Claude Code", v: 42, c: "#e88a63", s: "resets in 2 h" },
    { n: "Codex", v: 18, c: "#8f7cff", s: "weekly" },
    { n: "Copilot", v: 63, c: "#6ef5ff", s: "this month" },
  ];
  return (
    <div className="w-full space-y-3.5">
      {rows.map((r, i) => (
        <div key={r.n}>
          <div className="mb-1.5 flex justify-between text-[12.5px]">
            <span className="text-white/80">{r.n}</span>
            <span className="font-mono text-white/45">
              {r.v}% · {r.s}
            </span>
          </div>
          <div className="h-[6px] overflow-hidden rounded-[3px] bg-white/[0.08]">
            <motion.div
              className="h-full rounded-[3px]"
              style={{ background: r.c }}
              initial={{ width: 0 }}
              whileInView={{ width: `${r.v}%` }}
              viewport={{ once: true }}
              transition={{ duration: 1.4, delay: 0.2 + i * 0.12, ease: [0.16, 1, 0.3, 1] }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

function Capture() {
  return (
    <div className="relative h-[150px] w-full overflow-hidden rounded-[7px] border border-white/[0.07] bg-[linear-gradient(135deg,#141634,#0c0d22)]">
      <div className="absolute left-[10%] top-[18%] space-y-2">
        {[120, 90, 140, 70].map((w, i) => (
          <div key={i} className="h-[7px] rounded-[2px] bg-white/10" style={{ width: w }} />
        ))}
      </div>
      <motion.div
        className="absolute rounded-[3px] border-2 border-dashed border-cyan bg-cyan/[0.06]"
        initial={{ left: "8%", top: "14%", width: 20, height: 20 }}
        whileInView={{ width: 160, height: 56 }}
        viewport={{ once: false, amount: 0.8 }}
        transition={{ duration: 1.2, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
      />
      <div className="absolute bottom-3 right-3 flex items-center gap-2">
        <span className="flex items-center gap-1.5 rounded-[6px] bg-white/[0.08] px-2 py-1 text-[11.5px] text-white/70">
          <Pipette size={12} /> #6EF5FF
        </span>
        <span className="flex items-center gap-1.5 rounded-[6px] bg-cyan/15 px-2 py-1 text-[11.5px] text-cyan">Text copied</span>
      </div>
    </div>
  );
}

function Privacy() {
  return (
    <div className="flex w-full items-center justify-center gap-4">
      {[
        { I: Camera, c: "#30d158", l: "Camera in use" },
        { I: Mic, c: "#ff9f0a", l: "Microphone in use" },
      ].map(({ I, c, l }) => (
        <div key={l} className="flex flex-col items-center gap-3 rounded-[7px] border border-white/[0.07] bg-white/[0.03] px-5 py-4">
          <div className="flex items-center gap-2">
            <I size={18} className="text-white/70" />
            <span className="size-2.5 rounded-full" style={{ background: c, boxShadow: `0 0 12px ${c}`, animation: "pulse-soft 1.6s infinite" }} />
          </div>
          <span className="text-[12px] text-white/55">{l}</span>
        </div>
      ))}
    </div>
  );
}

function PopOut() {
  return (
    <div className="relative h-[150px] w-full">
      <div className="absolute left-1/2 top-0 h-[30px] w-[150px] -translate-x-1/2 rounded-b-[12px] bg-[#0d0f24] shadow-[0_0_0_1px_rgba(255,255,255,.06)]" />
      <motion.div
        className="absolute left-1/2 top-2 w-[200px] -translate-x-1/2 rounded-[7px] border border-white/10 bg-[#11132c]/60 p-3 shadow-[0_24px_50px_-16px_rgba(0,0,0,.8)] backdrop-blur"
        initial={{ y: 0, scale: 0.7, opacity: 0 }}
        whileInView={{ y: 52, scale: 1, opacity: 1, x: 40 }}
        viewport={{ once: false, amount: 0.7 }}
        transition={{ type: "spring", stiffness: 160, damping: 18, delay: 0.3 }}
      >
        <div className="mb-2 flex items-center justify-between text-[11.5px] text-white/60">
          Timer <SquareArrowOutUpRight size={11} />
        </div>
        <div className="font-mono text-[22px] font-semibold">24:59</div>
      </motion.div>
    </div>
  );
}

function Desktops() {
  const [cur, setCur] = useState(0);
  useEffect(() => {
    const id = window.setInterval(() => setCur((c) => (c + 1) % 3), 1700);
    return () => window.clearInterval(id);
  }, []);
  const wins = [
    [[8, 14, 52, 50], [46, 34, 44, 52]],
    [[12, 12, 76, 70]],
    [[10, 18, 38, 44], [54, 10, 36, 36], [54, 52, 36, 36]],
  ];
  return (
    <div className="grid w-full grid-cols-3 gap-2">
      {wins.map((w, i) => (
        <div
          key={i}
          className="relative aspect-[16/10] overflow-hidden rounded-[6px] bg-[linear-gradient(135deg,#2a1d6b,#0d3a4a)] transition-all duration-500"
          style={{ boxShadow: cur === i ? "inset 0 0 0 2px #6ef5ff" : "inset 0 0 0 1px rgba(255,255,255,.08)", opacity: cur === i ? 1 : 0.6 }}
        >
          {w.map(([x, y, ww, h], j) => (
            <span key={j} className="absolute rounded-[3px] bg-[#0d0f24] shadow-[0_0_0_1px_rgba(255,255,255,.08)]" style={{ left: `${x}%`, top: `${y}%`, width: `${ww}%`, height: `${h}%` }} />
          ))}
          <span className="absolute bottom-1 left-1.5 font-mono text-[9px] text-white/50">{i + 1}</span>
        </div>
      ))}
    </div>
  );
}

function KeepAwake() {
  const [on, setOn] = useState(true);
  return (
    <div className="w-full space-y-3">
      <button
        onClick={() => setOn((v) => !v)}
        className="flex w-full items-center justify-between rounded-[7px] border border-white/[0.08] bg-white/[0.03] px-4 py-3 text-left"
        aria-pressed={on}
      >
        <span className="flex items-center gap-3">
          <Coffee size={18} className={on ? "text-amber" : "text-white/40"} />
          <span className="leading-tight">
            <span className="block text-[13.5px] font-medium">Keep awake</span>
            <span className="block text-[12px] text-white/50">{on ? "Until 18:00 · stops on low battery" : "Off"}</span>
          </span>
        </span>
        <span className={`relative h-[18px] w-[32px] rounded-[5px] transition-colors ${on ? "bg-amber" : "bg-white/15"}`}>
          <span className={`absolute top-[3px] h-[12px] w-[12px] rounded-[3px] bg-white transition-all duration-300 ${on ? "left-[17px]" : "left-[3px]"}`} />
        </span>
      </button>
      <div className="flex gap-2 text-[12px]">
        {["For a while", "Until a time", "Always"].map((t, i) => (
          <span key={t} className={`rounded-[6px] px-2 py-1 ${i === 1 && on ? "bg-white/[0.1] text-white" : "bg-white/[0.04] text-white/50"}`}>
            {t}
          </span>
        ))}
      </div>
    </div>
  );
}

function Hidden() {
  return (
    <div className="flex w-full items-center justify-center gap-3">
      <div className="relative h-[110px] w-[150px] overflow-hidden rounded-[7px] border border-white/[0.08] bg-[linear-gradient(135deg,#1a1446,#0b2a3a)]">
        <div className="absolute left-1/2 top-0 h-[16px] w-[70px] -translate-x-1/2 rounded-b-[8px] bg-black/80" />
        <span className="absolute bottom-2 left-2 text-[10.5px] text-white/50">Your screen</span>
      </div>
      <span className="text-white/30">→</span>
      <div className="relative h-[110px] w-[150px] overflow-hidden rounded-[7px] border border-white/[0.08] bg-[linear-gradient(135deg,#1a1446,#0b2a3a)]">
        <motion.div
          className="absolute left-1/2 top-0 h-[16px] w-[70px] -translate-x-1/2 rounded-b-[8px] bg-black/80"
          initial={{ opacity: 1 }}
          whileInView={{ opacity: 0 }}
          viewport={{ once: false, amount: 0.8 }}
          transition={{ delay: 0.6, duration: 0.6 }}
        />
        <span className="absolute bottom-2 left-2 flex items-center gap-1 text-[10.5px] text-white/50">
          <EyeOff size={11} /> The recording
        </span>
      </div>
    </div>
  );
}

const ITEMS = [
  { title: "Command palette", body: "Ctrl+Shift+Space anywhere: tabs, every action and quick sums.", V: PaletteCard, span: "md:col-span-2 md:row-span-2", big: true },
  { title: "Notifications", body: "WhatsApp, Teams, Outlook and more, with an unread count.", V: Toasts },
  { title: "Reminders in plain English", body: "Type “call Sam tomorrow 9am”. NotchPro works out the rest.", V: Reminder },
  { title: "Every shortcut in one place", body: "Play/pause, mic mute, next output, hide the island, timer, colour picker and more. Pick your own keys.", V: Keys, span: "md:row-span-2" },
  { title: "AI usage on the pill", body: "Claude Code, Codex and Copilot limits, read from your PC.", V: Usage },
  { title: "Capture, OCR, colour picker", body: "Snip any monitor straight to the clipboard, with the text inside already read.", V: Capture },
  { title: "Privacy dot", body: "See when an app uses your camera or microphone.", V: Privacy },
  { title: "Pop out any tab", body: "Float it as a glass panel, always on top or pinned to the desktop.", V: PopOut },
  { title: "Hidden from recordings", body: "One switch keeps the island out of screen shares and captures.", V: Hidden },
  { title: "Every desktop at a glance", body: "See your virtual desktops and their windows. Click to jump, drag a window to move it.", V: Desktops },
  { title: "Keep awake", body: "For a while, until a time or for good, and it lets go when the battery runs low.", V: KeepAwake },
];

export function Bento() {
  return (
    <section className="relative py-[clamp(80px,10vw,140px)]" data-island="And more" data-tone="brand">
      <div className="container-x">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <div className="eyebrow">And a lot more</div>
            <SplitReveal className="display-lg mt-5 max-w-[14ch]">
              A hundred little things, one <span className="accent-grad font-serif font-normal italic">hover</span> away.
            </SplitReveal>
          </div>
          <Reveal delay={0.1}>
            <p className="max-w-[40ch] text-[16.5px] leading-relaxed text-ink/65">
              The island is a home for the small jobs you do all day, so they stop costing you a window, a click or your
              focus.
            </p>
          </Reveal>
        </div>

        <div className="mt-14 grid auto-rows-[minmax(300px,auto)] gap-3 md:grid-cols-3">
          {ITEMS.map(({ title, body, V, span, big }, i) => (
            <Reveal key={title} delay={(i % 3) * 0.07} className={span}>
              <TiltCard className="h-full" max={big ? 4 : 7}>
                <div className="flex h-full flex-col p-6">
                  <div className={clsx("flex flex-1 items-center justify-center", big ? "py-10" : "py-4")}>
                    <V />
                  </div>
                  <div>
                    <h3 className={clsx("font-semibold tracking-[-0.025em]", big ? "text-[26px]" : "text-[17px]")}>{title}</h3>
                    <p className={clsx("mt-1.5 leading-relaxed text-ink/60", big ? "max-w-[46ch] text-[15.5px]" : "text-[14px]")}>{body}</p>
                  </div>
                </div>
              </TiltCard>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
