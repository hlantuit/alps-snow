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

export const PROVIDERS = { mf };
export const srcOf = st => (st && typeof st === 'object' && st.src) || 'mf';
export const idOf = st => (st && typeof st === 'object' ? st.id : st);
export function provider(st) {
  const p = PROVIDERS[srcOf(st)];
  if (!p) throw new Error(`no observation provider '${srcOf(st)}' (station ${idOf(st)})`);
  return p;
}
