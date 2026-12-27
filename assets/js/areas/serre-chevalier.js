// Serre Chevalier Vallée (Briançonnais, Hautes-Alpes): four villages with their own weather page (/briancon/,
// /chantemerle/, /villeneuve-la-salle/, /le-monetier-les-bains/), one shared runs section (/serre-chevalier/pistes/).
// Shared data in serre-chevalier/data/; per-village files (climate.json, bulletin.json) in serre-chevalier/data/<dataDir>.
// One Lumiplan bulletin for the whole valley (DOMAIN.report). Positions and elevations: IGN (geocoder, RGE ALTI, BD TOPO
// lifts "transport_par_cable" with their 3D line); stations: Météo-France hourly data of département 05 (8 Dec 2026).
export const DOMAIN = { id: 'serre-chevalier', name: 'Serre Chevalier', region: { fr: 'Briançonnais, Hautes-Alpes', en: 'Briançonnais, Hautes-Alpes' },
  at: { fr: 'à Serre Chevalier', en: 'at Serre Chevalier' }, of: { fr: 'de Serre Chevalier', en: 'of Serre Chevalier' }, mapLabel: 'Relief de Serre Chevalier',
  credits: { fr: 'Webcams <a href="https://www.serre-chevalier.com/fr/domaine-skiable/webcam-live-serre-chevalier-briancon" target="_blank" rel="noopener">Serre Chevalier</a> (Skaping) · bulletin de la station Lumiplan',
    en: 'Webcams <a href="https://www.serre-chevalier.com/fr/domaine-skiable/webcam-live-serre-chevalier-briancon" target="_blank" rel="noopener">Serre Chevalier</a> (Skaping) · resort report Lumiplan' },
  // ---- the box of the domain (lon/lat): map, IGN vectors, OpenStreetMap runs, Sentinel-2 snow ----
  // Briançon (east) to Le Monêtier-les-Bains (north-west); lifts span 44.894-44.971 N, 6.489-6.630 E (IGN BD TOPO)
  bbox: { s: 44.87, w: 6.46, n: 45.00, e: 6.66 },
  snowAoi: [6.460, 44.870, 6.660, 45.000],
  // resort snow report (data/resort.json): one Lumiplan bulletin for the valley (points "Station" 1,400 m,
  // "Altitude" 2,100 m, "Sommet" 2,800 m). It shows no avalanche danger level (8 Dec 2026).
  report: { source: 'lumiplan', station: 'serre-chevalier' },
  // ---- runs pipeline (scripts/pistes/) ----
  runs: {
    // No other ski area inside the box (Puy-Saint-Vincent is south of it, Montgenèvre east of it).
    KEEP: {},
    OTHER_AREAS: /montgen[eè]vre|puy.saint.vincent|via lattea/i,
    EXCLUDE_NAMES: /^$/,
    // Resorts: a run belongs to the resort whose reference point is nearest to the run's bottom half.
    // `village` = the front de neige (bottom of the village's main lift, IGN BD TOPO) used for "top to village" routes.
    RESORTS: [
      { id: 'briancon', name: 'Briançon', ref: [6.595, 44.902], village: [6.6297, 44.8968] },
      { id: 'chantemerle', name: 'Chantemerle', ref: [6.565, 44.917], village: [6.5873, 44.9329] },
      { id: 'villeneuve', name: 'Villeneuve', ref: [6.535, 44.928], village: [6.5642, 44.9428] },
      { id: 'monetier', name: 'Le Monêtier-les-Bains', ref: [6.502, 44.950], village: [6.5092, 44.9711] },
    ],
    // official run list: none found. Serre Chevalier's interactive map is a Digisnow one
    // (serre-chevalier.digisnow.app), not Lumiplan; no lumiplay.link map answers for Serre-Chevalier, serre-chevalier,
    // SerreChevalier, Serre-Chevalier-Vallee, serrechevalier, serre-chevalier-briancon (8 Dec 2026). Placeholder below:
    // fetch-official.mjs will warn and keep nothing until a source is chosen.
    OFFICIAL: null, // no Lumiplan interactive map for this area (checked 8 Dec 2026; the resort's own map is not Lumiplan): OpenStreetMap alone
    MELT_POINT: [6.55, 44.92],
  },
  // ---- runs app (assets/pistes/): opening view, official map, texts. `unit`: 'sector' or 'resort' (villages) ----
  runsApp: {
    unit: 'resort', center: [6.56, 44.93], zoom: 11.8,
    official: { open: 'https://www.serre-chevalier.com/fr/domaine-skiable/plan-pistes-interactif', url: 'https://www.serre-chevalier.com/fr/domaine-skiable/plan-pistes-interactif', host: 'serre-chevalier.com', of: { fr: 'de Serre Chevalier', en: 'Serre Chevalier' } },
    short: { monetier: 'Le Monêtier' },
    kicker: { fr: 'Serre Chevalier en chiffres', en: 'Serre Chevalier in numbers' },
    lead: { fr: 'Longueur, dénivelé, pente, soleil, neige : chaque piste de Serre Chevalier, de Briançon au Monêtier-les-Bains, calculée à partir du relief LiDAR de l’IGN et de la carte OpenStreetMap. Touchez une piste sur la carte pour ouvrir sa fiche.',
      en: 'Length, drop, slope, sun, snow: every run of Serre Chevalier, from Briançon to Le Monêtier-les-Bains, computed from the IGN LiDAR terrain and the OpenStreetMap map. Tap a run on the map to open its card.' },
    unitsNote: { fr: 'reliées skis aux pieds', en: 'linked on skis' },
    weather: { fr: 'Neige & météo à Serre Chevalier', en: 'Snow & weather at Serre Chevalier' },
    calib: { fr: 'calée sur Les Sybelles (même méthode)', en: 'calibrated on Les Sybelles (same method)' },
  },
};

