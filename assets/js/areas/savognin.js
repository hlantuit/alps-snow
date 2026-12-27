// Savognin (Graubünden, Switzerland): written by .work/ch/swiss20.mjs (2026-12-09) from a hand-written spec
// (rough box, sectors, village, operator) and open lookups: box and lift tops from OpenStreetMap, elevations swissALTI3D,
// stations MeteoSwiss SwissMetNet (nearest with snow depth) and SLF IMIS (flat-field snow), SLF warning sector at the village.
export const DOMAIN = { id: 'savognin', name: 'Savognin', country: 'CH', region: { fr: 'Grisons, Suisse', en: 'Graubünden, Switzerland' },
  at: { fr: 'à Savognin', en: 'at Savognin' }, of: { fr: 'de Savognin', en: 'of Savognin' }, mapLabel: 'Relief de Savognin',
  credits: { fr: 'Stations <a href="https://www.meteosuisse.admin.ch/" target="_blank" rel="noopener">MétéoSuisse</a> et <a href="https://www.slf.ch/" target="_blank" rel="noopener">SLF</a>, données ouvertes',
    en: '<a href="https://www.meteoswiss.admin.ch/" target="_blank" rel="noopener">MeteoSwiss</a> and <a href="https://www.slf.ch/" target="_blank" rel="noopener">SLF</a> stations, open data' },
  // box of the OpenStreetMap runs and lifts (0.5-99.5 % of their vertices, +800 m)
  bbox: { s: 46.55, w: 9.506, n: 46.614, e: 9.607 },
  snowAoi: [9.506, 46.55, 9.607, 46.614],
  // no resort report: Switzerland has no open resort snow-report feed
  runs: {
    KEEP: {},
    OTHER_AREAS: /(?!)/, // no neighbouring area inside the box
    EXCLUDE_NAMES: /(?!)/, // keep unnamed OSM runs (many Swiss runs have no name in OSM): shown as links
    SECTOR_OF: {},
    RESORTS: [
      { id: 'savognin', name: 'Savognin', ref: [9.62, 46.57], village: [9.599, 46.596] },
    ],
    OFFICIAL: null, // no Lumiplan map in Switzerland: OpenStreetMap alone
    MELT_POINT: [9.557, 46.582],
  },
  runsApp: {
    unit: 'sector', center: [9.557, 46.582], zoom: 12.6,
    official: { open: 'https://sdds4.intermaps.com/savognin/snowreport_savognin_bivio_albula.aspx?lang=de', url: 'https://www.savognin.ch/', host: 'savognin.ch', of: { fr: 'de Savognin', en: 'Savognin' } },
    short: {savognin:'Savognin'},
    kicker: { fr: 'Savognin en chiffres', en: 'Savognin in numbers' },
    lead: { fr: 'Longueur, dénivelé, pente, soleil, neige : chaque piste de Savognin, calculée à partir du relief swissALTI3D de swisstopo et de la carte OpenStreetMap. Touchez une piste sur la carte pour ouvrir sa fiche.',
      en: 'Length, drop, slope, sun, snow: every run of Savognin, computed from swisstopo’s swissALTI3D terrain and the OpenStreetMap map. Tap a run on the map to open its card.' },
    unitsNote: { fr: 'Savognin', en: 'Savognin' },
    weather: { fr: 'Neige & météo à Savognin', en: 'Snow & weather at Savognin' },
    calib: { fr: 'calée sur Les Sybelles (même méthode)', en: 'calibrated on Les Sybelles (same method)' },
  },
};

const st = (src, id, name, elev, lat, lon, kind, at, of, short) => ({ src, id, name, short: short || name, elev, lat, lon, kind, at, of });
// nivo: SLF IMIS Colms da Parsonz (2429 m, flat snow field, 1.5 km from the box centre); auto: MeteoSwiss Andeer (987 m, 12.9 km from the village)
const NIVO = st('slf', 'PMA2', 'Colms da Parsonz', 2429, 46.5801, 9.5374, 'nivo', { fr: 'à Colms da Parsonz', en: 'at Colms da Parsonz' }, { fr: 'de Colms da Parsonz', en: 'of Colms da Parsonz' });
const AUTO = st('meteoswiss', 'AND', 'Andeer', 987, 46.610139, 9.431981, 'auto', { fr: 'à Andeer', en: 'at Andeer' }, { fr: 'd’Andeer', en: 'of Andeer' });

export const RESORTS = {
  'savognin': {
    id: 'savognin', name: 'Savognin', app: 'Savognin Météo',
    at: { fr: 'à Savognin', en: 'at Savognin' }, of: { fr: 'de Savognin', en: 'of Savognin' },
    region: { fr: 'Grisons, Suisse', en: 'Graubünden, Switzerland' },
    nivo: NIVO, auto: AUTO, stations: [NIVO, AUTO],
    lat: 46.596, lon: 9.599, elev: 1204,
    base: { z: 1204, name: 'Savognin' },
    top: { z: 2696, at: [46.5695, 9.5140], name: 'Piz Cartas' },
    low: { z: 1204, name: 'Savognin' },
    levels: [
      { z: 1204, fr: 'Savognin', en: 'Savognin' },
      { z: 1646, fr: 'Parsonz Tigignas', en: 'Parsonz Tigignas' },
      { z: 2255, fr: 'Tgeps', en: 'Tgeps' },
      { z: 2696, fr: 'Piz Cartas', en: 'Piz Cartas' },
    ],
    map: { center: [9.557, 46.582], zoom: 12.5 },
    resortPage: { fr: 'https://www.savognin.ch/', en: 'https://www.savognin.ch/' },
    // SLF avalanche bulletin, warning sector 5232 "Savognin" (findByLocWGS84 at the village)
    ava: { fr: 'secteur Savognin', en: 'Savognin sector', region: 'CH-5232', provider: 'slf', url: 'https://www.slf.ch/fr/bulletin-davalanches-et-situation-nivologique/' },
    avaMassif: null,
    dataDir: '',
  },
};

export const COMMON = {
  nivo: NIVO, auto: AUTO,
  stations: [NIVO, AUTO],
  // snow-depth stations for the snowpack calibration (flat snow sites)
  snowStations: [
    { src: 'meteoswiss', id: 'AND', name: 'Andeer', elev: 987, lat: 46.610139, lon: 9.431981 },
    { src: 'slf', id: 'PMA2', name: 'Colms da Parsonz', elev: 2429, lat: 46.5801, lon: 9.5374 },
    { src: 'slf', id: 'ELA2', name: 'Tschitta', elev: 2726, lat: 46.5914, lon: 9.7147 },
    { src: 'slf', id: 'JUL2', name: 'Vairana', elev: 2426, lat: 46.4785, lon: 9.6923 },
    { src: 'slf', id: 'HTR3', name: 'Unter Surettasee', elev: 2200, lat: 46.5365, lon: 9.3485 },
  ],
  bounds: [[9.386, 46.47], [9.727, 46.694]],
  places: [
    { name: 'Savognin', lat: 46.596, lon: 9.599, z: 1204, kind: 'village' },
    { name: 'Parsonz Tigignas', lat: 46.5929, lon: 9.5694, z: 1646, kind: 'hamlet' },
    { name: 'Tgeps', lat: 46.5657, lon: 9.534, z: 2255, kind: 'hamlet' },
    { name: 'Piz Cartas', lat: 46.5695, lon: 9.514, z: 2696, kind: 'peak' },
  ],
};

export const MF = null;
export const cams = () => [];
