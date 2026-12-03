"use client";

import { useRef } from "react";
import clsx from "clsx";

/** A card with a soft light that follows the pointer, and a rim that lights up near it. */
export function Spotlight({
  children,
  className,
  color = "110,245,255",
  as: Tag = "div",
}: {
  children: React.ReactNode;
  className?: string;
  color?: string;
  as?: "div" | "article" | "li";
}) {
  const ref = useRef<HTMLDivElement>(null);
  return (
    <Tag
      ref={ref as React.Ref<never>}
      onPointerMove={(e: React.PointerEvent<HTMLElement>) => {
        const el = ref.current;
        if (!el) return;
        const r = el.getBoundingClientRect();
        el.style.setProperty("--mx", `${e.clientX - r.left}px`);
        el.style.setProperty("--my", `${e.clientY - r.top}px`);
      }}
      className={clsx(
        "group/spot relative isolate overflow-hidden rounded-[7px] border border-white/[0.07] bg-[linear-gradient(180deg,rgba(255,255,255,.045),rgba(255,255,255,.012))]",
        className,
      )}
      style={{ ["--spot" as string]: color }}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 opacity-0 transition-opacity duration-500 group-hover/spot:opacity-100"
        style={{ background: "radial-gradient(420px circle at var(--mx,50%) var(--my,50%), rgba(var(--spot),.10), transparent 60%)" }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 rounded-[7px] opacity-0 transition-opacity duration-500 group-hover/spot:opacity-100"
        style={{
          padding: 1,
          background: "radial-gradient(260px circle at var(--mx,50%) var(--my,50%), rgba(var(--spot),.55), transparent 70%)",
          WebkitMask: "linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)",
          WebkitMaskComposite: "xor",
          maskComposite: "exclude",
        }}
      />
      {children}
    </Tag>
  );
}
