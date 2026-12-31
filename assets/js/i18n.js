// Strings in French (default) and English. Keys are used through t('key') and data-i18n attributes.
// {site} {at} {base} {top} {topName} are replaced with the selected resort's values (config.js SITE).
import { SITE, COUNTRY } from './config.js';
import { srcName } from './obs.js';
import { PAGE_LANG, goLang } from './site.js';
const STR = {
  fr: {
    'brand.sub': 'Observatoire neige & météo · {region}',
    'nav.now': 'Maintenant', 'nav.48h': '48 h', 'nav.15d': '15 jours', 'nav.models': 'Modèles', 'nav.season': 'Saison', 'nav.cams': 'Webcams', 'nav.archive': 'Archives', 'nav.pistes': 'Pistes',
    'now.title': '{site} : météo et neige, maintenant',
    'now.observed': 'Observé', 'now.forecast': 'Prévu',
    'now.temp': 'Température', 'now.snowDepth': 'Neige au sol', 'now.snowline': 'Limite pluie-neige', 'now.fzl': 'Isotherme 0 °C', 'now.wind': 'Vent', 'now.next': 'Prochaine neige',
    'now.station': 'Relevés {obs} {nivoOf}, {nivoZ}',
    'now.updated': 'mesure de', 'now.none7d': 'pas de neige notable d’ici 7 jours, même en haut',
    'map.layers': 'Couches', 'map.relief': 'Relief LiDAR', 'map.snowNow': 'Neige au sol', 'map.snowFc': 'Neige fraîche prévue', 'map.snowline': 'Limite pluie-neige', 'map.sun': 'Soleil et ombre',
    'map.buildings': 'Bâtiments', 'map.lifts': 'Remontées', 'map.pistes': 'Pistes', 'map.3d': '3D', 'map.2d': '2D', 'map.orbit': 'Survol',
    'map.horizon': 'Cumul', 'map.hour': 'Heure', 'map.loading': 'Chargement du relief…',
    'map.snowNowNote': 'MODIS/VIIRS (NASA), 500 m, dernière image sans nuages', 'map.s2Note': 'Sentinel-2, 20 m',
    'fc.title': 'Prévisions', 'fc.span': '14 jours', 'charts.title': 'Courbes et bulletin', 'charts.what': 'heure par heure · neige par altitude · 15 jours · bulletin complet',
    'h48.title': 'Les 48 prochaines heures', 'h48.how': 'Dix modèles corrigés de leur biais local et pondérés selon leur score ici : les modèles à maille kilométrique (AROME HD, ICON-CH, ICON-D2, ICON-2I) pèsent le plus sur ces deux jours.',
    'h48.temp': 'Température', 'h48.precip': 'Précipitations à {base}', 'h48.snowline': 'Limite pluie-neige et isotherme 0 °C', 'h48.wind': 'Vent et rafales à {base}', 'h48.cloud': 'Nuages',
    'alt.title': 'Neige fraîche par altitude', 'alt.how': 'Cumul attendu selon l’altitude, à partir de la limite pluie-neige de chaque modèle et d’une densité de neige qui dépend de la température.',
    'd15.title': 'Les 15 prochains jours', 'd15.lead': 'Plus on regarde loin, moins c’est sûr. Une fourchette large veut dire que rien n’est encore joué.', 'd15.how': '51 scénarios ECMWF : la dispersion dit à quel point la prévision est fiable.',
    'd15.temp': 'Température à {base}', 'd15.daily': 'Neige fraîche par jour à {base}', 'd15.cum': 'Cumul de neige fraîche à {base}', 'd15.prob': 'Probabilités sur 7 jours',
    'models.title': 'Quel modèle croire, et quand ?', 'models.lead': 'Chaque modèle confronté aux mesures {obsAll} depuis l’hiver 2024-25, échéance par échéance : les relevés de neige fraîche {nivoOf} ({nivoZ}) pour la neige, la station automatique {autoOf} ({autoZ}, à {autoKm} km) pour la température et les précipitations, que la station {nivoOf} ne mesure pas heure par heure.',
    'models.compare': 'Ce que prévoit chaque modèle', 'models.verif': 'Quel modèle est le plus fiable ici ?',
    'models.var.temp': 'Température', 'models.var.precip': 'Précipitations', 'models.var.snow': 'Neige fraîche', 'models.var.snowline': 'Limite pluie-neige',
    'season.title': 'Semaines et saison', 'season.lead': 'Au-delà de 15 jours, impossible de prévoir le temps jour par jour. On peut seulement dire si une période s’annonce plus douce, plus froide ou plus neigeuse que d’habitude.',
    'season.weekly': 'Les 6 prochaines semaines, par rapport à la normale', 'season.monthly': 'Les prochains mois, par rapport à la normale',
    'cams.title': 'Webcams', 'cams.lead': 'La dernière image de chaque caméra, mise à jour toutes les 10 minutes ; « Direct » ouvre le flux en direct (Skaping).',
    'archive.title': 'Les hivers passés', 'archive.lead': 'Cette saison comparée aux 75 derniers hivers.', 'archive.how': 'La saison en cours replacée dans 75 hivers de réanalyse ERA5-Land et dans les mesures {obsAll}.',
    'archive.cum': 'Cumul de neige depuis le 1ᵉʳ novembre à {base}', 'archive.depth': 'Hauteur de neige mesurée {nivoAt} ({nivoZ})', 'archive.stripes': 'Hivers à {base}, 1950 → aujourd’hui', 'archive.totals': 'Neige tombée par hiver (nov.–avr.)',
    'unit.cm': 'cm', 'unit.mm': 'mm', 'unit.m': 'm', 'unit.kmh': 'km/h',
    'leg.consensus': 'Notre prévision', 'leg.range': 'Écart entre modèles', 'leg.snow': 'Neige', 'leg.rain': 'Pluie', 'leg.mixed': 'Pluie et neige', 'leg.members': 'Membres', 'leg.median': 'Attendu', 'leg.p1090': '8 cas sur 10', 'leg.p2575': '1 cas sur 2',
    'leg.thisSeason': 'Saison en cours', 'leg.normal': 'Normale 1991–2020', 'leg.obs': 'Mesuré',
    'misc.today': "Aujourd'hui", 'misc.tomorrow': 'Demain', 'misc.lead': 'Échéance', 'misc.day': 'J', 'misc.days': 'jours', 'misc.hours': 'h', 'misc.loading': 'Chargement…', 'misc.error': 'Données indisponibles pour le moment.',
    'misc.prob': 'Chance', 'misc.atLeast': 'au moins', 'misc.weights': 'Poids dans le consensus', 'misc.table': 'Voir le tableau', 'misc.chart': 'Voir le graphique',
    'foot.sources': 'Sources', 'foot.method': 'Méthodes',
  },
  en: {
    'brand.sub': 'Snow & weather observatory · {region}',
    'nav.now': 'Now', 'nav.48h': '48 h', 'nav.15d': '15 days', 'nav.models': 'Models', 'nav.season': 'Season', 'nav.cams': 'Webcams', 'nav.archive': 'Archive', 'nav.pistes': 'Runs',
    'now.title': '{site}: weather and snow, right now',
    'now.observed': 'Observed', 'now.forecast': 'Forecast',
    'now.temp': 'Temperature', 'now.snowDepth': 'Snow on the ground', 'now.snowline': 'Rain–snow line', 'now.fzl': 'Freezing level', 'now.wind': 'Wind', 'now.next': 'Next snowfall',
    'now.station': '{obs} observations {nivoAt}, {nivoZ}',
    'now.updated': 'measured', 'now.none7d': 'no real snowfall within 7 days, even at the top',
    'map.layers': 'Layers', 'map.relief': 'LiDAR relief', 'map.snowNow': 'Snow on the ground', 'map.snowFc': 'Forecast fresh snow', 'map.snowline': 'Rain–snow line', 'map.sun': 'Sun and shade',
    'map.buildings': 'Buildings', 'map.lifts': 'Lifts', 'map.pistes': 'Pistes', 'map.3d': '3D', 'map.2d': '2D', 'map.orbit': 'Fly around',
    'map.horizon': 'Total', 'map.hour': 'Time', 'map.loading': 'Loading terrain…',
    'map.snowNowNote': 'MODIS/VIIRS (NASA), 500 m, latest cloud-free image', 'map.s2Note': 'Sentinel-2, 20 m',
    'fc.title': 'Forecast', 'fc.span': '14 days', 'charts.title': 'Charts and bulletin', 'charts.what': 'hour by hour · snow by elevation · 15 days · full bulletin',
    'h48.title': 'The next 48 hours', 'h48.how': 'Ten models, each corrected for its local bias and weighted by its score here: the kilometre-scale models (AROME HD, ICON-CH, ICON-D2, ICON-2I) carry the most weight over these two days.',
    'h48.temp': 'Temperature', 'h48.precip': 'Precipitation at {base}', 'h48.snowline': 'Rain–snow line and freezing level', 'h48.wind': 'Wind and gusts at {base}', 'h48.cloud': 'Clouds',
    'alt.title': 'Fresh snow by elevation', 'alt.how': 'Expected totals by elevation, from each model’s rain–snow line and a temperature-dependent snow density.',
    'd15.title': 'The next 15 days', 'd15.lead': 'The further ahead, the less certain. A wide range means nothing is settled yet.', 'd15.how': '51 ECMWF scenarios: the spread tells you how much to trust the forecast.',
    'd15.temp': 'Temperature at {base}', 'd15.daily': 'Daily fresh snow at {base}', 'd15.cum': 'Accumulated fresh snow at {base}', 'd15.prob': 'Chances over 7 days',
    'models.title': 'Which model to trust, and when?', 'models.lead': 'Every model checked against {obsAll} measurements since winter 2024-25, lead time by lead time: fresh-snow observations {nivoAt} ({nivoZ}) for snow, and the automatic station at {auto} ({autoZ}, {autoKm} km away) for temperature and precipitation, which the {site} station does not measure hourly.',
    'models.compare': 'What each model forecasts', 'models.verif': 'Which model is most reliable here?',
    'models.var.temp': 'Temperature', 'models.var.precip': 'Precipitation', 'models.var.snow': 'Fresh snow', 'models.var.snowline': 'Rain–snow line',
    'season.title': 'Weeks and season', 'season.lead': 'Beyond 15 days, nobody can forecast the weather day by day. We can only say whether a period looks milder, colder or snowier than usual.',
    'season.weekly': 'The next 6 weeks, compared with normal', 'season.monthly': 'The coming months, compared with normal',
    'cams.title': 'Webcams', 'cams.lead': 'The latest image from each camera, refreshed every 10 minutes; “Live” opens the live stream (Skaping).',
    'archive.title': 'Past winters', 'archive.lead': 'This season compared with the last 75 winters.', 'archive.how': 'This season set against 75 winters of ERA5-Land reanalysis and {obsAll} measurements.',
    'archive.cum': 'Snowfall since 1 November at {base}', 'archive.depth': 'Measured snow depth {nivoAt} ({nivoZ})', 'archive.stripes': 'Winters at {base}, 1950 → today', 'archive.totals': 'Snowfall per winter (Nov–Apr)',
    'unit.cm': 'cm', 'unit.mm': 'mm', 'unit.m': 'm', 'unit.kmh': 'km/h',
    'leg.consensus': 'Our forecast', 'leg.range': 'Range of the models', 'leg.snow': 'Snow', 'leg.rain': 'Rain', 'leg.mixed': 'Rain and snow', 'leg.members': 'Members', 'leg.median': 'Expected', 'leg.p1090': '8 cases in 10', 'leg.p2575': '1 case in 2',
    'leg.thisSeason': 'This season', 'leg.normal': '1991–2020 normal', 'leg.obs': 'Measured',
    'misc.today': 'Today', 'misc.tomorrow': 'Tomorrow', 'misc.lead': 'Lead time', 'misc.day': 'D', 'misc.days': 'days', 'misc.hours': 'h', 'misc.loading': 'Loading…', 'misc.error': 'Data unavailable right now.',
    'misc.prob': 'Chance', 'misc.atLeast': 'at least', 'misc.weights': 'Weight in the consensus', 'misc.table': 'Show table', 'misc.chart': 'Show chart',
    'foot.sources': 'Sources', 'foot.method': 'Methods',
  },
};

