// Kreischberg (Styria, Austria): written by .work/at/austria20.mjs (2026-12-10) from a hand-written spec
// (rough box, sectors, villages, operator, neighbours) and open lookups: box and lift tops from OpenStreetMap, village
// positions from OSM place nodes, elevations BEV ALS DTM, GeoSphere Austria stations (recent temperature and snow depth
// checked), EAWS micro-region of the avalanche bulletin at the village.
export const DOMAIN = { id: 'kreischberg', name: 'Kreischberg', country: 'AT', region: { fr: 'Styrie, Autriche', en: 'Styria, Austria' },
  at: { fr: 'à Kreischberg', en: 'at Kreischberg' }, of: { fr: 'de Kreischberg', en: 'of Kreischberg' }, mapLabel: 'Relief de Kreischberg',
  credits: { fr: 'Stations <a href="https://data.hub.geosphere.at/" target="_blank" rel="noopener">GeoSphere Austria</a>, données ouvertes',
    en: '<a href="https://data.hub.geosphere.at/" target="_blank" rel="noopener">GeoSphere Austria</a> stations, open data' },
  // box of the OpenStreetMap runs and lifts (0.5-99.5 % of their vertices, +800 m)
  bbox: { s: 47.048, w: 14.017, n: 47.107, e: 14.093 },
  snowAoi: [14.017, 47.048, 14.093, 47.107],
  // no resort report: Austria has no open resort snow-report feed
  runs: {
    KEEP: {},
    // neighbouring ski areas whose OSM outline lies inside the box
    OTHER_AREAS: /lachtal|grebenzen|frauenalpe|stolzalpe/i,
    EXCLUDE_NAMES: /(?!)/, // keep unnamed OSM runs
    UNNAMED_AS_RUNS: true, // OSM names less than half of the km here: the unnamed coloured ways are runs
    SECTOR_OF: {},
    RESORTS: [
      { id: 'kreischberg', name: 'Kreischberg', ref: [14.08, 47.08], village: [14.08, 47.08] },
    ],
    OFFICIAL: null, // no Lumiplan map in Austria: OpenStreetMap alone
    MELT_POINT: [14.055, 47.078],
  },
  runsApp: {
    unit: 'sector', center: [14.055, 47.078], zoom: 12.8,
    official: { open: 'https://www.kreischberg.at/pisten/pistenplan/', url: 'https://www.kreischberg.at/', host: 'kreischberg.at', of: { fr: 'de Kreischberg', en: 'Kreischberg' } },
    short: {kreischberg:'Kreischberg'},
    kicker: { fr: 'Kreischberg en chiffres', en: 'Kreischberg in numbers' },
    lead: { fr: 'Longueur, dénivelé, pente, soleil, neige : chaque piste de Kreischberg, calculée à partir du relief laser ALS du BEV et de la carte OpenStreetMap. Touchez une piste sur la carte pour ouvrir sa fiche.',
      en: 'Length, drop, slope, sun, snow: every run of Kreischberg, computed from the BEV’s ALS laser terrain and the OpenStreetMap map. Tap a run on the map to open its card.' },
    unitsNote: { fr: 'Kreischberg', en: 'Kreischberg' },
    weather: { fr: 'Neige & météo à Kreischberg', en: 'Snow & weather at Kreischberg' },
    calib: { fr: 'calée sur Les Sybelles (même méthode)', en: 'calibrated on Les Sybelles (same method)' },
  },
};

const st = (src, id, name, elev, lat, lon, kind, at, of, short) => ({ src, id, name, short: short || name, elev, lat, lon, kind, at, of });
// nivo: GeoSphere Stolzalpe (1291 m, 11.3 km from the box centre); auto: GeoSphere Stolzalpe (1291 m, 9.5 km from the village)
const NIVO = st('geosphere', '97', 'Stolzalpe', 1291, 47.123, 14.1882, 'nivo', { fr: 'à Stolzalpe', en: 'at Stolzalpe' }, { fr: 'de Stolzalpe', en: 'of Stolzalpe' });
const AUTO = st('geosphere', '97', 'Stolzalpe', 1291, 47.123, 14.1882, 'auto', { fr: 'à Stolzalpe', en: 'at Stolzalpe' }, { fr: 'de Stolzalpe', en: 'of Stolzalpe' });

export const RESORTS = {
  'kreischberg': {
    id: 'kreischberg', name: 'Kreischberg', app: 'Kreischberg Météo',
    at: { fr: 'à Kreischberg', en: 'at Kreischberg' }, of: { fr: 'de Kreischberg', en: 'of Kreischberg' },
    region: { fr: 'Styrie, Autriche', en: 'Styria, Austria' },
    nivo: NIVO, auto: AUTO, stations: [AUTO],
    lat: 47.08, lon: 14.08, elev: 1200,
    base: { z: 1200, name: 'St. Georgen am Kreischberg' },
    top: { z: 2116, at: [47.0559, 14.0491], name: 'Rosenkranzhöhe' },
    low: { z: 1200, name: 'St. Georgen am Kreischberg' },
    levels: [
      { z: 1200, fr: 'St. Georgen am Kreischberg', en: 'St. Georgen am Kreischberg' },
      { z: 2116, fr: 'Rosenkranzhöhe', en: 'Rosenkranzhöhe' },
    ],
    map: { center: [14.055, 47.078], zoom: 12.7 },
    resortPage: { fr: 'https://www.kreischberg.at/', en: 'https://www.kreischberg.at/' },
    // EAWS avalanche bulletin (Lawinenwarndienst Steiermark), micro-region AT-06-18-03 "Westliche Gurktaler Alpen" at the village
    ava: { fr: 'région Westliche Gurktaler Alpen', en: 'Westliche Gurktaler Alpen region', region: 'AT-06-18-03', provider: 'eaws', service: 'Lawinenwarndienst Steiermark', url: 'https://www.lawine-steiermark.at/' },
    avaMassif: null,
    dataDir: '',
  },
};

export const COMMON = {
  nivo: NIVO, auto: AUTO,
  stations: [AUTO],
  // snow-depth stations for the snowpack calibration
  snowStations: [
    { src: 'geosphere', id: '97', name: 'Stolzalpe', elev: 1291, lat: 47.123, lon: 14.1882 },
    { src: 'geosphere', id: '15912', name: 'Stolzalpe', elev: 1291, lat: 47.123, lon: 14.1882 },
    { src: 'geosphere', id: '186', name: 'Flattnitz', elev: 1437, lat: 46.9408, lon: 14.0361 },
    { src: 'geosphere', id: '18402', name: 'Flattnitz', elev: 1437, lat: 46.9408, lon: 14.0361 },
  ],
  bounds: [[13.897, 46.968], [14.213, 47.187]],
  places: [
    { name: 'St. Georgen am Kreischberg', lat: 47.08, lon: 14.08, z: 1200, kind: 'village' },
    { name: 'Rosenkranzhöhe', lat: 47.0559, lon: 14.0491, z: 2116, kind: 'peak' },
  ],
};

export const MF = null;
export const cams = () => [];
