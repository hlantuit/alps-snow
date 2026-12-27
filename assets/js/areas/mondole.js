// Mondolè Ski – Artesina, Prato Nevoso, Frabosa (Piedmont, Italy): written by .work/it/italy20.mjs (2026-12-10) from a hand-written spec
// (rough box, sectors, villages, operator, neighbours) and open lookups: box and lift tops from OpenStreetMap, village
// positions from OSM place nodes, elevations South Tyrol DTM 2.5 m / TINITALY 10 m, regional weather stations (recent
// temperature and snow depth checked), EAWS micro-region of the avalanche bulletin at the village.
export const DOMAIN = { id: 'mondole', name: 'Mondolè Ski – Artesina, Prato Nevoso, Frabosa', country: 'IT', region: { fr: 'Piémont, Italie', en: 'Piedmont, Italy' },
  at: { fr: 'à Mondolè Ski – Artesina, Prato Nevoso, Frabosa', en: 'at Mondolè Ski – Artesina, Prato Nevoso, Frabosa' }, of: { fr: 'de Mondolè Ski – Artesina, Prato Nevoso, Frabosa', en: 'of Mondolè Ski – Artesina, Prato Nevoso, Frabosa' }, mapLabel: 'Relief de Mondolè Ski – Artesina, Prato Nevoso, Frabosa',
  credits: { fr: 'Stations <a href="https://www.arpa.piemonte.it/" target="_blank" rel="noopener">Arpa Piemonte</a>, données ouvertes',
    en: '<a href="https://www.arpa.piemonte.it/" target="_blank" rel="noopener">Arpa Piemonte</a> stations, open data' },
  // box of the OpenStreetMap runs and lifts (0.5-99.5 % of their vertices, +800 m)
  bbox: { s: 44.22, w: 7.687, n: 44.3, e: 7.822 },
  snowAoi: [7.687, 44.22, 7.822, 44.3],
  // no resort report: no open resort snow-report feed here
  runs: {
    KEEP: {},
    // neighbouring ski areas whose OSM outline lies inside the box
    OTHER_AREAS: /lurisia|san giacomo|garessio|viola/i,
    EXCLUDE_NAMES: /(?!)/, // keep unnamed OSM runs: shown as links
    SECTOR_OF: {},
    RESORTS: [
      { id: 'artesina', name: 'Artesina', ref: [7.75, 44.24], village: [7.7556, 44.2475] },
      { id: 'prato-nevoso', name: 'Prato Nevoso', ref: [7.78, 44.25], village: [7.7856, 44.2553] },
      { id: 'frabosa', name: 'Frabosa Soprana', ref: [7.81, 44.27], village: [7.8066, 44.2878] },
    ],
    OFFICIAL: null, // no Lumiplan map: OpenStreetMap alone
    MELT_POINT: [7.755, 44.26],
  },
  runsApp: {
    unit: 'sector', center: [7.755, 44.26], zoom: 12.2,
    official: { url: 'https://www.mondoleski.it/', host: 'mondoleski.it', of: { fr: 'de Mondolè Ski – Artesina, Prato Nevoso, Frabosa', en: 'Mondolè Ski – Artesina, Prato Nevoso, Frabosa' } },
    short: {artesina:'Artesina','prato-nevoso':'Prato Nevoso',frabosa:'Frabosa Soprana'},
    kicker: { fr: 'Mondolè Ski – Artesina, Prato Nevoso, Frabosa en chiffres', en: 'Mondolè Ski – Artesina, Prato Nevoso, Frabosa in numbers' },
    lead: { fr: 'Longueur, dénivelé, pente, soleil, neige : chaque piste de Mondolè Ski – Artesina, Prato Nevoso, Frabosa, calculée à partir du relief TINITALY de l’INGV (10 m) et de la carte OpenStreetMap. Touchez une piste sur la carte pour ouvrir sa fiche.',
      en: 'Length, drop, slope, sun, snow: every run of Mondolè Ski – Artesina, Prato Nevoso, Frabosa, computed from INGV’s TINITALY terrain (10 m) and the OpenStreetMap map. Tap a run on the map to open its card.' },
    unitsNote: { fr: 'Artesina, Prato Nevoso et Frabosa Soprana', en: 'Artesina, Prato Nevoso and Frabosa Soprana' },
    weather: { fr: 'Neige & météo à Mondolè Ski – Artesina, Prato Nevoso, Frabosa', en: 'Snow & weather at Mondolè Ski – Artesina, Prato Nevoso, Frabosa' },
    calib: { fr: 'calée sur Les Sybelles (même méthode)', en: 'calibrated on Les Sybelles (same method)' },
  },
};

