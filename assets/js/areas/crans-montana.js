// Crans-Montana (Valais, Switzerland): written by .work/ch/swiss20.mjs (2026-12-08) from a hand-written spec
// (rough box, sectors, village, operator) and open lookups: box and lift tops from OpenStreetMap, elevations swissALTI3D,
// stations MeteoSwiss SwissMetNet (nearest with snow depth) and SLF IMIS (flat-field snow), SLF warning sector at the village.
export const DOMAIN = { id: 'crans-montana', name: 'Crans-Montana', country: 'CH', region: { fr: 'Valais, Suisse', en: 'Valais, Switzerland' },
  at: { fr: 'à Crans-Montana', en: 'at Crans-Montana' }, of: { fr: 'de Crans-Montana', en: 'of Crans-Montana' }, mapLabel: 'Relief de Crans-Montana',
  credits: { fr: 'Stations <a href="https://www.meteosuisse.admin.ch/" target="_blank" rel="noopener">MétéoSuisse</a> et <a href="https://www.slf.ch/" target="_blank" rel="noopener">SLF</a>, données ouvertes',
    en: '<a href="https://www.meteoswiss.admin.ch/" target="_blank" rel="noopener">MeteoSwiss</a> and <a href="https://www.slf.ch/" target="_blank" rel="noopener">SLF</a> stations, open data' },
  // box of the OpenStreetMap runs and lifts (0.5-99.5 % of their vertices, +800 m)
  bbox: { s: 46.288, w: 7.38, n: 46.379, e: 7.548 },
  snowAoi: [7.38, 46.288, 7.548, 46.379],
  // no resort report: Switzerland has no open resort snow-report feed
  runs: {
    KEEP: {},
    // neighbouring ski areas whose OSM outline lies inside the box
    // neighbouring ski areas whose OSM outline lies inside the box
    OTHER_AREAS: /anzère/i,
    EXCLUDE_NAMES: /(?!)/, // keep unnamed OSM runs (many Swiss runs have no name in OSM): shown as links
    SECTOR_OF: {},
    RESORTS: [
      { id: 'crans', name: 'Crans – Cry d’Err', ref: [7.455, 46.335], village: [7.475, 46.311] },
      { id: 'aminona', name: 'Montana – Aminona', ref: [7.525, 46.335], village: [7.488, 46.313] },
    ],
    OFFICIAL: null, // no Lumiplan map in Switzerland: OpenStreetMap alone
    MELT_POINT: [7.464, 46.334],
  },
  runsApp: {
    unit: 'sector', center: [7.464, 46.334], zoom: 11.9,
    official: { open: 'https://www.crans-montana.ch/fr/etat_des_pistes_et_installations', url: 'https://www.crans-montana.ch/', host: 'crans-montana.ch', of: { fr: 'de Crans-Montana', en: 'Crans-Montana' } },
    short: {crans:'Crans',aminona:'Montana'},
    kicker: { fr: 'Crans-Montana en chiffres', en: 'Crans-Montana in numbers' },
    lead: { fr: 'Longueur, dénivelé, pente, soleil, neige : chaque piste de Crans-Montana, calculée à partir du relief swissALTI3D de swisstopo et de la carte OpenStreetMap. Touchez une piste sur la carte pour ouvrir sa fiche.',
      en: 'Length, drop, slope, sun, snow: every run of Crans-Montana, computed from swisstopo’s swissALTI3D terrain and the OpenStreetMap map. Tap a run on the map to open its card.' },
    unitsNote: { fr: 'Crans – Cry d’Err et Montana – Aminona', en: 'Crans – Cry d’Err and Montana – Aminona' },
    weather: { fr: 'Neige & météo à Crans-Montana', en: 'Snow & weather at Crans-Montana' },
    calib: { fr: 'calée sur Les Sybelles (même méthode)', en: 'calibrated on Les Sybelles (same method)' },
  },
};

