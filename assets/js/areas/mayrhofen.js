// Mayrhofen (Tyrol, Austria): written by .work/at/austria20.mjs (2026-12-09) from a hand-written spec
// (rough box, sectors, villages, operator, neighbours) and open lookups: box and lift tops from OpenStreetMap, village
// positions from OSM place nodes, elevations BEV ALS DTM, GeoSphere Austria stations (recent temperature and snow depth
// checked), EAWS micro-region of the avalanche bulletin at the village.
export const DOMAIN = { id: 'mayrhofen', name: 'Mayrhofen', country: 'AT', region: { fr: 'Tyrol, Autriche', en: 'Tyrol, Austria' },
  at: { fr: 'à Mayrhofen', en: 'at Mayrhofen' }, of: { fr: 'de Mayrhofen', en: 'of Mayrhofen' }, mapLabel: 'Relief de Mayrhofen',
  credits: { fr: 'Stations <a href="https://data.hub.geosphere.at/" target="_blank" rel="noopener">GeoSphere Austria</a>, données ouvertes · <a href="https://data.tirol.gv.at/" target="_blank" rel="noopener">Datenquelle: Land Tirol - data.tirol.gv.at</a> (CC BY 4.0)',
    en: '<a href="https://data.hub.geosphere.at/" target="_blank" rel="noopener">GeoSphere Austria</a> stations, open data · <a href="https://data.tirol.gv.at/" target="_blank" rel="noopener">Datenquelle: Land Tirol - data.tirol.gv.at</a> (CC BY 4.0)' },
  // box of the OpenStreetMap runs and lifts (0.5-99.5 % of their vertices, +800 m), widened to every built run (+0.005°)
  bbox: { s: 47.126, w: 11.694, n: 47.223, e: 11.928 },
  snowAoi: [11.694, 47.126, 11.928, 47.223],
  // no resort report: Austria has no open resort snow-report feed
  runs: {
    KEEP: {},
    // neighbouring ski areas whose OSM outline lies inside the box
    OTHER_AREAS: /hintertux|gletscher|hochzillertal/i,
    EXCLUDE_NAMES: /(?!)/, // keep unnamed OSM runs: shown as links
    SECTOR_OF: {},
    RESORTS: [
      { id: 'penken', name: 'Penken – Rastkogel – Eggalm', ref: [11.82, 47.16], village: [11.8642, 47.1671] },
      { id: 'ahorn', name: 'Ahorn', ref: [11.88, 47.14], village: [11.8642, 47.1671] },
    ],
    OFFICIAL: null, // no Lumiplan map in Austria: OpenStreetMap alone
    MELT_POINT: [11.807, 47.168],
  },
  runsApp: {
    unit: 'sector', center: [11.807, 47.168], zoom: 11.4,
    official: { url: 'https://www.mayrhofner-bergbahnen.com/', host: 'mayrhofner-bergbahnen.com', of: { fr: 'de Mayrhofen', en: 'Mayrhofen' } },
    short: {penken:'Penken',ahorn:'Ahorn'},
    kicker: { fr: 'Mayrhofen en chiffres', en: 'Mayrhofen in numbers' },
    lead: { fr: 'Longueur, dénivelé, pente, soleil, neige : chaque piste de Mayrhofen, calculée à partir du relief laser ALS du BEV et de la carte OpenStreetMap. Touchez une piste sur la carte pour ouvrir sa fiche.',
      en: 'Length, drop, slope, sun, snow: every run of Mayrhofen, computed from the BEV’s ALS laser terrain and the OpenStreetMap map. Tap a run on the map to open its card.' },
    unitsNote: { fr: 'Penken – Rastkogel – Eggalm et Ahorn', en: 'Penken – Rastkogel – Eggalm and Ahorn' },
    weather: { fr: 'Neige & météo à Mayrhofen', en: 'Snow & weather at Mayrhofen' },
    calib: { fr: 'calée sur Les Sybelles (même méthode)', en: 'calibrated on Les Sybelles (same method)' },
  },
};

