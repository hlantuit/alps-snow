// Schöneben – Haideralm (South Tyrol, Italy): written by .work/it/italy20.mjs (2026-12-15) from a hand-written spec
// (rough box, sectors, villages, operator, neighbours) and open lookups: box and lift tops from OpenStreetMap, village
// positions from OSM place nodes, elevations South Tyrol DTM 2.5 m / TINITALY 10 m, regional weather stations (recent
// temperature and snow depth checked), EAWS micro-region of the avalanche bulletin at the village.
export const DOMAIN = { id: 'schoeneben', name: 'Schöneben – Haideralm', country: 'IT', region: { fr: 'Haut-Adige, Italie', en: 'South Tyrol, Italy' },
  at: { fr: 'à Schöneben – Haideralm', en: 'at Schöneben – Haideralm' }, of: { fr: 'de Schöneben – Haideralm', en: 'of Schöneben – Haideralm' }, mapLabel: 'Relief de Schöneben – Haideralm',
  credits: { fr: 'Stations <a href="https://meteo.provincia.bz.it/" target="_blank" rel="noopener">Province de Bolzano</a> et <a href="https://www.slf.ch/" target="_blank" rel="noopener">SLF</a>, données ouvertes · <a href="https://data.tirol.gv.at/" target="_blank" rel="noopener">Datenquelle: Land Tirol - data.tirol.gv.at</a> (CC BY 4.0)',
    en: '<a href="https://meteo.provincia.bz.it/" target="_blank" rel="noopener">Province of Bolzano</a> and <a href="https://www.slf.ch/" target="_blank" rel="noopener">SLF</a> stations, open data · <a href="https://data.tirol.gv.at/" target="_blank" rel="noopener">Datenquelle: Land Tirol - data.tirol.gv.at</a> (CC BY 4.0)' },
  // box of the OpenStreetMap runs and lifts (0.5-99.5 % of their vertices, +800 m)
  bbox: { s: 46.752, w: 10.468, n: 46.841, e: 10.54 },
  snowAoi: [10.468, 46.752, 10.54, 46.841],
  // no resort report: no open resort snow-report feed here
  runs: {
    KEEP: {},
    // neighbouring ski areas whose OSM outline lies inside the box
    OTHER_AREAS: /nauders|bergkastel|watles|maseben|samnaun|scuol/i,
    EXCLUDE_NAMES: /(?!)/, // keep unnamed OSM runs: shown as links
    SECTOR_OF: {},
    RESORTS: [
      { id: 'schoeneben', name: 'Belpiano – Schöneben', ref: [10.48, 46.8], village: [10.5183, 46.8296] },
      { id: 'haideralm', name: 'San Valentino – Haideralm', ref: [10.5, 46.765], village: [10.5319, 46.766] },
    ],
    OFFICIAL: null, // no Lumiplan map: OpenStreetMap alone
    MELT_POINT: [10.504, 46.797],
  },
  runsApp: {
    unit: 'sector', center: [10.504, 46.797], zoom: 12.2,
    official: { open: 'https://www.schoeneben.it/en/winter/slopes-lifts/', url: 'https://www.schoeneben.it/', host: 'schoeneben.it', of: { fr: 'de Schöneben – Haideralm', en: 'Schöneben – Haideralm' } },
    short: {schoeneben:'Belpiano',haideralm:'San Valentino'},
    kicker: { fr: 'Schöneben – Haideralm en chiffres', en: 'Schöneben – Haideralm in numbers' },
    lead: { fr: 'Longueur, dénivelé, pente, soleil, neige : chaque piste de Schöneben – Haideralm, calculée à partir du relief laser de la Province de Bolzano (2,5 m) et de la carte OpenStreetMap. Touchez une piste sur la carte pour ouvrir sa fiche.',
      en: 'Length, drop, slope, sun, snow: every run of Schöneben – Haideralm, computed from the Province of Bolzano’s laser terrain (2.5 m) and the OpenStreetMap map. Tap a run on the map to open its card.' },
    unitsNote: { fr: 'Belpiano – Schöneben et San Valentino – Haideralm', en: 'Belpiano – Schöneben and San Valentino – Haideralm' },
    weather: { fr: 'Neige & météo à Schöneben – Haideralm', en: 'Snow & weather at Schöneben – Haideralm' },
    calib: { fr: 'calée sur Les Sybelles (même méthode)', en: 'calibrated on Les Sybelles (same method)' },
  },
};

