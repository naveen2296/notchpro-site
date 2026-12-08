"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  BellOff,
  Bluetooth,
  CalendarDays,
  Check,
  CornerDownLeft,
  Mail,
  MessageCircle,
  Users,
  Clipboard as ClipboardIcon,
  CloudSun,
  Columns2,
  Combine,
  Crop,
  FileArchive,
  FileText,
  Focus,
  Headphones,
  Image as ImageIcon,
  Keyboard,
  Languages,
  LayoutGrid,
  Link2,
  Lock,
  Mic,
  MicOff,
  Minimize2,
  Moon,
  Mouse,
  Palette,
  Pause,
  PenLine,
  Pin,
  Play,
  Presentation,
  RefreshCw,
  Repeat,
  ScanText,
  Scissors,
  Search,
  Shield,
  Shuffle,
  SkipBack,
  SkipForward,
  Sparkles,
  Stamp,
  Sun,
  Upload,
  Volume2,
  VolumeX,
  Wifi,
  BatteryCharging,
  Zap,
} from "lucide-react";
import { Bar, Card, CoverArt, Slider, Spectrum, fmtDate, fmtTime, useNow } from "./ui";
import { BOT_SCRIPT, BotFace, Wave } from "./AgentBot";

// The island's tabs, as the app draws them. Each tab is one layout that fits two sizes: the wide island on a
// desktop (900 × 318, everything side by side) and a narrow one on phones, where the cards stack and the tab
// scrolls inside the island. The switch is a container query (@2xl), so it follows the island's width, not
// the window's.

export type PanelTab = "home" | "music" | "alerts" | "controls" | "clipboard" | "pdf" | "meetings" | "bot" | "timer" | "desktops";

const muted = { color: "var(--is-fg2)" } as const;
const faint = { color: "var(--is-fg3)" } as const;
const card2 = { background: "var(--is-card2)" } as const;

const stop = (e: React.SyntheticEvent) => e.stopPropagation();

const Label = ({ children }: { children: React.ReactNode }) => (
  <div className="text-[10.5px] font-semibold uppercase tracking-[0.1em]" style={faint}>
    {children}
  </div>
);

const IconBtn = ({ children, active, onClick, label, size = "size-8" }: { children: React.ReactNode; active?: boolean; onClick?: () => void; label: string; size?: string }) => (
  <button
    aria-label={label}
    onClick={(e) => {
      e.stopPropagation();
      onClick?.();
    }}
    className={`grid ${size} shrink-0 place-items-center rounded-[32%] transition hover:brightness-125 active:scale-95`}
    style={active ? { background: "var(--is-accent)", color: "var(--is-on-accent, #fff)" } : card2}
  >
    {children}
  </button>
);

const t = (s: number) => `${Math.floor(s / 60)}:${String(Math.round(s) % 60).padStart(2, "0")}`;

/* ------------------------------------------------------------------ The demo songs (our own) */

export const TRACKS = [
  { title: "Neon Avenue", artist: "Night Shift", len: 224, art: 0, lyrics: ["City lights are humming low", "every signal turning gold", "we were racing with the dawn", "holding on, holding on", "top of the screen, top of the world", "say the word and I'll be there"] },
  { title: "Glass Hours", artist: "Night Shift", len: 198, art: 1, lyrics: ["Coffee cold beside the keys", "windows open to the breeze", "every minute made of glass", "let it pass, let it pass", "hold the light before it's gone", "we keep moving on"] },
  { title: "Low Orbit", artist: "Paper Moons", len: 241, art: 2, lyrics: ["Quiet engines, silver skies", "count the stars behind your eyes", "falling slowly, never down", "low orbit round this town", "radio in the afterglow", "nowhere else to go"] },
] as const;

type Track = { title: string; artist: string; len: number; art: number; lyrics: readonly string[] };

// Your own listening history, as the Music tab shows it when nothing plays (0.3.7). Demo songs, our own names.
const HISTORY: (Track & { plays: number })[] = [
  { ...TRACKS[0], plays: 41 },
  { title: "Tidal Lines", artist: "Mira Vale", len: 207, art: 3, lyrics: TRACKS[1].lyrics, plays: 12 },
  { ...TRACKS[1], plays: 27 },
  { title: "Amber Room", artist: "Kilo Echo", len: 189, art: 9, lyrics: TRACKS[2].lyrics, plays: 33 },
  { ...TRACKS[2], plays: 8 },
  { title: "Halftone", artist: "Mira Vale", len: 233, art: 4, lyrics: TRACKS[0].lyrics, plays: 19 },
  { title: "Northbound", artist: "Paper Moons", len: 215, art: 5, lyrics: TRACKS[1].lyrics, plays: 5 },
  { title: "Quiet Engines", artist: "Kilo Echo", len: 251, art: 7, lyrics: TRACKS[2].lyrics, plays: 23 },
  { title: "Static Bloom", artist: "Night Shift", len: 196, art: 8, lyrics: TRACKS[0].lyrics, plays: 15 },
  { title: "Glasswing", artist: "Juniper Lane", len: 222, art: 6, lyrics: TRACKS[1].lyrics, plays: 9 },
  { title: "Afterglow Drive", artist: "Night Shift", len: 238, art: 1, lyrics: TRACKS[0].lyrics, plays: 30 },
  { title: "Slow Satellites", artist: "Paper Moons", len: 264, art: 5, lyrics: TRACKS[2].lyrics, plays: 4 },
  { title: "Cinder and Sea", artist: "Mira Vale", len: 201, art: 9, lyrics: TRACKS[1].lyrics, plays: 11 },
  { title: "Morning Static", artist: "Kilo Echo", len: 187, art: 3, lyrics: TRACKS[0].lyrics, plays: 17 },
];

/** One playing song: position ticks while playing, next and previous change the song. */
function usePlayer(startPos = 38) {
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<Track | null>(null);
  const [playing, setPlaying] = useState(true);
  const [pos, setPos] = useState(startPos);
  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => setPos((p) => (p >= 99.5 ? 0 : p + 0.5)), 1000);
    return () => window.clearInterval(id);
  }, [playing]);
  const track: Track = picked ?? TRACKS[i];
  return {
    track,
    playing,
    setPlaying,
    pos,
    setPos,
    play: (t: Track) => {
      setPicked(t);
      setPos(0);
      setPlaying(true);
    },
    next: () => {
      setPicked(null);
      setI((x) => (x + 1) % TRACKS.length);
      setPos(0);
      setPlaying(true);
    },
    prev: () => {
      if (pos > 8) return setPos(0);
      setPicked(null);
      setI((x) => (x + TRACKS.length - 1) % TRACKS.length);
      setPos(0);
    },
  };
}

/* ------------------------------------------------------------------ Home */

