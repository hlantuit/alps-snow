// "Runs today" on the weather page: which runs have the most snow, the sun, or cold snow in
// the shade on the next ski day. Joins the runs app's baked data (<domain>/pistes/data/runs.json, loaded only when the
// block comes near the screen), the villages' modelled snow profiles and the page's own forecast. Named runs only.
import { skiDay } from './day-table.js';
import { firstDay } from './first-day.js';
import { L, fmt, zm, locale } from './i18n.js';
import { SITE, DOMAIN_INFO, ALL_DOMAINS } from './config.js';
import { dataUrl, pageUrl } from './site.js';
import { runStatus, statusWord, colourWord, openBoard, openLink } from './run-status.js';
import { loadNear, freshNear } from './near-village.js';
import { rainRuns, setHour } from './rain-runs.js';
import { skiDays, fcAt, rankable, parisHour, SKI_FROM, SKI_TO, villageFor, snowProfileOf, depthAt, sunRow, STRONG, STORM } from './run-weather.js';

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
    st = await runStatus(); await loadNear();
    data = { meta: j.meta, resorts: Object.fromEntries(j.resorts.map(r => [r.id, r.name])), all: j.runs, runs: j.runs.filter(rankable), village: id => of[id]?.id, prof: id => profs[of[id]?.id] || Object.values(profs).find(Boolean) || null };
  } catch (e) { console.warn('runs today', e); data = null; box.hidden = true; return; }
  renderRunsToday();
}

const list = (rows, val) => rows.length ? `<ol class="rt-list">${rows.map(x => `<li><a href="${pageUrl('pistes', x.r.id)}"><i class="rt-dot ${x.r.colour}"></i><span class="rt-n"><b>${esc(x.r.name)}</b><small>${st?.running && !stale && st.of(x.r.id) && st.of(x.r.id) !== 'open' ? `<em class="st ${st.of(x.r.id)}">${statusWord(st.of(x.r.id))}</em> · ` : ''}${colourWord(x.r.colour)} · ${esc(data.resorts[x.r.resort])} · ${fmt(x.r.top)} → ${zm(x.r.bottom)}</small></span>${val(x)}</a></li>`).join('')}</ol>` : `<p class="rt-none">${L('Aucune piste de cette couleur ne convient ce jour-là.', 'No run of this colour fits that day.')}</p>`;
// the ski day hour by hour: how much of the run is in the sun
const strip = x => `<span class="rt-sun" aria-hidden="true">${x.sun.map(p => `<i style="--p:${p / 100}"></i>`).join('')}</span>`;

