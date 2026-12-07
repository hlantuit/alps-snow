# CLAUDE.md — La Clusaz, les pistes en chiffres

Static site (GitHub Pages, branch `main`, root, no build step) with statistics for every ski run of La Clusaz – Manigod.
Repo `hlantuit/clusaz-pistes`, site https://hlantuit.github.io/clusaz-pistes/.
It is a **copy of sybelles-pistes** (`..\sybelles-pistes`, https://github.com/hlantuit/sybelles-pistes), taken on
7 Dec 2026 and adapted; the codebases now diverge, port fixes by hand. Sybelles' CLAUDE.md has the method history.
Sister weather site: clusaz-meteo (`..\clusaz-meteo`); the two link to each other in the top bar. No switch to Les Sybelles.
Owner: a scientist; answers short, in English; FR is the site default, EN via toggle (`assets/js/i18n.js`, strings as `L('fr','en')`).

## Text and languages (since 7 Dec 2026, phase 1 of `..\clusaz-meteo\docs\plan-merge-and-languages.md`)
- Every string is `L('fr', 'en', ...args)` with **constant** French and English text; values go in as `{0}`, `{1}`…
  placeholders (`L('{0} murs', '{0} steep pitches', n)`), never as `${}` inside the strings. Plurals are two calls.
- Other languages (DE / IT / NL planned) will be dictionaries keyed by the French text, registered with `addDict`;
  a missing entry falls back to English. Number and date formats go through `LOCALE` / `locale()`.
- `node scripts/i18n-catalogue.mjs [out.json]` lists every string and fails on an `L()` call with non-constant text.
- `TEXT=1 node tests/run.mjs . <dir>` also writes each page's text, to diff a refactor before/after.

## Rules
1. `git pull --rebase` before starting and before every push (a monthly bot commits `data/`).
2. After changing `assets/`, `index.html` or `data/`: `sh scripts/bump-version.sh`.
3. `node --check` on every changed `.js`/`.mjs`, then `node tests/run.mjs . shots` (offline; expect ERRORS and MISSES empty apart from
   SwiftShader "GPU stall" warnings), then check the live site (`LIVE=https://hlantuit.github.io/clusaz-pistes/index.html node tests/run.mjs . shots-live`).
4. Free and open data only. Plain journal-like D3 charts, dark palette, quiet race-board touches.
5. Friendly for ordinary skiers: every number has a plain-language reading.

## What is specific to La Clusaz
- `scripts/config.mjs`: BBOX 45.84–45.99 N, 6.35–6.54 E (same as clusaz-meteo's map vectors). Le Grand-Bornand (north)
  and the Portes du Mont-Blanc / Évasion Mont-Blanc lifts (east) fall in the box: removed by `KEEP` (midpoint south of
  45.935 N and west of 6.515 E) and by their OSM ski-area outlines (`OTHER_AREAS`).
- Sectors play the role the resorts played at Les Sybelles (`RESORTS`, page #/stations labelled « Secteurs »):
  Beauregard, Crêt du Loup – L'Aiguille, Balme, L'Étale, Manigod – Croix-Fry, Manigod – Merdassier. A run belongs to
  the sector whose reference point is nearest; `village` = bottom station used for "back down" routes; the tour starts
  at the first sector (Beauregard, village).
- Official run list: Lumiplan interactive map `La-Clusaz-Manigod` (embedded on laclusaz.com/ski/plan-des-pistes),
  `scripts/fetch-official.mjs` → `data/sources/official.json`. It has names and colours but **no GPS lines**, so matching
  is by name only and no run can be added from the official line. Data © La Clusaz / Lumiplan.
- Sentinel-2 melt-out: tile 31TGL covers the area (search point 6.44 E, 45.89 N).
- Difficulty index calibration (`SCORE_STOPS`, `COLOUR_RANGE`) is Sybelles'; not re-tuned.
