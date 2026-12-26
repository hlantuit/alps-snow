// "Watch it snow" (Instagram; first one Sunday 27 Dec 2026 in place of the forecast check, owner's ok 26 Dec): one storm at one snow station, hour by hour, drawn at true scale next to a bench.
//   node scripts/social/snow-stake.mjs <area> <src:id> <from> <to> [out] [slot]     from, to: UTC hours, 2026-12-24T05
// or in social/plan.json, on a Sunday: { "kind": "stake", "area", "station", "from", "to" } (week.mjs today)
// Everything that moves is measured: snow depth, precipitation (how thick the snowfall is), wind (its slant), daylight (the sun's height).
// The dashed line is the forecast of the day before (Open-Meteo's archive of earlier runs), counted as on the site: 1 mm = 1 cm × snow share.
import fs from 'node:fs'; import path from 'node:path'; import * as L from './lib.mjs'; import * as OBS from '../../assets/js/obs.js';
const [areaId, sid, from, to, out = 'social', slot = 'stake'] = process.argv.slice(2), HOUR = 36e5, { esc, num, MARK, CSS, W } = L;
const a = Date.parse(`${from}:00Z`), b = Date.parse(`${to}:00Z`), n = (b - a) / HOUR; if (!(n >= 6 && n <= 72)) throw new Error('from/to');
const [src, id] = sid.split(':'), mod = await import(`../../assets/js/areas/${areaId}.js`), getJson = async u => { const r = await fetch(u); if (!r.ok) throw new Error(`${new URL(u).host}: ${r.status}`); return r.json(); };
const s = [...(mod.COMMON.snowStations || []), ...(mod.COMMON.stations || [])].find(x => OBS.srcOf(x) === src && String(x.id) === id); if (!s) throw new Error(`${sid} is not a station of ${areaId}`);
const key = t => new Date(t).toISOString().slice(0, 13).replace(/[-T]/g, ''), raw = (await OBS.PROVIDERS[src].recent(getJson, id, Math.ceil((Date.now() - a) / HOUR) + 3)).filter(r => r.time >= a && r.time <= b);
const at = new Map(raw.map(r => [r.time, r])), rows = Array.from({ length: n + 1 }, (_, i) => at.get(a + i * HOUR));
if (rows.filter(r => r?.hs != null).length < n + 1 - 2 || rows[0]?.hs == null || rows[n]?.hs == null) throw new Error('readings missing');
for (let i = 1; i < n; i++) if (rows[i]?.hs == null) rows[i] = { ...(rows[i] || rows[i - 1]), hs: (rows[i - 1].hs + rows[i + 1].hs) / 2 };
for (let i = 1; i <= n; i++) if (Math.abs(rows[i].hs - rows[i - 1].hs) > 15) throw new Error('a sensor jump, not snow');
const S = rows.map(r => ({ d: Math.max(0, r.hs - rows[0].hs), rr: r.rr, w: r.ff, t: r.t }));
// a reading this station does not give is left out, never shown as 0
const has = k => S.every(r => Number.isFinite(r[k])), okT = has('t'), okW = has('w'), okR = has('rr'); if (!okR) throw new Error('no precipitation readings');
const j = await getJson(`https://previous-runs-api.open-meteo.com/v1/forecast?${new URLSearchParams({ latitude: s.lat, longitude: s.lon, elevation: s.elev, hourly: 'temperature_2m_previous_day1,precipitation_previous_day1', timezone: 'UTC', start_date: from.slice(0, 10), end_date: to.slice(0, 10) })}`);
let said = 0; j.hourly.time.forEach((h, i) => { const x = Date.parse(`${h}Z`), T = j.hourly.temperature_2m_previous_day1[i], P = j.hourly.precipitation_previous_day1[i]; if (x > a && x <= b) { if (T == null || P == null) throw new Error('forecast missing'); said += P * (T <= 0 ? 1 : T >= 2 ? 0 : 1 - T / 2); } });
const got = Math.round(S[n].d), fc = Math.round(said), lang = L.langOf(areaId), name = L.domName(areaId), town = { kitzski: 'Kitzbühel' }[areaId] || name;
console.log(JSON.stringify({ station: s.name, elev: s.elev, hours: n, from: rows[0].hs, to: rows[n].hs, got, fc, mm: S.reduce((x, r, i) => x + (i ? r.rr : 0), 0).toFixed(1), T: okT ? [Math.min(...S.map(r => r.t)), Math.max(...S.map(r => r.t))] : 'not measured', wind: okW }));
const T = (x, l) => new Intl.DateTimeFormat(l, { timeZone: 'Europe/Paris', weekday: 'long', hour: '2-digit', minute: '2-digit' }).format(new Date(x));
const day = (x, l, o) => new Intl.DateTimeFormat(L.LOCALE[l], { timeZone: 'Europe/Paris', day: 'numeric', month: 'long', ...o }).format(new Date(x));
// daylight 0..1 from the sun's height (NOAA approximation)
const RAD = Math.PI / 180, sun = ms => { const d = ms / 864e5 - 10957.5, g = (357.529 + .98560028 * d) * RAD, q = 280.459 + .98564736 * d, l = (q + 1.915 * Math.sin(g)) * RAD, e = 23.439 * RAD, dec = Math.asin(Math.sin(e) * Math.sin(l)), ra = Math.atan2(Math.cos(e) * Math.sin(l), Math.cos(l)), H = (((18.697374558 + 24.06570982441908 * d) % 24) * 15 + s.lon) * RAD - ra; return Math.asin(Math.sin(s.lat * RAD) * Math.sin(dec) + Math.cos(s.lat * RAD) * Math.cos(dec) * Math.cos(H)) / RAD; };
const light = Array.from({ length: n * 4 + 1 }, (_, i) => { const h = sun(a + i * HOUR / 4); return +Math.min(1, Math.max(0, (h + 7) / 14) * .76 + .24).toFixed(3); });
const clock = Array.from({ length: n + 1 }, (_, i) => T(a + i * HOUR, 'en-GB').replace(/ at |, /, ' '));
const X = { fr: ['Regardez tomber la neige', `${got} cm en ${n} heures`, 'prévu la veille', 'neige fraîche'], de: ['So wächst der Schnee', `${got} cm in ${n} Stunden`, 'Prognose vom Vortag', 'Neuschnee'], it: ['Guardate cadere la neve', `${got} cm in ${n} ore`, 'previsto il giorno prima', 'neve fresca'] }[lang];
const PW = 940, PH = 730, top = Math.max(124, Math.ceil(Math.max(got, fc, 88) + 14));
const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>${CSS}body{width:${W}px;height:1920px;position:relative}#c{position:absolute;left:70px;top:716px}.k{font:600 27px/1.2 var(--font);color:var(--ink-2)}</style></head><body>
<div class="abs" style="left:70px;top:226px">${MARK}</div>
<div class="abs" style="left:70px;top:292px;width:880px"><h1 style="font-size:74px" data-fit>${esc(town)}: ${got} cm of snow<small style="font-size:38px;margin-top:8px">in ${n} hours · ${esc(X[1])}</small></h1></div>
<div class="abs" style="left:70px;top:446px;width:470px"><div id="n" style="font:800 150px/1 var(--head)"></div><div class="k">new snow · ${X[3]}</div></div>
<div class="abs" style="left:560px;top:${okT || okW ? 470 : 482}px;width:400px"><div id="h" style="font:700 44px/1.1 var(--head);white-space:nowrap"></div><div id="tt" class="k" style="margin-top:8px"></div>
<div style="display:flex;align-items:center;gap:14px;margin-top:22px"><i style="flex:none;width:52px;border-top:6px dashed #ffc861"></i><div class="k" style="color:var(--sun)"><b style="font:800 40px/1.1 var(--head)">forecast ${fc} cm</b><br><span style="color:var(--ink-2)">the day before<br>${X[2]}</span></div></div></div>
<canvas id="c" width="${PW}" height="${PH}"></canvas>
<div class="abs foot" style="left:70px;top:1466px;width:850px"><b>Measured every hour at ${esc(s.name)}, ${num(s.elev)} m, ${day(a, 'en', { month: undefined })}–${day(b, 'en')}.</b> The bench is drawn to scale. ${okW ? 'Snowfall and wind follow' : 'The snowfall follows'} the readings. Snow settles as it lies, so a stake shows less than fell.<br>Data: ${esc(OBS.PROVIDERS[src].credit.en)} · forecast: Open-Meteo</div>
<script>
const OK=${JSON.stringify([okT, okW])},S=${JSON.stringify(S.map(r => [r.d, r.rr, r.w ?? 6, r.t]))},LI=${JSON.stringify(light)},CK=${JSON.stringify(clock)},N=${n},FC=${fc},GOT=${got},PW=${PW},PH=${PH},K=(PH-54)/${top};
const $=i=>document.getElementById(i),g=$('c').getContext('2d'),cl=(x,a,b)=>Math.min(b,Math.max(a,x)),mix=(a,b,p)=>a+(b-a)*p,RGB=(a,b,p)=>'rgb('+a.map((v,i)=>Math.round(mix(v,b[i],p))).join()+')';
const R=seed=>{let h=seed;return()=>{h=(h+0x6D2B79F5)|0;let t=Math.imul(h^(h>>>15),h|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296}};
const Y0=PH-54;// the old snow's surface at the bench
const wave=(x,a,ph)=>a*(Math.sin(x/170+ph)*.6+Math.sin(x/71+ph*2.3)*.28+Math.sin(x/31+ph*4)*.12);
// a spruce: layered boughs, snow on the upper side of each
const trees=(()=>{const r=R(7),o=[];for(const[z,cnt]of[[0,26],[1,15],[2,7]])for(let i=0;i<cnt;i++){const x=(i+.2+r()*.6)/cnt*(PW+80)-40;if(z===2&&x>150&&x<800)continue;o.push({z,x,h:[95,165,300][z]*(.75+r()*.5),s:Math.floor(r()*1e6)})}return o})();
function tree(c,t,L,wh){const r=R(t.s),b=[Y0-205,Y0-150,Y0-70][t.z],far=[.72,.42,.1][t.z],dk=RGB([10,18,28],[38,58,60],L),hz=RGB([22,33,48],[196,208,218],L),col=(p)=>{const m=c2=>c2.match(/\\d+/g).map(Number);return RGB(m(dk),m(hz),p)};
 const n=Math.round(9+t.z*4),w0=t.h*.23;for(let k=n;k>=0;k--){const p=k/n,y=b-t.h*(1-p),w=w0*(.08+p*.92)*(.85+r()*.3),dh=t.h/n*1.75;
  c.fillStyle=col(far+(1-p)*.04);c.beginPath();c.moveTo(t.x,y-dh*.7);c.quadraticCurveTo(t.x+w*.35,y+dh*.05,t.x+w,y+dh*.42);c.quadraticCurveTo(t.x+w*.5,y+dh*.5,t.x+w*.18,y+dh*.34);c.lineTo(t.x-w*.18,y+dh*.34);c.quadraticCurveTo(t.x-w*.5,y+dh*.5,t.x-w,y+dh*.42);c.quadraticCurveTo(t.x-w*.35,y+dh*.05,t.x,y-dh*.7);c.fill();
  c.globalAlpha=.25+.65*wh;c.fillStyle=col(1).replace('rgb','rgb');c.fillStyle=RGB([92,110,132],[236,242,247],L);const e=dh*(.1+.2*wh);for(const q of[-1,1]){c.beginPath();c.moveTo(t.x+q*w*.1,y-dh*.45);c.quadraticCurveTo(t.x+q*w*.42,y+dh*.02,t.x+q*w*.97,y+dh*.4);c.quadraticCurveTo(t.x+q*w*.45,y+dh*.02+e,t.x+q*w*.1,y-dh*.45+e*1.6);c.fill()}c.globalAlpha=1}}
const fl=(()=>{const r=R(3);return Array.from({length:900},()=>({x:r(),y:r(),z:r()*r(),p:r()*6.28,o:r()}))})();
const grain=(()=>{const r=R(11);return Array.from({length:90},()=>[r(),r(),r()])})();
function plank(x,y,w,h,L,i){const a=RGB([46,34,30],[158,108,66],L),b=RGB([28,21,21],[106,68,42],L),q=g.createLinearGradient(0,y,0,y+h);q.addColorStop(0,a);q.addColorStop(1,b);g.fillStyle=q;g.beginPath();g.roundRect(x,y,w,h,5);g.fill();
 g.save();g.clip();g.lineWidth=1.3;for(const[u,v,s]of grain.slice(i*28,i*28+28)){g.strokeStyle='rgba(20,10,6,'+(.12+.2*s)+')';g.beginPath();const yy=y+v*h,xx=x+u*w*.8;g.moveTo(xx,yy);g.bezierCurveTo(xx+w*.08,yy-2,xx+w*.14,yy+2,xx+w*(.15+.2*s),yy);g.stroke()}g.restore();
 g.fillStyle='rgba(255,240,220,'+(.05+.16*L)+')';g.fillRect(x+4,y+1.5,w-8,2.5)}
function cap(x,w,y,h,L,ph){if(h<1)return;const o=Math.min(9,h*.18),e=Math.min(w*.07,h*.6),top=X=>y-h-wave(X*1.6,Math.min(5,h*.08),ph);const q=g.createLinearGradient(0,y-h,0,y+3);q.addColorStop(0,RGB([116,134,158],[252,253,255],L));q.addColorStop(1,RGB([70,86,110],[205,219,233],L));g.fillStyle=q;g.beginPath();g.moveTo(x-o,y+2);g.bezierCurveTo(x-o-2,y-h*.8,x-o*.3,top(x+e),x+e,top(x+e));for(let X=x+e;X<=x+w-e;X+=8)g.lineTo(X,top(X));g.bezierCurveTo(x+w+o*.3,top(x+w-e),x+w+o+2,y-h*.8,x+w+o,y+2);g.closePath();g.fill()}
function ground(y,amp,ph,L,c0,c1,h){const q=g.createLinearGradient(0,y-10,0,y+h);q.addColorStop(0,c0);q.addColorStop(1,c1);g.fillStyle=q;g.beginPath();g.moveTo(0,PH);for(let x=0;x<=PW+6;x+=6)g.lineTo(x,y-wave(x,amp,ph));g.lineTo(PW,PH);g.fill()}
window.render=t=>{const run=8.6,p=cl((t-.3)/run,0,1),u=p*N,i=Math.min(N-1,Math.floor(u)),f=u-i,at=k=>mix(S[i][k],S[i+1][k],f),d=at(0),q=Math.min(LI.length-2,Math.floor(u*4)),L=mix(LI[q],LI[q+1],u*4-q);
 const rr=p>=1?S[N][1]:S[i+1][1],wd=at(2);
 $('n').innerHTML=Math.round(d)+'<span style="font-size:64px;color:var(--ink-2)"> cm</span>';const h=Math.round(u);$('h').textContent=CK[h];$('tt').textContent=[OK[0]&&(Math.round(S[h][3])+' °C').replace('-','−'),OK[1]&&'wind '+Math.round(S[h][2])+' km/h'].filter(Boolean).join(' · ');
 g.save();g.beginPath();g.rect(0,0,PW,PH);g.clip();
 const sk=g.createLinearGradient(0,0,0,PH*.75);sk.addColorStop(0,RGB([14,22,36],[150,168,186],L));sk.addColorStop(1,RGB([32,46,66],[222,229,235],L));g.fillStyle=sk;g.fillRect(0,0,PW,PH);
 // the ridge behind, half lost in the snowfall
 g.fillStyle=RGB([26,38,56],[190,202,213],L);g.beginPath();g.moveTo(0,PH);[[0,300],[90,250],[190,205],[270,232],[360,150],[430,118],[520,190],[610,170],[700,232],[800,205],[880,262],[940,240]].forEach(([x,y])=>g.lineTo(x,y+30));g.lineTo(PW,PH);g.fill();
 const wh=cl(d/30,0,1);for(const z of[0,1]){for(const T of trees)if(T.z===z)tree(g,T,L,wh);ground(Y0-[196,140][z]-d*K*[.12,.3][z],9,z*2+1,L,RGB([60,76,100],[226,233,240],L),RGB([52,68,92],[214,224,234],L),120)}
 for(const T of trees)if(T.z===2)tree(g,T,L,wh);
 ground(Y0-34-d*K*.93,6,4.2,L,RGB([84,102,128],[238,243,248],L),RGB([66,82,108],[214,225,236],L),130);
 // flakes behind the bench, then the bench, the stake, the snow in front, more flakes
 const flakes=(lo,hi)=>{const cnt=cl(rr/2.2,0,1)*.9+(rr>0?.1:0);for(const F of fl){if(F.z<lo||F.z>=hi||F.o>cnt)continue;const sp=150+620*F.z,vx=wd*(7+16*F.z),y=((F.y*(PH+60)+t*sp)%(PH+60))-30,x=(((F.x*(PW+200)+t*vx+Math.sin(t*1.6+F.p)*14*(1+F.z))%(PW+200))+PW+200)%(PW+200)-100,s=1.5+7*F.z;g.globalAlpha=(.35+.5*L)*(F.z>.55?.5:.85);g.fillStyle=RGB([176,192,212],[255,255,255],L);g.beginPath();g.ellipse(x,y,s*.8,s,0,0,7);g.fill()}g.globalAlpha=1};
 flakes(0,.12);
 const bx=105,bw=104*K,cx=v=>bx+v*K,cy=v=>Y0-v*K,m=RGB([18,24,32],[58,66,74],L);
 g.fillStyle=m;for(const v of[12,87.5]){g.fillRect(cx(v),cy(84),4.5*K,88*K);g.fillRect(cx(v)-3*K,cy(44),10*K,3*K)}
 plank(cx(0),cy(84),bw,12*K,L,0);plank(cx(0),cy(67),bw,12*K,L,1);
 cap(cx(0),bw,cy(84),Math.min(d*.55,24)*K,L,1.1);
 if(d<44){plank(cx(-2),cy(45),bw+4*K,5*K,L,2);g.fillStyle=m;for(const v of[10,88.5])g.fillRect(cx(v),cy(40),5*K,44*K)}
 cap(cx(-2),bw+4*K,cy(45),Math.min(d,86)*K*.96,L,2.4);
 // the stake: 10 cm bands, counted from the snow that was there before
 const sx=790,sw=40;g.fillStyle='rgba(8,14,24,.18)';g.fillRect(sx+sw,cy(${top - 8}),7,(${top - 8}+10)*K);for(let v=-10;v<${top - 8};v+=10){const vt=Math.min(v+10,${top - 8});g.fillStyle=(v/10)&1?RGB([120,34,40],[208,48,48],L):RGB([150,164,182],[250,250,248],L);g.fillRect(sx,cy(vt),sw,(vt-v)*K+.5)}
 g.fillStyle='rgba(0,0,0,.13)';g.fillRect(sx+sw*.7,cy(${top - 8}),sw*.3,(${top - 8}+10)*K);
 ground(Y0-d*K,3.5,2.1,L,RGB([128,146,170],[253,254,255],L),RGB([84,102,130],[212,224,237],L),190);
 g.fillStyle=RGB([84,100,126],[203,216,231],L);g.globalAlpha=.5;g.beginPath();g.ellipse(sx+sw/2,Y0-d*K+3,sw*.75,5,0,0,7);g.fill();g.globalAlpha=1;
 g.strokeStyle='#ffc861';g.lineWidth=6;g.setLineDash([22,16]);g.beginPath();g.moveTo(0,cy(FC));g.lineTo(PW,cy(FC));g.stroke();g.setLineDash([]);
 flakes(.12,1.01);g.restore();};window.render(0);</script></body></html>`;
fs.mkdirSync(out, { recursive: true }); const br = await L.browser();
try { const pg = await L.page(br, html, 1920); await L.film(pg, path.join(out, `${slot}.mp4`), 1920, 11.5, 11, 11); await pg.close(); } finally { await br.close(); }
// ── caption ── a language without its text here stops the script (L.need)
const hour = (x, l) => new Intl.DateTimeFormat(L.LOCALE[l], { timeZone: 'Europe/Paris', weekday: 'long', hour: 'numeric', minute: '2-digit' }).formatToParts(new Date(x)).reduce((o, p) => ({ ...o, [p.type]: p.value }), {}), when = (x, l) => { const h = hour(x, l); return l === 'de' ? `${h.weekday} ${+h.hour} Uhr` : `${h.weekday} ${h.hour}:${h.minute}`; };
const caption = L.mention(L.caption(lang, {
  en: [`${town}: ${got} cm of snow in ${n} hours. Watch the bench disappear.`, '', `Every hour as the snow station measured it, from ${when(a, 'en')} to ${when(b, 'en')}. The dashed line is the forecast of the day before: ${fc} cm.`, '', 'Did it snow more or less where you are?'],
  de: [`${town}: ${got} cm Schnee in ${n} Stunden. Sehen Sie zu, wie die Bank verschwindet.`, '', `Stunde für Stunde, wie es die Schneestation gemessen hat, von ${when(a, 'de')} bis ${when(b, 'de')}. Die gestrichelte Linie ist die Prognose vom Vortag: ${fc} cm.`, '', 'Hat es bei Ihnen mehr oder weniger geschneit?'],
}, [L.say(lang, { en: 'Snow and forecast for every resort: pistemeter.com, link in bio', de: 'Schnee und Prognose für jedes Skigebiet: Link in der Bio.' }), L.LANGS,
  `Measured at ${s.name}, ${num(s.elev)} m: ${OBS.PROVIDERS[src].credit.en}. Forecast: Open-Meteo.`, '', [L.tag(town), '#neuschnee', '#skialpes', '#pistemeter'].join(' ')]), [areaId]);
fs.writeFileSync(path.join(out, `${slot}.json`), JSON.stringify({ kind: 'stake', lang, trial: true, keys: [areaId], media: [`${slot}.mp4`], cover: `${slot}.jpg`, title: `${town}: ${got} cm of snow in ${n} hours`, caption }, null, 1));
