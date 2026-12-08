// What differs between the domains in the runs app (map extent and opening view, official run map, short names,
// a few sentences): the `runsApp` block of the domain's file, assets/js/areas/<domain>.js. Texts are { fr, en }
// objects, other languages through the dictionaries. `unit`: 'sector' (La Clusaz's sectors) or 'resort' (villages).
import { DOMAIN_INFO } from '../../js/config.js';

const b = DOMAIN_INFO.bbox;
export const A = { ...DOMAIN_INFO.runsApp, bounds: [b.w, b.s, b.e, b.n] };
export const RES = A.unit === 'resort';
// the area's country (terrain and map sources) and whether it has an official run list (Lumiplan)
export const COUNTRY = DOMAIN_INFO.country || 'FR';
export const OFFICIAL_LIST = !!DOMAIN_INFO.runs?.OFFICIAL;
