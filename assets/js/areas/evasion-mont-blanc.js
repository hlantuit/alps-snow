// Évasion Mont-Blanc (Pays du Mont-Blanc, Haute-Savoie): three villages with their own weather page (/megeve/,
// /saint-gervais/, /combloux/), one shared runs section (/evasion-mont-blanc/pistes/). Shared data in
// evasion-mont-blanc/data/; per-village files (climate.json, bulletin.json, resort.json) in evasion-mont-blanc/data/<dataDir>.
// Megève (Rochebrune, Côte 2000, Mont d'Arbois) and Saint-Gervais (Le Bettex, Saint-Nicolas-de-Véroce) are linked on
// skis; Combloux, Le Jaillet and La Giettaz (Savoie) form Les Portes du Mont-Blanc, reached by bus from Megève.
// Saint-Nicolas-de-Véroce has no page of its own (a runs sector of Saint-Gervais). Les Contamines-Montjoie, sold on the
// same pass, is a separate ski area and is left out.
// Positions and elevations: IGN (geocoder, RGE ALTI, BD TOPO lifts with their 3D line); stations: Météo-France hourly
// data of départements 74 and 73 (8 Dec 2026). Avalanche massifs from the SAFRAN massif outlines (CNRM snowtools):
// Megève and Saint-Gervais are in massif Mont-Blanc, Combloux's ski area in massif Aravis.
export const DOMAIN = { id: 'evasion-mont-blanc', name: 'Évasion Mont-Blanc', region: { fr: 'Pays du Mont-Blanc, Haute-Savoie', en: 'Pays du Mont-Blanc, Haute-Savoie' },
  at: { fr: 'à Évasion Mont-Blanc', en: 'in Évasion Mont-Blanc' }, of: { fr: "d'Évasion Mont-Blanc", en: 'of Évasion Mont-Blanc' }, mapLabel: 'Relief du Val d’Arly et du Mont Joly',
  credits: { fr: 'Webcams <a href="https://www.skaping.com/megeve/rochebrune" target="_blank" rel="noopener">Skaping</a>, <a href="https://www.saintgervais.com/je-minforme/infos-station/webcams/" target="_blank" rel="noopener">Saint-Gervais</a> (Trinum / Webcam-hd) · bulletins des stations Lumiplan',
    en: 'Webcams <a href="https://www.skaping.com/megeve/rochebrune" target="_blank" rel="noopener">Skaping</a>, <a href="https://www.saintgervais.com/je-minforme/infos-station/webcams/" target="_blank" rel="noopener">Saint-Gervais</a> (Trinum / Webcam-hd) · resort reports Lumiplan' },
  // ---- the box of the domain (lon/lat): map, IGN vectors, OpenStreetMap runs, Sentinel-2 snow ----
  // La Giettaz (west, Tête du Torraz 6.53 E) to Saint-Nicolas-de-Véroce (east, 6.72 E); Combloux / Le Jaillet (north,
  // 45.92 N) to the Mont Joly and Côte 2000 lifts (south, 45.80 N). BD TOPO lifts of the domain: 45.80-45.92 N, 6.52-6.72 E.
  bbox: { s: 45.80, w: 6.51, n: 45.93, e: 6.75 },
  snowAoi: [6.510, 45.800, 6.750, 45.930],
  // no domain report: each village has its own Lumiplan bulletin (RESORTS[…].report)
  // ---- runs pipeline (scripts/pistes/) ----
  runs: {
    // The box also catches Les Contamines-Montjoie (south-east, Signal / Aiguille Croche / Véleray lifts), the Espace
    // Diamant (Praz-sur-Arly, Notre-Dame-de-Bellecombe, south-west) and Les Houches (Plancert / Mélèzes lifts, east):
    // removed by their OSM ski-area outlines (landuse=winter_sports).
    KEEP: {},
    OTHER_AREAS: /contamines|hauteluce|espace diamant|praz.sur.arly|bellecombe|flumet|crest.voland|saisies|houches|prarion|clusaz|aravis/i,
    EXCLUDE_NAMES: /^$/,
    // Sectors: a run belongs to the sector whose reference point is nearest to the run's bottom half.
    // `village` = the bottom of the sector's main lift (IGN BD TOPO), used for "top to village" routes.
    RESORTS: [
      { id: 'rochebrune', name: 'Megève – Rochebrune', ref: [6.615, 45.838], village: [6.6151, 45.8497] },
      { id: 'cote-2000', name: 'Megève – Côte 2000', ref: [6.638, 45.812], village: [6.6452, 45.8119] },
      { id: 'mont-d-arbois', name: "Megève – Mont d'Arbois", ref: [6.650, 45.852], village: [6.6325, 45.8535] },
      { id: 'saint-gervais', name: 'Saint-Gervais – Le Bettex', ref: [6.680, 45.866], village: [6.6853, 45.8747] },
      { id: 'saint-nicolas', name: 'Saint-Nicolas-de-Véroce', ref: [6.705, 45.848], village: [6.7232, 45.8537] },
      { id: 'combloux', name: 'Combloux', ref: [6.608, 45.885], village: [6.6218, 45.8915] },
      { id: 'jaillet', name: 'Megève – Le Jaillet', ref: [6.592, 45.868], village: [6.6178, 45.8648] },
      { id: 'la-giettaz', name: 'La Giettaz', ref: [6.530, 45.868], village: [6.5261, 45.8786] },
    ],
    // official run list: the Lumiplan interactive map "evasion-mont-blanc" (238 alpine runs, boardercross and parks
    // with a colour, 8 Dec 2026; the map "portes-du-mont-blanc" returns the same list). No GPS lines.
    OFFICIAL: { map: 'evasion-mont-blanc', min: 165, source: 'https://www.evasionmontblanc.com/ (Lumiplan)' },
    MELT_POINT: [6.66, 45.85],
  },
  // ---- runs app (assets/pistes/): opening view, official map, texts. `unit`: 'sector' or 'resort' (villages) ----
  runsApp: {
    unit: 'sector', center: [6.625, 45.858], zoom: 11.4,
    official: { url: 'https://www.evasionmontblanc.com/', host: 'evasionmontblanc.com', of: { fr: "d'Évasion Mont-Blanc", en: 'Évasion Mont-Blanc' } },
    short: { rochebrune: 'Rochebrune', 'cote-2000': 'Côte 2000', 'mont-d-arbois': "Mont d'Arbois", 'saint-gervais': 'St-Gervais', 'saint-nicolas': 'St-Nicolas', jaillet: 'Le Jaillet' },
    kicker: { fr: 'Évasion Mont-Blanc en chiffres', en: 'Évasion Mont-Blanc in numbers' },
    lead: { fr: 'Longueur, dénivelé, pente, soleil, neige : chaque piste d’Évasion Mont-Blanc, de La Giettaz à Saint-Nicolas-de-Véroce, calculée à partir du relief LiDAR de l’IGN et de la carte OpenStreetMap. Touchez une piste sur la carte pour ouvrir sa fiche.',
      en: 'Length, drop, slope, sun, snow: every run of Évasion Mont-Blanc, from La Giettaz to Saint-Nicolas-de-Véroce, computed from the IGN LiDAR terrain and the OpenStreetMap map. Tap a run on the map to open its card.' },
    unitsNote: { fr: 'Megève, Saint-Gervais, Combloux, La Giettaz', en: 'Megève, Saint-Gervais, Combloux, La Giettaz' },
    weather: { fr: 'Neige & météo à Évasion Mont-Blanc', en: 'Snow & weather in Évasion Mont-Blanc' },
    calib: { fr: 'calée sur Les Sybelles (même méthode)', en: 'calibrated on Les Sybelles (same method)' },
  },
};