function HomePanel() {
  const now = useNow();
  const [vol, setVol] = useState(64);
  const [bri, setBri] = useState(72);
  const p = usePlayer(38);
  const devices = [
    { I: Headphones, n: "Buds Pro", b: 82 },
    { I: Keyboard, n: "Keys", b: 100 },
    { I: Mouse, n: "Travel mouse", b: 41 },
  ];
  return (
    <div className="grid grid-cols-2 gap-2 @2xl:h-full @2xl:grid-cols-[1.05fr_1.55fr_1.3fr_1.15fr] @2xl:gap-2.5">
      <Card className="flex flex-col justify-center p-4 @2xl:px-5">
        <div className="text-[30px] font-semibold leading-none tracking-tight tabular-nums @2xl:text-[40px]">{fmtTime(now)}</div>
        <div className="mt-2 truncate text-[12px] @2xl:text-[13px]" style={muted}>
          {fmtDate(now)}
        </div>
        <div className="mt-3 flex items-center gap-2.5 @2xl:mt-4 @2xl:gap-3">
          <CloudSun size={24} className="shrink-0 text-[#ffd166]" />
          <div className="min-w-0 leading-tight">
            <div className="text-[13.5px] font-semibold">18° Clear</div>
            <div className="truncate text-[11px]" style={muted}>
              H 21° L 12° · Lisbon
            </div>
          </div>
        </div>
      </Card>

      <Card className="col-span-2 flex items-center gap-4 p-3.5 @2xl:col-span-1 @2xl:p-4">
        <CoverArt size={96} variant={p.track.art} />
        <div className="min-w-0 flex-1">
          <div className="truncate text-[15.5px] font-semibold">{p.track.title}</div>
          <div className="truncate text-[12.5px]" style={muted}>
            {p.track.artist}
          </div>
          <div className="mt-1 flex items-center gap-2 text-[11px]" style={faint}>
            Media Player <Spectrum playing={p.playing} bars={6} className="h-[10px]" />
          </div>
          <Bar value={p.pos} className="mt-3" />
          <div className="mt-3 flex items-center gap-1.5">
            <IconBtn label="Previous" onClick={p.prev}>
              <SkipBack size={14} />
            </IconBtn>
            <IconBtn label={p.playing ? "Pause" : "Play"} active onClick={() => p.setPlaying(!p.playing)}>
              {p.playing ? <Pause size={14} /> : <Play size={14} />}
            </IconBtn>
            <IconBtn label="Next" onClick={p.next}>
              <SkipForward size={14} />
            </IconBtn>
          </div>
        </div>
      </Card>

      <Card className="row-start-1 col-start-2 flex flex-col justify-center gap-3.5 p-4 @2xl:col-start-auto @2xl:row-start-auto @2xl:gap-4 @2xl:px-4">
        <div className="flex items-center gap-2.5">
          <Volume2 size={15} className="shrink-0" />
          <Slider value={vol} onChange={setVol} className="flex-1" />
          <span className="w-6 text-right text-[11.5px] tabular-nums" style={muted}>
            {vol}
          </span>
        </div>
        <div className="flex items-center gap-2.5">
          <Sun size={15} className="shrink-0" />
          <Slider value={bri} onChange={setBri} className="flex-1" />
          <span className="w-6 text-right text-[11.5px] tabular-nums" style={muted}>
            {bri}
          </span>
        </div>
        <div className="flex items-center justify-between rounded-[14px] px-3 py-2 text-[12px]" style={card2}>
          <span className="flex min-w-0 items-center gap-2 truncate">
            <Headphones size={14} className="shrink-0" /> Buds Pro
          </span>
          <span style={faint}>▾</span>
        </div>
        <div className="hidden justify-between @2xl:flex" style={muted}>
          {[Zap, MicOff, Shield, Crop, Palette, Search].map((I, i) => (
            <I key={i} size={15} />
          ))}
        </div>
      </Card>

      <Card className="col-span-2 flex flex-col gap-2 p-3 @2xl:col-span-1">
        <div className="flex items-center justify-between px-1">
          <Label>Bluetooth</Label>
          <Bluetooth size={13} style={faint} />
        </div>
        {devices.map(({ I, n, b }) => (
          <div key={n} className="flex items-center gap-2.5 rounded-[14px] px-2.5 py-2" style={card2}>
            <I size={15} className="shrink-0" />
            <div className="min-w-0 flex-1 leading-tight">
              <div className="truncate text-[12.5px] font-medium">{n}</div>
              <div className="text-[10.5px]" style={faint}>
                Connected · {b}%
              </div>
            </div>
            <div className="h-[8px] w-[16px] shrink-0 rounded-full p-[1.5px]" style={{ boxShadow: "inset 0 0 0 1px var(--is-fg3)" }}>
              <div className="h-full rounded-full" style={{ width: `${b}%`, background: b < 50 ? "#ffd60a" : "#30d158" }} />
            </div>
          </div>
        ))}
      </Card>
    </div>
  );
}

/* ------------------------------------------------------------------ Music */

/** The Music tab when nothing plays: your last song, then a wall of covers from your own history. */
function MusicShelf({ p }: { p: ReturnType<typeof usePlayer> }) {
  const [most, setMost] = useState(false);
  const wall = most ? [...HISTORY].sort((a, b) => b.plays - a.plays) : HISTORY;
  const { track } = p;
  return (
    <div className="grid gap-3 @2xl:h-full @2xl:grid-cols-[220px_1fr] @2xl:gap-4">
      <Card className="relative flex items-center gap-4 overflow-hidden p-3 @2xl:flex-col @2xl:items-start @2xl:justify-center @2xl:gap-2.5 @2xl:p-4">
        <div aria-hidden className="absolute inset-0 opacity-40 blur-2xl" style={{ background: `radial-gradient(70% 60% at 30% 30%, ${ART_TINT[track.art % ART_TINT.length]}, transparent 70%)` }} />
        <CoverArt size={80} variant={track.art} className="relative !size-[72px] shadow-[0_14px_30px_-10px_rgba(0,0,0,.7)] @2xl:!size-[80px]" />
        <div className="relative min-w-0 flex-1 @2xl:w-full @2xl:flex-none">
          <div className="text-[10.5px] font-semibold uppercase tracking-[0.1em]" style={faint}>
            Last played
          </div>
          <div className="truncate text-[16px] font-semibold leading-tight">{track.title}</div>
          <div className="truncate text-[12.5px]" style={muted}>
            {track.artist}
          </div>
        </div>
        <button
          onClick={(e) => (stop(e), p.setPlaying(true))}
          className="relative flex h-9 shrink-0 items-center gap-1.5 rounded-[12px] px-3.5 text-[13px] font-semibold transition hover:brightness-110 active:scale-95"
          style={{ background: "var(--is-accent)", color: "var(--is-on-accent, #fff)" }}
        >
          <Play size={14} className="fill-current" /> Play
        </button>
      </Card>
      <div className="min-w-0">
        <div className="flex items-center gap-2">
          <div className="flex rounded-[12px] p-0.5" style={card2} role="tablist" aria-label="History">
            {["Recently played", "Most played"].map((l, k) => (
              <button key={l} role="tab" aria-selected={most === (k === 1)} onClick={(e) => (stop(e), setMost(k === 1))} className="relative rounded-[10px] px-2.5 py-1 text-[12px] font-medium transition-colors" style={{ color: most === (k === 1) ? "var(--is-fg)" : "var(--is-fg2)" }}>
                {most === (k === 1) && <motion.span layoutId="hist-tab" className="absolute inset-0 rounded-[10px]" style={{ background: "var(--is-tint)" }} />}
                <span className="relative">{l}</span>
              </button>
            ))}
          </div>
          <span className="ml-auto hidden text-[11px] @2xl:block" style={faint}>
            Kept on this PC
          </span>
        </div>
        <div className="mt-3 grid grid-cols-4 gap-x-3 gap-y-2.5 @2xl:grid-cols-7 @2xl:gap-x-2 @2xl:gap-y-2">
          {wall.slice(0, 14).map((h, k) => (
            <motion.button
              layout
              key={h.title}
              onClick={(e) => (stop(e), p.play(h))}
              className={`group min-w-0 text-left ${k >= 8 ? "hidden @2xl:block" : ""}`}
              transition={{ type: "spring", stiffness: 380, damping: 32 }}
            >
              <span className="relative block @2xl:w-[70px]">
                <CoverArt size={70} variant={h.art} className="!h-auto !w-full !rounded-[12px] [aspect-ratio:1] transition group-hover:brightness-110 group-active:scale-95 @2xl:!w-[70px]" />
                <span className="absolute inset-0 grid place-items-center rounded-[12px] bg-black/40 opacity-0 transition group-hover:opacity-100">
                  <Play size={18} className="fill-white text-white" />
                </span>
                {most && <span className="absolute bottom-1 right-1 rounded-[6px] bg-black/60 px-1 text-[9.5px] font-semibold tabular-nums text-white">{h.plays}×</span>}
              </span>
              <span className="mt-1 block truncate text-[11px] leading-tight @2xl:max-w-[70px]">{h.title}</span>
            </motion.button>
          ))}
        </div>
      </div>
    </div>
  );
}

