// Valberg (Haut-Var / Cians, Alpes-Maritimes): one village, which is also its own domain (/valberg/, /valberg/pistes/).
// The ski area of Valberg (communes of Péone and Guillaumes) is linked on skis to Beuil-Les Launes (commune of Beuil);
// both share the nivo and automatic stations, so Beuil has no weather page of its own (a runs sector). Positions and
// elevations: IGN (geocoder, RGE ALTI, BD TOPO lifts "transport_par_cable" with their 3D line); stations: Météo-France
// hourly data of département 06 (8 Dec 2026).
export const DOMAIN = { id: 'valberg', name: 'Valberg', region: { fr: 'Haut-Var, Alpes-Maritimes', en: 'Haut-Var, Alpes-Maritimes' },
  at: { fr: 'à Valberg', en: 'at Valberg' }, of: { fr: 'de Valberg', en: 'of Valberg' }, mapLabel: 'Relief de Valberg',
  credits: { fr: 'Webcams <a href="https://www.valberg.com/les-activites/sports-dhiver/webcams/" target="_blank" rel="noopener">Valberg</a> (Trinum / Webcam-hd) · bulletin de la station Lumiplan',
    en: 'Webcams <a href="https://www.valberg.com/les-activites/sports-dhiver/webcams/" target="_blank" rel="noopener">Valberg</a> (Trinum / Webcam-hd) · resort report Lumiplan' },
  // ---- the box of the domain (lon/lat): map, IGN vectors, OpenStreetMap runs, Sentinel-2 snow ----
  // Lifts span 44.050-44.095 N, 6.920-6.984 E (IGN BD TOPO). The east edge (7.00) leaves out the Roubion - Les Buisses
  // ski area (lifts from 7.024 E).
  bbox: { s: 44.04, w: 6.90, n: 44.11, e: 7.00 },
  snowAoi: [6.900, 44.040, 7.000, 44.110],
  // resort snow report (data/resort.json): Lumiplan bulletin "valberg" (one point, "Station" 1,700 m, with the avalanche
  // danger level). On 8 Dec 2026 it still showed last season's figures (last snowfall 11 Mar 2026): the parser drops
  // them until the resort updates.
  report: { source: 'lumiplan', station: 'valberg' },
  // ---- runs pipeline (scripts/pistes/) ----
  runs: {
    // No other ski area inside the box; the regex is a safeguard (Roubion east, Auron north).
    KEEP: {},
    OTHER_AREAS: /roubion|buisses|auron/i,
    EXCLUDE_NAMES: /^$/,
    // Sectors: a run belongs to the sector whose reference point is nearest to the run's bottom half. `village` = the
    // bottom station used for "top to village" routes (IGN BD TOPO lift ends).
    RESORTS: [
      // Valberg: the Col de Valberg front de neige (Garibeuil carpet, Clot de Maty and Vasson chairlifts, 1,677-1,686 m)
      { id: 'valberg', name: 'Valberg', ref: [6.935, 44.072], village: [6.9292, 44.0950] },
      // Beuil-Les Launes: bottom of the Condamine, Bellecombe and Bosquet T-bars (1,420 m)
      { id: 'beuil', name: 'Beuil-Les Launes', ref: [6.972, 44.086], village: [6.9834, 44.0920] },
    ],
    // official run list: the Lumiplan interactive map "valberg" (57 downhill runs and snowparks, Valberg and
    // Beuil-Les Launes, on 8 Dec 2026, no GPS lines), min = ~70 %
    OFFICIAL: { map: 'valberg', min: 40, source: 'https://lumiplay.link/interactive-map/valberg/fr (Lumiplan)' },
    MELT_POINT: [6.94, 44.075],
  },
  // ---- runs app (assets/pistes/): opening view, official map, texts. `unit`: 'sector' or 'resort' (villages) ----
  runsApp: {
    unit: 'sector', center: [6.950, 44.073], zoom: 12.9,
    official: { url: 'https://lumiplay.link/interactive-map/valberg/fr', host: 'lumiplay.link', of: { fr: 'de Valberg', en: 'Valberg' } },
    kicker: { fr: 'Valberg en chiffres', en: 'Valberg in numbers' },
    lead: { fr: 'Longueur, dénivelé, pente, soleil, neige : chaque piste de Valberg et de Beuil, de la Croix du Sapet à la Cime de Raton, calculée à partir du relief LiDAR de l’IGN et de la carte OpenStreetMap. Touchez une piste sur la carte pour ouvrir sa fiche.',
      en: 'Length, drop, slope, sun, snow: every run of Valberg and Beuil, from the Croix du Sapet to the Cime de Raton, computed from the IGN LiDAR terrain and the OpenStreetMap map. Tap a run on the map to open its card.' },
    unitsNote: { fr: 'Valberg et Beuil-Les Launes', en: 'Valberg and Beuil-Les Launes' },
    weather: { fr: 'Neige & météo à Valberg', en: 'Snow & weather at Valberg' },
    calib: { fr: 'calée sur Les Sybelles (même méthode)', en: 'calibrated on Les Sybelles (same method)' },
  },
};

