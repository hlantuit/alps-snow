// Le Grand-Bornand (Aravis, Haute-Savoie): one village, which is also its own domain (/le-grand-bornand/,
// /le-grand-bornand/pistes/). Its own ski area, not linked to La Clusaz (la-clusaz.js; its box overlaps this one, its
// KEEP n 45.935 drops Le Grand-Bornand). Village (Rosay / Joyère gondolas, 940 m) and Le Chinaillon (1,270 m).
// Positions and elevations: IGN (geocoder, RGE ALTI, BD TOPO lifts); stations: Météo-France hourly data of
// département 74 (8 Dec 2026).
export const DOMAIN = { id: 'le-grand-bornand', name: 'Le Grand-Bornand', region: { fr: 'Aravis, Haute-Savoie', en: 'Aravis, Haute-Savoie' },
  at: { fr: 'au Grand-Bornand', en: 'at Le Grand-Bornand' }, of: { fr: 'du Grand-Bornand', en: 'of Le Grand-Bornand' }, mapLabel: 'Relief du Grand-Bornand',
  credits: { fr: 'Webcams <a href="https://www.legrandbornand.com/webcams/" target="_blank" rel="noopener">Le Grand-Bornand</a> (<a href="https://www.skaping.com/le-grand-bornand/village" target="_blank" rel="noopener">Skaping</a>) · bulletin de la station Lumiplan',
    en: 'Webcams <a href="https://www.legrandbornand.com/webcams/" target="_blank" rel="noopener">Le Grand-Bornand</a> (<a href="https://www.skaping.com/le-grand-bornand/village" target="_blank" rel="noopener">Skaping</a>) · resort report Lumiplan' },
  // ---- the box of the domain (lon/lat): map, IGN vectors, OpenStreetMap runs, Sentinel-2 snow ----
  // Le Grand-Bornand village (south-west) to Le Chinaillon, Le Maroly and the Col des Annes (north-east). South edge
  // above the La Clusaz lifts (the Étrivaz drag lift, the northernmost, tops at 45.911 N); north edge below the Le
  // Reposoir / Col de la Colombière drag lifts (Chalet Neuf, from 46.003 N). BD TOPO lifts of the domain: 45.944-45.975 N.
  bbox: { s: 45.935, w: 6.41, n: 45.995, e: 6.56 },
  snowAoi: [6.410, 45.935, 6.560, 45.995],
  // resort snow report (data/resort.json): Lumiplan bulletin "grandbornand" (points Chinaillon 1,300 m and Mont-Lachat
  // 2,100 m updated 23 Nov 2026; Village and Les Plans still carry April 2026 figures and are dropped by the parser)
  report: { source: 'lumiplan', station: 'grandbornand' },
  // ---- runs pipeline (scripts/pistes/) ----
  runs: {
    KEEP: {},
    // the box is clear of La Clusaz and Le Reposoir; their OSM ski-area outlines are removed anyway if they reach in
    OTHER_AREAS: /clusaz|manigod|reposoir|colombi[eè]re/i,
    EXCLUDE_NAMES: /^$/,
    // Sectors ("resorts" in the code): a run belongs to the sector whose reference point is nearest to the run's
    // bottom half. `village` = the bottom station used for "top to village" routes (BD TOPO lift bottoms); `ref` = a
    // point in each sector's ski area (chosen on the map, not measured).
    RESORTS: [
      { id: 'village', name: 'Village – Le Rosay', ref: [6.448, 45.952], village: [6.4352, 45.9452] },
      { id: 'chinaillon', name: 'Le Chinaillon – Mont Lachat', ref: [6.465, 45.966], village: [6.4568, 45.9731] },
      { id: 'maroly', name: 'Le Maroly – Les Annes', ref: [6.495, 45.968], village: [6.4568, 45.9731] },
    ],
    // official run list: the Lumiplan interactive map "le-grand-bornand" (50 downhill runs with a colour, 8 Dec 2026)
    OFFICIAL: { map: 'le-grand-bornand', min: 35, source: 'https://lumiplay.link/interactive-map/le-grand-bornand/fr (Lumiplan)' },
    MELT_POINT: [6.465, 45.963],
  },
  // ---- runs app (assets/pistes/): opening view, official map, texts. `unit`: 'sector' or 'resort' (villages) ----
  runsApp: {
    unit: 'sector', center: [6.472, 45.961], zoom: 12.9,
    official: { url: 'https://lumiplay.link/interactive-map/le-grand-bornand/fr', host: 'lumiplay.link', of: { fr: 'du Grand-Bornand', en: 'Le Grand-Bornand' } },
    short: { village: 'Le Rosay', chinaillon: 'Chinaillon', maroly: 'Le Maroly' },
    kicker: { fr: 'Le Grand-Bornand en chiffres', en: 'Le Grand-Bornand in numbers' },
    lead: { fr: 'Longueur, dénivelé, pente, soleil, neige : chaque piste du Grand-Bornand et du Chinaillon, calculée à partir du relief LiDAR de l’IGN et de la carte OpenStreetMap. Touchez une piste sur la carte pour ouvrir sa fiche.',
      en: 'Length, drop, slope, sun, snow: every run of Le Grand-Bornand and Le Chinaillon, computed from the IGN LiDAR terrain and the OpenStreetMap map. Tap a run on the map to open its card.' },
    unitsNote: { fr: 'Le Grand-Bornand et Le Chinaillon', en: 'Le Grand-Bornand and Le Chinaillon' },
    weather: { fr: 'Neige & météo au Grand-Bornand', en: 'Snow & weather at Le Grand-Bornand' },
    calib: { fr: 'calée sur Les Sybelles (même méthode)', en: 'calibrated on Les Sybelles (same method)' },
  },
};

