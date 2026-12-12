// School holidays and crowds (/analyses/vacances/): assets/data/holidays.json (scripts/holidays/build.py) gives, per
// region of the countries that ski in the Alps, its population and the share of each ski week (Saturday to Friday) its
// schools are off. Values h-* for the post text, figures holidays-*.
// Crowd index of a ski area in a week: the share of its winter guests whose schools are off. Guests by country of
// origin from the official winter statistics of the area's tourism region (nights, origins in holidays.json); within a
// country, its regions weighted by the region split the statistics give (Austria: German guests by postcode region,
// Austrians by state; South Tyrol: Italians by region), else by population × exp(−distance / D_KM). Countries without
// holiday data ('other') and foreign guests not split by country (France, most of Italy) are left out: the index is then
// that of the guests it can follow (coverage in h-cover-*). Says nothing about weekends, day skiers or snow.
import { ALL_DOMAINS } from '../assets/js/config.js';

export const D_KM = 300, D_ALT = [150, 600];
const SYB = 'les-sybelles';
const CNAME = { FR: ['France', 'France', 'Frankreich', 'Francia', 'Frankrijk'], DE: ['Allemagne', 'Germany', 'Deutschland', 'Germania', 'Duitsland'],
  NL: ['Pays-Bas', 'Netherlands', 'Niederlande', 'Paesi Bassi', 'Nederland'], BE: ['Belgique', 'Belgium', 'Belgien', 'Belgio', 'België'],
  CH: ['Suisse', 'Switzerland', 'Schweiz', 'Svizzera', 'Zwitserland'], AT: ['Autriche', 'Austria', 'Österreich', 'Austria', 'Oostenrijk'],
  IT: ['Italie', 'Italy', 'Italien', 'Italia', 'Italië'], LU: ['Luxembourg', 'Luxembourg', 'Luxemburg', 'Lussemburgo', 'Luxemburg'],
  PL: ['Pologne', 'Poland', 'Polen', 'Polonia', 'Polen'], CZ: ['Tchéquie', 'Czechia', 'Tschechien', 'Cechia', 'Tsjechië'],
  SK: ['Slovaquie', 'Slovakia', 'Slowakei', 'Slovacchia', 'Slowakije'], GB: ['Royaume-Uni', 'United Kingdom', 'Vereinigtes Königreich', 'Regno Unito', 'Verenigd Koninkrijk'],
  DK: ['Danemark', 'Denmark', 'Dänemark', 'Danimarca', 'Denemarken'] };
const LI = { fr: 0, en: 1, de: 2, it: 3, nl: 4 };
export const countryName = (c, lang) => CNAME[c]?.[LI[lang] ?? 1] || c;
const MON = { fr: ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'],
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  de: ['Jan.', 'Feb.', 'März', 'Apr.', 'Mai', 'Juni', 'Juli', 'Aug.', 'Sept.', 'Okt.', 'Nov.', 'Dez.'],
  it: ['gen', 'feb', 'mar', 'apr', 'mag', 'giu', 'lug', 'ago', 'set', 'ott', 'nov', 'dic'],
  nl: ['jan', 'feb', 'mrt', 'apr', 'mei', 'jun', 'jul', 'aug', 'sep', 'okt', 'nov', 'dec'] };
const LONG = { fr: ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'],
  en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
  de: ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'],
  it: ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'],
  nl: ['januari', 'februari', 'maart', 'april', 'mei', 'juni', 'juli', 'augustus', 'september', 'oktober', 'november', 'december'] };
// the Saturday a ski week starts: "19 déc." / "Dec 19" / "19. Dez." in figures, "19 décembre" / "19 December" / "19. Dezember" in texts
export const weekLabel = (iso, lang, long = false) => { const [, m, d] = iso.split('-').map(Number); const M = ((long ? LONG : MON)[lang] || (long ? LONG : MON).en)[m - 1];
  return lang === 'de' ? `${d}. ${M}` : lang === 'en' && !long ? `${M} ${d}` : `${d} ${M}`; };

