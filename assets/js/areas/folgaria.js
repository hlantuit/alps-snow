// Folgaria – Lavarone (Alpe Cimbra) (Trentino, Italy): written by .work/it/italy20.mjs (2026-12-10) from a hand-written spec
// (rough box, sectors, villages, operator, neighbours) and open lookups: box and lift tops from OpenStreetMap, village
// positions from OSM place nodes, elevations South Tyrol DTM 2.5 m / TINITALY 10 m, regional weather stations (recent
// temperature and snow depth checked), EAWS micro-region of the avalanche bulletin at the village.
export const DOMAIN = { id: 'folgaria', name: 'Folgaria – Lavarone (Alpe Cimbra)', country: 'IT', region: { fr: 'Trentin, Italie', en: 'Trentino, Italy' },
  at: { fr: 'à Folgaria – Lavarone (Alpe Cimbra)', en: 'at Folgaria – Lavarone (Alpe Cimbra)' }, of: { fr: 'de Folgaria – Lavarone (Alpe Cimbra)', en: 'of Folgaria – Lavarone (Alpe Cimbra)' }, mapLabel: 'Relief de Folgaria – Lavarone (Alpe Cimbra)',
  credits: { fr: 'Stations <a href="https://www.meteotrentino.it/" target="_blank" rel="noopener">Meteotrentino</a> et <a href="https://www.arpa.veneto.it/" target="_blank" rel="noopener">ARPAV</a>, données ouvertes',
    en: '<a href="https://www.meteotrentino.it/" target="_blank" rel="noopener">Meteotrentino</a> and <a href="https://www.arpa.veneto.it/" target="_blank" rel="noopener">ARPAV</a> stations, open data' },
  // box of the OpenStreetMap runs and lifts (0.5-99.5 % of their vertices, +800 m)
  bbox: { s: 45.866, w: 11.15, n: 45.96, e: 11.32 },
  snowAoi: [11.15, 45.866, 11.32, 45.96],
  // no resort report: no open resort snow-report feed here
  runs: {
    KEEP: {},
    // neighbouring ski areas whose OSM outline lies inside the box
    OTHER_AREAS: /(?!)/i,
    EXCLUDE_NAMES: /(?!)/, // keep unnamed OSM runs: shown as links
    SECTOR_OF: {},
    RESORTS: [
      { id: 'folgaria', name: 'Folgaria – Fondo Grande – Costa', ref: [11.19, 45.9], village: [11.173, 45.915] },
      { id: 'lavarone', name: 'Lavarone', ref: [11.26, 45.94], village: [11.26, 45.94] },
    ],
    OFFICIAL: null, // no Lumiplan map: OpenStreetMap alone
    MELT_POINT: [11.235, 45.913],
  },
  runsApp: {
    unit: 'sector', center: [11.235, 45.913], zoom: 11.8,
    official: { open: 'https://www.alpecimbra.it/en/alpe-cimbra-ski-area/alpe-cimbra-ski-area/ski-lifts/163-0.html', url: 'https://www.alpecimbra.it/', host: 'alpecimbra.it', of: { fr: 'de Folgaria – Lavarone (Alpe Cimbra)', en: 'Folgaria – Lavarone (Alpe Cimbra)' } },
    short: {folgaria:'Folgaria',lavarone:'Lavarone'},
    kicker: { fr: 'Folgaria – Lavarone (Alpe Cimbra) en chiffres', en: 'Folgaria – Lavarone (Alpe Cimbra) in numbers' },
    lead: { fr: 'Longueur, dénivelé, pente, soleil, neige : chaque piste de Folgaria – Lavarone (Alpe Cimbra), calculée à partir du relief TINITALY de l’INGV (10 m) et de la carte OpenStreetMap. Touchez une piste sur la carte pour ouvrir sa fiche.',
      en: 'Length, drop, slope, sun, snow: every run of Folgaria – Lavarone (Alpe Cimbra), computed from INGV’s TINITALY terrain (10 m) and the OpenStreetMap map. Tap a run on the map to open its card.' },
    unitsNote: { fr: 'Folgaria – Fondo Grande – Costa et Lavarone', en: 'Folgaria – Fondo Grande – Costa and Lavarone' },
    weather: { fr: 'Neige & météo à Folgaria – Lavarone (Alpe Cimbra)', en: 'Snow & weather at Folgaria – Lavarone (Alpe Cimbra)' },
    calib: { fr: 'calée sur Les Sybelles (même méthode)', en: 'calibrated on Les Sybelles (same method)' },
  },
};

