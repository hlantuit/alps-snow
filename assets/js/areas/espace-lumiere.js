// Espace Lumière (Ubaye and Haut-Verdon, Alpes-de-Haute-Provence): Pra Loup (Ubaye) and Val d'Allos La Foux
// (Haut-Verdon), linked on skis across the Col des Agneliers / Sestrière ridge. Two villages with their own weather page
// (/pra-loup/, /val-d-allos/), one shared runs section (/espace-lumiere/pistes/). Shared data in espace-lumiere/data/;
// per-village files (climate.json, bulletin.json, resort.json) in espace-lumiere/data/<dataDir>. Each village has its
// own Lumiplan bulletin. Left out: Val d'Allos Le Seignus (1,500 m, above Allos), a separate small ski area not linked
// to the Espace Lumière (its own Lumiplan bulletin "seignus" exists).
// Positions and elevations: IGN (geocoder, RGE ALTI, BD TOPO lifts "transport_par_cable" with their 3D line);
// stations: Météo-France hourly data of département 04 (8 Dec 2026).
export const DOMAIN = { id: 'espace-lumiere', name: 'Espace Lumière', region: { fr: 'Ubaye et Haut-Verdon, Alpes-de-Haute-Provence', en: 'Ubaye and Haut-Verdon, Alpes-de-Haute-Provence' },
  at: { fr: 'à l’Espace Lumière', en: 'in the Espace Lumière' }, of: { fr: 'de l’Espace Lumière', en: 'of the Espace Lumière' }, mapLabel: 'Relief de l’Espace Lumière',
  credits: { fr: 'Webcams <a href="https://www.praloup.com/webcams/" target="_blank" rel="noopener">Pra Loup</a> (Skaping), <a href="https://www.valdallos.com/webcams.html" target="_blank" rel="noopener">Val d’Allos</a> (Trinum / Webcam-hd) · bulletins des stations Lumiplan',
    en: 'Webcams <a href="https://www.praloup.com/webcams/" target="_blank" rel="noopener">Pra Loup</a> (Skaping), <a href="https://www.valdallos.com/webcams.html" target="_blank" rel="noopener">Val d’Allos</a> (Trinum / Webcam-hd) · resort reports Lumiplan' },
  // ---- the box of the domain (lon/lat): map, IGN vectors, OpenStreetMap runs, Sentinel-2 snow ----
  // Lifts span 44.284-44.370 N, 6.536-6.614 E (IGN BD TOPO). The south edge (44.27) leaves out Le Seignus (lifts up to
  // 44.243 N).
  bbox: { s: 44.27, w: 6.51, n: 44.385, e: 6.63 },
  snowAoi: [6.510, 44.270, 6.630, 44.385],
  // no domain report: each village has its own Lumiplan bulletin (RESORTS[…].report)
  // ---- runs pipeline (scripts/pistes/) ----
  runs: {
    CHAIN: ["Lagopedes|red"],
    // No other ski area inside the box; the regex is a safeguard (Le Seignus south, Le Sauze east).
    KEEP: {},
    OTHER_AREAS: /seignus|sauze/i,
    EXCLUDE_NAMES: /^$/,
    // Resorts: a run belongs to the resort whose reference point is nearest to the run's bottom half.
    // `village` = the front de neige (bottom of the main lifts, IGN BD TOPO) used for "top to village" routes.
    RESORTS: [
      // Pra Loup 1600: bottom of the Coste Belle gondola (1,641 m)
      { id: 'pra-loup', name: 'Pra Loup', ref: [6.585, 44.355], village: [6.6000, 44.3694] },
      // La Foux d'Allos: bottom of the Marin Pascal chairlift (1,842 m)
      { id: 'val-d-allos', name: 'Val d’Allos La Foux', ref: [6.568, 44.300], village: [6.5679, 44.2955] },
    ],
    // official run list: the Lumiplan interactive map of the whole Espace Lumière (112 downhill runs, boardercross and
    // snowparks on 8 Dec 2026, no GPS lines; a "pra-loup" map with Pra Loup alone also exists), min = ~70 %
    OFFICIAL: { map: 'espace-lumiere', min: 78, source: 'https://www.praloup.com/carte-interactive/ (Lumiplan)' },
    MELT_POINT: [6.58, 44.33],
  },
  // ---- runs app (assets/pistes/): opening view, official map, texts. `unit`: 'sector' or 'resort' (villages) ----
  runsApp: {
    unit: 'resort', center: [6.578, 44.328], zoom: 12.2,
    official: { url: 'https://www.praloup.com/carte-interactive/', host: 'praloup.com', of: { fr: 'de l’Espace Lumière', en: 'the Espace Lumière' } },
    short: { 'val-d-allos': 'La Foux' },
    kicker: { fr: 'L’Espace Lumière en chiffres', en: 'The Espace Lumière in numbers' },
    lead: { fr: 'Longueur, dénivelé, pente, soleil, neige : chaque piste de l’Espace Lumière, de Pra Loup à la Foux d’Allos, calculée à partir du relief LiDAR de l’IGN et de la carte OpenStreetMap. Touchez une piste sur la carte pour ouvrir sa fiche.',
      en: 'Length, drop, slope, sun, snow: every run of the Espace Lumière, from Pra Loup to La Foux d’Allos, computed from the IGN LiDAR terrain and the OpenStreetMap map. Tap a run on the map to open its card.' },
    unitsNote: { fr: 'reliées skis aux pieds', en: 'linked on skis' },
    weather: { fr: 'Neige & météo à l’Espace Lumière', en: 'Snow & weather in the Espace Lumière' },
    calib: { fr: 'calée sur Les Sybelles (même méthode)', en: 'calibrated on Les Sybelles (same method)' },
  },
};

