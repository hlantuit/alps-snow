// "Snow forecast for the Alps" (/previsions-neige/, every language; owner, 30 Dec 2026): the week's weather explained like a forecaster would, from
// the large-scale situation to the resorts. Rebuilt with the site (about every hour); the maps change with each ECMWF run (twice a day).
// 1 the text, written by rules from the figures only; 2 pressure and jet-stream maps (snowmap/wx/, scripts/make-weather-maps.py; without fresh
// maps the page goes without them); 3 the week by region; 4 every area on the relief of the Alps; 5 the table, sorted by snow-ranking.js.
// Snow: the resort pages' own forecast half-way up the runs, tomorrow to the sixth day (snowRows); ranges of snow-range.js.
import fs from 'node:fs';
import { LANGS, LOCALE, OG_LOCALE, LANG_NAME, Lin, Pin } from '../assets/i18n/index.js';
import { fcAt } from '../assets/js/run-weather.js';
import { snowRange } from '../assets/js/snow-range.js';
export const FC_PATH = 'previsions-neige/';
const HOUR = 3600e3, FIRST = 25, SPAN = 6;
const read = p => { try { return JSON.parse(fs.readFileSync(p, 'utf8')); } catch { return null; } };
const mean = a => a.reduce((t, x) => t + x, 0) / a.length, med = a => { const s = [...a].sort((x, y) => x - y), k = s.length >> 1; return s.length % 2 ? s[k] : (s[k - 1] + s[k]) / 2; };

// eight parts of the Alps, west to east
const regionOf = d => {
  const c = d.country || 'FR', g = d.region?.en || '';
  if (c === 'FR') return /Hautes-Alpes|Haute-Provence|Maritimes/.test(g) ? 'fs' : 'fn';
  if (c === 'CH' || c === 'LI') return /Valais|Vaud|Bern/.test(g) ? 'cw' : 'ce';
  if (c === 'AT' || c === 'DE') return /Vorarlberg|Tyrol|Bavaria/.test(g) ? 'aw' : 'ae';
  return /Aosta|Piedmont/.test(g) ? 'iw' : 'ie';
};
const ORDER = ['fn', 'fs', 'cw', 'ce', 'iw', 'ie', 'aw', 'ae'];
// for "which side gets the snow"; the southern French Alps lie west, but on neither side
const NORTH = ['fn', 'cw', 'ce', 'aw', 'ae'], SOUTH = ['iw', 'ie'], WEST = ['fn', 'fs', 'cw', 'iw'], EAST = ['ie', 'aw', 'ae', 'ce'];
const names = L => ({
  fn: [L('Alpes françaises du Nord', 'Northern French Alps'), L('dans les Alpes françaises du Nord', 'in the northern French Alps')],
  fs: [L('Alpes françaises du Sud', 'Southern French Alps'), L('dans les Alpes françaises du Sud', 'in the southern French Alps')],
  cw: [L('Valais, Vaud et Oberland bernois', 'Valais, Vaud and Bernese Oberland'), L('dans l’ouest de la Suisse', 'in western Switzerland')],
  ce: [L('Centre et est de la Suisse', 'Central and eastern Switzerland'), L('dans le centre et l’est de la Suisse', 'in central and eastern Switzerland')],
  iw: [L('Vallée d’Aoste et Piémont', 'Aosta Valley and Piedmont'), L('en Vallée d’Aoste et dans le Piémont', 'in the Aosta Valley and Piedmont')],
  ie: [L('Dolomites et Lombardie', 'Dolomites and Lombardy'), L('dans les Dolomites et en Lombardie', 'in the Dolomites and Lombardy')],
  aw: [L('Tyrol, Vorarlberg et Bavière', 'Tyrol, Vorarlberg and Bavaria'), L('au Tyrol, au Vorarlberg et en Bavière', 'in Tyrol, Vorarlberg and Bavaria')],
  ae: [L('Est de l’Autriche', 'Eastern Austria'), L('dans l’est de l’Autriche', 'in eastern Austria')],
});
// where a low or a high lies: the nearest of these [lon, lat, name]
const places = L => [
  [-19, 65, L('sur l’Islande', 'over Iceland')], [-42, 66, L('sur le Groenland', 'over Greenland')], [-4, 57.3, L('sur l’Écosse', 'over Scotland')], [-8, 53.3, L('sur l’Irlande', 'over Ireland')], [-1.5, 52.3, L('sur l’Angleterre', 'over England')],
  [3, 56.5, L('sur la mer du Nord', 'over the North Sea')], [8.5, 61.5, L('sur la Norvège', 'over Norway')], [15.5, 61.5, L('sur la Suède', 'over Sweden')], [26, 63, L('sur la Finlande', 'over Finland')], [10, 56.2, L('sur le Danemark', 'over Denmark')], [19.5, 57, L('sur la Baltique', 'over the Baltic Sea')], [2, 66, L('sur la mer de Norvège', 'over the Norwegian Sea')],
  [10, 51.3, L('sur l’Allemagne', 'over Germany')], [19.5, 52.2, L('sur la Pologne', 'over Poland')], [2.5, 47.3, L('sur la France', 'over France')], [-1.5, 50, L('sur la Manche', 'over the English Channel')], [-5, 46, L('sur le golfe de Gascogne', 'over the Bay of Biscay')], [-3.7, 40.3, L('sur l’Espagne', 'over Spain')], [-9, 39.5, L('sur le Portugal', 'over Portugal')],
  [-27, 38.5, L('sur les Açores', 'over the Azores')], [-16, 34, L('au large du Maroc', 'off Morocco')], [-20, 45, L('sur l’Atlantique, à l’ouest de la France', 'over the Atlantic, west of France')], [-20, 53, L('sur l’Atlantique, à l’ouest de l’Irlande', 'over the Atlantic, west of Ireland')], [-36, 50, L('en plein Atlantique', 'in the middle of the Atlantic')], [-38, 40, L('à l’ouest des Açores', 'west of the Azores')], [-20, 59.5, L('au sud de l’Islande', 'south of Iceland')],
  [4, 40.5, L('sur l’ouest de la Méditerranée', 'over the western Mediterranean')], [9, 41.5, L('sur la Corse et la Sardaigne', 'over Corsica and Sardinia')], [8.8, 44.3, L('sur le golfe de Gênes', 'over the Gulf of Genoa')], [13.5, 41.8, L('sur l’Italie', 'over Italy')], [16, 43, L('sur l’Adriatique', 'over the Adriatic')], [20.5, 43.8, L('sur les Balkans', 'over the Balkans')], [22.5, 38.8, L('sur la Grèce', 'over Greece')], [32, 39.5, L('sur la Turquie', 'over Turkey')], [33, 43.5, L('sur la mer Noire', 'over the Black Sea')], [19, 47.2, L('sur la Hongrie', 'over Hungary')], [10.5, 46.6, L('sur les Alpes', 'over the Alps')], [25, 46, L('sur la Roumanie', 'over Romania')],
  [31, 49.5, L('sur l’Ukraine', 'over Ukraine')], [38, 56, L('sur la Russie', 'over Russia')], [4, 34, L('sur l’Algérie', 'over Algeria')], [-6, 32.5, L('sur le Maroc', 'over Morocco')], [17, 33, L('au large de la Libye', 'off Libya')], [27, 32, L('au large de l’Égypte', 'off Egypt')], [-50, 57, L('au sud du Groenland', 'south of Greenland')],
];
const km = (a, b, c, d) => { const r = Math.PI / 180, h = Math.sin((d - b) * r / 2) ** 2 + Math.cos(b * r) * Math.cos(d * r) * Math.sin((c - a) * r / 2) ** 2; return 12742 * Math.asin(Math.sqrt(h)); };
const near = (P, lon, lat) => P.map(p => [km(lon, lat, p[0], p[1]), p[2]]).sort((a, b) => a[0] - b[0])[0][1];
const winds = L => [L('vent de nord', 'northerly'), L('vent de nord-est', 'north-easterly'), L('vent d’est', 'easterly'), L('vent de sud-est', 'south-easterly'), L('vent de sud', 'southerly'), L('vent de sud-ouest', 'south-westerly'), L('vent d’ouest', 'westerly'), L('vent de nord-ouest', 'north-westerly')];
const azores = m => km(m.lon, m.lat, -29, 38.5) < 900; // the Azores high, named as every forecaster does
const oct = deg => Math.round(deg / 45) % 8;
// the systems that steer the weather of the Alps: the deepest low (nearer counts more) and the strongest high within reach
const steer = f => {
  const M = f.marks.map(m => ({ k: m[0], p: m[3], lon: m[4], lat: m[5], d: km(m[4], m[5], 10, 46.5) }));
  return { low: M.filter(m => m.k === 'L' && m.d < 2600 && m.p < 1012).sort((a, b) => a.p + a.d / 80 - b.p - b.d / 80)[0] || null, high: M.filter(m => m.k === 'H' && m.d < 3600 && m.p > 1018).sort((a, b) => b.p - b.d / 150 - a.p + a.d / 150)[0] || null };
};

