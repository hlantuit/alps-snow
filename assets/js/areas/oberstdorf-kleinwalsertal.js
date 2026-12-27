// Oberstdorf – Kleinwalsertal (Vorarlberg, Austria, and Oberstdorf, Bavaria: one pass; country AT, the Austrian data layer): written by .work/at/austria20.mjs (2026-12-12) from a hand-written spec
// (rough box, sectors, villages, operator, neighbours) and open lookups: box and lift tops from OpenStreetMap, village
// positions from OSM place nodes, elevations BEV ALS DTM, GeoSphere Austria stations (recent temperature and snow depth
// checked), EAWS micro-region of the avalanche bulletin at the village.
export const DOMAIN = { id: 'oberstdorf-kleinwalsertal', name: 'Oberstdorf – Kleinwalsertal', country: 'AT', region: { fr: 'Vorarlberg (Autriche) et Bavière (Allemagne)', en: 'Vorarlberg (Austria) and Bavaria (Germany)' },
  at: { fr: 'à Oberstdorf – Kleinwalsertal', en: 'at Oberstdorf – Kleinwalsertal' }, of: { fr: 'd’Oberstdorf – Kleinwalsertal', en: 'of Oberstdorf – Kleinwalsertal' }, mapLabel: 'Relief d’Oberstdorf – Kleinwalsertal',
  credits: { fr: 'Stations <a href="https://data.hub.geosphere.at/" target="_blank" rel="noopener">GeoSphere Austria</a>, données ouvertes',
    en: '<a href="https://data.hub.geosphere.at/" target="_blank" rel="noopener">GeoSphere Austria</a> stations, open data' },
  // box of the OpenStreetMap runs and lifts (0.5-99.5 % of their vertices, +800 m)
  bbox: { s: 47.31, w: 10.098, n: 47.429, e: 10.356 },
  snowAoi: [10.098, 47.31, 10.356, 47.429],
  // no resort report: Austria has no open resort snow-report feed
  runs: {
    KEEP: {},
    // neighbouring ski areas whose OSM outline lies inside the box
    OTHER_AREAS: /balderschwang|riedberg|grasgehren|ofterschwang|bolsterlang|hörnerbahn|ofterschwanger|warth|schröcken|damüls|oberjoch|hindelang/i,
    EXCLUDE_NAMES: /(?!)/, // keep unnamed OSM runs: shown as links
    SECTOR_OF: {},
    RESORTS: [
      { id: 'kanzelwand-fellhorn', name: 'Kanzelwand – Fellhorn', ref: [10.21, 47.35], village: [10.1883, 47.3594] },
      { id: 'ifen', name: 'Ifen', ref: [10.12, 47.35], village: [10.1677, 47.3427] },
      { id: 'walmendingerhorn', name: 'Walmendingerhorn – Heuberg', ref: [10.14, 47.33], village: [10.1545, 47.3241] },
      { id: 'soellereck', name: 'Söllereck', ref: [10.25, 47.38], village: [10.2774, 47.4104] },
      { id: 'nebelhorn', name: 'Nebelhorn', ref: [10.32, 47.41], village: [10.2774, 47.4104] },
    ],
    OFFICIAL: null, // no Lumiplan map in Austria: OpenStreetMap alone
    MELT_POINT: [10.227, 47.37],
  },
  runsApp: {
    unit: 'sector', center: [10.227, 47.37], zoom: 11.3,
    official: { open: 'https://www.ok-bergbahnen.com/info-service/anlagen-pistenstatus/', url: 'https://www.ok-bergbahnen.com/', host: 'ok-bergbahnen.com', of: { fr: 'd’Oberstdorf – Kleinwalsertal', en: 'Oberstdorf – Kleinwalsertal' } },
    short: {'kanzelwand-fellhorn':'Kanzelwand',ifen:'Ifen',walmendingerhorn:'Walmendingerhorn',soellereck:'Söllereck',nebelhorn:'Nebelhorn'},
    kicker: { fr: 'Oberstdorf – Kleinwalsertal en chiffres', en: 'Oberstdorf – Kleinwalsertal in numbers' },
    lead: { fr: 'Longueur, dénivelé, pente, soleil, neige : chaque piste d’Oberstdorf – Kleinwalsertal, calculée à partir du relief laser ALS du BEV et de la carte OpenStreetMap. Touchez une piste sur la carte pour ouvrir sa fiche.',
      en: 'Length, drop, slope, sun, snow: every run of Oberstdorf – Kleinwalsertal, computed from the BEV’s ALS laser terrain and the OpenStreetMap map. Tap a run on the map to open its card.' },
    unitsNote: { fr: 'Kanzelwand – Fellhorn, Ifen, Walmendingerhorn – Heuberg, Söllereck et Nebelhorn', en: 'Kanzelwand – Fellhorn, Ifen, Walmendingerhorn – Heuberg, Söllereck and Nebelhorn' },
    weather: { fr: 'Neige & météo à Oberstdorf – Kleinwalsertal', en: 'Snow & weather at Oberstdorf – Kleinwalsertal' },
    calib: { fr: 'calée sur Les Sybelles (même méthode)', en: 'calibrated on Les Sybelles (same method)' },
  },
};

