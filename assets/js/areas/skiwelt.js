// SkiWelt Wilder Kaiser – Brixental (Tyrol, Austria): written by .work/at/austria20.mjs (2026-12-09) from a hand-written spec
// (rough box, sectors, villages, operator, neighbours) and open lookups: box and lift tops from OpenStreetMap, village
// positions from OSM place nodes, elevations BEV ALS DTM, GeoSphere Austria stations (recent temperature and snow depth
// checked), EAWS micro-region of the avalanche bulletin at the village.
export const DOMAIN = { id: 'skiwelt', name: 'SkiWelt Wilder Kaiser – Brixental', country: 'AT', region: { fr: 'Tyrol, Autriche', en: 'Tyrol, Austria' },
  at: { fr: 'à SkiWelt Wilder Kaiser – Brixental', en: 'at SkiWelt Wilder Kaiser – Brixental' }, of: { fr: 'de SkiWelt Wilder Kaiser – Brixental', en: 'of SkiWelt Wilder Kaiser – Brixental' }, mapLabel: 'Relief de SkiWelt Wilder Kaiser – Brixental',
  credits: { fr: 'Stations <a href="https://data.hub.geosphere.at/" target="_blank" rel="noopener">GeoSphere Austria</a>, données ouvertes · <a href="https://data.tirol.gv.at/" target="_blank" rel="noopener">Datenquelle: Land Tirol - data.tirol.gv.at</a> (CC BY 4.0)',
    en: '<a href="https://data.hub.geosphere.at/" target="_blank" rel="noopener">GeoSphere Austria</a> stations, open data · <a href="https://data.tirol.gv.at/" target="_blank" rel="noopener">Datenquelle: Land Tirol - data.tirol.gv.at</a> (CC BY 4.0)' },
  // box of the OpenStreetMap runs and lifts (0.5-99.5 % of their vertices, +800 m), widened to every built run (+0.005°)
  bbox: { s: 47.389, w: 12.07, n: 47.532, e: 12.325 },
  snowAoi: [12.07, 47.389, 12.325, 47.532],
  // no resort report: Austria has no open resort snow-report feed
  runs: {
    CHAIN: ["Verbindung Eiberg - Ellmau/Going|blue"],
    KEEP: {},
    // neighbouring ski areas whose OSM outline lies inside the box
    OTHER_AREAS: /kitz|juwel|wildschönau|alpbach/i,
    EXCLUDE_NAMES: /(?!)/, // keep unnamed OSM runs: shown as links
    SECTOR_OF: {},
    RESORTS: [
      { id: 'soell-ellmau', name: 'Söll – Scheffau – Ellmau – Going', ref: [12.21, 47.48], village: [12.3025, 47.5137] },
      { id: 'hopfgarten-itter', name: 'Hopfgarten – Itter', ref: [12.13, 47.46], village: [12.1559, 47.4505] },
      { id: 'brixen-westendorf', name: 'Brixen – Westendorf', ref: [12.24, 47.43], village: [12.2142, 47.432] },
    ],
    OFFICIAL: null, // no Lumiplan map in Austria: OpenStreetMap alone
    MELT_POINT: [12.19, 47.463],
  },
  runsApp: {
    unit: 'sector', center: [12.19, 47.463], zoom: 11.4,
    official: { open: 'https://www.skiwelt.at/de/betriebszeiten-lifte-bergbahnkassen.html', url: 'https://www.skiwelt.at/', host: 'skiwelt.at', of: { fr: 'de SkiWelt Wilder Kaiser – Brixental', en: 'SkiWelt Wilder Kaiser – Brixental' } },
    short: {'soell-ellmau':'Söll','hopfgarten-itter':'Hopfgarten','brixen-westendorf':'Brixen'},
    kicker: { fr: 'SkiWelt Wilder Kaiser – Brixental en chiffres', en: 'SkiWelt Wilder Kaiser – Brixental in numbers' },
    lead: { fr: 'Longueur, dénivelé, pente, soleil, neige : chaque piste de SkiWelt Wilder Kaiser – Brixental, calculée à partir du relief laser ALS du BEV et de la carte OpenStreetMap. Touchez une piste sur la carte pour ouvrir sa fiche.',
      en: 'Length, drop, slope, sun, snow: every run of SkiWelt Wilder Kaiser – Brixental, computed from the BEV’s ALS laser terrain and the OpenStreetMap map. Tap a run on the map to open its card.' },
    unitsNote: { fr: 'Söll – Scheffau – Ellmau – Going, Hopfgarten – Itter et Brixen – Westendorf', en: 'Söll – Scheffau – Ellmau – Going, Hopfgarten – Itter and Brixen – Westendorf' },
    weather: { fr: 'Neige & météo à SkiWelt Wilder Kaiser – Brixental', en: 'Snow & weather at SkiWelt Wilder Kaiser – Brixental' },
    calib: { fr: 'calée sur Les Sybelles (même méthode)', en: 'calibrated on Les Sybelles (same method)' },
  },
};

