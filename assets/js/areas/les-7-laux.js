// Les 7 Laux (Belledonne, Isère): three fronts de neige with their own weather page (/prapoutel/, /pipay/,
// /le-pleynet/), one shared runs section (/les-7-laux/pistes/). Shared data in les-7-laux/data/; per-village files in
// les-7-laux/data/<dataDir>. The three share the domain's Météo-France stations (Prapoutel's manual snow station,
// Pipay's automatic station). Positions and elevations: IGN (geocoder, BD TOPO lifts, RGE ALTI); lift elevations:
// Lumiplan map "les7laux" (lift data); stations: Météo-France hourly data of département 38 (8 Dec 2026).
export const DOMAIN = { id: 'les-7-laux', name: 'Les 7 Laux', region: { fr: 'Belledonne, Isère', en: 'Belledonne, Isère' },
  at: { fr: 'aux 7 Laux', en: 'at Les 7 Laux' }, of: { fr: 'des 7 Laux', en: 'of Les 7 Laux' }, mapLabel: 'Relief des 7 Laux',
  credits: { fr: 'Webcams <a href="https://www.les7laux.com/hiver/ski-alpin-nordique-autres-glisses/ski/webcams/" target="_blank" rel="noopener">Les 7 Laux</a> (Skaping)',
    en: 'Webcams <a href="https://www.les7laux.com/hiver/ski-alpin-nordique-autres-glisses/ski/webcams/" target="_blank" rel="noopener">Les 7 Laux</a> (Skaping)' },
  // ---- the box of the domain (lon/lat): map, IGN vectors, OpenStreetMap runs, Sentinel-2 snow ----
  // Le Pleynet (north-east) to the Pas de la Coche (south), Prapoutel (west) to the Lac du Cos (east)
  bbox: { s: 45.215, w: 5.96, n: 45.30, e: 6.11 },
  snowAoi: [5.960, 45.215, 6.110, 45.300],
  // No resort report: the Lumiplan bulletin of Les 7 Laux ("sept-laux") is only online in Lumiplan's old format
  // (bulletin.lumiplan.pro/displayAll.php?station=sept-laux, 2 points: "Bas du Domaine" 1,350 m, "Haut du Domaine"
  // 2,400 m); bulletinv3 answers "Bulletin indisponible" for that slug (8 Dec 2026), so scripts/resort-lumiplan.mjs
  // cannot read it.
  // ---- runs pipeline (scripts/pistes/) ----
  runs: {
    // No other ski area inside the box (Le Collet d'Allevard is 13 km north, Chamrousse 15 km south-west).
    KEEP: {},
    OTHER_AREAS: /collet d.allevard|chamrousse/i,
    EXCLUDE_NAMES: /^$/,
    // Resorts: a run belongs to the resort whose reference point is nearest to the run's bottom half.
    // `village` = the front de neige used for "top to village" routes (IGN BD TOPO lift bottoms).
    RESORTS: [
      { id: 'prapoutel', name: 'Prapoutel', ref: [6.008, 45.250], village: [5.9955, 45.2562] },
      { id: 'pipay', name: 'Pipay', ref: [6.025, 45.258], village: [6.0159, 45.2643] },
      { id: 'le-pleynet', name: 'Le Pleynet', ref: [6.045, 45.267], village: [6.0546, 45.2707] },
    ],
    // official run list: the Lumiplan interactive map "les7laux" embedded on les7laux.com (51 alpine runs green to
    // black incl. boardercross, none with a GPS line, 22 lifts, 8 Dec 2026)
    OFFICIAL: { map: 'les7laux', min: 36, source: 'https://www.les7laux.com/hiver/ski-alpin-nordique-autres-glisses/ski/plan-des-pistes/ (Lumiplan)' },
    MELT_POINT: [6.03, 45.255],
  },
  // ---- runs app (assets/pistes/): opening view, official map, texts. `unit`: 'sector' or 'resort' (villages) ----
  runsApp: {
    unit: 'resort', center: [6.028, 45.258], zoom: 12.8,
    official: { url: 'https://www.les7laux.com/hiver/ski-alpin-nordique-autres-glisses/ski/plan-des-pistes/', host: 'les7laux.com', of: { fr: 'des 7 Laux', en: 'Les 7 Laux' } },
    short: {},
    kicker: { fr: 'Les 7 Laux en chiffres', en: 'Les 7 Laux in numbers' },
    lead: { fr: 'Longueur, dénivelé, pente, soleil, neige : chaque piste des 7 Laux, de Prapoutel au Pleynet, calculée à partir du relief LiDAR de l’IGN et de la carte OpenStreetMap. Touchez une piste sur la carte pour ouvrir sa fiche.',
      en: 'Length, drop, slope, sun, snow: every run of Les 7 Laux, from Prapoutel to Le Pleynet, computed from the IGN LiDAR terrain and the OpenStreetMap map. Tap a run on the map to open its card.' },
    unitsNote: { fr: 'Prapoutel, Pipay et Le Pleynet, reliés skis aux pieds', en: 'Prapoutel, Pipay and Le Pleynet, linked on skis' },
    weather: { fr: 'Neige & météo aux 7 Laux', en: 'Snow & weather at Les 7 Laux' },
    calib: { fr: 'calée sur Les Sybelles (même méthode)', en: 'calibrated on Les Sybelles (same method)' },
  },
};

