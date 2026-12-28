// "Where to ski tomorrow?" (home page): filters and orders the areas baked by scripts/ski-finder.mjs. Wishes are filters, never a score:
// fresh snow = 5 cm or more by the end of the day, sun = sunny or sunny spells, little wind = gusts of 30 km/h at most at the top, snow to the bottom = 10 cm there.
// The visitor's own position is used on the page only: never stored, never sent.
const el = document.getElementById('fd-data');
if (el) {
  const { loc, land, towns, rows, t } = JSON.parse(el.textContent), $ = id => document.getElementById(id), KEY = 'pistemeter.finder', STEP = 3, FAR = 300;
  const say = (s, ...a) => s.replace(/\{(\d)\}/g, (_, i) => a[i]), num = v => new Intl.NumberFormat(loc).format(v).replace('-', '−').replace(/\u202f/g, '\u00a0');
  const money = (v, cur) => new Intl.NumberFormat(loc, { style: 'currency', currency: cur, minimumFractionDigits: v % 1 ? 2 : 0 }).format(v);
  const paris = ms => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Paris' }).format(new Date(ms)), today = paris(Date.now()), tomorrow = paris(Date.parse(today + 'T12:00Z') + 864e5);
  const weekday = d => new Intl.DateTimeFormat(loc, { weekday: 'long', timeZone: 'UTC' }).format(new Date(d + 'T12:00Z')), cap = s => s[0].toUpperCase() + s.slice(1);
  const days = [...new Set(rows.flatMap(r => r.days.map(d => d[0])))].filter(d => d >= today).sort();
  const S = { day: days.includes(tomorrow) ? tomorrow : days[0], want: new Set(), from: '', pos: null, km: 150, max: '', n: STEP };
  const town = k => (Object.hasOwn(towns, k) ? towns[k].slice(1) : null);
  try { const o = JSON.parse(localStorage.getItem(KEY)); if (o) { if (town(o.from)) { S.from = o.from; S.pos = town(o.from); } if ([50, 100, 150, 200, 300].includes(o.km)) S.km = o.km; if (['50', '60', '70', '80'].includes(o.max)) S.max = o.max; } } catch (e) { /* private window */ }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify({ from: S.from === 'me' ? '' : S.from, km: S.km, max: S.max })); } catch (e) { /* private window */ } };

  // straight line to the nearest village of the area, km
  const rad = Math.PI / 180, line = ([a, b], [c, d]) => 12742 * Math.asin(Math.sqrt(Math.sin((c - a) * rad / 2) ** 2 + Math.cos(a * rad) * Math.cos(c * rad) * Math.sin((d - b) * rad / 2) ** 2));
  const measure = () => rows.forEach(r => { r.km = S.pos ? Math.min(...r.at.map(v => line(S.pos, v))) : null; });
  const OK = { fresh: d => d[4] >= 5, sun: d => d[1] === 'sun' || d[1] === 'part', calm: d => d[2] <= 30, low: (d, r) => r.low >= 10 };
  const pick = (want, { all = false, day = S.day, km = S.km } = {}) => rows.map(r => ({ r, d: r.days.find(x => x[0] === day) })).filter(({ r, d }) => d && !r.shut && d[1] !== 'rain' && r.cm >= 10
    && (all || ((r.km === null || r.km <= km) && (!S.max || r.eur === null || r.eur <= +S.max))) && [...want].every(k => OK[k](d, r)))
    .sort((a, b) => (S.max && !all ? (a.r.eur === null) - (b.r.eur === null) : 0) || (want.has('sun') ? (b.d[1] === 'sun') - (a.d[1] === 'sun') : 0) || (want.has('fresh') ? b.d[4] - a.d[4] : 0) || b.r.cm - a.r.cm);

  const name = d => (d === today ? t.today : d === tomorrow ? t.tomorrow : cap(weekday(d)));
  const node = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
  function price(r) {
    if (r.eur === null) return S.max ? t.noprice : '';
    return say(t.price, r.own ? money(r.own[1], r.own[0]) + (S.max ? ` (≈ ${money(Math.round(r.eur), 'EUR')})` : '') : money(r.eur, 'EUR'));
  }
  function card({ r, d }) {
    const li = node('li'), a = node('a'), wind = d[2] <= 30 ? t.calm : d[2] >= 80 ? say(t.storm, num(d[2])) : d[2] >= 60 ? say(t.strong, num(d[2])) : d[2] >= 45 ? say(t.windy, num(d[2])) : '';
    a.href = r.urls[S.pos ? r.at.reduce((b, v, i) => (line(S.pos, v) < line(S.pos, r.at[b]) ? i : b), 0) : 0]; // the village nearest to the start: an area's own page has no forecast
    const nm = node('b', '', r.name); nm.translate = false; a.append(nm, node('small', '', [land[r.land], r.km === null ? '' : say(t.line, num(Math.round(r.km))), price(r)].filter(Boolean).join(' · ')),
      node('span', 'wx', [t[d[1]], `${num(d[3])} °C`, wind].filter(Boolean).join(' · ')),
      node('span', '', say(t.ground, num(r.cm), num(r.low), num(r.lz)) + (d[4] >= 1 ? `, ${say(d[0] === today ? t.fresh0 : d[0] === tomorrow ? t.fresh1 : t.fresh, num(d[4]), weekday(d[0]))}` : '') + (r.model ? ` · ${t.model}` : '')));
    li.append(a); return li;
  }
  // what the day is good for, until the visitor chooses: fresh snow when it falls in a few places within reach, else sun, else no wish
  const suit = () => { if (S.chosen) return; S.want.clear(); const k = ['fresh', 'sun'].find(x => pick(new Set([x])).length >= (S.pos ? STEP : 6)); if (k) S.want.add(k); };
  const again = () => { S.n = STEP; suit(); draw(); };
  function draw() {
    const list = pick(S.want), shown = list.slice(0, S.n), out = $('fd-n'), n = k => (k === 1 ? t.one : say(t.count, k)), colon = loc.startsWith('fr') ? ' : ' : ': ';
    $('fd-day').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.d === S.day));
    $('fd-want').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', S.want.has(b.dataset.k)));
    $('fd-km').disabled = !S.pos;
    out.textContent = (S.pos ? say(t.within, S.km) + colon : '') + (!list.length ? t.none : `${n(list.length)} ${S.want.has('sun') ? t.bySun : S.want.has('fresh') ? t.byFresh : t.byDepth}`);
    if (!list.length) {
      const offer = (text, set) => { const b = node('button', 'fd-o', text); b.type = 'button'; b.onclick = () => { set(); again(); }; out.append(b); };
      for (const d of days) { const k = d === S.day ? 0 : pick(S.want, { day: d }).length; if (k) offer(name(d) + colon + n(k), () => { S.day = d; }); }
      const k = S.pos && S.km < FAR ? pick(S.want, { km: FAR }).length : 0; if (k) offer(say(t.within, FAR) + colon + n(k), () => { S.km = FAR; $('fd-km').value = FAR; save(); });
    }
    $('fd-r').replaceChildren(...shown.map(card)); $('fd-m').hidden = list.length <= S.n;
  }
  function from(k) {
    S.from = k; S.pos = town(k); measure(); save();
    if (k !== 'me') return again();
    const fail = () => { if (S.from !== 'me') return; S.from = $('fd-from').value = ''; again(); $('fd-n').prepend(node('strong', '', t.nopos), ' '); };
    $('fd-n').textContent = t.wait; if (!navigator.geolocation) return fail();
    navigator.geolocation.getCurrentPosition(p => { if (S.from !== 'me') return; S.pos = [p.coords.latitude, p.coords.longitude]; measure(); again(); }, fail, { timeout: 12000, maximumAge: 6e5 });
  }
  if (days.length) {
    $('fd-day').append(...days.map(d => { const b = node('button', '', name(d)); b.type = 'button'; b.dataset.d = d; b.onclick = () => { S.day = d; again(); }; return b; }));
    $('fd-want').onclick = e => { const k = e.target.dataset.k; if (!k) return; S.chosen = true; S.want.has(k) ? S.want.delete(k) : S.want.add(k); again(); };
    $('fd-from').value = S.from; $('fd-from').onchange = e => from(e.target.value);
    $('fd-km').value = S.km; $('fd-km').onchange = e => { S.km = +e.target.value; save(); again(); };
    $('fd-max').value = S.max; $('fd-max').onchange = e => { S.max = e.target.value; save(); again(); };
    if (S.max) $('fd-max').closest('details').open = true; // a remembered limit must be seen
    $('fd-m').textContent = t.more; $('fd-m').onclick = () => { S.n += 2 * STEP; draw(); };
    measure(); again(); $('ski').hidden = false; const go = document.getElementById('go-ski'); if (go) go.hidden = false;
    if (location.hash === '#ski') $('ski').scrollIntoView();
  }
}
