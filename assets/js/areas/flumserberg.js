// Flumserberg (St. Gallen, Switzerland): written by .work/ch/swiss20.mjs (2026-12-08) from a hand-written spec
// (rough box, sectors, village, operator) and open lookups: box and lift tops from OpenStreetMap, elevations swissALTI3D,
// stations MeteoSwiss SwissMetNet (nearest with snow depth) and SLF IMIS (flat-field snow), SLF warning sector at the village.
export const DOMAIN = { id: 'flumserberg', name: 'Flumserberg', country: 'CH', region: { fr: 'Saint-Gall, Suisse', en: 'St. Gallen, Switzerland' },
  at: { fr: 'à Flumserberg', en: 'at Flumserberg' }, of: { fr: 'de Flumserberg', en: 'of Flumserberg' }, mapLabel: 'Relief de Flumserberg',
  credits: { fr: 'Stations <a href="https://www.meteosuisse.admin.ch/" target="_blank" rel="noopener">MétéoSuisse</a> et <a href="https://www.slf.ch/" target="_blank" rel="noopener">SLF</a>, données ouvertes',
    en: '<a href="https://www.meteoswiss.admin.ch/" target="_blank" rel="noopener">MeteoSwiss</a> and <a href="https://www.slf.ch/" target="_blank" rel="noopener">SLF</a> stations, open data' },
  // box of the OpenStreetMap runs and lifts (0.5-99.5 % of their vertices, +800 m)
  bbox: { s: 47.051, w: 9.225, n: 47.108, e: 9.312 },
  snowAoi: [9.225, 47.051, 9.312, 47.108],
  // no resort report: Switzerland has no open resort snow-report feed
  runs: {
    KEEP: {},
    OTHER_AREAS: /(?!)/, // no neighbouring area inside the box
    EXCLUDE_NAMES: /(?!)/, // keep unnamed OSM runs (many Swiss runs have no name in OSM): shown as links
    SECTOR_OF: {},
    RESORTS: [
      { id: 'flumserberg', name: 'Flumserberg', ref: [9.29, 47.08], village: [9.282, 47.092] },
    ],
    OFFICIAL: null, // no Lumiplan map in Switzerland: OpenStreetMap alone
    MELT_POINT: [9.269, 47.079],
  },
  runsApp: {
    unit: 'sector', center: [9.269, 47.079], zoom: 12.8,
    official: { open: 'https://www.flumserberg.ch/en/information/Open-facilities/Winter', url: 'https://www.flumserberg.ch/', host: 'flumserberg.ch', of: { fr: 'de Flumserberg', en: 'Flumserberg' } },
    short: {flumserberg:'Flumserberg'},
    kicker: { fr: 'Flumserberg en chiffres', en: 'Flumserberg in numbers' },
    lead: { fr: 'Longueur, dénivelé, pente, soleil, neige : chaque piste de Flumserberg, calculée à partir du relief swissALTI3D de swisstopo et de la carte OpenStreetMap. Touchez une piste sur la carte pour ouvrir sa fiche.',
      en: 'Length, drop, slope, sun, snow: every run of Flumserberg, computed from swisstopo’s swissALTI3D terrain and the OpenStreetMap map. Tap a run on the map to open its card.' },
    unitsNote: { fr: 'Flumserberg', en: 'Flumserberg' },
    weather: { fr: 'Neige & météo à Flumserberg', en: 'Snow & weather at Flumserberg' },
    calib: { fr: 'calée sur Les Sybelles (même méthode)', en: 'calibrated on Les Sybelles (same method)' },
  },
};

const st = (src, id, name, elev, lat, lon, kind, at, of, short) => ({ src, id, name, short: short || name, elev, lat, lon, kind, at, of });
// nivo: SLF IMIS Fitteren (2162 m, flat snow field, 11.4 km from the box centre); auto: MeteoSwiss Elm (958 m, 20.4 km from the village)
const NIVO = st('slf', 'ENG2', 'Fitteren', 2162, 46.9928, 9.1894, 'nivo', { fr: 'à Fitteren', en: 'at Fitteren' }, { fr: 'de Fitteren', en: 'of Fitteren' });
const AUTO = st('meteoswiss', 'ELM', 'Elm', 958, 46.923742, 9.175347, 'auto', { fr: 'à Elm', en: 'at Elm' }, { fr: 'd’Elm', en: 'of Elm' });

export const RESORTS = {
  'flumserberg': {
    id: 'flumserberg', name: 'Flumserberg', app: 'Flumserberg Météo',
    at: { fr: 'à Flumserberg', en: 'at Flumserberg' }, of: { fr: 'de Flumserberg', en: 'of Flumserberg' },
    region: { fr: 'Saint-Gall, Suisse', en: 'St. Gallen, Switzerland' },
    nivo: NIVO, auto: AUTO, stations: [NIVO, AUTO],
    lat: 47.092, lon: 9.282, elev: 1389,
    base: { z: 1389, name: 'Flumserberg Tannenbodenalp' },
    top: { z: 2217, at: [47.0651, 9.2332], name: 'Leist' },
    low: { z: 1389, name: 'Flumserberg Tannenbodenalp' },
    levels: [
      { z: 1389, fr: 'Flumserberg Tannenbodenalp', en: 'Flumserberg Tannenbodenalp' },
      { z: 1642, fr: 'Seeben', en: 'Seeben' },
      { z: 1945, fr: 'Prodkamm', en: 'Prodkamm' },
      { z: 2217, fr: 'Leist', en: 'Leist' },
    ],
    map: { center: [9.269, 47.079], zoom: 12.7 },
    resortPage: { fr: 'https://www.flumserberg.ch/', en: 'https://www.flumserberg.ch/' },
    // SLF avalanche bulletin, warning sector 3223 "Flumserberg" (findByLocWGS84 at the village)
    ava: { fr: 'secteur Flumserberg', en: 'Flumserberg sector', region: 'CH-3223', provider: 'slf', url: 'https://www.slf.ch/fr/bulletin-davalanches-et-situation-nivologique/' },
    avaMassif: null,
    dataDir: '',
  },
};

export const COMMON = {
  nivo: NIVO, auto: AUTO,
  stations: [NIVO, AUTO],
  // snow-depth stations for the snowpack calibration (flat snow sites)
  snowStations: [
    { src: 'meteoswiss', id: 'ELM', name: 'Elm', elev: 958, lat: 46.923742, lon: 9.175347 },
    { src: 'slf', id: 'ENG2', name: 'Fitteren', elev: 2162, lat: 46.9928, lon: 9.1894 },
    { src: 'slf', id: 'AMD2', name: 'Bärenfall', elev: 1610, lat: 47.1708, lon: 9.1469 },
    { src: 'slf', id: 'TAM2', name: 'Wildsee', elev: 2468, lat: 46.9684, lon: 9.3909 },
  ],
  bounds: [[9.105, 46.971], [9.432, 47.188]],
  places: [
    { name: 'Flumserberg Tannenbodenalp', lat: 47.092, lon: 9.282, z: 1389, kind: 'village' },
    { name: 'Seeben', lat: 47.0796, lon: 9.2499, z: 1642, kind: 'hamlet' },
    { name: 'Prodkamm', lat: 47.0738, lon: 9.268, z: 1945, kind: 'hamlet' },
    { name: 'Leist', lat: 47.0651, lon: 9.2332, z: 2217, kind: 'peak' },
  ],
};

export const MF = null;
export const cams = () => [];
