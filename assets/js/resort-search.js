// Resort search shared by the header menu (site.js) and the home page (home.js). An item: n name of the page, d its ski
// area, r region, t towns shown, x other names, c country names in every language, k km of runs.
export const fold = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/ß/g, 'ss').replace(/[’'`–-]/g, ' ').replace(/\s+/g, ' ');
// "Saint-Moritz" = "St. Moritz" = "Sankt Moritz"; "Soelden" = "Sölden" (both spellings of an umlaut are kept)
const norm = s => fold(s).replace(/\b(saint|sankt|st)\b\.?/g, 'st');
const both = s => { const a = norm(s), b = norm(s.replace(/ä/gi, 'ae').replace(/ö/gi, 'oe').replace(/ü/gi, 'ue')); return a === b ? [a] : [a, b]; };
const level = (names, q) => { // 0 starts with the query, 1 a word of it does, 2 contains it
  let best = 9, at = -1;
  names.forEach((s, i) => { for (const f of both(s)) { const l = f.startsWith(q) ? 0 : f.includes(' ' + q) ? 1 : f.includes(q) ? 2 : 9; if (l < best) { best = l; at = i; } } });
  return [best, at];
};
// The items matching the text, best first: by name, then by town, ski area, region or country; larger areas first when
// equal. `hit`: the town that matched, to be shown as the title ("Verbier", page 4 Vallées).
export function searchResorts(items, text) {
  const q = norm(text).trim(); if (!q) return [];
  const out = [];
  for (const e of items) {
    const towns = [...(e.t || []), ...(e.x || [])];
    const [n] = level([e.n], q), [t, i] = level(towns, q), [d] = level([e.d || ''], q), [r] = level([e.r || '', e.c || ''], q);
    let s = Math.min(n < 9 ? n * 10 : 99, t < 9 ? t * 10 + 2 + (i >= (e.t || []).length ? 2 : 0) : 99, d < 9 ? d * 10 + 5 : 99, r < 9 ? 40 + r : 99);
    if (s === 99 && q.includes(' ')) { const all = ' ' + [e.n, e.d, e.r, e.c, ...towns].filter(Boolean).flatMap(both).join(' '); if (q.split(' ').every(w => all.includes(' ' + w))) s = 60; }
    if (s < 99) out.push({ ...e, hit: t < 9 && t < n && t * 10 + 2 <= s ? towns[i] : null, s });
  }
  return out.sort((a, b) => a.s - b.s || (b.k || 0) - (a.k || 0) || a.n.localeCompare(b.n));
}
// Resorts opened lately on this device (ids of village pages, newest first), kept in the browser only
const KEY = 'alps-snow.recent';
export const recent = () => { try { const v = JSON.parse(localStorage.getItem(KEY)); return Array.isArray(v) ? v.filter(x => typeof x === 'string') : []; } catch { return []; } };
export const remember = id => { try { localStorage.setItem(KEY, JSON.stringify([id, ...recent().filter(x => x !== id)].slice(0, 6))); } catch { /* private mode */ } };
// Resorts starred by the visitor ("My resorts"), kept in the browser only, in the order they were added
const FKEY = 'alps-snow.favs';
export const favs = () => { try { const v = JSON.parse(localStorage.getItem(FKEY)); return Array.isArray(v) ? v.filter(x => typeof x === 'string') : []; } catch { return []; } };
export const toggleFav = id => { const f = favs(), on = !f.includes(id); try { localStorage.setItem(FKEY, JSON.stringify(on ? [...f, id] : f.filter(x => x !== id))); } catch { /* private mode */ } return on; };
