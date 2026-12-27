// Val Cenis (Haute-Maurienne, Savoie): one village, which is also its own domain (/val-cenis/, /val-cenis/pistes/).
// The ski area links Lanslebourg, Lanslevillard and Termignon below the Col du Mont-Cenis. Positions and elevations:
// IGN (geocoder, RGE ALTI; lift tops from BD TOPO transport_par_cable); stations: Météo-France hourly data of
// département 73; avalanche massif: Météo-France mountain page of Val Cenis (8 Dec 2026).
export const DOMAIN = { id: 'val-cenis', name: 'Val Cenis', region: { fr: 'Haute-Maurienne, Savoie', en: 'Haute-Maurienne, Savoie' },
  at: { fr: 'à Val Cenis', en: 'at Val Cenis' }, of: { fr: 'de Val Cenis', en: 'of Val Cenis' }, mapLabel: 'Relief de Val Cenis',
  credits: { fr: 'Webcams <a href="https://www.valcenis.com/webcams/" target="_blank" rel="noopener">Val Cenis</a> (Trinum / Webcam-hd)',
    en: 'Webcams <a href="https://www.valcenis.com/en/webcams/" target="_blank" rel="noopener">Val Cenis</a> (Trinum / Webcam-hd)' },
  // ---- the box of the domain (lon/lat): map, IGN vectors, OpenStreetMap runs, Sentinel-2 snow ----
  // Termignon (west) to Plan Cardinal and the Arcelle (east), the Col de la Met / Lac du Mont-Cenis (south) to the
  // valley north of Lanslevillard
  bbox: { s: 45.22, w: 6.78, n: 45.32, e: 6.98 },
  snowAoi: [6.780, 45.220, 6.980, 45.320],
  // no resort report: Val Cenis publishes its snow report through Skionlive (skionlive.com), not Lumiplan
  // ---- runs pipeline (scripts/pistes/) ----
  runs: {
    // No other ski area inside the box (Bessans' cross-country area is further east, Aussois further west)
    KEEP: {},
    OTHER_AREAS: /aussois|bessans|norma/i,
    EXCLUDE_NAMES: /^$/,
    // Sectors ("resorts" in the code): a run belongs to the sector whose reference point is nearest to the run's
    // bottom half. `village` = the bottom station used for "top to village" routes.
    RESORTS: [
      { id: 'lanslebourg', name: 'Lanslebourg', ref: [6.895, 45.272], village: [6.8830, 45.2854] },
      { id: 'lanslevillard', name: 'Lanslevillard', ref: [6.928, 45.275], village: [6.9108, 45.2895] },
      { id: 'termignon', name: 'Termignon', ref: [6.855, 45.265], village: [6.8153, 45.2793] },
    ],
    // No Lumiplan interactive map found for Val Cenis (names tried: val-cenis, Val-Cenis, valcenis, ValCenis,
    // val-cenis-vanoise, haute-maurienne-vanoise, …): best candidate left here; fetch-official keeps nothing if it
    // fails. TO BE DECIDED by the coordinator.
    OFFICIAL: null, // no Lumiplan interactive map for Val Cenis (checked 8 Dec 2026; the resort uses Skionlive): OpenStreetMap alone
    MELT_POINT: [6.90, 45.27],
  },
  // ---- runs app (assets/pistes/): opening view, official map, texts. `unit`: 'sector' or 'resort' (villages) ----
  runsApp: {
    unit: 'sector', center: [6.885, 45.272], zoom: 12.3,
    official: { url: 'https://www.valcenis.com/info-neige-et-pistes-alpin/', host: 'valcenis.com', of: { fr: 'de Val Cenis', en: 'Val Cenis' } },
    short: {},
    kicker: { fr: 'Val Cenis en chiffres', en: 'Val Cenis in numbers' },
    lead: { fr: 'Longueur, dénivelé, pente, soleil, neige : chaque piste de Val Cenis, de Termignon à Lanslevillard, calculée à partir du relief LiDAR de l’IGN et de la carte OpenStreetMap. Touchez une piste sur la carte pour ouvrir sa fiche.',
      en: 'Length, drop, slope, sun, snow: every run of Val Cenis, from Termignon to Lanslevillard, computed from the IGN LiDAR terrain and the OpenStreetMap map. Tap a run on the map to open its card.' },
    unitsNote: { fr: 'Lanslebourg, Lanslevillard et Termignon', en: 'Lanslebourg, Lanslevillard and Termignon' },
    weather: { fr: 'Neige & météo à Val Cenis', en: 'Snow & weather at Val Cenis' },
    calib: { fr: 'calée sur Les Sybelles (même méthode)', en: 'calibrated on Les Sybelles (same method)' },
  },
};

