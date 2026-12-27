// Hochzeiger (Tyrol, Austria): written by .work/at/austria20.mjs (2026-12-12) from a hand-written spec
// (rough box, sectors, villages, operator, neighbours) and open lookups: box and lift tops from OpenStreetMap, village
// positions from OSM place nodes, elevations BEV ALS DTM, GeoSphere Austria stations (recent temperature and snow depth
// checked), EAWS micro-region of the avalanche bulletin at the village.
export const DOMAIN = { id: 'hochzeiger', name: 'Hochzeiger', country: 'AT', region: { fr: 'Tyrol, Autriche', en: 'Tyrol, Austria' },
  at: { fr: 'à Hochzeiger', en: 'at Hochzeiger' }, of: { fr: 'de Hochzeiger', en: 'of Hochzeiger' }, mapLabel: 'Relief de Hochzeiger',
  credits: { fr: 'Stations <a href="https://data.hub.geosphere.at/" target="_blank" rel="noopener">GeoSphere Austria</a>, données ouvertes · <a href="https://data.tirol.gv.at/" target="_blank" rel="noopener">Datenquelle: Land Tirol - data.tirol.gv.at</a> (CC BY 4.0)',
    en: '<a href="https://data.hub.geosphere.at/" target="_blank" rel="noopener">GeoSphere Austria</a> stations, open data · <a href="https://data.tirol.gv.at/" target="_blank" rel="noopener">Datenquelle: Land Tirol - data.tirol.gv.at</a> (CC BY 4.0)' },
  // box of the OpenStreetMap runs and lifts (0.5-99.5 % of their vertices, +800 m)
  bbox: { s: 47.136, w: 10.739, n: 47.2, e: 10.803 },
  snowAoi: [10.739, 47.136, 10.803, 47.2],
  // no resort report: Austria has no open resort snow-report feed
  runs: {
    KEEP: {},
    // neighbouring ski areas whose OSM outline lies inside the box
    OTHER_AREAS: /rifflsee|pitztaler gletscher|venet|hochoetz/i,
    EXCLUDE_NAMES: /(?!)/, // keep unnamed OSM runs: shown as links
    SECTOR_OF: {},
    RESORTS: [
      { id: 'hochzeiger', name: 'Hochzeiger', ref: [10.77, 47.16], village: [10.7469, 47.1512] },
    ],
    OFFICIAL: null, // no Lumiplan map in Austria: OpenStreetMap alone
    MELT_POINT: [10.771, 47.168],
  },
  runsApp: {
    unit: 'sector', center: [10.771, 47.168], zoom: 12.7,
    official: { open: 'https://www.hochzeiger.com/de/liftstatus-hochzeiger.html', url: 'https://www.hochzeiger.com/', host: 'hochzeiger.com', of: { fr: 'de Hochzeiger', en: 'Hochzeiger' } },
    short: {hochzeiger:'Hochzeiger'},
    kicker: { fr: 'Hochzeiger en chiffres', en: 'Hochzeiger in numbers' },
    lead: { fr: 'Longueur, dénivelé, pente, soleil, neige : chaque piste de Hochzeiger, calculée à partir du relief laser ALS du BEV et de la carte OpenStreetMap. Touchez une piste sur la carte pour ouvrir sa fiche.',
      en: 'Length, drop, slope, sun, snow: every run of Hochzeiger, computed from the BEV’s ALS laser terrain and the OpenStreetMap map. Tap a run on the map to open its card.' },
    unitsNote: { fr: 'Hochzeiger', en: 'Hochzeiger' },
    weather: { fr: 'Neige & météo à Hochzeiger', en: 'Snow & weather at Hochzeiger' },
    calib: { fr: 'calée sur Les Sybelles (même méthode)', en: 'calibrated on Les Sybelles (same method)' },
  },
};

const st = (src, id, name, elev, lat, lon, kind, at, of, short) => ({ src, id, name, short: short || name, elev, lat, lon, kind, at, of });
// nivo: GeoSphere Umhausen (1035 m, 12.4 km from the box centre); auto: GeoSphere Umhausen (1035 m, 13.8 km from the village)
const NIVO = st('geosphere', '136', 'Umhausen', 1035, 47.1392, 10.9289, 'nivo', { fr: 'à Umhausen', en: 'at Umhausen' }, { fr: 'd’Umhausen', en: 'of Umhausen' });
const AUTO = st('geosphere', '136', 'Umhausen', 1035, 47.1392, 10.9289, 'auto', { fr: 'à Umhausen', en: 'at Umhausen' }, { fr: 'd’Umhausen', en: 'of Umhausen' });

