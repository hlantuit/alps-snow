// Pontedilegno-Tonale (Lombardy, Italy): written by .work/it/italy20.mjs (2026-12-09) from a hand-written spec
// (rough box, sectors, villages, operator, neighbours) and open lookups: box and lift tops from OpenStreetMap, village
// positions from OSM place nodes, elevations South Tyrol DTM 2.5 m / TINITALY 10 m, regional weather stations (recent
// temperature and snow depth checked), EAWS micro-region of the avalanche bulletin at the village.
export const DOMAIN = { id: 'tonale', name: 'Pontedilegno-Tonale', country: 'IT', region: { fr: 'Lombardie, Italie', en: 'Lombardy, Italy' },
  at: { fr: 'à Pontedilegno-Tonale', en: 'at Pontedilegno-Tonale' }, of: { fr: 'de Pontedilegno-Tonale', en: 'of Pontedilegno-Tonale' }, mapLabel: 'Relief de Pontedilegno-Tonale',
  credits: { fr: 'Stations <a href="https://www.arpalombardia.it/" target="_blank" rel="noopener">ARPA Lombardia</a> et <a href="https://www.meteotrentino.it/" target="_blank" rel="noopener">Meteotrentino</a>, données ouvertes',
    en: '<a href="https://www.arpalombardia.it/" target="_blank" rel="noopener">ARPA Lombardia</a> and <a href="https://www.meteotrentino.it/" target="_blank" rel="noopener">Meteotrentino</a> stations, open data' },
  // box of the OpenStreetMap runs and lifts (0.5-99.5 % of their vertices, +800 m)
  bbox: { s: 46.203, w: 10.465, n: 46.299, e: 10.598 },
  snowAoi: [10.465, 46.203, 10.598, 46.299],
  // no resort report: no open resort snow-report feed here
  runs: {
    CHAIN: ["Guiliana|red"],
    KEEP: {},
    // neighbouring ski areas whose OSM outline lies inside the box
    OTHER_AREAS: /pejo|peio|aprica|campiglio|folgarida|marilleva/i,
    EXCLUDE_NAMES: /(?!)/, // keep unnamed OSM runs: shown as links
    SECTOR_OF: {},
    RESORTS: [
      { id: 'tonale', name: 'Passo del Tonale – Presena', ref: [10.58, 46.26], village: [10.5849, 46.2594] },
      { id: 'ponte-di-legno', name: 'Ponte di Legno – Temù', ref: [10.51, 46.26], village: [10.5087, 46.2586] },
    ],
    OFFICIAL: null, // no Lumiplan map: OpenStreetMap alone
    MELT_POINT: [10.532, 46.251],
  },
  runsApp: {
    unit: 'sector', center: [10.532, 46.251], zoom: 12.1,
    official: { open: 'https://www.pontedilegnotonale.com/it/ponte-di-legno-tonale-sci/impianti/', url: 'https://www.pontedilegnotonale.com/', host: 'pontedilegnotonale.com', of: { fr: 'de Pontedilegno-Tonale', en: 'Pontedilegno-Tonale' } },
    short: {tonale:'Passo del Tonale','ponte-di-legno':'Ponte di Legno'},
    kicker: { fr: 'Pontedilegno-Tonale en chiffres', en: 'Pontedilegno-Tonale in numbers' },
    lead: { fr: 'Longueur, dénivelé, pente, soleil, neige : chaque piste de Pontedilegno-Tonale, calculée à partir du relief TINITALY de l’INGV (10 m) et de la carte OpenStreetMap. Touchez une piste sur la carte pour ouvrir sa fiche.',
      en: 'Length, drop, slope, sun, snow: every run of Pontedilegno-Tonale, computed from INGV’s TINITALY terrain (10 m) and the OpenStreetMap map. Tap a run on the map to open its card.' },
    unitsNote: { fr: 'Passo del Tonale – Presena et Ponte di Legno – Temù', en: 'Passo del Tonale – Presena and Ponte di Legno – Temù' },
    weather: { fr: 'Neige & météo à Pontedilegno-Tonale', en: 'Snow & weather at Pontedilegno-Tonale' },
    calib: { fr: 'calée sur Les Sybelles (même méthode)', en: 'calibrated on Les Sybelles (same method)' },
  },
};

