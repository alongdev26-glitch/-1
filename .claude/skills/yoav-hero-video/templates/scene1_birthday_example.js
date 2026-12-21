// ================= יואב – האחרון בעיר : סצנה 1 =================
window.CTXT='לדעתי יואב...';
const DAYS={top:'#4fa8ff',bot:'#cfeaff',fog:'#d8efff',near:40,far:160,sun:[-10,18,8],sunCol:'#fff2d6',sunI:2.5,hemi:1.25,shadowR:16,target:[0,0,0]};
const NT2={...NIGHT,top:'#060a1a',bot:'#18223f',hemi:1.0,sunI:1.5,far:160};
const YOAV={q:'Casual_Male',shirt:'#2f7d3a',pants:'#4b4b4b',hair:'#4a2c1a',skin:'#e9b993',brow:'#3a2414',iris:'#6b3e1e',recol:{Belt:'#4b4b4b'}};
const YOSSI={q:'Casual2_Male',shirt:'#e9c46a',pants:'#3a3f8f',hair:'#111',skin:'#d9a37a',brow:'#111'};
const NOA={q:'Casual_Female',shirt:'#ff70a6',pants:'#3d405b',hair:'#c9a227',hairStyle:'long',skin:'#f6d0b0'};
const dk=(P,t,ex='smile',o={})=>P.pose({expr:ex,blink:blink(t,P.root.id%5),armR:.3,armL:.3,...o});
function boneGroup(P,bn,pos){const g=new THREE.Group();P.body.updateMatrixWorld(true);const w=P.B[bn].getWorldPosition(new THREE.Vector3());P.body.worldToLocal(w);g.position.copy(w);if(pos)g.position.add(new THREE.Vector3(...pos));P.body.add(g);P.body.updateMatrixWorld(true);P.B[bn].attach(g);return g}
function yoav(x_,z_,ry,s){const P=kid(YOAV,x_,z_,ry,s);const T=boneGroup(P,'Torso');
  const OR=mat('#e07a2e',{rough:.8});const bp=new THREE.Group();T.add(bp);bp.position.set(0,-.05,-.46);
  const bb=new THREE.Mesh(new THREE.BoxGeometry(.78,.9,.36),OR);bb.castShadow=true;bp.add(bb);box(.6,.36,.12,'#c9651f',{parent:bp,p:[0,-.2,-.22]});box(.5,.06,.02,'#d8d8d8',{parent:bp,p:[0,.22,-.19]});
  for(const sd of[-1,1]){box(.09,.7,.06,'#c9651f',{parent:T,p:[sd*.26,.12,.42]});box(.09,.05,.5,'#c9651f',{parent:T,p:[sd*.26,.46,0]})}
  box(.1,.12,.065,'#cfcfcf',{parent:T,p:[.26,.02,.45]});// tape on strap
  const lt=new THREE.Mesh(new THREE.PlaneGeometry(.34,.34),new THREE.MeshStandardMaterial({map:canvasTex(128,128,(g,w,h)=>{g.clearRect(0,0,w,h);g.fillStyle='#f4f4f4';g.beginPath();g.moveTo(74,8);g.lineTo(34,70);g.lineTo(62,70);g.lineTo(48,120);g.lineTo(96,52);g.lineTo(66,52);g.lineTo(84,8);g.closePath();g.fill();g.strokeStyle='#bbb';g.setLineDash([5,5]);g.lineWidth=3;g.stroke()}),transparent:true,roughness:.9,polygonOffset:true,polygonOffsetFactor:-2}));
  lt.position.set(.02,.05,.47);T.add(lt);
  const W=boneGroup(P,'LowerArmL');const wt=new THREE.Mesh(new THREE.CylinderGeometry(.12,.12,.12,12),mat('#151515'));W.add(wt);wt.position.set(0,-.38,0);P.watch=wt;
  return P}
function speedLines(t,k=1,col='rgba(255,255,255,.75)'){x.save();x.strokeStyle=col;for(let i=0;i<26;i++){const a=rnd(i)*6.28,r0=300+rnd(i+9)*200,L=200+rnd(i+3)*300,ph=(t*3+rnd(i+5))%1;x.lineWidth=3+rnd(i+1)*6;x.globalAlpha=k*(1-ph)*.8;
  x.beginPath();x.moveTo(540+Math.cos(a)*(r0+ph*500),960+Math.sin(a)*(r0+ph*500));x.lineTo(540+Math.cos(a)*(r0+L+ph*500),960+Math.sin(a)*(r0+L+ph*500));x.stroke()}x.restore()}
