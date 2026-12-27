// Wildkogel-Arena Neukirchen & Bramberg (Salzburg, Austria): written by .work/at/austria20.mjs (2026-12-10) from a hand-written spec
// (rough box, sectors, villages, operator, neighbours) and open lookups: box and lift tops from OpenStreetMap, village
// positions from OSM place nodes, elevations BEV ALS DTM, GeoSphere Austria stations (recent temperature and snow depth
// checked), EAWS micro-region of the avalanche bulletin at the village.
export const DOMAIN = { id: 'wildkogel', name: 'Wildkogel-Arena Neukirchen & Bramberg', country: 'AT', region: { fr: 'Salzbourg, Autriche', en: 'Salzburg, Austria' },
  at: { fr: 'à Wildkogel-Arena Neukirchen & Bramberg', en: 'at Wildkogel-Arena Neukirchen & Bramberg' }, of: { fr: 'de Wildkogel-Arena Neukirchen & Bramberg', en: 'of Wildkogel-Arena Neukirchen & Bramberg' }, mapLabel: 'Relief de Wildkogel-Arena Neukirchen & Bramberg',
  credits: { fr: 'Stations <a href="https://data.hub.geosphere.at/" target="_blank" rel="noopener">GeoSphere Austria</a>, données ouvertes',
    en: '<a href="https://data.hub.geosphere.at/" target="_blank" rel="noopener">GeoSphere Austria</a> stations, open data' },
  // box of the OpenStreetMap runs and lifts (0.5-99.5 % of their vertices, +800 m)
  bbox: { s: 47.239, w: 12.255, n: 47.31, e: 12.38 },
  snowAoi: [12.255, 47.239, 12.38, 47.31],
  // no resort report: Austria has no open resort snow-report feed
  runs: {
    KEEP: {},
    // neighbouring ski areas whose OSM outline lies inside the box
    OTHER_AREAS: /kitz|resterh|jochberg|pass thurn|zillertal|königsleiten|gerlos|hochkrimml/i,
    EXCLUDE_NAMES: /(?!)/, // keep unnamed OSM runs: shown as links
    SECTOR_OF: {},
    RESORTS: [
      { id: 'neukirchen', name: 'Neukirchen', ref: [12.28, 47.25], village: [12.2762, 47.2516] },
      { id: 'bramberg', name: 'Bramberg', ref: [12.33, 47.27], village: [12.3474, 47.2728] },
    ],
    OFFICIAL: null, // no Lumiplan map in Austria: OpenStreetMap alone
    MELT_POINT: [12.318, 47.275],
  },
  runsApp: {
    unit: 'sector', center: [12.318, 47.275], zoom: 12.3,
    official: { open: 'https://www.wildkogel-arena.at/de/bergbahnen-wildkogel/anlagen-pisten.html', url: 'https://www.wildkogel-arena.at/', host: 'wildkogel-arena.at', of: { fr: 'de Wildkogel-Arena Neukirchen & Bramberg', en: 'Wildkogel-Arena Neukirchen & Bramberg' } },
    short: {neukirchen:'Neukirchen',bramberg:'Bramberg'},
    kicker: { fr: 'Wildkogel-Arena Neukirchen & Bramberg en chiffres', en: 'Wildkogel-Arena Neukirchen & Bramberg in numbers' },
    lead: { fr: 'Longueur, dénivelé, pente, soleil, neige : chaque piste de Wildkogel-Arena Neukirchen & Bramberg, calculée à partir du relief laser ALS du BEV et de la carte OpenStreetMap. Touchez une piste sur la carte pour ouvrir sa fiche.',
      en: 'Length, drop, slope, sun, snow: every run of Wildkogel-Arena Neukirchen & Bramberg, computed from the BEV’s ALS laser terrain and the OpenStreetMap map. Tap a run on the map to open its card.' },
    unitsNote: { fr: 'Neukirchen et Bramberg', en: 'Neukirchen and Bramberg' },
    weather: { fr: 'Neige & météo à Wildkogel-Arena Neukirchen & Bramberg', en: 'Snow & weather at Wildkogel-Arena Neukirchen & Bramberg' },
    calib: { fr: 'calée sur Les Sybelles (même méthode)', en: 'calibrated on Les Sybelles (same method)' },
  },
};

