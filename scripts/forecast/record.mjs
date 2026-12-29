// The daily test of the snowfall forecast we publish, against fresh snow measured by hand (fresh-snow.mjs).
//   nightRecord()  called by scripts/update-bulletin.mjs: the fresh snow (cm) of the next 7 days, 06 to 06 UTC like the
//                  measurements, per 200 m of height, as the page shows it (`us`) and from the ECMWF model alone,
//                  uncorrected (`ec`, the baseline), and as the plain mean of the uncorrected models (`mn`: do our weights help?)
//                  and with the snowfall computed from corrected temperatures, as before 23 Dec 2026 (`tc`). Only forecasts issued before 06 UTC count: day 1 is then the first 24 h.
//                  `nt` (since 29 Dec 2026): our blend as before that date: the wettest and driest model of the day left in, no local factor.
//                  `w2` (since 28 Dec 2026): days 8 to 14 from the 51 scenarios, their mean (cm, corrected like the page's totals) and the share
//                  of them with 5 cm or more; `cm`: the snow on the ground that morning. Kept, not scored yet: for the test by lead time.
//   withPrev()     keeps the morning before beside it (`prev`), for "what changed since yesterday".
//   save           (snow-map.yml, every morning) this morning's records at each station of stations.json, from the nearest
//                  village → snowmap/forecasts/YYYY-MM.json. A day is written once and never changed.
//   grade          reads the measurements again and scores every kept forecast → snowmap/forecasts/scores.json.
// A station or a source that does not answer is counted as missing, never as "no snow".
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';
import { readingsAll } from './fresh-snow.mjs';
import { score } from './score.mjs';
import { snowRange } from '../../assets/js/snow-range.js';
import { amount, DAY_CM } from '../../assets/js/two-weeks.js';

const HOUR = 3600e3, DAY = 864e5, DZ = 200, LEADS = 7;
const DIR = 'snowmap/forecasts';
const r1 = v => Math.round(v * 10) / 10;
const key = ms => new Date(ms).toISOString().slice(0, 10).replaceAll('-', '');

