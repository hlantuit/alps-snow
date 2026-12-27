// Sainte-Foy Tarentaise (Haute-Tarentaise, Savoie): one village (/sainte-foy/), the domain /sainte-foy-tarentaise/
// (runs: /sainte-foy-tarentaise/pistes/). The resort (Bonconseil, 1,550 m) lies above the village of
// Sainte-Foy-Tarentaise; its lifts climb to the Marquise and to the Aiguille (2,620 m). Positions and elevations: IGN
// (geocoder, RGE ALTI; lift ends from BD TOPO transport_par_cable); levels: Lumiplan bulletin points; stations:
// Météo-France hourly data of département 73; avalanche massif: Météo-France mountain page of Sainte-Foy-Tarentaise
// (8 Dec 2026).
export const DOMAIN = { id: 'sainte-foy-tarentaise', name: 'Sainte-Foy Tarentaise', region: { fr: 'Haute-Tarentaise, Savoie', en: 'Haute-Tarentaise, Savoie' },
  at: { fr: 'à Sainte-Foy', en: 'at Sainte-Foy' }, of: { fr: 'de Sainte-Foy', en: 'of Sainte-Foy' }, mapLabel: 'Relief de Sainte-Foy Tarentaise',
  credits: { fr: 'Webcams <a href="https://www.saintefoy-tarentaise.com/infos-live/webcam/" target="_blank" rel="noopener">Sainte-Foy Tarentaise</a> (Trinum / Webcam-hd) · bulletin de la station Lumiplan',
    en: 'Webcams <a href="https://www.saintefoy-tarentaise.com/en/live/webcams/" target="_blank" rel="noopener">Sainte-Foy Tarentaise</a> (Trinum / Webcam-hd) · resort report Lumiplan' },
  // ---- the box of the domain (lon/lat): map, IGN vectors, OpenStreetMap runs, Sentinel-2 snow ----
  // Le Monal (south) to Le Miroir (north), the village of Sainte-Foy (west) to the ridge east of the Marquise and the
  // Aiguille; Les Arcs' Villaroger lifts stay west of 6.865 E, outside the box
  bbox: { s: 45.55, w: 6.87, n: 45.61, e: 6.96 },
  snowAoi: [6.870, 45.550, 6.960, 45.610],
  // resort snow report (data/resort.json): the Lumiplan bulletin "sainte-foy-tarentaise" (Sainte Foy Tarentaise
  // 1,550 m, Arpettaz 2,100 m, Sommet Aiguille 2,622 m; current on 8 Dec 2026)
  report: { source: 'lumiplan', station: 'sainte-foy-tarentaise' },
  // ---- runs pipeline (scripts/pistes/) ----
  runs: {
    CHAIN: ["Chapelle|blue", "Combes|blue"],
    KEEP: {},
    OTHER_AREAS: /arcs|paradiski|villaroger|rosi[eè]re|tignes/i,
    EXCLUDE_NAMES: /^$/,
    // Sectors ("resorts" in the code): a run belongs to the sector whose reference point is nearest to the run's
    // bottom half. `village` = the bottom station used for "top to village" routes (BD TOPO bottom of the Grand Plan
    // chairlift); `ref` = a point in the ski area (chosen on the map, not measured).
    RESORTS: [
      { id: 'sainte-foy', name: 'Sainte-Foy', ref: [6.912, 45.581], village: [6.8940, 45.5771] },
    ],
    // official run list: the Lumiplan interactive map "Sainte-Foy" (26 alpine runs green to black + 1 unrated, 6 lifts,
    // 8 Dec 2026)
    OFFICIAL: { map: 'Sainte-Foy', min: 18, source: 'https://www.saintefoy-tarentaise.com/a-faire/activites-hiver/ski-et-snowboard/plan-des-pistes/ (Lumiplan)' },
    MELT_POINT: [6.912, 45.581],
  },
  // ---- runs app (assets/pistes/): opening view, official map, texts. `unit`: 'sector' or 'resort' (villages) ----
  runsApp: {
    unit: 'sector', center: [6.912, 45.581], zoom: 13.1,
    official: { url: 'https://www.saintefoy-tarentaise.com/a-faire/activites-hiver/ski-et-snowboard/plan-des-pistes/', host: 'saintefoy-tarentaise.com', of: { fr: 'de Sainte-Foy', en: 'Sainte-Foy' } },
    short: {},
    kicker: { fr: 'Sainte-Foy en chiffres', en: 'Sainte-Foy in numbers' },
    lead: { fr: 'Longueur, dénivelé, pente, soleil, neige : chaque piste de Sainte-Foy Tarentaise, de la station à l’Aiguille, calculée à partir du relief LiDAR de l’IGN et de la carte OpenStreetMap. Touchez une piste sur la carte pour ouvrir sa fiche.',
      en: 'Length, drop, slope, sun, snow: every run of Sainte-Foy Tarentaise, from the resort to the Aiguille, computed from the IGN LiDAR terrain and the OpenStreetMap map. Tap a run on the map to open its card.' },
    unitsNote: { fr: 'un seul secteur', en: 'a single sector' },
    weather: { fr: 'Neige & météo à Sainte-Foy', en: 'Snow & weather at Sainte-Foy' },
    calib: { fr: 'calée sur Les Sybelles (même méthode)', en: 'calibrated on Les Sybelles (same method)' },
  },
};

