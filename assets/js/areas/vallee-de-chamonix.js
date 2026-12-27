// Vallée de Chamonix (Mont-Blanc, Haute-Savoie): three villages with their own weather page (/chamonix/,
// /argentiere/, /les-houches/), one shared runs section (/vallee-de-chamonix/pistes/). Shared data in
// vallee-de-chamonix/data/; per-village files (climate.json, bulletin.json) in vallee-de-chamonix/data/<dataDir>.
// Separate ski areas linked by bus and train, not on skis: Brévent-Flégère (Chamonix), Grands Montets (Argentière),
// Balme (Le Tour / Vallorcine), Les Houches (Prarion, Bellevue, partly on the commune of Saint-Gervais), plus the small
// village slopes of Chamonix (Planards, Savoy). The Aiguille du Midi cable car serves no groomed run (the Vallée Blanche
// is off-piste) and is not counted as a top.
// Positions and elevations: IGN (geocoder, RGE ALTI, BD TOPO lifts with their 3D line); stations: Météo-France hourly
// data of département 74 (8 Dec 2026). Massif: Mont-Blanc (SAFRAN outlines, all three villages).
export const DOMAIN = { id: 'vallee-de-chamonix', name: 'Vallée de Chamonix', region: { fr: 'Mont-Blanc, Haute-Savoie', en: 'Mont-Blanc, Haute-Savoie' },
  at: { fr: 'dans la vallée de Chamonix', en: 'in the Chamonix valley' }, of: { fr: 'de la vallée de Chamonix', en: 'of the Chamonix valley' }, mapLabel: 'Relief de la vallée de Chamonix',
  credits: { fr: 'Webcams <a href="https://www.montblancnaturalresort.com/fr/webcam" target="_blank" rel="noopener">Compagnie du Mont-Blanc</a> (Skaping) · bulletin de la station <a href="https://www.chamonix.com/" target="_blank" rel="noopener">Lumiplan</a>',
    en: 'Webcams <a href="https://www.montblancnaturalresort.com/en/webcam" target="_blank" rel="noopener">Compagnie du Mont-Blanc</a> (Skaping) · resort report <a href="https://en.chamonix.com/" target="_blank" rel="noopener">Lumiplan</a>' },
  // ---- the box of the domain (lon/lat): map, IGN vectors, OpenStreetMap runs, Sentinel-2 snow ----
  // BD TOPO lifts: Les Houches (Plancert 6.729 E, Bellevue 45.874 N) to Vallorcine / Tête de Balme (46.043 N, 6.970 E).
  // The north-east corner (east of the Col de Balme, about 6.97-6.99 E north of 46.02 N) is Swiss (Trient valley): no
  // LiDAR and no runs there; the Swiss side of Balme is not part of the French ski area.
  bbox: { s: 45.86, w: 6.72, n: 46.05, e: 6.99 },
  snowAoi: [6.720, 45.860, 6.990, 46.050],
  // resort snow report: one Lumiplan bulletin for the whole valley (Chamonix 1,035 m, Aiguille du Midi, Montenvers,
  // Brévent, Flégère, Balme, Les Houches, Grands Montets)
  report: { source: 'lumiplan', station: 'chamonix' },
  // ---- runs pipeline (scripts/pistes/) ----
  runs: {
    // The box also catches the north edge of Saint-Gervais (Évasion Mont-Blanc, Chattrix lift, south-west corner):
    // removed by its OSM ski-area outline.
    // The west half of the box (north of Les Houches) also catches Plaine-Joux (Passy) and the Grand Massif (Flaine,
    // Samoëns, Sixt): their OSM outlines are cut by name; DROP removes the Sixt ways no outline covers (Planay,
    // Nant Sec). Rule (11 Dec 2026): nothing of the valley lies wholly west of 6.80 E and north of 45.93 N; Les Houches
    // (south of 45.93 N) and Brévent (east of 6.82 E) are outside that corner.
    KEEP: {},
    OTHER_AREAS: /saint.gervais|evasion|meg[eè]ve|contamines|trient|vall[eé]e du trient|plaine.joux|flaine|grand massif|^villages$/i,
    DROP: [{ w: 6.5, s: 45.93, e: 6.80, n: 46.2 }],
    EXCLUDE_NAMES: /^$/,
    // Sectors: a run belongs to the sector whose reference point is nearest to the run's bottom half.
    // `village` = the bottom of the sector's main lift (IGN BD TOPO), used for "top to village" routes.
    RESORTS: [
      { id: 'brevent', name: 'Brévent', ref: [6.850, 45.940], village: [6.8631, 45.9241] },
      { id: 'flegere', name: 'La Flégère', ref: [6.884, 45.962], village: [6.8853, 45.9418] },
      { id: 'chamonix', name: 'Chamonix (Planards, Savoy)', ref: [6.872, 45.925], village: [6.8804, 45.9250] },
      { id: 'grands-montets', name: 'Grands Montets', ref: [6.940, 45.964], village: [6.9267, 45.9785] },
      { id: 'balme', name: 'Le Tour – Balme', ref: [6.957, 46.016], village: [6.9475, 46.0042] },
      { id: 'vallorcine', name: 'Vallorcine', ref: [6.942, 46.034], village: [6.9333, 46.0334] },
      { id: 'les-houches', name: 'Les Houches', ref: [6.768, 45.882], village: [6.7815, 45.8946] },
    ],
    // official run list: NO Lumiplan interactive map found for the valley (8 Dec 2026: Chamonix, chamonix,
    // Chamonix-Mont-Blanc, Vallee-de-Chamonix, Les-Houches, Grands-Montets, Brevent-Flegere, Chamonix-Balme… all
    // unknown). The map "Balme" exists but is a test map (Balme names mixed with Les Menuires runs and a Les Arcs
    // webcam): kept as a placeholder only; min set above its 98 runs so fetch-official fails and keeps no list.
    OFFICIAL: null, // no Lumiplan interactive map for the Chamonix valley (checked 8 Dec 2026; 'Balme' is a test map): OpenStreetMap alone
    MELT_POINT: [6.90, 45.96],
  },
  // ---- runs app (assets/pistes/): opening view, official map, texts. `unit`: 'sector' or 'resort' (villages) ----
  runsApp: {
    unit: 'sector', center: [6.865, 45.955], zoom: 11.2,
    official: { url: 'https://www.montblancnaturalresort.com/fr', host: 'montblancnaturalresort.com', of: { fr: 'de la Compagnie du Mont-Blanc', en: 'Compagnie du Mont-Blanc' } },
    short: { chamonix: 'Chamonix', 'grands-montets': 'Grands Montets', balme: 'Balme', 'les-houches': 'Les Houches' },
    kicker: { fr: 'La vallée de Chamonix en chiffres', en: 'The Chamonix valley in numbers' },
    lead: { fr: 'Longueur, dénivelé, pente, soleil, neige : chaque piste de la vallée de Chamonix, des Houches à Vallorcine, calculée à partir du relief LiDAR de l’IGN et de la carte OpenStreetMap. Touchez une piste sur la carte pour ouvrir sa fiche.',
      en: 'Length, drop, slope, sun, snow: every run of the Chamonix valley, from Les Houches to Vallorcine, computed from the IGN LiDAR terrain and the OpenStreetMap map. Tap a run on the map to open its card.' },
    unitsNote: { fr: 'reliés par navettes et train', en: 'linked by bus and train' },
    weather: { fr: 'Neige & météo dans la vallée de Chamonix', en: 'Snow & weather in the Chamonix valley' },
    calib: { fr: 'calée sur Les Sybelles (même méthode)', en: 'calibrated on Les Sybelles (same method)' },
  },
};

