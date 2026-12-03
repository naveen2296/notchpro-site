"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "@/lib/gsap";

// The first-visit intro: the notch drops from the top edge, counts up, then opens into the page.
// Shown once per browser session, skipped for reduced motion. Fires "notchpro:intro-done" when the page
// can start its own entrance (the hero waits for it).

export const INTRO_DONE = "notchpro:intro-done";

export function introFinished() {
  return typeof window !== "undefined" && (window as Window & { __introDone?: boolean }).__introDone === true;
}

function finish() {
  (window as Window & { __introDone?: boolean }).__introDone = true;
  window.dispatchEvent(new Event(INTRO_DONE));
}

export function Intro() {
  const root = useRef<HTMLDivElement>(null);
  const pill = useRef<HTMLDivElement>(null);
  const num = useRef<HTMLSpanElement>(null);
  const [show, setShow] = useState(true);

  useEffect(() => {
    const seen = sessionStorage.getItem("np-intro") === "1";
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (seen || reduce) {
      // Hidden before first paint by the inline script in layout.tsx (or by CSS for reduced motion).
      finish();
      return;
    }
    sessionStorage.setItem("np-intro", "1");
    const counter = { v: 0 };
    const tl = gsap.timeline({
      onComplete: () => {
        setShow(false);
      },
    });
    tl.fromTo(pill.current, { y: -60, width: 44, height: 30 }, { y: 0, duration: 0.7, ease: "expo.out" })
      .to(pill.current, { width: 260, duration: 0.8, ease: "expo.inOut" }, 0.35)
      .to(counter, { v: 100, duration: 1.3, ease: "power2.inOut", onUpdate: () => num.current && (num.current.textContent = String(Math.round(counter.v)).padStart(3, "0")) }, 0.5)
      .to(pill.current, { width: "100vw", height: "100vh", borderBottomLeftRadius: 0, borderBottomRightRadius: 0, duration: 0.9, ease: "expo.inOut" }, 1.85)
      .to(num.current, { opacity: 0, duration: 0.2 }, 1.85)
      .add(finish, 2.35)
      .to(root.current, { clipPath: "inset(0 0 100% 0)", duration: 0.9, ease: "expo.inOut" }, 2.35);
    return () => {
      tl.kill();
    };
  }, []);

  if (!show) return null;
  return (
    <div ref={root} className="intro fixed inset-0 z-[100] flex justify-center bg-[#04050d]" style={{ clipPath: "inset(0 0 0% 0)" }} aria-hidden>
      <div
        ref={pill}
        className="flex items-center justify-between overflow-hidden px-4 text-white"
        style={{
          width: 44,
          height: 30,
          borderBottomLeftRadius: 16,
          borderBottomRightRadius: 16,
          background: "linear-gradient(180deg,#14163a,#0b0c22)",
          boxShadow: "inset 0 -1px 0 rgba(255,255,255,.12), 0 20px 60px -10px rgba(143,124,255,.5)",
        }}
      >
        <span className="h-[3px] w-[38px] rounded-[2px] bg-white/70" />
        <span ref={num} className="font-mono text-[12px] tabular-nums text-white/80">
          000
        </span>
      </div>
    </div>
  );
}
