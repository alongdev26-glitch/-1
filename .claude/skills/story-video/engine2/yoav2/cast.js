import {makeChar,bx,mesh,THREE,ctex,M,clamp} from './ch.js';
export const SP={
yoav:{kid:1,seed:3,skin:'#f2c49b',hair:'#38261a',hairStyle:'messy',shirt:'#2f8a40',short:1,pants:'#4a4d52',shorts:1,shoes:'#3fae4a',freckles:1,iris:'#4d2a14',iris2:'#a8693a',browC:'#3b2412'},
yossi:{kid:1,seed:5,skin:'#d9a37a',hair:'#181412',hairStyle:'spiky',shirt:'#f2c230',short:1,pants:'#26306e',shoes:'#ff4d4d'},
noa:{kid:1,seed:7,skin:'#f6d0b0',hair:'#e0b43a',hairStyle:'long',shirt:'#ff70a6',short:1,pants:'#5a2d82',shoes:'#7b2cbf',lash:1,iris:'#1f55b8',iris2:'#6fb0ff',browC:'#9c7a20',band:'#ffd6e8'},
ron:{kid:1,seed:9,skin:'#c98d63',hair:'#141414',hairStyle:'buzz',shirt:'#d62828',pants:'#1c1c22',shoes:'#111111',band:'#ffd93b',tw:.76,browW:1.3},
ymom:{seed:11,skin:'#e9b993',hair:'#4a2c1a',hairStyle:'long',shirt:'#c77dff',pants:'#264653',short:1,lash:1,tw:.68,noseW:.13,noseH:.12},
vil:{seed:13,skin:'#cda4ee',hair:'#efe4ff',hairStyle:'side',browC:'#7a3fae',browW:1.4,shirt:'#1b1228',pants:'#1b1228',shoes:'#0d0914',iris:'#b0128a',iris2:'#ff7be0',tw:.8,noseW:.15,cuff:'#ff4fd8',collar:'#3a1f5c'},
vilp:{seed:13,skin:'#efc6a6',hair:'#e9e4f2',hairStyle:'side',browC:'#a59ab8',browW:1.2,shirt:'#4f9ae6',pants:'#4f9ae6',shoes:'#ff9ec4',iris:'#3c5a8a',iris2:'#8fb8e8',tw:.8,noseW:.15,buttons:1,collar:'#ffffff'},
shkn:{seed:17,skin:'#eab58d',hair:'#c9c9d2',hairStyle:'bald',must:'#c9c9d2',browC:'#b5b5c0',shirt:'#ff9d3c',short:1,buttons:1,pants:'#6b5a48',wrinkles:1,belly:1,glasses:'#5a3a22'},
c1:{kid:1,seed:21,skin:'#f6cba6',hair:'#e8b04a',hairStyle:'pony',shirt:'#ff8fb1',pants:'#5a4fcf',short:1,lash:1},
c2:{kid:1,seed:23,skin:'#a86b42',hair:'#1a1210',hairStyle:'short',shirt:'#ff8a1f',pants:'#2a3b4d',short:1},
c3:{seed:25,skin:'#f0bd95',hair:'#5a3a20',hairStyle:'side',shirt:'#2aa86a',pants:'#38405a',short:1},
c4:{seed:27,skin:'#e6ab7e',hair:'#2a1a14',hairStyle:'long',shirt:'#ffc22e',pants:'#3a6a9a',short:1,lash:1},
c5:{kid:1,seed:29,skin:'#efb68c',hair:'#6b3d1f',hairStyle:'bigcurls',shirt:'#6fd0ff',pants:'#c2456b',short:1,lash:1}};
const decal=(C,fn,w,x,y,z)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,w),new THREE.MeshStandardMaterial({map:ctex(256,256,fn),transparent:true,roughness:.6,polygonOffset:true,polygonOffsetFactor:-2}));m.position.set(x,y,z);C.T.add(m);return m};
const BOLT=[[150,14],[58,140],[118,140],[92,242],[200,104],[136,104],[172,14]];
const poly=(g,P,c)=>{g.fillStyle=c;g.beginPath();P.forEach((p,i)=>g[i?'lineTo':'moveTo'](...p));g.closePath();g.fill()};
const cape=(C,col)=>{const T=C.T,q=new THREE.Group();q.position.set(0,C.TH-.06,-.26);T.add(q);bx(q,.62,.34,.05,col,0,-.16,0,.02);const q2=new THREE.Group();q2.position.y=-.32;q.add(q2);bx(q2,.76,.62,.05,col,0,-.28,0,.03);bx(T,.66,.1,.5,col,0,C.TH-.04,0,.05);const p0=C.pose;C.pose=p=>{p0(p);const t=p.t||0;q.rotation.x=.18+Math.sin(t*4)*.06;q2.rotation.x=.12+Math.sin(t*4-1)*.12;return C}};
function extra(n,C){const T=C.T,TH=C.TH;
 if(n==='yoav'){const o='#f0801f';bx(T,.54,.56,.26,o,0,TH*.5,-.34,.1);bx(T,.4,.26,.1,'#d96a10',0,TH*.36,-.5,.05);bx(T,.2,.07,.08,'#c45a08',0,TH+.02,-.3,.03);for(const s of[-1,1]){bx(T,.1,TH*.96,.05,o,s*.2,TH*.5,.215,.02);bx(T,.1,.06,.42,o,s*.2,TH-.0,0,.025)}bx(T,.115,.07,.06,'#d9dde2',-.2,TH*.42,.22,.02);
  decal(C,g=>{poly(g,BOLT,'#ffffff');g.strokeStyle='#cfd6cf';g.lineWidth=5;g.setLineDash([12,9]);g.beginPath();BOLT.forEach((p,i)=>g[i?'lineTo':'moveTo'](...p));g.closePath();g.stroke()},.25,0,TH*.55,.225);
  const al=TH*.44+.05;bx(C.L.El,.225,.085,.225,'#17171c',0,-al+.05,0,.03);bx(C.L.El,.13,.12,.05,'#17171c',0,-al+.05,.115,.02);const sc=bx(C.L.El,.09,.08,.02,M('#7fe3ff',{e:'#4fd0ff',ei:.8}),0,-al+.05,.145,.01)}
 if(n==='yossi'){cape(C,'#1d3557');decal(C,g=>poly(g,BOLT,'#26306e'),.26,0,TH*.56,.215)}
 if(n==='noa'){cape(C,'#7b2cbf');decal(C,g=>{const P=[];for(let i=0;i<10;i++){const a=i*Math.PI/5,r=i%2?48:112;P.push([128+Math.sin(a)*r,128-Math.cos(a)*r])}poly(g,P,'#fff')},.24,0,TH*.76,.215)}
 if(n==='ron'){cape(C,'#111116');decal(C,g=>{g.fillStyle='#ffd93b';g.fillRect(70,112,116,32);for(const q of[62,166])g.fillRect(q,52,28,152);for(const q of[34,196])g.fillRect(q,78,26,100);g.fillRect(16,118,224,20)},.28,0,TH*.76,.215)}
 if(n==='vil'){C.gemS=new THREE.Group();C.gemS.position.set(0,TH*.62,.25);T.add(C.gemS);const r=mesh(C.gemS,new THREE.TorusGeometry(.13,.025,8,5),'#ff9aea',0,0,0,{m:.6,r:.3});r.rotation.z=.314;bx(T,.84,1.05,.05,'#2a1740',0,TH*.05,-.3,.02)}
 if(n==='vilp'){for(let i=0;i<5;i++)bx(T,.815,.045,.475,'#ffffff',0,.14+i*.13,0,.02);for(const L of C.legs){for(const s of[-1,1])bx(L.K,.06,.17,.05,'#ff9ec4',s*.07,-.17,.12,.02);bx(L.L,.31,.04,.33,'#ffffff',0,-.18,0,.015)}for(const A of C.arms)bx(A.A,.225,.05,.225,'#ffffff',0,-.2,0,.02);
  const h=new THREE.Group();h.position.set(0,.4,-.02);C.hd.add(h);bx(h,.97,.13,.83,'#ffffff',0,.02,0,.06);bx(h,.8,.26,.66,'#2f6fc8',0,.18,0,.12);bx(h,.52,.24,.44,'#4f9ae6',.14,.38,0,.1);bx(h,.3,.22,.26,'#2f6fc8',.36,.46,.02,.08);mesh(h,new THREE.SphereGeometry(.12,14,12),'#ffffff',.55,.4,.06)}
 C.g.traverse(m=>{if(m.isMesh)m.frustumCulled=false});return C}
export const mk=()=>Object.fromEntries(Object.entries(SP).map(([k,v])=>[k,extra(k,makeChar(v))]));
