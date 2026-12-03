"use client";

import { useEffect, useState } from "react";
import clsx from "clsx";
import {
  Bluetooth,
  Clipboard as ClipboardIcon,
  CloudSun,
  Crop,
  FileArchive,
  FileText,
  Focus,
  Headphones,
  Image as ImageIcon,
  Keyboard,
  Link2,
  Mic,
  MicOff,
  Moon,
  Mouse,
  Palette,
  Pause,
  Pin,
  Play,
  Presentation,
  Repeat,
  Search,
  Shield,
  Shuffle,
  SkipBack,
  SkipForward,
  Sparkles,
  Sun,
  Upload,
  Volume2,
  VolumeX,
  Wifi,
  BatteryCharging,
  Zap,
} from "lucide-react";
import { Bar, Card, CoverArt, Slider, Spectrum, fmtDate, fmtTime, useNow } from "./ui";

export type PanelTab = "home" | "music" | "controls" | "clipboard" | "pdf" | "meetings" | "timer" | "desktops";

const muted = { color: "var(--is-fg2)" } as const;
const faint = { color: "var(--is-fg3)" } as const;

const Label = ({ children }: { children: React.ReactNode }) => (
  <div className="text-[10.5px] font-semibold uppercase tracking-[0.1em]" style={faint}>
    {children}
  </div>
);

const IconBtn = ({ children, active, onClick, label }: { children: React.ReactNode; active?: boolean; onClick?: () => void; label: string }) => (
  <button
    aria-label={label}
    onClick={(e) => {
      e.stopPropagation();
      onClick?.();
    }}
    className="grid size-8 place-items-center rounded-[32%] transition hover:brightness-125"
    style={active ? { background: "var(--is-accent)", color: "#fff" } : { background: "var(--is-card2)" }}
  >
    {children}
  </button>
);

/* ------------------------------------------------------------------ Home */

function HomePanel() {
  const now = useNow();
  const [vol, setVol] = useState(64);
  const [bri, setBri] = useState(72);
  const [playing, setPlaying] = useState(true);
  return (
    <div className="grid h-full grid-cols-[1.05fr_1.55fr_1.3fr_1.15fr] gap-2.5">
      <Card className="flex flex-col justify-center px-5">
        <div className="text-[40px] font-semibold leading-none tracking-tight tabular-nums">{fmtTime(now)}</div>
        <div className="mt-2 truncate text-[13px]" style={muted}>
          {fmtDate(now)}
        </div>
        <div className="mt-4 flex items-center gap-3">
          <CloudSun size={26} className="text-[#ffd166]" />
          <div className="leading-tight">
            <div className="text-[14px] font-semibold">18° Clear</div>
            <div className="text-[11.5px]" style={muted}>
              H 21° L 12° · Lisbon
            </div>
          </div>
        </div>
      </Card>
      <Card className="flex items-center gap-4 p-4">
        <CoverArt size={104} />
        <div className="min-w-0 flex-1">
          <div className="truncate text-[16px] font-semibold">Neon Avenue</div>
          <div className="truncate text-[13px]" style={muted}>
            Night Shift
          </div>
          <div className="mt-1 flex items-center gap-2 text-[11px]" style={faint}>
            Media Player <Spectrum playing={playing} bars={6} className="h-[10px]" />
          </div>
          <Bar value={38} className="mt-3" />
          <div className="mt-3 flex items-center gap-1.5">
            <IconBtn label="Previous">
              <SkipBack size={14} />
            </IconBtn>
            <IconBtn label={playing ? "Pause" : "Play"} active onClick={() => setPlaying((p) => !p)}>
              {playing ? <Pause size={14} /> : <Play size={14} />}
            </IconBtn>
            <IconBtn label="Next">
              <SkipForward size={14} />
            </IconBtn>
          </div>
        </div>
      </Card>
      <Card className="flex flex-col justify-center gap-4 px-4">
        <div className="flex items-center gap-3">
          <Volume2 size={16} />
          <Slider value={vol} onChange={setVol} className="flex-1" />
          <span className="w-7 text-right text-[12px] tabular-nums" style={muted}>
            {vol}
          </span>
        </div>
        <div className="flex items-center gap-3">
          <Sun size={16} />
          <Slider value={bri} onChange={setBri} className="flex-1" />
          <span className="w-7 text-right text-[12px] tabular-nums" style={muted}>
            {bri}
          </span>
        </div>
        <div className="flex items-center justify-between rounded-[16px] px-3 py-2 text-[12.5px]" style={{ background: "var(--is-card2)" }}>
          <span className="flex items-center gap-2">
            <Headphones size={14} /> Buds Pro
          </span>
          <span style={faint}>▾</span>
        </div>
        <div className="flex justify-between" style={muted}>
          {[Zap, MicOff, Shield, Crop, Palette, Search].map((I, i) => (
            <I key={i} size={15} />
          ))}
        </div>
      </Card>
      <Card className="flex flex-col gap-2 p-3">
        <div className="flex items-center justify-between px-1">
          <Label>Bluetooth</Label>
          <Bluetooth size={13} style={faint} />
        </div>
        {[
          { I: Headphones, n: "Buds Pro", s: "Connected", b: 82 },
          { I: Keyboard, n: "Keys", s: "Connected", b: 100 },
          { I: Mouse, n: "Travel mouse", s: "Connected", b: 41 },
        ].map(({ I, n, s, b }) => (
          <div key={n} className="flex items-center gap-2.5 rounded-[16px] px-2.5 py-2" style={{ background: "var(--is-card2)" }}>
            <I size={15} />
            <div className="min-w-0 flex-1 leading-tight">
              <div className="truncate text-[12.5px] font-medium">{n}</div>
              <div className="text-[10.5px]" style={faint}>
                {s} · {b}%
              </div>
            </div>
            <div className="h-[8px] w-[16px] rounded-full p-[1.5px]" style={{ boxShadow: "inset 0 0 0 1px var(--is-fg3)" }}>
              <div className="h-full rounded-full" style={{ width: `${b}%`, background: b < 50 ? "#ffd60a" : "#30d158" }} />
            </div>
          </div>
        ))}
      </Card>
    </div>
  );
}

