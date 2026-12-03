import type { Metadata } from "next";
import {
  AudioLines,
  Bot,
  Clipboard,
  Code2,
  FileText,
  Monitor,
  Music,
  Palette,
  Sparkles,
} from "lucide-react";
import { PageHero } from "@/components/layout/PageHero";
import { Reveal } from "@/components/fx/Reveal";
import { Spotlight } from "@/components/fx/Spotlight";
import { FinalCta } from "@/components/sections/Closing";

export const metadata: Metadata = {
  title: "Features",
  description: "Everything NotchPro does: live activities, music and lyrics, clipboard with OCR, PDF Studio, meetings, system controls, a developer API and 13 themes.",
};

// Every line here is something the app does today (README, docs/FEATURES.md and the release notes).
const GROUPS: { id: string; I: typeof Music; title: string; lead: string; color: string; items: [string, string][] }[] = [
  {
    id: "island",
    I: Sparkles,
    title: "The island",
    lead: "Grows when something happens, opens when you point at it, and gets out of the way the rest of the time.",
    color: "245,245,247",
    items: [
      ["Live activities", "Music, timers, downloads, drives, reminders and agents show on the pill, side by side, ranked by priority."],
      ["Resting faces", "Time, date, weather, battery, CPU, your next event, or a pixel cat, dog or bunny. Or let them take turns."],
      ["Peek on hover", "Mini play controls without opening the whole panel."],
      ["Gestures", "Hover to open, scroll or swipe to switch tabs, scroll on the pill to change the volume. Each one can be switched off."],
      ["Notch or pill, any display", "Hug the top edge or float. Choose the monitor, size and offset, and hide it while an app is full screen."],
      ["Real frosted glass", "Blurs what's behind it, with tint, sheen, gradients or your own picture."],
      ["Hidden from recordings", "One switch keeps the island out of screen shares and captures."],
      ["Pop out any tab", "Float a tab as a glass panel, always on top or pinned to the desktop."],
    ],
  },
  {
    id: "music",
    I: Music,
    title: "Music and sound",
    lead: "Whatever's playing, right at the top: Spotify, YouTube Music, Apple Music, your browser or any Windows player.",
    color: "200,200,205",
    items: [
      ["Now playing", "Album art, play, pause, skip, scrub, shuffle and repeat. Click the cover to jump to the player."],
      ["Synced lyrics", "Line by line in the Music tab or on the pill."],
      ["Live spectrum", "A real spectrum of the sound your PC is playing."],
      ["Accent from the album", "Tabs and highlights take the cover's colour while music plays."],
      ["Sound mixer", "Per-app volume and mute, and the output device, in one tab."],
      ["Mic mute", "Mutes every microphone at once, so every call app goes quiet."],
      ["The last song stays", "Kept across restarts, with one-click play it again."],
    ],
  },
  {
    id: "productivity",
    I: Clipboard,
    title: "Get things done",
    lead: "The small jobs you do all day, one hover away instead of one window away.",
    color: "220,220,225",
    items: [
      ["Clipboard history", "Search everything you copied, even the text inside screenshots. Pins, smart actions for links, colours and emails. Password managers are skipped."],
      ["File shelf", "Drop files on the notch, drag them out later. Zip, unzip and convert pictures on the spot."],
      ["Reminders in plain English", "Type “call Sam tomorrow 9am”. Snooze or tick it off from the island."],
      ["Pomodoro and stopwatch", "Focus sessions, streaks, a 7-day chart and a mascot that runs along."],
      ["Quick notes", "The newest open note waits on the pill until you tick it off."],
      ["Command palette", "Ctrl+Shift+Space anywhere: every tab, every action and quick sums."],
      ["Search and translate", "Nine search engines or your own, live translation and a calculator."],
      ["Calendar and world clocks", "Google, Outlook or iCloud calendars through their private links, with Join buttons for Zoom, Meet and Teams. Weather for your cities."],
      ["Notifications", "Other apps' notifications slide out of the notch, with an unread count. Mute apps or hide message text."],
      ["App launcher and web drawer", "Pin apps and websites to open them from the island."],
    ],
  },
  {
    id: "pdf",
    I: FileText,
    title: "PDF Studio",
    lead: "33 PDF tools in one tab, and a workspace that opens a 1,500-page file at once.",
    color: "235,235,240",
    items: [
      ["Organize", "Merge, split, remove, extract, rotate, crop and reorder pages, with live previews."],
      ["Optimize", "Compress (using every core on big files), repair, OCR and PDF/A."],
      ["Convert", "Word, Excel, PowerPoint, pictures and web pages to PDF, and back to Word, PowerPoint, Excel, pictures or Markdown."],
      ["Edit and secure", "Edit, add page numbers and watermarks, fill forms, sign, protect, unlock and redact."],
      ["Compare and summarize", "Compare two versions, and summarize or translate with an AI that runs on your PC."],
      ["A real workspace", "Pages scroll like a reader, with a page sidebar, outline, search, zoom and undo for every change."],
    ],
  },
  {
    id: "meetings",
    I: AudioLines,
    title: "Meetings",
    lead: "Notes from your calls, only when you choose to record.",
    color: "48,209,88",
    items: [
      ["Asks first", "When a call starts NotchPro asks. Nothing is recorded unless you press Record, and a red dot shows while it does."],
      ["Transcribed on your PC", "Whisper turns speech into text on your own PC, live, in order, with the right times."],
      ["Summaries and action items", "Written on your PC, or by Claude if you add your own API key. The audio never leaves."],
      ["Yours to keep", "Each meeting is saved with its transcript, your notes and the summary. Audio is optional and can delete itself after a few days."],
    ],
  },
  {
    id: "system",
    I: Monitor,
    title: "Your PC at a glance",
    lead: "Quick settings and status, without digging through Windows Settings.",
    color: "235,235,240",
    items: [
      ["Controls", "Brightness, volume, Wi-Fi, Bluetooth, Night light, Focus, Mute and a Battery, Balanced or Performance switch."],
      ["On-screen indicators", "Volume, brightness and Caps Lock, as an island, an edge bar or a gauge. Can replace the Windows volume pop-up."],
      ["Battery and devices", "Charging and full-charge alerts, and the battery of every Bluetooth device that reports it."],
      ["Virtual desktops", "See every desktop and its windows. Click to jump, drag a window to move it."],
      ["Downloads, drives and screenshots", "Download alerts from any browser, USB drives with Eject, new screenshots staged on the shelf."],
      ["Capture and colour picker", "Snip any monitor to the clipboard with the text already read, or pick a colour with a loupe."],
      ["Privacy dot", "See when an app uses your camera or microphone."],
      ["Keep awake, screen time, system stats", "Stay awake for a while or until a time, see today's app time, and watch CPU, memory, network and disk."],
      ["External monitors", "Brightness for external displays over DDC/CI."],
    ],
  },
  {
    id: "developers",
    I: Code2,
    title: "For developers",
    lead: "Your builds, scripts and agents, on the island.",
    color: "232,138,99",
    items: [
      ["Local API", "Notices and live activities over HTTP, on 127.0.0.1 only, off by default, with a token per install."],
      ["Claude Code approvals", "Allow or Deny permission requests from the island, and see what the agent is doing."],
      ["Codex and shell activity", "A notice when Codex finishes, and long-running commands as live activities through /v1/shell."],
      ["AI usage on the pill", "Claude Code, Codex, Copilot and Antigravity limits and resets, read from your PC."],
    ],
  },
  {
    id: "yours",
    I: Palette,
    title: "Make it yours",
    lead: "Thirteen themes and every dial you'd want.",
    color: "230,230,235",
    items: [
      ["13 themes", "Seven dark and six light, each a background, gradient and accent that go together."],
      ["Size and shape", "From very small to very large, or your own size. Corners, width and height, live."],
      ["Your tabs", "Reorder, hide or pop out tabs, on one or two rows. Open on a tab you choose, the last one, or the smart one."],
      ["Settings that make sense", "Nine clear categories, a search box that jumps to any setting, and a live preview of your island."],
      ["Every shortcut in one place", "Play/pause, mic mute, next output, hide the island, timer, colour picker, screenshot and more: press the keys you want."],
      ["A friendly first start", "A short welcome to pick a look, see the permissions NotchPro may use and why, and learn the shortcuts."],
    ],
  },
];