// Inline strings: L('fr', 'en', ...args) with constant French and English text and {0}, {1}… placeholders filled from
// args. Other languages are looked up by the French text in dictionaries registered with addDict (gettext style),
// falling back to English. Lin(lang, …) is the same with an explicit language (bulletin.js also runs in Node).
// P(obj) picks obj[lang] from a {fr, en, …} config object, falling back to English.
import { LANGS, LOCALE, Lin, Pin, Tin, loadDict } from '../i18n/index.js';
export { LANGS, LOCALE, Lin, loadDict };

let lang = 'fr';
if (LANGS.includes(PAGE_LANG)) lang = PAGE_LANG; // the page's own language (one URL per language)
else try { const saved = localStorage.getItem('alps-snow.lang'); if (LANGS.includes(saved)) lang = saved; } catch (e) { /* private mode or Node */ }
export const L = (fr, en, ...args) => Lin(lang, fr, en, ...args);
await loadDict(lang);
export const P = o => Pin(lang, o);

export function getLang() { return lang; }
export function setLang(l) {
  try { localStorage.setItem('alps-snow.lang', l); } catch (e) { /* ignore */ }
  if (l !== lang && goLang(l)) return;
  lang = l;
  document.documentElement.lang = l; applyStatic();
  window.dispatchEvent(new CustomEvent('langchange', { detail: l }));
}
// Elevation as text: '1 550 m' / '1,550 m'
export const zm = z => `${fmt(z, 0)} m`;
const fill = (s, SITE, COUNTRY, P, zm) => s.replace(/\{(terrain|obs|obsAll|site|at|base|top|topName|region|nivoAt|nivoOf|nivoZ|auto|autoOf|autoZ|autoKm)\}/g, (_, k) => ({
  terrain: COUNTRY === 'FR' ? 'IGN' : 'Mapterhorn', obs: P(srcName(SITE.nivo)), obsAll: [...new Set(SITE.snowStations.map(s => P(srcName(s))))].join(', '),
  site: SITE.name, at: P(SITE.at), base: zm(SITE.base.z), top: zm(SITE.top.z), topName: SITE.top.name, region: P(SITE.region),
  nivoAt: P(SITE.nivo.at), nivoOf: SITE.nivo.of.fr, nivoZ: zm(SITE.nivo.elev), auto: SITE.auto.name, autoOf: SITE.auto.of.fr, autoZ: zm(SITE.auto.elev), autoKm: SITE.auto.km,
})[k]);
const str = (lang, key) => STR[lang]?.[key] || (STR.fr[key] && Tin(lang, STR.fr[key])) || STR.en[key] || STR.fr[key] || key;
export function t(key) { return fill(str(lang, key), SITE, COUNTRY, P, zm); }
// the same for a given page (scripts/build-pages.mjs writes them into the HTML)
export const tOf = (l, site, country, key) => fill(str(l, key), site, country, o => Pin(l, o), z => `${new Intl.NumberFormat(LOCALE[l]).format(z)} m`);
export function applyStatic(root = document) {
  root.querySelectorAll('[data-i18n]').forEach(el => { el.textContent = t(el.dataset.i18n); });
}

// Number and date formatting
export function fmt(v, digits = 0) {
  if (v === null || v === undefined || Number.isNaN(v)) return '–';
  const f = 10 ** digits; v = Math.round(v * f) / f; if (Object.is(v, -0) || v === 0) v = 0;
  return new Intl.NumberFormat(LOCALE[lang], { maximumFractionDigits: digits, minimumFractionDigits: digits }).format(v);
}
export function locale() { return LOCALE[lang]; }
export function fmtDay(d, opts = { weekday: 'short', day: 'numeric' }) {
  return new Intl.DateTimeFormat(locale(), { ...opts, timeZone: 'Europe/Paris' }).format(d);
}
export function fmtTime(d) {
  return new Intl.DateTimeFormat(locale(), { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Paris' }).format(d);
}
