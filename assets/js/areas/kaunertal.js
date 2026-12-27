// Kaunertaler Gletscher (Tyrol, Austria): written by .work/at/austria20.mjs (2026-12-15) from a hand-written spec
// (rough box, sectors, villages, operator, neighbours) and open lookups: box and lift tops from OpenStreetMap, village
// positions from OSM place nodes, elevations BEV ALS DTM, GeoSphere Austria stations (recent temperature and snow depth
// checked), EAWS micro-region of the avalanche bulletin at the village.
export const DOMAIN = { id: 'kaunertal', name: 'Kaunertaler Gletscher', country: 'AT', region: { fr: 'Tyrol, Autriche', en: 'Tyrol, Austria' },
  at: { fr: 'au Kaunertaler Gletscher', en: 'at Kaunertaler Gletscher' }, of: { fr: 'du Kaunertaler Gletscher', en: 'of Kaunertaler Gletscher' }, mapLabel: 'Relief du Kaunertaler Gletscher',
  credits: { fr: 'Stations <a href="https://data.hub.geosphere.at/" target="_blank" rel="noopener">GeoSphere Austria</a>, données ouvertes · <a href="https://data.tirol.gv.at/" target="_blank" rel="noopener">Datenquelle: Land Tirol - data.tirol.gv.at</a> (CC BY 4.0)',
    en: '<a href="https://data.hub.geosphere.at/" target="_blank" rel="noopener">GeoSphere Austria</a> stations, open data · <a href="https://data.tirol.gv.at/" target="_blank" rel="noopener">Datenquelle: Land Tirol - data.tirol.gv.at</a> (CC BY 4.0)' },
  // box of the OpenStreetMap runs and lifts (0.5-99.5 % of their vertices, +800 m)
  bbox: { s: 46.841, w: 10.683, n: 46.895, e: 10.73 },
  snowAoi: [10.683, 46.841, 10.73, 46.895],
  // no resort report: Austria has no open resort snow-report feed
  runs: {
    KEEP: {},
    // neighbouring ski areas whose OSM outline lies inside the box
    OTHER_AREAS: /fendels|pitztal|langtauf|maseben|nauders|serfaus/i,
    EXCLUDE_NAMES: /(?!)/, // keep unnamed OSM runs: shown as links
    SECTOR_OF: {},
    RESORTS: [
      { id: 'kaunertal', name: 'Kaunertaler Gletscher', ref: [10.71, 46.865], village: [10.719, 46.887] },
    ],
    OFFICIAL: null, // no Lumiplan map in Austria: OpenStreetMap alone
    MELT_POINT: [10.707, 46.868],
  },
  runsApp: {
    unit: 'sector', center: [10.707, 46.868], zoom: 13,
    official: { open: 'https://www.kaunertaler-gletscher.at/kaunertaler-gletscher/nowbox.html', url: 'https://www.kaunertaler-gletscher.at/', host: 'kaunertaler-gletscher.at', of: { fr: 'du Kaunertaler Gletscher', en: 'Kaunertaler Gletscher' } },
    short: {kaunertal:'Kaunertal'},
    kicker: { fr: 'Kaunertaler Gletscher en chiffres', en: 'Kaunertaler Gletscher in numbers' },
    lead: { fr: 'Longueur, dénivelé, pente, soleil, neige : chaque piste du Kaunertaler Gletscher, calculée à partir du relief laser ALS du BEV et de la carte OpenStreetMap. Touchez une piste sur la carte pour ouvrir sa fiche.',
      en: 'Length, drop, slope, sun, snow: every run of Kaunertaler Gletscher, computed from the BEV’s ALS laser terrain and the OpenStreetMap map. Tap a run on the map to open its card.' },
    unitsNote: { fr: 'Kaunertaler Gletscher', en: 'Kaunertaler Gletscher' },
    weather: { fr: 'Neige & météo au Kaunertaler Gletscher', en: 'Snow & weather at Kaunertaler Gletscher' },
    calib: { fr: 'calée sur Les Sybelles (même méthode)', en: 'calibrated on Les Sybelles (same method)' },
  },
};

