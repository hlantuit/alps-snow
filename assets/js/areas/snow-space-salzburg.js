// Snow Space Salzburg (Salzburg, Austria): written by .work/at/austria20.mjs (2026-12-09) from a hand-written spec
// (rough box, sectors, villages, operator, neighbours) and open lookups: box and lift tops from OpenStreetMap, village
// positions from OSM place nodes, elevations BEV ALS DTM, GeoSphere Austria stations (recent temperature and snow depth
// checked), EAWS micro-region of the avalanche bulletin at the village.
export const DOMAIN = { id: 'snow-space-salzburg', name: 'Snow Space Salzburg', country: 'AT', region: { fr: 'Salzbourg, Autriche', en: 'Salzburg, Austria' },
  at: { fr: 'à Snow Space Salzburg', en: 'at Snow Space Salzburg' }, of: { fr: 'de Snow Space Salzburg', en: 'of Snow Space Salzburg' }, mapLabel: 'Relief de Snow Space Salzburg',
  credits: { fr: 'Stations <a href="https://data.hub.geosphere.at/" target="_blank" rel="noopener">GeoSphere Austria</a>, données ouvertes',
    en: '<a href="https://data.hub.geosphere.at/" target="_blank" rel="noopener">GeoSphere Austria</a> stations, open data' },
  // box of the OpenStreetMap runs and lifts (0.5-99.5 % of their vertices, +800 m), widened to every built run (+0.005°)
  bbox: { s: 47.288, w: 13.187, n: 47.367, e: 13.422 },
  snowAoi: [13.187, 47.288, 13.422, 47.367],
  // no resort report: Austria has no open resort snow-report feed
  runs: {
    KEEP: {},
    // neighbouring ski areas whose OSM outline lies inside the box
    OTHER_AREAS: /zauchensee|flachauwinkl|kleinarl|absolut|shuttleberg/i,
    EXCLUDE_NAMES: /(?!)/, // keep unnamed OSM runs: shown as links
    SECTOR_OF: {},
    RESORTS: [
      { id: 'flachau', name: 'Flachau', ref: [13.38, 47.33], village: [13.3923, 47.3439] },
      { id: 'wagrain', name: 'Wagrain', ref: [13.3, 47.32], village: [13.3032, 47.3336] },
      { id: 'alpendorf', name: 'St. Johann – Alpendorf', ref: [13.22, 47.32], village: [13.22, 47.32] },
    ],
    OFFICIAL: null, // no Lumiplan map in Austria: OpenStreetMap alone
    MELT_POINT: [13.299, 47.329],
  },
  runsApp: {
    unit: 'sector', center: [13.299, 47.329], zoom: 11.5,
    official: { open: 'https://www.snow-space.com/openlifts', url: 'https://www.snow-space.com/', host: 'snow-space.com', of: { fr: 'de Snow Space Salzburg', en: 'Snow Space Salzburg' } },
    short: {flachau:'Flachau',wagrain:'Wagrain',alpendorf:'St. Johann'},
    kicker: { fr: 'Snow Space Salzburg en chiffres', en: 'Snow Space Salzburg in numbers' },
    lead: { fr: 'Longueur, dénivelé, pente, soleil, neige : chaque piste de Snow Space Salzburg, calculée à partir du relief laser ALS du BEV et de la carte OpenStreetMap. Touchez une piste sur la carte pour ouvrir sa fiche.',
      en: 'Length, drop, slope, sun, snow: every run of Snow Space Salzburg, computed from the BEV’s ALS laser terrain and the OpenStreetMap map. Tap a run on the map to open its card.' },
    unitsNote: { fr: 'Flachau, Wagrain et St. Johann – Alpendorf', en: 'Flachau, Wagrain and St. Johann – Alpendorf' },
    weather: { fr: 'Neige & météo à Snow Space Salzburg', en: 'Snow & weather at Snow Space Salzburg' },
    calib: { fr: 'calée sur Les Sybelles (même méthode)', en: 'calibrated on Les Sybelles (same method)' },
  },
};

