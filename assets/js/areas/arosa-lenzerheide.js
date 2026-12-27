// Arosa Lenzerheide (Graubünden, Switzerland): written by .work/ch/swiss20.mjs (2026-12-08) from a hand-written spec
// (rough box, sectors, village, operator) and open lookups: box and lift tops from OpenStreetMap, elevations swissALTI3D,
// stations MeteoSwiss SwissMetNet (nearest with snow depth) and SLF IMIS (flat-field snow), SLF warning sector at the village.
export const DOMAIN = { id: 'arosa-lenzerheide', name: 'Arosa Lenzerheide', country: 'CH', region: { fr: 'Grisons, Suisse', en: 'Graubünden, Switzerland' },
  at: { fr: 'à Arosa Lenzerheide', en: 'at Arosa Lenzerheide' }, of: { fr: 'd’Arosa Lenzerheide', en: 'of Arosa Lenzerheide' }, mapLabel: 'Relief d’Arosa Lenzerheide',
  credits: { fr: 'Stations <a href="https://www.meteosuisse.admin.ch/" target="_blank" rel="noopener">MétéoSuisse</a> et <a href="https://www.slf.ch/" target="_blank" rel="noopener">SLF</a>, données ouvertes',
    en: '<a href="https://www.meteoswiss.admin.ch/" target="_blank" rel="noopener">MeteoSwiss</a> and <a href="https://www.slf.ch/" target="_blank" rel="noopener">SLF</a> stations, open data' },
  // box of the OpenStreetMap runs and lifts (0.5-99.5 % of their vertices, +800 m)
  bbox: { s: 46.708, w: 9.493, n: 46.82, e: 9.688 },
  snowAoi: [9.493, 46.708, 9.688, 46.82],
  // no resort report: Switzerland has no open resort snow-report feed
  runs: {
    CHAIN: ["Heimfahrtspiste Valsana|blue", "Carmenna Mitte-Briggerhang Traverse-Ried Berg|blue", "Safari|blue", "Ried Berg-Gondelbahn Kulm Tal|blue"],
    KEEP: {},
    // neighbouring ski areas whose OSM outline lies inside the box
    // neighbouring ski areas whose OSM outline lies inside the box
    OTHER_AREAS: /tschiertschen|brambrüesch/i,
    EXCLUDE_NAMES: /(?!)/, // keep unnamed OSM runs (many Swiss runs have no name in OSM): shown as links
    SECTOR_OF: {},
    RESORTS: [
      { id: 'arosa', name: 'Arosa', ref: [9.66, 46.775], village: [9.679, 46.778] },
      { id: 'lenzerheide', name: 'Lenzerheide', ref: [9.535, 46.725], village: [9.558, 46.728] },
    ],
    OFFICIAL: null, // no Lumiplan map in Switzerland: OpenStreetMap alone
    MELT_POINT: [9.591, 46.764],
  },
  runsApp: {
    unit: 'sector', center: [9.591, 46.764], zoom: 11.6,
    official: { open: 'https://arosalenzerheide.swiss/en/Ski-Area/Lift-Company/Winter-sports-report', url: 'https://arosalenzerheide.swiss/', host: 'arosalenzerheide.swiss', of: { fr: 'd’Arosa Lenzerheide', en: 'Arosa Lenzerheide' } },
    short: {arosa:'Arosa',lenzerheide:'Lenzerheide'},
    kicker: { fr: 'Arosa Lenzerheide en chiffres', en: 'Arosa Lenzerheide in numbers' },
    lead: { fr: 'Longueur, dénivelé, pente, soleil, neige : chaque piste d’Arosa Lenzerheide, calculée à partir du relief swissALTI3D de swisstopo et de la carte OpenStreetMap. Touchez une piste sur la carte pour ouvrir sa fiche.',
      en: 'Length, drop, slope, sun, snow: every run of Arosa Lenzerheide, computed from swisstopo’s swissALTI3D terrain and the OpenStreetMap map. Tap a run on the map to open its card.' },
    unitsNote: { fr: 'Arosa et Lenzerheide', en: 'Arosa and Lenzerheide' },
    weather: { fr: 'Neige & météo à Arosa Lenzerheide', en: 'Snow & weather at Arosa Lenzerheide' },
    calib: { fr: 'calée sur Les Sybelles (même méthode)', en: 'calibrated on Les Sybelles (same method)' },
  },
};

