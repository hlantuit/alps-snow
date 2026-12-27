// Grimentz-Zinal (Valais, Switzerland): written by .work/ch/swiss20.mjs (2026-12-08) from a hand-written spec
// (rough box, sectors, village, operator) and open lookups: box and lift tops from OpenStreetMap, elevations swissALTI3D,
// stations MeteoSwiss SwissMetNet (nearest with snow depth) and SLF IMIS (flat-field snow), SLF warning sector at the village.
export const DOMAIN = { id: 'grimentz-zinal', name: 'Grimentz-Zinal', country: 'CH', region: { fr: 'Valais, Suisse', en: 'Valais, Switzerland' },
  at: { fr: 'à Grimentz-Zinal', en: 'at Grimentz-Zinal' }, of: { fr: 'de Grimentz-Zinal', en: 'of Grimentz-Zinal' }, mapLabel: 'Relief de Grimentz-Zinal',
  credits: { fr: 'Stations <a href="https://www.meteosuisse.admin.ch/" target="_blank" rel="noopener">MétéoSuisse</a> et <a href="https://www.slf.ch/" target="_blank" rel="noopener">SLF</a>, données ouvertes',
    en: '<a href="https://www.meteoswiss.admin.ch/" target="_blank" rel="noopener">MeteoSwiss</a> and <a href="https://www.slf.ch/" target="_blank" rel="noopener">SLF</a> stations, open data' },
  // box of the OpenStreetMap runs and lifts (0.5-99.5 % of their vertices, +800 m)
  bbox: { s: 46.12, w: 7.52, n: 46.21, e: 7.633 },
  snowAoi: [7.52, 46.12, 7.633, 46.21],
  // no resort report: Switzerland has no open resort snow-report feed
  runs: {
    CHAIN: ["Avoin|blue", "Visivi|blue", "Panorama|blue"],
    KEEP: {},
    // neighbouring ski areas whose OSM outline lies inside the box
    // neighbouring ski areas whose OSM outline lies inside the box
    OTHER_AREAS: /saint.luc|chandolin/i,
    EXCLUDE_NAMES: /(?!)/, // keep unnamed OSM runs (many Swiss runs have no name in OSM): shown as links
    SECTOR_OF: {},
    RESORTS: [
      { id: 'grimentz', name: 'Grimentz', ref: [7.585, 46.17], village: [7.576, 46.18] },
      { id: 'zinal', name: 'Zinal – Sorebois', ref: [7.61, 46.14], village: [7.628, 46.135] },
    ],
    OFFICIAL: null, // no Lumiplan map in Switzerland: OpenStreetMap alone
    MELT_POINT: [7.576, 46.165],
  },
  runsApp: {
    unit: 'sector', center: [7.576, 46.165], zoom: 12.2,
    official: { open: 'https://www.valdanniviers.ch/fr/Z15114/infolive', url: 'https://www.grimentz-zinal.ch/', host: 'grimentz-zinal.ch', of: { fr: 'de Grimentz-Zinal', en: 'Grimentz-Zinal' } },
    short: {grimentz:'Grimentz',zinal:'Zinal'},
    kicker: { fr: 'Grimentz-Zinal en chiffres', en: 'Grimentz-Zinal in numbers' },
    lead: { fr: 'Longueur, dénivelé, pente, soleil, neige : chaque piste de Grimentz-Zinal, calculée à partir du relief swissALTI3D de swisstopo et de la carte OpenStreetMap. Touchez une piste sur la carte pour ouvrir sa fiche.',
      en: 'Length, drop, slope, sun, snow: every run of Grimentz-Zinal, computed from swisstopo’s swissALTI3D terrain and the OpenStreetMap map. Tap a run on the map to open its card.' },
    unitsNote: { fr: 'Grimentz et Zinal – Sorebois', en: 'Grimentz and Zinal – Sorebois' },
    weather: { fr: 'Neige & météo à Grimentz-Zinal', en: 'Snow & weather at Grimentz-Zinal' },
    calib: { fr: 'calée sur Les Sybelles (même méthode)', en: 'calibrated on Les Sybelles (same method)' },
  },
};

