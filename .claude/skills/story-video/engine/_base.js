
// ================= helpers =================
const LI=await fetch('lines.json').then(r=>r.json());WORDS=await fetch('words.json').then(r=>r.json());
const WT=(li,wi=0)=>WORDS[LI[li][0]+wi].start;
const WE=(li,wi)=>WORDS[LI[li][0]+wi].end;
const SPEC=[];function S(at,o){if(o.upd){const u0=o.upd;o.upd=function(t){window.CAMK=this.camk??1.3;return u0.call(this,t)}}o.at=at;SPEC.push(o);SH.push(o);return o}
function layout(){SPEC.forEach(o=>{o.t0=o.at==='0'?0:typeof o.at==='number'?o.at:WT(o.at[0],o.at[1]||0)-.06});SPEC.forEach((o,i)=>{o.t1=i<SPEC.length-1?SPEC[i+1].t0:999});DUR=WORDS[WORDS.length-1].end+3.6;SPEC[SPEC.length-1].t1=DUR+1;window.DUR=DUR}
function bubble(X,Y,w,h,text,size=48,tail=1,k=1,col='#fff',tc='#111'){if(k<=0)return;x.save();x.translate(X,Y);x.scale(k,k);x.shadowColor='rgba(0,0,0,.35)';x.shadowBlur=24;x.shadowOffsetY=8;
  x.fillStyle=col;x.beginPath();x.roundRect(-w/2,-h/2,w,h,32);x.fill();if(tail){x.beginPath();x.moveTo(-30*tail,h/2-4);x.lineTo(-70*tail,h/2+60);x.lineTo(10*tail,h/2-4);x.fill()}x.shadowColor='transparent';
  x.fillStyle=tc;x.font=`700 ${size}px R`;x.textAlign='center';x.textBaseline='middle';x.direction='rtl';x.fillText(text,0,3);x.restore()}
const pop=(t,t0,t1=999)=>t<t0||t>t1?0:t>t1-.15?1-(t-(t1-.15))/.15:back(clamp((t-t0)/.3));
function bigText(t,t0,s,X,Y,sz,fill='#ffd93b',st='#000',rot=-.05){if(t<t0)return;const k=back(clamp((t-t0)/.3));x.save();x.translate(X,Y);x.scale(k,k);x.rotate(rot);x.font=`700 ${sz}px R`;x.textAlign='center';x.direction='rtl';x.lineJoin='round';x.lineWidth=sz*.2;x.strokeStyle=st;x.strokeText(s,0,0);x.fillStyle=fill;x.fillText(s,0,0);x.restore()}
function poof(t,t0,X,Y,sc=1){const d=t-t0;if(d<0||d>.8)return;for(let i=0;i<14;i++){const a=rnd(i+t0)*6.28,r=(60+rnd(i*3)*160)*eout(d/.8)*sc;x.globalAlpha=1-d/.8;x.fillStyle=i%3?'#f1f1f1':'#c9c9d6';x.beginPath();x.arc(X+Math.cos(a)*r,Y+Math.sin(a)*r*.8,(50+rnd(i*7)*40)*sc*(1-d/1.2),0,7);x.fill()}
  x.globalAlpha=1;if(d<.15){x.fillStyle=`rgba(255,255,255,${1-d/.15})`;x.beginPath();x.arc(X,Y,120*sc,0,7);x.fill()}}
