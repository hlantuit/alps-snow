# Plan: one site for weather and runs, in FR / EN / DE / IT

Status: draft for review, 7 Dec 2026. Nothing built yet.

## Goal

- One site per ski area with two modes, **Météo** (today's weather site) and **Pistes** (today's runs site), sharing one
  header, one map and one language switch.
- Five languages: FR (default), EN, DE in Swiss Standard German (de-CH), IT and NL.
- The code is built so that adding a resort later means adding a config entry, not copying a repo. This is the
  groundwork for expanding to the rest of the Alps, which is not part of this plan.
- First two areas: **La Clusaz** (clusaz-meteo + clusaz-pistes) and **Le Corbier / Les Sybelles** (corbier-meteo +
  sybelles-pistes).

The aim is the technical challenge, not revenue or traffic. So free-tier limits on traffic and the free forecast
API's daily cap don't constrain the design, while generality (one pipeline for any area) does.

## What exists today

| | Weather sites (clusaz-, corbier-meteo) | Runs sites (clusaz-, sybelles-pistes) |
|---|---|---|
| Front-end code | about 2,900 lines (app 836, charts 664, map 426, data 358, snowpack 241, bulletin 160) | about 1,000 lines (app 455, charts 118, map 145, data 86) |
| Pages | one long page with sections | hash router: `#/classements`, `#/comparer`, `#/itineraires`, `#/methode`, `#/piste`, `#/stations`, `#/trouver` |
| Text | 56 keys in `i18n.js`, plus about 90 inline FR/EN choices in the code | about 400 inline `L('fr','en')` calls |
| Baked data | about 4.9 MB per area, written by an hourly bot | about 0.5 MB per area, written by a monthly bot |
| Multi-resort? | yes in Corbier (`RESORTS`, `?site=`); Clusaz keeps the structure | "resorts" at Sybelles, "sectors" at La Clusaz, same slot |

Both use MapLibre, D3, the same fonts and dark palette, and GitHub Pages with no build step. Merging them is mostly
moving code around, not rewriting it.

## Design

1. **Repo and URLs.** One new public repo, one folder per area: `/la-clusaz/`, `/le-corbier/`. Each folder holds a
   3-line `index.html` stub, so links can be shared and indexed. Inside an area, hash routes: `#/` weather (default),
   `#/pistes`, `#/pistes/classements`, and so on. The four old sites become one-line redirects to the new pages.
2. **Area config.** One `areas/<id>.js` per area combines today's weather `config.js` (stations, levels, webcams,
   avalanche massif, resort feed) with the runs `scripts/config.mjs` (bbox, sectors, official-list source). "Resorts"
   (Sybelles) and "sectors" (La Clusaz) both become `sectors`.
3. **One map.** Start from the weather `map.js` (terrain, 3D, buildings, snow layers). The runs layers (difficulty
   colours, routes, selected run) become a second set of layers. The Météo / Pistes switch shows one set or the other;
   lifts and buildings stay in both.
4. **Data.** `data/<area>/…` for both pipelines. The two workflows are kept: hourly weather and monthly runs. Each loops
   over the areas (a matrix over areas in Actions), so one area's failure does not block the others.
5. **Text and languages.**
   - One `i18n/` folder with `fr.js`, `en.js`, `de.js`, `it.js`, `nl.js`, holding every string under a key.
   - A codemod turns the ~400 `L('fr','en')` calls and the ~90 inline choices into keys, mechanically. Screenshots
     before and after must be identical: no visible change in FR or EN.
   - Config text (`at`, `of`, level names, webcam captions) gains `de`, `it` and `nl` fields.
   - Numbers and dates go through `Intl` with fr-FR, en-GB, de-CH (2'480 m, "ss" not "ß"), it-IT and nl-NL.
   - The first visit picks the browser's language; the switch shows FR · EN · DE · IT · NL.
   - Not translated: place names, model names, station names.
   - A short ski glossary (piste colours, *damée*, *poudreuse*, *télésiège*…) keeps the terms consistent. French
     green runs keep their colour, with a note in DE/IT/NL, since Swiss and Italian areas have none.
6. **Tests.** Merge the two offline render harnesses into one that renders every area × mode × language (5), so a missing
   key or a broken page shows up before a push.

## Search engines (requested 7 Dec 2026)

Hash routes (`#/pistes`) are invisible to search engines, so pages get real paths, pre-built as static HTML:

- `/<area>/` weather (FR), `/<area>/pistes/` runs; other languages under `/en/`, `/de/`, `/it/`, `/nl/`
  (`/en/la-clusaz/pistes/`). Later: one page per run (`/la-clusaz/pistes/<run>/`), a few hundred per area.
- A generator script (run by the bots) writes every page with its own `<title>`, description, canonical link,
  `hreflang` alternates, Open Graph tags, JSON-LD (`Place` / `SkiResort`, `Dataset` for the measurements), and a
  short pre-rendered text: today's forecast bulletin and key figures, so the page has content before JavaScript runs.
- `sitemap.xml` and `robots.txt` at the site root; the site is registered in Google Search Console (by the owner:
  it needs their Google account) and Bing Webmaster Tools.
- A custom domain would rank better than a `github.io` sub-path; optional, the owner's call later.

## Phases

| # | Work | Sessions | Visible change |
|---|---|---|---|
| 0 | Decisions below | – | – |
| 1 | i18n refactor in the four existing repos (keys only, FR/EN) | 1 | none |
| 2 | New repo; weather site as base; runs pages ported as `#/pistes` views; one header, nav and map; data folders; both workflows | 2 | new site for La Clusaz |
| 3 | Le Corbier / Sybelles as the second area, which tests the multi-area design (done 8 Dec 2026: domain `les-sybelles`, four village weather pages) | 1 | second area |
| 4 | DE, IT and NL translations, de-CH / it-IT / nl-NL formats, glossary | 1 | five languages |
| 5 | Old sites redirect; CLAUDE.md for the new repo; live checks (done 8 Dec 2026: index.html + 404.html redirect, keeping ?site=, language and #hash; their workflows removed) | 0.5 | old URLs forward |

Five to six sessions in all. Phases 1 and 4 can run in parallel with phase 2.

## Risks

- **Map load.** Weather plus runs layers on one map may make phones slower. Layers that are not shown are only
  hidden, and runs data is loaded the first time Pistes opens.
- **Translation quality.** The DE / IT / NL texts will be correct but not native. A native reader should skim them once
  (a colleague is enough).
- **Fixes during the move.** Fixes to the old sites while the merge runs must be ported by hand. It's best to freeze
  them during phases 2–3.
- **Two bots, one repo.** Hourly and monthly commits to `data/` must not collide. Each workflow touches only its own
  files, and both run `git pull --rebase`.

## Decisions (7 Dec 2026)

1. Repo and site: **alps-snow** (`hlantuit.github.io/alps-snow/`), English name.
2. Created by Claude in the owner's Chrome (create, push, Pages, Actions write permission).
3. The four old sites redirect to the matching pages of the new site once it works.
4. German: Swiss Standard German (de-CH) only.
5. Phase 1 done in the two La Clusaz repos only (clusaz-pistes 0ffe9c5, clusaz-meteo 0a52ff5): they are the base of the
   merge; Le Corbier / Sybelles join as config entries in phase 3. Other languages are gettext-style dictionaries
   keyed by the French text, not opaque keys.
