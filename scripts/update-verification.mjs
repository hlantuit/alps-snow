// Score every forecast model against the domain's automatic station (SITE.verify, else SITE.auto) and write data/verification.json
// (temperature bias by lead/hour, scores, consensus weights). Any observation provider of assets/js/obs.js with an
// hourly archive works: Météo-France, MeteoSwiss, SLF IMIS (no precipitation), GeoSphere Austria, Bolzano, ARPA
// Lombardia (archive tables, mid-March to mid-May 2026 missing), ARPAV (hourly tables of the stations listed in
// obs.js AV_HOURLY; no snow depth). Meteotrentino and Arpa Piemonte serve 4-7 days only: the script stops (exit 2).
// Exit codes: 0 written, 2 not enough observations (no archive), 3 a model failed or fewer than 6 answered (Open-Meteo quota).
import { createRequire } from 'node:module';
import { getJSON, sleep, log, writeJSON, fetchStationHourly } from './common.mjs';
import { srcOf } from '../assets/js/obs.js';
const require = createRequire(import.meta.url);
const V = require('./lib/verify-core.js');

import { SITE } from '../assets/js/config.js';
// an area may name its own verification station (`verify`, e.g. when the auto station has no archive yet)
const STATION = SITE.verify
  ? { ...SITE.verify, km: Math.max(1, Math.round(Math.hypot((SITE.lat - SITE.verify.lat) * 111.2, (SITE.lon - SITE.verify.lon) * 111.2 * Math.cos(SITE.lat * Math.PI / 180)))) }
  : SITE.auto;
const START = '2024-10-01';
const today = new Date(); const end = new Date(today.getTime() - 864e5).toISOString().slice(0, 10);

const obs = await fetchStationHourly(STATION, '2024093023');
const coldT = Object.keys(obs).filter(k => V.isColdSeason(k) && obs[k][0] !== null && obs[k][0] !== undefined).length;
const coldP = Object.keys(obs).filter(k => V.isColdSeason(k) && obs[k][1] !== null && obs[k][1] !== undefined).length;
const coldHS = Object.keys(obs).filter(k => V.isColdSeason(k) && obs[k][2] !== null && obs[k][2] !== undefined).length;
log(`observations ${srcOf(STATION)}:${STATION.id} ${STATION.name}:`, Object.keys(obs).length, 'hours;', coldT, 'cold-season hours with temperature,', coldP, 'with precipitation');
// at least about half of one Nov-Apr season (4,344 h), else the bias and the weights are noise: keep any older file
const MIN_COLD = 2000;
if (coldT < MIN_COLD) { console.error(`verification: only ${coldT} cold-season hours at ${srcOf(STATION)}:${STATION.id} (${STATION.name}), need ${MIN_COLD}: the provider serves no archive`); process.exit(2); }
// Fresh snow observed each morning by a Météo-France snow observer (nivo station, HNEIGEF at 06 UTC, ski season
// only). Other providers have no daily new-snow series over past seasons: rises in the auto station's depth instead.
let snowObs = null;
if (srcOf(SITE.nivo) === 'mf') try {
  const corbier = await fetchStationHourly(SITE.nivo, '2024093023');
  snowObs = V.snowObsFromReports(corbier);
  log(SITE.nivo.name + ' snow reports:', Object.keys(snowObs).length, 'days');
  if (Object.keys(snowObs).length < 60) snowObs = null;
} catch (e) { log(SITE.nivo.name + ' reports unavailable', String(e).slice(0, 120)); }

