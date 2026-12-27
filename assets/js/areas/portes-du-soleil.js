// Les Portes du Soleil (Chablais, Haute-Savoie), FRENCH SIDE ONLY: four villages with their own weather page (/avoriaz/,
// /morzine/, /les-gets/, /chatel/), one shared runs section (/portes-du-soleil/pistes/). Shared data in
// portes-du-soleil/data/; per-village files (climate.json, bulletin.json, resort.json) in portes-du-soleil/data/<dataDir>.
// Left out: the Swiss part of the domain (Champéry, Les Crosets, Champoussin, Morgins, Torgon, Val-d'Illiez): the runs
// pipeline uses the IGN LiDAR, France only. Also left out: Abondance, La Chapelle-d'Abondance and Saint-Jean-d'Aulps
// (members of the Portes du Soleil, not linked on skis to the four villages).
// Positions and elevations: IGN (geocoder, RGE ALTI); stations: Météo-France hourly data of département 74 (8 Dec 2026).
export const DOMAIN = { id: 'portes-du-soleil', name: 'Les Portes du Soleil', region: { fr: 'Chablais, Haute-Savoie', en: 'Chablais, Haute-Savoie' },
  at: { fr: 'aux Portes du Soleil', en: 'in Les Portes du Soleil' }, of: { fr: 'des Portes du Soleil', en: 'of Les Portes du Soleil' }, mapLabel: 'Relief des Portes du Soleil',
  credits: { fr: 'Webcams <a href="https://www.skaping.com/portes-du-soleil/les-gets" target="_blank" rel="noopener">Skaping</a>, <a href="https://www.chatel.com/webcams/" target="_blank" rel="noopener">Châtel</a>, <a href="https://www.lesgets.com/webcams/" target="_blank" rel="noopener">Les Gets</a>, <a href="https://www.avoriaz.com/webcam/" target="_blank" rel="noopener">Avoriaz</a> (Trinum / Webcam-hd) · bulletin de la station Lumiplan · station <a href="https://www.slf.ch/" target="_blank" rel="noopener">SLF</a>',
    en: 'Webcams <a href="https://www.skaping.com/portes-du-soleil/les-gets" target="_blank" rel="noopener">Skaping</a>, <a href="https://www.chatel.com/webcams/" target="_blank" rel="noopener">Châtel</a>, <a href="https://www.lesgets.com/webcams/" target="_blank" rel="noopener">Les Gets</a>, <a href="https://www.avoriaz.com/webcam/" target="_blank" rel="noopener">Avoriaz</a> (Trinum / Webcam-hd) · resort report Lumiplan · station <a href="https://www.slf.ch/" target="_blank" rel="noopener">SLF</a>' },
  // ---- the box of the domain (lon/lat): map, IGN vectors, OpenStreetMap runs, Sentinel-2 snow ----
  // Mont Chéry above Les Gets (west) to Super-Châtel / Le Morclan (east), Plateau de Nyon (south) to Châtel (north).
  // A rectangle cannot follow the border: its south-east corner takes in some Swiss land (Champéry, Les Crosets,
  // Morgins); the Swiss runs are removed by OTHER_AREAS (if OSM names them so) and fall outside the IGN LiDAR anyway.
  bbox: { s: 46.13, w: 6.62, n: 46.29, e: 6.88 },
  snowAoi: [6.620, 46.130, 6.880, 46.290],
  // no domain report: Châtel has its own Lumiplan bulletin (RESORTS.chatel.report). The domain bulletin
  // (station=pds) lists lifts and roads only, no snow depths.
  // ---- runs pipeline (scripts/pistes/) ----
  runs: {
    KEEP: {},
    // Swiss resorts of the domain inside the box, and French ski areas not linked to the four villages
    OTHER_AREAS: /champ[ée]ry|crosets|champoussin|morgins|torgon|illiez|abondance|aulps|grande terche|roc d.enfer|praz de lys|bellevaux|hirmentaz/i,
    EXCLUDE_NAMES: /^$/,
    // Resorts: a run belongs to the resort whose reference point is nearest to the run's bottom half.
    // `village` = the front de neige used for "top to village" routes (IGN positions).
    RESORTS: [
      { id: 'avoriaz', name: 'Avoriaz', ref: [6.778, 46.190], village: [6.7737, 46.1925] },
      { id: 'lindarets', name: 'Les Lindarets', ref: [6.772, 46.214], village: [6.7731, 46.2112] },
      { id: 'morzine', name: 'Morzine – Le Pléney', ref: [6.695, 46.172], village: [6.7018, 46.1797] },
      { id: 'nyon', name: 'Morzine – Nyon', ref: [6.718, 46.150], village: [6.7109, 46.1562] },
      { id: 'les-gets', name: 'Les Gets', ref: [6.668, 46.157], village: [6.6687, 46.1570] },
      { id: 'chatel', name: 'Châtel – Super-Châtel', ref: [6.850, 46.270], village: [6.8423, 46.2667] },
      { id: 'linga', name: 'Châtel – Linga', ref: [6.808, 46.236], village: [6.8214, 46.2542] },
    ],
    // official run list: NO Lumiplan interactive map found (8 Dec 2026: names Portes-du-Soleil, portes-du-soleil,
    // PortesDuSoleil, pds, Avoriaz, Morzine, Les-Gets, Chatel and variants all NOT_FOUND; the resort sites show PDF /
    // image maps). Placeholder for the coordinator: this map name does not exist.
    OFFICIAL: null, // no Lumiplan interactive map for this area (checked 8 Dec 2026): OpenStreetMap alone
    MELT_POINT: [6.74, 46.19],
  },
  // ---- runs app (assets/pistes/): opening view, official map, texts. `unit`: 'sector' or 'resort' (villages) ----
  runsApp: {
    unit: 'resort', center: [6.745, 46.205], zoom: 11.3,
    official: { url: 'https://www.portesdusoleil.com/en-hiver/pistes-et-remontees-mecaniques/', host: 'portesdusoleil.com', of: { fr: 'des Portes du Soleil', en: 'Portes du Soleil' } },
    short: { lindarets: 'Lindarets', morzine: 'Pléney', nyon: 'Nyon', 'les-gets': 'Les Gets', chatel: 'Super-Châtel', linga: 'Linga' },
    kicker: { fr: 'Les Portes du Soleil en chiffres', en: 'Les Portes du Soleil in numbers' },
    lead: { fr: 'Longueur, dénivelé, pente, soleil, neige : chaque piste du côté français des Portes du Soleil, d’Avoriaz à Châtel, calculée à partir du relief LiDAR de l’IGN et de la carte OpenStreetMap. Touchez une piste sur la carte pour ouvrir sa fiche.',
      en: 'Length, drop, slope, sun, snow: every run on the French side of Les Portes du Soleil, from Avoriaz to Châtel, computed from the IGN LiDAR terrain and the OpenStreetMap map. Tap a run on the map to open its card.' },
    unitsNote: { fr: 'reliées skis aux pieds', en: 'linked on skis' },
    weather: { fr: 'Neige & météo aux Portes du Soleil', en: 'Snow & weather in Les Portes du Soleil' },
    calib: { fr: 'calée sur Les Sybelles (même méthode)', en: 'calibrated on Les Sybelles (same method)' },
  },
};

