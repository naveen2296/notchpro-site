import type { NextConfig } from "next";

// GitHub Pages serves this site at https://naveen2296.github.io/notchpro-site/, so every path needs the
// "/notchpro-site" prefix. Set NEXT_PUBLIC_BASE_PATH="" for a custom domain or a host that serves from the root.
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "/notchpro-site";

const nextConfig: NextConfig = {
  // A plain static export: GitHub Pages only serves files. Pages build to folder/index.html (/privacy/), which
  // GitHub Pages always resolves; scripts/postbuild.mjs then copies privacy.html and support.html, the URLs
  // Partner Center points at.
  output: "export",
  trailingSlash: true,
  basePath,
  env: { NEXT_PUBLIC_BASE_PATH: basePath },
  images: { unoptimized: true },
  // Cache Components and Partial Prefetching aren't supported with static exports (Next 16.5 docs).
  cacheComponents: false,
  partialPrefetching: false,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
