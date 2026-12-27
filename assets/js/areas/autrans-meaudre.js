// Autrans-Méaudre en Vercors (Vercors, Isère): two alpine ski areas not linked by lifts, each with its own weather page
// (/autrans/: La Sure; /meaudre/: Le Chatelard), one shared runs section (/autrans-meaudre/pistes/). Shared data in
// autrans-meaudre/data/; per-village files in autrans-meaudre/data/<dataDir>. One Lumiplan bulletin for both.
// Positions and elevations: IGN (geocoder, BD TOPO lifts, RGE ALTI); stations: Météo-France hourly data of
// département 38 (8 Dec 2026). The resort domain autrans-meaudre.com no longer belongs to the resort (unrelated
// content, 8 Dec 2026): links go to the intercommunal tourist office (vercors-experience.com) and vercors.fr.
export const DOMAIN = { id: 'autrans-meaudre', name: 'Autrans-Méaudre', region: { fr: 'Vercors, Isère', en: 'Vercors, Isère' },
  at: { fr: 'à Autrans-Méaudre', en: 'at Autrans-Méaudre' }, of: { fr: "d'Autrans-Méaudre", en: 'of Autrans-Méaudre' }, mapLabel: "Relief d'Autrans-Méaudre",
  credits: { fr: 'Webcams <a href="https://vercors.fr/fr/webcams/" target="_blank" rel="noopener">Vercors</a> (Trinum / Webcam-hd) · bulletin de la station Lumiplan',
    en: 'Webcams <a href="https://vercors.fr/fr/webcams/" target="_blank" rel="noopener">Vercors</a> (Trinum / Webcam-hd) · resort report Lumiplan' },
  // ---- the box of the domain (lon/lat): map, IGN vectors, OpenStreetMap runs, Sentinel-2 snow ----
  // La Sure (north) to Méaudre (south), the Forêt chairlift (west) to the crest above La Sure (east)
  bbox: { s: 45.10, w: 5.46, n: 45.25, e: 5.615 },
  snowAoi: [5.460, 45.100, 5.615, 45.250],
  // resort snow report (data/resort.json): the Lumiplan bulletin "autrans-meaudre" (alpine points "Bas des pistes"
  // 1,000 m and "Sommet" 1,600 m; nordic points Gève 1,250 m and Méaudre 940 m). Parsed on 8 Dec 2026 (all 0 cm).
  report: { source: 'lumiplan', station: 'autrans-meaudre' },
  // ---- runs pipeline (scripts/pistes/) ----
  runs: {
    // The box's south-east corner touches Lans-en-Vercors (Montagnes de Lans: Les Virets, Trois Buissons, Roche
    // Rousse lifts): removed by its OSM ski-area outline.
    KEEP: {},
    OTHER_AREAS: /lans.en.vercors|montagnes? de lans|virets|trois buissons|villard|corren[cç]on/i,
    EXCLUDE_NAMES: /^$/,
    // Resorts: a run belongs to the resort whose reference point is nearest to the run's bottom half.
    // `village` = the front de neige used for "top to village" routes (IGN BD TOPO lift bottoms).
    RESORTS: [
      { id: 'autrans', name: 'Autrans – La Sure', ref: [5.588, 45.226], village: [5.5810, 45.2270] },
      { id: 'meaudre', name: 'Méaudre – Le Chatelard', ref: [5.510, 45.127], village: [5.5205, 45.1268] },
    ],
    // No Lumiplan interactive map found (names tried: autrans-meaudre, Autrans-Meaudre, autransmeaudre, autrans,
    // meaudre…): OpenStreetMap alone.
    OFFICIAL: null,
    MELT_POINT: [5.590, 45.225],
  },
  // ---- runs app (assets/pistes/): opening view, official map, texts. `unit`: 'sector' or 'resort' (villages) ----
  runsApp: {
    unit: 'resort', center: [5.548, 45.175], zoom: 11.8,
    official: { open: 'https://www.vercors-experience.com/ski-autrans-meaudre-infos-pistes-ouverture-enneigement.html', url: 'https://www.vercors-experience.com/ski-autrans-meaudre-alpin-la-sure-le-chatelard.html', host: 'vercors-experience.com', of: { fr: "d'Autrans-Méaudre", en: 'Autrans-Méaudre' } },
    short: { autrans: 'La Sure', meaudre: 'Le Chatelard' },
    kicker: { fr: 'Autrans-Méaudre en chiffres', en: 'Autrans-Méaudre in numbers' },
    lead: { fr: 'Longueur, dénivelé, pente, soleil, neige : chaque piste d’Autrans-Méaudre, de La Sure au Chatelard, calculée à partir du relief LiDAR de l’IGN et de la carte OpenStreetMap. Touchez une piste sur la carte pour ouvrir sa fiche.',
      en: 'Length, drop, slope, sun, snow: every run of Autrans-Méaudre, from La Sure to Le Chatelard, computed from the IGN LiDAR terrain and the OpenStreetMap map. Tap a run on the map to open its card.' },
    unitsNote: { fr: 'deux domaines séparés', en: 'two separate ski areas' },
    weather: { fr: 'Neige & météo à Autrans-Méaudre', en: 'Snow & weather at Autrans-Méaudre' },
    calib: { fr: 'calée sur Les Sybelles (même méthode)', en: 'calibrated on Les Sybelles (same method)' },
  },
};

