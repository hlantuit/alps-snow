// Station observations, one provider per data source (docs/plan-countries.md). A station is { id, src? } (src
// defaults to 'mf'); the browser and the Node scripts call the same providers with their own getJSON.
//   recent(get, id, hours)     -> [{ time, t, rr, hs, hn, ff, fxi, dd }] oldest first (browser: "now", 48 h)
//   snowDaily(get, ids, keys)  -> [{ station, time, hs }] at the 06 UTC readings `keys` ('YYYYMMDDHH')
//   hourly(get, id, sinceKey)  -> { 'YYYYMMDDHH': [T, RR1, HS, HN] } (scripts: climate, verification)
import { API, MF_RESOURCES } from './config.js';

const utcKey = k => Date.UTC(+k.slice(0, 4), +k.slice(4, 6) - 1, +k.slice(6, 8), +k.slice(8, 10));
const ms = v => (v !== null && v !== undefined ? v * 3.6 : null); // m/s -> km/h

// Météo-France hourly observations through the data.gouv.fr tabular API: one file per département, the first two digits
// of a station's number. An area may use stations of several départements, or French ones from across the border (its
// own `MF` is only the fallback for a département missing here).
const MF_DEPT = {
  '74': { latest: 'ecc5739f-2e98-4600-a1c4-79e05a7991c9', previous: '1932d367-8922-4eab-9faa-439ab4947753' },
  '73': { latest: '7c18ae09-a2bb-49f5-9f0d-990bc8df78ef', previous: '10fcc3fa-d8cf-4b5d-bdda-e758939defdf' },
  '38': { latest: '98414f57-6983-40a8-9d6d-2eecdd2b7807', previous: 'eb4773a8-04d6-4cd4-a09e-8c19d1bfd0d4' },
  '05': { latest: '053768ac-e0ce-4305-8d4a-c6d043ed5525', previous: '75e05a20-891b-457d-9f9d-958642494517' },
  '06': { latest: '1eb49075-5855-4390-a23f-0ecae7113fbd', previous: 'ab53afc4-ad61-482b-a1ec-1f5f34df2930' },
  '04': { latest: '7d9c4e73-68b8-4e93-97a6-0f94feb21e50', previous: '47b1abb6-bd3a-4f1b-993d-79ea8b499044' },
};
const mfFile = (id, kind) => (MF_DEPT[String(id).slice(0, 2)] || MF_RESOURCES)?.[kind];
// Daily files of a département that hold everything since `sinceDay` ('YYYYMMDD'). Their names change at New Year: "latest-2026-2027" takes the place of
// "latest-2025-2026", and "previous-1950-2025" can follow weeks later. A missing year is an error, never "no snow". Scripts only.
const MF_QUOT = 'https://meteofrance.s3.sbg.io.cloud.ovh.net/data/synchro_ftp/BASE/QUOT/';
export async function mfDailyFiles(dept, sinceDay, get = fetch) {
  const y = new Date().getUTCFullYear(), name = k => `${MF_QUOT}Q_${dept}_${k}_autres-parametres.csv.gz`, there = async k => { const r = await get(name(k), { method: 'HEAD' }); if (r.ok) return true; if (r.status === 404) return false; throw new Error(`${name(k)}: HTTP ${r.status}`); };
  const from = (await there(`latest-${y - 1}-${y}`)) ? y - 1 : y - 2, out = [name(`latest-${from}-${from + 1}`)];
  if (+sinceDay.slice(0, 4) >= from) return out;
  if (!(await there(`previous-1950-${from - 1}`))) throw new Error(`Météo-France has not published the daily files of ${from - 1} yet (département ${dept})`);
  return [name(`previous-1950-${from - 1}`), ...out];
}
const mf = {
  credit: { fr: 'Météo-France', en: 'Météo-France' },
  async recent(get, id, hours) {
    const u = new URL(`${API.tabular}/${mfFile(id, 'latest')}/data/`);
    u.searchParams.set('NUM_POSTE__exact', id); u.searchParams.set('AAAAMMJJHH__sort', 'desc');
    u.searchParams.set('page_size', String(Math.min(200, hours)));
    const j = await get(u.toString());
    return (j.data || []).map(r => ({ time: utcKey(String(r.AAAAMMJJHH)), t: r.T, rr: r.RR1, hs: r.NEIGETOT, hn: r.HNEIGEF, ff: ms(r.FF), fxi: ms(r.FXI), dd: r.DD })).reverse();
  },
  async snowDaily(get, ids, keys) {
    const files = {}; for (const id of ids) (files[mfFile(id, 'latest')] ??= []).push(id);
    const parts = await Promise.allSettled(Object.entries(files).map(([file, xs]) => mf.snowDailyIn(get, file, xs, keys)));
    if (parts.every(p => p.status === 'rejected')) throw parts[0]?.reason || new Error('no station');
    return parts.flatMap(p => p.value || []);
  },
  // Many stations are read at 07 UTC on some days: that reading stands in for a missing 06 UTC one, under the 06 UTC time
  async snowDailyIn(get, file, ids, keys) {
    const next = k => new Date(utcKey(k) + 3600e3).toISOString().slice(0, 13).replace(/[-T]/g, '');
    const keyFor = new Map(keys.flatMap(k => [[next(k), k], [k, k]]));
    const page = n => {
      const u = new URL(`${API.tabular}/${file}/data/`);
      u.searchParams.set('NUM_POSTE__in', ids.join(',')); u.searchParams.set('AAAAMMJJHH__in', [...keyFor.keys()].join(',')); u.searchParams.set('NEIGETOT__isnotnull', '');
      u.searchParams.set('page_size', '200'); u.searchParams.set('page', String(n));
      return get(u.toString());
    };
    const first = await page(1);
    const pages = Math.min(5, Math.ceil(((first.meta && first.meta.total) || 0) / 200));
    const rest = await Promise.all([...Array(Math.max(0, pages - 1))].map((_, i) => page(i + 2).catch(() => ({ data: [] }))));
    const out = new Map();
    for (const r of [first, ...rest].flatMap(j => j.data || [])) {
      const at = String(r.AAAAMMJJHH), k = keyFor.get(at); if (!k || r.NEIGETOT === null || r.NEIGETOT === undefined) continue;
      const id = `${r.NUM_POSTE} ${k}`; if (at === k || !out.has(id)) out.set(id, { station: String(r.NUM_POSTE), time: utcKey(k), hs: r.NEIGETOT });
    }
    return [...out.values()];
  },
  async hourly(get, id, sinceKey, log = () => {}) {
    const rows = {};
    for (const rid of [mfFile(id, 'previous'), mfFile(id, 'latest')]) {
      const u = new URL(`${API.tabular}/${rid}/data/`);
      u.searchParams.set('NUM_POSTE__exact', id); u.searchParams.set('AAAAMMJJHH__greater', sinceKey); u.searchParams.set('page_size', '200');
      let next = u.toString(); let pages = 0;
      while (next) {
        const j = await get(next);
        for (const d of j.data || []) rows[String(d.AAAAMMJJHH)] = [d.T, d.RR1, d.NEIGETOT, d.HNEIGEF];
        next = j.links && j.links.next ? j.links.next : null; pages++;
      }
      log(`station ${id} resource ${rid.slice(0, 8)}: ${pages} pages`);
    }
    return rows;
  },
  // daily snow depth at 06 UTC (NEIGETOT06) from the daily climatological files per département (data.gouv.fr
  // "Données climatologiques de base - quotidiennes", open licence), since `sinceDay` ('YYYYMMDD'); scripts only
  daily06Source: 'Météo-France daily snow depth at 06 UTC (NEIGETOT06), daily climatological files per département, data.gouv.fr',
  async daily06(ids, sinceDay, log = () => {}) {
    const want = new Set(ids.map(String)); const rows = [];
    const files = (await Promise.all([...new Set([...want].map(id => id.slice(0, 2)))].map(d => mfDailyFiles(d, sinceDay)))).flat();
    for (const f of files) {
      const r = await fetch(f); if (!r.ok) throw new Error(`${f}: HTTP ${r.status}`);
      const text = await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).text();
      const lines = text.split('\n'); const head = lines[0].split(';');
      const c = n => head.indexOf(n); const iP = c('NUM_POSTE'), iD = c('AAAAMMJJ'), iH = c('NEIGETOT06'), iQ = c('QNEIGETOT06');
      if (iP < 0 || iD < 0 || iH < 0) throw new Error(`${f}: unexpected columns`);
      let n = 0;
      for (let i = 1; i < lines.length; i++) {
        const v = lines[i].split(';'); if (!want.has(v[iP])) continue;
        const d = v[iD]; if (!d || d < sinceDay) continue;
        const hs = v[iH] === undefined || v[iH].trim() === '' ? null : +v[iH].replace(',', '.');
        if (hs === null || !Number.isFinite(hs) || hs < 0 || hs > 600) continue;
        if (iQ >= 0 && v[iQ] && v[iQ].trim() === '0') continue; // quality code 0 = rejected
        rows.push({ station: v[iP], time: Date.UTC(+d.slice(0, 4), +d.slice(4, 6) - 1, +d.slice(6, 8), 6), hs }); n++;
      }
      log(f, n, 'rows');
    }
    return rows;
  },
};

