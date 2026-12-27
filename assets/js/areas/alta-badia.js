// Alta Badia (South Tyrol, Italy): written by .work/it/italy20.mjs (2026-12-09) from a hand-written spec
// (rough box, sectors, villages, operator, neighbours) and open lookups: box and lift tops from OpenStreetMap, village
// positions from OSM place nodes, elevations South Tyrol DTM 2.5 m / TINITALY 10 m, regional weather stations (recent
// temperature and snow depth checked), EAWS micro-region of the avalanche bulletin at the village.
export const DOMAIN = { id: 'alta-badia', name: 'Alta Badia', country: 'IT', region: { fr: 'Haut-Adige, Italie', en: 'South Tyrol, Italy' },
  at: { fr: 'à Alta Badia', en: 'at Alta Badia' }, of: { fr: 'd’Alta Badia', en: 'of Alta Badia' }, mapLabel: 'Relief d’Alta Badia',
  credits: { fr: 'Stations <a href="https://meteo.provincia.bz.it/" target="_blank" rel="noopener">Province de Bolzano</a> et <a href="https://www.arpa.veneto.it/" target="_blank" rel="noopener">ARPAV</a>, données ouvertes',
    en: '<a href="https://meteo.provincia.bz.it/" target="_blank" rel="noopener">Province of Bolzano</a> and <a href="https://www.arpa.veneto.it/" target="_blank" rel="noopener">ARPAV</a> stations, open data' },
  // box of the OpenStreetMap runs and lifts (0.5-99.5 % of their vertices, +800 m), widened to every built run (+0.005°)
  bbox: { s: 46.501, w: 11.803, n: 46.622, e: 11.99 },
  snowAoi: [11.803, 46.501, 11.99, 46.622],
  // no resort report: no open resort snow-report feed here
  runs: {
    KEEP: {},
    // neighbouring ski areas whose OSM outline lies inside the box
    OTHER_AREAS: /gardena|gröden|gherd|arabba|kronplatz|corones|cortina|tofane|torri|fassa|belvedere|pordoi/i,
    EXCLUDE_NAMES: /(?!)/, // keep unnamed OSM runs: shown as links
    SECTOR_OF: {},
    RESORTS: [
      { id: 'corvara', name: 'Corvara – Colfosco', ref: [11.87, 46.55], village: [11.874, 46.5496] },
      { id: 'la-villa', name: 'La Villa – Piz La Ila', ref: [11.9, 46.58], village: [11.897, 46.5818] },
      { id: 'san-cassiano', name: 'San Cassiano – Armentarola', ref: [11.94, 46.56], village: [11.9321, 46.5711] },
    ],
    OFFICIAL: null, // no Lumiplan map: OpenStreetMap alone
    MELT_POINT: [11.903, 46.566],
  },
  runsApp: {
    unit: 'sector', center: [11.903, 46.566], zoom: 11.8,
    official: { open: 'https://www.altabadia.org/en/open-lifts-snow-report-dolomites', url: 'https://www.altabadia.org/', host: 'altabadia.org', of: { fr: 'd’Alta Badia', en: 'Alta Badia' } },
    short: {corvara:'Corvara','la-villa':'La Villa','san-cassiano':'San Cassiano'},
    kicker: { fr: 'Alta Badia en chiffres', en: 'Alta Badia in numbers' },
    lead: { fr: 'Longueur, dénivelé, pente, soleil, neige : chaque piste d’Alta Badia, calculée à partir du relief laser de la Province de Bolzano (2,5 m) et de la carte OpenStreetMap. Touchez une piste sur la carte pour ouvrir sa fiche.',
      en: 'Length, drop, slope, sun, snow: every run of Alta Badia, computed from the Province of Bolzano’s laser terrain (2.5 m) and the OpenStreetMap map. Tap a run on the map to open its card.' },
    unitsNote: { fr: 'Corvara – Colfosco, La Villa – Piz La Ila et San Cassiano – Armentarola', en: 'Corvara – Colfosco, La Villa – Piz La Ila and San Cassiano – Armentarola' },
    weather: { fr: 'Neige & météo à Alta Badia', en: 'Snow & weather at Alta Badia' },
    calib: { fr: 'calée sur Les Sybelles (même méthode)', en: 'calibrated on Les Sybelles (same method)' },
  },
};