const st = (src, id, name, elev, lat, lon, kind, at, of, short) => ({ src, id, name, short: short || name, elev, lat, lon, kind, at, of });
// nivo: GeoSphere Radstadt-Tandalier (835 m, 12.2 km from the box centre); auto: GeoSphere Radstadt-Tandalier (835 m, 11.6 km from the village)
const NIVO = st('geosphere', '73', 'Radstadt-Tandalier', 835, 47.38, 13.4408, 'nivo', { fr: 'à Radstadt-Tandalier', en: 'at Radstadt-Tandalier' }, { fr: 'de Radstadt-Tandalier', en: 'of Radstadt-Tandalier' });
const AUTO = st('geosphere', '73', 'Radstadt-Tandalier', 835, 47.38, 13.4408, 'auto', { fr: 'à Radstadt-Tandalier', en: 'at Radstadt-Tandalier' }, { fr: 'de Radstadt-Tandalier', en: 'of Radstadt-Tandalier' });

export const RESORTS = {
  'snow-space-salzburg': {
    id: 'snow-space-salzburg', name: 'Snow Space Salzburg', app: 'Snow Space Salzburg Météo',
    at: { fr: 'à Snow Space Salzburg', en: 'at Snow Space Salzburg' }, of: { fr: 'de Snow Space Salzburg', en: 'of Snow Space Salzburg' },
    region: { fr: 'Salzbourg, Autriche', en: 'Salzburg, Austria' },
    nivo: NIVO, auto: AUTO, stations: [AUTO],
    lat: 47.3336, lon: 13.3032, elev: 896,
    base: { z: 896, name: 'Wagrain' },
    top: { z: 1977, at: [47.3156, 13.3476], name: 'Grießenkareck' },
    low: { z: 896, name: 'Wagrain' },
    levels: [
      { z: 896, fr: 'Wagrain', en: 'Wagrain' },
      { z: 1297, fr: 'Zederbergkopf', en: 'Zederbergkopf' },
      { z: 1711, fr: 'Hachau', en: 'Hachau' },
      { z: 1977, fr: 'Grießenkareck', en: 'Grießenkareck' },
    ],
    map: { center: [13.299, 47.329], zoom: 11.4 },
    resortPage: { fr: 'https://www.snow-space.com/', en: 'https://www.snow-space.com/' },
    // EAWS avalanche bulletin (Lawinenwarndienst Salzburg), micro-region AT-05-08 "Niedere Tauern Nord" at the village
    ava: { fr: 'région Niedere Tauern Nord', en: 'Niedere Tauern Nord region', region: 'AT-05-08', provider: 'eaws', service: 'Lawinenwarndienst Salzburg', url: 'https://lawine.salzburg.at/' },
    avaMassif: null,
    dataDir: '',
  },
};

export const COMMON = {
  nivo: NIVO, auto: AUTO,
  stations: [AUTO],
  // snow-depth stations for the snowpack calibration
  snowStations: [
    { src: 'geosphere', id: '73', name: 'Radstadt-Tandalier', elev: 835, lat: 47.38, lon: 13.4408 },
    { src: 'geosphere', id: '12616', name: 'Radstadt-Tandalier', elev: 835, lat: 47.38, lon: 13.4408 },
    { src: 'geosphere', id: '14', name: 'Bischofshofen', elev: 550, lat: 47.4067, lon: 13.2211 },
    { src: 'geosphere', id: '12504', name: 'Bischofshofen', elev: 550, lat: 47.4067, lon: 13.2211 },
  ],
  bounds: [[13.067, 47.208], [13.542, 47.447]],
  places: [
    { name: 'Wagrain', lat: 47.3336, lon: 13.3032, z: 896, kind: 'village' },
    { name: 'Flachau', lat: 47.3439, lon: 13.3923, z: 905, kind: 'village' },
    { name: 'St. Johann im Pongau', lat: 47.32, lon: 13.22, z: 1288, kind: 'village' },
    { name: 'Zederbergkopf', lat: 47.3195, lon: 13.2189, z: 1297, kind: 'hamlet' },
    { name: 'Hachau', lat: 47.3084, lon: 13.2728, z: 1711, kind: 'hamlet' },
    { name: 'Grießenkareck', lat: 47.3156, lon: 13.3476, z: 1977, kind: 'peak' },
  ],
};

export const MF = null;
export const cams = () => [];
