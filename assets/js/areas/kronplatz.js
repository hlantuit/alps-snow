// Kronplatz – Plan de Corones (South Tyrol, Italy): written by .work/it/italy20.mjs (2026-12-09) from a hand-written spec
// (rough box, sectors, villages, operator, neighbours) and open lookups: box and lift tops from OpenStreetMap, village
// positions from OSM place nodes, elevations South Tyrol DTM 2.5 m / TINITALY 10 m, regional weather stations (recent
// temperature and snow depth checked), EAWS micro-region of the avalanche bulletin at the village.
export const DOMAIN = { id: 'kronplatz', name: 'Kronplatz – Plan de Corones', country: 'IT', region: { fr: 'Haut-Adige, Italie', en: 'South Tyrol, Italy' },
  at: { fr: 'à Kronplatz – Plan de Corones', en: 'at Kronplatz – Plan de Corones' }, of: { fr: 'de Kronplatz – Plan de Corones', en: 'of Kronplatz – Plan de Corones' }, mapLabel: 'Relief de Kronplatz – Plan de Corones',
  credits: { fr: 'Stations <a href="https://meteo.provincia.bz.it/" target="_blank" rel="noopener">Province de Bolzano</a>, données ouvertes',
    en: '<a href="https://meteo.provincia.bz.it/" target="_blank" rel="noopener">Province of Bolzano</a> stations, open data' },
  // box of the OpenStreetMap runs and lifts (0.5-99.5 % of their vertices, +800 m)
  bbox: { s: 46.683, w: 11.887, n: 46.804, e: 12.016 },
  snowAoi: [11.887, 46.683, 12.016, 46.804],
  // no resort report: no open resort snow-report feed here
  runs: {
    CHAIN: ["Ried|red"],
    KEEP: {},
    // neighbouring ski areas whose OSM outline lies inside the box
    OTHER_AREAS: /alta badia|gitschberg|jochtal|speikboden|klausberg|zinnen|haunold|plose/i,
    EXCLUDE_NAMES: /(?!)/, // keep unnamed OSM runs: shown as links
    SECTOR_OF: {},
    RESORTS: [
      { id: 'reischach', name: 'Riscone – Brunico', ref: [11.96, 46.78], village: [11.9503, 46.7767] },
      { id: 'olang', name: 'Valdaora', ref: [11.99, 46.745], village: [11.99, 46.745] },
      { id: 'st-vigil', name: 'San Vigilio di Marebbe', ref: [11.93, 46.7], village: [11.9312, 46.698] },
    ],
    OFFICIAL: null, // no Lumiplan map: OpenStreetMap alone
    MELT_POINT: [11.952, 46.744],
  },
  runsApp: {
    unit: 'sector', center: [11.952, 46.744], zoom: 11.8,
    official: { open: 'https://www.kronplatz.com/en/the-kronplatz/skilifts-slopes', url: 'https://www.kronplatz.com/', host: 'kronplatz.com', of: { fr: 'de Kronplatz – Plan de Corones', en: 'Kronplatz – Plan de Corones' } },
    short: {reischach:'Riscone',olang:'Valdaora','st-vigil':'San Vigilio di Marebbe'},
    kicker: { fr: 'Kronplatz – Plan de Corones en chiffres', en: 'Kronplatz – Plan de Corones in numbers' },
    lead: { fr: 'Longueur, dénivelé, pente, soleil, neige : chaque piste de Kronplatz – Plan de Corones, calculée à partir du relief laser de la Province de Bolzano (2,5 m) et de la carte OpenStreetMap. Touchez une piste sur la carte pour ouvrir sa fiche.',
      en: 'Length, drop, slope, sun, snow: every run of Kronplatz – Plan de Corones, computed from the Province of Bolzano’s laser terrain (2.5 m) and the OpenStreetMap map. Tap a run on the map to open its card.' },
    unitsNote: { fr: 'Riscone – Brunico, Valdaora et San Vigilio di Marebbe', en: 'Riscone – Brunico, Valdaora and San Vigilio di Marebbe' },
    weather: { fr: 'Neige & météo à Kronplatz – Plan de Corones', en: 'Snow & weather at Kronplatz – Plan de Corones' },
    calib: { fr: 'calée sur Les Sybelles (même méthode)', en: 'calibrated on Les Sybelles (same method)' },
  },
};

