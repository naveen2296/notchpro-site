import Link from "next/link";
import { SITE, asset } from "@/lib/site";

const COLS = [
  {
    title: "Product",
    links: [
      { href: "/features", label: "Features" },
      { href: "/changelog", label: "Changelog" },
      { href: SITE.storeUrl, label: "Microsoft Store", ext: true },
    ],
  },
  {
    title: "Developers",
    links: [
      { href: "/developers", label: "Developer API" },
      { href: "/developers#claude-code", label: "Claude Code hooks" },
      { href: "/developers#activities", label: "Live activities" },
    ],
  },
  {
    title: "Help",
    links: [
      { href: "/support", label: "Support" },
      { href: "/privacy", label: "Privacy policy" },
      { href: SITE.newIssueUrl, label: "Report a problem", ext: true },
    ],
  },
];

export function Footer() {
  return (
    <footer className="relative overflow-hidden border-t border-white/[0.06] pt-20">
      <div className="container-x grid gap-12 md:grid-cols-[1.4fr_repeat(3,1fr)]">
        <div>
          <Link href="/" className="inline-flex items-center gap-3 text-[17px] font-semibold">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={asset("/icon.svg")} alt="" width={34} height={34} className="rounded-[26px]" />
            NotchPro
          </Link>
          <p className="mt-4 max-w-[34ch] text-[14.5px] leading-relaxed text-muted">
            {SITE.tagline} A Dynamic Island-style notch for {SITE.requirements}.
          </p>
          <p className="mt-4 font-mono text-[12px] text-faint">
            v{SITE.version} · No account · No ads · No tracking
          </p>
        </div>
        {COLS.map((c) => (
          <div key={c.title}>
            <div className="eyebrow">{c.title}</div>
            <ul className="mt-4 space-y-2.5">
              {c.links.map((l) => (
                <li key={l.label}>
                  {"ext" in l && l.ext ? (
                    <a href={l.href} className="text-[14.5px] text-ink/80 transition hover:text-cyan">
                      {l.label} ↗
                    </a>
                  ) : (
                    <Link href={l.href} className="text-[14.5px] text-ink/80 transition hover:text-cyan">
                      {l.label}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="container-x mt-16 flex flex-col justify-between gap-3 border-t border-white/[0.06] py-6 text-[13px] text-faint sm:flex-row">
        <span>
          © {SITE.year} {SITE.developer} · NotchPro
        </span>
        <span>Made for Windows, with care. Built on open-source software; licences ship with the app.</span>
      </div>

      {/* The giant wordmark, cut off by the page edge. */}
      <div aria-hidden className="pointer-events-none select-none overflow-hidden">
        <div
          className="mx-auto -mb-[0.24em] text-center font-semibold leading-none tracking-[-0.06em]"
          style={{
            fontSize: "clamp(90px, 22vw, 360px)",
            background: "linear-gradient(180deg, rgba(255,255,255,.10), rgba(255,255,255,0) 80%)",
            WebkitBackgroundClip: "text",
            backgroundClip: "text",
            color: "transparent",
          }}
        >
          NotchPro
        </div>
      </div>
    </footer>
  );
}
