// Skicircus Saalbach Hinterglemm Leogang Fieberbrunn (Salzburg, Austria): written by .work/at/austria20.mjs (2026-12-09) from a hand-written spec
// (rough box, sectors, villages, operator, neighbours) and open lookups: box and lift tops from OpenStreetMap, village
// positions from OSM place nodes, elevations BEV ALS DTM, GeoSphere Austria stations (recent temperature and snow depth
// checked), EAWS micro-region of the avalanche bulletin at the village.
export const DOMAIN = { id: 'saalbach', name: 'Skicircus Saalbach Hinterglemm Leogang Fieberbrunn', country: 'AT', region: { fr: 'Salzbourg, Autriche', en: 'Salzburg, Austria' },
  at: { fr: 'à Skicircus Saalbach Hinterglemm Leogang Fieberbrunn', en: 'at Skicircus Saalbach Hinterglemm Leogang Fieberbrunn' }, of: { fr: 'de Skicircus Saalbach Hinterglemm Leogang Fieberbrunn', en: 'of Skicircus Saalbach Hinterglemm Leogang Fieberbrunn' }, mapLabel: 'Relief de Skicircus Saalbach Hinterglemm Leogang Fieberbrunn',
  credits: { fr: 'Stations <a href="https://data.hub.geosphere.at/" target="_blank" rel="noopener">GeoSphere Austria</a>, données ouvertes · <a href="https://data.tirol.gv.at/" target="_blank" rel="noopener">Datenquelle: Land Tirol - data.tirol.gv.at</a> (CC BY 4.0)',
    en: '<a href="https://data.hub.geosphere.at/" target="_blank" rel="noopener">GeoSphere Austria</a> stations, open data · <a href="https://data.tirol.gv.at/" target="_blank" rel="noopener">Datenquelle: Land Tirol - data.tirol.gv.at</a> (CC BY 4.0)' },
  // box of the OpenStreetMap runs and lifts (0.5-99.5 % of their vertices, +800 m), widened to every built run (+0.005°)
  bbox: { s: 47.349, w: 12.528, n: 47.491, e: 12.768 },
  snowAoi: [12.528, 47.349, 12.768, 47.491],
  // no resort report: Austria has no open resort snow-report feed
  runs: {
    KEEP: {},
    // neighbouring ski areas whose OSM outline lies inside the box
    OTHER_AREAS: /zell am see|schmitten|buchensteinwand|pillersee/i,
    EXCLUDE_NAMES: /(?!)/, // keep unnamed OSM runs: shown as links
    SECTOR_OF: {},
    RESORTS: [
      { id: 'saalbach-hinterglemm', name: 'Saalbach – Hinterglemm', ref: [12.61, 47.38], village: [12.6364, 47.3915] },
      { id: 'leogang', name: 'Leogang', ref: [12.72, 47.42], village: [12.7599, 47.4386] },
      { id: 'fieberbrunn', name: 'Fieberbrunn', ref: [12.55, 47.44], village: [12.5455, 47.4762] },
    ],
    OFFICIAL: null, // no Lumiplan map in Austria: OpenStreetMap alone
    MELT_POINT: [12.65, 47.425],
  },
  runsApp: {
    unit: 'sector', center: [12.65, 47.425], zoom: 11.4,
    official: { open: 'https://www.saalbach.com/en/live-info/lifts-and-pistes', url: 'https://www.saalbach.com/', host: 'saalbach.com', of: { fr: 'de Skicircus Saalbach Hinterglemm Leogang Fieberbrunn', en: 'Skicircus Saalbach Hinterglemm Leogang Fieberbrunn' } },
    short: {'saalbach-hinterglemm':'Saalbach',leogang:'Leogang',fieberbrunn:'Fieberbrunn'},
    kicker: { fr: 'Skicircus Saalbach Hinterglemm Leogang Fieberbrunn en chiffres', en: 'Skicircus Saalbach Hinterglemm Leogang Fieberbrunn in numbers' },
    lead: { fr: 'Longueur, dénivelé, pente, soleil, neige : chaque piste de Skicircus Saalbach Hinterglemm Leogang Fieberbrunn, calculée à partir du relief laser ALS du BEV et de la carte OpenStreetMap. Touchez une piste sur la carte pour ouvrir sa fiche.',
      en: 'Length, drop, slope, sun, snow: every run of Skicircus Saalbach Hinterglemm Leogang Fieberbrunn, computed from the BEV’s ALS laser terrain and the OpenStreetMap map. Tap a run on the map to open its card.' },
    unitsNote: { fr: 'Saalbach – Hinterglemm, Leogang et Fieberbrunn', en: 'Saalbach – Hinterglemm, Leogang and Fieberbrunn' },
    weather: { fr: 'Neige & météo à Skicircus Saalbach Hinterglemm Leogang Fieberbrunn', en: 'Snow & weather at Skicircus Saalbach Hinterglemm Leogang Fieberbrunn' },
    calib: { fr: 'calée sur Les Sybelles (même méthode)', en: 'calibrated on Les Sybelles (same method)' },
  },
};

