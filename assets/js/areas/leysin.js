// Leysin (Vaud, Switzerland): written by .work/ch/swiss20.mjs (2026-12-15) from a hand-written spec
// (rough box, sectors, village, operator) and open lookups: box and lift tops from OpenStreetMap, elevations swissALTI3D,
// stations MeteoSwiss SwissMetNet (nearest with snow depth) and SLF IMIS (flat-field snow), SLF warning sector at the village.
export const DOMAIN = { id: 'leysin', name: 'Leysin', country: 'CH', region: { fr: 'Vaud, Suisse', en: 'Vaud, Switzerland' },
  at: { fr: 'à Leysin', en: 'at Leysin' }, of: { fr: 'de Leysin', en: 'of Leysin' }, mapLabel: 'Relief de Leysin',
  credits: { fr: 'Stations <a href="https://www.meteosuisse.admin.ch/" target="_blank" rel="noopener">MétéoSuisse</a> et <a href="https://www.slf.ch/" target="_blank" rel="noopener">SLF</a>, données ouvertes',
    en: '<a href="https://www.meteoswiss.admin.ch/" target="_blank" rel="noopener">MeteoSwiss</a> and <a href="https://www.slf.ch/" target="_blank" rel="noopener">SLF</a> stations, open data' },
  // box of the OpenStreetMap runs and lifts (0.5-99.5 % of their vertices, +800 m)
  bbox: { s: 46.334, w: 6.991, n: 46.386, e: 7.057 },
  snowAoi: [6.991, 46.334, 7.057, 46.386],
  // no resort report: Switzerland has no open resort snow-report feed
  runs: {
    KEEP: {},
    OTHER_AREAS: /mosses|l[ée]cherette|villars|diablerets|isenau/i,
    EXCLUDE_NAMES: /(?!)/, // keep unnamed OSM runs: shown as links
    UNNAMED_AS_RUNS: true, // OSM names half of the km or less here: the unnamed coloured ways are runs
    SECTOR_OF: {},
    RESORTS: [
      { id: 'leysin', name: 'Leysin – Berneuse', ref: [7.005, 46.36], village: [7.013, 46.342] },
    ],
    OFFICIAL: null, // no Lumiplan map in Switzerland: OpenStreetMap alone
    MELT_POINT: [7.024, 46.36],
  },
  runsApp: {
    unit: 'sector', center: [7.024, 46.36], zoom: 13,
    official: { open: 'https://www.alpesvaudoises.ch/fr/Z55/tlml-info-live', url: 'https://www.aigle-leysin-lesmosses.ch/', host: 'aigle-leysin-lesmosses.ch', of: { fr: 'de Leysin', en: 'Leysin' } },
    short: {leysin:'Leysin'},
    kicker: { fr: 'Leysin en chiffres', en: 'Leysin in numbers' },
    lead: { fr: 'Longueur, dénivelé, pente, soleil, neige : chaque piste de Leysin, calculée à partir du relief swissALTI3D de swisstopo et de la carte OpenStreetMap. Touchez une piste sur la carte pour ouvrir sa fiche.',
      en: 'Length, drop, slope, sun, snow: every run of Leysin, computed from swisstopo’s swissALTI3D terrain and the OpenStreetMap map. Tap a run on the map to open its card.' },
    unitsNote: { fr: 'Leysin – Berneuse', en: 'Leysin – Berneuse' },
    weather: { fr: 'Neige & météo à Leysin', en: 'Snow & weather at Leysin' },
    calib: { fr: 'calée sur Les Sybelles (même méthode)', en: 'calibrated on Les Sybelles (same method)' },
  },
};

