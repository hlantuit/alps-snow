// La Norma (Haute-Maurienne, Savoie): one village, which is also its own domain (/la-norma/, /la-norma/pistes/).
// A car-free resort above Modane and Villarodin-Bourget, from 1,350 m to the Norma 2 chairlift (2,750 m).
// Positions and elevations: IGN (geocoder, RGE ALTI; lift ends from BD TOPO transport_par_cable); top: Lumiplan
// bulletin point "Norma 2"; stations: Météo-France hourly data of département 73; avalanche massif: Météo-France
// mountain page of La Norma (8 Dec 2026).
export const DOMAIN = { id: 'la-norma', name: 'La Norma', region: { fr: 'Haute-Maurienne, Savoie', en: 'Haute-Maurienne, Savoie' },
  at: { fr: 'à La Norma', en: 'at La Norma' }, of: { fr: 'de La Norma', en: 'of La Norma' }, mapLabel: 'Relief de La Norma',
  credits: { fr: 'Webcams <a href="https://www.la-norma.fr/webcam/" target="_blank" rel="noopener">La Norma</a> (Skaping) · bulletin de la station Lumiplan',
    en: 'Webcams <a href="https://www.la-norma.fr/en/webcam/" target="_blank" rel="noopener">La Norma</a> (Skaping) · resort report Lumiplan' },
  // ---- the box of the domain (lon/lat): map, IGN vectors, OpenStreetMap runs, Sentinel-2 snow ----
  // the resort and Villarodin (north) to the summit of La Norma (south), the Carrelet chairlift (west) to the Clot
  // chairlift (east); Valfréjus' lifts stay west of 6.671 E, outside the box
  bbox: { s: 45.17, w: 6.685, n: 45.21, e: 6.745 },
  snowAoi: [6.685, 45.170, 6.745, 45.210],
  // resort snow report (data/resort.json): the Lumiplan bulletin "la-norma". On 8 Dec 2026 only its "Front de Neige
  // La Norma" point (1,350 m) is current; "Norma 2" (2,750 m) still shows last season's figures (dropped by the parser
  // until the resort updates it).
  report: { source: 'lumiplan', station: 'la-norma' },
  // ---- runs pipeline (scripts/pistes/) ----
  runs: {
    KEEP: {},
    OTHER_AREAS: /fr[ée]jus|aussois/i,
    EXCLUDE_NAMES: /^$/,
    // Sectors ("resorts" in the code): a run belongs to the sector whose reference point is nearest to the run's
    // bottom half. `village` = the bottom station used for "top to village" routes (BD TOPO bottom of the Mélezet
    // gondola); `ref` = a point in the ski area (chosen on the map, not measured).
    RESORTS: [
      { id: 'la-norma', name: 'La Norma', ref: [6.712, 45.190], village: [6.6967, 45.2002] },
    ],
    OFFICIAL: null, // no Lumiplan interactive map for La Norma (names tried 8 Dec 2026: La-Norma, la-norma, LaNorma, lanorma, Norma, LaNorma1350, La-Norma-Haute-Maurienne): OpenStreetMap alone
    MELT_POINT: [6.712, 45.190],
  },
  // ---- runs app (assets/pistes/): opening view, official map, texts. `unit`: 'sector' or 'resort' (villages) ----
  runsApp: {
    unit: 'sector', center: [6.712, 45.190], zoom: 13.3,
    official: { url: 'https://www.la-norma.ski/meteo-et-etat-des-pistes/', host: 'la-norma.ski', of: { fr: 'de La Norma', en: 'La Norma' } },
    short: {},
    kicker: { fr: 'La Norma en chiffres', en: 'La Norma in numbers' },
    lead: { fr: 'Longueur, dénivelé, pente, soleil, neige : chaque piste de La Norma, de la station au sommet de Norma 2, calculée à partir du relief LiDAR de l’IGN et de la carte OpenStreetMap. Touchez une piste sur la carte pour ouvrir sa fiche.',
      en: 'Length, drop, slope, sun, snow: every run of La Norma, from the resort to the top of Norma 2, computed from the IGN LiDAR terrain and the OpenStreetMap map. Tap a run on the map to open its card.' },
    unitsNote: { fr: 'un seul secteur', en: 'a single sector' },
    weather: { fr: 'Neige & météo à La Norma', en: 'Snow & weather at La Norma' },
    calib: { fr: 'calée sur Les Sybelles (même méthode)', en: 'calibrated on Les Sybelles (same method)' },
  },
};

