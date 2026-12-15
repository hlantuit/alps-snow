// Les Sybelles (Maurienne, Savoie): four villages with their own weather page (/le-corbier/, /la-toussuire/,
// /saint-sorlin-d-arves/, /saint-jean-d-arves/), one shared runs section (/les-sybelles/pistes/). Shared data in
// les-sybelles/data/; per-village files (climate.json, bulletin.json) in les-sybelles/data/<dataDir>.
// Ported from corbier-meteo (7 Dec 2026), where the villages were ?site=corbier / toussuire / saint-sorlin / saint-jean.
export const DOMAIN = { id: 'les-sybelles', name: 'Les Sybelles', region: { fr: 'Les Sybelles, Savoie', en: 'Les Sybelles, Savoie' },
  at: { fr: 'aux Sybelles', en: 'at Les Sybelles' }, of: { fr: 'des Sybelles', en: 'of Les Sybelles' }, mapLabel: 'Relief des Sybelles',
  credits: { fr: 'Webcams <a href="https://www.skaping.com/le-corbier/live" target="_blank" rel="noopener">Skaping</a> · bulletin de la station <a href="https://www.le-corbier.com/ouverture-enneigement-pistes/" target="_blank" rel="noopener">le-corbier.com</a>',
    en: 'Webcams <a href="https://www.skaping.com/le-corbier/live" target="_blank" rel="noopener">Skaping</a> · resort report <a href="https://www.le-corbier.com/ouverture-enneigement-pistes/" target="_blank" rel="noopener">le-corbier.com</a>' },
  // ---- the box of the domain (lon/lat): map, IGN vectors, OpenStreetMap runs, Sentinel-2 snow ----
  bbox: { s: 45.15, w: 6.12, n: 45.33, e: 6.36 },
  snowAoi: [6.130, 45.150, 6.360, 45.320], // W, S, E, N of the Sentinel-2 snow cover (default: bbox)
  // resort snow report (data/resort.json): scripts/resort-<source>.mjs (le-corbier.com's own page)
  report: { source: 'le-corbier' },
  runsWeather: true, // pilot: "runs today" on the weather pages, forecast on the run pages (assets/js/run-weather.js)
  // ---- runs pipeline (scripts/pistes/) ----
  runs: {
    CHAIN: ["Le Marolay|blue"],
    // The box also catches parts of Alpe d'Huez (south-west) and Albiez-Montrond (east): those are removed by their
    // OSM ski-area outlines (landuse=winter_sports) and by KEEP below.
    KEEP: { s: 45.17, e: 6.33 }, // midpoint must be north of s and west of e
    OTHER_AREAS: /alpe d.huez|albiez/i,
    // Left out on purpose: the Col du Glandon runs, which nobody uses (owner's knowledge of the area).
    EXCLUDE_NAMES: /col du glandon/i,
    // Resorts: a run belongs to the resort whose reference point is nearest to the run's bottom half.
    // `village` = the front de neige used for "top to village" routes.
    RESORTS: [
      { id: 'corbier', name: 'Le Corbier', ref: [6.268, 45.239], village: [6.2685, 45.2397] },
      { id: 'toussuire', name: 'La Toussuire', ref: [6.258, 45.255], village: [6.2585, 45.2555] },
      { id: 'bottieres', name: 'Les Bottières', ref: [6.296, 45.266], village: [6.2965, 45.2655] },
      { id: 'saint-jean', name: "Saint-Jean-d'Arves", ref: [6.268, 45.213], village: [6.2675, 45.2135] },
      { id: 'saint-sorlin', name: "Saint-Sorlin-d'Arves", ref: [6.229, 45.219], village: [6.2290, 45.2195] },
      { id: 'saint-colomban', name: 'Saint-Colomban-des-Villards', ref: [6.232, 45.293], village: [6.2320, 45.2935] },
    ],
    // official run list: the Lumiplan interactive map embedded on sybelles.ski
    OFFICIAL: { map: 'les-sybelles', min: 80, source: 'https://www.sybelles.ski/skier-aux-sybelles/plan-des-pistes/ (Lumiplan)' },
    MELT_POINT: [6.25, 45.24],
  },
  // ---- runs app (assets/pistes/): opening view, official map, texts. `unit`: 'sector' or 'resort' (villages) ----
  runsApp: {
    unit: 'resort', center: [6.262, 45.245], zoom: 12.2,
    official: { url: 'https://www.sybelles.ski/skier-aux-sybelles/plan-des-pistes/', host: 'sybelles.ski', of: { fr: 'des Sybelles', en: 'Sybelles' } },
    short: { corbier: 'Le Corbier', toussuire: 'La Toussuire', bottieres: 'Les Bottières', 'saint-jean': "St-Jean-d'Arves", 'saint-sorlin': "St-Sorlin-d'Arves", 'saint-colomban': 'St-Colomban' },
    kicker: { fr: 'Les Sybelles en chiffres', en: 'Les Sybelles in numbers' },
    lead: { fr: 'Longueur, dénivelé, pente, soleil, neige : chaque piste des six stations, calculée à partir du relief LiDAR de l’IGN et de la carte OpenStreetMap. Touchez une piste sur la carte pour ouvrir sa fiche.',
      en: 'Length, drop, slope, sun, snow: every run of the six resorts, computed from the IGN LiDAR terrain and the OpenStreetMap map. Tap a run on the map to open its card.' },
    unitsNote: { fr: 'reliées skis aux pieds', en: 'linked on skis' },
    weather: { fr: 'Neige & météo aux Sybelles', en: 'Snow & weather at Les Sybelles' },
    calib: { fr: 'calée sur le domaine', en: 'calibrated on the area' },
  },
};