export const RESORTS = {
  'val-cenis': {
    id: 'val-cenis', name: 'Val Cenis', app: 'Val Cenis Météo',
    at: { fr: 'à Val Cenis', en: 'at Val Cenis' }, of: { fr: 'de Val Cenis', en: 'of Val Cenis' },
    region: { fr: 'Haute-Maurienne, Savoie', en: 'Haute-Maurienne, Savoie' },
    // Lanslebourg, village centre (IGN, RGE ALTI 1,398 m); Lanslevillard 1,483 m, Termignon 1,296 m. Top: La Met
    // chairlift (BD TOPO 2,743 m; IGN Col de la Met 2,731 m; the resort's "2,800 m" is a rounded figure).
    lat: 45.2854, lon: 6.8830, elev: 1400,
    base: { z: 1400, name: 'Lanslebourg' },
    top: { z: 2743, at: [45.2611, 6.9328], name: 'Col de la Met', short: 'Col de la Met' },
    low: { z: 1300, name: 'Termignon' },
    levels: [
      { z: 1300, fr: 'Termignon', en: 'Termignon' },
      { z: 1400, fr: 'Lanslebourg', en: 'Lanslebourg' },
      { z: 2083, fr: 'Col du Mont-Cenis', en: 'Col du Mont-Cenis' },
      { z: 2518, fr: 'Plan Cardinal', en: 'Plan Cardinal' },
      { z: 2743, fr: 'Col de la Met', en: 'Col de la Met' },
    ],
    map: { center: [6.8900, 45.2700], zoom: 12.4 },
    resortPage: { fr: 'https://www.valcenis.com/info-neige-et-pistes-alpin/', en: 'https://www.valcenis.com/en/' },
    camsPage: 'https://www.valcenis.com/webcams/',
    // Météo-France avalanche bulletin (BERA): Val Cenis is in massif Haute-Maurienne (OPP11)
    ava: { fr: 'massif de la Haute-Maurienne', en: 'Haute-Maurienne massif', pick: 'Haute-Maurienne', url: 'https://meteofrance.com/meteo-montagne/haute-maurienne' },
    avaMassif: 'Haute-Maurienne',
    dataDir: '',
  },
};

// Météo-France stations (département 73). nivo: Val Cenis' manual snow observations at La Berche (2,101 m, in the ski
// area) in the ski season. auto: the automatic stations of Val Cenis itself (Mont Cenis 2,032 m, Termignon 1,280 m)
// measure no snow depth; Bessans (1,731 m, 10 km up the valley) is the nearest with temperature, precipitation and
// snow depth every hour, all year.
const NIVO = { id: '73144404', name: 'Val Cenis (La Berche)', short: 'La Berche', elev: 2101, lat: 45.274167, lon: 6.922333, kind: 'nivo',
  at: { fr: 'à Val Cenis', en: 'at Val Cenis' }, of: { fr: 'de Val Cenis', en: 'of Val Cenis' } };
const AUTO = { id: '73040005', name: 'Bessans', short: 'Bessans', elev: 1731, lat: 45.322833, lon: 7.002333, kind: 'auto',
  at: { fr: 'à Bessans', en: 'at Bessans' }, of: { fr: 'de Bessans', en: 'of Bessans' } };

