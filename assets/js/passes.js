// Value for money page (/forfaits/): region buttons (France, Alps, … World; one baked section each, the URL hash keeps
// the choice), sorts each ranking table by a clicked heading and links table rows to the scatter's dots on hover.
// The page itself is baked by scripts/build-pages.mjs (passes()).
const secs = [...document.querySelectorAll('section.reg')];
const chips = [...document.querySelectorAll('.regs a')];
const show = id => {
  if (!secs.some(s => s.dataset.reg === id)) id = secs[0]?.dataset.reg;
  for (const s of secs) s.hidden = s.dataset.reg !== id;
  for (const c of chips) c.toggleAttribute('aria-current', c.dataset.reg === id);
};
for (const c of chips) c.addEventListener('click', e => { e.preventDefault(); show(c.dataset.reg); history.replaceState(null, '', '#' + c.dataset.reg); });
addEventListener('hashchange', () => show(location.hash.slice(1)));
if (location.hash) show(location.hash.slice(1));

for (const sec of secs.length ? secs : [document]) {
  const table = sec.querySelector('.rank:not(.cty)'); if (!table) continue;
  const body = table.tBodies[0];
  for (const th of table.tHead.rows[0].cells) {
    th.tabIndex = 0;
    const sort = () => {
      const k = +th.dataset.k, num = th.hasAttribute('data-num');
      const dir = th.getAttribute('aria-sort') === 'ascending' ? -1 : 1;
      for (const h of table.tHead.rows[0].cells) h.removeAttribute('aria-sort');
      th.setAttribute('aria-sort', dir > 0 ? 'ascending' : 'descending');
      const val = tr => tr.cells[k].dataset.v;
      const rows = [...body.rows].sort((a, b) => dir * (num ? (+val(a) - +val(b)) : val(a).localeCompare(val(b), document.documentElement.lang)));
      body.append(...rows);
    };
    th.addEventListener('click', sort);
    th.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); sort(); } });
  }
  const off = () => sec.querySelectorAll('.scatter circle.on').forEach(c => c.classList.remove('on'));
  body.addEventListener('mouseover', e => { const tr = e.target.closest('tr'); off(); if (tr) sec.querySelector(`.scatter circle[data-id="${tr.dataset.id}"]`)?.classList.add('on'); });
  body.addEventListener('mouseleave', off);
}
