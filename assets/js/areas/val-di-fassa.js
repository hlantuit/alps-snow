// Val di Fassa (Trentino, Italy): written by .work/it/italy20.mjs (2026-12-09) from a hand-written spec
// (rough box, sectors, villages, operator, neighbours) and open lookups: box and lift tops from OpenStreetMap, village
// positions from OSM place nodes, elevations South Tyrol DTM 2.5 m / TINITALY 10 m, regional weather stations (recent
// temperature and snow depth checked), EAWS micro-region of the avalanche bulletin at the village.
export const DOMAIN = { id: 'val-di-fassa', name: 'Val di Fassa', country: 'IT', region: { fr: 'Trentin, Italie', en: 'Trentino, Italy' },
  at: { fr: 'à Val di Fassa', en: 'at Val di Fassa' }, of: { fr: 'de Val di Fassa', en: 'of Val di Fassa' }, mapLabel: 'Relief de Val di Fassa',
  credits: { fr: 'Stations <a href="https://www.meteotrentino.it/" target="_blank" rel="noopener">Meteotrentino</a>, <a href="https://meteo.provincia.bz.it/" target="_blank" rel="noopener">Province de Bolzano</a> et <a href="https://www.arpa.veneto.it/" target="_blank" rel="noopener">ARPAV</a>, données ouvertes',
    en: '<a href="https://www.meteotrentino.it/" target="_blank" rel="noopener">Meteotrentino</a>, <a href="https://meteo.provincia.bz.it/" target="_blank" rel="noopener">Province of Bolzano</a> and <a href="https://www.arpa.veneto.it/" target="_blank" rel="noopener">ARPAV</a> stations, open data' },
  // box of the OpenStreetMap runs and lifts (0.5-99.5 % of their vertices, +800 m), widened to every built run (+0.005°)
  bbox: { s: 46.411, w: 11.63, n: 46.528, e: 11.849 },
  snowAoi: [11.63, 46.411, 11.849, 46.528],
  // no resort report: no open resort snow-report feed here
  runs: {
    CHAIN: ["Buffaure Panorama|red", "Salvan|blue"],
    KEEP: {},
    // neighbouring ski areas whose OSM outline lies inside the box
    OTHER_AREAS: /arabba|marmolada|gardena|gröden|seiser|siusi|carezza|latemar|san pellegrino|lusia/i,
    OWN: /belvedere/i, // OSM's outline of Arabba lies over it
    EXCLUDE_NAMES: /(?!)/, // keep unnamed OSM runs: shown as links
    SECTOR_OF: {},
    RESORTS: [
      { id: 'belvedere', name: 'Belvedere – Col Rodella', ref: [11.77, 46.48], village: [11.7711, 46.4769] },
      { id: 'ciampac', name: 'Ciampac – Buffaure', ref: [11.72, 46.45], village: [11.7806, 46.4677] },
      { id: 'catinaccio', name: 'Catinaccio – Ciampedie', ref: [11.66, 46.43], village: [11.6726, 46.4204] },
    ],
    OFFICIAL: null, // no Lumiplan map: OpenStreetMap alone
    MELT_POINT: [11.735, 46.466],
  },
  runsApp: {
    unit: 'sector', center: [11.735, 46.466], zoom: 11.5,
    official: { url: 'https://www.fassa.com/', host: 'fassa.com', of: { fr: 'de Val di Fassa', en: 'Val di Fassa' } },
    short: {belvedere:'Belvedere',ciampac:'Ciampac',catinaccio:'Catinaccio'},
    kicker: { fr: 'Val di Fassa en chiffres', en: 'Val di Fassa in numbers' },
    lead: { fr: 'Longueur, dénivelé, pente, soleil, neige : chaque piste de Val di Fassa, calculée à partir du relief TINITALY de l’INGV (10 m) et de la carte OpenStreetMap. Touchez une piste sur la carte pour ouvrir sa fiche.',
      en: 'Length, drop, slope, sun, snow: every run of Val di Fassa, computed from INGV’s TINITALY terrain (10 m) and the OpenStreetMap map. Tap a run on the map to open its card.' },
    unitsNote: { fr: 'Belvedere – Col Rodella, Ciampac – Buffaure et Catinaccio – Ciampedie', en: 'Belvedere – Col Rodella, Ciampac – Buffaure and Catinaccio – Ciampedie' },
    weather: { fr: 'Neige & météo à Val di Fassa', en: 'Snow & weather at Val di Fassa' },
    calib: { fr: 'calée sur Les Sybelles (même méthode)', en: 'calibrated on Les Sybelles (same method)' },
  },
};

