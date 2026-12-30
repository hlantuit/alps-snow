// Wildlife around the ski areas (/analyses/faune/): GBIF occurrence counts per area, baked by scripts/gbif/fetch.py
// into assets/data/wildlife.json. Values w-* for the post text, figures wildlife-*.
// Counts follow observers as much as animals: the post compares species with the number of records (a log-log
// trend), so an area is "rich" when it has more species than its number of records predicts.

import { rowsFig, wrap } from './figures.mjs';
const SYB = 'les-sybelles';
const MONTHS = { fr: ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'],
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  de: ['Jan.', 'Feb.', 'März', 'Apr.', 'Mai', 'Juni', 'Juli', 'Aug.', 'Sept.', 'Okt.', 'Nov.', 'Dez.'],
  it: ['gen', 'feb', 'mar', 'apr', 'mag', 'giu', 'lug', 'ago', 'set', 'ott', 'nov', 'dic'],
  nl: ['jan', 'feb', 'mrt', 'apr', 'mei', 'jun', 'jul', 'aug', 'sep', 'okt', 'nov', 'dec'] };

// common names of the signature species (fr, en, de, it, nl)
const NAMES = {
  'Capra ibex': ['Bouquetin', 'Alpine ibex', 'Steinbock', 'Stambecco', 'Steenbok'],
  'Rupicapra rupicapra': ['Chamois', 'Chamois', 'Gämse', 'Camoscio', 'Gems'],
  'Marmota marmota': ['Marmotte', 'Alpine marmot', 'Murmeltier', 'Marmotta', 'Alpenmarmot'],
  'Lepus timidus': ['Lièvre variable', 'Mountain hare', 'Schneehase', 'Lepre variabile', 'Sneeuwhaas'],
  'Cervus elaphus': ['Cerf élaphe', 'Red deer', 'Rothirsch', 'Cervo', 'Edelhert'],
  'Mustela erminea': ['Hermine', 'Stoat', 'Hermelin', 'Ermellino', 'Hermelijn'],
  'Canis lupus': ['Loup', 'Wolf', 'Wolf', 'Lupo', 'Wolf'],
  'Lynx lynx': ['Lynx', 'Lynx', 'Luchs', 'Lince', 'Lynx'],
  'Ursus arctos': ['Ours brun', 'Brown bear', 'Braunbär', 'Orso bruno', 'Bruine beer'],
  'Aquila chrysaetos': ['Aigle royal', 'Golden eagle', 'Steinadler', 'Aquila reale', 'Steenarend'],
  'Gypaetus barbatus': ['Gypaète barbu', 'Bearded vulture', 'Bartgeier', 'Gipeto', 'Lammergier'],
  'Lyrurus tetrix': ['Tétras lyre', 'Black grouse', 'Birkhuhn', 'Fagiano di monte', 'Korhoen'],
  'Lagopus muta': ['Lagopède alpin', 'Rock ptarmigan', 'Alpenschneehuhn', 'Pernice bianca', 'Alpensneeuwhoen'],
  'Pyrrhocorax graculus': ['Chocard à bec jaune', 'Alpine chough', 'Alpendohle', 'Gracchio alpino', 'Alpenkauw'],
  'Montifringilla nivalis': ['Niverolle alpine', 'White-winged snowfinch', 'Schneesperling', 'Fringuello alpino', 'Sneeuwvink'],
  'Tichodroma muraria': ['Tichodrome échelette', 'Wallcreeper', 'Mauerläufer', 'Picchio muraiolo', 'Rotskruiper'],
  'Salamandra atra': ['Salamandre noire', 'Alpine salamander', 'Alpensalamander', 'Salamandra alpina', 'Alpensalamander'],
  'Parnassius apollo': ['Apollon', 'Apollo', 'Apollofalter', 'Apollo', 'Apollovlinder'],
  'Leontopodium nivale': ['Edelweiss', 'Edelweiss', 'Edelweiss', 'Stella alpina', 'Edelweiss'],
  'Gentiana acaulis': ['Gentiane de Koch', 'Trumpet gentian', 'Kochs Enzian', 'Genziana di Koch', 'Stengelloze gentiaan'],
};
const LI = { fr: 0, en: 1, de: 2, it: 3, nl: 4 };
export const commonName = (name, lang) => NAMES[name]?.[LI[lang] ?? 1] || name;