function noShadow(o){o.traverse(m=>{if(m.isMesh)m.castShadow=false})}
function vign(col,a){const g=x.createRadialGradient(540,960,380,540,960,1200);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,col.replace('A',a));x.fillStyle=g;x.fillRect(0,0,W,H)}
// ===== Quaternius characters adapter =====
const {GLTFLoader}=await import('three/addons/loaders/GLTFLoader.js');const SKU=await import('three/addons/utils/SkeletonUtils.js');
const QN=['OldClassy_Male','Casual_Male','Casual2_Male','Casual3_Male','BlueSoldier_Male','Suit_Male','Casual_Female','Casual2_Female','Doctor_Male_Old','Worker_Male','Casual_Bald'];
const QG={};await Promise.all(QN.map(async n=>{QG[n]=await new GLTFLoader().loadAsync('q/'+n+'.gltf')}));
window.QT=0;let QSEED=0;
function pickQ(o){if(o.q)return o.q;if(o.tie)return 'Suit_Male';if(o.cap)return 'BlueSoldier_Male';if(o.hairStyle==='long')return (QSEED%2)?'Casual2_Female':'Casual_Female';if(o.mustache)return 'Doctor_Male_Old';if(o.beard)return 'Worker_Male';return ['Casual_Male','Casual2_Male','Casual3_Male'][QSEED%3]}
const P0=(o,px,pz,ry=0,s)=>{const P=makeQ(o);P.root.position.set(px,0,pz);P.root.rotation.y=ry;P._p0=P.root.position.clone();s.add(P.root);return P};
function makeQ0(o={}){QSEED++;const name=pickQ(o),G=QG[name];const sc=SKU.clone(G.scene);const root=new THREE.Group(),body=new THREE.Group();root.add(body);body.add(sc);
  const recol={Skin:o.skin,Shirt:o.shirt,Main:o.shirt,Pants:o.pants,Hair:o.hair,...(o.recol||{})};const seed=QSEED;
  const eyes=[];sc.traverse(m=>{if(m.isMesh){m.castShadow=true;m.receiveShadow=true;m.frustumCulled=false;m.material=m.material.clone();const c=recol[m.material.name];if(c)m.material.color.set(c);m.material.roughness=.75;if(m.material.name==='Face')eyes.push(m)}});
  eyes.forEach(m=>m.visible=false);
  const B={};sc.traverse(b=>{if(b.isBone)B[b.name]=b});
  const mx=new THREE.AnimationMixer(sc);const A={};G.animations.forEach(a=>A[a.name]=mx.clipAction(a));let cur=null;
  const play=(n,t)=>{const a=A[n]||A.Idle;if(cur!==a){if(cur)cur.stop();a.play();cur=a}mx.setTime(t)};
  play('Idle',0);sc.updateMatrixWorld(true);
  // head group at neck, model axes
  const head=new THREE.Group();head.position.set(0,1.984,.05);body.add(head);body.updateMatrixWorld(true);B.Head.attach(head);
  const fc=document.createElement('canvas');fc.width=fc.height=512;const fg=fc.getContext('2d');const ftex=new THREE.CanvasTexture(fc);ftex.colorSpace=THREE.SRGBColorSpace;ftex.anisotropy=8;
  const face=new THREE.Mesh(new THREE.PlaneGeometry(.98,.98),new THREE.MeshStandardMaterial({map:ftex,transparent:true,roughness:.5,polygonOffset:true,polygonOffsetFactor:-2,depthWrite:false}));face.position.set(0,.5,.548);head.add(face);
  let last='';const base={skin:o.skin||'#f2c49b',iris:o.iris,brow:o.brow||'#3a2a1e'};face.userData.set=st=>{const k=JSON.stringify(st);if(k===last)return;last=k;drawFace2(fg,{...base,...st});ftex.needsUpdate=true};
  // arms: group whose (0,-.85,0) is at the fist
  const arms=['FistR','FistL'].map(bn=>{const g=new THREE.Group();const fw=B[bn].getWorldPosition(new THREE.Vector3());body.worldToLocal(fw);g.position.set(fw.x,fw.y+.85,fw.z);body.add(g);body.updateMatrixWorld(true);B[bn].attach(g);return g});
  const legs=[new THREE.Group(),new THREE.Group()];
  const _a=new THREE.Vector3(),_b=new THREE.Vector3(),_d=new THREE.Vector3(),_q=new THREE.Quaternion(),_qp=new THREE.Quaternion(),_qr=new THREE.Quaternion(),_qw=new THREE.Quaternion();
  function aim(side,a,az,sg){if(a==null)return;az=az||0;if(a<.6&&Math.abs(az)<.2)return;const U=B['UpperArm'+side],L=B['LowerArm'+side];
    const zz=sg>0?az+.08:-az-.08;_d.set(-sg*0+Math.sin(zz),-Math.cos(zz)*Math.cos(a),Math.cos(zz)*Math.sin(a)).normalize();
    body.getWorldQuaternion(_qr);_d.applyQuaternion(_qr);
    U.getWorldPosition(_a);L.getWorldPosition(_b);_b.sub(_a).normalize();
    _q.setFromUnitVectors(_b,_d);U.getWorldQuaternion(_qw);_qw.premultiply(_q);U.parent.getWorldQuaternion(_qp);U.quaternion.copy(_qp.invert().multiply(_qw));
    L.quaternion.slerp(new THREE.Quaternion(),.7);U.updateMatrixWorld(true)}
  const P={root,body,head,arms,legs,torso:body,face,q:name,B,
    pose(p={}){const w=p.walk;let n='Idle',tm=(window.QT+seed*.37);
      if(w!=null){n='Walk';const D=A.Walk.getClip().duration,ST=2.16;const mv=P._p0?Math.hypot(root.position.x-P._p0.x,root.position.z-P._p0.z):0;let ph;
        if(mv>1e-3){ph=mv/(ST*root.scale.x)}else{ph=w/(2*Math.PI);if(P.auto!==false)body.position.z=ph*ST*(P.spd??1)}
        tm=((ph%1)+1)%1*D}
      else if(p.anim){n=p.anim;tm=p.at??tm;if(p.hold&&A[n])tm=Math.min(tm,A[n].getClip().duration-.03)}
      else if(p.expr==='sad'&&p.slump)n='Defeat';
      else if(p.expr==='laugh'&&(p.armR||0)>.5&&!p.noV)n='Victory';
      play(n,tm);
      body.position.y=p.bob||0;body.rotation.z=p.lean||0;
      B.Head.rotation.y+=p.yaw||0;B.Head.rotation.x+=-(p.pitch||0)*.8;B.Head.rotation.z+=p.roll||0;
      if(!p.anim){sc.updateMatrixWorld(true);aim('R',p.armR,p.armRz,1);aim('L',p.armL,p.armLz,-1)}
      if(P.sign){const hp=B.FistR.getWorldPosition(new THREE.Vector3());root.worldToLocal(hp);P.sign.position.set(hp.x+.62,hp.y-3.0,hp.z-.3)}
      face.userData.set({expr:p.expr,talk:+(p.talk||0).toFixed(2),blink:!!p.blink,wink:!!p.wink,look:p.look})}};
  P.pose({});return P}

const COLS=['#e63946','#2a9d8f','#e9c46a','#f4a261','#8338ec','#3a86ff','#80b918','#ff006e','#fb8500','#90e0ef'];
const SKINS=['#f2c49b','#d9a37a','#f6d0b0','#c68642','#8d5524','#f3cfae'];
const HAIRS=['#2a1c12','#111','#6b3e26','#c9a227','#5b3420','#888'];
const rp=i=>({shirt:COLS[i%10],pants:['#264653','#2b2d42','#3d405b','#1d3557'][i%4],hair:HAIRS[(i*7)%6],skin:SKINS[(i*5)%6],hairStyle:i%3===1?'long':'short',mustache:i%7===3});
const UNC={shirt:'#7b2cbf',pants:'#2b2d42',hair:'#3a2a1e',mustache:true,skin:'#e8b48a'};
const NEIGH={shirt:'#ff70a6',pants:'#3d405b',hair:'#888',hairStyle:'long',skin:'#f3cfae'};
const MOM={shirt:'#e76f51',pants:'#264653',hair:'#5b3420',hairStyle:'long',skin:'#f2c49b'},DAD={shirt:'#2a9d8f',pants:'#2b2d42',hair:'#111',skin:'#f2c49b'},SIS={shirt:'#ffafcc',pants:'#cdb4db',hair:'#5b3420',hairStyle:'long',skin:'#f6d0b0'};
const DOG={pose:'walk',dog:true,fur:'#c58b4e',seed:4};

