// Orcières Merlette 1850 (Champsaur, Hautes-Alpes): one village, which is also its own domain (/orcieres-merlette/,
// /orcieres-merlette/pistes/). Positions and elevations: IGN (geocoder, RGE ALTI, BD TOPO lifts with their 3D line);
// stations: Météo-France hourly data of département 05 (8 Dec 2026).
export const DOMAIN = { id: 'orcieres-merlette', name: 'Orcières Merlette', region: { fr: 'Champsaur, Hautes-Alpes', en: 'Champsaur, Hautes-Alpes' },
  at: { fr: 'à Orcières Merlette', en: 'at Orcières Merlette' }, of: { fr: 'd’Orcières Merlette', en: 'of Orcières Merlette' }, mapLabel: 'Relief d’Orcières Merlette',
  credits: { fr: 'Webcams <a href="https://www.orcieres.com/live/webcams/" target="_blank" rel="noopener">Orcières</a> (Skaping, Trinum / Webcam-hd)',
    en: 'Webcams <a href="https://www.orcieres.com/live/webcams/" target="_blank" rel="noopener">Orcières</a> (Skaping, Trinum / Webcam-hd)' },
  // ---- the box of the domain (lon/lat): map, IGN vectors, OpenStreetMap runs, Sentinel-2 snow ----
  // Lifts span 44.697-44.735 N, 6.303-6.352 E (IGN BD TOPO). The south edge (44.685) leaves out the three small lifts
  // at Le Louret (44.666-44.678 N, 6.276-6.288 E, 1,465-2,003 m, 4 km west of Merlette; not linked to Merlette on
  // skis; which resort runs them was not checked).
  bbox: { s: 44.685, w: 6.28, n: 44.75, e: 6.37 },
  snowAoi: [6.280, 44.685, 6.370, 44.750],
  // no resort report: orcieres.com shows a Digisnow widget (no scraper), and no Lumiplan bulletin answers for orcieres,
  // Orcieres, orcieres-merlette, orcieres-merlette-1850, orcieres1850, orcieres-1850, merlette, orcieres-ski (8 Dec 2026)
  // ---- runs pipeline (scripts/pistes/) ----
  runs: {
    KEEP: {},
    OTHER_AREAS: /louret|saint-l[ée]ger|ancelle|chaillol/i,
    EXCLUDE_NAMES: /^$/,
    // Sectors ("resorts" in the code): a run belongs to the sector whose reference point is nearest to the run's
    // bottom half. `village` = the bottom station used for "top to village" routes (IGN BD TOPO lift bottoms).
    RESORTS: [
      { id: 'merlette', name: 'Merlette', ref: [6.322, 44.701], village: [6.3228, 44.6977] },
      { id: 'drouvet', name: 'Le Drouvet', ref: [6.314, 44.712], village: [6.3228, 44.6977] },
      { id: 'rocherousse', name: 'Rocherousse – Estaris', ref: [6.338, 44.722], village: [6.3258, 44.6972] },
    ],
    // official run list: none. orcieres.com shows a Digisnow map; no lumiplay.link map answers for Orcieres, orcieres,
    // Orcieres-Merlette, orcieres-merlette, Orcieres-Merlette-1850, orcieres-merlette-1850, Orcieres-1850, orcieres1850,
    // OrcieresMerlette (8 Dec 2026).
    OFFICIAL: null, // no Lumiplan interactive map for this area: OpenStreetMap alone
    MELT_POINT: [6.325, 44.71],
  },
  // ---- runs app (assets/pistes/): opening view, official map, texts. `unit`: 'sector' or 'resort' (villages) ----
  runsApp: {
    unit: 'sector', center: [6.328, 44.715], zoom: 12.8,
    official: { open: 'https://www.orcieres.com/live/ouvertures-station/', url: 'https://www.orcieres.com/activites/hiver/ski/domaine-skiable/plan-des-pistes/', host: 'orcieres.com', of: { fr: 'd’Orcières Merlette', en: 'Orcières Merlette' } },
    short: { rocherousse: 'Rocherousse' },
    kicker: { fr: 'Orcières Merlette en chiffres', en: 'Orcières Merlette in numbers' },
    lead: { fr: 'Longueur, dénivelé, pente, soleil, neige : chaque piste d’Orcières Merlette, du front de neige au Drouvet et aux Estaris, calculée à partir du relief LiDAR de l’IGN et de la carte OpenStreetMap. Touchez une piste sur la carte pour ouvrir sa fiche.',
      en: 'Length, drop, slope, sun, snow: every run of Orcières Merlette, from the snow front to the Drouvet and the Estaris, computed from the IGN LiDAR terrain and the OpenStreetMap map. Tap a run on the map to open its card.' },
    unitsNote: { fr: 'Merlette, le Drouvet et Rocherousse', en: 'Merlette, Le Drouvet and Rocherousse' },
    weather: { fr: 'Neige & météo à Orcières Merlette', en: 'Snow & weather at Orcières Merlette' },
    calib: { fr: 'calée sur Les Sybelles (même méthode)', en: 'calibrated on Les Sybelles (same method)' },
  },
};

