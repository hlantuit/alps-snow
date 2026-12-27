// Scuol – Motta Naluns (Graubünden, Switzerland): written by .work/ch/swiss20.mjs (2026-12-09) from a hand-written spec
// (rough box, sectors, village, operator) and open lookups: box and lift tops from OpenStreetMap, elevations swissALTI3D,
// stations MeteoSwiss SwissMetNet (nearest with snow depth) and SLF IMIS (flat-field snow), SLF warning sector at the village.
export const DOMAIN = { id: 'scuol', name: 'Scuol – Motta Naluns', country: 'CH', region: { fr: 'Grisons, Suisse', en: 'Graubünden, Switzerland' },
  at: { fr: 'à Scuol – Motta Naluns', en: 'at Scuol – Motta Naluns' }, of: { fr: 'de Scuol – Motta Naluns', en: 'of Scuol – Motta Naluns' }, mapLabel: 'Relief de Scuol – Motta Naluns',
  credits: { fr: 'Stations <a href="https://www.meteosuisse.admin.ch/" target="_blank" rel="noopener">MétéoSuisse</a> et <a href="https://www.slf.ch/" target="_blank" rel="noopener">SLF</a>, données ouvertes',
    en: '<a href="https://www.meteoswiss.admin.ch/" target="_blank" rel="noopener">MeteoSwiss</a> and <a href="https://www.slf.ch/" target="_blank" rel="noopener">SLF</a> stations, open data' },
  // box of the OpenStreetMap runs and lifts (0.5-99.5 % of their vertices, +800 m)
  bbox: { s: 46.787, w: 10.233, n: 46.852, e: 10.345 },
  snowAoi: [10.233, 46.787, 10.345, 46.852],
  // no resort report: Switzerland has no open resort snow-report feed
  runs: {
    KEEP: {},
    OTHER_AREAS: /(?!)/, // no neighbouring area inside the box
    EXCLUDE_NAMES: /(?!)/, // keep unnamed OSM runs (many Swiss runs have no name in OSM): shown as links
    SECTOR_OF: {},
    RESORTS: [
      { id: 'motta-naluns', name: 'Motta Naluns', ref: [10.28, 46.775], village: [10.3, 46.797] },
    ],
    OFFICIAL: null, // no Lumiplan map in Switzerland: OpenStreetMap alone
    MELT_POINT: [10.289, 46.82],
  },
  runsApp: {
    unit: 'sector', center: [10.289, 46.82], zoom: 12.4,
    official: { open: 'https://www.engadin.com/de/interaktiver-pistenplan-wintersportbericht', url: 'https://www.scuol.ch/', host: 'scuol.ch', of: { fr: 'de Scuol – Motta Naluns', en: 'Scuol – Motta Naluns' } },
    short: {'motta-naluns':'Motta Naluns'},
    kicker: { fr: 'Scuol – Motta Naluns en chiffres', en: 'Scuol – Motta Naluns in numbers' },
    lead: { fr: 'Longueur, dénivelé, pente, soleil, neige : chaque piste de Scuol – Motta Naluns, calculée à partir du relief swissALTI3D de swisstopo et de la carte OpenStreetMap. Touchez une piste sur la carte pour ouvrir sa fiche.',
      en: 'Length, drop, slope, sun, snow: every run of Scuol – Motta Naluns, computed from swisstopo’s swissALTI3D terrain and the OpenStreetMap map. Tap a run on the map to open its card.' },
    unitsNote: { fr: 'Motta Naluns', en: 'Motta Naluns' },
    weather: { fr: 'Neige & météo à Scuol – Motta Naluns', en: 'Snow & weather at Scuol – Motta Naluns' },
    calib: { fr: 'calée sur Les Sybelles (même méthode)', en: 'calibrated on Les Sybelles (same method)' },
  },
};

