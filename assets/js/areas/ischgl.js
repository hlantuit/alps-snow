// Silvretta Arena Ischgl – Samnaun (Tyrol, Austria): written by .work/at/austria20.mjs (2026-12-09) from a hand-written spec
// (rough box, sectors, villages, operator, neighbours) and open lookups: box and lift tops from OpenStreetMap, village
// positions from OSM place nodes, elevations BEV ALS DTM, GeoSphere Austria stations (recent temperature and snow depth
// checked), EAWS micro-region of the avalanche bulletin at the village.
export const DOMAIN = { id: 'ischgl', name: 'Silvretta Arena Ischgl – Samnaun', country: 'AT', region: { fr: 'Tyrol, Autriche', en: 'Tyrol, Austria' },
  at: { fr: 'à Silvretta Arena Ischgl – Samnaun', en: 'at Silvretta Arena Ischgl – Samnaun' }, of: { fr: 'de Silvretta Arena Ischgl – Samnaun', en: 'of Silvretta Arena Ischgl – Samnaun' }, mapLabel: 'Relief de Silvretta Arena Ischgl – Samnaun',
  credits: { fr: 'Stations <a href="https://data.hub.geosphere.at/" target="_blank" rel="noopener">GeoSphere Austria</a> et <a href="https://www.slf.ch/" target="_blank" rel="noopener">SLF</a>, données ouvertes · <a href="https://data.tirol.gv.at/" target="_blank" rel="noopener">Datenquelle: Land Tirol - data.tirol.gv.at</a> (CC BY 4.0)',
    en: '<a href="https://data.hub.geosphere.at/" target="_blank" rel="noopener">GeoSphere Austria</a> and <a href="https://www.slf.ch/" target="_blank" rel="noopener">SLF</a> stations, open data · <a href="https://data.tirol.gv.at/" target="_blank" rel="noopener">Datenquelle: Land Tirol - data.tirol.gv.at</a> (CC BY 4.0)' },
  // box of the OpenStreetMap runs and lifts (0.5-99.5 % of their vertices, +800 m), widened to every built run (+0.005°)
  bbox: { s: 46.917, w: 10.274, n: 47.02, e: 10.41 },
  snowAoi: [10.274, 46.917, 10.41, 47.02],
  // no resort report: Austria has no open resort snow-report feed
  runs: {
    KEEP: {},
    // neighbouring ski areas whose OSM outline lies inside the box
    OTHER_AREAS: /galtür|kappl|^see$/i,
    EXCLUDE_NAMES: /(?!)/, // keep unnamed OSM runs: shown as links
    SECTOR_OF: {},
    RESORTS: [
      { id: 'ischgl', name: 'Ischgl – Idalp', ref: [10.3, 46.98], village: [10.2913, 47.012] },
      { id: 'samnaun', name: 'Samnaun', ref: [10.36, 46.94], village: [10.3601, 46.9442] },
    ],
    OFFICIAL: null, // no Lumiplan map in Austria: OpenStreetMap alone
    MELT_POINT: [10.337, 46.969],
  },
  runsApp: {
    unit: 'sector', center: [10.337, 46.969], zoom: 12,
    official: { open: 'https://www.ischgl.com/en/winter/silvretta-arena/open-facilities', url: 'https://www.ischgl.com/', host: 'ischgl.com', of: { fr: 'de Silvretta Arena Ischgl – Samnaun', en: 'Silvretta Arena Ischgl – Samnaun' } },
    short: {ischgl:'Ischgl',samnaun:'Samnaun'},
    kicker: { fr: 'Silvretta Arena Ischgl – Samnaun en chiffres', en: 'Silvretta Arena Ischgl – Samnaun in numbers' },
    lead: { fr: 'Longueur, dénivelé, pente, soleil, neige : chaque piste de Silvretta Arena Ischgl – Samnaun, calculée à partir du relief laser ALS du BEV et de la carte OpenStreetMap. Touchez une piste sur la carte pour ouvrir sa fiche.',
      en: 'Length, drop, slope, sun, snow: every run of Silvretta Arena Ischgl – Samnaun, computed from the BEV’s ALS laser terrain and the OpenStreetMap map. Tap a run on the map to open its card.' },
    unitsNote: { fr: 'Ischgl – Idalp et Samnaun', en: 'Ischgl – Idalp and Samnaun' },
    weather: { fr: 'Neige & météo à Silvretta Arena Ischgl – Samnaun', en: 'Snow & weather at Silvretta Arena Ischgl – Samnaun' },
    calib: { fr: 'calée sur Les Sybelles (même méthode)', en: 'calibrated on Les Sybelles (same method)' },
  },
};

const st = (src, id, name, elev, lat, lon, kind, at, of, short) => ({ src, id, name, short: short || name, elev, lat, lon, kind, at, of });
// nivo: GeoSphere Galzig (2079 m, 19.7 km from the box centre); auto: GeoSphere Galtür (1587 m, 9.4 km from the village)
const NIVO = st('geosphere', '14305', 'Galzig', 2079, 47.1297, 10.2303, 'nivo', { fr: 'à Galzig', en: 'at Galzig' }, { fr: 'de Galzig', en: 'of Galzig' });
const AUTO = st('geosphere', '28', 'Galtür', 1587, 46.9681, 10.1856, 'auto', { fr: 'à Galtür', en: 'at Galtür' }, { fr: 'de Galtür', en: 'of Galtür' });

