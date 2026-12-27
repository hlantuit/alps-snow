// Villard-de-Lans – Corrençon-en-Vercors (Vercors, Isère): two villages with their own weather page
// (/villard-de-lans/, /correncon-en-vercors/), one shared runs section (/villard-de-lans-correncon/pistes/). Shared
// data in villard-de-lans-correncon/data/; per-village files in villard-de-lans-correncon/data/<dataDir>.
// One ski area (Espace Villard/Corrençon), one Lumiplan bulletin for both. Positions and elevations: IGN (geocoder,
// BD TOPO lifts, RGE ALTI); stations: Météo-France hourly data of département 38 (8 Dec 2026).
export const DOMAIN = { id: 'villard-de-lans-correncon', name: 'Villard-de-Lans – Corrençon', region: { fr: 'Vercors, Isère', en: 'Vercors, Isère' },
  at: { fr: 'à Villard-de-Lans – Corrençon', en: 'at Villard-de-Lans – Corrençon' }, of: { fr: 'de Villard-de-Lans – Corrençon', en: 'of Villard-de-Lans – Corrençon' },
  mapLabel: 'Relief de Villard-de-Lans – Corrençon',
  credits: { fr: 'Webcams <a href="https://www.villarddelans-correnconenvercors.com/live/webcams-2/" target="_blank" rel="noopener">Villard-de-Lans – Corrençon</a> (Trinum / Webcam-hd) · bulletin de la station Lumiplan',
    en: 'Webcams <a href="https://www.villarddelans-correnconenvercors.com/live/webcams-2/" target="_blank" rel="noopener">Villard-de-Lans – Corrençon</a> (Trinum / Webcam-hd) · resort report Lumiplan' },
  // ---- the box of the domain (lon/lat): map, IGN vectors, OpenStreetMap runs, Sentinel-2 snow ----
  // Villard-de-Lans (north) to the Tête des Chaudières (south), Corrençon (west) to the Grande Moucherolle (east)
  bbox: { s: 44.985, w: 5.49, n: 45.085, e: 5.62 },
  snowAoi: [5.490, 44.985, 5.620, 45.085],
  // resort snow report (data/resort.json): the Lumiplan bulletin "villard-de-lans" ("Villard De Lans Corrençon":
  // "Front de neige Villard Corrençon" 1,143 m, "Altitude" 2,029 m). On 8 Dec 2026 both points still show last
  // season's figures (last snowfall 27 Mar 2024), which the parser drops: no file until the resort updates it.
  report: { source: 'lumiplan', station: 'villard-de-lans' },
  // ---- runs pipeline (scripts/pistes/) ----
  runs: {
    // Lans-en-Vercors (Montagnes de Lans, 4 km north-east of the box) and Méaudre / Autrans lie outside the box.
    KEEP: {},
    OTHER_AREAS: /lans.en.vercors|montagnes? de lans|m[ée]audre|autrans/i,
    EXCLUDE_NAMES: /^$/,
    // Resorts: a run belongs to the resort whose reference point is nearest to the run's bottom half.
    // `village` = the front de neige used for "top to village" routes (IGN BD TOPO lift bottoms).
    RESORTS: [
      { id: 'villard-de-lans', name: 'Villard-de-Lans', ref: [5.567, 45.030], village: [5.5599, 45.0445] },
      { id: 'correncon', name: 'Corrençon-en-Vercors', ref: [5.546, 45.010], village: [5.5305, 45.0183] },
    ],
    // No Lumiplan interactive map found (names tried: villard-de-lans, villard-correncon, villarddelans, correncon…;
    // the resort's site shows a static run map): OpenStreetMap alone.
    OFFICIAL: null,
    MELT_POINT: [5.560, 45.025],
  },
  // ---- runs app (assets/pistes/): opening view, official map, texts. `unit`: 'sector' or 'resort' (villages) ----
  runsApp: {
    unit: 'resort', center: [5.555, 45.025], zoom: 12.6,
    official: { open: 'https://www.villarddelans-correnconenvercors.com/live/info-pistes/', url: 'https://www.villarddelans-correnconenvercors.com/activites/ski-et-activites-de-neige/ski-alpin/', host: 'villarddelans-correnconenvercors.com', of: { fr: 'de Villard-de-Lans – Corrençon', en: 'Villard-de-Lans – Corrençon' } },
    short: { correncon: 'Corrençon' },
    kicker: { fr: 'Villard-de-Lans – Corrençon en chiffres', en: 'Villard-de-Lans – Corrençon in numbers' },
    lead: { fr: 'Longueur, dénivelé, pente, soleil, neige : chaque piste de Villard-de-Lans et Corrençon, de la Côte 2000 au Clos de la Balme, calculée à partir du relief LiDAR de l’IGN et de la carte OpenStreetMap. Touchez une piste sur la carte pour ouvrir sa fiche.',
      en: 'Length, drop, slope, sun, snow: every run of Villard-de-Lans and Corrençon, from Côte 2000 to the Clos de la Balme, computed from the IGN LiDAR terrain and the OpenStreetMap map. Tap a run on the map to open its card.' },
    unitsNote: { fr: 'reliées skis aux pieds', en: 'linked on skis' },
    weather: { fr: 'Neige & météo à Villard-de-Lans – Corrençon', en: 'Snow & weather at Villard-de-Lans – Corrençon' },
    calib: { fr: 'calée sur Les Sybelles (même méthode)', en: 'calibrated on Les Sybelles (same method)' },
  },
};

