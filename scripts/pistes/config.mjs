// Pipeline settings: area, resorts, famous comparison runs, model constants.

// Download box (same as clusaz-meteo's map vectors). It also catches Le Grand-Bornand (north) and the Portes du
// Mont-Blanc / Évasion Mont-Blanc lifts (east): those are removed by KEEP and by their OSM ski-area outlines.
export const BBOX = { s: 45.84, w: 6.35, n: 45.99, e: 6.54 };
export const KEEP = { n: 45.935, e: 6.515 }; // midpoint must be south of n and west of e (any of s/n/w/e may be set)
export const OTHER_AREAS = /grand.bornand|portes du mont.blanc|evasion|glières/i;
// Left out on purpose: off-piste routes (OSM piste:difficulty=freeride, shown orange).
export const EXCLUDE_DIFFICULTY = new Set(['freeride', 'extreme']);
export const EXCLUDE_NAMES = /^$/;

// Sectors ("resorts" in the code): a run belongs to the sector whose reference point is nearest to the run's bottom
// half. `village` = the bottom station used for "top to village" routes.
export const RESORTS = [
  { id: 'beauregard', name: 'Beauregard', ref: [6.406, 45.893], village: [6.4222, 45.9032] },
  { id: 'aiguille', name: "Crêt du Loup – L'Aiguille", ref: [6.447, 45.892], village: [6.4329, 45.9050] },
  { id: 'balme', name: 'Balme', ref: [6.484, 45.899], village: [6.4672, 45.9100] },
  { id: 'etale', name: "L'Étale", ref: [6.434, 45.877], village: [6.4340, 45.8860] },
  { id: 'croix-fry', name: 'Manigod – Croix-Fry', ref: [6.406, 45.876], village: [6.4072, 45.8798] },
  { id: 'merdassier', name: 'Manigod – Merdassier', ref: [6.418, 45.861], village: [6.4153, 45.8590] },
];

// Famous French runs, computed with the same method (OSM + IGN). `match` is a regex on the OSM name.
export const FAMOUS = [
  { id: 'sarenne', name: 'La Sarenne', resort: "L'Alpe d'Huez", match: '^(la )?sarenne$', bbox: [45.07, 6.04, 45.14, 6.16], d: 'advanced' },
  { id: 'tunnel', name: 'Le Tunnel', resort: "L'Alpe d'Huez", match: '^(le )?tunnel$', bbox: [45.10, 6.08, 45.14, 6.15], d: 'advanced' },
  { id: 'face', name: 'La Face de Bellevarde', resort: "Val d'Isère", match: '^(la )?face( de bellevarde)?$', bbox: [45.43, 6.94, 45.47, 7.00], d: 'advanced' },
  { id: 'grand-couloir', name: 'Le Grand Couloir', resort: 'Courchevel', match: 'grand couloir', bbox: [45.36, 6.60, 45.42, 6.67], d: 'advanced' },
];

// French colour order (OSM in France: novice = green, easy = blue, intermediate = red, advanced/expert = black)
export const COLOUR = { novice: 'green', easy: 'blue', intermediate: 'red', advanced: 'black', expert: 'black', freeride: 'off', '': 'unknown' };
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
