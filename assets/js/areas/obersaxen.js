// Obersaxen Mundaun Val Lumnezia (Graubünden, Switzerland): written by .work/ch/swiss20.mjs (2026-12-08) from a hand-written spec
// (rough box, sectors, village, operator) and open lookups: box and lift tops from OpenStreetMap, elevations swissALTI3D,
// stations MeteoSwiss SwissMetNet (nearest with snow depth) and SLF IMIS (flat-field snow), SLF warning sector at the village.
export const DOMAIN = { id: 'obersaxen', name: 'Obersaxen Mundaun Val Lumnezia', country: 'CH', region: { fr: 'Grisons, Suisse', en: 'Graubünden, Switzerland' },
  at: { fr: 'à Obersaxen Mundaun Val Lumnezia', en: 'at Obersaxen Mundaun Val Lumnezia' }, of: { fr: 'd’Obersaxen Mundaun Val Lumnezia', en: 'of Obersaxen Mundaun Val Lumnezia' }, mapLabel: 'Relief d’Obersaxen Mundaun Val Lumnezia',
  credits: { fr: 'Stations <a href="https://www.meteosuisse.admin.ch/" target="_blank" rel="noopener">MétéoSuisse</a> et <a href="https://www.slf.ch/" target="_blank" rel="noopener">SLF</a>, données ouvertes',
    en: '<a href="https://www.meteoswiss.admin.ch/" target="_blank" rel="noopener">MeteoSwiss</a> and <a href="https://www.slf.ch/" target="_blank" rel="noopener">SLF</a> stations, open data' },
  // box of the OpenStreetMap runs and lifts (0.5-99.5 % of their vertices, +800 m)
  bbox: { s: 46.692, w: 9.057, n: 46.79, e: 9.186 },
  snowAoi: [9.057, 46.692, 9.186, 46.79],
  // no resort report: Switzerland has no open resort snow-report feed
  runs: {
    KEEP: {},
    // neighbouring ski areas whose OSM outline lies inside the box
    // neighbouring ski areas whose OSM outline lies inside the box
    OTHER_AREAS: /brigels/i,
    EXCLUDE_NAMES: /(?!)/, // keep unnamed OSM runs (many Swiss runs have no name in OSM): shown as links
    SECTOR_OF: {},
    RESORTS: [
      { id: 'obersaxen', name: 'Obersaxen', ref: [9.095, 46.73], village: [9.097, 46.748] },
      { id: 'mundaun', name: 'Mundaun – Val Lumnezia', ref: [9.155, 46.74], village: [9.16, 46.755] },
    ],
    OFFICIAL: null, // no Lumiplan map in Switzerland: OpenStreetMap alone
    MELT_POINT: [9.122, 46.741],
  },
  runsApp: {
    unit: 'sector', center: [9.122, 46.741], zoom: 12.1,
    official: { url: 'https://www.obersaxen-mundaun.ch/', host: 'obersaxen-mundaun.ch', of: { fr: 'd’Obersaxen Mundaun Val Lumnezia', en: 'Obersaxen Mundaun Val Lumnezia' } },
    short: {obersaxen:'Obersaxen',mundaun:'Mundaun'},
    kicker: { fr: 'Obersaxen Mundaun Val Lumnezia en chiffres', en: 'Obersaxen Mundaun Val Lumnezia in numbers' },
    lead: { fr: 'Longueur, dénivelé, pente, soleil, neige : chaque piste d’Obersaxen Mundaun Val Lumnezia, calculée à partir du relief swissALTI3D de swisstopo et de la carte OpenStreetMap. Touchez une piste sur la carte pour ouvrir sa fiche.',
      en: 'Length, drop, slope, sun, snow: every run of Obersaxen Mundaun Val Lumnezia, computed from swisstopo’s swissALTI3D terrain and the OpenStreetMap map. Tap a run on the map to open its card.' },
    unitsNote: { fr: 'Obersaxen et Mundaun – Val Lumnezia', en: 'Obersaxen and Mundaun – Val Lumnezia' },
    weather: { fr: 'Neige & météo à Obersaxen Mundaun Val Lumnezia', en: 'Snow & weather at Obersaxen Mundaun Val Lumnezia' },
    calib: { fr: 'calée sur Les Sybelles (même méthode)', en: 'calibrated on Les Sybelles (same method)' },
  },
};

