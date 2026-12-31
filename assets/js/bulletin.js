// A short snow & weather bulletin for the coming days, always ending with the 14-day trend.
// buildDigest() condenses the computed forecast into a few numbers per day; writeBulletin() phrases them in
// French or English without any AI. The GitHub Action (scripts/update-bulletin.mjs) hands the same digest
// and this draft to a language model (GitHub Models) for a more natural wording, baked into data/bulletin.json.

const HOUR = 3600e3, DAY = 24 * HOUR;
import { SITE } from './config.js';
import { Lin, LOCALE } from './i18n.js';
import { Pin } from '../i18n/index.js';
import { snowRange, RANGE_DAYS } from './snow-range.js';
import { dayWx, rainOf, SKI_FROM, SKI_TO, peakGust, STRONG, STORM } from './run-weather.js';
const BASE = SITE.base.z, TOP = SITE.top.z;
const AT = l => Pin(l, SITE.at); // 'au Corbier' / 'at Le Corbier'
const zTxt = (z, lang) => `${new Intl.NumberFormat(LOCALE[lang]).format(z)} m`;

// Offset of Paris local time from UTC at a given instant (ms)
const PARIS = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Paris', hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }); // built once: costly
export function parisOffset(ms) {
  const p = PARIS.formatToParts(new Date(ms));
  const g = k => +p.find(x => x.type === k).value;
  return Date.UTC(g('year'), g('month') - 1, g('day'), g('hour'), g('minute')) - Math.floor(ms / 60000) * 60000;
}

// Paris calendar days from today: { d, start, end (UTC ms), from (max(start, now)), morning (09:00 local; now for today), label (local midnight as UTC ms), key 'YYYY-MM-DD' }
export function dayWindows(now, n = 15) {
  const local0 = Math.floor((now + parisOffset(now)) / DAY) * DAY;
  return [...Array(n)].map((_, d) => {
    const ls = local0 + d * DAY; const start = ls - parisOffset(ls - parisOffset(now)); const end = start + DAY;
    return { d, start, end, from: Math.max(start, now), morning: d === 0 ? now : start + 9 * HOUR, label: ls, key: new Date(ls).toISOString().slice(0, 10) };
  });
}

const r1 = v => (v === null || v === undefined || isNaN(v) ? null : Math.round(v * 10) / 10);
const r0 = v => (v === null || v === undefined || isNaN(v) ? null : Math.round(v));

