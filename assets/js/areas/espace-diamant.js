// Espace Diamant (Val d'Arly and Beaufortain, Savoie / Haute-Savoie): three villages with their own weather page
// (/les-saisies/, /crest-voland/, /notre-dame-de-bellecombe/), one shared runs section (/espace-diamant/pistes/).
// Shared data in espace-diamant/data/; per-village files (climate.json, bulletin.json, resort.json) in
// espace-diamant/data/<dataDir>. Praz-sur-Arly, Flumet (Haute-Savoie) and Hauteluce are in the domain and on the map,
// without a weather page of their own. Positions and elevations: IGN (geocoder, RGE ALTI; lift tops from BD TOPO
// transport_par_cable); stations: Météo-France hourly data of départements 73 and 74; avalanche massifs: Météo-France
// mountain pages of each commune (8 Dec 2026).
export const DOMAIN = { id: 'espace-diamant', name: 'Espace Diamant', region: { fr: 'Val d’Arly et Beaufortain, Savoie', en: 'Val d’Arly and Beaufortain, Savoie' },
  at: { fr: 'à l’Espace Diamant', en: 'in the Espace Diamant' }, of: { fr: 'de l’Espace Diamant', en: 'of the Espace Diamant' }, mapLabel: 'Relief de l’Espace Diamant',
  credits: { fr: 'Webcams <a href="https://www.skaping.com/crest-voland/lachat" target="_blank" rel="noopener">Skaping</a>, <a href="https://www.lessaisies.com/webcams/" target="_blank" rel="noopener">Les Saisies</a> et <a href="https://www.espacediamant.com/#webcams" target="_blank" rel="noopener">Val d’Arly</a> (Trinum / Webcam-hd) · bulletins des stations Lumiplan',
    en: 'Webcams <a href="https://www.skaping.com/crest-voland/lachat" target="_blank" rel="noopener">Skaping</a>, <a href="https://www.lessaisies.com/en/webcams/" target="_blank" rel="noopener">Les Saisies</a> and <a href="https://www.espacediamant.com/en/" target="_blank" rel="noopener">Val d’Arly</a> (Trinum / Webcam-hd) · resort reports Lumiplan' },
  // ---- the box of the domain (lon/lat): map, IGN vectors, OpenStreetMap runs, Sentinel-2 snow ----
  // Hauteluce / Bisanne (south) to Praz-sur-Arly (north), Flumet / Crest-Voland (west) to the Lanchettes and Jardin
  // lifts above Praz (east). North edge kept at 45.84, the south edge of La Clusaz's box.
  bbox: { s: 45.72, w: 6.46, n: 45.84, e: 6.65 },
  snowAoi: [6.460, 45.720, 6.650, 45.840],
  // no domain report: each village has its own Lumiplan bulletin (RESORTS[…].report)
  // ---- runs pipeline (scripts/pistes/) ----
  runs: {
    // The box may touch the Évasion Mont-Blanc lifts (Megève / Mont Joly, north-east), La Giettaz (north-west) and
    // Arêches-Beaufort (south): removed by their OSM ski-area outlines (landuse=winter_sports).
    KEEP: {},
    OTHER_AREAS: /clusaz|giettaz|evasion|évasion|meg[eè]ve|mont joly|contamines|ar[eê]ches|beaufort/i,
    EXCLUDE_NAMES: /^$/,
    // Resorts: a run belongs to the resort whose reference point is nearest to the run's bottom half.
    // `village` = the front de neige used for "top to village" routes. Flumet (Évettes, Seigneurs lifts) has no
    // sector of its own: its runs go to Notre-Dame-de-Bellecombe or Praz-sur-Arly (nearest reference point).
    RESORTS: [
      { id: 'les-saisies', name: 'Les Saisies', ref: [6.535, 45.760], village: [6.5407, 45.7561] },
      { id: 'hauteluce', name: 'Hauteluce', ref: [6.575, 45.762], village: [6.5800, 45.7496] },
      { id: 'crest-voland', name: 'Crest-Voland', ref: [6.518, 45.789], village: [6.5100, 45.7960] },
      { id: 'notre-dame-de-bellecombe', name: 'Notre-Dame-de-Bellecombe', ref: [6.550, 45.800], village: [6.5244, 45.8077] },
      { id: 'praz-sur-arly', name: 'Praz-sur-Arly', ref: [6.585, 45.808], village: [6.5702, 45.8366] },
    ],
    // official run list: the Lumiplan interactive map of the Espace Diamant (196 alpine runs, boardercross and
    // graded snowparks on 8 Dec 2026; names, colours; no GPS lines)
    OFFICIAL: { map: 'espace-diamant', min: 137, source: 'https://www.espacediamant.com/ (Lumiplan)' },
    MELT_POINT: [6.55, 45.77],
  },
  // ---- runs app (assets/pistes/): opening view, official map, texts. `unit`: 'sector' or 'resort' (villages) ----
  runsApp: {
    unit: 'resort', center: [6.550, 45.783], zoom: 11.8,
    official: { url: 'https://www.espacediamant.com/#pistes', host: 'espacediamant.com', of: { fr: 'de l’Espace Diamant', en: 'Espace Diamant' } },
    short: { 'notre-dame-de-bellecombe': 'ND-de-Bellecombe' },
    kicker: { fr: 'L’Espace Diamant en chiffres', en: 'The Espace Diamant in numbers' },
    lead: { fr: 'Longueur, dénivelé, pente, soleil, neige : chaque piste de l’Espace Diamant, des Saisies à Praz-sur-Arly, calculée à partir du relief LiDAR de l’IGN et de la carte OpenStreetMap. Touchez une piste sur la carte pour ouvrir sa fiche.',
      en: 'Length, drop, slope, sun, snow: every run of the Espace Diamant, from Les Saisies to Praz-sur-Arly, computed from the IGN LiDAR terrain and the OpenStreetMap map. Tap a run on the map to open its card.' },
    unitsNote: { fr: 'reliées skis aux pieds', en: 'linked on skis' },
    weather: { fr: 'Neige & météo à l’Espace Diamant', en: 'Snow & weather in the Espace Diamant' },
    calib: { fr: 'calée sur Les Sybelles (même méthode)', en: 'calibrated on Les Sybelles (same method)' },
  },
};

