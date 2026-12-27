// Ski Gastein – Schlossalm, Stubnerkogel, Graukogel (Salzburg, Austria): written by .work/at/austria20.mjs (2026-12-09) from a hand-written spec
// (rough box, sectors, villages, operator, neighbours) and open lookups: box and lift tops from OpenStreetMap, village
// positions from OSM place nodes, elevations BEV ALS DTM, GeoSphere Austria stations (recent temperature and snow depth
// checked), EAWS micro-region of the avalanche bulletin at the village.
export const DOMAIN = { id: 'gastein', name: 'Ski Gastein – Schlossalm, Stubnerkogel, Graukogel', country: 'AT', region: { fr: 'Salzbourg, Autriche', en: 'Salzburg, Austria' },
  at: { fr: 'à Ski Gastein – Schlossalm, Stubnerkogel, Graukogel', en: 'at Ski Gastein – Schlossalm, Stubnerkogel, Graukogel' }, of: { fr: 'de Ski Gastein – Schlossalm, Stubnerkogel, Graukogel', en: 'of Ski Gastein – Schlossalm, Stubnerkogel, Graukogel' }, mapLabel: 'Relief de Ski Gastein – Schlossalm, Stubnerkogel, Graukogel',
  credits: { fr: 'Stations <a href="https://data.hub.geosphere.at/" target="_blank" rel="noopener">GeoSphere Austria</a>, données ouvertes',
    en: '<a href="https://data.hub.geosphere.at/" target="_blank" rel="noopener">GeoSphere Austria</a> stations, open data' },
  // box of the OpenStreetMap runs and lifts (0.5-99.5 % of their vertices, +800 m)
  bbox: { s: 47.098, w: 13.036, n: 47.178, e: 13.17 },
  snowAoi: [13.036, 47.098, 13.17, 47.178],
  // no resort report: Austria has no open resort snow-report feed
  runs: {
    KEEP: {},
    // neighbouring ski areas whose OSM outline lies inside the box
    OTHER_AREAS: /sportgastein|dorfgastein|großarl/i,
    EXCLUDE_NAMES: /(?!)/, // keep unnamed OSM runs: shown as links
    SECTOR_OF: {},
    RESORTS: [
      { id: 'stubnerkogel', name: 'Stubnerkogel – Angertal', ref: [13.1, 47.1], village: [13.1352, 47.1145] },
      { id: 'schlossalm', name: 'Schlossalm', ref: [13.07, 47.15], village: [13.1061, 47.1703] },
      { id: 'graukogel', name: 'Graukogel', ref: [13.15, 47.1], village: [13.1352, 47.1145] },
    ],
    OFFICIAL: null, // no Lumiplan map in Austria: OpenStreetMap alone
    MELT_POINT: [13.103, 47.138],
  },
  runsApp: {
    unit: 'sector', center: [13.103, 47.138], zoom: 12.2,
    official: { open: 'https://www.skigastein.com/lifte-pisten-winter/', url: 'https://www.skigastein.com/', host: 'skigastein.com', of: { fr: 'de Ski Gastein – Schlossalm, Stubnerkogel, Graukogel', en: 'Ski Gastein – Schlossalm, Stubnerkogel, Graukogel' } },
    short: {stubnerkogel:'Stubnerkogel',schlossalm:'Schlossalm',graukogel:'Graukogel'},
    kicker: { fr: 'Ski Gastein – Schlossalm, Stubnerkogel, Graukogel en chiffres', en: 'Ski Gastein – Schlossalm, Stubnerkogel, Graukogel in numbers' },
    lead: { fr: 'Longueur, dénivelé, pente, soleil, neige : chaque piste de Ski Gastein – Schlossalm, Stubnerkogel, Graukogel, calculée à partir du relief laser ALS du BEV et de la carte OpenStreetMap. Touchez une piste sur la carte pour ouvrir sa fiche.',
      en: 'Length, drop, slope, sun, snow: every run of Ski Gastein – Schlossalm, Stubnerkogel, Graukogel, computed from the BEV’s ALS laser terrain and the OpenStreetMap map. Tap a run on the map to open its card.' },
    unitsNote: { fr: 'Stubnerkogel – Angertal, Schlossalm et Graukogel', en: 'Stubnerkogel – Angertal, Schlossalm and Graukogel' },
    weather: { fr: 'Neige & météo à Ski Gastein – Schlossalm, Stubnerkogel, Graukogel', en: 'Snow & weather at Ski Gastein – Schlossalm, Stubnerkogel, Graukogel' },
    calib: { fr: 'calée sur Les Sybelles (même méthode)', en: 'calibrated on Les Sybelles (same method)' },
  },
};

