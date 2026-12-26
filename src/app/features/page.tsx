import type { Metadata } from "next";
import Link from "next/link";
import {
  Activity,
  AlarmClock,
  Archive,
  ArrowRight,
  AudioLines,
  BatteryCharging,
  Bell,
  BellRing,
  Bot,
  Clock,
  CloudSun,
  CalendarDays,
  Camera,
  Captions,
  Clipboard,
  Code2,
  Columns3,
  Coffee,
  Combine,
  Command,
  Copy,
  Droplets,
  Eye,
  EyeOff,
  FileText,
  FolderOpen,
  Gauge,
  GitCompare,
  GlassWater,
  HardDrive,
  Globe,
  Hand,
  History,
  Inbox,
  KeyRound,
  Keyboard,
  Languages,
  Layers,
  LayoutGrid,
  ListChecks,
  Lock,
  LogIn,
  Maximize2,
  Mic,
  MicOff,
  Minimize2,
  Monitor,
  MoveHorizontal,
  MousePointer2,
  MousePointerClick,
  Music,
  Palette,
  PanelBottom,
  PanelLeft,
  PenLine,
  Pipette,
  Play,
  Radio,
  Repeat,
  RefreshCw,
  Rocket,
  Rows3,
  ScanText,
  Search,
  Settings2,
  ShieldCheck,
  SlidersHorizontal,
  Smartphone,
  Smile,
  Sparkles,
  SquareArrowOutUpRight,
  SquareTerminal,
  StickyNote,
  Sun,
  Terminal,
  Timer,
  Usb,
  Video,
  Zap,
} from "lucide-react";
import { PageHero } from "@/components/layout/PageHero";
import { Reveal } from "@/components/fx/Reveal";
import { FinalCta } from "@/components/sections/Closing";
import { ActivityCycle, IslandTab, Stage, ThemePicker } from "@/components/island/IslandDemo";
import { DockDemo } from "@/components/island/DockDemo";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Features",
  description: "Everything NotchPro does: live activities, music, Ask you can talk to, 10 languages, alerts, calls, your phone, clipboard, PDF Studio, meetings, a Dock, system controls, a developer API and 13 themes.",
};

// Every line is something the app does today (the README, docs/FEATURES.md and the release notes up to the
// current version). Short on purpose: the demo next to each list shows the rest.

type Item = [typeof Music, string, string, boolean?];
type Group = { id: string; I: typeof Music; title: string; lead: string; tone: string; isNew?: boolean; demo: React.ReactNode; live: string; items: Item[] };