export const RESORTS = {
  'ischgl': {
    id: 'ischgl', name: 'Silvretta Arena Ischgl – Samnaun', app: 'Silvretta Arena Ischgl – Samnaun Météo',
    at: { fr: 'à Silvretta Arena Ischgl – Samnaun', en: 'at Silvretta Arena Ischgl – Samnaun' }, of: { fr: 'de Silvretta Arena Ischgl – Samnaun', en: 'of Silvretta Arena Ischgl – Samnaun' },
    region: { fr: 'Tyrol, Autriche', en: 'Tyrol, Austria' },
    nivo: NIVO, auto: AUTO, stations: [NIVO, AUTO],
    lat: 47.012, lon: 10.2913, elev: 1377,
    base: { z: 1377, name: 'Ischgl' },
    top: { z: 2868, at: [46.9701, 10.3342], name: 'Greitspitze' },
    low: { z: 1377, name: 'Ischgl' },
    levels: [
      { z: 1377, fr: 'Ischgl', en: 'Ischgl' },
      { z: 2490, fr: 'Alp Trider Sattel', en: 'Alp Trider Sattel' },
      { z: 2868, fr: 'Greitspitze', en: 'Greitspitze' },
    ],
    map: { center: [10.337, 46.969], zoom: 11.9 },
    resortPage: { fr: 'https://www.ischgl.com/', en: 'https://www.ischgl.com/' },
    // EAWS avalanche bulletin (Lawinenwarndienst Tirol), micro-region AT-07-12 "Silvretta Ost" at the village
    ava: { fr: 'région Silvretta Ost', en: 'Silvretta Ost region', region: 'AT-07-12', provider: 'eaws', service: 'Lawinenwarndienst Tirol', url: 'https://lawinen.report/' },
    avaMassif: null,
    dataDir: '',
  },
};

export const COMMON = {
  nivo: NIVO, auto: AUTO,
  stations: [NIVO, AUTO],
  // snow-depth stations for the snowpack calibration
  snowStations: [
    // across the border, where the nearest measurements are (the own country's stations are in another snow climate)
    { src: 'slf', id: 'SMN2', name: 'Ravaischer Salaas', elev: 2512, lat: 46.9564, lon: 10.3383 },
    { src: 'slf', id: 'VIN2', name: 'Alpetta', elev: 2729, lat: 46.9318, lon: 10.4428 },
    { src: 'geosphere', id: '14305', name: 'Galzig', elev: 2079, lat: 47.1297, lon: 10.2303 },
    { src: 'geosphere', id: '121', name: 'Nauders', elev: 1330, lat: 46.8911, lon: 10.4969 },
    { src: 'geosphere', id: '17102', name: 'Nauders', elev: 1330, lat: 46.8911, lon: 10.4969 },
    { src: 'geosphere', id: '119', name: 'St.Anton am Arlberg', elev: 1304, lat: 47.1314, lon: 10.2667 },
    { src: 'geosphere', id: '14302', name: 'St. Anton am Arlberg', elev: 1304, lat: 47.1314, lon: 10.2667 },
    { src: 'tirol', id: 'pischgraben', name: 'Pischgraben', elev: 2292, lat: 47.0182, lon: 10.26762 },
    { src: 'tirol', id: 'nachtweide', name: 'Nachtweide', elev: 2030, lat: 46.98262, lon: 10.30615 },
    { src: 'tirol', id: 'kappl', name: 'Kappl Sinsenergampen', elev: 2012, lat: 47.06064, lon: 10.34034 },
    { src: 'tirol', id: 'amadamsberg', name: 'Am Adamsberg', elev: 2303, lat: 46.98853, lon: 10.19871 },
    { src: 'tirol', id: 'rendl', name: 'Rendl Riffel 1', elev: 1895, lat: 47.07774, lon: 10.2662 },
    { src: 'tirol', id: 'predigberg', name: 'Predigberg', elev: 2354, lat: 46.96349, lon: 10.2165 },
    { src: 'tirol', id: 'adamsberg', name: 'Adamsberg', elev: 2431, lat: 46.98478, lon: 10.19016 },
    { src: 'tirol', id: 'dias', name: 'Dias', elev: 2380, lat: 47.07911, lon: 10.34524 },
  ],
  bounds: [[10.154, 46.837], [10.53, 47.1]],
  places: [
    { name: 'Ischgl', lat: 47.012, lon: 10.2913, z: 1377, kind: 'village' },
    { name: 'Samnaun-Dorf', lat: 46.9442, lon: 10.3601, z: 1840, kind: 'village' },
    { name: 'Alp Trider Sattel', lat: 46.97, lon: 10.3663, z: 2490, kind: 'hamlet' },
    { name: 'Greitspitze', lat: 46.9701, lon: 10.3342, z: 2868, kind: 'peak' },
  ],
};

export const MF = null;
export const cams = () => [];
