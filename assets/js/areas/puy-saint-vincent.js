// Puy-Saint-Vincent (Vallouise, Pays des Écrins, Hautes-Alpes): one village, which is also its own domain
// (/puy-saint-vincent/, /puy-saint-vincent/pistes/). Puy-Saint-Vincent 1400 (Les Prés) and 1600 are runs sectors of one
// page. Positions and elevations: IGN (geocoder, RGE ALTI, BD TOPO lifts with their 3D line); stations: Météo-France
// hourly data of département 05 (8 Dec 2026).
export const DOMAIN = { id: 'puy-saint-vincent', name: 'Puy-Saint-Vincent', region: { fr: 'Vallouise, Hautes-Alpes', en: 'Vallouise, Hautes-Alpes' },
  at: { fr: 'à Puy-Saint-Vincent', en: 'at Puy-Saint-Vincent' }, of: { fr: 'de Puy-Saint-Vincent', en: 'of Puy-Saint-Vincent' }, mapLabel: 'Relief de Puy-Saint-Vincent',
  credits: { fr: 'Webcams <a href="https://www.puysaintvincent.com/webcams" target="_blank" rel="noopener">Puy-Saint-Vincent</a> (Vision-Environnement) · bulletin de la station Lumiplan',
    en: 'Webcams <a href="https://www.puysaintvincent.com/webcams" target="_blank" rel="noopener">Puy-Saint-Vincent</a> (Vision-Environnement) · resort report Lumiplan' },
  // ---- the box of the domain (lon/lat): map, IGN vectors, OpenStreetMap runs, Sentinel-2 snow ----
  // Lifts span 44.803-44.827 N, 6.456-6.498 E (IGN BD TOPO). The north edge (44.84) leaves out the small Pelvoux ski
  // area (Crête and Ajourdines lifts, 44.856-44.862 N).
  bbox: { s: 44.79, w: 6.43, n: 44.84, e: 6.52 },
  snowAoi: [6.430, 44.790, 6.520, 44.840],
  // resort snow report (data/resort.json): the Lumiplan bulletin "puy-saint-vincent" (Station 1400, Station 1600,
  // Sommet 2,700 m)
  report: { source: 'lumiplan', station: 'puy-saint-vincent' },
  // ---- runs pipeline (scripts/pistes/) ----
  runs: {
    KEEP: {},
    OTHER_AREAS: /pelvoux/i,
    EXCLUDE_NAMES: /^$/,
    // Sectors ("resorts" in the code): a run belongs to the sector whose reference point is nearest to the run's
    // bottom half. `village` = the bottom station used for "top to village" routes (IGN BD TOPO lift bottoms).
    RESORTS: [
      { id: 'psv-1600', name: 'Puy-Saint-Vincent 1600', ref: [6.475, 44.810], village: [6.4911, 44.8202] }, // Crête des Bans chairlift bottom
      { id: 'psv-1400', name: 'Puy-Saint-Vincent 1400', ref: [6.495, 44.820], village: [6.4976, 44.8266] }, // Prés chairlift bottom
    ],
    // official run list: the Lumiplan interactive map "Puy-Saint-Vincent" (37 alpine runs green to black incl. one
    // boardercross, no GPS lines, 11 lifts, 8 Dec 2026), linked from puysaintvincent.com as its run map
    OFFICIAL: { map: 'Puy-Saint-Vincent', min: 26, source: 'https://lumiplay.link/interactive-map/Puy-Saint-Vincent/fr (Lumiplan)' },
    MELT_POINT: [6.48, 44.812],
  },
  // ---- runs app (assets/pistes/): opening view, official map, texts. `unit`: 'sector' or 'resort' (villages) ----
  runsApp: {
    unit: 'sector', center: [6.477, 44.813], zoom: 13.1,
    official: { url: 'https://lumiplay.link/interactive-map/Puy-Saint-Vincent/fr', host: 'lumiplay.link', of: { fr: 'de Puy-Saint-Vincent', en: 'Puy-Saint-Vincent' } },
    short: { 'psv-1600': 'PSV 1600', 'psv-1400': 'PSV 1400' },
    kicker: { fr: 'Puy-Saint-Vincent en chiffres', en: 'Puy-Saint-Vincent in numbers' },
    lead: { fr: 'Longueur, dénivelé, pente, soleil, neige : chaque piste de Puy-Saint-Vincent, de 1400 à la Pendine, calculée à partir du relief LiDAR de l’IGN et de la carte OpenStreetMap. Touchez une piste sur la carte pour ouvrir sa fiche.',
      en: 'Length, drop, slope, sun, snow: every run of Puy-Saint-Vincent, from 1400 to the Pendine, computed from the IGN LiDAR terrain and the OpenStreetMap map. Tap a run on the map to open its card.' },
    unitsNote: { fr: 'Puy-Saint-Vincent 1600 et 1400', en: 'Puy-Saint-Vincent 1600 and 1400' },
    weather: { fr: 'Neige & météo à Puy-Saint-Vincent', en: 'Snow & weather at Puy-Saint-Vincent' },
    calib: { fr: 'calée sur Les Sybelles (même méthode)', en: 'calibrated on Les Sybelles (same method)' },
  },
};

