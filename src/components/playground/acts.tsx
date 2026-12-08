"use client";

import { useEffect, useState } from "react";
import {
  AlarmClock,
  BatteryCharging,
  Bot,
  CalendarDays,
  Check,
  CloudSun,
  Download,
  FileUp,
  FolderOpen,
  Headphones,
  MessageSquare,
  Mic,
  MicOff,
  Moon,
  Pause,
  Phone,
  PhoneOff,
  Play,
  SkipBack,
  SkipForward,
  Terminal,
  Volume2,
  Zap,
} from "lucide-react";
import { CoverArt, Slider, Spectrum, fmtDate, fmtTime, useNow } from "@/components/island/ui";
import { PixelPet } from "@/components/island/PixelPet";
import { BOT_SCRIPT, BotCard } from "@/components/island/AgentBot";

// Everything the playground island can show. Each activity has a compact form (the pill) and an expanded
// form (hover), a size for each, and the colour it throws into the room.

export type ActId = "idle" | "music" | "timer" | "call" | "download" | "message" | "claude" | "bot" | "charging" | "focus" | "buds" | "volume" | "file";

export type ActSpec = {
  id: ActId;
  label: string;
  Icon: typeof Zap;
  color: string;
  room: [string, string];
  compact: [number, number];
  expanded: [number, number];
  /** Transient activities show for a moment, then the island goes back to what it was doing. */
  transient?: number;
};

export const ACTS: Record<ActId, ActSpec> = {
  idle: { id: "idle", label: "Resting", Icon: CloudSun, color: "#c7c7cc", room: ["#3a3a3f", "#1c1c1e"], compact: [250, 46], expanded: [460, 156] },
  music: { id: "music", label: "Music", Icon: Play, color: "#8e8e93", room: ["#5a3a4c", "#3a2a30"], compact: [350, 48], expanded: [560, 206] },
  timer: { id: "timer", label: "Focus", Icon: AlarmClock, color: "#ff6b6b", room: ["#5a2a2c", "#341a1c"], compact: [290, 48], expanded: [460, 168] },
  call: { id: "call", label: "Call", Icon: Phone, color: "#30d158", room: ["#1e4a2c", "#16301e"], compact: [400, 60], expanded: [480, 168] },
  download: { id: "download", label: "Download", Icon: Download, color: "#e5e5ea", room: ["#4a4a50", "#2c2c2e"], compact: [360, 48], expanded: [460, 140] },
  message: { id: "message", label: "Message", Icon: MessageSquare, color: "#30d158", room: ["#1e4a2c", "#2c2c2e"], compact: [420, 66], expanded: [480, 150], transient: 5200 },
  claude: { id: "claude", label: "Claude Code", Icon: Terminal, color: "#e88a63", room: ["#5a3a26", "#3a2618"], compact: [440, 104], expanded: [460, 150] },
  bot: { id: "bot", label: "Agent Bot", Icon: Bot, color: "#e8f7ff", room: ["#2f4550", "#1a2328"], compact: [480, 100], expanded: [480, 100], transient: 8200 },
  charging: { id: "charging", label: "Charge", Icon: BatteryCharging, color: "#30d158", room: ["#1e4a2c", "#16301e"], compact: [290, 48], expanded: [420, 110], transient: 3800 },
  focus: { id: "focus", label: "Focus mode", Icon: Moon, color: "#c7c7cc", room: ["#3c3852", "#232326"], compact: [280, 48], expanded: [420, 110], transient: 3800 },
  buds: { id: "buds", label: "Earbuds", Icon: Headphones, color: "#f5f5f7", room: ["#4a4a50", "#2c2c2e"], compact: [350, 48], expanded: [440, 150], transient: 4600 },
  volume: { id: "volume", label: "Volume", Icon: Volume2, color: "#f5f5f7", room: ["#4a4a50", "#2c2c2e"], compact: [340, 48], expanded: [340, 48], transient: 1600 },
  file: { id: "file", label: "Shelf", Icon: FileUp, color: "#ffd166", room: ["#5a4a22", "#3a3016"], compact: [400, 66], expanded: [400, 66], transient: 4200 },
};

/** The activities on the dock, in order. */
export const DOCK: ActId[] = ["bot", "music", "timer", "call", "download", "message", "claude", "charging", "focus", "buds"];

