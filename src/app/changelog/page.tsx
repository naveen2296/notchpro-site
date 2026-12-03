import type { Metadata } from "next";
import { PageHero } from "@/components/layout/PageHero";
import { Reveal } from "@/components/fx/Reveal";
import { fmtReleaseDate, getReleases } from "@/lib/releases";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Changelog",
  description: "What's new in each version of NotchPro, the Dynamic Island for Windows.",
};

export default function ChangelogPage() {
  const releases = getReleases();
  return (
    <>
      <PageHero
        eyebrow="Changelog"
        title="Every release, in plain words."
        accent={["plain"]}
        lead="NotchPro gets better every few days. Here's what changed in each version, newest first. Updates arrive through the Microsoft Store."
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
                    <div className="prose-np mt-2 max-w-[78ch]" dangerouslySetInnerHTML={{ __html: r.html }} />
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