const GROUPS: Group[] = [
  {
    id: "island",
    I: Sparkles,
    title: "The island",
    lead: "Grows when something happens. Gone when nothing does.",
    tone: "brand",
    live: "Live activities · tap one",
    demo: <ActivityCycle />,
    items: [
      [Layers, "Live activities", "Several at once, by priority"],
      [Captions, "Closed card", "The song, or what is running", true],
      [Smile, "Resting faces", "Clock, weather or a pixel pet"],
      [MousePointer2, "Peek on hover", "Play controls, no panel"],
      [Hand, "Gestures", "Swipe tabs, scroll for volume"],
      [Monitor, "Any display", "A notch or a floating pill"],
      [Droplets, "Frosted glass", "Blurs what's behind it"],
      [EyeOff, "Hidden in recordings", "Left out of screen shares"],
      [Minimize2, "Compact pop-ups", "Volume and more in one slim row", true],
      [MoveHorizontal, "Move the notch", "Drag it along the top, lock it", true],
      [Columns3, "Your three slots", "Left, centre, right: you pick", true],
      [Keyboard, "Esc tucks it away", "Until a notice arrives", true],
      [SquareArrowOutUpRight, "Pop out any tab", "Float it, or pin it"],
    ],
  },
  {
    id: "music",
    I: Music,
    title: "Music",
    lead: "Any player, right at the top.",
    tone: "pink",
    live: "Music tab · press pause",
    demo: <IslandTab tab="music" />,
    items: [
      [Play, "Now playing", "Spotify, YouTube Music, any player"],
      [Captions, "On the pill", "The song at a glance, notch closed"],
      [AudioLines, "Live spectrum", "Your PC's real sound"],
      [Palette, "Album colours", "Tabs take the cover's colour"],
      [History, "Recently played", "Plays again where you played it"],
      [Repeat, "Seek, shuffle, repeat", "When your player allows it"],
      [LogIn, "Connect your music", "Ten services, one click"],
      [SlidersHorizontal, "Sound mixer", "Per-app volume and output"],
      [MicOff, "Mic mute", "Every microphone at once"],
    ],
  },
  {
    id: "ask",
    I: Sparkles,
    title: "Ask",
    lead: "Say it. It's done, on your PC.",
    tone: "violet",
    isNew: true,
    live: "Ask tab · watch it work",
    demo: <IslandTab tab="ask" />,
    items: [
      [MousePointerClick, "Works in apps", "Opens, clicks and types for you", true],
      [Zap, "No key needed", "Apps, volume, timers, reminders"],
      [Mic, "Talk to it", "Hold Ctrl Alt Space and speak", true],
      [AudioLines, "Answers out loud", "30 natural voices, or Windows' own", true],
      [PenLine, "Clean words", "Fillers and “no wait” removed", true],
      [HardDrive, "Offline speech", "14 languages, on your own PC", true],
      [Languages, "Translate", "Any phrase, any language"],
      [KeyRound, "Your own AI", "Gemini, Claude, OpenAI, OpenRouter"],
      [ShieldCheck, "Asks first", "Before it sends, pays or deletes"],
    ],
  },
  {
    id: "connected",
    I: Bell,
    title: "Stay in touch",
    lead: "Messages, calls and your phone, in the notch.",
    tone: "mint",
    live: "Alerts tab · pick an app",
    demo: <IslandTab tab="alerts" />,
    items: [
      [Bell, "Alerts", "Grouped by app, with real icons"],
      [Inbox, "App messages, in the notch", "Teams and more, with a quick reply", true],
      [Video, "Ringing calls", "Accept or decline from the notch", true],
      [BellRing, "Opens on what's new", "Unread? It opens on Alerts"],
      [Video, "Start a call", "Real Teams, Zoom, Meet icons"],
      [Camera, "Mic and camera check", "Before you join"],
      [Smartphone, "Your phone", "Swap files over Wi-Fi, no app"],
      [MousePointerClick, "Phone as a remote", "Trackpad, keyboard, slides"],
      [Globe, "Your sites", "Pinned, one click to your browser"],
      [CalendarDays, "Calendar", "Join Zoom, Meet or Teams"],
      [Inbox, "Inbox layout", "Apps left, messages right"],
    ],
  },
  {
    id: "productivity",
    I: Clipboard,
    title: "Get things done",
    lead: "The small jobs, one hover away.",
    tone: "violet",
    live: "Clipboard tab · search it",
    demo: <IslandTab tab="clipboard" />,
    items: [
      [Clipboard, "Clipboard history", "Finds text inside screenshots"],
      [FolderOpen, "File shelf", "Drop now, drag out later"],
      [AlarmClock, "Reminders", "“Call Sam tomorrow 9am”"],
      [Timer, "Pomodoro", "Streaks, a chart and a mascot"],
      [StickyNote, "Quick notes", "The newest waits on the pill"],
      [Command, "Command palette", "Ctrl Shift Space, anywhere"],
      [Languages, "Search and translate", "Nine engines, live translation"],
      [Rocket, "Launcher", "Apps, sites, folders and files, pinned"],
      [GlassWater, "Water", "A daily goal, a tap per drink"],
      [AudioLines, "Voice memos", "Record, talk, stop. Kept on your PC"],
      [ScanText, "Capture, then act", "Search, copy text, copy, save", true],
      [BellRing, "Picture reminder", "Your words and picture, on repeat", true],
    ],
  },
  {
    id: "pdf",
    I: FileText,
    title: "PDF Studio",
    lead: "34 tools. A 1,500-page file opens at once.",
    tone: "amber",
    live: "PDF tab · pick a tool",
    demo: <IslandTab tab="pdf" />,
    items: [
      [Combine, "Organize", "Merge, split, rotate, reorder"],
      [Minimize2, "Compress", "Every core on big files"],
      [RefreshCw, "Convert", "Office, pictures, Markdown"],
      [PenLine, "Edit and sign", "Numbers, watermarks, forms"],
      [Camera, "Image editor", "Crop, straighten, draw, blur", true],
      [Lock, "Protect and redact", "Lock, unlock, black out"],
      [ScanText, "OCR and PDF/A", "Scans become searchable"],
      [GitCompare, "Compare", "Two versions, side by side"],
      [Sparkles, "Summarize", "With an AI on your PC"],
    ],
  },
  {
    id: "meetings",
    I: AudioLines,
    title: "Meetings",
    lead: "Notes from your calls. Only when you say.",
    tone: "mint",
    live: "Meetings tab · live transcript",
    demo: <IslandTab tab="meetings" />,
    items: [
      [Hand, "Asks first", "Nothing records until you press"],
      [Radio, "A red light", "Shows while it records"],
      [Captions, "Live transcript", "Whisper, on your PC"],
      [ListChecks, "Summary and to-dos", "On your PC, or with Claude"],
      [Archive, "Yours to keep", "Audio can delete itself"],
    ],
  },
  {
    id: "system",
    I: Monitor,
    title: "Your PC",
    lead: "Quick settings, without Settings.",
    tone: "teal",
    live: "Controls tab · flip a switch",
    demo: <IslandTab tab="controls" />,
    items: [
      [SlidersHorizontal, "Controls", "Wi-Fi, Bluetooth, Night light"],
      [Sun, "Volume and brightness", "Replaces the Windows pop-up"],
      [BatteryCharging, "Battery and devices", "Earbuds, mouse, keyboard"],
      [Copy, "Virtual desktops", "Jump, or drag windows across"],
      [Usb, "Downloads and drives", "Any browser. Eject USB."],
      [Camera, "Capture and OCR", "Snip any monitor"],
      [Pipette, "Colour picker", "With a loupe"],
      [Eye, "Privacy dot", "Camera or mic in use"],
      [Coffee, "Keep awake", "For a while, or until a time"],
      [Activity, "System stats", "CPU, memory, network, disk"],
      [CloudSun, "4-day forecast", "Each day's range on Home"],
      [BatteryCharging, "Battery today", "Charge over the last day", true],
    ],
  },
  {
    id: "desktop",
    I: PanelBottom,
    title: "Your desktop",
    lead: "A Dock, a quick panel, a sidebar. Off until you want them.",
    tone: "teal",
    live: "Dock · point at it, tap the clock",
    demo: <DockDemo />,
    items: [
      [PanelBottom, "Dock", "Frosted black glass, round ends", true],
      [LayoutGrid, "Windows button", "Opens the Start menu", true],
      [SlidersHorizontal, "Quick panel", "Wi-Fi, Bluetooth, sliders, music"],
      [Sparkles, "Lit tiles", "Each app in its own colour", true],
      [PanelLeft, "Sidebar", "Clock, agenda, music, apps"],
      [Clock, "Standby", "A big clock when you step away"],
      [Music, "15 Dock widgets", "Music, timer, battery, network…", true],
      [Clock, "A clock your way", "AM/PM or 24-hour, seconds, date", true],
      [SlidersHorizontal, "Set how it moves", "Speed, hiding, how long it waits", true],
    ],
  },
  {
    id: "developers",
    I: Code2,
    title: "For developers",
    lead: "Your builds and agents, on the island.",
    tone: "deep",
    live: "From your terminal · tap one",
    demo: (
      <ActivityCycle
        kinds={[
          { kind: "approval", label: "Claude Code" },
          { kind: "shell", label: "Long command" },
          { kind: "download", label: "Build" },
          { kind: "message", label: "Notice" },
        ]}
      />
    ),
    items: [
      [Terminal, "Local API", "This PC only, with your own key"],
      [ShieldCheck, "Claude Code approvals", "Allow or Deny from the notch"],
      [Bot, "Agents tab", "Working, needs you, done"],
      [Gauge, "AI usage", "Claude Code and Codex, from their logs"],
      [SquareTerminal, "Shell activity", "Long commands go live"],
      [SquareArrowOutUpRight, "Go to Claude", "From a notice to its window", true],
    ],
  },
  {
    id: "yours",
    I: Palette,
    title: "Make it yours",
    lead: "13 themes. Every dial.",
    tone: "violet",
    live: "Themes · pick one",
    demo: <ThemePicker />,
    items: [
      [Palette, "13 themes", "Seven dark, six light"],
      [Settings2, "A new Settings", "Light or dark, help on every page"],
      [Languages, "10 languages", "Chosen when you install", true],
      [Bot, "AI & voice", "Every AI and speech option, one page", true],
      [Maximize2, "Five sizes", "Or your own"],
      [LayoutGrid, "Your tabs", "Reorder, hide, pop out"],
      [Rows3, "A second row of tabs", "Extra tabs wait behind ▾"],
      [Search, "Settings search", "Jumps to any setting"],
      [Keyboard, "Your shortcuts", "Any action, your keys"],
      [Sparkles, "Set it up your way", "Colour, size and tools"],
    ],
  },
];

