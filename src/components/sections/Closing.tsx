"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { Plus } from "lucide-react";
import { CountUp } from "@/components/fx/CountUp";
import { Marquee } from "@/components/fx/Marquee";
import { Reveal, SplitWords } from "@/components/fx/Reveal";
import { ShaderGradient } from "@/components/fx/ShaderGradient";
import { SITE } from "@/lib/site";
import { StoreButton } from "./Hero";

/* ---------------------------------------------------------------- Marquee band */

const WORDS = ["Now playing", "Synced lyrics", "Clipboard OCR", "PDF Studio", "Meetings", "Pomodoro", "Virtual desktops", "Weather", "Command palette", "File shelf", "Notifications", "Pixel pets", "Claude Code approvals", "Screen capture"];

export function MarqueeBand() {
  return (
    <section aria-label="Features at a glance" className="border-y border-white/[0.06] py-7">
      <Marquee
        speed={55}
        items={WORDS.map((w) => (
          <span key={w} className="text-[clamp(22px,3vw,38px)] font-semibold tracking-[-0.03em] text-ink/80">
            {w}
          </span>
        ))}
      />
    </section>
  );
}

/* ---------------------------------------------------------------- Stats */

const STATS = [
  { n: 22, label: "Home cards to arrange", suffix: "" },
  { n: 33, label: "PDF tools in one tab", suffix: "" },
  { n: 13, label: "Themes, six of them light", suffix: "" },
  { n: 0, label: "Trackers, ads or accounts", suffix: "" },
];

export function Stats() {
  return (
    <section className="py-[clamp(70px,9vw,120px)]" data-island="By the numbers">
      <div className="container-x">
      <div className="grid grid-cols-2 gap-px overflow-hidden rounded-[7px] border border-white/[0.07] bg-white/[0.07] lg:grid-cols-4">
        {STATS.map((s, i) => (
          <Reveal key={s.label} delay={i * 0.08} className="bg-bg">
            <div className="flex h-full flex-col justify-between gap-6 p-6 sm:p-8">
              <span className="text-aurora text-[clamp(56px,8vw,112px)] font-semibold leading-none tracking-[-0.06em] tabular-nums">
                <CountUp to={s.n} />
              </span>
              <span className="text-[14.5px] text-ink/60">{s.label}</span>
            </div>
          </Reveal>
        ))}
      </div>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------- FAQ */

export const FAQ: { q: string; a: React.ReactNode }[] = [
  {
    q: "Is NotchPro free?",
    a: (
      <>
        No. NotchPro is a paid app, bought once from the Microsoft Store. There&apos;s no subscription, no account and
        no ads, and Microsoft handles the payment, so NotchPro never sees your payment details.
      </>
    ),
  },
  {
    q: "Does my PC need a notch?",
    a: "No. It works on any Windows 10 or 11 PC. The island sits at the top centre of your screen, either hugging the top edge like a notch or floating as a pill.",
  },
  {
    q: "Which versions of Windows does it run on?",
    a: `${SITE.requirements}.`,
  },
  {
    q: "Will it slow my PC down?",
    a: "It's built to stay light. While the island sits closed it uses about 0.2% of the processor, and animations only run while you can see them.",
  },
  {
    q: "Where is my data kept?",
    a: (
      <>
        On your PC. Clipboard history, notes, settings and meeting recordings never leave it. NotchPro only goes online
        for features that need it, like weather and lyrics. See the <Link href="/privacy">privacy policy</Link> for the
        full list.
      </>
    ),
  },
  {
    q: "Can I use it with several monitors, or hide it in games?",
    a: "Yes. Choose which display the island lives on, and hide it while an app is full screen. One switch also keeps it out of screen shares and recordings.",
  },
  {
    q: "How do I get a refund?",
    a: (
      <>
        Purchases go through the Microsoft Store, so refunds are handled by Microsoft. Open your{" "}
        <a href={SITE.refundsUrl}>Microsoft account order history</a>, find NotchPro and choose Request a refund.
      </>
    ),
  },
];

export function Faq() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section className="py-[clamp(72px,9vw,128px)]" data-island="Questions">
      <div className="container-x grid gap-12 lg:grid-cols-[0.8fr_1.2fr]">
        <div>
          <Reveal>
            <div className="eyebrow">Questions</div>
          </Reveal>
          <h2 className="mt-4 text-[clamp(34px,4.6vw,60px)] font-semibold leading-[1] tracking-[-0.045em]">
            <SplitWords text="Good to know." accent={["know."]} />
          </h2>
          <Reveal delay={0.15}>
            <p className="mt-5 max-w-[38ch] text-[16px] leading-relaxed text-ink/60">
              Something else? The <Link href="/support" className="text-cyan underline decoration-cyan/30 underline-offset-4">support page</Link> has more, and how to reach us.
            </p>
          </Reveal>
        </div>
        <div className="divide-y divide-white/[0.07] border-y border-white/[0.07]">
          {FAQ.map((f, i) => {
            const isOpen = open === i;
            return (
              <div key={f.q}>
                <button
                  onClick={() => setOpen(isOpen ? null : i)}
                  aria-expanded={isOpen}
                  className="group flex w-full items-center justify-between gap-6 py-5 text-left text-[clamp(16px,1.5vw,19px)] font-medium"
                >
                  <span className="transition-colors group-hover:text-cyan">{f.q}</span>
                  <span className={`grid size-8 shrink-0 place-items-center rounded-[7px] transition-colors ${isOpen ? "bg-white text-[#0a0b1d]" : "bg-white/[0.06]"}`}>
                    <motion.span animate={{ rotate: isOpen ? 45 : 0 }} transition={{ type: "spring", stiffness: 300, damping: 20 }} className="grid place-items-center">
                      <Plus size={16} />
                    </motion.span>
                  </span>
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                      className="overflow-hidden"
                    >
                      <div className="prose-np max-w-[62ch] pb-6 !text-[15.5px]">{f.a}</div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------- Final call to action */

export function FinalCta() {
  return (
    <section className="relative isolate overflow-hidden py-[clamp(120px,16vw,220px)]" data-island="Get NotchPro">
      <ShaderGradient className="absolute inset-0 -z-10" fade={0} />
      <div aria-hidden className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,#05060f_0%,transparent_30%,transparent_70%,#05060f_100%)]" />
      <div className="container-x flex flex-col items-center text-center">
        <h2 className="max-w-[14ch] text-[clamp(44px,7.6vw,112px)] font-semibold leading-[0.95] tracking-[-0.05em]">
          <SplitWords text="Make the top of your screen useful." accent={["useful."]} />
        </h2>
        <Reveal delay={0.2}>
          <p className="mt-7 max-w-[48ch] text-[clamp(16px,1.5vw,19px)] text-ink/75">
            One purchase, updates through the Microsoft Store. {SITE.requirements}.
          </p>
        </Reveal>
        <Reveal delay={0.3}>
          <div className="mt-10">
            <StoreButton />
          </div>
        </Reveal>
      </div>
    </section>
  );
}
