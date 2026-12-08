# NotchPro website

The product site for NotchPro, the Dynamic Island for Windows: https://notchpro.in/

Built with Next.js 16 (App Router, static export), React 19, Tailwind CSS 4, GSAP (ScrollTrigger, SplitText) and
Motion. The island you see on the site is drawn in code from the app's real themes and layout, so it never shows
anyone's personal data.

- **The hero** (`sections/Hero.tsx`) is a CSS-drawn laptop (`components/laptop`) whose lid opens on load; its screen runs
  the notch playground (`playground/IslandScreen.tsx`): taskbar apps send activities to the island, hover expands it,
  click or pull opens it, scroll on it for volume, drop a file on the screen. Live islands float around the laptop and
  fly back into the notch on scroll.
- **Look**: black and glass, silver accents, no blue. Demo islands use `ONYX` (black with a white accent).
- **Command palette** (`src/components/palette`): Ctrl+Shift+Space, Ctrl+K or `/` drives the island, jumps around the
  site, switches themes and does sums.
- **Design system** (`src/app/globals.css`): painted glass (`.glass` and tiers; `.frost` adds a real blur on small
  surfaces) over an ambient light that crossfades per section (`data-tone`, see `Ambient.tsx`). Soft corners throughout.

## Run it

```powershell
npm install
npm run dev          # http://localhost:3000/
npm run build        # static site in .\out (runs scripts\postbuild.mjs afterwards)
npm run preview      # serve .\out like GitHub Pages: http://localhost:4173/
npm run lint
```

## Pages

| URL | Source |
|---|---|
| `/` | `src/app/page.tsx` and `src/components/sections/*` |
| `/features/` | `src/app/features/page.tsx` |
| `/developers/` | `src/app/developers/page.tsx` |
| `/changelog/` | `src/app/changelog/page.tsx`, reading `content/releases/*.md` |
| `/privacy/` and **`/privacy.html`** | `src/app/privacy/page.tsx`, text in `content/legal/privacy.html` |
| `/support/` and **`/support.html`** | `src/app/support/page.tsx` |

Partner Center (the Microsoft Store listing) links to `/privacy.html` and `/support.html`. They must keep working:
`scripts/postbuild.mjs` copies them from `/privacy/` and `/support/` after every build.

## Updating

- **A new release:** `npm run sync-releases` copies `docs/releases/*.md` from the app repo (default `..\Notch`).
  Then add the version's date to `DATES` in `src/lib/releases.ts` and bump `SITE.version` in `src/lib/site.ts`.
- **The privacy policy:** change `content/legal/privacy.html` together with `docs/PRIVACY.md` in the app repo, and
  update the date in `src/app/privacy/page.tsx`.
- **Facts and links** (Store ID, requirements, version): `src/lib/site.ts`.

## Deploy

`.github/workflows/deploy.yml` builds and publishes to GitHub Pages on every push to `main`. In the repo's
**Settings › Pages**, the source must be **GitHub Actions**.

The site is served at https://notchpro.in/ (custom domain set in **Settings › Pages**; DNS at GoDaddy: four `A`
records for `@` to GitHub Pages, `www` CNAME to `naveen2296.github.io`). To serve it under a sub-path instead,
build with `NEXT_PUBLIC_BASE_PATH="/notchpro-site"`.
