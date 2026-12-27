// Galibier-Thabor (Maurienne, Savoie): two villages with their own weather page (/valloire/, /valmeinier/), one shared
// runs section (/galibier-thabor/pistes/). Shared data in galibier-thabor/data/; per-village files (climate.json,
// bulletin.json, resort.json) in galibier-thabor/data/<dataDir>. Each village has its own Lumiplan bulletin.
// Positions and elevations: IGN (geocoder, BD TOPO lifts, RGE ALTI); stations: Météo-France hourly data of département
// 73 (8 Dec 2026).
export const DOMAIN = { id: 'galibier-thabor', name: 'Galibier-Thabor', region: { fr: 'Maurienne, Savoie', en: 'Maurienne, Savoie' },
  at: { fr: 'à Galibier-Thabor', en: 'in Galibier-Thabor' }, of: { fr: 'de Galibier-Thabor', en: 'of Galibier-Thabor' }, mapLabel: 'Relief de Galibier-Thabor',
  credits: { fr: 'Webcams <a href="https://www.valloire.net/webcams-valloire/" target="_blank" rel="noopener">Valloire</a> (Skaping) · bulletins des stations Lumiplan',
    en: 'Webcams <a href="https://www.valloire.net/webcams-valloire/" target="_blank" rel="noopener">Valloire</a> (Skaping) · resort reports Lumiplan' },
  // ---- the box of the domain (lon/lat): map, IGN vectors, OpenStreetMap runs, Sentinel-2 snow ----
  // Les Verneys and the Grand Plateau (south) to Valmeinier 1500 (north), the Sétaz (west) to the Sandonière (east)
  bbox: { s: 45.12, w: 6.39, n: 45.20, e: 6.55 },
  snowAoi: [6.390, 45.120, 6.550, 45.200],
  // no domain report: each village has its own Lumiplan bulletin (RESORTS[…].report); the 'galibier-thabor' bulletin
  // only lists Valmeinier's lifts and runs, without snow depths
  // ---- runs pipeline (scripts/pistes/) ----
  runs: {
    // The box's north-west corner touches Les Karellis (lifts at 45.20-45.21 N, 6.386-6.393 E): removed by its OSM
    // ski-area outline.
    KEEP: {},
    OTHER_AREAS: /karellis|albiez|orelle|val.?fr[eé]jus/i,
    EXCLUDE_NAMES: /^$/,
    // Resorts: a run belongs to the resort whose reference point is nearest to the run's bottom half.
    // `village` = the front de neige used for "top to village" routes (IGN BD TOPO lift bottoms).
    RESORTS: [
      { id: 'setaz', name: 'Valloire – La Sétaz', ref: [6.425, 45.148], village: [6.4295, 45.1625] },
      { id: 'crey-du-quart', name: 'Valloire – Crey du Quart', ref: [6.455, 45.158], village: [6.4311, 45.1648] },
      { id: 'valmeinier-1800', name: 'Valmeinier 1800', ref: [6.505, 45.174], village: [6.4945, 45.1744] },
      { id: 'valmeinier-1500', name: 'Valmeinier 1500', ref: [6.478, 45.180], village: [6.4731, 45.1830] },
    ],
    // official run list: NO Lumiplan interactive map found (names tried 8 Dec 2026: Galibier-Thabor, galibier-thabor,
    // GalibierThabor, Valloire, valloire, Valmeinier, valmeinier, Valmeinier-1800, valloire-valmeinier, Galibier, …;
    // valmeinier.com uses its own "iris-map", valloire.net has none). Best candidate left here: the fetch keeps
    // nothing and warns until a map is found.
    OFFICIAL: null, // no Lumiplan interactive map for Galibier-Thabor (checked 8 Dec 2026): OpenStreetMap alone
    MELT_POINT: [6.47, 45.165],
  },
  // ---- runs app (assets/pistes/): opening view, official map, texts. `unit`: 'sector' or 'resort' (villages) ----
  runsApp: {
    unit: 'resort', center: [6.465, 45.162], zoom: 12.1,
    official: { url: 'https://www.valmeinier.com/brochure/plan-des-pistes/', host: 'valmeinier.com', of: { fr: 'de Galibier-Thabor', en: 'Galibier-Thabor' } },
    short: { setaz: 'La Sétaz', 'crey-du-quart': 'Crey du Quart', 'valmeinier-1800': 'Valmeinier 1800', 'valmeinier-1500': 'Valmeinier 1500' },
    kicker: { fr: 'Galibier-Thabor en chiffres', en: 'Galibier-Thabor in numbers' },
    lead: { fr: 'Longueur, dénivelé, pente, soleil, neige : chaque piste de Valloire et de Valmeinier, calculée à partir du relief LiDAR de l’IGN et de la carte OpenStreetMap. Touchez une piste sur la carte pour ouvrir sa fiche.',
      en: 'Length, drop, slope, sun, snow: every run of Valloire and Valmeinier, computed from the IGN LiDAR terrain and the OpenStreetMap map. Tap a run on the map to open its card.' },
    unitsNote: { fr: 'reliées skis aux pieds', en: 'linked on skis' },
    weather: { fr: 'Neige & météo à Galibier-Thabor', en: 'Snow & weather in Galibier-Thabor' },
    calib: { fr: 'calée sur Les Sybelles (même méthode)', en: 'calibrated on Les Sybelles (same method)' },
  },
};

