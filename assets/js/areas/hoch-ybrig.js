// Hoch-Ybrig (Schwyz, Switzerland): written by .work/ch/swiss20.mjs (2026-12-15) from a hand-written spec
// (rough box, sectors, village, operator) and open lookups: box and lift tops from OpenStreetMap, elevations swissALTI3D,
// stations MeteoSwiss SwissMetNet (nearest with snow depth) and SLF IMIS (flat-field snow), SLF warning sector at the village.
export const DOMAIN = { id: 'hoch-ybrig', name: 'Hoch-Ybrig', country: 'CH', region: { fr: 'Schwytz, Suisse', en: 'Schwyz, Switzerland' },
  at: { fr: 'à Hoch-Ybrig', en: 'at Hoch-Ybrig' }, of: { fr: 'de Hoch-Ybrig', en: 'of Hoch-Ybrig' }, mapLabel: 'Relief de Hoch-Ybrig',
  credits: { fr: 'Stations <a href="https://www.meteosuisse.admin.ch/" target="_blank" rel="noopener">MétéoSuisse</a> et <a href="https://www.slf.ch/" target="_blank" rel="noopener">SLF</a>, données ouvertes',
    en: '<a href="https://www.meteoswiss.admin.ch/" target="_blank" rel="noopener">MeteoSwiss</a> and <a href="https://www.slf.ch/" target="_blank" rel="noopener">SLF</a> stations, open data' },
  // box of the OpenStreetMap runs and lifts (0.5-99.5 % of their vertices, +800 m)
  bbox: { s: 46.986, w: 8.757, n: 47.046, e: 8.817 },
  snowAoi: [8.757, 46.986, 8.817, 47.046],
  // no resort report: Switzerland has no open resort snow-report feed
  runs: {
    KEEP: {},
    OTHER_AREAS: /ibergeregg|brunni|mythen|rotenflue|stoos|handgruobi/i,
    EXCLUDE_NAMES: /(?!)/, // keep unnamed OSM runs: shown as links
    SECTOR_OF: {},
    RESORTS: [
      { id: 'hoch-ybrig', name: 'Hoch-Ybrig', ref: [8.795, 47.015], village: [8.783, 47.038] },
    ],
    OFFICIAL: null, // no Lumiplan map in Switzerland: OpenStreetMap alone
    MELT_POINT: [8.787, 47.016],
  },
  runsApp: {
    unit: 'sector', center: [8.787, 47.016], zoom: 12.8,
    official: { open: 'https://www.hoch-ybrig.ch/winter/gebiet/schnee-pistenbericht/', url: 'https://www.hoch-ybrig.ch/', host: 'hoch-ybrig.ch', of: { fr: 'de Hoch-Ybrig', en: 'Hoch-Ybrig' } },
    short: {'hoch-ybrig':'Hoch-Ybrig'},
    kicker: { fr: 'Hoch-Ybrig en chiffres', en: 'Hoch-Ybrig in numbers' },
    lead: { fr: 'Longueur, dénivelé, pente, soleil, neige : chaque piste de Hoch-Ybrig, calculée à partir du relief swissALTI3D de swisstopo et de la carte OpenStreetMap. Touchez une piste sur la carte pour ouvrir sa fiche.',
      en: 'Length, drop, slope, sun, snow: every run of Hoch-Ybrig, computed from swisstopo’s swissALTI3D terrain and the OpenStreetMap map. Tap a run on the map to open its card.' },
    unitsNote: { fr: 'Hoch-Ybrig', en: 'Hoch-Ybrig' },
    weather: { fr: 'Neige & météo à Hoch-Ybrig', en: 'Snow & weather at Hoch-Ybrig' },
    calib: { fr: 'calée sur Les Sybelles (même méthode)', en: 'calibrated on Les Sybelles (same method)' },
  },
};

