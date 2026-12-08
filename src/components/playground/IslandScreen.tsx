"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, type PanInfo } from "motion/react";
import { FileText, FileUp, X } from "lucide-react";
import { OpenPanel } from "@/components/island/ProductIsland";
import type { PanelTab } from "@/components/island/panels";
import { useClientValue } from "@/lib/useClient";
import { ONYX, THEMES, themeVars, type IslandTheme } from "@/components/island/themes";
import { fmtTime, useNow } from "@/components/island/ui";
import { onPlay } from "@/lib/playBus";
import { ACTS, Bubble, Compact, DOCK, Expanded, type ActId, type Live } from "./acts";

// The laptop's screen: a Windows desktop with the NotchPro island hanging from its top edge (under the camera)
// and the activities as apps on the taskbar. Tap or drag an app onto the island, hover to expand it, click or
// pull it down to open it, scroll on it for volume, drop a real file on the screen. Drawn at a fixed design
// size and scaled by the parent. "mini" is the same 16:10 desktop, drawn smaller for the laptop on phones.

export type ScreenSize = "desktop" | "mini";
export const SCREEN_SIZE: Record<ScreenSize, { w: number; h: number }> = { desktop: { w: 960, h: 600 }, mini: { w: 600, h: 375 } };

// The open island is the wide one on both; on the mini screen it's scaled down to fit.
const PANEL_WH = [900, 318] as const;
const SPRING = { type: "spring", stiffness: 420, damping: 32, mass: 0.85 } as const;
const LONG: ActId[] = ["music", "timer", "call", "download"];
const DEMO: ActId[] = ["music", "bot", "message", "timer", "download", "claude", "charging", "buds", "call"];
const SWATCHES: IslandTheme[] = [ONYX, THEMES[0], THEMES[6], THEMES[3], THEMES[5], THEMES[7], THEMES[11]];

function Rim({ w, h, r, progress, color }: { w: number; h: number; r: number; progress: number; color: string }) {
  const d = `M 1 0 V ${h - r} A ${r - 1} ${r - 1} 0 0 0 ${r} ${h - 1} H ${w - r} A ${r - 1} ${r - 1} 0 0 0 ${w - 1} ${h - r} V 0`;
  return (
    <svg className="pointer-events-none absolute inset-0 z-20" width={w} height={h} viewBox={`0 0 ${w} ${h}`} aria-hidden>
      <path d={d} fill="none" stroke="rgba(255,255,255,.08)" strokeWidth={2} />
      <path d={d} fill="none" stroke={color} strokeWidth={2.5} strokeLinecap="round" pathLength={100} strokeDasharray={`${progress} 100`} style={{ transition: "stroke-dasharray .9s linear", filter: `drop-shadow(0 0 6px ${color})` }} />
    </svg>
  );
}

/** A faint app window on the desktop, so it reads as a real screen. */
function Window({ x, y, w, h, title, lines = 5 }: { x: number; y: number; w: number; h: number; title: string; lines?: number }) {
  return (
    <div className="absolute overflow-hidden rounded-[16px] border border-white/[0.07] bg-[linear-gradient(180deg,rgba(28,28,30,.82),rgba(14,14,16,.82))] shadow-[0_30px_60px_-20px_rgba(0,0,0,.8)]" style={{ left: x, top: y, width: w, height: h }}>
      <div className="flex h-9 items-center gap-2 border-b border-white/[0.06] px-4 text-[12px] text-white/45">
        <FileText size={13} /> {title}
        <span className="ml-auto flex gap-3 text-white/30">
          <span>—</span>
          <span>▢</span>
          <span>✕</span>
        </span>
      </div>
      <div className="space-y-3 p-5">
        {Array.from({ length: lines }).map((_, i) => (
          <div key={i} className="h-[8px] rounded-full bg-white/[0.07]" style={{ width: `${[86, 64, 92, 48, 72, 58, 80][i % 7]}%` }} />
        ))}
      </div>
    </div>
  );
}

