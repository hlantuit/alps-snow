// St. Johann in Tirol – Oberndorf (Tyrol, Austria): written by .work/at/austria20.mjs (2026-12-12) from a hand-written spec
// (rough box, sectors, villages, operator, neighbours) and open lookups: box and lift tops from OpenStreetMap, village
// positions from OSM place nodes, elevations BEV ALS DTM, GeoSphere Austria stations (recent temperature and snow depth
// checked), EAWS micro-region of the avalanche bulletin at the village.
export const DOMAIN = { id: 'st-johann-in-tirol', name: 'St. Johann in Tirol – Oberndorf', country: 'AT', region: { fr: 'Tyrol, Autriche', en: 'Tyrol, Austria' },
  at: { fr: 'à St. Johann in Tirol – Oberndorf', en: 'at St. Johann in Tirol – Oberndorf' }, of: { fr: 'de St. Johann in Tirol – Oberndorf', en: 'of St. Johann in Tirol – Oberndorf' }, mapLabel: 'Relief de St. Johann in Tirol – Oberndorf',
  credits: { fr: 'Stations <a href="https://data.hub.geosphere.at/" target="_blank" rel="noopener">GeoSphere Austria</a>, données ouvertes · <a href="https://data.tirol.gv.at/" target="_blank" rel="noopener">Datenquelle: Land Tirol - data.tirol.gv.at</a> (CC BY 4.0)',
    en: '<a href="https://data.hub.geosphere.at/" target="_blank" rel="noopener">GeoSphere Austria</a> stations, open data · <a href="https://data.tirol.gv.at/" target="_blank" rel="noopener">Datenquelle: Land Tirol - data.tirol.gv.at</a> (CC BY 4.0)' },
  // box of the OpenStreetMap runs and lifts (0.5-99.5 % of their vertices, +800 m)
  bbox: { s: 47.47, w: 12.375, n: 47.53, e: 12.458 },
  snowAoi: [12.375, 47.47, 12.458, 47.53],
  // no resort report: Austria has no open resort snow-report feed
  runs: {
    KEEP: {},
    // neighbouring ski areas whose OSM outline lies inside the box
    OTHER_AREAS: /kitzbühel|hahnenkamm|kirchberg|fieberbrunn|skicircus|going|ellmau|skiwelt|kitzski/i,
    EXCLUDE_NAMES: /(?!)/, // keep unnamed OSM runs: shown as links
    SECTOR_OF: {},
    RESORTS: [
      { id: 'st-johann', name: 'St. Johann', ref: [12.42, 47.51], village: [12.4287, 47.5224] },
      { id: 'oberndorf', name: 'Oberndorf', ref: [12.39, 47.5], village: [12.3832, 47.4999] },
    ],
    OFFICIAL: null, // no Lumiplan map in Austria: OpenStreetMap alone
    MELT_POINT: [12.417, 47.5],
  },
  runsApp: {
    unit: 'sector', center: [12.417, 47.5], zoom: 12.8,
    official: { open: 'https://www.bergbahnen-stjohann.at/en/lifts-pistes.html', url: 'https://www.bergbahnen-stjohann.at/', host: 'bergbahnen-stjohann.at', of: { fr: 'de St. Johann in Tirol – Oberndorf', en: 'St. Johann in Tirol – Oberndorf' } },
    short: {'st-johann':'St. Johann',oberndorf:'Oberndorf'},
    kicker: { fr: 'St. Johann in Tirol – Oberndorf en chiffres', en: 'St. Johann in Tirol – Oberndorf in numbers' },
    lead: { fr: 'Longueur, dénivelé, pente, soleil, neige : chaque piste de St. Johann in Tirol – Oberndorf, calculée à partir du relief laser ALS du BEV et de la carte OpenStreetMap. Touchez une piste sur la carte pour ouvrir sa fiche.',
      en: 'Length, drop, slope, sun, snow: every run of St. Johann in Tirol – Oberndorf, computed from the BEV’s ALS laser terrain and the OpenStreetMap map. Tap a run on the map to open its card.' },
    unitsNote: { fr: 'St. Johann et Oberndorf', en: 'St. Johann and Oberndorf' },
    weather: { fr: 'Neige & météo à St. Johann in Tirol – Oberndorf', en: 'Snow & weather at St. Johann in Tirol – Oberndorf' },
    calib: { fr: 'calée sur Les Sybelles (même méthode)', en: 'calibrated on Les Sybelles (same method)' },
  },
};

