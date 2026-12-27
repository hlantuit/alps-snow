// 4 Vallées (Valais, Switzerland): written by .work/ch/swiss20.mjs (2026-12-08) from a hand-written spec
// (rough box, sectors, village, operator) and open lookups: box and lift tops from OpenStreetMap, elevations swissALTI3D,
// stations MeteoSwiss SwissMetNet (nearest with snow depth) and SLF IMIS (flat-field snow), SLF warning sector at the village.
export const DOMAIN = { id: '4-vallees', name: '4 Vallées', country: 'CH', region: { fr: 'Valais, Suisse', en: 'Valais, Switzerland' },
  at: { fr: 'aux 4 Vallées', en: 'at 4 Vallées' }, of: { fr: 'des 4 Vallées', en: 'of 4 Vallées' }, mapLabel: 'Relief des 4 Vallées',
  credits: { fr: 'Stations <a href="https://www.meteosuisse.admin.ch/" target="_blank" rel="noopener">MétéoSuisse</a> et <a href="https://www.slf.ch/" target="_blank" rel="noopener">SLF</a>, données ouvertes',
    en: '<a href="https://www.meteoswiss.admin.ch/" target="_blank" rel="noopener">MeteoSwiss</a> and <a href="https://www.slf.ch/" target="_blank" rel="noopener">SLF</a> stations, open data' },
  // box of the OpenStreetMap runs and lifts (0.5-99.5 % of their vertices, +800 m)
  bbox: { s: 46.04, w: 7.15, n: 46.212, e: 7.4 },
  snowAoi: [7.15, 46.04, 7.4, 46.212],
  // no resort report: Switzerland has no open resort snow-report feed
  runs: {
    KEEP: {},
    // neighbouring ski areas whose OSM outline lies inside the box
    // neighbouring ski areas whose OSM outline lies inside the box
    OTHER_AREAS: /ovronnaz|lourtier/i,
    EXCLUDE_NAMES: /(?!)/, // keep unnamed OSM runs (many Swiss runs have no name in OSM): shown as links
    SECTOR_OF: {},
    RESORTS: [
      { id: 'verbier', name: 'Verbier', ref: [7.255, 46.09], village: [7.2286, 46.0963] },
      { id: 'la-tzoumaz', name: 'La Tzoumaz – Savoleyres', ref: [7.225, 46.13], village: [7.233, 46.144] },
      { id: 'nendaz', name: 'Nendaz – Siviez', ref: [7.29, 46.15], village: [7.293, 46.183] },
      { id: 'veysonnaz-thyon', name: 'Veysonnaz – Thyon', ref: [7.355, 46.175], village: [7.337, 46.196] },
    ],
    OFFICIAL: null, // no Lumiplan map in Switzerland: OpenStreetMap alone
    MELT_POINT: [7.275, 46.126],
  },
  runsApp: {
    unit: 'sector', center: [7.275, 46.126], zoom: 11.3,
    official: { open: 'https://verbier4vallees.ch/en/useful-information/live-information-winter', url: 'https://www.verbier4vallees.ch/', host: 'verbier4vallees.ch', of: { fr: 'des 4 Vallées', en: '4 Vallées' } },
    short: {verbier:'Verbier','la-tzoumaz':'La Tzoumaz',nendaz:'Nendaz','veysonnaz-thyon':'Veysonnaz'},
    kicker: { fr: '4 Vallées en chiffres', en: '4 Vallées in numbers' },
    lead: { fr: 'Longueur, dénivelé, pente, soleil, neige : chaque piste des 4 Vallées, calculée à partir du relief swissALTI3D de swisstopo et de la carte OpenStreetMap. Touchez une piste sur la carte pour ouvrir sa fiche.',
      en: 'Length, drop, slope, sun, snow: every run of 4 Vallées, computed from swisstopo’s swissALTI3D terrain and the OpenStreetMap map. Tap a run on the map to open its card.' },
    unitsNote: { fr: 'Verbier, La Tzoumaz – Savoleyres, Nendaz – Siviez et Veysonnaz – Thyon', en: 'Verbier, La Tzoumaz – Savoleyres, Nendaz – Siviez and Veysonnaz – Thyon' },
    weather: { fr: 'Neige & météo aux 4 Vallées', en: 'Snow & weather at 4 Vallées' },
    calib: { fr: 'calée sur Les Sybelles (même méthode)', en: 'calibrated on Les Sybelles (same method)' },
  },
};

