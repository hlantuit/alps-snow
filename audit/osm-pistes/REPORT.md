# OSM ski-run audit against the resorts' official sources (22 Dec 2026)

All 160 domains were checked against the resort's own run list, map or live status: 109 in full and 51 partly. No domain was
skipped. Each domain's reason for "partial" is in `official/<id>.json` (`why_not_full`). **No site data or book text
has been changed.** The fixes proposed at the end wait for the owner's go-ahead.

**Result: 70 wrong, 87 check, 3 OK** (Le Sauze, Le Grand-Bornand, Katschberg). The full ranked table, colour matrices,
km by colour and the run-by-run lists for the 20 worst resorts are in [REPORT-tables.md](REPORT-tables.md). Every run
of every domain is in `results/runs-<domain>.csv`, and the figures per domain are in `results/summary.csv`.

## What was compared

- **Ours:** `<domain>/pistes/data/runs.json`, runs without liaisons, which is what the site and the book add up. OSM tags of
  all 23,707 ways come from the OSM API (`osm-way-tags.json`, 22 Dec 2026).
- **Official:** one file per domain, `official/<id>.json`, written by 10 extraction agents from the resort's or operator's own
  sources (live status lists, Lumiplan / Digisnow / Intermaps / infosnow / itinemap feeds, PDF text layers, and raster
  maps read by eye). For the Dolomiti Superski areas they used Open Data Hub (CC0). The extraction was blind: no agent saw our
  runs, so the official lists are not shaped by what OSM holds. Uncertain readings carry `"conf": "low"`. The extraction brief is
  [EXTRACTION_BRIEF.md](EXTRACTION_BRIEF.md).
- **Matching** (`compare.py`): normalised name, then run number (only with the same colour and sector), then close
  spelling (≥ 0.86, or the same name plus "oben/unten/supérieure…"). 8,117 of our runs were matched to 10,209 official
  runs. A random sample of 30 matches by number or close spelling looked right.
- **Flags.** Thresholds are in `compare.py`; each test gives ok / check / wrong, and the worst one sets the flag:
  - km: our km ÷ official km, divided by the typical ratio of all resorts (0.548). Below 0.8 or above 1.25 is check;
    below 0.65 or above 1.5 is wrong. For the 13 resorts whose official km cover a different area, the km test can only say check.
  - Missing: the share of official pistes not found in our data. Over 10 % is check, over 30 % is wrong.
  - Extra: the share of our named runs not on the official source. Over 10 % is check, over 30 % is wrong.
  - Colour: the share of matched runs whose colour differs, or that are official ski routes counted as pistes. Over 5 % is check, over 15 % is wrong.
  - Not pistes: our km on ski routes or abandoned runs. Over 5 % is check, over 15 % is wrong.
  - A resort can only be OK if its names could be checked and its official source was read in full.
- **Limits.** For the 21 Lumiplan domains our pipeline already copies the colours from Lumiplan, so their colour
  agreement proves nothing (marked in the table). The other domains' colours are an independent test: 416
  differences in 6,318 matched runs (7 %). The run shares cannot be computed for 16 domains:
  - in 9 of them most OSM runs have no name (Grächen 96 %, Leysin 94 %, Kals-Matrei, Kreischberg, Meiringen-Hasliberg…);
  - in 7 more the official list gives numbers only (Saalbach, Sölden, Silvretta Montafon, Zillertal Arena, St. Johann…).

  These domains are at best "check".

## The four doubts that started the audit

- **La Peuf (Grand Massif, Samoëns) is a real, official run.** The official sources disagree on its colour:
  - the printed 2026-27 piste map (PDF) labels it in the map's blue (#0069b4; red labels are #ba1818);
  - the resort's interactive map feed (itinemap) gives it as red, 945 m long;
  - OSM has it as blue, 1,008 m.

  The book's "graded blue" agrees with the printed map. The book should say "drawn blue on the piste map", or the resort should be asked.
- **Wetterkreuz Couloir (Hochoetz) is not a piste.** Both OSM ways are `piste:grooming=backcountry` with refs 1 and 2. They
  match the official, unnamed "Skiroute 1" and "Skiroute 2" at Hochoetz. No run of that name exists on the official list (Ötztal
  Tourismus). The book's "steepest hundred metres in the book, 40.3°" is therefore on a ski route that OSM users named.
