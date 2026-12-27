// The bench and the stake in the snow, drawn at true scale (run inside the page): same drawing as in snow-stake.mjs.
//   SNOW(ctx, PW, PH, TOP, FC) → draw({ d: cm of new snow, rr: mm/h, wd: wind km/h, L: daylight 0..1, t: seconds })     TOP: cm of the scale, FC: forecast in cm
/* global window */
window.SNOW=(g,PW,PH,TOP,FC)=>{const K=(PH-54)/TOP,cl=(x,a,b)=>Math.min(b,Math.max(a,x)),mix=(a,b,p)=>a+(b-a)*p,RGB=(a,b,p)=>'rgb('+a.map((v,i)=>Math.round(mix(v,b[i],p))).join()+')';
const R=seed=>{let h=seed;return()=>{h=(h+0x6D2B79F5)|0;let t=Math.imul(h^(h>>>15),h|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296}};
const Y0=PH-54;// the old snow's surface at the bench
const wave=(x,a,ph)=>a*(Math.sin(x/170+ph)*.6+Math.sin(x/71+ph*2.3)*.28+Math.sin(x/31+ph*4)*.12);
// a spruce: layered boughs, snow on the upper side of each
const trees=(()=>{const r=R(7),o=[];for(const[z,cnt]of[[0,26],[1,15],[2,7]])for(let i=0;i<cnt;i++){const x=(i+.2+r()*.6)/cnt*(PW+80)-40;if(z===2&&x>150&&x<800)continue;o.push({z,x,h:[95,165,300][z]*(.75+r()*.5),s:Math.floor(r()*1e6)})}return o})();
function tree(c,t,L,wh){const r=R(t.s),b=[Y0-205,Y0-150,Y0-70][t.z],far=[.72,.42,.1][t.z],dk=RGB([10,18,28],[38,58,60],L),hz=RGB([22,33,48],[196,208,218],L),col=(p)=>{const m=c2=>c2.match(/\d+/g).map(Number);return RGB(m(dk),m(hz),p)};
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
return({d,rr,wd,L,t})=>{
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
 const sx=790,sw=40;g.fillStyle='rgba(8,14,24,.18)';g.fillRect(sx+sw,cy((TOP-8)),7,((TOP-8)+10)*K);for(let v=-10;v<(TOP-8);v+=10){const vt=Math.min(v+10,(TOP-8));g.fillStyle=(v/10)&1?RGB([120,34,40],[208,48,48],L):RGB([150,164,182],[250,250,248],L);g.fillRect(sx,cy(vt),sw,(vt-v)*K+.5)}
 g.fillStyle='rgba(0,0,0,.13)';g.fillRect(sx+sw*.7,cy((TOP-8)),sw*.3,((TOP-8)+10)*K);
 ground(Y0-d*K,3.5,2.1,L,RGB([128,146,170],[253,254,255],L),RGB([84,102,130],[212,224,237],L),190);
 g.fillStyle=RGB([84,100,126],[203,216,231],L);g.globalAlpha=.5;g.beginPath();g.ellipse(sx+sw/2,Y0-d*K+3,sw*.75,5,0,0,7);g.fill();g.globalAlpha=1;
 g.strokeStyle='#ffc861';g.lineWidth=6;g.setLineDash([22,16]);g.beginPath();g.moveTo(0,cy(FC));g.lineTo(PW,cy(FC));g.stroke();g.setLineDash([]);
 flakes(.12,1.01);g.restore();};
};
