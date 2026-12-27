// Chamrousse (Belledonne, Isère): one village, which is also its own domain (/chamrousse/, /chamrousse/pistes/).
// Chamrousse 1650 (Recoin) and 1750 (Roche Béranger) are runs sectors of one page. Positions and elevations: IGN
// (geocoder, RGE ALTI, BD TOPO lifts with their 3D line); stations: Météo-France hourly data of département 38 (8 Dec 2026).
export const DOMAIN = { id: 'chamrousse', name: 'Chamrousse', region: { fr: 'Belledonne, Isère', en: 'Belledonne, Isère' },
  at: { fr: 'à Chamrousse', en: 'at Chamrousse' }, of: { fr: 'de Chamrousse', en: 'of Chamrousse' }, mapLabel: 'Relief de Chamrousse',
  credits: { fr: 'Webcams <a href="https://www.chamrousse.com/webcams.html" target="_blank" rel="noopener">Chamrousse</a> (Skaping)',
    en: 'Webcams <a href="https://www.chamrousse.com/webcams.html" target="_blank" rel="noopener">Chamrousse</a> (Skaping)' },
  // ---- the box of the domain (lon/lat): map, IGN vectors, OpenStreetMap runs, Sentinel-2 snow ----
  // Lifts span 45.102-45.140 N, 5.876-5.916 E (IGN BD TOPO); the box adds the Lacs Robert and the Grand Van to the east.
  bbox: { s: 45.09, w: 5.85, n: 45.15, e: 5.94 },
  snowAoi: [5.850, 45.090, 5.940, 45.150],
  // no resort report: chamrousse.com shows Digisnow widgets (no scraper), and no Lumiplan bulletin answers for
  // chamrousse, Chamrousse, chamrousse-1650, chamrousse-1750, chamrousse1650, chamrousse1750, chamrousse-station,
  // chamrousse-ski, chamrousse-recoin (8 Dec 2026)
  // ---- runs pipeline (scripts/pistes/) ----
  runs: {
    // No other alpine ski area inside the box (L'Arselle, south of Roche Béranger, is Chamrousse's own sector).
    KEEP: {},
    OTHER_AREAS: /prapoutel|7 laux|sept laux|col de porte/i,
    EXCLUDE_NAMES: /^$/,
    // Sectors ("resorts" in the code): a run belongs to the sector whose reference point is nearest to the run's
    // bottom half. `village` = the bottom station used for "top to village" routes (IGN BD TOPO lift bottoms).
    RESORTS: [
      { id: 'recoin', name: 'Chamrousse 1650 – Recoin', ref: [5.893, 45.125], village: [5.8797, 45.1254] }, // Croix gondola bottom
      { id: 'roche-beranger', name: 'Chamrousse 1750 – Roche Béranger', ref: [5.886, 45.111], village: [5.8770, 45.1105] }, // Bérangère chairlift bottom
    ],
    // official run list: none. chamrousse.com shows a Digisnow map; no lumiplay.link map answers for Chamrousse,
    // chamrousse, Chamrousse-1650, chamrousse1650, ChamRousse (8 Dec 2026).
    OFFICIAL: null, // no Lumiplan interactive map for this area: OpenStreetMap alone
    MELT_POINT: [5.89, 45.118],
  },
  // ---- runs app (assets/pistes/): opening view, official map, texts. `unit`: 'sector' or 'resort' (villages) ----
  runsApp: {
    unit: 'sector', center: [5.892, 45.118], zoom: 13.0,
    official: { open: 'https://www.chamrousse.com/ouverture-piste-remontee-alpin-nordique.html', url: 'https://www.chamrousse.com/ouverture-piste-remontee-alpin-nordique.html', host: 'chamrousse.com', of: { fr: 'de Chamrousse', en: 'Chamrousse' } },
    short: { recoin: 'Recoin', 'roche-beranger': 'Roche Béranger' },
    kicker: { fr: 'Chamrousse en chiffres', en: 'Chamrousse in numbers' },
    lead: { fr: 'Longueur, dénivelé, pente, soleil, neige : chaque piste de Chamrousse, de Recoin et Roche Béranger à la Croix, calculée à partir du relief LiDAR de l’IGN et de la carte OpenStreetMap. Touchez une piste sur la carte pour ouvrir sa fiche.',
      en: 'Length, drop, slope, sun, snow: every run of Chamrousse, from Recoin and Roche Béranger to the Croix, computed from the IGN LiDAR terrain and the OpenStreetMap map. Tap a run on the map to open its card.' },
    unitsNote: { fr: 'Recoin (1650) et Roche Béranger (1750)', en: 'Recoin (1650) and Roche Béranger (1750)' },
    weather: { fr: 'Neige & météo à Chamrousse', en: 'Snow & weather at Chamrousse' },
    calib: { fr: 'calée sur Les Sybelles (même méthode)', en: 'calibrated on Les Sybelles (same method)' },
  },
};

