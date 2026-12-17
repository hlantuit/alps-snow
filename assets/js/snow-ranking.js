// "Where is the snow?" (/enneigement/, baked by scripts/snow-ranking.mjs): country buttons, sorting by a column heading,
// the first rows with "show all". Les Sybelles (data-keep) stays in view. Figures over 48 h old are replaced by a note.
const main = document.querySelector('.snowrank'), table = main.querySelector('table'), body = table.tBodies[0], all = main.querySelector('.all');
const rows = [...body.rows], first = +table.dataset.first; let country = '', open = false;
if (Date.now() - +main.dataset.time > 48 * 3600e3) { main.querySelector('.old').hidden = false; main.querySelector('.now').hidden = true; main.querySelector('.lede').hidden = true; }
function draw() {
  let k = 0, hidden = 0;
  for (const r of body.rows) { const on = !country || r.dataset.c === country, late = on && ++k > first && !open; if (late) hidden++; r.hidden = 'keep' in r.dataset ? false : !on || late; r.classList.remove('more'); }
  all.hidden = !hidden;
}
for (const b of main.querySelectorAll('.chips button')) b.addEventListener('click', () => {
  country = b.dataset.c; for (const x of b.parentNode.children) x.setAttribute('aria-pressed', x === b); draw();
});
for (const h of table.tHead.querySelectorAll('[data-k]')) h.addEventListener('click', () => {
  const c = +h.dataset.k, v = r => +r.cells[c].dataset.v;
  for (const x of table.tHead.querySelectorAll('[data-k]')) x.removeAttribute('aria-sort');
  h.setAttribute('aria-sort', 'descending');
  rows.sort((a, b) => v(b) - v(a)); rows.forEach((r, i) => { r.cells[0].textContent = i + 1; }); body.append(...rows); draw();
});
all.addEventListener('click', () => { open = true; draw(); });
draw();
