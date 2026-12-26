import fs from "node:fs";
import path from "node:path";
import { marked } from "marked";
import { BASE_PATH } from "./site";

// Release notes come straight from the app repo (content/releases, copied by scripts/sync-releases.mjs) and are
// read at build time. They were written for GitHub releases, so the parts that only make sense there (installer
// downloads, SmartScreen notes, internal test notes) are left out here.

export type Release = { version: string; title: string; date: string; html: string; summary: string; highlights: string[] };

// Tag dates from the app repo (git for-each-ref refs/tags).
const DATES: Record<string, string> = {
  "0.1.0": "2026-11-23",
  "0.2.0": "2026-11-24",
  "0.2.1": "2026-11-24",
  "0.3.0": "2026-11-24",
  "0.3.1": "2026-11-27",
  "0.3.2": "2026-12-02",
  "0.3.3": "2026-12-02",
  "0.3.4": "2026-12-02",
  "0.3.5": "2026-12-03",
  "0.3.6": "2026-12-03",
  "0.3.7": "2026-12-08",
  "0.3.8": "2026-12-08",
  "0.3.9": "2026-12-08",
  "0.3.10": "2026-12-09",
  "0.3.11": "2026-12-10",
  "0.3.12": "2026-12-10",
  "0.3.13": "2026-12-10",
  "0.3.14": "2026-12-10",
  "0.3.15": "2026-12-11",
  "0.3.16": "2026-12-11",
  "0.4.0": "2026-12-20",
  "0.5.0": "2026-12-22",
  "0.5.1": "2026-12-22",
  "0.5.2": "2026-12-23",
  "0.5.3": "2026-12-24",
  "0.5.4": "2026-12-26",
};

const DROP_SECTIONS = [/^download$/i, /^new in notchpro \(compared/i, /^notes$/i];
const DROP_MENTIONS = /notchx|notchpixel|navneet/i;

function clean(md: string) {
  const lines = md.replace(/\r\n/g, "\n").split("\n");
  const out: string[] = [];
  let skipping = false;
  let skipItem = false;
  for (const line of lines) {
    const h3 = line.match(/^###\s+(.*)$/);
    if (h3) {
      skipping = DROP_SECTIONS.some((r) => r.test(h3[1].trim()));
      if (skipping) continue;
    }
    if (skipping) continue;
    if (line.startsWith(">")) continue;
    // Drop a whole list item (and its indented continuation lines) that names another notch app.
    if (/^\s*[-*]\s/.test(line)) skipItem = DROP_MENTIONS.test(line);
    else if (!/^\s{2,}\S/.test(line)) skipItem = false;
    if (skipItem) continue;
    out.push(line);
  }
  return out
    .join("\n")
    .replace(/`docs\/PRIVACY\.md`/g, `[the privacy policy](${BASE_PATH}/privacy/)`)
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

/** The lead of each top-level point ("**Links open in your browser.** Pinned sites…" → "Links open in your
 *  browser"), so a release reads as a short list; the full notes stay one click away. */
function highlights(md: string) {
  const out: string[] = [];
  for (const line of md.split("\n")) {
    const m = line.match(/^[-*]\s+(.*)$/);
    if (!m) continue;
    const bold = m[1].match(/^\*\*(.+?)\*\*/);
    let lead = bold ? bold[1] : m[1].split(/(?<=[a-z0-9)])[.:](\s|$)/i)[0];
    lead = lead
      .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
      .replace(/[*_`]/g, "")
      .replace(/[\s.:,;]+$/, "")
      .trim();
    if (lead.length > 90) lead = `${lead.slice(0, 88).replace(/\s+\S*$/, "")}…`;
    if (lead) out.push(lead.charAt(0).toUpperCase() + lead.slice(1));
  }
  return out;
}

function semverDesc(a: string, b: string) {
  const pa = a.split(".").map(Number);
  const pb = b.split(".").map(Number);
  for (let i = 0; i < 3; i++) if (pa[i] !== pb[i]) return pb[i] - pa[i];
  return 0;
}

export function getReleases(): Release[] {
  const dir = path.join(process.cwd(), "content", "releases");
  const files = fs.readdirSync(dir).filter((f) => /^v\d+\.\d+\.\d+\.md$/.test(f));
  return files
    .map((f) => {
      const raw = fs.readFileSync(path.join(dir, f), "utf8");
      const version = f.slice(1, -3);
      const first = raw.split(/\r?\n/)[0];
      const t = first.replace(/^##\s*NotchPro\s+[\d.]+:\s*/, "").trim();
      const title = t.charAt(0).toUpperCase() + t.slice(1);
      const body = clean(raw.split(/\r?\n/).slice(1).join("\n"));
      const html = marked.parse(body, { async: false }) as string;
      const firstBold = body.match(/\*\*(.+?)\*\*/);
      return { version, title, date: DATES[version] ?? "", html, summary: firstBold ? firstBold[1].replace(/[.:]$/, "") : title, highlights: highlights(body) };
    })
    .sort((a, b) => semverDesc(a.version, b.version));
}

export function fmtReleaseDate(d: string) {
  if (!d) return "";
  return new Date(`${d}T12:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
}
