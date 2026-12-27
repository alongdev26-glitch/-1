import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
export {THREE,mergeGeometries};
export const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),lerp=(a,b,k)=>a+(b-a)*k,ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2,eout=t=>1-Math.pow(1-t,3),sm=t=>t*t*(3-2*t);
export const back=t=>1+2.9*Math.pow(t-1,3)+1.9*Math.pow(t-1,2);
export const elast=t=>t<=0?0:t>=1?1:Math.pow(2,-9*t)*Math.sin((t*8-.75)*2.094)+1;
export function rnd(i){const s=Math.sin(i*127.1+311.7)*43758.5453;return s-Math.floor(s)}
const MC={};
export function M(col,o={}){const k=col+JSON.stringify(o);return MC[k]??=new THREE.MeshStandardMaterial({color:col,roughness:o.r??.55,metalness:o.m??0,emissive:o.e||0,emissiveIntensity:o.ei??1,transparent:o.op!=null,opacity:o.op??1,envMapIntensity:o.env??.55})}
const GC={};
export function RB(w,h,d,r=.05,s=3){const k=[w,h,d,r,s].join();return GC[k]??=new RoundedBoxGeometry(w,h,d,s,Math.min(r,w/2-.001,h/2-.001,d/2-.001))}
export function bx(par,w,h,d,col,x=0,y=0,z=0,r=.05,o){const m=new THREE.Mesh(RB(w,h,d,r),typeof col==='string'?M(col,o):col);m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;par?.add(m);return m}
export function mesh(par,g,col,x=0,y=0,z=0,o){const m=new THREE.Mesh(g,typeof col==='string'?M(col,o):col);m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;par?.add(m);return m}
export function ctex(w,h,fn){const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');fn(g,w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;t.cv=c;t.g=g;return t}
export const heb=(g,s,x,y,sz,col,al='center',wt=900)=>{g.font=`${wt} ${sz}px R`;g.fillStyle=col;g.textAlign=al;g.textBaseline='middle';g.direction='rtl';g.fillText(s,x,y)};
// front shell of a rounded box with planar uv
function shell(w,h,d,r){const g=RB(w*1.008,h*1.008,d*1.008,r,5);const P=g.attributes.position,Nn=g.attributes.normal,p=[],n=[],u=[];
  for(let i=0;i<P.count;i+=3){let nz=0;for(let j=0;j<3;j++)nz+=Nn.getZ(i+j);if(nz<.5)continue;for(let j=0;j<3;j++){const X=P.getX(i+j),Y=P.getY(i+j);p.push(X,Y,P.getZ(i+j));n.push(Nn.getX(i+j),Nn.getY(i+j),Nn.getZ(i+j));u.push(X/w+.5,Y/h+.5)}}
  const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(p,3));G.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));G.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));return G}
