// Sölden (Tyrol, Austria): written by .work/at/austria20.mjs (2026-12-09) from a hand-written spec
// (rough box, sectors, villages, operator, neighbours) and open lookups: box and lift tops from OpenStreetMap, village
// positions from OSM place nodes, elevations BEV ALS DTM, GeoSphere Austria stations (recent temperature and snow depth
// checked), EAWS micro-region of the avalanche bulletin at the village.
export const DOMAIN = { id: 'soelden', name: 'Sölden', country: 'AT', region: { fr: 'Tyrol, Autriche', en: 'Tyrol, Austria' },
  at: { fr: 'à Sölden', en: 'at Sölden' }, of: { fr: 'de Sölden', en: 'of Sölden' }, mapLabel: 'Relief de Sölden',
  credits: { fr: 'Stations <a href="https://data.hub.geosphere.at/" target="_blank" rel="noopener">GeoSphere Austria</a>, données ouvertes · <a href="https://data.tirol.gv.at/" target="_blank" rel="noopener">Datenquelle: Land Tirol - data.tirol.gv.at</a> (CC BY 4.0)',
    en: '<a href="https://data.hub.geosphere.at/" target="_blank" rel="noopener">GeoSphere Austria</a> stations, open data · <a href="https://data.tirol.gv.at/" target="_blank" rel="noopener">Datenquelle: Land Tirol - data.tirol.gv.at</a> (CC BY 4.0)' },
  // box of the OpenStreetMap runs and lifts (0.5-99.5 % of their vertices, +800 m), widened to every built run (+0.005°)
  bbox: { s: 46.88, w: 10.871, n: 46.987, e: 11.083 },
  snowAoi: [10.871, 46.88, 11.083, 46.987],
  // no resort report: Austria has no open resort snow-report feed
  runs: {
    KEEP: {},
    // neighbouring ski areas whose OSM outline lies inside the box
    OTHER_AREAS: /vent|obergurgl|hochgurgl/i,
    EXCLUDE_NAMES: /(?!)/, // keep unnamed OSM runs: shown as links
    SECTOR_OF: {},
    RESORTS: [
      { id: 'soelden', name: 'Giggijoch – Gaislachkogl', ref: [10.98, 46.96], village: [11.0073, 46.9666] },
      { id: 'gletscher', name: 'Rettenbach – Tiefenbach (glacier)', ref: [10.93, 46.92], village: [11.0073, 46.9666] },
    ],
    OFFICIAL: null, // no Lumiplan map in Austria: OpenStreetMap alone
    MELT_POINT: [10.985, 46.934],
  },
  runsApp: {
    unit: 'sector', center: [10.985, 46.934], zoom: 11.9,
    official: { open: 'https://www.soelden.com/en/live-information/status?card=lifts', url: 'https://www.soelden.com/', host: 'soelden.com', of: { fr: 'de Sölden', en: 'Sölden' } },
    short: {soelden:'Giggijoch',gletscher:'Rettenbach'},
    kicker: { fr: 'Sölden en chiffres', en: 'Sölden in numbers' },
    lead: { fr: 'Longueur, dénivelé, pente, soleil, neige : chaque piste de Sölden, calculée à partir du relief laser ALS du BEV et de la carte OpenStreetMap. Touchez une piste sur la carte pour ouvrir sa fiche.',
      en: 'Length, drop, slope, sun, snow: every run of Sölden, computed from the BEV’s ALS laser terrain and the OpenStreetMap map. Tap a run on the map to open its card.' },
    unitsNote: { fr: 'Giggijoch – Gaislachkogl et Rettenbach – Tiefenbach (glacier)', en: 'Giggijoch – Gaislachkogl and Rettenbach – Tiefenbach (glacier)' },
    weather: { fr: 'Neige & météo à Sölden', en: 'Snow & weather at Sölden' },
    calib: { fr: 'calée sur Les Sybelles (même méthode)', en: 'calibrated on Les Sybelles (same method)' },
  },
};

