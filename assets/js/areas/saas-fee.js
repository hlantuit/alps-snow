// Saas-Fee (Valais, Switzerland): written by .work/ch/swiss20.mjs (2026-12-08) from a hand-written spec
// (rough box, sectors, village, operator) and open lookups: box and lift tops from OpenStreetMap, elevations swissALTI3D,
// stations MeteoSwiss SwissMetNet (nearest with snow depth) and SLF IMIS (flat-field snow), SLF warning sector at the village.
export const DOMAIN = { id: 'saas-fee', name: 'Saas-Fee', country: 'CH', region: { fr: 'Valais, Suisse', en: 'Valais, Switzerland' },
  at: { fr: 'à Saas-Fee', en: 'at Saas-Fee' }, of: { fr: 'de Saas-Fee', en: 'of Saas-Fee' }, mapLabel: 'Relief de Saas-Fee',
  credits: { fr: 'Stations <a href="https://www.meteosuisse.admin.ch/" target="_blank" rel="noopener">MétéoSuisse</a> et <a href="https://www.slf.ch/" target="_blank" rel="noopener">SLF</a>, données ouvertes',
    en: '<a href="https://www.meteoswiss.admin.ch/" target="_blank" rel="noopener">MeteoSwiss</a> and <a href="https://www.slf.ch/" target="_blank" rel="noopener">SLF</a> stations, open data' },
  // box of the OpenStreetMap runs and lifts (0.5-99.5 % of their vertices, +800 m)
  bbox: { s: 46.044, w: 7.883, n: 46.13, e: 7.98 },
  snowAoi: [7.883, 46.044, 7.98, 46.13],
  // no resort report: Switzerland has no open resort snow-report feed
  runs: {
    KEEP: {},
    // neighbouring ski areas whose OSM outline lies inside the box
    // neighbouring ski areas whose OSM outline lies inside the box
    OTHER_AREAS: /almagell|saas-grund/i,
    EXCLUDE_NAMES: /(?!)/, // keep unnamed OSM runs (many Swiss runs have no name in OSM): shown as links
    SECTOR_OF: {},
    RESORTS: [
      { id: 'saas-fee', name: 'Saas-Fee', ref: [7.92, 46.09], village: [7.927, 46.108] },
    ],
    OFFICIAL: null, // no Lumiplan map in Switzerland: OpenStreetMap alone
    MELT_POINT: [7.932, 46.087],
  },
  runsApp: {
    unit: 'sector', center: [7.932, 46.087], zoom: 12.3,
    official: { open: 'https://www.saas-fee.ch/de/offene-anlagen/saas-fee', url: 'https://www.saas-fee.ch/', host: 'saas-fee.ch', of: { fr: 'de Saas-Fee', en: 'Saas-Fee' } },
    short: {'saas-fee':'Saas-Fee'},
    kicker: { fr: 'Saas-Fee en chiffres', en: 'Saas-Fee in numbers' },
    lead: { fr: 'Longueur, dénivelé, pente, soleil, neige : chaque piste de Saas-Fee, calculée à partir du relief swissALTI3D de swisstopo et de la carte OpenStreetMap. Touchez une piste sur la carte pour ouvrir sa fiche.',
      en: 'Length, drop, slope, sun, snow: every run of Saas-Fee, computed from swisstopo’s swissALTI3D terrain and the OpenStreetMap map. Tap a run on the map to open its card.' },
    unitsNote: { fr: 'Saas-Fee', en: 'Saas-Fee' },
    weather: { fr: 'Neige & météo à Saas-Fee', en: 'Snow & weather at Saas-Fee' },
    calib: { fr: 'calée sur Les Sybelles (même méthode)', en: 'calibrated on Les Sybelles (same method)' },
  },
};

