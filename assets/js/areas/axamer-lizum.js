// Axamer Lizum – Muttereralm (Tyrol, Austria): written by .work/at/austria20.mjs (2026-12-10) from a hand-written spec
// (rough box, sectors, villages, operator, neighbours) and open lookups: box and lift tops from OpenStreetMap, village
// positions from OSM place nodes, elevations BEV ALS DTM, GeoSphere Austria stations (recent temperature and snow depth
// checked), EAWS micro-region of the avalanche bulletin at the village.
export const DOMAIN = { id: 'axamer-lizum', name: 'Axamer Lizum – Muttereralm', country: 'AT', region: { fr: 'Tyrol, Autriche', en: 'Tyrol, Austria' },
  at: { fr: 'à Axamer Lizum – Muttereralm', en: 'at Axamer Lizum – Muttereralm' }, of: { fr: 'd’Axamer Lizum – Muttereralm', en: 'of Axamer Lizum – Muttereralm' }, mapLabel: 'Relief d’Axamer Lizum – Muttereralm',
  credits: { fr: 'Stations <a href="https://data.hub.geosphere.at/" target="_blank" rel="noopener">GeoSphere Austria</a>, données ouvertes · <a href="https://data.tirol.gv.at/" target="_blank" rel="noopener">Datenquelle: Land Tirol - data.tirol.gv.at</a> (CC BY 4.0)',
    en: '<a href="https://data.hub.geosphere.at/" target="_blank" rel="noopener">GeoSphere Austria</a> stations, open data · <a href="https://data.tirol.gv.at/" target="_blank" rel="noopener">Datenquelle: Land Tirol - data.tirol.gv.at</a> (CC BY 4.0)' },
  // box of the OpenStreetMap runs and lifts (0.5-99.5 % of their vertices, +800 m)
  bbox: { s: 47.16, w: 11.241, n: 47.24, e: 11.4 },
  snowAoi: [11.241, 47.16, 11.4, 47.24],
  // no resort report: Austria has no open resort snow-report feed
  runs: {
    KEEP: {},
    // neighbouring ski areas whose OSM outline lies inside the box
    OTHER_AREAS: /kühtai|hochoetz|schlick|patscherkofel|glungezer/i,
    EXCLUDE_NAMES: /(?!)/, // keep unnamed OSM runs: shown as links
    SECTOR_OF: {},
    RESORTS: [
      { id: 'axamer-lizum', name: 'Axamer Lizum', ref: [11.3, 47.19], village: [11.2793, 47.2308] },
      { id: 'muttereralm', name: 'Muttereralm', ref: [11.36, 47.2], village: [11.3783, 47.2284] },
    ],
    OFFICIAL: null, // no Lumiplan map in Austria: OpenStreetMap alone
    MELT_POINT: [11.321, 47.2],
  },
  runsApp: {
    unit: 'sector', center: [11.321, 47.2], zoom: 12,
    official: { open: 'https://www.axamer-lizum.at/winter/skigebiet#lifte', url: 'https://www.axamer-lizum.at/', host: 'axamer-lizum.at', of: { fr: 'd’Axamer Lizum – Muttereralm', en: 'Axamer Lizum – Muttereralm' } },
    short: {'axamer-lizum':'Axamer Lizum',muttereralm:'Muttereralm'},
    kicker: { fr: 'Axamer Lizum – Muttereralm en chiffres', en: 'Axamer Lizum – Muttereralm in numbers' },
    lead: { fr: 'Longueur, dénivelé, pente, soleil, neige : chaque piste d’Axamer Lizum – Muttereralm, calculée à partir du relief laser ALS du BEV et de la carte OpenStreetMap. Touchez une piste sur la carte pour ouvrir sa fiche.',
      en: 'Length, drop, slope, sun, snow: every run of Axamer Lizum – Muttereralm, computed from the BEV’s ALS laser terrain and the OpenStreetMap map. Tap a run on the map to open its card.' },
    unitsNote: { fr: 'Axamer Lizum et Muttereralm', en: 'Axamer Lizum and Muttereralm' },
    weather: { fr: 'Neige & météo à Axamer Lizum – Muttereralm', en: 'Snow & weather at Axamer Lizum – Muttereralm' },
    calib: { fr: 'calée sur Les Sybelles (même méthode)', en: 'calibrated on Les Sybelles (same method)' },
  },
};

