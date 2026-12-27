// La Clusaz (Aravis, Haute-Savoie): one village, which is also its own domain (/la-clusaz/, /la-clusaz/pistes/).
// The data of a domain live in <domain>/data/ (weather) and <domain>/pistes/data/ (runs).
export const DOMAIN = { id: 'la-clusaz', name: 'La Clusaz', region: { fr: 'Aravis, Haute-Savoie', en: 'Aravis, Haute-Savoie' },
  at: { fr: 'à La Clusaz', en: 'at La Clusaz' }, of: { fr: 'de La Clusaz', en: 'of La Clusaz' }, mapLabel: 'Relief des Aravis',
  credits: { fr: 'Webcams <a href="https://www.laclusaz.com/webcams/" target="_blank" rel="noopener">La Clusaz</a> (Trinum / Webcam-hd) · bulletin de la station <a href="https://www.laclusaz.com/" target="_blank" rel="noopener">Lumiplan</a>',
    en: 'Webcams <a href="https://www.laclusaz.com/webcams/" target="_blank" rel="noopener">La Clusaz</a> (Trinum / Webcam-hd) · resort report <a href="https://www.laclusaz.com/" target="_blank" rel="noopener">Lumiplan</a>' },
  // ---- the box of the domain (lon/lat): map, IGN vectors, OpenStreetMap runs, Sentinel-2 snow ----
  bbox: { s: 45.84, w: 6.35, n: 45.99, e: 6.54 },
  snowAoi: [6.330, 45.820, 6.560, 45.990], // W, S, E, N of the Sentinel-2 snow cover (default: bbox)
  // resort snow report (data/resort.json): scripts/resort-<source>.mjs
  report: { source: 'lumiplan', station: 'la-clusaz' },
  // ---- runs pipeline (scripts/pistes/) ----
  runs: {
    CHAIN: ["Roualle|red"],
    // The box also catches Le Grand-Bornand (north) and the Portes du Mont-Blanc / Évasion Mont-Blanc lifts (east):
    // those are removed by KEEP and by their OSM ski-area outlines.
    KEEP: { n: 45.935, e: 6.515 }, // midpoint must be south of n and west of e (any of s/n/w/e may be set)
    OTHER_AREAS: /grand.bornand|portes du mont.blanc|evasion|glières/i,
    EXCLUDE_NAMES: /^$/,
    // Sectors ("resorts" in the code): a run belongs to the sector whose reference point is nearest to the run's
    // bottom half. `village` = the bottom station used for "top to village" routes.
    RESORTS: [
      { id: 'beauregard', name: 'Beauregard', ref: [6.406, 45.893], village: [6.4222, 45.9032] },
      { id: 'aiguille', name: "Crêt du Loup – L'Aiguille", ref: [6.447, 45.892], village: [6.4329, 45.9050] },
      { id: 'balme', name: 'Balme', ref: [6.484, 45.899], village: [6.4672, 45.9100] },
      { id: 'etale', name: "L'Étale", ref: [6.434, 45.877], village: [6.4340, 45.8860] },
      { id: 'croix-fry', name: 'Manigod – Croix-Fry', ref: [6.406, 45.876], village: [6.4072, 45.8798] },
      { id: 'merdassier', name: 'Manigod – Merdassier', ref: [6.418, 45.861], village: [6.4153, 45.8590] },
    ],
    // official run list: the Lumiplan interactive map embedded on laclusaz.com
    OFFICIAL: { map: 'La-Clusaz-Manigod', min: 40, source: 'https://www.laclusaz.com/ski/plan-des-pistes (Lumiplan)' },
    MELT_POINT: [6.44, 45.89], // a point inside the Sentinel-2 tile over the ski area
  },
  // ---- runs app (assets/pistes/): opening view, official map, texts. `unit`: 'sector' or 'resort' (villages) ----
  runsApp: {
    unit: 'sector', center: [6.435, 45.89], zoom: 12.4,
    official: { url: 'https://www.laclusaz.com/ski/plan-des-pistes', host: 'laclusaz.com', of: { fr: 'de La Clusaz', en: 'La Clusaz' } },
    short: { aiguille: "L'Aiguille", 'croix-fry': 'Croix-Fry', merdassier: 'Merdassier' },
    kicker: { fr: 'La Clusaz en chiffres', en: 'La Clusaz in numbers' },
    lead: { fr: 'Longueur, dénivelé, pente, soleil, neige : chaque piste de La Clusaz et de Manigod, calculée à partir du relief LiDAR de l’IGN et de la carte OpenStreetMap. Touchez une piste sur la carte pour ouvrir sa fiche.',
      en: 'Length, drop, slope, sun, snow: every run of La Clusaz and Manigod, computed from the IGN LiDAR terrain and the OpenStreetMap map. Tap a run on the map to open its card.' },
    unitsNote: { fr: 'La Clusaz et Manigod', en: 'La Clusaz and Manigod' },
    weather: { fr: 'Neige & météo à La Clusaz', en: 'Snow & weather at La Clusaz' },
    // the steepness score was calibrated on Les Sybelles and applied here unchanged
    calib: { fr: 'calée sur Les Sybelles (même méthode)', en: 'calibrated on Les Sybelles (same method)' },
  },
};

