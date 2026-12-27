// Gerlitzen Alpe (Carinthia, Austria): written by .work/at/austria20.mjs (2026-12-10) from a hand-written spec
// (rough box, sectors, villages, operator, neighbours) and open lookups: box and lift tops from OpenStreetMap, village
// positions from OSM place nodes, elevations BEV ALS DTM, GeoSphere Austria stations (recent temperature and snow depth
// checked), EAWS micro-region of the avalanche bulletin at the village.
export const DOMAIN = { id: 'gerlitzen', name: 'Gerlitzen Alpe', country: 'AT', region: { fr: 'Carinthie, Autriche', en: 'Carinthia, Austria' },
  at: { fr: 'à Gerlitzen Alpe', en: 'at Gerlitzen Alpe' }, of: { fr: 'de Gerlitzen Alpe', en: 'of Gerlitzen Alpe' }, mapLabel: 'Relief de Gerlitzen Alpe',
  credits: { fr: 'Stations <a href="https://data.hub.geosphere.at/" target="_blank" rel="noopener">GeoSphere Austria</a>, données ouvertes',
    en: '<a href="https://data.hub.geosphere.at/" target="_blank" rel="noopener">GeoSphere Austria</a> stations, open data' },
  // box of the OpenStreetMap runs and lifts (0.5-99.5 % of their vertices, +800 m)
  bbox: { s: 46.652, w: 13.889, n: 46.73, e: 13.959 },
  snowAoi: [13.889, 46.652, 13.959, 46.73],
  // no resort report: Austria has no open resort snow-report feed
  runs: {
    KEEP: {},
    // neighbouring ski areas whose OSM outline lies inside the box
    OTHER_AREAS: /(?!)/i,
    EXCLUDE_NAMES: /(?!)/, // keep unnamed OSM runs: shown as links
    SECTOR_OF: {},
    RESORTS: [
      { id: 'gerlitzen', name: 'Gerlitzen Alpe', ref: [13.91, 46.69], village: [13.9007, 46.6599] },
    ],
    OFFICIAL: null, // no Lumiplan map in Austria: OpenStreetMap alone
    MELT_POINT: [13.924, 46.691],
  },
  runsApp: {
    unit: 'sector', center: [13.924, 46.691], zoom: 12.4,
    official: { open: 'https://www.gerlitzen.com/de/anlagen-pisten', url: 'https://www.gerlitzen.com/', host: 'gerlitzen.com', of: { fr: 'de Gerlitzen Alpe', en: 'Gerlitzen Alpe' } },
    short: {gerlitzen:'Gerlitzen Alpe'},
    kicker: { fr: 'Gerlitzen Alpe en chiffres', en: 'Gerlitzen Alpe in numbers' },
    lead: { fr: 'Longueur, dénivelé, pente, soleil, neige : chaque piste de Gerlitzen Alpe, calculée à partir du relief laser ALS du BEV et de la carte OpenStreetMap. Touchez une piste sur la carte pour ouvrir sa fiche.',
      en: 'Length, drop, slope, sun, snow: every run of Gerlitzen Alpe, computed from the BEV’s ALS laser terrain and the OpenStreetMap map. Tap a run on the map to open its card.' },
    unitsNote: { fr: 'Gerlitzen Alpe', en: 'Gerlitzen Alpe' },
    weather: { fr: 'Neige & météo à Gerlitzen Alpe', en: 'Snow & weather at Gerlitzen Alpe' },
    calib: { fr: 'calée sur Les Sybelles (même méthode)', en: 'calibrated on Les Sybelles (same method)' },
  },
};

const st = (src, id, name, elev, lat, lon, kind, at, of, short) => ({ src, id, name, short: short || name, elev, lat, lon, kind, at, of });
// nivo: GeoSphere Kanzelhöhe (1520 m, 2.3 km from the box centre); auto: GeoSphere Villach Stadt (493 m, 5.1 km from the village)
const NIVO = st('geosphere', '122', 'Kanzelhöhe', 1520, 46.6772, 13.9019, 'nivo', { fr: 'à Kanzelhöhe', en: 'at Kanzelhöhe' }, { fr: 'de Kanzelhöhe', en: 'of Kanzelhöhe' });
const AUTO = st('geosphere', '100', 'Villach Stadt', 493, 46.6181, 13.8739, 'auto', { fr: 'à Villach Stadt', en: 'at Villach Stadt' }, { fr: 'de Villach Stadt', en: 'of Villach Stadt' });

export const RESORTS = {
  'gerlitzen': {
    id: 'gerlitzen', name: 'Gerlitzen Alpe', app: 'Gerlitzen Alpe Météo',
    at: { fr: 'à Gerlitzen Alpe', en: 'at Gerlitzen Alpe' }, of: { fr: 'de Gerlitzen Alpe', en: 'of Gerlitzen Alpe' },
    region: { fr: 'Carinthie, Autriche', en: 'Carinthia, Austria' },
    nivo: NIVO, auto: AUTO, stations: [NIVO, AUTO],
    lat: 46.6599, lon: 13.9007, elev: 535,
    base: { z: 535, name: 'Annenheim' },
    top: { z: 1909, at: [46.6952, 13.9147], name: 'Gerlitzen' },
    low: { z: 535, name: 'Annenheim' },
    levels: [
      { z: 535, fr: 'Annenheim', en: 'Annenheim' },
      { z: 1909, fr: 'Gerlitzen', en: 'Gerlitzen' },
    ],
    map: { center: [13.924, 46.691], zoom: 12.3 },
    resortPage: { fr: 'https://www.gerlitzen.com/', en: 'https://www.gerlitzen.com/' },
    // EAWS avalanche bulletin (Lawinenwarndienst Kärnten), micro-region AT-02-04-02 "Nockberge Süd" at the village
    ava: { fr: 'région Nockberge Süd', en: 'Nockberge Süd region', region: 'AT-02-04-02', provider: 'eaws', service: 'Lawinenwarndienst Kärnten', url: 'https://lawinenwarndienst.ktn.gv.at/' },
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
    { src: 'geosphere', id: '100', name: 'Villach Stadt', elev: 493, lat: 46.6181, lon: 13.8739 },
    { src: 'geosphere', id: '20123', name: 'Villach Stadt', elev: 493, lat: 46.6181, lon: 13.8739 },
  ],
  bounds: [[13.769, 46.572], [14.079, 46.81]],
  places: [
    { name: 'Annenheim', lat: 46.6599, lon: 13.9007, z: 535, kind: 'village' },
    { name: 'Gerlitzen', lat: 46.6952, lon: 13.9147, z: 1909, kind: 'peak' },
  ],
};

export const MF = null;
export const cams = () => [];
