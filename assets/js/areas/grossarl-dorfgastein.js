// Großarltal – Dorfgastein (Salzburg, Austria): written by .work/at/austria20.mjs (2026-12-10) from a hand-written spec
// (rough box, sectors, villages, operator, neighbours) and open lookups: box and lift tops from OpenStreetMap, village
// positions from OSM place nodes, elevations BEV ALS DTM, GeoSphere Austria stations (recent temperature and snow depth
// checked), EAWS micro-region of the avalanche bulletin at the village.
export const DOMAIN = { id: 'grossarl-dorfgastein', name: 'Großarltal – Dorfgastein', country: 'AT', region: { fr: 'Salzbourg, Autriche', en: 'Salzburg, Austria' },
  at: { fr: 'à Großarltal – Dorfgastein', en: 'at Großarltal – Dorfgastein' }, of: { fr: 'de Großarltal – Dorfgastein', en: 'of Großarltal – Dorfgastein' }, mapLabel: 'Relief de Großarltal – Dorfgastein',
  credits: { fr: 'Stations <a href="https://data.hub.geosphere.at/" target="_blank" rel="noopener">GeoSphere Austria</a>, données ouvertes',
    en: '<a href="https://data.hub.geosphere.at/" target="_blank" rel="noopener">GeoSphere Austria</a> stations, open data' },
  // box of the OpenStreetMap runs and lifts (0.5-99.5 % of their vertices, +800 m)
  bbox: { s: 47.17, w: 13.08, n: 47.258, e: 13.209 },
  snowAoi: [13.08, 47.17, 13.209, 47.258],
  // no resort report: Austria has no open resort snow-report feed
  runs: {
    KEEP: {},
    // neighbouring ski areas whose OSM outline lies inside the box
    OTHER_AREAS: /schlossalm|stubnerkogel|graukogel|wagrain|alpendorf|snow space|kleinarl|shuttleberg/i,
    EXCLUDE_NAMES: /(?!)/, // keep unnamed OSM runs: shown as links
    SECTOR_OF: {},
    RESORTS: [
      { id: 'grossarl', name: 'Großarl', ref: [13.19, 47.23], village: [13.2014, 47.2374] },
      { id: 'dorfgastein', name: 'Dorfgastein', ref: [13.12, 47.24], village: [13.106, 47.2419] },
    ],
    OFFICIAL: null, // no Lumiplan map in Austria: OpenStreetMap alone
    MELT_POINT: [13.145, 47.214],
  },
  runsApp: {
    unit: 'sector', center: [13.145, 47.214], zoom: 12.3,
    official: { open: 'https://www.skiamade.com/en/live-infos/facilities-overview', url: 'https://www.grossarltal.info/', host: 'grossarltal.info', of: { fr: 'de Großarltal – Dorfgastein', en: 'Großarltal – Dorfgastein' } },
    short: {grossarl:'Großarl',dorfgastein:'Dorfgastein'},
    kicker: { fr: 'Großarltal – Dorfgastein en chiffres', en: 'Großarltal – Dorfgastein in numbers' },
    lead: { fr: 'Longueur, dénivelé, pente, soleil, neige : chaque piste de Großarltal – Dorfgastein, calculée à partir du relief laser ALS du BEV et de la carte OpenStreetMap. Touchez une piste sur la carte pour ouvrir sa fiche.',
      en: 'Length, drop, slope, sun, snow: every run of Großarltal – Dorfgastein, computed from the BEV’s ALS laser terrain and the OpenStreetMap map. Tap a run on the map to open its card.' },
    unitsNote: { fr: 'Großarl et Dorfgastein', en: 'Großarl and Dorfgastein' },
    weather: { fr: 'Neige & météo à Großarltal – Dorfgastein', en: 'Snow & weather at Großarltal – Dorfgastein' },
    calib: { fr: 'calée sur Les Sybelles (même méthode)', en: 'calibrated on Les Sybelles (same method)' },
  },
};

