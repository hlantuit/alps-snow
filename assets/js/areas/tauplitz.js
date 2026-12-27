// Tauplitz – Bad Mitterndorf (Styria, Austria): written by .work/at/austria20.mjs (2026-12-12) from a hand-written spec
// (rough box, sectors, villages, operator, neighbours) and open lookups: box and lift tops from OpenStreetMap, village
// positions from OSM place nodes, elevations BEV ALS DTM, GeoSphere Austria stations (recent temperature and snow depth
// checked), EAWS micro-region of the avalanche bulletin at the village.
export const DOMAIN = { id: 'tauplitz', name: 'Tauplitz – Bad Mitterndorf', country: 'AT', region: { fr: 'Styrie, Autriche', en: 'Styria, Austria' },
  at: { fr: 'à Tauplitz – Bad Mitterndorf', en: 'at Tauplitz – Bad Mitterndorf' }, of: { fr: 'de Tauplitz – Bad Mitterndorf', en: 'of Tauplitz – Bad Mitterndorf' }, mapLabel: 'Relief de Tauplitz – Bad Mitterndorf',
  credits: { fr: 'Stations <a href="https://data.hub.geosphere.at/" target="_blank" rel="noopener">GeoSphere Austria</a>, données ouvertes',
    en: '<a href="https://data.hub.geosphere.at/" target="_blank" rel="noopener">GeoSphere Austria</a> stations, open data' },
  // box of the OpenStreetMap runs and lifts (0.5-99.5 % of their vertices, +800 m)
  bbox: { s: 47.55, w: 13.924, n: 47.609, e: 14.02 },
  snowAoi: [13.924, 47.55, 14.02, 47.609],
  // no resort report: Austria has no open resort snow-report feed
  runs: {
    KEEP: {},
    // neighbouring ski areas whose OSM outline lies inside the box
    OTHER_AREAS: /loser|planneralm|kulm/i,
    EXCLUDE_NAMES: /(?!)/, // keep unnamed OSM runs: shown as links
    SECTOR_OF: {},
    RESORTS: [
      { id: 'tauplitzalm', name: 'Tauplitzalm', ref: [13.99, 47.59], village: [14.0066, 47.5959] },
      { id: 'bad-mitterndorf', name: 'Bad Mitterndorf', ref: [13.94, 47.56], village: [13.9323, 47.5554] },
    ],
    OFFICIAL: null, // no Lumiplan map in Austria: OpenStreetMap alone
    MELT_POINT: [13.972, 47.579],
  },
  runsApp: {
    unit: 'sector', center: [13.972, 47.579], zoom: 12.7,
    official: { open: 'https://www.dietauplitz.com/de/ski/geoeffnete-pisten-und-lifte.php', url: 'https://www.dietauplitz.com/', host: 'dietauplitz.com', of: { fr: 'de Tauplitz – Bad Mitterndorf', en: 'Tauplitz – Bad Mitterndorf' } },
    short: {tauplitzalm:'Tauplitzalm','bad-mitterndorf':'Bad Mitterndorf'},
    kicker: { fr: 'Tauplitz – Bad Mitterndorf en chiffres', en: 'Tauplitz – Bad Mitterndorf in numbers' },
    lead: { fr: 'Longueur, dénivelé, pente, soleil, neige : chaque piste de Tauplitz – Bad Mitterndorf, calculée à partir du relief laser ALS du BEV et de la carte OpenStreetMap. Touchez une piste sur la carte pour ouvrir sa fiche.',
      en: 'Length, drop, slope, sun, snow: every run of Tauplitz – Bad Mitterndorf, computed from the BEV’s ALS laser terrain and the OpenStreetMap map. Tap a run on the map to open its card.' },
    unitsNote: { fr: 'Tauplitzalm et Bad Mitterndorf', en: 'Tauplitzalm and Bad Mitterndorf' },
    weather: { fr: 'Neige & météo à Tauplitz – Bad Mitterndorf', en: 'Snow & weather at Tauplitz – Bad Mitterndorf' },
    calib: { fr: 'calée sur Les Sybelles (même méthode)', en: 'calibrated on Les Sybelles (same method)' },
  },
};