// Météo-France avalanche bulletins (BERA). Pra Loup: massif Ubaye (OPP21, meteofrance.com/meteo-montagne/praloup/042261).
// La Foux d'Allos: massif Haut-Var Haut-Verdon (UNCERTAIN: Météo-France has no resort page for La Foux / Val d'Allos
// that could be found; the Haut Verdon valley belongs to that massif, as Auron's point does).
const UBAYE = { fr: 'massif de l’Ubaye', en: 'Ubaye massif', pick: 'Ubaye', url: 'https://meteofrance.com/meteo-montagne/ubaye' };
const VERDON = { fr: 'massif Haut-Var Haut-Verdon', en: 'Haut-Var Haut-Verdon massif', pick: 'Haut-Var Haut-Verdon', url: 'https://meteofrance.com/meteo-montagne/haut-var-haut-verdon' };

// Météo-France stations (département 04). nivo: each resort's manual snow observations in the ski season (both
// reporting on 7 Dec 2026: Pra Loup 2,100 m, 45 cm; La Foux d'Allos 1,900 m, 30 cm).
// auto: Barcelonnette (1,155 m), the nearest automatic station measuring both temperature and snow depth every hour,
// 6 km from Pra Loup and 13 km from La Foux (across the Col d'Allos), 500-700 m below the fronts de neige.
// UNCERTAIN for La Foux: Allos (04006005, 1,400 m, 7 km down the Verdon valley) is nearer and in the same valley but
// measures no snow depth; Restefond (Nivose, 2,550 m) is 19 km away. "Pra Loup -S-" (04019401) reports only a few
// times a month (not hourly).
const st = (id, name, elev, lat, lon, kind, at, of, short, km) => ({ id, name, short: short || name, elev, lat, lon, kind, at, of, ...(km ? { km } : {}) });
const NIVO_PRA_LOUP = st('04019404', 'Pra Loup', 2100, 44.36, 6.584667, 'nivo', { fr: 'à Pra Loup', en: 'at Pra Loup' }, { fr: 'de Pra Loup', en: 'of Pra Loup' });
const NIVO_FOUX = st('04006400', 'La Foux d’Allos', 1900, 44.289833, 6.561667, 'nivo', { fr: 'à la Foux d’Allos', en: 'at La Foux d’Allos' }, { fr: 'de la Foux d’Allos', en: 'of La Foux d’Allos' }, 'La Foux');
const AUTO_BARCELONNETTE = st('04019001', 'Barcelonnette', 1155, 44.391167, 6.670167, 'auto', { fr: 'à Barcelonnette', en: 'at Barcelonnette' }, { fr: 'de Barcelonnette', en: 'of Barcelonnette' });
const AUTO_PRA_LOUP = { ...AUTO_BARCELONNETTE, km: 6 };
const AUTO_FOUX = { ...AUTO_BARCELONNETTE, km: 13 };

