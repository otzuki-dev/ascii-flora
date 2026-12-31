# ASCII FLORA — Portfolio Concept Study

A portfolio concept in code: a live ASCII canvas, a nine-slide deck, a five-algorithm dither lab and a case portal, audited on desktop and mobile.

> **Concept · Fictional demo data.** ASCII FLORA is a self-initiated concept project, not a client engagement. Names, case studies, metrics and contact details are fictional demo data.

**Live demo:** https://otzuki-dev.github.io/ascii-flora/

## What it is

- **Live ASCII hero** — a flower-field ASCII canvas rendered from dithered imagery, with an interactive floral plate.
- **Nine-slide deck** — a scroll-driven floating carousel of case studies.
- **Dither Lab** — five dithering algorithms, two tones, contrast control, compare split, image upload and PNG / ASCII export.
- **Case grid and portal** — filterable bento grid, split-view case modal and project details.
- **Approach + brief** — process notes, FAQ and a validated brief form.
- **Three locales, two themes** — English, Ukrainian and Russian; dark and light themes persisted across reloads.

## Stack

React 19 · TypeScript · Vite 8 · Tailwind CSS 4 · Motion · Canvas / ASCII rendering. No backend is required.

## Run locally

```bash
npm install
npm run dev      # http://localhost:3000
npm run lint
npm test
npm run build
```

## Deploy to GitHub Pages

The production site is served from the project Pages subpath `/ascii-flora/`. Build with `GITHUB_PAGES=1` so Vite prefixes assets with that base, then publish `dist/` (including `.nojekyll`) to the `gh-pages` branch:

```bash
GITHUB_PAGES=1 npm run build
```

GitHub Pages serves it at https://otzuki-dev.github.io/ascii-flora/.

---

Concept by [OTZUKI](https://github.com/otzuki-dev) · 2026
