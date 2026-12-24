// "What really fell" (Instagram, Sunday): Thursday's forecast against the snow measured since, at the snow stations near the ski areas.
//   node scripts/social/snow-check.mjs forecast   Thursday, with the snow radar: keeps the forecast of the next days at every station
//                                                 (social/snow-forecast.json), so that Sunday's post uses what was really said on Thursday
//   node scripts/social/snow-check.mjs check [out]  Sunday: reads the stations and makes the reel sun.mp4 (cover sun.jpg) and sun.json (a carousel until 24 Dec 2026)
//   TEST_WEEKEND=2026-12-11 … check               a past weekend (Friday's date) with Open-Meteo's archive of earlier forecasts (2 days ahead)
// Period: Friday 06 UTC to Sunday 06 UTC. Forecast: as the radar (precipitation × snow share, 1 mm = 1 cm) at the station's own height.
// Measured: the rises of the snow depth from one 06 UTC reading to the next, added up. Fresh snow settles, so this reads a little low:
// said on the picture. Each ski area is the median of its stations above 1200 m, within 12 km of it. Les Sybelles is treated like every other area.
import fs from 'node:fs'; import path from 'node:path';
import * as L from './lib.mjs'; import * as OBS from '../../assets/js/obs.js'; import { MF_RESOURCES } from '../../assets/js/config.js';
const { esc, num, MARK, CSS, W } = L, FILE = 'social/snow-forecast.json', HOME = 'les-sybelles', HOUR = 3600e3, DAY = 24 * HOUR;
const mode = process.argv[2], out = process.argv[3] || 'social', test = process.env.TEST_WEEKEND;
const iso = ms => new Date(ms).toISOString().slice(0, 10), key = ms => new Date(ms).toISOString().slice(0, 13).replace(/[-T]/g, '');

// candidate stations of every area, highest first
const stations = (await Promise.all(L.DOMS.map(async d => ({ ...d, mod: await import(`../../assets/js/areas/${d.id}.js`) })))).map(d => {
  const all = new Map(); for (const s of [...(d.mod.COMMON.snowStations || []), ...(d.mod.COMMON.stations || []), ...Object.values(d.mod.RESORTS).flatMap(v => [v.nivo, v.auto, ...(v.stations || [])])]) if (s?.lat && s.elev) all.set(`${OBS.srcOf(s)}:${s.id}`, s);
  const near = s => Math.min(...d.villages.filter(v => v.lat).map(v => L.dist([v.lon, v.lat], [s.lon, s.lat])));
  return { id: d.id, name: L.short(d.name), mf: d.mod.MF?.latest, st: [...all.entries()].map(([k, s]) => ({ k, src: OBS.srcOf(s), id: String(s.id), name: s.name, elev: s.elev, lat: s.lat, lon: s.lon, km: near(s) / 1000, mf: d.mod.MF?.latest })).filter(s => s.km <= 12).sort((a, b) => b.elev - a.elev) };
}).filter(d => d.st.length);
const uniq = [...new Map(stations.flatMap(d => d.st).map(s => [s.k, s])).values()];

async function getJson(url) { for (let i = 0; ; i++) { const r = await fetch(url); if (r.ok) return r.json(); if (i > 3) throw new Error(`${new URL(url).host}: ${r.status}`); await new Promise(s => setTimeout(s, 15000 * (i + 1))); } }
const frac = t => (t <= 0 ? 1 : t >= 2 ? 0 : 1 - t / 2);
// hourly fresh snow (cm) at every station: { 'src:id': { t0, cm: [...] } }
async function forecast(past) {
  const res = {}, suf = past ? '_previous_day2' : '';
  for (let i = 0; i < uniq.length; i += 100) {
    const part = uniq.slice(i, i + 100), q = new URLSearchParams({ latitude: part.map(s => s.lat).join(), longitude: part.map(s => s.lon).join(), elevation: part.map(s => s.elev).join(), hourly: `temperature_2m${suf},precipitation${suf}`, timezone: 'UTC', ...(past ? { start_date: past, end_date: iso(Date.parse(past) + 2 * DAY) } : { forecast_days: '5' }) });
    const j = [].concat(await getJson(`https://${past ? 'previous-runs-api' : 'api'}.open-meteo.com/v1/forecast?${q}`));
    part.forEach((s, k) => { const h = j[k].hourly, T = h[`temperature_2m${suf}`], P = h[`precipitation${suf}`]; res[s.k] = { t0: Date.parse(`${h.time[0]}Z`), cm: h.time.map((_, n) => (T[n] == null || P[n] == null ? null : +(P[n] * frac(T[n])).toFixed(2))) }; });
  }
  return res;
}
if (mode === 'forecast') {
  const now = new Date(), dow = now.getUTCDay() || 7, fri = Date.parse(iso(now.getTime() + ((5 - dow + 7) % 7 || 7) * DAY));
  fs.writeFileSync(FILE, JSON.stringify({ made: now.toISOString(), friday: iso(fri), stations: await forecast() })); console.log(`forecast kept for ${uniq.length} stations, weekend of ${iso(fri)}`); process.exit(0);
}

