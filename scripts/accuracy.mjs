// How far off is the snow on the ground? Each village's snow model (assets/js/snowpack.js) is corrected by the
// stations near it: a log-ratio measured / modelled at each station, spread over ±350 m of height. Here every station is
// left out in turn: the correction is recomputed from the other stations only, and the result is compared with what the
// station measured. The precipitation factor and temperature offset of the model are still fitted with all stations,
// so this is a partial test; the correction is the part that ties the figures to the stations.
// Input: the `check` list of each village's snowprofile.json (scripts/update-bulletin.mjs, hourly).
// accuracyNow(domains) → today's tests and summary (the page /precision/, scripts/accuracy-page.mjs).
// CLI (snow-map.yml, once a day): node scripts/accuracy.mjs → appends the day's summary to snowmap/accuracy.json.
import fs from 'node:fs';

const LO = Math.log(0.5), HI = Math.log(2);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const rhoOf = (hs, hm) => hm >= 2 && hs >= 2 ? clamp(Math.log(hs / hm), LO, HI) : hm >= 3 && hs < 1 ? LO : null;
const q = (a, p) => { if (!a.length) return null; const s = [...a].sort((x, y) => x - y), i = (s.length - 1) * p, j = Math.floor(i); return s[j] + (s[Math.min(j + 1, s.length - 1)] - s[j]) * (i - j); };
export const MIN_CM = 20; // ratios only where the station measured at least this much (small depths make wild ratios)

// tests of one village: for each station, the depth the model gives there without it (and without any station within
// 1.5 km of it: some places are listed by two networks, near(a, b) says so)
export function village(check, near = () => false) {
  const pts = (check || []).map(([id, z, hs, hm, wd, time]) => ({ id, z, hs, hm, wd, time, rho: rhoOf(hs, hm) })).filter(p => p.rho !== null);
  return pts.map(p => {
    let s = 0, w = 0;
    for (const o of pts) if (o !== p && !near(o.id, p.id)) { const g = o.wd * Math.exp(-(((p.z - o.z) / 350) ** 2)); s += g * o.rho; w += g; }
    return { id: p.id, z: p.z, hs: p.hs, est: Math.round(p.hm * Math.exp(s / (w + 0.15))), time: p.time, others: pts.filter(o => o !== p && !near(o.id, p.id)).length };
  });
}

export function summary(tests) {
  const err = tests.map(t => Math.abs(t.est - t.hs)), r = tests.filter(t => t.hs >= MIN_CM).map(t => t.est / t.hs);
  return { n: tests.length, stations: new Set(tests.map(t => t.id)).size, medAbs: q(err, 0.5), p90Abs: q(err, 0.9),
    nRatio: r.length, p10: q(r, 0.1), median: q(r, 0.5), p90: q(r, 0.9), within20: r.length ? r.filter(x => x >= 0.8 && x <= 1.2).length / r.length : null };
}

// every village with a fresh profile (under 6 h old): its tests, with station names, country and domain
export async function accuracyNow(domains, now = Date.now()) {
  const names = {}, at = {};
  for (const d of domains) {
    try { const m = await import(`../assets/js/areas/${d.id}.js`); for (const s of m.COMMON?.snowStations || []) { names[s.id] = s.name; at[s.id] = s; } } catch { }
  }
  const near = (a, b) => at[a] && at[b] && Math.hypot((at[a].lat - at[b].lat) * 111.2, (at[a].lon - at[b].lon) * 78.5) < 1.5;
  const tests = [];
  for (const d of domains) for (const v of d.villages) {
    const f = `${d.id}/data/${v.dataDir || ''}snowprofile.json`; if (!fs.existsSync(f)) continue;
    let j; try { j = JSON.parse(fs.readFileSync(f, 'utf8')); } catch { continue; }
    if (!j.check || now - Date.parse(j.time) > 6 * 3600e3) continue;
    for (const t of village(j.check, near)) tests.push({ ...t, name: names[t.id] || t.id, village: v.id, villageName: v.name, domain: d.id, domainName: d.name, country: d.country || 'FR' });
  }
  const byCountry = Object.fromEntries([...new Set(tests.map(t => t.country))].sort().map(c => [c, summary(tests.filter(t => t.country === c))]));
  return { date: new Date(now).toISOString().slice(0, 10), time: new Date(now).toISOString(), all: summary(tests), byCountry, tests };
}

if (/accuracy\.mjs$/.test(process.argv[1] || '')) {
  const { ALL_DOMAINS } = await import('../assets/js/config.js');
  const a = await accuracyNow(ALL_DOMAINS);
  const f = 'snowmap/accuracy.json';
  const h = fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : { days: [] };
  if (a.all.n < 30) { console.log(`accuracy: only ${a.all.n} tests, nothing saved`); process.exit(0); }
  const r2 = v => v == null ? null : Math.round(v * 1000) / 1000;
  const day = { date: a.date, n: a.all.n, stations: a.all.stations, medAbs: r2(a.all.medAbs), p90Abs: r2(a.all.p90Abs), p10: r2(a.all.p10), median: r2(a.all.median), p90: r2(a.all.p90), within20: r2(a.all.within20),
    byCountry: Object.fromEntries(Object.entries(a.byCountry).map(([c, s]) => [c, { n: s.n, medAbs: r2(s.medAbs), median: r2(s.median) }])) };
  h.days = [...h.days.filter(x => x.date !== day.date), day].sort((x, y) => x.date.localeCompare(y.date)).slice(-400);
  fs.mkdirSync('snowmap', { recursive: true });
  fs.writeFileSync(f, JSON.stringify(h));
  console.log(`accuracy ${day.date}: ${day.n} tests at ${day.stations} stations, typical error ${day.medAbs} cm, ratio ${day.p10}-${day.median}-${day.p90}`);
}
