// Ski Arlberg (Tyrol, Austria): written by .work/at/austria20.mjs (2026-12-09) from a hand-written spec
// (rough box, sectors, villages, operator, neighbours) and open lookups: box and lift tops from OpenStreetMap, village
// positions from OSM place nodes, elevations BEV ALS DTM, GeoSphere Austria stations (recent temperature and snow depth
// checked), EAWS micro-region of the avalanche bulletin at the village.
export const DOMAIN = { id: 'ski-arlberg', name: 'Ski Arlberg', country: 'AT', region: { fr: 'Tyrol, Autriche', en: 'Tyrol, Austria' },
  at: { fr: 'à Ski Arlberg', en: 'at Ski Arlberg' }, of: { fr: 'de Ski Arlberg', en: 'of Ski Arlberg' }, mapLabel: 'Relief de Ski Arlberg',
  credits: { fr: 'Stations <a href="https://data.hub.geosphere.at/" target="_blank" rel="noopener">GeoSphere Austria</a>, données ouvertes · <a href="https://data.tirol.gv.at/" target="_blank" rel="noopener">Datenquelle: Land Tirol - data.tirol.gv.at</a> (CC BY 4.0)',
    en: '<a href="https://data.hub.geosphere.at/" target="_blank" rel="noopener">GeoSphere Austria</a> stations, open data · <a href="https://data.tirol.gv.at/" target="_blank" rel="noopener">Datenquelle: Land Tirol - data.tirol.gv.at</a> (CC BY 4.0)' },
  // box of the OpenStreetMap runs and lifts (0.5-99.5 % of their vertices, +800 m), widened to every built run (+0.005°)
  bbox: { s: 47.092, w: 10.073, n: 47.276, e: 10.3 },
  snowAoi: [10.073, 47.092, 10.3, 47.276],
  // no resort report: Austria has no open resort snow-report feed
  runs: {
    CHAIN: ["Stallmähder-Fang|blue", "Schöniplätz|blue", "Sunnamahd|blue", "Muggengrat - Zürsersee|blue", "Hexenboden Direkte|red", "Spielboden|blue", "Seekopf Standard|blue"],
    KEEP: {},
    // neighbouring ski areas whose OSM outline lies inside the box
    OTHER_AREAS: /sonnenkopf|klösterle/i,
    EXCLUDE_NAMES: /klösterle/i, // Sonnenkopf (not lift-linked); unnamed OSM runs are kept, shown as links
    SECTOR_OF: {},
    RESORTS: [
      { id: 'st-anton', name: 'St. Anton – St. Christoph – Stuben', ref: [10.24, 47.14], village: [10.2664, 47.1289] },
      { id: 'lech-zuers', name: 'Lech – Zürs', ref: [10.16, 47.19], village: [10.1401, 47.2091] },
      { id: 'warth-schroecken', name: 'Warth – Schröcken', ref: [10.16, 47.26], village: [10.1833, 47.2582] },
    ],
    OFFICIAL: null, // no Lumiplan map in Austria: OpenStreetMap alone
    MELT_POINT: [10.19, 47.188],
  },
  runsApp: {
    unit: 'sector', center: [10.19, 47.188], zoom: 11.3,
    official: { open: 'https://www.skiarlberg.at/en/live-info/cable-cars-lifts', url: 'https://www.skiarlberg.at/', host: 'skiarlberg.at', of: { fr: 'de Ski Arlberg', en: 'Ski Arlberg' } },
    short: {'st-anton':'St. Anton','lech-zuers':'Lech','warth-schroecken':'Warth'},
    kicker: { fr: 'Ski Arlberg en chiffres', en: 'Ski Arlberg in numbers' },
    lead: { fr: 'Longueur, dénivelé, pente, soleil, neige : chaque piste de Ski Arlberg, calculée à partir du relief laser ALS du BEV et de la carte OpenStreetMap. Touchez une piste sur la carte pour ouvrir sa fiche.',
      en: 'Length, drop, slope, sun, snow: every run of Ski Arlberg, computed from the BEV’s ALS laser terrain and the OpenStreetMap map. Tap a run on the map to open its card.' },
    unitsNote: { fr: 'St. Anton – St. Christoph – Stuben, Lech – Zürs et Warth – Schröcken', en: 'St. Anton – St. Christoph – Stuben, Lech – Zürs and Warth – Schröcken' },
    weather: { fr: 'Neige & météo à Ski Arlberg', en: 'Snow & weather at Ski Arlberg' },
    calib: { fr: 'calée sur Les Sybelles (même méthode)', en: 'calibrated on Les Sybelles (same method)' },
  },
};

const st = (src, id, name, elev, lat, lon, kind, at, of, short) => ({ src, id, name, short: short || name, elev, lat, lon, kind, at, of });
// nivo: GeoSphere Galzig (2079 m, 7.2 km from the box centre); auto: GeoSphere St.Anton am Arlberg (1304 m, 0.3 km from the village)
const NIVO = st('geosphere', '14305', 'Galzig', 2079, 47.1297, 10.2303, 'nivo', { fr: 'à Galzig', en: 'at Galzig' }, { fr: 'de Galzig', en: 'of Galzig' });
const AUTO = st('geosphere', '119', 'St.Anton am Arlberg', 1304, 47.1314, 10.2667, 'auto', { fr: 'à St.Anton am Arlberg', en: 'at St.Anton am Arlberg' }, { fr: 'de St.Anton am Arlberg', en: 'of St.Anton am Arlberg' });

