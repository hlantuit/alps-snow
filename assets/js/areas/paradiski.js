// Paradiski (Tarentaise, Savoie): La Plagne and Les Arcs / Peisey-Vallandry, linked by the Vanoise Express. Two villages
// with their own weather page (/la-plagne/, /les-arcs/), one shared runs section (/paradiski/pistes/). Shared data in
// paradiski/data/; per-village files (climate.json, bulletin.json, resort.json) in paradiski/data/<dataDir>.
// Peisey-Vallandry has no page of its own (no Météo-France station, no resort bulletin of its own: it is in the Les Arcs
// bulletin's domain); it is a runs sector. Positions and elevations: IGN (geocoder, RGE ALTI); lift altitudes: the
// Lumiplan interactive map of Paradiski; stations: Météo-France hourly data of département 73 (8 Dec 2026).
export const DOMAIN = { id: 'paradiski', name: 'Paradiski', region: { fr: 'Tarentaise, Savoie', en: 'Tarentaise, Savoie' },
  at: { fr: 'à Paradiski', en: 'in Paradiski' }, of: { fr: 'de Paradiski', en: 'of Paradiski' }, mapLabel: 'Relief de Paradiski',
  credits: { fr: 'Webcams <a href="https://www.la-plagne.com/decouvrir-la-plagne/domaine-skiable/webcams" target="_blank" rel="noopener">La Plagne</a>, <a href="https://www.lesarcs.com/fr/webcams" target="_blank" rel="noopener">Les Arcs</a> (Trinum / Webcam-hd) · bulletins des stations Lumiplan',
    en: 'Webcams <a href="https://www.la-plagne.com/decouvrir-la-plagne/domaine-skiable/webcams" target="_blank" rel="noopener">La Plagne</a>, <a href="https://www.lesarcs.com/fr/webcams" target="_blank" rel="noopener">Les Arcs</a> (Trinum / Webcam-hd) · resort reports Lumiplan' },
  // ---- the box of the domain (lon/lat): map, IGN vectors, OpenStreetMap runs, Sentinel-2 snow ----
  // Champagny-en-Vanoise (south) to Bourg-Saint-Maurice / Arc 1600 (north), Montalbert (west) to Villaroger and the
  // Aiguille Rouge (east)
  bbox: { s: 45.45, w: 6.62, n: 45.625, e: 6.89 },
  snowAoi: [6.620, 45.450, 6.890, 45.625],
  // no domain report: each village has its own Lumiplan bulletin (RESORTS[…].report)
  // ---- runs pipeline (scripts/pistes/) ----
  runs: {
    CHAIN: ["Mont Blanc|blue", "Levasset|blue", "Trieuse|blue", "Hara-Kiri|red", "Plan|blue", "Replat|blue", "Les Murs|black", "Palsembleu|black"],
    // The box may touch Sainte-Foy-Tarentaise (east edge) and La Rosière (north-east corner): removed by their OSM
    // ski-area outlines (landuse=winter_sports).
    KEEP: {},
    OTHER_AREAS: /sainte.foy|rosi[eè]re|courchevel|pralognan|tignes/i,
    EXCLUDE_NAMES: /^$/,
    // Resorts: a run belongs to the resort whose reference point is nearest to the run's bottom half.
    // `village` = the front de neige used for "top to village" routes (IGN geocoder positions); `ref` = a point in
    // each sector's ski area (chosen on the map, not measured).
    RESORTS: [
      { id: 'montalbert', name: 'Montalbert', ref: [6.645, 45.525], village: [6.6370, 45.5341] },
      { id: 'plagne-centre', name: 'Plagne Centre', ref: [6.680, 45.502], village: [6.6771, 45.5077] },
      { id: 'plagne-bellecote', name: 'Plagne Bellecôte', ref: [6.712, 45.505], village: [6.6984, 45.5129] },
      { id: 'champagny', name: 'Champagny-en-Vanoise', ref: [6.700, 45.470], village: [6.6962, 45.4549] },
      { id: 'montchavin', name: 'Montchavin-Les Coches', ref: [6.725, 45.545], village: [6.7364, 45.5587] },
      { id: 'peisey-vallandry', name: 'Peisey-Vallandry', ref: [6.775, 45.545], village: [6.7637, 45.5513] },
      { id: 'arc-1600', name: 'Arc 1600', ref: [6.785, 45.588], village: [6.7948, 45.5938] },
      { id: 'arc-1800', name: 'Arc 1800', ref: [6.795, 45.568], village: [6.7804, 45.5733] },
      { id: 'arc-2000', name: 'Arc 1950 – Arc 2000', ref: [6.835, 45.560], village: [6.8331, 45.5722] },
      { id: 'villaroger', name: 'Villaroger', ref: [6.865, 45.578], village: [6.8751, 45.5905] },
    ],
    // official run list: the Lumiplan interactive map of Paradiski embedded on la-plagne.com (259 downhill / park
    // trails on 8 Dec 2026; names, colours, no GPS lines)
    OFFICIAL: { map: 'Paradiski', min: 180, source: 'https://www.la-plagne.com/ (Lumiplan, Paradiski)' },
    MELT_POINT: [6.75, 45.53],
  },
  // ---- runs app (assets/pistes/): opening view, official map, texts. `unit`: 'sector' or 'resort' (villages) ----
  runsApp: {
    unit: 'resort', center: [6.755, 45.535], zoom: 11.2,
    official: { url: 'https://www.la-plagne.com/decouvrir-la-plagne/domaine-skiable/plan-des-pistes', host: 'la-plagne.com', of: { fr: 'de Paradiski', en: 'Paradiski' } },
    short: { 'plagne-centre': 'Plagne Centre', 'plagne-bellecote': 'Bellecôte', champagny: 'Champagny', montchavin: 'Montchavin', 'peisey-vallandry': 'Peisey-Vallandry', 'arc-2000': 'Arc 2000' },
    kicker: { fr: 'Paradiski en chiffres', en: 'Paradiski in numbers' },
    lead: { fr: 'Longueur, dénivelé, pente, soleil, neige : chaque piste de Paradiski, de La Plagne aux Arcs, calculée à partir du relief LiDAR de l’IGN et de la carte OpenStreetMap. Touchez une piste sur la carte pour ouvrir sa fiche.',
      en: 'Length, drop, slope, sun, snow: every run of Paradiski, from La Plagne to Les Arcs, computed from the IGN LiDAR terrain and the OpenStreetMap map. Tap a run on the map to open its card.' },
    unitsNote: { fr: 'reliées par le Vanoise Express', en: 'linked by the Vanoise Express' },
    weather: { fr: 'Neige & météo à Paradiski', en: 'Snow & weather in Paradiski' },
    calib: { fr: 'calée sur Les Sybelles (même méthode)', en: 'calibrated on Les Sybelles (same method)' },
  },
};