// Météo-France avalanche bulletin (BERA): the four villages are in massif Chablais (meteofrance.com station pages of
// Avoriaz, Morzine and Châtel name it). The danger level is relayed by Châtel's Lumiplan bulletin only.
const CHABLAIS = { fr: 'massif du Chablais', en: 'Chablais massif', pick: 'Chablais', url: 'https://meteofrance.com/meteo-montagne/chablais' };

// Météo-France stations (département 74). nivo: manual snow observations (06 and 12 UTC) in the ski season: Avoriaz
// (reporting again since 29 Nov 2026), Les Gets and Châtel (1,700 m, Plaine Dranse; both last reported in March / April
// 2026, the season has not started there yet). Morzine has none: Les Gets (4 km) stands in.
// auto: automatic hourly stations. Le Pléney (1,515 m, between Morzine and Les Gets; temperature, precipitation, snow
// depth) is the only one with snow depth on the French side, BUT IT HAS SENT NOTHING SINCE 9 OCT 2026 (hourly data of
// 2025-2026 checked 8 Dec 2026). Châtel (1,155 m) is the only other automatic station: temperature and precipitation,
// no snow depth. If Le Pléney stays silent, swap AUTO_PLENEY for AUTO_CHATEL below.
const st = (id, name, elev, lat, lon, kind, at, of, short) => ({ id, name, short: short || name, elev, lat, lon, kind, at, of });
const NIVO_AVORIAZ = st('74191406', 'Avoriaz', 1768, 46.186167, 6.779833, 'nivo', { fr: 'à Avoriaz', en: 'at Avoriaz' }, { fr: "d'Avoriaz", en: 'of Avoriaz' });
const NIVO_GETS = st('74134400', 'Les Gets', 1530, 46.165833, 6.659167, 'nivo', { fr: 'aux Gets', en: 'at Les Gets' }, { fr: 'des Gets', en: 'of Les Gets' });
const NIVO_CHATEL = st('74063405', 'Châtel', 1700, 46.225167, 6.797167, 'nivo', { fr: 'à Châtel', en: 'at Châtel' }, { fr: 'de Châtel', en: 'of Châtel' });
const AUTO_PLENEY = st('74191003', 'Le Pléney', 1515, 46.168333, 6.692833, 'auto', { fr: 'au Pléney', en: 'at Le Pléney' }, { fr: 'du Pléney', en: 'of Le Pléney' }, 'Pléney');
const AUTO_CHATEL = st('74063002', 'Châtel', 1155, 46.255833, 6.818833, 'auto', { fr: 'à Châtel', en: 'at Châtel' }, { fr: 'de Châtel', en: 'of Châtel' });

