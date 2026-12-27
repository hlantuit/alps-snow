// Serfaus-Fiss-Ladis (Tyrol, Austria): written by .work/at/austria20.mjs (2026-12-09) from a hand-written spec
// (rough box, sectors, villages, operator, neighbours) and open lookups: box and lift tops from OpenStreetMap, village
// positions from OSM place nodes, elevations BEV ALS DTM, GeoSphere Austria stations (recent temperature and snow depth
// checked), EAWS micro-region of the avalanche bulletin at the village.
export const DOMAIN = { id: 'serfaus-fiss-ladis', name: 'Serfaus-Fiss-Ladis', country: 'AT', region: { fr: 'Tyrol, Autriche', en: 'Tyrol, Austria' },
  at: { fr: 'à Serfaus-Fiss-Ladis', en: 'at Serfaus-Fiss-Ladis' }, of: { fr: 'de Serfaus-Fiss-Ladis', en: 'of Serfaus-Fiss-Ladis' }, mapLabel: 'Relief de Serfaus-Fiss-Ladis',
  credits: { fr: 'Stations <a href="https://data.hub.geosphere.at/" target="_blank" rel="noopener">GeoSphere Austria</a>, données ouvertes · <a href="https://data.tirol.gv.at/" target="_blank" rel="noopener">Datenquelle: Land Tirol - data.tirol.gv.at</a> (CC BY 4.0)',
    en: '<a href="https://data.hub.geosphere.at/" target="_blank" rel="noopener">GeoSphere Austria</a> stations, open data · <a href="https://data.tirol.gv.at/" target="_blank" rel="noopener">Datenquelle: Land Tirol - data.tirol.gv.at</a> (CC BY 4.0)' },
  // box of the OpenStreetMap runs and lifts (0.5-99.5 % of their vertices, +800 m), widened to every built run (+0.005°)
  bbox: { s: 47.013, w: 10.496, n: 47.095, e: 10.68 },
  snowAoi: [10.496, 47.013, 10.68, 47.095],
  // no resort report: Austria has no open resort snow-report feed
  runs: {
    KEEP: {},
    // neighbouring ski areas whose OSM outline lies inside the box
    OTHER_AREAS: /fendels|^see$/i,
    EXCLUDE_NAMES: /(?!)/, // keep unnamed OSM runs: shown as links
    SECTOR_OF: {},
    RESORTS: [
      { id: 'serfaus', name: 'Serfaus', ref: [10.62, 47.02], village: [10.6103, 47.0375] },
      { id: 'fiss-ladis', name: 'Fiss – Ladis', ref: [10.63, 47.07], village: [10.631, 47.0544] },
    ],
    OFFICIAL: null, // no Lumiplan map in Austria: OpenStreetMap alone
    MELT_POINT: [10.6, 47.052],
  },
  runsApp: {
    unit: 'sector', center: [10.6, 47.052], zoom: 11.9,
    official: { open: 'https://www.serfaus-fiss-ladis.at/en/winter-holiday/ski-area-status%20and%20piste%20map', url: 'https://www.serfaus-fiss-ladis.at/', host: 'serfaus-fiss-ladis.at', of: { fr: 'de Serfaus-Fiss-Ladis', en: 'Serfaus-Fiss-Ladis' } },
    short: {serfaus:'Serfaus','fiss-ladis':'Fiss'},
    kicker: { fr: 'Serfaus-Fiss-Ladis en chiffres', en: 'Serfaus-Fiss-Ladis in numbers' },
    lead: { fr: 'Longueur, dénivelé, pente, soleil, neige : chaque piste de Serfaus-Fiss-Ladis, calculée à partir du relief laser ALS du BEV et de la carte OpenStreetMap. Touchez une piste sur la carte pour ouvrir sa fiche.',
      en: 'Length, drop, slope, sun, snow: every run of Serfaus-Fiss-Ladis, computed from the BEV’s ALS laser terrain and the OpenStreetMap map. Tap a run on the map to open its card.' },
    unitsNote: { fr: 'Serfaus et Fiss – Ladis', en: 'Serfaus and Fiss – Ladis' },
    weather: { fr: 'Neige & météo à Serfaus-Fiss-Ladis', en: 'Snow & weather at Serfaus-Fiss-Ladis' },
    calib: { fr: 'calée sur Les Sybelles (même méthode)', en: 'calibrated on Les Sybelles (same method)' },
  },
};