// Météo-France avalanche bulletin (BERA). Megève and Saint-Gervais: massif Mont-Blanc; Combloux (and Le Jaillet,
// La Giettaz): massif Aravis (SAFRAN outlines, checked at the lift bottoms). Both pages answer 200 (8 Dec 2026).
const MONT_BLANC = { fr: 'massif du Mont-Blanc', en: 'Mont-Blanc massif', pick: 'Mont-Blanc', url: 'https://meteofrance.com/meteo-montagne/mont-blanc' };
const ARAVIS = { fr: 'massif des Aravis', en: 'Aravis massif', pick: 'Aravis', url: 'https://meteofrance.com/meteo-montagne/aravis' };

// Météo-France stations (département 74). The domain has no manual snow station on its slopes: the nearest is
// Megève's (MEGEVE_NEIGE, 1,080 m, in the village; morning observations in the ski season, last one 26 Nov 2026 with
// 0 cm). Les Contamines-Montjoie (1,780 m, 74085406) is higher but has not reported since 12 Apr 2026: kept as a snow
// station only. No automatic station of the area measures snow depth: auto = Mont d'Arbois (1,833 m, on the ski area
// between Megève and Saint-Gervais; temperature, precipitation) and Combloux (1,183 m). Megève's automatic station
// (74173001) stopped on 31 Oct 2026.
const st = (id, name, elev, lat, lon, kind, at, of, short) => ({ id, name, short: short || name, elev, lat, lon, kind, at, of });
const NIVO_MEGEVE = st('74173402', 'Megève', 1080, 45.855333, 6.608167, 'nivo', { fr: 'à Megève', en: 'at Megève' }, { fr: 'de Megève', en: 'of Megève' });
const AUTO_ARBOIS = st('74236002', "Mont d'Arbois", 1833, 45.855333, 6.669, 'auto', { fr: "au Mont d'Arbois", en: "at Mont d'Arbois" }, { fr: "du Mont d'Arbois", en: "of Mont d'Arbois" });
const AUTO_COMBLOUX = st('74083002', 'Combloux', 1183, 45.892833, 6.626667, 'auto', { fr: 'à Combloux', en: 'at Combloux' }, { fr: 'de Combloux', en: 'of Combloux' });