const {OBJLoader}=await import('three/addons/loaders/OBJLoader.js');
const HTX=await new THREE.TextureLoader().loadAsync('htex.jpg');HTX.colorSpace=THREE.SRGBColorSpace;HTX.anisotropy=8;
const HMAT=new THREE.MeshStandardMaterial({map:HTX,roughness:.85});
const HOBJ=await new OBJLoader().loadAsync('h.obj');const HG=[];HOBJ.traverse(m=>{if(m.isMesh){const g=m.geometry;g.computeBoundingBox();const b=g.boundingBox,c=b.getCenter(new THREE.Vector3());g.translate(-c.x,-b.min.y,-c.z);g.computeBoundingBox();g.computeVertexNormals();HG.push(g)}});
const HORD=[0,4,8,2,11,6,14,9,3,17,5,12,1,15,7,10,13,16,18];
function house3(s,x,z,i,rotY,W=8.6){const g=HG[HORD[i%HORD.length]%HG.length];const m=new THREE.Mesh(g,HMAT);const sz=g.boundingBox.getSize(new THREE.Vector3());m.scale.setScalar(W/sz.x);m.position.set(x,0,z);m.rotation.y=rotY;m.castShadow=m.receiveShadow=true;s.add(m);return m}

const POTM=mat('#c0653a',{rough:.8}),POTR=mat('#a94f2b',{rough:.8}),LEAF=[mat('#3d9a40',{rough:.9}),mat('#4fb153',{rough:.9}),mat('#2f7d33',{rough:.9})],FLW=['#ff5d8f','#ffd23f','#ffffff','#ff8c42','#b388ff','#ef233c'].map(c=>mat(c,{rough:.6}));
const POTG=new THREE.CylinderGeometry(.42,.3,.62,14),RIMG=new THREE.TorusGeometry(.42,.06,8,18),BUSH=new THREE.IcosahedronGeometry(.5,1),FG=new THREE.IcosahedronGeometry(.1,0),HEDG=new THREE.IcosahedronGeometry(.6,1);
function pot(s,x,z,k){const g=new THREE.Group();g.position.set(x,.18,z);s.add(g);const p=new THREE.Mesh(POTG,POTM);p.position.y=.31;p.castShadow=true;g.add(p);const r=new THREE.Mesh(RIMG,POTR);r.rotation.x=Math.PI/2;r.position.y=.62;g.add(r);
  const b=new THREE.Mesh(BUSH,LEAF[k%3]);b.position.y=.95;b.scale.set(1,.85,1);b.castShadow=true;g.add(b);
  if(k%3!==1)for(let j=0;j<7;j++){const f=new THREE.Mesh(FG,FLW[(k+j*(k%2+1))%FLW.length]);const a=j/7*Math.PI*2+k;f.position.set(Math.cos(a)*.38,1.05+rnd(k*9+j)*.3,Math.sin(a)*.38);g.add(f)}return g}
function greenery(s){let k=0;
  for(let z=34;z>-88;z-=3)for(const sd of[-1,1]){if(z>-31&&z<-21&&false)continue;pot(s,sd*5.85,z+(sd>0?1.5:0),k++)}
  // hedges and flower beds in front of houses
  for(let z=36;z>-88;z-=1.4)for(const sd of[-1,1]){const h=new THREE.Mesh(HEDG,LEAF[(k++)%3]);h.position.set(sd*(8.15+rnd(k)*.2),.38,z+rnd(k+3)*.4);h.scale.set(.85,.65+rnd(k+1)*.2,1.1);h.castShadow=true;s.add(h);
    if(rnd(k+7)>.45){const f=new THREE.Mesh(FG,FLW[k%FLW.length]);f.position.set(sd*(7.6+rnd(k+2)*.3),.75,z);f.scale.setScalar(1.3);s.add(f)}}
  // grass tufts on the strip
  for(let i=0;i<160;i++){const sd=i%2?1:-1;const t=new THREE.Mesh(FG,LEAF[i%3]);t.position.set(sd*(6.9+rnd(i*3)*.6),.08,36-rnd(i*7)*122);t.scale.set(1.6,.9,1.6);s.add(t)}}
function town(s,{night=false}={}){
  ground(s,night?'#2c3b2c':'#8fd16a');road(s,-90,40,8,night);greenery(s);
  const plaza=new THREE.Mesh(new THREE.PlaneGeometry(16,8),mat('#d9d4c7',{rough:.9}));plaza.rotation.x=-Math.PI/2;plaza.position.set(0,.025,-24);plaza.receiveShadow=true;s.add(plaza);
  const cols=['#d6d3cc','#c9d1d6','#d8cfd0','#cfd6c8','#ddd6c4','#cdc7d9'],roofs=['#8a5a4f','#4d5d73','#6e5a66','#4e7a72'];
  for(let i=0;i<9;i++)for(const sd of[-1,1]){const z=10-i*9+(sd>0?2:0);house3(s,sd*(11.2+rnd(i+sd)*.6),z,i*2+(sd>0),sd>0?-Math.PI/2:Math.PI/2)}
  for(let i=0;i<9;i++)for(const sd of[-1,1]){lamp(s,sd*6.45,6-i*9,false);tree(s,sd*7.4,10.5-i*9+(sd>0?2:0)-4.5,.85+rnd(i*5+sd)*.3,['#4caf50','#43a047','#66bb6a','#2e7d32'][(i+sd+2)%4])}
  [[-10,22,-40,2],[14,26,-55,2.4],[2,30,-70,2.8]].forEach(a=>cloud(s,...a));
  const th=new THREE.Group();th.position.set(0,0,-30);s.add(th);
  box(12,7,6,'#e3dfd6',{p:[0,3.5,0],parent:th});box(3.4,16,3.4,'#cfc9bd',{p:[0,11,0],parent:th});pyramid(4,5,4,'#7a4b3a',{p:[0,21.5,0],parent:th});
  const clk=new THREE.Mesh(new THREE.CylinderGeometry(1.3,1.3,.2,32),mat('#fff'));clk.rotation.x=Math.PI/2;clk.position.set(0,15.5,1.8);th.add(clk);
  const hh=new THREE.Group();hh.position.set(0,15.5,1.92);th.add(hh);const hm=box(.12,1.05,.06,'#222',{p:[0,.45,0],parent:hh,r:0});const hg=new THREE.Group();hg.position.set(0,15.5,1.95);th.add(hg);box(.16,.7,.06,'#222',{p:[0,.3,0],parent:hg,r:0});
  for(let i=0;i<4;i++)box(.7,5,.7,'#fff',{p:[-4.5+i*3,2.5,3.2],parent:th});
  const sign=new THREE.Mesh(new THREE.PlaneGeometry(9,2.6),new THREE.MeshStandardMaterial({map:canvasTex(900,260,(g,w,h)=>{g.fillStyle='#d62828';g.fillRect(0,0,w,h);g.strokeStyle='#fff';g.lineWidth=14;g.strokeRect(12,12,w-24,h-24);
    g.fillStyle='#fff';g.font='700 130px R';g.textAlign='center';g.textBaseline='middle';g.direction='rtl';if(window.SIGN2){g.fillText(window.SIGN2,w/2,h/2+8);return}g.fillText(window.SIGN||'אסור לצחוק!',w/2-90,h/2+8);
    const cx=w-120,cy=h/2;g.fillStyle='#ffd93b';g.beginPath();g.arc(cx,cy,80,0,7);g.fill();g.fillStyle='#111';g.beginPath();g.arc(cx-26,cy-18,11,0,7);g.arc(cx+26,cy-18,11,0,7);g.fill();g.strokeStyle='#111';g.lineWidth=10;if(window.SIGN){g.beginPath();g.moveTo(cx-36,cy+28);g.lineTo(cx+36,cy+28);g.stroke()}else{g.beginPath();g.arc(cx,cy+5,40,.2,Math.PI-.2);g.stroke()}
    g.strokeStyle='#fff';g.lineWidth=16;g.beginPath();g.arc(cx,cy,90,0,7);g.stroke();g.beginPath();g.moveTo(cx-64,cy-64);g.lineTo(cx+64,cy+64);g.stroke()}),emissive:'#300',roughness:.6}));
  sign.position.set(0,8.2,3.25);th.add(sign);
  return {th,hm,hg}}