- **Forry (Grand Massif) is an abandoned run** (`abandoned=yes`, OSM way 1531523820), and it is not on the official list. We
  still count it as an 802 m red run.
- **4 Vallées, 112 vs 144 km.** Both figures are ours:
  - 112.3 km is the runs without liaisons (site, book);
  - 144.0 km is the same file with its 31.7 km of liaisons;
  - 145.9 km is the separate OSM count on /forfaits/.

  The resort's 410 km includes itineraries such as Tortin and the whole 4 Vallées. Across all domains, 892 km of OSM ways are
  classed as liaisons and left out of every total; 24–45 % of the total in Via Lattea, Davos, Saalbach and Gstaad.

## Systematic causes

1. **Ski routes counted as pistes (412 km, about 4 % of the 10,495 km we count; 331 km of it in Austria).** The pipeline drops only
   `piste:difficulty=freeride|extreme`. Two ways in:
   - ways tagged `piste:grooming=backcountry`, when no official source lists the run as a piste;
   - Austrian ways named "Skiroute - …" but tagged as ordinary red/black pistes.

   204 runs (263 km) match an official ski route. Worst: Ski Arlberg 63 km, KitzSki 30 km, Bad Kleinkirchheim 19 km, Damüls Mellau Faschina 16 km, Stubaier Gletscher 15 km, Heiligenblut 14 km, Kappl 12 km, Silvretta Montafon 12 km.
   **In France `backcountry` mostly marks official ungroomed black pistes** (Paradiski's Bellecôte, Rochu, Combe: 173 km
   in all), so the tag alone must not exclude a run.
2. **Abandoned or closed runs counted (51 km).** The worst are Gstaad 14.5 km and Villars 12 km. `abandoned=yes` and the like are not filtered out.
3. **Total km are about half the advertised figure everywhere** (median 0.55, the same in FR 0.53, CH 0.54, AT 0.58 and IT 0.60).
   Three causes:
   - we measure plan length along the run axis, each piece once;
   - liaisons are left out;
   - resorts count generously (skied distance, parallel lines, ski routes, snowparks).

   The ratio says little on its own. Only the resorts far from it were flagged, after checking whether the official figure covers the same area.
4. **Colour per country.** France agrees closely, but only by construction where Lumiplan sets the colours. Austria and Italy differ
   mostly between blue and red, in both directions:
   - AT: 115 runs blue in OSM but red officially, 74 the other way;
   - IT: 60 and 47.

   That points to individual OSM mapping, not to a systematic country shift. Our `COLOUR` mapping (OSM `novice` = blue outside
   France) is not the problem: no country shows a one-way bias. For the 23 resorts that publish km by colour, the
   blue/red/black shares agree within 15 points in 19. The exceptions are Wildkogel (73 % blue vs 47 %), Ski Juwel, Gerlitzen and Andermatt.
5. **Runs that are not pistes:**
   - race and training courses ("Rennstrecke", "Speedstrecke", "Stade", "FIS");
   - school and beginner zones;
   - snowparks;
   - roads tagged as pistes (Via Lattea: "Strada comunale di Sagna Longa" 5.9 km, "Strada militare del Colle dell'Assietta" 4.0 km).

   These make up most of the 1,952 named runs not on any official source.
6. **Official runs missing in OSM (2,505).** Mostly small green and beginner runs, links, and lower or upper sections OSM does not
   split. Some domains have large holes that look like OSM gaps or pipeline cuts:
   - Les 7 Laux 39 % missing (28 km vs 120 km advertised);
   - Obergurgl-Hochgurgl 46 % (official runs 21–36 all missing);
   - 3 Zinnen 63 %;
   - Évasion Mont-Blanc 34 %;
   - Via Lattea 66 % (official list in pieces, Montgenèvre included).

## Proposed fixes (not applied; owner's decision)

1. Pipeline, `scripts/pistes/build.mjs` / `config.mjs`:
   - drop ways tagged `abandoned=yes` / `disused=yes` / `piste:abandoned=yes` / `access=no`;
   - drop names matching "Skiroute"/"itinéraire"/"Rennstrecke";
   - outside France, drop `piste:grooming=backcountry` unless the run is on the official list.

   Expected effect: about −400 km, mostly in Austria.
