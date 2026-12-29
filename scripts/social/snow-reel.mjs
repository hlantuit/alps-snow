// The snow reel (owner, 28 Dec 2026, after skipass.com's snow map: "how can we improve ours? I would like to emphasize our scientific approach").
// Three scenes, 16 s: 1. the snow building up on a map of the Alps, day by day, with the snowiest areas; 2. the range measured snow falls in 8 times in 10
// for such a forecast; 3. last week's forecasts beside the snow measured by hand, misses included.
//   node scripts/social/snow-reel.mjs [out folder] [name]      STILLS=0,4,9,14: frames only
//   import { snowReel } …; await snowReel(out, name) → { title, max, rows, days, … } or null when there is no snow to show
// Data: `rec` in every village's snowprofile.json (this morning's forecast, the one the site shows and scores: 06 to 06 UTC days, by height), the ranges of
// assets/js/snow-range.js and `pairs` in snowmap/forecasts/scores.json. No text on the map: the areas stand above and below it, joined by a line.
import fs from 'node:fs'; import path from 'node:path'; import { pathToFileURL } from 'node:url';
import * as L from './lib.mjs'; import { snowRange } from '../../assets/js/snow-range.js';
const { esc, num, MARK, CSS, W } = L, read = f => JSON.parse(fs.readFileSync(f, 'utf8')), DAY = 864e5;
const IW = 2304, IH = 1536, geo = read('assets/data/alps-geo.json').corners, merc = lat => Math.log(Math.tan(Math.PI / 4 + lat * Math.PI / 360));
const onMap = v => [(v.lon - geo[0][0]) / (geo[1][0] - geo[0][0]) * IW, (merc(geo[0][1]) - merc(v.lat)) / (merc(geo[0][1]) - merc(geo[1][1])) * IH];
const MIN = 20, NL = 8, VH = 620; // no reel under MIN cm; NL areas named; the map's height

