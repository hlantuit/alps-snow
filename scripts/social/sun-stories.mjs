// Two sun reels (owner, 24 Dec 2026), put on a day by social/plan.json; same makers' interface as series.mjs:
//   sunback  a village the mountains keep in the shade in midwinter: which houses see the sun, day by day, until it is back
//   follow   one resort on one day: which run to be on to stay in the sun, 9:00 to 16:30
// The computed dates of `sunback` came 5 to 16 days early against published ones (Oberterzen, Bristen, Emmetten): always say "around".
import fs from 'node:fs'; import path from 'node:path'; import * as L from './lib.mjs';
const { esc, num, MARK, plate, place, CSS, W, COLOUR } = L, H = 1920;
const TERRAIN = fs.readFileSync(new URL('./terrain.js', import.meta.url), 'utf8'), J = x => JSON.stringify(x).replace(/</g, '\\u003c');
const doc = (body, js) => `<!DOCTYPE html><html><head><meta charset="utf-8"><style>${CSS}body{width:${W}px;height:${H}px;position:relative}</style></head><body>${body}<script>${TERRAIN}\n${js}</script></body></html>`;
const LOC = { en: 'en-GB', fr: 'fr-FR', de: 'de-CH' };
export const day = (d, l) => new Intl.DateTimeFormat(LOC[l], { day: 'numeric', month: 'long', timeZone: 'UTC' }).format(new Date(`${d}T12:00Z`));
const EZ = 'const ez=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x);},$=i=>document.getElementById(i);';