// Météo-France avalanche bulletin (BERA): La Plagne is in massif Vanoise (OPP10), Les Arcs in massif Haute-Tarentaise
// (OPP06), as given by meteofrance.com's resort pages (meteo-montagne/la-plagne, …/les-arcs-bourg-st-maurice).
const VANOISE = { fr: 'massif de la Vanoise', en: 'Vanoise massif', pick: 'Vanoise', url: 'https://meteofrance.com/meteo-montagne/vanoise' };
const HTE_TARENTAISE = { fr: 'massif de la Haute-Tarentaise', en: 'Haute-Tarentaise massif', pick: 'Haute-Tarentaise', url: 'https://meteofrance.com/meteo-montagne/haute-tarentaise' };

// Météo-France stations (département 73; positions and elevations as listed by Météo-France). nivo: manual snow
// observations (06 and 12 UTC) in the ski season. La Plagne: nivo at Plagne Centre and an automatic station (T,
// precipitation, snow depth) at 2,120 m. Les Arcs: the nivo site is at Arc 1950 (2,040 m; reported irregularly, last on
// 30 Nov 2026); the nearest automatic station measuring snow is Bourg-Saint-Maurice (865 m, valley floor, linked by the
// funicular). Peisey-Nancroix Rosuel (1,557 m) measures no snow depth, so it is not used.
const st = (id, name, elev, lat, lon, kind, at, of, short, km) => ({ id, name, short: short || name, elev, lat, lon, kind, at, of, ...(km ? { km } : {}) });
const NIVO_PLAGNE = st('73150400', 'La Plagne', 1980, 45.506833, 6.678667, 'nivo', { fr: 'à La Plagne', en: 'at La Plagne' }, { fr: 'de La Plagne', en: 'of La Plagne' });
const AUTO_PLAGNE = st('73150004', 'La Plagne 2 120 m', 2120, 45.500333, 6.675167, 'auto', { fr: 'à La Plagne', en: 'at La Plagne' }, { fr: 'de La Plagne', en: 'of La Plagne' }, 'La Plagne');
const NIVO_ARCS = st('73054401', 'Les Arcs', 2040, 45.573333, 6.826667, 'nivo', { fr: 'aux Arcs', en: 'at Les Arcs' }, { fr: 'des Arcs', en: 'of Les Arcs' });
const AUTO_BOURG = st('73054001', 'Bourg-Saint-Maurice', 865, 45.612667, 6.763333, 'auto', { fr: 'à Bourg-Saint-Maurice', en: 'at Bourg-Saint-Maurice' }, { fr: 'de Bourg-Saint-Maurice', en: 'of Bourg-Saint-Maurice' }, 'Bourg-St-Maurice', 5);