// ── Sunday ──
const F = test ? { made: null, friday: test, stations: await forecast(test) } : JSON.parse(fs.readFileSync(FILE, 'utf8'));
const t = [0, 1, 2].map(k => Date.parse(`${F.friday}T06:00Z`) + k * DAY), today = Date.now();
if (!test && (today < t[2] || today > t[2] + 2 * DAY)) throw new Error(`the forecast kept is for the weekend of ${F.friday}`);
// depths at 06 UTC: from the area's baked file when there is one, otherwise from the provider
const depth = {}, baked = {};
for (const d of stations) if (fs.existsSync(`${d.id}/data/obs.json`)) for (const [k, v] of Object.entries(JSON.parse(fs.readFileSync(`${d.id}/data/obs.json`, 'utf8')).stations || {})) (baked[k] ??= new Map()), (v.daily06 || []).forEach(r => baked[k].set(r.time, r.hs));
for (const s of uniq) if (baked[s.k]) depth[s.k] = t.map(x => baked[s.k].get(x) ?? null);
// Météo-France keeps one file per department: the provider's own file is swapped for the station's
const left = uniq.filter(s => !baked[s.k]), groups = new Map(); for (const s of left) { const g = `${s.src}|${s.src === 'mf' ? s.mf : ''}`; groups.set(g, [...(groups.get(g) || []), s.id]); }
// GeoSphere Austria allows few requests an hour: all its stations in one
async function geosphere(ids) {
  const iso = x => new Date(x).toISOString().slice(0, 16), url = `https://dataset.api.hub.geosphere.at/v1/station/historical/klima-v2-1h?parameters=sh&station_ids=${ids.join()}&start=${iso(t[0])}&end=${iso(t[2])}&output_format=csv`;
  for (let i = 0; i < 3; i++) {
    const r = await fetch(url); if (!r.ok) { console.error(`GeoSphere ${r.status}`); await new Promise(q => setTimeout(q, 30000 * (i + 1))); continue; }
    const [head, ...rows] = (await r.text()).trim().split('\n').map(l => l.trim().split(',')), c = k => head.indexOf(k);
    for (const x of rows) { const k = t.indexOf(Date.parse(x[c('time')])), v = x[c('sh')]; if (k >= 0 && v !== '' && Number.isFinite(+v)) (depth[`geosphere:${x[c('station')]}`] ??= [null, null, null])[k] = Math.max(0, +v); }
    return;
  }
}
for (const [g, ids] of groups) {
  if (g === 'geosphere|') { await geosphere(ids); continue; }
  const [src, res] = g.split('|'), get = src === 'mf' ? u => getJson(u.replace(MF_RESOURCES.latest, res)) : getJson;
  for (let i = 0; i < ids.length; i += 20) try { const r = await OBS.PROVIDERS[src].snowDaily(get, ids.slice(i, i + 20), t.map(key)); for (const x of r) if (t.includes(x.time)) (depth[`${src}:${x.station}`] ??= [null, null, null])[t.indexOf(x.time)] = x.hs; } catch (e) { console.error(`${g}: ${e.message}`); }
}
// wind empties one station and fills the next: each area is the median of its stations above 1200 m, forecast and measured alike
const rows = [], seen = new Set(), med2 = v => { const q = [...v].sort((a, b) => a - b), n = q.length; return n % 2 ? q[n >> 1] : (q[n / 2 - 1] + q[n / 2]) / 2; };
for (const d of [...stations].sort((a, b) => (b.id === HOME) - (a.id === HOME))) {
  const ok = []; for (const s of d.st) {
    const h = depth[s.k], f = F.stations[s.k]; if (s.elev < 1200 || !h || h.some(v => v === null || v === undefined) || !f) continue;
    const i0 = (t[0] - f.t0) / HOUR, w = f.cm.slice(i0, i0 + 48); if (w.length < 48 || w.some(v => v === null)) continue;
    const got = Math.max(0, h[1] - h[0]) + Math.max(0, h[2] - h[1]); if (got > 150) continue; // a sensor jump, not snow
    ok.push({ ...s, said: w.reduce((a, b) => a + b, 0), got });
  }
  const id = ok.map(s => s.k).join(); if (!ok.length || seen.has(id)) continue; seen.add(id); // neighbours that share all their stations: once
  rows.push({ id: d.id, area: d.name, n: ok.length, lo: Math.min(...ok.map(s => s.elev)), hi: Math.max(...ok.map(s => s.elev)), one: ok[0].name, srcs: ok.map(s => s.src), said: med2(ok.map(s => s.said)), got: med2(ok.map(s => s.got)) });
}
if (rows.length < 25) throw new Error(`only ${rows.length} areas with readings: no post this Sunday`);
const err = rows.map(r => Math.abs(r.said - r.got)).sort((a, b) => a - b), med = Math.round(err[err.length >> 1]), bias0 = rows.filter(r => Math.max(r.said, r.got) >= 5), bias = bias0.reduce((s, r) => s + r.said - r.got, 0) / Math.max(1, bias0.length), wet = rows.filter(r => Math.max(r.said, r.got) >= 5), within = wet.filter(r => Math.abs(r.said - r.got) <= 5).length, maxG = Math.max(...rows.map(r => r.got)), dry = wet.length < 8; // too little snow anywhere to judge the forecast by
const pc = Math.round(within / Math.max(1, wet.length) * 100), cr = [...new Set(rows.flatMap(r => r.srcs).map(x => OBS.PROVIDERS[x].credit.en))].join(', ');
const d = (ms, l, o = { day: 'numeric', month: 'long' }) => new Intl.DateTimeFormat(l === 'fr' ? 'fr-FR' : l === 'de' ? 'de-CH' : 'en-GB', { ...o, timeZone: 'UTC' }).format(new Date(ms)), span = l => `${new Date(t[0]).getUTCDate()}${l === 'de' ? '.' : ''}–${d(t[2], l)}`;
const top = [...rows].sort((a, b) => Math.max(b.said, b.got) - Math.max(a.said, a.got)), list = top.slice(0, 9), home = rows.find(r => r.id === HOME); // Les Sybelles like any other area (owner, 21 Dec 2026)
const best = [...rows].filter(r => r.got >= 10).sort((a, b) => Math.abs(a.said - a.got) - Math.abs(b.said - b.got))[0], worst = [...rows].sort((a, b) => Math.abs(b.said - b.got) - Math.abs(a.said - a.got))[0];
// the reel: what was forecast (grey), then what was measured (white), area by area; it opens on the finished chart and its answer
const list8 = list.slice(0, 8), M = Math.max(10, ...list8.map(r => Math.max(r.said, r.got))), bw = 390, BX = v => Math.max(3, v / M * bw);
const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>${CSS}body{width:${W}px;height:1920px;position:relative}.b{position:absolute;left:400px;height:27px}.n{position:absolute;font:800 29px/34px var(--head);white-space:nowrap}</style></head><body>
<div class="abs" style="left:70px;top:226px">${MARK}</div><div class="abs" style="left:70px;top:296px;width:860px"><h1 style="font-size:72px">${dry ? 'A dry weekend, as forecast?' : 'We said it would snow. What really fell?'}<small style="font-size:36px">${dry ? 'Un week-end sec, comme prévu ?' : 'On annonçait de la neige. Qu’est-il vraiment tombé ?'}</small></h1></div>
<div class="abs" style="left:70px;top:526px;display:flex;gap:40px;font:600 27px/1 var(--font);color:var(--ink-2)"><span><i style="display:inline-block;width:34px;height:18px;background:#8694a1;margin-right:12px"></i>forecast on Thursday · prévu</span><span id="lg"><i style="display:inline-block;width:34px;height:18px;background:#f3f5f6;margin-right:12px"></i>measured · mesuré</span></div>
${list8.map((r, i) => `<div class="abs row" style="left:70px;top:${592 + i * 88}px;width:950px;height:78px"><div style="position:absolute;left:0;top:4px;width:385px;font:700 31px/1.1 var(--head);white-space:nowrap" data-fit>${esc(r.area)}<div style="font:500 23px/1.25 var(--font);color:var(--ink-3)">${r.n === 1 ? `${esc(r.one)}, ${num(r.hi)} m` : `${r.n} stations, ${num(r.lo)}–${num(r.hi)} m`}</div></div>${[[r.said, '#8694a1', 4], [r.got, '#f3f5f6', 35]].map(([v, col, y]) => `<div class="b" style="top:${y}px;background:${col}"></div><div class="n" style="top:${y - 4}px;color:${col === '#f3f5f6' ? 'var(--ink)' : 'var(--ink-2)'}"></div>`).join('')}</div>`).join('')}
<div class="abs" id="ans" style="left:70px;top:1318px;width:880px;font:800 50px/1.08 var(--head)">${dry ? `Hardly any snow: at most ${Math.round(maxG)} cm measured.` : `Where it snowed, ${pc} % of the forecasts were right to within 5&nbsp;cm.`}<div class="fr" style="font:600 31px/1.25 var(--font);margin-top:10px">${dry ? `Presque pas de neige : ${Math.round(maxG)} cm mesurés au plus.` : `Là où il a neigé, ${pc} % des prévisions justes à 5 cm près.`}</div></div>
<div class="abs foot" style="left:70px;top:1500px;width:850px"><b>${rows.length} ski areas with snow stations, ${span('en')}.</b> Measured: rise of the snow depth, median of the stations. Fresh snow settles: a little low.<br>Mesuré : hausse de la hauteur de neige. La neige fraîche se tasse : un peu bas.<br>Forecast: Open-Meteo · stations: public snow services, named in the caption</div>
<script>const V=${JSON.stringify(list8.map(r => [r.said, r.got]))},BX=v=>Math.max(3,v/${M}*${bw}),ez=x=>1-Math.pow(1-Math.min(Math.max(x,0),1),3),R=[...document.querySelectorAll('.row')],$=i=>document.getElementById(i);
window.render=t=>{R.forEach((e,i)=>{const b=e.querySelectorAll('.b'),n=e.querySelectorAll('.n');V[i].forEach((v,k)=>{const p=ez((t-[.5,3.6][k]-i*[.16,.36][k])/.8),w=BX(v)*p;b[k].style.width=w+'px';b[k].style.opacity=n[k].style.opacity=p>0?1:0;n[k].style.left=(400+w+12)+'px';n[k].textContent=Math.round(v*p)+' cm';});});$('lg').style.opacity=ez((t-3.4)/.4);$('ans').style.opacity=ez((t-7.6)/.5);};window.render(0);</script></body></html>`;
fs.mkdirSync(out, { recursive: true }); const b = await L.browser();
try { const pg = await L.page(b, html, 1920); await L.film(pg, path.join(out, 'sun.mp4'), 1920, 11, 10, 10); await pg.close(); } finally { await b.close(); }
const lean = Math.abs(bias) < 1.5 ? ['The errors went both ways.', 'Les erreurs allaient dans les deux sens.'] : bias > 5 ? ['Overall, the forecast promised too much.', 'Dans l’ensemble, la prévision en promettait trop.'] : bias > 0 ? ['Overall, the forecast promised a little too much.', 'Dans l’ensemble, la prévision en promettait un peu trop.'] : ['Overall, more fell than forecast.', 'Dans l’ensemble, il en est tombé plus que prévu.'];
const leanDe = Math.abs(bias) < 1.5 ? 'Die Fehler gingen in beide Richtungen.' : bias > 5 ? 'Insgesamt versprach die Prognose zu viel.' : bias > 0 ? 'Insgesamt versprach die Prognose etwas zu viel.' : 'Insgesamt fiel mehr Schnee als vorhergesagt.';
// first line: the ski areas shown, by name (Instagram and search engines read it)
const named = [...new Set([...[...rows].sort((a, b) => b.got - a.got).slice(0, 2).map(r => r.area)])], first = l => `${named.join(', ')}${l === 'fr' ? ' : ' : ': '}`;
const caption = [first('en') + (dry ? 'a dry weekend. Did the forecast say so?' : 'what really fell this weekend?'), '', dry ? `Hardly any snow this weekend: at most ${Math.round(maxG)} cm at the stations. We check our forecast every Sunday.` : `On Thursday we said how much snow would fall. Here is what the stations measured.`, '', `${rows.length} ski areas with snow stations, ${span('en')}.${dry ? '' : ` Where it snowed or should have (${wet.length} areas), ${pc} % of the forecasts were right to within 5 cm. ${lean[0]}`}`, ...(dry ? [] : [`Largest miss: ${worst.area}, ${Math.round(worst.said)} cm forecast and ${Math.round(worst.got)} cm measured.`]), 'We publish this every Sunday, good or bad. How much did you find?', '', '—', '',
  dry ? `Presque pas de neige ce week-end : ${Math.round(maxG)} cm au plus aux stations. Nous vérifions notre prévision chaque dimanche.` : 'Jeudi, nous annoncions la neige à venir. Voici ce que les stations ont mesuré.', '', `${rows.length} domaines équipés de stations, ${span('fr')}.${dry ? '' : ` Là où il a neigé, ou aurait dû (${wet.length} domaines), ${pc} % des prévisions étaient justes à 5 cm près. ${lean[1]}`}`, ...(dry ? [] : [`Plus gros écart : ${worst.area}, ${Math.round(worst.said)} cm prévus et ${Math.round(worst.got)} cm mesurés.`]), 'Nous le publions chaque dimanche, que ce soit bon ou mauvais. Et chez vous, combien ?', '', '—', '',
  dry ? `Kaum Schnee an diesem Wochenende: höchstens ${Math.round(maxG)} cm an den Stationen. Wir prüfen unsere Prognose jeden Sonntag.` : 'Am Donnerstag haben wir gesagt, wie viel Schnee fallen würde. Hier ist, was die Stationen gemessen haben.', '', `${rows.length} Skigebiete mit Schneestationen, ${span('de')}.${dry ? '' : ` Wo es geschneit hat oder hätte schneien sollen (${wet.length} Gebiete), lagen ${pc} % der Prognosen höchstens 5 cm daneben. ${leanDe}`}`, ...(dry ? [] : [`Grösster Fehler: ${worst.area}, ${Math.round(worst.said)} cm vorhergesagt und ${Math.round(worst.got)} cm gemessen.`]), 'Wir veröffentlichen das jeden Sonntag, ob gut oder schlecht. Wie viel war es bei Ihnen?', '',
  'Snow and forecast for every resort: pistemeter.com, link in bio · Neige et prévisions de toutes les stations : lien en bio · Schnee und Prognosen für jedes Skigebiet: Link in der Bio.', L.LANGS, `Forecast: Open-Meteo. Stations: ${cr}.`, '', [...new Set([...named.map(L.tag), '#enneigement', '#skialpes'])].slice(0, 5).join(' ')].join('\n');
const post = { kind: 'check', keys: [F.friday], media: ['sun.mp4'], cover: 'sun.jpg', title: `Forecast against measured, ${span('en')}`, caption };
fs.writeFileSync(path.join(out, 'sun.json'), JSON.stringify(post, null, 1)); console.log(`${rows.length} areas, median miss ${med} cm, bias ${bias.toFixed(1)} cm, ${pc} % of ${wet.length} within 5 cm; ${home ? `Les Sybelles ${Math.round(home.said)} / ${Math.round(home.got)}` : 'no Sybelles'}`);
