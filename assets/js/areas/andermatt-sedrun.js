// Andermatt Sedrun Disentis (Uri, Switzerland): written by .work/ch/swiss20.mjs (2026-12-08) from a hand-written spec
// (rough box, sectors, village, operator) and open lookups: box and lift tops from OpenStreetMap, elevations swissALTI3D,
// stations MeteoSwiss SwissMetNet (nearest with snow depth) and SLF IMIS (flat-field snow), SLF warning sector at the village.
export const DOMAIN = { id: 'andermatt-sedrun', name: 'Andermatt Sedrun Disentis', country: 'CH', region: { fr: 'Uri, Suisse', en: 'Uri, Switzerland' },
  at: { fr: 'à Andermatt Sedrun Disentis', en: 'at Andermatt Sedrun Disentis' }, of: { fr: 'd’Andermatt Sedrun Disentis', en: 'of Andermatt Sedrun Disentis' }, mapLabel: 'Relief d’Andermatt Sedrun Disentis',
  credits: { fr: 'Stations <a href="https://www.meteosuisse.admin.ch/" target="_blank" rel="noopener">MétéoSuisse</a> et <a href="https://www.slf.ch/" target="_blank" rel="noopener">SLF</a>, données ouvertes',
    en: '<a href="https://www.meteoswiss.admin.ch/" target="_blank" rel="noopener">MeteoSwiss</a> and <a href="https://www.slf.ch/" target="_blank" rel="noopener">SLF</a> stations, open data' },
  // box of the OpenStreetMap runs and lifts (0.5-99.5 % of their vertices, +800 m)
  bbox: { s: 46.591, w: 8.586, n: 46.729, e: 8.847 },
  snowAoi: [8.586, 46.591, 8.847, 46.729],
  // no resort report: Switzerland has no open resort snow-report feed
  runs: {
    CHAIN: ["Passstrasse|blue"],
    KEEP: {},
    OTHER_AREAS: /(?!)/, // no neighbouring area inside the box
    EXCLUDE_NAMES: /(?!)/, // keep unnamed OSM runs (many Swiss runs have no name in OSM): shown as links
    SECTOR_OF: {},
    RESORTS: [
      { id: 'gemsstock', name: 'Gemsstock', ref: [8.605, 46.61], village: [8.594, 46.635] },
      { id: 'oberalp', name: 'Nätschen – Oberalp', ref: [8.665, 46.65], village: [8.594, 46.635] },
      { id: 'sedrun', name: 'Sedrun', ref: [8.76, 46.665], village: [8.774, 46.68] },
      { id: 'disentis', name: 'Disentis', ref: [8.85, 46.68], village: [8.853, 46.703] },
    ],
    OFFICIAL: null, // no Lumiplan map in Switzerland: OpenStreetMap alone
    MELT_POINT: [8.717, 46.66],
  },
  runsApp: {
    unit: 'sector', center: [8.717, 46.66], zoom: 11.2,
    official: { open: 'https://live.andermatt-sedrun-disentis.ch/start/alle', url: 'https://www.andermatt-sedrun-disentis.ch/', host: 'andermatt-sedrun-disentis.ch', of: { fr: 'd’Andermatt Sedrun Disentis', en: 'Andermatt Sedrun Disentis' } },
    short: {gemsstock:'Gemsstock',oberalp:'Nätschen',sedrun:'Sedrun',disentis:'Disentis'},
    kicker: { fr: 'Andermatt Sedrun Disentis en chiffres', en: 'Andermatt Sedrun Disentis in numbers' },
    lead: { fr: 'Longueur, dénivelé, pente, soleil, neige : chaque piste d’Andermatt Sedrun Disentis, calculée à partir du relief swissALTI3D de swisstopo et de la carte OpenStreetMap. Touchez une piste sur la carte pour ouvrir sa fiche.',
      en: 'Length, drop, slope, sun, snow: every run of Andermatt Sedrun Disentis, computed from swisstopo’s swissALTI3D terrain and the OpenStreetMap map. Tap a run on the map to open its card.' },
    unitsNote: { fr: 'Gemsstock, Nätschen – Oberalp, Sedrun et Disentis', en: 'Gemsstock, Nätschen – Oberalp, Sedrun and Disentis' },
    weather: { fr: 'Neige & météo à Andermatt Sedrun Disentis', en: 'Snow & weather at Andermatt Sedrun Disentis' },
    calib: { fr: 'calée sur Les Sybelles (même méthode)', en: 'calibrated on Les Sybelles (same method)' },
  },
};