const village = (o, nivo, auto, ava) => ({ ...o, nivo, auto, stations: [nivo, auto], ava, avaMassif: ava.pick });
export const RESORTS = {
  megeve: village({
    id: 'megeve', name: 'Megève', app: 'Megève Météo',
    at: { fr: 'à Megève', en: 'at Megève' }, of: { fr: 'de Megève', en: 'of Megève' },
    // bottom of the Chamois gondola, village centre (IGN BD TOPO, 1,112 m; "Megève station 1,151 m" in the bulletin).
    // Top: Côte 2000 (top of the Côte 2000 chairlift, BD TOPO 2,017 m; 2,014 m in the bulletin). From Mont d'Arbois
    // Megève skiers also reach Saint-Gervais' Mont Joly lift (2,378 m).
    lat: 45.8557, lon: 6.6180, elev: 1112,
    base: { z: 1112, name: 'Megève' },
    top: { z: 2017, at: [45.8037, 6.6427], name: 'Côte 2000', short: 'Côte 2000' },
    low: { z: 1065, name: 'La Princesse' }, // bottom of the Princesse gondola (BD TOPO)
    levels: [
      { z: 1112, fr: 'Megève', en: 'Megève' },
      { z: 1758, fr: 'Rochebrune', en: 'Rochebrune' },
      { z: 1830, fr: "Mont d'Arbois", en: "Mont d'Arbois" },
      { z: 2017, fr: 'Côte 2000', en: 'Côte 2000' },
    ],
    map: { center: [6.6300, 45.8400], zoom: 12.3 },
    resortPage: { fr: 'https://www.megeve-tourisme.fr/', en: 'https://www.megeve-tourisme.fr/en/' },
    camsPage: 'https://www.megeve-tourisme.fr/informations-pratiques/infos-live/webcams/',
    // Megève's bulletin also lists Le Bettex, Mont d'Arbois, Les Contamines and Les Portes du Mont-Blanc; on 8 Dec 2026
    // (before opening) it shows weather only, no snow depth: the scraper keeps no file until depths appear
    report: { source: 'lumiplan', station: 'megeve' },
    dataDir: '',
  }, NIVO_MEGEVE, AUTO_ARBOIS, MONT_BLANC),
  'saint-gervais': village({
    id: 'saint-gervais', name: 'Saint-Gervais', app: 'Saint-Gervais Météo',
    at: { fr: 'à Saint-Gervais', en: 'at Saint-Gervais' }, of: { fr: 'de Saint-Gervais', en: 'of Saint-Gervais' },
    // Le Bettex, front de neige: bottom of the Bettex-Arbois gondola (BD TOPO, 1,410 m; "1,400 m" in the bulletin);
    // the town (806 m, RGE ALTI at the bottom of the Alpin gondola) is linked to it. Top: Mont Joly chairlift
    // (BD TOPO 2,378 m; the summit itself is 2,511 m).
    lat: 45.8747, lon: 6.6853, elev: 1410,
    base: { z: 1410, name: 'Le Bettex' },
    top: { z: 2378, at: [45.8296, 6.6926], name: 'Mont Joly', short: 'Mont Joly' },
    low: { z: 806, name: 'Saint-Gervais' },
    levels: [
      { z: 806, fr: 'Saint-Gervais', en: 'Saint-Gervais' },
      { z: 1181, fr: 'Saint-Nicolas-de-Véroce', en: 'Saint-Nicolas-de-Véroce' },
      { z: 1410, fr: 'Le Bettex', en: 'Le Bettex' },
      { z: 1834, fr: "Mont d'Arbois", en: "Mont d'Arbois" },
      { z: 2378, fr: 'Mont Joly', en: 'Mont Joly' },
    ],
    map: { center: [6.6950, 45.8580], zoom: 12.3 },
    resortPage: { fr: 'https://www.saintgervais.com/', en: 'https://tourism.saintgervais.com/' },
    camsPage: 'https://www.saintgervais.com/je-minforme/infos-station/webcams/',
    report: { source: 'lumiplan', station: 'saint-gervais' },
    dataDir: 'saint-gervais/',
  }, NIVO_MEGEVE, AUTO_ARBOIS, MONT_BLANC),
  combloux: village({
    id: 'combloux', name: 'Combloux', app: 'Combloux Météo',
    at: { fr: 'à Combloux', en: 'at Combloux' }, of: { fr: 'de Combloux', en: 'of Combloux' },
    // front de neige: bottom of the Beauregard lift (BD TOPO 1,209 m; RGE ALTI 1,203 m); the village is at 1,048 m
    // (IGN). Top of Les Portes du Mont-Blanc: Tête du Torraz, La Giettaz (top of its chairlift, BD TOPO 1,932 m;
    // "1,930 m" in the bulletin).
    lat: 45.8915, lon: 6.6218, elev: 1209,
    base: { z: 1209, name: 'Combloux' },
    top: { z: 1932, at: [45.8618, 6.5326], name: 'Tête du Torraz', short: 'Torraz' },
    low: { z: 1023, name: 'Le Bouchet' }, // bottom of the Bouchet drag lift (BD TOPO)
    levels: [
      { z: 1048, fr: 'Combloux', en: 'Combloux' },
      { z: 1209, fr: 'Front de neige', en: 'Snow front' },
      { z: 1585, fr: 'Le Jaillet', en: 'Le Jaillet' },
      { z: 1760, fr: 'Pertuis', en: 'Pertuis' },
      { z: 1932, fr: 'Tête du Torraz', en: 'Tête du Torraz' },
    ],
    map: { center: [6.5850, 45.8800], zoom: 12.2 },
    resortPage: { fr: 'https://www.combloux.com/', en: 'https://www.combloux.com/en/' },
    camsPage: 'https://www.combloux.com/webcams/',
    report: { source: 'lumiplan', station: 'portes-du-mont-blanc' },
    dataDir: 'combloux/',
  }, NIVO_MEGEVE, AUTO_COMBLOUX, ARAVIS),
};

