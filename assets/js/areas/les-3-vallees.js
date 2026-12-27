// Les 3 Vallées (Tarentaise, Savoie): four villages with their own weather page (/courchevel/, /meribel/,
// /les-menuires/, /val-thorens/), one shared runs section (/les-3-vallees/pistes/). Shared data in les-3-vallees/data/;
// per-village files (climate.json, bulletin.json, resort.json) in les-3-vallees/data/<dataDir>.
// Each village has its own Météo-France stations and its own Lumiplan resort bulletin. Positions and elevations: IGN
// (geocoder, RGE ALTI); stations: Météo-France hourly data of département 73 (8 Dec 2026).
export const DOMAIN = { id: 'les-3-vallees', name: 'Les 3 Vallées', region: { fr: 'Tarentaise, Savoie', en: 'Tarentaise, Savoie' },
  at: { fr: 'aux 3 Vallées', en: 'in Les 3 Vallées' }, of: { fr: 'des 3 Vallées', en: 'of Les 3 Vallées' }, mapLabel: 'Relief des 3 Vallées',
  credits: { fr: 'Webcams <a href="https://www.skaping.com/courchevel/saulire" target="_blank" rel="noopener">Skaping</a>, <a href="https://www.meribel.net/webcams/" target="_blank" rel="noopener">Méribel</a> (Trinum / Webcam-hd) · bulletins des stations Lumiplan',
    en: 'Webcams <a href="https://www.skaping.com/courchevel/saulire" target="_blank" rel="noopener">Skaping</a>, <a href="https://www.meribel.net/webcams/" target="_blank" rel="noopener">Méribel</a> (Trinum / Webcam-hd) · resort reports Lumiplan' },
  // ---- the box of the domain (lon/lat): map, IGN vectors, OpenStreetMap runs, Sentinel-2 snow ----
  // Brides-les-Bains (north) to Orelle (south), Saint-Martin-de-Belleville (west) to Courchevel (east)
  bbox: { s: 45.20, w: 6.47, n: 45.46, e: 6.70 },
  snowAoi: [6.470, 45.200, 6.700, 45.460],
  // no domain report: each village has its own Lumiplan bulletin (RESORTS[…].report)
  // ---- runs pipeline (scripts/pistes/) ----
  runs: {
    CHAIN: ["Plein Sud|blue", "Bouc Blanc|red", "Crêtes|blue", "Lanches|red", "Lapin|blue", "Forêt|green", "Ours|blue", "Bouvreuil Bleue|blue"],
    // The box touches Valmorel (west), La Plagne / Champagny (north-east) and Pralognan (east): removed by their OSM
    // ski-area outlines (landuse=winter_sports).
    KEEP: {},
    OTHER_AREAS: /valmorel|plagne|paradiski|champagny|pralognan/i,
    EXCLUDE_NAMES: /^$/,
    // Resorts: a run belongs to the resort whose reference point is nearest to the run's bottom half.
    // `village` = the front de neige used for "top to village" routes.
    RESORTS: [
      { id: 'courchevel', name: 'Courchevel', ref: [6.635, 45.405], village: [6.6328, 45.4151] },
      { id: 'la-tania', name: 'La Tania', ref: [6.596, 45.424], village: [6.5961, 45.4309] },
      { id: 'meribel', name: 'Méribel', ref: [6.568, 45.385], village: [6.5685, 45.3901] },
      { id: 'mottaret', name: 'Méribel-Mottaret', ref: [6.588, 45.363], village: [6.5773, 45.3731] },
      { id: 'saint-martin', name: 'Saint-Martin-de-Belleville', ref: [6.505, 45.370], village: [6.5041, 45.3788] },
      { id: 'les-menuires', name: 'Les Menuires', ref: [6.535, 45.315], village: [6.5376, 45.3237] },
      { id: 'val-thorens', name: 'Val Thorens', ref: [6.580, 45.288], village: [6.5772, 45.2972] },
      { id: 'orelle', name: 'Orelle', ref: [6.565, 45.245], village: [6.5572, 45.2257] },
    ],
    // official run list: the Lumiplan interactive map of Les 3 Vallées (names, colours; no GPS lines)
    OFFICIAL: { map: 'les-3-vallees', min: 250, source: 'https://www.les3vallees.com/ (Lumiplan)' },
    MELT_POINT: [6.58, 45.33],
  },
  // ---- runs app (assets/pistes/): opening view, official map, texts. `unit`: 'sector' or 'resort' (villages) ----
  runsApp: {
    unit: 'resort', center: [6.575, 45.335], zoom: 11.2,
    official: { url: 'https://www.les3vallees.com/', host: 'les3vallees.com', of: { fr: 'des 3 Vallées', en: 'Les 3 Vallées' } },
    short: { mottaret: 'Mottaret', 'saint-martin': 'St-Martin', 'les-menuires': 'Les Menuires', 'val-thorens': 'Val Thorens' },
    kicker: { fr: 'Les 3 Vallées en chiffres', en: 'Les 3 Vallées in numbers' },
    lead: { fr: 'Longueur, dénivelé, pente, soleil, neige : chaque piste des 3 Vallées, de Courchevel à Orelle, calculée à partir du relief LiDAR de l’IGN et de la carte OpenStreetMap. Touchez une piste sur la carte pour ouvrir sa fiche.',
      en: 'Length, drop, slope, sun, snow: every run of Les 3 Vallées, from Courchevel to Orelle, computed from the IGN LiDAR terrain and the OpenStreetMap map. Tap a run on the map to open its card.' },
    unitsNote: { fr: 'reliées skis aux pieds', en: 'linked on skis' },
    weather: { fr: 'Neige & météo aux 3 Vallées', en: 'Snow & weather in Les 3 Vallées' },
    calib: { fr: 'calée sur Les Sybelles (même méthode)', en: 'calibrated on Les Sybelles (same method)' },
  },
};

