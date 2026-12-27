// Ski Juwel Alpbachtal Wildschönau (Tyrol, Austria): written by .work/at/austria20.mjs (2026-12-09) from a hand-written spec
// (rough box, sectors, villages, operator, neighbours) and open lookups: box and lift tops from OpenStreetMap, village
// positions from OSM place nodes, elevations BEV ALS DTM, GeoSphere Austria stations (recent temperature and snow depth
// checked), EAWS micro-region of the avalanche bulletin at the village.
export const DOMAIN = { id: 'ski-juwel', name: 'Ski Juwel Alpbachtal Wildschönau', country: 'AT', region: { fr: 'Tyrol, Autriche', en: 'Tyrol, Austria' },
  at: { fr: 'à Ski Juwel Alpbachtal Wildschönau', en: 'at Ski Juwel Alpbachtal Wildschönau' }, of: { fr: 'de Ski Juwel Alpbachtal Wildschönau', en: 'of Ski Juwel Alpbachtal Wildschönau' }, mapLabel: 'Relief de Ski Juwel Alpbachtal Wildschönau',
  credits: { fr: 'Stations <a href="https://data.hub.geosphere.at/" target="_blank" rel="noopener">GeoSphere Austria</a>, données ouvertes · <a href="https://data.tirol.gv.at/" target="_blank" rel="noopener">Datenquelle: Land Tirol - data.tirol.gv.at</a> (CC BY 4.0)',
    en: '<a href="https://data.hub.geosphere.at/" target="_blank" rel="noopener">GeoSphere Austria</a> stations, open data · <a href="https://data.tirol.gv.at/" target="_blank" rel="noopener">Datenquelle: Land Tirol - data.tirol.gv.at</a> (CC BY 4.0)' },
  // box of the OpenStreetMap runs and lifts (0.5-99.5 % of their vertices, +800 m), widened to every built run (+0.005°)
  bbox: { s: 47.347, w: 11.914, n: 47.455, e: 12.116 },
  snowAoi: [11.914, 47.347, 12.116, 47.455],
  // no resort report: Austria has no open resort snow-report feed
  runs: {
    KEEP: {},
    // neighbouring ski areas whose OSM outline lies inside the box
    OTHER_AREAS: /reither|kramsach|skiwelt|hopfgarten|itter/i,
    EXCLUDE_NAMES: /(?!)/, // keep unnamed OSM runs: shown as links
    SECTOR_OF: {},
    RESORTS: [
      { id: 'alpbach', name: 'Alpbach – Inneralpbach', ref: [11.96, 47.37], village: [11.9435, 47.3988] },
      { id: 'wildschoenau', name: 'Wildschönau – Auffach – Niederau', ref: [12.04, 47.41], village: [12.0336, 47.4114] },
    ],
    OFFICIAL: null, // no Lumiplan map in Austria: OpenStreetMap alone
    MELT_POINT: [12.002, 47.401],
  },
  runsApp: {
    unit: 'sector', center: [12.002, 47.401], zoom: 11.8,
    official: { open: 'https://www.skijuwel.com/en/winter/lifts-and-pistes', url: 'https://skijuwel.com/', host: 'skijuwel.com', of: { fr: 'de Ski Juwel Alpbachtal Wildschönau', en: 'Ski Juwel Alpbachtal Wildschönau' } },
    short: {alpbach:'Alpbach',wildschoenau:'Wildschönau'},
    kicker: { fr: 'Ski Juwel Alpbachtal Wildschönau en chiffres', en: 'Ski Juwel Alpbachtal Wildschönau in numbers' },
    lead: { fr: 'Longueur, dénivelé, pente, soleil, neige : chaque piste de Ski Juwel Alpbachtal Wildschönau, calculée à partir du relief laser ALS du BEV et de la carte OpenStreetMap. Touchez une piste sur la carte pour ouvrir sa fiche.',
      en: 'Length, drop, slope, sun, snow: every run of Ski Juwel Alpbachtal Wildschönau, computed from the BEV’s ALS laser terrain and the OpenStreetMap map. Tap a run on the map to open its card.' },
    unitsNote: { fr: 'Alpbach – Inneralpbach et Wildschönau – Auffach – Niederau', en: 'Alpbach – Inneralpbach and Wildschönau – Auffach – Niederau' },
    weather: { fr: 'Neige & météo à Ski Juwel Alpbachtal Wildschönau', en: 'Snow & weather at Ski Juwel Alpbachtal Wildschönau' },
    calib: { fr: 'calée sur Les Sybelles (même méthode)', en: 'calibrated on Les Sybelles (same method)' },
  },
};

