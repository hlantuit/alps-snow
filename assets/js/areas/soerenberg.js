// Sörenberg (Lucerne, Switzerland): written by .work/ch/swiss20.mjs (2026-12-10) from a hand-written spec
// (rough box, sectors, village, operator) and open lookups: box and lift tops from OpenStreetMap, elevations swissALTI3D,
// stations MeteoSwiss SwissMetNet (nearest with snow depth) and SLF IMIS (flat-field snow), SLF warning sector at the village.
export const DOMAIN = { id: 'soerenberg', name: 'Sörenberg', country: 'CH', region: { fr: 'Lucerne, Suisse', en: 'Lucerne, Switzerland' },
  at: { fr: 'à Sörenberg', en: 'at Sörenberg' }, of: { fr: 'de Sörenberg', en: 'of Sörenberg' }, mapLabel: 'Relief de Sörenberg',
  credits: { fr: 'Stations <a href="https://www.meteosuisse.admin.ch/" target="_blank" rel="noopener">MétéoSuisse</a> et <a href="https://www.slf.ch/" target="_blank" rel="noopener">SLF</a>, données ouvertes',
    en: '<a href="https://www.meteoswiss.admin.ch/" target="_blank" rel="noopener">MeteoSwiss</a> and <a href="https://www.slf.ch/" target="_blank" rel="noopener">SLF</a> stations, open data' },
  // box of the OpenStreetMap runs and lifts (0.5-99.5 % of their vertices, +800 m)
  bbox: { s: 46.78, w: 7.999, n: 46.838, e: 8.08 },
  snowAoi: [7.999, 46.78, 8.08, 46.838],
  // no resort report: Switzerland has no open resort snow-report feed
  runs: {
    KEEP: {},
    OTHER_AREAS: /^$/,
    EXCLUDE_NAMES: /(?!)/, // keep unnamed OSM runs: shown as links
    SECTOR_OF: {},
    RESORTS: [
      { id: 'soerenberg', name: 'Sörenberg – Brienzer Rothorn', ref: [8.03, 46.81], village: [8.036, 46.822] },
    ],
    OFFICIAL: null, // no Lumiplan map in Switzerland: OpenStreetMap alone
    MELT_POINT: [8.04, 46.809],
  },
  runsApp: {
    unit: 'sector', center: [8.04, 46.809], zoom: 12.9,
    official: { open: 'https://www.soerenberg.ch/en/information-service/mountain-cableways/ski-area-map', url: 'https://www.soerenberg.ch/', host: 'soerenberg.ch', of: { fr: 'de Sörenberg', en: 'Sörenberg' } },
    short: {soerenberg:'Sörenberg'},
    kicker: { fr: 'Sörenberg en chiffres', en: 'Sörenberg in numbers' },
    lead: { fr: 'Longueur, dénivelé, pente, soleil, neige : chaque piste de Sörenberg, calculée à partir du relief swissALTI3D de swisstopo et de la carte OpenStreetMap. Touchez une piste sur la carte pour ouvrir sa fiche.',
      en: 'Length, drop, slope, sun, snow: every run of Sörenberg, computed from swisstopo’s swissALTI3D terrain and the OpenStreetMap map. Tap a run on the map to open its card.' },
    unitsNote: { fr: 'Sörenberg – Brienzer Rothorn', en: 'Sörenberg – Brienzer Rothorn' },
    weather: { fr: 'Neige & météo à Sörenberg', en: 'Snow & weather at Sörenberg' },
    calib: { fr: 'calée sur Les Sybelles (même méthode)', en: 'calibrated on Les Sybelles (same method)' },
  },
};

const st = (src, id, name, elev, lat, lon, kind, at, of, short) => ({ src, id, name, short: short || name, elev, lat, lon, kind, at, of });
// nivo: SLF IMIS Rotschalp (1875 m, flat snow field, 5.2 km from the box centre); auto: MeteoSwiss Schüpfheim (744 m, 14 km from the village)
const NIVO = st('slf', 'ROA2', 'Rotschalp', 1875, 46.7743, 7.9939, 'nivo', { fr: 'à Rotschalp', en: 'at Rotschalp' }, { fr: 'de Rotschalp', en: 'of Rotschalp' });
const AUTO = st('meteoswiss', 'SPF', 'Schüpfheim', 744, 46.947042, 8.012442, 'auto', { fr: 'à Schüpfheim', en: 'at Schüpfheim' }, { fr: 'de Schüpfheim', en: 'of Schüpfheim' });

export const RESORTS = {
  'soerenberg': {
    id: 'soerenberg', name: 'Sörenberg', app: 'Sörenberg Météo',
    at: { fr: 'à Sörenberg', en: 'at Sörenberg' }, of: { fr: 'de Sörenberg', en: 'of Sörenberg' },
    region: { fr: 'Lucerne, Suisse', en: 'Lucerne, Switzerland' },
    nivo: NIVO, auto: AUTO, stations: [NIVO, AUTO],
    lat: 46.822, lon: 8.036, elev: 1164,
    base: { z: 1164, name: 'Sörenberg' },
    top: { z: 2257, at: [46.7878, 8.0490], name: 'Brienzer Rothorn' },
    low: { z: 1164, name: 'Sörenberg' },
    levels: [
      { z: 1164, fr: 'Sörenberg', en: 'Sörenberg' },
      { z: 1593, fr: 'Skilift Schwarzenegg', en: 'Skilift Schwarzenegg' },
      { z: 2257, fr: 'Brienzer Rothorn', en: 'Brienzer Rothorn' },
    ],
    map: { center: [8.04, 46.809], zoom: 12.8 },
    resortPage: { fr: 'https://www.soerenberg.ch/', en: 'https://www.soerenberg.ch/' },
    // SLF avalanche bulletin, warning sector 2121 "Glaubenberg" (findByLocWGS84 at the village)
    ava: { fr: 'secteur Glaubenberg', en: 'Glaubenberg sector', region: 'CH-2121', provider: 'slf', url: 'https://www.slf.ch/fr/bulletin-davalanches-et-situation-nivologique/' },
    avaMassif: null,
    dataDir: '',
  },
};

export const COMMON = {
  nivo: NIVO, auto: AUTO,
  stations: [NIVO, AUTO],
  // snow-depth stations for the snowpack calibration (flat snow sites)
  snowStations: [
    { src: 'meteoswiss', id: 'SPF', name: 'Schüpfheim', elev: 744, lat: 46.947042, lon: 8.012442 },
    { src: 'slf', id: 'ROA2', name: 'Rotschalp', elev: 1875, lat: 46.7743, lon: 7.9939 },
    { src: 'slf', id: 'SCB2', name: 'Schönbüel', elev: 1777, lat: 46.7794, lon: 8.1034 },
    { src: 'slf', id: 'FIR2', name: 'Schmidigen-Bidmeren', elev: 2111, lat: 46.6688, lon: 8.0644 },
  ],
  bounds: [[7.879, 46.7], [8.2, 46.918]],
  places: [
    { name: 'Sörenberg', lat: 46.822, lon: 8.036, z: 1164, kind: 'village' },
    { name: 'Skilift Schwarzenegg', lat: 46.8054, lon: 8.0187, z: 1593, kind: 'hamlet' },
    { name: 'Brienzer Rothorn', lat: 46.7878, lon: 8.049, z: 2257, kind: 'peak' },
  ],
};

export const MF = null;
export const cams = () => [];