const HALL={top:'#2a1508',bot:'#5a3410',fog:'#3a200c',near:20,far:70,sun:[4,20,10],sunCol:'#ffd9a0',sunI:1.8,hemi:.9,shadowR:18,target:[0,0,-4]};
function hall(s,n=60){ground(s,'#7a5232');box(60,22,.5,'#4a2e18',{p:[0,11,-22]});box(.5,22,50,'#4a2e18',{p:[-24,11,0]});box(.5,22,50,'#4a2e18',{p:[24,11,0]});
  for(let i=0;i<14;i++){const L=new THREE.Mesh(new THREE.SphereGeometry(.5,12,8),new THREE.MeshStandardMaterial({color:'#ffcf6e',emissive:'#ffb347',emissiveIntensity:2.5}));L.position.set((rnd(i)-.5)*36,6+rnd(i+3)*8,-18+rnd(i+6)*24);s.add(L)}
  const pl=new THREE.PointLight('#ffb347',80,40,1.2);pl.position.set(0,10,0);s.add(pl);
  // underground houses
  for(let i=0;i<10;i++)house(s,(i-4.5)*5,-17,{w:4,h:4+rnd(i)*3,d:3,col:['#ffd166','#ef476f','#06d6a0','#118ab2','#f78c6b'][i%5],roof:'#5a3410',night:true});
  const crowd=[];for(let i=0;i<n;i++){const P=P0(rp(i+40),(rnd(i)-.5)*22,-1-rnd(i+17)*13,0,s);noShadow(P.root);crowd.push(P)}return crowd}

// ================= PART 2 helpers =================
const POP=[mat('#fff8e1'),mat('#ffe8a3'),mat('#fff3c4')];
function popcorn(s,n,sz=.1){const a=[];for(let i=0;i<n;i++){const m=new THREE.Mesh(new THREE.DodecahedronGeometry(sz*(.8+rnd(i*3)*.6),0),POP[i%3]);m.castShadow=true;m.visible=false;s.add(m);a.push(m)}return a}
function burst(pc,u,T,o,{sp=1,spread=4,up=3,fwd=[0,0,3],floor=.08,stag=.01}={}){pc.forEach((m,i)=>{const d=(u-T-i*stag)*sp;if(d<0){m.visible=false;return}m.visible=true;
  const vx=(rnd(i)-.5)*spread+fwd[0],vy=up*(.4+rnd(i+1)),vz=(rnd(i+2)-.3)*spread*.6+fwd[2];const tt=Math.min(d,1.6);let y=o[1]+vy*tt-4.9*tt*tt;if(y<floor)y=floor;
  m.position.set(o[0]+vx*Math.min(tt,1.1)*.8,y,o[2]+vz*Math.min(tt,1.1)*.8);m.rotation.set(d*8+i,d*6,i)})}
function sack(P){const g=new THREE.Group();P.body.add(g);g.position.set(0,1.55,-.62);const b=new THREE.Mesh(new THREE.SphereGeometry(.62,18,14),mat('#d8b98a',{rough:1}));b.scale.set(1,1.15,.8);b.castShadow=true;g.add(b);
  box(.3,.14,.3,'#a8875a',{p:[0,.72,0],parent:g,r:.05});for(let i=0;i<10;i++){const m=new THREE.Mesh(new THREE.DodecahedronGeometry(.1,0),POP[i%3]);m.position.set((rnd(i)-.5)*.4,.82+rnd(i+1)*.1,(rnd(i+2)-.5)*.4);g.add(m)}
  const st=new THREE.Mesh(new THREE.PlaneGeometry(.6,.4),new THREE.MeshStandardMaterial({map:canvasTex(240,160,(g2,w,h)=>{g2.fillStyle='#e63946';g2.fillRect(0,0,w,h);g2.fillStyle='#fff';g2.font='700 70px R';g2.textAlign='center';g2.direction='rtl';g2.fillText('פופקורן',w/2,105)}),transparent:true}));st.position.set(0,0,-.5);st.rotation.y=Math.PI;g.add(st);return g}
const MASKT=canvasTex(256,256,(g,w,h)=>{g.clearRect(0,0,w,h);g.fillStyle='#f1f1f1';g.beginPath();g.ellipse(128,128,118,124,0,0,7);g.fill();g.fillStyle='#111';
  for(const sx of[-1,1]){g.beginPath();g.ellipse(128+sx*45,112,26,12,sx*.25,0,7);g.fill()}g.strokeStyle='#999';g.lineWidth=4;g.beginPath();g.moveTo(98,185);g.lineTo(158,185);g.stroke()});
