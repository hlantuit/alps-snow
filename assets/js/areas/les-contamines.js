// Les Contamines-Montjoie (Mont-Blanc massif, Haute-Savoie): one village, which is also its own domain
// (/les-contamines/, /les-contamines/pistes/). The ski area climbs from Le Lay / La Gorge (1,165 m) to Le Signal, the
// Col du Joly and the Tête du Véleray, and reaches down to La Ruelle on the Hauteluce (Savoie) side; it is not linked
// to Évasion Mont-Blanc (Mont Joly, Côte 2000) nor to Les Saisies (Espace Diamant).
// Positions and elevations: IGN (geocoder, RGE ALTI, BD TOPO lifts); stations: Météo-France hourly data of
// départements 74 and 73 (8 Dec 2026).
export const DOMAIN = { id: 'les-contamines', name: 'Les Contamines-Montjoie', region: { fr: 'Pays du Mont-Blanc, Haute-Savoie', en: 'Pays du Mont-Blanc, Haute-Savoie' },
  at: { fr: 'aux Contamines-Montjoie', en: 'at Les Contamines-Montjoie' }, of: { fr: 'des Contamines-Montjoie', en: 'of Les Contamines-Montjoie' }, mapLabel: 'Relief des Contamines',
  credits: { fr: 'Webcams <a href="https://www.lescontamines.com/hiver/webcams" target="_blank" rel="noopener">Les Contamines-Montjoie</a> (Trinum, lescontamines.net)',
    en: 'Webcams <a href="https://www.lescontamines.com/hiver/webcams" target="_blank" rel="noopener">Les Contamines-Montjoie</a> (Trinum, lescontamines.net)' },
  // ---- the box of the domain (lon/lat): map, IGN vectors, OpenStreetMap runs, Sentinel-2 snow ----
  // La Ruelle (south-west, bottom of the Ruelle gondola, 45.773 N 6.641 E) to Le Lay and the Loyers drag lift
  // (north-east, 45.817 N 6.729 E). North edge below the Mont Joly lifts (Évasion Mont-Blanc, from 45.829 N). The box
  // still catches the Côte 2000, Radaz and Plaine Joux lifts of Megève / Saint-Gervais (north-west corner): removed by
  // their OSM ski-area outlines (OTHER_AREAS).
  bbox: { s: 45.765, w: 6.635, n: 45.825, e: 6.745 },
  snowAoi: [6.635, 45.765, 6.745, 45.825],
  // No resort report: no Lumiplan bulletin found (slugs tried: les-contamines, les-contamines-montjoie, contamines,
  // lescontamines, contamines-montjoie, lescontamines-montjoie, les-contamines-hauteluce, contamines-hauteluce and
  // variants; lescontamines.net publishes its own lift and run status page).
  // ---- runs pipeline (scripts/pistes/) ----
  runs: {
    KEEP: {},
    OTHER_AREAS: /meg[eè]ve|saint.gervais|mont d.arbois|c[ôo]te 2000|mont joly|saisies|espace diamant|val joly/i,
    EXCLUDE_NAMES: /^$/,
    // Sectors ("resorts" in the code): a run belongs to the sector whose reference point is nearest to the run's
    // bottom half. `village` = the bottom station used for "top to village" routes (BD TOPO lift bottoms: Montjoie
    // gondola at Le Lay; Ruelle gondola on the Hauteluce side); `ref` = a point in each sector's ski area (chosen on
    // the map, not measured).
    RESORTS: [
      { id: 'montjoie', name: 'Le Lay – La Gorge – L’Étape', ref: [6.712, 45.800], village: [6.7229, 45.8114] },
      { id: 'signal', name: 'Le Signal – Les Tierces', ref: [6.684, 45.792], village: [6.7229, 45.8114] },
      { id: 'col-du-joly', name: 'Col du Joly – La Ruelle', ref: [6.662, 45.779], village: [6.6412, 45.7729] },
    ],
    // official run list: no Lumiplan interactive map found (names tried 8 Dec 2026: Les-Contamines, les-contamines,
    // LesContamines, lescontamines, Contamines, Contamines-Montjoie, Les-Contamines-Montjoie, les-contamines-montjoie,
    // Les-Contamines-Hauteluce, les-contamines-hauteluce: all NOT_FOUND)
    OFFICIAL: null, // no Lumiplan interactive map (checked 8 Dec 2026): OpenStreetMap alone
    MELT_POINT: [6.690, 45.795],
  },
  // ---- runs app (assets/pistes/): opening view, official map, texts. `unit`: 'sector' or 'resort' (villages) ----
  runsApp: {
    unit: 'sector', center: [6.688, 45.795], zoom: 12.7,
    official: { open: 'https://www.lescontamines.net/ouverture.html', url: 'https://www.lescontamines.net/ouverture.html', host: 'lescontamines.net', of: { fr: 'des Contamines', en: 'Les Contamines' } },
    short: { montjoie: 'Le Lay – La Gorge', signal: 'Le Signal', 'col-du-joly': 'Col du Joly' },
    kicker: { fr: 'Les Contamines en chiffres', en: 'Les Contamines in numbers' },
    lead: { fr: 'Longueur, dénivelé, pente, soleil, neige : chaque piste des Contamines-Montjoie, du Lay au col du Joly, calculée à partir du relief LiDAR de l’IGN et de la carte OpenStreetMap. Touchez une piste sur la carte pour ouvrir sa fiche.',
      en: 'Length, drop, slope, sun, snow: every run of Les Contamines-Montjoie, from Le Lay to the Col du Joly, computed from the IGN LiDAR terrain and the OpenStreetMap map. Tap a run on the map to open its card.' },
    unitsNote: { fr: 'Les Contamines et Hauteluce', en: 'Les Contamines and Hauteluce' },
    weather: { fr: 'Neige & météo aux Contamines', en: 'Snow & weather at Les Contamines' },
    calib: { fr: 'calée sur Les Sybelles (même méthode)', en: 'calibrated on Les Sybelles (same method)' },
  },
};