// Météo-France stations (département 06). nivo: Valberg's manual snow observations (06 UTC) in the ski season, at
// 1,630 m (last report of 2025-26: 18 Mar 2026; none yet this season on 8 Dec 2026).
// auto: Péone (1,784 m), hourly temperature and snow depth, 0.5 km north of the Col de Valberg front de neige
// (12 cm on 7 Dec 2026). Beuil (06016001, 1,464 m) measures no snow depth.
const NIVO = { id: '06094400', name: 'Valberg', short: 'Valberg', elev: 1630, lat: 44.087, lon: 6.941333, kind: 'nivo',
  at: { fr: 'à Valberg', en: 'at Valberg' }, of: { fr: 'de Valberg', en: 'of Valberg' } };
const AUTO = { id: '06094002', name: 'Péone', short: 'Péone', elev: 1784, lat: 44.099667, lon: 6.930833, km: 1, kind: 'auto',
  at: { fr: 'à Péone', en: 'at Péone' }, of: { fr: 'de Péone', en: 'of Péone' } };

export const RESORTS = {
  valberg: {
    id: 'valberg', name: 'Valberg', app: 'Valberg Météo',
    at: { fr: 'à Valberg', en: 'at Valberg' }, of: { fr: 'de Valberg', en: 'of Valberg' },
    region: { fr: 'Haut-Var, Alpes-Maritimes', en: 'Haut-Var, Alpes-Maritimes' },
    // Front de neige at the Col de Valberg: bottom of the Garibeuil carpet (IGN BD TOPO, 1,677 m; the col 1,673 m)
    lat: 44.0950, lon: 6.9292, elev: 1677,
    base: { z: 1677, name: 'Valberg' },
    // Highest lift-served point: top of the Raton T-bar (IGN BD TOPO lift end, 2,020 m), below the Cime de Raton
    // (IGN 2,064 m); Dreccia chairlift tops at 2,014 m
    top: { z: 2020, at: [44.0584, 6.9377], name: 'Raton', short: 'Raton' },
    // lowest lift: bottom of the Condamine T-bar at Beuil-Les Launes (1,420 m)
    low: { z: 1420, name: 'Beuil-Les Launes' },
    levels: [
      { z: 1420, fr: 'Beuil-Les Launes', en: 'Beuil-Les Launes' },
      { z: 1677, fr: 'Valberg', en: 'Valberg' },
      { z: 1856, fr: 'Tête du Sapet', en: 'Tête du Sapet' },
      { z: 2020, fr: 'Raton', en: 'Raton' },
    ],
    // the whole lift-served area, Valberg (north-west) to Beuil-Les Launes (east) and Raton (south)
    map: { center: [6.950, 44.073], zoom: 12.9 },
    resortPage: { fr: 'https://www.valberg.com/', en: 'https://www.valberg.com/' },
    camsPage: 'https://www.valberg.com/les-activites/sports-dhiver/webcams/',
    // Météo-France avalanche bulletin (BERA): massif Haut-Var Haut-Verdon (OPP22, meteofrance.com/meteo-montagne/valberg/060941)
    ava: { fr: 'massif Haut-Var Haut-Verdon', en: 'Haut-Var Haut-Verdon massif', pick: 'Haut-Var Haut-Verdon', url: 'https://meteofrance.com/meteo-montagne/haut-var-haut-verdon' },
    avaMassif: 'Haut-Var Haut-Verdon',
    dataDir: '',
  },
};