function cop(s,px,pz,ry=0){const P=P0({q:'BlueSoldier_Male',shirt:'#1d3557',skin:'#d9a37a',recol:{Helmet:'#14213d',Grey:'#2b2d42'}},px,pz,ry,s);
  const m=new THREE.Mesh(new THREE.PlaneGeometry(.95,.95),new THREE.MeshStandardMaterial({map:MASKT,transparent:true,roughness:.4,polygonOffset:true,polygonOffsetFactor:-4}));m.position.set(0,.52,.56);P.head.add(m);P.face.visible=false;
  box(.3,.3,.04,'#ffd166',{p:[-.28,1.65,.42],parent:P.body,r:.03,metal:.6});return P}
const MAYOR={q:'OldClassy_Male',shirt:'#16161c',pants:'#16161c',hair:'#9a9a9a',skin:'#e8c4a0',brow:'#777',recol:{Hat:'#0d0d10',Detail:'#a4161a',Belt:'#111'}};
function mayor(s,px,pz,ry=0){const P=P0(MAYOR,px,pz,ry,s);P.root.scale.setScalar(1.1);const hat=new THREE.Group();P.head.add(hat);
  const sash=box(.2,1.3,.05,'#ffc83d',{p:[0,1.5,.36],parent:P.body,r:.02,metal:.5});sash.rotation.z=.6;
  const md=new THREE.Mesh(new THREE.CylinderGeometry(.13,.13,.04,24),mat('#ffd166',{metal:.8,rough:.3}));md.rotation.x=Math.PI/2;md.position.set(-.2,1.25,.42);P.body.add(md);P.hat=hat;return P}
function room(s,{wall='#cbb8a0',floor='#8a6a4c',dark=false}={}){ground(s,floor);box(16,7,.4,wall,{p:[0,3.5,-3.2]});box(.4,7,12,wall,{p:[-6,3.5,2]});
  const win=new THREE.Group();win.position.set(-3.4,3.4,-2.95);s.add(win);box(2.4,2.2,.12,'#eee',{parent:win});box(2.1,1.9,.14,dark?'#1b2340':'#8ecae6',{parent:win,emissive:dark?'#0b1020':'#000'});box(.08,1.9,.16,'#eee',{parent:win});
  box(4,.8,1.6,'#6d597a',{p:[0,.6,-2]});box(4,1.3,.5,'#6d597a',{p:[0,1.3,-2.6]});for(const sd of[-1,1])box(.5,1.1,1.6,'#5a4866',{p:[sd*2.1,.75,-2]});
  const fr=new THREE.Group();fr.position.set(2.8,4.4,-2.95);s.add(fr);box(1.5,1.1,.08,'#5a3a1b',{parent:fr});
  const ph=new THREE.Mesh(new THREE.PlaneGeometry(1.3,.9),new THREE.MeshStandardMaterial({map:canvasTex(260,180,(g,w,h)=>{g.fillStyle='#ffe8c2';g.fillRect(0,0,w,h);[['#e76f51',60],['#2a9d8f',130],['#2f80ed',200]].forEach(([c,xx])=>{g.fillStyle=c;g.fillRect(xx-22,95,44,70);g.fillStyle='#f2c49b';g.fillRect(xx-18,55,36,36);g.fillStyle='#111';g.fillRect(xx-8,68,4,4);g.fillRect(xx+4,68,4,4)})})}));ph.position.z=.05;fr.add(ph);
  const rug=new THREE.Mesh(new THREE.CircleGeometry(2.6,40),mat('#b5838d',{rough:1}));rug.rotation.x=-Math.PI/2;rug.position.set(0,.02,1);rug.receiveShadow=true;s.add(rug);return {win}}
function tv(s,p,ry){const g=new THREE.Group();g.position.set(...p);g.rotation.y=ry;s.add(g);box(.8,.8,.6,'#4a3c33',{p:[0,-.6,0],parent:g});box(1.8,1.1,.15,'#222',{p:[0,.35,0],parent:g});
  const scr=box(1.6,.9,.04,'#9bd8ff',{p:[0,.35,.08],parent:g,emissive:'#7fd8ff',ei:1});const pl=new THREE.PointLight('#9bd8ff',6,6,1.5);pl.position.set(0,.5,.8);g.add(pl);return {g,scr}}
const DOLL=o=>({...o});
function wanted(){return canvasTex(400,560,(g,w,h)=>{g.fillStyle='#f3e2b3';g.fillRect(0,0,w,h);g.strokeStyle='#7a5c2e';g.lineWidth=10;g.strokeRect(10,10,w-20,h-20);
  g.fillStyle='#a4161a';g.font='700 92px R';g.textAlign='center';g.direction='rtl';g.fillText('מבוקש!',w/2,110);
  g.fillStyle='#2f80ed';g.fillRect(90,330,110,120);g.fillStyle='#f2c49b';g.fillRect(95,215,100,100);g.fillStyle='#ef6c2f';g.fillRect(90,200,110,30);g.fillStyle='#111';g.fillRect(120,250,10,10);g.fillRect(160,250,10,10);g.fillRect(125,285,40,6);
  g.fillStyle='#c58b4e';g.fillRect(230,380,120,60);g.fillRect(300,330,60,60);g.fillStyle='#111';g.fillRect(335,350,8,8);
  g.fillStyle='#3a2a10';g.font='700 46px R';g.fillText('ילד + כלב',w/2,520)})}
const WANT=wanted();
function poster(s,p,ry=0,sc=1){const m=new THREE.Mesh(new THREE.PlaneGeometry(1.2*sc,1.68*sc),new THREE.MeshStandardMaterial({map:WANT,roughness:.9}));m.position.set(...p);m.rotation.y=ry;s.add(m);return m}
function hole(s,p,r=1){const h=new THREE.Mesh(new THREE.CircleGeometry(1,40),new THREE.MeshBasicMaterial({color:'#050505'}));h.rotation.x=-Math.PI/2;h.position.set(p[0],.05,p[2]);h.scale.setScalar(.001);s.add(h);
  const cr=[];for(let i=0;i<10;i++){const c=new THREE.Mesh(new THREE.PlaneGeometry(.08,1),new THREE.MeshBasicMaterial({color:'#222'}));c.rotation.x=-Math.PI/2;c.rotation.z=i/10*6.28;c.position.set(p[0],.045,p[2]);c.visible=false;s.add(c);cr.push(c)}
  return {set(k,k2){cr.forEach((c,i)=>{c.visible=k>0;c.scale.y=1+k*2.5*r;c.position.x=p[0]+Math.sin(i/10*6.28)*k*.9*r;c.position.z=p[2]+Math.cos(i/10*6.28)*k*.9*r});h.scale.setScalar(Math.max(.001,k2*1.8*r))}}}
