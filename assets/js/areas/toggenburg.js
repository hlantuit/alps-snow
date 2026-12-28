// Toggenburg – Chäserrugg (St. Gallen, Switzerland): written by .work/ch/swiss20.mjs (2026-12-10) from a hand-written spec
// (rough box, sectors, village, operator) and open lookups: box and lift tops from OpenStreetMap, elevations swissALTI3D,
// stations MeteoSwiss SwissMetNet (nearest with snow depth) and SLF IMIS (flat-field snow), SLF warning sector at the village.
export const DOMAIN = { id: 'toggenburg', name: 'Toggenburg – Chäserrugg', country: 'CH', region: { fr: 'Saint-Gall, Suisse', en: 'St. Gallen, Switzerland' },
  at: { fr: 'à Toggenburg – Chäserrugg', en: 'at Toggenburg – Chäserrugg' }, of: { fr: 'de Toggenburg – Chäserrugg', en: 'of Toggenburg – Chäserrugg' }, mapLabel: 'Relief de Toggenburg – Chäserrugg',
  credits: { fr: 'Stations <a href="https://www.meteosuisse.admin.ch/" target="_blank" rel="noopener">MétéoSuisse</a> et <a href="https://www.slf.ch/" target="_blank" rel="noopener">SLF</a>, données ouvertes',
    en: '<a href="https://www.meteoswiss.admin.ch/" target="_blank" rel="noopener">MeteoSwiss</a> and <a href="https://www.slf.ch/" target="_blank" rel="noopener">SLF</a> stations, open data' },
  // box of the OpenStreetMap runs and lifts (0.5-99.5 % of their vertices, +800 m)
  bbox: { s: 47.148, w: 9.278, n: 47.213, e: 9.39 },
  snowAoi: [9.278, 47.148, 9.39, 47.213],
  // no resort report: Switzerland has no open resort snow-report feed
  runs: {
    KEEP: {},
    OTHER_AREAS: /flumserberg|tannenboden|amden/i,
    EXCLUDE_NAMES: /(?!)/, // keep unnamed OSM runs: shown as links
    SECTOR_OF: {},
    RESORTS: [
      { id: 'wildhaus', name: 'Wildhaus – Gamserrugg', ref: [9.34, 47.19], village: [9.353, 47.205] },
      { id: 'chaeserrugg', name: 'Unterwasser – Chäserrugg', ref: [9.3, 47.17], village: [9.308, 47.197] },
      { id: 'alt-st-johann', name: 'Alt St. Johann – Sellamatt', ref: [9.28, 47.2], village: [9.281, 47.193] },
    ],
    OFFICIAL: null, // no Lumiplan map in Switzerland: OpenStreetMap alone
    MELT_POINT: [9.334, 47.181],
  },
  runsApp: {
    unit: 'sector', center: [9.334, 47.181], zoom: 12.4,
    official: { open: 'https://www.chaeserrugg.ch/en/opening-hours', url: 'https://www.chaeserrugg.ch/', host: 'chaeserrugg.ch', of: { fr: 'de Toggenburg – Chäserrugg', en: 'Toggenburg – Chäserrugg' } },
    short: {wildhaus:'Wildhaus',chaeserrugg:'Unterwasser','alt-st-johann':'Alt St. Johann'},
    kicker: { fr: 'Toggenburg – Chäserrugg en chiffres', en: 'Toggenburg – Chäserrugg in numbers' },
    lead: { fr: 'Longueur, dénivelé, pente, soleil, neige : chaque piste de Toggenburg – Chäserrugg, calculée à partir du relief swissALTI3D de swisstopo et de la carte OpenStreetMap. Touchez une piste sur la carte pour ouvrir sa fiche.',
      en: 'Length, drop, slope, sun, snow: every run of Toggenburg – Chäserrugg, computed from swisstopo’s swissALTI3D terrain and the OpenStreetMap map. Tap a run on the map to open its card.' },
    unitsNote: { fr: 'Wildhaus – Gamserrugg, Unterwasser – Chäserrugg et Alt St. Johann – Sellamatt', en: 'Wildhaus – Gamserrugg, Unterwasser – Chäserrugg and Alt St. Johann – Sellamatt' },
    weather: { fr: 'Neige & météo à Toggenburg – Chäserrugg', en: 'Snow & weather at Toggenburg – Chäserrugg' },
    calib: { fr: 'calée sur Les Sybelles (même méthode)', en: 'calibrated on Les Sybelles (same method)' },
  },
};

