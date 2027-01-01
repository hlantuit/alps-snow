// What ties the weather to the runs: the forecast per elevation band of the
// next ski days, written into snowprofile.json by scripts/update-bulletin.mjs every hour and read by the run pages, and
// the snow depth at a run's elevation. Pure functions, no text: used by the weather app, the runs app and Node.
const HOUR = 3600e3;
const hourOf = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', hourCycle: 'h23', timeZone: 'Europe/Paris' });
export const parisHour = ms => +hourOf.format(new Date(ms));
export const SKI_FROM = 9, SKI_TO = 17;
// Rain worth a word (mm): the blend keeps the drops of the mildest models even when it is freezing
export const rainOf = x => (x.t > 0 ? x.rain || 0 : 0);

// Weather of a day (or of a part of it: smaller `wet`, mm) from the hourly consensus rows: 'sun' | 'part' | 'cloud' | 'snow' | 'rain' | 'mixed' | null
export function dayWx(rows, wet = 1) {
  if (!rows.length) return null;
  const PR = rows.reduce((a, x) => a + (x.p || 0), 0), RAIN = rows.reduce((a, x) => a + rainOf(x), 0);
  if (PR >= wet) { const f = 1 - RAIN / PR; // the rain as it is told everywhere else: none at 0 °C or below
    return f >= 0.7 ? 'snow' : f <= 0.3 ? 'rain' : 'mixed'; }
  const cloudy = rows.filter(x => x.cloudLow !== null && x.cloudLow !== undefined);
  let day = cloudy.filter(x => parisHour(x.time) >= 9 && parisHour(x.time) <= 17);
  if (!day.length) day = cloudy;
  if (!day.length) return null;
  // total cover from the three layers, assuming random overlap
  const c = day.reduce((a, x) => a + 100 * (1 - (1 - x.cloudLow / 100) * (1 - x.cloudMid / 100) * (1 - x.cloudHigh / 100)), 0) / day.length;
  return c < 30 ? 'sun' : c < 70 ? 'part' : 'cloud';
}

// Runs the "runs today" block ranks; the block is built only where there are MIN_RANKED of them (build-pages.mjs):
// where OpenStreetMap names few runs the lists would be empty or always the same
export const COLS = ['green', 'blue', 'red', 'black'], MIN_RANKED = 12;
export const rankable = r => !r.liaison && !!r.name && r.len >= 300 && COLS.includes(r.colour) && !/snow ?park|boarder ?cross|fun ?slope/i.test(r.name);

// Gusts at the top, km/h: from STRONG the high lifts may close (a rule of thumb, each resort decides), STORM = very strong
export const STRONG = 60, STORM = 80;
// Strongest gust at the top over some hourly rows (peak = the map of summit-wind.js); null without data
export const peakGust = (peak, rows) => { const v = peak ? rows.map(x => peak.get(x.time)).filter(x => x !== undefined) : []; return v.length ? Math.max(...v) : null; };

// How cold it feels at the top with the wind (the usual wind-chill formula), lowest of the rows; the mean wind is taken as the gust / 1.6. null without the gusts
export const FROST = -27; // from here bare skin can freeze within half an hour (Environment Canada)
export const chill = (peak, rows) => { const v = peak ? rows.filter(x => peak.get(x.time) !== undefined).map(x => { const w = Math.max(5, peak.get(x.time) / 1.6) ** 0.16; return 13.12 + 0.6215 * x.t - 11.37 * w + 0.3965 * x.t * w; }) : []; return v.length ? Math.min(...v) : null; };

// The next ski days: cons = { z: hourly consensus }, days = dayWindows(). Today counts until 3 ski hours are left.
// Kept small, as it is committed every hour for every village. t0 / t1 = lowest / highest temperature in ski hours at
// Z0 and Z1 (linear between: one lapse rate); cm = fresh snow of the calendar day (today: from now on) every 200 m from
// Z0 to Z1, as in the weather page's day strip, [] when none; wx = weather at the village and at the top (wz, m: rain
// below can be snow above), ski = the same from 9:00 to 17:00; gust (km/h) = in the village, peak = at the top (summit-wind.js), only when known; line (m) holds for the area.
const Z0 = 800, Z1 = 3600, DZ = 200;
export function skiDays(cons, days, base, top, n = 3, peak = null) {
  const r1 = v => Math.round(v * 10) / 10, band = z => Math.max(400, Math.min(3600, Math.round(z / 100) * 100));
  const inDay = (z, w) => (cons[z] || []).filter(x => x.n && x.time > w.from && x.time <= w.end);
  const ski = rows => rows.filter(x => { const h = parisHour(x.time); return h >= SKI_FROM && h <= SKI_TO; });
  const out = [];
  for (const w of days) {
    if (out.length === n) break;
    const ref = inDay(band(base), w), sk = ski(ref); if (sk.length < 3) continue; const pk = peakGust(peak, sk);
    const lines = ref.filter(x => (x.p || 0) >= 0.1 && x.line !== null && x.line !== undefined).map(x => x.line);
    const ends = [Z0, Z1].map(z => ski(inDay(z, w)).map(x => x.t)), cm = [];
    for (let z = Z0; z <= Z1; z += DZ) cm.push(r1(inDay(z, w).reduce((a, x) => a + (x.cm || 0), 0)));
    out.push({ d: w.d, date: w.key, wx: [dayWx(ref), dayWx(inDay(band(top), w))], ski: [dayWx(sk), dayWx(ski(inDay(band(top), w)))], gust: Math.round(Math.max(...sk.map(x => x.gust || 0))), ...(pk === null ? {} : { peak: Math.round(pk) }),
      line: lines.length ? [Math.min(...lines), Math.max(...lines)].map(v => Math.round(v / 50) * 50) : null,
      t0: ends.map(v => r1(Math.min(...v))), t1: ends.map(v => r1(Math.max(...v))), cm: cm.some(v => v >= 0.5) ? cm : [] });
  }
  return { z: [Z0, Z1], wz: [band(base), band(top)], days: out };
}
// Value of t0, t1 or cm at elevation z; weather at elevation z (the nearer of village and top)
export const fcAt = (fc, v, z) => (v.length ? atElev(v, fc.z[0], (fc.z[1] - fc.z[0]) / (v.length - 1), z) : 0);
// in the hours people ski (a day of snow at night and sun after nine is a sunny one); whole = the whole day; old files have the whole day only
export const wxAt = (fc, d, z, whole = false) => (whole ? d.wx : d.ski || d.wx)[Math.abs(z - fc.wz[0]) < Math.abs(z - fc.wz[1]) ? 0 : 1];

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
