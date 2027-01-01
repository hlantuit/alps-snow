# CLAUDE.md — alps-snow

The site is called **Pistemeter** (renamed from "Alps Snow" on 14 Dec 2026; Instagram @pistemeter). The repo, the
GoatCounter code, localStorage keys and user-agents keep "alps-snow".

Snow, weather and ski-run statistics for Alpine resorts, from free and open data, on GitHub Pages.

- Site: https://pistemeter.com/ (old address hlantuit.github.io/alps-snow forwards; `CNAME` sets the domain: never delete it) · Repo: https://github.com/hlantuit/alps-snow (`main`; GitHub Pages published by the workflow `publish.yml`)
- Local: `C:\Users\hlantuit\Desktop\Projects\alps-snow`
- Merges clusaz-meteo and clusaz-pistes (7 Dec 2026), then corbier-meteo and sybelles-pistes (8 Dec 2026). Their old CLAUDE.md files are in
  `docs/CLAUDE-clusaz-*.md` and still describe the methods, data sources and stations. The four old sites only redirect here
  (`.work/p5_redirect.py` wrote their index.html / 404.html); their bots are off. Plan of the next phases:
  `docs/plan-merge-and-languages.md` (2b shared header/map, 3 Le Corbier & Sybelles, 4 DE/IT/NL, 5 old sites redirect).

The owner is a permafrost / Arctic scientist (AWI): technical is fine, keep messages short, ask before big redesigns.

## Non-negotiables

- Free and open data only; no keys in the page. Secrets: `ECMWF_DATASTORE_KEY` (C3S seasonal), `AI_API_KEY` —
  never print them, never suggest rotating keys.
- Dark alpine look. French by default; five languages: FR + EN inline in the code, DE (Swiss Standard German, ss not ß),
  IT, NL in `assets/i18n/<lang>.json`, keyed by the French text. Place, station and model names are not translated.

## Layout

- **Domains and villages.** A domain is a ski area whose folder holds the data; each village has a weather page.
  La Clusaz: domain and only village `la-clusaz`. Les Sybelles: domain `les-sybelles`, villages `le-corbier`,
  `la-toussuire`, `saint-sorlin-d-arves`, `saint-jean-d-arves`. **Everything about a domain is in one file,**
  `assets/js/areas/<domain>.js` (villages, stations, map labels, Météo-France files, webcams, `bbox`, `snowAoi`,
  `report {source, station}`, runs pipeline settings `runs`, runs app texts and view `runsApp`); the list of domains is
  `assets/js/areas/index.js` (`AREA_IDS`). Scripts read it through `config.js` (`DOMAIN_INFO`); Python scripts through
  `node scripts/area-info.mjs`. The resort report is scraped by `scripts/resort-<report.source>.mjs` (`lumiplan`,
  `le-corbier`).
- **Domains (21, 8 Dec 2026):** La Clusaz, Les Sybelles, Les 3 Vallées, then the 20 largest French areas: Portes du
  Soleil, Grand Massif, Évasion Mont-Blanc, Vallée de Chamonix, Paradiski, Espace Killy, La Rosière, Espace Diamant,
  Grand Domaine, Val Cenis, Galibier-Thabor, Grand Domaine Alpe d'Huez, Les 2 Alpes, Serre Chevalier, Montgenèvre,
  La Forêt Blanche, Isola 2000, Auron. Cross-border domains are kept to the French side. **41 since 8 Dec 2026 evening:**
  the next 20 French areas by size (Le Grand-Bornand … Valberg, see `areas/index.js`; several have no Lumiplan
  bulletin or `OFFICIAL: null`). Lifts / runs come from Overpass, which is often overloaded: check each area's run
  count after a pipeline run (Les Contamines first got 2 runs because its OTHER_AREAS matched an OSM outline covering it).
- **Country layer** (`docs/plan-countries.md`, steps 1–6 done): `DOMAIN.country` (default 'FR'), observation
  providers per station `src` in `assets/js/obs.js`, DEM IGN in France / Mapterhorn terrarium elsewhere (`?dem=`
  overrides), relief shading per country. **Switzerland done (9 Dec 2026): Zermatt + the Swiss top 20 (62 domains)**:
  MeteoSwiss SMN + SLF IMIS stations, SLF avalanche sector, swissALTI3D. Areas made by `.work/ch/swiss20.mjs`.
  CH runs: `EXCLUDE_NAMES: /(?!)/` (unnamed OSM ways kept, shown as links), neighbour resorts cut with `OTHER_AREAS`,
  `runs.SECTOR_OF` (run name → sector id) overrides the nearest-sector rule. OSM km is 1.15–2.6× below official
  (St. Moritz, 4 Vallées, Crans-Montana sparsest). overpass-api.de bans this PC's IP: use maps.mail.ru / kumi.
  Open-Meteo archive rate-limits after ~10 climate bakes in a row.
  **Austria done (9 Dec 2026): the top 20 (82 domains)**: GeoSphere Austria klima-v2 stations (`src: 'geosphere'`, live,
  CORS), EAWS bulletins via avalanche.report (`provider: 'eaws'`, micro-region ids AT-07-xx), BEV ALS DTM 1 m
  (`BEVALS` in geo.mjs, HTTP range windows), basemap.at shading. Areas made by `.work/at/austria20.mjs`; OSM km
  0.96–1.63× below official. Check OTHER_AREAS against the OSM outline names in each box: an umbrella outline
  ("Schladming Dachstein", "Hochfügen - Zillertal") cut the whole area once.
  **Italy (20) + Liechtenstein (Malbun) done (9 Dec 2026, 103 domains)**: regional station providers bz / tn / arpav /
  arpap / arpal in obs.js (bz live, the others baked), EAWS IT micro-regions, runs on South Tyrol DTM 2.5 m or TINITALY
  10 m (WCS), Aosta Valley areas on nearby Swiss stations; Malbun = country 'LI' on the Swiss providers. Areas made by
  `.work/it/italy20.mjs`; details in docs/plan-countries.md.
  **Next 22 (10 Dec 2026, 125 domains)**: the largest Alpine areas not yet covered, 17 Austrian + 5 Swiss
  (`.work/at/austria-more.mjs`, `.work/ch/swiss-more.mjs`). The Swiss generator writes `EXCLUDE_NAMES: /^$/` and
  `OTHER_AREAS: /^$/`: set `/(?!)/` (keep unnamed runs) and the neighbours by hand. Neighbour regexes must not match the
  area's own OSM outline ("reschen" cut "Nauders am Reschenpass" to 0 runs). Then 5 Italian ones (Folgaria, San Martino,
  Riserva Bianca, Mondolè, Aprica: `.work/it/italy-more.mjs`; 130 domains). INGV TINITALY can be down for hours: the
  generator then crawls on retries.
  **Top 13 ≥ 30 km (12 Dec 2026, 143 domains)**: every uncovered Alpine area with ≥ 30 km of OSM runs (Alps-wide sweep
  `.work/alps-next/sweep.py`): Oberstdorf–Kleinwalsertal (country AT, stations Mittelberg / Warth), Hochzeiger,
  Steinplatte, Hinterstoder (Upper Austria, AT-04), Lienz, St. Johann in Tirol, See, Tauplitz, Belalp, Bardonecchia,
  Paganella, L'Alpe du Grand Serre (FR) and **Germany's first area, Garmisch-Classic** (country 'DE'): DWD open data
  (`src: 'dwd'` in obs.js: POI CSV for the last 25 h, CDC recent zips for the archive and daily snow depth, no CORS so
  baked), EAWS DE-BY micro-regions (Lawinenwarndienst Bayern), Mapterhorn terrain. Steinplatte and Tauplitz have most
  runs unnamed in OSM (links); Hochzeiger / See / Belalp stations are 10–20 km away.
  **17 more (15 Dec 2026, 160 domains, 194 villages)**, from a comparison with other 160-resort lists: Leysin, Anzère,
  Hoch-Ybrig, Mythenregion (without Sattel-Hochstuckli: not on its pass), Leukerbad, Grächen; Kaunertal (glacier only),
  Heiligenblut, Grosseck-Speiereck, Lofer, Kappl; Schöneben, Gitschberg-Jochtal, Bormio; Montclar, Le Seignus, Hirmentaz.
  Leysin has no pass price yet (its shop sold no 1-day ski pass on 15 and 26 Dec). It is the only area without one: 33 prices were added on 26 Dec 2026 for the home finder, marked `finder: true` in `pass-prices-world.json` and left out of `/forfaits/` until `measure.py` has their size. A new domain also needs its region in
  `scripts/holidays/area-region.json` **and** `areas` of `assets/data/holidays.json`, or the page build stops.