export function nightRecord({ fc, cons, bands, now, derivedAt, consensus, weight, scenarios = null, depth = null }) {
  if (new Date(now).getUTCHours() >= 6) return null;
  const from = Math.floor(now / DAY) * DAY + 6 * HOUR, zs = bands.filter(z => (z - bands[0]) % DZ === 0);
  // 24 hourly values or nothing: a day a model does not cover must not read as a dry day
  const sum = (time, val, L) => { let n = 0, s = 0; time.forEach((t, i) => { if (t > from + L * DAY && t <= from + (L + 1) * DAY) { const v = val(i); if (v !== null && v !== undefined && Number.isFinite(v)) { n++; s += v; } } }); return n === 24 ? r1(s) : null; };
  const leads = [...Array(LEADS).keys()], ecS = fc.series.ecmwf_ifs && { ...fc.series.ecmwf_ifs, tCorr: null };
  const raw = { time: fc.time, series: Object.fromEntries(Object.entries(fc.series).map(([k, x]) => [k, { ...x, tCorr: null }])) }, mn = zs.map(z => consensus(raw, z, () => 1, now, { trim: false, local: false }));
  const old = { time: fc.time, series: Object.fromEntries(Object.entries(fc.series).map(([k, x]) => [k, { ...x, temperature_2m: x.tCorr || x.temperature_2m }])) }, tc = zs.map(z => consensus(old, z, weight, now, { trim: false, local: false })), nt = zs.map(z => consensus(fc, z, weight, now, { trim: false, local: false }));
  // the scenarios' days run from midnight in Paris: seven hours earlier, 06-06 UTC days fall into them
  const day = L => new Date(from + L * DAY).toISOString().slice(0, 10), shifted = scenarios && { ...scenarios.ens, time: scenarios.ens.time.map(t => t - 7 * HOUR) };
  const w2 = shifted ? zs.map(z => { const st = scenarios.stats(shifted, z); return leads.map(L => { const i = st.days.indexOf(day(L + LEADS)), v = i < 0 ? [] : st.memberDaily.map(m => m[i]).filter(x => x !== null);
    return v.length ? [r1(amount(z) * v.reduce((a, x) => a + x, 0) / v.length), Math.round(100 * v.filter(x => x >= DAY_CM).length / v.length) / 100] : null; }); }) : null;
  return { at: new Date(now).toISOString().slice(0, 16) + 'Z', from: key(from), z0: bands[0], dz: DZ,
    us: leads.map(L => zs.map(z => sum(cons[z].map(x => x.time), i => (cons[z][i].n ? cons[z][i].cm : null), L))),
    ec: ecS ? leads.map(L => zs.map(z => sum(fc.time, i => derivedAt(ecS, i, z)?.cm, L))) : null,
    mn: leads.map(L => mn.map(c => sum(fc.time, i => (c[i].n ? c[i].cm : null), L))),
    tc: leads.map(L => tc.map(c => sum(fc.time, i => (c[i].n ? c[i].cm : null), L))),
    nt: leads.map(L => nt.map(c => sum(fc.time, i => (c[i].n ? c[i].cm : null), L))),
    ...(w2 ? { w2: { cm: leads.map(L => w2.map(d => d[L]?.[0] ?? null)), p5: leads.map(L => w2.map(d => d[L]?.[1] ?? null)) } } : {}), ...(depth ? { cm: zs.map(z => r1(depth[z])) } : {}) };
}
// rec = this morning's record or null (after 06 UTC, or it failed); old = the profile's record so far
export function withPrev(rec, old) {
  if (!rec || !old) return rec || old || null;
  const prev = old.from === rec.from ? old.prev : { from: old.from, us: old.us, cm: old.cm };
  return prev ? { ...rec, prev } : rec;
}

const at2 = (v, z0, z) => { const i = Math.max(0, Math.min(v.length - 1, Math.round((z - z0) / DZ))); return v[i]; }; // a share: the nearest height
const atZ = (v, z0, z) => { // linear between two heights; null as soon as one of them is missing
  const x = Math.max(0, Math.min(v.length - 1, (z - z0) / DZ)), i = Math.min(v.length - 2, Math.floor(x));
  return v[i] === null || v[i + 1] === null ? null : r1(v[i] + (v[i + 1] - v[i]) * (x - i));
};
const readJson = f => (fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : null);
const stations = () => readJson('scripts/forecast/stations.json').stations;

async function save(now) {
  const { ALL_DOMAINS } = await import('../../assets/js/config.js');
  const vill = Object.fromEntries(ALL_DOMAINS.flatMap(d => d.villages.map(v => [v.id, `${d.id}/data/${v.dataDir || ''}snowprofile.json`])));
  const today = key(now), f = `${DIR}/${today.slice(0, 4)}-${today.slice(4, 6)}.json`;
  const month = readJson(f) || { days: {} };
  if (month.days[today]) return console.log(`forecast record: ${today} is already kept`);
  const day = {};
  for (const s of stations()) {
    const rec = vill[s.village] && readJson(vill[s.village])?.rec; if (!rec || rec.from !== today) continue;
    day[`${s.src}:${s.id}`] = { us: rec.us.map(v => atZ(v, rec.z0, s.z)), ec: rec.ec ? rec.ec.map(v => atZ(v, rec.z0, s.z)) : null, mn: rec.mn.map(v => atZ(v, rec.z0, s.z)), tc: rec.tc ? rec.tc.map(v => atZ(v, rec.z0, s.z)) : null, ...(rec.nt ? { nt: rec.nt.map(v => atZ(v, rec.z0, s.z)) } : {}),
      ...(rec.w2 ? { w2: { cm: rec.w2.cm.map(v => atZ(v, rec.z0, s.z)), p5: rec.w2.p5.map(v => at2(v, rec.z0, s.z)) } } : {}) };
  }
  const n = Object.keys(day).length;
  if (!n) return console.log(`forecast record: no forecast issued before 06 UTC on ${today}, nothing kept`);
  month.days[today] = day;
  fs.mkdirSync(DIR, { recursive: true }); fs.writeFileSync(f, JSON.stringify(month));
  console.log(`forecast record: ${today} kept at ${n} of ${stations().length} stations`);
}