// Météo-France avalanche bulletin (BERA): Les Sybelles are in massif Maurienne. The danger level is relayed by the
// le-corbier.com snow report (data/resort.json).
const MAURIENNE = { fr: 'massif de la Maurienne', en: 'Maurienne massif', pick: 'Maurienne', url: 'https://meteofrance.com/meteo-montagne/maurienne' };

export const RESORTS = {
  'le-corbier': {
    id: 'le-corbier', name: 'Le Corbier', app: 'Corbier Météo',
    at: { fr: 'au Corbier', en: 'at Le Corbier' }, of: { fr: 'du Corbier', en: 'of Le Corbier' },
    // Front de neige (resort centre)
    lat: 45.2406, lon: 6.2688, elev: 1550,
    base: { z: 1550, name: 'Le Corbier' },
    top: { z: 2265, name: 'Pointe du Corbier', short: 'Pte du Corbier' },
    low: { z: 1300, name: 'Villarembert' },
    // Elevation levels shown in snow-by-altitude views
    levels: [
      { z: 1300, fr: 'Villarembert', en: 'Villarembert' },
      { z: 1550, fr: 'Le Corbier', en: 'Le Corbier' },
      { z: 1900, fr: 'Mi-pentes', en: 'Mid-slopes' },
      { z: 2265, fr: 'Pointe du Corbier', en: 'Pointe du Corbier' },
      { z: 2430, fr: "L'Ouillon", en: "L'Ouillon" },
    ],
    map: { center: [6.2520, 45.2440], zoom: 12.7 },
    resortPage: { fr: 'https://www.le-corbier.com/ouverture-enneigement-pistes/', en: 'https://www.le-corbier.com/en/slope-snow-information/' },
    camsPage: null,
    ava: MAURIENNE, avaMassif: 'Maurienne',
    // the open-run count of the le-corbier.com report is Le Corbier's own: shown on this page only
    feedRuns: true,
    dataDir: '', // baked files of this village: data/<dataDir>climate.json, bulletin.json
  },
  'la-toussuire': {
    id: 'la-toussuire', name: 'La Toussuire', app: 'Toussuire Météo',
    at: { fr: 'à La Toussuire', en: 'at La Toussuire' }, of: { fr: 'de La Toussuire', en: 'of La Toussuire' },
    // Village centre / front de neige (IGN BD TOPO), 1,705 m
    lat: 45.2539, lon: 6.2589, elev: 1700,
    base: { z: 1700, name: 'La Toussuire' },
    top: { z: 2206, name: 'Le Grand Truc', short: 'Grand Truc' },
    low: { z: 1300, name: 'Les Bottières' },
    levels: [
      { z: 1300, fr: 'Les Bottières', en: 'Les Bottières' },
      { z: 1700, fr: 'La Toussuire', en: 'La Toussuire' },
      { z: 1950, fr: 'Mi-pentes', en: 'Mid-slopes' },
      { z: 2206, fr: 'Le Grand Truc', en: 'Le Grand Truc' },
      { z: 2430, fr: "L'Ouillon", en: "L'Ouillon" },
    ],
    map: { center: [6.2560, 45.2600], zoom: 12.7 },
    // la-toussuire.com shows the Sybelles Lumiplan map only; the avalanche level comes from the le-corbier.com feed
    resortPage: { fr: 'https://la-toussuire.com/info-live/infos-neige/', en: 'https://la-toussuire.com/en/info-live-en/' },
    camsPage: 'https://la-toussuire.com/info-live/webcams/',
    ava: MAURIENNE, avaMassif: 'Maurienne',
    dataDir: 'toussuire/',
  },
  'saint-sorlin-d-arves': {
    id: 'saint-sorlin-d-arves', name: "Saint-Sorlin-d'Arves", short: "St-Sorlin-d'Arves", app: 'St-Sorlin Météo',
    at: { fr: "à Saint-Sorlin-d'Arves", en: "at Saint-Sorlin-d'Arves" }, of: { fr: "de Saint-Sorlin-d'Arves", en: "of Saint-Sorlin-d'Arves" },
    // Village centre (IGN BD TOPO, 1,526 m); the ski area rises to the Perrons (top of the Trois Lacs chairlift)
    lat: 45.2208, lon: 6.2285, elev: 1550,
    base: { z: 1550, name: "Saint-Sorlin-d'Arves" },
    top: { z: 2582, name: 'Les Perrons', short: 'Les Perrons' },
    low: { z: 1300, name: 'Fond de vallée' },
    levels: [
      { z: 1300, fr: 'Fond de vallée', en: 'Valley floor' },
      { z: 1550, fr: 'Saint-Sorlin', en: 'Saint-Sorlin' },
      { z: 2090, fr: 'Les Choseaux', en: 'Les Choseaux' },
      { z: 2430, fr: "L'Ouillon", en: "L'Ouillon" },
      { z: 2582, fr: 'Les Perrons', en: 'Les Perrons' },
    ],
    map: { center: [6.2150, 45.2230], zoom: 12.7 },
    resortPage: { fr: 'https://www.saintsorlindarves.com/', en: 'https://www.saintsorlindarves.com/' },
    camsPage: 'https://www.sybelles.ski/webcams/',
    // the Étendard/Perrons side may belong to the Grandes Rousses avalanche massif: no danger level shown rather
    // than Maurienne's (the only one available, via le-corbier.com)
    ava: MAURIENNE, avaMassif: null,
    dataDir: 'saint-sorlin/',
  },
  'saint-jean-d-arves': {
    id: 'saint-jean-d-arves', name: "Saint-Jean-d'Arves", short: "St-Jean-d'Arves", app: 'St-Jean Météo',
    at: { fr: "à Saint-Jean-d'Arves", en: "at Saint-Jean-d'Arves" }, of: { fr: "de Saint-Jean-d'Arves", en: "of Saint-Jean-d'Arves" },
    // Village centre (IGN BD TOPO, 1,534 m; La Chal, where the lifts start, ~1,550 m); the sector climbs to the
    // ridge of the Pointe du Corbier, shared with Le Corbier
    lat: 45.2065, lon: 6.2730, elev: 1550,
    base: { z: 1550, name: "Saint-Jean-d'Arves" },
    top: { z: 2265, name: 'Pointe du Corbier', short: 'Pte du Corbier' },
    low: { z: 1300, name: 'Fond de vallée' },
    levels: [
      { z: 1300, fr: 'Fond de vallée', en: 'Valley floor' },
      { z: 1550, fr: 'Saint-Jean', en: 'Saint-Jean' },
      { z: 1900, fr: 'Mi-pentes', en: 'Mid-slopes' },
      { z: 2265, fr: 'Pointe du Corbier', en: 'Pointe du Corbier' },
      { z: 2430, fr: "L'Ouillon", en: "L'Ouillon" },
    ],
    map: { center: [6.2620, 45.2170], zoom: 12.7 },
    resortPage: { fr: 'https://www.sybelles.ski/', en: 'https://www.sybelles.ski/en/' },
    camsPage: 'https://www.sybelles.ski/webcams/',
    ava: MAURIENNE, avaMassif: 'Maurienne',
    dataDir: 'saint-jean/',
  },
};

