// Grosseck-Speiereck (Salzburg, Austria): written by .work/at/austria20.mjs (2026-12-15) from a hand-written spec
// (rough box, sectors, villages, operator, neighbours) and open lookups: box and lift tops from OpenStreetMap, village
// positions from OSM place nodes, elevations BEV ALS DTM, GeoSphere Austria stations (recent temperature and snow depth
// checked), EAWS micro-region of the avalanche bulletin at the village.
export const DOMAIN = { id: 'grosseck-speiereck', name: 'Grosseck-Speiereck', country: 'AT', region: { fr: 'Salzbourg, Autriche', en: 'Salzburg, Austria' },
  at: { fr: 'à Grosseck-Speiereck', en: 'at Grosseck-Speiereck' }, of: { fr: 'de Grosseck-Speiereck', en: 'of Grosseck-Speiereck' }, mapLabel: 'Relief de Grosseck-Speiereck',
  credits: { fr: 'Stations <a href="https://data.hub.geosphere.at/" target="_blank" rel="noopener">GeoSphere Austria</a>, données ouvertes',
    en: '<a href="https://data.hub.geosphere.at/" target="_blank" rel="noopener">GeoSphere Austria</a> stations, open data' },
  // box of the OpenStreetMap runs and lifts (0.5-99.5 % of their vertices, +800 m)
  bbox: { s: 47.083, w: 13.609, n: 47.149, e: 13.688 },
  snowAoi: [13.609, 47.083, 13.688, 47.149],
  // no resort report: Austria has no open resort snow-report feed
  runs: {
    KEEP: {},
    // neighbouring ski areas whose OSM outline lies inside the box
    OTHER_AREAS: /katschberg|aineck|fanningberg|obertauern/i,
    EXCLUDE_NAMES: /(?!)/, // keep unnamed OSM runs: shown as links
    UNNAMED_AS_RUNS: true, // OSM names half of the km or less here: the unnamed coloured ways are runs
    SECTOR_OF: {},
    RESORTS: [
      { id: 'grosseck-speiereck', name: 'Grosseck – Speiereck', ref: [13.64, 47.125], village: [13.6797, 47.1339] },
    ],
    OFFICIAL: null, // no Lumiplan map in Austria: OpenStreetMap alone
    MELT_POINT: [13.649, 47.116],
  },
  runsApp: {
    unit: 'sector', center: [13.649, 47.116], zoom: 12.7,
    official: { url: 'https://speiereck.at/', host: 'speiereck.at', of: { fr: 'de Grosseck-Speiereck', en: 'Grosseck-Speiereck' } },
    short: {'grosseck-speiereck':'Grosseck'},
    kicker: { fr: 'Grosseck-Speiereck en chiffres', en: 'Grosseck-Speiereck in numbers' },
    lead: { fr: 'Longueur, dénivelé, pente, soleil, neige : chaque piste de Grosseck-Speiereck, calculée à partir du relief laser ALS du BEV et de la carte OpenStreetMap. Touchez une piste sur la carte pour ouvrir sa fiche.',
      en: 'Length, drop, slope, sun, snow: every run of Grosseck-Speiereck, computed from the BEV’s ALS laser terrain and the OpenStreetMap map. Tap a run on the map to open its card.' },
    unitsNote: { fr: 'Grosseck – Speiereck', en: 'Grosseck – Speiereck' },
    weather: { fr: 'Neige & météo à Grosseck-Speiereck', en: 'Snow & weather at Grosseck-Speiereck' },
    calib: { fr: 'calée sur Les Sybelles (même méthode)', en: 'calibrated on Les Sybelles (same method)' },
  },
};

const st = (src, id, name, elev, lat, lon, kind, at, of, short) => ({ src, id, name, short: short || name, elev, lat, lon, kind, at, of });
// nivo: GeoSphere Katschberg (1635 m, 6.7 km from the box centre); auto: GeoSphere Mariapfarr (1151 m, 5.3 km from the village)
const NIVO = st('geosphere', '15715', 'Katschberg', 1635, 47.0606, 13.6147, 'nivo', { fr: 'à Katschberg', en: 'at Katschberg' }, { fr: 'de Katschberg', en: 'of Katschberg' });
const AUTO = st('geosphere', '15721', 'Mariapfarr', 1151, 47.1522, 13.745, 'auto', { fr: 'à Mariapfarr', en: 'at Mariapfarr' }, { fr: 'de Mariapfarr', en: 'of Mariapfarr' });

export const RESORTS = {
  'grosseck-speiereck': {
    id: 'grosseck-speiereck', name: 'Grosseck-Speiereck', app: 'Grosseck-Speiereck Météo',
    at: { fr: 'à Grosseck-Speiereck', en: 'at Grosseck-Speiereck' }, of: { fr: 'de Grosseck-Speiereck', en: 'of Grosseck-Speiereck' },
    region: { fr: 'Salzbourg, Autriche', en: 'Salzburg, Austria' },
    nivo: NIVO, auto: AUTO, stations: [NIVO, AUTO],
    lat: 47.1339, lon: 13.6797, elev: 1123,
    base: { z: 1123, name: 'Mauterndorf' },
    top: { z: 2338, at: [47.1268, 13.6267], name: 'Speiereck' },
    low: { z: 1123, name: 'Mauterndorf' },
    levels: [
      { z: 1123, fr: 'Mauterndorf', en: 'Mauterndorf' },
      { z: 1909, fr: 'Stockerboden', en: 'Stockerboden' },
      { z: 2338, fr: 'Speiereck', en: 'Speiereck' },
    ],
    map: { center: [13.649, 47.116], zoom: 12.6 },
    resortPage: { fr: 'https://speiereck.at/', en: 'https://speiereck.at/' },
    // EAWS avalanche bulletin (Lawinenwarndienst Salzburg), micro-region AT-05-02 "Niedere Tauern Süd" at the village
    ava: { fr: 'région Niedere Tauern Süd', en: 'Niedere Tauern Süd region', region: 'AT-05-02', provider: 'eaws', service: 'Lawinenwarndienst Salzburg', url: 'https://lawine.salzburg.at/' },
    avaMassif: null,
    dataDir: '',
  },
};

export const COMMON = {
  nivo: NIVO, auto: AUTO,
  stations: [NIVO, AUTO],
  // snow-depth stations for the snowpack calibration
  snowStations: [
    { src: 'geosphere', id: '15715', name: 'Katschberg', elev: 1635, lat: 47.0606, lon: 13.6147 },
    { src: 'geosphere', id: '92', name: 'St.Michael im Lungau', elev: 1052, lat: 47.0945, lon: 13.6227 },
  ],
  bounds: [[13.489, 47.003], [13.808, 47.229]],
  places: [
    { name: 'Mauterndorf', lat: 47.1339, lon: 13.6797, z: 1123, kind: 'village' },
    { name: 'Stockerboden', lat: 47.1204, lon: 13.6485, z: 1909, kind: 'hamlet' },
    { name: 'Speiereck', lat: 47.1268, lon: 13.6267, z: 2338, kind: 'peak' },
  ],
};

export const MF = null;
export const cams = () => [];
