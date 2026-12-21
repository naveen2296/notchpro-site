"use client";

import { useId } from "react";
import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import {
  AudioLines,
  Bell,
  Clipboard,
  Copy,
  FileText,
  Home,
  Music,
  Pencil,
  Pin,
  Settings,
  SlidersHorizontal,
  Sparkles,
  SquareArrowOutUpRight,
  Timer,
  Zap,
} from "lucide-react";
import { ACTIVITY_SIZE, ActivityContent, NoticeContent, type ActivityKind, type Notice } from "./activities";
import { PanelBody, type PanelTab } from "./panels";
import { DEFAULT_THEME, themeVars, type IslandTheme } from "./themes";
import { fmtShortDate, fmtTime, useNow } from "./ui";

export const OPEN_SIZE = { w: 900, h: 318 };

export const TABS: { id: PanelTab; label: string; Icon: typeof Home }[] = [
  { id: "home", label: "Home", Icon: Home },
  { id: "music", label: "Music", Icon: Music },
  { id: "ask", label: "Ask", Icon: Sparkles },
  { id: "alerts", label: "Alerts", Icon: Bell },
  { id: "controls", label: "Controls", Icon: SlidersHorizontal },
  { id: "clipboard", label: "Clipboard", Icon: Clipboard },
  { id: "pdf", label: "PDF", Icon: FileText },
  { id: "meetings", label: "Meetings", Icon: AudioLines },
  { id: "timer", label: "Timer", Icon: Timer },
  { id: "desktops", label: "Desktops", Icon: Copy },
];

// The app's spring: it opens with a soft settle and closes like liquid drawing back into the notch.
const SPRING = { type: "spring", stiffness: 320, damping: 30, mass: 0.9 } as const;

export type IslandState = { mode: "open"; tab: PanelTab } | { mode: "activity"; kind: ActivityKind } | { mode: "notice"; notice: Notice };

type Props = {
  state: IslandState;
  theme?: IslandTheme;
  /** "notch" hugs the top edge (flat top); "pill" floats with all corners round. */
  shape?: "notch" | "pill";
  radius?: number;
  glass?: boolean;
  onTab?: (t: PanelTab) => void;
  className?: string;
  /** Size of the open island; narrow sizes stack the cards (phones). */
  openSize?: { w: number; h: number };
};

export function IslandHeader({ tab, onTab }: { tab: PanelTab; onTab?: (t: PanelTab) => void }) {
  const now = useNow();
  const groupId = useId();
  return (
    <div className="flex h-[58px] shrink-0 items-center gap-1 px-2 @2xl:h-[62px] @2xl:px-4">
      <LayoutGroup id={groupId}>
        <div className="flex min-w-0 flex-1 items-center gap-0.5 @2xl:flex-none" role="tablist" aria-label="Island tabs">
          {TABS.map(({ id, label, Icon }) => {
            const active = id === tab;
            return (
              <button
                key={id}
                role="tab"
                aria-selected={active}
                aria-label={label}
                onClick={(e) => {
                  e.stopPropagation();
                  onTab?.(id);
                }}
                className={`relative flex min-w-0 flex-col items-center gap-[3px] rounded-[14px] py-1.5 text-[10px] transition-[color,flex-grow] duration-300 @2xl:w-[56px] @2xl:flex-none @2xl:rounded-[16px] @2xl:text-[11px] ${active ? "flex-[2.2]" : "flex-1"}`}
                style={{ color: active ? "var(--is-accent)" : "var(--is-fg2)" }}
              >
                {active && <motion.span layoutId="tab-bg" className="absolute inset-0 rounded-[inherit]" style={{ background: "var(--is-tint)" }} transition={SPRING} />}
                <Icon size={17} className="relative" />
                {/* Narrow islands name only the open tab; the wide one names them all. */}
                <span className={`relative max-w-full truncate ${active ? "" : "hidden @2xl:block"}`}>{label}</span>
              </button>
            );
          })}
        </div>
      </LayoutGroup>
      <div className="ml-auto hidden items-center gap-3 @2xl:flex">
        <span className="text-[12.5px] tabular-nums" style={{ color: "var(--is-fg2)" }}>
          {fmtShortDate(now)} {fmtTime(now)}
        </span>
        <span className="flex items-center gap-2.5 rounded-[16px] px-2.5 py-1.5" style={{ background: "var(--is-card2)", color: "var(--is-fg2)" }}>
          {[Zap, Pencil, Pin, SquareArrowOutUpRight, Settings].map((I, i) => (
            <I key={i} size={14} />
          ))}
        </span>
      </div>
    </div>
  );
}

