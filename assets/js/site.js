// Where this page sits in the site: area, mode (meteo / pistes), language and site root, read from the <html> element
// that scripts/build-pages.mjs writes (<html lang="en" data-area="la-clusaz" data-mode="pistes">). In Node (the data
// scripts) there is no document: AREA comes from env SITE_ID and data paths stay relative to the working directory.
const H = typeof document !== 'undefined' ? document.documentElement : null;
export const ROOT = H ? new URL('../../', import.meta.url).href : '';
export const AREA = (H && H.dataset.area) || (typeof process !== 'undefined' && process.env && process.env.SITE_ID) || 'la-clusaz';
export const MODE = (H && H.dataset.mode) || 'meteo';
export const PAGE_LANG = H ? H.lang : null;
// Folder of the baked data of this area: <root>/<area>/data/ (weather) or <root>/<area>/pistes/data/ (runs)
export const dataUrl = (mode = 'meteo') => (H ? `${ROOT}${AREA}/${mode === 'pistes' ? 'pistes/' : ''}data/` : 'data/');
// Each language has its own URL (for search engines); switching language follows the page's hreflang link.
export function goLang(l) {
  const a = H && document.querySelector(`link[rel="alternate"][hreflang="${l}"]`);
  if (!a) return false;
  location.href = a.href + location.hash; return true;
}