const DARKT={top:'#2b1d2f',bot:'#7a5c6a',fog:'#5c4552',near:18,far:70,sun:[6,20,16],sunCol:'#ffd0b0',sunI:1.6,hemi:.8};

// ================= SHOTS =================
// ================= MIRROR helpers =================
const MW=2.6,MH=3.8,MY=.3;
function furniture(s,sg,col){ // sg=+1 real room, -1 mirrored
  const z=v=>v*sg;
  box(2.4,.6,3.4,'#4a6fa5',{p:[3.6,.3,z(3)]});box(2.4,.3,3.4,'#f1f1f1',{p:[3.6,.75,z(3)]});box(1.2,.25,.7,'#fff',{p:[3.6,1,z(1.7)]});box(2.4,1.4,.2,'#6c584c',{p:[3.6,.9,z(1.25)]});
  box(1.4,1.6,1,'#a47148',{p:[-3.8,.8,z(1.5)]});const lp=new THREE.Mesh(new THREE.SphereGeometry(.25,12,8),new THREE.MeshStandardMaterial({color:'#fff3c4',emissive:'#ffd27a',emissiveIntensity:1.5}));lp.position.set(-3.8,2.05,z(1.5));s.add(lp);
  const rug=new THREE.Mesh(new THREE.CircleGeometry(1.6,32),mat('#e07a5f',{rough:1}));rug.rotation.x=-Math.PI/2;rug.position.set(0,.02,z(2));s.add(rug);
  box(.3,6,9,col,{p:[-6,3,z(4.3)]});box(.3,6,9,col,{p:[6,3,z(4.3)]});box(12,6,.3,col,{p:[0,3,z(8.8)]});
  const pst=new THREE.Mesh(new THREE.PlaneGeometry(1.2,1.6),new THREE.MeshStandardMaterial({map:canvasTex(240,320,(g,w,h)=>{g.fillStyle='#264653';g.fillRect(0,0,w,h);g.fillStyle='#e9c46a';g.beginPath();g.arc(120,130,70,0,7);g.fill();g.fillStyle='#fff';g.font='700 40px R';g.textAlign='center';g.fillText('★ ★ ★',120,270)})}));pst.position.set(-5.84,3.2,z(3.5));pst.rotation.y=Math.PI/2;s.add(pst)}
function bedroom(s,{wall='#cdb4db',empty=false}={}){ground(s,'#b08968');
  const hw=MW/2;box(8,6,.3,wall,{p:[-hw-4,3,0]});box(8,6,.3,wall,{p:[hw+4,3,0]});box(MW,6-MY-MH,.3,wall,{p:[0,MY+MH+(6-MY-MH)/2,0]});box(MW,MY,.3,wall,{p:[0,MY/2,0]});
  const fr='#c9a227';box(MW+.4,.2,.4,fr,{p:[0,MY+MH+.1,0],metal:.6});box(MW+.4,.2,.4,fr,{p:[0,MY-.1,0],metal:.6});box(.2,MH+.4,.4,fr,{p:[-hw-.1,MY+MH/2,0],metal:.6});box(.2,MH+.4,.4,fr,{p:[hw+.1,MY+MH/2,0],metal:.6});
  const gl=new THREE.Mesh(new THREE.PlaneGeometry(MW,MH),new THREE.MeshStandardMaterial({color:'#dff4ff',transparent:true,opacity:.1,roughness:.05,metalness:.4,depthWrite:false}));gl.position.set(0,MY+MH/2,0);s.add(gl);
  furniture(s,1,wall);furniture(s,-1,wall);
  const B=P0(BOY,0,1.7,Math.PI,s);const Rf=P0(BOY,0,-1.7,0,s);Rf.root.visible=!empty;return {B,Rf,gl}}
// pose a real boy and his (lagging) reflection from one pose-function
function mirrorPose(B,Rf,f,t,lag){const a=f(t),b=f(t-lag);B.pose(a.p);B.root.position.y=a.y||0;B.root.position.x=a.x||0;B.root.position.z=a.z??1.7;
  const q={...b.p};const ar=q.armR,al=q.armL;q.armR=al;q.armL=ar;q.yaw=-(q.yaw||0);Rf.pose(q);Rf.root.position.y=b.y||0;Rf.root.position.x=b.x||0;Rf.root.position.z=-(b.z??1.7)}
function lagTag(t,t0,txt,Y=330){const k=pop(t,t0);if(k<=0)return;x.save();x.translate(540,Y);x.scale(k,k);x.fillStyle='rgba(0,0,0,.65)';x.beginPath();x.roundRect(-230,-70,460,140,30);x.fill();x.fillStyle='#ff4d4d';x.font='700 80px R';x.textAlign='center';x.direction='rtl';x.textBaseline='middle';x.fillText(txt,0,4);x.restore()}
function cal(t,t0,txt){const k=pop(t,t0);if(k<=0)return;x.save();x.translate(540,360);x.scale(k,k);x.rotate(-.04);x.fillStyle='#fff';x.shadowColor='rgba(0,0,0,.4)';x.shadowBlur=24;x.beginPath();x.roundRect(-170,-170,340,340,24);x.fill();x.shadowColor='transparent';x.fillStyle='#d62828';x.beginPath();x.roundRect(-170,-170,340,90,[24,24,0,0]);x.fill();
  x.fillStyle='#fff';x.font='700 56px R';x.textAlign='center';x.direction='rtl';x.fillText('יום',0,-108);x.fillStyle='#111';x.font='700 160px R';x.fillText(txt,0,110);x.restore()}