const tail = (credit, ...t) => ['', 'Every run, measured: pistemeter.com, link in bio · Toutes les pistes, mesurées : lien en bio · Alle Pisten, vermessen: Link in der Bio.', L.LANGS, credit, '', [...t.map(L.tag), '#skialpes', '#pistemeter'].join(' ')].join('\n');
export const VILLAGES = { lanslebourg: { name: 'Lanslebourg', area: 'Val Cenis', dom: 'val-cenis', lat: 45.28526, lon: 6.87665, houses: 'houses-lanslebourg.json' } };
export async function sunback(b, out, rnd, date, force = 'lanslebourg', slot = 'mon') {
  const id = force.split('/').pop(), v = VILLAGES[id], y = +date.slice(0, 4) - (date.slice(5) < '07' ? 1 : 0), from = `${y}-11-10`, to = `${y + 1}-02-07`, houses = JSON.parse(fs.readFileSync(new URL(`./${v.houses}`, import.meta.url), 'utf8')), VH = 840, VY = 512, days = Math.round((Date.parse(to) - Date.parse(from)) / 864e5);
  const html = doc(`<div class="abs" style="left:70px;top:226px">${MARK}</div><div class="abs" style="left:70px;top:290px" data-fit>${place(`${v.name}, ${v.area}`)}</div>
<div class="abs" style="left:70px;top:378px"><h1 id="ti" style="font-size:74px"></h1><div id="tf" class="fr" style="font-size:34px;margin-top:8px"></div></div>
<canvas id="v" class="abs" width="${W}" height="${VH}" style="left:0;top:${VY}px"></canvas>
<div class="abs" style="left:70px;top:1366px;width:850px;display:flex;justify-content:space-between;align-items:flex-end"><div><div id="d" style="font:800 88px/0.95 var(--head);white-space:nowrap"></div></div><div style="text-align:right"><div id="n" style="font:800 74px/1 var(--head);color:#ffc861"></div><div style="font:600 26px/1.2 var(--font);color:var(--ink-2);margin-top:4px">of the buildings get some sun<br>des bâtiments ont du soleil</div></div></div>
<svg class="abs" id="g" style="left:70px;top:1520px;overflow:visible" width="850" height="50"></svg>
<div class="abs foot" style="left:70px;top:1584px;width:850px"><b>The shadow of the mountains, computed for each of ${houses.length} buildings.<br>L’ombre des montagnes, calculée pour chacun des ${houses.length} bâtiments.</b><br>Clear sky. Real dates can differ by one to two weeks · Mapterhorn, © OpenStreetMap</div>`, `
const HO=${J(houses)},LAT=${v.lat},LON=${v.lon},ND=${days},D0=Date.parse('${from}T00:00Z');${EZ}window.ready=false;
(async()=>{try{
const A=await TE.load(LON,LAT,6400,1280,15),B=await TE.load(LON,LAT,30000,1200,12),R=Math.PI/180,z=(x,y,d)=>{const S=d<1500?A:B;return S.at(x/S.side+.5,.5-y/S.side);};
// horizon of a point, 90° to 270°
const hor=(x,y,up,st,dd)=>{const z0=z(x,y,0)+up,o=[];for(let a=90;a<=270;a+=st){const s=Math.sin(a*R),c=Math.cos(a*R);let m=-9;for(let d=dd;d<13000;d+=Math.max(dd/2,d*.012)){const q=(z(x+s*d,y+c*d,d)-z0-d*d/14.7e6)/d;if(q>m)m=q;}o.push(Math.atan(m)/R);}return o;};
const PATH=[];for(let q=0;q<=ND;q++){const p=[];for(let u=420;u<=1000;u+=2){const s=TE.sun(D0+q*864e5+u*6e4,LAT,LON);if(s.alt>0&&s.az>90&&s.az<270)p.push([s.az,s.alt+.27]);}PATH.push(p);}
const best=(h,st,q)=>{let m=-99,n=0;for(const[a,e]of PATH[q]){const j=(a-90)/st,f=j|0,k=h[f]+(h[f+1]-h[f])*(j-f);if(e-k>m)m=e-k;if(e>k)n+=2;}return[m,n];};
const c=hor(0,0,1.7,.25,5),CEN=PATH.map((_,q)=>best(c,.25,q)[1]);
const HS=HO.map(p=>{const w=p.map(l=>TE.xyz(A,...l)),x=w.reduce((s,q)=>s+q[0],0)/w.length,y=w.reduce((s,q)=>s+q[1],0)/w.length,h=hor(x,y,1.7,1,10);return PATH.map((_,q)=>best(h,1,q)[1]);});
const PC=PATH.map((_,q)=>HS.filter(h=>h[q]>0).length/HS.length);
// the ground: for every 16 m, by how much the sun clears the horizon on its best moment of the day
const SD=4600,GN=290,G=[];for(let j=0;j<GN;j++)for(let i=0;i<GN;i++)G.push(hor(((i+.5)/GN-.5)*SD,(.5-(j+.5)/GN)*SD,1.7,4,24));
const MAP=PATH.map((_,q)=>Float32Array.from(G,h=>best(h,4,q)[0]));
window.R={CEN,PC,first:HS.map(h=>h.filter(x=>!x).length)};
const T=await TE.load(LON,LAT,SD,900,14),SZ=2300,rel=TE.canvas(TE.relief(T,{lo:'#0d141c',hi:'#ffffff',alt:50}),SZ).getContext('2d').getImageData(0,0,SZ,SZ).data;
const cv=document.createElement('canvas');cv.width=cv.height=SZ;const g=cv.getContext('2d'),V=TE.view($('v'),T,cv,{fog:[.8,1]}),im=g.createImageData(SZ,SZ);
const paths=HO.map(p=>{const o=new Path2D();p.forEach((l,i)=>{const[u,w]=T.uv(...l);o[i?'lineTo':'moveTo'](u*SZ,w*SZ);});o.closePath();return o;});
const paint=x=>{const q=Math.min(ND-1,x|0),f=x-q,M0=MAP[q],M1=MAP[q+1];
 for(let j=0,p=0;j<SZ;j++){const gy=Math.min(GN-1.001,Math.max(0,(j+.5)/SZ*GN-.5)),b=gy|0,e=gy-b;for(let i=0;i<SZ;i++,p+=4){const gx=Math.min(GN-1.001,Math.max(0,(i+.5)/SZ*GN-.5)),a=gx|0,k=gx-a,o=b*GN+a,s=M=>(M[o]*(1-k)+M[o+1]*k)*(1-e)+(M[o+GN]*(1-k)+M[o+GN+1]*k)*e;
  const m=s(M0)*(1-f)+s(M1)*f,l=Math.min(1,Math.max(0,m/.5+.5)),r=rel[p]/255;
  im.data[p]=(16+58*r)*(1-l)+(120+135*r)*l;im.data[p+1]=(25+78*r)*(1-l)+(98+144*r)*l;im.data[p+2]=(42+104*r)*(1-l)+(70+142*r)*l;im.data[p+3]=255;}}
 g.putImageData(im,0,0);const n=Math.round(x);g.lineWidth=2.5;paths.forEach((o,i)=>{const on=HS[i][n]>0;g.fillStyle=on?'#ffb400':'#0a1017';g.strokeStyle=on?'#5a3200':'#93a7ba';g.fill(o);g.stroke(o);});V.texture(cv);};
const zc=T.at(.5,.5),gx=q=>q/ND*850,gy=p=>48-p*44,line=PC.map((p,q)=>gx(q).toFixed(1)+','+gy(p).toFixed(1)).join('L'),MO=['January','February','','','','','','','','','November','December'];
const gone=CEN.findIndex(m=>!m),back=CEN.findIndex((m,q)=>q>gone&&m>0);window.R.gone=gone;window.R.back=back;
window.render=t=>{const x=Math.min(ND,Math.max(0,(t-.5)/10.5*ND)),n=Math.round(x),dt=new Date(D0+n*864e5);paint(x);
 const g0=(-14+22*Math.min(1,t/12))*R;V.draw([120+Math.sin(g0)*1330,-Math.cos(g0)*1330,zc+1650],[120,70,zc],37);
 $('d').textContent=dt.getUTCDate()+' '+MO[dt.getUTCMonth()];$('n').textContent=Math.round(PC[n]*100)+' %';
 const s=n<gone?0:n<back?1:2;$('ti').textContent=['The sun is leaving','No sun for the centre','The sun is back'][s];$('tf').textContent=['Le soleil s’en va','Le centre n’a plus de soleil','Le soleil est de retour'][s];
 $('g').innerHTML='<path d="M0,48L'+line+'L850,48Z" fill="#33414e"/><path d="M'+line+'" fill="none" stroke="#8694a1" stroke-width="3"/><circle cx="'+gx(x)+'" cy="'+gy(PC[n])+'" r="10" fill="#ffc861"/>';};
window.render(0);window.ready=true;}catch(e){window.ready=String(e.stack||e);}})();`);
  const pg = await L.page(b, html, H), r = await pg.evaluate(() => window.R), at = q => new Date(Date.parse(from) + q * 864e5).toISOString().slice(0, 10), T = q => 0.5 + 10.5 * q / days;
  console.log('centre: last sun', at(r.gone - 1), 'back', at(r.back), 'days', r.back - r.gone, 'min that week', r.CEN.slice(r.back, r.back + 8).join(' '));
  console.log('houses in the sun', [0, 20, 41, r.back - 1, r.back, r.back + 3, r.back + 7, days].map(q => `${at(q)} ${Math.round(r.PC[q] * 100)}%`).join(', '), '| never dark', r.first.filter(n => !n).length);
  await L.film(pg, path.join(out, `${slot}.mp4`), H, 13, T(r.back + 5), T(r.back + 5)); await pg.close();
  if (r.gone < 1 || r.back < r.gone) throw new Error(`${v.name}: the centre keeps the sun`);
  const B = at(r.back), low = Math.round(Math.min(...r.PC) * 100), n = houses.length;
  return { keys: [`${v.dom}/${id}`], media: [`${slot}.mp4`], cover: `${slot}.jpg`, title: `The sun comes back to ${v.name}`, caption: [
    `${v.name}, ${v.area}: in midwinter the mountain hides the sun from the centre of the village. When does it come back?`, '', `Computed for each of ${n} buildings: around the winter solstice only ${low} % of them still get some sun. The centre sees it again around ${day(B, 'en')}, give or take a week or two: trees and the exact spot matter.`, '', 'Do you live there? Tell us the day you see it.', '', '—', '',
    `${v.name}, ${v.area} : au cœur de l’hiver, la montagne cache le soleil au centre du village. Quand revient-il ?`, '', `Calcul fait pour chacun des ${n} bâtiments : vers le solstice, seuls ${low} % ont encore un peu de soleil. Le centre le revoit autour du ${day(B, 'fr')}, à une ou deux semaines près : les arbres et l’endroit exact comptent.`, '', 'Vous y habitez ? Dites-nous quel jour vous le voyez.', '', '—', '',
    `${v.name}, ${v.area}: Mitten im Winter verdeckt der Berg dem Dorfzentrum die Sonne. Wann kommt sie zurück?`, '', `Für jedes der ${n} Gebäude berechnet: Um die Wintersonnenwende bekommen nur noch ${low} % etwas Sonne. Das Zentrum sieht sie um den ${day(B, 'de')} wieder, auf ein bis zwei Wochen genau: Bäume und der genaue Ort spielen eine Rolle.`, '', 'Wohnen Sie dort? Sagen Sie uns, an welchem Tag Sie sie sehen.',
    tail('Terrain: Mapterhorn. Buildings: © OpenStreetMap contributors.', v.name, v.area)].join('\n') };
}

