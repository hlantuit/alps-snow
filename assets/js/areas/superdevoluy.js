// SuperDévoluy and La Joue du Loup (Dévoluy, Hautes-Alpes): one ski area, linked on skis, with one weather page
// (/superdevoluy/) and one runs section (/superdevoluy/pistes/). La Joue du Loup (1,460 m, 3 km north-west, same
// stations, same Lumiplan bulletin) is a runs sector, not a page. Positions and elevations: IGN (geocoder, RGE ALTI,
// BD TOPO lifts with their 3D line); stations: Météo-France hourly data of département 05 (8 Dec 2026).
export const DOMAIN = { id: 'superdevoluy', name: 'SuperDévoluy', region: { fr: 'Dévoluy, Hautes-Alpes', en: 'Dévoluy, Hautes-Alpes' },
  at: { fr: 'à SuperDévoluy', en: 'at SuperDévoluy' }, of: { fr: 'de SuperDévoluy', en: 'of SuperDévoluy' }, mapLabel: 'Relief du Dévoluy',
  credits: { fr: 'Webcams <a href="https://www.ledevoluy.com/hiver/en-live/webcams/" target="_blank" rel="noopener">Le Dévoluy</a> (Trinum / Webcam-hd) · bulletin de la station Lumiplan',
    en: 'Webcams <a href="https://www.ledevoluy.com/hiver/en-live/webcams/" target="_blank" rel="noopener">Le Dévoluy</a> (Trinum / Webcam-hd) · resort report Lumiplan' },
  // ---- the box of the domain (lon/lat): map, IGN vectors, OpenStreetMap runs, Sentinel-2 snow ----
  // Ski lifts span 44.639-44.688 N, 5.889-5.930 E (IGN BD TOPO); the box also takes the private Pic de Bure cable car
  // (observatory access, top 44.6345 N, 2,575 m: not a ski lift).
  bbox: { s: 44.625, w: 5.86, n: 44.70, e: 5.96 },
  snowAoi: [5.860, 44.625, 5.960, 44.700],
  // resort snow report (data/resort.json): the Lumiplan bulletin "super-devoluy" (Station 1,500 m, Jas 1,900 m, Sommarel
  // 2,375 m), embedded on ledevoluy.com's "info live" page
  report: { source: 'lumiplan', station: 'super-devoluy' },
  // ---- runs pipeline (scripts/pistes/) ----
  runs: {
    KEEP: {},
    OTHER_AREAS: /col du festre|lus-la-croix|gap.bayard/i,
    EXCLUDE_NAMES: /^$/,
    // Sectors ("resorts" in the code): a run belongs to the sector whose reference point is nearest to the run's
    // bottom half. `village` = the bottom station used for "top to village" routes (IGN BD TOPO lift bottoms).
    RESORTS: [
      { id: 'superdevoluy', name: 'SuperDévoluy', ref: [5.912, 44.662], village: [5.9297, 44.6741] }, // Pélourenq chairlift bottom
      { id: 'joue-du-loup', name: 'La Joue du Loup', ref: [5.893, 44.672], village: [5.8918, 44.6865] }, // Fontettes télémix bottom
    ],
    // official run list: the Lumiplan interactive map "devoluy" (57 alpine runs green to black, no GPS lines, 22 lifts,
    // 8 Dec 2026), embedded on ledevoluy.com's run-map page
    OFFICIAL: { map: 'devoluy', min: 40, source: 'https://www.ledevoluy.com/hiver/ski-et-glisse/le-plan-des-pistes/ (Lumiplan)' },
    MELT_POINT: [5.905, 44.665],
  },
  // ---- runs app (assets/pistes/): opening view, official map, texts. `unit`: 'sector' or 'resort' (villages) ----
  runsApp: {
    unit: 'sector', center: [5.908, 44.663], zoom: 12.8,
    official: { url: 'https://www.ledevoluy.com/hiver/ski-et-glisse/le-plan-des-pistes/', host: 'ledevoluy.com', of: { fr: 'du Dévoluy', en: 'Le Dévoluy' } },
    short: {},
    kicker: { fr: 'SuperDévoluy en chiffres', en: 'SuperDévoluy in numbers' },
    lead: { fr: 'Longueur, dénivelé, pente, soleil, neige : chaque piste de SuperDévoluy et de la Joue du Loup, calculée à partir du relief LiDAR de l’IGN et de la carte OpenStreetMap. Touchez une piste sur la carte pour ouvrir sa fiche.',
      en: 'Length, drop, slope, sun, snow: every run of SuperDévoluy and La Joue du Loup, computed from the IGN LiDAR terrain and the OpenStreetMap map. Tap a run on the map to open its card.' },
    unitsNote: { fr: 'SuperDévoluy et la Joue du Loup', en: 'SuperDévoluy and La Joue du Loup' },
    weather: { fr: 'Neige & météo à SuperDévoluy', en: 'Snow & weather at SuperDévoluy' },
    calib: { fr: 'calée sur Les Sybelles (même méthode)', en: 'calibrated on Les Sybelles (same method)' },
  },
};

