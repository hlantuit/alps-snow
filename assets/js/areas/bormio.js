// Bormio (Lombardy, Italy): written by .work/it/italy20.mjs (2026-12-15) from a hand-written spec
// (rough box, sectors, villages, operator, neighbours) and open lookups: box and lift tops from OpenStreetMap, village
// positions from OSM place nodes, elevations South Tyrol DTM 2.5 m / TINITALY 10 m, regional weather stations (recent
// temperature and snow depth checked), EAWS micro-region of the avalanche bulletin at the village.
export const DOMAIN = { id: 'bormio', name: 'Bormio', country: 'IT', region: { fr: 'Lombardie, Italie', en: 'Lombardy, Italy' },
  at: { fr: 'à Bormio', en: 'at Bormio' }, of: { fr: 'de Bormio', en: 'of Bormio' }, mapLabel: 'Relief de Bormio',
  credits: { fr: 'Stations <a href="https://www.arpalombardia.it/" target="_blank" rel="noopener">ARPA Lombardia</a>, données ouvertes',
    en: '<a href="https://www.arpalombardia.it/" target="_blank" rel="noopener">ARPA Lombardia</a> stations, open data' },
  // box of the OpenStreetMap runs and lifts (0.5-99.5 % of their vertices, +800 m)
  bbox: { s: 46.413, w: 10.365, n: 46.476, e: 10.421 },
  snowAoi: [10.365, 46.413, 10.421, 46.476],
  // no resort report: no open resort snow-report feed here
  runs: {
    KEEP: {},
    // neighbouring ski areas whose OSM outline lies inside the box
    OTHER_AREAS: /santa caterina|livigno|san colombano|valdidentro|oga|isolaccia/i,
    EXCLUDE_NAMES: /bike ?park/i, // keep unnamed OSM runs: shown as links
    SECTOR_OF: {},
    RESORTS: [
      { id: 'bormio', name: 'Bormio 2000 – Cima Bianca', ref: [10.39, 46.44], village: [10.3775, 46.4677] },
    ],
    OFFICIAL: null, // no Lumiplan map: OpenStreetMap alone
    MELT_POINT: [10.393, 46.445],
  },
  runsApp: {
    unit: 'sector', center: [10.393, 46.445], zoom: 12.7,
    official: { open: 'https://www.bormioski.eu/info-impianti-e-piste/', url: 'https://www.bormioski.eu/', host: 'bormioski.eu', of: { fr: 'de Bormio', en: 'Bormio' } },
    short: {bormio:'Bormio 2000'},
    kicker: { fr: 'Bormio en chiffres', en: 'Bormio in numbers' },
    lead: { fr: 'Longueur, dénivelé, pente, soleil, neige : chaque piste de Bormio, calculée à partir du relief TINITALY de l’INGV (10 m) et de la carte OpenStreetMap. Touchez une piste sur la carte pour ouvrir sa fiche.',
      en: 'Length, drop, slope, sun, snow: every run of Bormio, computed from INGV’s TINITALY terrain (10 m) and the OpenStreetMap map. Tap a run on the map to open its card.' },
    unitsNote: { fr: 'Bormio 2000 – Cima Bianca', en: 'Bormio 2000 – Cima Bianca' },
    weather: { fr: 'Neige & météo à Bormio', en: 'Snow & weather at Bormio' },
    calib: { fr: 'calée sur Les Sybelles (même méthode)', en: 'calibrated on Les Sybelles (same method)' },
  },
};