export const COMMON = {
  nivo: NIVO_MEGEVE, auto: AUTO_ARBOIS,
  stations: [NIVO_MEGEVE, AUTO_ARBOIS],
  // Météo-France stations measuring snow depth in and around the domain (no automatic one on its slopes), used to
  // calibrate the snow-on-the-ground map; slope (°) and aspect (direction faced, ° from N) from IGN RGE ALTI over ±50 m
  snowStations: [
    { id: '74173402', name: 'Megève', elev: 1080, lat: 45.855333, lon: 6.608167, manual: true, slope: 4, aspect: 139 },
    { id: '74085406', name: 'Les Contamines-Montjoie', elev: 1780, lat: 45.791833, lon: 6.699833, manual: true, slope: 5, aspect: 46 },
    { id: '74085407', name: 'Les Contamines 1 180 m', elev: 1180, lat: 45.822333, lon: 6.728833, manual: true, slope: 8, aspect: 264 },
    { id: '73123402', name: 'La Giettaz', elev: 1217, lat: 45.878333, lon: 6.525833, manual: true, slope: 3, aspect: 212 },
    { id: '73132003', name: 'Col des Saisies', elev: 1614, lat: 45.755, lon: 6.535333, slope: 4, aspect: 141 },
    { id: '73132400', name: 'Les Saisies', elev: 1636, lat: 45.758333, lon: 6.528833, manual: true, slope: 2, aspect: 244 },
    { id: '74056001', name: 'Chamonix', elev: 1042, lat: 45.9295, lon: 6.8775, slope: 1, aspect: 185 },
  ],
  bounds: [[6.40, 45.74], [6.86, 45.98]],
  // map labels (IGN geocoder positions, RGE ALTI elevations; lift ends from IGN BD TOPO)
  places: [
    { name: 'Megève', lat: 45.8562, lon: 6.6138, z: 1094, kind: 'village' },
    { name: 'Saint-Gervais-les-Bains', lat: 45.8904, lon: 6.7078, z: 806, kind: 'village' },
    { name: 'Combloux', lat: 45.8959, lon: 6.6346, z: 1048, kind: 'village' },
    { name: 'Le Bettex', lat: 45.8742, lon: 6.6882, z: 1373, kind: 'hamlet' },
    { name: 'Saint-Nicolas-de-Véroce', lat: 45.8550, lon: 6.7228, z: 1175, kind: 'hamlet' },
    { name: 'La Giettaz', lat: 45.8663, lon: 6.4942, z: 1168, kind: 'hamlet' },
    { name: 'Altiport de Megève', lat: 45.8225, lon: 6.6498, z: 1449, kind: 'hamlet' },
    { name: 'Rochebrune', lat: 45.8331, lon: 6.6127, z: 1750, kind: 'peak' },
    { name: "Mont d'Arbois", lat: 45.8552, lon: 6.6687, z: 1829, kind: 'peak' },
    { name: 'Mont Joux', lat: 45.8467, lon: 6.6762, z: 1955, kind: 'peak' },
    { name: 'Mont Joly', lat: 45.8260, lon: 6.6929, z: 2511, kind: 'peak' },
    { name: 'Le Christomet', lat: 45.8626, lon: 6.5683, z: 1842, kind: 'peak' },
    { name: 'Croix des Salles', lat: 45.8768, lon: 6.5950, z: 1703, kind: 'peak' },
    { name: 'Tête du Torraz', lat: 45.8618, lon: 6.5326, z: 1926, kind: 'peak' },
  ],
};

