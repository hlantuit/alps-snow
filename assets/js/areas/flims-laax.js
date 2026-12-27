// Flims Laax Falera (Graubünden, Switzerland): written by .work/ch/swiss20.mjs (2026-12-08) from a hand-written spec
// (rough box, sectors, village, operator) and open lookups: box and lift tops from OpenStreetMap, elevations swissALTI3D,
// stations MeteoSwiss SwissMetNet (nearest with snow depth) and SLF IMIS (flat-field snow), SLF warning sector at the village.
export const DOMAIN = { id: 'flims-laax', name: 'Flims Laax Falera', country: 'CH', region: { fr: 'Grisons, Suisse', en: 'Graubünden, Switzerland' },
  at: { fr: 'à Flims Laax Falera', en: 'at Flims Laax Falera' }, of: { fr: 'de Flims Laax Falera', en: 'of Flims Laax Falera' }, mapLabel: 'Relief de Flims Laax Falera',
  credits: { fr: 'Stations <a href="https://www.meteosuisse.admin.ch/" target="_blank" rel="noopener">MétéoSuisse</a> et <a href="https://www.slf.ch/" target="_blank" rel="noopener">SLF</a>, données ouvertes',
    en: '<a href="https://www.meteoswiss.admin.ch/" target="_blank" rel="noopener">MeteoSwiss</a> and <a href="https://www.slf.ch/" target="_blank" rel="noopener">SLF</a> stations, open data' },
  // box of the OpenStreetMap runs and lifts (0.5-99.5 % of their vertices, +800 m)
  bbox: { s: 46.77, w: 9.1, n: 46.91, e: 9.289 },
  snowAoi: [9.1, 46.77, 9.289, 46.91],
  // no resort report: Switzerland has no open resort snow-report feed
  runs: {
    KEEP: {},
    // neighbouring ski areas whose OSM outline lies inside the box
    // neighbouring ski areas whose OSM outline lies inside the box
    OTHER_AREAS: /^elm$|brigels/i,
    EXCLUDE_NAMES: /(?!)/, // keep unnamed OSM runs (many Swiss runs have no name in OSM): shown as links
    SECTOR_OF: {},
    RESORTS: [
      { id: 'laax', name: 'Laax – Crap Sogn Gion', ref: [9.215, 46.835], village: [9.257, 46.818] },
      { id: 'flims', name: 'Flims – Foppa', ref: [9.275, 46.86], village: [9.285, 46.835] },
    ],
    OFFICIAL: null, // no Lumiplan map in Switzerland: OpenStreetMap alone
    MELT_POINT: [9.195, 46.84],
  },
  runsApp: {
    unit: 'sector', center: [9.195, 46.84], zoom: 11.6,
    official: { url: 'https://www.flimslaax.com/', host: 'flimslaax.com', of: { fr: 'de Flims Laax Falera', en: 'Flims Laax Falera' } },
    short: {laax:'Laax',flims:'Flims'},
    kicker: { fr: 'Flims Laax Falera en chiffres', en: 'Flims Laax Falera in numbers' },
    lead: { fr: 'Longueur, dénivelé, pente, soleil, neige : chaque piste de Flims Laax Falera, calculée à partir du relief swissALTI3D de swisstopo et de la carte OpenStreetMap. Touchez une piste sur la carte pour ouvrir sa fiche.',
      en: 'Length, drop, slope, sun, snow: every run of Flims Laax Falera, computed from swisstopo’s swissALTI3D terrain and the OpenStreetMap map. Tap a run on the map to open its card.' },
    unitsNote: { fr: 'Laax – Crap Sogn Gion et Flims – Foppa', en: 'Laax – Crap Sogn Gion and Flims – Foppa' },
    weather: { fr: 'Neige & météo à Flims Laax Falera', en: 'Snow & weather at Flims Laax Falera' },
    calib: { fr: 'calée sur Les Sybelles (même méthode)', en: 'calibrated on Les Sybelles (same method)' },
  },
};

