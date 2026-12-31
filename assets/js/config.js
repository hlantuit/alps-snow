// Site constants. Each domain (a ski area whose villages share stations, map and runs) has its file in areas/:
// RESORTS (one weather page per village, /<village>/), COMMON (stations, map labels, snowpack calibration sites), MF
// (Météo-France data files of its département) and its webcams. The page's <html data-area> picks the village; Node
// scripts use env SITE_ID, else the domain folder they run from (<domain>/ or <domain>/pistes/).
import { AREA, DOMAIN as PAGE_DOMAIN } from './site.js';
import { AREA_IDS } from './areas/index.js';
import { PAGES, fotoCams } from './webcams.js';

// Area files are loaded with this module's version stamp (?v=…) so browsers never mix old and new.
// Node scripts load every area. A page loads its own only (<html data-domain>): until 17 Dec 2026 it loaded all 160, and
// one refused request (GitHub Pages answers 503 now and then) left it empty.
const V = (() => { try { return new URL(import.meta.url).search.match(/[?&](v=[^&]*)/)?.[0].slice(1) ?? ''; } catch { return ''; } })();
const IN_PAGE = typeof document !== 'undefined';
// in a page, a failed file is asked for again, at another address: browsers may remember a failed import
const load = async id => {
  for (let n = 0; ; n++) {
    const q = [V, n && `try=${n}`].filter(Boolean).join('&');
    try { return await import(`./areas/${id}.js${q ? '?' + q : ''}`); } catch (e) {
      if (!IN_PAGE || n === 3) throw e;
      await new Promise(r => setTimeout(r, 400 * 3 ** n));
    }
  }
};
const loadAll = async () => {
  if (!IN_PAGE) return Promise.all(AREA_IDS.map(load));
  // a page that does not name a known area: every file, without those that fail
  return (await Promise.allSettled(AREA_IDS.map(load))).filter(r => r.status === 'fulfilled').map(r => r.value);
};
const DOMAINS = IN_PAGE && AREA_IDS.includes(PAGE_DOMAIN) ? [await load(PAGE_DOMAIN)] : await loadAll();
const domainOfResort = id => DOMAINS.find(d => d.RESORTS[id]);
const pick = () => {
  let id = null;
  if (domainOfResort(AREA)) id = AREA;
  try { if (!id && typeof process !== 'undefined' && process.env.SITE_ID) id = process.env.SITE_ID; } catch (e) { /* no process */ }
  if (id && domainOfResort(id)) return [domainOfResort(id), id];
  // no village given: the domain of the page, else the folder a Node script runs from
  let dom = typeof document !== 'undefined' ? PAGE_DOMAIN : null;
  try { if (!dom && typeof process !== 'undefined') dom = process.env.DOMAIN || process.cwd().split(/[\\/]/).filter(Boolean).find(p => DOMAINS.some(d => d.DOMAIN.id === p)); } catch (e) { /* no process */ }
  const D = DOMAINS.find(d => d.DOMAIN.id === dom) || DOMAINS[0];
  return [D, Object.keys(D.RESORTS)[0]];
};
const [D, ID] = pick();
const R = D.RESORTS[ID];
const km = (a, b) => Math.hypot((a.lat - b.lat) * 111.2, (a.lon - b.lon) * 111.2 * Math.cos(a.lat * Math.PI / 180));

export const DOMAIN_INFO = D.DOMAIN;
// the area's country (data sources per country: assets/js/obs.js, basemap.js; docs/plan-countries.md)
export const COUNTRY = D.DOMAIN.country || 'FR';
// the villages of this domain (the workflows loop over them for the per-village files)
export const SITE_IDS = Object.keys(D.RESORTS);
// every domain in Node; in a page only its own (the home page and the menu have their own lists, made by build-pages)
export const ALL_DOMAINS = DOMAINS.map(d => ({ ...d.DOMAIN, villages: Object.values(d.RESORTS).map(r => ({ id: r.id, name: r.name, short: r.short || r.name, lat: r.lat, lon: r.lon, base: r.base.z, top: r.top.z, dataDir: r.dataDir || '', report: !!r.report })) }));
export const SITE = {
  ...D.COMMON,
  ...R,
  low: R.low || R.base, // a village without a lower hamlet: five pages never started until 31 Dec 2026
  domain: D.DOMAIN.id,
  region: R.region || D.DOMAIN.region,
  tz: 'Europe/Paris',
  // distance from the village to the automatic station, as quoted in the texts ("à 4 km")
  // a village may name its own Météo-France stations (nivo, auto, stations), else the domain's
  auto: ((a) => ({ ...a, km: a.km ?? Math.max(1, Math.round(km(R, a))) }))(R.auto || D.COMMON.auto),
  camsPage: R.camsPage || PAGES[R.id],
  map: { ...R.map, bounds: D.COMMON.bounds },
};
export const MF_RESOURCES = D.MF;
// every station the domain uses (villages' and domain's stations, snow stations), once each: update-obs bakes the
// ones whose source the browser cannot read live
export const DOMAIN_STATIONS = (() => {
  const all = [D.COMMON.nivo, D.COMMON.auto, ...(D.COMMON.stations || []), ...(D.COMMON.snowStations || []),
    ...Object.values(D.RESORTS).flatMap(r => [r.nivo, r.auto, ...(r.stations || [])])].filter(Boolean);
  const seen = new Map(); for (const s of all) { const k = `${s.src || 'mf'}:${s.id}`; if (!seen.has(k)) seen.set(k, s); }
  return [...seen.values()];
})();
// the area's own list, then the cameras of webcams.js
export const CAMS = [...D.cams(R.id), ...fotoCams(R.id)];
// Hourly lapse rate used to move model temperatures between elevations (K per m)
export const LAPSE = -0.0065;



