// "Will it rain on my run?" in the runs section (owner, 1 Jan 2027, from the mockups): every run as a bar from its top to its bottom, and the
// rain-snow line of an hour across them. Only on a day when it snows or rains in ski hours and the line comes above the lowest run.
import { L, fmt, zm } from './i18n.js';
import { parisHour, SKI_FROM, SKI_TO } from './run-weather.js';

const r50 = v => Math.round(v / 50) * 50;
let hour = null, day = null;
// runs: { top, bottom, zmin, zmax, place }; rows: the hourly forecast of the village; title: the day's name
export function rainRuns(runs, rows, w, title, esc) {
  const hrs = rows.filter(x => x.time > Math.max(w.from, w.start) && x.time <= w.end && x.p >= 0.1 && x.line !== null && x.line !== undefined).map(x => ({ h: parisHour(x.time), z: r50(x.line), p: x.p })).filter(x => x.h >= SKI_FROM && x.h < SKI_TO);
  const low = Math.min(...runs.map(r => r.zmin)), high = Math.max(...runs.map(r => r.zmax));
  if (runs.length < 5 || !hrs.length || w.d > 3) return ''; // further ahead the line of an hour says nothing
  if (Math.max(...hrs.map(x => x.z)) <= low) return `<section class="rr"><h3>${L('Pluie ou neige sur les pistes ?', 'Will it rain on the runs?')}</h3><p class="rr-say">${L('{0} : de la neige de haut en bas sur toutes ces pistes.', '{0}: snow from top to bottom on all these runs.', title)}</p></section>`;
  if (day !== w.key || !hrs.some(x => x.h === hour)) { day = w.key; hour = hrs.reduce((a, b) => (b.z > a.z ? b : a)).h; }
  const at = hrs.find(x => x.h === hour), z = at.z, dry = runs.filter(r => r.zmin >= z).length, wet = runs.filter(r => r.zmax <= z).length, part = runs.length - dry - wet;
  const say = [L('{0}, {1} h : neige de haut en bas sur <b>{2} pistes sur {3}</b>.', '{0} at {1}:00: snow from top to bottom on <b>{2} of {3}</b> runs.', title, at.h, dry, runs.length),
    part ? L('Pluie en bas de {0}.', 'Rain on the lower part of {0}.', part) : '', wet ? L('Pluie de haut en bas sur {0}.', 'Rain from top to bottom on {0}.', wet) : ''].filter(Boolean).join(' ');
  const W = 1000, H = 300, a = Math.floor(low / 100) * 100, b = Math.ceil(high / 100) * 100, y = v => (b - v) / (b - a) * H;
  const places = [...new Set(runs.map(r => r.place))].map(p => ({ p, l: runs.filter(r => r.place === p).sort((m, n) => n.zmax - m.zmax) })).sort((m, n) => n.l.length - m.l.length);
  const gap = places.length > 1 ? 14 : 0, step = (W - gap * (places.length - 1)) / runs.length, bw = Math.max(1.5, Math.min(26, step * 0.72)); let x = 0, o = '', names = '';
  for (const g of places) {
    const from = x;
    for (const r of g.l) {
      const cut = Math.max(r.zmin, Math.min(r.zmax, z)), bar = (t, u, c) => (t > u ? `<rect class="${c}" x="${(x + (step - bw) / 2).toFixed(1)}" y="${y(t).toFixed(1)}" width="${bw.toFixed(1)}" height="${Math.max(1, y(u) - y(t)).toFixed(1)}"><title>${esc(r.name)}</title></rect>` : '');
      o += bar(r.zmax, cut, 'dry') + bar(cut, r.zmin, 'wet'); x += step;
    }
    const share = (x - from) / W; if (places.length > 1) names += `<span style="width:${((x - from + gap) / (W + gap) * 100).toFixed(2)}%">${share > 0.13 ? esc(g.p) : ''}</span>`;
    x += gap;
  }
  const grid = []; for (let v = Math.ceil(a / 500) * 500; v <= b; v += 500) grid.push(v);
  const pick = hrs.length > 5 ? hrs.filter((q, i) => i % 2 === 0 || q.h === hour) : hrs;
  return `<section class="rr"><h3>${L('Pluie ou neige sur les pistes ?', 'Will it rain on the runs?')}</h3><p class="rr-say">${say}</p>
    <div class="rr-plot" role="img" aria-label="${L('Chaque piste, de haut en bas, et la limite pluie-neige à {0} m', 'Every run from top to bottom, and the rain–snow line at {0} m', fmt(z))}">${grid.map(v => `<i style="top:${(y(v) / H * 100).toFixed(1)}%"><em>${fmt(v)}</em></i>`).join('')}
      <svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true">${z > a ? `<rect class="sea" x="0" y="${y(Math.min(z, b)).toFixed(1)}" width="${W}" height="${(H - y(Math.min(z, b))).toFixed(1)}"/>` : ''}${o}</svg>${z > a && z < b ? `<b style="top:${(y(z) / H * 100).toFixed(1)}%"></b>` : ''}</div>
    ${names ? `<div class="rr-names" aria-hidden="true">${names}</div>` : ''}
    <p class="rr-key"><span><i class="dry"></i>${L('neige', 'snow')}</span><span><i class="wet"></i>${L('pluie', 'rain')}</span><span>${L('une barre par piste, du haut au bas', 'one bar per run, top to bottom')}</span></p>
    <div class="rr-h" role="group" aria-label="${L('Heure', 'Hour')}">${pick.map(q => `<button type="button" data-h="${q.h}" aria-pressed="${q.h === hour}">${L('{0} h', '{0}:00', q.h)}<b>${zm(q.z)}</b></button>`).join('')}</div></section>`;
}
export const setHour = h => { hour = h; };
