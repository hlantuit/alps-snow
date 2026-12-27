// Davos Klosters (Graubünden, Switzerland): written by .work/ch/swiss20.mjs (2026-12-08) from a hand-written spec
// (rough box, sectors, village, operator) and open lookups: box and lift tops from OpenStreetMap, elevations swissALTI3D,
// stations MeteoSwiss SwissMetNet (nearest with snow depth) and SLF IMIS (flat-field snow), SLF warning sector at the village.
export const DOMAIN = { id: 'davos-klosters', name: 'Davos Klosters', country: 'CH', region: { fr: 'Grisons, Suisse', en: 'Graubünden, Switzerland' },
  at: { fr: 'à Davos Klosters', en: 'at Davos Klosters' }, of: { fr: 'de Davos Klosters', en: 'of Davos Klosters' }, mapLabel: 'Relief de Davos Klosters',
  credits: { fr: 'Stations <a href="https://www.meteosuisse.admin.ch/" target="_blank" rel="noopener">MétéoSuisse</a> et <a href="https://www.slf.ch/" target="_blank" rel="noopener">SLF</a>, données ouvertes',
    en: '<a href="https://www.meteoswiss.admin.ch/" target="_blank" rel="noopener">MeteoSwiss</a> and <a href="https://www.slf.ch/" target="_blank" rel="noopener">SLF</a> stations, open data' },
  // box of the OpenStreetMap runs and lifts (0.5-99.5 % of their vertices, +800 m)
  bbox: { s: 46.722, w: 9.752, n: 46.93, e: 9.906 },
  snowAoi: [9.752, 46.722, 9.906, 46.93],
  // no resort report: Switzerland has no open resort snow-report feed
  runs: {
    KEEP: {},
    // neighbouring ski areas whose OSM outline lies inside the box
    // neighbouring ski areas whose OSM outline lies inside the box
    OTHER_AREAS: /pany/i,
    EXCLUDE_NAMES: /(?!)/, // keep unnamed OSM runs (many Swiss runs have no name in OSM): shown as links
    SECTOR_OF: {},
    RESORTS: [
      { id: 'parsenn', name: 'Parsenn', ref: [9.815, 46.845], village: [9.836, 46.809] },
      { id: 'jakobshorn', name: 'Jakobshorn', ref: [9.85, 46.775], village: [9.823, 46.795] },
      { id: 'rinerhorn', name: 'Rinerhorn', ref: [9.8, 46.72], village: [9.787, 46.74] },
      { id: 'madrisa', name: 'Madrisa', ref: [9.885, 46.895], village: [9.88, 46.885] },
    ],
    OFFICIAL: null, // no Lumiplan map in Switzerland: OpenStreetMap alone
    MELT_POINT: [9.829, 46.826],
  },
  runsApp: {
    unit: 'sector', center: [9.829, 46.826], zoom: 11,
    official: { open: 'https://www.davos.ch/en/discover/mountains-in-davos-klosters/winter-sports-report/lifts-and-piste-report', url: 'https://www.davos.ch/', host: 'davos.ch', of: { fr: 'de Davos Klosters', en: 'Davos Klosters' } },
    short: {parsenn:'Parsenn',jakobshorn:'Jakobshorn',rinerhorn:'Rinerhorn',madrisa:'Madrisa'},
    kicker: { fr: 'Davos Klosters en chiffres', en: 'Davos Klosters in numbers' },
    lead: { fr: 'Longueur, dénivelé, pente, soleil, neige : chaque piste de Davos Klosters, calculée à partir du relief swissALTI3D de swisstopo et de la carte OpenStreetMap. Touchez une piste sur la carte pour ouvrir sa fiche.',
      en: 'Length, drop, slope, sun, snow: every run of Davos Klosters, computed from swisstopo’s swissALTI3D terrain and the OpenStreetMap map. Tap a run on the map to open its card.' },
    unitsNote: { fr: 'Parsenn, Jakobshorn, Rinerhorn et Madrisa', en: 'Parsenn, Jakobshorn, Rinerhorn and Madrisa' },
    weather: { fr: 'Neige & météo à Davos Klosters', en: 'Snow & weather at Davos Klosters' },
    calib: { fr: 'calée sur Les Sybelles (même méthode)', en: 'calibrated on Les Sybelles (same method)' },
  },
};

