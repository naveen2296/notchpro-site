"use client";

import { useRef } from "react";
import clsx from "clsx";
import { gsap } from "@/lib/gsap";

/**
 * A glass card that tilts toward the pointer in 3D, with a glare that follows it and a rim that lights up
 * nearby. `color` tints the light ("r,g,b").
 */
export function TiltCard({
  children,
  className,
  color = "110,245,255",
  max = 7,
  glass = "glass",
}: {
  children: React.ReactNode;
  className?: string;
  color?: string;
  max?: number;
  glass?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const qx = useRef<gsap.QuickToFunc | null>(null);
  const qy = useRef<gsap.QuickToFunc | null>(null);

  const ensure = () => {
    if (!qx.current && inner.current) {
      qx.current = gsap.quickTo(inner.current, "rotationY", { duration: 0.7, ease: "power3" });
      qy.current = gsap.quickTo(inner.current, "rotationX", { duration: 0.7, ease: "power3" });
    }
  };

  return (
    <div
      ref={ref}
      className={clsx("group/tilt [perspective:1100px]", className)}
      onPointerMove={(e) => {
        if (e.pointerType !== "mouse") return;
        ensure();
        const r = ref.current!.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width;
        const py = (e.clientY - r.top) / r.height;
        qx.current?.((px - 0.5) * 2 * max);
        qy.current?.(-(py - 0.5) * 2 * max);
        inner.current!.style.setProperty("--mx", `${px * 100}%`);
        inner.current!.style.setProperty("--my", `${py * 100}%`);
      }}
      onPointerLeave={() => {
        qx.current?.(0);
        qy.current?.(0);
      }}
    >
      <div ref={inner} className={clsx(glass, "relative h-full overflow-hidden rounded-[26px] [transform-style:preserve-3d]")} style={{ ["--spot" as string]: color }}>
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 z-0 opacity-0 transition-opacity duration-500 group-hover/tilt:opacity-100"
          style={{ background: "radial-gradient(520px circle at var(--mx,50%) var(--my,50%), rgba(var(--spot),.16), transparent 55%)" }}
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 z-[2] rounded-[26px] opacity-0 transition-opacity duration-500 group-hover/tilt:opacity-100"
          style={{
            padding: 1,
            background: "radial-gradient(300px circle at var(--mx,50%) var(--my,50%), rgba(var(--spot),.75), transparent 70%)",
            WebkitMask: "linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)",
            WebkitMaskComposite: "xor",
            maskComposite: "exclude",
          }}
        />
        <div className="relative z-[1] h-full">{children}</div>
      </div>
    </div>
  );
}
