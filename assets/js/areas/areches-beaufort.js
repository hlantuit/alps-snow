// Arêches-Beaufort (Beaufortain, Savoie): one village, which is also its own domain (/areches-beaufort/,
// /areches-beaufort/pistes/): Arêches (Grand Mont chairlift, 1,030 m) and Le Planay (1,200 m), up to the Col de la
// Forclaz. Not linked to Les Saisies (Espace Diamant, 8 km north).
// Positions and elevations: IGN (geocoder, RGE ALTI, BD TOPO lifts); stations: Météo-France hourly data of
// département 73 (8 Dec 2026).
export const DOMAIN = { id: 'areches-beaufort', name: 'Arêches-Beaufort', region: { fr: 'Beaufortain, Savoie', en: 'Beaufortain, Savoie' },
  at: { fr: 'à Arêches-Beaufort', en: 'at Arêches-Beaufort' }, of: { fr: 'd’Arêches-Beaufort', en: 'of Arêches-Beaufort' }, mapLabel: 'Relief d’Arêches-Beaufort',
  credits: { fr: 'Webcams <a href="https://www.areches-beaufort.com/pratique/webcams/" target="_blank" rel="noopener">Arêches-Beaufort</a> (Trinum / Webcam-hd) · bulletin de la station Lumiplan',
    en: 'Webcams <a href="https://www.areches-beaufort.com/pratique/webcams/" target="_blank" rel="noopener">Arêches-Beaufort</a> (Trinum / Webcam-hd) · resort report Lumiplan' },
  // ---- the box of the domain (lon/lat): map, IGN vectors, OpenStreetMap runs, Sentinel-2 snow ----
  // Arêches (north, Grand Mont chairlift bottom 45.685 N) and Le Planay (west) to the Col de la Forclaz drag lift
  // (south, 45.639 N). BD TOPO lifts of the domain: 45.639-45.685 N, 6.525-6.570 E. East edge west of the goods
  // cableway at 6.598-6.612 E (not a ski lift).
  bbox: { s: 45.63, w: 6.51, n: 45.695, e: 6.59 },
  snowAoi: [6.510, 45.630, 6.590, 45.695],
  // resort snow report (data/resort.json): Lumiplan bulletin "areches-beaufort". On 8 Dec 2026 it answers but carries
  // no measuring point yet (pre-season; its message still dates from Dec 2025), so the parser writes nothing; it should
  // fill once the resort updates it.
  report: { source: 'lumiplan', station: 'areches-beaufort' },
  // ---- runs pipeline (scripts/pistes/) ----
  runs: {
    KEEP: {},
    OTHER_AREAS: /saisies|espace diamant|hauteluce|crest.voland|val joly/i,
    EXCLUDE_NAMES: /^$/,
    // Sectors ("resorts" in the code): a run belongs to the sector whose reference point is nearest to the run's
    // bottom half. `village` = the bottom station used for "top to village" routes (BD TOPO lift bottoms: Grand Mont
    // chairlift at Arêches, Piapolay chairlift / Bois gondola at Le Planay); `ref` = a point in each sector's ski area
    // (chosen on the map, not measured).
    RESORTS: [
      { id: 'areches', name: 'Arêches – Grand Mont', ref: [6.563, 45.662], village: [6.5659, 45.6852] },
      { id: 'planay', name: 'Le Planay – Les Combettes', ref: [6.535, 45.660], village: [6.5413, 45.6714] },
    ],
    // official run list: no Lumiplan interactive map found through the API, although areches-beaufort.ski links
    // lumiplay.link/interactive-map/Areches-Beaufort (names tried 8 Dec 2026: Areches-Beaufort, areches-beaufort,
    // ArechesBeaufort, arechesbeaufort, Areches, Areches_Beaufort, areches_beaufort, ARECHES-BEAUFORT, Beaufortain,
    // beaufortain: all NOT_FOUND)
    OFFICIAL: null, // no Lumiplan interactive map reachable (checked 8 Dec 2026): OpenStreetMap alone
    MELT_POINT: [6.550, 45.655],
  },
  // ---- runs app (assets/pistes/): opening view, official map, texts. `unit`: 'sector' or 'resort' (villages) ----
  runsApp: {
    unit: 'sector', center: [6.550, 45.662], zoom: 13.0,
    official: { url: 'https://lumiplay.link/interactive-map/Areches-Beaufort/fr', host: 'lumiplay.link', of: { fr: 'd’Arêches-Beaufort', en: 'Arêches-Beaufort' } },
    short: { areches: 'Grand Mont', planay: 'Le Planay' },
    kicker: { fr: 'Arêches-Beaufort en chiffres', en: 'Arêches-Beaufort in numbers' },
    lead: { fr: 'Longueur, dénivelé, pente, soleil, neige : chaque piste d’Arêches et du Planay, calculée à partir du relief LiDAR de l’IGN et de la carte OpenStreetMap. Touchez une piste sur la carte pour ouvrir sa fiche.',
      en: 'Length, drop, slope, sun, snow: every run of Arêches and Le Planay, computed from the IGN LiDAR terrain and the OpenStreetMap map. Tap a run on the map to open its card.' },
    unitsNote: { fr: 'Arêches et Le Planay', en: 'Arêches and Le Planay' },
    weather: { fr: 'Neige & météo à Arêches-Beaufort', en: 'Snow & weather at Arêches-Beaufort' },
    calib: { fr: 'calée sur Les Sybelles (même méthode)', en: 'calibrated on Les Sybelles (same method)' },
  },
};

