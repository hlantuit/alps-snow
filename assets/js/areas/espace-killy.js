// Tignes – Val d'Isère (the former Espace Killy; Haute-Tarentaise, Savoie): two villages with their own weather page
// (/tignes/, /val-d-isere/), one shared runs section (/espace-killy/pistes/). Shared data in espace-killy/data/;
// per-village files (climate.json, bulletin.json, resort.json) in espace-killy/data/<dataDir>.
// Each village has its own Météo-France stations and its own Lumiplan bulletin. Positions and elevations: IGN
// (geocoder, RGE ALTI); lift altitudes: the Lumiplan interactive map "Val-d-isere-Tignes"; stations: Météo-France
// hourly data of département 73 (8 Dec 2026).
export const DOMAIN = { id: 'espace-killy', name: 'Tignes – Val d\'Isère', region: { fr: 'Haute-Tarentaise, Savoie', en: 'Haute-Tarentaise, Savoie' },
  at: { fr: 'à Tignes – Val d\'Isère', en: 'in Tignes – Val d\'Isère' }, of: { fr: 'de Tignes – Val d\'Isère', en: 'of Tignes – Val d\'Isère' }, mapLabel: 'Relief de Tignes – Val d\'Isère',
  credits: { fr: 'Webcams <a href="https://www.valdisere.com/live/webcams/" target="_blank" rel="noopener">Val d\'Isère</a> (Skaping) · bulletins des stations Lumiplan',
    en: 'Webcams <a href="https://www.valdisere.com/live/webcams/" target="_blank" rel="noopener">Val d\'Isère</a> (Skaping) · resort reports Lumiplan' },
  // ---- the box of the domain (lon/lat): map, IGN vectors, OpenStreetMap runs, Sentinel-2 snow ----
  // Tignes les Brévières (north) to the Pisaillas glacier (south-east), the Grande Motte (west) to Le Fornet (east);
  // French side only (the Italian border runs east of the Pisaillas)
  bbox: { s: 45.40, w: 6.86, n: 45.525, e: 7.08 },
  snowAoi: [6.860, 45.400, 7.080, 45.525],
  // no domain report: each village has its own Lumiplan bulletin (RESORTS[…].report)
  // ---- runs pipeline (scripts/pistes/) ----
  runs: {
    CHAIN: ["Piste du Centre|green"],
    // No other ski area is expected inside the box; Sainte-Foy (north-west) and Bonneval-sur-Arc (south-east) are
    // just outside it and would be removed by their OSM ski-area outlines (landuse=winter_sports).
    KEEP: {},
    OTHER_AREAS: /sainte.foy|bonneval|paradiski|arcs|plagne/i,
    EXCLUDE_NAMES: /^$/,
    ALIAS: { 'Face de Bellevarde': 'Face' }, WHOLE: ['Face'],
    // Resorts: a run belongs to the resort whose reference point is nearest to the run's bottom half.
    // `village` = the front de neige used for "top to village" routes (IGN geocoder positions); `ref` = a point in
    // each sector's ski area (chosen on the map, not measured).
    RESORTS: [
      { id: 'brevieres', name: 'Tignes les Brévières', ref: [6.925, 45.497], village: [6.9202, 45.5088] },
      { id: 'tignes-le-lac', name: 'Tignes le Lac', ref: [6.912, 45.468], village: [6.9063, 45.4683] },
      { id: 'val-claret', name: 'Val Claret – Grande Motte', ref: [6.890, 45.440], village: [6.8998, 45.4564] },
      { id: 'la-daille', name: 'La Daille', ref: [6.955, 45.462], village: [6.9635, 45.4616] },
      { id: 'bellevarde', name: 'Bellevarde', ref: [6.962, 45.445], village: [6.9782, 45.4504] },
      { id: 'solaise', name: 'Solaise', ref: [6.995, 45.437], village: [6.9782, 45.4504] },
      { id: 'le-fornet', name: 'Le Fornet – Pisaillas', ref: [7.035, 45.437], village: [7.0106, 45.4500] },
    ],
    // official run list: the Lumiplan interactive map embedded on valdisere.com (plan des pistes), both resorts
    // (162 downhill / park trails on 8 Dec 2026; names, colours, no GPS lines)
    OFFICIAL: { map: 'Val-d-isere-Tignes', min: 115, source: 'https://www.valdisere.com/val-disere-en-hiver/ski-et-glisse/plan-des-pistes/ (Lumiplan)' },
    MELT_POINT: [6.94, 45.455],
  },
  // ---- runs app (assets/pistes/): opening view, official map, texts. `unit`: 'sector' or 'resort' (villages) ----
  runsApp: {
    unit: 'resort', center: [6.950, 45.455], zoom: 11.5,
    official: { url: 'https://www.valdisere.com/val-disere-en-hiver/ski-et-glisse/plan-des-pistes/', host: 'valdisere.com', of: { fr: 'de Tignes – Val d\'Isère', en: 'Tignes – Val d\'Isère' } },
    short: { brevieres: 'Les Brévières', 'val-claret': 'Val Claret', 'le-fornet': 'Le Fornet' },
    kicker: { fr: 'Tignes – Val d\'Isère en chiffres', en: 'Tignes – Val d\'Isère in numbers' },
    lead: { fr: 'Longueur, dénivelé, pente, soleil, neige : chaque piste de Tignes et de Val d\'Isère, des Brévières au glacier de la Grande Motte, calculée à partir du relief LiDAR de l’IGN et de la carte OpenStreetMap. Touchez une piste sur la carte pour ouvrir sa fiche.',
      en: 'Length, drop, slope, sun, snow: every run of Tignes and Val d\'Isère, from Les Brévières to the Grande Motte glacier, computed from the IGN LiDAR terrain and the OpenStreetMap map. Tap a run on the map to open its card.' },
    unitsNote: { fr: 'reliées skis aux pieds', en: 'linked on skis' },
    weather: { fr: 'Neige & météo à Tignes – Val d\'Isère', en: 'Snow & weather in Tignes – Val d\'Isère' },
    calib: { fr: 'calée sur Les Sybelles (même méthode)', en: 'calibrated on Les Sybelles (same method)' },
  },
};

