// Snowfall-event post (Instagram, an extra on top of the daily series; owner, 21 Dec 2026). Run every morning by social-event.yml.
// Reads the site's own 3-day forecast of every ski area (<id>/data/snowprofile.json, saved hourly by "Update data" on the branch
// "live": fresh snow per day at every 200 m of height), takes each area's top lift, and looks for
//   - a big fall: at least BIG cm in 48 h at the top of some area, or
//   - the season's first widespread snow: at least WIDE_SHARE of the areas with WIDE_CM cm or more in 48 h, the first time since 1 October.
//     Only in October–November: the history knows only our own posts, so later in the season 'first' could be false
//     (22 Dec 2026: 'first real snow of the season' was held, the archive shows the first one comes by 19 Nov).
// Thresholds chosen from four winters of archived forecasts (2022-23 to 2025-26, Open-Meteo, the same rule at each area's top):
// see the comment at THRESHOLDS. At most one event post every GAP days, and never two for the same storm.
// When there is one: a reel (ev.mp4, cover ev.jpg; two pictures until 24 Dec 2026) in social/event/<date>/ and its post in social/event/event.json (ok: null).
// Since 28 Dec 2026 (owner) the reel of a big fall is the snow reel (snow-reel.mjs), the same as the Thursday radar's: so no alert on a Thursday with a radar,
// nor in the two days after one. The bars below remain for the season's first snow, and when that reel fails or its total stays under BIG (a fall that is mostly today's).
// Nothing is posted here. The owner answers "ok" (posts now) or "no" in the GitHub issue the workflow opens (social-event-approve.yml).
// With AUTO_OK=1 (owner, 21 Dec 2026) a post nobody answered goes out on its own two hours after it was made, the same day, if it passes
// checks.mjs; one that fails waits for an explicit ok.
//   node scripts/social/snow-event.mjs check [--date YYYY-MM-DD] [--force]   prints event=1 (GITHUB_OUTPUT) when a post was made
//   node scripts/social/snow-event.mjs due     prints due=1 when today's post may go out on its own now, held=<why> when a check failed
import fs from 'node:fs'; import path from 'node:path';
import * as L from './lib.mjs'; import { check } from './checks.mjs'; import { snowReel, snowCaption } from './snow-reel.mjs';
const { esc, num, MARK, CSS, W } = L;

// THRESHOLDS (see the header). Archive, Nov–Apr, at most one post every 4 days: ≥ 50 cm would have fired 18 / 24 / 9 / 16 times in
// 2022-23 / 23-24 / 24-25 / 25-26, ≥ 60 cm 14 / 20 / 7 / 12, ≥ 80 cm 6 / 13 / 5 / 6. 60 cm: about two a month, more in a snowy winter.
// 40 % of areas with ≥ 10 cm in 48 h was first reached on 3 Nov 2022, 1 Nov 2023, 19 Nov 2024, 1 Nov 2025 (the archive starts 1 Nov).
export const BIG = 60, WIDE_CM = 10, WIDE_SHARE = 0.4, GAP = 4;
const FILE = 'social/event/event.json', arg = k => (process.argv.includes(k) ? process.argv[process.argv.indexOf(k) + 1] : null);
const today = arg('--date') || new Date().toISOString().slice(0, 10), force = process.argv.includes('--force');
const out = (k, v) => { if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, `${k}=${v}\n`); };
const say = s => { console.log(s); if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, s + '\n'); };

if (process.argv[2] === 'due') {
  const j = fs.existsSync(FILE) ? JSON.parse(fs.readFileSync(FILE, 'utf8')) : null, why = s => { say(s); process.exit(0); };
  if (!j?.date || j.posted) why('No event post waiting.');
  if (j.ok === false) why('The owner said no.');
  if (j.date !== today) why(`The event post of ${j.date} is too old to go out on its own.`);
  if (j.held) why(`Held, waits for the owner's ok: ${j.held}`);
  if (j.ok !== true && process.env.AUTO_OK !== '1') why('Waiting for the owner\'s ok (automatic posting is off).');
  if (j.ok !== true && Date.now() - Date.parse(j.made) < 2 * 3600e3) why('Made less than two hours ago: waiting for an answer.');
  const bad = j.ok === true ? [] : check(j, 'social/event', [...L.history(), ...(j.history || []).map(h => ({ ...h, title: undefined }))]);
  if (bad.length) { j.held = bad.join('; '); fs.writeFileSync(FILE, JSON.stringify(j, null, 1)); out('held', j.held); why(`Not posted on its own: ${j.held}`); }
  out('due', 1); why(`Goes out now: ${j.title}`);
}

