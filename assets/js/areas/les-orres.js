// Les Orres (Embrunais, Hautes-Alpes): one village, which is also its own domain (/les-orres/, /les-orres/pistes/).
// Two resort levels, Les Orres 1650 (Pramouton, Pré Longis, Pic Vert) and Les Orres 1800 (Bois Méan, Pousterle), above
// the old village (1,450 m) and the Serre-Ponçon lake. Positions and elevations: IGN (geocoder, RGE ALTI, BD TOPO lifts
// "transport_par_cable" with their 3D line); stations: Météo-France hourly data of département 05 (8 Dec 2026).
export const DOMAIN = { id: 'les-orres', name: 'Les Orres', region: { fr: 'Embrunais, Hautes-Alpes', en: 'Embrunais, Hautes-Alpes' },
  at: { fr: 'aux Orres', en: 'at Les Orres' }, of: { fr: 'des Orres', en: 'of Les Orres' }, mapLabel: 'Relief des Orres',
  credits: { fr: 'Webcam <a href="https://www.lesorres.com/webcams" target="_blank" rel="noopener">Les Orres</a> (Skaping)',
    en: 'Webcam <a href="https://www.lesorres.com/webcams" target="_blank" rel="noopener">Les Orres</a> (Skaping)' },
  // ---- the box of the domain (lon/lat): map, IGN vectors, OpenStreetMap runs, Sentinel-2 snow ----
  // Lifts span 44.467-44.499 N, 6.552-6.586 E (IGN BD TOPO). The east edge (6.60) leaves out the Crévoux ski area
  // (lifts from 6.603 E, 44.519-44.546 N).
  bbox: { s: 44.455, w: 6.52, n: 44.515, e: 6.60 },
  snowAoi: [6.520, 44.455, 6.600, 44.515],
  // No resort report: no Lumiplan bulletin answers for Les Orres (slugs les-orres, lesorres, LesOrres, orres,
  // les-orres-1650, lesorres1650, les_orres … all "Bulletin indisponible", 8 Dec 2026); lesorres.com publishes its snow
  // figures from its own back office (logineige), not Lumiplan.
  // ---- runs pipeline (scripts/pistes/) ----
  runs: {
    // No other ski area inside the box; the regex is a safeguard (Crévoux is just east of it).
    KEEP: {},
    OTHER_AREAS: /cr[ée]voux|r[ée]allon|risoul|vars/i,
    EXCLUDE_NAMES: /^$/,
    // Sectors: a run belongs to the sector whose reference point is nearest to the run's bottom half. `village` = the
    // bottom station used for "top to village" routes (IGN BD TOPO lift ends).
    RESORTS: [
      // Les Orres 1650: bottom of the Pic Vert and Pré Longis chairlifts (1,666 m)
      { id: 'les-orres-1650', name: 'Les Orres 1650', ref: [6.566, 44.492], village: [6.5582, 44.4930] },
      // Les Orres 1800 (Bois Méan): bottom of the Pousterle and Fontaines chairlifts (1,881 m)
      { id: 'les-orres-1800', name: 'Les Orres 1800', ref: [6.572, 44.478], village: [6.5617, 44.4823] },
    ],
    OFFICIAL: null, // no Lumiplan interactive map for Les Orres (names Les-Orres, les-orres, LesOrres, lesorres: not found, 8 Dec 2026): OpenStreetMap alone
    MELT_POINT: [6.566, 44.485],
  },
  // ---- runs app (assets/pistes/): opening view, official map, texts. `unit`: 'sector' or 'resort' (villages) ----
  runsApp: {
    unit: 'sector', center: [6.567, 44.485], zoom: 13.2,
    official: { open: 'https://www.lesorres.com/infos-pratiques/infos-neige-et-ouverture-des-pistes', url: 'https://www.lesorres.com/infos-pratiques/plans-des-pistes-et-de-la-station', host: 'lesorres.com', of: { fr: 'des Orres', en: 'Les Orres' } },
    kicker: { fr: 'Les Orres en chiffres', en: 'Les Orres in numbers' },
    lead: { fr: 'Longueur, dénivelé, pente, soleil, neige : chaque piste des Orres, de Pramouton au Génépi, calculée à partir du relief LiDAR de l’IGN et de la carte OpenStreetMap. Touchez une piste sur la carte pour ouvrir sa fiche.',
      en: 'Length, drop, slope, sun, snow: every run of Les Orres, from Pramouton to the Génépi, computed from the IGN LiDAR terrain and the OpenStreetMap map. Tap a run on the map to open its card.' },
    unitsNote: { fr: 'Les Orres 1650 et 1800', en: 'Les Orres 1650 and 1800' },
    weather: { fr: 'Neige & météo aux Orres', en: 'Snow & weather at Les Orres' },
    calib: { fr: 'calée sur Les Sybelles (même méthode)', en: 'calibrated on Les Sybelles (same method)' },
  },
};

