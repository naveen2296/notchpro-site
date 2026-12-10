import type { Metadata } from "next";
import { Check, ChevronDown } from "lucide-react";
import { PageHero } from "@/components/layout/PageHero";
import { Reveal } from "@/components/fx/Reveal";
import { fmtReleaseDate, getReleases } from "@/lib/releases";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Changelog",
  description: "What's new in each version of NotchPro, the smart notch for Windows.",
};

export default function ChangelogPage() {
  const releases = getReleases();
  return (
    <>
      <PageHero
        eyebrow="Changelog"
        title="Every release, in plain words."
        accent={["plain"]}
        lead="What changed in each version, newest first. Updates arrive through the Microsoft Store."
        meta={`Latest: ${SITE.version} · ${releases.length} releases`}
      />
      <section className="pb-28" data-tone="deep">
        <div className="container-x">
          <ol className="relative">
            {releases.map((r, i) => (
              <li key={r.version} id={`v${r.version}`} className="grid gap-6 py-8 md:grid-cols-[220px_1fr] md:gap-12">
                <Reveal>
                  <div className="md:sticky md:top-24">
                    <a href={`#v${r.version}`} className="font-mono text-[30px] font-semibold tracking-tight text-ink hover:text-cyan">
                      {r.version}
                    </a>
                    <div className="mt-1 text-[13.5px] text-ink/50">{fmtReleaseDate(r.date)}</div>
                    {i === 0 && (
                      <span className="mt-3 inline-block rounded-[12px] bg-[linear-gradient(100deg,#f5f5f7,#c7c7cc)] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#0a0a0b]">
                        LATEST
                      </span>
                    )}
                  </div>
                </Reveal>
                <Reveal delay={0.05}>
                  <article className="glass glass-thin rounded-[26px] p-6 sm:p-8">
                    <h2 className="text-[clamp(24px,2.8vw,34px)] font-semibold leading-tight tracking-[-0.03em]">{r.title}</h2>
                    {/* The headlines at a glance; the full notes fold away under them. */}
                    <ul className="mt-5 grid gap-2 sm:grid-cols-2">
                      {r.highlights.slice(0, 6).map((h) => (
                        <li key={h} className="flex items-start gap-2.5 rounded-[18px] bg-white/[0.045] px-3.5 py-2.5 text-[14px] leading-snug text-ink/85">
                          <Check size={15} className="mt-[2px] shrink-0 text-ink/45" />
                          {h}
                        </li>
                      ))}
                    </ul>
                    <details className="group mt-4">
                      <summary className="inline-flex cursor-pointer list-none items-center gap-1.5 rounded-full border border-white/12 bg-white/[0.05] px-3.5 py-1.5 text-[13px] text-ink/70 transition hover:bg-white/[0.1] [&::-webkit-details-marker]:hidden">
                        {r.highlights.length > 6 ? `Full notes · ${r.highlights.length - 6} more` : "Full notes"}
                        <ChevronDown size={14} className="transition-transform group-open:rotate-180" />
                      </summary>
                      <div className="prose-np mt-3 max-w-[78ch]" dangerouslySetInnerHTML={{ __html: r.html }} />
                    </details>
                  </article>
                </Reveal>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </>
  );
}
