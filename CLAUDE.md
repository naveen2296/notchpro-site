# NotchPro website: notes for working here

@AGENTS.md

- Next.js 16.5 static export for GitHub Pages under `/notchpro-site`. Read `node_modules/next/dist/docs/` before
  using an API you haven't checked: this version differs from older ones.
- `/privacy.html` and `/support.html` are the Microsoft Store's URLs: never break them (see `scripts/postbuild.mjs`).
- Look: black and glass with silver accents; no blue (the user asked). Demo islands use `ONYX` from themes.ts.
- Fill space: dense, designed compositions; no big empty stages or text-only sections.
- Design: soft rounded corners (cards ~26px, tiles ~18px, capsule buttons and chips, icon boxes as rounded squares);
  little text, more interaction. The hero is the notch playground (src/components/playground): grow it, don't add text.
- Performance: native scrolling; no live backdrop-filter on big or moving surfaces (use painted `.glass`, `.frost`
  only on small fixed bits); no animated full-screen layers. Check scroll FPS after visual changes.
- Never show the upstream project's author name or icon. Don't name or imitate other notch apps.
- Only claim what the app does today (check the app repo's README, docs/FEATURES.md and release notes). The app is
  paid: never say it's free.
- Motion: GSAP ScrollTrigger drives scroll scenes (native scrolling; SmoothScroll.tsx keeps triggers refreshed); headings use
  `SplitReveal`; give each section `data-island` (the nav label) and `data-tone` (the ambient colour).
- Glass everywhere: `.glass`, `.glass-thin`, `.glass-thick`, `.glass-dark`; add `.frost` for a real blur on small surfaces.
- Before handing over: `npm run lint`, `npm run build`, then look at the pages with `npm run preview`.
