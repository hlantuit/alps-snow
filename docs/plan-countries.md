# Plan: Switzerland, Austria, Italy, Germany (9 Dec 2026)

Owner's decisions (9 Dec 2026): each country gets its own open data layer (local stations, avalanche bulletin,
national relief) before its resorts go online. Order: Switzerland (top 20), Austria (top 20), Italy (top 20),
Germany (top 5). France: 20 more areas by size now; the rest of the skipass list later.

## France-only dependencies (audit, 9 Dec 2026)

| Kind | Where | How bound |
|---|---|---|
| Météo-France hourly obs (data.gouv tabular) | area `MF`; config.js:42,95; data.js:296-331 (fetchObs, fetchSnowObs); common.mjs:35-54 (fetchStationHourly) → update-climate, update-verification | hard-coded columns NUM_POSTE, T, RR1, NEIGETOT, HNEIGEF… |
| Météo-France daily QUOT (calibration) | calibrate-snowpack.mjs:23-40,181 | département from station id |
| Avalanche level | copied from the Lumiplan report (resort-lumiplan.mjs:47, resort-le-corbier.mjs); app.js:180-196, build-pages.mjs:83, templates/meteo.html:57; check-areas:57 (`avaMassif`) | texts name BERA / Météo-France |
| IGN relief in the browser | basemap.js:7-152 (WMS float32 TIFF, dedupe/blur, `igndem://`), LiDAR shade WMTS; map.js:16 reuses getDem | hard-coded |
| IGN BD TOPO lifts and buildings | update-vectors.mjs:13-27 → data/lifts.geojson, buildings.geojson (basemap.js:193,202) | hard-coded; pistes part already OSM |
| IGN LiDAR / RGE ALTI in the runs pipeline | pistes/lib/geo.mjs:57-112; build.mjs:108-109,500 | hard-coded layer names |
| Runs conventions | pistes/config.mjs:21 COLOUR (green = French), :13-18 FAMOUS; build.mjs:10,326 local frame and sun at 6.25 E 45.24 N; build.mjs:252 difficulty calibrated on Sybelles; meltout.mjs:13-38 tile 31TGL, UTM 31 | hard-coded |
| Lumiplan | report.source, runs.OFFICIAL (per area, degrades when absent); texts in pistes/js/app.js:30,192,429, `credits`, `runsApp.lead` | texts unconditional |
| Page texts / SEO | build-pages.mjs:51,65 ("LiDAR de l'IGN"), :105 addressCountry 'FR', :160-162 attribution; meteo.html:224-225; app.js:193-665 and i18n.js "Météo-France" strings | hard-coded |
| Generic already | S2 snow cover, seasonal C3S, AI bulletin prompt, Open-Meteo models, Europe/Paris time zone (same offsets in CH/AT/IT/DE) | — |

## Abstraction

- `DOMAIN.country` ('FR' default, 'CH', 'AT', 'IT', 'DE').
- Providers chosen per station / area, defaulting by country:
  - **obs**: station `src` ('mf', 'slf', 'meteoswiss', 'geosphere', 'tirol', 'dwd', 'bz', Italian regions). Node contract
    `hourly(id, since) → {hourKey: [T, RR1, HS, HN]}`, `daily06(ids, winters)`; browser `{time,t,rr,hs,hn,ff,fxi,dd}`.
    Sources without CORS are baked hourly into `data/obs.json`.
  - **avalanche**: `scripts/update-avalanche.mjs` → `data/avalanche.json` `{level, levelHigh, bound, validFrom, source, url}`;
    village `ava: { region, fr, en, url }` (EAWS micro-region). SLF (CH), EUREGIO avalanche.report (Tirol, South Tyrol,
    Trentino), other Länder, AINEVA (IT), LWD Bayern (DE). France keeps the Lumiplan relay as fallback.
  - **relief (browser)**: `getDem(z,x,y)` backends `ign` (now) and `terrarium` (Mapterhorn); shade layer per country
    (swisstopo relief shading, basemap.at, …) or none.
  - **relief (runs pipeline)**: DEM layer objects in geo.mjs: IGN_LIDAR, IGN_RGEALTI, SWISSALTI3D (STAC COGs, LV95),
    MAPTERHORN (z16-17 terrarium, WebP decode in Node).
  - **vectors**: BD TOPO in France; OSM aerialway / building elsewhere (first step: basemap reads the runs pipeline's
    OSM lifts.geojson).
  - **runs conventions**: COLOUR per country (no green in CH/AT/DE), sun and local frame at the bbox centre, meltout
    UTM zone from the point.
  - **texts and credits**: from the active providers (`credit: {fr, en}`), source names as `{n}` placeholders.

## Steps (one commit each, France unchanged)

