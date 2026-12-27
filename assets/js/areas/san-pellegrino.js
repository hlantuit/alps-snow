// San Pellegrino – Falcade – Alpe Lusia (Trentino, Italy): written by .work/it/italy20.mjs (2026-12-09) from a hand-written spec
// (rough box, sectors, villages, operator, neighbours) and open lookups: box and lift tops from OpenStreetMap, village
// positions from OSM place nodes, elevations South Tyrol DTM 2.5 m / TINITALY 10 m, regional weather stations (recent
// temperature and snow depth checked), EAWS micro-region of the avalanche bulletin at the village.
export const DOMAIN = { id: 'san-pellegrino', name: 'San Pellegrino – Falcade – Alpe Lusia', country: 'IT', region: { fr: 'Trentin, Italie', en: 'Trentino, Italy' },
  at: { fr: 'à San Pellegrino – Falcade – Alpe Lusia', en: 'at San Pellegrino – Falcade – Alpe Lusia' }, of: { fr: 'de San Pellegrino – Falcade – Alpe Lusia', en: 'of San Pellegrino – Falcade – Alpe Lusia' }, mapLabel: 'Relief de San Pellegrino – Falcade – Alpe Lusia',
  credits: { fr: 'Stations <a href="https://www.arpa.veneto.it/" target="_blank" rel="noopener">ARPAV</a>, <a href="https://www.meteotrentino.it/" target="_blank" rel="noopener">Meteotrentino</a> et <a href="https://meteo.provincia.bz.it/" target="_blank" rel="noopener">Province de Bolzano</a>, données ouvertes',
    en: '<a href="https://www.arpa.veneto.it/" target="_blank" rel="noopener">ARPAV</a>, <a href="https://www.meteotrentino.it/" target="_blank" rel="noopener">Meteotrentino</a> and <a href="https://meteo.provincia.bz.it/" target="_blank" rel="noopener">Province of Bolzano</a> stations, open data' },
  // box of the OpenStreetMap runs and lifts (0.5-99.5 % of their vertices, +800 m), widened to every built run (+0.005°)
  bbox: { s: 46.308, w: 11.656, n: 46.406, e: 11.866 },
  snowAoi: [11.656, 46.308, 11.866, 46.406],
  // no resort report: no open resort snow-report feed here
  runs: {
    CHAIN: ["Innamorati|blue"],
    KEEP: {},
    // neighbouring ski areas whose OSM outline lies inside the box
    OTHER_AREAS: /fassa|civetta|arabba|marmolada|latemar|cermis/i,
    EXCLUDE_NAMES: /(?!)/, // keep unnamed OSM runs: shown as links
    SECTOR_OF: {},
    RESORTS: [
      { id: 'san-pellegrino', name: 'Passo San Pellegrino', ref: [11.79, 46.38], village: [11.79, 46.38] },
      { id: 'falcade', name: 'Falcade – Le Buse', ref: [11.85, 46.36], village: [11.8575, 46.3552] },
      { id: 'lusia', name: 'Alpe Lusia – Bellamonte', ref: [11.69, 46.35], village: [11.69, 46.35] },
    ],
    OFFICIAL: null, // no Lumiplan map: OpenStreetMap alone
    MELT_POINT: [11.765, 46.363],
  },
  runsApp: {
    unit: 'sector', center: [11.765, 46.363], zoom: 11.6,
    official: { open: 'https://www.skiareasanpellegrino.it/skiarea/piste-e-impianti/', url: 'https://www.skiareasanpellegrino.it/', host: 'skiareasanpellegrino.it', of: { fr: 'de San Pellegrino – Falcade – Alpe Lusia', en: 'San Pellegrino – Falcade – Alpe Lusia' } },
    short: {'san-pellegrino':'Passo San Pellegrino',falcade:'Falcade',lusia:'Alpe Lusia'},
    kicker: { fr: 'San Pellegrino – Falcade – Alpe Lusia en chiffres', en: 'San Pellegrino – Falcade – Alpe Lusia in numbers' },
    lead: { fr: 'Longueur, dénivelé, pente, soleil, neige : chaque piste de San Pellegrino – Falcade – Alpe Lusia, calculée à partir du relief TINITALY de l’INGV (10 m) et de la carte OpenStreetMap. Touchez une piste sur la carte pour ouvrir sa fiche.',
      en: 'Length, drop, slope, sun, snow: every run of San Pellegrino – Falcade – Alpe Lusia, computed from INGV’s TINITALY terrain (10 m) and the OpenStreetMap map. Tap a run on the map to open its card.' },
    unitsNote: { fr: 'Passo San Pellegrino, Falcade – Le Buse et Alpe Lusia – Bellamonte', en: 'Passo San Pellegrino, Falcade – Le Buse and Alpe Lusia – Bellamonte' },
    weather: { fr: 'Neige & météo à San Pellegrino – Falcade – Alpe Lusia', en: 'Snow & weather at San Pellegrino – Falcade – Alpe Lusia' },
    calib: { fr: 'calée sur Les Sybelles (même méthode)', en: 'calibrated on Les Sybelles (same method)' },
  },
};

