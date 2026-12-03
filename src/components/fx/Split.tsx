"use client";

import { useRef } from "react";
import { gsap, SplitText, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { INTRO_DONE, introFinished } from "./Intro";

/**
 * A heading whose lines (or words or characters) rise out of a mask with GSAP SplitText. Starts when it
 * scrolls into view, or right after the intro when `onLoad` is set.
 */
export function SplitReveal({
  children,
  as: Tag = "h2",
  className,
  type = "words",
  stagger = 0.06,
  delay = 0,
  onLoad = false,
}: {
  children: React.ReactNode;
  as?: "h1" | "h2" | "h3" | "p" | "div";
  className?: string;
  type?: "lines" | "words" | "chars";
  stagger?: number;
  delay?: number;
  onLoad?: boolean;
}) {
  const ref = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      const el = ref.current;
      if (!el || prefersReducedMotion()) return;
      let split: SplitText | null = null;
      let tween: gsap.core.Tween | null = null;
      document.fonts.ready.then(() => {
        if (!ref.current) return;
        split = SplitText.create(el, { type: type === "lines" ? "lines" : `lines,${type}`, mask: "lines", linesClass: "split-line", autoSplit: true,
          onSplit(self) {
            const targets = type === "lines" ? self.lines : type === "chars" ? self.chars : self.words;
            tween?.kill();
            tween = gsap.from(targets, {
              yPercent: 115,
              rotate: type === "chars" ? 0 : 3,
              opacity: type === "chars" ? 0 : 1,
              duration: 1.25,
              stagger,
              delay,
              ease: "expo.out",
              paused: true,
            });
            const play = () => tween?.play();
            if (onLoad) {
              if (introFinished()) play();
              else window.addEventListener(INTRO_DONE, play, { once: true });
            } else {
              gsap.timeline({ scrollTrigger: { trigger: el, start: "top 88%", once: true, onEnter: play } });
            }
            return tween;
          },
        });
      });
      return () => {
        tween?.kill();
        split?.revert();
      };
    },
    { scope: ref },
  );
  return (
    <Tag ref={ref as never} className={className}>
      {children}
    </Tag>
  );
}

/** A paragraph that lights up word by word as you scroll through it, like Apple's product pages. */
export function ScrollWords({ text, className, accent = [] }: { text: string; className?: string; accent?: string[] }) {
  const ref = useRef<HTMLParagraphElement>(null);
  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      const words = ref.current!.querySelectorAll("[data-w]");
      gsap.fromTo(
        words,
        { opacity: 0.14 },
        {
          opacity: 1,
          ease: "none",
          stagger: 0.08,
          scrollTrigger: { trigger: ref.current, start: "top 78%", end: "bottom 42%", scrub: 0.6 },
        },
      );
    },
    { scope: ref },
  );
  return (
    <p ref={ref} className={className}>
      {text.split(" ").map((w, i) => (
        <span key={i} data-w className={accent.includes(w.replace(/[.,]/g, "")) ? "text-aurora" : undefined}>
          {w}{" "}
        </span>
      ))}
    </p>
  );
}