const ART_TINT = ["#ff5ac8", "#ff8a4c", "#a1a1aa", "#39d0b8", "#ff4d6d", "#8aa0ff", "#e6c84a", "#c06bff", "#7ae07a", "#ff7a3a"];

function MusicPanel() {
  const p = usePlayer(41);
  if (!p.playing) return <MusicShelf p={p} />;
  return <MusicPlaying p={p} />;
}

function MusicPlaying({ p }: { p: ReturnType<typeof usePlayer> }) {
  const [vol, setVol] = useState(78);
  const [shuffle, setShuffle] = useState(true);
  const [repeat, setRepeat] = useState(false);
  const { track } = p;
  const cur = Math.round((p.pos / 100) * track.len);
  const line = Math.min(track.lyrics.length - 1, Math.floor((p.pos / 100) * track.lyrics.length * 1.6) % track.lyrics.length);
  return (
    <div className="grid gap-3 @2xl:h-full @2xl:grid-cols-[auto_1fr_1fr] @2xl:gap-5">
      <div className="flex items-center gap-4 @2xl:contents">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.div key={track.title} initial={{ opacity: 0, scale: 0.9, rotate: -4 }} animate={{ opacity: 1, scale: 1, rotate: 0 }} exit={{ opacity: 0, scale: 0.9 }} transition={{ type: "spring", stiffness: 300, damping: 24 }} className="@2xl:self-center">
            <CoverArt size={208} variant={track.art} className="!size-[104px] shadow-[0_18px_40px_-12px_rgba(0,0,0,.6)] @2xl:!size-[208px]" />
          </motion.div>
        </AnimatePresence>
        <div className="min-w-0 flex-1 @2xl:hidden">
          <div className="truncate text-[19px] font-semibold leading-tight">{track.title}</div>
          <div className="text-[13.5px]" style={muted}>
            {track.artist}
          </div>
          <div className="mt-1.5 flex items-center gap-2 text-[11.5px]" style={faint}>
            Media Player <Spectrum playing={p.playing} bars={7} className="h-[10px]" />
          </div>
        </div>
      </div>

      <div className="flex min-w-0 flex-col justify-center">
        <div className="hidden @2xl:block">
          <div className="truncate text-[22px] font-semibold leading-tight">{track.title}</div>
          <div className="text-[15px]" style={muted}>
            {track.artist}
          </div>
          <div className="mt-1 flex items-center gap-2 text-[12px]" style={faint}>
            Media Player <Spectrum playing={p.playing} bars={8} className="h-[10px]" />
          </div>
        </div>
        <Slider value={p.pos} onChange={p.setPos} className="@2xl:mt-5" />
        <div className="mt-1.5 flex justify-between text-[11px] tabular-nums" style={faint}>
          <span>{t(cur)}</span>
          <span>-{t(track.len - cur)}</span>
        </div>
        <div className="mt-2 flex items-center justify-center gap-5 @2xl:mt-3">
          <button aria-label="Shuffle" aria-pressed={shuffle} onClick={(e) => (stop(e), setShuffle((s) => !s))} className="grid size-8 place-items-center transition active:scale-90" style={{ color: shuffle ? "var(--is-accent)" : "var(--is-fg2)" }}>
            <Shuffle size={17} />
          </button>
          <button aria-label="Previous" onClick={(e) => (stop(e), p.prev())} className="grid size-8 place-items-center transition active:scale-90">
            <SkipBack size={21} />
          </button>
          <button
            aria-label={p.playing ? "Pause" : "Play"}
            onClick={(e) => (stop(e), p.setPlaying(!p.playing))}
            className="grid size-11 place-items-center rounded-[32%] transition hover:scale-105 active:scale-95"
            style={{ background: "var(--is-accent)", color: "var(--is-on-accent, #fff)" }}
          >
            {p.playing ? <Pause size={20} /> : <Play size={20} />}
          </button>
          <button aria-label="Next" onClick={(e) => (stop(e), p.next())} className="grid size-8 place-items-center transition active:scale-90">
            <SkipForward size={21} />
          </button>
          <button aria-label="Repeat" aria-pressed={repeat} onClick={(e) => (stop(e), setRepeat((r) => !r))} className="grid size-8 place-items-center transition active:scale-90" style={{ color: repeat ? "var(--is-accent)" : "var(--is-fg2)" }}>
            <Repeat size={17} />
          </button>
        </div>
        <div className="mt-3 flex items-center gap-3">
          <Volume2 size={15} style={muted} />
          <Slider value={vol} onChange={setVol} className="flex-1" />
        </div>
      </div>

      <Card className="relative h-[150px] overflow-hidden px-5 @2xl:h-auto">
        <div className="absolute inset-x-5 top-[46px] transition-transform duration-700 ease-[cubic-bezier(.16,1,.3,1)] @2xl:top-[92px]" style={{ transform: `translateY(${-line * 30}px)` }}>
          {track.lyrics.map((l, i) => (
            <div
              key={l}
              className="h-[30px] truncate text-[14.5px] font-semibold transition-all duration-500"
              style={{ opacity: i === line ? 1 : Math.abs(i - line) === 1 ? 0.4 : 0.16, transform: i === line ? "scale(1.04)" : "none", transformOrigin: "left" }}
            >
              {l}
            </div>
          ))}
        </div>
        <div className="pointer-events-none absolute inset-x-0 top-0 h-10" style={{ background: "linear-gradient(var(--is-solid), transparent)", opacity: 0.6 }} />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-14" style={{ background: "linear-gradient(transparent, var(--is-solid))", opacity: 0.85 }} />
        <div className="absolute bottom-2.5 left-5 text-[10px] uppercase tracking-[0.12em]" style={faint}>
          Synced lyrics
        </div>
      </Card>
    </div>
  );
}