// Météo-France avalanche bulletin (BERA), massif of each commune as given by its Météo-France mountain page:
// Hauteluce (Les Saisies) and Notre-Dame-de-Bellecombe in Beaufortain (OPP05), Crest-Voland in Aravis (OPP02).
const BEAUFORTAIN = { fr: 'massif du Beaufortain', en: 'Beaufortain massif', pick: 'Beaufortain', url: 'https://meteofrance.com/meteo-montagne/beaufortain' };
const ARAVIS = { fr: 'massif des Aravis', en: 'Aravis massif', pick: 'Aravis', url: 'https://meteofrance.com/meteo-montagne/aravis' };

// Météo-France stations (département 73). nivo: manual snow observations at Les Saisies in the ski season (none yet
// this season on 8 Dec 2026; 182 observations in 2025-26). auto: Col des Saisies, automatic hourly station
// (temperature, precipitation, snow depth), all year. Crest-Voland and Notre-Dame-de-Bellecombe have no station of
// their own (none in the data.gouv.fr files): they use Les Saisies' (4-6 km).
const st = (id, name, elev, lat, lon, kind, at, of, short) => ({ id, name, short: short || name, elev, lat, lon, kind, at, of });
const NIVO_SAISIES = st('73132400', 'Les Saisies', 1636, 45.758333, 6.528833, 'nivo', { fr: 'aux Saisies', en: 'at Les Saisies' }, { fr: 'des Saisies', en: 'of Les Saisies' });
const AUTO_COL = st('73132003', 'Col des Saisies', 1614, 45.755, 6.535333, 'auto', { fr: 'au col des Saisies', en: 'at the Col des Saisies' }, { fr: 'du col des Saisies', en: 'of the Col des Saisies' }, 'Col des Saisies');

