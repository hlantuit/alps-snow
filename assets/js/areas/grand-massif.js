// Le Grand Massif (Haute-Savoie): four villages with their own weather page (/flaine/, /les-carroz/, /samoens/,
// /morillon/), one shared runs section (/grand-massif/pistes/). Shared data in grand-massif/data/; per-village files
// (climate.json, bulletin.json, resort.json) in grand-massif/data/<dataDir>. Each village has its own Lumiplan bulletin.
// Left out: Sixt-Fer-à-Cheval (small sector at Salvagny, 760 m, outside the box; its Lumiplan bulletin is station=sixt).
// Positions and elevations: IGN (geocoder, RGE ALTI); stations: Météo-France hourly data of département 74 (8 Dec 2026).
export const DOMAIN = { id: 'grand-massif', name: 'Le Grand Massif', region: { fr: 'Haute-Savoie', en: 'Haute-Savoie' },
  at: { fr: 'au Grand Massif', en: 'in Le Grand Massif' }, of: { fr: 'du Grand Massif', en: 'of Le Grand Massif' }, mapLabel: 'Relief du Grand Massif',
  credits: { fr: 'Webcams <a href="https://www.grand-massif.com/webcams/" target="_blank" rel="noopener">Grand Massif</a>, <a href="https://www.lescarroz.com/webcams/" target="_blank" rel="noopener">Les Carroz</a> (Trinum / Webcam-hd), <a href="https://www.skaping.com/tete-des-saix" target="_blank" rel="noopener">Skaping</a> · bulletins des stations Lumiplan',
    en: 'Webcams <a href="https://www.grand-massif.com/webcams/" target="_blank" rel="noopener">Grand Massif</a>, <a href="https://www.lescarroz.com/webcams/" target="_blank" rel="noopener">Les Carroz</a> (Trinum / Webcam-hd), <a href="https://www.skaping.com/tete-des-saix" target="_blank" rel="noopener">Skaping</a> · resort reports Lumiplan' },
  // ---- the box of the domain (lon/lat): map, IGN vectors, OpenStreetMap runs, Sentinel-2 snow ----
  // Grandes Platières (south) to Samoëns and Morillon (north), Arâches / Les Carroz (west) to Samoëns (east)
  bbox: { s: 45.97, w: 6.60, n: 46.10, e: 6.76 },
  snowAoi: [6.600, 45.970, 6.760, 46.100],
  // no domain report: each village has its own Lumiplan bulletin (RESORTS[…].report); station=grand-massif also
  // exists (Grandes Platières, La Kédeuze, Morillon Les Esserts)
  // ---- runs pipeline (scripts/pistes/) ----
  runs: {
    KEEP: {},
    // Sixt (east edge) and the nearby areas outside the domain
    OTHER_AREAS: /sixt|salvagny|plaine.joux|praz de lys|sommand|agy/i,
    EXCLUDE_NAMES: /^$/,
    // Resorts: a run belongs to the resort whose reference point is nearest to the run's bottom half.
    // `village` = the front de neige used for "top to village" routes (IGN positions).
    RESORTS: [
      { id: 'flaine', name: 'Flaine', ref: [6.700, 45.995], village: [6.6935, 46.0053] },
      { id: 'les-carroz', name: 'Les Carroz', ref: [6.655, 46.028], village: [6.6392, 46.0263] },
      { id: 'morillon', name: 'Morillon', ref: [6.678, 46.058], village: [6.6730, 46.0649] },
      { id: 'samoens', name: 'Samoëns', ref: [6.703, 46.050], village: [6.6969, 46.0545] },
    ],
    // official run list: NO Lumiplan interactive map found (8 Dec 2026: names Grand-Massif, grand-massif, GrandMassif,
    // Le-Grand-Massif, Flaine, Samoens, Les-Carroz, Morillon and variants all NOT_FOUND; grand-massif.com shows a PDF
    // map). Placeholder for the coordinator: this map name does not exist.
    OFFICIAL: null, // no Lumiplan interactive map for this area (checked 8 Dec 2026): OpenStreetMap alone
    MELT_POINT: [6.68, 46.02],
  },
  // ---- runs app (assets/pistes/): opening view, official map, texts. `unit`: 'sector' or 'resort' (villages) ----
  runsApp: {
    unit: 'resort', center: [6.685, 46.032], zoom: 12.0,
    official: { url: 'https://www.grand-massif.com/plan-des-pistes/', host: 'grand-massif.com', of: { fr: 'du Grand Massif', en: 'Grand Massif' } },
    short: { 'les-carroz': 'Les Carroz' },
    kicker: { fr: 'Le Grand Massif en chiffres', en: 'Le Grand Massif in numbers' },
    lead: { fr: 'Longueur, dénivelé, pente, soleil, neige : chaque piste du Grand Massif, de Flaine à Samoëns, calculée à partir du relief LiDAR de l’IGN et de la carte OpenStreetMap. Touchez une piste sur la carte pour ouvrir sa fiche.',
      en: 'Length, drop, slope, sun, snow: every run of Le Grand Massif, from Flaine to Samoëns, computed from the IGN LiDAR terrain and the OpenStreetMap map. Tap a run on the map to open its card.' },
    unitsNote: { fr: 'reliées skis aux pieds', en: 'linked on skis' },
    weather: { fr: 'Neige & météo au Grand Massif', en: 'Snow & weather in Le Grand Massif' },
    calib: { fr: 'calée sur Les Sybelles (même méthode)', en: 'calibrated on Les Sybelles (same method)' },
  },
};

