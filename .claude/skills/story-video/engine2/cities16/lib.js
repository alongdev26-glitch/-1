// Staging library: every city is staged in the same scene, shots are short declarative rows.
import {N,W,H,x,T,E,TL,amp,talk,Ch,city,liv,Px,P,KEY,put,prop,camSet as cS0,SH,shot,smoke,conf,fire,txt,flash,speed,setShake,project,cam,cur,GW,greyInit,TOT,THREE,clamp,lerp,ease,eout,back,elast,rnd,sm,EX,exMix,walk,run,panic,jump,bx,heb,ctex,photo} from './core.js';
import {mesh,M,RB} from './ch.js';import {Bake,sign} from './world.js';
export {N,W,H,x,T,E,TL,amp,talk,Ch,city,liv,Px,P,KEY,put,prop,cS0,SH,smoke,conf,fire,txt,flash,speed,setShake,project,cam,cur,GW,greyInit,TOT,THREE,clamp,lerp,ease,eout,back,elast,rnd,sm,EX,exMix,walk,run,panic,jump,bx,heb,ctex,photo,mesh,M,RB,Bake,sign};
EX.yawn={by:.5,ba:-.4,ul:1,ll:.3,sm:-.1,op:1.25,w:.5,pu:1,bd:0};EX.sleepy={by:.1,ba:-.3,ul:.72,ll:.2,sm:-.1,op:.08,w:.4,pu:1,bd:0};
EX.sleepy.ul=.6;
for(const[a,b]of Object.entries({wide:'shock',dizzy:'shock',singing:'bliss',cry:'sad',neutral:'happy'}))if(!EX[a])EX[a]={...EX[b]};
window.FX=[];export const fx=(t,n,v=1)=>window.FX.push([+t.toFixed(3),n,v]);
export const st=(t,a,d=.3)=>clamp((t-a)/d);
export const reg=(n,g)=>{P[n]=g;g.visible=false;g.traverse(m=>{if(m.isMesh)m.frustumCulled=false});return g};
export const F=(n,fn)=>{const g=new THREE.Group();fn(g);return reg(n,g)};
const cyl=(a,b,h,s=24,o)=>new THREE.CylinderGeometry(a,b,h,s,1,!!o),sph=(r,a=20,b=14)=>new THREE.SphereGeometry(r,a,b);export {cyl,sph};
const glowM=(c,o=1)=>new THREE.MeshBasicMaterial({color:c,toneMapped:false,transparent:o<1,opacity:o});export {glowM};
// ---- frames: a local stage somewhere in the city. local (x,z) -> world, camera looks from +z of the frame
export const SETS={pl:[0,-50,0],pr:[1.5,-47,1.25],pq:[-1.5,-47,-1.25],st:[0,3,0],s2:[0,-14,0],s3:[0,-28,0]};
let O=SETS.pl,Oy=0;const setO=o=>{O=typeof o==='string'?SETS[o]:o;Oy=O[3]||0};
export const wp=(X,Y,Z)=>{const c=Math.cos(O[2]),s=Math.sin(O[2]);return[O[0]+X*c+Z*s,Y+Oy,O[1]-X*s+Z*c]};
export const pr=(n,X=0,Y=0,Z=0,ry=0,s=1)=>{const q=wp(X,Y,Z);return prop(n,q[0],q[1],q[2],ry+O[2],s)};
export const at=(n,X=0,Y=0,Z=0,ry=0,s=1)=>{const q=wp(X,Y,Z);return put(n,q[0],q[1],q[2],ry+O[2],s)};
export const px=(k,X,Y,Z,s,c,a,b,d)=>{const q=wp(X,Y,Z);Px[k].add(q[0],q[1],q[2],s,c,a,b,d)};
export const smk=(X,Y,Z,u,n,r,col,sd)=>{const q=wp(X,Y,Z);smoke(q[0],q[1],q[2],u,n,r,col,sd)};
export const cnf=(t,X,Y,Z,...a)=>{const q=wp(X,Y,Z);conf(t,q[0],q[1],q[2],...a)};
export const fir=(X,Y,Z,...a)=>{const q=wp(X,Y,Z);fire(q[0],q[1],q[2],...a)};
// camera: d distance, y look height, a angle, h camera height above the target, x look x, z look z. m: in out L R up still
export const C=(l,c,t=0)=>{let{d=7,y=1.32,a=0,h=.55,x:X=0,z:Z=0,m='in',f=42,q=1}=c,k=sm(clamp(l));
 if(m==='in')d*=lerp(1.07,.95,k);else if(m==='out')d*=lerp(.85,1.12,k);else if(m==='L'){a+=lerp(-.17,.12,k)*q}else if(m==='R'){a+=lerp(.17,-.12,k)*q}else if(m==='up'){y+=lerp(-.5,.12,k)*q;h+=lerp(.5,0,k)*q}else if(m==='down'){y+=lerp(.9,0,k)*q}else if(m==='crash')d*=lerp(1.5,.92,eout(clamp(l*3)));
 if(d<8.6)d*=lerp(1.16,1,clamp((d-6.6)/2));y=Math.max(y,.215*d);const e=wp(X+Math.sin(a)*d,y+h,Z+Math.cos(a)*d),g=wp(X,y,Z);cS0([e[0],Math.max(.12+Oy,e[1]),e[2]],g,f)};
