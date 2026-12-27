// Gstaad (Bern, Switzerland): written by .work/ch/swiss20.mjs (2026-12-08) from a hand-written spec
// (rough box, sectors, village, operator) and open lookups: box and lift tops from OpenStreetMap, elevations swissALTI3D,
// stations MeteoSwiss SwissMetNet (nearest with snow depth) and SLF IMIS (flat-field snow), SLF warning sector at the village.
export const DOMAIN = { id: 'gstaad', name: 'Gstaad', country: 'CH', region: { fr: 'Berne, Suisse', en: 'Bern, Switzerland' },
  at: { fr: 'à Gstaad', en: 'at Gstaad' }, of: { fr: 'de Gstaad', en: 'of Gstaad' }, mapLabel: 'Relief de Gstaad',
  credits: { fr: 'Stations <a href="https://www.meteosuisse.admin.ch/" target="_blank" rel="noopener">MétéoSuisse</a> et <a href="https://www.slf.ch/" target="_blank" rel="noopener">SLF</a>, données ouvertes',
    en: '<a href="https://www.meteoswiss.admin.ch/" target="_blank" rel="noopener">MeteoSwiss</a> and <a href="https://www.slf.ch/" target="_blank" rel="noopener">SLF</a> stations, open data' },
  // box of the OpenStreetMap runs and lifts (0.5-99.5 % of their vertices, +800 m)
  bbox: { s: 46.421, w: 7.196, n: 46.557, e: 7.44 },
  snowAoi: [7.196, 46.421, 7.44, 46.557],
  // no resort report: Switzerland has no open resort snow-report feed
  runs: {
    KEEP: {},
    // neighbouring ski areas whose OSM outline lies inside the box
    // neighbouring ski areas whose OSM outline lies inside the box
    OTHER_AREAS: /betelberg/i,
    EXCLUDE_NAMES: /(?!)/, // keep unnamed OSM runs (many Swiss runs have no name in OSM): shown as links
    SECTOR_OF: {},
    RESORTS: [
      { id: 'hornberg', name: 'Saanerslochgrat – Hornberg', ref: [7.33, 46.5], village: [7.324, 46.495] },
      { id: 'rinderberg', name: 'Rinderberg – Zweisimmen', ref: [7.37, 46.53], village: [7.374, 46.555] },
      { id: 'wispile-eggli', name: 'Eggli – Wispile – Rellerli', ref: [7.26, 46.47], village: [7.286, 46.475] },
    ],
    OFFICIAL: null, // no Lumiplan map in Switzerland: OpenStreetMap alone
    MELT_POINT: [7.318, 46.489],
  },
  runsApp: {
    unit: 'sector', center: [7.318, 46.489], zoom: 11.3,
    official: { open: 'https://www.gstaad.ch/winter/erleben-geniessen/ski-snowboard/pistenbericht', url: 'https://www.gstaad.ch/', host: 'gstaad.ch', of: { fr: 'de Gstaad', en: 'Gstaad' } },
    short: {hornberg:'Saanerslochgrat',rinderberg:'Rinderberg','wispile-eggli':'Eggli'},
    kicker: { fr: 'Gstaad en chiffres', en: 'Gstaad in numbers' },
    lead: { fr: 'Longueur, dénivelé, pente, soleil, neige : chaque piste de Gstaad, calculée à partir du relief swissALTI3D de swisstopo et de la carte OpenStreetMap. Touchez une piste sur la carte pour ouvrir sa fiche.',
      en: 'Length, drop, slope, sun, snow: every run of Gstaad, computed from swisstopo’s swissALTI3D terrain and the OpenStreetMap map. Tap a run on the map to open its card.' },
    unitsNote: { fr: 'Saanerslochgrat – Hornberg, Rinderberg – Zweisimmen et Eggli – Wispile – Rellerli', en: 'Saanerslochgrat – Hornberg, Rinderberg – Zweisimmen and Eggli – Wispile – Rellerli' },
    weather: { fr: 'Neige & météo à Gstaad', en: 'Snow & weather at Gstaad' },
    calib: { fr: 'calée sur Les Sybelles (même méthode)', en: 'calibrated on Les Sybelles (same method)' },
  },
};

