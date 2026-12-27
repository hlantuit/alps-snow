// Kappl (Tyrol, Austria): written by .work/at/austria20.mjs (2026-12-15) from a hand-written spec
// (rough box, sectors, villages, operator, neighbours) and open lookups: box and lift tops from OpenStreetMap, village
// positions from OSM place nodes, elevations BEV ALS DTM, GeoSphere Austria stations (recent temperature and snow depth
// checked), EAWS micro-region of the avalanche bulletin at the village.
export const DOMAIN = { id: 'kappl', name: 'Kappl', country: 'AT', region: { fr: 'Tyrol, Autriche', en: 'Tyrol, Austria' },
  at: { fr: 'à Kappl', en: 'at Kappl' }, of: { fr: 'de Kappl', en: 'of Kappl' }, mapLabel: 'Relief de Kappl',
  credits: { fr: 'Stations <a href="https://data.hub.geosphere.at/" target="_blank" rel="noopener">GeoSphere Austria</a> et <a href="https://www.slf.ch/" target="_blank" rel="noopener">SLF</a>, données ouvertes · <a href="https://data.tirol.gv.at/" target="_blank" rel="noopener">Datenquelle: Land Tirol - data.tirol.gv.at</a> (CC BY 4.0)',
    en: '<a href="https://data.hub.geosphere.at/" target="_blank" rel="noopener">GeoSphere Austria</a> and <a href="https://www.slf.ch/" target="_blank" rel="noopener">SLF</a> stations, open data · <a href="https://data.tirol.gv.at/" target="_blank" rel="noopener">Datenquelle: Land Tirol - data.tirol.gv.at</a> (CC BY 4.0)' },
  // box of the OpenStreetMap runs and lifts (0.5-99.5 % of their vertices, +800 m)
  bbox: { s: 47.052, w: 10.327, n: 47.096, e: 10.391 },
  snowAoi: [10.327, 47.052, 10.391, 47.096],
  // no resort report: Austria has no open resort snow-report feed
  runs: {
    KEEP: {},
    // neighbouring ski areas whose OSM outline lies inside the box
    OTHER_AREAS: /^see$|see im paznaun|medrig|ischgl|galtür|arlberg|st. anton/i,
    EXCLUDE_NAMES: /(?!)/, // keep unnamed OSM runs: shown as links
    UNNAMED_AS_RUNS: true, // OSM names half of the km or less here: the unnamed coloured ways are runs
    SECTOR_OF: {},
    RESORTS: [
      { id: 'kappl', name: 'Dias – Alblittkopf', ref: [10.37, 47.07], village: [10.3755, 47.0634] },
    ],
    OFFICIAL: null, // no Lumiplan map in Austria: OpenStreetMap alone
    MELT_POINT: [10.359, 47.074],
  },
  runsApp: {
    unit: 'sector', center: [10.359, 47.074], zoom: 13.3,
    official: { open: 'https://www.kappl-see.com/en/winter/ski-area/open-facilities', url: 'https://www.kappl-see.com/', host: 'kappl-see.com', of: { fr: 'de Kappl', en: 'Kappl' } },
    short: {kappl:'Dias'},
    kicker: { fr: 'Kappl en chiffres', en: 'Kappl in numbers' },
    lead: { fr: 'Longueur, dénivelé, pente, soleil, neige : chaque piste de Kappl, calculée à partir du relief laser ALS du BEV et de la carte OpenStreetMap. Touchez une piste sur la carte pour ouvrir sa fiche.',
      en: 'Length, drop, slope, sun, snow: every run of Kappl, computed from the BEV’s ALS laser terrain and the OpenStreetMap map. Tap a run on the map to open its card.' },
    unitsNote: { fr: 'Dias – Alblittkopf', en: 'Dias – Alblittkopf' },
    weather: { fr: 'Neige & météo à Kappl', en: 'Snow & weather at Kappl' },
    calib: { fr: 'calée sur Les Sybelles (même méthode)', en: 'calibrated on Les Sybelles (same method)' },
  },
};