const st = (src, id, name, elev, lat, lon, kind, at, of, short) => ({ src, id, name, short: short || name, elev, lat, lon, kind, at, of });
// nivo: GeoSphere Saalbach (975 m, 4.1 km from the box centre); auto: GeoSphere Saalbach (975 m, 1 km from the village)
const NIVO = st('geosphere', '83', 'Saalbach', 975, 47.3879, 12.6484, 'nivo', { fr: 'à Saalbach', en: 'at Saalbach' }, { fr: 'de Saalbach', en: 'of Saalbach' });
const AUTO = st('geosphere', '83', 'Saalbach', 975, 47.3879, 12.6484, 'auto', { fr: 'à Saalbach', en: 'at Saalbach' }, { fr: 'de Saalbach', en: 'of Saalbach' });

export const RESORTS = {
  'saalbach': {
    id: 'saalbach', name: 'Skicircus Saalbach Hinterglemm Leogang Fieberbrunn', app: 'Skicircus Saalbach Hinterglemm Leogang Fieberbrunn Météo',
    at: { fr: 'à Skicircus Saalbach Hinterglemm Leogang Fieberbrunn', en: 'at Skicircus Saalbach Hinterglemm Leogang Fieberbrunn' }, of: { fr: 'de Skicircus Saalbach Hinterglemm Leogang Fieberbrunn', en: 'of Skicircus Saalbach Hinterglemm Leogang Fieberbrunn' },
    region: { fr: 'Salzbourg, Autriche', en: 'Salzburg, Austria' },
    nivo: NIVO, auto: AUTO, stations: [AUTO],
    lat: 47.3915, lon: 12.6364, elev: 998,
    base: { z: 998, name: 'Saalbach' },
    top: { z: 2088, at: [47.3648, 12.6225], name: 'Schattberg West' },
    low: { z: 998, name: 'Saalbach' },
    levels: [
      { z: 998, fr: 'Saalbach', en: 'Saalbach' },
      { z: 1417, fr: 'Buchsteinwand', en: 'Buchsteinwand' },
      { z: 1764, fr: 'Hasenauerköpfl', en: 'Hasenauerköpfl' },
      { z: 2088, fr: 'Schattberg West', en: 'Schattberg West' },
    ],
    map: { center: [12.65, 47.425], zoom: 11.3 },
    resortPage: { fr: 'https://www.saalbach.com/', en: 'https://www.saalbach.com/' },
    // EAWS avalanche bulletin (Lawinenwarndienst Salzburg), micro-region AT-05-14 "Kitzbüheler Alpen Glemmtal" at the village
    ava: { fr: 'région Kitzbüheler Alpen Glemmtal', en: 'Kitzbüheler Alpen Glemmtal region', region: 'AT-05-14', provider: 'eaws', service: 'Lawinenwarndienst Salzburg', url: 'https://lawine.salzburg.at/' },
    avaMassif: null,
    dataDir: '',
  },
};

export const COMMON = {
  nivo: NIVO, auto: AUTO,
  stations: [AUTO],
  // snow-depth stations for the snowpack calibration
  snowStations: [
    { src: 'geosphere', id: '83', name: 'Saalbach', elev: 975, lat: 47.3879, lon: 12.6484 },
    { src: 'geosphere', id: '12302', name: 'Saalbach', elev: 975, lat: 47.3879, lon: 12.6484 },
    { src: 'geosphere', id: '178', name: 'Hochfilzen', elev: 971, lat: 47.47, lon: 12.625 },
    { src: 'geosphere', id: '12351', name: 'Hochfilzen', elev: 971, lat: 47.47, lon: 12.625 },
    { src: 'geosphere', id: '195', name: 'Mittersill', elev: 783, lat: 47.2792, lon: 12.4958 },
    { src: 'tirol', id: 'hochhoerndl', name: 'Hochhörndl', elev: 1769, lat: 47.4253, lon: 12.5589 },
    { src: 'tirol', id: 'fieberbrunn_reckmoos', name: 'Fieberbrunn-Reckmoos', elev: 1379, lat: 47.43824, lon: 12.56301 },
  ],
  bounds: [[12.408, 47.269], [12.888, 47.571]],
  places: [
    { name: 'Saalbach', lat: 47.3915, lon: 12.6364, z: 998, kind: 'village' },
    { name: 'Leogang', lat: 47.4386, lon: 12.7599, z: 785, kind: 'village' },
    { name: 'Fieberbrunn', lat: 47.4762, lon: 12.5455, z: 775, kind: 'village' },
    { name: 'Buchsteinwand', lat: 47.484, lon: 12.5897, z: 1417, kind: 'hamlet' },
    { name: 'Hasenauerköpfl', lat: 47.3952, lon: 12.5839, z: 1764, kind: 'hamlet' },
    { name: 'Schattberg West', lat: 47.3648, lon: 12.6225, z: 2088, kind: 'peak' },
  ],
};

export const MF = null;
export const cams = () => [];