const st = (src, id, name, elev, lat, lon, kind, at, of, short) => ({ src, id, name, short: short || name, elev, lat, lon, kind, at, of });
// nivo: tn Passo Sommo (1360 m, 2.3 km from the box centre); auto: tn Folgaria (1121 m, 0.7 km from the village)
const NIVO = st('tn', 'T0369', 'Passo Sommo', 1360, 45.9186, 11.2061, 'nivo', { fr: 'à Passo Sommo', en: 'at Passo Sommo' }, { fr: 'de Passo Sommo', en: 'of Passo Sommo' });
const AUTO = st('tn', 'T0210', 'Folgaria', 1121, 45.9153, 11.1644, 'auto', { fr: 'à Folgaria', en: 'at Folgaria' }, { fr: 'de Folgaria', en: 'of Folgaria' });

export const RESORTS = {
  'folgaria': {
    id: 'folgaria', name: 'Folgaria – Lavarone (Alpe Cimbra)', app: 'Folgaria – Lavarone (Alpe Cimbra) Météo',
    at: { fr: 'à Folgaria – Lavarone (Alpe Cimbra)', en: 'at Folgaria – Lavarone (Alpe Cimbra)' }, of: { fr: 'de Folgaria – Lavarone (Alpe Cimbra)', en: 'of Folgaria – Lavarone (Alpe Cimbra)' },
    region: { fr: 'Trentin, Italie', en: 'Trentino, Italy' },
    nivo: NIVO, auto: AUTO, stations: [NIVO, AUTO],
    lat: 45.915, lon: 11.173, elev: 1159,
    base: { z: 1159, name: 'Folgaria' },
    top: { z: 1804, at: [45.8780, 11.2419], name: 'Costa d\'Agra' },
    low: { z: 1159, name: 'Folgaria' },
    levels: [
      { z: 1159, fr: 'Folgaria', en: 'Folgaria' },
      { z: 1383, fr: 'Ust', en: 'Ust' },
      { z: 1606, fr: 'Martinella', en: 'Martinella' },
      { z: 1804, fr: 'Costa d\'Agra', en: 'Costa d\'Agra' },
    ],
    map: { center: [11.235, 45.913], zoom: 11.7 },
    resortPage: { fr: 'https://www.alpecimbra.it/', en: 'https://www.alpecimbra.it/' },
    // EAWS avalanche bulletin (Meteotrentino), micro-region IT-32-TN-06 "Folgaria - Lavarone" at the village
    ava: { fr: 'zone Folgaria - Lavarone', en: 'Folgaria - Lavarone zone', region: 'IT-32-TN-06', provider: 'eaws', service: 'Meteotrentino', url: 'https://avalanche.report/' },
    avaMassif: null,
    dataDir: '',
  },
};

export const COMMON = {
  nivo: NIVO, auto: AUTO,
  stations: [NIVO, AUTO],
  // snow-depth stations for the snowpack calibration
  snowStations: [
    { src: 'tn', id: 'T0369', name: 'Passo Sommo', elev: 1360, lat: 45.9186, lon: 11.2061 },
    { src: 'arpav', id: '300001981', name: 'Campomolon', elev: 1732, lat: 45.8732, lon: 11.2729 },
    { src: 'arpav', id: '300001983', name: 'Malga Larici', elev: 1606, lat: 45.9636, lon: 11.4193 },
    { src: 'tn', id: 'T0368', name: 'Monte Bondone (Viote)', elev: 1490, lat: 46.0137, lon: 11.0549 },
    { src: 'tn', id: 'T0374', name: 'Rovereto (Malga Zugna)', elev: 1620, lat: 45.8076, lon: 11.0582 },
  ],
  bounds: [[11.03, 45.786], [11.44, 46.04]],
  places: [
    { name: 'Folgaria', lat: 45.915, lon: 11.173, z: 1159, kind: 'village' },
    { name: 'Lavarone', lat: 45.94, lon: 11.26, z: 1117, kind: 'village' },
    { name: 'Ust', lat: 45.9543, lon: 11.2848, z: 1383, kind: 'hamlet' },
    { name: 'Martinella', lat: 45.8873, lon: 11.1791, z: 1606, kind: 'hamlet' },
    { name: 'Costa d\'Agra', lat: 45.878, lon: 11.2419, z: 1804, kind: 'peak' },
  ],
};

export const MF = null;
export const cams = () => [];