// Météo-France avalanche bulletin (BERA): massif Vercors (page answers 200, 8 Dec 2026)
const VERCORS = { fr: 'massif du Vercors', en: 'Vercors massif', pick: 'Vercors', url: 'https://meteofrance.com/meteo-montagne/vercors' };

// Météo-France stations (département 38). There is no manual snow station in Autrans-Méaudre: nivo = "Villard cote
// 2000" (38548400, listed 1,710 m, on the Villard-de-Lans ski area, 12 km south of Méaudre and 22 km of La Sure), the
// nearest on the same plateau (manual observations in the ski season; no record yet this season on 8 Dec 2026).
// auto: Autrans (38021001, 1,069 m, in the village), hourly temperature and precipitation all year; it measures no
// snow depth. Villard-de-Lans (38548001, 1,027 m, 6 km south of Méaudre) has snow depth: kept as a snow station.
const st = (id, name, elev, lat, lon, kind, at, of, short) => ({ id, name, short: short || name, elev, lat, lon, kind, at, of });
const NIVO = st('38548400', 'Villard-de-Lans (Côte 2000)', 1710, 45.024333, 5.567667, 'nivo', { fr: 'à la Côte 2000 (Villard-de-Lans)', en: 'at Côte 2000 (Villard-de-Lans)' }, { fr: 'de la Côte 2000 (Villard-de-Lans)', en: 'of Côte 2000 (Villard-de-Lans)' }, 'Côte 2000');
const AUTO = st('38021001', 'Autrans', 1069, 45.182, 5.552167, 'auto', { fr: 'à Autrans', en: 'at Autrans' }, { fr: "d'Autrans", en: 'of Autrans' });

