// Montgenèvre (Briançonnais, Hautes-Alpes): one village, which is also its own domain (/montgenevre/,
// /montgenevre/pistes/). Montgenèvre is the French end of the Via Lattea; the Italian part (Clavière, Cesana,
// Sansicario, Sestriere, Sauze d'Oulx, Pragelato) is left out: the box stops at the border (the runs pipeline uses the
// IGN LiDAR, France only). Positions and elevations: IGN (geocoder, RGE ALTI, BD TOPO lifts with their 3D line);
// stations: Météo-France hourly data of département 05 (8 Dec 2026).
export const DOMAIN = { id: 'montgenevre', name: 'Montgenèvre', region: { fr: 'Briançonnais, Hautes-Alpes', en: 'Briançonnais, Hautes-Alpes' },
  at: { fr: 'à Montgenèvre', en: 'at Montgenèvre' }, of: { fr: 'de Montgenèvre', en: 'of Montgenèvre' }, mapLabel: 'Relief de Montgenèvre',
  credits: { fr: 'Webcams <a href="https://montgenevre.com/hiver/en-direct/webcams-montgenevre" target="_blank" rel="noopener">Montgenèvre</a> (Trinum / Webcam-hd)',
    en: 'Webcams <a href="https://montgenevre.com/hiver/en-direct/webcams-montgenevre" target="_blank" rel="noopener">Montgenèvre</a> (Trinum / Webcam-hd)' },
  // ---- the box of the domain (lon/lat): map, IGN vectors, OpenStreetMap runs, Sentinel-2 snow ----
  // French lifts span 44.894-44.960 N, 6.70-6.75 E (IGN BD TOPO). The border runs about 6.75 E near the col (the top of
  // the Rocher de l'Aigle gondola, 6.7496 E, is in Montgenèvre; Clavière, 6.750 E at 44.939 N, is in Italy): the east
  // edge (6.76) takes a thin strip of Italy around Clavière.
  bbox: { s: 44.88, w: 6.68, n: 44.975, e: 6.76 },
  snowAoi: [6.680, 44.880, 6.760, 44.975],
  // no resort report: no Lumiplan bulletin answers for montgenevre, mont-genevre, Montgenevre, montgenevre1860,
  // montgenevre-vialattea (8 Dec 2026), and montgenevre.com shows no third-party bulletin
  // ---- runs pipeline (scripts/pistes/) ----
  runs: {
    // Italian runs (Clavière) inside the box: removed by KEEP (midpoint west of 6.752, an approximation of the
    // border; uncertain by ~200 m near the Col Bœuf / La Coche lifts, which cross it) and by their OSM ski-area
    // outlines. 'via lattea' is NOT in OTHER_AREAS: an OSM outline of that name may also cover Montgenèvre.
    KEEP: { e: 6.752 },
    OTHER_AREAS: /clavi[eè]re|cesana|sansicario|sestri[eè]re|sauze|pragelato/i,
    EXCLUDE_NAMES: /^$/,
    // Sectors ("resorts" in the code): a run belongs to the sector whose reference point is nearest to the run's
    // bottom half. `village` = the bottom station used for "top to village" routes (IGN BD TOPO lift bottoms).
    RESORTS: [
      { id: 'chalvet', name: 'Le Chalvet', ref: [6.718, 44.945], village: [6.7268, 44.9334] },
      { id: 'gondrans', name: 'Les Gondrans', ref: [6.725, 44.912], village: [6.7217, 44.9296] },
    ],
    // official run list: none found. montgenevre.com shows a static trail map; no lumiplay.link map answers for
    // Montgenevre, montgenevre, mont-genevre, montgenevre-ski, Montgenevre-Via-Lattea (8 Dec 2026). Placeholder below:
    // fetch-official.mjs will warn and keep nothing until a source is chosen.
    OFFICIAL: null, // no Lumiplan interactive map for this area (checked 8 Dec 2026; the resort's own map is not Lumiplan): OpenStreetMap alone
    MELT_POINT: [6.72, 44.93],
  },
  // ---- runs app (assets/pistes/): opening view, official map, texts. `unit`: 'sector' or 'resort' (villages) ----
  runsApp: {
    unit: 'sector', center: [6.722, 44.928], zoom: 12.6,
    official: { open: 'https://montgenevre.com/hiver/en-direct/infos-neige', url: 'https://montgenevre.com/hiver/ski/plan-des-pistes', host: 'montgenevre.com', of: { fr: 'de Montgenèvre', en: 'Montgenèvre' } },
    short: {},
    kicker: { fr: 'Montgenèvre en chiffres', en: 'Montgenèvre in numbers' },
    lead: { fr: 'Longueur, dénivelé, pente, soleil, neige : chaque piste de Montgenèvre, côté français de la Via Lattea, calculée à partir du relief LiDAR de l’IGN et de la carte OpenStreetMap. Touchez une piste sur la carte pour ouvrir sa fiche.',
      en: 'Length, drop, slope, sun, snow: every run of Montgenèvre, the French side of the Via Lattea, computed from the IGN LiDAR terrain and the OpenStreetMap map. Tap a run on the map to open its card.' },
    unitsNote: { fr: 'Le Chalvet et Les Gondrans', en: 'Le Chalvet and Les Gondrans' },
    weather: { fr: 'Neige & météo à Montgenèvre', en: 'Snow & weather at Montgenèvre' },
    calib: { fr: 'calée sur Les Sybelles (même méthode)', en: 'calibrated on Les Sybelles (same method)' },
  },
};

