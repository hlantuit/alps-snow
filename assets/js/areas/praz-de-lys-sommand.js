// Praz de Lys – Sommand (Chablais, Haute-Savoie): two villages with their own weather page (/praz-de-lys/, /sommand/),
// one shared runs section (/praz-de-lys-sommand/pistes/), linked on skis over the Col de Sommand / Haut Fleury. Shared
// data in praz-de-lys-sommand/data/; per-village files in praz-de-lys-sommand/data/<dataDir>. One Lumiplan bulletin
// for the whole domain.
// Positions and elevations: IGN (geocoder, RGE ALTI, BD TOPO lifts); stations: Météo-France hourly data of
// département 74 (8 Dec 2026).
export const DOMAIN = { id: 'praz-de-lys-sommand', name: 'Praz de Lys – Sommand', region: { fr: 'Chablais, Haute-Savoie', en: 'Chablais, Haute-Savoie' },
  at: { fr: 'à Praz de Lys – Sommand', en: 'at Praz de Lys – Sommand' }, of: { fr: 'de Praz de Lys – Sommand', en: 'of Praz de Lys – Sommand' }, mapLabel: 'Relief de Praz de Lys – Sommand',
  credits: { fr: 'Webcams <a href="https://www.prazdelys-sommand.com/explorer/la-station/le-domaine-skiable/webcams/" target="_blank" rel="noopener">Praz de Lys – Sommand</a> (Trinum / Webcam-hd) · bulletin de la station Lumiplan',
    en: 'Webcams <a href="https://www.prazdelys-sommand.com/explorer/la-station/le-domaine-skiable/webcams/" target="_blank" rel="noopener">Praz de Lys – Sommand</a> (Trinum / Webcam-hd) · resort report Lumiplan' },
  // ---- the box of the domain (lon/lat): map, IGN vectors, OpenStreetMap runs, Sentinel-2 snow ----
  // Sommand and the Écherus drag lift (west, 6.538 E) to Praz de Lys and the Planey drag lift (east, 6.597 E; south,
  // 46.129 N). East edge west of the Mont Chéry lifts of Les Gets (Portes du Soleil, from 6.63 E); north edge south of
  // the Combe de Graydon chairlift (Roc d'Enfer, 46.199 N).
  bbox: { s: 46.12, w: 6.52, n: 46.175, e: 6.615 },
  snowAoi: [6.520, 46.120, 6.615, 46.175],
  // resort snow report (data/resort.json): Lumiplan bulletin "praz-lys-sommand" (points Haut Fleury 1,970 m and
  // "Centre station" 1,450 m, both 0 cm on 8 Dec 2026; the domain opens on 19 Dec 2026). NOTE for the coordinator: the
  // parser currently reads the second point's name "Centre station" as the snow quality of Haut Fleury (the
  // placeholder has no quality line) and drops the 1,450 m point.
  report: { source: 'lumiplan', station: 'praz-lys-sommand' },
  // ---- runs pipeline (scripts/pistes/) ----
  runs: {
    KEEP: {},
    OTHER_AREAS: /gets|ch[ée]ry|portes du soleil|roc d.enfer|graydon|hirmentaz|hab[eè]re|bellevaux/i,
    EXCLUDE_NAMES: /^$/,
    // Resorts: a run belongs to the resort whose reference point is nearest to the run's bottom half. `village` = the
    // front de neige used for "top to village" routes (IGN gazetteer positions); `ref` = a point in each resort's ski
    // area (chosen on the map, not measured).
    RESORTS: [
      { id: 'praz-de-lys', name: 'Praz de Lys', ref: [6.588, 46.143], village: [6.5903, 46.1467] },
      { id: 'sommand', name: 'Sommand', ref: [6.558, 46.155], village: [6.5518, 46.1608] },
    ],
    // official run list: the Lumiplan interactive map "praz-de-lys-sommand" (57 downhill runs with a colour, 8 Dec 2026)
    OFFICIAL: { map: 'praz-de-lys-sommand', min: 40, source: 'https://espacedeslys.com/fr/plan-des-pistes (Lumiplan)' },
    MELT_POINT: [6.575, 46.150],
  },
  // ---- runs app (assets/pistes/): opening view, official map, texts. `unit`: 'sector' or 'resort' (villages) ----
  runsApp: {
    unit: 'resort', center: [6.570, 46.150], zoom: 12.9,
    official: { url: 'https://espacedeslys.com/fr/plan-des-pistes', host: 'espacedeslys.com', of: { fr: 'de Praz de Lys – Sommand', en: 'Praz de Lys – Sommand' } },
    short: {},
    kicker: { fr: 'Praz de Lys – Sommand en chiffres', en: 'Praz de Lys – Sommand in numbers' },
    lead: { fr: 'Longueur, dénivelé, pente, soleil, neige : chaque piste de Praz de Lys et de Sommand, calculée à partir du relief LiDAR de l’IGN et de la carte OpenStreetMap. Touchez une piste sur la carte pour ouvrir sa fiche.',
      en: 'Length, drop, slope, sun, snow: every run of Praz de Lys and Sommand, computed from the IGN LiDAR terrain and the OpenStreetMap map. Tap a run on the map to open its card.' },
    unitsNote: { fr: 'reliées skis aux pieds', en: 'linked on skis' },
    weather: { fr: 'Neige & météo à Praz de Lys – Sommand', en: 'Snow & weather at Praz de Lys – Sommand' },
    calib: { fr: 'calée sur Les Sybelles (même méthode)', en: 'calibrated on Les Sybelles (same method)' },
  },
};

