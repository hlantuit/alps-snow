// Saint-Jean-Montclar (Montclar Les 2 Vallées, Blanche valley above Serre-Ponçon, Alpes-de-Haute-Provence): one village,
// which is also its own domain (/montclar/, /montclar/pistes/). Lifts and places: OpenStreetMap,
// elevations IGN RGE ALTI (15 Dec 2026); stations: Météo-France hourly data of département 04.
export const DOMAIN = { id: 'montclar', name: 'Saint-Jean-Montclar', region: { fr: 'Vallée de la Blanche, Alpes-de-Haute-Provence', en: 'Blanche valley, Alpes-de-Haute-Provence' },
  at: { fr: 'à Saint-Jean-Montclar', en: 'at Saint-Jean-Montclar' }, of: { fr: 'de Saint-Jean-Montclar', en: 'of Saint-Jean-Montclar' }, mapLabel: 'Relief de Saint-Jean-Montclar',
  credits: { fr: 'Stations <a href="https://meteo.data.gouv.fr/" target="_blank" rel="noopener">Météo-France</a>, données ouvertes',
    en: '<a href="https://meteo.data.gouv.fr/" target="_blank" rel="noopener">Météo-France</a> stations, open data' },
  // box of the OpenStreetMap runs and lifts, +800 m
  bbox: { s: 44.383, w: 6.336, n: 44.419, e: 6.418 },
  snowAoi: [6.336, 44.383, 6.418, 44.419],
  // no resort report: no Lumiplan bulletin answers for montclar, saint-jean-montclar, st-jean-montclar (15 Dec 2026)
  runs: {
    KEEP: {},
    OTHER_AREAS: /(?!)/i,
    EXCLUDE_NAMES: /(?!)/, // keep unnamed OSM runs: shown as links
    RESORTS: [
      { id: 'montclar', name: 'Saint-Jean-Montclar', ref: [6.38,44.401], village: [6.3517,44.4103] },
    ],
    OFFICIAL: null, // no Lumiplan interactive map for this area: OpenStreetMap alone
    MELT_POINT: [6.38,44.401],
  },
  runsApp: {
    unit: 'sector', center: [6.38,44.401], zoom: 13,
    official: { open: 'https://www.montclar.com/infos-neige/bulletin-des-pistes/', url: 'https://www.montclar.com/', host: 'montclar.com', of: { fr: 'de Saint-Jean-Montclar', en: 'Saint-Jean-Montclar' } },
    short: { 'montclar': 'Montclar' },
    kicker: { fr: 'Saint-Jean-Montclar en chiffres', en: 'Saint-Jean-Montclar in numbers' },
    lead: { fr: 'Longueur, dénivelé, pente, soleil, neige : chaque piste de Saint-Jean-Montclar, du pied du Belvédère au sommet de Dormillouse, calculée à partir du relief LiDAR de l’IGN et de la carte OpenStreetMap. Touchez une piste sur la carte pour ouvrir sa fiche.',
      en: 'Length, drop, slope, sun, snow: every run of Saint-Jean-Montclar, from the foot of Le Belvédère to the Dormillouse summit, computed from the IGN LiDAR terrain and the OpenStreetMap map. Tap a run on the map to open its card.' },
    unitsNote: { fr: 'Saint-Jean-Montclar', en: 'Saint-Jean-Montclar' },
    weather: { fr: 'Neige & météo à Saint-Jean-Montclar', en: 'Snow & weather at Saint-Jean-Montclar' },
    calib: { fr: 'calée sur Les Sybelles (même méthode)', en: 'calibrated on Les Sybelles (same method)' },
  },
};