export {shell};
// ---- expressions: by=brow height, ba=brow angle(+angry), ul=upper lid, ll=lower lid, sm=smile, op=mouth open, w=mouth width, pu=pupil size, bd=brow asym
export const EX={
 neutral:{by:0,ba:0,ul:.12,ll:0,sm:.25,op:0,w:.5,pu:1,bd:0},
 happy:{by:.35,ba:-.1,ul:.05,ll:.18,sm:.9,op:.35,w:.72,pu:1.1,bd:0},
 grin:{by:.3,ba:-.05,ul:.12,ll:.22,sm:1,op:.22,w:.8,pu:1.05,bd:.2},
 laugh:{by:.6,ba:-.2,ul:.95,ll:.3,sm:1,op:.85,w:.8,pu:1,bd:0},
 sad:{by:.1,ba:-.75,ul:.3,ll:.1,sm:-.8,op:0,w:.42,pu:1.2,bd:0},
 worry:{by:.45,ba:-.65,ul:0,ll:0,sm:-.45,op:.12,w:.5,pu:.8,bd:0},
 shock:{by:1,ba:-.35,ul:-.25,ll:-.1,sm:-.2,op:1,w:.5,pu:.5,bd:0},
 scream:{by:.8,ba:-.6,ul:-.2,ll:0,sm:-.3,op:1.15,w:.75,pu:.45,bd:0},
 angry:{by:-.35,ba:.8,ul:.28,ll:.15,sm:-.6,op:.3,w:.6,pu:.8,bd:0},
 smug:{by:.15,ba:.1,ul:.4,ll:.2,sm:.85,op:0,w:.6,pu:1,bd:.7},
 flat:{by:-.05,ba:0,ul:.42,ll:.08,sm:-.05,op:0,w:.45,pu:1,bd:.15},
 think:{by:.2,ba:.15,ul:.15,ll:.1,sm:.05,op:0,w:.3,pu:.95,bd:.8},
 closed:{by:.3,ba:-.6,ul:1,ll:.3,sm:-.7,op:.05,w:.6,pu:1,bd:0},
 bliss:{by:.6,ba:-.3,ul:1,ll:.35,sm:1,op:.1,w:.6,pu:1,bd:0},
 wow:{by:.9,ba:-.2,ul:-.15,ll:0,sm:.5,op:.6,w:.5,pu:1.25,bd:0},
};
export const exMix=(a,b,k)=>{const A=typeof a==='string'?EX[a]:a,B=typeof b==='string'?EX[b]:b,o={};k=clamp(k);for(const q in A)o[q]=lerp(A[q],B[q],k);return o};
function drawFace(g,S,e,p){const Z=512;g.clearRect(0,0,Z,Z);const kid=S.kid,lx=p.lx||0,ly=p.ly||0,skD=S.skinD,ey=kid?262:250,ex=kid?100:97,rx=(kid?74:65),ry=(kid?92:80);
  // cheeks
  g.fillStyle=S.blush||'rgba(255,90,80,.20)';for(const s of[-1,1]){g.beginPath();g.ellipse(256+s*150,ey+92,46,30,0,0,7);g.fill()}
  if(S.freckles){g.fillStyle='rgba(150,75,35,.62)';for(const s of[-1,1])for(const[a,b,r]of[[132,84,6],[158,74,5],[150,100,6],[118,104,5],[176,92,5],[136,118,4]]){g.beginPath();g.arc(256+s*a,ey+b,r,0,7);g.fill()}}
  if(S.wrinkles){g.strokeStyle='rgba(120,70,40,.35)';g.lineWidth=5;for(const s of[-1,1]){g.beginPath();g.arc(256+s*98,ey+66,58,Math.PI*.25,Math.PI*.75);g.stroke()}}
  const ul=p.blink?1:e.ul,ll=e.ll;
  for(const s of[-1,1]){const cx=256+s*ex,sc=e.ul<0?1+(-e.ul)*.35:1,RX=rx*sc,RY=ry*sc;
    if(ul>=.9){g.strokeStyle='#2a1710';g.lineWidth=15;g.lineCap='round';g.beginPath();const up=e.sm>0&&!p.blink;if(up)g.arc(cx,ey+34,rx*.86,Math.PI*1.15,Math.PI*1.85);else g.arc(cx,ey-22,rx*.86,Math.PI*.15,Math.PI*.85);g.stroke();continue}
    g.save();g.beginPath();g.ellipse(cx,ey,RX,RY,0,0,7);g.fillStyle='#fff';g.fill();g.save();g.clip();
    const sh=g.createLinearGradient(0,ey-RY,0,ey+RY*.2);sh.addColorStop(0,'rgba(70,60,110,.42)');sh.addColorStop(1,'rgba(70,60,110,0)');
    const ix=cx+lx*30-s*7,iy=ey+ly*32+4,ir=(kid?45:37)*Math.min(1.12,.45+.55*e.pu+ (e.pu>1?(e.pu-1)*.6:0));
    const ig=g.createRadialGradient(ix,iy+ir*.4,2,ix,iy,ir);ig.addColorStop(0,S.iris2||'#b9783a');ig.addColorStop(.75,S.iris||'#5a2f16');ig.addColorStop(1,'#1c0e08');g.fillStyle=ig;g.beginPath();g.arc(ix,iy,ir,0,7);g.fill();
    g.fillStyle='#0d0808';g.beginPath();g.arc(ix,iy,ir*.52,0,7);g.fill();
    g.fillStyle=sh;g.fillRect(cx-RX,ey-RY,RX*2,RY*2);
    g.fillStyle='#fff';g.beginPath();g.ellipse(ix-ir*.34,iy-ir*.42,ir*.32,ir*.36,-.3,0,7);g.fill();g.globalAlpha=.8;g.beginPath();g.arc(ix+ir*.4,iy+ir*.4,ir*.14,0,7);g.fill();g.globalAlpha=1;
    if(p.glow){g.globalAlpha=p.glow*.34;g.fillStyle='#5ff2ff';g.beginPath();g.arc(ix,iy,ir*.98,0,7);g.fill();g.globalAlpha=1}
    if(p.tear){g.fillStyle='rgba(120,205,255,.6)';g.beginPath();g.ellipse(cx,ey+RY*.98,RX,RY*.34*p.tear,0,0,7);g.fill()}
    // lids
    g.fillStyle=skD;const yl=ey-RY+Math.max(0,ul)*RY*1.75,ta=e.ba*s*18;if(ul>.02){g.beginPath();g.moveTo(cx-RX-9,ey-RY-20);g.lineTo(cx+RX+9,ey-RY-20);g.lineTo(cx+RX+9,yl-ta);g.quadraticCurveTo(cx,yl+14,cx-RX-9,yl+ta);g.fill();g.strokeStyle='#2a1710';g.lineWidth=11;g.beginPath();g.moveTo(cx+RX+9,yl-ta);g.quadraticCurveTo(cx,yl+14,cx-RX-9,yl+ta);g.stroke()}
    if(ll>.02){g.fillStyle=S.skin;const yb=ey+RY-ll*RY*1.15;g.beginPath();g.moveTo(cx-RX-9,ey+RY+20);g.lineTo(cx+RX+9,ey+RY+20);g.lineTo(cx+RX+9,yb+14);g.quadraticCurveTo(cx,yb-14,cx-RX-9,yb+14);g.fill()}
    g.restore();
    // upper lash
    g.strokeStyle='#2a1710';g.lineCap='round';g.lineWidth=ul>.05?5:12;g.beginPath();g.ellipse(cx,ey,RX,RY,0,Math.PI*1.12,Math.PI*1.88);g.stroke();
    if(S.lash){g.lineWidth=9;for(const q of[0,1]){g.beginPath();g.moveTo(cx+s*RX*(.8+.12*q),ey-RY*(.62-.3*q));g.lineTo(cx+s*RX*(1.2+.1*q),ey-RY*(.92-.3*q));g.stroke()}}
    g.restore()}
  // brows
  g.fillStyle=S.browC;for(const s of[-1,1]){g.save();g.translate(256+s*ex,ey-ry-30-e.by*30-(s>0?e.bd*22:0));g.rotate(s*(-e.ba*.42)*-1*-1);const bw=S.browW||1;g.beginPath();g.roundRect(-52,-13*bw,104,24*bw,12*bw);g.fill();g.restore()}
  // mouth
  const op=Math.max(0,e.op*(p.mute??1))+(p.talk||0)*.75,mw=(62+e.w*70)*(1-(p.talk||0)*.18),my=(kid?424:420)-(S.must?-8:0),sm_=e.sm*26;
  const top=q=>my-sm_*(1-q*q)*-1*0+(-sm_*(q*q))+sm_*.35,hh=op*70;
  g.lineCap='round';g.lineJoin='round';
  if(op<.07){g.strokeStyle='#5b1f18';g.lineWidth=13;g.beginPath();for(let i=0;i<=12;i++){const q=i/6-1;g[i?'lineTo':'moveTo'](256+q*mw,top(q))}g.stroke();if(e.sm>.6)for(const s of[-1,1]){g.beginPath();g.arc(256+s*mw,top(1),13,s>0?-1.2:1.9+.05,s>0?1:4.3);g.lineWidth=7;g.stroke()}}
  else{const mp=new Path2D();for(let i=0;i<=14;i++){const q=i/7-1;mp[i?'lineTo':'moveTo'](256+q*mw,top(q)-hh*.22*(1-q*q))}for(let i=14;i>=0;i--){const q=i/7-1;mp.lineTo(256+q*mw*.98,top(q)+hh*Math.sqrt(Math.max(0,1-q*q)))}mp.closePath();g.fillStyle='#5a1016';g.fill(mp);g.save();g.clip(mp);
    g.fillStyle='#f0616b';g.beginPath();g.ellipse(256,my+hh*1.05,mw*.62,hh*.5,0,0,7);g.fill();
    if(!p.noTeeth){g.fillStyle='#fffdf6';const ty=my-hh*.24-22,th=Math.min(30,14+hh*.35)+20;for(let i=0;i<=10;i++){}
      g.beginPath();for(let i=0;i<=14;i++){const q=i/7-1;g[i?'lineTo':'moveTo'](256+q*mw,top(q)-hh*.22*(1-q*q)-6)}for(let i=14;i>=0;i--){const q=i/7-1;g.lineTo(256+q*mw,top(q)-hh*.22*(1-q*q)+Math.min(26,10+hh*.3))}g.fill();
      if(S.gap){g.fillStyle='#5a1016';g.beginPath();g.roundRect(248,my-hh*.4-40,17,120,3);g.fill()}
      g.strokeStyle='rgba(120,90,80,.28)';g.lineWidth=3;for(const o of[-66,-33,33,66]){g.beginPath();g.moveTo(256+o,my-60);g.lineTo(256+o,my+60);g.stroke()}}
    g.restore();g.strokeStyle='#4a1210';g.lineWidth=7;g.stroke(mp)}
  if(p.sweat){g.fillStyle='#8fdcff';for(const[a,b,ph]of[[60,120,0],[455,150,.5],[90,300,.3]]){const k=(p.sweat*1.3+ph)%1;g.globalAlpha=1-k;g.beginPath();g.ellipse(a,b+k*120,11,18,0,0,7);g.fill()}g.globalAlpha=1}
  if(p.tears){for(const s of[-1,1]){const k=(p.tears+(s>0?.4:0))%1;g.fillStyle='rgba(130,210,255,.95)';g.beginPath();g.ellipse(256+s*(ex+18),ey+ry+k*130,12,19,0,0,7);g.fill();g.fillStyle='rgba(130,210,255,.35)';g.fillRect(256+s*(ex+18)-7,ey+ry-8,14,k*130)}}
}
const shade=(c,k)=>'#'+new THREE.Color(c).multiplyScalar(k).getHexString();
function clump(list,c1,c2,seed=0){const gs=list.map(([x,y,z,s,sy],i)=>{const g=RB(1,1,1,.32,2).clone();const m=new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rnd(i+seed)*1.4-.7,rnd(i+seed+9)*1.6,rnd(i+seed+5)*1.4-.7)),new THREE.Vector3(s,sy||s,s));g.applyMatrix4(m);const c=new THREE.Color(c1).lerp(new THREE.Color(c2),rnd(i+seed+77));const a=new Float32Array(g.attributes.position.count*3);for(let k=0;k<a.length;k+=3){a[k]=c.r;a[k+1]=c.g;a[k+2]=c.b}g.setAttribute('color',new THREE.BufferAttribute(a,3));return g});
  const m=new THREE.Mesh(mergeGeometries(gs),new THREE.MeshStandardMaterial({vertexColors:true,roughness:.6,envMapIntensity:.6}));m.castShadow=m.receiveShadow=true;return m}
