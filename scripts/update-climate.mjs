// Daily: ERA5 archive at the resort's base elevation and Météo-France snow depth -> data/<resort>/climate.json
// SITE_ID=<resort id> node scripts/update-climate.mjs for another resort (default: Le Corbier, data/climate.json).
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { getJSON, log, writeJSON, fetchStationHourly } from './common.mjs';
import { SITE } from '../assets/js/config.js';
import { srcOf } from '../assets/js/obs.js';
import { reliability } from '../assets/js/snow-days.js';
const require = createRequire(import.meta.url);
const Cc = require('./lib/climate-core.js');

const end = new Date(Date.now() - 864e5).toISOString().slice(0, 10);
const url = `https://archive-api.open-meteo.com/v1/archive?latitude=${SITE.lat}&longitude=${SITE.lon}&elevation=${SITE.base.z}&start_date=1950-01-01&end_date=${end}&daily=precipitation_sum,temperature_2m_mean&models=era5_seamless&timezone=Europe%2FParis`;
const j = await getJSON(url);
log(SITE.name, 'archive days:', j.daily.time.length);
// ERA5's own snowfall is that of the grid cell (9-25 km), not of the mountain: 0.4 cm since 1 November at 1,614 m above Autrans on
// 20 Dec 2026. So: precipitation, as snow below 0 °C (day's mean at the height), as rain above 2 °C, in between in proportion; 0.7 cm per mm.
// Tested on snow measured by hand, see "Versus normal" in CLAUDE.md.
const snowfall = d => d.precipitation_sum.map((p, i) => { const T = d.temperature_2m_mean[i]; return p == null || T == null ? null : 0.7 * p * Math.min(1, Math.max(0, (2 - T) / 2)); });
j.daily.snowfall_sum = snowfall(j.daily);
const C = Cc.buildClimate(j.daily, { elevation: SITE.base.z }); C.method = 'pt';

// Same ERA5 cell at the top of the resort: Open-Meteo moves the temperature to that elevation and re-splits
// precipitation into snow and rain, so the summit curve differs (e.g. 2024-25 at Le Corbier: 273 cm at 1,550 m,
// 385 cm at 2,265 m). Only what the cumulative chart needs is kept (its base/summit toggle).
const jt = await getJSON(url.replace(`elevation=${SITE.base.z}`, `elevation=${SITE.top.z}`));
jt.daily.snowfall_sum = snowfall(jt.daily);
const T = Cc.buildClimate(jt.daily, { elevation: SITE.top.z });
C.top = { elevation: SITE.top.z, method: 'pt', pct: T.pct, current: T.current, currentWinter: T.currentWinter, last: T.last, lastLabel: T.lastLabel };

// Days with enough natural snow, winter by winter and week by week, at the bottom, half-way up and at the top (snow-days.js)
const half = (a, b) => a.map((v, i) => (v == null || b[i] == null ? v ?? b[i] : (v + b[i]) / 2)), B = j.daily, U = jt.daily;
C.rel = reliability({ time: B.time, P: [B.precipitation_sum, half(B.precipitation_sum, U.precipitation_sum), U.precipitation_sum],
  T: [B.temperature_2m_mean, half(B.temperature_2m_mean, U.temperature_2m_mean), U.temperature_2m_mean] }, [SITE.base.z, Math.round((SITE.base.z + SITE.top.z) / 20) * 10, SITE.top.z]);

// Measured snow depth: Le Corbier's own observations (ski season), last four winters.
// Until this season's first report, the current winter comes from Saint-Jean-d'Arves (automatic, 4 km away).
const y = new Date().getUTCFullYear(); const since = `${y - 4}093023`;
const corbier = await fetchStationHourly(SITE.nivo, since);
const seasons = Cc.stationSeasons(corbier, 4).map(s => ({ ...s, current: false, source: 'nivo' }));
const curWinter = new Date().getUTCMonth() >= 7 ? y + 1 : y;
if (!seasons.some(s => s.winter === curWinter)) {
  const auto = await fetchStationHourly(SITE.auto, `${curWinter - 1}093023`);
  const cur = Cc.stationSeasons(auto, 1).find(s => s.winter === curWinter);
  if (cur) seasons.push({ ...cur, source: 'auto' });
}
seasons.forEach(s => { s.current = s.winter === curWinter; });
C.station = { id: SITE.nivo.id, name: SITE.nivo.name, elev: SITE.nivo.elev, seasons: seasons.slice(-4) };
// lowest, middle and highest depth of up to 30 winters, per day (scripts/make-depth-bands.py, once a year)
const band = JSON.parse(fs.readFileSync(new URL('./depth-bands.json', import.meta.url)))[`${srcOf(SITE.nivo)}:${SITE.nivo.id}`]; if (band) C.station.band = band;

const trim = a => a.slice(0, a.reduce((acc, v, i) => (v !== null ? i + 1 : acc), 0));
C.current = trim(C.current); C.top.current = trim(C.top.current);
C.station.seasons.forEach(s => { s.values = trim(s.values); });
writeJSON(`data/${SITE.dataDir}climate.json`, C);
