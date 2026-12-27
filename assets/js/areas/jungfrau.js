// Jungfrau Ski Region (Bern, Switzerland): written by .work/ch/swiss20.mjs (2026-12-08) from a hand-written spec
// (rough box, sectors, village, operator) and open lookups: box and lift tops from OpenStreetMap, elevations swissALTI3D,
// stations MeteoSwiss SwissMetNet (nearest with snow depth) and SLF IMIS (flat-field snow), SLF warning sector at the village.
export const DOMAIN = { id: 'jungfrau', name: 'Jungfrau Ski Region', country: 'CH', region: { fr: 'Berne, Suisse', en: 'Bern, Switzerland' },
  at: { fr: 'dans la Jungfrau Ski Region', en: 'at Jungfrau Ski Region' }, of: { fr: 'de la Jungfrau Ski Region', en: 'of Jungfrau Ski Region' }, mapLabel: 'Relief de la Jungfrau Ski Region',
  credits: { fr: 'Stations <a href="https://www.meteosuisse.admin.ch/" target="_blank" rel="noopener">MétéoSuisse</a> et <a href="https://www.slf.ch/" target="_blank" rel="noopener">SLF</a>, données ouvertes',
    en: '<a href="https://www.meteoswiss.admin.ch/" target="_blank" rel="noopener">MeteoSwiss</a> and <a href="https://www.slf.ch/" target="_blank" rel="noopener">SLF</a> stations, open data' },
  // box of the OpenStreetMap runs and lifts (0.5-99.5 % of their vertices, +800 m)
  bbox: { s: 46.54, w: 7.833, n: 46.682, e: 8.091 },
  snowAoi: [7.833, 46.54, 8.091, 46.682],
  // no resort report: Switzerland has no open resort snow-report feed
  runs: {
    CHAIN: ["22|blue"],
    KEEP: {},
    OTHER_AREAS: /(?!)/, // no neighbouring area inside the box
    EXCLUDE_NAMES: /(?!)/, // keep unnamed OSM runs (many Swiss runs have no name in OSM): shown as links
    SECTOR_OF: {},
    RESORTS: [
      { id: 'kleine-scheidegg', name: 'Kleine Scheidegg – Männlichen', ref: [7.96, 46.595], village: [7.922, 46.608] },
      { id: 'first', name: 'Grindelwald – First', ref: [8.06, 46.655], village: [8.034, 46.624] },
      { id: 'muerren', name: 'Mürren – Schilthorn', ref: [7.865, 46.56], village: [7.892, 46.559] },
    ],
    OFFICIAL: null, // no Lumiplan map in Switzerland: OpenStreetMap alone
    MELT_POINT: [7.962, 46.611],
  },
  runsApp: {
    unit: 'sector', center: [7.962, 46.611], zoom: 11.2,
    official: { open: 'https://www.jungfrau.ch/de-ch/live/betriebsdaten/', url: 'https://www.jungfrau.ch/', host: 'jungfrau.ch', of: { fr: 'de la Jungfrau Ski Region', en: 'Jungfrau Ski Region' } },
    short: {'kleine-scheidegg':'Kleine Scheidegg',first:'Grindelwald',muerren:'Mürren'},
    kicker: { fr: 'Jungfrau Ski Region en chiffres', en: 'Jungfrau Ski Region in numbers' },
    lead: { fr: 'Longueur, dénivelé, pente, soleil, neige : chaque piste de la Jungfrau Ski Region, calculée à partir du relief swissALTI3D de swisstopo et de la carte OpenStreetMap. Touchez une piste sur la carte pour ouvrir sa fiche.',
      en: 'Length, drop, slope, sun, snow: every run of Jungfrau Ski Region, computed from swisstopo’s swissALTI3D terrain and the OpenStreetMap map. Tap a run on the map to open its card.' },
    unitsNote: { fr: 'Kleine Scheidegg – Männlichen, Grindelwald – First et Mürren – Schilthorn', en: 'Kleine Scheidegg – Männlichen, Grindelwald – First and Mürren – Schilthorn' },
    weather: { fr: 'Neige & météo dans la Jungfrau Ski Region', en: 'Snow & weather at Jungfrau Ski Region' },
    calib: { fr: 'calée sur Les Sybelles (même méthode)', en: 'calibrated on Les Sybelles (same method)' },
  },
};

