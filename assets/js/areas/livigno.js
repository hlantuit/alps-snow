// Livigno (Lombardy, Italy): written by .work/it/italy20.mjs (2026-12-09) from a hand-written spec
// (rough box, sectors, villages, operator, neighbours) and open lookups: box and lift tops from OpenStreetMap, village
// positions from OSM place nodes, elevations South Tyrol DTM 2.5 m / TINITALY 10 m, regional weather stations (recent
// temperature and snow depth checked), EAWS micro-region of the avalanche bulletin at the village.
export const DOMAIN = { id: 'livigno', name: 'Livigno', country: 'IT', region: { fr: 'Lombardie, Italie', en: 'Lombardy, Italy' },
  at: { fr: 'à Livigno', en: 'at Livigno' }, of: { fr: 'de Livigno', en: 'of Livigno' }, mapLabel: 'Relief de Livigno',
  credits: { fr: 'Stations <a href="https://www.arpalombardia.it/" target="_blank" rel="noopener">ARPA Lombardia</a> et <a href="https://www.slf.ch/" target="_blank" rel="noopener">SLF</a>, données ouvertes',
    en: '<a href="https://www.arpalombardia.it/" target="_blank" rel="noopener">ARPA Lombardia</a> and <a href="https://www.slf.ch/" target="_blank" rel="noopener">SLF</a> stations, open data' },
  // box of the OpenStreetMap runs and lifts (0.5-99.5 % of their vertices, +800 m)
  bbox: { s: 46.501, w: 10.067, n: 46.556, e: 10.181 },
  snowAoi: [10.067, 46.501, 10.181, 46.556],
  // no resort report: no open resort snow-report feed here
  runs: {
    KEEP: {},
    // neighbouring ski areas whose OSM outline lies inside the box
    OTHER_AREAS: /bormio|santa caterina|samnaun/i,
    EXCLUDE_NAMES: /(?!)/, // keep unnamed OSM runs: shown as links
    SECTOR_OF: {},
    RESORTS: [
      { id: 'carosello', name: 'Carosello 3000', ref: [10.12, 46.55], village: [10.136, 46.5382] },
      { id: 'mottolino', name: 'Mottolino', ref: [10.17, 46.52], village: [10.136, 46.5382] },
    ],
    OFFICIAL: null, // no Lumiplan map: OpenStreetMap alone
    MELT_POINT: [10.124, 46.528],
  },
  runsApp: {
    unit: 'sector', center: [10.124, 46.528], zoom: 12.4,
    official: { open: 'https://www.skipasslivigno.com/it/impianti-e-piste/', url: 'https://www.skipasslivigno.com/', host: 'skipasslivigno.com', of: { fr: 'de Livigno', en: 'Livigno' } },
    short: {carosello:'Carosello 3000',mottolino:'Mottolino'},
    kicker: { fr: 'Livigno en chiffres', en: 'Livigno in numbers' },
    lead: { fr: 'Longueur, dénivelé, pente, soleil, neige : chaque piste de Livigno, calculée à partir du relief TINITALY de l’INGV (10 m) et de la carte OpenStreetMap. Touchez une piste sur la carte pour ouvrir sa fiche.',
      en: 'Length, drop, slope, sun, snow: every run of Livigno, computed from INGV’s TINITALY terrain (10 m) and the OpenStreetMap map. Tap a run on the map to open its card.' },
    unitsNote: { fr: 'Carosello 3000 et Mottolino', en: 'Carosello 3000 and Mottolino' },
    weather: { fr: 'Neige & météo à Livigno', en: 'Snow & weather at Livigno' },
    calib: { fr: 'calée sur Les Sybelles (même méthode)', en: 'calibrated on Les Sybelles (same method)' },
  },
};

