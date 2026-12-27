// Alpe d'Huez Grand Domaine (Oisans, Isère): three villages with their own weather page (/alpe-d-huez/, /vaujany/,
// /oz-en-oisans/), one shared runs section (/alpe-d-huez/pistes/). Shared data in alpe-d-huez/data/; per-village files
// (climate.json, bulletin.json, resort.json) in alpe-d-huez/data/<dataDir>.
// Domain id 'grand-domaine-alpe-d-huez' so the resort village keeps the plain page URL /alpe-d-huez/.
// Auris and Villard-Reculas (also on the domain) have no page; they are runs sectors only.
// Positions and elevations: IGN (geocoder, BD TOPO lifts, RGE ALTI); lift-top elevations: Lumiplan map "Vaujany"
// (lift data); stations: Météo-France hourly data of département 38 (8 Dec 2026).
export const DOMAIN = { id: 'grand-domaine-alpe-d-huez', name: "Alpe d'Huez Grand Domaine", region: { fr: 'Oisans, Isère', en: 'Oisans, Isère' },
  at: { fr: "à l'Alpe d'Huez", en: "at Alpe d'Huez" }, of: { fr: "de l'Alpe d'Huez", en: "of Alpe d'Huez" }, mapLabel: "Relief de l'Alpe d'Huez",
  credits: { fr: 'Webcams <a href="https://www.alpedhuez.com/fr/webcams" target="_blank" rel="noopener">Alpe d’Huez</a> (Skaping) · bulletin de la station Lumiplan (Oz-Vaujany)',
    en: 'Webcams <a href="https://www.alpedhuez.com/en/webcams" target="_blank" rel="noopener">Alpe d’Huez</a> (Skaping) · resort report Lumiplan (Oz-Vaujany)' },
  // ---- the box of the domain (lon/lat): map, IGN vectors, OpenStreetMap runs, Sentinel-2 snow ----
  // Auris (south) to Vaujany / Montfrais (north), Allemont – Eau d'Olle Express and Villard-Reculas (west) to the Pic
  // Blanc and the Sarenne glacier (east). The north edge stops at 45.175 so as to overlap Les Sybelles' box
  // (s 45.15, w 6.12) as little as possible: the overlap is the corner 45.15-45.175 N, 6.12-6.15 E (no runs of either).
  bbox: { s: 45.03, w: 6.01, n: 45.175, e: 6.15 },
  snowAoi: [6.010, 45.030, 6.150, 45.175],
  // no domain report: no Lumiplan bulletin was found for Alpe d'Huez itself (slugs tried 8 Dec 2026: alpe-d-huez,
  // alpedhuez, l-alpe-d-huez, alpe-d-huez-grand-domaine, huez, sata, …); the 'vaujany' bulletin (Oz-Vaujany) feeds
  // the Vaujany and Oz pages (RESORTS[…].report)
  // ---- runs pipeline (scripts/pistes/) ----
  runs: {
    CHAIN: ["Le Rosai|red", "Les Bûcherons|green", "Tunnel|black", "Herpie|blue", "Grenouille|green"],
    // The box touches Les Sybelles (Saint-Sorlin-d'Arves, north-east corner): removed by its OSM ski-area outline.
    KEEP: {},
    OTHER_AREAS: /sybelles|saint.sorlin|corbier|toussuire|deux alpes|2 alpes/i,
    EXCLUDE_NAMES: /^$/,
    WHOLE: ['Sarenne'],
    // Resorts: a run belongs to the resort whose reference point is nearest to the run's bottom half.
    // `village` = the front de neige used for "top to village" routes (bottom of the first lift, IGN BD TOPO).
    RESORTS: [
      { id: 'alpe-d-huez', name: "L'Alpe d'Huez", ref: [6.090, 45.105], village: [6.0704, 45.0979] },
      { id: 'vaujany', name: 'Vaujany', ref: [6.095, 45.150], village: [6.0790, 45.1574] },
      { id: 'oz', name: 'Oz-en-Oisans', ref: [6.078, 45.120], village: [6.0713, 45.1277] },
      { id: 'auris', name: 'Auris-en-Oisans', ref: [6.082, 45.060], village: [6.0774, 45.0548] },
      { id: 'villard-reculas', name: 'Villard-Reculas', ref: [6.045, 45.095], village: [6.0332, 45.0935] },
    ],
    // official run list: the Lumiplan interactive map "Vaujany" covers the whole Grand Domaine (119 alpine runs,
    // green to black, incl. Sarenne, Tunnel, Villard; 67 lifts; no GPS lines), 8 Dec 2026. No map was found under an
    // Alpe d'Huez name (Alpe-d-Huez, alpe-d-huez, AlpeDHuez, alpedhuez, …).
    OFFICIAL: { map: 'Vaujany', min: 83, source: 'https://www.alpedhuez.com/fr/plan-des-pistes (Lumiplan map "Vaujany")' },
    MELT_POINT: [6.09, 45.11],
  },
  // ---- runs app (assets/pistes/): opening view, official map, texts. `unit`: 'sector' or 'resort' (villages) ----
  runsApp: {
    unit: 'resort', center: [6.085, 45.11], zoom: 11.8,
    official: { url: 'https://www.alpedhuez.com/fr/plan-des-pistes', host: 'alpedhuez.com', of: { fr: "de l'Alpe d'Huez", en: "Alpe d'Huez" } },
    short: { 'alpe-d-huez': "Alpe d'Huez", oz: 'Oz', auris: 'Auris', 'villard-reculas': 'Villard' },
    kicker: { fr: "L'Alpe d'Huez en chiffres", en: "Alpe d'Huez in numbers" },
    lead: { fr: 'Longueur, dénivelé, pente, soleil, neige : chaque piste du Grand Domaine de l’Alpe d’Huez, d’Auris à Vaujany, calculée à partir du relief LiDAR de l’IGN et de la carte OpenStreetMap. Touchez une piste sur la carte pour ouvrir sa fiche.',
      en: 'Length, drop, slope, sun, snow: every run of the Alpe d’Huez Grand Domaine, from Auris to Vaujany, computed from the IGN LiDAR terrain and the OpenStreetMap map. Tap a run on the map to open its card.' },
    unitsNote: { fr: 'reliées skis aux pieds', en: 'linked on skis' },
    weather: { fr: "Neige & météo à l'Alpe d'Huez", en: "Snow & weather at Alpe d'Huez" },
    calib: { fr: 'calée sur Les Sybelles (même méthode)', en: 'calibrated on Les Sybelles (same method)' },
  },
};