export function makeChar(o){
  const S={skin:'#f3bd91',hair:'#2a1a12',shirt:'#3a86ff',pants:'#2f4a8a',shoes:'#ffffff',iris:'#4a2a17',...o};S.skinD=S.skinD||shade(S.skin,.8);S.browC=S.browC||S.hair;
  const kid=S.kid,g=new THREE.Group(),root=new THREE.Group();g.add(root);
  const LL=S.leg??(kid?.42:.6),TW=S.tw??(kid?.6:.74),TH=S.th??(kid?.54:.7),TD=S.td??(kid?.4:.46),HW=S.hw??(kid?.94:.9),HH=S.hh??(kid?.82:.8),HD=S.hd??(kid?.78:.76);
  const hips=new THREE.Group();hips.position.y=LL;root.add(hips);
  // legs
  const legs=[-1,1].map((s,i)=>{const L=new THREE.Group();L.position.set(s*TW*.25,.04,0);hips.add(L);const lw=TW*.4,ld=TD*.68,u=LL*.5;
    const up=S.skirt?S.skin:S.pants;bx(L,lw,u+.08,ld,up,0,-u/2,0,.07);const K=new THREE.Group();K.position.y=-u;L.add(K);const low=S.shorts||S.skirt?S.skin:S.pants;
    if(S.shorts)bx(L,lw*1.08,u*.95,ld*1.08,S.pants,0,-u*.42,0,.06);
    bx(K,lw*(S.shorts?.82:.96),u*.92,ld*(S.shorts?.82:.96),low,0,-u*.36,0,.06);
    if(S.socks)bx(K,lw*1.02,u*.42,ld*1.02,S.socks[i],0,-u*.55,0,.05);
    const fy=-LL+u+.0;const F=new THREE.Group();F.position.y=fy;K.add(F);
    if(S.flip){bx(F,lw*.92,.08,ld*1.35,S.skin,0,.04,.06,.04);bx(F,lw*1.12,.05,ld*1.75,S.flip,0,-.02,.07,.02);bx(F,lw*1.1,.06,.07,S.flip,0,.09,.12,.03)}
    else{bx(F,lw*1.12,.13,ld*1.55,S.shoes,0,.03,.06,.06);bx(F,lw*1.16,.05,ld*1.6,S.sole||'#ffffff',0,-.035,.06,.02)}
    return{L,K}});
  const T=new THREE.Group();hips.add(T);
  const tor=bx(T,TW,TH,TD,S.tank||S.shirt,0,TH/2,0,.13);
  bx(T,TW*.97,.16,TD*.97,S.skirt||S.pants,0,.05,0,.07);
  if(S.skirt){const sk=mesh(T,new THREE.CylinderGeometry(TW*.5,TW*.72,.42,4,1),S.skirt,0,-.08,0);sk.rotation.y=Math.PI/4;sk.scale.z=.8}
  if(S.belly){const b=mesh(T,new THREE.SphereGeometry(.36,24,18),S.tank||S.shirt,0,TH*.38,TD*.28);b.scale.set(1.05*TW/.74,.88,.75);if(S.tank)bx(T,TW*.9,.07,TD*1.0,S.skin,0,.12,.02,.03)}
  if(S.tank){for(const s of[-1,1]){bx(T,TW*.2,.26,TD*.8,S.skin,s*TW*.42,TH-.1,0,.09)}bx(T,TW*.36,.14,.05,S.skin,0,TH-.05,TD*.49,.03)}
  if(S.band)bx(T,TW*1.02,.12,TD*1.03,S.band,0,TH*.5,0,.05);
  const decal=(fn,w,h,x,y,z)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshStandardMaterial({map:ctex(256,Math.round(256*h/w),fn),transparent:true,roughness:.6,polygonOffset:true,polygonOffsetFactor:-2}));m.position.set(x,y,z);T.add(m);return m};
  if(S.hoodie){bx(T,TW*.86,.2,TD*.7,shade(S.shirt,.88),0,TH-.02,-.1,.1);bx(T,TW*.5,.15,.05,shade(S.shirt,.88),0,TH*.2,TD/2+.01,.04);for(const s of[-1,1])bx(T,.026,.15,.03,'#fff6d8',s*.09,TH*.86,TD/2+.02,.012);
    decal((g,w,h)=>{g.fillStyle='#fff';g.beginPath();g.roundRect(26,20,204,140,48);g.fill();g.beginPath();g.moveTo(70,140);g.lineTo(58,216);g.lineTo(132,150);g.fill();g.fillStyle='#17a6a0';for(const q of[78,128,178]){g.beginPath();g.arc(q,90,17,0,7);g.fill()}},.24,.24,0,TH*.52,TD/2+.03)}
  if(S.jacket){bx(T,TW*1.04,TH*.98,TD*1.04,S.jacket,0,TH*.5,0,.13);bx(T,TW*.3,TH*.55,.03,'#ffffff',0,TH*.72,TD*.53,.02);bx(T,.09,TH*.46,.04,'#c1272d',0,TH*.7,TD*.545,.02);for(const s of[-1,1]){const l=bx(T,.13,TH*.6,.035,shade(S.jacket,1.35),s*TW*.17,TH*.7,TD*.54,.02);l.rotation.z=s*.22}}
  if(S.sash){const q=new THREE.Group();T.add(q);q.position.set(0,TH*.5,TD*.56);q.rotation.z=.85;const L=TW*1.35;bx(q,L,.17,.03,'#ffffff',0,0,0,.012);for(const s of[-1,1])bx(q,L,.045,.036,'#1f5fd0',0,s*.052,0,.01)}
  if(S.badge){bx(T,.12,.13,.03,'#ffd23f',TW*.24,TH*.72,TD*.52,.03,{m:.5,r:.3});bx(T,TW*1.02,.09,TD*1.02,'#1a1a22',0,.08,0,.03)}
  if(S.apron){}
  if(S.buttons)for(let i=0;i<3;i++)bx(T,.045,.045,.03,'#fff',0,TH*(.3+i*.22),TD*.52,.015);
  if(S.collar)for(const s of[-1,1]){const c=bx(T,.17,.08,.1,S.collar,s*.1,TH-.02,TD*.44,.03);c.rotation.z=s*-.5}
  if(S.neck){const n=mesh(T,new THREE.TorusGeometry(.17,.032,8,20),S.neck,0,TH-.02,.07);n.rotation.x=1.2}
  // arms
  const al=TH*.44+.05,aw=S.aw??(kid?.19:.21);
  const arms=[-1,1].map(s=>{const A=new THREE.Group();A.position.set(s*(TW/2+aw*.36),TH-.12,0);T.add(A);const sl=S.tank?S.skin:(S.jacket||S.shirt);
    bx(A,aw,al+aw*.7,aw,S.short?S.skin:sl,0,-al/2+.02,0,aw*.42);if(S.short)bx(A,aw*1.22,al*.8,aw*1.22,sl,0,-al*.22+.02,0,aw*.4);
    const El=new THREE.Group();El.position.y=-al;A.add(El);bx(El,aw*.94,al+aw*.4,aw*.94,S.short||S.tank?S.skin:sl,0,-al/2,0,aw*.4);if(!(S.short||S.tank))bx(El,aw*1.08,.06,aw*1.08,S.cuff||shade(sl,.85),0,-al+.03,0,.03);
    const H=new THREE.Group();H.position.y=-al-aw*.35;El.add(H);bx(H,aw*1.12,aw*1.16,aw*1.05,S.skin,0,0,0,aw*.42);bx(H,aw*.42,aw*.62,aw*.42,S.skin,-s*aw*.55,aw*.12,aw*.2,aw*.2);return{A,El,H,s}});
  // head
  const N=new THREE.Group();N.position.set(0,TH-.03,0);T.add(N);const hd=new THREE.Group();hd.position.y=HH/2;N.add(hd);
  bx(hd,HW,HH,HD,S.skin,0,0,0,.2);
  const ft=ctex(512,512,()=>{});const fm=new THREE.Mesh(shell(HW,HH,HD,.2),new THREE.MeshStandardMaterial({map:ft,transparent:true,roughness:.55,envMapIntensity:.4,polygonOffset:true,polygonOffsetFactor:-1}));fm.receiveShadow=true;hd.add(fm);
  const nose=bx(hd,S.noseW||(kid?.1:.17),S.noseH||(kid?.09:.17),.13,shade(S.skin,.93),0,-HH*(kid?.12:.13),HD/2+.02,.055);
  for(const s of[-1,1]){bx(hd,.09,.2,.17,S.skin,s*(HW/2+.02),-.04,0,.045);bx(hd,.05,.11,.09,shade(S.skin,.82),s*(HW/2+.05),-.04,.025,.02);if(S.earring)mesh(hd,new THREE.SphereGeometry(.035,10,8),S.earring,s*(HW/2+.06),-.17,.03,{m:.6,r:.25})}
  const hg=new THREE.Group();hd.add(hg);const hw=HW/2,hh=HH/2,hz=HD/2,h2=shade(S.hair,1.55);
  if(S.hairStyle==='curls'||S.hairStyle==='bigcurls'){const big=S.hairStyle==='bigcurls',L=[];let k=0;const n=5;
    for(let i=0;i<n;i++)for(let j=0;j<n;j++){const u=i/(n-1)*2-1,v=j/(n-1)*2-1,s=.23+rnd(k)*.07;L.push([u*hw*.98,hh+.03+(1-u*u*.6)*(1-v*v*.5)*.07+rnd(k+3)*.05,v*hz*.95,s]);k++}
    for(let i=0;i<7;i++){const u=i/6*2-1;L.push([u*hw*.95,hh-.05+rnd(k)*.06-(Math.abs(u)>.6?.05:0),hz+.02,.17+rnd(k+1)*.06]);k++}
    const rows=big?6:3;for(let r=0;r<rows;r++)for(let i=0;i<5;i++)for(const s of[-1,1]){const v=i/4*2-1;if(v>.55&&r>(big?9:0))continue;L.push([s*(hw+(big?.07:.0)),hh-.02-r*.16,(v*.9-.12)*hz,(big?.23:.16)+rnd(k)*.06]);k++}
    for(let r=0;r<rows+1;r++)for(let i=0;i<5;i++){const u=i/4*2-1;L.push([u*hw*.95,hh-r*.16,-hz-.05,.24+rnd(k)*.06]);k++}
    hg.add(clump(L,S.hair,h2,S.seed||0))}
  else if(S.hairStyle==='bun'){bx(hg,HW*1.06,.24,HD*1.06,S.hair,0,hh-.03,-.03,.11);bx(hg,HW*1.06,HH*.8,.2,S.hair,0,.04,-hz,.09);for(const s of[-1,1]){bx(hg,.1,.34,HD*.7,S.hair,s*hw,hh-.2,-.1,.05);const f=bx(hg,HW*.5,.16,.1,S.hair,s*HW*.23,hh-.05,hz,.05);f.rotation.z=s*-.25}hg.add(clump([[0,hh+.22,-.05,.34],[.09,hh+.26,-.02,.24],[-.1,hh+.24,-.08,.25],[0,hh+.33,-.05,.22]],S.hair,shade(S.hair,.9),3))}
  else if(S.hairStyle==='pony'){bx(hg,HW*1.07,.22,HD*1.07,S.hair,0,hh-.02,-.02,.1);bx(hg,HW*1.06,HH*.72,.2,S.hair,0,.08,-hz,.09);for(const s of[-1,1]){bx(hg,.1,.42,HD*.55,S.hair,s*hw,hh-.24,-.12,.05);bx(hg,.11,.34,.12,S.hair,s*hw*.97,hh-.2,hz*.86,.05)}const f=bx(hg,HW*.7,.18,.11,S.hair,.1,hh-.05,hz,.05);f.rotation.z=.14;const pt=new THREE.Group();pt.position.set(.0,hh+.06,-hz*.8);hg.add(pt);bx(pt,.17,.13,.17,'#ffd23f',0,.06,0,.05);const tail=new THREE.Group();pt.add(tail);tail.position.y=.12;bx(tail,.3,.34,.28,S.hair,0,.12,-.04,.12);bx(tail,.24,.42,.22,S.hair,.02,-.08,-.24,.1);S.tail=tail}
  else if(S.hairStyle==='side'){bx(hg,HW*1.05,.2,HD*1.05,S.hair,0,hh+.0,-.02,.09);bx(hg,HW*1.05,HH*.62,.18,S.hair,0,.1,-hz,.08);for(const s of[-1,1])bx(hg,.09,.36,HD*.6,S.hair,s*hw,hh-.22,-.08,.04);const f=bx(hg,HW*.78,.2,.2,S.hair,.09,hh+.05,hz*.86,.09);f.rotation.z=.12;const f2=bx(hg,HW*.6,.15,.4,h2,.12,hh+.13,.12,.07);f2.rotation.z=.1}
  else if(['short','buzz','messy','spiky'].includes(S.hairStyle)){bx(hg,HW*1.05,.18,HD*1.05,S.hair,0,hh,-.02,.08);bx(hg,HW*1.05,HH*.55,.17,S.hair,0,.13,-hz,.08);for(const s of[-1,1])bx(hg,.08,.28,HD*.6,S.hair,s*hw,hh-.18,-.08,.04);if(S.hairStyle==='messy'){const L=[];let k=0;for(let i=0;i<5;i++)for(let j=0;j<4;j++){L.push([(i/2-1)*hw*.92+rnd(k)*.06,hh+.05+rnd(k+3)*.07,(j/1.5-1)*hz*.85,.22+rnd(k+5)*.08]);k++}for(let i=0;i<6;i++){L.push([(i/2.5-1)*hw*.92,hh-.05-rnd(k)*.05,hz+.02,.15+rnd(k+1)*.05,.25+rnd(k+2)*.1]);k++}for(const q of[-1,1])for(let i=0;i<4;i++){L.push([q*(hw+.02),hh-.1-i*.07,(i/1.5-1)*hz*.6-.08,.15+rnd(k)*.05]);k++}L.push([.06,hh+.2,hz*.75,.24,.34],[.16,hh+.27,hz*.72,.18,.28],[-.05,hh+.17,hz*.8,.2,.26]);hg.add(clump(L,S.hair,shade(S.hair,1.18),4))}
   else if(S.hairStyle==='spiky'){for(let i=0;i<5;i++)for(let j=0;j<3;j++){const m=mesh(hg,new THREE.ConeGeometry(.15,.38,5),S.hair,(i/2-1)*hw*.82,hh+.2,(j-1)*hz*.7);m.rotation.set((j-1)*.35+.25,i,(i/2-1)*-.5)}}
   else if(S.hairStyle==='short'&&!S.cap)hg.add(clump(Array.from({length:9},(_,i)=>[(i%5-2)*.18,hh+.03,hz*.8-(i>4?.2:0),.2]),S.hair,h2,S.seed||1))}
  else if(S.hairStyle==='bald'){for(const s of[-1,1])bx(hg,.07,.18,HD*.5,S.hair,s*hw,.03,-.12,.03);const sh=bx(hg,.2,.02,.12,'#ffffff',-.14,hh+.0,.12,.01,{op:.35})}
  else if(S.hairStyle==='long'){bx(hg,HW*1.07,.22,HD*1.07,S.hair,0,hh-.02,-.02,.1);bx(hg,HW*1.08,HH*1.15,.22,S.hair,0,-.1,-hz,.1);for(const s of[-1,1])bx(hg,.13,HH*1.05,HD*.6,S.hair,s*hw*1.02,-.08,-.1,.06);const f=bx(hg,HW*.95,.17,.12,S.hair,0,hh-.05,hz,.05)}
  if(S.cap){const c=S.cap;bx(hg,HW*1.12,.24,HD*1.1,c,0,hh+.09,-.02,.1);bx(hg,HW*1.08,.11,HD*1.06,'#0f1730',0,hh-.03,0,.04);bx(hg,HW*.85,.05,.24,'#0f1730',0,hh-.06,hz+.1,.025);bx(hg,.17,.17,.05,'#ffd23f',0,hh+.08,hz+.05,.05,{m:.5,r:.3})}
  if(S.must){const mc=S.must;for(const s of[-1,1]){const m=bx(hd,.24,.12,.11,mc,s*.115,-HH*.245,hz+.045,.055);m.rotation.z=s*-.2;const e=bx(hd,.1,.09,.09,mc,s*.24,-HH*.25+.0,hz+.03,.04);e.rotation.z=s*.5}}
  if(S.glasses){for(const s of[-1,1]){const X=s*HW*.2,Y=HH*(kid?-.01:.012);const t=mesh(hd,new THREE.TorusGeometry(HW*.158,.026,10,4+24),S.glasses,X,Y,hz+.05);const l=mesh(hd,new THREE.CircleGeometry(HW*.155,24),new THREE.MeshStandardMaterial({color:'#dff4ff',transparent:true,opacity:.14,roughness:.05}),X,Y,hz+.045);l.castShadow=false;bx(hd,.03,.035,HD*.6,S.glasses,s*(hw+.02),Y+.03,hz*.45,.012)}bx(hd,HW*.1,.035,.035,S.glasses,0,HH*.03,hz+.055,.015)}
  if(S.pencil){const p=new THREE.Group();p.position.set(-hw-.1,.1,.06);p.rotation.set(1.25,0,.12);hd.add(p);S.pencilG=p;bx(p,.055,.42,.055,'#ffc52e',0,0,0,.016);const tip=mesh(p,new THREE.ConeGeometry(.032,.08,8),'#f0cfa0',0,.25,0);mesh(p,new THREE.ConeGeometry(.013,.03,8),'#222222',0,.28,0);bx(p,.06,.06,.06,'#ff7a8a',0,-.23,0,.02)}
  const C={g,root,hips,T,N,hd,hg,arms,legs,S,LL,TH,HH,HW,HD,top:LL+TH+HH,eyeY:LL+TH+HH*.48,R:arms[0],L:arms[1],ft,tor};
  C.pose=(p={})=>{const t=p.t??0;
    const a=(arm,v)=>{const[pi,ou,el,tw]=v;arm.A.rotation.set(-pi,(tw||0)*arm.s,arm.s*ou,'YXZ');arm.El.rotation.x=-el};
    a(C.R,p.aR||[.05+Math.sin(t*2)*.04,.13,.15]);a(C.L,p.aL||[.05-Math.sin(t*2)*.04,.13,.15]);
    const lg=(l,v)=>{l.L.rotation.x=-v[0];l.K.rotation.x=v[1];l.L.rotation.z=v[2]||0};lg(legs[0],p.lR||[0,0]);lg(legs[1],p.lL||[0,0]);
    const br=Math.sin(t*2.6+(S.seed||0))*.012;const sq=(p.sq||0);
    root.position.set(0,(p.y||0)+(p.drop||0),0);root.rotation.set(p.pitchB||0,p.spin||0,p.rollB||0);root.scale.set(1+sq*.6,1-sq,1+sq*.6);
    T.rotation.set(p.lean||0,p.tw||0,p.sway??Math.sin(t*1.3+(S.seed||0))*.015);T.scale.set(1-br*.4,1+br,1-br*.4);
    N.rotation.set((p.hp||0)+Math.sin(t*1.7+1)*.012,(p.hy||0),(p.hr||0)+Math.sin(t*1.1)*.018,'YXZ');
    hg.scale.set(1,1+Math.sin(t*6)*.006+(p.hairUp||0),1);if(S.tail)S.tail.rotation.set(Math.sin(t*5)*.12+(p.tailX||0),0,Math.sin(t*3.1)*.14);
    const e=p.ex?(typeof p.ex==='string'?EX[p.ex]:p.ex):EX.neutral;const bl=p.noBlink?false:((t+(S.seed||0)*.7)%2.9)<.1;
    drawFace(ft.g,S,e,{...p,blink:bl&&e.ul<.8});ft.needsUpdate=true;return C};
  C.at=(x,y,z,ry=0,s=1)=>{g.position.set(x,y,z);g.rotation.set(0,ry,0);g.scale.setScalar(s);g.visible=true;return C};
  g.traverse(m=>{if(m.isMesh)m.frustumCulled=false});
  return C}
