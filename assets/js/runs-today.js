// "Runs today" on the weather page (pilot, DOMAIN.runsWeather): which runs have the most snow, the sun, or cold snow in
// the shade on the next ski day. Joins the runs app's baked data (<domain>/pistes/data/runs.json, loaded only when the
// block comes near the screen), the villages' modelled snow profiles and the page's own forecast. Named runs only.
import { L, fmt, zm, locale } from './i18n.js';
import { SITE, DOMAIN_INFO, ALL_DOMAINS } from './config.js';
import { dataUrl, pageUrl } from './site.js';
import { skiDays, atElev, villageFor, snowProfileOf, depthAt, sunRow } from './run-weather.js';

const COLS = ['green', 'blue', 'red', 'black'], TOP = 5, MIN_LEN = 300, COVER = 10;
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
let box = null, S = null, wxName = null, data = null, near = false, colour = '';

export function initRunsToday(el, state, WX) {
  box = el; S = state; wxName = WX; if (!box) return;
  new IntersectionObserver((es, io) => { if (es.some(e => e.isIntersecting)) { io.disconnect(); near = true; load(); } }, { rootMargin: '500px 0px' }).observe(box);
}
async function load() {
  try {
    const V = document.querySelector('meta[name=data-version]')?.content || '';
    const j = await fetch(`${dataUrl('pistes')}runs.json${V ? '?v=' + V : ''}`).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); });
    const villages = ALL_DOMAINS.find(d => d.id === DOMAIN_INFO.id)?.villages || [];
    const of = Object.fromEntries(j.resorts.map(r => [r.id, villageFor(villages, r.village)]));
    const profs = Object.fromEntries(await Promise.all(villages.map(async v => [v.id, await snowProfileOf(dataUrl('meteo'), v)])));
    data = { meta: j.meta, resorts: Object.fromEntries(j.resorts.map(r => [r.id, r.name])), runs: j.runs.filter(r => !r.liaison && r.name && r.len >= MIN_LEN && !/snow ?park|boarder ?cross|fun ?slope/i.test(r.name) && COLS.includes(r.colour)), prof: id => profs[of[id]?.id] || Object.values(profs).find(Boolean) || null };
  } catch (e) { console.warn('runs today', e); data = null; box.hidden = true; return; }
  renderRunsToday();
}

const list = (rows, val) => rows.length ? `<ol class="rt-list">${rows.map(x => `<li><a href="${pageUrl('pistes', x.r.id)}"><i class="rt-dot ${x.r.colour}"></i><span class="rt-n"><b>${esc(x.r.name)}</b><small>${esc(data.resorts[x.r.resort])} · ${fmt(x.r.top)} → ${zm(x.r.bottom)}</small></span>${val(x)}</a></li>`).join('')}</ol>` : `<p class="rt-none">${L('Aucune piste de cette couleur ne convient ce jour-là.', 'No run of this colour fits that day.')}</p>`;
// the ski day hour by hour: how much of the run is in the sun
const strip = x => `<span class="rt-sun" aria-hidden="true">${x.sun.map(p => `<i style="--p:${p / 100}"></i>`).join('')}</span>`;

