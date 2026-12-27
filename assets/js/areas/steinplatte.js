// Steinplatte Winklmoosalm (Tyrol, Austria): written by .work/at/austria20.mjs (2026-12-12) from a hand-written spec
// (rough box, sectors, villages, operator, neighbours) and open lookups: box and lift tops from OpenStreetMap, village
// positions from OSM place nodes, elevations BEV ALS DTM, GeoSphere Austria stations (recent temperature and snow depth
// checked), EAWS micro-region of the avalanche bulletin at the village.
export const DOMAIN = { id: 'steinplatte', name: 'Steinplatte Winklmoosalm', country: 'AT', region: { fr: 'Tyrol, Autriche', en: 'Tyrol, Austria' },
  at: { fr: 'à Steinplatte Winklmoosalm', en: 'at Steinplatte Winklmoosalm' }, of: { fr: 'de Steinplatte Winklmoosalm', en: 'of Steinplatte Winklmoosalm' }, mapLabel: 'Relief de Steinplatte Winklmoosalm',
  credits: { fr: 'Stations <a href="https://data.hub.geosphere.at/" target="_blank" rel="noopener">GeoSphere Austria</a>, données ouvertes',
    en: '<a href="https://data.hub.geosphere.at/" target="_blank" rel="noopener">GeoSphere Austria</a> stations, open data' },
  // box of the OpenStreetMap runs and lifts (0.5-99.5 % of their vertices, +800 m)
  bbox: { s: 47.59, w: 12.535, n: 47.67, e: 12.62 },
  snowAoi: [12.535, 47.59, 12.62, 47.67],
  // no resort report: Austria has no open resort snow-report feed
  runs: {
    KEEP: {},
    // neighbouring ski areas whose OSM outline lies inside the box
    OTHER_AREAS: /heutal|unken|kammerköhr|loferer|almenwelt|sonnenlift/i,
    EXCLUDE_NAMES: /(?!)/, // keep unnamed OSM runs
    UNNAMED_AS_RUNS: true, // OSM names less than half of the km here: the unnamed coloured ways are runs
    SECTOR_OF: {},
    RESORTS: [
      { id: 'steinplatte', name: 'Steinplatte', ref: [12.57, 47.62], village: [12.5687, 47.5843] },
      { id: 'winklmoosalm', name: 'Winklmoosalm', ref: [12.53, 47.64], village: [12.5823, 47.6577] },
    ],
    OFFICIAL: null, // no Lumiplan map in Austria: OpenStreetMap alone
    MELT_POINT: [12.578, 47.63],
  },
  runsApp: {
    unit: 'sector', center: [12.578, 47.63], zoom: 12.4,
    official: { open: 'https://www.steinplatte.tirol/de/liftstatus.html', url: 'https://www.steinplatte.tirol/', host: 'steinplatte.tirol', of: { fr: 'de Steinplatte Winklmoosalm', en: 'Steinplatte Winklmoosalm' } },
    short: {steinplatte:'Steinplatte',winklmoosalm:'Winklmoosalm'},
    kicker: { fr: 'Steinplatte Winklmoosalm en chiffres', en: 'Steinplatte Winklmoosalm in numbers' },
    lead: { fr: 'Longueur, dénivelé, pente, soleil, neige : chaque piste de Steinplatte Winklmoosalm, calculée à partir du relief laser ALS du BEV et de la carte OpenStreetMap. Touchez une piste sur la carte pour ouvrir sa fiche.',
      en: 'Length, drop, slope, sun, snow: every run of Steinplatte Winklmoosalm, computed from the BEV’s ALS laser terrain and the OpenStreetMap map. Tap a run on the map to open its card.' },
    unitsNote: { fr: 'Steinplatte et Winklmoosalm', en: 'Steinplatte and Winklmoosalm' },
    weather: { fr: 'Neige & météo à Steinplatte Winklmoosalm', en: 'Snow & weather at Steinplatte Winklmoosalm' },
    calib: { fr: 'calée sur Les Sybelles (même méthode)', en: 'calibrated on Les Sybelles (same method)' },
  },
};

