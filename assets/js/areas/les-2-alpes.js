// Les 2 Alpes (Oisans, Isère): one village, which is also its own domain (/les-2-alpes/, /les-2-alpes/pistes/).
// Venosc and Mont-de-Lans (linked by the Venosc gondola and the Mont-de-Lans chairlift) are runs sectors, not pages.
// Positions and elevations: IGN (geocoder, BD TOPO lifts, RGE ALTI); lift elevations: Lumiplan map "deux-alpes" (lift
// data); stations: Météo-France hourly data of département 38 (8 Dec 2026).
export const DOMAIN = { id: 'les-2-alpes', name: 'Les 2 Alpes', region: { fr: 'Oisans, Isère', en: 'Oisans, Isère' },
  at: { fr: 'aux 2 Alpes', en: 'at Les 2 Alpes' }, of: { fr: 'des 2 Alpes', en: 'of Les 2 Alpes' }, mapLabel: 'Relief des 2 Alpes',
  credits: { fr: 'Webcams <a href="https://www.les2alpes.com/hiver/live/webcams/" target="_blank" rel="noopener">Les 2 Alpes</a> (Skaping) · bulletin de la station Lumiplan',
    en: 'Webcams <a href="https://www.les2alpes.com/hiver/live/webcams/" target="_blank" rel="noopener">Les 2 Alpes</a> (Skaping) · resort report Lumiplan' },
  // ---- the box of the domain (lon/lat): map, IGN vectors, OpenStreetMap runs, Sentinel-2 snow ----
  // Venosc (south) to Mont-de-Lans (north), Pied Moutet (west) to the Dôme de la Lauze (east)
  bbox: { s: 44.955, w: 6.08, n: 45.045, e: 6.26 },
  snowAoi: [6.080, 44.955, 6.260, 45.045],
  // resort snow report (data/resort.json): the Lumiplan bulletin "Deux Alpes" (1,800 / 2,100 / 2,600 / 3,200 m)
  report: { source: 'lumiplan', station: 'deux-alpes' },
  // ---- runs pipeline (scripts/pistes/) ----
  runs: {
    CHAIN: ["Gours|blue", "Demoiselles|green", "Les Whoops du Jandri|blue", "Acces Village|green", "Acces Thuit-Cretes|blue", "Muretouse|blue"],
    // The box's east edge touches La Grave – La Meije's glacier lifts (Téléski de la Girose, 3,559 m): removed by its
    // OSM ski-area outline.
    KEEP: {},
    OTHER_AREAS: /la grave|meije|girose/i,
    EXCLUDE_NAMES: /^$/,
    // Sectors ("resorts" in the code): a run belongs to the sector whose reference point is nearest to the run's
    // bottom half. `village` = the bottom station used for "top to village" routes (IGN BD TOPO lift bottoms).
    RESORTS: [
      { id: 'pied-moutet', name: 'Pied Moutet', ref: [6.105, 45.008], village: [6.1194, 45.0063] },
      { id: 'vallee-blanche', name: 'Vallée Blanche – Mont-de-Lans', ref: [6.135, 45.022], village: [6.1269, 45.0122] },
      { id: 'diable', name: 'Le Diable – La Toura', ref: [6.160, 44.992], village: [6.1250, 45.0043] },
      { id: 'glacier', name: 'Glacier', ref: [6.210, 44.998], village: [6.1267, 45.0098] },
      { id: 'venosc', name: 'Venosc', ref: [6.117, 44.993], village: [6.1161, 44.9878] },
    ],
    // official run list: the Lumiplan interactive map "deux-alpes" (116 alpine runs green to black, 89 with a GPS
    // line, 44 lifts, 8 Dec 2026; "les-deux-alpes" holds the same list without webcams)
    OFFICIAL: { map: 'deux-alpes', min: 81, source: 'https://www.les2alpes.com/hiver/skier-aux-2-alpes/domaine-skiable/secteurs-et-pistes/ (Lumiplan)' },
    MELT_POINT: [6.16, 45.00],
  },
  // ---- runs app (assets/pistes/): opening view, official map, texts. `unit`: 'sector' or 'resort' (villages) ----
  runsApp: {
    unit: 'sector', center: [6.165, 45.0], zoom: 12.0,
    official: { url: 'https://www.les2alpes.com/hiver/skier-aux-2-alpes/domaine-skiable/secteurs-et-pistes/', host: 'les2alpes.com', of: { fr: 'des 2 Alpes', en: 'Les 2 Alpes' } },
    short: { 'vallee-blanche': 'Vallée Blanche', diable: 'Le Diable' },
    kicker: { fr: 'Les 2 Alpes en chiffres', en: 'Les 2 Alpes in numbers' },
    lead: { fr: 'Longueur, dénivelé, pente, soleil, neige : chaque piste des 2 Alpes, de Venosc au glacier, calculée à partir du relief LiDAR de l’IGN et de la carte OpenStreetMap. Touchez une piste sur la carte pour ouvrir sa fiche.',
      en: 'Length, drop, slope, sun, snow: every run of Les 2 Alpes, from Venosc to the glacier, computed from the IGN LiDAR terrain and the OpenStreetMap map. Tap a run on the map to open its card.' },
    unitsNote: { fr: 'Les 2 Alpes, Venosc et Mont-de-Lans', en: 'Les 2 Alpes, Venosc and Mont-de-Lans' },
    weather: { fr: 'Neige & météo aux 2 Alpes', en: 'Snow & weather at Les 2 Alpes' },
    calib: { fr: 'calée sur Les Sybelles (même méthode)', en: 'calibrated on Les Sybelles (same method)' },
  },
};