// ---------- Sources the browser cannot read whole (no CORS, or 1 MB per station): scripts/update-obs.mjs bakes the
// last days of each such station into data/obs.json { fetched, stations: { 'src:id': { hourly: [...], daily06: [...] } } };
// the browser reads that file (setBaked) and, where the source allows it, adds the live last hours on top.
let bakedUrl = null, bakedP = null;
export function setBaked(url) { bakedUrl = url; bakedP = null; }
const baked = get => (bakedP ??= (bakedUrl ? get(bakedUrl) : Promise.reject(new Error('no baked obs'))).catch(e => { bakedP = null; throw e; }));
const bakedRows = async (get, src, id, part) => ((await baked(get)).stations?.[`${src}:${id}`]?.[part]) || [];
const bakedSnow = async (get, src, ids, keys) => {
  const want = new Set(keys.map(utcKey)); const out = [];
  for (const id of ids) for (const r of await bakedRows(get, src, id, 'daily06')) if (want.has(r.time) && r.hs !== null) out.push({ station: String(id), time: r.time, hs: r.hs });
  return out;
};
const keyOf = t => new Date(t).toISOString().slice(0, 13).replace(/[-T]/g, ''); // UTC ms -> 'YYYYMMDDHH'
const HOUR = 3600e3;
const text = async url => { const r = await fetch(url); if (!r.ok) throw new Error(`${url}: HTTP ${r.status}`); return r.text(); };
const memo = new Map(); const textOnce = url => { if (!memo.has(url)) memo.set(url, text(url).catch(e => { memo.delete(url); throw e; })); return memo.get(url); };
const num = v => (v === undefined || v === null || v === '' ? null : (Number.isFinite(+v) ? +v : null));
// snow depth: a few cm below zero is the sensor's noise over bare ground (0); far below is an error
const depth = v => { const x = num(v); return x === null ? null : (x < -5 ? null : Math.max(0, x)); };
function table(txt, sep) {
  const lines = txt.trim().split(/\r?\n/); const head = lines[0].split(sep);
  return lines.slice(1).map(l => { const v = l.split(sep); const o = {}; head.forEach((k, i) => { o[k] = v[i]; }); return o; });
}
// hourly records -> the scripts' { 'YYYYMMDDHH': [T, RR1, HS, HN] }
const toKeyed = (rows, sinceKey) => Object.fromEntries(rows.filter(r => keyOf(r.time) > sinceKey).map(r => [keyOf(r.time), [r.t, r.rr, r.hs, r.hn ?? null]]));
const daily06Of = rows => rows.filter(r => new Date(r.time).getUTCHours() === 6 && r.hs !== null).map(r => ({ time: r.time, hs: r.hs, hn: r.hn ?? null }));

// MeteoSwiss SwissMetNet automatic stations (open government data, CC BY 4.0, "Source: MeteoSwiss"; CORS open).
// Files per station: _t_ 10 min, _h_ hourly; _now (today), _recent (1 Jan to yesterday), _historical_2020-2029.
// Times are UTC and mark the START of the interval: an hourly row at 05:00 covers 05-06 UTC and goes to key ...06
// (Météo-France keys mark the end of the hour). 10-min rows are summed into the hour they end in.
const SMN = 'https://data.geo.admin.ch/ch.meteoschweiz.ogd-smn/';
const chTime = s => Date.UTC(+s.slice(6, 10), +s.slice(3, 5) - 1, +s.slice(0, 2), +s.slice(11, 13), +s.slice(14, 16));
const smnFile = (id, kind) => `${SMN}${id.toLowerCase()}/ogd-smn_${id.toLowerCase()}_${kind}.csv`;
const smnHourly = txt => table(txt, ';').map(r => ({ time: chTime(r.reference_timestamp) + HOUR, t: num(r.tre200h0), rr: num(r.rre150h0), hs: depth(r.htoauths), hn: null,
  ff: ms(num(r.fkl010h0)), fxi: ms(num(r.fkl010h1)), dd: num(r.dkl010h0) }));
