// Runs after `next build` (npm's postbuild hook).
import fs from "node:fs";
import path from "node:path";

const out = path.resolve("out");

// 1. On Windows, Next 16.5 writes the router's prefetch files as folders ("__next.privacy\__PAGE__.txt")
//    because it only turns "/" into "." in segment paths, not "\". The client asks for
//    "__next.privacy.__PAGE__.txt", so flatten them. Builds on Linux (GitHub Actions) are already flat.
function flatten(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (!e.isDirectory()) continue;
    if (e.name.startsWith("__next.")) {
      const walk = (d, prefix) => {
        for (const f of fs.readdirSync(d, { withFileTypes: true })) {
          const fp = path.join(d, f.name);
          if (f.isDirectory()) walk(fp, `${prefix}.${f.name}`);
          else fs.renameSync(fp, path.join(dir, `${prefix}.${f.name}`));
        }
      };
      walk(p, e.name);
      fs.rmSync(p, { recursive: true, force: true });
    } else if (e.name !== "_next") {
      flatten(p);
    }
  }
}
flatten(out);

// 2. The Microsoft Store listing (Partner Center) links to /privacy.html and /support.html, the old site's URLs.
//    The export writes /privacy/index.html and /support/index.html, so copy them to those names too. Every
//    asset URL in them is absolute, so the copies work as they are.
for (const page of ["privacy", "support"]) {
  const from = path.join(out, page, "index.html");
  if (!fs.existsSync(from)) throw new Error(`Missing ${from}: did the build change?`);
  fs.copyFileSync(from, path.join(out, `${page}.html`));
  console.log(`out/${page}.html ← out/${page}/index.html`);
}

// 3. GitHub Pages: serve folders starting with "_" (like _next) as they are.
fs.writeFileSync(path.join(out, ".nojekyll"), "");