// Météo-France stations (département 38). nivo: Chamrousse Niverolles, manual snow observations in the ski season
// (2,022 m, on the ski area; no data yet this season on 8 Dec 2026). auto: Chamrousse (1,730 m, by the Recoin front de
// neige), hourly temperature, precipitation and snow depth.
const st = (id, name, elev, lat, lon, kind, at, of, short, km) => ({ id, name, short: short || name, elev, lat, lon, kind, at, of, ...(km ? { km } : {}) });
const NIVO = st('38567407', 'Chamrousse (Niverolles)', 2022, 45.120667, 5.895667, 'nivo', { fr: 'aux Niverolles', en: 'at Les Niverolles' }, { fr: 'des Niverolles', en: 'of Les Niverolles' }, 'Niverolles');
const AUTO = st('38567002', 'Chamrousse', 1730, 45.128, 5.878333, 'auto', { fr: 'à Chamrousse', en: 'at Chamrousse' }, { fr: 'de Chamrousse', en: 'of Chamrousse' });

export const RESORTS = {
  chamrousse: {
    id: 'chamrousse', name: 'Chamrousse', app: 'Chamrousse Météo',
    at: { fr: 'à Chamrousse', en: 'at Chamrousse' }, of: { fr: 'de Chamrousse', en: 'of Chamrousse' },
    region: { fr: 'Belledonne, Isère', en: 'Belledonne, Isère' },
    nivo: NIVO, auto: AUTO, stations: [NIVO, AUTO],
    // Chamrousse 1650 (Recoin), front de neige at the bottom of the Croix gondola (RGE ALTI 1,660 m; BD TOPO 1,672 m).
    // top: top of the Croix gondola by the Croix de Chamrousse, 2,255 m (IGN BD TOPO)
    lat: 45.1252, lon: 5.8790, elev: 1660,
    base: { z: 1660, name: 'Chamrousse 1650' },
    top: { z: 2255, at: [45.1258, 5.9026], name: 'Croix de Chamrousse', short: 'La Croix' },
    low: { z: 1414, name: 'Casserousse' }, // bottom of the Casserousse lift (RGE ALTI 1,414 m; BD TOPO 1,418 m)
    levels: [
      { z: 1414, fr: 'Bas de Casserousse', en: 'Bottom of Casserousse' },
      { z: 1660, fr: 'Chamrousse 1650', en: 'Chamrousse 1650' },
      { z: 1750, fr: 'Chamrousse 1750', en: 'Chamrousse 1750' }, // Roche Béranger, RGE ALTI 1,747 m
      { z: 2036, fr: 'Bachat Bouloud (sommet)', en: 'Bachat Bouloud (top)' }, // chairlift top (BD TOPO)
      { z: 2255, fr: 'Croix de Chamrousse', en: 'Croix de Chamrousse' },
    ],
    map: { center: [5.8920, 45.1180], zoom: 13.1 },
    resortPage: { fr: 'https://www.chamrousse.com/', en: 'https://en.chamrousse.com/' },
    camsPage: 'https://www.chamrousse.com/webcams.html',
    // Météo-France avalanche bulletin (BERA): massif Belledonne
    ava: { fr: 'massif de Belledonne', en: 'Belledonne massif', pick: 'Belledonne', url: 'https://meteofrance.com/meteo-montagne/belledonne' },
    avaMassif: 'Belledonne',
    dataDir: '',
  },
};