function kitchen(s){ground(s,'#c9b79c');box(14,7,.4,'#a8dadc',{p:[0,3.5,-3]});box(.4,7,12,'#a8dadc',{p:[-6.5,3.5,2]});
  box(5,1.8,1,'#f1faee',{p:[3.5,.9,-2.4]});box(5,.12,1.1,'#888',{p:[3.5,1.86,-2.4]});box(1.6,3.4,1,'#e5e5e5',{p:[-4.8,1.7,-2.3]});
  box(3,.15,1.8,'#a47148',{p:[0,1.4,0]});for(const a of[-1,1])for(const b of[-1,1])box(.12,1.35,.12,'#7a5230',{p:[a*1.3,.68,b*.75]});
  [[-.8,.3],[0,.3],[.8,.3]].forEach(([px],i)=>box(.5,.06,.5,'#fff',{p:[px,1.5,.2],r:.2}));const cup=box(.25,.35,.25,'#e63946',{p:[.6,1.65,-.4],r:.05});
  const win=new THREE.Group();win.position.set(-1.5,3.8,-2.75);s.add(win);box(2.2,1.8,.1,'#fff',{parent:win});box(1.9,1.5,.12,'#ffe8a3',{parent:win,emissive:'#ffcf6e',ei:.4})}
// ================= DIMENSION helpers =================
const GLOW=c=>new THREE.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:3});
function glowHands(P,c='#7df9ff'){return P.arms.map(a=>{const m=new THREE.Mesh(new THREE.SphereGeometry(.24,14,10),GLOW(c));m.position.set(0,-.82,0);a.add(m);const pl=new THREE.PointLight(c,6,4,1.5);m.add(pl);return m})}
function eyes(P,c='#ff0a1a'){const g=[];for(const sx of[-1,1]){const m=new THREE.Mesh(new THREE.SphereGeometry(.085,12,8),new THREE.MeshBasicMaterial({color:c}));m.position.set(sx*.17,.55,.43);P.head.add(m);g.push(m)}const pl=new THREE.PointLight(c,4,3,1.5);pl.position.set(0,.5,.8);P.head.add(pl);return g}
function aura(s,c){const g=new THREE.Group();s.add(g);for(let i=0;i<3;i++){const t=new THREE.Mesh(new THREE.TorusGeometry(1+i*.25,.04,8,48),GLOW(c));t.rotation.x=Math.PI/2;t.position.y=.4+i*.9;g.add(t)}g.userData.upd=u=>g.children.forEach((t,i)=>{t.rotation.z=u*(2+i);t.scale.setScalar(1+Math.sin(u*4+i)*.08)});return g}
function sparks(s,n,c){const a=[];const m=GLOW(c);for(let i=0;i<n;i++){const k=new THREE.Mesh(new THREE.SphereGeometry(.05+rnd(i)*.05,6,4),m);s.add(k);a.push(k)}return a}
function glass(s,n){const a=[];const m=new THREE.MeshStandardMaterial({color:'#e8f8ff',transparent:true,opacity:.75,roughness:.05,metalness:.5,emissive:'#6aa8ff',emissiveIntensity:.3});for(let i=0;i<n;i++){const k=new THREE.Mesh(new THREE.TetrahedronGeometry(.1+rnd(i)*.16),m);k.visible=false;s.add(k);a.push(k)}return a}
function blast(arr,u,T,o,{sp=7,up=3,fz=4}={}){arr.forEach((m,i)=>{const d=u-T;if(d<0){m.visible=false;return}m.visible=true;const tt=Math.min(d,1.5);m.position.set(o[0]+(rnd(i)-.5)*sp*tt,Math.max(.05,o[1]+(rnd(i+1)-.3)*up*2*tt-4.9*tt*tt*.6),o[2]+rnd(i+2)*fz*tt);m.rotation.set(d*9+i,d*7,i)})}
function ghost(P,c='#8ab4ff',o=.55){P.root.traverse(m=>{if(m.isMesh){m.material=m.material.clone();m.material.transparent=true;m.material.opacity=o;if(m.material.emissive){m.material.emissive=new THREE.Color(c);m.material.emissiveIntensity=.35}m.castShadow=false}})}
const DIM={top:'#1a0b2e',bot:'#3d1f5c',fog:'#2a1445',near:14,far:60,sun:[4,14,8],sunCol:'#c8a8ff',sunI:1.5,hemi:.8,shadowR:12};
const MORN={top:'#fff3d6',bot:'#ffe7b8',fog:'#ffe7b8',near:20,far:60,sun:[5,12,10],shadowR:10,hemi:1.4,target:[0,0,1]};
const SIDE=[[0,[2.6,3,6.6],[-.2,2.4,-1.2],40]];

// ================= HOSPITAL helpers =================
const NIGHT={top:'#05060c',bot:'#141a2e',fog:'#0b0f1c',near:14,far:60,night:true,sun:[-6,14,8],sunCol:'#9fb2ff',sunI:1.6,hemi:.7,shadowR:16};
function hospital(s,z=-8){const g=new THREE.Group();g.position.set(0,0,z);s.add(g);box(16,10,6,'#8a8f87',{p:[0,5,0],parent:g});box(5,3,.6,'#6b706a',{p:[0,1.5,3.2],parent:g});
  const lit=[];for(let r=0;r<3;r++)for(let c=0;c<7;c++){const broken=rnd(r*7+c)>.6;const w=box(1.2,1.4,.1,broken?'#0a0a0a':'#2b3242',{p:[-6+c*2,3.8+r*2.4,3.02],parent:g,emissive:'#000'});if(r===2&&c===5)lit.push(w)}
  const dr=box(2.2,2.4,.12,'#1a1a1a',{p:[0,1.2,3.52],parent:g});
  const sg=new THREE.Mesh(new THREE.PlaneGeometry(6,1.1),new THREE.MeshStandardMaterial({map:canvasTex(600,110,(c,w,h)=>{c.fillStyle='#e9e4d4';c.fillRect(0,0,w,h);c.fillStyle='#8a1c1c';c.font='700 80px R';c.textAlign='center';c.direction='rtl';c.fillText('בית חולים',w/2+40,82);c.fillRect(40,25,60,20);c.fillRect(60,5,20,60)}),roughness:.9}));sg.position.set(0,3.4,3.55);sg.rotation.z=.06;g.add(sg);
  const fen=[];for(let i=0;i<24;i++)box(.08,2,.08,'#333',{p:[-11.5+i,1,8]});box(24,.08,.08,'#333',{p:[0,1.9,8]});box(24,.08,.08,'#333',{p:[0,.6,8]});
  const dz=new THREE.Mesh(new THREE.PlaneGeometry(1.6,1),new THREE.MeshStandardMaterial({map:canvasTex(320,200,(c,w,h)=>{c.fillStyle='#ffd60a';c.fillRect(0,0,w,h);c.fillStyle='#111';c.font='700 90px R';c.textAlign='center';c.direction='rtl';c.fillText('סכנה!',w/2,130)})}));dz.position.set(2.5,1.4,8.06);dz.rotation.z=-.08;s.add(dz);
  for(const sx of[-1,1]){const tr=new THREE.Group();tr.position.set(sx*9,0,2);s.add(tr);box(.4,4,.4,'#2a2018',{p:[0,2,0],parent:tr});for(let k=0;k<3;k++){const b=box(.15,1.8,.15,'#2a2018',{p:[sx*(.4+k*.2),3.4+k*.4,0],parent:tr});b.rotation.z=-sx*(.7+k*.2)}}
  const moon=new THREE.Mesh(new THREE.SphereGeometry(2,24,16),new THREE.MeshBasicMaterial({color:'#f1f3ff'}));moon.position.set(-14,22,-40);s.add(moon);return {g,lit}}