const st = (src, id, name, elev, lat, lon, kind, at, of, short) => ({ src, id, name, short: short || name, elev, lat, lon, kind, at, of });
// nivo: GeoSphere Neustift/Milders (1007 m, 11 km from the box centre); auto: GeoSphere Innsbruck / Hungerburg (920 m, 10.9 km from the village)
const NIVO = st('geosphere', '14701', 'Neustift/Milders', 1007, 47.1028, 11.2919, 'nivo', { fr: 'à Neustift/Milders', en: 'at Neustift/Milders' }, { fr: 'de Neustift/Milders', en: 'of Neustift/Milders' });
// verify: the station the forecast models are scored against (scripts/update-verification.mjs). Hungerburg's klima-v2
// series starts on 1 Dec 2026. Owner's choice, 12 Dec 2026: Patscherkofel (2251 m, mountain top across the Inn valley,
// 11.7 km from the runs' centroid, 7.1 km from the nearest run; full hourly archive, no snow depth). Before: Innsbruck Flughafen.
const VERIFY = st('geosphere', '196', 'Patscherkofel', 2251, 47.20889, 11.46222, 'auto', { fr: 'au Patscherkofel', en: 'at Patscherkofel' }, { fr: 'du Patscherkofel', en: 'of Patscherkofel' });
const AUTO = st('geosphere', '11806', 'Innsbruck / Hungerburg', 920, 47.2878, 11.3975, 'auto', { fr: 'à Innsbruck / Hungerburg', en: 'at Innsbruck / Hungerburg' }, { fr: 'd’Innsbruck / Hungerburg', en: 'of Innsbruck / Hungerburg' });

export const RESORTS = {
  'axamer-lizum': {
    id: 'axamer-lizum', name: 'Axamer Lizum – Muttereralm', app: 'Axamer Lizum – Muttereralm Météo',
    at: { fr: 'à Axamer Lizum – Muttereralm', en: 'at Axamer Lizum – Muttereralm' }, of: { fr: 'd’Axamer Lizum – Muttereralm', en: 'of Axamer Lizum – Muttereralm' },
    region: { fr: 'Tyrol, Autriche', en: 'Tyrol, Austria' },
    nivo: NIVO, auto: AUTO, verify: VERIFY, stations: [NIVO, AUTO],
    lat: 47.2308, lon: 11.2793, elev: 873,
    base: { z: 873, name: 'Axams' },
    top: { z: 2335, at: [47.1835, 11.2814], name: 'Hoadl' },
    low: { z: 873, name: 'Axams' },
    levels: [
      { z: 873, fr: 'Axams', en: 'Axams' },
      { z: 1794, fr: 'Pfriemesköpfl', en: 'Pfriemesköpfl' },
      { z: 2036, fr: 'Birgitzköpfl', en: 'Birgitzköpfl' },
      { z: 2335, fr: 'Hoadl', en: 'Hoadl' },
    ],
    map: { center: [11.321, 47.2], zoom: 11.9 },
    resortPage: { fr: 'https://www.axamer-lizum.at/', en: 'https://www.axamer-lizum.at/' },
    // EAWS avalanche bulletin (Lawinenwarndienst Tirol), micro-region AT-07-14-04 "Kalkkögel" at the village
    ava: { fr: 'région Kalkkögel', en: 'Kalkkögel region', region: 'AT-07-14-04', provider: 'eaws', service: 'Lawinenwarndienst Tirol', url: 'https://lawinen.report/' },
    avaMassif: null,
    dataDir: '',
  },
};

export const COMMON = {
  nivo: NIVO, auto: AUTO, verify: VERIFY,
  stations: [NIVO, AUTO],
  // snow-depth stations for the snowpack calibration
  snowStations: [
    { src: 'geosphere', id: '14701', name: 'Neustift/Milders', elev: 1007, lat: 47.1028, lon: 11.2919 },
    { src: 'geosphere', id: '87', name: 'Seefeld', elev: 1182, lat: 47.3248, lon: 11.1754 },
    { src: 'geosphere', id: '11706', name: 'Seefeld', elev: 1182, lat: 47.3248, lon: 11.1754 },
    { src: 'tirol', id: 'axamer_lizum', name: 'Speicherteich Axamer Lizum', elev: 2103, lat: 47.1801, lon: 11.28801 },
    { src: 'tirol', id: 'schlickeralm', name: 'Schlicker Alm', elev: 1645, lat: 47.15443, lon: 11.30321 },
    { src: 'tirol', id: 'inzinger_alm', name: 'Inzinger Alm [Kaserboden]', elev: 1790, lat: 47.24056, lon: 11.14652 },
    { src: 'tirol', id: 'seegrube', name: 'Seegrube', elev: 1921, lat: 47.30638, lon: 11.37793 },
    { src: 'tirol', id: 'lampsenspitze', name: 'Lampsenspitze', elev: 2111, lat: 47.15349, lon: 11.12072 },
    { src: 'tirol', id: 'maria_waldrast', name: 'Maria Waldrast', elev: 1590, lat: 47.12891, lon: 11.40788 },
  ],
  bounds: [[11.121, 47.08], [11.52, 47.32]],
  places: [
    { name: 'Axams', lat: 47.2308, lon: 11.2793, z: 873, kind: 'village' },
    { name: 'Mutters', lat: 47.2284, lon: 11.3783, z: 821, kind: 'village' },
    { name: 'Pfriemesköpfl', lat: 47.2077, lon: 11.3284, z: 1794, kind: 'hamlet' },
    { name: 'Birgitzköpfl', lat: 47.1939, lon: 11.3166, z: 2036, kind: 'hamlet' },
    { name: 'Hoadl', lat: 47.1835, lon: 11.2814, z: 2335, kind: 'peak' },
  ],
};

export const MF = null;
export const cams = () => [];
