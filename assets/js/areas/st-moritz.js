// St. Moritz – Corviglia & Corvatsch (Graubünden, Switzerland): written by .work/ch/swiss20.mjs (2026-12-08) from a hand-written spec
// (rough box, sectors, village, operator) and open lookups: box and lift tops from OpenStreetMap, elevations swissALTI3D,
// stations MeteoSwiss SwissMetNet (nearest with snow depth) and SLF IMIS (flat-field snow), SLF warning sector at the village.
export const DOMAIN = { id: 'st-moritz', name: 'St. Moritz – Corviglia & Corvatsch', country: 'CH', region: { fr: 'Grisons, Suisse', en: 'Graubünden, Switzerland' },
  at: { fr: 'à St. Moritz – Corviglia & Corvatsch', en: 'at St. Moritz – Corviglia & Corvatsch' }, of: { fr: 'de St. Moritz – Corviglia & Corvatsch', en: 'of St. Moritz – Corviglia & Corvatsch' }, mapLabel: 'Relief de St. Moritz – Corviglia & Corvatsch',
  credits: { fr: 'Stations <a href="https://www.meteosuisse.admin.ch/" target="_blank" rel="noopener">MétéoSuisse</a> et <a href="https://www.slf.ch/" target="_blank" rel="noopener">SLF</a>, données ouvertes',
    en: '<a href="https://www.meteoswiss.admin.ch/" target="_blank" rel="noopener">MeteoSwiss</a> and <a href="https://www.slf.ch/" target="_blank" rel="noopener">SLF</a> stations, open data' },
  // box of the OpenStreetMap runs and lifts (0.5-99.5 % of their vertices, +800 m)
  bbox: { s: 46.39, w: 9.7, n: 46.545, e: 9.872 },
  snowAoi: [9.7, 46.39, 9.872, 46.545],
  // no resort report: Switzerland has no open resort snow-report feed
  runs: {
    KEEP: {},
    // neighbouring ski areas whose OSM outline lies inside the box
    // neighbouring ski areas whose OSM outline lies inside the box
    OTHER_AREAS: /samedan|aela|maloja/i,
    EXCLUDE_NAMES: /(?!)/, // keep unnamed OSM runs (many Swiss runs have no name in OSM): shown as links
    SECTOR_OF: {},
    RESORTS: [
      { id: 'corviglia', name: 'Corviglia', ref: [9.815, 46.51], village: [9.838, 46.498] },
      { id: 'corvatsch', name: 'Corvatsch – Furtschellas', ref: [9.8, 46.43], village: [9.804, 46.457] },
    ],
    OFFICIAL: null, // no Lumiplan map in Switzerland: OpenStreetMap alone
    MELT_POINT: [9.786, 46.468],
  },
  runsApp: {
    unit: 'sector', center: [9.786, 46.468], zoom: 11.4,
    official: { open: 'https://www.mountains.ch/de/anlagen', url: 'https://www.mountains.ch/', host: 'mountains.ch', of: { fr: 'de St. Moritz – Corviglia & Corvatsch', en: 'St. Moritz – Corviglia & Corvatsch' } },
    short: {corviglia:'Corviglia',corvatsch:'Corvatsch'},
    kicker: { fr: 'St. Moritz – Corviglia & Corvatsch en chiffres', en: 'St. Moritz – Corviglia & Corvatsch in numbers' },
    lead: { fr: 'Longueur, dénivelé, pente, soleil, neige : chaque piste de St. Moritz – Corviglia & Corvatsch, calculée à partir du relief swissALTI3D de swisstopo et de la carte OpenStreetMap. Touchez une piste sur la carte pour ouvrir sa fiche.',
      en: 'Length, drop, slope, sun, snow: every run of St. Moritz – Corviglia & Corvatsch, computed from swisstopo’s swissALTI3D terrain and the OpenStreetMap map. Tap a run on the map to open its card.' },
    unitsNote: { fr: 'Corviglia et Corvatsch – Furtschellas', en: 'Corviglia and Corvatsch – Furtschellas' },
    weather: { fr: 'Neige & météo à St. Moritz – Corviglia & Corvatsch', en: 'Snow & weather at St. Moritz – Corviglia & Corvatsch' },
    calib: { fr: 'calée sur Les Sybelles (même méthode)', en: 'calibrated on Les Sybelles (same method)' },
  },
};

