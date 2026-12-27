// San Martino di Castrozza – Passo Rolle (Trentino, Italy): written by .work/it/italy20.mjs (2026-12-10) from a hand-written spec
// (rough box, sectors, villages, operator, neighbours) and open lookups: box and lift tops from OpenStreetMap, village
// positions from OSM place nodes, elevations South Tyrol DTM 2.5 m / TINITALY 10 m, regional weather stations (recent
// temperature and snow depth checked), EAWS micro-region of the avalanche bulletin at the village.
export const DOMAIN = { id: 'san-martino', name: 'San Martino di Castrozza – Passo Rolle', country: 'IT', region: { fr: 'Trentin, Italie', en: 'Trentino, Italy' },
  at: { fr: 'à San Martino di Castrozza – Passo Rolle', en: 'at San Martino di Castrozza – Passo Rolle' }, of: { fr: 'de San Martino di Castrozza – Passo Rolle', en: 'of San Martino di Castrozza – Passo Rolle' }, mapLabel: 'Relief de San Martino di Castrozza – Passo Rolle',
  credits: { fr: 'Stations <a href="https://www.meteotrentino.it/" target="_blank" rel="noopener">Meteotrentino</a> et <a href="https://www.arpa.veneto.it/" target="_blank" rel="noopener">ARPAV</a>, données ouvertes',
    en: '<a href="https://www.meteotrentino.it/" target="_blank" rel="noopener">Meteotrentino</a> and <a href="https://www.arpa.veneto.it/" target="_blank" rel="noopener">ARPAV</a> stations, open data' },
  // box of the OpenStreetMap runs and lifts (0.5-99.5 % of their vertices, +800 m)
  bbox: { s: 46.228, w: 11.744, n: 46.312, e: 11.829 },
  snowAoi: [11.744, 46.228, 11.829, 46.312],
  // no resort report: no open resort snow-report feed here
  runs: {
    KEEP: {},
    // neighbouring ski areas whose OSM outline lies inside the box
    OTHER_AREAS: /falcade|pellegrino|lusia|bellamonte/i,
    EXCLUDE_NAMES: /(?!)/, // keep unnamed OSM runs: shown as links
    SECTOR_OF: {},
    RESORTS: [
      { id: 'san-martino', name: 'San Martino – Tognola – Ces', ref: [11.8, 46.26], village: [11.8028, 46.2623] },
      { id: 'rolle', name: 'Passo Rolle', ref: [11.79, 46.3], village: [11.8028, 46.2623] },
    ],
    OFFICIAL: null, // no Lumiplan map: OpenStreetMap alone
    MELT_POINT: [11.787, 46.27],
  },
  runsApp: {
    unit: 'sector', center: [11.787, 46.27], zoom: 12.3,
    official: { open: 'https://www.sanmartino.com/en/lifts-and-slopes-live-info/lifts-open', url: 'https://www.sanmartino.com/', host: 'sanmartino.com', of: { fr: 'de San Martino di Castrozza – Passo Rolle', en: 'San Martino di Castrozza – Passo Rolle' } },
    short: {'san-martino':'San Martino',rolle:'Passo Rolle'},
    kicker: { fr: 'San Martino di Castrozza – Passo Rolle en chiffres', en: 'San Martino di Castrozza – Passo Rolle in numbers' },
    lead: { fr: 'Longueur, dénivelé, pente, soleil, neige : chaque piste de San Martino di Castrozza – Passo Rolle, calculée à partir du relief TINITALY de l’INGV (10 m) et de la carte OpenStreetMap. Touchez une piste sur la carte pour ouvrir sa fiche.',
      en: 'Length, drop, slope, sun, snow: every run of San Martino di Castrozza – Passo Rolle, computed from INGV’s TINITALY terrain (10 m) and the OpenStreetMap map. Tap a run on the map to open its card.' },
    unitsNote: { fr: 'San Martino – Tognola – Ces et Passo Rolle', en: 'San Martino – Tognola – Ces and Passo Rolle' },
    weather: { fr: 'Neige & météo à San Martino di Castrozza – Passo Rolle', en: 'Snow & weather at San Martino di Castrozza – Passo Rolle' },
    calib: { fr: 'calée sur Les Sybelles (même méthode)', en: 'calibrated on Les Sybelles (same method)' },
  },
};