const st = (src, id, name, elev, lat, lon, kind, at, of, short) => ({ src, id, name, short: short || name, elev, lat, lon, kind, at, of });
// nivo: bz Curon Belpiano / Graun Schöneben (2040 m, 1.2 km from the box centre); auto: bz S. Valentino alla Muta / St. Valentin a.d. Haide (1499 m, 6 km from the village)
const NIVO = st('bz', '00390SF', 'Curon Belpiano / Graun Schöneben', 2040, 46.8064, 10.4979, 'nivo', { fr: 'à Curon Belpiano / Graun Schöneben', en: 'at Curon Belpiano / Graun Schöneben' }, { fr: 'de Curon Belpiano / Graun Schöneben', en: 'of Curon Belpiano / Graun Schöneben' });
const AUTO = st('bz', '02200MS', 'S. Valentino alla Muta / St. Valentin a.d. Haide', 1499, 46.7759, 10.5289, 'auto', { fr: 'à S. Valentino alla Muta / St. Valentin a.d. Haide', en: 'at S. Valentino alla Muta / St. Valentin a.d. Haide' }, { fr: 'de S. Valentino alla Muta / St. Valentin a.d. Haide', en: 'of S. Valentino alla Muta / St. Valentin a.d. Haide' });

export const RESORTS = {
  'schoeneben': {
    id: 'schoeneben', name: 'Schöneben – Haideralm', app: 'Schöneben – Haideralm Météo',
    at: { fr: 'à Schöneben – Haideralm', en: 'at Schöneben – Haideralm' }, of: { fr: 'de Schöneben – Haideralm', en: 'of Schöneben – Haideralm' },
    region: { fr: 'Haut-Adige, Italie', en: 'South Tyrol, Italy' },
    nivo: NIVO, auto: AUTO, stations: [NIVO, AUTO],
    lat: 46.8296, lon: 10.5183, elev: 1535,
    base: { z: 1535, name: 'Resia' },
    top: { z: 2381, at: [46.7940, 10.4899], name: 'Fraiten' },
    low: { z: 1535, name: 'Resia' },
    levels: [
      { z: 1535, fr: 'Resia', en: 'Resia' },
      { z: 1888, fr: 'Schöneben', en: 'Schöneben' },
      { z: 2381, fr: 'Fraiten', en: 'Fraiten' },
    ],
    map: { center: [10.504, 46.797], zoom: 12.1 },
    resortPage: { fr: 'https://www.schoeneben.it/', en: 'https://www.schoeneben.it/' },
    // EAWS avalanche bulletin (Lawinenwarndienst Südtirol), micro-region IT-32-BZ-02-01 "Vallelunga" at the village
    ava: { fr: 'zone Vallelunga', en: 'Vallelunga zone', region: 'IT-32-BZ-02-01', provider: 'eaws', service: 'Lawinenwarndienst Südtirol', url: 'https://avalanche.report/' },
    avaMassif: null,
    dataDir: '',
  },
};

export const COMMON = {
  nivo: NIVO, auto: AUTO,
  stations: [NIVO, AUTO],
  // snow-depth stations for the snowpack calibration
  snowStations: [
    // across the border, where the nearest measurements are (the own country's stations are in another snow climate)
    { src: 'slf', id: 'VIN2', name: 'Alpetta', elev: 2729, lat: 46.9318, lon: 10.4428 },
    { src: 'slf', id: 'SMN2', name: 'Ravaischer Salaas', elev: 2512, lat: 46.9564, lon: 10.3383 },
    { src: 'bz', id: '00390SF', name: 'Curon Belpiano / Graun Schöneben', elev: 2040, lat: 46.8064, lon: 10.4979 },
    { src: 'bz', id: '01080SF', name: 'Melago Monte Pratzen / Melag Pratznerberg', elev: 2450, lat: 46.8468, lon: 10.6247 },
    { src: 'bz', id: '02700SF', name: 'Clusio Kloangruebes / Schleis Kloangruebes', elev: 2460, lat: 46.7004, lon: 10.4324 },
    { src: 'slf', id: 'NAS2', name: 'Schlivèra', elev: 2350, lat: 46.815, lon: 10.2553 },
    { src: 'slf', id: 'OFE2', name: 'Murtaröl', elev: 2359, lat: 46.6317, lon: 10.2891 },
    { src: 'tirol', id: 'nauders_ganderbild', name: 'Nauders Ganderbild', elev: 2150, lat: 46.86322, lon: 10.54434 },
    { src: 'tirol', id: 'valdafur', name: 'Valdafur', elev: 2500, lat: 46.89163, lon: 10.5659 },
    { src: 'tirol', id: 'gamoarbach', name: 'Gamoarbach', elev: 2581, lat: 46.90194, lon: 10.55477 },
  ],
  bounds: [[10.348, 46.672], [10.66, 46.921]],
  places: [
    { name: 'Resia', lat: 46.8296, lon: 10.5183, z: 1535, kind: 'village' },
    { name: 'San Valentino alla Muta', lat: 46.766, lon: 10.5319, z: 1466, kind: 'village' },
    { name: 'Schöneben', lat: 46.8013, lon: 10.5108, z: 1888, kind: 'hamlet' },
    { name: 'Fraiten', lat: 46.794, lon: 10.4899, z: 2381, kind: 'peak' },
  ],
};

export const MF = null;
export const cams = () => [];
