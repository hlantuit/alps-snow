// Hochzillertal – Hochfügen (Tyrol, Austria): written by .work/at/austria20.mjs (2026-12-09) from a hand-written spec
// (rough box, sectors, villages, operator, neighbours) and open lookups: box and lift tops from OpenStreetMap, village
// positions from OSM place nodes, elevations BEV ALS DTM, GeoSphere Austria stations (recent temperature and snow depth
// checked), EAWS micro-region of the avalanche bulletin at the village.
export const DOMAIN = { id: 'hochzillertal', name: 'Hochzillertal – Hochfügen', country: 'AT', region: { fr: 'Tyrol, Autriche', en: 'Tyrol, Austria' },
  at: { fr: 'à Hochzillertal – Hochfügen', en: 'at Hochzillertal – Hochfügen' }, of: { fr: 'de Hochzillertal – Hochfügen', en: 'of Hochzillertal – Hochfügen' }, mapLabel: 'Relief de Hochzillertal – Hochfügen',
  credits: { fr: 'Stations <a href="https://data.hub.geosphere.at/" target="_blank" rel="noopener">GeoSphere Austria</a>, données ouvertes · <a href="https://data.tirol.gv.at/" target="_blank" rel="noopener">Datenquelle: Land Tirol - data.tirol.gv.at</a> (CC BY 4.0)',
    en: '<a href="https://data.hub.geosphere.at/" target="_blank" rel="noopener">GeoSphere Austria</a> stations, open data · <a href="https://data.tirol.gv.at/" target="_blank" rel="noopener">Datenquelle: Land Tirol - data.tirol.gv.at</a> (CC BY 4.0)' },
  // box of the OpenStreetMap runs and lifts (0.5-99.5 % of their vertices, +800 m)
  bbox: { s: 47.237, w: 11.745, n: 47.299, e: 11.89 },
  snowAoi: [11.745, 47.237, 11.89, 47.299],
  // no resort report: Austria has no open resort snow-report feed
  runs: {
    KEEP: {},
    // neighbouring ski areas whose OSM outline lies inside the box
    OTHER_AREAS: /^spieljoch|zillertal arena|mayrhofen/i,
    EXCLUDE_NAMES: /(?!)/, // keep unnamed OSM runs: shown as links
    SECTOR_OF: {},
    RESORTS: [
      { id: 'hochzillertal', name: 'Hochzillertal – Kaltenbach', ref: [11.84, 47.26], village: [11.8744, 47.2908] },
      { id: 'hochfuegen', name: 'Hochfügen', ref: [11.79, 47.26], village: [11.7762, 47.2696] },
    ],
    OFFICIAL: null, // no Lumiplan map in Austria: OpenStreetMap alone
    MELT_POINT: [11.817, 47.268],
  },
  runsApp: {
    unit: 'sector', center: [11.817, 47.268], zoom: 12.1,
    official: { open: 'https://www.hochzillertal.com/skiregion/lifte-und-pisten', url: 'https://www.hochzillertal.com/', host: 'hochzillertal.com', of: { fr: 'de Hochzillertal – Hochfügen', en: 'Hochzillertal – Hochfügen' } },
    short: {hochzillertal:'Hochzillertal',hochfuegen:'Hochfügen'},
    kicker: { fr: 'Hochzillertal – Hochfügen en chiffres', en: 'Hochzillertal – Hochfügen in numbers' },
    lead: { fr: 'Longueur, dénivelé, pente, soleil, neige : chaque piste de Hochzillertal – Hochfügen, calculée à partir du relief laser ALS du BEV et de la carte OpenStreetMap. Touchez une piste sur la carte pour ouvrir sa fiche.',
      en: 'Length, drop, slope, sun, snow: every run of Hochzillertal – Hochfügen, computed from the BEV’s ALS laser terrain and the OpenStreetMap map. Tap a run on the map to open its card.' },
    unitsNote: { fr: 'Hochzillertal – Kaltenbach et Hochfügen', en: 'Hochzillertal – Kaltenbach and Hochfügen' },
    weather: { fr: 'Neige & météo à Hochzillertal – Hochfügen', en: 'Snow & weather at Hochzillertal – Hochfügen' },
    calib: { fr: 'calée sur Les Sybelles (même méthode)', en: 'calibrated on Les Sybelles (same method)' },
  },
};

