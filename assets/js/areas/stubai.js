// Stubaier Gletscher (Tyrol, Austria): written by .work/at/austria20.mjs (2026-12-10) from a hand-written spec
// (rough box, sectors, villages, operator, neighbours) and open lookups: box and lift tops from OpenStreetMap, village
// positions from OSM place nodes, elevations BEV ALS DTM, GeoSphere Austria stations (recent temperature and snow depth
// checked), EAWS micro-region of the avalanche bulletin at the village.
export const DOMAIN = { id: 'stubai', name: 'Stubaier Gletscher', country: 'AT', region: { fr: 'Tyrol, Autriche', en: 'Tyrol, Austria' },
  at: { fr: 'à Stubaier Gletscher', en: 'at Stubaier Gletscher' }, of: { fr: 'de Stubaier Gletscher', en: 'of Stubaier Gletscher' }, mapLabel: 'Relief de Stubaier Gletscher',
  credits: { fr: 'Stations <a href="https://data.hub.geosphere.at/" target="_blank" rel="noopener">GeoSphere Austria</a>, données ouvertes · <a href="https://data.tirol.gv.at/" target="_blank" rel="noopener">Datenquelle: Land Tirol - data.tirol.gv.at</a> (CC BY 4.0)',
    en: '<a href="https://data.hub.geosphere.at/" target="_blank" rel="noopener">GeoSphere Austria</a> stations, open data · <a href="https://data.tirol.gv.at/" target="_blank" rel="noopener">Datenquelle: Land Tirol - data.tirol.gv.at</a> (CC BY 4.0)' },
  // box of the OpenStreetMap runs and lifts (0.5-99.5 % of their vertices, +800 m)
  bbox: { s: 46.95, w: 11.05, n: 47.021, e: 11.17 },
  snowAoi: [11.05, 46.95, 11.17, 47.021],
  // no resort report: Austria has no open resort snow-report feed
  runs: {
    KEEP: {},
    // neighbouring ski areas whose OSM outline lies inside the box
    OTHER_AREAS: /schlick|elfer|serles/i,
    EXCLUDE_NAMES: /(?!)/, // keep unnamed OSM runs: shown as links
    SECTOR_OF: {},
    RESORTS: [
      { id: 'stubai', name: 'Stubaier Gletscher', ref: [11.12, 46.99], village: [11.1538, 47.0114] },
    ],
    OFFICIAL: null, // no Lumiplan map in Austria: OpenStreetMap alone
    MELT_POINT: [11.11, 46.986],
  },
  runsApp: {
    unit: 'sector', center: [11.11, 46.986], zoom: 12.4,
    official: { open: 'https://www.stubaier-gletscher.com/stubai-live/geoeffnete-anlagen/', url: 'https://www.stubaier-gletscher.com/', host: 'stubaier-gletscher.com', of: { fr: 'de Stubaier Gletscher', en: 'Stubaier Gletscher' } },
    short: {stubai:'Stubaier Gletscher'},
    kicker: { fr: 'Stubaier Gletscher en chiffres', en: 'Stubaier Gletscher in numbers' },
    lead: { fr: 'Longueur, dénivelé, pente, soleil, neige : chaque piste de Stubaier Gletscher, calculée à partir du relief laser ALS du BEV et de la carte OpenStreetMap. Touchez une piste sur la carte pour ouvrir sa fiche.',
      en: 'Length, drop, slope, sun, snow: every run of Stubaier Gletscher, computed from the BEV’s ALS laser terrain and the OpenStreetMap map. Tap a run on the map to open its card.' },
    unitsNote: { fr: 'Stubaier Gletscher', en: 'Stubaier Gletscher' },
    weather: { fr: 'Neige & météo à Stubaier Gletscher', en: 'Snow & weather at Stubaier Gletscher' },
    calib: { fr: 'calée sur Les Sybelles (même méthode)', en: 'calibrated on Les Sybelles (same method)' },
  },
};

const st = (src, id, name, elev, lat, lon, kind, at, of, short) => ({ src, id, name, short: short || name, elev, lat, lon, kind, at, of });
// nivo: GeoSphere Pitztaler Gletscher (2864 m, 18.7 km from the box centre); auto: GeoSphere Obergurgl (1941 m, 18.8 km from the village)
const NIVO = st('geosphere', '184', 'Pitztaler Gletscher', 2864, 46.9271, 10.8791, 'nivo', { fr: 'à Pitztaler Gletscher', en: 'at Pitztaler Gletscher' }, { fr: 'de Pitztaler Gletscher', en: 'of Pitztaler Gletscher' });
const AUTO = st('geosphere', '66', 'Obergurgl', 1941, 46.8669, 11.0244, 'auto', { fr: 'à Obergurgl', en: 'at Obergurgl' }, { fr: 'd’Obergurgl', en: 'of Obergurgl' });