const st = (src, id, name, elev, lat, lon, kind, at, of, short) => ({ src, id, name, short: short || name, elev, lat, lon, kind, at, of });
// nivo: SLF IMIS Wanne (1701 m, flat snow field, 3.6 km from the box centre); auto: MeteoSwiss Einsiedeln (911 m, 10.8 km from the village)
const NIVO = st('slf', 'YBR2', 'Wanne', 1701, 47.0355, 8.8254, 'nivo', { fr: 'à Wanne', en: 'at Wanne' }, { fr: 'de Wanne', en: 'of Wanne' });
const AUTO = st('meteoswiss', 'EIN', 'Einsiedeln', 911, 47.133042, 8.756556, 'auto', { fr: 'à Einsiedeln', en: 'at Einsiedeln' }, { fr: 'd’Einsiedeln', en: 'of Einsiedeln' });

export const RESORTS = {
  'hoch-ybrig': {
    id: 'hoch-ybrig', name: 'Hoch-Ybrig', app: 'Hoch-Ybrig Météo',
    at: { fr: 'à Hoch-Ybrig', en: 'at Hoch-Ybrig' }, of: { fr: 'de Hoch-Ybrig', en: 'of Hoch-Ybrig' },
    region: { fr: 'Schwytz, Suisse', en: 'Schwyz, Switzerland' },
    nivo: NIVO, auto: AUTO, stations: [NIVO, AUTO],
    lat: 47.038, lon: 8.783, elev: 1091,
    base: { z: 1091, name: 'Oberiberg' },
    top: { z: 1830, at: [46.9966, 8.7911], name: 'Hesisbol' },
    low: { z: 1091, name: 'Oberiberg' },
    levels: [
      { z: 1091, fr: 'Oberiberg', en: 'Oberiberg' },
      { z: 1458, fr: 'Seebli', en: 'Seebli' },
      { z: 1830, fr: 'Hesisbol', en: 'Hesisbol' },
    ],
    map: { center: [8.787, 47.016], zoom: 12.7 },
    resortPage: { fr: 'https://www.hoch-ybrig.ch/', en: 'https://www.hoch-ybrig.ch/' },
    // SLF avalanche bulletin, warning sector 2132 "Ybrig" (findByLocWGS84 at the village)
    ava: { fr: 'secteur Ybrig', en: 'Ybrig sector', region: 'CH-2132', provider: 'slf', url: 'https://www.slf.ch/fr/bulletin-davalanches-et-situation-nivologique/' },
    avaMassif: null,
    dataDir: '',
  },
};

export const COMMON = {
  nivo: NIVO, auto: AUTO,
  stations: [NIVO, AUTO],
  // snow-depth stations for the snowpack calibration (flat snow sites)
  snowStations: [
    { src: 'meteoswiss', id: 'EIN', name: 'Einsiedeln', elev: 911, lat: 47.133042, lon: 8.756556 },
    { src: 'slf', id: 'YBR2', name: 'Wanne', elev: 1701, lat: 47.0355, lon: 8.8254 },
    { src: 'slf', id: 'MUO2', name: 'Rupperslaui', elev: 2083, lat: 46.9382, lon: 8.7456 },
    { src: 'slf', id: 'SCA3', name: 'Alpler Tor', elev: 2338, lat: 46.8915, lon: 8.7795 },
    { src: 'slf', id: 'KLT3', name: 'Ruoggis, Unter Stafel', elev: 1258, lat: 47.0306, lon: 8.9692 },
  ],
  bounds: [[8.637, 46.906], [8.937, 47.126]],
  places: [
    { name: 'Oberiberg', lat: 47.038, lon: 8.783, z: 1091, kind: 'village' },
    { name: 'Seebli', lat: 47.0116, lon: 8.7899, z: 1458, kind: 'hamlet' },
    { name: 'Hesisbol', lat: 46.9966, lon: 8.7911, z: 1830, kind: 'peak' },
  ],
};

export const MF = null;
export const cams = () => [];
