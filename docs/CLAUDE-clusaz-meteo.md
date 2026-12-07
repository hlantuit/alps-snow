# CLAUDE.md — La Clusaz snow & weather observatory

Read this first. The code comments say the rest.

## What this is

A personal, public snow and weather dashboard for **La Clusaz (Aravis, Haute-Savoie, 74220)**, on GitHub Pages:

- Site: https://hlantuit.github.io/clusaz-meteo/ (once published)
- Repo: https://github.com/hlantuit/clusaz-meteo (branch `main`, Pages from `main` / root, no build step)
- Local folder: `C:\Users\hlantuit\Desktop\Projects\clusaz-meteo`

It is a **copy of corbier-meteo** (https://github.com/hlantuit/corbier-meteo, local `..\corbier-meteo`), taken on
7 Dec 2026 and adapted. The owner wants it **separate from the Le Corbier interface** (own repo, own page, no resort
switch). The two codebases now diverge: when a fix in one applies to the other, port it by hand. Corbier's
CLAUDE.md holds the longer history of the methods (calibration, snowpack, map, webcams, workflow); everything there
applies here unless this file says otherwise.

The owner is a permafrost / Arctic scientist (AWI): technical is fine, keep messages short, ask before big redesigns.
French by default, English via a toggle (localStorage `clusaz.lang`).

## Non-negotiables (same as Corbier)

- Free and open data only; no keys in the page. Only secret: Actions secret `ECMWF_DATASTORE_KEY` (C3S seasonal) —
  never print it; never suggest rotating keys.
- Dark alpine look, validated categorical palette on `#0f1726`, measurements in amber `#ffc65c`.
- Every user-facing string FR + EN.

## Working rules

1. `git pull --rebase` before starting and before every push (a bot commits `data/`).
2. After every change to `assets/` or `index.html`: `sh scripts/bump-version.sh`.
3. `node --check assets/js/*.js scripts/*.mjs`.
4. Offline render test: `cd tests && NODE_PATH=$(npm root -g) node run.mjs .. <outdir>` ("ERRORS:" should only show the
   404s of baked files not yet produced, "MISSES:" empty).
5. Commit, `git pull --rebase && git push`, then check the live page has no console errors.

## What is specific to La Clusaz (all in `assets/js/config.js`)

- **Forecast point**: village 45.9044 N, 6.4239 E, `elev` 1,100 m. `base` 1,100 m (La Clusaz), `top` 2,480 m (Col de
  Balme: top of the Col de Balme lift, 2,477–2,485 m in lift databases; the resort's "2,600 m" is marketing; the lift
  is being replaced for 2026-27, so re-check). `low` 950 m (Le Grand-Bornand). Levels: 1,100 / 1,480 Col de la Croix
  Fry / 1,865 La Bergerie / 2,196 top of L'Aiguille / 2,480 Col de Balme.
- **Stations** (`SITE.nivo`, `SITE.auto`; the scripts and page read these, nothing is hard-coded):
  - nivo **La Clusaz `74080404`** (1,965 m, Balme sector near La Bergerie): manual morning reports in season only
    (data from Feb 2024). DEM at its listed position: 31° slope facing NW (consistent from ±15 to ±100 m).
  - auto **Le Grand-Bornand `74136005`** (1,430 m, 8 km N): hourly T, RR1, snow depth, all year. Used for verification
    (T, precipitation) and as the snow-depth fallback.
  - Hourly tabular resources, département 74 (`MF_RESOURCES`): latest `ecc5739f-2e98-4600-a1c4-79e05a7991c9`
    (2025-2026), previous `1932d367-8922-4eab-9faa-439ab4947753` (2020-2024). Ids change when the yearly files roll.
  - Snowpack stations (`SITE.snowStations`, daily NEIGETOT06 from Q_74 and Q_73 files): La Clusaz, Le Grand-Bornand,
    Grand-Bornand 1,300 m `74136003`, Le Chinaillon `74136403` (1,447 m, manual), Le Bouchet `74045001` (925 m),
    La Giettaz `73123402` (1,217 m, Savoie, manual), Megève `74173402`, Col des Saisies `73132003`. Flaine and
    Les Carroz (24 km, Giffre) left out.
- **Avalanche**: Météo-France BERA massif **Aravis** (OPP02); the resort card links to
  https://meteofrance.com/meteo-montagne/aravis (`SITE.ava`).
- **Resort report**: `scripts/update-resort.mjs` parses the Lumiplan bulletin
  `bulletinv3.lumiplan.pro/bulletin.php?station=la-clusaz&lang=fr&isSoir=false` (server-rendered HTML; laclusaz.com's
  widgets use the same feed): per point (Col Balme 2,500, Bergerie 1,800, La Clusaz 1,040) depth, quality, last
  snowfall, avalanche level. Open runs are NOT parsed yet: the run list was empty before opening (12 Dec 2026) —
  look at the page once open and fill `pistes` ({colour: {open, total}}).
- **Webcams**: Trinum / Webcam-hd, fixed latest-image URLs `https://www.trinum.com/ibox/ftpcam/<file>.jpg` (`still`
  in `CAMS`, no capture time exposed, refreshed every 10 min with a cache-buster), viewer `app.webcam-hd.com/la-clusaz/<slug>`
  (`link`). Shown: village, Beauregard, Crêt du Loup, La Bergerie, Col de Balme, massif de l'Étale. Also available:
  `la-clusaz_balme`, `la-clusaz_bossonnet`, `snow-park`, and a Skaping panorama `la-clusaz/espace-nordique`.
- **Areas**: map vectors bbox 45.84–45.99 N, 6.35–6.54 E (`update-vectors.mjs`); Sentinel-2 AOI 6.33–6.56 E,
  45.82–45.99 N (`update_snowcover.py`, `s2_snow_archive.py`); C3S point = village.
- Season 2026-27 (laclusaz.com): Balme 12 Dec–25 Apr, Aiguille & Beauregard 12 Dec–11 Apr, Étale 19 Dec–4 Apr.

## Results at set-up (7 Dec 2026)

- **Verification** (`data/verification.json`, Oct 2024 → now, cold season, vs Le Grand-Bornand; snow days vs La Clusaz
  reports, 86 days): lead day 1 temperature MAE after bias removal ICON-CH2 0.90, ICON-EU 0.94, ICON-2I 1.00, ICON-D2
  1.01, AIFS 1.27, ARPEGE 1.36, IFS 1.52, AROME HD 1.78, UKMO 1.96 °C. Snow-day ETS (≥ 5 cm): ICON-2I / ICON-D2 0.68,
  ICON-CH2 0.63, AROME HD 0.23. The ICON family dominates the weights.
- **Snowpack multi-winter calibration** (`data/snowcal.json`, 5 winters, 8 stations): the calibrated constants did NOT
  beat the defaults out of sample (free run 36.6 vs 42.6 cm; as run live 20.6 vs 20.4 cm), so defaults are used.
  Twice Corbier's error. Per station: La Giettaz and the Grand-Bornand stations are far too low in the model
  (2025-26: −20 to −85 cm); La Clusaz 2023-24 too high (+90 cm, only Feb–Apr data). Tried: all stations flat
  (`FLAT=1`, live 20.0) and a negative precipitation gradient (`GRADMIN=-0.6`, live 20.0): no real gain.
  Ideas: a forcing point nearer the stations' elevations, winter-by-winter precipitation errors of the analyses in
  this very wet massif, per-station checks of La Giettaz / La Clusaz siting.
- **Sentinel-2** (`data/snow/s2-archive.json`, 143 clear scenes of 309 passes since Nov 2022;
  `node scripts/validate-s2.mjs` → `data/snow/s2-validation.json`): snow-cover RMSE 19 points, bias −0.3; near the
  snow line sunny slopes 39 % observed vs 45 % modelled, shady 77 % vs 66 % (as at Corbier, the model has too little
  sunny/shady contrast).

## Text and languages (phase 1 of `docs/plan-merge-and-languages.md`, 7 Dec 2026)

- Keyed strings: `t('key')` / `data-i18n` (table in `i18n.js`). Inline strings: `L('fr', 'en', ...args)` with **constant**
  French and English text and `{0}`, `{1}`… placeholders (FR and EN may use different args); `Lin(lang, …)` in
  `bulletin.js`, which also runs in Node. `P(obj)` picks the current language from a `{fr, en}` config object.
- Other languages (DE / IT / NL planned) will be dictionaries keyed by the French text (`addDict`), falling back to
  English; number and date formats go through `LOCALE` / `locale()`.
- `node scripts/i18n-catalogue.mjs [out.json]` lists every inline string and fails on non-constant `L()` text.
- `TEXT=1` on the render test writes the page text to `<outdir>/text.txt`. The test reads live forecasts, so compare
  two runs with digits masked (`sed 's/[0-9]/#/g'`).
- Known: map place labels keep the number format of the language active when the map loaded.

## Architecture, data sources, workflow, testing

As in corbier-meteo (see its CLAUDE.md): static ES modules, `assets/js/{app,config,data,snowpack,bulletin,charts,map,i18n}.js`,
scripts in `scripts/`, baked files in `data/`, GitHub Actions `update-data.yml` dispatched by `heartbeat.yml`.
i18n placeholders: `{site} {at} {base} {top} {topName} {region} {nivoAt} {nivoOf} {nivoZ} {auto} {autoOf} {autoZ} {autoKm}`.
The long jobs (`s2_snow_archive.py` ~20 min, `calibrate-snowpack.mjs` a few min) can exceed the 30-minute limit of
background tasks in a Claude session: run them detached (PowerShell `Start-Process`) with logs in `.work/` (gitignored).