export const RESORTS = {
  'la-clusaz': {
    id: 'la-clusaz', name: 'La Clusaz', app: 'Clusaz Météo',
    at: { fr: 'à La Clusaz', en: 'at La Clusaz' }, of: { fr: 'de La Clusaz', en: 'of La Clusaz' },
    region: { fr: 'Aravis, Haute-Savoie', en: 'Aravis, Haute-Savoie' },
    // Village / front de neige (OSM village node; the ski area starts at about 1,100 m)
    lat: 45.9044, lon: 6.4239, elev: 1100,
    base: { z: 1100, name: 'La Clusaz' },
    // Highest lift-served point: top of the Col de Balme lift, about 2,480 m (2,477-2,485 m in the lift databases;
    // the resort's "2,600 m" is a marketing figure). The lift is being replaced for 2026-27.
    top: { z: 2480, at: [45.8966, 6.5015], name: 'Col de Balme', short: 'Col de Balme' },
    low: { z: 950, name: 'Le Grand-Bornand' },
    levels: [
      { z: 1100, fr: 'La Clusaz', en: 'La Clusaz' },
      { z: 1480, fr: 'Col de la Croix Fry', en: 'Col de la Croix Fry' },
      { z: 1865, fr: 'La Bergerie', en: 'La Bergerie' },
      { z: 2196, fr: "Sommet de l'Aiguille", en: "Top of L'Aiguille" },
      { z: 2480, fr: 'Col de Balme', en: 'Col de Balme' },
    ],
    // the whole lift-served area, Beauregard (west) to Balme (east), Manigod (south)
    map: { center: [6.4560, 45.8890], zoom: 12.3, view3d: { bearing: 100, zoom: 12.6, center: [6.4620, 45.8930] } },
    resortPage: { fr: 'https://www.laclusaz.com/ski/ski-alpin/', en: 'https://www.laclusaz.com/en/ski/alpine-skiing/' },
    camsPage: 'https://www.laclusaz.com/webcams/',
    // Météo-France avalanche bulletin (BERA): La Clusaz and La Clusaz 2600 are in massif Aravis (OPP02)
    ava: { fr: 'massif des Aravis', en: 'Aravis massif', pick: 'Aravis', url: 'https://meteofrance.com/meteo-montagne/aravis' },
    avaMassif: 'Aravis',
    dataDir: '', // baked files: data/<dataDir>climate.json, bulletin.json
  },
};

// Météo-France stations (positions and elevations as listed by Météo-France; slope/aspect from IGN RGE ALTI ±50 m)
// nivo: the resort's manual snow observations (06 UTC) during the ski season, in the Balme sector.
// auto: the nearest automatic station measuring temperature, precipitation and snow depth every hour, all year.
const NIVO = { id: '74080404', name: 'La Clusaz', short: 'La Clusaz', elev: 1965, lat: 45.900833, lon: 6.4855, kind: 'nivo',
  at: { fr: 'à La Clusaz', en: 'at La Clusaz' }, of: { fr: 'de La Clusaz', en: 'of La Clusaz' } };
const AUTO = { id: '74136005', name: 'Le Grand-Bornand', short: 'Grand-Bornand', elev: 1430, lat: 45.973333, lon: 6.471833, km: 8, kind: 'auto',
  at: { fr: 'au Grand-Bornand', en: 'at Le Grand-Bornand' }, of: { fr: 'du Grand-Bornand', en: 'of Le Grand-Bornand' } };


