// Belalp (Valais, Switzerland): written by .work/ch/swiss20.mjs (2026-12-12) from a hand-written spec
// (rough box, sectors, village, operator) and open lookups: box and lift tops from OpenStreetMap, elevations swissALTI3D,
// stations MeteoSwiss SwissMetNet (nearest with snow depth) and SLF IMIS (flat-field snow), SLF warning sector at the village.
export const DOMAIN = { id: 'belalp', name: 'Belalp', country: 'CH', region: { fr: 'Valais, Suisse', en: 'Valais, Switzerland' },
  at: { fr: 'à Belalp', en: 'at Belalp' }, of: { fr: 'de Belalp', en: 'of Belalp' }, mapLabel: 'Relief de Belalp',
  credits: { fr: 'Stations <a href="https://www.meteosuisse.admin.ch/" target="_blank" rel="noopener">MétéoSuisse</a> et <a href="https://www.slf.ch/" target="_blank" rel="noopener">SLF</a>, données ouvertes',
    en: '<a href="https://www.meteoswiss.admin.ch/" target="_blank" rel="noopener">MeteoSwiss</a> and <a href="https://www.slf.ch/" target="_blank" rel="noopener">SLF</a> stations, open data' },
  // box of the OpenStreetMap runs and lifts (0.5-99.5 % of their vertices, +800 m)
  bbox: { s: 46.351, w: 7.952, n: 46.414, e: 8.03 },
  snowAoi: [7.952, 46.351, 8.03, 46.414],
  // no resort report: Switzerland has no open resort snow-report feed
  runs: {
    KEEP: {},
    OTHER_AREAS: /riederalp|bettmeralp|fiescheralp|aletsch|rosswald|rothwald/i, // neighbours across the Massa gorge and the Simplon side
    EXCLUDE_NAMES: /(?!)/, // keep unnamed OSM runs: shown as links
    SECTOR_OF: {},
    RESORTS: [
      { id: 'belalp', name: 'Belalp – Hohstock', ref: [7.96, 46.39], village: [7.983, 46.359] },
    ],
    OFFICIAL: null, // no Lumiplan map in Switzerland: OpenStreetMap alone
    MELT_POINT: [7.991, 46.383],
  },
  runsApp: {
    unit: 'sector', center: [7.991, 46.383], zoom: 12.7,
    official: { open: 'https://www.belalp.ch/de/pisten-status', url: 'https://www.belalp.ch/', host: 'belalp.ch', of: { fr: 'de Belalp', en: 'Belalp' } },
    short: {belalp:'Belalp'},
    kicker: { fr: 'Belalp en chiffres', en: 'Belalp in numbers' },
    lead: { fr: 'Longueur, dénivelé, pente, soleil, neige : chaque piste de Belalp, calculée à partir du relief swissALTI3D de swisstopo et de la carte OpenStreetMap. Touchez une piste sur la carte pour ouvrir sa fiche.',
      en: 'Length, drop, slope, sun, snow: every run of Belalp, computed from swisstopo’s swissALTI3D terrain and the OpenStreetMap map. Tap a run on the map to open its card.' },
    unitsNote: { fr: 'Belalp – Hohstock', en: 'Belalp – Hohstock' },
    weather: { fr: 'Neige & météo à Belalp', en: 'Snow & weather at Belalp' },
    calib: { fr: 'calée sur Les Sybelles (même méthode)', en: 'calibrated on Les Sybelles (same method)' },
  },
};

const st = (src, id, name, elev, lat, lon, kind, at, of, short) => ({ src, id, name, short: short || name, elev, lat, lon, kind, at, of });
// nivo: SLF IMIS Belalp (2554 m, flat snow field, 1.9 km from the box centre); auto: MeteoSwiss Simplon-Dorf (1465 m, 18.9 km from the village)
const NIVO = st('slf', 'BEL2', 'Belalp', 2554, 46.3948, 7.9742, 'nivo', { fr: 'à Belalp', en: 'at Belalp' }, { fr: 'de Belalp', en: 'of Belalp' });
const AUTO = st('meteoswiss', 'SIM', 'Simplon-Dorf', 1465, 46.196825, 8.056336, 'auto', { fr: 'à Simplon-Dorf', en: 'at Simplon-Dorf' }, { fr: 'de Simplon-Dorf', en: 'of Simplon-Dorf' });

export const RESORTS = {
  'belalp': {
    id: 'belalp', name: 'Belalp', app: 'Belalp Météo',
    at: { fr: 'à Belalp', en: 'at Belalp' }, of: { fr: 'de Belalp', en: 'of Belalp' },
    region: { fr: 'Valais, Suisse', en: 'Valais, Switzerland' },
    nivo: NIVO, auto: AUTO, stations: [NIVO, AUTO],
    lat: 46.359, lon: 7.983, elev: 1333,
    base: { z: 1333, name: 'Blatten bei Naters' },
    top: { z: 3116, at: [46.4055, 7.9637], name: 'Hohstock' },
    low: { z: 1333, name: 'Blatten bei Naters' },
    levels: [
      { z: 1333, fr: 'Blatten bei Naters', en: 'Blatten bei Naters' },
      { z: 1919, fr: 'Riederalp-West', en: 'Riederalp-West' },
      { z: 2677, fr: 'Sparrhorn', en: 'Sparrhorn' },
      { z: 3116, fr: 'Hohstock', en: 'Hohstock' },
    ],
    map: { center: [7.991, 46.383], zoom: 12.6 },
    resortPage: { fr: 'https://www.belalp.ch/', en: 'https://www.belalp.ch/' },
    // SLF avalanche bulletin, warning sector 4214 "Riederalp" (findByLocWGS84 at the village)
    ava: { fr: 'secteur Riederalp', en: 'Riederalp sector', region: 'CH-4214', provider: 'slf', url: 'https://www.slf.ch/fr/bulletin-davalanches-et-situation-nivologique/' },
    avaMassif: null,
    dataDir: '',
  },
};

export const COMMON = {
  nivo: NIVO, auto: AUTO,
  stations: [NIVO, AUTO],
  // snow-depth stations for the snowpack calibration (flat snow sites)
  snowStations: [
    { src: 'meteoswiss', id: 'SIM', name: 'Simplon-Dorf', elev: 1465, lat: 46.196825, lon: 8.056336 },
    { src: 'slf', id: 'BEL2', name: 'Belalp', elev: 2554, lat: 46.3948, lon: 7.9742 },
    { src: 'slf', id: 'MUN2', name: 'Chiematte', elev: 2205, lat: 46.3331, lon: 7.9252 },
    { src: 'slf', id: 'EGH2', name: 'Flesch', elev: 2500, lat: 46.4168, lon: 8.0917 },
    { src: 'slf', id: 'BOR2', name: 'Bortelsee', elev: 2517, lat: 46.2905, lon: 8.1093 },
  ],
  bounds: [[7.832, 46.271], [8.15, 46.494]],
  places: [
    { name: 'Blatten bei Naters', lat: 46.359, lon: 7.983, z: 1333, kind: 'village' },
    { name: 'Riederalp-West', lat: 46.376, lon: 8.026, z: 1919, kind: 'hamlet' },
    { name: 'Sparrhorn', lat: 46.3974, lon: 7.9777, z: 2677, kind: 'hamlet' },
    { name: 'Hohstock', lat: 46.4055, lon: 7.9637, z: 3116, kind: 'peak' },
  ],
};

export const MF = null;
export const cams = () => [];