export const RESORTS = {
  'les-contamines': {
    id: 'les-contamines', name: 'Les Contamines-Montjoie', app: 'Contamines Météo',
    at: { fr: 'aux Contamines-Montjoie', en: 'at Les Contamines-Montjoie' }, of: { fr: 'des Contamines-Montjoie', en: 'of Les Contamines-Montjoie' },
    region: { fr: 'Pays du Mont-Blanc, Haute-Savoie', en: 'Pays du Mont-Blanc, Haute-Savoie' },
    // Front de neige: Le Lay, bottom of the Montjoie gondola (IGN "le Lay", RGE ALTI 1,165 m; lift bottom BD TOPO
    // 1,187 m; "1,164 m" for the resort). Top: Téléski du Véleray top station, BD TOPO 2,451 m, by the Tête du Véleray
    // (IGN summit; RGE ALTI 2,447 m at the gazetteer point); the resort says "2,500 m". low: Saint-Gervais-les-Bains
    // (IGN, town hall, 810 m), the valley town below.
    lat: 45.8109, lon: 6.7243, elev: 1165,
    base: { z: 1165, name: 'Le Lay' },
    top: { z: 2451, at: [45.8107, 6.6743], name: 'Tête du Véleray', short: 'Véleray' },
    low: { z: 810, name: 'Saint-Gervais' },
    levels: [
      { z: 1165, fr: 'Les Contamines', en: 'Les Contamines' },
      { z: 1490, fr: 'L’Étape', en: 'L’Étape' },
      { z: 1882, fr: 'Le Signal', en: 'Le Signal' },
      { z: 1993, fr: 'Col du Joly', en: 'Col du Joly' },
      { z: 2451, fr: 'Tête du Véleray', en: 'Tête du Véleray' },
    ],
    map: { center: [6.6880, 45.7950], zoom: 12.7, view3d: { bearing: 240, zoom: 12.9, center: [6.6850, 45.7930] } },
    resortPage: { fr: 'https://www.lescontamines.com/hiver', en: 'https://www.lescontamines.com/winter' },
    camsPage: 'https://www.lescontamines.com/hiver/webcams',
    // Météo-France avalanche bulletin (BERA): massif Mont-Blanc (as Megève and Saint-Gervais next door; meteofrance.com
    // page answers 200, 8 Dec 2026)
    ava: { fr: 'massif du Mont-Blanc', en: 'Mont-Blanc massif', pick: 'Mont-Blanc', url: 'https://meteofrance.com/meteo-montagne/mont-blanc' },
    avaMassif: 'Mont-Blanc',
    dataDir: '',
  },
};

