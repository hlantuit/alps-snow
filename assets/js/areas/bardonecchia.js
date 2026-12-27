// Bardonecchia (Piedmont, Italy): written by .work/it/italy20.mjs (2026-12-12) from a hand-written spec
// (rough box, sectors, villages, operator, neighbours) and open lookups: box and lift tops from OpenStreetMap, village
// positions from OSM place nodes, elevations South Tyrol DTM 2.5 m / TINITALY 10 m, regional weather stations (recent
// temperature and snow depth checked), EAWS micro-region of the avalanche bulletin at the village.
export const DOMAIN = { id: 'bardonecchia', name: 'Bardonecchia', country: 'IT', region: { fr: 'Piémont, Italie', en: 'Piedmont, Italy' },
  at: { fr: 'à Bardonecchia', en: 'at Bardonecchia' }, of: { fr: 'de Bardonecchia', en: 'of Bardonecchia' }, mapLabel: 'Relief de Bardonecchia',
  credits: { fr: 'Stations <a href="https://www.arpa.piemonte.it/" target="_blank" rel="noopener">Arpa Piemonte</a>, données ouvertes',
    en: '<a href="https://www.arpa.piemonte.it/" target="_blank" rel="noopener">Arpa Piemonte</a> stations, open data' },
  // box of the OpenStreetMap runs and lifts (0.5-99.5 % of their vertices, +800 m)
  bbox: { s: 45.02, w: 6.62, n: 45.1, e: 6.77 },
  snowAoi: [6.62, 45.02, 6.77, 45.1],
  // no resort report: no open resort snow-report feed here
  runs: {
    KEEP: {},
    // neighbouring ski areas whose OSM outline lies inside the box
    OTHER_AREAS: /via ?lattea|sauze|sestriere|claviere|montgen|névache|valfr[ée]jus/i,
    EXCLUDE_NAMES: /(?!)/, // keep unnamed OSM runs: shown as links
    SECTOR_OF: {},
    RESORTS: [
      { id: 'campo-smith', name: 'Campo Smith – Colomion', ref: [6.7, 45.07], village: [6.7032, 45.0783] },
      { id: 'jafferau', name: 'Jafferau', ref: [6.73, 45.09], village: [6.7032, 45.0783] },
      { id: 'melezet', name: 'Melezet', ref: [6.68, 45.05], village: [6.6843, 45.0604] },
    ],
    OFFICIAL: null, // no Lumiplan map: OpenStreetMap alone
    MELT_POINT: [6.695, 45.06],
  },
  runsApp: {
    unit: 'sector', center: [6.695, 45.06], zoom: 12,
    official: { open: 'https://www.bardonecchiaski.com/en/live-info/open-lifts', url: 'https://www.bardonecchiaski.com/', host: 'bardonecchiaski.com', of: { fr: 'de Bardonecchia', en: 'Bardonecchia' } },
    short: {'campo-smith':'Campo Smith',jafferau:'Jafferau',melezet:'Melezet'},
    kicker: { fr: 'Bardonecchia en chiffres', en: 'Bardonecchia in numbers' },
    lead: { fr: 'Longueur, dénivelé, pente, soleil, neige : chaque piste de Bardonecchia, calculée à partir du relief TINITALY de l’INGV (10 m) et de la carte OpenStreetMap. Touchez une piste sur la carte pour ouvrir sa fiche.',
      en: 'Length, drop, slope, sun, snow: every run of Bardonecchia, computed from INGV’s TINITALY terrain (10 m) and the OpenStreetMap map. Tap a run on the map to open its card.' },
    unitsNote: { fr: 'Campo Smith – Colomion, Jafferau et Melezet', en: 'Campo Smith – Colomion, Jafferau and Melezet' },
    weather: { fr: 'Neige & météo à Bardonecchia', en: 'Snow & weather at Bardonecchia' },
    calib: { fr: 'calée sur Les Sybelles (même méthode)', en: 'calibrated on Les Sybelles (same method)' },
  },
};