function smnTenMin(txt) { // 10-min rows -> hourly records for every complete hour (T, HS, wind: last value; RR: sum)
  const by = new Map();
  for (const r of table(txt, ';')) {
    const t0 = chTime(r.reference_timestamp); const end = Math.floor(t0 / HOUR) * HOUR + HOUR;
    const h = by.get(end) || { time: end, n: 0, rr: null };
    const rr = num(r.rre150z0); if (rr !== null) h.rr = (h.rr || 0) + rr; h.n++;
    if (t0 + 600e3 === end) Object.assign(h, { t: num(r.tre200s0), hs: depth(r.htoauts0), ff: ms(num(r.fkl010z0)), fxi: ms(num(r.fkl010z1)), dd: num(r.dkl010z0) });
    by.set(end, h);
  }
  return [...by.values()].filter(h => h.n === 6).map(({ n, ...h }) => ({ hn: null, ...h }));
}
async function smnRows(id, sinceMs) {
  const y0 = Date.UTC(new Date().getUTCFullYear(), 0, 1);
  const files = [...(sinceMs < y0 ? ['h_historical_2020-2029'] : []), 'h_recent'];
  const rows = (await Promise.all(files.map(f => textOnce(smnFile(id, f)).then(smnHourly)))).flat();
  const last = rows.length ? rows[rows.length - 1].time : 0;
  const now = await textOnce(smnFile(id, 't_now')).then(smnTenMin).catch(() => []);
  return [...rows, ...now.filter(r => r.time > last)].filter(r => r.time > sinceMs);
}
const meteoswiss = {
  credit: { fr: 'MétéoSuisse', en: 'MeteoSwiss' },
  async recent(get, id, hours) {
    const rows = await bakedRows(get, 'meteoswiss', id, 'hourly');
    const last = rows.length ? rows[rows.length - 1].time : 0;
    const live = await fetch(smnFile(id, 't_now')).then(r => (r.ok ? r.text() : '')).then(t => (t ? smnTenMin(t) : [])).catch(() => []);
    const all = [...rows, ...live.filter(r => r.time > last)];
    return all.filter(r => r.time > Date.now() - hours * HOUR);
  },
  snowDaily: (get, ids, keys) => bakedSnow(get, 'meteoswiss', ids, keys),
  async hourly(get, id, sinceKey, log = () => {}) {
    const rows = await smnRows(id, utcKey(sinceKey)); log(`station ${id} (MeteoSwiss): ${rows.length} hours`);
    return toKeyed(rows, sinceKey);
  },
  daily06Source: 'MeteoSwiss SwissMetNet hourly snow depth at 06 UTC (htoauths), opendata.swiss, CC BY 4.0',
  async daily06(ids, sinceDay, log = () => {}) {
    const since = Date.UTC(+sinceDay.slice(0, 4), +sinceDay.slice(4, 6) - 1, +sinceDay.slice(6, 8));
    const out = [];
    for (const id of ids) { const d = daily06Of(await smnRows(id, since)); log(`${id} (MeteoSwiss)`, d.length, 'rows'); out.push(...d.map(r => ({ station: String(id), time: r.time, hs: r.hs }))); }
    return out;
  },
  async bake(id) { const rows = await smnRows(id, Date.now() - 100 * 24 * HOUR); return { hourly: rows.filter(r => r.time > Date.now() - 8 * 24 * HOUR), daily06: daily06Of(rows) }; },
};

// SLF IMIS stations (WSL Institute for Snow and Avalanche Research SLF, CC BY 4.0; no CORS: baked). 30-min records:
// air temperature, snow depth, wind; no precipitation. Daily new snow HN_1D (modelled by SLF from HS) from daily-snow,
// put on the 06 UTC hour of its day. History: one CSV per station since the station began (large: scripts only).
const IMIS = 'https://measurement-api.slf.ch/public/api/imis/';
const imisRec = r => ({ time: Date.parse(r.measure_date.replace(' ', 'T').replace('+00:00', 'Z')), t: num(r.TA_30MIN_MEAN), hs: depth(r.HS),
  ff: ms(num(r.VW_30MIN_MEAN)), fxi: ms(num(r.VW_30MIN_MAX)), dd: num(r.DW_30MIN_MEAN) });
const onHour = recs => recs.filter(r => Number.isFinite(r.time) && r.time % HOUR === 0).map(r => ({ ...r, rr: null, hn: null }));
async function imisHn(id, days) {
  const j = JSON.parse(await textOnce(`${IMIS}daily-snow?period_in_days=${days}`));
  const m = new Map();
  for (const r of j) if (r.station_code === id && r.HN_1D !== null && r.HN_1D !== undefined) m.set(Date.parse(r.measure_date.slice(0, 10) + 'T06:00:00Z'), +r.HN_1D);
  return m;
}
async function imisRows(id, sinceMs) {
  let recs;
  if (Date.now() - sinceMs <= 7 * 24 * HOUR) recs = JSON.parse(await textOnce(`${IMIS}station/${id}/measurements?period_in_days=7`)).map(imisRec);
  else recs = table(await textOnce(`https://measurement-data.slf.ch/imis/data/by_station/${id}.csv`), ',').map(imisRec);
  const rows = onHour(recs).filter(r => r.time > sinceMs);
  const hn = await imisHn(id, 7).catch(() => new Map());
  for (const r of rows) if (hn.has(r.time)) r.hn = hn.get(r.time);
  return rows;
}
const slf = {
  credit: { fr: 'SLF', en: 'SLF' },
  recent: async (get, id, hours) => (await bakedRows(get, 'slf', id, 'hourly')).filter(r => r.time > Date.now() - hours * HOUR),
  snowDaily: (get, ids, keys) => bakedSnow(get, 'slf', ids, keys),
  async hourly(get, id, sinceKey, log = () => {}) {
    const rows = await imisRows(id, utcKey(sinceKey)); log(`station ${id} (SLF IMIS): ${rows.length} hours`);
    return toKeyed(rows, sinceKey);
  },
  daily06Source: 'SLF IMIS snow depth at 06 UTC, WSL Institute for Snow and Avalanche Research SLF, CC BY 4.0',
  async daily06(ids, sinceDay, log = () => {}) {
    const since = Date.UTC(+sinceDay.slice(0, 4), +sinceDay.slice(4, 6) - 1, +sinceDay.slice(6, 8));
    const out = [];
    for (const id of ids) { const d = daily06Of(await imisRows(id, since)); log(`${id} (SLF)`, d.length, 'rows'); out.push(...d.map(r => ({ station: String(id), time: r.time, hs: r.hs }))); }
    return out;
  },
  // the API serves 7 days at most: the 100 days of 06 UTC depths are kept from the previous bake (update-obs merges
  // them); only the first bake reads the station's history CSV (tens of MB)
  async bake(id, prev) {
    const week = await imisRows(id, Date.now() - 7 * 24 * HOUR);
    const have = (prev?.daily06 || []).length;
    const long = have >= 20 ? week : await imisRows(id, Date.now() - 100 * 24 * HOUR).catch(() => week);
    return { hourly: week, daily06: daily06Of(long === week ? week : [...long.filter(r => r.time < week[0]?.time), ...week]) };
  },
};