const st = (src, id, name, elev, lat, lon, kind, at, of, short) => ({ src, id, name, short: short || name, elev, lat, lon, kind, at, of });
// nivo: GeoSphere Galzig (2079 m, 11.5 km from the box centre); auto: GeoSphere Galtür (1587 m, 17.9 km from the village)
const NIVO = st('geosphere', '14305', 'Galzig', 2079, 47.1297, 10.2303, 'nivo', { fr: 'à Galzig', en: 'at Galzig' }, { fr: 'de Galzig', en: 'of Galzig' });
const AUTO = st('geosphere', '28', 'Galtür', 1587, 46.9681, 10.1856, 'auto', { fr: 'à Galtür', en: 'at Galtür' }, { fr: 'de Galtür', en: 'of Galtür' });

export const RESORTS = {
  'kappl': {
    id: 'kappl', name: 'Kappl', app: 'Kappl Météo',
    at: { fr: 'à Kappl', en: 'at Kappl' }, of: { fr: 'de Kappl', en: 'of Kappl' },
    region: { fr: 'Tyrol, Autriche', en: 'Tyrol, Austria' },
    nivo: NIVO, auto: AUTO, stations: [NIVO, AUTO],
    lat: 47.0634, lon: 10.3755, elev: 1261,
    base: { z: 1261, name: 'Kappl' },
    top: { z: 2639, at: [47.0846, 10.3386], name: 'Alblittköpfe' },
    low: { z: 1261, name: 'Kappl' },
    levels: [
      { z: 1261, fr: 'Kappl', en: 'Kappl' },
      { z: 2306, fr: 'Gongall', en: 'Gongall' },
      { z: 2639, fr: 'Alblittköpfe', en: 'Alblittköpfe' },
    ],
    map: { center: [10.359, 47.074], zoom: 13.2 },
    resortPage: { fr: 'https://www.kappl-see.com/', en: 'https://www.kappl-see.com/' },
    // EAWS avalanche bulletin (Lawinenwarndienst Tirol), micro-region AT-07-11 "Verwallgruppe Ost" at the village
    ava: { fr: 'région Verwallgruppe Ost', en: 'Verwallgruppe Ost region', region: 'AT-07-11', provider: 'eaws', service: 'Lawinenwarndienst Tirol', url: 'https://lawinen.report/' },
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
    { src: 'geosphere', id: '119', name: 'St.Anton am Arlberg', elev: 1304, lat: 47.1314, lon: 10.2667 },
    { src: 'geosphere', id: '14311', name: 'Langen am Arlberg', elev: 1221, lat: 47.1317, lon: 10.1233 },
    { src: 'geosphere', id: '50', name: 'Landeck', elev: 796, lat: 47.1403, lon: 10.5636 },
    { src: 'tirol', id: 'kappl', name: 'Kappl Sinsenergampen', elev: 2012, lat: 47.06064, lon: 10.34034 },
    { src: 'tirol', id: 'dias', name: 'Dias', elev: 2380, lat: 47.07911, lon: 10.34524 },
    { src: 'tirol', id: 'kappl_spidur_alpe', name: 'Kappl Spidur Alpe', elev: 2205, lat: 47.09232, lon: 10.4119 },
    { src: 'tirol', id: 'medrig', name: 'Medrig-Zeinis', elev: 1985, lat: 47.0725, lon: 10.4828 },
    { src: 'tirol', id: 'rendl', name: 'Rendl Riffel 1', elev: 1895, lat: 47.07774, lon: 10.2662 },
    { src: 'tirol', id: 'gampberg', name: 'Gampberg', elev: 2153, lat: 47.11174, lon: 10.27135 },
    { src: 'tirol', id: 'pischgraben', name: 'Pischgraben', elev: 2292, lat: 47.0182, lon: 10.26762 },
    { src: 'tirol', id: 'serfaus', name: 'Serfaus Masner', elev: 2491, lat: 47.02011, lon: 10.48848 },
  ],
  bounds: [[10.207, 46.972], [10.511, 47.176]],
  places: [
    { name: 'Kappl', lat: 47.0634, lon: 10.3755, z: 1261, kind: 'village' },
    { name: 'Gongall', lat: 47.0762, lon: 10.348, z: 2306, kind: 'hamlet' },
    { name: 'Alblittköpfe', lat: 47.0846, lon: 10.3386, z: 2639, kind: 'peak' },
  ],
};

export const MF = null;
export const cams = () => [];