const st = (src, id, name, elev, lat, lon, kind, at, of, short) => ({ src, id, name, short: short || name, elev, lat, lon, kind, at, of });
// nivo: GeoSphere Nauders (1330 m, 19.5 km from the box centre); auto: GeoSphere Prutz (871 m, 5.4 km from the village)
const NIVO = st('geosphere', '121', 'Nauders', 1330, 46.8911, 10.4969, 'nivo', { fr: 'à Nauders', en: 'at Nauders' }, { fr: 'de Nauders', en: 'of Nauders' });
const AUTO = st('geosphere', '138', 'Prutz', 871, 47.0686, 10.6647, 'auto', { fr: 'à Prutz', en: 'at Prutz' }, { fr: 'de Prutz', en: 'of Prutz' });

export const RESORTS = {
  'serfaus-fiss-ladis': {
    id: 'serfaus-fiss-ladis', name: 'Serfaus-Fiss-Ladis', app: 'Serfaus-Fiss-Ladis Météo',
    at: { fr: 'à Serfaus-Fiss-Ladis', en: 'at Serfaus-Fiss-Ladis' }, of: { fr: 'de Serfaus-Fiss-Ladis', en: 'of Serfaus-Fiss-Ladis' },
    region: { fr: 'Tyrol, Autriche', en: 'Tyrol, Austria' },
    nivo: NIVO, auto: AUTO, stations: [NIVO, AUTO],
    lat: 47.0375, lon: 10.6103, elev: 1434,
    base: { z: 1434, name: 'Serfaus' },
    top: { z: 2022, at: [47.0361, 10.5707], name: 'Alpkopf' },
    low: { z: 1434, name: 'Serfaus' },
    levels: [
      { z: 1434, fr: 'Serfaus', en: 'Serfaus' },
      { z: 2022, fr: 'Alpkopf', en: 'Alpkopf' },
    ],
    map: { center: [10.6, 47.052], zoom: 11.8 },
    resortPage: { fr: 'https://www.serfaus-fiss-ladis.at/', en: 'https://www.serfaus-fiss-ladis.at/' },
    // EAWS avalanche bulletin (Lawinenwarndienst Tirol), micro-region AT-07-13 "Samnaungruppe" at the village
    ava: { fr: 'région Samnaungruppe', en: 'Samnaungruppe region', region: 'AT-07-13', provider: 'eaws', service: 'Lawinenwarndienst Tirol', url: 'https://lawinen.report/' },
    avaMassif: null,
    dataDir: '',
  },
};

export const COMMON = {
  nivo: NIVO, auto: AUTO,
  stations: [NIVO, AUTO],
  // snow-depth stations for the snowpack calibration
  snowStations: [
    { src: 'geosphere', id: '121', name: 'Nauders', elev: 1330, lat: 46.8911, lon: 10.4969 },
    { src: 'geosphere', id: '17102', name: 'Nauders', elev: 1330, lat: 46.8911, lon: 10.4969 },
    { src: 'geosphere', id: '50', name: 'Landeck', elev: 796, lat: 47.1403, lon: 10.5636 },
    { src: 'geosphere', id: '14403', name: 'Landeck', elev: 796, lat: 47.1403, lon: 10.5636 },
    { src: 'tirol', id: 'fiss_hd', name: 'Fiss', elev: 1506, lat: 47.05951, lon: 10.62161 },
    { src: 'tirol', id: 'fiss', name: 'Fiss', elev: 2097, lat: 47.06539, lon: 10.58465 },
    { src: 'tirol', id: 'plojen', name: 'Plojen', elev: 2065, lat: 47.0414, lon: 10.55877 },
    { src: 'tirol', id: 'fiss_urgtal', name: 'Fiss Urgtal', elev: 1855, lat: 47.0878, lon: 10.57313 },
    { src: 'tirol', id: 'serfaus', name: 'Serfaus Masner', elev: 2491, lat: 47.02011, lon: 10.48848 },
    { src: 'tirol', id: 'medrig', name: 'Medrig-Zeinis', elev: 1985, lat: 47.0725, lon: 10.4828 },
    { src: 'tirol', id: 'falkaunsalpe', name: 'Falkaunsalpe', elev: 2038, lat: 47.07149, lon: 10.76282 },
  ],
  bounds: [[10.376, 46.933], [10.8, 47.175]],
  places: [
    { name: 'Serfaus', lat: 47.0375, lon: 10.6103, z: 1434, kind: 'village' },
    { name: 'Fiss', lat: 47.0544, lon: 10.631, z: 1358, kind: 'village' },
    { name: 'Alpkopf', lat: 47.0361, lon: 10.5707, z: 2022, kind: 'peak' },
  ],
};

export const MF = null;
export const cams = () => [];
