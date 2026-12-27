// Großglockner Resort Kals-Matrei (Tyrol, Austria): written by .work/at/austria20.mjs (2026-12-10) from a hand-written spec
// (rough box, sectors, villages, operator, neighbours) and open lookups: box and lift tops from OpenStreetMap, village
// positions from OSM place nodes, elevations BEV ALS DTM, GeoSphere Austria stations (recent temperature and snow depth
// checked), EAWS micro-region of the avalanche bulletin at the village.
export const DOMAIN = { id: 'kals-matrei', name: 'Großglockner Resort Kals-Matrei', country: 'AT', region: { fr: 'Tyrol, Autriche', en: 'Tyrol, Austria' },
  at: { fr: 'à Großglockner Resort Kals-Matrei', en: 'at Großglockner Resort Kals-Matrei' }, of: { fr: 'de Großglockner Resort Kals-Matrei', en: 'of Großglockner Resort Kals-Matrei' }, mapLabel: 'Relief de Großglockner Resort Kals-Matrei',
  credits: { fr: 'Stations <a href="https://data.hub.geosphere.at/" target="_blank" rel="noopener">GeoSphere Austria</a>, données ouvertes · <a href="https://data.tirol.gv.at/" target="_blank" rel="noopener">Datenquelle: Land Tirol - data.tirol.gv.at</a> (CC BY 4.0)',
    en: '<a href="https://data.hub.geosphere.at/" target="_blank" rel="noopener">GeoSphere Austria</a> stations, open data · <a href="https://data.tirol.gv.at/" target="_blank" rel="noopener">Datenquelle: Land Tirol - data.tirol.gv.at</a> (CC BY 4.0)' },
  // box of the OpenStreetMap runs and lifts (0.5-99.5 % of their vertices, +800 m)
  bbox: { s: 46.978, w: 12.531, n: 47.026, e: 12.654 },
  snowAoi: [12.531, 46.978, 12.654, 47.026],
  // no resort report: Austria has no open resort snow-report feed
  runs: {
    KEEP: {},
    // neighbouring ski areas whose OSM outline lies inside the box
    OTHER_AREAS: /(?!)/i,
    EXCLUDE_NAMES: /(?!)/, // keep unnamed OSM runs
    UNNAMED_AS_RUNS: true, // OSM names less than half of the km here: the unnamed coloured ways are runs
    SECTOR_OF: {},
    RESORTS: [
      { id: 'matrei', name: 'Matrei', ref: [12.55, 47], village: [12.5387, 47.0011] },
      { id: 'kals', name: 'Kals', ref: [12.64, 47], village: [12.6458, 47.0024] },
    ],
    OFFICIAL: null, // no Lumiplan map in Austria: OpenStreetMap alone
    MELT_POINT: [12.593, 47.002],
  },
  runsApp: {
    unit: 'sector', center: [12.593, 47.002], zoom: 12.3,
    official: { open: 'https://www.gg-resort.at/winter/lifte-und-pisten', url: 'https://www.gg-resort.at/', host: 'gg-resort.at', of: { fr: 'de Großglockner Resort Kals-Matrei', en: 'Großglockner Resort Kals-Matrei' } },
    short: {matrei:'Matrei',kals:'Kals'},
    kicker: { fr: 'Großglockner Resort Kals-Matrei en chiffres', en: 'Großglockner Resort Kals-Matrei in numbers' },
    lead: { fr: 'Longueur, dénivelé, pente, soleil, neige : chaque piste de Großglockner Resort Kals-Matrei, calculée à partir du relief laser ALS du BEV et de la carte OpenStreetMap. Touchez une piste sur la carte pour ouvrir sa fiche.',
      en: 'Length, drop, slope, sun, snow: every run of Großglockner Resort Kals-Matrei, computed from the BEV’s ALS laser terrain and the OpenStreetMap map. Tap a run on the map to open its card.' },
    unitsNote: { fr: 'Matrei et Kals', en: 'Matrei and Kals' },
    weather: { fr: 'Neige & météo à Großglockner Resort Kals-Matrei', en: 'Snow & weather at Großglockner Resort Kals-Matrei' },
    calib: { fr: 'calée sur Les Sybelles (même méthode)', en: 'calibrated on Les Sybelles (same method)' },
  },
};