// GeoSphere Austria (national weather service, open data CC BY 4.0, CORS open, 5 requests/s and 240/hour per client):
// hourly climate series "klima-v2-1h" (tl air temperature, rr precipitation, sh snow depth, ff/ffx wind and gust in
// m/s, dd direction), from the 1950s to about an hour ago. Times mark the END of the hour (checked against the 10-min
// TAWES sums), like the Météo-France keys. Ids are the klima-v2 station ids (not the TAWES ids). No new-snow series.
const GS = 'https://dataset.api.hub.geosphere.at/v1/station/historical/klima-v2-1h';
const gsIso = t => new Date(t).toISOString().slice(0, 16);
async function gsText(url) {
  for (let i = 0; i < 4; i++) {
    const r = await fetch(url);
    if (r.status === 429) { await new Promise(res => setTimeout(res, 15000 * (i + 1))); continue; } // per-hour quota
    if (!r.ok) throw new Error(`${url}: HTTP ${r.status}`);
    return r.text();
  }
  throw new Error(`${url}: rate limited`);
}
async function gsRows(id, sinceMs, untilMs = Date.now() + HOUR, params = 'tl,rr,sh,ff,ffx,dd') {
  const txt = await gsText(`${GS}?parameters=${params}&station_ids=${id}&start=${gsIso(sinceMs)}&end=${gsIso(untilMs)}&output_format=csv`);
  const rows = table(txt, ',').map(r => ({ time: Date.parse(r.time.replace('+00:00', 'Z')), t: num(r.tl), rr: num(r.rr), hs: depth(r.sh), hn: null,
    ff: ms(num(r.ff)), fxi: ms(num(r.ffx)), dd: num(r.dd) })).filter(r => Number.isFinite(r.time));
  // the series ends with empty hours not yet delivered: drop them
  while (rows.length && [rows.at(-1).t, rows.at(-1).rr, rows.at(-1).hs, rows.at(-1).ff].every(v => v === null)) rows.pop();
  return rows;
}
const geosphere = {
  credit: { fr: 'GeoSphere Austria', en: 'GeoSphere Austria' },
  recent: async (get, id, hours) => gsRows(id, Date.now() - hours * HOUR),
  async snowDaily(get, ids, keys) {
    if (!keys.length) return [];
    const times = keys.map(utcKey); const want = new Set(times);
    const lo = Math.min(...times) - HOUR, hi = Math.max(...times) + HOUR; const out = [];
    for (const id of ids) {
      const rows = await gsRows(id, lo, hi, 'sh').catch(() => []);
      for (const r of rows) if (want.has(r.time) && r.hs !== null) out.push({ station: String(id), time: r.time, hs: r.hs });
    }
    return out;
  },
  async hourly(get, id, sinceKey, log = () => {}) {
    const rows = await gsRows(id, utcKey(sinceKey)); log(`station ${id} (GeoSphere Austria): ${rows.length} hours`);
    return toKeyed(rows, sinceKey);
  },
  daily06Source: 'GeoSphere Austria hourly snow depth at 06 UTC (klima-v2-1h, sh), data.hub.geosphere.at, CC BY 4.0',
  async daily06(ids, sinceDay, log = () => {}) {
    const since = Date.UTC(+sinceDay.slice(0, 4), +sinceDay.slice(4, 6) - 1, +sinceDay.slice(6, 8));
    const out = [];
    for (const id of ids) { const d = daily06Of(await gsRows(id, since, Date.now() + HOUR, 'sh')); log(`${id} (GeoSphere)`, d.length, 'rows'); out.push(...d.map(r => ({ station: String(id), time: r.time, hs: r.hs }))); }
    return out;
  },
};

