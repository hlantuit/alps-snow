// Unterbäch – Eischoll – Bürchen (Valais, Switzerland): written by .work/ch/swiss20.mjs (2026-12-10) from a hand-written spec
// (rough box, sectors, village, operator) and open lookups: box and lift tops from OpenStreetMap, elevations swissALTI3D,
// stations MeteoSwiss SwissMetNet (nearest with snow depth) and SLF IMIS (flat-field snow), SLF warning sector at the village.
export const DOMAIN = { id: 'unterbaech-eischoll', name: 'Unterbäch – Eischoll – Bürchen', country: 'CH', region: { fr: 'Valais, Suisse', en: 'Valais, Switzerland' },
  at: { fr: 'à Unterbäch – Eischoll – Bürchen', en: 'at Unterbäch – Eischoll – Bürchen' }, of: { fr: 'd’Unterbäch – Eischoll – Bürchen', en: 'of Unterbäch – Eischoll – Bürchen' }, mapLabel: 'Relief d’Unterbäch – Eischoll – Bürchen',
  credits: { fr: 'Stations <a href="https://www.meteosuisse.admin.ch/" target="_blank" rel="noopener">MétéoSuisse</a> et <a href="https://www.slf.ch/" target="_blank" rel="noopener">SLF</a>, données ouvertes',
    en: '<a href="https://www.meteoswiss.admin.ch/" target="_blank" rel="noopener">MeteoSwiss</a> and <a href="https://www.slf.ch/" target="_blank" rel="noopener">SLF</a> stations, open data' },
  // box of the OpenStreetMap runs and lifts (0.5-99.5 % of their vertices, +800 m)
  bbox: { s: 46.24, w: 7.75, n: 46.3, e: 7.84 },
  snowAoi: [7.75, 46.24, 7.84, 46.3],
  // no resort report: Switzerland has no open resort snow-report feed
  runs: {
    KEEP: {},
    OTHER_AREAS: /^$/,
    EXCLUDE_NAMES: /(?!)/, // keep unnamed OSM runs: shown as links
    SECTOR_OF: {},
    RESORTS: [
      { id: 'unterbaech', name: 'Unterbäch – Brandalp', ref: [7.8, 46.27], village: [7.799, 46.284] },
      { id: 'eischoll', name: 'Eischoll', ref: [7.77, 46.275], village: [7.781, 46.295] },
      { id: 'buerchen', name: 'Bürchen – Moosalp', ref: [7.83, 46.27], village: [7.815, 46.281] },
    ],
    OFFICIAL: null, // no Lumiplan map in Switzerland: OpenStreetMap alone
    MELT_POINT: [7.795, 46.27],
  },
  runsApp: {
    unit: 'sector', center: [7.795, 46.27], zoom: 12.8,
    official: { open: 'https://unterbaech.ch/live-aktuelles/wintersportbericht/', url: 'https://www.unterbaech.ch/', host: 'unterbaech.ch', of: { fr: 'd’Unterbäch – Eischoll – Bürchen', en: 'Unterbäch – Eischoll – Bürchen' } },
    short: {unterbaech:'Unterbäch',eischoll:'Eischoll',buerchen:'Bürchen'},
    kicker: { fr: 'Unterbäch – Eischoll – Bürchen en chiffres', en: 'Unterbäch – Eischoll – Bürchen in numbers' },
    lead: { fr: 'Longueur, dénivelé, pente, soleil, neige : chaque piste d’Unterbäch – Eischoll – Bürchen, calculée à partir du relief swissALTI3D de swisstopo et de la carte OpenStreetMap. Touchez une piste sur la carte pour ouvrir sa fiche.',
      en: 'Length, drop, slope, sun, snow: every run of Unterbäch – Eischoll – Bürchen, computed from swisstopo’s swissALTI3D terrain and the OpenStreetMap map. Tap a run on the map to open its card.' },
    unitsNote: { fr: 'Unterbäch – Brandalp, Eischoll et Bürchen – Moosalp', en: 'Unterbäch – Brandalp, Eischoll and Bürchen – Moosalp' },
    weather: { fr: 'Neige & météo à Unterbäch – Eischoll – Bürchen', en: 'Snow & weather at Unterbäch – Eischoll – Bürchen' },
    calib: { fr: 'calée sur Les Sybelles (même méthode)', en: 'calibrated on Les Sybelles (same method)' },
  },
};