// Météo-France avalanche bulletin (BERA): massif Vercors (page answers 200, 8 Dec 2026)
const VERCORS = { fr: 'massif du Vercors', en: 'Vercors massif', pick: 'Vercors', url: 'https://meteofrance.com/meteo-montagne/vercors' };

// Météo-France stations (département 38). nivo: "Villard cote 2000" (38548400, listed 1,710 m, on the ski area below
// the Grande Moucherolle), manual snow observations in the ski season (no record yet this season on 8 Dec 2026; last
// winter up to 115 cm). Its listed position is coarse: RGE ALTI gives 1,763 m and a 26° slope there. auto:
// Villard-de-Lans (38548001, 1,027 m, in the village), hourly temperature, precipitation and snow depth all year. Both
// serve Corrençon too (5 km south-west; it has no station of its own). Le Gua (Nivose, 1,646 m, east of the ski area)
// is kept as a snow station.
const st = (id, name, elev, lat, lon, kind, at, of, short) => ({ id, name, short: short || name, elev, lat, lon, kind, at, of });
const NIVO = st('38548400', 'Côte 2000', 1710, 45.024333, 5.567667, 'nivo', { fr: 'à la Côte 2000', en: 'at Côte 2000' }, { fr: 'de la Côte 2000', en: 'of Côte 2000' });
const AUTO = st('38548001', 'Villard-de-Lans', 1027, 45.0785, 5.561, 'auto', { fr: 'à Villard-de-Lans', en: 'at Villard-de-Lans' }, { fr: 'de Villard-de-Lans', en: 'of Villard-de-Lans' }, 'Villard');

