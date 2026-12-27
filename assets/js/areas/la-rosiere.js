// La Rosière (Haute-Tarentaise, Savoie): the French side of the Espace San Bernardo, one village, which is also its
// own domain (/la-rosiere/, /la-rosiere/pistes/). The Italian side (La Thuile, Aosta Valley), linked over the Col du
// Petit-Saint-Bernard, is left out: the runs pipeline uses the IGN LiDAR (France only) and Météo-France stations.
// Positions and elevations: IGN (geocoder, RGE ALTI); stations: Météo-France hourly data of département 73 (8 Dec 2026).
export const DOMAIN = { id: 'la-rosiere', name: 'La Rosière', region: { fr: 'Haute-Tarentaise, Savoie', en: 'Haute-Tarentaise, Savoie' },
  at: { fr: 'à La Rosière', en: 'at La Rosière' }, of: { fr: 'de La Rosière', en: 'of La Rosière' }, mapLabel: 'Relief de La Rosière',
  credits: { fr: 'Webcams <a href="https://www.larosiere.net/webcams/" target="_blank" rel="noopener">La Rosière</a> (Trinum / Webcam-hd)',
    en: 'Webcams <a href="https://www.larosiere.net/webcams/" target="_blank" rel="noopener">La Rosière</a> (Trinum / Webcam-hd)' },
  // ---- the box of the domain (lon/lat): map, IGN vectors, OpenStreetMap runs, Sentinel-2 snow ----
  // Montvalezan / Le Châtelard (south) to the Col de la Traversette and the Mont Valezan (north-east), French side only:
  // the box stops south of the Col du Petit-Saint-Bernard (border, 45.680 N)
  bbox: { s: 45.60, w: 6.81, n: 45.675, e: 6.91 },
  snowAoi: [6.810, 45.600, 6.910, 45.675],
  // No resort report: the Lumiplan bulletin "la-rosiere" answers but its figures are stale (last snowfalls dated
  // April 2024, no lift or run status on 8 Dec 2026), so it is not used.
  // ---- runs pipeline (scripts/pistes/) ----
  runs: {
    // The box may catch the lifts of La Thuile right at the border (north-east corner) and the top of Arc 1600 (south-
    // west corner): removed by their OSM ski-area outlines (landuse=winter_sports).
    KEEP: {},
    OTHER_AREAS: /thuile|arcs|paradiski|sainte.foy/i,
    EXCLUDE_NAMES: /^$/,
    // Sectors ("resorts" in the code): a run belongs to the sector whose reference point is nearest to the run's
    // bottom half. `village` = the bottom station used for "top to village" routes (IGN geocoder positions); `ref` = a
    // point in each sector's ski area (chosen on the map, not measured).
    RESORTS: [
      { id: 'la-rosiere', name: 'La Rosière', ref: [6.855, 45.635], village: [6.8491, 45.6270] },
      { id: 'les-eucherts', name: 'Les Eucherts', ref: [6.870, 45.630], village: [6.8629, 45.6258] },
      { id: 'traversette', name: 'Le Fort – Traversette', ref: [6.875, 45.652], village: [6.8491, 45.6270] },
    ],
    // official run list: no Lumiplan interactive map found for La Rosière (names tried: La-Rosiere, la-rosiere,
    // LaRosiere, LaRosiere1850, Rosiere, Espace-San-Bernardo, EspaceSanBernardo, SanBernardo; larosiere.net shows its
    // own map). Best candidate kept so the pipeline runs: fetch-official.mjs only warns when the map is missing.
    OFFICIAL: null, // no Lumiplan interactive map for La Rosière (checked 8 Dec 2026; larosiere.net has its own map): OpenStreetMap alone
    MELT_POINT: [6.86, 45.64],
  },
  // ---- runs app (assets/pistes/): opening view, official map, texts. `unit`: 'sector' or 'resort' (villages) ----
  runsApp: {
    unit: 'sector', center: [6.862, 45.640], zoom: 12.6,
    official: { open: 'https://www.larosiere.net/ouverture-des-pistes/', url: 'https://www.larosiere.net/plan-des-pistes/', host: 'larosiere.net', of: { fr: 'de La Rosière', en: 'La Rosière' } },
    short: { traversette: 'Traversette' },
    kicker: { fr: 'La Rosière en chiffres', en: 'La Rosière in numbers' },
    lead: { fr: 'Longueur, dénivelé, pente, soleil, neige : chaque piste de La Rosière, côté français de l’Espace San Bernardo, calculée à partir du relief LiDAR de l’IGN et de la carte OpenStreetMap. Touchez une piste sur la carte pour ouvrir sa fiche.',
      en: 'Length, drop, slope, sun, snow: every run of La Rosière, the French side of the Espace San Bernardo, computed from the IGN LiDAR terrain and the OpenStreetMap map. Tap a run on the map to open its card.' },
    unitsNote: { fr: 'côté français', en: 'French side' },
    weather: { fr: 'Neige & météo à La Rosière', en: 'Snow & weather at La Rosière' },
    calib: { fr: 'calée sur Les Sybelles (même méthode)', en: 'calibrated on Les Sybelles (same method)' },
  },
};

