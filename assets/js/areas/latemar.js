// Latemar – Obereggen – Pampeago – Predazzo (South Tyrol, Italy): written by .work/it/italy20.mjs (2026-12-09) from a hand-written spec
// (rough box, sectors, villages, operator, neighbours) and open lookups: box and lift tops from OpenStreetMap, village
// positions from OSM place nodes, elevations South Tyrol DTM 2.5 m / TINITALY 10 m, regional weather stations (recent
// temperature and snow depth checked), EAWS micro-region of the avalanche bulletin at the village.
export const DOMAIN = { id: 'latemar', name: 'Latemar – Obereggen – Pampeago – Predazzo', country: 'IT', region: { fr: 'Haut-Adige, Italie', en: 'South Tyrol, Italy' },
  at: { fr: 'à Latemar – Obereggen – Pampeago – Predazzo', en: 'at Latemar – Obereggen – Pampeago – Predazzo' }, of: { fr: 'de Latemar – Obereggen – Pampeago – Predazzo', en: 'of Latemar – Obereggen – Pampeago – Predazzo' }, mapLabel: 'Relief de Latemar – Obereggen – Pampeago – Predazzo',
  credits: { fr: 'Stations <a href="https://meteo.provincia.bz.it/" target="_blank" rel="noopener">Province de Bolzano</a> et <a href="https://www.meteotrentino.it/" target="_blank" rel="noopener">Meteotrentino</a>, données ouvertes',
    en: '<a href="https://meteo.provincia.bz.it/" target="_blank" rel="noopener">Province of Bolzano</a> and <a href="https://www.meteotrentino.it/" target="_blank" rel="noopener">Meteotrentino</a> stations, open data' },
  // box of the OpenStreetMap runs and lifts (0.5-99.5 % of their vertices, +800 m)
  bbox: { s: 46.304, w: 11.516, n: 46.4, e: 11.615 },
  snowAoi: [11.516, 46.304, 11.615, 46.4],
  // no resort report: no open resort snow-report feed here
  runs: {
    KEEP: {},
    // neighbouring ski areas whose OSM outline lies inside the box
    OTHER_AREAS: /carezza|karer|fassa|lusia|cermis|jochgrimm|oclini/i,
    EXCLUDE_NAMES: /(?!)/, // keep unnamed OSM runs: shown as links
    SECTOR_OF: {},
    RESORTS: [
      { id: 'obereggen', name: 'Obereggen', ref: [11.53, 46.38], village: [11.526, 46.385] },
      { id: 'pampeago', name: 'Pampeago', ref: [11.55, 46.34], village: [11.5411, 46.3423] },
      { id: 'predazzo', name: 'Predazzo – Passo Feudo', ref: [11.59, 46.32], village: [11.6027, 46.3124] },
    ],
    OFFICIAL: null, // no Lumiplan map: OpenStreetMap alone
    MELT_POINT: [11.566, 46.352],
  },
  runsApp: {
    unit: 'sector', center: [11.566, 46.352], zoom: 12.1,
    official: { open: 'https://www.latemar.it/impianti-e-piste/', url: 'https://www.latemar.it/', host: 'latemar.it', of: { fr: 'de Latemar – Obereggen – Pampeago – Predazzo', en: 'Latemar – Obereggen – Pampeago – Predazzo' } },
    short: {obereggen:'Obereggen',pampeago:'Pampeago',predazzo:'Predazzo'},
    kicker: { fr: 'Latemar – Obereggen – Pampeago – Predazzo en chiffres', en: 'Latemar – Obereggen – Pampeago – Predazzo in numbers' },
    lead: { fr: 'Longueur, dénivelé, pente, soleil, neige : chaque piste de Latemar – Obereggen – Pampeago – Predazzo, calculée à partir du relief laser de la Province de Bolzano (2,5 m) et de la carte OpenStreetMap. Touchez une piste sur la carte pour ouvrir sa fiche.',
      en: 'Length, drop, slope, sun, snow: every run of Latemar – Obereggen – Pampeago – Predazzo, computed from the Province of Bolzano’s laser terrain (2.5 m) and the OpenStreetMap map. Tap a run on the map to open its card.' },
    unitsNote: { fr: 'Obereggen, Pampeago et Predazzo – Passo Feudo', en: 'Obereggen, Pampeago and Predazzo – Passo Feudo' },
    weather: { fr: 'Neige & météo à Latemar – Obereggen – Pampeago – Predazzo', en: 'Snow & weather at Latemar – Obereggen – Pampeago – Predazzo' },
    calib: { fr: 'calée sur Les Sybelles (même méthode)', en: 'calibrated on Les Sybelles (same method)' },
  },
};

