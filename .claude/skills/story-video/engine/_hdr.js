// ===== בעיר הזאת – חרבות מהסלע =====
window.SIGN2='דיל סיטי';
const TOWNS=[{shirt:'#e76f51',pants:'#264653',hair:'#3b2416',hairStyle:'long',skin:'#f2c49b'},{shirt:'#8ecae6',pants:'#333',hair:'#111',skin:'#c68642'},{shirt:'#a7c957',pants:'#5e503f',hair:'#888',mustache:true,skin:'#e8c4a0'},{shirt:'#cdb4db',pants:'#22223b',hair:'#d4a373',hairStyle:'long',skin:'#f2c49b'},{shirt:'#f4a261',pants:'#1d3557',hair:'#2a1c12',skin:'#8d5524'},{shirt:'#90be6d',pants:'#333',hair:'#5b3420',beard:true,skin:'#e8c4a0'}];
const URI={q:'Casual_Male',shirt:'#2a9d8f',pants:'#264653',hair:'#3b2416',skin:'#f2c49b',brow:'#3b2416'};
const DANI={q:'Casual2_Male',shirt:'#e9c46a',pants:'#3a3f8f',hair:'#111',skin:'#d9a37a',brow:'#111'};
const FIREK={q:'Casual3_Male',shirt:'#e63946',pants:'#333',hair:'#5b3420',skin:'#f2c49b'},WATK={q:'Casual_Female',shirt:'#3a86ff',pants:'#1d3557',hair:'#5b3420',skin:'#f6d0b0'},AIRK={q:'Casual2_Female',shirt:'#f1f1f1',pants:'#8ecae6',hair:'#c9a227',skin:'#f2c49b'};
const SWC={fire:'#ff4d1a',water:'#2f8cff',air:'#e8f6ff',dark:'#2a0a3a',light:'#fff4c2'};
function kid(o,x,z,ry,s,sc=.82){const P=P0(o,x,z,ry,s);P.root.scale.setScalar(sc);return P}
function crowd(s,n,r0=5.5,r1=9){return Array.from({length:n},(_,i)=>{const a=(i/n)*Math.PI*1.5+Math.PI*1.25+(rnd(i)-.5)*.2,r=r0+rnd(i+4)*(r1-r0);const P=P0(TOWNS[i%6],Math.cos(a)*r,Math.sin(a)*r*.8+1.5,0,s);P.root.lookAt(0,0,0);P.root.rotation.x=0;P.root.rotation.z=0;return P})}
function sword(col,glow=1.6){const g=new THREE.Group();const bm=new THREE.MeshStandardMaterial({color:col,emissive:col,emissiveIntensity:glow,metalness:.6,roughness:.25});
  const b=new THREE.Mesh(new THREE.BoxGeometry(.13,1.5,.04),bm);b.position.y=.95;g.add(b);const tip=new THREE.Mesh(new THREE.ConeGeometry(.093,.25,4),bm);tip.position.y=1.82;tip.rotation.y=Math.PI/4;tip.scale.z=.35;g.add(tip);
  box(.55,.08,.12,'#c9a227',{p:[0,.18,0],parent:g,r:.02,metal:.8});const h=new THREE.Mesh(new THREE.CylinderGeometry(.05,.05,.32,10),mat('#3a2414'));h.position.y=0;g.add(h);
  const pm=new THREE.Mesh(new THREE.SphereGeometry(.07,12,8),mat('#c9a227',{metal:.8,rough:.3}));pm.position.y=-.18;g.add(pm);g.userData.bm=bm;g.traverse(m=>{if(m.isMesh)m.castShadow=true});return g}
function handSword(P,col,glow){const g=sword(col,glow);g.rotation.x=Math.PI;g.position.set(0,-.85,.05);P.arms[0].add(g);return g}
function fx(s,type){const g=new THREE.Group();s.add(g);const col=SWC[type];const ps=[];
  if(type==='fire'){for(let i=0;i<40;i++){const m=new THREE.Mesh(new THREE.IcosahedronGeometry(.09+rnd(i)*.12,0),GLOW(['#ff3b1a','#ff8a00','#ffd000'][i%3]));g.add(m);ps.push(m)}}
  else if(type==='water'){for(let i=0;i<3;i++){const t=new THREE.Mesh(new THREE.TorusGeometry(1+i*.25,.07,8,48),new THREE.MeshStandardMaterial({color:'#4cc9f0',emissive:'#1a6cff',emissiveIntensity:1.5,transparent:true,opacity:.8}));g.add(t);ps.push(t)}for(let i=0;i<24;i++){const m=new THREE.Mesh(new THREE.SphereGeometry(.07,8,6),GLOW('#7fd8ff'));g.add(m);ps.push(m)}}
  else if(type==='air'){for(let i=0;i<4;i++){const t=new THREE.Mesh(new THREE.TorusGeometry(.8+i*.3,.03,6,48,Math.PI*1.4),new THREE.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:.75}));g.add(t);ps.push(t)}}
  else if(type==='dark'){for(let i=0;i<46;i++){const m=new THREE.Mesh(new THREE.IcosahedronGeometry(.12+rnd(i)*.2,0),new THREE.MeshBasicMaterial({color:i%3?'#140018':'#5a00a0',transparent:true,opacity:.85}));g.add(m);ps.push(m)}}
  else if(type==='light'){['#ff4d4d','#ffb000','#ffe94d','#4dff88','#4dc3ff','#b84dff'].forEach((c,i)=>{const t=new THREE.Mesh(new THREE.TorusGeometry(1+i*.18,.05,8,64),GLOW(c));g.add(t);ps.push(t)})}
  const L=new THREE.PointLight(type==='dark'?'#8a2be2':type==='light'?'#fff2c0':col,type==='light'?60:22,12,1.4);L.position.y=2;g.add(L);
  g.userData.upd=(u,on=1)=>{g.visible=on>0;L.intensity=(type==='light'?60:22)*on;ps.forEach((m,i)=>{
    if(type==='fire'||type==='dark'){const k=((u*(type==='dark'?.6:1.1))+rnd(i)*1)%1;const a=rnd(i+2)*6.28+u*(type==='dark'?1.5:0);const r=(type==='dark'?1.1:.7)+rnd(i+3)*.4;m.position.set(Math.cos(a)*r*(1-k*.4),k*3.2,Math.sin(a)*r*(1-k*.4));m.scale.setScalar((1-k)*on*1.3)}
    else if(type==='water'){if(m.geometry.type==='TorusGeometry'){m.rotation.set(Math.PI/2+Math.sin(u*2+i)*.4,u*(1+i*.3),0);m.position.y=.8+i*.7;m.scale.setScalar(on)}else{const a=i/24*6.28+u*3,r=1.3;m.position.set(Math.cos(a)*r,1+Math.sin(u*4+i)*1.1+1,Math.sin(a)*r)}}
    else if(type==='air'){m.rotation.set(Math.PI/2+.3,0,u*(4+i)+i);m.position.y=.5+i*.75;m.scale.setScalar(on*(1+Math.sin(u*3+i)*.1))}
    else if(type==='light'){m.rotation.set(Math.PI/2+Math.sin(u+i)*.5,u*(1.5+i*.2),i);m.position.y=1.8;m.scale.setScalar(on*(1+Math.sin(u*3+i)*.08))}})};return g}