// Météo-France avalanche bulletin (BERA): Météo-France's pages for Valloire and Valmeinier put them in massif
// Haute-Maurienne (OPP11), not Thabor; the danger level is relayed by each resort's Lumiplan bulletin.
const HTE_MAURIENNE = { fr: 'massif de la Haute-Maurienne', en: 'Haute-Maurienne massif', pick: 'Haute-Maurienne', url: 'https://meteofrance.com/meteo-montagne/haute-maurienne' };

// Météo-France stations (département 73). nivo: manual snow observations (06 UTC, some days only) in the ski season:
// Valloire (2,295 m, on the ski area; no data yet this season on 8 Dec 2026, last April 2026) and Valmeinier 1800.
// auto: Albiez-Montrond (1,633 m, 9 km west of Valloire), the nearest automatic hourly station with temperature,
// precipitation and snow depth (Les Rochilles nivose, 2,444 m, 9 km south, has no precipitation: snow stations only).
const st = (id, name, elev, lat, lon, kind, at, of, short) => ({ id, name, short: short || name, elev, lat, lon, kind, at, of });
const NIVO_VALLOIRE = st('73306403', 'Valloire', 2295, 45.160833, 6.4635, 'nivo', { fr: 'à Valloire', en: 'at Valloire' }, { fr: 'de Valloire', en: 'of Valloire' });
const NIVO_VALMEINIER = st('73307400', 'Valmeinier', 1788, 45.176, 6.493833, 'nivo', { fr: 'à Valmeinier', en: 'at Valmeinier' }, { fr: 'de Valmeinier', en: 'of Valmeinier' });
const AUTO = st('73013002', 'Albiez-Montrond', 1633, 45.210667, 6.336333, 'auto', { fr: 'à Albiez-Montrond', en: 'at Albiez-Montrond' }, { fr: "d'Albiez-Montrond", en: 'of Albiez-Montrond' }, 'Albiez');

