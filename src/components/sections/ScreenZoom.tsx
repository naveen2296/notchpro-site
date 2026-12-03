"use client";

import { useEffect, useRef, useState } from "react";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import type { PanelTab } from "@/components/island/panels";
import type { IslandState } from "@/components/island/ProductIsland";
import { THEMES } from "@/components/island/themes";
import { Desktop, SCREEN } from "./DemoScreen";

// "Point at it. It opens." The screen starts small and tilted, then zooms until it fills the window. The
// island opens on it, and scrolling walks it through its tabs while a glass caption explains each one.

const STEPS: { tab: PanelTab; kicker: string; title: string; body: string }[] = [
  { tab: "home", kicker: "Home", title: "A Home page you arrange", body: "Pick from 22 cards: clock, weather, now playing, volume, Bluetooth, calendar, screen time and more. Drag them around and resize them on a simple grid." },
  { tab: "music", kicker: "Music", title: "Your music, right at the top", body: "Spotify, YouTube Music, Apple Music, your browser or any Windows player. Album art, scrubbing, per-app volume and synced lyrics." },
  { tab: "controls", kicker: "Controls", title: "Quick settings, quicker", body: "Brightness and volume, Wi-Fi, Bluetooth, Night light, Focus and Mute, plus a Battery, Balanced or Performance switch." },
  { tab: "clipboard", kicker: "Clipboard & shelf", title: "Everything you copied", body: "Search your clipboard history, even text inside screenshots, read on your PC. Password managers are skipped. Drop files on the shelf for later." },
  { tab: "pdf", kicker: "PDF Studio", title: "33 PDF tools, built in", body: "Merge, split, compress, convert, organize, sign, protect and more, on your PC. A 1,500-page file opens at once." },
  { tab: "meetings", kicker: "Meetings", title: "Notes from your calls", body: "Record a meeting when you choose to. It's transcribed on your PC by Whisper, with a written summary and the action items." },
];

export function ScreenZoom() {
  const section = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLDivElement>(null);
  const caption = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState(-1);
  const stepRef = useRef(-1);
  const [manual, setManual] = useState<PanelTab | null>(null);
  const [fit, setFit] = useState(1);

  // Scale that makes the desktop fill the window (with a little air).
  useEffect(() => {
    const calc = () => setFit(Math.min(window.innerWidth / SCREEN.w, window.innerHeight / SCREEN.h) * (window.innerWidth < 768 ? 0.98 : 0.94));
    calc();
    window.addEventListener("resize", calc);
    return () => window.removeEventListener("resize", calc);
  }, []);

  useGSAP(
    () => {
      const reduce = prefersReducedMotion();
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: section.current,
          start: "top top",
          end: () => `+=${window.innerHeight * (STEPS.length * 0.9 + 1.4)}`,
          pin: stage.current,
          scrub: reduce ? false : 0.8,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            const p = self.progress;
            const zoomEnd = 1.4 / (STEPS.length * 0.9 + 1.4);
            const i = p < zoomEnd * 0.85 ? -1 : Math.min(STEPS.length - 1, Math.floor(((p - zoomEnd * 0.85) / (1 - zoomEnd * 0.85)) * STEPS.length));
            if (i !== stepRef.current) {
              stepRef.current = i;
              setStep(i);
              setManual(null);
            }
          },
        },
      });
      tl.fromTo(frame.current, { scale: 0.55, rotateX: 28, yPercent: 14 }, { scale: 1, rotateX: 0, yPercent: 0, duration: 1.4, ease: "power2.inOut" })
        .to(heading.current, { yPercent: -120, opacity: 0, duration: 0.7, ease: "power2.in" }, 0)
        .fromTo(caption.current, { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 0.3 }, 1.2)
        .to({}, { duration: STEPS.length * 0.9 });
    },
    { scope: section },
  );

  const s = STEPS[Math.max(0, step)];
  const state: IslandState = step < 0 ? { mode: "activity", kind: "music" } : { mode: "open", tab: manual ?? s.tab };

  return (
    <section ref={section} id="tour" className="relative" data-island="The tour" data-tone="teal">
      <div ref={stage} className="relative h-[100svh] overflow-hidden">
        <div ref={heading} className="pointer-events-none absolute inset-x-0 top-[9vh] z-10 text-center">
          <div className="eyebrow">Point at it. It opens.</div>
          <h2 className="display-lg mx-auto mt-4 max-w-[16ch]">
            Everything you reach for, <span className="accent-grad font-serif font-normal italic">one hover</span> away.
          </h2>
        </div>

        <div className="absolute inset-0 grid place-items-center [perspective:2000px]">
          <div ref={frame} className="origin-[50%_30%] will-change-transform" data-cursor="native">
            <div style={{ width: SCREEN.w * fit, height: SCREEN.h * fit }}>
              <div style={{ transform: `scale(${fit})`, transformOrigin: "top left", width: SCREEN.w, height: SCREEN.h }}>
                <Desktop state={state} theme={THEMES[1]} onTab={(t) => setManual(t)} />
              </div>
            </div>
          </div>
        </div>

        {/* The caption floats over the wallpaper like a macOS panel. */}
        <div ref={caption} className="absolute bottom-[clamp(16px,6vh,64px)] left-1/2 z-20 w-[min(560px,calc(100vw-32px))] -translate-x-1/2 opacity-0 lg:left-[clamp(24px,5vw,80px)] lg:translate-x-0">
          <div className="glass glass-thick rounded-[7px] p-5 sm:p-6">
            <div className="flex items-center justify-between">
              <span className="eyebrow !text-[11px]">{s.kicker}</span>
              <span className="font-mono text-[11px] text-ink/45">
                {String(Math.max(0, step) + 1).padStart(2, "0")} / {String(STEPS.length).padStart(2, "0")}
              </span>
            </div>
            <div key={s.title} className="animate-[float-y_.6s_ease-out_1]">
              <h3 className="mt-3 text-[clamp(20px,2vw,26px)] font-semibold tracking-[-0.03em]">{s.title}</h3>
              <p className="mt-2 text-[14.5px] leading-relaxed text-ink/70">{s.body}</p>
            </div>
            <div className="mt-5 flex gap-1.5">
              {STEPS.map((x, i) => (
                <span key={x.tab} className="h-[3px] flex-1 overflow-hidden rounded-[2px] bg-white/15">
                  <span
                    className="block h-full rounded-[2px] bg-[linear-gradient(90deg,#6ef5ff,#8f7cff,#ff5ac8)] transition-transform duration-700 ease-[cubic-bezier(.16,1,.3,1)]"
                    style={{ transform: `scaleX(${i <= step ? 1 : 0})`, transformOrigin: "left" }}
                  />
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
