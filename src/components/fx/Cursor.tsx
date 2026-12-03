"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "@/lib/gsap";
import { useClientValue } from "@/lib/useClient";

// A two-part cursor for mouse users: a precise dot that sits exactly on the pointer, and a glass lens that
// trails it, grows over anything clickable and can show a label (data-cursor="Open"). Both are rounded
// squares, never circles. Hidden over the live island demos (data-cursor="native"), where precision matters.

export function Cursor() {
  const dot = useRef<HTMLDivElement>(null);
  const lens = useRef<HTMLDivElement>(null);
  const [label, setLabel] = useState("");
  const on = useClientValue(
    () => window.matchMedia("(pointer: fine) and (hover: hover)").matches && !window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    false,
  );

  useEffect(() => {
    if (!on) return;
    document.documentElement.classList.add("has-cursor");

    const d = dot.current!;
    const l = lens.current!;
    gsap.set([d, l], { xPercent: -50, yPercent: -50, x: -100, y: -100 });
    const dx = gsap.quickTo(d, "x", { duration: 0.08, ease: "power3" });
    const dy = gsap.quickTo(d, "y", { duration: 0.08, ease: "power3" });
    const lx = gsap.quickTo(l, "x", { duration: 0.55, ease: "power3" });
    const ly = gsap.quickTo(l, "y", { duration: 0.55, ease: "power3" });

    let mode = "";
    const move = (e: PointerEvent) => {
      dx(e.clientX);
      dy(e.clientY);
      lx(e.clientX);
      ly(e.clientY);
      const t = e.target as HTMLElement | null;
      const tagged = t?.closest<HTMLElement>("[data-cursor]");
      const native = tagged?.dataset.cursor === "native";
      const text = t?.closest("input, textarea");
      const hot = !native && t?.closest("a, button, [role='button'], [role='radio'], [role='slider'], summary, label");
      const next = native || text ? "native" : tagged?.dataset.cursor ? "label" : hot ? "hot" : "";
      if (next !== mode) {
        mode = next;
        setLabel(next === "label" ? tagged!.dataset.cursor! : "");
        gsap.to(l, {
          width: next === "label" ? 92 : next === "hot" ? 54 : 34,
          height: next === "label" ? 92 : next === "hot" ? 54 : 34,
          opacity: next === "native" ? 0 : 1,
          duration: 0.5,
          ease: "expo.out",
        });
        gsap.to(d, { opacity: next === "native" || next === "label" ? 0 : 1, scale: next === "hot" ? 0.5 : 1, duration: 0.3 });
        document.documentElement.classList.toggle("has-cursor", next !== "native");
      }
    };
    const leave = () => gsap.to([d, l], { opacity: 0, duration: 0.3 });
    const enter = () => gsap.to([d, l], { opacity: 1, duration: 0.3 });
    const down = () => gsap.to(l, { scale: 0.85, duration: 0.2 });
    const up = () => gsap.to(l, { scale: 1, duration: 0.4, ease: "elastic.out(1,0.5)" });
    window.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("pointerleave", leave);
    document.addEventListener("pointerenter", enter);
    window.addEventListener("pointerdown", down);
    window.addEventListener("pointerup", up);
    return () => {
      document.documentElement.classList.remove("has-cursor");
      window.removeEventListener("pointermove", move);
      document.removeEventListener("pointerleave", leave);
      document.removeEventListener("pointerenter", enter);
      window.removeEventListener("pointerdown", down);
      window.removeEventListener("pointerup", up);
    };
  }, [on]);

  return (
    <>
      <div
        ref={lens}
        aria-hidden
        hidden={!on}
        className="pointer-events-none fixed left-0 top-0 z-[90] grid size-[34px] place-items-center rounded-[7px] border border-white/25 text-[11px] font-semibold uppercase tracking-[0.12em] text-white"
        style={{
          // Clear glass: tinted and rimmed but never blurred, so the label under it stays readable.
          background: "linear-gradient(160deg, rgba(255,255,255,.12), rgba(255,255,255,.02))",
          boxShadow: "inset 0 1px 0 rgba(255,255,255,.4), inset 0 0 0 1px rgba(255,255,255,.08), 0 8px 30px -10px rgba(0,0,0,.5)",
        }}
      >
        {label}
      </div>
      <div ref={dot} hidden={!on} aria-hidden className="pointer-events-none fixed left-0 top-0 z-[91] size-[7px] rounded-[2px] bg-white mix-blend-difference" />
    </>
  );
}
