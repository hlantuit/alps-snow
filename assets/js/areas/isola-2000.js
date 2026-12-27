// Isola 2000 (Mercantour, Alpes-Maritimes): one village, which is also its own domain (/isola-2000/, /isola-2000/pistes/).
// Three sectors as in the resort's bulletin: Lombarde (north), Pélevos (south), Saint-Sauveur (west). Positions and
// elevations: IGN (geocoder, BD TOPO lifts, RGE ALTI); stations: Météo-France hourly data of département 06 (8 Dec 2026).
export const DOMAIN = { id: 'isola-2000', name: 'Isola 2000', region: { fr: 'Mercantour, Alpes-Maritimes', en: 'Mercantour, Alpes-Maritimes' },
  at: { fr: 'à Isola 2000', en: 'at Isola 2000' }, of: { fr: "d'Isola 2000", en: 'of Isola 2000' }, mapLabel: 'Relief du Mercantour',
  credits: { fr: 'Webcams <a href="https://www.stationsnicecotedazur.com/fr/webcam/isola-2000/" target="_blank" rel="noopener">Stations Nice Côte d’Azur</a> (Trinum / Webcam-hd) · bulletin de la station <a href="https://isola2000.com/bulletin-pistes/" target="_blank" rel="noopener">Lumiplan</a>',
    en: 'Webcams <a href="https://www.stationsnicecotedazur.com/fr/webcam/isola-2000/" target="_blank" rel="noopener">Stations Nice Côte d’Azur</a> (Trinum / Webcam-hd) · resort report <a href="https://isola2000.com/bulletin-pistes/" target="_blank" rel="noopener">Lumiplan</a>' },
  // ---- the box of the domain (lon/lat): map, IGN vectors, OpenStreetMap runs, Sentinel-2 snow ----
  // Mont Saint-Sauveur (south) to the Col de la Lombarde (north), Méné (west) to Tête Mercière (east). The north-east
  // corner of the box is in Italy (the border runs over the Col de la Lombarde, 2,350 m): no ski area there (Sant'Anna
  // di Vinadio is further north, outside the box), and the IGN LiDAR stops at the border.
  bbox: { s: 44.15, w: 7.10, n: 44.215, e: 7.20 },
  snowAoi: [7.100, 44.150, 7.200, 44.215], // W, S, E, N of the Sentinel-2 snow cover (default: bbox)
  // resort snow report (data/resort.json): the Lumiplan bulletin embedded on isola2000.com/informations-meteo-et-etat-des-pistes/
  report: { source: 'lumiplan', station: 'isola-2000' },
  // ---- runs pipeline (scripts/pistes/) ----
  runs: {
    KEEP: {},
    OTHER_AREAS: /vinadio|sant.anna|auron/i,
    EXCLUDE_NAMES: /^$/,
    // Sectors (the bulletin's Lombarde, Pélevos, Saint Sauveur): a run belongs to the sector whose reference point is
    // nearest to the run's bottom half. `village` = the bottom station used for "top to village" routes (IGN BD TOPO
    // lift ends): the front de neige, and for Saint-Sauveur the bottom of the Valette chairlift (1,856 m).
    RESORTS: [
      { id: 'lombarde', name: 'Lombarde', ref: [7.157, 44.195], village: [7.1565, 44.1853] },
      { id: 'pelevos', name: 'Pélevos', ref: [7.158, 44.178], village: [7.1565, 44.1853] },
      { id: 'saint-sauveur', name: 'Saint-Sauveur', ref: [7.132, 44.182], village: [7.1365, 44.1910] },
    ],
    // UNCERTAIN: no Lumiplan interactive map found for Isola 2000 (names Isola-2000, isola-2000, Isola2000, isola2000,
    // Isola, isola, ISOLA-2000, Isola_2000: NOT_FOUND, 8 Dec 2026); isola2000.com embeds only the bulletin.
    // 'isola-2000' is a placeholder; the bulletin lists 45 runs, min = ~70 %.
    OFFICIAL: null, // no Lumiplan interactive map exists for Isola 2000 (checked 8 Dec 2026): OpenStreetMap alone
    MELT_POINT: [7.15, 44.185],
  },
  // ---- runs app (assets/pistes/): opening view, official map, texts. `unit`: 'sector' or 'resort' (villages) ----
  runsApp: {
    unit: 'sector', center: [7.148, 44.185], zoom: 12.9,
    official: { url: 'https://isola2000.com/domaine-skiable/', host: 'isola2000.com', of: { fr: "d'Isola 2000", en: 'Isola 2000' } },
    kicker: { fr: 'Isola 2000 en chiffres', en: 'Isola 2000 in numbers' },
    lead: { fr: 'Longueur, dénivelé, pente, soleil, neige : chaque piste d’Isola 2000, de la Lombarde à Saint-Sauveur, calculée à partir du relief LiDAR de l’IGN et de la carte OpenStreetMap. Touchez une piste sur la carte pour ouvrir sa fiche.',
      en: 'Length, drop, slope, sun, snow: every run of Isola 2000, from La Lombarde to Saint-Sauveur, computed from the IGN LiDAR terrain and the OpenStreetMap map. Tap a run on the map to open its card.' },
    unitsNote: { fr: 'Lombarde, Pélevos et Saint-Sauveur', en: 'Lombarde, Pélevos and Saint-Sauveur' },
    weather: { fr: 'Neige & météo à Isola 2000', en: 'Snow & weather at Isola 2000' },
    calib: { fr: 'calée sur Les Sybelles (même méthode)', en: 'calibrated on Les Sybelles (same method)' },
  },
};