export const COMMON = {
  nivo: NIVO, auto: AUTO,
  stations: [NIVO, AUTO],
  // Météo-France stations measuring snow depth every morning within 20 km, used to calibrate the snow-on-the-ground
  // model. Each melts on its own slope (slope °, aspect = direction faced, ° from N). La Clusaz's nivo site sits on a
  // 31° north-west slope by the DEM at its listed position (consistent at ±15 to ±100 m), near La Bergerie.
  snowStations: [
    { id: '74080404', name: 'La Clusaz', elev: 1965, lat: 45.900833, lon: 6.4855, manual: true, slope: 31, aspect: 304 },
    { id: '74136005', name: 'Le Grand-Bornand', elev: 1430, lat: 45.973333, lon: 6.471833, slope: 11, aspect: 350 },
    { id: '74136003', name: 'Grand-Bornand 1 300 m', elev: 1300, lat: 45.970333, lon: 6.444667, slope: 12, aspect: 127 },
    { id: '74136403', name: 'Le Chinaillon', elev: 1447, lat: 45.958167, lon: 6.456167, manual: true, slope: 9, aspect: 2 },
    { id: '74045001', name: 'Le Bouchet', elev: 925, lat: 45.7995, lon: 6.367667, slope: 13, aspect: 165 },
    { id: '73123402', name: 'La Giettaz', elev: 1217, lat: 45.878333, lon: 6.525833, manual: true, slope: 3, aspect: 212 },
    { id: '74173402', name: 'Megève', elev: 1080, lat: 45.855333, lon: 6.608167, slope: 4, aspect: 139 },
    { id: '73132003', name: 'Col des Saisies', elev: 1614, lat: 45.755, lon: 6.535333, slope: 4, aspect: 141 },
  ],
  bounds: [[6.25, 45.78], [6.66, 46.02]],
  // Curated labels (IGN gazetteer positions; elevations from RGE ALTI / lift stations)
  places: [
    { name: 'La Clusaz', lat: 45.9044, lon: 6.4239, z: 1040, kind: 'village' },
    { name: 'Le Grand-Bornand', lat: 45.9420, lon: 6.4280, z: 935, kind: 'hamlet' },
    { name: 'Le Chinaillon', lat: 45.9735, lon: 6.4552, z: 1300, kind: 'hamlet' },
    { name: 'Col de la Croix Fry', lat: 45.8773, lon: 6.4045, z: 1477, kind: 'hamlet' },
    { name: 'Col des Aravis', lat: 45.8723, lon: 6.4649, z: 1486, kind: 'hamlet' },
    { name: 'Beauregard', lat: 45.8954, lon: 6.4125, z: 1650, kind: 'hamlet' },
    { name: 'La Bergerie', lat: 45.9005, lon: 6.4818, z: 1865, kind: 'hamlet' },
    { name: "L'Aiguille", lat: 45.8885, lon: 6.4697, z: 2196, kind: 'peak' },
    { name: 'Col de Balme', lat: 45.8966, lon: 6.5015, z: 2480, kind: 'peak' },
    { name: "L'Étale", lat: 45.8496, lon: 6.4470, z: 2484, kind: 'peak', noValue: true },
    { name: 'Les Confins', lat: 45.9156, lon: 6.4689, z: 1400, kind: 'hamlet' },
  ],
};

// Tabular API resources of Météo-France hourly data for département 74 (data.gouv.fr, "Données climatologiques de base -
// horaires"); the ids change when Météo-France rolls the yearly files
export const MF = {
  latest: 'ecc5739f-2e98-4600-a1c4-79e05a7991c9', // HOR_departement_74_periode_2025-2026
  previous: '1932d367-8922-4eab-9faa-439ab4947753', // HOR_departement_74_periode_2020-2024
};

// Webcams. La Clusaz's cameras (laclusaz.com/webcams/) are Trinum / Webcam-hd ones: each publishes its latest image at
// a fixed URL (`still`, no capture time exposed), with a viewer page (`link`). Skaping panoramas (`path`) store a
// still every `step` minutes at skaping.s3…/<path>/<YYYY>/<MM>/<DD>/<size>/<HH>-<mm>.jpg (sizes mini 360, small 480,
// large 720 high); `page` (Skaping viewer) opens in the card as the live view.
const TRINUM = 'https://www.trinum.com/ibox/ftpcam/';
const VIEWER = 'https://app.webcam-hd.com/la-clusaz/';
const CLUSAZ_CAMS = [
  { id: 'village', still: `${TRINUM}otvillage.jpg`, link: `${VIEWER}place-du-village`, fr: 'Place du village', en: 'Village square', subFr: 'La Clusaz · 1 040 m', subEn: 'La Clusaz · 1,040 m' },
  { id: 'beauregard', still: `${TRINUM}la-clusaz_beauregard.jpg`, link: `${VIEWER}beauregard`, fr: 'Beauregard', en: 'Beauregard', subFr: 'Massif de Beauregard', subEn: 'Beauregard sector' },
  { id: 'cret-du-loup', still: `${TRINUM}la-clusaz_cret-du-loup.jpg`, link: `${VIEWER}cret-du-loup`, fr: 'Crêt du Loup', en: 'Crêt du Loup', subFr: 'Massif de l’Aiguille', subEn: 'L’Aiguille sector' },
  { id: 'bergerie', still: `${TRINUM}la-clusaz_bergerie.jpg`, link: `${VIEWER}la-bergerie`, fr: 'La Bergerie', en: 'La Bergerie', subFr: 'Balme · 1 865 m', subEn: 'Balme · 1,865 m' },
  { id: 'col-de-balme', still: `${TRINUM}la-clusaz_col-de-balme.jpg`, link: `${VIEWER}col-de-balme`, fr: 'Col de Balme', en: 'Col de Balme', subFr: 'Sommet du domaine · ~2 480 m', subEn: 'Top of the ski area · ~2,480 m' },
  { id: 'etale', still: `${TRINUM}la-clusaz_massif-de-l-etale.jpg`, link: `${VIEWER}massif-etale`, fr: 'Massif de l’Étale', en: 'L’Étale sector', subFr: 'Vers Manigod', subEn: 'Towards Manigod' },
];
export const cams = () => CLUSAZ_CAMS;