export const COMMON = {
  nivo: NIVO, auto: AUTO,
  stations: [NIVO, AUTO],
  // Météo-France stations measuring snow depth in and around the Haut-Var and the Tinée, used to calibrate the
  // snow-on-the-ground model; slope (°) and aspect (direction faced, ° from N) from IGN RGE ALTI over ±50 m
  snowStations: [
    { id: '06094400', name: 'Valberg', elev: 1630, lat: 44.087, lon: 6.941333, manual: true, slope: 17, aspect: 26 },
    { id: '06094002', name: 'Péone', elev: 1784, lat: 44.099667, lon: 6.930833, slope: 7, aspect: 180 },
    { id: '06120400', name: 'Auron', elev: 1910, lat: 44.215333, lon: 6.9135, manual: true, slope: 9, aspect: 18 },
    { id: '06073005', name: 'Isola 2000 (auto)', elev: 1912, lat: 44.1895, lon: 7.149, slope: 9, aspect: 344 },
    { id: '06073405', name: 'Isola 2000', elev: 1912, lat: 44.1895, lon: 7.149, manual: true, slope: 9, aspect: 344 },
    { id: '06153400', name: 'Millefonts', elev: 2430, lat: 44.118333, lon: 7.192, slope: 7, aspect: 249 },
    { id: '04006400', name: 'La Foux d’Allos', elev: 1900, lat: 44.289833, lon: 6.561667, manual: true, slope: 18, aspect: 336 },
  ],
  bounds: [[6.80, 43.98], [7.10, 44.18]],
  // map labels (IGN geocoder positions, RGE ALTI elevations)
  places: [
    { name: 'Valberg', lat: 44.0968, lon: 6.9272, z: 1674, kind: 'village' },
    { name: 'Beuil', lat: 44.0956, lon: 6.9830, z: 1428, kind: 'village' },
    { name: 'Les Launes', lat: 44.0895, lon: 6.9673, z: 1540, kind: 'hamlet' },
    { name: 'Péone', lat: 44.1169, lon: 6.9073, z: 1170, kind: 'hamlet' },
    { name: 'Croix du Sapet', lat: 44.0884, lon: 6.9291, z: 1821, kind: 'peak' },
    { name: 'Tête du Sapet', lat: 44.0831, lon: 6.9306, z: 1851, kind: 'peak' },
    { name: 'Cime de Raton', lat: 44.0514, lon: 6.9432, z: 2064, kind: 'peak' },
    { name: 'Col de la Couillole', lat: 44.1002, lon: 7.0229, z: 1677, kind: 'peak' },
  ],
};

// Tabular API resources of Météo-France hourly data for département 06 (data.gouv.fr)
export const MF = {
  latest: '1eb49075-5855-4390-a23f-0ecae7113fbd', // HOR_departement_06_periode_2025-2026
  previous: 'ab53afc4-ad61-482b-a1ec-1f5f34df2930', // HOR_departement_06_periode_2020-2024
};

// Webcams: Trinum / Webcam-hd stills (as for La Clusaz), listed on valberg.com; `link` opens the Webcam-hd viewer.
// All three answered 200 with a capture of 8 Dec 2026. Left out: Beuil-Les Launes (valberg_launes.jpg, last image
// 26 Oct 2026). Camera elevations are not published.
const TRINUM = 'https://www.trinum.com/ibox/ftpcam/';
const VIEWER = 'https://app.webcam-hd.com/valberg/';
const VALBERG_CAMS = [
  { id: 'village', still: `${TRINUM}valberg_village.jpg`, link: `${VIEWER}valberg_village`, fr: 'Place du village', en: 'Village square', subFr: 'Valberg', subEn: 'Valberg' },
  { id: 'ancolies', still: `${TRINUM}valberg_ancolies.jpg`, link: `${VIEWER}ancolie`, fr: 'Ancolies', en: 'Ancolies', subFr: 'Valberg', subEn: 'Valberg' },
  { id: 'leysin', still: `${TRINUM}valberg_leysin.jpg`, link: `${VIEWER}leysin`, fr: 'Leysin', en: 'Leysin', subFr: 'Valberg', subEn: 'Valberg' },
];
export const cams = () => VALBERG_CAMS;