const village = (o, ava, avaMassif) => ({ ...o, nivo: NIVO_SAISIES, auto: AUTO_COL, stations: [NIVO_SAISIES, AUTO_COL], ava, avaMassif });
export const RESORTS = {
  'les-saisies': village({
    id: 'les-saisies', name: 'Les Saisies', app: 'Saisies Météo',
    at: { fr: 'aux Saisies', en: 'at Les Saisies' }, of: { fr: 'des Saisies', en: 'of Les Saisies' },
    // resort centre (IGN place "les Saisies", RGE ALTI 1,617 m; "Col des Saisies 1,650 m" in the bulletin). Top:
    // Bellastat chairlift (BD TOPO 2,053 m), the highest lift reached from Les Saisies; the domain's "2,069 m"
    // (Lumiplan "Val d'Arly sommet") is the Plan des Fours drag lift next to it (BD TOPO 2,057 m).
    lat: 45.7561, lon: 6.5407, elev: 1620,
    base: { z: 1620, name: 'Les Saisies' },
    top: { z: 2053, at: [45.7834, 6.5954], name: 'Bellastat', short: 'Bellastat' },
    low: { z: 1140, name: 'Hauteluce' },
    levels: [
      { z: 1140, fr: 'Hauteluce', en: 'Hauteluce' },
      { z: 1620, fr: 'Les Saisies', en: 'Les Saisies' },
      { z: 1940, fr: 'Mont Bisanne', en: 'Mont Bisanne' },
      { z: 2053, fr: 'Bellastat', en: 'Bellastat' },
    ],
    map: { center: [6.5550, 45.7650], zoom: 12.6 },
    resortPage: { fr: 'https://www.lessaisies.com/', en: 'https://www.lessaisies.com/en/' },
    camsPage: 'https://www.lessaisies.com/webcams/',
    report: { source: 'lumiplan', station: 'les-saisies' },
    dataDir: '',
  }, BEAUFORTAIN, 'Beaufortain'),
  'crest-voland': village({
    id: 'crest-voland', name: 'Crest-Voland', app: 'Crest-Voland Météo',
    at: { fr: 'à Crest-Voland', en: 'at Crest-Voland' }, of: { fr: 'de Crest-Voland', en: 'of Crest-Voland' },
    // village (IGN, 1,243 m; "Crest-Voland Village 1,230 m" in the bulletin). Top: Mont Lachat sector, lift tops at
    // 1,595-1,611 m (BD TOPO; RGE ALTI 1,606 m); the bulletin's "Sommet Mont Lachat 1,650 m" is the resort's figure.
    // The IGN "Mont Lachat" summit (1,762 m, 45.852 N) is another hill, near Flumet.
    lat: 45.7960, lon: 6.5100, elev: 1240,
    base: { z: 1240, name: 'Crest-Voland' },
    top: { z: 1610, at: [45.7860, 6.5258], name: 'Mont Lachat', short: 'Mont Lachat' },
    low: { z: 1220, name: 'La Logère' },
    levels: [
      { z: 1240, fr: 'Crest-Voland', en: 'Crest-Voland' },
      { z: 1610, fr: 'Mont Lachat', en: 'Mont Lachat' },
      { z: 1940, fr: 'Mont Bisanne', en: 'Mont Bisanne' },
      { z: 2053, fr: 'Bellastat', en: 'Bellastat' },
    ],
    map: { center: [6.5200, 45.7880], zoom: 13.0 },
    resortPage: { fr: 'https://www.crestvoland.com/', en: 'https://www.crestvoland.com/en' },
    camsPage: 'https://www.crestvoland.com/webcams',
    report: { source: 'lumiplan', station: 'crest-voland' },
    dataDir: 'crest-voland/',
  }, ARAVIS, 'Aravis'),
  'notre-dame-de-bellecombe': village({
    id: 'notre-dame-de-bellecombe', name: 'Notre-Dame-de-Bellecombe', short: 'ND-de-Bellecombe', app: 'Bellecombe Météo',
    at: { fr: 'à Notre-Dame-de-Bellecombe', en: 'at Notre-Dame-de-Bellecombe' }, of: { fr: 'de Notre-Dame-de-Bellecombe', en: 'of Notre-Dame-de-Bellecombe' },
    // village (IGN, 1,188 m; "ND de Bellecombe 1,150 m" in the bulletin). Top: the Val d'Arly sector shared with
    // Praz-sur-Arly, Plan des Fours drag lift (BD TOPO 2,057 m; "Val d'Arly sommet 2,069 m" in the bulletin).
    // Low: bottom of the Seigneurs drag lift (BD TOPO 957 m).
    lat: 45.8077, lon: 6.5244, elev: 1190,
    base: { z: 1190, name: 'Notre-Dame-de-Bellecombe' },
    top: { z: 2057, at: [45.7812, 6.5893], name: 'Plan des Fours', short: 'Plan des Fours' },
    low: { z: 960, name: 'Les Seigneurs' },
    levels: [
      { z: 960, fr: 'Les Seigneurs', en: 'Les Seigneurs' },
      { z: 1190, fr: 'Notre-Dame-de-Bellecombe', en: 'Notre-Dame-de-Bellecombe' },
      { z: 1680, fr: 'Mont Rond', en: 'Mont Rond' },
      { z: 2057, fr: 'Plan des Fours', en: 'Plan des Fours' },
    ],
    map: { center: [6.5550, 45.8020], zoom: 12.8 },
    resortPage: { fr: 'https://www.espacediamant.com/', en: 'https://www.espacediamant.com/en/' },
    camsPage: 'https://www.espacediamant.com/#webcams',
    // no bulletin of its own: the Espace Diamant one lists every measuring point, Notre-Dame-de-Bellecombe included
    report: { source: 'lumiplan', station: 'espace-diamant' },
    dataDir: 'notre-dame-de-bellecombe/',
  }, BEAUFORTAIN, 'Beaufortain'),
};