const vars = []; for (const n of V.LEADS) for (const b of ['temperature_2m', 'precipitation']) vars.push(n === 0 ? b : `${b}_previous_day${n}`);
const fc = {};
// Only the scored months are requested (1 Nov to 1 May; the 06-06 UTC day of 30 April ends on 1 May): Open-Meteo
// counts a call as many as its days / 14 x variables / 10, so a whole-year request costs about 1.7 times more of the
// hourly and daily quotas (one IP managed about 6 domains an hour, 11 Dec 2026).
const windows = []; for (let y = +START.slice(0, 4); y <= today.getUTCFullYear(); y++) {
  const a = `${y}-11-01`, b = `${y + 1}-05-01`; if (a > end) break; windows.push([a, b < end ? b : end]);
}
const failed = [];
for (const m of V.VERIFY_MODELS) {
  try {
    const parts = [];
    for (const [a, b] of windows) {
      parts.push(V.parsePreviousRuns(await getJSON(`https://previous-runs-api.open-meteo.com/v1/forecast?latitude=${STATION.lat}&longitude=${STATION.lon}&elevation=${STATION.elev}&hourly=${vars.join(',')}&models=${m.id}&start_date=${a}&end_date=${b}&timezone=GMT`)));
      await sleep(7000); // stay well below Open-Meteo's per-minute quota
    }
    fc[m.id] = Object.fromEntries(V.LEADS.map(n => [n, Object.assign({}, ...parts.map(p => p[n]))])); log('ok', m.id);
  } catch (e) { failed.push(m.id); log('FAILED', m.id, String(e).slice(0, 120)); }
}
// a model missing because of an error (quota) would get the smallest weight on the page: write nothing then
if (failed.length) { console.error(`verification: ${failed.length} models failed (${failed.join(', ')}), keeping the previous file`); process.exit(3); }

const ids = Object.keys(fc); const bias = {}, raw = {}, cor = {}; const corFc = {};
for (const id of ids) { bias[id] = V.temperatureBias(obs, fc[id]); corFc[id] = V.applyBias(fc[id], bias[id]); raw[id] = V.scoreModel(obs, fc[id], { snowObs }); cor[id] = V.scoreModel(obs, corFc[id], { snowObs }); }
const hires = ids.filter(id => /arome|icon_ch|icon_d2|icon_2i/.test(id));
cor.mean_hires = V.scoreModel(obs, V.ensembleMean(hires.map(i => corFc[i])), { snowObs });
cor.mean_all = V.scoreModel(obs, V.ensembleMean(ids.map(i => corFc[i])), { snowObs });
const weights = V.deriveWeights(Object.fromEntries(ids.map(i => [i, cor[i]])));

const r = (x, d = 2) => (x === null || x === undefined ? null : +x.toFixed(d));
const scores = {};
for (const id in cor) {
  scores[id] = {};
  for (const n in cor[id]) {
    const c = cor[id][n]; const w = raw[id] && raw[id][n];
    scores[id][n] = {
      t: c.t ? [r(c.t.mae), w && w.t ? r(w.t.mae) : null, w && w.t ? r(w.t.bias) : null, c.t.n] : null,
      p: c.p ? [r(c.p.ge1.ets), r(c.p.ge10.ets), r(c.p.ratio), r(c.p.mae), c.p.n, c.p.ge10.events] : null,
      s: c.s ? [r(c.s.ets), r(c.s.pod), r(c.s.far), r(c.s.fbias), c.s.events, c.s.n] : null,
    };
  }
}
const models = Object.fromEntries(V.VERIFY_MODELS.map(m => [m.id, [m.label, m.res]]));
models.mean_hires = ['Moyenne km', '—']; models.mean_all = ['Moyenne tous', '—'];
const biasOut = {}; for (const id in bias) { biasOut[id] = {}; for (const n in bias[id]) biasOut[id][n] = bias[id][n].hourly.map(v => r(v, 1)); }
const keys = Object.keys(obs).sort();
if (ids.length < 6) { console.error(`verification: only ${ids.length} models answered (${ids.join(', ')}), keeping the previous file`); process.exit(3); }
writeJSON('data/verification.json', {
  generated: new Date().toISOString(), period: [keys[0], keys[keys.length - 1]], station: { src: srcOf(STATION), id: STATION.id, name: STATION.name, elev: STATION.elev, km: STATION.km, lat: STATION.lat, lon: STATION.lon, of: STATION.of, at: STATION.at }, coldHours: { t: coldT, p: coldP, hs: coldHS }, snowSource: snowObs ? 'corbier' : 'hs', snowStation: snowObs ? { id: SITE.nivo.id, name: SITE.nivo.name, elev: SITE.nivo.elev, of: SITE.nivo.of, at: SITE.nivo.at } : null, season: 'nov-apr',
  legend: { t: ['mae_debiased', 'mae_raw', 'bias_raw', 'n_hours'], p: ['ets_1mm', 'ets_10mm', 'ratio_fc_obs', 'mae_mm', 'n_days', 'events_10mm'], s: ['ets_5cm', 'pod', 'far', 'freq_bias', 'events', 'n_days'] },
  models, scores, bias: biasOut, weights,
});
