// La Thuile (Aosta Valley, Italy): written by .work/it/italy20.mjs (2026-12-09) from a hand-written spec
// (rough box, sectors, villages, operator, neighbours) and open lookups: box and lift tops from OpenStreetMap, village
// positions from OSM place nodes, elevations South Tyrol DTM 2.5 m / TINITALY 10 m, regional weather stations (recent
// temperature and snow depth checked), EAWS micro-region of the avalanche bulletin at the village.
export const DOMAIN = { id: 'la-thuile', name: 'La Thuile', country: 'IT', region: { fr: 'Vallée d’Aoste, Italie', en: 'Aosta Valley, Italy' },
  at: { fr: 'à La Thuile', en: 'at La Thuile' }, of: { fr: 'de La Thuile', en: 'of La Thuile' }, mapLabel: 'Relief de La Thuile',
  credits: { fr: 'Stations <a href="https://www.meteosuisse.admin.ch/" target="_blank" rel="noopener">MétéoSuisse</a> et <a href="https://meteo.data.gouv.fr/" target="_blank" rel="noopener">Météo-France</a>, données ouvertes',
    en: '<a href="https://www.meteosuisse.admin.ch/" target="_blank" rel="noopener">MeteoSwiss</a> and <a href="https://meteo.data.gouv.fr/" target="_blank" rel="noopener">Météo-France</a> stations, open data' },
  // box of the OpenStreetMap runs and lifts (0.5-99.5 % of their vertices, +800 m)
  bbox: { s: 45.65, w: 6.866, n: 45.724, e: 6.961 },
  snowAoi: [6.866, 45.65, 6.961, 45.724],
  // no resort report: no open resort snow-report feed here
  runs: {
    KEEP: { e: 7, w: 6.873 }, // cross-border area: this side only
    // neighbouring ski areas whose OSM outline lies inside the box
    OTHER_AREAS: /rosi[eè]re/i,
    EXCLUDE_NAMES: /(?!)/, // keep unnamed OSM runs: shown as links
    SECTOR_OF: {},
    RESORTS: [
      { id: 'la-thuile', name: 'La Thuile – Chaz Dura', ref: [6.95, 45.71], village: [6.9486, 45.7163] },
    ],
    OFFICIAL: null, // no Lumiplan map: OpenStreetMap alone
    MELT_POINT: [6.914, 45.687],
  },
  runsApp: {
    unit: 'sector', center: [6.914, 45.687], zoom: 12.5,
    official: { open: 'https://www.lathuile.it/it/piste-impianti', url: 'https://www.lathuile.it/', host: 'lathuile.it', of: { fr: 'de La Thuile', en: 'La Thuile' } },
    short: {'la-thuile':'La Thuile'},
    kicker: { fr: 'La Thuile en chiffres', en: 'La Thuile in numbers' },
    lead: { fr: 'Longueur, dénivelé, pente, soleil, neige : chaque piste de La Thuile, calculée à partir du relief TINITALY de l’INGV (10 m) et de la carte OpenStreetMap. Touchez une piste sur la carte pour ouvrir sa fiche.',
      en: 'Length, drop, slope, sun, snow: every run of La Thuile, computed from INGV’s TINITALY terrain (10 m) and the OpenStreetMap map. Tap a run on the map to open its card.' },
    unitsNote: { fr: 'La Thuile – Chaz Dura', en: 'La Thuile – Chaz Dura' },
    weather: { fr: 'Neige & météo à La Thuile', en: 'Snow & weather at La Thuile' },
    calib: { fr: 'calée sur Les Sybelles (même méthode)', en: 'calibrated on Les Sybelles (same method)' },
  },
};

