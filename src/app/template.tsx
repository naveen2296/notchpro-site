"use client";

import { motion } from "motion/react";
import { ScrollTrigger } from "@/lib/gsap";

// Every page arrives the same way: it rises and fades in.
export default function Template({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
      onAnimationComplete={() => {
        ScrollTrigger.refresh();
      }}
      data-page
    >
      {children}
    </motion.div>
  );
}
