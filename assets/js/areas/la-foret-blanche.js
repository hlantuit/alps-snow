// La Forêt Blanche (Embrunais / Guillestrois, Hautes-Alpes): Vars and Risoul, linked on skis. Two villages with their
// own weather page (/vars/, /risoul/), one shared runs section (/la-foret-blanche/pistes/). Shared data in
// la-foret-blanche/data/; per-village files (climate.json, bulletin.json, resort.json) in la-foret-blanche/data/<dataDir>.
// Each village has its own Lumiplan resort bulletin. Positions and elevations: IGN (geocoder, RGE ALTI, BD TOPO lifts
// with their 3D line); stations: Météo-France hourly data of département 05 (8 Dec 2026).
export const DOMAIN = { id: 'la-foret-blanche', name: 'La Forêt Blanche', region: { fr: 'Guillestrois, Hautes-Alpes', en: 'Guillestrois, Hautes-Alpes' },
  at: { fr: 'à la Forêt Blanche', en: 'in La Forêt Blanche' }, of: { fr: 'de la Forêt Blanche', en: 'of La Forêt Blanche' }, mapLabel: 'Relief de la Forêt Blanche',
  credits: { fr: 'Webcams <a href="https://www.vars.com/fr/a-faire-sur-place/infolive/webcam/" target="_blank" rel="noopener">Vars</a> (Skaping, Trinum / Webcam-hd), <a href="https://www.risoul.com/webcams.html" target="_blank" rel="noopener">Risoul</a> (Trinum / Webcam-hd) · bulletins des stations Lumiplan',
    en: 'Webcams <a href="https://www.vars.com/fr/a-faire-sur-place/infolive/webcam/" target="_blank" rel="noopener">Vars</a> (Skaping, Trinum / Webcam-hd), <a href="https://www.risoul.com/webcams.html" target="_blank" rel="noopener">Risoul</a> (Trinum / Webcam-hd) · resort reports Lumiplan' },
  // ---- the box of the domain (lon/lat): map, IGN vectors, OpenStreetMap runs, Sentinel-2 snow ----
  // Lifts span 44.556-44.625 N, 6.61-6.70 E (IGN BD TOPO). The south edge (44.55) leaves out the small Crévoux ski
  // area (its lifts reach 44.546 N at most).
  bbox: { s: 44.55, w: 6.59, n: 44.64, e: 6.72 },
  snowAoi: [6.590, 44.550, 6.720, 44.640],
  // no domain report: each village has its own Lumiplan bulletin (RESORTS[…].report)
  // ---- runs pipeline (scripts/pistes/) ----
  runs: {
    CHAIN: ["Chemin des Italiens|green"],
    // No other ski area inside the box. (Vars has a run and lifts named "Crévoux": do not put Crévoux in OTHER_AREAS.)
    KEEP: {},
    OTHER_AREAS: /ceillac|les orres/i,
    EXCLUDE_NAMES: /^$/,
    // Resorts: a run belongs to the resort whose reference point is nearest to the run's bottom half.
    // `village` = the front de neige (bottom of the main lifts, IGN BD TOPO) used for "top to village" routes.
    RESORTS: [
      { id: 'vars', name: 'Vars', ref: [6.665, 44.572], village: [6.6788, 44.5724] },
      { id: 'sainte-marie', name: 'Vars Sainte-Marie', ref: [6.678, 44.590], village: [6.6886, 44.5970] },
      { id: 'risoul', name: 'Risoul', ref: [6.635, 44.607], village: [6.6329, 44.6208] },
    ],
    // official run list: the Lumiplan interactive map of the whole Forêt Blanche, embedded on Risoul's lift site
    // (114 downhill runs on 8 Dec 2026, no GPS lines; Vars's own site uses a Digisnow map)
    OFFICIAL: { map: 'espace-foret-blanche', min: 80, source: 'https://risoul.labellemontagne.com/fr/ouverture-des-pistes/ (Lumiplan)' },
    MELT_POINT: [6.65, 44.59],
  },
  // ---- runs app (assets/pistes/): opening view, official map, texts. `unit`: 'sector' or 'resort' (villages) ----
  runsApp: {
    unit: 'resort', center: [6.655, 44.592], zoom: 12.3,
    official: { url: 'https://risoul.labellemontagne.com/fr/ouverture-des-pistes/', host: 'risoul.labellemontagne.com', of: { fr: 'de la Forêt Blanche', en: 'La Forêt Blanche' } },
    short: { 'sainte-marie': 'Ste-Marie' },
    kicker: { fr: 'La Forêt Blanche en chiffres', en: 'La Forêt Blanche in numbers' },
    lead: { fr: 'Longueur, dénivelé, pente, soleil, neige : chaque piste de la Forêt Blanche, de Vars à Risoul, calculée à partir du relief LiDAR de l’IGN et de la carte OpenStreetMap. Touchez une piste sur la carte pour ouvrir sa fiche.',
      en: 'Length, drop, slope, sun, snow: every run of La Forêt Blanche, from Vars to Risoul, computed from the IGN LiDAR terrain and the OpenStreetMap map. Tap a run on the map to open its card.' },
    unitsNote: { fr: 'reliées skis aux pieds', en: 'linked on skis' },
    weather: { fr: 'Neige & météo à la Forêt Blanche', en: 'Snow & weather in La Forêt Blanche' },
    calib: { fr: 'calée sur Les Sybelles (même méthode)', en: 'calibrated on Les Sybelles (same method)' },
  },
};

