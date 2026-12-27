// Zillertal Arena (Tyrol, Austria): written by .work/at/austria20.mjs (2026-12-09) from a hand-written spec
// (rough box, sectors, villages, operator, neighbours) and open lookups: box and lift tops from OpenStreetMap, village
// positions from OSM place nodes, elevations BEV ALS DTM, GeoSphere Austria stations (recent temperature and snow depth
// checked), EAWS micro-region of the avalanche bulletin at the village.
export const DOMAIN = { id: 'zillertal-arena', name: 'Zillertal Arena', country: 'AT', region: { fr: 'Tyrol, Autriche', en: 'Tyrol, Austria' },
  at: { fr: 'à Zillertal Arena', en: 'at Zillertal Arena' }, of: { fr: 'de Zillertal Arena', en: 'of Zillertal Arena' }, mapLabel: 'Relief de Zillertal Arena',
  credits: { fr: 'Stations <a href="https://data.hub.geosphere.at/" target="_blank" rel="noopener">GeoSphere Austria</a>, données ouvertes · <a href="https://data.tirol.gv.at/" target="_blank" rel="noopener">Datenquelle: Land Tirol - data.tirol.gv.at</a> (CC BY 4.0)',
    en: '<a href="https://data.hub.geosphere.at/" target="_blank" rel="noopener">GeoSphere Austria</a> stations, open data · <a href="https://data.tirol.gv.at/" target="_blank" rel="noopener">Datenquelle: Land Tirol - data.tirol.gv.at</a> (CC BY 4.0)' },
  // box of the OpenStreetMap runs and lifts (0.5-99.5 % of their vertices, +800 m), widened to every built run (+0.005°)
  bbox: { s: 47.191, w: 11.86, n: 47.306, e: 12.166 },
  snowAoi: [11.86, 47.191, 12.166, 47.306],
  // no resort report: Austria has no open resort snow-report feed
  runs: {
    CHAIN: ["19|red"],
    KEEP: {},
    // neighbouring ski areas whose OSM outline lies inside the box
    OTHER_AREAS: /hochzillertal|kaltenbach|hochfügen|wildkogel|mayrhofen|gerlosstein|hainzenberg/i,
    EXCLUDE_NAMES: /(?!)/, // keep unnamed OSM runs: shown as links
    SECTOR_OF: {},
    RESORTS: [
      { id: 'zell', name: 'Zell am Ziller', ref: [11.92, 47.22], village: [11.882, 47.2336] },
      { id: 'gerlos', name: 'Gerlos', ref: [12.03, 47.21], village: [12.0346, 47.2256] },
      { id: 'koenigsleiten', name: 'Königsleiten', ref: [12.1, 47.21], village: [12.1205, 47.2493] },
      { id: 'hochkrimml', name: 'Hochkrimml', ref: [12.15, 47.22], village: [12.1576, 47.233] },
    ],
    OFFICIAL: null, // no Lumiplan map in Austria: OpenStreetMap alone
    MELT_POINT: [12.013, 47.241],
  },
  runsApp: {
    unit: 'sector', center: [12.013, 47.241], zoom: 11,
    official: { open: 'https://www.zillertalarena.com/winter/skigebiet/lifte-pisten/', url: 'https://www.zillertalarena.com/', host: 'zillertalarena.com', of: { fr: 'de Zillertal Arena', en: 'Zillertal Arena' } },
    short: {zell:'Zell am Ziller',gerlos:'Gerlos',koenigsleiten:'Königsleiten',hochkrimml:'Hochkrimml'},
    kicker: { fr: 'Zillertal Arena en chiffres', en: 'Zillertal Arena in numbers' },
    lead: { fr: 'Longueur, dénivelé, pente, soleil, neige : chaque piste de Zillertal Arena, calculée à partir du relief laser ALS du BEV et de la carte OpenStreetMap. Touchez une piste sur la carte pour ouvrir sa fiche.',
      en: 'Length, drop, slope, sun, snow: every run of Zillertal Arena, computed from the BEV’s ALS laser terrain and the OpenStreetMap map. Tap a run on the map to open its card.' },
    unitsNote: { fr: 'Zell am Ziller, Gerlos, Königsleiten et Hochkrimml', en: 'Zell am Ziller, Gerlos, Königsleiten and Hochkrimml' },
    weather: { fr: 'Neige & météo à Zillertal Arena', en: 'Snow & weather at Zillertal Arena' },
    calib: { fr: 'calée sur Les Sybelles (même méthode)', en: 'calibrated on Les Sybelles (same method)' },
  },
};

