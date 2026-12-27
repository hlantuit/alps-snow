// 3 Zinnen Dolomites (South Tyrol, Italy): written by .work/it/italy20.mjs (2026-12-09) from a hand-written spec
// (rough box, sectors, villages, operator, neighbours) and open lookups: box and lift tops from OpenStreetMap, village
// positions from OSM place nodes, elevations South Tyrol DTM 2.5 m / TINITALY 10 m, regional weather stations (recent
// temperature and snow depth checked), EAWS micro-region of the avalanche bulletin at the village.
export const DOMAIN = { id: 'tre-cime', name: '3 Zinnen Dolomites', country: 'IT', region: { fr: 'Haut-Adige, Italie', en: 'South Tyrol, Italy' },
  at: { fr: 'à 3 Zinnen Dolomites', en: 'at 3 Zinnen Dolomites' }, of: { fr: 'de 3 Zinnen Dolomites', en: 'of 3 Zinnen Dolomites' }, mapLabel: 'Relief de 3 Zinnen Dolomites',
  credits: { fr: 'Stations <a href="https://meteo.provincia.bz.it/" target="_blank" rel="noopener">Province de Bolzano</a> et <a href="https://www.arpa.veneto.it/" target="_blank" rel="noopener">ARPAV</a>, données ouvertes · <a href="https://data.tirol.gv.at/" target="_blank" rel="noopener">Datenquelle: Land Tirol - data.tirol.gv.at</a> (CC BY 4.0)',
    en: '<a href="https://meteo.provincia.bz.it/" target="_blank" rel="noopener">Province of Bolzano</a> and <a href="https://www.arpa.veneto.it/" target="_blank" rel="noopener">ARPAV</a> stations, open data · <a href="https://data.tirol.gv.at/" target="_blank" rel="noopener">Datenquelle: Land Tirol - data.tirol.gv.at</a> (CC BY 4.0)' },
  // box of the OpenStreetMap runs and lifts (0.5-99.5 % of their vertices, +800 m)
  bbox: { s: 46.6, w: 12.156, n: 46.77, e: 12.48 },
  snowAoi: [12.156, 46.6, 12.48, 46.77],
  // no resort report: no open resort snow-report feed here
  runs: {
    CHAIN: ["II - Popera|blue", "Europa Unita|black", "41b|blue"],
    KEEP: {},
    // neighbouring ski areas whose OSM outline lies inside the box
    OTHER_AREAS: /kronplatz|corones|cortina|misurina|auronzo|obertilliach|hochpustertal|prags|braies/i,
    EXCLUDE_NAMES: /(?!)/, // keep unnamed OSM runs: shown as links
    SECTOR_OF: {},
    RESORTS: [
      { id: 'helm', name: 'Monte Elmo – Sillian', ref: [12.36, 46.7], village: [12.3504, 46.7019] },
      { id: 'rotwand', name: 'Croda Rossa', ref: [12.4, 46.66], village: [12.3666, 46.6897] },
      { id: 'haunold', name: 'Baranci – San Candido', ref: [12.28, 46.72], village: [12.282, 46.7328] },
    ],
    OFFICIAL: null, // no Lumiplan map: OpenStreetMap alone
    MELT_POINT: [12.318, 46.685],
  },
  runsApp: {
    unit: 'sector', center: [12.318, 46.685], zoom: 10.9,
    official: { open: 'https://www.dreizinnen.com/en/skiing/skiing/cable-cars-lifts', url: 'https://www.dreizinnen.com/', host: 'dreizinnen.com', of: { fr: 'de 3 Zinnen Dolomites', en: '3 Zinnen Dolomites' } },
    short: {helm:'Monte Elmo',rotwand:'Croda Rossa',haunold:'Baranci'},
    kicker: { fr: '3 Zinnen Dolomites en chiffres', en: '3 Zinnen Dolomites in numbers' },
    lead: { fr: 'Longueur, dénivelé, pente, soleil, neige : chaque piste de 3 Zinnen Dolomites, calculée à partir du relief laser de la Province de Bolzano (2,5 m) et de la carte OpenStreetMap. Touchez une piste sur la carte pour ouvrir sa fiche.',
      en: 'Length, drop, slope, sun, snow: every run of 3 Zinnen Dolomites, computed from the Province of Bolzano’s laser terrain (2.5 m) and the OpenStreetMap map. Tap a run on the map to open its card.' },
    unitsNote: { fr: 'Monte Elmo – Sillian, Croda Rossa et Baranci – San Candido', en: 'Monte Elmo – Sillian, Croda Rossa and Baranci – San Candido' },
    weather: { fr: 'Neige & météo à 3 Zinnen Dolomites', en: 'Snow & weather at 3 Zinnen Dolomites' },
    calib: { fr: 'calée sur Les Sybelles (même méthode)', en: 'calibrated on Les Sybelles (same method)' },
  },
};

