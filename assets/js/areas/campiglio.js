// Skiarea Campiglio Dolomiti di Brenta (Trentino, Italy): written by .work/it/italy20.mjs (2026-12-09) from a hand-written spec
// (rough box, sectors, villages, operator, neighbours) and open lookups: box and lift tops from OpenStreetMap, village
// positions from OSM place nodes, elevations South Tyrol DTM 2.5 m / TINITALY 10 m, regional weather stations (recent
// temperature and snow depth checked), EAWS micro-region of the avalanche bulletin at the village.
export const DOMAIN = { id: 'campiglio', name: 'Skiarea Campiglio Dolomiti di Brenta', country: 'IT', region: { fr: 'Trentin, Italie', en: 'Trentino, Italy' },
  at: { fr: 'à Skiarea Campiglio Dolomiti di Brenta', en: 'at Skiarea Campiglio Dolomiti di Brenta' }, of: { fr: 'de Skiarea Campiglio Dolomiti di Brenta', en: 'of Skiarea Campiglio Dolomiti di Brenta' }, mapLabel: 'Relief de Skiarea Campiglio Dolomiti di Brenta',
  credits: { fr: 'Stations <a href="https://www.meteotrentino.it/" target="_blank" rel="noopener">Meteotrentino</a>, données ouvertes',
    en: '<a href="https://www.meteotrentino.it/" target="_blank" rel="noopener">Meteotrentino</a> stations, open data' },
  // box of the OpenStreetMap runs and lifts (0.5-99.5 % of their vertices, +800 m)
  bbox: { s: 46.154, w: 10.757, n: 46.316, e: 10.91 },
  snowAoi: [10.757, 46.154, 10.91, 46.316],
  // no resort report: no open resort snow-report feed here
  runs: {
    CHAIN: ["5 Laghi|blue", "Panoramica|blue"],
    KEEP: {},
    // neighbouring ski areas whose OSM outline lies inside the box
    OTHER_AREAS: /tonale|pejo|peio|paganella|andalo/i,
    EXCLUDE_NAMES: /(?!)/, // keep unnamed OSM runs: shown as links
    SECTOR_OF: {},
    RESORTS: [
      { id: 'campiglio', name: 'Madonna di Campiglio', ref: [10.83, 46.23], village: [10.827, 46.227] },
      { id: 'pinzolo', name: 'Pinzolo', ref: [10.78, 46.17], village: [10.765, 46.1617] },
      { id: 'folgarida', name: 'Folgarida – Marilleva', ref: [10.82, 46.3], village: [10.8656, 46.3031] },
    ],
    OFFICIAL: null, // no Lumiplan map: OpenStreetMap alone
    MELT_POINT: [10.834, 46.235],
  },
  runsApp: {
    unit: 'sector', center: [10.834, 46.235], zoom: 11.4,
    official: { open: 'https://www.campigliodolomiti.it/en/live-info/lift-and-slopes', url: 'https://www.campigliodolomiti.it/', host: 'campigliodolomiti.it', of: { fr: 'de Skiarea Campiglio Dolomiti di Brenta', en: 'Skiarea Campiglio Dolomiti di Brenta' } },
    short: {campiglio:'Madonna di Campiglio',pinzolo:'Pinzolo',folgarida:'Folgarida'},
    kicker: { fr: 'Skiarea Campiglio Dolomiti di Brenta en chiffres', en: 'Skiarea Campiglio Dolomiti di Brenta in numbers' },
    lead: { fr: 'Longueur, dénivelé, pente, soleil, neige : chaque piste de Skiarea Campiglio Dolomiti di Brenta, calculée à partir du relief TINITALY de l’INGV (10 m) et de la carte OpenStreetMap. Touchez une piste sur la carte pour ouvrir sa fiche.',
      en: 'Length, drop, slope, sun, snow: every run of Skiarea Campiglio Dolomiti di Brenta, computed from INGV’s TINITALY terrain (10 m) and the OpenStreetMap map. Tap a run on the map to open its card.' },
    unitsNote: { fr: 'Madonna di Campiglio, Pinzolo et Folgarida – Marilleva', en: 'Madonna di Campiglio, Pinzolo and Folgarida – Marilleva' },
    weather: { fr: 'Neige & météo à Skiarea Campiglio Dolomiti di Brenta', en: 'Snow & weather at Skiarea Campiglio Dolomiti di Brenta' },
    calib: { fr: 'calée sur Les Sybelles (même méthode)', en: 'calibrated on Les Sybelles (same method)' },
  },
};