2. Book:
   - La Peuf: "drawn blue on the printed map" (or ask Grand Massif);
   - Wetterkreuz Couloir: drop the steepest-run claim, or call it a ski route; the steepest real piste must be recomputed;
   - one definition of km throughout (112 vs 144).
3. OSM itself (later, if wanted): tag fixes we can justify without the resorts' maps:
   - Forry `abandoned`;
   - the Arlberg "Skiroute - …" ways → `piste:grooming=backcountry`;
   - roads tagged as pistes.

   Names and colours read only from a resort's map cannot be copied into OSM without the resort's permission. Open Data Hub
   (CC0) and on-site surveys are usable sources.
4. Re-run with refreshed Lumiplan caches (fetched 4–8 Dec) and with the Davos and Andermatt map feeds, which are still partial.

## Files

- `official/<id>.json`: official data per domain (160).
- `results/`: `summary.csv`, `results.json`, `runs-<id>.csv`.
- `REPORT-tables.md`: all tables.
- `compare.py`, `report.py`, `make-manifest.mjs`: how to re-run.
- `domains.json`, `osm-way-tags.json`: the inputs.
- `PLAN.md`: the sizing, with its first estimates now superseded.

How to re-run, from the repo root:
1. `node audit/osm-pistes/make-manifest.mjs`
2. `python audit/osm-pistes/compare.py audit/osm-pistes/osm-way-tags.json`
3. `python audit/osm-pistes/report.py`

## Applied (22 Dec 2026, owner's go-ahead; rule aligned with the ski-atlas book the same day)

`scripts/pistes/not-pistes.json` lists, per domain, the OSM ways the runs pipeline leaves out. It is made by `make-not-pistes.py` from the
audit, and `NOT_PISTES` in `config.mjs` / `build.mjs` drops them (counted as `notPistes` in quality.json). The rule is the book's
(`ski-atlas-book/scripts/osm_audit_filter.py`). A run goes when:
- its name says ski route ("Skiroute", "itinéraire"), even with a race word in it;
- or its name does not mark a race course (Rennstrecke, Weltcup, World Cup, DH, FIS always stay: the Streif) and all its ways are abandoned,
  or, outside France, tagged backcountry and not matched to an official piste;
- site only: its name starts with "Strada" / "Strasse" (a road) and no official source lists it.

A first version (also dropping race courses, snowparks and official ski routes tagged as pistes) was live for about an hour and is replaced.

Compared with the book, from the same pre-filter data: book 329 runs / 360.6 km, site 349 runs / 393.2 km. The book drops nothing the site keeps.
The difference is the road rule (Italy, 5 runs, 12.8 km: Via Lattea, La Thuile, Bardonecchia, San Martino) and four domains the book does not have
(Heiligenblut, Kappl, Lofer, Mythenregion: 15 runs, 20.3 km). Per country, book vs site: AT 276.3 / 293.2 (Heiligenblut, Kappl, Lofer),
CH 66.1 / 68.9 (Mythenregion), IT 13.4 / 26.2 (roads), FR 4.9 / 4.9.

Before / after km (live = rebuilt here and online; the rest change at the next "Update runs"):

| Country | domains changed | km before | km after | change |
|---|---|---|---|---|
| AT | 37 | 3,006.1 | 2,713.9 | -292.2 (-9.7 %) |
| CH | 16 | 1,950.1 | 1,881.2 | -68.9 (-3.5 %) |
| IT | 8 | 1,822.0 | 1,795.8 | -26.2 (-1.4 %) |
| FR | 3 | 3,677.4 | 3,672.5 | -4.9 (-0.1 %) |
| DE | 0 | 26.9 | 26.9 | +0.0 (+0.0 %) |
| LI | 0 | 12.5 | 12.5 | +0.0 (+0.0 %) |
| All | 64 | 10,494.9 | 10,102.8 | -392.1 (-3.7 %) |

