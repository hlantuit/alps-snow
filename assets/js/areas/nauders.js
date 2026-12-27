// Nauders (Tyrol, Austria): written by .work/at/austria20.mjs (2026-12-10) from a hand-written spec
// (rough box, sectors, villages, operator, neighbours) and open lookups: box and lift tops from OpenStreetMap, village
// positions from OSM place nodes, elevations BEV ALS DTM, GeoSphere Austria stations (recent temperature and snow depth
// checked), EAWS micro-region of the avalanche bulletin at the village.
export const DOMAIN = { id: 'nauders', name: 'Nauders', country: 'AT', region: { fr: 'Tyrol, Autriche', en: 'Tyrol, Austria' },
  at: { fr: 'à Nauders', en: 'at Nauders' }, of: { fr: 'de Nauders', en: 'of Nauders' }, mapLabel: 'Relief de Nauders',
  credits: { fr: 'Stations <a href="https://data.hub.geosphere.at/" target="_blank" rel="noopener">GeoSphere Austria</a> et <a href="https://www.slf.ch/" target="_blank" rel="noopener">SLF</a>, données ouvertes · <a href="https://data.tirol.gv.at/" target="_blank" rel="noopener">Datenquelle: Land Tirol - data.tirol.gv.at</a> (CC BY 4.0)',
    en: '<a href="https://data.hub.geosphere.at/" target="_blank" rel="noopener">GeoSphere Austria</a> and <a href="https://www.slf.ch/" target="_blank" rel="noopener">SLF</a> stations, open data · <a href="https://data.tirol.gv.at/" target="_blank" rel="noopener">Datenquelle: Land Tirol - data.tirol.gv.at</a> (CC BY 4.0)' },
  // box of the OpenStreetMap runs and lifts (0.5-99.5 % of their vertices, +800 m)
  bbox: { s: 46.81, w: 10.485, n: 46.9, e: 10.57 },
  snowAoi: [10.485, 46.81, 10.57, 46.9],
  // no resort report: Austria has no open resort snow-report feed
  runs: {
    KEEP: {},
    // neighbouring ski areas whose OSM outline lies inside the box
    OTHER_AREAS: /schöneben|haideralm|^reschen|watles|belpiano|malga san valentino/i,
    EXCLUDE_NAMES: /(?!)/, // keep unnamed OSM runs: shown as links
    SECTOR_OF: {},
    RESORTS: [
      { id: 'nauders', name: 'Bergkastel – Nauders', ref: [10.5, 46.88], village: [10.5026, 46.8918] },
    ],
    OFFICIAL: null, // no Lumiplan map in Austria: OpenStreetMap alone
    MELT_POINT: [10.528, 46.855],
  },
  runsApp: {
    unit: 'sector', center: [10.528, 46.855], zoom: 12.2,
    official: { open: 'https://www.nauders.com/de/Aktuelles/Anlagen-Nauders', url: 'https://www.nauders.com/', host: 'nauders.com', of: { fr: 'de Nauders', en: 'Nauders' } },
    short: {nauders:'Bergkastel'},
    kicker: { fr: 'Nauders en chiffres', en: 'Nauders in numbers' },
    lead: { fr: 'Longueur, dénivelé, pente, soleil, neige : chaque piste de Nauders, calculée à partir du relief laser ALS du BEV et de la carte OpenStreetMap. Touchez une piste sur la carte pour ouvrir sa fiche.',
      en: 'Length, drop, slope, sun, snow: every run of Nauders, computed from the BEV’s ALS laser terrain and the OpenStreetMap map. Tap a run on the map to open its card.' },
    unitsNote: { fr: 'Bergkastel – Nauders', en: 'Bergkastel – Nauders' },
    weather: { fr: 'Neige & météo à Nauders', en: 'Snow & weather at Nauders' },
    calib: { fr: 'calée sur Les Sybelles (même méthode)', en: 'calibrated on Les Sybelles (same method)' },
  },
};

