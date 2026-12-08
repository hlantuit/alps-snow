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
