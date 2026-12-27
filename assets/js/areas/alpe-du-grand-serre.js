// L'Alpe du Grand Serre (Taillefer, Matheysine, Isère): one village, which is also its own domain
// (/alpe-du-grand-serre/, /alpe-du-grand-serre/pistes/). Lifts and places: OpenStreetMap, elevations IGN RGE ALTI
// (.work/fr/grand-serre.mjs, 12 Dec 2026); stations: Météo-France hourly data of département 38.
export const DOMAIN = { id: 'alpe-du-grand-serre', name: 'L’Alpe du Grand Serre', region: { fr: 'Matheysine, Isère', en: 'Matheysine, Isère' },
  at: { fr: 'à l’Alpe du Grand Serre', en: 'at L’Alpe du Grand Serre' }, of: { fr: 'de l’Alpe du Grand Serre', en: 'of L’Alpe du Grand Serre' }, mapLabel: 'Relief de l’Alpe du Grand Serre',
  credits: { fr: 'Stations <a href="https://meteo.data.gouv.fr/" target="_blank" rel="noopener">Météo-France</a>, données ouvertes',
    en: '<a href="https://meteo.data.gouv.fr/" target="_blank" rel="noopener">Météo-France</a> stations, open data' },
  // OpenStreetMap runs and lifts span 44.989-45.027 N, 5.827-5.863 E; the box adds La Morte to the north
  bbox: { s: 44.981, w: 5.818, n: 45.037, e: 5.874 },
  snowAoi: [5.818, 44.981, 5.874, 45.037],
  // no resort report: no Lumiplan bulletin answers for alpe-du-grand-serre, alpedugrandserre, grand-serre,
  // alpe-grand-serre (12 Dec 2026)
  runs: {
    KEEP: {},
    OTHER_AREAS: /(?!)/, // no other ski area in the box
    EXCLUDE_NAMES: /^$/,
    RESORTS: [
      { id: 'grand-serre', name: 'L’Alpe du Grand Serre', ref: [5.850, 45.008], village: [5.8610, 45.0215] }, // front de neige, Blache chairlift bottom
    ],
    OFFICIAL: null, // no Lumiplan interactive map for this area: OpenStreetMap alone
    MELT_POINT: [5.848, 45.008],
  },
  runsApp: {
    unit: 'sector', center: [5.846, 45.008], zoom: 13.3,
    official: { url: 'https://www.matheysine-tourisme.com/fr/alpedugrandserre/', host: 'matheysine-tourisme.com', of: { fr: 'de l’Alpe du Grand Serre', en: 'L’Alpe du Grand Serre' } },
    short: { 'grand-serre': 'Grand Serre' },
    kicker: { fr: 'L’Alpe du Grand Serre en chiffres', en: 'L’Alpe du Grand Serre in numbers' },
    lead: { fr: 'Longueur, dénivelé, pente, soleil, neige : chaque piste de l’Alpe du Grand Serre, du front de neige au Perollier, calculée à partir du relief LiDAR de l’IGN et de la carte OpenStreetMap. Touchez une piste sur la carte pour ouvrir sa fiche.',
      en: 'Length, drop, slope, sun, snow: every run of L’Alpe du Grand Serre, from the snow front to the Perollier, computed from the IGN LiDAR terrain and the OpenStreetMap map. Tap a run on the map to open its card.' },
    unitsNote: { fr: 'L’Alpe du Grand Serre', en: 'L’Alpe du Grand Serre' },
    weather: { fr: 'Neige & météo à l’Alpe du Grand Serre', en: 'Snow & weather at L’Alpe du Grand Serre' },
    calib: { fr: 'calée sur Les Sybelles (même méthode)', en: 'calibrated on Les Sybelles (same method)' },
  },
};

// Météo-France stations (département 38). nivo: L'Alpe du Grand Serre, manual snow observations in the ski season
// (1,382 m, at the resort). auto: Lavaldens (1,070 m, 4 km south-east in the next valley), hourly temperature and
// precipitation, no snow depth; the nearest hourly station.
const st = (id, name, elev, lat, lon, kind, at, of, short) => ({ id, name, short: short || name, elev, lat, lon, kind, at, of });
const NIVO = st('38264400', 'L’Alpe du Grand Serre', 1382, 45.020833, 5.8625, 'nivo', { fr: 'à l’Alpe du Grand Serre', en: 'at L’Alpe du Grand Serre' }, { fr: 'de l’Alpe du Grand Serre', en: 'of L’Alpe du Grand Serre' }, 'Grand Serre');
const AUTO = st('38207001', 'Lavaldens', 1070, 44.990667, 5.883333, 'auto', { fr: 'à Lavaldens', en: 'at Lavaldens' }, { fr: 'de Lavaldens', en: 'of Lavaldens' });