export function forecastRows(snow) {
  const dates = (() => { const c = {}; for (const r of snow.rows) for (const p of r.ps) for (const x of [...(p.fc?.days || []), ...(p.fc?.more || [])]) c[x.date] = (c[x.date] || 0) + 1; const n = Math.max(0, ...Object.values(c)); return Object.keys(c).filter(d => c[d] > n * .8).sort().slice(0, SPAN); })();
  const rows = snow.rows.map(r => {
    const W = r.ps.map(p => ({ fc: p.fc, w: [...(p.fc?.days || []), ...(p.fc?.more || [])] })).filter(p => dates.every(d => p.w.some(x => x.date === d))); if (!W.length) return null;
    const get = z => dates.map(d => mean(W.map(p => fcAt(p.fc, p.w.find(x => x.date === d).cm, z))));
    const line = dates.map(d => { const v = W.map(p => p.w.find(x => x.date === d).line).filter(Boolean); return v.length ? [mean(v.map(x => x[0])), mean(v.map(x => x[1]))] : null; });
    const peak = dates.map(d => { const v = W.map(p => p.w.find(x => x.date === d).peak).filter(x => x != null); return v.length ? Math.max(...v) : null; });
    const cm = get(r.h[1]), top = get(r.h[2]), t = (a, k) => a.slice(0, k).reduce((x, y) => x + y, 0), wet = line.slice(0, 3).filter((x, i) => x && top[i] >= 1);
    return { d: r.d, g: regionOf(r.d), h: r.h, cm, top, line, peak, s3: t(cm, 3), s6: t(cm, SPAN), t3: t(top, 3), rain: wet.length ? Math.max(...wet.map(x => x[1])) : null, lat: mean(r.d.villages.map(v => v.lat)), lon: mean(r.d.villages.map(v => v.lon)) };
  }).filter(Boolean).sort((a, b) => b.s3 - a.s3);
  // a typical area of each region, day by day; its totals are the sums of those days, as shown
  const reg = ORDER.map(g => { const q = rows.filter(r => r.g === g); return q.length ? { g, n: q.length, cm: dates.map((_, i) => med(q.map(r => r.cm[i]))), line: dates.map((_, i) => { const v = q.filter(r => r.line[i] && r.top[i] >= 1).map(r => r.line[i][1]); return v.length > q.length / 2 ? med(v) : null; }), best: q[0] } : null; }).filter(Boolean).map(r => ({ ...r, s3: r.cm.slice(0, 3).reduce((x, y) => x + y, 0), s6: r.cm.reduce((x, y) => x + y, 0) }));
  return { dates, rows, reg };
}

