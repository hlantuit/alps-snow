// Site constants for La Clusaz (Aravis, Haute-Savoie). The code keeps the multi-resort structure of its parent
// project (corbier-meteo): ?site= / env SITE_ID pick an entry of RESORTS; La Clusaz is the only one here.
const RESORTS = {
  'la-clusaz': {
    id: 'la-clusaz', name: 'La Clusaz', app: 'Clusaz Météo',
    at: { fr: 'à La Clusaz', en: 'at La Clusaz' }, of: { fr: 'de La Clusaz', en: 'of La Clusaz' },
    region: { fr: 'Aravis, Haute-Savoie', en: 'Aravis, Haute-Savoie' },
    // Village / front de neige (OSM village node; the ski area starts at about 1,100 m)
    lat: 45.9044, lon: 6.4239, elev: 1100,
    base: { z: 1100, name: 'La Clusaz' },
    // Highest lift-served point: top of the Col de Balme lift, about 2,480 m (2,477-2,485 m in the lift databases;
    // the resort's "2,600 m" is a marketing figure). The lift is being replaced for 2026-27.
    top: { z: 2480, name: 'Col de Balme', short: 'Col de Balme' },
    low: { z: 950, name: 'Le Grand-Bornand' },
    levels: [
      { z: 1100, fr: 'La Clusaz', en: 'La Clusaz' },
      { z: 1480, fr: 'Col de la Croix Fry', en: 'Col de la Croix Fry' },
      { z: 1865, fr: 'La Bergerie', en: 'La Bergerie' },
      { z: 2196, fr: "Sommet de l'Aiguille", en: "Top of L'Aiguille" },
      { z: 2480, fr: 'Col de Balme', en: 'Col de Balme' },
    ],
    // the whole lift-served area, Beauregard (west) to Balme (east), Manigod (south)
    map: { center: [6.4560, 45.8890], zoom: 12.3, view3d: { bearing: 100, zoom: 12.6, center: [6.4620, 45.8930] } },
    resortPage: { fr: 'https://www.laclusaz.com/ski/ski-alpin/', en: 'https://www.laclusaz.com/en/ski/alpine-skiing/' },
    camsPage: 'https://www.laclusaz.com/webcams/',
    // Météo-France avalanche bulletin (BERA): La Clusaz and La Clusaz 2600 are in massif Aravis (OPP02)
    ava: { fr: 'massif des Aravis', en: 'Aravis massif', pick: 'Aravis', url: 'https://meteofrance.com/meteo-montagne/aravis' },
    avaMassif: 'Aravis',
    dataDir: '', // baked files: data/<dataDir>climate.json, bulletin.json
  },
};
export const SITE_IDS = Object.keys(RESORTS);
import { AREA } from './site.js';
const pickId = () => {
  let id = RESORTS[AREA] ? AREA : null;
  try { if (!id && typeof location !== 'undefined') id = new URLSearchParams(location.search).get('site'); } catch (e) { /* no location */ }
  try { if (!id && typeof process !== 'undefined') id = process.env.SITE_ID; } catch (e) { /* no process */ }
  return RESORTS[id] ? id : 'la-clusaz';
};
const R = RESORTS[pickId()];

// Météo-France stations (positions and elevations as listed by Météo-France; slope/aspect from IGN RGE ALTI ±50 m)
// nivo: the resort's manual snow observations (06 UTC) during the ski season, in the Balme sector.
// auto: the nearest automatic station measuring temperature, precipitation and snow depth every hour, all year.
const NIVO = { id: '74080404', name: 'La Clusaz', short: 'La Clusaz', elev: 1965, lat: 45.900833, lon: 6.4855, kind: 'nivo',
  at: { fr: 'à La Clusaz', en: 'at La Clusaz' }, of: { fr: 'de La Clusaz', en: 'of La Clusaz' } };
const AUTO = { id: '74136005', name: 'Le Grand-Bornand', short: 'Grand-Bornand', elev: 1430, lat: 45.973333, lon: 6.471833, km: 8, kind: 'auto',
  at: { fr: 'au Grand-Bornand', en: 'at Le Grand-Bornand' }, of: { fr: 'du Grand-Bornand', en: 'of Le Grand-Bornand' } };