export const COMMON = {
  nivo: NIVO, auto: AUTO,
  stations: [NIVO, AUTO],
  // Météo-France stations measuring snow depth in Haute-Maurienne (within ~20 km), used to calibrate the
  // snow-on-the-ground model; slope (°) and aspect (direction faced, ° from N) from IGN RGE ALTI over ±50 m
  snowStations: [
    { id: '73144404', name: 'Val Cenis (La Berche)', elev: 2101, lat: 45.274167, lon: 6.922333, manual: true, slope: 18, aspect: 327 },
    { id: '73040005', name: 'Bessans', elev: 1731, lat: 45.322833, lon: 7.002333, slope: 0, aspect: 253 },
    { id: '73040400', name: 'Bessans (nivo)', elev: 1713, lat: 45.320667, lon: 6.995333, manual: true, slope: 8, aspect: 358 },
    { id: '73047401', name: 'Bonneval-sur-Arc', elev: 1830, lat: 45.373667, lon: 7.057167, manual: true, slope: 13, aspect: 345 },
    { id: '73040402', name: 'Bonneval (Nivose)', elev: 2741, lat: 45.351667, lon: 7.051167, slope: 9, aspect: 303 },
    { id: '73322001', name: 'La Norma', elev: 1985, lat: 45.190667, lon: 6.7035, slope: 25, aspect: 315 },
    { id: '73157400', name: 'Val Fréjus', elev: 2208, lat: 45.155833, lon: 6.664833, manual: true, slope: 7, aspect: 252 },
  ],
  bounds: [[6.65, 45.15], [7.10, 45.40]],
  // map labels (IGN geocoder positions, RGE ALTI elevations; lift tops from BD TOPO)
  places: [
    { name: 'Lanslebourg', lat: 45.2854, lon: 6.8830, z: 1398, kind: 'village' },
    { name: 'Lanslevillard', lat: 45.2895, lon: 6.9108, z: 1483, kind: 'hamlet' },
    { name: 'Termignon', lat: 45.2793, lon: 6.8153, z: 1296, kind: 'hamlet' },
    { name: 'Sollières', lat: 45.2618, lon: 6.8057, z: 1267, kind: 'hamlet' },
    { name: 'Col du Mont-Cenis', lat: 45.2599, lon: 6.9008, z: 2083, kind: 'peak' },
    { name: 'Col de la Met', lat: 45.2611, lon: 6.9328, z: 2731, kind: 'peak' },
    { name: 'Plan Cardinal', lat: 45.2744, lon: 6.9442, z: 2518, kind: 'peak' },
    { name: 'Le Grand Coin', lat: 45.2582, lon: 6.8690, z: 2789, kind: 'peak' },
    { name: 'La Ramasse', lat: 45.2673, lon: 6.8972, z: 2016, kind: 'hamlet' },
    { name: 'Lac du Mont-Cenis', lat: 45.2370, lon: 6.9260, z: 1944, kind: 'hamlet' },
  ],
};

// Tabular API resources of Météo-France hourly data for département 73 (data.gouv.fr)
export const MF = {
  latest: '7c18ae09-a2bb-49f5-9f0d-990bc8df78ef', // HOR_departement_73_periode_2025-2026
  previous: '10fcc3fa-d8cf-4b5d-bdda-e758939defdf', // HOR_departement_73_periode_2020-2024
};

// Webcams (valcenis.com/webcams/): Trinum / Webcam-hd, each publishing its latest image at a fixed URL (`still`,
// overwritten in place), with a viewer page (`link`). Checked on 8 Dec 2026.
const TRINUM = 'https://www.trinum.com/ibox/ftpcam/';
const VIEWER = 'https://app.webcam-hd.com/valcenis/';
const CENIS_CAMS = [
  { id: 'la-met', still: `${TRINUM}valcenis_la-met.jpg`, link: `${VIEWER}la-met`, fr: 'La Met', en: 'La Met', subFr: 'Haut du domaine · 2 740 m', subEn: 'Top of the ski area · 2,740 m' },
  { id: 'solert', still: `${TRINUM}valcenis_sommet-solert.jpg`, link: `${VIEWER}sommet-solert`, fr: 'Sommet du Solert', en: 'Solert summit', subFr: 'Val Cenis · 2 570 m', subEn: 'Val Cenis · 2,570 m' },
  { id: 'grand-coin', still: `${TRINUM}valcenis_sommet-grand-coin.jpg`, link: `${VIEWER}sommet-grand-coin`, fr: 'Sommet du Grand Coin', en: 'Grand Coin summit', subFr: 'Secteur Termignon · 2 470 m', subEn: 'Termignon sector · 2,470 m' },
];
export const cams = () => CENIS_CAMS;