// Météo-France stations (département 05). nivo: SuperDévoluy's manual snow observations in the ski season (1,915 m, on
// the ski area; no data yet this season on 8 Dec 2026). auto: Agnières-en-Dévoluy (1,244 m, 4 km north-west, 1.5 km
// from La Joue du Loup), hourly temperature, precipitation and snow depth.
const st = (id, name, elev, lat, lon, kind, at, of, short, km) => ({ id, name, short: short || name, elev, lat, lon, kind, at, of, ...(km ? { km } : {}) });
const NIVO = st('05139405', 'SuperDévoluy', 1915, 44.6655, 5.906667, 'nivo', { fr: 'à SuperDévoluy', en: 'at SuperDévoluy' }, { fr: 'de SuperDévoluy', en: 'of SuperDévoluy' });
const AUTO = st('05139006', 'Agnières-en-Dévoluy', 1244, 44.696167, 5.880833, 'auto', { fr: 'à Agnières-en-Dévoluy', en: 'at Agnières-en-Dévoluy' }, { fr: 'd’Agnières-en-Dévoluy', en: 'of Agnières-en-Dévoluy' }, 'Agnières', 4);

export const RESORTS = {
  superdevoluy: {
    id: 'superdevoluy', name: 'SuperDévoluy', app: 'SuperDévoluy Météo',
    at: { fr: 'à SuperDévoluy', en: 'at SuperDévoluy' }, of: { fr: 'de SuperDévoluy', en: 'of SuperDévoluy' },
    region: { fr: 'Dévoluy, Hautes-Alpes', en: 'Dévoluy, Hautes-Alpes' },
    nivo: NIVO, auto: AUTO, stations: [NIVO, AUTO],
    // front de neige at the bottom of the Pélourenq chairlift (RGE ALTI 1,487 m; BD TOPO lift bottoms 1,481-1,496 m;
    // "1,500 m" in the bulletin). top: top of the Pierra T-bar, 2,505 m (IGN BD TOPO; the Pic de Bure cable car above
    // is private)
    lat: 44.6745, lon: 5.9285, elev: 1490,
    base: { z: 1490, name: 'SuperDévoluy' },
    top: { z: 2505, at: [44.6390, 5.8998], name: 'Le Pierra', short: 'Le Pierra' },
    low: { z: 1287, name: 'Saint-Étienne-en-Dévoluy' }, // IGN geocoder, RGE ALTI
    levels: [
      { z: 1460, fr: 'La Joue du Loup', en: 'La Joue du Loup' }, // Fontettes télémix bottom (BD TOPO 1,466 m, RGE ALTI 1,456 m)
      { z: 1490, fr: 'SuperDévoluy', en: 'SuperDévoluy' },
      { z: 1900, fr: 'Le Jas', en: 'Le Jas' }, // bulletin point "Jas 1900"
      { z: 2375, fr: 'Sommarel', en: 'Sommarel' }, // bulletin 2,375 m; chairlift top 2,379 m (BD TOPO)
      { z: 2505, fr: 'Le Pierra', en: 'Le Pierra' },
    ],
    map: { center: [5.9080, 44.6630], zoom: 12.9 },
    resortPage: { fr: 'https://www.ledevoluy.com/hiver/', en: 'https://www.ledevoluy.com/winter/' },
    camsPage: 'https://www.ledevoluy.com/hiver/en-live/webcams/',
    // Météo-France avalanche bulletin (BERA): massif Dévoluy
    ava: { fr: 'massif du Dévoluy', en: 'Dévoluy massif', pick: 'Dévoluy', url: 'https://meteofrance.com/meteo-montagne/devoluy' },
    avaMassif: 'Dévoluy',
    dataDir: '',
  },
};

