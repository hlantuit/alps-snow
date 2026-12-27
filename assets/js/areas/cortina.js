// Cortina d’Ampezzo (Veneto, Italy): written by .work/it/italy20.mjs (2026-12-09) from a hand-written spec
// (rough box, sectors, villages, operator, neighbours) and open lookups: box and lift tops from OpenStreetMap, village
// positions from OSM place nodes, elevations South Tyrol DTM 2.5 m / TINITALY 10 m, regional weather stations (recent
// temperature and snow depth checked), EAWS micro-region of the avalanche bulletin at the village.
export const DOMAIN = { id: 'cortina', name: 'Cortina d’Ampezzo', country: 'IT', region: { fr: 'Vénétie, Italie', en: 'Veneto, Italy' },
  at: { fr: 'à Cortina d’Ampezzo', en: 'at Cortina d’Ampezzo' }, of: { fr: 'de Cortina d’Ampezzo', en: 'of Cortina d’Ampezzo' }, mapLabel: 'Relief de Cortina d’Ampezzo',
  credits: { fr: 'Stations <a href="https://www.arpa.veneto.it/" target="_blank" rel="noopener">ARPAV</a>, données ouvertes',
    en: '<a href="https://www.arpa.veneto.it/" target="_blank" rel="noopener">ARPAV</a> stations, open data' },
  // box of the OpenStreetMap runs and lifts (0.5-99.5 % of their vertices, +800 m), widened to every built run (+0.005°)
  bbox: { s: 46.47, w: 11.964, n: 46.601, e: 12.26 },
  snowAoi: [11.964, 46.47, 12.26, 46.601],
  // no resort report: no open resort snow-report feed here
  runs: {
    KEEP: {},
    // neighbouring ski areas whose OSM outline lies inside the box
    OTHER_AREAS: /alta badia|armentarola|san cassiano|civetta|arabba|misurina|auronzo|san vito|zinnen/i,
    EXCLUDE_NAMES: /(?!)/, // keep unnamed OSM runs: shown as links
    SECTOR_OF: {},
    RESORTS: [
      { id: 'tofane', name: 'Tofana – Socrepes', ref: [12.1, 46.54], village: [12.1374, 46.5383] },
      { id: 'faloria', name: 'Faloria – Cristallo', ref: [12.17, 46.53], village: [12.1374, 46.5383] },
      { id: 'cinque-torri', name: 'Cinque Torri – Lagazuoi', ref: [12.04, 46.52], village: [12.1146, 46.5246] },
    ],
    OFFICIAL: null, // no Lumiplan map: OpenStreetMap alone
    MELT_POINT: [12.125, 46.536],
  },
  runsApp: {
    unit: 'sector', center: [12.125, 46.536], zoom: 11.2,
    official: { url: 'https://www.dolomitisuperski.com/cortina', host: 'dolomitisuperski.com', of: { fr: 'de Cortina d’Ampezzo', en: 'Cortina d’Ampezzo' } },
    short: {tofane:'Tofana',faloria:'Faloria','cinque-torri':'Cinque Torri'},
    kicker: { fr: 'Cortina d’Ampezzo en chiffres', en: 'Cortina d’Ampezzo in numbers' },
    lead: { fr: 'Longueur, dénivelé, pente, soleil, neige : chaque piste de Cortina d’Ampezzo, calculée à partir du relief TINITALY de l’INGV (10 m) et de la carte OpenStreetMap. Touchez une piste sur la carte pour ouvrir sa fiche.',
      en: 'Length, drop, slope, sun, snow: every run of Cortina d’Ampezzo, computed from INGV’s TINITALY terrain (10 m) and the OpenStreetMap map. Tap a run on the map to open its card.' },
    unitsNote: { fr: 'Tofana – Socrepes, Faloria – Cristallo et Cinque Torri – Lagazuoi', en: 'Tofana – Socrepes, Faloria – Cristallo and Cinque Torri – Lagazuoi' },
    weather: { fr: 'Neige & météo à Cortina d’Ampezzo', en: 'Snow & weather at Cortina d’Ampezzo' },
    calib: { fr: 'calée sur Les Sybelles (même méthode)', en: 'calibrated on Les Sybelles (same method)' },
  },
};

