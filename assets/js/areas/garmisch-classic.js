// Garmisch-Classic (Bavaria, Germany): the first German area (12 Dec 2026). Hand-written from open lookups
// (.work/de/garmisch.mjs): box and lift tops from OpenStreetMap, elevations Mapterhorn terrain tiles, Deutscher Wetterdienst
// stations (baked: the DWD open-data server has no CORS), EAWS micro-region of the Bavarian avalanche bulletin.
// The Zugspitze glacier area (Zugspitzplatt) and the Eckbauer are separate areas: cut with OTHER_AREAS.
export const DOMAIN = { id: 'garmisch-classic', name: 'Garmisch-Classic', country: 'DE', region: { fr: 'Bavière, Allemagne', en: 'Bavaria, Germany' },
  at: { fr: 'à Garmisch-Classic', en: 'at Garmisch-Classic' }, of: { fr: 'de Garmisch-Classic', en: 'of Garmisch-Classic' }, mapLabel: 'Relief de Garmisch-Classic',
  credits: { fr: 'Stations <a href="https://opendata.dwd.de/" target="_blank" rel="noopener">Deutscher Wetterdienst</a>, données ouvertes · <a href="https://data.tirol.gv.at/" target="_blank" rel="noopener">Datenquelle: Land Tirol - data.tirol.gv.at</a> (CC BY 4.0)',
    en: '<a href="https://opendata.dwd.de/" target="_blank" rel="noopener">Deutscher Wetterdienst</a> stations, open data · <a href="https://data.tirol.gv.at/" target="_blank" rel="noopener">Datenquelle: Land Tirol - data.tirol.gv.at</a> (CC BY 4.0)' },
  // OpenStreetMap lifts of the area span 47.436-47.482 N, 11.050-11.095 E; the box adds Garmisch-Partenkirchen
  bbox: { s: 47.428, w: 11.040, n: 47.495, e: 11.105 },
  snowAoi: [11.040, 47.428, 11.105, 47.495],
  // no resort report: no open resort snow-report feed in Germany
  runs: {
    KEEP: {},
    // neighbouring areas whose OSM outline lies inside the box (the Kandahar race outline is part of Garmisch-Classic)
    OTHER_AREAS: /zugspitz|eckbauer|olympiaschanz|graseck|gudiberg/i,
    EXCLUDE_NAMES: /(?!)/, // keep unnamed OSM runs: shown as links
    SECTOR_OF: {},
    RESORTS: [
      { id: 'hausberg', name: 'Hausberg', ref: [11.09, 47.465], village: [11.0947, 47.4818] }, // Hausbergbahn valley station
      { id: 'kreuzeck', name: 'Kreuzeck – Osterfelderkopf', ref: [11.063, 47.448], village: [11.0637, 47.4715] }, // Kreuzeckbahn valley station
    ],
    OFFICIAL: null, // no Lumiplan map in Germany: OpenStreetMap alone
    MELT_POINT: [11.072, 47.458],
  },
  runsApp: {
    unit: 'sector', center: [11.072, 47.460], zoom: 12.8,
    official: { open: 'https://zugspitze.de/en/Service-information/Facilities', url: 'https://zugspitze.de/', host: 'zugspitze.de', of: { fr: 'de Garmisch-Classic', en: 'Garmisch-Classic' } },
    short: { hausberg: 'Hausberg', kreuzeck: 'Kreuzeck' },
    kicker: { fr: 'Garmisch-Classic en chiffres', en: 'Garmisch-Classic in numbers' },
    lead: { fr: 'Longueur, dénivelé, pente, soleil, neige : chaque piste de Garmisch-Classic, du Hausberg à l’Osterfelderkopf, calculée à partir du relief Mapterhorn et de la carte OpenStreetMap. Touchez une piste sur la carte pour ouvrir sa fiche.',
      en: 'Length, drop, slope, sun, snow: every run of Garmisch-Classic, from the Hausberg to the Osterfelderkopf, computed from Mapterhorn terrain and the OpenStreetMap map. Tap a run on the map to open its card.' },
    unitsNote: { fr: 'Hausberg et Kreuzeck – Osterfelderkopf', en: 'Hausberg and Kreuzeck – Osterfelderkopf' },
    weather: { fr: 'Neige & météo à Garmisch-Classic', en: 'Snow & weather at Garmisch-Classic' },
    calib: { fr: 'calée sur Les Sybelles (même méthode)', en: 'calibrated on Les Sybelles (same method)' },
  },
};