// Météo-France avalanche bulletin (BERA): Serre Chevalier is in massif Pelvoux (OPP16, meteofrance.com resort page);
// the Lumiplan bulletin does not relay the danger level.
const PELVOUX = { fr: 'massif du Pelvoux', en: 'Pelvoux massif', pick: 'Pelvoux', url: 'https://meteofrance.com/meteo-montagne/pelvoux' };

// Météo-France stations (département 05). nivo: manual snow observations in the ski season: Chantemerle (on Serre
// Ratier, 1,905 m) and Le Monêtier (2,185 m, Bachas sector). auto: hourly stations (temperature, precipitation,
// snow depth), all year: Villar-Saint-Pancrace (1,310 m, 2 km from Briançon; the valley has no automatic station of its
// own) and, for Le Monêtier, Villar-d'Arène (1,665 m, 13 km, over the Col du Lautaret in the Romanche valley; nearer
// than Villar-Saint-Pancrace, 14 km).
const st = (id, name, elev, lat, lon, kind, at, of, short, km) => ({ id, name, short: short || name, elev, lat, lon, kind, at, of, ...(km ? { km } : {}) });
const NIVO_CHANTEMERLE = st('05133400', 'Chantemerle', 1905, 44.9245, 6.571333, 'nivo', { fr: 'à Chantemerle', en: 'at Chantemerle' }, { fr: 'de Chantemerle', en: 'of Chantemerle' });
const NIVO_MONETIER = st('05079400', 'Le Monêtier-les-Bains', 2185, 44.949833, 6.501, 'nivo', { fr: 'au Monêtier-les-Bains', en: 'at Le Monêtier-les-Bains' }, { fr: 'du Monêtier-les-Bains', en: 'of Le Monêtier-les-Bains' }, 'Le Monêtier');
const AUTO_VSP = st('05183001', 'Villar-Saint-Pancrace', 1310, 44.880333, 6.640333, 'auto', { fr: 'à Villar-Saint-Pancrace', en: 'at Villar-Saint-Pancrace' }, { fr: 'de Villar-Saint-Pancrace', en: 'of Villar-Saint-Pancrace' }, 'Villar-St-Pancrace');
const AUTO_VDA = st('05181002', "Villar-d'Arène", 1665, 45.030833, 6.361667, 'auto', { fr: "à Villar-d'Arène", en: "at Villar-d'Arène" }, { fr: "de Villar-d'Arène", en: "of Villar-d'Arène" }, "Villar-d'Arène", 13);

