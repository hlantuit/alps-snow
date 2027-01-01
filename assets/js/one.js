// A village page (/<village>/) holds everything about the resort: the weather, with the runs app (assets/pistes/) mounted in
// its #runs section and a run's card in a panel over the map. The runs app is fetched only when its section comes near
// the screen or a run is opened. Addresses: #/<view> for the runs tools, #/piste/<id> for a run; the page's own
// sections keep plain anchors (#h48).
import { L } from './i18n.js';
import { pageUrl, dataUrl } from './site.js';
import { runStatus } from './run-status.js';

const $ = id => document.getElementById(id);
const COLS = ['green', 'blue', 'red', 'black'];
const PHONE = matchMedia('(max-width: 760px)'), NARROW = matchMedia('(max-width: 960px)');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fold = t => t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const isRun = h => h.startsWith('#/piste/');
const runOf = () => { try { return isRun(location.hash) ? decodeURIComponent(location.hash.slice(8)) : null; } catch { return null; } };
let S = null, app = null, openId = null, before = '', opener = null;

const runsApp = () => app ||= import('../pistes/js/app.js').catch(e => {
  app = null; console.error(e); const t = `<p class="empty">${L('Les données n’ont pas pu être chargées.', 'The data could not be loaded.')}</p>`;
  $('app').innerHTML = t; if (openId) $('run-body').innerHTML = t;
});
const base = () => S.map?.base;

export function initOne(state) {
  S = state;
  new IntersectionObserver((es, io) => { if (es.some(e => e.isIntersecting)) { io.disconnect(); runsApp(); } }, { rootMargin: '700px 0px' }).observe($('runs'));
  mapTools();
  document.addEventListener('click', links);
  document.addEventListener('run-spot', e => { base()?.point(openId ? e.detail : null); if (openId && e.detail) reveal(e.detail); }); // the reader goes along the run's profile
  $('run-close').onclick = close;
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && openId) close(); });
  addEventListener('hashchange', e => { const was = new URL(e.oldURL).hash; if (runOf() && !isRun(was)) before = was; sync(); });
  sync();
  // opened straight on a section, or sent to one by the menu
  const at = runOf() ? null : location.hash.startsWith('#/') ? $('runs') : $(location.hash.slice(1));
  if (at) { at.scrollIntoView({ behavior: 'instant' }); hold(at); }
  document.addEventListener('click', e => { const a = e.target.closest?.('#nav a[href^="#"]'); if (a) hold($(a.hash.slice(1))); });
}

// stay on a section while the ones above it fill in (the runs load when the page passes them), until the reader moves
let release = null;
function hold(at) {
  release?.(); if (!at) return;
  let first = true; // an observer always reports once at the start
  const ro = new ResizeObserver(() => { if (first) first = false; else at.scrollIntoView({ behavior: 'instant' }); });
  const evs = ['wheel', 'touchstart', 'pointerdown', 'keydown'], timer = setTimeout(() => release?.(), 10000);
  release = () => { ro.disconnect(); clearTimeout(timer); evs.forEach(ev => removeEventListener(ev, release)); release = null; };
  ro.observe(document.body); evs.forEach(ev => addEventListener(ev, release, { passive: true }));
}

// the address decides what is open, so the browser's back button closes a run
function sync() {
  if (location.hash.startsWith('#/')) runsApp();
  const id = runOf(), p = $('run-panel');
  if (id === openId) return;
  base()?.point(null);
  if (id) {
    if (!openId) opener = document.activeElement;
    $('run-full').href = pageUrl('pistes', id);
    try { window.goatcounter?.count?.({ path: new URL(pageUrl('pistes', id)).pathname }); } catch { /* visit counts only */ }
    $('run-body').innerHTML = `<p class="empty">${L('Chargement…', 'Loading…')}</p>`;
    p.hidden = false; p.scrollTop = 0; p.focus({ preventScroll: true });
    base()?.loaded.then(b => {
      if (runOf() !== id || !b.pistes?.features.some(f => f.properties.id === id)) return;
      b.focus(id, PHONE.matches ? 50 : { top: 90, bottom: 90, left: Math.min(440, innerWidth * 0.3), right: Math.min(540, innerWidth * 0.42) });
    });
  } else { p.hidden = true; base()?.select(null); opener?.focus?.({ preventScroll: true }); opener = null; }
  openId = id; shownFor = null;
  if (!id && wasAt !== null) { scrollTo({ top: wasAt, behavior: 'instant' }); wasAt = null; }
}
// the reader goes along the profile but the point is off the screen or under the panel: the page behind brings the map, and the
// run into the part left free. Once per run; closing it puts the page back
let shownFor = null, wasAt = null;
function reveal(ll) {
  const b = base(); if (!b?.ready || shownFor === openId) return; shownFor = openId;
  const box = b.map.getContainer().getBoundingClientRect(), pan = $('run-panel').getBoundingClientRect(), q = b.map.project(ll), low = PHONE.matches;
  const x = box.left + q.x, y = box.top + q.y, right = low ? innerWidth : pan.left, bottom = low ? pan.top : innerHeight;
  if (x > 15 && x < right - 15 && y > 15 && y < bottom - 15 && q.y > 0 && q.y < box.height) return;
  wasAt ??= scrollY; scrollBy({ top: box.top, behavior: 'instant' });
  const free = Math.max(0, box.height - bottom);
  b.focus(openId, low ? { top: 30, bottom: free + 30, left: 40, right: 40 } : { top: 90, bottom: free + 60, left: Math.min(440, innerWidth * 0.3), right: Math.min(540, innerWidth * 0.42) });
}
// back to the address the reader had before opening a run, without moving the page
function close() { history.pushState(null, '', location.pathname + location.search + before); sync(); }

