// Aussois (Haute-Maurienne, Savoie): one village, which is also its own domain (/aussois/, /aussois/pistes/).
// The ski area climbs from the village (1,530 m) by the Grand Jeu chairlift to Plan Sec and La Fournache (2,700 m),
// below the Dent Parrachée. Positions and elevations: IGN (geocoder, RGE ALTI; lift ends from BD TOPO
// transport_par_cable); levels: Lumiplan bulletin points; stations: Météo-France hourly data of département 73;
// avalanche massif: Météo-France mountain page of Aussois (8 Dec 2026).
export const DOMAIN = { id: 'aussois', name: 'Aussois', region: { fr: 'Haute-Maurienne, Savoie', en: 'Haute-Maurienne, Savoie' },
  at: { fr: 'à Aussois', en: 'at Aussois' }, of: { fr: 'd’Aussois', en: 'of Aussois' }, mapLabel: 'Relief d’Aussois',
  credits: { fr: 'Webcams <a href="https://www.aussois.com/webcam/" target="_blank" rel="noopener">Aussois</a> (Skaping) · bulletin de la station Lumiplan',
    en: 'Webcams <a href="https://www.aussois.com/webcam/" target="_blank" rel="noopener">Aussois</a> (Skaping) · resort report Lumiplan' },
  // ---- the box of the domain (lon/lat): map, IGN vectors, OpenStreetMap runs, Sentinel-2 snow ----
  // the village (south) to La Fournache and the Dent Parrachée refuge (north), the Fournache valley (west) to the
  // Monolithe de Sardières (east)
  bbox: { s: 45.22, w: 6.71, n: 45.28, e: 6.775 },
  snowAoi: [6.710, 45.220, 6.775, 45.280],
  // resort snow report (data/resort.json): the Lumiplan bulletin "aussois" (Aussois 1,530 m, Sommet Grand Jeu
  // 2,190 m, Fournache 2,700 m; current on 8 Dec 2026)
  report: { source: 'lumiplan', station: 'aussois' },
  // ---- runs pipeline (scripts/pistes/) ----
  runs: {
    // The Monolithe de Sardières cross-country area (east edge) is not alpine skiing: kept out by the runs filter.
    KEEP: {},
    OTHER_AREAS: /norma|cenis/i,
    EXCLUDE_NAMES: /^$/,
    // Sectors ("resorts" in the code): a run belongs to the sector whose reference point is nearest to the run's
    // bottom half. `village` = the bottom station used for "top to village" routes (BD TOPO bottom of the Grand Jeu
    // chairlift); `ref` = a point in the ski area (chosen on the map, not measured).
    RESORTS: [
      { id: 'aussois', name: 'Aussois', ref: [6.735, 45.250], village: [6.7404, 45.2327] },
    ],
    // official run list: the Lumiplan interactive map "Aussois" (21 alpine runs green to black + 1 unrated, 7 lifts,
    // 8 Dec 2026)
    OFFICIAL: { map: 'Aussois', min: 15, source: 'https://www.aussois.com/info-neige-et-pistes/ (Lumiplan)' },
    MELT_POINT: [6.735, 45.250],
  },
  // ---- runs app (assets/pistes/): opening view, official map, texts. `unit`: 'sector' or 'resort' (villages) ----
  runsApp: {
    unit: 'sector', center: [6.737, 45.248], zoom: 13.2,
    official: { url: 'https://www.aussois.com/info-neige-et-pistes/', host: 'aussois.com', of: { fr: 'd’Aussois', en: 'Aussois' } },
    short: {},
    kicker: { fr: 'Aussois en chiffres', en: 'Aussois in numbers' },
    lead: { fr: 'Longueur, dénivelé, pente, soleil, neige : chaque piste d’Aussois, du village à La Fournache, calculée à partir du relief LiDAR de l’IGN et de la carte OpenStreetMap. Touchez une piste sur la carte pour ouvrir sa fiche.',
      en: 'Length, drop, slope, sun, snow: every run of Aussois, from the village to La Fournache, computed from the IGN LiDAR terrain and the OpenStreetMap map. Tap a run on the map to open its card.' },
    unitsNote: { fr: 'un seul secteur', en: 'a single sector' },
    weather: { fr: 'Neige & météo à Aussois', en: 'Snow & weather at Aussois' },
    calib: { fr: 'calée sur Les Sybelles (même méthode)', en: 'calibrated on Les Sybelles (same method)' },
  },
};