1. `country` default 'FR'; JSON-LD addressCountry.
2. Generic bugs: sun and local frame at the bbox centre; meltout UTM zone and tile from the point.
3. Obs provider layer with `mf` only (browser and Node); render tests.
4. `daily06` for MF out of calibrate-snowpack.
5. DEM layer objects in geo.mjs; DEM backends in basemap.js (`ign` default).
6. `terrarium` backend; configurable shade layer.
7. Provider-driven texts and credits; i18n.
8. `avalanche.json` with a French provider; app reads it with fallback.
9. OSM vectors outside France.
10. COLOUR per country; Lumiplan texts only with OFFICIAL.
11. Switzerland providers; first Swiss area; then the Swiss top 20.
12. Austria, Germany, Italy.
13. Baked obs step in the workflow; CLAUDE.md "Adding a ski area".

## Risks

CORS and terms (bake when needed; Actions time: the update loop already runs 21+ domains, split it); few foreign
manual HN sites (IMIS: HS only); calibration needs several winters of daily HS; Mapterhorn resolution varies by region
(slope statistics not comparable across countries); swissALTI3D LV95 reprojection; difficulty calibration and colour
norms are French; EAWS region ids change between seasons; border domains (French side only today); DE/IT texts.

## Switzerland: sources checked 8 Dec 2026 (no key anywhere)

- **MeteoSwiss SwissMetNet** (CC BY, "Source: MeteoSwiss", CORS *): stations
  `https://data.geo.admin.ch/ch.meteoschweiz.ogd-smn/ogd-smn_meta_stations.csv` (; separated, latin-1); data
  `https://data.geo.admin.ch/ch.meteoschweiz.ogd-smn/{abbr}/ogd-smn_{ABBR}_{t|h|d}_{now|recent|historical_YYYY-YYYY}.csv`.
  10-min `tre200s0` T, `htoauts0` HS (~75 stations), `rre150z0` RR, `fu3010z0/z1` wind/gust, `dkl010z0` dir; hourly
  `tre200h0`, `htoauths`, `rre150h0`. No HN. Mountain stations: GOR, ATT, CMA, COV, TIT, EGH, WFJ, MVE, DIA, GUE, ARO, VAB.
- **MeteoSwiss manual (ogd-nime)**, daily 06 UTC: `hns000d0` HN, `hto000d0` HS (SAF, LEH, LEN, GSG, GWA, MUE, FLI, SED, PON, FIT…);
  may lag a few days.
- **SLF IMIS** (CC BY 4.0, credit "WSL Institute for Snow and Avalanche Research SLF" linked to slf.ch): API
  `https://measurement-api.slf.ch/public/api/imis/stations`, `/imis/station/{code}/measurements?period_in_days=1|3|7`
  (30 min HS, TA, wind), `/imis/daily-snow?period_in_days=7` (HS, modelled HN_1D); **no CORS: bake in Actions**. History
  `https://measurement-data.slf.ch/imis/data/by_station/{CODE}.csv` (ZER2 since 1998). Near resorts: ZER2, ATT2, CMA2,
  DAV2/3, BEV2, SAA4/5, OTT2, ROT3, FIR2, GOS3, TIT2, ILI2, EGH2.
- **Avalanche (SLF, CC BY 4.0, CORS *)**: `https://aws.slf.ch/api/bulletin/caaml/{de|fr|it|en}/json` (CAAML, one
  bulletin per region set, `dangerRatings[].mainValue`, valid 16 UTC→16 UTC); regions
  `https://aws.slf.ch/api/warningregion/warnregionDefinition/current/geojson`; resort → region
  `https://aws.slf.ch/api/warningregion/sector/findByLocWGS84?lat=..&lon=..&date=YYYY-MM-DD` (date required).
- **Relief**: swisstopo hillshade WMTS (CORS *, z ≤ 18)
  `https://wmts.geo.admin.ch/1.0.0/ch.swisstopo.swissalti3d-reliefschattierung/default/current/3857/{z}/{x}/{y}.png`;
  Mapterhorn terrarium to z17 over Zermatt; swissALTI3D 0.5 / 2 m COGs (STAC `ch.swisstopo.swissalti3d`, LV95) for Actions.
- **Lifts**: swissTLM3D aerialways and BAV cableways via api3 identify (GeoJSON, CORS *); OpenSkiMap
  (`https://tiles.openskimap.org/geojson/{ski_areas,lifts,runs}.geojson`, ODbL, daily, CORS *) — also a way around
  Overpass (overpass-api.de reported this IP banned on 8 Dec 2026 after the runs downloads); Geofabrik PBF in Actions.
- **Resort reports**: no open feed. MySwitzerland snow report is HTML (terms unclear); infosnow.ch (APG|SGA) is
  commercial. → Swiss pages: no resort report box unless a resort publishes one openly.
- **Webcams**: Roundshot `https://{resort}.roundshot.com/{cam}/structure.json` (CORS *, time-stamped images; some
  dead since 2014: check dates). No published terms: thumbnail + link to the resort's viewer.
- **Top 20 by OpenSkiMap mapped km** (cross-border include the foreign side): Portes du Soleil (CH side), Zermatt,
  4 Vallées, Silvretta Arena Samnaun, Arosa Lenzerheide, Laax, Obersaxen, Aletsch Arena, Grindelwald–Wengen,
  Adelboden–Lenk, Champéry (PdS), Davos Parsenn, Crans-Montana, Grimentz–Zinal, St. Moritz Corviglia, Villars–Gryon–
  Les Diablerets, Flumserberg, Gstaad, St-Luc–Chandolin, Meiringen–Hasliberg; then Saas-Fee, Andermatt–Sedrun,
  Engelberg, Corvatsch.

