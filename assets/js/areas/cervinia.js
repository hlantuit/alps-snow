// Breuil-Cervinia – Valtournenche (Aosta Valley, Italy): written by .work/it/italy20.mjs (2026-12-09) from a hand-written spec
// (rough box, sectors, villages, operator, neighbours) and open lookups: box and lift tops from OpenStreetMap, village
// positions from OSM place nodes, elevations South Tyrol DTM 2.5 m / TINITALY 10 m, regional weather stations (recent
// temperature and snow depth checked), EAWS micro-region of the avalanche bulletin at the village.
export const DOMAIN = { id: 'cervinia', name: 'Breuil-Cervinia – Valtournenche', country: 'IT', region: { fr: 'Vallée d’Aoste, Italie', en: 'Aosta Valley, Italy' },
  at: { fr: 'à Breuil-Cervinia – Valtournenche', en: 'at Breuil-Cervinia – Valtournenche' }, of: { fr: 'de Breuil-Cervinia – Valtournenche', en: 'of Breuil-Cervinia – Valtournenche' }, mapLabel: 'Relief de Breuil-Cervinia – Valtournenche',
  credits: { fr: 'Stations <a href="https://www.slf.ch/" target="_blank" rel="noopener">SLF</a> et <a href="https://www.arpa.piemonte.it/" target="_blank" rel="noopener">Arpa Piemonte</a>, données ouvertes',
    en: '<a href="https://www.slf.ch/" target="_blank" rel="noopener">SLF</a> and <a href="https://www.arpa.piemonte.it/" target="_blank" rel="noopener">Arpa Piemonte</a> stations, open data' },
  // box of the OpenStreetMap runs and lifts (0.5-99.5 % of their vertices, +800 m)
  bbox: { s: 45.84, w: 7.612, n: 45.96, e: 7.73 },
  snowAoi: [7.612, 45.84, 7.73, 45.96],
  // no resort report: no open resort snow-report feed here
  runs: {
    KEEP: { n: 45.945 }, // cross-border area: this side only
    // neighbouring ski areas whose OSM outline lies inside the box
    OTHER_AREAS: /^zermatt$|torgnon|chamois/i,
    EXCLUDE_NAMES: /(?!)/, // keep unnamed OSM runs: shown as links
    SECTOR_OF: {},
    RESORTS: [
      { id: 'breuil', name: 'Breuil-Cervinia – Plateau Rosa', ref: [7.63, 45.93], village: [7.6304, 45.9356] },
      { id: 'valtournenche', name: 'Valtournenche – Salette', ref: [7.62, 45.87], village: [7.6228, 45.877] },
    ],
    OFFICIAL: null, // no Lumiplan map: OpenStreetMap alone
    MELT_POINT: [7.671, 45.9],
  },
  runsApp: {
    unit: 'sector', center: [7.671, 45.9], zoom: 11.8,
    official: { open: 'https://www.cervinia.it/impianti', url: 'https://www.cervinia.it/', host: 'cervinia.it', of: { fr: 'de Breuil-Cervinia – Valtournenche', en: 'Breuil-Cervinia – Valtournenche' } },
    short: {breuil:'Breuil-Cervinia',valtournenche:'Valtournenche'},
    kicker: { fr: 'Breuil-Cervinia – Valtournenche en chiffres', en: 'Breuil-Cervinia – Valtournenche in numbers' },
    lead: { fr: 'Longueur, dénivelé, pente, soleil, neige : chaque piste de Breuil-Cervinia – Valtournenche, calculée à partir du relief TINITALY de l’INGV (10 m) et de la carte OpenStreetMap. Touchez une piste sur la carte pour ouvrir sa fiche.',
      en: 'Length, drop, slope, sun, snow: every run of Breuil-Cervinia – Valtournenche, computed from INGV’s TINITALY terrain (10 m) and the OpenStreetMap map. Tap a run on the map to open its card.' },
    unitsNote: { fr: 'Breuil-Cervinia – Plateau Rosa et Valtournenche – Salette', en: 'Breuil-Cervinia – Plateau Rosa and Valtournenche – Salette' },
    weather: { fr: 'Neige & météo à Breuil-Cervinia – Valtournenche', en: 'Snow & weather at Breuil-Cervinia – Valtournenche' },
    calib: { fr: 'calée sur Les Sybelles (même méthode)', en: 'calibrated on Les Sybelles (same method)' },
  },
};