const dim = { color: "var(--is-fg2)" } as const;
const faint = { color: "var(--is-fg3)" } as const;

const Btn = ({ children, onClick, tone, label, wide }: { children: React.ReactNode; onClick?: () => void; tone?: string; label: string; wide?: boolean }) => (
  <button
    aria-label={label}
    onClick={(e) => {
      e.stopPropagation();
      onClick?.();
    }}
    className={`grid h-9 place-items-center rounded-full text-[13px] font-semibold transition hover:brightness-125 active:scale-95 ${wide ? "flex-1 px-4" : "w-9"}`}
    style={tone ? { background: tone, color: "#fff" } : { background: "var(--is-card2)" }}
  >
    {children}
  </button>
);

/* ------------------------------------------------------------------ shared live values */

export function useCountdown(running: boolean, from = 25 * 60) {
  const [s, setS] = useState(from);
  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => setS((v) => (v <= 0 ? from : v - 1)), 1000);
    return () => window.clearInterval(id);
  }, [running, from]);
  return [s, setS] as const;
}

export const mmss = (s: number) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

/* ------------------------------------------------------------------ the shared state the forms read */

export type Live = {
  playing: boolean;
  setPlaying: (v: boolean) => void;
  pos: number;
  setPos: (v: number) => void;
  timer: number;
  timerRunning: boolean;
  setTimerRunning: (v: boolean) => void;
  resetTimer: () => void;
  dl: number;
  call: "ringing" | "on" | "ended";
  setCall: (v: "ringing" | "on" | "ended") => void;
  callSecs: number;
  muted: boolean;
  setMuted: (v: boolean) => void;
  claude: null | "allow" | "deny";
  setClaude: (v: null | "allow" | "deny") => void;
  volume: number;
  file: { name: string; size: string } | null;
  dismiss: () => void;
};

const LYRIC = ["City lights are humming low", "every signal turning gold", "we were racing with the dawn", "holding on, holding on", "top of the screen, top of the world"];

/* ------------------------------------------------------------------ compact forms */

