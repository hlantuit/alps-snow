// KitzSki (Tyrol, Austria): written by .work/at/austria20.mjs (2026-12-09) from a hand-written spec
// (rough box, sectors, villages, operator, neighbours) and open lookups: box and lift tops from OpenStreetMap, village
// positions from OSM place nodes, elevations BEV ALS DTM, GeoSphere Austria stations (recent temperature and snow depth
// checked), EAWS micro-region of the avalanche bulletin at the village.
export const DOMAIN = { id: 'kitzski', name: 'KitzSki', country: 'AT', region: { fr: 'Tyrol, Autriche', en: 'Tyrol, Austria' },
  at: { fr: 'à KitzSki', en: 'at KitzSki' }, of: { fr: 'de KitzSki', en: 'of KitzSki' }, mapLabel: 'Relief de KitzSki',
  credits: { fr: 'Stations <a href="https://data.hub.geosphere.at/" target="_blank" rel="noopener">GeoSphere Austria</a>, données ouvertes · <a href="https://data.tirol.gv.at/" target="_blank" rel="noopener">Datenquelle: Land Tirol - data.tirol.gv.at</a> (CC BY 4.0)',
    en: '<a href="https://data.hub.geosphere.at/" target="_blank" rel="noopener">GeoSphere Austria</a> stations, open data · <a href="https://data.tirol.gv.at/" target="_blank" rel="noopener">Datenquelle: Land Tirol - data.tirol.gv.at</a> (CC BY 4.0)' },
  // box of the OpenStreetMap runs and lifts (0.5-99.5 % of their vertices, +800 m), widened to every built run (+0.005°)
  bbox: { s: 47.295, w: 12.27, n: 47.481, e: 12.47 },
  snowAoi: [12.27, 47.295, 12.47, 47.481],
  // no resort report: Austria has no open resort snow-report feed
  runs: {
    KEEP: {},
    // neighbouring ski areas whose OSM outline lies inside the box
    OTHER_AREAS: /skiwelt|westendorf|brixen|mittersill/i,
    EXCLUDE_NAMES: /(?!)/, // keep unnamed OSM runs: shown as links
    SECTOR_OF: {},
    RESORTS: [
      { id: 'hahnenkamm', name: 'Hahnenkamm – Pengelstein – Kirchberg', ref: [12.35, 47.41], village: [12.3911, 47.4464] },
      { id: 'resterhoehe', name: 'Jochberg – Pass Thurn – Resterhöhe', ref: [12.43, 47.31], village: [12.4248, 47.2931] },
      { id: 'kitzbueheler-horn', name: 'Kitzbüheler Horn', ref: [12.43, 47.46], village: [12.3911, 47.4464] },
    ],
    OFFICIAL: null, // no Lumiplan map in Austria: OpenStreetMap alone
    MELT_POINT: [12.365, 47.39],
  },
  runsApp: {
    unit: 'sector', center: [12.365, 47.39], zoom: 11.2,
    official: { open: 'https://www.kitzski.at/de/aktuelle-info/kitzski-liftstatus.html', url: 'https://www.kitzski.at/', host: 'kitzski.at', of: { fr: 'de KitzSki', en: 'KitzSki' } },
    short: {hahnenkamm:'Hahnenkamm',resterhoehe:'Jochberg','kitzbueheler-horn':'Kitzbüheler Horn'},
    kicker: { fr: 'KitzSki en chiffres', en: 'KitzSki in numbers' },
    lead: { fr: 'Longueur, dénivelé, pente, soleil, neige : chaque piste de KitzSki, calculée à partir du relief laser ALS du BEV et de la carte OpenStreetMap. Touchez une piste sur la carte pour ouvrir sa fiche.',
      en: 'Length, drop, slope, sun, snow: every run of KitzSki, computed from the BEV’s ALS laser terrain and the OpenStreetMap map. Tap a run on the map to open its card.' },
    unitsNote: { fr: 'Hahnenkamm – Pengelstein – Kirchberg, Jochberg – Pass Thurn – Resterhöhe et Kitzbüheler Horn', en: 'Hahnenkamm – Pengelstein – Kirchberg, Jochberg – Pass Thurn – Resterhöhe and Kitzbüheler Horn' },
    weather: { fr: 'Neige & météo à KitzSki', en: 'Snow & weather at KitzSki' },
    calib: { fr: 'calée sur Les Sybelles (même méthode)', en: 'calibrated on Les Sybelles (same method)' },
  },
};