| Domain | C | km before | km after | change | when |
|---|---|---|---|---|---|
| ski-arlberg | AT | 241.8 | 178.6 | -63.2 | live |
| kitzski | AT | 178.1 | 147.9 | -30.2 | live |
| via-lattea | IT | 146.8 | 129.5 | -17.3 | next runs update |
| damuels-mellau | AT | 77.4 | 61.5 | -15.9 | next runs update |
| gstaad | CH | 65.5 | 49.9 | -15.6 | next runs update |
| stubai | AT | 47.2 | 32.1 | -15.1 | next runs update |
| bad-kleinkirchheim | AT | 66.1 | 51.6 | -14.4 | next runs update |
| villars-diablerets | CH | 50.7 | 37.3 | -13.5 | next runs update |
| saalbach | AT | 126.7 | 115.0 | -11.7 | next runs update |
| silvretta-montafon | AT | 84.0 | 72.4 | -11.5 | next runs update |
| serfaus-fiss-ladis | AT | 115.5 | 105.1 | -10.4 | live |
| skiwelt | AT | 170.3 | 160.4 | -9.8 | next runs update |
| heiligenblut | AT | 32.1 | 22.5 | -9.6 | next runs update |
| gerlitzen | AT | 37.0 | 27.7 | -9.2 | next runs update |
| soelden | AT | 88.1 | 79.5 | -8.6 | live |
| hochkoenig | AT | 86.7 | 79.1 | -7.6 | next runs update |
| hochzillertal | AT | 43.3 | 36.2 | -7.1 | live |
| hochoetz-kuehtai | AT | 39.5 | 32.5 | -6.9 | next runs update |
| see-paznaun | AT | 32.1 | 25.4 | -6.7 | live |
| soerenberg | CH | 19.2 | 13.0 | -6.2 | next runs update |
| mayrhofen | AT | 94.5 | 88.4 | -6.0 | live |
| kappl | AT | 24.1 | 18.1 | -5.9 | next runs update |
| schmitten | AT | 43.1 | 37.5 | -5.6 | next runs update |
| hintertux | AT | 41.0 | 35.6 | -5.4 | next runs update |
| saint-luc-chandolin | CH | 51.8 | 46.6 | -5.2 | next runs update |
| obergurgl | AT | 27.7 | 22.6 | -5.1 | live |
| schladming | AT | 110.7 | 106.0 | -4.7 | next runs update |
| obersaxen | CH | 86.2 | 82.0 | -4.2 | next runs update |
| snow-space-salzburg | AT | 76.6 | 73.0 | -3.6 | next runs update |
| 4-vallees | CH | 112.3 | 108.8 | -3.5 | next runs update |
| grimentz-zinal | CH | 63.4 | 60.0 | -3.4 | next runs update |
| cortina | IT | 81.2 | 77.8 | -3.4 | next runs update |
| aletsch-arena | CH | 57.0 | 53.7 | -3.3 | next runs update |
| zillertal-arena | AT | 88.8 | 85.8 | -3.0 | next runs update |
| portes-du-soleil | FR | 209.1 | 206.1 | -3.0 | live |
| mythenregion | CH | 30.9 | 28.1 | -2.8 | next runs update |
| dachstein-west | AT | 34.6 | 32.1 | -2.5 | next runs update |
| saas-fee | CH | 42.2 | 39.9 | -2.3 | next runs update |
| flims-laax | CH | 114.0 | 111.7 | -2.3 | next runs update |
| lienz | AT | 19.1 | 17.2 | -1.9 | next runs update |
| axamer-lizum | AT | 37.5 | 35.6 | -1.9 | live |
| unterbaech-eischoll | CH | 49.0 | 47.2 | -1.8 | next runs update |
| la-thuile | IT | 63.5 | 61.9 | -1.6 | next runs update |
| adelboden-lenk | CH | 114.6 | 113.0 | -1.6 | next runs update |
| grossarl-dorfgastein | AT | 45.4 | 43.9 | -1.5 | next runs update |
| grand-massif | FR | 157.7 | 156.2 | -1.5 | live |
| lofer | AT | 20.7 | 19.3 | -1.4 | next runs update |
| hochzeiger | AT | 26.0 | 24.7 | -1.4 | next runs update |
| nassfeld | AT | 55.4 | 54.2 | -1.3 | next runs update |
| jungfrau | CH | 121.1 | 119.8 | -1.3 | next runs update |
| latemar | IT | 39.4 | 38.1 | -1.2 | next runs update |
| zermatt | CH | 98.0 | 96.8 | -1.2 | next runs update |
| cervinia | IT | 67.9 | 66.8 | -1.1 | next runs update |