export const COMMON = {
  nivo: NIVO, auto: AUTO,
  stations: [NIVO, AUTO],
  // Météo-France stations measuring snow depth in and around the domain, used to calibrate the snow-on-the-ground map;
  // slope (°) and aspect (direction faced, ° from N) from IGN RGE ALTI over ±50 m
  snowStations: [
    { id: '38567407', name: 'Chamrousse (Niverolles)', elev: 2022, lat: 45.120667, lon: 5.895667, manual: true, slope: 17, aspect: 281 },
    { id: '38567002', name: 'Chamrousse', elev: 1730, lat: 45.128, lon: 5.878333, slope: 11, aspect: 187 },
    { id: '38002408', name: 'Prapoutel', elev: 1595, lat: 45.253833, lon: 6.016333, manual: true, slope: 13, aspect: 289 },
    { id: '38005402', name: "L'Aigleton (nivose)", elev: 2240, lat: 45.231, lon: 6.038167, slope: 20, aspect: 89 },
    { id: '38472403', name: 'Col de Porte (nivose)', elev: 1325, lat: 45.295, lon: 5.765333, slope: 7, aspect: 352 },
    { id: '38264400', name: 'L’Alpe du Grand Serre', elev: 1382, lat: 45.020833, lon: 5.8625, manual: true, slope: 13, aspect: 45 },
    { id: '38289401', name: "Oz (L'Olmet)", elev: 1350, lat: 45.128167, lon: 6.071667, manual: true, slope: 12, aspect: 279 },
    // Saint-Hilaire nivose: RGE ALTI gives 1,685 m and a 34° slope at the listed position (listed 1,756 m): the position
    // is probably off by some tens of metres; kept, slope uncertain
    { id: '38395403', name: 'Saint-Hilaire (nivose)', elev: 1756, lat: 45.313833, lon: 5.8635, slope: 34, aspect: 138 },
  ],
  bounds: [[5.75, 45.03], [6.02, 45.22]],
  // map labels (IGN geocoder positions, RGE ALTI elevations)
  places: [
    { name: 'Recoin', lat: 45.1253, lon: 5.8752, z: 1632, kind: 'village' },
    { name: 'Roche Béranger', lat: 45.1107, lon: 5.8752, z: 1733, kind: 'village' },
    { name: 'Bachat Bouloud', lat: 45.1032, lon: 5.8811, z: 1712, kind: 'hamlet' },
    { name: 'Croix de Chamrousse', lat: 45.1258, lon: 5.9026, z: 2245, kind: 'peak' },
    { name: 'Le Grand Van', lat: 45.1309, lon: 5.9308, z: 2427, kind: 'peak' },
  ],
};

// Tabular API resources of Météo-France hourly data for département 38 (data.gouv.fr)
export const MF = {
  latest: '98414f57-6983-40a8-9d6d-2eecdd2b7807', // HOR_departement_38_periode_2025-2026
  previous: 'eb4773a8-04d6-4cd4-a09e-8c19d1bfd0d4', // HOR_departement_38_periode_2020-2024
};

// Webcams: Skaping panoramas listed on chamrousse.com. A still every `step` minutes (Paris time, at minute `offset`) in
// the public archive (`path`); `page` (Skaping viewer) opens as the live view. Steps probed on the archive, 8 Dec 2026.
// The Recoin front-de-neige camera has only an archive page on Skaping (no live viewer): `link` instead of `page`.
const SK = 'https://www.skaping.com/';
const CAMS = [
  { id: 'recoin', path: 'chamrousse-front-de-neige/snap', step: 15, offset: 5, link: `${SK}chamrousse/recoin/archives`, fr: 'Recoin', en: 'Recoin', subFr: 'Front de neige · 1 650 m', subEn: 'Snow front · 1,650 m' },
  { id: 'roche-beranger', page: `${SK}chamrousse/roche-beranger`, path: 'chamrousse/roche-beranger', step: 10, offset: 0, fr: 'Roche Béranger', en: 'Roche Béranger', subFr: 'Chamrousse 1750', subEn: 'Chamrousse 1750' },
  { id: 'casserousse', page: `${SK}chamrousse/panorama-casserousse`, path: 'chamrousse/panorama-casserousse', step: 30, offset: 1, fr: 'Sommet Casserousse', en: 'Casserousse summit', subFr: 'Chamrousse · 1 870 m', subEn: 'Chamrousse · 1,870 m' },
  { id: 'cretes', page: `${SK}chamrousse/les-cretes`, path: 'chamrousse/les-cretes', step: 30, offset: 0, fr: 'Les Crêtes', en: 'Les Crêtes', subFr: 'Chamrousse · 2 150 m', subEn: 'Chamrousse · 2,150 m' },
  { id: 'la-croix', page: `${SK}chamrousse/la-croix`, path: 'chamrousse/la-croix', step: 10, offset: 0, fr: 'La Croix', en: 'La Croix', subFr: 'Haut du domaine · 2 250 m', subEn: 'Top of the ski area · 2,250 m' },
];
export const cams = () => CAMS;
