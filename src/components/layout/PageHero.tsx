import Link from "next/link";
import { ShaderGradient } from "@/components/fx/ShaderGradient";
import { Reveal, SplitWords } from "@/components/fx/Reveal";
import { asset } from "@/lib/site";

/** The top of every inner page: a calmer version of the home hero. */
export function PageHero({
  eyebrow,
  title,
  accent,
  lead,
  meta,
  children,
}: {
  eyebrow: string;
  title: string;
  accent?: string[];
  lead?: React.ReactNode;
  meta?: React.ReactNode;
  children?: React.ReactNode;
}) {
  return (
    <section className="relative isolate overflow-hidden pb-14 pt-[clamp(130px,16vw,190px)]" data-island={eyebrow}>
      <ShaderGradient className="absolute inset-0 -z-10 opacity-70" />
      <div aria-hidden className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(5,6,15,.25),#05060f_92%)]" />
      <Link href="/" className="absolute left-[clamp(16px,3vw,36px)] top-5 hidden items-center gap-2.5 text-[15px] font-semibold md:flex">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={asset("/icon.svg")} alt="" width={28} height={28} className="rounded-[6px]" />
        NotchPro
      </Link>
      <div className="container-x">
        <Reveal>
          <div className="eyebrow">{eyebrow}</div>
        </Reveal>
        <h1 className="mt-4 max-w-[18ch] text-[clamp(42px,6.8vw,96px)] font-semibold leading-[0.98] tracking-[-0.045em]">
          <SplitWords text={title} accent={accent} />
        </h1>
        {lead && (
          <Reveal delay={0.2}>
            <p className="mt-6 max-w-[62ch] text-[clamp(16px,1.5vw,19px)] leading-relaxed text-ink/70">{lead}</p>
          </Reveal>
        )}
        {meta && (
          <Reveal delay={0.3}>
            <div className="mt-5 font-mono text-[12.5px] text-ink/45">{meta}</div>
          </Reveal>
        )}
        {children}
      </div>
    </section>
  );
}