// Météo-France avalanche bulletin (BERA): Vars and Risoul are in massif Embrunais-Parpaillon (OPP20, meteofrance.com
// resort pages; the massif page slug is spelt "embrunnais-parpaillon"); the danger level is relayed by each resort's
// Lumiplan bulletin (data/<dataDir>resort.json).
const PARPAILLON = { fr: 'massif de l’Embrunais-Parpaillon', en: 'Embrunais-Parpaillon massif', pick: 'Embrunnais Parpaillon', url: 'https://meteofrance.com/meteo-montagne/embrunnais-parpaillon' };

// Météo-France stations (département 05). nivo: Risoul's manual snow observations in the ski season (2,050 m; no data
// yet this season on 8 Dec 2026, last record 5 Apr 2026); Vars has no nivo station of its own, Risoul's is 5.6 km away.
// auto: Parpaillon (Nivose, 2,545 m), hourly temperature and snow depth all year, 9 km south of Vars and 14 km from
// Risoul. Nearer automatic stations lie in the Durance valley below 910 m (Saint-Crépin 906 m: no snow depth;
// Embrun 873 m, 11 km from Risoul), far below the ski area: not used.
const st = (id, name, elev, lat, lon, kind, at, of, short, km) => ({ id, name, short: short || name, elev, lat, lon, kind, at, of, ...(km ? { km } : {}) });
const NIVO_RISOUL = st('05119402', 'Risoul', 2050, 44.616667, 6.644167, 'nivo', { fr: 'à Risoul', en: 'at Risoul' }, { fr: 'de Risoul', en: 'of Risoul' });
const AUTO_PARPAILLON = st('05044400', 'Parpaillon', 2545, 44.495333, 6.636333, 'auto', { fr: 'au Parpaillon', en: 'at Parpaillon' }, { fr: 'du Parpaillon', en: 'of Parpaillon' });