export const RESORTS = {
  montgenevre: {
    id: 'montgenevre', name: 'Montgenèvre', app: 'Montgenèvre Météo',
    at: { fr: 'à Montgenèvre', en: 'at Montgenèvre' }, of: { fr: 'de Montgenèvre', en: 'of Montgenèvre' },
    region: { fr: 'Briançonnais, Hautes-Alpes', en: 'Briançonnais, Hautes-Alpes' },
    // Village / front de neige at the col (IGN, 1,863 m; the resort says 1,860 m)
    lat: 44.9317, lon: 6.7217, elev: 1860,
    base: { z: 1860, name: 'Montgenèvre' },
    // Highest lift-served point on the French side: top of the Rocher de l'Aigle gondola, 2,589 m (IGN BD TOPO). The
    // resort gives "1,850 m to 2,648 m" for Montgenèvre; 2,648 m may be an Italian-side lift (not checked).
    top: { z: 2589, at: [44.9076, 6.7445], name: 'Rocher de l’Aigle', short: 'Rocher de l’Aigle' },
    low: { z: 1366, name: 'Les Alberts' },
    levels: [
      { z: 1860, fr: 'Montgenèvre', en: 'Montgenèvre' },
      { z: 2140, fr: 'Le Chalvet (gare)', en: 'Le Chalvet (station)' },
      { z: 2457, fr: 'Les Gondrans', en: 'Les Gondrans' },
      { z: 2576, fr: 'Le Chalvet', en: 'Le Chalvet' },
      { z: 2589, fr: 'Rocher de l’Aigle', en: 'Rocher de l’Aigle' },
    ],
    map: { center: [6.7250, 44.9280], zoom: 12.8 },
    resortPage: { fr: 'https://montgenevre.com/', en: 'https://montgenevre.com/en/' },
    camsPage: 'https://montgenevre.com/hiver/en-direct/webcams-montgenevre',
    // Météo-France avalanche bulletin (BERA): Montgenèvre is in massif Thabor (OPP13, meteofrance.com resort page)
    ava: { fr: 'massif du Thabor', en: 'Thabor massif', pick: 'Thabor', url: 'https://meteofrance.com/meteo-montagne/thabor' },
    avaMassif: 'Thabor',
    dataDir: '',
  },
};

// Météo-France stations (positions and elevations as listed by Météo-France; slope/aspect from IGN RGE ALTI ±50 m)
// nivo: the resort's manual snow observations in the ski season (no data yet this season on 8 Dec 2026: last record
// 6 Apr 2026). Its listed elevation (2,134 m) is 55 m above the DEM at its listed position (2,079 m): the position may
// be rounded. auto: Cervières (1,614 m, 7 km south), hourly temperature, precipitation and snow depth, all year.
const NIVO = { id: '05085403', name: 'Montgenèvre', short: 'Montgenèvre', elev: 2134, lat: 44.938167, lon: 6.7195, kind: 'nivo',
  at: { fr: 'à Montgenèvre', en: 'at Montgenèvre' }, of: { fr: 'de Montgenèvre', en: 'of Montgenèvre' } };
const AUTO = { id: '05027001', name: 'Cervières', short: 'Cervières', elev: 1614, lat: 44.869333, lon: 6.7235, km: 7, kind: 'auto',
  at: { fr: 'à Cervières', en: 'at Cervières' }, of: { fr: 'de Cervières', en: 'of Cervières' } };

