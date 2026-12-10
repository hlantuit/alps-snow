// Full-screen charts for /forfaits/ and /analyses/: the "enlarge" button baked into each figure
// (scripts/chart-zoom.mjs) opens the chart over the page; there it zooms with the wheel, a pinch or a double click /
// double tap, and pans by dragging. The price-vs-km scatters (svg[data-zoom="scatter"], baked with each dot's km,
// price and name) are redrawn at every zoom with fixed-size dots and labels, new axis ticks and as many names as fit,
// so a crowded cluster spreads out; other charts are simply magnified. Closes with ✕, Esc or the back button.
const SVGNS = 'http://www.w3.org/2000/svg';
const LANG = document.documentElement.lang || 'fr';
const nf = new Intl.NumberFormat(LANG);
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

for (const btn of document.querySelectorAll('figure > button.zx')) {
  const svg = btn.parentNode.querySelector(':scope > svg'); if (!svg) continue;
  btn.addEventListener('click', () => open(svg, btn));
}

let current = null; // the open overlay's close function
addEventListener('popstate', () => { if (current) current(true); });

function open(svg, btn) {
  if (current) current();
  const ov = document.createElement('div');
  ov.className = 'zov'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true');
  ov.setAttribute('aria-label', svg.getAttribute('aria-label') || '');
  ov.innerHTML = `<div class="zbar"><span class="zhint">${esc(btn.dataset.hint)}</span>`
    + `<button type="button" class="zr">${esc(btn.dataset.reset)}</button>`
    + `<button type="button" class="zc" aria-label="${esc(btn.dataset.close)}" title="${esc(btn.dataset.close)}">✕</button></div><div class="zbox"></div>`;
  document.body.append(ov); document.documentElement.classList.add('zopen');
  const box = ov.querySelector('.zbox');
  const view = svg.dataset.zoom === 'scatter' ? scatterView(svg, box) : plainView(svg, box); view.reset();
  gestures(box, view);
  const onKey = e => { if (e.key === 'Escape') close(); };
  const onResize = () => view.resize();
  addEventListener('keydown', onKey); addEventListener('resize', onResize);
  history.pushState({ zoom: 1 }, '');
  const close = (fromHistory = false) => {
    if (current !== close) return;
    current = null;
    removeEventListener('keydown', onKey); removeEventListener('resize', onResize);
    ov.remove(); document.documentElement.classList.remove('zopen'); btn.focus();
    if (!fromHistory) history.back();
  };
  current = close;
  ov.querySelector('.zc').addEventListener('click', () => close());
  ov.querySelector('.zr').addEventListener('click', () => view.reset());
  ov.querySelector('.zc').focus();
}

// wheel, pinch, drag, double click / tap → view.zoom(factor, x, y) and view.pan(dx, dy), in box pixels. A drag of
// more than a few pixels swallows the click that follows, so panning over a dot does not open its link.
function gestures(box, view) {
  const pts = new Map(); let moved = 0, lastTap = 0;
  const at = e => { const r = box.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  box.addEventListener('wheel', e => { e.preventDefault(); const [x, y] = at(e); view.zoom(Math.exp(-e.deltaY * (e.deltaMode ? 0.05 : 0.0015)), x, y); }, { passive: false });
  box.addEventListener('dblclick', e => { e.preventDefault(); const [x, y] = at(e); view.zoom(2, x, y); });
  box.addEventListener('pointerdown', e => {
    if (e.pointerType === 'mouse' && e.button) return;
    pts.set(e.pointerId, at(e)); if (pts.size === 1) moved = 0;
    if (e.pointerType === 'touch' && pts.size === 1) { // double tap
      const now = Date.now(); if (now - lastTap < 300) { const [x, y] = at(e); view.zoom(2, x, y); lastTap = 0; } else lastTap = now;
    }
  });
  box.addEventListener('pointermove', e => {
    if (!pts.has(e.pointerId)) return;
    const p = at(e), old = pts.get(e.pointerId);
    if (pts.size === 1) {
      const dx = p[0] - old[0], dy = p[1] - old[1]; moved += Math.abs(dx) + Math.abs(dy);
      if (moved > 4) { if (!box.hasPointerCapture(e.pointerId)) box.setPointerCapture(e.pointerId); view.pan(dx, dy); }
    } else if (pts.size === 2) {
      const [a, b] = [...pts.entries()].map(([id, q]) => id === e.pointerId ? p : q), [a0, b0] = [...pts.values()];
      const d1 = Math.hypot(a[0] - b[0], a[1] - b[1]), d0 = Math.hypot(a0[0] - b0[0], a0[1] - b0[1]);
      const m1 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], m0 = [(a0[0] + b0[0]) / 2, (a0[1] + b0[1]) / 2];
      if (d0 > 0) view.zoom(d1 / d0, m1[0], m1[1]);
      view.pan(m1[0] - m0[0], m1[1] - m0[1]); moved = 99;
    }
    pts.set(e.pointerId, p);
  });
  const up = e => { pts.delete(e.pointerId); };
  box.addEventListener('pointerup', up); box.addEventListener('pointercancel', up);
  box.addEventListener('click', e => { if (moved > 4) { e.preventDefault(); e.stopPropagation(); } }, true);
}

