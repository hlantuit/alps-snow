// Silvretta Montafon (Vorarlberg, Austria): written by .work/at/austria20.mjs (2026-12-09) from a hand-written spec
// (rough box, sectors, villages, operator, neighbours) and open lookups: box and lift tops from OpenStreetMap, village
// positions from OSM place nodes, elevations BEV ALS DTM, GeoSphere Austria stations (recent temperature and snow depth
// checked), EAWS micro-region of the avalanche bulletin at the village.
export const DOMAIN = { id: 'silvretta-montafon', name: 'Silvretta Montafon', country: 'AT', region: { fr: 'Vorarlberg, Autriche', en: 'Vorarlberg, Austria' },
  at: { fr: 'à Silvretta Montafon', en: 'at Silvretta Montafon' }, of: { fr: 'de Silvretta Montafon', en: 'of Silvretta Montafon' }, mapLabel: 'Relief de Silvretta Montafon',
  credits: { fr: 'Stations <a href="https://data.hub.geosphere.at/" target="_blank" rel="noopener">GeoSphere Austria</a>, données ouvertes',
    en: '<a href="https://data.hub.geosphere.at/" target="_blank" rel="noopener">GeoSphere Austria</a> stations, open data' },
  // box of the OpenStreetMap runs and lifts (0.5-99.5 % of their vertices, +800 m), widened to every built run (+0.005°)
  bbox: { s: 46.968, w: 9.87, n: 47.1, e: 10.032 },
  snowAoi: [9.87, 46.968, 10.032, 47.1],
  // no resort report: Austria has no open resort snow-report feed
  runs: {
    CHAIN: ["40|blue", "10|blue"],
    KEEP: {},
    // neighbouring ski areas whose OSM outline lies inside the box
    OTHER_AREAS: /kristberg|golm|gargellen|garfrescha/i,
    EXCLUDE_NAMES: /(?!)/, // keep unnamed OSM runs: shown as links
    SECTOR_OF: {},
    RESORTS: [
      { id: 'hochjoch', name: 'Hochjoch – Schruns', ref: [9.94, 47.05], village: [9.9197, 47.0802] },
      { id: 'nova', name: 'Nova – St. Gallenkirch – Gaschurn', ref: [9.99, 47.01], village: [9.9741, 47.0202] },
    ],
    OFFICIAL: null, // no Lumiplan map in Austria: OpenStreetMap alone
    MELT_POINT: [9.961, 47.035],
  },
  runsApp: {
    unit: 'sector', center: [9.961, 47.035], zoom: 11.9,
    official: { open: 'https://www.silvretta-montafon.at/en/info-service/lift-info', url: 'https://www.silvretta-montafon.at/', host: 'silvretta-montafon.at', of: { fr: 'de Silvretta Montafon', en: 'Silvretta Montafon' } },
    short: {hochjoch:'Hochjoch',nova:'Nova'},
    kicker: { fr: 'Silvretta Montafon en chiffres', en: 'Silvretta Montafon in numbers' },
    lead: { fr: 'Longueur, dénivelé, pente, soleil, neige : chaque piste de Silvretta Montafon, calculée à partir du relief laser ALS du BEV et de la carte OpenStreetMap. Touchez une piste sur la carte pour ouvrir sa fiche.',
      en: 'Length, drop, slope, sun, snow: every run of Silvretta Montafon, computed from the BEV’s ALS laser terrain and the OpenStreetMap map. Tap a run on the map to open its card.' },
    unitsNote: { fr: 'Hochjoch – Schruns et Nova – St. Gallenkirch – Gaschurn', en: 'Hochjoch – Schruns and Nova – St. Gallenkirch – Gaschurn' },
    weather: { fr: 'Neige & météo à Silvretta Montafon', en: 'Snow & weather at Silvretta Montafon' },
    calib: { fr: 'calée sur Les Sybelles (même méthode)', en: 'calibrated on Les Sybelles (same method)' },
  },
};