const st = (src, id, name, elev, lat, lon, kind, at, of, short) => ({ src, id, name, short: short || name, elev, lat, lon, kind, at, of });
// nivo: arpap Rifugio Mondovi' (1760 m, 7.8 km from the box centre); auto: arpap Borello (970 m, 6.7 km from the village)
const NIVO = st('arpap', '309', 'Rifugio Mondovi\'', 1760, 44.1917, 7.7322, 'nivo', { fr: 'à Rifugio Mondovi\'', en: 'at Rifugio Mondovi\'' }, { fr: 'de Rifugio Mondovi\'', en: 'of Rifugio Mondovi\'' });
const AUTO = st('arpap', '310', 'Borello', 970, 44.2238, 7.8332, 'auto', { fr: 'à Borello', en: 'at Borello' }, { fr: 'de Borello', en: 'of Borello' });

export const RESORTS = {
  'mondole': {
    id: 'mondole', name: 'Mondolè Ski – Artesina, Prato Nevoso, Frabosa', app: 'Mondolè Ski – Artesina, Prato Nevoso, Frabosa Météo',
    at: { fr: 'à Mondolè Ski – Artesina, Prato Nevoso, Frabosa', en: 'at Mondolè Ski – Artesina, Prato Nevoso, Frabosa' }, of: { fr: 'de Mondolè Ski – Artesina, Prato Nevoso, Frabosa', en: 'of Mondolè Ski – Artesina, Prato Nevoso, Frabosa' },
    region: { fr: 'Piémont, Italie', en: 'Piedmont, Italy' },
    nivo: NIVO, auto: AUTO, stations: [NIVO, AUTO],
    lat: 44.2475, lon: 7.7556, elev: 1291,
    base: { z: 1291, name: 'Artesina' },
    top: { z: 2082, at: [44.2315, 7.7370], name: 'Cima Durand' },
    low: { z: 1291, name: 'Artesina' },
    levels: [
      { z: 1291, fr: 'Artesina', en: 'Artesina' },
      { z: 1624, fr: 'Colletto', en: 'Colletto' },
      { z: 1805, fr: 'Caudano', en: 'Caudano' },
      { z: 2082, fr: 'Cima Durand', en: 'Cima Durand' },
    ],
    map: { center: [7.755, 44.26], zoom: 12.1 },
    resortPage: { fr: 'https://www.mondoleski.it/', en: 'https://www.mondoleski.it/' },
    // EAWS avalanche bulletin (Arpa Piemonte / AINEVA), micro-region IT-21-CN-01 "Valli del Monregalese" at the village
    ava: { fr: 'zone Valli del Monregalese', en: 'Valli del Monregalese zone', region: 'IT-21-CN-01', provider: 'eaws', service: 'Arpa Piemonte / AINEVA', url: 'https://bollettini.aineva.it/' },
    avaMassif: null,
    dataDir: '',
  },
};

export const COMMON = {
  nivo: NIVO, auto: AUTO,
  stations: [NIVO, AUTO],
  // snow-depth stations for the snowpack calibration
  snowStations: [
    { src: 'arpap', id: '309', name: 'Rifugio Mondovi\'', elev: 1760, lat: 44.1917, lon: 7.7322 },
    { src: 'arpap', id: 'S9161', name: 'Ormea - Stanti', elev: 1928, lat: 44.1872, lon: 7.8544 },
    { src: 'arpap', id: 'S4613', name: 'Limone Pancani', elev: 1885, lat: 44.1618, lon: 7.591 },
    { src: 'arpap', id: '360', name: 'Piaggia', elev: 1645, lat: 44.0717, lon: 7.7314 },
    { src: 'arpap', id: '107', name: 'Boves', elev: 579, lat: 44.335, lon: 7.5619 },
  ],
  bounds: [[7.567, 44.14], [7.942, 44.38]],
  places: [
    { name: 'Artesina', lat: 44.2475, lon: 7.7556, z: 1291, kind: 'village' },
    { name: 'Prato Nevoso', lat: 44.2553, lon: 7.7856, z: 1538, kind: 'village' },
    { name: 'Frabosa Soprana', lat: 44.2878, lon: 7.8066, z: 887, kind: 'village' },
    { name: 'Colletto', lat: 44.2419, lon: 7.7682, z: 1624, kind: 'hamlet' },
    { name: 'Caudano', lat: 44.2409, lon: 7.796, z: 1805, kind: 'hamlet' },
    { name: 'Cima Durand', lat: 44.2315, lon: 7.737, z: 2082, kind: 'peak' },
  ],
};

export const MF = null;
export const cams = () => [];
