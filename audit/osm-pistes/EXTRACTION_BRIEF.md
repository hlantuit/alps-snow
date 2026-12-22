# Extraction brief: official run data per domain

Given to the extraction agents of the OSM piste audit (22 Dec 2026). Each agent reads the official sources of a list
of domains and writes **one JSON file per domain** to `audit/osm-pistes/official/<domain-id>.json`. The comparison
with our OSM data is done afterwards by `compare.py`. Extraction is blind: agents do not read our `runs.json`, so
the official list is not shaped by what OSM already holds.

## Rules
- Free-to-view public sources only. Use the resort's or lift operator's own site, or official open data (Open Data Hub South Tyrol, open-piste,
  infosnow / the resort's own live status page). Do not use skiresort.info, Bergfex, Skimap.org or Wikipedia as a
  source of official figures (they may help find the resort's own page).
- HTTP User-Agent `alps-snow-check`. Never put any personal name or e-mail in a request. Do not accept cookie banners,
  terms or logins; if a source needs one, record it as unreachable.
- Domain scope: `audit/osm-pistes/domains.json` (name, country, sectors, our site link). Cross-border domains:
  we cover only the side named by the sectors (e.g. Portes du Soleil = French resorts only; Zermatt = Swiss side;
  Cervinia = Italian side). If the resort publishes figures only for the whole cross-border area, record them and
  say so in `official_km.scope`.
- Lumiplan domains (`lumiplan: true`): the run list is already cached in `<id>/pistes/data/sources/official.json`;
  set `"runs_source": "lumiplan-cache"`, leave `runs` empty, and still fill `official_km`, `official_counts` and `sources`.
- Downloads (PDF, images) go to your own scratch folder, never into the repo.

## Reading maps
- Prefer a text run list (live status page, run table) over the map. Interactive maps often load a JSON
  feed. Look at the page's network requests or embedded data before you try to read the picture.
- PDF: try the text layer first (PyMuPDF `fitz` is installed). Colours: read the drawn line colour near the label
  (fitz `get_drawings()` gives stroke colours), or render the page and look.
- Raster maps: render or crop into tiles (PIL is installed) at a scale where labels are readable, then view them.
  Mark every reading you are not sure of with `"conf": "low"`. Never guess a name or a colour silently.
- Colours by the resort's own legend. France: green / blue / red / black. CH / AT / IT / DE: blue / red / black, no green.
  Ski routes / itineraries (CH yellow, AT dashed "Skiroute", IT "itinerario") → `"colour": "skiroute"`.
  Freeride / off-piste → `"freeride"`. Sledge runs, cross-country, walking trails → leave them out.

## File format (`official/<id>.json`)
```json
{
  "domain": "hochoetz-kuehtai",
  "checked": "full | partial | none",
  "why_not_full": "e.g. map is raster only, names unreadable in sector X; or source blocked",
  "runs_source": "text-list | pdf-text | pdf-image | raster | interactive-json | lumiplan-cache | none",
  "sources": [{"url": "...", "kind": "run_list | pdf_map | raster_map | interactive_map | facts", "season": "2026-27", "seen": "2026-12-22"}],
  "official_km": {"total": 91.7, "green": null, "blue": 18, "red": 57.4, "black": 11.4, "skiroute": 4.9,
                  "scope": "whole domain | CH side | ...", "source": "url", "note": "includes/excludes what"},
  "official_counts": {"green": null, "blue": 0, "red": 0, "black": 0, "skiroute": 0, "source": "url"},
  "runs": [{"ref": "12", "name": "Wetterkreuz", "colour": "black", "length_m": 1700, "sector": "Hochoetz",
            "conf": "high", "source": "url"}],
  "notes": "anything the comparison must know (renamed runs, closed this season, numbering only, etc.)"
}
```
`official_km` / `official_counts`: `null` if the resort does not publish them (do not compute them yourself from
per-run lengths: the comparison does that). `runs`: every downhill run and ski route on the official source,
including unnamed numbered runs (`name: null`, `ref` given).
