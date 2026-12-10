"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useInView } from "motion/react";
import clsx from "clsx";
import { Check, Cloud, Mic, ShieldCheck, WifiOff } from "lucide-react";
import { prefersReducedMotion } from "@/lib/gsap";

// Agent Bot (0.3.7): talk to your PC from the island. Our own character: a pearl-white squircle head with a
// glass face, ear pods, an antenna and two floating hands. Everything here is demo data.

export type Mood = "idle" | "listening" | "thinking" | "happy" | "asking";

/** The bot's head. `size` is the drawn width in px. */
export function BotFace({ mood = "idle", size = 64, hands = true, className }: { mood?: Mood; size?: number; hands?: boolean; className?: string }) {
  const eye = mood === "happy" ? "happy" : mood === "thinking" ? "squint" : "open";
  const glow = mood === "asking" ? "#ffd166" : mood === "listening" ? "#ffffff" : "#eef1f5";
  return (
    <div className={clsx("relative shrink-0", className)} style={{ width: size, height: size }} aria-hidden>
      <svg viewBox="0 0 64 64" width={size} height={size} className="overflow-visible">
        <defs>
          <linearGradient id="bf-shell" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#ffffff" />
            <stop offset=".55" stopColor="#e9e9ee" />
            <stop offset="1" stopColor="#b9b9c2" />
          </linearGradient>
          <linearGradient id="bf-glass" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#1c1d22" />
            <stop offset="1" stopColor="#050507" />
          </linearGradient>
          <filter id="bf-glow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="1.4" />
          </filter>
        </defs>
        {/* Antenna */}
        <line x1="32" y1="9" x2="32" y2="3" stroke="#c9c9d1" strokeWidth="2" strokeLinecap="round" />
        <motion.rect x="29" y="0" width="6" height="5" rx="2" fill={glow} animate={{ opacity: mood === "idle" ? [0.5, 1, 0.5] : 1 }} transition={{ duration: 2.4, repeat: Infinity }} />
        {/* Ear pods */}
        <rect x="2" y="26" width="7" height="16" rx="3" fill="url(#bf-shell)" />
        <rect x="55" y="26" width="7" height="16" rx="3" fill="url(#bf-shell)" />
        {/* Head */}
        <rect x="7" y="9" width="50" height="46" rx="17" fill="url(#bf-shell)" />
        <rect x="7.5" y="9.5" width="49" height="45" rx="16.5" fill="none" stroke="#fff" strokeOpacity=".9" strokeWidth="1" />
        {/* Glass face */}
        <rect x="13" y="17" width="38" height="29" rx="11" fill="url(#bf-glass)" />
        <path d="M17 21 Q32 17 47 21" stroke="#fff" strokeOpacity=".16" strokeWidth="2" fill="none" strokeLinecap="round" />
        {/* Eyes */}
        <g filter="url(#bf-glow)" opacity=".75">
          <Eyes kind={eye} color={glow} mood={mood} />
        </g>
        <Eyes kind={eye} color={glow} mood={mood} />
        {/* Mouth: a little bar that talks while listening */}
        {mood !== "happy" && (
          <motion.rect x="28" y="39" height="2.4" rx="1.2" fill={glow} animate={mood === "listening" ? { width: [4, 8, 5, 8, 4], x: [30, 28, 29.5, 28, 30] } : { width: 8, x: 28 }} transition={{ duration: 0.9, repeat: mood === "listening" ? Infinity : 0 }} opacity=".8" />
        )}
        {mood === "happy" && <path d="M27 38.5 Q32 42.5 37 38.5" stroke={glow} strokeWidth="2.2" fill="none" strokeLinecap="round" />}
      </svg>
      {hands && (
        <>
          <motion.span className="absolute rounded-[38%]" style={{ width: size * 0.2, height: size * 0.17, left: -size * 0.16, top: size * 0.62, background: "linear-gradient(180deg,#fff,#c3c3cb)" }} animate={{ y: mood === "happy" ? [0, -size * 0.12, 0] : [0, -size * 0.04, 0], rotate: mood === "happy" ? [0, -18, 0] : 0 }} transition={{ duration: mood === "happy" ? 0.7 : 2.6, repeat: Infinity, ease: "easeInOut" }} />
          <motion.span className="absolute rounded-[38%]" style={{ width: size * 0.2, height: size * 0.17, right: -size * 0.16, top: size * 0.62, background: "linear-gradient(180deg,#fff,#c3c3cb)" }} animate={{ y: mood === "thinking" ? [0, -size * 0.1, 0] : [0, -size * 0.04, 0] }} transition={{ duration: mood === "thinking" ? 0.8 : 2.6, delay: 0.3, repeat: Infinity, ease: "easeInOut" }} />
        </>
      )}
    </div>
  );
}