const st = (src, id, name, elev, lat, lon, kind, at, of, short) => ({ src, id, name, short: short || name, elev, lat, lon, kind, at, of });
// nivo: SLF IMIS Tscheppa (2730 m, flat snow field, 3.6 km from the box centre); auto: MeteoSwiss Samedan (1709 m, 4.5 km from the village)
const NIVO = st('slf', 'LAG2', 'Tscheppa', 2730, 46.4514, 9.7446, 'nivo', { fr: 'à Tscheppa', en: 'at Tscheppa' }, { fr: 'de Tscheppa', en: 'of Tscheppa' });
const AUTO = st('meteoswiss', 'SAM', 'Samedan', 1709, 46.526247, 9.879469, 'auto', { fr: 'à Samedan', en: 'at Samedan' }, { fr: 'de Samedan', en: 'of Samedan' });

export const RESORTS = {
  'st-moritz': {
    id: 'st-moritz', name: 'St. Moritz – Corviglia & Corvatsch', app: 'St. Moritz – Corviglia & Corvatsch Météo',
    at: { fr: 'à St. Moritz – Corviglia & Corvatsch', en: 'at St. Moritz – Corviglia & Corvatsch' }, of: { fr: 'de St. Moritz – Corviglia & Corvatsch', en: 'of St. Moritz – Corviglia & Corvatsch' },
    region: { fr: 'Grisons, Suisse', en: 'Graubünden, Switzerland' },
    nivo: NIVO, auto: AUTO, stations: [NIVO, AUTO],
    lat: 46.498, lon: 9.838, elev: 1832,
    base: { z: 1832, name: 'St. Moritz' },
    top: { z: 3296, at: [46.4180, 9.8214], name: 'Corvatsch' },
    low: { z: 1832, name: 'St. Moritz' },
    levels: [
      { z: 1832, fr: 'St. Moritz', en: 'St. Moritz' },
      { z: 2311, fr: 'La Chüdera', en: 'La Chüdera' },
      { z: 2827, fr: 'Fuorcla Glüna', en: 'Fuorcla Glüna' },
      { z: 3296, fr: 'Corvatsch', en: 'Corvatsch' },
    ],
    map: { center: [9.786, 46.468], zoom: 11.3 },
    resortPage: { fr: 'https://www.mountains.ch/', en: 'https://www.mountains.ch/' },
    // SLF avalanche bulletin, warning sector 7114 "St. Moritz" (findByLocWGS84 at the village)
    ava: { fr: 'secteur St. Moritz', en: 'St. Moritz sector', region: 'CH-7114', provider: 'slf', url: 'https://www.slf.ch/fr/bulletin-davalanches-et-situation-nivologique/' },
    avaMassif: null,
    dataDir: '',
  },
};

export const COMMON = {
  nivo: NIVO, auto: AUTO,
  stations: [NIVO, AUTO],
  // snow-depth stations for the snowpack calibration (flat snow sites)
  snowStations: [
    { src: 'meteoswiss', id: 'SAM', name: 'Samedan', elev: 1709, lat: 46.526247, lon: 9.879469 },
    { src: 'slf', id: 'LAG2', name: 'Tscheppa', elev: 2730, lat: 46.4514, lon: 9.7446 },
    { src: 'slf', id: 'JUL2', name: 'Vairana', elev: 2426, lat: 46.4785, lon: 9.6923 },
    { src: 'slf', id: 'LAG3', name: 'Materdell', elev: 2300, lat: 46.4245, lon: 9.6978 },
    { src: 'slf', id: 'BEV2', name: 'Valetta', elev: 2512, lat: 46.5396, lon: 9.8371 },
  ],
  bounds: [[9.58, 46.31], [9.992, 46.625]],
  places: [
    { name: 'St. Moritz', lat: 46.498, lon: 9.838, z: 1832, kind: 'village' },
    { name: 'Corvatsch', lat: 46.457, lon: 9.804, z: 1793, kind: 'village' },
    { name: 'La Chüdera', lat: 46.4223, lon: 9.7837, z: 2311, kind: 'hamlet' },
    { name: 'Fuorcla Glüna', lat: 46.5239, lon: 9.7933, z: 2827, kind: 'hamlet' },
  ],
};

export const MF = null;
export const cams = () => [];