// Météo-France avalanche bulletin (BERA): the whole valley is in massif Mont-Blanc; the danger level is relayed by the
// valley's Lumiplan bulletin (data/resort.json).
const MONT_BLANC = { fr: 'massif du Mont-Blanc', en: 'Mont-Blanc massif', pick: 'Mont-Blanc', url: 'https://meteofrance.com/meteo-montagne/mont-blanc' };

// Météo-France stations (département 74). nivo: manual snow observations on the ski areas, La Flégère (1,850 m) and
// Lognan (Grands Montets, 1,970 m), both reporting this season (last 7 Dec 2026); Les Houches has none: it takes
// La Flégère (its ski area, 1,000-1,900 m, is closer to La Flégère's height than to Chamonix-Obs, 1,043 m).
// auto: automatic hourly stations: Chamonix (1,042 m) and Le Tour (1,500 m) measure snow depth; Les Houches (1,004 m)
// measures temperature and precipitation only.
const st = (id, name, elev, lat, lon, kind, at, of, short) => ({ id, name, short: short || name, elev, lat, lon, kind, at, of });
const NIVO_FLEGERE = st('74056417', 'La Flégère', 1850, 45.9625, 6.889167, 'nivo', { fr: 'à la Flégère', en: 'at La Flégère' }, { fr: 'de la Flégère', en: 'of La Flégère' }, 'Flégère');
const NIVO_LOGNAN = st('74056416', 'Lognan', 1970, 45.968333, 6.942833, 'nivo', { fr: 'à Lognan', en: 'at Lognan' }, { fr: 'de Lognan', en: 'of Lognan' });
const AUTO_CHAMONIX = st('74056001', 'Chamonix', 1042, 45.9295, 6.8775, 'auto', { fr: 'à Chamonix', en: 'at Chamonix' }, { fr: 'de Chamonix', en: 'of Chamonix' });
const AUTO_TOUR = st('74056005', 'Le Tour', 1500, 46.003833, 6.9485, 'auto', { fr: 'au Tour', en: 'at Le Tour' }, { fr: 'du Tour', en: 'of Le Tour' });
const AUTO_HOUCHES = st('74143003', 'Les Houches', 1004, 45.8925, 6.800667, 'auto', { fr: 'aux Houches', en: 'at Les Houches' }, { fr: 'des Houches', en: 'of Les Houches' });