export const RESORTS = {
  'la-rosiere': {
    id: 'la-rosiere', name: 'La Rosière', app: 'La Rosière Météo',
    at: { fr: 'à La Rosière', en: 'at La Rosière' }, of: { fr: 'de La Rosière', en: 'of La Rosière' },
    region: { fr: 'Haute-Tarentaise, Savoie', en: 'Haute-Tarentaise, Savoie' },
    // village centre (IGN geocoder, RGE ALTI 1,831 m; "1850"); top of the French side: Mont Valaisan, 2,800 m (the
    // resort bulletin's measuring point; the IGN summit, Mont Valezan, is 2,888 m)
    lat: 45.6270, lon: 6.8491, elev: 1830,
    base: { z: 1830, name: 'La Rosière' },
    top: { z: 2800, at: [45.6637, 6.8970], name: 'Mont Valaisan', short: 'Mont Valaisan' },
    low: { z: 820, name: 'Bourg-Saint-Maurice' },
    levels: [
      { z: 1830, fr: 'La Rosière', en: 'La Rosière' },
      { z: 2020, fr: 'Plan du Repos', en: 'Plan du Repos' },
      { z: 2380, fr: 'Col de la Traversette', en: 'Col de la Traversette' },
      { z: 2800, fr: 'Mont Valaisan', en: 'Mont Valaisan' },
    ],
    map: { center: [6.8650, 45.6420], zoom: 12.8 },
    resortPage: { fr: 'https://www.larosiere.net/', en: 'https://www.larosiere.net/en/home/' },
    camsPage: 'https://www.larosiere.net/webcams/',
    // Météo-France avalanche bulletin (BERA): massif Haute-Tarentaise (OPP06), by location (meteofrance.com has no
    // La Rosière page; Les Arcs, Sainte-Foy, Tignes and Val d'Isère around it are in Haute-Tarentaise)
    ava: { fr: 'massif de la Haute-Tarentaise', en: 'Haute-Tarentaise massif', pick: 'Haute-Tarentaise', url: 'https://meteofrance.com/meteo-montagne/haute-tarentaise' },
    avaMassif: 'Haute-Tarentaise',
    dataDir: '',
  },
};

// Météo-France stations (positions and elevations as listed by Météo-France; slope/aspect from IGN RGE ALTI ±50 m)
// nivo: the resort's manual snow observations (06 and 12 UTC) during the ski season.
// auto: no automatic station on the French side of the ski area; the nearest one measuring temperature, precipitation
// and snow depth is Bourg-Saint-Maurice (865 m, valley floor, ~7 km).
const NIVO = { id: '73176400', name: 'La Rosière', short: 'La Rosière', elev: 1867, lat: 45.629833, lon: 6.848333, kind: 'nivo',
  at: { fr: 'à La Rosière', en: 'at La Rosière' }, of: { fr: 'de La Rosière', en: 'of La Rosière' } };
const AUTO = { id: '73054001', name: 'Bourg-Saint-Maurice', short: 'Bourg-St-Maurice', elev: 865, lat: 45.612667, lon: 6.763333, km: 7, kind: 'auto',
  at: { fr: 'à Bourg-Saint-Maurice', en: 'at Bourg-Saint-Maurice' }, of: { fr: 'de Bourg-Saint-Maurice', en: 'of Bourg-Saint-Maurice' } };