// ---------- Italy: one regional service per province / region, each with its own format ----------
// Local wall-clock time in Italy -> UTC ms (Europe/Rome, CET/CEST)
const romeFmt = typeof Intl !== 'undefined' ? new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Rome', hour12: false, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }) : null;
function romeToUtc(s) { // 'YYYY-MM-DDTHH:MM[:SS]'
  const [y, mo, d, h, mi] = [s.slice(0, 4), s.slice(5, 7), s.slice(8, 10), s.slice(11, 13), s.slice(14, 16)].map(Number);
  const naive = Date.UTC(y, mo - 1, d, h, mi);
  for (const off of [1, 2]) {
    const t = naive - off * HOUR; const p = Object.fromEntries(romeFmt.formatToParts(new Date(t)).map(x => [x.type, x.value]));
    if (+p.hour % 24 === h && +p.minute === mi && +p.day === d) return t;
  }
  return naive - HOUR;
}
const romeKey = t => { const p = Object.fromEntries(romeFmt.formatToParts(new Date(t)).map(x => [x.type, x.value])); return `${p.year}${p.month}${p.day}${String(+p.hour % 24).padStart(2, '0')}${p.minute}`; };
// sub-hourly records { time, t, rr, hs, ff, fxi, dd } -> hourly records ending on the hour: precipitation summed over
// the hour, the other values the last record of the hour, gust = highest gust (or wind) of the hour
function toHourly(recs, now = Date.now()) {
  const by = new Map();
  for (const r of [...recs].sort((a, b) => a.time - b.time)) {
    if (!Number.isFinite(r.time)) continue;
    const end = Math.ceil(r.time / HOUR) * HOUR; const h = by.get(end) || { time: end, t: null, rr: null, hs: null, hn: null, ff: null, fxi: null, dd: null };
    if (r.rr !== null && r.rr !== undefined) h.rr = Math.round(((h.rr || 0) + r.rr) * 10) / 10;
    for (const k of ['t', 'hs', 'ff', 'dd']) if (r[k] !== null && r[k] !== undefined) h[k] = r[k];
    const g = r.fxi ?? r.ff; if (g !== null && g !== undefined) h.fxi = Math.max(h.fxi ?? 0, g);
    by.set(end, h);
  }
  return [...by.values()].filter(h => h.time <= now);
}
// baked providers keep a week of hourly rows across bakes (their sources serve one to three days)
const keepWeek = (rows, prev) => {
  const m = new Map((prev?.hourly || []).map(r => [r.time, r])); for (const r of rows) m.set(r.time, r);
  return [...m.values()].filter(r => r.time > Date.now() - 8 * 24 * HOUR).sort((a, b) => a.time - b.time);
};
const bakedProvider = (src, credit, rows, note) => ({
  credit, note,
  recent: async (get, id, hours) => (await bakedRows(get, src, id, 'hourly')).filter(r => r.time > Date.now() - hours * HOUR),
  snowDaily: (get, ids, keys) => bakedSnow(get, src, ids, keys),
  async hourly(get, id, sinceKey, log = () => {}) { const r = await rows(id); log(`station ${id} (${credit.en}): ${r.length} hours`); return toKeyed(r, sinceKey); },
  daily06Source: `${credit.en} snow depth at 06 UTC (only the days the service still serves; the bakes keep 100 days)`,
  async daily06(ids, sinceDay, log = () => {}) { const out = []; for (const id of ids) { const d = daily06Of(await rows(id).catch(() => [])); log(`${id} (${credit.en})`, d.length, 'rows'); out.push(...d.map(r => ({ station: String(id), time: r.time, hs: r.hs }))); } return out; },
  async bake(id, prev) { const r = await rows(id); if (!r.length) throw new Error('no data'); const hourly = keepWeek(r, prev); return { hourly, daily06: daily06Of(hourly) }; },
});

// ---------- Germany: Deutscher Wetterdienst open data (opendata.dwd.de, CC BY 4.0, "Quelle: Deutscher Wetterdienst";
// no CORS: baked). Station ids are the DWD climate ids ('01550'). Recent hours: the POI observation files (one CSV per
// station, WMO-like POI id, last ~25 hours, UTC, decimal comma, '---' = missing): temperature, precipitation of the
// last hour, snow depth (cm, morning reading), new snow, wind and gust (km/h). Scripts: the CDC "recent" hourly zips
// (last ~500 days: TU temperature, RR precipitation; MESS_DATUM = UTC, precipitation summed over the hour ending there)
// and the daily KL zip for the snow depth (SHK_TAG, morning reading, taken as 06 UTC).
const DWD_POI = { '01550': '10963', '05792': '10961' }; // Garmisch-Partenkirchen, Zugspitze
const DWD_CDC = 'https://opendata.dwd.de/climate_environment/CDC/observations_germany/climate/';
const dwdNum = v => (v === undefined || v === '---' || v === '' ? null : num(v.replace(',', '.')));
async function dwdPoiRows(id) {
  const poi = DWD_POI[id]; if (!poi) throw new Error(`no DWD POI id for station ${id}`);
  const lines = (await text(`https://opendata.dwd.de/weather/weather_reports/poi/${poi}-BEOB.csv`)).trim().split(/\r?\n/);
  const head = lines[0].split(';'); const c = n => head.indexOf(n);
  const iT = c('dry_bulb_temperature_at_2_meter_above_ground'), iR = c('precipitation_amount_last_hour'), iH = c('total_snow_depth'), iN = c('depth_of_new_snow'),
    iF = c('mean_wind_speed_during last_10_min_at_10_meters_above_ground'), iG = c('maximum_wind_speed_last_hour'), iD = c('mean_wind_direction_during_last_10 min_at_10_meters_above_ground');
  if (iT < 0 || iH < 0) throw new Error(`DWD POI ${poi}: unexpected columns`);
  return lines.slice(3).map(l => {
    const v = l.split(';'); const [d, mo, y] = v[0].split('.').map(Number); const [h, mi] = v[1].split(':').map(Number);
    return { time: Date.UTC(2000 + y, mo - 1, d, h, mi), t: dwdNum(v[iT]), rr: dwdNum(v[iR]), hs: depth(dwdNum(v[iH])), hn: dwdNum(v[iN]), ff: dwdNum(v[iF]), fxi: dwdNum(v[iG]), dd: dwdNum(v[iD]) };
  }).filter(r => Number.isFinite(r.time) && r.time % HOUR === 0).sort((a, b) => a.time - b.time);
}
// the 'produkt_*' file of a CDC zip (scripts only: Node's zlib)
async function dwdZip(url) {
  const r = await fetch(url); if (!r.ok) throw new Error(`${url}: HTTP ${r.status}`);
  const b = new Uint8Array(await r.arrayBuffer()); const dv = new DataView(b.buffer);
  let e = b.length - 22; while (e > 0 && dv.getUint32(e, true) !== 0x06054b50) e--;
  let p = dv.getUint32(e + 16, true); const n = dv.getUint16(e + 10, true);
  const { inflateRawSync } = await import('node:zlib');
  for (let i = 0; i < n; i++) {
    const method = dv.getUint16(p + 10, true), size = dv.getUint32(p + 20, true), nl = dv.getUint16(p + 28, true), xl = dv.getUint16(p + 30, true), cl = dv.getUint16(p + 32, true), off = dv.getUint32(p + 42, true);
    const name = new TextDecoder().decode(b.subarray(p + 46, p + 46 + nl));
    if (name.startsWith('produkt_')) {
      const start = off + 30 + dv.getUint16(off + 26, true) + dv.getUint16(off + 28, true); const data = b.subarray(start, start + size);
      return new TextDecoder('latin1').decode(method === 8 ? inflateRawSync(data) : data);
    }
    p += 46 + nl + xl + cl;
  }
  throw new Error(`${url}: no produkt file`);
}
const dwdTable = txt => table(txt.replace(/ +/g, ''), ';').map(o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, v === '-999' ? null : v])));
const dwdKeyTime = k => Date.UTC(+k.slice(0, 4), +k.slice(4, 6) - 1, +k.slice(6, 8), +(k.slice(8, 10) || 0));
async function dwdArchiveRows(id, sinceMs) {
  const [tu, rr] = await Promise.all([dwdZip(`${DWD_CDC}hourly/air_temperature/recent/stundenwerte_TU_${id}_akt.zip`), dwdZip(`${DWD_CDC}hourly/precipitation/recent/stundenwerte_RR_${id}_akt.zip`).catch(() => '')]);
  const by = new Map();
  for (const o of dwdTable(tu)) { const t = dwdKeyTime(o.MESS_DATUM); if (t > sinceMs) by.set(t, { time: t, t: num(o.TT_TU), rr: null, hs: null, hn: null }); }
  if (rr) for (const o of dwdTable(rr)) { const t = dwdKeyTime(o.MESS_DATUM); const h = by.get(t); if (h) h.rr = num(o.R1); }
  // the hourly tables have no snow depth: the daily morning reading goes on the 06 UTC hour (snow-day scores)
  const kl = await dwdZip(`${DWD_CDC}daily/kl/recent/tageswerte_KL_${id}_akt.zip`).catch(() => '');
  if (kl) for (const o of dwdTable(kl)) { const h = by.get(dwdKeyTime(o.MESS_DATUM) + 6 * HOUR); if (h && o.SHK_TAG !== null && o.SHK_TAG !== undefined) h.hs = depth(o.SHK_TAG); }
  return [...by.values()].sort((a, b) => a.time - b.time);
}
const dwd = { ...bakedProvider('dwd', { fr: 'Deutscher Wetterdienst', en: 'Deutscher Wetterdienst' }, dwdPoiRows),
  async hourly(get, id, sinceKey, log = () => {}) { const r = await dwdArchiveRows(id, utcKey(sinceKey)); log(`station ${id} (DWD, CDC recent hourly): ${r.length} hours`); return toKeyed(r, sinceKey); },
  daily06Source: 'Deutscher Wetterdienst daily snow depth (SHK_TAG, morning reading), CDC daily KL recent, CC BY 4.0',
  async daily06(ids, sinceDay, log = () => {}) {
    const since = dwdKeyTime(sinceDay); const out = [];
    for (const id of ids) {
      const rows = dwdTable(await dwdZip(`${DWD_CDC}daily/kl/recent/tageswerte_KL_${id}_akt.zip`)).filter(o => o.SHK_TAG !== null && o.SHK_TAG !== undefined)
        .map(o => ({ station: String(id), time: dwdKeyTime(o.MESS_DATUM) + 6 * HOUR, hs: depth(o.SHK_TAG) })).filter(r => r.time >= since && r.hs !== null);
      log(`${id} (DWD KL)`, rows.length, 'rows'); out.push(...rows);
    }
    return out;
  },
};

