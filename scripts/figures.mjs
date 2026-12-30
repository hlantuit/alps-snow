// The figures of /analyses/, all in one style. Every figure is drawn twice: `wide`, and `nar` for phones (shown under 640 px: the name above its bar, in
// letters that can be read). assets/js/figures.js animates them and shows the details of a row (data-t of the wide drawing: "name|main value|line|line…",
// where a line may start with "class~" or "#colour~" for its key). Without script the finished figure is simply there. The reels
// (scripts/social/blog-reel.mjs) read the wide drawing: one line per row, label left of the bars, value beside them.
const F = v => +v.toFixed(1);
const fill = c => c.startsWith('#') ? `fill="${c}"` : `class="${c}"`;
const cut = (s, n) => s.length > n ? s.slice(0, n - 1).trimEnd() + '…' : s;
export const wrap = (s, n) => { const o = ['']; for (const w of s.split(' ')) if ((o.at(-1) + ' ' + w).trim().length > n) o.push(w); else o[o.length - 1] = (o.at(-1) + ' ' + w).trim(); return o; };

// title and legend: { svg, h }. legend: [[mark, text]], mark = a class or colour (a square), or a function (x, y) => svg of about 12 px
function header(W, nar, title, legend, esc) {
  let y = nar ? 17 : 18, out = '';
  for (const l of wrap(title, nar ? 38 : 84)) { out += `<text x="0" y="${y}" class="ttl">${esc(l)}</text>`; y += 20; }
  if (legend?.length) { let x = 0; y += 4;
    for (const [m, t, mw = 10] of legend) { const w = mw + 6 + t.length * 6.5 + 16; if (x && x + w > W + 14) { x = 0; y += 19; }
      out += (typeof m === 'function' ? m(x + mw / 2, y - 5) : `<rect x="${F(x)}" y="${y - 10}" width="10" height="10" rx="2" ${fill(m)}/>`) + `<text x="${F(x + mw + 5)}" y="${y - 0.5}" class="t">${esc(t)}</text>`; x += w; }
    y += 12; }
  return { svg: `<g class="key">${out}</g>`, h: Math.max(y, nar ? 40 : 0) };
}
const both = f => f(false) + f(true);
const open = (nar, H, aria, esc, more = '') => `<svg class="bars fg ${nar ? 'nar' : 'wide'}" viewBox="0 0 ${nar ? 360 : 760} ${F(H)}" role="img" aria-label="${esc(aria)}"${more}>`;

// a label: "name — area CC", cut to the room there is
function label(r, n, esc) {
  let a = r.name, b = r.area || ''; const room = n - (r.cc ? 3 : 0);
  if (b) { a = cut(a, Math.min(28, room - 10)); b = cut(b, room - 3 - a.length); } else a = cut(a, room);
  return esc(a) + (b ? `<tspan class="ar"> — ${esc(b)}</tspan>` : '') + (r.cc ? `<tspan class="cc"> ${r.cc}</tspan>` : '');
}