// ---- motion helpers
export const walk=(t,f=1.6,a=.55)=>{const s=Math.sin(t*f*6.28),c=Math.cos(t*f*6.28);return{lR:[s*a,Math.max(0,-c)*a*1.3],lL:[-s*a,Math.max(0,c)*a*1.3],aR:[-s*a*.9,.12,.45],aL:[s*a*.9,.12,.45],y:Math.abs(c)*.05}};
export const run=(t,f=2.6)=>{const s=Math.sin(t*f*6.28),c=Math.cos(t*f*6.28);return{lR:[s*1.0+.15,Math.max(0,-c)*1.5+.2],lL:[-s*1.0+.15,Math.max(0,c)*1.5+.2],aR:[-s*1.1,.2,1.4],aL:[s*1.1,.2,1.4],y:Math.abs(c)*.16,lean:.18}};
export const panic=(t,f=2.8)=>{const r=run(t,f);return{...r,aR:[2.6+Math.sin(t*22)*.25,.55,.35],aL:[2.6+Math.sin(t*22+1)*.25,.55,.35]}};
export const jump=(t,f=1.6,h=.55)=>{const u=((t*f)%1+1)%1;const y=Math.max(0,Math.sin(u*Math.PI*1.25))*h*(u<.8?1:0);const g=u>=.8?Math.sin((u-.8)/.2*Math.PI):0;return{y,sq:g*.14-(y>0?.03:0),aR:[2.75+Math.sin(t*13)*.18,.6,.3],aL:[2.75-Math.sin(t*13)*.18,.6,.3],lR:[y*.6,y*1.4],lL:[y*.3,y*1.1]}};
// ---- props
export function phone(c='#1b1b24'){const g=new THREE.Group();bx(g,.24,.44,.045,c,0,0,0,.035,{r:.3});const s=new THREE.Mesh(new THREE.PlaneGeometry(.205,.39),new THREE.MeshBasicMaterial({color:'#c9f7dc'}));s.position.z=.024;g.add(s);const b=bx(g,.09,.05,.02,'#2ecc71',-.05,.14,-.025,.015);bx(g,.07,.12,.02,'#444455',.06,.13,-.025,.02);g.scr=s;return g}
export function pita(){const g=new THREE.Group();const sh=new THREE.Shape();sh.absarc(0,0,.2,Math.PI,0,false);sh.lineTo(-.2,0);const e=new THREE.ExtrudeGeometry(sh,{depth:.07,bevelEnabled:true,bevelThickness:.03,bevelSize:.03,bevelSegments:3,curveSegments:16});for(const z of[-.09,.015]){const m=mesh(g,e,'#e9b872',0,0,z,{r:.8});m.scale.z=.7}
  for(let i=0;i<4;i++)mesh(g,new THREE.SphereGeometry(.066,10,8),i%2?'#8a4f1d':'#9c5c25',-.13+i*.087,.045+(i%2)*.025,.0,{r:.9});for(let i=0;i<6;i++){const l=bx(g,.1,.06,.02,i%2?'#6ccf4a':'#4caf3a',-.16+i*.064,.03,.05-(i%2)*.1,.01);l.rotation.z=i}for(let i=0;i<3;i++)bx(g,.05,.05,.05,'#ef4136',-.09+i*.09,.075,.05,.015);return g}