// Condense the forecast: cons = { 1550: [...], 2265: [...] } hourly consensus; days = dayWindows();
// freshAt(z, d) = fresh snow (cm) on day d at elevation z; interp(pairs, z) reads an elevation profile;
// ens = ensemble statistics (optional); pack = snowpack model (optional); obsHs = { cm, where, time } (optional)
export function buildDigest({ now, cons, days, freshAt, interp, ens, pack, obsHs, peak, sea }) {
  const base = cons[BASE], top = cons[TOP];
  const cur = base.find(x => x.time >= now - HOUR / 2) || base[0];
  const ensByDay = {};
  if (ens) ens.days.forEach((k, i) => { if (ens.dq[i]) ensByDay[k] = ens.dq[i]; });
  const out = {
    issued: new Date(now).toISOString(),
    place: `${SITE.name}, ${SITE.region.fr}`, base_m: BASE, top_m: TOP,
    now: { t: r1(cur && cur.t), snowline_m: cur && cur.line !== null ? Math.round(cur.line / 50) * 50 : null },
    measured_snow_depth: obsHs ? { cm: r0(obsHs.cm), station: obsHs.where, station_m: obsHs.elev || null, hours_ago: Math.round((now - obsHs.time) / HOUR) } : null,
    days: [],
  };
  for (const w of days) {
    const hrs = base.filter(x => x.n && x.time > w.from && x.time <= w.end);
    if (!hrs.length) continue;
    const local = x => new Date(x.time + parisOffset(x.time)).getUTCHours();
    const dayHrs = hrs.filter(x => local(x) >= 8 && local(x) <= 17);
    const wet = hrs.filter(x => (x.p || 0) > 0.2 && x.line !== null);
    const sp = wet.reduce((a, x) => a + x.p, 0);
    const cloud = x => 100 * (1 - (1 - (x.cloudLow || 0) / 100) * (1 - (x.cloudMid || 0) / 100) * (1 - (x.cloudHigh || 0) / 100));
    const e = ensByDay[w.key];
    // the hours people ski, for the short text; null once fewer than 3 are left (today, from mid-afternoon)
    const inSki = rows => rows.filter(x => local(x) >= SKI_FROM && local(x) <= SKI_TO), topHrs = top.filter(x => x.n && x.time > w.from && x.time <= w.end);
    const sb = inSki(hrs), st = inSki(topHrs), hi = rows => r0(Math.max(...rows.map(x => x.t)));
    out.days.push({
      ski: sb.length >= 3 && st.length >= 3 ? { wx: dayWx(st), early: dayWx(st.filter(x => local(x) <= 13)), late: dayWx(st.filter(x => local(x) > 13)), sea_m: sea ? r0(sea(w)) : null, t_base: hi(sb), t_top: hi(st), gust: r0(Math.max(...sb.map(x => x.gust ?? NaN))), gust_top: r0(peakGust(peak, st)) } : null,
      date: w.key, d: w.d, partial: w.d === 0,
      ...(w.d === 0 ? { fell_top_cm: r0(top.filter(x => x.n && x.time > w.start + SKI_FROM * HOUR && x.time <= w.from).reduce((a, x) => a + (x.cm || 0), 0)) } : {}), // already fallen since 9:00: the day table shows it
      fresh_cm: { base: r0(freshAt(BASE, w.d)), top: r0(freshAt(TOP, w.d)) },
      rain_mm_base: r0(hrs.reduce((a, x) => a + rainOf(x), 0)),
      t_min: r0(Math.min(...hrs.map(x => x.t))), t_max: r0(Math.max(...hrs.map(x => x.t))),
      t_top_min: r0(Math.min(...top.filter(x => x.n && x.time > w.from && x.time <= w.end).map(x => x.t))),
      snowline_m: sp ? Math.round(wet.reduce((a, x) => a + x.p * x.line, 0) / sp / 100) * 100 : null,
      gust_kmh_village: r0(Math.max(...hrs.map(x => x.gust || 0))), gust_kmh_top: r0(peakGust(peak, hrs)),
      cloud_pct_daytime: dayHrs.length ? r0(dayHrs.reduce((a, x) => a + cloud(x), 0) / dayHrs.length) : null,
      ensemble_base_cm: e ? { p10: r0(e.p10), p50: r0(e.p50), p90: r0(e.p90), chance_1cm_pct: r0(e.pAny * 100) } : null,
      trend: w.d >= 7,
    });
  }
  if (ens && ens.cq) {
    const q = i => ens.cq[Math.min(i, ens.cq.length - 1)];
    const q7 = q(6), q14 = q(13);
    out.ensemble_totals_base_cm = {
      d7: q7 ? { p10: r0(q7.p10), p50: r0(q7.p50), p90: r0(q7.p90) } : null,
      d14: q14 ? { p10: r0(q14.p10), p50: r0(q14.p50), p90: r0(q14.p90) } : null,
      chance_10cm_in_7d_pct: r0(ens.prob(7, 10) * 100), chance_30cm_in_14d_pct: r0(ens.prob(14, 30) * 100),
    };
  }
  if (pack) {
    const at = t => { const p = pack.at(t); return { base: r0(interp(p, BASE)), top: r0(interp(p, TOP)) }; };
    out.snow_on_ground_cm = { now: at(now), day7: at(days[Math.min(7, days.length - 1)].morning), day14: at(days[days.length - 1].morning) };
  }
  return out;
}

