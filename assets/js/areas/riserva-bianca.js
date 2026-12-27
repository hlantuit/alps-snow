// Riserva Bianca – Limone Piemonte (Piedmont, Italy): written by .work/it/italy20.mjs (2026-12-10) from a hand-written spec
// (rough box, sectors, villages, operator, neighbours) and open lookups: box and lift tops from OpenStreetMap, village
// positions from OSM place nodes, elevations South Tyrol DTM 2.5 m / TINITALY 10 m, regional weather stations (recent
// temperature and snow depth checked), EAWS micro-region of the avalanche bulletin at the village.
export const DOMAIN = { id: 'riserva-bianca', name: 'Riserva Bianca – Limone Piemonte', country: 'IT', region: { fr: 'Piémont, Italie', en: 'Piedmont, Italy' },
  at: { fr: 'à Riserva Bianca – Limone Piemonte', en: 'at Riserva Bianca – Limone Piemonte' }, of: { fr: 'de Riserva Bianca – Limone Piemonte', en: 'of Riserva Bianca – Limone Piemonte' }, mapLabel: 'Relief de Riserva Bianca – Limone Piemonte',
  credits: { fr: 'Stations <a href="https://www.arpa.piemonte.it/" target="_blank" rel="noopener">Arpa Piemonte</a>, données ouvertes',
    en: '<a href="https://www.arpa.piemonte.it/" target="_blank" rel="noopener">Arpa Piemonte</a> stations, open data' },
  // box of the OpenStreetMap runs and lifts (0.5-99.5 % of their vertices, +800 m)
  bbox: { s: 44.144, w: 7.542, n: 44.211, e: 7.612 },
  snowAoi: [7.542, 44.144, 7.612, 44.211],
  // no resort report: no open resort snow-report feed here
  runs: {
    KEEP: {},
    // neighbouring ski areas whose OSM outline lies inside the box
    OTHER_AREAS: /panice|tenda|tende/i,
    EXCLUDE_NAMES: /(?!)/, // keep unnamed OSM runs: shown as links
    SECTOR_OF: {},
    RESORTS: [
      { id: 'limone', name: 'Limone Piemonte', ref: [7.57, 44.18], village: [7.5763, 44.2027] },
      { id: 'limonetto', name: 'Limonetto', ref: [7.55, 44.15], village: [7.5571, 44.1733] },
    ],
    OFFICIAL: null, // no Lumiplan map: OpenStreetMap alone
    MELT_POINT: [7.577, 44.177],
  },
  runsApp: {
    unit: 'sector', center: [7.577, 44.177], zoom: 12.6,
    official: { open: 'https://riservabianca.it/impianti-piste', url: 'https://www.riservabianca.it/', host: 'riservabianca.it', of: { fr: 'de Riserva Bianca – Limone Piemonte', en: 'Riserva Bianca – Limone Piemonte' } },
    short: {limone:'Limone Piemonte',limonetto:'Limonetto'},
    kicker: { fr: 'Riserva Bianca – Limone Piemonte en chiffres', en: 'Riserva Bianca – Limone Piemonte in numbers' },
    lead: { fr: 'Longueur, dénivelé, pente, soleil, neige : chaque piste de Riserva Bianca – Limone Piemonte, calculée à partir du relief TINITALY de l’INGV (10 m) et de la carte OpenStreetMap. Touchez une piste sur la carte pour ouvrir sa fiche.',
      en: 'Length, drop, slope, sun, snow: every run of Riserva Bianca – Limone Piemonte, computed from INGV’s TINITALY terrain (10 m) and the OpenStreetMap map. Tap a run on the map to open its card.' },
    unitsNote: { fr: 'Limone Piemonte et Limonetto', en: 'Limone Piemonte and Limonetto' },
    weather: { fr: 'Neige & météo à Riserva Bianca – Limone Piemonte', en: 'Snow & weather at Riserva Bianca – Limone Piemonte' },
    calib: { fr: 'calée sur Les Sybelles (même méthode)', en: 'calibrated on Les Sybelles (same method)' },
  },
};

