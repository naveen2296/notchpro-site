"use client";

import { motion } from "motion/react";
import { ScrollTrigger } from "@/lib/gsap";

// Every page arrives the same way: it rises out of a soft blur.
export default function Template({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24, filter: "blur(10px)" }}
      animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
      onAnimationComplete={() => {
        // A filter on an ancestor would break position: sticky and fixed children; drop it once settled.
        const el = document.querySelector<HTMLElement>("[data-page]");
        if (el) el.style.filter = "none";
        ScrollTrigger.refresh();
      }}
      data-page
    >
      {children}
    </motion.div>
  );
}