const st = (src, id, name, elev, lat, lon, kind, at, of, short) => ({ src, id, name, short: short || name, elev, lat, lon, kind, at, of });
// nivo: GeoSphere Hahnenkamm-Sonnenrast (1667 m, 11 km from the box centre); auto: GeoSphere Kirchdorf in Tirol (637 m, 5.5 km from the village)
const NIVO = st('geosphere', '12216', 'Hahnenkamm-Sonnenrast', 1667, 47.4092, 12.3594, 'nivo', { fr: 'à Hahnenkamm-Sonnenrast', en: 'at Hahnenkamm-Sonnenrast' }, { fr: 'de Hahnenkamm-Sonnenrast', en: 'of Hahnenkamm-Sonnenrast' });
const AUTO = st('geosphere', '9105', 'Kirchdorf in Tirol', 637, 47.5661, 12.4631, 'auto', { fr: 'à Kirchdorf in Tirol', en: 'at Kirchdorf in Tirol' }, { fr: 'de Kirchdorf in Tirol', en: 'of Kirchdorf in Tirol' });

export const RESORTS = {
  'st-johann-in-tirol': {
    id: 'st-johann-in-tirol', name: 'St. Johann in Tirol – Oberndorf', app: 'St. Johann in Tirol – Oberndorf Météo',
    at: { fr: 'à St. Johann in Tirol – Oberndorf', en: 'at St. Johann in Tirol – Oberndorf' }, of: { fr: 'de St. Johann in Tirol – Oberndorf', en: 'of St. Johann in Tirol – Oberndorf' },
    region: { fr: 'Tyrol, Autriche', en: 'Tyrol, Austria' },
    nivo: NIVO, auto: AUTO, stations: [NIVO, AUTO],
    lat: 47.5224, lon: 12.4287, elev: 658,
    base: { z: 658, name: 'St. Johann in Tirol' },
    top: { z: 1968, at: [47.4754, 12.4297], name: 'Brunelle' },
    low: { z: 658, name: 'St. Johann in Tirol' },
    levels: [
      { z: 658, fr: 'St. Johann in Tirol', en: 'St. Johann in Tirol' },
      { z: 1204, fr: 'Harschbichl', en: 'Harschbichl' },
      { z: 1465, fr: 'Penzing', en: 'Penzing' },
      { z: 1968, fr: 'Brunelle', en: 'Brunelle' },
    ],
    map: { center: [12.417, 47.5], zoom: 12.7 },
    resortPage: { fr: 'https://www.bergbahnen-stjohann.at/', en: 'https://www.bergbahnen-stjohann.at/' },
    // EAWS avalanche bulletin (Lawinenwarndienst Tirol), micro-region AT-07-18 "Kitzbüheler Alpen Wildseeloder" at the village
    ava: { fr: 'région Kitzbüheler Alpen Wildseeloder', en: 'Kitzbüheler Alpen Wildseeloder region', region: 'AT-07-18', provider: 'eaws', service: 'Lawinenwarndienst Tirol', url: 'https://lawinen.report/' },
    avaMassif: null,
    dataDir: '',
  },
};

export const COMMON = {
  nivo: NIVO, auto: AUTO,
  stations: [NIVO, AUTO],
  // snow-depth stations for the snowpack calibration
  snowStations: [
    { src: 'geosphere', id: '12216', name: 'Hahnenkamm-Sonnenrast', elev: 1667, lat: 47.4092, lon: 12.3594 },
    { src: 'geosphere', id: '118', name: 'Kitzbühel', elev: 772, lat: 47.4439, lon: 12.3892 },
    { src: 'geosphere', id: '12203', name: 'Kitzbühel', elev: 772, lat: 47.4439, lon: 12.3892 },
    { src: 'geosphere', id: '178', name: 'Hochfilzen', elev: 971, lat: 47.47, lon: 12.625 },
    { src: 'geosphere', id: '12351', name: 'Hochfilzen', elev: 971, lat: 47.47, lon: 12.625 },
    { src: 'tirol', id: 'kitzbuehler_horn', name: 'Kitzbüheler Horn', elev: 1710, lat: 47.46457, lon: 12.43678 },
    { src: 'tirol', id: 'fieberbrunn_reckmoos', name: 'Fieberbrunn-Reckmoos', elev: 1379, lat: 47.43824, lon: 12.56301 },
    { src: 'tirol', id: 'hochhoerndl', name: 'Hochhörndl', elev: 1769, lat: 47.4253, lon: 12.5589 },
  ],
  bounds: [[12.255, 47.39], [12.578, 47.61]],
  places: [
    { name: 'St. Johann in Tirol', lat: 47.5224, lon: 12.4287, z: 658, kind: 'village' },
    { name: 'Oberndorf in Tirol', lat: 47.4999, lon: 12.3832, z: 687, kind: 'village' },
    { name: 'Harschbichl', lat: 47.4953, lon: 12.4258, z: 1204, kind: 'hamlet' },
    { name: 'Penzing', lat: 47.4875, lon: 12.4214, z: 1465, kind: 'hamlet' },
    { name: 'Brunelle', lat: 47.4754, lon: 12.4297, z: 1968, kind: 'peak' },
  ],
};

export const MF = null;
export const cams = () => [];
