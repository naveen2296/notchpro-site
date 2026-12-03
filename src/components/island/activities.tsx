"use client";

import { useEffect, useState } from "react";
import {
  AlarmClock,
  CalendarDays,
  FileText,
  Mic,
  ArrowDown,
  BatteryCharging,
  Check,
  Cloud,
  CloudSun,
  Cpu,
  FolderOpen,
  HardDrive,
  Lock,
  MessageSquare,
  Terminal,
  Timer,
  Volume2,
} from "lucide-react";
import { Bar, CoverArt, Spectrum, fmtShortDate, fmtTime, useNow } from "./ui";
import { PixelPet } from "./PixelPet";

export type ActivityKind =
  | "time"
  | "date"
  | "weather"
  | "battery"
  | "timeweather"
  | "cpu"
  | "cat"
  | "dog"
  | "bunny"
  | "music"
  | "timer"
  | "download"
  | "approval"
  | "usb"
  | "volume"
  | "charging"
  | "caps"
  | "message"
  | "shell"
  | "reminder";

export type Notice = { title: string; message?: string; accent?: string; icon?: "check" | "terminal" | "message" | "calendar" | "mic" | "pdf" };

/** The collapsed island's size for each activity, in px (the app grows the pill to fit what it shows). */
export const ACTIVITY_SIZE: Record<ActivityKind | "notice", { w: number; h: number }> = {
  time: { w: 190, h: 34 },
  date: { w: 200, h: 34 },
  weather: { w: 180, h: 34 },
  battery: { w: 180, h: 34 },
  timeweather: { w: 250, h: 34 },
  cpu: { w: 190, h: 34 },
  cat: { w: 220, h: 34 },
  dog: { w: 220, h: 34 },
  bunny: { w: 200, h: 34 },
  music: { w: 300, h: 40 },
  timer: { w: 250, h: 40 },
  download: { w: 330, h: 60 },
  approval: { w: 390, h: 98 },
  usb: { w: 340, h: 60 },
  volume: { w: 300, h: 46 },
  charging: { w: 260, h: 40 },
  caps: { w: 220, h: 40 },
  message: { w: 370, h: 64 },
  shell: { w: 330, h: 54 },
  reminder: { w: 360, h: 60 },
  notice: { w: 370, h: 64 },
};

const Row = ({ children, className = "" }: { children: React.ReactNode; className?: string }) => (
  <div className={`flex h-full w-full items-center gap-3 px-4 ${className}`}>{children}</div>
);

function Countdown({ from = 25 * 60 }: { from?: number }) {
  const [s, setS] = useState(from - 1);
  useEffect(() => {
    const id = window.setInterval(() => setS((v) => (v <= 0 ? from : v - 1)), 1000);
    return () => window.clearInterval(id);
  }, [from]);
  return (
    <span className="font-mono tabular-nums">
      {String(Math.floor(s / 60)).padStart(2, "0")}:{String(s % 60).padStart(2, "0")}
    </span>
  );
}

function useRamp(ms = 3200, cap = 100) {
  const [v, setV] = useState(8);
  useEffect(() => {
    const step = 100 / (ms / 120);
    const id = window.setInterval(() => setV((x) => Math.min(cap, x + step)), 120);
    return () => window.clearInterval(id);
  }, [ms, cap]);
  return v;
}

function DownloadActivity() {
  const v = useRamp(2600);
  const done = v >= 100;
  return (
    <Row>
      <span
        className="grid size-9 shrink-0 place-items-center rounded-[32%]"
        style={{ background: done ? "color-mix(in srgb, #30d158 22%, transparent)" : "var(--is-tint)", color: done ? "#30d158" : "var(--is-accent)" }}
      >
        {done ? <Check size={18} /> : <ArrowDown size={18} />}
      </span>
      <div className="min-w-0 flex-1">
        <div className="truncate text-[14px] font-semibold">report.pdf</div>
        {done ? (
          <div className="text-[12px]" style={{ color: "var(--is-fg2)" }}>
            Downloaded · 2.4 MB
          </div>
        ) : (
          <Bar value={v} className="mt-1.5" />
        )}
      </div>
      {done && (
        <span className="flex items-center gap-1 rounded-[12px] px-2 py-1 text-[11px]" style={{ background: "var(--is-card2)" }}>
          <FolderOpen size={12} /> Show
        </span>
      )}
    </Row>
  );
}

