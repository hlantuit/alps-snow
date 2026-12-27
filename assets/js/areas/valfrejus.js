// Valfréjus (Maurienne, Savoie): one village, which is also its own domain (/valfrejus/, /valfrejus/pistes/).
// The ski area climbs from the resort (1,550 m, above Modane) by the Arrondaz gondola to Punta Bagna (2,737 m).
// Positions and elevations: IGN (geocoder, RGE ALTI; lift ends from BD TOPO transport_par_cable); top: Lumiplan
// bulletin point "Punta Bagna"; stations: Météo-France hourly data of département 73; avalanche massif: Météo-France
// mountain page of Valfréjus (8 Dec 2026).
export const DOMAIN = { id: 'valfrejus', name: 'Valfréjus', region: { fr: 'Maurienne, Savoie', en: 'Maurienne, Savoie' },
  at: { fr: 'à Valfréjus', en: 'at Valfréjus' }, of: { fr: 'de Valfréjus', en: 'of Valfréjus' }, mapLabel: 'Relief de Valfréjus',
  credits: { fr: 'Webcams <a href="https://www.valfrejus.com/webcam/" target="_blank" rel="noopener">Valfréjus</a> (Skaping) · bulletin de la station Lumiplan',
    en: 'Webcams <a href="https://www.valfrejus.com/webcam/" target="_blank" rel="noopener">Valfréjus</a> (Skaping) · resort report Lumiplan' },
  // ---- the box of the domain (lon/lat): map, IGN vectors, OpenStreetMap runs, Sentinel-2 snow ----
  // the resort and Le Charmaix (north) to Punta Bagna and the Pointe du Fréjus (south), La Turra (west) to the Pointe
  // d'Arrondaz (east); La Norma's lifts start just east of the box (6.697 E)
  bbox: { s: 45.13, w: 6.62, n: 45.19, e: 6.70 },
  snowAoi: [6.620, 45.130, 6.700, 45.190],
  // resort snow report (data/resort.json): the Lumiplan bulletin "valfrejus". On 8 Dec 2026 only its "Valfréjus
  // Village" point (1,550 m) is current; "Punta Bagna" (2,737 m) still shows last season's figures (dropped by the
  // parser until the resort updates it).
  report: { source: 'lumiplan', station: 'valfrejus' },
  // ---- runs pipeline (scripts/pistes/) ----
  runs: {
    KEEP: {},
    OTHER_AREAS: /norma/i,
    EXCLUDE_NAMES: /^$/,
    // Sectors ("resorts" in the code): a run belongs to the sector whose reference point is nearest to the run's
    // bottom half. `village` = the bottom station used for "top to village" routes (BD TOPO bottom of the Arrondaz
    // gondola); `ref` = a point in the ski area (chosen on the map, not measured).
    RESORTS: [
      { id: 'valfrejus', name: 'Valfréjus', ref: [6.662, 45.157], village: [6.6524, 45.1725] },
    ],
    OFFICIAL: null, // no Lumiplan interactive map for Valfréjus (names tried 8 Dec 2026: Valfrejus, valfrejus, ValFrejus, Val-Frejus, val-frejus, Valfrejus-Ski): OpenStreetMap alone
    MELT_POINT: [6.665, 45.157],
  },
  // ---- runs app (assets/pistes/): opening view, official map, texts. `unit`: 'sector' or 'resort' (villages) ----
  runsApp: {
    unit: 'sector', center: [6.662, 45.158], zoom: 13.2,
    official: { url: 'https://www.valfrejus.ski/meteo-etat-des-pistes/', host: 'valfrejus.ski', of: { fr: 'de Valfréjus', en: 'Valfréjus' } },
    short: {},
    kicker: { fr: 'Valfréjus en chiffres', en: 'Valfréjus in numbers' },
    lead: { fr: 'Longueur, dénivelé, pente, soleil, neige : chaque piste de Valfréjus, de la station à Punta Bagna, calculée à partir du relief LiDAR de l’IGN et de la carte OpenStreetMap. Touchez une piste sur la carte pour ouvrir sa fiche.',
      en: 'Length, drop, slope, sun, snow: every run of Valfréjus, from the resort to Punta Bagna, computed from the IGN LiDAR terrain and the OpenStreetMap map. Tap a run on the map to open its card.' },
    unitsNote: { fr: 'un seul secteur', en: 'a single sector' },
    weather: { fr: 'Neige & météo à Valfréjus', en: 'Snow & weather at Valfréjus' },
    calib: { fr: 'calée sur Les Sybelles (même méthode)', en: 'calibrated on Les Sybelles (same method)' },
  },
};

