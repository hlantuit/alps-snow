// Saint-Luc – Chandolin (Valais, Switzerland): written by .work/ch/swiss20.mjs (2026-12-10) from a hand-written spec
// (rough box, sectors, village, operator) and open lookups: box and lift tops from OpenStreetMap, elevations swissALTI3D,
// stations MeteoSwiss SwissMetNet (nearest with snow depth) and SLF IMIS (flat-field snow), SLF warning sector at the village.
export const DOMAIN = { id: 'saint-luc-chandolin', name: 'Saint-Luc – Chandolin', country: 'CH', region: { fr: 'Valais, Suisse', en: 'Valais, Switzerland' },
  at: { fr: 'à Saint-Luc – Chandolin', en: 'at Saint-Luc – Chandolin' }, of: { fr: 'de Saint-Luc – Chandolin', en: 'of Saint-Luc – Chandolin' }, mapLabel: 'Relief de Saint-Luc – Chandolin',
  credits: { fr: 'Stations <a href="https://www.meteosuisse.admin.ch/" target="_blank" rel="noopener">MétéoSuisse</a> et <a href="https://www.slf.ch/" target="_blank" rel="noopener">SLF</a>, données ouvertes',
    en: '<a href="https://www.meteoswiss.admin.ch/" target="_blank" rel="noopener">MeteoSwiss</a> and <a href="https://www.slf.ch/" target="_blank" rel="noopener">SLF</a> stations, open data' },
  // box of the OpenStreetMap runs and lifts (0.5-99.5 % of their vertices, +800 m)
  bbox: { s: 46.18, w: 7.55, n: 46.267, e: 7.663 },
  snowAoi: [7.55, 46.18, 7.663, 46.267],
  // no resort report: Switzerland has no open resort snow-report feed
  runs: {
    KEEP: {},
    OTHER_AREAS: /grimentz|zinal|vercorin|sorebois/i,
    EXCLUDE_NAMES: /(?!)/, // keep unnamed OSM runs: shown as links
    SECTOR_OF: {},
    RESORTS: [
      { id: 'saint-luc', name: 'Saint-Luc – Tignousa', ref: [7.62, 46.21], village: [7.597, 46.22] },
      { id: 'chandolin', name: 'Chandolin', ref: [7.61, 46.25], village: [7.593, 46.251] },
    ],
    OFFICIAL: null, // no Lumiplan map in Switzerland: OpenStreetMap alone
    MELT_POINT: [7.607, 46.224],
  },
  runsApp: {
    unit: 'sector', center: [7.607, 46.224], zoom: 12.3,
    official: { open: 'https://www.valdanniviers.ch/fr/Z15114/infolive', url: 'https://www.saint-luc-chandolin.ch/', host: 'saint-luc-chandolin.ch', of: { fr: 'de Saint-Luc – Chandolin', en: 'Saint-Luc – Chandolin' } },
    short: {'saint-luc':'Saint-Luc',chandolin:'Chandolin'},
    kicker: { fr: 'Saint-Luc – Chandolin en chiffres', en: 'Saint-Luc – Chandolin in numbers' },
    lead: { fr: 'Longueur, dénivelé, pente, soleil, neige : chaque piste de Saint-Luc – Chandolin, calculée à partir du relief swissALTI3D de swisstopo et de la carte OpenStreetMap. Touchez une piste sur la carte pour ouvrir sa fiche.',
      en: 'Length, drop, slope, sun, snow: every run of Saint-Luc – Chandolin, computed from swisstopo’s swissALTI3D terrain and the OpenStreetMap map. Tap a run on the map to open its card.' },
    unitsNote: { fr: 'Saint-Luc – Tignousa et Chandolin', en: 'Saint-Luc – Tignousa and Chandolin' },
    weather: { fr: 'Neige & météo à Saint-Luc – Chandolin', en: 'Snow & weather at Saint-Luc – Chandolin' },
    calib: { fr: 'calée sur Les Sybelles (même méthode)', en: 'calibrated on Les Sybelles (same method)' },
  },
};