export const COMMON = {
  nivo: NIVO, auto: AUTO,
  stations: [NIVO, AUTO],
  // Météo-France stations measuring snow depth within ~20 km, used to calibrate the snow-on-the-ground model
  snowStations: [
    { id: '05085403', name: 'Montgenèvre', elev: 2134, lat: 44.938167, lon: 6.7195, manual: true, slope: 21, aspect: 149 },
    { id: '05027001', name: 'Cervières', elev: 1614, lat: 44.869333, lon: 6.7235, slope: 9, aspect: 292 },
    { id: '05183001', name: 'Villar-Saint-Pancrace', elev: 1310, lat: 44.880333, lon: 6.640333, slope: 6, aspect: 262 },
    { id: '05133400', name: 'Chantemerle', elev: 1905, lat: 44.9245, lon: 6.571333, manual: true, slope: 6, aspect: 32 },
    { id: '05079400', name: 'Le Monêtier-les-Bains', elev: 2185, lat: 44.949833, lon: 6.501, manual: true, slope: 10, aspect: 36 },
    { id: '05007003', name: 'Arvieux', elev: 1825, lat: 44.796, lon: 6.728, slope: 7, aspect: 156 },
  ],
  bounds: [[6.58, 44.83], [6.86, 45.02]],
  // Curated labels (IGN geocoder positions, RGE ALTI elevations)
  places: [
    { name: 'Montgenèvre', lat: 44.9317, lon: 6.7217, z: 1863, kind: 'village' },
    { name: 'Les Alberts', lat: 44.9262, lon: 6.6855, z: 1366, kind: 'hamlet' },
    { name: 'La Vachette', lat: 44.9173, lon: 6.6744, z: 1353, kind: 'hamlet' },
    { name: 'Clavière', lat: 44.9389, lon: 6.7501, z: 1768, kind: 'hamlet' }, // Italy
    { name: 'Rocher de l’Aigle', lat: 44.9076, lon: 6.7445, z: 2529, kind: 'peak' },
    { name: 'Le Chenaillet', lat: 44.9026, lon: 6.7402, z: 2640, kind: 'peak' },
    { name: 'Serre Thibaud', lat: 44.9523, lon: 6.7255, z: 2540, kind: 'peak' },
    { name: 'Col de l’Alpet', lat: 44.9581, lon: 6.7192, z: 2446, kind: 'peak' },
  ],
};

// Tabular API resources of Météo-France hourly data for département 05 (data.gouv.fr)
export const MF = {
  latest: '053768ac-e0ce-4305-8d4a-c6d043ed5525', // HOR_departement_05_periode_2025-2026
  previous: '75e05a20-891b-457d-9f9d-958642494517', // HOR_departement_05_periode_2020-2024
};

// Webcams: Trinum / Webcam-hd cameras listed on montgenevre.com. Each publishes its latest image at a fixed URL
// (`still`, overwritten in place; all HTTP 200 and updated on 8 Dec 2026), with a viewer page (`link`).
const TRINUM = 'https://www.trinum.com/ibox/ftpcam/';
const VIEWER = 'https://app.webcam-hd.com/montgenevre/';
const CAMS = [
  { id: 'front-de-neige', still: `${TRINUM}montgenevre_front-de-neige.jpg`, link: `${VIEWER}front-de-neige`, fr: 'Front de neige', en: 'Snow front', subFr: 'Montgenèvre · 1 860 m', subEn: 'Montgenèvre · 1,860 m' },
  { id: 'col', still: `${TRINUM}montgenevre_eglise.jpg`, link: `${VIEWER}eglise`, fr: 'Col de Montgenèvre', en: 'Col de Montgenèvre', subFr: 'Le village', subEn: 'The village' },
  { id: 'serre-thibaud', still: `${TRINUM}montgenevre_thibaud.jpg`, link: `${VIEWER}serre-thibaud`, fr: 'Serre Thibaud', en: 'Serre Thibaud', subFr: 'Sommet du télémix · 2 527 m', subEn: 'Top of the chairlift · 2,527 m' },
  { id: 'gondrans', still: `${TRINUM}mtgenevre_sommet-des-gondrans.jpg`, link: `${VIEWER}sommet-des-gondrans`, fr: 'Les Gondrans', en: 'Les Gondrans', subFr: 'Sommet du télésiège · 2 457 m', subEn: 'Top of the chairlift · 2,457 m' },
  { id: 'aigle', still: `${TRINUM}montgenevre_aigle.jpg`, link: `${VIEWER}ts-aigle`, fr: 'Rocher de l’Aigle', en: 'Rocher de l’Aigle', subFr: 'Haut du domaine · 2 589 m', subEn: 'Top of the ski area · 2,589 m' },
  { id: 'crete', still: `${TRINUM}montgenevre_sommet-ts-crete.jpg`, link: `${VIEWER}sommet-ts-crete`, fr: 'La Crête', en: 'La Crête', subFr: 'Sommet du télésiège · 2 458 m', subEn: 'Top of the chairlift · 2,458 m' },
];
export const cams = () => CAMS;
