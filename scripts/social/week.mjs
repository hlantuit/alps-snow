// The week's Instagram posts: prepared on Sunday, approved by the owner, then posted one a day.
//   node scripts/social/week.mjs prepare [monday]        makes Monday, Tuesday, Wednesday, Friday and Saturday (series.mjs) in social/week/
//   node scripts/social/week.mjs reply "<the owner's words>"   ok · ok except tue · no wed · new tue (a new one is made and waits for an ok)
//   node scripts/social/week.mjs remake sat              the same post (same run or area) drawn again with today's scripts; its ok is kept
//   node scripts/social/week.mjs today                   today's post as social/week/today.json (Sunday's is made now); output none=1 when nothing is due
// week.json may also hold `extra`: posts for days outside the week (date, ok, media in a subfolder), posted the same way.
//   node scripts/social/week.mjs posted                  after post-instagram.mjs: notes it in week.json and history.json
// Approval (owner, 21 Dec 2026): with AUTO_OK=1 a post nobody answered (ok: null) goes out from Monday 12:00 UTC of its week, if it passes
// checks.mjs; one that fails waits for an explicit ok (output held=<why>). `no` always wins. Without AUTO_OK only `ok: true` is posted.
// Thursday's snow radar (social.yml) and Sunday's check are made from that day's figures and need no ok.
// social/week/index.html shows the week (not indexed, not linked). Env TODAY=YYYY-MM-DD, WEEK_DIR=<folder> for a test.
// social/plan.json may put another series on a day ({ "2026-12-28": { "kind": "sun", "area": "livigno" } }); `new mon` then draws another area of that series.
import fs from 'node:fs'; import path from 'node:path'; import { spawnSync } from 'node:child_process'; import * as L from './lib.mjs'; import * as SERIES from './series.mjs'; import * as SUN from './sun-stories.mjs'; import { check } from './checks.mjs';
const S = { ...SERIES, ...SUN }, DIR = process.env.WEEK_DIR || 'social/week', FILE = `${DIR}/week.json`, DAYS = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'], KIND = { mon: 'run', tue: 'blog', wed: 'duel', fri: 'sun', sat: 'mountain' };
const PLAN = fs.existsSync('social/plan.json') ? JSON.parse(fs.readFileSync('social/plan.json', 'utf8')) : {};
const EXTRA = { follow: 'stay in the sun all day', sunback: 'the sun comes back', intro: 'what Pistemeter is', guess: 'guess the colour' }; // series without a day of their own (sun-stories.mjs), only from plan.json
const LABEL = { mon: 'Monday: one run, measured', tue: 'Tuesday: from the blog', wed: 'Wednesday: duel', thu: 'Thursday: snow radar', fri: 'Friday: where is the sun?', sat: 'Saturday: one mountain, every run', sun: 'Sunday: what really fell' };
const [cmd, ...rest] = process.argv.slice(2), out = (k, v) => { console.log(`${k}=${v}`); if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, `${k}=${v}\n`); };
const today = process.env.TODAY || new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Paris' }).format(new Date()), add = (d, n) => new Date(Date.parse(`${d}T12:00Z`) + n * 864e5).toISOString().slice(0, 10), dow = d => (new Date(`${d}T12:00Z`).getUTCDay() + 6) % 7;
const load = () => JSON.parse(fs.readFileSync(FILE, 'utf8')), save = w => { fs.writeFileSync(FILE, JSON.stringify(w, null, 1)); page(w); };