const village = (o, nivo, auto) => ({ ...o, nivo, auto, stations: [nivo, auto], ava: HTE_MAURIENNE, avaMassif: 'Haute-Maurienne' });
export const RESORTS = {
  valloire: village({
    id: 'valloire', name: 'Valloire', app: 'Valloire Météo',
    at: { fr: 'à Valloire', en: 'at Valloire' }, of: { fr: 'de Valloire', en: 'of Valloire' },
    // front de neige: bottom of the Crêt de la Brive gondola (IGN BD TOPO; RGE ALTI 1,404 m); top: Crey du Quart,
    // 2,532 m (IGN summit; top of the Brive 2 chairlift 2,530 m in BD TOPO; 2,534 m in the Lumiplan bulletin)
    lat: 45.1648, lon: 6.4311, elev: 1400,
    base: { z: 1400, name: 'Valloire' },
    top: { z: 2532, at: [45.1591, 6.4710], name: 'Crey du Quart', short: 'Crey du Quart' },
    low: { z: 1400, name: 'Valloire' },
    levels: [
      { z: 1400, fr: 'Valloire', en: 'Valloire' },
      { z: 1900, fr: 'Mi-pentes', en: 'Mid-slopes' },
      { z: 2320, fr: 'La Sétaz', en: 'La Sétaz' },
      { z: 2532, fr: 'Crey du Quart', en: 'Crey du Quart' },
      { z: 2746, fr: 'La Sandonière', en: 'La Sandonière' },
    ],
    map: { center: [6.4450, 45.1550], zoom: 12.5 },
    resortPage: { fr: 'https://www.valloire.net/', en: 'https://www.valloire.net/en/' },
    camsPage: 'https://www.valloire.net/webcams-valloire/',
    report: { source: 'lumiplan', station: 'valloire' },
    dataDir: '',
  }, NIVO_VALLOIRE, AUTO),
  valmeinier: village({
    id: 'valmeinier', name: 'Valmeinier', app: 'Valmeinier Météo',
    at: { fr: 'à Valmeinier', en: 'at Valmeinier' }, of: { fr: 'de Valmeinier', en: 'of Valmeinier' },
    // Valmeinier 1800, front de neige: bottom of the Jeux chairlift (IGN BD TOPO 1,788 m; RGE ALTI 1,782 m); top: top of
    // the Sandonière chairlift, 2,746 m (IGN BD TOPO; "2,750 m" in the Lumiplan bulletin)
    lat: 45.1744, lon: 6.4945, elev: 1790,
    base: { z: 1790, name: 'Valmeinier 1800' },
    top: { z: 2746, at: [45.1700, 6.5330], name: 'La Sandonière', short: 'Sandonière' },
    low: { z: 1540, name: 'Valmeinier 1500' }, // bottom of the Grandes Drozes chairlift (IGN BD TOPO)
    levels: [
      { z: 1540, fr: 'Valmeinier 1500', en: 'Valmeinier 1500' },
      { z: 1790, fr: 'Valmeinier 1800', en: 'Valmeinier 1800' },
      { z: 2300, fr: 'Mi-pentes', en: 'Mid-slopes' },
      { z: 2532, fr: 'Crey du Quart', en: 'Crey du Quart' },
      { z: 2746, fr: 'La Sandonière', en: 'La Sandonière' },
    ],
    map: { center: [6.4950, 45.1720], zoom: 12.6 },
    resortPage: { fr: 'https://www.valmeinier.com/', en: 'https://www.valmeinier.com/en/' },
    camsPage: 'https://www.valmeinier.com/webcam/webcams-almeinier/',
    report: { source: 'lumiplan', station: 'valmeinier' },
    dataDir: 'valmeinier/',
  }, NIVO_VALMEINIER, AUTO),
};