const st = (src, id, name, elev, lat, lon, kind, at, of, short) => ({ src, id, name, short: short || name, elev, lat, lon, kind, at, of });
// nivo: Météo-France La Rosière (1867 m, same ski area, 5 km; manual observations in the ski season); auto: meteoswiss
// Col du Grand St-Bernard (2472 m, 24 km): the Aosta Valley has no open station feed.
const NIVO = { src: 'mf', id: '73176400', name: 'La Rosière', short: 'La Rosière', elev: 1867, lat: 45.629833, lon: 6.848333, kind: 'nivo',
  at: { fr: 'à La Rosière', en: 'at La Rosière' }, of: { fr: 'de La Rosière', en: 'of La Rosière' } };
const AUTO = st('meteoswiss', 'GSB', 'Col du Grand St-Bernard', 2472, 45.8691, 7.1707, 'auto', { fr: 'à Col du Grand St-Bernard', en: 'at Col du Grand St-Bernard' }, { fr: 'de Col du Grand St-Bernard', en: 'of Col du Grand St-Bernard' });

export const RESORTS = {
  'la-thuile': {
    id: 'la-thuile', name: 'La Thuile', app: 'La Thuile Météo',
    at: { fr: 'à La Thuile', en: 'at La Thuile' }, of: { fr: 'de La Thuile', en: 'of La Thuile' },
    region: { fr: 'Vallée d’Aoste, Italie', en: 'Aosta Valley, Italy' },
    nivo: NIVO, auto: AUTO, stations: [AUTO, NIVO],
    lat: 45.7163, lon: 6.9486, elev: 1441,
    base: { z: 1441, name: 'La Thuile' },
    top: { z: 2760, at: [45.6637, 6.8970], name: 'Mont Valaisan' },
    low: { z: 1441, name: 'La Thuile' },
    levels: [
      { z: 1441, fr: 'La Thuile', en: 'La Thuile' },
      { z: 1644, fr: 'Maison Blanche', en: 'Maison Blanche' },
      { z: 2368, fr: 'Fort', en: 'Fort' },
      { z: 2760, fr: 'Mont Valaisan', en: 'Mont Valaisan' },
    ],
    map: { center: [6.914, 45.687], zoom: 12.4 },
    resortPage: { fr: 'https://www.lathuile.it/', en: 'https://www.lathuile.it/' },
    // EAWS avalanche bulletin (Valle d’Aosta / AINEVA), micro-region IT-23-AO-15 "Val di La Thuile" at the village
    ava: { fr: 'zone Val di La Thuile', en: 'Val di La Thuile zone', region: 'IT-23-AO-15', provider: 'eaws', service: 'Valle d’Aosta / AINEVA', url: 'https://bollettini.aineva.it/' },
    avaMassif: null,
    dataDir: '',
  },
};

export const COMMON = {
  nivo: NIVO, auto: AUTO,
  stations: [AUTO],
  // snow-depth stations for the snowpack calibration
  snowStations: [
    { src: 'mf', id: '73176400', name: 'La Rosière', elev: 1867, lat: 45.629833, lon: 6.848333, manual: true, slope: 11, aspect: 223 },
    { src: 'mf', id: '73054401', name: 'Les Arcs', elev: 2040, lat: 45.573333, lon: 6.826667, manual: true, slope: 15, aspect: 284 },
    // the only one at the height of the runs
    { src: 'mf', id: '73176401', name: 'La Rosière 2 200 m (auto)', elev: 2200, lat: 45.642333, lon: 6.856167 },
  ],
  bounds: [[6.746, 45.57], [7.081, 45.804]],
  places: [
    { name: 'La Thuile', lat: 45.7163, lon: 6.9486, z: 1441, kind: 'village' },
    { name: 'Maison Blanche', lat: 45.7086, lon: 6.9431, z: 1644, kind: 'hamlet' },
    { name: 'Fort', lat: 45.6571, lon: 6.8759, z: 2368, kind: 'hamlet' },
    { name: 'Mont Valaisan', lat: 45.6637, lon: 6.897, z: 2760, kind: 'peak' },
  ],
};

export const MF = null;
export const cams = () => [];
