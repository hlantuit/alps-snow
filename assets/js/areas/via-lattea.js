// Via Lattea (Piedmont, Italy): written by .work/it/italy20.mjs (2026-12-09) from a hand-written spec
// (rough box, sectors, villages, operator, neighbours) and open lookups: box and lift tops from OpenStreetMap, village
// positions from OSM place nodes, elevations South Tyrol DTM 2.5 m / TINITALY 10 m, regional weather stations (recent
// temperature and snow depth checked), EAWS micro-region of the avalanche bulletin at the village.
export const DOMAIN = { id: 'via-lattea', name: 'Via Lattea', country: 'IT', region: { fr: 'Piémont, Italie', en: 'Piedmont, Italy' },
  at: { fr: 'à Via Lattea', en: 'at Via Lattea' }, of: { fr: 'de Via Lattea', en: 'of Via Lattea' }, mapLabel: 'Relief de Via Lattea',
  credits: { fr: 'Stations <a href="https://www.arpa.piemonte.it/" target="_blank" rel="noopener">Arpa Piemonte</a>, données ouvertes',
    en: '<a href="https://www.arpa.piemonte.it/" target="_blank" rel="noopener">Arpa Piemonte</a> stations, open data' },
  // box of the OpenStreetMap runs and lifts (0.5-99.5 % of their vertices, +800 m)
  bbox: { s: 44.9, w: 6.735, n: 45.035, e: 6.95 },
  snowAoi: [6.735, 44.9, 6.95, 45.035],
  // no resort report: no open resort snow-report feed here
  runs: {
    KEEP: {},
    // neighbouring ski areas whose OSM outline lies inside the box
    OTHER_AREAS: /montgen|bardonecchia|jafferau|pragelato|prali/i,
    EXCLUDE_NAMES: /(?!)/, // keep unnamed OSM runs: shown as links
    SECTOR_OF: {},
    RESORTS: [
      { id: 'sestriere', name: 'Sestriere', ref: [6.88, 44.955], village: [6.8787, 44.9585] },
      { id: 'sauze', name: 'Sauze d’Oulx', ref: [6.86, 45.03], village: [6.8583, 45.027] },
      { id: 'sansicario', name: 'Sansicario – Cesana', ref: [6.82, 44.96], village: [6.8146, 44.9677] },
      { id: 'claviere', name: 'Claviere', ref: [6.755, 44.94], village: [6.7503, 44.9388] },
    ],
    OFFICIAL: null, // no Lumiplan map: OpenStreetMap alone
    MELT_POINT: [6.843, 44.968],
  },
  runsApp: {
    unit: 'sector', center: [6.843, 44.968], zoom: 11.5,
    official: { open: 'https://www.vialattea.it/piste-e-impianti/', url: 'https://www.vialattea.it/', host: 'vialattea.it', of: { fr: 'de Via Lattea', en: 'Via Lattea' } },
    short: {sestriere:'Sestriere',sauze:'Sauze d’Oulx',sansicario:'Sansicario',claviere:'Claviere'},
    kicker: { fr: 'Via Lattea en chiffres', en: 'Via Lattea in numbers' },
    lead: { fr: 'Longueur, dénivelé, pente, soleil, neige : chaque piste de Via Lattea, calculée à partir du relief TINITALY de l’INGV (10 m) et de la carte OpenStreetMap. Touchez une piste sur la carte pour ouvrir sa fiche.',
      en: 'Length, drop, slope, sun, snow: every run of Via Lattea, computed from INGV’s TINITALY terrain (10 m) and the OpenStreetMap map. Tap a run on the map to open its card.' },
    unitsNote: { fr: 'Sestriere, Sauze d’Oulx, Sansicario – Cesana et Claviere', en: 'Sestriere, Sauze d’Oulx, Sansicario – Cesana and Claviere' },
    weather: { fr: 'Neige & météo à Via Lattea', en: 'Snow & weather at Via Lattea' },
    calib: { fr: 'calée sur Les Sybelles (même méthode)', en: 'calibrated on Les Sybelles (same method)' },
  },
};