// Météo-France stations (département 38). nivo: manual snow observations (06 UTC) in the ski season at La Toura
// (2,550 m, north-east-facing, on the ski area; there is no Météo-France snow station in the village at 1,650 m).
// auto: Saint-Christophe-en-Oisans (1,564 m, 6 km south-east in the Vénéon valley), the nearest automatic hourly
// station with temperature, precipitation and snow depth.
const NIVO = { id: '38253400', name: 'La Toura', short: 'La Toura', elev: 2550, lat: 44.996667, lon: 6.171833, kind: 'nivo',
  at: { fr: 'à La Toura', en: 'at La Toura' }, of: { fr: 'de La Toura', en: 'of La Toura' } };
const AUTO = { id: '38375009', name: 'Saint-Christophe-en-Oisans', short: 'St-Christophe', elev: 1564, lat: 44.945833, lon: 6.188333, kind: 'auto',
  at: { fr: 'à Saint-Christophe-en-Oisans', en: 'at Saint-Christophe-en-Oisans' }, of: { fr: 'de Saint-Christophe-en-Oisans', en: 'of Saint-Christophe-en-Oisans' } };

export const RESORTS = {
  'les-2-alpes': {
    id: 'les-2-alpes', name: 'Les 2 Alpes', app: '2 Alpes Météo',
    at: { fr: 'aux 2 Alpes', en: 'at Les 2 Alpes' }, of: { fr: 'des 2 Alpes', en: 'of Les 2 Alpes' },
    region: { fr: 'Oisans, Isère', en: 'Oisans, Isère' },
    // front de neige: bottom of the Jandri Express (IGN BD TOPO; RGE ALTI 1,657 m; 1,662 m in the Lumiplan lift data);
    // top: Dôme de la Lauze, top of the Lauze T-bar, 3,520 m (Lumiplan lift data; IGN BD TOPO 3,508 m; the resort
    // says "3,600 m"; the Girose T-bar above belongs to La Grave)
    lat: 45.0098, lon: 6.1267, elev: 1660,
    base: { z: 1660, name: 'Les 2 Alpes' },
    top: { z: 3520, at: [44.9967, 6.2458], name: 'Dôme de la Lauze', short: 'Dôme de la Lauze' },
    low: { z: 970, name: 'Venosc' }, // bottom of the Venosc gondola (Lumiplan 970 m, IGN BD TOPO 964 m)
    levels: [
      { z: 970, fr: 'Venosc', en: 'Venosc' },
      { z: 1660, fr: 'Les 2 Alpes', en: 'Les 2 Alpes' },
      { z: 2100, fr: 'Mi-pentes', en: 'Mid-slopes' },
      { z: 2580, fr: 'Jandri 2600', en: 'Jandri 2600' },
      { z: 3150, fr: 'Glacier 3200', en: 'Glacier 3200' },
      { z: 3520, fr: 'Dôme de la Lauze', en: 'Dôme de la Lauze' },
    ],
    map: { center: [6.1650, 45.0000], zoom: 12.1 },
    resortPage: { fr: 'https://www.les2alpes.com/hiver/', en: 'https://www.les2alpes.com/winter/' },
    camsPage: 'https://www.les2alpes.com/hiver/live/webcams/',
    // Météo-France avalanche bulletin (BERA): Météo-France's page for Les 2 Alpes puts it in massif Oisans (OPP15)
    ava: { fr: "massif de l'Oisans", en: 'Oisans massif', pick: 'Oisans', url: 'https://meteofrance.com/meteo-montagne/oisans' },
    avaMassif: 'Oisans',
    dataDir: '',
  },
};

