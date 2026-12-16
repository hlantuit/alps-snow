// Which runs are open: the last reading of the resort's own run report (<domain>/data/open.json, written by
// scripts/update-open.mjs during ski hours). A run without an entry is unknown and nothing is said about it.
import { L, locale } from './i18n.js';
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
  return { of: id => by.get(id) || null, isShut: id => running && by.get(id) === 'closed', running, count, when: when(at), source: j.source };
}
const day = d => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Paris' }).format(d);
function when(at) {
  const h = new Intl.DateTimeFormat(locale(), { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Paris' }).format(at);
  return day(at) === day(Date.now()) ? L('aujourd’hui à {0}', 'today at {0}', h) : L('hier à {0}', 'yesterday at {0}', h);
}
export const statusWord = k => ({ open: L('ouverte', 'open'), part: L('partiellement ouverte', 'partly open'), plan: L('ouverture prévue', 'due to open'), closed: L('fermée', 'closed') })[k] || '';
export const statusSource = s => (s.source === 'open-piste' ? L('Source : <a href="https://open-piste.raed.dev">open-piste</a> (CC BY 4.0), d’après les bulletins Lumiplan des stations.', 'Source: <a href="https://open-piste.raed.dev">open-piste</a> (CC BY 4.0), from the resorts’ Lumiplan reports.') : L('Source : plan interactif de la station (Lumiplan).', 'Source: the resort’s interactive map (Lumiplan).'));