// Météo-France stations. nivo: Le Corbier's manual snow observations (06 and 12 UTC) during the ski season.
// auto: Saint-Jean-d'Arves, automatic hourly station (temperature, precipitation, snow depth), all year.
const NIVO = { id: '73318400', name: 'Le Corbier', short: 'Le Corbier', elev: 1585, lat: 45.243333, lon: 6.266667, kind: 'nivo',
  at: { fr: 'au Corbier', en: 'at Le Corbier' }, of: { fr: 'du Corbier', en: 'of Le Corbier' } };
const AUTO = { id: '73242003', name: "Saint-Jean-d'Arves", short: "St-Jean-d'Arves", elev: 1573, lat: 45.206833, lon: 6.278833, kind: 'auto',
  at: { fr: "à Saint-Jean-d'Arves", en: "at Saint-Jean-d'Arves" }, of: { fr: "de Saint-Jean-d'Arves", en: "of Saint-Jean-d'Arves" } };

export const COMMON = {
  nivo: NIVO, auto: AUTO,
  stations: [NIVO, AUTO],
  // Météo-France stations measuring snow depth within 25 km, used to calibrate the snow-on-the-ground map
  // slope (°) and aspect (direction faced, ° from N) of each site from IGN RGE ALTI over ±50 m: stations melt on
  // their own slope in the snowpack fit. Le Corbier's listed position is rounded (~180 m), so its slope is uncertain.
  snowStations: [
    { id: '73318400', name: 'Le Corbier', elev: 1585, lat: 45.243333, lon: 6.266667, manual: true, slope: 10, aspect: 75 },
    { id: '73242003', name: "Saint-Jean-d'Arves", elev: 1573, lat: 45.206833, lon: 6.278833, slope: 21, aspect: 222 },
    { id: '73280001', name: "Saint-Sorlin-d'Arves", elev: 1694, lat: 45.224, lon: 6.216333, slope: 19, aspect: 130 },
    // nivo 07466, manual morning report at the top of the Choseaux chairlift (in season)
    { id: '73280402', name: 'Saint-Sorlin 2 090 m', elev: 2090, lat: 45.217167, lon: 6.2025, manual: true, slope: 10, aspect: 110 },
    { id: '73013002', name: 'Albiez-Montrond', elev: 1633, lat: 45.210667, lon: 6.336333, slope: 5, aspect: 82 },
    { id: '73307400', name: 'Valmeinier', elev: 1788, lat: 45.176, lon: 6.493833, slope: 17, aspect: 220 },
    { id: '73257005', name: 'Val Thorens', elev: 2277, lat: 45.294, lon: 6.581, slope: 7, aspect: 342 },
    { id: '73257001', name: 'Saint-Martin-de-Belleville', elev: 1443, lat: 45.368167, lon: 6.5105, slope: 17, aspect: 225 },
  ],
  bounds: [[6.02, 45.10], [6.52, 45.40]],
  // Curated labels (positions from IGN BD TOPO, elevations from RGE ALTI)
  places: [
    { name: 'Le Corbier', lat: 45.2406, lon: 6.2688, z: 1555, kind: 'village' },
    { name: 'Villarembert', lat: 45.2464, lon: 6.2803, z: 1300, kind: 'hamlet' },
    { name: 'La Toussuire', lat: 45.2539, lon: 6.2589, z: 1707, kind: 'hamlet' },
    { name: "Saint-Jean-d'Arves", lat: 45.2065, lon: 6.2730, z: 1534, kind: 'hamlet' },
    { name: "Saint-Sorlin-d'Arves", lat: 45.2208, lon: 6.2285, z: 1526, kind: 'hamlet' },
    { name: 'Pointe du Corbier', lat: 45.2343, lon: 6.2434, z: 2265, kind: 'peak' },
    { name: "L'Ouillon", lat: 45.2395, lon: 6.2150, z: 2426, kind: 'peak' },
    { name: 'Le Grand Truc', lat: 45.2743, lon: 6.2564, z: 2206, kind: 'peak' },
    { name: 'Les Perrons', lat: 45.2090, lon: 6.1824, z: 2582, kind: 'peak' }, // snow observation site: top of the Trois Lacs chairlift (IGN RGE ALTI), not the Grand Perron summit
    { name: 'Les Bottières', lat: 45.2672, lon: 6.2984, z: 1267, kind: 'hamlet' },
    { name: 'Saint-Colomban-des-Villards', lat: 45.2941, lon: 6.2268, z: 1100, kind: 'hamlet' },
  ],
};

