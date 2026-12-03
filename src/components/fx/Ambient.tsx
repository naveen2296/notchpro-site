"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { ScrollTrigger } from "@/lib/gsap";

// The light behind the glass. Each tone is its own still layer; switching sections crossfades their opacity,
// which the GPU does for free, so nothing behind the page has to repaint while you scroll.

export const TONES: Record<string, [string, string, string]> = {
  brand: ["#3a288c", "#107896", "#ff5ac8"],
  violet: ["#4b2fb8", "#2a1f6a", "#ff5ac8"],
  teal: ["#0c6c7d", "#1fb6c9", "#3a288c"],
  pink: ["#7a1f6b", "#ff5ac8", "#3a288c"],
  amber: ["#7a3a10", "#ff9f0a", "#3a288c"],
  mint: ["#0f5a4a", "#28e6d2", "#107896"],
  deep: ["#1a1446", "#0b2a3a", "#2a1f6a"],
};

export function Ambient() {
  const pathname = usePathname();
  const [tone, setTone] = useState("brand");

  useEffect(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>("[data-tone]"));
    const triggers = els.map((el) =>
      ScrollTrigger.create({
        trigger: el,
        start: "top 55%",
        end: "bottom 45%",
        onToggle: (self) => self.isActive && setTone(el.dataset.tone || "brand"),
      }),
    );
    return () => triggers.forEach((t) => t.kill());
  }, [pathname]);

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-bg">
      {Object.entries(TONES).map(([k, [a, b, c]]) => (
        <div
          key={k}
          className="absolute inset-0 transition-opacity duration-[1600ms] ease-out"
          style={{
            opacity: k === tone ? 1 : 0,
            background: `radial-gradient(65vmax 50vmax at 8% -5%, ${a}cc, transparent 70%), radial-gradient(55vmax 45vmax at 100% 12%, ${b}99, transparent 70%), radial-gradient(55vmax 40vmax at 45% 115%, ${c}55, transparent 70%)`,
          }}
        />
      ))}
      <div className="absolute inset-0 bg-[radial-gradient(120%_90%_at_50%_40%,rgba(4,5,13,.3),rgba(4,5,13,.8))]" />
    </div>
  );
}