// ---- actions -> poses
const R0=[.12,.16,.2];const s7=(t,k=1)=>Math.sin(t*7)*k;
export const ACT={
 idle:t=>({aR:[.12+.06*Math.sin(t*2),.16,.25],aL:[.12-.06*Math.sin(t*2),.16,.25]}),
 walk:t=>walk(t,1.7,.45),run:t=>run(t,2.5),panic:t=>panic(t),jump:t=>jump(t),
 wave:t=>({aR:[2.55,.45,.35+Math.sin(t*13)*.35],aL:[.15,.16,.3],y:Math.abs(Math.sin(t*6))*.03}),
 cheer:t=>({aR:[2.7+Math.sin(t*12)*.2,.5,.25],aL:[2.7-Math.sin(t*12)*.2,.5,.25],y:Math.abs(Math.sin(t*8))*.16}),
 point:t=>({aR:[1.55+.05*Math.sin(t*9),.12,.08],aL:[.15,.16,.3],lean:.05}),
 pointL:t=>({aL:[1.55+.05*Math.sin(t*9),.35,.08],aR:[.15,.16,.3],lean:.04}),
 pointUp:t=>({aR:[2.75+.06*Math.sin(t*9),.25,.08],aL:[.2,.2,.4]}),
 talk:t=>({aR:[.85+.25*Math.sin(t*6),.22,1.1+.3*Math.sin(t*7.3)],aL:[.7+.25*Math.sin(t*5.3+1),.22,1.05+.3*Math.sin(t*6.1)],hr:Math.sin(t*4)*.05}),
 hips:t=>({aR:[.1,.75,1.5,-.9],aL:[.1,.75,1.5,-.9],lean:-.03}),
 think:t=>({aR:[1.25,-.15,2.0],aL:[.7,-.25,1.35],hr:.1+Math.sin(t*2)*.04,ly:-.5,lx:.4}),
 cry:t=>({aR:[.25,.12,.3],aL:[.25,.12,.3],lean:.12,hp:.12,y:.012*Math.sin(t*22),tears:1}),
 sadW:t=>({...walk(t,1.1,.28),lean:.1,hp:.2}),
 hold:t=>({aR:[1.05,-.08,.75],aL:[1.05,-.08,.75]}),
 give:t=>({aR:[1.35,-.05,.3],aL:[1.35,-.05,.3],lean:.08}),
 hug:t=>({aR:[1.35,-.3,.75],aL:[1.35,-.3,.75],lean:.07,hr:.08*Math.sin(t*2)}),
 shrug:t=>({aR:[.55,.6,1.5],aL:[.55,.6,1.5],y:.02*Math.sin(t*5)}),
 dance:t=>({aR:[1.6+Math.sin(t*9)*1.0,.6,.7],aL:[1.6-Math.sin(t*9)*1.0,.6,.7],lR:[Math.max(0,Math.sin(t*9))*.7,Math.max(0,Math.sin(t*9))*.9],lL:[Math.max(0,-Math.sin(t*9))*.7,Math.max(0,-Math.sin(t*9))*.9],y:Math.abs(Math.sin(t*9))*.1,sway:Math.sin(t*9)*.16,hr:Math.sin(t*9)*.1}),
 clap:t=>({aR:[1.15,-.12+.18*Math.sin(t*20),.7],aL:[1.15,-.12+.18*Math.sin(t*20),.7],y:Math.abs(Math.sin(t*7))*.05}),
 up:t=>({hp:-.42,aR:[.3,.3,.3],aL:[.3,.3,.3],ly:-.7}),down:t=>({...walk(t,1.4,.32),hp:.5,ly:.8}),stareD:t=>({hp:.45,ly:.7}),
 sit:t=>({drop:-.36,lR:[1.5,1.5],lL:[1.5,1.5],aR:[.75,.05,.5],aL:[.75,.05,.5]}),
 sitF:t=>({drop:-.42,lR:[1.5,.1],lL:[1.5,.1],aR:[.55,.12,.4],aL:[.55,.12,.4]}),
 sitS:t=>({drop:-.42,lR:[1.5,.1],lL:[1.5,.1],aR:[.55,.12,.4],aL:[.55,.12,.4],hp:.3,lean:.12}),
 sleep:t=>({hp:.28,hr:.18,y:.02*Math.sin(t*2),noBlink:1}),zombie:t=>({...walk(t,.9,.25),aR:[1.4,.05,.1],aL:[1.4,.05,.1],hr:Math.sin(t*2.4)*.2,sway:Math.sin(t*2.4)*.12}),
 fly:t=>({aR:[2.8,.25,.05],aL:[1.0,.6,.2],lR:[-.3,.4+.2*Math.sin(t*8)],lL:[-.1,.3-.2*Math.sin(t*8)]}),
 float:t=>({aR:[1.6+.3*Math.sin(t*3),.9,.3],aL:[1.6-.3*Math.sin(t*3),.9,.3],lR:[.3*Math.sin(t*3),.4],lL:[-.3*Math.sin(t*3),.4],rollB:Math.sin(t*1.5)*.15}),
 push:t=>({aR:[1.45,.0,.25+.1*Math.sin(t*10)],aL:[1.45,.0,.25+.1*Math.sin(t*10)],lean:.3,lR:[.5,.3],lL:[-.4,.3]}),
 pull:t=>({aR:[1.4,.0,.4+.2*Math.sin(t*8)],aL:[1.4,.0,.4+.2*Math.sin(t*8)],lean:-.22+.06*Math.sin(t*8),lR:[.45,.1],lL:[-.2,.5]}),
 yawn:t=>({aR:[1.7,-.1,1.7],aL:[2.6,.6,.4],hp:-.15}),fear:t=>({aR:[1.15,.05,1.8],aL:[1.15,.05,1.8],y:.02*Math.sin(t*40),lean:-.06,sweat:1}),
 back:t=>({aR:[-.6,.3,1.2],aL:[-.6,.3,1.2],lean:.35,...(({lR,lL,y})=>({lR,lL,y}))(walk(t,1.5,.35))}),
 none:t=>({})};
