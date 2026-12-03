// Serve the static export the way GitHub Pages does: under /notchpro-site, with /page → page.html.
// Usage: npm run build && npm run preview   →   http://localhost:4173/notchpro-site/
import http from "node:http";
import fs from "node:fs";
import path from "node:path";

const base = process.env.NEXT_PUBLIC_BASE_PATH ?? "/notchpro-site";
const root = path.resolve("out");
const port = Number(process.env.PORT ?? 4173);
const types = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".png": "image/png", ".woff2": "font/woff2", ".json": "application/json", ".txt": "text/plain", ".xml": "application/xml", ".ico": "image/x-icon" };

http
  .createServer((req, res) => {
    let url = decodeURIComponent((req.url ?? "/").split("?")[0]);
    if (!url.startsWith(base)) {
      res.writeHead(302, { Location: `${base}/` });
      return res.end();
    }
    url = url.slice(base.length) || "/";
    const candidates = [url, `${url}.html`, path.posix.join(url, "index.html")];
    for (const c of candidates) {
      const file = path.join(root, c);
      if (file.startsWith(root) && fs.existsSync(file) && fs.statSync(file).isFile()) {
        res.writeHead(200, { "Content-Type": types[path.extname(file)] ?? "application/octet-stream" });
        return fs.createReadStream(file).pipe(res);
      }
    }
    res.writeHead(404, { "Content-Type": "text/html; charset=utf-8" });
    fs.createReadStream(path.join(root, "404.html")).pipe(res);
  })
  .listen(port, () => console.log(`Preview: http://localhost:${port}${base}/`));