const st = (src, id, name, elev, lat, lon, kind, at, of, short) => ({ src, id, name, short: short || name, elev, lat, lon, kind, at, of });
// nivo: GeoSphere Alpbach (929 m, 4.7 km from the box centre); auto: GeoSphere Alpbach (929 m, 0.4 km from the village)
const NIVO = st('geosphere', '12015', 'Alpbach', 929, 47.3967, 11.9394, 'nivo', { fr: 'à Alpbach', en: 'at Alpbach' }, { fr: 'd’Alpbach', en: 'of Alpbach' });
const AUTO = st('geosphere', '12015', 'Alpbach', 929, 47.3967, 11.9394, 'auto', { fr: 'à Alpbach', en: 'at Alpbach' }, { fr: 'd’Alpbach', en: 'of Alpbach' });

export const RESORTS = {
  'ski-juwel': {
    id: 'ski-juwel', name: 'Ski Juwel Alpbachtal Wildschönau', app: 'Ski Juwel Alpbachtal Wildschönau Météo',
    at: { fr: 'à Ski Juwel Alpbachtal Wildschönau', en: 'at Ski Juwel Alpbachtal Wildschönau' }, of: { fr: 'de Ski Juwel Alpbachtal Wildschönau', en: 'of Ski Juwel Alpbachtal Wildschönau' },
    region: { fr: 'Tyrol, Autriche', en: 'Tyrol, Austria' },
    nivo: NIVO, auto: AUTO, stations: [AUTO],
    lat: 47.3988, lon: 11.9435, elev: 969,
    base: { z: 969, name: 'Alpbach' },
    top: { z: 2026, at: [47.3581, 11.9240], name: 'Wiedersberger Horn' },
    low: { z: 969, name: 'Alpbach' },
    levels: [
      { z: 969, fr: 'Alpbach', en: 'Alpbach' },
      { z: 2026, fr: 'Wiedersberger Horn', en: 'Wiedersberger Horn' },
    ],
    map: { center: [12.002, 47.401], zoom: 11.7 },
    resortPage: { fr: 'https://skijuwel.com/', en: 'https://skijuwel.com/' },
    // EAWS avalanche bulletin (Lawinenwarndienst Tirol), micro-region AT-07-17-01 "Kitzbüheler Alpen Wildschönau" at the village
    ava: { fr: 'région Kitzbüheler Alpen Wildschönau', en: 'Kitzbüheler Alpen Wildschönau region', region: 'AT-07-17-01', provider: 'eaws', service: 'Lawinenwarndienst Tirol', url: 'https://lawinen.report/' },
    avaMassif: null,
    dataDir: '',
  },
};

export const COMMON = {
  nivo: NIVO, auto: AUTO,
  stations: [AUTO],
  // snow-depth stations for the snowpack calibration
  snowStations: [
    { src: 'geosphere', id: '12015', name: 'Alpbach', elev: 929, lat: 47.3967, lon: 11.9394 },
    { src: 'geosphere', id: '214', name: 'Söll', elev: 697, lat: 47.5031, lon: 12.2003 },
    { src: 'geosphere', id: '9019', name: 'Söll', elev: 697, lat: 47.5031, lon: 12.2003 },
    { src: 'geosphere', id: '42', name: 'Jenbach', elev: 529, lat: 47.3888, lon: 11.7581 },
    { src: 'geosphere', id: '11901', name: 'Jenbach', elev: 529, lat: 47.3888, lon: 11.7581 },
    { src: 'tirol', id: 'alpbach_wiedersberger_horn', name: 'Alpbach Wiedersberger Horn', elev: 1834, lat: 47.36833, lon: 11.925 },
    { src: 'tirol', id: 'kleinerbeil', name: 'Kleiner Beil', elev: 1880, lat: 47.35149, lon: 12.01605 },
    { src: 'tirol', id: 'norderbergalm', name: 'Norderbergalm', elev: 1405, lat: 47.43279, lon: 12.077 },
    { src: 'tirol', id: 'erfurterhuette', name: 'Erfurter Hütte', elev: 1824, lat: 47.44186, lon: 11.76213 },
  ],
  bounds: [[11.794, 47.267], [12.236, 47.535]],
  places: [
    { name: 'Alpbach', lat: 47.3988, lon: 11.9435, z: 969, kind: 'village' },
    { name: 'Auffach', lat: 47.4114, lon: 12.0336, z: 869, kind: 'village' },
    { name: 'Wiedersberger Horn', lat: 47.3581, lon: 11.924, z: 2026, kind: 'peak' },
  ],
};

export const MF = null;
export const cams = () => [];