const village = (o, nivo, auto) => ({ ...o, nivo, auto, stations: [nivo, auto], ava: PARPAILLON, avaMassif: 'Embrunnais Parpaillon' });
export const RESORTS = {
  vars: village({
    id: 'vars', name: 'Vars', app: 'Vars Météo',
    at: { fr: 'à Vars', en: 'at Vars' }, of: { fr: 'de Vars', en: 'of Vars' },
    // Vars Les Claux, front de neige at the bottom of the Chabrières and Mayt lifts (IGN, 1,859 m; "1,850 m" in the
    // bulletin); top: Speed Master chairlift by the Pic de Chabrières (2,733 m, IGN BD TOPO; "2,750 m" in the bulletin;
    // the summit 2,746 m)
    lat: 44.5724, lon: 6.6788, elev: 1860,
    base: { z: 1860, name: 'Vars Les Claux' },
    top: { z: 2733, at: [44.5716, 6.6424], name: 'Pic de Chabrières', short: 'Chabrières' },
    low: { z: 1631, name: 'Vars Sainte-Marie' },
    levels: [
      { z: 1631, fr: 'Sainte-Marie', en: 'Sainte-Marie' },
      { z: 1860, fr: 'Les Claux', en: 'Les Claux' },
      { z: 2220, fr: 'Chabrières (mi-pentes)', en: 'Chabrières (mid-slopes)' },
      { z: 2475, fr: 'La Mayt', en: 'La Mayt' },
      { z: 2733, fr: 'Pic de Chabrières', en: 'Pic de Chabrières' },
    ],
    map: { center: [6.6700, 44.5780], zoom: 12.6 },
    resortPage: { fr: 'https://www.vars.com/fr/', en: 'https://www.vars.com/en/' },
    camsPage: 'https://www.vars.com/fr/a-faire-sur-place/infolive/webcam/',
    report: { source: 'lumiplan', station: 'vars' },
    dataDir: '',
  }, NIVO_RISOUL, AUTO_PARPAILLON),
  risoul: village({
    id: 'risoul', name: 'Risoul', app: 'Risoul Météo',
    at: { fr: 'à Risoul', en: 'at Risoul' }, of: { fr: 'de Risoul', en: 'of Risoul' },
    // Risoul 1850, front de neige at the bottom of the Homme de Pierre and Mélézet lifts (IGN, 1,876 m); top: Razis and
    // Plate de la Nonne chairlifts (2,555 m, IGN BD TOPO; "2,570 m" in the bulletin)
    lat: 44.6208, lon: 6.6329, elev: 1876,
    base: { z: 1876, name: 'Risoul 1850' },
    top: { z: 2555, at: [44.5964, 6.6479], name: 'Razis', short: 'Razis' },
    low: { z: 1087, name: 'Risoul (village)' },
    levels: [
      { z: 1876, fr: 'Risoul 1850', en: 'Risoul 1850' },
      { z: 2204, fr: 'Le Mélézet', en: 'Le Mélézet' },
      { z: 2379, fr: 'L’Homme de Pierre', en: 'L’Homme de Pierre' },
      { z: 2555, fr: 'Razis', en: 'Razis' },
    ],
    map: { center: [6.6400, 44.6050], zoom: 12.8 },
    resortPage: { fr: 'https://www.risoul.com/', en: 'https://en.risoul.com/hiver' },
    camsPage: 'https://www.risoul.com/webcams.html',
    report: { source: 'lumiplan', station: 'risoul' },
    dataDir: 'risoul/',
  }, NIVO_RISOUL, AUTO_PARPAILLON),
};

export const COMMON = {
  nivo: NIVO_RISOUL, auto: AUTO_PARPAILLON,
  stations: [NIVO_RISOUL, AUTO_PARPAILLON],
  // Météo-France stations measuring snow depth in and around the area, used to calibrate the snow-on-the-ground map;
  // slope (°) and aspect (direction faced, ° from N) from IGN RGE ALTI over ±50 m
  snowStations: [
    { id: '05119402', name: 'Risoul', elev: 2050, lat: 44.616667, lon: 6.644167, manual: true, slope: 19, aspect: 49 },
    { id: '05044400', name: 'Parpaillon (Nivose)', elev: 2545, lat: 44.495333, lon: 6.636333, slope: 8, aspect: 26 },
    { id: '05026400', name: 'Ceillac', elev: 1665, lat: 44.671167, lon: 6.776167, manual: true, slope: 13, aspect: 200 },
    { id: '05098402', name: 'Les Orres', elev: 1895, lat: 44.481667, lon: 6.562833, manual: true, slope: 12, aspect: 295 },
    { id: '05007003', name: 'Arvieux', elev: 1825, lat: 44.796, lon: 6.728, slope: 7, aspect: 156 },
    { id: '05157004', name: 'Saint-Véran', elev: 1964, lat: 44.699, lon: 6.866, slope: 12, aspect: 240 },
    { id: '05046001', name: 'Embrun', elev: 873, lat: 44.571167, lon: 6.508667, slope: 11, aspect: 98 },
  ],
  bounds: [[6.48, 44.47], [6.86, 44.70]],
  // map labels (IGN geocoder positions, RGE ALTI elevations)
  places: [
    { name: 'Vars Les Claux', lat: 44.5706, lon: 6.6830, z: 1881, kind: 'village' },
    { name: 'Sainte-Marie', lat: 44.5976, lon: 6.6925, z: 1740, kind: 'hamlet' },
    { name: 'Sainte-Catherine', lat: 44.6022, lon: 6.6937, z: 1774, kind: 'hamlet' },
    { name: 'Saint-Marcellin', lat: 44.6084, lon: 6.6880, z: 1627, kind: 'hamlet' },
    { name: 'Risoul 1850', lat: 44.6213, lon: 6.6358, z: 1889, kind: 'village' },
    { name: 'Pic de Chabrières', lat: 44.5716, lon: 6.6424, z: 2746, kind: 'peak' },
    { name: 'Col de Saluces', lat: 44.5838, lon: 6.6500, z: 2442, kind: 'peak' },
    { name: 'Col de Valbelle', lat: 44.5968, lon: 6.6380, z: 2380, kind: 'peak' },
    { name: 'Col de Chérine', lat: 44.6037, lon: 6.6257, z: 2297, kind: 'peak' },
    { name: 'Sommet de Peynier', lat: 44.5752, lon: 6.6998, z: 2261, kind: 'peak' },
  ],
};

