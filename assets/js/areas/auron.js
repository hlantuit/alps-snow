// Auron (Haute-Tinée, Alpes-Maritimes): one village, which is also its own domain (/auron/, /auron/pistes/). The ski
// area is linked to Saint-Étienne-de-Tinée (1,150 m) by the Pinatelle gondola; four sectors: Las Donnas, Sauma Longue,
// Demandols (Chalvet, Butières) and Lieuson. Positions and elevations: IGN (geocoder, BD TOPO lifts, RGE ALTI);
// stations: Météo-France hourly data of départements 06 and 04 (8 Dec 2026).
export const DOMAIN = { id: 'auron', name: 'Auron', region: { fr: 'Mercantour, Alpes-Maritimes', en: 'Mercantour, Alpes-Maritimes' },
  at: { fr: 'à Auron', en: 'at Auron' }, of: { fr: "d'Auron", en: 'of Auron' }, mapLabel: 'Relief de la Haute-Tinée',
  credits: { fr: 'Webcams <a href="https://www.stationsnicecotedazur.com/fr/webcam/auron/" target="_blank" rel="noopener">Stations Nice Côte d’Azur</a> (Trinum / Webcam-hd)',
    en: 'Webcams <a href="https://www.stationsnicecotedazur.com/fr/webcam/auron/" target="_blank" rel="noopener">Stations Nice Côte d’Azur</a> (Trinum / Webcam-hd)' },
  // ---- the box of the domain (lon/lat): map, IGN vectors, OpenStreetMap runs, Sentinel-2 snow ----
  // Saint-Étienne-de-Tinée (north) to the Dôme / Haute Plane (south), Demandols (west) to the Tinée (east)
  bbox: { s: 44.18, w: 6.84, n: 44.27, e: 6.97 },
  snowAoi: [6.840, 44.180, 6.970, 44.270], // W, S, E, N of the Sentinel-2 snow cover (default: bbox)
  // No resort report: no Lumiplan bulletin answers for Auron (slugs auron, Auron, auron-station, auron-1600,
  // saint-etienne-de-tinee … all "Bulletin indisponible", 8 Dec 2026), and hiver.auron.com / stationsnicecotedazur.com
  // embed none.
  // ---- runs pipeline (scripts/pistes/) ----
  runs: {
    // No other ski area in the box (Valberg and Isola 2000 are outside it); the regex is a safeguard.
    KEEP: {},
    OTHER_AREAS: /valberg|isola|dalmas/i,
    EXCLUDE_NAMES: /^$/,
    // Sectors: a run belongs to the sector whose reference point is nearest to the run's bottom half. `village` = the
    // bottom station used for "top to village" routes (IGN BD TOPO lift ends).
    RESORTS: [
      { id: 'las-donnas', name: 'Las Donnas', ref: [6.920, 44.212], village: [6.9297, 44.2198] },
      { id: 'sauma-longue', name: 'Sauma Longue', ref: [6.903, 44.217], village: [6.9297, 44.2198] },
      { id: 'demandols', name: 'Demandols', ref: [6.887, 44.233], village: [6.9297, 44.2198] },
      // Lieuson: `village` is the top of the Pinatelle gondola (1,760 m); whether a run goes down to
      // Saint-Étienne-de-Tinée was not checked
      { id: 'lieuson', name: 'Lieuson', ref: [6.905, 44.242], village: [6.9089, 44.2469] },
    ],
    // UNCERTAIN: no Lumiplan interactive map found for Auron (names Auron, auron, AURON,
    // Auron-Saint-Etienne-de-Tinee: NOT_FOUND, 8 Dec 2026). 'auron' is a placeholder; the resort lists 43 runs
    // (8 black, 16 red, 16 blue, 3 green, stationsnicecotedazur.com), min = ~70 %.
    OFFICIAL: null, // no Lumiplan interactive map exists for Auron (checked 8 Dec 2026): OpenStreetMap alone
    MELT_POINT: [6.91, 44.22],
  },
  // ---- runs app (assets/pistes/): opening view, official map, texts. `unit`: 'sector' or 'resort' (villages) ----
  runsApp: {
    unit: 'sector', center: [6.905, 44.225], zoom: 12.6,
    official: { open: 'https://hiver.auron.com/bulletin-des-pistes/', url: 'https://hiver.auron.com/domaine-skiable/', host: 'hiver.auron.com', of: { fr: "d'Auron", en: 'Auron' } },
    kicker: { fr: 'Auron en chiffres', en: 'Auron in numbers' },
    lead: { fr: 'Longueur, dénivelé, pente, soleil, neige : chaque piste d’Auron, de Las Donnas à Lieuson, calculée à partir du relief LiDAR de l’IGN et de la carte OpenStreetMap. Touchez une piste sur la carte pour ouvrir sa fiche.',
      en: 'Length, drop, slope, sun, snow: every run of Auron, from Las Donnas to Lieuson, computed from the IGN LiDAR terrain and the OpenStreetMap map. Tap a run on the map to open its card.' },
    unitsNote: { fr: 'Auron et Saint-Étienne-de-Tinée', en: 'Auron and Saint-Étienne-de-Tinée' },
    weather: { fr: 'Neige & météo à Auron', en: 'Snow & weather at Auron' },
    calib: { fr: 'calée sur Les Sybelles (même méthode)', en: 'calibrated on Les Sybelles (same method)' },
  },
};

