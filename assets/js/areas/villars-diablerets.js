// Villars-Gryon-Les Diablerets (Vaud, Switzerland): written by .work/ch/swiss20.mjs (2026-12-08) from a hand-written spec
// (rough box, sectors, village, operator) and open lookups: box and lift tops from OpenStreetMap, elevations swissALTI3D,
// stations MeteoSwiss SwissMetNet (nearest with snow depth) and SLF IMIS (flat-field snow), SLF warning sector at the village.
export const DOMAIN = { id: 'villars-diablerets', name: 'Villars-Gryon-Les Diablerets', country: 'CH', region: { fr: 'Vaud, Suisse', en: 'Vaud, Switzerland' },
  at: { fr: 'à Villars-Gryon-Les Diablerets', en: 'at Villars-Gryon-Les Diablerets' }, of: { fr: 'de Villars-Gryon-Les Diablerets', en: 'of Villars-Gryon-Les Diablerets' }, mapLabel: 'Relief de Villars-Gryon-Les Diablerets',
  credits: { fr: 'Stations <a href="https://www.meteosuisse.admin.ch/" target="_blank" rel="noopener">MétéoSuisse</a> et <a href="https://www.slf.ch/" target="_blank" rel="noopener">SLF</a>, données ouvertes',
    en: '<a href="https://www.meteoswiss.admin.ch/" target="_blank" rel="noopener">MeteoSwiss</a> and <a href="https://www.slf.ch/" target="_blank" rel="noopener">SLF</a> stations, open data' },
  // box of the OpenStreetMap runs and lifts (0.5-99.5 % of their vertices, +800 m)
  bbox: { s: 46.276, w: 6.993, n: 46.38, e: 7.2 },
  snowAoi: [6.993, 46.276, 7.2, 46.38],
  // no resort report: Switzerland has no open resort snow-report feed
  runs: {
    KEEP: {},
    // neighbouring ski areas whose OSM outline lies inside the box
    // neighbouring ski areas whose OSM outline lies inside the box
    OTHER_AREAS: /leysin|forclaz/i,
    EXCLUDE_NAMES: /(?!)/, // keep unnamed OSM runs (many Swiss runs have no name in OSM): shown as links
    SECTOR_OF: {},
    RESORTS: [
      { id: 'villars-gryon', name: 'Villars – Gryon', ref: [7.085, 46.29], village: [7.055, 46.299] },
      { id: 'diablerets', name: 'Les Diablerets – Isenau', ref: [7.15, 46.335], village: [7.16, 46.351] },
    ],
    OFFICIAL: null, // no Lumiplan map in Switzerland: OpenStreetMap alone
    MELT_POINT: [7.097, 46.328],
  },
  runsApp: {
    unit: 'sector', center: [7.097, 46.328], zoom: 11.6,
    official: { url: 'https://www.villars-diablerets.ch/', host: 'villars-diablerets.ch', of: { fr: 'de Villars-Gryon-Les Diablerets', en: 'Villars-Gryon-Les Diablerets' } },
    short: {'villars-gryon':'Villars',diablerets:'Les Diablerets'},
    kicker: { fr: 'Villars-Gryon-Les Diablerets en chiffres', en: 'Villars-Gryon-Les Diablerets in numbers' },
    lead: { fr: 'Longueur, dénivelé, pente, soleil, neige : chaque piste de Villars-Gryon-Les Diablerets, calculée à partir du relief swissALTI3D de swisstopo et de la carte OpenStreetMap. Touchez une piste sur la carte pour ouvrir sa fiche.',
      en: 'Length, drop, slope, sun, snow: every run of Villars-Gryon-Les Diablerets, computed from swisstopo’s swissALTI3D terrain and the OpenStreetMap map. Tap a run on the map to open its card.' },
    unitsNote: { fr: 'Villars – Gryon et Les Diablerets – Isenau', en: 'Villars – Gryon and Les Diablerets – Isenau' },
    weather: { fr: 'Neige & météo à Villars-Gryon-Les Diablerets', en: 'Snow & weather at Villars-Gryon-Les Diablerets' },
    calib: { fr: 'calée sur Les Sybelles (même méthode)', en: 'calibrated on Les Sybelles (same method)' },
  },
};

