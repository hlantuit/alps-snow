// Schladming 4-Berge (Styria, Austria): written by .work/at/austria20.mjs (2026-12-09) from a hand-written spec
// (rough box, sectors, villages, operator, neighbours) and open lookups: box and lift tops from OpenStreetMap, village
// positions from OSM place nodes, elevations BEV ALS DTM, GeoSphere Austria stations (recent temperature and snow depth
// checked), EAWS micro-region of the avalanche bulletin at the village.
export const DOMAIN = { id: 'schladming', name: 'Schladming 4-Berge', country: 'AT', region: { fr: 'Styrie, Autriche', en: 'Styria, Austria' },
  at: { fr: 'à Schladming 4-Berge', en: 'at Schladming 4-Berge' }, of: { fr: 'de Schladming 4-Berge', en: 'of Schladming 4-Berge' }, mapLabel: 'Relief de Schladming 4-Berge',
  credits: { fr: 'Stations <a href="https://data.hub.geosphere.at/" target="_blank" rel="noopener">GeoSphere Austria</a>, données ouvertes',
    en: '<a href="https://data.hub.geosphere.at/" target="_blank" rel="noopener">GeoSphere Austria</a> stations, open data' },
  // box of the OpenStreetMap runs and lifts (0.5-99.5 % of their vertices, +800 m)
  bbox: { s: 47.35, w: 13.58, n: 47.415, e: 13.796 },
  snowAoi: [13.58, 47.35, 13.796, 47.415],
  // no resort report: Austria has no open resort snow-report feed
  runs: {
    KEEP: {},
    // neighbouring ski areas whose OSM outline lies inside the box
    OTHER_AREAS: /ramsau|rittisberg|galsterberg|fageralm/i,
    EXCLUDE_NAMES: /(?!)/, // keep unnamed OSM runs: shown as links
    SECTOR_OF: {},
    RESORTS: [
      { id: 'planai', name: 'Planai', ref: [13.69, 47.37], village: [13.6868, 47.394] },
      { id: 'hochwurzen', name: 'Hochwurzen', ref: [13.64, 47.36], village: [13.6685, 47.3827] },
      { id: 'hauser-kaibling', name: 'Hauser Kaibling', ref: [13.77, 47.39], village: [13.7676, 47.4102] },
      { id: 'reiteralm', name: 'Reiteralm', ref: [13.59, 47.37], village: [13.6127, 47.3893] },
    ],
    OFFICIAL: null, // no Lumiplan map in Austria: OpenStreetMap alone
    MELT_POINT: [13.688, 47.383],
  },
  runsApp: {
    unit: 'sector', center: [13.688, 47.383], zoom: 11.5,
    official: { open: 'https://www.schladming-dachstein.at/en/activities/skiing/open-slopes-facilities', url: 'https://www.schladming-dachstein.at/', host: 'schladming-dachstein.at', of: { fr: 'de Schladming 4-Berge', en: 'Schladming 4-Berge' } },
    short: {planai:'Planai',hochwurzen:'Hochwurzen','hauser-kaibling':'Hauser Kaibling',reiteralm:'Reiteralm'},
    kicker: { fr: 'Schladming 4-Berge en chiffres', en: 'Schladming 4-Berge in numbers' },
    lead: { fr: 'Longueur, dénivelé, pente, soleil, neige : chaque piste de Schladming 4-Berge, calculée à partir du relief laser ALS du BEV et de la carte OpenStreetMap. Touchez une piste sur la carte pour ouvrir sa fiche.',
      en: 'Length, drop, slope, sun, snow: every run of Schladming 4-Berge, computed from the BEV’s ALS laser terrain and the OpenStreetMap map. Tap a run on the map to open its card.' },
    unitsNote: { fr: 'Planai, Hochwurzen, Hauser Kaibling et Reiteralm', en: 'Planai, Hochwurzen, Hauser Kaibling and Reiteralm' },
    weather: { fr: 'Neige & météo à Schladming 4-Berge', en: 'Snow & weather at Schladming 4-Berge' },
    calib: { fr: 'calée sur Les Sybelles (même méthode)', en: 'calibrated on Les Sybelles (same method)' },
  },
};