export const RESORTS = {
  aussois: {
    id: 'aussois', name: 'Aussois', app: 'Aussois Météo',
    at: { fr: 'à Aussois', en: 'at Aussois' }, of: { fr: 'd’Aussois', en: 'of Aussois' },
    region: { fr: 'Haute-Maurienne, Savoie', en: 'Haute-Maurienne, Savoie' },
    // front de neige: bottom of the Grand Jeu chairlift (BD TOPO; RGE ALTI 1,531 m; Lumiplan "Aussois" 1,530 m).
    // Top: La Fournache, 2,700 m (Lumiplan; BD TOPO chairlift top 2,685 m; Météo-France uses "2750m").
    lat: 45.2327, lon: 6.7404, elev: 1530,
    base: { z: 1530, name: 'Aussois' },
    top: { z: 2700, at: [45.2646, 6.7405], name: 'La Fournache', short: 'Fournache' },
    // Avrieux (valley floor below Aussois, IGN 1,105 m)
    low: { z: 1110, name: 'Avrieux' },
    levels: [
      { z: 1530, fr: 'Aussois', en: 'Aussois' },
      { z: 2190, fr: 'Sommet du Grand Jeu', en: 'Top of Grand Jeu' },
      { z: 2611, fr: 'L’Armoise', en: 'L’Armoise' },
      { z: 2700, fr: 'La Fournache', en: 'La Fournache' },
    ],
    map: { center: [6.7370, 45.2480], zoom: 13.2 },
    resortPage: { fr: 'https://www.aussois.com/info-neige-et-pistes/', en: 'https://www.aussois.com/info-neige-et-pistes/' },
    camsPage: 'https://www.aussois.com/webcam/',
    // Météo-France avalanche bulletin (BERA): Météo-France's Aussois page puts it in massif Haute-Maurienne (OPP11)
    ava: { fr: 'massif de la Haute-Maurienne', en: 'Haute-Maurienne massif', pick: 'Haute-Maurienne', url: 'https://meteofrance.com/meteo-montagne/haute-maurienne' },
    avaMassif: 'Haute-Maurienne',
    dataDir: '',
  },
};

// Météo-France stations (département 73; positions and elevations as listed by Météo-France).
// nivo: Aussois has no manual snow station (its climatological station AUSSOIS-CLIM, 73023001, has no data after May
// 2024); the nearest manual one is Valfréjus (2,208 m, ~10 km south-west; 06 UTC in the ski season, none yet on
// 8 Dec 2026). Val Cenis (La Berche, 2,101 m) is ~15 km east.
// auto: La Norma SAPC (1,985 m, ~6 km south-west), the nearest automatic station with temperature, precipitation and
// snow depth.
const NIVO = { id: '73157400', name: 'Val Fréjus', short: 'Valfréjus', elev: 2208, lat: 45.155833, lon: 6.664833, km: 10, kind: 'nivo',
  at: { fr: 'à Valfréjus', en: 'at Valfréjus' }, of: { fr: 'de Valfréjus', en: 'of Valfréjus' } };
const AUTO = { id: '73322001', name: 'La Norma', short: 'La Norma', elev: 1985, lat: 45.190667, lon: 6.7035, km: 6, kind: 'auto',
  at: { fr: 'à La Norma', en: 'at La Norma' }, of: { fr: 'de La Norma', en: 'of La Norma' } };