export const RESORTS = {
  'sainte-foy': {
    id: 'sainte-foy', name: 'Sainte-Foy Tarentaise', app: 'Sainte-Foy Météo',
    at: { fr: 'à Sainte-Foy', en: 'at Sainte-Foy' }, of: { fr: 'de Sainte-Foy', en: 'of Sainte-Foy' },
    region: { fr: 'Haute-Tarentaise, Savoie', en: 'Haute-Tarentaise, Savoie' },
    // front de neige: bottom of the Grand Plan chairlift (BD TOPO; RGE ALTI 1,515 m; Lumiplan "Sainte Foy Tarentaise"
    // 1,550 m, Météo-France snow station 1,524 m). Top: Sommet Aiguille, 2,622 m (Lumiplan; BD TOPO chairlift top
    // 2,622 m).
    lat: 45.5771, lon: 6.8940, elev: 1520,
    base: { z: 1520, name: 'Sainte-Foy Station' },
    top: { z: 2622, at: [45.5729, 6.9270], name: 'Sommet de l’Aiguille', short: 'Aiguille' },
    // the village of Sainte-Foy-Tarentaise (IGN 1,079 m)
    low: { z: 1080, name: 'Sainte-Foy-Tarentaise' },
    levels: [
      { z: 1520, fr: 'Sainte-Foy Station', en: 'Sainte-Foy Station' },
      { z: 2100, fr: 'L’Arpettaz', en: 'L’Arpettaz' },
      { z: 2422, fr: 'La Marquise', en: 'La Marquise' },
      { z: 2622, fr: 'Sommet de l’Aiguille', en: 'Top of the Aiguille' },
    ],
    map: { center: [6.9100, 45.5810], zoom: 13.1 },
    resortPage: { fr: 'https://www.saintefoy-tarentaise.com/', en: 'https://www.saintefoy-tarentaise.com/' },
    camsPage: 'https://www.saintefoy-tarentaise.com/infos-live/webcam/',
    // Météo-France avalanche bulletin (BERA): Météo-France's Sainte-Foy-Tarentaise page puts it in massif
    // Haute-Tarentaise (OPP06)
    ava: { fr: 'massif de la Haute-Tarentaise', en: 'Haute-Tarentaise massif', pick: 'Haute-Tarentaise', url: 'https://meteofrance.com/meteo-montagne/haute-tarentaise' },
    avaMassif: 'Haute-Tarentaise',
    dataDir: '',
  },
};

// Météo-France stations (département 73; positions and elevations as listed by Météo-France).
// nivo: the resort's manual snow observations (06 UTC) in the ski season, at the resort (1,524 m; reporting again
// since 6 Dec 2026). The village station SAINTE-FOY_NEIGE (73232402, 1,230 m) has no data after 30 Sep 2026.
// auto: no automatic station at Sainte-Foy; the nearest one measuring temperature, precipitation and snow depth is
// Bourg-Saint-Maurice (865 m, valley floor, ~11 km; Tignes SAPC, 2,084 m, is ~12 km south-east in another valley).
const NIVO = { id: '73232400', name: 'Sainte-Foy Station', short: 'Sainte-Foy', elev: 1524, lat: 45.577833, lon: 6.895167, kind: 'nivo',
  at: { fr: 'à Sainte-Foy', en: 'at Sainte-Foy' }, of: { fr: 'de Sainte-Foy', en: 'of Sainte-Foy' } };
const AUTO = { id: '73054001', name: 'Bourg-Saint-Maurice', short: 'Bourg-St-Maurice', elev: 865, lat: 45.612667, lon: 6.763333, km: 11, kind: 'auto',
  at: { fr: 'à Bourg-Saint-Maurice', en: 'at Bourg-Saint-Maurice' }, of: { fr: 'de Bourg-Saint-Maurice', en: 'of Bourg-Saint-Maurice' } };

