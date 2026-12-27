// Zauchensee – Flachauwinkl – Kleinarl (Salzburg, Austria): written by .work/at/austria20.mjs (2026-12-10) from a hand-written spec
// (rough box, sectors, villages, operator, neighbours) and open lookups: box and lift tops from OpenStreetMap, village
// positions from OSM place nodes, elevations BEV ALS DTM, GeoSphere Austria stations (recent temperature and snow depth
// checked), EAWS micro-region of the avalanche bulletin at the village.
export const DOMAIN = { id: 'zauchensee', name: 'Zauchensee – Flachauwinkl – Kleinarl', country: 'AT', region: { fr: 'Salzbourg, Autriche', en: 'Salzburg, Austria' },
  at: { fr: 'à Zauchensee – Flachauwinkl – Kleinarl', en: 'at Zauchensee – Flachauwinkl – Kleinarl' }, of: { fr: 'de Zauchensee – Flachauwinkl – Kleinarl', en: 'of Zauchensee – Flachauwinkl – Kleinarl' }, mapLabel: 'Relief de Zauchensee – Flachauwinkl – Kleinarl',
  credits: { fr: 'Stations <a href="https://data.hub.geosphere.at/" target="_blank" rel="noopener">GeoSphere Austria</a>, données ouvertes',
    en: '<a href="https://data.hub.geosphere.at/" target="_blank" rel="noopener">GeoSphere Austria</a> stations, open data' },
  // box of the OpenStreetMap runs and lifts (0.5-99.5 % of their vertices, +800 m)
  bbox: { s: 47.266, w: 13.29, n: 47.37, e: 13.486 },
  snowAoi: [13.29, 47.266, 13.486, 47.37],
  // no resort report: Austria has no open resort snow-report feed
  runs: {
    KEEP: {},
    // neighbouring ski areas whose OSM outline lies inside the box
    OTHER_AREAS: /snow space|wagrain|alpendorf|obertauern|radstadt|altenmarkt|griessenkar/i,
    EXCLUDE_NAMES: /(?!)/, // keep unnamed OSM runs: shown as links
    SECTOR_OF: {},
    RESORTS: [
      { id: 'zauchensee', name: 'Zauchensee', ref: [13.44, 47.29], village: [13.4569, 47.2933] },
      { id: 'flachauwinkl', name: 'Flachauwinkl', ref: [13.43, 47.32], village: [13.3966, 47.3008] },
      { id: 'kleinarl', name: 'Kleinarl', ref: [13.32, 47.27], village: [13.3194, 47.278] },
    ],
    OFFICIAL: null, // no Lumiplan map in Austria: OpenStreetMap alone
    MELT_POINT: [13.388, 47.318],
  },
  runsApp: {
    unit: 'sector', center: [13.388, 47.318], zoom: 11.7,
    official: { open: 'https://www.skiamade.com/en/live-infos/facilities-overview', url: 'https://www.skiamade.com/', host: 'skiamade.com', of: { fr: 'de Zauchensee – Flachauwinkl – Kleinarl', en: 'Zauchensee – Flachauwinkl – Kleinarl' } },
    short: {zauchensee:'Zauchensee',flachauwinkl:'Flachauwinkl',kleinarl:'Kleinarl'},
    kicker: { fr: 'Zauchensee – Flachauwinkl – Kleinarl en chiffres', en: 'Zauchensee – Flachauwinkl – Kleinarl in numbers' },
    lead: { fr: 'Longueur, dénivelé, pente, soleil, neige : chaque piste de Zauchensee – Flachauwinkl – Kleinarl, calculée à partir du relief laser ALS du BEV et de la carte OpenStreetMap. Touchez une piste sur la carte pour ouvrir sa fiche.',
      en: 'Length, drop, slope, sun, snow: every run of Zauchensee – Flachauwinkl – Kleinarl, computed from the BEV’s ALS laser terrain and the OpenStreetMap map. Tap a run on the map to open its card.' },
    unitsNote: { fr: 'Zauchensee, Flachauwinkl et Kleinarl', en: 'Zauchensee, Flachauwinkl and Kleinarl' },
    weather: { fr: 'Neige & météo à Zauchensee – Flachauwinkl – Kleinarl', en: 'Snow & weather at Zauchensee – Flachauwinkl – Kleinarl' },
    calib: { fr: 'calée sur Les Sybelles (même méthode)', en: 'calibrated on Les Sybelles (same method)' },
  },
};