function spk(s,n,col='#ffd93b'){return Array.from({length:n},(_,i)=>{const m=new THREE.Mesh(new THREE.SphereGeometry(.05,6,4),GLOW(col));s.add(m);return m})}
function sparkUpd(arr,t,c,on){arr.forEach((m,i)=>{const ph=(t*.7+rnd(i))%1;const a=rnd(i+2)*6.28+t*.6,r=.6+rnd(i+4)*.9;m.visible=on;m.position.set(c[0]+Math.cos(a)*r,c[1]+ph*2.6,c[2]+Math.sin(a)*r);m.scale.setScalar((1-ph)*1.4)})}
function cake(s,x_,y_,z_){const g=new THREE.Group();g.position.set(x_,y_,z_);s.add(g);const c=new THREE.Mesh(new THREE.CylinderGeometry(.45,.45,.35,24),mat('#fff3e0'));c.position.y=.17;g.add(c);
  const c2=new THREE.Mesh(new THREE.CylinderGeometry(.46,.46,.08,24),mat('#e63946'));c2.position.y=.3;g.add(c2);const fl=[];
  [-.12,.12].forEach((xx,i)=>{const n=textPlane(i?'2':'1',.2,.26,{bg:'rgba(0,0,0,0)',fg:'#2f80ed',size:.9});n.position.set(xx,.5,0);g.add(n);const f=new THREE.Mesh(new THREE.SphereGeometry(.035,8,6),GLOW('#ffb703'));f.scale.y=1.6;f.position.set(xx,.7,0);g.add(f);fl.push(f)});
  const L=new THREE.PointLight('#ffb35a',3,4,1.5);L.position.set(0,.9,.2);g.add(L);g.userData.fl=fl;g.userData.L=L;return g}
const YMOM={q:'Casual2_Female',shirt:'#c77dff',pants:'#264653',hair:'#4a2c1a',hairStyle:'long',skin:'#e9b993',brow:'#3a2414'};
const YDAD={q:'Casual3_Male',shirt:'#457b9d',pants:'#2b2d42',hair:'#3a2414',skin:'#e9b993',brow:'#3a2414'};
function tears(s){const m=new THREE.MeshStandardMaterial({color:'#9fe0ff',emissive:'#4ab8ff',emissiveIntensity:.8,transparent:true,opacity:.85});return [0,1,2,3].map(i=>{const d=new THREE.Mesh(new THREE.SphereGeometry(.035,8,6),m);d.scale.y=1.4;s.add(d);return d})}
function tearUpd(arr,P,t,on=true){P.head.updateMatrixWorld(true);arr.forEach((d,i)=>{d.visible=on;const sd=i%2?1:-1;const k=((t*.55+i*.5)%1);const v=new THREE.Vector3(sd*.2,.42-k*.45,.6);P.head.localToWorld(v);d.position.copy(v)})}
function heroGlow(s,col){const L=new THREE.PointLight(col,0,5,1.5);s.add(L);return L}
function wallClock(s,p){const cv=document.createElement('canvas');cv.width=512;cv.height=200;const g=cv.getContext('2d');const tx=new THREE.CanvasTexture(cv);tx.colorSpace=THREE.SRGBColorSpace;
  const m=new THREE.Mesh(new THREE.PlaneGeometry(1.6,.62),new THREE.MeshBasicMaterial({map:tx}));m.position.set(...p);s.add(m);box(1.75,.76,.08,'#222',{p:[p[0],p[1],p[2]-.06]});let last='';
  m.userData.set=(txt,col='#ff3b3b')=>{if(txt===last)return;last=txt;g.fillStyle='#0b0b0b';g.fillRect(0,0,512,200);g.fillStyle=col;g.font='700 '+(txt.length>5?96:150)+'px R';g.textAlign='center';g.textBaseline='middle';g.fillText(txt,256,108);tx.needsUpdate=true};return m}