// Tabular API resources of Météo-France hourly data for département 73 (data.gouv.fr)
export const MF = {
  latest: '7c18ae09-a2bb-49f5-9f0d-990bc8df78ef',
  previous: '10fcc3fa-d8cf-4b5d-bdda-e758939defdf',
};

// Skaping webcams. Panoramic cameras store a still every `step` minutes (Paris time, at minute `offset`)
// at skaping.s3…/<path>/<YYYY>/<MM>/<DD>/<size>/<HH>-<mm>.jpg (sizes: thumb 180 px, mini 360, small 480, large 720 high);
// the live camera publishes a continuously refreshed thumbnail of its video stream.
// `page` (Skaping viewer) opens in the card as the live view; cameras without one link to `link` instead.
const CORBIER_CAMS = [
  { id: 'live', page: 'https://www.skaping.com/le-corbier/live', fr: 'Le Corbier en direct', en: 'Le Corbier live', subFr: 'Front de neige · 1 550 m', subEn: 'Snow front · 1,550 m',
    thumb: 'https://skaping.quanteec.com/contents/encodings/live/cf855356-9237-4153-746c-7561-6665-64-8b60-d9205323f770d/thumbnail.jpg' },
  { id: 'front', page: 'https://www.skaping.com/le-corbier/front-de-neige', fr: 'Front de neige, panorama', en: 'Snow front, panorama', subFr: 'Le Corbier · 1 550 m', subEn: 'Le Corbier · 1,550 m', path: 'le-corbier/front-de-neige/panoramique', step: 30, offset: 0 },
  { id: 'pointe', page: 'https://www.skaping.com/les-sybelles/pointe-du-corbier', fr: 'Pointe du Corbier', en: 'Pointe du Corbier', subFr: '2 265 m · vue sur les Aiguilles d’Arves', subEn: '2,265 m · view of the Aiguilles d’Arves', path: 'les-sybelles/pointe-du-corbier', step: 10, offset: 0 },
  { id: 'ouillon', page: 'https://www.skaping.com/les-sybelles/ouillon', fr: 'L’Ouillon', en: 'L’Ouillon', subFr: '2 426 m · sommet des Sybelles', subEn: '2,426 m · top of Les Sybelles', path: 'les-sybelles/ouillon', step: 10, offset: 0 },
];
// La Toussuire's cameras (as listed on la-toussuire.com/info-live/webcams/); they have no public Skaping viewer
const TOUSSUIRE_LINK = 'https://la-toussuire.com/info-live/webcams/';
const TOUSSUIRE_CAMS = [
  { id: 'front', link: TOUSSUIRE_LINK, fr: 'Front de neige', en: 'Snow front', subFr: 'La Toussuire · 1 700 m', subEn: 'La Toussuire · 1,700 m', path: 'la-toussuire/les-lacs', step: 10, offset: 0 },
  { id: 'lutins', link: TOUSSUIRE_LINK, fr: 'Les Lutins', en: 'Les Lutins', subFr: 'La Toussuire · espace débutants', subEn: 'La Toussuire · beginners’ area', path: 'toussuire/les-lutins', step: 10, offset: 0 },
  { id: 'turc', link: TOUSSUIRE_LINK, fr: 'Pierre de Turc', en: 'Pierre de Turc', subFr: 'La Toussuire · sur les pistes', subEn: 'La Toussuire · on the slopes', path: 'toussuire/pierre-du-turc', step: 20, offset: 0 },
  CORBIER_CAMS[3],
];
// Saint-Sorlin and Saint-Jean: Skaping panoramas at the top of their chairlifts (listed on sybelles.ski/webcams/)
const SORLIN_CAMS = [
  { id: 'rouet', page: 'https://www.skaping.com/les-sybelles/saint-sorlin-d-arves/le-rouet', fr: 'Les 3 Lacs', en: 'Les 3 Lacs', subFr: 'Saint-Sorlin · haut du domaine, 360°', subEn: 'Saint-Sorlin · top of the ski area, 360°', path: 'les-sybelles/saint-sorlin-d-arves/le-rouet', step: 10, offset: 0 },
  { id: 'charvin', page: 'https://www.skaping.com/les-sybelles/charvin-express/panoramique', fr: 'Charvin Express', en: 'Charvin Express', subFr: "Saint-Jean-d'Arves · vue sur les Aiguilles d’Arves", subEn: "Saint-Jean-d'Arves · view of the Aiguilles d’Arves", path: 'les-sybelles/charvin-express/webcam/panoramique', step: 10, offset: 0 },
  CORBIER_CAMS[3],
];
const JEAN_CAMS = [SORLIN_CAMS[1], SORLIN_CAMS[0], SORLIN_CAMS[2], CORBIER_CAMS[2]];
export const cams = id => ({ 'la-toussuire': TOUSSUIRE_CAMS, 'saint-sorlin-d-arves': SORLIN_CAMS, 'saint-jean-d-arves': JEAN_CAMS }[id] || CORBIER_CAMS);