// Rows of bars. rows: { name, area, cc, segs: [[from, to, class or colour]], value, tip, best } or { head: 'group name' } (above its rows, whose names are small) or
// { group: 'name', n } (beside the n rows that follow, which have no names). refs: [[value, text]] dashed lines. crop: { rows, text }: only the first rows until the button is pressed.
export function rowsFig({ title, aria = title, legend, rows, min = 0, max, step, tick, lw = 190, rw = 60, refs = [], crop, valueAt }, { esc }) {
  return both(nar => {
    const W = nar ? 360 : 760, many = rows.length > 60, x0 = nar ? 0 : lw, x1 = nar ? W : W - rw, X = v => x0 + (v - min) / (max - min) * (x1 - x0), z = X(Math.max(min, 0));
    const hd = header(W - 52, nar, title, legend, esc), axisTop = rows.length > 30, top = hd.h + (refs.length ? 20 : 0) + (axisTop ? 22 : 4) + 4;
    const rh = r => r.group ? (nar ? 30 : 12) : r.head ? (nar ? 30 : 32) : nar ? (r.name ? 39 : 17) : r.name ? (many ? 20 : r.sub ? 21 : 25) : 16;
    let y = top; const at = rows.map(r => { const v = y; y += rh(r); return v; }), end = y, H = end + 28, ticks = []; for (let v = min; v <= max + 1e-9; v += nar ? step * 2 : step) ticks.push(v);
    const tx = v => `x="${F(X(v))}" text-anchor="${nar && v === min ? 'start' : nar && X(v) > W - 14 ? 'end' : 'middle'}"`, axis = yy => ticks.map(v => `<text ${tx(v)} y="${F(yy)}" class="t">${esc(tick(v))}</text>`).join('');
    const body = rows.map((r, i) => {
      const y = at[i];
      if (r.head) return `<text x="${nar ? 0 : lw - 10}" y="${y + (nar ? 22 : 25)}" class="l"${nar ? '' : ' text-anchor="end"'}>${esc(r.head)}</text>`;
      if (r.group) return `<text x="${nar ? 0 : lw - 10}" y="${nar ? y + 22 : y + 12 + r.n * 8 + 5}" class="l"${nar ? '' : ' text-anchor="end"'}>${esc(r.group)}</text>`;
      const bh = nar ? (r.name ? 9 : 11) : r.name ? (many ? 11 : 12) : 11, by = nar ? (r.name ? y + 22 : y + 3) : y + (rh(r) - bh) / 2, ty = nar && r.name ? y + 16 : by + bh / 2 + 5, segs = r.segs || [];
      const lo = Math.min(...segs.map(s => X(s[0]))), hi = Math.max(...segs.map(s => X(s[1]))), stack = segs.length > 1;
      const b = segs.map(([p, q, c], k) => { const w = X(q) - X(p) - (stack && k < segs.length - 1 ? (X(q) - X(p) > 4 ? 1.5 : 0.5) : 0); return w > 0.2 || !stack ? `<rect x="${F(X(p))}" y="${F(by)}" width="${F(Math.max(stack ? 0.2 : 2, w))}" height="${bh}" rx="${stack ? 1.5 : 3}" ${fill(c)}/>` : ''; }).join('');
      const neg = segs.length && lo < z - 0.01 && min < 0, vx = nar && r.name ? W : !segs.length ? lw && !nar ? lw + 4 : 4 : valueAt != null && !nar ? X(valueAt) + 7 : neg ? lo - 7 : hi + 7;
      return `<g class="r${r.best ? ' best' : ''}"${nar || !r.tip ? '' : ` data-t="${esc(r.tip)}"`}>${r.best ? `<rect x="0" y="${F(y)}" width="${W}" height="${rh(r) - (nar ? 2 : 0)}" rx="4" class="hl"/>` : ''}`
        + (r.name ? `<text x="${nar ? 0 : lw - 10}" y="${F(ty)}" class="${r.sub ? 'l sub' : 'l'}"${nar ? '' : ' text-anchor="end"'}>${label(r, nar ? 47 - r.value.length : Math.floor((lw - 10) / 6.7), esc)}</text>` : '')
        + `${b}<text x="${F(vx)}" y="${F(ty)}" class="v"${(nar && r.name) || neg ? ' text-anchor="end"' : ''}>${esc(r.value)}</text></g>`; });
    const cropH = crop && rows.length > crop.rows + 5 ? F(at[crop.rows] + 2) : 0;
    return open(nar, H, aria, esc, ` data-z="${F(z)}"${cropH ? ` data-crop="${cropH}" data-more="${esc(crop.text)}"` : ''}`) + hd.svg
      + ticks.map(v => `<line x1="${F(X(v))}" x2="${F(X(v))}" y1="${F(top - 4)}" y2="${F(end + 4)}" class="${min < 0 && Math.abs(v) < 1e-9 ? 'z' : 'g'}"/>`).join('') + axis(end + 21) + (axisTop ? axis(top - 10) : '')
      + (nar ? '' : body.join('\n')) + refs.map(([v, t]) => `<line x1="${F(X(v))}" x2="${F(X(v))}" y1="${F(top - (axisTop ? 24 : 6))}" y2="${F(end + 4)}" class="w"/><text x="${F(X(v))}" y="${F(top - (axisTop ? 28 : 10))}" class="wt" text-anchor="middle">${esc(t)}</text>`).join('') + (nar ? body.join('\n') : '') + '</svg>'; // on a phone the dashed lines pass behind the names
  });
}

