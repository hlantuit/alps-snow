// Pizol (St. Gallen, Switzerland): written by .work/ch/swiss20.mjs (2026-12-10) from a hand-written spec
// (rough box, sectors, village, operator) and open lookups: box and lift tops from OpenStreetMap, elevations swissALTI3D,
// stations MeteoSwiss SwissMetNet (nearest with snow depth) and SLF IMIS (flat-field snow), SLF warning sector at the village.
export const DOMAIN = { id: 'pizol', name: 'Pizol', country: 'CH', region: { fr: 'Saint-Gall, Suisse', en: 'St. Gallen, Switzerland' },
  at: { fr: 'à Pizol', en: 'at Pizol' }, of: { fr: 'de Pizol', en: 'of Pizol' }, mapLabel: 'Relief de Pizol',
  credits: { fr: 'Stations <a href="https://www.meteosuisse.admin.ch/" target="_blank" rel="noopener">MétéoSuisse</a> et <a href="https://www.slf.ch/" target="_blank" rel="noopener">SLF</a>, données ouvertes',
    en: '<a href="https://www.meteoswiss.admin.ch/" target="_blank" rel="noopener">MeteoSwiss</a> and <a href="https://www.slf.ch/" target="_blank" rel="noopener">SLF</a> stations, open data' },
  // box of the OpenStreetMap runs and lifts (0.5-99.5 % of their vertices, +800 m)
  bbox: { s: 46.97, w: 9.403, n: 47.04, e: 9.51 },
  snowAoi: [9.403, 46.97, 9.51, 47.04],
  // no resort report: Switzerland has no open resort snow-report feed
  runs: {
    KEEP: {},
    OTHER_AREAS: /^$/,
    EXCLUDE_NAMES: /(?!)/, // keep unnamed OSM runs: shown as links
    SECTOR_OF: {},
    RESORTS: [
      { id: 'wangs', name: 'Wangs – Pizol', ref: [9.42, 47.01], village: [9.437, 47.032] },
      { id: 'bad-ragaz', name: 'Bad Ragaz – Pardiel', ref: [9.46, 46.99], village: [9.502, 47.005] },
    ],
    OFFICIAL: null, // no Lumiplan map in Switzerland: OpenStreetMap alone
    MELT_POINT: [9.457, 47.005],
  },
  runsApp: {
    unit: 'sector', center: [9.457, 47.005], zoom: 12.5,
    official: { open: 'https://pizol.com/en/book-plan/betriebszeiten-winter/', url: 'https://www.pizol.com/', host: 'pizol.com', of: { fr: 'de Pizol', en: 'Pizol' } },
    short: {wangs:'Wangs','bad-ragaz':'Bad Ragaz'},
    kicker: { fr: 'Pizol en chiffres', en: 'Pizol in numbers' },
    lead: { fr: 'Longueur, dénivelé, pente, soleil, neige : chaque piste de Pizol, calculée à partir du relief swissALTI3D de swisstopo et de la carte OpenStreetMap. Touchez une piste sur la carte pour ouvrir sa fiche.',
      en: 'Length, drop, slope, sun, snow: every run of Pizol, computed from swisstopo’s swissALTI3D terrain and the OpenStreetMap map. Tap a run on the map to open its card.' },
    unitsNote: { fr: 'Wangs – Pizol et Bad Ragaz – Pardiel', en: 'Wangs – Pizol and Bad Ragaz – Pardiel' },
    weather: { fr: 'Neige & météo à Pizol', en: 'Snow & weather at Pizol' },
    calib: { fr: 'calée sur Les Sybelles (même méthode)', en: 'calibrated on Les Sybelles (same method)' },
  },
};

const st = (src, id, name, elev, lat, lon, kind, at, of, short) => ({ src, id, name, short: short || name, elev, lat, lon, kind, at, of });
// nivo: SLF IMIS Wildsee (2468 m, flat snow field, 6.4 km from the box centre); auto: MeteoSwiss Chur (556 m, 19.3 km from the village)
const NIVO = st('slf', 'TAM2', 'Wildsee', 2468, 46.9684, 9.3909, 'nivo', { fr: 'à Wildsee', en: 'at Wildsee' }, { fr: 'de Wildsee', en: 'of Wildsee' });
const AUTO = st('meteoswiss', 'CHU', 'Chur', 556, 46.870572, 9.530761, 'auto', { fr: 'à Chur', en: 'at Chur' }, { fr: 'de Chur', en: 'of Chur' });

export const RESORTS = {
  'pizol': {
    id: 'pizol', name: 'Pizol', app: 'Pizol Météo',
    at: { fr: 'à Pizol', en: 'at Pizol' }, of: { fr: 'de Pizol', en: 'of Pizol' },
    region: { fr: 'Saint-Gall, Suisse', en: 'St. Gallen, Switzerland' },
    nivo: NIVO, auto: AUTO, stations: [NIVO, AUTO],
    lat: 47.032, lon: 9.437, elev: 494,
    base: { z: 494, name: 'Wangs' },
    top: { z: 2250, at: [46.9795, 9.4270], name: 'Tagweidlichopf' },
    low: { z: 494, name: 'Wangs' },
    levels: [
      { z: 494, fr: 'Wangs', en: 'Wangs' },
      { z: 1513, fr: 'Furt', en: 'Furt' },
      { z: 1849, fr: 'Wissi Stei', en: 'Wissi Stei' },
      { z: 2250, fr: 'Tagweidlichopf', en: 'Tagweidlichopf' },
    ],
    map: { center: [9.457, 47.005], zoom: 12.4 },
    resortPage: { fr: 'https://www.pizol.com/', en: 'https://www.pizol.com/' },
    // SLF avalanche bulletin, warning sector 3224 "Sarganserland" (findByLocWGS84 at the village)
    ava: { fr: 'secteur Sarganserland', en: 'Sarganserland sector', region: 'CH-3224', provider: 'slf', url: 'https://www.slf.ch/fr/bulletin-davalanches-et-situation-nivologique/' },
    avaMassif: null,
    dataDir: '',
  },
};

export const COMMON = {
  nivo: NIVO, auto: AUTO,
  stations: [NIVO, AUTO],
  // snow-depth stations for the snowpack calibration (flat snow sites)
  snowStations: [
    { src: 'meteoswiss', id: 'CHU', name: 'Chur', elev: 556, lat: 46.870572, lon: 9.530761 },
    { src: 'slf', id: 'TAM2', name: 'Wildsee', elev: 2468, lat: 46.9684, lon: 9.3909 },
    { src: 'slf', id: 'TAM3', name: 'Schaftäli', elev: 2166, lat: 46.891, lon: 9.4582 },
  ],
  bounds: [[9.283, 46.89], [9.63, 47.12]],
  places: [
    { name: 'Wangs', lat: 47.032, lon: 9.437, z: 494, kind: 'village' },
    { name: 'Bad Ragaz', lat: 47.005, lon: 9.502, z: 510, kind: 'village' },
    { name: 'Furt', lat: 47.0024, lon: 9.4193, z: 1513, kind: 'hamlet' },
    { name: 'Wissi Stei', lat: 46.9874, lon: 9.4539, z: 1849, kind: 'hamlet' },
    { name: 'Tagweidlichopf', lat: 46.9795, lon: 9.427, z: 2250, kind: 'peak' },
  ],
};

export const MF = null;
export const cams = () => [];