// Météo-France stations (département 05). nivo: Puy-Saint-Vincent's manual snow observations in the ski season (1,680 m,
// at 1600; no data yet this season on 8 Dec 2026). auto: Pelvoux (1,270 m, 5 km north in the Vallouise valley), the
// nearest automatic station with temperature, precipitation and snow depth. (Puy-Saint-Vincent's own automatic
// station, 1,388 m at Les Prés, has temperature and precipitation but no snow depth on the 2026 days checked; it had some in Feb 2024.)
const st = (id, name, elev, lat, lon, kind, at, of, short, km) => ({ id, name, short: short || name, elev, lat, lon, kind, at, of, ...(km ? { km } : {}) });
const NIVO = st('05110400', 'Puy-Saint-Vincent', 1680, 44.818, 6.485833, 'nivo', { fr: 'à Puy-Saint-Vincent', en: 'at Puy-Saint-Vincent' }, { fr: 'de Puy-Saint-Vincent', en: 'of Puy-Saint-Vincent' }, 'Puy-St-Vincent');
const AUTO = st('05101001', 'Pelvoux', 1270, 44.866833, 6.486667, 'auto', { fr: 'à Pelvoux', en: 'at Pelvoux' }, { fr: 'de Pelvoux', en: 'of Pelvoux' }, 'Pelvoux', 5);

export const RESORTS = {
  'puy-saint-vincent': {
    id: 'puy-saint-vincent', name: 'Puy-Saint-Vincent', app: 'Puy-Saint-Vincent Météo',
    at: { fr: 'à Puy-Saint-Vincent', en: 'at Puy-Saint-Vincent' }, of: { fr: 'de Puy-Saint-Vincent', en: 'of Puy-Saint-Vincent' },
    region: { fr: 'Vallouise, Hautes-Alpes', en: 'Vallouise, Hautes-Alpes' },
    nivo: NIVO, auto: AUTO, stations: [NIVO, AUTO],
    // Puy-Saint-Vincent 1600, front de neige at the bottom of the Crête des Bans chairlift (BD TOPO 1,601 m, RGE ALTI
    // 1,596 m). top: top of the Pendine chairlift, 2,671 m (IGN BD TOPO; "Sommet 2,700 m" in the bulletin; the Crête de
    // la Pendine above is 2,744 m)
    lat: 44.8200, lon: 6.4905, elev: 1600,
    base: { z: 1600, name: 'Puy-Saint-Vincent 1600' },
    top: { z: 2671, at: [44.8029, 6.4558], name: 'La Pendine', short: 'La Pendine' },
    low: { z: 1416, name: 'Puy-Saint-Vincent 1400' }, // bottom of the Prés chairlift (BD TOPO)
    levels: [
      { z: 1416, fr: 'Puy-Saint-Vincent 1400', en: 'Puy-Saint-Vincent 1400' },
      { z: 1600, fr: 'Puy-Saint-Vincent 1600', en: 'Puy-Saint-Vincent 1600' },
      { z: 2110, fr: 'La Bergerie', en: 'La Bergerie' }, // top of the Bergerie chairlift (BD TOPO)
      { z: 2402, fr: 'Les Lauzes', en: 'Les Lauzes' }, // top of the Lauzes chairlift (BD TOPO)
      { z: 2671, fr: 'La Pendine', en: 'La Pendine' },
    ],
    map: { center: [6.4770, 44.8130], zoom: 13.2 },
    resortPage: { fr: 'https://www.puysaintvincent.com/', en: 'https://www.puysaintvincent.com/en' },
    camsPage: 'https://www.puysaintvincent.com/webcams',
    // Météo-France avalanche bulletin (BERA): massif Pelvoux (Vallouise, like Serre Chevalier)
    ava: { fr: 'massif du Pelvoux', en: 'Pelvoux massif', pick: 'Pelvoux', url: 'https://meteofrance.com/meteo-montagne/pelvoux' },
    avaMassif: 'Pelvoux',
    dataDir: '',
  },
};

