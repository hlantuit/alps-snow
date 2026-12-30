// The figures of the articles come to life: each row draws itself when it scrolls into view, and the row under the pointer (or finger) stands out with its
// figures in a small box. Everything is read from the finished drawing in the page: without this script, or with "reduce motion", the chart is simply there.
const still = matchMedia('(prefers-reduced-motion: reduce)').matches, NS = 'http://www.w3.org/2000/svg';
const ease = p => 1 - (1 - p) ** 3, num = (e, a) => +e.getAttribute(a);

for (const svg of document.querySelectorAll('.post figure > svg.bars')) { const rows = read(svg); if (!rows.length) continue; svg.classList.add('live'); point(svg, rows); if (!still) animate(svg, rows); }

// the rows of a figure: [{ y0, y1, tip, els, set(p) }], p = 0 (nothing yet) to 1 (finished)
function read(svg) {
  if (svg.dataset.anim === 'run') return [...svg.querySelectorAll('g.r')].map(g => {
    const tr = g.querySelector('.tr'), dot = g.querySelector('.dot'), v = g.querySelector('.v'), x = num(tr, 'x'), w = num(tr, 'width'), y = num(tr, 'y'), b = g.querySelector('.l'), cx = num(dot, 'cx'), end = cx < x + w / 2;
    const yl = num(b, 'y') - 18, yb = y + 13; // the track starts at the start of the run, on the right, and goes down to its finish
    return { y0: yl, y1: yb, x: cx, tip: g.dataset.t, els: [g], set: p => { const q = ease(p); tr.setAttribute('x', x + w * (1 - q)); tr.setAttribute('width', Math.max(0.1, w * q)); if (end) dot.setAttribute('cx', cx + w * (1 - q)); dot.style.opacity = Math.min(1, p * 8); if (!end) dot.setAttribute('r', 6 * Math.min(1, p * 4) + 2.5 * Math.sin(Math.min(1, p * 4) * Math.PI)); v.style.opacity = end ? Math.max(0, p * 3 - 2) : Math.min(1, p * 4); } };
  });
  const T = [...svg.querySelectorAll('text')].map(e => ({ e, x: num(e, 'x'), y: num(e, 'y'), v: e.classList.contains('v') })), title = e => { const t = e.querySelector('title'); if (!t) return ''; const s = t.textContent; t.remove(); return s; };
  const cs = [...svg.querySelectorAll('circle')], rs = [...svg.querySelectorAll('rect')].map(e => ({ e, x: num(e, 'x'), y: num(e, 'y'), w: num(e, 'width'), h: num(e, 'height') }));
  // the legend's squares are not bars
  const bars = rs.filter(r => r.h <= 24 && !(Math.abs(r.w - r.h) < 1 && T.some(t => !t.v && t.x > r.x && t.x - r.x < 22 && Math.abs(t.y - r.y - r.h) < 5)));
  if (cs.length > 20 && bars.length < 5) return cs.map(e => { const r = num(e, 'r'), x = num(e, 'cx'), y = num(e, 'cy'), a = e.closest('a') || e; return { y0: y - 12, y1: y + 12, x, cx: x, cy: y, tip: split(title(e) || title(a)), els: [e], set: p => { e.setAttribute('r', r * (ease(p) + 0.5 * Math.sin(p * Math.PI))); } }; });
  // the zero line: the edge most bars share. Without one (a calendar), the figure is left as it is
  const count = new Map(); for (const b of bars) for (const v of new Set([b.x, b.x + b.w])) { const k = Math.round(v); count.set(k, (count.get(k) || 0) + 1); }
  const lines = []; for (const b of bars) { const l = lines.find(l => Math.abs(l.y - b.y) < 2 && Math.abs(l.h - b.h) < 3); if (l) l.b.push(b); else lines.push({ y: b.y, h: b.h, b: [b] }); }
  const [zero, n] = [...count].sort((a, b) => b[1] - a[1])[0] || [0, 0]; if (lines.length < 3 || n < lines.length * 0.7) return [];
  return lines.map(l => {
    const mid = l.y + l.h / 2, near = T.filter(t => Math.abs(t.y - 4.5 - mid) < 6), val = near.filter(t => t.v), lab = near.find(t => !t.v), tips = l.b.map(b => title(b.e)).filter(Boolean); lab && title(lab.e);
    const tip = tips.length === 1 ? split(tips[0]) : lab && val.length ? `${lab.e.textContent.trim()}|${val.map(v => v.e.textContent.trim()).join(' · ')}` : tips.join('|');
    return { y0: l.y - 3, y1: l.y + l.h + 3, x: Math.max(...l.b.map(b => b.x + b.w)), tip, els: [...l.b.map(b => b.e), ...near.map(t => t.e)],
      set: p => { const q = ease(p); for (const b of l.b) { b.e.setAttribute('x', zero + (b.x - zero) * q); b.e.setAttribute('width', b.w * q); } for (const t of val) { t.e.setAttribute('x', zero + (t.x - zero) * q); t.e.style.opacity = Math.min(1, p * 3); } } };
  });
}
function split(s) { const i = s.indexOf(': '); return i > 0 ? `${s.slice(0, i)}|${s.slice(i + 2)}` : s; }

