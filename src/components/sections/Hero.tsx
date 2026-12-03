"use client";

import { useRef } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { gsap, useGSAP, ScrollTrigger, prefersReducedMotion } from "@/lib/gsap";
import { SplitReveal } from "@/components/fx/Split";
import { Magnetic } from "@/components/fx/Magnetic";
import { useLiquidGlass } from "@/components/fx/LiquidGlass";
import { INTRO_DONE, introFinished } from "@/components/fx/Intro";
import { scrollToTarget } from "@/components/fx/SmoothScroll";
import { SITE } from "@/lib/site";
import { useClientValue } from "@/lib/useClient";

let webglCache: boolean | undefined;
function hasWebGL() {
  if (webglCache === undefined) {
    try {
      const c = document.createElement("canvas");
      webglCache = !!(c.getContext("webgl2") || c.getContext("webgl"));
    } catch {
      webglCache = false;
    }
  }
  return webglCache;
}

const HeroScene = dynamic(() => import("@/components/hero3d/HeroScene"), { ssr: false });

export function StoreButton({ className = "", label = "Get it from the Microsoft Store" }: { className?: string; label?: string }) {
  return (
    <Magnetic>
      <a href={SITE.storeUrl} className={`btn btn-primary group ${className}`} data-cursor="Buy">
        <span
          aria-hidden
          className="absolute inset-0 bg-[linear-gradient(100deg,transparent_30%,rgba(110,245,255,.4)_50%,transparent_70%)]"
          style={{ animation: "sweep 3.4s ease-in-out infinite" }}
        />
        <svg aria-hidden viewBox="0 0 23 23" className="relative size-[18px]">
          <path fill="#f25022" d="M1 1h10v10H1z" />
          <path fill="#7fba00" d="M12 1h10v10H12z" />
          <path fill="#00a4ef" d="M1 12h10v10H1z" />
          <path fill="#ffb900" d="M12 12h10v10H12z" />
        </svg>
        <span className="relative">{label}</span>
        <ArrowUpRight size={17} className="relative transition-transform duration-500 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
      </a>
    </Magnetic>
  );
}

function GlassChip({ children, href }: { children: React.ReactNode; href: string }) {
  const ref = useRef<HTMLAnchorElement>(null);
  useLiquidGlass(ref, { radius: 7, band: 14, scale: 30, blur: 16 });
  return (
    <Link ref={ref} href={href} className="glass glass-thin group inline-flex items-center gap-2.5 rounded-[7px] py-1.5 pl-1.5 pr-3.5 text-[13px] text-ink/90">
      {children}
    </Link>
  );
}

/** Shown where WebGL isn't available: the same composition in CSS, with a frosted pill over the wordmark. */
function FallbackScene() {
  return (
    <div className="absolute inset-0 grid place-items-center overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(60%_50%_at_25%_35%,rgba(58,40,140,.9),transparent_70%),radial-gradient(50%_45%_at_80%_40%,rgba(16,120,150,.8),transparent_70%),radial-gradient(40%_40%_at_55%_75%,rgba(255,90,200,.45),transparent_70%)]" />
      <div className="font-display text-[22vw] font-extrabold leading-none tracking-[-0.07em] text-white/90">NotchPro</div>
      <div className="glass absolute h-[16vw] max-h-[150px] w-[52vw] max-w-[520px] rounded-[7px]" />
    </div>
  );
}

export function Hero() {
  const section = useRef<HTMLElement>(null);
  const overlay = useRef<HTMLDivElement>(null);
  const progress = useRef(0);
  const webgl = useClientValue<boolean | null>(hasWebGL, null);

  useGSAP(
    () => {
      const reduce = prefersReducedMotion();
      // Scroll: the island lifts away and the words drift up and fade.
      ScrollTrigger.create({
        trigger: section.current,
        start: "top top",
        end: "bottom top",
        scrub: true,
        onUpdate: (self) => (progress.current = reduce ? 0 : self.progress),
      });
      if (!reduce) {
        gsap.to(overlay.current, {
          yPercent: -18,
          opacity: 0,
          ease: "none",
          scrollTrigger: { trigger: section.current, start: "top top", end: "70% top", scrub: true },
        });
      }
      // Entrance, after the intro.
      const items = overlay.current!.querySelectorAll("[data-in]");
      gsap.set(items, { y: 30, opacity: 0 });
      const play = () => gsap.to(items, { y: 0, opacity: 1, duration: 1.3, stagger: 0.08, delay: 0.35, ease: "expo.out" });
      if (introFinished()) play();
      else window.addEventListener(INTRO_DONE, play, { once: true });
    },
    { scope: section },
  );

  return (
    <section ref={section} className="relative h-[100svh] min-h-[640px] overflow-hidden" data-island="NotchPro" data-tone="brand">
      <div className="absolute inset-0">{webgl === null ? null : webgl ? <HeroScene progress={progress} /> : <FallbackScene />}</div>
      {/* Fade the scene into the page and keep the text readable. */}
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(4,5,13,.35)_0%,transparent_22%,transparent_55%,rgba(4,5,13,.85)_88%,#04050d)]" />

      <div ref={overlay} className="container-x pointer-events-none relative flex h-full flex-col justify-end pb-[clamp(28px,6vh,64px)]">
        <div className="pointer-events-auto grid items-end gap-8 lg:grid-cols-[1.25fr_1fr]">
          <div>
            <div data-in>
              <GlassChip href="/changelog">
                <span className="shrink-0 rounded-[5px] bg-[linear-gradient(100deg,#6ef5ff,#8f7cff)] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#07081a]">
                  NEW {SITE.version}
                </span>
                PDF Studio flies through 1,000-page files
                <ArrowRight size={14} className="transition-transform group-hover:translate-x-0.5" />
              </GlassChip>
            </div>
            <SplitReveal as="h1" onLoad type="words" stagger={0.05} delay={0.25} className="mt-6 max-w-[14ch] text-[clamp(40px,6vw,92px)] font-bold leading-[0.95] tracking-[-0.05em]">
              The top of your screen, <span className="accent-grad font-serif font-normal italic tracking-[-0.02em]">finally useful.</span>
            </SplitReveal>
          </div>
          <div className="lg:pb-2">
            <p data-in className="max-w-[46ch] text-[clamp(16px,1.35vw,18.5px)] leading-relaxed text-ink/75">
              NotchPro is a Dynamic Island for Windows. It grows when something happens and opens when you point at it:
              music, files, clipboard, PDFs, meetings and more, one hover away.
            </p>
            <div data-in className="mt-7 flex flex-wrap items-center gap-3">
              <StoreButton />
              <button onClick={() => scrollToTarget("#how", 0)} className="btn btn-glass glass glass-thin" data-cursor="Tour">
                See how it works
              </button>
            </div>
            <p data-in className="mt-5 font-mono text-[11.5px] tracking-wide text-ink/45">
              Windows 10 &amp; 11 · One-time purchase · No account, no ads, no tracking
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
