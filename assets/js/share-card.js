// The picture sent from a resort page: the area's relief and runs (left half of assets/img/share/<domain>.jpg) and, on the
// panel beside it, the date, the snow on the ground and the fresh snow of the next days. Drawn in the browser, so always
// today's figures and the page's language; nothing is uploaded. d = what app.js answers to the event 'share-data'.
const W = 1200, H = 630, MAPW = 690, X = MAPW + 44, MAXW = W - X - 40;
const INK = '#f3f5f6', MUTED = '#9fb0c4', PANEL = '#1b2530', BG = '#11181f', SNOW = '#bfe6ff';

export async function shareCard(d) {
  const st = getComputedStyle(document.documentElement), head = st.getPropertyValue('--head').trim(), body = st.getPropertyValue('--font').trim();
  const img = new Image(); img.src = d.img;
  await Promise.all([img.decode(), ...[`800 40px ${head}`, `700 40px ${head}`, `500 20px ${body}`, `700 20px ${body}`].map(f => document.fonts.load(f, d.name + '0–9'))]);
  const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
  g.fillStyle = PANEL; g.fillRect(0, 0, W, H); g.drawImage(img, 0, 0, MAPW, H, 0, 0, MAPW, H);
  g.textBaseline = 'middle';
  const text = (s, x, y, font, fill, align = 'left') => { g.font = font; g.fillStyle = fill; g.textAlign = align; g.fillText(s, x, y); };
  const lines = (s, font) => { g.font = font; const out = ['']; for (const w of s.split(' ')) { const t = (out.at(-1) + ' ' + w).trim(); if (out.at(-1) && g.measureText(t).width > MAXW) out.push(w); else out[out.length - 1] = t; } return out; };
  // the name as a direction sign, on two lines when it is long
  let size = 48; const fits = s => { g.font = `800 ${size}px ${head}`; return g.measureText(s).width + 50 <= MAXW; };
  while (size > 32 && !fits(d.name)) size -= 2;
  let rows = [d.name];
  if (!fits(d.name)) { const w = d.name.split(' '); for (let i = 1; i < w.length; i++) { const p = [w.slice(0, i).join(' '), w.slice(i).join(' ')]; if (p.every(fits)) { rows = p; break; } } }
  let y = 44;
  for (const r of rows) {
    g.font = `800 ${size}px ${head}`; const tw = Math.min(g.measureText(r).width, MAXW - 50), h = Math.round(size * 1.35);
    g.fillStyle = INK; g.beginPath(); g.moveTo(X, y); g.lineTo(X + tw + 24, y); g.lineTo(X + tw + 24 + h / 2, y + h / 2); g.lineTo(X + tw + 24, y + h); g.lineTo(X, y + h); g.fill();
    text(r, X + 14, y + h / 2 + 2, `800 ${size}px ${head}`, BG); y += h + 8;
  }
  text(d.when, X, y + 18, `500 21px ${body}`, MUTED); y += 58;
  text(d.depthLabel, X, y, `700 21px ${body}`, INK); text(d.depth, X, y + 42, `800 52px ${head}`, INK); y += 84;
  for (const l of lines(d.depthHint, `500 18px ${body}`)) { text(l, X, y, `500 18px ${body}`, MUTED); y += 23; }
  y += 20; text(d.freshLabel, X, y, `700 21px ${body}`, INK); y += 24;
  // one bar per day; the figure above it, the weekday under it
  const bot = 522, room = bot - y - 26, max = Math.max(10, ...d.days.map(x => x.cm)), bw = MAXW / d.days.length;
  d.days.forEach((x, i) => { const h = x.cm >= 0.5 ? Math.max(3, room * x.cm / max) : 2, cx = X + bw * (i + 0.5);
    g.fillStyle = x.cm >= 0.5 ? SNOW : '#4a5a6b'; g.fillRect(cx - bw * 0.32, bot - h, bw * 0.64, h);
    text(x.txt, cx, bot - h - 13, `700 20px ${head}`, INK, 'center'); text(x.day, cx, bot + 16, `500 17px ${body}`, MUTED, 'center'); });
  // logo, name, credits
  const ly = 562, u = 0.36, box = (x, y, w, h) => g.fillRect(X + x * u, ly + y * u, w * u, h * u);  // the logo of scripts/logo.mjs
  g.fillStyle = '#ffffff'; g.beginPath(); g.roundRect(X, ly, 36, 36, 5); g.fill();
  g.fillStyle = '#11181f'; box(20, 38, 18, 32); box(20, 80, 18, 14);
  for (const [r, c] of [[31, '#e2231a'], [12, '#ffffff']]) { g.fillStyle = c; g.beginPath(); g.arc(X + 51 * u, ly + 37 * u, r * u, 0, 7); g.fill(); }
  text('pistemeter.com', X + 48, ly + 19, `800 27px ${head}`, INK);
  text(d.credit, X, 614, `500 13px ${body}`, MUTED);
  return new Promise((ok, no) => c.toBlob(b => (b ? ok(b) : no(new Error('no picture'))), 'image/jpeg', 0.9));
}
