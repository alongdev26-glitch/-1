// ===== cast (blocky) =====
const YOAV={shirt:'#2f7d3b',pants:'#4a4d52',shorts:1,shoes:'#3fae4a',hair:'#4a2c17',hairStyle:'messy',skin:'#f2c49b',brow:'#3b2412',iris:'#6b3e1e'};
const YOSSI={shirt:'#f2c230',pants:'#26306e',shoes:'#ff4d4d',hair:'#141414',hairStyle:'spiky',skin:'#d9a37a',brow:'#111',belt:'#1d3557'};
const NOA={shirt:'#ff70a6',pants:'#5a2d82',shoes:'#7b2cbf',hair:'#e0b43a',hairStyle:'long',bow:'#ff70a6',skin:'#f6d0b0',brow:'#9c7a20',iris:'#2a6fdb',belt:'#ffd6e8'};
const RON={shirt:'#d62828',pants:'#1c1c1c',shoes:'#111',hair:'#111',hairStyle:'buzz',skin:'#c98d63',brow:'#111',gloves:'#111',belt:'#ffd93b'};
const YMOM={shirt:'#c77dff',pants:'#264653',hair:'#4a2c1a',hairStyle:'long',skin:'#e9b993',brow:'#3a2414',adult:1};
const YDAD={shirt:'#457b9d',pants:'#2b2d42',hair:'#3a2414',hairStyle:'short',skin:'#e9b993',brow:'#3a2414',adult:1,beard:1};
const THINK={shirt:'#1b1b24',pants:'#1b1b24',shoes:'#111',hair:'#b9b4c9',hairStyle:'swept',skin:'#cfc3d6',brow:'#4a4458',iris:'#9b2cff',adult:1,longSleeve:1,gloves:'#2a2a35'};
function yoav(x_,z_,ry,s){const P=kid(YOAV,x_,z_,ry,s);const T=P.T;
  const OR=mat('#f08a24',{rough:.8}),OD='#d8731a';const bp=new THREE.Group();T.add(bp);P.bp=bp;bp.position.set(0,.02,-P.TD/2-.19);
  const bb=new THREE.Mesh(new THREE.BoxGeometry(.8,.88,.36),OR);bb.castShadow=true;bp.add(bb);box(.6,.34,.12,OD,{parent:bp,p:[0,-.2,-.22]});
  for(const sd of[-1,1]){box(.12,P.TH+.02,.05,OD,{parent:bp,p:[sd*.3,0,P.TD+.39]});box(.12,.05,P.TD+.4,OD,{parent:bp,p:[sd*.3,P.TH/2,P.TD/2+.2]})}
  box(.14,.12,.07,'#d9d9d9',{parent:bp,p:[-.3,.2,P.TD+.42]});// tape on strap
  bDecal(P,D_BOLT('#fff'),.36,.06);
  const W=P.B.LowerArmL;const wt=new THREE.Mesh(new THREE.BoxGeometry(.42,.13,.44),new THREE.MeshStandardMaterial({color:'#151515',roughness:.5}));W.add(wt);wt.position.set(0,-.2,0);
  const sc=new THREE.Mesh(new THREE.BoxGeometry(.2,.09,.04),new THREE.MeshStandardMaterial({color:'#4cc9f0',emissive:'#4cc9f0',emissiveIntensity:.6}));sc.position.set(0,0,.23);wt.add(sc);P.watch=wt;P.wscreen=sc;
  return P}
function league(s){const Y=kid(YOSSI,-1.8,-24.6,0,s);cape(Y,'#1d3557');emblem(Y,D_BOLT('#26306e'));const N=kid(NOA,1.8,-24.6,0,s);cape(N,'#7b2cbf');emblem(N,D_STAR('#fff'));const R=kid(RON,0,-25,0,s,.95);cape(R,'#111');emblem(R,D_DUMB('#ffd93b'));return {Y,N,R}}
function thinker(s,x_,y_,z_,ry=0){const P=kid(THINK,x_,z_,ry,s,1.02);P.root.position.y=y_;cape(P,'#5b2a86');
  const em=emblem(P,D_PENT('#ff4fd8'));em.material.emissive=new THREE.Color('#ff4fd8');em.material.emissiveMap=em.material.map;em.material.emissiveIntensity=1;
  const hc=P.HS/2+.02;const br=new THREE.Mesh(new THREE.BoxGeometry(P.HS+.14,.1,P.HS+.14),new THREE.MeshStandardMaterial({color:'#e0aaff',emissive:'#c77dff',emissiveIntensity:.8,transparent:true,opacity:.75,roughness:.2}));br.position.set(0,hc+.12,0);P.head.add(br);
  const ring=new THREE.Mesh(new THREE.TorusGeometry(1.5,.04,8,48),GLOW('#e040fb'));ring.rotation.x=Math.PI/2;ring.position.y=.4;P.root.add(ring);
  const L=new THREE.PointLight('#c77dff',2.5,9,1.5);L.position.set(0,3.4,1.2);P.root.add(L);
  const rk=[0,1,2,3,4,5].map(i=>{const m=new THREE.Mesh(new THREE.BoxGeometry(.3+rnd(i)*.2,.3+rnd(i+1)*.2,.3+rnd(i+2)*.2),mat('#6c5b7b'));s.add(m);return m});
  P.upd=t=>{br.material.emissiveIntensity=.8+Math.sin(t*6)*.4;br.rotation.y=Math.sin(t*2)*.05;ring.rotation.z=t*1.5;ring.scale.setScalar(1+Math.sin(t*3)*.06);L.intensity=2.5+Math.sin(t*8)*1;
    rk.forEach((m,i)=>{const a=t*.9+i*1.05;m.position.set(P.root.position.x+Math.cos(a)*2.2,P.root.position.y+1.6+Math.sin(a*1.3+i)*.5,P.root.position.z+Math.sin(a)*2.2);m.rotation.set(t+i,t*1.3,i)})};
  P.br=br;return P}