const st = (src, id, name, elev, lat, lon, kind, at, of, short) => ({ src, id, name, short: short || name, elev, lat, lon, kind, at, of });
// nivo: GeoSphere Gaschurn (985 m, 8.1 km from the box centre); auto: GeoSphere Bludenz (571 m, 10.2 km from the village)
const NIVO = st('geosphere', '220', 'Gaschurn', 985, 46.9803, 10.0317, 'nivo', { fr: 'à Gaschurn', en: 'at Gaschurn' }, { fr: 'de Gaschurn', en: 'of Gaschurn' });
const AUTO = st('geosphere', '181', 'Bludenz', 571, 47.1478, 9.8294, 'auto', { fr: 'à Bludenz', en: 'at Bludenz' }, { fr: 'de Bludenz', en: 'of Bludenz' });

export const RESORTS = {
  'silvretta-montafon': {
    id: 'silvretta-montafon', name: 'Silvretta Montafon', app: 'Silvretta Montafon Météo',
    at: { fr: 'à Silvretta Montafon', en: 'at Silvretta Montafon' }, of: { fr: 'de Silvretta Montafon', en: 'of Silvretta Montafon' },
    region: { fr: 'Vorarlberg, Autriche', en: 'Vorarlberg, Austria' },
    nivo: NIVO, auto: AUTO, stations: [NIVO, AUTO],
    lat: 47.0802, lon: 9.9197, elev: 689,
    base: { z: 689, name: 'Schruns' },
    top: { z: 2371, at: [47.0606, 9.9761], name: 'Kreuzjoch' },
    low: { z: 689, name: 'Schruns' },
    levels: [
      { z: 689, fr: 'Schruns', en: 'Schruns' },
      { z: 1583, fr: 'Grandau', en: 'Grandau' },
      { z: 1980, fr: 'Spatla', en: 'Spatla' },
      { z: 2371, fr: 'Kreuzjoch', en: 'Kreuzjoch' },
    ],
    map: { center: [9.961, 47.035], zoom: 11.8 },
    resortPage: { fr: 'https://www.silvretta-montafon.at/', en: 'https://www.silvretta-montafon.at/' },
    // EAWS avalanche bulletin (Lawinenwarndienst Vorarlberg), micro-region AT-08-04 "Verwallgruppe West" at the village
    ava: { fr: 'région Verwallgruppe West', en: 'Verwallgruppe West region', region: 'AT-08-04', provider: 'eaws', service: 'Lawinenwarndienst Vorarlberg', url: 'https://www.vorarlberg.at/lawine' },
    avaMassif: null,
    dataDir: '',
  },
};

export const COMMON = {
  nivo: NIVO, auto: AUTO,
  stations: [NIVO, AUTO],
  // snow-depth stations for the snowpack calibration
  snowStations: [
    { src: 'geosphere', id: '220', name: 'Gaschurn', elev: 985, lat: 46.9803, lon: 10.0317 },
    { src: 'geosphere', id: '16906', name: 'Gaschurn', elev: 985, lat: 46.9803, lon: 10.0317 },
    { src: 'geosphere', id: '14311', name: 'Langen am Arlberg', elev: 1221, lat: 47.1317, lon: 10.1233 },
    { src: 'geosphere', id: '14115', name: 'Brand', elev: 1029, lat: 47.1031, lon: 9.7383 },
  ],
  bounds: [[9.75, 46.888], [10.152, 47.18]],
  places: [
    { name: 'Schruns', lat: 47.0802, lon: 9.9197, z: 689, kind: 'village' },
    { name: 'St. Gallenkirch', lat: 47.0202, lon: 9.9741, z: 876, kind: 'village' },
    { name: 'Grandau', lat: 47.0021, lon: 9.9814, z: 1583, kind: 'hamlet' },
    { name: 'Spatla', lat: 46.9806, lon: 9.9931, z: 1980, kind: 'hamlet' },
    { name: 'Kreuzjoch', lat: 47.0606, lon: 9.9761, z: 2371, kind: 'peak' },
  ],
};

export const MF = null;
export const cams = () => [];
