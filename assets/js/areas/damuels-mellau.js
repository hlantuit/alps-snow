// Damüls Mellau Faschina (Vorarlberg, Austria): written by .work/at/austria20.mjs (2026-12-09) from a hand-written spec
// (rough box, sectors, villages, operator, neighbours) and open lookups: box and lift tops from OpenStreetMap, village
// positions from OSM place nodes, elevations BEV ALS DTM, GeoSphere Austria stations (recent temperature and snow depth
// checked), EAWS micro-region of the avalanche bulletin at the village.
export const DOMAIN = { id: 'damuels-mellau', name: 'Damüls Mellau Faschina', country: 'AT', region: { fr: 'Vorarlberg, Autriche', en: 'Vorarlberg, Austria' },
  at: { fr: 'à Damüls Mellau Faschina', en: 'at Damüls Mellau Faschina' }, of: { fr: 'de Damüls Mellau Faschina', en: 'of Damüls Mellau Faschina' }, mapLabel: 'Relief de Damüls Mellau Faschina',
  credits: { fr: 'Stations <a href="https://data.hub.geosphere.at/" target="_blank" rel="noopener">GeoSphere Austria</a>, données ouvertes',
    en: '<a href="https://data.hub.geosphere.at/" target="_blank" rel="noopener">GeoSphere Austria</a> stations, open data' },
  // box of the OpenStreetMap runs and lifts (0.5-99.5 % of their vertices, +800 m)
  bbox: { s: 47.243, w: 9.846, n: 47.37, e: 9.955 },
  snowAoi: [9.846, 47.243, 9.955, 47.37],
  // no resort report: Austria has no open resort snow-report feed
  runs: {
    KEEP: {},
    // neighbouring ski areas whose OSM outline lies inside the box
    OTHER_AREAS: /diedamskopf|schoppernau|laterns|sonntag/i,
    EXCLUDE_NAMES: /(?!)/, // keep unnamed OSM runs: shown as links
    SECTOR_OF: {},
    RESORTS: [
      { id: 'damuels', name: 'Damüls', ref: [9.89, 47.28], village: [9.891, 47.2804] },
      { id: 'mellau', name: 'Mellau', ref: [9.87, 47.33], village: [9.8812, 47.35] },
      { id: 'faschina', name: 'Faschina', ref: [9.92, 47.26], village: [9.907, 47.2719] },
    ],
    OFFICIAL: null, // no Lumiplan map in Austria: OpenStreetMap alone
    MELT_POINT: [9.901, 47.307],
  },
  runsApp: {
    unit: 'sector', center: [9.901, 47.307], zoom: 11.7,
    official: { open: 'https://www.damuels-mellau.at/en/lift-status.html', url: 'https://www.damuels-mellau.at/', host: 'damuels-mellau.at', of: { fr: 'de Damüls Mellau Faschina', en: 'Damüls Mellau Faschina' } },
    short: {damuels:'Damüls',mellau:'Mellau',faschina:'Faschina'},
    kicker: { fr: 'Damüls Mellau Faschina en chiffres', en: 'Damüls Mellau Faschina in numbers' },
    lead: { fr: 'Longueur, dénivelé, pente, soleil, neige : chaque piste de Damüls Mellau Faschina, calculée à partir du relief laser ALS du BEV et de la carte OpenStreetMap. Touchez une piste sur la carte pour ouvrir sa fiche.',
      en: 'Length, drop, slope, sun, snow: every run of Damüls Mellau Faschina, computed from the BEV’s ALS laser terrain and the OpenStreetMap map. Tap a run on the map to open its card.' },
    unitsNote: { fr: 'Damüls, Mellau et Faschina', en: 'Damüls, Mellau and Faschina' },
    weather: { fr: 'Neige & météo à Damüls Mellau Faschina', en: 'Snow & weather at Damüls Mellau Faschina' },
    calib: { fr: 'calée sur Les Sybelles (même méthode)', en: 'calibrated on Les Sybelles (same method)' },
  },
};