const village = (o, nivo, auto) => ({ ...o, nivo, auto, stations: [nivo, auto], ava: PELVOUX, avaMassif: 'Pelvoux' });
export const RESORTS = {
  briancon: village({
    id: 'briancon', name: 'Briançon', app: 'Briançon Météo',
    at: { fr: 'à Briançon', en: 'at Briançon' }, of: { fr: 'de Briançon', en: 'of Briançon' },
    // Serre Chevalier 1200: bottom of the Prorel gondola (IGN, 1,207 m); its sector tops out at the Col du Prorel
    // (Rocher Blanc chairlift, 2,410 m, IGN BD TOPO; the col itself 2,401 m)
    lat: 44.8968, lon: 6.6297, elev: 1207,
    base: { z: 1207, name: 'Briançon' },
    top: { z: 2410, at: [44.9040, 6.5750], name: 'Col du Prorel', short: 'Prorel' },
    low: { z: 1190, name: 'Prelles' },
    levels: [
      { z: 1207, fr: 'Briançon', en: 'Briançon' },
      { z: 1630, fr: 'Pralong', en: 'Pralong' },
      { z: 2410, fr: 'Col du Prorel', en: 'Col du Prorel' },
      { z: 2770, fr: 'L’Yret', en: 'L’Yret' },
    ],
    map: { center: [6.6000, 44.9050], zoom: 12.6 },
    resortPage: { fr: 'https://www.serre-chevalier.com/fr', en: 'https://www.serre-chevalier.com/en' },
    camsPage: 'https://www.serre-chevalier.com/fr/domaine-skiable/webcam-live-serre-chevalier-briancon',
    dataDir: '',
  }, NIVO_CHANTEMERLE, AUTO_VSP),
  chantemerle: village({
    id: 'chantemerle', name: 'Chantemerle', app: 'Chantemerle Météo',
    at: { fr: 'à Chantemerle', en: 'at Chantemerle' }, of: { fr: 'de Chantemerle', en: 'of Chantemerle' },
    // Serre Chevalier 1350 (Saint-Chaffrey): bottom of the Ratier gondola (IGN, 1,357 m); top: Serre Chevalier summit
    // (cable car top 2,485 m, IGN BD TOPO; summit 2,481 m)
    lat: 44.9329, lon: 6.5873, elev: 1357,
    base: { z: 1357, name: 'Chantemerle' },
    top: { z: 2485, at: [44.9108, 6.5497], name: 'Serre Chevalier', short: 'Serre Chevalier' },
    low: { z: 1207, name: 'Briançon' },
    levels: [
      { z: 1357, fr: 'Chantemerle', en: 'Chantemerle' },
      { z: 1905, fr: 'Serre Ratier', en: 'Serre Ratier' },
      { z: 2485, fr: 'Serre Chevalier', en: 'Serre Chevalier' },
      { z: 2650, fr: 'L’Eychauda', en: 'L’Eychauda' },
    ],
    map: { center: [6.5650, 44.9200], zoom: 12.6 },
    resortPage: { fr: 'https://www.serre-chevalier.com/fr', en: 'https://www.serre-chevalier.com/en' },
    camsPage: 'https://www.serre-chevalier.com/fr/domaine-skiable/webcam-live-serre-chevalier-briancon',
    dataDir: 'chantemerle/',
  }, NIVO_CHANTEMERLE, AUTO_VSP),
  'villeneuve-la-salle': village({
    id: 'villeneuve-la-salle', name: 'Villeneuve', app: 'Villeneuve Météo',
    at: { fr: 'à Villeneuve', en: 'at Villeneuve' }, of: { fr: 'de Villeneuve', en: 'of Villeneuve' },
    // Serre Chevalier 1400 (La Salle-les-Alpes): bottom of the Aravet gondola (IGN, 1,397 m); top: L'Eychauda drag lift
    // (2,649 m, IGN BD TOPO; summit 2,654 m)
    lat: 44.9428, lon: 6.5642, elev: 1397,
    base: { z: 1397, name: 'Villeneuve' },
    top: { z: 2650, at: [44.9070, 6.5286], name: 'L’Eychauda', short: 'Eychauda' },
    low: { z: 1357, name: 'Chantemerle' },
    levels: [
      { z: 1397, fr: 'Villeneuve', en: 'Villeneuve' },
      { z: 2000, fr: 'L’Aravet', en: 'L’Aravet' },
      { z: 2510, fr: 'Col de la Cucumelle', en: 'Col de la Cucumelle' },
      { z: 2650, fr: 'L’Eychauda', en: 'L’Eychauda' },
    ],
    map: { center: [6.5400, 44.9300], zoom: 12.6 },
    resortPage: { fr: 'https://www.serre-chevalier.com/fr', en: 'https://www.serre-chevalier.com/en' },
    camsPage: 'https://www.serre-chevalier.com/fr/domaine-skiable/webcam-live-serre-chevalier-briancon',
    dataDir: 'villeneuve-la-salle/',
  }, NIVO_CHANTEMERLE, AUTO_VSP),
  'le-monetier-les-bains': village({
    id: 'le-monetier-les-bains', name: 'Le Monêtier-les-Bains', app: 'Monêtier Météo',
    at: { fr: 'au Monêtier-les-Bains', en: 'at Le Monêtier-les-Bains' }, of: { fr: 'du Monêtier-les-Bains', en: 'of Le Monêtier-les-Bains' },
    // Serre Chevalier 1500: bottom of the Bachas and Aya chairlifts (IGN, 1,465 m); top: L'Yret chairlift, the highest
    // lift-served point of the valley (2,770 m, IGN BD TOPO; "2,800 m" in the resort bulletin; Rocher de l'Yret 2,793 m)
    lat: 44.9711, lon: 6.5092, elev: 1465,
    base: { z: 1465, name: 'Le Monêtier' },
    top: { z: 2770, at: [44.9349, 6.4915], name: 'L’Yret', short: 'Yret' },
    low: { z: 1397, name: 'Villeneuve' },
    levels: [
      { z: 1465, fr: 'Le Monêtier', en: 'Le Monêtier' },
      { z: 2180, fr: 'Le Bachas', en: 'Le Bachas' },
      { z: 2450, fr: 'Col de l’Eychauda', en: 'Col de l’Eychauda' },
      { z: 2770, fr: 'L’Yret', en: 'L’Yret' },
    ],
    map: { center: [6.5050, 44.9500], zoom: 12.6 },
    resortPage: { fr: 'https://www.serre-chevalier.com/fr', en: 'https://www.serre-chevalier.com/en' },
    camsPage: 'https://www.serre-chevalier.com/fr/domaine-skiable/webcam-live-serre-chevalier-briancon',
    dataDir: 'le-monetier-les-bains/',
  }, NIVO_MONETIER, AUTO_VDA),
};

