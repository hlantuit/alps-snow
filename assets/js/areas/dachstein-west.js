// Dachstein West (Salzburg, Austria): written by .work/at/austria20.mjs (2026-12-10) from a hand-written spec
// (rough box, sectors, villages, operator, neighbours) and open lookups: box and lift tops from OpenStreetMap, village
// positions from OSM place nodes, elevations BEV ALS DTM, GeoSphere Austria stations (recent temperature and snow depth
// checked), EAWS micro-region of the avalanche bulletin at the village.
export const DOMAIN = { id: 'dachstein-west', name: 'Dachstein West', country: 'AT', region: { fr: 'Salzbourg, Autriche', en: 'Salzburg, Austria' },
  at: { fr: 'à Dachstein West', en: 'at Dachstein West' }, of: { fr: 'de Dachstein West', en: 'of Dachstein West' }, mapLabel: 'Relief de Dachstein West',
  credits: { fr: 'Stations <a href="https://data.hub.geosphere.at/" target="_blank" rel="noopener">GeoSphere Austria</a>, données ouvertes',
    en: '<a href="https://data.hub.geosphere.at/" target="_blank" rel="noopener">GeoSphere Austria</a> stations, open data' },
  // box of the OpenStreetMap runs and lifts (0.5-99.5 % of their vertices, +800 m)
  bbox: { s: 47.52, w: 13.36, n: 47.598, e: 13.544 },
  snowAoi: [13.36, 47.52, 13.544, 47.598],
  // no resort report: Austria has no open resort snow-report feed
  runs: {
    KEEP: {},
    // neighbouring ski areas whose OSM outline lies inside the box
    OTHER_AREAS: /krippenstein|feuerkogel|postalm/i,
    EXCLUDE_NAMES: /(?!)/, // keep unnamed OSM runs: shown as links
    SECTOR_OF: {},
    RESORTS: [
      { id: 'gosau', name: 'Gosau', ref: [13.5, 47.57], village: [13.5362, 47.5851] },
      { id: 'russbach', name: 'Russbach', ref: [13.45, 47.59], village: [13.45, 47.59] },
      { id: 'annaberg', name: 'Annaberg', ref: [13.42, 47.55], village: [13.4333, 47.5167] },
    ],
    OFFICIAL: null, // no Lumiplan map in Austria: OpenStreetMap alone
    MELT_POINT: [13.452, 47.559],
  },
  runsApp: {
    unit: 'sector', center: [13.452, 47.559], zoom: 11.7,
    official: { open: 'https://www.dachstein.at/en/winter/panorama-map-open-lift-facilities', url: 'https://www.dachstein.at/', host: 'dachstein.at', of: { fr: 'de Dachstein West', en: 'Dachstein West' } },
    short: {gosau:'Gosau',russbach:'Russbach',annaberg:'Annaberg'},
    kicker: { fr: 'Dachstein West en chiffres', en: 'Dachstein West in numbers' },
    lead: { fr: 'Longueur, dénivelé, pente, soleil, neige : chaque piste de Dachstein West, calculée à partir du relief laser ALS du BEV et de la carte OpenStreetMap. Touchez une piste sur la carte pour ouvrir sa fiche.',
      en: 'Length, drop, slope, sun, snow: every run of Dachstein West, computed from the BEV’s ALS laser terrain and the OpenStreetMap map. Tap a run on the map to open its card.' },
    unitsNote: { fr: 'Gosau, Russbach et Annaberg', en: 'Gosau, Russbach and Annaberg' },
    weather: { fr: 'Neige & météo à Dachstein West', en: 'Snow & weather at Dachstein West' },
    calib: { fr: 'calée sur Les Sybelles (même méthode)', en: 'calibrated on Les Sybelles (same method)' },
  },
};