// Météo-France avalanche bulletin (BERA): the three valleys are in massif Vanoise; the danger level is relayed by each
// resort's Lumiplan bulletin (data/<dataDir>resort.json).
const VANOISE = { fr: 'massif de la Vanoise', en: 'Vanoise massif', pick: 'Vanoise', url: 'https://meteofrance.com/meteo-montagne/vanoise' };

// Météo-France stations (département 73). nivo: manual snow observations (06 and 12 UTC) in the ski season, at each
// resort. auto: automatic hourly stations (temperature, precipitation, snow depth), all year: Val Thorens and
// Saint-Martin-de-Belleville; Courchevel and Méribel have none of their own (Bozel, 865 m, measures no snow).
const st = (id, name, elev, lat, lon, kind, at, of, short) => ({ id, name, short: short || name, elev, lat, lon, kind, at, of });
const NIVO_COURCHEVEL = st('73227400', 'Courchevel', 1780, 45.413333, 6.632167, 'nivo', { fr: 'à Courchevel', en: 'at Courchevel' }, { fr: 'de Courchevel', en: 'of Courchevel' });
const NIVO_MERIBEL = st('73015400', 'Méribel-Mottaret', 1700, 45.371667, 6.583333, 'nivo', { fr: 'à Méribel-Mottaret', en: 'at Méribel-Mottaret' }, { fr: 'de Méribel-Mottaret', en: 'of Méribel-Mottaret' }, 'Mottaret');
const NIVO_MENUIRES = st('73257400', 'Les Menuires', 1800, 45.323333, 6.541667, 'nivo', { fr: 'aux Menuires', en: 'at Les Menuires' }, { fr: 'des Menuires', en: 'of Les Menuires' });
const NIVO_THORENS = st('73257405', 'Val Thorens', 2283, 45.2945, 6.5825, 'nivo', { fr: 'à Val Thorens', en: 'at Val Thorens' }, { fr: 'de Val Thorens', en: 'of Val Thorens' });
const AUTO_THORENS = st('73257005', 'Val Thorens', 2277, 45.294, 6.581, 'auto', { fr: 'à Val Thorens', en: 'at Val Thorens' }, { fr: 'de Val Thorens', en: 'of Val Thorens' });
const AUTO_STMARTIN = st('73257001', 'Saint-Martin-de-Belleville', 1443, 45.368167, 6.5105, 'auto', { fr: 'à Saint-Martin-de-Belleville', en: 'at Saint-Martin-de-Belleville' }, { fr: 'de Saint-Martin-de-Belleville', en: 'of Saint-Martin-de-Belleville' }, 'St-Martin');