export const RESORTS = {
  'areches-beaufort': {
    id: 'areches-beaufort', name: 'Arêches-Beaufort', app: 'Arêches Météo',
    at: { fr: 'à Arêches-Beaufort', en: 'at Arêches-Beaufort' }, of: { fr: 'd’Arêches-Beaufort', en: 'of Arêches-Beaufort' },
    region: { fr: 'Beaufortain, Savoie', en: 'Beaufortain, Savoie' },
    // Front de neige: Arêches, bottom of the Grand Mont chairlift (BD TOPO 1,027 m; IGN "Arêches" 986 m at the gazetteer
    // point, lower in the village). Top: Téléski du Col de la Forclaz top station, BD TOPO 2,339 m, below the Col de la
    // Forclaz (IGN, RGE ALTI 2,374 m). low: Beaufort (IGN, town hall, 741 m), the valley town below.
    lat: 45.6852, lon: 6.5659, elev: 1030,
    base: { z: 1030, name: 'Arêches' },
    top: { z: 2339, at: [45.6365, 6.5508], name: 'Col de la Forclaz', short: 'La Forclaz' },
    low: { z: 741, name: 'Beaufort' },
    levels: [
      { z: 1030, fr: 'Arêches', en: 'Arêches' },
      { z: 1201, fr: 'Le Planay', en: 'Le Planay' },
      { z: 1742, fr: 'Le Cuvy', en: 'Le Cuvy' },
      { z: 2137, fr: 'Les Combettes (sommet)', en: 'Les Combettes (top)' },
      { z: 2339, fr: 'Col de la Forclaz', en: 'Col de la Forclaz' },
    ],
    map: { center: [6.5500, 45.6620], zoom: 13.0, view3d: { bearing: 200, zoom: 13.2, center: [6.5500, 45.6600] } },
    resortPage: { fr: 'https://www.areches-beaufort.com/', en: 'https://en.areches-beaufort.com/' },
    camsPage: 'https://www.areches-beaufort.com/pratique/webcams/',
    // Météo-France avalanche bulletin (BERA): massif Beaufortain (meteofrance.com page answers 200, 8 Dec 2026)
    ava: { fr: 'massif du Beaufortain', en: 'Beaufortain massif', pick: 'Beaufortain', url: 'https://meteofrance.com/meteo-montagne/beaufortain' },
    avaMassif: 'Beaufortain',
    dataDir: '',
  },
};

// Météo-France stations (positions and elevations as listed by Météo-France; slope/aspect from IGN RGE ALTI ±50 m)
// nivo: the resort's manual snow observations ("Areches", 1,209 m, at Le Planay; 06 UTC in the ski season; last report
// 6 Apr 2026: the season has not started there yet on 8 Dec 2026).
// auto: Beaufort-sur-Doron (1,036 m, 1 km north of the front de neige) measures temperature and precipitation every hour but no snow depth
// (only now and then at 06 UTC); the nearest automatic station with temperature, precipitation and snow depth every
// hour is the Col des Saisies (1,614 m, 8 km north).
const NIVO = { id: '73034400', name: 'Arêches', short: 'Arêches', elev: 1209, lat: 45.671333, lon: 6.5405, kind: 'nivo',
  at: { fr: 'à Arêches', en: 'at Arêches' }, of: { fr: 'd’Arêches', en: 'of Arêches' } };
const AUTO = { id: '73132003', name: 'Col des Saisies', short: 'Col des Saisies', elev: 1614, lat: 45.755, lon: 6.535333, km: 8, kind: 'auto',
  at: { fr: 'au col des Saisies', en: 'at the Col des Saisies' }, of: { fr: 'du col des Saisies', en: 'of the Col des Saisies' } };

