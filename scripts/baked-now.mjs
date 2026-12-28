// The summary at the top of a resort page, written into the HTML at each publication from the village's snow profile (hourly) and the
// avalanche bulletin: what a reader sees before the live forecast answers, when it does not, or without JavaScript. Always dated.
import fs from 'node:fs';
import { Lin, Pin, LOCALE } from '../assets/i18n/index.js';
import { depthAt, fcAt } from '../assets/js/run-weather.js';
import { avaText, avaSource } from '../assets/js/ava-text.js';
import { avaOpen } from '../assets/js/ava-open.js';

const read = {}, json = f => { if (!(f in read)) { try { read[f] = JSON.parse(fs.readFileSync(f, 'utf8')); } catch { read[f] = null; } } return read[f]; };
const HOUR = 3600e3, esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

export function bakedNow(S, lang) {
  const L = (fr, en, ...a) => Lin(lang, fr, en, ...a), P = o => Pin(lang, o), dir = `${S.domain}/data/`;
  const n = v => new Intl.NumberFormat(LOCALE[lang]).format(Math.round(v)), zm = z => `${n(z)} m`;
  const fmt = (t, o) => new Intl.DateTimeFormat(LOCALE[lang], { timeZone: 'Europe/Paris', ...o }).format(new Date(t));
  const day = d => fmt(`${d.date}T12:00Z`, { weekday: 'long' }), hm = { weekday: 'long', hour: '2-digit', minute: '2-digit' };
  const p = json(`${dir}${S.dataDir || ''}snowprofile.json`), ok = p?.cm?.length && Date.now() - Date.parse(p.time) < 48 * HOUR;
  const out = { BAKEDAT: '', BAKEDNOTE: '', B_HS: '–', B_HSHINT: '', B_NEXT: '–', B_NEXTHINT: '', B_LINE: '–', B_LINEHINT: '', B_WIND: '–', B_WINDHINT: '', B_AVA: ava() };
  if (!ok) return { ...out, BAKEDNOTE: esc(L('Pas de valeurs récentes pour ce village.', 'No recent values for this village.')) };
  const r5 = z => { const v = depthAt(p, z); return n(v < 10 ? v : Math.round(v / 5) * 5); };
  out.BAKEDAT = p.time;
  out.BAKEDNOTE = esc(L('Valeurs du {0}', 'Values from {0}', fmt(p.time, { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })));
  out.B_HS = `${r5(S.base.z)}<i>/</i>${r5(S.top.z)}<small>cm</small>`;
  out.B_HSHINT = esc(p.stations === 0 ? L('village / en haut, modèle seul, sans station proche', 'village / top, model only, no station nearby') : L('village / en haut, estimation', 'village / top, estimate'));
  const days = (p.fc?.days || []).filter(d => Date.parse(`${d.date}T17:00Z`) > Date.now()); if (!days.length) return out;
  const snow = days.find(d => fcAt(p.fc, d.cm, S.top.z) >= 3), wet = days.find(d => d.line), windy = days[0];
  if (snow) {
    out.B_NEXT = esc(day(snow));
    out.B_NEXTHINT = esc(L('≈ {0} en haut, ≈ {1} au village', '≈ {0} at the top, ≈ {1} in the village', `${n(fcAt(p.fc, snow.cm, S.top.z))} cm`, `${n(fcAt(p.fc, snow.cm, S.base.z))} cm`));
  } else { out.B_NEXT = '0<small>cm</small>'; out.B_NEXTHINT = esc(L('pas de neige notable d’ici {0}', 'no notable snow by {0}', day(days.at(-1)))); }
  if (wet) { out.B_LINE = `${n(Math.round((wet.line[0] + wet.line[1]) / 100) * 50)}<small>m</small>`; out.B_LINEHINT = esc(`${day(wet)}${wet.line[0] === wet.line[1] ? '' : ` · ${n(wet.line[0])} – ${zm(wet.line[1])}`}`); }
  else out.B_LINEHINT = esc(L('temps sec d’ici {0}', 'dry until {0}', day(days.at(-1))));
  const g = windy.peak ?? windy.gust;
  if (g != null) { out.B_WIND = `${n(Math.round(g / 5) * 5)}<small>km/h</small>`; out.B_WINDHINT = esc(windy.peak == null ? L('rafales au village, {0}', 'gusts in the village, {0}', day(windy)) : L('rafales en haut, {0}', 'gusts at the top, {0}', day(windy))); }
  return out;

  // same rules as renderResort() in app.js, which replaces it
  function ava() {
    const box = (cls, badge, t1, t2) => `<a class="resort" id="resort"${t1 ? '' : ' hidden'} target="_blank" rel="noopener" href="${esc(S.ava?.url || 'https://www.avalanches.org/')}">
        <div class="ava${cls}" id="ava" aria-hidden="true"><b id="ava-n">${badge}</b></div>
        <div><div class="t1" id="resort-t1">${esc(t1)}</div><div class="t2" id="resort-t2">${esc(t2)}</div></div>
      </a>`;
    if (S.ava?.region) {
      if (!avaOpen(S.ava.region)) return box('', '–', L('Bulletin d’avalanches officiel', 'Official avalanche bulletin'), `${S.ava.service}, ${P(S.ava)}`);
      const a = json(`${dir}avalanche.json`)?.regions?.[S.ava.region];
      if (!a || (a.validTo && Date.parse(a.validTo) < Date.now())) return box('', '–', '', '');
      const x = avaText(L, zm, a);
      return box(` l${x.top}`, x.badge, x.title, avaSource(L, P, S.ava) + (a.validTo ? ` · ${L('valable jusqu’à {0}', 'valid until {0}', fmt(a.validTo, hm))}` : ''));
    }
    const R = S.avaMassif && json(`${dir}${S.report ? S.dataDir || '' : ''}resort.json`), lvl = R && Date.now() - Date.parse(R.fetched) < 48 * HOUR && R.stations?.map(s => s.avalancheLevel).find(v => v);
    if (!lvl) return box('', '–', '', '');
    const x = avaText(L, zm, { level: lvl });
    return box(` l${lvl}`, x.badge, x.title, avaSource(L, P, S.ava));
  }
}