const st = (src, id, name, elev, lat, lon, kind, at, of, short) => ({ src, id, name, short: short || name, elev, lat, lon, kind, at, of });
// nivo: SLF IMIS Itramen (2162 m, flat snow field, 1.6 km from the box centre); auto: MeteoSwiss Interlaken (578 m, 13.6 km from the village)
const NIVO = st('slf', 'MAE2', 'Itramen', 2162, 46.6186, 7.9435, 'nivo', { fr: 'à Itramen', en: 'at Itramen' }, { fr: 'd’Itramen', en: 'of Itramen' });
const AUTO = st('meteoswiss', 'INT', 'Interlaken', 578, 46.672033, 7.87045, 'auto', { fr: 'à Interlaken', en: 'at Interlaken' }, { fr: 'd’Interlaken', en: 'of Interlaken' });

export const RESORTS = {
  'jungfrau': {
    id: 'jungfrau', name: 'Jungfrau Ski Region', app: 'Jungfrau Ski Region Météo',
    at: { fr: 'dans la Jungfrau Ski Region', en: 'at Jungfrau Ski Region' }, of: { fr: 'de la Jungfrau Ski Region', en: 'of Jungfrau Ski Region' },
    region: { fr: 'Berne, Suisse', en: 'Bern, Switzerland' },
    nivo: NIVO, auto: AUTO, stations: [NIVO, AUTO],
    lat: 46.624, lon: 8.034, elev: 1034,
    base: { z: 1034, name: 'Grindelwald' },
    top: { z: 2955, at: [46.5573, 7.8354], name: 'Schilthorn' },
    low: { z: 1034, name: 'Grindelwald' },
    levels: [
      { z: 1034, fr: 'Grindelwald', en: 'Grindelwald' },
      { z: 1562, fr: 'Bort', en: 'Bort' },
      { z: 2395, fr: 'Lauberhorn', en: 'Lauberhorn' },
      { z: 2955, fr: 'Schilthorn', en: 'Schilthorn' },
    ],
    map: { center: [7.962, 46.611], zoom: 11.1 },
    resortPage: { fr: 'https://www.jungfrau.ch/', en: 'https://www.jungfrau.ch/' },
    // SLF avalanche bulletin, warning sector 1242 "Grindelwald" (findByLocWGS84 at the village)
    ava: { fr: 'secteur Grindelwald', en: 'Grindelwald sector', region: 'CH-1242', provider: 'slf', url: 'https://www.slf.ch/fr/bulletin-davalanches-et-situation-nivologique/' },
    avaMassif: null,
    dataDir: '',
  },
};

export const COMMON = {
  nivo: NIVO, auto: AUTO,
  stations: [NIVO, AUTO],
  // snow-depth stations for the snowpack calibration (flat snow sites)
  snowStations: [
    { src: 'meteoswiss', id: 'INT', name: 'Interlaken', elev: 578, lat: 46.672033, lon: 7.87045 },
    { src: 'slf', id: 'MAE2', name: 'Itramen', elev: 2162, lat: 46.6186, lon: 7.9435 },
    { src: 'slf', id: 'LHO2', name: 'Russisprung', elev: 2150, lat: 46.5828, lon: 7.9437 },
    { src: 'slf', id: 'FIR2', name: 'Schmidigen-Bidmeren', elev: 2111, lat: 46.6688, lon: 8.0644 },
    { src: 'slf', id: 'SCH2', name: 'Türliboden', elev: 2332, lat: 46.5769, lon: 7.8347 },
  ],
  bounds: [[7.713, 46.46], [8.211, 46.762]],
  places: [
    { name: 'Grindelwald', lat: 46.624, lon: 8.034, z: 1034, kind: 'village' },
    { name: 'Kleine Scheidegg', lat: 46.608, lon: 7.922, z: 1286, kind: 'village' },
    { name: 'Mürren', lat: 46.559, lon: 7.892, z: 1634, kind: 'village' },
    { name: 'Bort', lat: 46.6468, lon: 8.0518, z: 1562, kind: 'hamlet' },
    { name: 'Lauberhorn', lat: 46.5908, lon: 7.9487, z: 2395, kind: 'hamlet' },
    { name: 'Schilthorn', lat: 46.5573, lon: 7.8354, z: 2955, kind: 'peak' },
  ],
};

export const MF = null;
export const cams = () => [];
