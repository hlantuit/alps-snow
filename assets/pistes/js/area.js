// What differs between the domains in the runs app: the map's extent and opening view, the official run map it is
// checked against, short names of the resorts / sectors, and a few sentences. Texts are { fr, en } like the weather
// config (DE / IT / NL fields join in phase 4). `unit`: 'sector' (La Clusaz's sectors) or 'resort' (Les Sybelles'
// villages, "stations" in French).
import { DOMAIN } from '../../js/site.js';

const AREAS = {
  'la-clusaz': {
    unit: 'sector',
    bounds: [6.35, 45.84, 6.54, 45.99], center: [6.435, 45.89], zoom: 12.4,
    official: { url: 'https://www.laclusaz.com/ski/plan-des-pistes', host: 'laclusaz.com', of: { fr: 'de La Clusaz', en: 'La Clusaz' } },
    short: { aiguille: "L'Aiguille", 'croix-fry': 'Croix-Fry', merdassier: 'Merdassier' },
    kicker: { fr: 'La Clusaz en chiffres', en: 'La Clusaz in numbers' },
    lead: { fr: 'Longueur, dénivelé, pente, soleil, neige : chaque piste de La Clusaz et de Manigod, calculée à partir du relief LiDAR de l’IGN et de la carte OpenStreetMap. Touchez une piste sur la carte pour ouvrir sa fiche.',
      en: 'Length, drop, slope, sun, snow: every run of La Clusaz and Manigod, computed from the IGN LiDAR terrain and the OpenStreetMap map. Tap a run on the map to open its card.' },
    unitsNote: { fr: 'La Clusaz et Manigod', en: 'La Clusaz and Manigod' },
    weather: { fr: 'Neige & météo à La Clusaz', en: 'Snow & weather at La Clusaz' },
    // the steepness score was calibrated on Les Sybelles and applied here unchanged
    calib: { fr: 'calée sur Les Sybelles (même méthode)', en: 'calibrated on Les Sybelles (same method)' },
  },
  'les-sybelles': {
    unit: 'resort',
    bounds: [6.12, 45.15, 6.36, 45.33], center: [6.262, 45.245], zoom: 12.2,
    official: { url: 'https://www.sybelles.ski/skier-aux-sybelles/plan-des-pistes/', host: 'sybelles.ski', of: { fr: 'des Sybelles', en: 'Sybelles' } },
    short: { corbier: 'Le Corbier', toussuire: 'La Toussuire', bottieres: 'Les Bottières', 'saint-jean': "St-Jean-d'Arves", 'saint-sorlin': "St-Sorlin-d'Arves", 'saint-colomban': 'St-Colomban' },
    kicker: { fr: 'Les Sybelles en chiffres', en: 'Les Sybelles in numbers' },
    lead: { fr: 'Longueur, dénivelé, pente, soleil, neige : chaque piste des six stations, calculée à partir du relief LiDAR de l’IGN et de la carte OpenStreetMap. Touchez une piste sur la carte pour ouvrir sa fiche.',
      en: 'Length, drop, slope, sun, snow: every run of the six resorts, computed from the IGN LiDAR terrain and the OpenStreetMap map. Tap a run on the map to open its card.' },
    unitsNote: { fr: 'reliées skis aux pieds', en: 'linked on skis' },
    weather: { fr: 'Neige & météo aux Sybelles', en: 'Snow & weather at Les Sybelles' },
    calib: { fr: 'calée sur le domaine', en: 'calibrated on the area' },
  },
};
export const A = AREAS[DOMAIN] || AREAS['la-clusaz'];
export const RES = A.unit === 'resort';