const st = (src, id, name, elev, lat, lon, kind, at, of, short) => ({ src, id, name, short: short || name, elev, lat, lon, kind, at, of });
// nivo: SLF IMIS Orzival (2640 m, flat snow field, 4.1 km from the box centre); auto: MeteoSwiss Zermatt (1638 m, 21.6 km from the village)
const NIVO = st('slf', 'ANV2', 'Orzival', 2640, 46.1883, 7.5354, 'nivo', { fr: 'à Orzival', en: 'at Orzival' }, { fr: 'd’Orzival', en: 'of Orzival' });
const AUTO = st('meteoswiss', 'ZER', 'Zermatt', 1638, 46.029272, 7.752433, 'auto', { fr: 'à Zermatt', en: 'at Zermatt' }, { fr: 'de Zermatt', en: 'of Zermatt' });

export const RESORTS = {
  'grimentz-zinal': {
    id: 'grimentz-zinal', name: 'Grimentz-Zinal', app: 'Grimentz-Zinal Météo',
    at: { fr: 'à Grimentz-Zinal', en: 'at Grimentz-Zinal' }, of: { fr: 'de Grimentz-Zinal', en: 'of Grimentz-Zinal' },
    region: { fr: 'Valais, Suisse', en: 'Valais, Switzerland' },
    nivo: NIVO, auto: AUTO, stations: [NIVO, AUTO],
    lat: 46.18, lon: 7.576, elev: 1566,
    base: { z: 1566, name: 'Grimentz' },
    top: { z: 2870, at: [46.1507, 7.5878], name: 'Corne de Sorebois' },
    low: { z: 1566, name: 'Grimentz' },
    levels: [
      { z: 1566, fr: 'Grimentz', en: 'Grimentz' },
      { z: 2129, fr: 'Bendolla', en: 'Bendolla' },
      { z: 2437, fr: 'Sorebois', en: 'Sorebois' },
      { z: 2870, fr: 'Corne de Sorebois', en: 'Corne de Sorebois' },
    ],
    map: { center: [7.576, 46.165], zoom: 12.1 },
    resortPage: { fr: 'https://www.grimentz-zinal.ch/', en: 'https://www.grimentz-zinal.ch/' },
    // SLF avalanche bulletin, warning sector 4124 "Val d'Anniviers" (findByLocWGS84 at the village)
    ava: { fr: 'secteur Val d\'Anniviers', en: 'Val d\'Anniviers sector', region: 'CH-4124', provider: 'slf', url: 'https://www.slf.ch/fr/bulletin-davalanches-et-situation-nivologique/' },
    avaMassif: null,
    dataDir: '',
  },
};

export const COMMON = {
  nivo: NIVO, auto: AUTO,
  stations: [NIVO, AUTO],
  // snow-depth stations for the snowpack calibration (flat snow sites)
  snowStations: [
    { src: 'meteoswiss', id: 'ZER', name: 'Zermatt', elev: 1638, lat: 46.029272, lon: 7.752433 },
    { src: 'slf', id: 'ANV2', name: 'Orzival', elev: 2640, lat: 46.1883, lon: 7.5354 },
    { src: 'slf', id: 'ANV3', name: 'Tracuit', elev: 2589, lat: 46.1212, lon: 7.6564 },
    { src: 'slf', id: 'ARO3', name: 'Bréona', elev: 2602, lat: 46.0874, lon: 7.5621 },
    { src: 'slf', id: 'STN2', name: 'Oberer Stelligletscher', elev: 2914, lat: 46.1678, lon: 7.7506 },
  ],
  bounds: [[7.4, 46.04], [7.753, 46.29]],
  places: [
    { name: 'Grimentz', lat: 46.18, lon: 7.576, z: 1566, kind: 'village' },
    { name: 'Zinal', lat: 46.135, lon: 7.628, z: 1689, kind: 'village' },
    { name: 'Bendolla', lat: 46.1806, lon: 7.558, z: 2129, kind: 'hamlet' },
    { name: 'Sorebois', lat: 46.1437, lon: 7.6029, z: 2437, kind: 'hamlet' },
    { name: 'Corne de Sorebois', lat: 46.1507, lon: 7.5878, z: 2870, kind: 'peak' },
  ],
};

export const MF = null;
export const cams = () => [];