export const COMMON = {
  nivo: NIVO, auto: AUTO,
  stations: [NIVO, AUTO],
  // Météo-France stations measuring snow depth within ~20 km, used to calibrate the snow-on-the-ground model; slope (°)
  // and aspect (direction faced, ° from N) from IGN RGE ALTI over ±50 m
  snowStations: [
    { id: '73232400', name: 'Sainte-Foy Station', elev: 1524, lat: 45.577833, lon: 6.895167, manual: true, slope: 20, aspect: 276 },
    { id: '73054001', name: 'Bourg-Saint-Maurice', elev: 865, lat: 45.612667, lon: 6.763333, slope: 5, aspect: 103 },
    { id: '73054401', name: 'Les Arcs', elev: 2040, lat: 45.573333, lon: 6.826667, manual: true, slope: 15, aspect: 284 },
    { id: '73176400', name: 'La Rosière', elev: 1867, lat: 45.629833, lon: 6.848333, manual: true, slope: 11, aspect: 223 },
    { id: '73296005', name: 'Tignes (auto)', elev: 2084, lat: 45.467, lon: 6.907167, slope: 1, aspect: 270 },
    { id: '73296406', name: 'Le Chevril (Nivose)', elev: 2559, lat: 45.499667, lon: 6.955333, slope: 12, aspect: 187 },
    { id: '73304404', name: 'Val d\'Isère', elev: 1854, lat: 45.445, lon: 6.978167, manual: true, slope: 10, aspect: 324 },
    { id: '73071403', name: 'Bellecôte (Nivose)', elev: 2992, lat: 45.489, lon: 6.771167, slope: 11, aspect: 229 },
  ],
  bounds: [[6.76, 45.50], [7.02, 45.66]],
  // map labels (IGN geocoder positions, RGE ALTI elevations; lift tops from BD TOPO)
  places: [
    { name: 'Sainte-Foy Station', lat: 45.5771, lon: 6.8940, z: 1515, kind: 'village' },
    { name: 'Sainte-Foy-Tarentaise', lat: 45.5889, lon: 6.8849, z: 1079, kind: 'hamlet' },
    { name: 'La Thuile', lat: 45.5735, lon: 6.8855, z: 1240, kind: 'hamlet' },
    { name: 'Le Miroir', lat: 45.6025, lon: 6.8879, z: 1242, kind: 'hamlet' },
    { name: 'Le Planay', lat: 45.5902, lon: 6.8997, z: 1584, kind: 'hamlet' },
    { name: 'Le Monal', lat: 45.5547, lon: 6.9222, z: 1871, kind: 'hamlet' },
    { name: 'L’Arpettaz', lat: 45.5816, lon: 6.9168, z: 2040, kind: 'hamlet' },
    { name: 'La Marquise', lat: 45.5879, lon: 6.9298, z: 2422, kind: 'peak' },
    { name: 'Sommet de l’Aiguille', lat: 45.5729, lon: 6.9270, z: 2622, kind: 'peak' },
  ],
};

// Tabular API resources of Météo-France hourly data for département 73 (data.gouv.fr)
export const MF = {
  latest: '7c18ae09-a2bb-49f5-9f0d-990bc8df78ef', // HOR_departement_73_periode_2025-2026
  previous: '10fcc3fa-d8cf-4b5d-bdda-e758939defdf', // HOR_departement_73_periode_2020-2024
};

// Webcams (saintefoy-tarentaise.com/infos-live/webcam/): Trinum stills overwritten in place (each answered 200 with an
// image of 8 Dec 2026), with a Webcam-hd viewer page (`link`).
const TRINUM = 'https://www.trinum.com/ibox/ftpcam/';
const VIEWER = 'https://app.webcam-hd.com/ste-foy-tarentaise/';
const STEFOY_CAMS = [
  { id: 'front-de-neige', still: `${TRINUM}ste-foy-tarentaise_front-neige.jpg`, link: `${VIEWER}front-de-neige`, fr: 'Front de neige', en: 'Snow front', subFr: 'Sainte-Foy Station', subEn: 'Sainte-Foy Station' },
  { id: 'plan-bois', still: `${TRINUM}ste-foy-tarentaise_plan-bois.jpg`, link: `${VIEWER}plan-bois`, fr: 'Plan Bois', en: 'Plan Bois', subFr: 'Sainte-Foy · sur les pistes', subEn: 'Sainte-Foy · on the slopes' },
  { id: 'marquise', still: `${TRINUM}ste-foy-tarentaise_ts-de-la-marquise.jpg`, link: `${VIEWER}ts-de-la-marquise`, fr: 'Télésiège de la Marquise', en: 'Marquise chairlift', subFr: 'Sainte-Foy · sur les pistes', subEn: 'Sainte-Foy · on the slopes' },
  { id: 'aiguille', still: `${TRINUM}ste-foy-tarentaise_sommet-aiguille.jpg`, link: `${VIEWER}sommet-aiguille`, fr: 'Sommet de l’Aiguille', en: 'Top of the Aiguille', subFr: 'Haut du domaine · 2 620 m', subEn: 'Top of the ski area · 2,620 m' },
];
export const cams = () => STEFOY_CAMS;