export function buildForecast({ esc, V, BASE, OGIMG, pages, stats, snow, pagePath, relief }) {
  const { dates, rows, reg } = forecastRows(snow); if (rows.length < 20 || dates.length < SPAN) { console.warn('snow forecast page: not enough fresh forecasts, page not written'); return; }
  let wx = read('snowmap/wx/wx.json'); if (wx && (Date.now() - Date.parse(wx.run + ':00Z') > 40 * HOUR || !dates.some(d => wx.frames.some(f => f.date === d)))) wx = null;
  const F = lead(), frames = (wx?.frames || []).filter(f => dates.includes(f.date)), fileNo = f => wx.frames.indexOf(f) + 1;
  for (const lang of LANGS) {
    const L = (fr, en, ...a) => Lin(lang, fr, en, ...a), pre = l => (l === 'fr' ? '' : l + '/'), p = pre(lang) + FC_PATH, R = '../'.repeat(p.split('/').filter(Boolean).length);
    const n = (v, d = 0) => new Intl.NumberFormat(LOCALE[lang], { minimumFractionDigits: d, maximumFractionDigits: d }).format(v).replace(/\u202f/g, '\u00a0'), n5 = v => n(v < 12 ? Math.round(v) : Math.round(v / 5) * 5), deg = v => (Math.round(v) < 0 ? '−' : '') + Math.abs(Math.round(v)) + ' °C';
    const fmt = (o, t) => new Intl.DateTimeFormat(LOCALE[lang], { timeZone: 'Europe/Paris', ...o }).format(new Date(t)), first = t => (lang === 'fr' ? t.replace(/(^| )1 (?=\p{L})/u, '$11er ') : lang === 'it' ? t.replace(/(^| )1 (?=\p{L})/u, '$11º ') : t), D = (o, s) => first(fmt(o, s + 'T12:00Z')), wd = s => D({ weekday: 'long' }, s), cap = s => s[0].toUpperCase() + s.slice(1);
    const land = c => new Intl.DisplayNames([LOCALE[lang]], { type: 'region' }).of(c), NM = names(L), PL = places(L), WD = winds(L), link = d => R + pagePath(d.villages[0].id, 'meteo', lang);
    const d3 = wd(dates[2]), d6 = wd(dates.at(-1)), byS3 = [...reg].sort((a, b) => b.s3 - a.s3), A = byS3[0], Z = byS3.at(-1), best = rows[0];
    // both parts of the French Alps first, and close to each other: named together
    const FRA = ['fn', 'fs'], both = FRA.includes(A.g) && FRA.includes(byS3[1].g) && byS3[1].s3 > A.s3 * .75, IN = both ? L('dans les Alpes françaises', 'in the French Alps') : NM[A.g][1], a3 = both ? (A.s3 + byS3[1].s3) / 2 : A.s3;

    // the headline and the first lines
    const even = A.s3 >= 2 && (A.s3 + 1) / (Z.s3 + 1) < 1.5;
    const head = even && A.s3 >= 8 ? (A.s3 >= 25 ? L('Grosses chutes de neige sur toutes les Alpes d’ici {0} soir', 'Heavy snowfall across the Alps by {0} evening', d3) : L('De la neige fraîche sur toutes les Alpes d’ici {0} soir', 'Fresh snow across the Alps by {0} evening', d3)) : A.s3 >= 50 ? L('Très grosses chutes de neige d’ici {0} soir, surtout {1}', 'Very heavy snowfall by {0} evening, above all {1}', d3, IN) : A.s3 >= 25 ? L('Grosses chutes de neige d’ici {0} soir, surtout {1}', 'Heavy snowfall by {0} evening, above all {1}', d3, IN)
      : A.s3 >= 8 ? L('De la neige fraîche d’ici {0} soir, surtout {1}', 'Fresh snow by {0} evening, above all {1}', d3, IN) : A.s3 >= 2 ? L('Peu de neige d’ici {0} soir', 'Little snow by {0} evening', d3) : A.s6 >= 5 ? L('Pas de neige avant {0}', 'No snow before {0}', wd(dates[3])) : L('Aucune vraie chute de neige à l’horizon', 'No real snowfall in sight');
    const lede = [even ? L('À mi-pistes, comptez environ {0} cm d’un bout à l’autre des Alpes.', 'Half-way up the runs, expect about {0} cm from one end of the Alps to the other.', n5(med(rows.map(r => r.s3)))) : best.s3 >= 2 && Z.s3 < 1 ? L('À mi-pistes, comptez environ {0} cm {1}, et presque rien {2}.', 'Half-way up the runs, expect about {0} cm {1}, and next to nothing {2}.', n5(a3), IN, NM[Z.g][1]) : best.s3 >= 2 ? L('À mi-pistes, comptez environ {0} cm {1}, contre {2} cm {3}.', 'Half-way up the runs, expect about {0} cm {1}, against {2} cm {3}.', n5(a3), IN, n5(Z.s3), NM[Z.g][1]) : L('D’ici {0} soir, il ne tombera nulle part plus de 2 cm.', 'By {0} evening, no ski area gets more than 2 cm.', d3),
      best.s3 >= 5 ? L('Domaine le mieux servi : {0}, avec {1} cm (sans doute entre {2} et {3}).', 'Most of all at {0}: {1} cm, probably between {2} and {3}.', best.d.name, n(best.s3), ...snowRange(best.s3, 'near').map(v => n(v))) : ''].filter(Boolean).join(' ');

    // the situation, from the maps
    const say = [];
    if (frames.length >= 3) {
      const f0 = frames[0], s0 = steer(f0), one = [], d0 = wd(f0.date), at = m => near(PL, m.lon, m.lat);
      if (s0.low) one.push(L('{0}, une dépression ({1} hPa) est centrée {2}.', 'On {0}, a low ({1} hPa) lies {2}.', d0, s0.low.p, at(s0.low)));
      if (s0.high) one.push(azores(s0.high) ? (s0.low ? L('L’anticyclone des Açores, lui, culmine à {0} hPa.', 'The Azores high stands at {0} hPa.', s0.high.p) : L('{0}, l’anticyclone des Açores culmine à {1} hPa.', 'On {0}, the Azores high stands at {1} hPa.', d0, s0.high.p))
        : s0.low ? L('Un anticyclone ({0} hPa) s’étend {1}.', 'A high ({0} hPa) lies {1}.', s0.high.p, at(s0.high)) : L('{0}, un anticyclone ({1} hPa) s’étend {2}.', 'On {0}, a high ({1} hPa) lies {2}.', d0, s0.high.p, at(s0.high)));
      if (one.length > 1) one.splice(0, 2, one.slice(0, 2).map(cap).join(' '));
      one.push(f0.w500[1] >= 25 ? L('En altitude, un {0} souffle à {1} km/h sur les Alpes.', 'High up, the wind over the Alps is {0}, at {1} km/h.', WD[oct(f0.w500[0])], Math.round(f0.w500[1] / 10) * 10) : L('En altitude, il n’y a presque pas de vent sur les Alpes.', 'High up, there is little wind over the Alps.'));
      const soon = frames.filter(f => dates.indexOf(f.date) < 3); if (Math.max(...soon.map(f => f.jet)) >= 180) { const j = soon.reduce((x, y) => (y.jet > x.jet ? y : x)); one.push(L('Le courant-jet, ce fleuve d’air qui file vers 9 km d’altitude et guide les perturbations, passe au-dessus des Alpes {0}, à {1} km/h.', 'The jet stream, the ribbon of very fast winds about 9 km up that steers the weather systems, crosses the range on {0} at {1} km/h.', wd(j.date), Math.round(j.jet / 10) * 10)); }
      say.push([L('La situation', 'The situation'), one]);
      // which side gets the snow: said only when our own amounts agree with the wind
      const first = frames.filter(f => dates.indexOf(f.date) < 3), side = g => mean(reg.filter(r => g.includes(r.g)).map(r => r.s3)), dom = first.map(f => oct(f.w700[0])), many = q => dom.filter(x => q.includes(x)).length >= 2, two = [];
      const gap = (a, b) => (a + 1) / (b + 1), we = gap(side(WEST), side(EAST)), ns = gap(side(NORTH), side(SOUTH)), far = Math.max(we, 1 / we), up = Math.max(ns, 1 / ns);
      if (A.s3 >= 5) {
        if (Math.max(far, up) < 1.5) two.push(L('Toutes les Alpes sont servies, sans gros écart d’un bout à l’autre.', 'The snow is spread over the whole of the Alps.'));
        else if (far >= up) two.push(we > 1 ? (many([5, 6, 7]) ? L('Avec ce flux d’ouest, l’air humide de l’Atlantique bute d’abord sur l’ouest des Alpes : il s’élève, se refroidit et y lâche l’essentiel de sa neige. Plus à l’est, il en reste nettement moins.', 'With this wind from the west, moist Atlantic air first meets the western Alps, rises, cools and leaves most of its snow there. The east, behind them, gets clearly less.') : L('L’ouest des Alpes est nettement mieux servi que l’est.', 'The western Alps get clearly more snow than the east.')) : L('L’est des Alpes est nettement mieux servi que l’ouest.', 'The eastern Alps get clearly more snow than the west.'));
        else if (ns > 1) two.push(many([7, 0, 1]) ? L('L’air humide bute sur le versant nord des Alpes : il s’élève, se refroidit et y lâche l’essentiel de sa neige. Le versant sud, à l’abri, en reçoit nettement moins.', 'The moist air meets the northern side of the Alps, rises, cools and leaves most of its snow there. The southern side, in the lee, gets clearly less.') : L('Le versant nord des Alpes est nettement mieux servi que le versant sud.', 'The northern side of the Alps gets clearly more snow than the southern side.'));
        else two.push(many([3, 4, 5]) ? L('L’air humide de la Méditerranée bute sur le versant sud des Alpes, s’élève et y lâche l’essentiel de sa neige. Côté nord, le foehn assèche l’air.', 'Moist air from the Mediterranean meets the southern side of the Alps, rises and leaves most of its snow there. In the north, the foehn dries the air.') : L('Le versant sud des Alpes est nettement mieux servi que le versant nord.', 'The southern side of the Alps gets clearly more snow than the northern side.'));
      }
      const wetL = rows.filter(r => r.rain).map(r => r.rain); if (wetL.length > rows.length / 3) { const q = [...wetL].sort((x, y) => x - y), lo = Math.round(q[Math.floor(q.length * .1)] / 100) * 100, hi = Math.round(q[Math.floor(q.length * .9)] / 100) * 100; two.push(L('Au plus haut, la limite pluie-neige grimpe entre {0} et {1} m selon les massifs. Plus bas, la pluie s’en mêle.', 'At its highest, the rain-snow line climbs to between {0} and {1} m depending on the area: below it, some of this falls as rain.', lo, hi)); }
      const gust = rows.filter(r => Math.max(...r.peak.slice(0, 3).map(x => x || 0)) >= 80).length; if (gust >= rows.length * .15) two.push(L('Ça va souffler fort sur les sommets : des rafales à plus de 80 km/h dans {0} domaines sur {1}. Des remontées mécaniques pourraient rester fermées.', 'The wind will be very strong at the top: gusts above 80 km/h at the summit of {0} of {1} ski areas. Lifts may close.', gust, rows.length));
      if (two.length) say.push([L('D’ici {0} soir', 'By {0} evening', d3), two]);
      // the rest of the week
      const T = frames.map(f => f.t850), drop = T.slice(1).map((t, i) => t - T[i]), k = drop.reduce((b, x, i) => (Math.abs(x) > Math.abs(drop[b]) ? i : b), 0), three = [], late = reg.map(r => ({ g: r.g, cm: r.s6 - r.s3 })).sort((x, y) => y.cm - x.cm);
      if (Math.abs(drop[k]) >= 4) three.push(drop[k] < 0 ? L('Net coup de froid {0} : à 1500 m, on passe de {1} à {2} en vingt-quatre heures.', 'The air turns clearly colder on {0}: at 1500 m it goes from {1} to {2} in one day.', wd(frames[k + 1].date), deg(T[k]), deg(T[k + 1])) : L('Net redoux {0} : à 1500 m, on passe de {1} à {2} en vingt-quatre heures.', 'The air turns clearly milder on {0}: at 1500 m it goes from {1} to {2} in one day.', wd(frames[k + 1].date), deg(T[k]), deg(T[k + 1])));
      three.push(late[0].cm >= 5 ? L('D’ici {0} soir, on attend encore environ {1} cm {2}. Mais à cette échéance, la prévision est moins sûre.', 'By {0} evening, expect about {1} cm more {2}. This part of the forecast is less certain.', d6, n5(late[0].cm), NM[late[0].g][1]) : L('Ensuite, peu ou pas de neige jusqu’à {0} soir.', 'After that, little or no snow until {0} evening.', d6));
      say.push([L('La tendance', 'What comes next'), three]);
    }

    // under each map, its day in one line
    const capOf = f => { const s = steer(f), i = dates.indexOf(f.date), m = med(rows.map(r => r.cm[i])); return [s.low && L('Dépression {0} ({1} hPa)', 'Low {0} ({1} hPa)', near(PL, s.low.lon, s.low.lat), s.low.p), s.high && (azores(s.high) ? L('anticyclone des Açores ({0} hPa)', 'Azores high ({0} hPa)', s.high.p) : L('anticyclone {0} ({1} hPa)', 'high {0} ({1} hPa)', near(PL, s.high.lon, s.high.lat), s.high.p)), L('{0} à {1} km/h en altitude', '{0} wind at {1} km/h high above the Alps', WD[oct(f.w500[0])], Math.round(f.w500[1] / 10) * 10), L('{0} à 1500 m', '{0} at 1500 m', deg(f.t850)), m < 1 ? L('moins de 1 cm de neige dans plus de la moitié des domaines', 'less than 1 cm of snow in more than half of the ski areas') : L('au moins {0} cm de neige dans un domaine sur deux', '{0} cm of snow or more in half of the ski areas', n(m))].filter(Boolean).join(' · '); };
    const LET = { L: L('D', 'L'), H: L('A', 'H') }, dayTag = s => `${esc(D({ weekday: 'short' }, s))} <b>${esc(D({ day: 'numeric' }, s))}</b>`;
    const labels = (f, i) => `<svg class="lab" data-i="${i}" viewBox="0 0 ${wx.w} ${wx.h}"${i ? ' hidden' : ''} aria-hidden="true">${f.iso.map(x => `<text class="v" transform="translate(${x[0]} ${x[1]}) rotate(${x[2]})" dy="7">${x[3]}</text>`).join('')}${f.marks.map(m => `<text class="${m[0]}" x="${m[1]}" y="${m[2] + 12}">${LET[m[0]]}</text><text class="p" x="${m[1]}" y="${m[2] + 40}">${m[3]}</text>`).join('')}</svg>`;
    const src = (k, f) => `${R}snowmap/wx/${k}-${fileNo(f)}.svg?r=${encodeURIComponent(wx.run)}`;
    const maps = frames.length ? `<section class="wx" aria-label="${esc(L('Cartes météo', 'Weather maps'))}">
      <div class="wx-t" role="group"><button type="button" data-k="p" aria-pressed="true">${esc(L('Pression et température', 'Pressure and temperature'))}</button><button type="button" data-k="j" aria-pressed="false">${esc(L('Courant-jet', 'Jet stream'))}</button></div>
      <div class="wx-m" data-p="${esc(JSON.stringify(frames.map(f => src('p', f))))}" data-j="${esc(JSON.stringify(frames.map(f => src('j', f))))}"><div class="wx-i"><img src="${src('p', frames[0])}" width="${wx.w}" height="${wx.h}" alt="${esc(L('Carte de la pression, de la température et des précipitations en Europe, {0}', 'Map of pressure, temperature and precipitation over Europe, {0}', D({ weekday: 'long', day: 'numeric', month: 'long' }, frames[0].date)))}">${frames.map(labels).join('')}</div></div>
      <div class="wx-d" role="group" aria-label="${esc(L('Le jour', 'The day'))}"><button type="button" class="play" aria-label="${esc(L('Faire défiler les jours', 'Play the days'))}"></button>${frames.map((f, i) => `<button type="button" data-i="${i}" aria-pressed="${!i}">${dayTag(f.date)}</button>`).join('')}</div>
      ${frames.map((f, i) => `<p class="wx-c" data-i="${i}"${i ? ' hidden' : ''}><b>${esc(cap(D({ weekday: 'long', day: 'numeric', month: 'long' }, f.date)))}</b> ${esc(capOf(f))}</p>`).join('')}
      <div class="wx-l" data-k="p"><span class="bar t"></span><span class="lbl"><i>${deg(-20)}</i><i>${esc(L('température vers 1500 m', 'temperature at about 1500 m'))}</i><i>${deg(20)}</i></span><span><i class="ds"></i>${esc(L('neige', 'snow'))}</span><span><i class="dr"></i>${esc(L('pluie', 'rain'))}</span><span><i class="ln"></i>${esc(L('pression, tous les 5 hPa', 'pressure, every 5 hPa'))}</span><span><i class="al"></i>${esc(L('les Alpes', 'the Alps'))}</span></div>
      <div class="wx-l" data-k="j" hidden><span class="bar w"></span><span class="lbl"><i>40</i><i>${esc(L('vent à 9 km d’altitude, en km/h', 'wind 9 km up, in km/h'))}</i><i>280</i></span><span><i class="al"></i>${esc(L('les Alpes', 'the Alps'))}</span></div>
    </section>` : '';

    // the week by region
    const top = Math.max(20, ...reg.flatMap(r => r.cm));
    const week = `<div class="wk" role="table" aria-label="${esc(L('La semaine, région par région', 'The week, region by region'))}"><div role="row" class="h"><span role="columnheader"></span>${dates.map(d => `<span role="columnheader">${dayTag(d)}</span>`).join('')}<span role="columnheader" class="sum">${esc(L('Total', 'Total'))}</span></div>${reg.map(r => `<div role="row"><b role="rowheader">${esc(NM[r.g][0])}</b>${r.cm.map((v, i) => `<span role="cell"><i style="height:${v < .5 ? 0 : Math.max(3, Math.round(58 * Math.sqrt(v / top)))}px"></i><strong>${v < .5 ? '0' : v < 1 ? '&lt; 1' : n(v)}</strong>${r.line[i] != null && v >= .5 ? `<small>${n(Math.round(r.line[i] / 50) * 50)} m</small>` : '<small>&nbsp;</small>'}</span>`).join('')}<span role="cell" class="sum"><strong>${n(r.s6)}</strong><small>cm</small></span></div>`).join('')}</div>`;

    // every area on the relief of the Alps (Mercator, corners of the picture in home.js)
    const [w0, n0, e0, s0_] = relief, my = la => Math.log(Math.tan(Math.PI / 4 + la * Math.PI / 360)), X = lo => (lo - w0) / (e0 - w0) * 1000, Y = la => (my(n0) - my(la)) / (my(n0) - my(s0_)) * 1000 * 1536 / 2304, rad = v => (v < 1 ? 2.2 : Math.min(21, 1.65 * Math.sqrt(v)));
    const dots = [...rows].sort((a, b) => b.s3 - a.s3).map(r => `<a href="${link(r.d)}"><circle cx="${X(r.lon).toFixed(1)}" cy="${Y(r.lat).toFixed(1)}" r="${rad(r.s3).toFixed(1)}" data-r="${rad(r.s3).toFixed(1)} ${rad(r.s6).toFixed(1)}"${r.s3 < 1 ? ' class="no"' : ''}><title>${esc(r.d.name)} · ${esc(D({ weekday: 'short' }, dates[2]))} ${n(r.s3)} cm · ${esc(D({ weekday: 'short' }, dates.at(-1)))} ${n(r.s6)} cm</title></circle></a>`).join('');
    const key = `<span class="key">${[5, 20, 50, 100].map(v => `<span><svg width="${2 * rad(v) + 2}" height="${2 * rad(v) + 2}"><circle cx="${rad(v) + 1}" cy="${rad(v) + 1}" r="${rad(v)}"/></svg>${v} cm</span>`).join('')}</span>`;

    // the table
    const cs = [...new Set(rows.map(r => r.d.country || 'FR'))].map(c => [c, land(c), rows.filter(r => (r.d.country || 'FR') === c).length]).sort((a, b) => b[2] - a[2]), max = Math.max(20, rows[0].s3);
    const where = d => { const c = land(d.country || 'FR'), g = Pin(lang, d.region) || ''; return !g ? c : g.includes(c) ? g : `${g}, ${c}`; }, rg = (v, k) => { const q = snowRange(v, k); return q ? `<small>${n(q[0])}–${n(q[1])}</small>` : '<small>&nbsp;</small>'; }, cm = v => (v < 1 ? '0 cm' : `<b>${n(v)}</b> cm`);
    const tr = (r, i) => `<tr data-c="${r.d.country || 'FR'}"${i >= FIRST ? ' class="more"' : ''}><td class="n r">${i + 1}</td><th scope="row"><a href="${link(r.d)}">${esc(r.d.name)}</a><small>${esc(where(r.d))}</small></th><td class="n mid" data-v="${r.s3.toFixed(1)}">${cm(r.s3)}${rg(r.s3, 'near')}<i style="width:${Math.round(100 * r.s3 / max)}%"></i></td><td class="n" data-l="${esc(L('D’ici {0}', 'By {0}', d6))}" data-v="${r.s6.toFixed(1)}">${cm(r.s6)}${rg(r.s6, 'mid')}</td><td class="n" data-l="${esc(L('En haut, d’ici {0}', 'At the top, by {0}', d3))}" data-v="${r.t3.toFixed(1)}">${cm(r.t3)}<small>${n(Math.round(r.h[2] / 10) * 10)} m</small></td><td class="n" data-l="${esc(L('Pluie jusqu’à', 'Rain up to'))}" data-v="${r.rain ? Math.round(r.rain) : 0}">${r.rain ? `${n(Math.round(r.rain / 50) * 50)} m` : '–'}</td></tr>`;
    const th = (k, t, s, cur) => `<th scope="col" class="n" data-k="${k}"${cur ? ' aria-sort="descending"' : ''}><button type="button">${esc(t)}</button>${s ? `<small>${esc(s)}</small>` : ''}</th>`;

    const title = L('Prévisions de neige dans les Alpes : cartes météo et neige attendue par station', 'Snow forecast for the Alps: weather maps and snow expected at every resort');
    const desc = `${head}. ${L('La situation météo expliquée, avec cartes de pression et de courant-jet, et la neige attendue dans {0} domaines skiables jusqu’à {1}.', 'The weather explained, pressure and jet-stream maps, snow expected at {0} ski areas until {1}.', rows.length, d6)}`;
    const when = first(fmt({ day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' }, snow.time));
    const langs = LANGS.map(l => `<a href="${R}${pre(l)}${FC_PATH}" hreflang="${l}" lang="${l}" title="${LANG_NAME[l]}"${l === lang ? ' aria-current="true"' : ''} onclick="try{localStorage.setItem('alps-snow.lang','${l}')}catch(e){}">${l.toUpperCase()}</a>`).join('');
    const ld = { '@context': 'https://schema.org', '@type': 'WebPage', name: title, description: desc, url: BASE + p, inLanguage: lang, dateModified: new Date(snow.time).toISOString() };
    const tidy = s => ((lang === 'fr' ? s.replace(/ (?=[?:;!»%])/g, '\u00a0') : s)).replace(/(\d) (?=(?:cm|m|km\/[hu]|°C|hPa|%)(?![a-z]))/g, '$1\u00a0');
    const html = `<!DOCTYPE html>
<html lang="${lang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(desc)}">
  <link rel="canonical" href="${BASE}${p}">
${LANGS.map(l => `  <link rel="alternate" hreflang="${l}" href="${BASE}${pre(l)}${FC_PATH}">`).join('\n')}
  <link rel="alternate" hreflang="x-default" href="${BASE}${FC_PATH}">
  <meta property="og:type" content="website"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${BASE}${p}"><meta property="og:locale" content="${OG_LOCALE[lang]}">${OGIMG}
  <meta name="theme-color" content="#0c1217">
  <link rel="icon" href="${R}assets/img/favicon.svg" type="image/svg+xml">
  <link rel="icon" href="${R}assets/img/favicon-96.png" sizes="96x96" type="image/png">
  <script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>
  <link rel="stylesheet" href="${R}assets/css/home.css?v=${V}">
  <link rel="stylesheet" href="${R}assets/css/snow-ranking.css?v=${V}">
  <link rel="stylesheet" href="${R}assets/css/forecast-page.css?v=${V}">
</head>
<body>
  <header class="top">
    <a class="brand" translate="no" href="${R}${pre(lang)}"><svg viewBox="0 0 34 34" aria-hidden="true"><rect x="0.5" y="0.5" width="33" height="33" rx="5" fill="#1b2530"/><path d="M5 25 L13 13 L17 18 L21 11 L29 25 Z" fill="#bfe6ff"/></svg><b>Pistemeter</b></a>
    <span class="pick"></span>
    <nav class="langs" translate="no" aria-label="Langue / Language">${langs}</nav>
  </header>
  <main class="snowrank fcp" data-time="${snow.time}">
    <h1>${esc(L('Prévisions de neige dans les Alpes', 'Snow forecast for the Alps'))}</h1>
    <p class="when">${esc(L('Mis à jour le {0} (heure de Paris)', 'Updated on {0} (Paris time)', when))}</p>
    <p class="old" hidden>${esc(L('Ces chiffres ont plus de deux jours : la mise à jour est interrompue. Les pages des stations calculent la neige en direct.', 'These figures are more than two days old: updates have stopped. The resort pages compute the snow live.'))} <a href="${R}${pre(lang)}">${esc(L('Choisir une station', 'Choose a resort'))}</a></p>
    <div class="now">
    <h2 class="hl">${esc(tidy(head))}</h2>
    <p class="lede">${esc(tidy(lede))}</p>
    ${maps}
    ${say.length ? `<div class="say">${say.map(([h, t]) => `<div><h3>${esc(h)}</h3>${t.map(x => `<p>${esc(tidy(cap(x)))}</p>`).join('')}</div>`).join('')}</div>` : ''}
    <h2>${esc(L('La semaine, région par région', 'The week, region by region'))}</h2>
    <p>${esc(L('Neige fraîche de chaque jour à mi-pistes, en cm : la moitié des domaines de la région en reçoit plus, l’autre moitié moins. En petit, l’altitude jusqu’où il peut pleuvoir.', 'Fresh snow each day half-way up the runs, in cm: half of the region’s ski areas get more, half get less. In small, the height up to which it may rain.'))}</p>
    <div class="wrap">${week}</div>
    <h2>${esc(L('Où tombe la neige', 'Where the snow falls'))}</h2>
    <div class="spans" role="group"><button type="button" data-s="0" aria-pressed="true">${esc(L('D’ici {0} soir', 'By {0} evening', d3))}</button><button type="button" data-s="1" aria-pressed="false">${esc(L('D’ici {0} soir', 'By {0} evening', d6))}</button>${key}</div>
    <div class="amap"><div><img src="${R}assets/img/alps-relief.jpg?v=${V}" width="2304" height="1536" alt="${esc(L('Les Alpes : un cercle par domaine skiable, plus grand quand il y tombe plus de neige', 'The Alps: one circle per ski area, larger where more snow falls'))}" loading="lazy"><svg viewBox="0 0 1000 ${Math.round(1000 * 1536 / 2304)}">${dots}</svg></div></div>
    <h2>${esc(L('Station par station', 'Resort by resort'))}</h2>
    <div class="chips" role="group" aria-label="${esc(L('Pays', 'Country'))}"><button type="button" data-c="" aria-pressed="true">${esc(L('Toutes les Alpes', 'All the Alps'))} <small>${rows.length}</small></button>${cs.map(([c, t, k]) => `<button type="button" data-c="${c}" aria-pressed="false">${esc(t)} <small>${k}</small></button>`).join('')}</div>
    <div class="wrap"><table data-first="${FIRST}"><thead><tr><th scope="col" class="n r">${esc(L('Rang', 'Rank'))}</th><th scope="col">${esc(L('Domaine', 'Ski area'))}</th>${th(2, L('D’ici {0}', 'By {0}', d3), L('à mi-pistes', 'half-way up'), true)}${th(3, L('D’ici {0}', 'By {0}', d6), L('à mi-pistes', 'half-way up'))}${th(4, L('En haut, d’ici {0}', 'At the top, by {0}', d3))}${th(5, L('Pluie jusqu’à', 'Rain up to'), L('d’ici {0}', 'by {0}', d3))}</tr></thead>
    <tbody>
${rows.map(tr).join('\n')}
    </tbody></table></div>
    <p><button type="button" class="all" hidden>${esc(L('Afficher les {0} domaines', 'Show all {0} ski areas', rows.length))}</button></p>
    </div>
    <h2>${esc(L('Peut-on s’y fier ?', 'Can you rely on it?'))}</h2>
    <p>${esc(tidy(L('Nous comparons nos prévisions à la neige mesurée à la main dans {0} stations de mesure. La veille, elles ont vu venir {1} % des journées à 5 cm et plus ; parmi celles qu’elles annonçaient, {2} % n’ont pas tenu leurs promesses. À cinq jours : {3} % et {4} %.', 'We compare our forecasts with snow measured by hand at {0} measuring stations. One day ahead, they saw {1}% of the days with 5 cm or more coming; {2}% of those they announced did not happen. Five days ahead: {3}% and {4}%.', F.stations, ...[F.d1, F.d5].flatMap(x => [Math.round(x.seen * 100), Math.round(x.false * 100)]))))} <a href="${R}${pre(lang)}precision/">${esc(L('Tous les résultats du test', 'All the test results'))} →</a></p>
    <p>${esc(tidy(L('En petit sous les totaux, la fourchette probable : environ 8 fois sur 10, la neige mesurée s’y trouve. Les totaux vont de demain matin au soir indiqué. Le texte est écrit automatiquement à partir des chiffres, sans relecture.', 'The small figures under the totals are the likely range: the measured snow falls within it about 8 times in 10. Totals run from tomorrow morning to the evening shown. The text is written automatically from the figures and is not proofread.')))}</p>
    <p class="src">${wx ? `${esc(L('Cartes : dessinées par Pistemeter d’après la prévision du Centre européen, ECMWF (CC BY 4.0), calcul du {0}', 'Maps: drawn by Pistemeter from the ECMWF forecast (CC BY 4.0), run of {0}', first(fmt({ day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit', timeZone: 'UTC' }, wx.run + ':00Z')) + ' UTC'))} · ${esc(L('côtes : Natural Earth', 'coastlines: Natural Earth'))} · ` : ''}${esc(L('neige : prévisions', 'snow: forecasts by'))} <a href="https://open-meteo.com/" target="_blank" rel="noopener">Open-Meteo.com</a> (CC BY 4.0) · ${esc(L('pistes', 'runs'))} © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a></p>
    <p><a href="${R}${pre(lang)}enneigement/">${esc(L('La neige déjà au sol, station par station', 'The snow already on the ground, resort by resort'))} →</a></p>
  </main>
  <script type="module" src="${R}assets/js/snow-ranking.js?v=${V}"></script>
  <script type="module" src="${R}assets/js/forecast-page.js?v=${V}"></script>
</body>
</html>
`;
    fs.mkdirSync(p, { recursive: true }); fs.writeFileSync(`${p}index.html`, stats(html)); pages.push({ p, lang, landing: FC_PATH });
  }
  console.log('snow forecast page:', rows.length, 'areas,', frames.length, 'maps, most', rows[0].d.id, Math.round(rows[0].s3), 'cm');
}
function lead() { const x = read('scripts/forecast/lead-times.json'); return { stations: x.stations, d1: x.leads.find(l => l.d === 1), d5: x.leads.find(l => l.d === 5) }; }