// Météo-France avalanche bulletin (BERA): massif Chablais (meteofrance.com station pages of Flaine, Les Carroz and
// Samoëns name it). The danger level is relayed by each village's Lumiplan bulletin.
const CHABLAIS = { fr: 'massif du Chablais', en: 'Chablais massif', pick: 'Chablais', url: 'https://meteofrance.com/meteo-montagne/chablais' };

// Météo-France stations (département 74). nivo: manual snow observations (06 and 12 UTC) in the ski season: Flaine
// (1,620 m) and Les Carroz – La Kédeuze (1,760 m; serves Les Carroz, Samoëns 1600 and Morillon). Flaine had not
// reported yet this season on 8 Dec 2026 (last: April 2026). auto: Flaine (1,611 m; temperature, precipitation, snow
// depth, hourly) and Les Carroz (1,151 m; temperature and precipitation hourly, snow depth once a day at 06 UTC).
// Samoëns (785 m) and Morillon have no snow measurement (Samoëns: temperature only).
const st = (id, name, elev, lat, lon, kind, at, of, short) => ({ id, name, short: short || name, elev, lat, lon, kind, at, of });
const NIVO_FLAINE = st('74014400', 'Flaine', 1620, 46.0035, 6.697333, 'nivo', { fr: 'à Flaine', en: 'at Flaine' }, { fr: 'de Flaine', en: 'of Flaine' });
const NIVO_KEDEUZE = st('74014402', 'La Kédeuze', 1760, 46.027667, 6.665667, 'nivo', { fr: 'à la Kédeuze', en: 'at La Kédeuze' }, { fr: 'de la Kédeuze', en: 'of La Kédeuze' }, 'Kédeuze');
const AUTO_FLAINE = st('74014004', 'Flaine', 1611, 46.002833, 6.697167, 'auto', { fr: 'à Flaine', en: 'at Flaine' }, { fr: 'de Flaine', en: 'of Flaine' });
const AUTO_CARROZ = st('74014002', 'Les Carroz', 1151, 46.024667, 6.644, 'auto', { fr: 'aux Carroz', en: 'at Les Carroz' }, { fr: 'des Carroz', en: 'of Les Carroz' });