// Météo-France stations (département 05). nivo: Les Orres's manual snow observations (06 UTC) in the ski season, at
// 1,895 m by Bois Méan (last report of 2025-26: 9 Apr 2026; none yet this season on 8 Dec 2026).
// auto: Parpaillon (Nivose, 2,545 m), hourly temperature and snow depth all year, 6 km east of the front de neige.
// The automatic station "Les Orres" (05098001, 1,457 m, by the old village) is nearer but measures no snow depth.
const NIVO = { id: '05098402', name: 'Les Orres', short: 'Les Orres', elev: 1895, lat: 44.481667, lon: 6.562833, kind: 'nivo',
  at: { fr: 'aux Orres', en: 'at Les Orres' }, of: { fr: 'des Orres', en: 'of Les Orres' } };
const AUTO = { id: '05044400', name: 'Parpaillon', short: 'Parpaillon', elev: 2545, lat: 44.495333, lon: 6.636333, km: 6, kind: 'auto',
  at: { fr: 'au Parpaillon', en: 'at Parpaillon' }, of: { fr: 'du Parpaillon', en: 'of Parpaillon' } };

export const RESORTS = {
  'les-orres': {
    id: 'les-orres', name: 'Les Orres', app: 'Les Orres Météo',
    at: { fr: 'aux Orres', en: 'at Les Orres' }, of: { fr: 'des Orres', en: 'of Les Orres' },
    region: { fr: 'Embrunais, Hautes-Alpes', en: 'Embrunais, Hautes-Alpes' },
    // Front de neige of Les Orres 1650: bottom of the Pic Vert and Pré Longis chairlifts (IGN BD TOPO, 1,666 m)
    lat: 44.4930, lon: 6.5582, elev: 1666,
    base: { z: 1666, name: 'Les Orres 1650' },
    // Highest lift-served point: top of the Génépi T-bar (IGN BD TOPO lift end, 2,709 m; the resort says 2,720 m);
    // Crêtes chairlift tops at 2,664 m
    top: { z: 2709, at: [44.4673, 6.5791], name: 'Le Génépi', short: 'Génépi' },
    // lowest lift: bottom of the Pramouton T-bar (1,560 m)
    low: { z: 1560, name: 'Pramouton' },
    levels: [
      { z: 1560, fr: 'Pramouton', en: 'Pramouton' },
      { z: 1666, fr: 'Les Orres 1650', en: 'Les Orres 1650' },
      { z: 1881, fr: 'Les Orres 1800', en: 'Les Orres 1800' },
      { z: 2249, fr: 'Pic Vert', en: 'Pic Vert' },
      { z: 2533, fr: 'Pousterle', en: 'Pousterle' },
      { z: 2709, fr: 'Le Génépi', en: 'Le Génépi' },
    ],
    // the whole lift-served area, Pramouton (north) to the Génépi (south-east)
    map: { center: [6.567, 44.485], zoom: 13.2 },
    resortPage: { fr: 'https://www.lesorres.com/', en: 'https://www.lesorres.com/' },
    camsPage: 'https://www.lesorres.com/webcams',
    // Météo-France avalanche bulletin (BERA): Les Orres is in massif Embrunais-Parpaillon (OPP20,
    // meteofrance.com/meteo-montagne/les-orres/050981; the massif page slug is spelt "embrunnais-parpaillon")
    ava: { fr: 'massif de l’Embrunais-Parpaillon', en: 'Embrunais-Parpaillon massif', pick: 'Embrunnais Parpaillon', url: 'https://meteofrance.com/meteo-montagne/embrunnais-parpaillon' },
    avaMassif: 'Embrunnais Parpaillon',
    dataDir: '',
  },
};

