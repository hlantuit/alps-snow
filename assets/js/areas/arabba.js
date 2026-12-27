// Arabba – Marmolada (Veneto, Italy): written by .work/it/italy20.mjs (2026-12-09) from a hand-written spec
// (rough box, sectors, villages, operator, neighbours) and open lookups: box and lift tops from OpenStreetMap, village
// positions from OSM place nodes, elevations South Tyrol DTM 2.5 m / TINITALY 10 m, regional weather stations (recent
// temperature and snow depth checked), EAWS micro-region of the avalanche bulletin at the village.
export const DOMAIN = { id: 'arabba', name: 'Arabba – Marmolada', country: 'IT', region: { fr: 'Vénétie, Italie', en: 'Veneto, Italy' },
  at: { fr: 'à Arabba – Marmolada', en: 'at Arabba – Marmolada' }, of: { fr: 'd’Arabba – Marmolada', en: 'of Arabba – Marmolada' }, mapLabel: 'Relief d’Arabba – Marmolada',
  credits: { fr: 'Stations <a href="https://www.arpa.veneto.it/" target="_blank" rel="noopener">ARPAV</a> et <a href="https://www.meteotrentino.it/" target="_blank" rel="noopener">Meteotrentino</a>, données ouvertes',
    en: '<a href="https://www.arpa.veneto.it/" target="_blank" rel="noopener">ARPAV</a> and <a href="https://www.meteotrentino.it/" target="_blank" rel="noopener">Meteotrentino</a> stations, open data' },
  // box of the OpenStreetMap runs and lifts (0.5-99.5 % of their vertices, +800 m), widened to every built run (+0.005°)
  bbox: { s: 46.417, w: 11.818, n: 46.552, e: 11.941 },
  snowAoi: [11.818, 46.417, 11.941, 46.552],
  // no resort report: no open resort snow-report feed here
  runs: {
    KEEP: {},
    // neighbouring ski areas whose OSM outline lies inside the box
    OTHER_AREAS: /alta badia|corvara|fassa|belvedere|pordoi|civetta|gardena|gröden|lagazuoi|cortina/i,
    EXCLUDE_NAMES: /(?!)/, // keep unnamed OSM runs: shown as links
    SECTOR_OF: {},
    RESORTS: [
      { id: 'arabba', name: 'Arabba – Porta Vescovo', ref: [11.87, 46.5], village: [11.8741, 46.4972] },
      { id: 'marmolada', name: 'Marmolada – Malga Ciapela', ref: [11.87, 46.44], village: [11.9118, 46.4277] },
    ],
    OFFICIAL: null, // no Lumiplan map: OpenStreetMap alone
    MELT_POINT: [11.886, 46.474],
  },
  runsApp: {
    unit: 'sector', center: [11.886, 46.474], zoom: 11.9,
    official: { open: 'https://www.arabba.it/en/information/lifts/45-0.html', url: 'https://www.arabba.it/', host: 'arabba.it', of: { fr: 'd’Arabba – Marmolada', en: 'Arabba – Marmolada' } },
    short: {arabba:'Arabba',marmolada:'Marmolada'},
    kicker: { fr: 'Arabba – Marmolada en chiffres', en: 'Arabba – Marmolada in numbers' },
    lead: { fr: 'Longueur, dénivelé, pente, soleil, neige : chaque piste d’Arabba – Marmolada, calculée à partir du relief TINITALY de l’INGV (10 m) et de la carte OpenStreetMap. Touchez une piste sur la carte pour ouvrir sa fiche.',
      en: 'Length, drop, slope, sun, snow: every run of Arabba – Marmolada, computed from INGV’s TINITALY terrain (10 m) and the OpenStreetMap map. Tap a run on the map to open its card.' },
    unitsNote: { fr: 'Arabba – Porta Vescovo et Marmolada – Malga Ciapela', en: 'Arabba – Porta Vescovo and Marmolada – Malga Ciapela' },
    weather: { fr: 'Neige & météo à Arabba – Marmolada', en: 'Snow & weather at Arabba – Marmolada' },
    calib: { fr: 'calée sur Les Sybelles (même méthode)', en: 'calibrated on Les Sybelles (same method)' },
  },
};

