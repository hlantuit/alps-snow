// The introduction reel, to be pinned on the profile (owner, 27 Dec 2026): what Pistemeter is, in 20 seconds and without a season's date.
//   node scripts/social/intro.mjs [out] [slot] [area]      STILLS=0,3 for still frames
// One mountain: the shadows of a winter day cross it (sun.js method of series.mjs), its runs light up, lift off and line up by length;
// then a measured storm on the bench (intro-snow.json, drawn by snow-scene.js), then every ski area on the site. English only: several countries.
import fs from 'node:fs'; import path from 'node:path'; import * as L from './lib.mjs';
const [out = 'social', slot = 'intro', areaId = 'zermatt'] = process.argv.slice(2), { esc, num, MARK, CSS, W, COLOUR, plate } = L, HOUR = 36e5;
const read = f => fs.readFileSync(new URL(f, import.meta.url), 'utf8'), J = x => JSON.stringify(x).replace(/</g, '\\u003c');
const a = L.area(areaId), runs = a.runs.filter(r => !r.liaison && r.colour && a.geo.has(r.id)).sort((x, y) => y.len - x.len), long = runs.find(r => r.name);
const pts = runs.flatMap(r => a.geo.get(r.id).lines.flat()), lim = k => pts.reduce((q, p) => [Math.min(q[0], p[k]), Math.max(q[1], p[k])], [99, -99]), [x0, x1] = lim(0), [y0, y1] = lim(1), c = [(x0 + x1) / 2, (y0 + y1) / 2], s0 = Math.max(L.dist([x0, c[1]], [x1, c[1]]), L.dist([c[0], y0], [c[0], y1])), side = s0 + 15000;
const R = runs.map(r => ({ hex: COLOUR[r.colour], len: r.len, lines: a.geo.get(r.id).lines }));
// the storm
const S = JSON.parse(read('./intro-snow.json')), n = S.rows.length - 1, got = Math.round(S.rows[n].hs - S.rows[0].hs), RAD = Math.PI / 180;
const sunH = ms => { const d = ms / 864e5 - 10957.5, g = (357.529 + .98560028 * d) * RAD, q = 280.459 + .98564736 * d, l = (q + 1.915 * Math.sin(g)) * RAD, e = 23.439 * RAD, dec = Math.asin(Math.sin(e) * Math.sin(l)), ra = Math.atan2(Math.cos(e) * Math.sin(l), Math.cos(l)), H = (((18.697374558 + 24.06570982441908 * d) % 24) * 15 + S.lon) * RAD - ra; return Math.asin(Math.sin(S.lat * RAD) * Math.sin(dec) + Math.cos(S.lat * RAD) * Math.cos(dec) * Math.cos(H)) / RAD; };
const light = Array.from({ length: n * 4 + 1 }, (_, i) => +Math.min(1, Math.max(0, (sunH(Date.parse(S.rows[0].time) + i * HOUR / 4) + 7) / 14) * .76 + .24).toFixed(3));
// the Alps: the home page's relief and one dot per ski area
const geo = JSON.parse(fs.readFileSync('assets/data/alps-geo.json', 'utf8')).corners, merc = la => Math.asinh(Math.tan(la * RAD)), IW = 2304, IH = 1536;
const onMap = v => [(v.lon - geo[0][0]) / (geo[1][0] - geo[0][0]) * IW, (merc(geo[0][1]) - merc(v.lat)) / (merc(geo[0][1]) - merc(geo[1][1])) * IH];
const dots = L.DOMS.map(d => { const v = d.villages.map(onMap); return [v.reduce((s, p) => s + p[0], 0) / v.length, v.reduce((s, p) => s + p[1], 0) / v.length]; }).sort((p, q) => p[0] - q[0]);
const nRuns = L.DOMS.reduce((s, d) => s + L.area(d.id).runs.length, 0), round = Math.floor(nRuns / 1000) * 1000;
// where the camera stands, degrees from east, anticlockwise: Zermatt from the east-north-east, so that the Matterhorn closes the view
const AZ = process.env.AZ ? +process.env.AZ : { zermatt: 40 }[areaId] ?? null;
const VY = 440, VH = 900, TOP = 148;
const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>${CSS}body{width:${W}px;height:1920px;position:relative}.s{position:absolute;inset:0}.k{font:600 30px/1.25 var(--font);color:var(--ink-2)}h1{font-size:88px}.big{font:800 132px/.95 var(--head)}</style></head><body>
<canvas id="v" class="abs" width="${W}" height="${VH}" style="left:0;top:${VY}px"></canvas><canvas id="l" class="abs" width="${W}" height="${VH}" style="left:0;top:${VY}px"></canvas>
<div class="abs" style="left:70px;top:226px">${MARK}</div>
<div class="s" id="s0"><div class="abs" style="left:70px;top:300px;width:900px"><h1 data-fit>Your ski runs, measured</h1></div><div class="abs k" style="left:70px;top:1376px;width:850px;font-size:44px">How long they are, when the sun is on them, how much snow really fell.</div></div>
<div class="s" id="s1"><div class="abs" style="left:70px;top:300px;width:900px"><h1 data-fit>Where is the sun?</h1></div>
<div class="abs" style="left:70px;top:1376px;width:850px;display:flex;justify-content:space-between;align-items:flex-end"><div id="clk" class="big"></div><div style="text-align:right"><div id="pc" style="font:800 84px/1 var(--head);color:var(--sun)"></div><div class="k">of the runs in the sun</div></div></div>
<div class="abs foot" style="left:70px;top:1540px;width:850px"><b>Shadows cast by the terrain itself, every 15 minutes.</b><br>${esc(a.name)} in late January, clear sky · Mapterhorn, © OpenStreetMap</div></div>
<div class="s" id="s2"><div class="abs" style="left:70px;top:300px;width:900px"><h1 data-fit>How long is that run?</h1></div>
<div class="abs" id="lg" style="left:70px;top:1376px;width:850px;display:flex;align-items:center;gap:28px">${plate(long.colour, long.name)}<div class="big" style="font-size:104px;white-space:nowrap">${num(long.len / 1000, 'en', 1)}<span style="font-size:56px;color:var(--ink-2)"> km</span></div></div>
<div class="abs foot" style="left:70px;top:1540px;width:850px"><b>${runs.length} runs of ${esc(a.name)}, each measured every 5 m on the terrain.</b><br>Runs: © OpenStreetMap · terrain: national survey, Mapterhorn</div></div>
<div class="s" id="s3"><div class="abs" style="left:70px;top:300px;width:900px"><h1 data-fit style="font-size:78px">How much snow really fell?</h1></div>
<div class="abs" style="left:70px;top:1376px;width:850px;display:flex;justify-content:space-between;align-items:flex-end"><div><div id="n" class="big"></div><div class="k">measured</div></div><div style="text-align:right;color:var(--sun)"><div style="font:800 84px/1 var(--head)">${S.forecast} cm</div><div class="k">forecast the day before</div></div></div>
<div class="abs foot" style="left:70px;top:1560px;width:850px"><b>Hourly readings at ${esc(S.name)}, ${num(S.elev)} m: one storm of ${n} hours.</b> Bench drawn to scale.<br>Data: ${esc(S.credit)} · forecast: Open-Meteo</div></div>
<div class="s" id="s4"><div class="abs" style="left:70px;top:300px;width:900px"><h1 data-fit>All over the Alps</h1></div>
<div class="abs" style="left:70px;top:1130px;width:880px;display:flex;gap:90px"><div><div class="big" id="a"></div><div class="k" style="font-size:38px">ski areas</div></div><div><div class="big" id="r"></div><div class="k" style="font-size:38px">runs measured</div></div></div>
<div class="abs" style="left:70px;top:1376px;width:850px"><div style="font:800 76px/1.1 var(--head)">pistemeter.com</div><div class="k" style="font-size:38px;margin-top:8px">Free, without ads. Link in bio.</div></div></div>
<script>${read('./terrain.js')}
${read('./snow-scene.js')}
const RUNS=${J(R)},SN=${J(S.rows.map(r => [r.hs - S.rows[0].hs, r.rr, r.ff]))},LI=${J(light)},DOTS=${J(dots)},N=${n},$=i=>document.getElementById(i);window.ready=false;
(async()=>{try{
const cl=(x,a,b)=>Math.min(b,Math.max(a,x)),ez=x=>{x=cl(x,0,1);return x*x*(3-2*x);},mix=(a,b,p)=>a+(b-a)*p,VH=${VH},side=${side};
const T=await TE.load(${c[0]},${c[1]},side,1500,14),n=T.n,SZ=4096,px=SZ/side,w=Math.max(26,${s0}/190)*px,base=TE.canvas(TE.relief(T,${AZ}==null?{}:{az:90-${AZ}+55}),SZ),col=TE.canvas(base,SZ);TE.runs(col,T,RUNS,w,1,1.6);
// the day: brightness of the ground every 15 minutes, 9:00 to 16:00
const big=side+18000,M=1500,TS=await TE.load(${c[0]},${c[1]},big,M,12),m0=Math.floor((M-M*side/big)/2),m1=M-m0;let zmax=0;for(const v of TS.h)zmax=Math.max(zmax,v);for(const v of T.h)zmax=Math.max(zmax,v);
const seg=[];for(const r of RUNS)for(const l of r.lines)for(let i=1;i<l.length;i++){const A=T.uv(...l[i-1]),B=T.uv(...l[i]),d=Math.hypot(B[0]-A[0],B[1]-A[1])*side,k=Math.max(1,Math.round(d/30));for(let q=0;q<k;q++)seg.push([A[0]+(B[0]-A[0])*q/k,A[1]+(B[1]-A[1])*q/k,A[0]+(B[0]-A[0])*(q+1)/k,A[1]+(B[1]-A[1])*(q+1)/k,d/k]);}
const tot=seg.reduce((s,p)=>s+p[4],0),KF=[],D0=Date.parse('2027-01-25T00:00Z')-36e5,rad=Math.PI/180;
for(let m=540;m<=960;m+=15){const s=TE.sun(D0+m*6e4,${c[1]},${c[0]}),lit=s.alt>.3?TE.shadow(TS,s.az,s.alt,zmax,m0,m1):new Uint8Array((m1-m0)**2),ww=m1-m0,L=(u,v)=>{const x=cl(u*M/1*(side/big)+(M*(1-side/big))/2-m0-.5,0,ww-1.01),y=cl(v*M*(side/big)+(M*(1-side/big))/2-m0-.5,0,ww-1.01),a=x|0,b=y|0,f=x-a,g=y-b,q=b*ww+a;return(lit[q]*(1-f)+lit[q+1]*f)*(1-g)+(lit[q+ww]*(1-f)+lit[q+ww+1]*f)*g;};
 const lx=Math.sin(s.az*rad)*Math.cos(s.alt*rad),ly=-Math.cos(s.az*rad)*Math.cos(s.alt*rad),lz=Math.sin(s.alt*rad),cv=document.createElement('canvas');cv.width=cv.height=n;const g=cv.getContext('2d'),im=g.createImageData(n,n);
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){const q=j*n+i,e=(j*n+i)*4,i0=Math.max(0,i-1),i1=Math.min(n-1,i+1),j0=Math.max(0,j-1),j1=Math.min(n-1,j+1),dx=(T.h[j*n+i1]-T.h[j*n+i0])/((i1-i0)*T.cell),dy=(T.h[j1*n+i]-T.h[j0*n+i])/((j1-j0)*T.cell),k=1/Math.hypot(dx,dy,1),su=(-dx*lx-dy*ly+lz)*k,sky=.3+k*.6+(dx+dy)*k*.35,A=su>0?L((i+.5)/n,(j+.5)/n)*(.34+.74*Math.pow(su,.8)):0;
  im.data[e]=20+30*sky+205*A;im.data[e+1]=29+38*sky+184*A;im.data[e+2]=43+50*sky+150*A;im.data[e+3]=255;}
 g.putImageData(im,0,0);let on=0;const st=seg.map(p=>{const v=L((p[0]+p[2])/2,(p[1]+p[3])/2)>.5;if(v)on+=p[4];return v;});KF.push({m,cv,st,pc:on/tot});}
const mk=k=>{if(k.full)return k.full;for(const o of KF)if(o.full&&Math.abs(KF.indexOf(o)-KF.indexOf(k))>1)o.full=null;const f=TE.canvas(k.cv,2048),g=f.getContext('2d');g.lineCap='round';const lw=w*2048/SZ;for(const[v,c,q]of[[2,'#11181f',1.7],[0,'#93a6b8',.8],[1,'#ffb400',1.1]]){g.strokeStyle=c;g.lineWidth=lw*q;g.beginPath();k.st.forEach((s,i)=>{if(v===2||+s===v){const p=seg[i];g.moveTo(p[0]*2048,p[1]*2048);g.lineTo(p[2]*2048,p[3]*2048);}});g.stroke();}return k.full=f;};
// the camera: seen from below, from the side most runs come down to (as in the Saturday reel)
const V=TE.view($('v'),T,base,{fog:[.86,1]}),P=RUNS.flatMap(r=>r.lines.flat().filter((_,i)=>i%3==0).map(p=>TE.xyz(T,...p)));let dx=0,dy=0;for(const r of RUNS)for(const l of r.lines)for(let i=1;i<l.length;i++){const a=TE.xyz(T,...l[i-1]),b=TE.xyz(T,...l[i]),s=a[2]>=b[2]?1:-1;dx+=s*(b[0]-a[0]);dy+=s*(b[1]-a[1]);}const A0=${AZ}==null?Math.atan2(dy,dx):${AZ}*rad,zm=P.reduce((s,p)=>s+p[2],0)/P.length;dx=Math.cos(A0);dy=Math.sin(A0);
let to=[0,0,zm],far=0;for(let d=3000;d<60000;d+=200){V.draw([to[0]+dx*d*.88,to[1]+dy*d*.88,zm+d*.47],to,34);let q=[1e9,1e9,-1e9,-1e9];for(const p of P){const s=V.project(p);q=[Math.min(q[0],s[0]),Math.min(q[1],s[1]),Math.max(q[2],s[0]),Math.max(q[3],s[1])];}if(q[2]-q[0]<960&&q[3]-q[1]<VH-190){const a=(q[0]+q[2])/2-540,b=(q[1]+q[3])/2-VH/2-40,k=d*2*Math.tan(17*rad)/VH;to=[to[0]-dy*a*k+dx*b*k*1.4,to[1]+dx*a*k+dy*b*k*1.4,zm];far=d;break;}}
if(!far)throw new Error('the runs do not fit the view');
const cam=t=>{const g=A0+(-9+18*cl(t/9,0,1))*rad;V.draw([to[0]+Math.cos(g)*far*.88,to[1]+Math.sin(g)*far*.88,zm+far*.47],to,34);};
let tx='';const tex=(k,f)=>{if(tx!==k){V.texture(f());tx=k;}},mixc=document.createElement('canvas');mixc.width=mixc.height=2048;const mg=mixc.getContext('2d');
// the runs that lift off: 60 points along each one's longest line, and the bar it becomes
const Q=80,ds=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]),RL=RUNS.map(r=>{const l=[],cut=new Set();for(const q of r.lines){if(l.length)cut.add(l.length);l.push(...q.map(p=>TE.xyz(T,...p)));}
 // along the pieces one after the other; a jump between two pieces counts for nothing and is not drawn until the run is a bar
 const st=l.map((p,i)=>i&&!cut.has(i)?ds(p,l[i-1]):0),tl=st.reduce((s,v)=>s+v,0),o=[],br=[];let i=1,d=0,piece=0;for(let q=0;q<Q;q++){const g=tl*q/(Q-1),was=piece;while(i<l.length-1&&d+st[i]<g){d+=st[i];i++;if(cut.has(i))piece++;}const f=st[i]?cl((g-d)/st[i],0,1):1;o.push(l[i].map((v,k)=>mix(l[i-1][k],v,f)));br.push(piece!==was);}
 return{hex:r.hex,len:r.len,p:o,br};}),mL=RL[0].len,rowH=(VH-20)/RL.length,g2=$('l').getContext('2d');
