// Heiligenblut – Grossglockner (Carinthia, Austria): written by .work/at/austria20.mjs (2026-12-15) from a hand-written spec
// (rough box, sectors, villages, operator, neighbours) and open lookups: box and lift tops from OpenStreetMap, village
// positions from OSM place nodes, elevations BEV ALS DTM, GeoSphere Austria stations (recent temperature and snow depth
// checked), EAWS micro-region of the avalanche bulletin at the village.
export const DOMAIN = { id: 'heiligenblut', name: 'Heiligenblut – Grossglockner', country: 'AT', region: { fr: 'Carinthie, Autriche', en: 'Carinthia, Austria' },
  at: { fr: 'à Heiligenblut – Grossglockner', en: 'at Heiligenblut – Grossglockner' }, of: { fr: 'de Heiligenblut – Grossglockner', en: 'of Heiligenblut – Grossglockner' }, mapLabel: 'Relief de Heiligenblut – Grossglockner',
  credits: { fr: 'Stations <a href="https://data.hub.geosphere.at/" target="_blank" rel="noopener">GeoSphere Austria</a>, données ouvertes',
    en: '<a href="https://data.hub.geosphere.at/" target="_blank" rel="noopener">GeoSphere Austria</a> stations, open data' },
  // box of the OpenStreetMap runs and lifts (0.5-99.5 % of their vertices, +800 m)
  bbox: { s: 47.031, w: 12.819, n: 47.084, e: 12.91 },
  snowAoi: [12.819, 47.031, 12.91, 47.084],
  // no resort report: Austria has no open resort snow-report feed
  runs: {
    KEEP: {},
    // neighbouring ski areas whose OSM outline lies inside the box
    OTHER_AREAS: /kals|matrei|rauris|fragant/i,
    EXCLUDE_NAMES: /(?!)/, // keep unnamed OSM runs: shown as links
    SECTOR_OF: {},
    RESORTS: [
      { id: 'heiligenblut', name: 'Schareck – Rossbach', ref: [12.87, 47.05], village: [12.8408, 47.0385] },
    ],
    OFFICIAL: null, // no Lumiplan map in Austria: OpenStreetMap alone
    MELT_POINT: [12.865, 47.058],
  },
  runsApp: {
    unit: 'sector', center: [12.865, 47.058], zoom: 12.8,
    official: { open: 'https://skisport.com/grossglockner/de/live-info/lifte-pisten', url: 'https://skisport.com/grossglockner/de', host: 'skisport.com', of: { fr: 'de Heiligenblut – Grossglockner', en: 'Heiligenblut – Grossglockner' } },
    short: {heiligenblut:'Schareck'},
    kicker: { fr: 'Heiligenblut – Grossglockner en chiffres', en: 'Heiligenblut – Grossglockner in numbers' },
    lead: { fr: 'Longueur, dénivelé, pente, soleil, neige : chaque piste de Heiligenblut – Grossglockner, calculée à partir du relief laser ALS du BEV et de la carte OpenStreetMap. Touchez une piste sur la carte pour ouvrir sa fiche.',
      en: 'Length, drop, slope, sun, snow: every run of Heiligenblut – Grossglockner, computed from the BEV’s ALS laser terrain and the OpenStreetMap map. Tap a run on the map to open its card.' },
    unitsNote: { fr: 'Schareck – Rossbach', en: 'Schareck – Rossbach' },
    weather: { fr: 'Neige & météo à Heiligenblut – Grossglockner', en: 'Snow & weather at Heiligenblut – Grossglockner' },
    calib: { fr: 'calée sur Les Sybelles (même méthode)', en: 'calibrated on Les Sybelles (same method)' },
  },
};

const st = (src, id, name, elev, lat, lon, kind, at, of, short) => ({ src, id, name, short: short || name, elev, lat, lon, kind, at, of });
// nivo: GeoSphere Sonnblick (3109 m, 7.1 km from the box centre); auto: GeoSphere Döllach (1071 m, 10.1 km from the village)
const NIVO = st('geosphere', '213', 'Sonnblick', 3109, 47.0542, 12.9575, 'nivo', { fr: 'à Sonnblick', en: 'at Sonnblick' }, { fr: 'de Sonnblick', en: 'of Sonnblick' });
const AUTO = st('geosphere', '137', 'Döllach', 1071, 46.9581, 12.9025, 'auto', { fr: 'à Döllach', en: 'at Döllach' }, { fr: 'de Döllach', en: 'of Döllach' });

export const RESORTS = {
  'heiligenblut': {
    id: 'heiligenblut', name: 'Heiligenblut – Grossglockner', app: 'Heiligenblut – Grossglockner Météo',
    at: { fr: 'à Heiligenblut – Grossglockner', en: 'at Heiligenblut – Grossglockner' }, of: { fr: 'de Heiligenblut – Grossglockner', en: 'of Heiligenblut – Grossglockner' },
    region: { fr: 'Carinthie, Autriche', en: 'Carinthia, Austria' },
    nivo: NIVO, auto: AUTO, stations: [NIVO, AUTO],
    lat: 47.0385, lon: 12.8408, elev: 1237,
    base: { z: 1237, name: 'Heiligenblut' },
    top: { z: 2921, at: [47.0624, 12.9093], name: 'Gosinkopf' },
    low: { z: 1237, name: 'Heiligenblut' },
    levels: [
      { z: 1237, fr: 'Heiligenblut', en: 'Heiligenblut' },
      { z: 2553, fr: 'Schareck', en: 'Schareck' },
      { z: 2921, fr: 'Gosinkopf', en: 'Gosinkopf' },
    ],
    map: { center: [12.865, 47.058], zoom: 12.7 },
    resortPage: { fr: 'https://skisport.com/grossglockner/de', en: 'https://skisport.com/grossglockner/de' },
    // EAWS avalanche bulletin (Lawinenwarndienst Kärnten), micro-region AT-02-01-02-01 "Goldberggruppe Süd" at the village
    ava: { fr: 'région Goldberggruppe Süd', en: 'Goldberggruppe Süd region', region: 'AT-02-01-02-01', provider: 'eaws', service: 'Lawinenwarndienst Kärnten', url: 'https://lawinenwarndienst.ktn.gv.at/' },
    avaMassif: null,
    dataDir: '',
  },
};

export const COMMON = {
  nivo: NIVO, auto: AUTO,
  stations: [NIVO, AUTO],
  // snow-depth stations for the snowpack calibration
  snowStations: [
    { src: 'geosphere', id: '213', name: 'Sonnblick', elev: 3109, lat: 47.0542, lon: 12.9575 },
    { src: 'geosphere', id: '43', name: 'Kals', elev: 1352, lat: 47.0048, lon: 12.6465 },
    { src: 'geosphere', id: '137', name: 'Döllach', elev: 1071, lat: 46.9581, lon: 12.9025 },
  ],
  bounds: [[12.699, 46.951], [13.03, 47.164]],
  places: [
    { name: 'Heiligenblut', lat: 47.0385, lon: 12.8408, z: 1237, kind: 'village' },
    { name: 'Schareck', lat: 47.0655, lon: 12.8575, z: 2553, kind: 'hamlet' },
    { name: 'Gosinkopf', lat: 47.0624, lon: 12.9093, z: 2921, kind: 'peak' },
  ],
};

export const MF = null;
export const cams = () => [];