export function megaphone(){const g=new THREE.Group();const c=mesh(g,new THREE.CylinderGeometry(.06,.24,.42,20,1,true),new THREE.MeshStandardMaterial({color:'#f5f5f5',side:2,roughness:.4}),0,0,.2);c.rotation.x=-Math.PI/2;const r=mesh(g,new THREE.TorusGeometry(.24,.022,8,24),'#e63946',0,0,.41);bx(g,.13,.13,.16,'#e63946',0,0,-.05,.04);bx(g,.05,.18,.06,'#333333',0,-.14,-.02,.02);return g}
export const TILE=(g,w,h,k=1)=>{g.fillStyle='#fbfdff';g.fillRect(0,0,w,h);const gr=g.createLinearGradient(0,0,w,h);gr.addColorStop(0,'rgba(255,255,255,.9)');gr.addColorStop(1,'rgba(190,215,240,.55)');g.fillStyle=gr;g.fillRect(0,0,w,h);const B='#1d5fd1',B2='#5aa2f2',D='#123c8c';
  g.strokeStyle=B;g.lineWidth=w*.016;g.strokeRect(w*.05,h*.05,w*.9,h*.9);g.lineWidth=w*.006;g.strokeRect(w*.08,h*.08,w*.84,h*.84);
  const fl=(x,y,r,n,rot)=>{g.save();g.translate(x,y);g.rotate(rot);r*=clamp(k);for(let i=0;i<n;i++){g.rotate(6.283/n);g.fillStyle=i%2?B:B2;g.beginPath();g.ellipse(0,-r*.62,r*.28,r*.46,0,0,7);g.fill();g.strokeStyle=D;g.lineWidth=r*.035;g.stroke()}g.fillStyle='#ffd34d';g.beginPath();g.arc(0,0,r*.24,0,7);g.fill();g.strokeStyle=D;g.stroke();g.restore()};
  for(let q=0;q<4;q++){g.save();g.translate(w/2,h/2);g.rotate(q*Math.PI/2);g.strokeStyle=B;g.lineWidth=w*.011;g.beginPath();g.arc(-w*.18*0,-h*.42,w*.2,Math.PI*.15,Math.PI*.85);g.stroke();for(const s of[-1,1]){g.fillStyle=B2;g.beginPath();g.ellipse(s*w*.13,-h*.27,w*.022,w*.06,s*.9,0,7);g.fill()}g.restore()}
  fl(w/2,h/2,w*.22,8,0);for(const[a,b]of[[.21,.21],[.79,.21],[.21,.79],[.79,.79]])fl(w*a,h*b,w*.105,6,.3)};
