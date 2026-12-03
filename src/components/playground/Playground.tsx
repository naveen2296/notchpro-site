"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, type PanInfo } from "motion/react";
import { ArrowDown, ArrowUpRight, Command, FileUp, Hand, MousePointer2, MousePointerClick, X } from "lucide-react";
import { IslandHeader } from "@/components/island/ProductIsland";
import { PanelBody, type PanelTab } from "@/components/island/panels";
import { THEMES, themeVars, type IslandTheme } from "@/components/island/themes";
import { SITE } from "@/lib/site";
import { onPlay } from "@/lib/playBus";
import { openPalette } from "@/components/palette/SitePalette";
import { INTRO_DONE, introFinished } from "@/components/fx/Intro";
import { ACTS, Bubble, Compact, DOCK, Expanded, type ActId, type Live } from "./acts";

// The home page's hero: a NotchPro island hanging from the top edge of your browser, as it hangs from the
// top of your screen. Tap or drag an activity onto it, hover to expand it, click (or pull it down) to open
// it, scroll on it for volume, drop a file on it. Two activities at once split into a second bubble, a
// progress line runs round its rim, and the room takes the colour of what's playing.

const PANEL: [number, number] = [900, 318];
const SPRING = { type: "spring", stiffness: 420, damping: 32, mass: 0.85 } as const;
const LONG: ActId[] = ["music", "timer", "call", "download"];
const DEMO: ActId[] = ["music", "message", "timer", "download", "claude", "charging", "buds", "call"];

/** Two scales: the pill and its hover form fit phones at a readable size; the open panel fits the width. */
function useScales() {
  const [s, setS] = useState({ pill: 1, panel: 1 });
  useEffect(() => {
    const f = () => {
      const w = document.documentElement.clientWidth - 24;
      setS({ pill: Math.min(1.12, w / 580), panel: Math.min(1.12, w / 920) });
    };
    f();
    window.addEventListener("resize", f);
    return () => window.removeEventListener("resize", f);
  }, []);
  return s;
}

/** A line that runs round the island's rim (it hangs from the top edge, so the path is open at the top). */
function Rim({ w, h, r, progress, color }: { w: number; h: number; r: number; progress: number; color: string }) {
  const d = `M 1 0 V ${h - r} A ${r - 1} ${r - 1} 0 0 0 ${r} ${h - 1} H ${w - r} A ${r - 1} ${r - 1} 0 0 0 ${w - 1} ${h - r} V 0`;
  return (
    <svg className="pointer-events-none absolute inset-0 z-20" width={w} height={h} viewBox={`0 0 ${w} ${h}`} aria-hidden>
      <path d={d} fill="none" stroke="rgba(255,255,255,.08)" strokeWidth={2} />
      <path d={d} fill="none" stroke={color} strokeWidth={2.5} strokeLinecap="round" pathLength={100} strokeDasharray={`${progress} 100`} style={{ transition: "stroke-dasharray .9s linear", filter: `drop-shadow(0 0 6px ${color})` }} />
    </svg>
  );
}