const village = (o, nivo, auto, ava) => ({ ...o, nivo, auto, stations: [nivo, auto], ava, avaMassif: ava.pick });
export const RESORTS = {
  'pra-loup': village({
    id: 'pra-loup', name: 'Pra Loup', app: 'Pra Loup Météo',
    at: { fr: 'à Pra Loup', en: 'at Pra Loup' }, of: { fr: 'de Pra Loup', en: 'of Pra Loup' },
    region: { fr: 'Ubaye, Alpes-de-Haute-Provence', en: 'Ubaye, Alpes-de-Haute-Provence' },
    // Pra Loup 1600, front de neige at the bottom of the Coste Belle gondola and Clappe chairlift (IGN BD TOPO, 1,641 m)
    lat: 44.3694, lon: 6.6000, elev: 1641,
    base: { z: 1641, name: 'Pra Loup 1600' },
    // top of Pra Loup's own side: Lac I and II T-bars (IGN BD TOPO lift end, 2,504 m; the resort says 2,500 m)
    top: { z: 2504, at: [44.3482, 6.5651], name: 'Le Lac', short: 'Le Lac' },
    // Pra Loup 1500 (Les Molanès): bottom of the Molanès gondola (1,501 m)
    low: { z: 1501, name: 'Les Molanès' },
    levels: [
      { z: 1501, fr: 'Les Molanès', en: 'Les Molanès' },
      { z: 1641, fr: 'Pra Loup 1600', en: 'Pra Loup 1600' },
      { z: 2011, fr: 'Costebelle', en: 'Costebelle' },
      { z: 2420, fr: 'Péguiéou', en: 'Péguiéou' },
      { z: 2504, fr: 'Le Lac', en: 'Le Lac' },
    ],
    map: { center: [6.590, 44.357], zoom: 13 },
    resortPage: { fr: 'https://www.praloup.com/', en: 'https://www.praloup.com/' },
    camsPage: 'https://www.praloup.com/webcams/',
    // Lumiplan bulletin "praloup" (points Station 1,600 m and Altitude 2,500 m). On 8 Dec 2026 both points still showed
    // last season's figures (last snowfall 10 Mar 2026): the parser drops them until the resort updates.
    report: { source: 'lumiplan', station: 'praloup' },
    dataDir: '',
  }, NIVO_PRA_LOUP, AUTO_PRA_LOUP, UBAYE),
  'val-d-allos': village({
    id: 'val-d-allos', name: 'Val d’Allos La Foux', app: 'Val d’Allos Météo',
    at: { fr: 'à la Foux d’Allos', en: 'at La Foux d’Allos' }, of: { fr: 'de la Foux d’Allos', en: 'of La Foux d’Allos' },
    region: { fr: 'Haut-Verdon, Alpes-de-Haute-Provence', en: 'Haut-Verdon, Alpes-de-Haute-Provence' },
    // La Foux d'Allos, front de neige at the bottom of the Marin Pascal chairlift (IGN BD TOPO, 1,842 m; "1,800 m")
    lat: 44.2955, lon: 6.5679, elev: 1842,
    base: { z: 1842, name: 'La Foux d’Allos' },
    // Highest lift-served point of the Espace Lumière: top of the Observatoire chairlift (IGN BD TOPO lift end,
    // 2,579 m; the resort says 2,600 m)
    top: { z: 2579, at: [44.2843, 6.5365], name: 'L’Observatoire', short: 'Observatoire' },
    // lowest lift: bottom of the Pont de l'Abrau chairlift (1,770 m)
    low: { z: 1770, name: 'Pont de l’Abrau' },
    levels: [
      { z: 1770, fr: 'Pont de l’Abrau', en: 'Pont de l’Abrau' },
      { z: 1842, fr: 'La Foux', en: 'La Foux' },
      { z: 2140, fr: 'Observatoire (départ)', en: 'Observatoire (bottom)' },
      { z: 2351, fr: 'Marin Pascal', en: 'Marin Pascal' },
      { z: 2579, fr: 'L’Observatoire', en: 'L’Observatoire' },
    ],
    map: { center: [6.565, 44.300], zoom: 13 },
    resortPage: { fr: 'https://www.valdallos.com/', en: 'https://www.valdallos.com/' },
    camsPage: 'https://www.valdallos.com/webcams.html',
    // Lumiplan bulletin "val-d-allos" (points La Foux d'Allos 1,800 m and 2,600 m; 30 and 70 cm on 8 Dec 2026)
    report: { source: 'lumiplan', station: 'val-d-allos' },
    dataDir: 'val-d-allos/',
  }, NIVO_FOUX, AUTO_FOUX, VERDON),
};

