// Schmittenhöhe Zell am See (Salzburg, Austria): written by .work/at/austria20.mjs (2026-12-10) from a hand-written spec
// (rough box, sectors, villages, operator, neighbours) and open lookups: box and lift tops from OpenStreetMap, village
// positions from OSM place nodes, elevations BEV ALS DTM, GeoSphere Austria stations (recent temperature and snow depth
// checked), EAWS micro-region of the avalanche bulletin at the village.
export const DOMAIN = { id: 'schmitten', name: 'Schmittenhöhe Zell am See', country: 'AT', region: { fr: 'Salzbourg, Autriche', en: 'Salzburg, Austria' },
  at: { fr: 'à Schmittenhöhe Zell am See', en: 'at Schmittenhöhe Zell am See' }, of: { fr: 'de Schmittenhöhe Zell am See', en: 'of Schmittenhöhe Zell am See' }, mapLabel: 'Relief de Schmittenhöhe Zell am See',
  credits: { fr: 'Stations <a href="https://data.hub.geosphere.at/" target="_blank" rel="noopener">GeoSphere Austria</a>, données ouvertes',
    en: '<a href="https://data.hub.geosphere.at/" target="_blank" rel="noopener">GeoSphere Austria</a> stations, open data' },
  // box of the OpenStreetMap runs and lifts (0.5-99.5 % of their vertices, +800 m)
  bbox: { s: 47.26, w: 12.706, n: 47.36, e: 12.804 },
  snowAoi: [12.706, 47.26, 12.804, 47.36],
  // no resort report: Austria has no open resort snow-report feed
  runs: {
    CHAIN: ["Südabfahrt|red"],
    KEEP: {},
    // neighbouring ski areas whose OSM outline lies inside the box
    OTHER_AREAS: /kaprun|maiskogel|kitzsteinhorn|saalbach|hinterglemm|leogang/i,
    EXCLUDE_NAMES: /(?!)/, // keep unnamed OSM runs: shown as links
    SECTOR_OF: {},
    RESORTS: [
      { id: 'schmitten', name: 'Schmittenhöhe – Areit', ref: [12.76, 47.31], village: [12.7963, 47.324] },
    ],
    OFFICIAL: null, // no Lumiplan map in Austria: OpenStreetMap alone
    MELT_POINT: [12.755, 47.31],
  },
  runsApp: {
    unit: 'sector', center: [12.755, 47.31], zoom: 12.1,
    official: { open: 'https://www.schmitten.at/en/Winter-on-the-mountain/Skiing/Open-slopes-facilities', url: 'https://www.schmitten.at/', host: 'schmitten.at', of: { fr: 'de Schmittenhöhe Zell am See', en: 'Schmittenhöhe Zell am See' } },
    short: {schmitten:'Schmittenhöhe'},
    kicker: { fr: 'Schmittenhöhe Zell am See en chiffres', en: 'Schmittenhöhe Zell am See in numbers' },
    lead: { fr: 'Longueur, dénivelé, pente, soleil, neige : chaque piste de Schmittenhöhe Zell am See, calculée à partir du relief laser ALS du BEV et de la carte OpenStreetMap. Touchez une piste sur la carte pour ouvrir sa fiche.',
      en: 'Length, drop, slope, sun, snow: every run of Schmittenhöhe Zell am See, computed from the BEV’s ALS laser terrain and the OpenStreetMap map. Tap a run on the map to open its card.' },
    unitsNote: { fr: 'Schmittenhöhe – Areit', en: 'Schmittenhöhe – Areit' },
    weather: { fr: 'Neige & météo à Schmittenhöhe Zell am See', en: 'Snow & weather at Schmittenhöhe Zell am See' },
    calib: { fr: 'calée sur Les Sybelles (même méthode)', en: 'calibrated on Les Sybelles (same method)' },
  },
};

const st = (src, id, name, elev, lat, lon, kind, at, of, short) => ({ src, id, name, short: short || name, elev, lat, lon, kind, at, of });
// nivo: GeoSphere Saalbach (975 m, 11.8 km from the box centre); auto: GeoSphere Zell am See (754 m, 3.9 km from the village)
const NIVO = st('geosphere', '83', 'Saalbach', 975, 47.3879, 12.6484, 'nivo', { fr: 'à Saalbach', en: 'at Saalbach' }, { fr: 'de Saalbach', en: 'of Saalbach' });
const AUTO = st('geosphere', '113', 'Zell am See', 754, 47.29, 12.7864, 'auto', { fr: 'à Zell am See', en: 'at Zell am See' }, { fr: 'de Zell am See', en: 'of Zell am See' });

export const RESORTS = {
  'schmitten': {
    id: 'schmitten', name: 'Schmittenhöhe Zell am See', app: 'Schmittenhöhe Zell am See Météo',
    at: { fr: 'à Schmittenhöhe Zell am See', en: 'at Schmittenhöhe Zell am See' }, of: { fr: 'de Schmittenhöhe Zell am See', en: 'of Schmittenhöhe Zell am See' },
    region: { fr: 'Salzbourg, Autriche', en: 'Salzburg, Austria' },
    nivo: NIVO, auto: AUTO, stations: [NIVO, AUTO],
    lat: 47.324, lon: 12.7963, elev: 767,
    base: { z: 767, name: 'Zell am See' },
    top: { z: 1964, at: [47.3292, 12.7373], name: 'Schmittenhöhe' },
    low: { z: 767, name: 'Zell am See' },
    levels: [
      { z: 767, fr: 'Zell am See', en: 'Zell am See' },
      { z: 1758, fr: 'Wankrautkopf', en: 'Wankrautkopf' },
      { z: 1964, fr: 'Schmittenhöhe', en: 'Schmittenhöhe' },
    ],
    map: { center: [12.755, 47.31], zoom: 12 },
    resortPage: { fr: 'https://www.schmitten.at/', en: 'https://www.schmitten.at/' },
    // EAWS avalanche bulletin (Lawinenwarndienst Salzburg), micro-region AT-05-14 "Kitzbüheler Alpen Glemmtal" at the village
    ava: { fr: 'région Kitzbüheler Alpen Glemmtal', en: 'Kitzbüheler Alpen Glemmtal region', region: 'AT-05-14', provider: 'eaws', service: 'Lawinenwarndienst Salzburg', url: 'https://lawine.salzburg.at/' },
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
  bounds: [[12.586, 47.18], [12.924, 47.44]],
  places: [
    { name: 'Zell am See', lat: 47.324, lon: 12.7963, z: 767, kind: 'village' },
    { name: 'Wankrautkopf', lat: 47.3456, lon: 12.7689, z: 1758, kind: 'hamlet' },
    { name: 'Schmittenhöhe', lat: 47.3292, lon: 12.7373, z: 1964, kind: 'peak' },
  ],
};

export const MF = null;
export const cams = () => [];
