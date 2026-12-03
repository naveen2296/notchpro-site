"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";
import { gsap, ScrollTrigger, prefersReducedMotion } from "@/lib/gsap";

type W = Window & { __lenis?: Lenis };

/** Lenis inertia scrolling, driven by GSAP's ticker so ScrollTrigger and the scroll stay in step. */
export function SmoothScroll() {
  const pathname = usePathname();

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const lenis = new Lenis({ duration: 1.2, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), anchors: { offset: -90 } });
    (window as W).__lenis = lenis;
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      delete (window as W).__lenis;
    };
  }, []);

  // A new page starts at the top, and triggers measure the new layout.
  useEffect(() => {
    const lenis = (window as W).__lenis;
    if (lenis) lenis.scrollTo(0, { immediate: true });
    else window.scrollTo(0, 0);
    const id = window.setTimeout(() => ScrollTrigger.refresh(), 120);
    return () => window.clearTimeout(id);
  }, [pathname]);

  return null;
}

/** Scroll to an element or y position, smoothly when Lenis runs. */
export function scrollToTarget(target: string | number | HTMLElement, offset = -90) {
  const lenis = (window as W).__lenis;
  if (lenis) lenis.scrollTo(target, { offset, duration: 1.6 });
  else if (typeof target === "number") window.scrollTo({ top: target, behavior: "smooth" });
  else {
    const el = typeof target === "string" ? document.querySelector(target) : target;
    if (el) window.scrollTo({ top: (el as HTMLElement).getBoundingClientRect().top + window.scrollY + offset, behavior: "smooth" });
  }
}

/** Current scroll velocity in px per frame (0 without Lenis). */
export function scrollVelocity() {
  return (window as W).__lenis?.velocity ?? 0;
}