// every area: its top lift, its forecast at that height, day by day
const rows = [];
for (const d of L.DOMS) {
  const f = `${d.id}/data/snowprofile.json`; if (!fs.existsSync(f)) continue;
  const p = JSON.parse(fs.readFileSync(f, 'utf8')); if (!p.fc?.days?.length || Date.now() - Date.parse(p.time) > 36 * 3600e3) continue; // only fresh forecasts
  const top = Math.max(...d.villages.filter(v => v.top != null).map(v => v.top)); if (!isFinite(top)) continue;
  const [z0, z1] = p.fc.z, at = c => { if (!c?.length) return 0; const step = (z1 - z0) / (c.length - 1), i = Math.min(c.length - 1, Math.max(0, Math.floor((top - z0) / step + 1e-9))); return c[i] || 0; };
  const day = p.fc.days.map(x => ({ date: x.date, cm: at(x.cm), line: x.line }));
  let best = 0, from = 0; for (let i = 0; i + 1 < day.length; i++) { const s = day[i].cm + day[i + 1].cm; if (s > best) { best = s; from = i; } }
  if (day.length === 1) best = day[0].cm;
  rows.push({ id: d.id, name: L.short(d.name), country: d.country || 'FR', top, day, cm48: best, from });
}
rows.sort((a, b) => b.cm48 - a.cm48);
if (rows.length < 40) { say(`Only ${rows.length} areas with a fresh forecast: no event check today.`); process.exit(0); }
// history: what was posted (post-instagram.mjs appends { id, at, kind, key: 'event/<date>' }); `ev` (big / wide) is added here
const prev = fs.existsSync(FILE) ? JSON.parse(fs.readFileSync(FILE, 'utf8')) : { history: [] };
const hist = (prev.history || []).map(h => ({ ...h, date: h.date || h.key?.slice(6), ev: h.ev || (h.key === prev.key ? prev.ev : undefined) }));
if (!force && prev.date === today && !prev.posted) { say(`Today's event post is already made (${prev.title}): waiting for the owner's ok.`); process.exit(0); }
const season = (today.slice(5) >= '10-01' ? today.slice(0, 4) : String(+today.slice(0, 4) - 1)) + '-10-01';
const wide = rows.filter(r => r.cm48 >= WIDE_CM).length / rows.length, firstWide = wide >= WIDE_SHARE && today.slice(5) >= '10-01' && today.slice(5) <= '11-30' && !hist.some(h => h.ev === 'wide' && h.date >= season);
const big = rows[0].cm48 >= BIG, last = hist.at(-1), days = last ? (Date.parse(today) - Date.parse(last.date)) / 864e5 : 99;
say(`${rows.length} areas; largest 48 h fall at the top: ${rows[0].name} ${Math.round(rows[0].cm48)} cm; ${Math.round(wide * 100)} % of areas ≥ ${WIDE_CM} cm${last ? `; last event post ${last.date}` : ''}`);
const kind = firstWide ? 'wide' : big ? 'big' : null;
if (!force && (!kind || days < GAP)) { say(kind ? `An event, but the last event post was ${days} days ago (minimum ${GAP}): nothing made.` : 'No snowfall event.'); process.exit(0); }
const radar = fs.existsSync('social/snow-radar.json') ? JSON.parse(fs.readFileSync('social/snow-radar.json', 'utf8')).posted?.at?.slice(0, 10) : null, since = radar ? (Date.parse(today) - Date.parse(radar)) / 864e5 : 99, md = today.slice(5);
if (!force && kind === 'big' && ((new Date(`${today}T12:00Z`).getUTCDay() === 4 && (md >= '11-15' || md <= '04-30')) || (since >= 0 && since <= 2))) { say('An event, but the snow radar shows it (today or in the last two days): nothing made.'); process.exit(0); }
const save = p => { fs.mkdirSync('social/event', { recursive: true }); fs.writeFileSync(FILE, JSON.stringify({ ...p, ok: null, posted: null, made: new Date().toISOString(), history: hist }, null, 1)); };
const files = { key: `event/${today}`, media: [`${today}/ev.mp4`], cover: `${today}/ev.jpg` };
if (kind !== 'wide' && process.env.EVENT_OLD !== '1') try {
  const r = await snowReel(path.join('social/event', today), 'ev', { today });
  if (r && (r.max >= BIG || force)) { const caption = snowCaption(r); save({ date: today, ev: kind, lang: 'en', ...files, keys: [r.rows[0].id], title: r.title, caption }); say(`Made: ${r.title} (${r.span}).`); out('event', 1); out('title', r.title); process.exit(0); }
  say(`The snow reel shows ${r ? r.max : 'under 20'} cm: the bars instead.`);
} catch (e) { say(`Snow reel failed (${e.message}): the bars instead.`); }

