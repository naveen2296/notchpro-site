"use client";

import { ScrollWords } from "@/components/fx/Split";

/* ------------------------------------------------------------------ The statement */

export function Statement() {
  return (
    <section className="relative py-[clamp(110px,16vw,220px)]" data-island="Why NotchPro" data-tone="deep">
      <div className="container-x">
        <div className="eyebrow mb-8">Why NotchPro</div>
        <ScrollWords
          className="max-w-[14ch] font-display text-[clamp(44px,7.4vw,120px)] font-bold leading-[0.98] tracking-[-0.055em]"
          accent={["job."]}
          text="The empty strip at the top of your screen just got a job."
        />
      </div>
    </section>
  );
}