const st = (src, id, name, elev, lat, lon, kind, at, of, short) => ({ src, id, name, short: short || name, elev, lat, lon, kind, at, of });
// nivo: SLF IMIS Orzival (2640 m, flat snow field, 6.7 km from the box centre); auto: MeteoSwiss Zermatt (1638 m, 24.4 km from the village)
const NIVO = st('slf', 'ANV2', 'Orzival', 2640, 46.1883, 7.5354, 'nivo', { fr: 'à Orzival', en: 'at Orzival' }, { fr: 'd’Orzival', en: 'of Orzival' });
const AUTO = st('meteoswiss', 'ZER', 'Zermatt', 1638, 46.029272, 7.752433, 'auto', { fr: 'à Zermatt', en: 'at Zermatt' }, { fr: 'de Zermatt', en: 'of Zermatt' });

export const RESORTS = {
  'saint-luc-chandolin': {
    id: 'saint-luc-chandolin', name: 'Saint-Luc – Chandolin', app: 'Saint-Luc – Chandolin Météo',
    at: { fr: 'à Saint-Luc – Chandolin', en: 'at Saint-Luc – Chandolin' }, of: { fr: 'de Saint-Luc – Chandolin', en: 'of Saint-Luc – Chandolin' },
    region: { fr: 'Valais, Suisse', en: 'Valais, Switzerland' },
    nivo: NIVO, auto: AUTO, stations: [NIVO, AUTO],
    lat: 46.22, lon: 7.597, elev: 1641,
    base: { z: 1641, name: 'Saint-Luc' },
    top: { z: 2972, at: [46.2389, 7.6546], name: 'Bella Tola' },
    low: { z: 1641, name: 'Saint-Luc' },
    levels: [
      { z: 1641, fr: 'Saint-Luc', en: 'Saint-Luc' },
      { z: 2129, fr: 'Bendolla', en: 'Bendolla' },
      { z: 2590, fr: 'Le Rotsé', en: 'Le Rotsé' },
      { z: 2972, fr: 'Bella Tola', en: 'Bella Tola' },
    ],
    map: { center: [7.607, 46.224], zoom: 12.2 },
    resortPage: { fr: 'https://www.saint-luc-chandolin.ch/', en: 'https://www.saint-luc-chandolin.ch/' },
    // SLF avalanche bulletin, warning sector 4124 "Val d'Anniviers" (findByLocWGS84 at the village)
    ava: { fr: 'secteur Val d\'Anniviers', en: 'Val d\'Anniviers sector', region: 'CH-4124', provider: 'slf', url: 'https://www.slf.ch/fr/bulletin-davalanches-et-situation-nivologique/' },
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
    { src: 'slf', id: 'ANV2', name: 'Orzival', elev: 2640, lat: 46.1883, lon: 7.5354 },
    { src: 'slf', id: 'ANV3', name: 'Tracuit', elev: 2589, lat: 46.1212, lon: 7.6564 },
    { src: 'slf', id: 'STN2', name: 'Oberer Stelligletscher', elev: 2914, lat: 46.1678, lon: 7.7506 },
    { src: 'slf', id: 'ARO3', name: 'Bréona', elev: 2602, lat: 46.0874, lon: 7.5621 },
  ],
  bounds: [[7.43, 46.1], [7.783, 46.347]],
  places: [
    { name: 'Saint-Luc', lat: 46.22, lon: 7.597, z: 1641, kind: 'village' },
    { name: 'Chandolin', lat: 46.251, lon: 7.593, z: 1874, kind: 'village' },
    { name: 'Bendolla', lat: 46.1806, lon: 7.558, z: 2129, kind: 'hamlet' },
    { name: 'Le Rotsé', lat: 46.2387, lon: 7.6173, z: 2590, kind: 'hamlet' },
    { name: 'Bella Tola', lat: 46.2389, lon: 7.6546, z: 2972, kind: 'peak' },
  ],
};

export const MF = null;
export const cams = () => [];