const st = (src, id, name, elev, lat, lon, kind, at, of, short) => ({ src, id, name, short: short || name, elev, lat, lon, kind, at, of });
// nivo: GeoSphere Ramsau am Dachstein (1207 m, 6.2 km from the box centre); auto: GeoSphere Ramsau am Dachstein (1207 m, 5.3 km from the village)
const NIVO = st('geosphere', '179', 'Ramsau am Dachstein', 1207, 47.4251, 13.6343, 'nivo', { fr: 'à Ramsau am Dachstein', en: 'at Ramsau am Dachstein' }, { fr: 'de Ramsau am Dachstein', en: 'of Ramsau am Dachstein' });
const AUTO = st('geosphere', '179', 'Ramsau am Dachstein', 1207, 47.4251, 13.6343, 'auto', { fr: 'à Ramsau am Dachstein', en: 'at Ramsau am Dachstein' }, { fr: 'de Ramsau am Dachstein', en: 'of Ramsau am Dachstein' });

export const RESORTS = {
  'schladming': {
    id: 'schladming', name: 'Schladming 4-Berge', app: 'Schladming 4-Berge Météo',
    at: { fr: 'à Schladming 4-Berge', en: 'at Schladming 4-Berge' }, of: { fr: 'de Schladming 4-Berge', en: 'of Schladming 4-Berge' },
    region: { fr: 'Styrie, Autriche', en: 'Styria, Austria' },
    nivo: NIVO, auto: AUTO, stations: [AUTO],
    lat: 47.394, lon: 13.6868, elev: 734,
    base: { z: 734, name: 'Schladming' },
    top: { z: 2004, at: [47.3738, 13.7784], name: 'Hauser Kaibling' },
    low: { z: 734, name: 'Schladming' },
    levels: [
      { z: 734, fr: 'Schladming', en: 'Schladming' },
      { z: 1758, fr: 'Planai', en: 'Planai' },
      { z: 2004, fr: 'Hauser Kaibling', en: 'Hauser Kaibling' },
    ],
    map: { center: [13.688, 47.383], zoom: 11.4 },
    resortPage: { fr: 'https://www.schladming-dachstein.at/', en: 'https://www.schladming-dachstein.at/' },
    // EAWS avalanche bulletin (Lawinenwarndienst Steiermark), micro-region AT-06-04-01 "Schladminger Tauern Nord" at the village
    ava: { fr: 'région Schladminger Tauern Nord', en: 'Schladminger Tauern Nord region', region: 'AT-06-04-01', provider: 'eaws', service: 'Lawinenwarndienst Steiermark', url: 'https://www.lawine-steiermark.at/' },
    avaMassif: null,
    dataDir: '',
  },
};

export const COMMON = {
  nivo: NIVO, auto: AUTO,
  stations: [AUTO],
  // snow-depth stations for the snowpack calibration
  snowStations: [
    { src: 'geosphere', id: '179', name: 'Ramsau am Dachstein', elev: 1207, lat: 47.4251, lon: 13.6343 },
    { src: 'geosphere', id: '12711', name: 'Ramsau am Dachstein', elev: 1207, lat: 47.4251, lon: 13.6343 },
    { src: 'geosphere', id: '73', name: 'Radstadt-Tandalier', elev: 835, lat: 47.38, lon: 13.4408 },
    { src: 'geosphere', id: '12616', name: 'Radstadt-Tandalier', elev: 835, lat: 47.38, lon: 13.4408 },
    { src: 'geosphere', id: '12721', name: 'Dachstein-Schladminger Gletscher', elev: 2520, lat: 47.4744, lon: 13.6325 },
  ],
  bounds: [[13.46, 47.27], [13.916, 47.495]],
  places: [
    { name: 'Schladming', lat: 47.394, lon: 13.6868, z: 734, kind: 'village' },
    { name: 'Rohrmoos', lat: 47.3827, lon: 13.6685, z: 987, kind: 'village' },
    { name: 'Haus', lat: 47.4102, lon: 13.7676, z: 760, kind: 'village' },
    { name: 'Pichl', lat: 47.3893, lon: 13.6127, z: 772, kind: 'village' },
    { name: 'Planai', lat: 47.375, lon: 13.724, z: 1758, kind: 'hamlet' },
    { name: 'Hauser Kaibling', lat: 47.3738, lon: 13.7784, z: 2004, kind: 'peak' },
  ],
};

export const MF = null;
export const cams = () => [];