const st = (src, id, name, elev, lat, lon, kind, at, of, short) => ({ src, id, name, short: short || name, elev, lat, lon, kind, at, of });
// nivo: tn Passo Valles (2032 m, 3.9 km from the box centre); auto: arpav Falcade (1150 m, 0.9 km from the village)
const NIVO = st('tn', 'T0104', 'Passo Valles', 2032, 46.3384, 11.7998, 'nivo', { fr: 'à Passo Valles', en: 'at Passo Valles' }, { fr: 'de Passo Valles', en: 'of Passo Valles' });
const AUTO = st('arpav', '300000254', 'Falcade', 1150, 46.3556, 11.8697, 'auto', { fr: 'à Falcade', en: 'at Falcade' }, { fr: 'de Falcade', en: 'of Falcade' });

export const RESORTS = {
  'san-pellegrino': {
    id: 'san-pellegrino', name: 'San Pellegrino – Falcade – Alpe Lusia', app: 'San Pellegrino – Falcade – Alpe Lusia Météo',
    at: { fr: 'à San Pellegrino – Falcade – Alpe Lusia', en: 'at San Pellegrino – Falcade – Alpe Lusia' }, of: { fr: 'de San Pellegrino – Falcade – Alpe Lusia', en: 'of San Pellegrino – Falcade – Alpe Lusia' },
    region: { fr: 'Trentin, Italie', en: 'Trentino, Italy' },
    nivo: NIVO, auto: AUTO, stations: [NIVO, AUTO],
    lat: 46.3552, lon: 11.8575, elev: 1313,
    base: { z: 1313, name: 'Falcade' },
    top: { z: 2513, at: [46.3671, 11.7933], name: 'Col Margherita' },
    low: { z: 1313, name: 'Falcade' },
    levels: [
      { z: 1313, fr: 'Falcade', en: 'Falcade' },
      { z: 1806, fr: 'Valbona', en: 'Valbona' },
      { z: 2193, fr: 'Le Cune', en: 'Le Cune' },
      { z: 2513, fr: 'Col Margherita', en: 'Col Margherita' },
    ],
    map: { center: [11.765, 46.363], zoom: 11.5 },
    resortPage: { fr: 'https://www.skiareasanpellegrino.it/', en: 'https://www.skiareasanpellegrino.it/' },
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
    { src: 'tn', id: 'T0104', name: 'Passo Valles', elev: 2032, lat: 46.3384, lon: 11.7998 },
    { src: 'tn', id: 'T0103', name: 'Passo Rolle', elev: 2012, lat: 46.2979, lon: 11.7871 },
    { src: 'arpav', id: '300001961', name: 'Cima Pradazzo', elev: 2195, lat: 46.3559, lon: 11.8227 },
    { src: 'tn', id: 'T0403', name: 'Canazei (Ciampac)', elev: 2150, lat: 46.446, lon: 11.7691 },
    { src: 'bz', id: '74200MS', name: 'Alpe di Siusi Zallinger / Seiser Alm Zallinger', elev: 2055, lat: 46.5119, lon: 11.6888 },
  ],
  bounds: [[11.536, 46.228], [11.986, 46.486]],
  places: [
    { name: 'Falcade', lat: 46.3552, lon: 11.8575, z: 1313, kind: 'village' },
    { name: 'Passo San Pellegrino', lat: 46.38, lon: 11.79, z: 1943, kind: 'village' },
    { name: 'Bellamonte', lat: 46.35, lon: 11.69, z: 1970, kind: 'village' },
    { name: 'Valbona', lat: 46.3579, lon: 11.6849, z: 1806, kind: 'hamlet' },
    { name: 'Le Cune', lat: 46.3461, lon: 11.6935, z: 2193, kind: 'hamlet' },
    { name: 'Col Margherita', lat: 46.3671, lon: 11.7933, z: 2513, kind: 'peak' },
  ],
};

export const MF = null;
export const cams = () => [];