// Météo-France stations (département 04). Montclar (1,197 m, in the village, 2 km from the snow front) measures temperature,
// precipitation and snow depth every hour; no station stands higher up in the area.
const st = (id, name, elev, lat, lon, kind, at, of, short) => ({ id, name, short: short || name, elev, lat, lon, kind, at, of });
const NIVO = st('04126001', 'Montclar', 1197, 44.391833, 6.333333, 'nivo', { fr: 'à Montclar', en: 'at Montclar' }, { fr: 'de Montclar', en: 'of Montclar' });
const AUTO = st('04126001', 'Montclar', 1197, 44.391833, 6.333333, 'auto', { fr: 'à Montclar', en: 'at Montclar' }, { fr: 'de Montclar', en: 'of Montclar' });

export const RESORTS = {
  'montclar': {
    id: 'montclar', name: 'Saint-Jean-Montclar', app: 'Montclar Météo',
    at: { fr: 'à Saint-Jean-Montclar', en: 'at Saint-Jean-Montclar' }, of: { fr: 'de Saint-Jean-Montclar', en: 'of Saint-Jean-Montclar' },
    region: { fr: 'Vallée de la Blanche, Alpes-de-Haute-Provence', en: 'Blanche valley, Alpes-de-Haute-Provence' },
    nivo: NIVO, auto: AUTO, stations: [AUTO],
    lat: 44.4103, lon: 6.3517, elev: 1335,
    base: { z: 1335, name: 'Saint-Jean-Montclar' },
    top: { z: 2464, at: [44.4078, 6.3857], name: 'Dormillouse' },
    low: { z: 1333, name: 'Saint-Jean-Montclar' },
    levels: [
      { z: 1335, fr: 'Saint-Jean-Montclar', en: 'Saint-Jean-Montclar' },
      { z: 1957, fr: 'Haut du Belvédère', en: 'Top of Le Belvédère' },
      { z: 2299, fr: 'Sommet du Col Bas', en: 'Col Bas summit' },
      { z: 2464, fr: 'Dormillouse', en: 'Dormillouse' },
    ],
    map: { center: [6.38,44.401], zoom: 12.9 },
    resortPage: { fr: 'https://www.montclar.com/', en: 'https://www.montclar.com/' },
    ava: { fr: 'massif de l’Ubaye', en: 'Ubaye massif', pick: 'Ubaye', url: 'https://meteofrance.com/meteo-montagne/ubaye' },
    avaMassif: 'Ubaye',
    dataDir: '',
  },
};

export const COMMON = {
  nivo: NIVO, auto: AUTO,
  stations: [AUTO],
  // Météo-France stations measuring snow depth in and around the domain (snowpack calibration)
  snowStations: [
    { id: '04126001', name: 'Montclar', elev: 1197, lat: 44.391833, lon: 6.333333 },
    { id: '04019001', name: 'Barcelonnette', elev: 1155, lat: 44.391167, lon: 6.670167 },
    { id: '04019404', name: 'Pra Loup', elev: 2100, lat: 44.36, lon: 6.584667, manual: true },
    { id: '04096401', name: 'Restefond (Nivôse)', elev: 2550, lat: 44.34, lon: 6.8 },
  ],
  bounds: [[6.22,44.31],[6.53,44.49]],
  // map labels (OpenStreetMap positions, RGE ALTI elevations)
  places: [
    { name: 'Saint-Jean-Montclar', lat: 44.4103, lon: 6.3517, z: 1335, kind: 'village' },
    { name: 'Montclar', lat: 44.3967, lon: 6.338, z: 1191, kind: 'village' },
    { name: 'Selonnet', lat: 44.3713, lon: 6.3121, z: 1062, kind: 'village' },
    { name: 'Sommet de Dormillouse', lat: 44.4095, lon: 6.3865, z: 2502, kind: 'peak' },
    { name: 'Sommet du Col Bas', lat: 44.395, lon: 6.3908, z: 2300, kind: 'peak' },
  ],
};

// Tabular API resources of Météo-France hourly data for département 04 (data.gouv.fr)
export const MF = {
  latest: '7d9c4e73-68b8-4e93-97a6-0f94feb21e50', // HOR_departement_04_periode_2025-2026
  previous: '47b1abb6-bd3a-4f1b-993d-79ea8b499044', // HOR_departement_04_periode_2020-2024
};

export const cams = () => [];