const st = (src, id, name, elev, lat, lon, kind, at, of, short) => ({ src, id, name, short: short || name, elev, lat, lon, kind, at, of });
// nivo: GeoSphere Irdning-Gumpenstein (697 m, 13.4 km from the box centre); auto: GeoSphere Bad Mitterndorf (814 m, 7.2 km from the village)
const NIVO = st('geosphere', '40', 'Irdning-Gumpenstein', 697, 47.495, 14.0997, 'nivo', { fr: 'à Irdning-Gumpenstein', en: 'at Irdning-Gumpenstein' }, { fr: 'd’Irdning-Gumpenstein', en: 'of Irdning-Gumpenstein' });
const AUTO = st('geosphere', '10', 'Bad Mitterndorf', 814, 47.5533, 13.9347, 'auto', { fr: 'à Bad Mitterndorf', en: 'at Bad Mitterndorf' }, { fr: 'de Bad Mitterndorf', en: 'of Bad Mitterndorf' });

export const RESORTS = {
  'tauplitz': {
    id: 'tauplitz', name: 'Tauplitz – Bad Mitterndorf', app: 'Tauplitz – Bad Mitterndorf Météo',
    at: { fr: 'à Tauplitz – Bad Mitterndorf', en: 'at Tauplitz – Bad Mitterndorf' }, of: { fr: 'de Tauplitz – Bad Mitterndorf', en: 'of Tauplitz – Bad Mitterndorf' },
    region: { fr: 'Styrie, Autriche', en: 'Styria, Austria' },
    nivo: NIVO, auto: AUTO, stations: [NIVO, AUTO],
    lat: 47.5959, lon: 14.0066, elev: 1615,
    base: { z: 1615, name: 'Tauplitzalm' },
    top: { z: 1961, at: [47.5975, 13.9540], name: 'Lawinenstein' },
    low: { z: 1615, name: 'Tauplitzalm' },
    levels: [
      { z: 1615, fr: 'Tauplitzalm', en: 'Tauplitzalm' },
      { z: 1961, fr: 'Lawinenstein', en: 'Lawinenstein' },
    ],
    map: { center: [13.972, 47.579], zoom: 12.6 },
    resortPage: { fr: 'https://www.dietauplitz.com/', en: 'https://www.dietauplitz.com/' },
    // EAWS avalanche bulletin (Lawinenwarndienst Steiermark), micro-region AT-06-02 "Totes Gebirge Süd" at the village
    ava: { fr: 'région Totes Gebirge Süd', en: 'Totes Gebirge Süd region', region: 'AT-06-02', provider: 'eaws', service: 'Lawinenwarndienst Steiermark', url: 'https://www.lawine-steiermark.at/' },
    avaMassif: null,
    dataDir: '',
  },
};

export const COMMON = {
  nivo: NIVO, auto: AUTO,
  stations: [NIVO, AUTO],
  // snow-depth stations for the snowpack calibration
  snowStations: [
    { src: 'geosphere', id: '40', name: 'Irdning-Gumpenstein', elev: 697, lat: 47.495, lon: 14.0997 },
    { src: 'geosphere', id: '9811', name: 'Irdning-Gumpenstein', elev: 697, lat: 47.495, lon: 14.0997 },
  ],
  bounds: [[13.804, 47.47], [14.14, 47.689]],
  places: [
    { name: 'Tauplitzalm', lat: 47.5959, lon: 14.0066, z: 1615, kind: 'village' },
    { name: 'Bad Mitterndorf', lat: 47.5554, lon: 13.9323, z: 802, kind: 'village' },
    { name: 'Lawinenstein', lat: 47.5975, lon: 13.954, z: 1961, kind: 'peak' },
  ],
};

export const MF = null;
export const cams = () => [];
