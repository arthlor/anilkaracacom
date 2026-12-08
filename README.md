# Anıl Karaca Portfolio

Astro portfolio and data-journalism site. Static pages and MDX content use
React islands for interactive visualizations.

## Development

```bash
npm install
npm run dev
```

Use `npm run build` as the main local quality gate. It runs Astro's type and
content checks before producing the static site.

The eight CVs in `cvs/` (each as PDF and Word) are kept in the repository and
are not published to the website. They are generated, not edited by hand:

```bash
.venv/bin/python scripts/generate_cvs.py
```

The İzmir building-floor story has two additional checks:

```bash
npm run validate:izmir-kat
npm run audit:izmir-kat # requires network access to İzmir's live ArcGIS service
```

## Repository map

```text
data/sources/               Original research inputs kept out of the web bundle
cvs/                        Generated CV PDFs kept out of the web bundle
public/                     Files published unchanged at stable public URLs
scripts/                    Data validation, audit, optimization, and CV tooling
src/assets/                 Images processed by Astro
src/components/             Shared UI, case-study primitives, and story features
src/components/mdx/charts/  Interactive charts grouped by article domain
src/content/                Articles (MDX) and projects (links to where they live)
src/data/                   Data imported into the application bundle
src/layouts/                Site and case-study page shells
src/lib/                    Content, SEO, site-config, and shared utilities
src/pages/                  Astro routes and generated feeds/OG images
src/styles/                 Global design system and responsive styles
```

## Data placement

- Put original or reproducibility-only datasets in `data/sources/<story>/`.
- Put data imported by TypeScript or React in `src/data/<story>/`.
- Put files fetched by a browser at runtime in `public/data/<story>/`.
- Keep a story's interactive components in
  `src/components/mdx/charts/<story>/`. If more than one story uses a
  component, put it in `shared/`.

This separation prevents source files from being published accidentally while
keeping public URLs and bundled imports explicit.

## Search and AI visibility

`docs/search-visibility.md` explains how the site appears in search results and
in AI answers. It also lists the steps that you must do outside the code, for
example in Cloudflare and in Google Search Console.

After you deploy a new or changed page, tell Bing, Yandex and the other
IndexNow engines about it:

```bash
npm run indexnow -- https://anilkaraca.com/articles/new-story/
```

## Storytelling cheat sheet

`public/storytelling-cheatsheet.html` is generated, not edited by hand. The site
serves it at `/storytelling-cheatsheet`. Its sources are in
`scripts/storytelling-cheatsheet/`:

- `20-chapters.js` to `50-demos.js` hold the chapters, cards, prompts and
  diagrams.
- `page.html` is the page template.
- `60-app.js` is the script that runs in the browser.
- `card.html` is the social card.

After a change, rebuild the page. If you changed `card.html`, rebuild the card
too:

```bash
npm run build:storytelling-cheatsheet
npm run build:storytelling-cheatsheet-card # needs Google Chrome
```

The page build checks every card first. If a check fails, it lists the errors
and writes nothing.