const village = (o, nivo, auto) => ({ ...o, nivo, auto, stations: [nivo, auto], ava: VANOISE, avaMassif: 'Vanoise' });
export const RESORTS = {
  courchevel: village({
    id: 'courchevel', name: 'Courchevel', app: 'Courchevel Météo',
    at: { fr: 'à Courchevel', en: 'at Courchevel' }, of: { fr: 'de Courchevel', en: 'of Courchevel' },
    // Courchevel (1850): La Croisette, front de neige (IGN, 1,750 m); the ski area climbs to the Saulire (2,700 m)
    lat: 45.4151, lon: 6.6328, elev: 1750,
    base: { z: 1750, name: 'Courchevel' },
    top: { z: 2700, at: [45.3833, 6.6103], name: 'La Saulire', short: 'Saulire' },
    low: { z: 1260, name: 'Courchevel Le Praz' },
    levels: [
      { z: 1260, fr: 'Le Praz', en: 'Le Praz' },
      { z: 1490, fr: 'Courchevel Village', en: 'Courchevel Village' },
      { z: 1750, fr: 'Courchevel', en: 'Courchevel' },
      { z: 2300, fr: 'Col de la Loze', en: 'Col de la Loze' },
      { z: 2700, fr: 'La Saulire', en: 'La Saulire' },
    ],
    map: { center: [6.6200, 45.4000], zoom: 12.4 },
    resortPage: { fr: 'https://www.courchevel.com/fr/', en: 'https://www.courchevel.com/en/' },
    camsPage: 'https://www.courchevel.com/fr/webcams',
    report: { source: 'lumiplan', station: 'courchevel' },
    dataDir: '',
  }, NIVO_COURCHEVEL, AUTO_STMARTIN),
  meribel: village({
    id: 'meribel', name: 'Méribel', app: 'Méribel Météo',
    at: { fr: 'à Méribel', en: 'at Méribel' }, of: { fr: 'de Méribel', en: 'of Méribel' },
    // Méribel centre, La Chaudanne (IGN, 1,445 m); Mottaret at 1,720 m; top: Mont Vallon (2,952 m, Lumiplan)
    lat: 45.3901, lon: 6.5685, elev: 1450,
    base: { z: 1450, name: 'Méribel' },
    top: { z: 2952, at: [45.3286, 6.6096], name: 'Mont Vallon', short: 'Mont Vallon' },
    low: { z: 1140, name: 'Les Allues' },
    levels: [
      { z: 1140, fr: 'Les Allues', en: 'Les Allues' },
      { z: 1450, fr: 'Méribel', en: 'Méribel' },
      { z: 1720, fr: 'Mottaret', en: 'Mottaret' },
      { z: 2300, fr: 'Mi-pentes', en: 'Mid-slopes' },
      { z: 2700, fr: 'La Saulire', en: 'La Saulire' },
      { z: 2952, fr: 'Mont Vallon', en: 'Mont Vallon' },
    ],
    map: { center: [6.5800, 45.3750], zoom: 12.3 },
    resortPage: { fr: 'https://www.meribel.net/', en: 'https://www.meribel.net/en/' },
    camsPage: 'https://www.meribel.net/webcams/',
    report: { source: 'lumiplan', station: 'meribel' },
    dataDir: 'meribel/',
  }, NIVO_MERIBEL, AUTO_STMARTIN),
  'les-menuires': village({
    id: 'les-menuires', name: 'Les Menuires', app: 'Menuires Météo',
    at: { fr: 'aux Menuires', en: 'at Les Menuires' }, of: { fr: 'des Menuires', en: 'of Les Menuires' },
    // La Croisette, front de neige (IGN, 1,810 m); top: Pointe de la Masse (2,780 m, IGN; 2,800 m in the bulletin)
    lat: 45.3237, lon: 6.5376, elev: 1810,
    base: { z: 1810, name: 'Les Menuires' },
    top: { z: 2780, at: [45.2974, 6.5085], name: 'Pointe de la Masse', short: 'Pte de la Masse' },
    low: { z: 1390, name: 'Saint-Martin-de-Belleville' },
    levels: [
      { z: 1390, fr: 'Saint-Martin', en: 'Saint-Martin' },
      { z: 1810, fr: 'Les Menuires', en: 'Les Menuires' },
      { z: 2300, fr: 'Mi-pentes', en: 'Mid-slopes' },
      { z: 2780, fr: 'Pointe de la Masse', en: 'Pointe de la Masse' },
      { z: 2850, fr: 'Mont de la Chambre', en: 'Mont de la Chambre' },
    ],
    map: { center: [6.5300, 45.3250], zoom: 12.4 },
    resortPage: { fr: 'https://lesmenuires.com/fr', en: 'https://lesmenuires.com/en' },
    camsPage: 'https://lesmenuires.com/fr/webcams',
    report: { source: 'lumiplan', station: 'les-menuires' },
    dataDir: 'les-menuires/',
  }, NIVO_MENUIRES, AUTO_STMARTIN),
  'val-thorens': village({
    id: 'val-thorens', name: 'Val Thorens', app: 'Val Thorens Météo',
    at: { fr: 'à Val Thorens', en: 'at Val Thorens' }, of: { fr: 'de Val Thorens', en: 'of Val Thorens' },
    // village (IGN, 2,270 m; "2,300 m"); top: Cime de Caron (3,191 m, IGN)
    lat: 45.2972, lon: 6.5772, elev: 2270,
    base: { z: 2270, name: 'Val Thorens' },
    top: { z: 3191, at: [45.2633, 6.5609], name: 'Cime de Caron', short: 'Cime de Caron' },
    low: { z: 1810, name: 'Les Menuires' },
    levels: [
      { z: 1810, fr: 'Les Menuires', en: 'Les Menuires' },
      { z: 2270, fr: 'Val Thorens', en: 'Val Thorens' },
      { z: 2700, fr: 'Mi-pentes', en: 'Mid-slopes' },
      { z: 2850, fr: 'Mont de la Chambre', en: 'Mont de la Chambre' },
      { z: 3191, fr: 'Cime de Caron', en: 'Cime de Caron' },
    ],
    map: { center: [6.5700, 45.2850], zoom: 12.4 },
    resortPage: { fr: 'https://www.valthorens.com/', en: 'https://www.valthorens.com/en/' },
    camsPage: 'https://www.valthorens.com/webcams/',
    report: { source: 'lumiplan', station: 'val-thorens' },
    dataDir: 'val-thorens/',
  }, NIVO_THORENS, AUTO_THORENS),
};

