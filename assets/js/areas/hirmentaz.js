// Hirmentaz – Les Habères (Vallée Verte and Brevon valley, Chablais, Haute-Savoie): Bellevaux-Hirmentaz and the Les Habères
// side (Habère-Poche), linked on skis over the Montagne d’Hirmentaz. One weather page, at Hirmentaz. Lifts and places: OpenStreetMap,
// elevations IGN RGE ALTI (15 Dec 2026); stations: Météo-France hourly data of département 74.
export const DOMAIN = { id: 'hirmentaz', name: 'Hirmentaz – Les Habères', region: { fr: 'Chablais, Haute-Savoie', en: 'Chablais, Haute-Savoie' },
  at: { fr: 'à Hirmentaz', en: 'at Hirmentaz – Les Habères' }, of: { fr: 'd’Hirmentaz', en: 'of Hirmentaz – Les Habères' }, mapLabel: 'Relief d’Hirmentaz',
  credits: { fr: 'Stations <a href="https://meteo.data.gouv.fr/" target="_blank" rel="noopener">Météo-France</a>, données ouvertes',
    en: '<a href="https://meteo.data.gouv.fr/" target="_blank" rel="noopener">Météo-France</a> stations, open data' },
  // box of the OpenStreetMap runs and lifts, +800 m
  bbox: { s: 46.219, w: 6.456, n: 46.258, e: 6.526 },
  snowAoi: [6.456, 46.219, 6.526, 46.258],
  // no resort report: no Lumiplan bulletin answers for hirmentaz, bellevaux, les-haberes, habere-poche (15 Dec 2026)
  runs: {
    KEEP: {},
    OTHER_AREAS: /grange des bois|praz de lys|sommand/i,
    EXCLUDE_NAMES: /(?!)/, // keep unnamed OSM runs: shown as links
    RESORTS: [
      { id: 'hirmentaz', name: 'Bellevaux-Hirmentaz', ref: [6.501,46.24], village: [6.5061,46.2468] },
      { id: 'haberes', name: 'Les Habères', ref: [6.479,46.238], village: [6.4705,46.2446] },
    ],
    OFFICIAL: null, // no Lumiplan interactive map for this area: OpenStreetMap alone
    MELT_POINT: [6.492,46.238],
  },
  runsApp: {
    unit: 'sector', center: [6.492,46.238], zoom: 13.2,
    official: { open: 'https://hirmentaz-bellevaux.com/ouverture-pistes-et-remontees-mecaniques/contenu_5164.html', url: 'https://hirmentaz-bellevaux.com/', host: 'hirmentaz-bellevaux.com', of: { fr: 'd’Hirmentaz', en: 'Hirmentaz – Les Habères' } },
    short: { 'hirmentaz': 'Hirmentaz', 'haberes': 'Les Habères' },
    kicker: { fr: 'Hirmentaz – Les Habères en chiffres', en: 'Hirmentaz – Les Habères in numbers' },
    lead: { fr: 'Longueur, dénivelé, pente, soleil, neige : chaque piste d’Hirmentaz, des Habères à la montagne d’Hirmentaz, calculée à partir du relief LiDAR de l’IGN et de la carte OpenStreetMap. Touchez une piste sur la carte pour ouvrir sa fiche.',
      en: 'Length, drop, slope, sun, snow: every run of Hirmentaz – Les Habères, from Les Habères to the Montagne d’Hirmentaz, computed from the IGN LiDAR terrain and the OpenStreetMap map. Tap a run on the map to open its card.' },
    unitsNote: { fr: 'Bellevaux-Hirmentaz et Les Habères', en: 'Bellevaux-Hirmentaz and Les Habères' },
    weather: { fr: 'Neige & météo à Hirmentaz', en: 'Snow & weather at Hirmentaz – Les Habères' },
    calib: { fr: 'calée sur Les Sybelles (même méthode)', en: 'calibrated on Les Sybelles (same method)' },
  },
};

