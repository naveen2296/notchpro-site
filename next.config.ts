import type { NextConfig } from "next";

// The site is served from the root of its own domain, https://notchpro.in/. To serve it under a sub-path again
// (e.g. https://naveen2296.github.io/notchpro-site/), build with NEXT_PUBLIC_BASE_PATH="/notchpro-site".
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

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
