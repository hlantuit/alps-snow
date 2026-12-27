// Ski Civetta (Veneto, Italy): written by .work/it/italy20.mjs (2026-12-09) from a hand-written spec
// (rough box, sectors, villages, operator, neighbours) and open lookups: box and lift tops from OpenStreetMap, village
// positions from OSM place nodes, elevations South Tyrol DTM 2.5 m / TINITALY 10 m, regional weather stations (recent
// temperature and snow depth checked), EAWS micro-region of the avalanche bulletin at the village.
export const DOMAIN = { id: 'civetta', name: 'Ski Civetta', country: 'IT', region: { fr: 'Vénétie, Italie', en: 'Veneto, Italy' },
  at: { fr: 'à Ski Civetta', en: 'at Ski Civetta' }, of: { fr: 'de Ski Civetta', en: 'of Ski Civetta' }, mapLabel: 'Relief de Ski Civetta',
  credits: { fr: 'Stations <a href="https://www.arpa.veneto.it/" target="_blank" rel="noopener">ARPAV</a>, données ouvertes',
    en: '<a href="https://www.arpa.veneto.it/" target="_blank" rel="noopener">ARPAV</a> stations, open data' },
  // box of the OpenStreetMap runs and lifts (0.5-99.5 % of their vertices, +800 m)
  bbox: { s: 46.36, w: 12.014, n: 46.451, e: 12.123 },
  snowAoi: [12.014, 46.36, 12.123, 46.451],
  // no resort report: no open resort snow-report feed here
  runs: {
    KEEP: {},
    // neighbouring ski areas whose OSM outline lies inside the box
    OTHER_AREAS: /arabba|marmolada|cortina|torri|falcade|san pellegrino|fedaia/i,
    EXCLUDE_NAMES: /(?!)/, // keep unnamed OSM runs: shown as links
    SECTOR_OF: {},
    RESORTS: [
      { id: 'alleghe', name: 'Alleghe – Col dei Baldi', ref: [12, 46.41], village: [12.0215, 46.4066] },
      { id: 'palafavera', name: 'Palafavera – Pescul', ref: [12.06, 46.42], village: [12.0715, 46.4374] },
      { id: 'zoldo', name: 'Pecol – Zoldo', ref: [12.12, 46.37], village: [12.1003, 46.3934] },
    ],
    OFFICIAL: null, // no Lumiplan map: OpenStreetMap alone
    MELT_POINT: [12.069, 46.406],
  },
  runsApp: {
    unit: 'sector', center: [12.069, 46.406], zoom: 12.2,
    official: { open: 'https://skicivetta.com/it/live/impianti-e-piste', url: 'https://www.skicivetta.com/', host: 'skicivetta.com', of: { fr: 'de Ski Civetta', en: 'Ski Civetta' } },
    short: {alleghe:'Alleghe',palafavera:'Palafavera',zoldo:'Pecol'},
    kicker: { fr: 'Ski Civetta en chiffres', en: 'Ski Civetta in numbers' },
    lead: { fr: 'Longueur, dénivelé, pente, soleil, neige : chaque piste de Ski Civetta, calculée à partir du relief TINITALY de l’INGV (10 m) et de la carte OpenStreetMap. Touchez une piste sur la carte pour ouvrir sa fiche.',
      en: 'Length, drop, slope, sun, snow: every run of Ski Civetta, computed from INGV’s TINITALY terrain (10 m) and the OpenStreetMap map. Tap a run on the map to open its card.' },
    unitsNote: { fr: 'Alleghe – Col dei Baldi, Palafavera – Pescul et Pecol – Zoldo', en: 'Alleghe – Col dei Baldi, Palafavera – Pescul and Pecol – Zoldo' },
    weather: { fr: 'Neige & météo à Ski Civetta', en: 'Snow & weather at Ski Civetta' },
    calib: { fr: 'calée sur Les Sybelles (même méthode)', en: 'calibrated on Les Sybelles (same method)' },
  },
};

