// Le Grand Domaine (Tarentaise and Maurienne, Savoie): Valmorel and Saint-François-Longchamp, linked over the Col de la
// Madeleine. Two villages with their own weather page (/valmorel/, /saint-francois-longchamp/), one shared runs
// section (/grand-domaine/pistes/). Shared data in grand-domaine/data/; per-village files in grand-domaine/data/<dataDir>.
// Positions and elevations: IGN (geocoder, RGE ALTI; lift tops from BD TOPO transport_par_cable); stations: Météo-France
// hourly data of département 73; avalanche massifs: Météo-France mountain pages of each resort (8 Dec 2026).
export const DOMAIN = { id: 'grand-domaine', name: 'Le Grand Domaine', region: { fr: 'Tarentaise et Maurienne, Savoie', en: 'Tarentaise and Maurienne, Savoie' },
  at: { fr: 'au Grand Domaine', en: 'in Le Grand Domaine' }, of: { fr: 'du Grand Domaine', en: 'of Le Grand Domaine' }, mapLabel: 'Relief du Grand Domaine',
  credits: { fr: 'Webcams <a href="https://www.skaping.com/valmorel/col-du-mottet" target="_blank" rel="noopener">Skaping</a>, <a href="https://www.valmorel.com/webcams/" target="_blank" rel="noopener">Valmorel</a> (Trinum / Webcam-hd) · bulletin de la station Lumiplan (Saint-François-Longchamp)',
    en: 'Webcams <a href="https://www.skaping.com/valmorel/col-du-mottet" target="_blank" rel="noopener">Skaping</a>, <a href="https://www.valmorel.com/en/webcams/" target="_blank" rel="noopener">Valmorel</a> (Trinum / Webcam-hd) · resort report Lumiplan (Saint-François-Longchamp)' },
  // ---- the box of the domain (lon/lat): map, IGN vectors, OpenStreetMap runs, Sentinel-2 snow ----
  // Saint-François 1450 / Montaimont (south-west) to Doucy-Combelouvière (north), Lauzière (west) to Crève-Tête
  // (east). East edge at 6.47, the west edge of Les 3 Vallées' box (no overlap).
  bbox: { s: 45.37, w: 6.30, n: 45.52, e: 6.47 },
  snowAoi: [6.300, 45.370, 6.470, 45.520],
  // no domain report: Saint-François-Longchamp has a Lumiplan bulletin (RESORTS[…].report); Valmorel publishes its
  // snow report through Skiplan (live.skiplan.com), which has no scraper here
  // ---- runs pipeline (scripts/pistes/) ----
  runs: {
    CHAIN: ["Chemin des Pirates|blue", "Les Traverses|blue", "Rimollard|blue", "La Tortue|green", "Montolivet|blue"],
    // The box touches Les 3 Vallées (Saint-Martin-de-Belleville, east): removed by its OSM ski-area outline.
    KEEP: {},
    OTHER_AREAS: /3 vall|trois vall|belleville|menuires/i,
    EXCLUDE_NAMES: /^$/,
    // Resorts: a run belongs to the resort whose reference point is nearest to the run's bottom half.
    // `village` = the front de neige used for "top to village" routes.
    RESORTS: [
      { id: 'valmorel', name: 'Valmorel', ref: [6.435, 45.445], village: [6.4437, 45.4591] },
      { id: 'doucy', name: 'Doucy-Combelouvière', ref: [6.455, 45.485], village: [6.4531, 45.4977] },
      { id: 'saint-francois-longchamp', name: 'Saint-François-Longchamp', ref: [6.378, 45.422], village: [6.3639, 45.4179] },
    ],
    // official run list: the Lumiplan interactive map of the Grand Domaine on stfrancois.labellemontagne.com
    // (100 alpine runs, boardercross and graded snowparks on 8 Dec 2026; names, colours; no GPS lines).
    // Lumiplan's "grand-domaine" map is Alpe d'Huez's, not this one.
    OFFICIAL: { map: 'saint-francois-valmorel', min: 70, source: 'https://stfrancois.labellemontagne.com/fr/hiver/infos-station/ouverture-des-pistes/ (Lumiplan)' },
    MELT_POINT: [6.41, 45.43],
  },
  // ---- runs app (assets/pistes/): opening view, official map, texts. `unit`: 'sector' or 'resort' (villages) ----
  runsApp: {
    unit: 'resort', center: [6.405, 45.442], zoom: 11.9,
    official: { url: 'https://skipass.valmorel.com/fr/plan-des-pistes', host: 'valmorel.com', of: { fr: 'du Grand Domaine', en: 'Le Grand Domaine' } },
    short: { doucy: 'Doucy', 'saint-francois-longchamp': 'St-François' },
    kicker: { fr: 'Le Grand Domaine en chiffres', en: 'Le Grand Domaine in numbers' },
    lead: { fr: 'Longueur, dénivelé, pente, soleil, neige : chaque piste du Grand Domaine, de Valmorel à Saint-François-Longchamp, calculée à partir du relief LiDAR de l’IGN et de la carte OpenStreetMap. Touchez une piste sur la carte pour ouvrir sa fiche.',
      en: 'Length, drop, slope, sun, snow: every run of Le Grand Domaine, from Valmorel to Saint-François-Longchamp, computed from the IGN LiDAR terrain and the OpenStreetMap map. Tap a run on the map to open its card.' },
    unitsNote: { fr: 'reliées skis aux pieds', en: 'linked on skis' },
    weather: { fr: 'Neige & météo au Grand Domaine', en: 'Snow & weather in Le Grand Domaine' },
    calib: { fr: 'calée sur Les Sybelles (même méthode)', en: 'calibrated on Les Sybelles (same method)' },
  },
};