const village = (o, nivo, auto) => ({ ...o, nivo, auto, stations: [nivo, auto], ava: CHABLAIS, avaMassif: 'Chablais' });
export const RESORTS = {
  flaine: village({
    id: 'flaine', name: 'Flaine', app: 'Flaine Météo',
    at: { fr: 'à Flaine', en: 'at Flaine' }, of: { fr: 'de Flaine', en: 'of Flaine' },
    // Flaine Forum, resort centre (IGN, 1,607 m); top: Les Grandes Platières (IGN summit, 2,478 m; the cable car
    // arrives there; "2,500 m" for the resort and the Lumiplan bulletin)
    lat: 46.0053, lon: 6.6935, elev: 1600,
    base: { z: 1600, name: 'Flaine' },
    top: { z: 2478, at: [45.9843, 6.7223], name: 'Les Grandes Platières', short: 'Gdes Platières' },
    low: { z: 1117, name: 'Les Carroz' },
    levels: [
      { z: 1117, fr: 'Les Carroz', en: 'Les Carroz' },
      { z: 1600, fr: 'Flaine', en: 'Flaine' },
      { z: 2000, fr: 'Mi-pentes', en: 'Mid-slopes' },
      { z: 2431, fr: 'Aup de Véran', en: 'Aup de Véran' },
      { z: 2478, fr: 'Les Grandes Platières', en: 'Les Grandes Platières' },
    ],
    map: { center: [6.7050, 45.9950], zoom: 12.6 },
    resortPage: { fr: 'https://www.flaine.com/', en: 'https://www.flaine.com/en/' },
    camsPage: 'https://www.flaine.com/webcams/',
    report: { source: 'lumiplan', station: 'flaine' },
    dataDir: '',
  }, NIVO_FLAINE, AUTO_FLAINE),
  'les-carroz': village({
    id: 'les-carroz', name: 'Les Carroz', app: 'Les Carroz Météo',
    at: { fr: 'aux Carroz', en: 'at Les Carroz' }, of: { fr: 'des Carroz', en: 'of Les Carroz' },
    // village centre (IGN, 1,117 m; "1,140 m" for the resort); top: Tête des Saix (IGN 2,116 m, named "Tête du Pré des
    // Saix" by IGN; 2,120 m in the Lumiplan bulletin). low: Arâches (IGN, 1,020 m).
    lat: 46.0263, lon: 6.6392, elev: 1120,
    base: { z: 1120, name: 'Les Carroz' },
    top: { z: 2116, at: [46.0312, 6.6973], name: 'Tête des Saix', short: 'Tête des Saix' },
    low: { z: 1020, name: 'Arâches' },
    levels: [
      { z: 1020, fr: 'Arâches', en: 'Arâches' },
      { z: 1120, fr: 'Les Carroz', en: 'Les Carroz' },
      { z: 1465, fr: 'Les Molliets', en: 'Les Molliets' },
      { z: 1760, fr: 'La Kédeuze', en: 'La Kédeuze' },
      { z: 2116, fr: 'Tête des Saix', en: 'Tête des Saix' },
    ],
    map: { center: [6.6600, 46.0300], zoom: 12.6 },
    resortPage: { fr: 'https://www.lescarroz.com/', en: 'https://www.lescarroz.com/en/' },
    camsPage: 'https://www.lescarroz.com/webcams/',
    report: { source: 'lumiplan', station: 'les-carroz' },
    dataDir: 'les-carroz/',
  }, NIVO_KEDEUZE, AUTO_CARROZ),
  samoens: village({
    id: 'samoens', name: 'Samoëns', app: 'Samoëns Météo',
    at: { fr: 'à Samoëns', en: 'at Samoëns' }, of: { fr: 'de Samoëns', en: 'of Samoëns' },
    // The skiing starts at Samoëns 1600 (Plateau des Saix, IGN 1,581 m; 1,600 m in the Lumiplan bulletin), reached by
    // the Grand Massif Express gondola from the valley; the village itself (IGN, 698 m) is the low level.
    // Top: Tête des Saix (IGN 2,116 m; 2,120 m in the Lumiplan bulletin).
    lat: 46.0545, lon: 6.6969, elev: 1580,
    base: { z: 1580, name: 'Samoëns 1600' },
    top: { z: 2116, at: [46.0312, 6.6973], name: 'Tête des Saix', short: 'Tête des Saix' },
    low: { z: 700, name: 'Samoëns' },
    levels: [
      { z: 700, fr: 'Samoëns', en: 'Samoëns' },
      { z: 1580, fr: 'Samoëns 1600', en: 'Samoëns 1600' },
      { z: 2116, fr: 'Tête des Saix', en: 'Tête des Saix' },
    ],
    map: { center: [6.7050, 46.0650], zoom: 12.4 },
    resortPage: { fr: 'https://www.samoens.com/', en: 'https://www.samoens.com/en/' },
    camsPage: 'https://www.grand-massif.com/webcams/',
    report: { source: 'lumiplan', station: 'samoens' },
    dataDir: 'samoens/',
  }, NIVO_KEDEUZE, AUTO_FLAINE),
  morillon: village({
    id: 'morillon', name: 'Morillon', app: 'Morillon Météo',
    at: { fr: 'à Morillon', en: 'at Morillon' }, of: { fr: 'de Morillon', en: 'of Morillon' },
    // front de neige: Morillon 1100, Les Esserts (IGN, 1,083 m; 1,077 m in the Lumiplan bulletin); the village (IGN,
    // 691 m) is the low level. Top: Le Sairon (1,714 m, Lumiplan bulletin; not found in the IGN geocoder).
    lat: 46.0649, lon: 6.6730, elev: 1080,
    base: { z: 1080, name: 'Morillon 1100' },
    top: { z: 1714, at: [46.0407, 6.6679], name: 'Le Sairon', short: 'Sairon' },
    low: { z: 690, name: 'Morillon' },
    levels: [
      { z: 690, fr: 'Morillon', en: 'Morillon' },
      { z: 1080, fr: 'Les Esserts', en: 'Les Esserts' },
      { z: 1714, fr: 'Le Sairon', en: 'Le Sairon' },
      { z: 2116, fr: 'Tête des Saix', en: 'Tête des Saix' },
    ],
    map: { center: [6.6800, 46.0600], zoom: 12.6 },
    resortPage: { fr: 'https://www.grand-massif.com/', en: 'https://www.grand-massif.com/en/' },
    camsPage: 'https://www.grand-massif.com/webcams/',
    report: { source: 'lumiplan', station: 'morillon' },
    dataDir: 'morillon/',
  }, NIVO_KEDEUZE, AUTO_CARROZ),
};