// Météo-France avalanche bulletin (BERA): Météo-France's pages for Alpe d'Huez, Vaujany and Oz-en-Oisans put them in
// massif Grandes-Rousses (OPP12); the danger level is relayed by the Lumiplan bulletin where there is one.
const ROUSSES = { fr: 'massif des Grandes Rousses', en: 'Grandes Rousses massif', pick: 'Grandes-Rousses', url: 'https://meteofrance.com/meteo-montagne/grandes-rousses' };

// Météo-France stations (département 38). nivo: manual snow observations (06 UTC) in the ski season, at each resort
// (Oz: L'Olmet, the Oz station front de neige). auto: the automatic hourly station of the altiport of L'Alpe d'Huez
// (temperature, precipitation, snow depth), all year; Vaujany's own automatic station (772 m, valley floor) is
// 500 m below the village, so the Alpe d'Huez one serves Vaujany and Oz too.
const st = (id, name, elev, lat, lon, kind, at, of, short) => ({ id, name, short: short || name, elev, lat, lon, kind, at, of });
const NIVO_HUEZ = st('38191400', "L'Alpe d'Huez", 1860, 45.097667, 6.072833, 'nivo', { fr: "à l'Alpe d'Huez", en: "at Alpe d'Huez" }, { fr: "de l'Alpe d'Huez", en: "of Alpe d'Huez" }, "Alpe d'Huez");
const AUTO_HUEZ = st('38191002', "L'Alpe d'Huez (altiport)", 1860, 45.087833, 6.085667, 'auto', { fr: "à l'altiport de l'Alpe d'Huez", en: "at the Alpe d'Huez altiport" }, { fr: "de l'altiport de l'Alpe d'Huez", en: "of the Alpe d'Huez altiport" }, 'Altiport');
const NIVO_VAUJANY = st('38527400', 'Vaujany', 1720, 45.158833, 6.097667, 'nivo', { fr: 'à Vaujany', en: 'at Vaujany' }, { fr: 'de Vaujany', en: 'of Vaujany' });
const NIVO_OZ = st('38289401', "Oz (L'Olmet)", 1350, 45.128167, 6.071667, 'nivo', { fr: 'à Oz-en-Oisans', en: 'at Oz-en-Oisans' }, { fr: "d'Oz-en-Oisans", en: 'of Oz-en-Oisans' }, 'Oz');