const st = (src, id, name, elev, lat, lon, kind, at, of, short) => ({ src, id, name, short: short || name, elev, lat, lon, kind, at, of });
// nivo: GeoSphere Kölnbreinsperre (1916 m, 19.4 km from the box centre); auto: GeoSphere Bad Gastein (1092 m, 0.5 km from the village)
const NIVO = st('geosphere', '15640', 'Kölnbreinsperre', 1916, 47.0831, 13.3461, 'nivo', { fr: 'à Kölnbreinsperre', en: 'at Kölnbreinsperre' }, { fr: 'de Kölnbreinsperre', en: 'of Kölnbreinsperre' });
const AUTO = st('geosphere', '7', 'Bad Gastein', 1092, 47.1106, 13.1334, 'auto', { fr: 'à Bad Gastein', en: 'at Bad Gastein' }, { fr: 'de Bad Gastein', en: 'of Bad Gastein' });

export const RESORTS = {
  'gastein': {
    id: 'gastein', name: 'Ski Gastein – Schlossalm, Stubnerkogel, Graukogel', app: 'Ski Gastein – Schlossalm, Stubnerkogel, Graukogel Météo',
    at: { fr: 'à Ski Gastein – Schlossalm, Stubnerkogel, Graukogel', en: 'at Ski Gastein – Schlossalm, Stubnerkogel, Graukogel' }, of: { fr: 'de Ski Gastein – Schlossalm, Stubnerkogel, Graukogel', en: 'of Ski Gastein – Schlossalm, Stubnerkogel, Graukogel' },
    region: { fr: 'Salzbourg, Autriche', en: 'Salzburg, Austria' },
    nivo: NIVO, auto: AUTO, stations: [NIVO, AUTO],
    lat: 47.1145, lon: 13.1352, elev: 1011,
    base: { z: 1011, name: 'Bad Gastein' },
    top: { z: 2294, at: [47.1536, 13.0451], name: 'Hohe Scharte' },
    low: { z: 1011, name: 'Bad Gastein' },
    levels: [
      { z: 1011, fr: 'Bad Gastein', en: 'Bad Gastein' },
      { z: 1475, fr: 'Graukogel', en: 'Graukogel' },
      { z: 2080, fr: 'Schlosshochalm', en: 'Schlosshochalm' },
      { z: 2294, fr: 'Hohe Scharte', en: 'Hohe Scharte' },
    ],
    map: { center: [13.103, 47.138], zoom: 12.1 },
    resortPage: { fr: 'https://www.skigastein.com/', en: 'https://www.skigastein.com/' },
    // EAWS avalanche bulletin (Lawinenwarndienst Salzburg), micro-region AT-05-05 "Goldberggruppe Mitte" at the village
    ava: { fr: 'région Goldberggruppe Mitte', en: 'Goldberggruppe Mitte region', region: 'AT-05-05', provider: 'eaws', service: 'Lawinenwarndienst Salzburg', url: 'https://lawine.salzburg.at/' },
    avaMassif: null,
    dataDir: '',
  },
};

export const COMMON = {
  nivo: NIVO, auto: AUTO,
  stations: [NIVO, AUTO],
  // snow-depth stations for the snowpack calibration
  snowStations: [
    { src: 'geosphere', id: '15640', name: 'Kölnbreinsperre', elev: 1916, lat: 47.0831, lon: 13.3461 },
    { src: 'geosphere', id: '149', name: 'Mallnitz', elev: 1197, lat: 46.9919, lon: 13.1667 },
    { src: 'geosphere', id: '18111', name: 'Mallnitz', elev: 1197, lat: 46.9919, lon: 13.1667 },
    { src: 'geosphere', id: '213', name: 'Sonnblick', elev: 3109, lat: 47.0542, lon: 12.9575 },
  ],
  bounds: [[12.916, 47.018], [13.29, 47.258]],
  places: [
    { name: 'Bad Gastein', lat: 47.1145, lon: 13.1352, z: 1011, kind: 'village' },
    { name: 'Bad Hofgastein', lat: 47.1703, lon: 13.1061, z: 852, kind: 'village' },
    { name: 'Graukogel', lat: 47.1109, lon: 13.1504, z: 1475, kind: 'hamlet' },
    { name: 'Schlosshochalm', lat: 47.145, lon: 13.0556, z: 2080, kind: 'hamlet' },
    { name: 'Hohe Scharte', lat: 47.1536, lon: 13.0451, z: 2294, kind: 'peak' },
  ],
};

export const MF = null;
export const cams = () => [];
