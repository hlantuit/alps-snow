// Monterosa Ski (Aosta Valley, Italy): written by .work/it/italy20.mjs (2026-12-09) from a hand-written spec
// (rough box, sectors, villages, operator, neighbours) and open lookups: box and lift tops from OpenStreetMap, village
// positions from OSM place nodes, elevations South Tyrol DTM 2.5 m / TINITALY 10 m, regional weather stations (recent
// temperature and snow depth checked), EAWS micro-region of the avalanche bulletin at the village.
export const DOMAIN = { id: 'monterosa', name: 'Monterosa Ski', country: 'IT', region: { fr: 'Vallée d’Aoste, Italie', en: 'Aosta Valley, Italy' },
  at: { fr: 'à Monterosa Ski', en: 'at Monterosa Ski' }, of: { fr: 'de Monterosa Ski', en: 'of Monterosa Ski' }, mapLabel: 'Relief de Monterosa Ski',
  credits: { fr: 'Stations <a href="https://www.arpa.piemonte.it/" target="_blank" rel="noopener">Arpa Piemonte</a> et <a href="https://www.slf.ch/" target="_blank" rel="noopener">SLF</a>, données ouvertes',
    en: '<a href="https://www.arpa.piemonte.it/" target="_blank" rel="noopener">Arpa Piemonte</a> and <a href="https://www.slf.ch/" target="_blank" rel="noopener">SLF</a> stations, open data' },
  // box of the OpenStreetMap runs and lifts (0.5-99.5 % of their vertices, +800 m)
  bbox: { s: 45.808, w: 7.69, n: 45.93, e: 7.948 },
  snowAoi: [7.69, 45.808, 7.948, 45.93],
  // no resort report: no open resort snow-report feed here
  runs: {
    KEEP: {},
    // neighbouring ski areas whose OSM outline lies inside the box
    OTHER_AREAS: /antagnod|brusson|gressoney-saint-jean|weissmatten|champorcher|mera|macugnaga|zermatt/i,
    EXCLUDE_NAMES: /(?!)/, // keep unnamed OSM runs: shown as links
    SECTOR_OF: {},
    RESORTS: [
      { id: 'champoluc', name: 'Champoluc – Frachey', ref: [7.73, 45.84], village: [7.726, 45.8316] },
      { id: 'gressoney', name: 'Gressoney – Stafal', ref: [7.83, 45.85], village: [7.8241, 45.8296] },
      { id: 'alagna', name: 'Alagna Valsesia', ref: [7.93, 45.86], village: [7.9372, 45.8512] },
    ],
    OFFICIAL: null, // no Lumiplan map: OpenStreetMap alone
    MELT_POINT: [7.819, 45.869],
  },
  runsApp: {
    unit: 'sector', center: [7.819, 45.869], zoom: 11.2,
    official: { open: 'https://monterosaski.eu/situazione-impianti-dettaglio-30700', url: 'https://monterosaski.eu/', host: 'monterosaski.eu', of: { fr: 'de Monterosa Ski', en: 'Monterosa Ski' } },
    short: {champoluc:'Champoluc',gressoney:'Gressoney',alagna:'Alagna Valsesia'},
    kicker: { fr: 'Monterosa Ski en chiffres', en: 'Monterosa Ski in numbers' },
    lead: { fr: 'Longueur, dénivelé, pente, soleil, neige : chaque piste de Monterosa Ski, calculée à partir du relief TINITALY de l’INGV (10 m) et de la carte OpenStreetMap. Touchez une piste sur la carte pour ouvrir sa fiche.',
      en: 'Length, drop, slope, sun, snow: every run of Monterosa Ski, computed from INGV’s TINITALY terrain (10 m) and the OpenStreetMap map. Tap a run on the map to open its card.' },
    unitsNote: { fr: 'Champoluc – Frachey, Gressoney – Stafal et Alagna Valsesia', en: 'Champoluc – Frachey, Gressoney – Stafal and Alagna Valsesia' },
    weather: { fr: 'Neige & météo à Monterosa Ski', en: 'Snow & weather at Monterosa Ski' },
    calib: { fr: 'calée sur Les Sybelles (même méthode)', en: 'calibrated on Les Sybelles (same method)' },
  },
};

