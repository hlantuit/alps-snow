// Pipeline settings: area, resorts, famous comparison runs, model constants.

// The domain is the folder the scripts run from (<domain>/pistes/), or env DOMAIN.
const DOMAIN = process.env.DOMAIN || process.cwd().split(/[\\/]/).filter(Boolean).slice(-2)[0];
const AREAS = {
  'la-clusaz': {
    // Download box (same as the weather map's vectors). It also catches Le Grand-Bornand (north) and the Portes du
    // Mont-Blanc / Évasion Mont-Blanc lifts (east): those are removed by KEEP and by their OSM ski-area outlines.
    BBOX: { s: 45.84, w: 6.35, n: 45.99, e: 6.54 },
    KEEP: { n: 45.935, e: 6.515 }, // midpoint must be south of n and west of e (any of s/n/w/e may be set)
    OTHER_AREAS: /grand.bornand|portes du mont.blanc|evasion|glières/i,
    EXCLUDE_NAMES: /^$/,
    // Sectors ("resorts" in the code): a run belongs to the sector whose reference point is nearest to the run's
    // bottom half. `village` = the bottom station used for "top to village" routes.
    RESORTS: [
      { id: 'beauregard', name: 'Beauregard', ref: [6.406, 45.893], village: [6.4222, 45.9032] },
      { id: 'aiguille', name: "Crêt du Loup – L'Aiguille", ref: [6.447, 45.892], village: [6.4329, 45.9050] },
      { id: 'balme', name: 'Balme', ref: [6.484, 45.899], village: [6.4672, 45.9100] },
      { id: 'etale', name: "L'Étale", ref: [6.434, 45.877], village: [6.4340, 45.8860] },
      { id: 'croix-fry', name: 'Manigod – Croix-Fry', ref: [6.406, 45.876], village: [6.4072, 45.8798] },
      { id: 'merdassier', name: 'Manigod – Merdassier', ref: [6.418, 45.861], village: [6.4153, 45.8590] },
    ],
    // official run list: the Lumiplan interactive map embedded on laclusaz.com
    OFFICIAL: { map: 'La-Clusaz-Manigod', min: 40, source: 'https://www.laclusaz.com/ski/plan-des-pistes (Lumiplan)' },
    MELT_POINT: [6.44, 45.89], // a point inside the Sentinel-2 tile 31TGL over the ski area
  },
  'les-sybelles': {
    // Download box. It also catches parts of Alpe d'Huez (south-west) and Albiez-Montrond (east): those are removed by
    // their OSM ski-area outlines (landuse=winter_sports) and by KEEP below.
    BBOX: { s: 45.15, w: 6.12, n: 45.33, e: 6.36 },
    KEEP: { s: 45.17, e: 6.33 }, // midpoint must be north of s and west of e
    OTHER_AREAS: /alpe d.huez|albiez/i,
    // Left out on purpose: the Col du Glandon runs, which nobody uses (owner's knowledge of the area).
    EXCLUDE_NAMES: /col du glandon/i,
    // Resorts: a run belongs to the resort whose reference point is nearest to the run's bottom half.
    // `village` = the front de neige used for "top to village" routes.
    RESORTS: [
      { id: 'corbier', name: 'Le Corbier', ref: [6.268, 45.239], village: [6.2685, 45.2397] },
      { id: 'toussuire', name: 'La Toussuire', ref: [6.258, 45.255], village: [6.2585, 45.2555] },
      { id: 'bottieres', name: 'Les Bottières', ref: [6.296, 45.266], village: [6.2965, 45.2655] },
      { id: 'saint-jean', name: "Saint-Jean-d'Arves", ref: [6.268, 45.213], village: [6.2675, 45.2135] },
      { id: 'saint-sorlin', name: "Saint-Sorlin-d'Arves", ref: [6.229, 45.219], village: [6.2290, 45.2195] },
      { id: 'saint-colomban', name: 'Saint-Colomban-des-Villards', ref: [6.232, 45.293], village: [6.2320, 45.2935] },
    ],
    // official run list: the Lumiplan interactive map embedded on sybelles.ski
    OFFICIAL: { map: 'les-sybelles', min: 80, source: 'https://www.sybelles.ski/skier-aux-sybelles/plan-des-pistes/ (Lumiplan)' },
    MELT_POINT: [6.25, 45.24],
  },
};
const A = AREAS[DOMAIN];
if (!A) throw new Error(`unknown domain "${DOMAIN}": run from <domain>/pistes/ or set DOMAIN`);
export const { BBOX, KEEP, OTHER_AREAS, EXCLUDE_NAMES, RESORTS, OFFICIAL, MELT_POINT } = A;
// Left out on purpose everywhere: off-piste routes (OSM piste:difficulty=freeride, shown orange).
export const EXCLUDE_DIFFICULTY = new Set(['freeride', 'extreme']);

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