const st = (src, id, name, elev, lat, lon, kind, at, of, short) => ({ src, id, name, short: short || name, elev, lat, lon, kind, at, of });
// nivo: GeoSphere Hochfilzen (971 m, 18.1 km from the box centre); auto: GeoSphere Kirchdorf in Tirol (637 m, 8.2 km from the village)
const NIVO = st('geosphere', '178', 'Hochfilzen', 971, 47.47, 12.625, 'nivo', { fr: 'à Hochfilzen', en: 'at Hochfilzen' }, { fr: 'de Hochfilzen', en: 'of Hochfilzen' });
const AUTO = st('geosphere', '9105', 'Kirchdorf in Tirol', 637, 47.5661, 12.4631, 'auto', { fr: 'à Kirchdorf in Tirol', en: 'at Kirchdorf in Tirol' }, { fr: 'de Kirchdorf in Tirol', en: 'of Kirchdorf in Tirol' });

export const RESORTS = {
  'steinplatte': {
    id: 'steinplatte', name: 'Steinplatte Winklmoosalm', app: 'Steinplatte Winklmoosalm Météo',
    at: { fr: 'à Steinplatte Winklmoosalm', en: 'at Steinplatte Winklmoosalm' }, of: { fr: 'de Steinplatte Winklmoosalm', en: 'of Steinplatte Winklmoosalm' },
    region: { fr: 'Tyrol, Autriche', en: 'Tyrol, Austria' },
    nivo: NIVO, auto: AUTO, stations: [NIVO, AUTO],
    lat: 47.5843, lon: 12.5687, elev: 776,
    base: { z: 776, name: 'Waidring' },
    top: { z: 1853, at: [47.6066, 12.5802], name: 'Steinplatte' },
    low: { z: 776, name: 'Waidring' },
    levels: [
      { z: 776, fr: 'Waidring', en: 'Waidring' },
      { z: 1610, fr: 'Dürrnbacheck', en: 'Dürrnbacheck' },
      { z: 1853, fr: 'Steinplatte', en: 'Steinplatte' },
    ],
    map: { center: [12.578, 47.63], zoom: 12.3 },
    resortPage: { fr: 'https://www.steinplatte.tirol/', en: 'https://www.steinplatte.tirol/' },
    // EAWS avalanche bulletin (Lawinenwarndienst Tirol), micro-region AT-07-06 "Kaisergebirge - Waidringer Alpen" at the village
    ava: { fr: 'région Kaisergebirge - Waidringer Alpen', en: 'Kaisergebirge - Waidringer Alpen region', region: 'AT-07-06', provider: 'eaws', service: 'Lawinenwarndienst Tirol', url: 'https://lawinen.report/' },
    avaMassif: null,
    dataDir: '',
  },
};

export const COMMON = {
  nivo: NIVO, auto: AUTO,
  stations: [NIVO, AUTO],
  // snow-depth stations for the snowpack calibration
  snowStations: [
    { src: 'geosphere', id: '178', name: 'Hochfilzen', elev: 971, lat: 47.47, lon: 12.625 },
    { src: 'geosphere', id: '12351', name: 'Hochfilzen', elev: 971, lat: 47.47, lon: 12.625 },
    { src: 'geosphere', id: '129', name: 'Lofer Ort', elev: 622, lat: 47.5844, lon: 12.6953 },
    { src: 'geosphere', id: '9211', name: 'Lofer Ort', elev: 622, lat: 47.5844, lon: 12.6953 },
    { src: 'geosphere', id: '9110', name: 'Kössen', elev: 588, lat: 47.6629, lon: 12.3938 },
  ],
  bounds: [[12.415, 47.51], [12.74, 47.75]],
  places: [
    { name: 'Waidring', lat: 47.5843, lon: 12.5687, z: 776, kind: 'village' },
    { name: 'Winklmoosalm', lat: 47.6577, lon: 12.5823, z: 1165, kind: 'village' },
    { name: 'Dürrnbacheck', lat: 47.6701, lon: 12.6023, z: 1610, kind: 'hamlet' },
    { name: 'Steinplatte', lat: 47.6066, lon: 12.5802, z: 1853, kind: 'peak' },
  ],
};

export const MF = null;
export const cams = () => [];