export function Compact({ id, live }: { id: ActId; live: Live }) {
  const now = useNow();
  const row = "flex h-full w-full items-center gap-3 px-4";
  switch (id) {
    case "idle":
      return (
        <div className={`${row} justify-between`}>
          <span className="text-[15px] font-semibold tabular-nums">{fmtTime(now)}</span>
          <PixelPet kind="cat" px={2} track={70} />
          <span className="flex items-center gap-1.5 text-[14px] font-semibold">
            <CloudSun size={16} /> 18°
          </span>
        </div>
      );
    case "music":
      return (
        <div className={`${row} pl-2.5`}>
          <CoverArt size={32} className="!rounded-[10px]" />
          <div className="min-w-0 flex-1 leading-tight">
            <div className="truncate text-[13.5px] font-semibold">Neon Avenue</div>
            <div className="truncate text-[11.5px]" style={dim}>
              Night Shift
            </div>
          </div>
          <Spectrum playing={live.playing} bars={6} />
        </div>
      );
    case "timer":
      return (
        <div className={`${row} justify-between`}>
          <span className="flex items-center gap-2 text-[13px]" style={dim}>
            <span className="text-[16px]">🍅</span> Focus
          </span>
          <span className="font-mono text-[17px] font-semibold tabular-nums">{mmss(live.timer)}</span>
        </div>
      );
    case "call":
      if (live.call === "ringing")
        return (
          <div className={`${row} pl-3`}>
            <span className="grid size-10 place-items-center rounded-[32%] bg-[linear-gradient(135deg,#c7c7cc,#8e8e93)] text-[14px] font-bold text-white">PR</span>
            <div className="min-w-0 flex-1 leading-tight">
              <div className="text-[14px] font-semibold">Priya</div>
              <div className="text-[12px]" style={dim}>
                Teams call
              </div>
            </div>
            <Btn label="Decline" tone="#ff453a" onClick={() => live.setCall("ended")}>
              <PhoneOff size={16} />
            </Btn>
            <Btn label="Accept" tone="#30d158" onClick={() => live.setCall("on")}>
              <Phone size={16} />
            </Btn>
          </div>
        );
      return (
        <div className={`${row} justify-between`}>
          <span className="flex items-center gap-2 text-[13px] text-[#30d158]">
            <Phone size={15} /> {live.call === "ended" ? "Call ended" : "Priya"}
          </span>
          <Spectrum playing={live.call === "on" && !live.muted} bars={7} color="#30d158" />
          <span className="font-mono text-[14px] tabular-nums">{mmss(live.callSecs)}</span>
        </div>
      );
    case "download":
      return (
        <div className={row}>
          <Download size={17} style={{ color: "#e5e5ea" }} />
          <span className="min-w-0 flex-1 truncate text-[13.5px] font-semibold">{live.dl >= 100 ? "report.pdf downloaded" : "report.pdf"}</span>
          <span className="font-mono text-[13px] tabular-nums" style={dim}>
            {live.dl >= 100 ? <Check size={16} className="text-[#30d158]" /> : `${Math.round(live.dl)}%`}
          </span>
        </div>
      );
    case "message":
      return (
        <div className={row}>
          <span className="grid size-10 shrink-0 place-items-center rounded-[32%] bg-[#30d158] text-white">
            <MessageSquare size={18} />
          </span>
          <div className="min-w-0 flex-1 leading-tight">
            <div className="text-[14px] font-semibold">Sam</div>
            <div className="truncate text-[12.5px]" style={dim}>
              Running 5 min late, start without me
            </div>
          </div>
          <span className="rounded-full px-2.5 py-1 text-[11px] font-semibold" style={{ background: "var(--is-card2)" }}>
            now
          </span>
        </div>
      );
    case "claude":
      return (
        <div className="flex h-full w-full flex-col justify-center gap-2.5 px-4">
          <div className="flex items-center gap-2.5">
            <span className="grid size-8 place-items-center rounded-[32%] bg-[#d97757]/25 text-[#e88a63]">
              <Terminal size={16} />
            </span>
            <div className="min-w-0 flex-1 leading-tight">
              <div className="text-[13.5px] font-semibold">{live.claude ? (live.claude === "allow" ? "Allowed. Claude carries on." : "Denied.") : "Claude wants to run a command"}</div>
              <div className="truncate font-mono text-[11.5px]" style={dim}>
                npm test -- --watch=false
              </div>
            </div>
          </div>
          {!live.claude && (
            <div className="flex gap-2">
              <Btn label="Deny" wide onClick={() => live.setClaude("deny")}>
                Deny
              </Btn>
              <Btn label="Allow" wide tone="var(--is-accent)" onClick={() => live.setClaude("allow")}>
                Allow
              </Btn>
            </div>
          )}
        </div>
      );
    case "charging":
      return (
        <div className={`${row} justify-between`}>
          <span className="flex items-center gap-2 text-[13.5px] font-semibold text-[#30d158]">
            <Zap size={16} className="fill-current" /> Charging
          </span>
          <span className="text-[15px] font-bold text-[#30d158]">80%</span>
        </div>
      );
    case "focus":
      return (
        <div className={`${row} justify-between`}>
          <span className="flex items-center gap-2 text-[13.5px] font-semibold" style={{ color: "#b4a6ff" }}>
            <Moon size={16} className="fill-current" /> Focus
          </span>
          <span className="text-[12.5px]" style={dim}>
            On
          </span>
        </div>
      );
    case "buds":
      return (
        <div className={row}>
          <Headphones size={18} style={{ color: "#f5f5f7" }} />
          <span className="flex-1 text-[13.5px] font-semibold">Buds Pro</span>
          {[82, 79].map((b, i) => (
            <span key={i} className="flex items-center gap-1 text-[11.5px]" style={dim}>
              {i ? "R" : "L"}
              <span className="h-[6px] w-[22px] overflow-hidden rounded-full" style={{ background: "var(--is-track)" }}>
                <span className="block h-full rounded-full bg-[#30d158]" style={{ width: `${b}%` }} />
              </span>
            </span>
          ))}
        </div>
      );
    case "volume":
      return (
        <div className={`${row} gap-3.5`}>
          <Volume2 size={18} style={{ color: "var(--is-accent)" }} />
          <div className="relative h-[7px] flex-1 overflow-hidden rounded-full" style={{ background: "var(--is-track)" }}>
            <div
              className="absolute inset-y-0 left-0 rounded-full transition-[width] duration-200 ease-out"
              style={{ width: `${live.volume}%`, background: "linear-gradient(90deg,#f5f5f7,var(--is-accent),#8e8e93)" }}
            />
          </div>
          <span className="w-10 text-right font-mono text-[13px] tabular-nums">{live.volume}%</span>
        </div>
      );
    case "bot":
      return <BotAct />;
    case "file":
      return (
        <div className={row}>
          <span className="grid size-10 shrink-0 place-items-center rounded-[32%] bg-[#ffd166]/20 text-[#ffd166]">
            <FileUp size={18} />
          </span>
          <div className="min-w-0 flex-1 leading-tight">
            <div className="truncate text-[14px] font-semibold">{live.file?.name ?? "report.pdf"}</div>
            <div className="text-[12px]" style={dim}>
              On the shelf{live.file?.size ? ` · ${live.file.size}` : ""} · drag it out anywhere
            </div>
          </div>
        </div>
      );
  }
}

