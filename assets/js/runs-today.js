// "Runs today" on the weather page: which runs have the most snow, the sun, or cold snow in
// the shade on the next ski day. Joins the runs app's baked data (<domain>/pistes/data/runs.json, loaded only when the
// block comes near the screen), the villages' modelled snow profiles and the page's own forecast. Named runs only.
import { L, fmt, zm, locale } from './i18n.js';
import { SITE, DOMAIN_INFO, ALL_DOMAINS } from './config.js';
import { dataUrl, pageUrl } from './site.js';
import { runStatus, statusWord, statusSource, openLink } from './run-status.js';
import { skiDays, fcAt, rankable, parisHour, SKI_FROM, SKI_TO, villageFor, snowProfileOf, depthAt, sunRow } from './run-weather.js';

const TOP = 5, COVER = 10;
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
let stale = false, st = null, box = null, S = null, wxName = null, data = null, near = false, colour = '';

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
    st = await runStatus();
    data = { meta: j.meta, resorts: Object.fromEntries(j.resorts.map(r => [r.id, r.name])), runs: j.runs.filter(rankable), prof: id => profs[of[id]?.id] || Object.values(profs).find(Boolean) || null };
  } catch (e) { console.warn('runs today', e); data = null; box.hidden = true; return; }
  renderRunsToday();
}

const list = (rows, val) => rows.length ? `<ol class="rt-list">${rows.map(x => `<li><a href="${pageUrl('pistes', x.r.id)}"><i class="rt-dot ${x.r.colour}"></i><span class="rt-n"><b>${esc(x.r.name)}</b><small>${st?.running && !stale && st.of(x.r.id) ? `<em class="st ${st.of(x.r.id)}">${statusWord(st.of(x.r.id))}</em> · ` : ''}${esc(data.resorts[x.r.resort])} · ${fmt(x.r.top)} → ${zm(x.r.bottom)}</small></span>${val(x)}</a></li>`).join('')}</ol>` : `<p class="rt-none">${L('Aucune piste de cette couleur ne convient ce jour-là.', 'No run of this colour fits that day.')}</p>`;
// the ski day hour by hour: how much of the run is in the sun
const strip = x => `<span class="rt-sun" aria-hidden="true">${x.sun.map(p => `<i style="--p:${p / 100}"></i>`).join('')}</span>`;

