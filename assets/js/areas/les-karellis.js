// Les Karellis (Maurienne, Savoie): one village, which is also its own domain (/les-karellis/, /les-karellis/pistes/).
// A resort of Montricher-Albanne above Saint-Michel-de-Maurienne, from 1,600 m to the Pointe des Chaudannes (2,520 m);
// the hamlet of Albanne has its own drag lift. Positions and elevations: IGN (geocoder, RGE ALTI; lift ends from BD TOPO
// transport_par_cable); resort figures: karellis.com; stations: Météo-France hourly data of département 73; avalanche
// massif: Météo-France mountain page of Les Karellis (8 Dec 2026).
export const DOMAIN = { id: 'les-karellis', name: 'Les Karellis', region: { fr: 'Maurienne, Savoie', en: 'Maurienne, Savoie' },
  at: { fr: 'aux Karellis', en: 'at Les Karellis' }, of: { fr: 'des Karellis', en: 'of Les Karellis' }, mapLabel: 'Relief des Karellis',
  credits: { fr: 'Webcams <a href="https://www.karellis.com/webcams/" target="_blank" rel="noopener">Les Karellis</a> (Trinum / Webcam-hd)',
    en: 'Webcams <a href="https://www.karellis.com/en/webcams/" target="_blank" rel="noopener">Les Karellis</a> (Trinum / Webcam-hd)' },
  // ---- the box of the domain (lon/lat): map, IGN vectors, OpenStreetMap runs, Sentinel-2 snow ----
  // the resort (north) to the Arpons chairlift (south), the Pointe des Chaudannes and the Tête d'Albiez le Vieux (west)
  // to Albanne (east). Albiez-Montrond's lifts (Crêt de l'Âne, Aplanes) stay west of 6.370 E.
  bbox: { s: 45.19, w: 6.37, n: 45.24, e: 6.43 },
  snowAoi: [6.370, 45.190, 6.430, 45.240],
  // No resort report: no Lumiplan bulletin found for Les Karellis (slugs tried 8 Dec 2026: les-karellis, karellis,
  // Karellis, leskarellis, lesKarellis, les_karellis, lekarellis, karellis-montricher, les-karellis-montricher,
  // montricher, montricher-albanne, karelis).
  // ---- runs pipeline (scripts/pistes/) ----
  runs: {
    KEEP: {},
    OTHER_AREAS: /albiez/i,
    EXCLUDE_NAMES: /^$/,
    // Sectors ("resorts" in the code): a run belongs to the sector whose reference point is nearest to the run's
    // bottom half. `village` = the bottom station used for "top to village" routes (BD TOPO bottoms of the Vinouva
    // chairlift and of the Albanne drag lift); `ref` = a point in each sector (chosen on the map, not measured).
    RESORTS: [
      { id: 'les-karellis', name: 'Les Karellis', ref: [6.398, 45.215], village: [6.4046, 45.2271] },
      { id: 'albanne', name: 'Albanne', ref: [6.417, 45.208], village: [6.4191, 45.2058] },
    ],
    OFFICIAL: null, // no Lumiplan interactive map for Les Karellis (names tried 8 Dec 2026: Les-Karellis, les-karellis, LesKarellis, Karellis, karellis, Les-Karellis-Montricher, Karellis-Montricher, Montricher-Albanne, Albanne, Les-Karellis-Ski): OpenStreetMap alone
    MELT_POINT: [6.398, 45.215],
  },
  // ---- runs app (assets/pistes/): opening view, official map, texts. `unit`: 'sector' or 'resort' (villages) ----
  runsApp: {
    unit: 'sector', center: [6.400, 45.214], zoom: 13.3,
    official: { url: 'https://www.karellis.com/plan-des-pistes/', host: 'karellis.com', of: { fr: 'des Karellis', en: 'Les Karellis' } },
    short: {},
    kicker: { fr: 'Les Karellis en chiffres', en: 'Les Karellis in numbers' },
    lead: { fr: 'Longueur, dénivelé, pente, soleil, neige : chaque piste des Karellis, de la station à la Pointe des Chaudannes, calculée à partir du relief LiDAR de l’IGN et de la carte OpenStreetMap. Touchez une piste sur la carte pour ouvrir sa fiche.',
      en: 'Length, drop, slope, sun, snow: every run of Les Karellis, from the resort to the Pointe des Chaudannes, computed from the IGN LiDAR terrain and the OpenStreetMap map. Tap a run on the map to open its card.' },
    unitsNote: { fr: 'Les Karellis et Albanne', en: 'Les Karellis and Albanne' },
    weather: { fr: 'Neige & météo aux Karellis', en: 'Snow & weather at Les Karellis' },
    calib: { fr: 'calée sur Les Sybelles (même méthode)', en: 'calibrated on Les Sybelles (same method)' },
  },
};

