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

## Screenshots

Fresh captures of the live site (`1440×900` desktop, `390×844` mobile). Hero and footer captures include the **Concept · Fictional demo data** badge.

### Desktop — dark

![ASCII FLORA desktop hero, dark theme, with Concept · Fictional demo data badge](docs/media/desktop-hero-dark.png)

### Desktop — light

![ASCII FLORA desktop hero, light theme, with Concept · Fictional demo data badge](docs/media/desktop-hero-light.png)

### Mobile — dark and light

| Dark | Light |
| --- | --- |
| <img src="docs/media/mobile-hero-dark.png" width="300" alt="ASCII FLORA mobile hero in dark theme"> | <img src="docs/media/mobile-hero-light.png" width="300" alt="ASCII FLORA mobile hero in light theme"> |

### Work archive — dark

![ASCII FLORA work archive bento grid in dark theme](docs/media/desktop-works-dark.png)

### Footer — dark

![ASCII FLORA contact form and footer with Concept · Fictional demo data badge](docs/media/desktop-footer-dark.png)

## Videos

Click a preview to open the MP4.

[![ASCII FLORA desktop showreel preview](docs/media/desktop-showreel-poster.jpg)](docs/media/ascii-flora-desktop-showreel.mp4)

**Desktop showreel** — 1920×1080, 30 fps, 74 s, H.264 · [open MP4 (27.6 MB, 26.3 MiB)](docs/media/ascii-flora-desktop-showreel.mp4)

<a href="docs/media/ascii-flora-vertical-reels.mp4"><img src="docs/media/vertical-reels-poster.jpg" width="300" alt="ASCII FLORA vertical reels preview"></a>

**Vertical reels** — 1080×1920, 30 fps, 74 s, H.264 · [open MP4 (27.3 MB, 26.0 MiB)](docs/media/ascii-flora-vertical-reels.mp4)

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
