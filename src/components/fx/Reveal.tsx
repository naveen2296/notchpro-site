"use client";

import { motion, useReducedMotion } from "motion/react";

/** Fades and lifts its children into place the first time they scroll into view. */
export function Reveal({
  children,
  delay = 0,
  y = 28,
  className,
  as = "div",
}: {
  children: React.ReactNode;
  delay?: number;
  y?: number;
  className?: string;
  as?: "div" | "li" | "section" | "span";
}) {
  const reduce = useReducedMotion();
  const M = motion[as];
  return (
    <M
      className={className}
      initial={reduce ? false : { opacity: 0, y, filter: "blur(8px)" }}
      whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      viewport={{ once: true, margin: "0px 0px -12% 0px" }}
      transition={{ duration: 0.9, delay, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </M>
  );
}

/** A heading whose words rise out of a mask one after another. */
export function SplitWords({
  text,
  className,
  delay = 0,
  stagger = 0.06,
  accent,
}: {
  text: string;
  className?: string;
  delay?: number;
  stagger?: number;
  /** Words (exact match) drawn in the italic serif with the aurora gradient. */
  accent?: string[];
}) {
  const reduce = useReducedMotion();
  const words = text.split(" ");
  return (
    <span className={className} aria-label={text}>
      {words.map((w, i) => {
        const isAccent = accent?.includes(w.replace(/[.,]/g, ""));
        return (
          <span key={i} aria-hidden className="inline-block overflow-hidden pb-[0.12em] align-bottom" style={{ marginRight: "0.24em" }}>
            <motion.span
              className={isAccent ? "inline-block pr-[0.06em] font-serif font-normal italic text-aurora" : "inline-block"}
              initial={reduce ? false : { y: "110%", rotate: 4 }}
              whileInView={{ y: "0%", rotate: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 1, delay: delay + i * stagger, ease: [0.16, 1, 0.3, 1] }}
            >
              {w}
            </motion.span>
          </span>
        );
      })}
    </span>
  );
}