// Météo-France stations (département 06). nivo: Auron's manual snow observations (06 UTC) in the ski season, at 1,910 m
// on the Las Donnas side (last report of 2025-26: 25 Mar 2026; none yet this season on 8 Dec 2026).
// auto: the nearest automatic station measuring temperature and snow depth every hour is Péone (Valberg, 1,784 m,
// 13 km south, across the Mont Mounier ridge, in the same avalanche massif). Saint-Étienne-de-Tinée (06120004,
// 1,150 m, 4 km) is nearer but measures no snow; Isola 2000 (06073005, 1,912 m) is 18 km east.
const NIVO = { id: '06120400', name: 'Auron', short: 'Auron', elev: 1910, lat: 44.215333, lon: 6.9135, kind: 'nivo',
  at: { fr: 'à Auron', en: 'at Auron' }, of: { fr: "d'Auron", en: 'of Auron' } };
const AUTO = { id: '06094002', name: 'Péone', short: 'Péone', elev: 1784, lat: 44.099667, lon: 6.930833, km: 13, kind: 'auto',
  at: { fr: 'à Péone', en: 'at Péone' }, of: { fr: 'de Péone', en: 'of Péone' } };

export const RESORTS = {
  auron: {
    id: 'auron', name: 'Auron', app: 'Auron Météo',
    at: { fr: 'à Auron', en: 'at Auron' }, of: { fr: "d'Auron", en: 'of Auron' },
    region: { fr: 'Mercantour, Alpes-Maritimes', en: 'Mercantour, Alpes-Maritimes' },
    // Front de neige: bottom of the Blainon chairlift and Las Donnas cable car (IGN BD TOPO, RGE ALTI 1,611 m)
    lat: 44.2198, lon: 6.9297, elev: 1610,
    base: { z: 1610, name: 'Auron' },
    // Highest lift-served point: top of the Dôme chairlift (IGN BD TOPO lift end, RGE ALTI 2,444 m); Haute Plane
    // chairlift tops at 2,425 m, Les Abris at 2,407 m
    top: { z: 2444, at: [44.2126, 6.8984], name: 'Le Dôme', short: 'Le Dôme' },
    low: { z: 1150, name: 'Saint-Étienne-de-Tinée' },
    levels: [
      { z: 1150, fr: 'Saint-Étienne-de-Tinée', en: 'Saint-Étienne-de-Tinée' },
      { z: 1610, fr: 'Auron', en: 'Auron' },
      { z: 1760, fr: 'Lieuson', en: 'Lieuson' },
      { z: 2250, fr: 'Las Donnas', en: 'Las Donnas' },
      { z: 2444, fr: 'Le Dôme', en: 'Le Dôme' },
    ],
    // the whole lift-served area, Demandols (west) to Auron (east), Lieuson (north)
    map: { center: [6.905, 44.225], zoom: 12.6 },
    resortPage: { fr: 'https://hiver.auron.com/', en: 'https://hiver.auron.com/' },
    camsPage: 'https://www.stationsnicecotedazur.com/fr/webcam/auron/',
    // Météo-France avalanche bulletin (BERA): Météo-France puts its Auron point in massif Haut-Var Haut-Verdon (OPP22,
    // meteofrance.com/meteo-montagne/auron/061201), not Mercantour (OPP23, Isola 2000)
    ava: { fr: 'massif Haut-Var Haut-Verdon', en: 'Haut-Var Haut-Verdon massif', pick: 'Haut-Var Haut-Verdon', url: 'https://meteofrance.com/meteo-montagne/haut-var-haut-verdon' },
    avaMassif: 'Haut-Var Haut-Verdon',
    dataDir: '',
  },
};

