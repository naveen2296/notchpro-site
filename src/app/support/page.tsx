import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Bug, CreditCard, ShieldCheck } from "lucide-react";
import { PageHero } from "@/components/layout/PageHero";
import { Reveal } from "@/components/fx/Reveal";
import { Spotlight } from "@/components/fx/Spotlight";
import { Faq } from "@/components/sections/Closing";
import { SITE } from "@/lib/site";

// The Microsoft Store listing links here (support.html).
export const metadata: Metadata = {
  title: "Support",
  description: "Help with NotchPro: getting started, settings, your data, refunds and how to report a problem.",
};

const CARDS = [
  {
    I: Bug,
    t: "Found a bug or have an idea?",
    b: (
      <>
        Open an issue and describe what happened. If something went wrong, please attach{" "}
        <code>%APPDATA%\NotchPro\notchpro.log</code>. It holds only start-up messages and errors.
      </>
    ),
    cta: { l: "Open an issue", href: SITE.newIssueUrl },
    spot: "245,245,247",
  },
  {
    I: CreditCard,
    t: "Purchases and refunds",
    b: "Purchases are made through the Microsoft Store, so refunds are handled by Microsoft. Find NotchPro in your order history and choose Request a refund.",
    cta: { l: "Microsoft order history", href: SITE.refundsUrl },
    spot: "200,200,205",
  },
  {
    I: ShieldCheck,
    t: "Your data",
    b: "Everything NotchPro saves stays on your PC. Uninstalling the Microsoft Store version removes its data folder.",
    cta: { l: "Read the privacy policy", href: "/privacy", internal: true },
    spot: "235,235,240",
  },
];

export default function SupportPage() {
  return (
    <>
      <PageHero eyebrow="Support" title="How can we help?" accent={["help?"]} lead="Answers to common questions, and how to reach us." />

      <section className="pb-10">
        <div className="container-x grid gap-3 md:grid-cols-3">
          {CARDS.map(({ I, t, b, cta, spot }, i) => (
            <Reveal key={t} delay={i * 0.08}>
              <Spotlight className="flex h-full flex-col p-6" color={spot}>
                <span className="grid size-10 place-items-center rounded-[32%] bg-white/[0.06]">
                  <I size={19} />
                </span>
                <h2 className="mt-5 text-[18px] font-semibold tracking-tight">{t}</h2>
                <p className="prose-np mt-2 flex-1 !text-[14.5px] !leading-relaxed">{b}</p>
                {"internal" in cta ? (
                  <Link href={cta.href} className="mt-6 inline-flex items-center gap-1.5 text-[14px] font-medium text-cyan">
                    {cta.l} →
                  </Link>
                ) : (
                  <a href={cta.href} className="mt-6 inline-flex h-10 w-fit items-center gap-1.5 rounded-[26px] bg-white px-4 text-[14px] font-semibold text-[#0a0a0b] transition hover:bg-[#e8fbff]">
                    {cta.l} <ArrowUpRight size={15} />
                  </a>
                )}
              </Spotlight>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="py-16" data-tone="violet">
        <div className="container-x grid gap-10 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <div className="eyebrow">Getting started</div>
            <h2 className="mt-4 text-[clamp(30px,4vw,52px)] font-semibold leading-[1] tracking-[-0.04em]">The first five minutes.</h2>
          </div>
          <div className="prose-np">
          <ul>
            <li>
              <strong>Where is it?</strong> NotchPro sits at the top-centre of your main screen. Hover it to open the panel; move away and it closes.
            </li>
            <li>
              <strong>Settings:</strong> right-click the NotchPro icon in the taskbar&apos;s system tray, or use the gear button in the open panel.
            </li>
            <li>
              <strong>First start:</strong> a short setup picks the island&apos;s colour, size and tools. Skip keeps the defaults, and Settings › About › Welcome tour opens it again.
            </li>
            <li>
              <strong>Start with Windows:</strong> switch it on in the setup or in Settings › General. If it&apos;s switched off in Windows Settings › Apps › Startup, turn it back on there.
            </li>
            <li>
              <strong>Notifications in the notch:</strong> Windows asks once for permission. You can change it in Windows Settings › Privacy &amp; security › Notifications. While the notch shows them, Windows&apos; own pop-ups stay hidden; close NotchPro and they come as before.
            </li>
            <li>
              <strong>Two shortcuts worth knowing:</strong> <code>Ctrl+Shift+Space</code> opens the command palette, and <code>Ctrl+Shift+O</code> opens or closes the island. Change them, and add more, in Settings › Keys.
            </li>
            <li>
              <strong>AI is optional:</strong> meeting summaries can use Claude with your own key (Settings › Meetings), and PDF summaries use Ollama on your PC. Without them, summaries are still written on your PC.
            </li>
            <li>
              <strong>Another notch app running?</strong> Only one can own the top of the screen, so quit the other one first.
            </li>
          </ul>
          </div>
        </div>
      </section>

      <Faq />
    </>
  );
}
