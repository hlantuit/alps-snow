// Adelboden-Lenk (Bern, Switzerland): written by .work/ch/swiss20.mjs (2026-12-08) from a hand-written spec
// (rough box, sectors, village, operator) and open lookups: box and lift tops from OpenStreetMap, elevations swissALTI3D,
// stations MeteoSwiss SwissMetNet (nearest with snow depth) and SLF IMIS (flat-field snow), SLF warning sector at the village.
export const DOMAIN = { id: 'adelboden-lenk', name: 'Adelboden-Lenk', country: 'CH', region: { fr: 'Berne, Suisse', en: 'Bern, Switzerland' },
  at: { fr: 'à Adelboden-Lenk', en: 'at Adelboden-Lenk' }, of: { fr: 'd’Adelboden-Lenk', en: 'of Adelboden-Lenk' }, mapLabel: 'Relief d’Adelboden-Lenk',
  credits: { fr: 'Stations <a href="https://www.meteosuisse.admin.ch/" target="_blank" rel="noopener">MétéoSuisse</a> et <a href="https://www.slf.ch/" target="_blank" rel="noopener">SLF</a>, données ouvertes',
    en: '<a href="https://www.meteoswiss.admin.ch/" target="_blank" rel="noopener">MeteoSwiss</a> and <a href="https://www.slf.ch/" target="_blank" rel="noopener">SLF</a> stations, open data' },
  // box of the OpenStreetMap runs and lifts (0.5-99.5 % of their vertices, +800 m)
  bbox: { s: 46.419, w: 7.401, n: 46.53, e: 7.63 },
  snowAoi: [7.401, 46.419, 7.63, 46.53],
  // no resort report: Switzerland has no open resort snow-report feed
  runs: {
    KEEP: {},
    OTHER_AREAS: /(?!)/, // no neighbouring area inside the box
    EXCLUDE_NAMES: /(?!)/, // keep unnamed OSM runs (many Swiss runs have no name in OSM): shown as links
    SECTOR_OF: {},
    RESORTS: [
      { id: 'adelboden', name: 'Adelboden', ref: [7.54, 46.47], village: [7.56, 46.492] },
      { id: 'lenk', name: 'Lenk', ref: [7.46, 46.43], village: [7.443, 46.457] },
    ],
    OFFICIAL: null, // no Lumiplan map in Switzerland: OpenStreetMap alone
    MELT_POINT: [7.515, 46.475],
  },
  runsApp: {
    unit: 'sector', center: [7.515, 46.475], zoom: 11.4,
    official: { open: 'https://www.adelboden-lenk.ch/betriebszeiten', url: 'https://www.adelboden-lenk.ch/', host: 'adelboden-lenk.ch', of: { fr: 'd’Adelboden-Lenk', en: 'Adelboden-Lenk' } },
    short: {adelboden:'Adelboden',lenk:'Lenk'},
    kicker: { fr: 'Adelboden-Lenk en chiffres', en: 'Adelboden-Lenk in numbers' },
    lead: { fr: 'Longueur, dénivelé, pente, soleil, neige : chaque piste d’Adelboden-Lenk, calculée à partir du relief swissALTI3D de swisstopo et de la carte OpenStreetMap. Touchez une piste sur la carte pour ouvrir sa fiche.',
      en: 'Length, drop, slope, sun, snow: every run of Adelboden-Lenk, computed from swisstopo’s swissALTI3D terrain and the OpenStreetMap map. Tap a run on the map to open its card.' },
    unitsNote: { fr: 'Adelboden et Lenk', en: 'Adelboden and Lenk' },
    weather: { fr: 'Neige & météo à Adelboden-Lenk', en: 'Snow & weather at Adelboden-Lenk' },
    calib: { fr: 'calée sur Les Sybelles (même méthode)', en: 'calibrated on Les Sybelles (same method)' },
  },
};

