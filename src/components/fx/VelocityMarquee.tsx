"use client";

import { useRef } from "react";
import { gsap, ScrollTrigger, useGSAP, prefersReducedMotion } from "@/lib/gsap";

/** Giant rows of words that drift on their own, speed up and lean with the scroll. */
export function VelocityMarquee({ rows }: { rows: string[][] }) {
  const root = useRef<HTMLDivElement>(null);
  useGSAP(
    () => {
      const tracks = Array.from(root.current!.querySelectorAll<HTMLElement>("[data-track]"));
      if (prefersReducedMotion()) return;
      const state = tracks.map((t, i) => ({ el: t, x: 0, dir: i % 2 ? 1 : -1, w: t.scrollWidth / 2 }));
      const skew = gsap.quickTo(tracks, "skewX", { duration: 0.6, ease: "power3" });
      const onResize = () => state.forEach((s) => (s.w = s.el.scrollWidth / 2));
      let vel = 0;
      const st = ScrollTrigger.create({ trigger: root.current, start: "top bottom", end: "bottom top", onUpdate: (self) => (vel = self.getVelocity() / 60) });
      window.addEventListener("resize", onResize);
      const tick = () => {
        const v = vel;
        vel *= 0.92;
        const boost = Math.min(18, Math.abs(v) * 0.6);
        state.forEach((s) => {
          s.x += s.dir * (0.6 + boost) * (v < 0 ? -1 : 1);
          if (s.x <= -s.w) s.x += s.w;
          if (s.x > 0) s.x -= s.w;
          gsap.set(s.el, { x: s.x });
        });
        skew(gsap.utils.clamp(-10, 10, -v * 0.35));
      };
      gsap.ticker.add(tick);
      return () => {
        gsap.ticker.remove(tick);
        st.kill();
        window.removeEventListener("resize", onResize);
      };
    },
    { scope: root },
  );
  return (
    <div ref={root} className="overflow-hidden py-4" aria-hidden>
      {rows.map((words, r) => (
        <div key={r} data-track className="flex w-max will-change-transform">
          {[0, 1].map((k) => (
            <div key={k} className="flex shrink-0 items-center">
              {words.map((w, i) => (
                <span
                  key={i}
                  className={`px-[0.25em] font-display text-[clamp(56px,10vw,160px)] font-bold leading-[1.02] tracking-[-0.05em] ${
                    (i + r) % 2 ? "text-transparent [-webkit-text-stroke:1.5px_rgba(255,255,255,.28)]" : "text-chrome"
                  }`}
                >
                  {w}
                  <span className="mx-[0.3em] inline-block h-[0.14em] w-[0.5em] translate-y-[-0.28em] rounded-full bg-[linear-gradient(90deg,#f5f5f7,#8e8e93)] align-middle" />
                </span>
              ))}
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}
