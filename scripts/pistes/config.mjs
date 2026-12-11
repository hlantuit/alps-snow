// Pipeline settings: area, resorts, famous comparison runs, model constants.

// The domain's settings (box, kept area, sectors, official map) are in its file assets/js/areas/<domain>.js (`bbox`,
// `runs`); the domain is the folder the scripts run from (<domain>/pistes/), or env DOMAIN.
const { DOMAIN_INFO } = await import('../../assets/js/config.js');
if (!DOMAIN_INFO.runs) throw new Error(`no runs settings for ${DOMAIN_INFO.id}: run from <domain>/pistes/ or set DOMAIN`);
// config.js falls back to the first domain (La Clusaz) when neither env DOMAIN nor the folder names a known domain
// (e.g. an area not yet in areas/index.js): Sainte-Foy's first build got La Clusaz's runs that way (8 Dec 2026).
// The runs scripts write into the folder they run from, so that folder must be the domain's.
if (process.env.DOMAIN ? process.env.DOMAIN !== DOMAIN_INFO.id : !process.cwd().split(/[\\/]/).includes(DOMAIN_INFO.id))
  throw new Error(`runs pipeline resolved domain ${DOMAIN_INFO.id}, but runs from ${process.cwd()} (env DOMAIN=${process.env.DOMAIN || ''}): is the area in assets/js/areas/index.js?`);
export const BBOX = DOMAIN_INFO.bbox;
export const { KEEP, OTHER_AREAS, EXCLUDE_NAMES, RESORTS, OFFICIAL, MELT_POINT } = DOMAIN_INFO.runs;
export const DROP = DOMAIN_INFO.runs.DROP || []; // boxes {s, w, n, e}: ways lying wholly in one are left out (neighbour without OSM outline)
export const SECTOR_OF = DOMAIN_INFO.runs.SECTOR_OF || {}; // run name -> sector id, where the nearest reference point is wrong
// Left out on purpose everywhere: off-piste routes (OSM piste:difficulty=freeride, shown orange).
export const EXCLUDE_DIFFICULTY = new Set(['freeride', 'extreme']);

// Famous French runs, computed with the same method (OSM + IGN). `match` is a regex on the OSM name.
export const FAMOUS = [
  { id: 'sarenne', name: 'La Sarenne', resort: "L'Alpe d'Huez", match: '^(la )?sarenne$', bbox: [45.07, 6.04, 45.14, 6.16], d: 'advanced' },
  { id: 'tunnel', name: 'Le Tunnel', resort: "L'Alpe d'Huez", match: '^(le )?tunnel$', bbox: [45.10, 6.08, 45.14, 6.15], d: 'advanced' },
  { id: 'face', name: 'La Face de Bellevarde', resort: "Val d'Isère", match: '^(la )?face( de bellevarde)?$', bbox: [45.43, 6.94, 45.47, 7.00], d: 'advanced' },
  { id: 'grand-couloir', name: 'Le Grand Couloir', resort: 'Courchevel', match: 'grand couloir', bbox: [45.36, 6.60, 45.42, 6.67], d: 'advanced' },
];

// The area's country: terrain models and colour norms differ (docs/plan-countries.md)
export const COUNTRY = DOMAIN_INFO.country || 'FR';
// French colour order (OSM in France: novice = green, easy = blue, intermediate = red, advanced/expert = black);
// Switzerland, Austria, Italy and Germany have no green runs: OSM novice runs are blue there
export const COLOUR = { novice: COUNTRY === 'FR' ? 'green' : 'blue', easy: 'blue', intermediate: 'red', advanced: 'black', expert: 'black', freeride: 'off', '': 'unknown' };
export const RANK = { green: 1, blue: 2, red: 3, black: 4, off: 5, unknown: 2 };

// Snapping and sampling
export const SNAP_M = 25;          // run ends within this distance of another run are joined
export const LIFT_SNAP_M = 80;     // lift stations are joined to runs within this distance
export const STEP_M = 5;           // profile sampling step along a run
export const DEM_RES = 2.5;        // mercator metres per pixel for the fine DEM (≈ 1.8 m on the ground)
export const COARSE_RES = 30;      // mercator metres per pixel for the horizon DEM (≈ 21 m)
export const HORIZON_KM = 9;

// Skiing and lift speeds used for times (m/s)
export const SKI_SPEED = { green: 4.5, blue: 6, red: 7, black: 7, off: 5, unknown: 6 }; // relaxed pace incl. short stops
export const LIFT_SPEED = { chair_lift: 2.3, gondola: 5, cable_car: 8, drag_lift: 2.8, 't-bar': 2.8, 'j-bar': 2.5, platter: 2.6, rope_tow: 1.5, magic_carpet: 0.6, mixed_lift: 4 };
export const LIFT_WAIT_S = 180;