const st = (src, id, name, elev, lat, lon, kind, at, of, short) => ({ src, id, name, short: short || name, elev, lat, lon, kind, at, of });
// nivo: SLF IMIS Gibidum (2680 m, flat snow field, 4.6 km from the box centre); auto: MeteoSwiss Zermatt (1638 m, 16.1 km from the village)
const NIVO = st('slf', 'SAA4', 'Gibidum', 2680, 46.1245, 7.9055, 'nivo', { fr: 'à Gibidum', en: 'at Gibidum' }, { fr: 'de Gibidum', en: 'of Gibidum' });
const AUTO = st('meteoswiss', 'ZER', 'Zermatt', 1638, 46.029272, 7.752433, 'auto', { fr: 'à Zermatt', en: 'at Zermatt' }, { fr: 'de Zermatt', en: 'of Zermatt' });

export const RESORTS = {
  'saas-fee': {
    id: 'saas-fee', name: 'Saas-Fee', app: 'Saas-Fee Météo',
    at: { fr: 'à Saas-Fee', en: 'at Saas-Fee' }, of: { fr: 'de Saas-Fee', en: 'of Saas-Fee' },
    region: { fr: 'Valais, Suisse', en: 'Valais, Switzerland' },
    nivo: NIVO, auto: AUTO, stations: [NIVO, AUTO],
    lat: 46.108, lon: 7.927, elev: 1784,
    base: { z: 1784, name: 'Saas-Fee' },
    top: { z: 3319, at: [46.0587, 7.9023], name: 'Mittelallalin' },
    low: { z: 1784, name: 'Saas-Fee' },
    levels: [
      { z: 1784, fr: 'Saas-Fee', en: 'Saas-Fee' },
      { z: 2338, fr: 'Hannig', en: 'Hannig' },
      { z: 2850, fr: 'Morenia', en: 'Morenia' },
      { z: 3319, fr: 'Mittelallalin', en: 'Mittelallalin' },
    ],
    map: { center: [7.932, 46.087], zoom: 12.2 },
    resortPage: { fr: 'https://www.saas-fee.ch/', en: 'https://www.saas-fee.ch/' },
    // SLF avalanche bulletin, warning sector 4223 "Saas Fee" (findByLocWGS84 at the village)
    ava: { fr: 'secteur Saas Fee', en: 'Saas Fee sector', region: 'CH-4223', provider: 'slf', url: 'https://www.slf.ch/fr/bulletin-davalanches-et-situation-nivologique/' },
    avaMassif: null,
    dataDir: '',
  },
};

export const COMMON = {
  nivo: NIVO, auto: AUTO,
  stations: [NIVO, AUTO],
  // snow-depth stations for the snowpack calibration (flat snow sites)
  snowStations: [
    { src: 'meteoswiss', id: 'ZER', name: 'Zermatt', elev: 1638, lat: 46.029272, lon: 7.752433 },
    { src: 'slf', id: 'SAA4', name: 'Gibidum', elev: 2680, lat: 46.1245, lon: 7.9055 },
    { src: 'slf', id: 'SAA5', name: 'Mälliga', elev: 2952, lat: 46.1275, lon: 7.9814 },
    { src: 'slf', id: 'SAA2', name: 'Seetal', elev: 2480, lat: 46.1718, lon: 7.8794 },
    { src: 'slf', id: 'SPN3', name: 'Wenghorn', elev: 2424, lat: 46.178, lon: 8.0452 },
  ],
  bounds: [[7.763, 45.964], [8.1, 46.21]],
  places: [
    { name: 'Saas-Fee', lat: 46.108, lon: 7.927, z: 1784, kind: 'village' },
    { name: 'Hannig', lat: 46.115, lon: 7.9166, z: 2338, kind: 'hamlet' },
    { name: 'Morenia', lat: 46.0727, lon: 7.9119, z: 2850, kind: 'hamlet' },
    { name: 'Mittelallalin', lat: 46.0587, lon: 7.9023, z: 3319, kind: 'peak' },
  ],
};

export const MF = null;
export const cams = () => [];