// Météo-France avalanche bulletin (BERA), massif of each resort as given by its Météo-France mountain page: Valmorel in
// Vanoise (OPP10), Saint-François-Longchamp in Maurienne (OPP09).
const VANOISE = { fr: 'massif de la Vanoise', en: 'Vanoise massif', pick: 'Vanoise', url: 'https://meteofrance.com/meteo-montagne/vanoise' };
const MAURIENNE = { fr: 'massif de la Maurienne', en: 'Maurienne massif', pick: 'Maurienne', url: 'https://meteofrance.com/meteo-montagne/maurienne' };

// Météo-France stations (département 73). nivo: manual snow observations at each resort in the ski season. Valmorel:
// 73024400 (1,333 m, in the village; 269 observations since 2025); a second id "Valmorel -S-" (73024401, 1,850 m)
// appeared in Dec 2026 with the same values as 73024400 so far, left out until it reports on its own.
// auto: neither resort has an automatic station measuring snow depth (Montgellafrey, 1,057 m, 4 km below
// Saint-François, and Saint-Jean-de-Belleville measure none): both use Saint-Martin-de-Belleville (Les 3 Vallées,
// 1,443 m, 6 km from Valmorel, 12 km from Saint-François-Longchamp).
const st = (id, name, elev, lat, lon, kind, at, of, short) => ({ id, name, short: short || name, elev, lat, lon, kind, at, of });
const NIVO_VALMOREL = st('73024400', 'Valmorel', 1333, 45.461833, 6.445167, 'nivo', { fr: 'à Valmorel', en: 'at Valmorel' }, { fr: 'de Valmorel', en: 'of Valmorel' });
const NIVO_SFL = st('73235400', 'Saint-François-Longchamp', 1595, 45.417833, 6.3635, 'nivo', { fr: 'à Saint-François-Longchamp', en: 'at Saint-François-Longchamp' }, { fr: 'de Saint-François-Longchamp', en: 'of Saint-François-Longchamp' }, 'St-François');
const AUTO_STMARTIN = st('73257001', 'Saint-Martin-de-Belleville', 1443, 45.368167, 6.5105, 'auto', { fr: 'à Saint-Martin-de-Belleville', en: 'at Saint-Martin-de-Belleville' }, { fr: 'de Saint-Martin-de-Belleville', en: 'of Saint-Martin-de-Belleville' }, 'St-Martin');

