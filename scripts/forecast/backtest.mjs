// The forecast we publish, replayed on past winters and scored against fresh snow measured by hand.
//   node scripts/forecast/backtest.mjs <dir>     dir: obs.json (stations with `days`) and fc/<src>-<id>.json, archived
//   forecasts { lead: { model: { 'YYYYMMDDHH': [t, p] } } } of Open-Meteo's previous runs at the station's place and height.
// The blend is the page's own code (consensus, calibration by the ski area's verification.json). What differs from the page:
// the archive has no humidity here (90 % taken, as in the verification) nor a freezing level, and the weights and temperature
// corrections were learned on the same winters, which flatters `us` a little against `ec`.
import fs from 'node:fs';
import * as D from '../../assets/js/data.js';
import { MODELS, SITE } from '../../assets/js/config.js';
import { score } from './score.mjs';
const dir = process.argv[2], DAY = 864e5, HOUR = 3600e3;
const msOf = d => Date.UTC(+d.slice(0, 4), +d.slice(4, 6) - 1, +d.slice(6, 8)), key = ms => new Date(ms).toISOString().slice(0, 10).replaceAll('-', ''), hk = ms => new Date(ms).toISOString().slice(0, 13).replace(/[-T]/g, '');
const HI = MODELS.filter(m => m.hiRes || m.id === 'icon_eu').map(m => m.id);
export const rows = [];
const lagged = {};
for (const s of JSON.parse(fs.readFileSync(`${dir}/obs.json`, 'utf8'))) {
  const f = `${dir}/fc/${s.src}-${s.id}.json`, vf = `${s.domain}/data/verification.json`; if (!fs.existsSync(f)) continue;
  const fcs = JSON.parse(fs.readFileSync(f, 'utf8')), calib = D.makeCalibration(fs.existsSync(vf) ? JSON.parse(fs.readFileSync(vf, 'utf8')) : null);
  for (const L of [1, 3, 5]) {
    for (const d of Object.keys(s.days)) {
      const t0 = msOf(d) + 6 * HOUR - DAY, time = [...Array(24)].map((_, i) => t0 + (i + 1) * HOUR), series = {}, raw = {};
      for (const m of MODELS) {
        const x = fcs[L][m.id] || (m.verifyAs && fcs[L][m.verifyAs[1]]); if (!x) continue;
        const v = time.map(t => x[hk(t)]); if (v.some(y => !y)) continue;
        const T = v.map(y => y[0]), P = v.map(y => y[1]);
        raw[m.id] = { temperature_2m: T, precipitation: P };
        series[m.id] = { ...raw[m.id], tCorr: T.map((y, i) => y - calib.tBias(m.id, L, new Date(time[i]).getUTCHours())) };
      }
      const ids = Object.keys(raw); if (ids.length < 3) continue;
      const old = Object.fromEntries(Object.entries(series).map(([k, x]) => [k, { ...x, temperature_2m: x.tCorr }]));
      // local: false = without the local factors, which are learned from these rows
      const cm = (ser, w, trim = false) => { const c = D.consensus({ time, series: ser }, SITE.elev, w, t0, { trim, local: false }); return c.reduce((a, x) => a + (x.cm || 0), 0); };
      const some = l => Object.fromEntries(Object.entries(raw).filter(([k]) => l.includes(k))), one = () => 1;
      const r = { id: `${s.src}:${s.id}`, src: s.src, lat: s.lat, lon: s.lon, z: s.z, L, day: d, o: s.days[d], us: cm(series, (id, _l, k) => calib.weight(id, L, k), L <= 3), nt: cm(series, (id, _l, k) => calib.weight(id, L, k)), mean: cm(raw, one),
        // nt: with the wettest and driest models, as the page did before 29 Dec 2026
        // the snowfall computed from corrected temperatures, as the page did before 23 Dec 2026
        old: cm(old, (id, _l, k) => calib.weight(id, L, k)), n: ids.length };
      if (raw.ecmwf_ifs) r.ec = cm(some(['ecmwf_ifs']), one);
      if (ids.some(i => HI.includes(i))) r.hires = cm(some(HI), one);
      for (const i of ids) r['m:' + i] = cm(some([i]), one);
      rows.push(r);
      if (L === 1) for (const g of [-1, 0, 1]) { const o = s.days[key(msOf(d) + g * DAY)]; if (o !== undefined) (lagged[s.src] ??= {}, lagged[s.src][g] ??= []).push([r.us, o]); }
    }
  }
}
const corr = a => { const n = a.length, mx = a.reduce((s, x) => s + x[0], 0) / n, my = a.reduce((s, x) => s + x[1], 0) / n; let xy = 0, xx = 0, yy = 0; for (const [x, y] of a) { xy += (x - mx) * (y - my); xx += (x - mx) ** 2; yy += (y - my) ** 2; } return +(xy / Math.sqrt(xx * yy)).toFixed(2); };
// the reading must match the forecast of its own day best, not the day before or after (else a date is read wrongly)
console.log('correlation with the reading one day earlier / same day / one day later:');
for (const s in lagged) console.log(' ', s, [-1, 0, 1].map(g => corr(lagged[s][g])).join(' / '));
const show = (name, r, ks) => { console.log(`\n${name}: ${r.length} station-days, ${new Set(r.map(x => x.id)).size} stations`); for (const k of ks) { const s = score(r, k); console.log(' ', k.padEnd(34), `error ${s.mae} bias ${s.bias} ratio ${s.ratio} | 5 cm: caught ${s.e5.pod} false ${s.e5.far} ets ${s.e5.ets} (${s.e5.days} d) | 10 cm: ${s.e10.pod} ${s.e10.far} ${s.e10.ets} (${s.e10.days} d)`); } };
// a - b in mean error on wet days, resampling whole weeks (a storm hits many stations at once)
function diff(r, a, b, B = 1000) {
  const w = {}; for (const x of r) { if (x.o < 1 && x[a] < 1 && x[b] < 1) continue; const k = Math.floor(msOf(x.day) / (7 * DAY)), g = w[k] ??= [0, 0]; g[0] += Math.abs(x[a] - x.o) - Math.abs(x[b] - x.o); g[1]++; }
  const W = Object.values(w); let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, m = l => l.reduce((s, x) => s + x[0], 0) / l.reduce((s, x) => s + x[1], 0);
  const bs = [...Array(B)].map(() => m(W.map(() => W[Math.floor(rnd() * W.length)]))).sort((x, y) => x - y);
  return `${m(W).toFixed(2)} cm (95 %: ${bs[Math.floor(B * .025)].toFixed(2)} to ${bs[Math.floor(B * .975)].toFixed(2)})`;
}
for (const L of [1, 3, 5]) {
  const all = rows.filter(x => x.L === L), c = all.filter(x => x.ec !== undefined && (L === 5 || x.hires !== undefined)), ks = ['us', 'ec', 'mean', 'old', ...(L < 5 ? ['hires'] : [])];
  show(`DAY ${L}, same cases for all`, c, ks);
  for (const k of ks.slice(1)) console.log(`   us - ${k}: ${diff(c, 'us', k)}`);
  if (L < 5) console.log(`   hires - mean: ${diff(c, 'hires', 'mean')}`);
  for (const [n, f] of [['below 1200 m', x => x.z < 1200], ['1200-2000 m', x => x.z >= 1200 && x.z < 2000], ['2000 m and up', x => x.z >= 2000]]) show(`  day ${L} ${n}`, c.filter(f), ['us', 'ec']);
  for (const m of Object.keys(Object.assign({}, ...all)).filter(k => k.startsWith('m:'))) { const r = c.filter(x => x[m] !== undefined); if (r.length > 200) show(`  day ${L} where ${m.slice(2)} exists`, r, [m, 'us']); }
}
if (process.argv[3]) fs.writeFileSync(process.argv[3], JSON.stringify(rows));