const village = o => ({ ...o, nivo: NIVO, auto: AUTO, stations: [NIVO, AUTO], ava: VERCORS, avaMassif: 'Vercors' });
export const RESORTS = {
  autrans: village({
    id: 'autrans', name: 'Autrans', app: 'Autrans Météo',
    at: { fr: 'à Autrans', en: 'at Autrans' }, of: { fr: "d'Autrans", en: 'of Autrans' },
    region: { fr: 'Vercors, Isère', en: 'Vercors, Isère' },
    // front de neige: La Sure (La Poya), bottom of the La Quoi chairlift (IGN BD TOPO; RGE ALTI 1,261 m), 6 km
    // north-east of the village (1,045 m, IGN). Top: La Sure, 1,614 m (IGN summit; the Crêtes T-bar ends 300 m
    // south-west of it, BD TOPO 1,614 m; the tourist office says "1,650 m").
    lat: 45.2270, lon: 5.5810, elev: 1260,
    base: { z: 1260, name: 'La Sure' },
    top: { z: 1614, at: [45.2351, 5.5979], name: 'La Sure', short: 'La Sure' },
    low: { z: 1210, name: 'Téléski de la Sure' }, // bottom of the Sure T-bar (RGE ALTI 1,209 m)
    levels: [
      { z: 1045, fr: 'Autrans', en: 'Autrans' },
      { z: 1260, fr: 'Front de neige de la Sure', en: 'La Sure snow front' },
      { z: 1614, fr: 'Sommet de la Sure', en: 'Top of La Sure' },
    ],
    map: { center: [5.5870, 45.2270], zoom: 13.8 },
    resortPage: { fr: 'https://www.vercors-experience.com/ski-autrans-meaudre-alpin-la-sure-le-chatelard.html', en: 'https://www.vercors-experience.com/ski-autrans-meaudre-alpin-la-sure-le-chatelard.html' },
    camsPage: 'https://vercors.fr/fr/webcams/',
    dataDir: '',
  }),
  meaudre: village({
    id: 'meaudre', name: 'Méaudre', app: 'Méaudre Météo',
    at: { fr: 'à Méaudre', en: 'at Méaudre' }, of: { fr: 'de Méaudre', en: 'of Méaudre' },
    region: { fr: 'Vercors, Isère', en: 'Vercors, Isère' },
    // front de neige: Le Chatelard, bottom of the Gonçon chairlift (IGN BD TOPO; RGE ALTI 1,008 m), 400 m from the
    // village (982 m, IGN). Top: top of the Forêt chairlift, 1,575 m (RGE ALTI; BD TOPO 1,584 m; "1,600 m" in the
    // Lumiplan bulletin and the tourist office).
    lat: 45.1268, lon: 5.5205, elev: 1010,
    base: { z: 1010, name: 'Le Chatelard' },
    top: { z: 1575, at: [45.1278, 5.4923], name: 'Télésiège de la Forêt', short: 'La Forêt' },
    levels: [
      { z: 1010, fr: 'Méaudre', en: 'Méaudre' },
      { z: 1287, fr: 'Le Gonçon', en: 'Le Gonçon' }, // top of the Gonçon chairlift (IGN BD TOPO)
      { z: 1575, fr: 'Haut du domaine', en: 'Top of the area' },
    ],
    map: { center: [5.5080, 45.1275], zoom: 13.8 },
    resortPage: { fr: 'https://www.vercors-experience.com/ski-autrans-meaudre-alpin-la-sure-le-chatelard.html', en: 'https://www.vercors-experience.com/ski-autrans-meaudre-alpin-la-sure-le-chatelard.html' },
    camsPage: 'https://vercors.fr/fr/webcams/',
    dataDir: 'meaudre/',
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
    // listed position coarse: a 41° slope at the listed point
    { id: '38187400', name: 'Le Gua (nivose)', elev: 1646, lat: 45.015, lon: 5.588667, slope: 41, aspect: 93 },
    { id: '38472403', name: 'Col de Porte (nivose)', elev: 1325, lat: 45.295, lon: 5.765333, slope: 7, aspect: 352 },
    { id: '38186400', name: 'Gresse-en-Vercors', elev: 1254, lat: 44.893167, lon: 5.547167, manual: true, slope: 7, aspect: 116 },
    { id: '38567002', name: 'Chamrousse', elev: 1730, lat: 45.128, lon: 5.878333, slope: 11, aspect: 187 },
  ],
  bounds: [[5.38, 45.05], [5.72, 45.30]],
  // map labels (IGN geocoder positions, RGE ALTI elevations)
  places: [
    { name: 'Autrans', lat: 45.1776, lon: 5.5467, z: 1045, kind: 'village' },
    { name: 'Méaudre', lat: 45.1298, lon: 5.5274, z: 982, kind: 'village' },
    { name: 'Le Claret', lat: 45.1670, lon: 5.5438, z: 1148, kind: 'hamlet' },
    { name: 'La Sure', lat: 45.2351, lon: 5.5979, z: 1614, kind: 'peak' },
    { name: "Bec de l'Orient", lat: 45.2351, lon: 5.5449, z: 1538, kind: 'peak' },
    { name: 'Col de la Croix Perrin', lat: 45.1304, lon: 5.5600, z: 1217, kind: 'peak' },
  ],
};

// Tabular API resources of Météo-France hourly data for département 38 (data.gouv.fr)
export const MF = {
  latest: '98414f57-6983-40a8-9d6d-2eecdd2b7807', // HOR_departement_38_periode_2025-2026
  previous: 'eb4773a8-04d6-4cd4-a09e-8c19d1bfd0d4', // HOR_departement_38_periode_2020-2024
};

// Webcams listed on vercors.fr: Webcam-hd cameras whose Trinum still is overwritten in place (all updated on
// 8 Dec 2026); `link` opens the Webcam-hd viewer.
const TRINUM = 'https://www.trinum.com/ibox/ftpcam/';
const VIEWER = 'https://app.webcam-hd.com/autrans-meaudre/';
const AUTRANS_CAMS = [
  { id: 'la-poya', still: `${TRINUM}autrans-meaudre_auberge-poya.jpg`, link: `${VIEWER}la-poya`, fr: 'La Poya', en: 'La Poya', subFr: 'La Sure · front de neige', subEn: 'La Sure · snow front' },
  { id: 'la-quoi', still: `${TRINUM}Autrans_tsf-la-quoi.jpg`, link: `${VIEWER}tsf-la-quoi`, fr: 'La Quoi', en: 'La Quoi', subFr: 'La Sure · haut du domaine alpin', subEn: 'La Sure · top of the ski area' },
  { id: 'tremplins', still: `${TRINUM}autrans_tremplin.jpg`, link: `${VIEWER}autrans_tremplin`, fr: 'Tremplins du Claret', en: 'Tremplins du Claret', subFr: 'Autrans', subEn: 'Autrans' },
  { id: 'centre-nordique', still: `${TRINUM}autran-village.jpg`, link: `${VIEWER}autran-village`, fr: 'Centre nordique', en: 'Cross-country centre', subFr: 'Autrans', subEn: 'Autrans' },
  { id: 'geve', still: `${TRINUM}geve.jpg`, link: `${VIEWER}geve`, fr: 'Gève', en: 'Gève', subFr: 'Autrans · domaine nordique', subEn: 'Autrans · cross-country area' },
];
const MEAUDRE_CAMS = [
  { id: 'front', still: `${TRINUM}meaudre_front.jpg`, link: `${VIEWER}chatelard`, fr: 'Front de neige', en: 'Snow front', subFr: 'Méaudre · Le Chatelard', subEn: 'Méaudre · Le Chatelard' },
  { id: 'tyrolienne', still: `${TRINUM}autrans-meaudre_depart-zipline-vercors-meaudre-alt.1300m.jpg`, link: `${VIEWER}depart-zipline-tyro-alt.1300m`, fr: 'Départ de la tyrolienne', en: 'Zip-line start', subFr: 'Méaudre · 1 300 m', subEn: 'Méaudre · 1,300 m' },
  { id: 'village', still: `${TRINUM}meaudre_fond.jpg`, link: `${VIEWER}centre-nordique-meaudre`, fr: 'Méaudre', en: 'Méaudre', subFr: 'Village · piscine', subEn: 'Village · swimming pool' },
];
export const cams = id => (id === 'meaudre' ? MEAUDRE_CAMS : AUTRANS_CAMS);