// Météo-France stations (département 05). nivo: Orcières Nivose (2,280 m, on the Rocherousse plateau of the ski area;
// automatic, hourly temperature and snow depth all year, no precipitation; there is no manual snow station at Merlette).
// auto: Saint-Jean-Saint-Nicolas (1,210 m, 10 km south-west in the Drac valley), the nearest automatic station with
// temperature, precipitation and snow depth (Ancelle, 1,354 m, has no snow depth).
const st = (id, name, elev, lat, lon, kind, at, of, short, km) => ({ id, name, short: short || name, elev, lat, lon, kind, at, of, ...(km ? { km } : {}) });
const NIVO = st('05096404', 'Orcières (Nivose)', 2280, 44.719, 6.333667, 'nivo', { fr: 'à la Nivose d’Orcières', en: 'at the Orcières Nivose' }, { fr: 'de la Nivose d’Orcières', en: 'of the Orcières Nivose' }, 'Orcières Nivose');
const AUTO = st('05145002', 'Saint-Jean-Saint-Nicolas', 1210, 44.670833, 6.209833, 'auto', { fr: 'à Saint-Jean-Saint-Nicolas', en: 'at Saint-Jean-Saint-Nicolas' }, { fr: 'de Saint-Jean-Saint-Nicolas', en: 'of Saint-Jean-Saint-Nicolas' }, 'St-Jean-St-Nicolas', 10);

export const RESORTS = {
  'orcieres-merlette': {
    id: 'orcieres-merlette', name: 'Orcières Merlette', app: 'Orcières Météo',
    at: { fr: 'à Orcières Merlette', en: 'at Orcières Merlette' }, of: { fr: 'd’Orcières Merlette', en: 'of Orcières Merlette' },
    region: { fr: 'Champsaur, Hautes-Alpes', en: 'Champsaur, Hautes-Alpes' },
    nivo: NIVO, auto: AUTO, stations: [NIVO, AUTO],
    // front de neige at the bottom of the Drouvet 1 and Rocherousse télémix (RGE ALTI 1,847 m; BD TOPO lift bottoms
    // 1,835-1,856 m; "1850" in the resort's name). top: top of the Gnourou chairlift, 2,733 m (IGN BD TOPO; the
    // resort's own top figure was not checked)
    lat: 44.6975, lon: 6.3245, elev: 1850,
    base: { z: 1850, name: 'Orcières Merlette' },
    top: { z: 2733, at: [44.7344, 6.3519], name: 'Gnourou', short: 'Gnourou' },
    low: { z: 1442, name: 'Orcières' }, // the village of Orcières (IGN geocoder, RGE ALTI)
    levels: [
      { z: 1850, fr: 'Orcières Merlette', en: 'Orcières Merlette' },
      { z: 2103, fr: 'Gare du Drouvet', en: 'Drouvet mid-station' }, // top of Drouvet 1 (BD TOPO)
      { z: 2296, fr: 'Plateau de Rocherousse', en: 'Rocherousse plateau' }, // top of the Rocherousse télémix (BD TOPO)
      { z: 2649, fr: 'Sommet du Drouvet', en: 'Drouvet summit' }, // top of Drouvet 2 (BD TOPO)
      { z: 2733, fr: 'Gnourou', en: 'Gnourou' },
    ],
    map: { center: [6.3280, 44.7150], zoom: 12.9 },
    resortPage: { fr: 'https://www.orcieres.com/', en: 'https://www.orcieres.com/en/' },
    camsPage: 'https://www.orcieres.com/live/webcams/',
    // Météo-France avalanche bulletin (BERA): massif Champsaur (Orcières lies in the upper Drac valley, Champsaur)
    ava: { fr: 'massif du Champsaur', en: 'Champsaur massif', pick: 'Champsaur', url: 'https://meteofrance.com/meteo-montagne/champsaur' },
    avaMassif: 'Champsaur',
    dataDir: '',
  },
};