export const RESORTS = {
  'ski-arlberg': {
    id: 'ski-arlberg', name: 'Ski Arlberg', app: 'Ski Arlberg Météo',
    at: { fr: 'à Ski Arlberg', en: 'at Ski Arlberg' }, of: { fr: 'de Ski Arlberg', en: 'of Ski Arlberg' },
    region: { fr: 'Tyrol, Autriche', en: 'Tyrol, Austria' },
    nivo: NIVO, auto: AUTO, stations: [NIVO, AUTO],
    lat: 47.1289, lon: 10.2664, elev: 1291,
    base: { z: 1291, name: 'St. Anton am Arlberg' },
    top: { z: 2807, at: [47.1576, 10.2130], name: 'Valluga' },
    low: { z: 1291, name: 'St. Anton am Arlberg' },
    levels: [
      { z: 1291, fr: 'St. Anton am Arlberg', en: 'St. Anton am Arlberg' },
      { z: 1808, fr: 'Ski-Schaukel-Falken', en: 'Ski-Schaukel-Falken' },
      { z: 2243, fr: 'Hexenboden', en: 'Hexenboden' },
      { z: 2807, fr: 'Valluga', en: 'Valluga' },
    ],
    map: { center: [10.19, 47.188], zoom: 11.2 },
    resortPage: { fr: 'https://www.skiarlberg.at/', en: 'https://www.skiarlberg.at/' },
    // EAWS avalanche bulletin (Lawinenwarndienst Tirol), micro-region AT-07-07 "Lechtaler Alpen West" at the village
    ava: { fr: 'région Lechtaler Alpen West', en: 'Lechtaler Alpen West region', region: 'AT-07-07', provider: 'eaws', service: 'Lawinenwarndienst Tirol', url: 'https://lawinen.report/' },
    avaMassif: null,
    dataDir: '',
  },
};

export const COMMON = {
  nivo: NIVO, auto: AUTO,
  stations: [NIVO, AUTO],
  // snow-depth stations for the snowpack calibration
  snowStations: [
    { src: 'geosphere', id: '14305', name: 'Galzig', elev: 2079, lat: 47.1297, lon: 10.2303 },
    { src: 'geosphere', id: '11305', name: 'Warth', elev: 1478, lat: 47.2558, lon: 10.1861 },
    { src: 'geosphere', id: '119', name: 'St.Anton am Arlberg', elev: 1304, lat: 47.1314, lon: 10.2667 },
    { src: 'geosphere', id: '14302', name: 'St. Anton am Arlberg', elev: 1304, lat: 47.1314, lon: 10.2667 },
    { src: 'geosphere', id: '14311', name: 'Langen am Arlberg', elev: 1221, lat: 47.1317, lon: 10.1233 },
    { src: 'tirol', id: 'gampberg', name: 'Gampberg', elev: 2153, lat: 47.11174, lon: 10.27135 },
    { src: 'tirol', id: 'kapall', name: 'Kapall', elev: 2098, lat: 47.14749, lon: 10.25878 },
    { src: 'tirol', id: 'ulmerhuette', name: 'Ulmerhütte', elev: 2205, lat: 47.14702, lon: 10.21192 },
    { src: 'tirol', id: 'rendl', name: 'Rendl Riffel 1', elev: 1895, lat: 47.07774, lon: 10.2662 },
    { src: 'tirol', id: 'dias', name: 'Dias', elev: 2380, lat: 47.07911, lon: 10.34524 },
    { src: 'tirol', id: 'kappl', name: 'Kappl Sinsenergampen', elev: 2012, lat: 47.06064, lon: 10.34034 },
    { src: 'tirol', id: 'kappl_spidur_alpe', name: 'Kappl Spidur Alpe', elev: 2205, lat: 47.09232, lon: 10.4119 },
    { src: 'tirol', id: 'pischgraben', name: 'Pischgraben', elev: 2292, lat: 47.0182, lon: 10.26762 },
  ],
  bounds: [[9.953, 47.012], [10.42, 47.356]],
  places: [
    { name: 'St. Anton am Arlberg', lat: 47.1289, lon: 10.2664, z: 1291, kind: 'village' },
    { name: 'Lech', lat: 47.2091, lon: 10.1401, z: 1445, kind: 'village' },
    { name: 'Warth', lat: 47.2582, lon: 10.1833, z: 1488, kind: 'village' },
    { name: 'Ski-Schaukel-Falken', lat: 47.2587, lon: 10.1167, z: 1808, kind: 'hamlet' },
    { name: 'Hexenboden', lat: 47.1702, lon: 10.1824, z: 2243, kind: 'hamlet' },
    { name: 'Valluga', lat: 47.1576, lon: 10.213, z: 2807, kind: 'peak' },
  ],
};

export const MF = null;
export const cams = () => [];
