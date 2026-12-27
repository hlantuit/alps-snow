// Kitzsteinhorn Kaprun (Salzburg, Austria): written by .work/at/austria20.mjs (2026-12-10) from a hand-written spec
// (rough box, sectors, villages, operator, neighbours) and open lookups: box and lift tops from OpenStreetMap, village
// positions from OSM place nodes, elevations BEV ALS DTM, GeoSphere Austria stations (recent temperature and snow depth
// checked), EAWS micro-region of the avalanche bulletin at the village.
export const DOMAIN = { id: 'kaprun', name: 'Kitzsteinhorn Kaprun', country: 'AT', region: { fr: 'Salzbourg, Autriche', en: 'Salzburg, Austria' },
  at: { fr: 'à Kitzsteinhorn Kaprun', en: 'at Kitzsteinhorn Kaprun' }, of: { fr: 'de Kitzsteinhorn Kaprun', en: 'of Kitzsteinhorn Kaprun' }, mapLabel: 'Relief de Kitzsteinhorn Kaprun',
  credits: { fr: 'Stations <a href="https://data.hub.geosphere.at/" target="_blank" rel="noopener">GeoSphere Austria</a>, données ouvertes',
    en: '<a href="https://data.hub.geosphere.at/" target="_blank" rel="noopener">GeoSphere Austria</a> stations, open data' },
  // box of the OpenStreetMap runs and lifts (0.5-99.5 % of their vertices, +800 m)
  bbox: { s: 47.181, w: 12.664, n: 47.299, e: 12.773 },
  snowAoi: [12.664, 47.181, 12.773, 47.299],
  // no resort report: Austria has no open resort snow-report feed
  runs: {
    KEEP: {},
    // neighbouring ski areas whose OSM outline lies inside the box
    OTHER_AREAS: /schmitten|areit|zell am see/i,
    EXCLUDE_NAMES: /(?!)/, // keep unnamed OSM runs: shown as links
    SECTOR_OF: {},
    RESORTS: [
      { id: 'kitzsteinhorn', name: 'Kitzsteinhorn', ref: [12.69, 47.2], village: [12.7574, 47.2714] },
      { id: 'maiskogel', name: 'Maiskogel', ref: [12.73, 47.27], village: [12.7574, 47.2714] },
    ],
    OFFICIAL: null, // no Lumiplan map in Austria: OpenStreetMap alone
    MELT_POINT: [12.718, 47.24],
  },
  runsApp: {
    unit: 'sector', center: [12.718, 47.24], zoom: 11.8,
    official: { open: 'https://www.kitzsteinhorn.at/en/winter/information/ski-map-opening-times', url: 'https://www.kitzsteinhorn.at/', host: 'kitzsteinhorn.at', of: { fr: 'de Kitzsteinhorn Kaprun', en: 'Kitzsteinhorn Kaprun' } },
    short: {kitzsteinhorn:'Kitzsteinhorn',maiskogel:'Maiskogel'},
    kicker: { fr: 'Kitzsteinhorn Kaprun en chiffres', en: 'Kitzsteinhorn Kaprun in numbers' },
    lead: { fr: 'Longueur, dénivelé, pente, soleil, neige : chaque piste de Kitzsteinhorn Kaprun, calculée à partir du relief laser ALS du BEV et de la carte OpenStreetMap. Touchez une piste sur la carte pour ouvrir sa fiche.',
      en: 'Length, drop, slope, sun, snow: every run of Kitzsteinhorn Kaprun, computed from the BEV’s ALS laser terrain and the OpenStreetMap map. Tap a run on the map to open its card.' },
    unitsNote: { fr: 'Kitzsteinhorn et Maiskogel', en: 'Kitzsteinhorn and Maiskogel' },
    weather: { fr: 'Neige & météo à Kitzsteinhorn Kaprun', en: 'Snow & weather at Kitzsteinhorn Kaprun' },
    calib: { fr: 'calée sur Les Sybelles (même méthode)', en: 'calibrated on Les Sybelles (same method)' },
  },
};