export const COMMON = {
  nivo: NIVO_PRA_LOUP, auto: AUTO_PRA_LOUP,
  stations: [NIVO_PRA_LOUP, NIVO_FOUX, AUTO_BARCELONNETTE],
  // Météo-France stations measuring snow depth in and around the area, used to calibrate the snow-on-the-ground map;
  // slope (°) and aspect (direction faced, ° from N) from IGN RGE ALTI over ±50 m
  snowStations: [
    { id: '04019404', name: 'Pra Loup', elev: 2100, lat: 44.36, lon: 6.584667, manual: true, slope: 20, aspect: 291 },
    { id: '04006400', name: 'La Foux d’Allos', elev: 1900, lat: 44.289833, lon: 6.561667, manual: true, slope: 18, aspect: 336 },
    { id: '04019001', name: 'Barcelonnette', elev: 1155, lat: 44.391167, lon: 6.670167, slope: 4, aspect: 143 },
    { id: '04096401', name: 'Restefond (Nivose)', elev: 2550, lat: 44.34, lon: 6.8, slope: 16, aspect: 278 },
    { id: '05044400', name: 'Parpaillon (Nivose)', elev: 2545, lat: 44.495333, lon: 6.636333, slope: 8, aspect: 26 },
    { id: '05098402', name: 'Les Orres', elev: 1895, lat: 44.481667, lon: 6.562833, manual: true, slope: 12, aspect: 295 },
    { id: '06120400', name: 'Auron', elev: 1910, lat: 44.215333, lon: 6.9135, manual: true, slope: 9, aspect: 18 },
  ],
  bounds: [[6.42, 44.20], [6.74, 44.45]],
  // map labels (IGN geocoder positions, RGE ALTI elevations)
  places: [
    { name: 'Pra Loup', lat: 44.3696, lon: 6.6032, z: 1634, kind: 'village' },
    { name: 'Les Molanès', lat: 44.3598, lon: 6.6124, z: 1523, kind: 'hamlet' },
    { name: 'La Foux d’Allos', lat: 44.2903, lon: 6.5702, z: 1774, kind: 'village' },
    { name: 'Uvernet', lat: 44.3609, lon: 6.6256, z: 1182, kind: 'hamlet' },
    { name: 'Grande Séolane', lat: 44.3375, lon: 6.5462, z: 2892, kind: 'peak' },
    { name: 'Tête de Vescal', lat: 44.3146, lon: 6.5702, z: 2505, kind: 'peak' },
    { name: 'Tête de la Sestrière', lat: 44.3234, lon: 6.5454, z: 2569, kind: 'peak' },
    { name: 'Tête de l’Estrop', lat: 44.2861, lon: 6.5042, z: 2917, kind: 'peak' },
  ],
};

