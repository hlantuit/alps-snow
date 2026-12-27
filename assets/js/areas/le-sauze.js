// Le Sauze / Super Sauze (Ubaye, Alpes-de-Haute-Provence): one village, which is also its own domain (/le-sauze/,
// /le-sauze/pistes/). Two levels, Le Sauze 1400 (the chairlift up from the village) and Super Sauze 1700 (most lifts),
// on the commune of Enchastrayes, 4 km above Barcelonnette. Positions and elevations: IGN (geocoder, RGE ALTI, BD TOPO
// lifts "transport_par_cable" with their 3D line); stations: Météo-France hourly data of département 04 (8 Dec 2026).
export const DOMAIN = { id: 'le-sauze', name: 'Le Sauze', region: { fr: 'Ubaye, Alpes-de-Haute-Provence', en: 'Ubaye, Alpes-de-Haute-Provence' },
  at: { fr: 'au Sauze', en: 'at Le Sauze' }, of: { fr: 'du Sauze', en: 'of Le Sauze' }, mapLabel: 'Relief du Sauze',
  credits: { fr: 'Bulletin de la station <a href="https://www.sauze.com/" target="_blank" rel="noopener">Lumiplan</a>',
    en: 'Resort report <a href="https://www.sauze.com/" target="_blank" rel="noopener">Lumiplan</a>' },
  // ---- the box of the domain (lon/lat): map, IGN vectors, OpenStreetMap runs, Sentinel-2 snow ----
  // Lifts span 44.334-44.373 N, 6.679-6.730 E (IGN BD TOPO)
  bbox: { s: 44.325, w: 6.665, n: 44.385, e: 6.745 },
  snowAoi: [6.665, 44.325, 6.745, 44.385],
  // resort snow report (data/resort.json): Lumiplan bulletin "sauze" (points Sauze 1400, Sauze 1700, Col de Fours
  // 2,400 m, with the avalanche danger level). On 8 Dec 2026 all three still showed last season's figures (last
  // snowfall 22 Mar 2026): the parser drops them until the resort updates.
  report: { source: 'lumiplan', station: 'sauze' },
  // ---- runs pipeline (scripts/pistes/) ----
  runs: {
    CHAIN: ["La Rente|red"],
    // No other ski area inside the box; the regex is a safeguard (Pra Loup is west of it).
    KEEP: {},
    OTHER_AREAS: /pra[- ]?loup|allos/i,
    EXCLUDE_NAMES: /^$/,
    // Sectors: a run belongs to the sector whose reference point is nearest to the run's bottom half. `village` = the
    // bottom station used for "top to village" routes (IGN BD TOPO lift ends).
    RESORTS: [
      // Le Sauze 1400: bottom of the Super Sauze chairlift and Savonnette T-bars (1,380 m)
      { id: 'le-sauze', name: 'Le Sauze 1400', ref: [6.682, 44.366], village: [6.6805, 44.3720] },
      // Super Sauze 1700: bottom of the Col de Fours chairlift, Rente and Amoureux T-bars (1,693 m)
      { id: 'super-sauze', name: 'Super Sauze', ref: [6.700, 44.347], village: [6.6984, 44.3542] },
    ],
    // official run list: the Lumiplan interactive map embedded on sauze.com (41 downhill runs, boardercross and
    // snowparks on 8 Dec 2026, no GPS lines), min = ~70 %
    OFFICIAL: { map: 'sauze', min: 29, source: 'https://www.sauze.com/decouvrez/domaine-skiable/ (Lumiplan)' },
    MELT_POINT: [6.695, 44.355],
  },
  // ---- runs app (assets/pistes/): opening view, official map, texts. `unit`: 'sector' or 'resort' (villages) ----
  runsApp: {
    unit: 'sector', center: [6.702, 44.355], zoom: 13.3,
    official: { url: 'https://www.sauze.com/decouvrez/domaine-skiable/', host: 'sauze.com', of: { fr: 'du Sauze', en: 'Le Sauze' } },
    kicker: { fr: 'Le Sauze en chiffres', en: 'Le Sauze in numbers' },
    lead: { fr: 'Longueur, dénivelé, pente, soleil, neige : chaque piste du Sauze, du village au Dôme, calculée à partir du relief LiDAR de l’IGN et de la carte OpenStreetMap. Touchez une piste sur la carte pour ouvrir sa fiche.',
      en: 'Length, drop, slope, sun, snow: every run of Le Sauze, from the village to the Dôme, computed from the IGN LiDAR terrain and the OpenStreetMap map. Tap a run on the map to open its card.' },
    unitsNote: { fr: 'Le Sauze et Super Sauze', en: 'Le Sauze and Super Sauze' },
    weather: { fr: 'Neige & météo au Sauze', en: 'Snow & weather at Le Sauze' },
    calib: { fr: 'calée sur Les Sybelles (même méthode)', en: 'calibrated on Les Sybelles (same method)' },
  },
};

// Météo-France stations (département 04). Le Sauze has no snow station of its own.
// nivo: Pra Loup's manual snow observations (2,100 m, 8 km west across the Ubaye valley; 45 cm on 7 Dec 2026).
// auto: Barcelonnette (1,155 m), hourly temperature and snow depth, 2 km north-west of the village, 230 m below it.
const NIVO = { id: '04019404', name: 'Pra Loup', short: 'Pra Loup', elev: 2100, lat: 44.36, lon: 6.584667, kind: 'nivo',
  at: { fr: 'à Pra Loup', en: 'at Pra Loup' }, of: { fr: 'de Pra Loup', en: 'of Pra Loup' } };