// Météo-France avalanche bulletin (BERA): Tignes and Val d'Isère are in massif Haute-Tarentaise (OPP06), as given by
// meteofrance.com's resort pages (meteo-montagne/tignes, …/val-d-isere)
const HTE_TARENTAISE = { fr: 'massif de la Haute-Tarentaise', en: 'Haute-Tarentaise massif', pick: 'Haute-Tarentaise', url: 'https://meteofrance.com/meteo-montagne/haute-tarentaise' };

// Météo-France stations (département 73; positions and elevations as listed by Météo-France). Each resort has a nivo
// site (manual snow observations, 06 and 12 UTC in the ski season) next to an automatic station (temperature,
// precipitation, snow depth, hourly all year): Tignes le Lac, Val d'Isère Joseray (by La Daille).
const st = (id, name, elev, lat, lon, kind, at, of, short) => ({ id, name, short: short || name, elev, lat, lon, kind, at, of });
const AT_T = { fr: 'à Tignes', en: 'at Tignes' }, OF_T = { fr: 'de Tignes', en: 'of Tignes' };
const AT_V = { fr: 'à Val d\'Isère', en: 'at Val d\'Isère' }, OF_V = { fr: 'de Val d\'Isère', en: 'of Val d\'Isère' };
const NIVO_TIGNES = st('73296400', 'Tignes', 2080, 45.468333, 6.908333, 'nivo', AT_T, OF_T);
const AUTO_TIGNES = st('73296005', 'Tignes', 2084, 45.467, 6.907167, 'auto', AT_T, OF_T);
const NIVO_VAL = st('73304404', 'Val d\'Isère', 1854, 45.445, 6.978167, 'nivo', AT_V, OF_V);
const AUTO_VAL = st('73304005', 'Val d\'Isère', 1850, 45.444833, 6.978167, 'auto', AT_V, OF_V);

