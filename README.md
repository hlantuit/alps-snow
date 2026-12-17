# Pistemeter

**Snow, weather and ski-run statistics for 62 Alpine ski areas, built only from free and open data.**

→ **[pistemeter.com](https://pistemeter.com/)** · in French, English, German, Italian and Dutch

![The home map: one dot per ski area, France and Switzerland](docs/img/home.jpg)

Pistemeter is an independent site, not affiliated with any resort. It answers the questions a skier asks before a trip —
how much snow is there, how much is coming, which runs are worth it — with numbers taken from public sources and
computed the same way for every resort, so that resorts can be compared fairly.

## What is on it

### Snow and weather, per village (95 villages)

![Weather page of the 4 Vallées (Verbier): bulletin, current conditions, fresh-snow forecast on the map](docs/img/weather.jpg)

- **Now:** temperature, snow on the ground, rain-snow line, wind, the next snowfall and the avalanche danger level,
  from the nearest official stations and a forecast corrected against them.
- **48 hours and 15 days:** fresh snow at the village and at the top of the lifts, drawn on a 3D relief map;
  the 15-day trend comes from the 51 scenarios of the ECMWF ensemble (median and spread, chance of more than 30 cm).
- **Models:** several weather models side by side, with how each one did over the past weeks at this place.
- **Season:** this winter against the long-term record; the C3S seasonal outlook for the months ahead.
- **Archive:** snow cover mapped from Copernicus Sentinel-2 images, and the station series.
- **Bulletin:** a short written summary of all the above, refreshed with the data.

### Ski runs, per ski area (about 4,700 runs, each with its own page)

![Runs page of La Clusaz: every run on the relief, and the area in numbers](docs/img/runs.jpg)

Every run is measured on a high-resolution terrain model (IGN LiDAR HD in France, swisstopo swissALTI3D in
Switzerland): length, vertical drop, average and steepest slope, hours of sun in winter, snow cover. From that:
rankings (longest, steepest, sunniest), routes between two points, a sector-by-sector comparison, and a
"find me a run" tool. Where the resort publishes an official run list (Lumiplan maps in France), only official runs
are kept, with their official names and colours.

### Analyses

- **[Ski passes: what does one kilometre of run cost?](https://pistemeter.com/en/forfaits/)** —
  day-pass prices against measured run length, for the French areas and about 125 resorts worldwide
  (Alps, Pyrenees, Scandinavia, North America, Japan, southern hemisphere), all measured with one method.
- **[Blog](https://pistemeter.com/en/analyses/)** — what the data say: how many kilometres of runs
  resorts really have (compared with the resorts' own figures and with Christoph Schrahe's counts), and what a
  kilometre of run costs.

## Coverage

| Country | Ski areas |
|---|---|
| France (41) | Les 3 Vallées, Paradiski, Espace Killy, Portes du Soleil, Grand Massif, Évasion Mont-Blanc, Vallée de Chamonix, Les Sybelles, La Clusaz, Alpe d'Huez, Les 2 Alpes, Serre Chevalier, … down to Valberg |
| Switzerland (26) | Zermatt, 4 Vallées (Verbier), Davos Klosters, Arosa Lenzerheide, Flims Laax Falera, St. Moritz, Jungfrau, Adelboden-Lenk, Crans-Montana, Saas-Fee, … Scuol, then Toggenburg, Saint-Luc – Chandolin, Pizol, Sörenberg, Unterbäch – Eischoll |
| Austria (37) | Ski Arlberg, Saalbach, SkiWelt, KitzSki, Serfaus-Fiss-Ladis, Ischgl, Schladming, Zillertal Arena, Mayrhofen, Sölden, … Ski Juwel, then Wildkogel, Obergurgl-Hochgurgl, Schmittenhöhe, Hochoetz – Kühtai, Katschberg, … Zauchensee |
| Italy (25) | Via Lattea, Breuil-Cervinia, Alta Badia, Val Gardena, Cortina, Kronplatz, 3 Zinnen, Livigno, La Thuile, Val di Fassa, … Latemar, then Folgaria – Lavarone, San Martino di Castrozza, Riserva Bianca, Mondolè, Aprica |
| Liechtenstein (1) | Malbun |

Italy and Germany are next. The full list is in [`assets/js/areas/index.js`](assets/js/areas/index.js).

## Data sources

Everything is open data or a free public service; no key is used in the page.

| What | Source |
|---|---|
| Forecasts, ensembles, archive | [Open-Meteo](https://open-meteo.com/) (ECMWF, Météo-France, MeteoSwiss, DWD and other models), CC BY 4.0 |
| Stations (France) | Météo-France open data ([meteo.data.gouv.fr](https://meteo.data.gouv.fr/)), Licence Ouverte |
| Stations (Switzerland) | MeteoSwiss ([opendata.swiss](https://opendata.swiss/)) and SLF IMIS snow stations |
| Stations (Austria) | [GeoSphere Austria](https://data.hub.geosphere.at/), CC BY 4.0; snow depth in Tyrol: Datenquelle: Land Tirol - [data.tirol.gv.at](https://data.tirol.gv.at/), CC BY 4.0 |
| Stations (Italy) | [Province of Bolzano](https://meteo.provincia.bz.it/) (CC0), [Meteotrentino](https://www.meteotrentino.it/), [ARPAV](https://www.arpa.veneto.it/), [Arpa Piemonte](https://www.arpa.piemonte.it/) (CC BY 4.0), [ARPA Lombardia](https://www.dati.lombardia.it/) (CC0); Aosta Valley: nearby Swiss stations |
| Avalanche bulletins | Météo-France BRA, [SLF](https://www.slf.ch/), the Austrian and Italian services via [EAWS / avalanche.report](https://avalanche.report/) |
| Seasonal outlook | Copernicus Climate Change Service (C3S) |
| Snow cover | Copernicus Sentinel-2 |
| Terrain | [IGN](https://geoservices.ign.fr/) LiDAR HD and RGE ALTI, [swisstopo](https://www.swisstopo.admin.ch/) swissALTI3D, [BEV](https://www.bev.gv.at/) ALS DTM and [basemap.at](https://basemap.at/) shading, [Province of Bolzano](https://geoservices.buergernetz.bz.it/) DTM 2.5 m, [INGV TINITALY](https://tinitaly.pi.ingv.it/) 10 m, [Mapterhorn](https://mapterhorn.com/) |
| Runs, lifts, buildings | © [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors, ODbL |
| Resort snow reports, official run lists | the resorts' public Lumiplan bulletins and maps |
| Ski-pass prices | each resort's own website |

Computed values do not replace the official piste map or the markers on the slopes. If a run is wrong, the fix is
usually in OpenStreetMap: correct it there and the site follows at its next monthly update.

## How it works

A static site on GitHub Pages, with no server and no database.

- **GitHub Actions** fetch the forecasts, observations, avalanche bulletins and resort reports several times a day,
  and rebuild the runs data every month.
- **`scripts/build-pages.mjs`** writes one static page per village, ski area, run and language, from two templates,
  with titles, descriptions and pre-rendered summaries for search engines.
- **In the browser**, the pages read small JSON files and draw the maps (MapLibre, terrain decoded on the fly).
- **Each ski area is one file**, `assets/js/areas/<id>.js`: villages, stations, map labels, data sources and run
  settings. Adding a resort means writing that file.

Working notes for contributors (layout, scripts, tests, conventions) are in [`CLAUDE.md`](CLAUDE.md).

### Run it locally

```bash
npm install                           # Node 20+; geotiff for the terrain scripts
node scripts/build-pages.mjs          # write the pages
python -m http.server 8080            # any static server; then open http://localhost:8080/la-clusaz/
```

Render tests (headless Chrome, offline fixtures):

```bash
cd tests/meteo && NODE_PATH=$(npm root -g) node run.mjs ../.. /tmp/out
NODE_PATH=$(npm root -g) node tests/pistes/run.mjs . /tmp/out
```

## Licence

© 2026 Hugues Lantuit. The code is licensed under the [PolyForm Noncommercial License 1.0.0](LICENSE.md):
free for personal, research, educational and other noncommercial use, as long as the
`Required Notice` line of [LICENSE.md](LICENSE.md) is kept. Commercial use needs written permission.
The texts and figures of the analyses are under [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/)
(credit "Hugues Lantuit, Pistemeter"). The data and photos keep the licences of their sources (see [Data sources](#data-sources)).