const st = (src, id, name, elev, lat, lon, kind, at, of, short) => ({ src, id, name, short: short || name, elev, lat, lon, kind, at, of });
// nivo: arpal Valdidentro Monte Trela (2330 m, 11.3 km from the box centre); auto: arpal Livigno Mottolino (1869 m, 0.6 km from the village)
const NIVO = st('arpal', '86/85/84', 'Valdidentro Monte Trela', 2330, 46.5028, 10.2674, 'nivo', { fr: 'à Valdidentro Monte Trela', en: 'at Valdidentro Monte Trela' }, { fr: 'de Valdidentro Monte Trela', en: 'of Valdidentro Monte Trela' });
const AUTO = st('arpal', '22678/22671/22682/22683', 'Livigno Mottolino', 1869, 46.5357, 10.1435, 'auto', { fr: 'à Livigno Mottolino', en: 'at Livigno Mottolino' }, { fr: 'de Livigno Mottolino', en: 'of Livigno Mottolino' });

export const RESORTS = {
  'livigno': {
    id: 'livigno', name: 'Livigno', app: 'Livigno Météo',
    at: { fr: 'à Livigno', en: 'at Livigno' }, of: { fr: 'de Livigno', en: 'of Livigno' },
    region: { fr: 'Lombardie, Italie', en: 'Lombardy, Italy' },
    nivo: NIVO, auto: AUTO, stations: [NIVO, AUTO],
    lat: 46.5382, lon: 10.136, elev: 1819,
    base: { z: 1819, name: 'Livigno' },
    top: { z: 2787, at: [46.5264, 10.0907], name: 'Blesaccia' },
    low: { z: 1819, name: 'Livigno' },
    levels: [
      { z: 1819, fr: 'Livigno', en: 'Livigno' },
      { z: 2222, fr: 'Valfin', en: 'Valfin' },
      { z: 2448, fr: 'Trepalle', en: 'Trepalle' },
      { z: 2787, fr: 'Blesaccia', en: 'Blesaccia' },
    ],
    map: { center: [10.124, 46.528], zoom: 12.3 },
    resortPage: { fr: 'https://www.skipasslivigno.com/', en: 'https://www.skipasslivigno.com/' },
    // EAWS avalanche bulletin (ARPA Lombardia / AINEVA), micro-region IT-25-SO-03 "Alpi Retiche Orientali" at the village
    ava: { fr: 'zone Alpi Retiche Orientali', en: 'Alpi Retiche Orientali zone', region: 'IT-25-SO-03', provider: 'eaws', service: 'ARPA Lombardia / AINEVA', url: 'https://bollettini.aineva.it/' },
    avaMassif: null,
    dataDir: '',
  },
};

export const COMMON = {
  nivo: NIVO, auto: AUTO,
  stations: [NIVO, AUTO],
  // snow-depth stations for the snowpack calibration
  snowStations: [
    { src: 'arpal', id: '86/85/84', name: 'Valdidentro Monte Trela', elev: 2330, lat: 46.5028, lon: 10.2674 },
    { src: 'arpal', id: '8027/8029/8028/11760', name: 'Livigno La Vallaccia', elev: 2660, lat: 46.4773, lon: 10.1887 },
    { src: 'arpal', id: '22678/22671/22682/22683', name: 'Livigno Mottolino', elev: 1869, lat: 46.5357, lon: 10.1435 },
    { src: 'slf', id: 'BER2', name: 'Motta Bianca', elev: 2447, lat: 46.4206, lon: 10.0292 },
    { src: 'slf', id: 'OFE2', name: 'Murtaröl', elev: 2359, lat: 46.6317, lon: 10.2891 },
  ],
  bounds: [[9.947, 46.421], [10.301, 46.636]],
  places: [
    { name: 'Livigno', lat: 46.5382, lon: 10.136, z: 1819, kind: 'village' },
    { name: 'Valfin', lat: 46.5223, lon: 10.1456, z: 2222, kind: 'hamlet' },
    { name: 'Trepalle', lat: 46.5248, lon: 10.1614, z: 2448, kind: 'hamlet' },
    { name: 'Blesaccia', lat: 46.5264, lon: 10.0907, z: 2787, kind: 'peak' },
  ],
};

export const MF = null;
export const cams = () => [];
