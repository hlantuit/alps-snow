// Hintertuxer Gletscher (Tyrol, Austria): written by .work/at/austria20.mjs (2026-12-10) from a hand-written spec
// (rough box, sectors, villages, operator, neighbours) and open lookups: box and lift tops from OpenStreetMap, village
// positions from OSM place nodes, elevations BEV ALS DTM, GeoSphere Austria stations (recent temperature and snow depth
// checked), EAWS micro-region of the avalanche bulletin at the village.
export const DOMAIN = { id: 'hintertux', name: 'Hintertuxer Gletscher', country: 'AT', region: { fr: 'Tyrol, Autriche', en: 'Tyrol, Austria' },
  at: { fr: 'à Hintertuxer Gletscher', en: 'at Hintertuxer Gletscher' }, of: { fr: 'de Hintertuxer Gletscher', en: 'of Hintertuxer Gletscher' }, mapLabel: 'Relief de Hintertuxer Gletscher',
  credits: { fr: 'Stations <a href="https://data.hub.geosphere.at/" target="_blank" rel="noopener">GeoSphere Austria</a>, données ouvertes · <a href="https://data.tirol.gv.at/" target="_blank" rel="noopener">Datenquelle: Land Tirol - data.tirol.gv.at</a> (CC BY 4.0)',
    en: '<a href="https://data.hub.geosphere.at/" target="_blank" rel="noopener">GeoSphere Austria</a> stations, open data · <a href="https://data.tirol.gv.at/" target="_blank" rel="noopener">Datenquelle: Land Tirol - data.tirol.gv.at</a> (CC BY 4.0)' },
  // box of the OpenStreetMap runs and lifts (0.5-99.5 % of their vertices, +800 m)
  bbox: { s: 47.042, w: 11.639, n: 47.12, e: 11.69 },
  snowAoi: [11.639, 47.042, 11.69, 47.12],
  // no resort report: Austria has no open resort snow-report feed
  runs: {
    KEEP: {},
    // neighbouring ski areas whose OSM outline lies inside the box
    OTHER_AREAS: /penken|rastkogel|eggalm|finkenberg|mayrhofen|horberg/i,
    EXCLUDE_NAMES: /(?!)/, // keep unnamed OSM runs: shown as links
    SECTOR_OF: {},
    RESORTS: [
      { id: 'hintertux', name: 'Hintertuxer Gletscher', ref: [11.67, 47.07], village: [11.6825, 47.115] },
    ],
    OFFICIAL: null, // no Lumiplan map in Austria: OpenStreetMap alone
    MELT_POINT: [11.665, 47.081],
  },
  runsApp: {
    unit: 'sector', center: [11.665, 47.081], zoom: 12.4,
    official: { open: 'https://www.hintertuxergletscher.at/de/informationen/aktuelles/geoeffnete-anlagen/', url: 'https://www.hintertuxergletscher.at/', host: 'hintertuxergletscher.at', of: { fr: 'de Hintertuxer Gletscher', en: 'Hintertuxer Gletscher' } },
    short: {hintertux:'Hintertuxer Gletscher'},
    kicker: { fr: 'Hintertuxer Gletscher en chiffres', en: 'Hintertuxer Gletscher in numbers' },
    lead: { fr: 'Longueur, dénivelé, pente, soleil, neige : chaque piste de Hintertuxer Gletscher, calculée à partir du relief laser ALS du BEV et de la carte OpenStreetMap. Touchez une piste sur la carte pour ouvrir sa fiche.',
      en: 'Length, drop, slope, sun, snow: every run of Hintertuxer Gletscher, computed from the BEV’s ALS laser terrain and the OpenStreetMap map. Tap a run on the map to open its card.' },
    unitsNote: { fr: 'Hintertuxer Gletscher', en: 'Hintertuxer Gletscher' },
    weather: { fr: 'Neige & météo à Hintertuxer Gletscher', en: 'Snow & weather at Hintertuxer Gletscher' },
    calib: { fr: 'calée sur Les Sybelles (même méthode)', en: 'calibrated on Les Sybelles (same method)' },
  },
};