const village = o => ({ ...o, nivo: NIVO, auto: AUTO, stations: [NIVO, AUTO], ava: VERCORS, avaMassif: 'Vercors' });
// top of the domain, shared: top of the Belvédère chairlift, 2,055 m (RGE ALTI at the IGN BD TOPO lift top; BD TOPO
// 2,065 m; the resort says "2,050 m")
const TOP = { z: 2055, at: [45.0014, 5.5531], name: 'Le Belvédère', short: 'Belvédère' };
export const RESORTS = {
  'villard-de-lans': village({
    id: 'villard-de-lans', name: 'Villard-de-Lans', app: 'Villard Météo',
    at: { fr: 'à Villard-de-Lans', en: 'at Villard-de-Lans' }, of: { fr: 'de Villard-de-Lans', en: 'of Villard-de-Lans' },
    region: { fr: 'Vercors, Isère', en: 'Vercors, Isère' },
    // front de neige: Le Balcon de Villard, bottom of the Côte 2000 and Pré des Prés gondolas (IGN BD TOPO; RGE ALTI
    // 1,154 m); the village itself is at 1,020 m (IGN)
    lat: 45.0445, lon: 5.5599, elev: 1155,
    base: { z: 1155, name: 'Le Balcon de Villard' },
    top: TOP,
    low: { z: 1020, name: 'Villard-de-Lans' },
    levels: [
      { z: 1020, fr: 'Villard-de-Lans', en: 'Villard-de-Lans' },
      { z: 1155, fr: 'Le Balcon de Villard', en: 'Le Balcon de Villard' },
      { z: 1716, fr: 'Côte 2000', en: 'Côte 2000' }, // top of the Côte 2000 gondola (RGE ALTI)
      { z: 2055, fr: 'Le Belvédère', en: 'Le Belvédère' },
    ],
    map: { center: [5.5620, 45.0330], zoom: 13.0 },
    resortPage: { fr: 'https://www.villarddelans-correnconenvercors.com/', en: 'https://uk.villarddelans-correnconenvercors.com/' },
    camsPage: 'https://www.villarddelans-correnconenvercors.com/live/webcams-2/',
    dataDir: '',
  }),
  'correncon-en-vercors': village({
    id: 'correncon-en-vercors', name: 'Corrençon-en-Vercors', app: 'Corrençon Météo',
    at: { fr: 'à Corrençon-en-Vercors', en: 'at Corrençon-en-Vercors' }, of: { fr: 'de Corrençon-en-Vercors', en: 'of Corrençon-en-Vercors' },
    region: { fr: 'Vercors, Isère', en: 'Vercors, Isère' },
    // front de neige: Le Clos de la Balme, bottom of its chairlift (IGN BD TOPO; RGE ALTI 1,233 m); the beginners'
    // area of Les Rambins is at 1,120 m (bottom of the Village T-bar, RGE ALTI)
    lat: 45.0183, lon: 5.5305, elev: 1235,
    base: { z: 1235, name: 'Le Clos de la Balme' },
    top: TOP,
    low: { z: 1120, name: 'Les Rambins' },
    levels: [
      { z: 1120, fr: 'Les Rambins', en: 'Les Rambins' },
      { z: 1235, fr: 'Le Clos de la Balme', en: 'Le Clos de la Balme' },
      { z: 1600, fr: 'Haut du Clos de la Balme', en: 'Top of the Clos de la Balme' }, // top of its chairlift (IGN BD TOPO)
      { z: 2055, fr: 'Le Belvédère', en: 'Le Belvédère' },
    ],
    map: { center: [5.5420, 45.0150], zoom: 13.2 },
    resortPage: { fr: 'https://www.villarddelans-correnconenvercors.com/la-destination/decouvrez-deux-villages-stations-villard-et-correncon/correncon-en-vercors/', en: 'https://uk.villarddelans-correnconenvercors.com/' },
    camsPage: 'https://www.villarddelans-correnconenvercors.com/live/webcams-2/',
    dataDir: 'correncon-en-vercors/',
  }),
};

export const COMMON = {
  nivo: NIVO, auto: AUTO,
  stations: [NIVO, AUTO],
  // Météo-France stations measuring snow depth in and around the domain, used to calibrate the snow-on-the-ground map;
  // slope (°) and aspect (direction faced, ° from N) from IGN RGE ALTI over ±50 m
  snowStations: [
    // listed position coarse: RGE ALTI 1,763 m there
    { id: '38548400', name: 'Villard (Côte 2000)', elev: 1710, lat: 45.024333, lon: 5.567667, manual: true, slope: 26, aspect: 282 },
    { id: '38548001', name: 'Villard-de-Lans', elev: 1027, lat: 45.0785, lon: 5.561, slope: 8, aspect: 220 },
    // listed position coarse: a 41° slope at the listed point (RGE ALTI 1,645 m, as listed)
    { id: '38187400', name: 'Le Gua (nivose)', elev: 1646, lat: 45.015, lon: 5.588667, slope: 41, aspect: 93 },
    { id: '38186400', name: 'Gresse-en-Vercors', elev: 1254, lat: 44.893167, lon: 5.547167, manual: true, slope: 7, aspect: 116 },
    { id: '38472403', name: 'Col de Porte (nivose)', elev: 1325, lat: 45.295, lon: 5.765333, slope: 7, aspect: 352 },
    { id: '38567002', name: 'Chamrousse', elev: 1730, lat: 45.128, lon: 5.878333, slope: 11, aspect: 187 },
    { id: '38567407', name: 'Chamrousse (Niverolles)', elev: 2022, lat: 45.120667, lon: 5.895667, manual: true, slope: 17, aspect: 281 },
  ],
  bounds: [[5.38, 44.92], [5.72, 45.15]],
  // map labels (IGN geocoder positions, RGE ALTI elevations)
  places: [
    { name: 'Villard-de-Lans', lat: 45.0670, lon: 5.5546, z: 1020, kind: 'village' },
    { name: 'Corrençon-en-Vercors', lat: 45.0325, lon: 5.5264, z: 1097, kind: 'village' },
    { name: 'Le Balcon de Villard', lat: 45.0465, lon: 5.5578, z: 1155, kind: 'hamlet' },
    { name: 'Les Glovettes', lat: 45.0512, lon: 5.5637, z: 1214, kind: 'hamlet' },
    { name: 'Les Rambins', lat: 45.0300, lon: 5.5251, z: 1105, kind: 'hamlet' },
    { name: 'Clot de la Balme', lat: 45.0193, lon: 5.5306, z: 1232, kind: 'hamlet' },
    { name: 'Grande Moucherolle', lat: 45.0049, lon: 5.5640, z: 2277, kind: 'peak' },
    { name: 'Tête des Chaudières', lat: 44.9931, lon: 5.5387, z: 2024, kind: 'peak' },
    { name: 'Roc Cornafion', lat: 45.0626, lon: 5.6009, z: 2012, kind: 'peak' },
  ],
};