export const COMMON = {
  nivo: NIVO, auto: AUTO,
  stations: [NIVO, AUTO],
  // Météo-France stations measuring snow depth in and around the Embrunais, used to calibrate the snow-on-the-ground
  // model; slope (°) and aspect (direction faced, ° from N) from IGN RGE ALTI over ±50 m
  snowStations: [
    { id: '05098402', name: 'Les Orres', elev: 1895, lat: 44.481667, lon: 6.562833, manual: true, slope: 12, aspect: 295 },
    { id: '05044400', name: 'Parpaillon (Nivose)', elev: 2545, lat: 44.495333, lon: 6.636333, slope: 8, aspect: 26 },
    { id: '05119402', name: 'Risoul', elev: 2050, lat: 44.616667, lon: 6.644167, manual: true, slope: 19, aspect: 49 },
    { id: '05114402', name: 'Réallon', elev: 1716, lat: 44.579333, lon: 6.352333, manual: true, slope: 12, aspect: 48 },
    { id: '04019404', name: 'Pra Loup', elev: 2100, lat: 44.36, lon: 6.584667, manual: true, slope: 20, aspect: 291 },
    { id: '05026400', name: 'Ceillac', elev: 1665, lat: 44.671167, lon: 6.776167, manual: true, slope: 13, aspect: 200 },
    { id: '05046001', name: 'Embrun', elev: 873, lat: 44.571167, lon: 6.508667, slope: 11, aspect: 98 },
  ],
  bounds: [[6.42, 44.40], [6.72, 44.60]],
  // map labels (IGN geocoder positions, RGE ALTI elevations)
  places: [
    { name: 'Les Orres 1650', lat: 44.4889, lon: 6.5528, z: 1636, kind: 'village' },
    { name: 'Bois Méan', lat: 44.4859, lon: 6.5506, z: 1662, kind: 'hamlet' },
    { name: 'Pramouton', lat: 44.4982, lon: 6.5558, z: 1557, kind: 'hamlet' },
    { name: 'Les Orres', lat: 44.5147, lon: 6.5486, z: 1471, kind: 'hamlet' },
    { name: 'Le Mélézet', lat: 44.5020, lon: 6.5540, z: 1479, kind: 'hamlet' },
    { name: 'Pic de Boussolenc', lat: 44.4866, lon: 6.5888, z: 2822, kind: 'peak' },
    { name: 'La Portette', lat: 44.4811, lon: 6.5828, z: 2502, kind: 'peak' },
  ],
};

// Tabular API resources of Météo-France hourly data for département 05 (data.gouv.fr)
export const MF = {
  latest: '053768ac-e0ce-4305-8d4a-c6d043ed5525', // HOR_departement_05_periode_2025-2026
  previous: '75e05a20-891b-457d-9f9d-958642494517', // HOR_departement_05_periode_2020-2024
};

// Webcams. Skaping panorama: a still every `step` minutes (Paris time, at minute `offset`) in the public archive (path);
// `page` (Skaping viewer) opens as the live view. Archive answered 200 on 8 Dec 2026 (slots 10, 20, 30, 60 min before
// the last capture). Left out: the two Viewsurf cameras of lesorres.com (Les Orres 1650, Bois Méan), which have no
// fixed public still.
const SK = 'https://www.skaping.com/';
const ORRES_CAMS = [
  { id: 'pousterle', page: `${SK}les-orres/pousterle`, path: 'lesOrres/1', step: 10, offset: 0, fr: 'Pousterle', en: 'Pousterle', subFr: 'Sommet de Pousterle · 2 530 m', subEn: 'Top of Pousterle · 2,530 m' },
];
export const cams = () => ORRES_CAMS;