const lift=(t,al)=>{g2.clearRect(0,0,1080,VH);if(al<=0)return;g2.globalAlpha=al;g2.lineJoin=g2.lineCap='round';RL.forEach((r,i)=>{const p=ez((t-i/RL.length*.7)/1.5),y=10+rowH*(i+.5),lw=mix(5.5,Math.min(9,rowH*.62),p);g2.beginPath();r.p.forEach((q,k)=>{const s=V.project(q),x=mix(s[0],70+860*(r.len/mL)*k/(Q-1),p),yy=mix(s[1],y,p)-Math.sin(p*Math.PI)*70;g2[k&&!(r.br[k]&&p<.8)?'lineTo':'moveTo'](x,yy);});
  if(r.hex==='${COLOUR.black}'){g2.strokeStyle='#dfe5ea';g2.lineWidth=lw+2.4;g2.stroke();}g2.strokeStyle=r.hex;g2.lineWidth=lw;g2.stroke();});g2.globalAlpha=1;};
// the storm and the Alps share the second canvas
const off=document.createElement('canvas');off.width=940;off.height=VH-30;const snow=SNOW(off.getContext('2d'),940,VH-30,${TOP},${S.forecast});const img=new Image();img.src='data:image/jpeg;base64,${fs.readFileSync('assets/img/alps-relief.jpg').toString('base64')}';await img.decode();
const E=[4.6,10.2,15.2];// scenes end
const show=(o)=>{for(const k of[0,1,2,3,4])$('s'+k).style.opacity=o===k?1:0;};
window.render=t=>{
 if(t<0){show(0);$('v').style.opacity=1;tex('col',()=>col);cam(4.5);g2.clearRect(0,0,1080,VH);return;}
 if(t<E[0]){show(1);$('v').style.opacity=1;g2.clearRect(0,0,1080,VH);const x=cl((t-.2)/(E[0]-.7),0,1)*(KF.length-1),i=Math.min(KF.length-2,x|0),f=x-i,r=Math.round((540+x*15)/5)*5;
  mg.globalAlpha=1;mg.drawImage(mk(KF[i]),0,0);mg.globalAlpha=f;mg.drawImage(mk(KF[i+1]),0,0);const c=ez((t-E[0]+.35)/.35);if(c>0){mg.globalAlpha=c;mg.drawImage(col,0,0,2048,2048);}V.texture(mixc);tx='';cam(t);
  $('clk').textContent=(r/60|0)+':'+String(r%60).padStart(2,'0');$('pc').textContent=Math.round(mix(KF[i].pc,KF[i+1].pc,f)*100)+' %';return;}
 if(t<E[1]){const u=t-E[0];show(2);const L0=.8;tex(u<L0?'col':'base',()=>u<L0?col:base);cam(t);$('v').style.opacity=1-ez((u-L0-.2)/1);lift(u-L0,u<L0?0:1);$('lg').style.opacity=ez((u-L0-1.3)/.4);return;}
 $('v').style.opacity=0;g2.clearRect(0,0,1080,VH);
 if(t<E[2]){const u=t-E[1],q=cl((u-.2)/3.6,0,1)*N,i=Math.min(N-1,q|0),f=q-i,at=k=>mix(SN[i][k],SN[i+1][k],f),e=Math.min(LI.length-2,q*4|0);show(3);snow({d:Math.max(0,at(0)),rr:SN[Math.min(N,i+1)][1],wd:at(2),L:mix(LI[e],LI[e+1],q*4-e),t:u});g2.drawImage(off,70,15);$('n').innerHTML=Math.round(at(0))+'<span style="font-size:60px;color:var(--ink-2)"> cm</span>';return;}
 const u=t-E[2],sx=150,sw=2060,k=1080/sw,sy=210;show(4);g2.drawImage(img,sx,sy,sw,640/k,0,10,1080,640);const c=ez(u/1.8)*(DOTS.length+14);DOTS.forEach((p,i)=>{const a=cl(c-i,0,1);if(!a)return;const x=(p[0]-sx)*k,y=(p[1]-sy)*k+10;g2.beginPath();g2.arc(x,y,7+7*(1-ez((c-i)/14)),0,7);g2.fillStyle='#ffc861';g2.fill();g2.lineWidth=2.5;g2.strokeStyle='#11181f';g2.stroke();});
 $('a').textContent=Math.round(ez(u/1.8)*DOTS.length);$('r').textContent=(Math.round(ez(u/1.8)*${round}/100)*100).toLocaleString('en-GB')+(u>=1.8?'+':'');};
