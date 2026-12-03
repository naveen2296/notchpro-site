"use client";

import { useEffect, useRef, useState } from "react";

/** Draws its child at a fixed design width and scales it down to fit narrower containers. */
export function FitScale({
  width,
  height,
  children,
  className,
  max = 1,
  origin = "top center",
}: {
  width: number;
  height: number;
  children: React.ReactNode;
  className?: string;
  max?: number;
  origin?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [s, setS] = useState(1);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setS(Math.min(max, e.contentRect.width / width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, [width, max]);
  return (
    <div ref={ref} className={className} style={{ height: height * s, position: "relative" }}>
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: 0,
          width,
          height,
          transform: `translateX(-50%) scale(${s})`,
          transformOrigin: origin,
        }}
      >
        {children}
      </div>
    </div>
  );
}