export const COMMON = {
  // the domain's default stations (each village names its own above)
  nivo: NIVO_CHANTEMERLE, auto: AUTO_VSP,
  stations: [NIVO_CHANTEMERLE, AUTO_VSP],
  // Météo-France stations measuring snow depth in and around the valley, used to calibrate the snow-on-the-ground map;
  // slope (°) and aspect (direction faced, ° from N) from IGN RGE ALTI over ±50 m
  snowStations: [
    { id: '05133400', name: 'Chantemerle', elev: 1905, lat: 44.9245, lon: 6.571333, manual: true, slope: 6, aspect: 32 },
    { id: '05079400', name: 'Le Monêtier-les-Bains', elev: 2185, lat: 44.949833, lon: 6.501, manual: true, slope: 10, aspect: 36 },
    { id: '05183001', name: 'Villar-Saint-Pancrace', elev: 1310, lat: 44.880333, lon: 6.640333, slope: 6, aspect: 262 },
    { id: '05181002', name: "Villar-d'Arène", elev: 1665, lat: 45.030833, lon: 6.361667, slope: 2, aspect: 348 },
    { id: '05079402', name: 'Galibier (Nivose)', elev: 2559, lat: 45.056833, lon: 6.377167, slope: 12, aspect: 154 },
    { id: '05101001', name: 'Pelvoux', elev: 1270, lat: 44.866833, lon: 6.486667, slope: 2, aspect: 66 },
    { id: '05110400', name: 'Puy-Saint-Vincent', elev: 1680, lat: 44.818, lon: 6.485833, manual: true, slope: 14, aspect: 8 },
    { id: '05027001', name: 'Cervières', elev: 1614, lat: 44.869333, lon: 6.7235, slope: 9, aspect: 292 },
    { id: '05085403', name: 'Montgenèvre', elev: 2134, lat: 44.938167, lon: 6.7195, manual: true, slope: 21, aspect: 149 },
  ],
  bounds: [[6.35, 44.80], [6.78, 45.07]],
  // map labels (IGN geocoder positions, RGE ALTI elevations; lift tops from IGN BD TOPO)
  places: [
    { name: 'Briançon', lat: 44.8929, lon: 6.6296, z: 1201, kind: 'village' },
    { name: 'Saint-Chaffrey', lat: 44.9292, lon: 6.6022, z: 1371, kind: 'hamlet' },
    { name: 'Chantemerle', lat: 44.9318, lon: 6.5894, z: 1355, kind: 'village' },
    { name: 'Villeneuve', lat: 44.9461, lon: 6.5633, z: 1393, kind: 'village' },
    { name: 'Le Monêtier-les-Bains', lat: 44.9753, lon: 6.5108, z: 1481, kind: 'village' },
    { name: 'Serre Ratier', lat: 44.9253, lon: 6.5701, z: 1880, kind: 'hamlet' },
    { name: 'Fréjus', lat: 44.9326, lon: 6.5374, z: 1937, kind: 'hamlet' },
    { name: 'Le Bachas', lat: 44.9508, lon: 6.4992, z: 2154, kind: 'hamlet' },
    { name: 'Col du Prorel', lat: 44.9040, lon: 6.5750, z: 2401, kind: 'peak' },
    { name: 'Sommet du Prorel', lat: 44.9052, lon: 6.5803, z: 2543, kind: 'peak' },
    { name: 'Serre Chevalier', lat: 44.9108, lon: 6.5497, z: 2481, kind: 'peak' },
    { name: 'Sommet de l’Eychauda', lat: 44.9070, lon: 6.5286, z: 2654, kind: 'peak' },
    { name: 'La Cucumelle', lat: 44.9381, lon: 6.5089, z: 2690, kind: 'peak' },
    { name: 'Rocher de l’Yret', lat: 44.9344, lon: 6.4891, z: 2793, kind: 'peak' },
  ],
};

