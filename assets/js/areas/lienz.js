// Lienz – Zettersfeld & Hochstein (Tyrol, Austria): written by .work/at/austria20.mjs (2026-12-12) from a hand-written spec
// (rough box, sectors, villages, operator, neighbours) and open lookups: box and lift tops from OpenStreetMap, village
// positions from OSM place nodes, elevations BEV ALS DTM, GeoSphere Austria stations (recent temperature and snow depth
// checked), EAWS micro-region of the avalanche bulletin at the village.
export const DOMAIN = { id: 'lienz', name: 'Lienz – Zettersfeld & Hochstein', country: 'AT', region: { fr: 'Tyrol, Autriche', en: 'Tyrol, Austria' },
  at: { fr: 'à Lienz – Zettersfeld & Hochstein', en: 'at Lienz – Zettersfeld & Hochstein' }, of: { fr: 'de Lienz – Zettersfeld & Hochstein', en: 'of Lienz – Zettersfeld & Hochstein' }, mapLabel: 'Relief de Lienz – Zettersfeld & Hochstein',
  credits: { fr: 'Stations <a href="https://data.hub.geosphere.at/" target="_blank" rel="noopener">GeoSphere Austria</a>, données ouvertes · <a href="https://data.tirol.gv.at/" target="_blank" rel="noopener">Datenquelle: Land Tirol - data.tirol.gv.at</a> (CC BY 4.0)',
    en: '<a href="https://data.hub.geosphere.at/" target="_blank" rel="noopener">GeoSphere Austria</a> stations, open data · <a href="https://data.tirol.gv.at/" target="_blank" rel="noopener">Datenquelle: Land Tirol - data.tirol.gv.at</a> (CC BY 4.0)' },
  // box of the OpenStreetMap runs and lifts (0.5-99.5 % of their vertices, +800 m)
  bbox: { s: 46.79, w: 12.698, n: 46.88, e: 12.81 },
  snowAoi: [12.698, 46.79, 12.81, 46.88],
  // no resort report: Austria has no open resort snow-report feed
  runs: {
    KEEP: {},
    // neighbouring ski areas whose OSM outline lies inside the box
    OTHER_AREAS: /(?!)/i,
    EXCLUDE_NAMES: /(?!)/, // keep unnamed OSM runs: shown as links
    SECTOR_OF: {},
    RESORTS: [
      { id: 'zettersfeld', name: 'Zettersfeld', ref: [12.77, 46.85], village: [12.7681, 46.8299] },
      { id: 'hochstein', name: 'Hochstein', ref: [12.73, 46.82], village: [12.7228, 46.7956] },
    ],
    OFFICIAL: null, // no Lumiplan map in Austria: OpenStreetMap alone
    MELT_POINT: [12.754, 46.835],
  },
  runsApp: {
    unit: 'sector', center: [12.754, 46.835], zoom: 12.2,
    official: { open: 'https://www.lienzer-bergbahnen.at/en/lift-status-operating-hours/', url: 'https://www.lienzer-bergbahnen.at/', host: 'lienzer-bergbahnen.at', of: { fr: 'de Lienz – Zettersfeld & Hochstein', en: 'Lienz – Zettersfeld & Hochstein' } },
    short: {zettersfeld:'Zettersfeld',hochstein:'Hochstein'},
    kicker: { fr: 'Lienz – Zettersfeld & Hochstein en chiffres', en: 'Lienz – Zettersfeld & Hochstein in numbers' },
    lead: { fr: 'Longueur, dénivelé, pente, soleil, neige : chaque piste de Lienz – Zettersfeld & Hochstein, calculée à partir du relief laser ALS du BEV et de la carte OpenStreetMap. Touchez une piste sur la carte pour ouvrir sa fiche.',
      en: 'Length, drop, slope, sun, snow: every run of Lienz – Zettersfeld & Hochstein, computed from the BEV’s ALS laser terrain and the OpenStreetMap map. Tap a run on the map to open its card.' },
    unitsNote: { fr: 'Zettersfeld et Hochstein', en: 'Zettersfeld and Hochstein' },
    weather: { fr: 'Neige & météo à Lienz – Zettersfeld & Hochstein', en: 'Snow & weather at Lienz – Zettersfeld & Hochstein' },
    calib: { fr: 'calée sur Les Sybelles (même méthode)', en: 'calibrated on Les Sybelles (same method)' },
  },
};