const st = (src, id, name, elev, lat, lon, kind, at, of, short) => ({ src, id, name, short: short || name, elev, lat, lon, kind, at, of });
// nivo: GeoSphere Hahnenkamm-Sonnenrast (1667 m, 15.3 km from the box centre); auto: GeoSphere Krimml (1009 m, 7.5 km from the village)
const NIVO = st('geosphere', '12216', 'Hahnenkamm-Sonnenrast', 1667, 47.4092, 12.3594, 'nivo', { fr: 'à Hahnenkamm-Sonnenrast', en: 'at Hahnenkamm-Sonnenrast' }, { fr: 'de Hahnenkamm-Sonnenrast', en: 'of Hahnenkamm-Sonnenrast' });
const AUTO = st('geosphere', '47', 'Krimml', 1009, 47.2291, 12.182, 'auto', { fr: 'à Krimml', en: 'at Krimml' }, { fr: 'de Krimml', en: 'of Krimml' });

export const RESORTS = {
  'wildkogel': {
    id: 'wildkogel', name: 'Wildkogel-Arena Neukirchen & Bramberg', app: 'Wildkogel-Arena Neukirchen & Bramberg Météo',
    at: { fr: 'à Wildkogel-Arena Neukirchen & Bramberg', en: 'at Wildkogel-Arena Neukirchen & Bramberg' }, of: { fr: 'de Wildkogel-Arena Neukirchen & Bramberg', en: 'of Wildkogel-Arena Neukirchen & Bramberg' },
    region: { fr: 'Salzbourg, Autriche', en: 'Salzburg, Austria' },
    nivo: NIVO, auto: AUTO, stations: [NIVO, AUTO],
    lat: 47.2516, lon: 12.2762, elev: 851,
    base: { z: 851, name: 'Neukirchen am Großvenediger' },
    top: { z: 2125, at: [47.2822, 12.2878], name: 'Pfeifferköpfl' },
    low: { z: 851, name: 'Neukirchen am Großvenediger' },
    levels: [
      { z: 851, fr: 'Neukirchen am Großvenediger', en: 'Neukirchen am Großvenediger' },
      { z: 2125, fr: 'Pfeifferköpfl', en: 'Pfeifferköpfl' },
    ],
    map: { center: [12.318, 47.275], zoom: 12.2 },
    resortPage: { fr: 'https://www.wildkogel-arena.at/', en: 'https://www.wildkogel-arena.at/' },
    // EAWS avalanche bulletin (Lawinenwarndienst Salzburg), micro-region AT-05-15 "Kitzbüheler Alpen Oberpinzgau" at the village
    ava: { fr: 'région Kitzbüheler Alpen Oberpinzgau', en: 'Kitzbüheler Alpen Oberpinzgau region', region: 'AT-05-15', provider: 'eaws', service: 'Lawinenwarndienst Salzburg', url: 'https://lawine.salzburg.at/' },
    avaMassif: null,
    dataDir: '',
  },
};

export const COMMON = {
  nivo: NIVO, auto: AUTO,
  stations: [NIVO, AUTO],
  // snow-depth stations for the snowpack calibration
  snowStations: [
    { src: 'geosphere', id: '12216', name: 'Hahnenkamm-Sonnenrast', elev: 1667, lat: 47.4092, lon: 12.3594 },
    { src: 'geosphere', id: '47', name: 'Krimml', elev: 1009, lat: 47.2291, lon: 12.182 },
    { src: 'geosphere', id: '15105', name: 'Krimml', elev: 1009, lat: 47.2291, lon: 12.182 },
    { src: 'geosphere', id: '195', name: 'Mittersill', elev: 783, lat: 47.2792, lon: 12.4958 },
    { src: 'geosphere', id: '12231', name: 'Mittersill', elev: 783, lat: 47.2792, lon: 12.4958 },
  ],
  bounds: [[12.135, 47.159], [12.5, 47.39]],
  places: [
    { name: 'Neukirchen am Großvenediger', lat: 47.2516, lon: 12.2762, z: 851, kind: 'village' },
    { name: 'Bramberg am Wildkogel', lat: 47.2728, lon: 12.3474, z: 816, kind: 'village' },
    { name: 'Pfeifferköpfl', lat: 47.2822, lon: 12.2878, z: 2125, kind: 'peak' },
  ],
};

export const MF = null;
export const cams = () => [];