function Eyes({ kind, color, mood }: { kind: "open" | "squint" | "happy"; color: string; mood: Mood }) {
  if (kind === "happy")
    return (
      <g stroke={color} strokeWidth="2.6" fill="none" strokeLinecap="round">
        <path d="M20 31 Q23.5 26.5 27 31" />
        <path d="M37 31 Q40.5 26.5 44 31" />
      </g>
    );
  const h = kind === "squint" ? 3 : 9;
  return (
    <motion.g fill={color} animate={mood === "idle" ? { scaleY: [1, 1, 0.1, 1, 1] } : mood === "thinking" ? { x: [-2, 2, -2] } : { scaleY: 1 }} transition={{ duration: mood === "thinking" ? 1.6 : 4, repeat: Infinity, times: mood === "idle" ? [0, 0.46, 0.5, 0.54, 1] : undefined }} style={{ transformOrigin: "32px 30px" }}>
      <rect x="20" y={30 - h / 2} width="7" height={h} rx="3" />
      <rect x="37" y={30 - h / 2} width="7" height={h} rx="3" />
    </motion.g>
  );
}

/** A live microphone level: bars that move while the bot listens. */
export function Wave({ on, bars = 14, color = "#f5f5f7", className }: { on: boolean; bars?: number; color?: string; className?: string }) {
  return (
    <span className={clsx("flex h-[18px] items-center gap-[3px]", className)} aria-hidden>
      {Array.from({ length: bars }).map((_, i) => (
        <motion.span
          key={i}
          className="w-[3px] rounded-full"
          style={{ background: color }}
          animate={on ? { height: [4, 6 + ((i * 7) % 12), 5, 4 + ((i * 5) % 14), 4] } : { height: 3 }}
          transition={{ duration: 0.9 + (i % 4) * 0.12, repeat: on ? Infinity : 0, ease: "easeInOut", delay: i * 0.04 }}
        />
      ))}
    </span>
  );
}

/* ------------------------------------------------------------------ the scripted demo */

type Step = { said: string; mode: "offline" | "ai"; steps: string[]; reply: string; ask?: string };

// What it can do, from the 0.3.7 and 0.3.9 release notes. "offline" ones work without the internet; "ai" ones
// use your own Gemini or Claude key.
export const BOT_SCRIPT: Step[] = [
  { said: "Open Spotify", mode: "offline", steps: ["Opened Spotify"], reply: "Spotify's open." },
  { said: "Timer for ten minutes", mode: "offline", steps: ["Timer set: 10:00"], reply: "Ten minutes, starting now." },
  { said: "What's 18% of 2450?", mode: "offline", steps: ["18% of 2450 = 441"], reply: "That's 441." },
  { said: "Search Spotify for lo-fi and play it", mode: "ai", steps: ["Opened Spotify", "Searched: lo-fi", "Pressed Play"], reply: "Playing lo-fi." },
  { said: "Tell Sam on WhatsApp I'm running late", mode: "ai", steps: ["Wrote: “Running 10 min late, sorry!”"], reply: "Sent.", ask: "Send this to Sam?" },
  { said: "Volume to 30", mode: "offline", steps: ["Volume 30%"], reply: "Done." },
  { said: "Take a screenshot", mode: "offline", steps: ["Screenshot taken"], reply: "Got it." },
];

type Phase = "listening" | "working" | "asking" | "done";

