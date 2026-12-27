// Klausberg (South Tyrol, Italy): written by .work/it/italy20.mjs (2026-12-09) from a hand-written spec
// (rough box, sectors, villages, operator, neighbours) and open lookups: box and lift tops from OpenStreetMap, village
// positions from OSM place nodes, elevations South Tyrol DTM 2.5 m / TINITALY 10 m, regional weather stations (recent
// temperature and snow depth checked), EAWS micro-region of the avalanche bulletin at the village.
export const DOMAIN = { id: 'klausberg', name: 'Klausberg', country: 'IT', region: { fr: 'Haut-Adige, Italie', en: 'South Tyrol, Italy' },
  at: { fr: 'à Klausberg', en: 'at Klausberg' }, of: { fr: 'de Klausberg', en: 'of Klausberg' }, mapLabel: 'Relief de Klausberg',
  credits: { fr: 'Stations <a href="https://meteo.provincia.bz.it/" target="_blank" rel="noopener">Province de Bolzano</a>, données ouvertes',
    en: '<a href="https://meteo.provincia.bz.it/" target="_blank" rel="noopener">Province of Bolzano</a> stations, open data' },
  // box of the OpenStreetMap runs and lifts (0.5-99.5 % of their vertices, +800 m)
  bbox: { s: 46.943, w: 11.92, n: 47.004, e: 12.015 },
  snowAoi: [11.92, 46.943, 12.015, 47.004],
  // no resort report: no open resort snow-report feed here
  runs: {
    KEEP: {},
    // neighbouring ski areas whose OSM outline lies inside the box
    OTHER_AREAS: /speikboden|kronplatz/i,
    EXCLUDE_NAMES: /(?!)/, // keep unnamed OSM runs: shown as links
    SECTOR_OF: {},
    RESORTS: [
      { id: 'klausberg', name: 'Klausberg', ref: [11.97, 46.98], village: [11.9812, 46.996] },
    ],
    OFFICIAL: null, // no Lumiplan map: OpenStreetMap alone
    MELT_POINT: [11.968, 46.974],
  },
  runsApp: {
    unit: 'sector', center: [11.968, 46.974], zoom: 12.7,
    official: { open: 'https://www.skiworldahrntal.it/de/winter/information/allgemein/geoeffnete-pisten-lifte/', url: 'https://www.klausberg.it/', host: 'klausberg.it', of: { fr: 'de Klausberg', en: 'Klausberg' } },
    short: {klausberg:'Klausberg'},
    kicker: { fr: 'Klausberg en chiffres', en: 'Klausberg in numbers' },
    lead: { fr: 'Longueur, dénivelé, pente, soleil, neige : chaque piste de Klausberg, calculée à partir du relief laser de la Province de Bolzano (2,5 m) et de la carte OpenStreetMap. Touchez une piste sur la carte pour ouvrir sa fiche.',
      en: 'Length, drop, slope, sun, snow: every run of Klausberg, computed from the Province of Bolzano’s laser terrain (2.5 m) and the OpenStreetMap map. Tap a run on the map to open its card.' },
    unitsNote: { fr: 'Klausberg', en: 'Klausberg' },
    weather: { fr: 'Neige & météo à Klausberg', en: 'Snow & weather at Klausberg' },
    calib: { fr: 'calée sur Les Sybelles (même méthode)', en: 'calibrated on Les Sybelles (same method)' },
  },
};

const st = (src, id, name, elev, lat, lon, kind, at, of, short) => ({ src, id, name, short: short || name, elev, lat, lon, kind, at, of });
// nivo: bz Rio Bianco Malga Fadner / Weissenbach Fadner Alm (2155 m, 9.7 km from the box centre); auto: bz Campo Tures Molini / Sand i.T. Mühlen (851 m, 10.9 km from the village)
const NIVO = st('bz', '53200SF', 'Rio Bianco Malga Fadner / Weissenbach Fadner Alm', 2155, 46.9256, 11.8614, 'nivo', { fr: 'à Rio Bianco Malga Fadner / Weissenbach Fadner Alm', en: 'at Rio Bianco Malga Fadner / Weissenbach Fadner Alm' }, { fr: 'de Rio Bianco Malga Fadner / Weissenbach Fadner Alm', en: 'of Rio Bianco Malga Fadner / Weissenbach Fadner Alm' });
const AUTO = st('bz', '56900MS', 'Campo Tures Molini / Sand i.T. Mühlen', 851, 46.9003, 11.9474, 'auto', { fr: 'à Campo Tures Molini / Sand i.T. Mühlen', en: 'at Campo Tures Molini / Sand i.T. Mühlen' }, { fr: 'de Campo Tures Molini / Sand i.T. Mühlen', en: 'of Campo Tures Molini / Sand i.T. Mühlen' });

