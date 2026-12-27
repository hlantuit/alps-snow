// Bad Kleinkirchheim (Carinthia, Austria): written by .work/at/austria20.mjs (2026-12-09) from a hand-written spec
// (rough box, sectors, villages, operator, neighbours) and open lookups: box and lift tops from OpenStreetMap, village
// positions from OSM place nodes, elevations BEV ALS DTM, GeoSphere Austria stations (recent temperature and snow depth
// checked), EAWS micro-region of the avalanche bulletin at the village.
export const DOMAIN = { id: 'bad-kleinkirchheim', name: 'Bad Kleinkirchheim', country: 'AT', region: { fr: 'Carinthie, Autriche', en: 'Carinthia, Austria' },
  at: { fr: 'à Bad Kleinkirchheim', en: 'at Bad Kleinkirchheim' }, of: { fr: 'de Bad Kleinkirchheim', en: 'of Bad Kleinkirchheim' }, mapLabel: 'Relief de Bad Kleinkirchheim',
  credits: { fr: 'Stations <a href="https://data.hub.geosphere.at/" target="_blank" rel="noopener">GeoSphere Austria</a>, données ouvertes',
    en: '<a href="https://data.hub.geosphere.at/" target="_blank" rel="noopener">GeoSphere Austria</a> stations, open data' },
  // box of the OpenStreetMap runs and lifts (0.5-99.5 % of their vertices, +800 m)
  bbox: { s: 46.768, w: 13.722, n: 46.878, e: 13.841 },
  snowAoi: [13.722, 46.768, 13.841, 46.878],
  // no resort report: Austria has no open resort snow-report feed
  runs: {
    CHAIN: ["Kaiserburgabfahrt|blue", "Panoramaabfahrt|blue"],
    KEEP: {},
    // neighbouring ski areas whose OSM outline lies inside the box
    OTHER_AREAS: /(?!)/i,
    EXCLUDE_NAMES: /(?!)/, // keep unnamed OSM runs: shown as links
    SECTOR_OF: {},
    RESORTS: [
      { id: 'bad-kleinkirchheim', name: 'Bad Kleinkirchheim', ref: [13.8, 46.83], village: [13.7984, 46.8144] },
      { id: 'st-oswald', name: 'St. Oswald', ref: [13.73, 46.82], village: [13.73, 46.82] },
    ],
    OFFICIAL: null, // no Lumiplan map in Austria: OpenStreetMap alone
    MELT_POINT: [13.782, 46.823],
  },
  runsApp: {
    unit: 'sector', center: [13.782, 46.823], zoom: 11.9,
    official: { open: 'https://www.badkleinkirchheim.com/skigebiet/pisten-anlagen/', url: 'https://www.badkleinkirchheim.com/', host: 'badkleinkirchheim.com', of: { fr: 'de Bad Kleinkirchheim', en: 'Bad Kleinkirchheim' } },
    short: {'bad-kleinkirchheim':'Bad Kleinkirchheim','st-oswald':'St. Oswald'},
    kicker: { fr: 'Bad Kleinkirchheim en chiffres', en: 'Bad Kleinkirchheim in numbers' },
    lead: { fr: 'Longueur, dénivelé, pente, soleil, neige : chaque piste de Bad Kleinkirchheim, calculée à partir du relief laser ALS du BEV et de la carte OpenStreetMap. Touchez une piste sur la carte pour ouvrir sa fiche.',
      en: 'Length, drop, slope, sun, snow: every run of Bad Kleinkirchheim, computed from the BEV’s ALS laser terrain and the OpenStreetMap map. Tap a run on the map to open its card.' },
    unitsNote: { fr: 'Bad Kleinkirchheim et St. Oswald', en: 'Bad Kleinkirchheim and St. Oswald' },
    weather: { fr: 'Neige & météo à Bad Kleinkirchheim', en: 'Snow & weather at Bad Kleinkirchheim' },
    calib: { fr: 'calée sur Les Sybelles (même méthode)', en: 'calibrated on Les Sybelles (same method)' },
  },
};

