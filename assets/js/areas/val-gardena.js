// Val Gardena – Alpe di Siusi (South Tyrol, Italy): written by .work/it/italy20.mjs (2026-12-09) from a hand-written spec
// (rough box, sectors, villages, operator, neighbours) and open lookups: box and lift tops from OpenStreetMap, village
// positions from OSM place nodes, elevations South Tyrol DTM 2.5 m / TINITALY 10 m, regional weather stations (recent
// temperature and snow depth checked), EAWS micro-region of the avalanche bulletin at the village.
export const DOMAIN = { id: 'val-gardena', name: 'Val Gardena – Alpe di Siusi', country: 'IT', region: { fr: 'Haut-Adige, Italie', en: 'South Tyrol, Italy' },
  at: { fr: 'à Val Gardena – Alpe di Siusi', en: 'at Val Gardena – Alpe di Siusi' }, of: { fr: 'de Val Gardena – Alpe di Siusi', en: 'of Val Gardena – Alpe di Siusi' }, mapLabel: 'Relief de Val Gardena – Alpe di Siusi',
  credits: { fr: 'Stations <a href="https://meteo.provincia.bz.it/" target="_blank" rel="noopener">Province de Bolzano</a>, <a href="https://www.meteotrentino.it/" target="_blank" rel="noopener">Meteotrentino</a> et <a href="https://www.arpa.veneto.it/" target="_blank" rel="noopener">ARPAV</a>, données ouvertes',
    en: '<a href="https://meteo.provincia.bz.it/" target="_blank" rel="noopener">Province of Bolzano</a>, <a href="https://www.meteotrentino.it/" target="_blank" rel="noopener">Meteotrentino</a> and <a href="https://www.arpa.veneto.it/" target="_blank" rel="noopener">ARPAV</a> stations, open data' },
  // box of the OpenStreetMap runs and lifts (0.5-99.5 % of their vertices, +800 m), widened to every built run (+0.005°)
  bbox: { s: 46.474, w: 11.558, n: 46.607, e: 11.832 },
  snowAoi: [11.558, 46.474, 11.832, 46.607],
  // no resort report: no open resort snow-report feed here
  runs: {
    KEEP: {},
    // neighbouring ski areas whose OSM outline lies inside the box
    OTHER_AREAS: /alta badia|arabba|fassa|belvedere|pordoi|carezza|latemar|corvara/i,
    EXCLUDE_NAMES: /(?!)/, // keep unnamed OSM runs: shown as links
    SECTOR_OF: {},
    RESORTS: [
      { id: 'selva', name: 'Selva – Dantercepies – Ciampinoi', ref: [11.76, 46.555], village: [11.7601, 46.5552] },
      { id: 'santa-cristina', name: 'Santa Cristina – Monte Pana', ref: [11.72, 46.56], village: [11.7155, 46.5591] },
      { id: 'ortisei', name: 'Ortisei – Seceda – Resciesa', ref: [11.68, 46.575], village: [11.6721, 46.5752] },
      { id: 'seiser-alm', name: 'Alpe di Siusi', ref: [11.63, 46.54], village: [11.6179, 46.5403] },
    ],
    OFFICIAL: null, // no Lumiplan map: OpenStreetMap alone
    MELT_POINT: [11.692, 46.549],
  },
  runsApp: {
    unit: 'sector', center: [11.692, 46.549], zoom: 11.2,
    official: { open: 'https://www.valgardena.it/en/winter-holidays-dolomites/slopes-ski-lifts/open-lifts/', url: 'https://www.valgardena.it/', host: 'valgardena.it', of: { fr: 'de Val Gardena – Alpe di Siusi', en: 'Val Gardena – Alpe di Siusi' } },
    short: {selva:'Selva','santa-cristina':'Santa Cristina',ortisei:'Ortisei','seiser-alm':'Alpe di Siusi'},
    kicker: { fr: 'Val Gardena – Alpe di Siusi en chiffres', en: 'Val Gardena – Alpe di Siusi in numbers' },
    lead: { fr: 'Longueur, dénivelé, pente, soleil, neige : chaque piste de Val Gardena – Alpe di Siusi, calculée à partir du relief laser de la Province de Bolzano (2,5 m) et de la carte OpenStreetMap. Touchez une piste sur la carte pour ouvrir sa fiche.',
      en: 'Length, drop, slope, sun, snow: every run of Val Gardena – Alpe di Siusi, computed from the Province of Bolzano’s laser terrain (2.5 m) and the OpenStreetMap map. Tap a run on the map to open its card.' },
    unitsNote: { fr: 'Selva – Dantercepies – Ciampinoi, Santa Cristina – Monte Pana, Ortisei – Seceda – Resciesa et Alpe di Siusi', en: 'Selva – Dantercepies – Ciampinoi, Santa Cristina – Monte Pana, Ortisei – Seceda – Resciesa and Alpe di Siusi' },
    weather: { fr: 'Neige & météo à Val Gardena – Alpe di Siusi', en: 'Snow & weather at Val Gardena – Alpe di Siusi' },
    calib: { fr: 'calée sur Les Sybelles (même méthode)', en: 'calibrated on Les Sybelles (same method)' },
  },
};