const st = (src, id, name, elev, lat, lon, kind, at, of, short) => ({ src, id, name, short: short || name, elev, lat, lon, kind, at, of });
// nivo: arpap Sestriere Banchetta (2473 m, 5.6 km from the box centre); auto: arpap Sestriere (2016 m, 0.9 km from the village)
const NIVO = st('arpap', 'S3237', 'Sestriere Banchetta', 2473, 44.9544, 6.9111, 'nivo', { fr: 'à Sestriere Banchetta', en: 'at Sestriere Banchetta' }, { fr: 'de Sestriere Banchetta', en: 'of Sestriere Banchetta' });
const AUTO = st('arpap', '262', 'Sestriere', 2016, 44.9511, 6.8747, 'auto', { fr: 'à Sestriere', en: 'at Sestriere' }, { fr: 'de Sestriere', en: 'of Sestriere' });

export const RESORTS = {
  'via-lattea': {
    id: 'via-lattea', name: 'Via Lattea', app: 'Via Lattea Météo',
    at: { fr: 'à Via Lattea', en: 'at Via Lattea' }, of: { fr: 'de Via Lattea', en: 'of Via Lattea' },
    region: { fr: 'Piémont, Italie', en: 'Piedmont, Italy' },
    nivo: NIVO, auto: AUTO, stations: [NIVO, AUTO],
    lat: 44.9585, lon: 6.8787, elev: 2045,
    base: { z: 2045, name: 'Sestriere' },
    top: { z: 2800, at: [44.9541, 6.9216], name: 'Monte Motta' },
    low: { z: 2045, name: 'Sestriere' },
    levels: [
      { z: 2045, fr: 'Sestriere', en: 'Sestriere' },
      { z: 2291, fr: 'Colle Bercia', en: 'Colle Bercia' },
      { z: 2574, fr: 'Rocher de l\'Aigle', en: 'Rocher de l\'Aigle' },
      { z: 2800, fr: 'Monte Motta', en: 'Monte Motta' },
    ],
    map: { center: [6.843, 44.968], zoom: 11.4 },
    resortPage: { fr: 'https://www.vialattea.it/', en: 'https://www.vialattea.it/' },
    // EAWS avalanche bulletin (Arpa Piemonte / AINEVA), micro-region IT-21-TO-03 "Alte Valli Susa e Chisone" at the village
    ava: { fr: 'zone Alte Valli Susa e Chisone', en: 'Alte Valli Susa e Chisone zone', region: 'IT-21-TO-03', provider: 'eaws', service: 'Arpa Piemonte / AINEVA', url: 'https://bollettini.aineva.it/' },
    avaMassif: null,
    dataDir: '',
  },
};

export const COMMON = {
  nivo: NIVO, auto: AUTO,
  stations: [NIVO, AUTO],
  // snow-depth stations for the snowpack calibration
  snowStations: [
    { src: 'arpap', id: 'S3237', name: 'Sestriere Banchetta', elev: 2473, lat: 44.9544, lon: 6.9111 },
    { src: 'arpap', id: '008', name: 'Lago Pilone', elev: 2280, lat: 45.0022, lon: 6.8761 },
    { src: 'arpap', id: 'S2619', name: 'San Sicario', elev: 2087, lat: 44.9675, lon: 6.8361 },
    { src: 'arpap', id: '257', name: 'Colle Bercia', elev: 2200, lat: 44.9211, lon: 6.7831 },
    { src: 'arpap', id: '262', name: 'Sestriere', elev: 2016, lat: 44.9511, lon: 6.8747 },
  ],
  bounds: [[6.615, 44.82], [7.07, 45.115]],
  places: [
    { name: 'Sestriere', lat: 44.9585, lon: 6.8787, z: 2045, kind: 'village' },
    { name: 'Sauze d\'Oulx', lat: 45.027, lon: 6.8583, z: 1510, kind: 'village' },
    { name: 'San Sicario Alto', lat: 44.9677, lon: 6.8146, z: 1695, kind: 'village' },
    { name: 'Claviere', lat: 44.9388, lon: 6.7503, z: 1762, kind: 'village' },
    { name: 'Colle Bercia', lat: 44.921, lon: 6.7798, z: 2291, kind: 'hamlet' },
    { name: 'Rocher de l\'Aigle', lat: 44.9067, lon: 6.75, z: 2574, kind: 'hamlet' },
    { name: 'Monte Motta', lat: 44.9541, lon: 6.9216, z: 2800, kind: 'peak' },
  ],
};

export const MF = null;
export const cams = () => [];