const st = (src, id, name, elev, lat, lon, kind, at, of, short) => ({ src, id, name, short: short || name, elev, lat, lon, kind, at, of });
// nivo: SLF IMIS Plang Bi (2495 m, flat snow field, 3.6 km from the box centre); auto: MeteoSwiss Davos (1594 m, 23.7 km from the village)
const NIVO = st('slf', 'ROT3', 'Plang Bi', 2495, 46.7331, 9.6044, 'nivo', { fr: 'à Plang Bi', en: 'at Plang Bi' }, { fr: 'de Plang Bi', en: 'of Plang Bi' });
const AUTO = st('meteoswiss', 'DAV', 'Davos', 1594, 46.812969, 9.843558, 'auto', { fr: 'à Davos', en: 'at Davos' }, { fr: 'de Davos', en: 'of Davos' });

export const RESORTS = {
  'arosa-lenzerheide': {
    id: 'arosa-lenzerheide', name: 'Arosa Lenzerheide', app: 'Arosa Lenzerheide Météo',
    at: { fr: 'à Arosa Lenzerheide', en: 'at Arosa Lenzerheide' }, of: { fr: 'd’Arosa Lenzerheide', en: 'of Arosa Lenzerheide' },
    region: { fr: 'Grisons, Suisse', en: 'Graubünden, Switzerland' },
    nivo: NIVO, auto: AUTO, stations: [NIVO, AUTO],
    lat: 46.728, lon: 9.558, elev: 1477,
    base: { z: 1477, name: 'Lenzerheide' },
    top: { z: 2853, at: [46.7426, 9.5973], name: 'Rothorn' },
    low: { z: 1477, name: 'Lenzerheide' },
    levels: [
      { z: 1477, fr: 'Lenzerheide', en: 'Lenzerheide' },
      { z: 1947, fr: 'Hühnerköpfe', en: 'Hühnerköpfe' },
      { z: 2443, fr: 'Brüggerhorn', en: 'Brüggerhorn' },
      { z: 2853, fr: 'Rothorn', en: 'Rothorn' },
    ],
    map: { center: [9.591, 46.764], zoom: 11.5 },
    resortPage: { fr: 'https://arosalenzerheide.swiss/', en: 'https://arosalenzerheide.swiss/' },
    // SLF avalanche bulletin, warning sector 5221 "Domleschg - Lenzerheide" (findByLocWGS84 at the village)
    ava: { fr: 'secteur Domleschg - Lenzerheide', en: 'Domleschg - Lenzerheide sector', region: 'CH-5221', provider: 'slf', url: 'https://www.slf.ch/fr/bulletin-davalanches-et-situation-nivologique/' },
    avaMassif: null,
    dataDir: '',
  },
};

export const COMMON = {
  nivo: NIVO, auto: AUTO,
  stations: [NIVO, AUTO],
  // snow-depth stations for the snowpack calibration (flat snow sites)
  snowStations: [
    { src: 'meteoswiss', id: 'DAV', name: 'Davos', elev: 1594, lat: 46.812969, lon: 9.843558 },
    { src: 'slf', id: 'ROT3', name: 'Plang Bi', elev: 2495, lat: 46.7331, lon: 9.6044 },
    { src: 'slf', id: 'DAV3', name: 'Hanengretji', elev: 2455, lat: 46.7888, lon: 9.774 },
    { src: 'slf', id: 'TAM3', name: 'Schaftäli', elev: 2166, lat: 46.891, lon: 9.4582 },
  ],
  bounds: [[9.373, 46.628], [9.808, 46.9]],
  places: [
    { name: 'Lenzerheide', lat: 46.728, lon: 9.558, z: 1477, kind: 'village' },
    { name: 'Arosa', lat: 46.778, lon: 9.679, z: 1728, kind: 'village' },
    { name: 'Hühnerköpfe', lat: 46.8122, lon: 9.5028, z: 1947, kind: 'hamlet' },
    { name: 'Brüggerhorn', lat: 46.794, lon: 9.6507, z: 2443, kind: 'hamlet' },
    { name: 'Rothorn', lat: 46.7426, lon: 9.5973, z: 2853, kind: 'peak' },
  ],
};

export const MF = null;
export const cams = () => [];