export const RESORTS = {
  'hochzeiger': {
    id: 'hochzeiger', name: 'Hochzeiger', app: 'Hochzeiger Météo',
    at: { fr: 'à Hochzeiger', en: 'at Hochzeiger' }, of: { fr: 'de Hochzeiger', en: 'of Hochzeiger' },
    region: { fr: 'Tyrol, Autriche', en: 'Tyrol, Austria' },
    nivo: NIVO, auto: AUTO, stations: [AUTO],
    lat: 47.1512, lon: 10.7469, elev: 1136,
    base: { z: 1136, name: 'Jerzens' },
    top: { z: 2482, at: [47.1453, 10.7930], name: 'Hochzeiger 2.5' },
    low: { z: 1136, name: 'Jerzens' },
    levels: [
      { z: 1136, fr: 'Jerzens', en: 'Jerzens' },
      { z: 2482, fr: 'Hochzeiger 2.5', en: 'Hochzeiger 2.5' },
    ],
    map: { center: [10.771, 47.168], zoom: 12.6 },
    resortPage: { fr: 'https://www.hochzeiger.com/', en: 'https://www.hochzeiger.com/' },
    // EAWS avalanche bulletin (Lawinenwarndienst Tirol), micro-region AT-07-14-02 "Kühtai - Geigenkamm" at the village
    ava: { fr: 'région Kühtai - Geigenkamm', en: 'Kühtai - Geigenkamm region', region: 'AT-07-14-02', provider: 'eaws', service: 'Lawinenwarndienst Tirol', url: 'https://lawinen.report/' },
    avaMassif: null,
    dataDir: '',
  },
};

export const COMMON = {
  nivo: NIVO, auto: AUTO,
  stations: [AUTO],
  // snow-depth stations for the snowpack calibration
  snowStations: [
    { src: 'geosphere', id: '136', name: 'Umhausen', elev: 1035, lat: 47.1392, lon: 10.9289 },
    { src: 'geosphere', id: '14631', name: 'Umhausen', elev: 1035, lat: 47.1392, lon: 10.9289 },
    { src: 'geosphere', id: '50', name: 'Landeck', elev: 796, lat: 47.1403, lon: 10.5636 },
    { src: 'geosphere', id: '14403', name: 'Landeck', elev: 796, lat: 47.1403, lon: 10.5636 },
    { src: 'tirol', id: 'burgbach', name: 'Burgbach Mauchele', elev: 2097, lat: 47.1, lon: 10.795 },
    { src: 'tirol', id: 'falkaunsalpe', name: 'Falkaunsalpe', elev: 2038, lat: 47.07149, lon: 10.76282 },
    { src: 'tirol', id: 'hintere_fundusalm', name: 'Hintere Fundusalm', elev: 1960, lat: 47.11516, lon: 10.8905 },
    { src: 'tirol', id: 'imst_obermarkteralm', name: 'Imst-Obermarkter Alm', elev: 1564, lat: 47.2556, lon: 10.68966 },
    { src: 'tirol', id: 'muttekopfhuette', name: 'Muttekopfhütte', elev: 1935, lat: 47.26196, lon: 10.66884 },
    { src: 'tirol', id: 'fiss_hd', name: 'Fiss', elev: 1506, lat: 47.05951, lon: 10.62161 },
    { src: 'tirol', id: 'silberspitze', name: 'Silberspitze', elev: 1941, lat: 47.18467, lon: 10.56625 },
    { src: 'tirol', id: 'fiss_urgtal', name: 'Fiss Urgtal', elev: 1855, lat: 47.0878, lon: 10.57313 },
  ],
  bounds: [[10.619, 47.056], [10.923, 47.28]],
  places: [
    { name: 'Jerzens', lat: 47.1512, lon: 10.7469, z: 1136, kind: 'village' },
    { name: 'Hochzeiger 2.5', lat: 47.1453, lon: 10.793, z: 2482, kind: 'peak' },
  ],
};

export const MF = null;
export const cams = () => [];