// Météo-France avalanche bulletin (BERA): massif Belledonne (page answers 200, 8 Dec 2026)
const BELLEDONNE = { fr: 'massif de Belledonne', en: 'Belledonne massif', pick: 'Belledonne', url: 'https://meteofrance.com/meteo-montagne/belledonne' };

// Météo-France stations (département 38). nivo: Prapoutel (38002408, 1,595 m, on the ski area between Prapoutel and
// Pipay), manual snow observations in the ski season (no record yet this season on 8 Dec 2026, last one 4 Apr 2026).
// auto: Pipay (38504002, 1,578 m, on the ski area), hourly temperature and precipitation all year; it measures no
// snow depth. Aigleton (Nivose, 2,240 m, 2.5 km south of the top of the Gypaète) has snow depth but no precipitation:
// kept as a snow station. Le Pleynet has no station of its own (Pipay is 3.1 km west).
const st = (id, name, elev, lat, lon, kind, at, of, short) => ({ id, name, short: short || name, elev, lat, lon, kind, at, of });
const NIVO = st('38002408', 'Prapoutel', 1595, 45.253833, 6.016333, 'nivo', { fr: 'à Prapoutel', en: 'at Prapoutel' }, { fr: 'de Prapoutel', en: 'of Prapoutel' });
const AUTO = st('38504002', 'Pipay', 1578, 45.265333, 6.016, 'auto', { fr: 'à Pipay', en: 'at Pipay' }, { fr: 'de Pipay', en: 'of Pipay' });

