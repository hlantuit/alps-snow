// Leukerbad – Torrent (Valais, Switzerland): written by .work/ch/swiss20.mjs (2026-12-15) from a hand-written spec
// (rough box, sectors, village, operator) and open lookups: box and lift tops from OpenStreetMap, elevations swissALTI3D,
// stations MeteoSwiss SwissMetNet (nearest with snow depth) and SLF IMIS (flat-field snow), SLF warning sector at the village.
export const DOMAIN = { id: 'leukerbad', name: 'Leukerbad – Torrent', country: 'CH', region: { fr: 'Valais, Suisse', en: 'Valais, Switzerland' },
  at: { fr: 'à Leukerbad – Torrent', en: 'at Leukerbad – Torrent' }, of: { fr: 'de Leukerbad – Torrent', en: 'of Leukerbad – Torrent' }, mapLabel: 'Relief de Leukerbad – Torrent',
  credits: { fr: 'Stations <a href="https://www.meteosuisse.admin.ch/" target="_blank" rel="noopener">MétéoSuisse</a> et <a href="https://www.slf.ch/" target="_blank" rel="noopener">SLF</a>, données ouvertes',
    en: '<a href="https://www.meteoswiss.admin.ch/" target="_blank" rel="noopener">MeteoSwiss</a> and <a href="https://www.slf.ch/" target="_blank" rel="noopener">SLF</a> stations, open data' },
  // box of the OpenStreetMap runs and lifts (0.5-99.5 % of their vertices, +800 m)
  bbox: { s: 46.349, w: 7.608, n: 46.406, e: 7.671 },
  snowAoi: [7.608, 46.349, 7.671, 46.406],
  // no resort report: Switzerland has no open resort snow-report feed
  runs: {
    KEEP: {},
    OTHER_AREAS: /gemmi|crans|aminona|l[öo]tschental/i,
    EXCLUDE_NAMES: /(?!)/, // keep unnamed OSM runs: shown as links
    SECTOR_OF: {},
    RESORTS: [
      { id: 'torrent', name: 'Torrent – Rinderhütte', ref: [7.66, 46.385], village: [7.627, 46.379] },
    ],
    OFFICIAL: null, // no Lumiplan map in Switzerland: OpenStreetMap alone
    MELT_POINT: [7.64, 46.378],
  },
  runsApp: {
    unit: 'sector', center: [7.64, 46.378], zoom: 12.9,
    official: { url: 'https://www.leukerbad.ch/', host: 'leukerbad.ch', of: { fr: 'de Leukerbad – Torrent', en: 'Leukerbad – Torrent' } },
    short: {torrent:'Torrent'},
    kicker: { fr: 'Leukerbad – Torrent en chiffres', en: 'Leukerbad – Torrent in numbers' },
    lead: { fr: 'Longueur, dénivelé, pente, soleil, neige : chaque piste de Leukerbad – Torrent, calculée à partir du relief swissALTI3D de swisstopo et de la carte OpenStreetMap. Touchez une piste sur la carte pour ouvrir sa fiche.',
      en: 'Length, drop, slope, sun, snow: every run of Leukerbad – Torrent, computed from swisstopo’s swissALTI3D terrain and the OpenStreetMap map. Tap a run on the map to open its card.' },
    unitsNote: { fr: 'Torrent – Rinderhütte', en: 'Torrent – Rinderhütte' },
    weather: { fr: 'Neige & météo à Leukerbad – Torrent', en: 'Snow & weather at Leukerbad – Torrent' },
    calib: { fr: 'calée sur Les Sybelles (même méthode)', en: 'calibrated on Les Sybelles (same method)' },
  },
};