const TILE=canvasTex(256,256,(c,w,h)=>{c.fillStyle='#9aa39a';c.fillRect(0,0,w,h);c.strokeStyle='#6b746b';c.lineWidth=4;for(let i=0;i<=4;i++){c.beginPath();c.moveTo(i*64,0);c.lineTo(i*64,h);c.stroke();c.beginPath();c.moveTo(0,i*64);c.lineTo(w,i*64);c.stroke()}for(let i=0;i<30;i++){c.fillStyle=`rgba(40,30,20,${rnd(i)*.25})`;c.beginPath();c.arc(rnd(i+1)*w,rnd(i+2)*h,4+rnd(i+3)*18,0,7);c.fill()}});TILE.wrapS=TILE.wrapT=THREE.RepeatWrapping;TILE.repeat.set(3,20);
function corridor(s,{len=40,beds=true}={}){const fl=new THREE.Mesh(new THREE.PlaneGeometry(6,len),new THREE.MeshStandardMaterial({map:TILE,roughness:.8}));fl.rotation.x=-Math.PI/2;fl.position.set(0,.01,-len/2+6);fl.receiveShadow=true;s.add(fl);
  box(.3,4,len,'#b8c0b0',{p:[-3,2,-len/2+6]});box(.3,4,len,'#b8c0b0',{p:[3,2,-len/2+6]});box(6,.2,len,'#8f968a',{p:[0,4,-len/2+6]});box(6,4,.3,'#4a4f48',{p:[0,2,-len+6]});
  box(.32,1.2,len,'#6f9a8a',{p:[-2.99,.6,-len/2+6]});box(.32,1.2,len,'#6f9a8a',{p:[2.99,.6,-len/2+6]});
  const L=[];for(let i=0;i<Math.floor(len/6);i++){const z=4-i*6;const pn=box(1.4,.06,.5,'#fff',{p:[0,3.88,z],emissive:'#e8f0ff',ei:1.2});const pl=new THREE.PointLight('#dfe8ff',8,9,1.6);pl.position.set(0,3.6,z);s.add(pl);L.push([pn,pl,i]);
    for(const sx of[-1,1]){box(.1,2.6,1.4,'#5a4a3a',{p:[sx*2.85,1.3,z-3]});box(.12,.5,.9,'#222',{p:[sx*2.84,2.1,z-3]})}}
  if(beds)for(let i=0;i<4;i++){const z=-2-i*8,sx=i%2?1:-1;const b=new THREE.Group();b.position.set(sx*1.9,0,z);b.rotation.y=sx*.2;s.add(b);box(1,.12,2.2,'#c9ccc6',{p:[0,.8,0],parent:b,metal:.5});box(.9,.18,2,'#e8e4da',{p:[0,.95,0],parent:b});for(const a of[-1,1])for(const c of[-1,1])box(.06,.8,.06,'#888',{p:[a*.45,.4,c*1],parent:b,metal:.6})}
  const wc=new THREE.Group();wc.position.set(-1.6,0,-13);wc.rotation.y=.8;s.add(wc);for(const sx of[-1,1]){const w=new THREE.Mesh(new THREE.TorusGeometry(.4,.05,8,20),mat('#333'));w.position.set(sx*.4,.45,0);w.rotation.y=Math.PI/2;wc.add(w)}box(.8,.1,.7,'#2b4a6a',{p:[0,.6,0],parent:wc});box(.8,.7,.1,'#2b4a6a',{p:[0,.95,-.35],parent:wc});
  return {L,flick(t){L.forEach(([pn,pl,i])=>{const on=Math.sin(t*(7+i*3.1)+i*5)>-.6||rnd(Math.floor(t*12)+i*99)>.3;pl.intensity=on?8:0;pn.material.emissiveIntensity=on?1.2:0})}}}
function shadowMan(s,px,pz,ry=0){const P=P0(BOY,px,pz,ry,s);const bm=new THREE.MeshBasicMaterial({color:'#050507',transparent:true,opacity:.93});P.root.traverse(m=>{if(m.isMesh){m.material=bm;m.castShadow=false}});
  const ey=[];for(const sx of[-1,1]){const e=new THREE.Mesh(new THREE.SphereGeometry(.07,10,8),new THREE.MeshBasicMaterial({color:'#f4f8ff'}));e.position.set(sx*.17,.55,.43);P.head.add(e);ey.push(e)}P.eyes=ey;return P}
function torch(B){const sp=new THREE.SpotLight('#fff3c4',60,22,.38,.5,1.2);sp.castShadow=true;sp.shadow.mapSize.set(1024,1024);sp.position.set(.4,2,.3);B.body.add(sp);sp.target.position.set(0,1,6);B.body.add(sp.target);
  box(.12,.12,.4,'#222',{p:[.62,1.15,.35],parent:B.body});return sp}
const FOOT=new THREE.MeshBasicMaterial({color:'#2a1f18',transparent:true,opacity:.75});
function prints(s,n,z0,z1){const a=[];for(let i=0;i<n;i++){const z=lerp(z0,z1,i/(n-1));const f=new THREE.Mesh(new THREE.CircleGeometry(.13,12),FOOT);f.scale.set(.75,1.5,1);f.rotation.x=-Math.PI/2;f.position.set((i%2?.18:-.18),.025,z);f.visible=false;s.add(f);a.push(f)}return a}
const DARKC=(s)=>{s.background=new THREE.Color('#05060a')};