export function wildlife(readJson) {
  const W = readJson('assets/data/wildlife.json');
  if (!W) throw new Error('wildlife: assets/data/wildlife.json missing');
  const areas = Object.entries(W.areas).map(([id, a]) => ({ id, ...a })).filter(a => a.records > 0);
  // log-log trend of species against records (least squares), residual = how many times more species than expected
  const xs = areas.map(a => Math.log10(a.records)), ys = areas.map(a => Math.log10(a.species));
  const mx = xs.reduce((s, v) => s + v, 0) / xs.length, my = ys.reduce((s, v) => s + v, 0) / ys.length;
  const b = xs.reduce((s, x, i) => s + (x - mx) * (ys[i] - my), 0) / xs.reduce((s, x) => s + (x - mx) ** 2, 0), a0 = my - b * mx;
  for (const a of areas) { a.expected = 10 ** (a0 + b * Math.log10(a.records)); a.ratio = a.species / a.expected; a.density = a.records / a.km2; }
  const bySpecies = [...areas].sort((p, q) => q.species - p.species), byRatio = [...areas].sort((p, q) => q.ratio - p.ratio);
  const sum = f => areas.reduce((s, a) => s + f(a), 0), total = sum(a => a.records);
  const months = Array.from({ length: 12 }, (_, i) => sum(a => a.months[String(i + 1)] || 0));
  const cls = k => sum(a => a.classes[k] || 0);
  const sig = W.species.map(name => {
    const has = areas.filter(a => a.signature[name] > 0).sort((p, q) => q.signature[name] - p.signature[name]);
    return { name, n: has.length, top: has[0] || null, records: sum(a => a.signature[name] || 0) };
  });
  const syb = areas.find(a => a.id === SYB);
  return { areas, bySpecies, byRatio, slope: b, total, months, cls, sig, syb, fetched: W.fetched };
}

export function wildlifeFacts(D, n) {
  const pc = (v, k = 0) => `${n(v * 100, k)} %`, f = {};
  const rank = (list, id) => list.findIndex(a => a.id === id) + 1;
  f['w-areas'] = n(D.areas.length); f['w-records'] = n(Math.round(D.total / 1000) * 1000);
  f['w-fetched'] = D.fetched;
  D.bySpecies.slice(0, 3).forEach((a, i) => { f[`w-sp${i + 1}`] = a.name; f[`w-sp${i + 1}-n`] = n(a.species); f[`w-sp${i + 1}-rec`] = n(a.records); });
  const last = D.bySpecies.at(-1); f['w-splast'] = last.name; f['w-splast-n'] = n(last.species);
  D.byRatio.slice(0, 3).forEach((a, i) => { f[`w-rich${i + 1}`] = a.name; f[`w-rich${i + 1}-x`] = n(a.ratio, 1); });
  f['w-slope'] = n(D.slope, 2); f['w-double'] = pc(2 ** D.slope - 1);
  const m = D.months, s = v => v / D.total;
  f['w-summer'] = pc(s(m[5] + m[6] + m[7] + m[8])); f['w-winter'] = pc(s(m[11] + m[0] + m[1] + m[2])); f['w-july'] = pc(s(m[6]));
  f['w-jan'] = pc(s(m[0]), 1); f['w-jul-jan'] = n(m[6] / m[0]);
  f['w-plants'] = pc(s(D.cls('dicots') + D.cls('monocots') + D.cls('conifers'))); f['w-birds'] = pc(s(D.cls('birds')));
  f['w-insects'] = pc(s(D.cls('insects'))); f['w-mammals'] = pc(s(D.cls('mammals')), 1);
  for (const x of D.sig) { const k = x.name.toLowerCase().replace(/ /g, '-'); f[`w-n-${k}`] = n(x.n); f[`w-top-${k}`] = x.top ? x.top.name : '—'; f[`w-rec-${k}`] = n(x.records);
    if (D.syb) f[`w-syb-${k}`] = n(D.syb.signature[x.name] || 0); }
  if (D.syb) { const y = D.syb; f['w-syb-records'] = n(y.records); f['w-syb-species'] = n(y.species); f['w-syb-rank'] = n(rank(D.bySpecies, y.id));
    f['w-syb-x'] = n(y.ratio, 2); f['w-syb-ratio-rank'] = n(rank(D.byRatio, y.id)); f['w-syb-winter'] = pc(y.winter / y.records); }
  return f;
}