const AUTO = { id: '04019001', name: 'Barcelonnette', short: 'Barcelonnette', elev: 1155, lat: 44.391167, lon: 6.670167, km: 2, kind: 'auto',
  at: { fr: 'à Barcelonnette', en: 'at Barcelonnette' }, of: { fr: 'de Barcelonnette', en: 'of Barcelonnette' } };

export const RESORTS = {
  'le-sauze': {
    id: 'le-sauze', name: 'Le Sauze', app: 'Le Sauze Météo',
    at: { fr: 'au Sauze', en: 'at Le Sauze' }, of: { fr: 'du Sauze', en: 'of Le Sauze' },
    region: { fr: 'Ubaye, Alpes-de-Haute-Provence', en: 'Ubaye, Alpes-de-Haute-Provence' },
    // Le Sauze 1400, front de neige at the bottom of the Super Sauze chairlift (IGN BD TOPO, 1,383 m). Most lifts
    // leave from Super Sauze (1,693 m), a level below.
    lat: 44.3720, lon: 6.6805, elev: 1383,
    base: { z: 1383, name: 'Le Sauze' },
    // Highest lift-served point: top of the Dôme T-bar (IGN BD TOPO lift end, 2,394 m); Col de Fours T-bar 2,293 m.
    // (The Lumiplan bulletin's "Col de Fours" point says 2,400 m; IGN gives the col 2,312 m.)
    top: { z: 2394, at: [44.3482, 6.7291], name: 'Le Dôme', short: 'Le Dôme' },
    levels: [
      { z: 1383, fr: 'Le Sauze', en: 'Le Sauze' },
      { z: 1693, fr: 'Super Sauze', en: 'Super Sauze' },
      { z: 2038, fr: 'L’Alp', en: 'L’Alp' },
      { z: 2293, fr: 'Col de Fours', en: 'Col de Fours' },
      { z: 2394, fr: 'Le Dôme', en: 'Le Dôme' },
    ],
    map: { center: [6.702, 44.355], zoom: 13.3 },
    resortPage: { fr: 'https://www.sauze.com/', en: 'https://www.sauze.com/' },
    camsPage: 'https://www.sauze.com/webcams/',
    // Météo-France avalanche bulletin (BERA): massif Ubaye (UNCERTAIN: no Météo-France resort page found for Le Sauze;
    // Pra Loup, across the valley, is in Ubaye, OPP21)
    ava: { fr: 'massif de l’Ubaye', en: 'Ubaye massif', pick: 'Ubaye', url: 'https://meteofrance.com/meteo-montagne/ubaye' },
    avaMassif: 'Ubaye',
    dataDir: '',
  },
};

export const COMMON = {
  nivo: NIVO, auto: AUTO,
  stations: [NIVO, AUTO],
  // Météo-France stations measuring snow depth in and around the Ubaye, used to calibrate the snow-on-the-ground model;
  // slope (°) and aspect (direction faced, ° from N) from IGN RGE ALTI over ±50 m
  snowStations: [
    { id: '04019404', name: 'Pra Loup', elev: 2100, lat: 44.36, lon: 6.584667, manual: true, slope: 20, aspect: 291 },
    { id: '04019001', name: 'Barcelonnette', elev: 1155, lat: 44.391167, lon: 6.670167, slope: 4, aspect: 143 },
    { id: '04096401', name: 'Restefond (Nivose)', elev: 2550, lat: 44.34, lon: 6.8, slope: 16, aspect: 278 },
    { id: '04006400', name: 'La Foux d’Allos', elev: 1900, lat: 44.289833, lon: 6.561667, manual: true, slope: 18, aspect: 336 },
    { id: '05044400', name: 'Parpaillon (Nivose)', elev: 2545, lat: 44.495333, lon: 6.636333, slope: 8, aspect: 26 },
    { id: '05098402', name: 'Les Orres', elev: 1895, lat: 44.481667, lon: 6.562833, manual: true, slope: 12, aspect: 295 },
    { id: '06120400', name: 'Auron', elev: 1910, lat: 44.215333, lon: 6.9135, manual: true, slope: 9, aspect: 18 },
  ],
  bounds: [[6.58, 44.28], [6.84, 44.43]],
  // map labels (IGN geocoder positions, RGE ALTI elevations)
  places: [
    { name: 'Le Sauze', lat: 44.3705, lon: 6.6826, z: 1417, kind: 'village' },
    { name: 'Super Sauze', lat: 44.3581, lon: 6.6865, z: 1689, kind: 'village' },
    { name: 'Enchastrayes', lat: 44.3678, lon: 6.6944, z: 1494, kind: 'hamlet' },
    { name: 'Barcelonnette', lat: 44.3860, lon: 6.6487, z: 1132, kind: 'hamlet' },
    { name: 'Col de Fours', lat: 44.3329, lon: 6.6986, z: 2312, kind: 'peak' },
    { name: 'Chapeau de Gendarme', lat: 44.3374, lon: 6.6649, z: 2679, kind: 'peak' },
    { name: 'Pain de Sucre', lat: 44.3348, lon: 6.6459, z: 2554, kind: 'peak' },
  ],
};

// Tabular API resources of Météo-France hourly data for département 04 (data.gouv.fr)
export const MF = {
  latest: '7d9c4e73-68b8-4e93-97a6-0f94feb21e50', // HOR_departement_04_periode_2025-2026
  previous: '47b1abb6-bd3a-4f1b-993d-79ea8b499044', // HOR_departement_04_periode_2020-2024
};

// Webcams: none. sauze.com shows only Viewsurf cameras, whose stills are served through URLs carrying an account hash
// (no fixed public still, no Skaping or Trinum camera found, 8 Dec 2026).
export const cams = () => [];