/* ------------------------------------------------------------------ expanded forms (on hover) */

export function Expanded({ id, live }: { id: ActId; live: Live }) {
  const now = useNow();
  switch (id) {
    case "idle":
      return (
        <div className="flex h-full items-center gap-6 px-6">
          <div>
            <div className="text-[46px] font-semibold leading-none tracking-tight tabular-nums">{fmtTime(now)}</div>
            <div className="mt-2 text-[13px]" style={dim}>
              {fmtDate(now)}
            </div>
          </div>
          <div className="ml-auto grid gap-2 text-[13px]">
            <span className="flex items-center gap-2 rounded-[14px] px-3 py-2" style={{ background: "var(--is-card2)" }}>
              <CloudSun size={16} className="text-[#ffd166]" /> 18° Clear · Lisbon
            </span>
            <span className="flex items-center gap-2 rounded-[14px] px-3 py-2" style={{ background: "var(--is-card2)" }}>
              <CalendarDays size={16} style={{ color: "var(--is-accent)" }} /> Design review · 15:30
            </span>
          </div>
        </div>
      );
    case "music": {
      const total = 224;
      const cur = Math.round((live.pos / 100) * total);
      const t = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
      const line = Math.floor(live.pos / 20) % LYRIC.length;
      return (
        <div className="flex h-full items-center gap-5 px-5">
          <CoverArt size={150} className="!rounded-[22px] shadow-[0_20px_40px_-12px_rgba(142,142,147,.55)]" />
          <div className="min-w-0 flex-1">
            <div className="flex items-start justify-between">
              <div className="min-w-0">
                <div className="truncate text-[20px] font-semibold">Neon Avenue</div>
                <div className="text-[14px]" style={dim}>
                  Night Shift
                </div>
              </div>
              <Spectrum playing={live.playing} bars={8} className="h-[18px]" />
            </div>
            <div className="mt-2 truncate text-[12.5px] italic" style={faint}>
              “{LYRIC[line]}”
            </div>
            <Slider value={live.pos} onChange={live.setPos} className="mt-4" />
            <div className="mt-1.5 flex justify-between font-mono text-[11px] tabular-nums" style={faint}>
              <span>{t(cur)}</span>
              <span>-{t(total - cur)}</span>
            </div>
            <div className="mt-2 flex items-center justify-center gap-3">
              <Btn label="Previous" onClick={() => live.setPos(0)}>
                <SkipBack size={16} />
              </Btn>
              <button
                aria-label={live.playing ? "Pause" : "Play"}
                onClick={(e) => {
                  e.stopPropagation();
                  live.setPlaying(!live.playing);
                }}
                className="grid size-12 place-items-center rounded-full text-white transition hover:scale-105 active:scale-95"
                style={{ background: "var(--is-accent)" }}
              >
                {live.playing ? <Pause size={20} /> : <Play size={20} className="translate-x-px" />}
              </button>
              <Btn label="Next" onClick={() => live.setPos(Math.min(100, live.pos + 15))}>
                <SkipForward size={16} />
              </Btn>
            </div>
          </div>
        </div>
      );
    }
    case "timer":
      return (
        <div className="flex h-full flex-col justify-center px-6">
          <div className="flex items-center justify-between">
            <span className="text-[13px]" style={dim}>
              🍅 Focus · session 3 of 4
            </span>
            <span className="flex gap-2">
              <Btn label={live.timerRunning ? "Pause" : "Resume"} onClick={() => live.setTimerRunning(!live.timerRunning)}>
                {live.timerRunning ? <Pause size={15} /> : <Play size={15} />}
              </Btn>
              <Btn label="Reset" onClick={live.resetTimer}>
                <AlarmClock size={15} />
              </Btn>
            </span>
          </div>
          <div className="mt-1 font-mono text-[56px] font-semibold leading-none tracking-tight tabular-nums">{mmss(live.timer)}</div>
          <div className="mt-4 h-[7px] overflow-hidden rounded-full" style={{ background: "var(--is-track)" }}>
            <div className="h-full rounded-full transition-[width] duration-1000 ease-linear" style={{ width: `${100 - (live.timer / 1500) * 100}%`, background: "linear-gradient(90deg,#ff6b6b,#d1d1d6)" }} />
          </div>
        </div>
      );
    case "call":
      return (
        <div className="flex h-full items-center gap-5 px-6">
          <span className="grid size-16 shrink-0 place-items-center rounded-[32%] bg-[linear-gradient(135deg,#c7c7cc,#8e8e93)] text-[20px] font-bold text-white">PR</span>
          <div className="min-w-0 flex-1">
            <div className="text-[18px] font-semibold">Priya</div>
            <div className="text-[13px]" style={dim}>
              {live.call === "ringing" ? "Teams call · ringing" : live.call === "on" ? `On the call · ${mmss(live.callSecs)}` : "Call ended"}
            </div>
            <div className="mt-3 flex gap-2">
              {live.call === "ringing" ? (
                <>
                  <Btn label="Decline" wide tone="#ff453a" onClick={() => live.setCall("ended")}>
                    Decline
                  </Btn>
                  <Btn label="Accept" wide tone="#30d158" onClick={() => live.setCall("on")}>
                    Accept
                  </Btn>
                </>
              ) : live.call === "on" ? (
                <>
                  <Btn label={live.muted ? "Unmute" : "Mute"} onClick={() => live.setMuted(!live.muted)}>
                    {live.muted ? <MicOff size={15} className="text-[#ff453a]" /> : <Mic size={15} />}
                  </Btn>
                  <Btn label="Record" wide>
                    <span className="flex items-center gap-1.5">
                      <span className="size-2 rounded-full bg-[#ff453a]" /> Record?
                    </span>
                  </Btn>
                  <Btn label="End call" tone="#ff453a" onClick={() => live.setCall("ended")}>
                    <PhoneOff size={15} />
                  </Btn>
                </>
              ) : null}
            </div>
          </div>
        </div>
      );
    case "download":
      return (
        <div className="flex h-full flex-col justify-center gap-3 px-6">
          <div className="flex items-center gap-3">
            <span className="grid size-10 place-items-center rounded-[32%] bg-[#e5e5ea]/20 text-[#e5e5ea]">
              <Download size={18} />
            </span>
            <div className="min-w-0 flex-1 leading-tight">
              <div className="text-[15px] font-semibold">report.pdf</div>
              <div className="text-[12px]" style={dim}>
                {live.dl >= 100 ? "2.4 MB · Downloads" : `${(2.4 * live.dl / 100).toFixed(1)} of 2.4 MB`}
              </div>
            </div>
            {live.dl >= 100 && (
              <span className="flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[12px] font-semibold" style={{ background: "var(--is-card2)" }}>
                <FolderOpen size={13} /> Show
              </span>
            )}
          </div>
          <div className="h-[7px] overflow-hidden rounded-full" style={{ background: "var(--is-track)" }}>
            <div className="h-full rounded-full bg-[#e5e5ea] transition-[width] duration-300" style={{ width: `${live.dl}%` }} />
          </div>
        </div>
      );
    case "message":
      return (
        <div className="flex h-full flex-col justify-center gap-3 px-5">
          <div className="flex items-center gap-3">
            <span className="grid size-10 place-items-center rounded-[32%] bg-[#30d158] text-white">
              <MessageSquare size={18} />
            </span>
            <div className="leading-tight">
              <div className="text-[15px] font-semibold">Sam</div>
              <div className="text-[12px]" style={dim}>
                Messages · now
              </div>
            </div>
          </div>
          <div className="text-[14px]">Running 5 min late, start without me 🙏</div>
          <div className="flex gap-2">
            {["On it 👍", "No worries", "Reply…"].map((r) => (
              <span key={r} className="rounded-full px-3 py-1.5 text-[12px]" style={{ background: "var(--is-card2)" }}>
                {r}
              </span>
            ))}
          </div>
        </div>
      );
    case "claude":
      return <Compact id="claude" live={live} />;
    case "charging":
      return (
        <div className="flex h-full items-center gap-5 px-6">
          <Zap size={34} className="fill-[#30d158] text-[#30d158]" />
          <div className="flex-1">
            <div className="text-[30px] font-bold leading-none text-[#30d158]">80%</div>
            <div className="mt-1 text-[12.5px]" style={dim}>
              Charging · full in 35 min
            </div>
          </div>
        </div>
      );
    case "focus":
      return (
        <div className="flex h-full items-center gap-5 px-6">
          <Moon size={30} className="fill-[#b4a6ff] text-[#b4a6ff]" />
          <div>
            <div className="text-[18px] font-semibold">Focus is on</div>
            <div className="text-[12.5px]" style={dim}>
              Quiet islands until you turn it off
            </div>
          </div>
        </div>
      );
    case "buds":
      return (
        <div className="flex h-full items-center gap-5 px-6">
          <Headphones size={34} style={{ color: "#f5f5f7" }} />
          <div className="grid flex-1 grid-cols-3 gap-3">
            {[
              ["Left", 82],
              ["Right", 79],
              ["Case", 54],
            ].map(([l, b]) => (
              <div key={l as string} className="rounded-[16px] p-3 text-center" style={{ background: "var(--is-card2)" }}>
                <div className="text-[18px] font-semibold">{b}%</div>
                <div className="text-[11.5px]" style={dim}>
                  {l}
                </div>
              </div>
            ))}
          </div>
        </div>
      );
    case "volume":
    case "file":
    case "bot":
      return <Compact id={id} live={live} />;
  }
}