export function wildlifeFigs(D, { esc, fmtN, Lin }) {
  const bars = (lang, rows, { aria, unit, max, step, value }) => rowsFig({ title: aria, max, step, tick: v => `${fmtN(v, lang)}${unit}`, lw: 190, rw: 90,
    rows: rows.map(o => ({ name: o.label, segs: [[0, o.v, o.cls || 'h']], value: value(o), tip: `${o.label}|${value(o)}` })) }, { esc });
  return {
    // species against records, log-log, with the trend: labels for the richest, the poorest and Les Sybelles
    'wildlife-effort': lang => {
      const L = (fr, en, ...a) => Lin(lang, fr, en, ...a);
      const draw = nar => { const W = nar ? 360 : 760, H = nar ? 470 : 500, l = nar ? 52 : 58, r = nar ? 12 : 44, t = nar ? 82 : 54, b = 48;
      const lx = D.areas.map(a => Math.log10(a.records)), ly = D.areas.map(a => Math.log10(a.species));
      const x0 = Math.floor(Math.min(...lx) * 2) / 2, x1 = Math.ceil(Math.max(...lx) * 2) / 2, y0 = Math.floor(Math.min(...ly) * 4) / 4, y1 = Math.ceil(Math.max(...ly) * 4) / 4;
      const X = v => l + (Math.log10(v) - x0) / (x1 - x0) * (W - l - r), Y = v => H - b - (Math.log10(v) - y0) / (y1 - y0) * (H - t - b);
      const grid = [], ax = [];
      for (let e = Math.ceil(x0); e <= x1; e++) for (const m of [1, 2, 5]) { const v = m * 10 ** e; if (Math.log10(v) < x0 || Math.log10(v) > x1 || (nar && m > 1)) continue;
        grid.push(`<line x1="${X(v)}" x2="${X(v)}" y1="${t}" y2="${H - b}" class="g"/>`); ax.push(`<text x="${X(v)}" y="${H - b + 16}" class="t" text-anchor="${X(v) > W - 30 ? 'end' : 'middle'}">${fmtN(v, lang)}</text>`); }
      for (let e = Math.floor(y0); e <= y1; e++) for (const m of [1, 2, 5]) { const v = m * 10 ** e; if (Math.log10(v) < y0 || Math.log10(v) > y1) continue;
        grid.push(`<line x1="${l}" x2="${W - r}" y1="${Y(v)}" y2="${Y(v)}" class="g"/>`); ax.push(`<text x="${l - 6}" y="${Y(v) + 4}" class="t" text-anchor="end">${fmtN(v, lang)}</text>`); }
      const lo = D.areas.reduce((m, a) => a.records < m.records ? a : m), hi = D.areas.reduce((m, a) => a.records > m.records ? a : m);
      const trend = `<line x1="${X(lo.records)}" y1="${Y(lo.expected)}" x2="${X(hi.records)}" y2="${Y(hi.expected)}" class="w"/>`;
      const named = new Set([...D.byRatio.slice(0, 3), ...D.byRatio.slice(-2), D.bySpecies[0], D.syb].filter(Boolean).map(a => a.id));
      const dots = D.areas.map(a => `<circle cx="${X(a.records).toFixed(1)}" cy="${Y(a.species).toFixed(1)}" r="${named.has(a.id) ? 4 : 3}" class="h" opacity="${named.has(a.id) ? 1 : 0.55}">${nar ? '' : `<title>${esc(`${a.name}|${L('{0} espèces', '{0} species', fmtN(a.species, lang))}|${L('{0} observations', '{0} records', fmtN(a.records, lang))}`)}</title>`}</circle>`).join('');
      const put = []; // on a phone only the labels that have room
      const labels = [D.bySpecies[0], ...D.byRatio].filter((a, i, A) => named.has(a.id) && A.indexOf(a) === i).filter(a => { if (!nar) return true; const x = X(a.records), y = Y(a.species); if (put.some(([p, q]) => Math.abs(p - x) < 140 && Math.abs(q - y) < 16)) return false; put.push([x, y]); return true; }).map(a => { const x = X(a.records), right = x < W - (nar ? 110 : 170);
        return `<text x="${(x + (right ? 7 : -7)).toFixed(1)}" y="${(Y(a.species) + 4).toFixed(1)}" class="l s" text-anchor="${right ? 'start' : 'end'}">${esc(a.name.split(' – ')[0])}</text>`; }).join('');
      return `<svg class="bars fg ${nar ? 'nar' : 'wide'}" data-anim="dots" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(L('Espèces observées selon le nombre d’observations, par domaine', 'Species recorded against the number of records, per ski area'))}">${wrap(L('Espèces observées selon le nombre d’observations, par domaine', 'Species recorded against the number of records, per ski area'), nar ? 38 : 84).map((l, i) => `<text x="0" y="${18 + i * 20}" class="ttl">${esc(l)}</text>`).join('')}
${grid.join('')}${ax.join('')}${trend}${dots}${labels}
<text x="${(l + W - r) / 2}" y="${H - 8}" class="t" text-anchor="middle">${esc(L('Observations GBIF depuis 2000 (échelle log)', 'GBIF records since 2000 (log scale)'))}</text>
<text ${nar ? `x="0" y="${t - 14}"` : `transform="translate(${nar ? 10 : 14} ${(t + H - b) / 2}) rotate(-90)" text-anchor="middle"`} class="t">${esc(L('Espèces (échelle log)', 'Species (log scale)'))}</text>
</svg>`; };
      return draw(false) + draw(true);
    },
    'wildlife-months': lang => {
      const L = (fr, en, ...a) => Lin(lang, fr, en, ...a); const M = MONTHS[lang] || MONTHS.en;
      const order = [8, 9, 10, 11, 0, 1, 2, 3, 4, 5, 6, 7]; // ski season in the middle: September … August
      const rows = order.map(i => ({ label: M[i], v: D.months[i] / D.total * 100, cls: [11, 0, 1, 2].includes(i) ? 'k-adv' : 'h' }));
      return bars(lang, rows, { aria: L('Part des observations de chaque mois', 'Share of the records in each month'), unit: ' %', max: Math.ceil(Math.max(...rows.map(o => o.v)) * 1.25 / 5) * 5, step: 5, value: o => `${fmtN(o.v, lang, 1)} %` });
    },
    'wildlife-species': lang => {
      const L = (fr, en, ...a) => Lin(lang, fr, en, ...a);
      const rows = [...D.sig].sort((p, q) => q.n - p.n).map(x => ({ label: commonName(x.name, lang), v: x.n, x,
        cls: D.syb && D.syb.signature[x.name] > 0 ? 'h' : 'k-x13' }));
      return bars(lang, rows, { aria: L('Nombre de domaines où chaque espèce a été observée', 'Number of ski areas where each species was recorded'), unit: '', max: Math.ceil(D.areas.length / 20) * 20, step: 20,
        value: o => `${fmtN(o.v, lang)} · ${fmtN(o.x.records, lang)} obs.` });
    },
  };
}