const village = (o, nivo, auto) => ({ ...o, nivo, auto, stations: [nivo, auto], ava: ROUSSES, avaMassif: 'Grandes-Rousses' });
export const RESORTS = {
  'alpe-d-huez': village({
    id: 'alpe-d-huez', name: "L'Alpe d'Huez", short: "Alpe d'Huez", app: "Alpe d'Huez Météo",
    at: { fr: "à l'Alpe d'Huez", en: "at Alpe d'Huez" }, of: { fr: "de l'Alpe d'Huez", en: "of Alpe d'Huez" },
    // front de neige: bottom of the Grandes Rousses gondola (IGN BD TOPO; RGE ALTI 1,861 m); top: Pic Blanc cable
    // car, 3,318 m (Lumiplan lift data; IGN BD TOPO 3,325 m, IGN summit 3,314 m)
    lat: 45.0979, lon: 6.0704, elev: 1860,
    base: { z: 1860, name: "L'Alpe d'Huez" },
    top: { z: 3318, at: [45.1252, 6.1278], name: 'Pic Blanc', short: 'Pic Blanc' },
    low: { z: 1500, name: 'Huez' }, // bottom of the Huez Express (IGN BD TOPO 1,499 m)
    levels: [
      { z: 1500, fr: 'Huez', en: 'Huez' },
      { z: 1860, fr: "L'Alpe d'Huez", en: "L'Alpe d'Huez" },
      { z: 2340, fr: 'Mi-pentes', en: 'Mid-slopes' },
      { z: 2817, fr: 'Dôme des Rousses', en: 'Dôme des Rousses' },
      { z: 3318, fr: 'Pic Blanc', en: 'Pic Blanc' },
    ],
    map: { center: [6.0900, 45.1050], zoom: 12.4 },
    resortPage: { fr: 'https://www.alpedhuez.com/fr/', en: 'https://www.alpedhuez.com/en/' },
    camsPage: 'https://www.alpedhuez.com/fr/webcams',
    dataDir: '',
  }, NIVO_HUEZ, AUTO_HUEZ),
  vaujany: village({
    id: 'vaujany', name: 'Vaujany', app: 'Vaujany Météo',
    at: { fr: 'à Vaujany', en: 'at Vaujany' }, of: { fr: 'de Vaujany', en: 'of Vaujany' },
    // front de neige: bottom of the Vaujany-Alpette cable car (IGN BD TOPO; RGE ALTI 1,233 m; "1,250 m" in the
    // bulletin); top: Dôme des Rousses, top of the Alpette-Rousses cable car, 2,817 m (Lumiplan lift data; IGN 2,808 m)
    lat: 45.1574, lon: 6.0790, elev: 1240,
    base: { z: 1240, name: 'Vaujany' },
    top: { z: 2817, at: [45.1275, 6.1050], name: 'Dôme des Rousses', short: 'Dôme des Rousses' },
    low: { z: 740, name: 'Allemont' }, // bottom of the Eau d'Olle Express (IGN BD TOPO 739 m, RGE ALTI 724 m)
    levels: [
      { z: 740, fr: 'Allemont', en: 'Allemont' },
      { z: 1240, fr: 'Vaujany', en: 'Vaujany' },
      { z: 1670, fr: 'Montfrais', en: 'Montfrais' },
      { z: 2060, fr: "L'Alpette", en: "L'Alpette" },
      { z: 2817, fr: 'Dôme des Rousses', en: 'Dôme des Rousses' },
    ],
    map: { center: [6.0900, 45.1450], zoom: 12.4 },
    resortPage: { fr: 'https://www.vaujany.com/', en: 'https://www.vaujany.com/en/' },
    camsPage: 'https://www.alpedhuez.com/fr/webcams',
    report: { source: 'lumiplan', station: 'vaujany' },
    dataDir: 'vaujany/',
  }, NIVO_VAUJANY, AUTO_HUEZ),
  'oz-en-oisans': village({
    id: 'oz-en-oisans', name: 'Oz-en-Oisans', short: 'Oz', app: 'Oz Météo',
    at: { fr: 'à Oz-en-Oisans', en: 'at Oz-en-Oisans' }, of: { fr: "d'Oz-en-Oisans", en: 'of Oz-en-Oisans' },
    // Oz station (Oz 3300): bottom of the Alpette and Poutran gondolas (IGN BD TOPO; RGE ALTI 1,347 m); top: Dôme des
    // Rousses via L'Alpette, 2,817 m (Lumiplan lift data)
    lat: 45.1277, lon: 6.0713, elev: 1350,
    base: { z: 1350, name: 'Oz-en-Oisans' },
    top: { z: 2817, at: [45.1275, 6.1050], name: 'Dôme des Rousses', short: 'Dôme des Rousses' },
    low: { z: 740, name: 'Allemont' },
    levels: [
      { z: 740, fr: 'Allemont', en: 'Allemont' },
      { z: 1350, fr: 'Oz', en: 'Oz' },
      { z: 1860, fr: "L'Alpe d'Huez", en: "L'Alpe d'Huez" },
      { z: 2060, fr: "L'Alpette", en: "L'Alpette" },
      { z: 2817, fr: 'Dôme des Rousses', en: 'Dôme des Rousses' },
    ],
    map: { center: [6.0850, 45.1250], zoom: 12.5 },
    resortPage: { fr: 'https://www.oz-en-oisans.com/', en: 'https://www.oz-en-oisans.com/' },
    camsPage: 'https://www.alpedhuez.com/fr/webcams',
    // the Lumiplan 'vaujany' bulletin covers the Oz-Vaujany sector (Dôme des Rousses 2,800 m, Vaujany 1,250 m)
    report: { source: 'lumiplan', station: 'vaujany' },
    dataDir: 'oz-en-oisans/',
  }, NIVO_OZ, AUTO_HUEZ),
};