export function IslandScreen({ screen = "desktop", entered = true }: { screen?: ScreenSize; entered?: boolean }) {
  const size = SCREEN_SIZE[screen];
  const mini = screen === "mini";
  // Dragging (the island down, an app onto it) is for mice; on touch screens a tap does it and swipes scroll the page.
  const fine = useClientValue(() => window.matchMedia("(pointer: fine)").matches, false);
  const islandRef = useRef<HTMLDivElement>(null);
  const [main, setMain] = useState<ActId>("idle");
  const [extra, setExtra] = useState<ActId | null>(null);
  const [transient, setTransient] = useState<ActId | null>(null);
  const [hover, setHover] = useState(false);
  const [panel, setPanel] = useState(false);
  const [tab, setTab] = useState<PanelTab>("home");
  const [theme, setTheme] = useState<IslandTheme>(ONYX);
  const [dragOver, setDragOver] = useState(false);
  const touched = useRef(0);
  const busyUntil = useRef(0);
  const now = useNow(15000);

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
  const panelScale = Math.min(1, (size.w - 16) / PANEL_WH[0]);
  const [w, h] = panel ? PANEL_WH : expandable ? spec.expanded : spec.compact;
  const pillScale = Math.min(1, (size.w - 24) / w);
  const r = panel ? 40 : Math.min(h / 2, expandable ? 38 : 30);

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

  const play = useCallback((id: ActId, fromUser = true) => {
    if (fromUser) touched.current = Date.now();
    // Let the bot finish what it's saying before the demo moves on.
    busyUntil.current = id === "bot" ? Date.now() + 7600 : 0;
    setPanel(false);
    const A = ACTS[id];
    if (A.transient) {
      window.clearTimeout(transientTimer.current);
      setTransient(id);
      transientTimer.current = window.setTimeout(() => setTransient(null), A.transient);
      return;
    }
    setTransient(null);
    if (id === "download") setDl(0);
    if (id === "call") {
      setCall("ringing");
      setCallSecs(0);
      setMuted(false);
    }
    if (id === "claude") setClaude(null);
    if (id === "timer") setTimerRunning(true);
    if (id === "music") setPlaying(true);
    const prev = mainRef.current;
    if (prev !== id && LONG.includes(prev) && LONG.includes(id)) setExtra(prev);
    else if (extraRef.current === id) setExtra(null);
    setMain(id);
  }, []);

  useEffect(() => {
    const done = (main === "call" && call === "ended") || (main === "download" && dl >= 100) || (main === "claude" && claude !== null);
    if (!done) return;
    const t = window.setTimeout(() => {
      setMain(extra ?? "idle");
      setExtra(null);
    }, 2600);
    return () => window.clearTimeout(t);
  }, [main, call, dl, claude, extra]);

  useEffect(() => {
    if (!entered) return;
    let i = 0;
    const id = window.setInterval(() => {
      if (Date.now() - touched.current < 14000 || Date.now() < busyUntil.current || hover || panel) return;
      play(DEMO[i++ % DEMO.length], false);
    }, 4200);
    return () => window.clearInterval(id);
  }, [play, hover, panel, entered]);

  useEffect(
    () =>
      onPlay((e) => {
        touched.current = Date.now();
        if (e.act) play(e.act);
        if (e.panel) {
          setPanel(true);
          if (e.tab) setTab(e.tab);
        }
        if (e.theme) setTheme(e.theme === "Black" ? ONYX : (THEMES.find((t) => t.name === e.theme) ?? ONYX));
      }),
    [play],
  );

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

  const live: Live = { playing, setPlaying, pos, setPos, timer, timerRunning, setTimerRunning, resetTimer: () => setTimer(1500), dl, call, setCall, callSecs, muted, setMuted, claude, setClaude, volume, file, dismiss: () => setTransient(null) };
  const progress = shown === "timer" ? 100 - (timer / 1500) * 100 : shown === "download" ? dl : 0;
  const room = dragOver ? ACTS.file.room : ACTS[shown].room;

  const onDockDrop = (id: ActId) => (_: unknown, info: PanInfo) => {
    const rect = islandRef.current?.getBoundingClientRect();
    if (!rect) return;
    const sx = info.point.x - window.scrollX;
    const sy = info.point.y - window.scrollY;
    if (sx > rect.left - 40 && sx < rect.right + 40 && sy > rect.top - 20 && sy < rect.bottom + 80) play(id);
  };

  return (
    <div
      className="relative isolate overflow-hidden select-none"
      style={{ width: size.w, height: size.h, ["--room-a" as string]: room[0], ["--room-b" as string]: room[1], transition: "--room-a 1.2s ease, --room-b 1.2s ease" } as React.CSSProperties}
      data-playground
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
      {/* Wallpaper: black glass, lit from the island by whatever it's doing. */}
      <div aria-hidden className="absolute inset-0 -z-10 bg-[#070708]">
        <div className="absolute inset-0" style={{ background: "radial-gradient(60% 45% at 50% 0%, color-mix(in srgb, var(--room-a) 80%, transparent), transparent 72%), radial-gradient(50% 60% at 85% 85%, color-mix(in srgb, var(--room-b) 30%, transparent), transparent 70%), radial-gradient(40% 50% at 10% 75%, rgba(255,255,255,.06), transparent 70%)" }} />
        <div className="absolute inset-0 opacity-[0.06] [background-image:linear-gradient(rgba(255,255,255,.7)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.7)_1px,transparent_1px)] [background-size:64px_64px] [mask-image:radial-gradient(70%_60%_at_50%_10%,#000,transparent)]" />
      </div>

      {/* Desktop windows */}
      <motion.div animate={{ opacity: panel ? 0.25 : 1 }} transition={{ duration: 0.5 }}>
        {mini ? (
          <>
            <Window x={22} y={96} w={250} h={168} title="Launch plan.docx" lines={5} />
            <Window x={330} y={128} w={248} h={150} title="report.pdf" lines={4} />
          </>
        ) : (
          <>
            <Window x={36} y={170} w={360} h={250} title="Launch plan.docx" lines={6} />
            <Window x={560} y={220} w={360} h={230} title="report.pdf" lines={5} />
          </>
        )}
      </motion.div>

      {/* Drop hint */}
      <AnimatePresence>
        {dragOver && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-6 z-20 grid place-items-center rounded-[28px] border-2 border-dashed border-white/30 bg-white/[0.04] text-[22px] font-semibold text-white/80">
            <span className="flex items-center gap-3">
              <FileUp size={26} /> Drop it on the shelf
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* The island */}
      <div className="absolute inset-x-0 top-0 z-30 flex justify-center">
        <motion.div animate={{ scale: panel ? panelScale : pillScale }} transition={SPRING} style={{ transformOrigin: "top center" }} className="flex items-start gap-3">
          <motion.div
            ref={islandRef}
            role="button"
            tabIndex={0}
            aria-label={panel ? "NotchPro island, open" : `NotchPro island: ${spec.label}. Click to open.`}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                setPanel((p) => !p);
              }
            }}
            onPointerEnter={(e) => e.pointerType === "mouse" && setHover(true)}
            onPointerLeave={(e) => e.pointerType === "mouse" && setHover(false)}
            onClick={() => {
              touched.current = Date.now();
              if (!panel) setPanel(true);
            }}
            drag={panel || !fine ? false : "y"}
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
            animate={{ y: entered ? 0 : -90, width: w, height: h, borderBottomLeftRadius: r, borderBottomRightRadius: r, scale: dragOver ? 1.06 : 1 }}
            transition={SPRING}
            className="relative cursor-pointer overflow-hidden outline-none focus-visible:ring-2 focus-visible:ring-white/60"
            style={{
              ...themeVars(theme),
              color: "var(--is-fg)",
              background: `linear-gradient(${theme.angle + 90}deg, ${theme.bg}, ${theme.grad})`,
              boxShadow: `0 30px 90px -20px color-mix(in srgb, var(--room-a) 80%, transparent), 0 24px 60px -20px rgba(0,0,0,.9), inset 0 -1px 0 rgba(255,255,255,.16), inset 0 0 0 1px rgba(255,255,255,.05)`,
              fontFamily: '"Segoe UI Variable Text", "Segoe UI", var(--font-sans)',
            }}
          >
            {shown === "download" && !panel && <div className="absolute inset-y-0 left-0 bg-white/[0.08] transition-[width] duration-200" style={{ width: `${dl}%` }} />}
            {shown === "charging" && !panel && <div className="absolute inset-y-0 w-1/3 bg-[linear-gradient(90deg,transparent,rgba(48,209,88,.35),transparent)]" style={{ animation: "sweep 1.6s ease-in-out infinite" }} />}
            {progress > 0 && !panel && <Rim w={w} h={h} r={r} progress={progress} color={shown === "timer" ? "#ff6b6b" : "#f5f5f7"} />}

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
                  <OpenPanel tab={tab} onTab={setTab} />
                ) : expandable ? (
                  <Expanded id={shown} live={live} />
                ) : (
                  <Compact id={shown} live={live} />
                )}
              </motion.div>
            </AnimatePresence>
          </motion.div>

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
                className="grid h-[48px] place-items-center rounded-b-[24px]"
                style={{ ...themeVars(theme), background: `linear-gradient(${theme.angle + 90}deg, ${theme.bg}, ${theme.grad})`, boxShadow: "0 20px 50px -18px rgba(0,0,0,.9), inset 0 -1px 0 rgba(255,255,255,.16)", color: "var(--is-fg)" }}
              >
                <Bubble id={extra} live={live} />
              </motion.button>
            )}
          </AnimatePresence>
        </motion.div>
      </div>

      <AnimatePresence>
        {panel && (
          <motion.button
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            onClick={() => setPanel(false)}
            className="absolute left-1/2 z-30 flex h-10 -translate-x-1/2 items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 text-[13px] text-white"
            style={{ top: PANEL_WH[1] * panelScale + 14 }}
          >
            <X size={14} /> Close
          </motion.button>
        )}
      </AnimatePresence>

      {/* Taskbar: the activities are its apps; the tray holds theme swatches and the clock. */}
      <div className={`absolute inset-x-0 bottom-0 z-20 flex h-[78px] items-center border-t border-white/[0.07] bg-[rgba(20,20,22,.78)] shadow-[inset_0_1px_0_rgba(255,255,255,.06)] ${mini ? "px-2" : "px-5"}`}>
        <div className={`mx-auto flex items-center ${mini ? "gap-0.5" : "gap-1"}`} role="toolbar" aria-label="Send an activity to the island">
          {DOCK.map((id) => {
            const A = ACTS[id];
            const active = shown === id || extra === id;
            return (
              <motion.button
                key={id}
                drag={fine}
                dragSnapToOrigin
                dragElastic={0.6}
                whileDrag={{ scale: 1.2, zIndex: 50 }}
                whileHover={{ y: -5 }}
                whileTap={{ scale: 0.9 }}
                onDragEnd={onDockDrop(id)}
                onClick={() => play(id)}
                className={`group relative grid shrink-0 place-items-center rounded-[16px] transition-colors hover:bg-white/[0.08] size-[54px]`}
                aria-pressed={active}
                aria-label={A.label}
              >
                <span
                  className="grid size-[38px] place-items-center rounded-[12px] transition-all duration-300"
                  style={{ background: active ? "#f5f5f7" : "linear-gradient(180deg, rgba(255,255,255,.14), rgba(255,255,255,.04))", color: active ? "#0a0a0b" : A.color, boxShadow: active ? "0 10px 26px -8px rgba(255,255,255,.55)" : "inset 0 1px 0 rgba(255,255,255,.14)" }}
                >
                  <A.Icon size={19} />
                </span>
                <span className={`absolute bottom-[3px] h-[3px] rounded-full transition-all ${active ? "w-4 bg-white" : "w-0 bg-white/0"}`} />
                <span className="pointer-events-none absolute -top-9 whitespace-nowrap rounded-[10px] bg-[#1c1c1e] px-2.5 py-1 text-[12px] text-white opacity-0 shadow-lg transition-opacity group-hover:opacity-100">{A.label}</span>
              </motion.button>
            );
          })}
        </div>
        {!mini && (
          <div className="absolute right-5 flex items-center gap-4">
            <div className="flex items-center gap-1" role="radiogroup" aria-label="Island theme">
              {SWATCHES.map((t) => (
                <button
                  key={t.name}
                  role="radio"
                  aria-checked={theme.name === t.name}
                  aria-label={`Theme: ${t.name}`}
                  title={t.name}
                  onClick={() => setTheme(t)}
                  className="h-5 w-7 rounded-[7px] transition-transform hover:-translate-y-0.5"
                  style={{ background: `linear-gradient(${t.angle + 90}deg, ${t.bg}, ${t.grad})`, boxShadow: theme.name === t.name ? "0 0 0 2px #fff" : "inset 0 0 0 1px rgba(255,255,255,.2)" }}
                />
              ))}
            </div>
            <div className="text-right text-[12px] leading-tight text-white/80">
              <div className="tabular-nums">{fmtTime(now)}</div>
              <div className="text-white/45">NotchPro</div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