const st = (src, id, name, elev, lat, lon, kind, at, of, short) => ({ src, id, name, short: short || name, elev, lat, lon, kind, at, of });
// nivo: GeoSphere Lienz (661 m, 4.1 km from the box centre); auto: GeoSphere Lienz (661 m, 3 km from the village)
const NIVO = st('geosphere', '55', 'Lienz', 661, 46.8256, 12.8064, 'nivo', { fr: 'à Lienz', en: 'at Lienz' }, { fr: 'de Lienz', en: 'of Lienz' });
const AUTO = st('geosphere', '55', 'Lienz', 661, 46.8256, 12.8064, 'auto', { fr: 'à Lienz', en: 'at Lienz' }, { fr: 'de Lienz', en: 'of Lienz' });

export const RESORTS = {
  'lienz': {
    id: 'lienz', name: 'Lienz – Zettersfeld & Hochstein', app: 'Lienz – Zettersfeld & Hochstein Météo',
    at: { fr: 'à Lienz – Zettersfeld & Hochstein', en: 'at Lienz – Zettersfeld & Hochstein' }, of: { fr: 'de Lienz – Zettersfeld & Hochstein', en: 'of Lienz – Zettersfeld & Hochstein' },
    region: { fr: 'Tyrol, Autriche', en: 'Tyrol, Austria' },
    nivo: NIVO, auto: AUTO, stations: [AUTO],
    lat: 46.8299, lon: 12.7681, elev: 674,
    base: { z: 674, name: 'Lienz' },
    top: { z: 2271, at: [46.8782, 12.7889], name: 'Schoberköpfl' },
    low: { z: 674, name: 'Lienz' },
    levels: [
      { z: 674, fr: 'Lienz', en: 'Lienz' },
      { z: 1511, fr: 'Hochstein', en: 'Hochstein' },
      { z: 1809, fr: 'Zettersfeld', en: 'Zettersfeld' },
      { z: 2271, fr: 'Schoberköpfl', en: 'Schoberköpfl' },
    ],
    map: { center: [12.754, 46.835], zoom: 12.1 },
    resortPage: { fr: 'https://www.lienzer-bergbahnen.at/', en: 'https://www.lienzer-bergbahnen.at/' },
    // EAWS avalanche bulletin (Lawinenwarndienst Tirol), micro-region AT-07-27 "Deferegger Alpen Ost" at the village
    ava: { fr: 'région Deferegger Alpen Ost', en: 'Deferegger Alpen Ost region', region: 'AT-07-27', provider: 'eaws', service: 'Lawinenwarndienst Tirol', url: 'https://lawinen.report/' },
    avaMassif: null,
    dataDir: '',
  },
};

export const COMMON = {
  nivo: NIVO, auto: AUTO,
  stations: [AUTO],
  // snow-depth stations for the snowpack calibration
  snowStations: [
    { src: 'geosphere', id: '55', name: 'Lienz', elev: 661, lat: 46.8256, lon: 12.8064 },
    { src: 'geosphere', id: '17901', name: 'Lienz', elev: 661, lat: 46.8256, lon: 12.8064 },
    { src: 'geosphere', id: '137', name: 'Döllach', elev: 1071, lat: 46.9581, lon: 12.9025 },
    { src: 'geosphere', id: '18001', name: 'Döllach', elev: 1071, lat: 46.9581, lon: 12.9025 },
    { src: 'geosphere', id: '19711', name: 'Kornat', elev: 990, lat: 46.685, lon: 12.8889 },
    { src: 'tirol', id: 'zettersfeld', name: 'Zettersfeld', elev: 1903, lat: 46.86692, lon: 12.79354 },
    { src: 'tirol', id: 'karlsbader_huette', name: 'Karlsbader Hütte', elev: 2077, lat: 46.76643, lon: 12.79129 },
    { src: 'tirol', id: 'compedal', name: 'Assling Compedal', elev: 1918, lat: 46.79851, lon: 12.61397 },
  ],
  bounds: [[12.578, 46.71], [12.93, 46.96]],
  places: [
    { name: 'Lienz', lat: 46.8299, lon: 12.7681, z: 674, kind: 'village' },
    { name: 'Hochstein', lat: 46.8176, lon: 12.7273, z: 1511, kind: 'hamlet' },
    { name: 'Zettersfeld', lat: 46.8631, lon: 12.7907, z: 1809, kind: 'hamlet' },
    { name: 'Schoberköpfl', lat: 46.8782, lon: 12.7889, z: 2271, kind: 'peak' },
  ],
};

export const MF = null;
export const cams = () => [];
