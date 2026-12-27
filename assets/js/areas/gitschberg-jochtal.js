// Gitschberg Jochtal (South Tyrol, Italy): written by .work/it/italy20.mjs (2026-12-15) from a hand-written spec
// (rough box, sectors, villages, operator, neighbours) and open lookups: box and lift tops from OpenStreetMap, village
// positions from OSM place nodes, elevations South Tyrol DTM 2.5 m / TINITALY 10 m, regional weather stations (recent
// temperature and snow depth checked), EAWS micro-region of the avalanche bulletin at the village.
export const DOMAIN = { id: 'gitschberg-jochtal', name: 'Gitschberg Jochtal', country: 'IT', region: { fr: 'Haut-Adige, Italie', en: 'South Tyrol, Italy' },
  at: { fr: 'à Gitschberg Jochtal', en: 'at Gitschberg Jochtal' }, of: { fr: 'de Gitschberg Jochtal', en: 'of Gitschberg Jochtal' }, mapLabel: 'Relief de Gitschberg Jochtal',
  credits: { fr: 'Stations <a href="https://meteo.provincia.bz.it/" target="_blank" rel="noopener">Province de Bolzano</a>, données ouvertes',
    en: '<a href="https://meteo.provincia.bz.it/" target="_blank" rel="noopener">Province of Bolzano</a> stations, open data' },
  // box of the OpenStreetMap runs and lifts (0.5-99.5 % of their vertices, +800 m)
  bbox: { s: 46.804, w: 11.583, n: 46.867, e: 11.697 },
  snowAoi: [11.583, 46.804, 11.697, 46.867],
  // no resort report: no open resort snow-report feed here
  runs: {
    KEEP: {},
    // neighbouring ski areas whose OSM outline lies inside the box
    OTHER_AREAS: /plose|ratschings|racines|rosskopf|ladurns|terenten|kronplatz/i,
    EXCLUDE_NAMES: /(?!)/, // keep unnamed OSM runs: shown as links
    SECTOR_OF: {},
    RESORTS: [
      { id: 'gitschberg', name: 'Gitschberg – Maranza', ref: [11.68, 46.83], village: [11.662, 46.8134] },
      { id: 'jochtal', name: 'Jochtal – Valles', ref: [11.61, 46.85], village: [11.6271, 46.8424] },
    ],
    OFFICIAL: null, // no Lumiplan map: OpenStreetMap alone
    MELT_POINT: [11.64, 46.835],
  },
  runsApp: {
    unit: 'sector', center: [11.64, 46.835], zoom: 12.4,
    official: { url: 'https://www.gitschberg-jochtal.com/', host: 'gitschberg-jochtal.com', of: { fr: 'de Gitschberg Jochtal', en: 'Gitschberg Jochtal' } },
    short: {gitschberg:'Gitschberg',jochtal:'Jochtal'},
    kicker: { fr: 'Gitschberg Jochtal en chiffres', en: 'Gitschberg Jochtal in numbers' },
    lead: { fr: 'Longueur, dénivelé, pente, soleil, neige : chaque piste de Gitschberg Jochtal, calculée à partir du relief laser de la Province de Bolzano (2,5 m) et de la carte OpenStreetMap. Touchez une piste sur la carte pour ouvrir sa fiche.',
      en: 'Length, drop, slope, sun, snow: every run of Gitschberg Jochtal, computed from the Province of Bolzano’s laser terrain (2.5 m) and the OpenStreetMap map. Tap a run on the map to open its card.' },
    unitsNote: { fr: 'Gitschberg – Maranza et Jochtal – Valles', en: 'Gitschberg – Maranza and Jochtal – Valles' },
    weather: { fr: 'Neige & météo à Gitschberg Jochtal', en: 'Snow & weather at Gitschberg Jochtal' },
    calib: { fr: 'calée sur Les Sybelles (même méthode)', en: 'calibrated on Les Sybelles (same method)' },
  },
};