const mixV=(a,b,k)=>{if(a==null&&b==null)return undefined;if(Array.isArray(a)||Array.isArray(b)){a=a||b.map((v,i)=>[.1,.15,.2,0][i]||0);b=b||a.map((v,i)=>[.1,.15,.2,0][i]||0);return Array.from({length:Math.max(a.length,b.length)},(_,i)=>lerp(a[i]||0,b[i]||0,k))}return lerp(a||0,b||0,k)};
export const mixP=(A,B,k)=>{if(k<=0)return A;if(k>=1)return B;const o={};for(const q of new Set([...Object.keys(A),...Object.keys(B)]))o[q]=q==='noBlink'?(k>.5?B[q]:A[q]):mixV(A[q],B[q],k);return o};
const AC={};const pa=s=>AC[s]??=s.split('>').map(p=>{const[n,k]=p.split('@');return[n,k==null?null:+k]});
const seq=(s,l,u)=>{const L=pa(s);let i=0;for(let j=1;j<L.length;j++){const k=L[j][1]??j/L.length;if(l>=k)i=j}const k0=L[i][1]??i/L.length;return[L[i][0],i?L[i-1][0]:L[i][0],i?clamp((l-k0)/.09):1]};
export const poseOf=(s,t,l)=>{const[a,b,k]=seq(s,l);return mixP(ACT[b](t),ACT[a](t),sm(k))};
export const exOf=(s,l)=>{if(typeof s!=='string')return s;const[a,b,k]=seq(s,l);return exMix(b,a,sm(k))};
const SPK={ido:'K',myr:'M',sv:'S',zk:'Z',bm:'M',bs:'S'};
// actor row: [name,x,z,ex,act,{ry,s,y,sp,x1,z1 (move to),...pose}]
export const actor=(r,t,u,l)=>{let[n,X,Z,ex='happy',act='idle',o={}]=r;if(o.fn)o={...o,...o.fn(t,u,l)};if(ex.includes&&ex.includes('singing')&&o.sp===undefined)o={...o,sp:SPK[n]};const e=o.e||(k=>k);const k=e(clamp((l-(o.k0||0))/((o.k1??1)-(o.k0||0))));if(o.x1!=null)X=lerp(X,o.x1,k);if(o.z1!=null)Z=lerp(Z,o.z1,k);let Y=o.y||0;if(o.y1!=null)Y=lerp(Y,o.y1,k);let s=o.s??1;if(o.s1!=null)s=lerp(s,o.s1,k);const ry=o.ry??-X*.09;
 if(n[0]==='#'){const g=pr(n.slice(1),X,Y,Z,ry,s);g.pose({t:t+(o.ph||0),...o});return g}
 const q=at(n,X,Y,Z,ry,s),sp=o.sp||SPK[n];const p={t:t+(q.S.seed%7)*.31,ex:exOf(ex,l),talk:sp?talk(t,sp)*.9:0,...poseOf(act,t+(q.S.seed%5)*.13,l),...Object.fromEntries(Object.entries(o).filter(([k])=>k!=='y'&&k!=='s'&&k!=='ry'))};q.pose(p);if(q.bel)q.bel.scale.setScalar(.01);if(q.mask)q.mask.visible=false;if(q.hat){q.hat.visible=!o.nohat;q.hat.position.y=q.HH/2+.15+(o.hatUp||0)}return q};