const st = (src, id, name, elev, lat, lon, kind, at, of, short) => ({ src, id, name, short: short || name, elev, lat, lon, kind, at, of });
// nivo: arpap Bardonecchia Pranudin (2045 m, 5.2 km from the box centre); auto: arpap Prerichard (1302 m, 1.1 km from the village)
const NIVO = st('arpap', '012', 'Bardonecchia Pranudin', 2045, 45.1063, 6.708, 'nivo', { fr: 'à Bardonecchia Pranudin', en: 'at Bardonecchia Pranudin' }, { fr: 'de Bardonecchia Pranudin', en: 'of Bardonecchia Pranudin' });
const AUTO = st('arpap', '152', 'Prerichard', 1302, 45.075, 6.7164, 'auto', { fr: 'à Prerichard', en: 'at Prerichard' }, { fr: 'de Prerichard', en: 'of Prerichard' });

export const RESORTS = {
  'bardonecchia': {
    id: 'bardonecchia', name: 'Bardonecchia', app: 'Bardonecchia Météo',
    at: { fr: 'à Bardonecchia', en: 'at Bardonecchia' }, of: { fr: 'de Bardonecchia', en: 'of Bardonecchia' },
    region: { fr: 'Piémont, Italie', en: 'Piedmont, Italy' },
    nivo: NIVO, auto: AUTO, stations: [NIVO, AUTO],
    lat: 45.0783, lon: 6.7032, elev: 1285,
    base: { z: 1285, name: 'Bardonecchia' },
    top: { z: 2715, at: [45.0872, 6.7666], name: 'Ban' },
    low: { z: 1285, name: 'Bardonecchia' },
    levels: [
      { z: 1285, fr: 'Bardonecchia', en: 'Bardonecchia' },
      { z: 1819, fr: 'Chesal', en: 'Chesal' },
      { z: 2231, fr: 'La Selletta', en: 'La Selletta' },
      { z: 2715, fr: 'Ban', en: 'Ban' },
    ],
    map: { center: [6.695, 45.06], zoom: 11.9 },
    resortPage: { fr: 'https://www.bardonecchiaski.com/', en: 'https://www.bardonecchiaski.com/' },
    // EAWS avalanche bulletin (Arpa Piemonte / AINEVA), micro-region IT-21-TO-03 "Alte Valli Susa e Chisone" at the village
    ava: { fr: 'zone Alte Valli Susa e Chisone', en: 'Alte Valli Susa e Chisone zone', region: 'IT-21-TO-03', provider: 'eaws', service: 'Arpa Piemonte / AINEVA', url: 'https://bollettini.aineva.it/' },
    avaMassif: null,
    dataDir: '',
  },
};

export const COMMON = {
  nivo: NIVO, auto: AUTO,
  stations: [NIVO, AUTO],
  // snow-depth stations for the snowpack calibration
  snowStations: [
    { src: 'arpap', id: '012', name: 'Bardonecchia Pranudin', elev: 2045, lat: 45.1063, lon: 6.708 },
    { src: 'arpap', id: 'S2960', name: 'Chateau Beaulard', elev: 1831, lat: 45.0262, lon: 6.7538 },
    { src: 'arpap', id: 'S3238', name: 'Bardonecchia Pian Del Sole', elev: 1576, lat: 45.0643, lon: 6.7042 },
    { src: 'arpap', id: 'S2619', name: 'San Sicario', elev: 2087, lat: 44.9675, lon: 6.8361 },
    { src: 'arpap', id: '257', name: 'Colle Bercia', elev: 2200, lat: 44.9211, lon: 6.7831 },
  ],
  bounds: [[6.5, 44.94], [6.89, 45.18]],
  places: [
    { name: 'Bardonecchia', lat: 45.0783, lon: 6.7032, z: 1285, kind: 'village' },
    { name: 'Melezet', lat: 45.0604, lon: 6.6843, z: 1365, kind: 'village' },
    { name: 'Chesal', lat: 45.0467, lon: 6.6934, z: 1819, kind: 'hamlet' },
    { name: 'La Selletta', lat: 45.0405, lon: 6.709, z: 2231, kind: 'hamlet' },
    { name: 'Ban', lat: 45.0872, lon: 6.7666, z: 2715, kind: 'peak' },
  ],
};

export const MF = null;
export const cams = () => [];