const st = (src, id, name, elev, lat, lon, kind, at, of, short) => ({ src, id, name, short: short || name, elev, lat, lon, kind, at, of });
// nivo: tn Pradalago (Rifugio Viviani) (2084 m, 2.2 km from the box centre); auto: tn Pinzolo (Malga Zeledria) (1775 m, 2.1 km from the village)
const NIVO = st('tn', 'T0167', 'Pradalago (Rifugio Viviani)', 2084, 46.2497, 10.8139, 'nivo', { fr: 'à Pradalago (Rifugio Viviani)', en: 'at Pradalago (Rifugio Viviani)' }, { fr: 'de Pradalago (Rifugio Viviani)', en: 'of Pradalago (Rifugio Viviani)' });
const AUTO = st('tn', 'T0435', 'Pinzolo (Malga Zeledria)', 1775, 46.2449, 10.8344, 'auto', { fr: 'à Pinzolo (Malga Zeledria)', en: 'at Pinzolo (Malga Zeledria)' }, { fr: 'de Pinzolo (Malga Zeledria)', en: 'of Pinzolo (Malga Zeledria)' });

export const RESORTS = {
  'campiglio': {
    id: 'campiglio', name: 'Skiarea Campiglio Dolomiti di Brenta', app: 'Skiarea Campiglio Dolomiti di Brenta Météo',
    at: { fr: 'à Skiarea Campiglio Dolomiti di Brenta', en: 'at Skiarea Campiglio Dolomiti di Brenta' }, of: { fr: 'de Skiarea Campiglio Dolomiti di Brenta', en: 'of Skiarea Campiglio Dolomiti di Brenta' },
    region: { fr: 'Trentin, Italie', en: 'Trentino, Italy' },
    nivo: NIVO, auto: AUTO, stations: [NIVO, AUTO],
    lat: 46.227, lon: 10.827, elev: 1495,
    base: { z: 1495, name: 'Madonna di Campiglio' },
    top: { z: 2506, at: [46.2111, 10.9021], name: 'VIII Torrione' },
    low: { z: 1495, name: 'Madonna di Campiglio' },
    levels: [
      { z: 1495, fr: 'Madonna di Campiglio', en: 'Madonna di Campiglio' },
      { z: 1848, fr: 'Belvedere', en: 'Belvedere' },
      { z: 2170, fr: 'Orso Bruno', en: 'Orso Bruno' },
      { z: 2506, fr: 'VIII Torrione', en: 'VIII Torrione' },
    ],
    map: { center: [10.834, 46.235], zoom: 11.3 },
    resortPage: { fr: 'https://www.campigliodolomiti.it/', en: 'https://www.campigliodolomiti.it/' },
    // EAWS avalanche bulletin (Meteotrentino), micro-region IT-32-TN-04 "Brenta settentrionale - Peller" at the village
    ava: { fr: 'zone Brenta settentrionale - Peller', en: 'Brenta settentrionale - Peller zone', region: 'IT-32-TN-04', provider: 'eaws', service: 'Meteotrentino', url: 'https://avalanche.report/' },
    avaMassif: null,
    dataDir: '',
  },
};

export const COMMON = {
  nivo: NIVO, auto: AUTO,
  stations: [NIVO, AUTO],
  // snow-depth stations for the snowpack calibration
  snowStations: [
    { src: 'tn', id: 'T0167', name: 'Pradalago (Rifugio Viviani)', elev: 2084, lat: 46.2497, lon: 10.8139 },
    { src: 'tn', id: 'T0169', name: 'Monte Groste\' (Rifugio Graffer)', elev: 2258, lat: 46.2177, lon: 10.8898 },
    { src: 'tn', id: 'T0435', name: 'Pinzolo (Malga Zeledria)', elev: 1775, lat: 46.2449, lon: 10.8344 },
    { src: 'tn', id: 'T0382', name: 'Dos Del Sabion (Monte Grual)', elev: 1894, lat: 46.1723, lon: 10.8118 },
    { src: 'tn', id: 'T0357', name: 'Male\' (Bivacco Marinelli)', elev: 2100, lat: 46.3563, lon: 10.8607 },
  ],
  bounds: [[10.637, 46.074], [11.03, 46.396]],
  places: [
    { name: 'Madonna di Campiglio', lat: 46.227, lon: 10.827, z: 1495, kind: 'village' },
    { name: 'Pinzolo', lat: 46.1617, lon: 10.765, z: 779, kind: 'village' },
    { name: 'Folgarida', lat: 46.3031, lon: 10.8656, z: 1351, kind: 'village' },
    { name: 'Belvedere', lat: 46.2907, lon: 10.8517, z: 1848, kind: 'hamlet' },
    { name: 'Orso Bruno', lat: 46.2752, lon: 10.827, z: 2170, kind: 'hamlet' },
    { name: 'VIII Torrione', lat: 46.2111, lon: 10.9021, z: 2506, kind: 'peak' },
  ],
};

export const MF = null;
export const cams = () => [];