export const SITE = {
  ...R,
  tz: 'Europe/Paris',
  nivo: NIVO, auto: AUTO,
  stations: [NIVO, AUTO],
  // Météo-France stations measuring snow depth every morning within 20 km, used to calibrate the snow-on-the-ground
  // model. Each melts on its own slope (slope °, aspect = direction faced, ° from N). La Clusaz's nivo site sits on a
  // 31° north-west slope by the DEM at its listed position (consistent at ±15 to ±100 m), near La Bergerie.
  snowStations: [
    { id: '74080404', name: 'La Clusaz', elev: 1965, lat: 45.900833, lon: 6.4855, manual: true, slope: 31, aspect: 304 },
    { id: '74136005', name: 'Le Grand-Bornand', elev: 1430, lat: 45.973333, lon: 6.471833, slope: 11, aspect: 350 },
    { id: '74136003', name: 'Grand-Bornand 1 300 m', elev: 1300, lat: 45.970333, lon: 6.444667, slope: 12, aspect: 127 },
    { id: '74136403', name: 'Le Chinaillon', elev: 1447, lat: 45.958167, lon: 6.456167, manual: true, slope: 9, aspect: 2 },
    { id: '74045001', name: 'Le Bouchet', elev: 925, lat: 45.7995, lon: 6.367667, slope: 13, aspect: 165 },
    { id: '73123402', name: 'La Giettaz', elev: 1217, lat: 45.878333, lon: 6.525833, manual: true, slope: 3, aspect: 212 },
    { id: '74173402', name: 'Megève', elev: 1080, lat: 45.855333, lon: 6.608167, slope: 4, aspect: 139 },
    { id: '73132003', name: 'Col des Saisies', elev: 1614, lat: 45.755, lon: 6.535333, slope: 4, aspect: 141 },
  ],
  map: { ...R.map, bounds: [[6.25, 45.78], [6.66, 46.02]] },
  // Curated labels (IGN gazetteer positions; elevations from RGE ALTI / lift stations)
  places: [
    { name: 'La Clusaz', lat: 45.9044, lon: 6.4239, z: 1040, kind: 'village' },
    { name: 'Le Grand-Bornand', lat: 45.9420, lon: 6.4280, z: 935, kind: 'hamlet' },
    { name: 'Le Chinaillon', lat: 45.9735, lon: 6.4552, z: 1300, kind: 'hamlet' },
    { name: 'Col de la Croix Fry', lat: 45.8773, lon: 6.4045, z: 1477, kind: 'hamlet' },
    { name: 'Col des Aravis', lat: 45.8723, lon: 6.4649, z: 1486, kind: 'hamlet' },
    { name: 'Beauregard', lat: 45.8954, lon: 6.4125, z: 1650, kind: 'hamlet' },
    { name: 'La Bergerie', lat: 45.9005, lon: 6.4818, z: 1865, kind: 'hamlet' },
    { name: "L'Aiguille", lat: 45.8885, lon: 6.4697, z: 2196, kind: 'peak' },
    { name: 'Col de Balme', lat: 45.8966, lon: 6.5015, z: 2480, kind: 'peak' },
    { name: "L'Étale", lat: 45.8496, lon: 6.4470, z: 2484, kind: 'peak', noValue: true },
    { name: 'Les Confins', lat: 45.9156, lon: 6.4689, z: 1400, kind: 'hamlet' },
  ],
};

// Hourly lapse rate used to move model temperatures between elevations (K per m)
export const LAPSE = -0.0065;

// Tabular API resources of Météo-France hourly data for département 74 (data.gouv.fr, "Données climatologiques de base -
// horaires"); the ids change when Météo-France rolls the yearly files
export const MF_RESOURCES = {
  latest: 'ecc5739f-2e98-4600-a1c4-79e05a7991c9', // HOR_departement_74_periode_2025-2026
  previous: '1932d367-8922-4eab-9faa-439ab4947753', // HOR_departement_74_periode_2020-2024
};


// Models shown in the live comparison. Colours follow the model, never its rank
// (validated categorical palette, dark surface #0f1726).
export const MODELS = [
  { id: 'meteofrance_arome_france_hd', short: 'AROME HD', res: '1,3 km', org: 'Météo-France', color: '#338ced', hiRes: true, hours: 51 },
  { id: 'ecmwf_ifs', short: 'IFS', res: '9 km', org: 'ECMWF', color: '#e76624', hiRes: false, hours: 360 },
  { id: 'meteoswiss_icon_seamless', short: 'ICON-CH', res: '1–2 km', org: 'MétéoSuisse', color: '#00a888', hiRes: true, hours: 120, verifyAs: ['meteoswiss_icon_ch1', 'meteoswiss_icon_ch2'] },
  { id: 'ecmwf_aifs025_single', short: 'AIFS', res: '25 km (IA)', org: 'ECMWF', color: '#d28e05', hiRes: false, hours: 360 },
  { id: 'icon_d2', short: 'ICON-D2', res: '2 km', org: 'DWD', color: '#e24d8b', hiRes: true, hours: 48 },
  { id: 'meteofrance_arpege_europe', short: 'ARPEGE', res: '11 km', org: 'Météo-France', color: '#0aac23', hiRes: false, hours: 102 },
  { id: 'ukmo_global_deterministic_10km', short: 'UKMO', res: '10 km', org: 'Met Office', color: '#9887ef', hiRes: false, hours: 168 },
  { id: 'gfs_seamless', short: 'GFS', res: '13–25 km', org: 'NOAA', color: '#eb6263', hiRes: false, hours: 384 },
  // Used in the consensus (they score well locally) but drawn as neutral lines in the comparison
  { id: 'italia_meteo_arpae_icon_2i', short: 'ICON-2I', res: '2 km', org: 'ItaliaMeteo', color: null, hiRes: true, hours: 72, extra: true },
  { id: 'icon_eu', short: 'ICON-EU', res: '7 km', org: 'DWD', color: null, hiRes: false, hours: 120, extra: true },
];

