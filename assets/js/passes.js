// Value for money page (/forfaits/): sorts the ranking table by a clicked heading and links table rows to the
// scatter's dots on hover. The page itself is baked by scripts/build-pages.mjs (passes()).
const table = document.querySelector('.rank');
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
const dot = id => document.querySelector(`.scatter circle[data-id="${id}"]`);
body.addEventListener('mouseover', e => { const tr = e.target.closest('tr'); document.querySelectorAll('.scatter circle.on').forEach(c => c.classList.remove('on')); if (tr) dot(tr.dataset.id)?.classList.add('on'); });
body.addEventListener('mouseleave', () => document.querySelectorAll('.scatter circle.on').forEach(c => c.classList.remove('on')));