export const COMMON = {
  // the domain's default stations (each village names its own above)
  nivo: NIVO_HUEZ, auto: AUTO_HUEZ,
  stations: [NIVO_HUEZ, AUTO_HUEZ],
  // Météo-France stations measuring snow depth in and around the domain, used to calibrate the snow-on-the-ground map;
  // slope (°) and aspect (direction faced, ° from N) from IGN RGE ALTI over ±50 m
  snowStations: [
    { id: '38191400', name: "L'Alpe d'Huez", elev: 1860, lat: 45.097667, lon: 6.072833, manual: true, slope: 7, aspect: 238 },
    { id: '38191002', name: "L'Alpe d'Huez (altiport)", elev: 1860, lat: 45.087833, lon: 6.085667, slope: 3, aspect: 230 },
    { id: '38191408', name: "L'Alpe d'Huez 2 350 m", elev: 2340, lat: 45.105, lon: 6.0975, manual: true, slope: 10, aspect: 260 },
    { id: '38527400', name: 'Vaujany', elev: 1720, lat: 45.158833, lon: 6.097667, manual: true, slope: 10, aspect: 309 },
    { id: '38289401', name: "Oz (L'Olmet)", elev: 1350, lat: 45.128167, lon: 6.071667, manual: true, slope: 12, aspect: 279 },
    { id: '38020400', name: 'Auris-en-Oisans', elev: 1600, lat: 45.057167, lon: 6.076333, manual: true, slope: 11, aspect: 174 },
    { id: '38005402', name: "L'Aigleton (nivose)", elev: 2240, lat: 45.231, lon: 6.038167, slope: 20, aspect: 89 },
    { id: '38253400', name: 'Les 2 Alpes (La Toura)', elev: 2550, lat: 44.996667, lon: 6.171833, manual: true, slope: 10, aspect: 33 },
    { id: '73280402', name: 'Saint-Sorlin 2 090 m', elev: 2090, lat: 45.217167, lon: 6.2025, manual: true, slope: 10, aspect: 110 },
  ],
  bounds: [[5.92, 44.98], [6.25, 45.24]],
  // map labels (IGN geocoder positions, RGE ALTI elevations)
  places: [
    { name: "L'Alpe d'Huez", lat: 45.0926, lon: 6.0683, z: 1822, kind: 'village' },
    { name: 'Huez', lat: 45.0826, lon: 6.0590, z: 1516, kind: 'hamlet' },
    { name: 'Vaujany', lat: 45.1586, lon: 6.0798, z: 1269, kind: 'village' },
    { name: 'Oz-en-Oisans', lat: 45.1301, lon: 6.0710, z: 1319, kind: 'village' },
    { name: 'Montfrais', lat: 45.1622, lon: 6.0999, z: 1671, kind: 'hamlet' },
    { name: 'Auris-en-Oisans', lat: 45.0548, lon: 6.0774, z: 1611, kind: 'hamlet' },
    { name: 'Villard-Reculas', lat: 45.0935, lon: 6.0332, z: 1521, kind: 'hamlet' },
    { name: 'Pic Blanc', lat: 45.1252, lon: 6.1278, z: 3314, kind: 'peak' },
    { name: 'Dôme des Petites Rousses', lat: 45.1275, lon: 6.1050, z: 2798, kind: 'peak' },
    { name: "Signal de l'Homme", lat: 45.0663, lon: 6.0861, z: 2173, kind: 'peak' },
  ],
};

