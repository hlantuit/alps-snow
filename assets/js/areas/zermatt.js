// Zermatt – Matterhorn (Valais, Switzerland): the first Swiss domain (docs/plan-countries.md, step 11). One village,
// which is also its own domain (/zermatt/, /zermatt/pistes/). Kept to the Swiss side: Breuil-Cervinia and Valtournenche
// (the Italian half of the Matterhorn ski paradise) are left out. Positions: swisstopo geocoder (swissNAMES3D);
// elevations: swissALTI3D 2 m at those positions (8 Dec 2026). Stations: MeteoSwiss SwissMetNet and SLF IMIS (open data).
export const DOMAIN = { id: 'zermatt', name: 'Zermatt', country: 'CH', region: { fr: 'Valais, Suisse', en: 'Valais, Switzerland' },
  at: { fr: 'à Zermatt', en: 'at Zermatt' }, of: { fr: 'de Zermatt', en: 'of Zermatt' }, mapLabel: 'Relief de Zermatt',
  credits: { fr: 'Stations <a href="https://www.meteosuisse.admin.ch/" target="_blank" rel="noopener">MétéoSuisse</a> et <a href="https://www.slf.ch/" target="_blank" rel="noopener">SLF</a>, données ouvertes',
    en: '<a href="https://www.meteoswiss.admin.ch/" target="_blank" rel="noopener">MeteoSwiss</a> and <a href="https://www.slf.ch/" target="_blank" rel="noopener">SLF</a> stations, open data' },
  // ---- the box of the domain (lon/lat): map, OpenStreetMap vectors and runs, Sentinel-2 snow ----
  // Lifts span Zermatt (46.02 N) to Klein Matterhorn / Testa Grigia (45.934 N), Schwarzsee (7.70 E) to the Rothorn and
  // Hohtälli (7.80 E). The south edge stops at the border ridge (Plateau Rosa), above Cervinia's runs.
  bbox: { s: 45.932, w: 7.68, n: 46.035, e: 7.815 },
  snowAoi: [7.68, 45.932, 7.815, 46.035],
  // no resort report: Switzerland has no open resort snow-report feed (infosnow is commercial), 8 Dec 2026
  // ---- runs pipeline (scripts/pistes/): swissALTI3D 2 m terrain (geo.mjs), OpenStreetMap runs ----
  runs: {
    KEEP: {},
    // Italian outlines only: OSM's outline "Zermatt - Breuil-Cervinia" covers the Swiss runs too, so a name with
    // "Zermatt" in it is never an other area (the Les Contamines trap)
    OTHER_AREAS: /^(?!.*zermatt).*(cervinia|breuil|valtournenche|cervino)/i,
    // Italian runs inside the box (Cervinia side of Plateau Rosa / Theodul): not on Zermatt Bergbahnen's run list
    EXCLUDE_NAMES: /bontadini|fornet|plan maison|plateau rosa|ventina|theodulo|gobba di rollin/i,
    // Schwarzsee / Furi runs whose bottom half is nearer the Gornergrat reference point (8 Dec 2026)
    SECTOR_OF: { 'Furgg - Furi': 'glacier-paradise', Stafelalp: 'glacier-paradise', Schweigmatten: 'glacier-paradise', Blatten: 'glacier-paradise' },
    // Sectors: a run belongs to the sector whose reference point is nearest to the run's bottom half. `village` = the
    // bottom station of the sector's first lift (Sunnegga funicular and Gornergrat railway in the village; Matterhorn
    // Express at Zermatt's south end), positions from the swisstopo geocoder.
    RESORTS: [
      { id: 'sunnegga', name: 'Sunnegga – Rothorn', ref: [7.785, 46.012], village: [7.7492, 46.0236] },
      { id: 'gornergrat', name: 'Gornergrat – Stockhorn', ref: [7.768, 45.990], village: [7.7466, 46.0175] },
      { id: 'glacier-paradise', name: 'Matterhorn Glacier Paradise', ref: [7.718, 45.965], village: [7.7374, 46.0082] },
    ],
    OFFICIAL: null, // no Lumiplan map in Switzerland: OpenStreetMap alone
    MELT_POINT: [7.75, 45.99],
  },
  // ---- runs app (assets/pistes/): opening view, official map, texts ----
  runsApp: {
    unit: 'sector', center: [7.748, 45.983], zoom: 12.0,
    official: { open: 'https://www.matterhornparadise.ch/en/information/lifts-and-pistes', url: 'https://www.matterhornparadise.ch/', host: 'matterhornparadise.ch', of: { fr: 'de Zermatt Bergbahnen', en: 'Zermatt Bergbahnen' } },
    short: { sunnegga: 'Sunnegga', gornergrat: 'Gornergrat', 'glacier-paradise': 'Glacier Paradise' },
    kicker: { fr: 'Zermatt en chiffres', en: 'Zermatt in numbers' },
    lead: { fr: 'Longueur, dénivelé, pente, soleil, neige : chaque piste de Zermatt, de Sunnegga au Gornergrat et au Matterhorn Glacier Paradise, calculée à partir du relief swissALTI3D de swisstopo et de la carte OpenStreetMap. Touchez une piste sur la carte pour ouvrir sa fiche.',
      en: 'Length, drop, slope, sun, snow: every run of Zermatt, from Sunnegga to the Gornergrat and the Matterhorn Glacier Paradise, computed from swisstopo’s swissALTI3D terrain and the OpenStreetMap map. Tap a run on the map to open its card.' },
    unitsNote: { fr: 'Sunnegga, Gornergrat et Matterhorn Glacier Paradise (côté suisse)', en: 'Sunnegga, Gornergrat and Matterhorn Glacier Paradise (Swiss side)' },
    weather: { fr: 'Neige & météo à Zermatt', en: 'Snow & weather at Zermatt' },
    calib: { fr: 'calée sur Les Sybelles (même méthode)', en: 'calibrated on Les Sybelles (same method)' },
  },
};