export const RESORTS = {
  'la-norma': {
    id: 'la-norma', name: 'La Norma', app: 'La Norma Météo',
    at: { fr: 'à La Norma', en: 'at La Norma' }, of: { fr: 'de La Norma', en: 'of La Norma' },
    region: { fr: 'Haute-Maurienne, Savoie', en: 'Haute-Maurienne, Savoie' },
    // front de neige (IGN geocoder "Station de ski de la Norma", RGE ALTI 1,360 m; Mélezet gondola bottom 1,367 m in
    // BD TOPO; Lumiplan "Front de Neige" 1,350 m). Top: Norma 2, 2,750 m (Lumiplan and Météo-France "2750m"; BD TOPO
    // chairlift top 2,727 m; the summit of La Norma itself is 2,909 m, not lift-served).
    lat: 45.2005, lon: 6.6970, elev: 1360,
    base: { z: 1360, name: 'La Norma' },
    top: { z: 2750, at: [45.1797, 6.7163], name: 'Norma 2', short: 'Norma 2' },
    // Villarodin (IGN, town-hall annex, RGE ALTI 1,179 m)
    low: { z: 1180, name: 'Villarodin' },
    levels: [
      { z: 1360, fr: 'La Norma', en: 'La Norma' },
      { z: 1991, fr: 'Le Mélezet', en: 'Le Mélezet' },
      { z: 2314, fr: 'L’Arlette', en: 'L’Arlette' },
      { z: 2750, fr: 'Norma 2', en: 'Norma 2' },
    ],
    map: { center: [6.7120, 45.1900], zoom: 13.3 },
    resortPage: { fr: 'https://www.la-norma.ski/meteo-et-etat-des-pistes/', en: 'https://www.la-norma.ski/meteo-et-etat-des-pistes/' },
    camsPage: 'https://www.la-norma.fr/webcam/',
    // Météo-France avalanche bulletin (BERA): Météo-France's La Norma page puts it in massif Haute-Maurienne (OPP11)
    ava: { fr: 'massif de la Haute-Maurienne', en: 'Haute-Maurienne massif', pick: 'Haute-Maurienne', url: 'https://meteofrance.com/meteo-montagne/haute-maurienne' },
    avaMassif: 'Haute-Maurienne',
    dataDir: '',
  },
};

// Météo-France stations (département 73; positions and elevations as listed by Météo-France).
// nivo: La Norma has no manual snow station; the nearest one is Valfréjus (2,208 m, ~5 km west; observations at
// 06 UTC in the ski season, none yet on 8 Dec 2026).
// auto: La Norma SAPC (1,985 m, in the ski area near the top of the Mélezet gondola): temperature, precipitation and
// snow depth every hour.
const NIVO = { id: '73157400', name: 'Val Fréjus', short: 'Valfréjus', elev: 2208, lat: 45.155833, lon: 6.664833, km: 5, kind: 'nivo',
  at: { fr: 'à Valfréjus', en: 'at Valfréjus' }, of: { fr: 'de Valfréjus', en: 'of Valfréjus' } };
const AUTO = { id: '73322001', name: 'La Norma', short: 'La Norma', elev: 1985, lat: 45.190667, lon: 6.7035, kind: 'auto',
  at: { fr: 'à La Norma', en: 'at La Norma' }, of: { fr: 'de La Norma', en: 'of La Norma' } };

