// See im Paznaun (Tyrol, Austria): written by .work/at/austria20.mjs (2026-12-12) from a hand-written spec
// (rough box, sectors, villages, operator, neighbours) and open lookups: box and lift tops from OpenStreetMap, village
// positions from OSM place nodes, elevations BEV ALS DTM, GeoSphere Austria stations (recent temperature and snow depth
// checked), EAWS micro-region of the avalanche bulletin at the village.
export const DOMAIN = { id: 'see-paznaun', name: 'See im Paznaun', country: 'AT', region: { fr: 'Tyrol, Autriche', en: 'Tyrol, Austria' },
  at: { fr: 'à See im Paznaun', en: 'at See im Paznaun' }, of: { fr: 'de See im Paznaun', en: 'of See im Paznaun' }, mapLabel: 'Relief de See im Paznaun',
  credits: { fr: 'Stations <a href="https://data.hub.geosphere.at/" target="_blank" rel="noopener">GeoSphere Austria</a> et <a href="https://www.slf.ch/" target="_blank" rel="noopener">SLF</a>, données ouvertes · <a href="https://data.tirol.gv.at/" target="_blank" rel="noopener">Datenquelle: Land Tirol - data.tirol.gv.at</a> (CC BY 4.0)',
    en: '<a href="https://data.hub.geosphere.at/" target="_blank" rel="noopener">GeoSphere Austria</a> and <a href="https://www.slf.ch/" target="_blank" rel="noopener">SLF</a> stations, open data · <a href="https://data.tirol.gv.at/" target="_blank" rel="noopener">Datenquelle: Land Tirol - data.tirol.gv.at</a> (CC BY 4.0)' },
  // box of the OpenStreetMap runs and lifts (0.5-99.5 % of their vertices, +800 m)
  bbox: { s: 47.04, w: 10.442, n: 47.091, e: 10.53 },
  snowAoi: [10.442, 47.04, 10.53, 47.091],
  // no resort report: Austria has no open resort snow-report feed
  runs: {
    KEEP: {},
    // neighbouring ski areas whose OSM outline lies inside the box
    OTHER_AREAS: /ischgl|kappl|galtür|silvretta/i,
    EXCLUDE_NAMES: /(?!)/, // keep unnamed OSM runs: shown as links
    SECTOR_OF: {},
    RESORTS: [
      { id: 'see', name: 'See – Medrigjoch', ref: [10.48, 47.07], village: [10.4667, 47.0833] },
    ],
    OFFICIAL: null, // no Lumiplan map in Austria: OpenStreetMap alone
    MELT_POINT: [10.486, 47.066],
  },
  runsApp: {
    unit: 'sector', center: [10.486, 47.066], zoom: 12.8,
    official: { open: 'https://www.kappl-see.com/de/winter/skigebiet/geoeffnete-anlagen', url: 'https://www.see.at/', host: 'see.at', of: { fr: 'de See im Paznaun', en: 'See im Paznaun' } },
    short: {see:'See'},
    kicker: { fr: 'See im Paznaun en chiffres', en: 'See im Paznaun in numbers' },
    lead: { fr: 'Longueur, dénivelé, pente, soleil, neige : chaque piste de See im Paznaun, calculée à partir du relief laser ALS du BEV et de la carte OpenStreetMap. Touchez une piste sur la carte pour ouvrir sa fiche.',
      en: 'Length, drop, slope, sun, snow: every run of See im Paznaun, computed from the BEV’s ALS laser terrain and the OpenStreetMap map. Tap a run on the map to open its card.' },
    unitsNote: { fr: 'See – Medrigjoch', en: 'See – Medrigjoch' },
    weather: { fr: 'Neige & météo à See im Paznaun', en: 'Snow & weather at See im Paznaun' },
    calib: { fr: 'calée sur Les Sybelles (même méthode)', en: 'calibrated on Les Sybelles (same method)' },
  },
};

