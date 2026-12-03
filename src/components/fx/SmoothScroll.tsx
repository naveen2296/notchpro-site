"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { ScrollTrigger } from "@/lib/gsap";

// Native scrolling (it's the most responsive), with ScrollTrigger kept in step on every page change.
export function SmoothScroll() {
  const pathname = usePathname();
  useEffect(() => {
    window.scrollTo(0, 0);
    const id = window.setTimeout(() => ScrollTrigger.refresh(), 150);
    document.fonts?.ready.then(() => ScrollTrigger.refresh());
    return () => window.clearTimeout(id);
  }, [pathname]);
  return null;
}

/** Scroll smoothly to an element, a selector or a y position. */
export function scrollToTarget(target: string | number | HTMLElement, offset = -90) {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const behavior: ScrollBehavior = reduce ? "auto" : "smooth";
  if (typeof target === "number") return window.scrollTo({ top: target, behavior });
  const el = typeof target === "string" ? document.querySelector(target) : target;
  if (el) window.scrollTo({ top: (el as HTMLElement).getBoundingClientRect().top + window.scrollY + offset, behavior });
}