const st = (src, id, name, elev, lat, lon, kind, at, of, short) => ({ src, id, name, short: short || name, elev, lat, lon, kind, at, of });
// nivo: GeoSphere Krimml (1009 m, 12.8 km from the box centre); auto: GeoSphere Mayrhofen (640 m, 8.2 km from the village)
const NIVO = st('geosphere', '47', 'Krimml', 1009, 47.2291, 12.182, 'nivo', { fr: 'à Krimml', en: 'at Krimml' }, { fr: 'de Krimml', en: 'of Krimml' });
const AUTO = st('geosphere', '61', 'Mayrhofen', 640, 47.1625, 11.8514, 'auto', { fr: 'à Mayrhofen', en: 'at Mayrhofen' }, { fr: 'de Mayrhofen', en: 'of Mayrhofen' });

export const RESORTS = {
  'zillertal-arena': {
    id: 'zillertal-arena', name: 'Zillertal Arena', app: 'Zillertal Arena Météo',
    at: { fr: 'à Zillertal Arena', en: 'at Zillertal Arena' }, of: { fr: 'de Zillertal Arena', en: 'of Zillertal Arena' },
    region: { fr: 'Tyrol, Autriche', en: 'Tyrol, Austria' },
    nivo: NIVO, auto: AUTO, stations: [NIVO, AUTO],
    lat: 47.2336, lon: 11.882, elev: 576,
    base: { z: 576, name: 'Zell am Ziller' },
    top: { z: 2500, at: [47.2537, 11.9772], name: 'Kapauns' },
    low: { z: 576, name: 'Zell am Ziller' },
    levels: [
      { z: 576, fr: 'Zell am Ziller', en: 'Zell am Ziller' },
      { z: 1761, fr: 'Larchkopf', en: 'Larchkopf' },
      { z: 2279, fr: 'Teufeltal', en: 'Teufeltal' },
      { z: 2500, fr: 'Kapauns', en: 'Kapauns' },
    ],
    map: { center: [12.013, 47.241], zoom: 10.9 },
    resortPage: { fr: 'https://www.zillertalarena.com/', en: 'https://www.zillertalarena.com/' },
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
    { src: 'geosphere', id: '47', name: 'Krimml', elev: 1009, lat: 47.2291, lon: 12.182 },
    { src: 'geosphere', id: '15105', name: 'Krimml', elev: 1009, lat: 47.2291, lon: 12.182 },
    { src: 'geosphere', id: '12015', name: 'Alpbach', elev: 929, lat: 47.3967, lon: 11.9394 },
    { src: 'geosphere', id: '61', name: 'Mayrhofen', elev: 640, lat: 47.1625, lon: 11.8514 },
    { src: 'geosphere', id: '15003', name: 'Mayrhofen', elev: 640, lat: 47.1625, lon: 11.8514 },
    { src: 'tirol', id: 'brandberg_kolmhaus', name: 'Brandberg Kolmhaus', elev: 1845, lat: 47.17419, lon: 11.93664 },
    { src: 'tirol', id: 'wildekrimml', name: 'Wilde Krimml', elev: 2124, lat: 47.26323, lon: 11.99519 },
    { src: 'tirol', id: 'sonntagskoepfl', name: 'Sonntagsköpfl', elev: 2060, lat: 47.27501, lon: 11.75209 },
    { src: 'tirol', id: 'laemmerbichlalm', name: 'Lämmerbichlalm', elev: 2020, lat: 47.18127, lon: 11.75172 },
    { src: 'tirol', id: 'loassattel', name: 'Loassattel', elev: 1674, lat: 47.29946, lon: 11.76538 },
  ],
  bounds: [[11.74, 47.111], [12.286, 47.386]],
  places: [
    { name: 'Zell am Ziller', lat: 47.2336, lon: 11.882, z: 576, kind: 'village' },
    { name: 'Gerlos', lat: 47.2256, lon: 12.0346, z: 1245, kind: 'village' },
    { name: 'Königsleiten', lat: 47.2493, lon: 12.1205, z: 1581, kind: 'village' },
    { name: 'Hochkrimml', lat: 47.233, lon: 12.1576, z: 1643, kind: 'village' },
    { name: 'Larchkopf', lat: 47.2002, lon: 11.9234, z: 1761, kind: 'hamlet' },
    { name: 'Teufeltal', lat: 47.2507, lon: 12.0048, z: 2279, kind: 'hamlet' },
    { name: 'Kapauns', lat: 47.2537, lon: 11.9772, z: 2500, kind: 'peak' },
  ],
};

export const MF = null;
export const cams = () => [];