const village = (o, nivo, auto) => ({ ...o, nivo, auto, stations: [nivo, auto], ava: CHABLAIS, avaMassif: 'Chablais' });
export const RESORTS = {
  avoriaz: village({
    id: 'avoriaz', name: 'Avoriaz', app: 'Avoriaz Météo',
    at: { fr: 'à Avoriaz', en: 'at Avoriaz' }, of: { fr: "d'Avoriaz", en: 'of Avoriaz' },
    // resort centre (IGN, 1,820 m; "1,800 m" for the resort); top: Les Hauts Forts (IGN summit, 2,447 m; the
    // chairlift arrives somewhat lower, its top elevation was not found)
    lat: 46.1925, lon: 6.7737, elev: 1820,
    base: { z: 1820, name: 'Avoriaz' },
    top: { z: 2447, at: [46.1685, 6.7771], name: 'Les Hauts Forts', short: 'Hauts Forts' },
    low: { z: 1168, name: 'Les Prodains' },
    levels: [
      { z: 1168, fr: 'Les Prodains', en: 'Les Prodains' },
      { z: 1463, fr: 'Les Lindarets', en: 'Les Lindarets' },
      { z: 1820, fr: 'Avoriaz', en: 'Avoriaz' },
      { z: 2147, fr: 'Pas de Chavanette', en: 'Pas de Chavanette' },
      { z: 2447, fr: 'Les Hauts Forts', en: 'Les Hauts Forts' },
    ],
    map: { center: [6.7800, 46.1950], zoom: 12.4 },
    resortPage: { fr: 'https://www.avoriaz.com/', en: 'https://www.avoriaz.com/en/' },
    camsPage: 'https://www.avoriaz.com/webcam/',
    // no Lumiplan bulletin found for Avoriaz (slugs avoriaz, avoriaz-1800, morzine-avoriaz… all empty)
    dataDir: '',
  }, NIVO_AVORIAZ, AUTO_PLENEY),
  morzine: village({
    id: 'morzine', name: 'Morzine', app: 'Morzine Météo',
    at: { fr: 'à Morzine', en: 'at Morzine' }, of: { fr: 'de Morzine', en: 'of Morzine' },
    // front de neige: lower station of the Pléney gondola (IGN, 982 m); top: Pointe de Nyon (IGN, 2,013 m;
    // "2,000 m" in the Lumiplan bulletin). low: Montriond (IGN, 942 m), the village below Morzine.
    lat: 46.1797, lon: 6.7018, elev: 980,
    base: { z: 980, name: 'Morzine' },
    top: { z: 2013, at: [46.1467, 6.7222], name: 'Pointe de Nyon', short: 'Pte de Nyon' },
    low: { z: 942, name: 'Montriond' },
    levels: [
      { z: 980, fr: 'Morzine', en: 'Morzine' },
      { z: 1443, fr: 'Plateau de Nyon', en: 'Plateau de Nyon' },
      { z: 1545, fr: 'Le Pléney', en: 'Le Pléney' },
      { z: 1737, fr: 'Super-Morzine', en: 'Super-Morzine' },
      { z: 2013, fr: 'Pointe de Nyon', en: 'Pointe de Nyon' },
    ],
    map: { center: [6.7050, 46.1700], zoom: 12.4 },
    resortPage: { fr: 'https://www.morzine-avoriaz.com/', en: 'https://en.morzine-avoriaz.com/' },
    camsPage: 'https://www.morzine-avoriaz.com/sejourner/pratique/webcams/',
    // Lumiplan bulletin station=morzine exists (updated 8 Dec 2026) but shows weather only, no snow depths yet
    // (resort not open): no report until it does; then add report: { source: 'lumiplan', station: 'morzine' }.
    dataDir: 'morzine/',
  }, NIVO_GETS, AUTO_PLENEY),
  'les-gets': village({
    id: 'les-gets', name: 'Les Gets', app: 'Les Gets Météo',
    at: { fr: 'aux Gets', en: 'at Les Gets' }, of: { fr: 'des Gets', en: 'of Les Gets' },
    // front de neige: lower station of the Chavannes gondola (IGN, 1,167 m; 1,172 m for the resort); top: Mont Chéry
    // (IGN summit 1,823 m; 1,826 m for the resort)
    lat: 46.1570, lon: 6.6687, elev: 1170,
    base: { z: 1170, name: 'Les Gets' },
    top: { z: 1823, at: [46.1690, 6.6480], name: 'Mont Chéry', short: 'Mont Chéry' },
    low: { z: 980, name: 'Morzine' },
    levels: [
      { z: 980, fr: 'Morzine', en: 'Morzine' },
      { z: 1170, fr: 'Les Gets', en: 'Les Gets' },
      { z: 1484, fr: 'Les Chavannes', en: 'Les Chavannes' },
      { z: 1545, fr: 'Le Pléney', en: 'Le Pléney' },
      { z: 1823, fr: 'Mont Chéry', en: 'Mont Chéry' },
    ],
    map: { center: [6.6750, 46.1600], zoom: 12.6 },
    resortPage: { fr: 'https://www.lesgets.com/', en: 'https://www.lesgets.com/en/' },
    camsPage: 'https://www.lesgets.com/webcams/',
    // Lumiplan bulletin station=les-gets parses (village 1,200 m, summit 1,800 m) but is stale: last snowfall
    // 21/11/2025, i.e. last season's figures (8 Dec 2026). Left out; add report: { source: 'lumiplan', station:
    // 'les-gets' } once it is updated for the season.
    dataDir: 'les-gets/',
  }, NIVO_GETS, AUTO_PLENEY),
  chatel: village({
    id: 'chatel', name: 'Châtel', app: 'Châtel Météo',
    at: { fr: 'à Châtel', en: 'at Châtel' }, of: { fr: 'de Châtel', en: 'of Châtel' },
    // village centre (IGN, 1,187 m); top: Tête de Linga (IGN summit, 2,148 m; the Lumiplan "Sommet" point is at
    // 2,200 m, its place is not named). low: lower station of the Linga gondola (IGN, 1,127 m).
    lat: 46.2646, lon: 6.8317, elev: 1190,
    base: { z: 1190, name: 'Châtel' },
    top: { z: 2148, at: [46.2303, 6.8205], name: 'Tête de Linga', short: 'Linga' },
    low: { z: 1127, name: 'Linga (départ)' },
    levels: [
      { z: 1190, fr: 'Châtel', en: 'Châtel' },
      { z: 1290, fr: 'Pré-la-Joux', en: 'Pré-la-Joux' },
      { z: 1635, fr: 'Super-Châtel', en: 'Super-Châtel' },
      { z: 1971, fr: 'Le Morclan', en: 'Le Morclan' },
      { z: 2148, fr: 'Tête de Linga', en: 'Tête de Linga' },
    ],
    map: { center: [6.8250, 46.2500], zoom: 12.3 },
    resortPage: { fr: 'https://www.chatel.com/', en: 'https://www.chatel.com/en/' },
    camsPage: 'https://www.chatel.com/webcams/',
    report: { source: 'lumiplan', station: 'chatel' },
    dataDir: 'chatel/',
  }, NIVO_CHATEL, AUTO_CHATEL),
};

