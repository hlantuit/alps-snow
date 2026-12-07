// Where this page sits in the site: area, mode (meteo / pistes), language and site root, read from the <html> element
// that scripts/build-pages.mjs writes (<html lang="en" data-area="la-clusaz" data-mode="pistes">). In Node (the data
// scripts) there is no document: AREA comes from env SITE_ID and data paths stay relative to the working directory.
const H = typeof document !== 'undefined' ? document.documentElement : null;
export const ROOT = H ? new URL('../../', import.meta.url).href : '';
export const AREA = (H && H.dataset.area) || (typeof process !== 'undefined' && process.env && process.env.SITE_ID) || 'la-clusaz';
export const MODE = (H && H.dataset.mode) || 'meteo';
export const PAGE_LANG = H ? H.lang : null;
// On a run's own page (/<area>/pistes/<run>/): the run's id
export const RUN = (H && H.dataset.run) || null;
// Address of a page of this area: pageUrl('meteo'), pageUrl('pistes'), pageUrl('pistes', runId)
export const pageUrl = (mode, run = null, lang = PAGE_LANG) => `${ROOT}${lang && lang !== 'fr' ? lang + '/' : ''}${AREA}/${mode === 'pistes' ? 'pistes/' : ''}${run ? encodeURIComponent(run) + '/' : ''}`;
// Folder of the baked data of this area: <root>/<area>/data/ (weather) or <root>/<area>/pistes/data/ (runs)
export const dataUrl = (mode = 'meteo') => (H ? `${ROOT}${AREA}/${mode === 'pistes' ? 'pistes/' : ''}data/` : 'data/');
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