const st = (src, id, name, elev, lat, lon, kind, at, of, short) => ({ src, id, name, short: short || name, elev, lat, lon, kind, at, of });
// nivo: GeoSphere Abtenau (709 m, 8.2 km from the box centre); auto: GeoSphere Abtenau (709 m, 8.7 km from the village)
const NIVO = st('geosphere', '165', 'Abtenau', 709, 47.5667, 13.3433, 'nivo', { fr: 'à Abtenau', en: 'at Abtenau' }, { fr: 'd’Abtenau', en: 'of Abtenau' });
const AUTO = st('geosphere', '165', 'Abtenau', 709, 47.5667, 13.3433, 'auto', { fr: 'à Abtenau', en: 'at Abtenau' }, { fr: 'd’Abtenau', en: 'of Abtenau' });

export const RESORTS = {
  'dachstein-west': {
    id: 'dachstein-west', name: 'Dachstein West', app: 'Dachstein West Météo',
    at: { fr: 'à Dachstein West', en: 'at Dachstein West' }, of: { fr: 'de Dachstein West', en: 'of Dachstein West' },
    region: { fr: 'Salzbourg, Autriche', en: 'Salzburg, Austria' },
    nivo: NIVO, auto: AUTO, stations: [AUTO],
    lat: 47.5167, lon: 13.4333, elev: 796,
    base: { z: 796, name: 'Annaberg im Lammertal' },
    top: { z: 1616, at: [47.5322, 13.4765], name: 'Törleck' },
    low: { z: 796, name: 'Annaberg im Lammertal' },
    levels: [
      { z: 796, fr: 'Annaberg im Lammertal', en: 'Annaberg im Lammertal' },
      { z: 1426, fr: 'Höhbühel', en: 'Höhbühel' },
      { z: 1616, fr: 'Törleck', en: 'Törleck' },
    ],
    map: { center: [13.452, 47.559], zoom: 11.6 },
    resortPage: { fr: 'https://www.dachstein.at/', en: 'https://www.dachstein.at/' },
    // EAWS avalanche bulletin (Lawinenwarndienst Salzburg), micro-region AT-05-16 "Tennengebirge, Gosaukamm" at the village
    ava: { fr: 'région Tennengebirge, Gosaukamm', en: 'Tennengebirge, Gosaukamm region', region: 'AT-05-16', provider: 'eaws', service: 'Lawinenwarndienst Salzburg', url: 'https://lawine.salzburg.at/' },
    avaMassif: null,
    dataDir: '',
  },
};

export const COMMON = {
  nivo: NIVO, auto: AUTO,
  stations: [AUTO],
  // snow-depth stations for the snowpack calibration
  snowStations: [
    { src: 'geosphere', id: '165', name: 'Abtenau', elev: 709, lat: 47.5667, lon: 13.3433 },
    { src: 'geosphere', id: '9501', name: 'Abtenau', elev: 709, lat: 47.5667, lon: 13.3433 },
    { src: 'geosphere', id: '73', name: 'Radstadt-Tandalier', elev: 835, lat: 47.38, lon: 13.4408 },
    { src: 'geosphere', id: '12616', name: 'Radstadt-Tandalier', elev: 835, lat: 47.38, lon: 13.4408 },
    { src: 'geosphere', id: '12721', name: 'Dachstein-Schladminger Gletscher', elev: 2520, lat: 47.4744, lon: 13.6325 },
  ],
  bounds: [[13.24, 47.44], [13.664, 47.678]],
  places: [
    { name: 'Annaberg im Lammertal', lat: 47.5167, lon: 13.4333, z: 796, kind: 'village' },
    { name: 'Gosau', lat: 47.5851, lon: 13.5362, z: 738, kind: 'village' },
    { name: 'Russbach am Pass Gschütt', lat: 47.59, lon: 13.45, z: 1075, kind: 'village' },
    { name: 'Höhbühel', lat: 47.5504, lon: 13.4839, z: 1426, kind: 'hamlet' },
    { name: 'Törleck', lat: 47.5322, lon: 13.4765, z: 1616, kind: 'peak' },
  ],
};

export const MF = null;
export const cams = () => [];