const st = (src, id, name, elev, lat, lon, kind, at, of, short) => ({ src, id, name, short: short || name, elev, lat, lon, kind, at, of });
// nivo: arpal Valdisotto Bormio 2000 (2328 m, 0.9 km from the box centre); auto: arpal Bormio Ponte sul Frodolfo (1250 m, 0.5 km from the village)
const NIVO = st('arpal', '22661/22654/22665/22666', 'Valdisotto Bormio 2000', 2328, 46.4383, 10.4003, 'nivo', { fr: 'à Valdisotto Bormio 2000', en: 'at Valdisotto Bormio 2000' }, { fr: 'de Valdisotto Bormio 2000', en: 'of Valdisotto Bormio 2000' });
const AUTO = st('arpal', '13/11', 'Bormio Ponte sul Frodolfo', 1250, 46.4651, 10.3728, 'auto', { fr: 'à Bormio Ponte sul Frodolfo', en: 'at Bormio Ponte sul Frodolfo' }, { fr: 'de Bormio Ponte sul Frodolfo', en: 'of Bormio Ponte sul Frodolfo' });

export const RESORTS = {
  'bormio': {
    id: 'bormio', name: 'Bormio', app: 'Bormio Météo',
    at: { fr: 'à Bormio', en: 'at Bormio' }, of: { fr: 'de Bormio', en: 'of Bormio' },
    region: { fr: 'Lombardie, Italie', en: 'Lombardy, Italy' },
    nivo: NIVO, auto: AUTO, stations: [NIVO, AUTO],
    lat: 46.4677, lon: 10.3775, elev: 1214,
    base: { z: 1214, name: 'Bormio' },
    top: { z: 3018, at: [46.4207, 10.4113], name: 'Cima Bianca' },
    low: { z: 1214, name: 'Bormio' },
    levels: [
      { z: 1214, fr: 'Bormio', en: 'Bormio' },
      { z: 1950, fr: 'Laghetti', en: 'Laghetti' },
      { z: 2627, fr: 'Cimino', en: 'Cimino' },
      { z: 3018, fr: 'Cima Bianca', en: 'Cima Bianca' },
    ],
    map: { center: [10.393, 46.445], zoom: 12.6 },
    resortPage: { fr: 'https://www.bormioski.eu/', en: 'https://www.bormioski.eu/' },
    // EAWS avalanche bulletin (ARPA Lombardia / AINEVA), micro-region IT-25-SO-03 "Alpi Retiche Orientali" at the village
    ava: { fr: 'zone Alpi Retiche Orientali', en: 'Alpi Retiche Orientali zone', region: 'IT-25-SO-03', provider: 'eaws', service: 'ARPA Lombardia / AINEVA', url: 'https://bollettini.aineva.it/' },
    avaMassif: null,
    dataDir: '',
  },
};

export const COMMON = {
  nivo: NIVO, auto: AUTO,
  stations: [NIVO, AUTO],
  // snow-depth stations for the snowpack calibration
  snowStations: [
    { src: 'arpal', id: '22661/22654/22665/22666', name: 'Valdisotto Bormio 2000', elev: 2328, lat: 46.4383, lon: 10.4003 },
    { src: 'arpal', id: '1436/82/1438', name: 'Valfurva Confinale', elev: 2300, lat: 46.4429, lon: 10.4702 },
    { src: 'arpal', id: '8008/8010/8009/11756', name: 'Valdisotto Oga S. Colombano', elev: 2300, lat: 46.4536, lon: 10.306 },
    { src: 'arpal', id: '86/85/84', name: 'Valdidentro Monte Trela', elev: 2330, lat: 46.5028, lon: 10.2674 },
    { src: 'arpal', id: '26/22/73', name: 'Valdisotto Val Pola RTU 004/5', elev: 2114, lat: 46.3835, lon: 10.3303 },
  ],
  bounds: [[10.245, 46.333], [10.541, 46.556]],
  places: [
    { name: 'Bormio', lat: 46.4677, lon: 10.3775, z: 1214, kind: 'village' },
    { name: 'Laghetti', lat: 46.4464, lon: 10.3917, z: 1950, kind: 'hamlet' },
    { name: 'Cimino', lat: 46.4333, lon: 10.4055, z: 2627, kind: 'hamlet' },
  ],
};

export const MF = null;
export const cams = () => [];