async function grade(now) {
  const files = fs.existsSync(DIR) ? fs.readdirSync(DIR).filter(x => /^\d{4}-\d\d\.json$/.test(x)).sort().slice(-8) : [];
  const days = Object.assign({}, ...files.map(x => readJson(`${DIR}/${x}`).days)), keys = Object.keys(days).sort();
  if (!keys.length) return console.log('forecast test: no forecast kept yet');
  const st = stations().filter(s => keys.some(k => days[k][`${s.src}:${s.id}`])), { obs, failed } = await readingsAll(st, keys[0]);
  const rows = [];
  for (const k of keys) for (const id in days[k]) for (let L = 0; L < LEADS; L++) {
    const t0 = Date.UTC(+k.slice(0, 4), +k.slice(4, 6) - 1, +k.slice(6, 8)), end = key(t0 + (L + 1) * DAY), o = obs[id]?.[end];
    const { us, ec, mn, tc, nt } = days[k][id];
    if (o === undefined || us[L] === null || !ec || ec[L] === null || mn[L] === null || !tc || tc[L] === null) continue; // the same cases for all, so that they compare
    rows.push({ id, L: L + 1, day: end, o, us: us[L], ec: ec[L], mn: mn[L], tc: tc[L], nt: nt?.[L] ?? null });
  }
  // how often the measured snow fell in the range the page shows (3 cm or more forecast; 8 in 10 is the promise)
  const held = (r, L) => { const x = r.filter(y => y.us >= 3).map(y => { const g = snowRange(y.us, L - 1); return g && y.o >= g[0] && y.o <= g[1]; }).filter(y => y !== null); return { n: x.length, share: x.length ? Math.round(x.filter(Boolean).length / x.length * 1000) / 1000 : null }; };
  const without = r => { const x = r.filter(y => y.nt !== null); return x.length ? { trim: { new: score(x, 'us'), old: score(x, 'nt') } } : {}; }; // the same days for both
  const leads = Object.fromEntries([...Array(LEADS).keys()].map(i => i + 1).map(L => { const r = rows.filter(x => x.L === L); return [L, { us: score(r, 'us'), ec: score(r, 'ec'), mn: score(r, 'mn'), tc: score(r, 'tc'), ...without(r), held: held(r, L) }]; }));
  // the last seven days of first-day forecasts beside what was measured [station, day, forecast, measured], for the weekly snow reel (scripts/social/snow-reel.mjs)
  const ago = key(now - 7 * DAY), pairs = rows.filter(r => r.L === 1 && r.day > ago).map(r => [r.id, r.day, r.us, r.o]);
  const out = { updated: new Date(now).toISOString(), first: keys[0], daysKept: keys.length, stations: new Set(rows.map(r => r.id)).size, failed: failed.length, leads, pairs };
  fs.writeFileSync(`${DIR}/scores.json`, JSON.stringify(out));
  console.log(`forecast test: ${keys.length} mornings kept, ${rows.length} forecasts scored at ${out.stations} stations, ${failed.length} stations did not answer`, failed.slice(0, 3).join(' | '));
  for (const L in leads) if (leads[L].us.n) console.log(`day ${L}`, JSON.stringify(leads[L]));
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const cmd = process.argv[2];
  if (cmd === 'save') await save(Date.now()); else if (cmd === 'grade') await grade(Date.now()); else { console.log('usage: record.mjs save | grade'); process.exit(2); }
}