export const COMMON = {
  // the domain's default stations (each village names its own above)
  nivo: NIVO_COURCHEVEL, auto: AUTO_STMARTIN,
  stations: [NIVO_COURCHEVEL, AUTO_STMARTIN],
  // Météo-France stations measuring snow depth in and around the three valleys, used to calibrate the
  // snow-on-the-ground map; slope (°) and aspect (direction faced, ° from N) from IGN RGE ALTI over ±50 m
  snowStations: [
    { id: '73227400', name: 'Courchevel', elev: 1780, lat: 45.413333, lon: 6.632167, manual: true, slope: 14, aspect: 354 },
    { id: '73015400', name: 'Méribel-Mottaret', elev: 1700, lat: 45.371667, lon: 6.583333, manual: true, slope: 16, aspect: 251 },
    { id: '73257400', name: 'Les Menuires', elev: 1800, lat: 45.323333, lon: 6.541667, manual: true, slope: 9, aspect: 277 },
    { id: '73257405', name: 'Val Thorens', elev: 2283, lat: 45.2945, lon: 6.5825, manual: true, slope: 10, aspect: 304 },
    { id: '73257005', name: 'Val Thorens (auto)', elev: 2277, lat: 45.294, lon: 6.581, slope: 7, aspect: 342 },
    { id: '73257001', name: 'Saint-Martin-de-Belleville', elev: 1443, lat: 45.368167, lon: 6.5105, slope: 17, aspect: 225 },
    { id: '73194401', name: 'Orelle', elev: 2356, lat: 45.247833, lon: 6.571, manual: true, slope: 5, aspect: 160 },
    { id: '73150004', name: 'La Plagne (auto)', elev: 2120, lat: 45.500333, lon: 6.675167, slope: 11, aspect: 353 },
    { id: '73150400', name: 'La Plagne', elev: 1980, lat: 45.506833, lon: 6.678667, manual: true, slope: 9, aspect: 77 },
  ],
  bounds: [[6.35, 45.15], [6.85, 45.52]],
  // map labels (IGN geocoder positions, RGE ALTI elevations)
  places: [
    { name: 'Courchevel', lat: 45.4151, lon: 6.6328, z: 1750, kind: 'village' },
    { name: 'Courchevel Moriond', lat: 45.4168, lon: 6.6521, z: 1587, kind: 'hamlet' },
    { name: 'Courchevel Village', lat: 45.4222, lon: 6.6414, z: 1490, kind: 'hamlet' },
    { name: 'Courchevel Le Praz', lat: 45.4320, lon: 6.6217, z: 1256, kind: 'hamlet' },
    { name: 'La Tania', lat: 45.4309, lon: 6.5961, z: 1377, kind: 'hamlet' },
    { name: 'Méribel', lat: 45.3901, lon: 6.5685, z: 1445, kind: 'village' },
    { name: 'Méribel-Mottaret', lat: 45.3731, lon: 6.5773, z: 1717, kind: 'hamlet' },
    { name: 'Saint-Martin-de-Belleville', lat: 45.3788, lon: 6.5041, z: 1388, kind: 'hamlet' },
    { name: 'Les Menuires', lat: 45.3237, lon: 6.5376, z: 1813, kind: 'village' },
    { name: 'Val Thorens', lat: 45.2972, lon: 6.5772, z: 2270, kind: 'village' },
    { name: 'Orelle', lat: 45.2098, lon: 6.5353, z: 971, kind: 'hamlet' },
    { name: 'La Saulire', lat: 45.3833, lon: 6.6103, z: 2700, kind: 'peak' },
    { name: 'Dent de Burgin', lat: 45.3892, lon: 6.6058, z: 2699, kind: 'peak' },
    { name: 'Col de la Loze', lat: 45.4075, lon: 6.6027, z: 2302, kind: 'peak' },
    { name: 'Aiguille du Fruit', lat: 45.3554, lon: 6.6309, z: 2994, kind: 'peak' },
    { name: 'Tougnète', lat: 45.3627, lon: 6.5596, z: 2373, kind: 'peak' },
    { name: 'Pointe de la Masse', lat: 45.2974, lon: 6.5085, z: 2779, kind: 'peak' },
    { name: 'Mont de la Chambre', lat: 45.3183, lon: 6.5798, z: 2849, kind: 'peak' },
    { name: 'Cime de Caron', lat: 45.2633, lon: 6.5609, z: 3191, kind: 'peak' },
    { name: 'Pointe du Bouchet', lat: 45.2543, lon: 6.6039, z: 3393, kind: 'peak' },
  ],
};