const st = (src, id, name, elev, lat, lon, kind, at, of, short) => ({ src, id, name, short: short || name, elev, lat, lon, kind, at, of });
// nivo: GeoSphere Saalbach (975 m, 17.3 km from the box centre); auto: GeoSphere Zell am See (754 m, 3 km from the village)
const NIVO = st('geosphere', '83', 'Saalbach', 975, 47.3879, 12.6484, 'nivo', { fr: 'à Saalbach', en: 'at Saalbach' }, { fr: 'de Saalbach', en: 'of Saalbach' });
const AUTO = st('geosphere', '113', 'Zell am See', 754, 47.29, 12.7864, 'auto', { fr: 'à Zell am See', en: 'at Zell am See' }, { fr: 'de Zell am See', en: 'of Zell am See' });

export const RESORTS = {
  'kaprun': {
    id: 'kaprun', name: 'Kitzsteinhorn Kaprun', app: 'Kitzsteinhorn Kaprun Météo',
    at: { fr: 'à Kitzsteinhorn Kaprun', en: 'at Kitzsteinhorn Kaprun' }, of: { fr: 'de Kitzsteinhorn Kaprun', en: 'of Kitzsteinhorn Kaprun' },
    region: { fr: 'Salzbourg, Autriche', en: 'Salzburg, Austria' },
    nivo: NIVO, auto: AUTO, stations: [NIVO, AUTO],
    lat: 47.2714, lon: 12.7574, elev: 768,
    base: { z: 768, name: 'Kaprun' },
    top: { z: 3024, at: [47.1892, 12.6852], name: 'Kitzsteinhorn' },
    low: { z: 768, name: 'Kaprun' },
    levels: [
      { z: 768, fr: 'Kaprun', en: 'Kaprun' },
      { z: 1084, fr: 'Naglköpfl', en: 'Naglköpfl' },
      { z: 3024, fr: 'Kitzsteinhorn', en: 'Kitzsteinhorn' },
    ],
    map: { center: [12.718, 47.24], zoom: 11.7 },
    resortPage: { fr: 'https://www.kitzsteinhorn.at/', en: 'https://www.kitzsteinhorn.at/' },
    // EAWS avalanche bulletin (Lawinenwarndienst Salzburg), micro-region AT-05-10 "Glocknergruppe Nord" at the village
    ava: { fr: 'région Glocknergruppe Nord', en: 'Glocknergruppe Nord region', region: 'AT-05-10', provider: 'eaws', service: 'Lawinenwarndienst Salzburg', url: 'https://lawine.salzburg.at/' },
    avaMassif: null,
    dataDir: '',
  },
};

export const COMMON = {
  nivo: NIVO, auto: AUTO,
  stations: [NIVO, AUTO],
  // snow-depth stations for the snowpack calibration
  snowStations: [
    { src: 'geosphere', id: '83', name: 'Saalbach', elev: 975, lat: 47.3879, lon: 12.6484 },
    { src: 'geosphere', id: '12302', name: 'Saalbach', elev: 975, lat: 47.3879, lon: 12.6484 },
    { src: 'geosphere', id: '195', name: 'Mittersill', elev: 783, lat: 47.2792, lon: 12.4958 },
    { src: 'geosphere', id: '12231', name: 'Mittersill', elev: 783, lat: 47.2792, lon: 12.4958 },
  ],
  bounds: [[12.544, 47.101], [12.893, 47.379]],
  places: [
    { name: 'Kaprun', lat: 47.2714, lon: 12.7574, z: 768, kind: 'village' },
    { name: 'Naglköpfl', lat: 47.2897, lon: 12.6683, z: 1084, kind: 'hamlet' },
    { name: 'Kitzsteinhorn', lat: 47.1892, lon: 12.6852, z: 3024, kind: 'peak' },
  ],
};

export const MF = null;
export const cams = () => [];
