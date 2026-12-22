# OSM ski-run audit: sizing and plan (22 Dec 2026)

Audit our OpenStreetMap runs, as the site and the book count them, against each resort's own official map and figures.
Our total for a domain is the `len` of all non-liaison runs in `<domain>/pistes/data/runs.json`; that is the 112 km
the book gives for the 4 Vallées. **No site data or book text has been changed.**

## Size of the job

| | Domains |
|---|---|
| All domains | **160** (FR 45, AT 50, CH 33, IT 30, LI 1, DE 1) |
| Official run list already machine-read (Lumiplan, `sources/official.json`) | 21 (all FR) |
| No automatic check so far (`runs.OFFICIAL: null`) | 139 |

Sample of 14 resorts outside the Lumiplan set, each checked by hand (Grand Massif, PdS, Zermatt, 4 Vallées,
Davos, Laax, Arlberg, Sölden, Hochoetz-Kühtai, Saalbach, Val Gardena, Cervinia, Livigno, Garmisch):

- run list in text, with colour: 7 of 14 (Ötztal status pages, Arlberg, Verbier, Zermatt, PdS, Open Data Hub for Dolomiti Superski);
  in 4 more the colour is only an icon or widget, which a scraper can probably read;
- only a raster map or a PDF without colour: about 3 of 14 (Livigno, Laax, Grand Massif: the PDF text holds names only);
- resort's own km by colour: 4 of 14 (Davos, Sölden, Hochoetz-Kühtai, Saalbach); 3 give run counts or percentages only.

Extrapolated to the 139: about 70 with a readable run list, 40–50 needing the map image read by eye, about
40–50 with official km by colour. **Km per colour can be compared only where the resort publishes it.** Elsewhere
we can compare run counts by colour, names and colours, and the total km.

## Already found (from OSM tags, all 160 domains, 23,707 ways)

> **Superseded by [REPORT.md](REPORT.md)** (22 Dec 2026, evening). In France `piste:grooming=backcountry` mostly marks official
> ungroomed pistes, so the 388 km below overstates it. Once checked against the official lists, it is 412 km of ski routes,
> mostly Austrian ways named "Skiroute", plus 51 km of abandoned runs. The per-domain CSVs of this section were removed.

Out of the 10,495 km of runs the site counts:
- **388 km of ski routes or ungroomed runs** (`piste:grooming=backcountry|no`, 84 domains; Ski Arlberg 42 km, Paradiski 41 km, KitzSki 22 km, Kappl 12 km of 24 km);
- **68 km of abandoned or closed runs** (`abandoned=yes` etc., 24 domains; Gstaad 14.5 km, Villars 12.2 km);
- 75 km with no difficulty tag (counted in the total, as colour "unknown").

The pipeline drops only `piste:difficulty=freeride|extreme`. 

Reviewer flags:
- **Wetterkreuz Couloir** (Hochoetz-Kühtai): both OSM ways are `piste:grooming=backcountry` (refs 1 and 2). No run of that name is on the official Ötztal list; the official runs are Wetterkreuz 12 (black, 1.7 km) and Wetterkreuz Familie 13 (red), plus unnamed Skiroutes 1–6. The book's "steepest 100 m in the Alps, 40.3°" is on a ski route that OSM users named.
- **Forry** (Grand Massif): OSM way 1531523820 is tagged `abandoned=yes`, but we still count it as a red run.
- **La Peuf** (Grand Massif): **official**. The name is in the text layer of the 2026-27 Grand Massif PDF, near Tête Pelouse and Les Cascades. In OSM it is a normal blue (`easy`, groomed). The PDF text can't confirm the colour yet.
- **Hochoetz-Kühtai, size**: the resort publishes 91.7 km (18 blue, 57.4 red, 11.4 black, 4.9 ski route). We count 39.5 km. A gap of 2.3× is in the range the CLAUDE.md notes for Swiss areas (1.15–2.6×).
- **4 Vallées 112 vs 144/146 km**: 112.3 km is the site's own total, unnamed and liaison ways left out. The resort gives 410 km including itineraries.

## Plan

| Phase | What | Wall time | Effort |
|---|---|---|---|
| A | Source survey of all 160: map URL and format, run-list URL, official km (total and by colour), ski routes listed apart | ~3 h (4 agents in parallel) | medium |
| B | Machine-read comparisons: refresh Lumiplan (21 FR); scrapers per vendor (Ötztal/Tirol status pages, Arlberg, Verbier, Zermatt, PdS, Open Data Hub, infosnow); match runs by name/ref and colour | ~1 day | medium |
| C | Maps read by eye for the rest (~45 domains): names from PDF text layers, colours from the image; uncertain readings marked as such | ~4–5 h wall (4 agents), ~12 agent-hours | high tokens |
| D | Ranking table (OK / check / wrong / not checkable), worst resorts run by run, systematic causes, OSM-editable column, commit | ~2 h | low |

About 2 working days in total. Any domain without a readable source is reported as "not checked: <reason>", never as OK.
Colour mapping is checked per country, from the resort's legend. AT/CH/IT/DE have no green, and OSM `novice` is blue there.

## Editing OSM later

Piste maps are copyrighted, and OSM does not accept data copied from them without the resort's permission. Each finding
will carry its evidence source, so we can tell which fixes could go into OSM and which only change our own data:
- OSM tags themselves (abandoned, backcountry, missing difficulty) can be fixed in OSM;
- open or permitted data can go in too, e.g. CC0 Open Data Hub, or a survey;
- a name or colour read only from a resort's map changes our data alone, unless the resort agrees.