function ApprovalActivity() {
  const [answer, setAnswer] = useState<null | "allow" | "deny">(null);
  return (
    <div className="flex h-full w-full flex-col justify-center gap-2.5 px-4">
      <div className="flex items-center gap-2.5">
        <span className="grid size-7 place-items-center rounded-[32%] bg-[#d97757]/20 text-[#e88a63]">
          <Terminal size={15} />
        </span>
        <div className="min-w-0 flex-1 leading-tight">
          <div className="text-[13px] font-semibold">Claude wants to run a command</div>
          <div className="truncate font-mono text-[11.5px]" style={{ color: "var(--is-fg2)" }}>
            npm test -- --watch=false
          </div>
        </div>
      </div>
      {answer ? (
        <div className="flex h-[30px] items-center gap-2 text-[12.5px]" style={{ color: answer === "allow" ? "#30d158" : "var(--is-fg2)" }}>
          <Check size={14} /> {answer === "allow" ? "Allowed. Claude carries on." : "Denied. Claude will ask another way."}
        </div>
      ) : (
        <div className="flex gap-2">
          <button
            onClick={(e) => {
              e.stopPropagation();
              setAnswer("deny");
            }}
            className="h-[30px] flex-1 rounded-[12px] text-[12.5px] font-medium transition hover:brightness-125"
            style={{ background: "var(--is-card2)" }}
          >
            Deny
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              setAnswer("allow");
            }}
            className="h-[30px] flex-1 rounded-[12px] text-[12.5px] font-semibold text-white transition hover:brightness-110"
            style={{ background: "var(--is-accent)" }}
          >
            Allow
          </button>
        </div>
      )}
    </div>
  );
}

function UsbActivity() {
  const [ejected, setEjected] = useState(false);
  return (
    <Row>
      <span className="grid size-9 shrink-0 place-items-center rounded-[32%]" style={{ background: "var(--is-tint)", color: "var(--is-accent)" }}>
        <HardDrive size={18} />
      </span>
      <div className="min-w-0 flex-1">
        <div className="text-[14px] font-semibold">{ejected ? "Safe to remove" : "USB drive (E:)"}</div>
        <div className="text-[12px]" style={{ color: "var(--is-fg2)" }}>
          {ejected ? "You can unplug it now" : "58.2 GB free of 64 GB"}
        </div>
      </div>
      {!ejected && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            setEjected(true);
          }}
          className="rounded-[12px] px-3 py-1.5 text-[12px] font-semibold text-white"
          style={{ background: "var(--is-accent)" }}
        >
          Eject
        </button>
      )}
    </Row>
  );
}

function VolumeHud() {
  const [v, setV] = useState(40);
  useEffect(() => {
    let up = true;
    const id = window.setInterval(() => {
      setV((x) => {
        if (x >= 82) up = false;
        if (x <= 30) up = true;
        return x + (up ? 6 : -6);
      });
    }, 420);
    return () => window.clearInterval(id);
  }, []);
  return (
    <Row className="gap-3.5">
      <Volume2 size={18} style={{ color: "var(--is-accent)" }} />
      <div className="relative h-[6px] flex-1 overflow-hidden rounded-full" style={{ background: "var(--is-track)" }}>
        <div
          className="absolute inset-y-0 left-0 rounded-full transition-[width] duration-300 ease-out"
          style={{
            width: `${v}%`,
            background: "linear-gradient(90deg,#6ef5ff,var(--is-accent),#ff5ac8)",
            backgroundSize: "200% 100%",
            animation: "aurora-pan 2.4s ease-in-out infinite alternate",
          }}
        />
      </div>
      <span className="w-9 text-right font-mono text-[13px] tabular-nums">{v}%</span>
    </Row>
  );
}

function ReminderActivity() {
  const [state, setState] = useState<"due" | "snoozed" | "done">("due");
  return (
    <Row>
      <span className="grid size-9 shrink-0 place-items-center rounded-[32%]" style={{ background: "color-mix(in srgb,#ffd60a 20%,transparent)", color: "#ffd60a" }}>
        {state === "done" ? <Check size={18} /> : <AlarmClock size={18} />}
      </span>
      <div className="min-w-0 flex-1 leading-tight">
        <div className="truncate text-[14px] font-semibold">Call Sam</div>
        <div className="text-[12px]" style={{ color: "var(--is-fg2)" }}>
          {state === "due" ? "Now · from “call Sam tomorrow 9am”" : state === "snoozed" ? "Snoozed for 10 minutes" : "Done. Nice."}
        </div>
      </div>
      {state === "due" && (
        <span className="flex gap-1.5">
          <button onClick={(e) => (e.stopPropagation(), setState("snoozed"))} className="rounded-[12px] px-2 py-1 text-[11.5px]" style={{ background: "var(--is-card2)" }}>
            Snooze
          </button>
          <button onClick={(e) => (e.stopPropagation(), setState("done"))} className="rounded-[12px] px-2 py-1 text-[11.5px] font-semibold text-white" style={{ background: "var(--is-accent)" }}>
            Done
          </button>
        </span>
      )}
    </Row>
  );
}