const st = (src, id, name, elev, lat, lon, kind, at, of, short) => ({ src, id, name, short: short || name, elev, lat, lon, kind, at, of });
// nivo: SLF IMIS Alp Calasa (2064 m, flat snow field, 9.8 km from the box centre); auto: MeteoSwiss Disentis (1197 m, 19.1 km from the village)
const NIVO = st('slf', 'VLS2', 'Alp Calasa', 2064, 46.6744, 9.2052, 'nivo', { fr: 'à Alp Calasa', en: 'at Alp Calasa' }, { fr: 'd’Alp Calasa', en: 'of Alp Calasa' });
const AUTO = st('meteoswiss', 'DIS', 'Disentis', 1197, 46.706569, 8.853478, 'auto', { fr: 'à Disentis', en: 'at Disentis' }, { fr: 'de Disentis', en: 'of Disentis' });

export const RESORTS = {
  'obersaxen': {
    id: 'obersaxen', name: 'Obersaxen Mundaun Val Lumnezia', app: 'Obersaxen Mundaun Val Lumnezia Météo',
    at: { fr: 'à Obersaxen Mundaun Val Lumnezia', en: 'at Obersaxen Mundaun Val Lumnezia' }, of: { fr: 'd’Obersaxen Mundaun Val Lumnezia', en: 'of Obersaxen Mundaun Val Lumnezia' },
    region: { fr: 'Grisons, Suisse', en: 'Graubünden, Switzerland' },
    nivo: NIVO, auto: AUTO, stations: [NIVO, AUTO],
    lat: 46.748, lon: 9.097, elev: 1260,
    base: { z: 1260, name: 'Obersaxen' },
    top: { z: 2269, at: [46.7090, 9.1002], name: 'Piz Sezner' },
    low: { z: 1260, name: 'Obersaxen' },
    levels: [
      { z: 1260, fr: 'Obersaxen', en: 'Obersaxen' },
      { z: 1611, fr: 'Cuolm Sura', en: 'Cuolm Sura' },
      { z: 2053, fr: 'Piz Mundaun', en: 'Piz Mundaun' },
      { z: 2269, fr: 'Piz Sezner', en: 'Piz Sezner' },
    ],
    map: { center: [9.122, 46.741], zoom: 12 },
    resortPage: { fr: 'https://www.obersaxen-mundaun.ch/', en: 'https://www.obersaxen-mundaun.ch/' },
    // SLF avalanche bulletin, warning sector 5214 "Obersaxen - Safiental" (findByLocWGS84 at the village)
    ava: { fr: 'secteur Obersaxen - Safiental', en: 'Obersaxen - Safiental sector', region: 'CH-5214', provider: 'slf', url: 'https://www.slf.ch/fr/bulletin-davalanches-et-situation-nivologique/' },
    avaMassif: null,
    dataDir: '',
  },
};

export const COMMON = {
  nivo: NIVO, auto: AUTO,
  stations: [NIVO, AUTO],
  // snow-depth stations for the snowpack calibration (flat snow sites)
  snowStations: [
    { src: 'meteoswiss', id: 'DIS', name: 'Disentis', elev: 1197, lat: 46.706569, lon: 8.853478 },
    { src: 'slf', id: 'TUM2', name: 'Val Miez', elev: 2191, lat: 46.7811, lon: 9.0215 },
    { src: 'slf', id: 'VLS2', name: 'Alp Calasa', elev: 2064, lat: 46.6744, lon: 9.2052 },
    { src: 'slf', id: 'CMA2', name: 'La Fuorcla', elev: 2325, lat: 46.8469, lon: 9.1835 },
    { src: 'slf', id: 'MUT2', name: 'Mutten', elev: 2481, lat: 46.8588, lon: 9.0175 },
  ],
  bounds: [[8.937, 46.612], [9.306, 46.87]],
  places: [
    { name: 'Obersaxen', lat: 46.748, lon: 9.097, z: 1260, kind: 'village' },
    { name: 'Mundaun', lat: 46.755, lon: 9.16, z: 1523, kind: 'village' },
    { name: 'Cuolm Sura', lat: 46.7507, lon: 9.1464, z: 1611, kind: 'hamlet' },
    { name: 'Piz Mundaun', lat: 46.7419, lon: 9.1578, z: 2053, kind: 'hamlet' },
    { name: 'Piz Sezner', lat: 46.709, lon: 9.1002, z: 2269, kind: 'peak' },
  ],
};

export const MF = null;
export const cams = () => [];