export function Playground() {
  const scales = useScales();
  const islandRef = useRef<HTMLDivElement>(null);
  const [main, setMain] = useState<ActId>("idle");
  const [extra, setExtra] = useState<ActId | null>(null);
  const [transient, setTransient] = useState<ActId | null>(null);
  const [hover, setHover] = useState(false);
  const [panel, setPanel] = useState(false);
  const [tab, setTab] = useState<PanelTab>("home");
  const [theme, setTheme] = useState<IslandTheme>(THEMES[1]);
  const [dragOver, setDragOver] = useState(false);
  const [entered, setEntered] = useState(false);
  const touched = useRef(0);

  // Live values every form reads.
  const [playing, setPlaying] = useState(true);
  const [pos, setPos] = useState(32);
  const [timer, setTimer] = useState(25 * 60);
  const [timerRunning, setTimerRunning] = useState(true);
  const [dl, setDl] = useState(0);
  const [call, setCall] = useState<Live["call"]>("ringing");
  const [callSecs, setCallSecs] = useState(0);
  const [muted, setMuted] = useState(false);
  const [claude, setClaude] = useState<Live["claude"]>(null);
  const [volume, setVolume] = useState(48);
  const [file, setFile] = useState<Live["file"]>(null);
  const transientTimer = useRef<number | undefined>(undefined);
  const mainRef = useRef<ActId>("idle");
  const extraRef = useRef<ActId | null>(null);
  useEffect(() => {
    mainRef.current = main;
    extraRef.current = extra;
  }, [main, extra]);

  const shown: ActId = transient ?? main;
  const spec = ACTS[shown];
  const expandable = hover && !panel && spec.expanded[1] > spec.compact[1];
  const [w, h] = panel ? PANEL : expandable ? spec.expanded : spec.compact;
  const r = panel ? 40 : Math.min(h / 2, expandable ? 38 : 30);

  // Ticking values.
  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => setPos((p) => (p >= 99 ? 0 : p + 0.5)), 500);
    return () => window.clearInterval(id);
  }, [playing]);
  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => setTimer((s) => (s <= 0 ? 1500 : s - 1)), 1000);
    return () => window.clearInterval(id);
  }, [timerRunning]);
  useEffect(() => {
    if (main !== "download" && extra !== "download") return;
    const id = window.setInterval(() => setDl((d) => Math.min(100, d + 2.2)), 120);
    return () => window.clearInterval(id);
  }, [main, extra]);
  useEffect(() => {
    if (call !== "on") return;
    const id = window.setInterval(() => setCallSecs((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [call]);

  const play = useCallback(
    (id: ActId, fromUser = true) => {
      if (fromUser) touched.current = Date.now();
      setPanel(false);
      const A = ACTS[id];
      if (A.transient) {
        window.clearTimeout(transientTimer.current);
        setTransient(id);
        transientTimer.current = window.setTimeout(() => setTransient(null), A.transient);
        return;
      }
      setTransient(null);
      // Restart the activity's own story.
      if (id === "download") setDl(0);
      if (id === "call") {
        setCall("ringing");
        setCallSecs(0);
        setMuted(false);
      }
      if (id === "claude") setClaude(null);
      if (id === "timer") setTimerRunning(true);
      if (id === "music") setPlaying(true);
      // Two long-running activities at once: the older one moves into its own bubble.
      const prev = mainRef.current;
      if (prev !== id && LONG.includes(prev) && LONG.includes(id)) setExtra(prev);
      else if (extraRef.current === id) setExtra(null);
      setMain(id);
    },
    [],
  );

  // A finished call or download, or an answered agent, goes back to rest after a moment.
  useEffect(() => {
    const done = (main === "call" && call === "ended") || (main === "download" && dl >= 100) || (main === "claude" && claude !== null);
    if (!done) return;
    const t = window.setTimeout(() => {
      setMain(extra ?? "idle");
      setExtra(null);
    }, 2600);
    return () => window.clearTimeout(t);
  }, [main, call, dl, claude, extra]);

  // When nobody is playing with it, the island tells its own story.
  useEffect(() => {
    let i = 0;
    const id = window.setInterval(() => {
      if (Date.now() - touched.current < 14000 || hover || panel) return;
      play(DEMO[i++ % DEMO.length], false);
    }, 4200);
    return () => window.clearInterval(id);
  }, [play, hover, panel]);

  // The page's command palette can drive the island too.
  useEffect(
    () =>
      onPlay((e) => {
        touched.current = Date.now();
        if (e.act) play(e.act);
        if (e.panel) {
          setPanel(true);
          if (e.tab) setTab(e.tab);
        }
        if (e.theme) setTheme(THEMES.find((t) => t.name === e.theme) ?? THEMES[1]);
      }),
    [play],
  );

  // Entrance after the intro: the island drops out of the top edge.
  useEffect(() => {
    const go = () => setEntered(true);
    if (introFinished()) go();
    else window.addEventListener(INTRO_DONE, go, { once: true });
    return () => window.removeEventListener(INTRO_DONE, go);
  }, []);

  // Close the open panel on Escape or a click anywhere else.
  useEffect(() => {
    if (!panel) return;
    const key = (e: KeyboardEvent) => e.key === "Escape" && setPanel(false);
    const down = (e: PointerEvent) => islandRef.current && !islandRef.current.contains(e.target as Node) && setPanel(false);
    window.addEventListener("keydown", key);
    window.addEventListener("pointerdown", down);
    return () => {
      window.removeEventListener("keydown", key);
      window.removeEventListener("pointerdown", down);
    };
  }, [panel]);

  // Scroll on the island for volume, as in the app (only after the pointer has settled on it).
  useEffect(() => {
    const el = islandRef.current;
    if (!el) return;
    let since = 0;
    const enter = () => (since = Date.now());
    const wheel = (e: WheelEvent) => {
      if (panel || Date.now() - since < 250) return;
      e.preventDefault();
      touched.current = Date.now();
      setVolume((v) => Math.max(0, Math.min(100, Math.round(v - Math.sign(e.deltaY) * 4))));
      window.clearTimeout(transientTimer.current);
      setTransient("volume");
      transientTimer.current = window.setTimeout(() => setTransient(null), ACTS.volume.transient);
    };
    el.addEventListener("pointerenter", enter);
    el.addEventListener("wheel", wheel, { passive: false });
    return () => {
      el.removeEventListener("pointerenter", enter);
      el.removeEventListener("wheel", wheel);
    };
  }, [panel]);

  const live: Live = {
    playing,
    setPlaying,
    pos,
    setPos,
    timer,
    timerRunning,
    setTimerRunning,
    resetTimer: () => setTimer(1500),
    dl,
    call,
    setCall,
    callSecs,
    muted,
    setMuted,
    claude,
    setClaude,
    volume,
    file,
    dismiss: () => setTransient(null),
  };

  const progress = shown === "timer" ? 100 - (timer / 1500) * 100 : shown === "download" ? dl : 0;
  const room = dragOver ? ACTS.file.room : panel ? [theme.accent, ACTS.idle.room[1]] : ACTS[shown].room;

  const onDockDrop = (id: ActId) => (_: unknown, info: PanInfo) => {
    const rect = islandRef.current?.getBoundingClientRect();
    if (!rect) return;
    const { x, y } = info.point;
    const sx = x - window.scrollX;
    const sy = y - window.scrollY;
    if (sx > rect.left - 40 && sx < rect.right + 40 && sy > rect.top - 20 && sy < rect.bottom + 60) play(id);
  };

  return (
    <section
      data-hero-notch
      data-island="NotchPro"
      data-tone="brand"
      className="relative isolate flex min-h-[100svh] flex-col overflow-hidden"
      style={{ ["--room-a" as string]: room[0], ["--room-b" as string]: room[1], transition: "--room-a 1.2s ease, --room-b 1.2s ease" } as React.CSSProperties}
      onDragOver={(e) => {
        if (!e.dataTransfer.types.includes("Files")) return;
        e.preventDefault();
        setDragOver(true);
      }}
      onDragLeave={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node)) setDragOver(false);
      }}
      onDrop={(e) => {
        e.preventDefault();
        setDragOver(false);
        // Only the name and size are read; the file never leaves your computer.
        const f = e.dataTransfer.files?.[0];
        if (!f) return;
        const kb = f.size / 1024;
        setFile({ name: f.name, size: kb > 1024 ? `${(kb / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(kb))} KB` });
        play("file");
      }}
    >
      {/* The room: lit by whatever the island is doing. */}
      <div aria-hidden className="absolute inset-0 -z-10 [mask-image:linear-gradient(#000_70%,transparent)]">
        <div className="absolute inset-0" style={{ background: "radial-gradient(70% 55% at 50% -5%, color-mix(in srgb, var(--room-a) 75%, transparent), transparent 70%), radial-gradient(45% 45% at 85% 30%, color-mix(in srgb, var(--room-b) 45%, transparent), transparent 70%), radial-gradient(45% 45% at 12% 40%, color-mix(in srgb, var(--room-a) 35%, transparent), transparent 70%)" }} />
        <div className="absolute inset-0 opacity-[0.08] [background-image:linear-gradient(rgba(255,255,255,.6)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.6)_1px,transparent_1px)] [background-size:80px_80px] [mask-image:radial-gradient(60%_55%_at_50%_10%,#000,transparent)]" />
      </div>

      {/* The island, hanging from the top edge. It floats over the page, so growing never pushes anything. */}
      <div className="absolute inset-x-0 top-0 z-30 flex justify-center">
        <motion.div animate={{ scale: panel ? scales.panel : scales.pill }} transition={SPRING} style={{ transformOrigin: "top center" }} className="flex items-start gap-3">
          <motion.div
            ref={islandRef}
            role="button"
            tabIndex={0}
            aria-label={panel ? "NotchPro island, open" : `NotchPro island: ${spec.label}. Click to open.`}
            data-cursor="native"
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                setPanel((p) => !p);
              }
            }}
            onPointerEnter={(e) => e.pointerType === "mouse" && setHover(true)}
            onPointerLeave={(e) => {
              if (e.pointerType !== "mouse") return;
              setHover(false);
            }}
            onClick={() => {
              touched.current = Date.now();
              if (!panel) setPanel(true);
            }}
            drag={panel ? false : "y"}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 0.45 }}
            dragSnapToOrigin
            onDragEnd={(_, info) => {
              if (info.offset.y > 46) {
                touched.current = Date.now();
                setPanel(true);
              }
            }}
            initial={{ y: -90 }}
            animate={{
              y: entered ? 0 : -90,
              width: w,
              height: h,
              borderBottomLeftRadius: r,
              borderBottomRightRadius: r,
              scale: dragOver ? 1.06 : 1,
            }}
            transition={SPRING}
            className="relative cursor-pointer touch-pan-x overflow-hidden outline-none focus-visible:ring-2 focus-visible:ring-cyan"
            style={{
              ...themeVars(theme),
              color: "var(--is-fg)",
              background: `linear-gradient(${theme.angle + 90}deg, color-mix(in srgb, ${theme.bg} 82%, transparent), color-mix(in srgb, ${theme.grad} 76%, transparent))`,
              backdropFilter: "blur(24px) saturate(180%)",
              WebkitBackdropFilter: "blur(24px) saturate(180%)",
              boxShadow: `0 30px 90px -20px color-mix(in srgb, var(--room-a) 70%, transparent), 0 24px 60px -20px rgba(0,0,0,.8), inset 0 -1px 0 rgba(255,255,255,.14), inset 0 0 0 1px rgba(255,255,255,.05)`,
              fontFamily: '"Segoe UI Variable Text", "Segoe UI", var(--font-sans)',
            }}
          >
            {/* Download fills the island from the left; charging sweeps a light across. */}
            {shown === "download" && !panel && (
              <div className="absolute inset-y-0 left-0 bg-[#4cc2ff]/15 transition-[width] duration-200" style={{ width: `${dl}%` }} />
            )}
            {shown === "charging" && !panel && (
              <div className="absolute inset-y-0 w-1/3 bg-[linear-gradient(90deg,transparent,rgba(48,209,88,.35),transparent)]" style={{ animation: "sweep 1.6s ease-in-out infinite" }} />
            )}
            {progress > 0 && !panel && <Rim w={w} h={h} r={r} progress={progress} color={ACTS[shown].color} />}

            <AnimatePresence mode="popLayout" initial={false}>
              <motion.div
                key={panel ? "panel" : `${shown}-${expandable ? "x" : "c"}`}
                className="absolute left-1/2 top-0 -translate-x-1/2"
                style={{ width: w, height: h }}
                initial={{ opacity: 0, scale: 0.94, filter: "blur(8px)" }}
                animate={{ opacity: 1, scale: 1, filter: "blur(0px)", transition: { delay: 0.08, duration: 0.35, ease: [0.16, 1, 0.3, 1] } }}
                exit={{ opacity: 0, scale: 0.97, filter: "blur(6px)", transition: { duration: 0.14 } }}
              >
                {panel ? (
                  <div className="flex h-full flex-col">
                    <IslandHeader tab={tab} onTab={setTab} />
                    <div className="min-h-0 flex-1 px-4 pb-4">
                      <PanelBody tab={tab} />
                    </div>
                  </div>
                ) : expandable ? (
                  <Expanded id={shown} live={live} />
                ) : (
                  <Compact id={shown} live={live} />
                )}
              </motion.div>
            </AnimatePresence>
          </motion.div>

          {/* The second bubble, when two things run at once. */}
          <AnimatePresence>
            {extra && !panel && (
              <motion.button
                key={extra}
                onClick={() => play(extra)}
                aria-label={`Switch to ${ACTS[extra].label}`}
                initial={{ x: -60, width: 20, opacity: 0 }}
                animate={{ x: 0, width: 92, opacity: 1, y: entered ? 0 : -90 }}
                exit={{ x: -60, width: 20, opacity: 0 }}
                transition={SPRING}
                className="grid h-[48px] place-items-center rounded-b-[24px] text-white"
                style={{ ...themeVars(theme), background: `color-mix(in srgb, ${theme.bg} 85%, transparent)`, backdropFilter: "blur(24px)", boxShadow: "0 20px 50px -18px rgba(0,0,0,.8), inset 0 -1px 0 rgba(255,255,255,.14)", color: "var(--is-fg)" }}
              >
                <Bubble id={extra} live={live} />
              </motion.button>
            )}
          </AnimatePresence>
        </motion.div>
      </div>

      {/* Close button under the open panel (touch screens have no hover to leave). */}
      <AnimatePresence>
        {panel && (
          <motion.button
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            onClick={() => setPanel(false)}
            className="glass frost absolute left-1/2 z-30 flex h-10 -translate-x-1/2 items-center gap-2 rounded-full px-4 text-[13px]"
            style={{ top: PANEL[1] * scales.panel + 16 }}
          >
            <X size={14} /> Close
          </motion.button>
        )}
      </AnimatePresence>

      {/* Below the island: very few words, the dock, and the way out. Dims while the island is open. */}
      <motion.div
        animate={{ opacity: panel ? 0.12 : 1, scale: panel ? 0.97 : 1 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className="container-x relative z-10 flex flex-1 flex-col items-center justify-center pb-16 pt-[clamp(110px,17vh,170px)] text-center"
        style={{ pointerEvents: panel ? "none" : undefined }}
      >
        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={entered ? { opacity: 1, y: 0 } : undefined}
          transition={{ duration: 1.1, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
          className="display-xl max-w-[12ch]"
        >
          The top of your screen, <span className="accent-grad font-serif font-normal italic tracking-[-0.02em]">finally useful.</span>
        </motion.h1>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={entered ? { opacity: 1, y: 0 } : undefined}
          transition={{ duration: 1, delay: 0.35, ease: [0.16, 1, 0.3, 1] }}
          className="mt-9 flex w-full min-w-0 flex-col items-center gap-4"
        >
          {/* The dock: tap an activity, or drag it up onto the island. */}
          <div className="glass frost flex max-w-full items-center gap-1 overflow-x-auto rounded-[28px] p-2 [scrollbar-width:none]" role="toolbar" aria-label="Send an activity to the island">
            {DOCK.map((id) => {
              const A = ACTS[id];
              const active = shown === id || extra === id;
              return (
                <motion.button
                  key={id}
                  drag
                  dragSnapToOrigin
                  dragElastic={0.6}
                  whileDrag={{ scale: 1.15, zIndex: 50 }}
                  whileHover={{ y: -4 }}
                  whileTap={{ scale: 0.92 }}
                  onDragEnd={onDockDrop(id)}
                  onClick={() => play(id)}
                  className="group relative flex w-[64px] shrink-0 flex-col items-center gap-1.5 rounded-[20px] py-2 sm:w-[74px]"
                  aria-pressed={active}
                >
                  <span
                    className="grid size-11 place-items-center rounded-[32%] transition-all duration-300"
                    style={{
                      background: active ? A.color : `color-mix(in srgb, ${A.color} 16%, rgba(255,255,255,.04))`,
                      color: active ? "#07081a" : A.color,
                      boxShadow: active ? `0 10px 30px -8px ${A.color}` : "inset 0 1px 0 rgba(255,255,255,.1)",
                    }}
                  >
                    <A.Icon size={20} />
                  </span>
                  <span className={`text-[11.5px] transition-colors ${active ? "text-ink" : "text-ink/55 group-hover:text-ink/85"}`}>{A.label}</span>
                </motion.button>
              );
            })}
          </div>

          {/* How to play, as icons. */}
          <div className="flex flex-wrap items-center justify-center gap-2 text-[12.5px] text-ink/55">
            {[
              { I: MousePointer2, t: "Hover to expand", fine: true },
              { I: MousePointerClick, t: "Click to open" },
              { I: ArrowDown, t: "Pull it down" },
              { I: Hand, t: "Drag an activity up" },
              { I: FileUp, t: "Drop a file on it", fine: true },
            ].map(({ I, t, fine }) => (
              <span key={t} className={`${fine ? "hidden [@media(hover:hover)]:flex" : "flex"} items-center gap-1.5 rounded-full bg-white/[0.05] px-3 py-1.5 shadow-[inset_0_1px_0_rgba(255,255,255,.06)]`}>
                <I size={13} /> {t}
              </span>
            ))}
          </div>

          {/* Theme for the island. */}
          <div className="flex items-center gap-1.5" role="radiogroup" aria-label="Island theme">
            {[THEMES[1], THEMES[0], THEMES[2], THEMES[3], THEMES[5], THEMES[7], THEMES[8], THEMES[10]].map((t) => (
              <button
                key={t.name}
                role="radio"
                aria-checked={theme.name === t.name}
                aria-label={t.name}
                title={t.name}
                onClick={() => setTheme(t)}
                className="h-6 w-9 rounded-[9px] transition-transform hover:-translate-y-0.5"
                style={{ background: `linear-gradient(${t.angle + 90}deg, ${t.bg}, ${t.grad})`, boxShadow: theme.name === t.name ? `0 0 0 2px #fff, 0 0 16px ${t.accent}` : "inset 0 0 0 1px rgba(255,255,255,.18)" }}
              />
            ))}
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
            <a href={SITE.storeUrl} className="btn btn-primary group">
              <svg aria-hidden viewBox="0 0 23 23" className="relative size-[18px]">
                <path fill="#f25022" d="M1 1h10v10H1z" />
                <path fill="#7fba00" d="M12 1h10v10H12z" />
                <path fill="#00a4ef" d="M1 12h10v10H1z" />
                <path fill="#ffb900" d="M12 12h10v10H12z" />
              </svg>
              Get it from the Microsoft Store
              <ArrowUpRight size={17} className="transition-transform duration-500 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </a>
            <button onClick={() => openPalette()} className="btn btn-glass glass frost gap-2">
              <Command size={16} /> Try the palette
              <kbd className="rounded-full bg-white/10 px-2 py-0.5 font-mono text-[11px] text-ink/70">Ctrl ⇧ Space</kbd>
            </button>
          </div>
        </motion.div>
      </motion.div>
    </section>
  );
}