// ---------------- SHOTS ----------------
const NIGHTROOM={...NT2,hemi:.75};
function famRoom(){const s=newScene(NIGHTROOM);room(s,{dark:true,wall:'#5b6a8a'});const Y=yoav(0,.6,0,s);box(1.8,.9,1,'#7a5a3e',{p:[0,.45,2.1]});const C=cake(s,0,.9,2.0);const CL=wallClock(s,[2.4,3.4,-2.95]);
  const M=kid(YMOM,-1.45,1.35,2.03,s,1);const D=kid(YDAD,1.5,1.45,-2.06,s,1);return {s,Y,C,CL,M,D}}
{ // 0a town of heroes from above
  const s=newScene(DAYS);town(s);const F=[0,1,2].map(i=>kid(TOWNS[i+1],0,0,0,s));const tr=F.map(()=>spk(s,10,'#bde0fe'));
  S([0,0],{s,upd(t){const u=t-this.t0;F.forEach((P,i)=>{const a=u*.6+i*2.1;P.root.position.set(Math.sin(a)*(6+i*2),6+i*1.6+Math.sin(u*2+i),-8+Math.cos(a)*5);P.root.rotation.y=a+Math.PI/2;P.root.rotation.z=-.3;
      P.pose({expr:'laugh',blink:blink(t,i),armR:2.8,armL:2.8});sparkUpd(tr[i],t,[P.root.position.x,P.root.position.y-1,P.root.position.z],true)});
      camPath(cam,u,[[0,[0,16,24],[0,6,-10],46],[2.2,[0,4,10],[0,7,-6],46]])},ov(t){},capY:1600});
}
{ // 0b 12th birthday: blows candles, power ignites on his face
  const s=newScene(DAYS);town(s);const K=kid(TOWNS[4],0,-1,0,s);const C=cake(s,0,1.05,.25);box(1.6,1.05,.9,'#8d6e63',{p:[0,.52,.3]});const sp=spk(s,50,'#ffd93b');const GL=heroGlow(s,'#ffd93b');const T0=WT(0,8)-.15;
  S([0,5],{s,upd(t){const u=t-this.t0;const on=t>T0;C.userData.fl.forEach(f=>f.visible=!on);C.userData.L.intensity=on?0:3;GL.position.set(0,2.2,.3);GL.intensity=on?2.5+Math.sin(t*20)*.8:0;
      K.pose({expr:on?'laugh':'smile',blink:on?false:blink(t),talk:t>T0-.4&&t<T0?.6:0,armR:.3,armL:.3});sparkUpd(sp,t,[0,1.2,-1],on);
      camPath(cam,u,[[0,[0,2.5,3.4],[0,1.9,-1],40],[T0-this.t0,[0,2.35,2.4],[0,1.95,-1],36],[T0-this.t0+.8,[0,2.3,1.7],[0,2.0,-1],36]]);if(on&&t<T0+.25)shake(.04)},ov(t){},capY:1600});
}
{ // 0c Yossi: super speed, close on face and lightning
  const s=newScene(DAYS);town(s);const Y=kid(YOSSI,0,0,Math.PI,s);const sp=spk(s,40,'#fff3a0');const GL=heroGlow(s,'#fff3a0');
  S([0,10],{s,upd(t){const u=t-this.t0;const z=-u*22;Y.root.position.set(0,0,z);Y.pose({anim:'Run',at:t*1.8,expr:'laugh',blink:false});sparkUpd(sp,t*4,[0,1.2,z+.6],true);GL.position.set(0,2.2,z-1);GL.intensity=2.5;
      const k=clamp(u/1.5);cam.position.set(.3,2.0,z-lerp(3.8,2.8,k));cam.fov=lerp(46,40,k);cam.updateProjectionMatrix();cam.lookAt(0,1.85,z)},ov(t){speedLines(t)},capY:1600});
}
{ // 0d Noa: flight, close on face, glowing trail
  const s=newScene(DAYS);town(s);const N=kid(NOA,0,0,0,s);const tr=spk(s,40,'#ffc8dd');const GL=heroGlow(s,'#ff8fc7');
  S([0,13],{s,upd(t){const u=t-this.t0;const y=1+u*5;N.root.position.set(0,y,0);N.root.rotation.x=-.12;N.pose({expr:'laugh',blink:false,armR:.3,armL:.3});sparkUpd(tr,t*3,[0,y-.2,0],true);GL.position.set(0,y+1.8,1.2);GL.intensity=2.5;
      const k=clamp(u/1.4);cam.position.set(.4,y+1.9,lerp(3.8,2.8,k));cam.fov=lerp(46,40,k);cam.updateProjectionMatrix();cam.lookAt(0,y+1.95,0)},ov(t){},capY:1600});
}
{ // 1 "and me? I waited for this my whole life" – at the window, heroes flying outside
  const s=newScene(NIGHTROOM);room(s,{dark:true,wall:'#5b6a8a'});const Y=yoav(-3.4,-.5,Math.PI,s);const fl=[0,1].map(i=>{const m=new THREE.Mesh(new THREE.SphereGeometry(.12,8,6),GLOW(i?'#ffc8dd':'#bde0fe'));s.add(m);return m});
  const WL=new THREE.PointLight('#bde0fe',0,5,1.5);WL.position.set(-3.1,2.5,-1.6);s.add(WL);
  S([1,0],{s,upd(t){const u=t-this.t0;fl.forEach((m,i)=>{const p=((u*.7+i*.5)%1);m.position.set(-5+p*3.4,2.8+i*.6+Math.sin(p*6)*.2,-3.3)});WL.intensity=2.2+Math.sin(u*5)*.8;
      Y.pose({expr:u>1.4?'sad':'smile',blink:blink(t),armR:.3,armL:u>.6?1.2:.3,pitch:-.12});
      camPath(cam,u,[[0,[-2.8,2.25,-2.85],[-3.4,1.9,-.5],46],[3.2,[-2.9,2.22,-2.8],[-3.4,1.9,-.5],42]])},ov(t){},capY:1600});
}
{ // 2a at midnight, the whole family around me
  const F=famRoom();const {s,Y,C,CL,M,D}=F;
  S([2,0],{s,upd(t){const u=t-this.t0;CL.userData.set('23:59:57');[M,D].forEach((P,i)=>P.pose({expr:'smile',blink:blink(t,i),armR:.3,armL:.3}));Y.pose({expr:'smile',blink:blink(t),armR:.3,armL:.3});
      camPath(cam,u,[[0,[0,3.3,6.2],[0,1.9,.8],50],[2.6,[0,2.9,5.0],[0,1.9,.8],46]])},ov(t){},capY:1600});
}
const CNT=[WT(2,5),WT(2,6),WT(2,7)];
{ // 2b "three" – clock
  const {s,Y,CL}=famRoom();
  S([2,5],{s,upd(t){const u=t-this.t0;CL.userData.set('23:59:58');camPath(cam,u,[[0,[2.2,3.2,.4],[2.4,3.35,-2.95],34],[.9,[2.25,3.25,.0],[2.4,3.35,-2.95],32]])},ov(t){},capY:1600});
}
{ // 2c "two" – mom and dad holding breath
  const {s,M,D,Y}=famRoom();Y.root.visible=false;
  S([2,6],{s,upd(t){const u=t-this.t0;CL0(t);M.pose({expr:'worry',blink:false,armR:1.2,armL:1.2,armRz:.4,armLz:.4});D.pose({expr:'worry',blink:false,armR:.3,armL:.3});
      camPath(cam,u,[[0,[.9,2.5,.75],[-1.2,2.2,1.3],56],[.9,[.8,2.5,.8],[-1.2,2.22,1.3],54]])},ov(t){},capY:1600});
  function CL0(){}
}
{ // 2d "one" – my eyes squeezed shut, fists
  const {s,Y,CL}=famRoom();
  S([2,7],{s,upd(t){const u=t-this.t0;CL.userData.set(t<WT(3,0)-.5?'23:59:59':'00:00:00','#ff3b3b');
      Y.pose({expr:'worry',blink:true,armR:.9,armL:.9,armRz:-.3,armLz:-.3});if(t>WT(3,0)-.5)Y.pose({expr:'worry',blink:false,armR:.9,armL:.9});
      camPath(cam,u,[[0,[.3,2.3,3.4],[0,1.95,.6],34],[1.5,[.15,2.25,3.0],[0,1.98,.6],32]])},ov(t){},capY:1600});
}
{ // 3 "and nothing happened" – he looks at his hands
  const {s,Y,M,D,CL}=famRoom();
  S([3,0],{s,upd(t){const u=t-this.t0;CL.userData.set('00:00:01');const k=clamp(u/.5);M.pose({expr:'worry',blink:blink(t)});D.pose({expr:'worry',blink:blink(t,2)});
      Y.pose({expr:u>1?'sad':'worry',blink:blink(t),armR:.3+k*1.25,armL:.3+k*1.25,armRz:-.25,armLz:-.25,pitch:.3*k});
      camPath(cam,u,[[0,[.6,2.2,3.6],[0,1.7,.8],38],[1.6,[.4,2.2,3.2],[0,1.75,.8],36]])},ov(t){},capY:1600});
}
{ // 4a mom tried to smile, but tears in her eyes
  const {s,M,Y}=famRoom();Y.root.visible=false;const tr=tears(s);
  S([4,0],{s,upd(t){const u=t-this.t0;M.pose({expr:t>WT(4,3)?'smile':'sad',blink:blink(t),armR:.3,armL:.3});tearUpd(tr,M,t,t>WT(4,4));
      camPath(cam,u,[[0,[.9,2.5,.75],[-1.3,2.25,1.32],56],[1.8,[.75,2.5,.8],[-1.3,2.28,1.32],52]])},ov(t){},capY:1600});
}
{ // 4b my tear
  const {s,Y}=famRoom();const tr=tears(s);
  S([4,7],{s,upd(t){const u=t-this.t0;Y.pose({expr:'sad',blink:blink(t),armR:.3,armL:.3,pitch:.12});tearUpd(tr,Y,t,true);
      camPath(cam,u,[[0,[.25,2.3,3.4],[0,1.95,.6],34],[2.6,[.12,2.25,3.0],[0,1.98,.6],32]])},ov(t){},capY:1600});
}