export const COMMON = {
  // the domain's default stations (each village names its own above)
  nivo: NIVO_AVORIAZ, auto: AUTO_PLENEY,
  stations: [NIVO_AVORIAZ, AUTO_PLENEY],
  // Météo-France stations measuring snow depth in and around the domain (French side), used to calibrate the
  // snow-on-the-ground map; slope (°) and aspect (direction faced, ° from N) from IGN RGE ALTI over ±50 m
  snowStations: [
    // across the border, where the nearest measurements are (the own country's stations are in another snow climate)
    { src: 'slf', id: 'ILI2', name: 'Les Collines', elev: 2022, lat: 46.1914, lon: 6.8278 },
    { id: '74191406', name: 'Avoriaz', elev: 1768, lat: 46.186167, lon: 6.779833, manual: true, slope: 18, aspect: 32 },
    { id: '74134400', name: 'Les Gets', elev: 1530, lat: 46.165833, lon: 6.659167, manual: true, slope: 10, aspect: 122 },
    { id: '74063405', name: 'Châtel', elev: 1700, lat: 46.225167, lon: 6.797167, manual: true, slope: 17, aspect: 227 },
    // automatic, silent since 9 Oct 2026
    { id: '74191003', name: 'Le Pléney (auto)', elev: 1515, lat: 46.168333, lon: 6.692833, slope: 14, aspect: 62 },
    { id: '74033400', name: 'Bernex', elev: 1535, lat: 46.341167, lon: 6.708167, manual: true, slope: 8, aspect: 211 },
    { id: '74252001', name: 'Saint-Sigismond', elev: 1020, lat: 46.076333, lon: 6.612167, manual: true, slope: 15, aspect: 199 },
    { id: '74286400', name: 'Vacheresse', elev: 790, lat: 46.315333, lon: 6.673333, manual: true, slope: 8, aspect: 71 },
  ],
  bounds: [[6.47, 46.05], [7.03, 46.37]],
  // map labels (IGN geocoder positions, RGE ALTI elevations; summits: highest RGE ALTI point within 250 m)
  places: [
    { name: 'Avoriaz', lat: 46.1925, lon: 6.7737, z: 1820, kind: 'village' },
    { name: 'Morzine', lat: 46.1851, lon: 6.6999, z: 964, kind: 'village' },
    { name: 'Les Gets', lat: 46.1538, lon: 6.6615, z: 1148, kind: 'village' },
    { name: 'Châtel', lat: 46.2646, lon: 6.8317, z: 1187, kind: 'village' },
    { name: 'Les Prodains', lat: 46.1903, lon: 6.7515, z: 1168, kind: 'hamlet' },
    { name: 'Les Lindarets', lat: 46.2112, lon: 6.7731, z: 1463, kind: 'hamlet' },
    { name: 'Ardent', lat: 46.2144, lon: 6.7596, z: 1198, kind: 'hamlet' },
    { name: 'Montriond', lat: 46.1970, lon: 6.6941, z: 942, kind: 'hamlet' },
    { name: 'Plateau de Nyon', lat: 46.1562, lon: 6.7109, z: 1443, kind: 'hamlet' },
    { name: 'Les Chavannes', lat: 46.1504, lon: 6.6864, z: 1484, kind: 'hamlet' },
    { name: 'Super-Châtel', lat: 46.2680, lon: 6.8579, z: 1635, kind: 'hamlet' },
    { name: 'Pré-la-Joux', lat: 46.2335, lon: 6.7902, z: 1290, kind: 'hamlet' },
    { name: 'Les Hauts Forts', lat: 46.1685, lon: 6.7771, z: 2447, kind: 'peak' },
    { name: 'Pointe de Chavanette', lat: 46.1798, lon: 6.8038, z: 2232, kind: 'peak' },
    { name: 'Pointe de Ressachaux', lat: 46.1716, lon: 6.7452, z: 2170, kind: 'peak' },
    { name: 'Pointe de Nyon', lat: 46.1467, lon: 6.7222, z: 2013, kind: 'peak' },
    { name: 'Le Pléney', lat: 46.1656, lon: 6.6928, z: 1545, kind: 'peak' },
    { name: 'Mont Chéry', lat: 46.1690, lon: 6.6480, z: 1823, kind: 'peak' },
    { name: 'Tête de Linga', lat: 46.2303, lon: 6.8205, z: 2148, kind: 'peak' },
    { name: 'Le Morclan', lat: 46.2767, lon: 6.8577, z: 1971, kind: 'peak' },
    { name: 'Pointe de Chésery', lat: 46.2032, lon: 6.8033, z: 2248, kind: 'peak' },
    { name: 'Col de Bassachaux', lat: 46.2226, lon: 6.7721, z: 1782, kind: 'peak' },
  ],
};