// Runs on a scale of heights: a track with a dot at the end that is compared, at = 'hi' (the start) or 'lo' (the finish). rows: { name, area, cc, colour, hi, lo, best, value, tip }
let uid = 0;
export function heightFig({ title, legend, rows, min, max, step, tick, at }, { esc }) {
  return both(nar => {
    const lo = at === 'lo', W = nar ? 360 : 760, hd = header(W - 52, nar, title, legend, esc), id = `alt${++uid}`, x0 = nar ? 8 : 300 + (lo ? 52 : 0), x1 = nar ? W - 8 : W - 74, row = nar ? 47 : 28, top = hd.h + 10, end = top + rows.length * row, H = end + 30;
    const X = v => x0 + (Math.min(max, Math.max(min, v)) - min) / (max - min) * (x1 - x0), ticks = []; for (let v = min; v <= max; v += nar ? step * 2 : step) ticks.push(v);
    return open(nar, H, title, esc, ' data-anim="run"') + `<defs><linearGradient id="${id}"><stop offset="0" stop-color="#9fd0f2" stop-opacity="0"/><stop offset="1" stop-color="#9fd0f2" stop-opacity="0.17"/></linearGradient></defs>${hd.svg}
<rect x="${nar ? 0 : x0}" y="${top - 6}" width="${nar ? W : x1 - x0}" height="${end - top + 10}" fill="url(#${id})" class="sky"/>`
      + ticks.map(v => `<line x1="${F(X(v))}" x2="${F(X(v))}" y1="${top - 6}" y2="${end + 4}" class="g"/><text x="${F(X(v))}" y="${end + 22}" class="t" text-anchor="${nar && v === min ? 'start' : nar && v === max ? 'end' : 'middle'}">${esc(tick(v))}</text>`).join('')
      + rows.map((r, i) => { const y = top + i * row, ty = nar ? y + 32 : y + 14, a = X(r.lo), b = X(r.hi), c = r.colour ? `c-${r.colour}` : 'k-sch', yt = nar ? y + 18 : y + 19;
        return `<g class="r${r.best ? ' best' : ''}"${nar ? '' : ` data-t="${esc(r.tip)}"`}>${r.best ? `<rect x="0" y="${nar ? y + 1 : y}" width="${W}" height="${nar ? row - 3 : row}" rx="4" class="hl"/>` : ''}<text x="${nar ? 8 : 288}" y="${yt}" class="l"${nar ? '' : ' text-anchor="end"'}>${label(r, 43, esc)}</text>`
          + `<rect x="${F(a)}" y="${ty - 3}" width="${F(Math.max(3, b - a))}" height="6" rx="3" class="tr ${c}"/><circle cx="${F(lo ? a : b)}" cy="${ty}" r="6" class="dot ${c}"/><text x="${nar ? W - 8 : F(lo ? a - 12 : b + 12)}" y="${yt}" class="v"${nar || lo ? ' text-anchor="end"' : ''}>${esc(r.value)}</text></g>`; }).join('\n') + '</svg>';
  });
}

