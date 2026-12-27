// Brandnertal (Vorarlberg, Austria): written by .work/at/austria20.mjs (2026-12-10) from a hand-written spec
// (rough box, sectors, villages, operator, neighbours) and open lookups: box and lift tops from OpenStreetMap, village
// positions from OSM place nodes, elevations BEV ALS DTM, GeoSphere Austria stations (recent temperature and snow depth
// checked), EAWS micro-region of the avalanche bulletin at the village.
export const DOMAIN = { id: 'brandnertal', name: 'Brandnertal', country: 'AT', region: { fr: 'Vorarlberg, Autriche', en: 'Vorarlberg, Austria' },
  at: { fr: 'à Brandnertal', en: 'at Brandnertal' }, of: { fr: 'de Brandnertal', en: 'of Brandnertal' }, mapLabel: 'Relief de Brandnertal',
  credits: { fr: 'Stations <a href="https://data.hub.geosphere.at/" target="_blank" rel="noopener">GeoSphere Austria</a>, données ouvertes',
    en: '<a href="https://data.hub.geosphere.at/" target="_blank" rel="noopener">GeoSphere Austria</a> stations, open data' },
  // box of the OpenStreetMap runs and lifts (0.5-99.5 % of their vertices, +800 m)
  bbox: { s: 47.087, w: 9.686, n: 47.156, e: 9.783 },
  snowAoi: [9.686, 47.087, 9.783, 47.156],
  // no resort report: Austria has no open resort snow-report feed
  runs: {
    KEEP: {},
    // neighbouring ski areas whose OSM outline lies inside the box
    OTHER_AREAS: /golm|sonnenkopf|muttersberg|sonnenberg/i,
    EXCLUDE_NAMES: /(?!)/, // keep unnamed OSM runs
    UNNAMED_AS_RUNS: true, // OSM names less than half of the km here: the unnamed coloured ways are runs
    SECTOR_OF: {},
    RESORTS: [
      { id: 'brand', name: 'Brand', ref: [9.74, 47.1], village: [9.7379, 47.1042] },
      { id: 'buerserberg', name: 'Bürserberg', ref: [9.77, 47.14], village: [9.7751, 47.1431] },
    ],
    OFFICIAL: null, // no Lumiplan map in Austria: OpenStreetMap alone
    MELT_POINT: [9.735, 47.122],
  },
  runsApp: {
    unit: 'sector', center: [9.735, 47.122], zoom: 12.6,
    official: { open: 'https://www.vorarlberg-alpenregion.at/brandnertal/en/services/winter-report', url: 'https://www.brandnertal.at/', host: 'brandnertal.at', of: { fr: 'de Brandnertal', en: 'Brandnertal' } },
    short: {brand:'Brand',buerserberg:'Bürserberg'},
    kicker: { fr: 'Brandnertal en chiffres', en: 'Brandnertal in numbers' },
    lead: { fr: 'Longueur, dénivelé, pente, soleil, neige : chaque piste de Brandnertal, calculée à partir du relief laser ALS du BEV et de la carte OpenStreetMap. Touchez une piste sur la carte pour ouvrir sa fiche.',
      en: 'Length, drop, slope, sun, snow: every run of Brandnertal, computed from the BEV’s ALS laser terrain and the OpenStreetMap map. Tap a run on the map to open its card.' },
    unitsNote: { fr: 'Brand et Bürserberg', en: 'Brand and Bürserberg' },
    weather: { fr: 'Neige & météo à Brandnertal', en: 'Snow & weather at Brandnertal' },
    calib: { fr: 'calée sur Les Sybelles (même méthode)', en: 'calibrated on Les Sybelles (same method)' },
  },
};

const st = (src, id, name, elev, lat, lon, kind, at, of, short) => ({ src, id, name, short: short || name, elev, lat, lon, kind, at, of });
// nivo: GeoSphere Brand (1029 m, 2.1 km from the box centre); auto: GeoSphere Brand (1029 m, 0.1 km from the village)
const NIVO = st('geosphere', '14115', 'Brand', 1029, 47.1031, 9.7383, 'nivo', { fr: 'à Brand', en: 'at Brand' }, { fr: 'de Brand', en: 'of Brand' });
const AUTO = st('geosphere', '14115', 'Brand', 1029, 47.1031, 9.7383, 'auto', { fr: 'à Brand', en: 'at Brand' }, { fr: 'de Brand', en: 'of Brand' });

export const RESORTS = {
  'brandnertal': {
    id: 'brandnertal', name: 'Brandnertal', app: 'Brandnertal Météo',
    at: { fr: 'à Brandnertal', en: 'at Brandnertal' }, of: { fr: 'de Brandnertal', en: 'of Brandnertal' },
    region: { fr: 'Vorarlberg, Autriche', en: 'Vorarlberg, Austria' },
    nivo: NIVO, auto: AUTO, stations: [AUTO],
    lat: 47.1042, lon: 9.7379, elev: 1036,
    base: { z: 1036, name: 'Brand' },
    top: { z: 1786, at: [47.1356, 9.7431], name: 'Loischkopf' },
    low: { z: 1036, name: 'Brand' },
    levels: [
      { z: 1036, fr: 'Brand', en: 'Brand' },
      { z: 1786, fr: 'Loischkopf', en: 'Loischkopf' },
    ],
    map: { center: [9.735, 47.122], zoom: 12.5 },
    resortPage: { fr: 'https://www.brandnertal.at/', en: 'https://www.brandnertal.at/' },
    // EAWS avalanche bulletin (Lawinenwarndienst Vorarlberg), micro-region AT-08-05-02 "Rätikon West" at the village
    ava: { fr: 'région Rätikon West', en: 'Rätikon West region', region: 'AT-08-05-02', provider: 'eaws', service: 'Lawinenwarndienst Vorarlberg', url: 'https://www.vorarlberg.at/lawine' },
    avaMassif: null,
    dataDir: '',
  },
};

export const COMMON = {
  nivo: NIVO, auto: AUTO,
  stations: [AUTO],
  // snow-depth stations for the snowpack calibration
  snowStations: [
    { src: 'geosphere', id: '14115', name: 'Brand', elev: 1029, lat: 47.1031, lon: 9.7383 },
    { src: 'geosphere', id: '11116', name: 'Laterns-Gapfohl', elev: 1559, lat: 47.275, lon: 9.7599 },
  ],
  bounds: [[9.566, 47.007], [9.903, 47.236]],
  places: [
    { name: 'Brand', lat: 47.1042, lon: 9.7379, z: 1036, kind: 'village' },
    { name: 'Bürserberg', lat: 47.1431, lon: 9.7751, z: 903, kind: 'village' },
    { name: 'Loischkopf', lat: 47.1356, lon: 9.7431, z: 1786, kind: 'peak' },
  ],
};

export const MF = null;
export const cams = () => [];