export const COMMON = {
  nivo: NIVO, auto: AUTO,
  stations: [NIVO, AUTO],
  // Météo-France stations measuring snow depth in and around the domain, used to calibrate the snow-on-the-ground map;
  // slope (°) and aspect (direction faced, ° from N) from IGN RGE ALTI over ±50 m
  snowStations: [
    { id: '05096404', name: 'Orcières (Nivose)', elev: 2280, lat: 44.719, lon: 6.333667, slope: 3, aspect: 216 },
    { id: '05145002', name: 'Saint-Jean-Saint-Nicolas', elev: 1210, lat: 44.670833, lon: 6.209833, slope: 9, aspect: 186 },
    { id: '05064403', name: 'Les Portes-en-Valgaudemar', elev: 1270, lat: 44.81, lon: 6.195333, manual: true, slope: 18, aspect: 93 },
    { id: '05114402', name: 'Réallon', elev: 1716, lat: 44.579333, lon: 6.352333, manual: true, slope: 12, aspect: 48 },
    { id: '05110400', name: 'Puy-Saint-Vincent', elev: 1680, lat: 44.818, lon: 6.485833, manual: true, slope: 14, aspect: 8 },
    { id: '05101001', name: 'Pelvoux', elev: 1270, lat: 44.866833, lon: 6.486667, slope: 2, aspect: 66 },
    { id: '05139405', name: 'SuperDévoluy', elev: 1915, lat: 44.6655, lon: 5.906667, manual: true, slope: 6, aspect: 26 },
  ],
  bounds: [[6.15, 44.60], [6.50, 44.82]],
  // map labels (IGN geocoder positions, RGE ALTI elevations)
  places: [
    { name: 'Orcières Merlette', lat: 44.6949, lon: 6.3228, z: 1766, kind: 'village' },
    { name: 'Orcières', lat: 44.6855, lon: 6.3267, z: 1442, kind: 'hamlet' },
    { name: 'Prapic', lat: 44.6933, lon: 6.3699, z: 1559, kind: 'hamlet' },
    { name: 'Roche Rousse', lat: 44.7202, lon: 6.3277, z: 2355, kind: 'peak' },
    { name: 'Sommet du Drouvet', lat: 44.7213, lon: 6.3175, z: 2636, kind: 'peak' },
  ],
};

// Tabular API resources of Météo-France hourly data for département 05 (data.gouv.fr)
export const MF = {
  latest: '053768ac-e0ce-4305-8d4a-c6d043ed5525', // HOR_departement_05_periode_2025-2026
  previous: '75e05a20-891b-457d-9f9d-958642494517', // HOR_departement_05_periode_2020-2024
};

// Webcams listed on orcieres.com. Skaping panoramas: a still every `step` minutes (Paris time, at minute `offset`) in the
// public archive (`path`); they have no public Skaping viewer page, so `link` opens the resort's webcam page. Trinum
// stills are overwritten in place; `link` opens their Webcam-hd viewer. All probed HTTP 200 on 8 Dec 2026 (Skaping
// captures every 30 min at :01-:02 / :31-:32). Left out: Base de loisirs (1,300 m, the lake leisure park, not skiing).
const ORC = 'https://www.orcieres.com/live/webcams/';
const TRINUM = 'https://www.trinum.com/ibox/ftpcam/';
const VIEWER = 'https://app.webcam-hd.com/';
const CAMS = [
  { id: 'rocherousse', path: 'orcieres/plateau-de-roche-rousse', step: 30, offset: 2, link: ORC, fr: 'Plateau de Rocherousse', en: 'Rocherousse plateau', subFr: 'Orcières · 2 280 m', subEn: 'Orcières · 2,280 m' },
  { id: 'favue', path: 'ocieres/2/panorama', step: 30, offset: 1, link: ORC, fr: 'La Favue', en: 'La Favue', subFr: 'Orcières Merlette', subEn: 'Orcières Merlette' },
  { id: 'front', still: `${TRINUM}Orcieres_Front.jpg`, link: `${VIEWER}orcieres-1850/front-de-neige`, fr: 'Front de neige', en: 'Snow front', subFr: 'Orcières Merlette · 1 850 m', subEn: 'Orcières Merlette · 1,850 m' },
  { id: 'drouvet', still: `${TRINUM}orcieres-croze.jpg`, link: `${VIEWER}orcieres-1850/le-drouvet`, fr: 'Sommet du Drouvet', en: 'Drouvet summit', subFr: 'Orcières · 2 650 m', subEn: 'Orcières · 2,650 m' },
  { id: 'estaris', still: `${TRINUM}orcieres_1850_sommet-estaris.jpg`, link: `${VIEWER}orcieres-1850/sommet-estaris`, fr: 'Sommet des Estaris', en: 'Top of the Estaris', subFr: 'Orcières · 2 600 m', subEn: 'Orcières · 2,600 m' },
];
export const cams = () => CAMS;