// South Tyrol: Provincia autonoma di Bolzano – Alto Adige, weather service (open data CC0, CORS open). 5 or 10-min
// series per sensor since years, times local with a CET / CEST label: LT air temperature, N precipitation (5 min),
// HS snow depth, WG wind and WG.BOE gust (m/s), WR direction. Read live by the page.
const BZ = 'https://geoservices.buergernetz.bz.it/services/meteo/v1/';
const BZ_SENSORS = { LT: 't', N: 'rr', HS: 'hs', WG: 'ff', 'WG.BOE': 'fxi', WR: 'dd' };
const bzTime = s => Date.parse(s.slice(0, 19) + (s.endsWith('CEST') ? '+02:00' : '+01:00'));
async function bzRows(get, id, sinceMs, untilMs = Date.now(), only = null) {
  const out = [];
  // the service answers a few weeks per request quickly: long periods go in 30-day pieces
  for (let a = sinceMs; a < untilMs; a += 30 * 24 * HOUR) {
    const b = Math.min(untilMs, a + 30 * 24 * HOUR);
    const parts = await Promise.all(Object.entries(BZ_SENSORS).filter(([s]) => !only || only.includes(s)).map(([s, k]) =>
      get(`${BZ}timeseries?station_code=${id}&sensor_code=${encodeURIComponent(s)}&date_from=${romeKey(a)}&date_to=${romeKey(b)}`).then(j => (Array.isArray(j) ? j : []).map(r => ({ time: bzTime(r.DATE), [k]: k === 'ff' || k === 'fxi' ? ms(num(r.VALUE)) : k === 'hs' ? depth(r.VALUE) : num(r.VALUE) }))).catch(() => [])));
    out.push(...parts.flat());
  }
  return toHourly(out);
}
const jsonGet = async url => { const r = await fetch(url); if (!r.ok) throw new Error(`${url}: HTTP ${r.status}`); return r.json(); };
const bz = {
  credit: { fr: 'Province de Bolzano', en: 'Province of Bolzano' },
  recent: (get, id, hours) => bzRows(jsonGet, id, Date.now() - hours * HOUR),
  async snowDaily(get, ids, keys) {
    if (!keys.length) return [];
    const times = keys.map(utcKey); const want = new Set(times); const out = [];
    for (const id of ids) for (const r of await bzRows(jsonGet, id, Math.min(...times) - HOUR, Math.max(...times) + HOUR, ['HS']).catch(() => [])) if (want.has(r.time) && r.hs !== null) out.push({ station: String(id), time: r.time, hs: r.hs });
    return out;
  },
  async hourly(get, id, sinceKey, log = () => {}) { const r = await bzRows(jsonGet, id, utcKey(sinceKey)); log(`station ${id} (Bolzano): ${r.length} hours`); return toKeyed(r, sinceKey); },
  daily06Source: 'Province of Bolzano weather service, snow depth at 06 UTC (HS), CC0',
  async daily06(ids, sinceDay, log = () => {}) {
    const since = Date.UTC(+sinceDay.slice(0, 4), +sinceDay.slice(4, 6) - 1, +sinceDay.slice(6, 8)); const out = [];
    for (const id of ids) { const d = daily06Of(await bzRows(jsonGet, id, since, Date.now(), ['HS'])); log(`${id} (Bolzano)`, d.length, 'rows'); out.push(...d.map(r => ({ station: String(id), time: r.time, hs: r.hs }))); }
    return out;
  },
};

