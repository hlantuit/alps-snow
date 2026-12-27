// Obertauern (Salzburg, Austria): written by .work/at/austria20.mjs (2026-12-09) from a hand-written spec
// (rough box, sectors, villages, operator, neighbours) and open lookups: box and lift tops from OpenStreetMap, village
// positions from OSM place nodes, elevations BEV ALS DTM, GeoSphere Austria stations (recent temperature and snow depth
// checked), EAWS micro-region of the avalanche bulletin at the village.
export const DOMAIN = { id: 'obertauern', name: 'Obertauern', country: 'AT', region: { fr: 'Salzbourg, Autriche', en: 'Salzburg, Austria' },
  at: { fr: 'à Obertauern', en: 'at Obertauern' }, of: { fr: 'd’Obertauern', en: 'of Obertauern' }, mapLabel: 'Relief d’Obertauern',
  credits: { fr: 'Stations <a href="https://data.hub.geosphere.at/" target="_blank" rel="noopener">GeoSphere Austria</a>, données ouvertes',
    en: '<a href="https://data.hub.geosphere.at/" target="_blank" rel="noopener">GeoSphere Austria</a> stations, open data' },
  // box of the OpenStreetMap runs and lifts (0.5-99.5 % of their vertices, +800 m)
  bbox: { s: 47.23, w: 13.516, n: 47.28, e: 13.59 },
  snowAoi: [13.516, 47.23, 13.59, 47.28],
  // no resort report: Austria has no open resort snow-report feed
  runs: {
    KEEP: {},
    // neighbouring ski areas whose OSM outline lies inside the box
    OTHER_AREAS: /(?!)/i,
    EXCLUDE_NAMES: /(?!)/, // keep unnamed OSM runs: shown as links
    SECTOR_OF: {},
    RESORTS: [
      { id: 'obertauern', name: 'Obertauern', ref: [13.56, 47.25], village: [13.557, 47.2494] },
    ],
    OFFICIAL: null, // no Lumiplan map in Austria: OpenStreetMap alone
    MELT_POINT: [13.553, 47.255],
  },
  runsApp: {
    unit: 'sector', center: [13.553, 47.255], zoom: 13.1,
    official: { open: 'https://www.obertauern.com/winter/liftanlagen.html', url: 'https://www.obertauern.com/', host: 'obertauern.com', of: { fr: 'd’Obertauern', en: 'Obertauern' } },
    short: {obertauern:'Obertauern'},
    kicker: { fr: 'Obertauern en chiffres', en: 'Obertauern in numbers' },
    lead: { fr: 'Longueur, dénivelé, pente, soleil, neige : chaque piste d’Obertauern, calculée à partir du relief laser ALS du BEV et de la carte OpenStreetMap. Touchez une piste sur la carte pour ouvrir sa fiche.',
      en: 'Length, drop, slope, sun, snow: every run of Obertauern, computed from the BEV’s ALS laser terrain and the OpenStreetMap map. Tap a run on the map to open its card.' },
    unitsNote: { fr: 'Obertauern', en: 'Obertauern' },
    weather: { fr: 'Neige & météo à Obertauern', en: 'Snow & weather at Obertauern' },
    calib: { fr: 'calée sur Les Sybelles (même méthode)', en: 'calibrated on Les Sybelles (same method)' },
  },
};

const st = (src, id, name, elev, lat, lon, kind, at, of, short) => ({ src, id, name, short: short || name, elev, lat, lon, kind, at, of });
// nivo: GeoSphere Ramsau am Dachstein (1207 m, 19.9 km from the box centre); auto: GeoSphere Obertauern (1772 m, 0.2 km from the village)
const NIVO = st('geosphere', '179', 'Ramsau am Dachstein', 1207, 47.4251, 13.6343, 'nivo', { fr: 'à Ramsau am Dachstein', en: 'at Ramsau am Dachstein' }, { fr: 'de Ramsau am Dachstein', en: 'of Ramsau am Dachstein' });
const AUTO = st('geosphere', '68', 'Obertauern', 1772, 47.2489, 13.5597, 'auto', { fr: 'à Obertauern', en: 'at Obertauern' }, { fr: 'd’Obertauern', en: 'of Obertauern' });

export const RESORTS = {
  'obertauern': {
    id: 'obertauern', name: 'Obertauern', app: 'Obertauern Météo',
    at: { fr: 'à Obertauern', en: 'at Obertauern' }, of: { fr: 'd’Obertauern', en: 'of Obertauern' },
    region: { fr: 'Salzbourg, Autriche', en: 'Salzburg, Austria' },
    nivo: NIVO, auto: AUTO, stations: [NIVO, AUTO],
    lat: 47.2494, lon: 13.557, elev: 1766,
    base: { z: 1766, name: 'Obertauern' },
    top: { z: 2297, at: [47.2393, 13.5481], name: 'Gamsleitenspitze' },
    low: { z: 1766, name: 'Obertauern' },
    levels: [
      { z: 1766, fr: 'Obertauern', en: 'Obertauern' },
      { z: 2297, fr: 'Gamsleitenspitze', en: 'Gamsleitenspitze' },
    ],
    map: { center: [13.553, 47.255], zoom: 13 },
    resortPage: { fr: 'https://www.obertauern.com/', en: 'https://www.obertauern.com/' },
    // EAWS avalanche bulletin (Lawinenwarndienst Salzburg), micro-region AT-05-04 "Niedere Tauern Alpenhauptkamm" at the village
    ava: { fr: 'région Niedere Tauern Alpenhauptkamm', en: 'Niedere Tauern Alpenhauptkamm region', region: 'AT-05-04', provider: 'eaws', service: 'Lawinenwarndienst Salzburg', url: 'https://lawine.salzburg.at/' },
    avaMassif: null,
    dataDir: '',
  },
};

export const COMMON = {
  nivo: NIVO, auto: AUTO,
  stations: [NIVO, AUTO],
  // snow-depth stations for the snowpack calibration
  snowStations: [
    { src: 'geosphere', id: '179', name: 'Ramsau am Dachstein', elev: 1207, lat: 47.4251, lon: 13.6343 },
    { src: 'geosphere', id: '12711', name: 'Ramsau am Dachstein', elev: 1207, lat: 47.4251, lon: 13.6343 },
    { src: 'geosphere', id: '92', name: 'St.Michael im Lungau', elev: 1052, lat: 47.0945, lon: 13.6227 },
    { src: 'geosphere', id: '15702', name: 'St. Michael im Lungau', elev: 1052, lat: 47.0945, lon: 13.6227 },
    { src: 'geosphere', id: '73', name: 'Radstadt-Tandalier', elev: 835, lat: 47.38, lon: 13.4408 },
  ],
  bounds: [[13.396, 47.15], [13.71, 47.36]],
  places: [
    { name: 'Obertauern', lat: 47.2494, lon: 13.557, z: 1766, kind: 'village' },
    { name: 'Gamsleitenspitze', lat: 47.2393, lon: 13.5481, z: 2297, kind: 'peak' },
  ],
};

export const MF = null;
export const cams = () => [];