// any chart: a copy of the SVG whose viewBox follows the zoom (everything magnified alike), up to 8×
function plainView(src, box) {
  const svg = src.cloneNode(true); svg.removeAttribute('width'); svg.removeAttribute('height'); box.append(svg);
  const vb = src.viewBox.baseVal, V0 = { x: vb.x, y: vb.y, w: vb.width, h: vb.height };
  let v, full;
  const fit = () => { // the whole chart, widened to the box's shape so one scale holds on both axes
    const bw = box.clientWidth, bh = box.clientHeight, s = Math.min(bw / V0.w, bh / V0.h);
    full = { x: V0.x - (bw / s - V0.w) / 2, y: V0.y - (bh / s - V0.h) / 2, w: bw / s, h: bh / s };
  };
  const clamp = () => {
    v.w = Math.min(v.w, full.w); v.h = v.w * full.h / full.w;
    v.x = Math.min(Math.max(v.x, Math.min(full.x, V0.x + V0.w - v.w)), Math.max(full.x + full.w - v.w, V0.x));
    v.y = Math.min(Math.max(v.y, Math.min(full.y, V0.y + V0.h - v.h)), Math.max(full.y + full.h - v.h, V0.y));
  };
  const draw = () => svg.setAttribute('viewBox', `${v.x} ${v.y} ${v.w} ${v.h}`);
  const s = () => box.clientWidth / v.w;
  const api = {
    reset() { fit(); v = { ...full }; draw(); },
    resize() { const c = v && { cx: v.x + v.w / 2, cy: v.y + v.h / 2, k: full.w / v.w }; fit(); v = { ...full }; if (c) { v.w = full.w / c.k; v.h = full.h / c.k; v.x = c.cx - v.w / 2; v.y = c.cy - v.h / 2; clamp(); } draw(); },
    zoom(f, x, y) {
      const k = full.w / v.w; f = Math.min(Math.max(f, 1 / k), 8 / k); if (f === 1) return;
      const dx = v.x + x / s(), dy = v.y + y / s();
      v.w /= f; v.h /= f; v.x = dx - x / s(); v.y = dy - y / s(); clamp(); draw();
    },
    pan(dx, dy) { v.x -= dx / s(); v.y -= dy / s(); clamp(); draw(); },
  };
  api.reset(); return api;
}