const st = (src, id, name, elev, lat, lon, kind, at, of, short) => ({ src, id, name, short: short || name, elev, lat, lon, kind, at, of });
// nivo: SLF IMIS Chiematte (2205 m, flat snow field, 12.2 km from the box centre); auto: MeteoSwiss Simplon-Dorf (1465 m, 22 km from the village)
const NIVO = st('slf', 'MUN2', 'Chiematte', 2205, 46.3331, 7.9252, 'nivo', { fr: 'à Chiematte', en: 'at Chiematte' }, { fr: 'de Chiematte', en: 'of Chiematte' });
const AUTO = st('meteoswiss', 'SIM', 'Simplon-Dorf', 1465, 46.196825, 8.056336, 'auto', { fr: 'à Simplon-Dorf', en: 'at Simplon-Dorf' }, { fr: 'de Simplon-Dorf', en: 'of Simplon-Dorf' });

export const RESORTS = {
  'unterbaech-eischoll': {
    id: 'unterbaech-eischoll', name: 'Unterbäch – Eischoll – Bürchen', app: 'Unterbäch – Eischoll – Bürchen Météo',
    at: { fr: 'à Unterbäch – Eischoll – Bürchen', en: 'at Unterbäch – Eischoll – Bürchen' }, of: { fr: 'd’Unterbäch – Eischoll – Bürchen', en: 'of Unterbäch – Eischoll – Bürchen' },
    region: { fr: 'Valais, Suisse', en: 'Valais, Switzerland' },
    nivo: NIVO, auto: AUTO, stations: [NIVO, AUTO],
    lat: 46.284, lon: 7.799, elev: 1238,
    base: { z: 1238, name: 'Unterbäch' },
    top: { z: 2431, at: [46.2370, 7.7747], name: 'Seefeld' },
    low: { z: 1238, name: 'Unterbäch' },
    levels: [
      { z: 1238, fr: 'Unterbäch', en: 'Unterbäch' },
      { z: 1596, fr: 'Brandalp', en: 'Brandalp' },
      { z: 2135, fr: 'Erez', en: 'Erez' },
      { z: 2431, fr: 'Seefeld', en: 'Seefeld' },
    ],
    map: { center: [7.795, 46.27], zoom: 12.7 },
    resortPage: { fr: 'https://www.unterbaech.ch/', en: 'https://www.unterbaech.ch/' },
    // SLF avalanche bulletin, warning sector 4221 "Untere Vispertäler" (findByLocWGS84 at the village)
    ava: { fr: 'secteur Untere Vispertäler', en: 'Untere Vispertäler sector', region: 'CH-4221', provider: 'slf', url: 'https://www.slf.ch/fr/bulletin-davalanches-et-situation-nivologique/' },
    avaMassif: null,
    dataDir: '',
  },
};

export const COMMON = {
  nivo: NIVO, auto: AUTO,
  stations: [NIVO, AUTO],
  // snow-depth stations for the snowpack calibration (flat snow sites)
  snowStations: [
    { src: 'meteoswiss', id: 'SIM', name: 'Simplon-Dorf', elev: 1465, lat: 46.196825, lon: 8.056336 },
    { src: 'slf', id: 'STN2', name: 'Oberer Stelligletscher', elev: 2914, lat: 46.1678, lon: 7.7506 },
    { src: 'slf', id: 'MUN2', name: 'Chiematte', elev: 2205, lat: 46.3331, lon: 7.9252 },
    { src: 'slf', id: 'SAA2', name: 'Seetal', elev: 2480, lat: 46.1718, lon: 7.8794 },
    { src: 'slf', id: 'GAN2', name: 'Gandegg', elev: 2710, lat: 46.4293, lon: 7.7606 },
  ],
  bounds: [[7.63, 46.16], [7.96, 46.38]],
  places: [
    { name: 'Unterbäch', lat: 46.284, lon: 7.799, z: 1238, kind: 'village' },
    { name: 'Eischoll', lat: 46.295, lon: 7.781, z: 1181, kind: 'village' },
    { name: 'Bürchen', lat: 46.281, lon: 7.815, z: 1319, kind: 'village' },
    { name: 'Brandalp', lat: 46.2746, lon: 7.7979, z: 1596, kind: 'hamlet' },
    { name: 'Erez', lat: 46.2749, lon: 7.7567, z: 2135, kind: 'hamlet' },
    { name: 'Seefeld', lat: 46.237, lon: 7.7747, z: 2431, kind: 'peak' },
  ],
};

export const MF = null;
export const cams = () => [];
