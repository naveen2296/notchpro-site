"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { gsap, ScrollTrigger } from "@/lib/gsap";

// The light behind the glass: four huge soft colour fields drifting slowly under the whole page. Each
// section can ask for a tone (data-tone="pink" …) and the colours glide over as it scrolls into view, so
// every glass surface always has colour to frost.

export const TONES: Record<string, [string, string, string, string]> = {
  brand: ["#3a288c", "#107896", "#ff5ac8", "#6ef5ff"],
  violet: ["#4b2fb8", "#1a1446", "#b48cff", "#ff5ac8"],
  teal: ["#0c6c7d", "#1fb6c9", "#3a288c", "#28e6d2"],
  pink: ["#7a1f6b", "#ff5ac8", "#3a288c", "#ffb36b"],
  amber: ["#7a3a10", "#ff9f0a", "#3a288c", "#ff5ac8"],
  mint: ["#0f5a4a", "#28e6d2", "#107896", "#8f7cff"],
  deep: ["#1a1446", "#0b2a3a", "#2a1f6a", "#0f4f63"],
};

function apply(tone: string, duration = 1.4) {
  const t = TONES[tone] ?? TONES.brand;
  gsap.to(document.documentElement, { "--amb-1": t[0], "--amb-2": t[1], "--amb-3": t[2], "--amb-4": t[3], duration, ease: "sine.inOut", overwrite: "auto" });
}

export function Ambient() {
  const pathname = usePathname();

  useEffect(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>("[data-tone]"));
    const triggers = els.map((el) =>
      ScrollTrigger.create({
        trigger: el,
        start: "top 55%",
        end: "bottom 45%",
        onToggle: (self) => self.isActive && apply(el.dataset.tone || "brand"),
      }),
    );
    if (!els.length) apply("brand", 0.6);
    return () => triggers.forEach((t) => t.kill());
  }, [pathname]);

  const blob = (color: string, anim: string, style: React.CSSProperties) => (
    <div
      className="absolute aspect-square w-[75vmax] opacity-70 will-change-transform"
      style={{ background: `radial-gradient(closest-side, ${color}, transparent 72%)`, animation: anim, ...style }}
    />
  );

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-bg">
      {blob("var(--amb-1)", "drift-a 38s ease-in-out infinite", { left: "-20vmax", top: "-25vmax" })}
      {blob("var(--amb-2)", "drift-b 44s ease-in-out infinite", { right: "-25vmax", top: "-10vmax" })}
      {blob("var(--amb-3)", "drift-c 52s ease-in-out infinite", { left: "15vw", bottom: "-40vmax", opacity: 0.45 })}
      {blob("var(--amb-4)", "drift-a 60s ease-in-out infinite reverse", { right: "5vw", bottom: "-30vmax", opacity: 0.22, width: "50vmax" })}
      {/* Keep text readable: a dark veil, lighter in the middle. */}
      <div className="absolute inset-0 bg-[radial-gradient(120%_90%_at_50%_40%,rgba(4,5,13,.35),rgba(4,5,13,.82))]" />
      <div className="absolute inset-0 opacity-[0.07] [background-image:linear-gradient(rgba(255,255,255,.5)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.5)_1px,transparent_1px)] [background-size:96px_96px] [mask-image:radial-gradient(70%_60%_at_50%_30%,#000,transparent)]" />
    </div>
  );
}