const st = (src, id, name, elev, lat, lon, kind, at, of, short) => ({ src, id, name, short: short || name, elev, lat, lon, kind, at, of });
// nivo: slf Gornergratsee (2953 m, 13 km from the box centre); auto: slf Stafelalp (2408 m, 8.9 km from the village)
const NIVO = st('slf', 'GOR2', 'Gornergratsee', 2953, 45.9872, 7.7836, 'nivo', { fr: 'à Gornergratsee', en: 'at Gornergratsee' }, { fr: 'de Gornergratsee', en: 'of Gornergratsee' });
const AUTO = st('slf', 'ZER4', 'Stafelalp', 2408, 45.998, 7.7024, 'auto', { fr: 'à Stafelalp', en: 'at Stafelalp' }, { fr: 'de Stafelalp', en: 'of Stafelalp' });

export const RESORTS = {
  'cervinia': {
    id: 'cervinia', name: 'Breuil-Cervinia – Valtournenche', app: 'Breuil-Cervinia – Valtournenche Météo',
    at: { fr: 'à Breuil-Cervinia – Valtournenche', en: 'at Breuil-Cervinia – Valtournenche' }, of: { fr: 'de Breuil-Cervinia – Valtournenche', en: 'of Breuil-Cervinia – Valtournenche' },
    region: { fr: 'Vallée d’Aoste, Italie', en: 'Aosta Valley, Italy' },
    nivo: NIVO, auto: AUTO, stations: [NIVO, AUTO],
    lat: 45.9356, lon: 7.6304, elev: 2000,
    base: { z: 2000, name: 'Breuil-Cervinia' },
    top: { z: 3465, at: [45.9345, 7.7077], name: 'Testa Grigia' },
    low: { z: 2000, name: 'Breuil-Cervinia' },
    levels: [
      { z: 2000, fr: 'Breuil-Cervinia', en: 'Breuil-Cervinia' },
      { z: 2526, fr: 'Plan Maison', en: 'Plan Maison' },
      { z: 3093, fr: 'Goillet', en: 'Goillet' },
      { z: 3465, fr: 'Testa Grigia', en: 'Testa Grigia' },
    ],
    map: { center: [7.671, 45.9], zoom: 11.7 },
    resortPage: { fr: 'https://www.cervinia.it/', en: 'https://www.cervinia.it/' },
    // EAWS avalanche bulletin (Valle d’Aosta / AINEVA), micro-region IT-23-AO-20 "Cervinia e Alta Valpelline" at the village
    ava: { fr: 'zone Cervinia e Alta Valpelline', en: 'Cervinia e Alta Valpelline zone', region: 'IT-23-AO-20', provider: 'eaws', service: 'Valle d’Aosta / AINEVA', url: 'https://bollettini.aineva.it/' },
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
    { src: 'slf', id: 'ZER2', name: 'Triftchumme', elev: 2752, lat: 46.0422, lon: 7.7274 },
    { src: 'slf', id: 'ZER4', name: 'Stafelalp', elev: 2408, lat: 45.998, lon: 7.7024 },
    { src: 'slf', id: 'ARO3', name: 'Bréona', elev: 2602, lat: 46.0874, lon: 7.5621 },
    { src: 'arpap', id: '006', name: 'Bocchetta Delle Pisse', elev: 2410, lat: 45.8756, lon: 7.9011 },
  ],
  bounds: [[7.492, 45.76], [7.85, 46.04]],
  places: [
    { name: 'Breuil-Cervinia', lat: 45.9356, lon: 7.6304, z: 2000, kind: 'village' },
    { name: 'Valtournenche', lat: 45.877, lon: 7.6228, z: 1523, kind: 'village' },
    { name: 'Plan Maison', lat: 45.9405, lon: 7.6539, z: 2526, kind: 'hamlet' },
    { name: 'Goillet', lat: 45.919, lon: 7.6902, z: 3093, kind: 'hamlet' },
    { name: 'Testa Grigia', lat: 45.9345, lon: 7.7077, z: 3465, kind: 'peak' },
  ],
};

export const MF = null;
export const cams = () => [];
