// Aprica (Lombardy, Italy): written by .work/it/italy20.mjs (2026-12-10) from a hand-written spec
// (rough box, sectors, villages, operator, neighbours) and open lookups: box and lift tops from OpenStreetMap, village
// positions from OSM place nodes, elevations South Tyrol DTM 2.5 m / TINITALY 10 m, regional weather stations (recent
// temperature and snow depth checked), EAWS micro-region of the avalanche bulletin at the village.
export const DOMAIN = { id: 'aprica', name: 'Aprica', country: 'IT', region: { fr: 'Lombardie, Italie', en: 'Lombardy, Italy' },
  at: { fr: 'à Aprica', en: 'at Aprica' }, of: { fr: 'd’Aprica', en: 'of Aprica' }, mapLabel: 'Relief d’Aprica',
  credits: { fr: 'Stations <a href="https://www.arpalombardia.it/" target="_blank" rel="noopener">ARPA Lombardia</a>, données ouvertes',
    en: '<a href="https://www.arpalombardia.it/" target="_blank" rel="noopener">ARPA Lombardia</a> stations, open data' },
  // box of the OpenStreetMap runs and lifts (0.5-99.5 % of their vertices, +800 m)
  bbox: { s: 46.116, w: 10.131, n: 46.163, e: 10.187 },
  snowAoi: [10.131, 46.116, 10.187, 46.163],
  // no resort report: no open resort snow-report feed here
  runs: {
    KEEP: {},
    // neighbouring ski areas whose OSM outline lies inside the box
    OTHER_AREAS: /corteno|santicolo/i,
    EXCLUDE_NAMES: /(?!)/, // keep unnamed OSM runs: shown as links
    SECTOR_OF: {},
    RESORTS: [
      { id: 'aprica', name: 'Aprica – Baradello – Palabione', ref: [10.15, 46.14], village: [10.1526, 46.154] },
    ],
    OFFICIAL: null, // no Lumiplan map: OpenStreetMap alone
    MELT_POINT: [10.159, 46.14],
  },
  runsApp: {
    unit: 'sector', center: [10.159, 46.14], zoom: 13.2,
    official: { open: 'https://www.apricaonline.com/it/situazione-neve-e-piste', url: 'https://www.apricaonline.com/', host: 'apricaonline.com', of: { fr: 'd’Aprica', en: 'Aprica' } },
    short: {aprica:'Aprica'},
    kicker: { fr: 'Aprica en chiffres', en: 'Aprica in numbers' },
    lead: { fr: 'Longueur, dénivelé, pente, soleil, neige : chaque piste d’Aprica, calculée à partir du relief TINITALY de l’INGV (10 m) et de la carte OpenStreetMap. Touchez une piste sur la carte pour ouvrir sa fiche.',
      en: 'Length, drop, slope, sun, snow: every run of Aprica, computed from INGV’s TINITALY terrain (10 m) and the OpenStreetMap map. Tap a run on the map to open its card.' },
    unitsNote: { fr: 'Aprica – Baradello – Palabione', en: 'Aprica – Baradello – Palabione' },
    weather: { fr: 'Neige & météo à Aprica', en: 'Snow & weather at Aprica' },
    calib: { fr: 'calée sur Les Sybelles (même méthode)', en: 'calibrated on Les Sybelles (same method)' },
  },
};

const st = (src, id, name, elev, lat, lon, kind, at, of, short) => ({ src, id, name, short: short || name, elev, lat, lon, kind, at, of });
// nivo: arpal Aprica (1950 m, 1.4 km from the box centre); auto: arpal Paisco Loveno Grumello (1260 m, 12.5 km from the village)
const NIVO = st('arpal', '8016/8018/8017/11757', 'Aprica', 1950, 46.1297, 10.1483, 'nivo', { fr: 'à Aprica', en: 'at Aprica' }, { fr: 'd’Aprica', en: 'of Aprica' });
const AUTO = st('arpal', '30997/30998', 'Paisco Loveno Grumello', 1260, 46.067, 10.2559, 'auto', { fr: 'à Paisco Loveno Grumello', en: 'at Paisco Loveno Grumello' }, { fr: 'de Paisco Loveno Grumello', en: 'of Paisco Loveno Grumello' });

export const RESORTS = {
  'aprica': {
    id: 'aprica', name: 'Aprica', app: 'Aprica Météo',
    at: { fr: 'à Aprica', en: 'at Aprica' }, of: { fr: 'd’Aprica', en: 'of Aprica' },
    region: { fr: 'Lombardie, Italie', en: 'Lombardy, Italy' },
    nivo: NIVO, auto: AUTO, stations: [NIVO, AUTO],
    lat: 46.154, lon: 10.1526, elev: 1175,
    base: { z: 1175, name: 'Aprica' },
    top: { z: 2251, at: [46.1241, 10.1667], name: 'Monte Palabione' },
    low: { z: 1175, name: 'Aprica' },
    levels: [
      { z: 1175, fr: 'Aprica', en: 'Aprica' },
      { z: 1676, fr: 'Malga Palbione', en: 'Malga Palbione' },
      { z: 1891, fr: 'Malga Magnolta', en: 'Malga Magnolta' },
      { z: 2251, fr: 'Monte Palabione', en: 'Monte Palabione' },
    ],
    map: { center: [10.159, 46.14], zoom: 13.1 },
    resortPage: { fr: 'https://www.apricaonline.com/', en: 'https://www.apricaonline.com/' },
    // EAWS avalanche bulletin (ARPA Lombardia / AINEVA), micro-region IT-25-SO-04 "Alpi Orobie Valtellinesi" at the village
    ava: { fr: 'zone Alpi Orobie Valtellinesi', en: 'Alpi Orobie Valtellinesi zone', region: 'IT-25-SO-04', provider: 'eaws', service: 'ARPA Lombardia / AINEVA', url: 'https://bollettini.aineva.it/' },
    avaMassif: null,
    dataDir: '',
  },
};

export const COMMON = {
  nivo: NIVO, auto: AUTO,
  stations: [NIVO, AUTO],
  // snow-depth stations for the snowpack calibration
  snowStations: [
    { src: 'arpal', id: '8016/8018/8017/11757', name: 'Aprica', elev: 1950, lat: 46.1297, lon: 10.1483 },
    { src: 'arpal', id: '9008/9097/9040', name: 'Valbondione', elev: 1784, lat: 46.0638, lon: 10.0391 },
    { src: 'arpal', id: '1367/1366/1368', name: 'Tirano Monte Masuccio', elev: 1750, lat: 46.2441, lon: 10.1733 },
    { src: 'arpal', id: '9014/9103/9043', name: 'Monno', elev: 1720, lat: 46.2475, lon: 10.319 },
    { src: 'arpal', id: '32401/32398/32399/32410', name: 'Vilminore di Scalve Presolana', elev: 1856, lat: 45.9812, lon: 10.0416 },
  ],
  bounds: [[10.011, 46.036], [10.307, 46.243]],
  places: [
    { name: 'Aprica', lat: 46.154, lon: 10.1526, z: 1175, kind: 'village' },
    { name: 'Malga Palbione', lat: 46.1396, lon: 10.1589, z: 1676, kind: 'hamlet' },
    { name: 'Malga Magnolta', lat: 46.132, lon: 10.142, z: 1891, kind: 'hamlet' },
    { name: 'Monte Palabione', lat: 46.1241, lon: 10.1667, z: 2251, kind: 'peak' },
  ],
};

export const MF = null;
export const cams = () => [];