const st = (src, id, name, elev, lat, lon, kind, at, of, short) => ({ src, id, name, short: short || name, elev, lat, lon, kind, at, of });
// nivo: SLF IMIS Culmatsch (2262 m, flat snow field, 2.7 km from the box centre); auto: MeteoSwiss Andermatt (1435 m, 1.1 km from the village)
const NIVO = st('slf', 'TUJ2', 'Culmatsch', 2262, 46.6839, 8.7238, 'nivo', { fr: 'à Culmatsch', en: 'at Culmatsch' }, { fr: 'de Culmatsch', en: 'of Culmatsch' });
const AUTO = st('meteoswiss', 'ANT', 'Andermatt', 1435, 46.630914, 8.580553, 'auto', { fr: 'à Andermatt', en: 'at Andermatt' }, { fr: 'd’Andermatt', en: 'of Andermatt' });

export const RESORTS = {
  'andermatt-sedrun': {
    id: 'andermatt-sedrun', name: 'Andermatt Sedrun Disentis', app: 'Andermatt Sedrun Disentis Météo',
    at: { fr: 'à Andermatt Sedrun Disentis', en: 'at Andermatt Sedrun Disentis' }, of: { fr: 'd’Andermatt Sedrun Disentis', en: 'of Andermatt Sedrun Disentis' },
    region: { fr: 'Uri, Suisse', en: 'Uri, Switzerland' },
    nivo: NIVO, auto: AUTO, stations: [NIVO, AUTO],
    lat: 46.635, lon: 8.594, elev: 1439,
    base: { z: 1439, name: 'Andermatt' },
    top: { z: 3139, at: [46.5725, 8.8300], name: 'Scopi' },
    low: { z: 1439, name: 'Andermatt' },
    levels: [
      { z: 1439, fr: 'Andermatt', en: 'Andermatt' },
      { z: 2026, fr: 'Lutersee', en: 'Lutersee' },
      { z: 2657, fr: 'Schneehüenerstock', en: 'Schneehüenerstock' },
      { z: 3139, fr: 'Scopi', en: 'Scopi' },
    ],
    map: { center: [8.717, 46.66], zoom: 11.1 },
    resortPage: { fr: 'https://www.andermatt-sedrun-disentis.ch/', en: 'https://www.andermatt-sedrun-disentis.ch/' },
    // SLF avalanche bulletin, warning sector 2223 "Nördliche Urseren" (findByLocWGS84 at the village)
    ava: { fr: 'secteur Nördliche Urseren', en: 'Nördliche Urseren sector', region: 'CH-2223', provider: 'slf', url: 'https://www.slf.ch/fr/bulletin-davalanches-et-situation-nivologique/' },
    avaMassif: null,
    dataDir: '',
  },
};

export const COMMON = {
  nivo: NIVO, auto: AUTO,
  stations: [NIVO, AUTO],
  // snow-depth stations for the snowpack calibration (flat snow sites)
  snowStations: [
    { src: 'meteoswiss', id: 'ANT', name: 'Andermatt', elev: 1435, lat: 46.630914, lon: 8.580553 },
    { src: 'slf', id: 'TUJ3', name: 'Nual', elev: 2211, lat: 46.647, lon: 8.7402 },
    { src: 'slf', id: 'TUJ2', name: 'Culmatsch', elev: 2262, lat: 46.6839, lon: 8.7238 },
    { src: 'slf', id: 'GOS2', name: 'Rientallücke', elev: 2325, lat: 46.6733, lon: 8.6318 },
    { src: 'slf', id: 'RNZ3', name: 'Rienzenstock', elev: 2390, lat: 46.6848, lon: 8.626 },
  ],
  bounds: [[8.466, 46.511], [8.967, 46.809]],
  places: [
    { name: 'Andermatt', lat: 46.635, lon: 8.594, z: 1439, kind: 'village' },
    { name: 'Sedrun', lat: 46.68, lon: 8.774, z: 1403, kind: 'village' },
    { name: 'Disentis', lat: 46.703, lon: 8.853, z: 1124, kind: 'village' },
    { name: 'Lutersee', lat: 46.6225, lon: 8.6038, z: 2026, kind: 'hamlet' },
    { name: 'Schneehüenerstock', lat: 46.6704, lon: 8.6558, z: 2657, kind: 'hamlet' },
    { name: 'Scopi', lat: 46.5725, lon: 8.83, z: 3139, kind: 'peak' },
  ],
};

export const MF = null;
export const cams = () => [];