/** Plays one command: the words arrive as you speak, the steps tick, the answer is spoken. */
export function useBotRun(index: number, playing: boolean, onEnd?: () => void, token: string | number = index) {
  const s = BOT_SCRIPT[index];
  const [typed, setTyped] = useState(0);
  const [phase, setPhase] = useState<Phase>("listening");
  const [done, setDone] = useState(0);
  const end = useRef(onEnd);
  useEffect(() => {
    end.current = onEnd;
  }, [onEnd]);

  // Start over whenever the command changes.
  const [prev, setPrev] = useState(token);
  if (prev !== token) {
    setPrev(token);
    setTyped(0);
    setPhase("listening");
    setDone(0);
  }

  useEffect(() => {
    if (!playing) return;
    let t: number;
    if (phase === "listening") {
      // Words arrive by the clock, so a busy page catches up instead of typing slowly.
      if (typed < s.said.length) {
        const from = Date.now() - typed * 42;
        const id = window.setInterval(() => setTyped(Math.min(s.said.length, Math.floor((Date.now() - from) / 42))), 40);
        return () => window.clearInterval(id);
      }
      t = window.setTimeout(() => setPhase(s.ask ? "asking" : "working"), 450);
    } else if (phase === "asking") {
      t = window.setTimeout(() => setPhase("working"), 1900);
    } else if (phase === "working") {
      if (done < s.steps.length) t = window.setTimeout(() => setDone((n) => n + 1), 650);
      else t = window.setTimeout(() => setPhase("done"), 350);
    } else {
      t = window.setTimeout(() => end.current?.(), 2600);
    }
    return () => window.clearTimeout(t);
  }, [playing, phase, typed >= s.said.length, done, s]); // eslint-disable-line react-hooks/exhaustive-deps

  const mood: Mood = phase === "listening" ? "listening" : phase === "working" ? "thinking" : phase === "asking" ? "asking" : "happy";
  return { s, typed: s.said.slice(0, typed), phase, done, mood, answer: () => setPhase("working") };
}

/** The bot as it appears on the island: a wide card with the face, your words and what it did. */
export function BotCard({ index, playing = true, onEnd, className }: { index: number; playing?: boolean; onEnd?: () => void; className?: string }) {
  const r = useBotRun(index, playing, onEnd);
  return (
    <div className={clsx("flex h-full w-full items-center gap-4 px-5", className)}>
      <BotFace mood={r.mood} size={62} />
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2 text-[11.5px] font-semibold uppercase tracking-[0.1em]" style={{ color: "var(--is-fg3, rgba(255,255,255,.45))" }}>
          {r.phase === "listening" ? (
            <>
              <Mic size={12} className="text-[#ff453a]" /> Listening
            </>
          ) : r.phase === "asking" ? (
            "Asks first"
          ) : r.phase === "working" ? (
            "Working"
          ) : (
            "Done"
          )}
          <span className="ml-auto flex items-center gap-1 normal-case tracking-normal">{r.s.mode === "offline" ? <><WifiOff size={11} /> on this PC</> : <><Cloud size={11} /> with your AI key</>}</span>
        </div>
        <div className="mt-1 truncate text-[16px] font-semibold leading-snug">
          “{r.typed}
          {r.phase === "listening" && <span className="ml-px inline-block h-[15px] w-[2px] translate-y-[2px] bg-current opacity-70" style={{ animation: "blink 1s steps(1) infinite" }} />}”
        </div>
        <div className="mt-1.5 flex h-[22px] items-center gap-2 text-[12.5px]" style={{ color: "var(--is-fg2, rgba(255,255,255,.7))" }}>
          {r.phase === "listening" ? (
            <Wave on bars={22} />
          ) : r.phase === "asking" ? (
            <>
              {r.s.ask}
              <span className="rounded-[8px] bg-white px-2 py-0.5 text-[11px] font-semibold text-black">Yes</span>
              <span className="rounded-[8px] bg-white/10 px-2 py-0.5 text-[11px]">No</span>
            </>
          ) : (
            <span className="truncate">{r.phase === "done" ? `🔊 ${r.s.reply}` : r.s.steps.slice(0, Math.max(1, r.done)).join(" · ")}</span>
          )}
        </div>
      </div>
    </div>
  );
}