// Météo-France stations (département 06), both at the foot of the Mercantour gondola (Météo-France lists the same
// position for the two). nivo: manual snow observations (06 UTC) in the ski season (none yet on 8 Dec 2026; 140 cm on
// 15 Feb 2026). auto: hourly temperature, precipitation and snow depth, all year (22 cm on 8 Dec 2026).
const NIVO = { id: '06073405', name: 'Isola 2000', short: 'Isola 2000', elev: 1912, lat: 44.1895, lon: 7.149, kind: 'nivo',
  at: { fr: 'à Isola 2000', en: 'at Isola 2000' }, of: { fr: "d'Isola 2000", en: 'of Isola 2000' } };
const AUTO = { id: '06073005', name: 'Isola 2000', short: 'Isola 2000', elev: 1912, lat: 44.1895, lon: 7.149, km: 0, kind: 'auto',
  at: { fr: 'à Isola 2000', en: 'at Isola 2000' }, of: { fr: "d'Isola 2000", en: 'of Isola 2000' } };

export const RESORTS = {
  'isola-2000': {
    id: 'isola-2000', name: 'Isola 2000', app: 'Isola 2000 Météo',
    at: { fr: 'à Isola 2000', en: 'at Isola 2000' }, of: { fr: "d'Isola 2000", en: 'of Isola 2000' },
    region: { fr: 'Mercantour, Alpes-Maritimes', en: 'Mercantour, Alpes-Maritimes' },
    // Resort centre / front de neige (IGN geocoder "Isola 2000", RGE ALTI 2,008 m; "2,000 m" in the bulletin)
    lat: 44.1861, lon: 7.1589, elev: 2010,
    base: { z: 2010, name: 'Isola 2000' },
    // Highest lift-served point: top of the Sistron chairlift by the Cime de Sistron (IGN summit, RGE ALTI 2,600 m;
    // 2,603 m in the Lumiplan bulletin)
    top: { z: 2600, at: [44.1733, 7.1244], name: 'Cime de Sistron', short: 'Sistron' },
    // lowest lift: bottom of the Méné chairlift (IGN BD TOPO, 1,833 m)
    low: { z: 1830, name: 'Méné' },
    levels: [
      { z: 1830, fr: 'Méné', en: 'Méné' },
      { z: 2010, fr: 'Isola 2000', en: 'Isola 2000' },
      { z: 2350, fr: 'Col de la Lombarde', en: 'Col de la Lombarde' },
      { z: 2600, fr: 'Cime de Sistron', en: 'Cime de Sistron' },
    ],
    // the whole lift-served area, Saint-Sauveur (west) to Grande Combe (east)
    map: { center: [7.148, 44.185], zoom: 12.9 },
    resortPage: { fr: 'https://isola2000.com/', en: 'https://isola2000.com/' },
    camsPage: 'https://www.stationsnicecotedazur.com/fr/webcam/isola-2000/',
    // Météo-France avalanche bulletin (BERA): Isola 2000 is in massif Mercantour (OPP23,
    // meteofrance.com/meteo-montagne/isola/060731); the danger level is relayed by the Lumiplan bulletin
    ava: { fr: 'massif du Mercantour', en: 'Mercantour massif', pick: 'Mercantour', url: 'https://meteofrance.com/meteo-montagne/mercantour' },
    avaMassif: 'Mercantour',
    dataDir: '',
  },
};

