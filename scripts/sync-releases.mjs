// Copy the release notes from the app repo into content/releases, so the Changelog page shows the latest.
// Usage: npm run sync-releases [-- <path to the NotchPro repo>]   (default: ../Notch)
import fs from "node:fs";
import path from "node:path";

const repo = path.resolve(process.argv[2] ?? "../Notch");
const from = path.join(repo, "docs", "releases");
const to = path.resolve("content", "releases");
if (!fs.existsSync(from)) {
  console.error(`No release notes at ${from}. Pass the NotchPro repo path.`);
  process.exit(1);
}
fs.mkdirSync(to, { recursive: true });
const files = fs.readdirSync(from).filter((f) => /^v\d+\.\d+\.\d+\.md$/.test(f));
for (const f of files) fs.copyFileSync(path.join(from, f), path.join(to, f));
console.log(`Copied ${files.length} release notes. Add any new version's date to DATES in src/lib/releases.ts, and bump SITE.version in src/lib/site.ts.`);
