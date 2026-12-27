// Aletsch Arena (Valais, Switzerland): written by .work/ch/swiss20.mjs (2026-12-08) from a hand-written spec
// (rough box, sectors, village, operator) and open lookups: box and lift tops from OpenStreetMap, elevations swissALTI3D,
// stations MeteoSwiss SwissMetNet (nearest with snow depth) and SLF IMIS (flat-field snow), SLF warning sector at the village.
export const DOMAIN = { id: 'aletsch-arena', name: 'Aletsch Arena', country: 'CH', region: { fr: 'Valais, Suisse', en: 'Valais, Switzerland' },
  at: { fr: 'à Aletsch Arena', en: 'at Aletsch Arena' }, of: { fr: 'd’Aletsch Arena', en: 'of Aletsch Arena' }, mapLabel: 'Relief d’Aletsch Arena',
  credits: { fr: 'Stations <a href="https://www.meteosuisse.admin.ch/" target="_blank" rel="noopener">MétéoSuisse</a> et <a href="https://www.slf.ch/" target="_blank" rel="noopener">SLF</a>, données ouvertes',
    en: '<a href="https://www.meteoswiss.admin.ch/" target="_blank" rel="noopener">MeteoSwiss</a> and <a href="https://www.slf.ch/" target="_blank" rel="noopener">SLF</a> stations, open data' },
  // box of the OpenStreetMap runs and lifts (0.5-99.5 % of their vertices, +800 m)
  bbox: { s: 46.36, w: 7.97, n: 46.436, e: 8.139 },
  snowAoi: [7.97, 46.36, 8.139, 46.436],
  // no resort report: Switzerland has no open resort snow-report feed
  runs: {
    CHAIN: ["Blausee Trail|unknown"],
    KEEP: {},
    // neighbouring ski areas whose OSM outline lies inside the box
    // neighbouring ski areas whose OSM outline lies inside the box
    OTHER_AREAS: /belalp/i,
    EXCLUDE_NAMES: /(?!)/, // keep unnamed OSM runs (many Swiss runs have no name in OSM): shown as links
    SECTOR_OF: {},
    RESORTS: [
      { id: 'riederalp', name: 'Riederalp', ref: [8.015, 46.385], village: [8.025, 46.38] },
      { id: 'bettmeralp', name: 'Bettmeralp', ref: [8.06, 46.4], village: [8.062, 46.39] },
      { id: 'fiescheralp', name: 'Fiescheralp – Eggishorn', ref: [8.105, 46.415], village: [8.108, 46.409] },
    ],
    OFFICIAL: null, // no Lumiplan map in Switzerland: OpenStreetMap alone
    MELT_POINT: [8.054, 46.398],
  },
  runsApp: {
    unit: 'sector', center: [8.054, 46.398], zoom: 11.9,
    official: { open: 'https://www.aletscharena.ch/hier-jetzt/live/statusbericht/statusbericht-winter', url: 'https://www.aletscharena.ch/', host: 'aletscharena.ch', of: { fr: 'd’Aletsch Arena', en: 'Aletsch Arena' } },
    short: {riederalp:'Riederalp',bettmeralp:'Bettmeralp',fiescheralp:'Fiescheralp'},
    kicker: { fr: 'Aletsch Arena en chiffres', en: 'Aletsch Arena in numbers' },
    lead: { fr: 'Longueur, dénivelé, pente, soleil, neige : chaque piste d’Aletsch Arena, calculée à partir du relief swissALTI3D de swisstopo et de la carte OpenStreetMap. Touchez une piste sur la carte pour ouvrir sa fiche.',
      en: 'Length, drop, slope, sun, snow: every run of Aletsch Arena, computed from swisstopo’s swissALTI3D terrain and the OpenStreetMap map. Tap a run on the map to open its card.' },
    unitsNote: { fr: 'Riederalp, Bettmeralp et Fiescheralp – Eggishorn', en: 'Riederalp, Bettmeralp and Fiescheralp – Eggishorn' },
    weather: { fr: 'Neige & météo à Aletsch Arena', en: 'Snow & weather at Aletsch Arena' },
    calib: { fr: 'calée sur Les Sybelles (même méthode)', en: 'calibrated on Les Sybelles (same method)' },
  },
};

