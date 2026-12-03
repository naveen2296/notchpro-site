# NotchPro website: notes for working here

@AGENTS.md

- Next.js 16.5 static export for GitHub Pages under `/notchpro-site`. Read `node_modules/next/dist/docs/` before
  using an API you haven't checked: this version differs from older ones.
- `/privacy.html` and `/support.html` are the Microsoft Store's URLs: never break them (see `scripts/postbuild.mjs`).
- Design rules from the app: rounded rectangles with a radius of 7px or less, no circles or ovals (small status
  dots are fine). The island itself keeps the app's notch shape.
- Never show the upstream project's author name or icon. Don't name or imitate other notch apps.
- Only claim what the app does today (check the app repo's README, docs/FEATURES.md and release notes). The app is
  paid: never say it's free.
- Motion: GSAP ScrollTrigger drives scroll scenes (Lenis is tied to GSAP's ticker in SmoothScroll.tsx); headings use
  `SplitReveal`; give each section `data-island` (the nav label) and `data-tone` (the ambient colour).
- Glass everywhere: use the `.glass*` classes, and `useLiquidGlass` for a few hero surfaces only (it's costly).
- Before handing over: `npm run lint`, `npm run build`, then look at the pages with `npm run preview`.