// Météo-France stations (positions and elevations as listed by Météo-France; slope/aspect from IGN RGE ALTI ±50 m)
// nivo: the resort's manual snow observations (LES CONTAMINES MONTJOIE, 1,780 m, Le Signal sector, 06 UTC in the ski
// season; last report 12 Apr 2026: the season has not started there yet on 8 Dec 2026).
// auto: no automatic station in the ski area or the valley. Mont d'Arbois (1,833 m, 7 km) measures temperature only
// (no precipitation, no snow depth); Les Houches (1,004 m, 8 km) temperature and precipitation. The nearest one in
// Haute-Savoie with temperature, precipitation and snow depth every hour is Chamonix (1,042 m, 18 km, Arve valley).
// (The Col des Saisies, 16 km, is in Savoie: the browser reads hourly data from the one département file in MF.)
// Alternative if a station on the ski-area side is preferred: Mont d'Arbois (74236002, 1,833 m, 45.855333 N 6.669 E),
// as in evasion-mont-blanc.js.
const NIVO = { id: '74085406', name: 'Les Contamines-Montjoie', short: 'Contamines', elev: 1780, lat: 45.791833, lon: 6.699833, kind: 'nivo',
  at: { fr: 'aux Contamines', en: 'at Les Contamines' }, of: { fr: 'des Contamines', en: 'of Les Contamines' } };
const AUTO = { id: '74056001', name: 'Chamonix', short: 'Chamonix', elev: 1042, lat: 45.9295, lon: 6.8775, km: 18, kind: 'auto',
  at: { fr: 'à Chamonix', en: 'at Chamonix' }, of: { fr: 'de Chamonix', en: 'of Chamonix' } };

export const COMMON = {
  nivo: NIVO, auto: AUTO,
  stations: [NIVO, AUTO],
  // Météo-France stations measuring snow depth within ~20 km, used to calibrate the snow-on-the-ground model; slope (°)
  // and aspect (direction faced, ° from N) from IGN RGE ALTI over ±50 m
  snowStations: [
    { id: '74085406', name: 'Les Contamines-Montjoie', elev: 1780, lat: 45.791833, lon: 6.699833, manual: true, slope: 5, aspect: 46 },
    // CONTAMINES MJ: snow depth once a day (06 UTC) in the village; last report 31 Oct 2026
    { id: '74085001', name: 'Les Contamines (village)', elev: 1180, lat: 45.822333, lon: 6.728833, manual: true, slope: 8, aspect: 264 },
    { id: '74173402', name: 'Megève', elev: 1080, lat: 45.855333, lon: 6.608167, manual: true, slope: 4, aspect: 139 },
    { id: '73132003', name: 'Col des Saisies', elev: 1614, lat: 45.755, lon: 6.535333, slope: 4, aspect: 141 },
    { id: '73132400', name: 'Les Saisies', elev: 1636, lat: 45.758333, lon: 6.528833, manual: true, slope: 2, aspect: 244 },
    { id: '74056001', name: 'Chamonix', elev: 1042, lat: 45.9295, lon: 6.8775, slope: 1, aspect: 185 },
    { id: '73093001', name: 'Grande Parei (Nivose)', elev: 2260, lat: 45.614667, lon: 6.6475, slope: 12, aspect: 139 },
  ],
  bounds: [[6.56, 45.72], [6.82, 45.90]],
  // map labels (IGN geocoder positions, RGE ALTI elevations at those points)
  places: [
    { name: 'Les Contamines-Montjoie', lat: 45.8246, lon: 6.7267, z: 1148, kind: 'village' },
    { name: 'Le Lay', lat: 45.8109, lon: 6.7243, z: 1165, kind: 'hamlet' },
    { name: 'Notre-Dame de la Gorge', lat: 45.7922, lon: 6.7156, z: 1206, kind: 'hamlet' },
    { name: 'Le Signal', lat: 45.7867, lon: 6.6912, z: 1820, kind: 'hamlet' },
    { name: 'Les Tierces', lat: 45.7957, lon: 6.6745, z: 2011, kind: 'hamlet' },
    { name: 'La Ruelle', lat: 45.7759, lon: 6.6573, z: 1649, kind: 'hamlet' },
    { name: 'Col du Joly', lat: 45.7846, lon: 6.6738, z: 1993, kind: 'peak' },
    { name: 'Aiguille Croche', lat: 45.8005, lon: 6.6592, z: 2484, kind: 'peak' },
    { name: 'Tête du Véleray', lat: 45.8107, lon: 6.6743, z: 2447, kind: 'peak' },
    { name: 'Mont Joly', lat: 45.8260, lon: 6.6929, z: 2511, kind: 'peak', noValue: true },
  ],
};