// Trentino: Meteotrentino (open data CC BY 4.0), XML of the last ~36 h at 15 min: temperature, precipitation, snow
// depth, wind where measured. Times carry their offset (+01). Baked (one request per station per hour).
const TN_KEY = { air_temperature: 't', precipitation: 'rr', snow_depth: 'hs', wind_speed: 'ff', wind_gust: 'fxi', wind_direction: 'dd' };
async function tnRows(id) {
  const x = await text(`https://dati.meteotrentino.it/service.asmx/getLastDataOfMeteoStation?codice=${encodeURIComponent(id)}`);
  const recs = [];
  for (const m of x.matchAll(/<(\w+) UM="([^"]*)">\s*<date>([^<]+)<\/date>\s*<value>([^<]*)<\/value>/g)) {
    const k = TN_KEY[m[1]]; if (!k) continue;
    const t = Date.parse(m[3].replace(/([+-]\d\d)$/, '$1:00')); let v = k === 'hs' ? depth(m[4]) : num(m[4]);
    if ((k === 'ff' || k === 'fxi') && v !== null && /m\/s/.test(m[2])) v = ms(v);
    recs.push({ time: t, [k]: v });
  }
  return toHourly(recs);
}
const tn = bakedProvider('tn', { fr: 'Meteotrentino', en: 'Meteotrentino' }, tnRows);

// Veneto: ARPAV (open data CC BY 4.0): the last ~2.5 days of a station, every sensor (TARIA2M, PREC 5 min, NIVOM snow
// depth 30 min, VVENTO5M m/s, DVENTO5M), local times without offset. Baked.
const AV_KEY = { TARIA2M: 't', PREC: 'rr', NIVOM: 'hs', VVENTO5M: 'ff', DVENTO5M: 'dd' };
async function avRows(id) {
  const j = JSON.parse(await text(`https://api.arpa.veneto.it/REST/v1/meteo_meteogrammi_tabella?codseqst=${encodeURIComponent(id)}`));
  return toHourly((j.data || []).filter(r => AV_KEY[r.tipo]).map(r => { const k = AV_KEY[r.tipo]; return { time: romeToUtc(r.dataora), [k]: k === 'ff' ? ms(num(r.valore)) : k === 'hs' ? depth(r.valore) : num(r.valore) }; }));
}
// Scripts: ARPAV's hourly tables since 2010 (ambienteveneto.it "datiorari", HTML, one request per calendar year, ~8
// days behind): hourly mean air temperature and rain total, solar time (UTC+1), the hour labelled by its end
// ('02/01/2025 00' = midnight closing 1 Jan). No snow depth. Keyed by the station's temperature sensor id (from
// datiorari/getXmlStazioniOrari.php?anno=2026&sensore=TEMPMIN), not by codseqst: add a station here to verify it.
const AV_HOURLY = { 300000258: 2340, 300000164: 1737, 300000254: 2312, 300000158: 1701 };
async function avArchiveRows(id, sinceMs) {
  const cd = AV_HOURLY[id]; if (!cd) return avRows(id);
  const dmy = t => { const d = new Date(t + HOUR); return `${String(d.getUTCDate()).padStart(2, '0')}/${String(d.getUTCMonth() + 1).padStart(2, '0')}/${d.getUTCFullYear()}`; };
  const rows = [];
  for (let y = new Date(sinceMs).getUTCFullYear(); y <= new Date().getUTCFullYear(); y++) {
    const a = Math.max(sinceMs, Date.UTC(y, 0, 1)), b = Math.min(Date.now(), Date.UTC(y, 11, 31));
    const r = await fetch(`https://www.ambienteveneto.it/datiorari/datiSensOrari.php?cd=${cd}&an=${y}`, { method: 'POST',
      headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: `dinizio=${encodeURIComponent(dmy(a))}&dfine=${encodeURIComponent(dmy(b))}` });
    if (!r.ok) throw new Error(`ARPAV datiorari ${cd} ${y}: HTTP ${r.status}`);
    const html = await r.text();
    if (!/Temp\. aria[\s\S]*?Pioggia/.test(html)) throw new Error(`ARPAV datiorari ${cd} ${y}: columns not temperature, rain`);
    for (const m of html.matchAll(/<tr[^>]*>\s*<t[hd][^>]*>\s*(\d\d)\/(\d\d)\/(\d{4}) (\d\d)\s*<\/t[hd]>\s*<td[^>]*>([^<]*)<\/td>\s*<td[^>]*>([^<]*)<\/td>/g)) {
      const time = Date.UTC(+m[3], +m[2] - 1, +m[1], +m[4]) - HOUR;
      if (time > sinceMs) rows.push({ time, t: num(m[5].trim()), rr: num(m[6].trim()), hs: null, hn: null });
    }
  }
  rows.sort((p, q) => p.time - q.time); const last = rows.length ? rows[rows.length - 1].time : sinceMs;
  return [...rows, ...(await avRows(id)).filter(r => r.time > last)];
}
const arpav = { ...bakedProvider('arpav', { fr: 'ARPAV', en: 'ARPAV' }, avRows),
  async hourly(get, id, sinceKey, log = () => {}) { const r = await avArchiveRows(id, utcKey(sinceKey)); log(`station ${id} (ARPAV, hourly tables + realtime): ${r.length} hours`); return toKeyed(r, sinceKey); } };

// Piemonte: Arpa Piemonte "API realtime" (open data CC BY 4.0; no CORS): hourly rows of the last ~3.5 days, ISO
// times with offset, wind in km/h, snow_height in cm. Baked.
async function apRows(id) {
  const rows = [];
  for (let p = 1; p <= 5; p++) {
    const j = JSON.parse(await text(`https://utility.arpa.piemonte.it/api_realtime/data_pie?station_code=${encodeURIComponent(id)}&page_size=100&page=${p}`));
    for (const r of j.data || []) rows.push({ time: Date.parse(r.date), t: num(r.air_temperature), rr: num(r.cum_rain_1h), hs: depth(r.snow_height), hn: null, ff: num(r.wind), fxi: num(r.gust_of_wind), dd: num(r.wind_direction) });
    if (p >= (j.total_pages || 1)) break;
  }
  return rows.filter(r => Number.isFinite(r.time)).sort((a, b) => a.time - b.time);
}
const arpap = bakedProvider('arpap', { fr: 'Arpa Piemonte', en: 'Arpa Piemonte' }, apRows);

