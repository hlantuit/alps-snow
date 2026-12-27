// Meiringen-Hasliberg (Bern, Switzerland): written by .work/ch/swiss20.mjs (2026-12-08) from a hand-written spec
// (rough box, sectors, village, operator) and open lookups: box and lift tops from OpenStreetMap, elevations swissALTI3D,
// stations MeteoSwiss SwissMetNet (nearest with snow depth) and SLF IMIS (flat-field snow), SLF warning sector at the village.
export const DOMAIN = { id: 'meiringen-hasliberg', name: 'Meiringen-Hasliberg', country: 'CH', region: { fr: 'Berne, Suisse', en: 'Bern, Switzerland' },
  at: { fr: 'à Meiringen-Hasliberg', en: 'at Meiringen-Hasliberg' }, of: { fr: 'de Meiringen-Hasliberg', en: 'of Meiringen-Hasliberg' }, mapLabel: 'Relief de Meiringen-Hasliberg',
  credits: { fr: 'Stations <a href="https://www.meteosuisse.admin.ch/" target="_blank" rel="noopener">MétéoSuisse</a> et <a href="https://www.slf.ch/" target="_blank" rel="noopener">SLF</a>, données ouvertes',
    en: '<a href="https://www.meteoswiss.admin.ch/" target="_blank" rel="noopener">MeteoSwiss</a> and <a href="https://www.slf.ch/" target="_blank" rel="noopener">SLF</a> stations, open data' },
  // box of the OpenStreetMap runs and lifts (0.5-99.5 % of their vertices, +800 m)
  bbox: { s: 46.727, w: 8.17, n: 46.81, e: 8.303 },
  snowAoi: [8.17, 46.727, 8.303, 46.81],
  // no resort report: Switzerland has no open resort snow-report feed
  runs: {
    KEEP: {},
    // neighbouring ski areas whose OSM outline lies inside the box
    // neighbouring ski areas whose OSM outline lies inside the box
    OTHER_AREAS: /melchsee/i,
    EXCLUDE_NAMES: /(?!)/, // keep unnamed OSM runs (many Swiss runs have no name in OSM)
    UNNAMED_AS_RUNS: true, // OSM names less than half of the km here: the unnamed coloured ways are runs
    SECTOR_OF: {},
    RESORTS: [
      { id: 'hasliberg', name: 'Hasliberg', ref: [8.23, 46.76], village: [8.198, 46.745] },
    ],
    OFFICIAL: null, // no Lumiplan map in Switzerland: OpenStreetMap alone
    MELT_POINT: [8.237, 46.769],
  },
  runsApp: {
    unit: 'sector', center: [8.237, 46.769], zoom: 12.2,
    official: { open: 'https://meiringen-hasliberg.ch/Infos/heute-offen', url: 'https://www.meiringen-hasliberg.ch/', host: 'meiringen-hasliberg.ch', of: { fr: 'de Meiringen-Hasliberg', en: 'Meiringen-Hasliberg' } },
    short: {hasliberg:'Hasliberg'},
    kicker: { fr: 'Meiringen-Hasliberg en chiffres', en: 'Meiringen-Hasliberg in numbers' },
    lead: { fr: 'Longueur, dénivelé, pente, soleil, neige : chaque piste de Meiringen-Hasliberg, calculée à partir du relief swissALTI3D de swisstopo et de la carte OpenStreetMap. Touchez une piste sur la carte pour ouvrir sa fiche.',
      en: 'Length, drop, slope, sun, snow: every run of Meiringen-Hasliberg, computed from swisstopo’s swissALTI3D terrain and the OpenStreetMap map. Tap a run on the map to open its card.' },
    unitsNote: { fr: 'Hasliberg', en: 'Hasliberg' },
    weather: { fr: 'Neige & météo à Meiringen-Hasliberg', en: 'Snow & weather at Meiringen-Hasliberg' },
    calib: { fr: 'calée sur Les Sybelles (même méthode)', en: 'calibrated on Les Sybelles (same method)' },
  },
};