const st = (src, id, name, elev, lat, lon, kind, at, of, short) => ({ src, id, name, short: short || name, elev, lat, lon, kind, at, of });
// nivo: bz Fundres Malga Stutzen / Pfunders Stutzenalm (2050 m, 10.6 km from the box centre); auto: bz Valles / Vals (1410 m, 4.7 km from the village)
const NIVO = st('bz', '66100SF', 'Fundres Malga Stutzen / Pfunders Stutzenalm', 2050, 46.9254, 11.6882, 'nivo', { fr: 'à Fundres Malga Stutzen / Pfunders Stutzenalm', en: 'at Fundres Malga Stutzen / Pfunders Stutzenalm' }, { fr: 'de Fundres Malga Stutzen / Pfunders Stutzenalm', en: 'of Fundres Malga Stutzen / Pfunders Stutzenalm' });
const AUTO = st('bz', '68600MS', 'Valles / Vals', 1410, 46.8483, 11.6272, 'auto', { fr: 'à Valles / Vals', en: 'at Valles / Vals' }, { fr: 'de Valles / Vals', en: 'of Valles / Vals' });

export const RESORTS = {
  'gitschberg-jochtal': {
    id: 'gitschberg-jochtal', name: 'Gitschberg Jochtal', app: 'Gitschberg Jochtal Météo',
    at: { fr: 'à Gitschberg Jochtal', en: 'at Gitschberg Jochtal' }, of: { fr: 'de Gitschberg Jochtal', en: 'of Gitschberg Jochtal' },
    region: { fr: 'Haut-Adige, Italie', en: 'South Tyrol, Italy' },
    nivo: NIVO, auto: AUTO, stations: [NIVO, AUTO],
    lat: 46.8134, lon: 11.662, elev: 1414,
    base: { z: 1414, name: 'Maranza' },
    top: { z: 2497, at: [46.8592, 11.6870], name: 'Monte Cuzzo' },
    low: { z: 1414, name: 'Maranza' },
    levels: [
      { z: 1414, fr: 'Maranza', en: 'Maranza' },
      { z: 1810, fr: 'Gaisjoch', en: 'Gaisjoch' },
      { z: 2174, fr: 'Mitterwiese', en: 'Mitterwiese' },
      { z: 2497, fr: 'Monte Cuzzo', en: 'Monte Cuzzo' },
    ],
    map: { center: [11.64, 46.835], zoom: 12.3 },
    resortPage: { fr: 'https://www.gitschberg-jochtal.com/', en: 'https://www.gitschberg-jochtal.com/' },
    // EAWS avalanche bulletin (Lawinenwarndienst Südtirol), micro-region IT-32-BZ-09 "Monti di Fundres occidentali" at the village
    ava: { fr: 'zone Monti di Fundres occidentali', en: 'Monti di Fundres occidentali zone', region: 'IT-32-BZ-09', provider: 'eaws', service: 'Lawinenwarndienst Südtirol', url: 'https://avalanche.report/' },
    avaMassif: null,
    dataDir: '',
  },
};

export const COMMON = {
  nivo: NIVO, auto: AUTO,
  stations: [NIVO, AUTO],
  // snow-depth stations for the snowpack calibration
  snowStations: [
    { src: 'bz', id: '66100SF', name: 'Fundres Malga Stutzen / Pfunders Stutzenalm', elev: 2050, lat: 46.9254, lon: 11.6882 },
    { src: 'bz', id: '80100SF', name: 'Pennes Val Tramin / Pens Tramintal', elev: 2100, lat: 46.795, lon: 11.4774 },
    { src: 'bz', id: '53200SF', name: 'Rio Bianco Malga Fadner / Weissenbach Fadner Alm', elev: 2155, lat: 46.9256, lon: 11.8614 },
    { src: 'bz', id: '31810SF', name: 'Ladurns', elev: 1960, lat: 46.9348, lon: 11.3663 },
  ],
  bounds: [[11.463, 46.724], [11.817, 46.947]],
  places: [
    { name: 'Maranza', lat: 46.8134, lon: 11.662, z: 1414, kind: 'village' },
    { name: 'Valles', lat: 46.8424, lon: 11.6271, z: 1391, kind: 'village' },
    { name: 'Gaisjoch', lat: 46.8423, lon: 11.6463, z: 1810, kind: 'hamlet' },
    { name: 'Mitterwiese', lat: 46.8564, lon: 11.6761, z: 2174, kind: 'hamlet' },
    { name: 'Monte Cuzzo', lat: 46.8592, lon: 11.687, z: 2497, kind: 'peak' },
  ],
};

export const MF = null;
export const cams = () => [];
