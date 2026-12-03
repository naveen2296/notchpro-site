"use client";

import { useSyncExternalStore } from "react";

const noop = () => () => {};

/** A value only the browser knows (WebGL, pointer type…), with a fixed value during server rendering. */
export function useClientValue<T>(read: () => T, server: T): T {
  return useSyncExternalStore(noop, read, () => server);
}