// Stations. auto: MeteoSwiss Zermatt (1,638 m, in the village), 10-min temperature, precipitation and snow depth.
// nivo: SLF IMIS Gornergratsee (2,953 m, flat snow site on the ski area), 30-min snow depth and temperature, daily new
// snow HN_1D (modelled by SLF from the depth); no precipitation gauge.
const st = (src, id, name, elev, lat, lon, kind, at, of, short) => ({ src, id, name, short: short || name, elev, lat, lon, kind, at, of });
const NIVO = st('slf', 'GOR2', 'Gornergratsee', 2953, 45.987192, 7.783599, 'nivo', { fr: 'au Gornergratsee', en: 'at Gornergratsee' }, { fr: 'du Gornergratsee', en: 'of Gornergratsee' }, 'Gornergratsee');
const AUTO = st('meteoswiss', 'ZER', 'Zermatt', 1638, 46.029272, 7.752433, 'auto', { fr: 'à Zermatt', en: 'at Zermatt' }, { fr: 'de Zermatt', en: 'of Zermatt' });

export const RESORTS = {
  zermatt: {
    id: 'zermatt', name: 'Zermatt', app: 'Zermatt Météo',
    at: { fr: 'à Zermatt', en: 'at Zermatt' }, of: { fr: 'de Zermatt', en: 'of Zermatt' },
    region: { fr: 'Valais, Suisse', en: 'Valais, Switzerland' },
    nivo: NIVO, auto: AUTO, stations: [NIVO, AUTO],
    // the village centre (swisstopo geocoder), swissALTI3D 1,617 m
    lat: 46.0175, lon: 7.7466, elev: 1617,
    base: { z: 1617, name: 'Zermatt' },
    top: { z: 3883, at: [45.9384, 7.7299], name: 'Matterhorn Glacier Paradise', short: 'Glacier Paradise' }, // Klein Matterhorn summit platform
    low: { z: 1617, name: 'Zermatt' },
    levels: [
      { z: 1617, fr: 'Zermatt', en: 'Zermatt' },
      { z: 2267, fr: 'Sunnegga', en: 'Sunnegga' },
      { z: 2568, fr: 'Riffelberg', en: 'Riffelberg' },
      { z: 2928, fr: 'Trockener Steg', en: 'Trockener Steg' },
      { z: 3103, fr: 'Rothorn', en: 'Rothorn' },
      { z: 3883, fr: 'Matterhorn Glacier Paradise', en: 'Matterhorn Glacier Paradise' },
    ],
    map: { center: [7.750, 45.985], zoom: 11.9 },
    resortPage: { fr: 'https://www.zermatt.ch/fr', en: 'https://www.zermatt.ch/en' },
    // SLF avalanche bulletin, warning region "Zermatt" (sector 4222, findByLocWGS84 at the village, 8 Dec 2026)
    ava: { fr: 'secteur de Zermatt', en: 'Zermatt sector', region: 'CH-4222', provider: 'slf', url: 'https://www.slf.ch/fr/bulletin-davalanches-et-situation-nivologique/' },
    avaMassif: null,
    dataDir: '',
  },
};

export const COMMON = {
  nivo: NIVO, auto: AUTO,
  stations: [NIVO, AUTO],
  // snow-depth stations for the snowpack calibration (flat snow sites; slope 0)
  snowStations: [
    { src: 'meteoswiss', id: 'ZER', name: 'Zermatt', elev: 1638, lat: 46.029272, lon: 7.752433 },
    { src: 'slf', id: 'GOR2', name: 'Gornergratsee', elev: 2953, lat: 45.987192, lon: 7.783599 },
    { src: 'slf', id: 'ZER4', name: 'Stafelalp', elev: 2408, lat: 45.997989, lon: 7.702391 },
    { src: 'slf', id: 'ZER2', name: 'Triftchumme', elev: 2752, lat: 46.042177, lon: 7.727405 },
  ],
  bounds: [[7.55, 45.88], [7.95, 46.10]],
  // map labels (swisstopo geocoder positions, swissALTI3D elevations)
  places: [
    { name: 'Zermatt', lat: 46.0175, lon: 7.7466, z: 1617, kind: 'village' },
    { name: 'Furi', lat: 46.0018, lon: 7.7324, z: 1848, kind: 'hamlet' },
    { name: 'Sunnegga', lat: 46.0166, lon: 7.7692, z: 2267, kind: 'hamlet' },
    { name: 'Riffelberg', lat: 45.9934, lon: 7.7544, z: 2568, kind: 'hamlet' },
    { name: 'Trockener Steg', lat: 45.9719, lon: 7.7217, z: 2928, kind: 'hamlet' },
    { name: 'Gornergrat', lat: 45.9833, lon: 7.7846, z: 3130, kind: 'peak' },
    { name: 'Unterrothorn', lat: 46.0209, lon: 7.7976, z: 3103, kind: 'peak' },
    { name: 'Klein Matterhorn', lat: 45.9384, lon: 7.7299, z: 3883, kind: 'peak' },
  ],
};

// no Météo-France data files outside France
export const MF = null;

// Webcams: none yet (Roundshot panoramas exist; their terms are unpublished)
export const cams = () => [];