/* ------------------------------------------------------------------ Music */

const LYRICS = [
  "City lights are humming low",
  "every signal turning gold",
  "we were racing with the dawn",
  "holding on, holding on",
  "top of the screen, top of the world",
  "every little moment unfurled",
  "say the word and I'll be there",
  "neon avenue, anywhere",
];

function MusicPanel() {
  const [playing, setPlaying] = useState(true);
  const [line, setLine] = useState(2);
  const [pos, setPos] = useState(41);
  const [vol, setVol] = useState(78);
  const [shuffle, setShuffle] = useState(true);
  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => {
      setLine((l) => (l + 1) % LYRICS.length);
      setPos((p) => (p >= 96 ? 4 : p + 3));
    }, 2200);
    return () => window.clearInterval(id);
  }, [playing]);
  const total = 224;
  const cur = Math.round((pos / 100) * total);
  const t = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
  return (
    <div className="grid h-full grid-cols-[auto_1fr_1fr] gap-5">
      <CoverArt size={208} className="shadow-[0_18px_40px_-12px_rgba(142,142,147,.45)]" />
      <div className="flex min-w-0 flex-col justify-center">
        <div className="text-[22px] font-semibold leading-tight">Neon Avenue</div>
        <div className="text-[15px]" style={muted}>
          Night Shift
        </div>
        <div className="mt-1 flex items-center gap-2 text-[12px]" style={faint}>
          Media Player <Spectrum playing={playing} bars={8} className="h-[10px]" />
        </div>
        <Slider value={pos} onChange={setPos} className="mt-5" />
        <div className="mt-1.5 flex justify-between text-[11px] tabular-nums" style={faint}>
          <span>{t(cur)}</span>
          <span>-{t(total - cur)}</span>
        </div>
        <div className="mt-3 flex items-center justify-center gap-5">
          <button aria-label="Shuffle" onClick={(e) => (e.stopPropagation(), setShuffle((s) => !s))} style={{ color: shuffle ? "var(--is-accent)" : undefined }}>
            <Shuffle size={17} />
          </button>
          <SkipBack size={21} />
          <button
            aria-label={playing ? "Pause" : "Play"}
            onClick={(e) => {
              e.stopPropagation();
              setPlaying((p) => !p);
            }}
            className="grid size-11 place-items-center rounded-[32%] text-white transition hover:scale-105"
            style={{ background: "var(--is-accent)" }}
          >
            {playing ? <Pause size={20} /> : <Play size={20} />}
          </button>
          <SkipForward size={21} />
          <Repeat size={17} style={muted} />
        </div>
        <div className="mt-3 flex items-center gap-3">
          <Volume2 size={15} style={muted} />
          <Slider value={vol} onChange={setVol} className="flex-1" />
        </div>
      </div>
      <Card className="relative overflow-hidden px-5">
        <div
          className="absolute inset-x-5 transition-transform duration-700 ease-[cubic-bezier(.16,1,.3,1)]"
          style={{ top: 92, transform: `translateY(${-line * 34}px)` }}
        >
          {LYRICS.map((l, i) => (
            <div
              key={l}
              className="h-[34px] truncate text-[15px] font-semibold transition-all duration-500"
              style={{ opacity: i === line ? 1 : Math.abs(i - line) === 1 ? 0.4 : 0.18, transform: i === line ? "scale(1.04)" : "none", transformOrigin: "left" }}
            >
              {l}
            </div>
          ))}
        </div>
        <div className="pointer-events-none absolute inset-x-0 top-0 h-12" style={{ background: "linear-gradient(var(--is-solid), transparent)", opacity: 0.6 }} />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16" style={{ background: "linear-gradient(transparent, var(--is-solid))", opacity: 0.85 }} />
        <div className="absolute bottom-3 left-5 text-[10px] uppercase tracking-[0.12em]" style={faint}>
          Synced lyrics
        </div>
      </Card>
    </div>
  );
}