const st = (src, id, name, elev, lat, lon, kind, at, of, short) => ({ src, id, name, short: short || name, elev, lat, lon, kind, at, of });
// nivo: arpav Col dei Baldi (1913 m, 1.1 km from the box centre); auto: arpav Caprile (1007 m, 4.5 km from the village)
const NIVO = st('arpav', '300001962', 'Col dei Baldi', 1913, 46.4152, 12.0731, 'nivo', { fr: 'à Col dei Baldi', en: 'at Col dei Baldi' }, { fr: 'de Col dei Baldi', en: 'of Col dei Baldi' });
const AUTO = st('arpav', '300000164', 'Caprile', 1007, 46.4404, 11.99, 'auto', { fr: 'à Caprile', en: 'at Caprile' }, { fr: 'de Caprile', en: 'of Caprile' });

export const RESORTS = {
  'civetta': {
    id: 'civetta', name: 'Ski Civetta', app: 'Ski Civetta Météo',
    at: { fr: 'à Ski Civetta', en: 'at Ski Civetta' }, of: { fr: 'de Ski Civetta', en: 'of Ski Civetta' },
    region: { fr: 'Vénétie, Italie', en: 'Veneto, Italy' },
    nivo: NIVO, auto: AUTO, stations: [NIVO, AUTO],
    lat: 46.4066, lon: 12.0215, elev: 989,
    base: { z: 989, name: 'Alleghe' },
    top: { z: 2078, at: [46.4238, 12.0455], name: 'Cima Fertazza' },
    low: { z: 989, name: 'Alleghe' },
    levels: [
      { z: 989, fr: 'Alleghe', en: 'Alleghe' },
      { z: 1343, fr: 'Palma', en: 'Palma' },
      { z: 1752, fr: 'Pian del Crep', en: 'Pian del Crep' },
      { z: 2078, fr: 'Cima Fertazza', en: 'Cima Fertazza' },
    ],
    map: { center: [12.069, 46.406], zoom: 12.1 },
    resortPage: { fr: 'https://www.skicivetta.com/', en: 'https://www.skicivetta.com/' },
    // EAWS avalanche bulletin (ARPAV / AINEVA), micro-region IT-34-BL-01 "Dolomiti Agordine e Zoldano" at the village
    ava: { fr: 'zone Dolomiti Agordine e Zoldano', en: 'Dolomiti Agordine e Zoldano zone', region: 'IT-34-BL-01', provider: 'eaws', service: 'ARPAV / AINEVA', url: 'https://bollettini.aineva.it/' },
    avaMassif: null,
    dataDir: '',
  },
};

export const COMMON = {
  nivo: NIVO, auto: AUTO,
  stations: [NIVO, AUTO],
  // snow-depth stations for the snowpack calibration
  snowStations: [
    { src: 'arpav', id: '300001962', name: 'Col dei Baldi', elev: 1913, lat: 46.4152, lon: 12.0731 },
    { src: 'arpav', id: '300006582', name: 'Andraz - Cernadoi', elev: 1520, lat: 46.4902, lon: 11.9877 },
    { src: 'arpav', id: '300000166', name: 'Malga Ciapela', elev: 1475, lat: 46.4287, lon: 11.9048 },
    { src: 'arpav', id: '300000158', name: 'Arabba', elev: 1642, lat: 46.5, lon: 11.8761 },
    { src: 'arpav', id: '300006583', name: 'Rocca Pietore - Boscoverde', elev: 1200, lat: 46.4267, lon: 11.9556 },
  ],
  bounds: [[11.894, 46.28], [12.243, 46.531]],
  places: [
    { name: 'Alleghe', lat: 46.4066, lon: 12.0215, z: 989, kind: 'village' },
    { name: 'Pescul', lat: 46.4374, lon: 12.0715, z: 1413, kind: 'village' },
    { name: 'Pecol', lat: 46.3934, lon: 12.1003, z: 1380, kind: 'village' },
    { name: 'Palma', lat: 46.3814, lon: 12.1132, z: 1343, kind: 'hamlet' },
    { name: 'Pian del Crep', lat: 46.3815, lon: 12.0944, z: 1752, kind: 'hamlet' },
    { name: 'Cima Fertazza', lat: 46.4238, lon: 12.0455, z: 2078, kind: 'peak' },
  ],
};

export const MF = null;
export const cams = () => [];