function NewBadge() {
  return <span className="rounded-[7px] bg-white px-1.5 py-[1px] text-[9.5px] font-bold uppercase tracking-[0.08em] text-black">New</span>;
}

export default function FeaturesPage() {
  const count = GROUPS.reduce((n, g) => n + g.items.length, 0);
  return (
    <>
      <PageHero eyebrow="Features" title="Everything it does." accent={["does."]} lead="Pick a place. Every demo is live.">
        <nav aria-label="Feature groups" className="mt-9 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
          {GROUPS.map((g, i) => (
            <Reveal key={g.id} delay={0.25 + i * 0.03}>
              <a href={`#${g.id}`} className="glass group relative flex h-full items-center gap-3 rounded-[20px] p-3 transition hover:-translate-y-0.5 hover:bg-white/[0.08]">
                {g.isNew && (
                  <span className="absolute right-2.5 top-2.5">
                    <NewBadge />
                  </span>
                )}
                <span className="grid size-10 shrink-0 place-items-center rounded-[13px] bg-white/[0.08] text-white transition group-hover:bg-white group-hover:text-black">
                  <g.I size={18} />
                </span>
                <span className="min-w-0 leading-tight">
                  <span className="block text-[13.5px] font-semibold sm:text-[14px]">{g.title}</span>
                  <span className="text-[12px] text-ink/45">{g.items.length} features</span>
                </span>
              </a>
            </Reveal>
          ))}
        </nav>
        <Reveal delay={0.5}>
          <div className="mt-4 font-mono text-[12px] text-ink/40">
            {count} features · v{SITE.version}
          </div>
        </Reveal>
      </PageHero>

      <div className="pb-6">
        {GROUPS.map((g, gi) => {
          const flip = gi % 2 === 1;
          return (
            <section key={g.id} id={g.id} className="scroll-mt-20 py-[clamp(36px,5vw,72px)]" data-island={g.title} data-tone={g.tone}>
              <div className={`mx-auto grid w-full max-w-[1400px] gap-5 px-[clamp(20px,3.5vw,56px)] lg:gap-x-12 lg:gap-y-6 ${flip ? "lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]" : "lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]"}`}>
                {/* Title */}
                <Reveal className={`lg:self-end ${flip ? "lg:col-start-2" : ""}`}>
                  <div className="flex items-center gap-3">
                    <span className="grid size-11 place-items-center rounded-[14px] bg-white text-black shadow-[0_10px_30px_-10px_rgba(255,255,255,.5)]">
                      <g.I size={20} />
                    </span>
                    <span className="font-mono text-[12px] text-ink/35">
                      {String(gi + 1).padStart(2, "0")} / {GROUPS.length}
                    </span>
                    {g.isNew && <NewBadge />}
                  </div>
                  <h2 className="mt-4 text-[clamp(30px,3.6vw,48px)] font-semibold leading-[1] tracking-[-0.04em]">{g.title}</h2>
                  <p className="mt-2.5 text-[clamp(15px,1.3vw,17px)] text-ink/55">{g.lead}</p>
                </Reveal>

                {/* Demo */}
                <Reveal delay={0.08} className={`lg:row-span-2 lg:row-start-1 lg:self-center ${flip ? "lg:col-start-1" : "lg:col-start-2"}`}>
                  <Stage label={g.live}>{g.demo}</Stage>
                </Reveal>

                {/* Features, short */}
                <ul className={`grid grid-cols-2 gap-2 self-start ${flip ? "lg:col-start-2" : ""}`}>
                  {g.items.map(([I, t, s, isNew], i) => (
                    <Reveal key={t} as="li" delay={0.04 * i} y={16}>
                      <div className="glass glass-thin group flex h-full items-start gap-2.5 rounded-[18px] p-3 transition hover:bg-white/[0.07]">
                        <span className="grid size-8 shrink-0 place-items-center rounded-[10px] bg-white/[0.07] text-ink/85 transition group-hover:scale-110 group-hover:bg-white group-hover:text-black">
                          <I size={16} />
                        </span>
                        <span className="min-w-0 leading-tight">
                          <span className="flex flex-wrap items-center gap-1.5 text-[13.5px] font-semibold">
                            {t} {isNew && <NewBadge />}
                          </span>
                          <span className="mt-0.5 block text-[12px] text-ink/50">{s}</span>
                        </span>
                      </div>
                    </Reveal>
                  ))}
                </ul>
              </div>
              {g.id === "developers" && (
                <div className="mx-auto mt-5 w-full max-w-[1400px] px-[clamp(20px,3.5vw,56px)]">
                  <Link href="/developers" className="group inline-flex items-center gap-2 text-[14.5px] font-medium text-ink">
                    The API in one page <ArrowRight size={15} className="transition-transform group-hover:translate-x-1" />
                  </Link>
                </div>
              )}
            </section>
          );
        })}
      </div>

      <section className="pb-10">
        <div className="container-x">
          <Reveal>
            <div className="glass glass-thin flex flex-wrap items-center gap-x-4 gap-y-2 rounded-[22px] px-5 py-4 text-[13px] text-ink/55">
              <span className="font-semibold text-ink/80">Some tools use apps you may have:</span>
              {["Word or LibreOffice", "Ghostscript", "Ollama"].map((a) => (
                <span key={a} className="rounded-[12px] bg-white/[0.06] px-2.5 py-1">
                  {a}
                </span>
              ))}
              <span>NotchPro tells you if one is missing.</span>
            </div>
          </Reveal>
        </div>
      </section>

      <FinalCta />
    </>
  );
}