const st = (src, id, name, elev, lat, lon, kind, at, of, short) => ({ src, id, name, short: short || name, elev, lat, lon, kind, at, of });
// nivo: bz Nova Ponente Obereggen / Deutschnofen Obereggen (2125 m, 1.9 km from the box centre); auto: bz Passo di Costalunga / Karerpass (1715 m, 6.4 km from the village)
const NIVO = st('bz', '78480SF', 'Nova Ponente Obereggen / Deutschnofen Obereggen', 2125, 46.3636, 11.5467, 'nivo', { fr: 'à Nova Ponente Obereggen / Deutschnofen Obereggen', en: 'at Nova Ponente Obereggen / Deutschnofen Obereggen' }, { fr: 'de Nova Ponente Obereggen / Deutschnofen Obereggen', en: 'of Nova Ponente Obereggen / Deutschnofen Obereggen' });
const AUTO = st('bz', '78110MS', 'Passo di Costalunga / Karerpass', 1715, 46.4092, 11.6017, 'auto', { fr: 'à Passo di Costalunga / Karerpass', en: 'at Passo di Costalunga / Karerpass' }, { fr: 'de Passo di Costalunga / Karerpass', en: 'of Passo di Costalunga / Karerpass' });

export const RESORTS = {
  'latemar': {
    id: 'latemar', name: 'Latemar – Obereggen – Pampeago – Predazzo', app: 'Latemar – Obereggen – Pampeago – Predazzo Météo',
    at: { fr: 'à Latemar – Obereggen – Pampeago – Predazzo', en: 'at Latemar – Obereggen – Pampeago – Predazzo' }, of: { fr: 'de Latemar – Obereggen – Pampeago – Predazzo', en: 'of Latemar – Obereggen – Pampeago – Predazzo' },
    region: { fr: 'Haut-Adige, Italie', en: 'South Tyrol, Italy' },
    nivo: NIVO, auto: AUTO, stations: [NIVO, AUTO],
    lat: 46.385, lon: 11.526, elev: 1575,
    base: { z: 1575, name: 'Obereggen' },
    top: { z: 2423, at: [46.3457, 11.5205], name: 'Pala di Santa' },
    low: { z: 1575, name: 'Obereggen' },
    levels: [
      { z: 1575, fr: 'Obereggen', en: 'Obereggen' },
      { z: 1830, fr: 'Ochsenweide', en: 'Ochsenweide' },
      { z: 2169, fr: 'Passo Feudo', en: 'Passo Feudo' },
      { z: 2423, fr: 'Pala di Santa', en: 'Pala di Santa' },
    ],
    map: { center: [11.566, 46.352], zoom: 12 },
    resortPage: { fr: 'https://www.latemar.it/', en: 'https://www.latemar.it/' },
    // EAWS avalanche bulletin (Lawinenwarndienst Südtirol), micro-region IT-32-BZ-18-02 "Dolomiti di Gardena" at the village
    ava: { fr: 'zone Dolomiti di Gardena', en: 'Dolomiti di Gardena zone', region: 'IT-32-BZ-18-02', provider: 'eaws', service: 'Lawinenwarndienst Südtirol', url: 'https://avalanche.report/' },
    avaMassif: null,
    dataDir: '',
  },
};

export const COMMON = {
  nivo: NIVO, auto: AUTO,
  stations: [NIVO, AUTO],
  // snow-depth stations for the snowpack calibration
  snowStations: [
    { src: 'bz', id: '78480SF', name: 'Nova Ponente Obereggen / Deutschnofen Obereggen', elev: 2125, lat: 46.3636, lon: 11.5467 },
    { src: 'tn', id: 'T0094', name: 'Passo Costalunga', elev: 1750, lat: 46.4045, lon: 11.6136 },
    { src: 'bz', id: '78110MS', name: 'Passo di Costalunga / Karerpass', elev: 1715, lat: 46.4092, lon: 11.6017 },
    { src: 'tn', id: 'T0104', name: 'Passo Valles', elev: 2032, lat: 46.3384, lon: 11.7998 },
    { src: 'tn', id: 'T0103', name: 'Passo Rolle', elev: 2012, lat: 46.2979, lon: 11.7871 },
  ],
  bounds: [[11.396, 46.224], [11.735, 46.48]],
  places: [
    { name: 'Obereggen', lat: 46.385, lon: 11.526, z: 1575, kind: 'village' },
    { name: 'Pampeago', lat: 46.3423, lon: 11.5411, z: 1761, kind: 'village' },
    { name: 'Predazzo', lat: 46.3124, lon: 11.6027, z: 1017, kind: 'village' },
    { name: 'Ochsenweide', lat: 46.3725, lon: 11.5324, z: 1830, kind: 'hamlet' },
    { name: 'Passo Feudo', lat: 46.3469, lon: 11.5587, z: 2169, kind: 'hamlet' },
    { name: 'Pala di Santa', lat: 46.3457, lon: 11.5205, z: 2423, kind: 'peak' },
  ],
};

export const MF = null;
export const cams = () => [];
