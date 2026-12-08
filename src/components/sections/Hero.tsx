"use client";

import { useEffect, useRef, useState } from "react";
import { Command, FileUp, Hand, MousePointer2, MousePointerClick } from "lucide-react";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { Laptop } from "@/components/laptop/Laptop";
import { IslandScreen, SCREEN_SIZE } from "@/components/playground/IslandScreen";
import { ACTS, Compact, Expanded, useDemoLive, type ActId } from "@/components/playground/acts";
import { ONYX, themeVars } from "@/components/island/themes";
import { openPalette } from "@/components/palette/SitePalette";
import { StoreButton } from "@/components/StoreButton";
import { SITE } from "@/lib/site";

// The first screen. Left: the words, the numbers and the way in. Right: a laptop that opens its lid on load,
// with the real, interactive island at the top of its screen; live islands float around it at different
// depths, wired to the notch by light, and fly back into it as you scroll.

const CANVAS = { w: 1400, h: 800 };
const LID = { x: 150, y: 30, w: 1100 };
const NOTCH = { x: LID.x + LID.w / 2, y: LID.y + 30 };

type Sat = { id: ActId; x: number; y: number; f: number; expanded?: boolean; depth: number; anchor: [number, number] };
const SATS: Sat[] = [
  { id: "timer", x: 0, y: 92, f: 0.9, depth: 1.2, anchor: [261, 114] },
  { id: "music", x: -30, y: 300, f: 0.64, expanded: true, depth: 1.6, anchor: [328, 366] },
  { id: "buds", x: 20, y: 600, f: 0.85, depth: 1.1, anchor: [318, 620] },
  { id: "call", x: 1100, y: 70, f: 0.8, depth: 0.9, anchor: [1100, 94] },
  { id: "message", x: 1080, y: 290, f: 0.74, depth: 1.4, anchor: [1080, 314] },
  { id: "claude", x: 1070, y: 540, f: 0.74, depth: 1.8, anchor: [1070, 578] },
];