export function renderRunsToday() {
  if (!box || !near || !data || !S.bands || !S.days) return;
  const fc = skiDays(S.bands, S.days, SITE.base.z, SITE.top.z, 1), day = fc.days[0];
  if (!day) { box.hidden = true; return; }
  const mi = sunRow(data.meta, S.days[day.d].start);
  // during today's ski hours the lists are about now: runs in the sun at this hour, and until when; else about the whole day
  const hr = parisHour(Date.now()), hi = day.d === 0 && hr >= SKI_FROM && hr < SKI_TO - 1 ? data.meta.hours.indexOf(hr) : -1;
  const till = r => { const g = r.sun.grid[mi]; let k = hi; while (k < g.length && g[k] >= 50) k++; return k - hi; };
  const rows = data.runs.filter(r => !colour || r.colour === colour).map(r => {
    const p = data.prof(r.resort), mid = (r.top + r.bottom) / 2;
    return { r, low: p ? depthAt(p, r.zmin) : null, top: p ? depthAt(p, r.zmax) : null, sun: r.sun.grid[mi], h: r.sun.hours[mi], t1: fcAt(fc, day.t1, mid) };
  });
  const all = data.runs.map(r => { const p = data.prof(r.resort); return p ? depthAt(p, r.zmin) : 0; });
  // no snow on the ground in the model (summer, autumn): nothing to choose from
  if (!all.some(v => v >= COVER)) { box.hidden = true; return; }
  box.hidden = false;
  const snowy = rows.filter(x => x.low !== null && x.low >= COVER && !st?.isShut(x.r.id));
  // with a reading, only the runs it gives as open (or due to open); a run it does not know is not proposed
  stale = day.d === 0 && !!st && !st.today; // yesterday's reading says nothing sure about today
  const live = !!st?.running, ok = live ? snowy.filter(x => st.of(x.r.id)) : snowy, now = hi >= 0;
  const snow = [...ok].sort((a, b) => b.low - a.low).slice(0, TOP);
  const sunny = now ? ok.map(x => ({ ...x, till: till(x.r) })).filter(x => x.till > 0).sort((a, b) => b.till - a.till || b.h - a.h).slice(0, TOP) : [...ok].sort((a, b) => b.h - a.h).slice(0, TOP);
  const shade = [...ok].sort((a, b) => a.h - b.h || a.t1 - b.t1).slice(0, TOP);
  const date = new Intl.DateTimeFormat(locale(), { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'Europe/Paris' }).format(new Date(S.days[day.d].start + 12 * 36e5));
  const wx = (day.ski || day.wx)[1], grey = ['cloud', 'snow', 'rain', 'mixed'].includes(wx); // up on the runs
  const cm = v => `<span class="rt-v"><b>${fmt(v, 0)}</b> cm</span>`, hrs = x => `<span class="rt-v">${strip(x)}<b>${fmt(x.h, 1)}</b> h</span>`, tmp = x => `<span class="rt-v">${strip(x)}<b>${fmt(x.t1, 0)}</b> °C</span>`;
  const head = now ? L('Quelles pistes maintenant ?', 'Which runs now?') : day.d === 0 ? L('Quelles pistes aujourd’hui ?', 'Which runs today?') : day.d === 1 ? L('Quelles pistes demain ?', 'Which runs tomorrow?') : L('Quelles pistes ?', 'Which runs?');
  const chip = (c, t) => `<button type="button" data-c="${c}" aria-pressed="${c === colour}">${c ? `<i class="rt-dot ${c}"></i>` : ''}${t}</button>`;
  box.innerHTML = `<div class="sh"><h2>${head}</h2><span class="overline">${esc(date)}</span></div>
    <p class="lead">${wx ? `${L('Temps prévu : {0}.', 'Forecast: {0}.', wxName(wx))} ` : ''}${L('Les pistes du domaine triées selon la neige, le soleil et le froid. Touchez une piste pour ouvrir sa fiche.', 'The area’s runs sorted by snow, sun and cold. Tap a run to open its page.')}</p>
    <p class="rt-open${live ? '' : ' no'}">${live ? (stale ? L('Pas encore de relevé aujourd’hui : ces pistes étaient ouvertes {0}.', 'No reading yet today: these runs were open {0}.', st.when) : st.early || day.d > 0 ? L('Seulement les pistes ouvertes ou annoncées au dernier relevé ({0}).', 'Only runs open or due to open at the last reading ({0}).', st.when) : L('Seulement les pistes ouvertes au dernier relevé ({0}).', 'Only runs open at the last reading ({0}).', st.when)) : st ? L('Aucune piste n’était ouverte au dernier relevé ({0}).', 'No run was open at the last reading ({0}).', st.when) : `<b>${L('Nous ne savons pas quelles pistes sont ouvertes.', 'We do not know which runs are open.')}</b> ${L('Ces listes disent où sont la neige et le soleil, pas ce qui est ouvert.', 'These lists tell where the snow and the sun are, not what is open.')} <a></a>`}</p>
    <div class="seg rt-seg" role="group" aria-label="${L('Couleur des pistes', 'Run colour')}">${chip('', L('Toutes', 'All'))}${chip('green', L('Vertes', 'Green'))}${chip('blue', L('Bleues', 'Blue'))}${chip('red', L('Rouges', 'Red'))}${chip('black', L('Noires', 'Black'))}</div>
    <div class="grid cols-3">
      <div class="card"><h3>${L('Le plus de neige', 'Most snow')}</h3><p class="sub">${L('Neige au sol au point le plus bas de la piste, maintenant (calculée).', 'Snow on the ground at the run’s lowest point, now (calculated).')}</p>${list(snow, x => cm(x.low))}</div>
      <div class="card"><h3>${now ? L('Au soleil maintenant', 'In the sun now') : L('Au soleil', 'In the sun')}</h3><p class="sub">${now ? (grey ? L('Ciel chargé aujourd’hui : voici les pistes au soleil si le ciel se dégage.', 'Grey skies today: these runs are in the sun if it clears.') : L('Pistes au soleil à cette heure par ciel clair, et jusqu’à quand.', 'Runs in the sun at this hour under a clear sky, and until when.')) : grey ? L('Ciel chargé ce jour-là : voici les pistes les plus ensoleillées si le ciel se dégage.', 'Grey skies that day: these are the sunniest runs if it clears.') : L('Heures de soleil direct par ciel clair, ombre des crêtes comprise.', 'Hours of direct sun under a clear sky, ridge shadows included.')}</p>${list(sunny, now ? x => `<span class="rt-v">${strip(x)}${L('jusqu’à <b>{0} h</b>', 'until <b>{0}:00</b>', Math.min(18, data.meta.hours[hi] + x.till))}</span>` : hrs)}</div>
      <div class="card"><h3>${L('À l’ombre', 'In the shade')}</h3><p class="sub">${L('Les pistes où le soleil touche le moins la neige. Température la plus haute de la journée à mi-piste.', 'The runs where the sun touches the snow least. Highest temperature of the day halfway down.')}</p>${list(shade, tmp)}</div>
    </div>
    <details class="how rt-how"><summary>${L('Détails', 'Details')}</summary><p>${L('Barres : soleil heure par heure, de {0} h à {1} h. Seules les pistes nommées de plus de 300 m avec au moins {2} cm de neige au sol sont classées. La neige de culture et le damage ne sont pas comptés.', 'Bars: sun hour by hour, from {0}:00 to {1}:00. Only named runs over 300 m with at least {2} cm of snow on the ground are ranked. Snowmaking and grooming are not counted.', data.meta.hours[0], data.meta.hours.at(-1) + 1, COVER)} ${st?.running ? L('Les pistes signalées fermées {0} sont écartées ; l’état des autres peut changer dans la journée.', 'Runs reported closed {0} are left out; the others can change during the day.', st.when) : st ? L('Aucune piste n’était ouverte au dernier relevé ({0}).', 'No run was open at the last reading ({0}).', st.when) : L('Le site ne sait pas quelles pistes sont ouvertes ici : vérifiez auprès de la station.', 'The site does not know which runs are open here: check with the resort.')}</p></details>${st?.running ? `<p class="note">${statusSource(st)}</p>` : ''}
    <p class="rt-all"><a href="${pageUrl('pistes')}">${L('Toutes les pistes sur la carte', 'All runs on the map')} →</a></p>`;
  const ol = box.querySelector('.rt-open a'); if (ol && !openLink(ol, DOMAIN_INFO.runsApp?.official)) ol.remove();
  box.querySelectorAll('.rt-seg button').forEach(b => b.onclick = () => { colour = b.dataset.c; renderRunsToday(); box.querySelector(`.rt-seg button[data-c="${colour}"]`)?.focus({ preventScroll: true }); });
}