// links to a run's page open the panel here, links to the runs page lead to the section; a new tab (Ctrl, middle button) gets the real address
function links(e) {
  const a = e.target.closest?.('a[href]');
  if (!a || e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey || a.id === 'run-full' || a.closest('.langs')) return;
  const u = new URL(a.href, location.href); if (u.origin !== location.origin) return;
  const runs = new URL(pageUrl('pistes')).pathname, rest = u.pathname.startsWith(runs) ? u.pathname.slice(runs.length).replace(/\/$/, '') : null;
  const to = rest === '' ? (u.hash.startsWith('#/') ? u.hash : '#runs') : rest && !rest.includes('/') ? '#/piste/' + rest : null;
  if (to) { e.preventDefault(); if (location.hash === to && !isRun(to)) $('runs').scrollIntoView(); else location.hash = to; return; }
}

// on the map: search a run by name, and choose the colours shown
function mapTools() {
  const panel = $('map-panel'), on = new Set(COLS), ask = esc(L('Chercher une piste…', 'Search a run…'));
  const find = document.createElement('div'); find.className = 'run-find';
  find.innerHTML = `<input type="search" autocomplete="off" spellcheck="false" placeholder="${ask}" aria-label="${ask}"><div class="run-hits" hidden></div>
    <div class="run-cols" role="group" aria-label="${esc(L('Couleur des pistes', 'Run colour'))}">${[['green', L('Vertes', 'Green')], ['blue', L('Bleues', 'Blue')], ['red', L('Rouges', 'Red')], ['black', L('Noires', 'Black')]].map(([c, t]) => `<button type="button" data-c="${c}" aria-pressed="true" title="${esc(t)}" aria-label="${esc(t)}"><i class="rt-dot ${c}"></i></button>`).join('')}</div>`;
  panel.prepend(find);
  const q = find.querySelector('input'), hits = find.querySelector('.run-hits');
  find.querySelectorAll('.run-cols button').forEach(b => b.onclick = () => {
    const c = b.dataset.c; on.has(c) ? on.delete(c) : on.add(c); b.setAttribute('aria-pressed', String(on.has(c)));
    base()?.loaded.then(m => m.filter(p => (COLS.includes(p.c) ? on.has(p.c) : on.size === COLS.length)));
  });
  // closed runs are pale on the map, where the resort says which runs are open
  runStatus().then(async st => {
    if (!st?.running) return;
    const t = document.createElement('label'); t.className = 'toggle on run-shut';
    t.innerHTML = `<input type="checkbox" checked><span>${esc(L('Pistes fermées estompées', 'Closed runs pale'))}<small>${esc(st.when)}</small><small>${esc(L('Pointillé : état inconnu', 'Dashed: state not known'))}</small></span>`;
    find.append(t); const box = t.querySelector('input'), m = await base()?.loaded;
    const draw = () => { t.classList.toggle('on', box.checked); m?.shut(id => box.checked && st.isShut(id), id => box.checked && st.isUnknown(id)); };
    box.onchange = draw; draw();
  });
  // the run list, read here too: on a slow phone the map takes a while to have it
  let list = null;
  const load = () => list ||= fetch(`${dataUrl('pistes')}pistes.geojson`).then(r => r.json()).then(g => g.features).catch(() => { list = null; return []; });
  q.onfocus = load;
  q.oninput = async () => {
    const all = base()?.pistes?.features || await load(), s = fold(q.value.trim()), seen = new Set();
    const rows = s.length < 2 ? [] : all.map(f => f.properties)
      .filter(p => p.name && fold(p.name).includes(s) && !seen.has(p.id) && seen.add(p.id))
      .sort((a, b) => fold(a.name).indexOf(s) - fold(b.name).indexOf(s) || a.name.localeCompare(b.name)).slice(0, 8);
    hits.hidden = !rows.length;
    hits.innerHTML = rows.map(p => `<a href="${esc(pageUrl('pistes', p.id))}"><i class="rt-dot ${esc(p.c)}"></i>${esc(p.name)}</a>`).join('');
  };
  q.onkeydown = e => { if (e.key === 'Enter') hits.querySelector('a')?.click(); else if (e.key === 'Escape') { q.value = ''; hits.hidden = true; } };
  hits.addEventListener('click', () => { hits.hidden = true; q.value = ''; });
  // narrow screens: the layers open over the map from the button on it; elsewhere they stay in the panel
  const layers = $('layers'), btn = $('btn-layers'), box = $('map-box');
  const show = open => { layers.hidden = !open; btn.setAttribute('aria-expanded', String(open)); };
  const place = () => { if (NARROW.matches) { box.append(layers); show(false); } else { panel.append(layers); layers.hidden = false; } };
  btn.onclick = () => show(layers.hidden);
  document.addEventListener('pointerdown', e => { if (NARROW.matches && !layers.hidden && !layers.contains(e.target) && !btn.contains(e.target)) show(false); });
  layers.addEventListener('keydown', e => { if (e.key === 'Escape' && NARROW.matches) { show(false); btn.focus(); } });
  place(); NARROW.addEventListener('change', place);
}