// Tabular API resources of Météo-France hourly data for département 38 (data.gouv.fr)
export const MF = {
  latest: '98414f57-6983-40a8-9d6d-2eecdd2b7807', // HOR_departement_38_periode_2025-2026
  previous: 'eb4773a8-04d6-4cd4-a09e-8c19d1bfd0d4', // HOR_departement_38_periode_2020-2024
};

// Webcams listed on villarddelans-correnconenvercors.com: Webcam-hd cameras whose Trinum still is overwritten in place
// (all updated on 8 Dec 2026); `link` opens the Webcam-hd viewer. None on the alpine slopes above the fronts de neige.
// Left out: Corrençon – Les Rambins and Jardin des neiges (stills last updated 8 Apr 2026).
const TRINUM = 'https://www.trinum.com/ibox/ftpcam/';
const VIEWER = 'https://app.webcam-hd.com/';
const VILLAGE = { id: 'village', still: `${TRINUM}villard-de-lans_village.jpg`, link: `${VIEWER}villard-de-lans/village`, fr: 'Villard-de-Lans', en: 'Villard-de-Lans', subFr: 'Village', subEn: 'Village' };
const COLLINE = { id: 'colline-des-bains', still: `${TRINUM}villard-de-lans-correncon-en-vercors_colline-des-bains.jpg`, link: `${VIEWER}villard-de-lans/colline-des-bains`, fr: 'Colline des Bains', en: 'Colline des Bains', subFr: 'Villard-de-Lans · espace débutants', subEn: 'Villard-de-Lans · beginners’ area' };
const BOIS_BARBU = { id: 'bois-barbu', still: `${TRINUM}villard-de-lans-correncon-en-vercors_bois-barbu.jpg`, link: `${VIEWER}villard-de-lans/Bois_barbu`, fr: 'Bois Barbu', en: 'Bois Barbu', subFr: 'Villard-de-Lans · ski nordique', subEn: 'Villard-de-Lans · cross-country skiing' };
const PLATEAU = { id: 'plateau', still: `${TRINUM}correncon_plateau.jpg`, link: `${VIEWER}correncon-en-vercors/plateau`, fr: 'Porte des Hauts Plateaux', en: 'Porte des Hauts Plateaux', subFr: 'Corrençon · site nordique', subEn: 'Corrençon · cross-country site' };
const BIATHLON = { id: 'biathlon', still: `${TRINUM}correncon-en-vercors_stand-de-tir.jpg`, link: `${VIEWER}correncon-en-vercors/stand-de-tir`, fr: 'Stade de biathlon', en: 'Biathlon stadium', subFr: 'Corrençon-en-Vercors', subEn: 'Corrençon-en-Vercors' };
export const cams = id => (id === 'correncon-en-vercors' ? [PLATEAU, BIATHLON, VILLAGE] : [VILLAGE, COLLINE, BOIS_BARBU, PLATEAU]);
