// Station observations, one provider per data source (docs/plan-countries.md). A station is { id, src? } (src
// defaults to 'mf'); the browser and the Node scripts call the same providers with their own getJSON.
//   recent(get, id, hours)     -> [{ time, t, rr, hs, hn, ff, fxi, dd }] oldest first (browser: "now", 48 h)
//   snowDaily(get, ids, keys)  -> [{ station, time, hs }] at the 06 UTC readings `keys` ('YYYYMMDDHH')
//   hourly(get, id, sinceKey)  -> { 'YYYYMMDDHH': [T, RR1, HS, HN] } (scripts: climate, verification)
import { API, MF_RESOURCES } from './config.js';

const utcKey = k => Date.UTC(+k.slice(0, 4), +k.slice(4, 6) - 1, +k.slice(6, 8), +k.slice(8, 10));
const ms = v => (v !== null && v !== undefined ? v * 3.6 : null); // m/s -> km/h

// Météo-France hourly observations through the data.gouv.fr tabular API (resource ids per département: area `MF`)
const mf = {
  credit: { fr: 'Météo-France', en: 'Météo-France' },
  async recent(get, id, hours) {
    const u = new URL(`${API.tabular}/${MF_RESOURCES.latest}/data/`);
    u.searchParams.set('NUM_POSTE__exact', id); u.searchParams.set('AAAAMMJJHH__sort', 'desc');
    u.searchParams.set('page_size', String(Math.min(200, hours)));
    const j = await get(u.toString());
    return (j.data || []).map(r => ({ time: utcKey(String(r.AAAAMMJJHH)), t: r.T, rr: r.RR1, hs: r.NEIGETOT, hn: r.HNEIGEF, ff: ms(r.FF), fxi: ms(r.FXI), dd: r.DD })).reverse();
  },
  async snowDaily(get, ids, keys) {
    const page = n => {
      const u = new URL(`${API.tabular}/${MF_RESOURCES.latest}/data/`);
      u.searchParams.set('NUM_POSTE__in', ids.join(',')); u.searchParams.set('AAAAMMJJHH__in', keys.join(','));
      u.searchParams.set('page_size', '200'); u.searchParams.set('page', String(n));
      return get(u.toString());
    };
    const first = await page(1);
    const pages = Math.min(5, Math.ceil(((first.meta && first.meta.total) || 0) / 200));
    const rest = await Promise.all([...Array(Math.max(0, pages - 1))].map((_, i) => page(i + 2).catch(() => ({ data: [] }))));
    return [first, ...rest].flatMap(j => j.data || []).filter(r => r.NEIGETOT !== null && r.NEIGETOT !== undefined)
      .map(r => ({ station: String(r.NUM_POSTE), time: utcKey(String(r.AAAAMMJJHH)), hs: r.NEIGETOT }));
  },
  async hourly(get, id, sinceKey, log = () => {}) {
    const rows = {};
    for (const rid of [MF_RESOURCES.previous, MF_RESOURCES.latest]) {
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
    const QUOT = 'https://meteofrance.s3.sbg.io.cloud.ovh.net/data/synchro_ftp/BASE/QUOT/';
    const want = new Set(ids.map(String)); const rows = [];
    const files = [...new Set([...want].map(id => id.slice(0, 2)))].flatMap(d => [`Q_${d}_previous-1950-2024_autres-parametres.csv.gz`, `Q_${d}_latest-2025-2026_autres-parametres.csv.gz`]);
    for (const f of files) {
      const r = await fetch(QUOT + f); if (!r.ok) throw new Error(`${f}: HTTP ${r.status}`);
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

export const PROVIDERS = { mf, meteoswiss, slf, geosphere };
export const srcOf = st => (st && typeof st === 'object' && st.src) || 'mf';
export const idOf = st => (st && typeof st === 'object' ? st.id : st);
export function provider(st) {
  const p = PROVIDERS[srcOf(st)];
  if (!p) throw new Error(`no observation provider '${srcOf(st)}' (station ${idOf(st)})`);
  return p;
}

// the provider's name for the texts ({ fr, en }), e.g. "Météo-France", "MeteoSwiss"
export const srcName = st => provider(st).credit;
