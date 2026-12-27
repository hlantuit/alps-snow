// Paganella (Trentino, Italy): written by .work/it/italy20.mjs (2026-12-12) from a hand-written spec
// (rough box, sectors, villages, operator, neighbours) and open lookups: box and lift tops from OpenStreetMap, village
// positions from OSM place nodes, elevations South Tyrol DTM 2.5 m / TINITALY 10 m, regional weather stations (recent
// temperature and snow depth checked), EAWS micro-region of the avalanche bulletin at the village.
export const DOMAIN = { id: 'paganella', name: 'Paganella', country: 'IT', region: { fr: 'Trentin, Italie', en: 'Trentino, Italy' },
  at: { fr: 'à Paganella', en: 'at Paganella' }, of: { fr: 'de Paganella', en: 'of Paganella' }, mapLabel: 'Relief de Paganella',
  credits: { fr: 'Stations <a href="https://www.meteotrentino.it/" target="_blank" rel="noopener">Meteotrentino</a>, données ouvertes',
    en: '<a href="https://www.meteotrentino.it/" target="_blank" rel="noopener">Meteotrentino</a> stations, open data' },
  // box of the OpenStreetMap runs and lifts (0.5-99.5 % of their vertices, +800 m)
  bbox: { s: 46.13, w: 10.988, n: 46.187, e: 11.077 },
  snowAoi: [10.988, 46.13, 11.077, 46.187],
  // no resort report: no open resort snow-report feed here
  runs: {
    KEEP: {},
    // neighbouring ski areas whose OSM outline lies inside the box
    OTHER_AREAS: /(?!)/i,
    EXCLUDE_NAMES: /(?!)/, // keep unnamed OSM runs: shown as links
    SECTOR_OF: {},
    RESORTS: [
      { id: 'andalo', name: 'Andalo', ref: [11.01, 46.16], village: [11.0034, 46.1661] },
      { id: 'fai', name: 'Fai della Paganella', ref: [11.05, 46.17], village: [11.0689, 46.1793] },
    ],
    OFFICIAL: null, // no Lumiplan map: OpenStreetMap alone
    MELT_POINT: [11.032, 46.159],
  },
  runsApp: {
    unit: 'sector', center: [11.032, 46.159], zoom: 12.8,
    official: { open: 'https://www.paganella.net/en/live/lifts-opening-times', url: 'https://www.paganella.net/', host: 'paganella.net', of: { fr: 'de Paganella', en: 'Paganella' } },
    short: {andalo:'Andalo',fai:'Fai della Paganella'},
    kicker: { fr: 'Paganella en chiffres', en: 'Paganella in numbers' },
    lead: { fr: 'Longueur, dénivelé, pente, soleil, neige : chaque piste de Paganella, calculée à partir du relief TINITALY de l’INGV (10 m) et de la carte OpenStreetMap. Touchez une piste sur la carte pour ouvrir sa fiche.',
      en: 'Length, drop, slope, sun, snow: every run of Paganella, computed from INGV’s TINITALY terrain (10 m) and the OpenStreetMap map. Tap a run on the map to open its card.' },
    unitsNote: { fr: 'Andalo et Fai della Paganella', en: 'Andalo and Fai della Paganella' },
    weather: { fr: 'Neige & météo à Paganella', en: 'Snow & weather at Paganella' },
    calib: { fr: 'calée sur Les Sybelles (même méthode)', en: 'calibrated on Les Sybelles (same method)' },
  },
};

const st = (src, id, name, elev, lat, lon, kind, at, of, short) => ({ src, id, name, short: short || name, elev, lat, lon, kind, at, of });
// nivo: tn Paganella (Malga Terlago) (1790 m, 1.9 km from the box centre); auto: tn Molveno (835 m, 4.5 km from the village)
const NIVO = st('tn', 'T0406', 'Paganella (Malga Terlago)', 1790, 46.143, 11.0215, 'nivo', { fr: 'à Paganella (Malga Terlago)', en: 'at Paganella (Malga Terlago)' }, { fr: 'de Paganella (Malga Terlago)', en: 'of Paganella (Malga Terlago)' });
const AUTO = st('tn', 'T0383', 'Molveno', 835, 46.1416, 10.9575, 'auto', { fr: 'à Molveno', en: 'at Molveno' }, { fr: 'de Molveno', en: 'of Molveno' });

export const RESORTS = {
  'paganella': {
    id: 'paganella', name: 'Paganella', app: 'Paganella Météo',
    at: { fr: 'à Paganella', en: 'at Paganella' }, of: { fr: 'de Paganella', en: 'of Paganella' },
    region: { fr: 'Trentin, Italie', en: 'Trentino, Italy' },
    nivo: NIVO, auto: AUTO, stations: [NIVO, AUTO],
    lat: 46.1661, lon: 11.0034, elev: 1014,
    base: { z: 1014, name: 'Andalo' },
    top: { z: 2120, at: [46.1439, 11.0377], name: 'Cima Paganella' },
    low: { z: 1014, name: 'Andalo' },
    levels: [
      { z: 1014, fr: 'Andalo', en: 'Andalo' },
      { z: 1388, fr: 'Teresat', en: 'Teresat' },
      { z: 1778, fr: 'Doss Pelà', en: 'Doss Pelà' },
      { z: 2120, fr: 'Cima Paganella', en: 'Cima Paganella' },
    ],
    map: { center: [11.032, 46.159], zoom: 12.7 },
    resortPage: { fr: 'https://www.paganella.net/', en: 'https://www.paganella.net/' },
    // EAWS avalanche bulletin (Meteotrentino), micro-region IT-32-TN-11 "Paganella" at the village
    ava: { fr: 'zone Paganella', en: 'Paganella zone', region: 'IT-32-TN-11', provider: 'eaws', service: 'Meteotrentino', url: 'https://avalanche.report/' },
    avaMassif: null,
    dataDir: '',
  },
};

export const COMMON = {
  nivo: NIVO, auto: AUTO,
  stations: [NIVO, AUTO],
  // snow-depth stations for the snowpack calibration
  snowStations: [
    { src: 'tn', id: 'T0406', name: 'Paganella (Malga Terlago)', elev: 1790, lat: 46.143, lon: 11.0215 },
    { src: 'tn', id: 'T0413', name: 'Val D\'Ambiez', elev: 1888, lat: 46.1334, lon: 10.8814 },
    { src: 'tn', id: 'T0435', name: 'Pinzolo (Malga Zeledria)', elev: 1775, lat: 46.2449, lon: 10.8344 },
    { src: 'tn', id: 'T0368', name: 'Monte Bondone (Viote)', elev: 1490, lat: 46.0137, lon: 11.0549 },
    { src: 'tn', id: 'T0382', name: 'Dos Del Sabion (Monte Grual)', elev: 1894, lat: 46.1723, lon: 10.8118 },
  ],
  bounds: [[10.868, 46.05], [11.197, 46.267]],
  places: [
    { name: 'Andalo', lat: 46.1661, lon: 11.0034, z: 1014, kind: 'village' },
    { name: 'Fai della Paganella', lat: 46.1793, lon: 11.0689, z: 962, kind: 'village' },
    { name: 'Teresat', lat: 46.1472, lon: 10.997, z: 1388, kind: 'hamlet' },
    { name: 'Doss Pelà', lat: 46.1456, lon: 11.0213, z: 1778, kind: 'hamlet' },
    { name: 'Cima Paganella', lat: 46.1439, lon: 11.0377, z: 2120, kind: 'peak' },
  ],
};

export const MF = null;
export const cams = () => [];