const st = (src, id, name, elev, lat, lon, kind, at, of, short) => ({ src, id, name, short: short || name, elev, lat, lon, kind, at, of });
// nivo: GeoSphere Hahnenkamm-Sonnenrast (1667 m, 2.2 km from the box centre); auto: GeoSphere Kitzbühel (772 m, 0.3 km from the village)
const NIVO = st('geosphere', '12216', 'Hahnenkamm-Sonnenrast', 1667, 47.4092, 12.3594, 'nivo', { fr: 'à Hahnenkamm-Sonnenrast', en: 'at Hahnenkamm-Sonnenrast' }, { fr: 'de Hahnenkamm-Sonnenrast', en: 'of Hahnenkamm-Sonnenrast' });
const AUTO = st('geosphere', '118', 'Kitzbühel', 772, 47.4439, 12.3892, 'auto', { fr: 'à Kitzbühel', en: 'at Kitzbühel' }, { fr: 'de Kitzbühel', en: 'of Kitzbühel' });

export const RESORTS = {
  'kitzski': {
    id: 'kitzski', name: 'KitzSki', app: 'KitzSki Météo',
    at: { fr: 'à KitzSki', en: 'at KitzSki' }, of: { fr: 'de KitzSki', en: 'of KitzSki' },
    region: { fr: 'Tyrol, Autriche', en: 'Tyrol, Austria' },
    nivo: NIVO, auto: AUTO, stations: [NIVO, AUTO],
    lat: 47.4464, lon: 12.3911, elev: 761,
    base: { z: 761, name: 'Kitzbühel' },
    top: { z: 1992, at: [47.3209, 12.3485], name: 'Zweitausender' },
    low: { z: 761, name: 'Kitzbühel' },
    levels: [
      { z: 761, fr: 'Kitzbühel', en: 'Kitzbühel' },
      { z: 1265, fr: 'Gaisberg', en: 'Gaisberg' },
      { z: 1607, fr: 'Bärenbadkogel', en: 'Bärenbadkogel' },
      { z: 1992, fr: 'Zweitausender', en: 'Zweitausender' },
    ],
    map: { center: [12.365, 47.39], zoom: 11.1 },
    resortPage: { fr: 'https://www.kitzski.at/', en: 'https://www.kitzski.at/' },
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
    { src: 'geosphere', id: '118', name: 'Kitzbühel', elev: 772, lat: 47.4439, lon: 12.3892 },
    { src: 'geosphere', id: '12203', name: 'Kitzbühel', elev: 772, lat: 47.4439, lon: 12.3892 },
    { src: 'geosphere', id: '195', name: 'Mittersill', elev: 783, lat: 47.2792, lon: 12.4958 },
    { src: 'geosphere', id: '12231', name: 'Mittersill', elev: 783, lat: 47.2792, lon: 12.4958 },
    { src: 'tirol', id: 'kitzbuehler_horn', name: 'Kitzbüheler Horn', elev: 1710, lat: 47.46457, lon: 12.43678 },
    { src: 'tirol', id: 'hochhoerndl', name: 'Hochhörndl', elev: 1769, lat: 47.4253, lon: 12.5589 },
    { src: 'tirol', id: 'fieberbrunn_reckmoos', name: 'Fieberbrunn-Reckmoos', elev: 1379, lat: 47.43824, lon: 12.56301 },
  ],
  bounds: [[12.15, 47.215], [12.59, 47.561]],
  places: [
    { name: 'Kitzbühel', lat: 47.4464, lon: 12.3911, z: 761, kind: 'village' },
    { name: 'Jochberg', lat: 47.2931, lon: 12.4248, z: 1010, kind: 'village' },
    { name: 'Gaisberg', lat: 47.4337, lon: 12.3002, z: 1265, kind: 'hamlet' },
    { name: 'Bärenbadkogel', lat: 47.3474, lon: 12.3905, z: 1607, kind: 'hamlet' },
    { name: 'Zweitausender', lat: 47.3209, lon: 12.3485, z: 1992, kind: 'peak' },
  ],
};

export const MF = null;
export const cams = () => [];