const st = (src, id, name, elev, lat, lon, kind, at, of, short) => ({ src, id, name, short: short || name, elev, lat, lon, kind, at, of });
// nivo: slf Gornergratsee (2953 m, 13.4 km from the box centre); auto: arpap Alagna (1347 m, 17 km from the village)
const NIVO = st('slf', 'GOR2', 'Gornergratsee', 2953, 45.9872, 7.7836, 'nivo', { fr: 'à Gornergratsee', en: 'at Gornergratsee' }, { fr: 'de Gornergratsee', en: 'of Gornergratsee' });
const AUTO = st('arpap', '341', 'Alagna', 1347, 45.8744, 7.9361, 'auto', { fr: 'à Alagna', en: 'at Alagna' }, { fr: 'd’Alagna', en: 'of Alagna' });

export const RESORTS = {
  'monterosa': {
    id: 'monterosa', name: 'Monterosa Ski', app: 'Monterosa Ski Météo',
    at: { fr: 'à Monterosa Ski', en: 'at Monterosa Ski' }, of: { fr: 'de Monterosa Ski', en: 'of Monterosa Ski' },
    region: { fr: 'Vallée d’Aoste, Italie', en: 'Aosta Valley, Italy' },
    nivo: NIVO, auto: AUTO, stations: [NIVO, AUTO],
    lat: 45.8316, lon: 7.726, elev: 1559,
    base: { z: 1559, name: 'Champoluc' },
    top: { z: 3897, at: [45.9240, 7.7350], name: 'Gobba di Rollin' },
    low: { z: 1559, name: 'Champoluc' },
    levels: [
      { z: 1559, fr: 'Champoluc', en: 'Champoluc' },
      { z: 2374, fr: 'Lago Ciarcerio', en: 'Lago Ciarcerio' },
      { z: 3267, fr: 'Punta Indren', en: 'Punta Indren' },
      { z: 3897, fr: 'Gobba di Rollin', en: 'Gobba di Rollin' },
    ],
    map: { center: [7.819, 45.869], zoom: 11.1 },
    resortPage: { fr: 'https://monterosaski.eu/', en: 'https://monterosaski.eu/' },
    // EAWS avalanche bulletin (Valle d’Aosta / AINEVA), micro-region IT-23-AO-07 "Media Val d'Ayas-Brusson" at the village
    ava: { fr: 'zone Media Val d\'Ayas-Brusson', en: 'Media Val d\'Ayas-Brusson zone', region: 'IT-23-AO-07', provider: 'eaws', service: 'Valle d’Aosta / AINEVA', url: 'https://bollettini.aineva.it/' },
    avaMassif: null,
    dataDir: '',
  },
};

export const COMMON = {
  nivo: NIVO, auto: AUTO,
  stations: [NIVO, AUTO],
  // snow-depth stations for the snowpack calibration
  snowStations: [
    { src: 'slf', id: 'GOR2', name: 'Gornergratsee', elev: 2953, lat: 45.9872, lon: 7.7836 },
    { src: 'arpap', id: '006', name: 'Bocchetta Delle Pisse', elev: 2410, lat: 45.8756, lon: 7.9011 },
    { src: 'arpap', id: '007', name: 'Passo Del Moro', elev: 2820, lat: 45.9969, lon: 7.9764 },
    { src: 'slf', id: 'ZER2', name: 'Triftchumme', elev: 2752, lat: 46.0422, lon: 7.7274 },
    { src: 'slf', id: 'ZER4', name: 'Stafelalp', elev: 2408, lat: 45.998, lon: 7.7024 },
  ],
  bounds: [[7.57, 45.728], [8.068, 46.01]],
  places: [
    { name: 'Champoluc', lat: 45.8316, lon: 7.726, z: 1559, kind: 'village' },
    { name: 'Gressoney-La-Trinité', lat: 45.8296, lon: 7.8241, z: 1631, kind: 'village' },
    { name: 'Alagna Valsesia', lat: 45.8512, lon: 7.9372, z: 1175, kind: 'village' },
    { name: 'Lago Ciarcerio', lat: 45.8537, lon: 7.7581, z: 2374, kind: 'hamlet' },
    { name: 'Punta Indren', lat: 45.8905, lon: 7.8572, z: 3267, kind: 'hamlet' },
    { name: 'Gobba di Rollin', lat: 45.924, lon: 7.735, z: 3897, kind: 'peak' },
  ],
};

export const MF = null;
export const cams = () => [];