// ---- shot row: S(line, word | seconds offset array, {set,mood,a:[actors],c:camera,f:extra(t,u,l),bg,ov,fx:[[name,delay,vol]],...})
export const RST=[];let MOODN=['day'];export const cityMood=m=>MOODN=m;let RULE='';let SET0='pl';export const cityDef=o=>{RULE=o.rule;MOODN=o.mood||MOODN;SET0=o.set||SET0;(o.keys||'').split(' ').forEach(k=>KEY.add(k));if(o.tint&&city.big)city.big.material.color.set(o.tint);if(o.signCol)RC2=o.signCol;mkSign()};
let RC2='#e8203a';const tm=(li,w)=>Array.isArray(w)?(w[0]==='e'?E(String(li))+(w[1]||0):T(String(li),w[0])+w[1]):T(String(li),w)-.1;
export const S=(li,w,o)=>{const t0=typeof li==='string'&&li[0]==='='?+li.slice(1):tm(li,w);const set=o.set||SET0;const fo=typeof set==='string'?SETS[set]:set;const w_=o.w;
 for(const[n,d=0,v=1]of o.fx||[])fx(t0+.1+d,n,v);
 return shot(t0,{mood:o.mood||MOODN,foc:[fo[0],fo[3]||0,fo[1]],sh:o.sh||9,nocar:o.nocar??1,w:w_,capY:o.capY,roll:o.roll,nopunch:o.np,mem:o.mem,pre:o.pre,
 upd(t,u,l){RST.forEach(f=>f());setO(w_?(o.fr||[0,0,0]):set);city.ped.visible=!!o.ped;city.bun.visible=!(fo[1]<-25);if(o.sg!==0)city.ban.visible=true;else city.ban.visible=false;
  if(o.c)C(l,typeof o.c==='function'?o.c(t,u,l):o.c,t);if(o.bg)BG[o.bg](t,l,o);for(const r of o.a||[])actor(r,t,u,l);o.f?.(t,u,l);if(o.shake)setShake(typeof o.shake==='function'?o.shake(t,u,l):o.shake)},ov:o.ov&&((t,u,l)=>o.ov(t,u,l))})};
// people in the background: bgex / bgact change them
export const BG={folk(t,l,o){[['c4',-2.6,-3.4],['c2',-1.55,-4.4],['c5',1.5,-4.4],['c1',2.65,-3.4],['c3',0,-5.2]].forEach(([n,X,z],i)=>{if((o.a||[]).some(r=>r[0]===n))return;actor([n,X,z,o.bgex||'happy',o.bgact||'idle',{...(o.bgo||{})}],t+i*.37,0,l)})},
 cops(t,l,o){actor(['cp1',-2.3,-3.2,o.bgex||'angry',o.bgact||'hips',{}],t,0,l);actor(['cp2',2.3,-3.2,o.bgex||'angry',o.bgact||'hips',{}],t+.4,0,l)}};
// over-head label
export const over=(n,s,sz=110,col='#fff',dy=.55,o={})=>{const q=Ch[n];if(!q.g.visible)return;const v=new THREE.Vector3();q.hd.getWorldPosition(v);const k=q.g.scale.x;const p=project(v.x,v.y+(q.HH/2+dy)*k,v.z);txt(s,p[0],p[1],sz,col,o)};
export const headP=(n,dy=0)=>{const q=typeof n==='string'?Ch[n]:n;const v=new THREE.Vector3(0,dy,0);q.hd.localToWorld(v);return project(v.x,v.y,v.z)};
export const big=(s,Y=330,sz=190,col='#ffd23f',t0=0,o={})=>t=>txt(s,540,Y+Math.sin(t*3)*6,sz,col,{s:back(st(t,t0,.3))*Math.min(1,1),ex:24,exc:o.exc||'#7a2a10',lw:.14,st:'#fff',r:o.r??-.03,...o});
// ---- props: rule sign
function mkSign(){const g=new THREE.Group();const L=RULE.split('|');const hh=L.length>1?2.1:1.35;const t=ctex(1024,Math.round(1024*hh/3.7),(q,w,h)=>{q.fillStyle=RC2;q.beginPath();q.roundRect(0,0,w,h,60);q.fill();q.strokeStyle='#fff';q.lineWidth=16;q.beginPath();q.roundRect(26,26,w-52,h-52,40);q.stroke();L.forEach((s,i)=>{let sz=210;q.font=`900 ${sz}px R`;sz=Math.min(sz,sz*900/q.measureText(s).width);heb(q,s,w/2,h*(i+.5)/L.length*(L.length>1?.9:1)+(L.length>1?h*.05:0)+8,sz,'#fff')})});const m=new THREE.Mesh(new THREE.PlaneGeometry(3.7,hh),new THREE.MeshStandardMaterial({map:t,roughness:.5,emissive:'#fff',emissiveMap:t,emissiveIntensity:.25}));m.position.z=.08;g.add(m);bx(g,3.85,hh+.15,.12,'#ffffff',0,0,0,.08);for(const s of[-1,1])bx(g,.14,3,.14,'#3c4a66',s*1.3,-hh/2-1.4,-.05,.03);reg('rule',g);
 const h=new THREE.Group();h.position.set(0,5.0,-66.9);city.s.add(h);const m2=new THREE.Mesh(new THREE.PlaneGeometry(9.4,9.4*hh/3.7),m.material);m2.position.z=.1;h.add(m2);bx(h,9.7,9.4*hh/3.7+.3,.15,'#ffffff',0,0,0,.1);city.ban=h}
