// Mythenregion (Schwyz, Switzerland): written by .work/ch/swiss20.mjs (2026-12-15) from a hand-written spec
// (rough box, sectors, village, operator) and open lookups: box and lift tops from OpenStreetMap, elevations swissALTI3D,
// stations MeteoSwiss SwissMetNet (nearest with snow depth) and SLF IMIS (flat-field snow), SLF warning sector at the village.
export const DOMAIN = { id: 'mythenregion', name: 'Mythenregion', country: 'CH', region: { fr: 'Schwytz, Suisse', en: 'Schwyz, Switzerland' },
  at: { fr: 'dans la Mythenregion', en: 'at Mythenregion' }, of: { fr: 'de la Mythenregion', en: 'of Mythenregion' }, mapLabel: 'Relief de la Mythenregion',
  credits: { fr: 'Stations <a href="https://www.meteosuisse.admin.ch/" target="_blank" rel="noopener">MétéoSuisse</a> et <a href="https://www.slf.ch/" target="_blank" rel="noopener">SLF</a>, données ouvertes',
    en: '<a href="https://www.meteoswiss.admin.ch/" target="_blank" rel="noopener">MeteoSwiss</a> and <a href="https://www.slf.ch/" target="_blank" rel="noopener">SLF</a> stations, open data' },
  // box of the OpenStreetMap runs and lifts (0.5-99.5 % of their vertices, +800 m)
  bbox: { s: 46.997, w: 8.664, n: 47.059, e: 8.757 },
  snowAoi: [8.664, 46.997, 8.757, 47.059],
  // no resort report: Switzerland has no open resort snow-report feed
  runs: {
    KEEP: {},
    OTHER_AREAS: /stoos|hochstuckli|sattel|hoch-ybrig|skilift oberiberg/i,
    EXCLUDE_NAMES: /(?!)/, // keep unnamed OSM runs: shown as links
    SECTOR_OF: {},
    RESORTS: [
      { id: 'rotenflue', name: 'Rotenflue – Ibergeregg – Handgruobi', ref: [8.715, 47.018], village: [8.671, 47.013] },
      { id: 'brunni', name: 'Brunni – Haggenegg', ref: [8.695, 47.045], village: [8.713, 47.048] },
    ],
    OFFICIAL: null, // no Lumiplan map in Switzerland: OpenStreetMap alone
    MELT_POINT: [8.711, 47.028],
  },
  runsApp: {
    unit: 'sector', center: [8.711, 47.028], zoom: 12.7,
    official: { open: 'https://www.mythenregion.ch/winter/info/anlagenbericht/', url: 'https://www.mythenregion.ch/', host: 'mythenregion.ch', of: { fr: 'de la Mythenregion', en: 'Mythenregion' } },
    short: {rotenflue:'Rotenflue',brunni:'Brunni'},
    kicker: { fr: 'Mythenregion en chiffres', en: 'Mythenregion in numbers' },
    lead: { fr: 'Longueur, dénivelé, pente, soleil, neige : chaque piste de la Mythenregion, calculée à partir du relief swissALTI3D de swisstopo et de la carte OpenStreetMap. Touchez une piste sur la carte pour ouvrir sa fiche.',
      en: 'Length, drop, slope, sun, snow: every run of Mythenregion, computed from swisstopo’s swissALTI3D terrain and the OpenStreetMap map. Tap a run on the map to open its card.' },
    unitsNote: { fr: 'Rotenflue – Ibergeregg – Handgruobi et Brunni – Haggenegg', en: 'Rotenflue – Ibergeregg – Handgruobi and Brunni – Haggenegg' },
    weather: { fr: 'Neige & météo dans la Mythenregion', en: 'Snow & weather at Mythenregion' },
    calib: { fr: 'calée sur Les Sybelles (même méthode)', en: 'calibrated on Les Sybelles (same method)' },
  },
};