## Austria: sources checked 9 Dec 2026 (no key anywhere)

- **GeoSphere Austria** (CC BY 4.0, CORS *, 5 req/s and 240 req/h): station metadata
  `https://dataset.api.hub.geosphere.at/v1/station/historical/klima-v2-1h/metadata`; data
  `…/v1/station/historical/klima-v2-1h?parameters=tl,rr,sh,ff,ffx,dd&station_ids=ID&start=…&end=…&output_format=csv`
  (time = end of the hour, ~1 h lag; `sh` snow depth cm on ~100 stations; `klima-v2-1d` adds manual `sh_manu`,
  `shneu_manu`). Use klima-v2 ids (the TAWES ids are refused). Provider `geosphere` in `assets/js/obs.js`. Choose
  stations by recent data, not by metadata: many mountain stations have T but no snow depth.
- **Avalanche (EAWS, via avalanche.report, CORS *)**: CAAMLv6
  `https://static.avalanche.report/eaws_bulletins/{YYYY-MM-DD}/{YYYY-MM-DD}-AT-0x.json` (AT-02 Kärnten, 05 Salzburg,
  06 Steiermark, 07 Tirol, 08 Vorarlberg; a day's file is valid 16 UTC the day before → 16 UTC). Micro-regions
  `https://regions.avalanches.org/micro-regions/AT-07_micro-regions.geojson.json`, names
  `https://regions.avalanches.org/micro-regions_names/de.json`. Provider `eaws` in `scripts/update-avalanche.mjs`.
- **Terrain**: BEV ALS DTM 1 m (CC BY 4.0), EPSG:3035 COGs in 50 km tiles
  `https://data.bev.gv.at/download/ALS/DTM/20250915/ALS_DTM_CRS3035RES50000mN{N}E{E}.tif`, read by HTTP range
  windows (`BEVALS` in `scripts/pistes/lib/geo.mjs`); swissALTI3D / Terrain Tiles fill the Swiss and Italian sides.
- **Relief shading**: basemap.at `https://maps.wien.gv.at/basemap/bmapgelaende/grau/google3857/{z}/{y}/{x}.jpeg`
  (CC BY 4.0, CORS *, z ≤ 17).
- **Resort reports**: no open feed; no Lumiplan maps → OpenStreetMap alone (`OFFICIAL: null`).
- **Top 20 by OpenSkiMap mapped km** (lift-linked, umbrella passes excluded): Ski Arlberg, Saalbach, SkiWelt,
  KitzSki, Serfaus-Fiss-Ladis, Ischgl–Samnaun, Schladming 4-Berge, Zillertal Arena, Mayrhofen, Sölden, Silvretta
  Montafon, Damüls-Mellau, Obertauern, Snow Space Salzburg, Hochkönig, Hochzillertal, Nassfeld, Ski Gastein, Bad
  Kleinkirchheim, Ski Juwel. Kleinwalsertal–Oberstdorf goes with Germany. Areas made by `.work/at/austria20.mjs`.

## Italy and Liechtenstein: sources checked 9 Dec 2026 (no key anywhere)

- Stations (`assets/js/obs.js`): `bz` Province of Bolzano weather service (CC0, CORS, years of 5/10-min series per sensor,
  read live; times labelled CET / CEST); `tn` Meteotrentino (CC BY 4.0, last ~36 h XML), `arpav` ARPAV (CC BY 4.0, last
  ~2.5 days, local times without offset; undocumented endpoint), `arpap` Arpa Piemonte API realtime (CC BY 4.0, no CORS,
  ~4 h behind), `arpal` ARPA Lombardia sensors on dati.lombardia.it (CC0, station id = 'T/P/HS/wind' sensor ids, often
  6-12 h behind): baked hourly by update-obs.mjs (a week kept across bakes). Aosta Valley: no open feed (CSRF-protected
  dataview, PDFs without licence): its areas use nearby Swiss stations (SLF / MeteoSwiss). Liechtenstein: SLF IMIS
  Malbun stations (MLB1, MLB2).
- Avalanches: EAWS files on avalanche.report for IT-21, IT-23, IT-25, IT-34 (AINEVA) and IT-32-BZ / IT-32-TN (file
  prefix has three parts); Liechtenstein = SLF sector CH-3311.
- Terrain for the runs (`geo.mjs`): South Tyrol DTM 2.5 m WCS (`BZDTM`, CC0), INGV TINITALY 10 m WCS (`TINITALY`,
  CC BY 4.0) elsewhere. Trentino LiDAR downloads were broken, Veneto has no raw-height service, Aosta 2 m is one 2.6 GB zip
  (Deflate64). Piemonte (5 m WCS) and Lombardia (5 m ImageServer) could replace TINITALY later. No national hillshade.
- Areas made by `.work/it/italy20.mjs` (station catalogue `.work/it/catalogue.mjs`).
