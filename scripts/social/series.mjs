// The daily Instagram series (week.mjs prepares them, post-instagram.mjs posts them):
//   run       Monday     a flight down one run, with its slope where you are            reel 1080 × 1920
//   guess     Tuesday    a run's true shape: green, blue, red or black?                 reel
//   duel      Wednesday  two runs at the same scale: which is steeper?                  reel
//   sun       Friday     where the sun is on the runs, 9:00 to 16:00, that very day     reel
//   mountain  Saturday   every run of one ski area, in 3D, then all from one start      reel
// (Thursday: snow-radar.mjs; Sunday: snow-check.mjs.) Reels only since 24 Dec 2026 (owner). Each maker returns { keys, media, caption, title };
// `slot` is the file name (the day: week.mjs can put any series on any day, social/plan.json).
// Runs that are named with their colour come only from areas matched to the resort's own map (checkedAreas in lib.mjs).
// "Steepest 100 m" = mean slope of the steepest 100 m along the run, the site's figure. Profiles are never stretched.
import fs from 'node:fs'; import path from 'node:path';
import * as L from './lib.mjs';
const { esc, num, COLOUR, NAME, MARK, plate, place, CSS, W } = L;
const TERRAIN = fs.readFileSync(new URL('./terrain.js', import.meta.url), 'utf8');
const R_H = 1920;
const doc = (h, body, js, css = '') => `<!DOCTYPE html><html><head><meta charset="utf-8"><style>${CSS}body{width:${W}px;height:${h}px;position:relative}${css}</style></head><body>${body}<script>${js}</script></body></html>`;
const J = x => JSON.stringify(x).replace(/</g, '\\u003c');
const fig = (v, d = 0) => num(v, 'en', d);
const km = (m, l) => `${num(m / 1000, l, 1)} km`;
const deg = (v, l) => `${num(Math.round(v), l)}°`;
const demCredit = a => (a.meta.dem.startsWith('IGN') ? 'IGN LiDAR HD' : 'national terrain models');
// 3 to 5 specific hashtags: the ski areas shown, then the region; never a long list of generic ones
const tags = (...x) => [...new Set([...x.map(L.tag), '#skialpes', '#pistemeter'])].slice(0, 5).join(' ');
// German (Swiss spelling, ss): the run colours as adjectives, 'eine rote Piste', 'zwei rote Pisten'
const DE = { green: 'grüne', blue: 'blaue', red: 'rote', black: 'schwarze' };
const tail = (lang, credit, ...t) => [L.say(lang, L.MEASURED), L.LANGS, credit, '', tags(...t)];
// the pictures of these series are written in English and French, except the sun reel's: they only take areas whose second language is French
const inFrench = id => L.langOf(id) === 'fr';
const pickW = (rnd, list, w) => { const s = list.map(w), t = s.reduce((a, b) => a + b, 0); let q = rnd() * t; for (let i = 0; i < list.length; i++) if ((q -= s[i]) <= 0) return list[i]; return list.at(-1); };
const where = (a, r) => { const v = a.resorts[r.resort]; return v && v !== a.name ? `${v} · ${a.name}` : a.name; };
// the run's shape: distance along the ground, height and slope, every 5 m
const shape = (a, r) => a.profiles[r.id];
const pool = (min = 800) => L.checkedAreas().filter(inFrench).flatMap(id => { const a = L.area(id); return a.runs.filter(r => L.usable(r) && r.len >= min && shape(a, r)?.length > 20).map(r => ({ a, r })); });
const key = x => `${x.a.id}/${x.r.id}`;
const median = v => [...v].sort((a, b) => a - b)[v.length >> 1];
const dstr = pts => pts.map(p => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join('L');
const statRow = r => `<div class="stat"><b>${fig(Math.round(r.slope.s100))}°</b><span>steepest 100 m<br>100 m les plus raides</span></div><div class="stat"><b>${fig(r.len / 1000, 1)}<i>km</i></b><span>long<br>de long</span></div><div class="stat"><b>${fig(r.drop)}<i>m</i></b><span>drop<br>de dénivelé</span></div>`;

// ── Monday: one run, measured ──
export async function run(b, out, rnd, date, force, slot = 'mon') {
  const gone = L.used(), lately = L.lately();
  let c = pool(1400).filter(x => !gone.has(key(x)) && x.r.len < 4500 && x.r.slope.s100 >= 24 && x.r.climb < 15 && L.lineOf(x.a, x.r));
  if (c.some(x => !lately.has(x.a.id))) c = c.filter(x => !lately.has(x.a.id));
  const x = force ? pool(0).find(q => key(q) === force) : pickW(rnd, c, q => (q.r.slope.s100 - 20) ** 1.5 * Math.sqrt(q.r.drop) * Math.log(q.a.runs.length));
  const { a, r } = x, line = L.lineOf(a, r), pr = shape(a, r);
  const ll = line.reduce((m, p) => [Math.min(m[0], p[0]), Math.min(m[1], p[1]), Math.max(m[2], p[0]), Math.max(m[3], p[1])], [99, 99, -99, -99]);
  const mid = [(ll[0] + ll[2]) / 2, (ll[1] + ll[3]) / 2], side = Math.round(Math.max(L.dist([ll[0], mid[1]], [ll[2], mid[1]]), L.dist([mid[0], ll[1]], [mid[0], ll[3]])) + 3600);
  const near = a.runs.filter(o => o.id !== r.id && o.colour).map(o => ({ hex: COLOUR[o.colour], lines: a.geo.get(o.id)?.lines || [] }));
  const VY = 466, VH = 690, PW = 880, sc = Math.min(PW / r.len, 210 / r.drop), zt = Math.max(...pr.map(p => p[1])), PH = Math.ceil(r.drop * sc) + 8;
  const pts = pr.map(p => [p[0] * sc, (zt - p[1]) * sc]);
  const html = doc(R_H, `
<div class="abs" style="left:70px;top:226px">${MARK}</div>
<div class="abs" style="left:70px;top:296px" data-fit>${plate(r.colour, r.name)}</div>
<div class="abs" style="left:70px;top:400px;width:940px;font:600 34px/1.2 var(--font);color:var(--ink-2)" data-fit>${esc(where(a, r))}</div>
<canvas id="v" class="abs" width="${W}" height="${VH}" style="left:0;top:${VY}px"></canvas>
<div id="mk" class="abs" style="width:34px;height:34px;border-radius:50%;background:#fff;border:7px solid #11181f;outline:4px solid #fff"></div>
<div class="abs" id="live" style="left:70px;top:1182px;display:flex;align-items:flex-end;gap:26px"><div id="now" style="font:800 132px/0.9 var(--head);min-width:190px"></div><div style="font:600 30px/1.25 var(--font);color:var(--ink-2);padding-bottom:8px">slope right here<br>pente à cet endroit</div></div>
<svg class="abs" style="left:70px;top:1330px;overflow:visible" width="${PW}" height="${PH}"><path d="M0,${PH}L${dstr(pts)}L${pts.at(-1)[0].toFixed(1)},${PH}Z" fill="#26323e"/><path d="M${dstr(pts)}" fill="none" stroke="#8694a1" stroke-width="2.5"/><path id="done" fill="none" stroke="${r.colour === 'black' ? '#f3f5f6' : COLOUR[r.colour]}" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"/><circle id="dot" r="12" fill="#fff" stroke="#11181f" stroke-width="4"/></svg>
<div class="abs" id="sum" style="left:70px;top:1174px;display:flex;gap:60px">${statRow(r)}</div>
<div class="abs foot" style="left:70px;top:${1330 + PH + 18}px;width:850px"><b>Slope read every 5 m on a laser survey of the ground.<br>Pente lue tous les 5 m sur un relevé laser du terrain.</b><br>True scale · ${esc(demCredit(a))}, Mapterhorn · © OpenStreetMap</div>`, `${TERRAIN}
const LINE=${J(line)},NEAR=${J(near)},HEX='${COLOUR[r.colour]}',PR=${J(pr)},PTS=${J(pts)},$=i=>document.getElementById(i);window.ready=false;
(async()=>{try{
const T=await TE.load(${mid[0]},${mid[1]},${side},1000,15),tex=TE.canvas(TE.relief(T),6000),px=6000/${side};
TE.runs(tex,T,NEAR,8*px,.6,1.5);TE.runs(tex,T,[{hex:HEX,lines:[LINE]}],15*px,1,1.45);
const V=TE.view($('v'),T,tex,{fog:[.72,.99]}),zAt=(x,y)=>T.at(x/T.side+.5,.5-y/T.side);
// the line every 5 m or so; the marker follows it, the camera a smoothed copy
const P=LINE.map(p=>TE.xyz(T,...p)),acc=[0];for(let i=1;i<P.length;i++)acc.push(acc[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));
const tot=acc.at(-1),M=Math.ceil(tot/5),S=[];for(let k=0,i=0;k<=M;k++){const d=tot*k/M;while(i<P.length-2&&acc[i+1]<d)i++;const f=Math.min(1,(d-acc[i])/((acc[i+1]-acc[i])||1));S.push([0,1].map(q=>P[i][q]+(P[i+1][q]-P[i][q])*f));}
const smooth=(A,w)=>A.map((_,k)=>{let s=0,o=A[0].map(()=>0);for(let j=-3*w;j<=3*w;j+=Math.max(1,w>>3)){const q=Math.exp(-j*j/(2*w*w)),v=A[Math.min(A.length-1,Math.max(0,k+j))];s+=q;v.forEach((c,i)=>o[i]+=c*q);}return o.map(c=>c/s);});
const C=smooth(S,34),D=smooth(C.map((c,k)=>{const a=C[Math.max(0,k-30)],b=C[Math.min(M,k+60)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return[(b[0]-a[0])/l,(b[1]-a[1])/l];}),60),Z=smooth(C.map(c=>[zAt(c[0],c[1])]),40).map(v=>v[0]);
const eyes=smooth(C.map((c,k)=>{const l=Math.hypot(...D[k])||1,e=[c[0]-D[k][0]/l*470,c[1]-D[k][1]/l*470];let z=Z[k]+390;for(let q=0;q<=6;q++){const x=e[0]+(c[0]-e[0])*q/10,y=e[1]+(c[1]-e[1])*q/10;z=Math.max(z,zAt(x,y)+190-q*18);}return[...e,z];}),40);
// at the end: the whole run seen from the valley, far enough to hold it
const a=S[0],z=S.at(-1),c=[(a[0]+z[0])/2,(a[1]+z[1])/2],l0=Math.hypot(z[0]-a[0],z[1]-a[1])||1,dir=[(z[0]-a[0])/l0,(z[1]-a[1])/l0],zm=(P[0][2]+P.at(-1)[2])/2;let far=null;
for(let q=900;q<9000;q+=100){far=[c[0]+dir[0]*q*.8,c[1]+dir[1]*q*.8,zm+q*.7];V.draw(far,[c[0],c[1],zm]);if(P.every(p=>{const s=V.project(p);return s[2]>0&&s[0]>90&&s[0]<${W - 90}&&s[1]>60&&s[1]<${VH - 50};}))break;}
const ease=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x);},mix=(a,b,f)=>a.map((v,i)=>v+(b[i]-v)*f),T0=.9,T1=10.2;
window.render=t=>{
 const f=Math.min(1,Math.max(0,(t-T0)/(T1-T0))),k=Math.round(f*M),end=ease((t-T1-.2)/1.9),l=Math.hypot(...D[k])||1;
 V.draw(mix(eyes[k],far,end),mix([C[k][0]+D[k][0]/l*130,C[k][1]+D[k][1]/l*130,Z[k]-25],[c[0],c[1],zm],end));
 const s=V.project([...S[k],zAt(...S[k])+4]);$('mk').style.left=(s[0]-17)+'px';$('mk').style.top=(${VY}+s[1]-17)+'px';$('mk').style.opacity=end>.3?0:1;
 const i=Math.round(f*(PR.length-1));$('now').textContent=Math.round(PR[i][2])+'°';$('dot').setAttribute('cx',PTS[i][0]);$('dot').setAttribute('cy',PTS[i][1]);$('done').setAttribute('d','M'+PTS.slice(0,i+1).map(q=>q[0].toFixed(1)+','+q[1].toFixed(1)).join('L'));
 $('sum').style.opacity=ease((t-T1-.6)/.5);$('live').style.opacity=1-ease((t-T1-.1)/.4);};
window.render(0);window.ready=true;}catch(e){window.ready=String(e.stack||e);}})();`);
  const pg = await L.page(b, html, R_H); await L.film(pg, path.join(out, `${slot}.mp4`), R_H, 14, 13.8, 13.8); await pg.close(); // opens on the whole run and its numbers
  return { keys: [key(x)], media: [`${slot}.mp4`], cover: `${slot}.jpg`, title: `${L.tidy(r.name)}, ${a.name}`, lang: 'fr', caption: L.caption('fr', {
    en: [`${L.tidy(r.name)}, ${a.name}: ${km(r.len, 'en')} down, and ${deg(r.slope.s100, 'en')} on its steepest 100 metres. Have you skied it?`, '',
    `A ${NAME[r.colour][0]} run from ${num(r.top)} m to ${num(r.bottom)} m. The number is the slope where you are, read every 5 metres on a laser survey of the ground.`],
    fr: [`${L.tidy(r.name)}, ${a.name} : ${km(r.len, 'fr')} de descente, et ${deg(r.slope.s100, 'fr')} sur ses 100 mètres les plus raides. Vous l’avez skiée ?`, '',
    `Une piste ${NAME[r.colour][1]} de ${num(r.top, 'fr')} m à ${num(r.bottom, 'fr')} m. Le chiffre donne la pente là où vous êtes, lue tous les 5 mètres sur un relevé laser du terrain.`],
    de: [`${L.tidy(r.name)}, ${a.name}: ${km(r.len, 'de')} Abfahrt und ${deg(r.slope.s100, 'de')} auf den steilsten 100 Metern. Schon gefahren?`, '',
    `Eine ${DE[r.colour]} Piste von ${num(r.top, 'de')} m bis ${num(r.bottom, 'de')} m. Die Zahl zeigt das Gefälle dort, wo Sie gerade sind, alle 5 Meter aus einer Laservermessung des Geländes.`],
  }, tail('fr', `Terrain: Mapterhorn, ${demCredit(a)}. Runs: © OpenStreetMap contributors.`, ...new Set([a.name, a.resorts[r.resort] || a.name]))) };
}

// ── Tuesday: guess the colour ──
export async function guess(b, out, rnd, date, force, slot = 'tue') {
  const all = pool(400), gone = L.used(), med = Object.fromEntries(Object.keys(COLOUR).map(c => [c, median(all.filter(x => x.r.colour === c).map(x => x.r.slope.s100))]));
  const looks = r => Object.keys(med).reduce((p, c) => (Math.abs(med[c] - r.slope.s100) < Math.abs(med[p] - r.slope.s100) ? c : p), 'green');
  // two weeks out of three the steepness points to another colour than the sign; otherwise people would learn the trick
  const trick = rnd() < 0.67, c = all.filter(x => !gone.has(key(x)) && x.r.len >= 700 && x.r.len <= 3500 && x.r.climb < 10 && (looks(x.r) !== x.r.colour) === trick);
  const x = pickW(rnd, c, q => Math.log(q.a.runs.length) * (trick ? Math.abs(med[q.r.colour] - q.r.slope.s100) ** 1.5 : 1)), { a, r } = x, pr = shape(a, r);
  const PW = 880, sc = Math.min(PW / r.len, 430 / r.drop), zt = Math.max(...pr.map(p => p[1])), pts = pr.map(p => [p[0] * sc, (zt - p[1]) * sc]), PH = r.drop * sc, PX = (PW - r.len * sc) / 2;
  // the answer: every checked run by colour along the steepness axis, this one marked
  const xs = v => (Math.min(42, Math.max(4, v)) - 4) / 38 * 720, rows = ['green', 'blue', 'red', 'black'];
  const dots = rows.map((k, i) => { const y = 40 + i * 84, j = L.rng(k); return `<text x="0" y="${y + 9}" font-size="28" font-weight="600" fill="#b3bec8">${['Green', 'Blue', 'Red', 'Black'][i]}</text>` + all.filter(q => q.r.colour === k).map(q => `<circle cx="${(120 + xs(q.r.slope.s100)).toFixed(1)}" cy="${(y + (j() - 0.5) * 46).toFixed(1)}" r="5" fill="${COLOUR[k]}" fill-opacity="${k === 'black' ? 1 : 0.75}" ${k === 'black' ? 'stroke="#b3bec8" stroke-width="1.5"' : ''}/>`).join('') + (k === r.colour ? `<circle id="me" cx="${120 + xs(r.slope.s100)}" cy="${y}" r="17" fill="${COLOUR[k]}" stroke="#fff" stroke-width="6"/>` : ''); }).join('');
  const axis = [10, 20, 30, 40].map(v => `<line x1="${120 + xs(v)}" x2="${120 + xs(v)}" y1="4" y2="336" stroke="#33414e" stroke-width="2"/><text x="${120 + xs(v)}" y="368" text-anchor="middle" font-size="26" fill="#8694a1">${v}°</text>`).join('');
  const same = all.filter(q => q.r.colour === r.colour && q.r !== r), lower = same.filter(q => q.r.slope.s100 < r.slope.s100).length / same.length, up = lower >= 0.5, pc = Math.round((up ? lower : 1 - lower) * 100), n = L.checkedAreas().length;
  // the run draws itself in white, the four colours are offered, then it takes its own (REVEAL s); a quiz: it does not open on the answer
  const REVEAL = 7.6, hexR = r.colour === 'black' ? '#000000' : COLOUR[r.colour], y0 = 520 + Math.max(0, (430 - PH) / 2);
  const html = doc(R_H, `<div class="abs" style="left:70px;top:226px">${MARK}</div>
<div class="abs q" style="left:70px;top:304px"><h1>What colour is this run?<small>De quelle couleur est cette piste ?</small></h1></div>
<div class="abs a" style="left:70px;top:304px" data-fit>${plate(r.colour, r.name)}</div><div class="abs a" style="left:70px;top:412px;width:900px;font:600 34px/1.2 var(--font);color:var(--ink-2)" data-fit>${esc(where(a, r))}</div>
<svg class="abs" style="left:${70 + PX}px;top:${y0}px;overflow:visible" width="${PW}" height="${Math.ceil(PH) + 20}"><path id="fill" fill="#26323e"/><path id="cas" fill="none" stroke="#fff" stroke-width="17" stroke-linejoin="round" stroke-linecap="round"/><path id="ln" fill="none" stroke-width="10" stroke-linejoin="round" stroke-linecap="round"/><circle id="dot" r="14" fill="#fff" stroke="#11181f" stroke-width="5"/></svg>
<div class="abs q" id="st" style="left:70px;top:1050px;display:flex;gap:60px">${statRow(r)}</div>
<div class="abs q" style="left:70px;top:1300px;display:flex;gap:22px">${[['green', 'Green'], ['blue', 'Blue'], ['red', 'Red'], ['black', 'Black']].map(([k, t]) => `<div class="pl">${plate(k, t, 1)}</div>`).join('')}</div>
<div class="abs q" style="left:70px;top:1410px;width:850px"><div style="height:12px;background:#26323e"><div id="bar" style="height:12px;background:#ffc861"></div></div></div>
<div class="abs a" style="left:70px;top:1000px;width:880px;font:800 46px/1.12 var(--head)">It is ${NAME[r.colour][0]}, and ${up ? 'steeper' : 'gentler'} than ${pc} % of the ${NAME[r.colour][0]} runs we checked.<div class="fr" style="font:600 31px/1.25 var(--font);margin-top:10px">Elle est ${NAME[r.colour][1]}, et plus ${up ? 'raide' : 'douce'} que ${pc} % des pistes ${NAME[r.colour][1]}s vérifiées.</div></div>
<svg class="abs a" style="left:70px;top:1180px;font-family:'Sofia Sans'" width="880" height="380">${axis}${dots}</svg>
<div class="abs foot q" style="left:70px;top:1470px;width:850px"><b>Measured every 5 m on a laser survey of the ground. True shape.<br>Mesurée tous les 5 m sur un relevé laser. Forme réelle.</b></div>
<div class="abs foot a" style="left:70px;top:1564px;width:850px"><b>Slope of the steepest 100 m, ${num(all.length)} runs in ${n} ski areas</b><br>Terrain: ${esc(demCredit(a))} · © OpenStreetMap, colours checked on the resorts’ maps</div>`, `
const P=${J(pts)},H=${PH + 12},$=i=>document.getElementById(i),ez=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x);},Q=[...document.querySelectorAll('.q')],A=[...document.querySelectorAll('.a')],PL=[...document.querySelectorAll('.pl')],X=P.at(-1)[0];
window.render=t=>{const end=ez((t-.3)/3.6)*X;let k=P.findIndex(q=>q[0]>=end);if(k<0)k=P.length-1;const part=P.slice(0,Math.max(2,k+1)),d='M'+part.map(q=>q[0].toFixed(1)+','+q[1].toFixed(1)).join('L'),z=part.at(-1),on=ez((t-${REVEAL})/.35);
 $('ln').setAttribute('d',d);$('cas').setAttribute('d',d);$('fill').setAttribute('d',d+'L'+z[0].toFixed(1)+','+H+'L0,'+H+'Z');$('dot').setAttribute('cx',z[0]);$('dot').setAttribute('cy',z[1]);$('dot').style.opacity=1-ez((t-4)/.3);
 $('ln').setAttribute('stroke',on>0?'${hexR}':'#f3f5f6');$('ln').style.opacity=on>0?on:1;$('cas').style.opacity=on;
 Q.forEach(e=>e.style.opacity=1-on);A.forEach(e=>e.style.opacity=ez((t-${REVEAL}-.25)/.4));if(t<${REVEAL})$('st').style.opacity=ez((t-3.9)/.4);PL.forEach((e,i)=>e.style.opacity=ez((t-4.3-i*.15)/.3));
 $('bar').style.width=(100*Math.min(1,Math.max(0,(t-4.8)/${REVEAL - 4.8})))+'%';$('me').setAttribute('r',17+10*Math.max(0,1-Math.abs(t-${REVEAL}-1.1)/.5));};window.render(0);`);
  const pg = await L.page(b, html, R_H); await L.film(pg, path.join(out, `${slot}.mp4`), R_H, 13, 5.1); await pg.close(); // cover: the question, the whole shape in white
  return { keys: [key(x)], media: [`${slot}.mp4`], cover: `${slot}.jpg`, title: `${L.tidy(r.name)}, ${a.name} (${NAME[r.colour][0]})`, lang: 'fr', caption: L.caption('fr', {
    en: [`${where(a, r)}: green, blue, red or black? Say your colour before the answer comes.`, '', `Its steepest 100 metres are at ${deg(r.slope.s100, 'en')}. The shape is true: nothing is stretched.`],
    fr: [`${where(a, r)} : verte, bleue, rouge ou noire ? Dites votre couleur avant la réponse.`, '', `Ses 100 mètres les plus raides sont à ${deg(r.slope.s100, 'fr')}. La forme est vraie : rien n’est étiré.`],
    de: ['Grün, blau, rot oder schwarz? Nennen Sie Ihre Farbe, bevor die Antwort kommt.', '', `Ihre steilsten 100 Meter haben ${deg(r.slope.s100, 'de')}. Die Form ist echt: nichts ist gestreckt.`],
  }, tail('fr', `Terrain: ${demCredit(a)}. Runs: © OpenStreetMap contributors.`, ...new Set([a.name, a.resorts[r.resort] || a.name]))) };
}

// ── Wednesday: duel ──
export async function duel(b, out, rnd, date, force, slot = 'wed') {
  const gone = L.used(), c = pool(1200).filter(x => !gone.has(key(x)) && x.r.climb < 15 && x.r.len < 5500 && ['red', 'black'].includes(x.r.colour) && x.a.runs.length >= 40), w = q => (q.r.slope.s100 - 14) ** 2 * Math.log(q.a.runs.length);
  let A, B; // a fair rival: same colour, another area, close in length, with a clear but not crushing difference in steepness
  for (let i = 0; i < 50 && !B; i++) {
    A = pickW(rnd, c, w); const riv = c.filter(q => q.a.id !== A.a.id && q.r.colour === A.r.colour && q.r.len / A.r.len > 0.7 && q.r.len / A.r.len < 1.43 && Math.abs(Math.round(q.r.slope.s100) - Math.round(A.r.slope.s100)) >= 2 && Math.abs(q.r.slope.s100 - A.r.slope.s100) <= 8);
    if (riv.length) B = pickW(rnd, riv, w);
  }
  if (!B) throw new Error('no fair pair left for the duel');
  const two = [A, B], maxL = Math.max(A.r.len, B.r.len), maxD = Math.max(A.r.drop, B.r.drop), sc = Math.min(880 / maxL, 300 / maxD), H = maxD * sc + 8;
  const blocks = two.map(({ a, r }, i) => {
    const pr = shape(a, r), zt = Math.max(...pr.map(p => p[1])), pts = pr.map(p => [p[0] * sc, (zt - p[1]) * sc]), at = Math.max(0, r.slope.s100at - 50), st = pts.filter((_, k) => pr[k][0] >= at && pr[k][0] <= at + 100);
    return { pts, html: `<div class="abs" style="left:70px;top:${462 + i * 430}px;width:940px"><div style="display:flex;align-items:center;gap:22px" data-fit>${plate(r.colour, r.name, 1)}<span style="font:600 30px/1.15 var(--font);color:var(--ink-2);white-space:nowrap">${esc(a.name)}</span></div>
<svg width="880" height="${H + 6}" style="overflow:visible;display:block;margin-top:${24 + (300 - maxD * sc) / 2}px"><path d="M0,${H}L${dstr(pts)}L${pts.at(-1)[0].toFixed(1)},${H}Z" fill="#26323e"/><path d="M${dstr(pts)}" fill="none" stroke="#8694a1" stroke-width="4"/><path class="st" d="M${dstr(st)}" fill="none" stroke="#ffc861" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/><circle class="dot" r="15" fill="#fff" stroke="#11181f" stroke-width="5"/></svg></div>` };
  });
  const row = (en, fr, f, win) => `<div class="row" style="display:grid;grid-template-columns:300px 275px 275px;align-items:center;border-top:2px solid var(--line);height:72px"><span style="font:600 25px/1.12 var(--font);color:var(--ink-2)">${en}<br>${fr}</span>${two.map((q, i) => `<b style="font:800 50px/1 var(--head);color:${win && win(q.r) > win(two[1 - i].r) ? '#ffc861' : 'var(--ink)'}">${f(q.r)}</b>`).join('')}</div>`;
  const html = doc(R_H, `<div class="abs" style="left:70px;top:226px">${MARK}</div><div class="abs" style="left:70px;top:296px"><h1 style="font-size:80px">Which is steeper?<small>Laquelle est la plus raide ?</small></h1></div>${blocks.map(q => q.html).join('')}
<div class="abs" id="tb" style="left:70px;top:1304px;width:850px"><div style="display:grid;grid-template-columns:300px 275px 275px;font:700 28px/1.1 var(--head);padding-bottom:10px;align-items:end"><span></span>${two.map(q => `<span style="padding-right:16px">${esc(q.r.name)}</span>`).join('')}</div>${row('Steepest 100 m', '100 m les plus raides', r => deg(r.slope.s100), r => r.slope.s100)}${row('Length', 'Longueur', r => `${fig(r.len / 1000, 1)} km`)}${row('Drop', 'Dénivelé', r => `${fig(r.drop)} m`)}</div>
<div class="abs" id="q" style="left:70px;top:1340px;font:600 34px/1.35 var(--font);color:var(--ink-2)">Same scale, same speed, measured every 5 m.<br>Même échelle, même vitesse, mesurées tous les 5 m.</div>`, `
const P=${J(blocks.map(q => q.pts))},D=[...document.querySelectorAll('.dot')],S=[...document.querySelectorAll('.st')],R=[...document.querySelectorAll('.row')],$=i=>document.getElementById(i),ez=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x);};
const LM=Math.max(...P.map(p=>p.at(-1)[0]));
window.render=t=>{const x=LM*Math.min(1,Math.max(0,(t-.8)/5.4));P.forEach((p,i)=>{let k=p.findIndex(q=>q[0]>=x);if(k<0)k=p.length-1;D[i].setAttribute('cx',p[k][0]);D[i].setAttribute('cy',p[k][1]);S[i].style.opacity=ez((t-6.6)/.5);});$('q').style.opacity=1-ez((t-6.3)/.3);$('tb').style.opacity=ez((t-6.7)/.4);R.forEach((e,i)=>e.style.opacity=ez((t-[7.9,7,7.4][i])/.4));};window.render(0);`);
  const pg = await L.page(b, html, R_H); await L.film(pg, path.join(out, `${slot}.mp4`), R_H, 12, 0.2); await pg.close();
  return { keys: two.map(key), media: [`${slot}.mp4`], cover: `${slot}.jpg`, title: `${L.tidy(A.r.name)} – ${L.tidy(B.r.name)}`, lang: 'fr', caption: L.caption('fr', {
    en: [`${L.tidy(A.r.name)} (${A.a.name}) or ${L.tidy(B.r.name)} (${B.a.name}): which is steeper? Send this to the friend who is sure they know.`, '', `Two ${NAME[A.r.colour][0]} runs at the same scale. The yellow part is the steepest 100 metres of each.`],
    fr: [`${L.tidy(A.r.name)} (${A.a.name}) ou ${L.tidy(B.r.name)} (${B.a.name}) : laquelle est la plus raide ? Envoyez à l’ami qui est sûr de savoir.`, '', `Deux pistes ${NAME[A.r.colour][1]}s à la même échelle. En jaune, les 100 mètres les plus raides de chacune.`],
    de: [`${L.tidy(A.r.name)} (${A.a.name}) oder ${L.tidy(B.r.name)} (${B.a.name}): Welche ist steiler? Schicken Sie das jemandem, der sicher ist, es zu wissen.`, '', `Zwei ${DE[A.r.colour]} Pisten im selben Massstab. Gelb: die steilsten 100 Meter jeder Piste.`],
  }, tail('fr', `Terrain: ${demCredit(A.a)}. Runs: © OpenStreetMap contributors.`, A.a.name, B.a.name)) };
}

// ── areas for the whole-area posts: compact enough for one view, with enough runs ──
const box = a => { const p = a.runs.flatMap(r => a.geo.get(r.id)?.lines.flat() || []), m = p.reduce((q, c) => [Math.min(q[0], c[0]), Math.min(q[1], c[1]), Math.max(q[2], c[0]), Math.max(q[3], c[1])], [99, 99, -99, -99]), c = [(m[0] + m[2]) / 2, (m[1] + m[3]) / 2]; return { c, side: Math.max(L.dist([m[0], c[1]], [m[2], c[1]]), L.dist([c[0], m[1]], [c[0], m[3]])), tall: L.dist([c[0], m[1]], [c[0], m[3]]) }; };
const pickArea = (rnd, kind, max, weight, force) => {
  if (force) return { a: L.area(force), ...box(L.area(force)) };
  const gone = L.used(kind), lately = L.lately(), all = L.DOMS.map(d => L.area(d.id)).filter(a => a.runs.filter(r => !r.liaison).length >= 35).map(a => ({ a, ...box(a), w: weight(a) })).filter(q => q.side < max && q.w > 0);
  const c = [all.filter(q => !gone.has(q.a.id) && !lately.has(q.a.id)), all.filter(q => !lately.has(q.a.id)), all].find(x => x.length); // once every area has had its turn, start again
  return pickW(rnd, c, q => q.w);
};
// how much the sun moves in that month: from the site's own hourly sun table, 9:00 to 15:00; under 45 points there is nothing to watch
const sunSwing = (a, month) => { const H = a.meta.hours, m = { 12: 0, 1: 1, 2: 2, 3: 3, 4: 4 }[month] ?? 4; let t = 0; const s = H.map(() => 0); for (const r of a.runs) if (!r.liaison && r.sun) { t += r.len; r.sun.grid[m].forEach((v, i) => (s[i] += v * r.len)); } const v = s.map(x => x / t).filter((_, i) => H[i] >= 9 && H[i] <= 15), d = Math.max(...v) - Math.min(...v); return d >= 45 ? (d - 35) * Math.log(a.runs.length) : 0; };
const day = (date, l) => new Intl.DateTimeFormat(L.LOCALE[l], { day: 'numeric', month: 'long', timeZone: 'UTC' }).format(new Date(`${date}T12:00Z`));

// ── Friday: where is the sun? ──
export async function sun(b, out, rnd, date, force, slot = 'fri') {
  const VH = 920, { a, c, side: s0, tall } = pickArea(rnd, 'sun', 11000, a => sunSwing(a, +date.slice(5, 7)), force), side = Math.max(s0, tall * W / VH) * 1.14 + 300, pad = 9000, big = side + 2 * pad, N = Math.min(1900, Math.round(720 / side * big)); // the view is wider than tall: a tall area is shown smaller, never cut
  const lang = L.second([a.id]), two = t => L.say(lang, t, '<br>');
  const lines = a.runs.filter(r => !r.liaison).flatMap(r => a.geo.get(r.id)?.lines || []);
  const off = +new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Paris', hour: '2-digit', hour12: false }).format(new Date(`${date}T12:00Z`)) - 12;
  const html = doc(R_H, `<div class="abs" style="left:70px;top:226px">${MARK}</div><div class="abs" style="left:70px;top:292px" data-fit>${place(a.name)}</div>
<canvas id="v" class="abs" width="1080" height="${VH}" style="left:0;top:384px"></canvas>
<div class="abs" style="left:70px;top:1326px;width:850px;display:flex;justify-content:space-between;align-items:flex-end"><div id="clk" style="font:800 124px/0.9 var(--head)"></div><div style="text-align:right"><div id="pc" style="font:800 74px/1 var(--head);color:#ffc861"></div><div style="font:600 27px/1.2 var(--font);color:var(--ink-2);margin-top:6px">${two({ en: 'of the runs in the sun', fr: 'des pistes au soleil', de: 'der Pisten in der Sonne', it: 'delle piste al sole' })}</div></div></div>
<svg class="abs" id="g" style="left:70px;top:1480px;overflow:visible" width="850" height="60"></svg>
<div class="abs foot" style="left:70px;top:1560px;width:850px"><b>${two({ en: 'Shadows cast by the terrain itself, computed every 10 minutes.', fr: 'Ombres portées du relief, calculées toutes les 10 minutes.', de: 'Schatten des Geländes, alle 10 Minuten berechnet.', it: 'Ombre proiettate dal rilievo, calcolate ogni 10 minuti.' })}</b><br>${day(date, 'en')}${lang === 'en' ? '' : ` · ${day(date, lang)}`}, clear sky · Mapterhorn, © OpenStreetMap</div>`, `${TERRAIN}
const LINES=${J(lines)},$=i=>document.getElementById(i);window.ready=false;
(async()=>{try{
const N=${N},T=await TE.load(${c[0]},${c[1]},${big},N,13),w=Math.round(N*${side}/${big}),a0=(N-w)>>1,a1=a0+w;let zmax=0;for(const v of T.h)zmax=Math.max(zmax,v);
const day0=Date.parse('${date}T00:00Z')-${off}*36e5,STEP=10,K=[],X=1080,Y0=(X-${VH})/2,inWin=(lo,la)=>{const[u,v]=T.uv(lo,la);return[(u*N-a0)/w,(v*N-a0)/w];};
const pts=[];for(const l of LINES)for(let i=1;i<l.length;i++){const A=inWin(...l[i-1]),B=inWin(...l[i]),d=Math.hypot(B[0]-A[0],B[1]-A[1])*${side},m=Math.max(1,Math.round(d/25));for(let k=0;k<m;k++)pts.push([A[0]+(B[0]-A[0])*k/m,A[1]+(B[1]-A[1])*k/m,A[0]+(B[0]-A[0])*(k+1)/m,A[1]+(B[1]-A[1])*(k+1)/m,d/m]);}
const tot=pts.reduce((s,p)=>s+p[4],0);
for(let m=540;m<=960;m+=STEP){
 const s=TE.sun(day0+m*6e4,${c[1]},${c[0]}),lit=s.alt>.3?TE.shadow(T,s.az,s.alt,zmax,a0,a1):new Uint8Array(w*w),cv=document.createElement('canvas');cv.width=cv.height=w;
 const g=cv.getContext('2d'),im=g.createImageData(w,w),r=Math.PI/180,lx=Math.sin(s.az*r)*Math.cos(s.alt*r),ly=-Math.cos(s.az*r)*Math.cos(s.alt*r),lz=Math.sin(s.alt*r);
 for(let j=0;j<w;j++)for(let i=0;i<w;i++){const q=(j+a0)*N+i+a0,p=(j*w+i)*4,dx=(T.h[q+1]-T.h[q-1])/(2*T.cell),dy=(T.h[q+N]-T.h[q-N])/(2*T.cell),k=1/Math.hypot(dx,dy,1),sun=(-dx*lx-dy*ly+lz)*k,sky=.3+k*.6+(dx+dy)*k*.35;
  const A=lit[j*w+i]&&sun>0?.34+.74*Math.pow(sun,.8):0;
  im.data[p]=20+30*sky+200*A;im.data[p+1]=29+38*sky+182*A;im.data[p+2]=43+50*sky+152*A;im.data[p+3]=255;}
 g.putImageData(im,0,0);const full=document.createElement('canvas');full.width=X;full.height=${VH};const f=full.getContext('2d');f.imageSmoothingQuality='high';f.drawImage(cv,0,-Y0,X,X);f.lineCap='round';
 let on=0;const st=pts.map(p=>{const i=Math.min(w-1,Math.max(0,((p[0]+p[2])/2*w)|0)),j=Math.min(w-1,Math.max(0,((p[1]+p[3])/2*w)|0));const v=lit[j*w+i];if(v)on+=p[4];return v;});
 for(const[v,col,lw]of[[2,'#11181f',8.5],[0,'#8ea3b7',4],[1,'#ffb400',5.5]]){f.strokeStyle=col;f.lineWidth=lw;f.beginPath();pts.forEach((p,i)=>{if(v===2||st[i]===v){f.moveTo(p[0]*X,p[1]*X-Y0);f.lineTo(p[2]*X,p[3]*X-Y0);}});f.stroke();}
 K.push({m,full,pc:on/tot});}
window.K=K.map(k=>[k.m,k.pc]);
const gx=m=>(m-540)/420*850,gy=p=>58-p*54,v=$('v').getContext('2d'),line=K.map(k=>gx(k.m).toFixed(1)+','+gy(k.pc).toFixed(1)).join('L');
window.render=t=>{const x=Math.min(1,Math.max(0,(t-.6)/9.4))*(K.length-1),i=Math.min(K.length-2,x|0),f=x-i,m=540+x*STEP,p=K[i].pc+(K[i+1].pc-K[i].pc)*f,r=Math.round(m/5)*5;
 v.globalAlpha=1;v.drawImage(K[i].full,0,0);v.globalAlpha=f;v.drawImage(K[i+1].full,0,0);
 $('clk').textContent=(r/60|0)+':'+String(r%60).padStart(2,'0');$('pc').textContent=Math.round(p*100)+' %';
 $('g').innerHTML='<path d="M0,58L'+line+'L850,58Z" fill="#33414e"/><path d="M'+line+'" fill="none" stroke="#8694a1" stroke-width="3"/><line x1="'+gx(m)+'" x2="'+gx(m)+'" y1="0" y2="58" stroke="#ffc861" stroke-width="4"/><circle cx="'+gx(m)+'" cy="'+gy(p)+'" r="10" fill="#ffc861"/>';};
window.render(0);window.ready=true;}catch(e){window.ready=String(e.stack||e);}})();`);
  const pg = await L.page(b, html, R_H), K = await pg.evaluate(() => window.K), kb = K.reduce((p, k, i) => (k[1] > K[p][1] ? i : p), 0);
  await L.film(pg, path.join(out, `${slot}.mp4`), R_H, 11, 5, 0.6 + 9.4 * kb / (K.length - 1)); await pg.close(); // opens on the sunniest moment
  const best = K.reduce((p, k) => (k[1] > p[1] ? k : p)), hm = (m, l) => `${(m / 60) | 0}${l === 'fr' ? ' h ' : l === 'de' ? '.' : ':'}${String(m % 60).padStart(2, '0')}${l === 'de' ? ' Uhr' : ''}`, pct = v => Math.round(v * 100);
  return { keys: [a.id], media: [`${slot}.mp4`], cover: `${slot}.jpg`, title: `Where is the sun at ${a.name}?`, curve: K, lang, caption: L.caption(lang, {
    en: [`Where is the sun at ${a.name}? Watch the shadows move across the mountain on ${day(date, 'en')}.`, '', `At 9:00, ${pct(K[0][1])} % of the runs are in the sun. The best moment is around ${hm(best[0])}, with ${pct(best[1])} %. By 16:00 it is ${pct(K.at(-1)[1])} %.`, '', 'Shadows computed from the terrain every 10 minutes, for a clear sky, without the forests.'],
    fr: [`Où est le soleil à ${a.name} ? Regardez les ombres traverser la montagne le ${day(date, 'fr')}.`, '', `À 9 h, ${pct(K[0][1])} % des pistes sont au soleil. Le meilleur moment : vers ${hm(best[0], 'fr')}, avec ${pct(best[1])} %. À 16 h, il en reste ${pct(K.at(-1)[1])} %.`, '', 'Ombres calculées sur le relief toutes les 10 minutes, par ciel clair, sans les forêts.'],
    de: [`Wo ist die Sonne in ${a.name}? Sehen Sie zu, wie die Schatten am ${day(date, 'de')} über den Berg wandern.`, '', `Um 9 Uhr liegen ${pct(K[0][1])} % der Pisten in der Sonne. Am besten ist es gegen ${hm(best[0], 'de')}, mit ${pct(best[1])} %. Um 16 Uhr sind es noch ${pct(K.at(-1)[1])} %.`, '', 'Schatten alle 10 Minuten aus dem Relief berechnet, bei klarem Himmel, ohne Wald.'],
    it: [`Dov’è il sole a ${a.name}? Guardate le ombre attraversare la montagna. Data: ${day(date, 'it')}.`, '', `Piste al sole alle 9:00: ${pct(K[0][1])} %. Momento migliore: verso le ${hm(best[0])}, con ${pct(best[1])} %. Alle 16:00: ${pct(K.at(-1)[1])} %.`, '', 'Ombre calcolate dal rilievo ogni 10 minuti, con cielo sereno, senza i boschi.'],
  }, tail(lang, 'Terrain: Mapterhorn. Runs: © OpenStreetMap contributors.', a.name, 'skisoleil')) };
}

// ── Saturday: one mountain, every run ──
export async function mountain(b, out, rnd, date, force, slot = 'sat') {
  const checked = new Set(L.checkedAreas().filter(inFrench)); // "every run" is only said of areas matched to the resort's own map: elsewhere OpenStreetMap can miss half of them
  const { a, c, side: s0 } = pickArea(rnd, 'mountain', 16000, a => (checked.has(a.id) ? a.runs.length : 0), force), side = s0 + 5000, runs = a.runs.filter(r => !r.liaison && r.colour && a.geo.has(r.id)), kmAll = runs.reduce((s, r) => s + r.len, 0) / 1000;
  const VH = 940, VY = 400, top = Math.max(...runs.map(r => r.zmax)), low = Math.min(...runs.map(r => r.zmin)), order = ['green', 'blue', 'red', 'black'];
  const sets = order.map(k => runs.filter(r => r.colour === k)).map((v, i) => ({ k: order[i], n: v.length, km: v.reduce((s, r) => s + r.len, 0) / 1000, draw: v.map(r => ({ hex: COLOUR[r.colour], lines: a.geo.get(r.id).lines })) })).filter(q => q.n);
  // second scene: the same runs, all leaving from one point: across = distance, down = height lost, true scale
  const sh = runs.filter(r => shape(a, r)).map(r => ({ r, p: shape(a, r) })), mL = sh.map(s => s.p.at(-1)[0]).sort((x, y) => x - y)[Math.floor((sh.length - 1) * 0.95)], cut = sh.filter(s => s.p.at(-1)[0] > mL * 1.02).length, mD = Math.max(...sh.map(s => s.p[0][1] - Math.min(...s.p.filter(v => v[0] <= mL).map(v => v[1])))), sc = Math.min(900 / mL, 700 / mD);
  const fan = [...sh].sort((x, y) => order.indexOf(x.r.colour) - order.indexOf(y.r.colour)).map(({ r, p }) => { const d = `M${dstr(p.filter((_, i) => i % 3 === 0 || i === p.length - 1).map(v => [v[0] * sc, (p[0][1] - v[1]) * sc]))}`; return (r.colour === 'black' ? `<path d="${d}" stroke="#dfe5ea" stroke-width="5.5"/>` : '') + `<path d="${d}" stroke="${COLOUR[r.colour]}" stroke-width="3.2"/>`; }).join('');
  const named = runs.filter(r => r.name && r.slope?.s100 && r.len >= 300), st = [...named].sort((x, y) => y.slope.s100 - x.slope.s100)[0], lg = [...named].sort((x, y) => y.len - x.len)[0];
  const line = (t, r, v) => `<span style="white-space:nowrap">${t}</span><div style="display:flex;align-items:center;gap:20px">${plate(r.colour, r.name, 1)}<b style="color:var(--ink);font:800 42px/1 var(--head);white-space:nowrap">${v}</b></div>`;
  const S2 = 7.6; // s: the second scene starts
  const html = doc(R_H, `<div class="abs" style="left:70px;top:226px">${MARK}</div><div class="abs" style="left:70px;top:296px" data-fit>${place(a.name)}</div>
<div id="s1"><canvas id="v" class="abs" width="${W}" height="${VH}" style="left:0;top:${VY}px"></canvas>
<div class="abs" style="left:70px;top:1374px;display:flex;gap:56px"><div class="stat"><b id="n">0</b><span>runs · pistes</span></div><div class="stat"><b><u id="km" style="text-decoration:none">0</u><i>km</i></b><span>measured · mesurés</span></div><div class="stat"><b>${fig(top - low)}<i>m</i></b><span>top to bottom<br>de haut en bas</span></div></div>
<div class="abs foot" style="left:70px;top:1560px;width:850px"><b>Every run measured every 5 m on a laser survey.<br>Toutes les pistes mesurées tous les 5 m, relevé laser.</b><br>Terrain: Mapterhorn · runs: © OpenStreetMap</div></div>
<div id="s2"><div class="abs" style="left:70px;top:388px"><h1 style="font-size:60px">The same ${sh.length} runs, one start<small style="font-size:34px;margin-top:8px">Les mêmes ${sh.length} pistes, d’un seul départ</small></h1></div>
<svg class="abs" style="left:75px;top:${552 + Math.max(0, (700 - mD * sc) / 2)}px;overflow:visible" width="900" height="${mD * sc}"><defs><linearGradient id="m"><stop offset=".8" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient><mask id="k" maskUnits="userSpaceOnUse" x="-20" y="-20" width="950" height="1200"><rect x="-20" y="-20" width="950" height="1200" fill="url(#m)"/></mask><clipPath id="c"><rect id="cr" x="-20" y="-20" height="1200" width="0"/></clipPath></defs><g clip-path="url(#c)"><g ${cut ? 'mask="url(#k)"' : ''} fill="none" stroke-linejoin="round" stroke-linecap="round">${fan}</g></g><circle r="11" fill="#fff"/></svg>
<div class="abs" id="ex" style="left:70px;top:1330px;width:880px;display:grid;grid-template-columns:auto 1fr;gap:16px 24px;align-items:center;font:600 30px/1.15 var(--font);color:var(--ink-2)" data-fit>${line('Steepest · raide', st, deg(st.slope.s100))}${line('Longest · longue', lg, `${fig(lg.len / 1000, 1)} km`)}</div>
<div class="abs foot" style="left:70px;top:1500px;width:850px">Across: distance, down: height lost, true scale.${cut ? ` ${cut === 1 ? 'The longest run goes' : `The ${cut} longest go`} on past the edge.` : ''}<br><b>Every run measured every 5 m on a laser survey.<br>Toutes les pistes mesurées tous les 5 m, relevé laser.</b></div></div>`, `${TERRAIN}
const SETS=${J(sets)},RUNS=SETS.flatMap(s=>s.draw),$=i=>document.getElementById(i);window.ready=false;(async()=>{try{
const T=await TE.load(${c[0]},${c[1]},${side},1300,14),SZ=4096,px=SZ/${side},base=TE.canvas(TE.relief(T),SZ),w=Math.max(24,${s0}/230)*px;
const V=TE.view($('v'),T,base,{fog:[.66,.98]}),P=RUNS.flatMap(r=>r.lines.flat().filter((_,i)=>i%3==0).map(p=>TE.xyz(T,...p)));
// seen from below: from the side most runs come down to
let dx=0,dy=0;for(const r of RUNS)for(const l of r.lines)for(let i=1;i<l.length;i++){const a=TE.xyz(T,...l[i-1]),b=TE.xyz(T,...l[i]),s=a[2]>=b[2]?1:-1;dx+=s*(b[0]-a[0]);dy+=s*(b[1]-a[1]);}const l=Math.hypot(dx,dy)||1;dx/=l;dy/=l;
const zm=P.reduce((s,p)=>s+p[2],0)/P.length;let to=[0,0,zm],far=0;
for(let d=3000;d<50000;d+=200){V.draw([to[0]+dx*d*.76,to[1]+dy*d*.76,zm+d*.65],to,34);let q=[1e9,1e9,-1e9,-1e9];for(const p of P){const s=V.project(p);q=[Math.min(q[0],s[0]),Math.min(q[1],s[1]),Math.max(q[2],s[0]),Math.max(q[3],s[1])];}if(q[2]-q[0]<960&&q[3]-q[1]<${VH - 130}){/* centre the runs */const a=(q[0]+q[2])/2-540,b=(q[1]+q[3])/2-${VH / 2 + 10},k=d*2*Math.tan(17*Math.PI/180)/${VH};to=[to[0]-dy*a*k+dx*b*k*1.4,to[1]+dx*a*k+dy*b*k*1.4,zm];far=d;break;}}
if(!far)throw new Error('the runs do not fit the view');
// the colours come one after the other: a painted relief for each step, swapped in as the film reaches it
const step=n=>{const c=TE.canvas(base,SZ);TE.runs(c,T,SETS.slice(0,n).flatMap(s=>s.draw),w,1,1.6);return c;},TX=[base,...SETS.map((_,i)=>step(i+1))];let shown=0;
const ez=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x);},N=SETS.length,D=4.4/N,A0=Math.atan2(dy,dx);
window.render=t=>{const two=ez((t-${S2})/.35);$('s1').style.opacity=1-two;$('s2').style.opacity=two;
 if(two<1){let k=0,n=0,km=0;SETS.forEach((s,i)=>{const f=ez((t-.7-i*D)/(D*.7));if(t>.7+i*D)k=i+1;n+=s.n*f;km+=s.km*f;});if(k!==shown){V.texture(TX[k]);shown=k;}
  $('n').textContent=Math.round(n);$('km').textContent=Math.round(km).toLocaleString('en-GB');
  const g=A0+(-7+14*Math.min(1,t/${S2}))*Math.PI/180;V.draw([to[0]+Math.cos(g)*far*.78,to[1]+Math.sin(g)*far*.78,zm+far*.66],to,34);}
 $('cr').setAttribute('width',(950*ez((t-${S2}-.4)/3.2)).toFixed(1));$('ex').style.opacity=ez((t-${S2}-3.4)/.4);};
window.render(0);window.ready=true;}catch(e){window.ready=String(e.stack||e);}})();`);
  const pg = await L.page(b, html, R_H); await L.film(pg, path.join(out, `${slot}.mp4`), R_H, 14, 6.4, 6.4); await pg.close(); // opens on the finished mountain and its numbers
  return { keys: [a.id], media: [`${slot}.mp4`], cover: `${slot}.jpg`, title: a.name, lang: 'fr', caption: L.caption('fr', {
    en: [`${a.name}: every run, where it really is. Which one is yours?`, '', `${runs.length} runs, ${num(kmAll)} km measured, from ${num(top)} m down to ${num(low)} m. Then they all leave from the same point.`, `Steepest 100 metres: ${L.tidy(st.name)}, ${deg(st.slope.s100, 'en')}. Longest run: ${L.tidy(lg.name)}, ${km(lg.len, 'en')}.`],
    fr: [`${a.name} : toutes ses pistes, à leur vraie place. Laquelle est la vôtre ?`, '', `${runs.length} pistes, ${num(kmAll, 'fr')} km mesurés, de ${num(top, 'fr')} m à ${num(low, 'fr')} m. Puis elles partent toutes du même point.`, `Les 100 mètres les plus raides : ${L.tidy(st.name)}, ${deg(st.slope.s100, 'fr')}. La plus longue : ${L.tidy(lg.name)}, ${km(lg.len, 'fr')}.`],
    de: [`${a.name}: alle Pisten, dort wo sie wirklich liegen. Welche ist Ihre?`, '', `${runs.length} Pisten, ${num(kmAll, 'de')} km vermessen, von ${num(top, 'de')} m bis ${num(low, 'de')} m. Danach starten alle vom selben Punkt.`, `Steilste 100 Meter: ${L.tidy(st.name)}, ${deg(st.slope.s100, 'de')}. Längste Piste: ${L.tidy(lg.name)}, ${km(lg.len, 'de')}.`],
  }, tail('fr', 'Terrain: Mapterhorn. Runs and colours: © OpenStreetMap contributors.', a.name, 'plandespistes')) };
}