// Tabular API resources of Météo-France hourly data for département 04 (data.gouv.fr)
export const MF = {
  latest: '7d9c4e73-68b8-4e93-97a6-0f94feb21e50', // HOR_departement_04_periode_2025-2026
  previous: '47b1abb6-bd3a-4f1b-993d-79ea8b499044', // HOR_departement_04_periode_2020-2024
};

// Webcams. Skaping panoramas (Pra Loup): a still every `step` minutes (Paris time, at minute `offset`) in the public
// archive (path); `page` (Skaping viewer) opens as the live view. The Molanès camera drifts by a minute or two
// (16:01 … 17:41, 17:52, 18:02 on 8 Dec 2026): offset 2 (the app also tries minutes 0 and 1). Left out: the Péguiéou
// camera (archive "pra-loup", irregular ~30 min captures). Trinum stills (Val d'Allos) are overwritten in place; `link`
// opens their Webcam-hd viewer. All answered 200 with a capture of 8 Dec 2026. Left out: valdallos_village (Allos).
const SK = 'https://www.skaping.com/';
const TRINUM = 'https://www.trinum.com/ibox/ftpcam/';
const VIEWER = 'https://app.webcam-hd.com/valdallos/';
const PRA_LOUP_CAMS = [
  { id: 'station', page: `${SK}pra-loup/station`, path: 'pra-loup/station', step: 10, offset: 0, fr: 'Station', en: 'Resort', subFr: 'Pra Loup 1600', subEn: 'Pra Loup 1600' },
  { id: 'clos-du-serre', page: `${SK}pra-loup/molanes`, path: 'pra-loup/molanes', step: 10, offset: 2, fr: 'Clos du Serre', en: 'Clos du Serre', subFr: 'Pra Loup · sur les pistes', subEn: 'Pra Loup · on the slopes' },
];
const FOUX_CAMS = [
  { id: 'front-de-neige', still: `${TRINUM}valdallos_front-de-neige.jpg`, link: `${VIEWER}front-de-neige`, fr: 'Front de neige', en: 'Snow front', subFr: 'Départ Marin Pascal · 1 840 m', subEn: 'Marin Pascal lift station · 1,840 m' },
  { id: 'centre-station', still: `${TRINUM}valdallos_centre-station.jpg`, link: `${VIEWER}centre-station`, fr: 'Centre station', en: 'Resort centre', subFr: 'La Foux d’Allos', subEn: 'La Foux d’Allos' },
  { id: 'observatoire', still: `${TRINUM}valdallos_observatoire.jpg`, link: `${VIEWER}observatoire`, fr: 'L’Observatoire', en: 'L’Observatoire', subFr: 'Départ du télésiège · 2 140 m', subEn: 'Chairlift bottom · 2,140 m' },
  { id: 'marin-pascal', still: `${TRINUM}valdallos_sommet-marin-pascal.jpg`, link: `${VIEWER}sommet-marin-pascal`, fr: 'Sommet Marin Pascal', en: 'Marin Pascal top', subFr: 'La Foux · 2 360 m', subEn: 'La Foux · 2,360 m' },
  { id: 'seignus', still: `${TRINUM}valdallos_seignus-haut.jpg`, link: `${VIEWER}seignus-haut`, fr: 'Le Seignus', en: 'Le Seignus', subFr: 'Sommet Clos Bertrand · 1 915 m', subEn: 'Clos Bertrand top · 1,915 m' },
];
export const cams = id => (id === 'val-d-allos' ? FOUX_CAMS : PRA_LOUP_CAMS);