// Tuesday (owner, 28 Dec 2026): a reel of one blog post. plan.json names it ({ "kind": "blog", "slug": "records" }); a new article must be online by the Saturday
// before. Not there yet: the next planned one, then any other never posted; none left: null, and the guess is made instead.
const BLOG = 'social/blog-reel.json';
function blog(d, date, refused) {
  const done = new Set([...JSON.parse(fs.readFileSync(BLOG, 'utf8')).history.map(h => h.key), ...L.history().filter(h => h.kind === 'blog').flatMap(h => h.keys), ...refused.flat()]);
  const have = fs.readdirSync('content/analyses').filter(f => /^\d{4}-\d\d-\d\d-/.test(f)).sort().map(f => f.slice(11)), planned = Object.entries(PLAN).filter(([, p]) => p.kind === 'blog').sort().map(([, p]) => p.slug);
  for (const slug of new Set([PLAN[date]?.slug, ...planned, ...have])) {
    if (!have.includes(slug) || done.has(slug)) continue;
    const r = spawnSync(process.execPath, ['scripts/social/blog-reel.mjs', '--slug', slug], { stdio: 'inherit', env: { ...process.env, REEL_OUT: DIR, REEL_NAME: d } }), f = `${DIR}/${d}.json`;
    if (r.status !== 0 || !fs.existsSync(f)) { console.error(`${d}: no reel of ${slug}, the next one`); continue; }
    const j = JSON.parse(fs.readFileSync(f, 'utf8')); fs.rmSync(f); return { kind: 'blog', lang: 'en', keys: [slug], media: [`${d}.mp4`], cover: `${d}.jpg`, title: j.title.en, caption: j.caption };
  }
  return null;
}
async function make(w, days) {
  fs.mkdirSync(DIR, { recursive: true });
  for (const d of days) { // a fresh browser for each: the 3D scenes use a lot of memory
    const old = w.days[d], n = (old?.try || 0) + 1, date = add(w.monday, DAYS.indexOf(d)), kind0 = (n > 1 && ['sunback', 'intro'].includes(PLAN[date]?.kind) ? null : PLAN[date]?.kind) || KIND[d], force = n === 1 ? PLAN[date]?.area : undefined;
    L.pending.length = 0; L.pending.push(...Object.values(w.days), ...(old?.refused || []).map(keys => ({ kind, keys })));
    let p = kind0 === 'blog' ? blog(d, date, [...(old?.refused || []), ...(old ? [old.keys] : [])]) : null; const kind = kind0 === 'blog' && !p ? 'guess' : kind0;
    for (let i = 0; !p; i++) { const b = await L.browser(); try { p = await S[kind](b, DIR, L.rng(`${date}/${n}`), date, force, d); } catch (e) { if (i === 1) throw e; console.error(`${d}: ${e.message.split('\n')[0]}, once more`); } finally { await b.close().catch(() => {}); } }
    delete p.curve; p.caption = L.mention(p.caption, p.keys);
    w.days[d] = { date, kind, try: n, ok: null, ...p, refused: [...(old?.refused || []), ...(old ? [old.keys] : [])] }; console.log(`${d}: ${p.title}`);
  }
}
function page(w) {
  const day = d => new Intl.DateTimeFormat('en-GB', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }).format(new Date(`${d}T12:00Z`)), v = encodeURIComponent(w.made), name = d => { const k = w.days[d]?.kind; return !k || k === KIND[d] ? LABEL[d] : `${LABEL[d].split(':')[0]}:${EXTRA[k] ? ` ${EXTRA[k]}` : LABEL[Object.keys(KIND).find(x => KIND[x] === k)].split(':')[1]}`; };
  const block = d => { const p = w.days[d]; if (!p) return `<section><h2>${LABEL[d]}</h2><p>Made on the day, from that day's figures.</p></section>`;
    return `<section><h2>${name(d)} <em class="${p.ok === false ? 'no' : ''}">${p.posted ? 'posted' : p.ok ? 'approved' : p.ok === false ? 'will not be posted' : 'waiting for your ok'}</em></h2><p>${day(p.date)} · ${L.esc(p.title)}</p><div class="m">${p.media.map(f => (f.endsWith('.mp4') ? `<video controls playsinline muted loop preload="metadata" poster="${p.cover}?v=${v}" src="${f}?v=${v}"></video>` : `<img src="${f}?v=${v}" alt="">`)).join('')}</div><details><summary>Caption</summary><pre>${L.esc(p.caption)}</pre></details></section>`; };
  fs.writeFileSync(`${DIR}/index.html`, `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Instagram, week of ${day(w.monday)}</title><style>@font-face{font-family:'Sofia Sans';font-weight:200 900;src:url(../../assets/fonts/sofia-sans-latin-wght-normal.woff2)}@font-face{font-family:'Sofia Sans Semi Condensed';font-weight:200 900;src:url(../../assets/fonts/sofia-sans-semi-condensed-latin-wght-normal.woff2)}body{margin:0 auto;max-width:900px;padding:24px 16px 60px;background:#11181f;color:#f3f5f6;font:18px/1.45 'Sofia Sans',system-ui,sans-serif}h1,h2{font-family:'Sofia Sans Semi Condensed',system-ui,sans-serif;line-height:1.1}h1{font-size:38px}h2{font-size:27px;margin:44px 0 4px}em{font:600 16px/1 'Sofia Sans',system-ui;color:#11181f;background:#f3f5f6;padding:4px 9px;border-radius:4px;vertical-align:middle}em.no{background:#ffd630}p{margin:0 0 12px;color:#b3bec8}.m{display:flex;gap:10px;flex-wrap:wrap}video,img{width:min(100%,400px);display:block;background:#1b2530}pre{white-space:pre-wrap;font:inherit;color:#b3bec8}summary{cursor:pointer;margin-top:10px}</style></head><body><h1>Instagram, week of ${day(w.monday)}</h1><p>Answer in the GitHub issue: ok · ok except tue · new wed</p>${DAYS.map(block).join('')}</body></html>`);
}

