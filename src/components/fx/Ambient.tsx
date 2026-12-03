"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { ScrollTrigger } from "@/lib/gsap";

// The light behind the glass. Each tone is its own still layer; switching sections crossfades their opacity,
// which the GPU does for free, so nothing behind the page has to repaint while you scroll.

export const TONES: Record<string, [string, string, string]> = {
  brand: ["#2a2a2e", "#18181b", "#3a3a40"],
  violet: ["#2c2a32", "#18181b", "#3a3840"],
  teal: ["#262a2a", "#161819", "#34383a"],
  pink: ["#2e2a2c", "#1a1819", "#3e383b"],
  amber: ["#2e2b26", "#1a1816", "#3e3a33"],
  mint: ["#262b28", "#161917", "#343a36"],
  deep: ["#1c1c1f", "#111113", "#26262a"],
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
      <div className="absolute inset-0 bg-[radial-gradient(120%_90%_at_50%_40%,rgba(5,5,5,.3),rgba(5,5,5,.8))]" />
    </div>
  );
}
