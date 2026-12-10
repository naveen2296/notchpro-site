"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { Plus } from "lucide-react";
import { Reveal } from "@/components/fx/Reveal";
import { SplitReveal } from "@/components/fx/Split";
import { ShaderGradient } from "@/components/fx/ShaderGradient";
import { VelocityMarquee } from "@/components/fx/VelocityMarquee";
import { SITE } from "@/lib/site";
import { StoreButton } from "@/components/StoreButton";

/* ---------------------------------------------------------------- Velocity band */

export function WordBand() {
  return (
    <section aria-label="Features at a glance" className="relative py-[clamp(40px,6vw,90px)]" data-tone="brand">
      <VelocityMarquee
        rows={[
          ["Now playing", "Agent Bot", "Clipboard OCR", "PDF Studio", "Meetings"],
          ["Pomodoro", "Virtual desktops", "Command palette", "Pixel pets", "Claude Code"],
        ]}
      />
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
        for features that need it, like weather or the AI you choose. See the <Link href="/privacy">privacy policy</Link> for the
        full list.
      </>
    ),
  },
  {
    q: "Does it record my meetings without asking?",
    a: "Never. When a call starts NotchPro asks first, nothing is recorded unless you press Record, and a red light shows on the notch while it records. Speech is transcribed on your PC.",
  },
  {
    q: "Is Agent Bot always listening?",
    a: "No. The microphone is on only while the bot is showing, unless you turn on “Hey Notch” (off by default, and checked on your PC). Speech is turned into text on your PC; your voice goes to Google only if you add a Gemini key and talk live, which shows LIVE on the island.",
  },
  {
    q: "Does it use AI?",
    a: "Only where you choose. Meeting summaries and the Agent Bot's bigger jobs use Claude or Gemini with your own key, and PDF summaries use an AI on your PC. AI can be wrong, so every AI answer has a Report button.",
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
    <section className="relative py-[clamp(48px,6vw,88px)]" id="faq" data-island="Questions" data-tone="deep">
      <div className="mx-auto grid w-full max-w-[1560px] gap-10 px-[clamp(20px,3.5vw,56px)] lg:grid-cols-[0.8fr_1.2fr]">
        <div>
          <div className="eyebrow">Questions</div>
          <SplitReveal className="display-md mt-5">
            Good to <span className="accent-grad font-serif font-normal italic">know.</span>
          </SplitReveal>
          <Reveal delay={0.15}>
            <div className="mt-8 grid gap-3 lg:sticky lg:top-24">
              {[
                { t: "Support and refunds", d: "Getting started, your data, and refunds through Microsoft.", href: "/support" },
                { t: "Every feature", d: "The full list, from the island to PDF Studio and Meetings.", href: "/features" },
                { t: "What's new", d: `Release notes for every version, up to ${SITE.version}.`, href: "/changelog" },
              ].map((c) => (
                <Link key={c.t} href={c.href} className="glass group flex items-center justify-between gap-4 rounded-[24px] p-5 transition hover:bg-white/[0.08]">
                  <span>
                    <span className="block text-[16px] font-semibold">{c.t}</span>
                    <span className="mt-1 block text-[13.5px] text-ink/55">{c.d}</span>
                  </span>
                  <span className="grid size-10 shrink-0 place-items-center rounded-[12px] bg-white/[0.08] transition group-hover:bg-white group-hover:text-black">→</span>
                </Link>
              ))}
            </div>
          </Reveal>
        </div>
        <div className="space-y-2">
          {FAQ.map((f, i) => {
            const isOpen = open === i;
            return (
              <Reveal key={f.q} delay={i * 0.04}>
                <div className={`glass rounded-[26px] ${isOpen ? "glass-thick" : "glass-thin"}`}>
                  <button
                    onClick={() => setOpen(isOpen ? null : i)}
                    aria-expanded={isOpen}
                    className="group flex w-full items-center justify-between gap-6 px-5 py-4 text-left text-[clamp(16px,1.4vw,18px)] font-medium"
                  >
                    <span className="transition-colors group-hover:text-cyan">{f.q}</span>
                    <span className={`grid size-8 shrink-0 place-items-center rounded-[32%] transition-colors ${isOpen ? "bg-white text-[#0a0a0b]" : "bg-white/[0.08]"}`}>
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
                        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                        className="overflow-hidden"
                      >
                        <div className="prose-np max-w-[62ch] px-5 pb-5 !text-[15.5px]">{f.a}</div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </Reveal>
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
    <section className="relative isolate overflow-hidden py-[clamp(60px,8vw,110px)]" data-island="Get NotchPro" data-tone="brand">
      {/* Faded in and out with a mask, so there's no seam against the page's own light. */}
      <ShaderGradient className="absolute inset-0 -z-10 [mask-image:linear-gradient(transparent,#000_30%,#000_70%,transparent)]" fade={0} />
      <div className="container-x">
        <div className="glass mx-auto max-w-[1040px] rounded-[26px] px-6 py-16 text-center sm:px-12 sm:py-20">
          <div className="eyebrow">NotchPro {SITE.version}</div>
          <SplitReveal className="display-lg mx-auto mt-6 max-w-[13ch]">
            Make the top of your screen <span className="accent-grad font-serif font-normal italic">useful.</span>
          </SplitReveal>
          <Reveal delay={0.2}>
            <div className="mx-auto mt-7 flex max-w-[640px] flex-wrap justify-center gap-2">
              {["Windows 10 (2004+) & 11", "One-time purchase", "Updates included", "No account", "~0.2% CPU at rest", "Local API"].map((c) => (
                <span key={c} className="rounded-full bg-white/[0.08] px-3.5 py-1.5 text-[13px] text-ink/80 shadow-[inset_0_1px_0_rgba(255,255,255,.1)]">
                  {c}
                </span>
              ))}
            </div>
          </Reveal>
          <Reveal delay={0.3}>
            <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
              <StoreButton />
              <Link href="/features" className="btn btn-glass glass glass-thin">
                Explore every feature
              </Link>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