// ---------- plain-language bulletin (no AI) ----------
// Every sentence is one L-string; its arguments are numbers or fragments already in the target language, so other
// languages only need the dictionary (assets/i18n/<lang>.json).
const round5 = v => (v < 10 ? Math.round(v) : Math.round(v / 5) * 5);
// '60 cm (25–80)': the amount with the range that holds 8 times in 10; k: day ahead or kind of total (snow-range.js)
const cmR = (v, k) => { const r = snowRange(v, k); return `${round5(v)} cm${r ? ` (${round5(r[0])}–${round5(r[1])})` : ''}`; };
const num = (v, lang) => new Intl.NumberFormat(LOCALE[lang]).format(v || 0).replace('-', '−'); // || 0: no '-0'
// the sky of the dry days ahead, from the weather of the ski hours like the short version, so that the two never disagree
const sky = (days, l) => {
  const r = days.map(x => (x.ski ? { sun: 0, part: 1 }[x.ski.wx] ?? 2 : x.cloud_pct_daytime === null ? null : x.cloud_pct_daytime < 30 ? 0 : x.cloud_pct_daytime < 65 ? 1 : 2)).filter(v => v !== null), a = r[0], b = r.at(-1);
  return !r.length ? '' : a < b ? Lin(l, 'avec de plus en plus de nuages', 'with more and more cloud') : a > b ? Lin(l, 'avec de plus en plus de soleil', 'with more and more sun')
    : a === 0 ? Lin(l, 'sous le soleil', 'with sunshine') : a === 1 ? Lin(l, 'avec des éclaircies', 'with sunny spells') : Lin(l, 'sous un ciel gris', 'under grey skies');
};

// Names of days in a sentence: name(day), list(days) = 'Monday and Thursday' or 'from Wednesday to Friday'
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
function dayNames(l) {
  const name = day => day.d === 0 ? Lin(l, "aujourd'hui", 'today') : day.d === 1 ? Lin(l, 'demain', 'tomorrow')
    : new Intl.DateTimeFormat(LOCALE[l], { weekday: 'long', ...(day.d >= 7 ? { day: 'numeric' } : {}), timeZone: 'UTC' }).format(new Date(day.date + 'T12:00:00Z'));
  const list = ds => {
    if (ds.length === 1) return name(ds[0]);
    const consecutive = ds.every((x, i) => !i || x.d === ds[i - 1].d + 1);
    if (consecutive && ds.length > 2) return Lin(l, 'de {0} à {1}', 'from {0} to {1}', name(ds[0]), name(ds[ds.length - 1]));
    return Lin(l, '{0} et {1}', '{0} and {1}', ds.slice(0, -1).map(name).join(', '), name(ds[ds.length - 1]));
  };
  return { name, list };
}