const st = (src, id, name, elev, lat, lon, kind, at, of, short) => ({ src, id, name, short: short || name, elev, lat, lon, kind, at, of });
// nivo: bz Badia Piz La Ila / Abtei Piz La Ila (2050 m, 20.2 km from the box centre); auto: bz Brunico / Bruneck (828 m, 0.9 km from the village)
const NIVO = st('bz', '61690SF', 'Badia Piz La Ila / Abtei Piz La Ila', 2050, 46.565, 11.9036, 'nivo', { fr: 'à Badia Piz La Ila / Abtei Piz La Ila', en: 'at Badia Piz La Ila / Abtei Piz La Ila' }, { fr: 'de Badia Piz La Ila / Abtei Piz La Ila', en: 'of Badia Piz La Ila / Abtei Piz La Ila' });
const AUTO = st('bz', '59700MS', 'Brunico / Bruneck', 828, 46.8043, 11.9315, 'auto', { fr: 'à Brunico / Bruneck', en: 'at Brunico / Bruneck' }, { fr: 'de Brunico / Bruneck', en: 'of Brunico / Bruneck' });

export const RESORTS = {
  'kronplatz': {
    id: 'kronplatz', name: 'Kronplatz – Plan de Corones', app: 'Kronplatz – Plan de Corones Météo',
    at: { fr: 'à Kronplatz – Plan de Corones', en: 'at Kronplatz – Plan de Corones' }, of: { fr: 'de Kronplatz – Plan de Corones', en: 'of Kronplatz – Plan de Corones' },
    region: { fr: 'Haut-Adige, Italie', en: 'South Tyrol, Italy' },
    nivo: NIVO, auto: AUTO, stations: [NIVO, AUTO],
    lat: 46.7963, lon: 11.9355, elev: 834,
    base: { z: 834, name: 'Brunico' },
    top: { z: 2273, at: [46.7384, 11.9593], name: 'Belvedere' },
    low: { z: 834, name: 'Brunico' },
    levels: [
      { z: 834, fr: 'Brunico', en: 'Brunico' },
      { z: 1309, fr: 'Pedagà / Piz de Plaies', en: 'Pedagà / Piz de Plaies' },
      { z: 1838, fr: 'Rara', en: 'Rara' },
      { z: 2273, fr: 'Belvedere', en: 'Belvedere' },
    ],
    map: { center: [11.952, 46.744], zoom: 11.7 },
    resortPage: { fr: 'https://www.kronplatz.com/', en: 'https://www.kronplatz.com/' },
    // EAWS avalanche bulletin (Lawinenwarndienst Südtirol), micro-region IT-32-BZ-19 "Dolomiti di Braies" at the village
    ava: { fr: 'zone Dolomiti di Braies', en: 'Dolomiti di Braies zone', region: 'IT-32-BZ-19', provider: 'eaws', service: 'Lawinenwarndienst Südtirol', url: 'https://avalanche.report/' },
    avaMassif: null,
    dataDir: '',
  },
};

export const COMMON = {
  nivo: NIVO, auto: AUTO,
  stations: [NIVO, AUTO],
  // snow-depth stations for the snowpack calibration
  snowStations: [
    { src: 'bz', id: '61690SF', name: 'Badia Piz La Ila / Abtei Piz La Ila', elev: 2050, lat: 46.565, lon: 11.9036 },
    { src: 'bz', id: '62270SF', name: 'Longiarù Passo Poma / Campill Kreuzkofeljoch', elev: 2297, lat: 46.6377, lon: 11.8122 },
    { src: 'bz', id: '53200SF', name: 'Rio Bianco Malga Fadner / Weissenbach Fadner Alm', elev: 2155, lat: 46.9256, lon: 11.8614 },
    { src: 'bz', id: '45200SF', name: 'Casies Malga Pfinn / Gsies Pfinnalm', elev: 2152, lat: 46.8417, lon: 12.2096 },
    { src: 'bz', id: '54100SF', name: 'Rein i.T. Tristenboden', elev: 2450, lat: 46.9209, lon: 12.1069 },
  ],
  bounds: [[11.767, 46.603], [12.136, 46.884]],
  places: [
    { name: 'Brunico', lat: 46.7963, lon: 11.9355, z: 834, kind: 'village' },
    { name: 'Riscone', lat: 46.7767, lon: 11.9503, z: 953, kind: 'village' },
    { name: 'Valdaora di Sopra', lat: 46.745, lon: 11.99, z: 1683, kind: 'village' },
    { name: 'San Vigilio', lat: 46.698, lon: 11.9312, z: 1196, kind: 'village' },
    { name: 'Pedagà / Piz de Plaies', lat: 46.6966, lon: 11.9215, z: 1309, kind: 'hamlet' },
    { name: 'Rara', lat: 46.7189, lon: 11.9661, z: 1838, kind: 'hamlet' },
    { name: 'Belvedere', lat: 46.7384, lon: 11.9593, z: 2273, kind: 'peak' },
  ],
};

export const MF = null;
export const cams = () => [];