export const COMMON = {
  nivo: NIVO, auto: AUTO,
  stations: [NIVO, AUTO],
  // Météo-France stations measuring snow depth in and around the Haute-Tinée (within ~18 km), used to calibrate the
  // snow-on-the-ground model; slope (°) and aspect (direction faced, ° from N) from IGN RGE ALTI over ±50 m.
  // Isola 2000 manual (06073405) is listed by Météo-France at the same position as the automatic station.
  snowStations: [
    { id: '06120400', name: 'Auron', elev: 1910, lat: 44.215333, lon: 6.9135, manual: true, slope: 9, aspect: 18 },
    { id: '06094002', name: 'Péone', elev: 1784, lat: 44.099667, lon: 6.930833, slope: 7, aspect: 180 },
    { id: '06094400', name: 'Valberg', elev: 1630, lat: 44.087, lon: 6.941333, manual: true, slope: 17, aspect: 26 },
    { id: '06073005', name: 'Isola 2000 (auto)', elev: 1912, lat: 44.1895, lon: 7.149, slope: 9, aspect: 344 },
    { id: '06073405', name: 'Isola 2000', elev: 1912, lat: 44.1895, lon: 7.149, manual: true, slope: 9, aspect: 344 },
    { id: '06153400', name: 'Millefonts', elev: 2430, lat: 44.118333, lon: 7.192, slope: 7, aspect: 249 },
    { id: '04096401', name: 'Restefond', elev: 2550, lat: 44.34, lon: 6.8, slope: 16, aspect: 278 },
  ],
  bounds: [[6.74, 44.10], [7.07, 44.34]],
  // map labels (IGN geocoder positions, RGE ALTI elevations)
  places: [
    { name: 'Auron', lat: 44.2274, lon: 6.9306, z: 1612, kind: 'village' },
    { name: 'Saint-Étienne-de-Tinée', lat: 44.2564, lon: 6.9253, z: 1149, kind: 'hamlet' },
    { name: 'Lieuson', lat: 44.2486, lon: 6.9066, z: 1689, kind: 'hamlet' },
    { name: 'Demandols', lat: 44.2370, lon: 6.8709, z: 1592, kind: 'hamlet' },
    { name: 'Chalvet Sud', lat: 44.2301, lon: 6.8908, z: 2082, kind: 'hamlet' },
    { name: 'Chastellares', lat: 44.2233, lon: 6.9259, z: 1685, kind: 'hamlet' },
    { name: 'Las Donnas', lat: 44.2042, lon: 6.9091, z: 2472, kind: 'peak' },
    { name: 'Cime de la Bercha', lat: 44.2361, lon: 6.9085, z: 2159, kind: 'peak' },
    { name: 'Cime de la Pinatella', lat: 44.2489, lon: 6.9102, z: 1802, kind: 'peak' },
    { name: 'Mont Mounier', lat: 44.1542, lon: 6.9717, z: 2814, kind: 'peak' },
  ],
};

// Tabular API resources of Météo-France hourly data for département 06 (data.gouv.fr)
export const MF = {
  latest: '1eb49075-5855-4390-a23f-0ecae7113fbd', // HOR_departement_06_periode_2025-2026
  previous: 'ab53afc4-ad61-482b-a1ec-1f5f34df2930', // HOR_departement_06_periode_2020-2024
};

// Webcams: Trinum / Webcam-hd stills (as for La Clusaz), listed on stationsnicecotedazur.com/fr/webcam/auron/; `link`
// opens the Webcam-hd viewer. All four answered 200 with a capture of 8 Dec 2026. Left out: the Dôme camera
// (auron_cime-de-chevalet.jpg, last image 21 Apr 2026). Camera elevations are not published.
const TRINUM = 'https://www.trinum.com/ibox/ftpcam/';
const VIEWER = 'https://app.webcam-hd.com/auron/';
const AURON_CAMS = [
  { id: 'village', still: `${TRINUM}auron_village.jpg`, link: `${VIEWER}village`, fr: 'Village', en: 'Village', subFr: 'Auron', subEn: 'Auron' },
  { id: 'las-donnas', still: `${TRINUM}auron_depart-las-donnas.jpg`, link: `${VIEWER}las-donnas`, fr: 'Chastellares', en: 'Chastellares', subFr: 'Départ de Las Donnas', subEn: 'Las Donnas lift station' },
  { id: 'blainon', still: `${TRINUM}auron_blainon.jpg`, link: `${VIEWER}blainon`, fr: 'Blainon', en: 'Blainon', subFr: 'Auron · sur les pistes', subEn: 'Auron · on the slopes' },
  { id: 'berchia', still: `${TRINUM}auron_berchia.jpg`, link: `${VIEWER}berchia`, fr: 'Berchia', en: 'Berchia', subFr: 'Auron · sur les pistes', subEn: 'Auron · on the slopes' },
];
export const cams = () => AURON_CAMS;