// The short version shown first (26 Dec 2026): [{ k: label, t: text }], everyday words and few, rounded numbers; the full text of
// writeBulletin(), with the ranges, opens under it. A day that is over for skiers is no longer in it.
export function writeShort(g, lang = 'fr') {
  const l = lang, D = g.days; if (!D.length) return [];
  const { name, list } = dayNames(l), out = [];
  const amounts = (b, t, some, lots) => t >= lots ? Lin(l, 'Beaucoup de neige : environ {0} cm au village, {1} cm en haut.', 'A lot of snow: about {0} cm in the village, {1} cm at the top.', round5(b), round5(t))
    : t >= some ? Lin(l, 'De la neige : environ {0} cm au village, {1} cm en haut.', 'Snow: about {0} cm in the village, {1} cm at the top.', round5(b), round5(t))
      : Lin(l, 'Un peu de neige : environ {0} cm au village, {1} cm en haut.', 'A little snow: about {0} cm in the village, {1} cm at the top.', round5(b), round5(t));
  const high = t => Lin(l, 'De la neige en altitude, environ {0} cm en haut, presque rien au village.', 'Snow up high, about {0} cm at the top, hardly any in the village.', round5(t));
  const rainy = (t, line, mm = 9) => mm < 3 ? (line ? Lin(l, 'Un peu de pluie au village, neige au-dessus de {0} m environ : {1} cm en haut.', 'A little rain in the village, snow above about {0} m: {1} cm at the top.', num(line, l), round5(t))
    : Lin(l, 'Un peu de pluie au village, environ {0} cm de neige en haut.', 'A little rain in the village, about {0} cm of snow at the top.', round5(t))) : line ? Lin(l, 'Pluie au village, neige au-dessus de {0} m environ : {1} cm en haut.', 'Rain in the village, snow above about {0} m: {1} cm at the top.', num(line, l), round5(t))
    : Lin(l, 'Pluie au village, environ {0} cm de neige en haut.', 'Rain in the village, about {0} cm of snow at the top.', round5(t));
  const bright = k => k === 'sun' || k === 'part', few = (t, x) => (t >= 1 || x.fell_top_cm >= 1 ? Lin(l, 'Presque pas de neige fraîche.', 'Hardly any fresh snow.') : Lin(l, 'Pas de neige fraîche.', 'No fresh snow.'));
  // 1. today (while there is skiing left) and tomorrow
  for (const x of D.filter(y => y.d <= 1 && y.ski)) {
    const s = x.ski;
    const b = x.fresh_cm.base, t = x.fresh_cm.top, rain = x.rain_mm_base, say = [];
    if (t >= 2) say.push(b >= 1 ? amounts(b, t, 8, 25) : rain >= 1 ? rainy(t, x.snowline_m, rain) : high(t));
    else if (rain >= 1) say.push(Lin(l, 'Un peu de pluie, presque pas de neige.', 'Some rain, hardly any snow.'));
    else if (s.sea_m) say.push(s.sea_m > BASE ? Lin(l, 'Du soleil en haut, au-dessus des nuages, mais gris au village.', 'Sun at the top, above the clouds, but grey in the village.') : Lin(l, 'Du soleil en haut, au-dessus des nuages.', 'Sun at the top, above the clouds.'), few(t, x));
    else if (s.wx === 'cloud' && bright(s.early)) say.push(Lin(l, 'Des éclaircies d’abord, puis plus gris.', 'Sunny spells at first, then greyer.'), few(t, x));
    else if (s.wx === 'cloud' && bright(s.late)) say.push(Lin(l, 'Gris d’abord, puis des éclaircies.', 'Grey at first, then sunny spells.'), few(t, x));
    else if (t >= 1 || x.fell_top_cm >= 1) say.push(s.wx === 'sun' ? Lin(l, 'Du soleil, presque pas de neige fraîche.', 'Sunny, hardly any fresh snow.') : s.wx === 'part' ? Lin(l, 'Des éclaircies, presque pas de neige fraîche.', 'Sunny spells, hardly any fresh snow.')
      : Lin(l, 'Plutôt gris, presque pas de neige fraîche.', 'Rather grey, hardly any fresh snow.')); // 1 cm, as the day table shows it
    else say.push(s.wx === 'sun' ? Lin(l, 'Du soleil, pas de neige fraîche.', 'Sunny, no fresh snow.') : s.wx === 'part' ? Lin(l, 'Des éclaircies, pas de neige fraîche.', 'Sunny spells, no fresh snow.')
      : Lin(l, 'Plutôt gris, pas de neige fraîche.', 'Rather grey, no fresh snow.'));
    if (t >= 2 && b >= 1 && rain >= 3) say.push(Lin(l, 'Pluie par moments au village.', 'Rain at times in the village.'));
    if (s.t_base !== null && s.t_top !== null) say.push(Lin(l, 'Jusqu’à {0} °C au village, {1} °C en haut.', 'Up to {0} °C in the village, {1} °C at the top.', num(s.t_base || 0, l), num(s.t_top || 0, l))); // || 0: no '-0'
    if (s.gust_top != null) { // the wind up on the slopes; round5 first, so that the words agree with the day table
      const g = round5(s.gust_top);
      if (g >= STORM) say.push(Lin(l, 'Vent très fort en haut, rafales à {0} km/h : des remontées peuvent fermer.', 'Very strong wind at the top, gusts of {0} km/h: lifts may close.', g));
      else if (g >= STRONG) say.push(Lin(l, 'Vent fort en haut, rafales à {0} km/h : les remontées les plus hautes peuvent fermer.', 'Strong wind at the top, gusts of {0} km/h: the highest lifts may close.', g));
      else if (g >= 45) say.push(Lin(l, 'Du vent en haut, rafales à {0} km/h.', 'Windy at the top, gusts of {0} km/h.', g));
      else if (g <= 30) say.push(Lin(l, 'Peu de vent.', 'Little wind.'));
    } else if (s.gust >= 80) say.push(Lin(l, 'Vent très fort, rafales à {0} km/h : des remontées peuvent fermer.', 'Very strong wind, gusts of {0} km/h: lifts may close.', round5(s.gust)));
    else if (s.gust >= 50) say.push(Lin(l, 'Du vent, rafales à {0} km/h.', 'Windy, gusts of {0} km/h.', round5(s.gust)));
    else if (s.gust !== null && s.gust < 30) say.push(Lin(l, 'Peu de vent.', 'Little wind.'));
    out.push({ k: x.d === 0 ? Lin(l, 'Reste de la journée', 'Rest of today') : cap(name(x)), t: say.join(' ') }); // its amounts start now, like the strip's
  }
  // 2. days 3 to 7
  const mid = D.filter(x => x.d >= 2 && x.d <= 6);
  if (mid.length) {
    const sn = mid.filter(x => x.fresh_cm.top >= 3), sum = k => sn.reduce((a, x) => a + x.fresh_cm[k], 0), mean = ds => ds.reduce((a, x) => a + x.t_max, 0) / ds.length;
    const near = D.filter(x => x.d <= 1), dT = near.length ? mean(mid) - mean(near) : 0, turn = dT > 2.5 ? Lin(l, 'Il fera plus doux.', 'Milder.') : dT < -2.5 ? Lin(l, 'Il fera plus froid.', 'Colder.') : '';
    const lines = sn.map(x => x.snowline_m).filter(v => v !== null), b = sum('base'), t = sum('top');
    // several days: each its own amount at the top, a sum would read as the snow of each of them; more than three: the total and the biggest day
    const on = x => Lin(l, '{0} cm {1}', '{0} cm on {1}', round5(x.fresh_cm.top), name(x)), big = [...sn].sort((x, y) => y.fresh_cm.top - x.fresh_cm.top)[0];
    const line = lines.length ? Math.round(lines.reduce((a, v) => a + v, 0) / lines.length / 100) * 100 : null, wet = sn.reduce((a, x) => a + x.rain_mm_base, 0) >= 1;
    const each = () => [sn.length > 3 ? Lin(l, 'Environ {0} cm en tout en haut, dont {1}.', 'About {0} cm in all at the top, including {1}.', round5(t), on(big))
      : Lin(l, 'Environ {0} en haut.', 'About {0} at the top.', Lin(l, '{0} et {1}', '{0} and {1}', sn.slice(0, -1).map(on).join(', '), on(sn.at(-1)))),
    b >= 1 ? Lin(l, 'Au village, environ {0} cm en tout.', 'In the village, about {0} cm in all.', round5(b)) : !wet ? Lin(l, 'Presque rien au village.', 'Hardly any in the village.')
      : line ? Lin(l, 'Pluie au village, neige au-dessus de {0} m environ.', 'Rain in the village, snow above about {0} m.', num(line, l)) : Lin(l, 'Pluie au village.', 'Rain in the village.')].join(' ');
    // strong wind up there closes lifts just when it snows: the days of the ski day table (to day 5), the strongest gust and every day with 60 km/h
    const wind = () => {
      const bl = mid.filter(x => x.d <= 5 && x.ski?.gust_top != null && round5(x.ski.gust_top) >= STRONG); if (!bl.length) return '';
      const v = Math.max(...bl.map(x => round5(x.ski.gust_top)));
      return v >= STORM ? Lin(l, 'Vent très fort en haut ({0}), rafales jusqu’à {1} km/h : des remontées peuvent fermer.', 'Very strong wind at the top ({0}), gusts up to {1} km/h: lifts may close.', list(bl), v)
        : Lin(l, 'Vent fort en haut ({0}), rafales jusqu’à {1} km/h : les remontées les plus hautes peuvent fermer.', 'Strong wind at the top ({0}), gusts up to {1} km/h: the highest lifts may close.', list(bl), v);
    };
    const far = sn.find(x => x.d > RANGE_DAYS); // no tested range that far
    const text = !sn.length ? Lin(l, 'Pas de neige notable en vue.', 'No real snowfall in sight.') : sn.length > 1 ? each() : b >= 1 ? amounts(b, t, 10, 40) : wet ? rainy(t, line) : high(t);
    out.push({ k: sn.length === 1 || sn.length > 3 ? cap(list(sn)) : Lin(l, 'Jusqu’à {0}', 'Until {0}', name(sn.length ? sn.at(-1) : mid.at(-1))), t: [text, wind(), far ? Lin(l, 'Quantité de {0} encore très incertaine.', 'The amount on {0} is still very uncertain.', name(far)) : '', turn].filter(Boolean).join(' ') });
  }
  // 3. the two weeks ahead
  const e = g.ensemble_totals_base_cm;
  if (e && e.d14) {
    const p = e.chance_30cm_in_14d_pct;
    out.push({ k: Lin(l, 'D’ici deux semaines', 'Next two weeks'), t: p >= 95 ? Lin(l, 'Plus de 30 cm de neige fraîche au village : presque certain.', 'More than 30 cm of fresh snow in the village: almost certain.')
      : p >= 70 ? Lin(l, 'Plus de 30 cm de neige fraîche au village : probable ({0} %).', 'More than 30 cm of fresh snow in the village: likely ({0} %).', p)
        : p >= 30 ? Lin(l, 'Plus de 30 cm de neige fraîche au village : possible ({0} %).', 'More than 30 cm of fresh snow in the village: possible ({0} %).', p)
          : p >= 5 ? Lin(l, 'Plus de 30 cm de neige fraîche au village : peu probable ({0} %).', 'More than 30 cm of fresh snow in the village: unlikely ({0} %).', p)
            : Lin(l, 'Plus de 30 cm de neige fraîche au village : très peu probable.', 'More than 30 cm of fresh snow in the village: very unlikely.') });
  }
  return out;
}