// Models shown in the live comparison. Colours follow the model, never its rank
// (validated categorical palette, dark surface #1b2530).
export const MODELS = [
  { id: 'meteofrance_arome_france_hd', short: 'AROME HD', res: '1,3 km', org: 'Météo-France', color: '#338ced', hiRes: true, hours: 51 },
  { id: 'ecmwf_ifs', short: 'IFS', res: '9 km', org: 'ECMWF', color: '#e76624', hiRes: false, hours: 360 },
  { id: 'meteoswiss_icon_seamless', short: 'ICON-CH', res: '1–2 km', org: 'MétéoSuisse', color: '#00a888', hiRes: true, hours: 120, verifyAs: ['meteoswiss_icon_ch1', 'meteoswiss_icon_ch2'] },
  { id: 'ecmwf_aifs025_single', short: 'AIFS', res: '25 km (IA)', org: 'ECMWF', color: '#d28e05', hiRes: false, hours: 360 },
  { id: 'icon_d2', short: 'ICON-D2', res: '2 km', org: 'DWD', color: '#e24d8b', hiRes: true, hours: 48 },
  { id: 'meteofrance_arpege_europe', short: 'ARPEGE', res: '11 km', org: 'Météo-France', color: '#0aac23', hiRes: false, hours: 102 },
  { id: 'ukmo_global_deterministic_10km', short: 'UKMO', res: '10 km', org: 'Met Office', color: '#9887ef', hiRes: false, hours: 168 },
  { id: 'gfs_seamless', short: 'GFS', res: '13–25 km', org: 'NOAA', color: '#eb6263', hiRes: false, hours: 384 },
  // Used in the consensus (they score well locally) but drawn as neutral lines in the comparison
  { id: 'italia_meteo_arpae_icon_2i', short: 'ICON-2I', res: '2 km', org: 'ItaliaMeteo', color: null, hiRes: true, hours: 72, extra: true },
  { id: 'icon_eu', short: 'ICON-EU', res: '7 km', org: 'DWD', color: null, hiRes: false, hours: 120, extra: true },
];

export const ENSEMBLES = [
  { id: 'ecmwf_ifs025_ensemble', short: 'ECMWF ENS', members: 51, days: 15 },
  { id: 'ncep_gefs025', short: 'NOAA GEFS', members: 31, days: 16 },
];

export const COLORS = {
  obs: '#ffc65c', // measurements
  ink: '#f3f5f6',
  ink2: '#b3bec8',
  ink3: '#8694a1',
  grid: '#1c2a40',
  axis: '#2b3b55',
  surface: '#1b2530',
  snow: '#dff3ff',
  snowDeep: '#7fd4ff',
  rain: '#3e8ef7',
  mixed: '#9fb8ff',
  warm: '#ff7a59',
  cold: '#5aa9ff',
  sun: '#ffc861',
  consensus: '#ffffff',
};
export const SKAPING_S3 = 'https://skaping.s3.gra.io.cloud.ovh.net/';

export const API = {
  forecast: 'https://api.open-meteo.com/v1/forecast',
  ensemble: 'https://ensemble-api.open-meteo.com/v1/ensemble',
  seasonal: 'https://seasonal-api.open-meteo.com/v1/seasonal',
  archive: 'https://archive-api.open-meteo.com/v1/archive',
  historical: 'https://historical-forecast-api.open-meteo.com/v1/forecast',
  previous: 'https://previous-runs-api.open-meteo.com/v1/forecast',
  tabular: 'https://tabular-api.data.gouv.fr/api/resources',
  ignWms: 'https://data.geopf.fr/wms-r',
  ignWmts: 'https://data.geopf.fr/wmts',
  ignVector: 'https://data.geopf.fr/tms/1.0.0/BDTOPO',
};