// Each time the bot is called up it says the next thing in the script.
let botTurn = 0;
const nextBotTurn = () => botTurn++ % BOT_SCRIPT.length;

function BotAct() {
  const [i] = useState(nextBotTurn);
  return <BotCard index={i} />;
}

/** A tiny form for the second bubble when two activities run at once. */
export function Bubble({ id, live }: { id: ActId; live: Live }) {
  if (id === "timer") return <span className="font-mono text-[12.5px] font-semibold tabular-nums">{mmss(live.timer)}</span>;
  if (id === "music") return <Spectrum playing={live.playing} bars={5} />;
  if (id === "call") return <Phone size={16} className="text-[#30d158]" />;
  if (id === "download") return <span className="font-mono text-[12px] tabular-nums">{Math.round(live.dl)}%</span>;
  const A = ACTS[id];
  return <A.Icon size={16} style={{ color: A.color }} />;
}

/** Self-running live values for decorative islands (the hero's satellites). Buttons inside still work. */
export function useDemoLive(): Live {
  const [playing, setPlaying] = useState(true);
  const [pos, setPos] = useState(38);
  const [timer, setTimer] = useState(24 * 60 + 12);
  const [timerRunning, setTimerRunning] = useState(true);
  const [dl, setDl] = useState(18);
  const [call, setCall] = useState<Live["call"]>("ringing");
  const [callSecs, setCallSecs] = useState(0);
  const [muted, setMuted] = useState(false);
  const [claude, setClaude] = useState<Live["claude"]>(null);
  useEffect(() => {
    const id = window.setInterval(() => {
      setPos((p) => (p >= 99 ? 0 : p + 0.6));
      setDl((d) => (d >= 100 ? 6 : d + 1.4));
    }, 400);
    return () => window.clearInterval(id);
  }, []);
  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => setTimer((s) => (s <= 0 ? 1500 : s - 1)), 1000);
    return () => window.clearInterval(id);
  }, [timerRunning]);
  useEffect(() => {
    if (call !== "on") return;
    const id = window.setInterval(() => setCallSecs((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [call]);
  // Answered things reset after a moment, so the hero always has something to press.
  useEffect(() => {
    if (call === "ringing" && claude === null) return;
    const t = window.setTimeout(() => {
      setCall("ringing");
      setCallSecs(0);
      setClaude(null);
    }, 6000);
    return () => window.clearTimeout(t);
  }, [call, claude]);
  return {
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
    volume: 64,
    file: null,
    dismiss: () => {},
  };
}