export function renderRunsToday() {
  if (!box || !near || !data || !S.bands || !S.days) return;
  const fc = skiDays(S.bands, S.days, Math.round(SITE.base.z / 100) * 100, 1), day = fc.days[0];
  if (!day) { box.hidden = true; return; }
  const mi = sunRow(data.meta, S.days[day.d].start);
  const rows = data.runs.filter(r => !colour || r.colour === colour).map(r => {
    const p = data.prof(r.resort), mid = (r.top + r.bottom) / 2;
    return { r, low: p ? depthAt(p, r.zmin) : null, top: p ? depthAt(p, r.zmax) : null, sun: r.sun.grid[mi], h: r.sun.hours[mi], t1: atElev(day.t1, fc.z0, fc.dz, mid) };
  });
  const all = data.runs.map(r => { const p = data.prof(r.resort); return p ? depthAt(p, r.zmin) : 0; });
  // no snow on the ground in the model (summer, autumn): nothing to choose from
  if (!all.some(v => v >= COVER)) { box.hidden = true; return; }
  box.hidden = false;
  const ok = rows.filter(x => x.low !== null && x.low >= COVER);
  const snow = [...ok].sort((a, b) => b.low - a.low).slice(0, TOP);
  const sunny = [...ok].sort((a, b) => b.h - a.h).slice(0, TOP);
  const shade = [...ok].sort((a, b) => a.h - b.h || a.t1 - b.t1).slice(0, TOP);
  const date = new Intl.DateTimeFormat(locale(), { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'Europe/Paris' }).format(new Date(S.days[day.d].start + 12 * 36e5));
  const grey = ['cloud', 'snow', 'rain', 'mixed'].includes(day.wx);
  const cm = v => `<span class="rt-v"><b>${fmt(v, 0)}</b> cm</span>`, hrs = x => `<span class="rt-v">${strip(x)}<b>${fmt(x.h, 1)}</b> h</span>`, tmp = x => `<span class="rt-v">${strip(x)}<b>${fmt(x.t1, 0)}</b> °C</span>`;
  const head = day.d === 0 ? L('Quelles pistes aujourd’hui ?', 'Which runs today?') : day.d === 1 ? L('Quelles pistes demain ?', 'Which runs tomorrow?') : L('Quelles pistes ?', 'Which runs?');
  const chip = (c, t) => `<button type="button" data-c="${c}" aria-pressed="${c === colour}">${c ? `<i class="rt-dot ${c}"></i>` : ''}${t}</button>`;
  box.innerHTML = `<span class="overline">${esc(date)}</span>
    <h2>${head}</h2>
    <p class="lead">${day.wx ? `${L('Temps prévu : {0}.', 'Forecast: {0}.', wxName(day.wx))} ` : ''}${L('Les pistes du domaine triées selon la neige, le soleil et le froid. Touchez une piste pour ouvrir sa fiche.', 'The area’s runs sorted by snow, sun and cold. Tap a run to open its page.')}</p>
    <div class="seg rt-seg" role="group" aria-label="${L('Couleur des pistes', 'Run colour')}">${chip('', L('Toutes', 'All'))}${chip('green', L('Vertes', 'Green'))}${chip('blue', L('Bleues', 'Blue'))}${chip('red', L('Rouges', 'Red'))}${chip('black', L('Noires', 'Black'))}</div>
    <div class="grid cols-3">
      <div class="card"><h3>${L('Le plus de neige', 'Most snow')}</h3><p class="sub">${L('Neige au sol au point le plus bas de la piste, maintenant (modèle).', 'Snow on the ground at the run’s lowest point, now (model).')}</p>${list(snow, x => cm(x.low))}</div>
      <div class="card"><h3>${L('Au soleil', 'In the sun')}</h3><p class="sub">${grey ? L('Ciel chargé ce jour-là : voici les pistes les plus ensoleillées si le ciel se dégage.', 'Grey skies that day: these are the sunniest runs if it clears.') : L('Heures de soleil direct par ciel clair, ombre des crêtes comprise.', 'Hours of direct sun under a clear sky, ridge shadows included.')}</p>${list(sunny, hrs)}</div>
      <div class="card"><h3>${L('À l’ombre', 'In the shade')}</h3><p class="sub">${L('Les pistes où le soleil touche le moins la neige. Température la plus haute de la journée à mi-piste.', 'The runs where the sun touches the snow least. Highest temperature of the day halfway down.')}</p>${list(shade, tmp)}</div>
    </div>
    <p class="note">${L('Barres : soleil heure par heure, de {0} h à {1} h. Seules les pistes nommées de plus de 300 m avec au moins {2} cm de neige au sol sont classées. Le site ne sait pas quelles pistes sont ouvertes et ne compte ni la neige de culture ni le damage : vérifiez l’ouverture auprès de la station.', 'Bars: sun hour by hour, from {0}:00 to {1}:00. Only named runs over 300 m with at least {2} cm of snow on the ground are ranked. The site does not know which runs are open, and ignores snowmaking and grooming: check openings with the resort.', data.meta.hours[0], data.meta.hours.at(-1) + 1, COVER)}</p>
    <p class="rt-all"><a href="${pageUrl('pistes')}">${L('Toutes les pistes sur la carte', 'All runs on the map')} →</a></p>`;
  box.querySelectorAll('.rt-seg button').forEach(b => b.onclick = () => { colour = b.dataset.c; renderRunsToday(); box.querySelector(`.rt-seg button[data-c="${colour}"]`)?.focus({ preventScroll: true }); });
}
