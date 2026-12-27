// Pila (Aosta Valley, Italy): written by .work/it/italy20.mjs (2026-12-09) from a hand-written spec
// (rough box, sectors, villages, operator, neighbours) and open lookups: box and lift tops from OpenStreetMap, village
// positions from OSM place nodes, elevations South Tyrol DTM 2.5 m / TINITALY 10 m, regional weather stations (recent
// temperature and snow depth checked), EAWS micro-region of the avalanche bulletin at the village.
export const DOMAIN = { id: 'pila', name: 'Pila', country: 'IT', region: { fr: 'Vallée d’Aoste, Italie', en: 'Aosta Valley, Italy' },
  at: { fr: 'à Pila', en: 'at Pila' }, of: { fr: 'de Pila', en: 'of Pila' }, mapLabel: 'Relief de Pila',
  credits: { fr: 'Stations <a href="https://www.arpa.piemonte.it/" target="_blank" rel="noopener">Arpa Piemonte</a>, données ouvertes',
    en: '<a href="https://www.arpa.piemonte.it/" target="_blank" rel="noopener">Arpa Piemonte</a> stations, open data' },
  // box of the OpenStreetMap runs and lifts (0.5-99.5 % of their vertices, +800 m)
  bbox: { s: 45.646, w: 7.279, n: 45.72, e: 7.334 },
  snowAoi: [7.279, 45.646, 7.334, 45.72],
  // no resort report: no open resort snow-report feed here
  runs: {
    CHAIN: ["Grimod|blue"],
    KEEP: {},
    // neighbouring ski areas whose OSM outline lies inside the box
    OTHER_AREAS: /(?!)/i,
    EXCLUDE_NAMES: /(?!)/, // keep unnamed OSM runs: shown as links
    SECTOR_OF: {},
    RESORTS: [
      { id: 'pila', name: 'Pila', ref: [7.31, 45.67], village: [7.3108, 45.6873] },
    ],
    OFFICIAL: null, // no Lumiplan map: OpenStreetMap alone
    MELT_POINT: [7.307, 45.683],
  },
  runsApp: {
    unit: 'sector', center: [7.307, 45.683], zoom: 12.5,
    official: { open: 'https://pila.it/tempo-reale/apertura-piste-impianti/', url: 'https://www.pila.it/', host: 'pila.it', of: { fr: 'de Pila', en: 'Pila' } },
    short: {pila:'Pila'},
    kicker: { fr: 'Pila en chiffres', en: 'Pila in numbers' },
    lead: { fr: 'Longueur, dénivelé, pente, soleil, neige : chaque piste de Pila, calculée à partir du relief TINITALY de l’INGV (10 m) et de la carte OpenStreetMap. Touchez une piste sur la carte pour ouvrir sa fiche.',
      en: 'Length, drop, slope, sun, snow: every run of Pila, computed from INGV’s TINITALY terrain (10 m) and the OpenStreetMap map. Tap a run on the map to open its card.' },
    unitsNote: { fr: 'Pila', en: 'Pila' },
    weather: { fr: 'Neige & météo à Pila', en: 'Snow & weather at Pila' },
    calib: { fr: 'calée sur Les Sybelles (même méthode)', en: 'calibrated on Les Sybelles (same method)' },
  },
};

const st = (src, id, name, elev, lat, lon, kind, at, of, short) => ({ src, id, name, short: short || name, elev, lat, lon, kind, at, of });
// nivo: arpap Piamprato (1555 m, 25 km from the box centre); auto: arpap Piamprato (1555 m, 25 km from the village)
const NIVO = st('arpap', '239', 'Piamprato', 1555, 45.5569, 7.5731, 'nivo', { fr: 'à Piamprato', en: 'at Piamprato' }, { fr: 'de Piamprato', en: 'of Piamprato' });
const AUTO = st('arpap', '239', 'Piamprato', 1555, 45.5569, 7.5731, 'auto', { fr: 'à Piamprato', en: 'at Piamprato' }, { fr: 'de Piamprato', en: 'of Piamprato' });

export const RESORTS = {
  'pila': {
    id: 'pila', name: 'Pila', app: 'Pila Météo',
    at: { fr: 'à Pila', en: 'at Pila' }, of: { fr: 'de Pila', en: 'of Pila' },
    region: { fr: 'Vallée d’Aoste, Italie', en: 'Aosta Valley, Italy' },
    nivo: NIVO, auto: AUTO, stations: [AUTO],
    lat: 45.6873, lon: 7.3108, elev: 1794,
    base: { z: 1794, name: 'Pila' },
    top: { z: 2718, at: [45.6538, 7.3118], name: 'Couis' },
    low: { z: 1794, name: 'Pila' },
    levels: [
      { z: 1794, fr: 'Pila', en: 'Pila' },
      { z: 2229, fr: 'Grand Grimod', en: 'Grand Grimod' },
      { z: 2718, fr: 'Couis', en: 'Couis' },
    ],
    map: { center: [7.307, 45.683], zoom: 12.4 },
    resortPage: { fr: 'https://www.pila.it/', en: 'https://www.pila.it/' },
    // EAWS avalanche bulletin (Valle d’Aosta / AINEVA), micro-region IT-23-AO-04 "Pollein e Saint-Marcel" at the village
    ava: { fr: 'zone Pollein e Saint-Marcel', en: 'Pollein e Saint-Marcel zone', region: 'IT-23-AO-04', provider: 'eaws', service: 'Valle d’Aosta / AINEVA', url: 'https://bollettini.aineva.it/' },
    avaMassif: null,
    dataDir: '',
  },
};

export const COMMON = {
  nivo: NIVO, auto: AUTO,
  stations: [AUTO],
  // snow-depth stations for the snowpack calibration
  snowStations: [
    { src: 'arpap', id: '239', name: 'Piamprato', elev: 1555, lat: 45.5569, lon: 7.5731 },
  ],
  bounds: [[7.159, 45.566], [7.454, 45.8]],
  places: [
    { name: 'Pila', lat: 45.6873, lon: 7.3108, z: 1794, kind: 'village' },
    { name: 'Grand Grimod', lat: 45.6677, lon: 7.3002, z: 2229, kind: 'hamlet' },
    { name: 'Couis', lat: 45.6538, lon: 7.3118, z: 2718, kind: 'peak' },
  ],
};

export const MF = null;
export const cams = () => [];