/** Width of whichever element is attached now (a callback ref, so switching layouts re-measures). */
function useWidth<T extends HTMLElement>() {
  const [el, setEl] = useState<T | null>(null);
  const [w, setW] = useState(0);
  useEffect(() => {
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setW(e.contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, [el]);
  return [setEl, w] as const;
}

function Satellite({ s, live }: { s: Sat; live: ReturnType<typeof useDemoLive> }) {
  const A = ACTS[s.id];
  const [w, h] = s.expanded ? A.expanded : A.compact;
  const r = s.expanded ? 36 : Math.min(h / 2, 30);
  return (
    <div data-par={s.depth} className="pointer-events-auto absolute" style={{ left: s.x, top: s.y, width: w * s.f, height: h * s.f }}>
      <div data-sat className="h-full w-full">
        <div data-pop className="h-full w-full">
        <div className="h-full w-full" style={{ animation: `float-y ${5 + s.depth * 1.3}s ease-in-out ${s.depth}s infinite` }}>
          <div
            className="relative overflow-hidden"
            style={{
              ...themeVars(ONYX),
              width: w,
              height: h,
              transform: `scale(${s.f})`,
              transformOrigin: "top left",
              borderRadius: r,
              color: "var(--is-fg)",
              background: "linear-gradient(190deg, #1a1a1c, #050505)",
              boxShadow: "0 40px 80px -24px rgba(0,0,0,.95), inset 0 1px 0 rgba(255,255,255,.14), inset 0 0 0 1px rgba(255,255,255,.07)",
              fontFamily: '"Segoe UI Variable Text", "Segoe UI", var(--font-sans)',
            }}
          >
            {s.expanded ? <Expanded id={s.id} live={live} /> : <Compact id={s.id} live={live} />}
          </div>
        </div>
        </div>
      </div>
    </div>
  );
}

export function Hero() {
  const section = useRef<HTMLElement>(null);
  const lid = useRef<HTMLDivElement>(null);
  const stageInner = useRef<HTMLDivElement>(null);
  const [stageRef, stageW] = useWidth<HTMLDivElement>();
  const [screenRef, screenW] = useWidth<HTMLDivElement>();
  const [entered, setEntered] = useState(false);
  const [vw, setVw] = useState(1440);
  const live = useDemoLive();

  useEffect(() => {
    const f = () => setVw(document.documentElement.clientWidth);
    f();
    window.addEventListener("resize", f);
    return () => window.removeEventListener("resize", f);
  }, []);

  const compact = vw < 640;
  const showSats = vw >= 900;
  const scr = compact ? SCREEN_SIZE.compact : SCREEN_SIZE.desktop;
  const canvasScale = Math.min(1.05, stageW / CANVAS.w);

  useGSAP(
    () => {
      const reduce = prefersReducedMotion();
      const q = gsap.utils.selector(section);
      if (reduce) {
        setEntered(true);
        return;
      }
      // The lid opens, the screen powers on, the islands pop out along their beams.
      const tl = gsap.timeline({ delay: 0.15 });
      tl.fromTo(lid.current, { rotateX: -96 }, { rotateX: 0, duration: 1.7, ease: "expo.out" })
        .fromTo(q("[data-screen]"), { opacity: 0, filter: "brightness(2.4)" }, { opacity: 1, filter: "brightness(1)", duration: 0.9, ease: "power2.out" }, 0.55)
        .add(() => setEntered(true), 0.9)
        .fromTo(q("[data-in]"), { y: 36, opacity: 0 }, { y: 0, opacity: 1, duration: 1.2, stagger: 0.07, ease: "expo.out" }, 0.1)
        .fromTo(q("[data-beam]"), { strokeDashoffset: 600, opacity: 0 }, { strokeDashoffset: 0, opacity: 1, duration: 1.2, stagger: 0.06, ease: "power2.out" }, 1.0)
        .fromTo(q("[data-pop]"), { scale: 0.2, opacity: 0 }, { scale: 1, opacity: 1, duration: 1, stagger: 0.07, ease: "back.out(1.5)" }, 1.15);

      // Scrolling away: every island flies back into the notch.
      q("[data-par]").forEach((el) => {
        const box = el as HTMLElement;
        const cx = box.offsetLeft + box.offsetWidth / 2;
        const cy = box.offsetTop + box.offsetHeight / 2;
        gsap.to(box.querySelector("[data-sat]"), {
          x: NOTCH.x - cx,
          y: NOTCH.y - cy,
          scale: 0.1,
          autoAlpha: 0,
          ease: "power2.in",
          scrollTrigger: { trigger: section.current, start: "top top", end: "60% top", scrub: 0.6 },
        });
      });
      gsap.to(q("[data-beams]"), { opacity: 0, ease: "none", scrollTrigger: { trigger: section.current, start: "top top", end: "40% top", scrub: true } });
    },
    { scope: section },
  );

  // Depth: the islands drift with the mouse, nearer ones more; the laptop leans a touch.
  useEffect(() => {
    const el = section.current;
    if (!el || prefersReducedMotion() || !window.matchMedia("(pointer: fine)").matches) return;
    const layers = Array.from(el.querySelectorAll<HTMLElement>("[data-par]")).map((n) => ({
      d: Number(n.dataset.par),
      x: gsap.quickTo(n, "x", { duration: 1.1, ease: "power3" }),
      y: gsap.quickTo(n, "y", { duration: 1.1, ease: "power3" }),
    }));
    const rx = stageInner.current ? gsap.quickTo(stageInner.current, "rotationX", { duration: 1.2, ease: "power3" }) : null;
    const ry = stageInner.current ? gsap.quickTo(stageInner.current, "rotationY", { duration: 1.2, ease: "power3" }) : null;
    const move = (e: PointerEvent) => {
      const px = e.clientX / window.innerWidth - 0.5;
      const py = e.clientY / window.innerHeight - 0.5;
      layers.forEach((l) => {
        l.x(px * 26 * l.d);
        l.y(py * 18 * l.d);
      });
      rx?.(-py * 4);
      ry?.(px * 5);
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => window.removeEventListener("pointermove", move);
  }, [showSats, stageW]);

  return (
    <section ref={section} className="relative isolate overflow-hidden pt-[clamp(76px,10vh,110px)]" data-island="NotchPro" data-tone="brand">
      {/* Studio light from above. */}
      <div aria-hidden className="absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-[radial-gradient(55%_50%_at_68%_18%,rgba(255,255,255,.12),transparent_70%),radial-gradient(40%_40%_at_10%_80%,rgba(255,255,255,.05),transparent_70%)]" />
        <div className="absolute inset-0 opacity-[0.07] [background-image:linear-gradient(rgba(255,255,255,.6)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.6)_1px,transparent_1px)] [background-size:72px_72px] [mask-image:radial-gradient(60%_60%_at_50%_45%,#000,transparent)]" />
      </div>

      <div className="mx-auto w-full max-w-[1560px] px-[clamp(16px,3vw,48px)] pb-10">
        {/* Words */}
        <div className="relative z-10 mx-auto flex max-w-[1100px] flex-col items-center text-center">
          <div data-in className="inline-flex items-center gap-2.5 rounded-full border border-white/12 bg-white/[0.06] py-1.5 pl-1.5 pr-4 text-[13px] text-ink/80 shadow-[inset_0_1px_0_rgba(255,255,255,.1)]">
            <span className="rounded-full bg-white px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[#0a0a0b]">v{SITE.version}</span>
            A Dynamic Island for Windows 10 &amp; 11
          </div>
          <h1 data-in className="mt-5 text-[clamp(42px,6vw,104px)] font-bold leading-[0.94] tracking-[-0.055em]">
            <span className="text-chrome">The top of your screen,</span>{" "}
            <span className="accent-grad font-serif font-normal italic tracking-[-0.025em]">finally useful.</span>
          </h1>
          <div data-in className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <StoreButton />
            <button onClick={() => openPalette()} className="btn glass gap-2">
              <Command size={16} /> Try the palette
              <kbd className="rounded-full bg-white/10 px-2 py-0.5 font-mono text-[11px] text-ink/70 pointer-coarse:hidden">Ctrl ⇧ Space</kbd>
            </button>
          </div>
        </div>

        {/* The laptop and its islands */}
        {showSats ? (
          <div ref={stageRef} className="relative mx-auto mt-8 max-w-[1500px] [perspective:2600px] max-[899px]:hidden" style={{ height: stageW ? CANVAS.h * canvasScale : undefined }}>
            <div className="absolute left-1/2 top-0" style={{ width: CANVAS.w, height: CANVAS.h, transform: `translateX(-50%) scale(${canvasScale || 0.0001})`, transformOrigin: "top center" }}>
              <div ref={stageInner} className="relative h-full w-full [transform-style:preserve-3d]">
                <div className="absolute" style={{ left: LID.x, top: LID.y, width: LID.w }}>
                  <Laptop lidRef={lid} variant={compact ? "tablet" : "laptop"}>
                  <div ref={screenRef} className="relative w-full" style={{ aspectRatio: `${scr.w} / ${scr.h}` }} data-screen>
                    <div className="absolute left-0 top-0 origin-top-left" style={{ transform: `scale(${screenW / scr.w || 0.0001})` }}>
                      <IslandScreen compact={compact} entered={entered} />
                    </div>
                  </div>
                </Laptop>
                </div>
              <>
                  <svg data-beams className="pointer-events-none absolute inset-0 z-10 overflow-visible" width={CANVAS.w} height={CANVAS.h} aria-hidden>
                    <defs>
                      <linearGradient id="beam" x1="0" x2="1">
                        <stop offset="0" stopColor="#fff" stopOpacity=".05" />
                        <stop offset=".5" stopColor="#fff" stopOpacity=".55" />
                        <stop offset="1" stopColor="#fff" stopOpacity=".05" />
                      </linearGradient>
                    </defs>
                    {SATS.map((s) => {
                      const [ax, ay] = s.anchor;
                      const mx = (NOTCH.x + ax) / 2;
                      const d = `M ${NOTCH.x} ${NOTCH.y} C ${mx} ${NOTCH.y + 40}, ${mx} ${ay}, ${ax} ${ay}`;
                      return (
                        <g key={s.id}>
                          <path data-beam d={d} fill="none" stroke="url(#beam)" strokeWidth={1.2} strokeDasharray="600" />
                          <path d={d} fill="none" stroke="#fff" strokeOpacity=".55" strokeWidth={1.6} strokeLinecap="round" strokeDasharray="2 22" />
                        </g>
                      );
                    })}
                  </svg>
                  <div className="pointer-events-none absolute inset-0 z-20">
                    {SATS.map((s) => (
                      <Satellite key={s.id} s={s} live={live} />
                    ))}
                  </div>
                </>
              </div>
            </div>
          </div>
        ) : (
          <div className={`relative mx-auto mt-7 min-[900px]:hidden ${compact ? "max-w-[420px]" : "max-w-[760px]"}`}>
            <Laptop lidRef={lid} variant={compact ? "tablet" : "laptop"}>
                  <div ref={screenRef} className="relative w-full" style={{ aspectRatio: `${scr.w} / ${scr.h}` }} data-screen>
                    <div className="absolute left-0 top-0 origin-top-left" style={{ transform: `scale(${screenW / scr.w || 0.0001})` }}>
                      <IslandScreen compact={compact} entered={entered} />
                    </div>
                  </div>
                </Laptop>
          </div>
        )}

        <div data-in className="relative z-10 mx-auto mt-6 grid max-w-[1240px] grid-cols-3 items-stretch gap-2 sm:gap-2.5 lg:grid-cols-[repeat(3,minmax(0,1fr))_minmax(0,2.2fr)]">
          {[
            ["13", "themes"],
            ["33", "PDF tools"],
            ["0", "trackers"],
          ].map(([n, l]) => (
            <div key={l} className="glass flex flex-col items-start gap-1 rounded-[20px] px-4 py-3.5 sm:flex-row sm:items-center sm:gap-3 sm:rounded-[22px] sm:px-5 sm:py-4">
              <span className="text-chrome font-display text-[clamp(26px,2.4vw,40px)] font-bold leading-none tracking-[-0.05em]">{n}</span>
              <span className="text-[12.5px] text-ink/55 sm:text-[13.5px]">{l}</span>
            </div>
          ))}
          <div className="glass col-span-3 flex flex-wrap items-center gap-2 rounded-[20px] px-3 py-3 text-[12.5px] text-ink/65 sm:rounded-[22px] sm:px-4 lg:col-span-1">
            {[
              { I: MousePointer2, t: "Hover the notch", touch: "Tap the notch" },
              { I: MousePointerClick, t: "Click it", touch: "Switch tabs inside" },
              { I: Hand, t: "Drag an app onto it", touch: "Tap an app below" },
              { I: FileUp, t: "Drop a file", touch: null },
            ].map(({ I, t, touch }) => (
              <span key={t} className={`items-center gap-1.5 rounded-full bg-white/[0.06] px-3 py-1.5 ${touch ? "flex" : "flex pointer-coarse:hidden"}`}>
                <I size={13} /> <span className="pointer-coarse:hidden">{t}</span>
                {touch && <span className="hidden pointer-coarse:inline">{touch}</span>}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