const village = (o, nivo, auto, ava, avaMassif) => ({ ...o, nivo, auto, stations: [nivo, auto], ava, avaMassif });
export const RESORTS = {
  valmorel: village({
    id: 'valmorel', name: 'Valmorel', app: 'Valmorel Météo',
    at: { fr: 'à Valmorel', en: 'at Valmorel' }, of: { fr: 'de Valmorel', en: 'of Valmorel' },
    // resort centre at the foot of the Pierrafort gondola (IGN "le Pierrefort", RGE ALTI 1,380 m). Top: Mottet
    // chairlift (BD TOPO 2,406 m; IGN Col du Mottet 2,375 m).
    lat: 45.4591, lon: 6.4437, elev: 1380,
    base: { z: 1380, name: 'Valmorel' },
    top: { z: 2406, at: [45.4300, 6.4266], name: 'Col du Mottet', short: 'Col du Mottet' },
    low: { z: 1300, name: 'Doucy-Combelouvière' },
    levels: [
      { z: 1300, fr: 'Combelouvière', en: 'Combelouvière' },
      { z: 1380, fr: 'Valmorel', en: 'Valmorel' },
      { z: 1830, fr: 'Pierrafort', en: 'Pierrafort' },
      { z: 2406, fr: 'Col du Mottet', en: 'Col du Mottet' },
    ],
    map: { center: [6.4350, 45.4550], zoom: 12.5 },
    resortPage: { fr: 'https://www.valmorel.com/pistes-et-enneigement/', en: 'https://www.valmorel.com/en/' },
    camsPage: 'https://www.valmorel.com/webcams/',
    // no Lumiplan bulletin found (Valmorel uses Skiplan): no resort report on this page
    dataDir: '',
  }, NIVO_VALMOREL, AUTO_STMARTIN, VANOISE, 'Vanoise'),
  'saint-francois-longchamp': village({
    id: 'saint-francois-longchamp', name: 'Saint-François-Longchamp', short: 'St-François-Longchamp', app: 'St-François Météo',
    at: { fr: 'à Saint-François-Longchamp', en: 'at Saint-François-Longchamp' }, of: { fr: 'de Saint-François-Longchamp', en: 'of Saint-François-Longchamp' },
    // Saint-François-Longchamp 1650, resort centre (IGN, tourist office, RGE ALTI 1,597 m; "Station 1,650 m" in the
    // bulletin). Top: Lauzière chairlift (BD TOPO 2,523 m; "Altitude 2,550 m" in the bulletin).
    lat: 45.4179, lon: 6.3639, elev: 1600,
    base: { z: 1600, name: 'Saint-François-Longchamp' },
    top: { z: 2523, at: [45.4440, 6.3586], name: 'La Lauzière', short: 'Lauzière' },
    low: { z: 1415, name: 'Saint-François 1450' },
    levels: [
      { z: 1415, fr: 'Saint-François 1450', en: 'Saint-François 1450' },
      { z: 1600, fr: 'Longchamp', en: 'Longchamp' },
      { z: 1994, fr: 'Col de la Madeleine', en: 'Col de la Madeleine' },
      { z: 2523, fr: 'La Lauzière', en: 'La Lauzière' },
    ],
    map: { center: [6.3800, 45.4200], zoom: 12.6 },
    resortPage: { fr: 'https://stfrancois.labellemontagne.com/fr/hiver/infos-station/ouverture-des-pistes/', en: 'https://www.saintfrancoislongchamp.com/en/' },
    camsPage: 'https://stfrancois.labellemontagne.com/fr/webcams/',
    report: { source: 'lumiplan', station: 'saint-francois-longchamp' },
    dataDir: 'saint-francois-longchamp/',
  }, NIVO_SFL, AUTO_STMARTIN, MAURIENNE, 'Maurienne'),
};

export const COMMON = {
  // the domain's default stations (each village names its own above)
  nivo: NIVO_VALMOREL, auto: AUTO_STMARTIN,
  stations: [NIVO_VALMOREL, AUTO_STMARTIN],
  // Météo-France stations measuring snow depth in and around the domain, used to calibrate the snow-on-the-ground
  // map; slope (°) and aspect (direction faced, ° from N) from IGN RGE ALTI over ±50 m
  snowStations: [
    { id: '73024400', name: 'Valmorel', elev: 1333, lat: 45.461833, lon: 6.445167, manual: true, slope: 9, aspect: 70 },
    { id: '73235400', name: 'Saint-François-Longchamp', elev: 1595, lat: 45.417833, lon: 6.3635, manual: true, slope: 7, aspect: 221 },
    { id: '73257001', name: 'Saint-Martin-de-Belleville', elev: 1443, lat: 45.368167, lon: 6.5105, slope: 17, aspect: 225 },
    { id: '73257400', name: 'Les Menuires', elev: 1800, lat: 45.323333, lon: 6.541667, manual: true, slope: 9, aspect: 277 },
    { id: '73015400', name: 'Méribel-Mottaret', elev: 1700, lat: 45.371667, lon: 6.583333, manual: true, slope: 16, aspect: 251 },
    { id: '73318400', name: 'Le Corbier', elev: 1585, lat: 45.243333, lon: 6.266667, manual: true, slope: 10, aspect: 75 },
  ],
  bounds: [[6.20, 45.30], [6.58, 45.58]],
  // map labels (IGN geocoder positions, RGE ALTI elevations; lift tops from BD TOPO)
  places: [
    { name: 'Valmorel', lat: 45.4591, lon: 6.4437, z: 1380, kind: 'village' },
    { name: 'Doucy', lat: 45.5022, lon: 6.4703, z: 962, kind: 'hamlet' },
    { name: 'Combelouvière', lat: 45.4977, lon: 6.4531, z: 1295, kind: 'hamlet' },
    { name: 'Les Avanchers', lat: 45.4772, lon: 6.4553, z: 1096, kind: 'hamlet' },
    { name: 'Celliers', lat: 45.4785, lon: 6.4195, z: 1282, kind: 'hamlet' },
    { name: 'Saint-François-Longchamp', lat: 45.4179, lon: 6.3639, z: 1597, kind: 'village' },
    { name: 'Saint-François 1450', lat: 45.4102, lon: 6.3481, z: 1415, kind: 'hamlet' },
    { name: 'Montaimont', lat: 45.3728, lon: 6.3449, z: 1115, kind: 'hamlet' },
    { name: 'Col de la Madeleine', lat: 45.4349, lon: 6.3755, z: 1994, kind: 'peak' },
    { name: 'Col du Mottet', lat: 45.4300, lon: 6.4266, z: 2375, kind: 'peak' },
    { name: 'Pointe du Mottet', lat: 45.4295, lon: 6.4149, z: 2561, kind: 'peak' },
    { name: 'Le Cheval Noir', lat: 45.4221, lon: 6.4136, z: 2807, kind: 'peak' },
    { name: 'Crève-Tête', lat: 45.4507, lon: 6.4675, z: 2338, kind: 'peak' },
    { name: 'La Lauzière', lat: 45.4440, lon: 6.3586, z: 2523, kind: 'peak' },
  ],
};

