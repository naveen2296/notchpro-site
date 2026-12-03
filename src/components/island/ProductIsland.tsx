"use client";

import { useId } from "react";
import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import {
  AudioLines,
  Clipboard,
  Copy,
  FileText,
  Home,
  MoreHorizontal,
  Music,
  Pencil,
  Pin,
  Settings,
  SlidersHorizontal,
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
};

export function IslandHeader({ tab, onTab }: { tab: PanelTab; onTab?: (t: PanelTab) => void }) {
  const now = useNow();
  return (
    <div className="flex h-[62px] items-center gap-1 px-4">
      <div className="flex items-center gap-0.5">
        {TABS.map(({ id, label, Icon }) => {
          const active = id === tab;
          return (
            <button
              key={id}
              onClick={(e) => {
                e.stopPropagation();
                onTab?.(id);
              }}
              className="relative flex w-[62px] flex-col items-center gap-[3px] rounded-[16px] py-1.5 text-[11px] transition-colors"
              style={{ color: active ? "var(--is-accent)" : "var(--is-fg2)" }}
              aria-pressed={active}
            >
              {active && (
                <motion.span layoutId="tab-bg" className="absolute inset-0 rounded-[16px]" style={{ background: "var(--is-tint)" }} transition={SPRING} />
              )}
              <Icon size={17} className="relative" />
              <span className="relative">{label}</span>
            </button>
          );
        })}
        <span className="flex w-[48px] flex-col items-center gap-[3px] py-1.5 text-[11px]" style={{ color: "var(--is-fg3)" }}>
          <MoreHorizontal size={17} />
          More
        </span>
      </div>
      <div className="ml-auto flex items-center gap-3">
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

export function ProductIsland({ state, theme = DEFAULT_THEME, shape = "notch", radius = 28, glass = true, onTab, className }: Props) {
  const size =
    state.mode === "open" ? OPEN_SIZE : state.mode === "notice" ? ACTIVITY_SIZE.notice : ACTIVITY_SIZE[state.kind];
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
            <div className="flex h-full flex-col">
              <IslandHeader tab={state.tab} onTab={onTab} />
              <div className="min-h-0 flex-1 px-4 pb-4">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={state.tab}
                    className="h-full"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0, transition: { duration: 0.28, ease: [0.16, 1, 0.3, 1] } }}
                    exit={{ opacity: 0, y: -6, transition: { duration: 0.12 } }}
                  >
                    <PanelBody tab={state.tab} />
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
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