const st = (src, id, name, elev, lat, lon, kind, at, of, short) => ({ src, id, name, short: short || name, elev, lat, lon, kind, at, of });
// nivo: SLF IMIS Kreuzweg (2290 m, flat snow field, 3.4 km from the box centre); auto: MeteoSwiss Davos (1594 m, 1.3 km from the village)
const NIVO = st('slf', 'PAR2', 'Kreuzweg', 2290, 46.8517, 9.8048, 'nivo', { fr: 'à Kreuzweg', en: 'at Kreuzweg' }, { fr: 'de Kreuzweg', en: 'of Kreuzweg' });
const AUTO = st('meteoswiss', 'DAV', 'Davos', 1594, 46.812969, 9.843558, 'auto', { fr: 'à Davos', en: 'at Davos' }, { fr: 'de Davos', en: 'of Davos' });

export const RESORTS = {
  'davos-klosters': {
    id: 'davos-klosters', name: 'Davos Klosters', app: 'Davos Klosters Météo',
    at: { fr: 'à Davos Klosters', en: 'at Davos Klosters' }, of: { fr: 'de Davos Klosters', en: 'of Davos Klosters' },
    region: { fr: 'Grisons, Suisse', en: 'Graubünden, Switzerland' },
    nivo: NIVO, auto: AUTO, stations: [NIVO, AUTO],
    lat: 46.8027, lon: 9.836, elev: 1562,
    base: { z: 1562, name: 'Davos' },
    top: { z: 2811, at: [46.8343, 9.7962], name: 'Weissfluhgipfel' },
    low: { z: 1562, name: 'Davos' },
    levels: [
      { z: 1562, fr: 'Davos', en: 'Davos' },
      { z: 1993, fr: 'Albeina', en: 'Albeina' },
      { z: 2436, fr: 'Parsennfurgga', en: 'Parsennfurgga' },
      { z: 2811, fr: 'Weissfluhgipfel', en: 'Weissfluhgipfel' },
    ],
    map: { center: [9.829, 46.826], zoom: 10.9 },
    resortPage: { fr: 'https://www.davos.ch/', en: 'https://www.davos.ch/' },
    // SLF avalanche bulletin, warning sector 5123 "Davos" (findByLocWGS84 at the village)
    ava: { fr: 'secteur Davos', en: 'Davos sector', region: 'CH-5123', provider: 'slf', url: 'https://www.slf.ch/fr/bulletin-davalanches-et-situation-nivologique/' },
    avaMassif: null,
    dataDir: '',
  },
};

export const COMMON = {
  nivo: NIVO, auto: AUTO,
  stations: [NIVO, AUTO],
  // snow-depth stations for the snowpack calibration (flat snow sites)
  snowStations: [
    { src: 'meteoswiss', id: 'DAV', name: 'Davos', elev: 1594, lat: 46.812969, lon: 9.843558 },
    { src: 'slf', id: 'WFJ2', name: 'Weissfluhjoch', elev: 2536, lat: 46.8296, lon: 9.8093 },
    { src: 'slf', id: 'SLF2', name: 'Davos Stilli (SLF)', elev: 1563, lat: 46.8128, lon: 9.8483 },
    { src: 'slf', id: 'PAR2', name: 'Kreuzweg', elev: 2290, lat: 46.8517, lon: 9.8048 },
    { src: 'slf', id: 'DAV3', name: 'Hanengretji', elev: 2455, lat: 46.7888, lon: 9.774 },
  ],
  bounds: [[9.632, 46.642], [10.026, 47.01]],
  places: [
    { name: 'Davos', lat: 46.8027, lon: 9.836, z: 1562, kind: 'village' },
    { name: 'Jakobshorn', lat: 46.795, lon: 9.823, z: 1544, kind: 'village' },
    { name: 'Rinerhorn', lat: 46.74, lon: 9.787, z: 1664, kind: 'village' },
    { name: 'Madrisa', lat: 46.885, lon: 9.88, z: 1207, kind: 'village' },
    { name: 'Albeina', lat: 46.9075, lon: 9.8652, z: 1993, kind: 'hamlet' },
    { name: 'Parsennfurgga', lat: 46.8489, lon: 9.8121, z: 2436, kind: 'hamlet' },
    { name: 'Weissfluhgipfel', lat: 46.8343, lon: 9.7962, z: 2811, kind: 'peak' },
  ],
};

export const MF = null;
export const cams = () => [];
