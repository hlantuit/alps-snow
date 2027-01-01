// Orchestration: fetch everything, compute, and render.
import { COUNTRY, DOMAIN_INFO, SITE, MODELS, COLORS, CAMS, SKAPING_S3 } from './config.js';
import { t, fmt, zm, getLang, setLang, applyStatic, L, P, locale } from './i18n.js';
import * as D from './data.js';
import * as C from './charts.js';
import { createMap, SNOW_RAMP, SNOW_CLASSES, DEPTH_RAMP, BARE_COLOR, sunPos } from './map.js';
import * as SP from './snowpack.js';
import * as B from './bulletin.js';
import { HAS_SHADE } from './basemap.js';
import { dayWx, peakGust, parisHour, rainOf, SKI_FROM, SKI_TO, STRONG } from './run-weather.js';
import { fetchSummitGust } from './summit-wind.js';
import { initRunsToday, renderRunsToday } from './runs-today.js';
import { renderWhen, daysText } from './when.js';
import { loadNear, nearestTo, freshNear } from './near-village.js';
import { runStatus, openTile, openLink } from './run-status.js';
import { ONE } from './site.js';
// The page comes with the last known values (scripts/baked-now.mjs): they stay until the live ones are there, and when these do not come
const BAKED = Date.parse(document.getElementById('now')?.dataset.at || ''), hasBaked = () => Date.now() - BAKED < 36 * 3600e3;
import { snowRange, eventKind, RANGE_DAYS } from './snow-range.js';
import { avaOpen } from './ava-open.js';
import { avaText, avaSource, avaWho, avaOff } from './ava-text.js';
import { twoWeeks, secondWeek, dayChances, dayIcons, shown, OWN_DAYS, TO, DAY_CM } from './two-weeks.js';
import { renderDayTable, skiDay } from './day-table.js';
import { writeOutlook } from './outlook.js';

const HOUR = 3600e3;
const $ = id => document.getElementById(id);
const S = { now: Date.now(), verif: null, climate: null, fc: null, calib: null, cons: {}, ens: null, ensStats: null, sub: null, seas: null, c3s: null, obs: null, map: null, horizon: 48, lineHour: 0, snowMode: 'fresh', day: 0, cumul: false, pack: null };
const DAYS = 15, TREND_FROM = OWN_DAYS; // today + 14 days; beyond D+6 the strip shows the chance of snow per day and one amount for the week (two-weeks.js)
// Reference elevations of the selected resort: base (village), top (highest named point), low (lower hamlet)
const BZ = SITE.base.z, TZ = SITE.top.z, LZ = SITE.low.z;
const AT = () => P(SITE.at);

// ---------- language ----------
function initLang() {
  document.querySelectorAll('.lang button').forEach(b => b.addEventListener('click', () => {
    setLang(b.dataset.lang);
    document.querySelectorAll('.lang button').forEach(x => x.setAttribute('aria-pressed', String(x.dataset.lang === b.dataset.lang)));
  }));
  document.documentElement.lang = getLang();
  document.querySelectorAll('.lang button').forEach(x => x.setAttribute('aria-pressed', String(x.dataset.lang === getLang())));
  applyStatic();
  window.addEventListener('langchange', () => renderAll());
}

// ---------- weather code text ----------
// weather code -> text, through L() so every language finds it in its dictionary
const WMO = { 0: () => L('Ciel clair', 'Clear sky'), 1: () => L('Plutôt dégagé', 'Mostly clear'), 2: () => L('Partiellement nuageux', 'Partly cloudy'), 3: () => L('Couvert', 'Overcast'), 45: () => L('Brouillard', 'Fog'), 48: () => L('Brouillard givrant', 'Rime fog'), 51: () => L('Bruine faible', 'Light drizzle'), 53: () => L('Bruine', 'Drizzle'), 55: () => L('Bruine forte', 'Heavy drizzle'), 56: () => L('Bruine verglaçante', 'Freezing drizzle'), 57: () => L('Bruine verglaçante', 'Freezing drizzle'), 61: () => L('Pluie faible', 'Light rain'), 63: () => L('Pluie', 'Rain'), 65: () => L('Pluie forte', 'Heavy rain'), 66: () => L('Pluie verglaçante', 'Freezing rain'), 67: () => L('Pluie verglaçante', 'Freezing rain'), 71: () => L('Neige faible', 'Light snow'), 73: () => L('Neige', 'Snow'), 75: () => L('Neige forte', 'Heavy snow'), 77: () => L('Neige en grains', 'Snow grains'), 80: () => L('Averses', 'Showers'), 81: () => L('Averses', 'Showers'), 82: () => L('Fortes averses', 'Heavy showers'), 85: () => L('Averses de neige', 'Snow showers'), 86: () => L('Fortes averses de neige', 'Heavy snow showers'), 95: () => L('Orage', 'Thunderstorm'), 96: () => L('Orage et grêle', 'Thunderstorm with hail'), 99: () => L('Orage et grêle', 'Thunderstorm with hail') };
const wmoText = code => (WMO[code] ? WMO[code]() : '');
const dirName = d => { const i = Math.round(((d % 360) + 360) % 360 / 45) % 8; return L('N NE E SE S SO O NO', 'N NE E SE S SW W NW').split(' ')[i]; };
const ago = ms => { const h = Math.round((Date.now() - ms) / HOUR); return L('il y a {0} h', '{0} h ago', h); };
const dayTime = ms => new Intl.DateTimeFormat(locale(), { weekday: 'long', hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Paris' }).format(new Date(ms));

// ---------- computations ----------
function computeConsensus() {
  const w = (id, ld, k) => S.calib.weight(id, ld, k);
  for (const z of new Set([LZ, BZ, TZ, ...SITE.levels.map(lv => lv.z)])) S.cons[z] = D.consensus(S.fc, z, w, S.now);
}
// Consensus for every elevation band of the map and the snowpack model
function computeBands() {
  const w = (id, ld, k) => S.calib.weight(id, ld, k);
  S.bands = {}; for (const z of SP.BANDS) S.bands[z] = D.consensus(S.fc, z, w, S.now);
  S.days = B.dayWindows(S.now, DAYS); if (!S.modeChosen) S.day = skiDay(S.days, S.now, S.dayKey)?.d ?? 0; // Paris calendar days: today (from now) + 14
  S.fresh = {}; S.freshCum = {};
  for (const z of SP.BANDS) {
    const per = S.days.map(w => S.bands[z].reduce((a, x) => a + (x.n && x.time > w.from && x.time <= w.end ? (x.cm || 0) : 0), 0));
    let acc = 0; S.fresh[z] = per; S.freshCum[z] = per.map(v => (acc += v));
  }
}
const atZ = (pairs, z) => { for (let i = 1; i < pairs.length; i++) if (z <= pairs[i][0]) { const [z0, v0] = pairs[i - 1], [z1, v1] = pairs[i]; return v0 + (v1 - v0) * (z - z0) / (z1 - z0); } return pairs[pairs.length - 1][1]; };
const freshProfile = (d, cumul) => SP.BANDS.map(z => [z, (cumul ? S.freshCum : S.fresh)[z][d]]);
const depthProfile = d => S.pack.at(S.days[d].morning);
// Snow on the ground: the model calibrated on the stations
async function runPack(hist, rows) {
  try {
    const obs = SP.snowObservations(rows || [], S.obs, S.now);
    S.pack = await SP.runSnowpackGently({ hist, bands: S.bands, fcTime: S.fc.time, obs, now: S.now, times: S.days.map(w => w.morning) });
  } catch (e) { console.error('snowpack', e); S.pack = null; }
}

function totalsBetween(z, t0, t1) {
  const cons = S.cons[z] || D.consensus(S.fc, z, (id, ld, k) => S.calib.weight(id, ld, k), S.now);
  let cm = 0, mm = 0, swe = 0; cons.forEach(d => { if (d.time > t0 && d.time <= t1 && d.n) { cm += d.cm || 0; mm += rainOf(d); swe += d.swe || 0; } });
  return { cm, mm, swe };
}
function snowProfile(hours) {
  const t1 = S.now + hours * HOUR; const out = [];
  for (let z = 600; z <= 3400; z += 100) {
    const cons = D.consensus(S.fc, z, (id, ld, k) => S.calib.weight(id, ld, k), S.now);
    let cm = 0; cons.forEach(d => { if (d.time > S.now && d.time <= t1 && d.n) cm += d.cm || 0; });
    out.push([z, cm]);
  }
  return out;
}
// The end of our own seven days (today and six more), the same for the strip, the tiles, the chart by height and the next snowfall
const weekEnd = () => S.days?.[OWN_DAYS - 1]?.end ?? S.now + 7 * 24 * HOUR;
// The next snowfall at the top of the runs (3 cm in a day or 2 cm in 12 hours), with what the village gets of it
function nextSnowEvent() {
  const fut = S.cons[TZ].filter(d => d.time > S.now && d.time <= weekEnd() && d.n);
  const sum = (i, h) => fut.reduce((a, d, j) => a + (j >= i && d.time < fut[i].time + h * HOUR ? d.cm || 0 : 0), 0), snows = d => (d.cm || 0) > 0.1;
  const start = fut.findIndex((d, i) => snows(d) && (sum(i, 12) >= 2 || sum(i, 24) >= 3));
  if (start < 0) return null;
  let end = start, dry = 0; for (let i = start; i < fut.length; i++) { if (snows(fut[i])) { end = i; dry = 0; } else if (++dry > 12) break; }
  const open = dry <= 12; // still snowing now and then when the seven days end
  const t0 = fut[start].time, t1 = fut[end].time, cm = z => S.cons[z].filter(d => d.time >= t0 && d.time <= t1).reduce((a, d) => a + (d.cm || 0), 0);
  return { t0, t1, open, top: cm(TZ), base: cm(BZ), before: fut.slice(0, start).reduce((a, d) => a + (d.cm || 0), 0) }; // before: a centimetre or two falling earlier
}

// Fresh snow measured on each of the last days (Paris calendar days): Le Corbier's manual report when there is one,
// otherwise the rises of the hourly snow depth at Saint-Jean-d'Arves (lightly smoothed; settling makes it a lower bound)
const parisDay = ms => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Paris', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(ms));
function observedDaily(nDays = 7) {
  const today = parisDay(S.now); const out = new Map();
  const rows = (S.obs || []).filter(o => o.hs !== null && o.hs !== undefined).sort((a, b) => a.time - b.time);
  const sm = rows.map((o, i) => ({ ...o, h: [rows[i - 1], o, rows[i + 1]].filter(Boolean).map(r => r.hs).sort((a, b) => a - b)[1] ?? o.hs }));
  const groups = new Map(); sm.forEach(o => { const k = parisDay(o.time - HOUR); if (k >= today) return; if (!groups.has(k)) groups.set(k, []); groups.get(k).push(o); });
  for (const [k, g] of groups) {
    if (g.length < 18) continue; // incomplete day
    let lo = g[0].h, rise = 0; for (const r of g) { lo = Math.min(lo, r.h); rise = Math.max(rise, r.h - lo); }
    out.set(k, { d: k, cm: rise >= 2 ? rise : 0, mm: g.reduce((a, r) => a + (r.rr || 0), 0), src: 'stjean' });
  }
  for (const o of S.obsC || []) {
    if (o.hn === null || o.hn === undefined) continue;
    const k = parisDay(o.time - 12 * HOUR); if (k >= today) continue;
    out.set(k, { ...(out.get(k) || { d: k, mm: null }), cm: o.hn, src: 'corbier' });
  }
  return [...out.values()].sort((a, b) => (a.d < b.d ? -1 : 1)).slice(-nDays);
}

// Latest measured snow depth: Le Corbier's report when recent (ski season), otherwise Saint-Jean-d'Arves
function latestDepth() {
  const recent = o => o && Date.now() - o.time < 4 * 24 * HOUR;
  const lastC = S.obsC ? [...S.obsC].reverse().find(o => o.hs !== null && o.hs !== undefined) : null;
  const lastJ = S.obs ? [...S.obs].reverse().find(o => o.hs !== null && o.hs !== undefined) : null;
  if (recent(lastC)) return { cm: lastC.hs, where: SITE.nivo.name, elev: SITE.nivo.elev, time: lastC.time, hn: lastC.hn, corbier: true };
  return lastJ ? { cm: lastJ.hs, where: SITE.auto.name, elev: SITE.auto.elev, time: lastJ.time } : null;
}

// Bulletin at the top of the page: the AI-written text baked by the GitHub Action when it is recent,
// otherwise the same digest phrased in the browser
// one day for the whole page: a day tapped in the strip opens under it and moves the map, and the other way round
function paintTable() {
  try {
    renderDayTable($('day-say'), { now: S.now, cons: S.cons, days: S.days, top: TZ, base: BZ, icon: k => WX_ICON[k], name: WX_NAME, cloudNote, seaTop, key: S.dayKey, peak: S.peak, fresh: freshOf });
    $('fc-day').hidden = false;
    const w = skiDay(S.days, S.now, S.dayKey), d = $('fc-days'); d.querySelectorAll('button.day').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.d === w.d)));
    intoView(d.querySelector('button.day[aria-pressed="true"]'));
  } catch (e) { console.error('day table', e); }
}
const freshOf = w => { const p = freshProfile(w.d, false); return { top: atZ(p, TZ), base: atZ(p, BZ) }; };
// from: the bar under the map; what is above it may then change height: the map stays where it is on the screen
function pickDay(w, from) {
  const html = document.documentElement, at = from?.getBoundingClientRect().top; if (from) html.style.overflowAnchor = 'none'; stopPlay(); S.dayKey = w.key; S.day = w.d; paintTable(); renderRunsToday();
  if ((S.snowMode === 'fresh' || S.snowMode === 'depth') && document.querySelector('#tl-control .day')) paintDay();
  fitHero(); if (!from) return;
  scrollBy({ top: from.getBoundingClientRect().top - at, behavior: 'instant' }); requestAnimationFrame(() => requestAnimationFrame(() => { html.style.overflowAnchor = ''; }));
}
// The 14 days of fresh snow: our own forecast for seven days, then the chance of 5 cm or more (two-weeks.js). Always per day and new snow; the bar under the map has the other views.
function paintStrip() {
  const el = $('fc-days'); if (!el || !S.fresh) return;
  $('fc-hint').textContent = L('Neige fraîche en cm : en haut, puis au village', 'Fresh snow in cm: top, then village');
  const vals = S.days.slice(0, OWN_DAYS).map(freshOf), scale = Math.max(20, ...vals.map(v => v.top)), left = el.querySelector('.days')?.scrollLeft || 0;
  el.innerHTML = `<div class="days" role="group" aria-label="${L('Jours', 'Days')}">${S.days.slice(0, TO).map((w, i) => {
    const v = vals[i], k = v && dayWeather(w);
    if (!v) return `<div class="day far${w.d === TREND_FROM ? ' first-trend' : ''}" data-far="${w.d - TREND_FROM}" data-trend="${L('chances d’au moins {0} cm de neige fraîche', 'chance of {0} cm or more of fresh snow', DAY_CM)}" title="${dayName(w, true)}"><span class="dw">${wd(w)}</span><span class="dn">${dn(w)}</span><svg class="wx" viewBox="0 0 16 16" aria-hidden="true"></svg><span class="bar"><i></i></span><span class="hi"></span><span class="lo"></span></div>`;
    return `<button type="button" class="day${w.d > 5 ? ' unsure' : ''}" data-d="${w.d}" aria-controls="fc-day" title="${dayName(w, true)}${k ? ` · ${WX_NAME(k)}` : ''}" aria-label="${dayName(w, true)}${k ? `, ${WX_NAME(k)}` : ''}, ${L('{0} cm de neige fraîche en haut, {1} cm au village', '{0} cm of fresh snow at the top, {1} cm in the village', cm0(v.top), cm0(v.base))}">
      <span class="dw">${wd(w)}</span><span class="dn">${dn(w)}</span>${k ? `<svg class="wx" viewBox="0 0 16 16" aria-hidden="true">${WX_ICON[k]}</svg>` : '<span class="wx"></span>'}
      <span class="bar"><i style="--h:${Math.min(100, (v.top / scale) * 100).toFixed(0)}%"></i></span>
      <span class="hi${v.top < 0.5 ? ' zero' : ''}">${cm0(v.top)}</span><span class="lo">${cm0(v.base)}</span></button>`;
  }).join('')}</div>`;
  el.firstChild.scrollLeft = left;
  el.querySelectorAll('button.day').forEach(b => b.onclick = () => pickDay(S.days[+b.dataset.d]));
  paintTotals();
}
// the word 'estimate' leads to today's test of the estimates, whose sentence is under Details (owner, 31 Dec 2026)
function linkTest() {
  { const s = tab('nt-hs-s'), h = document.querySelector('#sum-more .method a[href]')?.href; if (h && s && !s.firstElementChild && s.textContent === L('estimation', 'estimate')) s.replaceChildren(Object.assign(document.createElement('a'), { href: h, textContent: s.textContent })); }
  const el = $('now-hs-hint'), href = document.querySelector('#sum-more .method a[href]')?.href, [first, ...rest] = el.textContent.split('\n'), i = first.lastIndexOf(', '); if (!href || i < 0 || first !== L('village / en haut, estimation', 'village / top, estimate')) return;
  el.replaceChildren(first.slice(0, i + 2), Object.assign(document.createElement('a'), { href, textContent: first.slice(i + 2) }), rest.length ? `\n${rest.join('\n')}` : '');
}
function renderBulletin() {
  if (!S.fc || !S.days) return;
  paintStrip(); paintTable();
  try {
    S.digest = B.buildDigest({ now: S.now, cons: S.cons, days: S.days, freshAt: (z, d) => atZ(freshProfile(d, false), z), interp: atZ, ens: S.ensStats, pack: S.pack, obsHs: latestDepth(), peak: S.peak, sea: seaTop });
  } catch (e) { console.error('bulletin', e); return; }
  try { $('fc-say').innerHTML = writeOutlook(S.digest, getLang()); } catch (e) { console.error('outlook', e); }
  renderResort(); fitHero();
}