- **Weather ↔ runs, step 1 (15 Dec 2026, every area)**: "Which runs today / tomorrow?" on the weather pages
  (`assets/js/runs-today.js`, loads runs.json when near the screen; built only where at least `MIN_RANKED` = 12 named runs
  of 300 m or more exist) and a 3-day forecast card on every run page (`forecastCard`), from `fc` in snowprofile.json
  (`skiDays` in `assets/js/run-weather.js`, written hourly by update-bulletin.mjs: keep it small, 194 villages an hour).
- **Look "piste signs"** (16 Dec 2026, owner's choice after a design review): flat dark slate (`--bg` #11181f, panels #1b2530), no glow, blur, shadow,
  pills, capitals or letter-spacing, corners 4-6 px; Sofia Sans and Sofia Sans Semi Condensed (`--font`, `--head`, self-hosted, OFL). A section's title comes
  first with its period beside it (`.sh`). The place name is a white direction sign (`.sitebar .brand b`), a run an arrow plate in its colour (`.dot`,
  `.rt-dot`, in `site.css`), the chosen option a white sign. Closed runs: plate crossed in closure yellow (`.shut`, `--shut`), yellow label (`.st.closed`),
  pale on the map; never green / red for open / closed, these are run colours. Counts: `openLine` (weather card), `openBoard` (runs overview).
- Open and closed runs: `scripts/update-open.mjs` (job "open" of update-data.yml, hourly, 7:00–16:30 Paris only (before 9:00 only Lumiplan areas that have announced the day's runs), since every feed says "closed" at night) writes `<domain>/data/open.json`;
  `assets/js/run-status.js` reads it (hidden after 26 h) for the map (pale runs), the run card, "Which runs today?", the overview and the finder. Sources: the Lumiplan map (areas with
  `runs.OFFICIAL`), open-piste (CC BY 4.0, credit required; `OPEN_PISTE` list), Open Data Hub South Tyrol (CC0; `HELD`: written but not shown until checked against the resorts). A run without
  a status is unknown: never say "open". By hand: `ANYTIME=1 ONLY=les-sybelles MISS=1 node scripts/update-open.mjs` (do not commit evening readings).
- **One page per resort (16 Dec 2026, every area, owner's go-ahead)**: `/<village>/` holds the weather and the runs. The runs app
  mounts in its `#runs` section (loaded when near the screen) and a run's card opens in a panel over the map:
  `assets/js/one.js` + `assets/css/one.css`, `routeOne()` in the runs app, `ONE` in site.js (`<html data-one>`), `oneRuns` /
  `onePanel` / `villageRow` in build-pages. Addresses `/<village>/#/<view>` and `#/piste/<id>`. `/<domain>/pistes/` and the run
  pages stay as entry pages for search engines and shared links: same menu, and what is opened there leads to the village
  page (`FWD` in the runs app; old `#/…` links too). The build writes `assets/pistes/css/embed.css` from app.css
  (scope-css.mjs): never edit it. Opening a run in the panel is counted in GoatCounter under its run page's address.
  Code goes online up to an hour before the pages are rebuilt: new behaviour must not break the pages of the last build.
- **Rebase without `-X theirs`** when i18n files changed: it dropped 38 texts of another session (15 Dec). After a rebase
  run `i18n-catalogue.mjs --check`.
- **School holidays post** (/analyses/vacances-scolaires/, 12 Dec 2026): `python -P scripts/holidays/build.py <cache>` →
  `assets/data/holidays.json` (OpenHolidays + `scripts/holidays/manual.json` official dates for CH/IT/NL/GB/DK/PL; OpenHolidays
  had NL zuid and FR zone C/Occitanie wrong), crowd index from `scripts/holidays/origins.json` (winter nights by origin per
  tourism region) and `area-region.json` (every domain must have a region). Update both for 2027-28.
- **CO2 post** (/analyses/co2-semaine-de-ski/, 15 Dec 2026): `{{app:carbon}}` calculator (`assets/js/carbon.js`), model shared with the
  build in `assets/js/carbon-model.js`, figures and values in `scripts/carbon.mjs`. `node scripts/carbon/build.mjs` (OSRM road distances
  from 26 cities) writes `assets/data/carbon.json`: rerun it when ski areas are added. Emission factors with their sources (lowest and
  highest of the French, German, Austrian and British official tables) in `scripts/carbon/factors.json`.
- **Cloud note** (weather pages): `fetchCloudLayers` / `cloudState` in data.js (pressure-level clouds, 7 days) append
  "sun at the top, sea of clouds" / "summits in the cloud" to the day read-out under the map, only when 5 of 8 daytime hours agree.
- **3D conifers** (13 Dec 2026, every domain): `assets/js/trees.js`, a custom WebGL layer (one 48-vertex
  two-tier cone, instanced, ≤ 30 000 nearest the view centre, from zoom 13, pale slate blue-green). Placed on a jittered grid
  in the forest cells of `<domain>/data/trees.png` (ESA WorldCover 10 m → 20 m cells, 1-bit, ~40 KB; made by
  `node scripts/make-tree-mask.mjs <domain>`), cleared along runs and lifts, standing on the decoded relief in 3D.
  On for every domain (`trees: false` in DOMAIN turns them off; a new area needs its mask baked); credit "ESA WorldCover (CC BY 4.0)" added by `TREEATTRIB`. The old
  flat OSM forest tint was removed (its outlines read like contour lines).
- **Chart zoom** (/forfaits/, /analyses/): each figure has an enlarge button (`scripts/chart-zoom.mjs`, baked);
  `assets/js/chartzoom.js` opens it full screen (wheel / pinch / double tap zoom, drag pan, Esc / back closes). Scatters
  baked with `data-zoom="scatter"` (dots carry km, price, name) are redrawn at each zoom with fixed-size dots and more
  labels; other charts are magnified as they are.
- **Home map**: 3D toggle (button by the zoom control) sets Mapterhorn terrain (own `dem3d` source), tilt and rotation.
  Lakes: OSM outlines via Nominatim (`scripts/make-alps-lakes.mjs`, 59 lakes, replaces the Natural Earth ones).
  **Layer menu** (24 Dec 2026, owner; `LayerMenu` in home.js, top left, a strip above the map on phones): one layer at a time, snow depth first, then new snow (24 h, 3 and 7 days, from `rec.us`),
  rain or snow by altitude (3 days, from `fc.days[].line` and `wx`), radar. The pictures `snowmap/new-*.png`, `line-*.png` are made by make-snow-map.py with the snow map (`fresh`, `rain` in
  snow-map.json); spread over 15 km between villages (best of 8-45 km, leaving each village out).
  **Wind and sun layers** (25 Dec 2026, owner): `scripts/make-wind-sun-map.py` (same workflow, after the snow map) reads MeteoSwiss's ICON-CH2-EPS (CC BY, GRIB, 2.1 km): strongest gust 9:00-17:00 and hours
  of sunshine, today and two days, median of the 21 runs; `gust` / `sun` in snow-map.json. If MeteoSwiss does not answer the layers are absent and the next hourly run tries again.
  **404.html** (`notFound()` in build-pages): a removed run's address leads to its area's runs. The 121 runs taken out on 22 Dec 2026 (605 addresses) are 404 on purpose.
  **Avalanche layer** (24 Dec 2026, owner; `Avalanche` in home.js): the day's danger level per warning region, read in the browser from avalanche.report's `ratings.json`
  when the layer is opened (tomorrow's file from 17:00 Paris once 70 % of the regions have a level). Outlines, services and bulletin links: `assets/data/avalanche-regions.json`
  (`python scripts/make-avalanche-regions.py`, rerun each autumn). Levels only from services with an open licence; the others (Vorarlberg, Lower Austria, Livigno) are
  hatched and link to their bulletin; their four resort areas show the link without a level (owner, 24 Dec 2026). Bavaria, Styria and Upper Austria opened 25 Dec 2026 (CC BY 4.0 on their own sites). When one agrees: move it from `CLOSED` to `OPEN` in the script and out of
  `assets/js/ava-open.js`.
  **Radar layer** (22 Dec 2026, home map only, owner): `assets/js/radar.js` reads the EUMETNET OPERA rain-rate composite (CC BY 4.0, 2 km, 15 min,
  cloud-optimised GeoTIFF, anonymous S3 with open CORS) in the browser, last hour as a loop, clipped to the snow map's coverage (`snowmap/cover.png` +
  `cover` in snow-map.json, written by make-snow-map.py). No Austrian or Italian radar is in the composite: its quality index (band 2) pales those areas.
  Smoothed between the 2 km cells (cubic B-spline of the log rate). Read with `cache: 'no-store'`: Chrome's cache returns cut-off ranges.
- **Snow on the ground needs the season history** (Open-Meteo historical-forecast, quota per IP): `update-bulletin.mjs`
  bakes `data/<dataDir>history.json` once a day; `fetchHistory` falls back to it, and the toggle greys out if both fail
  (test: `HIST_FAIL=1` in the weather render test).
- **/forfaits/ world comparison** (pass analysis only, no portal pages): region buttons (France = LiDAR sizes; Alps,
  rest of Europe, North America, Japan, southern hemisphere, World = one OSM method for all, French domains included).
  Prices: `assets/data/pass-prices-world.json` (local currency, resort's own site only, `basis` window / list /
  online-max / same-day / undiscounted / range-max, ECB rates in `fx`, ARS/CLP via BCRA). Size:
  `python scripts/passes-world/measure.py world|fr` → `assets/data/pass-world-size.json` (outlines per resort in
  `scripts/passes-world/resorts.json`: `outline` / `drop` regexes; caches in `.work/world-osm`, `.work/world-dem`).
  After the runs pipeline changes, rerun `measure.py fr` (cached) so the OSM-vs-LiDAR check on the page stays current.
  A pass covering two portal domains not linked by lifts: `also` + `name` on one entry (La Norma – Valfréjus, one pass
  and a bus, 10 Dec 2026); their km are added up and the other domain has no entry.
- **Search engines** (15 Dec 2026): titles use the words people search (météo / enneigement, snow report, Schneebericht, bollettino
  neve, sneeuwhoogte; "webcams" only where the area has some). The apps replace the pre-rendered text, so `about()` in
  build-pages adds a lasting section at the bottom of weather and runs pages (area in numbers, runs, nearby resorts); run pages
  stay small (site ≈ 800 MB, Pages limit 1 GB). `sitemap.xml` is an index (`sitemap-pages.xml`, `sitemap-runs-<lang>.xml`;
  50 000 addresses max per file). robots.txt in /alps-snow/ is not read by crawlers: the sitemap must be submitted in
  Google Search Console. `ONLY=id1,id2 node scripts/build-pages.mjs` builds those areas only (tests).
- **Install button** (15 Dec 2026): `assets/js/install.js` on the home and weather pages (there under "Your ski day" since 29 Dec 2026, no longer at the foot of the page; Chrome / Edge prompt; steps on iPhone;
  hidden elsewhere and in the installed app); the manifest starts on the home page. **Open-Meteo terms** (read 15 Dec 2026): free use
  is for sites without ads or subscriptions; tip-jar donations are allowed; product promotion counts as commercial; a link to
  Open-Meteo.com must sit by the weather data (`WEATHERATTRIB` under the map). No ads, no paid app without a paid plan.
- **Same name, two runs** (25 Dec 2026): the official lists often have no lines, and every piece with one official name and colour used to become one run, even
  9 km apart (Glacier at Solaise / on the Grande Motte: the area's top was 263 m too low). Pieces over `JOIN_M` = 1 km from the others are now a run of their own
  (37 in nine French areas), scraps under 200 m excepted. `update-open.mjs` gives neither its state when the feed cannot tell them apart.
- **Bulletin in plain words** (owner, 26 Dec 2026): the page opens with the outlook in words (see "Forecast in one place"); the full text with
  ranges (`writeBulletin()`) is no longer shown. Snow on the ground is called "off the groomed runs" (a resort's own figure is for groomed runs); no jargon at the top of the page.
  Several snowy days: each day its own amount, never one sum. The "Next snowfall" box looks at the top of the runs (`TZ`), not the village; the finder says "+15 cm by Tuesday evening"; the two-week chance is 14 days in both the bulletin and the tiles.
- **"Your ski day"** (owner, 26 Dec 2026): `assets/js/day-table.js`, under the day strip since 31 Dec 2026: morning / midday / afternoon at the top and in the village, the seven days of our own forecast,
  weather, temperature, new snow, gusts. The snow outside ski hours has its own rows in the small table beside it: a day's snow often falls then.
- **One day for the whole page** (owner, 26 Dec 2026): `S.dayKey` in app.js: the day tapped in the table moves the map, its labels and the day strip, and the other way round (`paintTable()`, `skiDay()`);
  the map opens on the table's day. Map labels: `+7 cm` new snow, `≈ 7 cm` on the ground; `#map-day` names the day above the map on phones. Icons of the day strip are those of the top, like its bold number.
  Weather card: snow on the ground is the bulletin's estimate, village / top, with the stations' measurements under it.
- **Two weeks, one source per week** (owner, 26 Dec 2026): `assets/js/two-weeks.js`: days 0-6 are our own blend, days 7-13 the 51 ECMWF scenarios, in the strip, the tiles, the charts and the bulletin (`twoWeeks()` replaces the
  ensemble statistics, also in update-bulletin.mjs). No centimetres per day after day 6: hatched bars with the chance of 5 cm or more per day (`dayChances()`, owner 27 Dec 2026: the days must not look empty; corrected, the raw share was too sure; icons from the same scenarios, `dayIcons()`: snow from 40 %) and one line for the week (`#tl-week2`). Tested on 33 forecasts against hand-measured snow: 15.0 cm error for days 8-14 with the scenarios, 15.5 with three
  runs (not a certain difference), 18.7 with the usual snowfall. The totals of the model comparison stop after day 6 for the same reason. Spread of the scenarios stretched (x 2 and x 1.5) to hold 8 times in 10. The second week's centimetres are multiplied by 0.6 (500 m) to 0.97 (2400 m): `amount()`. Test such corrections on the page's own calculation (rain or snow by the temperature at the height), not on ECMWF's `sf`, which is the same at every height of a 25 km cell: done wrong once on 27 Dec 2026. ECMWF's past ensembles: storage.googleapis.com/ecmwf-open-data (snowfall `sf` since Dec 2025).
- **Wind at the top** (owner, 27 Dec 2026): `assets/js/summit-wind.js` reads the gusts of seven models at the top station (`top.at` in the area files, written by `node scripts/tops.mjs`: run it after adding an area) and stretches
  each to the gusts measured at 25 Swiss and Austrian summit stations. The village forecast was 26 km/h too low there and found 2 in 100 of the days with 60 km/h; this one is 8.5 km/h off (3 days ahead 11) and finds 74 (56), about 2 warnings in 10
  false (3 in 10). Used in the day table, the bulletin, the weather card, the 48 h figure, the finder and the run card (`peak` in `fc`); from 60 km/h "the highest lifts may close" is a rule of thumb. Not tested in France, Italy or Germany.
- **First-week range** (27 Dec 2026): the two-week tiles use the bulletin's own range (`snow-range.js`) for days 0-6: it held 81 % of the time on the 33 forecasts, the stretched scenarios 71 %.
- **Never translated by the browser** (owner, 27 Dec 2026): `translate="no"` on the site's name, the language links and the resort names (Google turned Pistemeter into "track gauge"). Keep it on new headers.
- **Resort page order** (owner's brief, 28 Dec 2026): one summary (`#now`: snow, next snowfall, rain-snow line, wind, avalanche), forecast (`#fc`), charts (`#charts`, folded), map (`#map-sec`, `#hero`), runs, webcams;
  models, season and archive are folded (`.fold`) and open when the menu or a link leads to them. The summary's last known values are written into the HTML with their time by `scripts/baked-now.mjs` (from snowprofile.json and the
  avalanche files); app.js replaces them, keeps them for 36 h when the live forecast fails, and says so. Snow on the ground is given once, not again in the bulletin. 3D and Layers sit on the map (`.map-btns`, 44 px); the layers are a sheet
  over the map up to 960 px wide. The menu and home list count areas and villages apart (`howMany()`). "Model only, no station nearby" goes wherever such an area is highlighted (`measured` in `snowRows`).
- **Very large screens** (29 Dec 2026, owner): header, village row, summary and bulletin keep to the column of the sections (`--max`: 1320 px, 1560 px from 1800 px wide; rule at the end of site.css); only the map takes the full width.
- **Phase 2 of the brief** (28 Dec 2026, owner's go-ahead). Two lines, under "Details" of the summary since 31 Dec 2026 (owner), written by baked-now.mjs (`.sum-note`), absent when the data are not there:
  **Versus normal**: snowfall since 1 November at the top against 1991-2020, from `climate.json` `top` with `method: 'pt'` (ERA5 precipitation, snow or rain by the temperature at the top; files from before have ERA5's own
  `snowfall_sum`, which is the grid cell's: 2 % of normal at Autrans where the new way says 98 %; renewed by backfill.yml in about 4 days). Tested on hand-measured snow, 11 French stations, 18-34 winters: typical error 23 points of the
  normal by 20 December, 14 by 31 January; hence words and steps of 10 %. The village curve and the winter totals still use `snowfall_sum`. The source runs about a week late: the line gives its date.
  **Since yesterday**: `rec` against `rec.prev`, same six days, top of the runs, and the snow on the ground of the two mornings.
  **Share picture**: `share-card.js`, drawn in the browser from the page's figures (event `share-data`, answered by app.js), over the map half of `assets/img/share/<domain>.jpg`; the link preview (og:image) stays the fixed card.
- **Phase 3 of the brief** (28 Dec 2026, owner's go-ahead). **Accuracy by days ahead** and **do the ranges hold** on /precision/ (`#fc`): figures in `scripts/forecast/lead-times.json` (how they were made is in the file; replayed past
  forecasts, the live record is too young), live line from `scores.json`. At 10 days a daily amount is no better than the usual snowfall of the month: never show centimetres per day after day 6. Replace the replayed days 1, 3, 5 and 10 by the live record when it has a winter.
  **/comparer/** (`scripts/compare.mjs`, `assets/js/compare.js`): up to three areas, choice in the address (`?r=id,id,id`), linked from the finder, the ranking and the foot of resort pages. No winner marked.
  **This weekend** in the finder: `fc.more` in snowprofile.json (days 4-7, short) added to the three `fc.days`; shown when both Saturday and Sunday are within the week; both days must fit the wishes. Country and height of the bottom of the runs under "More filters".
- **Phase 4 of the brief** (28 Dec 2026, owner's go-ahead). **Which runs now?** (`runs-today.js`): in ski hours the sun list is about this hour ("until 15:00"); with a reading only runs it gives as open are proposed, without one the block says
  "We do not know which runs are open" with the resort's own page; yesterday's reading is never shown as open today. **When to go** and **Is the snow reliable?** (`when.js`, section `#archive`, menu "When to go"): `rel` in climate.json
  (`snow-days.js`: ERA5 precipitation and temperature, daily snowpack; days with 30 cm of natural snow or more, 1 Dec to 15 Apr, per winter since 1950-51 at three heights; share of the last 30 winters per ski week), beside the school-holiday index
  (`data-crowd`). Constants from 11 French stations, each left out in turn: 17 days a winter off (own mean 28). Against 12 series of 34-65 winters: decline 5-8 days a decade too strong at Bessans, Les Orres, Arvieux; said on the page. Until backfill.yml has
  renewed an area's climate.json (about 4 days) the old winter totals stay. The whole file now uses `method: 'pt'` snowfall, village included.
- **Better forecast** (owner, 28 Dec 2026): plan and jobs for the HPC in January 2027 in the local file `.work/plan-better-forecast.md` (kept out of this public repository). Never harvest another site's forecasts.
- **Less small text** (owner, 29 Dec 2026, after two reviews). Explanations are folded ("Details" of a section, `how()`; Methods and Sources in the footer; `#more-48` and `#more-15` for the charts read less often: rain-snow line, wind, clouds, temperature,
  accumulated snow); key figures are 14 px or more. Never fold: ranges, wind and avalanche warnings, update time, estimate / measured, the link to today's test (the word "estimate" under the snow on the ground, `linkTest()`; its sentence is under Details since 31 Dec 2026, owner). One total for the next snowfall: the line from baked-now.mjs gives only the change since yesterday.
  The bulletin's days 3 to 5 name the days with 60 km/h or more at the top. "Your ski day" says the hours of each amount and the day's own total (that of the day strip). /comparer/ adds the snow to the end of the seven days and names the village with the strongest gusts.
- **After the reviews of 29 Dec 2026** (owner's go-ahead): the avalanche box is always there: a level with its time ("valid until" or "level as of"), "can rise with the snow forecast" from 20 cm, or, where we have no level (38 French villages), the way to the official bulletin: `avaLink()`.
  "7 days" is one window everywhere, that of the day strip (`weekEnd()`). A snowfall that lasts to the end of it has a range too. "Your ski day" shows six days, with the range of the day's total. The finder has Saturday and Sunday beside "This weekend". The long bulletin names the sky from the ski hours, like the short one.
- **Same words, same figures** (owner, 31 Dec 2026, after a review of the forecast boxes): amounts that start now are "Rest of today" (bulletin, strip) and "Still to come today" (ski day); the summary says "now" for wind and rain-snow line, the 48 h figures say "in 48 h". A chance per day is always for 5 cm or more (`DAY_CM`).
  The daily chart takes the range of the strip (`snowRange`) to day 5 and shows only hatched chances after day 6, never centimetres.
- **Forecast in one place** (owner, 31 Dec 2026: too many boxes said the same amounts): `#fc`, first section under the summary. The outlook (`outlook.js`: the week in sentences, no centimetre, written per language), the strip of 14 days (`paintStrip()`, always
  new snow per day) and, joined to it in one box, the day chosen (`day-table.js`: a small table of its snow before 9:00, 9:00-17:00 and after 17:00, which add up to the strip's total, and notes left, all in one size and colour; morning / midday / afternoon right with the day's name over the table), then the totals of the two weeks (`paintTotals()`). Each amount is said once above the map: do not add a second place.
  Charts and tiles are folded in `#charts` (`#h48` and `#d15` still open it). The bulletin in full text is no longer on the page (owner, same day: it repeated the top); `#bulletin` leads to `#fc`; `update-bulletin.mjs` still writes the text. The bar under the map has the days' names only for the new snow of a day; amounts for the total, snow depth, rain-snow line and sun. A day tapped there keeps the map where it is on the screen.
- **Colours and text on the resort page** (owner, 31 Dec 2026, after a review of the readability: 91 % of the text was white or grey, 24 text sizes). Two colours carry a meaning and nothing else takes them: pale blue (`.sn`, `--glacier`) for amounts of snow,
  orange (`.warn` with its triangle, `.warn-n` for a figure, `--warn`) for wind that may close lifts, always with words. Links are white and underlined. Text sizes of `app.css`: 13, 15, 16, 18, 22 px and the large figures; no others.
  The wind tile gives the strongest gust at the top in the ski hours, the same figure as the one written in the page by baked-now.mjs (it jumped from 80 to 9 km/h while loading); the village's wind of the moment stands under it.
- **Same colours on the home page and `/previsions-neige/`** (owner, 31 Dec 2026): finder cards show the fresh snow large and pale blue beside the name, wind of 60 km/h or more as an orange `.warn` line. On the forecast page the low, the high and the wind aloft are said once, under each map (`capOf`); the jet-stream sentence shows only with the jet-stream map. Bars are flat. Scale bars: name, low value, bar, high value.
- **Home map** (owner, 31 Dec 2026): the site's title stands under the map at every width (it hid resort names); on phones the map is only as tall as the Alps need and the three figures of the day stand one under the other.
- **A village without a lower hamlet** (`low` in the area file) takes its own height (`config.js`): five pages without it never started, from 8 to 31 Dec 2026 (Les 7 Laux, Méaudre, Le Sauze). After adding an area or changing the start of app.js, open every village page once and look for script errors.
- **Summary** (owner, 1 Jan 2027, from the reviews' mockups): one table, top and village, at every width (`#now-tab`, written by baked-now.mjs, cells `nt-*` filled by `row()` in app.js). A large change since yesterday's forecast (15 cm and 30 % or more) is a line in it (`.chg`), not under Details.
  Under it the avalanche box ("away from the open runs") and two tiles: open runs (`#open-line`, `openTile()`) and the day pass (`prices()`). From 1100 px the summary and the forecast stand side by side (`.top2`). `overflow-x: clip`, never `hidden`, on html / body: hidden stopped the header from staying in view.
- **Day under the strip**: one table at every width in the order of the day (day-table.js), the gusts in one row, notes as `.tags`, the wind warning in full. Strip and table must fit one phone screen: nothing goes between them. The totals of the two weeks are folded under it (`.fc-more`).
- **One snow figure per place** (1 Jan 2027): `near-village.js` gives a place on the map or a run the figure of the nearest village page of the area, so that Argentière reads the same on the page of Chamonix (hourly file against live page: 1-2 cm may remain).
- **Will it rain on the runs?** (`rain-runs.js`): one bar per run, top to bottom, with the rain-snow line and hour buttons; one sentence when it snows on all of them; to day 3 only.
- **Planner**: profile with the true slopes of the runs and their colours; "Run by run" and the descents to the villages are folded; a run without grooming tag nor match on the official map carries "ask the ski patrol".
- **Ski area pages** (`/les-3-vallees/`, `scripts/area-page.mjs`, `area.css`, 1 Jan 2027): one row per village, open runs, pass price, the area in numbers folded; linked from the village row and the foot of the resort pages. Class `.dom-page`: `.area` is the dot of the home map.
- **Picture of the day** (1 Jan 2027): `scripts/day-heads.mjs` + `make-day-card.py` (snow-map.yml) write `snowmap/day-<lang>.jpg` and `day.json` (branch live): og:image of the home page, the forecast and the ranking (`dayImg()`, its date in the address), and what their share button offers (`shareBtn()`, `data-img`).
  Resort cards carry the km and heights of the page's text: after a change of the run data `python scripts/make-share-cards.py --panel` (6 s, keeps the maps).
- **Accuracy page** (1 Jan 2027): forecast first, one bar per lead time, what the figure means under it, the replayed winter and the published forecasts apart; methods folded. "Tests", not "readings", for the snow on the ground: one station serves several resorts.
- **Dates for search engines** (1 Jan 2027): `lastmod` is today only for pages with the day's figures; articles use `date:` or `updated:` in their header block. Add `updated:` when a text really changes.
- **Accessibility** (1 Jan 2027): every new page gets the skip link from `stats()`; names drawn on maps are `aria-hidden`; the dots of the home map are out of the tab order (search and lists lead to the same pages); the days of the strip and the profiles have spoken names.
- **French edited as French** (owner, 1 Jan 2027: it read like a translation): words to keep: "poste de mesure" (weather station; "station" is a resort), "cumul" (not total), "J+1" for days ahead, "fausses alertes", "chances de neige", "fourchette fiable 8 fois sur 10",
  "erreur moyenne". Dates: "1er janvier", "1º gennaio" through `firstDay()` (`assets/js/first-day.js`). A French text is the key in de / it / nl.json: change it there too. Not edited yet: the texts of the area files.
- **After nine reviews** (owner, 1 Jan 2027: "all fix-now items"). A run without a state is said to be unknown: dashes on the map (`pistes-unknown`), a count on the board, a label on its card. Every run line has a dark edge (`pistes-edge`).
  The planner keeps off runs reported closed; when it cannot, it says "not possible now" first and shows the usual way. Places no marked run leaves (Aiguille du Midi, Montenvers) are not offered. The day chosen in the strip also drives the runs section; today's open runs are never given for another day.
  The avalanche level read from a resort says when we read it, not when the bulletin was made. Snow with gusts of 50 km/h or more at the top: poor visibility; wind chill of -27 °C or less (`chill()`, mean wind = gust / 1.6): frostbite. Rain-snow line of a day: its span when over 300 m.
  Rain or snow in the icons follows `rainOf()` (no rain at 0 °C or below). Small buttons answer on about 44 px on touch screens (end of site.css). The week's sentence names "a lot of snow" only for the spell it is true of.
  **Day 6 has a range**, hatched in the strip: learned on 184 past runs of ECMWF's IFS and AIFS against 143 hand-measured stations, held 85 and 94 % on the half winter it was not learned from; its low end is always 0.
  Hand-measured stations: 143, not 148 (GeoSphere lists some under two numbers: drop series that are equal day for day before any test; no published figure moved by more than 0.1 cm or 1 point).
- **Snow fallen per winter is the chart of the past winters** (owner, 1 Jan 2027): the chart of days with 30 cm or more had replaced it on 29 Dec and said little (all 136 days in nearly every winter at the top). Those days are one line under it (`daysText()`).
  "When to go?": five plain blues and the number of winters out of 10 in each box, rounded down.
- **Range behind the measured snow depth** (owner, 2 Jan 2027): `scripts/make-depth-bands.py <cache>` (once a year, in autumn, and after adding an area) writes `scripts/depth-bands.json`: for each day the lowest, middle (a week's mean) and highest reading of the last 30 finished
  winters at the page's own station, 10 winters at least; update-climate.mjs copies it into climate.json (`station.band`). 101 stations, 143 of 192 pages; none in Italy (no long open record) and at 16 young stations. Single errors and false zeros are left out and listed when it runs.
- **Météo-France renames its daily files at New Year** ("latest-2026-2027"; "previous-1950-2025" follows later): `mfDailyFiles()` in obs.js finds them. Never write a year in such a name: on 1 Jan 2027 the forecast test lost its French stations for a day.
- **One runs section** (owner, same day: "Which runs tomorrow?" and "All runs" were two): `#runs`, tabs first; the first tab holds `#runs-today` (count of open runs, lists of the day, three runs per list on narrow screens) and, from the runs app, one line of figures with records and sectors folded.
  The other tabs hide `#runs-today` (`data-view` on `#runs`).
- **Outlying models left out** (29 Dec 2026): `outliers()` in data.js drops the wettest and the driest model of each 06-06 UTC day from the precipitation, to three days ahead (day 5: it would miss 10 cm days). 82 hand-measured stations, three
  winters: with today's seven models or more the error falls 2-3 % at days 1 and 3, big days as before, better at 76 stations. `scores.json` `trim` compares old and new on the live forecasts. Tested the same day and rejected: an own factor per model, ranges
  from the models' disagreement, a middle value at day 5. A correction learned on 19 winters of NOAA's reforecast (477 stations) improves that model a lot (one winter teaches almost nothing, nine give -11 %), but adds next to nothing to our blend.
- **Local factors on the snowfall** (29 Dec 2026): `assets/js/snow-local.js`, one number per village (0.84 to 1.29, 162 villages), made by `scripts/forecast/local.py` from how much more or less than forecast the hand-measured stations nearby read; the Alpine
  total stays. Snow only, to three days ahead (`consensus(..., { local: false })` leaves it out). Test, each of 148 stations from the others and from the other winter: 5.20 to 5.08 cm at day 1, 6.39 to 6.31 at day 3, days of 10 and 20 cm better too, both winters; nothing at
  day 5. Likeness between stations: .6 under 6 km, .3 to 12 km, none beyond 35 km. Learn them again each summer, then the ranges (`ranges.py` on the rows `local.py` writes) and `lead-times.json`. A new village needs a run of local.py (else 1).
- **Who makes Pistemeter** (29 Dec 2026; French text written by the owner on 30 Dec, the others follow it): `#who` at the end of /precision/, linked from the footer of every page. Do not change the wording about the owner, the university or the institute without asking.
- **Runs dataset on Zenodo** (owner, 30 Dec 2026): https://doi.org/10.5281/zenodo.25796009 (always the latest version; v1.0, 11 175 runs, ODbL), linked above "Who makes Pistemeter" on /precision/. Names and colours in it are
  OpenStreetMap's own, never those of the resorts' Lumiplan maps. A new version changes the run count in `accuracy-page.mjs`; publish one only with the owner's yes.
- **About 1 000 run pages in search** (owner, 30 Dec 2026). On 21 Dec Google fell from 3 900 appearances a day to 100: no penalty notice, most likely the 50 000 very short run pages of a new site with few links to it. The runs of
  `scripts/search-runs.json` (searched for, race and famous runs, the longest and steepest of each area; made by `node scripts/search-runs.mjs`, by hand, when areas are added) stay in search with a lasting text from the run's own figures
  (`scripts/run-text.mjs`: ranks, slope, sun, snow of the day, neighbours, comparable runs). All other run pages are still built and linked, with `noindex, follow`, outside the sitemaps. Do not block them in robots.txt (Google must read the noindex).
  To undo: make `inSearch()` return true. Look at Search Console from February 2027.
- **Route planner** (30 Dec 2026, owner; asked in a forum: "can you ski from l'Ouillon to Saint-Colomban on a blue run?"): #/itineraires starts and ends at villages, summits (a lift top within 500 m) or lift tops, with a link per route
  (`#/itineraires?de=l-ouillon&a=saint-colomban&c=2`: keep these ids stable). Without a route on the wished colour it shows the one that needs the least of harder runs and names them. `assets/pistes/js/planner.js`; `joins.js` joins junctions 25 m apart or less
  on flat ground, in the browser and in build.mjs (about 480 of 7 800 test trips had no route before). A trip without a route is most often a link missing in OSM.
- **Longest descent without a lift** (owner, 31 Dec 2026: names mislead, the Sarenne runs on into the Gua): `scripts/longest-descent.mjs`, the longest way down on the network of runs and links cut at every junction, so a run joined
  half-way counts from there only (until then whole runs were added: Paradiski 22.7 km instead of 13.5). Zermatt and Cervinia count as one network (`LINKED` in records.mjs). Used by the records article and the book; run pages keep
  the length of the named run. Ski routes and emergency ways are no candidates for the longest named run. `GAPS` in `joins.js`: links missing in OSM, each checked by hand; longer gaps between two runs are left open.
  The "Routes" tab (`routes.json`: longest, biggest drop, by colour, to each village) uses the same file since 31 Dec 2026 (`descentRoutes()`); it had a search of its own that stopped at a 12 m gap or a slight rise (6.8 km at Les Sybelles instead of 7.9; 96 of 160 areas too short).
  Never write a second one. `node scripts/pistes/descents.mjs [ids]` renews routes.json from the stored network without a new build. Check used: the route planner finds no longer way without a lift in any area.
- **Colours that differ from OSM** (owner, 31 Dec 2026): `scripts/pistes/colours.json`, each with its official source, made by `scripts/pistes/make-colours.py` from runs looked up on the official map, piece by piece. Never from a list by name alone:
  most differences found that way were another piece of the same name. Not for OSM nor Zenodo. A push that changes the file starts update-pistes.yml for the areas still to do (`colours-due.mjs`). A corrected colour changes the run's id: `moved.json` forwards the old address.
- **The resorts' own run lists** (21 French areas) are read again every Monday in winter (`update-pistes.yml`, second cron); areas whose list changed are rebuilt. A renamed run keeps its number: `was` in official.json holds its earlier names, so the OSM run
  is still found. `scripts/pistes/guard.mjs` puts the old data back when an area would lose more than 7 % and 3 km of runs or gain more than 15 % and 8 km, with a warning in the run's log.
  The neighbours are cut out along their OSM outlines, whose lines are joined into rings first (`lib/rings.mjs`): taken one by one they let half of Alta Badia into Arabba on 31 Dec 2026. `runs.OWN` names an outline that stays with its area where a neighbour's lies over it (Belvedere: Val di Fassa).
  No loss for the check: runs taken out on purpose (`not-pistes.json`) and runs a neighbouring area shows.
- **Logo** (owner, 31 Dec 2026): a run marker, the red disc on its pole, which is also a P; the gaps in the pole are the marks of a snow stake. It replaced a snowy peak that other snow sites have too. One drawing: `scripts/logo.mjs`
  (headers, posts; run it to write the icon files), copied by hand in `share-card.js` and `make-share-cards.py`. Always on its white tile; not on a red ground (looks like Pinterest) nor with the disc beside the pole (Patreon). A new icon needs a higher `?v=`.
- **Snapshots for later features** (28 Dec 2026, `record.mjs`): `rec` also keeps days 8-14 from the scenarios (`w2`), the morning's snow depth (`cm`) and the morning before (`prev`); not scored or shown yet.
- **Which runs are open** (owner, 26 Dec 2026): the line `#open-line` under the day table: the count where we have a reading, else a link to the resort's own page of open lifts, `official.open` in the area file
  (114 areas, read on 26 Dec 2026; a new area needs one), else `official.url`. Resorts move these pages: check them each autumn.
- **Plain words on the resort page (26 Dec 2026):** leads and chart captions use everyday words (expected, likely range, 8 cases in 10,
  score 0 to 1); the exact terms (median, 51 scenarios, bias, ETS, ERA5, EC46 …) go in the one closed « Details » line per section,
  written by `how(id, ...texts)` in `app.js`. Chances from the scenarios stop at « > 95 % ». Snowflakes in the day icons are white, rain blue.
- **"Where to ski tomorrow?"** (owner, 26 Dec 2026): section under the home map, baked by `scripts/ski-finder.mjs` (forecast half-way up the runs, snow, price), filtered by
  `assets/js/ski-finder.js`. Wishes are filters and each resort shows its reasons: never a score or a "best". Areas without a price are shown last under a price limit. Price ids that differ: `SAME`.
  Rebuilt smaller the same day (owner): three cards, start from a town (`TOWNS`) or the visitor's position (never stored or sent), straight-line km to the nearest village, 150 km by default;
  price and distance limits under "More filters". A card, the ranking and the home mosaic open a village page (the nearest to the start, else the first), never an area's list of villages, which has no forecast (27 Dec 2026). Wind words and lift warnings as in the bulletin (60 and 80 km/h). Its weather, the strip's icons and the run card are those of the ski hours, 9:00-17:00 (`ski` in `fc`): snow at night then sun is a sunny day. The wish chosen at the start is the first with three resorts within reach. Snow at the bottom of the runs is shown on every card and is a wish (10 cm), never a filter by default: the estimate leaves out snowmaking.
- **Old run addresses** (15 Dec 2026): when a run is joined to another or gets a new id, `scripts/pistes/build.mjs` notes it in
  `<domain>/pistes/data/moved.json` (`lib/moved.mjs`, matched on the OSM ways) and build-pages leaves a forwarding page there.
  `runsApp.short` is optional (five areas have none; its absence used to empty their runs pages).
- Visit counts: GoatCounter (`alps-snow.goatcounter.com`), tag added to every page by `stats()` in build-pages.
- **Per-village report and stations:** a village may have its own `report` (one Lumiplan bulletin per resort, e.g.
  3 Vallées), `nivo`, `auto`, `stations`; `scripts/update-resort.mjs` then writes `data/<dataDir>resort.json` per
  village (env `SITE_ID`, `RESORT_OUT`; `LUMIPLAN_STATION` overrides the station for a test). The Lumiplan parser drops
  points whose last snowfall is over 150 days old (last season's bulletin left online) and empty placeholder points;
  with nothing left it keeps the old file. `runs.OFFICIAL: null` = no Lumiplan interactive map: OpenStreetMap alone.
  `AREAS=id1,id2 node scripts/check-areas.mjs` checks only those areas.
  Optional `verify` station: scored by `update-verification.mjs` instead of `auto` (Axamer Lizum: Patscherkofel, as
  Hungerburg's archive starts 1 Dec 2026). The script needs ≥ 2000 cold-season hours (exit 2, no archive) and every model
  answering (exit 3, Open-Meteo quota); Meteotrentino and Arpa Piemonte stations have no open archive.
- **Snow ranking** (`/enneigement/`, 17 Dec 2026): `scripts/snow-ranking.mjs` (page, five languages, rebuilt with every publication) +
  `assets/js/snow-ranking.js`: ski areas by snow on the ground half-way up their runs, from `snowprofile.json` and `runs.json`. A wrong profile lands at the top: near a border, `snowStations` must include the neighbour country's stations
  (Ischgl used only Galzig, 20 km away in the Arlberg: 199 cm, with the Samnaun station 7 km away 78 cm). Providers can be mixed in one area. French stations may come from any département (`MF_DEPT` in obs.js) and a 07 UTC reading
  stands in for a missing 06 UTC one: before 17 Dec 2026 both were dropped without a word (La Thuile ran on none). Every area was checked that day.
  Tyrol has its own provider `tirol` (Land Tirol `ogd.geojson`, CC BY 4.0, fixed credit wording in `credits`): present values only, so the depths of past mornings
  build up in obs.json. Test a change by hiding a station from the model (76 tests in Tyrol: typical error 11 cm, 17 cm before these stations).
- **Snow forecast for the Alps** (`/previsions-neige/`, 30 Dec 2026, owner): `scripts/forecast-page.mjs` writes the page and its text from the figures at every publication (five languages; headline, situation, by day 3, what comes next: rules, no AI),
  with our own blend for the snow (`snowRows()`), never cm after day 6. "A typical ski area" is the median of its region, half-way up the runs. Weather maps: `scripts/make-weather-maps.py` (ECMWF open data, CC BY 4.0; pressure, 1500 m temperature,
  rain or snow dots; jet stream) → `snowmap/wx/` (branch live), twice a day by `snow-map.yml`; without maps younger than 40 h the page is built without them. Outlines: `assets/data/weather-map-base.json` (`--base`). Skipass was the model for the structure only.
  **Each language is written, not translated** (owner, 30 Dec 2026, about "dans un domaine typique"): French, German, Italian and Dutch get their own sentence in their own order, with the words their forecasters use (l’anticyclone des Açores, Stau, quota neve,
  een etmaal), never the English one turned over. Holds for every new text on the site. After a change to this page read its sentences for every kind of weather (north, south, even, none), not only for today's.
- **Accuracy test** (`/precision/`, 20 Dec 2026): `scripts/accuracy.mjs` leaves each station out of the snow model's correction in turn
  (from `check` in snowprofile.json: id, z, measured, modelled before correction, distance weight, time) and compares with its reading;
  `accuracy-page.mjs` builds the page with every publication; `snow-map.yml` appends one line a day to `snowmap/accuracy.json` (live branch).
  Partial test: k and dT are still fitted with all stations (said on the page). Local test: `ACC_MIN_TESTS=5`.
- **Snowfall forecast test** (23 Dec 2026, `scripts/forecast/`): every change to the forecast is judged on fresh snow measured **by hand** (`fresh-snow.mjs`:
  Météo-France HNEIGEF, SLF study plots, GeoSphere shneu_manu, DWD NSH_TAG; 130 stations in `stations.json`), never on rises of the snow depth.
  `update-bulletin.mjs` keeps the last forecast issued before 06 UTC (`rec` in snowprofile.json: ours, raw ECMWF, the plain mean and the old corrected blend, 7 days, 06-06 UTC); `snow-map.yml` files it
  every morning in `snowmap/forecasts/YYYY-MM.json` (never rewritten) and scores all of them again in `scores.json` (`record.mjs save | grade`, branch live).
  Past winters: `backtest.mjs` replays the page's own blend on archived runs.
  **The temperature correction does not touch the snowfall** (23 Dec 2026): `derivedAt` in data.js gives `t` (corrected, shown) and `ts` (the model's own: rain or snow,
  snow line, density). Corrected, the snowfall was 0.3-0.4 cm a day worse on snow days at day 1 in both winters. The record keeps the old way as `tc`.
  **No height correction of the precipitation: tested and rejected** (23 Dec 2026). Village forecasts of the past winters moved to 73 hand-measured stations, 38 of them
  300-1000 m above their village: snowfall there is already about 10-15 % too high (median), as in the villages. +17 % per km made the error worse in both winters and both
  halves of the villages. A flat cut lowers the mean error a little but misses more days of 10 cm. Untested above about 1000 m over the village (one station).
  **Ranges** (23 Dec 2026): `assets/js/snow-range.js`, 10-90 % of the hand-measured snow for each amount forecast (table from `scripts/forecast/ranges.py`; "8 times in 10"),
  to day 5, shown in the map's day read-out, the 24 / 48 h figures and the run's 3-day card; totals of several days (tables 'near' and 'mid', to day 7) in the
  bulletin and the "Next snowfall" box (`eventKind`). Relearn them when the blend changes; `scores.json` `held` tells how often
  they hold on the published forecasts. "Day 1" in the back-tests is a forecast one day old (tomorrow, d = 1 on the page); in `record.mjs` lead 1 is the first 24 h (d = 0).
- **Sharing and reach** (20 Dec 2026): per-area preview picture `assets/img/share/<domain>.jpg` (`python scripts/make-share-cards.py [ids]`,
  rerun for new areas) used as og:image; share button `assets/js/share.js`; RSS `/<lang>/analyses/feed.xml`; IndexNow after each publication
  (`scripts/indexnow.mjs`, public key file in the root: keep it); snow widget `/widget/?r=<village>&l=<lang>` (`scripts/widget.mjs`,
  `assets/js/widget.js`, no visit counter). Contact address contact@pistemeter.com is forwarded by Cloudflare Email Routing.
- **Adding a ski area:** write `assets/js/areas/<id>.js` (copy an existing one), add the id to `areas/index.js`,
  `mkdir <id>/data <id>/pistes/data`, run `node scripts/check-areas.mjs` (must show 0 errors), add the area's
  texts to de / it / nl.json, build. The first Actions runs fill its data (slow: S2 archive, runs pipeline). It then
  appears on the home map, in the header menu "Stations" and in the sitemap by itself.
- **Home page** (`/`, `/en/`, …): `home()` in build-pages + `assets/js/home.js` / `home.css`: a static relief image of
  the Alps (`assets/img/alps-relief.jpg`, rendered once by `scripts/make-alps-relief.py` from AWS Terrain Tiles, which
  have no CORS) with Natural Earth borders and lakes (`assets/data/alps-geo.json`), a dot per domain opening a card,
  a resort search box and the same list as plain links.
  **Articles as a mosaic** (24 Dec 2026, owner; `readsMosaic()` in build-pages): the snow ranking pinned large with the day's top five (owner, 25 Dec 2026), then the eight newest; titles under
  the pictures. After adding an article photo run `python scripts/make-thumbs.py` (else the full-size photo is used).
  **Order of the resorts** (owner, 16 Dec 2026: an international site, no favourites first): header menu, home search and home list all use
  `resortsByCountry()` in build-pages: countries, then resorts, A-Z in the page's language, countries closed; resorts seen lately on top. Search:
  `assets/js/resort-search.js` (name, town, area, region, country; larger areas first). Areas named after a brand need their towns in
  `assets/js/areas/towns.js` (Verbier for 4 Vallées, Kitzbühel for KitzSki): add an entry with every new area. Map labels keep Les Sybelles first. Cards: one button per village page (snow, weather and runs are one page). The runs map shows the area's `places` labels like the weather map.
  **Snow on the ground layer** (9 Dec 2026): `update-bulletin.mjs` writes each village's flat-ground depth per 100 m
  band (`data/<dataDir>snowprofile.json`, hourly); `scripts/make-snow-map.py` (own workflow `snow-map.yml`, started by every heartbeat, makes the map once a day
  from 06:00 Paris, `--force` to redo) takes the median profile, spreads each village's departure from it with a 30 km
  Gaussian, applies it on the zoom-9 terrarium grid (≈ 215 m, twice the relief image) and writes `snowmap/snow-map.png` (palette,
  classes 1/10/30/60/100/150/250 cm, blank > 65 km from a village) + `snow-map.json`. home.js shows it under the lakes
  with a legend top left (checkbox, method note); hidden when older than 4 days.
- **Home map, avalanche and radar** (1 Jan 2027): the level's number is written on the regions (`ava-num`), the dots are small and without names there; the radar has a pause button and stands still for readers who asked for less motion.
- **Top of the home page** (owner, 1 Jan 2027, from a mockup): the week's headline and first sentence (`weekHead()` in forecast-page.mjs, the same rules as `/previsions-neige/`: a change there shows in both), then "My resorts" (`#favs`, home.js: tomorrow at the top of each starred
  village: fresh snow with its range, gusts, open runs; three, the rest on demand; an invitation without a star, never resorts chosen by us), then the map. It opens on the new snow of three days when the snowiest region gets 25 cm or more (`DATA.big`), else on the snow depth.
  The three records of the day stand under the map (`records()`). The finder always answers: `nothing()` in ski-finder.js says why no resort fits, then offers a day that fits or the nearest farther away, and the same day without the wish that fails. Cards name the village page they open and count the runs by colour.
- `templates/meteo.html`, `templates/pistes.html` → `scripts/build-pages.mjs` writes one static page per
  village / domain × mode × language: `/<village>/` (weather, FR), `/<domain>/pistes/` (runs, FR),
  `/<domain>/pistes/<run-id>/` (one page per named run, `<html data-run>`; old `#/piste/<id>` links forward there),
  `/<domain>/` (villages of a multi-village domain), `/en/…`, plus the landing pages, `sitemap.xml`, `robots.txt`,
  `manifest.webmanifest`. `<html data-area data-domain data-village data-villages>` tell `site.js` where it is. Each page has its own title, description, canonical,
  hreflang (incl. x-default), Open Graph, JSON-LD and a pre-rendered summary (removed by the app on start) for
  search engines. **Never edit the generated `index.html` files: edit the templates and rerun the build.**
- One header for every page (`header()` in build-pages, styles in `assets/css/site.css`): area, one menu (Today, Forecast, Runs, Season, Webcams, Archive),
  the languages as plain links. On runs pages the menu links to the village page last visited (`data-weather`).
- One map for both modes: `assets/js/basemap.js` (IGN relief decoded in the browser, hillshade, LiDAR, 3D, IGN lifts,
  buildings loaded only from zoom 12.5 and never on mini maps, the runs from `<area>/pistes/data/pistes.geojson`,
  hover halo, click). `assets/js/map.js` adds the snow layers (a run click opens its page); `assets/pistes/js/map.js`
  adds routes, marks and "locate me".
- **A point on the map follows the profile** (owner, 1 Jan 2027): `assets/pistes/js/run-line.js` finds the line of the profile again from `graph.json` (start, end, length, altitudes of the junctions), since a run on the map can have branches. Found for
  12 812 of 12 864 runs; the others, drawn with gaps in OSM, get no point rather than one on the wrong branch. `api.point()` in basemap.js; on village pages the event `run-spot` and `reveal()` in one.js bring the map into view once per run. Works for route profiles too.
- **The map does not wait for its terrain** (1 Jan 2027): runs, lifts and routes are drawn on `style.load`; on `load` they waited for every terrain tile and the planner's map stayed empty while IGN refused requests (429). IGN tile refused or slower than 8 s: Mapterhorn's instead. Test: answer 429 to `data.geopf.fr/wms-r` or never.
- **Major mountains** (owner, 17 Dec 2026): the 17 peaks of `assets/js/major-peaks.js` (same list as the ski atlas; do not add any) are named on
  every map whose view they fall in. Resort maps: `labelMajorPeaks` in basemap.js, never hidden, a colliding summit or lift-station label goes instead.
  Home map: `nameSummits` in home.js places them after Les Sybelles and before the other resorts. No names on mini maps.
- `assets/js/` weather app; `assets/pistes/` runs app; `assets/js/site.js` reads area / mode / language from
  `<html lang data-area data-mode>` and gives the data folder (`dataUrl()`). Switching language follows the
  hreflang link (one URL per language).
- Data: `<domain>/data/` (weather, written by `scripts/*`; per-village `climate.json` / `bulletin.json` in
  `data/<dataDir>`), `<domain>/pistes/data/` (runs, `scripts/pistes/*`; `<domain>/pistes/cache/` is gitignored, cached
  in Actions). Scripts read and write relative to the working directory and take the domain from it: run weather
  scripts from `<domain>/` (env `SITE_ID=<village>` for per-village ones), runs scripts from `<domain>/pistes/`.
  `scripts/lib/` is CommonJS (its own package.json): the root package.json is `"type": "module"`.
- **What is not on main** (17 Dec 2026; the repository grew 0.2-0.3 GB a day, GitHub recommends 10 GB at most):
  1. Built pages (`index.html`, `menu/`, `sitemap*.xml`): gitignored. `publish.yml` builds and publishes them on every push to main and when a
     data workflow starts it (a bot's push alone starts nothing: `gh workflow run publish.yml`). A few minutes after a push the pages are online too.
     It publishes nothing if fewer than 40 000 pages are built or the site is over 950 MB (Pages limit 1 GB): the last site stays online.
  2. Fast-changing data (`snowprofile`, `avalanche`, `obs`, `resort`, `open`, `history`, `bulletin`, `s2.json`, `s2-rgb.jpg`, `s2-snow.png`,
     `snowmap/`) and Instagram media (`social/**/*.mp4`, `*.jpg`): on the branch `live`, always ONE commit without history. Get them with
     `bash scripts/live.sh load`, save with `bash scripts/live.sh save "message" [area folders, snowmap, social]`. Never merge `live` into main, never
     commit these files with `git add -f`. A new kind of fast-changing file goes into `scripts/live.sh` and `.gitignore`.
- Workflows: `heartbeat.yml` (hourly) → `update-data.yml` (4 parallel parts of every 4th domain, each saving its own
  folders, then one `pages` job that starts `publish.yml`) + `snow-map.yml` + `backfill.yml` (climate / verification / snowcal for the few domains
  whose file is oldest, picked by `scripts/backfill-pick.mjs`, attempts in `backfill-state.json`); `update-pistes.yml` monthly, in 8 parallel parts with its own queue (since 31 Dec 2026: in one job it would have passed its 3 hours and saved nothing, and it held up the hourly data). Each loops over the domains
  (list from `ALL_DOMAINS` in config.js) in one job, then rebuilds the pages. `social.yml` (Thu 16:13 UTC, started by the heartbeat): weekly
  "Snow radar" carousel (four 10 s videos 1080×1350: Alps, France, CH + DE, AT + IT; Chromium frames + ffmpeg; a 1080×1920 reel is the fallback) + FR/EN caption (`scripts/social/snow-radar.mjs` → `social/`), posted to Instagram @pistemeter by
  `scripts/social/post-instagram.mjs` with the repo secret `IG_TOKEN` (owner pastes it; never print it).
  **A new blog post posts itself to Instagram** (same workflow, on push of a new `content/analyses/*/en.md`): one reel, made by
  `blog-reel.mjs --slug`. So push a post only once it is final (its pages are built by `publish.yml`); `[no instagram]` in the commit message skips it.
  `"social": "<CSS selector>"` in photo.json picks what the reel shows instead of the first chart.
- **Instagram, one post a day** (17 Dec 2026, owner's plan): Mon a run measured, Tue guess the colour, Wed duel, Thu snow radar, Fri where is the sun,
  Sat one mountain, Sun what really fell. `scripts/social/series.mjs` (+ `lib.mjs` look and data, `terrain.js` 3D relief and cast shadows from Mapterhorn),
  `snow-check.mjs` (Thursday's forecast kept in `social/snow-forecast.json`, Sunday's readings), `week.mjs` (prepare / reply / today / posted).
  Sunday 6 UTC `social-week.yml` makes the week in `social/week/` and opens a GitHub issue; the owner answers `ok`, `ok except tue`, `new tue`
  (`social-approve.yml`, only the owner's comments count); `social-daily.yml` posts at 16:13 UTC, again at 18:13 if the first run failed. **Approval** (owner, 21 Dec 2026: "automate the ok"): with `AUTO_OK: '1'` (env at the top of
  social-daily / social-week / social-event.yml; '1' since 21 Dec 2026, owner's yes in chat) a post nobody answered goes out on its own (week: from Monday 12:00 UTC;
  event posts: two hours after they are made) if it passes `scripts/social/checks.mjs` (caption in EN — FR — DE, ≤ 2200 characters, ≤ 5 hashtags, no
  undefined / NaN, snow 0–600 cm, media present at 1080 px and 3–90 s, not posted before); a post that fails waits for an explicit ok and the issue says why.
  `no tue` / `skip tue` / `new tue` always win. With '0' nothing goes out without an ok, except the radar and Sunday's check (live figures). Media go through `live.sh save`, then publish.yml (about half an hour until online). All are started by heartbeat.yml: GitHub's own cron ran hours late. Posted: `social/history.json` (nothing repeats).
  Runs named with their colour, and "every run", only from areas matched to the resort's map (`checkedAreas()`). Test: `try.mjs <kind> <out> [seed] [date] [area]`, `STILLS=0,5`.
  Les Sybelles only where a post needs it (owner, 20 and 21 Dec 2026: "only if absolutely needed"): no boost, no extra line, treated like any other area. Reach (owner, 20 Dec 2026): first caption line names the ski areas shown; 3–5 specific hashtags (areas, #skialpes, #enneigement), no generic ones; picture carousels carry alt text (`alt` in the post .json); trial reels with IG_TRIAL=1: on in social-daily.yml for the Mon/Wed/Fri videos since 20 Dec 2026 (owner); off for the radar and blog reels. Captions in EN, FR and DE (Swiss spelling, numbers de-CH; owner, 18 Dec 2026); pictures stay EN + FR. Each post shows its scientific level by one quiet line on how it was measured (`.foot b`), never by a claim or a comparison with other sites (owner, 17 Dec 2026).
  **Reels open on the answer** (owner, 21 Dec 2026): the first second shows the final frame (the run's numbers, the sunniest moment, the blog's chart, the
  radar's finished chart), then the animation plays (`hook` in `L.film`). Wednesday's duel is a quiz and keeps its question first.
  **Snowfall events** (owner, 21 Dec 2026): `social-event.yml` (heartbeat 6:13 / 9:13 UTC) runs `snow-event.mjs check`: from every area's `fc` in snowprofile.json
  at its top lift, ≥ 60 cm in 48 h somewhere, or the season's first snow of ≥ 10 cm at 40 % of areas (thresholds from four archived winters, in the script),
  at most one every 4 days. It makes two pictures (`social/event/<date>/`, `social/event/event.json`) and opens an issue; the owner's `ok` there posts it
  (`social-event-approve.yml`), `no` drops it; too late after one day. Test: `node scripts/social/snow-event.mjs check --force` (do not commit its output).
  After four weeks (mid-January 2027) compare shares, saves and comments and drop the two weakest series.

## Working rules

1. `git pull --rebase` before starting and before every push (a bot commits slow data); then `bash scripts/live.sh load` for the fast-changing data.
2. After changing `assets/`, `templates/` or `vendor/`: `ONLY=<area> node scripts/build-pages.mjs` to look at it locally; do not commit pages (the version stamp is a hash
   of those folders; no bump script).
3. `node --check` the changed JS.
4. Render tests (offline fixtures for the forecasts in the weather test):
   `cd tests/meteo && NODE_PATH=$(npm root -g) node run.mjs ../.. <out>` (env `LANG_EN=1`, `TEXT=1`) and
   `NODE_PATH=$(npm root -g) node tests/pistes/run.mjs . <out>`; env `AREA=<village>` (weather) or `AREA=<domain>` (runs). "ERRORS:" may only show 404s of baked files not yet
   produced (bulletin.json, seasonal-c3s.json); "MISSES:" empty.
   A page loads its own area file only (`ALL_DOMAINS` holds every area in Node, one in the browser); check with `BLOCK=all` (the other
   areas' files answer 503) or `BLOCK_ONCE=<domain>` (its own fails once): the page must render, "AREA FILES:" counts the requests.
5. Commit, `git pull --rebase && git push`, check the live pages for console errors.
6. Text: `L('fr', 'en', ...args)` with constant strings and `{0}` placeholders (config texts: `{ fr, en }` objects). A translation
   takes the English string's placeholders, so French-only fragments ("des Sybelles") go in their own argument. After
   adding or changing a string, add it to de / it / nl.json and run `node scripts/i18n-catalogue.mjs --check` (must pass:
   every string, same placeholders and HTML tags as English). Without an entry a page shows the English text.
   The AI bulletin is written in FR / EN only; DE / IT / NL pages phrase the rule-based bulletin in the browser.
7. Long jobs (`s2_snow_archive.py`, `calibrate-snowpack.mjs`): run detached (PowerShell `Start-Process`), logs in `.work/`.
