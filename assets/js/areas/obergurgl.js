// Obergurgl-Hochgurgl (Tyrol, Austria): written by .work/at/austria20.mjs (2026-12-10) from a hand-written spec
// (rough box, sectors, villages, operator, neighbours) and open lookups: box and lift tops from OpenStreetMap, village
// positions from OSM place nodes, elevations BEV ALS DTM, GeoSphere Austria stations (recent temperature and snow depth
// checked), EAWS micro-region of the avalanche bulletin at the village.
export const DOMAIN = { id: 'obergurgl', name: 'Obergurgl-Hochgurgl', country: 'AT', region: { fr: 'Tyrol, Autriche', en: 'Tyrol, Austria' },
  at: { fr: 'à Obergurgl-Hochgurgl', en: 'at Obergurgl-Hochgurgl' }, of: { fr: 'd’Obergurgl-Hochgurgl', en: 'of Obergurgl-Hochgurgl' }, mapLabel: 'Relief d’Obergurgl-Hochgurgl',
  credits: { fr: 'Stations <a href="https://data.hub.geosphere.at/" target="_blank" rel="noopener">GeoSphere Austria</a>, données ouvertes · <a href="https://data.tirol.gv.at/" target="_blank" rel="noopener">Datenquelle: Land Tirol - data.tirol.gv.at</a> (CC BY 4.0)',
    en: '<a href="https://data.hub.geosphere.at/" target="_blank" rel="noopener">GeoSphere Austria</a> stations, open data · <a href="https://data.tirol.gv.at/" target="_blank" rel="noopener">Datenquelle: Land Tirol - data.tirol.gv.at</a> (CC BY 4.0)' },
  // box of the OpenStreetMap runs and lifts (0.5-99.5 % of their vertices, +800 m)
  bbox: { s: 46.841, w: 11.009, n: 46.91, e: 11.092 },
  snowAoi: [11.009, 46.841, 11.092, 46.91],
  // no resort report: Austria has no open resort snow-report feed
  runs: {
    KEEP: {},
    // neighbouring ski areas whose OSM outline lies inside the box
    OTHER_AREAS: /sölden|vent|timmelsjoch/i,
    EXCLUDE_NAMES: /(?!)/, // keep unnamed OSM runs: shown as links
    SECTOR_OF: {},
    RESORTS: [
      { id: 'obergurgl', name: 'Obergurgl', ref: [11.02, 46.86], village: [11.0282, 46.8712] },
      { id: 'hochgurgl', name: 'Hochgurgl', ref: [11.06, 46.88], village: [11.0514, 46.8999] },
    ],
    OFFICIAL: null, // no Lumiplan map in Austria: OpenStreetMap alone
    MELT_POINT: [11.051, 46.876],
  },
  runsApp: {
    unit: 'sector', center: [11.051, 46.876], zoom: 12.6,
    official: { open: 'https://www.gurgl.com/en/live-information/status?card=lifts', url: 'https://www.obergurgl.com/', host: 'obergurgl.com', of: { fr: 'd’Obergurgl-Hochgurgl', en: 'Obergurgl-Hochgurgl' } },
    short: {obergurgl:'Obergurgl',hochgurgl:'Hochgurgl'},
    kicker: { fr: 'Obergurgl-Hochgurgl en chiffres', en: 'Obergurgl-Hochgurgl in numbers' },
    lead: { fr: 'Longueur, dénivelé, pente, soleil, neige : chaque piste d’Obergurgl-Hochgurgl, calculée à partir du relief laser ALS du BEV et de la carte OpenStreetMap. Touchez une piste sur la carte pour ouvrir sa fiche.',
      en: 'Length, drop, slope, sun, snow: every run of Obergurgl-Hochgurgl, computed from the BEV’s ALS laser terrain and the OpenStreetMap map. Tap a run on the map to open its card.' },
    unitsNote: { fr: 'Obergurgl et Hochgurgl', en: 'Obergurgl and Hochgurgl' },
    weather: { fr: 'Neige & météo à Obergurgl-Hochgurgl', en: 'Snow & weather at Obergurgl-Hochgurgl' },
    calib: { fr: 'calée sur Les Sybelles (même méthode)', en: 'calibrated on Les Sybelles (same method)' },
  },
};