export const COMMON = {
  nivo: NIVO_SAISIES, auto: AUTO_COL,
  stations: [NIVO_SAISIES, AUTO_COL],
  // Météo-France stations measuring snow depth in and around the domain (within ~20 km), used to calibrate the
  // snow-on-the-ground map; slope (°) and aspect (direction faced, ° from N) from IGN RGE ALTI over ±50 m.
  // Megève and Les Contamines are in Haute-Savoie (département 74).
  snowStations: [
    { id: '73132400', name: 'Les Saisies', elev: 1636, lat: 45.758333, lon: 6.528833, manual: true, slope: 2, aspect: 244 },
    { id: '73132003', name: 'Col des Saisies', elev: 1614, lat: 45.755, lon: 6.535333, slope: 4, aspect: 141 },
    { id: '73034400', name: 'Arêches', elev: 1209, lat: 45.671333, lon: 6.5405, manual: true, slope: 9, aspect: 45 },
    { id: '73034002', name: 'Beaufort', elev: 1036, lat: 45.691, lon: 6.568667, slope: 10, aspect: 304 },
    { id: '73123402', name: 'La Giettaz', elev: 1217, lat: 45.878333, lon: 6.525833, manual: true, slope: 3, aspect: 212 },
    { id: '74173402', name: 'Megève', elev: 1080, lat: 45.855333, lon: 6.608167, manual: true, slope: 4, aspect: 139 },
    { id: '74085406', name: 'Les Contamines-Montjoie', elev: 1780, lat: 45.791833, lon: 6.699833, manual: true, slope: 5, aspect: 46 },
  ],
  bounds: [[6.36, 45.66], [6.75, 45.90]],
  // map labels (IGN geocoder positions, RGE ALTI elevations; lift tops from BD TOPO)
  places: [
    { name: 'Les Saisies', lat: 45.7561, lon: 6.5407, z: 1617, kind: 'village' },
    { name: 'Crest-Voland', lat: 45.7960, lon: 6.5100, z: 1243, kind: 'village' },
    { name: 'Notre-Dame-de-Bellecombe', lat: 45.8077, lon: 6.5244, z: 1188, kind: 'village' },
    { name: 'Hauteluce', lat: 45.7480, lon: 6.5804, z: 1136, kind: 'hamlet' },
    { name: 'Praz-sur-Arly', lat: 45.8366, lon: 6.5702, z: 1017, kind: 'hamlet' },
    { name: 'Flumet', lat: 45.8183, lon: 6.5129, z: 861, kind: 'hamlet' },
    { name: 'Cohennoz', lat: 45.7577, lon: 6.4815, z: 917, kind: 'hamlet' },
    { name: 'Col des Saisies', lat: 45.7584, lon: 6.5282, z: 1634, kind: 'peak' },
    { name: 'Mont Bisanne', lat: 45.7470, lon: 6.5058, z: 1941, kind: 'peak' },
    { name: 'Bellastat', lat: 45.7834, lon: 6.5954, z: 2053, kind: 'peak' },
    { name: 'Mont de Vorès', lat: 45.7925, lon: 6.5991, z: 2066, kind: 'peak' },
    { name: 'Mont Rond', lat: 45.7953, lon: 6.5547, z: 1679, kind: 'peak' },
    { name: 'Crêt du Midi', lat: 45.8118, lon: 6.5820, z: 1888, kind: 'peak' },
    { name: 'Mont Reguet', lat: 45.8089, lon: 6.5386, z: 1509, kind: 'peak' },
  ],
};

// Tabular API resources of Météo-France hourly data for département 73 (data.gouv.fr)
export const MF = {
  latest: '7c18ae09-a2bb-49f5-9f0d-990bc8df78ef', // HOR_departement_73_periode_2025-2026
  previous: '10fcc3fa-d8cf-4b5d-bdda-e758939defdf', // HOR_departement_73_periode_2020-2024
};