export function tile(sz=1,px=512){const g=new THREE.Group();bx(g,sz,sz,sz*.13,'#eef4fb',0,0,0,sz*.045,{r:.15,env:1});const t=ctex(px,px,(q,w,h)=>TILE(q,w,h));const f=new THREE.Mesh(new THREE.PlaneGeometry(sz*.955,sz*.955),new THREE.MeshStandardMaterial({map:t,roughness:.12,envMapIntensity:1}));f.position.z=sz*.0665;f.receiveShadow=true;g.add(f);g.tx=t;return g}
export function makeLion(){const g=new THREE.Group(),F='#f0a63a',F2='#ffd894',MN='#a24a14',MN2='#d9731f';const B=new THREE.Group();g.add(B);B.position.y=1.15;
  bx(B,1.25,1.05,1.9,F,0,.3,-.5,.32);bx(B,1.0,.75,.5,F2,0,.2,.5,.22);
  const legs=[[-.42,.3],[.42,.3],[-.42,-1.2],[.42,-1.2]].map(([x,z])=>{const L=new THREE.Group();L.position.set(x,0,z);B.add(L);bx(L,.42,1.05,.46,F,0,-.42,0,.15);bx(L,.52,.3,.64,F2,0,-1.0,.1,.12);for(const q of[-.15,0,.15])bx(L,.07,.09,.12,'#fff6e6',q,-1.08,.42,.03);return L});
  const tail=new THREE.Group();tail.position.set(0,.6,-1.4);B.add(tail);const tb=bx(tail,.16,1.1,.16,F,0,.45,-.1,.07);tail.add(clump([[0,1.05,-.1,.42],[.1,1.2,-.1,.3],[-.1,1.18,-.12,.3]],MN,MN2,4));
  const N=new THREE.Group();N.position.set(0,.85,.55);B.add(N);const H=new THREE.Group();H.position.set(0,.42,.2);N.add(H);
  bx(H,1.35,1.12,.95,F,0,0,0,.3);const L=[];for(let r=0;r<3;r++){const n=15+r;for(let i=0;i<n;i++){const a=i/n*6.283+r*.2,R=.78+r*.16;L.push([Math.sin(a)*R*1.05,Math.cos(a)*R*.95-.03,-.02-r*.27,.44-r*.02])}}const mane=clump(L,MN,MN2,11);H.add(mane);
  for(const s of[-1,1]){bx(H,.36,.36,.2,F,s*.55,.68,.12,.13);bx(H,.2,.2,.1,'#e0736a',s*.55,.66,.21,.06)}
  const ft=ctex(512,512,()=>{});const fm=new THREE.Mesh(shell(1.35,1.12,.95,.3),new THREE.MeshStandardMaterial({map:ft,transparent:true,roughness:.6,envMapIntensity:.3,polygonOffset:true,polygonOffsetFactor:-1}));H.add(fm);
  bx(H,.82,.36,.4,F2,0,-.2,.55,.15);bx(H,.3,.19,.16,'#3a1c14',0,-.09,.77,.07,{r:.25});for(const s of[-1,1])for(let q=0;q<2;q++)bx(H,.035,.035,.03,'#8a5a20',s*(.2+q*.1),-.22-q*.05,.75,.01);
  const J=new THREE.Group();J.position.set(0,-.36,.2);H.add(J);bx(J,.74,.17,.62,F2,0,-.06,.24,.08);bx(J,.56,.08,.48,'#e8505b',0,.04,.24,.04);const cav=bx(H,.66,.5,.2,'#4a0d12',0,-.45,.28,.05);
  for(const s of[-1,1]){const c=mesh(H,new THREE.ConeGeometry(.065,.24,8),'#fffbe8',s*.27,-.44,.66,{r:.3});c.rotation.x=Math.PI;mesh(J,new THREE.ConeGeometry(.05,.17,8),'#fffbe8',s*.22,.1,.47,{r:.3})}for(const q of[-.14,-.05,.05,.14]){const c=mesh(H,new THREE.ConeGeometry(.036,.1,6),'#fffbe8',q,-.4,.69,{r:.3});c.rotation.x=Math.PI}
  const C={g,B,N,H,J,mane,legs,tail,cav};
  C.pose=(p={})=>{const t=p.t||0,j=p.jaw||0;J.rotation.x=j*.85;J.position.y=-.36-j*.12;cav.visible=j>.06;cav.scale.y=.4+j*.7;cav.position.y=-.36-j*.16;mane.rotation.z=Math.sin(t*2)*.03;mane.scale.setScalar(1+Math.sin(t*3)*.012+(p.puff||0));
    N.rotation.set(p.hp||0,p.hy||0,p.hr||0,'YXZ');B.rotation.set(p.bp||0,0,p.br||0);B.position.y=1.15+(p.y||0)+Math.sin(t*2.2)*.015;tail.rotation.set(-.5+Math.sin(t*2)*.1,0,Math.sin(t*2.7)*.4);
    const l=p.legs||[0,0,0,0];legs.forEach((L,i)=>L.rotation.x=l[i]);
    const q=ft.g;q.clearRect(0,0,512,512);const a=p.ang??1,ul=p.ul??.3;for(const s of[-1,1]){const cx=256+s*104,cy=172;q.save();q.beginPath();q.ellipse(cx,cy,72,72,0,0,7);q.fillStyle='#fff9d9';q.fill();q.clip();const ix=cx+(p.lx||0)*24-s*5,iy=cy+(p.ly||0)*24+8;q.fillStyle='#3f9b3b';q.beginPath();q.arc(ix,iy,44*(p.pu||1),0,7);q.fill();q.fillStyle='#0c0c0c';q.beginPath();q.ellipse(ix,iy,18*(p.pu||1),33*(p.pu||1),0,0,7);q.fill();q.fillStyle='#fff';q.beginPath();q.arc(ix-11,iy-13,8,0,7);q.fill();
      q.fillStyle='#d98a25';q.beginPath();const y0=cy-72+ul*115;q.moveTo(cx-90,cy-110);q.lineTo(cx+90,cy-110);q.lineTo(cx+90,y0-s*a*30);q.lineTo(cx-90,y0+s*a*30);q.fill();q.strokeStyle='#3a1c14';q.lineWidth=10;q.beginPath();q.moveTo(cx+90,y0-s*a*30);q.lineTo(cx-90,y0+s*a*30);q.stroke();q.restore();
      q.save();q.translate(cx,cy-92);q.rotate(s*-.0+(-s*a*.35)*-1*-1);q.fillStyle='#8a3d10';q.beginPath();q.roundRect(-80,-20,160,40,18);q.fill();q.restore()}ft.needsUpdate=true;return C};
  C.at=(x,y,z,ry=0,s=1)=>{g.position.set(x,y,z);g.rotation.set(0,ry,0);g.scale.setScalar(s);g.visible=true;return C};g.traverse(m=>{if(m.isMesh)m.frustumCulled=false});return C}