export const RESORTS = {
  'les-karellis': {
    id: 'les-karellis', name: 'Les Karellis', app: 'Les Karellis Météo',
    at: { fr: 'aux Karellis', en: 'at Les Karellis' }, of: { fr: 'des Karellis', en: 'of Les Karellis' },
    region: { fr: 'Maurienne, Savoie', en: 'Maurienne, Savoie' },
    // front de neige: bottom of the Vinouva chairlift (BD TOPO; RGE ALTI 1,599 m; resort "1,600 m"). Top: Pointe des
    // Chaudannes, 2,520 m (resort figure; IGN summit 2,519 m; the Chaudannes chairlift ends at 2,491 m in BD TOPO).
    lat: 45.2271, lon: 6.4046, elev: 1600,
    base: { z: 1600, name: 'Les Karellis' },
    top: { z: 2520, at: [45.2057, 6.3857], name: 'Pointe des Chaudannes', short: 'Chaudannes' },
    // Saint-Michel-de-Maurienne (valley floor; Météo-France station 698 m)
    low: { z: 700, name: 'Saint-Michel-de-Maurienne' },
    levels: [
      { z: 1600, fr: 'Les Karellis', en: 'Les Karellis' },
      { z: 1995, fr: 'Plan du Four', en: 'Plan du Four' },
      { z: 2133, fr: 'Vinouva', en: 'Vinouva' },
      { z: 2520, fr: 'Pointe des Chaudannes', en: 'Pointe des Chaudannes' },
    ],
    map: { center: [6.4000, 45.2140], zoom: 13.3 },
    resortPage: { fr: 'https://www.karellis.com/', en: 'https://www.karellis.com/en/' },
    camsPage: 'https://www.karellis.com/webcams/',
    // Météo-France avalanche bulletin (BERA): Météo-France's Les Karellis page puts it in massif Haute-Maurienne
    // (OPP11), not Maurienne
    ava: { fr: 'massif de la Haute-Maurienne', en: 'Haute-Maurienne massif', pick: 'Haute-Maurienne', url: 'https://meteofrance.com/meteo-montagne/haute-maurienne' },
    avaMassif: 'Haute-Maurienne',
    dataDir: '',
  },
};

// Météo-France stations (département 73; positions and elevations as listed by Météo-France).
// nivo: Les Karellis' manual snow observations (06 UTC) in the ski season, at the resort (1,603 m; no observation yet
// this season on 8 Dec 2026, the last ones are of 10 Apr 2026).
// auto: Albiez-Montrond (1,633 m, ~6 km west), the nearest automatic station with temperature, precipitation and snow
// depth (Saint-Michel-de-Maurienne Le Thyl, nearer, measures no snow depth).
const NIVO = { id: '73173400', name: 'Les Karellis', short: 'Les Karellis', elev: 1603, lat: 45.227667, lon: 6.404, kind: 'nivo',
  at: { fr: 'aux Karellis', en: 'at Les Karellis' }, of: { fr: 'des Karellis', en: 'of Les Karellis' } };
const AUTO = { id: '73013002', name: 'Albiez-Montrond', short: 'Albiez', elev: 1633, lat: 45.210667, lon: 6.336333, km: 6, kind: 'auto',
  at: { fr: 'à Albiez-Montrond', en: 'at Albiez-Montrond' }, of: { fr: 'd’Albiez-Montrond', en: 'of Albiez-Montrond' } };