export const RESORTS = {
  'stubai': {
    id: 'stubai', name: 'Stubaier Gletscher', app: 'Stubaier Gletscher Météo',
    at: { fr: 'à Stubaier Gletscher', en: 'at Stubaier Gletscher' }, of: { fr: 'de Stubaier Gletscher', en: 'of Stubaier Gletscher' },
    region: { fr: 'Tyrol, Autriche', en: 'Tyrol, Austria' },
    nivo: NIVO, auto: AUTO, stations: [NIVO, AUTO],
    lat: 47.0114, lon: 11.1538, elev: 1747,
    base: { z: 1747, name: 'Mutterberg' },
    top: { z: 3208, at: [46.9806, 11.1043], name: 'Wildspitz' },
    low: { z: 1747, name: 'Mutterberg' },
    levels: [
      { z: 1747, fr: 'Mutterberg', en: 'Mutterberg' },
      { z: 2285, fr: 'Fernau', en: 'Fernau' },
      { z: 2880, fr: 'Eisgrat', en: 'Eisgrat' },
      { z: 3208, fr: 'Wildspitz', en: 'Wildspitz' },
    ],
    map: { center: [11.11, 46.986], zoom: 12.3 },
    resortPage: { fr: 'https://www.stubaier-gletscher.com/', en: 'https://www.stubaier-gletscher.com/' },
    // EAWS avalanche bulletin (Lawinenwarndienst Tirol), micro-region AT-07-22 "Stubaier Alpen Mitte" at the village
    ava: { fr: 'région Stubaier Alpen Mitte', en: 'Stubaier Alpen Mitte region', region: 'AT-07-22', provider: 'eaws', service: 'Lawinenwarndienst Tirol', url: 'https://lawinen.report/' },
    avaMassif: null,
    dataDir: '',
  },
};

export const COMMON = {
  nivo: NIVO, auto: AUTO,
  stations: [NIVO, AUTO],
  // snow-depth stations for the snowpack calibration
  snowStations: [
    { src: 'geosphere', id: '184', name: 'Pitztaler Gletscher', elev: 2864, lat: 46.9271, lon: 10.8791 },
    { src: 'geosphere', id: '17315', name: 'Pitztaler Gletscher', elev: 2864, lat: 46.9271, lon: 10.8791 },
    { src: 'geosphere', id: '14701', name: 'Neustift/Milders', elev: 1007, lat: 47.1028, lon: 11.2919 },
    { src: 'tirol', id: 'dresdnerhuette', name: 'Dresdner Hütte', elev: 2290, lat: 46.99698, lon: 11.13959 },
    { src: 'tirol', id: 'schoeckbichl', name: 'Schöckbichl', elev: 2520, lat: 47.02735, lon: 11.17816 },
    { src: 'tirol', id: 'stubaiergletscher', name: 'Eissee', elev: 2620, lat: 46.99483, lon: 11.11977 },
    { src: 'tirol', id: 'franz_senn_huette', name: 'Franz-Senn-Hütte Kl Horntal', elev: 2503, lat: 47.096, lon: 11.16239 },
    { src: 'tirol', id: 'gries_im_sulztal', name: 'Gries im Sulztal', elev: 1585, lat: 47.07098, lon: 11.02388 },
    { src: 'tirol', id: 'soelden_hd', name: 'Sölden', elev: 1382, lat: 46.96149, lon: 11.01289 },
    { src: 'tirol', id: 'elferspitze', name: 'Elferspitze', elev: 2142, lat: 47.07325, lon: 11.29091 },
    { src: 'tirol', id: 'breiter_grieskogel', name: 'Breiter Grieskogel', elev: 2385, lat: 47.08395, lon: 11.02738 },
  ],
  bounds: [[10.93, 46.87], [11.29, 47.101]],
  places: [
    { name: 'Mutterberg', lat: 47.0114, lon: 11.1538, z: 1747, kind: 'village' },
    { name: 'Fernau', lat: 46.997, lon: 11.141, z: 2285, kind: 'hamlet' },
    { name: 'Eisgrat', lat: 46.9872, lon: 11.115, z: 2880, kind: 'hamlet' },
    { name: 'Wildspitz', lat: 46.9806, lon: 11.1043, z: 3208, kind: 'peak' },
  ],
};

export const MF = null;
export const cams = () => [];