const st = (src, id, name, elev, lat, lon, kind, at, of, short) => ({ src, id, name, short: short || name, elev, lat, lon, kind, at, of });
// DWD Garmisch-Partenkirchen (719 m, by the Kreuzeck valley station): hourly temperature, precipitation and morning snow
// depth. No open mid-mountain station (the Bavarian avalanche service's stations are not open data); Zugspitze (2,956 m)
// is 900 m above the top of the area and reports no snow depth this season.
const AUTO = st('dwd', '01550', 'Garmisch-Partenkirchen', 719, 47.483, 11.0621, 'auto', { fr: 'à Garmisch-Partenkirchen', en: 'at Garmisch-Partenkirchen' }, { fr: 'de Garmisch-Partenkirchen', en: 'of Garmisch-Partenkirchen' }, 'Garmisch');
const NIVO = { ...AUTO, kind: 'nivo' };

export const RESORTS = {
  'garmisch-classic': {
    id: 'garmisch-classic', name: 'Garmisch-Classic', app: 'Garmisch-Classic Météo',
    at: { fr: 'à Garmisch-Classic', en: 'at Garmisch-Classic' }, of: { fr: 'de Garmisch-Classic', en: 'of Garmisch-Classic' },
    region: { fr: 'Bavière, Allemagne', en: 'Bavaria, Germany' },
    nivo: NIVO, auto: AUTO, stations: [AUTO],
    lat: 47.4924, lon: 11.0963, elev: 704,
    base: { z: 704, name: 'Garmisch-Partenkirchen' },
    top: { z: 2016, at: [47.4385, 11.0498], name: 'Osterfelderkopf' },
    low: { z: 704, name: 'Garmisch-Partenkirchen' },
    levels: [
      { z: 704, fr: 'Garmisch-Partenkirchen', en: 'Garmisch-Partenkirchen' },
      { z: 1329, fr: 'Hausberg', en: 'Hausberg' },
      { z: 1628, fr: 'Kreuzeck', en: 'Kreuzeck' },
      { z: 2016, fr: 'Osterfelderkopf', en: 'Osterfelderkopf' },
    ],
    map: { center: [11.072, 47.460], zoom: 12.7 },
    resortPage: { fr: 'https://zugspitze.de/', en: 'https://zugspitze.de/en' },
    // EAWS avalanche bulletin (Lawinenwarndienst Bayern), micro-region DE-BY-30 "Werdenfelser Alpen"
    ava: { fr: 'région Werdenfelser Alpen', en: 'Werdenfelser Alpen region', region: 'DE-BY-30', provider: 'eaws', service: 'Lawinenwarndienst Bayern', url: 'https://www.lawinenwarndienst.bayern.de/' },
    avaMassif: null,
    dataDir: '',
  },
};

export const COMMON = {
  nivo: NIVO, auto: AUTO,
  stations: [AUTO],
  // snow-depth stations for the snowpack calibration
  snowStations: [
    { src: 'dwd', id: '01550', name: 'Garmisch-Partenkirchen', elev: 719, lat: 47.483, lon: 11.0621 },
    { src: 'tirol', id: 'puitegg', name: 'Puitegg', elev: 1539, lat: 47.39484, lon: 11.15282 },
  ],
  bounds: [[10.92, 47.35], [11.22, 47.57]],
  places: [
    { name: 'Garmisch-Partenkirchen', lat: 47.4924, lon: 11.0963, z: 704, kind: 'village' },
    { name: 'Hausberg', lat: 47.4641, lon: 11.0950, z: 1329, kind: 'hamlet' },
    { name: 'Kreuzeck', lat: 47.4523, lon: 11.0671, z: 1628, kind: 'hamlet' },
    { name: 'Osterfelderkopf', lat: 47.4385, lon: 11.0498, z: 2021, kind: 'peak' },
    { name: 'Alpspitze', lat: 47.4295, lon: 11.0478, z: 2531, kind: 'peak' },
  ],
};

export const MF = null;
export const cams = () => [];