const st = (src, id, name, elev, lat, lon, kind, at, of, short) => ({ src, id, name, short: short || name, elev, lat, lon, kind, at, of });
// nivo: SLF IMIS Wanne (1701 m, flat snow field, 8.7 km from the box centre); auto: MeteoSwiss Einsiedeln (911 m, 14.8 km from the village)
const NIVO = st('slf', 'YBR2', 'Wanne', 1701, 47.0355, 8.8254, 'nivo', { fr: 'à Wanne', en: 'at Wanne' }, { fr: 'de Wanne', en: 'of Wanne' });
const AUTO = st('meteoswiss', 'EIN', 'Einsiedeln', 911, 47.133042, 8.756556, 'auto', { fr: 'à Einsiedeln', en: 'at Einsiedeln' }, { fr: 'd’Einsiedeln', en: 'of Einsiedeln' });

export const RESORTS = {
  'mythenregion': {
    id: 'mythenregion', name: 'Mythenregion', app: 'Mythenregion Météo',
    at: { fr: 'dans la Mythenregion', en: 'at Mythenregion' }, of: { fr: 'de la Mythenregion', en: 'of Mythenregion' },
    region: { fr: 'Schwytz, Suisse', en: 'Schwyz, Switzerland' },
    nivo: NIVO, auto: AUTO, stations: [NIVO, AUTO],
    lat: 47.013, lon: 8.671, elev: 605,
    base: { z: 605, name: 'Rickenbach' },
    top: { z: 1585, at: [47.0250, 8.7296], name: 'Brünnelistock' },
    low: { z: 605, name: 'Rickenbach' },
    levels: [
      { z: 605, fr: 'Rickenbach', en: 'Rickenbach' },
      { z: 1052, fr: 'Rätigs', en: 'Rätigs' },
      { z: 1403, fr: 'Holzegg', en: 'Holzegg' },
      { z: 1585, fr: 'Brünnelistock', en: 'Brünnelistock' },
    ],
    map: { center: [8.711, 47.028], zoom: 12.6 },
    resortPage: { fr: 'https://www.mythenregion.ch/', en: 'https://www.mythenregion.ch/' },
    // SLF avalanche bulletin, warning sector 2133 "Stoos" (findByLocWGS84 at the village)
    ava: { fr: 'secteur Stoos', en: 'Stoos sector', region: 'CH-2133', provider: 'slf', url: 'https://www.slf.ch/fr/bulletin-davalanches-et-situation-nivologique/' },
    avaMassif: null,
    dataDir: '',
  },
};

export const COMMON = {
  nivo: NIVO, auto: AUTO,
  stations: [NIVO, AUTO],
  // snow-depth stations for the snowpack calibration (flat snow sites)
  snowStations: [
    { src: 'meteoswiss', id: 'EIN', name: 'Einsiedeln', elev: 911, lat: 47.133042, lon: 8.756556 },
    { src: 'slf', id: 'YBR2', name: 'Wanne', elev: 1701, lat: 47.0355, lon: 8.8254 },
    { src: 'slf', id: 'MUO2', name: 'Rupperslaui', elev: 2083, lat: 46.9382, lon: 8.7456 },
    { src: 'slf', id: 'SCA3', name: 'Alpler Tor', elev: 2338, lat: 46.8915, lon: 8.7795 },
  ],
  bounds: [[8.544, 46.917], [8.877, 47.139]],
  places: [
    { name: 'Rickenbach', lat: 47.013, lon: 8.671, z: 605, kind: 'village' },
    { name: 'Brunni', lat: 47.048, lon: 8.713, z: 1165, kind: 'village' },
    { name: 'Rätigs', lat: 47.0184, lon: 8.6894, z: 1052, kind: 'hamlet' },
    { name: 'Holzegg', lat: 47.0289, lon: 8.6984, z: 1403, kind: 'hamlet' },
    { name: 'Brünnelistock', lat: 47.025, lon: 8.7296, z: 1585, kind: 'peak' },
  ],
};

export const MF = null;
export const cams = () => [];