export const COMMON = {
  nivo: NIVO, auto: AUTO,
  stations: [NIVO, AUTO],
  // Météo-France stations measuring snow depth in and around the upper Tinée (within ~20 km), used to calibrate the
  // snow-on-the-ground model; slope (°) and aspect (direction faced, ° from N) from IGN RGE ALTI over ±50 m
  snowStations: [
    { id: '06073405', name: 'Isola 2000', elev: 1912, lat: 44.1895, lon: 7.149, manual: true, slope: 9, aspect: 344 },
    { id: '06073005', name: 'Isola 2000 (auto)', elev: 1912, lat: 44.1895, lon: 7.149, slope: 9, aspect: 344 },
    { id: '06153400', name: 'Millefonts', elev: 2430, lat: 44.118333, lon: 7.192, slope: 7, aspect: 249 },
    { id: '06120400', name: 'Auron', elev: 1910, lat: 44.215333, lon: 6.9135, manual: true, slope: 9, aspect: 18 },
    { id: '06094002', name: 'Péone', elev: 1784, lat: 44.099667, lon: 6.930833, slope: 7, aspect: 180 },
    { id: '06094400', name: 'Valberg', elev: 1630, lat: 44.087, lon: 6.941333, manual: true, slope: 17, aspect: 26 },
  ],
  bounds: [[7.02, 44.10], [7.27, 44.26]],
  // map labels (IGN geocoder positions, RGE ALTI elevations)
  places: [
    { name: 'Isola 2000', lat: 44.1861, lon: 7.1589, z: 2008, kind: 'village' },
    { name: 'Col de la Lombarde', lat: 44.2026, lon: 7.1501, z: 2350, kind: 'peak' },
    { name: 'Cime de Sistron', lat: 44.1733, lon: 7.1244, z: 2601, kind: 'peak' },
    { name: 'Mont Saint-Sauveur', lat: 44.1643, lon: 7.1348, z: 2709, kind: 'peak' },
    { name: 'Tête de Pélevos', lat: 44.1733, lon: 7.1530, z: 2429, kind: 'peak' },
    { name: 'Tête de la Cabane', lat: 44.1820, lon: 7.1454, z: 2381, kind: 'peak' },
    { name: 'Tête Mercière', lat: 44.1724, lon: 7.1752, z: 2491, kind: 'peak' },
    { name: 'Cime de la Lombarde', lat: 44.2081, lon: 7.1630, z: 2789, kind: 'peak' },
    { name: 'Mont Malinvern', lat: 44.1986, lon: 7.1888, z: 2932, kind: 'peak', noValue: true },
  ],
};

// Tabular API resources of Météo-France hourly data for département 06 (data.gouv.fr)
export const MF = {
  latest: '1eb49075-5855-4390-a23f-0ecae7113fbd', // HOR_departement_06_periode_2025-2026
  previous: 'ab53afc4-ad61-482b-a1ec-1f5f34df2930', // HOR_departement_06_periode_2020-2024
};

// Webcams: Trinum / Webcam-hd stills (as for La Clusaz), listed on stationsnicecotedazur.com/fr/webcam/isola-2000/;
// `link` opens the Webcam-hd viewer. All five answered 200 with a capture of 8 Dec 2026. Left out: Pélevos snowpark
// (isola-2000_snowpark.jpg, last image 10 Sep 2026) and the camstreamer live stream. Camera elevations are not published.
const TRINUM = 'https://www.trinum.com/ibox/ftpcam/';
const VIEWER = 'https://app.webcam-hd.com/isola/';
const ISOLA_CAMS = [
  { id: 'front-de-neige', still: `${TRINUM}isola-2000_front-de-neige.jpg`, link: `${VIEWER}front-de-neige`, fr: 'Front de neige', en: 'Snow front', subFr: 'Isola 2000', subEn: 'Isola 2000' },
  { id: 'centre-station', still: `${TRINUM}isola-2000_centre-station.jpg`, link: `${VIEWER}isola-2000_centre-station`, fr: 'Centre station', en: 'Resort centre', subFr: 'Isola 2000', subEn: 'Isola 2000' },
  { id: 'chastillon', still: `${TRINUM}isola-2000_station.jpg`, link: `${VIEWER}isola-2000_chastillon`, fr: 'Chastillon', en: 'Chastillon', subFr: 'Secteur Lombarde', subEn: 'Lombarde sector' },
  { id: 'tete-cabane', still: `${TRINUM}isola-2000_tete-cabane.jpg`, link: `${VIEWER}isola-2000_tete-cabane`, fr: 'Tête de la Cabane', en: 'Tête de la Cabane', subFr: 'Isola 2000 · sur les pistes', subEn: 'Isola 2000 · on the slopes' },
  { id: 'sistron', still: `${TRINUM}isola-2000_sistron.jpg`, link: `${VIEWER}sistron`, fr: 'Sistron', en: 'Sistron', subFr: 'Secteur Saint-Sauveur', subEn: 'Saint-Sauveur sector' },
];
export const cams = () => ISOLA_CAMS;