/** The open island: the tab bar and the tab, which slides in when you switch. Lays itself out by its own width. */
export function OpenPanel({ tab, onTab }: { tab: PanelTab; onTab?: (t: PanelTab) => void }) {
  return (
    <div className="@container flex h-full flex-col">
      <IslandHeader tab={tab} onTab={onTab} />
      <div className="min-h-0 flex-1 px-3 pb-3 @2xl:px-4 @2xl:pb-4">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={tab}
            className="h-full"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0, transition: { duration: 0.28, ease: [0.16, 1, 0.3, 1] } }}
            exit={{ opacity: 0, y: -6, transition: { duration: 0.12 } }}
          >
            <PanelBody tab={tab} />
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

export function ProductIsland({ state, theme = DEFAULT_THEME, shape = "notch", radius = 28, glass = true, onTab, className, openSize = OPEN_SIZE }: Props) {
  const size =
    state.mode === "open" ? openSize : state.mode === "notice" ? ACTIVITY_SIZE.notice : ACTIVITY_SIZE[state.kind];
  const open = state.mode === "open";
  const r = open ? radius : Math.min(size.h / 2, 18);
  const key = state.mode === "open" ? "open" : state.mode === "notice" ? `n-${state.notice.title}` : state.kind;
  const groupId = useId();

  return (
    <LayoutGroup id={groupId}>
    <motion.div
      className={className}
      initial={false}
      animate={{
        width: size.w,
        height: size.h,
        borderTopLeftRadius: shape === "pill" ? r : 0,
        borderTopRightRadius: shape === "pill" ? r : 0,
        borderBottomLeftRadius: r,
        borderBottomRightRadius: r,
      }}
      transition={SPRING}
      style={{
        ...themeVars(theme),
        // With frosted glass on (as in the app), the theme's gradient is see-through and blurs what's behind.
        background: glass
          ? `linear-gradient(${theme.angle + 90}deg, color-mix(in srgb, ${theme.bg} ${theme.light ? 74 : 68}%, transparent), color-mix(in srgb, ${theme.grad} ${theme.light ? 66 : 58}%, transparent))`
          : "var(--is-bg)",
        color: "var(--is-fg)",
        boxShadow: theme.light
          ? "0 30px 70px -24px rgba(20,20,60,.45), 0 0 0 1px rgba(20,20,60,.08)"
          : "0 30px 80px -20px rgba(0,0,0,.8), inset 0 -1px 0 rgba(255,255,255,.06), 0 0 0 1px rgba(255,255,255,.05)",
        // No live blur on these replicas: they sit on smooth wallpapers, and a moving blurred layer is what
        // makes scrolling stutter. The see-through gradient gives the same look.
        overflow: "hidden",
        position: "relative",
        fontFamily: '"Segoe UI Variable Text", "Segoe UI", var(--font-sans)',
      }}
    >
      {/* Glass sheen along the rim. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{ background: theme.light ? "none" : "linear-gradient(180deg, rgba(255,255,255,.05), transparent 30%)" }}
      />
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.div
          key={key}
          className="absolute left-1/2 top-0 -translate-x-1/2"
          style={{ width: size.w, height: size.h }}
          initial={{ opacity: 0, y: open ? 14 : 6, filter: "blur(6px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)", transition: { delay: open ? 0.12 : 0.08, duration: 0.38, ease: [0.16, 1, 0.3, 1] } }}
          exit={{ opacity: 0, y: open ? -8 : -4, filter: "blur(4px)", transition: { duration: 0.16 } }}
        >
          {state.mode === "open" ? (
            <OpenPanel tab={state.tab} onTab={onTab} />
          ) : state.mode === "notice" ? (
            <NoticeContent notice={state.notice} />
          ) : (
            <ActivityContent kind={state.kind} />
          )}
        </motion.div>
      </AnimatePresence>
    </motion.div>
    </LayoutGroup>
  );
}
