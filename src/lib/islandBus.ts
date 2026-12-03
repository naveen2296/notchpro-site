// A tiny event bus so any part of the page can put a notice on the site's island (the nav at the top).

import type { Notice } from "@/components/island/activities";

const EVENT = "notchpro:island";

export function notifyIsland(notice: Notice) {
  window.dispatchEvent(new CustomEvent<Notice>(EVENT, { detail: notice }));
}

export function onIslandNotice(fn: (n: Notice) => void) {
  const h = (e: Event) => fn((e as CustomEvent<Notice>).detail);
  window.addEventListener(EVENT, h);
  return () => window.removeEventListener(EVENT, h);
}