// Tabular API resources of Météo-France hourly data for département 74 (data.gouv.fr)
export const MF = {
  latest: 'ecc5739f-2e98-4600-a1c4-79e05a7991c9',
  previous: '1932d367-8922-4eab-9faa-439ab4947753',
};

// Webcams. Skaping panoramas: a still every `step` minutes (Paris time, at minute `offset`) in the public archive
// (path); `page` (Skaping viewer) opens as the live view. Trinum stills are overwritten in place; `link` opens their
// Webcam-hd viewer. All probed 8 Dec 2026 (archive slots and stills answer 200, stills updated that morning).
// Not used: the Morzine-Avoriaz site's other Skaping cameras (served through api.skaping.com keys), Avoriaz "Snow park
// d'Arare" (Trinum, stale since April 2025), Les Gets "Chavannes" (stale since Sept 2026).
const SK = 'https://www.skaping.com/';
const TRINUM = 'https://www.trinum.com/ibox/ftpcam/';
const VIEWER = 'https://app.webcam-hd.com/';
const ZORE = { id: 'zore', still: `${TRINUM}avoriaz_zore.jpg`, link: `${VIEWER}avoriaz/zore`, fr: 'Super-Morzine', en: 'Super-Morzine', subFr: 'Le Zore · 1 740 m', subEn: 'Le Zore · 1,740 m' };
const AVORIAZ_CAMS = [
  { id: 'station', page: `${SK}avoriaz/station`, path: 'avoriaz/station', step: 20, offset: 0, fr: 'La station', en: 'The resort', subFr: 'Avoriaz · 1 800 m', subEn: 'Avoriaz · 1,800 m' },
  { id: 'arare', page: `${SK}portes-du-soleil/avoriaz/arare`, path: 'avoriaz/CS3/arare', step: 10, offset: 0, fr: 'Arare', en: 'Arare', subFr: 'Avoriaz · panoramique', subEn: 'Avoriaz · panorama' },
  { id: 'fornet', still: `${TRINUM}avoriaz_fornet.jpg`, link: `${VIEWER}avoriaz/fornet`, fr: 'Le Fornet', en: 'Le Fornet', subFr: 'Avoriaz · 2 297 m', subEn: 'Avoriaz · 2,297 m' },
  ZORE,
];
const MORZINE_CAMS = [
  { id: 'pleney', page: `${SK}morzine/pleney`, path: 'morzine/pleney', step: 10, offset: 0, fr: 'Le Pléney', en: 'Le Pléney', subFr: 'Morzine · 1 505 m', subEn: 'Morzine · 1,505 m' },
  { id: 'nyon', page: `${SK}portes-du-soleil/morzine`, path: 'PortesDuSoleil/Mozine', step: 30, offset: 0, fr: 'Plateau de Nyon', en: 'Plateau de Nyon', subFr: 'Morzine · 1 421 m', subEn: 'Morzine · 1,421 m' },
  { id: 'chamossiere', page: `${SK}morzine/chamossiere`, path: 'morzine/chamossiere', step: 10, offset: 0, fr: 'Chamossière', en: 'Chamossière', subFr: 'Morzine · 2 002 m', subEn: 'Morzine · 2,002 m' },
  ZORE,
];
const GETS_CAMS = [
  { id: 'front', still: `${TRINUM}lesgets_panoramique-front-de-neige.jpg`, link: `${VIEWER}lesgets/front-de-neige-panoramique`, fr: 'Front de neige', en: 'Snow front', subFr: 'Les Gets · 1 172 m', subEn: 'Les Gets · 1,172 m' },
  { id: 'panorama', page: `${SK}portes-du-soleil/les-gets`, path: 'portes-du-soleil/les-gets', step: 30, offset: 0, fr: 'Panorama des Gets', en: 'Les Gets panorama', subFr: 'Les Gets', subEn: 'Les Gets' },
  { id: 'chery', still: `${TRINUM}les_gets_sommet-chery.jpg`, link: `${VIEWER}lesgets/les_gets_sommet-chery`, fr: 'Mont Chéry', en: 'Mont Chéry', subFr: 'Sommet · 1 826 m', subEn: 'Top · 1,826 m' },
  { id: 'chavannes', still: `${TRINUM}lesgets_plateau-des-chavannes.jpg`, link: `${VIEWER}lesgets/plateau-des-chavannes`, fr: 'Plateau des Chavannes', en: 'Plateau des Chavannes', subFr: 'Les Gets · sur les pistes', subEn: 'Les Gets · on the slopes' },
  { id: 'perrieres', still: `${TRINUM}lesgets_depart-perrieres.jpg`, link: `${VIEWER}lesgets/depart-perrieres`, fr: 'Les Perrières', en: 'Les Perrières', subFr: 'Les Gets', subEn: 'Les Gets' },
];
const CHATEL_CAMS = [
  { id: 'village', still: `${TRINUM}chatel_village.jpg`, link: `${VIEWER}chatel/village`, fr: 'Le village', en: 'The village', subFr: 'Châtel', subEn: 'Châtel' },
  { id: 'super-chatel', still: `${TRINUM}chatel_super-chatel.jpg`, link: `${VIEWER}chatel/super-chatel`, fr: 'Super-Châtel', en: 'Super-Châtel', subFr: 'Châtel · sur les pistes', subEn: 'Châtel · on the slopes' },
  { id: 'morclan', still: `${TRINUM}chatel_morclan.jpg`, link: `${VIEWER}chatel/morclan`, fr: 'Le Morclan', en: 'Le Morclan', subFr: 'Panoramique · 1 970 m', subEn: 'Panorama · 1,970 m' },
  { id: 'vonnes', page: `${SK}chatel/lac-de-vonnes`, path: 'chatel/lac-de-vonnes', step: 10, offset: 0, fr: 'Lac de Vonnes', en: 'Lac de Vonnes', subFr: 'Châtel', subEn: 'Châtel' },
  { id: 'pierre-longue', page: `${SK}chatel/pierre-longue`, path: 'chatel/pierre-longue', step: 30, offset: 2, fr: 'Pierre Longue', en: 'Pierre Longue', subFr: 'Châtel · sur les pistes', subEn: 'Châtel · on the slopes' },
  { id: 'rochassons', still: `${TRINUM}chatel_rochassons.jpg`, link: `${VIEWER}chatel/rochassons`, fr: 'Les Rochassons', en: 'Les Rochassons', subFr: 'Entre Châtel et Avoriaz', subEn: 'Between Châtel and Avoriaz' },
];
export const cams = id => ({ morzine: MORZINE_CAMS, 'les-gets': GETS_CAMS, chatel: CHATEL_CAMS }[id] || AVORIAZ_CAMS);