const st = (src, id, name, elev, lat, lon, kind, at, of, short) => ({ src, id, name, short: short || name, elev, lat, lon, kind, at, of });
// nivo: GeoSphere Radstadt-Tandalier (835 m, 8 km from the box centre); auto: GeoSphere Obertauern (1772 m, 9.2 km from the village)
const NIVO = st('geosphere', '73', 'Radstadt-Tandalier', 835, 47.38, 13.4408, 'nivo', { fr: 'à Radstadt-Tandalier', en: 'at Radstadt-Tandalier' }, { fr: 'de Radstadt-Tandalier', en: 'of Radstadt-Tandalier' });
const AUTO = st('geosphere', '68', 'Obertauern', 1772, 47.2489, 13.5597, 'auto', { fr: 'à Obertauern', en: 'at Obertauern' }, { fr: 'd’Obertauern', en: 'of Obertauern' });

export const RESORTS = {
  'zauchensee': {
    id: 'zauchensee', name: 'Zauchensee – Flachauwinkl – Kleinarl', app: 'Zauchensee – Flachauwinkl – Kleinarl Météo',
    at: { fr: 'à Zauchensee – Flachauwinkl – Kleinarl', en: 'at Zauchensee – Flachauwinkl – Kleinarl' }, of: { fr: 'de Zauchensee – Flachauwinkl – Kleinarl', en: 'of Zauchensee – Flachauwinkl – Kleinarl' },
    region: { fr: 'Salzbourg, Autriche', en: 'Salzburg, Austria' },
    nivo: NIVO, auto: AUTO, stations: [NIVO, AUTO],
    lat: 47.2933, lon: 13.4569, elev: 1347,
    base: { z: 1347, name: 'Zauchensee' },
    top: { z: 2108, at: [47.2744, 13.4460], name: 'Gamskogel' },
    low: { z: 1347, name: 'Zauchensee' },
    levels: [
      { z: 1347, fr: 'Zauchensee', en: 'Zauchensee' },
      { z: 1551, fr: '4-CLD/B Kemahdhöhe', en: '4-CLD/B Kemahdhöhe' },
      { z: 1881, fr: 'Rauchkopf', en: 'Rauchkopf' },
      { z: 2108, fr: 'Gamskogel', en: 'Gamskogel' },
    ],
    map: { center: [13.388, 47.318], zoom: 11.6 },
    resortPage: { fr: 'https://www.skiamade.com/', en: 'https://www.skiamade.com/' },
    // EAWS avalanche bulletin (Lawinenwarndienst Salzburg), micro-region AT-05-08 "Niedere Tauern Nord" at the village
    ava: { fr: 'région Niedere Tauern Nord', en: 'Niedere Tauern Nord region', region: 'AT-05-08', provider: 'eaws', service: 'Lawinenwarndienst Salzburg', url: 'https://lawine.salzburg.at/' },
    avaMassif: null,
    dataDir: '',
  },
};

export const COMMON = {
  nivo: NIVO, auto: AUTO,
  stations: [NIVO, AUTO],
  // snow-depth stations for the snowpack calibration
  snowStations: [
    { src: 'geosphere', id: '73', name: 'Radstadt-Tandalier', elev: 835, lat: 47.38, lon: 13.4408 },
    { src: 'geosphere', id: '12616', name: 'Radstadt-Tandalier', elev: 835, lat: 47.38, lon: 13.4408 },
    { src: 'geosphere', id: '14', name: 'Bischofshofen', elev: 550, lat: 47.4067, lon: 13.2211 },
    { src: 'geosphere', id: '12504', name: 'Bischofshofen', elev: 550, lat: 47.4067, lon: 13.2211 },
  ],
  bounds: [[13.17, 47.186], [13.606, 47.45]],
  places: [
    { name: 'Zauchensee', lat: 47.2933, lon: 13.4569, z: 1347, kind: 'village' },
    { name: 'Flachauwinkl', lat: 47.3008, lon: 13.3966, z: 1052, kind: 'village' },
    { name: 'Kleinarl', lat: 47.278, lon: 13.3194, z: 1004, kind: 'village' },
    { name: '4-CLD/B Kemahdhöhe', lat: 47.3528, lon: 13.4526, z: 1551, kind: 'hamlet' },
    { name: 'Rauchkopf', lat: 47.2884, lon: 13.4734, z: 1881, kind: 'hamlet' },
    { name: 'Gamskogel', lat: 47.2744, lon: 13.446, z: 2108, kind: 'peak' },
  ],
};

export const MF = null;
export const cams = () => [];