// ── stay in the sun all day ──
const SLOTS = [[540, 630], [630, 720], [720, 810], [810, 900], [900, 990]];
export async function follow(b, out, rnd, date, force, slot = 'fri') {
  if (force) return followOne(b, out, date, force, slot);
  const gone = L.used('follow'), late = L.lately(), c = L.checkedAreas().filter(id => !gone.has(id) && !late.has(id) && L.area(id).runs.length >= 40);
  for (let i = 0; i < 4 && c.length; i++) try { return await followOne(b, out, date, c.splice(Math.floor(rnd() * c.length), 1)[0], slot); } catch (e) { console.error(e.message.split('\n')[0]); }
  throw new Error('no area with a run in the sun at every hour');
}
async function followOne(b, out, date, id, slot) {
  const a = L.area(id), VH = 790, VY = 512, runs = a.runs.filter(r => !r.liaison && a.geo.has(r.id));
  const p = runs.flatMap(r => a.geo.get(r.id).lines.flat()), m = p.reduce((q, c) => [Math.min(q[0], c[0]), Math.min(q[1], c[1]), Math.max(q[2], c[0]), Math.max(q[3], c[1])], [99, 99, -99, -99]), c = [(m[0] + m[2]) / 2, (m[1] + m[3]) / 2];
  const ext = Math.max(L.dist([m[0], c[1]], [m[2], c[1]]), L.dist([c[0], m[1]], [c[0], m[3]])), side = ext + 3600, big = side + 16000, n = 620, N = Math.round(n * big / side);
  const data = runs.map(r => ({ id: r.id, name: L.tidy(r.name || ''), c: r.colour, ok: !!(L.usable(r) && r.len >= 900 && r.climb < 25), len: r.len, lines: a.geo.get(r.id).lines }));
  const html = doc(`<div class="abs" style="left:70px;top:226px">${MARK}</div><div class="abs" style="left:70px;top:290px" data-fit>${place(a.name)}</div>
<div class="abs" style="left:70px;top:378px"><h1 style="font-size:74px">Stay in the sun all day</h1><div class="fr" style="font-size:34px;margin-top:8px">Au soleil toute la journée</div></div>
<canvas id="v" class="abs" width="${W}" height="${VH}" style="left:0;top:${VY}px"></canvas>
<div class="abs" id="a1" style="left:70px;top:1328px;width:860px"><div style="display:flex;align-items:flex-end;gap:30px"><div id="clk" style="font:800 124px/0.9 var(--head);min-width:300px"></div><div style="font:600 30px/1.25 var(--font);color:var(--ink-2);padding-bottom:4px"><b id="sh" style="color:#ffc861;font-weight:800"></b> of this run in the sun<br>de cette piste au soleil</div></div><div id="pl" style="margin-top:22px;height:92px"></div></div>
<div class="abs" id="a2" style="left:70px;top:1324px;width:880px;display:grid;grid-template-columns:120px 1fr;gap:9px 14px;align-items:center;font:800 40px/1 var(--head)"></div>
<div class="abs foot" style="left:70px;top:1596px;width:850px"><b>Shadows cast by the terrain, computed every 10 minutes for ${day(date, 'en')}.<br>Ombres du relief, calculées toutes les 10 minutes pour le ${day(date, 'fr')}.</b><br>Clear sky, without trees · Mapterhorn, © OpenStreetMap</div>`, `
const RUNS=${J(data)},SLOTS=${J(SLOTS)},HEX=${J(COLOUR)};${EZ}window.ready=false;
(async()=>{try{
const S=await TE.load(${c[0]},${c[1]},${big},${N},13),a0=(${N}-${n})>>1,sd=${n}*S.cell,T=await TE.load(${c[0]},${c[1]},sd,${n},13);let zmax=0;for(const v of S.h)zmax=Math.max(zmax,v);
const off=${+new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Paris', hour: '2-digit', hour12: false }).format(new Date(`${date}T12:00Z`)) - 12},D0=Date.parse('${date}T00:00Z')-off*36e5,K=[],n=${n},R=Math.PI/180;
const pts=RUNS.map(r=>r.lines.flatMap(l=>{const o=[];for(let i=1;i<l.length;i++){const A=T.uv(...l[i-1]),B=T.uv(...l[i]),d=Math.hypot(B[0]-A[0],B[1]-A[1])*sd,m=Math.max(1,Math.round(d/20));for(let k=0;k<m;k++)o.push([A[0]+(B[0]-A[0])*k/m,A[1]+(B[1]-A[1])*k/m,A[0]+(B[0]-A[0])*(k+1)/m,A[1]+(B[1]-A[1])*(k+1)/m,d/m]);}return o;}));
for(let u=540;u<=990;u+=10){const s=TE.sun(D0+u*6e4,${c[1]},${c[0]}),lit=s.alt>.3?TE.shadow(S,s.az,s.alt,zmax,a0,a0+n):new Uint8Array(n*n),at=q=>lit[Math.min(n-1,Math.max(0,((q[1]+q[3])/2*n)|0))*n+Math.min(n-1,Math.max(0,((q[0]+q[2])/2*n)|0))];
 K.push({u,s,lit,sh:pts.map(P=>{let t=0,o=0;for(const q of P){t+=q[4];if(at(q))o+=q[4];}return o/t;})});}
// for each part of the day the run that stays in the sun best (its worst moment counts), longer runs first when equal; no run twice
const used=new Set(),PICK=SLOTS.map(([x,y])=>{const k=K.filter(q=>q.u>=x&&q.u<=y);let b=-1,bs=-1;RUNS.forEach((r,i)=>{if(!r.ok||used.has(i))return;const v=k.map(q=>q.sh[i]),mean=v.reduce((p,c)=>p+c,0)/v.length,min=Math.min(...v),sc=min+mean+Math.min(r.len,3000)/12000;if(sc>bs){bs=sc;b=i;}});used.add(b);const v=k.map(q=>q.sh[b]);return{i:b,min:Math.min(...v),mean:v.reduce((p,c)=>p+c,0)/v.length};});
window.R=PICK.map((q,j)=>({slot:SLOTS[j],name:RUNS[q.i].name,c:RUNS[q.i].c,len:RUNS[q.i].len,min:q.min,mean:q.mean}));
window.ALL=K.map(k=>{let t=0,o=0;RUNS.forEach((r,i)=>{t+=r.len;o+=r.len*k.sh[i];});return[k.u,o/t];});
const SZ=2000,shade=k=>{const cv=document.createElement('canvas');cv.width=cv.height=n;const g=cv.getContext('2d'),im=g.createImageData(n,n),lx=Math.sin(k.s.az*R)*Math.cos(k.s.alt*R),ly=-Math.cos(k.s.az*R)*Math.cos(k.s.alt*R),lz=Math.sin(k.s.alt*R),h=T.h;
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){const l=Math.max(0,i-1),r=Math.min(n-1,i+1),u=Math.max(0,j-1),d=Math.min(n-1,j+1),dx=(h[j*n+r]-h[j*n+l])/((r-l)*T.cell),dy=(h[d*n+i]-h[u*n+i])/((d-u)*T.cell),q=1/Math.hypot(dx,dy,1),sun=(-dx*lx-dy*ly+lz)*q,sky=.3+q*.6+(dx+dy)*q*.35,A=k.lit[j*n+i]&&sun>0?.34+.74*Math.pow(sun,.8):0,p=(j*n+i)*4;im.data[p]=20+30*sky+200*A;im.data[p+1]=29+38*sky+182*A;im.data[p+2]=43+50*sky+152*A;im.data[p+3]=255;}
 g.putImageData(im,0,0);return TE.canvas(cv,SZ);};
K.forEach(k=>k.cv=shade(k));
const cv=document.createElement('canvas');cv.width=cv.height=SZ;const g=cv.getContext('2d'),V=TE.view($('v'),T,cv,{fog:[.82,1]});
const pathOf=P=>{const o=new Path2D();for(const q of P){o.moveTo(q[0]*SZ,q[1]*SZ);o.lineTo(q[2]*SZ,q[3]*SZ);}return o;},ALLP=new Path2D(),ONE=PICK.map(q=>pathOf(pts[q.i]));pts.forEach(P=>ALLP.addPath(pathOf(P)));
const px=SZ/sd,cen=PICK.map(q=>{const P=pts[q.i],u=P.reduce((s,z)=>s+z[0],0)/P.length,v=P.reduce((s,z)=>s+z[1],0)/P.length;return[(u-.5)*sd,(.5-v)*sd];}),zm=RUNS.flatMap(r=>r.lines.flat()).reduce((s,l,_,A)=>s+T.at(...T.uv(...l))/A.length,0);
const EXT=${ext},T0=.4,PER=2.2,END=T0+5*PER,hm=u=>(u/60|0)+':'+String(u%60).padStart(2,'0');
const plate=(r,s)=>'<span class="plate'+(s?' s':'')+'" style="--s:'+HEX[r.c]+'">'+r.name.replace(/&/g,'&amp;').replace(/</g,'&lt;')+'</span>';
$('a2').innerHTML=PICK.map((q,j)=>'<span>'+hm(SLOTS[j][0])+'</span><div style="height:42px;display:flex;align-items:center"><div style="transform:scale(.82);transform-origin:left center">'+plate(RUNS[q.i],1)+'</div></div>').join('');
// the camera stands to the south and looks at the run of the moment
let shown='';window.render=t=>{const e=Math.min(1,Math.max(0,(t-T0)/(END-T0))),x=e*(K.length-1),k=Math.min(K.length-2,x|0),f=x-k,j=Math.min(4,Math.max(0,((t-T0)/PER)|0)),last=ez((t-END-.1)/1.1),mv=ez(((t-T0)-j*PER)/.8);
 g.globalAlpha=1;g.drawImage(K[k].cv,0,0);g.globalAlpha=f;g.drawImage(K[k+1].cv,0,0);g.globalAlpha=1;g.lineCap=g.lineJoin='round';
 g.strokeStyle='#11181f';g.lineWidth=26*px;g.globalAlpha=.55;g.stroke(ALLP);g.globalAlpha=1;
 const draw=(i,w)=>{for(const[col,l]of[['#ffffff',w*1.8],[HEX[RUNS[PICK[i].i].c],w]]){g.strokeStyle=col;g.lineWidth=l*px;g.stroke(ONE[i]);}},ww=EXT/75;
 if(last>.02)PICK.forEach((_,i)=>draw(i,ww));else draw(j,ww*(.6+.4*mv));V.texture(cv);
 const A=cen[Math.max(0,j-1)],B=cen[j],m=j?mv:1,cx=(A[0]+(B[0]-A[0])*m)*.72*(1-last),cy=(A[1]+(B[1]-A[1])*m)*.72*(1-last),d=EXT*(.8+.38*last),w=(-16+32*Math.min(1,t/END))*R;
 V.draw([cx+Math.sin(w)*d*.72,cy-Math.cos(w)*d*.72,zm+d*.78],[cx,cy-EXT*.03,zm],42);
 $('a1').style.opacity=1-ez((t-END)/.3);$('a2').style.opacity=ez((t-END-.25)/.4);
 const u=Math.round((540+x*10)/5)*5;$('clk').textContent=hm(u);const w0=pts[PICK[j].i]&&K[k].sh[PICK[j].i],w1=K[k+1].sh[PICK[j].i];$('sh').textContent=Math.round((w0+(w1-w0)*f)*100)+' %';const h=plate(RUNS[PICK[j].i]);if(h!==shown){$('pl').innerHTML=h;shown=h;}};
window.render(0);window.ready=true;}catch(e){window.ready=String(e.stack||e);}})();`);
  const pg = await L.page(b, html, H), r = await pg.evaluate(() => [window.R, window.ALL]);
  console.log(a.name, (ext / 1000).toFixed(1), 'km'); r[0].forEach(q => console.log(q.slot.map(u => `${(u / 60) | 0}:${String(u % 60).padStart(2, '0')}`).join('-'), q.name, q.c, q.len, 'm, in the sun: mean', Math.round(q.mean * 100), 'worst', Math.round(q.min * 100)));
  console.log('all runs', r[1].filter((_, i) => i % 6 === 0).map(q => `${(q[0] / 60) | 0}h ${Math.round(q[1] * 100)}%`).join(' '));
  if (r[0].some(q => q.mean < 0.85)) throw new Error(`${a.name}: no run stays in the sun at some hour`);
  await L.film(pg, path.join(out, `${slot}.mp4`), H, 14.4, 13.8, 13.8); await pg.close();
  const hm = (u, l) => { const h = (u / 60) | 0, m = u % 60; return l === 'fr' ? `${h} h${m ? ` ${m}` : ''}` : `${h}${l === 'de' ? '.' : ':'}${String(m).padStart(2, '0')}`; }, list = l => r[0].map(q => `${hm(q.slot[0], l)}  ${q.name}`).join('\n'), p0 = Math.round(r[1][0][1] * 100);
  return { keys: [id], media: [`${slot}.mp4`], cover: `${slot}.jpg`, title: `Stay in the sun all day at ${a.name}`, caption: [
    `${a.name}: how to stay in the sun all day on ${day(date, 'en')}. Save it for the slopes.`, '', list('en'), '', `At 9:00 only ${p0} % of the runs, by length, are in the sun. Computed from the terrain for a clear sky, without the trees. Check which runs and lifts are open.`, '', '—', '',
    `${a.name} : comment rester au soleil toute la journée, le ${day(date, 'fr')}. À garder pour les pistes.`, '', `À 9 h, seuls ${p0} % des pistes, en longueur, sont au soleil. Calculé sur le relief, par ciel clair, sans les arbres. Vérifiez les pistes et remontées ouvertes.`, '', '—', '',
    `${a.name}: so bleiben Sie am ${day(date, 'de')} den ganzen Tag in der Sonne. Am besten gleich speichern.`, '', `Um 9 Uhr liegen erst ${p0} % der Pistenlänge in der Sonne. Aus dem Relief berechnet, bei klarem Himmel, ohne Bäume. Bitte prüfen, welche Pisten und Lifte offen sind.`,
    tail('Terrain: Mapterhorn. Runs: © OpenStreetMap contributors.', a.name, 'skisoleil')].join('\n') };
}