const st = (src, id, name, elev, lat, lon, kind, at, of, short) => ({ src, id, name, short: short || name, elev, lat, lon, kind, at, of });
// nivo: tn Canazei (Ciampac) (2150 m, 3.4 km from the box centre); auto: tn Canazei (Gries) (1465 m, 0.4 km from the village)
const NIVO = st('tn', 'T0403', 'Canazei (Ciampac)', 2150, 46.446, 11.7691, 'nivo', { fr: 'à Canazei (Ciampac)', en: 'at Canazei (Ciampac)' }, { fr: 'de Canazei (Ciampac)', en: 'of Canazei (Ciampac)' });
const AUTO = st('tn', 'T0437', 'Canazei (Gries)', 1465, 46.4783, 11.7669, 'auto', { fr: 'à Canazei (Gries)', en: 'at Canazei (Gries)' }, { fr: 'de Canazei (Gries)', en: 'of Canazei (Gries)' });

export const RESORTS = {
  'val-di-fassa': {
    id: 'val-di-fassa', name: 'Val di Fassa', app: 'Val di Fassa Météo',
    at: { fr: 'à Val di Fassa', en: 'at Val di Fassa' }, of: { fr: 'de Val di Fassa', en: 'of Val di Fassa' },
    region: { fr: 'Trentin, Italie', en: 'Trentino, Italy' },
    nivo: NIVO, auto: AUTO, stations: [NIVO, AUTO],
    lat: 46.4769, lon: 11.7711, elev: 1449,
    base: { z: 1449, name: 'Canazei' },
    top: { z: 2941, at: [46.5003, 11.8078], name: 'Sass Pordoi' },
    low: { z: 1449, name: 'Canazei' },
    levels: [
      { z: 1449, fr: 'Canazei', en: 'Canazei' },
      { z: 1987, fr: 'Catinaccio', en: 'Catinaccio' },
      { z: 2438, fr: 'Roseal', en: 'Roseal' },
      { z: 2941, fr: 'Sass Pordoi', en: 'Sass Pordoi' },
    ],
    map: { center: [11.735, 46.466], zoom: 11.4 },
    resortPage: { fr: 'https://www.fassa.com/', en: 'https://www.fassa.com/' },
    // EAWS avalanche bulletin (Meteotrentino), micro-region IT-32-TN-16 "Valle di Fassa" at the village
    ava: { fr: 'zone Valle di Fassa', en: 'Valle di Fassa zone', region: 'IT-32-TN-16', provider: 'eaws', service: 'Meteotrentino', url: 'https://avalanche.report/' },
    avaMassif: null,
    dataDir: '',
  },
};

export const COMMON = {
  nivo: NIVO, auto: AUTO,
  stations: [NIVO, AUTO],
  // snow-depth stations for the snowpack calibration
  snowStations: [
    { src: 'tn', id: 'T0403', name: 'Canazei (Ciampac)', elev: 2150, lat: 46.446, lon: 11.7691 },
    { src: 'bz', id: '74200MS', name: 'Alpe di Siusi Zallinger / Seiser Alm Zallinger', elev: 2055, lat: 46.5119, lon: 11.6888 },
    { src: 'arpav', id: '300001960', name: 'Monti Alti di Ornella', elev: 2227, lat: 46.4757, lon: 11.8863 },
    { src: 'arpav', id: '300001961', name: 'Cima Pradazzo', elev: 2195, lat: 46.3559, lon: 11.8227 },
    { src: 'tn', id: 'T0404', name: 'Marmolada (Sas Del Mul)', elev: 2606, lat: 46.4436, lon: 11.8808 },
  ],
  bounds: [[11.51, 46.331], [11.969, 46.608]],
  places: [
    { name: 'Canazei', lat: 46.4769, lon: 11.7711, z: 1449, kind: 'village' },
    { name: 'Alba', lat: 46.4677, lon: 11.7806, z: 1460, kind: 'village' },
    { name: 'Vigo di Fassa', lat: 46.4204, lon: 11.6726, z: 1398, kind: 'village' },
    { name: 'Catinaccio', lat: 46.4333, lon: 11.6653, z: 1987, kind: 'hamlet' },
    { name: 'Roseal', lat: 46.4363, lon: 11.7595, z: 2438, kind: 'hamlet' },
    { name: 'Sass Pordoi', lat: 46.5003, lon: 11.8078, z: 2941, kind: 'peak' },
  ],
};

export const MF = null;
export const cams = () => [];