export const COMMON = {
  // the domain's default stations (each village names its own above)
  nivo: NIVO_FLAINE, auto: AUTO_FLAINE,
  stations: [NIVO_FLAINE, AUTO_FLAINE],
  // Météo-France stations measuring snow depth in and around the domain, used to calibrate the snow-on-the-ground
  // map; slope (°) and aspect (direction faced, ° from N) from IGN RGE ALTI over ±50 m
  snowStations: [
    { id: '74014400', name: 'Flaine', elev: 1620, lat: 46.0035, lon: 6.697333, manual: true, slope: 26, aspect: 255 },
    { id: '74014004', name: 'Flaine (auto)', elev: 1611, lat: 46.002833, lon: 6.697167, slope: 9, aspect: 292 },
    { id: '74014402', name: 'La Kédeuze', elev: 1760, lat: 46.027667, lon: 6.665667, manual: true, slope: 13, aspect: 254 },
    // automatic station; its snow depth is read once a day (06 UTC)
    { id: '74014002', name: 'Les Carroz', elev: 1151, lat: 46.024667, lon: 6.644, slope: 10, aspect: 306 },
    { id: '74252001', name: 'Saint-Sigismond', elev: 1020, lat: 46.076333, lon: 6.612167, manual: true, slope: 15, aspect: 199 },
    { id: '74134400', name: 'Les Gets', elev: 1530, lat: 46.165833, lon: 6.659167, manual: true, slope: 10, aspect: 122 },
    { id: '74290003', name: 'Vallorcine (auto)', elev: 1326, lat: 46.020333, lon: 6.919167, slope: 4, aspect: 20 },
    { id: '74056005', name: 'Le Tour (auto)', elev: 1500, lat: 46.003833, lon: 6.9485, slope: 8, aspect: 260 },
    { id: '74136005', name: 'Le Grand-Bornand (auto)', elev: 1430, lat: 45.973333, lon: 6.471833, slope: 11, aspect: 350 },
  ],
  bounds: [[6.45, 45.90], [6.91, 46.17]],
  // map labels (IGN geocoder positions, RGE ALTI elevations; summits: highest RGE ALTI point within 250 m)
  places: [
    { name: 'Flaine', lat: 46.0053, lon: 6.6935, z: 1607, kind: 'village' },
    { name: 'Les Carroz', lat: 46.0263, lon: 6.6392, z: 1117, kind: 'village' },
    { name: 'Samoëns', lat: 46.0826, lon: 6.7249, z: 698, kind: 'village' },
    { name: 'Morillon', lat: 46.0829, lon: 6.6748, z: 691, kind: 'village' },
    { name: 'Samoëns 1600', lat: 46.0545, lon: 6.6969, z: 1581, kind: 'hamlet' },
    { name: 'Morillon 1100', lat: 46.0649, lon: 6.6730, z: 1083, kind: 'hamlet' },
    { name: 'Flaine Forêt', lat: 46.0076, lon: 6.6903, z: 1678, kind: 'hamlet' },
    { name: 'Les Molliets', lat: 46.0220, lon: 6.6712, z: 1465, kind: 'hamlet' },
    { name: 'La Kédeuze', lat: 46.0270, lon: 6.6661, z: 1758, kind: 'hamlet' },
    { name: 'Arâches', lat: 46.0396, lon: 6.6363, z: 1020, kind: 'hamlet' },
    { name: 'Vercland', lat: 46.0714, lon: 6.7051, z: 842, kind: 'hamlet' },
    { name: 'Lac de Gers', lat: 46.0266, lon: 6.7292, z: 1530, kind: 'hamlet' },
    { name: 'Les Grandes Platières', lat: 45.9843, lon: 6.7223, z: 2478, kind: 'peak' },
    { name: 'Tête Pelouse', lat: 45.9999, lon: 6.7335, z: 2472, kind: 'peak' },
    { name: 'Aup de Véran', lat: 45.9831, lon: 6.6925, z: 2431, kind: 'peak' },
    { name: 'Tête des Saix', lat: 46.0312, lon: 6.6973, z: 2116, kind: 'peak' },
    { name: 'Pointe de Cupoire', lat: 46.0345, lon: 6.6768, z: 1871, kind: 'peak' },
  ],
};