const st = (src, id, name, elev, lat, lon, kind, at, of, short) => ({ src, id, name, short: short || name, elev, lat, lon, kind, at, of });
// nivo: GeoSphere Pitztaler Gletscher (2864 m, 14.2 km from the box centre); auto: GeoSphere Obergurgl (1941 m, 0.6 km from the village)
const NIVO = st('geosphere', '184', 'Pitztaler Gletscher', 2864, 46.9271, 10.8791, 'nivo', { fr: 'à Pitztaler Gletscher', en: 'at Pitztaler Gletscher' }, { fr: 'de Pitztaler Gletscher', en: 'of Pitztaler Gletscher' });
const AUTO = st('geosphere', '66', 'Obergurgl', 1941, 46.8669, 11.0244, 'auto', { fr: 'à Obergurgl', en: 'at Obergurgl' }, { fr: 'd’Obergurgl', en: 'of Obergurgl' });

export const RESORTS = {
  'obergurgl': {
    id: 'obergurgl', name: 'Obergurgl-Hochgurgl', app: 'Obergurgl-Hochgurgl Météo',
    at: { fr: 'à Obergurgl-Hochgurgl', en: 'at Obergurgl-Hochgurgl' }, of: { fr: 'd’Obergurgl-Hochgurgl', en: 'of Obergurgl-Hochgurgl' },
    region: { fr: 'Tyrol, Autriche', en: 'Tyrol, Austria' },
    nivo: NIVO, auto: AUTO, stations: [NIVO, AUTO],
    lat: 46.8712, lon: 11.0282, elev: 1924,
    base: { z: 1924, name: 'Obergurgl' },
    top: { z: 3024, at: [46.8803, 11.0838], name: 'Hinterer Wurmkogel' },
    low: { z: 1924, name: 'Obergurgl' },
    levels: [
      { z: 1924, fr: 'Obergurgl', en: 'Obergurgl' },
      { z: 2772, fr: 'Vorderer Wurmkogel', en: 'Vorderer Wurmkogel' },
      { z: 3024, fr: 'Hinterer Wurmkogel', en: 'Hinterer Wurmkogel' },
    ],
    map: { center: [11.051, 46.876], zoom: 12.5 },
    resortPage: { fr: 'https://www.obergurgl.com/', en: 'https://www.obergurgl.com/' },
    // EAWS avalanche bulletin (Lawinenwarndienst Tirol), micro-region AT-07-21 "Gurgler Gruppe" at the village
    ava: { fr: 'région Gurgler Gruppe', en: 'Gurgler Gruppe region', region: 'AT-07-21', provider: 'eaws', service: 'Lawinenwarndienst Tirol', url: 'https://lawinen.report/' },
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
    { src: 'tirol', id: 'obergurgl_sonn', name: 'Sonnbergalm', elev: 2529, lat: 46.87435, lon: 11.01038 },
    { src: 'tirol', id: 'rosskar', name: 'Rosskar', elev: 2680, lat: 46.85953, lon: 11.04419 },
    { src: 'tirol', id: 'vorderegg', name: 'Vorderegg', elev: 2200, lat: 46.8736, lon: 10.9211 },
    { src: 'tirol', id: 'soelden_hd', name: 'Sölden', elev: 1382, lat: 46.96149, lon: 11.01289 },
    { src: 'tirol', id: 'bartigesboedele', name: 'Bartiges Bödele', elev: 2104, lat: 46.96193, lon: 10.98346 },
    { src: 'tirol', id: 'giggijoch', name: 'Giggijoch', elev: 2532, lat: 46.97298, lon: 10.96699 },
  ],
  bounds: [[10.889, 46.761], [11.212, 46.99]],
  places: [
    { name: 'Obergurgl', lat: 46.8712, lon: 11.0282, z: 1924, kind: 'village' },
    { name: 'Hochgurgl', lat: 46.8999, lon: 11.0514, z: 2135, kind: 'village' },
    { name: 'Vorderer Wurmkogel', lat: 46.8856, lon: 11.0668, z: 2772, kind: 'hamlet' },
    { name: 'Hinterer Wurmkogel', lat: 46.8803, lon: 11.0838, z: 3024, kind: 'peak' },
  ],
};

export const MF = null;
export const cams = () => [];