export function writeBulletin(g, lang = 'fr') {
  const l = lang, at = AT(l);
  const D = g.days; if (!D.length) return '';
  const { name, list } = dayNames(l);
  const out = [];
  // 1. next 48 hours
  const near = D.filter(x => x.d <= 1);
  const snowy = near.filter(x => x.fresh_cm.top >= 2);
  if (!snowy.length) {
    const when = near.length > 1 ? Lin(l, "aujourd'hui et demain", 'today and tomorrow') : Lin(l, "aujourd'hui", 'today');
    const damp = near.some(x => x.fresh_cm.top >= 1 || x.rain_mm_base >= 1);
    out.push((damp ? (...a) => Lin(l, '{0}, temps presque sec {1}, de {2} à {3} °C {4}.', '{0}: mostly dry {1}, {2} to {3} °C {4}.', ...a) : (...a) => Lin(l, '{0}, temps sec {1}, de {2} à {3} °C {4}.', '{0}: dry {1}, {2} to {3} °C {4}.', ...a))(cap(when), sky(near, l), num(Math.min(...near.map(x => x.t_min)), l), num(Math.max(...near.map(x => x.t_max)), l), at));
  } else {
    const b = snowy.reduce((a, x) => a + x.fresh_cm.base, 0), t = snowy.reduce((a, x) => a + x.fresh_cm.top, 0);
    const k = snowy.length > 1 ? '2d' : snowy[0].d;
    const lines = snowy.map(x => x.snowline_m).filter(v => v !== null); const line = lines.length ? Math.round(lines.reduce((a, v) => a + v, 0) / lines.length / 100) * 100 : null;
    const rain = snowy.reduce((a, x) => a + x.rain_mm_base, 0);
    if (b >= 1) out.push(Lin(l, 'Neige attendue {0} : ≈ {1} {2} et {3} en haut des pistes{4}.', 'Snow {0}: about {1} {2} and {3} at the top of the slopes{4}.', list(snowy), cmR(b, k), at, cmR(t, k),
      line ? Lin(l, ', limite pluie-neige vers {0} m', ', rain–snow line near {0} m', num(line, l)) : ''));
    else out.push(Lin(l, 'Neige en altitude {0} : ≈ {1} à {2}, mais {3}{4}.', 'Snow up high {0}: about {1} at {2}, but {3}{4}.', list(snowy), cmR(t, k), zTxt(TOP, l),
      rain >= 1 ? Lin(l, 'pluie {0} ({1} mm)', 'rain {0} ({1} mm)', at, Math.round(rain)) : Lin(l, 'presque rien {0}', 'very little {0}', at),
      line ? Lin(l, ' : limite vers {0} m', ': snow line near {0} m', num(line, l)) : ''));
  }
  // 2. days 3 to 7
  const mid = D.filter(x => x.d >= 2 && x.d <= 6);
  if (mid.length) {
    const sn = mid.filter(x => x.fresh_cm.top >= 3);
    const tNear = near.reduce((a, x) => a + x.t_max, 0) / near.length, tMid = mid.reduce((a, x) => a + x.t_max, 0) / mid.length;
    const trend = tMid - tNear > 2.5 ? Lin(l, ', en se radoucissant', ', turning milder') : tNear - tMid > 2.5 ? Lin(l, ', en se refroidissant', ', turning colder') : '';
    if (!sn.length) out.push(Lin(l, "Rien de notable ensuite jusqu'à {0}{1}.", 'Nothing significant after that until {0}{1}.', name(mid[mid.length - 1]), trend));
    else {
      const t = sn.reduce((a, x) => a + x.fresh_cm.top, 0), b = sn.reduce((a, x) => a + x.fresh_cm.base, 0);
      const k = sn.length > 1 ? 'mid' : sn[0].d;
      out.push(Lin(l, '{0} {1} : ≈ {2} en haut{3}{4}.', '{0} {1}: about {2} up top{3}{4}.',
        near.some(x => x.fresh_cm.top >= 2) ? Lin(l, 'Nouvelles chutes', 'More snow') : Lin(l, 'Retour de la neige', 'Snow returns'), list(sn), cmR(t, k),
        b >= 1 ? Lin(l, ', {0} au village', ', {0} in the village', cmR(b, k)) : Lin(l, ', peu au village', ', little in the village'), trend));
    }
  }
  // 3. snow on the ground
  if (g.snow_on_ground_cm) {
    const s = g.snow_on_ground_cm.now;
    out.push(Lin(l, 'Au sol : ≈ {0} cm au village, {1} cm en haut des pistes.', 'On the ground: about {0} cm in the village, {1} cm at the top.', round5(s.base), round5(s.top)));
  } else if (g.measured_snow_depth) out.push(Lin(l, 'Au sol : {0} cm mesurés à {1}.', 'On the ground: {0} cm measured at {1}.', g.measured_snow_depth.cm, g.measured_snow_depth.station + (g.measured_snow_depth.station_m ? ` (${zTxt(g.measured_snow_depth.station_m, l)})` : '')));
  // 4. 14-day trend (always)
  const e = g.ensemble_totals_base_cm;
  if (e && e.d14) {
    const q = e.d14;
    const late = D.find(x => x.d >= 7 && x.ensemble_base_cm && x.ensemble_base_cm.chance_1cm_pct >= 50 && x.ensemble_base_cm.p50 >= 2);
    out.push(Lin(l, 'Tendance à 14 jours : {0} ({1} à {2} cm, 8 fois sur 10), {3} de chances de dépasser 30 cm{4}.', '14-day trend: {0} ({1} to {2} cm, 8 times in 10), {3} chance of more than 30 cm{4}.',
      q.p50 < 1 ? Lin(l, 'pas de neige notable en médiane {0}', 'no significant snow {0} in the median', at) : Lin(l, '≈ {0} cm de neige fraîche {1} en médiane', 'about {0} cm of fresh snow {1} in the median', round5(q.p50), at),
      q.p10, q.p90, `${e.chance_30cm_in_14d_pct > 95 ? '> 95' : e.chance_30cm_in_14d_pct < 5 ? '< 5' : e.chance_30cm_in_14d_pct} %`, late ? Lin(l, ' ; encore un peu de neige possible vers {0}', '; a little more snow possible around {0}', name(late)) : ''));
  } else {
    const far = D.filter(x => x.d >= 7); const t = far.reduce((a, x) => a + x.fresh_cm.base, 0);
    if (far.length) out.push(Lin(l, 'Tendance à 14 jours (modèles déterministes, peu fiables à cette échéance) : ≈ {0} cm {1} entre {2} et {3}.', '14-day trend (deterministic models, low skill at this range): about {0} cm {1} between {2} and {3}.', round5(t), at, name(far[0]), name(far[far.length - 1])));
  }
  return out.join(' ');
}