const st = (src, id, name, elev, lat, lon, kind, at, of, short) => ({ src, id, name, short: short || name, elev, lat, lon, kind, at, of });
// nivo: GeoSphere Kanzelhöhe (1520 m, 18.6 km from the box centre); auto: GeoSphere Arriach (890 m, 10.5 km from the village)
const NIVO = st('geosphere', '122', 'Kanzelhöhe', 1520, 46.6772, 13.9019, 'nivo', { fr: 'à Kanzelhöhe', en: 'at Kanzelhöhe' }, { fr: 'de Kanzelhöhe', en: 'of Kanzelhöhe' });
const AUTO = st('geosphere', '20105', 'Arriach', 890, 46.7277, 13.8524, 'auto', { fr: 'à Arriach', en: 'at Arriach' }, { fr: 'd’Arriach', en: 'of Arriach' });

export const RESORTS = {
  'bad-kleinkirchheim': {
    id: 'bad-kleinkirchheim', name: 'Bad Kleinkirchheim', app: 'Bad Kleinkirchheim Météo',
    at: { fr: 'à Bad Kleinkirchheim', en: 'at Bad Kleinkirchheim' }, of: { fr: 'de Bad Kleinkirchheim', en: 'of Bad Kleinkirchheim' },
    region: { fr: 'Carinthie, Autriche', en: 'Carinthia, Austria' },
    nivo: NIVO, auto: AUTO, stations: [NIVO, AUTO],
    lat: 46.8144, lon: 13.7984, elev: 1072,
    base: { z: 1072, name: 'Bad Kleinkirchheim' },
    top: { z: 2127, at: [46.8702, 13.8192], name: 'Falkertköpfl' },
    low: { z: 1072, name: 'Bad Kleinkirchheim' },
    levels: [
      { z: 1072, fr: 'Bad Kleinkirchheim', en: 'Bad Kleinkirchheim' },
      { z: 2127, fr: 'Falkertköpfl', en: 'Falkertköpfl' },
    ],
    map: { center: [13.782, 46.823], zoom: 11.8 },
    resortPage: { fr: 'https://www.badkleinkirchheim.com/', en: 'https://www.badkleinkirchheim.com/' },
    // EAWS avalanche bulletin (Lawinenwarndienst Kärnten), micro-region AT-02-04-01 "Nockberge Mitte" at the village
    ava: { fr: 'région Nockberge Mitte', en: 'Nockberge Mitte region', region: 'AT-02-04-01', provider: 'eaws', service: 'Lawinenwarndienst Kärnten', url: 'https://lawinenwarndienst.ktn.gv.at/' },
    avaMassif: null,
    dataDir: '',
  },
};

export const COMMON = {
  nivo: NIVO, auto: AUTO,
  stations: [NIVO, AUTO],
  // snow-depth stations for the snowpack calibration
  snowStations: [
    { src: 'geosphere', id: '122', name: 'Kanzelhöhe', elev: 1520, lat: 46.6772, lon: 13.9019 },
    { src: 'geosphere', id: '20101', name: 'Kanzelhöhe', elev: 1520, lat: 46.6772, lon: 13.9019 },
    { src: 'geosphere', id: '20105', name: 'Arriach', elev: 890, lat: 46.7277, lon: 13.8524 },
    { src: 'geosphere', id: '203', name: 'Fresach', elev: 683, lat: 46.7153, lon: 13.6853 },
    { src: 'geosphere', id: '20011', name: 'Fresach', elev: 683, lat: 46.7153, lon: 13.6853 },
  ],
  bounds: [[13.602, 46.688], [13.961, 46.958]],
  places: [
    { name: 'Bad Kleinkirchheim', lat: 46.8144, lon: 13.7984, z: 1072, kind: 'village' },
    { name: 'St. Oswald', lat: 46.82, lon: 13.73, z: 1639, kind: 'village' },
    { name: 'Falkertköpfl', lat: 46.8702, lon: 13.8192, z: 2127, kind: 'peak' },
  ],
};

export const MF = null;
export const cams = () => [];
