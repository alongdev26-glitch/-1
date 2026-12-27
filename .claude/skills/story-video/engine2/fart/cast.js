import {makeChar,bx,mesh,THREE,ctex,M,clamp} from './ch.js';
export const SP={
ido:{kid:1,seed:51,skin:'#f6c79c',hair:'#6b3f1f',hairStyle:'buzz',shirt:'#2f8df0',short:1,pants:'#2b2f42',shoes:'#ffffff',socks:['#ffffff','#ffffff'],iris:'#3f2716',iris2:'#a86a34',browC:'#5a3216',freckles:1},
sv:{seed:53,skin:'#f0c4a0',hair:'#f2f2f6',hairStyle:'bun',browC:'#c9c9d2',shirt:'#8a54d6',pants:'#5f3aa0',shoes:'#4a2d78',wrinkles:1,lash:1,glasses:'#3a2a4a',collar:'#ffffff',iris:'#3a5a7a',iris2:'#8fc4f0',tw:.78,earring:'#ffd23f'},
myr:{seed:55,skin:'#eeb48c',hair:'#8d8f9a',hairStyle:'side',browC:'#6d6f7a',must:'#a3a5b2',jacket:'#2a2350',shirt:'#ffffff',pants:'#1d1938',shoes:'#111118',belly:1,tw:.9,iris:'#3a2a1a',iris2:'#9a7040'},
cp1:{seed:57,skin:'#dca273',hair:'#241a14',hairStyle:'short',cap:'#1f3f8f',shirt:'#3b67c4',badge:1,pants:'#1a2547',shoes:'#111118',tw:.84,iris:'#3a2413',iris2:'#8a5a2a'},
cp2:{seed:59,skin:'#a86b42',hair:'#15100e',hairStyle:'short',cap:'#1f3f8f',shirt:'#3b67c4',badge:1,pants:'#1a2547',shoes:'#111118',tw:.76,iris:'#2a1a10',iris2:'#7a4a22'},
c1:{kid:1,seed:21,skin:'#f6cba6',hair:'#e8b04a',hairStyle:'pony',shirt:'#ff8fb1',pants:'#5a4fcf',short:1,lash:1},
c2:{kid:1,seed:23,skin:'#a86b42',hair:'#1a1210',hairStyle:'short',shirt:'#ff8a1f',pants:'#2a3b4d',short:1},
c3:{seed:25,skin:'#f0bd95',hair:'#5a3a20',hairStyle:'side',shirt:'#2aa86a',pants:'#38405a',short:1},
c4:{seed:27,skin:'#e6ab7e',hair:'#2a1a14',hairStyle:'long',shirt:'#ffc22e',pants:'#3a6a9a',short:1,lash:1},
c5:{kid:1,seed:29,skin:'#efb68c',hair:'#6b3d1f',hairStyle:'bigcurls',shirt:'#6fd0ff',pants:'#c2456b',short:1,lash:1}};
function extra(n,C){const T=C.T,TH=C.TH,hd=C.hd,hg=C.hg,hh=C.HH/2,hz=C.HD/2;
 if(n==='ido'){// orange cap, white paw on the shirt, a belly that can inflate
  const o='#ff7a1a';bx(hg,C.HW*1.13,.34,C.HD*1.1,o,0,hh+.06,-.03,.15);bx(hg,C.HW*1.12,.2,C.HD*1.1,'#f06a0c',0,hh-.05,-.025,.05);bx(hg,C.HW*.86,.07,.36,'#ff8f3a',0,hh-.09,hz+.15,.035);mesh(hg,new THREE.SphereGeometry(.05,12,8),'#d95c08',0,hh+.24,-.03);
  const P=par=>{const g=new THREE.Group();par.add(g);const q=(r,x,y,sy=1)=>{const m=mesh(g,new THREE.SphereGeometry(r,14,10),'#ffffff',x,y,0);m.scale.set(1,sy,.25)};q(.075,0,-.03,.85);for(const[x,y]of[[-.085,.045],[-.032,.09],[.032,.09],[.085,.045]])q(.032,x,y,1.2);return g};
  P(hg).position.set(0,hh+.09,hz+.03);P(T).position.set(0,TH*.62,.215);
  const b=new THREE.Group();b.position.set(0,TH*.36,.1);T.add(b);const m=mesh(b,new THREE.SphereGeometry(.36,28,20),'#2f8df0',0,0,0);m.scale.set(1,.85,.8);C.bel=b;b.scale.setScalar(.01)}
 if(n==='sv'){bx(T,.6,.56,.05,'#ffffff',0,.24,.245,.05);bx(T,.8,.09,.5,'#ffffff',0,.42,0,.04);bx(T,.24,.16,.03,'#ffb3d0',0,.2,.28,.03)}
 if(n==='myr'){const q=new THREE.Group();T.add(q);q.position.set(0,TH*.52,.43);q.rotation.z=.85;q.rotation.x=.0;bx(q,.98,.17,.03,'#ffd23f',0,0,0,.012);
  const h=new THREE.Group();hd.add(h);h.position.set(0,hh+.15,0);C.hat=h;mesh(h,new THREE.CylinderGeometry(.62,.62,.07,32),'#1d1838',0,0,0);mesh(h,new THREE.CylinderGeometry(.42,.4,.62,32),'#2a2350',0,.32,0);mesh(h,new THREE.CylinderGeometry(.415,.41,.13,32),'#ffd23f',0,.12,0,{m:.4,r:.3})}
 if(n==='cp1'||n==='cp2'){// gas mask: rubber face piece and two filters; C.mk(k): 0 = on, 1 = pushed up on the cap
  const m=new THREE.Group();hd.add(m);bx(m,.62,.36,.16,'#3a4038',0,0,.02,.1);mesh(m,new THREE.CylinderGeometry(.12,.14,.16,20),'#23271f',0,-.02,.14).rotation.x=Math.PI/2;for(const s of[-1,1]){const f=mesh(m,new THREE.CylinderGeometry(.13,.13,.18,20),'#8fae3a',s*.3,-.07,.1);f.rotation.set(Math.PI/2,0,-s*.5);const g=mesh(m,new THREE.CylinderGeometry(.09,.09,.02,18),'#4a5a20',s*.345,-.07,.19);g.rotation.set(Math.PI/2,0,-s*.5)}for(const s of[-1,1])bx(m,.06,.07,.5,'#23271f',s*.46,.05,-.2,.02);C.mk=k=>{m.position.set(0,-.2+.72*k,hz+.06+.1*k);m.rotation.x=-.5*k};C.mk(0)}
 C.g.traverse(m=>{if(m.isMesh)m.frustumCulled=false});return C}
export const mk=()=>Object.fromEntries(Object.entries(SP).map(([k,v])=>[k,extra(k,makeChar(v))]));