const st = (src, id, name, elev, lat, lon, kind, at, of, short) => ({ src, id, name, short: short || name, elev, lat, lon, kind, at, of });
// nivo: bz Alpe di Siusi Zallinger / Seiser Alm Zallinger (2055 m, 4.1 km from the box centre); auto: bz Selva di V. Gardena / Wolkenstein (1594 m, 1.2 km from the village)
const NIVO = st('bz', '74200MS', 'Alpe di Siusi Zallinger / Seiser Alm Zallinger', 2055, 46.5119, 11.6888, 'nivo', { fr: 'à Alpe di Siusi Zallinger / Seiser Alm Zallinger', en: 'at Alpe di Siusi Zallinger / Seiser Alm Zallinger' }, { fr: 'd’Alpe di Siusi Zallinger / Seiser Alm Zallinger', en: 'of Alpe di Siusi Zallinger / Seiser Alm Zallinger' });
const AUTO = st('bz', '73500MS', 'Selva di V. Gardena / Wolkenstein', 1594, 46.5456, 11.7684, 'auto', { fr: 'à Selva di V. Gardena / Wolkenstein', en: 'at Selva di V. Gardena / Wolkenstein' }, { fr: 'de Selva di V. Gardena / Wolkenstein', en: 'of Selva di V. Gardena / Wolkenstein' });

export const RESORTS = {
  'val-gardena': {
    id: 'val-gardena', name: 'Val Gardena – Alpe di Siusi', app: 'Val Gardena – Alpe di Siusi Météo',
    at: { fr: 'à Val Gardena – Alpe di Siusi', en: 'at Val Gardena – Alpe di Siusi' }, of: { fr: 'de Val Gardena – Alpe di Siusi', en: 'of Val Gardena – Alpe di Siusi' },
    region: { fr: 'Haut-Adige, Italie', en: 'South Tyrol, Italy' },
    nivo: NIVO, auto: AUTO, stations: [NIVO, AUTO],
    lat: 46.5552, lon: 11.7601, elev: 1569,
    base: { z: 1569, name: 'Selva di Val Gardena' },
    top: { z: 2686, at: [46.5145, 11.7395], name: 'Il Cobra' },
    low: { z: 1569, name: 'Selva di Val Gardena' },
    levels: [
      { z: 1569, fr: 'Selva di Val Gardena', en: 'Selva di Val Gardena' },
      { z: 1956, fr: 'Saslong', en: 'Saslong' },
      { z: 2374, fr: 'Sasso Levante', en: 'Sasso Levante' },
      { z: 2686, fr: 'Il Cobra', en: 'Il Cobra' },
    ],
    map: { center: [11.692, 46.549], zoom: 11.1 },
    resortPage: { fr: 'https://www.valgardena.it/', en: 'https://www.valgardena.it/' },
    // EAWS avalanche bulletin (Lawinenwarndienst Südtirol), micro-region IT-32-BZ-18-02 "Dolomiti di Gardena" at the village
    ava: { fr: 'zone Dolomiti di Gardena', en: 'Dolomiti di Gardena zone', region: 'IT-32-BZ-18-02', provider: 'eaws', service: 'Lawinenwarndienst Südtirol', url: 'https://avalanche.report/' },
    avaMassif: null,
    dataDir: '',
  },
};

export const COMMON = {
  nivo: NIVO, auto: AUTO,
  stations: [NIVO, AUTO],
  // snow-depth stations for the snowpack calibration
  snowStations: [
    { src: 'bz', id: '74200MS', name: 'Alpe di Siusi Zallinger / Seiser Alm Zallinger', elev: 2055, lat: 46.5119, lon: 11.6888 },
    { src: 'bz', id: '62270SF', name: 'Longiarù Passo Poma / Campill Kreuzkofeljoch', elev: 2297, lat: 46.6377, lon: 11.8122 },
    { src: 'tn', id: 'T0403', name: 'Canazei (Ciampac)', elev: 2150, lat: 46.446, lon: 11.7691 },
    { src: 'arpav', id: '300001960', name: 'Monti Alti di Ornella', elev: 2227, lat: 46.4757, lon: 11.8863 },
    { src: 'arpav', id: '300004880', name: 'Monte Cherz', elev: 2010, lat: 46.5153, lon: 11.8782 },
  ],
  bounds: [[11.438, 46.394], [11.952, 46.687]],
  places: [
    { name: 'Selva di Val Gardena', lat: 46.5552, lon: 11.7601, z: 1569, kind: 'village' },
    { name: 'Santa Cristina Valgardena', lat: 46.5591, lon: 11.7155, z: 1425, kind: 'village' },
    { name: 'Ortisei', lat: 46.5752, lon: 11.6721, z: 1237, kind: 'village' },
    { name: 'Compatsch', lat: 46.5403, lon: 11.6179, z: 1844, kind: 'village' },
    { name: 'Saslong', lat: 46.5434, lon: 11.741, z: 1956, kind: 'hamlet' },
    { name: 'Sasso Levante', lat: 46.5057, lon: 11.7439, z: 2374, kind: 'hamlet' },
    { name: 'Il Cobra', lat: 46.5145, lon: 11.7395, z: 2686, kind: 'peak' },
  ],
};

export const MF = null;
export const cams = () => [];