export const COMMON = {
  nivo: NIVO, auto: AUTO,
  stations: [NIVO, AUTO],
  // Météo-France stations measuring snow depth within ~20 km, used to calibrate the snow-on-the-ground model; slope (°)
  // and aspect (direction faced, ° from N) from IGN RGE ALTI over ±50 m
  snowStations: [
    { id: '73173400', name: 'Les Karellis', elev: 1603, lat: 45.227667, lon: 6.404, manual: true, slope: 7, aspect: 69 },
    { id: '73013002', name: 'Albiez-Montrond', elev: 1633, lat: 45.210667, lon: 6.336333, slope: 5, aspect: 82 },
    { id: '73242003', name: "Saint-Jean-d'Arves", elev: 1573, lat: 45.206833, lon: 6.278833, slope: 21, aspect: 222 },
    { id: '73194401', name: 'Orelle', elev: 2356, lat: 45.247833, lon: 6.571, manual: true, slope: 5, aspect: 160 },
    { id: '73306403', name: 'Valloire', elev: 2295, lat: 45.160833, lon: 6.4635, manual: true, slope: 17, aspect: 339 },
    { id: '73307400', name: 'Valmeinier', elev: 1788, lat: 45.176, lon: 6.493833, manual: true, slope: 17, aspect: 220 },
    { id: '73257400', name: 'Les Menuires', elev: 1800, lat: 45.323333, lon: 6.541667, manual: true, slope: 9, aspect: 277 },
  ],
  bounds: [[6.28, 45.15], [6.52, 45.29]],
  // map labels (IGN geocoder positions, RGE ALTI elevations; lift tops from BD TOPO)
  places: [
    { name: 'Les Karellis', lat: 45.2281, lon: 6.4042, z: 1603, kind: 'village' },
    { name: 'Albanne', lat: 45.2073, lon: 6.4198, z: 1634, kind: 'hamlet' },
    { name: 'Plan du Four', lat: 45.2195, lon: 6.3948, z: 1995, kind: 'hamlet' },
    { name: 'Vinouva', lat: 45.2127, lon: 6.4022, z: 2133, kind: 'hamlet' },
    { name: 'Tête d’Albiez le Vieux', lat: 45.2132, lon: 6.3839, z: 2461, kind: 'peak' },
    { name: 'Pointe des Chaudannes', lat: 45.2057, lon: 6.3857, z: 2519, kind: 'peak' },
  ],
};

// Tabular API resources of Météo-France hourly data for département 73 (data.gouv.fr)
export const MF = {
  latest: '7c18ae09-a2bb-49f5-9f0d-990bc8df78ef', // HOR_departement_73_periode_2025-2026
  previous: '10fcc3fa-d8cf-4b5d-bdda-e758939defdf', // HOR_departement_73_periode_2020-2024
};

// Webcams (karellis.com/webcams/): Trinum stills overwritten in place (each answered 200 with an image of 8 Dec 2026),
// with a Webcam-hd viewer page (`link`).
const TRINUM = 'https://www.trinum.com/ibox/ftpcam/';
const VIEWER = 'https://app.webcam-hd.com/les-karellis/';
const KARELLIS_CAMS = [
  { id: 'front-de-neige', still: `${TRINUM}karellis_front-de-neige.jpg`, link: `${VIEWER}front-de-neige`, fr: 'Front de neige', en: 'Snow front', subFr: 'Les Karellis · 1 600 m', subEn: 'Les Karellis · 1,600 m' },
  { id: 'vinouva', still: `${TRINUM}karellis_vinouve.jpg`, link: `${VIEWER}vinouve`, fr: 'Vinouva', en: 'Vinouva', subFr: 'Les Karellis · 2 130 m', subEn: 'Les Karellis · 2,130 m' },
  { id: 'chaudannes', still: `${TRINUM}les-karellis_tsd-des-chaudannes.jpg`, link: `${VIEWER}tsd-des-chaudannes`, fr: 'Télésiège des Chaudannes', en: 'Chaudannes chairlift', subFr: 'Les Karellis · sur les pistes', subEn: 'Les Karellis · on the slopes' },
];
export const cams = () => KARELLIS_CAMS;