const st = (src, id, name, elev, lat, lon, kind, at, of, short) => ({ src, id, name, short: short || name, elev, lat, lon, kind, at, of });
// nivo: arpal Edolo Pantano d`Avio (2108 m, 9.4 km from the box centre); auto: arpal Ponte di Legno Case Pirli (1640 m, 3.9 km from the village)
const NIVO = st('arpal', '8019/8021/8020/11758', 'Edolo Pantano d`Avio', 2108, 46.177, 10.4728, 'nivo', { fr: 'à Edolo Pantano d`Avio', en: 'at Edolo Pantano d`Avio' }, { fr: 'd’Edolo Pantano d`Avio', en: 'of Edolo Pantano d`Avio' });
const AUTO = st('arpal', '9013/9102/9042', 'Ponte di Legno Case Pirli', 1640, 46.2897, 10.5311, 'auto', { fr: 'à Ponte di Legno Case Pirli', en: 'at Ponte di Legno Case Pirli' }, { fr: 'de Ponte di Legno Case Pirli', en: 'of Ponte di Legno Case Pirli' });

export const RESORTS = {
  'tonale': {
    id: 'tonale', name: 'Pontedilegno-Tonale', app: 'Pontedilegno-Tonale Météo',
    at: { fr: 'à Pontedilegno-Tonale', en: 'at Pontedilegno-Tonale' }, of: { fr: 'de Pontedilegno-Tonale', en: 'of Pontedilegno-Tonale' },
    region: { fr: 'Lombardie, Italie', en: 'Lombardy, Italy' },
    nivo: NIVO, auto: AUTO, stations: [NIVO, AUTO],
    lat: 46.2586, lon: 10.5087, elev: 1245,
    base: { z: 1245, name: 'Ponte di Legno' },
    top: { z: 2997, at: [46.2201, 10.5853], name: 'Cima Presena' },
    low: { z: 1245, name: 'Ponte di Legno' },
    levels: [
      { z: 1245, fr: 'Ponte di Legno', en: 'Ponte di Legno' },
      { z: 1913, fr: 'Tonale', en: 'Tonale' },
      { z: 2429, fr: 'Cima di Cadi', en: 'Cima di Cadi' },
      { z: 2997, fr: 'Cima Presena', en: 'Cima Presena' },
    ],
    map: { center: [10.532, 46.251], zoom: 12 },
    resortPage: { fr: 'https://www.pontedilegnotonale.com/', en: 'https://www.pontedilegnotonale.com/' },
    // EAWS avalanche bulletin (ARPA Lombardia / AINEVA), micro-region IT-25-BS-01 "Adamello" at the village
    ava: { fr: 'zone Adamello', en: 'Adamello zone', region: 'IT-25-BS-01', provider: 'eaws', service: 'ARPA Lombardia / AINEVA', url: 'https://bollettini.aineva.it/' },
    avaMassif: null,
    dataDir: '',
  },
};

export const COMMON = {
  nivo: NIVO, auto: AUTO,
  stations: [NIVO, AUTO],
  // snow-depth stations for the snowpack calibration
  snowStations: [
    { src: 'arpal', id: '8019/8021/8020/11758', name: 'Edolo Pantano d`Avio', elev: 2108, lat: 46.177, lon: 10.4728 },
    { src: 'tn', id: 'T0364', name: 'Vermiglio (Capanna Presena)', elev: 2715, lat: 46.2288, lon: 10.5787 },
    { src: 'tn', id: 'T0360', name: 'Passo Tonale', elev: 1875, lat: 46.2626, lon: 10.5968 },
    { src: 'arpal', id: '9013/9102/9042', name: 'Ponte di Legno Case Pirli', elev: 1640, lat: 46.2897, lon: 10.5311 },
    { src: 'arpal', id: '31/23/207/211', name: 'Valfurva Ghiacciaio dei Forni', elev: 2180, lat: 46.4208, lon: 10.5554 },
  ],
  bounds: [[10.345, 46.123], [10.718, 46.379]],
  places: [
    { name: 'Ponte di Legno', lat: 46.2586, lon: 10.5087, z: 1245, kind: 'village' },
    { name: 'Passo del Tonale', lat: 46.2594, lon: 10.5849, z: 1872, kind: 'village' },
    { name: 'Tonale', lat: 46.2595, lon: 10.5735, z: 1913, kind: 'hamlet' },
    { name: 'Cima di Cadi', lat: 46.2791, lon: 10.5702, z: 2429, kind: 'hamlet' },
    { name: 'Cima Presena', lat: 46.2201, lon: 10.5853, z: 2997, kind: 'peak' },
  ],
};

export const MF = null;
export const cams = () => [];
