// Where this page sits in the site, read from the <html> element that scripts/build-pages.mjs writes
// (<html lang="en" data-area="le-corbier" data-domain="les-sybelles" data-mode="meteo">):
//   AREA    the village of a weather page (/le-corbier/), or the domain of a runs page (/les-sybelles/pistes/)
//   DOMAIN  the ski area whose folder holds the data: <domain>/data/ (weather), <domain>/pistes/data/ (runs)
//   VILLAGE the weather page the Weather tab leads to (a runs page: the village last visited, else the default)
// La Clusaz is its own domain and its only village. In Node (the data scripts) there is no document: AREA comes from
// env SITE_ID and data paths stay relative to the working directory (the domain folder).
import { searchResorts, recent, remember, favs, toggleFav } from './resort-search.js';
const H = typeof document !== 'undefined' ? document.documentElement : null;
export const ROOT = H ? new URL('../../', import.meta.url).href : '';
export const AREA = (H && H.dataset.area) || (typeof process !== 'undefined' && process.env && process.env.SITE_ID) || '';
export const MODE = (H && H.dataset.mode) || 'meteo';
export const DOMAIN = (H && H.dataset.domain) || AREA;
const VKEY = `alps-snow.village.${DOMAIN}`;
export const VILLAGE = (() => {
  if (!H) return AREA;
  if (MODE === 'meteo') { try { localStorage.setItem(VKEY, AREA); } catch { /* private mode */ } return AREA; }
  let v = null; try { v = localStorage.getItem(VKEY); } catch { /* private mode */ }
  const ok = (H.dataset.villages || '').split(' ').filter(Boolean);
  return ok.includes(v) ? v : (H.dataset.village || AREA);
})();
export const PAGE_LANG = H ? H.lang : null;
// On a run's own page (/<area>/pistes/<run>/): the run's id
export const RUN = (H && H.dataset.run) || null;
// A village page: weather and runs on one page (assets/js/one.js)
export const ONE = !!(H && 'one' in H.dataset);
// Address of a page: pageUrl('meteo') (this village's weather), pageUrl('pistes') (the domain's runs), pageUrl('pistes', runId)
export const pageUrl = (mode, run = null, lang = PAGE_LANG) => `${ROOT}${lang && lang !== 'fr' ? lang + '/' : ''}${mode === 'pistes' ? `${DOMAIN}/pistes/` : `${VILLAGE}/`}${run ? encodeURIComponent(run) + '/' : ''}`;
// Folder of the baked data of this domain: <root>/<domain>/data/ (weather) or <root>/<domain>/pistes/data/ (runs)
export const dataUrl = (mode = 'meteo') => (H ? `${ROOT}${DOMAIN}/${mode === 'pistes' ? 'pistes/' : ''}data/` : 'data/');
// On a runs page, the menu and the brand lead to the village last visited
if (H && MODE === 'pistes' && VILLAGE !== (H.dataset.village || AREA)) document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('a[data-weather]').forEach(a => { a.href = pageUrl('meteo') + a.hash; });
});
// Each language has its own URL (for search engines); switching language follows the page's hreflang link.
// The header's language links (one URL per language): remember the choice and keep the view (#hash)
// The resorts menu of the header, loaded on first opening (menu/<lang>-meteo.html, hrefs relative to the site root):
// the resorts seen lately, then the countries (all closed, so they fit on one screen), each with its resorts A-Z. Typing replaces them
// with the best matches (resort-search.js); arrows + Enter or click open one.
if (H && MODE === 'meteo') remember(AREA);
// "My resorts": the star next to the page title adds the resort to the visitor's list (browser only, no account),
// shown first in the resorts menu and on the home page
const FAV_T = { fr: 'Mes stations', en: 'My resorts', de: 'Meine Skigebiete', it: 'Le mie stazioni', nl: 'Mijn skigebieden' };
const FAV_ADD = { fr: 'Ajouter à mes stations', en: 'Add to my resorts', de: 'Zu meinen Skigebieten hinzufügen', it: 'Aggiungi alle mie stazioni', nl: 'Toevoegen aan mijn skigebieden' };
const FAV_DEL = { fr: 'Retirer de mes stations', en: 'Remove from my resorts', de: 'Aus meinen Skigebieten entfernen', it: 'Togli dalle mie stazioni', nl: 'Verwijderen uit mijn skigebieden' };
if (H && MODE === 'meteo') document.addEventListener('DOMContentLoaded', () => {
  const b = document.getElementById('fav-star'); if (!b) return;
  const show = on => { const t = (on ? FAV_DEL : FAV_ADD); b.setAttribute('aria-pressed', String(on)); b.title = t[PAGE_LANG] || t.en; b.setAttribute('aria-label', b.title); };
  show(favs().includes(AREA)); b.hidden = false;
  b.addEventListener('click', () => show(toggleFav(AREA)));
});
if (H) document.addEventListener('DOMContentLoaded', () => {
  const menu = document.querySelector('.sitebar details.villages'), q = menu?.querySelector('.vq'); if (!q) return;
  const box = q.parentNode, none = box.querySelector('.none'), hits = document.createElement('div'); hits.className = 'hits'; hits.hidden = true; q.after(hits);
  const T = { fr: 'Vues récemment', en: 'Recently viewed', de: 'Zuletzt angesehen', it: 'Viste di recente', nl: 'Onlangs bekeken' };
  let items = [], sel = -1;
  const row = (e, title = e.n, sub = e.sub) => { const a = document.createElement('a'), b = document.createElement('b'); a.href = e.u; b.textContent = title; a.append(b); if (sub) { const s = document.createElement('small'); s.textContent = sub; a.append(s); } return a; };
  const mark = () => [...hits.children].forEach((a, i) => { a.classList.toggle('sel', i === sel); if (i === sel) a.scrollIntoView({ block: 'nearest' }); });
  const filter = () => {
    const on = !!q.value.trim(), found = on ? searchResorts(items, q.value).slice(0, 30) : [];
    for (const el of box.children) if (el !== q && el !== hits && el !== none) el.hidden = on;
    hits.replaceChildren(...found.map(e => row(e, e.hit || e.n, e.hit ? e.n : e.sub || e.r)));
    hits.hidden = !found.length; none.hidden = !on || !items.length || found.length > 0; sel = found.length ? 0 : -1; mark(); if (on) box.scrollTop = 0;
  };
  q.addEventListener('input', filter);
  q.addEventListener('keydown', e => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { if (hits.hidden) return; e.preventDefault(); sel = Math.max(0, Math.min(hits.children.length - 1, sel + (e.key === 'ArrowDown' ? 1 : -1))); mark(); }
    else if (e.key === 'Enter') { const a = hits.children[sel]; if (a) location.href = a.href; }
  });
  let loaded = null;
  const load = () => loaded ||= fetch(menu.dataset.menu).then(r => r.ok ? r.text() : Promise.reject(new Error(r.status))).then(html => {
    none.insertAdjacentHTML('beforebegin', html);
    const seen = {};
    for (const a of box.querySelectorAll('.ctry a, .grp a')) { // .grp: the menu of pages built before 17 Dec 2026
      a.href = ROOT + a.getAttribute('href'); const d = a.dataset, id = d.id || new URL(a.href).pathname.split('/').at(-2);
      const e = { id, u: a.href, n: a.querySelector('b')?.textContent || a.textContent, sub: a.querySelector('small')?.textContent || '', d: d.d || a.parentNode.querySelector('.dom')?.textContent || '', r: d.r || '', t: (d.t || '').split('|').filter(Boolean), x: (d.x || '').split('|').filter(Boolean), c: a.parentNode.dataset.c || '', k: +d.k || 0 };
      if (seen[id]) seen[id].c += ' ' + e.c; else items.push(seen[id] = e);
      if (id === VILLAGE) { a.setAttribute('aria-current', 'page'); a.parentNode.classList.add('here'); }
    }
    const mine = favs().filter(id => seen[id]), last = recent().filter(id => id !== VILLAGE && seen[id] && !mine.includes(id)).slice(0, 4);
    const group = (ids, title) => { if (!ids.length) return; const div = document.createElement('div'), h = document.createElement('span'); div.className = 'recent'; h.className = 'dom'; h.textContent = title[PAGE_LANG] || title.en; div.append(h, ...ids.map(id => row(seen[id]))); (box.querySelector('.ctry') || none).before(div); };
    group(mine, FAV_T); group(last, T);
    // an opened country goes to the top, its own resort in view
    box.querySelectorAll('.ctry').forEach(d => d.addEventListener('toggle', () => { if (!d.open) return; box.scrollTop = d.offsetTop - q.offsetHeight + 6;
      const a = d.querySelector('[aria-current]'); if (a && a.offsetTop + a.offsetHeight > box.scrollTop + box.clientHeight) box.scrollTop = a.offsetTop - box.clientHeight / 2; }));
    filter();
  }).catch(e => { loaded = null; console.warn('resorts menu:', e.message); });
  menu.addEventListener('toggle', () => { if (!menu.open) return; load(); if (matchMedia('(pointer: fine)').matches) q.focus(); });
});
// The header's menus (resorts, languages) close by themselves: press outside, Escape, focus moved elsewhere, the other
// menu opened, or the mouse gone from them for a moment (not while a search is typed)
if (H) document.addEventListener('DOMContentLoaded', () => {
  const menus = [...document.querySelectorAll('.sitebar details.villages, .sitebar details.langs')];
  for (const m of menus) {
    let timer = 0; const typed = () => !!m.querySelector('.vq')?.value.trim();
    m.addEventListener('pointerenter', () => clearTimeout(timer));
    m.addEventListener('pointerleave', e => { clearTimeout(timer); if (e.pointerType === 'mouse' && m.open && !typed()) timer = setTimeout(() => { if (!typed()) m.open = false; }, 400); });
    m.addEventListener('focusout', e => { if (e.relatedTarget && !m.contains(e.relatedTarget)) m.open = false; });
    m.addEventListener('toggle', () => { if (m.open) menus.forEach(o => { if (o !== m) o.open = false; }); });
  }
  document.addEventListener('pointerdown', e => menus.forEach(m => { if (m.open && !m.contains(e.target)) m.open = false; }), true);
  document.addEventListener('keydown', e => { const m = e.key === 'Escape' && menus.find(x => x.open); if (m) { m.open = false; m.querySelector('summary').focus(); } });
});
if (H) document.addEventListener('click', e => {
  const a = e.target.closest && e.target.closest('a[data-lang]'); if (!a) return;
  try { localStorage.setItem('alps-snow.lang', a.dataset.lang); } catch { /* private mode */ }
  if (location.hash) { e.preventDefault(); location.href = a.href.split('#')[0] + location.hash; }
});
export function goLang(l) {
  const a = H && document.querySelector(`link[rel="alternate"][hreflang="${l}"]`);
  if (!a) return false;
  location.href = a.href + location.hash; return true;
}