// Tabular API resources of Météo-France hourly data for département 74 (data.gouv.fr)
export const MF = {
  latest: 'ecc5739f-2e98-4600-a1c4-79e05a7991c9',
  previous: '1932d367-8922-4eab-9faa-439ab4947753',
};

// Webcams. Trinum stills (Grand Massif and Les Carroz cameras, as for La Clusaz) are overwritten in place; `link` opens
// their Webcam-hd viewer. Skaping panorama (Tête des Saix): a still every `step` minutes (Paris time, at minute
// `offset`) in the public archive (path); `page` (Skaping viewer) opens as the live view. All probed 8 Dec 2026
// (stills updated that morning). Not used: Skaping flaine/veret and flaine/desert-blanc (no capture since Aug / Apr
// 2026), Trinum "Feulatière" (Oct 2026) and "Piste des Cascades" (2025).
const SK = 'https://www.skaping.com/';
const TRINUM = 'https://www.trinum.com/ibox/ftpcam/';
const VIEWER = 'https://app.webcam-hd.com/';
const SAIX_SK = { id: 'saix', page: `${SK}tete-des-saix`, path: 'tete-de-saix', step: 30, offset: 2, fr: 'Tête des Saix', en: 'Tête des Saix', subFr: 'Panoramique · 2 120 m', subEn: 'Panorama · 2,120 m' };
const FLAINE_CAMS = [
  { id: 'foret', still: `${TRINUM}grand-massif_flaine-1600.jpg`, link: `${VIEWER}grand-massif/grand-massif_flaine-1600`, fr: 'Flaine Forêt', en: 'Flaine Forêt', subFr: 'Flaine · 1 600 m', subEn: 'Flaine · 1,600 m' },
  { id: 'platieres', still: `${TRINUM}grand-massif_flaine-grandes-platieres.jpg`, link: `${VIEWER}grand-massif/grand-massif_flaine-grandes-platieres`, fr: 'Les Grandes Platières', en: 'Les Grandes Platières', subFr: 'Sommet du domaine', subEn: 'Top of the ski area' },
  { id: 'desert-blanc', still: `${TRINUM}grand-massif_flaine-tsd6-desert-blanc-g2.jpg`, link: `${VIEWER}grand-massif/flaine-tsd6-desert-blanc-g2`, fr: 'Désert Blanc', en: 'Désert Blanc', subFr: 'Flaine · sur les pistes', subEn: 'Flaine · on the slopes' },
  { id: 'aup-de-veran', still: `${TRINUM}grand-massif_aup-de-veran.jpg`, link: `${VIEWER}grand-massif/aup-de-veran`, fr: 'Aup de Véran', en: 'Aup de Véran', subFr: 'Flaine', subEn: 'Flaine' },
];
const CARROZ_CAMS = [
  { id: 'front', still: `${TRINUM}lescarroz_front-de-neige.jpg`, link: `${VIEWER}lescarroz/front-de-neige`, fr: 'Front de neige', en: 'Snow front', subFr: 'Les Carroz', subEn: 'Les Carroz' },
  { id: 'village', still: `${TRINUM}lescarroz_vue-village.jpg`, link: `${VIEWER}lescarroz/vue-village`, fr: 'Vue du village', en: 'Village view', subFr: 'Les Carroz', subEn: 'Les Carroz' },
  { id: 'telecabine', still: `${TRINUM}carroz.jpg`, link: `${VIEWER}lescarroz/arrivee-telecabine`, fr: 'Arrivée de la télécabine', en: 'Gondola top station', subFr: 'Les Carroz', subEn: 'Les Carroz' },
  { id: 'molliets', still: `${TRINUM}lescarroz_les-molliets-1500.jpg`, link: `${VIEWER}lescarroz/les-molliets-1500`, fr: 'Les Molliets', en: 'Les Molliets', subFr: 'Les Carroz · 1 500 m', subEn: 'Les Carroz · 1,500 m' },
  { id: 'cupoire', still: `${TRINUM}lescarroz_pointe-de-cupoire.jpg`, link: `${VIEWER}lescarroz/pointe-de-cupoire`, fr: 'Pointe de Cupoire', en: 'Pointe de Cupoire', subFr: 'Les Carroz · sur les pistes', subEn: 'Les Carroz · on the slopes' },
  { id: 'saix', still: `${TRINUM}lescarroz_tete-des-saix.jpg`, link: `${VIEWER}lescarroz/carroz-2100`, fr: 'Les Carroz 2100', en: 'Les Carroz 2100', subFr: 'Tête des Saix', subEn: 'Tête des Saix' },
];
const SAMOENS_CAMS = [
  SAIX_SK,
  { id: 'saix-trinum', still: `${TRINUM}grand-massif_samoens-tete-des-saix.jpg`, link: `${VIEWER}grand-massif/grand-massif_samoens-tete-des-saix`, fr: 'Samoëns · Tête des Saix', en: 'Samoëns · Tête des Saix', subFr: 'Sommet du secteur', subEn: 'Top of the sector' },
];
const MORILLON_CAMS = [
  { id: 'esserts', still: `${TRINUM}grand-massif_morillon-1100.jpg`, link: `${VIEWER}grand-massif/grand-massif_morillon-1100`, fr: 'Les Esserts', en: 'Les Esserts', subFr: 'Morillon 1100', subEn: 'Morillon 1100' },
  { id: 'sairon', still: `${TRINUM}grand-massif_sairon.jpg`, link: `${VIEWER}grand-massif/sairon`, fr: 'Le Sairon', en: 'Le Sairon', subFr: 'Morillon · 1 714 m', subEn: 'Morillon · 1,714 m' },
  SAIX_SK,
];
export const cams = id => ({ 'les-carroz': CARROZ_CAMS, samoens: SAMOENS_CAMS, morillon: MORILLON_CAMS }[id] || FLAINE_CAMS);