export const RESORTS = {
  valfrejus: {
    id: 'valfrejus', name: 'Valfréjus', app: 'Valfréjus Météo',
    at: { fr: 'à Valfréjus', en: 'at Valfréjus' }, of: { fr: 'de Valfréjus', en: 'of Valfréjus' },
    region: { fr: 'Maurienne, Savoie', en: 'Maurienne, Savoie' },
    // front de neige: bottom of the Arrondaz gondola (BD TOPO; RGE ALTI 1,553 m; Lumiplan "Valfréjus Village" 1,550 m).
    // Top: Punta Bagna, 2,737 m (Lumiplan; BD TOPO chairlift top 2,733 m; Météo-France uses "2735m").
    lat: 45.1725, lon: 6.6524, elev: 1550,
    base: { z: 1550, name: 'Valfréjus' },
    top: { z: 2737, at: [45.1445, 6.6708], name: 'Punta Bagna', short: 'Punta Bagna' },
    // Modane (valley floor, IGN 1,063 m)
    low: { z: 1060, name: 'Modane' },
    levels: [
      { z: 1550, fr: 'Valfréjus', en: 'Valfréjus' },
      { z: 2227, fr: 'Arrondaz', en: 'Arrondaz' },
      { z: 2511, fr: 'Col d’Arrondaz', en: 'Col d’Arrondaz' },
      { z: 2737, fr: 'Punta Bagna', en: 'Punta Bagna' },
    ],
    map: { center: [6.6620, 45.1580], zoom: 13.2 },
    resortPage: { fr: 'https://www.valfrejus.ski/meteo-etat-des-pistes/', en: 'https://www.valfrejus.com/' },
    camsPage: 'https://www.valfrejus.com/webcam/',
    // Météo-France avalanche bulletin (BERA): Météo-France's Valfréjus page puts it in massif Haute-Maurienne (OPP11)
    ava: { fr: 'massif de la Haute-Maurienne', en: 'Haute-Maurienne massif', pick: 'Haute-Maurienne', url: 'https://meteofrance.com/meteo-montagne/haute-maurienne' },
    avaMassif: 'Haute-Maurienne',
    dataDir: '',
  },
};

// Météo-France stations (département 73; positions and elevations as listed by Météo-France).
// nivo: Valfréjus' manual snow observations (06 UTC) in the ski season, at 2,208 m near the top of the gondola (no
// observation yet this season on 8 Dec 2026; the last ones are of 10 Apr 2026).
// auto: La Norma SAPC (1,985 m, ~5 km east), the nearest automatic station with temperature, precipitation and snow depth.
const NIVO = { id: '73157400', name: 'Val Fréjus', short: 'Valfréjus', elev: 2208, lat: 45.155833, lon: 6.664833, kind: 'nivo',
  at: { fr: 'à Valfréjus', en: 'at Valfréjus' }, of: { fr: 'de Valfréjus', en: 'of Valfréjus' } };
const AUTO = { id: '73322001', name: 'La Norma', short: 'La Norma', elev: 1985, lat: 45.190667, lon: 6.7035, km: 5, kind: 'auto',
  at: { fr: 'à La Norma', en: 'at La Norma' }, of: { fr: 'de La Norma', en: 'of La Norma' } };