// Lombardia: ARPA Lombardia sensors on dati.lombardia.it (Socrata, CC0): one sensor per quantity, so a station id is
// 'T/P/HS[/wind]' sensor ids ('' where missing); 10-min values of the current month, solar time (UTC+1 all year),
// loaded in batches (often 6-12 h behind). Baked. Scripts also read the archive tables "dal 2021" (10 min, same
// sensors and times, half-yearly updates: 1 Jan 2021 to 1 Mar 2026 on 11 Dec 2026; the realtime table starts 12 May
// 2026, so mid-March to mid-May 2026 is missing) for the verification and climate series.
const AL = 'https://www.dati.lombardia.it/resource/';
const AL_ARCHIVE = { t: 'w9wd-u6jh', rr: 'pstb-pga6', hs: 'uqbu-tt6m' };
const alRec = keyOf => r => { const k = keyOf[r.idsensore]; return { time: Date.parse(r.data.slice(0, 19) + '+01:00'), [k]: k === 'ff' ? ms(num(r.valore)) : k === 'hs' ? depth(r.valore) : num(r.valore) }; };
async function alQuery(table, ids, since, okRow) { // Socrata pages of 50,000 rows
  const out = [];
  for (let off = 0; ; off += 50000) {
    const w = `idsensore in(${ids.map(x => `'${x}'`).join(',')}) AND data > '${since}'`;
    const j = JSON.parse(await text(`${AL}${table}.json?$where=${encodeURIComponent(w)}&$order=data,idsensore&$limit=50000&$offset=${off}`));
    out.push(...j.filter(okRow)); if (j.length < 50000) return out;
  }
}
async function alRows(id, sinceMs = Date.now() + HOUR - 4 * 24 * HOUR) {
  const [st, sp, sh, sw] = String(id).split('/'); const keyOf = { [st]: 't', [sp]: 'rr', [sh]: 'hs', [sw]: 'ff' };
  const ids = [st, sp, sh, sw].filter(Boolean);
  const since = new Date(sinceMs).toISOString().slice(0, 19);
  const j = await alQuery('647i-nhxk', ids, since, r => r.stato !== 'NA' && keyOf[r.idsensore] && +r.valore > -999);
  return toHourly(j.map(alRec(keyOf)));
}
async function alArchiveRows(id, sinceMs) {
  const [st, sp, sh] = String(id).split('/'); const keyOf = { [st]: 't', [sp]: 'rr', [sh]: 'hs' };
  const since = new Date(sinceMs + HOUR).toISOString().slice(0, 19); const recs = [];
  for (const [k, tbl] of Object.entries(AL_ARCHIVE)) {
    const sid = { t: st, rr: sp, hs: sh }[k]; if (!sid) continue;
    recs.push(...(await alQuery(tbl, [sid], since, r => +r.valore > -999 && (!r.stato || /^V/.test(r.stato)))).map(alRec(keyOf)));
  }
  const arch = toHourly(recs); const last = arch.length ? arch[arch.length - 1].time : sinceMs;
  return [...arch, ...(await alRows(id, Math.max(sinceMs, last))).filter(r => r.time > last)];
}
const arpal = { ...bakedProvider('arpal', { fr: 'ARPA Lombardia', en: 'ARPA Lombardia' }, alRows),
  async hourly(get, id, sinceKey, log = () => {}) { const r = await alArchiveRows(id, utcKey(sinceKey)); log(`station ${id} (ARPA Lombardia, archive + realtime): ${r.length} hours`); return toKeyed(r, sinceKey); } };

// Tyrol: stations of the avalanche warning service and the hydrographic service (open data of Land Tirol, CC BY 4.0,
// "Datenquelle: Land Tirol - data.tirol.gv.at"), one GeoJSON for all, renewed several times an hour. It holds the present
// value only, with its change over 24, 48 and 72 h: from these come the depths of the last mornings. A station's id is
// its `plot` (a wind mast may share it: the one with a snow depth counts). Baked. Snow depth only; the depth nearest 06 UTC is kept, another hour of the day only until there is one.
const TIROL = 'https://wiski.tirol.gv.at/lawine/produkte/ogd.geojson';
const tirol = {
  ...bakedProvider('tirol', { fr: 'Land Tirol', en: 'Land Tirol' }, async () => []),
  daily06Source: undefined,
  async daily06(ids, since, log = () => {}) { log(`${ids.length} stations of Land Tirol: no archive in the open file`); return []; },
  async bake(id, prev) {
    const f = JSON.parse(await textOnce(TIROL)).features.find(x => x.properties.plot === id && x.properties.HS !== null && x.properties.HS !== undefined); if (!f) throw new Error('no snow depth in the file');
    const p = f.properties, time = Date.parse(p.date), hs = depth(p.HS);
    if (hs === null || !Number.isFinite(time) || Date.now() - time > 24 * HOUR) throw new Error(`no snow depth since ${p.date}`);
    const had = new Set((prev?.daily06 || []).map(r => r.time)), daily06 = [];
    for (const [h, d] of [[0, 0], [24, num(p.HSD24)], [48, num(p.HSD48)], [72, num(p.HSD72)]]) {
      if (d === null) continue;
      const t = time - h * HOUR, six = Math.floor(t / (24 * HOUR)) * 24 * HOUR + 6 * HOUR, off = Math.abs(t - six);
      const v = Math.round(hs - d); if (v < 0 || v > 600 || (off > 0.6 * HOUR && had.has(six)) || six > Date.now()) continue;
      daily06.push({ time: six, hs: v, hn: null });
    }
    return { hourly: [{ time: Math.ceil(time / HOUR) * HOUR, t: num(p.LT), rr: null, hs, hn: null, ff: null, fxi: null, dd: null }], daily06 };
  },
};

export const PROVIDERS = { mf, meteoswiss, slf, geosphere, bz, tn, tirol, arpav, arpap, arpal, dwd };
export const srcOf = st => (st && typeof st === 'object' && st.src) || 'mf';
export const idOf = st => (st && typeof st === 'object' ? st.id : st);
export function provider(st) {
  const p = PROVIDERS[srcOf(st)];
  if (!p) throw new Error(`no observation provider '${srcOf(st)}' (station ${idOf(st)})`);
  return p;
}

// the provider's name for the texts ({ fr, en }), e.g. "Météo-France", "MeteoSwiss"
export const srcName = st => provider(st).credit;
