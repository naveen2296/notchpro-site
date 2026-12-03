"use client";

import { useRef } from "react";
import Link from "next/link";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { ShaderGradient } from "@/components/fx/ShaderGradient";
import { SplitWords } from "@/components/fx/Reveal";
import { Magnetic } from "@/components/fx/Magnetic";
import { FitScale } from "@/components/island/FitScale";
import { scrollToTarget } from "@/components/fx/SmoothScroll";
import { DemoScreen, SCREEN } from "./DemoScreen";
import { SITE, asset } from "@/lib/site";

const ease = [0.16, 1, 0.3, 1] as const;

export function StoreButton({ className = "", label = "Get it from the Microsoft Store" }: { className?: string; label?: string }) {
  return (
    <Magnetic>
      <a
        href={SITE.storeUrl}
        className={`group relative inline-flex h-[52px] items-center gap-3 overflow-hidden rounded-[7px] bg-white pl-4 pr-5 text-[15px] font-semibold text-[#0a0b1d] shadow-[0_10px_40px_-10px_rgba(110,245,255,.55)] transition-shadow hover:shadow-[0_14px_50px_-8px_rgba(255,90,200,.6)] ${className}`}
      >
        <span
          aria-hidden
          className="absolute inset-0 -z-0 bg-[linear-gradient(100deg,transparent_30%,rgba(110,245,255,.35)_50%,transparent_70%)]"
          style={{ animation: "sweep 3.2s ease-in-out infinite" }}
        />
        <svg aria-hidden viewBox="0 0 23 23" className="relative size-[18px]">
          <path fill="#f25022" d="M1 1h10v10H1z" />
          <path fill="#7fba00" d="M12 1h10v10H12z" />
          <path fill="#00a4ef" d="M1 12h10v10H1z" />
          <path fill="#ffb900" d="M12 12h10v10H12z" />
        </svg>
        <span className="relative">{label}</span>
        <ArrowUpRight size={17} className="relative transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
      </a>
    </Magnetic>
  );
}

export function Hero() {
  const screenRef = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: screenRef, offset: ["start end", "start 0.2"] });
  const rotateX = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [26, 0]);
  const scale = useTransform(scrollYProgress, [0, 1], reduce ? [1, 1] : [0.86, 1]);
  const y = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [60, 0]);
  const glow = useTransform(scrollYProgress, [0, 1], [0.2, 0.9]);

  return (
    <section className="relative isolate pt-[120px]" data-island="NotchPro">
      <ShaderGradient className="absolute inset-x-0 top-0 -z-10 h-[118vh]" />
      <div aria-hidden className="absolute inset-x-0 top-[70vh] -z-10 h-[50vh] bg-[linear-gradient(180deg,transparent,#05060f)]" />

      {/* Corner wordmark: the island is the menu, so this just says where you are. */}
      <Link href="/" className="absolute left-[clamp(16px,3vw,36px)] top-5 hidden items-center gap-2.5 text-[15px] font-semibold md:flex">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={asset("/icon.svg")} alt="" width={28} height={28} className="rounded-[6px]" />
        NotchPro
      </Link>
      <a
        href={SITE.storeUrl}
        className="glass absolute right-[clamp(16px,3vw,36px)] top-4 hidden h-10 items-center gap-1.5 rounded-[7px] px-4 text-[13.5px] font-medium transition hover:bg-white/10 md:flex"
      >
        Get NotchPro <ArrowUpRight size={15} />
      </a>

      <div className="container-x flex flex-col items-center text-center">
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, delay: 0.2, ease }}>
          <Link
            href="/changelog"
            className="glass group mt-8 inline-flex items-center gap-2.5 rounded-[7px] py-1.5 pl-1.5 pr-3.5 text-[13px] text-ink/85 transition hover:bg-white/10"
          >
            <span className="shrink-0 whitespace-nowrap rounded-[5px] bg-[linear-gradient(100deg,#6ef5ff,#8f7cff)] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#0a0b1d]">
              NEW {SITE.version}
            </span>
            PDF Studio flies through 1,000-page files
            <ArrowRight size={14} className="transition-transform group-hover:translate-x-0.5" />
          </Link>
        </motion.div>

        <h1 className="mt-7 max-w-[15ch] text-[clamp(46px,8.2vw,118px)] font-semibold leading-[0.95] tracking-[-0.045em]">
          <SplitWords text="The top of your screen, finally useful." accent={["useful"]} delay={0.25} />
        </h1>

        <motion.p
          className="mt-7 max-w-[58ch] text-[clamp(16px,1.6vw,19px)] leading-relaxed text-ink/70"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.75, ease }}
        >
          NotchPro is a Dynamic Island for Windows. It grows when something happens and opens when you point at it:
          music, files, clipboard, PDFs, meetings and more, one hover away.
        </motion.p>

        <motion.div
          className="mt-9 flex flex-col items-center gap-4 sm:flex-row"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.9, ease }}
        >
          <StoreButton />
          <button
            onClick={() => scrollToTarget("#tour", 0)}
            className="group inline-flex h-[52px] items-center gap-2 rounded-[7px] px-5 text-[15px] font-medium text-ink/85 transition hover:text-white"
          >
            Take the tour
            <span className="grid size-6 place-items-center rounded-[5px] bg-white/10 transition group-hover:translate-y-0.5">↓</span>
          </button>
        </motion.div>

        <motion.p
          className="mt-6 font-mono text-[12px] tracking-wide text-ink/45"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 1.1 }}
        >
          Windows 10 &amp; 11 · One-time purchase · No account, no ads, no tracking
        </motion.p>
      </div>

      <div ref={screenRef} className="container-x mt-16 pb-10 [perspective:1800px] md:mt-20">
        <motion.div style={{ rotateX, scale, y, transformOrigin: "50% 0%" }} className="relative">
          <motion.div
            aria-hidden
            className="absolute -inset-x-10 -top-10 bottom-0 -z-10 blur-[80px]"
            style={{ opacity: glow, background: "radial-gradient(60% 50% at 50% 30%, rgba(143,124,255,.55), transparent 70%)" }}
          />
          <FitScale width={SCREEN.w} height={SCREEN.h}>
            <DemoScreen />
          </FitScale>
        </motion.div>
      </div>
    </section>
  );
}
