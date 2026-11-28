# Representation Lab

A mobile-first website that explains how India is represented in Parliament and what the delimitation bills would change. **Built for the Indian Youth Congress (IYC).** The disclosure appears in every page footer and on the About page.

This is a standalone Next.js app in `representation-lab/`. It does not touch, import from or change the other app in this repository.

## Run it

```bash
cd representation-lab
npm ci
npm run dev          # http://localhost:3000 → redirects to /en
npm test             # unit tests (calculations, data, permalinks, translations)
npm run validate-data
npm run build && npm start
```

## Deploy (Vercel)

1. Create a **new** Vercel project from this repository.
2. Set **Root Directory** to `representation-lab`.
3. Optional environment variables:
   - `NEXT_PUBLIC_SITE_URL`: the public URL, used for share links.
   - `NEXT_PUBLIC_FEATURE_SIMULATION=off`: hides simulation mode.

The existing project's deployment is unaffected.

## How it is built

| Area | Where |
|---|---|
| Pages (EN/HI, `/en/...`, `/hi/...`) | `app/[locale]/` |
| UI text | `messages/en.json`, `messages/hi.json` (a test fails if a key is missing) |
| Long-form content | `content/pages/*.mdx`, `content/explainers/<name>/<lang>.mdx` |
| Calculations (pure, tested) | `lib/calc/amendment`, `lib/calc/representation`, `lib/calc/allocation` |
| Data | `data/datasets/<id>/<version>.json`, `data/registry.json` |
| Share gate | `lib/share.ts` (provisional or placeholder data blocks share images) |
| Permalinks | `lib/permalink.ts`, `app/[locale]/p/[tool]`, `lib/compute.ts` |
| Share images | `app/api/og/[tool]/route.tsx` (edge; fixed templates, English only in v1) |

### Status rules
Every dataset and model has a source, publication date, retrieval date, version and status (`verified`, `provisional` or `hypothetical`), plus a `placeholder` flag. Pages show banners and badges from these fields. Share images are only generated when every input is verified or hypothetical.

### Updating data (keeps old results reproducible)
1. **Never edit a published version file.** Copy it to a new version, e.g. `data/datasets/ls-seats/2026.12.0.json`, and set `meta.version` to match.
2. Fill in real figures, sources, `publishedDate` and `retrievedDate`. Set `placeholder: false`. Set `status: "verified"` only after a named reviewer has checked the figures (verified data needs a source URL).
3. Run `npm run hash-data`. It registers the version, makes it current and refuses to re-hash published versions.
4. Run `npm test && npm run validate-data`.

Old permalinks keep using their pinned versions and show an "outdated" banner with a link to recalculate on current data.

A change to a model's logic or status ships as a new version file (e.g. `lib/calc/amendment/v2.ts`), registered in that folder's `index.ts`.

## Branding

- **Colours:** the tricolour (saffron `#FF9933`, white, India green `#138808`) with a deep navy. Tokens are at the top of `app/globals.css`.
- **Banner:** original artwork, a 543-seat hemicycle in the tricolour (`components/HeroBanner.tsx`, `lib/hemicycle.ts`). The same design is the default link-preview image (`app/[locale]/opengraph-image.tsx`).
- **IYC logo:** a slot is in place in the header, the footer and the About page. To turn it on, copy the official file to `public/brand/` (e.g. `public/brand/iyc-logo.svg`) and set `IYC_LOGO` in `lib/site.ts`, e.g. `{ src: '/brand/iyc-logo.svg', width: 120, height: 40 }`. Use only the official file; do not redraw it.

## Current state (28 Nov 2026)

All datasets are **placeholders**: they were compiled without access to official sources and are marked "do not cite". No official bill text has been checked. The legislative timeline entries after 2023 come from press reports.

## Open items for the team
- Verified Census (1971 by current boundaries, 2011), ECI 2024 electors, and Parliament party strengths/vacancies.
- A constitutional reviewer, who must:
  - confirm the "total membership" basis (`lib/calc/amendment/v1.ts`);
  - confirm whether State ratification applies (currently a disabled slot).
- Official texts of the 131st/132nd Amendment Bills and both Delimitation Bills, which unblock **Compare the Bills**.
- Varna's and Asma's explainer content (`content/explainers/`).
- A Parliament Watch editor for `timeline`, `positions` and `divisions`. Every position needs a citation.
- Sign-off on the name (`lib/site.ts`), the disclosure wording (`messages/*.json` → `footer`, then set `DISCLOSURE_SIGNED_OFF` in `lib/flags.ts`) and the Hindi translations.

`preview/progress-preview.html` is a standalone demo page used to show progress. It is not part of the app.
