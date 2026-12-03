// Lets the command palette drive the hero's island (play an activity, open a tab, change its theme).

import type { ActId } from "@/components/playground/acts";
import type { PanelTab } from "@/components/island/panels";

export type PlayEvent = { act?: ActId; panel?: boolean; tab?: PanelTab; theme?: string };
const EVENT = "notchpro:play";

export function sendPlay(e: PlayEvent) {
  window.dispatchEvent(new CustomEvent<PlayEvent>(EVENT, { detail: e }));
}

export function onPlay(fn: (e: PlayEvent) => void) {
  const h = (ev: Event) => fn((ev as CustomEvent<PlayEvent>).detail);
  window.addEventListener(EVENT, h);
  return () => window.removeEventListener(EVENT, h);
}

export const hasPlayground = () => typeof document !== "undefined" && !!document.querySelector("[data-hero-notch]");