const st = (src, id, name, elev, lat, lon, kind, at, of, short) => ({ src, id, name, short: short || name, elev, lat, lon, kind, at, of });
// nivo: SLF IMIS Schlivèra (2350 m, flat snow field, 2.6 km from the box centre); auto: MeteoSwiss Scuol (1304 m, 1.3 km from the village)
const NIVO = st('slf', 'NAS2', 'Schlivèra', 2350, 46.815, 10.2553, 'nivo', { fr: 'à Schlivèra', en: 'at Schlivèra' }, { fr: 'de Schlivèra', en: 'of Schlivèra' });
const AUTO = st('meteoswiss', 'SCU', 'Scuol', 1304, 46.793275, 10.283267, 'auto', { fr: 'à Scuol', en: 'at Scuol' }, { fr: 'de Scuol', en: 'of Scuol' });

export const RESORTS = {
  'scuol': {
    id: 'scuol', name: 'Scuol – Motta Naluns', app: 'Scuol – Motta Naluns Météo',
    at: { fr: 'à Scuol – Motta Naluns', en: 'at Scuol – Motta Naluns' }, of: { fr: 'de Scuol – Motta Naluns', en: 'of Scuol – Motta Naluns' },
    region: { fr: 'Grisons, Suisse', en: 'Graubünden, Switzerland' },
    nivo: NIVO, auto: AUTO, stations: [NIVO, AUTO],
    lat: 46.797, lon: 10.3, elev: 1226,
    base: { z: 1226, name: 'Scuol' },
    top: { z: 2793, at: [46.8434, 10.2692], name: 'Piz Champatsch' },
    low: { z: 1226, name: 'Scuol' },
    levels: [
      { z: 1226, fr: 'Scuol', en: 'Scuol' },
      { z: 2065, fr: 'Prui', en: 'Prui' },
      { z: 2419, fr: 'Schlivera', en: 'Schlivera' },
      { z: 2793, fr: 'Piz Champatsch', en: 'Piz Champatsch' },
    ],
    map: { center: [10.289, 46.82], zoom: 12.3 },
    resortPage: { fr: 'https://www.scuol.ch/', en: 'https://www.scuol.ch/' },
    // SLF avalanche bulletin, warning sector 7124 "Val Suot" (findByLocWGS84 at the village)
    ava: { fr: 'secteur Val Suot', en: 'Val Suot sector', region: 'CH-7124', provider: 'slf', url: 'https://www.slf.ch/fr/bulletin-davalanches-et-situation-nivologique/' },
    avaMassif: null,
    dataDir: '',
  },
};

export const COMMON = {
  nivo: NIVO, auto: AUTO,
  stations: [NIVO, AUTO],
  // snow-depth stations for the snowpack calibration (flat snow sites)
  snowStations: [
    { src: 'meteoswiss', id: 'SCU', name: 'Scuol', elev: 1304, lat: 46.793275, lon: 10.283267 },
    { src: 'slf', id: 'NAS2', name: 'Schlivèra', elev: 2350, lat: 46.815, lon: 10.2553 },
    { src: 'slf', id: 'VSC2', name: 'Trigl', elev: 2914, lat: 46.7488, lon: 10.3529 },
    { src: 'slf', id: 'SMN2', name: 'Ravaischer Salaas', elev: 2512, lat: 46.9564, lon: 10.3383 },
    { src: 'slf', id: 'VIN2', name: 'Alpetta', elev: 2729, lat: 46.9318, lon: 10.4428 },
  ],
  bounds: [[10.113, 46.707], [10.465, 46.932]],
  places: [
    { name: 'Scuol', lat: 46.797, lon: 10.3, z: 1226, kind: 'village' },
    { name: 'Prui', lat: 46.8054, lon: 10.2513, z: 2065, kind: 'hamlet' },
    { name: 'Schlivera', lat: 46.8193, lon: 10.2589, z: 2419, kind: 'hamlet' },
    { name: 'Piz Champatsch', lat: 46.8434, lon: 10.2692, z: 2793, kind: 'peak' },
  ],
};

export const MF = null;
export const cams = () => [];