const village = (o, nivo, auto) => ({ ...o, nivo, auto, stations: [nivo, auto], ava: MONT_BLANC, avaMassif: 'Mont-Blanc' });
export const RESORTS = {
  chamonix: village({
    id: 'chamonix', name: 'Chamonix', app: 'Chamonix Météo',
    at: { fr: 'à Chamonix', en: 'at Chamonix' }, of: { fr: 'de Chamonix', en: 'of Chamonix' },
    // town centre (IGN, RGE ALTI 1,058 m; "1,035 m" in the bulletin). Top: Le Brévent (top of the Brévent cable car,
    // BD TOPO 2,514 m; 2,525 m in the bulletin). The Aiguille du Midi (3,842 m) serves no run.
    lat: 45.9216, lon: 6.8651, elev: 1058,
    base: { z: 1058, name: 'Chamonix' },
    top: { z: 2514, at: [45.9338, 6.8375], name: 'Le Brévent', short: 'Brévent' },
    low: { z: 1058, name: 'Chamonix' },
    levels: [
      { z: 1058, fr: 'Chamonix', en: 'Chamonix' },
      { z: 1905, fr: 'La Flégère', en: 'La Flégère' },
      { z: 2023, fr: 'Planpraz', en: 'Planpraz' },
      { z: 2406, fr: "L'Index", en: "L'Index" },
      { z: 2514, fr: 'Le Brévent', en: 'Le Brévent' },
    ],
    map: { center: [6.8650, 45.9420], zoom: 12.4 },
    resortPage: { fr: 'https://www.chamonix.com/', en: 'https://en.chamonix.com/' },
    camsPage: 'https://www.montblancnaturalresort.com/fr/webcam',
    dataDir: '',
  }, NIVO_FLEGERE, AUTO_CHAMONIX),
  argentiere: village({
    id: 'argentiere', name: 'Argentière', app: 'Argentière Météo',
    at: { fr: 'à Argentière', en: 'at Argentière' }, of: { fr: "d'Argentière", en: 'of Argentière' },
    // village (IGN, RGE ALTI 1,253 m), at the bottom of the Grands Montets lifts (Lognan cable car, Plan Joran gondola,
    // BD TOPO 1,248-1,249 m). Top: Bochard (top of the Bochard gondola, BD TOPO 2,770 m; "Grands Montets 2,765 m" in the
    // bulletin). The Aiguille des Grands Montets cable car (3,277 m in BD TOPO) is not in the bulletin's lift list.
    // Le Tour - Balme (Charamillon, 1,499 m, to 2,258 m) is the other ski area of the village.
    lat: 45.9840, lon: 6.9269, elev: 1253,
    base: { z: 1253, name: 'Argentière' },
    top: { z: 2765, at: [45.9481, 6.9451], name: 'Bochard', short: 'Bochard' },
    low: { z: 1248, name: 'Argentière' },
    levels: [
      { z: 1253, fr: 'Argentière', en: 'Argentière' },
      { z: 1499, fr: 'Le Tour', en: 'Le Tour' },
      { z: 1984, fr: 'Lognan', en: 'Lognan' },
      { z: 2258, fr: 'Tête de Balme', en: 'Tête de Balme' },
      { z: 2765, fr: 'Bochard', en: 'Bochard' },
    ],
    map: { center: [6.9450, 45.9930], zoom: 12.2 },
    resortPage: { fr: 'https://www.chamonix.com/la-vallee/les-stations-villages/argentiere', en: 'https://en.chamonix.com/' },
    camsPage: 'https://www.montblancnaturalresort.com/fr/webcam',
    dataDir: 'argentiere/',
  }, NIVO_LOGNAN, AUTO_TOUR),
  'les-houches': village({
    id: 'les-houches', name: 'Les Houches', app: 'Les Houches Météo',
    at: { fr: 'aux Houches', en: 'at Les Houches' }, of: { fr: 'des Houches', en: 'of Les Houches' },
    // bottom of the Prarion gondola (RGE ALTI 1,013 m; BD TOPO 1,019 m). Top: Le Prarion (top of the Voza-Prarion
    // chairlift, BD TOPO 1,893 m; "1,900 m" in the bulletin).
    lat: 45.8946, lon: 6.7815, elev: 1013,
    base: { z: 1013, name: 'Les Houches' },
    top: { z: 1893, at: [45.8808, 6.7501], name: 'Le Prarion', short: 'Prarion' },
    low: { z: 1007, name: 'Les Houches' }, // bottom of the Bellevue cable car (BD TOPO)
    levels: [
      { z: 1013, fr: 'Les Houches', en: 'Les Houches' },
      { z: 1654, fr: 'Col de Voza', en: 'Col de Voza' },
      { z: 1803, fr: 'Bellevue', en: 'Bellevue' },
      { z: 1893, fr: 'Le Prarion', en: 'Le Prarion' },
    ],
    map: { center: [6.7700, 45.8850], zoom: 12.8 },
    resortPage: { fr: 'https://www.chamonix.com/la-vallee/les-stations-villages/les-houches', en: 'https://en.chamonix.com/' },
    camsPage: 'https://www.montblancnaturalresort.com/fr/webcam',
    dataDir: 'les-houches/',
  }, NIVO_FLEGERE, AUTO_HOUCHES),
};