// Tabular API resources of Météo-France hourly data for département 74 (data.gouv.fr)
export const MF = {
  latest: 'ecc5739f-2e98-4600-a1c4-79e05a7991c9', // HOR_departement_74_periode_2025-2026
  previous: '1932d367-8922-4eab-9faa-439ab4947753', // HOR_departement_74_periode_2020-2024
};

// Webcams (lescontamines.com/hiver/webcams): fixed stills overwritten in place, the village one on Trinum, the others
// on lescontamines.net; each answered 200 with an image of 8 Dec 2026. No viewer page: `link` opens the resort's
// webcam page. Left out: Aiguille Croche (last image 17 Nov 2026) and the cross-country area (no still).
const TRINUM = 'https://www.trinum.com/ibox/ftpcam/';
const CAM = 'https://www.lescontamines.net/camera/';
const PAGE = 'https://www.lescontamines.com/hiver/webcams';
const CONTAMINES_CAMS = [
  { id: 'village', still: `${TRINUM}les-contamines_centre-village.jpg`, link: PAGE, fr: 'Centre du village', en: 'Village centre', subFr: 'Les Contamines · 1 160 m', subEn: 'Les Contamines · 1,160 m' },
  { id: 'etape', still: `${CAM}etape.jpg`, link: PAGE, fr: 'L’Étape', en: 'L’Étape', subFr: 'Sur les pistes · 1 500 m', subEn: 'On the slopes · 1,500 m' },
  { id: 'etape-lac', still: `${CAM}etape-lac.jpg`, link: PAGE, fr: 'Lac de l’Étape', en: 'Lac de l’Étape', subFr: 'Sur les pistes · 1 500 m', subEn: 'On the slopes · 1,500 m' },
  { id: 'signal', still: `${CAM}vorachere.jpg`, link: PAGE, fr: 'Le Signal', en: 'Le Signal', subFr: 'Sur les pistes · 1 850 m', subEn: 'On the slopes · 1,850 m' },
  { id: 'buche-croisee', still: `${CAM}departbuche.jpg`, link: PAGE, fr: 'Télésiège de Bûche Croisée', en: 'Bûche Croisée chairlift', subFr: 'Départ · 1 680 m', subEn: 'Bottom station · 1,680 m' },
  { id: 'col-du-joly', still: `${CAM}panocol2.jpg`, link: PAGE, fr: 'Col du Joly', en: 'Col du Joly', subFr: 'Haut du domaine · 2 000 m', subEn: 'Top of the area · 2,000 m' },
];
export const cams = () => CONTAMINES_CAMS;