const st = (src, id, name, elev, lat, lon, kind, at, of, short) => ({ src, id, name, short: short || name, elev, lat, lon, kind, at, of });
// nivo: SLF IMIS Col de Bretaye (1780 m, flat snow field, 1.8 km from the box centre); auto: MeteoSwiss Col des Mosses (1412 m, 10.8 km from the village)
const NIVO = st('slf', 'CHA3', 'Col de Bretaye', 1780, 46.3252, 7.0737, 'nivo', { fr: 'à Col de Bretaye', en: 'at Col de Bretaye' }, { fr: 'de Col de Bretaye', en: 'of Col de Bretaye' });
const AUTO = st('meteoswiss', 'CDM', 'Col des Mosses', 1412, 46.391525, 7.098239, 'auto', { fr: 'à Col des Mosses', en: 'at Col des Mosses' }, { fr: 'de Col des Mosses', en: 'of Col des Mosses' });

export const RESORTS = {
  'villars-diablerets': {
    id: 'villars-diablerets', name: 'Villars-Gryon-Les Diablerets', app: 'Villars-Gryon-Les Diablerets Météo',
    at: { fr: 'à Villars-Gryon-Les Diablerets', en: 'at Villars-Gryon-Les Diablerets' }, of: { fr: 'de Villars-Gryon-Les Diablerets', en: 'of Villars-Gryon-Les Diablerets' },
    region: { fr: 'Vaud, Suisse', en: 'Vaud, Switzerland' },
    nivo: NIVO, auto: AUTO, stations: [NIVO, AUTO],
    lat: 46.299, lon: 7.055, elev: 1257,
    base: { z: 1257, name: 'Villars-sur-Ollon' },
    top: { z: 2195, at: [46.3721, 6.9984], name: 'Chaux-de-Mont' },
    low: { z: 1257, name: 'Villars-sur-Ollon' },
    levels: [
      { z: 1257, fr: 'Villars-sur-Ollon', en: 'Villars-sur-Ollon' },
      { z: 1659, fr: 'Solepraz', en: 'Solepraz' },
      { z: 1912, fr: 'Tête d\'Aï', en: 'Tête d\'Aï' },
      { z: 2195, fr: 'Chaux-de-Mont', en: 'Chaux-de-Mont' },
    ],
    map: { center: [7.097, 46.328], zoom: 11.5 },
    resortPage: { fr: 'https://www.villars-diablerets.ch/', en: 'https://www.villars-diablerets.ch/' },
    // SLF avalanche bulletin, warning sector 1114 "Bex - Villars" (findByLocWGS84 at the village)
    ava: { fr: 'secteur Bex - Villars', en: 'Bex - Villars sector', region: 'CH-1114', provider: 'slf', url: 'https://www.slf.ch/fr/bulletin-davalanches-et-situation-nivologique/' },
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
    { src: 'slf', id: 'DIA2', name: 'Tsanfleuron', elev: 2569, lat: 46.3154, lon: 7.241 },
    { src: 'slf', id: 'OBM2', name: 'Obere Meiel', elev: 2097, lat: 46.4218, lon: 7.2144 },
  ],
  bounds: [[6.873, 46.196], [7.32, 46.46]],
  places: [
    { name: 'Villars-sur-Ollon', lat: 46.299, lon: 7.055, z: 1257, kind: 'village' },
    { name: 'Les Diablerets', lat: 46.351, lon: 7.16, z: 1209, kind: 'village' },
    { name: 'Solepraz', lat: 46.3779, lon: 7.0342, z: 1659, kind: 'hamlet' },
    { name: 'Tête d\'Aï', lat: 46.3652, lon: 7.0085, z: 1912, kind: 'hamlet' },
    { name: 'Chaux-de-Mont', lat: 46.3721, lon: 6.9984, z: 2195, kind: 'peak' },
  ],
};

export const MF = null;
export const cams = () => [];