export const COMMON = {
  nivo: NIVO_FLEGERE, auto: AUTO_CHAMONIX,
  stations: [NIVO_FLEGERE, AUTO_CHAMONIX],
  // Météo-France stations measuring snow depth in the valley, used to calibrate the snow-on-the-ground map; slope (°)
  // and aspect (direction faced, ° from N) from IGN RGE ALTI over ±50 m. Le Tour Balme (2,196 m) last reported on
  // 11 Apr 2026 (seasonal). Couvercle (2,758 m) is a high glacier-side site above the Mer de Glace (22° slope).
  snowStations: [
    { id: '74056417', name: 'La Flégère', elev: 1850, lat: 45.9625, lon: 6.889167, manual: true, slope: 8, aspect: 42 },
    { id: '74056416', name: 'Lognan', elev: 1970, lat: 45.968333, lon: 6.942833, manual: true, slope: 11, aspect: 265 },
    { id: '74056418', name: 'Le Tour Balme', elev: 2196, lat: 46.020833, lon: 6.970833, manual: true, slope: 11, aspect: 291 },
    { id: '74056400', name: 'Chamonix-Obs', elev: 1043, lat: 45.923333, lon: 6.867333, manual: true, slope: 7, aspect: 108 },
    { id: '74056001', name: 'Chamonix', elev: 1042, lat: 45.9295, lon: 6.8775, slope: 1, aspect: 185 },
    { id: '74056005', name: 'Le Tour', elev: 1500, lat: 46.003833, lon: 6.9485, slope: 8, aspect: 260 },
    { id: '74290003', name: 'Vallorcine', elev: 1326, lat: 46.020333, lon: 6.919167, slope: 4, aspect: 20 },
    { id: '74056405', name: 'Aiguilles Rouges', elev: 2365, lat: 45.986333, lon: 6.896833, slope: 19, aspect: 126 },
    { id: '74056421', name: 'Couvercle', elev: 2758, lat: 45.909667, lon: 6.958833, slope: 22, aspect: 223 },
  ],
  bounds: [[6.62, 45.80], [7.08, 46.10]],
  // map labels (IGN geocoder positions, RGE ALTI elevations; lift ends from IGN BD TOPO)
  places: [
    { name: 'Chamonix', lat: 45.9216, lon: 6.8651, z: 1058, kind: 'village' },
    { name: 'Argentière', lat: 45.9840, lon: 6.9269, z: 1253, kind: 'village' },
    { name: 'Les Houches', lat: 45.8946, lon: 6.7815, z: 1013, kind: 'village' },
    { name: 'Les Praz de Chamonix', lat: 45.9405, lon: 6.8864, z: 1061, kind: 'hamlet' },
    { name: 'Le Tour', lat: 46.0023, lon: 6.9462, z: 1468, kind: 'hamlet' },
    { name: 'Vallorcine', lat: 46.0282, lon: 6.9258, z: 1307, kind: 'hamlet' },
    { name: 'Planpraz', lat: 45.9369, lon: 6.8474, z: 2096, kind: 'hamlet' },
    { name: 'Col de Voza', lat: 45.8767, lon: 6.7623, z: 1659, kind: 'hamlet' },
    { name: 'Le Brévent', lat: 45.9338, lon: 6.8375, z: 2506, kind: 'peak' },
    { name: 'Index de la Glière', lat: 45.9674, lon: 6.8694, z: 2490, kind: 'peak' },
    { name: 'Croix de Lognan', lat: 45.9682, lon: 6.9432, z: 1969, kind: 'peak' },
    { name: 'Aiguilles des Grands Montets', lat: 45.9483, lon: 6.9606, z: 3257, kind: 'peak' },
    { name: 'Col de Balme', lat: 46.0276, lon: 6.9693, z: 2190, kind: 'peak' },
    { name: 'Tête de Balme', lat: 46.0310, lon: 6.9665, z: 2318, kind: 'peak' },
    { name: 'Le Prarion', lat: 45.8941, lon: 6.7505, z: 1963, kind: 'peak' },
    { name: 'Le Montenvers', lat: 45.9308, lon: 6.9130, z: 2041, kind: 'peak' },
    { name: 'Aiguille du Midi', lat: 45.8785, lon: 6.8883, z: 3750, kind: 'peak' },
  ],
};