// ── texts ──
const loc = l => L.LOCALE[l];
const dname = (date, l, o = { weekday: 'long' }) => new Intl.DateTimeFormat(loc(l), { timeZone: 'UTC', ...o }).format(new Date(`${date}T12:00Z`));
const top = rows.filter(r => r.cm48 >= 1).slice(0, 10), A = rows[0], when = A.day[A.from], when2 = A.day[A.from + 1] || when;
const span = l => (when2 === when ? dname(when.date, l) : `${dname(when.date, l)}${l === 'fr' ? '–' : '–'}${dname(when2.date, l)}`);
const cm = v => `${Math.round(v)} cm`;
const nWide = rows.filter(r => r.cm48 >= WIDE_CM).length;
const lang = kind === 'wide' ? 'en' : L.second(top.map(r => r.id)); // the ten areas shown in several countries: English only
const named = top.slice(0, 3).map(r => r.name);
const head = {
  en: kind === 'wide' ? `First real snow of the season: ${nWide} ski areas get ${WIDE_CM} cm or more` : `Up to ${cm(A.cm48)} of fresh snow in 48 hours at ${A.name}`,
  fr: kind === 'wide' ? `Premières vraies neiges de la saison : ${nWide} domaines à ${WIDE_CM} cm ou plus` : `Jusqu’à ${cm(A.cm48)} de neige fraîche en 48 heures à ${A.name}`,
  de: kind === 'wide' ? `Der erste richtige Schnee der Saison: ${nWide} Skigebiete mit ${WIDE_CM} cm oder mehr` : `Bis zu ${cm(A.cm48)} Neuschnee in 48 Stunden in ${A.name}`,
  it: kind === 'wide' ? `La prima vera neve della stagione: ${nWide} comprensori con ${WIDE_CM} cm o più` : `Fino a ${cm(A.cm48)} di neve fresca in 48 ore a ${A.name}`,
};
const list = l => top.slice(0, 5).map((r, i) => `${i + 1}. ${r.name}${l === 'fr' ? ' : ' : ': '}${cm(r.cm48)}`);
const caption = L.caption(lang, {
  en: [`${named.join(', ')}: ${head.en.charAt(0).toLowerCase() + head.en.slice(1)}, ${span('en')}.`, '', ...list('en'), '', 'Forecast at the top lift of each area, for the 48 hours with the most snow.'],
  fr: [`${head.fr}, ${span('fr')}.`, '', ...list('fr'), '', 'Prévision au sommet de chaque domaine, sur les 48 heures les plus neigeuses.'],
  de: [`${head.de}, ${span('de')}.`, '', ...list('de'), '', 'Prognose an der Bergstation jedes Skigebiets, für die 48 Stunden mit dem meisten Schnee.'],
  it: [`${head.it}, ${span('it')}.`, '', ...list('it'), '', 'Previsione in cima a ogni comprensorio, per le 48 ore con più neve.'],
}, [L.say(lang, { en: 'Snow forecast for every resort: pistemeter.com, link in bio', fr: 'Prévisions de toutes les stations : lien en bio', de: 'Prognosen für jedes Skigebiet: Link in der Bio.', it: 'Previsioni per tutte le stazioni: link in bio' }), L.LANGS,
  'Forecast: Pistemeter, from Open-Meteo models (ECMWF, Météo-France, MeteoSwiss, DWD…).', '',
  [...new Set([...named.slice(0, 3).map(L.tag), '#neige', '#skialpes'])].slice(0, 5).join(' ')]);
const X = t => (lang === 'en' ? '' : L.need(lang, t)); // the second language on the pictures

