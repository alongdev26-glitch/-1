// ===== Blocky characters (replace the gltf models; same P / pose API) =====
const BM=(c,o={})=>new THREE.MeshStandardMaterial({color:c,roughness:.78,...o});
function bbox(w,h,d,m,par,x_=0,y_=0,z_=0){const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);b.position.set(x_,y_,z_);b.castShadow=true;b.receiveShadow=true;par.add(b);return b}
let BSEED=0;
function makeQ(o={}){BSEED++;const seed=BSEED;const ad=!!o.adult;
  const skin=o.skin||'#f2c49b',mS=BM(skin),mT=BM(o.shirt||'#3a86ff'),mP=BM(o.pants||'#2b2d42'),mH=BM(o.hair||'#2a1c12'),mSh=BM(o.shoes||'#2b2b30'),mSo=BM('#f2f2f2');
  const LH=ad?1.12:1.0,TH=ad?1.06:.98,TW=ad?1.0:.96,TD=.52,HS=ad?.86:.92,AL=ad?1.04:.95,AW=.38;
  const root=new THREE.Group(),body=new THREE.Group();root.add(body);
  // legs (pivot at hip)
  const legs=[-1,1].map(sd=>{const L=new THREE.Group();L.position.set(sd*.235,LH,0);body.add(L);
    if(o.shorts){bbox(.44,LH*.5,.48,mP,L,0,-LH*.25,0);bbox(.38,LH*.42,.42,mS,L,0,-LH*.7,0)}
    else if(o.skirt){bbox(.4,LH*.9,.44,mS,L,0,-LH*.5,0)}
    else bbox(.44,LH-.08,.48,mP,L,0,-(LH-.08)/2,0);
    bbox(.46,.18,.6,mSh,L,0,-LH+.14,.05);bbox(.48,.06,.62,mSo,L,0,-LH+.03,.05);return L});
  if(o.skirt){const sk=bbox(1.04,.42,.62,mP,body,0,LH-.12,0)}
  // torso
  const T=new THREE.Group();T.position.set(0,LH+TH/2,0);body.add(T);
  bbox(TW,TH,TD,mT,T);
  if(o.belt)bbox(TW+.02,.12,TD+.02,BM(o.belt),T,0,-TH/2+.08,0);
  if(o.tie){bbox(.14,.6,.04,BM(o.tieCol||'#b5179e'),T,0,.12,TD/2+.02)}
  if(o.jacket){bbox(.18,TH,TD+.02,BM(o.jacket),T,-TW/2+.09,0,0);bbox(.18,TH,TD+.02,BM(o.jacket),T,TW/2-.09,0,0)}
  // arms: [R(-x), L(+x)]; group pivot at shoulder; arms[i] anchor has fist at (0,-.85,0)
  const AP=[],arms=[],LA=[];
  [-1,1].forEach((sd,i)=>{const A=new THREE.Group();A.position.set(sd*(TW/2+AW/2+.01),TH/2-.14,0);T.add(A);AP.push(A);
    const sl=o.longSleeve?AL*.82:AL*.38;bbox(AW,sl,AW+.04,mT,A,0,-sl/2+.14,0);
    const rest=AL-sl;bbox(AW-.02,rest,AW,o.gloves?BM(o.gloves):mS,A,0,-sl+.14-rest/2,0);
    const la=new THREE.Group();la.position.set(0,-AL*.55,0);A.add(la);LA.push(la);
    const an=new THREE.Group();an.position.set(0,-AL+.14+.85,0);A.add(an);arms.push(an)});
  // head (origin at neck)
  const head=new THREE.Group();head.position.set(0,TH/2,0);T.add(head);
  const fc=document.createElement('canvas');fc.width=fc.height=512;const fg=fc.getContext('2d');const oc=document.createElement('canvas');oc.width=oc.height=512;const og=oc.getContext('2d');
  const ftex=new THREE.CanvasTexture(fc);ftex.colorSpace=THREE.SRGBColorSpace;ftex.anisotropy=8;const mF=new THREE.MeshStandardMaterial({map:ftex,roughness:.8});
  const hc=HS/2+.02;const H=new THREE.Mesh(new THREE.BoxGeometry(HS,HS,HS),[mS,mS,mS,mS,mF,mS]);H.position.y=hc;H.castShadow=true;head.add(H);
  const face={userData:{}};let last='';const base={skin,iris:o.iris,brow:o.brow||o.hair||'#3a2a1e'};
  face.userData.set=st=>{const k=JSON.stringify(st);if(k===last)return;last=k;drawFace2(og,{...base,...st});fg.fillStyle=skin;fg.fillRect(0,0,512,512);
    fg.save();fg.translate(256,256);fg.scale(.94,.94);fg.translate(-256,-286);fg.drawImage(oc,0,0);fg.restore();
    if(o.mustache){fg.fillStyle=o.hair||'#333';fg.fillRect(196,300,120,26)}ftex.needsUpdate=true};
  // hair
  const h2=HS/2,hb=(w,h,d,x_,y_,z_,rz=0,rx=0)=>{const b=bbox(w,h,d,mH,head,x_,hc+y_,z_);b.rotation.set(rx,0,rz);return b};
  const st=o.hair===null?'bald':(o.hairStyle||'short');
  if(st!=='bald'){hb(HS+.06,.16,HS+.06,0,h2+.06,0);hb(HS+.06,HS*.7,.08,0,h2-HS*.33,-h2-.04);}
  if(st==='short'||st==='messy'||st==='swept'){hb(.07,HS*.42,HS+.04,-h2-.035,h2-HS*.19,0);hb(.07,HS*.42,HS+.04,h2+.035,h2-HS*.19,0);hb(HS+.06,HS*.17,.07,0,h2-HS*.06,h2+.035)}
  if(st==='messy'){hb(.36,.16,.14,-.2,h2-HS*.17,h2+.05,.12);hb(.32,.15,.14,.17,h2-HS*.16,h2+.05,-.16);hb(.15,.3,.17,.05,h2+.27,.08,.45)}
  if(st==='spiky'){for(let i=0;i<5;i++)hb(.18,.32,.2,-.34+i*.17,h2+.24,(i%2?.08:-.14),(i-2)*.2);hb(.07,HS*.35,HS+.04,-h2-.035,h2-HS*.16,0);hb(.07,HS*.35,HS+.04,h2+.035,h2-HS*.16,0);hb(HS+.06,HS*.12,.07,0,h2-HS*.03,h2+.035)}
  if(st==='swept'){hb(.86,.22,.3,.06,h2+.2,.22,-.22,-.35);hb(.56,.2,.2,.2,h2+.32,0,-.4)}
  if(st==='long'){hb(.08,HS*1.05,HS*.9,-h2-.04,h2-HS*.5,-.04);hb(.08,HS*1.05,HS*.9,h2+.04,h2-HS*.5,-.04);hb(HS+.1,HS*1.3,.1,0,h2-HS*.62,-h2-.06);hb(HS*.62,HS*.17,.07,-.12,h2-HS*.06,h2+.035,.1);hb(HS*.3,HS*.11,.07,.3,h2-HS*.04,h2+.035);
    if(o.bow)bbox(.3,.18,.14,BM(o.bow),head,.3,hc+h2+.1,.18)}
  if(st==='buzz'){}
  if(o.beard){bbox(HS+.02,HS*.3,.1,mH,head,0,hc-h2+HS*.12,h2+.03);}
  if(o.cap){const cm=BM(o.capCol||'#1d3557');bbox(HS+.08,.2,HS+.08,cm,head,0,hc+h2+.1,0);bbox(HS*.8,.05,.36,cm,head,0,hc+h2+.02,h2+.16)}
  if(o.mask){bbox(HS+.04,.16,.06,BM(o.mask),head,0,hc+.1,h2+.025)}
  root.traverse(m=>{if(m.isMesh)m.frustumCulled=false});
  const B={Torso:T,Head:head,UpperArmR:AP[0],UpperArmL:AP[1],LowerArmR:LA[0],LowerArmL:LA[1],FistR:arms[0],FistL:arms[1],Hips:body};
  const _d=new THREE.Vector3(),DN=new THREE.Vector3(0,-1,0);
  function aim(A,a,az,sg){if(a==null){return false}az=az||0;if(a<.6&&Math.abs(az)<.2)return false;const zz=sg>0?az+.08:-az-.08;
    _d.set(Math.sin(zz),-Math.cos(zz)*Math.cos(a),Math.cos(zz)*Math.sin(a)).normalize();A.quaternion.setFromUnitVectors(DN,_d);return true}
  const P={root,body,head,arms,legs,torso:body,face,q:'blocky',B,T,blocky:true,o,HS,TD,TW,TH,
    pose(p={}){const tm=(window.QT+seed*.37);let lsw=0,asw=0,bob=0,lean=0,sit=0,vic=0,slump=0;
      legs.forEach(l=>l.rotation.set(0,0,0));AP.forEach(a=>a.rotation.set(0,0,0));T.rotation.set(0,0,0);head.rotation.set(0,0,0);body.position.set(0,0,body.position.z);
      if(p.walk!=null){const ST=2.16;const mv=P._p0?Math.hypot(root.position.x-P._p0.x,root.position.z-P._p0.z):0;let ph;
        if(mv>1e-3)ph=mv/(ST*root.scale.x);else{ph=p.walk/(2*Math.PI);if(P.auto!==false)body.position.z=ph*ST*(P.spd??1)}
        const c=ph*Math.PI*2;lsw=Math.sin(c)*.55;asw=-Math.sin(c)*.5;bob=Math.abs(Math.cos(c))*.05}
      else if(p.anim==='Run'||p.anim==='Run_Carry'){const c=(p.at??tm)*Math.PI*2/.7;lsw=Math.sin(c)*1.0;asw=-Math.sin(c)*1.1;bob=Math.abs(Math.cos(c))*.12;lean=.22}
      else if(p.anim==='SitDown'){sit=1}
      else if(p.anim==='Victory'||(p.expr==='laugh'&&(p.armR||0)>.5&&!p.noV)){vic=1}
      else if(p.expr==='sad'&&p.slump){slump=1}
      else if(p.anim==='Jump'){bob=Math.max(0,Math.sin((p.at??tm)*4))*.4}
      if(!p.anim&&p.walk==null){asw=Math.sin(tm*1.6)*.04}
      legs[0].rotation.x=lsw;legs[1].rotation.x=-lsw;
      if(sit){legs.forEach(l=>l.rotation.x=-1.5);body.position.y=-.02}
      T.rotation.x=lean+(slump?.25:0);body.position.y+=bob+(p.bob||0);body.rotation.z=p.lean||0;
      const r=!p.anim&&aim(AP[0],p.armR,p.armRz,1),l=!p.anim&&aim(AP[1],p.armL,p.armLz,-1);
      if(!r){AP[0].rotation.x=asw;AP[0].rotation.z=-.05}if(!l){AP[1].rotation.x=-asw;AP[1].rotation.z=.05}
      if(vic){AP[0].rotation.set(0,0,-2.7);AP[1].rotation.set(0,0,2.7)}
      if(p.anim==='Run'||p.anim==='Run_Carry'){AP[0].rotation.x=asw;AP[1].rotation.x=-asw}
      head.rotation.y=p.yaw||0;head.rotation.x=(p.pitch||0)*.8+(slump?.35:0)-(vic?.15:0);head.rotation.z=p.roll||0;
      T.scale.y=1+Math.sin(tm*2.2)*.008;
      if(P.sign){P.sign.position.set(-.9,-.6,.5)}
      face.userData.set({expr:p.expr,talk:+(p.talk||0).toFixed(2),blink:!!p.blink,wink:!!p.wink,look:p.look})}};
  P.pose({});return P}