const st = (src, id, name, elev, lat, lon, kind, at, of, short) => ({ src, id, name, short: short || name, elev, lat, lon, kind, at, of });
// nivo: SLF IMIS Flesch (2500 m, flat snow field, 3.5 km from the box centre); auto: MeteoSwiss Simplon-Dorf (1465 m, 20.5 km from the village)
const NIVO = st('slf', 'EGH2', 'Flesch', 2500, 46.4168, 8.0917, 'nivo', { fr: 'à Flesch', en: 'at Flesch' }, { fr: 'de Flesch', en: 'of Flesch' });
const AUTO = st('meteoswiss', 'SIM', 'Simplon-Dorf', 1465, 46.196825, 8.056336, 'auto', { fr: 'à Simplon-Dorf', en: 'at Simplon-Dorf' }, { fr: 'de Simplon-Dorf', en: 'of Simplon-Dorf' });

export const RESORTS = {
  'aletsch-arena': {
    id: 'aletsch-arena', name: 'Aletsch Arena', app: 'Aletsch Arena Météo',
    at: { fr: 'à Aletsch Arena', en: 'at Aletsch Arena' }, of: { fr: 'd’Aletsch Arena', en: 'of Aletsch Arena' },
    region: { fr: 'Valais, Suisse', en: 'Valais, Switzerland' },
    nivo: NIVO, auto: AUTO, stations: [NIVO, AUTO],
    lat: 46.38, lon: 8.025, elev: 2057,
    base: { z: 2057, name: 'Riederalp' },
    top: { z: 2867, at: [46.4271, 8.0934], name: 'Eggishorn' },
    low: { z: 2057, name: 'Riederalp' },
    levels: [
      { z: 2057, fr: 'Riederalp', en: 'Riederalp' },
      { z: 2331, fr: 'Moosfluh', en: 'Moosfluh' },
      { z: 2626, fr: 'Flesch', en: 'Flesch' },
      { z: 2867, fr: 'Eggishorn', en: 'Eggishorn' },
    ],
    map: { center: [8.054, 46.398], zoom: 11.8 },
    resortPage: { fr: 'https://www.aletscharena.ch/', en: 'https://www.aletscharena.ch/' },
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
    { src: 'slf', id: 'EGH2', name: 'Flesch', elev: 2500, lat: 46.4168, lon: 8.0917 },
    { src: 'slf', id: 'BEL2', name: 'Belalp', elev: 2554, lat: 46.3948, lon: 7.9742 },
    { src: 'slf', id: 'MUN2', name: 'Chiematte', elev: 2205, lat: 46.3331, lon: 7.9252 },
    { src: 'slf', id: 'BOR2', name: 'Bortelsee', elev: 2517, lat: 46.2905, lon: 8.1093 },
  ],
  bounds: [[7.85, 46.28], [8.259, 46.516]],
  places: [
    { name: 'Riederalp', lat: 46.38, lon: 8.025, z: 2057, kind: 'village' },
    { name: 'Bettmeralp', lat: 46.39, lon: 8.062, z: 1948, kind: 'village' },
    { name: 'Fiescheralp', lat: 46.409, lon: 8.108, z: 2000, kind: 'village' },
    { name: 'Moosfluh', lat: 46.3958, lon: 8.0483, z: 2331, kind: 'hamlet' },
    { name: 'Flesch', lat: 46.4213, lon: 8.0903, z: 2626, kind: 'hamlet' },
    { name: 'Eggishorn', lat: 46.4271, lon: 8.0934, z: 2867, kind: 'peak' },
  ],
};

export const MF = null;
export const cams = () => [];