// Météo-France avalanche bulletin (BERA): massif Chablais (meteofrance.com page answers 200, 8 Dec 2026)
const CHABLAIS = { fr: 'massif du Chablais', en: 'Chablais massif', pick: 'Chablais', url: 'https://meteofrance.com/meteo-montagne/chablais' };

// Météo-France stations (département 74). The domain has no Météo-France station of its own.
// nivo: the nearest manual snow observations are Les Gets' (1,530 m; 6 km east of Praz de Lys, 8 km from Sommand; last
// report 29 Mar 2026, the season has not started there yet on 8 Dec 2026).
// auto: Le Pléney (1,515 m, Morzine, 8 km; temperature, precipitation, snow depth) HAS SENT NOTHING SINCE 9 OCT 2026.
// The nearest automatic station with temperature, precipitation and snow depth every hour is Flaine (1,611 m, 18 km
// south of Praz de Lys, Grand Massif). Samoëns (785 m, 10 km) measures temperature and precipitation only.
const st = (id, name, elev, lat, lon, kind, at, of, short, km) => ({ id, name, short: short || name, elev, lat, lon, kind, at, of, ...(km ? { km } : {}) });
const NIVO_GETS = st('74134400', 'Les Gets', 1530, 46.165833, 6.659167, 'nivo', { fr: 'aux Gets', en: 'at Les Gets' }, { fr: 'des Gets', en: 'of Les Gets' });
const AUTO_FLAINE = st('74014004', 'Flaine', 1611, 46.002833, 6.697167, 'auto', { fr: 'à Flaine', en: 'at Flaine' }, { fr: 'de Flaine', en: 'of Flaine' }, 'Flaine', 18);