// ---------- renderers ----------
// Yesterday's forecast against the measurement, one quiet line under the method line: the last 24 hours at the
// automatic station as the models forecast them the day before (same weights and bias correction as the page's own
// forecast, at the station's height): temperature range, then fresh snow when the snow observer reported it in that
// window, else precipitation when either side has 1 mm or more. Hidden when fewer than 18 of the 24 hours can be compared.
function renderYesterday() {
  const el = $('yday'); if (!el) return; el.hidden = true;
  if (!S.prev || !S.obs || !S.calib) return;
  const w = (id, _l, k) => S.calib.weight(id, 1, k);
  const at = z => new Map(D.consensus(S.prev, z, w, S.now).filter(d => d.n).map(d => [d.time, d]));
  const fa = at(SITE.auto.elev), withT = S.obs.filter(o => o.t !== null && o.t !== undefined && fa.has(o.time));
  if (!withT.length) return;
  const end = withT.at(-1).time, hrs = withT.filter(o => o.time > end - 24 * HOUR);
  if (hrs.length < 18) return;
  const ft = hrs.map(o => fa.get(o.time).t), mt = hrs.map(o => o.t), r0 = v => fmt(Math.round(v), 0);
  let txt = L('Dernières 24 h, {0} ({1}) : de {2} à {3} °C prévus la veille, de {4} à {5} °C mesurés.', 'Last 24 h at {0} ({1}), as forecast the day before: {2} to {3} °C; measured: {4} to {5} °C.',
    SITE.auto.short, zm(SITE.auto.elev), r0(Math.min(...ft)), r0(Math.max(...ft)), r0(Math.min(...mt)), r0(Math.max(...mt)));
  const mm = v => fmt(v, v < 10 ? 1 : 0);
  const hn = S.obsC && [...S.obsC].reverse().find(o => o.hn !== null && o.hn !== undefined && o.time > end - 30 * HOUR);
  const fn = hn && at(SITE.nivo.elev), fnH = fn ? [...fn.values()].filter(d => d.time > hn.time - 24 * HOUR && d.time <= hn.time) : [];
  if (fnH.length >= 22) txt += ' ' + L('Neige fraîche : {0} cm prévus, {1} cm mesurés ({2}).', 'Fresh snow forecast {0} cm; measured {1} cm ({2}).', fmt(fnH.reduce((a, d) => a + (d.cm || 0), 0), 0), fmt(hn.hn, 0), SITE.nivo.name);
  else {
    const rr = hrs.filter(o => o.rr !== null && o.rr !== undefined);
    if (rr.length >= 18) {
      const pf = rr.reduce((a, o) => a + (fa.get(o.time).p || 0), 0), pm = rr.reduce((a, o) => a + o.rr, 0);
      if (Math.max(pf, pm) >= 1) txt += ' ' + L('Précipitations : {0} mm prévus, {1} mm mesurés.', 'Precipitation forecast {0} mm; measured {1} mm.', mm(pf), mm(pm));
    }
  }
  el.textContent = txt; el.hidden = false;
}
// the same figures on phones, village and top in two columns: the table of baked-now.mjs
const tab = id => $(id) || document.createElement('i'); // a copy of the page from before the table
const unit = (v, u) => `${v}<small>${u}</small>`;
function row(id, base, top, sub) { [['b', base], ['t', top]].forEach(([k, v]) => { tab(`nt-${id}-${k}`).innerHTML = v; }); tab(`nt-${id}-s`).textContent = sub; }
function renderNow() {
  renderYesterday();
  const c = S.cons[BZ]; if (!c) return;
  const i = c.findIndex(d => d.time >= S.now - HOUR / 2); const d = c[Math.max(0, i)];
  const sum = S.cons[TZ][Math.max(0, i)];
  // condition from the best km-scale model available now
  const pick = ['meteofrance_arome_france_hd', 'meteoswiss_icon_seamless', 'icon_d2'].map(id => S.fc.series[id]).find(s => s && s.weather_code && s.weather_code[i] !== null);
  const code = pick ? pick.weather_code[i] : null;
  $('now-main').hidden = false;
  $('now-temp').textContent = `${fmt(d.t, 0)} °C`;
  // when the page last fetched the forecasts (refreshed every 30 minutes while it is open), in the Alps' time
  const upd = $('now-updated'); upd.classList.remove('late'); upd.textContent = L('Mis à jour à {0}', 'Updated at {0}',
    new Intl.DateTimeFormat(locale(), { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Paris' }).format(new Date(S.now)));
  $('now-cond').textContent = code !== null ? wmoText(code) : '';
  row('now', unit(fmt(d.t, 0), '°C'), sum ? unit(fmt(sum.t, 0), '°C') : '–', code !== null ? wmoText(code) : '');
  $('now-where').textContent = `${SITE.base.name}, ${zm(BZ)} · ${L('prévision', 'forecast')}`;
  $('now-summit-label').textContent = `${SITE.top.name} ${zm(TZ)}`;
  // Snow on the ground: Le Corbier's own observation when there is a recent one (ski season),
  // otherwise the automatic station at Saint-Jean-d'Arves (4 km, same elevation)
  const recent = o => o && Date.now() - o.time < 4 * 24 * HOUR;
  const lastObs = latestDepth(), g = S.pack && S.pack.at(S.now), r5 = z => { const v = atZ(g, z); return fmt(v < 10 ? v : Math.round(v / 5) * 5, 0); };
  // the bulletin's own figures, village and top, then what the stations near the village measured
  const keep = !g && hasBaked(); // no estimate yet, or none today: the last known one stays
  if (keep) { if (S.packTried) $('now-hs-hint').textContent = L('estimation du {0}', 'estimate of {0}', dayTime(BAKED)); }
  else if (g) $('now-hs').innerHTML = `${r5(BZ)}<i>/</i>${r5(TZ)}<small>cm</small>`;
  else if (!S.packTried && !S.hsLate) $('now-hs').textContent = '…'; // not a far station's reading for a moment
  else $('now-hs').innerHTML = lastObs ? `${fmt(lastObs.cm, 0)}<small>cm</small>` : '–';
  const high = (s, n) => (s.elev ? `${n}, ${fmt(s.elev, 0)} m` : n); // a station named after the village can stand 900 m above it
  const last = rows => (rows ? [...rows].reverse().find(o => o.hs !== null && o.hs !== undefined && recent(o)) : null), seen = [[SITE.nivo, last(S.obsC)], [SITE.auto, last(S.obs)]].filter((x, i, a) => x[1] && !(i && a[0][1] && x[0].name === a[0][0].name));
  // one station here: the resort's own, unless it stands more than 300 m above or below the village and the other does not; the other opens with the details
  const told = seen.map(([s, o]) => [Math.abs((s.elev ?? BZ) - BZ) > 300 ? 1 : 0, L('{1} cm mesurés ({0}), {2}', 'measured at {0}: {1} cm, {2}', high(s, s.name), fmt(o.hs, 0), ago(o.time))]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
  $('now-other').hidden = keep || !g || !told[1]; $('now-other').textContent = told[1] ? `${told[1][0].toUpperCase()}${told[1].slice(1)}.` : '';
  if (keep) ;
  else if (g) { $('now-hs-hint').textContent = [S.pack.fit?.stations.length === 0 ? L('village / en haut, modèle seul, aucun poste proche', 'village / top, model only, no station nearby') : L('village / en haut, estimation', 'village / top, estimate'), ...told.slice(0, 1)].join('\n'); linkTest(); }
  else $('now-hs-hint').textContent = !lastObs || (!S.packTried && !S.hsLate) ? '' : lastObs.corbier
    ? `${high(SITE.nivo, SITE.nivo.name)} · ${ago(lastObs.time)}${lastObs.hn ? (L(' · +{0} cm en 24 h', ' · +{0} cm in 24 h', fmt(lastObs.hn, 0))) : ''}`
    : (L('{0} · {1} ({2} : relevés en saison)', '{0} · {1} ({2}: in season only)', high(SITE.auto, SITE.auto.short), ago(lastObs.time), SITE.nivo.name));
  { const note = tab('nt-hs-n'); // phones
    if (keep) { if (S.packTried) tab('nt-hs-s').textContent = $('now-hs-hint').textContent; }
    else {
      const wait = !S.packTried && !S.hsLate;
      if (g) row('hs', unit(r5(BZ), 'cm'), unit(r5(TZ), 'cm'), S.pack.fit?.stations.length === 0 ? L('modèle seul, aucun poste proche', 'model only, no station nearby') : L('estimation', 'estimate'));
      else row('hs', wait ? '…' : '–', wait ? '…' : '–', '');
      const say = g ? told[0] : lastObs && !wait ? `${unit(fmt(lastObs.cm, 0), ' cm')} · ${$('now-hs-hint').textContent}`.replace(/<[^>]+>/g, '') : '';
      note.hidden = !say; (note.firstElementChild || note).textContent = say ? say[0].toUpperCase() + say.slice(1) : ''; linkTest();
    } }
  $('now-line').innerHTML = d.line !== null ? `${fmt(Math.round(d.line / 50) * 50)}<small>m</small>` : '–';
  $('now-line-hint').textContent = d.lineMin !== null ? L('en ce moment ; {0} à {1} m selon les modèles', 'now; {0} to {1} m depending on the model', fmt(Math.round(d.lineMin / 50) * 50), fmt(Math.round(d.lineMax / 50) * 50)) : '';
  tab('nt-line-t').innerHTML = $('now-line').innerHTML; tab('nt-line-s').textContent = $('now-line-hint').textContent;
  // the strongest gust at the top in the ski hours of the next ski day, the figure written in the page by baked-now.mjs (skiDays): the wind of the moment in the village stands under it
  const hrs = S.days ? S.days.map(w => [w, S.cons[TZ].filter(x => x.n && x.time > w.from && x.time <= w.end && parisHour(x.time) >= SKI_FROM && parisHour(x.time) <= SKI_TO)]).find(x => x[1].length >= 3) : null, pk = hrs ? peakGust(S.peak, hrs[1]) : null;
  const here = d.wind === null ? '' : L('au village : {0} km/h, rafales {1} km/h{2}', 'in the village: {0} km/h, gusts {1} km/h{2}', fmt(d.wind, 0), fmt(d.gust, 0), d.dir === null ? '' : ` (${dirName(d.dir)})`);
  if (pk !== null || S.peak !== undefined || !hasBaked()) { // the gusts at the top come on their own: until then the figure written in the page stays
    const v = pk === null ? null : Math.round(pk / 5) * 5; $('now-wind').className = `value num${v >= STRONG ? ' warn-n' : ''}`;
    $('now-wind').innerHTML = v !== null ? L('{0}<small>km/h</small>', '{0}<small>km/h</small>', fmt(v, 0)) : d.wind !== null ? L('{0}<small>km/h</small>', '{0}<small>km/h</small>', fmt(d.wind, 0)) : '–';
    $('now-wind-hint').textContent = v === null ? (here && `${L('en ce moment', 'now')} · ${here}`) : [L('rafales en haut, {0}', 'gusts at the top, {0}', new Intl.DateTimeFormat(locale(), { weekday: 'long', timeZone: 'UTC' }).format(new Date(hrs[0].label))), here && `${L('en ce moment', 'now')} ${here}`].filter(Boolean).join('\n');
    const low = hrs ? Math.max(...hrs[1].map(x => S.cons[BZ].find(y => y.time === x.time)?.gust || 0)) : d.gust, k5 = x => (x === null ? '–' : unit(fmt(Math.round(x / 5) * 5, 0), 'km/h'));
    row('wind', k5(low), k5(v), hrs ? new Intl.DateTimeFormat(locale(), { weekday: 'long', timeZone: 'UTC' }).format(new Date(hrs[0].label)) : ''); tab('nt-wind-t').className = `num${v >= STRONG ? ' warn-n' : ''}`;
    tab('now-here').hidden = !here; tab('now-here').textContent = here ? L('Vent en ce moment {0}.', 'Wind now {0}.', here) : '';
  }
  $('now-summit').textContent = sum ? `${fmt(sum.t, 0)} °C` : '–';
  const lastTC = S.obsC ? [...S.obsC].reverse().find(o => o.t !== null && o.t !== undefined) : null;
  const lastTJ = S.obs ? [...S.obs].reverse().find(o => o.t !== null && o.t !== undefined) : null;
  const lastT = recent(lastTC) && (!lastTJ || lastTC.time >= lastTJ.time - 6 * HOUR) ? { ...lastTC, where: P(SITE.nivo.at) } : (lastTJ ? { ...lastTJ, where: P(SITE.auto.at) } : null);
  $('now-foot').textContent = lastT ? `${t('now.observed')}${getLang() === 'fr' ? ' :' : ':'} ${fmt(lastT.t, 1)} °C ${lastT.where} (${ago(lastT.time)}). ${L('Prévision établie avec {0} modèles météo.', 'Forecast made from {0} weather models.', Object.keys(S.fc.series).length)}` : '';
  const ev = nextSnowEvent(), note = $('next-snow-note'); note.hidden = true;
  if (ev) {
    const kind = eventKind((ev.t0 - S.now) / HOUR, (ev.t1 - S.now) / HOUR), amt = v => { const r = kind === null ? null : snowRange(v, kind); return `<b>${fmt(v, 0)}\u00a0cm</b>${r ? ` (${fmt(r[0], 0)}–${fmt(r[1], 0)})` : ''}`; };
    const same = parisDay(ev.t0) === parisDay(ev.t1), at = o => new Intl.DateTimeFormat(locale(), { timeZone: 'Europe/Paris', ...o }).format(new Date(ev.t1));
    $('next-snow-v').textContent = parisDay(ev.t0) === parisDay(S.now) ? L('auj. {0}', 'Today {0}', new Intl.DateTimeFormat(locale(), { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Paris' }).format(new Date(ev.t0)))
      : new Intl.DateTimeFormat(locale(), { weekday: 'short', hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Paris' }).format(new Date(ev.t0));
    $('next-snow-t1').textContent = ev.open ? L('jusqu’à {0} au moins', 'until {0} at least', at({ weekday: 'long', day: 'numeric' }))
      : same ? L('jusqu’à {0}', 'until {0}', at({ hour: '2-digit', minute: '2-digit' })) : L('jusqu’à {0}', 'until {0}', dayTime(ev.t1));
    $('next-snow-t2').innerHTML = L('≈ {0} en haut, ≈ {1} au village', '≈ {0} at the top, ≈ {1} in the village', amt(ev.top), amt(ev.base)).replaceAll('≈ ', '≈\u00a0').replace(', ≈', '<br>≈')
      + (ev.before >= 1 ? ` · ${L('d’ici là, {0} cm environ en haut', 'until then, about {0} cm at the top', fmt(ev.before, 0))}` : '');
    { const two = v => { const r = kind === null ? null : snowRange(v, kind); return `${unit(fmt(v, 0), 'cm')}${r ? `<em>${fmt(r[0], 0)}–${fmt(r[1], 0)}</em>` : ''}`; };
      row('next', two(ev.base), two(ev.top), `${$('next-snow-v').textContent} ${$('next-snow-t1').textContent}${ev.before >= 1 ? ` · ${L('d’ici là, {0} cm environ en haut', 'until then, about {0} cm at the top', fmt(ev.before, 0))}` : ''}`); }
    if (kind !== null) { note.hidden = false; note.textContent = L('Prochaine neige, entre parenthèses : fourchette fiable 8 fois sur 10.', 'Next snowfall, in brackets: the range that holds 8 times in 10.'); }
  } else { $('next-snow-v').innerHTML = '0<small>cm</small>'; $('next-snow-t1').textContent = t('now.none7d'); $('next-snow-t2').textContent = ''; row('next', unit(0, 'cm'), unit(0, 'cm'), t('now.none7d')); }
}

// Resort report (baked hourly from the resort's Lumiplan bulletin): avalanche danger and open runs
// data sources named in the texts: the observation providers of the snow stations, the terrain model of the map
const OBS_SRC = () => [...new Set(SITE.snowStations.map(s => P(D.srcName(s))))].join(', ');
const TERRAIN = COUNTRY === 'FR' ? 'IGN' : 'Mapterhorn';
const AVA_URL = SITE.ava.url;
// Avalanche bulletin read directly from a national service's open feed (data/avalanche.json, scripts/update-avalanche.mjs)
// when the village names its warning region (`ava.region`, outside France); Swiss sublevels shown as 2−, 2, 2+
const AVA_FEED = {
  slf: {
    title: () => L('Bulletin d’avalanches de l’Institut WSL pour l’étude de la neige et des avalanches SLF, {0}, publié chaque jour à 17 h (et 8 h en hiver)', 'Avalanche bulletin of the WSL Institute for Snow and Avalanche Research SLF, {0}, issued daily at 5 pm (and 8 am in winter)', P(SITE.ava)),
  },
  // EAWS members (Austrian Lawinenwarndienste), the service named in the village's `ava.service`
  eaws: {
    title: () => L('Bulletin d’avalanches du {0} (format européen EAWS), {1}, publié chaque jour vers 17 h pour le lendemain', 'Avalanche bulletin of the {0} (European EAWS format), {1}, issued daily around 5 pm for the next day', SITE.ava.service, P(SITE.ava)),
  },
};
// no level to show: the way to the official bulletin, said as such
function avaLink(box, title, more = '') {
  $('ava').className = 'ava'; $('ava-n').textContent = '–'; $('resort-t1').textContent = L('Risque d’avalanche : voir le bulletin officiel', 'Avalanche danger: see the official bulletin');
  $('resort-t2').textContent = [L('Niveau non disponible ici', 'Level not available here'), avaWho(L, P, SITE.ava), more].filter(Boolean).join(' · ');
  box.href = SITE.ava.url; box.title = title; box.hidden = false; fitHero();
}
// the level is today's: said again when much snow is on its way
const avaRise = () => { const ev = S.fc && S.cons && S.days ? nextSnowEvent() : null; return ev && ev.top >= 20 ? L('peut monter avec la neige prévue', 'can rise with the snow forecast') : ''; };
function renderAvaFeed(box) {
  const a = S.ava?.regions?.[SITE.ava.region], F = AVA_FEED[SITE.ava.provider];
  if (F && !avaOpen(SITE.ava.region)) { // no open licence: the way to the bulletin, without the level
    avaLink(box, F.title()); return;
  }
  if (S.ava === undefined || (S.ava === null && hasBaked())) return; // not read yet, or no answer: the level written in the page stays
  if (!a || !F || (a.validTo && Date.parse(a.validTo) < Date.now() - 12 * HOUR)) { avaLink(box, F ? F.title() : ''); return; }
  const x = avaText(L, zm, a);
  $('ava').className = `ava l${x.top}`; $('ava-n').textContent = x.badge; $('resort-t1').textContent = x.title;
  $('resort-t2').textContent = [avaOff(L), avaSource(L, P, SITE.ava), a.validTo ? L('valable jusqu’à {0}', 'valid until {0}', dayTime(Date.parse(a.validTo))) : '', avaRise()].filter(Boolean).join(' · ');
  box.href = SITE.ava.url; box.title = F.title();
  box.hidden = false; fitHero();
}
function renderResort() {
  const R = S.resort, box = $('resort'); if (!box) return;
  if (SITE.ava?.region) { renderAvaFeed(box); return; }
  if (SITE.avaMassif && (R === undefined || (R === null && hasBaked()))) return;
  const title = L('Bulletin d’estimation du risque d’avalanche (BERA) de Météo-France, {0}, publié chaque jour à 16 h pour le lendemain', 'Météo-France avalanche bulletin (BERA), {0}, issued daily at 4 pm for the next day', P(SITE.ava));
  // a level read more than a day ago is no longer today's
  const lvl = SITE.avaMassif && R?.stations && Date.now() - Date.parse(R.fetched) < 24 * HOUR ? R.stations.map(s => s.avalancheLevel).find(v => v) : null;
  if (!lvl) { avaLink(box, title); return; }
  $('ava').className = `ava l${lvl}`; $('ava-n').textContent = lvl;
  $('resort-t1').textContent = avaText(L, zm, { level: lvl }).title;
  // The resort's snow depths are not shown: they carry no measurement time and no documented site (Lumiplan feed),
  // so they would contradict the dated Météo-France measurement above. Only the danger level and open runs are kept.
  const pv = S.open ? [] : SITE.report || SITE.feedRuns || SITE.domain === SITE.id ? Object.values(R.pistes || {}) : []; const open = pv.reduce((a, p) => a + p.open, 0), tot = pv.reduce((a, p) => a + p.total, 0);
  $('resort-t2').textContent = [avaOff(L), avaSource(L, P, SITE.ava), L('lu {0}', 'read {0}', dayTime(Date.parse(R.fetched))), avaRise(), tot ? (L('{0}/{1} pistes ouvertes', '{0}/{1} runs open', open, tot)) : ''].filter(Boolean).join(' · ');
  // the card opens Météo-France's page for the massif, with its avalanche bulletin (BERA, issued daily at 16 h)
  box.href = AVA_URL;
  box.title = title;
  box.hidden = false; fitHero();
}

// The exact terms of a section, under its plain first sentence: one closed "Details" line per section.
function how(id, ...parts) {
  const lead = document.querySelector(`#${id} > .lead, #${id} > details > .lead`) || document.querySelector(`#${id} > .sh`); if (!lead) return;
  let d = document.querySelector(`#${id} > .how, #${id} > details > .how`);
  if (!d) { d = document.createElement('details'); d.className = 'how'; d.append(document.createElement('summary'), document.createElement('div')); lead.after(d); }
  d.firstChild.textContent = L('Détails', 'Details');
  d.lastChild.replaceChildren(...parts.filter(Boolean).map(s => { const p = document.createElement('p'); p.textContent = s.trim(); return p; }));
}

// The gusts at the top come on their own: the page does not wait for them
function loadPeak() {
  const done = p => { S.peak = p || null; if (S.fc && S.days) { renderNow(); if (p) { renderKpis48(); renderBulletin(); } } };
  fetchSummitGust(SITE.top).then(done).catch(e => { console.warn('summit wind', e); done(null); });
}

// What the share picture shows (share.js asks for it): the figures of this page, or nothing before they are there
document.addEventListener('share-data', e => {
  const g = S.pack?.at(S.now); if (!g || !S.days || !S.fresh) return;
  const r5 = z => { const v = atZ(g, z); return fmt(v < 10 ? v : Math.round(v / 5) * 5, 0); }, day = o => new Intl.DateTimeFormat(locale(), { timeZone: 'Europe/Paris', ...o });
  const depth = `${r5(BZ)} / ${r5(TZ)} cm`;
  Object.assign(e.detail, { name: SITE.name, img: new URL(`../img/share/${SITE.domain}.jpg`, import.meta.url).href, file: `pistemeter-${SITE.id}-${new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Paris' }).format(new Date(S.now))}.jpg`,
    when: day({ weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' }).format(new Date(S.now)), depthLabel: t('now.snowDepth'), depth,
    depthHint: S.pack.fit?.stations.length === 0 ? L('village / en haut, modèle seul, aucun poste proche', 'village / top, model only, no station nearby') : L('village / en haut, estimation', 'village / top, estimate'),
    freshLabel: L('Neige fraîche prévue à {0}, en cm', 'Fresh snow forecast at {0}, in cm', zm(TZ)), credit: L('Carte © OpenStreetMap · météo Open-Meteo.com', 'Map © OpenStreetMap · weather Open-Meteo.com'),
    days: S.days.slice(0, 7).map((w, d) => { const cm = atZ(freshProfile(d, false), TZ) || 0; return { cm, txt: fmt(cm, 0), day: day({ weekday: 'short' }).format(new Date(w.morning)) }; }),
    alt: `${SITE.name}: ${t('now.snowDepth')} ${depth}` });
});

function renderKpis48() {
  const a = totalsBetween(BZ, S.now, S.now + 24 * HOUR), b = totalsBetween(BZ, S.now, S.now + 48 * HOUR), c = totalsBetween(TZ, S.now, S.now + 48 * HOUR);
  const fut = S.cons[BZ].filter(d => d.time > S.now && d.time <= S.now + 48 * HOUR && d.n);
  const lines = fut.map(d => d.line).filter(v => v !== null);
  const pk = peakGust(S.peak, fut), gust = pk ?? Math.max(...fut.map(d => d.gust || 0));
  const k = (label, value, unit, hint) => `<div class="kpi"><div class="label">${label}</div><div class="value num">${value}<small>${unit}</small></div><div class="hint">${hint}</div></div>`;
  // rain on top of the snow, in mm; the water content of the snow stays out (« snow 2 mm » next to « 1 cm » misleads)
  const split = v => v.mm >= 0.5 ? `<span class="ph"><i style="background:${COLORS.rain}"></i>${L('et {0} mm de pluie', 'and {0} mm of rain', fmt(v.mm, 0))}</span>` : '';
  const rg = (v, d) => { const r = snowRange(v.cm, d); return r ? `<span class="rg">${L('8 fois sur 10 : {0} cm', '8 times in 10: {0} cm', `${fmt(r[0], 0)}–${fmt(r[1], 0)}`)}</span>` : ''; };
  const fs = (h, z) => `${L('Neige fraîche', 'Fresh snow')} ${h} h · ${zm(z)}`;
  $('kpis-48').innerHTML =
    k(fs(24, BZ), fmt(a.cm, 0), 'cm', rg(a, 0) + split(a)) +
    k(fs(48, BZ), fmt(b.cm, 0), 'cm', rg(b, '2d') + split(b)) +
    k(fs(48, TZ), fmt(c.cm, 0), 'cm', rg(c, '2d') + split(c)) +
    k(L('Limite pluie-neige 48 h', 'Rain–snow line 48 h'), lines.length ? `${fmt(Math.round(Math.min(...lines) / 50) * 50)}–${fmt(Math.round(Math.max(...lines) / 50) * 50)}` : '–', 'm', `${pk === null ? L('Rafales max au village en 48 h', 'Max gusts in the village in 48 h') : L('Rafales max en haut en 48 h', 'Max gusts at the top in 48 h')} ${L('{0} km/h', '{0} km/h', fmt(Math.round(gust / 5) * 5, 0))}`);
}

function render48() {
  how('h48', L('Zone grisée : écart entre les {0} modèles météo. Bandes sombres : nuit.', 'Shaded: range of the {0} weather models. Dark bands: night.', Object.keys(S.fc.series).length), S.verif ? t('h48.how') : verifMethods().replace(/<[^>]+>/g, ''), t('alt.how'));
  C.legend('leg-48', [{ color: COLORS.consensus, label: zm(BZ) }, { color: '#9dc8f7', label: zm(TZ) }, ...(LZ === BZ ? [] : [{ color: '#2370cd', label: zm(LZ) }]), { color: COLORS.snow, label: t('leg.snow'), shape: 'sq' }, { color: COLORS.rain, label: t('leg.rain'), shape: 'sq' }, { color: COLORS.obs, label: L('Mesuré ({0}, {1})', 'Measured ({0}, {1})', SITE.auto.short, zm(SITE.auto.elev)), shape: 'dot' }]);
  C.meteogram('chart-48', { base: S.cons[BZ], top: S.cons[TZ], low: S.cons[LZ], z: { base: BZ, top: TZ, low: LZ }, names: { base: SITE.base.name, top: SITE.top.short }, now: S.now, obs: S.obs, more: S.more48 });
  const b = $('more-48'); b.hidden = false; b.setAttribute('aria-expanded', String(!!S.more48)); b.textContent = S.more48 ? L('Moins de courbes', 'Fewer charts') : L('Plus de courbes : limite pluie-neige, vent, nuages', 'More charts: rain–snow line, wind, clouds');
  b.onclick = () => { S.more48 = !S.more48; render48(); };
  renderAltitude();
}

function renderAltitude() {
  const seg = $('alt-horizon');
  const hs = [24, 48, 72, 168];
  seg.innerHTML = hs.map(h => `<button type="button" data-h="${h}" aria-pressed="${h === S.horizon}">${h === 168 ? (L('7 j', '7 d')) : h + ' h'}</button>`).join('');
  seg.querySelectorAll('button').forEach(b => b.onclick = () => { S.horizon = +b.dataset.h; renderAltitude(); });
  const t1 = S.horizon === 168 ? weekEnd() : S.now + S.horizon * HOUR;
  const rows = SITE.levels.map(lv => {
    const z = lv.z; const per = D.snowTotals(S.fc, z, S.now, t1);
    const complete = Object.entries(per).filter(([, v]) => v.complete);
    const vals = complete.map(([, v]) => v.cm);
    return { z, short: P(lv), cons: totalsBetween(z, S.now, t1).cm, min: vals.length ? Math.min(...vals) : null, max: vals.length ? Math.max(...vals) : null, models: Object.fromEntries(complete.map(([id, v]) => [id, v.cm])) };
  });
  C.altitudeChart('chart-alt', rows);
}

async function render15() {
  try {
    if (!S.ens) {
      S.ens = await D.fetchEnsemble('ecmwf_ifs025_ensemble', 15);
    }
    const bias = ms => { const ld = Math.max(0, Math.floor((ms - S.now) / (24 * HOUR))); return S.calib.tBias('ecmwf_ifs', ld, new Date(ms).getUTCHours()); };
    const raw = D.ensembleStats(S.ens, BZ, bias);
    S.ensStats = S.fresh ? twoWeeks(raw, S.days, d => atZ(freshProfile(d, false), BZ)) : raw;
    const high = D.ensembleStats(S.ens, TZ, bias);
    S.week2 = S.days ? { base: secondWeek(raw, S.days), top: secondWeek(high, S.days), pBase: dayChances(raw, S.days, BZ), pTop: dayChances(high, S.days, TZ) } : null;
    if (S.week2) S.week2.wx = dayIcons(S.ens, S.days, S.week2.pTop); paintTotals();
    const st = S.ensStats;
    const k = (label, value, unit, hint) => `<div class="kpi"><div class="label">${label}</div><div class="value num">${value}<small>${unit}</small></div><div class="hint">${hint}</div></div>`;
    // 51 scenarios cannot tell 97 from 100 %: the ends of the scale are given as "over 95" and "under 5"
    const chance = p => [p > 0.95 ? '> 95' : p < 0.05 ? '< 5' : fmt(p * 100, 0), '%'];
    const likely = q => L('au village, sans doute {0} à {1} cm', 'in the village, probably {0} to {1} cm', fmt(q.p10, 0), fmt(q.p90, 0));
    const p10 = st.prob(7, 10), p30 = st.prob(14, 30), last = st.cq[Math.min(13, st.cq.length - 1)]; // two weeks, as in the bulletin
    $('kpis-15').innerHTML =
      k(L('Chances d’au moins 10 cm en 7 jours', 'Chance of at least 10 cm in 7 days'), ...chance(p10), '') +
      k(L('Chances d’au moins 30 cm en 14 jours', 'Chance of at least 30 cm in 14 days'), ...chance(p30), '') +
      k(L('Neige attendue en 14 jours', 'Snow expected in 14 days'), fmt(last ? last.p50 : null, 0), 'cm', last ? likely(last) : '');
    const past = observedDaily(7);
    $('d15-daily-sub').textContent = L('Ligne blanche : quantité attendue. En haut : chances d’avoir {0} cm ou plus. Au-delà d’une semaine, nous ne donnons que ces chances : c’est trop loin pour chiffrer la neige de chaque jour.', 'White line: expected amount. On top: chance of {0} cm or more. After a week only that chance: too far ahead for centimetres per day.', DAY_CM);
    C.legend('leg-d15-daily', past.length ? [{ color: COLORS.obs, label: t('leg.obs'), shape: 'sq' }] : []);
    $('more-15').querySelector('summary').textContent = L('Plus de courbes : température, cumul de neige', 'More charts: temperature, accumulated snow');
    $('d15-cum-sub').textContent = L('Plus l’éventail s’ouvre, moins c’est sûr.', 'The wider the fan, the less certain.');
    how('d15', t('d15.lead'), t('d15.how'), L('Quantité attendue : pour les 7 premiers jours, notre prévision, la même qu’en haut de la page ; ensuite, la médiane des 51 scénarios. Fourchette probable des cumuls : elle se vérifie 8 fois sur 10. Elle est tirée de nos propres prévisions pour les 7 premiers jours, puis des scénarios, élargis (test sur 33 prévisions passées et la neige mesurée à la main à plus de 200 postes de mesure).', 'Expected amount: our own forecast, the one of the days at the top of the page, for the first 7 days, then the median of the 51 scenarios. Likely range of the totals: it holds 8 times in 10; learned from our own forecasts for the first 7 days, then from the scenarios, widened (tested on 33 past forecasts and the snow measured by hand at more than 200 stations).'),
      L('Boîte : 25–75 % des scénarios · trait : 10–90 % · ligne blanche : médiane · en haut : probabilité d’au moins 5 cm.', 'Box: 25–75 % of scenarios · whisker: 10–90 % · white line: median · on top: chance of at least 5 cm.'),
      L('Corrigée du biais local de l’IFS. Traits fins : les scénarios un par un ; bande : 10–90 %.', 'Corrected for IFS’s local bias. Thin lines: each scenario; band: 10–90 %.'),
      past.length && (SITE.nivo.name === SITE.auto.name ? L('À gauche, en ambre : neige fraîche mesurée les jours passés ({0}).', 'Left, in amber: fresh snow measured on past days ({0}).', SITE.nivo.name) : L('À gauche, en ambre : neige fraîche mesurée les jours passés ({0} en saison, sinon {1}).', 'Left, in amber: fresh snow measured on past days ({0} in season, otherwise {1}).', SITE.nivo.name, SITE.auto.name)));
    C.legend('leg-d15-temp', [{ color: COLORS.consensus, label: t('leg.median') }, { color: 'rgba(127,212,255,.45)', label: t('leg.p1090'), shape: 'sq' }]);
    C.legend('leg-d15-cum', [{ color: COLORS.snow, label: t('leg.median') }, { color: 'rgba(127,212,255,.5)', label: t('leg.p2575'), shape: 'sq' }, { color: 'rgba(127,212,255,.25)', label: t('leg.p1090'), shape: 'sq' }]);
    C.ensembleDaily('chart-d15-daily', st, S.now, past, S.week2 && { keys: S.days.slice(OWN_DAYS, TO).map(w => w.key), p: S.week2.pBase }, DAY_CM);
    C.ensembleTemp('chart-d15-temp', S.ens, st);
    C.ensembleCum('chart-d15-cum', st);
    renderBulletin();
  } catch (e) { console.error(e); ['chart-d15-daily', 'chart-d15-temp', 'chart-d15-cum'].forEach(id => $(id).innerHTML = `<div class="error">${t('misc.error')}</div>`); }
}

// ---------- models section ----------
let verifMetric = 'snow', cmpVar = 'snow', cmpPinned = null;
// The stations data/verification.json was computed with (the domain's, which a village page may not show as its own)
// and what they lack. Older files without these fields: the page's own stations, fresh-snow reports assumed.
const hasScore = (v, k) => !!v && Object.values(v.scores).some(m => Object.values(m).some(x => x[k] && x[k][0] !== null && x[k][0] !== undefined));
function verifStations() {
  const v = S.verif; const same = (a, b) => String(a.id) === String(b.id);
  const kmTo = s => Math.max(1, Math.round(Math.hypot((SITE.lat - s.lat) * 111.2, (SITE.lon - s.lon) * 111.2 * Math.cos(SITE.lat * Math.PI / 180))));
  const st = v && v.station;
  const auto = st && st.of && st.at && st.lat !== undefined && !same(st, SITE.auto) ? { ...st, km: kmTo(st) } : SITE.auto;
  const sn = v && v.snowStation;
  const nivo = v && v.snowSource && v.snowSource !== 'corbier' ? null : (sn && sn.of && sn.at && !same(sn, SITE.nivo) ? sn : SITE.nivo);
  const ch = (v && v.coldHours) || {};
  // "no snow score" = no model has one: some stations measure the depth but publish no archive of it
  return { auto, nivo, noP: ch.p === 0, noHS: !nivo && !hasScore(v, 's') };
}
function verifLead() {
  const { auto, nivo, noP, noHS } = verifStations();
  const p0 = S.verif.period[0], y0 = +p0.slice(0, 4) - (+p0.slice(4, 6) <= 4 ? 1 : 0), winter = `${y0}-${String(y0 + 1).slice(2)}`; // first cold season scored
  return (nivo
    ? L('Chaque modèle est comparé aux mesures {0} depuis l’hiver 2024-25, échéance par échéance : relevés de neige fraîche {1} ({2}) pour la neige, station automatique {3} ({4}, à {5} km) pour la température et les précipitations.', 'Every model checked against {0} measurements since winter 2024-25, lead time by lead time: fresh-snow observations {6} ({2}) for snow, and the automatic station at {7} ({4}, {5} km away) for temperature and precipitation.', OBS_SRC(), P(nivo.of), zm(nivo.elev), P(auto.of), zm(auto.elev), auto.km, P(nivo.at), auto.name)
    : noHS || noP ? L('Chaque modèle est comparé aux mesures horaires {0} de la station automatique {1} ({2}, à {3} km) depuis l’hiver {5}, échéance par échéance.', 'Every model checked against hourly {0} measurements at the automatic station {4} ({2}, {3} km away) since winter {5}, lead time by lead time.', P(D.srcName(auto)), P(auto.of), zm(auto.elev), auto.km, auto.name, winter)
    : L('Chaque modèle est comparé aux mesures horaires {0} de la station automatique {1} ({2}, à {3} km) depuis l’hiver {5}, échéance par échéance : température, précipitations, et jours de neige d’après les hausses de la hauteur de neige.', 'Every model checked against hourly {0} measurements at the automatic station {4} ({2}, {3} km away) since winter {5}, lead time by lead time: temperature, precipitation, and snow days from rises in snow depth.', P(D.srcName(auto)), P(auto.of), zm(auto.elev), auto.km, auto.name, winter))
    + (noP ? L(' Ce poste ne mesure pas les précipitations : elles n’ont donc ici ni score ni pondération.', ' This station does not measure precipitation: no precipitation score or precipitation weighting here.') : '')
    + (noHS ? L(' Ce poste n’a pas d’archives de hauteur de neige : pas de score pour la neige ici.', ' No archive of snow depth at this station: no snow score here.') : '');
}
let renderModelsHow = () => {};
function renderModels() {
  const v = S.verif;
  $('models-over').textContent = L('Comparés aux mesures', 'Checked against measurements');
  const lead = document.querySelector('[data-i18n="models.lead"]'); if (lead) lead.textContent = v ? L('Chaque modèle météo est comparé à ce qui a vraiment été mesuré près d’ici.', 'Every weather model is compared with what was really measured near here.') : verifMethods().replace(/<[^>]+>/g, '');
  if (!v) { $('verif-table').innerHTML = `<div class="error">${t('misc.error')}</div>`; if (S.fc) renderComparator(); return; } // the comparator needs only the live forecasts
  const p0 = v.period[0], p1 = v.period[1];
  const dd = k => new Intl.DateTimeFormat(locale(), { month: 'short', year: 'numeric' }).format(new Date(Date.UTC(+k.slice(0, 4), +k.slice(4, 6) - 1, 15)));
  const startCold = +p0.slice(4, 6) >= 5 && +p0.slice(4, 6) <= 10 ? `${p0.slice(0, 4)}11` : p0.slice(0, 6);
  $('verif-sub').textContent = L('De novembre à avril, {0} → {1}. J+1 : un jour à l’avance. Cadre blanc : le meilleur.', 'November to April, {0} → {1}. D+1: one day ahead. White frame: the best.', dd(startCold), dd(p1));
  const metrics = [['snow', L('Jours de neige', 'Snow days')], ['precip', L('Jours de pluie/neige', 'Wet days')], ['temp', L('Température', 'Temperature')], ['tempraw', L('Temp. non corrigée', 'Uncorrected temp.')]]
    .filter(([k]) => hasScore(v, { snow: 's', precip: 'p' }[k] || 't')); // no tab for what the station does not measure
  if (!metrics.some(([k]) => k === verifMetric)) verifMetric = metrics[0][0];
  const seg = $('verif-metric');
  seg.innerHTML = metrics.map(([k, l]) => `<button type="button" data-k="${k}" aria-pressed="${k === verifMetric}">${l}</button>`).join('');
  seg.querySelectorAll('button').forEach(b => b.onclick = () => { verifMetric = b.dataset.k; renderModels(); });
  C.verificationTable('verif-table', v, verifMetric);
  const VS = verifStations();
  const notes = {
    snow: (v.snowSource === 'corbier')
      ? (L('Score ETS (0 = hasard, 1 = parfait) pour les jours avec ≥ 5 cm de neige fraîche relevés {0} ({1}), saisons de ski.', 'ETS (0 = chance, 1 = perfect) for days with ≥ 5 cm of fresh snow observed {0} ({1}), ski seasons.', P(VS.nivo.at), zm(VS.nivo.elev)))
      : (L('Score ETS (0 = hasard, 1 = parfait) pour les jours avec ≥ 5 cm de neige fraîche, d’après la hausse de la hauteur de neige {0}.', 'ETS (0 = chance, 1 = perfect) for days with ≥ 5 cm of fresh snow, from rises in snow depth {0}.', P(VS.auto.at))),
    precip: L('Score ETS pour les jours avec ≥ 1 mm de précipitations (06–06 UTC).', 'ETS for days with ≥ 1 mm of precipitation (06–06 UTC).'),
    temp: L('Erreur absolue moyenne horaire (°C) après correction du biais propre à chaque modèle, heure par heure.', 'Mean absolute hourly error (°C) after removing each model’s own bias, hour by hour.'),
    tempraw: L('Erreur absolue moyenne horaire (°C) des sorties brutes, avant correction.', 'Mean absolute hourly error (°C) of the raw output, before correction.'),
  };
  const st = VS.auto;
  const src = verifMetric === 'snow' && v.snowSource === 'corbier' ? '' : (L(' Station automatique {0} ({1}, à {2} km).', ' Automatic station at {3} ({1}, {2} km away).', P(st.of), zm(st.elev), st.km, st.name));
  const plain = {
    snow: L('Aptitude à prévoir les jours à 5 cm ou plus de neige fraîche : de 0 (hasard) à 1 (parfait).', 'Score from 0 (chance) to 1 (perfect) for forecasting the days with at least 5 cm of fresh snow.'),
    precip: L('Aptitude à prévoir les jours de pluie ou de neige : de 0 (hasard) à 1 (parfait).', 'Score from 0 (chance) to 1 (perfect) for forecasting the days with rain or snow.'),
    temp: L('Erreur moyenne en °C : plus elle est faible, mieux c’est.', 'Average error in °C: the smaller, the better.'),
    tempraw: L('Erreur moyenne en °C avant correction : plus elle est faible, mieux c’est.', 'Average error in °C before correction: the smaller, the better.'),
  };
  $('verif-note').textContent = plain[verifMetric] + (L(' Mise à jour : {0}.', ' Updated {1}.', new Date(v.generated).toLocaleDateString('fr-FR'), new Date(v.generated).toLocaleDateString('en-GB')));
  renderModelsHow = () => how('models', verifLead(), notes[verifMetric] + src, cmpHow());
  renderFindings();
  renderComparator();
}

function bestAt(v, leads, getter, better) {
  let best = null;
  for (const id in v.scores) {
    if (id.startsWith('mean')) continue;
    const vals = leads.map(ld => v.scores[id][ld] ? getter(v.scores[id][ld]) : null).filter(x => x !== null && x !== undefined);
    if (vals.length < leads.length) continue;
    const m = vals.reduce((a, b) => a + b, 0) / vals.length;
    if (!best || (better === 'high' ? m > best.v : m < best.v)) best = { id, v: m };
  }
  return best;
}
function renderFindings() {
  const v = S.verif; const name = id => (v.models[id] || [id])[0];
  const sn = s => s.s && s.s[0], pr = s => s.p && s.p[0], te = s => s.t && s.t[0];
  const b01s = bestAt(v, [0, 1], sn, 'high'), b01t = bestAt(v, [0, 1], te, 'low'), b01p = bestAt(v, [0, 1], pr, 'high');
  const b24s = bestAt(v, [2, 3, 4], sn, 'high'), b24t = bestAt(v, [2, 3, 4], te, 'low'), b24p = bestAt(v, [2, 3, 4], pr, 'high');
  const b57t = bestAt(v, [5, 6, 7], te, 'low'), b57p = bestAt(v, [5, 6, 7], pr, 'high');
  const mh = v.scores.mean_hires, mhv = [0, 1].map(n => mh && mh[n] ? sn(mh[n]) : null);
  const mhs = mhv.every(x => x !== null && x !== undefined) ? (mhv[0] + mhv[1]) / 2 : null;
  // the two models with the largest bias, warm or cold
  const biases = Object.entries(v.scores).filter(([id, s]) => !id.startsWith('mean') && s[0] && s[0].t && s[0].t[2] !== null).map(([id, s]) => [id, s[0].t[2]]).sort((a, b) => Math.abs(b[1]) - Math.abs(a[1]));
  const f2 = x => fmt(x, 2), f1 = x => fmt(x, 1), sg = x => (x > 0 ? '+' : '') + f1(x);
  // one sentence per score, left out when the station gives no such score (no snow depth, no precipitation)
  const wet = b => b && L('<b>{0}</b> prévoit le mieux les jours de pluie ou de neige (score {1}).', '<b>{0}</b> is best at forecasting days with rain or snow (score {1}).', name(b.id), f2(b.v));
  const tmp = b => b && L('<b>{0}</b> est le meilleur pour la température ({1} °C d’erreur).', '<b>{0}</b> is best for temperature ({1} °C error).', name(b.id), f1(b.v));
  const snw = b => b && L('<b>{0}</b> est le plus fiable pour la neige (score {1}).', '<b>{0}</b> is the most reliable for snow (score {1}).', name(b.id), f2(b.v));
  const snw01 = b01s && mhs !== null && mhs > b01s.v
    ? L('Pour la neige, <b>la moyenne des modèles les plus fins</b> (score {0}) fait mieux que n’importe quel modèle seul (le meilleur : {1}, {2}).', 'For snow, <b>the average of the finest models</b> (score {0}) does better than any single model (best: {1}, {2}).', f2(mhs), name(b01s.id), f2(b01s.v)) : snw(b01s);
  const items = [
    ['0 – 48 h', [wet(b01p), tmp(b01t), snw01]],
    [L('Dans 2 à 4 jours', 'In 2 to 4 days'), [snw(b24s) || wet(b24p), tmp(b24t)]],
    [L('Dans 5 à 7 jours', 'In 5 to 7 days'), [b57p && L('Tous deviennent moins fiables (meilleur score pour la pluie et la neige : {0}).', 'Every model gets less reliable (best score for rain and snow: {0}).', f2(b57p.v)), tmp(b57t), L('Au-delà, fiez-vous aux probabilités plutôt qu’aux chiffres exacts.', 'Beyond that, look at the chances rather than the exact figures.')]],
    [L('Trop chaud ou trop froid', 'Too warm or too cold'), [biases.length > 1 && L('Les plus gros écarts de température ici : <b>{0}</b> {1} °C et <b>{2}</b> {3} °C (+ : trop chaud, − : trop froid). Le site corrige ces écarts dans les températures affichées.', 'The largest temperature errors here: <b>{0}</b> {1} °C and <b>{2}</b> {3} °C (+ too warm, − too cold). The site corrects them in the temperatures it shows.', name(biases[0][0]), sg(biases[0][1]), name(biases[1][0]), sg(biases[1][1]))]],
  ].map(([h, parts]) => [h, parts.filter(Boolean).join(' ')]).filter(([, txt]) => txt);
  $('findings-title').textContent = L('Ce qu’il faut retenir', 'Key takeaways');
  $('findings-sub').textContent = L('Mis à jour chaque semaine.', 'Updated every week.');
  $('findings').innerHTML = items.map(([h, txt]) => `<li><span class="h">${h}</span>${txt}</li>`).join('');
}

const cmpHow = () => cmpVar === 'snow' || cmpVar === 'precip' ? L('Cumul à {0} sur 7 jours, modèle par modèle. La neige est calculée avec la température propre à chaque modèle, sans correction.', 'Running total at {0} over 7 days, model by model. Snow is computed from each model’s own temperature, uncorrected.', zm(BZ)) : L('À {0}, modèle par modèle, températures corrigées du biais local.', 'At {0}, model by model, bias-corrected temperatures.', zm(BZ));
function renderComparator() {
  const vars = [['snow', t('models.var.snow')], ['precip', t('models.var.precip')], ['temp', t('models.var.temp')], ['snowline', t('models.var.snowline')]];
  const seg = $('cmp-var');
  seg.innerHTML = vars.map(([k, l]) => `<button type="button" data-k="${k}" aria-pressed="${k === cmpVar}">${l}</button>`).join('');
  seg.querySelectorAll('button').forEach(b => b.onclick = () => { cmpVar = b.dataset.k; renderComparator(); });
  const t0 = S.now, t1 = cmpVar === 'snow' || cmpVar === 'precip' ? S.days[OWN_DAYS - 1].end : S.now + 10 * 24 * HOUR; // totals: our own forecast's days only, so that they agree with the tiles
  const idx = S.fc.time.map((tt, i) => [tt, i]).filter(([tt]) => tt >= t0 - 6 * HOUR && tt <= t1);
  const z = BZ;
  const series = MODELS.filter(m => S.fc.series[m.id]).map(m => {
    const s = S.fc.series[m.id]; let acc = 0;
    const values = idx.map(([tt, i]) => {
      const d = D.derivedAt(s, i, z); if (!d) return { time: tt, v: null };
      if (cmpVar === 'temp') return { time: tt, v: d.t };
      if (cmpVar === 'snowline') return { time: tt, v: d.line };
      if (tt <= t0) return { time: tt, v: 0 };
      acc += cmpVar === 'snow' ? (d.cm || 0) : (d.p || 0);
      return { time: tt, v: acc };
    });
    return { id: m.id, short: m.short, color: m.color, values };
  });
  let acc = 0;
  const cons = idx.map(([tt, i]) => { const d = S.cons[BZ][i]; if (!d || !d.n) return { time: tt, v: null };
    if (cmpVar === 'temp') return { time: tt, v: d.t }; if (cmpVar === 'snowline') return { time: tt, v: d.line };
    if (tt <= t0) return { time: tt, v: 0 }; acc += cmpVar === 'snow' ? (d.cm || 0) : (d.p || 0); return { time: tt, v: acc }; });
  const opts = { snow: { unit: 'cm', zeroBased: true, endLabels: true, digits: 0 }, precip: { unit: 'mm', zeroBased: true, endLabels: true, digits: 0 }, temp: { unit: '°C', zeroLine: true, digits: 1 }, snowline: { unit: 'm', digits: 0 } }[cmpVar];
  $('cmp-sub').textContent = cmpVar === 'snow' || cmpVar === 'precip' ? L('Cumul à {0} sur 7 jours, selon chaque modèle.', 'Total at {0} over 7 days, according to each model.', zm(BZ)) : L('À {0}, selon chaque modèle.', 'At {0}, according to each model.', zm(BZ));
  renderModelsHow();
  C.legend('leg-cmp', [{ id: 'consensus', color: COLORS.consensus, label: t('leg.consensus') }, ...MODELS.filter(m => S.fc.series[m.id] && m.color).map(m => ({ id: m.id, color: m.color, label: `${m.short} <span style="color:var(--ink-3)">${C.resText(m.res)}</span>` })), { id: 'extra', color: '#6b7d97', label: 'ICON-2I, ICON-EU' }]);
  // hover a model in the legend to isolate its curve, click to keep it
  const legEl = $('leg-cmp'); legEl.classList.add('interactive');
  legEl.querySelectorAll('.k[data-id]').forEach(k => {
    k.classList.toggle('pinned', k.dataset.id === cmpPinned);
    k.onmouseenter = () => C.highlight('chart-cmp', k.dataset.id);
    k.onmouseleave = () => C.highlight('chart-cmp', cmpPinned);
    k.onclick = () => { cmpPinned = cmpPinned === k.dataset.id ? null : k.dataset.id; legEl.querySelectorAll('.k').forEach(x => x.classList.toggle('pinned', x.dataset.id === cmpPinned)); C.highlight('chart-cmp', cmpPinned); };
  });
  C.comparator('chart-cmp', series, cons, { ...opts, focus: cmpPinned });
}

// ---------- season ----------
let wkVar = 'temp', moVar = 'temp';
async function renderSeason() {
  $('season-over').textContent = L('Semaines 1 – 6 · Mois 1 – 6', 'Weeks 1 – 6 · Months 1 – 6');
  try {
    if (!S.sub) S.sub = await D.fetchSubseasonal();
    if (!S.seas) S.seas = await D.fetchSeasonal();
  } catch (e) { console.error(e); }
  if (S.c3s === null) S.c3s = await D.fetchBaked('seasonal-c3s.json');
  const vdef = {
    temp: { key: 'temperature_2m_anomaly', unit: '°C', pos: '#dc3c3d', neg: '#338ced', name: L('Écart de température', 'Temperature anomaly'), digits: 1, minExt: 1 },
    snow: { key: 'snowfall_anomaly', unit: 'cm', pos: '#dff3ff', neg: '#e76624', name: L('Écart de chutes de neige', 'Snowfall anomaly'), digits: 0, minExt: 5 },
    precip: { key: 'precipitation_anomaly', unit: 'mm', pos: '#338ced', neg: '#e76624', name: L('Écart de précipitations', 'Precipitation anomaly'), digits: 0, minExt: 5 },
  };
  const segs = (el, cur, cb) => { el.innerHTML = [['temp', t('models.var.temp')], ['snow', t('models.var.snow')], ['precip', t('models.var.precip')]].map(([k, l]) => `<button type="button" data-k="${k}" aria-pressed="${k === cur}">${l}</button>`).join(''); el.querySelectorAll('button').forEach(b => b.onclick = () => cb(b.dataset.k)); };
  segs($('weekly-var'), wkVar, k => { wkVar = k; renderSeason(); });
  segs($('monthly-var'), moVar, k => { moVar = k; renderSeason(); });
  if (S.sub && S.sub.weekly) {
    const W = S.sub.weekly; const V = vdef[wkVar];
    const items = W.time.map((tt, i) => ({ tt: tt * 1000, v: W[V.key] ? W[V.key][i] : null })).filter(o => o.v !== null && o.v !== undefined).slice(0, 6).map((o, k) => {
      const d0 = new Date(o.tt), d1 = new Date(o.tt + 6 * 864e5);
      const f = d => new Intl.DateTimeFormat(locale(), { day: 'numeric', month: 'short', timeZone: 'UTC' }).format(d);
      return { label: (L('S', 'W')) + (k + 1), sub: f(d0), title: `${f(d0)} – ${f(d1)}`, v: o.v };
    });
    $('weekly-sub').textContent = L('Une tendance pour toute la région, pas pour la station.', 'A trend for the whole region, not for the resort.');
    C.anomalyBars('chart-weekly', items, { ...V });
  }
  const mo = S.seas && S.seas.monthly;
  if (mo) {
    const V = vdef[moVar];
    const c3sKey = { temp: 't2m', snow: 'sf', precip: 'tp' }[moVar];
    const items = mo.time.map((tt, i) => {
      const d = new Date(tt * 1000);
      const ym = `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`;
      const systems = S.c3s && S.c3s.months && S.c3s.months[ym] && S.c3s.months[ym][c3sKey] ? Object.entries(S.c3s.months[ym][c3sKey]).map(([name, v]) => ({ name, v })) : [];
      return { label: new Intl.DateTimeFormat(locale(), { month: 'short', timeZone: 'UTC' }).format(d), sub: String(d.getUTCFullYear()).slice(2), title: new Intl.DateTimeFormat(locale(), { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(d), v: mo[V.key] ? mo[V.key][i] : null, systems };
    });
    $('monthly-sub').textContent = S.c3s ? L('Barres : centre européen (ECMWF) · points : autres centres météo.', 'Bars: European centre (ECMWF) · dots: other weather centres.') : L('Une tendance pour toute la région, pas pour la station.', 'A trend for the whole region, not for the resort.');
    $('monthly-note').textContent = L('Dans les Alpes, ces tendances se trompent souvent, surtout pour la neige. Prenez-les comme une indication, pas comme une prévision.', 'In the Alps these trends are often wrong, especially for snow. Read them as a hint, not a forecast.');
    const big = { temp: .5, snow: 5, precip: 10 }[moVar], list = f => new Intl.ListFormat(locale(), { type: 'conjunction' }).format(items.filter(f).map(x => x.title.replace(/ \d{4}$/, ''))), up = list(x => x.v >= big), down = list(x => x.v !== null && x.v <= -big);
    const words = { temp: [L('Plus doux que d’habitude : {0}.', 'Milder than usual: {0}.', up), L('Plus froid que d’habitude : {0}.', 'Colder than usual: {0}.', down)], snow: [L('Plus de neige que d’habitude : {0}.', 'More snow than usual: {0}.', up), L('Moins de neige que d’habitude : {0}.', 'Less snow than usual: {0}.', down)], precip: [L('Plus humide que d’habitude : {0}.', 'Wetter than usual: {0}.', up), L('Plus sec que d’habitude : {0}.', 'Drier than usual: {0}.', down)] }[moVar];
    $('monthly-say').textContent = [up && words[0], down && words[1]].filter(Boolean).join(' ') || L('Aucun mois ne s’écarte nettement de l’habitude.', 'No month stands out from the usual.');
    const more = $('monthly-more'), draw = () => C.anomalyBars('chart-monthly', items, { ...V }); more.ontoggle = () => { if (more.open) draw(); }; if (more.open) draw();
  }
  how('season', S.sub && S.sub.weekly && L('Moyenne des 101 membres EC46, par rapport aux 20 dernières années du modèle. Grille de 36 km : à lire comme une tendance régionale.', 'Mean of the 101 EC46 members versus the model’s last 20 years. 36 km grid: read as a regional tendency.'),
    mo && (S.c3s ? (L('Barres : ECMWF SEAS5 · points : autres systèmes Copernicus C3S.', 'Bars: ECMWF SEAS5 · dots: other Copernicus C3S systems.')) : (L('ECMWF SEAS5, moyenne des 51 membres, grille de 36 km.', 'ECMWF SEAS5, mean of 51 members, 36 km grid.'))),
    mo && L('Dans les Alpes, les prévisions saisonnières sont peu fiables en hiver, surtout pour la neige : elles apportent un peu d’information sur la température, très peu sur les précipitations. Prenez-les comme une indication, pas comme une prévision.', 'In the Alps, seasonal forecasts have little skill in winter, especially for snow: temperature carries some information, precipitation very little. Read as a hint, not a forecast.'));
}

// ---------- webcams ----------
// Skaping's own viewer is embedded (their pages allow framing), so the panoramas stay live and interactive.
// Webcams: the latest still of each camera (found from Skaping's capture schedule), refreshed every
// 10 minutes; the live view opens in the card itself.
const loadImg = src => new Promise((res, rej) => { const im = new Image(); im.referrerPolicy = 'no-referrer'; im.onload = () => res(im); im.onerror = rej; im.src = src; });
const parisParts = ms => { const p = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Paris', hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }).formatToParts(new Date(ms)); const g = k => p.find(x => x.type === k).value; return { y: g('year'), m: g('month'), d: g('day'), H: g('hour'), M: g('minute') }; };
async function latestStill(cam, size) {
  if (cam.thumb) { const im = await loadImg(`${cam.thumb}?t=${Math.floor(Date.now() / 60e3)}`); return { src: im.src, time: Date.now() }; }
  // fixed latest-image URL (Trinum): no capture time is exposed
  if (cam.still) { const im = await loadImg(`${cam.still}?t=${Math.floor(Date.now() / 600e3)}`); return { src: im.src, time: null }; }
  // newest capture slots first, over the last 4 hours. Skaping shifts a camera's capture minute now and then
  // (Le Corbier's panorama went from :01/:31 to :00/:30 in Nov 2026), so minutes 0 and 1 past each step are
  // tried as well as the configured offset.
  const offs = new Set([cam.offset, 0, 1]);
  const t0 = Math.floor(Date.now() / 60e3) * 60e3; const slots = [];
  for (let k = 0; k <= 240 && slots.length < 16; k++) {
    const t = t0 - k * 60e3; const q = parisParts(t);
    if ([...offs].some(o => (((+q.M - o) % cam.step) + cam.step) % cam.step === 0)) slots.push({ t, url: `${SKAPING_S3}${cam.path}/${q.y}/${q.m}/${q.d}/${size}/${q.H}-${q.M}.jpg` });
  }
  for (const s of slots) { try { await loadImg(s.url); return { src: s.url, time: s.t }; } catch (e) { /* not uploaded yet: try the previous slot */ } }
  throw new Error('no recent image');
}
const camLabel = c => ({ t: P(c), s: c.z ? zm(c.z) : P({ fr: c.subFr, en: c.subEn }) });
const hhmm = ms => new Intl.DateTimeFormat(locale(), { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Paris' }).format(new Date(ms));
function camButtons(c, live) {
  if (!c.page) return `<a class="go" href="${c.link}" target="_blank" rel="noopener">${new URL(c.link).hostname} ↗</a>`;
  return `<button type="button" class="go live-btn" data-live="${live ? 1 : 0}">${live ? (L('Image fixe', 'Still')) : (L('● Direct', '● Live'))}</button><a class="go" href="${c.page}" target="_blank" rel="noopener">Skaping ↗</a>`;
}
function renderCams() {
  const grid = $('cam-grid'), credit = CAMS.some(c => c.credit);
  if (credit || !CAMS.length) $('cams').querySelector('.lead').textContent = credit
    ? L('La dernière image de chaque caméra, mise à jour toutes les 10 minutes.', 'The latest image from each camera, refreshed every 10 minutes.')
    : L('Les caméras en direct sont sur le site de la station ou de la vallée.', 'The live cameras are on the website of the resort or the valley.');
  if (SITE.camsPage) {
    let a = $('cams-page');
    if (!a) { grid.insertAdjacentHTML('afterend', '<p class="cams-page"><a id="cams-page" target="_blank" rel="noopener"></a></p>'); a = $('cams-page'); }
    a.href = SITE.camsPage; a.textContent = `${L('Toutes les webcams : {0}', 'All webcams: {0}', new URL(SITE.camsPage).hostname.replace(/^www\./, ''))} ↗`;
  }
  if (!grid.dataset.built) {
    grid.innerHTML = CAMS.map(c => `<figure class="cam${c.credit ? ' credit' : ''}" data-id="${c.id}">
      <div class="still${c.path ? ' pano' : ''}"><div class="ph">${L('Chargement…', 'Loading…')}</div></div>
      <figcaption><span><span class="t"></span><span class="s"></span><span class="when"></span></span><span class="acts"></span></figcaption></figure>`).join('');
    grid.dataset.built = '1';
    // the live camera starts in live mode (its iframe is lazy, so the stream loads only near the viewport)
    CAMS.filter(c => c.thumb).forEach(c => toggleLive(c, grid.querySelector(`.cam[data-id="${c.id}"]`)));
    refreshStills();
    setInterval(() => { if (!document.hidden) refreshStills(); }, 10 * 60e3);
  }
  CAMS.forEach(c => {
    const el = grid.querySelector(`.cam[data-id="${c.id}"]`); const lab = camLabel(c);
    el.querySelector('.t').textContent = lab.t; el.querySelector('.s').textContent = lab.s;
    const live = !!el.querySelector('iframe');
    el.querySelector('.acts').innerHTML = camButtons(c, live);
    const lb = el.querySelector('.live-btn'); if (lb) lb.onclick = () => toggleLive(c, el);
    if (el.dataset.time && !c.still) el.querySelector('.when').textContent = live ? (L('en direct', 'live')) : `${L('image de', 'image at')} ${hhmm(+el.dataset.time)}`;
  });
}
function toggleLive(c, el) {
  const fr0 = el.querySelector('iframe');
  if (fr0) { fr0.remove(); el.querySelector('.still').hidden = false; }
  else {
    el.querySelector('.still').hidden = true;
    el.insertAdjacentHTML('afterbegin', `<iframe src="${c.page}" title="${camLabel(c).t}" allow="fullscreen; autoplay" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe>`);
  }
  renderCams();
}
async function refreshStills() {
  await Promise.all(CAMS.map(async c => {
    const el = $('cam-grid').querySelector(`.cam[data-id="${c.id}"]`); const box = el.querySelector('.still');
    try {
      const r = await latestStill(c, window.innerWidth < 700 ? 'mini' : 'small');
      el.dataset.time = r.time ?? '';
      if (c.still) { box.innerHTML = `<a href="${c.credit ? c.link : r.src}" target="_blank" rel="noopener"><img src="${r.src}" alt="${camLabel(c).t}" referrerpolicy="no-referrer"></a>`; return; }
      if (c.thumb) box.innerHTML = `<img src="${r.src}" alt="${camLabel(c).t}" referrerpolicy="no-referrer"><span class="play" aria-hidden="true"><svg width="18" height="20" viewBox="0 0 10 12"><path d="M0 0l10 6-10 6z" fill="currentColor"/></svg></span>`;
      else {
        const keep = box.querySelector('.scroller'); const left = keep ? keep.scrollLeft : null;
        box.innerHTML = `<div class="scroller"><img src="${r.src}" alt="${camLabel(c).t}" referrerpolicy="no-referrer" draggable="false"></div><span class="hint">${L('⟷ faites glisser', '⟷ drag')}</span>`;
        const sc = box.querySelector('.scroller'); const img = sc.querySelector('img');
        const center = () => { sc.scrollLeft = left !== null ? left : (sc.scrollWidth - sc.clientWidth) / 2; };
        if (img.complete) center(); else img.onload = center;
        // drag to pan the panorama
        let x0 = null, s0 = 0;
        sc.onpointerdown = e => { x0 = e.clientX; s0 = sc.scrollLeft; sc.setPointerCapture(e.pointerId); sc.classList.add('drag'); };
        sc.onpointermove = e => { if (x0 !== null) sc.scrollLeft = s0 - (e.clientX - x0); };
        sc.onpointerup = sc.onpointercancel = () => { x0 = null; sc.classList.remove('drag'); };
        sc.ondblclick = () => window.open(r.src.replace(/\/(mini|small)\//, '/large/'), '_blank', 'noopener');
      }
      if (c.thumb) box.querySelector('.play').onclick = () => toggleLive(c, el);
    } catch (e) {
      box.innerHTML = `<div class="ph">${L('Pas d’image récente — ouvrez le direct', 'No recent image — open the live view')}</div>`;
    }
  }));
  renderCams();
}

// ---------- archive ----------
// Cumulative snowfall since 1 November, at the village or (toggle) at the top of the resort (climate.json `top`)
function renderArchiveCum() {
  const c0 = S.climate; if (!c0) return;
  const seg = $('arch-cum-z'), hasTop = !!(c0.top && c0.top.pct);
  seg.hidden = !hasTop;
  const atTop = hasTop && S.archTop, c = atTop ? c0.top : c0, z = atTop ? TZ : BZ;
  seg.querySelectorAll('button').forEach(b => {
    const top = b.dataset.z === 'top';
    b.textContent = top ? `${SITE.top.short || SITE.top.name} · ${zm(TZ)}` : L('Village · {0}', 'Village · {0}', zm(BZ));
    b.setAttribute('aria-pressed', String(top === !!atTop));
    b.onclick = () => { S.archTop = top; renderArchiveCum(); };
  });
  $('arch-cum-title').textContent = L('Cumul de neige depuis le 1ᵉʳ novembre à {0}', 'Snowfall since 1 November at {0}', zm(z));
  const ci = c.current.length - 1;
  const lastDay = new Intl.DateTimeFormat(locale(), { day: 'numeric', month: 'long', timeZone: 'UTC' }).format(new Date(Date.UTC(c.currentWinter - 1, 10, 1) + ci * 864e5));
  const where = atTop ? ` (${SITE.top.name})` : '';
  // ERA5 re-split at the summit: above ~1,700 m nearly all winter precipitation is already snow, so the curve saturates
  const note = !atTop ? '' : L(' Au-dessus de 1 700 m environ, presque toutes les précipitations d’hiver tombent déjà en neige dans ERA5 : le cumul y plafonne (pas de gradient de précipitations avec l’altitude).', ' Above about 1,700 m nearly all winter precipitation already falls as snow in ERA5, so the total levels off (no precipitation gradient with elevation).');
  $('arch-cum-sub').textContent = L('À {0}{1}, jusqu’au {2}. Bande foncée : un hiver sur deux · bande claire : 8 hivers sur 10 (1991–2020).', 'At {0}{1}, up to {2}. Dark band: one winter in two · light band: 8 winters in 10 (1991–2020).', zm(z), where, lastDay);
  const full = c0.winters.filter(w => !w.partial), mean = full.reduce((a, w) => a + w.snow, 0) / full.length;
  how('archive', t('archive.how'), L('Réanalyse ERA5 à {0}{1}, jusqu’au {2}. Bandes : 10–90 % et 25–75 % des hivers 1991–2020.', 'ERA5 reanalysis at {0}{1}, up to {2}. Bands: 10–90 % and 25–75 % of the 1991–2020 winters.', zm(z), where, lastDay) + note,
    c0.rel ? L('Neige au sol : précipitations et températures d’ERA5 ramenées à l’altitude voulue, puis chutes, tassement et fonte calculés jour par jour, sur terrain plat et dégagé. Par rapport à 11 postes de mesure français (18 à 34 hivers), l’erreur est d’environ 17 jours par hiver. Sur 12 séries de 34 à 65 hivers, les bons et les mauvais hivers ressortent bien, mais la baisse est exagérée dans trois vallées sèches (Bessans, Les Orres, Arvieux). Nous n’avons pu vérifier ni les années 1950, ni les autres pays.', 'Snow on the ground: ERA5 precipitation and temperature brought to the height, then snowfall, settling and melt day by day, on flat open ground. Against 11 French stations (18 to 34 winters) the error is about 17 days a winter. Against 12 series of 34 to 65 winters the good and bad winters come out well, but the decline is overstated in three dry valleys (Bessans, Les Orres, Arvieux). The 1950s could not be checked, nor could other countries.') : L('Neige tombée entre novembre et avril à {0} selon ERA5 (moyenne {1} cm). La réanalyse à 25–30 km lisse le relief : à lire en tendance, pas en valeur absolue.', 'Snowfall between November and April at {0} according to ERA5 (mean {1} cm). At 25–30 km the reanalysis smooths the terrain: read the trend, not the absolute value.', zm(BZ), fmt(mean, 0)));
  C.legend('leg-arch-cum', [{ color: COLORS.snow, label: t('leg.thisSeason') }, { color: '#9887ef', label: c.lastLabel }, { color: COLORS.ink2, label: t('leg.normal') }]);
  C.archiveCum('chart-arch-cum', c);
}

function renderArchive() {
  const c = S.climate; if (!c) { ['chart-arch-cum', 'chart-arch-depth', 'chart-arch-totals'].forEach(id => $(id).innerHTML = `<div class="error">${t('misc.error')}</div>`); return; }
  const full = c.winters.filter(w => !w.partial);
  $('archive-over').textContent = `${full[0].year - 1} → ${new Date().getFullYear()}`;
  renderArchiveCum();
  if (c.station) {
    const st = c.station, band = st.band || null; const isC = st.id === SITE.nivo.id;
    $('arch-depth-sub').textContent = isC
      ? (L('Relevés nivologiques {1} {0}, pendant la saison de ski.', '{1} snow observations {0}, during the ski season.', P(SITE.nivo.at), P(D.srcName(SITE.nivo)))) + (st.seasons.some(s => s.source === 'auto') ? (L(' Saison en cours : station {0} ({1}) en attendant les premiers relevés.', ' This season: {2} station ({1}) until the first observations.', P(SITE.auto.of), zm(SITE.auto.elev), SITE.auto.name)) : '')
      : (L('Maximum journalier de la hauteur de neige, station {0} ({1}).', 'Daily maximum snow depth, {2} station ({1}).', P(SITE.auto.of), zm(SITE.auto.elev), SITE.auto.name));
    C.legend('leg-arch-depth', c.station.seasons.slice().reverse().map((s, k) => ({ color: s.current ? COLORS.snow : ['#9887ef', '#00a888', '#e24d8b', '#d28e05'][c.station.seasons.length - 1 - k] || '#9887ef', label: s.label }))
      .concat(band ? [{ color: 'rgba(147,163,184,.35)', label: L('Du plus bas au plus haut, {0} hivers ({1}–{2})', 'Lowest to highest, {0} winters ({1}–{2})', band.n, band.from, band.to), shape: 'sq' },
        { color: COLORS.ink2, label: L('Hiver normal', 'Normal winter') }] : []));
    C.archiveDepth('chart-arch-depth', c.station.seasons, band);
  }
  const mean = full.reduce((a, w) => a + w.snow, 0) / full.length;
  $('arch-tot-sub').textContent = L('De novembre à avril à {0} : {1} cm en moyenne. Chiffres calculés, pas mesurés : regardez surtout la tendance.', 'November to April at {0}: {1} cm on average. Calculated, not measured: look at the trend above all.', zm(BZ), fmt(mean, 0));
  C.legend('leg-arch-tot', [{ color: '#338ced', label: L('Hiver complet', 'Full winter'), shape: 'sq' }, { color: COLORS.warm, label: L('Tendance', 'Trend') }]);
  C.archiveTotals('chart-arch-totals', c);
  renderWhen($('when'), c.rel);
  const days = $('arch-days'); if (days && c.rel) { days.textContent = daysText(c.rel); days.hidden = false; }
  const ref = full.filter(w => w.year >= 1971 && w.year <= 2000); const rec = full.slice(-10);
  const m = a => a.reduce((s, w) => s + w.tdjf, 0) / a.length;
  $('arch-stripes-sub').textContent = L('Température moyenne de décembre à février, comparée à 1971–2000. Les dix derniers hivers ont été plus doux de {0} °C.', 'Average December–February temperature, compared with 1971–2000. The last ten winters are {0} °C milder.', fmt(m(rec) - m(ref), 1));
  C.winterStripes('chart-stripes', c);
}

// ---------- methods ----------
// One sentence on the multi-winter calibration of the snowpack constants (data/snowcal.json)
function calText() {
  const c = S.cal; if (!c || !c.skill) return '';
  const w = c.winters.map(x => x.winter); const r = c.skill.rmseCm;
  return c.used
    ? (L(' Chaque poste de mesure est simulé sur sa propre pente, d’après le relief {5}. Les constantes du modèle (fonte, seuil pluie-neige, tassement…) ont été calées sur {0} hivers ({1} à {2}) de mesures {6} ; en testant chaque hiver avec des constantes calées sur les autres, nous faisons passer l’écart moyen de {3} à {4} cm.', ' Each station is simulated on its own slope, from the {5} terrain. The model constants (melt, rain–snow threshold, settling…) were calibrated on {0} winters ({1} to {2}) of {6} measurements; tested on each winter with constants fitted on the others, the mean error goes from {3} to {4} cm.', w.length, w[0], w[w.length - 1], fmt(r.live.default, 1), fmt(r.live.calibrated, 1), TERRAIN, OBS_SRC()))
    : (L(' Un calage des constantes sur {0} hivers de mesures {1} n’a pas fait mieux que les valeurs par défaut, qui sont conservées.', ' Calibrating the constants on {0} winters of {1} measurements did not beat the default values, which are kept.', w.length, OBS_SRC()));
}
function verifMethods() {
  const { auto, nivo, noP, noHS } = verifStations();
  const gaps = (noP ? L(' Ce poste ne mesure pas les précipitations : elles n’ont donc ici ni score ni pondération.', ' This station does not measure precipitation: no precipitation score or precipitation weighting here.') : '')
    + (noHS ? L(' Ce poste n’a pas d’archives de hauteur de neige : pas de score pour la neige ici.', ' No archive of snow depth at this station: no snow score here.') : '');
  if (S.verif === null && S.verifTried) return L('<p><b>Vérification.</b> Pas encore de vérification locale ici : les modèles gardent leur température brute et pèsent tous autant dans le consensus.</p>', '<p><b>Verification.</b> No local verification here yet: the models keep their raw temperature and all weigh the same in the consensus.</p>');
  return nivo
    ? L('<p><b>Vérification.</b> Les prévisions passées (archives Open-Meteo, échéances J0 à J+7) sont comparées chaque semaine aux mesures {6}, de novembre à avril : neige fraîche relevée chaque matin {0} ({1}) pendant la saison de ski, température et précipitations horaires de la station automatique {2} ({3}, {4} km). Deux hivers seulement : les classements restent indicatifs.</p>', '<p><b>Verification.</b> Past forecasts (Open-Meteo archive, lead days 0 to 7) are compared every week with {6} measurements, November to April: fresh snow observed every morning {0} ({1}) during the ski season, and hourly temperature and precipitation from the automatic station at {5} ({3}, {4} km away). Only two winters so far: rankings are indicative.</p>', P(nivo.at), zm(nivo.elev), P(auto.of), zm(auto.elev), auto.km, auto.name, OBS_SRC())
    : L('<p><b>Vérification.</b> Les prévisions passées (archives Open-Meteo, échéances J0 à J+7) sont comparées aux mesures horaires {0} de la station automatique {1} ({2}, {3} km), de novembre à avril : température, précipitations, et jours de neige d’après les hausses de la hauteur de neige.{4} Deux hivers au plus : les classements restent indicatifs.</p>', '<p><b>Verification.</b> Past forecasts (Open-Meteo archive, lead days 0 to 7) are compared with hourly {0} measurements at the automatic station {5} ({2}, {3} km away), November to April: temperature, precipitation, and snow days from rises in snow depth.{4} Two winters at most: rankings are indicative.</p>', P(D.srcName(auto)), P(auto.of), zm(auto.elev), auto.km, gaps, auto.name);
}
function renderMethods() {
  $('methods').innerHTML = [
    L('<p><b>Prévision.</b> Douze modèles (AROME HD, ICON-CH1/CH2, ICON-D2, ICON-2I, ICON-EU, ARPEGE, IFS, AIFS, UKMO, GFS…) sont lus en direct via Open-Meteo pour le front de neige {0}. Chacun est d’abord corrigé de son biais de température propre, heure par heure et échéance par échéance, puis pondéré selon son score local : 1/erreur² pour la température, ETS² pour les précipitations. Jusqu’à J+3, le modèle le plus humide et le modèle le plus sec de chaque journée sont écartés pour les précipitations : un modèle qui s’égare ne pèse plus. La neige est aussi ajustée à chaque lieu, selon ce que les postes de mesure voisins relèvent d’habitude de plus ou de moins que la prévision. La neige fraîche, elle, est calculée avec la température d’origine des modèles : comparée à la neige mesurée à la main, la prévision était moins bonne avec la température corrigée.</p>', '<p><b>Forecast.</b> Twelve models (AROME HD, ICON-CH1/CH2, ICON-D2, ICON-2I, ICON-EU, ARPEGE, IFS, AIFS, UKMO, GFS…) are read live through Open-Meteo for the snow front {0}. Each one first has its own temperature bias removed, hour by hour and lead time by lead time. Each is then weighted by its local score: 1/error² for temperature, ETS² for precipitation. Up to three days ahead, the wettest and the driest model of each day are left out of the precipitation, so that one model going astray no longer counts. The snow is also adjusted to the place, by how much more or less than forecast the stations nearby usually measure. Fresh snow is computed from the models’ original temperatures: tested against snow measured by hand, this correction made the forecast worse.</p>', P(SITE.of)),
    L('<p><b>Neige.</b> La part de neige dans les précipitations se déduit de la limite pluie-neige du modèle quand il la fournit, sinon de son isotherme 0 °C, sinon de la température humide. La hauteur de neige fraîche utilise une densité qui dépend de la température (Hedstrom &amp; Pomeroy, 1998). On ne suppose pas de gradient de précipitations avec l’altitude.</p>', '<p><b>Snow.</b> The snow share of precipitation comes from the model’s rain–snow line when it provides one, otherwise from its freezing level, otherwise from wet-bulb temperature. Fresh snow depth uses a temperature-dependent density (Hedstrom &amp; Pomeroy, 1998). No precipitation gradient with elevation is assumed.</p>'),
    L('<p><b>Fourchettes de neige fraîche.</b> Elles reposent sur les erreurs passées de cette prévision : deux hivers de cumuls prévus, comparés à la neige fraîche mesurée à la main à 143 postes de mesure des Alpes. La neige mesurée se situe dans la fourchette environ 8 fois sur 10. Établies sur un hiver et testées sur l’autre, elles se sont vérifiées 84 à 92 fois sur 100 dès 3 cm prévus, un peu moins souvent lors des plus grosses chutes. Les cumuls de plusieurs jours ont leur propre fourchette, vérifiée de la même façon jusqu’au septième jour. Au-delà, voir les scénarios à 15 jours.</p>', '<p><b>Fresh snow ranges.</b> They come from this forecast’s own past errors: two winters of forecast amounts compared with fresh snow measured by hand at 143 stations in the Alps. The measured snow falls inside the range about 8 times in 10. Learned on one winter and checked on the other, they held 84 to 92 times in 100 from 3 cm forecast, somewhat less often in the biggest snowfalls. Totals over several days have their own range, checked in the same way, up to the seventh day. Beyond that, see the 15-day scenarios.</p>'),
    verifMethods(),
    L('<p><b>Nuages.</b> Pour les sept prochains jours, la couverture nuageuse des niveaux de pression de 1000 à 600 hPa (Open-Meteo) indique si le sommet du domaine est au soleil au-dessus d’une mer de nuages (couche nuageuse sous le sommet, ciel clair au sommet et au-dessus) ou dans les nuages (jour blanc), entre 9 h et 16 h ; la mention n’accompagne le jour choisi que si au moins cinq heures sur huit concordent.</p>',
      '<p><b>Clouds.</b> For the next seven days, the cloud cover of the pressure levels from 1000 to 600 hPa (Open-Meteo) tells whether the top of the ski area is in the sun above a sea of clouds (a cloud layer below the top, clear sky at the top and above) or in the cloud (flat light), between 9 am and 4 pm; the note only shows with the day chosen when at least five of the eight hours agree.</p>'),
    L('<p><b>Neige au sol.</b> Un petit modèle de manteau neigeux tourne heure par heure depuis le 1<sup>er</sup> octobre, par tranches de 100 m d’altitude : chutes de neige, fonte par degrés-jours, tassement. Il est alimenté par les analyses des modèles (ICON, AROME, IFS) pour le passé, puis par le consensus ci-dessus pour les 15 prochains jours. Un facteur de précipitations et un décalage de température sont ajustés pour reproduire les hauteurs de neige mesurées chaque matin par {4} autour {0} ({1}), puis le manteau est recalé sur les dernières mesures.{2} Chaque tranche est aussi calculée pour des pentes de 15°, 30° et 45° orientées dans les huit directions : la fonte y est modulée par l’ensoleillement théorique de la pente ce jour-là (un adret à 30° reçoit près de deux fois l’énergie d’un terrain plat en décembre, un ubac cinq fois moins). La carte attribue à chaque pixel la hauteur correspondant à son altitude, sa pente et son orientation, tirées du relief {5}. Les ombres portées par les crêtes voisines ne sont pas prises en compte ; les chiffres affichés par altitude sont ceux d’un terrain plat, comme aux postes de mesure.</p>', '<p><b>Snow on the ground.</b> A small snowpack model runs hourly from 1 October in 100 m elevation bands: snowfall, degree-day melt, settling. It is driven by the models’ analyses (ICON, AROME, IFS) for the past and by the consensus above for the next 15 days. A precipitation factor and a temperature offset are fitted to reproduce the snow depths measured every morning by {4} around {3} ({1}); the snowpack is then re-anchored on the latest measurements.{2} Each band is also computed for slopes of 15°, 30° and 45° facing the eight directions: melt is scaled by the slope’s clear-sky sunshine that day (a 30° south-facing slope gets almost twice the energy of flat ground in December, a north-facing one five times less). The map gives each pixel the depth for its elevation, slope and aspect, taken from the {5} terrain. Shadows cast by neighbouring ridges are not included; the figures quoted by elevation are for flat ground, like the stations.</p>', P(SITE.of), SITE.snowStations.map(x => x.name).join(', '), calText(), SITE.name, OBS_SRC(), TERRAIN),
    (COUNTRY === 'FR' ? L('<p><b>Carte.</b> Le relief est le RGE ALTI de l’IGN, décodé dans le navigateur. Les couleurs de neige suivent l’altitude, à partir des mêmes calculs. Les bâtiments et remontées viennent de la BD TOPO, les pistes d’OpenStreetMap ; l’image satellite est la dernière scène Sentinel-2 assez dégagée.</p>', '<p><b>Map.</b> The terrain is IGN’s RGE ALTI, decoded in the browser. Snow colours follow elevation, from the same calculations. Buildings and lifts come from BD TOPO, pistes from OpenStreetMap; the satellite image is the latest reasonably clear Sentinel-2 scene.</p>') : COUNTRY === 'AT' ? L('<p><b>Carte.</b> Le relief vient des tuiles Mapterhorn (modèles de terrain nationaux ouverts), décodées dans le navigateur, avec l’ombrage de basemap.at. Les couleurs de neige suivent l’altitude, à partir des mêmes calculs. Les bâtiments, remontées et pistes viennent d’OpenStreetMap ; l’image satellite est la dernière scène Sentinel-2 assez dégagée.</p>', '<p><b>Map.</b> The terrain comes from Mapterhorn tiles (open national terrain models), decoded in the browser, with basemap.at’s hillshade. Snow colours follow elevation, from the same calculations. Buildings, lifts and pistes come from OpenStreetMap; the satellite image is the latest reasonably clear Sentinel-2 scene.</p>') : COUNTRY === 'DE' ? L('<p><b>Carte.</b> Le relief vient des tuiles Mapterhorn (modèles de terrain nationaux ouverts), décodées dans le navigateur. Les couleurs de neige suivent l’altitude, à partir des mêmes calculs. Les bâtiments, remontées et pistes viennent d’OpenStreetMap ; l’image satellite est la dernière scène Sentinel-2 assez dégagée.</p>', '<p><b>Map.</b> The terrain comes from Mapterhorn tiles (open national terrain models), decoded in the browser. Snow colours follow elevation, from the same calculations. Buildings, lifts and pistes come from OpenStreetMap; the satellite image is the latest reasonably clear Sentinel-2 scene.</p>') : COUNTRY === 'IT' ? L('<p><b>Carte.</b> Le relief vient des tuiles Mapterhorn (modèles de terrain régionaux ouverts : Province de Bolzano, Piémont, Lombardie, Trentin, Vallée d’Aoste, TINITALY), décodées dans le navigateur. Les couleurs de neige suivent l’altitude, à partir des mêmes calculs. Les bâtiments, remontées et pistes viennent d’OpenStreetMap ; l’image satellite est la dernière scène Sentinel-2 assez dégagée.</p>', '<p><b>Map.</b> The terrain comes from Mapterhorn tiles (open regional terrain models: Province of Bolzano, Piedmont, Lombardy, Trentino, Aosta Valley, TINITALY), decoded in the browser. Snow colours follow elevation, from the same calculations. Buildings, lifts and pistes come from OpenStreetMap; the satellite image is the latest reasonably clear Sentinel-2 scene.</p>') : L('<p><b>Carte.</b> Le relief vient des tuiles Mapterhorn (modèles de terrain nationaux ouverts, ici le swissALTI3D de swisstopo), décodées dans le navigateur. Les couleurs de neige suivent l’altitude, à partir des mêmes calculs. Les bâtiments, remontées et pistes viennent d’OpenStreetMap ; l’image satellite est la dernière scène Sentinel-2 assez dégagée.</p>', '<p><b>Map.</b> The terrain comes from Mapterhorn tiles (open national terrain models, here swisstopo’s swissALTI3D), decoded in the browser. Snow colours follow elevation, from the same calculations. Buildings, lifts and pistes come from OpenStreetMap; the satellite image is the latest reasonably clear Sentinel-2 scene.</p>')),
    L('<p><b>Bulletin.</b> Le texte en haut de page est généré à partir des seules prévisions de cette page ; quand un modèle de langage est configuré, il le reformule toutes les heures sans en changer les chiffres (texte de moins de trois heures, sinon la version automatique).</p>', '<p><b>Bulletin.</b> The text at the top of the page is generated from this page’s forecasts only; when a language model is configured it rephrases it every hour without changing the numbers (text less than three hours old, otherwise the automatic version).</p>'),
  ].join('\n');
  $('build-info').textContent = L('Page générée dans votre navigateur le {0}.', 'Page generated in your browser on {1}.', new Date(S.now).toLocaleString('fr-FR', { timeZone: 'Europe/Paris' }), new Date(S.now).toLocaleString('en-GB', { timeZone: 'Europe/Paris' }));
}

// ---------- map wiring ----------
function initMap() {
  document.querySelectorAll('input[name="snowlayer"]').forEach(r => r.addEventListener('change', () => {
    S.snowMode = r.value; S.modeChosen = true; stopPlay(); markMode(); syncMap();
  }));
  try {
    loadNear().then(() => { if (S.days && S.snowMode !== 'depth') paintDay(); });
    S.map = createMap('map', { onReady: initSatToggle, onRunClick: ONE ? id => { location.hash = '#/piste/' + encodeURIComponent(id); } : null });
  } catch (e) { console.error(e); $('map-loading').textContent = t('misc.error'); return; }
  if (!HAS_SHADE) $('lyr-lidar').closest('.toggle').hidden = true; // no relief shading service in this country
  [['lyr-buildings', 'buildings'], ['lyr-lifts', 'lifts'], ['lyr-pistes', 'pistes'], ['lyr-lidar', 'lidar']].forEach(([id, l]) => $(id).addEventListener('change', e => { S.map && S.map.setVisible(l, e.target.checked); e.target.closest('.toggle').classList.toggle('on', e.target.checked); }));
  $('lyr-sat').addEventListener('change', e => { S.map.setSatellite(e.target.checked); e.target.closest('.toggle').classList.toggle('on', e.target.checked); });
  // on the map itself: 3D, then 2D to come back; flying around only makes sense in 3D and shows up there
  const b3 = $('btn-3d'), orb = $('btn-orbit'); let on3d = false;
  const name3D = () => { b3.textContent = on3d ? '2D' : '3D'; b3.title = on3d ? L('Revenir à la carte à plat', 'Back to the flat map') : L('Relief en 3D : incliner et tourner la carte', '3D terrain: tilt and turn the map'); b3.setAttribute('aria-label', `${b3.textContent}. ${b3.title}`); };
  name3D(); window.addEventListener('langchange', name3D);
  b3.addEventListener('click', () => { on3d = !on3d; name3D(); b3.classList.toggle('on', on3d); S.map.set3D(on3d); orb.hidden = !on3d; if (!on3d) { orb.setAttribute('aria-pressed', 'false'); S.map.orbit(false); } });
  $('btn-orbit').addEventListener('click', e => {
    const on = e.currentTarget.getAttribute('aria-pressed') !== 'true'; e.currentTarget.setAttribute('aria-pressed', String(on));
    S.map.orbit(on);
  });
}
function markMode() {
  document.querySelectorAll('input[name="snowlayer"]').forEach(x => { x.checked = x.value === S.snowMode; x.closest('.toggle').classList.toggle('on', x.checked); });
  // snow on the ground needs the season history: say so instead of silently falling back to fresh snow
  const d = document.querySelector('input[name="snowlayer"][value="depth"]'); if (!d) return;
  const na = S.packTried && !S.pack; d.disabled = na; d.closest('.toggle').classList.toggle('na', na);
  d.closest('.toggle').title = na ? L('Indisponible pour le moment : l’historique de la saison n’a pas pu être chargé. Réessayez plus tard.', 'Unavailable for now: the season history could not be loaded. Try again later.') : '';
}
function initSatToggle() {
  const s2 = S.map && S.map.s2; $('lyr-sat-row').hidden = !s2; if (!s2) return;
  const d = new Intl.DateTimeFormat(locale(), { day: 'numeric', month: 'short' }).format(new Date(s2.date));
  $('lyr-sat-label').textContent = L('Image satellite · {0}', 'Satellite image · {0}', d);
}
// Opening layer: fresh snow when some is on the way, otherwise snow on the ground; first snowy day preselected
function chooseInitialView() {
  if (S.modeChosen || !S.fresh || !S.packTried) return;
  S.modeChosen = true;
  const summit = d => atZ(freshProfile(d, false), TZ);
  const first = S.days.findIndex(w => w.d < TREND_FROM && summit(w.d) >= 3);
  S.snowMode = first < 0 && S.pack ? 'depth' : 'fresh'; S.day = skiDay(S.days, S.now, S.dayKey)?.d ?? 0; // the day of the table above
  markMode();
}
let playTimer = null;
function stopPlay() { if (playTimer) { clearInterval(playTimer); playTimer = null; } const b = document.querySelector('#tl-tools .play'); if (b) b.innerHTML = PLAY_ICON; }
const PLAY_ICON = '<svg width="10" height="12" viewBox="0 0 10 12"><path d="M0 0l10 6-10 6z" fill="currentColor"/></svg>';
const PAUSE_ICON = '<svg width="10" height="12" viewBox="0 0 10 12"><path d="M0 0h3.5v12H0zM6.5 0H10v12H6.5z" fill="currentColor"/></svg>';
const dayName = (w, long) => new Intl.DateTimeFormat(locale(), { weekday: long ? 'long' : 'short', day: 'numeric', ...(long ? { month: 'long' } : {}), timeZone: 'UTC' }).format(new Date(w.label)).replace(/ 1 (?=janvier|février|mars|avril|mai|novembre|décembre)/, ' 1er ');
const wd = w => w.d === 0 ? (L('auj.', 'today')) : new Intl.DateTimeFormat(locale(), { weekday: 'short', timeZone: 'UTC' }).format(new Date(w.label)).replace('.', '');
const dn = w => new Intl.DateTimeFormat(locale(), { day: 'numeric', timeZone: 'UTC' }).format(new Date(w.label));
const cm0 = v => (v < 0.5 ? '0' : fmt(v, 0));

// The day strip and its read-out need only the forecast: they show before the map has loaded (it keeps the last
// colouring asked for, see createMap) and without a map at all (no WebGL).
function syncMap() {
  if (!S.fc || !S.fresh) return;
  chooseInitialView();
  if ($('map-day')) $('map-day').textContent = S.snowMode === 'line' ? L('Carte : limite pluie-neige', 'Map: rain–snow line') : L('Carte : soleil et ombre', 'Map: sun and shade'); // paintDay() names the snow and its day
  const ctl = $('tl-control'), lab = $('tl-label'), val = $('tl-value'), tools = $('tl-tools'), leg = $('layer-legend');
  if (S.snowMode === 'depth' && !S.pack) { S.snowMode = 'fresh'; markMode(); }
  if (S.snowMode === 'line') {
    stopPlay(); tools.innerHTML = '';
    lab.innerHTML = L('Limite pluie-neige', 'Rain–snow line');
    const max = 120; ctl.innerHTML = `<input type="range" min="0" max="${max}" step="1" value="${S.lineHour}" aria-label="${t('map.hour')}" style="margin:8px 0 4px">`;
    const input = ctl.querySelector('input');
    const apply = () => {
      S.lineHour = +input.value; input.style.setProperty('--p', `${(S.lineHour / max) * 100}%`);
      const target = S.now + S.lineHour * HOUR; const c = S.cons[BZ]; const d = c.reduce((a, x) => (Math.abs(x.time - target) < Math.abs(a.time - target) ? x : a), c[0]);
      S.map?.setSnowLine(d.line);
      val.innerHTML = `${new Intl.DateTimeFormat(locale(), { weekday: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Paris' }).format(new Date(d.time))} · <b>${d.line !== null ? fmt(Math.round(d.line / 50) * 50) + ' m' : '–'}</b>`;
    };
    input.addEventListener('input', apply); apply(); fitHero();
    leg.innerHTML = `<div class="legend" style="margin:4px 8px"><span class="k"><span class="sq" style="background:#dff3ff"></span>${t('leg.snow')}</span><span class="k"><span class="sq" style="background:#ffd27a"></span>${L('Limite', 'Line')}</span><span class="k"><span class="sq" style="background:#1b4f8f"></span>${t('leg.rain')}</span></div>`;
    return;
  }
  if (S.snowMode === 'sun') { paintSun(ctl, lab, val, tools, leg); return; }
  const depth = S.snowMode === 'depth';
  S.day = Math.min(S.day, TREND_FROM - 1);
  // header: title, day/total switch, play
  const hb = L('haut {0} · bas {1}', 'top {0} · base {1}', zm(TZ), zm(BZ));
  lab.innerHTML = depth ? `${L('Neige au sol', 'Snow on the ground')}<small>${hb}</small>`
    : `${L('Neige fraîche', 'Fresh snow')}${S.cumul ? `<small>cm · ${hb}</small>` : ''}`;
  tools.innerHTML = (depth ? '' : `<div class="seg-mini" role="group"><button type="button" data-c="0" aria-pressed="${!S.cumul}">${L('Par jour', 'Daily')}</button><button type="button" data-c="1" aria-pressed="${S.cumul}">${L('Cumul', 'Total')}</button></div>`)
    + `<button class="play" type="button" aria-label="${L('Faire défiler les jours', 'Play through the days')}">${playTimer ? PAUSE_ICON : PLAY_ICON}</button>`;
  tools.querySelectorAll('.seg-mini button').forEach(b => b.onclick = () => { S.cumul = b.dataset.c === '1'; syncMap(); });
  tools.querySelector('.play').onclick = () => {
    if (playTimer) { pickDay(S.days[S.day], $('timeline')); return; }
    if (S.day >= TREND_FROM - 1) S.day = 0;
    playTimer = setInterval(() => { if (S.day >= TREND_FROM - 1) { pickDay(S.days[S.day], $('timeline')); return; } S.day++; paintDay(); }, 1000);
    tools.querySelector('.play').innerHTML = PAUSE_ICON; paintDay();
  };
  // the days: names alone for the new snow of a day (its amounts are in the strip at the top), else with the amounts this view gives
  const vals = depth || S.cumul ? S.days.slice(0, TREND_FROM).map(w => { const prof = depth ? depthProfile(w.d) : freshProfile(w.d, true); return { hi: atZ(prof, TZ), lo: atZ(prof, BZ) }; }) : null;
  ctl.innerHTML = `<div class="days bar7" role="group" aria-label="${L('Jours', 'Days')}">${S.days.slice(0, TREND_FROM).map((w, i) => `<button type="button" class="day" data-d="${w.d}" aria-pressed="${w.d === S.day}" title="${dayName(w, true)}">
      <span class="dw">${wd(w)}</span><span class="dn">${dn(w)}</span>${vals ? `<span class="hi${vals[i].hi < 0.5 ? ' zero' : ''}">${cm0(vals[i].hi)}</span><span class="lo">${cm0(vals[i].lo)}</span>` : ''}</button>`).join('')}</div>`;
  ctl.querySelectorAll('button.day').forEach(b => b.onclick = () => pickDay(S.days[+b.dataset.d], $('timeline')));
  paintDay(); fitHero();
  // legend in the layer panel
  const ramp = depth ? DEPTH_RAMP : SNOW_RAMP;
  const grad = ramp.filter(r => r[1]).map(r => r[1]).join(',');
  const ticks = depth ? ['1', '10', '25', '50', '100', '200+ cm'] : ['1', '10', '20', '35', '60+ cm'];
  let note = '';
  if (depth && S.pack) {
    const f = S.pack.fit; const n = new Set(f.stations.map(s => s.station)).size;
    note = (n > 1 ? L('Modèle calé sur {0} postes {1}', 'Model anchored on {0} {1} stations', n, OBS_SRC()) : L('Modèle calé sur 1 poste {0}', 'Model anchored on 1 {0} station', OBS_SRC()))
      + (f.rmse !== null ? L(' · écart ±{0} cm', ' · error ±{0} cm', fmt(f.rmse, 0)) : '');
  }
  leg.innerHTML = (depth ? `<div class="legend" style="margin:6px 8px 0"><span class="k"><span class="sq" style="background:${BARE_COLOR}"></span>${L('Sans neige', 'No snow')}</span><span class="k"><span class="sw" style="background:#bfefff"></span>${L('Limite de l’enneigement', 'Edge of the snow')}</span></div>` : '')
    + (depth ? `<div class="swatch-ramp" style="background:linear-gradient(90deg,${grad})"></div><div class="ramp-labels">${ticks.map(x => `<span>${x}</span>`).join('')}</div>`
      : `<div class="snow-classes">${SNOW_CLASSES.map(([lo, c], i) => `<span><i style="background:${c}"></i>${i < SNOW_CLASSES.length - 1 ? lo : `${lo}+`}</span>`).join('')}<em>cm</em></div>`)
    + `${note ? `<div class="ramp-labels" style="margin:6px 8px 4px;display:block;line-height:1.35">${note}</div>` : ''}`;
}
// Sun and shade (clear sky) for today, every 15 minutes between sunrise and sunset at the resort; starts at the current
// time, or late morning when the sun is down. The map recomputes the shadows when the slider stops moving.
function paintSun(ctl, lab, val, tools, leg) {
  stopPlay(); tools.innerHTML = '';
  const [lon, lat] = SITE.map.center, Q = 15 * 60e3;
  const day0 = new Date(new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Paris' }).format(new Date(S.now)) + 'T00:00:00Z').getTime() - 2 * HOUR; // ≤ local midnight
  let rise = null, set = null;
  for (let ms = day0; ms < day0 + 30 * HOUR; ms += Q) { const up = sunPos(ms, lat, lon).alt > 0; if (up && rise === null) rise = ms; if (!up && rise !== null) { set = ms - Q; break; } }
  if (rise === null) { rise = day0 + 10 * HOUR; set = day0 + 14 * HOUR; }
  const n = Math.round((set - rise) / Q);
  if (S.sunAt === undefined || S.sunAt < rise || S.sunAt > set) S.sunAt = S.now >= rise && S.now <= set ? Math.round(S.now / Q) * Q : rise + Math.round(n * 0.4) * Q;
  lab.innerHTML = `${L('Soleil et ombre', 'Sun and shade')}<small>${L('ciel dégagé', 'clear sky')}</small>`;
  ctl.innerHTML = `<input type="range" min="0" max="${n}" step="1" value="${Math.round((S.sunAt - rise) / Q)}" aria-label="${t('map.hour')}" style="margin:8px 0 4px">`;
  const input = ctl.querySelector('input'); let timer = null;
  const fmtT = ms => new Intl.DateTimeFormat(locale(), { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Paris' }).format(new Date(ms));
  const apply = draw => {
    S.sunAt = rise + +input.value * Q; input.style.setProperty('--p', `${(+input.value / n) * 100}%`);
    const p = sunPos(S.sunAt, lat, lon), deg = Math.round(p.alt * 180 / Math.PI);
    val.innerHTML = `${fmtT(S.sunAt)} · <b>${L('soleil à {0}°', 'sun at {0}°', deg)}</b> <span style="color:var(--ink-2)">(${L('lever {0}, coucher {1}', 'sunrise {0}, sunset {1}', fmtT(rise), fmtT(set))})</span>`;
    clearTimeout(timer); if (draw) S.map?.setSun(S.sunAt); else timer = setTimeout(() => S.map?.setSun(S.sunAt), 180);
  };
  input.addEventListener('input', () => apply(false)); apply(true); fitHero();
  leg.innerHTML = `<div class="legend" style="margin:4px 8px"><span class="k"><span class="sq" style="background:#fff3d6"></span>${L('Plein soleil', 'Full sun')}</span><span class="k"><span class="sq" style="background:#8fa6c4"></span>${L('Soleil rasant', 'Low sun')}</span><span class="k"><span class="sq" style="background:#0d1a2e"></span>${L('Ombre', 'Shade')}</span></div>`
    + `<div class="ramp-labels" style="margin:4px 8px;display:block;line-height:1.35">${L('Ombres des montagnes calculées sur le relief jusqu’à 25 km, par ciel dégagé.', 'Mountain shadows computed from the terrain up to 25 km away, for a clear sky.')}</div>`;
}
// Weather of a forecast day, at the top like the bold number under it (rain in the village can be 18 cm up there), from the blended forecast: precipitation decides snow / rain / mixed,
// otherwise the daytime (09–17 h) cloud cover decides sun / sun and cloud / cloud. Drawn as a small line icon.
function dayWeather(w) {
  const all = (S.cons[TZ] || []).filter(x => x.n && x.time > w.from && x.time <= w.end), ski = all.filter(x => { const h = parisHour(x.time); return h >= SKI_FROM && h <= SKI_TO; });
  return dayWx(ski.length >= 3 ? ski : all); // the hours people ski, as in the table; the bar shows the snow of the night
}
const WX_NAME = k => ({ sun: () => L('ensoleillé', 'sunny'), part: () => L('éclaircies', 'sunny spells'), cloud: () => L('nuageux', 'cloudy'), snow: () => L('neige', 'snow'), rain: () => L('pluie', 'rain'), mixed: () => L('pluie et neige', 'rain and snow') })[k]?.() ?? '';
const CLOUD = 'M4.6 11.2h7.1a2.6 2.6 0 0 0 .2-5.2 3.6 3.6 0 0 0-6.9-.6A2.9 2.9 0 0 0 4.6 11.2z';
const CLOUD_HI = 'M4.6 9.4h7.1a2.4 2.4 0 0 0 .2-4.8 3.4 3.4 0 0 0-6.5-.6A2.7 2.7 0 0 0 4.6 9.4z';
const WX_ICON = { // class "a": the part drawn in colour (sun, snowflakes, raindrops)
  sun: '<g class="a"><circle cx="8" cy="8" r="2.7"/><path d="M8 1.6v1.6M8 12.8v1.6M1.6 8h1.6M12.8 8h1.6M3.5 3.5l1.1 1.1M11.4 11.4l1.1 1.1M3.5 12.5l1.1-1.1M11.4 4.6l1.1-1.1"/></g>',
  part: '<path class="a" d="M6.2 4.3a2.4 2.4 0 0 1 3.5 1.1M5.8 1.9v1M2.5 5.3h1M3.4 2.8l.7.7"/><path d="' + CLOUD + '"/>',
  cloud: '<path d="' + CLOUD + '"/>',
  snow: '<path d="' + CLOUD_HI + '"/><path class="a" d="M5.5 12v.01M8 13.5v.01M10.5 12v.01M6.7 14.8v.01M9.3 14.8v.01" stroke-width="2.1"/>',
  rain: '<path d="' + CLOUD_HI + '"/><path class="a r" d="M5.6 11.6l-.7 1.8M8.2 11.6l-.7 1.8M10.8 11.6l-.7 1.8"/>',
  mixed: '<path d="' + CLOUD_HI + '"/><path class="a r" d="M5.6 11.6l-.7 1.8M10.8 11.6l-.7 1.8"/><path class="a" d="M8 13v.01" stroke-width="2.1"/>',
};
// Paint the selected day on the map and in the read-out
// Keep the map above the docked day strip, and the hero within the first screen under the bulletin
function fitHero() {
  const hero = $('hero'), tl = $('timeline');
  if (tl) hero.style.setProperty('--tlh', `${tl.offsetHeight}px`);
  // tall enough for the layers panel above the timeline
  const e = $('map-panel'), low = e ? e.offsetTop + e.offsetHeight : 0;
  if (tl && low) hero.style.setProperty('--cards', `${low + 14 + tl.offsetHeight}px`);
}
window.addEventListener('resize', () => requestAnimationFrame(fitHero));
{ const ro = new ResizeObserver(() => requestAnimationFrame(fitHero)); if ($('map-panel')) ro.observe($('map-panel')); } // it grows as data comes in
// Sea of clouds under the top, or the summits in the cloud: a sentence for the day, or ''
// top (m) of the day's sea of clouds when the summit is in the sun above it, else null
function seaTop(w) { const cs = D.cloudState(S.clouds, w.from, w.end, TZ); return cs?.kind === 'sea' ? cs.top : null; }
function cloudNote(w) {
  const cs = D.cloudState(S.clouds, w.from, w.end, TZ);
  if (cs?.kind === 'sea') { const top = Math.round(cs.top / 100) * 100;
    return top > BZ ? L('soleil au sommet, mer de nuages jusqu’à ≈ {0} m (village compris)', 'sun at the top, sea of clouds up to ≈ {0} m (village in it)', fmt(top)) : L('soleil au sommet, mer de nuages jusqu’à ≈ {0} m', 'sun at the top, sea of clouds up to ≈ {0} m', fmt(top)); }
  return cs?.kind === 'flat' ? L('sommets dans les nuages : jour blanc', 'summits in the cloud: flat light') : '';
}
// Days 8 to 14 of the strip: the chance of snow at the top (bar and bold) and in the village, to 5 %. The icon follows the same scenarios.
function paintFar(w) {
  const pc = p => (p === null ? '' : `${p > 0.95 ? '> 95' : p < 0.05 ? '< 5' : fmt(shown(p), 0)} %`);
  document.querySelectorAll('#fc-days .day.far').forEach(el => {
    const i = +el.dataset.far, p = w.pTop[i], q = w.pBase[i]; if (p === null || p === undefined) return;
    const k = w.wx[i]; if (k) el.querySelector('.wx').innerHTML = WX_ICON[k];
    el.querySelector('.bar i').style.setProperty('--h', `${Math.round(p * 100)}%`); el.querySelector('.hi').textContent = pc(p); el.querySelector('.lo').textContent = pc(q);
    el.title = `${dayName(S.days[TREND_FROM + i], true)}${k ? ` · ${WX_NAME(k)}` : ''} · ${L('chances d’au moins {0} cm : {1} en haut, {2} au village', 'chance of {0} cm or more: {1} at the top, {2} in the village', DAY_CM, pc(p), pc(q))}`;
  });
}
// Under the day: our own seven days added up, then one amount for the second week, from the 51 scenarios
function paintTotals() {
  const el = $('fc-tot'), own = $('fc-days')?.querySelector('button.day') && S.days.slice(0, OWN_DAYS).map(freshOf); if (!el || !own) return;
  const r = v => fmt(v < 10 ? v : Math.round(v / 5) * 5, 0), last = new Intl.DateTimeFormat(locale(), { weekday: 'long', timeZone: 'UTC' }).format(new Date(S.days[OWN_DAYS - 1].label));
  const [t, b] = ['top', 'base'].map(k => own.reduce((a, v) => a + v[k], 0)), rg = v => { const q = snowRange(v, 'mid'); return q ? ` (${r(q[0])}–${r(q[1])})` : ''; }, w = S.week2;
  const rq = q => (q.p90 < 0.5 ? '' : ` (${r(q.p10)}–${r(q.p90)})`), dry = L('pas de neige fraîche', 'no fresh snow'); // no '0 cm (0–0)'
  const span = new Intl.DateTimeFormat(locale(), { day: 'numeric', month: 'long', timeZone: 'UTC' }).formatRange(new Date(S.days[OWN_DAYS].label), new Date(S.days[TO - 1].label));
  el.innerHTML = `<p>${Math.max(t, b) < 0.5 ? L('<b>Jusqu’à {0} :</b> {1}.', '<b>Until {0}:</b> {1}.', last, dry) : L('<b>Jusqu’à {0} :</b> {1} cm{2} en haut, {3} cm{4} au village.', '<b>Until {0}:</b> {1} cm{2} at the top, {3} cm{4} in the village.', last, r(t), rg(t), r(b), rg(b))}</p>`
    + (w?.base && w.top ? `<p>${Math.max(w.top.p90, w.base.p90) < 0.5 ? L('<b>{0} :</b> {1}.', '<b>{0}:</b> {1}.', span, dry) : L('<b>{0} :</b> environ {1} cm{2} en haut, {3} cm{4} au village.', '<b>{0}:</b> about {1} cm{2} at the top, {3} cm{4} in the village.',
      span, r(w.top.p50), rq(w.top), r(w.base.p50), rq(w.base))}</p>` : '')
    + (Math.max(t, b, w?.top?.p90 || 0) < 0.5 ? '' : `<p class="q">${L('Entre parenthèses : fourchette fiable 8 fois sur 10.', 'In brackets: the range that holds 8 times in 10.')}</p>`);
  if (w?.base && w.top) paintFar(w);
  el.hidden = false;
}
// bring the selected day into view inside its strip only: scrollIntoView would also scroll the page
function intoView(sel) {
  let sc = sel?.parentElement; while (sc && sc !== document.body && sc.scrollWidth <= sc.clientWidth) sc = sc.parentElement;
  if (!sc || sc === document.body) return;
  const a = sel.getBoundingClientRect(), r = sc.getBoundingClientRect();
  if (a.left < r.left) sc.scrollLeft -= r.left - a.left + 8; else if (a.right > r.right) sc.scrollLeft += a.right - r.right + 8;
}
function paintDay() {
  { const c = $('map-day'), d = dayName(S.days[S.day], true); // what the map shows, above it
    if (c) { c.textContent = S.snowMode === 'depth' ? L('Carte : neige au sol, {0}', 'Map: snow on the ground, {0}', d) : S.cumul ? L('Carte : neige fraîche d’ici {0}', 'Map: fresh snow until {0}', d) : L('Carte : neige fraîche, {0}', 'Map: fresh snow, {0}', d); } }
  const depth = S.snowMode === 'depth'; const w = S.days[S.day];
  document.querySelectorAll('#tl-control button.day').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.d === S.day)));
  intoView(document.querySelector(`#tl-control .day[data-d="${S.day}"]`));
  const prof = depth ? depthProfile(S.day) : freshProfile(S.day, S.cumul);
  if (depth) S.map?.setSnowDepth(prof, S.pack.grid(S.day)); else S.map?.setFreshSnow(prof, p => { const id = nearestTo([p.lon, p.lat]), v = S.days.slice(S.cumul ? 0 : S.day, S.day + 1).map(x => freshNear(id, x.key, p.z)); return v.includes(null) ? null : v.reduce((a, b) => a + b, 0); });
  const hi = fmt(atZ(prof, TZ), 0), lo = fmt(atZ(prof, BZ), 0);
  const aT = `${L('à', 'at')} ${zm(TZ)}`, aB = `${L('à', 'at')} ${zm(BZ)}`;
  const when = w.d === 0 ? (depth ? (L('Maintenant', 'Now')) : (L('Reste de la journée', 'Rest of today'))) : dayName(w, false);
  let txt = ''; // the new snow of one day: said with the day chosen, at the top
  if (depth) {
    const south = S.pack.depthAt(S.day, TZ, 30, 180), north = S.pack.depthAt(S.day, TZ, 30, 0);
    txt = `${when}${w.d ? (L(', 9 h', ', 9 am')) : ''} · <b>${hi} cm</b> ${aT} <span style="color:var(--ink-2)">(${L('adret', 'south-facing')} ${fmt(south, 0)}, ${L('ubac', 'north-facing')} ${fmt(north, 0)})</span> · ${lo} cm ${aB}`;
  }
  else if (S.cumul) txt = `${L("D'ici", 'Until')} ${w.d === 0 ? (L('ce soir', 'tonight')) : dayName(w, false)} · <b>${hi} cm</b> ${aT} · ${lo} cm ${aB}`;
  $('tl-value').innerHTML = txt;
}

// ---------- main ----------
async function renderAll() {
  if (S.fc) { renderNow(); renderKpis48(); render48(); renderModels(); initSatToggle(); syncMap(); renderBulletin(); }
  if (S.ensStats) render15();
  renderRunsToday();
  renderSeason(); renderCams(); renderArchive(); renderMethods(); renderResort();
}

// Resort identity in the header; the switch keeps the section the reader is looking at
function initSite() {
  $('brand-name').textContent = SITE.name; $('brand').setAttribute('aria-label', SITE.name);
  const sel = $('site-switch'); if (!sel) return;
  sel.value = SITE.id;
  sel.addEventListener('change', () => { location.href = './' + (sel.value === 'corbier' ? '' : `?site=${sel.value}`) + location.hash; });
}

const blank = c => { if (c === null) row('now', '–', '–', ''); else { ['now', 'hs', 'next', 'wind'].forEach(id => row(id, c, c, '')); tab('nt-line-t').textContent = c; tab('nt-line-s').textContent = ''; tab('nt-hs-n').hidden = true; } };
async function main() {
  if (!hasBaked()) document.querySelectorAll('.sum-note').forEach(p => p.remove()); // an old copy of the page
  linkTest();
  document.getElementById('prerender')?.remove(); // static summary written by build-pages.mjs, for search engines
  { const u = $('now-updated');
    if (hasBaked()) u.textContent += ` · ${L('mise à jour en cours…', 'updating…')}`;
    else { u.textContent = L('Chargement de la prévision…', 'Loading the forecast…'); ['now-hs', 'next-snow-v', 'now-line', 'now-wind'].forEach(id => { $(id).textContent = '…'; }); ['now-hs-hint', 'next-snow-t1', 'now-line-hint', 'now-wind-hint'].forEach(id => { $(id).textContent = ''; }); blank('…'); $('resort').hidden = true; } }
  // sections folded by default open when a link or the address points at them
  const unfold = id => { const e = id ? document.getElementById(id) : null, d = e?.querySelector(':scope > details:not(.how)') || e?.parentElement?.closest('.fold > details'); if (d) d.open = true; };
  unfold(location.hash.slice(1)); addEventListener('hashchange', () => unfold(location.hash.slice(1)));
  document.addEventListener('click', e => { const h = e.target.closest?.('a[href^="#"]')?.hash; if (h) unfold(h.slice(1)); }, true);
  initSite();
  initLang();
  ['chart-48', 'chart-alt', 'chart-d15-daily', 'chart-d15-temp', 'chart-d15-cum', 'chart-cmp', 'chart-weekly', 'chart-monthly', 'chart-arch-cum', 'chart-arch-depth', 'chart-arch-totals', 'chart-stripes'].forEach(id => C.observe($(id)));
  initMap();
  initRunsToday($('runs-today'), S, WX_NAME);
  if (ONE) import('./one.js').then(m => m.initOne(S)).catch(e => console.error('one page', e));
  renderCams(); renderMethods();
  D.fetchBaked('resort.json').then(r => { S.resort = r; renderResort(); });
  // how many runs are open, where the resort says it: a tile under the summary, instead of the report's count; else a link to the resort's own page
  runStatus().then(st => {
    const a = $('open-line'); if (!a) return;
    if (st) { S.open = st; a.innerHTML = openTile(st); renderResort(); } else if (!openLink(a, DOMAIN_INFO.runsApp?.official)) return;
    a.hidden = false; fitHero();
  });
  if (SITE.ava?.region && avaOpen(SITE.ava.region)) D.fetchBaked('avalanche.json').then(a => { S.ava = a; renderResort(); });
  const [verif, climate, cal] = await Promise.all([D.fetchBaked('verification.json'), D.fetchBaked('climate.json'), D.fetchBaked('snowcal.json')]);
  // snowpack constants fitted over past winters (scripts/calibrate-snowpack.mjs), used only if they beat the defaults
  S.verif = verif; S.verifTried = true;
  S.cal = cal; if (cal && cal.used && cal.params) SP.setParams(cal.params); renderMethods();
  S.verif = verif; S.climate = climate; S.calib = D.makeCalibration(verif);
  renderArchive();
  const obsP = D.fetchObs(SITE.auto, 168).then(o => { S.obs = o; if (S.fc) { renderNow(); render48(); } if (S.ensStats) render15(); }).catch(e => console.warn('obs', e));
  D.fetchObs(SITE.nivo, 8).then(o => { S.obsC = o; if (S.fc) renderNow(); }).catch(e => console.warn('obs nivo', e));
  // history for the snowpack model, fetched in parallel with the forecast
  const start = SP.seasonStart(S.now);
  const histP = D.fetchHistory(start, S.now), snowP = D.fetchSnowObs(start, S.now);
  try {
    D.fetchCloudLayers().then(c => { S.clouds = c; renderBulletin(); if (document.querySelector('#tl-control .day')) paintDay(); }).catch(e => console.warn('clouds', e));
    loadPeak();
    S.fc = D.applyCalibration(await D.fetchModels(), S.calib, S.now);
    D.fetchPreviousDay(S.calib).then(p => { S.prev = p; renderYesterday(); }).catch(e => console.warn('previous day', e));
    computeConsensus(); computeBands();
    renderNow(); renderKpis48(); render48(); renderModels(); renderBulletin(); renderRunsToday();
    setTimeout(() => { if (S.packTried) return; S.hsLate = true; renderNow(); }, 15000); // the estimate does not come: the station's reading, with its name
    Promise.allSettled([histP, snowP, obsP]).then(async ([h, s]) => {
      if (h.status === 'fulfilled') await runPack(h.value, s.status === 'fulfilled' ? s.value : []);
      else console.warn('history', h.reason);
      S.packTried = true; markMode(); syncMap(); renderNow(); renderBulletin();
    });
    syncMap();
  } catch (e) {
    console.error(e);
    ['chart-48', 'chart-alt', 'chart-cmp', 'fc-days'].forEach(id => $(id).innerHTML = `<div class="error">${t('misc.error')}</div>`);
    $('now-updated').textContent = hasBaked() ? L('Prévision en direct indisponible : valeurs du {0}. Nouvel essai dans quelques minutes.', 'The live forecast is not answering: values from {0}. Trying again in a few minutes.', dayTime(BAKED)) : L('Prévision en direct indisponible. Nouvel essai dans quelques minutes.', 'The live forecast is not answering. Trying again in a few minutes.');
    $('now-updated').classList.add('late'); if (!hasBaked()) ['now-hs', 'next-snow-v', 'now-line', 'now-wind'].forEach(id => { $(id).textContent = '–'; }); blank(hasBaked() ? null : '–');
    S.now = Date.now() - REFRESH + 5 * 60e3; // refresh() tries again in 5 minutes
  }
  render15();
  renderSeason();
  // nav highlight
  const links = [...document.querySelectorAll('.nav a')];
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) links.forEach(a => a.classList.toggle('active', (a.dataset.ids || a.getAttribute('href').slice(1)).split(' ').includes(e.target.id))); }), { rootMargin: '-40% 0px -55% 0px' });
  ['now', 'fc', 'charts', 'map-sec', 'models', 'season', 'cams', 'archive', ...(ONE ? ['runs-today', 'runs'] : [])].forEach(id => $(id) && io.observe($(id)));
  // keep a page left open current: everything live is fetched again every 30 minutes while it is visible
  setInterval(() => { if (!document.hidden && Date.now() - S.now > REFRESH) refresh(); }, 60e3);
  document.addEventListener('visibilitychange', () => { if (!document.hidden && Date.now() - S.now > REFRESH) refresh(); });
}

const REFRESH = 30 * 60e3;
let refreshing = false;
async function refresh() {
  if (refreshing) return; refreshing = true;
  try {
    const now = Date.now(); const start = SP.seasonStart(now);
    const histP = D.fetchHistory(start, now), snowP = D.fetchSnowObs(start, now);
    const [fc, obs, obsC] = await Promise.all([D.fetchModels(), D.fetchObs(SITE.auto, 168).catch(() => S.obs), D.fetchObs(SITE.nivo, 8).catch(() => S.obsC)]);
    S.now = now; S.obs = obs; S.obsC = obsC;
    D.fetchBaked('resort.json').then(r => { if (r) { S.resort = r; renderResort(); } });
    if (SITE.ava?.region && avaOpen(SITE.ava.region)) D.fetchBaked('avalanche.json').then(a => { if (a) { S.ava = a; renderResort(); } });
    D.fetchCloudLayers().then(c => { S.clouds = c; renderBulletin(); if (document.querySelector('#tl-control .day')) paintDay(); }).catch(e => console.warn('clouds', e));
    loadPeak();
    S.fc = D.applyCalibration(fc, S.calib, S.now);
    computeConsensus(); computeBands();
    const [h, s] = await Promise.allSettled([histP, snowP]);
    if (h.status === 'fulfilled') await runPack(h.value, s.status === 'fulfilled' ? s.value : []);
    markMode(); S.ens = null;
    renderAll(); render15();
  } catch (e) { console.warn('refresh', e); S.now = Date.now() - REFRESH + 5 * 60e3; } // retry in 5 minutes
  finally { refreshing = false; }
}

main();
