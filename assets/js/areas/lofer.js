// Almenwelt Lofer (Salzburg, Austria): written by .work/at/austria20.mjs (2026-12-15) from a hand-written spec
// (rough box, sectors, villages, operator, neighbours) and open lookups: box and lift tops from OpenStreetMap, village
// positions from OSM place nodes, elevations BEV ALS DTM, GeoSphere Austria stations (recent temperature and snow depth
// checked), EAWS micro-region of the avalanche bulletin at the village.
export const DOMAIN = { id: 'lofer', name: 'Almenwelt Lofer', country: 'AT', region: { fr: 'Salzbourg, Autriche', en: 'Salzburg, Austria' },
  at: { fr: 'à Almenwelt Lofer', en: 'at Almenwelt Lofer' }, of: { fr: 'd’Almenwelt Lofer', en: 'of Almenwelt Lofer' }, mapLabel: 'Relief d’Almenwelt Lofer',
  credits: { fr: 'Stations <a href="https://data.hub.geosphere.at/" target="_blank" rel="noopener">GeoSphere Austria</a>, données ouvertes',
    en: '<a href="https://data.hub.geosphere.at/" target="_blank" rel="noopener">GeoSphere Austria</a> stations, open data' },
  // box of the OpenStreetMap runs and lifts (0.5-99.5 % of their vertices, +800 m)
  bbox: { s: 47.579, w: 12.628, n: 47.622, e: 12.701 },
  snowAoi: [12.628, 47.579, 12.701, 47.622],
  // no resort report: Austria has no open resort snow-report feed
  runs: {
    KEEP: {},
    // neighbouring ski areas whose OSM outline lies inside the box
    OTHER_AREAS: /steinplatte|winklmoos|waidring|heutal|st. martin/i,
    EXCLUDE_NAMES: /(?!)/, // keep unnamed OSM runs: shown as links
    SECTOR_OF: {},
    RESORTS: [
      { id: 'lofer', name: 'Almenwelt Lofer', ref: [12.66, 47.6], village: [12.6934, 47.5867] },
    ],
    OFFICIAL: null, // no Lumiplan map in Austria: OpenStreetMap alone
    MELT_POINT: [12.665, 47.601],
  },
  runsApp: {
    unit: 'sector', center: [12.665, 47.601], zoom: 13.1,
    official: { open: 'https://www.skialm-lofer.com/de/informationen/liftanlagen', url: 'https://www.skialm-lofer.com/', host: 'skialm-lofer.com', of: { fr: 'd’Almenwelt Lofer', en: 'Almenwelt Lofer' } },
    short: {lofer:'Almenwelt Lofer'},
    kicker: { fr: 'Almenwelt Lofer en chiffres', en: 'Almenwelt Lofer in numbers' },
    lead: { fr: 'Longueur, dénivelé, pente, soleil, neige : chaque piste d’Almenwelt Lofer, calculée à partir du relief laser ALS du BEV et de la carte OpenStreetMap. Touchez une piste sur la carte pour ouvrir sa fiche.',
      en: 'Length, drop, slope, sun, snow: every run of Almenwelt Lofer, computed from the BEV’s ALS laser terrain and the OpenStreetMap map. Tap a run on the map to open its card.' },
    unitsNote: { fr: 'Almenwelt Lofer', en: 'Almenwelt Lofer' },
    weather: { fr: 'Neige & météo à Almenwelt Lofer', en: 'Snow & weather at Almenwelt Lofer' },
    calib: { fr: 'calée sur Les Sybelles (même méthode)', en: 'calibrated on Les Sybelles (same method)' },
  },
};

const st = (src, id, name, elev, lat, lon, kind, at, of, short) => ({ src, id, name, short: short || name, elev, lat, lon, kind, at, of });
// nivo: GeoSphere Lofer Ort (622 m, 2.9 km from the box centre); auto: GeoSphere Lofer Ort (622 m, 0.3 km from the village)
const NIVO = st('geosphere', '129', 'Lofer Ort', 622, 47.5844, 12.6953, 'nivo', { fr: 'à Lofer Ort', en: 'at Lofer Ort' }, { fr: 'de Lofer Ort', en: 'of Lofer Ort' });
const AUTO = st('geosphere', '129', 'Lofer Ort', 622, 47.5844, 12.6953, 'auto', { fr: 'à Lofer Ort', en: 'at Lofer Ort' }, { fr: 'de Lofer Ort', en: 'of Lofer Ort' });

export const RESORTS = {
  'lofer': {
    id: 'lofer', name: 'Almenwelt Lofer', app: 'Almenwelt Lofer Météo',
    at: { fr: 'à Almenwelt Lofer', en: 'at Almenwelt Lofer' }, of: { fr: 'd’Almenwelt Lofer', en: 'of Almenwelt Lofer' },
    region: { fr: 'Salzbourg, Autriche', en: 'Salzburg, Austria' },
    nivo: NIVO, auto: AUTO, stations: [AUTO],
    lat: 47.5867, lon: 12.6934, elev: 625,
    base: { z: 625, name: 'Lofer' },
    top: { z: 1687, at: [47.5977, 12.6606], name: 'Grubhörndl' },
    low: { z: 625, name: 'Lofer' },
    levels: [
      { z: 625, fr: 'Lofer', en: 'Lofer' },
      { z: 1687, fr: 'Grubhörndl', en: 'Grubhörndl' },
    ],
    map: { center: [12.665, 47.601], zoom: 13 },
    resortPage: { fr: 'https://www.skialm-lofer.com/', en: 'https://www.skialm-lofer.com/' },
    // EAWS avalanche bulletin (Lawinenwarndienst Salzburg), micro-region AT-05-21 "Chiemgauer Alpen Süd" at the village
    ava: { fr: 'région Chiemgauer Alpen Süd', en: 'Chiemgauer Alpen Süd region', region: 'AT-05-21', provider: 'eaws', service: 'Lawinenwarndienst Salzburg', url: 'https://lawine.salzburg.at/' },
    avaMassif: null,
    dataDir: '',
  },
};

export const COMMON = {
  nivo: NIVO, auto: AUTO,
  stations: [AUTO],
  // snow-depth stations for the snowpack calibration
  snowStations: [
    { src: 'geosphere', id: '129', name: 'Lofer Ort', elev: 622, lat: 47.5844, lon: 12.6953 },
    { src: 'geosphere', id: '178', name: 'Hochfilzen', elev: 971, lat: 47.47, lon: 12.625 },
  ],
  bounds: [[12.508, 47.499], [12.821, 47.702]],
  places: [
    { name: 'Lofer', lat: 47.5867, lon: 12.6934, z: 625, kind: 'village' },
    { name: 'Grubhörndl', lat: 47.5977, lon: 12.6606, z: 1687, kind: 'peak' },
  ],
};

export const MF = null;
export const cams = () => [];
