// What ties the weather to the runs (pilot: domains with `runsWeather: true`): the forecast per elevation band of the
// next ski days, written into snowprofile.json by scripts/update-bulletin.mjs every hour and read by the run pages, and
// the snow depth at a run's elevation. Pure functions, no text: used by the weather app, the runs app and Node.
const HOUR = 3600e3;
const hourOf = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', hourCycle: 'h23', timeZone: 'Europe/Paris' });
export const parisHour = ms => +hourOf.format(new Date(ms));
export const SKI_FROM = 9, SKI_TO = 17;

// Weather of a day from the hourly consensus rows: 'sun' | 'part' | 'cloud' | 'snow' | 'rain' | 'mixed' | null
export function dayWx(rows) {
  if (!rows.length) return null;
  const PR = rows.reduce((a, x) => a + (x.p || 0), 0), SWE = rows.reduce((a, x) => a + (x.swe || 0), 0);
  if (PR >= 1) { const f = SWE / PR; return f >= 0.7 ? 'snow' : f <= 0.3 ? 'rain' : 'mixed'; }
  const cloudy = rows.filter(x => x.cloudLow !== null && x.cloudLow !== undefined);
  let day = cloudy.filter(x => parisHour(x.time) >= 9 && parisHour(x.time) <= 17);
  if (!day.length) day = cloudy;
  if (!day.length) return null;
  // total cover from the three layers, assuming random overlap
  const c = day.reduce((a, x) => a + 100 * (1 - (1 - x.cloudLow / 100) * (1 - x.cloudMid / 100) * (1 - x.cloudHigh / 100)), 0) / day.length;
  return c < 30 ? 'sun' : c < 70 ? 'part' : 'cloud';
}

// The next ski days: cons = { z: hourly consensus }, days = dayWindows(). Today counts until 3 ski hours are left.
// Per elevation (from z0, every dz): t0 / t1 = lowest / highest temperature in ski hours, cm = fresh snow of the
// calendar day (today: from now on), as in the weather page's day strip. gust (km/h) and line (m) hold for the area.
export const FC_Z0 = 800, FC_DZ = 200, FC_N = 15;
export function skiDays(cons, days, wxZ, n = 3) {
  const zs = [...Array(FC_N)].map((_, i) => FC_Z0 + i * FC_DZ), r1 = v => Math.round(v * 10) / 10;
  const inDay = (z, w) => (cons[z] || []).filter(x => x.n && x.time > w.from && x.time <= w.end);
  const ski = rows => rows.filter(x => { const h = parisHour(x.time); return h >= SKI_FROM && h <= SKI_TO; });
  const out = [];
  for (const w of days) {
    if (out.length === n) break;
    const ref = inDay(wxZ, w), sk = ski(ref); if (sk.length < 3) continue;
    const lines = ref.filter(x => (x.p || 0) >= 0.1 && x.line !== null && x.line !== undefined).map(x => x.line);
    const e = { d: w.d, date: w.key, wx: dayWx(ref), gust: Math.round(Math.max(...sk.map(x => x.gust || 0))), line: lines.length ? [Math.min(...lines), Math.max(...lines)].map(v => Math.round(v / 50) * 50) : null, t0: [], t1: [], cm: [] };
    for (const z of zs) {
      const rows = inDay(z, w), s = ski(rows).map(x => x.t);
      e.t0.push(r1(Math.min(...s))); e.t1.push(r1(Math.max(...s))); e.cm.push(r1(rows.reduce((a, x) => a + (x.cm || 0), 0)));
    }
    out.push(e);
  }
  return { z0: FC_Z0, dz: FC_DZ, days: out };
}

// Value at elevation z of an array given every dz from z0 (clamped at the ends)
export function atElev(v, z0, dz, z) {
  const i = (z - z0) / dz; if (i <= 0) return v[0]; if (i >= v.length - 1) return v.at(-1);
  const k = Math.floor(i); return v[k] + (v[k + 1] - v[k]) * (i - k);
}
// The village whose snow profile stands for a runs resort: the nearest to its front de neige [lon, lat]
export function villageFor(villages, at) {
  const d2 = v => at ? ((v.lon - at[0]) * Math.cos(v.lat * Math.PI / 180)) ** 2 + (v.lat - at[1]) ** 2 : 0;
  return villages.slice().sort((a, b) => d2(a) - d2(b))[0] || null;
}
// snowprofile.json of a village (base = the domain's data folder), null when missing or over 48 h old
const cache = {};
export function snowProfileOf(base, village) {
  const u = `${base}${village.dataDir}snowprofile.json?h=${Math.floor(Date.now() / HOUR)}`;
  return cache[u] ??= fetch(u).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(s => (Array.isArray(s.cm) && s.cm.length && Date.now() - Date.parse(s.time) < 48 * HOUR ? s : null)).catch(() => null);
}
export const depthAt = (s, z) => atElev(s.cm, s.z0, s.dz, z);

// Row of runs.json's sun grid for a date: the months given (15 Dec … 15 Apr), the nearest one
export function sunRow(meta, ms) {
  const doy = (m, d) => (Date.UTC(2026, m - 1, d) - Date.UTC(2026, 0, 1)) / 864e5; const t = new Date(ms), x = doy(t.getUTCMonth() + 1, t.getUTCDate());
  const gap = m => { const g = Math.abs(doy(m, 15) - x); return Math.min(g, 365 - g); };
  return meta.months.map((m, i) => [gap(m), i]).sort((a, b) => a[0] - b[0])[0][1];
}