const village = (o, nivo, auto, ava, avaMassif) => ({ ...o, nivo, auto, stations: [nivo, auto], ava, avaMassif });
export const RESORTS = {
  'la-plagne': village({
    id: 'la-plagne', name: 'La Plagne', app: 'La Plagne Météo',
    at: { fr: 'à La Plagne', en: 'at La Plagne' }, of: { fr: 'de La Plagne', en: 'of La Plagne' },
    // Plagne Centre (IGN geocoder, RGE ALTI 1,964 m); top: the Glaciers chairlifts at 3,080 m ("Live 3000"; Lumiplan
    // map and la-plagne.com webcam page)
    lat: 45.5077, lon: 6.6771, elev: 1970,
    base: { z: 1970, name: 'Plagne Centre' },
    top: { z: 3080, at: [45.4972, 6.7727], name: 'Glacier de Bellecôte', short: 'Glacier' },
    low: { z: 1250, name: 'Montchavin' },
    levels: [
      { z: 1250, fr: 'Montchavin', en: 'Montchavin' },
      { z: 1970, fr: 'Plagne Centre', en: 'Plagne Centre' },
      { z: 2500, fr: 'Grande Rochette', en: 'Grande Rochette' },
      { z: 2720, fr: 'Roche de Mio', en: 'Roche de Mio' },
      { z: 3080, fr: 'Glacier de Bellecôte', en: 'Bellecôte glacier' },
    ],
    map: { center: [6.7000, 45.5050], zoom: 12.2 },
    resortPage: { fr: 'https://www.la-plagne.com/', en: 'https://en.la-plagne.com/' },
    camsPage: 'https://www.la-plagne.com/decouvrir-la-plagne/domaine-skiable/webcams',
    report: { source: 'lumiplan', station: 'la-plagne' },
    dataDir: '',
  }, NIVO_PLAGNE, AUTO_PLAGNE, VANOISE, 'Vanoise'),
  'les-arcs': village({
    id: 'les-arcs', name: 'Les Arcs', app: 'Les Arcs Météo',
    at: { fr: 'aux Arcs', en: 'at Les Arcs' }, of: { fr: 'des Arcs', en: 'of Les Arcs' },
    // Arc 1800 (IGN geocoder, RGE ALTI 1,727 m); top: Aiguille Rouge (IGN summit 3,226 m; the cable car arrives at
    // 3,210 m on the Lumiplan map)
    lat: 45.5733, lon: 6.7804, elev: 1730,
    base: { z: 1730, name: 'Arc 1800' },
    top: { z: 3226, at: [45.5518, 6.8486], name: 'Aiguille Rouge', short: 'Aig. Rouge' },
    low: { z: 810, name: 'Bourg-Saint-Maurice' },
    levels: [
      { z: 810, fr: 'Bourg-Saint-Maurice', en: 'Bourg-Saint-Maurice' },
      { z: 1610, fr: 'Arc 1600', en: 'Arc 1600' },
      { z: 1730, fr: 'Arc 1800', en: 'Arc 1800' },
      { z: 2140, fr: 'Arc 2000', en: 'Arc 2000' },
      { z: 2830, fr: 'Grand Col', en: 'Grand Col' },
      { z: 3226, fr: 'Aiguille Rouge', en: 'Aiguille Rouge' },
    ],
    map: { center: [6.8050, 45.5650], zoom: 12.3 },
    resortPage: { fr: 'https://www.lesarcs.com/fr', en: 'https://www.lesarcs.com/en' },
    camsPage: 'https://www.lesarcs.com/fr/webcams',
    // the bulletin's points: Grand Col 3,000 m, Arc 2000, Arc 1800, Arc 1600, Bourg-Saint-Maurice
    report: { source: 'lumiplan', station: 'les-arcs' },
    dataDir: 'les-arcs/',
  }, NIVO_ARCS, AUTO_BOURG, HTE_TARENTAISE, 'Haute-Tarentaise'),
};