// decal on torso front
function bDecal(P,draw,w=.42,y_=.08){const c=document.createElement('canvas');c.width=c.height=128;draw(c.getContext('2d'));const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;
  const m=new THREE.Mesh(new THREE.PlaneGeometry(w,w),new THREE.MeshStandardMaterial({map:t,transparent:true,roughness:.7,polygonOffset:true,polygonOffsetFactor:-2}));m.position.set(0,y_,P.TD/2+.006);P.T.add(m);return m}
const D_BOLT=(col='#fff')=>x=>{x.fillStyle=col;x.beginPath();x.moveTo(72,8);x.lineTo(36,70);x.lineTo(62,70);x.lineTo(50,120);x.lineTo(94,52);x.lineTo(66,52);x.lineTo(82,8);x.fill()};
const D_STAR=col=>x=>{x.fillStyle=col;x.beginPath();for(let i=0;i<10;i++){const r=i%2?24:56,a=-Math.PI/2+i*Math.PI/5;x.lineTo(64+r*Math.cos(a),66+r*Math.sin(a))}x.fill()};
const D_PENT=col=>x=>{x.fillStyle=col;x.beginPath();for(let i=0;i<5;i++){const a=-Math.PI/2+i*2*Math.PI/5;x.lineTo(64+56*Math.cos(a),68+56*Math.sin(a))}x.fill()};
const D_DUMB=col=>x=>{x.fillStyle=col;x.fillRect(30,56,68,14);x.fillRect(14,36,20,54);x.fillRect(94,36,20,54);x.fillRect(4,46,12,34);x.fillRect(112,46,12,34)};
const D_CIRC=col=>x=>{x.fillStyle=col;x.beginPath();x.arc(64,64,56,0,7);x.fill()};
function cape(P,col){const cm=BM(col,{side:THREE.DoubleSide});const C=new THREE.Group();C.position.set(0,P.TH/2-.02,-P.TD/2-.04);P.T.add(C);const LH=P.o.adult?1.12:1.0;
  const ch=P.TH+LH*.85;const m=bbox(P.TW+.16,ch,.05,cm,C,0,-ch/2,0);m.rotation.x=.07;bbox(P.TW+.24,.14,.34,cm,C,0,0,.14);P.capeM=C;return C}
function emblem(P,col){if(typeof col==='function')return bDecal(P,col);const sym=P.o===YOSSI?D_BOLT('#26306e'):P.o===NOA?D_STAR('#fff'):P.o===RON?D_DUMB('#ffd93b'):null;return sym?bDecal(P,sym):bDecal(P,D_CIRC(col),.34)}