/* ------------------------------------------------------------------ Controls */

function VSlider({ value, icon, onChange, label }: { value: number; icon: React.ReactNode; onChange: (v: number) => void; label: string }) {
  return (
    <div
      role="slider"
      aria-label={label}
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={100}
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "ArrowUp") onChange(Math.min(100, value + 5));
        if (e.key === "ArrowDown") onChange(Math.max(0, value - 5));
      }}
      onPointerDown={(e) => {
        e.stopPropagation();
        const r = e.currentTarget.getBoundingClientRect();
        onChange(Math.round(Math.min(1, Math.max(0, (r.bottom - e.clientY) / r.height)) * 100));
      }}
      className="relative hidden w-[78px] shrink-0 cursor-pointer touch-none flex-col items-center justify-between overflow-hidden rounded-[16px] py-3 @2xl:flex"
      style={card2}
    >
      <div className="absolute inset-x-0 bottom-0 transition-[height] duration-300" style={{ height: `${value}%`, background: "var(--is-fg)", opacity: 0.92 }} />
      <span className="relative z-10 text-[13px] font-semibold text-white mix-blend-difference">{value}%</span>
      <span className="relative z-10 text-white mix-blend-difference">{icon}</span>
    </div>
  );
}

function ControlsPanel() {
  const [on, setOn] = useState<Record<string, boolean>>({ wifi: true, bt: true, night: false, focus: false, mute: false, battery: true });
  const [mode, setMode] = useState(1);
  const [bri, setBri] = useState(72);
  const [vol, setVol] = useState(64);
  const tiles = [
    { k: "wifi", I: Wifi, t: "Wi-Fi", s: (v: boolean) => (v ? "Home 5G" : "Off") },
    { k: "bt", I: Bluetooth, t: "Bluetooth", s: (v: boolean) => (v ? "3 connected" : "Off") },
    { k: "night", I: Moon, t: "Night light", s: (v: boolean) => (v ? "On until 7:00" : "Off") },
    { k: "focus", I: Focus, t: "Focus", s: (v: boolean) => (v ? "Quiet islands" : "Off") },
    { k: "mute", I: on.mute ? VolumeX : Volume2, t: "Mute", s: (v: boolean) => (v ? "Muted" : "Sound on") },
    { k: "battery", I: BatteryCharging, t: "Battery", s: () => "80% · Charging" },
  ];
  const shownVol = on.mute ? 0 : vol;
  return (
    <div className="flex flex-col gap-2.5 @2xl:h-full">
      {/* Phones: the two sliders sit across the top. */}
      <Card className="flex flex-col gap-3.5 p-4 @2xl:hidden">
        <div className="flex items-center gap-3">
          <Sun size={15} />
          <Slider value={bri} onChange={setBri} className="flex-1" />
          <span className="w-8 text-right text-[11.5px] tabular-nums" style={muted}>
            {bri}%
          </span>
        </div>
        <div className="flex items-center gap-3">
          <Volume2 size={15} />
          <Slider value={shownVol} onChange={(v) => (setVol(v), setOn((o) => ({ ...o, mute: false })))} className="flex-1" />
          <span className="w-8 text-right text-[11.5px] tabular-nums" style={muted}>
            {shownVol}%
          </span>
        </div>
      </Card>
      <div className="flex min-h-0 gap-2.5 @2xl:flex-1">
        <VSlider label="Brightness" value={bri} onChange={setBri} icon={<Sun size={16} />} />
        <VSlider label="Volume" value={shownVol} onChange={(v) => (setVol(v), setOn((o) => ({ ...o, mute: false })))} icon={<Volume2 size={16} />} />
        <div className="grid flex-1 grid-cols-2 gap-2 @2xl:grid-cols-3 @2xl:gap-2.5">
          {tiles.map(({ k, I, t: title, s }) => {
            const active = on[k];
            const green = k === "battery";
            return (
              <button
                key={k}
                aria-pressed={k === "battery" ? undefined : active}
                onClick={(e) => {
                  e.stopPropagation();
                  if (k !== "battery") setOn((o) => ({ ...o, [k]: !o[k] }));
                }}
                className="flex min-h-[74px] flex-col items-start justify-between gap-2 rounded-[16px] p-3 text-left transition-colors duration-300 active:scale-[.98]"
                style={{ background: active ? (green ? "color-mix(in srgb,#30d158 26%,transparent)" : "var(--is-tint)") : "var(--is-card2)" }}
              >
                <span
                  className="grid size-7 place-items-center rounded-[32%] transition-colors"
                  style={{ background: active ? (green ? "#30d158" : "var(--is-accent)") : "var(--is-card2)", color: active ? (green ? "#fff" : "var(--is-on-accent, #fff)") : undefined }}
                >
                  <I size={15} />
                </span>
                <span className="leading-tight">
                  <span className="block text-[13px] font-semibold">{title}</span>
                  <span className="block text-[11px]" style={muted}>
                    {s(active)}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </div>
      <div className="relative grid h-[38px] shrink-0 grid-cols-3 rounded-[16px] p-1" style={card2}>
        <div
          className="absolute inset-y-1 w-[calc((100%-8px)/3)] rounded-[12px] transition-transform duration-500 ease-[cubic-bezier(.34,1.4,.64,1)]"
          style={{ left: 4, transform: `translateX(${mode * 100}%)`, background: "var(--is-fg)", opacity: 0.95 }}
        />
        {["Battery", "Balanced", "Performance"].map((m, i) => (
          <button
            key={m}
            onClick={(e) => {
              e.stopPropagation();
              setMode(i);
            }}
            className="relative z-10 truncate text-[12px] font-medium transition-colors"
            style={{ color: mode === i ? "var(--is-solid)" : "var(--is-fg2)" }}
          >
            {m}
          </button>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ Clipboard & shelf */

const CLIPS = [
  { id: "a", I: ClipboardIcon, t: "Standup moved to 3:30 pm, same link", s: "Text", pin: true },
  { id: "b", I: ImageIcon, t: "Screenshot · text found: “Invoice #2041”", s: "Picture" },
  { id: "c", I: Link2, t: "example.com/launch-plan", s: "Link · copy clean" },
  { id: "d", I: Palette, t: "#f5f5f7", s: "Colour · as RGB", swatch: "#f5f5f7" },
];

function ClipboardPanel() {
  const [q, setQ] = useState("");
  const [order, setOrder] = useState(CLIPS.map((c) => c.id));
  const [copied, setCopied] = useState<string | null>(null);
  useEffect(() => {
    if (!copied) return;
    const id = window.setTimeout(() => setCopied(null), 1400);
    return () => window.clearTimeout(id);
  }, [copied]);
  const items = order.map((id) => CLIPS.find((c) => c.id === id)!).filter((i) => !q || i.t.toLowerCase().includes(q.toLowerCase()));
  const ago = (k: number) => (k === 0 ? "just now" : `${k * 3} min ago`);
  return (
    <div className="grid gap-2.5 @2xl:h-full @2xl:grid-cols-[1.5fr_1fr]">
      <Card className="flex flex-col gap-1.5 p-3">
        <label className="flex items-center gap-2 rounded-[14px] px-3 py-2 text-[12.5px]" style={card2} onClick={stop}>
          <Search size={14} style={faint} />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search, even text in screenshots"
            className="w-full min-w-0 bg-transparent outline-none placeholder:opacity-60"
            style={{ color: "var(--is-fg)" }}
            aria-label="Search clipboard history"
          />
        </label>
        <motion.ul layout className="flex flex-col gap-1.5">
          {items.map(({ id, I, t: text, s, pin, swatch }, k) => (
            <motion.li layout key={id} transition={{ type: "spring", stiffness: 420, damping: 34 }}>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setCopied(id);
                  setOrder((o) => [id, ...o.filter((x) => x !== id)]);
                }}
                className="flex w-full items-center gap-2.5 rounded-[14px] px-2.5 py-[7px] text-left transition hover:brightness-125"
                style={card2}
              >
                {swatch ? <span className="size-[15px] shrink-0 rounded-[5px]" style={{ background: swatch }} /> : <I size={15} className="shrink-0" style={muted} />}
                <span className="min-w-0 flex-1 leading-tight">
                  <span className="block truncate text-[12.5px]">{text}</span>
                  <span className="block text-[10.5px]" style={faint}>
                    {s} · {ago(k)}
                  </span>
                </span>
                {copied === id ? (
                  <span className="flex items-center gap-1 rounded-[8px] px-1.5 py-0.5 text-[10.5px] font-semibold" style={{ background: "var(--is-accent)", color: "var(--is-on-accent, #fff)" }}>
                    <Check size={11} /> Copied
                  </span>
                ) : (
                  pin && <Pin size={13} className="shrink-0" style={{ color: "var(--is-accent)" }} />
                )}
              </button>
            </motion.li>
          ))}
        </motion.ul>
        {items.length === 0 && (
          <div className="grid flex-1 place-items-center py-4 text-[12px]" style={faint}>
            Nothing matches “{q}”
          </div>
        )}
      </Card>
      <Card className="flex flex-col gap-2 p-3">
        <div className="flex items-center justify-between px-1">
          <Label>Shelf</Label>
          <span className="text-[10.5px]" style={faint}>
            Zip · Convert
          </span>
        </div>
        <div className="grid grid-cols-3 gap-2">
          {[
            { I: FileText, n: "report.pdf", c: "#ff6b6b" },
            { I: FileArchive, n: "photos.zip", c: "#ffd166" },
            { I: Presentation, n: "pitch.pptx", c: "#ff9f0a" },
          ].map(({ I, n, c }) => (
            <div key={n} className="flex flex-col items-center gap-1.5 rounded-[14px] px-1 py-3" style={card2}>
              <I size={22} style={{ color: c }} />
              <span className="w-full truncate text-center text-[10.5px]">{n}</span>
            </div>
          ))}
        </div>
        <div className="grid min-h-[56px] flex-1 place-items-center rounded-[14px] border border-dashed text-center text-[11.5px]" style={{ borderColor: "var(--is-fg3)", ...faint }}>
          <span className="flex flex-col items-center gap-1">
            <Upload size={15} /> Drop files on the notch
          </span>
        </div>
      </Card>
    </div>
  );
}

/* ------------------------------------------------------------------ PDF Studio */

const PDF_TOOLS = [
  { n: "Merge", I: Combine },
  { n: "Split", I: Scissors },
  { n: "Compress", I: Minimize2 },
  { n: "Convert", I: RefreshCw },
  { n: "Organize", I: LayoutGrid },
  { n: "Sign", I: PenLine },
  { n: "Protect", I: Lock },
  { n: "Watermark", I: Stamp },
  { n: "OCR", I: ScanText },
  { n: "Compare", I: Columns2 },
  { n: "Summarize", I: Sparkles },
  { n: "Translate", I: Languages },
];

function PdfPanel() {
  const [tool, setTool] = useState<string | null>(null);
  const [pct, setPct] = useState(0);
  useEffect(() => {
    if (!tool) return;
    if (pct >= 100) {
      const id = window.setTimeout(() => setTool(null), 1600);
      return () => window.clearTimeout(id);
    }
    const id = window.setTimeout(() => setPct((v) => Math.min(100, v + 9)), 90);
    return () => window.clearTimeout(id);
  }, [tool, pct]);
  return (
    <div className="grid gap-2.5 @2xl:h-full @2xl:grid-cols-[0.9fr_1.6fr]">
      <Card className="relative flex min-h-[170px] flex-col justify-end overflow-hidden p-4">
        <div className="absolute left-1/2 top-4 h-[120px] w-[150px] -translate-x-1/2">
          {[0, 1, 2].map((i) => (
            <motion.div
              key={i}
              className="absolute h-[110px] w-[84px] rounded-[10px] bg-white shadow-[0_8px_24px_rgba(0,0,0,.35)]"
              animate={{ left: tool === "Merge" && pct < 100 ? 40 : 18 + i * 22, rotate: tool ? 0 : (i - 1) * 7, top: 8 - i * 4 }}
              transition={{ type: "spring", stiffness: 200, damping: 20 }}
              style={{ zIndex: i }}
            >
              <div className="m-2 h-[5px] w-[60%] rounded-full bg-[#d4d4d8]" />
              {[0, 1, 2, 3, 4].map((r) => (
                <div key={r} className="mx-2 mt-1.5 h-[3px] rounded-full bg-[#e9e9ee]" style={{ width: `${70 - r * 7}%` }} />
              ))}
              <div className="mx-2 mt-2 h-[26px] rounded-[6px]" style={{ background: i === 2 ? "#ff6b6b" : "#f1f1f4", opacity: i === 2 ? 0.8 : 1 }} />
            </motion.div>
          ))}
        </div>
        <div className="relative">
          {tool ? (
            <>
              <div className="flex items-center justify-between text-[13.5px] font-semibold">
                {pct >= 100 ? `${tool}: done` : `${tool}…`}
                {pct >= 100 && <Check size={15} className="text-[#30d158]" />}
              </div>
              <Bar value={pct} className="mt-2" color={pct >= 100 ? "#30d158" : "var(--is-accent)"} />
            </>
          ) : (
            <>
              <div className="text-[15px] font-semibold">Open PDF</div>
              <div className="text-[11.5px]" style={muted}>
                A 1,500-page file opens at once
              </div>
            </>
          )}
        </div>
      </Card>
      <Card className="flex flex-col p-3">
        <div className="mb-2 flex items-center justify-between px-1">
          <Label>33 PDF tools</Label>
          <span className="text-[10.5px]" style={faint}>
            Pick one to try
          </span>
        </div>
        <div className="grid flex-1 grid-cols-3 gap-1.5 @2xl:grid-cols-4 @2xl:gap-2">
          {PDF_TOOLS.map(({ n, I }) => {
            const on = tool === n;
            return (
              <button
                key={n}
                onClick={(e) => {
                  e.stopPropagation();
                  setTool(n);
                  setPct(0);
                }}
                className="flex min-h-[48px] flex-col items-center justify-center gap-1 rounded-[14px] text-[11.5px] font-medium transition-all duration-200 hover:-translate-y-0.5 active:scale-95 @2xl:flex-row @2xl:gap-1.5 @2xl:text-[12px]"
                style={{ background: on ? "var(--is-tint)" : "var(--is-card2)", color: on ? "var(--is-accent)" : undefined }}
              >
                <I size={14} style={on ? undefined : muted} />
                {n}
              </button>
            );
          })}
        </div>
      </Card>
    </div>
  );
}

/* ------------------------------------------------------------------ Meetings */

const TRANSCRIPT = [
  { who: "You", t: "00:12", s: "Let's lock the launch date first." },
  { who: "Priya", t: "00:19", s: "The build is ready, the Store review is the only wait." },
  { who: "Alex", t: "00:31", s: "I'll draft the release notes tonight." },
  { who: "You", t: "00:44", s: "Great. Screenshots by Thursday?" },
  { who: "Priya", t: "00:52", s: "Yes, both light and dark themes." },
];

function MeetingsPanel() {
  const [n, setN] = useState(2);
  const [rec, setRec] = useState(true);
  useEffect(() => {
    if (!rec) return;
    const id = window.setInterval(() => setN((x) => (x >= TRANSCRIPT.length ? 2 : x + 1)), 1900);
    return () => window.clearInterval(id);
  }, [rec]);
  return (
    <div className="grid gap-2.5 @2xl:h-full @2xl:grid-cols-[1.45fr_1fr]">
      <Card className="flex min-h-[170px] flex-col p-3.5">
        <div className="mb-2 flex items-center gap-2.5">
          <span className="size-2 rounded-full" style={{ background: rec ? "#ff453a" : "var(--is-fg3)", animation: rec ? "pulse-soft 1.4s infinite" : "none" }} />
          <span className="text-[12.5px] font-semibold">{rec ? "Recording · Launch sync" : "Paused · Launch sync"}</span>
          <span className="ml-auto flex h-[16px] items-center gap-[2px]">
            {Array.from({ length: 14 }).map((_, i) => (
              <span
                key={i}
                className="block h-full w-[2px] origin-center rounded-full"
                style={{ background: "var(--is-accent)", transform: rec ? undefined : "scaleY(.2)", animation: rec ? `eq ${0.6 + (i % 4) / 7}s ease-in-out ${i * 0.05}s infinite` : "none" }}
              />
            ))}
          </span>
          <IconBtn label={rec ? "Pause recording" : "Resume recording"} size="size-7" onClick={() => setRec((r) => !r)}>
            {rec ? <Pause size={13} /> : <Mic size={13} />}
          </IconBtn>
        </div>
        <div className="flex flex-1 flex-col justify-start gap-1.5 overflow-hidden @2xl:justify-end">
          <AnimatePresence initial={false}>
            {TRANSCRIPT.slice(0, n).map((l) => (
              <motion.div key={l.t} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="flex gap-2.5 text-[12.5px] leading-snug">
                <span className="w-[34px] shrink-0 font-mono text-[10.5px] leading-[18px]" style={faint}>
                  {l.t}
                </span>
                <span>
                  <b className="font-semibold" style={{ color: l.who === "You" ? "var(--is-accent)" : undefined }}>
                    {l.who}
                  </b>{" "}
                  <span style={muted}>{l.s}</span>
                </span>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </Card>
      <Card className="flex flex-col gap-2 p-3.5">
        <div className="flex items-center gap-2">
          <Sparkles size={14} style={{ color: "var(--is-accent)" }} />
          <Label>Summary</Label>
        </div>
        {["Launch once the Store review passes", "Alex: release notes tonight", "Priya: screenshots by Thursday"].map((s, i) => (
          <div key={s} className="flex items-start gap-2 text-[12.5px] leading-snug" style={{ opacity: n > i + 2 ? 1 : 0.35, transition: "opacity .5s" }}>
            <span className="mt-[7px] h-[3px] w-[8px] shrink-0 rounded-full" style={{ background: "var(--is-accent)" }} />
            {s}
          </div>
        ))}
        <div className="mt-auto flex items-center gap-1.5 pt-1 text-[10.5px]" style={faint}>
          <Mic size={11} /> Transcribed on this PC by Whisper
        </div>
      </Card>
    </div>
  );
}

/* ------------------------------------------------------------------ Timer */

const MASCOTS = ["🍅", "🐢", "🐇", "🐱", "🦊", "🐧", "🚀"];

function TimerPanel() {
  const [s, setS] = useState(24 * 60 + 59);
  const [running, setRunning] = useState(true);
  const [mascot, setMascot] = useState(0);
  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => setS((v) => (v <= 0 ? 25 * 60 : v - 1)), 1000);
    return () => window.clearInterval(id);
  }, [running]);
  const pct = 100 - (s / (25 * 60)) * 100;
  return (
    <div className="grid gap-2.5 @2xl:h-full @2xl:grid-cols-[1.4fr_1fr]">
      <Card className="flex flex-col justify-center p-5 @2xl:px-6">
        <div className="flex items-center gap-2 text-[12.5px]" style={muted}>
          <button onClick={(e) => (stop(e), setMascot((m) => (m + 1) % MASCOTS.length))} className="text-[18px] transition active:scale-90" aria-label="Change mascot">
            {MASCOTS[mascot]}
          </button>
          Focus · session 3 of 4
          <span className="ml-auto flex gap-1.5">
            <IconBtn label={running ? "Pause" : "Resume"} size="size-7" onClick={() => setRunning((r) => !r)}>
              {running ? <Pause size={13} /> : <Play size={13} />}
            </IconBtn>
            <IconBtn label="Reset" size="size-7" onClick={() => setS(25 * 60)}>
              <RefreshCw size={13} />
            </IconBtn>
          </span>
        </div>
        <div className="mt-2 font-mono text-[52px] font-semibold leading-none tracking-tight tabular-nums @2xl:text-[64px]">
          {String(Math.floor(s / 60)).padStart(2, "0")}:{String(s % 60).padStart(2, "0")}
        </div>
        <div className="relative mt-6 h-[8px] rounded-full" style={{ background: "var(--is-track)" }}>
          <div className="absolute inset-y-0 left-0 rounded-full transition-[width] duration-1000 ease-linear" style={{ width: `${pct}%`, background: "var(--is-accent)" }} />
          <span className="absolute -top-[22px] text-[16px] transition-[left] duration-1000 ease-linear" style={{ left: `calc(${pct}% - 9px)` }}>
            {MASCOTS[mascot]}
          </span>
        </div>
      </Card>
      <Card className="flex min-h-[150px] flex-col p-3.5">
        <Label>This week</Label>
        <div className="mt-3 flex flex-1 items-end gap-2">
          {[3, 5, 2, 6, 4, 7, 3].map((h, i) => (
            <div key={i} className="flex flex-1 flex-col items-center gap-1.5">
              <motion.div
                className="w-full rounded-[6px]"
                initial={{ height: 0 }}
                animate={{ height: h * 11 }}
                transition={{ delay: 0.1 + i * 0.05, type: "spring", stiffness: 200, damping: 22 }}
                style={{ background: i === 5 ? "var(--is-accent)" : "var(--is-card2)" }}
              />
              <span className="text-[10px]" style={faint}>
                {"MTWTFSS"[i]}
              </span>
            </div>
          ))}
        </div>
        <div className="mt-2 text-[11.5px]" style={muted}>
          🔥 6-day streak
        </div>
      </Card>
    </div>
  );
}

/* ------------------------------------------------------------------ Desktops */

const DESKS = [
  { n: "Work", w: [[6, 10, 52, 52, "Mail"], [42, 32, 52, 56, "Launch plan"]] },
  { n: "Design", w: [[8, 12, 84, 72, "Canvas"]] },
  { n: "Music", w: [[6, 14, 44, 70, "Player"], [54, 10, 40, 36, "Lyrics"], [54, 52, 40, 36, "Notes"]] },
] as const;

function DesktopsPanel() {
  const [cur, setCur] = useState(0);
  return (
    <div className="grid gap-2 @2xl:h-full @2xl:grid-cols-3 @2xl:gap-2.5">
      {DESKS.map((d, i) => (
        <button
          key={d.n}
          onClick={(e) => {
            e.stopPropagation();
            setCur(i);
          }}
          className="flex flex-col gap-2 rounded-[16px] p-3 text-left transition-all"
          style={{ background: "var(--is-card)", boxShadow: cur === i ? "inset 0 0 0 2px var(--is-accent)" : "inset 0 0 0 1px var(--is-line)" }}
        >
          <div className="flex items-center justify-between text-[12.5px] font-semibold">
            Desktop {i + 1} · {d.n}
            {cur === i && (
              <span className="rounded-[7px] px-1.5 py-0.5 text-[10px]" style={{ background: "var(--is-accent)", color: "var(--is-on-accent, #fff)" }}>
                Current
              </span>
            )}
          </div>
          <div className="relative aspect-[16/7] overflow-hidden rounded-[10px] @2xl:aspect-auto @2xl:flex-1" style={{ background: "linear-gradient(135deg, color-mix(in srgb, var(--is-fg) 10%, transparent), color-mix(in srgb, var(--is-fg) 4%, transparent))" }}>
            {d.w.map(([x, y, w, h, title], j) => (
              <motion.div
                key={j}
                className="absolute overflow-hidden rounded-[6px]"
                animate={{ scale: cur === i ? 1 : 0.96, opacity: cur === i ? 1 : 0.75 }}
                style={{ left: `${x}%`, top: `${y}%`, width: `${w}%`, height: `${h}%`, background: "var(--is-solid)", boxShadow: "0 4px 12px rgba(0,0,0,.3), inset 0 0 0 1px var(--is-line)" }}
              >
                <div className="flex h-[12px] items-center px-1.5 text-[7.5px] leading-none" style={{ background: "var(--is-card2)", color: "var(--is-fg2)" }}>
                  {title}
                </div>
                <div className="space-y-1 p-1.5">
                  <div className="h-[3px] w-[70%] rounded-full" style={{ background: "var(--is-track)" }} />
                  <div className="h-[3px] w-[50%] rounded-full" style={{ background: "var(--is-track)" }} />
                </div>
              </motion.div>
            ))}
          </div>
          <div className="text-[11px]" style={faint}>
            {d.w.length} {d.w.length === 1 ? "window" : "windows"} · click to jump
          </div>
        </button>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ Alerts */

// Other apps' notifications, grouped by app with counts (0.3.2), each card in its app's colour. Demo messages.
const ALERT_APPS = [
  { app: "WhatsApp", c: "#30d158", I: MessageCircle, items: [["Sam", "Running 5 min late, start without me"], ["Mum", "Call me when you're free"], ["Design team", "Priya: new mockups are up"]] },
  { app: "Teams", c: "#c7c7cc", I: Users, items: [["Priya", "Can you review the deck before 4?"], ["Weekly sync", "Starting in 10 minutes"]] },
  { app: "Outlook", c: "#f5f5f7", I: Mail, items: [["Invoice #2041", "Your invoice is ready"]] },
  { app: "Calendar", c: "#ff9f0a", I: CalendarDays, items: [["Design review", "Today 15:30 · Join"]] },
] as const;

function AlertsPanel() {
  const [sel, setSel] = useState(0);
  const [read, setRead] = useState<string[]>([]);
  const g = ALERT_APPS[sel];
  const unread = ALERT_APPS.reduce((n, a) => n + (read.includes(a.app) ? 0 : a.items.length), 0);
  return (
    <div className="grid gap-3 @2xl:h-full @2xl:grid-cols-[230px_1fr] @2xl:gap-4">
      <div className="flex gap-1.5 overflow-x-auto [scrollbar-width:none] @2xl:flex-col @2xl:overflow-visible">
        {ALERT_APPS.map((a, k) => {
          const n = read.includes(a.app) ? 0 : a.items.length;
          return (
            <button
              key={a.app}
              onClick={(e) => (stop(e), setSel(k))}
              className="flex shrink-0 items-center gap-2.5 rounded-[14px] px-2.5 py-2 text-left transition-colors"
              style={{ background: k === sel ? "var(--is-tint)" : "var(--is-card)", boxShadow: "inset 0 0 0 1px var(--is-line)" }}
            >
              <span className="grid size-7 place-items-center rounded-[9px] text-black" style={{ background: a.c }}>
                <a.I size={15} />
              </span>
              <span className="text-[13px] font-semibold">{a.app}</span>
              {n > 0 && <span className="ml-auto min-w-[20px] rounded-[7px] bg-[#ff453a] px-1.5 text-center text-[11px] font-semibold text-white">{n}</span>}
            </button>
          );
        })}
        <div className="mt-auto hidden items-center justify-between px-1 text-[11px] @2xl:flex" style={faint}>
          <span>{unread} unread</span>
          <button onClick={(e) => (stop(e), setRead(ALERT_APPS.map((a) => a.app)))} className="flex items-center gap-1 hover:underline">
            <BellOff size={11} /> Clear all
          </button>
        </div>
      </div>
      <div className="min-w-0 space-y-2">
        <AnimatePresence mode="popLayout" initial={false}>
          {g.items.map(([who, what], k) => (
            <motion.div
              key={g.app + who}
              initial={{ opacity: 0, y: -10, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1, transition: { delay: k * 0.05 } }}
              exit={{ opacity: 0, transition: { duration: 0.1 } }}
              className="flex items-center gap-3 rounded-[16px] px-3 py-2.5"
              style={{ background: `linear-gradient(90deg, color-mix(in srgb, ${g.c} 16%, var(--is-card)), var(--is-card) 60%)`, boxShadow: "inset 0 0 0 1px var(--is-line)" }}
            >
              <span className="grid size-9 shrink-0 place-items-center rounded-[11px] text-black" style={{ background: g.c }}>
                <g.I size={17} />
              </span>
              <div className="min-w-0 flex-1 leading-tight">
                <div className="flex items-center gap-2 text-[13.5px] font-semibold">
                  {who}
                  <span className="text-[11px] font-normal" style={faint}>
                    {g.app} · {k === 0 ? "now" : `${k * 4 + 2}m`}
                  </span>
                </div>
                <div className="truncate text-[12.5px]" style={muted}>
                  {what}
                </div>
              </div>
              <button onClick={(e) => (stop(e), setRead((r) => [...r, g.app]))} className="shrink-0 rounded-[10px] px-2.5 py-1 text-[11.5px] font-medium" style={card2}>
                Open
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ Bot */

// The Bot tab (0.3.7): type a command instead of saying it. It types one of the script's commands by itself.
function BotPanel() {
  const [k, setK] = useState(0);
  const [typed, setTyped] = useState(0);
  const [doneAt, setDoneAt] = useState<number | null>(null);
  const cmd = BOT_SCRIPT[k];
  useEffect(() => {
    let t: number;
    if (typed < cmd.said.length) {
      const from = Date.now() - typed * 55;
      const id = window.setInterval(() => setTyped(Math.min(cmd.said.length, Math.floor((Date.now() - from) / 55))), 50);
      return () => window.clearInterval(id);
    } else if (doneAt === null) t = window.setTimeout(() => setDoneAt(k), 500);
    else
      t = window.setTimeout(() => {
        setK((x) => (x + 1) % BOT_SCRIPT.length);
        setTyped(0);
        setDoneAt(null);
      }, 2600);
    return () => window.clearTimeout(t);
  }, [typed >= cmd.said.length, doneAt, cmd, k]); // eslint-disable-line react-hooks/exhaustive-deps
  const done = doneAt === k;
  return (
    <div className="grid gap-3 @2xl:h-full @2xl:grid-cols-[200px_1fr] @2xl:gap-4">
      <Card className="flex items-center gap-4 p-3 @2xl:flex-col @2xl:justify-center @2xl:gap-3">
        <motion.div animate={{ y: [0, -5, 0] }} transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}>
          <BotFace mood={done ? "happy" : typed < cmd.said.length ? "listening" : "thinking"} size={84} />
        </motion.div>
        <div className="leading-tight @2xl:text-center">
          <div className="text-[14px] font-semibold">Agent Bot</div>
          <div className="text-[11.5px]" style={faint}>
            Ctrl + Alt + Space to talk
          </div>
        </div>
      </Card>
      <div className="flex min-w-0 flex-col gap-2.5">
        <div className="flex h-11 items-center gap-2 rounded-[14px] px-3.5 text-[14px]" style={{ background: "var(--is-card)", boxShadow: "inset 0 0 0 1px var(--is-line)" }}>
          <span className="truncate">{cmd.said.slice(0, typed)}</span>
          <span className="inline-block h-[15px] w-[2px] shrink-0 bg-current opacity-60" style={{ animation: "blink 1s steps(1) infinite" }} />
          <span className="ml-auto grid size-7 shrink-0 place-items-center rounded-[9px]" style={{ background: "var(--is-accent)", color: "var(--is-on-accent, #fff)" }}>
            <CornerDownLeft size={14} />
          </span>
        </div>
        <div className="min-h-[52px] space-y-1.5">
          {done ? (
            cmd.steps.map((st) => (
              <motion.div key={st} initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }} className="flex items-center gap-2 text-[13px]">
                <span className="grid size-[18px] place-items-center rounded-[6px]" style={{ background: "var(--is-accent)", color: "var(--is-on-accent, #fff)" }}>
                  <Check size={11} strokeWidth={3} />
                </span>
                {st}
              </motion.div>
            ))
          ) : (
            <div className="flex items-center gap-2 text-[12px]" style={faint}>
              <Wave on={typed < cmd.said.length} bars={18} color="var(--is-fg2)" /> {typed < cmd.said.length ? "Typing…" : "Working…"}
            </div>
          )}
        </div>
        <div className="mt-auto space-y-1">
          <div className="text-[10.5px] font-semibold uppercase tracking-[0.1em]" style={faint}>
            Recent
          </div>
          {[1, 2].map((back) => {
            const r = BOT_SCRIPT[(k - back + BOT_SCRIPT.length) % BOT_SCRIPT.length];
            return (
              <div key={r.said} className="flex items-center gap-2 rounded-[10px] px-2.5 py-1.5 text-[12px]" style={card2}>
                <Check size={12} style={muted} />
                <span className="truncate">{r.said}</span>
                <span className="ml-auto shrink-0 text-[11px]" style={faint}>
                  {r.steps[r.steps.length - 1]}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/** The body of the open island. Scrolls inside the island when the cards stack (phones). */
export function PanelBody({ tab }: { tab: PanelTab }) {
  const body = (() => {
    switch (tab) {
      case "home":
        return <HomePanel />;
      case "music":
        return <MusicPanel />;
      case "controls":
        return <ControlsPanel />;
      case "clipboard":
        return <ClipboardPanel />;
      case "pdf":
        return <PdfPanel />;
      case "meetings":
        return <MeetingsPanel />;
      case "timer":
        return <TimerPanel />;
      case "desktops":
        return <DesktopsPanel />;
      case "alerts":
        return <AlertsPanel />;
      case "bot":
        return <BotPanel />;
    }
  })();
  return (
    <div
      className="h-full overflow-y-auto overscroll-contain pb-1 [scrollbar-width:none] @2xl:overflow-visible @2xl:pb-0 [&::-webkit-scrollbar]:hidden"
      data-lenis-prevent
    >
      {body}
    </div>
  );
}