export const COMMON = {
  nivo: NIVO, auto: AUTO,
  stations: [NIVO, AUTO],
  // Météo-France stations measuring snow depth within ~25 km, used to calibrate the snow-on-the-ground model; slope (°)
  // and aspect (direction faced, ° from N) from IGN RGE ALTI over ±50 m
  snowStations: [
    { id: '73322001', name: 'La Norma', elev: 1985, lat: 45.190667, lon: 6.7035, slope: 25, aspect: 315 },
    { id: '73157400', name: 'Val Fréjus', elev: 2208, lat: 45.155833, lon: 6.664833, manual: true, slope: 7, aspect: 252 },
    { id: '73144404', name: 'Val Cenis (La Berche)', elev: 2101, lat: 45.274167, lon: 6.922333, manual: true, slope: 18, aspect: 327 },
    { id: '73194401', name: 'Orelle', elev: 2356, lat: 45.247833, lon: 6.571, manual: true, slope: 5, aspect: 160 },
    { id: '73040005', name: 'Bessans', elev: 1731, lat: 45.322833, lon: 7.002333, slope: 0, aspect: 253 },
    { id: '73040400', name: 'Bessans (nivo)', elev: 1713, lat: 45.320667, lon: 6.995333, manual: true, slope: 8, aspect: 358 },
  ],
  bounds: [[6.62, 45.17], [6.86, 45.32]],
  // map labels (IGN geocoder positions, RGE ALTI elevations; lift tops from BD TOPO)
  places: [
    { name: 'Aussois', lat: 45.2288, lon: 6.7427, z: 1470, kind: 'village' },
    { name: 'Avrieux', lat: 45.2142, lon: 6.7173, z: 1105, kind: 'hamlet' },
    { name: 'Sardières', lat: 45.2438, lon: 6.7803, z: 1502, kind: 'hamlet' },
    { name: 'Monolithe de Sardières', lat: 45.2478, lon: 6.7683, z: 1636, kind: 'hamlet' },
    { name: 'Plan Sec', lat: 45.2572, lon: 6.7309, z: 2318, kind: 'hamlet' },
    { name: 'La Fournache', lat: 45.2656, lon: 6.7250, z: 2367, kind: 'hamlet' },
    { name: 'Sommet du Grand Jeu', lat: 45.2485, lon: 6.7348, z: 2189, kind: 'peak' },
    { name: 'L’Armoise', lat: 45.2623, lon: 6.7372, z: 2611, kind: 'peak' },
    { name: 'Dent Parrachée', lat: 45.2890, lon: 6.7562, z: 3693, kind: 'peak' },
  ],
};

// Tabular API resources of Météo-France hourly data for département 73 (data.gouv.fr)
export const MF = {
  latest: '7c18ae09-a2bb-49f5-9f0d-990bc8df78ef', // HOR_departement_73_periode_2025-2026
  previous: '10fcc3fa-d8cf-4b5d-bdda-e758939defdf', // HOR_departement_73_periode_2020-2024
};

// Webcams: Skaping panoramas listed on aussois.com/webcam/. A still every `step` minutes (Paris time, at minute
// `offset`) in the public archive (path); `page` (Skaping viewer) opens as the live view. Archive probed on 8 Dec 2026.
const SK = 'https://www.skaping.com/';
const AUSSOIS_CAMS = [
  { id: 'le-village', page: `${SK}aussois/le-village`, path: 'aussois/le-village', step: 10, offset: 0, fr: 'Le village', en: 'The village', subFr: 'Aussois', subEn: 'Aussois' },
  { id: 'front-de-neige', page: `${SK}aussois/front-de-neige`, path: 'aussois/front-de-neige', step: 10, offset: 0, fr: 'Front de neige', en: 'Snow front', subFr: 'Aussois · 1 530 m', subEn: 'Aussois · 1,530 m' },
  { id: 'grand-jeu', page: `${SK}aussois/sommet-grand-jeu`, path: 'aussois/sommet-grand-jeu', step: 10, offset: 0, fr: 'Sommet du Grand Jeu', en: 'Top of Grand Jeu', subFr: 'Aussois · 2 190 m', subEn: 'Aussois · 2,190 m' },
  { id: 'armoise', page: `${SK}aussois/sommet-armoise`, path: 'aussois/sommet-de-l-armoise', step: 10, offset: 0, fr: 'Sommet de l’Armoise', en: 'Top of L’Armoise', subFr: 'Aussois · 2 610 m', subEn: 'Aussois · 2,610 m' },
];
export const cams = () => AUSSOIS_CAMS;