// the price-vs-km scatter, redrawn in screen pixels: x = log km, y = price
function scatterView(src, box) {
  const [kmMin, kmMax, pMin, pMax] = src.dataset.ax.split(',').map(Number), home = src.dataset.home;
  const dots = [...src.querySelectorAll('circle[data-km]')].map(c => ({
    km: +c.dataset.km, p: +c.dataset.p, n: c.dataset.n, id: c.dataset.id, lab: c.hasAttribute('data-lab'),
    cls: c.classList.contains('o') ? 'o' : 'f', href: c.closest('a')?.getAttribute('href'),
    tip: c.querySelector('title')?.textContent || c.dataset.n,
    flag: c.parentNode.querySelector('.flag')?.innerHTML || '', fc: c.parentNode.querySelector('.flag title')?.textContent || '',
  }));
  // labels in order of importance: Les Sybelles (always shown), those the small chart shows, then by size
  const order = [...dots.filter(d => d.id === home), ...dots.filter(d => d.id !== home && d.lab), ...dots.filter(d => d.id !== home && !d.lab).sort((a, b) => b.km - a.km)];
  const axisName = src.querySelector('text.a')?.textContent || '', refName = src.querySelector('text.ref-l')?.textContent || '';
  const yt0 = [...src.querySelectorAll('text.t[text-anchor="end"]')].map(t => t.textContent).find(t => /\d/.test(t)) || '';
  const unit = yt0.replace(/^[\d\s.,  ]+/, ''); // "€"
  const m = { l: 58, r: 18, t: 18, b: 48 };
  const U0 = { u0: Math.log(kmMin), u1: Math.log(kmMax), p0: pMin, p1: pMax };
  let v = { ...U0 }, W = 0, H = 0;
  const svg = document.createElementNS(SVGNS, 'svg'); svg.setAttribute('class', 'scatter zsc'); box.append(svg);
  const ctx = document.createElement('canvas').getContext('2d');
  const tw = s => { ctx.font = `600 13px ${getComputedStyle(svg).fontFamily}`; return ctx.measureText(s).width; };
  const X = km => m.l + (Math.log(km) - v.u0) / (v.u1 - v.u0) * (W - m.l - m.r);
  const Y = p => H - m.b - (p - v.p0) / (v.p1 - v.p0) * (H - m.t - m.b);
  const xTicks = () => { // 1, 2, 5, then 3, then the rest of each decade, while ticks stay 48 px apart
    const lo = Math.exp(v.u0), hi = Math.exp(v.u1); let best = [];
    for (const tier of [[1], [1, 2, 5], [1, 2, 3, 5], [1, 1.5, 2, 3, 4, 5, 6, 7, 8], [1, 1.2, 1.4, 1.5, 1.6, 1.8, 2, 2.5, 3, 3.5, 4, 4.5, 5, 6, 7, 8, 9]]) {
      const t = []; for (let e = Math.floor(Math.log10(lo)) - 1; e <= Math.ceil(Math.log10(hi)); e++) for (const k of tier) { const x = +(k * 10 ** e).toPrecision(3); if (x >= lo && x <= hi) t.push(x); }
      const xs = t.map(X); if (xs.every((x, i) => !i || x - xs[i - 1] >= 48)) best = t; else break;
    }
    return best;
  };
  const yTicks = () => {
    const span = v.p1 - v.p0, room = (H - m.t - m.b) / 34;
    const step = [1, 2, 5, 10, 20, 25, 50, 100, 200, 500, 1000].find(s => span / s <= room) || 1000;
    const t = []; for (let y = Math.ceil(v.p0 / step) * step; y <= v.p1; y += step) t.push(+y.toFixed(6)); return t;
  };
  const draw = () => {
    W = box.clientWidth; H = box.clientHeight; svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.setAttribute('width', W); svg.setAttribute('height', H);
    const L = m.l, R = W - m.r, T = m.t, B = H - m.b;
    const fmt = x => nf.format(x);
    let s = `<defs><clipPath id="zclip"><rect x="${L}" y="${T}" width="${R - L}" height="${B - T}"/></clipPath></defs>`;
    s += yTicks().map(p => `<line x1="${L}" x2="${R}" y1="${Y(p)}" y2="${Y(p)}" class="g"/><text x="${L - 8}" y="${Y(p) + 4}" class="t" text-anchor="end">${fmt(p)} ${esc(unit)}</text>`).join('');
    s += xTicks().map(k => `<line y1="${T}" y2="${B}" x1="${X(k)}" x2="${X(k)}" class="g"/><text x="${X(k)}" y="${B + 18}" class="t" text-anchor="middle">${fmt(k)}</text>`).join('');
    s += `<text x="${(L + R) / 2}" y="${H - 8}" class="a" text-anchor="middle">${esc(axisName)}</text>`;
    // 1 €/km reference: price = km
    const a = Math.max(Math.exp(v.u0), v.p0), b = Math.min(Math.exp(v.u1), v.p1);
    let refLab = '';
    if (b > a) {
      const pp = Array.from({ length: 41 }, (_, i) => a * (b / a) ** (i / 40)).map(x => `${X(x).toFixed(1)},${Y(x).toFixed(1)}`);
      s += `<path d="M${pp.join('L')}" class="ref" clip-path="url(#zclip)"/>`;
      refLab = `<text x="${(X(b) - 6).toFixed(1)}" y="${(Y(b) + (Y(b) < T + 14 ? 16 : -8)).toFixed(1)}" text-anchor="end" class="t ref-l">${esc(refName)}</text>`;
    }
    // dots and flags in view, then labels placed greedily: right of the dot, else left, never over a dot, flag or label
    const vis = dots.map(d => ({ d, x: X(d.km), y: Y(d.p) })).filter(o => o.x >= L - 8 && o.x <= R + 8 && o.y >= T - 8 && o.y <= B + 8);
    const boxes = vis.flatMap(o => [[o.x - 7, o.y - 7, o.x + 7, o.y + 7], ...(o.d.flag ? [[o.x + 4, o.y - 15, o.x + 17, o.y - 6.5]] : [])]);
    const hit = q => q[0] < L || q[2] > R || q[1] < T || q[3] > B || boxes.some(o => !(q[2] < o[0] || q[0] > o[2] || q[3] < o[1] || q[1] > o[3]));
    const pos = new Map(), byId = new Map(vis.map(o => [o.d.id, o]));
    for (const d of order) {
      const o = byId.get(d.id); if (!o) continue;
      const w = tw(d.n) + 4;
      // right, left, below, above (text box: 13 px type, baseline 4.5 px under the dot's centre)
      const cand = [[1, [o.x + 9, o.y - 5.5, o.x + 10 + w, o.y + 8]], [-1, [o.x - 10 - w, o.y - 5.5, o.x - 9, o.y + 8]],
        [2, [o.x - w / 2, o.y + 9, o.x + w / 2, o.y + 22]], [-2, [o.x - w / 2, o.y - 30, o.x + w / 2, o.y - 17]]];
      const c = cand.find(([, q]) => !hit(q)) || (d.id === home ? cand[1] : null);
      if (c) { pos.set(d.id, c[0]); boxes.push(c[1]); }
    }
    const link = (d, inner) => d.href ? `<a href="${esc(d.href)}">${inner}</a>` : `<g>${inner}</g>`;
    s += `<g clip-path="url(#zclip)">${vis.map(({ d, x, y }) => link(d, `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="6.5" class="${d.cls}"><title>${esc(d.tip)}</title></circle>`
      + (d.flag ? `<g class="flag" transform="translate(${(x + 4).toFixed(1)} ${(y - 15).toFixed(1)}) scale(1.25)">${d.flag}</g>` : ''))).join('')}`;
    const txt = (k, x, y) => Math.abs(k) === 1 ? `x="${(x + k * 10).toFixed(1)}" y="${(y + 4.5).toFixed(1)}"${k < 0 ? ' text-anchor="end"' : ''}`
      : `x="${x.toFixed(1)}" y="${(y + (k > 0 ? 19 : -20)).toFixed(1)}" text-anchor="middle"`;
    s += vis.filter(o => pos.has(o.d.id)).map(({ d, x, y }) => link(d, `<text ${txt(pos.get(d.id), x, y)} class="l">${esc(d.n)}</text>`)).join('') + '</g>';
    s += refLab;
    svg.innerHTML = s;
  };
  let raf = 0; const later = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; draw(); }); };
  const clamp = () => {
    const su = Math.min(v.u1 - v.u0, U0.u1 - U0.u0), sp = Math.min(v.p1 - v.p0, U0.p1 - U0.p0);
    v.u0 = Math.min(Math.max(v.u0, U0.u0), U0.u1 - su); v.u1 = v.u0 + su;
    v.p0 = Math.min(Math.max(v.p0, U0.p0), U0.p1 - sp); v.p1 = v.p0 + sp;
  };
  return {
    reset() { v = { ...U0 }; draw(); },
    resize() { draw(); },
    zoom(f, x, y) {
      const k = (U0.u1 - U0.u0) / (v.u1 - v.u0); f = Math.min(Math.max(f, 1 / k), 12 / k); if (f === 1) return;
      const fx = (x - m.l) / (W - m.l - m.r), fy = (H - m.b - y) / (H - m.t - m.b);
      const ua = v.u0 + fx * (v.u1 - v.u0), pa = v.p0 + fy * (v.p1 - v.p0);
      const su = (v.u1 - v.u0) / f, sp = (v.p1 - v.p0) / f;
      v = { u0: ua - fx * su, u1: ua - fx * su + su, p0: pa - fy * sp, p1: pa - fy * sp + sp }; clamp(); later();
    },
    pan(dx, dy) {
      const du = dx / (W - m.l - m.r) * (v.u1 - v.u0), dp = dy / (H - m.t - m.b) * (v.p1 - v.p0);
      v.u0 -= du; v.u1 -= du; v.p0 += dp; v.p1 += dp; clamp(); later();
    },
  };
}
