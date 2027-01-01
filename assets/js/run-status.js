// Which runs are open: the last reading of the resort's own run report (<domain>/data/open.json, written by
// scripts/update-open.mjs during ski hours). A run without an entry is unknown: said so, dashed on the map, never proposed as open.
import { L, fmt, locale } from './i18n.js';
import { DOMAIN_INFO } from './config.js';
import { dataUrl } from './site.js';

// areas read from open-piste (CC BY 4.0), with its resorts; areas with an official Lumiplan map are read from that map
export const OPEN_PISTE = {
  'portes-du-soleil': ['avoriaz', 'chatel', 'les-gets', 'morzine', 'pds'], 'grand-massif': ['flaine', 'les-carroz', 'morillon', 'samoens', 'grand-massif'],
  'vallee-de-chamonix': ['chamonix', 'les-houches'], 'galibier-thabor': ['valloire', 'valmeinier', 'galibier-thabor'], valfrejus: ['valfrejus'],
  'la-norma': ['la-norma'], 'isola-2000': ['isola-2000'], 'le-seignus': ['seignus'],
};
const MAX_AGE = 26 * 36e5; // a day and a bit: the afternoon's reading still serves in the evening and early next morning
const COVERED = !!DOMAIN_INFO.runs?.OFFICIAL || DOMAIN_INFO.id in OPEN_PISTE;

let wait = null, got = 0;
// { of(id): 'open' | 'part' | 'plan' | 'closed' | null, isShut(id), count, when, source } or null
export function runStatus() {
  if (!COVERED) return Promise.resolve(null);
  if (!wait || Date.now() - got > 15 * 6e4) { got = Date.now(); wait = fetch(`${dataUrl('meteo')}open.json?t=${Math.floor(Date.now() / 6e5)}`).then(r => (r.ok ? r.json() : null)).then(read).catch(() => null); }
  return wait;
}
function read(j) {
  const at = Date.parse(j?.at); if (!j || j.held || !(Date.now() - at < MAX_AGE)) return null;
  const by = new Map(); for (const k of ['open', 'part', 'plan', 'closed']) for (const id of j[k] || []) by.set(id, k);
  if (!by.size) return null;
  const count = { open: (j.open || []).length, part: (j.part || []).length, plan: (j.plan || []).length, closed: (j.closed || []).length };
  const running = count.open + count.part + count.plan > 0; // an area that is not open yet: nothing to sort out
  const early = count.plan > count.open + count.part; // in the morning a resort announces runs before it opens them
  return { early, of: id => by.get(id) || null, isShut: id => running && by.get(id) === 'closed', isUnknown: id => running && !by.has(id), running, count, today: day(at) === day(Date.now()), when: when(at), source: j.source };
}
const day = d => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Paris' }).format(d);
function when(at) {
  const h = new Intl.DateTimeFormat(locale(), { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Paris' }).format(at);
  return day(at) === day(Date.now()) ? L('aujourd’hui à {0}', 'today at {0}', h) : L('hier à {0}', 'yesterday at {0}', h);
}
export const statusWord = k => ({ open: L('ouverte', 'open'), part: L('partiellement ouverte', 'partly open'), plan: L('ouverture prévue', 'due to open'), closed: L('fermée', 'closed') })[k] || '';
const openWords = s => (s.early ? L('pistes annoncées pour la journée, relevé {0}', 'Runs due to open, read {0}', s.when) : s.running ? L('pistes ouvertes {0}', 'Runs open {0}', s.when) : L('Aucune piste n’était ouverte au dernier relevé ({0}).', 'No run was open at the last reading ({0}).', s.when));
export const colourWord = c => ({ green: L('verte', 'green'), blue: L('bleue', 'blue'), red: L('rouge', 'red'), black: L('noire', 'black') })[c] || '';
export const unknownRuns = (s, runs) => runs.filter(r => r.name && !r.liaison && r.colour !== 'off' && s.isUnknown(r.id)).length;
const openSum = s => [s.count.open + s.count.part + (s.early ? s.count.plan : 0), s.count.open + s.count.part + s.count.plan + s.count.closed];
// how many runs are open, for the summary
export const openTile = s => (s.running ? `<b class="num">${fmt(openSum(s)[0])}<small>/${fmt(openSum(s)[1])}</small></b><span>${openWords(s)}</span>` : `<span>${openWords(s)}</span>`);
// without a reading: the resort's own page of open lifts and runs (`runsApp.official.open` in the area file), else its site
export function openLink(a, official) {
  const url = official?.open || official?.url; if (!url) return false;
  const w = document.createElement('strong'); w.textContent = L('Quelles pistes sont ouvertes ?', 'Which runs are open?');
  a.href = url; a.target = '_blank'; a.rel = 'noopener'; a.replaceChildren(w, ` ${L('Voir sur le site de la station', 'See the resort’s own site')} (${new URL(url).hostname.replace(/^www\./, '')})\u00a0↗`);
  return true;
}
// the same with the count of each colour (runs: the area's run list) and the source
export function openBoard(s, runs) {
  const by = ['green', 'blue', 'red', 'black'].map(c => { const k = runs.filter(r => r.colour === c).map(r => s.of(r.id)).filter(Boolean); return [c, k.filter(x => x === 'open' || x === 'part' || s.early && x === 'plan').length, k.length]; }).filter(x => x[2]);
  const un = s.running ? unknownRuns(s, runs) : 0;
  return `<div class="open-board">${s.running ? `<span class="n">${fmt(openSum(s)[0])}<small>/${fmt(openSum(s)[1])}</small></span>` : ''}<span class="w"><b>${openWords(s)}</b>${s.count.plan && !s.early ? L('Ouverture prévue : {0}.', 'Due to open: {0}.', fmt(s.count.plan)) : ''}${un ? ` ${un === 1 ? L('1 piste : état inconnu.', '1 run: state not known.') : L('{0} pistes : état inconnu.', '{0} runs: state not known.', fmt(un))}` : ''}</span>${s.running ? `<ul>${by.map(([c, o, n]) => `<li><i class="dot ${c}"></i><span>${o}<small>/${n}</small><em>${colourWord(c)}</em></span></li>`).join('')}</ul>` : ''}</div><p class="note">${statusSource(s)}</p>`;
}
export const statusSource = s => (s.source === 'open-piste' ? L('Source : <a href="https://open-piste.raed.dev">open-piste</a> (CC BY 4.0), d’après les bulletins Lumiplan des stations.', 'Source: <a href="https://open-piste.raed.dev">open-piste</a> (CC BY 4.0), from the resorts’ Lumiplan reports.') : L('Source : plan interactif de la station (Lumiplan).', 'Source: the resort’s interactive map (Lumiplan).'));