const st = (src, id, name, elev, lat, lon, kind, at, of, short) => ({ src, id, name, short: short || name, elev, lat, lon, kind, at, of });
// nivo: GeoSphere Warth (1478 m, 13 km from the box centre); auto: GeoSphere Mittelberg (1204 m, 4.8 km from the village)
const NIVO = st('geosphere', '11305', 'Warth', 1478, 47.2558, 10.1861, 'nivo', { fr: 'à Warth', en: 'at Warth' }, { fr: 'de Warth', en: 'of Warth' });
const AUTO = st('geosphere', '174', 'Mittelberg', 1204, 47.3233, 10.1525, 'auto', { fr: 'à Mittelberg', en: 'at Mittelberg' }, { fr: 'de Mittelberg', en: 'of Mittelberg' });

export const RESORTS = {
  'oberstdorf-kleinwalsertal': {
    id: 'oberstdorf-kleinwalsertal', name: 'Oberstdorf – Kleinwalsertal', app: 'Oberstdorf – Kleinwalsertal Météo',
    at: { fr: 'à Oberstdorf – Kleinwalsertal', en: 'at Oberstdorf – Kleinwalsertal' }, of: { fr: 'd’Oberstdorf – Kleinwalsertal', en: 'of Oberstdorf – Kleinwalsertal' },
    region: { fr: 'Vorarlberg (Autriche) et Bavière (Allemagne)', en: 'Vorarlberg (Austria) and Bavaria (Germany)' },
    nivo: NIVO, auto: AUTO, stations: [NIVO, AUTO],
    lat: 47.3594, lon: 10.1883, elev: 1085,
    base: { z: 1085, name: 'Riezlern' },
    top: { z: 2171, at: [47.4218, 10.3426], name: 'Nebelhorn' },
    low: { z: 1085, name: 'Riezlern' },
    levels: [
      { z: 1085, fr: 'Riezlern', en: 'Riezlern' },
      { z: 1313, fr: 'Seealpe', en: 'Seealpe' },
      { z: 1918, fr: 'Höfatsblick', en: 'Höfatsblick' },
      { z: 2171, fr: 'Nebelhorn', en: 'Nebelhorn' },
    ],
    map: { center: [10.227, 47.37], zoom: 11.2 },
    resortPage: { fr: 'https://www.ok-bergbahnen.com/', en: 'https://www.ok-bergbahnen.com/' },
    // EAWS avalanche bulletin (Lawinenwarndienst Vorarlberg), micro-region AT-08-02 "Allgäuer Alpen West" at the village
    ava: { fr: 'région Allgäuer Alpen West', en: 'Allgäuer Alpen West region', region: 'AT-08-02', provider: 'eaws', service: 'Lawinenwarndienst Vorarlberg', url: 'https://www.vorarlberg.at/lawine' },
    avaMassif: null,
    dataDir: '',
  },
};

export const COMMON = {
  nivo: NIVO, auto: AUTO,
  stations: [NIVO, AUTO],
  // snow-depth stations for the snowpack calibration
  snowStations: [
    { src: 'geosphere', id: '11305', name: 'Warth', elev: 1478, lat: 47.2558, lon: 10.1861 },
    { src: 'geosphere', id: '174', name: 'Mittelberg', elev: 1204, lat: 47.3233, lon: 10.1525 },
    { src: 'geosphere', id: '11311', name: 'Mittelberg', elev: 1204, lat: 47.3233, lon: 10.1525 },
    { src: 'geosphere', id: '173', name: 'Schröcken', elev: 1244, lat: 47.2617, lon: 10.0861 },
    { src: 'geosphere', id: '11301', name: 'Schröcken', elev: 1244, lat: 47.2617, lon: 10.0861 },
  ],
  bounds: [[9.978, 47.23], [10.476, 47.509]],
  places: [
    { name: 'Riezlern', lat: 47.3594, lon: 10.1883, z: 1085, kind: 'village' },
    { name: 'Hirschegg', lat: 47.3427, lon: 10.1677, z: 1121, kind: 'village' },
    { name: 'Mittelberg', lat: 47.3241, lon: 10.1545, z: 1210, kind: 'village' },
    { name: 'Oberstdorf', lat: 47.4104, lon: 10.2774, z: 808, kind: 'village' },
    { name: 'Seealpe', lat: 47.4108, lon: 10.3152, z: 1313, kind: 'hamlet' },
    { name: 'Höfatsblick', lat: 47.4139, lon: 10.3466, z: 1918, kind: 'hamlet' },
    { name: 'Nebelhorn', lat: 47.4218, lon: 10.3426, z: 2171, kind: 'peak' },
  ],
};

export const MF = null;
export const cams = () => [];