// Tabular API resources of Météo-France hourly data for département 73 (data.gouv.fr)
export const MF = {
  latest: '7c18ae09-a2bb-49f5-9f0d-990bc8df78ef', // HOR_departement_73_periode_2025-2026
  previous: '10fcc3fa-d8cf-4b5d-bdda-e758939defdf', // HOR_departement_73_periode_2020-2024
};

// Webcams. Trinum / Webcam-hd stills (Valmorel) are overwritten in place; `link` opens their viewer. Skaping
// panoramas: a still every `step` minutes (Paris time, at minute `offset`) in the public archive (`path`); `page`
// (Skaping viewer) opens as the live view. Checked on 8 Dec 2026. Left out: Valmorel's Doucy-Combelouvière and
// Sommet Combelouvière stills (last updated July and May 2026) and Saint-François' Viewsurf cameras (no public still).
const SK = 'https://www.skaping.com/';
const TRINUM = 'https://www.trinum.com/ibox/ftpcam/';
const VIEWER = 'https://app.webcam-hd.com/';
const MOTTET = { id: 'mottet', page: `${SK}valmorel/col-du-mottet`, path: 'valmorel/col-du-motet', step: 15, offset: 0, fr: 'Col du Mottet', en: 'Col du Mottet', subFr: 'Haut de Valmorel · 2 400 m', subEn: 'Top of Valmorel · 2,400 m' };
const LANCHETTES = { id: 'lanchettes', still: `${TRINUM}valmorel_lanchettes.jpg`, link: `${VIEWER}valmorel/lanchettes`, fr: 'Sommet des Lanchettes', en: 'Lanchettes summit', subFr: 'Valmorel · sur les pistes', subEn: 'Valmorel · on the slopes' };
const VALMOREL_CAMS = [
  { id: 'village', still: `${TRINUM}valmorel_village.jpg`, link: `${VIEWER}valmorel/village`, fr: 'Village', en: 'Village', subFr: 'Valmorel · 1 400 m', subEn: 'Valmorel · 1,400 m' },
  { id: 'planchamp', page: `${SK}valmorel/planchamp`, path: 'valmorel/planchamp', step: 10, offset: 0, fr: 'Planchamp', en: 'Planchamp', subFr: 'Valmorel', subEn: 'Valmorel' },
  { id: 'biollene', still: `${TRINUM}valmorel_biollene.jpg`, link: `${VIEWER}valmorel/biollene`, fr: 'Biollène', en: 'Biollène', subFr: 'Valmorel · sur les pistes', subEn: 'Valmorel · on the slopes' },
  LANCHETTES,
  MOTTET,
];
const SFL_CAMS = [
  { id: 'frene', page: `${SK}saint-francois-longchamp/le-frene`, path: 'saint-francois-longchamp/le-mollaret', step: 30, offset: 0, fr: 'Le Frêne', en: 'Le Frêne', subFr: 'Saint-François-Longchamp', subEn: 'Saint-François-Longchamp' },
  MOTTET,
  LANCHETTES,
];
export const cams = id => (id === 'saint-francois-longchamp' ? SFL_CAMS : VALMOREL_CAMS);