export const COMMON = {
  nivo: NIVO_VALLOIRE, auto: AUTO,
  stations: [NIVO_VALLOIRE, AUTO],
  // Météo-France stations measuring snow depth in and around the domain, used to calibrate the snow-on-the-ground map;
  // slope (°) and aspect (direction faced, ° from N) from IGN RGE ALTI over ±50 m
  snowStations: [
    { id: '73306403', name: 'Valloire', elev: 2295, lat: 45.160833, lon: 6.4635, manual: true, slope: 17, aspect: 339 },
    { id: '73307400', name: 'Valmeinier', elev: 1788, lat: 45.176, lon: 6.493833, manual: true, slope: 17, aspect: 220 },
    { id: '73306401', name: 'Les Rochilles (nivose)', elev: 2444, lat: 45.085, lon: 6.469, slope: 10, aspect: 350 },
    { id: '05079402', name: 'Galibier (nivose)', elev: 2559, lat: 45.056833, lon: 6.377167, slope: 12, aspect: 154 },
    { id: '73013002', name: 'Albiez-Montrond', elev: 1633, lat: 45.210667, lon: 6.336333, slope: 5, aspect: 82 },
    { id: '73173400', name: 'Les Karellis', elev: 1603, lat: 45.227667, lon: 6.404, manual: true, slope: 7, aspect: 69 },
    { id: '73194401', name: 'Orelle', elev: 2356, lat: 45.247833, lon: 6.571, manual: true, slope: 5, aspect: 160 },
    { id: '05181002', name: "Villar-d'Arène", elev: 1665, lat: 45.030833, lon: 6.361667, slope: 2, aspect: 348 },
    { id: '05079400', name: 'Serre Chevalier – Le Monêtier', elev: 2185, lat: 44.949833, lon: 6.501, manual: true, slope: 10, aspect: 36 },
  ],
  bounds: [[6.28, 45.04], [6.66, 45.28]],
  // map labels (IGN geocoder positions, RGE ALTI elevations)
  places: [
    { name: 'Valloire', lat: 45.1661, lon: 6.4309, z: 1396, kind: 'village' },
    { name: 'Valmeinier 1800', lat: 45.1730, lon: 6.4958, z: 1824, kind: 'village' },
    { name: 'Valmeinier', lat: 45.1853, lon: 6.4808, z: 1536, kind: 'hamlet' },
    { name: 'Les Verneys', lat: 45.1472, lon: 6.4191, z: 1563, kind: 'hamlet' },
    { name: 'Crey du Quart', lat: 45.1591, lon: 6.4710, z: 2532, kind: 'peak' },
    { name: 'La Sétaz des Prés', lat: 45.1334, lon: 6.4430, z: 2537, kind: 'peak' },
    { name: 'La Sétaz Vieille', lat: 45.1181, lon: 6.4508, z: 2752, kind: 'peak' },
    { name: 'La Sandonière', lat: 45.1700, lon: 6.5330, z: 2746, kind: 'peak' }, // top of the Sandonière chairlift (IGN BD TOPO), not a named summit
  ],
};

// Tabular API resources of Météo-France hourly data for département 73 (data.gouv.fr)
export const MF = {
  latest: '7c18ae09-a2bb-49f5-9f0d-990bc8df78ef', // HOR_departement_73_periode_2025-2026
  previous: '10fcc3fa-d8cf-4b5d-bdda-e758939defdf', // HOR_departement_73_periode_2020-2024
};

// Webcams: Skaping panoramas listed on valloire.net/webcams-valloire/. A still every `step` minutes (Paris time, at
// minute `offset`) in the public archive (`path`); `page` (Skaping viewer) opens as the live view. Steps probed on the
// archive, 8 Dec 2026. Left out: the Roundshot and Viewsurf cameras (no fixed public still) and Valmeinier's front de
// neige camera (live video, no archive).
const SK = 'https://www.skaping.com/';
const CREY = { id: 'crey-du-quart', page: `${SK}valloire/crey-du-quart`, path: 'valloire/crey-du-quart', step: 30, offset: 0, fr: 'Crey du Quart', en: 'Crey du Quart', subFr: 'Sommet · 2 532 m', subEn: 'Top · 2,532 m' };
const POINGT = { id: 'poingt-ravier', page: `${SK}valloire/poingt_ravier`, path: 'valloire/poingt-ravier', step: 30, offset: 0, fr: 'Poingt Ravier', en: 'Poingt Ravier', subFr: 'Valloire', subEn: 'Valloire' };
const GALIBIER = { id: 'galibier', page: `${SK}valloire/galibier/`, path: 'galibier/webcam/panoramique', step: 15, offset: 0, fr: 'Col du Galibier', en: 'Col du Galibier', subFr: 'Au-dessus de Valloire · 2 641 m', subEn: 'Above Valloire · 2,641 m' };
const SANDONIERE = { id: 'sandoniere', page: `${SK}Valmeinier/sandoniere`, path: 'Valmeinier/sandoniere', step: 20, offset: 2, fr: 'La Sandonière', en: 'La Sandonière', subFr: 'Valmeinier · 2 746 m', subEn: 'Valmeinier · 2,746 m' };
const VALLOIRE_CAMS = [POINGT, CREY, GALIBIER, SANDONIERE];
const VALMEINIER_CAMS = [SANDONIERE, CREY, GALIBIER];
export const cams = id => ({ valmeinier: VALMEINIER_CAMS }[id] || VALLOIRE_CAMS);