const village = o => ({ ...o, nivo: NIVO, auto: AUTO, stations: [NIVO, AUTO], ava: BELLEDONNE, avaMassif: 'Belledonne' });
// top of the domain, shared: Col du Pouta, top of the Gypaète chairlift, 2,374 m (Lumiplan lift data; IGN BD TOPO
// 2,380 m, RGE ALTI 2,371 m; the resort's bulletin says "2,400 m")
const TOP = { z: 2374, at: [45.2446, 6.0323], name: 'Col du Pouta', short: 'Col du Pouta' };
export const RESORTS = {
  prapoutel: village({
    id: 'prapoutel', name: 'Prapoutel', app: 'Prapoutel Météo',
    at: { fr: 'à Prapoutel', en: 'at Prapoutel' }, of: { fr: 'de Prapoutel', en: 'of Prapoutel' },
    region: { fr: 'Les 7 Laux, Belledonne', en: 'Les 7 Laux, Belledonne' },
    // front de neige: bottom of the Bouquetins and Chamois chairlifts (IGN BD TOPO; RGE ALTI 1,333 m; Lumiplan 1,331 m)
    lat: 45.2562, lon: 5.9955, elev: 1335,
    base: { z: 1335, name: 'Prapoutel' },
    top: TOP,
    levels: [
      { z: 1335, fr: 'Prapoutel', en: 'Prapoutel' },
      { z: 1985, fr: 'Les Chamois', en: 'Les Chamois' }, // top of the Chamois chairlift (IGN BD TOPO)
      { z: 2374, fr: 'Col du Pouta', en: 'Col du Pouta' },
    ],
    map: { center: [6.0100, 45.2530], zoom: 13.2 },
    resortPage: { fr: 'https://www.les7laux.com/hiver/', en: 'https://www.les7laux.com/hiver/' },
    camsPage: 'https://www.les7laux.com/hiver/ski-alpin-nordique-autres-glisses/ski/webcams/',
    dataDir: '',
  }),
  pipay: village({
    id: 'pipay', name: 'Pipay', app: 'Pipay Météo',
    at: { fr: 'à Pipay', en: 'at Pipay' }, of: { fr: 'de Pipay', en: 'of Pipay' },
    region: { fr: 'Les 7 Laux, Belledonne', en: 'Les 7 Laux, Belledonne' },
    // front de neige: bottom of the Grand Cerf chair-gondola (IGN BD TOPO; RGE ALTI 1,564 m; Lumiplan says 1,520 m)
    lat: 45.2643, lon: 6.0159, elev: 1565,
    base: { z: 1565, name: 'Pipay' },
    top: TOP,
    levels: [
      { z: 1565, fr: 'Pipay', en: 'Pipay' },
      { z: 2052, fr: 'Col de Pipay', en: 'Col de Pipay' }, // IGN geocoder + RGE ALTI
      { z: 2374, fr: 'Col du Pouta', en: 'Col du Pouta' },
    ],
    map: { center: [6.0250, 45.2600], zoom: 13.3 },
    resortPage: { fr: 'https://www.les7laux.com/hiver/', en: 'https://www.les7laux.com/hiver/' },
    camsPage: 'https://www.les7laux.com/hiver/ski-alpin-nordique-autres-glisses/ski/webcams/',
    dataDir: 'pipay/',
  }),
  'le-pleynet': village({
    id: 'le-pleynet', name: 'Le Pleynet', app: 'Le Pleynet Météo',
    at: { fr: 'au Pleynet', en: 'at Le Pleynet' }, of: { fr: 'du Pleynet', en: 'of Le Pleynet' },
    region: { fr: 'Les 7 Laux, Belledonne', en: 'Les 7 Laux, Belledonne' },
    // front de neige: bottom of the Aigle and Pincerie chairlifts (IGN BD TOPO; RGE ALTI 1,455 m; Lumiplan 1,453 m)
    lat: 45.2707, lon: 6.0546, elev: 1455,
    base: { z: 1455, name: 'Le Pleynet' },
    top: TOP,
    levels: [
      { z: 1455, fr: 'Le Pleynet', en: 'Le Pleynet' },
      { z: 1935, fr: 'L’Aigle', en: 'L’Aigle' }, // top of the Aigle chairlift (IGN BD TOPO)
      { z: 2242, fr: 'L’Oursière', en: 'L’Oursière' }, // top of the Oursière chairlift (IGN BD TOPO)
      { z: 2374, fr: 'Col du Pouta', en: 'Col du Pouta' },
    ],
    map: { center: [6.0420, 45.2640], zoom: 13.2 },
    resortPage: { fr: 'https://www.les7laux.com/hiver/', en: 'https://www.les7laux.com/hiver/' },
    camsPage: 'https://www.les7laux.com/hiver/ski-alpin-nordique-autres-glisses/ski/webcams/',
    dataDir: 'le-pleynet/',
  }),
};