/* ------------------------------------------------------------------ Controls */

function VSlider({ value, icon }: { value: number; icon: React.ReactNode }) {
  return (
    <div className="relative flex w-[78px] flex-col items-center justify-between overflow-hidden rounded-[16px] py-3" style={{ background: "var(--is-card2)" }}>
      <div className="absolute inset-x-0 bottom-0 transition-[height] duration-500" style={{ height: `${value}%`, background: "var(--is-fg)", opacity: 0.92 }} />
      <span className="relative z-10 text-[13px] font-semibold mix-blend-difference text-white">{value}%</span>
      <span className="relative z-10 mix-blend-difference text-white">{icon}</span>
    </div>
  );
}

function ControlsPanel() {
  const [on, setOn] = useState<Record<string, boolean>>({ wifi: true, bt: true, night: false, focus: false, mute: false, battery: true });
  const [mode, setMode] = useState(1);
  const tiles = [
    { k: "wifi", I: Wifi, t: "Wi-Fi", s: (v: boolean) => (v ? "Home 5G" : "Off") },
    { k: "bt", I: Bluetooth, t: "Bluetooth", s: (v: boolean) => (v ? "3 connected" : "Off") },
    { k: "night", I: Moon, t: "Night light", s: (v: boolean) => (v ? "On until 7:00" : "Off") },
    { k: "focus", I: Focus, t: "Focus", s: (v: boolean) => (v ? "Quiet islands" : "Off") },
    { k: "mute", I: on.mute ? VolumeX : Volume2, t: "Mute", s: (v: boolean) => (v ? "Muted" : "Sound on") },
    { k: "battery", I: BatteryCharging, t: "Battery", s: () => "80% · Charging" },
  ];
  return (
    <div className="flex h-full flex-col gap-2.5">
      <div className="flex min-h-0 flex-1 gap-2.5">
        <VSlider value={72} icon={<Sun size={16} />} />
        <VSlider value={on.mute ? 0 : 64} icon={<Volume2 size={16} />} />
        <div className="grid flex-1 grid-cols-3 gap-2.5">
          {tiles.map(({ k, I, t, s }) => {
            const active = on[k];
            const green = k === "battery";
            return (
              <button
                key={k}
                onClick={(e) => {
                  e.stopPropagation();
                  if (k !== "battery") setOn((o) => ({ ...o, [k]: !o[k] }));
                }}
                className="flex flex-col items-start justify-between rounded-[16px] p-3 text-left transition-colors duration-300"
                style={{
                  background: active ? (green ? "color-mix(in srgb,#30d158 26%,transparent)" : "var(--is-tint)") : "var(--is-card2)",
                }}
              >
                <span
                  className="grid size-7 place-items-center rounded-[32%] transition-colors"
                  style={{ background: active ? (green ? "#30d158" : "var(--is-accent)") : "var(--is-card2)", color: active ? "#fff" : undefined }}
                >
                  <I size={15} />
                </span>
                <span className="leading-tight">
                  <span className="block text-[13.5px] font-semibold">{t}</span>
                  <span className="block text-[11.5px]" style={muted}>
                    {s(active)}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </div>
      <div className="relative grid h-[38px] grid-cols-3 rounded-[16px] p-1" style={{ background: "var(--is-card2)" }}>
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
            className="relative z-10 text-[12.5px] font-medium transition-colors"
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

function ClipboardPanel() {
  const [q, setQ] = useState("");
  const items = [
    { I: ClipboardIcon, t: "Standup moved to 3:30 pm, same link", s: "Text · just now", pin: true },
    { I: ImageIcon, t: "Screenshot · text found: “Invoice #2041”", s: "Picture · 2 min ago" },
    { I: Link2, t: "example.com/launch-plan", s: "Link · Open, copy clean" },
    { I: Palette, t: "#f5f5f7", s: "Colour · Copy as RGB", swatch: "#f5f5f7" },
  ].filter((i) => !q || i.t.toLowerCase().includes(q.toLowerCase()));
  return (
    <div className="grid h-full grid-cols-[1.5fr_1fr] gap-2.5">
      <Card className="flex flex-col gap-2 p-3">
        <label
          className="flex items-center gap-2 rounded-[16px] px-3 py-2 text-[12.5px]"
          style={{ background: "var(--is-card2)" }}
          onClick={(e) => e.stopPropagation()}
        >
          <Search size={14} style={faint} />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search, even text inside screenshots"
            className="w-full bg-transparent outline-none placeholder:opacity-60"
            style={{ color: "var(--is-fg)" }}
            aria-label="Search clipboard history"
          />
        </label>
        {items.map(({ I, t, s, pin, swatch }) => (
          <div key={t} className="flex items-center gap-2.5 rounded-[16px] px-2.5 py-[7px] transition hover:brightness-125" style={{ background: "var(--is-card2)" }}>
            {swatch ? <span className="size-[15px] rounded-[7px]" style={{ background: swatch }} /> : <I size={15} style={muted} />}
            <div className="min-w-0 flex-1 leading-tight">
              <div className="truncate text-[12.5px]">{t}</div>
              <div className="text-[10.5px]" style={faint}>
                {s}
              </div>
            </div>
            {pin && <Pin size={13} style={{ color: "var(--is-accent)" }} />}
          </div>
        ))}
        {items.length === 0 && (
          <div className="grid flex-1 place-items-center text-[12px]" style={faint}>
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
            <div key={n} className="flex flex-col items-center gap-1.5 rounded-[16px] px-1 py-3" style={{ background: "var(--is-card2)" }}>
              <I size={22} style={{ color: c }} />
              <span className="w-full truncate text-center text-[10.5px]">{n}</span>
            </div>
          ))}
        </div>
        <div className="grid flex-1 place-items-center rounded-[16px] border border-dashed text-center text-[11.5px]" style={{ borderColor: "var(--is-fg3)", ...faint }}>
          <span className="flex flex-col items-center gap-1">
            <Upload size={15} /> Drop files on the notch
          </span>
        </div>
      </Card>
    </div>
  );
}

/* ------------------------------------------------------------------ PDF Studio */

const PDF_TOOLS = ["Merge", "Split", "Compress", "Convert", "Organize", "Sign", "Protect", "Watermark", "OCR", "Compare", "Summarize", "Translate"];

function PdfPanel() {
  const [hover, setHover] = useState<string | null>(null);
  return (
    <div className="grid h-full grid-cols-[0.9fr_1.6fr] gap-2.5">
      <Card className="relative flex flex-col justify-end overflow-hidden p-4">
        <div className="absolute left-1/2 top-5 h-[120px] w-[150px] -translate-x-1/2">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="absolute h-[110px] w-[84px] rounded-[10px] bg-white shadow-[0_8px_24px_rgba(0,0,0,.35)]"
              style={{ left: 18 + i * 22, top: 8 - i * 4, transform: `rotate(${(i - 1) * 7}deg)`, zIndex: i }}
            >
              <div className="m-2 h-[5px] w-[60%] rounded-full bg-[#c9cbe0]" />
              {[0, 1, 2, 3, 4].map((r) => (
                <div key={r} className="mx-2 mt-1.5 h-[3px] rounded-full bg-[#e4e5f0]" style={{ width: `${70 - r * 7}%` }} />
              ))}
              <div className="mx-2 mt-2 h-[26px] rounded-full" style={{ background: i === 2 ? "var(--is-accent)" : "#eef0f7", opacity: i === 2 ? 0.75 : 1 }} />
            </div>
          ))}
        </div>
        <div className="relative">
          <div className="text-[15px] font-semibold">Open PDF</div>
          <div className="text-[11.5px]" style={muted}>
            A 1,500-page file opens at once
          </div>
        </div>
      </Card>
      <Card className="flex flex-col p-3">
        <div className="mb-2 flex items-center justify-between px-1">
          <Label>33 PDF tools</Label>
          <span className="text-[10.5px]" style={faint}>
            {hover ? `${hover}: drop a file` : "Drop a file on a tool"}
          </span>
        </div>
        <div className="grid flex-1 grid-cols-4 gap-2">
          {PDF_TOOLS.map((t) => (
            <div
              key={t}
              onMouseEnter={() => setHover(t)}
              onMouseLeave={() => setHover(null)}
              className="grid place-items-center rounded-[16px] text-[12.5px] font-medium transition-all duration-200 hover:-translate-y-0.5"
              style={{ background: hover === t ? "var(--is-tint)" : "var(--is-card2)", color: hover === t ? "var(--is-accent)" : undefined }}
            >
              {t}
            </div>
          ))}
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
  useEffect(() => {
    const id = window.setInterval(() => setN((x) => (x >= TRANSCRIPT.length ? 2 : x + 1)), 1900);
    return () => window.clearInterval(id);
  }, []);
  return (
    <div className="grid h-full grid-cols-[1.45fr_1fr] gap-2.5">
      <Card className="flex flex-col p-3.5">
        <div className="mb-2 flex items-center gap-2.5">
          <span className="size-2 rounded-full bg-[#ff453a]" style={{ animation: "pulse-soft 1.4s infinite" }} />
          <span className="text-[12.5px] font-semibold">Recording · Launch sync</span>
          <span className="ml-auto flex h-[16px] items-center gap-[2px]">
            {Array.from({ length: 18 }).map((_, i) => (
              <span
                key={i}
                className="block h-full w-[2px] origin-center rounded-full"
                style={{ background: "var(--is-accent)", animation: `eq ${0.6 + (i % 4) / 7}s ease-in-out ${i * 0.05}s infinite` }}
              />
            ))}
          </span>
        </div>
        <div className="flex flex-1 flex-col justify-end gap-1.5 overflow-hidden">
          {TRANSCRIPT.slice(0, n).map((l, i) => (
            <div key={i} className="flex gap-2.5 text-[12.5px] leading-snug" style={{ animation: i === n - 1 ? "float-y .6s ease-out 1" : undefined }}>
              <span className="w-[34px] shrink-0 font-mono text-[10.5px] leading-[18px]" style={faint}>
                {l.t}
              </span>
              <span>
                <b className="font-semibold" style={{ color: l.who === "You" ? "var(--is-accent)" : undefined }}>
                  {l.who}
                </b>{" "}
                <span style={muted}>{l.s}</span>
              </span>
            </div>
          ))}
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
        <div className="mt-auto flex items-center gap-1.5 text-[10.5px]" style={faint}>
          <Mic size={11} /> Transcribed on this PC by Whisper
        </div>
      </Card>
    </div>
  );
}

/* ------------------------------------------------------------------ Timer */

function TimerPanel() {
  const [s, setS] = useState(24 * 60 + 59);
  const [mascot, setMascot] = useState(0);
  const mascots = ["🍅", "🐢", "🐇", "🐱", "🦊", "🐧", "🚀"];
  useEffect(() => {
    const id = window.setInterval(() => setS((v) => (v <= 0 ? 25 * 60 : v - 1)), 1000);
    return () => window.clearInterval(id);
  }, []);
  const pct = 100 - (s / (25 * 60)) * 100;
  return (
    <div className="grid h-full grid-cols-[1.4fr_1fr] gap-2.5">
      <Card className="flex flex-col justify-center px-6">
        <div className="flex items-center gap-2 text-[12.5px]" style={muted}>
          <button onClick={(e) => (e.stopPropagation(), setMascot((m) => (m + 1) % mascots.length))} className="text-[18px]" aria-label="Change mascot">
            {mascots[mascot]}
          </button>
          Focus · session 3 of 4
        </div>
        <div className="mt-1 font-mono text-[64px] font-semibold leading-none tracking-tight tabular-nums">
          {String(Math.floor(s / 60)).padStart(2, "0")}:{String(s % 60).padStart(2, "0")}
        </div>
        <div className="relative mt-5 h-[8px] rounded-full" style={{ background: "var(--is-track)" }}>
          <div className="absolute inset-y-0 left-0 rounded-full transition-[width] duration-1000 ease-linear" style={{ width: `${pct}%`, background: "var(--is-accent)" }} />
          <span className="absolute -top-[22px] text-[16px] transition-[left] duration-1000 ease-linear" style={{ left: `calc(${pct}% - 9px)` }}>
            {mascots[mascot]}
          </span>
        </div>
      </Card>
      <Card className="flex flex-col p-3.5">
        <Label>This week</Label>
        <div className="mt-3 flex flex-1 items-end gap-2">
          {[3, 5, 2, 6, 4, 7, 3].map((h, i) => (
            <div key={i} className="flex flex-1 flex-col items-center gap-1.5">
              <div className="w-full rounded-full" style={{ height: `${h * 12}px`, background: i === 5 ? "var(--is-accent)" : "var(--is-card2)" }} />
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

function DesktopsPanel() {
  const [cur, setCur] = useState(0);
  const desks = [
    { n: "Work", w: [[8, 10, 50, 46], [44, 30, 48, 52]] },
    { n: "Design", w: [[10, 14, 80, 64]] },
    { n: "Music", w: [[20, 20, 40, 40], [56, 12, 34, 30], [56, 48, 34, 34]] },
  ];
  return (
    <div className="grid h-full grid-cols-3 gap-2.5">
      {desks.map((d, i) => (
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
              <span className="rounded-[7px] px-1.5 py-0.5 text-[10px] text-white" style={{ background: "var(--is-accent)" }}>
                Current
              </span>
            )}
          </div>
          <div className="relative flex-1 overflow-hidden rounded-[10px]" style={{ background: "linear-gradient(135deg,#1c1c1e55,#2c2c2e55)" }}>
            {d.w.map(([x, y, w, h], j) => (
              <div
                key={j}
                className={clsx("absolute rounded-full shadow-[0_4px_12px_rgba(0,0,0,.3)]")}
                style={{ left: `${x}%`, top: `${y}%`, width: `${w}%`, height: `${h}%`, background: "var(--is-solid)", boxShadow: "inset 0 0 0 1px var(--is-line)" }}
              >
                <div className="h-[6px] rounded-t-[3px]" style={{ background: "var(--is-card2)" }} />
              </div>
            ))}
          </div>
          <div className="text-[11px]" style={faint}>
            {d.w.length} windows · click to jump, drag to move
          </div>
        </button>
      ))}
    </div>
  );
}

export function PanelBody({ tab }: { tab: PanelTab }) {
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
  }
}
