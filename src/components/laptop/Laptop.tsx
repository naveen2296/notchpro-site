"use client";

import { forwardRef } from "react";

// A Windows laptop, drawn in CSS: aluminium lid with a black glass bezel and camera, the screen with a soft
// glare, the hinge, and the base with its thumb notch and a floor shadow. `children` fill the screen.
// variant="tablet" drops the base for narrow screens.

type Props = { children: React.ReactNode; className?: string; variant?: "laptop" | "tablet"; lidRef?: React.Ref<HTMLDivElement> };

export const Laptop = forwardRef<HTMLDivElement, Props>(function Laptop({ children, className, variant = "laptop", lidRef }, ref) {
  const tablet = variant === "tablet";
  return (
    <div ref={ref} className={`relative [perspective:2400px] ${className ?? ""}`}>
      {/* Lid */}
      <div ref={lidRef} className="relative origin-bottom will-change-transform [transform-style:preserve-3d]">
        <div
          className="relative rounded-[26px] p-[2px]"
          style={{
            background: "linear-gradient(180deg, #5b5b60 0%, #2a2a2d 22%, #19191b 70%, #3a3a3e 100%)",
            boxShadow: "0 60px 120px -40px rgba(0,0,0,.95), 0 30px 60px -30px rgba(0,0,0,.8), 0 0 0 1px rgba(255,255,255,.06)",
          }}
        >
          <div className="relative rounded-[24px] bg-[#060607] px-[1.3%] pb-[1.3%] pt-[2.2%] shadow-[inset_0_0_0_1px_rgba(255,255,255,.05)]">
            {/* Camera */}
            <div className="absolute left-1/2 top-[0.75%] flex -translate-x-1/2 items-center gap-1.5" aria-hidden>
              <span className="block size-[7px] rounded-full bg-[radial-gradient(circle_at_35%_35%,#3a3a55,#0a0a10_60%)] shadow-[0_0_0_1.5px_#121214]" />
              <span className="block size-[3px] rounded-full bg-[#1f3a24] opacity-70" />
            </div>
            {/* Screen */}
            <div className="relative overflow-hidden rounded-[12px] bg-black">
              {children}
              <div aria-hidden className="pointer-events-none absolute inset-0 bg-[linear-gradient(115deg,rgba(255,255,255,.07)_0%,rgba(255,255,255,.02)_28%,transparent_42%)]" />
            </div>
          </div>
        </div>
      </div>

      {!tablet && (
        <>
          {/* Hinge */}
          <div aria-hidden className="relative z-[1] mx-auto -mt-[2px] h-[10px] w-[86%] rounded-b-[10px] bg-[linear-gradient(180deg,#0b0b0c,#232326_70%,#2e2e31)] shadow-[inset_0_1px_0_rgba(255,255,255,.05)]" />
          {/* Base, seen from the front */}
          <div aria-hidden className="relative -mx-[5%] h-[20px] rounded-b-[26px] rounded-t-[4px]" style={{ background: "linear-gradient(180deg, #8e8e93 0%, #4a4a4f 18%, #2a2a2d 55%, #121214 100%)", boxShadow: "inset 0 1px 0 rgba(255,255,255,.55), 0 30px 40px -20px rgba(0,0,0,.9)" }}>
            <div className="absolute left-1/2 top-0 h-[7px] w-[16%] -translate-x-1/2 rounded-b-[8px] bg-[linear-gradient(180deg,#1a1a1c,#3a3a3e)] shadow-[inset_0_-1px_0_rgba(255,255,255,.15)]" />
          </div>
          {/* Floor shadow */}
          <div aria-hidden className="mx-auto -mt-1 h-10 w-[96%] bg-[radial-gradient(50%_60%_at_50%_0%,rgba(0,0,0,.85),transparent_70%)]" />
        </>
      )}
    </div>
  );
});
