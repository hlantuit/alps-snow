// Hochoetz – Kühtai (Tyrol, Austria): written by .work/at/austria20.mjs (2026-12-10) from a hand-written spec
// (rough box, sectors, villages, operator, neighbours) and open lookups: box and lift tops from OpenStreetMap, village
// positions from OSM place nodes, elevations BEV ALS DTM, GeoSphere Austria stations (recent temperature and snow depth
// checked), EAWS micro-region of the avalanche bulletin at the village.
export const DOMAIN = { id: 'hochoetz-kuehtai', name: 'Hochoetz – Kühtai', country: 'AT', region: { fr: 'Tyrol, Autriche', en: 'Tyrol, Austria' },
  at: { fr: 'à Hochoetz – Kühtai', en: 'at Hochoetz – Kühtai' }, of: { fr: 'de Hochoetz – Kühtai', en: 'of Hochoetz – Kühtai' }, mapLabel: 'Relief de Hochoetz – Kühtai',
  credits: { fr: 'Stations <a href="https://data.hub.geosphere.at/" target="_blank" rel="noopener">GeoSphere Austria</a>, données ouvertes · <a href="https://data.tirol.gv.at/" target="_blank" rel="noopener">Datenquelle: Land Tirol - data.tirol.gv.at</a> (CC BY 4.0)',
    en: '<a href="https://data.hub.geosphere.at/" target="_blank" rel="noopener">GeoSphere Austria</a> stations, open data · <a href="https://data.tirol.gv.at/" target="_blank" rel="noopener">Datenquelle: Land Tirol - data.tirol.gv.at</a> (CC BY 4.0)' },
  // box of the OpenStreetMap runs and lifts (0.5-99.5 % of their vertices, +800 m)
  bbox: { s: 47.171, w: 10.889, n: 47.238, e: 11.063 },
  snowAoi: [10.889, 47.171, 11.063, 47.238],
  // no resort report: Austria has no open resort snow-report feed
  runs: {
    KEEP: {},
    // neighbouring ski areas whose OSM outline lies inside the box
    OTHER_AREAS: /sölden|hochzeiger|längenfeld|axamer|lizum/i,
    EXCLUDE_NAMES: /(?!)/, // keep unnamed OSM runs: shown as links
    SECTOR_OF: {},
    RESORTS: [
      { id: 'hochoetz', name: 'Hochoetz', ref: [10.9, 47.19], village: [10.8966, 47.2033] },
      { id: 'kuehtai', name: 'Kühtai', ref: [11.02, 47.21], village: [11.0234, 47.2136] },
    ],
    OFFICIAL: null, // no Lumiplan map in Austria: OpenStreetMap alone
    MELT_POINT: [10.976, 47.204],
  },
  runsApp: {
    unit: 'sector', center: [10.976, 47.204], zoom: 11.8,
    official: { url: 'https://www.kuehtai.info/', host: 'kuehtai.info', of: { fr: 'de Hochoetz – Kühtai', en: 'Hochoetz – Kühtai' } },
    short: {hochoetz:'Hochoetz',kuehtai:'Kühtai'},
    kicker: { fr: 'Hochoetz – Kühtai en chiffres', en: 'Hochoetz – Kühtai in numbers' },
    lead: { fr: 'Longueur, dénivelé, pente, soleil, neige : chaque piste de Hochoetz – Kühtai, calculée à partir du relief laser ALS du BEV et de la carte OpenStreetMap. Touchez une piste sur la carte pour ouvrir sa fiche.',
      en: 'Length, drop, slope, sun, snow: every run of Hochoetz – Kühtai, computed from the BEV’s ALS laser terrain and the OpenStreetMap map. Tap a run on the map to open its card.' },
    unitsNote: { fr: 'Hochoetz et Kühtai', en: 'Hochoetz and Kühtai' },
    weather: { fr: 'Neige & météo à Hochoetz – Kühtai', en: 'Snow & weather at Hochoetz – Kühtai' },
    calib: { fr: 'calée sur Les Sybelles (même méthode)', en: 'calibrated on Les Sybelles (same method)' },
  },
};

