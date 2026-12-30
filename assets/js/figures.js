// The figures of the articles (scripts/figures.mjs) come to life: each row draws itself when it scrolls into view, and the row under the pointer (or finger)
// stands out with its details in a small box. Long figures show their first rows and a button. Everything is read from the finished drawing in the page:
// without this script, or with "reduce motion", the figure is simply there.
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const ease = p => 1 - (1 - p) ** 3, num = (e, a) => +e.getAttribute(a), clamp = v => Math.min(1, Math.max(0, v)), kinds = { run, cells, dots };

for (const fig of document.querySelectorAll('.post figure:has(> svg.fg)')) {
  const [wide, nar] = fig.querySelectorAll(':scope > svg.fg'), W = read(wide), N = nar ? read(nar) : [];
  N.forEach((r, i) => { r.tip = W[i]?.tip; r.cells?.forEach((c, k) => { c.tip = W[i].cells[k].tip; }); }); // the details are in the wide drawing only
  const zx = fig.querySelector('.zx');
  for (const [svg, rows] of [[wide, W], [nar, N]]) { if (!svg || !rows.length) continue; svg.classList.add('live'); point(svg, rows); if (!still) animate(svg, rows, zx); if (svg.dataset.crop) crop(svg, zx); }
}

// the rows of a figure: [{ y0, y1, tip, els, set(p) }], p = 0 (nothing yet) to 1 (finished)
function read(svg) { return (kinds[svg.dataset.anim] || grow)(svg); }
function rowsOf(svg, f) { // each row takes the height up to the next one
  const gs = [...svg.querySelectorAll('g.r')], top = g => Math.min(...[...g.children].map(e => e.tagName === 'text' ? num(e, 'y') - 14 : e.tagName === 'rect' ? num(e, 'y') - 2 : 1e9)), ys = gs.map(top);
  return gs.map((g, i) => { const h = i + 1 < ys.length ? ys[i + 1] - ys[i] : ys[i] - ys[i - 1]; return { y0: ys[i], y1: ys[i] + Math.min(h, 50), tip: g.dataset.t || '', els: [g], ...f(g) }; });
}
// bars and marks slide out of the zero line
function grow(svg) {
  const z = num(svg, 'data-z'), beside = !svg.classList.contains('nar');
  return rowsOf(svg, g => { const bars = [...g.querySelectorAll('rect:not(.hl)')].filter(e => e.parentNode === g).map(e => [e, num(e, 'x'), num(e, 'width')]), v = g.querySelector('.v'), vx = v && num(v, 'x'), follow = v && (beside || !g.querySelector('.l')), mk = [...g.querySelectorAll('.mk')].map(e => [e, num(e, 'data-x'), e.getAttribute('transform').match(/ (\S+)\)/)[1]]);
    return { set: p => { const q = ease(p); for (const [e, x, w] of bars) { e.setAttribute('x', z + (x - z) * q); e.setAttribute('width', w * q); } for (const [e, x, y] of mk) { e.setAttribute('transform', `translate(${z + (x - z) * q} ${y})`); e.style.opacity = clamp(p * 4); } if (v) { if (follow) v.setAttribute('x', z + (vx - z) * q); v.style.opacity = clamp(p * 3); } } }; });
}
// a run: the track starts at the start, on the right, and goes down to the finish
function run(svg) {
  return rowsOf(svg, g => { const tr = g.querySelector('.tr'), dot = g.querySelector('.dot'), v = g.querySelector('.v'), x = num(tr, 'x'), w = num(tr, 'width'), cx = num(dot, 'cx'), end = cx < x + w / 2;
    return { set: p => { const q = ease(p), s = clamp(p * 4); tr.setAttribute('x', x + w * (1 - q)); tr.setAttribute('width', Math.max(0.1, w * q)); if (end) dot.setAttribute('cx', cx + w * (1 - q)); else dot.setAttribute('r', 6 * s + 2.5 * Math.sin(s * Math.PI)); dot.style.opacity = clamp(p * 8); v.style.opacity = end ? clamp(p * 3 - 2) : s; } }; });
}
// a calendar: the weeks light up from left to right
function cells(svg) {
  return rowsOf(svg, g => { const c = [...g.querySelectorAll('.hm')].map(e => ({ e, x0: num(e, 'x') - 1, x1: num(e, 'x') + num(e, 'width') + 1, o: num(e, 'fill-opacity'), tip: e.dataset.c })), t = [...g.querySelectorAll('.hv')];
    return { cells: c, set: p => { c.forEach((d, k) => d.e.setAttribute('fill-opacity', (d.o * clamp(p * 2 - k / c.length)).toFixed(2))); for (const e of t) e.style.opacity = clamp(p * 3 - 2); } }; });
}
// a cloud of points: they pop up from left to right
function dots(svg) {
  return [...svg.querySelectorAll('circle')].map(e => { const r = num(e, 'r'), x = num(e, 'cx'), y = num(e, 'cy'), t = e.querySelector('title'), tip = t?.textContent || ''; t?.remove();
    return { y0: y - 12, y1: y + 12, cx: x, cy: y, tip, els: [e], set: p => e.setAttribute('r', r * (ease(p) + 0.5 * Math.sin(p * Math.PI))) }; });
}