if (cmd === 'prepare') {
  const monday = rest[0] || add(today, 7 - dow(today)); if (dow(monday) !== 0) throw new Error(`${monday} is not a Monday`);
  if (fs.existsSync(FILE) && load().monday === monday) { out('none', 1); process.exit(0); } // already prepared: a second start changes nothing
  const w = { monday, made: new Date().toISOString(), days: {} }; await make(w, Object.keys(KIND)); save(w); out('monday', monday);
} else if (cmd === 'remake') {
  const w = load(), d = rest[0], old = w.days[d]; if (!old) throw new Error(`${d}: nothing prepared`); if (old.posted) throw new Error(`${d}: already posted`);
  if (PLAN[old.date]?.kind === 'intro') { // the introduction reel (intro.mjs) takes the place of the post prepared for that day; asked for by the owner, so approved
    const r = spawnSync(process.execPath, ['scripts/social/intro.mjs', DIR, d], { stdio: 'inherit' }); if (r.status !== 0) throw new Error('the introduction reel was not made');
    const p = JSON.parse(fs.readFileSync(`${DIR}/${d}.json`, 'utf8')); fs.rmSync(`${DIR}/${d}.json`);
    w.days[d] = { date: old.date, try: old.try, refused: old.refused, ...p, ok: true }; w.made = new Date().toISOString(); const bad = check({ ...w.days[d], key: `${old.date}/${d}` }, DIR, L.history()); if (bad.length) throw new Error(bad.join('; ')); save(w); out('remade', d); process.exit(0);
  }
  if (old.keys.length !== 1) throw new Error(`${d}: only for a post about one run or area`);
  if (!['run', 'sun', 'mountain', 'follow', 'sunback'].includes(old.kind)) throw new Error(`${old.kind}: this series cannot be asked for one run or area`);
  const b = await L.browser(); let p; try { p = await S[old.kind](b, DIR, L.rng(old.date), old.date, old.keys[0], d); } finally { await b.close(); }
  if (p.keys[0] !== old.keys[0]) throw new Error(`asked for ${old.keys[0]}, got ${p.keys[0]}`);
  delete p.curve; p.caption = L.mention(p.caption, p.keys); delete old.alt; w.days[d] = { ...old, ...p }; w.made = new Date().toISOString(); const bad = check({ ...w.days[d], key: `${old.date}/${d}` }, DIR, L.history()); if (bad.length) throw new Error(bad.join('; ')); save(w); out('remade', d); console.log(`${d}: ${p.title}, ${p.media.join()}`);
} else if (cmd === 'reply') {
  const w = load(), t = rest.join(' ').toLowerCase().trim(), days = s => Object.keys(w.days).filter(d => new RegExp(`\\b${d}`).test(s) && !w.days[d].posted);
  const m = t.match(/^(ok|yes|oui|no|non|skip|new)\b(.*)$/s); let say;
  if (!m) say = 'I did not understand. Answer with: ok · ok except tue · no wed · new tue';
  else if (m[1] === 'new') { const d = days(m[2]); if (!d.length) say = 'Which day? For example: new tue'; else { await make(w, d); w.made = new Date().toISOString(); say = `New: ${d.map(x => `${LABEL[x].split(':')[0]} (${w.days[x].title})`).join(', ')}. Look at it, then answer ok.`; } }
  else if (/^(no|skip)/.test(m[1])) { const d = days(m[2]); for (const x of d.length ? d : Object.keys(w.days)) if (!w.days[x].posted) w.days[x].ok = false; }
  else { const except = /except|sauf|not|but|pas/.test(m[2]), d = days(m[2]); if (m[2].trim().length > 1 && !d.length) say = 'Which day? For example: ok except tue'; else for (const x of Object.keys(w.days)) if (!w.days[x].posted) { if (!d.length) w.days[x].ok ??= true; else if (except) w.days[x].ok = !d.includes(x); else if (d.includes(x)) w.days[x].ok = true; } }
  say ??= Object.entries(w.days).map(([d, p]) => `- ${LABEL[d]}: ${p.posted ? 'posted' : p.ok ? 'goes out' : p.ok === false ? 'will not be posted' : 'waiting for your ok'}`).join('\n');
  save(w); if (process.env.ANSWER) fs.writeFileSync(process.env.ANSWER, say); console.log(say);
} else if (cmd === 'today') {
  const d = DAYS[dow(today)], T = `${DIR}/today.json`, none = s => { console.log(s); out('none', 1); process.exit(0); }; let p;
  const key = `${today}/${d}`; if (L.history().some(h => h.key === key)) none('already posted today');
  if (d === 'thu') none('Thursday: the snow radar (social.yml)');
  if (d === 'sun') {
    const md = today.slice(5); if (md < '11-15' && md > '04-30') none('no snow check in summer');
    // "Watch it snow" (snow-stake.mjs) in place of the check when plan.json asks for it; if it cannot be made or fails a check, the usual post
    const st = PLAN[today]?.kind === 'stake' ? PLAN[today] : null;
    if (st) {
      const f = `${DIR}/sun.json`; fs.rmSync(f, { force: true });
      const r = spawnSync(process.execPath, ['scripts/social/snow-stake.mjs', st.area, st.station, st.from, st.to, DIR, 'sun'], { stdio: 'inherit' }), q = r.status === 0 && fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : null, bad = q ? check({ ...q, key }, DIR, L.history()) : ['not made'];
      if (bad.length) console.log(`Watch it snow: ${bad.join('; ')}: the forecast check instead`); else p = q;
    }
    if (!p) { const r = spawnSync(process.execPath, ['scripts/social/snow-check.mjs', 'check', DIR], { stdio: 'inherit' }); if (r.status !== 0) throw new Error('snow check failed'); p = JSON.parse(fs.readFileSync(`${DIR}/sun.json`, 'utf8')); }
  } else { const w = fs.existsSync(FILE) ? load() : null; p = w?.extra?.find(x => x.date === today) || w?.days[d]; if (!p || p.date !== today) none('nothing prepared for today'); if (p.ok === false) none(`${p.title}: the owner said no, not posted`);
    if (p.ok !== true) { // nobody answered
      if (process.env.AUTO_OK !== '1') none(`${p.title}: not approved, not posted`);
      if (Date.now() < Date.parse(`${w.monday}T12:00:00Z`)) none(`${p.title}: no answer yet, goes out on its own from Monday 12:00 UTC`);
      const bad = check({ ...p, key }, DIR, L.history());
      if (bad.length) { out('held', bad.join('; ').replace(/\n/g, ' ')); none(`${p.title}: not posted on its own, it needs your ok: ${bad.join('; ')}`); }
      console.log(`${p.title}: no answer, checks passed, goes out on its own`);
    } }
  fs.writeFileSync(T, JSON.stringify({ generated: new Date().toISOString(), key, kind: p.kind, keys: p.keys, media: p.media, cover: p.cover, alt: p.alt, trial: p.trial, title: p.title, caption: p.caption, posted: null }, null, 1)); out('title', p.title);
} else if (cmd === 'posted') {
  const p = JSON.parse(fs.readFileSync(`${DIR}/today.json`, 'utf8')); if (!p.posted) throw new Error('nothing was posted');
  const h = fs.existsSync(L.HISTORY) ? JSON.parse(fs.readFileSync(L.HISTORY, 'utf8')) : []; if (!h.some(x => x.key === p.key)) h.push({ key: p.key, kind: p.kind, keys: p.keys, title: p.title, id: p.posted.id }); fs.writeFileSync(L.HISTORY, JSON.stringify(h, null, 1));
  if (p.kind === 'blog') { const j = JSON.parse(fs.readFileSync(BLOG, 'utf8')); if (!j.history.some(x => x.key === p.keys[0])) j.history.push({ ...p.posted, key: p.keys[0] }); fs.writeFileSync(BLOG, JSON.stringify(j, null, 1)); } // social.yml must not post it a second time
  const d = p.key.slice(11); if (fs.existsSync(FILE)) { const w = load(); const x = w.extra?.find(e => e.date === p.key.slice(0, 10)) || (w.days[d]?.date === p.key.slice(0, 10) ? w.days[d] : null); if (x) { x.posted = p.posted.id; save(w); } }
} else throw new Error('prepare | remake | reply | today | posted');
