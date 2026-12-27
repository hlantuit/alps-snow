// Malbun (Liechtenstein): written by .work/it/italy20.mjs (2026-12-09) from a hand-written spec
// (rough box, sectors, villages, operator, neighbours) and open lookups: box and lift tops from OpenStreetMap, village
// positions from OSM place nodes, elevations swissALTI3D, regional weather stations (recent
// temperature and snow depth checked), SLF avalanche sector at the village.
export const DOMAIN = { id: 'malbun', name: 'Malbun', country: 'LI', region: { fr: 'Liechtenstein', en: 'Liechtenstein' },
  at: { fr: 'à Malbun', en: 'at Malbun' }, of: { fr: 'de Malbun', en: 'of Malbun' }, mapLabel: 'Relief de Malbun',
  credits: { fr: 'Stations <a href="https://www.slf.ch/" target="_blank" rel="noopener">SLF</a>, données ouvertes',
    en: '<a href="https://www.slf.ch/" target="_blank" rel="noopener">SLF</a> stations, open data' },
  // box of the OpenStreetMap runs and lifts (0.5-99.5 % of their vertices, +800 m)
  bbox: { s: 47.083, w: 9.591, n: 47.117, e: 9.631 },
  snowAoi: [9.591, 47.083, 9.631, 47.117],
  // no resort report: no open resort snow-report feed here
  runs: {
    KEEP: {},
    // neighbouring ski areas whose OSM outline lies inside the box
    OTHER_AREAS: /(?!)/i,
    EXCLUDE_NAMES: /(?!)/, // keep unnamed OSM runs: shown as links
    SECTOR_OF: {},
    RESORTS: [
      { id: 'malbun', name: 'Malbun', ref: [9.61, 47.1], village: [9.6083, 47.1026] },
    ],
    OFFICIAL: null, // no Lumiplan map: OpenStreetMap alone
    MELT_POINT: [9.611, 47.1],
  },
  runsApp: {
    unit: 'sector', center: [9.611, 47.1], zoom: 13.6,
    official: { open: 'https://www.bergbahnen.li/winter/pisten-und-bahnen', url: 'https://www.bergbahnen.li/', host: 'bergbahnen.li', of: { fr: 'de Malbun', en: 'Malbun' } },
    short: {malbun:'Malbun'},
    kicker: { fr: 'Malbun en chiffres', en: 'Malbun in numbers' },
    lead: { fr: 'Longueur, dénivelé, pente, soleil, neige : chaque piste de Malbun, calculée à partir du relief swissALTI3D de swisstopo et de la carte OpenStreetMap. Touchez une piste sur la carte pour ouvrir sa fiche.',
      en: 'Length, drop, slope, sun, snow: every run of Malbun, computed from swisstopo’s swissALTI3D terrain and the OpenStreetMap map. Tap a run on the map to open its card.' },
    unitsNote: { fr: 'Malbun', en: 'Malbun' },
    weather: { fr: 'Neige & météo à Malbun', en: 'Snow & weather at Malbun' },
    calib: { fr: 'calée sur Les Sybelles (même méthode)', en: 'calibrated on Les Sybelles (same method)' },
  },
};

const st = (src, id, name, elev, lat, lon, kind, at, of, short) => ({ src, id, name, short: short || name, elev, lat, lon, kind, at, of });
// nivo: slf Bärgtälli (1974 m, 1.3 km from the box centre); auto: slf Bärgtälli (1974 m, 1.6 km from the village)
const NIVO = st('slf', 'MLB2', 'Bärgtälli', 1974, 47.0885, 9.6118, 'nivo', { fr: 'à Bärgtälli', en: 'at Bärgtälli' }, { fr: 'de Bärgtälli', en: 'of Bärgtälli' });
const AUTO = st('slf', 'MLB2', 'Bärgtälli', 1974, 47.0885, 9.6118, 'auto', { fr: 'à Bärgtälli', en: 'at Bärgtälli' }, { fr: 'de Bärgtälli', en: 'of Bärgtälli' });

export const RESORTS = {
  'malbun': {
    id: 'malbun', name: 'Malbun', app: 'Malbun Météo',
    at: { fr: 'à Malbun', en: 'at Malbun' }, of: { fr: 'de Malbun', en: 'of Malbun' },
    region: { fr: 'Liechtenstein', en: 'Liechtenstein' },
    nivo: NIVO, auto: AUTO, stations: [AUTO],
    lat: 47.1026, lon: 9.6083, elev: 1603,
    base: { z: 1603, name: 'Malbun' },
    top: { z: 1991, at: [47.1029, 9.6195], name: 'Sareis' },
    low: { z: 1603, name: 'Malbun' },
    levels: [
      { z: 1603, fr: 'Malbun', en: 'Malbun' },
      { z: 1991, fr: 'Sareis', en: 'Sareis' },
    ],
    map: { center: [9.611, 47.1], zoom: 13.5 },
    resortPage: { fr: 'https://www.bergbahnen.li/', en: 'https://www.bergbahnen.li/' },
    ava: { fr: 'secteur Liechtenstein', en: 'Liechtenstein sector', region: 'CH-3311', provider: 'slf', url: 'https://www.slf.ch/fr/bulletin-davalanches-et-situation-nivologique/' },
    avaMassif: null,
    dataDir: '',
  },
};

export const COMMON = {
  nivo: NIVO, auto: AUTO,
  stations: [AUTO],
  // snow-depth stations for the snowpack calibration
  snowStations: [
    { src: 'slf', id: 'MLB2', name: 'Bärgtälli', elev: 1974, lat: 47.0885, lon: 9.6118 },
    { src: 'slf', id: 'TAM2', name: 'Wildsee', elev: 2468, lat: 46.9684, lon: 9.3909 },
  ],
  bounds: [[9.471, 47.003], [9.751, 47.197]],
  places: [
    { name: 'Malbun', lat: 47.1026, lon: 9.6083, z: 1603, kind: 'village' },
    { name: 'Sareis', lat: 47.1029, lon: 9.6195, z: 1991, kind: 'peak' },
  ],
};

export const MF = null;
export const cams = () => [];