export function renderRunsToday() {
  if (!box || !near || !data || !S.bands || !S.days) return;
  const fc = skiDays(S.bands, S.days, SITE.base.z, SITE.top.z, 7, S.peak), pick = S.dayKey ? skiDay(S.days, S.now, S.dayKey).d : null, day = fc.days.find(x => x.d === pick) || fc.days[0]; // the day chosen in the strip
  if (!day) { box.hidden = true; return; }
  const mi = sunRow(data.meta, S.days[day.d].start);
  // during today's ski hours the lists are about now: runs in the sun at this hour, and until when; else about the whole day
  const hr = parisHour(Date.now()), hi = day.d === 0 && hr >= SKI_FROM && hr < SKI_TO - 1 ? data.meta.hours.indexOf(hr) : -1;
  const till = r => { const g = r.sun.grid[mi]; let k = hi; while (k < g.length && g[k] >= 50) k++; return k - hi; };
  const rows = data.runs.filter(r => !colour || r.colour === colour).map(r => {
    const p = data.prof(r.resort), mid = (r.top + r.bottom) / 2;
    return { r, low: p ? depthAt(p, r.zmin) : null, top: p ? depthAt(p, r.zmax) : null, sun: r.sun.grid[mi], h: r.sun.hours[mi], t1: fcAt(fc, day.t1, mid), cm: freshNear(data.village(r.resort), day.date, mid) ?? fcAt(fc, day.cm, mid) };
  });
  const all = data.runs.map(r => { const p = data.prof(r.resort); return p ? depthAt(p, r.zmin) : 0; });
  // no snow on the ground in the model (summer, autumn): nothing to choose from
  if (!all.some(v => v >= COVER)) { box.hidden = true; return; }
  box.hidden = false;
  const snowy = rows.filter(x => x.low !== null && x.low >= COVER && !st?.isShut(x.r.id));
  // with a reading, only the runs it gives as open (or due to open); a run it does not know is not proposed
  stale = day.d === 0 && !!st && !st.today; // yesterday's reading says nothing sure about today
  const live = !!st?.running, ok = live ? snowy.filter(x => st.of(x.r.id)) : snowy, now = hi >= 0;
  const snow = [...ok].sort((a, b) => b.low - a.low).slice(0, TOP), fresh = [...ok].filter(x => x.cm >= 3).sort((a, b) => b.cm - a.cm || b.r.len - a.r.len).slice(0, TOP);
  const sunny = now ? ok.map(x => ({ ...x, till: till(x.r) })).filter(x => x.till > 0).sort((a, b) => b.till - a.till || b.h - a.h).slice(0, TOP) : [...ok].sort((a, b) => b.h - a.h).slice(0, TOP);
  const shade = [...ok].sort((a, b) => a.h - b.h || a.t1 - b.t1).slice(0, TOP);
  const date = firstDay(new Intl.DateTimeFormat(locale(), { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'Europe/Paris' }).format(new Date(S.days[day.d].start + 12 * 36e5)), locale());
  const dayLong = day.d === 0 ? L('Aujourd’hui', 'Today') : ((t, c) => t.charAt(0).toLocaleUpperCase(c) + t.slice(1))(new Intl.DateTimeFormat(locale(), { weekday: 'long', timeZone: 'Europe/Paris' }).format(new Date(S.days[day.d].start + 12 * 36e5)), locale());
  const wx = (day.ski || day.wx)[1], grey = ['cloud', 'snow', 'rain', 'mixed'].includes(wx); // up on the runs
  const cm = v => `<span class="rt-v"><b class="sn">${fmt(v, 0)}</b> cm</span>`, hrs = x => `<span class="rt-v">${strip(x)}<b>${fmt(x.h, 1)}</b> h</span>`, tmp = x => `<span class="rt-v">${strip(x)}<b>${fmt(x.t1, 0)}</b> °C</span>`;
  const head = now ? L('Quelles pistes maintenant ?', 'Which runs now?') : day.d === 0 ? L('Quelles pistes aujourd’hui ?', 'Which runs today?') : day.d === 1 ? L('Quelles pistes demain ?', 'Which runs tomorrow?') : L('Quelles pistes ce jour-là ?', 'Which runs that day?');
  const g = Math.round((day.peak || 0) / 5) * 5, wind = g >= STORM ? L('Vent très fort en haut : des remontées peuvent fermer.', 'Very strong wind at the top: lifts may close.') : g >= STRONG ? L('Vent fort en haut : les remontées les plus hautes peuvent fermer.', 'Strong wind at the top: the highest lifts may close.') : '';
  const chip = (c, t) => `<button type="button" data-c="${c}" aria-pressed="${c === colour}">${c ? `<i class="rt-dot ${c}"></i>` : ''}${t}</button>`;
  box.innerHTML = `${st ? openBoard(st, data.all) : ''}<div class="sh"><h3>${head}</h3><span class="overline">${esc(date)}</span></div>${wind ? `<p class="warn">${wind}</p>` : ''}
    <p class="rt-open${live ? '' : ' no'}">${live ? (stale ? L('Pas encore de relevé aujourd’hui : ces pistes étaient ouvertes {0}.', 'No reading yet today: these runs were open {0}.', st.when) : day.d > 0 ? L('Parmi les pistes ouvertes {0}. Celles de ce jour-là ne sont pas encore connues.', 'Among the runs open {0}. Those of that day are not known yet.', st.when) : st.early ? L('Parmi les pistes ouvertes ou annoncées.', 'Among the runs open or due to open.') : L('Parmi les pistes ouvertes.', 'Among the open runs.')) : st ? L('Aucune piste n’était ouverte au dernier relevé ({0}).', 'No run was open at the last reading ({0}).', st.when) : `<b>${L('Nous ne savons pas quelles pistes sont ouvertes.', 'We do not know which runs are open.')}</b> ${L('Ces listes indiquent où trouver la neige et le soleil, pas quelles pistes sont ouvertes.', 'These lists tell where the snow and the sun are, not what is open.')} <a></a>`}</p>
    <div class="seg rt-seg" role="group" aria-label="${L('Couleur des pistes', 'Run colour')}">${chip('', L('Toutes', 'All'))}${chip('green', L('Vertes', 'Green'))}${chip('blue', L('Bleues', 'Blue'))}${chip('red', L('Rouges', 'Red'))}${chip('black', L('Noires', 'Black'))}</div>
    <div class="grid cols-3${fresh.length ? ' four' : ''}">
      ${fresh.length ? `<div class="card"><h3>${L('Le plus de neige fraîche', 'Most fresh snow')}</h3><p class="sub">${day.d === 0 ? L('D’ici minuit, à mi-piste.', 'By midnight, halfway down.') : L('Dans la journée, à mi-piste.', 'Over the day, halfway down.')}</p>${list(fresh, x => cm(Math.round(x.cm)))}</div>` : ''}
      <div class="card"><h3>${L('Le plus de neige', 'Most snow')}</h3><p class="sub">${L('Calcul au point le plus bas de la piste.', 'At the run’s lowest point, calculated.')}</p>${list(snow, x => cm(x.low))}</div>
      <div class="card"><h3>${now ? L('Au soleil maintenant', 'In the sun now') : L('Au soleil', 'In the sun')}</h3><p class="sub">${now ? (grey ? L('Ciel gris aujourd’hui : seulement si ça se dégage.', 'Grey today: only if it clears.') : L('Au soleil à cette heure, par ciel clair.', 'In the sun at this hour, under a clear sky.')) : grey ? L('Ciel gris ce jour-là : seulement si ça se dégage.', 'Grey that day: only if it clears.') : L('Heures de soleil par ciel clair.', 'Hours of sun under a clear sky.')}</p>${list(sunny, now ? x => `<span class="rt-v">${strip(x)}${L('jusqu’à <b>{0} h</b>', 'until <b>{0}:00</b>', Math.min(18, data.meta.hours[hi] + x.till))}</span>` : hrs)}</div>
      <div class="card"><h3>${L('À l’ombre', 'In the shade')}</h3><p class="sub">${L('Le moins de soleil ; température maximale à mi-piste.', 'Least sun; highest temperature halfway down.')}</p>${list(shade, tmp)}</div>
    </div>
    ${rainRuns(ok.map(x => ({ name: x.r.name, zmin: x.r.zmin, zmax: x.r.zmax, place: data.resorts[x.r.resort] })), S.cons?.[SITE.base.z] || S.bands[Math.round(SITE.base.z / 100) * 100] || [], S.days[day.d], dayLong, esc)}
    <details class="how rt-how"><summary>${L('Détails', 'Details')}</summary><p>${L('Barres : soleil heure par heure, de {0} h à {1} h. Seules les pistes nommées de plus de 300 m avec au moins {2} cm de neige au sol sont classées. La neige de culture et le damage ne sont pas comptés.', 'Bars: sun hour by hour, from {0}:00 to {1}:00. Only named runs over 300 m with at least {2} cm of snow on the ground are ranked. Snowmaking and grooming are not counted.', data.meta.hours[0], data.meta.hours.at(-1) + 1, COVER)} ${st?.running ? L('Les pistes signalées fermées {0} sont écartées ; l’état des autres peut changer dans la journée.', 'Runs reported closed {0} are left out; the others can change during the day.', st.when) : st ? L('Aucune piste n’était ouverte au dernier relevé ({0}).', 'No run was open at the last reading ({0}).', st.when) : L('Nous ne savons pas quelles pistes sont ouvertes ici : vérifiez auprès de la station.', 'The site does not know which runs are open here: check with the resort.')}</p></details>
    <p class="rt-all"><button type="button" class="rt-more">${L('Cinq pistes par liste', 'Five runs per list')}</button></p>`;
  const ol = box.querySelector('.rt-open a'); if (ol && !openLink(ol, DOMAIN_INFO.runsApp?.official)) ol.remove();
  box.querySelectorAll('.rr-h button').forEach(b => b.onclick = () => { setHour(+b.dataset.h); renderRunsToday(); box.querySelector(`.rr-h button[data-h="${b.dataset.h}"]`)?.focus({ preventScroll: true }); });
  const more = box.querySelector('.rt-more'); more.onclick = () => { box.classList.add('all'); };
  box.querySelectorAll('.rt-seg button').forEach(b => b.onclick = () => { colour = b.dataset.c; renderRunsToday(); box.querySelector(`.rt-seg button[data-c="${colour}"]`)?.focus({ preventScroll: true }); });
}