// Tabular API resources of Météo-France hourly data for département 73 (data.gouv.fr), as for Les Sybelles
export const MF = {
  latest: '7c18ae09-a2bb-49f5-9f0d-990bc8df78ef',
  previous: '10fcc3fa-d8cf-4b5d-bdda-e758939defdf',
};

// Webcams. Skaping panoramas: a still every `step` minutes (Paris time, at minute `offset`) in the public archive
// (path, as for Les Sybelles); `page` (Skaping viewer) opens as the live view. Trinum stills (Méribel, as for La Clusaz)
// are overwritten in place; `link` opens their Webcam-hd viewer. Steps probed on the archive, 8 Dec 2026.
const SK = 'https://www.skaping.com/';
const TRINUM = 'https://www.trinum.com/ibox/ftpcam/';
const VIEWER = 'https://app.webcam-hd.com/';
const LOZE = { id: 'loze', still: `${TRINUM}meribel_col-de-la-loze.jpg`, link: `${VIEWER}courchevel-meribel/courchevel-meribel_col-de-la-loze`, fr: 'Col de la Loze', en: 'Col de la Loze', subFr: 'Entre Courchevel et Méribel · 2 300 m', subEn: 'Between Courchevel and Méribel · 2,300 m' };
const COURCHEVEL_CAMS = [
  { id: 'croisette', page: `${SK}courchevel/la-croisette`, path: 's3v/la-croisette', step: 20, offset: 1, fr: 'La Croisette', en: 'La Croisette', subFr: 'Courchevel · front de neige', subEn: 'Courchevel · snow front' },
  { id: 'saulire', page: `${SK}courchevel/saulire`, path: 'courchevel/panoramique', step: 10, offset: 0, fr: 'La Saulire', en: 'La Saulire', subFr: 'Sommet · 2 700 m', subEn: 'Top · 2,700 m' },
  { id: 'signal', page: `${SK}courchevel/le-signal`, path: 'courchevel/le-signal', step: 10, offset: 0, fr: 'Le Signal', en: 'Le Signal', subFr: 'Courchevel · sur les pistes', subEn: 'Courchevel · on the slopes' },
  { id: 'chenus', page: `${SK}courchevel/chenus`, path: 's3v/chenus', step: 10, offset: 0, fr: 'Chenus', en: 'Chenus', subFr: 'Courchevel · vers La Loze', subEn: 'Courchevel · towards La Loze' },
  { id: 'tania', page: `${SK}courchevel/bouc-blanc`, path: 'courchevel/la-tania', step: 10, offset: 0, fr: 'Bouc Blanc', en: 'Bouc Blanc', subFr: 'La Tania', subEn: 'La Tania' },
  LOZE,
];
const MERIBEL_CAMS = [
  { id: 'chaudanne', still: `${TRINUM}meribel_meribel-chaudanne-1440.jpg`, link: `${VIEWER}meribel/meribel_chaudanne`, fr: 'La Chaudanne', en: 'La Chaudanne', subFr: 'Méribel · front de neige, 1 450 m', subEn: 'Méribel · snow front, 1,450 m' },
  { id: 'front', still: `${TRINUM}meribel_front-de-neige.jpg`, link: `${VIEWER}meribel/meribel-mottaret_front-de-neige`, fr: 'Front de neige', en: 'Snow front', subFr: 'Méribel-Mottaret · 1 720 m', subEn: 'Méribel-Mottaret · 1,720 m' },
  { id: 'saulire', still: `${TRINUM}meribel_saulire-express.jpg`, link: `${VIEWER}meribel/meribel_versant-saulire`, fr: 'Saulire Express', en: 'Saulire Express', subFr: 'Versant Saulire', subEn: 'Saulire side' },
  { id: 'tougnete', still: `${TRINUM}1280_meribel_tougnete.jpg`, link: `${VIEWER}meribel/meribel_tougnete`, fr: 'Tougnète', en: 'Tougnète', subFr: 'Versant Tougnète · 2 370 m', subEn: 'Tougnète side · 2,370 m' },
  { id: 'mont-vallon', page: `${SK}meribel/mont-vallon`, path: 'meribel/mont-vallon', step: 30, offset: 0, fr: 'Mont Vallon', en: 'Mont Vallon', subFr: 'Haut du domaine · 2 952 m', subEn: 'Top of the area · 2,952 m' },
  { id: 'roc-de-fer', page: `${SK}meribel/roc-de-fer`, path: 'meribel/roc-de-fer', step: 10, offset: 0, fr: 'Roc de Fer', en: 'Roc de Fer', subFr: 'Méribel · 2 060 m', subEn: 'Méribel · 2,060 m' },
  LOZE,
];
const MENUIRES_CAMS = [
  { id: 'croisette', page: `${SK}lesmenuires/croisette`, path: 'menuires_croisette', step: 20, offset: 0, fr: 'La Croisette', en: 'La Croisette', subFr: 'Les Menuires · front de neige, 1 810 m', subEn: 'Les Menuires · snow front, 1,810 m' },
  { id: 'clocher', page: `${SK}les-menuires/clocher`, path: 'les-menuires/clocher', step: 30, offset: 1, fr: 'Le Clocher', en: 'Le Clocher', subFr: 'Les Menuires', subEn: 'Les Menuires' },
  { id: 'enverses', page: `${SK}les-menuires/les-enverses`, path: 'menuires/les-enverses', step: 10, offset: 0, fr: 'Les Enverses', en: 'Les Enverses', subFr: 'Les Menuires · sur les pistes', subEn: 'Les Menuires · on the slopes' },
  { id: 'bruyeres', page: `${SK}les-menuires/bruyeres/photo`, path: 'les-menuires/bruyeres/photo', step: 10, offset: 0, fr: 'Les Bruyères', en: 'Les Bruyères', subFr: 'Les Menuires', subEn: 'Les Menuires' },
  { id: 'saint-martin', page: `${SK}saintmartindebelleville/village`, path: 'Les_Menuires_Saint_Martin', step: 30, offset: 2, fr: 'Saint-Martin-de-Belleville', en: 'Saint-Martin-de-Belleville', subFr: 'Village · 1 390 m', subEn: 'Village · 1,390 m' },
];
const THORENS_CAMS = [
  { id: 'snowcam', page: `${SK}valthorens/snowcam/2026`, path: 'val-thorens/snow-cam/2026', step: 5, offset: 1, fr: 'Snowcam', en: 'Snow cam', subFr: 'Val Thorens · hauteur de neige', subEn: 'Val Thorens · snow depth' },
  { id: 'boismint', page: `${SK}valthorens/boismint`, path: 'val-thorens/boismint', step: 10, offset: 0, fr: 'Boismint', en: 'Boismint', subFr: 'Val Thorens · sur les pistes', subEn: 'Val Thorens · on the slopes' },
  { id: '3-vallees', page: `${SK}valthorens/3vallees`, path: 'ValThorensBouquetin', step: 30, offset: 0, fr: 'Panorama 3 Vallées', en: '3 Vallées panorama', subFr: 'Val Thorens · Bouquetin', subEn: 'Val Thorens · Bouquetin' },
];
export const cams = id => ({ meribel: MERIBEL_CAMS, 'les-menuires': MENUIRES_CAMS, 'val-thorens': THORENS_CAMS }[id] || COURCHEVEL_CAMS);