const st = (src, id, name, elev, lat, lon, kind, at, of, short) => ({ src, id, name, short: short || name, elev, lat, lon, kind, at, of });
// nivo: GeoSphere Hahnenkamm-Sonnenrast (1667 m, 14.1 km from the box centre); auto: GeoSphere Söll (697 m, 0.7 km from the village)
const NIVO = st('geosphere', '12216', 'Hahnenkamm-Sonnenrast', 1667, 47.4092, 12.3594, 'nivo', { fr: 'à Hahnenkamm-Sonnenrast', en: 'at Hahnenkamm-Sonnenrast' }, { fr: 'de Hahnenkamm-Sonnenrast', en: 'of Hahnenkamm-Sonnenrast' });
const AUTO = st('geosphere', '214', 'Söll', 697, 47.5031, 12.2003, 'auto', { fr: 'à Söll', en: 'at Söll' }, { fr: 'de Söll', en: 'of Söll' });

export const RESORTS = {
  'skiwelt': {
    id: 'skiwelt', name: 'SkiWelt Wilder Kaiser – Brixental', app: 'SkiWelt Wilder Kaiser – Brixental Météo',
    at: { fr: 'à SkiWelt Wilder Kaiser – Brixental', en: 'at SkiWelt Wilder Kaiser – Brixental' }, of: { fr: 'de SkiWelt Wilder Kaiser – Brixental', en: 'of SkiWelt Wilder Kaiser – Brixental' },
    region: { fr: 'Tyrol, Autriche', en: 'Tyrol, Austria' },
    nivo: NIVO, auto: AUTO, stations: [NIVO, AUTO],
    lat: 47.5038, lon: 12.1915, elev: 689,
    base: { z: 689, name: 'Söll' },
    top: { z: 1866, at: [47.4028, 12.2499], name: 'Fleiding' },
    low: { z: 689, name: 'Söll' },
    levels: [
      { z: 689, fr: 'Söll', en: 'Söll' },
      { z: 1087, fr: 'Hausberg', en: 'Hausberg' },
      { z: 1492, fr: 'Siller-Keat', en: 'Siller-Keat' },
      { z: 1866, fr: 'Fleiding', en: 'Fleiding' },
    ],
    map: { center: [12.19, 47.463], zoom: 11.3 },
    resortPage: { fr: 'https://www.skiwelt.at/', en: 'https://www.skiwelt.at/' },
    // EAWS avalanche bulletin (Lawinenwarndienst Tirol), micro-region AT-07-17-02 "Kitzbüheler Alpen Brixental" at the village
    ava: { fr: 'région Kitzbüheler Alpen Brixental', en: 'Kitzbüheler Alpen Brixental region', region: 'AT-07-17-02', provider: 'eaws', service: 'Lawinenwarndienst Tirol', url: 'https://lawinen.report/' },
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
    { src: 'geosphere', id: '214', name: 'Söll', elev: 697, lat: 47.5031, lon: 12.2003 },
    { src: 'geosphere', id: '9019', name: 'Söll', elev: 697, lat: 47.5031, lon: 12.2003 },
    { src: 'geosphere', id: '118', name: 'Kitzbühel', elev: 772, lat: 47.4439, lon: 12.3892 },
    { src: 'geosphere', id: '12203', name: 'Kitzbühel', elev: 772, lat: 47.4439, lon: 12.3892 },
    { src: 'tirol', id: 'norderbergalm', name: 'Norderbergalm', elev: 1405, lat: 47.43279, lon: 12.077 },
  ],
  bounds: [[11.95, 47.309], [12.445, 47.612]],
  places: [
    { name: 'Söll', lat: 47.5038, lon: 12.1915, z: 689, kind: 'village' },
    { name: 'Ellmau', lat: 47.5137, lon: 12.3025, z: 798, kind: 'village' },
    { name: 'Hopfgarten im Brixental', lat: 47.4505, lon: 12.1559, z: 602, kind: 'village' },
    { name: 'Westendorf', lat: 47.432, lon: 12.2142, z: 782, kind: 'village' },
    { name: 'Hausberg', lat: 47.5038, lon: 12.3072, z: 1087, kind: 'hamlet' },
    { name: 'Siller-Keat', lat: 47.4692, lon: 12.2097, z: 1492, kind: 'hamlet' },
    { name: 'Fleiding', lat: 47.4028, lon: 12.2499, z: 1866, kind: 'peak' },
  ],
};

export const MF = null;
export const cams = () => [];