export const COMMON = {
  nivo: NIVO, auto: AUTO,
  stations: [NIVO, AUTO],
  // Météo-France stations measuring snow depth within ~20 km, used to calibrate the snow-on-the-ground model; slope (°)
  // and aspect (direction faced, ° from N) from IGN RGE ALTI over ±50 m
  snowStations: [
    { id: '73034400', name: 'Arêches', elev: 1209, lat: 45.671333, lon: 6.5405, manual: true, slope: 9, aspect: 45 },
    // automatic station; snow depth read now and then (30 cm on 1 Feb 2026, 06 UTC)
    { id: '73034002', name: 'Beaufort-sur-Doron', elev: 1036, lat: 45.691, lon: 6.568667, slope: 10, aspect: 304 },
    { id: '73093001', name: 'Grande Parei (Nivose)', elev: 2260, lat: 45.614667, lon: 6.6475, slope: 12, aspect: 139 },
    { id: '73132003', name: 'Col des Saisies', elev: 1614, lat: 45.755, lon: 6.535333, slope: 4, aspect: 141 },
    { id: '73132400', name: 'Les Saisies', elev: 1636, lat: 45.758333, lon: 6.528833, manual: true, slope: 2, aspect: 244 },
    { id: '73054001', name: 'Bourg-Saint-Maurice', elev: 865, lat: 45.612667, lon: 6.763333, slope: 5, aspect: 103 },
    { id: '74085406', name: 'Les Contamines-Montjoie', elev: 1780, lat: 45.791833, lon: 6.699833, manual: true, slope: 5, aspect: 46 },
  ],
  bounds: [[6.42, 45.58], [6.68, 45.77]],
  // map labels (IGN geocoder positions, RGE ALTI elevations at those points)
  places: [
    { name: 'Arêches', lat: 45.6893, lon: 6.5660, z: 986, kind: 'village' },
    { name: 'Le Planay', lat: 45.6729, lon: 6.5398, z: 1201, kind: 'hamlet' },
    { name: 'Piapolay', lat: 45.6665, lon: 6.5389, z: 1444, kind: 'hamlet' },
    { name: 'Les Combettes', lat: 45.6579, lon: 6.5430, z: 1635, kind: 'hamlet' },
    { name: 'Beaufort', lat: 45.7177, lon: 6.5757, z: 741, kind: 'hamlet' },
    { name: 'Col de la Forclaz', lat: 45.6365, lon: 6.5508, z: 2374, kind: 'peak' },
    { name: 'La Légette du Grand Mont', lat: 45.6461, lon: 6.5276, z: 2364, kind: 'peak' },
    { name: 'Grand Mont', lat: 45.6319, lon: 6.5368, z: 2684, kind: 'peak', noValue: true },
    { name: 'Col du Pré', lat: 45.6903, lon: 6.5981, z: 1704, kind: 'peak' },
    { name: 'Col de la Bâthie', lat: 45.6557, lon: 6.5177, z: 1890, kind: 'peak' },
  ],
};

// Tabular API resources of Météo-France hourly data for département 73 (data.gouv.fr)
export const MF = {
  latest: '7c18ae09-a2bb-49f5-9f0d-990bc8df78ef', // HOR_departement_73_periode_2025-2026
  previous: '10fcc3fa-d8cf-4b5d-bdda-e758939defdf', // HOR_departement_73_periode_2020-2024
};

// Webcams (areches-beaufort.com/pratique/webcams/): Trinum stills overwritten in place, with a Webcam-hd viewer page
// (`link`); each answered 200 with an image of 8 Dec 2026.
const TRINUM = 'https://www.trinum.com/ibox/ftpcam/';
const VIEWER = 'https://app.webcam-hd.com/areches-beaufort/';
const ARECHES_CAMS = [
  { id: 'planay', still: `${TRINUM}areches-beaufort_planay.jpg`, link: `${VIEWER}planay`, fr: 'Le Planay', en: 'Le Planay', subFr: 'Départ du télésiège de Piapolay · 1 200 m', subEn: 'Piapolay chairlift bottom · 1,200 m' },
  { id: 'cuvy', still: `${TRINUM}areches-beaufort_cuvy.jpg`, link: `${VIEWER}cuvy`, fr: 'Le Cuvy', en: 'Le Cuvy', subFr: 'Secteur du Grand Mont', subEn: 'Grand Mont sector' },
  { id: 'bonnets-rouges', still: `${TRINUM}areches-beaufort_forclaz.jpg`, link: `${VIEWER}bonnets-rouges`, fr: 'Bonnets Rouges', en: 'Bonnets Rouges', subFr: 'Vers le col de la Forclaz', subEn: 'Towards the Col de la Forclaz' },
  { id: 'combettes', still: `${TRINUM}areches-beaufort_sommet-combettes.jpg`, link: `${VIEWER}sommet-combettes`, fr: 'Sommet des Combettes', en: 'Top of Les Combettes', subFr: 'Sur les pistes · 2 140 m', subEn: 'On the slopes · 2,140 m' },
];
export const cams = () => ARECHES_CAMS;
