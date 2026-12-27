// Hinterstoder (Upper Austria, Austria): written by .work/at/austria20.mjs (2026-12-12) from a hand-written spec
// (rough box, sectors, villages, operator, neighbours) and open lookups: box and lift tops from OpenStreetMap, village
// positions from OSM place nodes, elevations BEV ALS DTM, GeoSphere Austria stations (recent temperature and snow depth
// checked), EAWS micro-region of the avalanche bulletin at the village.
export const DOMAIN = { id: 'hinterstoder', name: 'Hinterstoder', country: 'AT', region: { fr: 'Haute-Autriche, Autriche', en: 'Upper Austria, Austria' },
  at: { fr: 'à Hinterstoder', en: 'at Hinterstoder' }, of: { fr: 'de Hinterstoder', en: 'of Hinterstoder' }, mapLabel: 'Relief de Hinterstoder',
  credits: { fr: 'Stations <a href="https://data.hub.geosphere.at/" target="_blank" rel="noopener">GeoSphere Austria</a>, données ouvertes',
    en: '<a href="https://data.hub.geosphere.at/" target="_blank" rel="noopener">GeoSphere Austria</a> stations, open data' },
  // box of the OpenStreetMap runs and lifts (0.5-99.5 % of their vertices, +800 m)
  bbox: { s: 47.65, w: 14.147, n: 47.709, e: 14.192 },
  snowAoi: [14.147, 47.65, 14.192, 47.709],
  // no resort report: Austria has no open resort snow-report feed
  runs: {
    KEEP: {},
    // neighbouring ski areas whose OSM outline lies inside the box
    OTHER_AREAS: /wurzeralm|kasberg/i,
    EXCLUDE_NAMES: /(?!)/, // keep unnamed OSM runs: shown as links
    SECTOR_OF: {},
    RESORTS: [
      { id: 'hoess', name: 'Höss – Bärenalm', ref: [14.14, 47.68], village: [14.1554, 47.6998] },
    ],
    OFFICIAL: null, // no Lumiplan map in Austria: OpenStreetMap alone
    MELT_POINT: [14.17, 47.68],
  },
  runsApp: {
    unit: 'sector', center: [14.17, 47.68], zoom: 12.8,
    official: { url: 'https://www.hiwu.at/', host: 'hiwu.at', of: { fr: 'de Hinterstoder', en: 'Hinterstoder' } },
    short: {hoess:'Höss'},
    kicker: { fr: 'Hinterstoder en chiffres', en: 'Hinterstoder in numbers' },
    lead: { fr: 'Longueur, dénivelé, pente, soleil, neige : chaque piste de Hinterstoder, calculée à partir du relief laser ALS du BEV et de la carte OpenStreetMap. Touchez une piste sur la carte pour ouvrir sa fiche.',
      en: 'Length, drop, slope, sun, snow: every run of Hinterstoder, computed from the BEV’s ALS laser terrain and the OpenStreetMap map. Tap a run on the map to open its card.' },
    unitsNote: { fr: 'Höss – Bärenalm', en: 'Höss – Bärenalm' },
    weather: { fr: 'Neige & météo à Hinterstoder', en: 'Snow & weather at Hinterstoder' },
    calib: { fr: 'calée sur Les Sybelles (même méthode)', en: 'calibrated on Les Sybelles (same method)' },
  },
};

const st = (src, id, name, elev, lat, lon, kind, at, of, short) => ({ src, id, name, short: short || name, elev, lat, lon, kind, at, of });
// nivo: GeoSphere Windischgarsten (600 m, 12.6 km from the box centre); auto: GeoSphere Windischgarsten (600 m, 13 km from the village)
const NIVO = st('geosphere', '108', 'Windischgarsten', 600, 47.7203, 14.3261, 'nivo', { fr: 'à Windischgarsten', en: 'at Windischgarsten' }, { fr: 'de Windischgarsten', en: 'of Windischgarsten' });
const AUTO = st('geosphere', '108', 'Windischgarsten', 600, 47.7203, 14.3261, 'auto', { fr: 'à Windischgarsten', en: 'at Windischgarsten' }, { fr: 'de Windischgarsten', en: 'of Windischgarsten' });

export const RESORTS = {
  'hinterstoder': {
    id: 'hinterstoder', name: 'Hinterstoder', app: 'Hinterstoder Météo',
    at: { fr: 'à Hinterstoder', en: 'at Hinterstoder' }, of: { fr: 'de Hinterstoder', en: 'of Hinterstoder' },
    region: { fr: 'Haute-Autriche, Autriche', en: 'Upper Austria, Austria' },
    nivo: NIVO, auto: AUTO, stations: [AUTO],
    lat: 47.6998, lon: 14.1554, elev: 589,
    base: { z: 589, name: 'Hinterstoder' },
    top: { z: 1986, at: [47.6550, 14.1772], name: 'Schafkögel' },
    low: { z: 589, name: 'Hinterstoder' },
    levels: [
      { z: 589, fr: 'Hinterstoder', en: 'Hinterstoder' },
      { z: 1986, fr: 'Schafkögel', en: 'Schafkögel' },
    ],
    map: { center: [14.17, 47.68], zoom: 12.7 },
    resortPage: { fr: 'https://www.hiwu.at/', en: 'https://www.hiwu.at/' },
    // EAWS avalanche bulletin (Lawinenwarndienst Oberösterreich), micro-region AT-04-04 "Phyrgas, Haller Mauern" at the village
    ava: { fr: 'région Phyrgas, Haller Mauern', en: 'Phyrgas, Haller Mauern region', region: 'AT-04-04', provider: 'eaws', service: 'Lawinenwarndienst Oberösterreich', url: 'https://www.land-oberoesterreich.gv.at/lawinenwarndienst.htm' },
    avaMassif: null,
    dataDir: '',
  },
};

export const COMMON = {
  nivo: NIVO, auto: AUTO,
  stations: [AUTO],
  // snow-depth stations for the snowpack calibration
  snowStations: [
    { src: 'geosphere', id: '108', name: 'Windischgarsten', elev: 600, lat: 47.7203, lon: 14.3261 },
    { src: 'geosphere', id: '9919', name: 'Windischgarsten', elev: 600, lat: 47.7203, lon: 14.3261 },
  ],
  bounds: [[14.027, 47.57], [14.312, 47.789]],
  places: [
    { name: 'Hinterstoder', lat: 47.6998, lon: 14.1554, z: 589, kind: 'village' },
    { name: 'Schafkögel', lat: 47.655, lon: 14.1772, z: 1986, kind: 'peak' },
  ],
};

export const MF = null;
export const cams = () => [];