// golden key
const mkKey=()=>{const g=new THREE.Group(),c='#ffc72e',o={m:.75,r:.2,env:1.6,e:'#a86a00',ei:.45};mesh(g,new THREE.TorusGeometry(.3,.085,12,30),c,0,.55,0,o);mesh(g,cyl(.075,.075,.95,14),c,0,-.2,0,o);bx(g,.3,.1,.1,c,.17,-.55,0,.02,o);bx(g,.22,.1,.1,c,.13,-.36,0,.02,o);mesh(g,sph(.1),'#8a3aff',0,.55,0,{e:'#8a3aff',ei:.8});return g};reg('key',mkKey());
export const key=(t,X,Y,Z,s=1,g_=1)=>{const g=pr('key',X,Y+Math.sin(t*3)*.05,Z,t*2.6,s);if(g_)for(let i=0;i<14;i++){const a=i/14*6.283+t*1.2,r=s*(.75+.18*Math.sin(t*4+i));px('glow',X+Math.cos(a)*r,Y+Math.sin(a)*r,Z,.055*s*(1+.6*Math.sin(t*9+i*2)),i%2?'#ffe88a':'#ffffff')}return g};
// the purple door
const mkDoor=()=>{const g=new THREE.Group();const B=new Bake();const v='#7a3ae0',w='#ffd23f';for(const s of[-1,1]){B.b(.34,3.4,.5,v,s*1.15,1.7,0,.08);B.b(.42,.26,.58,w,s*1.15,.13,0,.05);B.b(.42,.2,.58,w,s*1.15,3.2,0,.05)}B.b(2.9,.42,.56,v,0,3.55,0,.1);B.b(2.2,.12,1.0,'#5a28b0',0,.06,.1,.04);B.build(g);const gl=new THREE.Mesh(new THREE.PlaneGeometry(2.0,3.3),new THREE.ShaderMaterial({uniforms:{t:{value:0},k:{value:1}},side:2,transparent:true,vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 u;uniform float t,k;void main(){vec2 p=(u-.5)*vec2(1.,1.65);float r=length(p),a=atan(p.y,p.x);float s=.5+.5*sin(a*3.+r*16.-t*5.);vec3 c=mix(vec3(.42,.1,.95),vec3(1.,.45,.95),s);c=mix(vec3(1.,.97,.8),c,smoothstep(0.,.34,r));gl_FragColor=vec4(c*k,1.);}'}));gl.position.set(0,1.75,-.06);g.add(gl);const h=new THREE.Group();h.position.set(-1,0,.02);g.add(h);bx(h,1.96,3.3,.14,'#8f4cf0',1,1.75,.05,.06);for(const y of[1.0,2.5])bx(h,1.4,1.15,.08,'#6d2fd0',1,y,.12,.05);mesh(h,sph(.13),w,1.72,1.7,.24,{m:.7,r:.2});const star=mesh(h,new THREE.CircleGeometry(.36,6),w,1,2.5,.18,{m:.5,r:.3});
 const nt=ctex(256,256,()=>{});const nm=new THREE.Mesh(new THREE.CircleGeometry(.62,40),new THREE.MeshBasicMaterial({map:nt,toneMapped:false}));nm.position.set(0,4.05,.12);g.add(nm);mesh(g,cyl(.7,.7,.16,40),w,0,4.05,.0,{m:.5,r:.3}).rotation.x=Math.PI/2;let cn=null;
 g.set=(n,k,t)=>{h.rotation.y=-k*1.9;gl.material.uniforms.t.value=t;if(cn!==n){cn=n;const q=nt.g;q.fillStyle='#2a0f5c';q.fillRect(0,0,256,256);heb(q,String(n),128,138,n>9?150:190,'#ffd23f');nt.needsUpdate=true}return g};return g};
reg('door',mkDoor());for(let i=0;i<8;i++)if(N===1||N===16)reg('door'+i,mkDoor());
export const door=(t,X,Z,ry,n,k,s=1,id='')=>{const g=pr('door'+id,X,0,Z,ry,s);g.set(n,k,t);if(k>.1)for(let i=0;i<16;i++){const u=(t*.7+rnd(i))%1;px('glow',X+(rnd(i+4)-.5)*2*s,(.3+rnd(i+9)*3)*s,Z+u*2.2*s,.09*(1-u)*k,i%2?'#e0a0ff':'#fff0a0')}return g};
// tower clock with hands (hours as a float)
{const g=new THREE.Group();const t=ctex(256,256,(q,w)=>{q.fillStyle='#ffffff';q.beginPath();q.arc(128,128,126,0,7);q.fill();q.strokeStyle='#2f6fc4';q.lineWidth=12;q.beginPath();q.arc(128,128,118,0,7);q.stroke();for(let i=1;i<=12;i++){const a=i/12*6.283;heb(q,String(i),128+Math.sin(a)*92,130-Math.cos(a)*92,34,'#1a2a4a')}});const m=new THREE.Mesh(new THREE.CircleGeometry(1.45,40),new THREE.MeshStandardMaterial({map:t,roughness:.5}));g.add(m);const h=new THREE.Group(),n=new THREE.Group();g.add(h,n);h.position.z=n.position.z=.06;bx(h,.16,.75,.05,'#1a1a2a',0,.3,0,.03);bx(n,.1,1.15,.05,'#e8203a',0,.48,.05,.03);mesh(g,sph(.12),'#1a1a2a',0,0,.1);g.set=q=>{h.rotation.z=-q/12*6.283;n.rotation.z=-(q%1)*6.283;return g};reg('clk',g)}
export const tower=(h,s=1)=>prop('clk',0,11.3,-70.0,0,s).set(h);
// ---- dogs
export const mkDog=(a='#e0a04a',w='#fff0d2',d='#a8651f',sc='#2f8df0')=>{const g=new THREE.Group();const body=new THREE.Group();g.add(body);bx(body,.46,.42,.8,a,0,.52,-.1,.15);bx(body,.36,.3,.2,w,0,.48,.26,.1);const sf=bx(body,.5,.08,.34,sc,0,.72,.24,.04);const tag=mesh(body,cyl(.07,.07,.03,18),'#ff7a1a',0,.6,.42,{m:.3});tag.rotation.x=Math.PI/2;g.tag=tag;g.legs=[];for(const z of[.2,-.38])for(const s of[-1,1]){const l=new THREE.Group();l.position.set(s*.15,.36,z);g.add(l);bx(l,.15,.34,.16,a,0,-.17,0,.05);bx(l,.17,.1,.22,w,0,-.31,.03,.04);g.legs.push(l)}
 const tl=new THREE.Group();tl.position.set(0,.66,-.48);body.add(tl);bx(tl,.12,.4,.12,a,0,.18,0,.05);bx(tl,.11,.14,.11,w,0,.4,0,.05);const hd=new THREE.Group();hd.position.set(0,.86,.3);g.add(hd);g.hd=hd;bx(hd,.66,.56,.52,a,0,.12,0,.17);bx(hd,.36,.17,.26,w,0,.0,.33,.08);const jw=new THREE.Group();jw.position.set(0,-.08,.18);hd.add(jw);bx(jw,.3,.1,.26,w,0,-.03,.12,.05);const tg=bx(jw,.16,.04,.24,'#ff7a90',0,.03,.15,.02);bx(hd,.15,.11,.09,'#241612',0,.08,.47,.035);g.ey=[];
 for(const s of[-1,1]){const e=new THREE.Group();e.position.set(s*.18,.22,.26);hd.add(e);const q=mesh(e,sph(.105,18,12),'#ffffff',0,0,0,{r:.2});q.scale.z=.42;const p=mesh(e,sph(.078,16,12),'#2a1608',0,0,.028,{r:.1});p.scale.z=.4;const h=mesh(e,sph(.024,8,6),new THREE.MeshBasicMaterial({color:'#fff'}),.026,.032,.058);const h2=mesh(e,sph(.012,8,6),new THREE.MeshBasicMaterial({color:'#fff'}),-.025,-.03,.058);const br=bx(hd,.17,.05,.05,d,s*.18,.37,.26,.02);g.ey.push({e,br,s});const er=new THREE.Group();er.position.set(s*.32,.36,0);hd.add(er);bx(er,.17,.4,.12,d,s*.05,-.15,.03,.06);g['er'+s]=er}
 g.pose=o=>{const t=o.t,pw=o.paw||0,sit=o.sit||0,ly=o.lie||0;hd.rotation.set((o.hx||0),(o.hy||0),(o.hr||0)+Math.sin(t*1.7)*.02);hd.position.y=.86-ly*.38;jw.rotation.x=.05+(o.pant||0)*(.2+.08*Math.sin(t*14))+(o.op||0)*.4+(o.lick?.35+.2*Math.sin(t*16):0);tg.position.z=.15+(o.lick?.12+.1*Math.sin(t*16):0);tl.rotation.set(-.5-(o.sad||0)*.9,0,Math.sin(t*(o.wag??1.4)*6.283)*.6);body.position.y=Math.sin(t*5)*.008-ly*.3;body.rotation.x=-sit*.55;body.position.z=-sit*.05;for(const e of g.ey){e.br.rotation.z=-(o.sad||0)*e.s*.5+(o.ang||0)*e.s*.45;e.br.position.y=.37+(o.sad||0)*.03-(o.ang||0)*.05;const c=o.cl||((t%3.1)<.12&&!o.nb?.9:0);e.e.scale.y=1-.92*c;e.e.scale.x=1+(o.wow||0)*.2}for(const s of[-1,1])g['er'+s].rotation.z=s*(.12-(o.sad||0)*.12+(o.wow||0)*.6);g.legs.forEach((l,i)=>{l.rotation.x=o.run?Math.sin(t*o.run*6.283+(i%3?3.14:0))*.8:o.fl?Math.sin(t*6+i)*.35:o.dance?Math.sin(t*9+(i%2?3.14:0))*.7:i>1?-sit*.9-ly*1.3:-ly*1.4;l.position.y=.36-(i>1?sit*.1:0)-ly*.22;l.rotation.z=0});if(o.dance){body.rotation.z=Math.sin(t*9)*.14;hd.rotation.z+=Math.sin(t*9+.5)*.25}else body.rotation.z=0;if(pw){g.legs[1].rotation.x=-2.1*pw-Math.sin(t*7)*.12*pw;g.legs[1].rotation.z=.35*pw}g.rotation.x=o.rx||0;g.rotation.z=o.rz||0;return g};
 g.stone=k=>stoneIt(g,k);return g};
reg('dog',mkDog());
// make a group look like stone (k 0/1)
const stM=new THREE.MeshStandardMaterial({color:'#a9acb6',roughness:.95});export const stoneIt=(g,k)=>{if(g._st===k)return;g._st=k;g.traverse(m=>{if(!m.isMesh)return;m._o??=m.material;if(!k){m.material=m._o;return}if(m._o.map){m._g??=Object.assign(m._o.clone(),{color:new THREE.Color('#9a9da8')});m.material=m._g}else m.material=stM})};
export const D=(X,Z,o={})=>['#dog',X,Z,0,0,{ry:-X*.2,s:1.0,wag:1.6,...o}];
// tear stream / hearts / notes / zzz overlays
export const hearts=(t,X,Y,Z,n=10,sp=1.2)=>{for(let i=0;i<n;i++){const u=(t*.45+rnd(i))%1;const p=wp(X+(rnd(i+3)-.5)*sp*1.6+Math.sin(t*2+i)*.1,Y+u*1.8,Z+.3);const q=project(...p);const s=(1-u)*52*(.6+rnd(i+7)*.7);x.save();x.translate(q[0],q[1]);x.rotate(Math.sin(t*3+i)*.25);x.globalAlpha=clamp(3*(1-u));x.fillStyle=i%2?'#ff4d7a':'#ff8fb0';x.strokeStyle='#fff';x.lineWidth=5;x.beginPath();x.moveTo(0,s*.9);x.bezierCurveTo(-s*1.5,-s*.2,-s*.7,-s*1.1,0,-s*.35);x.bezierCurveTo(s*.7,-s*1.1,s*1.5,-s*.2,0,s*.9);x.stroke();x.fill();x.restore()}};
export const zzz=(t,n)=>{const p=typeof n==='string'?headP(n,.3):n;for(let i=0;i<3;i++){const u=(t*.4+i/3)%1;x.save();x.globalAlpha=Math.sin(u*3.14);txt('z',p[0]+70+u*110,p[1]-u*230,60+u*70,'#bfe0ff',{lw:.2,r:.2});x.restore()}};
export const siren=(t,k=1,c='255,20,40')=>{const on=Math.sin(t*20)>0;x.save();x.globalAlpha=k*(on?.34:.1);const g=x.createRadialGradient(540,900,420,540,960,1200);g.addColorStop(0,`rgba(${c},0)`);g.addColorStop(1,`rgba(${c},1)`);x.fillStyle=g;x.fillRect(0,0,W,H);x.restore()};
export const dark=(k,c='0,0,0')=>{if(k>0){x.fillStyle=`rgba(${c},${k})`;x.fillRect(0,0,W,H)}};
export const rain=(t,k=1)=>{x.save();x.strokeStyle=`rgba(200,225,255,${.5*k})`;x.lineWidth=4;for(let i=0;i<70;i++){const u=(t*1.9+rnd(i))%1,X=rnd(i+9)*1200-60-u*90,Y=u*2100-100;x.beginPath();x.moveTo(X,Y);x.lineTo(X-9,Y+90);x.stroke()}x.restore()};
export const keyCount=(t,n,t0)=>{const k=back(st(t,t0,.3));if(k<=0)return;x.save();x.translate(540,300);x.scale(k,k);x.fillStyle='rgba(42,15,92,.92)';x.strokeStyle='#ffd23f';x.lineWidth=12;x.beginPath();x.roundRect(-330,-95,660,190,95);x.fill();x.stroke();txt(`\u202d${n}/16\u202c`,-60,8,130,'#ffd23f',{lw:.12});x.translate(210,0);x.rotate(-.6+Math.sin(t*4)*.08);x.strokeStyle='#ffd23f';x.lineWidth=20;x.beginPath();x.arc(0,-34,30,0,7);x.stroke();x.beginPath();x.moveTo(0,-4);x.lineTo(0,68);x.moveTo(0,60);x.lineTo(24,60);x.moveTo(0,36);x.lineTo(20,36);x.stroke();x.restore()};
// ---- arrival: number card through the door, then the rule sign. li = line of "city number N", w = first word of the rule part
const NC=['#ff5d5d','#ff9a1f','#ffd23f','#69db7c','#4dabf7','#c77dff','#ff8fd0','#3fd0b0'];
export const arrive=(li=0,w=3,o={})=>{const t0=T(String(li),0);S(li,[0,li?-.1:-.35],{set:o.set,sg:0,a:[],c:{d:8.6,y:2.05,h:.35,m:'in'},np:1,fx:[['magic',0,.7],['tada',.35,.5]],f(t,u,l){const k=ease(st(u,.05,.45));door(t,0,-1.6,0,N,k);const j=st(u,.4,.6);if(j>0){const y=Math.sin(j*3.14)*.8;actor(['ido',-.55*j,lerp(-1.4,.3,j),'grin',j<1?'cheer':'wave',{y}],t,u,l);actor(D(.8*j,lerp(-1.6,.4,j),{y:Math.sin(clamp(j*1.1-.1)*3.14)*.6,pant:1,wag:3}),t,u,l)}},ov(t,u,l){const k=back(st(u,.02,.28));txt('עיר '+N,540,250+Math.sin(t*4)*8,250,NC[N%8],{s:k,ex:30,exc:'#2a0f5c',lw:.13,st:'#fff',r:-.03})}});
 if(w<0)return;S(li,w,{set:o.set,sg:0,a:o.ra||[['cp1',-1.5,.1,'angry','point',{ry:.12}],['cp2',1.5,.1,'angry','hips',{ry:-.12}]],bg:'folk',bgex:o.bgex||'worry',c:{d:9.4,y:1.95,h:.3,m:'in'},fx:[['slam',.12],['hit',.5,.5]],f(t,u,l){const k=back(st(u,.05,.25));pr('rule',0,3.05+(1-k)*4,-.5,Math.sin(t*4)*.05*(1-l),.92);o.rf?.(t,u,l);if(u>.22&&u<.42)setShake(.1)},ov:o.rov})};
// ---- leaving: key in the hand, counter, jump into the door
export const leave=(li,w,o={})=>{const wk=o.k??w+2;S(li,w,{...(o.first||{}),c:o.c||o.first?.c||{d:5,y:1.3,m:'in'},fx:[['mystic',0,.7],...(o.first?.fx||[])]});
 S(li,wk,{set:o.set,a:[['ido',-.45,0,'wow>laugh@.3','pointUp>cheer@.35',{}],D(.85,.15,{wag:3,pant:1,s:1})],bg:'folk',bgex:'laugh',bgact:'cheer',c:{d:7.2,y:1.55,m:'in'},fx:[['tada',0,.8],['chime',.1,.7]],f(t,u,l){key(t,.05,2.85-.1*l,.3,1.15);cnf(t,0,0,-1,6,7,90)},ov(t,u){keyCount(t,N,SH.at(-1)&&T(String(li),wk)+.1)}});
 const e=TL.voiceEnd-.12;SH.push({t0:e,mood:MOODN,foc:[SETS.pl[0],0,SETS.pl[1]],sh:9,nocar:1,capY:-1,upd(t,u,l){RST.forEach(f=>f());setO(o.set||SET0);city.ped.visible=false;C(l,{d:8.4,y:1.85,m:'in'});door(t,0,-1.9,0,N+1,ease(st(u,0,.3)));const j=ease(st(u,.35,.55));actor(['ido',lerp(-.9,-.1,j),lerp(.6,-1.9,j),'laugh','run',{ry:lerp(.5,2.9,j),y:Math.sin(j*3.14)*.5}],t,u,l);if(j>=1)Ch.ido.g.visible=false;const j2=ease(st(u,.55,.55));if(j2<1)actor(D(lerp(1.0,.1,j2),lerp(.8,-1.9,j2),{ry:lerp(-.6,2.9,j2),run:2.6,y:Math.sin(j2*3.14)*.5}),t,u,l);BG.folk(t,l,{bgex:'laugh',bgact:'wave'})},ov(t,u){const k=st(u,1.0,.5);if(k>0){x.save();const g=x.createRadialGradient(540,900,0,540,900,1500*k+1);g.addColorStop(0,'#fff');g.addColorStop(.7,'#d9a0ff');g.addColorStop(1,'rgba(150,60,255,0)');x.fillStyle=g;x.fillRect(0,0,W,H);x.restore()}}});fx(e+.05,'creak',.6);fx(e+.4,'whoosh',.9);fx(e+.9,'warp',.7)};
export const TAIL=1.55;
export const finish=()=>{const END=TL.voiceEnd+TAIL;TOT.v=END;SH.sort((a,b)=>a.t0-b.t0);return END};
// crowd of little stars for night skies / space
export const stars=(t,n=60,w=14,h=16,z=-8,y=0)=>{for(let i=0;i<n;i++)px('glow',(rnd(i)-.5)*w,y+rnd(i+40)*h,z-rnd(i+80)*4,.05+.07*rnd(i+9)*(1+.7*Math.sin(t*4+i*3)),i%4?'#ffffff':'#ffe9a8')};
// rope between two local points
export const ropeInit=(n=4,c='#e8203a')=>{for(let i=0;i<n;i++)F('rope'+i,g=>{const m=mesh(g,cyl(.028,.028,1,8),c,0,.5,0);g.m=m})};
export const rope=(i,a,b)=>{const A=new THREE.Vector3(...wp(...a)),B=new THREE.Vector3(...wp(...b));const g=prop('rope'+i,A.x,A.y,A.z,0,1);const d=B.clone().sub(A);g.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.clone().normalize());g.scale.set(1,d.length(),1)};
// attach a prop to a part of a character
export const wear=(pn,n,part='hd',x_=0,y=0,z=0,s=1,rx=0,ry=0,rz=0)=>{const q=typeof n==='string'?Ch[n]:n;const g=P[pn];const p=part==='R'||part==='L'?q[part].H:q[part];p.add(g);g.position.set(x_,y,z);g.rotation.set(rx,ry,rz);g.scale.setScalar(s);g.visible=true;return g};