const st = (src, id, name, elev, lat, lon, kind, at, of, short) => ({ src, id, name, short: short || name, elev, lat, lon, kind, at, of });
// nivo: GeoSphere Kals (1352 m, 4.1 km from the box centre); auto: GeoSphere Virgen (1212 m, 6.3 km from the village)
const NIVO = st('geosphere', '43', 'Kals', 1352, 47.0048, 12.6465, 'nivo', { fr: 'à Kals', en: 'at Kals' }, { fr: 'de Kals', en: 'of Kals' });
const AUTO = st('geosphere', '15210', 'Virgen', 1212, 47.0028, 12.4559, 'auto', { fr: 'à Virgen', en: 'at Virgen' }, { fr: 'de Virgen', en: 'of Virgen' });

export const RESORTS = {
  'kals-matrei': {
    id: 'kals-matrei', name: 'Großglockner Resort Kals-Matrei', app: 'Großglockner Resort Kals-Matrei Météo',
    at: { fr: 'à Großglockner Resort Kals-Matrei', en: 'at Großglockner Resort Kals-Matrei' }, of: { fr: 'de Großglockner Resort Kals-Matrei', en: 'of Großglockner Resort Kals-Matrei' },
    region: { fr: 'Tyrol, Autriche', en: 'Tyrol, Austria' },
    nivo: NIVO, auto: AUTO, stations: [NIVO, AUTO],
    lat: 47.0011, lon: 12.5387, elev: 974,
    base: { z: 974, name: 'Matrei in Osttirol' },
    top: { z: 2422, at: [46.9918, 12.5970], name: 'Cimaross' },
    low: { z: 974, name: 'Matrei in Osttirol' },
    levels: [
      { z: 974, fr: 'Matrei in Osttirol', en: 'Matrei in Osttirol' },
      { z: 1967, fr: 'Kals', en: 'Kals' },
      { z: 2156, fr: 'Goldried', en: 'Goldried' },
      { z: 2422, fr: 'Cimaross', en: 'Cimaross' },
    ],
    map: { center: [12.593, 47.002], zoom: 12.2 },
    resortPage: { fr: 'https://www.gg-resort.at/', en: 'https://www.gg-resort.at/' },
    // EAWS avalanche bulletin (Lawinenwarndienst Tirol), micro-region AT-07-26-01 "Glocknergruppe Süd" at the village
    ava: { fr: 'région Glocknergruppe Süd', en: 'Glocknergruppe Süd region', region: 'AT-07-26-01', provider: 'eaws', service: 'Lawinenwarndienst Tirol', url: 'https://lawinen.report/' },
    avaMassif: null,
    dataDir: '',
  },
};

export const COMMON = {
  nivo: NIVO, auto: AUTO,
  stations: [NIVO, AUTO],
  // snow-depth stations for the snowpack calibration
  snowStations: [
    { src: 'geosphere', id: '43', name: 'Kals', elev: 1352, lat: 47.0048, lon: 12.6465 },
    { src: 'geosphere', id: '15344', name: 'Kals', elev: 1352, lat: 47.0048, lon: 12.6465 },
    { src: 'tirol', id: 'goldriedkessel', name: 'Goldried Kessel', elev: 2081, lat: 46.99001, lon: 12.58463 },
    { src: 'tirol', id: 'figol', name: 'Kals am Großglockner-Figol', elev: 1743, lat: 47.01483, lon: 12.62608 },
    { src: 'tirol', id: 'eselruecken', name: 'Eselrücken', elev: 2450, lat: 47.02286, lon: 12.41761 },
    { src: 'tirol', id: 'landeggalm', name: 'Landeggalm', elev: 1705, lat: 47.08777, lon: 12.54746 },
    { src: 'tirol', id: 'stveit_zischke', name: 'St Veit Zischke', elev: 2115, lat: 46.93735, lon: 12.42219 },
  ],
  bounds: [[12.411, 46.898], [12.774, 47.106]],
  places: [
    { name: 'Matrei in Osttirol', lat: 47.0011, lon: 12.5387, z: 974, kind: 'village' },
    { name: 'Kals am Großglockner', lat: 47.0024, lon: 12.6458, z: 1340, kind: 'village' },
    { name: 'Kals', lat: 46.9974, lon: 12.6107, z: 1967, kind: 'hamlet' },
    { name: 'Goldried', lat: 46.989, lon: 12.5806, z: 2156, kind: 'hamlet' },
    { name: 'Cimaross', lat: 46.9918, lon: 12.597, z: 2422, kind: 'peak' },
  ],
};

export const MF = null;
export const cams = () => [];
