// Snow forecast page (/previsions-neige/, baked by scripts/forecast-page.mjs): the weather maps (day, kind, play), the span of the snow map.
const wx = document.querySelector('.wx');
if (wx) {
  const box = wx.querySelector('.wx-m'), inner = wx.querySelector('.wx-i'), play = wx.querySelector('.play'), days = [...wx.querySelectorAll('.wx-d [data-i]')], url = { p: JSON.parse(box.dataset.p), j: JSON.parse(box.dataset.j) };
  let kind = 'p', at = 0, goal = { i: 0, k: 'p' }, want = 0, timer = 0, img = inner.querySelector('img');
  const load = u => { const i = new Image(); i.src = u; return i.decode().then(() => i); };
  // the old picture stays until the new one is ready, then fades out above it
  async function show(i, k) { // what is not given stays as last asked, even while that map is still loading
    goal = { i: i ??= goal.i, k: k ??= goal.k };
    const id = ++want; let next; try { next = await load(url[k][i]); } catch { if (id === want) goal = { i: at, k: kind }; return false; } if (id !== want) return false;
    at = i; kind = k; next.alt = img.alt; img.before(next); const old = img; img = next; old.style.opacity = 0; setTimeout(() => old.remove(), 500);
    for (const x of days) x.setAttribute('aria-pressed', +x.dataset.i === i);
    for (const x of wx.querySelectorAll('.wx-c')) x.hidden = +x.dataset.i !== i;
    for (const x of inner.querySelectorAll('.lab')) x.toggleAttribute('hidden', k !== 'p' || +x.dataset.i !== i);
    for (const x of wx.querySelectorAll('.wx-t button')) x.setAttribute('aria-pressed', x.dataset.k === k);
    for (const x of wx.querySelectorAll('.wx-l')) x.hidden = x.dataset.k !== k;
    if (i + 1 < days.length) load(url[k][i + 1]).catch(() => {}); // the next day is ready before it is asked for
    return true;
  }
  const stop = () => { clearTimeout(timer); timer = 0; play.classList.remove('on'); };
  const step = async () => { const ok = await show((at + 1) % days.length); if (timer) { if (ok && at < days.length - 1) timer = setTimeout(step, 1500); else stop(); } };
  play.addEventListener('click', () => { if (timer) return stop(); play.classList.add('on'); timer = 1; step(); });
  for (const b of days) b.addEventListener('click', () => { stop(); show(+b.dataset.i); });
  for (const b of wx.querySelectorAll('.wx-t button')) b.addEventListener('click', () => { stop(); show(undefined, b.dataset.k); });
}
const spans = document.querySelectorAll('.spans button');
for (const b of spans) b.addEventListener('click', () => {
  for (const x of spans) x.setAttribute('aria-pressed', x === b);
  for (const c of document.querySelectorAll('.amap circle')) c.setAttribute('r', c.dataset.r.split(' ')[+b.dataset.s]);
});