// Tabular API resources of Météo-France hourly data for département 74 (data.gouv.fr)
export const MF = {
  latest: 'ecc5739f-2e98-4600-a1c4-79e05a7991c9', // HOR_departement_74_periode_2025-2026
  previous: '1932d367-8922-4eab-9faa-439ab4947753', // HOR_departement_74_periode_2020-2024
};

// Webcams. Skaping panoramas: a still every `step` minutes (Paris time, at minute `offset`) in the public archive
// (path); `page` (Skaping viewer) opens as the live view. Saint-Gervais' Trinum stills are overwritten in place; `link`
// opens their Webcam-hd viewer. Archive paths, steps and stills probed on 8 Dec 2026 (all HTTP 200).
const SK = 'https://www.skaping.com/';
const TRINUM = 'https://www.trinum.com/ibox/ftpcam/';
const VIEWER = 'https://app.webcam-hd.com/st-gervais/';
const MEGEVE_CAMS = [
  { id: 'village', page: `${SK}megeve/village`, path: 'ot-megeve/village', step: 30, offset: 0, fr: 'Megève village', en: 'Megève village', subFr: 'Megève · centre', subEn: 'Megève · centre' },
  { id: 'rochebrune', page: `${SK}megeve/rochebrune`, path: 'megeve/rochebrune/panoramique-360', step: 10, offset: 0, fr: 'Rochebrune', en: 'Rochebrune', subFr: 'Megève · 1 750 m', subEn: 'Megève · 1,750 m' },
  { id: 'alpette', page: `${SK}megeve/alpette`, path: 'megeve/alpette/panoramique', step: 10, offset: 0, fr: 'Alpette', en: 'Alpette', subFr: 'Megève · Rochebrune', subEn: 'Megève · Rochebrune' },
  { id: 'cote-2000', page: `${SK}megeve/cote-2000`, path: 'megeve/cote-2000', step: 15, offset: 0, fr: 'Côte 2000', en: 'Côte 2000', subFr: 'Megève · haut du secteur', subEn: 'Megève · top of the sector' },
  { id: 'mont-d-arbois', page: `${SK}megeve/mont-d-arbois`, path: 'megeve/mont-d-arbois/panoramique', step: 30, offset: 0, fr: "Mont d'Arbois", en: "Mont d'Arbois", subFr: 'Entre Megève et Saint-Gervais', subEn: 'Between Megève and Saint-Gervais' },
  { id: 'fontaine', page: `${SK}megeve/fontaine`, path: 'megeve/fontaine', step: 30, offset: 0, fr: 'Fontaine', en: 'Fontaine', subFr: "Megève · Mont d'Arbois", subEn: "Megève · Mont d'Arbois" },
];
const GERVAIS_CAMS = [
  { id: 'bettex', still: `${TRINUM}st-gervais_bettex.jpg`, link: `${VIEWER}bettex`, fr: 'Le Bettex', en: 'Le Bettex', subFr: 'Saint-Gervais · front de neige, 1 400 m', subEn: 'Saint-Gervais · snow front, 1,400 m' },
  { id: 'bourg', still: `${TRINUM}st-gervais_maison-de-st-gervais.jpg`, link: `${VIEWER}maison-st-gervais`, fr: 'Saint-Gervais bourg', en: 'Saint-Gervais town', subFr: 'Saint-Gervais · le bourg', subEn: 'Saint-Gervais · the town' },
  { id: 'epaule', still: `${TRINUM}st-gervais_epaule.jpg`, link: `${VIEWER}epaule`, fr: 'L’Épaule', en: 'L’Épaule', subFr: 'Saint-Gervais · vers le Mont Joly', subEn: 'Saint-Gervais · towards Mont Joly' },
  { id: 'plateau-de-la-croix', still: `${TRINUM}st-gervais_plateau-de-la-croix.jpg`, link: `${VIEWER}plateau-de-la-croix`, fr: 'Plateau de la Croix', en: 'Plateau de la Croix', subFr: 'Saint-Gervais · sur les pistes', subEn: 'Saint-Gervais · on the slopes' },
  { id: 'saint-nicolas', still: `${TRINUM}st-gervais_st-nicolas-de-veroce.jpg`, link: `${VIEWER}st-nicolas-de-veroce`, fr: 'Saint-Nicolas-de-Véroce', en: 'Saint-Nicolas-de-Véroce', subFr: 'Village · 1 175 m', subEn: 'Village · 1,175 m' },
  { id: 'mont-joux', page: `${SK}saint-gervais-mont-blanc/mont-joux`, path: 'saint-gervais-mont-blanc-tourisme/mont-joux', step: 10, offset: 0, fr: 'Mont Joux', en: 'Mont Joux', subFr: 'Saint-Gervais · 1 955 m', subEn: 'Saint-Gervais · 1,955 m' },
];
const COMBLOUX_CAMS = [
  { id: 'sommet', page: `${SK}combloux/sommet`, path: 'combloux/sommet', step: 30, offset: 2, fr: 'Combloux sommet', en: 'Combloux summit', subFr: 'Pertuis', subEn: 'Pertuis' },
  { id: 'jaillet', page: `${SK}jaillet/sommet`, path: 'les-portes-du-mont-blanc/jaillet/sommet', step: 10, offset: 0, fr: 'Le Jaillet', en: 'Le Jaillet', subFr: 'Les Portes du Mont-Blanc', subEn: 'Les Portes du Mont-Blanc' },
  { id: 'torraz', page: `${SK}la-giettaz/sommet`, path: 'les-portes-du-mont-blanc/torraz/la-giettaz', step: 30, offset: 2, fr: 'Tête du Torraz', en: 'Tête du Torraz', subFr: 'La Giettaz · 1 930 m', subEn: 'La Giettaz · 1,930 m' },
];
export const cams = id => ({ 'saint-gervais': GERVAIS_CAMS, combloux: COMBLOUX_CAMS }[id] || MEGEVE_CAMS);