export const RESORTS = {
  'klausberg': {
    id: 'klausberg', name: 'Klausberg', app: 'Klausberg Météo',
    at: { fr: 'à Klausberg', en: 'at Klausberg' }, of: { fr: 'de Klausberg', en: 'of Klausberg' },
    region: { fr: 'Haut-Adige, Italie', en: 'South Tyrol, Italy' },
    nivo: NIVO, auto: AUTO, stations: [NIVO, AUTO],
    lat: 46.996, lon: 11.9812, elev: 1055,
    base: { z: 1055, name: 'Steinhaus' },
    top: { z: 2473, at: [46.9637, 12.0064], name: 'Klaussee' },
    low: { z: 1055, name: 'Steinhaus' },
    levels: [
      { z: 1055, fr: 'Steinhaus', en: 'Steinhaus' },
      { z: 1670, fr: 'Almboden', en: 'Almboden' },
      { z: 2019, fr: 'Sonnen', en: 'Sonnen' },
      { z: 2473, fr: 'Klaussee', en: 'Klaussee' },
    ],
    map: { center: [11.968, 46.974], zoom: 12.6 },
    resortPage: { fr: 'https://www.klausberg.it/', en: 'https://www.klausberg.it/' },
    // EAWS avalanche bulletin (Lawinenwarndienst Südtirol), micro-region IT-32-BZ-11 "Gruppo della Cima Dura" at the village
    ava: { fr: 'zone Gruppo della Cima Dura', en: 'Gruppo della Cima Dura zone', region: 'IT-32-BZ-11', provider: 'eaws', service: 'Lawinenwarndienst Südtirol', url: 'https://avalanche.report/' },
    avaMassif: null,
    dataDir: '',
  },
};

export const COMMON = {
  nivo: NIVO, auto: AUTO,
  stations: [NIVO, AUTO],
  // snow-depth stations for the snowpack calibration
  snowStations: [
    { src: 'bz', id: '53200SF', name: 'Rio Bianco Malga Fadner / Weissenbach Fadner Alm', elev: 2155, lat: 46.9256, lon: 11.8614 },
    { src: 'bz', id: '50360SF', name: 'Predoi Malga Merbe / Prettau Merbalm', elev: 2006, lat: 47.0362, lon: 12.1221 },
    { src: 'bz', id: '66100SF', name: 'Fundres Malga Stutzen / Pfunders Stutzenalm', elev: 2050, lat: 46.9254, lon: 11.6882 },
    { src: 'bz', id: '54100SF', name: 'Rein i.T. Tristenboden', elev: 2450, lat: 46.9209, lon: 12.1069 },
    { src: 'bz', id: '45200SF', name: 'Casies Malga Pfinn / Gsies Pfinnalm', elev: 2152, lat: 46.8417, lon: 12.2096 },
  ],
  bounds: [[11.8, 46.863], [12.135, 47.084]],
  places: [
    { name: 'Steinhaus', lat: 46.996, lon: 11.9812, z: 1055, kind: 'village' },
    { name: 'Almboden', lat: 46.977, lon: 11.985, z: 1670, kind: 'hamlet' },
    { name: 'Sonnen', lat: 46.9792, lon: 11.9941, z: 2019, kind: 'hamlet' },
    { name: 'Klaussee', lat: 46.9637, lon: 12.0064, z: 2473, kind: 'peak' },
  ],
};

export const MF = null;
export const cams = () => [];