// Météo-France stations (département 74). nivo: Les Gets (1,530 m, 15 km south-east), manual snow observations in the ski season.
// auto: Vacheresse (790 m, 14 km north-east), hourly temperature and precipitation, no snow depth; the nearest mountain valley station.
const st = (id, name, elev, lat, lon, kind, at, of, short) => ({ id, name, short: short || name, elev, lat, lon, kind, at, of });
const NIVO = st('74134400', 'Les Gets', 1530, 46.165833, 6.659167, 'nivo', { fr: 'aux Gets', en: 'at Les Gets' }, { fr: 'des Gets', en: 'of Les Gets' });
const AUTO = st('74286001', 'Vacheresse', 790, 46.316333, 6.669833, 'auto', { fr: 'à Vacheresse', en: 'at Vacheresse' }, { fr: 'de Vacheresse', en: 'of Vacheresse' });

export const RESORTS = {
  'hirmentaz': {
    id: 'hirmentaz', name: 'Hirmentaz – Les Habères', app: 'Hirmentaz Météo',
    at: { fr: 'à Hirmentaz', en: 'at Hirmentaz – Les Habères' }, of: { fr: 'd’Hirmentaz', en: 'of Hirmentaz – Les Habères' },
    region: { fr: 'Chablais, Haute-Savoie', en: 'Chablais, Haute-Savoie' },
    nivo: NIVO, auto: AUTO, stations: [NIVO, AUTO],
    lat: 46.2468, lon: 6.5061, elev: 1221,
    base: { z: 1221, name: 'Hirmentaz' },
    top: { z: 1604, at: [46.2302, 6.4950], name: 'Montagne d’Hirmentaz' },
    low: { z: 940, name: 'Les Habères' },
    levels: [
      { z: 940, fr: 'Les Habères', en: 'Les Habères' },
      { z: 1221, fr: 'Hirmentaz', en: 'Hirmentaz' },
      { z: 1518, fr: 'Haut des Crêtes', en: 'Top of Les Crêtes' },
      { z: 1604, fr: 'Montagne d’Hirmentaz', en: 'Montagne d’Hirmentaz' },
    ],
    map: { center: [6.492,46.238], zoom: 13.1 },
    resortPage: { fr: 'https://hirmentaz-bellevaux.com/', en: 'https://hirmentaz-bellevaux.com/' },
    ava: { fr: 'massif du Chablais', en: 'Chablais massif', pick: 'Chablais', url: 'https://meteofrance.com/meteo-montagne/chablais' },
    avaMassif: 'Chablais',
    dataDir: '',
  },
};

export const COMMON = {
  nivo: NIVO, auto: AUTO,
  stations: [NIVO, AUTO],
  // Météo-France stations measuring snow depth in and around the domain (snowpack calibration)
  snowStations: [
    { id: '74134400', name: 'Les Gets', elev: 1530, lat: 46.165833, lon: 6.659167, manual: true },
    { id: '74286400', name: 'Vacheresse', elev: 790, lat: 46.315333, lon: 6.673333, manual: true },
    { id: '74119003', name: 'Évian', elev: 725, lat: 46.382333, lon: 6.5825 },
    { id: '74014004', name: 'Flaine', elev: 1611, lat: 46.002833, lon: 6.697167 },
  ],
  bounds: [[6.34,46.14],[6.64,46.34]],
  // map labels (OpenStreetMap positions, RGE ALTI elevations)
  places: [
    { name: 'Hirmentaz', lat: 46.2468, lon: 6.5061, z: 1221, kind: 'village' },
    { name: 'Bellevaux', lat: 46.2575, lon: 6.5319, z: 898, kind: 'village' },
    { name: 'Habère-Poche', lat: 46.2486, lon: 6.4735, z: 953, kind: 'village' },
    { name: 'Habère-Lullin', lat: 46.2346, lon: 6.453, z: 842, kind: 'village' },
    { name: 'Montagne d’Hirmentaz', lat: 46.2302, lon: 6.495, z: 1604, kind: 'peak' },
  ],
};

// Tabular API resources of Météo-France hourly data for département 74 (data.gouv.fr)
export const MF = {
  latest: 'ecc5739f-2e98-4600-a1c4-79e05a7991c9', // HOR_departement_74_periode_2025-2026
  previous: '1932d367-8922-4eab-9faa-439ab4947753', // HOR_departement_74_periode_2020-2024
};

export const cams = () => [];
