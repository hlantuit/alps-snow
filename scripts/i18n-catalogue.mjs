// Lists every translatable string: each L('fr', 'en', ...args) or Lin(lang, 'fr', 'en', ...args) call in assets/js, keyed by its French text (the lookup
// key for DE / IT / NL dictionaries). Fails if an L() call's first two arguments are not constant strings, since such a
// string could never be found in a dictionary. Usage: node scripts/i18n-catalogue.mjs [out.json]
import fs from 'node:fs'; import path from 'node:path';
const dir = 'assets/js'; const cat = {}; const bad = [];
const STR = String.raw`'(?:[^'\\\n]|\\.)*'|"(?:[^"\\\n]|\\.)*"`;
const call = new RegExp(String.raw`(?<![\w.$])(?:L\(|Lin\(\s*\w+\s*,)\s*(${STR})\s*,\s*(${STR})`, 'g');
const any = /(?<![\w.$])(?:L|Lin)\(/g;
const unq = s => s.slice(1, -1).replace(/\\(.)/g, '$1');
for (const f of fs.readdirSync(dir).filter(f => f.endsWith('.js') && f !== 'i18n.js')) { // i18n.js only defines the helpers
  const src = fs.readFileSync(path.join(dir, f), 'utf8');
  const ok = new Set();
  for (const m of src.matchAll(call)) { ok.add(m.index); const fr = unq(m[1]); (cat[fr] ??= { en: unq(m[2]), at: [] }).at.push(`${f}:${src.slice(0, m.index).split('\n').length}`); }
  for (const m of src.matchAll(any)) if (!ok.has(m.index) && !/^(L|Lin)\((l, )?fr, en/.test(src.slice(m.index, m.index + 16))) bad.push(`${f}:${src.slice(0, m.index).split('\n').length}`);
}
console.log(`${Object.keys(cat).length} distinct strings`);
if (process.argv[2]) fs.writeFileSync(process.argv[2], JSON.stringify(cat, null, 1));
if (bad.length) { console.error('L() calls without constant strings:\n' + bad.join('\n')); process.exit(1); }