const village = (o, nivo, auto) => ({ ...o, nivo, auto, stations: [nivo, auto], ava: HTE_TARENTAISE, avaMassif: 'Haute-Tarentaise' });
export const RESORTS = {
  tignes: village({
    id: 'tignes', name: 'Tignes', app: 'Tignes Météo',
    at: AT_T, of: OF_T,
    // Tignes le Lac (IGN geocoder, RGE ALTI 2,091 m); top: the Grande Motte cable car, 3,456 m (Lumiplan map and
    // tignes.net)
    lat: 45.4683, lon: 6.9063, elev: 2090,
    base: { z: 2090, name: 'Tignes le Lac' },
    top: { z: 3456, at: [45.4136, 6.8746], name: 'Grande Motte', short: 'Grande Motte' },
    low: { z: 1560, name: 'Tignes les Brévières' },
    levels: [
      { z: 1560, fr: 'Les Brévières', en: 'Les Brévières' },
      { z: 2090, fr: 'Tignes le Lac', en: 'Tignes le Lac' },
      { z: 2690, fr: 'Tovière', en: 'Tovière' },
      { z: 3032, fr: 'Haut du funiculaire', en: 'Top of the funicular' },
      { z: 3456, fr: 'Grande Motte', en: 'Grande Motte' },
    ],
    map: { center: [6.9050, 45.4600], zoom: 12.2 },
    resortPage: { fr: 'https://www.tignes.net/', en: 'https://en.tignes.net/' },
    camsPage: 'https://www.tignes.net/webcams',
    report: { source: 'lumiplan', station: 'tignes' },
    dataDir: '',
  }, NIVO_TIGNES, AUTO_TIGNES),
  'val-d-isere': village({
    id: 'val-d-isere', name: 'Val d\'Isère', app: 'Val d\'Isère Météo',
    at: AT_V, of: OF_V,
    // village centre (IGN geocoder, RGE ALTI 1,821 m); top: Pisaillas glacier, top of the Montets drag lift, 3,185 m
    // (Lumiplan map)
    lat: 45.4504, lon: 6.9782, elev: 1820,
    base: { z: 1820, name: 'Val d\'Isère' },
    top: { z: 3185, at: [45.4225, 7.0664], name: 'Glacier du Pisaillas', short: 'Pisaillas' },
    low: { z: 1800, name: 'La Daille' },
    levels: [
      { z: 1820, fr: 'Val d\'Isère', en: 'Val d\'Isère' },
      { z: 2290, fr: 'La Daille (mi-pentes)', en: 'La Daille (mid-slopes)' },
      { z: 2550, fr: 'Solaise', en: 'Solaise' },
      { z: 2816, fr: 'Rocher de Bellevarde', en: 'Rocher de Bellevarde' },
      { z: 3185, fr: 'Glacier du Pisaillas', en: 'Pisaillas glacier' },
    ],
    map: { center: [6.9900, 45.4420], zoom: 12.2 },
    resortPage: { fr: 'https://www.valdisere.com/', en: 'https://www.valdisere.com/en/' },
    camsPage: 'https://www.valdisere.com/live/webcams/',
    report: { source: 'lumiplan', station: 'val-d-isere' },
    dataDir: 'val-d-isere/',
  }, NIVO_VAL, AUTO_VAL),
};

export const COMMON = {
  // the domain's default stations (each village names its own above)
  nivo: NIVO_TIGNES, auto: AUTO_TIGNES,
  stations: [NIVO_TIGNES, AUTO_TIGNES],
  // Météo-France stations measuring snow depth in and around the domain, used to calibrate the snow-on-the-ground
  // map; slope (°) and aspect (direction faced, ° from N) from IGN RGE ALTI over ±50 m
  snowStations: [
    { id: '73296400', name: 'Tignes', elev: 2080, lat: 45.468333, lon: 6.908333, manual: true, slope: 4, aspect: 215 },
    { id: '73296005', name: 'Tignes (auto)', elev: 2084, lat: 45.467, lon: 6.907167, slope: 1, aspect: 270 },
    { id: '73304404', name: 'Val d\'Isère', elev: 1854, lat: 45.445, lon: 6.978167, manual: true, slope: 10, aspect: 324 },
    { id: '73304005', name: 'Val d\'Isère (auto)', elev: 1850, lat: 45.444833, lon: 6.978167, slope: 10, aspect: 322 },
    { id: '73296406', name: 'Le Chevril (Nivose)', elev: 2559, lat: 45.499667, lon: 6.955333, slope: 12, aspect: 187 },
    { id: '73047401', name: 'Bonneval-sur-Arc', elev: 1830, lat: 45.373667, lon: 7.057167, manual: true, slope: 13, aspect: 345 },
    { id: '73071403', name: 'Bellecôte (Nivose)', elev: 2992, lat: 45.489, lon: 6.771167, slope: 11, aspect: 229 },
    { id: '73054401', name: 'Les Arcs', elev: 2040, lat: 45.573333, lon: 6.826667, manual: true, slope: 15, aspect: 284 },
  ],
  bounds: [[6.75, 45.33], [7.18, 45.58]],
  // map labels (IGN geocoder positions, RGE ALTI elevations)
  places: [
    { name: 'Tignes le Lac', lat: 45.4683, lon: 6.9063, z: 2091, kind: 'village' },
    { name: 'Le Lavachet', lat: 45.4723, lon: 6.9133, z: 2070, kind: 'hamlet' },
    { name: 'Val Claret', lat: 45.4564, lon: 6.8998, z: 2116, kind: 'hamlet' },
    { name: 'Tignes 1800', lat: 45.4963, lon: 6.9259, z: 1803, kind: 'hamlet' },
    { name: 'Tignes les Brévières', lat: 45.5088, lon: 6.9202, z: 1566, kind: 'hamlet' },
    { name: 'Val d\'Isère', lat: 45.4504, lon: 6.9782, z: 1821, kind: 'village' },
    { name: 'La Daille', lat: 45.4616, lon: 6.9635, z: 1795, kind: 'hamlet' },
    { name: 'Le Fornet', lat: 45.4500, lon: 7.0106, z: 1929, kind: 'hamlet' },
    { name: 'Lac du Chevril', lat: 45.4844, lon: 6.9356, z: 1778, kind: 'hamlet', noValue: true },
    { name: 'Grande Motte', lat: 45.4110, lon: 6.8701, z: 3631, kind: 'peak' },
    { name: 'Aiguille Percée', lat: 45.4831, lon: 6.8935, z: 2752, kind: 'peak' },
    { name: 'Rocher de Bellevarde', lat: 45.4465, lon: 6.9509, z: 2816, kind: 'peak' },
    { name: 'Tête de Solaise', lat: 45.4317, lon: 6.9932, z: 2558, kind: 'peak' },
    { name: 'Col de l\'Iseran', lat: 45.4171, lon: 7.0306, z: 2764, kind: 'peak' },
    { name: 'Glacier du Grand Pisaillas', lat: 45.4249, lon: 7.0646, z: 3166, kind: 'peak' },
    { name: 'Col de la Leisse', lat: 45.4252, lon: 6.9086, z: 2738, kind: 'peak' },
  ],
};