// Webcams. Trinum / Webcam-hd stills (Les Saisies, Val d'Arly) are overwritten in place; `link` opens their viewer.
// Skaping panoramas: a still every `step` minutes (Paris time, at minute `offset`) in the public archive (`path`);
// `page` (Skaping viewer) opens as the live view. Stills and archive slots checked on 8 Dec 2026.
const SK = 'https://www.skaping.com/';
const TRINUM = 'https://www.trinum.com/ibox/ftpcam/';
const VIEWER = 'https://app.webcam-hd.com/';
const BISANNE = { id: 'bisanne', still: `${TRINUM}les_saisies_bisanne-panoramique-2000.jpg`, link: `${VIEWER}les-saisies/bisanne-panoramique-2000`, fr: 'Mont Bisanne', en: 'Mont Bisanne', subFr: 'Les Saisies · 1 940 m', subEn: 'Les Saisies · 1,940 m' };
const SAISIES_CAMS = [
  { id: 'centre', still: `${TRINUM}les_saisies_centre-station.jpg`, link: `${VIEWER}les-saisies/centre-station`, fr: 'Centre station', en: 'Resort centre', subFr: 'Les Saisies · 1 620 m', subEn: 'Les Saisies · 1,620 m' },
  { id: 'manant', page: `${SK}les-saisies/le-manant`, path: 'les-saisies/le-manant', step: 30, offset: 0, fr: 'Le Manant', en: 'Le Manant', subFr: 'Les Saisies · panorama', subEn: 'Les Saisies · panorama' },
  BISANNE,
  { id: 'bisanne-1500', still: `${TRINUM}les_saisies_bisanne-1500.jpg`, link: `${VIEWER}les-saisies/bisanne-1500`, fr: 'Bisanne 1500', en: 'Bisanne 1500', subFr: 'Les Saisies', subEn: 'Les Saisies' },
  { id: 'bellastat', still: `${TRINUM}les_saisies_bellasta.jpg`, link: `${VIEWER}les-saisies/bellasta`, fr: 'Bellastat', en: 'Bellastat', subFr: 'Haut du domaine · 2 050 m', subEn: 'Top of the area · 2,050 m' },
  { id: 'hauteluce', still: `${TRINUM}hauteluce_mtblanc.jpg`, link: `${VIEWER}les-saisies/hauteluce-mtblanc`, fr: 'Hauteluce', en: 'Hauteluce', subFr: 'Village · vue sur le Mont-Blanc', subEn: 'Village · view of Mont Blanc' },
];
const CREST_CAMS = [
  { id: 'logere', page: `${SK}crest-voland/lalogere`, path: 'crest-voland/logere/360', step: 20, offset: 0, fr: 'La Logère', en: 'La Logère', subFr: 'Crest-Voland · front de neige, 1 230 m', subEn: 'Crest-Voland · snow front, 1,230 m' },
  { id: 'lachat', page: `${SK}crest-voland/lachat`, path: 'crest-voland', step: 20, offset: 0, fr: 'Mont Lachat', en: 'Mont Lachat', subFr: 'Crest-Voland · sommet', subEn: 'Crest-Voland · top' },
  { id: 'cernix', page: `${SK}crest-voland/le-cernix`, path: 'crest-voland/le-cernix', step: 30, offset: 0, fr: 'Le Cernix', en: 'Le Cernix', subFr: 'Crest-Voland · vers Les Saisies', subEn: 'Crest-Voland · towards Les Saisies' },
  BISANNE,
];
const BELLECOMBE_CAMS = [
  { id: 'mont-rond', still: `${TRINUM}val-d-arly_val-d-arly-panoramique1.jpg`, link: `${VIEWER}val-d-arly-ot/ndb-mont-rond`, fr: 'Front de neige du Mont Rond', en: 'Mont Rond snow front', subFr: 'Notre-Dame-de-Bellecombe', subEn: 'Notre-Dame-de-Bellecombe' },
  { id: 'plan-des-fours', page: `${SK}val-d-arly-tourisme/plan-des-fours`, path: 'val-d-arly-tourisme/plan-des-fours', step: 10, offset: 0, fr: 'Plan des Fours', en: 'Plan des Fours', subFr: 'Haut du Val d’Arly · 2 050 m', subEn: 'Top of the Val d’Arly · 2,050 m' },
  { id: 'cret-du-midi', still: `${TRINUM}val-d-arly_cret-du-midi.jpg`, link: `${VIEWER}val-d-arly/cret-du-midi`, fr: 'Crêt du Midi', en: 'Crêt du Midi', subFr: 'Praz-sur-Arly', subEn: 'Praz-sur-Arly' },
  { id: 'ban-rouge', still: `${TRINUM}val-d-arly_ban-rouge.jpg`, link: `${VIEWER}val-d-arly/ban-rouge`, fr: 'Ban Rouge', en: 'Ban Rouge', subFr: 'Praz-sur-Arly · sur les pistes', subEn: 'Praz-sur-Arly · on the slopes' },
];
export const cams = id => ({ 'crest-voland': CREST_CAMS, 'notre-dame-de-bellecombe': BELLECOMBE_CAMS }[id] || SAISIES_CAMS);