export const COMMON = {
  nivo: NIVO, auto: AUTO,
  stations: [NIVO, AUTO],
  // Météo-France stations measuring snow depth in and around the domain, used to calibrate the snow-on-the-ground map;
  // slope (°) and aspect (direction faced, ° from N) from IGN RGE ALTI over ±50 m
  snowStations: [
    { id: '05110400', name: 'Puy-Saint-Vincent', elev: 1680, lat: 44.818, lon: 6.485833, manual: true, slope: 14, aspect: 8 },
    { id: '05101001', name: 'Pelvoux', elev: 1270, lat: 44.866833, lon: 6.486667, slope: 2, aspect: 66 },
    { id: '05079400', name: 'Le Monêtier-les-Bains', elev: 2185, lat: 44.949833, lon: 6.501, manual: true, slope: 10, aspect: 36 },
    { id: '05133400', name: 'Chantemerle', elev: 1905, lat: 44.9245, lon: 6.571333, manual: true, slope: 6, aspect: 32 },
    { id: '05183001', name: 'Villar-Saint-Pancrace', elev: 1310, lat: 44.880333, lon: 6.640333, slope: 6, aspect: 262 },
    { id: '05096404', name: 'Orcières (Nivose)', elev: 2280, lat: 44.719, lon: 6.333667, slope: 3, aspect: 216 },
    { id: '38375402', name: 'Les Écrins (nivose)', elev: 2970, lat: 44.936833, lon: 6.346167, slope: 5, aspect: 180 }, // RGE ALTI 2,939 m at the listed position
  ],
  bounds: [[6.33, 44.73], [6.62, 44.92]],
  // map labels (IGN geocoder positions, RGE ALTI elevations)
  places: [
    { name: 'Puy-Saint-Vincent 1600', lat: 44.8192, lon: 6.4864, z: 1665, kind: 'village' },
    { name: 'Les Prés', lat: 44.8245, lon: 6.5009, z: 1410, kind: 'hamlet' },
    { name: 'Le Puy', lat: 44.8312, lon: 6.4854, z: 1389, kind: 'hamlet' },
    { name: 'Vallouise', lat: 44.8455, lon: 6.4954, z: 1185, kind: 'hamlet' },
    { name: 'Crête de la Pendine', lat: 44.8019, lon: 6.4534, z: 2744, kind: 'peak' },
    { name: 'Crête des Prés des Bans', lat: 44.8024, lon: 6.4670, z: 2428, kind: 'peak' },
    { name: 'Tête d’Aval', lat: 44.8479, lon: 6.5325, z: 2646, kind: 'peak' },
  ],
};

// Tabular API resources of Météo-France hourly data for département 05 (data.gouv.fr)
export const MF = {
  latest: '053768ac-e0ce-4305-8d4a-c6d043ed5525', // HOR_departement_05_periode_2025-2026
  previous: '75e05a20-891b-457d-9f9d-958642494517', // HOR_departement_05_periode_2020-2024
};

// Webcams listed on puysaintvincent.com: Vision-Environnement stills, overwritten in place (no capture time); `link`
// opens the resort's webcam page. Probed HTTP 200 on 8 Dec 2026. The page's captions are muddled; the names below follow
// the heading above each image (uncertain for "Télécombi des Prés": the file is called psv2400). Left out: pendine.jpg
// (a raw 360° sphere) and psv3.jpg (camera clock at 1970: freshness unknown).
const VE = 'https://s1.vision-environnement.com/live/modules/timelapse/capture/';
const PSV = 'https://www.puysaintvincent.com/webcams';
const CAMS = [
  { id: 'front', still: `${VE}psv2.jpg`, link: PSV, fr: 'Front de neige', en: 'Snow front', subFr: 'Puy-Saint-Vincent 1600', subEn: 'Puy-Saint-Vincent 1600' },
  { id: 'crapahute', still: `${VE}psv6.jpg`, link: PSV, fr: 'Le Crapahute', en: 'Le Crapahute', subFr: 'Front de neige 1600 · espace débutants', subEn: '1600 snow front · beginners’ area' },
  { id: 'pres', still: `${VE}psv2400.jpg`, link: PSV, fr: 'Télécombi des Prés', en: 'Prés chairlift', subFr: 'Arrivée · 1 800 m', subEn: 'Top station · 1,800 m' },
];
export const cams = () => CAMS;