export const COMMON = {
  // the domain's default stations (each village names its own above)
  nivo: NIVO_PLAGNE, auto: AUTO_PLAGNE,
  stations: [NIVO_PLAGNE, AUTO_PLAGNE],
  // Météo-France stations measuring snow depth in and around Paradiski, used to calibrate the snow-on-the-ground map;
  // slope (°) and aspect (direction faced, ° from N) from IGN RGE ALTI over ±50 m
  snowStations: [
    { id: '73150400', name: 'La Plagne', elev: 1980, lat: 45.506833, lon: 6.678667, manual: true, slope: 9, aspect: 77 },
    { id: '73150004', name: 'La Plagne (auto)', elev: 2120, lat: 45.500333, lon: 6.675167, slope: 11, aspect: 353 },
    { id: '73054401', name: 'Les Arcs', elev: 2040, lat: 45.573333, lon: 6.826667, manual: true, slope: 15, aspect: 284 },
    { id: '73054001', name: 'Bourg-Saint-Maurice', elev: 865, lat: 45.612667, lon: 6.763333, slope: 5, aspect: 103 },
    { id: '73071403', name: 'Bellecôte (Nivose)', elev: 2992, lat: 45.489, lon: 6.771167, slope: 11, aspect: 229 },
    { id: '73093001', name: 'Grande Parei (Nivose)', elev: 2260, lat: 45.614667, lon: 6.6475, slope: 12, aspect: 139 },
    { id: '73176400', name: 'La Rosière', elev: 1867, lat: 45.629833, lon: 6.848333, manual: true, slope: 11, aspect: 223 },
    { id: '73296005', name: 'Tignes (auto)', elev: 2084, lat: 45.467, lon: 6.907167, slope: 1, aspect: 270 },
  ],
  bounds: [[6.50, 45.38], [7.00, 45.70]],
  // map labels (IGN geocoder positions, RGE ALTI elevations; lift tops from the Lumiplan map)
  places: [
    { name: 'Plagne Centre', lat: 45.5077, lon: 6.6771, z: 1964, kind: 'village' },
    { name: 'Aime 2000', lat: 45.5112, lon: 6.6674, z: 2062, kind: 'hamlet' },
    { name: 'Plagne Bellecôte', lat: 45.5129, lon: 6.6984, z: 1926, kind: 'hamlet' },
    { name: 'Montalbert', lat: 45.5341, lon: 6.6370, z: 1365, kind: 'hamlet' },
    { name: 'Montchavin', lat: 45.5587, lon: 6.7364, z: 1227, kind: 'hamlet' },
    { name: 'Les Coches', lat: 45.5550, lon: 6.7235, z: 1306, kind: 'hamlet' },
    { name: 'Champagny-en-Vanoise', lat: 45.4549, lon: 6.6962, z: 1208, kind: 'hamlet' },
    { name: 'Plan Peisey', lat: 45.5513, lon: 6.7637, z: 1613, kind: 'hamlet' },
    { name: 'Vallandry', lat: 45.5562, lon: 6.7628, z: 1567, kind: 'hamlet' },
    { name: 'Arc 1600', lat: 45.5938, lon: 6.7948, z: 1672, kind: 'hamlet' },
    { name: 'Arc 1800', lat: 45.5733, lon: 6.7804, z: 1727, kind: 'village' },
    { name: 'Arc 1950', lat: 45.5728, lon: 6.8266, z: 2041, kind: 'hamlet' },
    { name: 'Arc 2000', lat: 45.5722, lon: 6.8331, z: 2144, kind: 'hamlet' },
    { name: 'Bourg-Saint-Maurice', lat: 45.6194, lon: 6.7700, z: 819, kind: 'hamlet' },
    { name: 'Roche de Mio', lat: 45.4933, lon: 6.7341, z: 2712, kind: 'peak' },
    { name: 'Glacier de la Chiaupe', lat: 45.4882, lon: 6.7773, z: 3110, kind: 'peak' },
    { name: 'Aiguille Rouge', lat: 45.5518, lon: 6.8486, z: 3226, kind: 'peak' },
    { name: 'Grand Col', lat: 45.5439, lon: 6.8476, z: 2934, kind: 'peak' },
    { name: 'Col de la Chal', lat: 45.5483, lon: 6.8193, z: 2468, kind: 'peak' },
  ],
};

// Tabular API resources of Météo-France hourly data for département 73 (data.gouv.fr), as for Les 3 Vallées
export const MF = {
  latest: '7c18ae09-a2bb-49f5-9f0d-990bc8df78ef', // HOR_departement_73_periode_2025-2026
  previous: '10fcc3fa-d8cf-4b5d-bdda-e758939defdf', // HOR_departement_73_periode_2020-2024
};