const st = (src, id, name, elev, lat, lon, kind, at, of, short) => ({ src, id, name, short: short || name, elev, lat, lon, kind, at, of });
// nivo: SLF IMIS Lac des Vaux (2550 m, flat snow field, 2.3 km from the box centre); auto: MeteoSwiss Montagnier, Bagnes (839 m, 2.8 km from the village)
const NIVO = st('slf', 'ATT2', 'Lac des Vaux', 2550, 46.1053, 7.2699, 'nivo', { fr: 'à Lac des Vaux', en: 'at Lac des Vaux' }, { fr: 'de Lac des Vaux', en: 'of Lac des Vaux' });
const AUTO = st('meteoswiss', 'MOB', 'Montagnier, Bagnes', 839, 46.071019, 7.225272, 'auto', { fr: 'à Montagnier, Bagnes', en: 'at Montagnier, Bagnes' }, { fr: 'de Montagnier, Bagnes', en: 'of Montagnier, Bagnes' });

export const RESORTS = {
  '4-vallees': {
    id: '4-vallees', name: '4 Vallées', app: '4 Vallées Météo',
    at: { fr: 'aux 4 Vallées', en: 'at 4 Vallées' }, of: { fr: 'des 4 Vallées', en: 'of 4 Vallées' },
    region: { fr: 'Valais, Suisse', en: 'Valais, Switzerland' },
    nivo: NIVO, auto: AUTO, stations: [NIVO, AUTO],
    lat: 46.0963, lon: 7.2286, elev: 1491,
    base: { z: 1491, name: 'Verbier' },
    top: { z: 3304, at: [46.0801, 7.3184], name: 'Mont-Fort' },
    low: { z: 1491, name: 'Verbier' },
    levels: [
      { z: 1491, fr: 'Verbier', en: 'Verbier' },
      { z: 2129, fr: 'Trabanta', en: 'Trabanta' },
      { z: 2745, fr: 'Lac des Vaux', en: 'Lac des Vaux' },
      { z: 3304, fr: 'Mont-Fort', en: 'Mont-Fort' },
    ],
    map: { center: [7.275, 46.126], zoom: 11.2 },
    resortPage: { fr: 'https://www.verbier4vallees.ch/', en: 'https://www.verbier4vallees.ch/' },
    // SLF avalanche bulletin, warning sector 4115 "Martigny - Verbier" (findByLocWGS84 at the village)
    ava: { fr: 'secteur Martigny - Verbier', en: 'Martigny - Verbier sector', region: 'CH-4115', provider: 'slf', url: 'https://www.slf.ch/fr/bulletin-davalanches-et-situation-nivologique/' },
    avaMassif: null,
    dataDir: '',
  },
};

export const COMMON = {
  nivo: NIVO, auto: AUTO,
  stations: [NIVO, AUTO],
  // snow-depth stations for the snowpack calibration (flat snow sites)
  snowStations: [
    { src: 'meteoswiss', id: 'MOB', name: 'Montagnier, Bagnes', elev: 839, lat: 46.071019, lon: 7.225272 },
    { src: 'slf', id: 'ATT2', name: 'Lac des Vaux', elev: 2550, lat: 46.1053, lon: 7.2699 },
    { src: 'slf', id: 'NEN3', name: 'Combatzeline', elev: 2203, lat: 46.1432, lon: 7.3353 },
    { src: 'slf', id: 'BOV2', name: 'Pointe de Toules', elev: 2687, lat: 45.9848, lon: 7.2372 },
    { src: 'slf', id: 'FUL2', name: 'Grand Cor', elev: 2602, lat: 46.1947, lon: 7.0897 },
  ],
  bounds: [[7.03, 45.96], [7.52, 46.292]],
  places: [
    { name: 'Verbier', lat: 46.0963, lon: 7.2286, z: 1491, kind: 'village' },
    { name: 'La Tzoumaz', lat: 46.144, lon: 7.233, z: 1544, kind: 'village' },
    { name: 'Nendaz', lat: 46.183, lon: 7.293, z: 1333, kind: 'village' },
    { name: 'Veysonnaz', lat: 46.196, lon: 7.337, z: 1239, kind: 'village' },
    { name: 'Trabanta', lat: 46.1785, lon: 7.3712, z: 2129, kind: 'hamlet' },
    { name: 'Lac des Vaux', lat: 46.1029, lon: 7.2786, z: 2745, kind: 'hamlet' },
    { name: 'Mont-Fort', lat: 46.0801, lon: 7.3184, z: 3304, kind: 'peak' },
  ],
};

export const MF = null;
export const cams = () => [];