const st = (src, id, name, elev, lat, lon, kind, at, of, short) => ({ src, id, name, short: short || name, elev, lat, lon, kind, at, of });
// nivo: bz Sesto Prati di Croda Rossa / Sexten Rotwandwiesen (1910 m, 4.7 km from the box centre); auto: bz Sesto / Sexten (1322 m, 1.3 km from the village)
const NIVO = st('bz', '91180SF', 'Sesto Prati di Croda Rossa / Sexten Rotwandwiesen', 1910, 46.6636, 12.3704, 'nivo', { fr: 'à Sesto Prati di Croda Rossa / Sexten Rotwandwiesen', en: 'at Sesto Prati di Croda Rossa / Sexten Rotwandwiesen' }, { fr: 'de Sesto Prati di Croda Rossa / Sexten Rotwandwiesen', en: 'of Sesto Prati di Croda Rossa / Sexten Rotwandwiesen' });
const AUTO = st('bz', '91510MS', 'Sesto / Sexten', 1322, 46.6915, 12.3577, 'auto', { fr: 'à Sesto / Sexten', en: 'at Sesto / Sexten' }, { fr: 'de Sesto / Sexten', en: 'of Sesto / Sexten' });

export const RESORTS = {
  'tre-cime': {
    id: 'tre-cime', name: '3 Zinnen Dolomites', app: '3 Zinnen Dolomites Météo',
    at: { fr: 'à 3 Zinnen Dolomites', en: 'at 3 Zinnen Dolomites' }, of: { fr: 'de 3 Zinnen Dolomites', en: 'of 3 Zinnen Dolomites' },
    region: { fr: 'Haut-Adige, Italie', en: 'South Tyrol, Italy' },
    nivo: NIVO, auto: AUTO, stations: [NIVO, AUTO],
    lat: 46.7019, lon: 12.3504, elev: 1301,
    base: { z: 1301, name: 'Sesto' },
    top: { z: 2220, at: [46.7166, 12.3744], name: 'Hasenköpfl' },
    low: { z: 1301, name: 'Sesto' },
    levels: [
      { z: 1301, fr: 'Sesto', en: 'Sesto' },
      { z: 1716, fr: 'Orto del Toro', en: 'Orto del Toro' },
      { z: 1941, fr: 'Col d\'la Tenda', en: 'Col d\'la Tenda' },
      { z: 2220, fr: 'Hasenköpfl', en: 'Hasenköpfl' },
    ],
    map: { center: [12.318, 46.685], zoom: 10.8 },
    resortPage: { fr: 'https://www.dreizinnen.com/', en: 'https://www.dreizinnen.com/' },
    // EAWS avalanche bulletin (Lawinenwarndienst Südtirol), micro-region IT-32-BZ-20 "Dolomiti di Sesto" at the village
    ava: { fr: 'zone Dolomiti di Sesto', en: 'Dolomiti di Sesto zone', region: 'IT-32-BZ-20', provider: 'eaws', service: 'Lawinenwarndienst Südtirol', url: 'https://avalanche.report/' },
    avaMassif: null,
    dataDir: '',
  },
};

export const COMMON = {
  nivo: NIVO, auto: AUTO,
  stations: [NIVO, AUTO],
  // snow-depth stations for the snowpack calibration
  snowStations: [
    { src: 'bz', id: '91180SF', name: 'Sesto Prati di Croda Rossa / Sexten Rotwandwiesen', elev: 1910, lat: 46.6636, lon: 12.3704 },
    { src: 'arpav', id: '300001980', name: 'Casera Coltrondo', elev: 1929, lat: 46.6652, lon: 12.4435 },
    { src: 'arpav', id: '300001972', name: 'Monte Piana', elev: 2262, lat: 46.6134, lon: 12.2503 },
    { src: 'arpav', id: '300006343', name: 'Tre Cime di Lavaredo', elev: 2375, lat: 46.6176, lon: 12.3178 },
    { src: 'bz', id: '45200SF', name: 'Casies Malga Pfinn / Gsies Pfinnalm', elev: 2152, lat: 46.8417, lon: 12.2096 },
    { src: 'tirol', id: 'leckfeldalm', name: 'Leckfeldalm', elev: 1920, lat: 46.72177, lon: 12.41249 },
    { src: 'tirol', id: 'mosesgipfel', name: 'Mosesgipfel', elev: 2235, lat: 46.81764, lon: 12.32269 },
    { src: 'tirol', id: 'raucheggen', name: 'Raucheggen', elev: 2217, lat: 46.80552, lon: 12.47195 },
  ],
  bounds: [[12.036, 46.52], [12.6, 46.85]],
  places: [
    { name: 'Sesto', lat: 46.7019, lon: 12.3504, z: 1301, kind: 'village' },
    { name: 'Moso', lat: 46.6897, lon: 12.3666, z: 1339, kind: 'village' },
    { name: 'San Candido', lat: 46.7328, lon: 12.282, z: 1174, kind: 'village' },
    { name: 'Orto del Toro', lat: 46.6981, lon: 12.3819, z: 1716, kind: 'hamlet' },
    { name: 'Col d\'la Tenda', lat: 46.6057, lon: 12.4505, z: 1941, kind: 'hamlet' },
    { name: 'Hasenköpfl', lat: 46.7166, lon: 12.3744, z: 2220, kind: 'peak' },
  ],
};

export const MF = null;
export const cams = () => [];