// A calendar: one row of cells per region. cols: { month: text or '', day }, rows: { name, full, cells: [{ o: 0…1, text, tip }] }
export function heatFig({ title, legend, cols, rows, lw = 230 }, { esc }) {
  return both(nar => {
    const W = nar ? 360 : 760, x0 = nar ? 0 : lw, cw = (W - x0) / cols.length, hd = header(W - 52, nar, title, legend, esc), top = hd.h + 40, row = nar ? 40 : 23, H = top + rows.length * row + 4;
    return open(nar, H, title, esc, ' data-anim="cells"') + hd.svg + cols.map((c, k) => (c.month ? `<text x="${F(x0 + k * cw + 1)}" y="${top - 22}" class="t mo">${esc(c.month)}</text>` : '') + `<text x="${F(x0 + (k + 0.5) * cw)}" y="${top - 6}" class="t" text-anchor="middle">${c.day}</text>`).join('')
      + rows.map((r, i) => { const y = top + i * row, cy = nar ? y + 19 : y + 2, ch = nar ? 18 : 19;
        return `<g class="r"${nar ? '' : ` data-t="${esc(r.full || r.name)}"`}><text x="${nar ? 0 : lw - 10}" y="${y + (nar ? 14 : 16.5)}" class="l sub"${nar ? '' : ' text-anchor="end"'}>${esc(cut(r.name, nar ? 54 : Math.floor((lw - 10) / 6.4)))}</text>`
          + r.cells.map((c, k) => `<rect x="${F(x0 + k * cw + 1)}" y="${cy}" width="${F(cw - 2)}" height="${ch}" rx="2" class="hm" fill-opacity="${c.o.toFixed(2)}"${nar ? '' : ` data-c="${esc(c.tip)}"`}/>` + (c.text ? `<text x="${F(x0 + (k + 0.5) * cw)}" y="${cy + ch / 2 + 4}" class="hv${c.o > 0.62 ? ' dk' : ''}" text-anchor="middle">${esc(c.text)}</text>` : '')).join('') + '</g>'; }).join('\n') + '</svg>';
  });
}

// Marks on one scale. rows: { name, range: [from, to], marks: [[v, svg drawn around 0,0]], tip }
export function marksFig({ title, legend, rows, max, step, tick, lw = 130 }, { esc }) {
  return both(nar => {
    const W = nar ? 360 : 760, x0 = nar ? 6 : lw, x1 = W - (nar ? 8 : 24), X = v => x0 + v / max * (x1 - x0), hd = header(W - 52, nar, title, legend, esc), top = hd.h + 8, row = nar ? 42 : 26, end = top + rows.length * row, H = end + 28, ticks = [];
    for (let v = 0; v <= max; v += nar ? step * 2 : step) ticks.push(v);
    return open(nar, H, title, esc, ` data-z="${x0}"`) + hd.svg + ticks.map(v => `<line x1="${F(X(v))}" x2="${F(X(v))}" y1="${top - 4}" y2="${end + 4}" class="g"/><text x="${F(X(v))}" y="${end + 21}" class="t" text-anchor="${nar && !v ? 'start' : X(v) > W - 30 ? 'end' : 'middle'}">${esc(tick(v))}</text>`).join('')
      + rows.map((r, i) => { const y = top + i * row, cy = nar ? y + 28 : y + 13;
        return `<g class="r"${nar ? '' : ` data-t="${esc(r.tip)}"`}><text x="${nar ? 0 : lw - 10}" y="${nar ? y + 16 : cy + 5}" class="l"${nar ? '' : ' text-anchor="end"'}>${esc(r.name)}</text><rect x="${F(X(r.range[0]) - 3)}" y="${cy - 3}" width="${F(X(r.range[1]) - X(r.range[0]) + 6)}" height="6" rx="3" class="k-range"/>`
          + r.marks.map(([v, s]) => `<g class="mk" data-x="${F(X(v))}" transform="translate(${F(X(v))} ${cy})">${s}</g>`).join('') + '</g>'; }).join('\n') + '</svg>';
  });
}