// Tabular API resources of Météo-France hourly data for département 73 (data.gouv.fr), as for Les 3 Vallées
export const MF = {
  latest: '7c18ae09-a2bb-49f5-9f0d-990bc8df78ef', // HOR_departement_73_periode_2025-2026
  previous: '10fcc3fa-d8cf-4b5d-bdda-e758939defdf', // HOR_departement_73_periode_2020-2024
};

// Webcams. Val d'Isère (valdisere.com/live/webcams/): Skaping panoramas, a still every `step` minutes (Paris time, at
// minute `offset`) in the public archive (path); no public Skaping viewer page was found, so `link` opens the resort's
// webcam page. Steps probed on the archive, 8 Dec 2026 (10:00-12:00). Tignes' cameras (tignes.net/webcams) are all
// Roundshot panoramas, which publish no fixed still URL: none here.
const VDI = 'https://www.valdisere.com/live/webcams/';
const VAL_CAMS = [
  { id: 'village', path: 'val-d-isere/village/panoramique', step: 30, offset: 0, link: VDI, fr: 'Village', en: 'Village', subFr: 'Val d\'Isère · 1 820 m', subEn: 'Val d\'Isère · 1,820 m' },
  { id: 'la-daille', path: 'val-d-isere/la-daille', step: 10, offset: 1, link: VDI, fr: 'La Daille', en: 'La Daille', subFr: 'Front de neige · 1 800 m', subEn: 'Snow front · 1,800 m' },
  { id: 'borsat', path: 'val-d-isere', step: 10, offset: 0, link: VDI, fr: 'Borsat', en: 'Borsat', subFr: 'Secteur Bellevarde', subEn: 'Bellevarde sector' },
  { id: 'solaise', path: 'val-d-isere/solaise', step: 30, offset: 0, link: VDI, fr: 'Solaise', en: 'Solaise', subFr: 'Secteur Solaise · 2 550 m', subEn: 'Solaise sector · 2,550 m' },
  { id: 'fornet', path: 'val-d-isere/fornet', step: 10, offset: 0, link: VDI, fr: 'Le Fornet', en: 'Le Fornet', subFr: 'Val d\'Isère', subEn: 'Val d\'Isère' },
  { id: 'pisaillas', path: 'val-d-isere/pisallais', step: 10, offset: 0, link: VDI, fr: 'Glacier du Pisaillas', en: 'Pisaillas glacier', subFr: 'Haut du domaine', subEn: 'Top of the area' },
];
export const cams = id => (id === 'val-d-isere' ? VAL_CAMS : []);