const st = (src, id, name, elev, lat, lon, kind, at, of, short) => ({ src, id, name, short: short || name, elev, lat, lon, kind, at, of });
// nivo: GeoSphere Pitztaler Gletscher (2864 m, 14.7 km from the box centre); auto: GeoSphere Obergurgl (1941 m, 23.3 km from the village)
const NIVO = st('geosphere', '184', 'Pitztaler Gletscher', 2864, 46.9271, 10.8791, 'nivo', { fr: 'à Pitztaler Gletscher', en: 'at Pitztaler Gletscher' }, { fr: 'de Pitztaler Gletscher', en: 'of Pitztaler Gletscher' });
const AUTO = st('geosphere', '66', 'Obergurgl', 1941, 46.8669, 11.0244, 'auto', { fr: 'à Obergurgl', en: 'at Obergurgl' }, { fr: 'd’Obergurgl', en: 'of Obergurgl' });

export const RESORTS = {
  'kaunertal': {
    id: 'kaunertal', name: 'Kaunertaler Gletscher', app: 'Kaunertaler Gletscher Météo',
    at: { fr: 'au Kaunertaler Gletscher', en: 'at Kaunertaler Gletscher' }, of: { fr: 'du Kaunertaler Gletscher', en: 'of Kaunertaler Gletscher' },
    region: { fr: 'Tyrol, Autriche', en: 'Tyrol, Austria' },
    nivo: NIVO, auto: AUTO, stations: [NIVO, AUTO],
    lat: 46.887, lon: 10.719, elev: 2188,
    base: { z: 2188, name: 'Ochsenalm' },
    top: { z: 3107, at: [46.8488, 10.7022], name: 'Falginjoch' },
    low: { z: 2188, name: 'Ochsenalm' },
    levels: [
      { z: 2188, fr: 'Ochsenalm', en: 'Ochsenalm' },
      { z: 2750, fr: 'Weißsee', en: 'Weißsee' },
      { z: 3107, fr: 'Falginjoch', en: 'Falginjoch' },
    ],
    map: { center: [10.707, 46.868], zoom: 12.9 },
    resortPage: { fr: 'https://www.kaunertaler-gletscher.at/', en: 'https://www.kaunertaler-gletscher.at/' },
    // EAWS avalanche bulletin (Lawinenwarndienst Tirol), micro-region AT-07-19 "Glockturmgruppe" at the village
    ava: { fr: 'région Glockturmgruppe', en: 'Glockturmgruppe region', region: 'AT-07-19', provider: 'eaws', service: 'Lawinenwarndienst Tirol', url: 'https://lawinen.report/' },
    avaMassif: null,
    dataDir: '',
  },
};

export const COMMON = {
  nivo: NIVO, auto: AUTO,
  stations: [NIVO, AUTO],
  // snow-depth stations for the snowpack calibration
  snowStations: [
    { src: 'geosphere', id: '184', name: 'Pitztaler Gletscher', elev: 2864, lat: 46.9271, lon: 10.8791 },
    { src: 'geosphere', id: '121', name: 'Nauders', elev: 1330, lat: 46.8911, lon: 10.4969 },
    { src: 'tirol', id: 'weisssee_lwd', name: 'Weisssee LWD', elev: 2480, lat: 46.87291, lon: 10.7144 },
    { src: 'tirol', id: 'valdafur', name: 'Valdafur', elev: 2500, lat: 46.89163, lon: 10.5659 },
    { src: 'tirol', id: 'gamoarbach', name: 'Gamoarbach', elev: 2581, lat: 46.90194, lon: 10.55477 },
    { src: 'tirol', id: 'rifflsee', name: 'Rifflsee Talstation Grubenkopf', elev: 2227, lat: 46.96259, lon: 10.85202 },
    { src: 'tirol', id: 'nauders_ganderbild', name: 'Nauders Ganderbild', elev: 2150, lat: 46.86322, lon: 10.54434 },
  ],
  bounds: [[10.563, 46.761], [10.85, 46.975]],
  places: [
    { name: 'Ochsenalm', lat: 46.887, lon: 10.719, z: 2188, kind: 'village' },
    { name: 'Falginjoch', lat: 46.8488, lon: 10.7022, z: 3107, kind: 'peak' },
  ],
};

export const MF = null;
export const cams = () => [];