const st = (src, id, name, elev, lat, lon, kind, at, of, short) => ({ src, id, name, short: short || name, elev, lat, lon, kind, at, of });
// nivo: SLF IMIS Col de Bretaye (1780 m, flat snow field, 5.4 km from the box centre); auto: MeteoSwiss Col des Mosses (1412 m, 8.5 km from the village)
const NIVO = st('slf', 'CHA3', 'Col de Bretaye', 1780, 46.3252, 7.0737, 'nivo', { fr: 'à Col de Bretaye', en: 'at Col de Bretaye' }, { fr: 'de Col de Bretaye', en: 'of Col de Bretaye' });
const AUTO = st('meteoswiss', 'CDM', 'Col des Mosses', 1412, 46.391525, 7.098239, 'auto', { fr: 'à Col des Mosses', en: 'at Col des Mosses' }, { fr: 'de Col des Mosses', en: 'of Col des Mosses' });

export const RESORTS = {
  'leysin': {
    id: 'leysin', name: 'Leysin', app: 'Leysin Météo',
    at: { fr: 'à Leysin', en: 'at Leysin' }, of: { fr: 'de Leysin', en: 'of Leysin' },
    region: { fr: 'Vaud, Suisse', en: 'Vaud, Switzerland' },
    nivo: NIVO, auto: AUTO, stations: [NIVO, AUTO],
    lat: 46.342, lon: 7.013, elev: 1263,
    base: { z: 1263, name: 'Leysin' },
    top: { z: 2195, at: [46.3721, 6.9985], name: 'Chaux-de-Mont' },
    low: { z: 1263, name: 'Leysin' },
    levels: [
      { z: 1263, fr: 'Leysin', en: 'Leysin' },
      { z: 1659, fr: 'Solepraz', en: 'Solepraz' },
      { z: 1912, fr: 'Tête d\'Aï', en: 'Tête d\'Aï' },
      { z: 2195, fr: 'Chaux-de-Mont', en: 'Chaux-de-Mont' },
    ],
    map: { center: [7.024, 46.36], zoom: 12.9 },
    resortPage: { fr: 'https://www.aigle-leysin-lesmosses.ch/', en: 'https://www.aigle-leysin-lesmosses.ch/' },
    // SLF avalanche bulletin, warning sector 1113 "Aigle - Leysin" (findByLocWGS84 at the village)
    ava: { fr: 'secteur Aigle - Leysin', en: 'Aigle - Leysin sector', region: 'CH-1113', provider: 'slf', url: 'https://www.slf.ch/fr/bulletin-davalanches-et-situation-nivologique/' },
    avaMassif: null,
    dataDir: '',
  },
};

export const COMMON = {
  nivo: NIVO, auto: AUTO,
  stations: [NIVO, AUTO],
  // snow-depth stations for the snowpack calibration (flat snow sites)
  snowStations: [
    { src: 'meteoswiss', id: 'CDM', name: 'Col des Mosses', elev: 1412, lat: 46.391525, lon: 7.098239 },
    { src: 'slf', id: 'CHA3', name: 'Col de Bretaye', elev: 1780, lat: 46.3252, lon: 7.0737 },
    { src: 'slf', id: 'CHA2', name: 'Pierres Fendues', elev: 2218, lat: 46.377, lon: 7.164 },
    { src: 'slf', id: 'ALI2', name: 'Chenau', elev: 1708, lat: 46.4886, lon: 6.9933 },
    { src: 'slf', id: 'OBM2', name: 'Obere Meiel', elev: 2097, lat: 46.4218, lon: 7.2144 },
  ],
  bounds: [[6.871, 46.254], [7.177, 46.466]],
  places: [
    { name: 'Leysin', lat: 46.342, lon: 7.013, z: 1263, kind: 'village' },
    { name: 'Solepraz', lat: 46.3779, lon: 7.0342, z: 1659, kind: 'hamlet' },
    { name: 'Tête d\'Aï', lat: 46.3652, lon: 7.0085, z: 1912, kind: 'hamlet' },
    { name: 'Chaux-de-Mont', lat: 46.3721, lon: 6.9984, z: 2195, kind: 'peak' },
  ],
};

export const MF = null;
export const cams = () => [];