const TONE: Record<string, string> = { island: "brand", music: "pink", productivity: "violet", pdf: "amber", meetings: "mint", system: "teal", developers: "deep", yours: "violet" };

export default function FeaturesPage() {
  return (
    <>
      <PageHero
        eyebrow="Features"
        title="Everything it does, on one page."
        accent={["Everything"]}
        lead="NotchPro turns the top edge of your screen into a home for music, files, notes, PDFs, meetings and your PC's controls. Here's the full list."
      >
        <nav aria-label="Feature groups" className="mt-10 flex flex-wrap gap-2">
          {GROUPS.map((g) => (
            <a key={g.id} href={`#${g.id}`} className="glass flex h-9 items-center gap-2 rounded-[26px] px-3.5 text-[13.5px] text-ink/80 transition hover:bg-white/10 hover:text-white">
              <g.I size={14} /> {g.title}
            </a>
          ))}
        </nav>
      </PageHero>

      <div className="pb-10">
        {GROUPS.map((g) => (
          <section key={g.id} id={g.id} className="scroll-mt-24 py-16" data-island={g.title} data-tone={TONE[g.id] ?? "brand"}>
            <div className="container-x grid gap-10 lg:grid-cols-[0.75fr_1.25fr]">
              <Reveal>
                <div className="lg:sticky lg:top-28">
                  <span
                    className="grid size-12 place-items-center rounded-[32%]"
                    style={{ background: `rgba(${g.color},.12)`, color: `rgb(${g.color})`, boxShadow: `inset 0 0 0 1px rgba(${g.color},.25)` }}
                  >
                    <g.I size={22} />
                  </span>
                  <h2 className="mt-5 text-[clamp(30px,3.6vw,46px)] font-semibold leading-[1.02] tracking-[-0.04em]">{g.title}</h2>
                  <p className="mt-3 max-w-[40ch] text-[16px] leading-relaxed text-ink/60">{g.lead}</p>
                  <div className="mt-4 font-mono text-[12px] text-ink/35">{g.items.length} features</div>
                </div>
              </Reveal>
              <div className="grid gap-3 sm:grid-cols-2">
                {g.items.map(([t, b], i) => (
                  <Reveal key={t} delay={(i % 2) * 0.06}>
                    <Spotlight className="h-full p-5" color={g.color}>
                      <h3 className="text-[16px] font-semibold tracking-tight">{t}</h3>
                      <p className="mt-1.5 text-[14px] leading-relaxed text-ink/55">{b}</p>
                    </Spotlight>
                  </Reveal>
                ))}
              </div>
            </div>
          </section>
        ))}
      </div>

      <section className="py-10">
        <div className="container-x">
          <Reveal>
            <div className="glass glass-thin flex items-start gap-4 rounded-[26px] p-6 text-[14.5px] leading-relaxed text-ink/65">
              <Bot size={20} className="mt-0.5 shrink-0 text-ink/40" />
              <p>
                Some features use a program you may already have: Office conversions use Microsoft Word or LibreOffice, the
                strongest compression and PDF/A use Ghostscript, and on-PC AI uses Ollama. NotchPro tells you when one is
                missing and how to add it.
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      <FinalCta />
    </>
  );
}
