// Lists every translatable string, keyed by its French text (the lookup key of the DE / IT / NL dictionaries in
// assets/i18n/<lang>.json):
//   - L('fr', 'en', ...args) and Lin(lang, 'fr', 'en', ...args) calls in the apps and the page build;
//   - the keyed strings of the weather app (STR in assets/js/i18n.js);
//   - { fr: '…', en: '…' } config texts (and webcam captions subFr / subEn) (assets/js/areas/*.js, config.js, assets/pistes/js/area.js).
// Fails if an L() call's first two arguments are not constant strings, since such a string could never be found.
// Usage: node scripts/i18n-catalogue.mjs [out.json]      write the catalogue { fr: { en, at: [...] } }
//        node scripts/i18n-catalogue.mjs --check          every dictionary has every string, with the English
//                                                         string's {n} placeholders and HTML tags
import fs from 'node:fs'; import path from 'node:path';
const FILES = [
  ...['assets/js', 'assets/js/areas', 'assets/pistes/js'].flatMap(d => fs.readdirSync(d).filter(f => f.endsWith('.js')).map(f => `${d}/${f}`)),
  'scripts/build-pages.mjs', 'scripts/baked-now.mjs', 'scripts/analyses.mjs', 'scripts/records.mjs', 'scripts/starts.mjs', 'scripts/passes-alps.mjs', 'scripts/wildlife.mjs', 'scripts/holidays.mjs', 'scripts/carbon.mjs', 'scripts/contact.mjs', 'scripts/snow-ranking.mjs', 'scripts/forecast-page.mjs', 'scripts/ski-finder.mjs', 'scripts/compare.mjs', 'scripts/accuracy-page.mjs', 'scripts/run-text.mjs', 'scripts/area-page.mjs', 'scripts/day-heads.mjs',
];
const cat = {}; const bad = [];
const STR = String.raw`'(?:[^'\\\n]|\\.)*'|"(?:[^"\\\n]|\\.)*"|` + '`(?:[^`\\\\$]|\\\\.)*`';
const call = new RegExp(String.raw`(?<![\w.$])(?:L\(|Lin\(\s*\w+\s*,)\s*(${STR})\s*,\s*(${STR})`, 'g');
const any = /(?<![\w.$])(?:L|Lin)\(/g;
const obj = new RegExp(String.raw`(?<![\w$])(?:fr|subFr):\s*(${STR})\s*,\s*(?:en|subEn):\s*(${STR})`, 'g');
const unq = s => s.slice(1, -1).replace(/\\(.)/g, '$1');
const add = (fr, en, at) => { if (!fr.trim() || fr === en && !/[a-zà-ÿ]{3}/i.test(fr)) return; (cat[fr] ??= { en, at: [] }).at.push(at); };
const line = (src, i) => src.slice(0, i).split('\n').length;
for (const f of FILES) {
  const src = fs.readFileSync(f, 'utf8'); const short = f.replace(/^assets\//, '');
  const ok = new Set();
  for (const m of src.matchAll(call)) { ok.add(m.index); add(unq(m[1]), unq(m[2]), `${short}:${line(src, m.index)}`); }
  // definitions and wrappers: L = (fr, en, ...) => Lin(lang, fr, en, ...)
  for (const m of src.matchAll(any)) if (!ok.has(m.index) && !/^\s*\/\//.test(src.slice(src.lastIndexOf('\n', m.index) + 1, m.index)) && !/^(L|Lin)\((\w+, )?fr, en/.test(src.slice(m.index, m.index + 20))) bad.push(`${short}:${line(src, m.index)}`);
  for (const m of src.matchAll(obj)) add(unq(m[1]), unq(m[2]), `${short}:${line(src, m.index)}`);
}
// the weather app's keyed strings
{
  const src = fs.readFileSync('assets/js/i18n.js', 'utf8');
  const block = k => { const i = src.indexOf(`  ${k}: {`); return src.slice(i, src.indexOf('\n  },', i)); };
  const pairs = b => Object.fromEntries([...b.matchAll(new RegExp(String.raw`'([\w.]+)':\s*(${STR})`, 'g'))].map(m => [m[1], unq(m[2])]));
  const fr = pairs(block('fr')), en = pairs(block('en'));
  for (const [k, v] of Object.entries(fr)) add(v, en[k] ?? v, `js/i18n.js:${k}`);
}

if (bad.length) { console.error('L() calls without constant strings:\n' + bad.join('\n')); process.exit(1); }
const keys = Object.keys(cat);
if (process.argv[2] !== '--check') {
  console.log(`${keys.length} distinct strings, ${keys.reduce((t, k) => t + k.length, 0)} characters`);
  if (process.argv[2]) fs.writeFileSync(process.argv[2], JSON.stringify(cat, null, 1));
} else {
  const ph = s => [...s.matchAll(/\{(\d+)\}/g)].map(m => m[1]).sort().join(',');
  const tags = s => [...s.matchAll(/<\/?([a-z]+)[^>]*>/gi)].map(m => m[0].replace(/>[^<]*$/, '>')).sort().join('');
  let fail = 0;
  for (const l of ['de', 'it', 'nl']) {
    const p = `assets/i18n/${l}.json`; const d = fs.existsSync(p) ? JSON.parse(fs.readFileSync(p, 'utf8')) : {};
    const missing = keys.filter(k => typeof d[k] !== 'string' || !d[k].trim());
    const wrong = keys.filter(k => typeof d[k] === 'string' && (ph(d[k]) !== ph(cat[k].en) || tags(d[k]) !== tags(cat[k].en)));
    const extra = Object.keys(d).filter(k => !cat[k]);
    console.log(`${l}: ${keys.length - missing.length}/${keys.length} translated, ${wrong.length} with other placeholders or tags than English, ${extra.length} unused`);
    for (const k of wrong.slice(0, 10)) console.log(`  ${l} ${JSON.stringify(k).slice(0, 80)}\n    en: ${cat[k].en.slice(0, 120)}\n    ${l}: ${d[k].slice(0, 120)}`);
    if (missing.length || wrong.length) fail = 1;
  }
  process.exit(fail);
}