window.render(0);window.ready=true;}catch(e){window.ready=String(e.stack||e);}})();</script></body></html>`;
fs.mkdirSync(out, { recursive: true }); const br = await L.browser();
try { const pg = await L.page(br, html, 1920); await L.film(pg, path.join(out, `${slot}.mp4`), 1920, 19.4, -1, -1); await pg.close(); } finally { await br.close(); }
const keys = [areaId, S.area];
const caption = L.mention(L.caption('en', {
  en: ['Where is the sun? How long is that run, really? How much snow fell, and how much was forecast?', '', `Pistemeter measures it, for ${L.DOMS.length} ski areas and more than ${num(round)} runs in the Alps. Free and without ads.`, '', `In this video: ${a.name}, in the sun and run by run, and a storm of ${got} cm in ${n} hours at ${S.name}.`, '', 'Which ski area is yours?'],
}, ['Your resort: pistemeter.com, link in bio', L.LANGS, `Runs: © OpenStreetMap contributors. Terrain: Mapterhorn. Snow: ${S.credit}. Forecast: Open-Meteo.`, '', '#skiing #alps #skialpes #pistemeter']), keys, true);
fs.writeFileSync(path.join(out, `${slot}.json`), JSON.stringify({ kind: 'intro', lang: 'en', keys, media: [`${slot}.mp4`], cover: `${slot}.jpg`, title: 'Your ski runs, measured', caption }, null, 1)); console.log(caption);