const st = (src, id, name, elev, lat, lon, kind, at, of, short) => ({ src, id, name, short: short || name, elev, lat, lon, kind, at, of });
// nivo: GeoSphere Hintertux (1505 m, 12.1 km from the box centre); auto: GeoSphere Mayrhofen (640 m, 1.1 km from the village)
const NIVO = st('geosphere', '14912', 'Hintertux', 1505, 47.1069, 11.675, 'nivo', { fr: 'à Hintertux', en: 'at Hintertux' }, { fr: 'de Hintertux', en: 'of Hintertux' });
const AUTO = st('geosphere', '61', 'Mayrhofen', 640, 47.1625, 11.8514, 'auto', { fr: 'à Mayrhofen', en: 'at Mayrhofen' }, { fr: 'de Mayrhofen', en: 'of Mayrhofen' });

export const RESORTS = {
  'mayrhofen': {
    id: 'mayrhofen', name: 'Mayrhofen', app: 'Mayrhofen Météo',
    at: { fr: 'à Mayrhofen', en: 'at Mayrhofen' }, of: { fr: 'de Mayrhofen', en: 'of Mayrhofen' },
    region: { fr: 'Tyrol, Autriche', en: 'Tyrol, Austria' },
    nivo: NIVO, auto: AUTO, stations: [NIVO, AUTO],
    lat: 47.1671, lon: 11.8642, elev: 637,
    base: { z: 637, name: 'Mayrhofen' },
    top: { z: 2468, at: [47.1937, 11.7639], name: 'Krukarkogel' },
    low: { z: 637, name: 'Mayrhofen' },
    levels: [
      { z: 637, fr: 'Mayrhofen', en: 'Mayrhofen' },
      { z: 1787, fr: 'Penkenkuli', en: 'Penkenkuli' },
      { z: 2003, fr: 'Lattenalm', en: 'Lattenalm' },
      { z: 2468, fr: 'Krukarkogel', en: 'Krukarkogel' },
    ],
    map: { center: [11.807, 47.168], zoom: 11.3 },
    resortPage: { fr: 'https://www.mayrhofner-bergbahnen.com/', en: 'https://www.mayrhofner-bergbahnen.com/' },
    // EAWS avalanche bulletin (Lawinenwarndienst Tirol), micro-region AT-07-23-01 "Zillertaler Alpen Nordost" at the village
    ava: { fr: 'région Zillertaler Alpen Nordost', en: 'Zillertaler Alpen Nordost region', region: 'AT-07-23-01', provider: 'eaws', service: 'Lawinenwarndienst Tirol', url: 'https://lawinen.report/' },
    avaMassif: null,
    dataDir: '',
  },
};

export const COMMON = {
  nivo: NIVO, auto: AUTO,
  stations: [NIVO, AUTO],
  // snow-depth stations for the snowpack calibration
  snowStations: [
    { src: 'geosphere', id: '14912', name: 'Hintertux', elev: 1505, lat: 47.1069, lon: 11.675 },
    { src: 'geosphere', id: '14825', name: 'Schmirn', elev: 1464, lat: 47.0872, lon: 11.5803 },
    { src: 'geosphere', id: '61', name: 'Mayrhofen', elev: 640, lat: 47.1625, lon: 11.8514 },
    { src: 'geosphere', id: '15003', name: 'Mayrhofen', elev: 640, lat: 47.1625, lon: 11.8514 },
    { src: 'tirol', id: 'brandberg_kolmhaus', name: 'Brandberg Kolmhaus', elev: 1845, lat: 47.17419, lon: 11.93664 },
    { src: 'tirol', id: 'laemmerbichlalm', name: 'Lämmerbichlalm', elev: 2020, lat: 47.18127, lon: 11.75172 },
    { src: 'tirol', id: 'wildekrimml', name: 'Wilde Krimml', elev: 2124, lat: 47.26323, lon: 11.99519 },
    { src: 'tirol', id: 'sonntagskoepfl', name: 'Sonntagsköpfl', elev: 2060, lat: 47.27501, lon: 11.75209 },
  ],
  bounds: [[11.574, 47.046], [12.048, 47.303]],
  places: [
    { name: 'Mayrhofen', lat: 47.1671, lon: 11.8642, z: 637, kind: 'village' },
    { name: 'Penkenkuli', lat: 47.175, lon: 11.8277, z: 1787, kind: 'hamlet' },
    { name: 'Lattenalm', lat: 47.1633, lon: 11.7102, z: 2003, kind: 'hamlet' },
    { name: 'Krukarkogel', lat: 47.1937, lon: 11.7639, z: 2468, kind: 'peak' },
  ],
};

export const MF = null;
export const cams = () => [];