export const COMMON = {
  nivo: NIVO, auto: AUTO,
  stations: [NIVO, AUTO],
  // Météo-France stations measuring snow depth within ~20 km, used to calibrate the snow-on-the-ground model; slope (°)
  // and aspect (direction faced, ° from N) from IGN RGE ALTI over ±50 m
  snowStations: [
    { id: '73157400', name: 'Val Fréjus', elev: 2208, lat: 45.155833, lon: 6.664833, manual: true, slope: 7, aspect: 252 },
    { id: '73322001', name: 'La Norma', elev: 1985, lat: 45.190667, lon: 6.7035, slope: 25, aspect: 315 },
    { id: '73194401', name: 'Orelle', elev: 2356, lat: 45.247833, lon: 6.571, manual: true, slope: 5, aspect: 160 },
    { id: '73306401', name: 'Les Rochilles (nivose)', elev: 2444, lat: 45.085, lon: 6.469, slope: 10, aspect: 350 },
    { id: '73306403', name: 'Valloire', elev: 2295, lat: 45.160833, lon: 6.4635, manual: true, slope: 17, aspect: 339 },
    { id: '73144404', name: 'Val Cenis (La Berche)', elev: 2101, lat: 45.274167, lon: 6.922333, manual: true, slope: 18, aspect: 327 },
  ],
  bounds: [[6.55, 45.08], [6.78, 45.24]],
  // map labels (IGN geocoder positions, RGE ALTI elevations; lift tops from BD TOPO)
  places: [
    { name: 'Valfréjus', lat: 45.1723, lon: 6.6538, z: 1581, kind: 'village' },
    { name: 'Modane', lat: 45.1990, lon: 6.6675, z: 1063, kind: 'hamlet' },
    { name: 'Chalets d’Arrondaz', lat: 45.1546, lon: 6.6619, z: 2229, kind: 'hamlet' },
    { name: 'La Turra', lat: 45.1565, lon: 6.6340, z: 2279, kind: 'hamlet' },
    { name: 'Col d’Arrondaz', lat: 45.1453, lon: 6.6598, z: 2511, kind: 'peak' },
    { name: 'Pointe d’Arrondaz', lat: 45.1529, lon: 6.6792, z: 2729, kind: 'peak' },
    { name: 'Punta Bagna', lat: 45.1445, lon: 6.6708, z: 2733, kind: 'peak' },
    { name: 'Pointe du Fréjus', lat: 45.1402, lon: 6.6803, z: 2931, kind: 'peak' },
  ],
};

// Tabular API resources of Météo-France hourly data for département 73 (data.gouv.fr)
export const MF = {
  latest: '7c18ae09-a2bb-49f5-9f0d-990bc8df78ef', // HOR_departement_73_periode_2025-2026
  previous: '10fcc3fa-d8cf-4b5d-bdda-e758939defdf', // HOR_departement_73_periode_2020-2024
};

// Webcams: Skaping panoramas listed on valfrejus.com/webcam/. A still every `step` minutes (Paris time, at minute
// `offset`) in the public archive (path); `page` (Skaping viewer) opens as the live view. Archive probed on 8 Dec 2026.
// Left out: "Arrondaz" (skaping.com/valfrejus/arrondaz), whose captures have no archive thumbnails at fixed times.
const SK = 'https://www.skaping.com/';
const VALFREJUS_CAMS = [
  { id: 'front-de-neige', page: `${SK}valfrejus/tc-arrondaz`, path: 'valfrejus/tc-arrondaz', step: 5, offset: 0, fr: 'Front de neige', en: 'Snow front', subFr: 'Valfréjus · 1 550 m', subEn: 'Valfréjus · 1,550 m' },
  { id: 'petit-vallon', page: `${SK}valfrejus/petit-vallon`, path: 'valfrejus/petit-vallon/panoramique', step: 10, offset: 0, fr: 'Petit Vallon', en: 'Petit Vallon', subFr: 'Valfréjus · sur les pistes', subEn: 'Valfréjus · on the slopes' },
  { id: 'punta-bagna', page: `${SK}valfrejus/puntabagna`, path: 'valfrejus_puntabagna', step: 10, offset: 0, fr: 'Punta Bagna', en: 'Punta Bagna', subFr: 'Haut du domaine · 2 737 m', subEn: 'Top of the ski area · 2,737 m' },
];
export const cams = () => VALFREJUS_CAMS;
