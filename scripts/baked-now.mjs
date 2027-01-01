// The summary at the top of a resort page, written into the HTML at each publication from the village's snow profile (hourly) and the
// avalanche bulletin: what a reader sees before the live forecast answers, when it does not, or without JavaScript. Always dated.
import { firstDay } from '../assets/js/first-day.js';
import fs from 'node:fs';
import { Lin, Pin, LOCALE } from '../assets/i18n/index.js';
import { depthAt, fcAt, atElev, STRONG } from '../assets/js/run-weather.js';
import { avaText, avaSource, avaWho, avaOff } from '../assets/js/ava-text.js';
import { prices } from './ski-finder.mjs';
import { avaOpen } from '../assets/js/ava-open.js';

const read = {}, json = f => { if (!(f in read)) { try { read[f] = JSON.parse(fs.readFileSync(f, 'utf8')); } catch { read[f] = null; } } return read[f]; };
const HOUR = 3600e3, esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

// Snowfall since 1 November at the top against 1991-2020: { q: ratio, last: day (ms) }, or null when it cannot be said
export function versusNormal(S) {
  const c = json(`${S.domain}/data/${S.dataDir || ''}climate.json`)?.top; if (c?.method !== 'pt' || !c.current?.length) return null;
  const i = c.current.length - 1, last = Date.UTC(c.currentWinter - 1, 10, 1 + i), usual = c.pct.p50[i];
  return i < 20 || !(usual >= 15) || c.current[i] == null || Date.now() - last > 16 * 24 * HOUR ? null : { q: c.current[i] / usual, last };
}

