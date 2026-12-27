// Engelberg-Titlis (Obwalden, Switzerland): written by .work/ch/swiss20.mjs (2026-12-08) from a hand-written spec
// (rough box, sectors, village, operator) and open lookups: box and lift tops from OpenStreetMap, elevations swissALTI3D,
// stations MeteoSwiss SwissMetNet (nearest with snow depth) and SLF IMIS (flat-field snow), SLF warning sector at the village.
export const DOMAIN = { id: 'engelberg-titlis', name: 'Engelberg-Titlis', country: 'CH', region: { fr: 'Obwald, Suisse', en: 'Obwalden, Switzerland' },
  at: { fr: 'à Engelberg-Titlis', en: 'at Engelberg-Titlis' }, of: { fr: 'd’Engelberg-Titlis', en: 'of Engelberg-Titlis' }, mapLabel: 'Relief d’Engelberg-Titlis',
  credits: { fr: 'Stations <a href="https://www.meteosuisse.admin.ch/" target="_blank" rel="noopener">MétéoSuisse</a> et <a href="https://www.slf.ch/" target="_blank" rel="noopener">SLF</a>, données ouvertes',
    en: '<a href="https://www.meteoswiss.admin.ch/" target="_blank" rel="noopener">MeteoSwiss</a> and <a href="https://www.slf.ch/" target="_blank" rel="noopener">SLF</a> stations, open data' },
  // box of the OpenStreetMap runs and lifts (0.5-99.5 % of their vertices, +800 m)
  bbox: { s: 46.74, w: 8.341, n: 46.87, e: 8.473 },
  snowAoi: [8.341, 46.74, 8.473, 46.87],
  // no resort report: Switzerland has no open resort snow-report feed
  runs: {
    KEEP: {},
    // neighbouring ski areas whose OSM outline lies inside the box
    // neighbouring ski areas whose OSM outline lies inside the box
    OTHER_AREAS: /bannalp/i,
    EXCLUDE_NAMES: /(?!)/, // keep unnamed OSM runs (many Swiss runs have no name in OSM): shown as links
    SECTOR_OF: {},
    RESORTS: [
      { id: 'titlis', name: 'Titlis – Jochpass', ref: [8.43, 46.79], village: [8.405, 46.82] },
      { id: 'brunni', name: 'Brunni', ref: [8.4, 46.84], village: [8.405, 46.82] },
    ],
    OFFICIAL: null, // no Lumiplan map in Switzerland: OpenStreetMap alone
    MELT_POINT: [8.407, 46.805],
  },
  runsApp: {
    unit: 'sector', center: [8.407, 46.805], zoom: 11.7,
    official: { url: 'https://www.titlis.ch/', host: 'titlis.ch', of: { fr: 'd’Engelberg-Titlis', en: 'Engelberg-Titlis' } },
    short: {titlis:'Titlis',brunni:'Brunni'},
    kicker: { fr: 'Engelberg-Titlis en chiffres', en: 'Engelberg-Titlis in numbers' },
    lead: { fr: 'Longueur, dénivelé, pente, soleil, neige : chaque piste d’Engelberg-Titlis, calculée à partir du relief swissALTI3D de swisstopo et de la carte OpenStreetMap. Touchez une piste sur la carte pour ouvrir sa fiche.',
      en: 'Length, drop, slope, sun, snow: every run of Engelberg-Titlis, computed from swisstopo’s swissALTI3D terrain and the OpenStreetMap map. Tap a run on the map to open its card.' },
    unitsNote: { fr: 'Titlis – Jochpass et Brunni', en: 'Titlis – Jochpass and Brunni' },
    weather: { fr: 'Neige & météo à Engelberg-Titlis', en: 'Snow & weather at Engelberg-Titlis' },
    calib: { fr: 'calée sur Les Sybelles (même méthode)', en: 'calibrated on Les Sybelles (same method)' },
  },
};