const village = o => ({ ...o, nivo: NIVO_GETS, auto: AUTO_FLAINE, stations: [NIVO_GETS, AUTO_FLAINE], ava: CHABLAIS, avaMassif: 'Chablais' });
export const RESORTS = {
  'praz-de-lys': village({
    id: 'praz-de-lys', name: 'Praz de Lys', app: 'Praz de Lys Météo',
    at: { fr: 'à Praz de Lys', en: 'at Praz de Lys' }, of: { fr: 'de Praz de Lys', en: 'of Praz de Lys' },
    region: { fr: 'Chablais, Haute-Savoie', en: 'Chablais, Haute-Savoie' },
    // resort centre (IGN "le Praz de Lys", RGE ALTI 1,469 m; lift bottoms around it BD TOPO 1,466-1,488 m); top: Haut
    // Fleury chairlift top station (BD TOPO 1,966 m; Pointe du Haut Fleury, IGN, 1,973 m; "1,970 m" in the Lumiplan
    // bulletin). low: Taninges (IGN, 638 m), the valley town below.
    lat: 46.1467, lon: 6.5903, elev: 1470,
    base: { z: 1470, name: 'Praz de Lys' },
    top: { z: 1966, at: [46.1481, 6.5635], name: 'Haut Fleury', short: 'Haut Fleury' },
    low: { z: 638, name: 'Taninges' },
    levels: [
      { z: 1470, fr: 'Praz de Lys', en: 'Praz de Lys' },
      { z: 1658, fr: 'Lac de Roy', en: 'Lac de Roy' },
      { z: 1734, fr: 'Véran', en: 'Véran' },
      { z: 1966, fr: 'Haut Fleury', en: 'Haut Fleury' },
    ],
    map: { center: [6.5800, 46.1460], zoom: 13.1 },
    resortPage: { fr: 'https://www.prazdelys-sommand.com/', en: 'https://en.prazdelys-sommand.com/' },
    camsPage: 'https://www.prazdelys-sommand.com/explorer/la-station/le-domaine-skiable/webcams/',
    dataDir: '',
  }),
  sommand: village({
    id: 'sommand', name: 'Sommand', app: 'Sommand Météo',
    at: { fr: 'à Sommand', en: 'at Sommand' }, of: { fr: 'de Sommand', en: 'of Sommand' },
    region: { fr: 'Chablais, Haute-Savoie', en: 'Chablais, Haute-Savoie' },
    // resort centre (IGN "Sommand", RGE ALTI 1,415 m; lift bottoms BD TOPO 1,426-1,437 m); top: Haut Fleury (shared
    // with Praz de Lys, BD TOPO 1,966 m). low: Mieussy (IGN, 686 m), the valley village below.
    lat: 46.1608, lon: 6.5518, elev: 1415,
    base: { z: 1415, name: 'Sommand' },
    top: { z: 1966, at: [46.1481, 6.5635], name: 'Haut Fleury', short: 'Haut Fleury' },
    low: { z: 686, name: 'Mieussy' },
    levels: [
      { z: 1415, fr: 'Sommand', en: 'Sommand' },
      { z: 1557, fr: 'Col de la Ramaz', en: 'Col de la Ramaz' },
      { z: 1723, fr: 'Col de Sommand', en: 'Col de Sommand' },
      { z: 1966, fr: 'Haut Fleury', en: 'Haut Fleury' },
    ],
    map: { center: [6.5620, 46.1560], zoom: 13.1 },
    resortPage: { fr: 'https://www.prazdelys-sommand.com/', en: 'https://en.prazdelys-sommand.com/' },
    camsPage: 'https://www.prazdelys-sommand.com/explorer/la-station/le-domaine-skiable/webcams/',
    dataDir: 'sommand/',
  }),
};

