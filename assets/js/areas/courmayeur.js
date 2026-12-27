// Courmayeur (Aosta Valley, Italy): written by .work/it/italy20.mjs (2026-12-09) from a hand-written spec
// (rough box, sectors, villages, operator, neighbours) and open lookups: box and lift tops from OpenStreetMap, village
// positions from OSM place nodes, elevations South Tyrol DTM 2.5 m / TINITALY 10 m, regional weather stations (recent
// temperature and snow depth checked), EAWS micro-region of the avalanche bulletin at the village.
export const DOMAIN = { id: 'courmayeur', name: 'Courmayeur', country: 'IT', region: { fr: 'Vallée d’Aoste, Italie', en: 'Aosta Valley, Italy' },
  at: { fr: 'à Courmayeur', en: 'at Courmayeur' }, of: { fr: 'de Courmayeur', en: 'of Courmayeur' }, mapLabel: 'Relief de Courmayeur',
  credits: { fr: 'Stations <a href="https://www.meteosuisse.admin.ch/" target="_blank" rel="noopener">MétéoSuisse</a> et <a href="https://www.slf.ch/" target="_blank" rel="noopener">SLF</a>, données ouvertes',
    en: '<a href="https://www.meteosuisse.admin.ch/" target="_blank" rel="noopener">MeteoSwiss</a> and <a href="https://www.slf.ch/" target="_blank" rel="noopener">SLF</a> stations, open data' },
  // box of the OpenStreetMap runs and lifts (0.5-99.5 % of their vertices, +800 m)
  bbox: { s: 45.76, w: 6.89, n: 45.859, e: 6.981 },
  snowAoi: [6.89, 45.76, 6.981, 45.859],
  // no resort report: no open resort snow-report feed here
  runs: {
    KEEP: {},
    // neighbouring ski areas whose OSM outline lies inside the box
    OTHER_AREAS: /val ferret|skyway|la thuile/i,
    EXCLUDE_NAMES: /(?!)/, // keep unnamed OSM runs: shown as links
    SECTOR_OF: {},
    RESORTS: [
      { id: 'courmayeur', name: 'Courmayeur – Checrouit', ref: [6.95, 45.79], village: [6.9731, 45.7874] },
    ],
    OFFICIAL: null, // no Lumiplan map: OpenStreetMap alone
    MELT_POINT: [6.935, 45.81],
  },
  runsApp: {
    unit: 'sector', center: [6.935, 45.81], zoom: 12.1,
    official: { open: 'https://www.courmayeur-montblanc.com/piste-impianti/situazione-live/', url: 'https://www.courmayeur-montblanc.com/', host: 'courmayeur-montblanc.com', of: { fr: 'de Courmayeur', en: 'Courmayeur' } },
    short: {courmayeur:'Courmayeur'},
    kicker: { fr: 'Courmayeur en chiffres', en: 'Courmayeur in numbers' },
    lead: { fr: 'Longueur, dénivelé, pente, soleil, neige : chaque piste de Courmayeur, calculée à partir du relief TINITALY de l’INGV (10 m) et de la carte OpenStreetMap. Touchez une piste sur la carte pour ouvrir sa fiche.',
      en: 'Length, drop, slope, sun, snow: every run of Courmayeur, computed from INGV’s TINITALY terrain (10 m) and the OpenStreetMap map. Tap a run on the map to open its card.' },
    unitsNote: { fr: 'Courmayeur – Checrouit', en: 'Courmayeur – Checrouit' },
    weather: { fr: 'Neige & météo à Courmayeur', en: 'Snow & weather at Courmayeur' },
    calib: { fr: 'calée sur Les Sybelles (même méthode)', en: 'calibrated on Les Sybelles (same method)' },
  },
};

const st = (src, id, name, elev, lat, lon, kind, at, of, short) => ({ src, id, name, short: short || name, elev, lat, lon, kind, at, of });
// nivo: slf Glacier de l'Evole (2800 m, 20.7 km from the box centre); auto: meteoswiss Col du Grand St-Bernard (2472 m, 17.8 km from the village)
const NIVO = st('slf', 'FOU2', 'Glacier de l\'Evole', 2800, 45.9718, 7.0672, 'nivo', { fr: 'à Glacier de l\'Evole', en: 'at Glacier de l\'Evole' }, { fr: 'de Glacier de l\'Evole', en: 'of Glacier de l\'Evole' });
const AUTO = st('meteoswiss', 'GSB', 'Col du Grand St-Bernard', 2472, 45.8691, 7.1707, 'auto', { fr: 'à Col du Grand St-Bernard', en: 'at Col du Grand St-Bernard' }, { fr: 'de Col du Grand St-Bernard', en: 'of Col du Grand St-Bernard' });

export const RESORTS = {
  'courmayeur': {
    id: 'courmayeur', name: 'Courmayeur', app: 'Courmayeur Météo',
    at: { fr: 'à Courmayeur', en: 'at Courmayeur' }, of: { fr: 'de Courmayeur', en: 'of Courmayeur' },
    region: { fr: 'Vallée d’Aoste, Italie', en: 'Aosta Valley, Italy' },
    nivo: NIVO, auto: AUTO, stations: [NIVO, AUTO],
    lat: 45.7874, lon: 6.9731, elev: 1230,
    base: { z: 1230, name: 'Courmayeur' },
    top: { z: 2749, at: [45.7707, 6.9156], name: 'Arp' },
    low: { z: 1230, name: 'Courmayeur' },
    levels: [
      { z: 1230, fr: 'Courmayeur', en: 'Courmayeur' },
      { z: 1753, fr: 'Chiecco', en: 'Chiecco' },
      { z: 2295, fr: 'La Greye', en: 'La Greye' },
      { z: 2749, fr: 'Arp', en: 'Arp' },
    ],
    map: { center: [6.935, 45.81], zoom: 12 },
    resortPage: { fr: 'https://www.courmayeur-montblanc.com/', en: 'https://www.courmayeur-montblanc.com/' },
    // EAWS avalanche bulletin (Valle d’Aosta / AINEVA), micro-region IT-23-AO-14 "Val Ferret" at the village
    ava: { fr: 'zone Val Ferret', en: 'Val Ferret zone', region: 'IT-23-AO-14', provider: 'eaws', service: 'Valle d’Aosta / AINEVA', url: 'https://bollettini.aineva.it/' },
    avaMassif: null,
    dataDir: '',
  },
};

export const COMMON = {
  nivo: NIVO, auto: AUTO,
  stations: [NIVO, AUTO],
  // snow-depth stations for the snowpack calibration
  snowStations: [
    { src: 'slf', id: 'FOU2', name: 'Glacier de l\'Evole', elev: 2800, lat: 45.9718, lon: 7.0672 },
  ],
  bounds: [[6.77, 45.68], [7.101, 45.939]],
  places: [
    { name: 'Courmayeur', lat: 45.7874, lon: 6.9731, z: 1230, kind: 'village' },
    { name: 'Chiecco', lat: 45.788, lon: 6.9419, z: 1753, kind: 'hamlet' },
    { name: 'La Greye', lat: 45.7817, lon: 6.9219, z: 2295, kind: 'hamlet' },
    { name: 'Arp', lat: 45.7707, lon: 6.9156, z: 2749, kind: 'peak' },
  ],
};

export const MF = null;
export const cams = () => [];