const st = (src, id, name, elev, lat, lon, kind, at, of, short) => ({ src, id, name, short: short || name, elev, lat, lon, kind, at, of });
// nivo: arpav Ra Valles (2592 m, 4 km from the box centre); auto: arpav Cortina d'Ampezzo - Gilardon (1271 m, 0.8 km from the village)
const NIVO = st('arpav', '300001963', 'Ra Valles', 2592, 46.5492, 12.0769, 'nivo', { fr: 'à Ra Valles', en: 'at Ra Valles' }, { fr: 'de Ra Valles', en: 'of Ra Valles' });
const AUTO = st('arpav', '300000258', 'Cortina d\'Ampezzo - Gilardon', 1271, 46.5367, 12.1274, 'auto', { fr: 'à Cortina d\'Ampezzo - Gilardon', en: 'at Cortina d\'Ampezzo - Gilardon' }, { fr: 'de Cortina d\'Ampezzo - Gilardon', en: 'of Cortina d\'Ampezzo - Gilardon' });

export const RESORTS = {
  'cortina': {
    id: 'cortina', name: 'Cortina d’Ampezzo', app: 'Cortina d’Ampezzo Météo',
    at: { fr: 'à Cortina d’Ampezzo', en: 'at Cortina d’Ampezzo' }, of: { fr: 'de Cortina d’Ampezzo', en: 'of Cortina d’Ampezzo' },
    region: { fr: 'Vénétie, Italie', en: 'Veneto, Italy' },
    nivo: NIVO, auto: AUTO, stations: [NIVO, AUTO],
    lat: 46.5383, lon: 12.1374, elev: 1218,
    base: { z: 1218, name: 'Cortina d\'Ampezzo' },
    top: { z: 3178, at: [46.5518, 12.0676], name: 'Cima Tofana' },
    low: { z: 1218, name: 'Cortina d\'Ampezzo' },
    levels: [
      { z: 1218, fr: 'Cortina d\'Ampezzo', en: 'Cortina d\'Ampezzo' },
      { z: 1880, fr: 'Bai de Dònes', en: 'Bai de Dònes' },
      { z: 2604, fr: '1° Torrione di Pomedes', en: '1° Torrione di Pomedes' },
      { z: 3178, fr: 'Cima Tofana', en: 'Cima Tofana' },
    ],
    map: { center: [12.125, 46.536], zoom: 11.1 },
    resortPage: { fr: 'https://www.dolomitisuperski.com/cortina', en: 'https://www.dolomitisuperski.com/cortina' },
    // EAWS avalanche bulletin (ARPAV / AINEVA), micro-region IT-34-BL-02 "Dolomiti di Ampezzo" at the village
    ava: { fr: 'zone Dolomiti di Ampezzo', en: 'Dolomiti di Ampezzo zone', region: 'IT-34-BL-02', provider: 'eaws', service: 'ARPAV / AINEVA', url: 'https://bollettini.aineva.it/' },
    avaMassif: null,
    dataDir: '',
  },
};

export const COMMON = {
  nivo: NIVO, auto: AUTO,
  stations: [NIVO, AUTO],
  // snow-depth stations for the snowpack calibration
  snowStations: [
    { src: 'arpav', id: '300000258', name: 'Cortina d\'Ampezzo - Gilardon', elev: 1271, lat: 46.5367, lon: 12.1274 },
    { src: 'arpav', id: '300001963', name: 'Ra Valles', elev: 2592, lat: 46.5492, lon: 12.0769 },
    { src: 'arpav', id: '300001972', name: 'Monte Piana', elev: 2262, lat: 46.6134, lon: 12.2503 },
    { src: 'arpav', id: '300001802', name: 'Passo Falzarego nivo (Q1988)', elev: 1988, lat: 46.5202, lon: 12.028 },
    { src: 'arpav', id: '300006343', name: 'Tre Cime di Lavaredo', elev: 2375, lat: 46.6176, lon: 12.3178 },
    { src: 'arpav', id: '300001960', name: 'Monti Alti di Ornella', elev: 2227, lat: 46.4757, lon: 11.8863 },
  ],
  bounds: [[11.844, 46.39], [12.38, 46.681]],
  places: [
    { name: 'Cortina d\'Ampezzo', lat: 46.5383, lon: 12.1374, z: 1218, kind: 'village' },
    { name: 'Pocol', lat: 46.5246, lon: 12.1146, z: 1537, kind: 'village' },
    { name: 'Bai de Dònes', lat: 46.5187, lon: 12.0387, z: 1880, kind: 'hamlet' },
    { name: '1° Torrione di Pomedes', lat: 46.5444, lon: 12.0785, z: 2604, kind: 'hamlet' },
    { name: 'Cima Tofana', lat: 46.5518, lon: 12.0676, z: 3178, kind: 'peak' },
  ],
};

export const MF = null;
export const cams = () => [];