const st = (src, id, name, elev, lat, lon, kind, at, of, short) => ({ src, id, name, short: short || name, elev, lat, lon, kind, at, of });
// nivo: GeoSphere Hintertux (1505 m, 3 km from the box centre); auto: GeoSphere Hintertux (1505 m, 1.1 km from the village)
const NIVO = st('geosphere', '14912', 'Hintertux', 1505, 47.1069, 11.675, 'nivo', { fr: 'à Hintertux', en: 'at Hintertux' }, { fr: 'de Hintertux', en: 'of Hintertux' });
const AUTO = st('geosphere', '14912', 'Hintertux', 1505, 47.1069, 11.675, 'auto', { fr: 'à Hintertux', en: 'at Hintertux' }, { fr: 'de Hintertux', en: 'of Hintertux' });

export const RESORTS = {
  'hintertux': {
    id: 'hintertux', name: 'Hintertuxer Gletscher', app: 'Hintertuxer Gletscher Météo',
    at: { fr: 'à Hintertuxer Gletscher', en: 'at Hintertuxer Gletscher' }, of: { fr: 'de Hintertuxer Gletscher', en: 'of Hintertuxer Gletscher' },
    region: { fr: 'Tyrol, Autriche', en: 'Tyrol, Austria' },
    nivo: NIVO, auto: AUTO, stations: [AUTO],
    lat: 47.115, lon: 11.6825, elev: 1485,
    base: { z: 1485, name: 'Hintertux' },
    top: { z: 3245, at: [47.0636, 11.6795], name: 'Gefrorene Wand 3b' },
    low: { z: 1485, name: 'Hintertux' },
    levels: [
      { z: 1485, fr: 'Hintertux', en: 'Hintertux' },
      { z: 2146, fr: 'Ramsmoos', en: 'Ramsmoos' },
      { z: 2764, fr: 'Lärmstange', en: 'Lärmstange' },
      { z: 3245, fr: 'Gefrorene Wand 3b', en: 'Gefrorene Wand 3b' },
    ],
    map: { center: [11.665, 47.081], zoom: 12.3 },
    resortPage: { fr: 'https://www.hintertuxergletscher.at/', en: 'https://www.hintertuxergletscher.at/' },
    // EAWS avalanche bulletin (Lawinenwarndienst Tirol), micro-region AT-07-15 "Tuxer Alpen West" at the village
    ava: { fr: 'région Tuxer Alpen West', en: 'Tuxer Alpen West region', region: 'AT-07-15', provider: 'eaws', service: 'Lawinenwarndienst Tirol', url: 'https://lawinen.report/' },
    avaMassif: null,
    dataDir: '',
  },
};

export const COMMON = {
  nivo: NIVO, auto: AUTO,
  stations: [AUTO],
  // snow-depth stations for the snowpack calibration
  snowStations: [
    { src: 'geosphere', id: '14912', name: 'Hintertux', elev: 1505, lat: 47.1069, lon: 11.675 },
    { src: 'geosphere', id: '14825', name: 'Schmirn', elev: 1464, lat: 47.0872, lon: 11.5803 },
    { src: 'geosphere', id: '16', name: 'Brenner', elev: 1412, lat: 47.0072, lon: 11.5108 },
    { src: 'geosphere', id: '14802', name: 'Brenner', elev: 1412, lat: 47.0072, lon: 11.5108 },
    { src: 'geosphere', id: '61', name: 'Mayrhofen', elev: 640, lat: 47.1625, lon: 11.8514 },
    { src: 'tirol', id: 'wandspitze', name: 'Wandspitze', elev: 2490, lat: 47.12186, lon: 11.66197 },
    { src: 'tirol', id: 'tuxerjoch', name: 'Tuxerjoch', elev: 2380, lat: 47.09315, lon: 11.64805 },
    { src: 'tirol', id: 'wattener_lizum', name: 'Wattener Lizum', elev: 1970, lat: 47.17141, lon: 11.63896 },
    { src: 'tirol', id: 'laemmerbichlalm', name: 'Lämmerbichlalm', elev: 2020, lat: 47.18127, lon: 11.75172 },
  ],
  bounds: [[11.519, 46.962], [11.81, 47.2]],
  places: [
    { name: 'Hintertux', lat: 47.115, lon: 11.6825, z: 1485, kind: 'village' },
    { name: 'Ramsmoos', lat: 47.0937, lon: 11.6578, z: 2146, kind: 'hamlet' },
    { name: 'Lärmstange', lat: 47.0713, lon: 11.6603, z: 2764, kind: 'hamlet' },
    { name: 'Gefrorene Wand 3b', lat: 47.0636, lon: 11.6795, z: 3245, kind: 'peak' },
  ],
};

export const MF = null;
export const cams = () => [];
