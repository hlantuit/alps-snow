// "Where to ski tomorrow?" (home page): filters and orders the areas baked by scripts/ski-finder.mjs. Wishes are filters, never a score:
// fresh snow = 5 cm or more by the end of the day, sun = sunny or sunny spells, little wind = gusts under 30 km/h.
const el = document.getElementById('fd-data');
if (el) {
  const { loc, land, rows, t } = JSON.parse(el.textContent), $ = id => document.getElementById(id), KEY = 'pistemeter.finder', STEP = 6;
  const say = (s, ...a) => s.replace(/\{(\d)\}/g, (_, i) => a[i]), num = v => new Intl.NumberFormat(loc).format(v).replace('-', '−').replace(/\u202f/g, '\u00a0');
  const money = (v, cur) => new Intl.NumberFormat(loc, { style: 'currency', currency: cur, minimumFractionDigits: v % 1 ? 2 : 0 }).format(v);
  const paris = ms => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Paris' }).format(new Date(ms)), today = paris(Date.now()), tomorrow = paris(Date.parse(today + 'T12:00Z') + 864e5);
  const weekday = d => new Intl.DateTimeFormat(loc, { weekday: 'long', timeZone: 'UTC' }).format(new Date(d + 'T12:00Z')), cap = s => s[0].toUpperCase() + s.slice(1);
  const days = [...new Set(rows.flatMap(r => r[8].map(d => d[0])))].filter(d => d >= today).sort();
  const S = { day: days.includes(tomorrow) ? tomorrow : days[0], want: new Set(), land: '', max: '', n: STEP };
  try { const o = JSON.parse(localStorage.getItem(KEY)); if (o && land[o.land]) S.land = o.land; if (o && ['50', '60', '70', '80'].includes(o.max)) S.max = o.max; } catch (e) { /* private window */ }

  const OK = { fresh: d => d[4] >= 5, sun: d => d[1] === 'sun' || d[1] === 'part', calm: d => d[2] < 30 };
  const pick = (want, all, day = S.day) => rows.map(r => ({ r, d: r[8].find(x => x[0] === day) })).filter(({ r, d }) => d && !r[5] && d[1] !== 'rain' && r[4] >= 10
    && (all || ((!S.land || r[1] === S.land) && (!S.max || r[6] === null || r[6] <= +S.max))) && [...want].every(k => OK[k](d)))
    .sort((a, b) => (S.max && !all ? (a.r[6] === null) - (b.r[6] === null) : 0) || (want.has('sun') ? (b.d[1] === 'sun') - (a.d[1] === 'sun') : 0) || (want.has('fresh') ? b.d[4] - a.d[4] : 0) || b.r[4] - a.r[4]);

  const name = d => (d === today ? t.today : d === tomorrow ? t.tomorrow : cap(weekday(d)));
  const node = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
  function card({ r, d }) {
    const li = node('li'), a = node('a'), wind = d[2] < 30 ? t.calm : d[2] >= 80 ? say(t.storm, num(Math.round(d[2] / 5) * 5)) : d[2] >= 50 ? say(t.windy, num(Math.round(d[2] / 5) * 5)) : '';
    a.href = r[2]; a.append(node('b', '', r[0]), node('small', '', land[r[1]]),
      node('span', 'wx', [t[d[1]], `${num(d[3])} °C`, wind].filter(Boolean).join(' · ')),
      node('span', '', say(t.ground, num(r[4]), num(r[3])) + (d[4] >= 1 ? ` · ${say(t.fresh, num(d[4]), weekday(S.day))}` : '')),
      node('span', r[6] === null ? 'pr no' : 'pr', r[6] === null ? t.noprice : say(t.price, r[7] ? `${money(r[7][1], r[7][0])} (≈ ${money(Math.round(r[6]), 'EUR')})` : money(r[6], 'EUR'))));
    li.append(a); return li;
  }
  function draw() {
    const list = pick(S.want), shown = list.slice(0, S.n);
    $('fd-day').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.d === S.day));
    $('fd-want').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', S.want.has(b.dataset.k)));
    $('fd-n').textContent = !list.length ? t.none : `${list.length === 1 ? t.one : say(t.count, list.length)} ${S.want.has('sun') ? t.bySun : S.want.has('fresh') ? t.byFresh : t.byDepth}`;
    if (!list.length) for (const d of days) { const k = d === S.day ? 0 : pick(S.want, false, d).length; if (k) { const b = node('button', 'fd-o', `${name(d)}${loc.startsWith('fr') ? ' :' : ':'} ${k === 1 ? t.one : say(t.count, k)}`); b.type = 'button'; b.onclick = () => { S.day = d; S.n = STEP; draw(); }; $('fd-n').append(b); } }
    $('fd-r').replaceChildren(...shown.map(card)); $('fd-m').hidden = list.length <= S.n;
  }
  if (days.length) {
    $('fd-day').append(...days.map(d => { const b = node('button', '', name(d)); b.type = 'button'; b.dataset.d = d; b.onclick = () => { S.day = d; S.n = STEP; draw(); }; return b; }));
    $('fd-want').onclick = e => { const k = e.target.dataset.k; if (!k) return; S.want.has(k) ? S.want.delete(k) : S.want.add(k); S.n = STEP; draw(); };
    for (const k of ['land', 'max']) { const s = $(`fd-${k}`); s.value = S[k]; s.onchange = () => { S[k] = s.value; S.n = STEP; try { localStorage.setItem(KEY, JSON.stringify({ land: S.land, max: S.max })); } catch (e) { /* private window */ } draw(); }; }
    $('fd-m').textContent = t.more; $('fd-m').onclick = () => { S.n += 2 * STEP; draw(); };
    // what the day is good for: fresh snow when it falls in a few places at least, else sun
    const first = ['fresh', 'sun'].find(k => pick(new Set([k]), true).length >= 6); if (first) S.want.add(first);
    draw(); $('ski').hidden = false; const go = document.getElementById('go-ski'); if (go) go.hidden = false;
    if (location.hash === '#ski') $('ski').scrollIntoView();
  }
}