const st = (src, id, name, elev, lat, lon, kind, at, of, short) => ({ src, id, name, short: short || name, elev, lat, lon, kind, at, of });
// nivo: SLF IMIS Trüttlisbergpass (1970 m, flat snow field, 8.5 km from the box centre); auto: MeteoSwiss Château-d'Oex (1028 m, 11.2 km from the village)
const NIVO = st('slf', 'LAU2', 'Trüttlisbergpass', 1970, 46.426, 7.3799, 'nivo', { fr: 'à Trüttlisbergpass', en: 'at Trüttlisbergpass' }, { fr: 'de Trüttlisbergpass', en: 'of Trüttlisbergpass' });
const AUTO = st('meteoswiss', 'CHD', 'Château-d\'Oex', 1028, 46.479819, 7.139656, 'auto', { fr: 'à Château-d\'Oex', en: 'at Château-d\'Oex' }, { fr: 'de Château-d\'Oex', en: 'of Château-d\'Oex' });

export const RESORTS = {
  'gstaad': {
    id: 'gstaad', name: 'Gstaad', app: 'Gstaad Météo',
    at: { fr: 'à Gstaad', en: 'at Gstaad' }, of: { fr: 'de Gstaad', en: 'of Gstaad' },
    region: { fr: 'Berne, Suisse', en: 'Bern, Switzerland' },
    nivo: NIVO, auto: AUTO, stations: [NIVO, AUTO],
    lat: 46.475, lon: 7.286, elev: 1050,
    base: { z: 1050, name: 'Gstaad' },
    top: { z: 2158, at: [46.4597, 7.2046], name: 'La Videmanette' },
    low: { z: 1050, name: 'Gstaad' },
    levels: [
      { z: 1050, fr: 'Gstaad', en: 'Gstaad' },
      { z: 1451, fr: 'Saanenwald', en: 'Saanenwald' },
      { z: 1810, fr: 'Horneggli', en: 'Horneggli' },
      { z: 2158, fr: 'La Videmanette', en: 'La Videmanette' },
    ],
    map: { center: [7.318, 46.489], zoom: 11.2 },
    resortPage: { fr: 'https://www.gstaad.ch/', en: 'https://www.gstaad.ch/' },
    // SLF avalanche bulletin, warning sector 1222 "Gstaad" (findByLocWGS84 at the village)
    ava: { fr: 'secteur Gstaad', en: 'Gstaad sector', region: 'CH-1222', provider: 'slf', url: 'https://www.slf.ch/fr/bulletin-davalanches-et-situation-nivologique/' },
    avaMassif: null,
    dataDir: '',
  },
};

export const COMMON = {
  nivo: NIVO, auto: AUTO,
  stations: [NIVO, AUTO],
  // snow-depth stations for the snowpack calibration (flat snow sites)
  snowStations: [
    { src: 'meteoswiss', id: 'CHD', name: 'Château-d\'Oex', elev: 1028, lat: 46.479819, lon: 7.139656 },
    { src: 'slf', id: 'LAU2', name: 'Trüttlisbergpass', elev: 1970, lat: 46.426, lon: 7.3799 },
    { src: 'slf', id: 'OBM2', name: 'Obere Meiel', elev: 2097, lat: 46.4218, lon: 7.2144 },
    { src: 'slf', id: 'FAE2', name: 'Färmel', elev: 1971, lat: 46.5204, lon: 7.4952 },
    { src: 'slf', id: 'JAU2', name: 'Fochsen', elev: 1707, lat: 46.633, lon: 7.2745 },
  ],
  bounds: [[7.076, 46.341], [7.56, 46.637]],
  places: [
    { name: 'Gstaad', lat: 46.475, lon: 7.286, z: 1050, kind: 'village' },
    { name: 'Saanerslochgrat', lat: 46.495, lon: 7.324, z: 1721, kind: 'village' },
    { name: 'Rinderberg', lat: 46.555, lon: 7.374, z: 943, kind: 'village' },
    { name: 'Saanenwald', lat: 46.5078, lon: 7.3165, z: 1451, kind: 'hamlet' },
    { name: 'Horneggli', lat: 46.4923, lon: 7.3144, z: 1810, kind: 'hamlet' },
    { name: 'La Videmanette', lat: 46.4597, lon: 7.2046, z: 2158, kind: 'peak' },
  ],
};

export const MF = null;
export const cams = () => [];