function blackEyes(P){const g=[];for(const sx of[-1,1]){const m=new THREE.Mesh(new THREE.SphereGeometry(.13,14,10),new THREE.MeshBasicMaterial({color:'#050008'}));m.scale.z=.4;m.position.set(sx*.2,.6,.56);m.visible=false;P.head.add(m);g.push(m)}return g}
function shake(a){cam.position.x+=Math.sin(QT*60)*a;cam.position.y+=Math.cos(QT*53)*a}
function comment(t,t0,k){if(k<=0)return;x.save();x.translate(540,1180);x.scale(k,k);x.fillStyle='#fff';x.shadowColor='rgba(0,0,0,.4)';x.shadowBlur=24;x.beginPath();x.roundRect(-430,-80,860,160,36);x.fill();x.shadowColor='transparent';
  x.fillStyle='#111';x.font='700 56px R';x.textAlign='right';x.direction='rtl';const txt=window.CTXT||'לדעתי נועם צריך...';const n=Math.floor(clamp((t-t0)/2)*txt.length);x.fillText([...txt].slice(0,n).join('')+((t*2|0)%2?'|':''),390,18);x.restore()}

const MAYA={q:'Casual2_Female',shirt:'#e63946',pants:'#333',hair:'#5b3420',skin:'#f6d0b0'};
const NIGHTT={...NIGHT,top:'#0a0f24',bot:'#1f2a4a',hemi:1.0,sunI:1.8};
function broken(s,col,x,z){const g=new THREE.Group();g.position.set(x,.05,z);s.add(g);const a=sword(col,.8);a.rotation.z=Math.PI/2;a.position.set(-.3,0,0);a.scale.set(1,.55,1);g.add(a);
  const b=new THREE.Mesh(new THREE.BoxGeometry(.13,.7,.04),new THREE.MeshStandardMaterial({color:col,emissive:col,emissiveIntensity:.5}));b.rotation.z=Math.PI/2-.4;b.position.set(.9,0,.3);g.add(b);return g}
function orbs(s,cols,n=18){return Array.from({length:n},(_,i)=>{const m=new THREE.Mesh(new THREE.SphereGeometry(.12,10,8),GLOW(cols[i%cols.length]));s.add(m);return m})}
function flow(arr,u,T,a,b,dur=1.2){arr.forEach((m,i)=>{const k=clamp((u-T-i*.05)/dur);m.visible=k>0&&k<1;const e=ease(k);m.position.set(lerp(a[0],b[0],e)+Math.sin(k*9+i)*.4*(1-k),lerp(a[1],b[1],e)+Math.sin(k*Math.PI)*1.5,lerp(a[2],b[2],e)+Math.cos(k*7+i)*.4*(1-k))})}
function crack(sw){const m=new THREE.Mesh(new THREE.BoxGeometry(.02,.5,.05),new THREE.MeshBasicMaterial({color:'#222'}));m.position.set(.02,1.1,0);m.rotation.z=.35;m.visible=false;sw.add(m);return m}
function torches(s,n=10,R=8){for(let i=0;i<n;i++){const a=i/n*Math.PI*2;const x_=Math.cos(a)*R,z_=Math.sin(a)*R;box(.12,2,.12,'#5a3a1b',{p:[x_,1,z_]});const f=new THREE.Mesh(new THREE.IcosahedronGeometry(.22,0),GLOW('#ff9a1a'));f.position.set(x_,2.15,z_);s.add(f);if(i%3==0){const L=new THREE.PointLight('#ff9a3a',8,9,1.5);L.position.set(x_,2.6,z_);s.add(L)}}}

const NOAM={q:'Casual_Male',shirt:'#3a86ff',pants:'#22223b',hair:'#2b1d14',skin:'#f2c49b',brow:'#2b1d14'};
const ITAI={q:'Casual2_Male',shirt:'#f77f00',pants:'#3d405b',hair:'#6b3e1f',skin:'#e0ac80',brow:'#6b3e1f'};
const NT={...NIGHT,top:'#070b1c',bot:'#1c2648',hemi:1.0,sunI:1.6};
