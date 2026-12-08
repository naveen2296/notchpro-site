// One place for the product's facts and links, so pages never disagree.

export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

/** Prefix a file in /public with the base path (next/link adds it for pages; plain <img> doesn't). */
export const asset = (path: string) => `${BASE_PATH}${path.startsWith("/") ? path : `/${path}`}`;

export const SITE = {
  name: "NotchPro",
  url: "https://naveen2296.github.io/notchpro-site",
  tagline: "Your screen's top edge, made useful.",
  description:
    "A Dynamic Island-style notch for Windows 10 and 11. Music, files, clipboard, PDFs, meetings, a voice assistant and more, one hover away. No account, no ads, no tracking.",
  version: "0.3.8",
  storeId: "9N937Z9860L6",
  storeUrl: "https://apps.microsoft.com/detail/9N937Z9860L6",
  issuesUrl: "https://github.com/naveen2296/notchpro-site/issues",
  newIssueUrl: "https://github.com/naveen2296/notchpro-site/issues/new",
  refundsUrl: "https://account.microsoft.com/billing/orders",
  developer: "Naveen",
  year: 2026,
  requirements: "Windows 10 (version 2004 or later) and Windows 11",
} as const;

export const NAV = [
  { href: "/", label: "Home", hint: "The tour" },
  { href: "/features", label: "Features", hint: "Everything it does" },
  { href: "/developers", label: "Developers", hint: "Local API and hooks" },
  { href: "/changelog", label: "Changelog", hint: `What's new in ${SITE.version}` },
  { href: "/support", label: "Support", hint: "Help and refunds" },
  { href: "/privacy", label: "Privacy", hint: "Your data stays put" },
] as const;
