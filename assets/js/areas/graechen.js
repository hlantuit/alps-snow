// Grächen (Valais, Switzerland): written by .work/ch/swiss20.mjs (2026-12-15) from a hand-written spec
// (rough box, sectors, village, operator) and open lookups: box and lift tops from OpenStreetMap, elevations swissALTI3D,
// stations MeteoSwiss SwissMetNet (nearest with snow depth) and SLF IMIS (flat-field snow), SLF warning sector at the village.
export const DOMAIN = { id: 'graechen', name: 'Grächen', country: 'CH', region: { fr: 'Valais, Suisse', en: 'Valais, Switzerland' },
  at: { fr: 'à Grächen', en: 'at Grächen' }, of: { fr: 'de Grächen', en: 'of Grächen' }, mapLabel: 'Relief de Grächen',
  credits: { fr: 'Stations <a href="https://www.meteosuisse.admin.ch/" target="_blank" rel="noopener">MétéoSuisse</a> et <a href="https://www.slf.ch/" target="_blank" rel="noopener">SLF</a>, données ouvertes',
    en: '<a href="https://www.meteoswiss.admin.ch/" target="_blank" rel="noopener">MeteoSwiss</a> and <a href="https://www.slf.ch/" target="_blank" rel="noopener">SLF</a> stations, open data' },
  // box of the OpenStreetMap runs and lifts (0.5-99.5 % of their vertices, +800 m)
  bbox: { s: 46.165, w: 7.829, n: 46.222, e: 7.879 },
  snowAoi: [7.829, 46.165, 7.879, 46.222],
  // no resort report: Switzerland has no open resort snow-report feed
  runs: {
    KEEP: {},
    OTHER_AREAS: /gspon|staldenried|saas|t[öo]rbel/i,
    EXCLUDE_NAMES: /(?!)/, // keep unnamed OSM runs: shown as links
    UNNAMED_AS_RUNS: true, // OSM names half of the km or less here: the unnamed coloured ways are runs
    SECTOR_OF: {},
    RESORTS: [
      { id: 'graechen', name: 'Grächen – Hannigalp', ref: [7.86, 46.195], village: [7.837, 46.195] },
    ],
    OFFICIAL: null, // no Lumiplan map in Switzerland: OpenStreetMap alone
    MELT_POINT: [7.854, 46.194],
  },
  runsApp: {
    unit: 'sector', center: [7.854, 46.194], zoom: 12.9,
    official: { open: 'https://graechen.ch/en/Info-service/Lift-Info', url: 'https://www.graechen.ch/', host: 'graechen.ch', of: { fr: 'de Grächen', en: 'Grächen' } },
    short: {graechen:'Grächen'},
    kicker: { fr: 'Grächen en chiffres', en: 'Grächen in numbers' },
    lead: { fr: 'Longueur, dénivelé, pente, soleil, neige : chaque piste de Grächen, calculée à partir du relief swissALTI3D de swisstopo et de la carte OpenStreetMap. Touchez une piste sur la carte pour ouvrir sa fiche.',
      en: 'Length, drop, slope, sun, snow: every run of Grächen, computed from swisstopo’s swissALTI3D terrain and the OpenStreetMap map. Tap a run on the map to open its card.' },
    unitsNote: { fr: 'Grächen – Hannigalp', en: 'Grächen – Hannigalp' },
    weather: { fr: 'Neige & météo à Grächen', en: 'Snow & weather at Grächen' },
    calib: { fr: 'calée sur Les Sybelles (même méthode)', en: 'calibrated on Les Sybelles (same method)' },
  },
};

const st = (src, id, name, elev, lat, lon, kind, at, of, short) => ({ src, id, name, short: short || name, elev, lat, lon, kind, at, of });
// nivo: SLF IMIS Seetal (2480 m, flat snow field, 3.1 km from the box centre); auto: MeteoSwiss Simplon-Dorf (1465 m, 16.9 km from the village)
const NIVO = st('slf', 'SAA2', 'Seetal', 2480, 46.1718, 7.8794, 'nivo', { fr: 'à Seetal', en: 'at Seetal' }, { fr: 'de Seetal', en: 'of Seetal' });
const AUTO = st('meteoswiss', 'SIM', 'Simplon-Dorf', 1465, 46.196825, 8.056336, 'auto', { fr: 'à Simplon-Dorf', en: 'at Simplon-Dorf' }, { fr: 'de Simplon-Dorf', en: 'of Simplon-Dorf' });

export const RESORTS = {
  'graechen': {
    id: 'graechen', name: 'Grächen', app: 'Grächen Météo',
    at: { fr: 'à Grächen', en: 'at Grächen' }, of: { fr: 'de Grächen', en: 'of Grächen' },
    region: { fr: 'Valais, Suisse', en: 'Valais, Switzerland' },
    nivo: NIVO, auto: AUTO, stations: [NIVO, AUTO],
    lat: 46.195, lon: 7.837, elev: 1606,
    base: { z: 1606, name: 'Grächen' },
    top: { z: 2864, at: [46.1757, 7.8586], name: 'Plattja' },
    low: { z: 1606, name: 'Grächen' },
    levels: [
      { z: 1606, fr: 'Grächen', en: 'Grächen' },
      { z: 2120, fr: 'Bärgji', en: 'Bärgji' },
      { z: 2864, fr: 'Plattja', en: 'Plattja' },
    ],
    map: { center: [7.854, 46.194], zoom: 12.8 },
    resortPage: { fr: 'https://www.graechen.ch/', en: 'https://www.graechen.ch/' },
    // SLF avalanche bulletin, warning sector 4221 "Untere Vispertäler" (findByLocWGS84 at the village)
    ava: { fr: 'secteur Untere Vispertäler', en: 'Untere Vispertäler sector', region: 'CH-4221', provider: 'slf', url: 'https://www.slf.ch/fr/bulletin-davalanches-et-situation-nivologique/' },
    avaMassif: null,
    dataDir: '',
  },
};

export const COMMON = {
  nivo: NIVO, auto: AUTO,
  stations: [NIVO, AUTO],
  // snow-depth stations for the snowpack calibration (flat snow sites)
  snowStations: [
    { src: 'meteoswiss', id: 'SIM', name: 'Simplon-Dorf', elev: 1465, lat: 46.196825, lon: 8.056336 },
    { src: 'slf', id: 'SAA2', name: 'Seetal', elev: 2480, lat: 46.1718, lon: 7.8794 },
    { src: 'slf', id: 'STN2', name: 'Oberer Stelligletscher', elev: 2914, lat: 46.1678, lon: 7.7506 },
    { src: 'slf', id: 'SAA4', name: 'Gibidum', elev: 2680, lat: 46.1245, lon: 7.9055 },
    { src: 'slf', id: 'SAA5', name: 'Mälliga', elev: 2952, lat: 46.1275, lon: 7.9814 },
  ],
  bounds: [[7.709, 46.085], [7.999, 46.302]],
  places: [
    { name: 'Grächen', lat: 46.195, lon: 7.837, z: 1606, kind: 'village' },
    { name: 'Bärgji', lat: 46.2065, lon: 7.8672, z: 2120, kind: 'hamlet' },
    { name: 'Plattja', lat: 46.1757, lon: 7.8586, z: 2864, kind: 'peak' },
  ],
};

export const MF = null;
export const cams = () => [];