const st = (src, id, name, elev, lat, lon, kind, at, of, short) => ({ src, id, name, short: short || name, elev, lat, lon, kind, at, of });
// nivo: SLF IMIS Färmel (1971 m, flat snow field, 5.3 km from the box centre); auto: MeteoSwiss Adelboden (1321 m, 0.1 km from the village)
const NIVO = st('slf', 'FAE2', 'Färmel', 1971, 46.5204, 7.4952, 'nivo', { fr: 'à Färmel', en: 'at Färmel' }, { fr: 'de Färmel', en: 'of Färmel' });
const AUTO = st('meteoswiss', 'ABO', 'Adelboden', 1321, 46.491703, 7.560703, 'auto', { fr: 'à Adelboden', en: 'at Adelboden' }, { fr: 'd’Adelboden', en: 'of Adelboden' });

export const RESORTS = {
  'adelboden-lenk': {
    id: 'adelboden-lenk', name: 'Adelboden-Lenk', app: 'Adelboden-Lenk Météo',
    at: { fr: 'à Adelboden-Lenk', en: 'at Adelboden-Lenk' }, of: { fr: 'd’Adelboden-Lenk', en: 'of Adelboden-Lenk' },
    region: { fr: 'Berne, Suisse', en: 'Bern, Switzerland' },
    nivo: NIVO, auto: AUTO, stations: [NIVO, AUTO],
    lat: 46.492, lon: 7.56, elev: 1331,
    base: { z: 1331, name: 'Adelboden' },
    top: { z: 2341, at: [46.3981, 7.6162], name: 'Daubensee' },
    low: { z: 1331, name: 'Adelboden' },
    levels: [
      { z: 1331, fr: 'Adelboden', en: 'Adelboden' },
      { z: 1636, fr: 'Stoss', en: 'Stoss' },
      { z: 2023, fr: 'Widerhubel', en: 'Widerhubel' },
      { z: 2341, fr: 'Daubensee', en: 'Daubensee' },
    ],
    map: { center: [7.515, 46.475], zoom: 11.3 },
    resortPage: { fr: 'https://www.adelboden-lenk.ch/', en: 'https://www.adelboden-lenk.ch/' },
    // SLF avalanche bulletin, warning sector 1226 "Adelboden" (findByLocWGS84 at the village)
    ava: { fr: 'secteur Adelboden', en: 'Adelboden sector', region: 'CH-1226', provider: 'slf', url: 'https://www.slf.ch/fr/bulletin-davalanches-et-situation-nivologique/' },
    avaMassif: null,
    dataDir: '',
  },
};

export const COMMON = {
  nivo: NIVO, auto: AUTO,
  stations: [NIVO, AUTO],
  // snow-depth stations for the snowpack calibration (flat snow sites)
  snowStations: [
    { src: 'meteoswiss', id: 'ABO', name: 'Adelboden', elev: 1321, lat: 46.491703, lon: 7.560703 },
    { src: 'slf', id: 'FAE2', name: 'Färmel', elev: 1971, lat: 46.5204, lon: 7.4952 },
    { src: 'slf', id: 'ADE2', name: 'Engstligenalp', elev: 2304, lat: 46.4344, lon: 7.5826 },
    { src: 'slf', id: 'OTT2', name: 'Ottere', elev: 2017, lat: 46.5397, lon: 7.5616 },
    { src: 'slf', id: 'ELS2', name: 'Elsige', elev: 2143, lat: 46.5296, lon: 7.6416 },
  ],
  bounds: [[7.281, 46.339], [7.75, 46.61]],
  places: [
    { name: 'Adelboden', lat: 46.492, lon: 7.56, z: 1331, kind: 'village' },
    { name: 'Lenk', lat: 46.457, lon: 7.443, z: 1061, kind: 'village' },
    { name: 'Stoss', lat: 46.4405, lon: 7.4289, z: 1636, kind: 'hamlet' },
    { name: 'Widerhubel', lat: 46.5126, lon: 7.6231, z: 2023, kind: 'hamlet' },
    { name: 'Daubensee', lat: 46.3981, lon: 7.6162, z: 2341, kind: 'peak' },
  ],
};

export const MF = null;
export const cams = () => [];
