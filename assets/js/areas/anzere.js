// Anzère (Valais, Switzerland): written by .work/ch/swiss20.mjs (2026-12-15) from a hand-written spec
// (rough box, sectors, village, operator) and open lookups: box and lift tops from OpenStreetMap, elevations swissALTI3D,
// stations MeteoSwiss SwissMetNet (nearest with snow depth) and SLF IMIS (flat-field snow), SLF warning sector at the village.
export const DOMAIN = { id: 'anzere', name: 'Anzère', country: 'CH', region: { fr: 'Valais, Suisse', en: 'Valais, Switzerland' },
  at: { fr: 'à Anzère', en: 'at Anzère' }, of: { fr: 'd’Anzère', en: 'of Anzère' }, mapLabel: 'Relief d’Anzère',
  credits: { fr: 'Stations <a href="https://www.meteosuisse.admin.ch/" target="_blank" rel="noopener">MétéoSuisse</a> et <a href="https://www.slf.ch/" target="_blank" rel="noopener">SLF</a>, données ouvertes',
    en: '<a href="https://www.meteoswiss.admin.ch/" target="_blank" rel="noopener">MeteoSwiss</a> and <a href="https://www.slf.ch/" target="_blank" rel="noopener">SLF</a> stations, open data' },
  // box of the OpenStreetMap runs and lifts (0.5-99.5 % of their vertices, +800 m)
  bbox: { s: 46.287, w: 7.375, n: 46.341, e: 7.44 },
  snowAoi: [7.375, 46.287, 7.44, 46.341],
  // no resort report: Switzerland has no open resort snow-report feed
  runs: {
    KEEP: {},
    OTHER_AREAS: /crans|montana|aminona/i,
    EXCLUDE_NAMES: /(?!)/, // keep unnamed OSM runs: shown as links
    SECTOR_OF: {},
    RESORTS: [
      { id: 'anzere', name: 'Anzère – Pas de Maimbré', ref: [7.395, 46.315], village: [7.394, 46.295] },
    ],
    OFFICIAL: null, // no Lumiplan map in Switzerland: OpenStreetMap alone
    MELT_POINT: [7.408, 46.314],
  },
  runsApp: {
    unit: 'sector', center: [7.408, 46.314], zoom: 13,
    official: { open: 'https://www.anzere.ch/fr/remontees-mecaniques/info-snow--ouvertures-en-direct-342', url: 'https://www.anzere.ch/', host: 'anzere.ch', of: { fr: 'd’Anzère', en: 'Anzère' } },
    short: {anzere:'Anzère'},
    kicker: { fr: 'Anzère en chiffres', en: 'Anzère in numbers' },
    lead: { fr: 'Longueur, dénivelé, pente, soleil, neige : chaque piste d’Anzère, calculée à partir du relief swissALTI3D de swisstopo et de la carte OpenStreetMap. Touchez une piste sur la carte pour ouvrir sa fiche.',
      en: 'Length, drop, slope, sun, snow: every run of Anzère, computed from swisstopo’s swissALTI3D terrain and the OpenStreetMap map. Tap a run on the map to open its card.' },
    unitsNote: { fr: 'Anzère – Pas de Maimbré', en: 'Anzère – Pas de Maimbré' },
    weather: { fr: 'Neige & météo à Anzère', en: 'Snow & weather at Anzère' },
    calib: { fr: 'calée sur Les Sybelles (même méthode)', en: 'calibrated on Les Sybelles (same method)' },
  },
};

const st = (src, id, name, elev, lat, lon, kind, at, of, short) => ({ src, id, name, short: short || name, elev, lat, lon, kind, at, of });
// nivo: SLF IMIS Donin du Jour (2385 m, flat snow field, 3.2 km from the box centre); auto: MeteoSwiss Col des Mosses (1412 m, 25.1 km from the village)
const NIVO = st('slf', 'VDS2', 'Donin du Jour', 2385, 46.3215, 7.3675, 'nivo', { fr: 'à Donin du Jour', en: 'at Donin du Jour' }, { fr: 'de Donin du Jour', en: 'of Donin du Jour' });
const AUTO = st('meteoswiss', 'CDM', 'Col des Mosses', 1412, 46.391525, 7.098239, 'auto', { fr: 'à Col des Mosses', en: 'at Col des Mosses' }, { fr: 'de Col des Mosses', en: 'of Col des Mosses' });

export const RESORTS = {
  'anzere': {
    id: 'anzere', name: 'Anzère', app: 'Anzère Météo',
    at: { fr: 'à Anzère', en: 'at Anzère' }, of: { fr: 'd’Anzère', en: 'of Anzère' },
    region: { fr: 'Valais, Suisse', en: 'Valais, Switzerland' },
    nivo: NIVO, auto: AUTO, stations: [NIVO, AUTO],
    lat: 46.295, lon: 7.394, elev: 1557,
    base: { z: 1557, name: 'Anzère' },
    top: { z: 2413, at: [46.3265, 7.4019], name: 'Le Baté' },
    low: { z: 1557, name: 'Anzère' },
    levels: [
      { z: 1557, fr: 'Anzère', en: 'Anzère' },
      { z: 2188, fr: 'Conchen', en: 'Conchen' },
      { z: 2413, fr: 'Le Baté', en: 'Le Baté' },
    ],
    map: { center: [7.408, 46.314], zoom: 12.9 },
    resortPage: { fr: 'https://www.anzere.ch/', en: 'https://www.anzere.ch/' },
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
    { src: 'meteoswiss', id: 'CDM', name: 'Col des Mosses', elev: 1412, lat: 46.391525, lon: 7.098239 },
    { src: 'slf', id: 'VDS2', name: 'Donin du Jour', elev: 2385, lat: 46.3215, lon: 7.3675 },
    { src: 'slf', id: 'CON2', name: 'Etang de Trente Pas', elev: 2229, lat: 46.2897, lon: 7.2742 },
    { src: 'slf', id: 'LAU2', name: 'Trüttlisbergpass', elev: 1970, lat: 46.426, lon: 7.3799 },
    { src: 'slf', id: 'DIA2', name: 'Tsanfleuron', elev: 2569, lat: 46.3154, lon: 7.241 },
  ],
  bounds: [[7.255, 46.207], [7.56, 46.421]],
  places: [
    { name: 'Anzère', lat: 46.295, lon: 7.394, z: 1557, kind: 'village' },
    { name: 'Conchen', lat: 46.3201, lon: 7.3992, z: 2188, kind: 'hamlet' },
    { name: 'Le Baté', lat: 46.3265, lon: 7.4019, z: 2413, kind: 'peak' },
  ],
};

export const MF = null;
export const cams = () => [];