export const COMMON = {
  nivo: NIVO, auto: AUTO,
  stations: [NIVO, AUTO],
  // Météo-France stations measuring snow depth within ~25 km, used to calibrate the snow-on-the-ground model
  snowStations: [
    { id: '73176400', name: 'La Rosière', elev: 1867, lat: 45.629833, lon: 6.848333, manual: true, slope: 11, aspect: 223 },
    { id: '73054001', name: 'Bourg-Saint-Maurice', elev: 865, lat: 45.612667, lon: 6.763333, slope: 5, aspect: 103 },
    { id: '73054401', name: 'Les Arcs', elev: 2040, lat: 45.573333, lon: 6.826667, manual: true, slope: 15, aspect: 284 },
    { id: '73093001', name: 'Grande Parei (Nivose)', elev: 2260, lat: 45.614667, lon: 6.6475, slope: 12, aspect: 139 },
    { id: '73296406', name: 'Le Chevril (Nivose)', elev: 2559, lat: 45.499667, lon: 6.955333, slope: 12, aspect: 187 },
    { id: '73296005', name: 'Tignes (auto)', elev: 2084, lat: 45.467, lon: 6.907167, slope: 1, aspect: 270 },
    { id: '73071403', name: 'Bellecôte (Nivose)', elev: 2992, lat: 45.489, lon: 6.771167, slope: 11, aspect: 229 },
  ],
  bounds: [[6.72, 45.55], [7.00, 45.74]],
  // map labels (IGN geocoder positions, RGE ALTI elevations)
  places: [
    { name: 'La Rosière', lat: 45.6270, lon: 6.8491, z: 1831, kind: 'village' },
    { name: 'Les Eucherts', lat: 45.6258, lon: 6.8629, z: 1836, kind: 'hamlet' },
    { name: 'Le Châtelard', lat: 45.6155, lon: 6.8622, z: 1489, kind: 'hamlet' },
    { name: 'Plan du Repos', lat: 45.6374, lon: 6.8665, z: 2019, kind: 'hamlet' },
    { name: 'Col de la Traversette', lat: 45.6572, lon: 6.8770, z: 2379, kind: 'peak' },
    { name: 'Mont Valezan', lat: 45.6638, lon: 6.9022, z: 2888, kind: 'peak' },
    { name: 'Col du Petit-Saint-Bernard', lat: 45.6804, lon: 6.8839, z: 2189, kind: 'peak' },
    { name: 'Lancebranlette', lat: 45.6856, lon: 6.8562, z: 2929, kind: 'peak' },
    { name: 'Bourg-Saint-Maurice', lat: 45.6194, lon: 6.7700, z: 819, kind: 'hamlet' },
  ],
};

// Tabular API resources of Météo-France hourly data for département 73 (data.gouv.fr), as for Les 3 Vallées
export const MF = {
  latest: '7c18ae09-a2bb-49f5-9f0d-990bc8df78ef', // HOR_departement_73_periode_2025-2026
  previous: '10fcc3fa-d8cf-4b5d-bdda-e758939defdf', // HOR_departement_73_periode_2020-2024
};

// Webcams (larosiere.net/webcams/): Trinum stills overwritten in place (each answered 200 with an image of
// 8 Dec 2026), with a Webcam-hd viewer page (`link`). Left out: Golf and Plan du Repos (last images 30 and 23 Nov 2026).
const TRINUM = 'https://www.trinum.com/ibox/ftpcam/';
const VIEWER = 'https://app.webcam-hd.com/la-rosiere/';
const ROSIERE_CAMS = [
  { id: 'front-de-neige', still: `${TRINUM}la_rosiere_maison-du-ski.jpg`, link: `${VIEWER}maison-du-ski`, fr: 'Front de neige', en: 'Snow front', subFr: 'La Rosière · 1 830 m', subEn: 'La Rosière · 1,830 m' },
  { id: 'le-fort', still: `${TRINUM}rosiere_traversette.jpg`, link: `${VIEWER}traversette`, fr: 'Le Fort', en: 'Le Fort', subFr: 'Col de la Traversette · 2 380 m', subEn: 'Col de la Traversette · 2,380 m' },
  { id: 'mont-valaisan', still: `${TRINUM}la_rosiere_mont-valaisan.jpg`, link: `${VIEWER}mont-valaisan`, fr: 'Mont Valaisan', en: 'Mont Valaisan', subFr: 'Haut du domaine · 2 800 m', subEn: 'Top of the area · 2,800 m' },
];
export const cams = () => ROSIERE_CAMS;