const st = (src, id, name, elev, lat, lon, kind, at, of, short) => ({ src, id, name, short: short || name, elev, lat, lon, kind, at, of });
// nivo: GeoSphere St.Anton am Arlberg (1304 m, 18.1 km from the box centre); auto: GeoSphere Landeck (796 m, 9.7 km from the village)
const NIVO = st('geosphere', '119', 'St.Anton am Arlberg', 1304, 47.1314, 10.2667, 'nivo', { fr: 'à St.Anton am Arlberg', en: 'at St.Anton am Arlberg' }, { fr: 'de St.Anton am Arlberg', en: 'of St.Anton am Arlberg' });
const AUTO = st('geosphere', '50', 'Landeck', 796, 47.1403, 10.5636, 'auto', { fr: 'à Landeck', en: 'at Landeck' }, { fr: 'de Landeck', en: 'of Landeck' });

export const RESORTS = {
  'see-paznaun': {
    id: 'see-paznaun', name: 'See im Paznaun', app: 'See im Paznaun Météo',
    at: { fr: 'à See im Paznaun', en: 'at See im Paznaun' }, of: { fr: 'de See im Paznaun', en: 'of See im Paznaun' },
    region: { fr: 'Tyrol, Autriche', en: 'Tyrol, Austria' },
    nivo: NIVO, auto: AUTO, stations: [NIVO, AUTO],
    lat: 47.0833, lon: 10.4667, elev: 1034,
    base: { z: 1034, name: 'See' },
    top: { z: 2566, at: [47.0569, 10.5045], name: 'Medrig' },
    low: { z: 1034, name: 'See' },
    levels: [
      { z: 1034, fr: 'See', en: 'See' },
      { z: 2566, fr: 'Medrig', en: 'Medrig' },
    ],
    map: { center: [10.486, 47.066], zoom: 12.7 },
    resortPage: { fr: 'https://www.see.at/', en: 'https://www.see.at/' },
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
    // across the border, where the nearest measurements are (the own country's stations are in another snow climate)
    { src: 'slf', id: 'SMN2', name: 'Ravaischer Salaas', elev: 2512, lat: 46.9564, lon: 10.3383 },
    { src: 'slf', id: 'VIN2', name: 'Alpetta', elev: 2729, lat: 46.9318, lon: 10.4428 },
    { src: 'geosphere', id: '119', name: 'St.Anton am Arlberg', elev: 1304, lat: 47.1314, lon: 10.2667 },
    { src: 'geosphere', id: '14302', name: 'St. Anton am Arlberg', elev: 1304, lat: 47.1314, lon: 10.2667 },
    { src: 'geosphere', id: '121', name: 'Nauders', elev: 1330, lat: 46.8911, lon: 10.4969 },
    { src: 'geosphere', id: '17102', name: 'Nauders', elev: 1330, lat: 46.8911, lon: 10.4969 },
    { src: 'geosphere', id: '50', name: 'Landeck', elev: 796, lat: 47.1403, lon: 10.5636 },
    { src: 'tirol', id: 'medrig', name: 'Medrig-Zeinis', elev: 1985, lat: 47.0725, lon: 10.4828 },
    { src: 'tirol', id: 'kappl_spidur_alpe', name: 'Kappl Spidur Alpe', elev: 2205, lat: 47.09232, lon: 10.4119 },
    { src: 'tirol', id: 'serfaus', name: 'Serfaus Masner', elev: 2491, lat: 47.02011, lon: 10.48848 },
    { src: 'tirol', id: 'dawinalpe', name: 'Dawinalpe', elev: 1910, lat: 47.15032, lon: 10.46235 },
    { src: 'tirol', id: 'fiss_urgtal', name: 'Fiss Urgtal', elev: 1855, lat: 47.0878, lon: 10.57313 },
    { src: 'tirol', id: 'plojen', name: 'Plojen', elev: 2065, lat: 47.0414, lon: 10.55877 },
    { src: 'tirol', id: 'fiss', name: 'Fiss', elev: 2097, lat: 47.06539, lon: 10.58465 },
    { src: 'tirol', id: 'dias', name: 'Dias', elev: 2380, lat: 47.07911, lon: 10.34524 },
  ],
  bounds: [[10.322, 46.96], [10.65, 47.171]],
  places: [
    { name: 'See', lat: 47.0833, lon: 10.4667, z: 1034, kind: 'village' },
    { name: 'Medrig', lat: 47.0569, lon: 10.5045, z: 2566, kind: 'peak' },
  ],
};

export const MF = null;
export const cams = () => [];