const st = (src, id, name, elev, lat, lon, kind, at, of, short) => ({ src, id, name, short: short || name, elev, lat, lon, kind, at, of });
// nivo: GeoSphere Alpbach (929 m, 17 km from the box centre); auto: GeoSphere Jenbach (529 m, 14 km from the village)
const NIVO = st('geosphere', '12015', 'Alpbach', 929, 47.3967, 11.9394, 'nivo', { fr: 'à Alpbach', en: 'at Alpbach' }, { fr: 'd’Alpbach', en: 'of Alpbach' });
const AUTO = st('geosphere', '42', 'Jenbach', 529, 47.3888, 11.7581, 'auto', { fr: 'à Jenbach', en: 'at Jenbach' }, { fr: 'de Jenbach', en: 'of Jenbach' });

export const RESORTS = {
  'hochzillertal': {
    id: 'hochzillertal', name: 'Hochzillertal – Hochfügen', app: 'Hochzillertal – Hochfügen Météo',
    at: { fr: 'à Hochzillertal – Hochfügen', en: 'at Hochzillertal – Hochfügen' }, of: { fr: 'de Hochzillertal – Hochfügen', en: 'of Hochzillertal – Hochfügen' },
    region: { fr: 'Tyrol, Autriche', en: 'Tyrol, Austria' },
    nivo: NIVO, auto: AUTO, stations: [NIVO, AUTO],
    lat: 47.2908, lon: 11.8744, elev: 552,
    base: { z: 552, name: 'Kaltenbach' },
    top: { z: 2373, at: [47.2571, 11.8073], name: 'Hüttenkogel' },
    low: { z: 552, name: 'Kaltenbach' },
    levels: [
      { z: 552, fr: 'Kaltenbach', en: 'Kaltenbach' },
      { z: 2373, fr: 'Hüttenkogel', en: 'Hüttenkogel' },
    ],
    map: { center: [11.817, 47.268], zoom: 12 },
    resortPage: { fr: 'https://www.hochzillertal.com/', en: 'https://www.hochzillertal.com/' },
    // EAWS avalanche bulletin (Lawinenwarndienst Tirol), micro-region AT-07-16 "Tuxer Alpen Ost" at the village
    ava: { fr: 'région Tuxer Alpen Ost', en: 'Tuxer Alpen Ost region', region: 'AT-07-16', provider: 'eaws', service: 'Lawinenwarndienst Tirol', url: 'https://lawinen.report/' },
    avaMassif: null,
    dataDir: '',
  },
};

export const COMMON = {
  nivo: NIVO, auto: AUTO,
  stations: [NIVO, AUTO],
  // snow-depth stations for the snowpack calibration
  snowStations: [
    { src: 'geosphere', id: '12015', name: 'Alpbach', elev: 929, lat: 47.3967, lon: 11.9394 },
    { src: 'geosphere', id: '61', name: 'Mayrhofen', elev: 640, lat: 47.1625, lon: 11.8514 },
    { src: 'geosphere', id: '15003', name: 'Mayrhofen', elev: 640, lat: 47.1625, lon: 11.8514 },
    { src: 'geosphere', id: '42', name: 'Jenbach', elev: 529, lat: 47.3888, lon: 11.7581 },
    { src: 'geosphere', id: '11901', name: 'Jenbach', elev: 529, lat: 47.3888, lon: 11.7581 },
    { src: 'tirol', id: 'loassattel', name: 'Loassattel', elev: 1674, lat: 47.29946, lon: 11.76538 },
    { src: 'tirol', id: 'sonntagskoepfl', name: 'Sonntagsköpfl', elev: 2060, lat: 47.27501, lon: 11.75209 },
    { src: 'tirol', id: 'alpbach_wiedersberger_horn', name: 'Alpbach Wiedersberger Horn', elev: 1834, lat: 47.36833, lon: 11.925 },
    { src: 'tirol', id: 'wildekrimml', name: 'Wilde Krimml', elev: 2124, lat: 47.26323, lon: 11.99519 },
    { src: 'tirol', id: 'kleinerbeil', name: 'Kleiner Beil', elev: 1880, lat: 47.35149, lon: 12.01605 },
    { src: 'tirol', id: 'brandberg_kolmhaus', name: 'Brandberg Kolmhaus', elev: 1845, lat: 47.17419, lon: 11.93664 },
  ],
  bounds: [[11.625, 47.157], [12.01, 47.379]],
  places: [
    { name: 'Kaltenbach', lat: 47.2908, lon: 11.8744, z: 552, kind: 'village' },
    { name: 'Hochfügen', lat: 47.2696, lon: 11.7762, z: 1465, kind: 'village' },
    { name: 'Hüttenkogel', lat: 47.2571, lon: 11.8073, z: 2373, kind: 'peak' },
  ],
};

export const MF = null;
export const cams = () => [];
