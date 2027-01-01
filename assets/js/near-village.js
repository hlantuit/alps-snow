// The fresh snow of a day at a place or on a run, from the forecast of the village nearest to it, so that a place has one figure
// whichever page of its ski area is open (review of 1 Jan 2027: Argentière had +6 cm on its own page, +10 cm on Chamonix's).
// The page's own village: its live forecast; the others: the `fc` of their snowprofile.json, written every hour.
import { SITE, DOMAIN_INFO, ALL_DOMAINS } from './config.js';
import { dataUrl } from './site.js';
import { villageFor, snowProfileOf, atElev } from './run-weather.js';

const P = {}, villages = () => ALL_DOMAINS.find(d => d.id === DOMAIN_INFO.id)?.villages || [];
let wait = null;
export const loadNear = () => (wait ??= Promise.all(villages().filter(v => v.id !== SITE.id).map(async v => { P[v.id] = await snowProfileOf(dataUrl('meteo'), v); })));
export const nearestTo = at => villageFor(villages(), at)?.id; // at = [lon, lat]
// cm at height z on the day `key` (YYYY-MM-DD) in that village's forecast; null: the page's own forecast is the one to use
export function freshNear(id, key, z) {
  const fc = id && id !== SITE.id ? P[id]?.fc : null, d = fc && [...fc.days, ...(fc.more || [])].find(x => x.date === key); if (!d) return null;
  return d.cm.length ? atElev(d.cm, fc.z[0], (fc.z[1] - fc.z[0]) / (d.cm.length - 1), z) : 0;
}