// Tabular API resources of Météo-France hourly data for département 74 (data.gouv.fr)
export const MF = {
  latest: 'ecc5739f-2e98-4600-a1c4-79e05a7991c9', // HOR_departement_74_periode_2025-2026
  previous: '1932d367-8922-4eab-9faa-439ab4947753', // HOR_departement_74_periode_2020-2024
};

// Webcams: Skaping panoramas of the Compagnie du Mont-Blanc and Chamonix Nordique, a still every 10 minutes (Paris
// time, minute 0) in the public archive (path); `page` (Skaping viewer) opens as the live view. Probed 8 Dec 2026.
const SK = 'https://www.skaping.com/';
const sk = (id, page, path, fr, en, subFr, subEn) => ({ id, page: SK + page, path, step: 10, offset: 0, fr, en, subFr, subEn });
const MIDI = sk('aiguille-du-midi', 'chamonix/aiguille-du-midi', 'chamonix/aiguille-du-midi', 'Aiguille du Midi', 'Aiguille du Midi', 'Haute montagne · 3 842 m', 'High mountain · 3,842 m');
const CHAMONIX_CAMS = [
  sk('plan-praz', 'chamonix/plan-praz', 'chamonix/plan-praz', 'Planpraz', 'Planpraz', 'Brévent · 2 020 m', 'Brévent · 2,020 m'),
  sk('brevent', 'chamonix/brevent', 'chamonix/brevent', 'Le Brévent', 'Le Brévent', 'Sommet · 2 525 m', 'Top · 2,525 m'),
  sk('flegere', 'chamonix-flegere-G1', 'chamonix-flegere-G1', 'La Flégère', 'La Flégère', 'Flégère · sur les pistes', 'Flégère · on the slopes'),
  sk('montenvers', 'chamonix/montenvers/', 'chamonix/montenvers/panoramique', 'Montenvers', 'Montenvers', 'Mer de Glace · 1 913 m', 'Mer de Glace · 1,913 m'),
  MIDI,
];
const ARGENTIERE_CAMS = [
  sk('argentiere', 'chamonix/argentiere', 'chamonix-nordique/argentiere', 'Argentière', 'Argentière', 'Village · 1 250 m', 'Village · 1,250 m'),
  sk('lognan', 'chamonix/plateau-de-lognan', 'chamonix/plateau-de-lognan', 'Plateau de Lognan', 'Plateau de Lognan', 'Grands Montets · 1 970 m', 'Grands Montets · 1,970 m'),
  sk('charamillon', 'chamonix/balme/charamillon', 'chamonix/balme/charamillon', 'Charamillon', 'Charamillon', 'Le Tour – Balme', 'Le Tour – Balme'),
  sk('tete-de-balme', 'chamonix/tete-de-balme', 'chamonix/tete-de-balme', 'Tête de Balme', 'Tête de Balme', 'Balme · vers Vallorcine', 'Balme · towards Vallorcine'),
];
const HOUCHES_CAMS = [
  sk('prarion', 'les-houches/prarion', 'les-houches/prarion', 'Le Prarion', 'Le Prarion', 'Les Houches · sommet du domaine', 'Les Houches · top of the ski area'),
  sk('vallee', 'chamonix/les-houches', 'chamonix/les-houches', 'Les Houches', 'Les Houches', 'Vers la vallée de Chamonix', 'Towards the Chamonix valley'),
  MIDI,
];
export const cams = id => ({ argentiere: ARGENTIERE_CAMS, 'les-houches': HOUCHES_CAMS }[id] || CHAMONIX_CAMS);