// Webcams: Trinum stills (overwritten in place, all answered 200 with a capture of 8 Dec 2026). La Plagne's open the
// camera's page on la-plagne.com (altitudes from that page); Les Arcs' open their Webcam-hd viewer. Left out: cameras
// whose last image was older than a week (Champagny Tour de glace, La Rossa, TSD Mont Blanc).
const TRINUM = 'https://www.trinum.com/ibox/ftpcam/';
const LP = 'https://www.la-plagne.com/decouvrir-la-plagne/domaine-skiable/webcams/';
const VIEWER = 'https://app.webcam-hd.com/lesarcs/';
const PLAGNE_CAMS = [
  { id: 'live-3000', still: `${TRINUM}la-plagne_live-3000.jpg`, link: `${LP}live-3000`, fr: 'Live 3000', en: 'Live 3000', subFr: 'Glacier de Bellecôte · 3 080 m', subEn: 'Bellecôte glacier · 3,080 m' },
  { id: 'roche-de-mio', still: `${TRINUM}la-plagne_roche-de-mio.jpg`, link: `${LP}roche-de-mio`, fr: 'Roche de Mio', en: 'Roche de Mio', subFr: 'La Plagne · 2 700 m', subEn: 'La Plagne · 2,700 m' },
  { id: 'grande-rochette', still: `${TRINUM}la-plagne_la-grande-rochette.jpg`, link: `${LP}grande-rochette`, fr: 'Grande Rochette', en: 'Grande Rochette', subFr: 'La Plagne · 2 500 m', subEn: 'La Plagne · 2,500 m' },
  { id: 'colorado', still: `${TRINUM}la-plagne_colorado.jpg`, link: `${LP}colorado`, fr: 'Colorado', en: 'Colorado', subFr: 'La Plagne · 1 970 m', subEn: 'La Plagne · 1,970 m' },
  { id: 'aime-2000', still: `${TRINUM}la-plagne_aime-2000.jpg`, link: `${LP}aime-2000`, fr: 'Aime 2000', en: 'Aime 2000', subFr: 'La Plagne · 2 100 m', subEn: 'La Plagne · 2,100 m' },
  { id: 'montchavin', still: `${TRINUM}la-plagne_montchavin.jpg`, link: `${LP}montchavin-front-de-neige`, fr: 'Montchavin', en: 'Montchavin', subFr: 'Front de neige · 1 200 m', subEn: 'Snow front · 1,200 m' },
];
const ARCS_CAMS = [
  { id: 'aiguille-rouge', still: `${TRINUM}les_arcs_aiguille.jpg`, link: `${VIEWER}aiguille-rouge`, fr: 'Aiguille Rouge', en: 'Aiguille Rouge', subFr: 'Sommet du domaine · 3 226 m', subEn: 'Top of the ski area · 3,226 m' },
  { id: 'varet', still: `${TRINUM}les_arcs_catex.jpg`, link: `${VIEWER}varet`, fr: 'Varet', en: 'Varet', subFr: 'Arc 2000 · sur les pistes', subEn: 'Arc 2000 · on the slopes' },
  { id: 'arcabulle', still: `${TRINUM}les-arcs_arcabulle.jpg`, link: `${VIEWER}arcabulle`, fr: 'Arcabulle', en: 'Arcabulle', subFr: 'Arc 2000 · sur les pistes', subEn: 'Arc 2000 · on the slopes' },
  { id: 'arpette', still: `${TRINUM}les-arcs_arpette.jpg`, link: `${VIEWER}arpette`, fr: 'Arpette', en: 'Arpette', subFr: 'Arc 1800 · sur les pistes', subEn: 'Arc 1800 · on the slopes' },
  { id: 'grizzly', still: `${TRINUM}peisey-vallandry_grizzly.jpg`, link: `${VIEWER}grizzly`, fr: 'Grizzly', en: 'Grizzly', subFr: 'Peisey-Vallandry', subEn: 'Peisey-Vallandry' },
  { id: 'vanoise-express', still: `${TRINUM}Peisey-Vallandry_vanoise-expresse.jpg`, link: `${VIEWER}vanoise-express`, fr: 'Vanoise Express', en: 'Vanoise Express', subFr: 'Liaison La Plagne – Les Arcs', subEn: 'La Plagne – Les Arcs link' },
];
export const cams = id => (id === 'les-arcs' ? ARCS_CAMS : PLAGNE_CAMS);