const st = (src, id, name, elev, lat, lon, kind, at, of, short) => ({ src, id, name, short: short || name, elev, lat, lon, kind, at, of });
// nivo: SLF IMIS Schönbüel (1777 m, flat snow field, 10.2 km from the box centre); auto: MeteoSwiss Meiringen (589 m, 2.6 km from the village)
const NIVO = st('slf', 'SCB2', 'Schönbüel', 1777, 46.7794, 8.1034, 'nivo', { fr: 'à Schönbüel', en: 'at Schönbüel' }, { fr: 'de Schönbüel', en: 'of Schönbüel' });
const AUTO = st('meteoswiss', 'MER', 'Meiringen', 589, 46.732222, 8.169247, 'auto', { fr: 'à Meiringen', en: 'at Meiringen' }, { fr: 'de Meiringen', en: 'of Meiringen' });

export const RESORTS = {
  'meiringen-hasliberg': {
    id: 'meiringen-hasliberg', name: 'Meiringen-Hasliberg', app: 'Meiringen-Hasliberg Météo',
    at: { fr: 'à Meiringen-Hasliberg', en: 'at Meiringen-Hasliberg' }, of: { fr: 'de Meiringen-Hasliberg', en: 'of Meiringen-Hasliberg' },
    region: { fr: 'Berne, Suisse', en: 'Bern, Switzerland' },
    nivo: NIVO, auto: AUTO, stations: [NIVO, AUTO],
    lat: 46.745, lon: 8.198, elev: 1203,
    base: { z: 1203, name: 'Hasliberg' },
    top: { z: 2432, at: [46.7634, 8.2589], name: 'Glogghüs' },
    low: { z: 1203, name: 'Hasliberg' },
    levels: [
      { z: 1203, fr: 'Hasliberg', en: 'Hasliberg' },
      { z: 1704, fr: 'Mägisalp', en: 'Mägisalp' },
      { z: 2018, fr: 'Hohbiel', en: 'Hohbiel' },
      { z: 2432, fr: 'Glogghüs', en: 'Glogghüs' },
    ],
    map: { center: [8.237, 46.769], zoom: 12.1 },
    resortPage: { fr: 'https://www.meiringen-hasliberg.ch/', en: 'https://www.meiringen-hasliberg.ch/' },
    // SLF avalanche bulletin, warning sector 1244 "Hasliberg - Rosenlaui" (findByLocWGS84 at the village)
    ava: { fr: 'secteur Hasliberg - Rosenlaui', en: 'Hasliberg - Rosenlaui sector', region: 'CH-1244', provider: 'slf', url: 'https://www.slf.ch/fr/bulletin-davalanches-et-situation-nivologique/' },
    avaMassif: null,
    dataDir: '',
  },
};

export const COMMON = {
  nivo: NIVO, auto: AUTO,
  stations: [NIVO, AUTO],
  // snow-depth stations for the snowpack calibration (flat snow sites)
  snowStations: [
    { src: 'meteoswiss', id: 'MER', name: 'Meiringen', elev: 589, lat: 46.732222, lon: 8.169247 },
    { src: 'slf', id: 'SCB2', name: 'Schönbüel', elev: 1777, lat: 46.7794, lon: 8.1034 },
    { src: 'slf', id: 'GUT2', name: 'Homad', elev: 2115, lat: 46.6793, lon: 8.2897 },
    { src: 'slf', id: 'GAD2', name: 'Gschletteregg', elev: 2063, lat: 46.7442, lon: 8.3975 },
    { src: 'slf', id: 'TIT2', name: 'Titlisboden', elev: 2149, lat: 46.786, lon: 8.4095 },
  ],
  bounds: [[8.05, 46.647], [8.423, 46.89]],
  places: [
    { name: 'Hasliberg', lat: 46.745, lon: 8.198, z: 1203, kind: 'village' },
    { name: 'Mägisalp', lat: 46.7497, lon: 8.2392, z: 1704, kind: 'hamlet' },
    { name: 'Hohbiel', lat: 46.7617, lon: 8.2214, z: 2018, kind: 'hamlet' },
    { name: 'Glogghüs', lat: 46.7634, lon: 8.2589, z: 2432, kind: 'peak' },
  ],
};

export const MF = null;
export const cams = () => [];