function ShellActivity() {
  // Like the app: a command still running after 10 s becomes an activity, then ends with a notice.
  const v = useRamp(4200);
  const done = v >= 100;
  const secs = Math.round(12 + (v / 100) * 30);
  return (
    <Row>
      <span
        className="grid size-8 shrink-0 place-items-center rounded-[32%]"
        style={{ background: done ? "color-mix(in srgb,#30d158 22%,transparent)" : "color-mix(in srgb,#28e6d2 20%,transparent)", color: done ? "#30d158" : "#28e6d2" }}
      >
        {done ? <Check size={16} /> : <Terminal size={16} />}
      </span>
      <div className="min-w-0 flex-1 leading-tight">
        <div className="truncate text-[13px] font-semibold">{done ? "Command finished" : "npm run build"}</div>
        <div className="truncate text-[11.5px]" style={{ color: "var(--is-fg2)" }}>
          {done ? "npm run build · 42 s" : "Running in your terminal"}
        </div>
      </div>
      {!done && <span className="font-mono text-[12px] tabular-nums" style={{ color: "var(--is-fg2)" }}>{secs}s</span>}
    </Row>
  );
}

export function NoticeContent({ notice }: { notice: Notice }) {
  const accent = notice.accent ?? "var(--is-accent)";
  const Icon =
    notice.icon === "terminal" ? Terminal : notice.icon === "message" ? MessageSquare : notice.icon === "calendar" ? CalendarDays : notice.icon === "mic" ? Mic : notice.icon === "pdf" ? FileText : Check;
  return (
    <Row>
      <span
        className="grid size-9 shrink-0 place-items-center rounded-[32%]"
        style={{ background: `color-mix(in srgb, ${accent} 22%, transparent)`, color: accent }}
      >
        <Icon size={18} />
      </span>
      <div className="min-w-0 flex-1 leading-tight">
        <div className="truncate text-[14px] font-semibold">{notice.title}</div>
        {notice.message && (
          <div className="mt-0.5 truncate text-[12px]" style={{ color: "var(--is-fg2)" }}>
            {notice.message}
          </div>
        )}
      </div>
    </Row>
  );
}

export function ActivityContent({ kind }: { kind: ActivityKind }) {
  const now = useNow(kind === "time" || kind === "timeweather" ? 1000 : 60000);
  switch (kind) {
    case "time":
      return <Row className="justify-center text-[15px] font-semibold tabular-nums">{fmtTime(now)}</Row>;
    case "date":
      return <Row className="justify-center text-[14px] font-semibold uppercase tracking-wide">{fmtShortDate(now)}</Row>;
    case "weather":
      return (
        <Row className="justify-center gap-2 text-[15px] font-semibold">
          <Cloud size={17} /> 18°
        </Row>
      );
    case "battery":
      return (
        <Row className="justify-center gap-2 text-[15px] font-semibold">
          <BatteryCharging size={18} className="text-[#30d158]" /> 80%
        </Row>
      );
    case "timeweather":
      return (
        <Row className="justify-between text-[14px] font-semibold tabular-nums">
          <span>{fmtTime(now)}</span>
          <span className="flex items-center gap-1.5">
            <CloudSun size={16} /> 18°
          </span>
        </Row>
      );
    case "cpu":
      return (
        <Row className="justify-center gap-2 text-[14px]">
          <Cpu size={15} style={{ color: "var(--is-fg2)" }} />
          <span style={{ color: "var(--is-fg2)" }}>CPU</span>
          <span className="font-semibold tabular-nums">12%</span>
        </Row>
      );
    case "cat":
    case "dog":
    case "bunny":
      return (
        <Row className="justify-center">
          <PixelPet kind={kind} px={2} track={kind === "bunny" ? 0 : 130} />
        </Row>
      );
    case "music":
      return (
        <Row className="gap-2.5 px-2.5">
          <CoverArt size={26} className="rounded-[10px]" />
          <div className="min-w-0 flex-1 truncate text-[13px] font-semibold">Neon Avenue</div>
          <Spectrum />
        </Row>
      );
    case "timer":
      return (
        <Row className="justify-between">
          <span className="flex items-center gap-2 text-[13px]" style={{ color: "var(--is-fg2)" }}>
            <Timer size={15} style={{ color: "#ff6b6b" }} /> Focus
          </span>
          <span className="text-[15px] font-semibold">
            <Countdown />
          </span>
        </Row>
      );
    case "download":
      return <DownloadActivity />;
    case "approval":
      return <ApprovalActivity />;
    case "usb":
      return <UsbActivity />;
    case "volume":
      return <VolumeHud />;
    case "charging":
      return (
        <Row className="justify-between">
          <span className="flex items-center gap-2 text-[13px]">
            <BatteryCharging size={17} className="text-[#30d158]" /> Charging
          </span>
          <span className="text-[14px] font-semibold text-[#30d158]">80%</span>
        </Row>
      );
    case "caps":
      return (
        <Row className="justify-center gap-2 text-[13.5px] font-semibold">
          <Lock size={15} style={{ color: "var(--is-accent)" }} /> Caps Lock on
        </Row>
      );
    case "message":
      return <NoticeContent notice={{ title: "Sam · Messages", message: "Running 5 min late, start without me", icon: "message", accent: "#30d158" }} />;
    case "shell":
      return <ShellActivity />;
    case "reminder":
      return <ReminderActivity />;
  }
}