export const COMMON = {
  nivo: NIVO, auto: AUTO,
  stations: [NIVO, AUTO],
  // Météo-France stations measuring snow depth in and around the domain, used to calibrate the snow-on-the-ground map;
  // slope (°) and aspect (direction faced, ° from N) from IGN RGE ALTI over ±50 m
  snowStations: [
    { id: '38002408', name: 'Prapoutel', elev: 1595, lat: 45.253833, lon: 6.016333, manual: true, slope: 13, aspect: 289 },
    { id: '38005402', name: 'Aigleton (nivose)', elev: 2240, lat: 45.231, lon: 6.038167, slope: 20, aspect: 89 },
    { id: '38527400', name: 'Vaujany', elev: 1720, lat: 45.158833, lon: 6.097667, manual: true, slope: 10, aspect: 309 },
    { id: '38289401', name: 'Olmet', elev: 1350, lat: 45.128167, lon: 6.071667, manual: true, slope: 12, aspect: 279 },
    { id: '38567002', name: 'Chamrousse', elev: 1730, lat: 45.128, lon: 5.878333, slope: 11, aspect: 187 },
    { id: '38567407', name: 'Chamrousse (Niverolles)', elev: 2022, lat: 45.120667, lon: 5.895667, manual: true, slope: 17, aspect: 281 },
    { id: '38472403', name: 'Col de Porte (nivose)', elev: 1325, lat: 45.295, lon: 5.765333, slope: 7, aspect: 352 },
    // listed position is coarse: RGE ALTI 1,685 m and a 34° slope there (listed 1,756 m)
    { id: '38395403', name: 'Saint-Hilaire (nivose)', elev: 1756, lat: 45.313833, lon: 5.8635, slope: 34, aspect: 138 },
  ],
  bounds: [[5.85, 45.15], [6.22, 45.36]],
  // map labels (IGN geocoder positions, RGE ALTI elevations)
  places: [
    { name: 'Prapoutel', lat: 45.2546, lon: 5.9939, z: 1355, kind: 'village' },
    { name: 'Pipay', lat: 45.2650, lon: 6.0150, z: 1560, kind: 'village' },
    { name: 'Le Pleynet', lat: 45.2722, lon: 6.0558, z: 1441, kind: 'village' },
    { name: 'Les Adrets', lat: 45.2710, lon: 5.9657, z: 738, kind: 'hamlet' },
    { name: 'Col de Pipay', lat: 45.2588, lon: 6.0328, z: 2052, kind: 'peak' },
    { name: 'Roche Noire', lat: 45.2631, lon: 6.0351, z: 2117, kind: 'peak' },
    { name: 'Col du Pouta', lat: 45.2446, lon: 6.0323, z: 2371, kind: 'peak' }, // top of the Gypaète (IGN BD TOPO)
    { name: 'Cime de la Jasse', lat: 45.2416, lon: 6.0331, z: 2469, kind: 'peak' },
    { name: 'Pic de la Belle Étoile', lat: 45.2369, lon: 6.0540, z: 2705, kind: 'peak' },
    { name: "Col de l'Aigleton", lat: 45.2308, lon: 6.0369, z: 2265, kind: 'peak' },
  ],
};

// Tabular API resources of Météo-France hourly data for département 38 (data.gouv.fr)
export const MF = {
  latest: '98414f57-6983-40a8-9d6d-2eecdd2b7807', // HOR_departement_38_periode_2025-2026
  previous: 'eb4773a8-04d6-4cd4-a09e-8c19d1bfd0d4', // HOR_departement_38_periode_2020-2024
};

// Webcams: Skaping panoramas listed on les7laux.com. A still every `step` minutes (Paris time, at minute `offset`) in
// the public archive (`path`); `page` (Skaping viewer) opens as the live view. Steps probed on the archive, 8 Dec 2026.
// Left out: Le Pleynet – Les Loups (last capture 28 Mar 2026).
const SK = 'https://www.skaping.com/';
const BOUQUETINS = { id: 'bouquetins', page: `${SK}les7laux/prapoutel/sommetdesbouquetins`, path: 'sept-laux/prapoutel/bouquetin', step: 30, offset: 2, fr: 'Les Bouquetins', en: 'Les Bouquetins', subFr: 'Prapoutel · sur les pistes', subEn: 'Prapoutel · on the slopes' };
const GRAND_CERF = { id: 'grand-cerf', page: `${SK}les7laux/pipay/grand-cerf`, path: 'les-7-laux/pipay/grand-cerf', step: 10, offset: 0, fr: 'Grand Cerf', en: 'Grand Cerf', subFr: 'Pipay · sur les pistes', subEn: 'Pipay · on the slopes' };
const OURSIERE = { id: 'oursiere', page: `${SK}les7laux/pleynet/oursiere`, path: 'oursiere/panoramique', step: 30, offset: 0, fr: 'L’Oursière', en: 'L’Oursière', subFr: 'Le Pleynet · sur les pistes', subEn: 'Le Pleynet · on the slopes' };
export const cams = id => ({ pipay: [GRAND_CERF, BOUQUETINS, OURSIERE], 'le-pleynet': [OURSIERE, GRAND_CERF, BOUQUETINS] }[id] || [BOUQUETINS, GRAND_CERF, OURSIERE]);