export function bear(){const g=new THREE.Group(),c='#b9783f',d='#e3b27c';bx(g,.55,.5,.4,c,0,.3,0,.18);bx(g,.32,.32,.1,d,0,.3,.18,.12);bx(g,.62,.52,.48,c,0,.78,0,.2);for(const s of[-1,1]){bx(g,.2,.2,.12,c,s*.26,1.04,0,.08);bx(g,.11,.11,.06,d,s*.26,1.04,.05,.04);bx(g,.19,.36,.2,c,s*.33,.34,.06,.08).rotation.z=s*.5;bx(g,.22,.2,.36,c,s*.17,.08,.16,.09);mesh(g,new THREE.SphereGeometry(.038,10,8),'#1a1010',s*.13,.84,.235)}bx(g,.26,.19,.12,d,0,.7,.24,.08);bx(g,.09,.07,.06,'#1a1010',0,.75,.31,.03);bx(g,.3,.09,.08,'#e63946',0,.54,.2,.03);return g}
// ---- instanced particles
export class Parts{constructor(s,geo,n,o={}){this.n=n;this.m=new THREE.InstancedMesh(geo,o.mat||new THREE.MeshStandardMaterial({roughness:.6,emissive:o.e||0,emissiveIntensity:o.ei||0,transparent:o.op!=null,opacity:o.op??1}),n);this.m.frustumCulled=false;this.m.castShadow=o.shadow??false;s.add(this.m);this.o=new THREE.Object3D();this.c=new THREE.Color();this.k=0;for(let i=0;i<n;i++)this.m.setColorAt(i,this.c.set('#fff'))}
  begin(){this.k=0}add(x,y,z,s,col,rx=0,ry=0,rz=0,sy){if(this.k>=this.n||s<=0)return;const o=this.o;o.position.set(x,y,z);o.rotation.set(rx,ry,rz);Array.isArray(s)?o.scale.set(...s):o.scale.set(s,sy||s,s);o.updateMatrix();this.m.setMatrixAt(this.k,o.matrix);if(col)this.m.setColorAt(this.k,this.c.set(col));this.k++}
  end(){this.m.count=this.k;this.m.visible=this.k>0;this.m.instanceMatrix.needsUpdate=true;this.m.instanceColor.needsUpdate=true}}