const st = (src, id, name, elev, lat, lon, kind, at, of, short) => ({ src, id, name, short: short || name, elev, lat, lon, kind, at, of });
// nivo: GeoSphere Großarltal (882 m, 4.9 km from the box centre); auto: GeoSphere Großarltal (882 m, 0.7 km from the village)
const NIVO = st('geosphere', '15509', 'Großarltal', 882, 47.2414, 13.1948, 'nivo', { fr: 'à Großarltal', en: 'at Großarltal' }, { fr: 'de Großarltal', en: 'of Großarltal' });
const AUTO = st('geosphere', '15509', 'Großarltal', 882, 47.2414, 13.1948, 'auto', { fr: 'à Großarltal', en: 'at Großarltal' }, { fr: 'de Großarltal', en: 'of Großarltal' });

export const RESORTS = {
  'grossarl-dorfgastein': {
    id: 'grossarl-dorfgastein', name: 'Großarltal – Dorfgastein', app: 'Großarltal – Dorfgastein Météo',
    at: { fr: 'à Großarltal – Dorfgastein', en: 'at Großarltal – Dorfgastein' }, of: { fr: 'de Großarltal – Dorfgastein', en: 'of Großarltal – Dorfgastein' },
    region: { fr: 'Salzbourg, Autriche', en: 'Salzburg, Austria' },
    nivo: NIVO, auto: AUTO, stations: [AUTO],
    lat: 47.2374, lon: 13.2014, elev: 894,
    base: { z: 894, name: 'Großarl' },
    top: { z: 2027, at: [47.2348, 13.1479], name: 'Fulseck' },
    low: { z: 894, name: 'Großarl' },
    levels: [
      { z: 894, fr: 'Großarl', en: 'Großarl' },
      { z: 1179, fr: 'Mühlwinkl', en: 'Mühlwinkl' },
      { z: 1554, fr: 'Brandlalm', en: 'Brandlalm' },
      { z: 2027, fr: 'Fulseck', en: 'Fulseck' },
    ],
    map: { center: [13.145, 47.214], zoom: 12.2 },
    resortPage: { fr: 'https://www.grossarltal.info/', en: 'https://www.grossarltal.info/' },
    // EAWS avalanche bulletin (Lawinenwarndienst Salzburg), micro-region AT-05-08 "Niedere Tauern Nord" at the village
    ava: { fr: 'région Niedere Tauern Nord', en: 'Niedere Tauern Nord region', region: 'AT-05-08', provider: 'eaws', service: 'Lawinenwarndienst Salzburg', url: 'https://lawine.salzburg.at/' },
    avaMassif: null,
    dataDir: '',
  },
};

export const COMMON = {
  nivo: NIVO, auto: AUTO,
  stations: [AUTO],
  // snow-depth stations for the snowpack calibration
  snowStations: [ // Großarltal has no snow depth: the Gastein valley's stations
    { src: 'geosphere', id: '15640', name: 'Kölnbreinsperre', elev: 1916, lat: 47.0831, lon: 13.3461 },
    { src: 'geosphere', id: '149', name: 'Mallnitz', elev: 1197, lat: 46.9919, lon: 13.1667 },
    { src: 'geosphere', id: '18111', name: 'Mallnitz', elev: 1197, lat: 46.9919, lon: 13.1667 },
    { src: 'geosphere', id: '213', name: 'Sonnblick', elev: 3109, lat: 47.0542, lon: 12.9575 },
  ],
  bounds: [[12.96, 47.09], [13.329, 47.338]],
  places: [
    { name: 'Großarl', lat: 47.2374, lon: 13.2014, z: 894, kind: 'village' },
    { name: 'Dorfgastein', lat: 47.2419, lon: 13.106, z: 831, kind: 'village' },
    { name: 'Mühlwinkl', lat: 47.2492, lon: 13.1266, z: 1179, kind: 'hamlet' },
    { name: 'Brandlalm', lat: 47.2389, lon: 13.127, z: 1554, kind: 'hamlet' },
    { name: 'Fulseck', lat: 47.2348, lon: 13.1479, z: 2027, kind: 'peak' },
  ],
};

export const MF = null;
export const cams = () => [];