export const RESORTS = {
  'le-grand-bornand': {
    id: 'le-grand-bornand', name: 'Le Grand-Bornand', app: 'Grand-Bornand Météo',
    at: { fr: 'au Grand-Bornand', en: 'at Le Grand-Bornand' }, of: { fr: 'du Grand-Bornand', en: 'of Le Grand-Bornand' },
    region: { fr: 'Aravis, Haute-Savoie', en: 'Aravis, Haute-Savoie' },
    // Resort centre: Le Chinaillon front de neige (bottom of the Floria / Châtelet chairlifts, BD TOPO 1,271-1,278 m;
    // IGN "le Chinaillon" 1,266 m; "1,300 m" in the Lumiplan bulletin), where most lifts start.
    // Top: Télésiège du Lachat top station, BD TOPO 2,034 m, below the Mont Lachat de Châtillon (IGN summit; RGE ALTI
    // 2,045 m at the gazetteer point). The resort and its bulletin say "2,100 m".
    // low: the village, bottom of the Rosay and Joyère gondolas (BD TOPO 939-941 m; IGN "Le Grand-Bornand" 955 m).
    lat: 45.9731, lon: 6.4568, elev: 1270,
    base: { z: 1270, name: 'Le Chinaillon' },
    top: { z: 2034, at: [45.9597, 6.4761], name: 'Mont Lachat', short: 'Mont Lachat' },
    low: { z: 940, name: 'Le Grand-Bornand' },
    levels: [
      { z: 940, fr: 'Le Grand-Bornand', en: 'Le Grand-Bornand' },
      { z: 1270, fr: 'Le Chinaillon', en: 'Le Chinaillon' },
      { z: 1450, fr: 'Le Rosay (arrivée)', en: 'Le Rosay (top station)' },
      { z: 1733, fr: 'Le Maroly', en: 'Le Maroly' },
      { z: 2034, fr: 'Mont Lachat', en: 'Mont Lachat' },
    ],
    map: { center: [6.4720, 45.9610], zoom: 12.9, view3d: { bearing: 60, zoom: 13.1, center: [6.4750, 45.9620] } },
    resortPage: { fr: 'https://www.legrandbornand.com/', en: 'https://en.legrandbornand.com/' },
    camsPage: 'https://www.legrandbornand.com/webcams/',
    // Météo-France avalanche bulletin (BERA): massif Aravis (as La Clusaz; meteofrance.com page answers 200, 8 Dec 2026)
    ava: { fr: 'massif des Aravis', en: 'Aravis massif', pick: 'Aravis', url: 'https://meteofrance.com/meteo-montagne/aravis' },
    avaMassif: 'Aravis',
    dataDir: '',
  },
};

// Météo-France stations (positions and elevations as listed by Météo-France; slope/aspect from IGN RGE ALTI ±50 m)
// nivo: the resort's manual snow observations (06 UTC, "GRAND-BORNAND", 1,447 m, between Le Rosay and Le Chinaillon;
// last report 31 Oct 2026, 0 cm: the season has not started there yet on 8 Dec 2026).
// auto: Le Grand-Bornand (1,430 m, above Le Chinaillon; temperature, precipitation and snow depth every hour, 41 cm on
// 8 Dec 2026 at 05 UTC), 1 km from the resort centre.
const NIVO = { id: '74136403', name: 'Le Grand-Bornand', short: 'Grand-Bornand', elev: 1447, lat: 45.958167, lon: 6.456167, kind: 'nivo',
  at: { fr: 'au Grand-Bornand', en: 'at Le Grand-Bornand' }, of: { fr: 'du Grand-Bornand', en: 'of Le Grand-Bornand' } };
const AUTO = { id: '74136005', name: 'Le Grand-Bornand (auto)', short: 'Grand-Bornand', elev: 1430, lat: 45.973333, lon: 6.471833, km: 1, kind: 'auto',
  at: { fr: 'au Grand-Bornand', en: 'at Le Grand-Bornand' }, of: { fr: 'du Grand-Bornand', en: 'of Le Grand-Bornand' } };

