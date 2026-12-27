// Le Seignus (Val d’Allos, Haut-Verdon, Alpes-de-Haute-Provence): the ski area above Allos village. Its neighbour up the
// valley, La Foux d’Allos, is not linked on skis and belongs to the domain espace-lumiere. Lifts and places: OpenStreetMap,
// elevations IGN RGE ALTI (15 Dec 2026); stations: Météo-France hourly data of département 04.
export const DOMAIN = { id: 'le-seignus', name: 'Le Seignus', region: { fr: 'Haut-Verdon, Alpes-de-Haute-Provence', en: 'Haut-Verdon, Alpes-de-Haute-Provence' },
  at: { fr: 'au Seignus', en: 'at Le Seignus' }, of: { fr: 'du Seignus', en: 'of Le Seignus' }, mapLabel: 'Relief du Seignus',
  credits: { fr: 'Stations <a href="https://meteo.data.gouv.fr/" target="_blank" rel="noopener">Météo-France</a>, données ouvertes',
    en: '<a href="https://meteo.data.gouv.fr/" target="_blank" rel="noopener">Météo-France</a> stations, open data' },
  // box of the OpenStreetMap runs and lifts, +800 m
  bbox: { s: 44.208, w: 6.581, n: 44.25, e: 6.637 },
  snowAoi: [6.581, 44.208, 6.637, 44.25],
  // Lumiplan resort bulletin (checked 15 Dec 2026)
  report: { source: 'lumiplan', station: 'seignus' },
  runs: {
    KEEP: {},
    OTHER_AREAS: /(?!)/i,
    EXCLUDE_NAMES: /(?!)/, // keep unnamed OSM runs: shown as links
    RESORTS: [
      { id: 'seignus', name: 'Le Seignus', ref: [6.604,44.228], village: [6.6155,44.24] },
    ],
    OFFICIAL: null, // no Lumiplan interactive map for this area: OpenStreetMap alone
    MELT_POINT: [6.604,44.229],
  },
  runsApp: {
    unit: 'sector', center: [6.604,44.229], zoom: 13.2,
    official: { url: 'https://www.valdallos.com/', host: 'valdallos.com', of: { fr: 'du Seignus', en: 'Le Seignus' } },
    short: { 'seignus': 'Le Seignus' },
    kicker: { fr: 'Le Seignus en chiffres', en: 'Le Seignus in numbers' },
    lead: { fr: 'Longueur, dénivelé, pente, soleil, neige : chaque piste du Seignus, du front de neige au sommet de l’Autapie, calculée à partir du relief LiDAR de l’IGN et de la carte OpenStreetMap. Touchez une piste sur la carte pour ouvrir sa fiche.',
      en: 'Length, drop, slope, sun, snow: every run of Le Seignus, from the snow front to the Autapie summit, computed from the IGN LiDAR terrain and the OpenStreetMap map. Tap a run on the map to open its card.' },
    unitsNote: { fr: 'Le Seignus', en: 'Le Seignus' },
    weather: { fr: 'Neige & météo au Seignus', en: 'Snow & weather at Le Seignus' },
    calib: { fr: 'calée sur Les Sybelles (même méthode)', en: 'calibrated on Les Sybelles (same method)' },
  },
};

// Météo-France stations (département 04). auto: Allos (1,400 m, in the valley below), hourly temperature and precipitation, no
// snow depth. nivo: La Foux d’Allos (1,900 m, 7 km up the same valley), manual snow observations in the ski season.
const st = (id, name, elev, lat, lon, kind, at, of, short) => ({ id, name, short: short || name, elev, lat, lon, kind, at, of });
const NIVO = st('04006400', 'La Foux d’Allos', 1900, 44.289833, 6.561667, 'nivo', { fr: 'à la Foux d’Allos', en: 'at La Foux d’Allos' }, { fr: 'de la Foux d’Allos', en: 'of La Foux d’Allos' });
const AUTO = st('04006005', 'Allos', 1400, 44.2425, 6.625333, 'auto', { fr: 'à Allos', en: 'at Allos' }, { fr: 'd’Allos', en: 'of Allos' });

export const RESORTS = {
  'le-seignus': {
    id: 'le-seignus', name: 'Le Seignus', app: 'Le Seignus Météo',
    at: { fr: 'au Seignus', en: 'at Le Seignus' }, of: { fr: 'du Seignus', en: 'of Le Seignus' },
    region: { fr: 'Haut-Verdon, Alpes-de-Haute-Provence', en: 'Haut-Verdon, Alpes-de-Haute-Provence' },
    nivo: NIVO, auto: AUTO, stations: [NIVO, AUTO],
    lat: 44.2405, lon: 6.6162, elev: 1523,
    base: { z: 1523, name: 'Le Seignus' },
    top: { z: 2415, at: [44.2164, 6.5983], name: 'Sommet de l’Autapie' },
    low: { z: 1515, name: 'Le Seignus' },
    levels: [
      { z: 1523, fr: 'Le Seignus', en: 'Le Seignus' },
      { z: 1857, fr: 'Pied du Gros Tapy', en: 'Foot of Gros Tapy' },
      { z: 2092, fr: 'Haut de Font Frède', en: 'Top of Font Frède' },
      { z: 2415, fr: 'Sommet de l’Autapie', en: 'Autapie summit' },
    ],
    map: { center: [6.604,44.229], zoom: 13.1 },
    resortPage: { fr: 'https://www.valdallos.com/', en: 'https://www.valdallos.com/' },
    ava: { fr: 'massif Haut-Var Haut-Verdon', en: 'Haut-Var Haut-Verdon massif', pick: 'Haut-Var Haut-Verdon', url: 'https://meteofrance.com/meteo-montagne/haut-var-haut-verdon' },
    avaMassif: 'Haut-Var Haut-Verdon',
    dataDir: '',
  },
};

export const COMMON = {
  nivo: NIVO, auto: AUTO,
  stations: [NIVO, AUTO],
  // Météo-France stations measuring snow depth in and around the domain (snowpack calibration)
  snowStations: [
    { id: '04006400', name: 'La Foux d’Allos', elev: 1900, lat: 44.289833, lon: 6.561667, manual: true },
    { id: '04019404', name: 'Pra Loup', elev: 2100, lat: 44.36, lon: 6.584667, manual: true },
    { id: '04019001', name: 'Barcelonnette', elev: 1155, lat: 44.391167, lon: 6.670167 },
    { id: '04096401', name: 'Restefond (Nivôse)', elev: 2550, lat: 44.34, lon: 6.8 },
  ],
  bounds: [[6.46,44.13],[6.76,44.33]],
  // map labels (OpenStreetMap positions, RGE ALTI elevations)
  places: [
    { name: 'Le Seignus', lat: 44.2405, lon: 6.6162, z: 1523, kind: 'village' },
    { name: 'Allos', lat: 44.2409, lon: 6.6289, z: 1431, kind: 'village' },
    { name: 'L’Autapie', lat: 44.2155, lon: 6.5986, z: 2424, kind: 'peak' },
    { name: 'Le Gros Tapi', lat: 44.2303, lon: 6.5937, z: 2370, kind: 'peak' },
  ],
};

// Tabular API resources of Météo-France hourly data for département 04 (data.gouv.fr)
export const MF = {
  latest: '7d9c4e73-68b8-4e93-97a6-0f94feb21e50', // HOR_departement_04_periode_2025-2026
  previous: '47b1abb6-bd3a-4f1b-993d-79ea8b499044', // HOR_departement_04_periode_2020-2024
};

export const cams = () => [];