// Tabular API resources of Météo-France hourly data for département 05 (data.gouv.fr)
export const MF = {
  latest: '053768ac-e0ce-4305-8d4a-c6d043ed5525', // HOR_departement_05_periode_2025-2026
  previous: '75e05a20-891b-457d-9f9d-958642494517', // HOR_departement_05_periode_2020-2024
};

// Webcams: Skaping panoramas listed on serre-chevalier.com. A still every `step` minutes (Paris time, at minute
// `offset`) in the public archive (path); `page` (Skaping viewer) opens as the live view. Archive probed on 8 Dec 2026
// (last capture and the earlier slots all HTTP 200). A Roundshot camera (Ratier) is left out (no fixed public still).
const SK = 'https://www.skaping.com/';
const BRIANCON = { id: 'briancon', page: `${SK}serre-chevalier/briancon`, path: 'briancon/panoramique', step: 10, offset: 0, fr: 'Briançon', en: 'Briançon', subFr: 'Panorama sur Briançon', subEn: 'Panorama over Briançon' };
const PROREL = { id: 'prorel', page: `${SK}serre-chevalier/prorel`, path: 'serre-chevalier/prorel/panoramique', step: 10, offset: 0, fr: 'Prorel', en: 'Prorel', subFr: 'Secteur Briançon', subEn: 'Briançon sector' };
const CHAFFREY = { id: 'saint-chaffrey', page: `${SK}serre-chevalier/saint-chaffrey`, path: 'saint-chaffrey/place-du-telepherique', step: 10, offset: 0, fr: 'Place du téléphérique', en: 'Cable car square', subFr: 'Chantemerle (Saint-Chaffrey)', subEn: 'Chantemerle (Saint-Chaffrey)' };
const CUCUMELLE = { id: 'cucumelle', page: `${SK}serre-chevalier/cucumelle`, path: 'serre-chevalier/cucumelle', step: 20, offset: 1, fr: 'La Cucumelle', en: 'La Cucumelle', subFr: 'Haut du domaine', subEn: 'Top of the ski area' };
const BACHAS = { id: 'bachas', page: `${SK}serrechevalier/monetier`, path: 'SerreChevalierMonetier', step: 10, offset: 0, fr: 'Le Bachas', en: 'Le Bachas', subFr: 'Le Monêtier-les-Bains', subEn: 'Le Monêtier-les-Bains' };
const LAUTARET = { id: 'lautaret', page: `${SK}serrechevalier/coldulautaret`, path: 'serre-chevalier/col-du-lautaret', step: 10, offset: 0, fr: 'Col du Lautaret', en: 'Col du Lautaret', subFr: 'Haute Guisane · 2 058 m', subEn: 'Upper Guisane · 2,058 m' };
export const cams = id => ({
  briancon: [BRIANCON, PROREL, CHAFFREY],
  chantemerle: [CHAFFREY, PROREL, CUCUMELLE, BRIANCON],
  'villeneuve-la-salle': [CUCUMELLE, CHAFFREY, BACHAS],
  'le-monetier-les-bains': [BACHAS, LAUTARET, CUCUMELLE],
}[id] || [BRIANCON, PROREL, CHAFFREY]);