export const COMMON = {
  nivo: NIVO, auto: AUTO,
  stations: [NIVO, AUTO],
  // Météo-France stations measuring snow depth within ~20 km, used to calibrate the snow-on-the-ground model; slope (°)
  // and aspect (direction faced, ° from N) from IGN RGE ALTI over ±50 m
  snowStations: [
    { id: '74136403', name: 'Le Grand-Bornand', elev: 1447, lat: 45.958167, lon: 6.456167, manual: true, slope: 9, aspect: 2 },
    { id: '74136005', name: 'Le Grand-Bornand (auto)', elev: 1430, lat: 45.973333, lon: 6.471833, slope: 11, aspect: 350 },
    // manual snow depth once a day; last report 21 Oct 2026
    { id: '74136003', name: 'Grand-Bornand 1 300 m', elev: 1300, lat: 45.970333, lon: 6.444667, slope: 12, aspect: 127 },
    { id: '74080404', name: 'La Clusaz', elev: 1965, lat: 45.900833, lon: 6.4855, manual: true, slope: 31, aspect: 304 },
    { id: '74045001', name: 'Le Bouchet', elev: 925, lat: 45.7995, lon: 6.367667, slope: 13, aspect: 165 },
    { id: '74014004', name: 'Flaine (auto)', elev: 1611, lat: 46.002833, lon: 6.697167, slope: 9, aspect: 292 },
    { id: '73132003', name: 'Col des Saisies', elev: 1614, lat: 45.755, lon: 6.535333, slope: 4, aspect: 141 },
  ],
  bounds: [[6.30, 45.86], [6.66, 46.06]],
  // map labels (IGN geocoder positions, RGE ALTI elevations at those points)
  places: [
    { name: 'Le Grand-Bornand', lat: 45.9399, lon: 6.4430, z: 955, kind: 'village' },
    { name: 'Le Chinaillon', lat: 45.9735, lon: 6.4552, z: 1266, kind: 'village' },
    { name: 'La Joyère', lat: 45.9482, lon: 6.4491, z: 1325, kind: 'hamlet' },
    { name: 'Le Bouchet', lat: 45.9369, lon: 6.4604, z: 1027, kind: 'hamlet' },
    { name: "Maroli d'en Haut", lat: 45.9725, lon: 6.5061, z: 1733, kind: 'hamlet' },
    { name: 'Saint-Jean-de-Sixt', lat: 45.9225, lon: 6.4089, z: 957, kind: 'hamlet' },
    { name: 'Mont Lachat de Châtillon', lat: 45.9588, lon: 6.4772, z: 2045, kind: 'peak' },
    { name: 'Col des Annes', lat: 45.9703, lon: 6.5240, z: 1722, kind: 'peak' },
    { name: 'Col de la Colombière', lat: 45.9922, lon: 6.4755, z: 1608, kind: 'peak' },
    { name: 'Pointe Percée', lat: 45.9558, lon: 6.5558, z: 2739, kind: 'peak', noValue: true },
  ],
};

// Tabular API resources of Météo-France hourly data for département 74 (data.gouv.fr)
export const MF = {
  latest: 'ecc5739f-2e98-4600-a1c4-79e05a7991c9', // HOR_departement_74_periode_2025-2026
  previous: '1932d367-8922-4eab-9faa-439ab4947753', // HOR_departement_74_periode_2020-2024
};

// Webcams (legrandbornand.com/webcams/): Skaping panoramas. A still every `step` minutes (at minute `offset`) in the
// public archive (path); `page` (Skaping viewer) opens as the live view. Probed 8 Dec 2026 (captures that evening).
// Le Chinaillon captures every 30 min at about minute 1 (one capture at 17:36 broke the pattern). Not used: the
// "Auberge nordique" camera (cross-country area, 1,200 m).
const SK = 'https://www.skaping.com/';
const GB_CAMS = [
  { id: 'village', page: `${SK}le-grand-bornand/village`, path: 'le-grand-bornand/village', step: 10, offset: 0, fr: 'Village', en: 'Village', subFr: 'Le Grand-Bornand · 1 000 m', subEn: 'Le Grand-Bornand · 1,000 m' },
  { id: 'chinaillon', page: `${SK}le-grand-bornand/chinaillon`, path: 'grand-bornand/chinaillon', step: 30, offset: 1, fr: 'Le Chinaillon', en: 'Le Chinaillon', subFr: 'Front de neige · 1 300 m', subEn: 'Snow front · 1,300 m' },
  { id: 'taverne', page: `${SK}le-grand-bornand/taverne`, path: 'grand-bornand/taverne', step: 10, offset: 0, fr: 'La Taverne', en: 'La Taverne', subFr: 'Sur les pistes · 1 550 m', subEn: 'On the slopes · 1,550 m' },
  { id: 'maroly', page: `${SK}le-grand-bornand/terresrouges`, path: 'grand-bornand/terres-rouges', step: 10, offset: 0, fr: 'Le Maroly', en: 'Le Maroly', subFr: 'Terres Rouges · 1 750 m', subEn: 'Terres Rouges · 1,750 m' },
  { id: 'mont-lachat', page: `${SK}le-grand-bornand/mont-lachat`, path: 'grand-bornand/la-floria', step: 10, offset: 0, fr: 'Mont Lachat', en: 'Mont Lachat', subFr: 'Haut du domaine · 2 100 m', subEn: 'Top of the area · 2,100 m' },
];
export const cams = () => GB_CAMS;