const st = (src, id, name, elev, lat, lon, kind, at, of, short) => ({ src, id, name, short: short || name, elev, lat, lon, kind, at, of });
// nivo: tn Passo Rolle (2012 m, 3.1 km from the box centre); auto: tn San Martino di Castrozza (1470 m, 0.5 km from the village)
const NIVO = st('tn', 'T0103', 'Passo Rolle', 2012, 46.2979, 11.7871, 'nivo', { fr: 'à Passo Rolle', en: 'at Passo Rolle' }, { fr: 'de Passo Rolle', en: 'of Passo Rolle' });
const AUTO = st('tn', 'T0450', 'San Martino di Castrozza', 1470, 46.2616, 11.7963, 'auto', { fr: 'à San Martino di Castrozza', en: 'at San Martino di Castrozza' }, { fr: 'de San Martino di Castrozza', en: 'of San Martino di Castrozza' });

export const RESORTS = {
  'san-martino': {
    id: 'san-martino', name: 'San Martino di Castrozza – Passo Rolle', app: 'San Martino di Castrozza – Passo Rolle Météo',
    at: { fr: 'à San Martino di Castrozza – Passo Rolle', en: 'at San Martino di Castrozza – Passo Rolle' }, of: { fr: 'de San Martino di Castrozza – Passo Rolle', en: 'of San Martino di Castrozza – Passo Rolle' },
    region: { fr: 'Trentin, Italie', en: 'Trentino, Italy' },
    nivo: NIVO, auto: AUTO, stations: [NIVO, AUTO],
    lat: 46.2623, lon: 11.8028, elev: 1466,
    base: { z: 1466, name: 'San Martino di Castrozza' },
    top: { z: 2618, at: [46.2648, 11.8329], name: 'Rosetta' },
    low: { z: 1466, name: 'San Martino di Castrozza' },
    levels: [
      { z: 1466, fr: 'San Martino di Castrozza', en: 'San Martino di Castrozza' },
      { z: 1828, fr: 'Valbonetta', en: 'Valbonetta' },
      { z: 2221, fr: 'Punta Cés', en: 'Punta Cés' },
      { z: 2618, fr: 'Rosetta', en: 'Rosetta' },
    ],
    map: { center: [11.787, 46.27], zoom: 12.2 },
    resortPage: { fr: 'https://www.sanmartino.com/', en: 'https://www.sanmartino.com/' },
    // EAWS avalanche bulletin (Meteotrentino), micro-region IT-32-TN-13 "Primiero - Pale di S. Martino" at the village
    ava: { fr: 'zone Primiero - Pale di S. Martino', en: 'Primiero - Pale di S. Martino zone', region: 'IT-32-TN-13', provider: 'eaws', service: 'Meteotrentino', url: 'https://avalanche.report/' },
    avaMassif: null,
    dataDir: '',
  },
};

export const COMMON = {
  nivo: NIVO, auto: AUTO,
  stations: [NIVO, AUTO],
  // snow-depth stations for the snowpack calibration
  snowStations: [
    { src: 'tn', id: 'T0103', name: 'Passo Rolle', elev: 2012, lat: 46.2979, lon: 11.7871 },
    { src: 'tn', id: 'T0104', name: 'Passo Valles', elev: 2032, lat: 46.3384, lon: 11.7998 },
    { src: 'arpav', id: '300001961', name: 'Cima Pradazzo', elev: 2195, lat: 46.3559, lon: 11.8227 },
    { src: 'arpav', id: '300006342', name: 'Pale di San Martino', elev: 2580, lat: 46.2793, lon: 11.8864 },
    { src: 'tn', id: 'T0450', name: 'San Martino di Castrozza', elev: 1470, lat: 46.2616, lon: 11.7963 },
  ],
  bounds: [[11.624, 46.148], [11.949, 46.392]],
  places: [
    { name: 'San Martino di Castrozza', lat: 46.2623, lon: 11.8028, z: 1466, kind: 'village' },
    { name: 'Valbonetta', lat: 46.2737, lon: 11.7678, z: 1828, kind: 'hamlet' },
    { name: 'Punta Cés', lat: 46.2679, lon: 11.7596, z: 2221, kind: 'hamlet' },
    { name: 'Rosetta', lat: 46.2648, lon: 11.8329, z: 2618, kind: 'peak' },
  ],
};

export const MF = null;
export const cams = () => [];