const st = (src, id, name, elev, lat, lon, kind, at, of, short) => ({ src, id, name, short: short || name, elev, lat, lon, kind, at, of });
// nivo: tn Marmolada (Sas Del Mul) (2606 m, 3.3 km from the box centre); auto: arpav Arabba (1642 m, 0.3 km from the village)
const NIVO = st('tn', 'T0404', 'Marmolada (Sas Del Mul)', 2606, 46.4436, 11.8808, 'nivo', { fr: 'à Marmolada (Sas Del Mul)', en: 'at Marmolada (Sas Del Mul)' }, { fr: 'de Marmolada (Sas Del Mul)', en: 'of Marmolada (Sas Del Mul)' });
const AUTO = st('arpav', '300000158', 'Arabba', 1642, 46.5, 11.8761, 'auto', { fr: 'à Arabba', en: 'at Arabba' }, { fr: 'd’Arabba', en: 'of Arabba' });

export const RESORTS = {
  'arabba': {
    id: 'arabba', name: 'Arabba – Marmolada', app: 'Arabba – Marmolada Météo',
    at: { fr: 'à Arabba – Marmolada', en: 'at Arabba – Marmolada' }, of: { fr: 'd’Arabba – Marmolada', en: 'of Arabba – Marmolada' },
    region: { fr: 'Vénétie, Italie', en: 'Veneto, Italy' },
    nivo: NIVO, auto: AUTO, stations: [NIVO, AUTO],
    lat: 46.4972, lon: 11.8741, elev: 1601,
    base: { z: 1601, name: 'Arabba' },
    top: { z: 3242, at: [46.4336, 11.8624], name: 'Punta Rocca' },
    low: { z: 1601, name: 'Arabba' },
    levels: [
      { z: 1601, fr: 'Arabba', en: 'Arabba' },
      { z: 2198, fr: 'Boè', en: 'Boè' },
      { z: 2626, fr: 'Sas da les doudesc', en: 'Sas da les doudesc' },
      { z: 3242, fr: 'Punta Rocca', en: 'Punta Rocca' },
    ],
    map: { center: [11.886, 46.474], zoom: 11.8 },
    resortPage: { fr: 'https://www.arabba.it/', en: 'https://www.arabba.it/' },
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
    { src: 'arpav', id: '300000158', name: 'Arabba', elev: 1642, lat: 46.5, lon: 11.8761 },
    { src: 'tn', id: 'T0404', name: 'Marmolada (Sas Del Mul)', elev: 2606, lat: 46.4436, lon: 11.8808 },
    { src: 'arpav', id: '300001960', name: 'Monti Alti di Ornella', elev: 2227, lat: 46.4757, lon: 11.8863 },
    { src: 'arpav', id: '300001963', name: 'Ra Valles', elev: 2592, lat: 46.5492, lon: 12.0769 },
    { src: 'arpav', id: '300004880', name: 'Monte Cherz', elev: 2010, lat: 46.5153, lon: 11.8782 },
    { src: 'tn', id: 'T0403', name: 'Canazei (Ciampac)', elev: 2150, lat: 46.446, lon: 11.7691 },
  ],
  bounds: [[11.698, 46.337], [12.061, 46.632]],
  places: [
    { name: 'Arabba', lat: 46.4972, lon: 11.8741, z: 1601, kind: 'village' },
    { name: 'Malga Ciapela', lat: 46.4277, lon: 11.9118, z: 1451, kind: 'village' },
    { name: 'Boè', lat: 46.5266, lon: 11.8627, z: 2198, kind: 'hamlet' },
    { name: 'Sas da les doudesc', lat: 46.4459, lon: 11.8601, z: 2626, kind: 'hamlet' },
    { name: 'Punta Rocca', lat: 46.4336, lon: 11.8624, z: 3242, kind: 'peak' },
  ],
};

export const MF = null;
export const cams = () => [];