// Tabular API resources of Météo-France hourly data for département 05 (data.gouv.fr)
export const MF = {
  latest: '053768ac-e0ce-4305-8d4a-c6d043ed5525', // HOR_departement_05_periode_2025-2026
  previous: '75e05a20-891b-457d-9f9d-958642494517', // HOR_departement_05_periode_2020-2024
};

// Webcams. Skaping panoramas (Vars): a still every `step` minutes (Paris time, at minute `offset`) in the public archive
// (path); `page` (Skaping viewer) opens as the live view. Trinum stills (Vars Sainte-Marie, Risoul) are overwritten in
// place; `link` opens their Webcam-hd viewer. All probed HTTP 200 on 8 Dec 2026.
const SK = 'https://www.skaping.com/';
const TRINUM = 'https://www.trinum.com/ibox/ftpcam/';
const VIEWER = 'https://app.webcam-hd.com/';
const VARS_CAMS = [
  { id: 'les-claux', page: `${SK}vars/les-claux`, path: 'vars/les-claux', step: 10, offset: 0, fr: 'Les Claux', en: 'Les Claux', subFr: 'Vars · front de neige', subEn: 'Vars · snow front' },
  { id: 'chabrieres', page: `${SK}vars/chabrieres`, path: 'vars/chabrieres', step: 10, offset: 0, fr: 'Chabrières', en: 'Chabrières', subFr: 'Vars · sur les pistes', subEn: 'Vars · on the slopes' },
  { id: 'speed-master', page: `${SK}vars/speed-master`, path: 'vars/chabrieres-2', step: 10, offset: 0, fr: 'Speed Master', en: 'Speed Master', subFr: 'Haut du domaine · 2 733 m', subEn: 'Top of the ski area · 2,733 m' },
  { id: 'peynier', page: `${SK}vars/peynier`, path: 'vars/peynier', step: 10, offset: 0, fr: 'Peynier', en: 'Peynier', subFr: 'Vars', subEn: 'Vars' },
  { id: 'col-de-crevoux', page: `${SK}vars/col-de-crevoux`, path: 'vars/la-mayt', step: 10, offset: 0, fr: 'Col de Crévoux', en: 'Col de Crévoux', subFr: 'Vars', subEn: 'Vars' },
  { id: 'sainte-marie', still: `${TRINUM}vars_sainte-marie.jpg`, link: `${VIEWER}vars/sainte-marie`, fr: 'Sainte-Marie', en: 'Sainte-Marie', subFr: 'Vars Sainte-Marie', subEn: 'Vars Sainte-Marie' },
];
const RISOUL_CAMS = [
  { id: 'front', still: `${TRINUM}risoul_front.jpg`, link: `${VIEWER}risoul/risoul_front`, fr: 'Front de neige', en: 'Snow front', subFr: 'Risoul 1850', subEn: 'Risoul 1850' },
  { id: 'homme-de-pierre', still: `${TRINUM}risoul_homme-de-pierre.jpg`, link: `${VIEWER}risoul/homme-de-pierre`, fr: 'L’Homme de Pierre', en: 'L’Homme de Pierre', subFr: 'Risoul · 2 379 m', subEn: 'Risoul · 2,379 m' },
  { id: 'pre-du-bois', still: `${TRINUM}risoul_pre-du-bois.jpg`, link: `${VIEWER}risoul/pre-du-bois`, fr: 'Pré du Bois', en: 'Pré du Bois', subFr: 'Risoul', subEn: 'Risoul' },
  { id: 'razis', still: `${TRINUM}risoul_sommet-razis.jpg`, link: `${VIEWER}risoul/sommet-razis`, fr: 'Sommet Razis', en: 'Razis summit', subFr: 'Haut de Risoul · 2 555 m', subEn: 'Top of Risoul · 2,555 m' },
];
export const cams = id => (id === 'risoul' ? RISOUL_CAMS : VARS_CAMS);
