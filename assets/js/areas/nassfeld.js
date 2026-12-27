// Nassfeld (Carinthia, Austria): written by .work/at/austria20.mjs (2026-12-09) from a hand-written spec
// (rough box, sectors, villages, operator, neighbours) and open lookups: box and lift tops from OpenStreetMap, village
// positions from OSM place nodes, elevations BEV ALS DTM, GeoSphere Austria stations (recent temperature and snow depth
// checked), EAWS micro-region of the avalanche bulletin at the village.
export const DOMAIN = { id: 'nassfeld', name: 'Nassfeld', country: 'AT', region: { fr: 'Carinthie, Autriche', en: 'Carinthia, Austria' },
  at: { fr: 'à Nassfeld', en: 'at Nassfeld' }, of: { fr: 'de Nassfeld', en: 'of Nassfeld' }, mapLabel: 'Relief de Nassfeld',
  credits: { fr: 'Stations <a href="https://data.hub.geosphere.at/" target="_blank" rel="noopener">GeoSphere Austria</a>, données ouvertes',
    en: '<a href="https://data.hub.geosphere.at/" target="_blank" rel="noopener">GeoSphere Austria</a> stations, open data' },
  // box of the OpenStreetMap runs and lifts (0.5-99.5 % of their vertices, +800 m)
  bbox: { s: 46.549, w: 13.217, n: 46.621, e: 13.324 },
  snowAoi: [13.217, 46.549, 13.324, 46.621],
  // no resort report: Austria has no open resort snow-report feed
  runs: {
    KEEP: {},
    // neighbouring ski areas whose OSM outline lies inside the box
    OTHER_AREAS: /(?!)/i,
    EXCLUDE_NAMES: /(?!)/, // keep unnamed OSM runs: shown as links
    SECTOR_OF: {},
    RESORTS: [
      { id: 'nassfeld', name: 'Nassfeld – Pramollo', ref: [13.27, 46.56], village: [13.2782, 46.6129] },
    ],
    OFFICIAL: null, // no Lumiplan map in Austria: OpenStreetMap alone
    MELT_POINT: [13.271, 46.585],
  },
  runsApp: {
    unit: 'sector', center: [13.271, 46.585], zoom: 12.5,
    official: { open: 'https://www.nassfeld.at/en/Winter-World/Sun-Ski-World/Skigebiet-Nassfeld/Anlagen', url: 'https://www.nassfeld.at/', host: 'nassfeld.at', of: { fr: 'de Nassfeld', en: 'Nassfeld' } },
    short: {nassfeld:'Nassfeld'},
    kicker: { fr: 'Nassfeld en chiffres', en: 'Nassfeld in numbers' },
    lead: { fr: 'Longueur, dénivelé, pente, soleil, neige : chaque piste de Nassfeld, calculée à partir du relief laser ALS du BEV et de la carte OpenStreetMap. Touchez une piste sur la carte pour ouvrir sa fiche.',
      en: 'Length, drop, slope, sun, snow: every run of Nassfeld, computed from the BEV’s ALS laser terrain and the OpenStreetMap map. Tap a run on the map to open its card.' },
    unitsNote: { fr: 'Nassfeld – Pramollo', en: 'Nassfeld – Pramollo' },
    weather: { fr: 'Neige & météo à Nassfeld', en: 'Snow & weather at Nassfeld' },
    calib: { fr: 'calée sur Les Sybelles (même méthode)', en: 'calibrated on Les Sybelles (same method)' },
  },
};

const st = (src, id, name, elev, lat, lon, kind, at, of, short) => ({ src, id, name, short: short || name, elev, lat, lon, kind, at, of });
// nivo: GeoSphere Hermagor (562 m, 17.2 km from the box centre); auto: GeoSphere Hermagor (562 m, 16.4 km from the village)
const NIVO = st('geosphere', '19911', 'Hermagor', 562, 46.6097, 13.4922, 'nivo', { fr: 'à Hermagor', en: 'at Hermagor' }, { fr: 'de Hermagor', en: 'of Hermagor' });
const AUTO = st('geosphere', '19911', 'Hermagor', 562, 46.6097, 13.4922, 'auto', { fr: 'à Hermagor', en: 'at Hermagor' }, { fr: 'de Hermagor', en: 'of Hermagor' });

export const RESORTS = {
  'nassfeld': {
    id: 'nassfeld', name: 'Nassfeld', app: 'Nassfeld Météo',
    at: { fr: 'à Nassfeld', en: 'at Nassfeld' }, of: { fr: 'de Nassfeld', en: 'of Nassfeld' },
    region: { fr: 'Carinthie, Autriche', en: 'Carinthia, Austria' },
    nivo: NIVO, auto: AUTO, stations: [AUTO],
    lat: 46.6129, lon: 13.2782, elev: 604,
    base: { z: 604, name: 'Tröpolach' },
    top: { z: 1999, at: [46.5644, 13.2267], name: 'Troghöhe' },
    low: { z: 604, name: 'Tröpolach' },
    levels: [
      { z: 604, fr: 'Tröpolach', en: 'Tröpolach' },
      { z: 1019, fr: 'Gmanberg', en: 'Gmanberg' },
      { z: 1584, fr: 'Tressdorfer Alm', en: 'Tressdorfer Alm' },
      { z: 1999, fr: 'Troghöhe', en: 'Troghöhe' },
    ],
    map: { center: [13.271, 46.585], zoom: 12.4 },
    resortPage: { fr: 'https://www.nassfeld.at/', en: 'https://www.nassfeld.at/' },
    // EAWS avalanche bulletin (Lawinenwarndienst Kärnten), micro-region AT-02-15-02 "Karnische Alpen Nassfeld" at the village
    ava: { fr: 'région Karnische Alpen Nassfeld', en: 'Karnische Alpen Nassfeld region', region: 'AT-02-15-02', provider: 'eaws', service: 'Lawinenwarndienst Kärnten', url: 'https://lawinenwarndienst.ktn.gv.at/' },
    avaMassif: null,
    dataDir: '',
  },
};

export const COMMON = {
  nivo: NIVO, auto: AUTO,
  stations: [AUTO],
  // snow-depth stations for the snowpack calibration
  snowStations: [
    { src: 'geosphere', id: '19911', name: 'Hermagor', elev: 562, lat: 46.6097, lon: 13.4922 },
  ],
  bounds: [[13.097, 46.469], [13.444, 46.701]],
  places: [
    { name: 'Tröpolach', lat: 46.6129, lon: 13.2782, z: 604, kind: 'village' },
    { name: 'Gmanberg', lat: 46.5975, lon: 13.2733, z: 1019, kind: 'hamlet' },
    { name: 'Tressdorfer Alm', lat: 46.5743, lon: 13.2614, z: 1584, kind: 'hamlet' },
    { name: 'Troghöhe', lat: 46.5644, lon: 13.2267, z: 1999, kind: 'peak' },
  ],
};

export const MF = null;
export const cams = () => [];