export const ENSEMBLES = [
  { id: 'ecmwf_ifs025_ensemble', short: 'ECMWF ENS', members: 51, days: 15 },
  { id: 'ncep_gefs025', short: 'NOAA GEFS', members: 31, days: 16 },
];

export const COLORS = {
  obs: '#ffc65c', // measurements
  ink: '#eaf1fb',
  ink2: '#93a3b8',
  ink3: '#5e6e85',
  grid: '#1c2a40',
  axis: '#2b3b55',
  surface: '#0f1726',
  snow: '#dff3ff',
  snowDeep: '#7fd4ff',
  rain: '#3e8ef7',
  mixed: '#9fb8ff',
  warm: '#ff7a59',
  cold: '#5aa9ff',
  sun: '#ffc861',
  consensus: '#ffffff',
};

// Webcams. La Clusaz's cameras (laclusaz.com/webcams/) are Trinum / Webcam-hd ones: each publishes its latest image at
// a fixed URL (`still`, no capture time exposed), with a viewer page (`link`). Skaping panoramas (`path`) store a
// still every `step` minutes at skaping.s3…/<path>/<YYYY>/<MM>/<DD>/<size>/<HH>-<mm>.jpg (sizes mini 360, small 480,
// large 720 high); `page` (Skaping viewer) opens in the card as the live view.
const TRINUM = 'https://www.trinum.com/ibox/ftpcam/';
const VIEWER = 'https://app.webcam-hd.com/la-clusaz/';
const CLUSAZ_CAMS = [
  { id: 'village', still: `${TRINUM}otvillage.jpg`, link: `${VIEWER}place-du-village`, fr: 'Place du village', en: 'Village square', subFr: 'La Clusaz · 1 040 m', subEn: 'La Clusaz · 1,040 m' },
  { id: 'beauregard', still: `${TRINUM}la-clusaz_beauregard.jpg`, link: `${VIEWER}beauregard`, fr: 'Beauregard', en: 'Beauregard', subFr: 'Massif de Beauregard', subEn: 'Beauregard sector' },
  { id: 'cret-du-loup', still: `${TRINUM}la-clusaz_cret-du-loup.jpg`, link: `${VIEWER}cret-du-loup`, fr: 'Crêt du Loup', en: 'Crêt du Loup', subFr: 'Massif de l’Aiguille', subEn: 'L’Aiguille sector' },
  { id: 'bergerie', still: `${TRINUM}la-clusaz_bergerie.jpg`, link: `${VIEWER}la-bergerie`, fr: 'La Bergerie', en: 'La Bergerie', subFr: 'Balme · 1 865 m', subEn: 'Balme · 1,865 m' },
  { id: 'col-de-balme', still: `${TRINUM}la-clusaz_col-de-balme.jpg`, link: `${VIEWER}col-de-balme`, fr: 'Col de Balme', en: 'Col de Balme', subFr: 'Sommet du domaine · ~2 480 m', subEn: 'Top of the ski area · ~2,480 m' },
  { id: 'etale', still: `${TRINUM}la-clusaz_massif-de-l-etale.jpg`, link: `${VIEWER}massif-etale`, fr: 'Massif de l’Étale', en: 'L’Étale sector', subFr: 'Vers Manigod', subEn: 'Towards Manigod' },
];
export const CAMS = CLUSAZ_CAMS;
export const SKAPING_S3 = 'https://skaping.s3.gra.io.cloud.ovh.net/';

export const API = {
  forecast: 'https://api.open-meteo.com/v1/forecast',
  ensemble: 'https://ensemble-api.open-meteo.com/v1/ensemble',
  seasonal: 'https://seasonal-api.open-meteo.com/v1/seasonal',
  archive: 'https://archive-api.open-meteo.com/v1/archive',
  historical: 'https://historical-forecast-api.open-meteo.com/v1/forecast',
  tabular: 'https://tabular-api.data.gouv.fr/api/resources',
  ignWms: 'https://data.geopf.fr/wms-r',
  ignWmts: 'https://data.geopf.fr/wmts',
  ignVector: 'https://data.geopf.fr/tms/1.0.0/BDTOPO',
};
