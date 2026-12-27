// Gusts at the top of the lifts. The village forecast says nothing about them: against 25 summit stations (MeteoSwiss, GeoSphere Austria;
// 3 477 days, Jan-Apr and Nov-Dec 2026, strongest gust of the ski hours) it was 26 km/h too low and found 2 in 100 of the days with 60 km/h.
// Here the models are read at the top station itself (SITE.top.at) and each is stretched to the measured gusts, one line for all summits:
// 8.5 km/h off on stations left out, 74 % of the days with 60 km/h found, 21 % of such warnings false; issued 3 days before: 11 km/h, 56 %, 29 %.
import { API } from './config.js';
import { getJSON } from './data.js';
const KM = { // model: [slope, km/h added, weight]; the four fine grids (1-2 km) count five times as much, while they reach
  meteoswiss_icon_ch2: [1.04, 4.1, 5], icon_d2: [1.02, 5.7, 5], meteofrance_arome_france_hd: [1.32, 6.9, 5], italia_meteo_arpae_icon_2i: [1.03, 4.9, 5],
  icon_eu: [1.13, 3.2, 1], meteofrance_arpege_europe: [1.35, 7.6, 1], ecmwf_ifs: [1.5, -1.7, 1],
};
// Map: hour (ms) -> gust at the top (km/h); null when the top has no position or no model answers
export async function fetchSummitGust(top) {
  if (!top?.at) return null;
  const j = await getJSON(`${API.forecast}?latitude=${top.at[0]}&longitude=${top.at[1]}&elevation=${top.z}&hourly=wind_gusts_10m&models=${Object.keys(KM).join(',')}&forecast_days=7&timeformat=unixtime&timezone=GMT`);
  const out = new Map();
  j.hourly.time.forEach((s, i) => {
    let a = 0, n = 0;
    for (const [m, [k, b, w]] of Object.entries(KM)) { const v = j.hourly[`wind_gusts_10m_${m}`]?.[i]; if (v !== null && v !== undefined) { a += w * Math.max(0, k * v + b); n += w; } }
    if (n) out.set(s * 1000, a / n);
  });
  return out.size ? out : null;
}