const st = (src, id, name, elev, lat, lon, kind, at, of, short) => ({ src, id, name, short: short || name, elev, lat, lon, kind, at, of });
// nivo: SLF IMIS Donin du Jour (2385 m, flat snow field, 7.5 km from the box centre); auto: MeteoSwiss Adelboden (1321 m, 21 km from the village)
const NIVO = st('slf', 'VDS2', 'Donin du Jour', 2385, 46.3215, 7.3675, 'nivo', { fr: 'à Donin du Jour', en: 'at Donin du Jour' }, { fr: 'de Donin du Jour', en: 'of Donin du Jour' });
const AUTO = st('meteoswiss', 'ABO', 'Adelboden', 1321, 46.491703, 7.560703, 'auto', { fr: 'à Adelboden', en: 'at Adelboden' }, { fr: 'd’Adelboden', en: 'of Adelboden' });

export const RESORTS = {
  'crans-montana': {
    id: 'crans-montana', name: 'Crans-Montana', app: 'Crans-Montana Météo',
    at: { fr: 'à Crans-Montana', en: 'at Crans-Montana' }, of: { fr: 'de Crans-Montana', en: 'of Crans-Montana' },
    region: { fr: 'Valais, Suisse', en: 'Valais, Switzerland' },
    nivo: NIVO, auto: AUTO, stations: [NIVO, AUTO],
    lat: 46.311, lon: 7.479, elev: 1497,
    base: { z: 1497, name: 'Crans-Montana' },
    top: { z: 2910, at: [46.3824, 7.4726], name: 'Wysshore' },
    low: { z: 1497, name: 'Crans-Montana' },
    levels: [
      { z: 1497, fr: 'Crans-Montana', en: 'Crans-Montana' },
      { z: 2188, fr: 'Conchen', en: 'Conchen' },
      { z: 2524, fr: 'Bellalui', en: 'Bellalui' },
      { z: 2910, fr: 'Wysshore', en: 'Wysshore' },
    ],
    map: { center: [7.464, 46.334], zoom: 11.8 },
    resortPage: { fr: 'https://www.crans-montana.ch/', en: 'https://www.crans-montana.ch/' },
    // SLF avalanche bulletin, warning sector 4121 "Montana" (findByLocWGS84 at the village)
    ava: { fr: 'secteur Montana', en: 'Montana sector', region: 'CH-4121', provider: 'slf', url: 'https://www.slf.ch/fr/bulletin-davalanches-et-situation-nivologique/' },
    avaMassif: null,
    dataDir: '',
  },
};

export const COMMON = {
  nivo: NIVO, auto: AUTO,
  stations: [NIVO, AUTO],
  // snow-depth stations for the snowpack calibration (flat snow sites)
  snowStations: [
    { src: 'meteoswiss', id: 'ABO', name: 'Adelboden', elev: 1321, lat: 46.491703, lon: 7.560703 },
    { src: 'slf', id: 'VDS2', name: 'Donin du Jour', elev: 2385, lat: 46.3215, lon: 7.3675 },
    { src: 'slf', id: 'TRU2', name: 'Trubelboden', elev: 2459, lat: 46.371, lon: 7.5856 },
    { src: 'slf', id: 'LAU2', name: 'Trüttlisbergpass', elev: 1970, lat: 46.426, lon: 7.3799 },
    { src: 'slf', id: 'ADE2', name: 'Engstligenalp', elev: 2304, lat: 46.4344, lon: 7.5826 },
  ],
  bounds: [[7.26, 46.208], [7.668, 46.459]],
  places: [
    { name: 'Crans-Montana', lat: 46.311, lon: 7.479, z: 1497, kind: 'village' },
    { name: 'Montana', lat: 46.313, lon: 7.488, z: 1476, kind: 'village' },
    { name: 'Conchen', lat: 46.3201, lon: 7.3992, z: 2188, kind: 'hamlet' },
    { name: 'Bellalui', lat: 46.3456, lon: 7.4855, z: 2524, kind: 'hamlet' },
    { name: 'Wysshore', lat: 46.3824, lon: 7.4726, z: 2910, kind: 'peak' },
  ],
};

export const MF = null;
export const cams = () => [];