const st = (src, id, name, elev, lat, lon, kind, at, of, short) => ({ src, id, name, short: short || name, elev, lat, lon, kind, at, of });
// nivo: GeoSphere Laterns-Gapfohl (1559 m, 11.2 km from the box centre); auto: GeoSphere Laterns-Gapfohl (1559 m, 9.9 km from the village)
const NIVO = st('geosphere', '11116', 'Laterns-Gapfohl', 1559, 47.275, 9.7599, 'nivo', { fr: 'à Laterns-Gapfohl', en: 'at Laterns-Gapfohl' }, { fr: 'de Laterns-Gapfohl', en: 'of Laterns-Gapfohl' });
const AUTO = st('geosphere', '11116', 'Laterns-Gapfohl', 1559, 47.275, 9.7599, 'auto', { fr: 'à Laterns-Gapfohl', en: 'at Laterns-Gapfohl' }, { fr: 'de Laterns-Gapfohl', en: 'of Laterns-Gapfohl' });

export const RESORTS = {
  'damuels-mellau': {
    id: 'damuels-mellau', name: 'Damüls Mellau Faschina', app: 'Damüls Mellau Faschina Météo',
    at: { fr: 'à Damüls Mellau Faschina', en: 'at Damüls Mellau Faschina' }, of: { fr: 'de Damüls Mellau Faschina', en: 'of Damüls Mellau Faschina' },
    region: { fr: 'Vorarlberg, Autriche', en: 'Vorarlberg, Austria' },
    nivo: NIVO, auto: AUTO, stations: [AUTO],
    lat: 47.2804, lon: 9.891, elev: 1417,
    base: { z: 1417, name: 'Damüls' },
    top: { z: 2022, at: [47.3051, 9.8554], name: 'Ragaz' },
    low: { z: 1417, name: 'Damüls' },
    levels: [
      { z: 1417, fr: 'Damüls', en: 'Damüls' },
      { z: 1605, fr: 'Walisgaden', en: 'Walisgaden' },
      { z: 1825, fr: 'Elsenkopf', en: 'Elsenkopf' },
      { z: 2022, fr: 'Ragaz', en: 'Ragaz' },
    ],
    map: { center: [9.901, 47.307], zoom: 11.6 },
    resortPage: { fr: 'https://www.damuels-mellau.at/', en: 'https://www.damuels-mellau.at/' },
    // EAWS avalanche bulletin (Lawinenwarndienst Vorarlberg), micro-region AT-08-01 "Bregenzerwaldgebirge" at the village
    ava: { fr: 'région Bregenzerwaldgebirge', en: 'Bregenzerwaldgebirge region', region: 'AT-08-01', provider: 'eaws', service: 'Lawinenwarndienst Vorarlberg', url: 'https://www.vorarlberg.at/lawine' },
    avaMassif: null,
    dataDir: '',
  },
};

export const COMMON = {
  nivo: NIVO, auto: AUTO,
  stations: [AUTO],
  // snow-depth stations for the snowpack calibration
  snowStations: [
    { src: 'geosphere', id: '11116', name: 'Laterns-Gapfohl', elev: 1559, lat: 47.275, lon: 9.7599 },
    { src: 'geosphere', id: '173', name: 'Schröcken', elev: 1244, lat: 47.2617, lon: 10.0861 },
    { src: 'geosphere', id: '11301', name: 'Schröcken', elev: 1244, lat: 47.2617, lon: 10.0861 },
    { src: 'geosphere', id: '172', name: 'Schoppernau', elev: 839, lat: 47.3114, lon: 10.0178 },
    { src: 'geosphere', id: '11203', name: 'Schoppernau', elev: 839, lat: 47.3114, lon: 10.0178 },
  ],
  bounds: [[9.726, 47.163], [10.075, 47.45]],
  places: [
    { name: 'Damüls', lat: 47.2804, lon: 9.891, z: 1417, kind: 'village' },
    { name: 'Mellau', lat: 47.35, lon: 9.8812, z: 688, kind: 'village' },
    { name: 'Faschina', lat: 47.2719, lon: 9.907, z: 1490, kind: 'village' },
    { name: 'Walisgaden', lat: 47.2957, lon: 9.8852, z: 1605, kind: 'hamlet' },
    { name: 'Elsenkopf', lat: 47.3, lon: 9.8916, z: 1825, kind: 'hamlet' },
    { name: 'Ragaz', lat: 47.3051, lon: 9.8554, z: 2022, kind: 'peak' },
  ],
};

export const MF = null;
export const cams = () => [];