export function bakedNow(S, lang) {
  const L = (fr, en, ...a) => Lin(lang, fr, en, ...a), P = o => Pin(lang, o), dir = `${S.domain}/data/`;
  const n = v => new Intl.NumberFormat(LOCALE[lang]).format(Math.round(v)), zm = z => `${n(z)} m`;
  const fmt = (t, o) => firstDay(new Intl.DateTimeFormat(LOCALE[lang], { timeZone: 'Europe/Paris', ...o }).format(new Date(t)), lang);
  const day = d => fmt(`${d.date}T12:00Z`, { weekday: 'long' }), hm = { weekday: 'long', hour: '2-digit', minute: '2-digit' };
  const p = json(`${dir}${S.dataDir || ''}snowprofile.json`), ok = p?.cm?.length && Date.now() - Date.parse(p.time) < 48 * HOUR;
  const out = { BAKEDAT: '', BAKEDNOTE: '', B_HS: '–', B_HSHINT: '', B_NEXT: '–', B_NEXTHINT: '', B_LINE: '–', B_LINEHINT: '', B_WIND: '–', B_WINDHINT: '', B_WINDCLS: '', B_AVA: ava(), B_NOTES: '', B_PRICE: price() };
  let change = null; // a large change since yesterday: said in the table, not under Details
  const T = { now: ['…', '…', ''], hs: ['–', '–', '', ''], next: ['–', '–', ''], wind: ['–', '–', ''], line: ['–', ''] }, cell = (v, u) => `${v}<small>${u}</small>`, done = o => ({ ...o, B_TAB: table() });
  if (!ok) return done({ ...out, BAKEDNOTE: esc(L('Pas de valeurs récentes pour ce village.', 'No recent values for this village.')) });
  const diff = since();
  out.B_NOTES = [normal(), diff].filter(Boolean).map(x => `<p class="sum-note">${esc(x)}</p>`).join('\n    ');
  const r5 = z => { const v = depthAt(p, z); return n(v < 10 ? v : Math.round(v / 5) * 5); };
  out.BAKEDAT = p.time;
  out.BAKEDNOTE = esc(L('Valeurs du {0}', 'Values from {0}', fmt(p.time, { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })));
  out.B_HS = `${r5(S.base.z)}<i>/</i>${r5(S.top.z)}<small>cm</small>`;
  out.B_HSHINT = esc(p.stations === 0 ? L('village / en haut, modèle seul, aucun poste proche', 'village / top, model only, no station nearby') : L('village / en haut, estimation', 'village / top, estimate'));
  T.hs = [cell(r5(S.base.z), 'cm'), cell(r5(S.top.z), 'cm'), esc(p.stations === 0 ? L('modèle seul, aucun poste proche', 'model only, no station nearby') : L('estimation', 'estimate')), ''];
  const days = (p.fc?.days || []).filter(d => Date.parse(`${d.date}T17:00Z`) > Date.now()); if (!days.length) return done(out);
  const snow = days.find(d => fcAt(p.fc, d.cm, S.top.z) >= 3), wet = days.find(d => d.line), windy = days[0];
  if (snow) {
    out.B_NEXT = esc(day(snow));
    out.B_NEXTHINT = esc(L('≈ {0} en haut, ≈ {1} au village', '≈ {0} at the top, ≈ {1} in the village', `${n(fcAt(p.fc, snow.cm, S.top.z))} cm`, `${n(fcAt(p.fc, snow.cm, S.base.z))} cm`));
    T.next = [cell(n(fcAt(p.fc, snow.cm, S.base.z)), 'cm'), cell(n(fcAt(p.fc, snow.cm, S.top.z)), 'cm'), esc(day(snow))];
  } else { out.B_NEXT = '0<small>cm</small>'; out.B_NEXTHINT = esc(L('pas de neige notable d’ici {0}', 'no notable snow by {0}', day(days.at(-1)))); T.next = [cell(0, 'cm'), cell(0, 'cm'), out.B_NEXTHINT]; }
  if (wet) { out.B_LINE = `${n(Math.round((wet.line[0] + wet.line[1]) / 100) * 50)}<small>m</small>`; out.B_LINEHINT = esc(`${day(wet)}${wet.line[0] === wet.line[1] ? '' : ` · ${n(wet.line[0])} – ${zm(wet.line[1])}`}`); }
  else out.B_LINEHINT = esc(L('temps sec d’ici {0}', 'dry until {0}', day(days.at(-1))));
  T.line = [out.B_LINE, out.B_LINEHINT];
  const g = windy.peak ?? windy.gust, k5 = v => (v == null ? '–' : cell(n(Math.round(v / 5) * 5), 'km/h'));
  T.wind = [k5(windy.gust), k5(windy.peak), esc(day(windy))];
  if (g != null) { out.B_WIND = `${n(Math.round(g / 5) * 5)}<small>km/h</small>`; out.B_WINDCLS = windy.peak != null && Math.round(g / 5) * 5 >= STRONG ? ' warn-n' : ''; out.B_WINDHINT = esc(windy.peak == null ? L('rafales au village, {0}', 'gusts in the village, {0}', day(windy)) : L('rafales en haut, {0}', 'gusts at the top, {0}', day(windy))); }
  return done(out);

  // one table for every screen: top and village in two columns, the top first like the day table (app.js fills the cells by their ids)
  function table() {
    const row = (id, label, [b, t, sub], cls = '', warn = '') => `<tr id="nt-${id}"${cls}><th scope="row">${label}<small id="nt-${id}-s">${sub}</small></th><td class="num${warn}" id="nt-${id}-t">${t}</td><td class="num" id="nt-${id}-b">${b}</td></tr>`;
    return `<table class="now-tab" id="now-tab">
      <thead><tr><td></td><th scope="col">${esc(L('En haut', 'Top'))}<small>${zm(S.top.z)}</small></th><th scope="col">${esc(L('Village', 'Village'))}<small>${zm(S.base.z)}</small></th></tr></thead>
      <tbody>${row('now', esc(L('En ce moment', 'Right now')), T.now)}
      ${row('hs', esc(L('Neige au sol', 'Snow on the ground')), T.hs, ' class="snow"')}
      <tr class="note" id="nt-hs-n"${T.hs[3] ? '' : ' hidden'}><td colspan="3">${T.hs[3] || ''}</td></tr>
      ${row('next', esc(L('Prochaine neige', 'Next snowfall')), T.next, ' class="snow"')}
      ${change ? `<tr class="chg"><td colspan="3"><span>${change.up ? '▲' : '▼'} ${esc(change.t)}</span></td></tr>` : ''}
      ${row('wind', esc(L('Rafales les plus fortes', 'Strongest gusts')), T.wind, '', out.B_WINDCLS)}
      <tr id="nt-line"><th scope="row">${esc(L('Limite pluie-neige', 'Rain–snow line'))}<small id="nt-line-s">${T.line[1]}</small></th><td class="num" colspan="2" id="nt-line-t">${T.line[0]}</td></tr></tbody>
    </table>`;
  }

  // Snowfall since 1 November at the top of the runs against 1991-2020: the same calculation for every winter (climate.json top, update-climate.mjs).
  // In words, and rounded to 10 %: the typical error against measured snow is about 20 points. The source runs about a week late, so the line gives its date.
  function normal() {
    const v = versusNormal(S); if (!v) return '';
    const { q, last } = v, word = q < 0.6 ? L('beaucoup moins que d’habitude', 'much less than usual') : q < 0.8 ? L('moins que d’habitude', 'less than usual') : q <= 1.2 ? L('à peu près comme d’habitude', 'about as usual')
      : q <= 1.5 ? L('plus que d’habitude', 'more than usual') : L('beaucoup plus que d’habitude', 'much more than usual');
    return L('Neige tombée en haut des pistes entre le 1ᵉʳ novembre et le {0} : {1} (≈ {2} % de la normale 1991–2020, calculée et non mesurée).', 'Snow fallen at the top from 1 November to {0}: {1} (≈ {2} % of the 1991–2020 normal, calculated, not measured).', fmt(last, { day: 'numeric', month: 'long' }), word, n(Math.round(q * 10) * 10));
  }

  // What changed since yesterday: this morning's forecast and yesterday morning's (rec, rec.prev: forecast/record.mjs) for the same six days
  // at the top of the runs, and the snow on the ground of the two mornings. Nothing without both, or when neither sees snow.
  function since() {
    const rec = p.rec, q = rec?.prev, ms = k => Date.UTC(+k.slice(0, 4), +k.slice(4, 6) - 1, +k.slice(6, 8)); if (!q?.us || rec.from !== new Date().toISOString().slice(0, 10).replaceAll('-', '') || ms(rec.from) - ms(q.from) !== 24 * HOUR) return '';
    const at = v => atElev(v, rec.z0, rec.dz, S.top.z), sum = (us, a, b) => { let s = 0; for (let i = a; i <= b; i++) { if (!us[i] || us[i].some(x => x === null)) return null; s += at(us[i]); } return s; }, r = v => n(v < 10 ? v : Math.round(v / 5) * 5);
    const a = sum(q.us, 1, 6), b = sum(rec.us, 0, 5), out = [];
    const until = fmt(ms(rec.from) + 6 * 24 * HOUR, { weekday: 'long', day: 'numeric', month: 'long' });
    const day6 = fmt(ms(rec.from) + 6 * 24 * HOUR, { weekday: 'long' });
    if (a !== null && b !== null && Math.abs(a - b) >= Math.max(15, 0.3 * a)) change = { up: b > a, t: b > a ? L('{0} cm de plus en haut d’ici {1} matin que dans la prévision d’hier', '{0} cm more at the top by {1} morning than in yesterday’s forecast', r(b - a), day6) : L('{0} cm de moins en haut d’ici {1} matin que dans la prévision d’hier', '{0} cm less at the top by {1} morning than in yesterday’s forecast', r(a - b), day6) };
    else if (a !== null && b !== null && Math.max(a, b) >= 3) out.push(Math.abs(a - b) < Math.max(3, 0.1 * a) ? L('Prévision de neige en haut jusqu’à {0} : presque la même qu’hier.', 'Snow forecast for the top until {0}: almost the same as yesterday’s.', until)
      : b > a ? L('Prévision de neige en haut jusqu’à {0} : environ {1} cm de plus que celle d’hier.', 'Snow forecast for the top until {0}: about {1} cm more than yesterday’s.', until, r(b - a))
        : L('Prévision de neige en haut jusqu’à {0} : environ {1} cm de moins que celle d’hier.', 'Snow forecast for the top until {0}: about {1} cm less than yesterday’s.', until, r(a - b))); // the change only: a second total beside "next snowfall" confused readers
    const h = rec.cm && q.cm ? Math.round(at(rec.cm) - at(q.cm)) : 0;
    if (Math.abs(h) >= 2) out.push(L('Neige au sol en haut depuis hier matin : {0} cm (estimation).', 'Snow on the ground at the top since yesterday morning: {0} cm (estimate).', `${h > 0 ? '+' : '−'}${Math.abs(h)}`));
    return out.join(' ');
  }

  // the adult day pass in high season, the price of /forfaits/
  function price() {
    const x = prices()[S.domain]; if (!x) return '';
    const v = x.cur ? x.own : x.eur, m = new Intl.NumberFormat(LOCALE[lang], { style: 'currency', currency: x.cur || 'EUR', minimumFractionDigits: v % 1 ? 2 : 0 }).format(v);
    return `<div class="tile"><b class="num">${esc(m)}</b><span>${esc(L('forfait adulte, 1 jour en haute saison', 'adult day pass, high season'))}</span></div>`;
  }

  // same rules as renderResort() in app.js, which replaces it
  function ava() {
    const box = (cls, badge, t1, t2) => `<a class="resort" id="resort"${t1 ? '' : ' hidden'} target="_blank" rel="noopener" href="${esc(S.ava?.url || 'https://www.avalanches.org/')}">
        <div class="ava${cls}" id="ava" aria-hidden="true"><b id="ava-n">${badge}</b></div>
        <div><div class="t1" id="resort-t1">${esc(t1)}</div><div class="t2" id="resort-t2">${esc(t2)}</div></div>
      </a>`;
    const link = () => (S.ava?.url ? box('', '–', L('Risque d’avalanche : voir le bulletin officiel', 'Avalanche danger: see the official bulletin'), `${L('Niveau non disponible ici', 'Level not available here')} · ${avaWho(L, P, S.ava)}`) : box('', '–', '', ''));
    if (S.ava?.region) {
      if (!avaOpen(S.ava.region)) return link();
      const a = json(`${dir}avalanche.json`)?.regions?.[S.ava.region];
      if (!a || (a.validTo && Date.parse(a.validTo) < Date.now())) return link();
      const x = avaText(L, zm, a);
      return box(` l${x.top}`, x.badge, x.title, avaOff(L) + ' · ' + avaSource(L, P, S.ava) + (a.validTo ? ` · ${L('valable jusqu’à {0}', 'valid until {0}', fmt(a.validTo, hm))}` : ''));
    }
    const R = S.avaMassif && json(`${dir}${S.report ? S.dataDir || '' : ''}resort.json`), lvl = R && Date.now() - Date.parse(R.fetched) < 24 * HOUR && R.stations?.map(s => s.avalancheLevel).find(v => v);
    if (!lvl) return link();
    const x = avaText(L, zm, { level: lvl });
    return box(` l${lvl}`, x.badge, x.title, `${avaOff(L)} · ${avaSource(L, P, S.ava)} · ${L('lu {0}', 'read {0}', fmt(R.fetched, hm))}`);
  }
}