const st = (src, id, name, elev, lat, lon, kind, at, of, short) => ({ src, id, name, short: short || name, elev, lat, lon, kind, at, of });
// nivo: bz Badia Piz La Ila / Abtei Piz La Ila (2050 m, 0.1 km from the box centre); auto: bz Corvara (1530 m, 0.1 km from the village)
const NIVO = st('bz', '61690SF', 'Badia Piz La Ila / Abtei Piz La Ila', 2050, 46.565, 11.9036, 'nivo', { fr: 'à Badia Piz La Ila / Abtei Piz La Ila', en: 'at Badia Piz La Ila / Abtei Piz La Ila' }, { fr: 'de Badia Piz La Ila / Abtei Piz La Ila', en: 'of Badia Piz La Ila / Abtei Piz La Ila' });
const AUTO = st('bz', '61300MS', 'Corvara', 1530, 46.5504, 11.8733, 'auto', { fr: 'à Corvara', en: 'at Corvara' }, { fr: 'de Corvara', en: 'of Corvara' });

export const RESORTS = {
  'alta-badia': {
    id: 'alta-badia', name: 'Alta Badia', app: 'Alta Badia Météo',
    at: { fr: 'à Alta Badia', en: 'at Alta Badia' }, of: { fr: 'd’Alta Badia', en: 'of Alta Badia' },
    region: { fr: 'Haut-Adige, Italie', en: 'South Tyrol, Italy' },
    nivo: NIVO, auto: AUTO, stations: [NIVO, AUTO],
    lat: 46.5496, lon: 11.874, elev: 1536,
    base: { z: 1536, name: 'Corvara' },
    top: { z: 2525, at: [46.5223, 11.8497], name: 'Vallon' },
    low: { z: 1536, name: 'Corvara' },
    levels: [
      { z: 1536, fr: 'Corvara', en: 'Corvara' },
      { z: 1880, fr: 'Pralongià', en: 'Pralongià' },
      { z: 2198, fr: 'Boè', en: 'Boè' },
      { z: 2525, fr: 'Vallon', en: 'Vallon' },
    ],
    map: { center: [11.903, 46.566], zoom: 11.7 },
    resortPage: { fr: 'https://www.altabadia.org/', en: 'https://www.altabadia.org/' },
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
    { src: 'bz', id: '61690SF', name: 'Badia Piz La Ila / Abtei Piz La Ila', elev: 2050, lat: 46.565, lon: 11.9036 },
    { src: 'arpav', id: '300004880', name: 'Monte Cherz', elev: 2010, lat: 46.5153, lon: 11.8782 },
    { src: 'arpav', id: '300001960', name: 'Monti Alti di Ornella', elev: 2227, lat: 46.4757, lon: 11.8863 },
    { src: 'arpav', id: '300001802', name: 'Passo Falzarego nivo (Q1988)', elev: 1988, lat: 46.5202, lon: 12.028 },
    { src: 'bz', id: '62270SF', name: 'Longiarù Passo Poma / Campill Kreuzkofeljoch', elev: 2297, lat: 46.6377, lon: 11.8122 },
  ],
  bounds: [[11.683, 46.421], [12.11, 46.702]],
  places: [
    { name: 'Corvara', lat: 46.5496, lon: 11.874, z: 1536, kind: 'village' },
    { name: 'La Villa', lat: 46.5818, lon: 11.897, z: 1484, kind: 'village' },
    { name: 'San Cassiano', lat: 46.5711, lon: 11.9321, z: 1536, kind: 'village' },
    { name: 'Pralongià', lat: 46.5454, lon: 11.8958, z: 1880, kind: 'hamlet' },
    { name: 'Boè', lat: 46.5266, lon: 11.8627, z: 2198, kind: 'hamlet' },
    { name: 'Vallon', lat: 46.5223, lon: 11.8497, z: 2525, kind: 'peak' },
  ],
};

export const MF = null;
export const cams = () => [];
