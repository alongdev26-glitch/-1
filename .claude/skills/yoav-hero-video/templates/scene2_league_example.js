// ================= יואב – סצנה 2: ליגת הגיבורים =================
window.CTXT='לדעתי יואב...';
const DAYS={top:'#4fa8ff',bot:'#cfeaff',fog:'#d8efff',near:40,far:160,sun:[-10,18,8],sunCol:'#fff2d6',sunI:2.5,hemi:1.25,shadowR:16,target:[0,0,0]};
const NT2={...NIGHT,top:'#060a1a',bot:'#18223f',hemi:1.0,sunI:1.5,far:160};
const YOAV={q:'Casual_Male',shirt:'#2f7d3a',pants:'#4b4b4b',hair:'#4a2c1a',skin:'#e9b993',brow:'#3a2414',iris:'#6b3e1e',recol:{Belt:'#4b4b4b'}};
const YOSSI={q:'Casual2_Male',shirt:'#e9c46a',pants:'#3a3f8f',hair:'#111',skin:'#d9a37a',brow:'#111'};
const NOA={q:'Casual_Female',shirt:'#ff70a6',pants:'#3d405b',hair:'#c9a227',hairStyle:'long',skin:'#f6d0b0'};
const dk=(P,t,ex='smile',o={})=>P.pose({expr:ex,blink:blink(t,P.root.id%5),armR:.3,armL:.3,...o});
function boneGroup(P,bn,pos){const g=new THREE.Group();P.body.updateMatrixWorld(true);const w=P.B[bn].getWorldPosition(new THREE.Vector3());P.body.worldToLocal(w);g.position.copy(w);if(pos)g.position.add(new THREE.Vector3(...pos));P.body.add(g);P.body.updateMatrixWorld(true);P.B[bn].attach(g);return g}
function yoav(x_,z_,ry,s){const P=kid(YOAV,x_,z_,ry,s);const T=boneGroup(P,'Torso');P.T=T;
  const OR=mat('#e07a2e',{rough:.8});const bp=new THREE.Group();T.add(bp);P.bp=bp;bp.position.set(0,-.05,-.46);
  const bb=new THREE.Mesh(new THREE.BoxGeometry(.78,.9,.36),OR);bb.castShadow=true;bp.add(bb);box(.6,.36,.12,'#c9651f',{parent:bp,p:[0,-.2,-.22]});box(.5,.06,.02,'#d8d8d8',{parent:bp,p:[0,.22,-.19]});
  for(const sd of[-1,1]){box(.09,.7,.06,'#c9651f',{parent:bp,p:[sd*.26,.17,.88]});box(.09,.05,.5,'#c9651f',{parent:bp,p:[sd*.26,.51,.46]})}
  box(.1,.12,.065,'#cfcfcf',{parent:bp,p:[.26,.07,.91]});// tape on strap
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

const RON={q:'Casual3_Male',shirt:'#d62828',pants:'#222',hair:'#111',skin:'#d9a37a',brow:'#111'};
const SUNSET={...DAYS,top:'#ff8a5b',bot:'#ffd29d',fog:'#ffc08a',sunCol:'#ffb070',sunI:1.7,sun:[-14,7,-10],hemi:.85};
function cape(P,col){const T=P.T||boneGroup(P,'Torso');P.T=T;const m=new THREE.Mesh(new THREE.PlaneGeometry(.95,1.5,1,6),new THREE.MeshStandardMaterial({color:col,side:THREE.DoubleSide,roughness:.7}));
  const pa=m.geometry.attributes.position;for(let i=0;i<pa.count;i++){const y=pa.getY(i);pa.setZ(i,-(.75-y)*(.75-y)*.18)}m.geometry.computeVertexNormals();m.position.set(0,-.55,-.44);m.rotation.x=.12;m.castShadow=true;T.add(m);return m}
function emblem(P,col){const T=P.T||boneGroup(P,'Torso');P.T=T;const e=new THREE.Mesh(new THREE.CircleGeometry(.16,5),new THREE.MeshStandardMaterial({color:col,emissive:col,emissiveIntensity:.4,polygonOffset:true,polygonOffsetFactor:-2}));e.position.set(0,.06,.46);e.rotation.z=Math.PI/2;T.add(e)}
function league(s){const Y=kid(YOSSI,-1.8,-24.6,0,s);cape(Y,'#1d3557');emblem(Y,'#fff3a0');const N=kid(NOA,1.8,-24.6,0,s);cape(N,'#7b2cbf');emblem(N,'#ffc8dd');const R=kid(RON,0,-25,0,s,.98);cape(R,'#111');emblem(R,'#ffd93b');return {Y,N,R}}
function hqTown(s){window.SIGN2='ליגת הגיבורים';const tw=town(s);window.SIGN2='דיל סיטי';
  for(const sd of[-1,1]){const f=new THREE.Mesh(new THREE.PlaneGeometry(1.4,2.4),mat(sd<0?'#d62828':'#1d3557'));f.position.set(sd*5.6,8.6,-26.7);s.add(f)}return tw}
function bagMesh(s){const g=new THREE.Group();s.add(g);const OR=mat('#e07a2e',{rough:.8});const b=new THREE.Mesh(new THREE.BoxGeometry(.64,.74,.3),OR);b.castShadow=true;g.add(b);box(.5,.3,.1,'#c9651f',{parent:g,p:[0,-.16,.18]});
  for(const sd of[-1,1])box(.08,.6,.05,'#c9651f',{parent:g,p:[sd*.2,.0,-.18]});return g}
// ---------------- SHOTS ----------------
{ // 2a next day, walking to the place every kid dreams of
  const s=newScene(DAYS);hqTown(s);const Y=yoav(0,-4,Math.PI,s);const F=[0,1].map(i=>kid(TOWNS[i+2],0,0,0,s));const tr=F.map(()=>spk(s,10,'#bde0fe'));
  S([0,0],{s,upd(t){const u=t-this.t0;const z=-4-u*1.3;Y.root.position.z=z;Y.pose({walk:u*6,expr:'smile',blink:blink(t),armR:.3,armL:.3});
      F.forEach((P,i)=>{const a=u*.7+i*2.8;P.root.position.set(Math.sin(a)*5,6.5+i,z-6+Math.cos(a)*3);P.root.rotation.y=a+Math.PI/2;P.pose({expr:'laugh',blink:false,armR:2.8,armL:.3});sparkUpd(tr[i],t,[P.root.position.x,P.root.position.y-.6,P.root.position.z],true)});
      cam.position.set(1.3,2.2,z-3.3);cam.fov=42;cam.updateProjectionMatrix();cam.lookAt(0,1.75,z)},ov(t){},capY:1600});
}
{ // 2b the headquarters of the Heroes League
  const s=newScene(DAYS);hqTown(s);const Y=yoav(-1.2,-17.5,Math.PI,s);const L=league(s);
  S([0,8],{s,upd(t){const u=t-this.t0;Y.pose({expr:'shock',blink:false,pitch:-.35,armR:.3,armL:.3});[L.Y,L.N,L.R].forEach((P,i)=>P.pose({expr:'smile',blink:blink(t,i),armR:i==2?.3:.3,armL:.3}));
      camPath(cam,u,[[0,[4.5,1.0,-12.5],[0,6,-28],50],[2.2,[3.6,1.1,-14.5],[0,7,-28],50]])},ov(t){},capY:1600});
}
{ // 2c gathered all my courage: "can I... join?"
  const s=newScene(DAYS);hqTown(s);const Y=yoav(0,-20.6,Math.PI,s);const L=league(s);const Q=WT(1,6)-.1;
  S([1,0],{s,upd(t){const u=t-this.t0;const ask=t>Q;Y.pose({expr:ask?'worry':'worry',blink:blink(t),armR:.85,armL:.85,armRz:-.25,armLz:-.25,talk:ask&&t<Q+1?Math.abs(Math.sin(u*12))*.4:0,pitch:ask?-.05:.15});
      [L.Y,L.N,L.R].forEach((P,i)=>dk(P,t,'smile'));
      camPath(cam,u,[[0,[.5,2.2,-23.4],[0,1.85,-20.6],40],[Q-this.t0,[.4,2.15,-23.1],[0,1.9,-20.6],36],[5,[.3,2.15,-22.9],[0,1.92,-20.6],34]])},
    ov(t){const Q=WT(1,6)-.1;if(t>Q)bubble(540,430,560,150,'"אפשר… להצטרף?"',58,1,pop(t,Q))},capY:1600});
}
{ // 2d they looked at me... then exploded laughing
  const s=newScene(DAYS);hqTown(s);const L=league(s);const LA=WT(2,3)-.1;
  S([2,0],{s,upd(t){const u=t-this.t0;const la=t>LA;[L.Y,L.N,L.R].forEach((P,i)=>P.pose({anim:'Idle',at:t,expr:la?'laugh':'smile',blink:la?false:blink(t,i),armR:la&&i!=1?2.4:.3,armL:.3,talk:la?Math.abs(Math.sin(u*14+i))*.5:0,pitch:la?-.15:0}));if(la&&t<LA+.2)shake(.02);
      camPath(cam,u,[[0,[.3,2.3,-18.6],[0,1.8,-24.8],58],[LA-this.t0,[.25,2.25,-19.0],[0,1.85,-24.8],56],[3,[.2,2.2,-19.3],[0,1.85,-24.8],54]])},
    ov(t){const LA=WT(2,4);if(t>LA)bubble(560,380,520,150,'"אתה? גיבור?! 😂"',58,0,pop(t,LA))},capY:1600});
}
{ // 2e Ron, the bully of the league
  const s=newScene(DAYS);hqTown(s);const L=league(s);
  S([3,0],{s,upd(t){const u=t-this.t0;const k=clamp(u/1.6);L.R.root.position.z=-25+k*2;L.R.pose(k>0&&k<1?{walk:u*5,expr:'laugh'}:{expr:'laugh',blink:blink(t),armR:.3,armL:.3});[L.Y,L.N].forEach((P,i)=>dk(P,t,'laugh'));
      camPath(cam,u,[[0,[.6,2.3,-20.6],[0,2.05,-24.6],40],[2.2,[.5,2.3,-20.4],[0,2.1,-23.2],38]])},ov(t){},capY:1600});
}
{ // 2f grabbed my bag and threw it to the sky
  const s=newScene(DAYS);hqTown(s);const Y=yoav(0,-20.6,Math.PI-.75,s);const R=kid(RON,0,-22.3,.75,s,.98);cape(R,'#111');emblem(R,'#ffd93b');const B=bagMesh(s);B.visible=false;
  const G=WT(3,5)-.1,TH=WT(3,9)-.1,UP=WT(3,10);
  S([3,5],{s,upd(t){const u=t-this.t0;const got=t>G;Y.bp.visible=!got;B.visible=got;
      R.pose({anim:'Idle',at:t,expr:'laugh',blink:false,armR:t>TH?2.9:(got?1.4:.3),armL:.3,talk:Math.abs(Math.sin(u*10))*.3});R.root.visible=t<UP+.35;
      if(got&&t<TH){const v=new THREE.Vector3(0,-.86,.1);R.arms[0].localToWorld(v);B.position.copy(v);B.rotation.set(0,0,0)}
      else if(t>=TH){const d=t-TH;B.position.set(.2+d*.5,3+d*4.2,-22.2+d*.4);B.rotation.set(d*5,d*2.5,d*3.5)}
      Y.pose({expr:got?'shock':'worry',blink:false,armR:.3,armL:.3,pitch:t>UP?-.55:0});
      camPath(cam,u,[[0,[4.0,2.4,-20.2],[0,1.8,-21.45],46],[TH-this.t0,[3.8,2.4,-20.3],[0,1.9,-21.45],44],[UP-this.t0+.35,[2.6,1.7,-23.0],[0,2.1,-20.6],44],[UP-this.t0+.36,[1.3,1.7,-23.0],[0,2.1,-20.6],44],[4,[1.2,1.65,-22.9],[0,2.15,-20.6],42]]);if(t>=TH&&t<UP+.35){cam.position.set(B.position.x+1.6,B.position.y-1.0,B.position.z+2.2);cam.fov=40;cam.updateProjectionMatrix();cam.lookAt(B.position)}},ov(t){const TH=WT(3,9)-.1,UP=WT(3,10);if(t>TH&&t<UP+.35)speedLines(t,.8)},capY:1600});
}
{ // 2g sunset: that's how my first day without powers ended
  const s=newScene(SUNSET);town(s);const Y=yoav(2.6,-6,-Math.PI/2+.3,s);Y.bp.visible=false;box(.7,.5,1.8,'#9e9e9e',{p:[3.0,.25,-6]});const B=bagMesh(s);B.position.set(6.45,4.3,-5.8);B.rotation.set(.3,.2,.5);
  S([4,0],{s,upd(t){const u=t-this.t0;Y.pose({anim:'SitDown',at:9,hold:true,expr:'sad',blink:blink(t),pitch:.15});
      camPath(cam,u,[[0,[-.4,1.7,-5.0],[2.6,1.25,-6],38],[3.2,[-1.6,2.2,-4.4],[2.9,1.6,-6],44]])},ov(t){},capY:1600});
}