const km = (a, b) => { const R = 6371, r = Math.PI / 180, dl = (b.lat - a.lat) * r, dn = (b.lon - a.lon) * r;
  const h = Math.sin(dl / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(dn / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(h)); };

// Statistik Austria's German postcode regions as states
const DE_GROUPS = { 'DE-BY': ['BY'], 'DE-BW': ['BW'], 'DE-NW': ['NW'], 'DE-BE': ['BE'], 'DE-mitte': ['HE', 'RP', 'SL'], 'DE-nord': ['HH', 'HB', 'NI', 'SH'], 'DE-ost': ['MV', 'BB', 'SN', 'ST', 'TH'] };
function index(areas, H, nw, dkm) {
  const byC = {}; for (const r of H.regions) (byC[r.country] ||= []).push(r);
  return areas.map(a => {
    const o = H.origins[a.region]; let cover = 0; const v = new Array(nw).fill(0);
    for (const [c, s] of Object.entries(o.shares)) {
      const regs = byC[c]; if (!regs || !s) continue;
      // weights of the country's regions
      let w = null;
      if (c === 'DE' && o.sub.DE_by_region) { w = regs.map(r => { const g = Object.entries(DE_GROUPS).find(([, l]) => l.includes(r.id.slice(3))); const tot = regs.filter(x => g[1].includes(x.id.slice(3))).reduce((t, x) => t + x.pop, 0); return (o.sub.DE_by_region[g[0]] || 0) * r.pop / tot; }); }
      else if (c === 'AT' && o.sub.AT_by_land) w = regs.map(r => o.sub.AT_by_land[r.iso.replace(/^AT-/, 'AT-')] || 0);
      else if (c === 'IT' && o.sub.IT_by_region) w = regs.map(r => o.sub.IT_by_region[r.id] || 0);
      if (!w || !w.some(x => x > 0)) w = regs.map(r => r.pop * Math.exp(-km(a, r) / dkm));
      const T = w.reduce((t, x) => t + x, 0);
      for (let k = 0; k < nw; k++) v[k] += s * regs.reduce((t, r, i) => t + w[i] * r.off[k], 0) / T;
      cover += s;
    }
    a.cover = cover / 100;
    return v.map(x => x / cover);
  });
}

export function holidays(readJson) {
  const H = readJson('assets/data/holidays.json'); if (!H) throw new Error('holidays: assets/data/holidays.json missing');
  const nw = H.weeks.length, R = H.regions;
  // millions of people whose schools are off, per week and country
  const countries = [...new Set(R.map(r => r.country))];
  const byC = Object.fromEntries(countries.map(c => [c, Array.from({ length: nw }, (_, k) => R.filter(r => r.country === c).reduce((s, r) => s + r.pop * r.off[k], 0))]));
  const popC = Object.fromEntries(countries.map(c => [c, R.filter(r => r.country === c).reduce((s, r) => s + r.pop, 0)]));
  const total = Array.from({ length: nw }, (_, k) => countries.reduce((s, c) => s + byC[c][k], 0)), popAll = R.reduce((s, r) => s + r.pop, 0);
  // the ski areas: centre of their villages
  const areas = ALL_DOMAINS.map(d => { const v = d.villages.filter(x => x.lat != null);
    const region = H.areas[d.id]; if (!region || !H.origins[region]) throw new Error(`holidays: no origin region for ${d.id}`);
    return { id: d.id, name: d.name, cc: d.country || 'FR', region, lat: v.reduce((s, x) => s + x.lat, 0) / v.length, lon: v.reduce((s, x) => s + x.lon, 0) / v.length }; });
  const ix = index(areas, H, nw, D_KM); areas.forEach((a, i) => { a.ix = ix[i]; });
  // weeks after the Christmas holidays (from 9 Jan): the busiest one per area, and how stable it is with half / twice D_KM
  const POST = 3, arg = (v, f) => v.reduce((b, x, k) => k >= POST && (b < POST || f(x, v[b])) ? k : b, -1), hi = v => arg(v, (x, y) => x > y);
  const robust = D_ALT.map(dk => { const alt = index(areas.map(a => ({ ...a })), H, nw, dk); return { dk, same: areas.filter((a, i) => hi(alt[i]) === hi(a.ix)).length }; });
  // groups of the ski areas by country: mean index per week
  const groups = ['FR', 'CH', 'AT', 'IT', 'DE'].map(cc => { const g = areas.filter(a => a.cc === cc || (cc === 'CH' && a.cc === 'LI'));
    return { cc, n: g.length, ix: Array.from({ length: nw }, (_, k) => g.reduce((s, a) => s + a.ix[k], 0) / g.length) }; }).filter(g => g.n);
  // tourism regions (rows of the index figure): their ski areas share the index; ordered by country, then by number of areas
  const regs = []; for (const a of areas) { let g = regs.find(x => x.id === a.region); if (!g) regs.push(g = { id: a.region, o: H.origins[a.region], cc: a.cc === 'LI' ? 'CH' : a.cc, ix: a.ix, cover: a.cover, areas: [] }); g.areas.push(a); }
  const CO = ['FR', 'CH', 'AT', 'IT', 'DE']; regs.sort((p, q) => CO.indexOf(p.cc) - CO.indexOf(q.cc) || q.areas.length - p.areas.length);
  // French domestic guests: weight of Île-de-France in the Sybelles' French guests (distance weighting)
  const syb = areas.find(a => a.id === SYB), fr = R.filter(r => r.country === 'FR'), wf = r => r.pop * Math.exp(-km(syb, r) / D_KM);
  const parisW = wf(fr.find(r => r.id === 'FR-IF')) / fr.reduce((t, r) => t + wf(r), 0), araW = wf(fr.find(r => r.id === 'FR-AR')) / fr.reduce((t, r) => t + wf(r), 0);
  return { weeks: H.weeks, nw, R, countries, byC, popC, total, popAll, areas, groups, regs, robust, syb, hi, POST, parisW, araW, origins: H.origins, built: H.built };
}

export function holidayFacts(D, n, lang) {
  const f = {}, pc = v => `${n(v * 100)} %`, M = v => n(v / 1e6), wk = k => weekLabel(D.weeks[k], lang, true), T = D.total;
  const K = Object.fromEntries(D.weeks.map((w, k) => [w.slice(5), k]));
  f['h-pop'] = M(D.popAll); f['h-regions'] = n(D.R.length); f['h-countries'] = n(D.countries.length); f['h-areas'] = n(D.areas.length);
  f['h-first'] = wk(0); f['h-last'] = wk(D.nw - 1); f['h-dkm'] = n(D_KM); f['h-tregions'] = n(D.regs.length);
  D.weeks.forEach((w, k) => { f[`h-tot-${w.slice(5)}`] = M(T[k]); f[`h-pc-${w.slice(5)}`] = pc(T[k] / D.popAll); });
  // the busiest week after Christmas, all countries together
  const k2 = D.hi(T); f['h-max2-week'] = wk(k2); f['h-max2'] = M(T[k2]);
  for (const c of D.countries) { f[`h-pop-${c}`] = M(D.popC[c]); D.weeks.forEach((w, k) => { f[`h-${c}-${w.slice(5)}`] = pc(D.byC[c][k] / D.popC[c]); }); }
  // quiet weeks: the highest index of any area in each of them
  const quiet = ['01-09', '01-16', '01-23', '03-06', '03-13'].map(w => K[w]);
  f['h-quiet-max'] = pc(Math.max(...D.areas.flatMap(a => quiet.map(k => a.ix[k]))));
  for (const g of D.groups) { const h = D.hi(g.ix); f[`h-g-${g.cc}-n`] = n(g.n); f[`h-g-${g.cc}-hi`] = wk(h); f[`h-g-${g.cc}-hi-pc`] = pc(g.ix[h]);
    D.weeks.forEach((w, k) => { f[`h-g-${g.cc}-${w.slice(5)}`] = pc(g.ix[k]); }); }
  for (const r of D.regs) { const h = D.hi(r.ix), id = r.id.toLowerCase(); f[`h-r-${id}-hi`] = wk(h); f[`h-r-${id}-hi-pc`] = pc(r.ix[h]); f[`h-r-${id}-cover`] = pc(r.cover);
    D.weeks.forEach((w, k) => { f[`h-r-${id}-${w.slice(5)}`] = pc(r.ix[k]); });
    for (const [c, v] of Object.entries(r.o.shares)) f[`h-r-${id}-share-${c}`] = `${n(v)} %`; }
  const cov = cc => D.regs.filter(r => r.cc === cc).map(r => r.cover); for (const cc of ['FR', 'CH', 'AT', 'IT']) { f[`h-cover-${cc}-min`] = pc(Math.min(...cov(cc))); f[`h-cover-${cc}-max`] = pc(Math.max(...cov(cc))); }
  for (const r of D.robust) { f[`h-rob-${r.dk}`] = n(r.dk); f[`h-rob-${r.dk}-same`] = n(r.same); }
  f['h-paris-w'] = pc(D.parisW); f['h-ara-w'] = pc(D.araW);
  if (D.syb) { const s = D.syb.ix; D.weeks.forEach((w, k) => { f[`h-syb-${w.slice(5)}`] = pc(s[k]); }); f['h-syb-hi'] = wk(D.hi(s)); }
  return f;
}

export function holidayFigs(D, { esc, fmtN, Lin }) {
  const COLS = { FR: '#3e8bff', DE: '#ffd27f', NL: '#ff9f7f', BE: '#e5534b', CH: '#c58cff', AT: '#3fae6e', IT: '#7fd4ff', GB: '#d0d6e0', LU: '#8aa0c8', PL: '#b0803f', CZ: '#6a7f9e', SK: '#4f6a5a', DK: '#e88fbf' };
  const heat = (lang, rows, aria, { lw = 210, fmtCell }) => {
    const W = 760, cw = (W - lw - 6) / D.nw, row = 20, top = 40, H = top + rows.length * row + 8, M = MON[lang] || MON.en;
    // two header lines: the month where it changes, the day of the Saturday each week starts
    const head = D.weeks.map((w, k) => { const [, m, d] = w.split('-').map(Number), x = (lw + k * cw + cw / 2).toFixed(1), newM = !k || +D.weeks[k - 1].split('-')[1] !== m;
      return (newM ? `<text x="${(lw + k * cw + 2).toFixed(1)}" y="${top - 22}" class="t" font-size="10.5">${esc(M[m - 1])}</text>` : '') + `<text x="${x}" y="${top - 8}" class="t" text-anchor="middle" font-size="10">${d}</text>`; }).join('');
    const head2 = D.weeks.map((w, k) => k % 2 ? '' : `<rect x="${(lw + k * cw).toFixed(1)}" y="${top - 18}" width="${cw.toFixed(1)}" height="${H - top + 10}" fill="rgba(148,180,255,0.04)"/>`).join('');
    const body = rows.map((o, i) => { const y = top + i * row;
      return `<text x="${lw - 8}" y="${y + 14}" class="l s" text-anchor="end">${esc(o.label)}<title>${esc(o.title || o.label)}</title></text>` +
        o.v.map((v, k) => `<rect x="${(lw + k * cw + 1).toFixed(1)}" y="${y + 2}" width="${(cw - 2).toFixed(1)}" height="${row - 4}" rx="2" class="hm" fill-opacity="${(0.06 + 0.94 * Math.min(1, v / (o.max || 1))).toFixed(2)}"><title>${esc(`${o.title || o.label} · ${weekLabel(D.weeks[k], lang)}: ${fmtCell(v)}`)}</title></rect>` +
          (fmtCell && cw > 22 ? `<text x="${(lw + k * cw + cw / 2).toFixed(1)}" y="${y + 14}" class="hv" text-anchor="middle">${esc(fmtCell(v, true))}</text>` : '')).join(''); }).join('\n');
    return `<svg class="bars" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(aria)}">${head2}${head}${body}</svg>`;
  };
  return {
    // millions of people on school holiday each week, stacked by country
    'holidays-weeks': lang => {
      const L = (fr, en, ...a) => Lin(lang, fr, en, ...a);
      const order = [...D.countries].sort((p, q) => D.popC[q] - D.popC[p]);
      const W = 760, lw = 70, rw = 60, row = 20, top = 58, H = top + D.nw * row + 30;
      const max = Math.ceil(Math.max(...D.total) / 1e6 / 50) * 50, X = v => lw + v / 1e6 / max * (W - lw - rw), ticks = [];
      for (let v = 0; v <= max; v += 50) ticks.push(v);
      const legend = order.map((c, i) => `<rect x="${lw + (i % 7) * 96}" y="${6 + Math.floor(i / 7) * 18}" width="10" height="10" rx="2" fill="${COLS[c] || '#888'}"/><text x="${lw + (i % 7) * 96 + 14}" y="${15 + Math.floor(i / 7) * 18}" class="t">${esc(countryName(c, lang))}</text>`).join('');
      const bars = D.weeks.map((w, k) => { const y = top + k * row; let x = lw;
        return `<text x="${lw - 8}" y="${y + 14}" class="l s" text-anchor="end">${esc(weekLabel(w, lang))}</text>` + order.map(c => { const v = D.byC[c][k], wd = X(v) - lw; const o = `<rect x="${x.toFixed(1)}" y="${y + 3}" width="${Math.max(0, wd).toFixed(1)}" height="${row - 6}" fill="${COLS[c] || '#888'}"><title>${esc(`${countryName(c, lang)} · ${weekLabel(w, lang)}: ${fmtN(v / 1e6, lang, 1)} M`)}</title></rect>`; x += wd; return o; }).join('') +
          `<text x="${(x + 5).toFixed(1)}" y="${y + 14}" class="v">${fmtN(D.total[k] / 1e6, lang)} M</text>`; }).join('\n');
      return `<svg class="bars" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(L('Millions de personnes en vacances scolaires chaque semaine, par pays', 'Millions of people on school holiday each week, by country'))}">
${legend}${ticks.map(v => `<line x1="${X(v * 1e6)}" x2="${X(v * 1e6)}" y1="${top - 4}" y2="${H - 26}" class="g"/><text x="${X(v * 1e6)}" y="${H - 10}" class="t" text-anchor="middle">${fmtN(v, lang)} M</text>`).join('')}
${bars}</svg>`;
    },
    // the calendar: which regions are off which week (regions with the same calendar on one row, largest first)
    'holidays-calendar': lang => {
      const L = (fr, en, ...a) => Lin(lang, fr, en, ...a), pat = new Map();
      for (const r of D.R) { const k = r.country + '|' + r.off.join(','); const g = pat.get(k) || pat.set(k, { c: r.country, off: r.off, pop: 0, names: [] }).get(k); g.pop += r.pop; g.names.push(r.name); }
      const keep = []; for (const c of D.countries) { let cum = 0; for (const g of [...pat.values()].filter(g => g.c === c).sort((p, q) => q.pop - p.pop)) { if (cum >= 0.7 * D.popC[c] || keep.filter(x => x.c === c).length >= 6 || g.pop < 3e5) break; keep.push(g); cum += g.pop; } }
      const rows = keep.sort((p, q) => p.c === q.c ? q.pop - p.pop : D.popC[q.c] - D.popC[p.c]).map(g => {
        const nm = g.names.length > 2 ? `${g.names.slice(0, 2).join(', ')} +${g.names.length - 2}` : g.names.join(', ');
        const lbl = `${countryName(g.c, lang)} · ${nm}`;
        return { label: lbl.length > 32 ? lbl.slice(0, 31) + '…' : lbl, title: `${countryName(g.c, lang)}: ${g.names.join(', ')} (${fmtN(g.pop / 1e6, lang, 1)} M)`, v: g.off, max: 1 }; });
      return heat(lang, rows, L('Semaines de vacances scolaires par région', 'School holiday weeks by region'), { lw: 230, fmtCell: (v, short) => short ? (v >= 0.99 ? '' : v > 0 ? `${Math.round(v * 5)}/5` : '') : L('{0} jours d’école sur 5 en vacances', '{0} of 5 school days off', fmtN(v * 5, lang)) });
    },
    // crowd index per week: the ski areas of each country (mean) and Les Sybelles
    'holidays-index': lang => {
      const L = (fr, en, ...a) => Lin(lang, fr, en, ...a);
      const rows = D.regs.map(r => { const nm = r.o.name.replace(/ \(.*$/, '').replace(/^Provincia autonoma di /, '').replace(/^Città metropolitana di /, '').replace(/^Landkreis /, '').replace(/ ski communes$/, '').replace(/ \/ Wallis$/, '');
        return { label: `${nm} (${fmtN(r.areas.length, lang)})`, title: `${r.o.name}: ${r.areas.map(a => a.name).join(', ')}`, v: r.ix, max: 1 }; });
      return heat(lang, rows, L('Part des clients en vacances scolaires chaque semaine, par région touristique', 'Share of the guests on school holiday each week, by tourism region'), { lw: 200, fmtCell: (v, short) => short ? fmtN(v * 100, lang) : `${fmtN(v * 100, lang)} %` });
    },
  };
}