const st = (src, id, name, elev, lat, lon, kind, at, of, short) => ({ src, id, name, short: short || name, elev, lat, lon, kind, at, of });
// nivo: SLF IMIS Bärenfall (1610 m, flat snow field, 14.2 km from the box centre); auto: MeteoSwiss Ebnat-Kappel (623 m, 20 km from the village)
const NIVO = st('slf', 'AMD2', 'Bärenfall', 1610, 47.1708, 9.1469, 'nivo', { fr: 'à Bärenfall', en: 'at Bärenfall' }, { fr: 'de Bärenfall', en: 'of Bärenfall' });
const AUTO = st('meteoswiss', 'EBK', 'Ebnat-Kappel', 623, 47.273389, 9.108494, 'auto', { fr: 'à Ebnat-Kappel', en: 'at Ebnat-Kappel' }, { fr: 'd’Ebnat-Kappel', en: 'of Ebnat-Kappel' });

export const RESORTS = {
  'toggenburg': {
    id: 'toggenburg', name: 'Toggenburg – Chäserrugg', app: 'Toggenburg – Chäserrugg Météo',
    at: { fr: 'à Toggenburg – Chäserrugg', en: 'at Toggenburg – Chäserrugg' }, of: { fr: 'de Toggenburg – Chäserrugg', en: 'of Toggenburg – Chäserrugg' },
    region: { fr: 'Saint-Gall, Suisse', en: 'St. Gallen, Switzerland' },
    nivo: NIVO, auto: AUTO, stations: [NIVO, AUTO],
    lat: 47.205, lon: 9.353, elev: 1096,
    base: { z: 1096, name: 'Wildhaus' },
    top: { z: 2260, at: [47.1552, 9.3125], name: 'Chäserrugg' },
    low: { z: 1096, name: 'Wildhaus' },
    levels: [
      { z: 1096, fr: 'Wildhaus', en: 'Wildhaus' },
      { z: 1436, fr: 'Freienalp', en: 'Freienalp' },
      { z: 1767, fr: 'Gamsalp', en: 'Gamsalp' },
      { z: 2260, fr: 'Chäserrugg', en: 'Chäserrugg' },
    ],
    map: { center: [9.334, 47.181], zoom: 12.3 },
    resortPage: { fr: 'https://www.chaeserrugg.ch/', en: 'https://www.chaeserrugg.ch/' },
    // SLF avalanche bulletin, warning sector 3222 "Alpstein - Alvier" (findByLocWGS84 at the village)
    ava: { fr: 'secteur Alpstein - Alvier', en: 'Alpstein - Alvier sector', region: 'CH-3222', provider: 'slf', url: 'https://www.slf.ch/fr/bulletin-davalanches-et-situation-nivologique/' },
    avaMassif: null,
    dataDir: '',
  },
};

export const COMMON = {
  nivo: NIVO, auto: AUTO,
  stations: [NIVO, AUTO],
  // snow-depth stations for the snowpack calibration (flat snow sites)
  snowStations: [
    { src: 'meteoswiss', id: 'EBK', name: 'Ebnat-Kappel', elev: 623, lat: 47.273389, lon: 9.108494 },
    { src: 'slf', id: 'AMD2', name: 'Bärenfall', elev: 1610, lat: 47.1708, lon: 9.1469 },
    // higher up: with Bärenfall alone nothing held the top of the runs (28 Dec 2026: 168 cm there, 95 to 125 cm at these stations)
    { src: 'slf', id: 'ELM2', name: 'Chüebodensee', elev: 2058, lat: 46.9356087844, lon: 9.1365005833 },
    { src: 'slf', id: 'TAM2', name: 'Wildsee', elev: 2468, lat: 46.9683642525, lon: 9.3909247472 },
    { src: 'slf', id: 'ENG2', name: 'Fitteren', elev: 2162, lat: 46.992781719, lon: 9.1894476808 },
  ],
  bounds: [[9.158, 47.068], [9.51, 47.293]],
  places: [
    { name: 'Wildhaus', lat: 47.205, lon: 9.353, z: 1096, kind: 'village' },
    { name: 'Unterwasser', lat: 47.197, lon: 9.308, z: 903, kind: 'village' },
    { name: 'Alt St. Johann', lat: 47.193, lon: 9.281, z: 888, kind: 'village' },
    { name: 'Freienalp', lat: 47.1807, lon: 9.3428, z: 1436, kind: 'hamlet' },
    { name: 'Gamsalp', lat: 47.1727, lon: 9.3395, z: 1767, kind: 'hamlet' },
    { name: 'Chäserrugg', lat: 47.1552, lon: 9.3125, z: 2260, kind: 'peak' },
  ],
};

export const MF = null;
export const cams = () => [];