export const COMMON = {
  nivo: NIVO_GETS, auto: AUTO_FLAINE,
  stations: [NIVO_GETS, AUTO_FLAINE],
  // Météo-France stations measuring snow depth within ~20 km, used to calibrate the snow-on-the-ground model; slope (°)
  // and aspect (direction faced, ° from N) from IGN RGE ALTI over ±50 m
  snowStations: [
    { id: '74134400', name: 'Les Gets', elev: 1530, lat: 46.165833, lon: 6.659167, manual: true, slope: 10, aspect: 122 },
    // silent since 9 Oct 2026: kept for its past seasons
    { id: '74191003', name: 'Le Pléney (auto)', elev: 1515, lat: 46.168333, lon: 6.692833, slope: 14, aspect: 62 },
    { id: '74191406', name: 'Avoriaz', elev: 1768, lat: 46.186167, lon: 6.779833, manual: true, slope: 18, aspect: 32 },
    { id: '74252001', name: 'Saint-Sigismond', elev: 1020, lat: 46.076333, lon: 6.612167, manual: true, slope: 15, aspect: 199 },
    { id: '74014004', name: 'Flaine (auto)', elev: 1611, lat: 46.002833, lon: 6.697167, slope: 9, aspect: 292 },
    { id: '74014400', name: 'Flaine', elev: 1620, lat: 46.0035, lon: 6.697333, manual: true, slope: 26, aspect: 255 },
    { id: '74136005', name: 'Le Grand-Bornand (auto)', elev: 1430, lat: 45.973333, lon: 6.471833, slope: 11, aspect: 350 },
  ],
  bounds: [[6.45, 46.06], [6.70, 46.23]],
  // map labels (IGN geocoder positions, RGE ALTI elevations at those points)
  places: [
    { name: 'Praz de Lys', lat: 46.1467, lon: 6.5903, z: 1469, kind: 'village' },
    { name: 'Sommand', lat: 46.1608, lon: 6.5518, z: 1415, kind: 'village' },
    { name: 'Taninges', lat: 46.1066, lon: 6.5866, z: 638, kind: 'hamlet' },
    { name: 'Mieussy', lat: 46.1359, lon: 6.5244, z: 686, kind: 'hamlet' },
    { name: 'Lac de Roy', lat: 46.1430, lon: 6.5734, z: 1658, kind: 'hamlet' },
    { name: 'Col de Sommand', lat: 46.1538, lon: 6.5728, z: 1723, kind: 'peak' },
    { name: 'Col de la Ramaz', lat: 46.1633, lon: 6.5746, z: 1557, kind: 'peak' },
    { name: 'Pointe du Haut Fleury', lat: 46.1468, lon: 6.5646, z: 1973, kind: 'peak' },
    { name: 'Pointe de Véran', lat: 46.1514, lon: 6.5688, z: 1884, kind: 'peak' },
    { name: 'Pointe de Marcelly', lat: 46.1284, lon: 6.5754, z: 1986, kind: 'peak' },
    { name: 'Pointe de Chalune', lat: 46.1799, lon: 6.5814, z: 2099, kind: 'peak', noValue: true },
    { name: "Roc d'Enfer", lat: 46.1893, lon: 6.6101, z: 2206, kind: 'peak', noValue: true },
  ],
};

// Tabular API resources of Météo-France hourly data for département 74 (data.gouv.fr)
export const MF = {
  latest: 'ecc5739f-2e98-4600-a1c4-79e05a7991c9', // HOR_departement_74_periode_2025-2026
  previous: '1932d367-8922-4eab-9faa-439ab4947753', // HOR_departement_74_periode_2020-2024
};

// Webcams (prazdelys-sommand.com webcams page): Trinum stills overwritten in place, with a Webcam-hd viewer page
// (`link`); each answered 200 with an image of 8 Dec 2026. Left out: TSF Roy (last image 22 Jun 2026) and Véran
// (15 Oct 2026).
const TRINUM = 'https://www.trinum.com/ibox/ftpcam/';
const VIEWER = 'https://app.webcam-hd.com/praz_lys_sommand/';
const PDL_CAMS = [
  { id: 'chevaly', still: `${TRINUM}praz_lys_sommand_chevally.jpg`, link: `${VIEWER}chevaly`, fr: 'Chevaly', en: 'Chevaly', subFr: 'Praz de Lys · front de neige', subEn: 'Praz de Lys · snow front' },
  { id: 'parking', still: `${TRINUM}praz_lys_sommand_parking.jpg`, link: `${VIEWER}parking`, fr: 'Parking', en: 'Car park', subFr: 'Praz de Lys', subEn: 'Praz de Lys' },
  { id: 'haut-fleury', still: `${TRINUM}praz_lys_sommand_haut-fleury.jpg`, link: `${VIEWER}haut_fleury`, fr: 'Haut Fleury', en: 'Haut Fleury', subFr: 'Haut du domaine · 1 970 m', subEn: 'Top of the area · 1,970 m' },
];
const SOMMAND_CAMS = [PDL_CAMS[2], PDL_CAMS[0]];
export const cams = id => (id === 'sommand' ? SOMMAND_CAMS : PDL_CAMS);
