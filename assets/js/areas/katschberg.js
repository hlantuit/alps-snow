// Katschberg (Salzburg, Austria): written by .work/at/austria20.mjs (2026-12-10) from a hand-written spec
// (rough box, sectors, villages, operator, neighbours) and open lookups: box and lift tops from OpenStreetMap, village
// positions from OSM place nodes, elevations BEV ALS DTM, GeoSphere Austria stations (recent temperature and snow depth
// checked), EAWS micro-region of the avalanche bulletin at the village.
export const DOMAIN = { id: 'katschberg', name: 'Katschberg', country: 'AT', region: { fr: 'Salzbourg, Autriche', en: 'Salzburg, Austria' },
  at: { fr: 'à Katschberg', en: 'at Katschberg' }, of: { fr: 'de Katschberg', en: 'of Katschberg' }, mapLabel: 'Relief de Katschberg',
  credits: { fr: 'Stations <a href="https://data.hub.geosphere.at/" target="_blank" rel="noopener">GeoSphere Austria</a>, données ouvertes',
    en: '<a href="https://data.hub.geosphere.at/" target="_blank" rel="noopener">GeoSphere Austria</a> stations, open data' },
  // box of the OpenStreetMap runs and lifts (0.5-99.5 % of their vertices, +800 m)
  bbox: { s: 47.039, w: 13.587, n: 47.11, e: 13.68 },
  snowAoi: [13.587, 47.039, 13.68, 47.11],
  // no resort report: Austria has no open resort snow-report feed
  runs: {
    KEEP: {},
    // neighbouring ski areas whose OSM outline lies inside the box
    OTHER_AREAS: /innerkrems|fanningberg|grosseck|großeck|speiereck|mauterndorf/i,
    EXCLUDE_NAMES: /(?!)/, // keep unnamed OSM runs: shown as links
    SECTOR_OF: {},
    RESORTS: [
      { id: 'katschberg', name: 'Katschberg', ref: [13.61, 47.06], village: [13.6157, 47.0592] },
      { id: 'aineck', name: 'Aineck', ref: [13.65, 47.08], village: [13.6377, 47.099] },
    ],
    OFFICIAL: null, // no Lumiplan map in Austria: OpenStreetMap alone
    MELT_POINT: [13.634, 47.075],
  },
  runsApp: {
    unit: 'sector', center: [13.634, 47.075], zoom: 12.6,
    official: { open: 'https://www.katschberg.at/en/live-info.html', url: 'https://www.katschberg.at/', host: 'katschberg.at', of: { fr: 'de Katschberg', en: 'Katschberg' } },
    short: {katschberg:'Katschberg',aineck:'Aineck'},
    kicker: { fr: 'Katschberg en chiffres', en: 'Katschberg in numbers' },
    lead: { fr: 'Longueur, dénivelé, pente, soleil, neige : chaque piste de Katschberg, calculée à partir du relief laser ALS du BEV et de la carte OpenStreetMap. Touchez une piste sur la carte pour ouvrir sa fiche.',
      en: 'Length, drop, slope, sun, snow: every run of Katschberg, computed from the BEV’s ALS laser terrain and the OpenStreetMap map. Tap a run on the map to open its card.' },
    unitsNote: { fr: 'Katschberg et Aineck', en: 'Katschberg and Aineck' },
    weather: { fr: 'Neige & météo à Katschberg', en: 'Snow & weather at Katschberg' },
    calib: { fr: 'calée sur Les Sybelles (même méthode)', en: 'calibrated on Les Sybelles (same method)' },
  },
};

const st = (src, id, name, elev, lat, lon, kind, at, of, short) => ({ src, id, name, short: short || name, elev, lat, lon, kind, at, of });
// nivo: GeoSphere Katschberg (1635 m, 2.1 km from the box centre); auto: GeoSphere Katschberg (1635 m, 0.2 km from the village)
const NIVO = st('geosphere', '15715', 'Katschberg', 1635, 47.0606, 13.6147, 'nivo', { fr: 'à Katschberg', en: 'at Katschberg' }, { fr: 'de Katschberg', en: 'of Katschberg' });
const AUTO = st('geosphere', '15715', 'Katschberg', 1635, 47.0606, 13.6147, 'auto', { fr: 'à Katschberg', en: 'at Katschberg' }, { fr: 'de Katschberg', en: 'of Katschberg' });

export const RESORTS = {
  'katschberg': {
    id: 'katschberg', name: 'Katschberg', app: 'Katschberg Météo',
    at: { fr: 'à Katschberg', en: 'at Katschberg' }, of: { fr: 'de Katschberg', en: 'of Katschberg' },
    region: { fr: 'Salzbourg, Autriche', en: 'Salzburg, Austria' },
    nivo: NIVO, auto: AUTO, stations: [AUTO],
    lat: 47.0592, lon: 13.6157, elev: 1642,
    base: { z: 1642, name: 'Katschberghöhe' },
    top: { z: 2210, at: [47.0555, 13.6373], name: 'Aineck' },
    low: { z: 1642, name: 'Katschberghöhe' },
    levels: [
      { z: 1642, fr: 'Katschberghöhe', en: 'Katschberghöhe' },
      { z: 1861, fr: 'Tschaneck', en: 'Tschaneck' },
      { z: 2210, fr: 'Aineck', en: 'Aineck' },
    ],
    map: { center: [13.634, 47.075], zoom: 12.5 },
    resortPage: { fr: 'https://www.katschberg.at/', en: 'https://www.katschberg.at/' },
    // EAWS avalanche bulletin (Lawinenwarndienst Salzburg), micro-region AT-05-03 "Weisseck, Muhrtal" at the village
    ava: { fr: 'région Weisseck, Muhrtal', en: 'Weisseck, Muhrtal region', region: 'AT-05-03', provider: 'eaws', service: 'Lawinenwarndienst Salzburg', url: 'https://lawine.salzburg.at/' },
    avaMassif: null,
    dataDir: '',
  },
};

export const COMMON = {
  nivo: NIVO, auto: AUTO,
  stations: [AUTO],
  // snow-depth stations for the snowpack calibration
  snowStations: [
    { src: 'geosphere', id: '15715', name: 'Katschberg', elev: 1635, lat: 47.0606, lon: 13.6147 },
    { src: 'geosphere', id: '92', name: 'St.Michael im Lungau', elev: 1052, lat: 47.0945, lon: 13.6227 },
    { src: 'geosphere', id: '15702', name: 'St. Michael im Lungau', elev: 1052, lat: 47.0945, lon: 13.6227 },
  ],
  bounds: [[13.467, 46.959], [13.8, 47.19]],
  places: [
    { name: 'Katschberghöhe', lat: 47.0592, lon: 13.6157, z: 1642, kind: 'village' },
    { name: 'St. Michael im Lungau', lat: 47.099, lon: 13.6377, z: 1068, kind: 'village' },
    { name: 'Tschaneck', lat: 47.0596, lon: 13.6009, z: 1861, kind: 'hamlet' },
    { name: 'Aineck', lat: 47.0555, lon: 13.6373, z: 2210, kind: 'peak' },
  ],
};

export const MF = null;
export const cams = () => [];