function animate(svg, rows) {
  const DUR = svg.dataset.anim === 'run' ? 1100 : 800, GAP = rows.length > 60 ? 12 : 45; let last = 0, on = false; const wait = new Set(rows);
  for (const r of rows) r.set(0);
  const box = () => { const q = svg.getBoundingClientRect(); return q.width ? { top: q.top, k: q.width / svg.viewBox.baseVal.width } : null; };
  const look = () => { // rows that are now on the screen start one after the other
    const q = box(); if (!q) return; const now = performance.now(), H = innerHeight * 0.92;
    for (const r of [...wait].sort((a, b) => (a.cx != null ? a.cx - b.cx : a.y0 - b.y0))) if (q.top + r.y1 * q.k < H) { r.t = last = Math.max(now, last + GAP); wait.delete(r); }
    if (!on && rows.some(r => r.t && !r.done)) { on = true; requestAnimationFrame(step); }
    if (!wait.size) { removeEventListener('scroll', look); removeEventListener('resize', look); }
  };
  const step = now => { let more = false; for (const r of rows) if (r.t && !r.done) { const p = Math.min(1, Math.max(0, (now - r.t) / DUR)); r.set(p); if (p === 1) r.done = true; else more = true; } on = more; if (more) requestAnimationFrame(step); };
  const finish = () => { for (const r of rows) { r.set(1); r.done = true; r.t = 1; } wait.clear(); };
  addEventListener('scroll', look, { passive: true }); addEventListener('resize', look); addEventListener('beforeprint', finish);
  svg.parentNode.querySelector('.zx')?.addEventListener('click', finish, true); // the enlarged chart is a copy: of the finished one
  look();
}

function point(svg, rows) {
  const fig = svg.parentNode, tip = fig.querySelector('.ctip') || fig.appendChild(Object.assign(document.createElement('div'), { className: 'ctip' })); tip.setAttribute('aria-hidden', 'true'); let cur = null;
  const off = () => { if (!cur) return; cur = null; tip.classList.remove('on'); svg.querySelectorAll('.dim').forEach(e => e.classList.remove('dim')); };
  const at = e => {
    const q = svg.getBoundingClientRect(), k = q.width / svg.viewBox.baseVal.width, x = (e.clientX - q.left) / k, y = (e.clientY - q.top) / k;
    const r = rows[0].cx != null ? rows.map(r => [Math.hypot(r.cx - x, r.cy - y), r]).filter(d => d[0] < 22).sort((a, b) => a[0] - b[0])[0]?.[1] : rows.find(r => y >= r.y0 && y < r.y1);
    if (!r?.tip) return off();
    if (r !== cur) {
      cur = r; for (const o of rows) for (const el of o.els) el.classList.toggle('dim', o !== r);
      const [a, ...b] = r.tip.split('|'); tip.replaceChildren(); if (b.length) { const s = document.createElement('b'); s.textContent = b.join(' · '); tip.append(s); } tip.append(a); tip.classList.add('on');
    }
    const f = fig.getBoundingClientRect(), tx = Math.min(f.width - tip.offsetWidth - 6, Math.max(6, e.clientX - f.left + 14)), above = q.top - f.top + r.y0 * k - tip.offsetHeight - 6;
    tip.style.transform = `translate(${tx}px, ${above > 0 ? above : q.top - f.top + r.y1 * k + 8}px)`;
  };
  svg.addEventListener('pointermove', at); svg.addEventListener('pointerdown', at); svg.addEventListener('pointerleave', off); addEventListener('scroll', off, { passive: true });
}
