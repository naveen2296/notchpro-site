"use client";

import { useEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";
import { useClientValue } from "@/lib/useClient";

// A soft light that drifts after the mouse, like a lamp moving over glass. The real cursor always stays
// visible and exact; the light only brightens a little over things you can click.

export function Cursor() {
  const light = useRef<HTMLDivElement>(null);
  const on = useClientValue(
    () => window.matchMedia("(pointer: fine) and (hover: hover)").matches && !window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    false,
  );

  useEffect(() => {
    if (!on || !light.current) return;
    const el = light.current;
    gsap.set(el, { xPercent: -50, yPercent: -50, x: window.innerWidth / 2, y: -400 });
    const qx = gsap.quickTo(el, "x", { duration: 0.9, ease: "power3" });
    const qy = gsap.quickTo(el, "y", { duration: 0.9, ease: "power3" });
    let hot = false;
    const move = (e: PointerEvent) => {
      qx(e.clientX);
      qy(e.clientY);
      const h = !!(e.target as HTMLElement | null)?.closest("a, button, [role='button'], [role='tab'], [role='radio']");
      if (h !== hot) {
        hot = h;
        gsap.to(el, { opacity: h ? 1 : 0.7, scale: h ? 1.25 : 1, duration: 0.6, ease: "expo.out" });
      }
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => window.removeEventListener("pointermove", move);
  }, [on]);

  if (!on) return null;
  return (
    <div
      ref={light}
      aria-hidden
      className="pointer-events-none fixed left-0 top-0 -z-[5] size-[560px] opacity-70"
      style={{ background: "radial-gradient(closest-side, rgba(143,124,255,.14), rgba(110,245,255,.05) 55%, transparent)" }}
    />
  );
}