export async function snowReel(out, name, { today = new Date().toISOString().slice(0, 10) } = {}) {
  const utc = today.replaceAll('-', ''), vill = [];
  for (const d of L.DOMS) for (const v of d.villages) {
    const f = `${d.id}/data/${v.dataDir || ''}snowprofile.json`; if (v.lat == null || !fs.existsSync(f)) continue;
    const r = read(f).rec; if (r?.from !== utc || !r.us || r.us.slice(0, 6).flat().some(x => x == null)) continue; // this morning's forecast only
    vill.push({ d, v, r, p: onMap(v) });
  }
  if (vill.length < 100) throw new Error(`only ${vill.length} villages with this morning's forecast`);
  const atZ = (r, lead, z) => { const c = r.us[lead], x = Math.max(0, Math.min(c.length - 1.001, (z - r.z0) / r.dz)), i = x | 0; return c[i] + (c[i + 1] - c[i]) * (x - i); };
  // from tomorrow morning; to the last day that still brings snow to the snowiest areas, five days at most (the ranges are tested that far)
  let areas = [...new Set(vill.map(x => x.d))].map(d => { const x = vill.filter(q => q.d === d && q.v.top != null).sort((a, b) => b.v.top - a.v.top)[0]; return x && { id: d.id, name: L.short(d.name), top: x.v.top, p: x.p, ll: [x.v.lon, x.v.lat], day: [1, 2, 3, 4, 5].map(l => atZ(x.r, l, x.v.top)) }; }).filter(Boolean);
  const sum = a => a.reduce((s, x) => s + x, 0), first10 = [...areas].sort((a, b) => sum(b.day) - sum(a.day)).slice(0, 10);
  let n = 5; while (n > 2 && sum(first10.map(a => a.day[n - 1])) / 10 < 3) n--;
  let s0 = 0; while (s0 < n - 2 && sum(first10.map(a => a.day[s0])) / 10 < 1) s0++; // dry days before the snow are left out
  areas = areas.map(a => ({ ...a, cm: sum(a.day.slice(s0, n)) })).sort((a, b) => b.cm - a.cm);
  if (areas[0].cm < MIN) return null;
  const kind = s0 === 0 && n <= 1 ? '2d' : 'near', rows = []; // totals from tomorrow on, over by day 6: the range learned for totals of 3 to 6 days
  for (const a of areas) { if (rows.length === NL) break; if (a.cm >= 5 && rows.every(b => L.dist(a.ll, b.ll) > 14000)) rows.push({ ...a, range: snowRange(a.cm, kind) }); }
  const max = Math.round(rows[0].cm), d0 = Date.parse(`${today}T06:00Z`) + (1 + s0) * DAY, dates = Array.from({ length: n - s0 }, (_, i) => d0 + i * DAY), last = dates.at(-1);
  const fmt = (ms, o) => new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', ...o }).format(new Date(ms)), md = ms => new Date(ms).toISOString().slice(5, 10);
  const has = k => dates.some(x => md(x) === k), when = has('01-01') || has('12-31') ? 'for New Year' : has('12-24') || has('12-25') ? 'for Christmas' : `by ${fmt(last, { weekday: 'long' })}`;
  const span = `${fmt(d0, { day: 'numeric', month: 'short' })} – ${fmt(last, { day: 'numeric', month: 'short' })}`, title = `Up to ${max} cm of snow ${when}?`;

  // the piece of the Alps shown: round the named areas, never closer than half the picture
  const xs = rows.map(r => r.p[0]), ys = rows.map(r => r.p[1]), asp = W / VH; let cw = Math.max(1150, Math.max(...xs) - Math.min(...xs) + 260, (Math.max(...ys) - Math.min(...ys) + 160) * asp); cw = Math.min(cw, IW);
  const ch = cw / asp, cl = (x, a, b) => Math.min(b, Math.max(a, x)), cx = cl((Math.max(...xs) + Math.min(...xs)) / 2 - cw / 2, 0, IW - cw), cy = cl((Math.max(...ys) + Math.min(...ys)) / 2 - ch / 2, 0, IH - ch);
  // four areas above the map, four under it, each row from west to east, so that the lines do not cross
  const half = Math.ceil(rows.length / 2), byY = [...rows].sort((a, b) => a.p[1] - b.p[1]); [byY.slice(0, half), byY.slice(half)].forEach((g, k) => g.sort((a, b) => a.p[0] - b.p[0]).forEach((r, i) => { r.row = k; r.col = i; r.of = g.length; }));
  const MY = 706, X0 = 60, CWD = 232, lx = r => X0 + r.col * CWD, ly = r => (r.row ? MY + VH + 26 : MY - 140), sx = r => (r.p[0] - cx) / cw * W, sy = r => MY + (r.p[1] - cy) / ch * VH;
  const V = vill.map(x => [...x.p.map(q => +q.toFixed(1)), x.r.z0, x.r.dz, dates.map((_, i) => x.r.us[1 + s0 + i].map(q => +q.toFixed(1)))]);

  // last week: forecast for the coming day beside the snow measured by hand
  const S = read('snowmap/forecasts/scores.json'), names = Object.fromEntries(read('scripts/forecast/stations.json').stations.map(s => [`${s.src}:${s.id}`, s.name]));
  const P = (S.pairs || []).filter(p => Math.max(p[2], p[3]) >= 3), fresh = Date.now() - Date.parse(S.updated) < 3 * DAY, enough = fresh && P.length >= 20;
  const near5 = P.filter(p => Math.abs(p[2] - p[3]) <= 5).length, miss = [...P].sort((a, b) => Math.abs(b[2] - b[3]) - Math.abs(a[2] - a[3]))[0], PM = Math.max(30, ...P.map(p => Math.max(p[2], p[3]))) * 1.06;
  const nice = s => { s = names[s] || s; return s === s.toUpperCase() ? s.toLowerCase().replace(/(^|[\s'’-])(\p{L})/gu, (m, a, b) => a + b.toUpperCase()) : s; };
  // the snowiest area of each country, then the next ones: the same storm gives neighbours the same range
  const cc = a => (L.DOMS.find(d => d.id === a.id).country || 'FR').replace('LI', 'CH'), all = areas.filter(a => a.cm >= 5), five = [...new Set(all.map(cc))].map(c => all.find(a => cc(a) === c)); for (const a of rows) if (five.length < 5 && !five.some(f => f.id === a.id)) five.push(a);
  five.length = Math.min(5, five.length); five.sort((a, b) => b.cm - a.cm).forEach(a => (a.range = snowRange(a.cm, kind)));
  const RM = Math.max(...five.map(r => r.range[1])), BX = v => v / RM * 860, E1 = 7, E2 = 11.6, END = enough ? 16.6 : 11.6;
  const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>${CSS}body{width:${W}px;height:1920px;position:relative}.s{position:absolute;inset:0}.lb{position:absolute;width:${CWD - 14}px}.lb div{font:700 29px/1.05 var(--head);height:62px;display:flex;align-items:flex-end}.lb b{display:block;font:800 60px/1 var(--head);white-space:nowrap}.lb b i{font:700 29px/1 var(--head);color:var(--ink-2);margin-left:5px}
.up b{color:#fff}.k{font:600 33px/1.25 var(--font);color:var(--ink-2)}canvas{position:absolute;left:0;top:0}</style></head><body>
<canvas id="c" width="${W}" height="1920"></canvas><canvas id="fl" width="${W}" height="1920"></canvas>
<div class="abs" style="left:60px;top:226px">${MARK}</div>
<div class="s" id="s1"><div class="abs" style="left:60px;top:292px;width:900px;font:800 88px/.98 var(--head)">Up to <span id="mx" style="color:var(--glacier)">${max}</span><span style="color:var(--glacier)"> cm</span> of snow ${esc(when)}?</div>
<div class="abs" style="left:60px;top:486px;width:930px;height:60px">${dates.map((x, i) => `<div class="dy" style="position:absolute;left:${i * 930 / dates.length}px;width:${930 / dates.length - 8}px"><div style="height:8px;background:#33414e"><div class="pg" style="height:8px;background:var(--glacier);width:0"></div></div><div style="font:700 28px/1 var(--head);margin-top:10px;color:var(--ink-2)">${esc(fmt(x, { weekday: dates.length > 4 ? 'short' : 'long', day: 'numeric' }))}</div></div>`).join('')}</div>
${rows.map(r => `<div class="lb" style="left:${lx(r)}px;top:${ly(r)}px"><div data-fit>${esc(r.name)}</div><b><span class="v" data-i="${rows.indexOf(r)}">0</span><i>cm</i></b></div>`).join('')}
<div class="abs foot" style="left:60px;top:1512px;width:860px"><b>New snow at the top of the runs, ${esc(span)}.</b> Colours: the snow at each height, from ${vill.length} forecasts.</div></div>
<div class="s" id="s2"><div class="abs" style="left:60px;top:292px;width:900px"><h1>How sure is that?</h1><div class="k" style="margin-top:14px;width:860px">When we forecast this much, the snow measured by hand ends up inside the bar about 8 times out of 10.</div></div>
${five.map((r, i) => `<div class="abs" style="left:60px;top:${606 + i * 158}px;width:900px"><div style="display:flex;justify-content:space-between;align-items:baseline;width:860px"><span style="font:700 ${r.name.length > 20 ? 34 : 40}px/1 var(--head);white-space:nowrap">${esc(r.name)}<i style="font:600 27px/1 var(--font);color:var(--ink-3);margin-left:14px">${{ FR: 'France', CH: 'Switzerland', AT: 'Austria', IT: 'Italy', DE: 'Germany' }[cc(r)]}</i></span><span class="rg" style="font:800 46px/1 var(--head);white-space:nowrap">${r.range[0]}–${r.range[1]} cm</span></div><div style="position:relative;height:40px;margin-top:14px;width:860px;background:#1b2530"><div class="br" data-a="${BX(r.range[0]).toFixed(1)}" data-b="${BX(r.range[1]).toFixed(1)}" data-m="${BX(r.cm).toFixed(1)}" style="position:absolute;top:0;height:40px;background:var(--glacier)"></div><div style="position:absolute;top:-6px;height:52px;width:6px;background:var(--sun);left:${BX(r.cm) - 3}px"></div></div></div>`).join('')}
<div class="abs k" style="left:60px;top:1404px;width:860px"><i style="display:inline-block;width:8px;height:30px;background:var(--sun);margin-right:14px;vertical-align:-5px"></i>our forecast</div>
<div class="abs foot" style="left:60px;top:1480px;width:860px"><b>Ranges learned from two winters of our own forecasts, at 148 stations where fresh snow is measured by hand.</b> In the largest storms the bar holds less often.</div></div>
<div class="s" id="s3"><div class="abs" style="left:60px;top:292px;width:900px"><h1>And last week?</h1><div class="k" style="margin-top:14px">Our forecast for the next day, against the snow measured by hand each morning.</div></div>
<div class="abs" id="ok" style="left:60px;top:1340px;width:880px;font:800 46px/1.1 var(--head)">${near5} of ${P.length} within 5 cm.${miss ? `<div style="font:600 34px/1.25 var(--font);color:var(--sun);margin-top:12px">Largest miss: ${esc(nice(miss[0]))}, ${Math.round(miss[2])} cm forecast, ${Math.round(miss[3])} measured.</div>` : ''}</div>
<div class="abs foot" style="left:60px;top:1510px;width:860px"><b>We publish our misses, every week.</b> ${new Set(P.map(p => p[0])).size} snow stations, days with 3 cm or more. Forecast for your resort: pistemeter.com, link in bio</div></div>
<script>const V=${JSON.stringify(V)},R=${JSON.stringify(rows.map(r => ({ x: sx(r), y: sy(r), lx: lx(r) + 4, ly: r.row ? ly(r) - 10 : ly(r) + 128, up: !r.row, cum: r.day.slice(s0, n).map((_, i) => sum(r.day.slice(s0, s0 + i + 1))) })))},P=${JSON.stringify(P)},ND=${dates.length},$=i=>document.getElementById(i);window.ready=false;
(async()=>{try{
const cl=(x,a,b)=>Math.min(b,Math.max(a,x)),ez=x=>1-Math.pow(1-cl(x,0,1),3),load=async s=>{const i=new Image();i.src=s;await i.decode();return i;};
const img=await load('data:image/jpeg;base64,${fs.readFileSync('assets/img/alps-relief.jpg').toString('base64')}'),hi=await load('data:image/png;base64,${fs.readFileSync('assets/img/alps-height.png').toString('base64')}');
// snow on a grid of ${540} cells across: every village's forecast at the cell's own height, nearer villages counting more
const gw=540,gh=Math.round(gw*${VH}/${W}),hc=document.createElement('canvas');hc.width=gw;hc.height=gh;const hx=hc.getContext('2d',{willReadFrequently:true});hx.drawImage(hi,${cx}/2,${cy}/2,${cw}/2,${ch}/2,0,0,gw,gh);const H=hx.getImageData(0,0,gw,gh).data;
const F=Array.from({length:ND+1},()=>new Float32Array(gw*gh)),fade=new Float32Array(gw*gh);
for(let j=0;j<gh;j++)for(let i=0;i<gw;i++){const q=j*gw+i,x=${cx}+(i+.5)/gw*${cw},y=${cy}+(j+.5)/gh*${ch},z=H[q*4]*20;let sw=0,best=1e9;const a=new Float64Array(ND);
 for(const v of V){const d2=(v[0]-x)**2+(v[1]-y)**2;if(d2<best)best=d2;if(d2>19600)continue;const w=Math.exp(-d2/1250);if(w<1e-6)continue;sw+=w;const p=cl((z-v[2])/v[3],0,v[4][0].length-1.001),k=p|0,f=p-k;for(let n=0;n<ND;n++)a[n]+=w*(v[4][n][k]*(1-f)+v[4][n][k+1]*f);}
 fade[q]=sw?cl((95-Math.sqrt(best))/40,0,1):0;let c=0;for(let n=0;n<ND;n++){c+=sw?a[n]/sw:0;F[n+1][q]=c;}}
const ST=[[1,185,227,255,0],[5,134,200,255,.62],[10,79,163,255,.8],[20,61,111,230,.86],[30,107,79,216,.9],[50,162,79,207,.92],[80,224,95,176,.94],[130,255,190,225,.96]];
const ramp=new Float32Array(1024*4);for(let i=0;i<1024;i++){const v=i/4;let k=0;while(k<ST.length-2&&ST[k+1][0]<v)k++;const f=cl((v-ST[k][0])/(ST[k+1][0]-ST[k][0]),0,1);for(let c=0;c<4;c++)ramp[i*4+c]=ST[k][c+1]+(ST[k+1][c+1]-ST[k][c+1])*f;}
const sc=document.createElement('canvas');sc.width=gw;sc.height=gh;const sg=sc.getContext('2d'),im=sg.createImageData(gw,gh),g=$('c').getContext('2d'),fl=$('fl').getContext('2d');g.imageSmoothingQuality='high';
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647,FL=Array.from({length:240},()=>[rnd()*1080,rnd()*1920,1+rnd()*2.6,60+rnd()*110,rnd()*6.3]);
const flakes=(t,a)=>{fl.clearRect(0,0,1080,1920);if(a<=0)return;fl.save();fl.beginPath();fl.rect(0,0,1080,212);fl.rect(0,1600,1080,320);if(a===1)fl.rect(0,${MY},1080,${VH});fl.clip();fl.fillStyle='#dfeaf3';for(const[x,y,r,v,p]of FL){fl.globalAlpha=a*(.25+r*.16);fl.beginPath();fl.arc((x+Math.sin(t*1.3+p)*14-t*18+2160)%1080,(y+(t+3)*v*(.6+r*.3))%1920,r,0,7);fl.fill();}fl.restore();};
const map=(q,la)=>{g.drawImage(img,${cx},${cy},${cw},${ch},0,${MY},1080,${VH});const n=Math.min(ND-1,q|0),f=q-n;for(let i=0;i<gw*gh;i++){const v=F[n][i]+(F[n+1][i]-F[n][i])*f,k=Math.min(1023,v*4|0)*4;im.data[i*4]=ramp[k];im.data[i*4+1]=ramp[k+1];im.data[i*4+2]=ramp[k+2];im.data[i*4+3]=v<1?0:ramp[k+3]*fade[i]*255*(.62+.38*H[i*4]/150);}
 sg.putImageData(im,0,0);g.drawImage(sc,0,${MY},1080,${VH});
 for(const r of R){g.globalAlpha=la;g.strokeStyle='#f3f5f6';g.lineWidth=2.5;g.beginPath();g.moveTo(r.lx,r.up?r.ly:r.ly+4);g.lineTo(r.lx,r.up?${MY}+14:${MY + VH}-14);g.lineTo(r.x,r.y);g.stroke();g.beginPath();g.arc(r.x,r.y,9,0,7);g.fillStyle='#f3f5f6';g.fill();g.lineWidth=3;g.strokeStyle='#11181f';g.stroke();}g.globalAlpha=1;};
const vs=[...document.querySelectorAll('.v')],pg=[...document.querySelectorAll('.pg')],br=[...document.querySelectorAll('.br')],rg=[...document.querySelectorAll('.rg')];
const PM=${PM.toFixed(1)},sq=v=>Math.sqrt(Math.max(0,v)/PM),GX=150,GY=1240,GS=700,GW=780,X=v=>GX+sq(v)*GW,Y=v=>GY-sq(v)*GS;
const TK=[0,5,20,50,100,150].filter(v=>v<PM);
window.render=t=>{const hook=t<0;if(hook)t=${E1}-.6;const sceneA=hook||t<${E1},b=!sceneA&&t<${E2};$('s1').style.opacity=sceneA?1:0;$('s2').style.opacity=b?1:0;$('s3').style.opacity=!sceneA&&!b?1:0;g.clearRect(0,0,1080,1920);flakes(t,sceneA?1:.25);
 if(sceneA){const q=cl((t-.3)/4.6,0,1)*ND;map(Math.min(ND-1e-4,q),1);vs.forEach(e=>{const c=R[e.dataset.i].cum,n=Math.min(ND-1,q|0),f=Math.min(1,q-n),a=n?c[n-1]:0;e.textContent=Math.round(a+(c[n]-a)*f);});pg.forEach((e,i)=>e.style.width=cl(q-i,0,1)*100+'%');return;}
 if(b){const u=t-${E1};br.forEach((e,i)=>{const p=ez((u-.7-i*.22)/.9),m=+e.dataset.m,a=m+(e.dataset.a-m)*p,z=m+(e.dataset.b-m)*p;e.style.left=a+'px';e.style.width=(z-a)+'px';rg[i].style.opacity=ez((u-1-i*.22)/.5);});return;}
 const u=t-${E2};g.font="600 26px 'Sofia Sans'";g.lineWidth=2;for(const v of TK){g.strokeStyle='#263340';g.beginPath();g.moveTo(X(v),GY);g.lineTo(X(v),GY-GS);g.moveTo(GX,Y(v));g.lineTo(GX+GW,Y(v));g.stroke();g.fillStyle='#b3bec8';g.textAlign='center';g.fillText(v,X(v),GY+34);g.textAlign='right';if(v)g.fillText(v,GX-12,Y(v)+9);}
 g.fillStyle='rgba(159,208,242,.16)';g.beginPath();for(let v=0;v<=PM;v+=1)g.lineTo(X(v),Y(Math.min(PM,v+5)));for(let v=PM;v>=0;v-=1)g.lineTo(X(v),Y(Math.max(0,v-5)));g.fill();g.strokeStyle='#9fd0f2';g.lineWidth=3;g.beginPath();g.moveTo(X(0),Y(0));g.lineTo(X(PM),Y(PM));g.stroke();
 g.fillStyle='#b3bec8';g.textAlign='right';g.fillText('forecast, cm →',GX+GW,GY+72);g.textAlign='left';g.fillText('↑ measured, cm',GX-90,GY-GS-22);
 P.forEach((p,i)=>{const a=ez((u-.4-i/P.length*1.7)/.4);if(!a)return;const big=i===${P.indexOf(miss)};g.globalAlpha=a;g.beginPath();g.arc(X(p[2]),Y(p[3]),(big?13:8)*(2-a),0,7);g.fillStyle=big?'#ffc861':'#f3f5f6';g.fill();g.lineWidth=2;g.strokeStyle='#11181f';g.stroke();});g.globalAlpha=1;$('ok').style.opacity=ez((u-2.3)/.5);};
window.render(-1);window.ready=true;}catch(e){window.ready=String(e.stack||e);}})();</script></body></html>`;
  fs.mkdirSync(out, { recursive: true }); const b = await L.browser();
  try { const pg = await L.page(b, html, 1920); await L.film(pg, path.join(out, `${name}.mp4`), 1920, END, -1, -1); await pg.close(); } finally { await b.close(); }
  return { title, max, span, when, days: dates.map(x => new Date(x).toISOString().slice(0, 10)), rows: rows.map(r => ({ id: r.id, name: r.name, top: r.top, cm: Math.round(r.cm), range: r.range })), five: five.map(r => ({ id: r.id, name: r.name, cm: Math.round(r.cm), range: r.range })), last: enough ? { n: P.length, near5, miss: miss && { name: nice(miss[0]), said: Math.round(miss[2]), got: Math.round(miss[3]) } } : null };
}
// the caption, for the Thursday radar and the snowfall alerts alike; several countries: English only (owner, 24 Dec 2026)
export function snowCaption(r) {
  const t = r.rows.slice(0, 5), named = t.slice(0, 3).map(x => x.name);
  return L.mention([`${named.join(', ')}: ${r.title.charAt(0).toLowerCase() + r.title.slice(1)} ❄️`, '',
    `New snow forecast at the top of the runs, ${r.span}, with the likely range:`, ...t.map((x, i) => `${i + 1}. ${x.name}: ${x.cm} cm (${x.range[0]} to ${x.range[1]})`), '',
    'How sure is that? The ranges come from two winters of our own forecasts, compared with fresh snow measured by hand at 148 stations. They hold about 8 times out of 10, less often in the largest storms.',
    ...(r.last ? ['', `Last week, ${r.last.near5} of our ${r.last.n} forecasts for the next day were within 5 cm (days with 3 cm or more).${r.last.miss ? ` Largest miss: ${r.last.miss.name}, ${r.last.miss.said} cm forecast, ${r.last.miss.got} measured.` : ''}`] : []), '',
    'So much new snow raises the avalanche danger: read the bulletin before you leave the marked runs.', '',
    'Forecast for every resort: pistemeter.com, link in bio', L.LANGS,
    'Forecast: Pistemeter, from Open-Meteo models (ECMWF, Météo-France, MeteoSwiss, DWD…). Snow measured by Météo-France, SLF, GeoSphere Austria and DWD.', '',
    [...new Set([...named.map(L.tag), '#enneigement', '#skialpes'])].slice(0, 5).join(' ')].join('\n'), t.map(x => x.id), true);
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) console.log(JSON.stringify(await snowReel(process.argv[2] || '.work/snow-reel', process.argv[3] || 'snow'), null, 1));