const st = (src, id, name, elev, lat, lon, kind, at, of, short) => ({ src, id, name, short: short || name, elev, lat, lon, kind, at, of });
// nivo: arpap Limone Pancani (1885 m, 2.1 km from the box centre); auto: arpap Chiusa Pesio (935 m, 7.5 km from the village)
const NIVO = st('arpap', 'S4613', 'Limone Pancani', 1885, 44.1618, 7.591, 'nivo', { fr: 'à Limone Pancani', en: 'at Limone Pancani' }, { fr: 'de Limone Pancani', en: 'of Limone Pancani' });
const AUTO = st('arpap', '307', 'Chiusa Pesio', 935, 44.2333, 7.6603, 'auto', { fr: 'à Chiusa Pesio', en: 'at Chiusa Pesio' }, { fr: 'de Chiusa Pesio', en: 'of Chiusa Pesio' });

export const RESORTS = {
  'riserva-bianca': {
    id: 'riserva-bianca', name: 'Riserva Bianca – Limone Piemonte', app: 'Riserva Bianca – Limone Piemonte Météo',
    at: { fr: 'à Riserva Bianca – Limone Piemonte', en: 'at Riserva Bianca – Limone Piemonte' }, of: { fr: 'de Riserva Bianca – Limone Piemonte', en: 'of Riserva Bianca – Limone Piemonte' },
    region: { fr: 'Piémont, Italie', en: 'Piedmont, Italy' },
    nivo: NIVO, auto: AUTO, stations: [NIVO, AUTO],
    lat: 44.2027, lon: 7.5763, elev: 985,
    base: { z: 985, name: 'Limone Piemonte' },
    top: { z: 2049, at: [44.1559, 7.5960], name: 'Pian del Leone Pancani' },
    low: { z: 985, name: 'Limone Piemonte' },
    levels: [
      { z: 985, fr: 'Limone Piemonte', en: 'Limone Piemonte' },
      { z: 1450, fr: 'Carosello', en: 'Carosello' },
      { z: 1735, fr: 'Limonetto - Pernante', en: 'Limonetto - Pernante' },
      { z: 2049, fr: 'Pian del Leone Pancani', en: 'Pian del Leone Pancani' },
    ],
    map: { center: [7.577, 44.177], zoom: 12.5 },
    resortPage: { fr: 'https://www.riservabianca.it/', en: 'https://www.riservabianca.it/' },
    // EAWS avalanche bulletin (Arpa Piemonte / AINEVA), micro-region IT-21-CN-02 "Valli Gesso e Vermenagna" at the village
    ava: { fr: 'zone Valli Gesso e Vermenagna', en: 'Valli Gesso e Vermenagna zone', region: 'IT-21-CN-02', provider: 'eaws', service: 'Arpa Piemonte / AINEVA', url: 'https://bollettini.aineva.it/' },
    avaMassif: null,
    dataDir: '',
  },
};

export const COMMON = {
  nivo: NIVO, auto: AUTO,
  stations: [NIVO, AUTO],
  // snow-depth stations for the snowpack calibration
  snowStations: [
    { src: 'arpap', id: 'S4613', name: 'Limone Pancani', elev: 1885, lat: 44.1618, lon: 7.591 },
    { src: 'arpap', id: '309', name: 'Rifugio Mondovi\'', elev: 1760, lat: 44.1917, lon: 7.7322 },
    { src: 'arpap', id: '360', name: 'Piaggia', elev: 1645, lat: 44.0717, lon: 7.7314 },
    { src: 'arpap', id: 'S2576', name: 'Diga Del Chiotas', elev: 2020, lat: 44.1611, lon: 7.3342 },
    { src: 'arpap', id: 'S9161', name: 'Ormea - Stanti', elev: 1928, lat: 44.1872, lon: 7.8544 },
  ],
  bounds: [[7.422, 44.064], [7.732, 44.291]],
  places: [
    { name: 'Limone Piemonte', lat: 44.2027, lon: 7.5763, z: 985, kind: 'village' },
    { name: 'Limonetto', lat: 44.1733, lon: 7.5571, z: 1287, kind: 'village' },
    { name: 'Carosello', lat: 44.1637, lon: 7.5705, z: 1450, kind: 'hamlet' },
    { name: 'Limonetto - Pernante', lat: 44.1521, lon: 7.5535, z: 1735, kind: 'hamlet' },
    { name: 'Pian del Leone Pancani', lat: 44.1558, lon: 7.596, z: 2049, kind: 'peak' },
  ],
};

export const MF = null;
export const cams = () => [];