export const COMMON = {
  nivo: NIVO, auto: AUTO,
  stations: [NIVO, AUTO],
  // Météo-France stations measuring snow depth in and around the domain, used to calibrate the snow-on-the-ground map;
  // slope (°) and aspect (direction faced, ° from N) from IGN RGE ALTI over ±50 m
  snowStations: [
    { id: '05139405', name: 'SuperDévoluy', elev: 1915, lat: 44.6655, lon: 5.906667, manual: true, slope: 6, aspect: 26 },
    { id: '05139006', name: 'Agnières-en-Dévoluy', elev: 1244, lat: 44.696167, lon: 5.880833, slope: 6, aspect: 99 },
    { id: '38264400', name: 'L’Alpe du Grand Serre', elev: 1382, lat: 45.020833, lon: 5.8625, manual: true, slope: 13, aspect: 45 },
    { id: '05064403', name: 'Les Portes-en-Valgaudemar', elev: 1270, lat: 44.81, lon: 6.195333, manual: true, slope: 18, aspect: 93 },
    { id: '05145002', name: 'Saint-Jean-Saint-Nicolas', elev: 1210, lat: 44.670833, lon: 6.209833, slope: 9, aspect: 186 },
    { id: '05096404', name: 'Orcières (Nivose)', elev: 2280, lat: 44.719, lon: 6.333667, slope: 3, aspect: 216 },
    { id: '05114402', name: 'Réallon', elev: 1716, lat: 44.579333, lon: 6.352333, manual: true, slope: 12, aspect: 48 },
  ],
  bounds: [[5.75, 44.55], [6.05, 44.78]],
  // map labels (IGN geocoder positions, RGE ALTI elevations)
  places: [
    { name: 'SuperDévoluy', lat: 44.6783, lon: 5.9270, z: 1497, kind: 'village' },
    { name: 'La Joue du Loup', lat: 44.6900, lon: 5.8936, z: 1447, kind: 'village' },
    { name: 'Saint-Étienne-en-Dévoluy', lat: 44.6902, lon: 5.9439, z: 1287, kind: 'hamlet' },
    { name: 'Agnières-en-Dévoluy', lat: 44.6948, lon: 5.8808, z: 1247, kind: 'hamlet' },
    { name: 'Sommarel', lat: 44.6428, lon: 5.9005, z: 2351, kind: 'peak' },
    { name: 'Pic de Bure', lat: 44.6266, lon: 5.9351, z: 2665, kind: 'peak' },
    { name: 'Col du Festre', lat: 44.6670, lon: 5.8573, z: 1442, kind: 'peak' },
  ],
};

// Tabular API resources of Météo-France hourly data for département 05 (data.gouv.fr)
export const MF = {
  latest: '053768ac-e0ce-4305-8d4a-c6d043ed5525', // HOR_departement_05_periode_2025-2026
  previous: '75e05a20-891b-457d-9f9d-958642494517', // HOR_departement_05_periode_2020-2024
};

// Webcams listed on ledevoluy.com: Trinum stills, overwritten in place; `link` opens their Webcam-hd viewer. All probed
// HTTP 200 and updated within the hour on 8 Dec 2026. Left out: Fontettes (last image 1 Dec 2026) and a Viewsurf camera.
const TRINUM = 'https://www.trinum.com/ibox/ftpcam/';
const VIEWER = 'https://app.webcam-hd.com/';
const CAMS = [
  { id: 'superdevoluy', still: `${TRINUM}superdevoluy_superdevoluy.jpg`, link: `${VIEWER}superdevoluy/village`, fr: 'Front de neige', en: 'Snow front', subFr: 'SuperDévoluy · 1 500 m', subEn: 'SuperDévoluy · 1,500 m' },
  { id: 'joue-du-loup', still: `${TRINUM}superdevoluy_la-joue-du-loup.jpg`, link: `${VIEWER}superdevoluy/la-joue-du-loup`, fr: 'La Joue du Loup', en: 'La Joue du Loup', subFr: 'Front de neige · 1 500 m', subEn: 'Snow front · 1,500 m' },
  { id: 'snowpark', still: `${TRINUM}superdevoluy_snowpark.jpg`, link: `${VIEWER}superdevoluy/snowpark`, fr: 'Snowpark', en: 'Snowpark', subFr: 'Cœur du domaine', subEn: 'Heart of the ski area' },
  { id: 'genepy', still: `${TRINUM}superdevoluy_sommet-genepy.jpg`, link: `${VIEWER}superdevoluy/sommet-genepy`, fr: 'Sommet du Génépy', en: 'Génépy summit', subFr: 'Vers le Pierra · 2 230 m', subEn: 'Towards Le Pierra · 2,230 m' },
];
export const cams = () => CAMS;