const st = (src, id, name, elev, lat, lon, kind, at, of, short) => ({ src, id, name, short: short || name, elev, lat, lon, kind, at, of });
// nivo: SLF IMIS Trubelboden (2459 m, flat snow field, 4.2 km from the box centre); auto: MeteoSwiss Adelboden (1321 m, 13.5 km from the village)
const NIVO = st('slf', 'TRU2', 'Trubelboden', 2459, 46.371, 7.5856, 'nivo', { fr: 'à Trubelboden', en: 'at Trubelboden' }, { fr: 'de Trubelboden', en: 'of Trubelboden' });
const AUTO = st('meteoswiss', 'ABO', 'Adelboden', 1321, 46.491703, 7.560703, 'auto', { fr: 'à Adelboden', en: 'at Adelboden' }, { fr: 'd’Adelboden', en: 'of Adelboden' });

export const RESORTS = {
  'leukerbad': {
    id: 'leukerbad', name: 'Leukerbad – Torrent', app: 'Leukerbad – Torrent Météo',
    at: { fr: 'à Leukerbad – Torrent', en: 'at Leukerbad – Torrent' }, of: { fr: 'de Leukerbad – Torrent', en: 'of Leukerbad – Torrent' },
    region: { fr: 'Valais, Suisse', en: 'Valais, Switzerland' },
    nivo: NIVO, auto: AUTO, stations: [NIVO, AUTO],
    lat: 46.379, lon: 7.627, elev: 1377,
    base: { z: 1377, name: 'Leukerbad' },
    top: { z: 2596, at: [46.3744, 7.6626], name: 'Schwalbennest' },
    low: { z: 1377, name: 'Leukerbad' },
    levels: [
      { z: 1377, fr: 'Leukerbad', en: 'Leukerbad' },
      { z: 1933, fr: 'Torrentalp', en: 'Torrentalp' },
      { z: 2310, fr: 'Rinderhütte', en: 'Rinderhütte' },
      { z: 2596, fr: 'Schwalbennest', en: 'Schwalbennest' },
    ],
    map: { center: [7.64, 46.378], zoom: 12.8 },
    resortPage: { fr: 'https://www.leukerbad.ch/', en: 'https://www.leukerbad.ch/' },
    // SLF avalanche bulletin, warning sector 4211 "Leukerbad - Lötschental" (findByLocWGS84 at the village)
    ava: { fr: 'secteur Leukerbad - Lötschental', en: 'Leukerbad - Lötschental sector', region: 'CH-4211', provider: 'slf', url: 'https://www.slf.ch/fr/bulletin-davalanches-et-situation-nivologique/' },
    avaMassif: null,
    dataDir: '',
  },
};

export const COMMON = {
  nivo: NIVO, auto: AUTO,
  stations: [NIVO, AUTO],
  // snow-depth stations for the snowpack calibration (flat snow sites)
  snowStations: [
    { src: 'meteoswiss', id: 'ABO', name: 'Adelboden', elev: 1321, lat: 46.491703, lon: 7.560703 },
    { src: 'slf', id: 'TRU2', name: 'Trubelboden', elev: 2459, lat: 46.371, lon: 7.5856 },
    { src: 'slf', id: 'ADE2', name: 'Engstligenalp', elev: 2304, lat: 46.4344, lon: 7.5826 },
    { src: 'slf', id: 'FIS2', name: 'Fisi', elev: 2155, lat: 46.4715, lon: 7.6739 },
    { src: 'slf', id: 'GAN2', name: 'Gandegg', elev: 2710, lat: 46.4293, lon: 7.7606 },
  ],
  bounds: [[7.488, 46.269], [7.791, 46.486]],
  places: [
    { name: 'Leukerbad', lat: 46.379, lon: 7.627, z: 1377, kind: 'village' },
    { name: 'Torrentalp', lat: 46.3617, lon: 7.6351, z: 1933, kind: 'hamlet' },
    { name: 'Rinderhütte', lat: 46.3687, lon: 7.6484, z: 2310, kind: 'hamlet' },
    { name: 'Schwalbennest', lat: 46.3744, lon: 7.6626, z: 2596, kind: 'peak' },
  ],
};

export const MF = null;
export const cams = () => [];
