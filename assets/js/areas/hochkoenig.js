// Hochkönig (Salzburg, Austria): written by .work/at/austria20.mjs (2026-12-09) from a hand-written spec
// (rough box, sectors, villages, operator, neighbours) and open lookups: box and lift tops from OpenStreetMap, village
// positions from OSM place nodes, elevations BEV ALS DTM, GeoSphere Austria stations (recent temperature and snow depth
// checked), EAWS micro-region of the avalanche bulletin at the village.
export const DOMAIN = { id: 'hochkoenig', name: 'Hochkönig', country: 'AT', region: { fr: 'Salzbourg, Autriche', en: 'Salzburg, Austria' },
  at: { fr: 'à Hochkönig', en: 'at Hochkönig' }, of: { fr: 'de Hochkönig', en: 'of Hochkönig' }, mapLabel: 'Relief de Hochkönig',
  credits: { fr: 'Stations <a href="https://data.hub.geosphere.at/" target="_blank" rel="noopener">GeoSphere Austria</a>, données ouvertes',
    en: '<a href="https://data.hub.geosphere.at/" target="_blank" rel="noopener">GeoSphere Austria</a> stations, open data' },
  // box of the OpenStreetMap runs and lifts (0.5-99.5 % of their vertices, +800 m), widened to every built run (+0.005°)
  bbox: { s: 47.35, w: 12.88, n: 47.423, e: 13.22 },
  snowAoi: [12.88, 47.35, 13.22, 47.423],
  // no resort report: Austria has no open resort snow-report feed
  runs: {
    KEEP: {},
    // neighbouring ski areas whose OSM outline lies inside the box
    OTHER_AREAS: /saalfelden|biberg/i,
    EXCLUDE_NAMES: /(?!)/, // keep unnamed OSM runs: shown as links
    SECTOR_OF: {},
    RESORTS: [
      { id: 'maria-alm', name: 'Maria Alm – Hintermoos', ref: [12.95, 47.4], village: [12.9027, 47.4053] },
      { id: 'dienten', name: 'Dienten', ref: [13, 47.38], village: [13.0023, 47.3819] },
      { id: 'muehlbach', name: 'Mühlbach', ref: [13.1, 47.38], village: [13.1249, 47.3762] },
    ],
    OFFICIAL: null, // no Lumiplan map in Austria: OpenStreetMap alone
    MELT_POINT: [13.01, 47.387],
  },
  runsApp: {
    unit: 'sector', center: [13.01, 47.387], zoom: 11.2,
    official: { open: 'https://www.hochkoenig.at/en/winter/ski-area/cable-cars-live.html', url: 'https://www.hochkoenig.at/', host: 'hochkoenig.at', of: { fr: 'de Hochkönig', en: 'Hochkönig' } },
    short: {'maria-alm':'Maria Alm',dienten:'Dienten',muehlbach:'Mühlbach'},
    kicker: { fr: 'Hochkönig en chiffres', en: 'Hochkönig in numbers' },
    lead: { fr: 'Longueur, dénivelé, pente, soleil, neige : chaque piste de Hochkönig, calculée à partir du relief laser ALS du BEV et de la carte OpenStreetMap. Touchez une piste sur la carte pour ouvrir sa fiche.',
      en: 'Length, drop, slope, sun, snow: every run of Hochkönig, computed from the BEV’s ALS laser terrain and the OpenStreetMap map. Tap a run on the map to open its card.' },
    unitsNote: { fr: 'Maria Alm – Hintermoos, Dienten et Mühlbach', en: 'Maria Alm – Hintermoos, Dienten and Mühlbach' },
    weather: { fr: 'Neige & météo à Hochkönig', en: 'Snow & weather at Hochkönig' },
    calib: { fr: 'calée sur Les Sybelles (même méthode)', en: 'calibrated on Les Sybelles (same method)' },
  },
};

const st = (src, id, name, elev, lat, lon, kind, at, of, short) => ({ src, id, name, short: short || name, elev, lat, lon, kind, at, of });
// nivo: GeoSphere Bischofshofen (550 m, 16 km from the box centre); auto: GeoSphere Zell am See (754 m, 15.5 km from the village)
const NIVO = st('geosphere', '14', 'Bischofshofen', 550, 47.4067, 13.2211, 'nivo', { fr: 'à Bischofshofen', en: 'at Bischofshofen' }, { fr: 'de Bischofshofen', en: 'of Bischofshofen' });
const AUTO = st('geosphere', '113', 'Zell am See', 754, 47.29, 12.7864, 'auto', { fr: 'à Zell am See', en: 'at Zell am See' }, { fr: 'de Zell am See', en: 'of Zell am See' });

export const RESORTS = {
  'hochkoenig': {
    id: 'hochkoenig', name: 'Hochkönig', app: 'Hochkönig Météo',
    at: { fr: 'à Hochkönig', en: 'at Hochkönig' }, of: { fr: 'de Hochkönig', en: 'of Hochkönig' },
    region: { fr: 'Salzbourg, Autriche', en: 'Salzburg, Austria' },
    nivo: NIVO, auto: AUTO, stations: [NIVO, AUTO],
    lat: 47.4053, lon: 12.9027, elev: 798,
    base: { z: 798, name: 'Maria Alm' },
    top: { z: 1891, at: [47.3572, 12.9199], name: 'Abergalm' },
    low: { z: 798, name: 'Maria Alm' },
    levels: [
      { z: 798, fr: 'Maria Alm', en: 'Maria Alm' },
      { z: 1300, fr: 'Schönanger', en: 'Schönanger' },
      { z: 1593, fr: 'Karbachalm', en: 'Karbachalm' },
      { z: 1891, fr: 'Abergalm', en: 'Abergalm' },
    ],
    map: { center: [13.01, 47.387], zoom: 11.1 },
    resortPage: { fr: 'https://www.hochkoenig.at/', en: 'https://www.hochkoenig.at/' },
    // EAWS avalanche bulletin (Lawinenwarndienst Salzburg), micro-region AT-05-13 "Dientner Grasberge" at the village
    ava: { fr: 'région Dientner Grasberge', en: 'Dientner Grasberge region', region: 'AT-05-13', provider: 'eaws', service: 'Lawinenwarndienst Salzburg', url: 'https://lawine.salzburg.at/' },
    avaMassif: null,
    dataDir: '',
  },
};

export const COMMON = {
  nivo: NIVO, auto: AUTO,
  stations: [NIVO, AUTO],
  // snow-depth stations for the snowpack calibration
  snowStations: [
    { src: 'geosphere', id: '14', name: 'Bischofshofen', elev: 550, lat: 47.4067, lon: 13.2211 },
    { src: 'geosphere', id: '12504', name: 'Bischofshofen', elev: 550, lat: 47.4067, lon: 13.2211 },
  ],
  bounds: [[12.76, 47.27], [13.34, 47.503]],
  places: [
    { name: 'Maria Alm', lat: 47.4053, lon: 12.9027, z: 798, kind: 'village' },
    { name: 'Dienten am Hochkönig', lat: 47.3819, lon: 13.0023, z: 1051, kind: 'village' },
    { name: 'Mühlbach am Hochkönig', lat: 47.3762, lon: 13.1249, z: 875, kind: 'village' },
    { name: 'Schönanger', lat: 47.3719, lon: 12.9124, z: 1300, kind: 'hamlet' },
    { name: 'Karbachalm', lat: 47.3758, lon: 13.0862, z: 1593, kind: 'hamlet' },
    { name: 'Abergalm', lat: 47.3572, lon: 12.9199, z: 1891, kind: 'peak' },
  ],
};

export const MF = null;
export const cams = () => [];