export const COMMON = {
  nivo: NIVO, auto: AUTO,
  stations: [NIVO, AUTO],
  // Météo-France stations measuring snow depth within ~20 km, used to calibrate the snow-on-the-ground model; slope (°)
  // and aspect (direction faced, ° from N) from IGN RGE ALTI over ±50 m
  snowStations: [
    { id: '73322001', name: 'La Norma', elev: 1985, lat: 45.190667, lon: 6.7035, slope: 25, aspect: 315 },
    { id: '73157400', name: 'Val Fréjus', elev: 2208, lat: 45.155833, lon: 6.664833, manual: true, slope: 7, aspect: 252 },
    { id: '73194401', name: 'Orelle', elev: 2356, lat: 45.247833, lon: 6.571, manual: true, slope: 5, aspect: 160 },
    { id: '73144404', name: 'Val Cenis (La Berche)', elev: 2101, lat: 45.274167, lon: 6.922333, manual: true, slope: 18, aspect: 327 },
    { id: '73306401', name: 'Les Rochilles (nivose)', elev: 2444, lat: 45.085, lon: 6.469, slope: 10, aspect: 350 },
    { id: '73306403', name: 'Valloire', elev: 2295, lat: 45.160833, lon: 6.4635, manual: true, slope: 17, aspect: 339 },
  ],
  bounds: [[6.60, 45.12], [6.83, 45.27]],
  // map labels (IGN geocoder positions, RGE ALTI elevations; lift tops from BD TOPO)
  places: [
    { name: 'La Norma', lat: 45.2014, lon: 6.6986, z: 1363, kind: 'village' },
    { name: 'Villarodin', lat: 45.2084, lon: 6.7113, z: 1179, kind: 'hamlet' },
    { name: 'Avrieux', lat: 45.2142, lon: 6.7173, z: 1105, kind: 'hamlet' },
    { name: 'Modane', lat: 45.1990, lon: 6.6675, z: 1063, kind: 'hamlet' },
    { name: 'Le Mélezet', lat: 45.1885, lon: 6.7003, z: 1983, kind: 'hamlet' },
    { name: 'Norma 2', lat: 45.1797, lon: 6.7163, z: 2727, kind: 'peak' },
    { name: 'La Norma', lat: 45.1772, lon: 6.7192, z: 2909, kind: 'peak' },
  ],
};

// Tabular API resources of Météo-France hourly data for département 73 (data.gouv.fr)
export const MF = {
  latest: '7c18ae09-a2bb-49f5-9f0d-990bc8df78ef', // HOR_departement_73_periode_2025-2026
  previous: '10fcc3fa-d8cf-4b5d-bdda-e758939defdf', // HOR_departement_73_periode_2020-2024
};

// Webcams: Skaping panoramas listed on la-norma.fr/webcam/. A still every `step` minutes (Paris time, at minute
// `offset`) in the public archive (path); `page` (Skaping viewer) opens as the live view. Archive probed on 8 Dec 2026.
// Left out: the Viewsurf camera of the same page (no fixed public still URL).
const SK = 'https://www.skaping.com/';
const NORMA_CAMS = [
  { id: 'fontaine-aux-oiseaux', page: `${SK}la-norma/fontaine-aux-oiseaux`, path: 'la-norma/fontaine-aux-oiseaux', step: 10, offset: 0, fr: 'Fontaine aux Oiseaux', en: 'Fontaine aux Oiseaux', subFr: 'Front de neige · 1 360 m', subEn: 'Snow front · 1,360 m' },
  { id: 'carrelet', page: `${SK}la-norma/carrelet`, path: 'la-norma/carrelet', step: 10, offset: 0, fr: 'Carrelet', en: 'Carrelet', subFr: 'La Norma · sur les pistes', subEn: 'La Norma · on the slopes' },
];
export const cams = () => NORMA_CAMS;