// Tabular API resources of Météo-France hourly data for département 38 (data.gouv.fr)
export const MF = {
  latest: '98414f57-6983-40a8-9d6d-2eecdd2b7807', // HOR_departement_38_periode_2025-2026
  previous: 'eb4773a8-04d6-4cd4-a09e-8c19d1bfd0d4', // HOR_departement_38_periode_2020-2024
};

// Webcams: Skaping panoramas listed on alpedhuez.com/fr/webcams. A still every `step` minutes (Paris time, at minute
// `offset`) in the public archive (`path`); `page` (Skaping viewer) opens as the live view. Steps probed on the archive,
// 8 Dec 2026. Left out: Oz station (last capture 28 Aug 2026), Pic Blanc (last capture 27 Nov 2026) and Le Signal
// (archive with many missing slots).
const SK = 'https://www.skaping.com/';
const C2100 = { id: '2100', page: `${SK}alpedhuez/2100m`, path: 'alpes-d-huez/2100m', step: 30, offset: 0, fr: "L'Alpe d'Huez 2 100 m", en: "Alpe d'Huez 2,100 m", subFr: 'Sur les pistes · 2 100 m', subEn: 'On the slopes · 2,100 m' };
const C2700 = { id: '2700', page: `${SK}alpedhuez/2700m`, path: 'alpe-d-huez/2700m', step: 30, offset: 0, fr: "L'Alpe d'Huez 2 700 m", en: "Alpe d'Huez 2,700 m", subFr: 'Sur les pistes · 2 700 m', subEn: 'On the slopes · 2,700 m' };
const C3060 = { id: '3060', page: `${SK}alpedhuez/3060m`, path: 'alpes-d-huez/3060m', step: 10, offset: 1, fr: "L'Alpe d'Huez 3 060 m", en: "Alpe d'Huez 3,060 m", subFr: 'Haut du domaine · 3 060 m', subEn: 'Top of the area · 3,060 m' };
const AURIS = { id: 'auris', page: `${SK}alpedhuez/auris-station`, path: 'alpedhuez/auris', step: 10, offset: 0, fr: 'Auris', en: 'Auris', subFr: 'Auris-en-Oisans · station', subEn: 'Auris-en-Oisans · resort' };
const AURIS_PISTES = { id: 'auris-pistes', page: `${SK}alpedhuez/auris`, path: 'alpes-d-huez/auris', step: 10, offset: 0, fr: 'Auris, pistes', en: 'Auris, slopes', subFr: 'Auris-en-Oisans · sur les pistes', subEn: 'Auris-en-Oisans · on the slopes' };
const MONTFRAIS = { id: 'montfrais', page: `${SK}alpedhuez/vaujany/montfrais`, path: 'vaujany/montfrais/panoramique', step: 10, offset: 0, fr: 'Montfrais', en: 'Montfrais', subFr: 'Vaujany · 1 670 m', subEn: 'Vaujany · 1,670 m' };
const HUEZ_CAMS = [C2100, C2700, C3060, AURIS, AURIS_PISTES];
const VAUJANY_CAMS = [MONTFRAIS, C2700, C3060];
const OZ_CAMS = [C2100, C2700, MONTFRAIS, C3060];
export const cams = id => ({ vaujany: VAUJANY_CAMS, 'oz-en-oisans': OZ_CAMS }[id] || HUEZ_CAMS);