function animate(svg, rows, zx) {
  const DUR = { run: 1100, cells: 900 }[svg.dataset.anim] || 800, GAP = rows.length > 60 ? 14 : 45, wait = new Set(rows); let last = 0, on = false;
  for (const r of rows) r.set(0);
  const look = () => { // rows that are now on the screen start one after the other
    const q = svg.getBoundingClientRect(); if (!q.width) return;
    const k = q.width / svg.viewBox.baseVal.width, now = performance.now(), H = Math.min(innerHeight * 0.94, q.bottom + 2);
    for (const r of [...wait].sort((a, b) => a.cx != null ? a.cx - b.cx : a.y0 - b.y0)) if (q.top + (r.y0 + r.y1) / 2 * k < H) { r.t = last = Math.max(now, last + GAP); wait.delete(r); }
    if (!on && rows.some(r => r.t && !r.done)) { on = true; requestAnimationFrame(step); }
    if (!wait.size) { removeEventListener('scroll', look); removeEventListener('resize', look); }
  };
  const step = now => { let more = false; for (const r of rows) if (r.t && !r.done) { const p = clamp((now - r.t) / DUR); r.set(p); if (p === 1) r.done = true; else more = true; } on = more; if (more) requestAnimationFrame(step); };
  const finish = () => { for (const r of rows) { r.set(1); r.done = true; r.t = 1; } wait.clear(); };
  addEventListener('scroll', look, { passive: true }); addEventListener('resize', look); addEventListener('beforeprint', finish);
  zx?.addEventListener('click', finish, true); // the enlarged figure is a copy: of the finished one
  look();
}

// a long figure: its first rows, and a button for the rest
function crop(svg, zx) {
  const full = svg.getAttribute('viewBox'), short = full.replace(/\S+$/, svg.dataset.crop), b = Object.assign(document.createElement('button'), { type: 'button', className: `fgmore ${svg.classList.contains('nar') ? 'nar' : 'wide'}`, textContent: svg.dataset.more }); let open = false;
  const all = () => { open = true; svg.setAttribute('viewBox', full); b.remove(); dispatchEvent(new Event('resize')); };
  svg.setAttribute('viewBox', short); svg.after(b); b.addEventListener('click', all); addEventListener('beforeprint', all);
  zx?.addEventListener('click', () => { if (open) return; svg.setAttribute('viewBox', full); setTimeout(() => { if (!open) svg.setAttribute('viewBox', short); }); }, true); // the enlarged copy has every row
}

function point(svg, rows) {
  const fig = svg.parentNode, tip = fig.querySelector('.ctip') || fig.appendChild(Object.assign(document.createElement('div'), { className: 'ctip' })); tip.setAttribute('aria-hidden', 'true'); let cur = null, text = '';
  const off = () => { if (!cur) return; cur = null; text = ''; tip.classList.remove('on'); svg.querySelectorAll('.dim').forEach(e => e.classList.remove('dim')); };
  const add = (tag, s, p = tip) => { const e = document.createElement(tag); e.textContent = s; p.append(e); return e; };
  const fill = s => { // "name|main value|line|class~line…"
    const [name, main, ...more] = s.split('|'); tip.replaceChildren(); if (main) add('b', main); add('span', name);
    for (const m of more.filter(Boolean)) { const i = m.indexOf('~'), l = add('i', i > 0 ? m.slice(i + 1) : m); if (i > 0) { const c = m.slice(0, i), k = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), r = k.appendChild(document.createElementNS(k.namespaceURI, 'rect')); k.setAttribute('class', 'bars'); r.setAttribute('width', 10); r.setAttribute('height', 10); r.setAttribute('rx', 2); r.setAttribute(c[0] === '#' ? 'fill' : 'class', c); l.prepend(k); } }
  };
  const at = e => {
    const q = svg.getBoundingClientRect(), k = q.width / svg.viewBox.baseVal.width, x = (e.clientX - q.left) / k, y = (e.clientY - q.top) / k;
    const r = rows[0].cx != null ? rows.map(r => [Math.hypot(r.cx - x, r.cy - y), r]).filter(d => d[0] < 22).sort((a, b) => a[0] - b[0])[0]?.[1] : rows.find(r => y >= r.y0 && y < r.y1);
    if (!r?.tip) return off();
    const c = r.cells?.find(c => x >= c.x0 && x < c.x1), [week, val] = c ? c.tip.split('|') : [], s = c ? `${r.tip}|${val}|${week}` : r.tip;
    if (r !== cur) { cur = r; for (const o of rows) for (const el of o.els) el.classList.toggle('dim', o !== r); }
    if (s !== text) { text = s; fill(s); tip.classList.add('on'); }
    const f = fig.getBoundingClientRect(), tx = Math.min(f.width - tip.offsetWidth - 6, Math.max(6, e.clientX - f.left + 14)), above = q.top - f.top + r.y0 * k - tip.offsetHeight - 6, room = q.top + r.y0 * k - tip.offsetHeight > 60;
    tip.style.transform = `translate(${tx}px, ${above > 0 && room ? above : q.top - f.top + r.y1 * k + 8}px)`;
  };
  svg.addEventListener('pointermove', at); svg.addEventListener('pointerdown', at); svg.addEventListener('pointerleave', off); addEventListener('scroll', off, { passive: true });
}