export const RESORTS = {
  'alpe-du-grand-serre': {
    id: 'alpe-du-grand-serre', name: 'L’Alpe du Grand Serre', app: 'Grand Serre Météo',
    at: { fr: 'à l’Alpe du Grand Serre', en: 'at L’Alpe du Grand Serre' }, of: { fr: 'de l’Alpe du Grand Serre', en: 'of L’Alpe du Grand Serre' },
    region: { fr: 'Matheysine, Isère', en: 'Matheysine, Isère' },
    nivo: NIVO, auto: AUTO, stations: [NIVO, AUTO],
    // front de neige at the bottom of the Blache chairlift (RGE ALTI 1,376 m); top: Perollier drag lift, 2,165 m
    lat: 45.0215, lon: 5.8610, elev: 1376,
    base: { z: 1376, name: 'L’Alpe du Grand Serre' },
    top: { z: 2165, at: [44.9914, 5.8451], name: 'Sommet du Perollier', short: 'Perollier' },
    low: { z: 1363, name: 'Les Bambins' },
    levels: [
      { z: 1376, fr: 'L’Alpe du Grand Serre', en: 'L’Alpe du Grand Serre' },
      { z: 1630, fr: 'Haut de la Blache', en: 'Top of La Blache' },
      { z: 1913, fr: 'Haut du Serriou', en: 'Top of Serriou' },
      { z: 2165, fr: 'Sommet du Perollier', en: 'Top of Perollier' },
    ],
    map: { center: [5.8460, 45.0080], zoom: 13.2 },
    resortPage: { fr: 'https://www.matheysine-tourisme.com/fr/alpedugrandserre/', en: 'https://www.matheysine-tourisme.com/fr/alpedugrandserre/' },
    // Météo-France avalanche bulletin (BERA): the Taillefer is in the Oisans massif
    ava: { fr: "massif de l'Oisans", en: 'Oisans massif', pick: 'Oisans', url: 'https://meteofrance.com/meteo-montagne/oisans' },
    avaMassif: 'Oisans',
    dataDir: '',
  },
};

export const COMMON = {
  nivo: NIVO, auto: AUTO,
  stations: [NIVO, AUTO],
  // Météo-France stations measuring snow depth in and around the domain (snowpack calibration)
  snowStations: [
    { id: '38264400', name: 'L’Alpe du Grand Serre', elev: 1382, lat: 45.020833, lon: 5.8625, manual: true },
    { id: '38567002', name: 'Chamrousse', elev: 1730, lat: 45.128, lon: 5.878333 },
    { id: '38567407', name: 'Chamrousse (Niverolles)', elev: 2022, lat: 45.120667, lon: 5.895667, manual: true },
    { id: '38269004', name: 'La Mure (Radôme)', elev: 885, lat: 44.935, lon: 5.786167 },
  ],
  bounds: [[5.70, 44.92], [5.99, 45.10]],
  // map labels (OpenStreetMap positions, RGE ALTI elevations)
  places: [
    { name: 'L’Alpe du Grand Serre', lat: 45.0215, lon: 5.8610, z: 1376, kind: 'village' },
    { name: 'La Morte', lat: 45.0314, lon: 5.8537, z: 1356, kind: 'village' },
    { name: 'Crête du Grand Serre', lat: 45.0096, lon: 5.8565, z: 1942, kind: 'hamlet' },
    { name: 'Le Grand Vent', lat: 44.9895, lon: 5.8577, z: 2130, kind: 'peak' },
  ],
};

// Tabular API resources of Météo-France hourly data for département 38 (data.gouv.fr)
export const MF = {
  latest: '98414f57-6983-40a8-9d6d-2eecdd2b7807', // HOR_departement_38_periode_2025-2026
  previous: 'eb4773a8-04d6-4cd4-a09e-8c19d1bfd0d4', // HOR_departement_38_periode_2020-2024
};

export const cams = () => [];
