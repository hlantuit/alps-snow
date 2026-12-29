// Up to three ski areas side by side (/comparer/, baked by scripts/compare.mjs). The choice lives in the address: ?r=id,id,id.
const { loc, areas, t } = JSON.parse(document.getElementById('cmp-data').textContent), $ = id => document.getElementById(id);
const picks = [...document.querySelectorAll('.picks select')], table = $('cmp'), send = $('cmp-send');
const say = (s, ...a) => s.replace(/\{(\d)\}/g, (_, i) => a[i]), num = v => new Intl.NumberFormat(loc).format(v).replace('-', '−').replace(/\u202f/g, '\u00a0');
const paris = ms => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Paris' }).format(new Date(ms)), today = paris(Date.now()), tomorrow = paris(Date.parse(today + 'T12:00Z') + 864e5);
const date = (d, o) => new Intl.DateTimeFormat(loc, { timeZone: 'UTC', ...o }).format(new Date(d + 'T12:00Z')), cap = s => s[0].toUpperCase() + s.slice(1);
const money = (v, cur) => new Intl.NumberFormat(loc, { style: 'currency', currency: cur, minimumFractionDigits: v % 1 ? 2 : 0 }).format(v);
const node = (tag, cls, ...kids) => { const e = document.createElement(tag); if (cls) e.className = cls; e.append(...kids); return e; };
const cell = (big, ...small) => node('td', '', node('b', '', big), ...small.filter(Boolean).map(s => node('small', '', s)));

let ids = [...new Set((new URLSearchParams(location.search).get('r') || '').split(','))].filter(k => Object.hasOwn(areas, k)).slice(0, 3);
picks.forEach((s, i) => { s.value = ids[i] || ''; s.onchange = () => { ids = [...new Set(picks.map(x => x.value).filter(Boolean))]; if (ids.length < picks.filter(x => x.value).length) s.value = ''; draw(true); }; });

function draw(changed) {
  if (changed) history.replaceState(null, '', ids.length ? `?r=${ids.join(',')}` : location.pathname);
  document.querySelectorAll('.langs a').forEach(a => { a.search = location.search; });
  picks.forEach(s => s.querySelectorAll('option').forEach(o => { o.disabled = !!o.value && o.value !== s.value && ids.includes(o.value); }));
  const A = ids.map(k => areas[k]); table.hidden = send.hidden = !A.length; if (!A.length) return;
  table.style.setProperty('--n', A.length);
  const row = (label, f) => { const th = node('th', '', label); th.scope = 'row'; return node('tr', '', th, ...A.map(f)); };
  const days = [...new Set(A.flatMap(a => a.days.map(d => d[0])))].filter(d => d >= today).sort(), sat = days.find(d => date(d, { weekday: 'short' }) === date('2026-01-03', { weekday: 'short' })), sun = sat && paris(Date.parse(sat + 'T12:00Z') + 864e5);
  const first = days.includes(tomorrow) ? tomorrow : days[0], show = [...new Set([first, sat, sat && days.includes(sun) ? sun : null])].filter(Boolean).sort();
  const wx = d => row(d === today ? t.today : d === tomorrow ? t.tomorrow : say(t.on, cap(date(d, { weekday: 'long' }))), a => { const x = a.days.find(y => y[0] === d); return x ? cell(t[x[1]] || '–', `${num(x[3])} °C ${t.atmid}`, say(t.gust, num(x[2])) + (x[5] ? ` (${x[5]})` : '')) : cell('–'); });
  const week = A.map(a => a.week?.[0]).filter(d => d > today).sort().at(-1); // the last day of the seven-day forecast
  const corner = node('td', 'corner'), head = node('tr', 'names', corner, ...A.map(a => { const l = node('a', '', a.name); l.href = a.url; l.translate = false; const th = node('th', '', l, node('small', '', [a.land, a.shut ? t.shut : ''].filter(Boolean).join(' · '))); th.scope = 'col'; return th; }));
  table.replaceChildren(node('thead', '', head), node('tbody', '',
    row(t.ground, a => cell(`${num(a.cm[1])} cm`, `${t.mid}, ${num(a.h[1])} m`, `${num(a.cm[0])} cm ${t.low}, ${num(a.h[0])} m`, `${num(a.cm[2])} cm ${t.top}, ${num(a.h[2])} m`, a.model && t.model)),
    ...(A.some(a => a.nrm) ? [row(t.normal, a => (a.nrm ? cell(say(t.pct, num(a.nrm[0])), say(t.upto, date(a.nrm[1], { day: 'numeric', month: 'long' }))) : cell('–', t.notyet)))] : []),
    row(t.fresh, a => (a.fresh === null ? cell('–') : cell(`${a.fresh > 0 ? '+' : ''}${num(a.fresh)} cm`, t.atmid))),
    ...(week ? [row(say(t.week, date(week, { weekday: 'long' })), a => (a.week?.[0] === week ? cell(`${a.week[1] > 0 ? '+' : ''}${num(a.week[1])} cm`, `${t.atmid}, ${t.less}`) : cell('–')))] : []),
    ...show.map(wx),
    row(t.runs, a => cell(`${num(a.km)} km`, say(t.nruns, num(a.runs), num(a.alt[0]), num(a.alt[1])))),
    row(t.pass, a => (a.price ? cell(money(a.price[0], a.price[1]), a.price[2] && `≈ ${money(a.price[2], 'EUR')}`) : cell('–', t.none)))));
}
send.querySelector('button').onclick = async e => { const b = e.currentTarget, was = b.textContent; try { await navigator.clipboard.writeText(location.href); b.textContent = t.copied; setTimeout(() => { b.textContent = was; }, 2000); } catch (x) { /* not allowed: the address bar has it */ } };
draw();