const st = (src, id, name, elev, lat, lon, kind, at, of, short) => ({ src, id, name, short: short || name, elev, lat, lon, kind, at, of });
// nivo: GeoSphere Nauders (1330 m, 4.6 km from the box centre); auto: GeoSphere Nauders (1330 m, 0.4 km from the village)
const NIVO = st('geosphere', '121', 'Nauders', 1330, 46.8911, 10.4969, 'nivo', { fr: 'à Nauders', en: 'at Nauders' }, { fr: 'de Nauders', en: 'of Nauders' });
const AUTO = st('geosphere', '121', 'Nauders', 1330, 46.8911, 10.4969, 'auto', { fr: 'à Nauders', en: 'at Nauders' }, { fr: 'de Nauders', en: 'of Nauders' });

export const RESORTS = {
  'nauders': {
    id: 'nauders', name: 'Nauders', app: 'Nauders Météo',
    at: { fr: 'à Nauders', en: 'at Nauders' }, of: { fr: 'de Nauders', en: 'of Nauders' },
    region: { fr: 'Tyrol, Autriche', en: 'Tyrol, Austria' },
    nivo: NIVO, auto: AUTO, stations: [AUTO],
    lat: 46.8918, lon: 10.5026, elev: 1367,
    base: { z: 1367, name: 'Nauders' },
    top: { z: 2658, at: [46.8886, 10.5703], name: 'Nauders' },
    low: { z: 1367, name: 'Nauders' },
    levels: [
      { z: 1367, fr: 'Nauders', en: 'Nauders' },
      { z: 2658, fr: 'Nauders', en: 'Nauders' },
    ],
    map: { center: [10.528, 46.855], zoom: 12.1 },
    resortPage: { fr: 'https://www.nauders.com/', en: 'https://www.nauders.com/' },
    // EAWS avalanche bulletin (Lawinenwarndienst Tirol), micro-region AT-07-19 "Glockturmgruppe" at the village
    ava: { fr: 'région Glockturmgruppe', en: 'Glockturmgruppe region', region: 'AT-07-19', provider: 'eaws', service: 'Lawinenwarndienst Tirol', url: 'https://lawinen.report/' },
    avaMassif: null,
    dataDir: '',
  },
};

export const COMMON = {
  nivo: NIVO, auto: AUTO,
  stations: [AUTO],
  // snow-depth stations for the snowpack calibration
  snowStations: [
    // across the border, where the nearest measurements are (the own country's stations are in another snow climate)
    { src: 'slf', id: 'SMN2', name: 'Ravaischer Salaas', elev: 2512, lat: 46.9564, lon: 10.3383 },
    { src: 'slf', id: 'VIN2', name: 'Alpetta', elev: 2729, lat: 46.9318, lon: 10.4428 },
    { src: 'geosphere', id: '121', name: 'Nauders', elev: 1330, lat: 46.8911, lon: 10.4969 },
    { src: 'geosphere', id: '17102', name: 'Nauders', elev: 1330, lat: 46.8911, lon: 10.4969 },
    { src: 'tirol', id: 'gamoarbach', name: 'Gamoarbach', elev: 2581, lat: 46.90194, lon: 10.55477 },
    { src: 'tirol', id: 'nauders_ganderbild', name: 'Nauders Ganderbild', elev: 2150, lat: 46.86322, lon: 10.54434 },
    { src: 'tirol', id: 'valdafur', name: 'Valdafur', elev: 2500, lat: 46.89163, lon: 10.5659 },
    { src: 'tirol', id: 'spiss', name: 'Spiss', elev: 1675, lat: 46.96034, lon: 10.42738 },
    { src: 'tirol', id: 'serfaus', name: 'Serfaus Masner', elev: 2491, lat: 47.02011, lon: 10.48848 },
  ],
  bounds: [[10.365, 46.73], [10.69, 46.98]],
  places: [
    { name: 'Nauders', lat: 46.8918, lon: 10.5026, z: 1367, kind: 'village' },
  ],
};

export const MF = null;
export const cams = () => [];