export const COMMON = {
  nivo: NIVO, auto: AUTO,
  stations: [NIVO, AUTO],
  // Météo-France stations measuring snow depth in and around the domain, used to calibrate the snow-on-the-ground map;
  // slope (°) and aspect (direction faced, ° from N) from IGN RGE ALTI over ±50 m
  snowStations: [
    { id: '38253400', name: 'Les 2 Alpes (La Toura)', elev: 2550, lat: 44.996667, lon: 6.171833, manual: true, slope: 10, aspect: 33 },
    { id: '38375009', name: 'Saint-Christophe-en-Oisans', elev: 1564, lat: 44.945833, lon: 6.188333, slope: 10, aspect: 238 },
    { id: '38375402', name: 'Les Écrins (nivose)', elev: 2970, lat: 44.936833, lon: 6.346167, slope: 5, aspect: 180 }, // RGE ALTI 2,939 m at the listed position
    { id: '05063402', name: 'La Meije (nivose)', elev: 3093, lat: 45.012333, lon: 6.265167, slope: 20, aspect: 6 },
    { id: '05181002', name: "Villar-d'Arène", elev: 1665, lat: 45.030833, lon: 6.361667, slope: 2, aspect: 348 },
    { id: '38191400', name: "L'Alpe d'Huez", elev: 1860, lat: 45.097667, lon: 6.072833, manual: true, slope: 7, aspect: 238 },
    { id: '38191002', name: "L'Alpe d'Huez (altiport)", elev: 1860, lat: 45.087833, lon: 6.085667, slope: 3, aspect: 230 },
    { id: '38191408', name: "L'Alpe d'Huez 2 350 m", elev: 2340, lat: 45.105, lon: 6.0975, manual: true, slope: 10, aspect: 260 },
    { id: '38020400', name: 'Auris-en-Oisans', elev: 1600, lat: 45.057167, lon: 6.076333, manual: true, slope: 11, aspect: 174 },
  ],
  bounds: [[5.98, 44.88], [6.40, 45.12]],
  // map labels (IGN geocoder positions, RGE ALTI elevations)
  places: [
    { name: 'Les 2 Alpes', lat: 45.0113, lon: 6.1242, z: 1652, kind: 'village' },
    { name: 'Venosc', lat: 44.9898, lon: 6.1154, z: 1023, kind: 'hamlet' },
    { name: 'Mont-de-Lans', lat: 45.0354, lon: 6.1296, z: 1270, kind: 'hamlet' },
    { name: 'Pied Moutet', lat: 45.0073, lon: 6.0956, z: 2325, kind: 'peak' },
    { name: 'Tête de la Toura', lat: 44.9840, lon: 6.1824, z: 2881, kind: 'peak' },
    { name: 'Le Jandri', lat: 44.9927, lon: 6.2041, z: 3273, kind: 'peak' },
    { name: 'Dôme de la Lauze', lat: 44.9967, lon: 6.2458, z: 3546, kind: 'peak' },
  ],
};

// Tabular API resources of Météo-France hourly data for département 38 (data.gouv.fr)
export const MF = {
  latest: '98414f57-6983-40a8-9d6d-2eecdd2b7807', // HOR_departement_38_periode_2025-2026
  previous: 'eb4773a8-04d6-4cd4-a09e-8c19d1bfd0d4', // HOR_departement_38_periode_2020-2024
};

// Webcams: Skaping panoramas listed on les2alpes.com. A still every `step` minutes (Paris time, at minute `offset`) in
// the public archive (`path`); `page` (Skaping viewer) opens as the live view. Steps probed on the archive, 8 Dec 2026.
// Left out: 2600m (last capture 15 Oct 2026) and Grande Aiguille / Les Crêtes (six cameras are enough).
const SK = 'https://www.skaping.com/';
const CAMS = [
  { id: 'vallee-blanche', page: `${SK}les2alpes/vallee-blanche`, path: 'les-2-alpes/vallee-blanche', step: 10, offset: 0, fr: 'Vallée Blanche', en: 'Vallée Blanche', subFr: 'Les 2 Alpes · sur les pistes', subEn: 'Les 2 Alpes · on the slopes' },
  { id: 'la-fee', page: `${SK}les2alpes/la-fee`, path: 'les-2-alpes/la-fee/panoramique', step: 10, offset: 0, fr: 'La Fée', en: 'La Fée', subFr: 'Les 2 Alpes · sur les pistes', subEn: 'Les 2 Alpes · on the slopes' },
  { id: 'super-diable', page: `${SK}les2alpes/super-diable`, path: 'les-2-alpes/super-diable', step: 10, offset: 0, fr: 'Super Diable', en: 'Super Diable', subFr: 'Secteur du Diable', subEn: 'Le Diable sector' },
  { id: 'bellecombe', page: `${SK}les2alpes/bellecombe`, path: 'les-2-alpes/bellecombe', step: 30, offset: 4, fr: 'Bellecombe', en: 'Bellecombe', subFr: 'Les 2 Alpes · sur les pistes', subEn: 'Les 2 Alpes · on the slopes' },
  { id: '3200', page: `${SK}les2alpes/3200m`, path: 'les-2-alpes/3200m', step: 10, offset: 1, fr: 'Glacier 3200', en: 'Glacier 3200', subFr: 'Glacier · 3 200 m', subEn: 'Glacier · 3,200 m' },
  { id: '3400', page: `${SK}les2alpes/3400m`, path: 'les-2-alpes/3400', step: 10, offset: 0, fr: 'Sommet du glacier', en: 'Top of the glacier', subFr: 'Glacier · 3 400 m', subEn: 'Glacier · 3,400 m' },
];
export const cams = () => CAMS;