const st = (src, id, name, elev, lat, lon, kind, at, of, short) => ({ src, id, name, short: short || name, elev, lat, lon, kind, at, of });
// nivo: GeoSphere Umhausen (1035 m, 8.1 km from the box centre); auto: GeoSphere Haiming (659 m, 6.3 km from the village)
const NIVO = st('geosphere', '136', 'Umhausen', 1035, 47.1392, 10.9289, 'nivo', { fr: 'à Umhausen', en: 'at Umhausen' }, { fr: 'd’Umhausen', en: 'of Umhausen' });
const AUTO = st('geosphere', '126', 'Haiming', 659, 47.2597, 10.8894, 'auto', { fr: 'à Haiming', en: 'at Haiming' }, { fr: 'de Haiming', en: 'of Haiming' });

export const RESORTS = {
  'hochoetz-kuehtai': {
    id: 'hochoetz-kuehtai', name: 'Hochoetz – Kühtai', app: 'Hochoetz – Kühtai Météo',
    at: { fr: 'à Hochoetz – Kühtai', en: 'at Hochoetz – Kühtai' }, of: { fr: 'de Hochoetz – Kühtai', en: 'of Hochoetz – Kühtai' },
    region: { fr: 'Tyrol, Autriche', en: 'Tyrol, Austria' },
    nivo: NIVO, auto: AUTO, stations: [NIVO, AUTO],
    lat: 47.2033, lon: 10.8966, elev: 775,
    base: { z: 775, name: 'Oetz' },
    top: { z: 2507, at: [47.2302, 11.0276], name: 'Hochalter' },
    low: { z: 775, name: 'Oetz' },
    levels: [
      { z: 775, fr: 'Oetz', en: 'Oetz' },
      { z: 2007, fr: 'Ochsengarten', en: 'Ochsengarten' },
      { z: 2507, fr: 'Hochalter', en: 'Hochalter' },
    ],
    map: { center: [10.976, 47.204], zoom: 11.7 },
    resortPage: { fr: 'https://www.kuehtai.info/', en: 'https://www.kuehtai.info/' },
    // EAWS avalanche bulletin (Lawinenwarndienst Tirol), micro-region AT-07-14-02 "Kühtai - Geigenkamm" at the village
    ava: { fr: 'région Kühtai - Geigenkamm', en: 'Kühtai - Geigenkamm region', region: 'AT-07-14-02', provider: 'eaws', service: 'Lawinenwarndienst Tirol', url: 'https://lawinen.report/' },
    avaMassif: null,
    dataDir: '',
  },
};

export const COMMON = {
  nivo: NIVO, auto: AUTO,
  stations: [NIVO, AUTO],
  // snow-depth stations for the snowpack calibration
  snowStations: [
    { src: 'geosphere', id: '136', name: 'Umhausen', elev: 1035, lat: 47.1392, lon: 10.9289 },
    { src: 'geosphere', id: '14631', name: 'Umhausen', elev: 1035, lat: 47.1392, lon: 10.9289 },
    { src: 'tirol', id: 'gossenkoelle', name: 'Gossenkölle', elev: 2427, lat: 47.22788, lon: 11.00988 },
    { src: 'tirol', id: 'hintere_fundusalm', name: 'Hintere Fundusalm', elev: 1960, lat: 47.11516, lon: 10.8905 },
    { src: 'tirol', id: 'burgbach', name: 'Burgbach Mauchele', elev: 2097, lat: 47.1, lon: 10.795 },
  ],
  bounds: [[10.769, 47.091], [11.183, 47.318]],
  places: [
    { name: 'Oetz', lat: 47.2033, lon: 10.8966, z: 775, kind: 'village' },
    { name: 'Kühtai', lat: 47.2136, lon: 11.0234, z: 2017, kind: 'village' },
    { name: 'Ochsengarten', lat: 47.2128, lon: 10.9319, z: 2007, kind: 'hamlet' },
    { name: 'Hochalter', lat: 47.2302, lon: 11.0276, z: 2507, kind: 'peak' },
  ],
};

export const MF = null;
export const cams = () => [];
