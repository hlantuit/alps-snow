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
};

export const PROVIDERS = { mf };
export const srcOf = st => (st && typeof st === 'object' && st.src) || 'mf';
export const idOf = st => (st && typeof st === 'object' ? st.id : st);
export function provider(st) {
  const p = PROVIDERS[srcOf(st)];
  if (!p) throw new Error(`no observation provider '${srcOf(st)}' (station ${idOf(st)})`);
  return p;
}