/** The big interactive demo: pick something to say, or let it cycle. */
export function BotDemo({ className, bare = false }: { className?: string; bare?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.35 });
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState(false);
  const [run, setRun] = useState(0);
  const playing = inView && !prefersReducedMotion();
  const r = useBotRun(i, playing, () => !picked && setI((x) => (x + 1) % BOT_SCRIPT.length), `${i}-${run}`);

  return (
    <div ref={ref} className={clsx("relative overflow-hidden", bare ? "p-1" : "glass rounded-[30px] p-5 sm:p-7", className)} data-cursor="native">
      <div aria-hidden data-bare={bare} className="absolute inset-0 data-[bare=true]:hidden bg-[radial-gradient(60%_55%_at_30%_20%,rgba(255,255,255,.09),transparent_70%),radial-gradient(50%_60%_at_90%_100%,rgba(255,255,255,.06),transparent_70%)]" />
      <div className="relative grid items-center gap-6 sm:grid-cols-[auto_1fr] sm:gap-8">
        {/* The character, floating */}
        <div className="relative mx-auto grid size-[150px] place-items-center sm:size-[190px]">
          <div aria-hidden className="absolute inset-4 rounded-[40%] bg-[radial-gradient(closest-side,rgba(232,247,255,.22),transparent)] blur-xl" />
          <motion.div animate={{ y: [0, -8, 0] }} transition={{ duration: 3.4, repeat: Infinity, ease: "easeInOut" }}>
            <BotFace mood={r.mood} size={118} className="sm:!size-[148px]" />
          </motion.div>
          <div aria-hidden className="absolute bottom-1 h-3 w-24 rounded-[50%] bg-black/60 blur-md" />
        </div>

        <div className="min-w-0">
          {/* What you said */}
          <div className="flex items-center gap-2 text-[12px] text-ink/45">
            <kbd className="rounded-[8px] border border-white/10 bg-white/[0.05] px-1.5 py-0.5 font-mono text-[11px] text-ink/70">Ctrl Alt Space</kbd>
            <span>or “Hey Notch”</span>
            <span className={clsx("ml-auto flex items-center gap-1 rounded-[10px] px-2 py-0.5", r.s.mode === "offline" ? "bg-white/[0.07] text-ink/70" : "bg-[#e88a63]/15 text-[#f3b08f]")}>
              {r.s.mode === "offline" ? <WifiOff size={12} /> : <Cloud size={12} />}
              {r.s.mode === "offline" ? "Works offline" : "With your Gemini or Claude key"}
            </span>
          </div>
          <div className="mt-3 min-h-[64px] text-[clamp(19px,2.2vw,26px)] font-semibold leading-tight tracking-[-0.02em]">
            “{r.typed}
            {r.phase === "listening" && <span className="ml-0.5 inline-block h-[0.9em] w-[2px] translate-y-[2px] bg-white/70" style={{ animation: "blink 1s steps(1) infinite" }} />}”
          </div>

          {/* What it does */}
          <div className="mt-3 min-h-[84px] space-y-1.5">
            <AnimatePresence mode="popLayout">
              {r.phase === "listening" && (
                <motion.div key="l" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex items-center gap-3 text-[13px] text-ink/55">
                  <Mic size={15} className="text-[#ff453a]" /> <Wave on bars={26} />
                </motion.div>
              )}
              {r.phase === "asking" && (
                <motion.div key="a" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="flex flex-wrap items-center gap-2 rounded-[18px] border border-[#ffd166]/25 bg-[#ffd166]/[0.07] px-3 py-2 text-[13.5px]">
                  <ShieldCheck size={15} className="text-[#ffd166]" /> {r.s.ask}
                  <button onClick={r.answer} className="ml-auto rounded-[12px] bg-white px-3 py-1 text-[12.5px] font-semibold text-black">Yes</button>
                  <button onClick={r.answer} className="rounded-[12px] bg-white/10 px-3 py-1 text-[12.5px]">No</button>
                </motion.div>
              )}
              {(r.phase === "working" || r.phase === "done") &&
                r.s.steps.slice(0, r.done).map((st) => (
                  <motion.div key={st} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} className="flex items-center gap-2 text-[14px] text-ink/80">
                    <span className="grid size-5 place-items-center rounded-[7px] bg-white text-black">
                      <Check size={12} strokeWidth={3} />
                    </span>
                    {st}
                  </motion.div>
                ))}
              {r.phase === "done" && (
                <motion.div key="d" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="inline-flex items-center gap-2 rounded-[14px] bg-white/[0.07] px-3 py-1.5 text-[13.5px] text-ink/80">
                  🔊 {r.s.reply}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Say something */}
          <div className="mt-4 flex flex-wrap gap-1.5">
            {BOT_SCRIPT.map((b, k) => (
              <button
                key={b.said}
                onClick={() => {
                  setPicked(true);
                  setI(k);
                  setRun((n) => n + 1);
                }}
                className={clsx("rounded-[14px] border px-2.5 py-1 text-[12px] transition", k === i ? "border-white/40 bg-white text-black" : "border-white/10 bg-white/[0.04] text-ink/60 hover:bg-white/[0.09] hover:text-ink")}
              >
                {b.said.length > 26 ? `${b.said.slice(0, 24)}…` : b.said}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