const st = (src, id, name, elev, lat, lon, kind, at, of, short) => ({ src, id, name, short: short || name, elev, lat, lon, kind, at, of });
// nivo: SLF IMIS La Fuorcla (2325 m, flat snow field, 1.1 km from the box centre); auto: MeteoSwiss Ilanz (698 m, 5.7 km from the village)
const NIVO = st('slf', 'CMA2', 'La Fuorcla', 2325, 46.8469, 9.1835, 'nivo', { fr: 'à La Fuorcla', en: 'at La Fuorcla' }, { fr: 'de La Fuorcla', en: 'of La Fuorcla' });
const AUTO = st('meteoswiss', 'ILZ', 'Ilanz', 698, 46.775039, 9.215353, 'auto', { fr: 'à Ilanz', en: 'at Ilanz' }, { fr: 'd’Ilanz', en: 'of Ilanz' });

export const RESORTS = {
  'flims-laax': {
    id: 'flims-laax', name: 'Flims Laax Falera', app: 'Flims Laax Falera Météo',
    at: { fr: 'à Flims Laax Falera', en: 'at Flims Laax Falera' }, of: { fr: 'de Flims Laax Falera', en: 'of Flims Laax Falera' },
    region: { fr: 'Grisons, Suisse', en: 'Graubünden, Switzerland' },
    nivo: NIVO, auto: AUTO, stations: [NIVO, AUTO],
    lat: 46.818, lon: 9.257, elev: 1222,
    base: { z: 1222, name: 'Laax' },
    top: { z: 2973, at: [46.8778, 9.1541], name: 'Vorab Gletscher' },
    low: { z: 1222, name: 'Laax' },
    levels: [
      { z: 1222, fr: 'Laax', en: 'Laax' },
      { z: 1858, fr: 'Alp Dado', en: 'Alp Dado' },
      { z: 2431, fr: 'Mutta Rodunda', en: 'Mutta Rodunda' },
      { z: 2973, fr: 'Vorab Gletscher', en: 'Vorab Gletscher' },
    ],
    map: { center: [9.195, 46.84], zoom: 11.5 },
    resortPage: { fr: 'https://www.flimslaax.com/', en: 'https://www.flimslaax.com/' },
    // SLF avalanche bulletin, warning sector 5124 "Flims" (findByLocWGS84 at the village)
    ava: { fr: 'secteur Flims', en: 'Flims sector', region: 'CH-5124', provider: 'slf', url: 'https://www.slf.ch/fr/bulletin-davalanches-et-situation-nivologique/' },
    avaMassif: null,
    dataDir: '',
  },
};

export const COMMON = {
  nivo: NIVO, auto: AUTO,
  stations: [NIVO, AUTO],
  // snow-depth stations for the snowpack calibration (flat snow sites)
  snowStations: [
    { src: 'meteoswiss', id: 'ILZ', name: 'Ilanz', elev: 698, lat: 46.775039, lon: 9.215353 },
    { src: 'slf', id: 'CMA2', name: 'La Fuorcla', elev: 2325, lat: 46.8469, lon: 9.1835 },
    { src: 'slf', id: 'ELM2', name: 'Chüebodensee', elev: 2058, lat: 46.9356, lon: 9.1365 },
    { src: 'slf', id: 'MUT2', name: 'Mutten', elev: 2481, lat: 46.8588, lon: 9.0175 },
    { src: 'slf', id: 'TUM2', name: 'Val Miez', elev: 2191, lat: 46.7811, lon: 9.0215 },
  ],
  bounds: [[8.98, 46.69], [9.409, 46.99]],
  places: [
    { name: 'Laax', lat: 46.818, lon: 9.257, z: 1222, kind: 'village' },
    { name: 'Flims', lat: 46.835, lon: 9.285, z: 1070, kind: 'village' },
    { name: 'Alp Dado', lat: 46.7939, lon: 9.0801, z: 1858, kind: 'hamlet' },
    { name: 'Mutta Rodunda', lat: 46.8693, lon: 9.2205, z: 2431, kind: 'hamlet' },
    { name: 'Vorab Gletscher', lat: 46.8778, lon: 9.1541, z: 2973, kind: 'peak' },
  ],
};

export const MF = null;
export const cams = () => [];