// ── reel: the number and the areas, then day by day for the five snowiest; it opens on the finished ranking; never text over a map or photo ──
const mx = Math.max(10, top[0]?.cm48 || 10), BX = v => Math.max(4, v / mx * 370), S2 = 6.8, HEAD = kind === 'wide' ? nWide : Math.round(A.cm48);
const B = 150 / Math.max(5, ...top.slice(0, 5).flatMap(r => r.day.map(x => x.cm)));
const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>${CSS}body{width:${W}px;height:1920px;position:relative}</style></head><body><div class="abs" style="left:70px;top:226px">${MARK}</div>
<div id="s1"><div class="abs" style="left:70px;top:296px;width:900px;font:800 ${kind === 'wide' ? 84 : 150}px/1 var(--head)"><span id="n">${HEAD}</span>${kind === 'wide' ? ` areas, ${WIDE_CM}+ cm` : ' cm'}<div style="font:700 42px/1.15 var(--head);margin-top:10px">${kind === 'wide' ? 'The season’s first real snow' : `in 48 hours at ${esc(A.name)}`}</div><div class="fr" style="font:600 32px/1.25 var(--font);margin-top:8px;color:var(--ink-2)">${lang === 'en' ? '' : `${X({ fr: 'en 48 heures à', de: 'in 48 Stunden in', it: 'in 48 ore a' })} ${esc(A.name)} · `}${esc(span(lang))}</div></div>
${top.map((r, i) => `<div class="abs row" data-v="${r.cm48}" data-w="${BX(r.cm48).toFixed(1)}" style="left:70px;top:${672 + i * 76}px;width:950px;height:64px"><div style="position:absolute;left:0;top:10px;width:430px;font:700 31px/1.1 var(--head);white-space:nowrap;overflow:hidden" data-fit>${esc(r.name)}</div><div class="b" style="position:absolute;left:440px;top:12px;height:36px;background:#f3f5f6"></div><div class="v" style="position:absolute;top:9px;font:800 35px/42px var(--head);white-space:nowrap"></div></div>`).join('')}</div>
<div id="s2"><div class="abs" style="left:70px;top:296px;width:900px"><h1 style="font-size:72px">When it falls<small>${X({ fr: 'Quand elle tombe', de: 'Wann er fällt', it: 'Quando cade' })}</small></h1></div>
${top.slice(0, 5).map((r, i) => `<div class="abs" style="left:70px;top:${490 + i * 188}px;width:920px"><div style="font:700 36px/1 var(--head)">${esc(r.name)}<span style="font:500 26px/1 var(--font);color:var(--ink-3)"> · ${num(r.top)} m</span></div><div style="display:flex;gap:16px;margin-top:16px">${r.day.map((x, k) => `<div style="width:290px"><div style="display:flex;align-items:center;gap:12px;height:40px"><div class="d" data-k="${k}" data-w="${Math.max(4, x.cm * B).toFixed(1)}" style="height:30px;background:#f3f5f6;flex:none"></div><b style="font:800 32px/1 var(--head);white-space:nowrap">${cm(x.cm)}</b></div><div style="font:600 22px/1.2 var(--font);color:var(--ink-2);white-space:nowrap;margin-top:6px">${esc(dname(x.date, 'en', { weekday: 'short', day: 'numeric' }))}${x.line ? ` · snow from ${num(x.line[1])} m` : ''}</div></div>`).join('')}</div></div>`).join('')}</div>
<div class="abs foot" style="left:70px;top:1480px;width:850px"><b>Fresh snow forecast at each area’s top lift, the 48 hours with the most snow.${lang === 'en' ? '' : `<br>${X({ fr: 'Neige fraîche prévue au sommet de chaque domaine, sur 48 heures.', de: 'Neuschnee an der Bergstation jedes Skigebiets, in 48 Stunden.', it: 'Neve fresca prevista in cima a ogni comprensorio, in 48 ore.' })}`}</b><br><span id="f2">“Snow from”: the height above which it falls as snow${lang === 'en' ? '' : ` (${X({ fr: 'neige à partir de', de: 'Schnee ab', it: 'neve da' })})`}.<br></span>Forecast: Pistemeter, from Open-Meteo models</div>
<script>const ez=x=>1-Math.pow(1-Math.min(Math.max(x,0),1),3),$=i=>document.getElementById(i),R=[...document.querySelectorAll('.row')],DD=[...document.querySelectorAll('.d')];
window.render=t=>{const two=ez((t-${S2})/.4);$('s1').style.opacity=1-two;$('s2').style.opacity=two;$('f2').style.opacity=two;$('n').textContent=Math.round(${HEAD}*ez((t-.2)/1.8));
R.forEach((e,i)=>{const p=ez((t-1.2-i*.22)/.9),w=e.dataset.w*p;e.style.opacity=p>0?1:0;e.querySelector('.b').style.width=w+'px';const v=e.querySelector('.v');v.style.left=(440+w+14)+'px';v.textContent=Math.round(e.dataset.v*p)+' cm';});
DD.forEach(e=>{const p=ez((t-${S2}-.4-e.dataset.k*.8)/.7);e.style.width=e.dataset.w*p+'px';e.nextElementSibling.style.opacity=p;});};window.render(0);</script></body></html>`;
const dir = path.join('social/event', today); fs.mkdirSync(dir, { recursive: true });
const b = await L.browser();
try { const pg = await L.page(b, html, 1920); await L.film(pg, path.join(dir, 'ev.mp4'), 1920, 12, 6.2, 6.2); await pg.close(); } finally { await b.close(); }
save({ date: today, ev: kind, lang, ...files, keys: [A.id], title: head.en, caption: L.mention(caption, top.slice(0, 5).map(r => r.id), true) });
say(`Made: ${head.en} (${span('en')}).`); out('event', 1); out('title', head.en);