const st = (src, id, name, elev, lat, lon, kind, at, of, short) => ({ src, id, name, short: short || name, elev, lat, lon, kind, at, of });
// nivo: GeoSphere Pitztaler Gletscher (2864 m, 8.1 km from the box centre); auto: GeoSphere Obergurgl (1941 m, 11.2 km from the village)
const NIVO = st('geosphere', '184', 'Pitztaler Gletscher', 2864, 46.9271, 10.8791, 'nivo', { fr: 'à Pitztaler Gletscher', en: 'at Pitztaler Gletscher' }, { fr: 'de Pitztaler Gletscher', en: 'of Pitztaler Gletscher' });
const AUTO = st('geosphere', '17301', 'Obergurgl', 1941, 46.8669, 11.0244, 'auto', { fr: 'à Obergurgl', en: 'at Obergurgl' }, { fr: 'd’Obergurgl', en: 'of Obergurgl' });

export const RESORTS = {
  'soelden': {
    id: 'soelden', name: 'Sölden', app: 'Sölden Météo',
    at: { fr: 'à Sölden', en: 'at Sölden' }, of: { fr: 'de Sölden', en: 'of Sölden' },
    region: { fr: 'Tyrol, Autriche', en: 'Tyrol, Austria' },
    nivo: NIVO, auto: AUTO, stations: [NIVO, AUTO],
    lat: 46.9666, lon: 11.0073, elev: 1350,
    base: { z: 1350, name: 'Sölden' },
    top: { z: 3265, at: [46.9191, 10.9189], name: 'Mutkogl' },
    low: { z: 1350, name: 'Sölden' },
    levels: [
      { z: 1350, fr: 'Sölden', en: 'Sölden' },
      { z: 2082, fr: 'Hochsölden', en: 'Hochsölden' },
      { z: 2772, fr: 'Vorderer Wurmkogel', en: 'Vorderer Wurmkogel' },
      { z: 3265, fr: 'Mutkogl', en: 'Mutkogl' },
    ],
    map: { center: [10.985, 46.934], zoom: 11.8 },
    resortPage: { fr: 'https://www.soelden.com/', en: 'https://www.soelden.com/' },
    // EAWS avalanche bulletin (Lawinenwarndienst Tirol), micro-region AT-07-20 "Weißkugelgruppe" at the village
    ava: { fr: 'région Weißkugelgruppe', en: 'Weißkugelgruppe region', region: 'AT-07-20', provider: 'eaws', service: 'Lawinenwarndienst Tirol', url: 'https://lawinen.report/' },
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
    { src: 'tirol', id: 'soelden_hd', name: 'Sölden', elev: 1382, lat: 46.96149, lon: 11.01289 },
    { src: 'tirol', id: 'bartigesboedele', name: 'Bartiges Bödele', elev: 2104, lat: 46.96193, lon: 10.98346 },
    { src: 'tirol', id: 'giggijoch', name: 'Giggijoch', elev: 2532, lat: 46.97298, lon: 10.96699 },
    { src: 'tirol', id: 'stubaiergletscher', name: 'Eissee', elev: 2620, lat: 46.99483, lon: 11.11977 },
    { src: 'tirol', id: 'obergurgl_sonn', name: 'Sonnbergalm', elev: 2529, lat: 46.87435, lon: 11.01038 },
    { src: 'tirol', id: 'dresdnerhuette', name: 'Dresdner Hütte', elev: 2290, lat: 46.99698, lon: 11.13959 },
    { src: 'tirol', id: 'gries_im_sulztal', name: 'Gries im Sulztal', elev: 1585, lat: 47.07098, lon: 11.02388 },
    { src: 'tirol', id: 'rifflsee', name: 'Rifflsee Talstation Grubenkopf', elev: 2227, lat: 46.96259, lon: 10.85202 },
  ],
  bounds: [[10.751, 46.8], [11.203, 47.067]],
  places: [
    { name: 'Sölden', lat: 46.9666, lon: 11.0073, z: 1350, kind: 'village' },
    { name: 'Hochsölden', lat: 46.9763, lon: 10.9827, z: 2082, kind: 'hamlet' },
    { name: 'Vorderer Wurmkogel', lat: 46.8856, lon: 11.0668, z: 2772, kind: 'hamlet' },
    { name: 'Mutkogl', lat: 46.9191, lon: 10.9189, z: 3265, kind: 'peak' },
  ],
};

export const MF = null;
export const cams = () => [];
