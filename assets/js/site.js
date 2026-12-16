// Where this page sits in the site, read from the <html> element that scripts/build-pages.mjs writes
// (<html lang="en" data-area="le-corbier" data-domain="les-sybelles" data-mode="meteo">):
//   AREA    the village of a weather page (/le-corbier/), or the domain of a runs page (/les-sybelles/pistes/)
//   DOMAIN  the ski area whose folder holds the data: <domain>/data/ (weather), <domain>/pistes/data/ (runs)
//   VILLAGE the weather page the Weather tab leads to (a runs page: the village last visited, else the default)
// La Clusaz is its own domain and its only village. In Node (the data scripts) there is no document: AREA comes from
// env SITE_ID and data paths stay relative to the working directory (the domain folder).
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
// Test version: weather and runs on one page (/test/<village>/, DOMAIN.onePage; assets/js/one.js)
export const ONE = !!(H && 'one' in H.dataset);
// Address of a page: pageUrl('meteo') (this village's weather), pageUrl('pistes') (the domain's runs), pageUrl('pistes', runId)
export const pageUrl = (mode, run = null, lang = PAGE_LANG) => `${ROOT}${lang && lang !== 'fr' ? lang + '/' : ''}${mode === 'pistes' ? `${DOMAIN}/pistes/` : `${VILLAGE}/`}${run ? encodeURIComponent(run) + '/' : ''}`;
// Folder of the baked data of this domain: <root>/<domain>/data/ (weather) or <root>/<domain>/pistes/data/ (runs)
export const dataUrl = (mode = 'meteo') => (H ? `${ROOT}${DOMAIN}/${mode === 'pistes' ? 'pistes/' : ''}data/` : 'data/');
// On a runs page, the Weather tab and the brand lead to the village last visited
if (H && MODE === 'pistes' && VILLAGE !== (H.dataset.village || AREA)) document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('a[data-weather]').forEach(a => { a.href = pageUrl('meteo'); });
});
// Each language has its own URL (for search engines); switching language follows the page's hreflang link.
// The header's language links (one URL per language): remember the choice and keep the view (#hash)
// resorts menu in the header: a search box filters the links (accents and case ignored; a domain's villages also match
// on the domain's name), focused when the menu opens; Enter opens the first match
if (H) document.addEventListener('DOMContentLoaded', () => {
  const menu = document.querySelector('.sitebar details.villages'), q = menu?.querySelector('.vq'); if (!q) return;
  const fold = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const box = q.parentNode, none = box.querySelector('.none');
  const filter = () => {
    const v = fold(q.value.trim()); let n = 0;
    for (const el of box.querySelectorAll(':scope > .grp, :scope > a:not(.all)')) {
      if (el.matches('.grp')) {
        const dom = fold(el.querySelector('.dom')?.textContent || ''); let any = false;
        for (const a of el.querySelectorAll('a')) { const ok = !v || dom.includes(v) || fold(a.textContent).includes(v); a.hidden = !ok; any ||= ok; if (ok) n++; }
        el.hidden = !any;
      } else if (!el.classList.contains('own')) { // runs pages: one link per domain
        const ok = !v || fold(el.textContent).includes(v); el.hidden = !ok; if (ok) n++;
      }
    }
    none.hidden = n > 0;
  };
  q.addEventListener('input', filter);
  q.addEventListener('keydown', e => { if (e.key === 'Enter') { const a = box.querySelector('.grp:not([hidden]) a:not([hidden]), :scope > a:not(.all):not([hidden])'); if (a) location.href = a.href; } });
  // the list is loaded on first opening (menu/<lang>-<mode>.html, hrefs relative to the site root); the current
  // page's entry is marked and scrolled into view
  let loaded = null;
  const load = () => loaded ||= fetch(menu.dataset.menu).then(r => r.ok ? r.text() : Promise.reject(new Error(r.status))).then(html => {
    none.insertAdjacentHTML('beforebegin', html);
    const here = location.pathname, runs = MODE === 'pistes';
    for (const a of box.querySelectorAll('.grp a, :scope > a:not(.all):not(.own)')) {
      a.href = ROOT + a.getAttribute('href');
      const p = new URL(a.href).pathname;
      if (p === here || (runs && here.startsWith(p))) { a.setAttribute('aria-current', 'page'); requestAnimationFrame(() => { box.scrollTop = a.offsetTop - box.clientHeight / 2; }); }
    }
    if (q.value) filter();
  }).catch(e => { loaded = null; console.warn('resorts menu:', e.message); });
  menu.addEventListener('toggle', () => { if (!menu.open) return; load(); if (matchMedia('(pointer: fine)').matches) q.focus(); });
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