const st = (src, id, name, elev, lat, lon, kind, at, of, short) => ({ src, id, name, short: short || name, elev, lat, lon, kind, at, of });
// nivo: SLF IMIS Titlisboden (2149 m, flat snow field, 2.1 km from the box centre); auto: MeteoSwiss Engelberg (1036 m, 0.5 km from the village)
const NIVO = st('slf', 'TIT2', 'Titlisboden', 2149, 46.786, 8.4095, 'nivo', { fr: 'à Titlisboden', en: 'at Titlisboden' }, { fr: 'de Titlisboden', en: 'of Titlisboden' });
const AUTO = st('meteoswiss', 'ENG', 'Engelberg', 1036, 46.821639, 8.410514, 'auto', { fr: 'à Engelberg', en: 'at Engelberg' }, { fr: 'd’Engelberg', en: 'of Engelberg' });

export const RESORTS = {
  'engelberg-titlis': {
    id: 'engelberg-titlis', name: 'Engelberg-Titlis', app: 'Engelberg-Titlis Météo',
    at: { fr: 'à Engelberg-Titlis', en: 'at Engelberg-Titlis' }, of: { fr: 'd’Engelberg-Titlis', en: 'of Engelberg-Titlis' },
    region: { fr: 'Obwald, Suisse', en: 'Obwalden, Switzerland' },
    nivo: NIVO, auto: AUTO, stations: [NIVO, AUTO],
    lat: 46.82, lon: 8.405, elev: 1000,
    base: { z: 1000, name: 'Engelberg' },
    top: { z: 3039, at: [46.7709, 8.4264], name: 'Klein Titlis' },
    low: { z: 1000, name: 'Engelberg' },
    levels: [
      { z: 1000, fr: 'Engelberg', en: 'Engelberg' },
      { z: 1707, fr: 'Älplerseil', en: 'Älplerseil' },
      { z: 2421, fr: 'Stand', en: 'Stand' },
      { z: 3039, fr: 'Klein Titlis', en: 'Klein Titlis' },
    ],
    map: { center: [8.407, 46.805], zoom: 11.6 },
    resortPage: { fr: 'https://www.titlis.ch/', en: 'https://www.titlis.ch/' },
    // SLF avalanche bulletin, warning sector 2122 "Engelberg" (findByLocWGS84 at the village)
    ava: { fr: 'secteur Engelberg', en: 'Engelberg sector', region: 'CH-2122', provider: 'slf', url: 'https://www.slf.ch/fr/bulletin-davalanches-et-situation-nivologique/' },
    avaMassif: null,
    dataDir: '',
  },
};

export const COMMON = {
  nivo: NIVO, auto: AUTO,
  stations: [NIVO, AUTO],
  // snow-depth stations for the snowpack calibration (flat snow sites)
  snowStations: [
    { src: 'meteoswiss', id: 'ENG', name: 'Engelberg', elev: 1036, lat: 46.821639, lon: 8.410514 },
    { src: 'slf', id: 'TIT2', name: 'Titlisboden', elev: 2149, lat: 46.786, lon: 8.4095 },
    { src: 'slf', id: 'GAD2', name: 'Gschletteregg', elev: 2063, lat: 46.7442, lon: 8.3975 },
    { src: 'slf', id: 'MEI2', name: 'Laucheren', elev: 2220, lat: 46.7438, lon: 8.551 },
    { src: 'slf', id: 'GUT2', name: 'Homad', elev: 2115, lat: 46.6793, lon: 8.2897 },
  ],
  bounds: [[8.221, 46.66], [8.593, 46.95]],
  places: [
    { name: 'Engelberg', lat: 46.82, lon: 8.405, z: 1000, kind: 'village' },
    { name: 'Älplerseil', lat: 46.8002, lon: 8.3741, z: 1707, kind: 'hamlet' },
    { name: 'Stand', lat: 46.7825, lon: 8.4171, z: 2421, kind: 'hamlet' },
    { name: 'Klein Titlis', lat: 46.7709, lon: 8.4264, z: 3039, kind: 'peak' },
  ],
};

export const MF = null;
export const cams = () => [];
