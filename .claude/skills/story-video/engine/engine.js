import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
export {THREE};
export const W=1080,H=1920;
export const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
export const ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
export const eout=t=>1-Math.pow(1-t,3);
export const back=t=>{const c1=1.9,c3=c1+1;return 1+c3*Math.pow(t-1,3)+c1*Math.pow(t-1,2)};
export function rnd(i){const s=Math.sin(i*127.1+311.7)*43758.5453;return s-Math.floor(s)}
export const lerp=(a,b,k)=>a+(b-a)*k;

const matCache={};
export function mat(col,o={}){const k=col+JSON.stringify(o);if(!o.nocache&&matCache[k])return matCache[k];
  const m=new THREE.MeshStandardMaterial({color:col,roughness:o.rough??.75,metalness:o.metal??0,emissive:o.emissive||0x000000,emissiveIntensity:o.ei??1,transparent:!!o.opacity,opacity:o.opacity??1});
  if(!o.nocache)matCache[k]=m;return m}
const geoCache={};
export function rbox(w,h,d,r=.06){const k=[w,h,d,r].join();if(!geoCache[k])geoCache[k]=r>0?new RoundedBoxGeometry(w,h,d,2,Math.min(r,w/2-.001,h/2-.001,d/2-.001)):new THREE.BoxGeometry(w,h,d);return geoCache[k]}
export function box(w,h,d,col,o={}){const m=new THREE.Mesh(rbox(w,h,d,o.r??.05),o.mat||mat(col,o));m.castShadow=o.cast??true;m.receiveShadow=o.recv??true;if(o.p)m.position.set(...o.p);if(o.parent)o.parent.add(m);else if(globalThis.__S)globalThis.__S.add(m);return m}
export function pyramid(w,h,d,col,o={}){const g=new THREE.ConeGeometry(Math.SQRT1_2,1,4,1);g.rotateY(Math.PI/4);const m=new THREE.Mesh(g,mat(col,o));m.scale.set(w,h,d);m.castShadow=true;m.receiveShadow=true;if(o.p)m.position.set(...o.p);if(o.parent)o.parent.add(m);else if(globalThis.__S)globalThis.__S.add(m);return m}

export function canvasTex(w,h,fn){const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');fn(g,w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t}
export function textPlane(text,w,h,{bg='#fff',fg='#111',size=.7,px=512,border=null,emissive=false}={}){
  const ch=Math.round(px*h/w);
  const tex=canvasTex(px,ch,(g,cw,chh)=>{if(bg){g.fillStyle=bg;g.fillRect(0,0,cw,chh)}if(border){g.strokeStyle=border;g.lineWidth=chh*.08;g.strokeRect(0,0,cw,chh)}
    g.fillStyle=fg;g.font=`700 ${Math.round(chh*size)}px R`;g.textAlign='center';g.textBaseline='middle';g.direction='rtl';g.fillText(text,cw/2,chh*.54)});
  const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),emissive?new THREE.MeshBasicMaterial({map:tex,transparent:!bg}):new THREE.MeshStandardMaterial({map:tex,roughness:.8,transparent:!bg}));return m}

// ---------- faces ----------
function rr(g,X,Y,w,h,r){g.beginPath();g.roundRect(X,Y,w,h,r);g.fill()}
export function drawPersonFace(g,st){
  g.clearRect(0,0,256,256);const lx=(st.look?.[0]||0)*10,ly=(st.look?.[1]||0)*8;const ex=st.expr||'smile';
  // eyes
  g.fillStyle='#1b1b22';
  for(const s of [-1,1]){const cx=128+s*46+lx,cy=112+ly;
    if(st.blink||(st.wink&&s===1)){g.fillRect(cx-16,cy-3,32,7)}
    else{const eh=ex==='shock'?52:40;rr(g,cx-14,cy-eh/2,28,eh,12);g.fillStyle='#fff';rr(g,cx-6,cy-eh/2+7,9,11,4);g.fillStyle='#1b1b22'}}
  // brows
  g.strokeStyle='#2a1c12';g.lineWidth=9;g.lineCap='round';
  for(const s of [-1,1]){const cx=128+s*46;g.beginPath();
    if(ex==='angry'){g.moveTo(cx-s*-18,68);g.lineTo(cx+s*-18,84)}
    else if(ex==='sad'||ex==='worry'){g.moveTo(cx-s*-18,80);g.lineTo(cx+s*-18,68)}
    else if(ex==='shock'){g.moveTo(cx-18,62);g.lineTo(cx+18,62)}
    else{g.moveTo(cx-18,74);g.lineTo(cx+18,72)}g.stroke()}
  // cheeks
  if(ex==='smile'||ex==='laugh'){g.fillStyle='rgba(255,120,120,.35)';g.beginPath();g.ellipse(60,160,18,11,0,0,7);g.ellipse(196,160,18,11,0,0,7);g.fill()}
  // mouth
  const tk=st.talk||0;g.fillStyle='#5a1a1a';g.strokeStyle='#5a1a1a';g.lineWidth=8;
  if(tk>.05||ex==='shock'||ex==='laugh'){const mh=ex==='shock'?40:ex==='laugh'?34:8+tk*38;g.beginPath();g.ellipse(128,182,ex==='shock'?20:28,mh/2,0,0,7);g.fill();
    if(mh>18){g.fillStyle='#e86a6a';g.beginPath();g.ellipse(128,182+mh/4,14,mh/5,0,0,7);g.fill()}}
  else if(ex==='sad'){g.beginPath();g.arc(128,200,24,Math.PI*1.15,Math.PI*1.85);g.stroke()}
  else if(ex==='flat'||ex==='worry'){g.beginPath();g.moveTo(108,182);g.lineTo(148,182);g.stroke()}
  else{g.beginPath();g.arc(128,166,28,Math.PI*.15,Math.PI*.85);g.stroke()}
}
export function drawCatFace(g,st){
  g.clearRect(0,0,256,256);const lx=(st.look?.[0]||0)*12;const eye=st.eye||'#9be15d';
  for(const s of [-1,1]){const cx=128+s*52,cy=110;
    if(st.closed||st.blink||(st.wink&&s===1)){g.strokeStyle='#1b1b22';g.lineWidth=8;g.lineCap='round';g.beginPath();g.arc(cx,cy-6,20,Math.PI*.15,Math.PI*.85);g.stroke()}
    else{g.fillStyle='#1b1b22';rr(g,cx-26,cy-30,52,60,20);g.fillStyle=eye;rr(g,cx-21,cy-25,42,50,16);g.fillStyle='#111';rr(g,cx-7+lx,cy-22,14,44,7);g.fillStyle='#fff';rr(g,cx+3+lx,cy-18,10,12,4)}}
  g.fillStyle=st.muz||'#fff3e6';g.beginPath();g.ellipse(108,176,34,26,0,0,7);g.ellipse(148,176,34,26,0,0,7);g.fill();
  // nose
  g.fillStyle='#ff8fa3';g.beginPath();g.moveTo(112,150);g.lineTo(144,150);g.lineTo(128,166);g.fill();
  // mouth
  const tk=st.talk||0;g.strokeStyle='#2a1a1a';g.lineWidth=6;g.lineCap='round';
  if(tk>.05){g.fillStyle='#5a1a1a';g.beginPath();g.ellipse(128,184,20,6+tk*20,0,0,7);g.fill();g.fillStyle='#ff8fa3';g.beginPath();g.ellipse(128,190+tk*6,10,4+tk*6,0,0,7);g.fill()}
  else{g.beginPath();g.arc(114,168,14,0,Math.PI*.9);g.stroke();g.beginPath();g.arc(142,168,14,Math.PI*.1,Math.PI);g.stroke()}
  if(st.dog){g.fillStyle='#1b1b22';g.beginPath();g.ellipse(128,150,22,15,0,0,7);g.fill();return}
  // whiskers
  g.strokeStyle='rgba(30,30,30,.7)';g.lineWidth=4;for(const s of[-1,1])for(let i=0;i<3;i++){g.beginPath();g.moveTo(128+s*40,164+i*10);g.lineTo(128+s*122,150+i*18);g.stroke()}
}
function facePlane(size,drawFn,st0){const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');drawFn(g,st0);
  const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=8;
  const m=new THREE.Mesh(new THREE.PlaneGeometry(size,size),new THREE.MeshStandardMaterial({map:tex,transparent:true,roughness:.6,polygonOffset:true,polygonOffsetFactor:-2}));
  let last='';m.userData.set=st=>{const k=JSON.stringify(st);if(k===last)return;last=k;drawFn(g,st);tex.needsUpdate=true};return m}

// ---------- person ----------
export function makePersonOld(o={}){
  const skin=o.skin||'#f2c49b',shirt=o.shirt||'#3b82f6',pants=o.pants||'#25324d',hair=o.hair||'#3a2a1e',shoes=o.shoes||'#222';
  const root=new THREE.Group(),body=new THREE.Group();root.add(body);
  const legs=[],arms=[];
  for(const s of[-1,1]){const lg=new THREE.Group();lg.position.set(s*.21,.95,0);body.add(lg);box(.4,.82,.42,pants,{p:[0,-.41,0],parent:lg});box(.42,.16,.5,shoes,{p:[0,-.86,.04],parent:lg});legs.push(lg)}
  const torso=box(.86,.95,.46,shirt,{p:[0,1.42,0],parent:body,r:.08});
  if(o.tie)box(.12,.5,.03,'#d62828',{p:[0,1.5,.245],parent:body,r:.01});
  for(const s of[-1,1]){const ag=new THREE.Group();ag.position.set(s*.62,1.82,0);body.add(ag);box(.34,.62,.38,shirt,{p:[0,-.27,0],parent:ag});box(.32,.32,.34,skin,{p:[0,-.72,0],parent:ag});arms.push(ag)}
  const head=new THREE.Group();head.position.set(0,1.92,0);body.add(head);
  box(.84,.84,.8,skin,{p:[0,.44,0],parent:head,r:.1});
  const hs=o.hairStyle||'short';
  if(hs!=='bald'){box(.9,.24,.86,hair,{p:[0,.86,-.01],parent:head,r:.06});box(.9,.55,.2,hair,{p:[0,.6,-.34],parent:head,r:.05});
    for(const s of[-1,1])box(.08,.32,.6,hair,{p:[s*.44,.68,-.1],parent:head,r:.03});
    if(hs==='long')box(.94,.9,.24,hair,{p:[0,.35,-.36],parent:head,r:.06});
    if(hs==='long')for(const s of[-1,1])box(.1,.8,.5,hair,{p:[s*.46,.35,-.15],parent:head,r:.04})}
  if(o.cap){box(.92,.26,.9,o.cap,{p:[0,.92,0],parent:head,r:.08});box(.8,.06,.4,o.cap,{p:[0,.82,.55],parent:head,r:.03})}
  if(o.mustache)box(.34,.07,.04,hair,{p:[0,.3,.42],parent:head,r:.02});
  const face=facePlane(.8,drawPersonFace,{});face.position.set(0,.44,.405);head.add(face);
  root.traverse(m=>{if(m.isMesh&&m!==face){m.castShadow=true;m.receiveShadow=true}});
  const P={root,body,head,arms,legs,torso,face,
    pose(p={}){const w=p.walk;const sw=w!=null?Math.sin(w):0;
      legs[0].rotation.x=sw*.55;legs[1].rotation.x=-sw*.55;body.position.y=w!=null?Math.abs(Math.cos(w))*.06:(p.bob||0);
      arms[0].rotation.x=-(p.armR??(w!=null?-sw*.5:0));arms[1].rotation.x=-(p.armL??(w!=null?sw*.5:0));
      arms[0].rotation.z=p.armRz??0;arms[1].rotation.z=-(p.armLz??0);
      head.rotation.y=p.yaw||0;head.rotation.x=p.pitch||0;head.rotation.z=p.roll||0;body.rotation.z=p.lean||0;
      face.userData.set({expr:p.expr,talk:+(p.talk||0).toFixed(2),blink:!!p.blink,wink:!!p.wink,look:p.look})}};
  P.pose({});return P}

// ---------- cat ----------
let simpleFaceTex=null;
export function makeCat(o={}){
  const fur=o.fur||'#f4a259',dark=o.dark||new THREE.Color(fur).multiplyScalar(.7).getStyle(),light=o.light||'#fff3e6';
  const root=new THREE.Group(),body=new THREE.Group();root.add(body);const walk=o.pose==='walk';
  const legs=[],tail=[];let head=new THREE.Group(),chest;
  if(!walk){
    box(.78,.56,.78,fur,{p:[0,.3,-.05],parent:body,r:.14});
    chest=box(.62,.62,.5,fur,{p:[0,.72,.1],parent:body,r:.12});
    if(!o.simple)box(.36,.5,.04,light,{p:[0,.66,.36],parent:body,r:.02,cast:false});
    for(const s of[-1,1]){const lg=new THREE.Group();lg.position.set(s*.17,.6,.3);body.add(lg);box(.16,.58,.16,fur,{p:[0,-.3,0],parent:lg,r:.05});if(!o.simple)box(.18,.1,.2,light,{p:[0,-.56,.03],parent:lg,r:.04});legs.push(lg)}
    for(const s of[-1,1])box(.3,.22,.42,fur,{p:[s*.34,.12,.12],parent:body,r:.08});
    head.position.set(0,1.02,.14);
  }else{
    box(.56,.5,1.2,fur,{p:[0,.72,0],parent:body,r:.14});
    if(!o.simple)box(.46,.06,.9,light,{p:[0,.47,0],parent:body,r:.02,cast:false});
    for(const [sx,sz] of[[-1,1],[1,1],[-1,-1],[1,-1]]){const lg=new THREE.Group();lg.position.set(sx*.17,.62,sz*.42);body.add(lg);box(.16,.6,.16,fur,{p:[0,-.3,0],parent:lg,r:.05});legs.push(lg)}
    head.position.set(0,.92,.62);
  }
  body.add(head);
  box(.74,.62,.62,fur,{p:[0,.3,0],parent:head,r:.14});
  if(o.dog){for(const s of[-1,1]){const e=box(.14,.42,.24,dark,{p:[s*.42,.35,-.02],parent:head,r:.05});e.rotation.z=s*.25}box(.36,.24,.3,fur,{p:[0,.14,.38],parent:head,r:.08});box(.14,.09,.05,'#1b1b22',{p:[0,.22,.54],parent:head,r:.03})}
  else for(const s of[-1,1]){const e=pyramid(.24,.3,.14,fur,{p:[s*.24,.72,-.05],parent:head});e.rotation.z=-s*.15;
    if(!o.simple){const ei=pyramid(.13,.18,.06,'#ffb3c1',{p:[s*.24,.68,.03],parent:head});ei.rotation.z=-s*.15}}
  if(o.stripes!==false&&!o.simple&&!o.dog){for(let i=0;i<3;i++)box(.1,.05,.3,dark,{p:[(i-1)*.18,.62,0],parent:head,r:.02,cast:false})}
  // tail
  let tg=new THREE.Group();tg.position.set(0,walk?.85:.2,walk?-.58:-.4);body.add(tg);let par=tg;
  for(let i=0;i<(o.simple?1:4);i++){const seg=new THREE.Group();seg.position.set(0,i?.22:0,0);par.add(seg);box(.14,.26,.14,i===3?dark:fur,{p:[0,.11,0],parent:seg,r:.05});tail.push(seg);par=seg}
  if(!walk)tg.rotation.x=-1.2;else tg.rotation.x=-.4;
  let face;
  if(o.simple){if(!simpleFaceTex){simpleFaceTex=canvasTex(256,256,(g)=>drawCatFace(g,{}))}
    face=new THREE.Mesh(new THREE.PlaneGeometry(.62,.62),new THREE.MeshStandardMaterial({map:simpleFaceTex,transparent:true,roughness:.6,polygonOffset:true,polygonOffsetFactor:-2}));face.userData.set=()=>{}}
  else face=facePlane(.62,drawCatFace,{eye:o.eye,muz:light,dog:o.dog});
  face.position.set(0,.3,.315);head.add(face);
  const acc={};
  const neck=new THREE.Group();neck.position.copy(walk?new THREE.Vector3(0,.78,.6):new THREE.Vector3(0,.98,.36));body.add(neck);
  if(o.tie){box(.3,.1,.08,'#fff',{p:[0,0,0],parent:neck,r:.03});box(.12,.12,.08,'#d62828',{p:[0,-.06,.03],parent:neck,r:.03});const tb=box(.14,walk?.3:.42,.04,'#d62828',{p:[0,walk?-.22:-.3,.06],parent:neck,r:.02});if(walk)tb.rotation.x=.3;acc.tie=neck}
  if(o.specs){const sp=new THREE.Group();sp.position.set(0,.36,.34);head.add(sp);for(const s of[-1,1]){const r=new THREE.Mesh(new THREE.TorusGeometry(.12,.022,8,4),mat('#222'));r.rotation.z=Math.PI/4;r.position.x=s*.16;sp.add(r)}box(.1,.03,.03,'#222',{p:[0,.02,0],parent:sp,r:0});acc.specs=sp}
  if(o.shades!=null){const sp=new THREE.Group();head.add(sp);for(const s of[-1,1])box(.26,.16,.04,'#0b0b0b',{p:[s*.16,0,0],parent:sp,r:.03,rough:.2,metal:.4});box(.62,.04,.04,'#0b0b0b',{p:[0,.06,0],parent:sp,r:.01});acc.shades=sp}
  if(o.crown!=null){const cr=new THREE.Group();head.add(cr);const gold=mat('#ffc83d',{metal:.7,rough:.25,emissive:'#7a4b00',ei:.5});
    const band=new THREE.Mesh(new THREE.CylinderGeometry(.27,.27,.16,10,1,true),gold);band.material.side=THREE.DoubleSide;cr.add(band);
    for(let i=0;i<5;i++){const a=i/5*Math.PI*2;const c=new THREE.Mesh(new THREE.ConeGeometry(.07,.2,4),gold);c.position.set(Math.cos(a)*.25,.16,Math.sin(a)*.25);cr.add(c);
      const j=new THREE.Mesh(new THREE.SphereGeometry(.035,8,6),mat(['#e63946','#4cc9f0','#80ed99'][i%3],{emissive:['#e63946','#4cc9f0','#80ed99'][i%3],ei:.6}));j.position.set(Math.cos(a)*.27,0,Math.sin(a)*.27);cr.add(j)}
    acc.crown=cr}
  root.traverse(m=>{if(m.isMesh&&m!==face){m.castShadow=true;m.receiveShadow=true}});
  if(o.simple)root.traverse(m=>{if(m.isMesh)m.castShadow=false});
  const C={root,body,head,legs,tail,face,acc,
    pose(p={}){const t=p.t||0,seed=o.seed||0;
      tail.forEach((s,i)=>{s.rotation.z=Math.sin(t*2.2+seed+i*.6)*.25;s.rotation.x=walk?.15:.35});
      if(walk&&p.walk!=null){const sw=Math.sin(p.walk);legs[0].rotation.x=sw*.5;legs[3].rotation.x=sw*.5;legs[1].rotation.x=-sw*.5;legs[2].rotation.x=-sw*.5;body.position.y=Math.abs(Math.cos(p.walk))*.04}
      head.rotation.y=p.yaw||0;head.rotation.x=p.pitch||0;head.rotation.z=p.roll??Math.sin(t*1.3+seed)*.05;
      body.scale.y=1+(p.breath??Math.sin(t*2+seed)*.015);
      if(!walk&&legs.length&&p.paw!=null){legs[0].rotation.x=-p.paw}
      face.userData.set({talk:+(p.talk||0).toFixed(2),blink:!!p.blink,wink:!!p.wink,closed:!!p.closed,look:p.look,eye:o.eye,muz:light,dog:o.dog})}};
  C.pose({});return C}

// ---------- environment ----------
export function skyTex(top,bot,mid){return canvasTex(16,256,(g)=>{const gr=g.createLinearGradient(0,0,0,256);gr.addColorStop(0,top);if(mid)gr.addColorStop(.6,mid);gr.addColorStop(1,bot);g.fillStyle=gr;g.fillRect(0,0,16,256)})}
export function newScene({top='#5fb4ff',bot='#d8f0ff',fog='#d8f0ff',near=25,far=90,night=false,sun=[12,22,10],sunCol='#fff4e0',sunI=2.6,hemi=1.3,shadowR=14,target=[0,0,0]}={}){
  const s=new THREE.Scene();globalThis.__S=s;s.background=skyTex(top,bot);s.fog=new THREE.Fog(fog,near,far);
  const h=new THREE.HemisphereLight(night?'#4060a0':'#cfe8ff',night?'#1a1530':'#a08a6a',hemi);s.add(h);
  const d=new THREE.DirectionalLight(sunCol,sunI);d.position.set(...sun);d.target.position.set(...target);s.add(d.target);d.castShadow=true;d.shadow.mapSize.set(2048,2048);
  const sc=d.shadow.camera;sc.left=-shadowR;sc.right=shadowR;sc.top=shadowR;sc.bottom=-shadowR;sc.near=1;sc.far=80;d.shadow.bias=-.0005;d.shadow.normalBias=.03;d.shadow.radius=4;s.add(d);
  s.userData={hemi:h,sun:d};return s}
export function ground(s,col='#8fd16a',size=200,y=0){const m=new THREE.Mesh(new THREE.PlaneGeometry(size,size),mat(col,{rough:.95}));m.rotation.x=-Math.PI/2;m.position.y=y;m.receiveShadow=true;s.add(m);return m}
const WIN_LIT=new THREE.MeshStandardMaterial({color:'#ffd27a',emissive:'#ffb84d',emissiveIntensity:1.4});
export function house(s,x,z,{w=4,h=4,d=4,col='#f4d6b0',roof='#c8553d',rotY=0,night=false,door='#7a4a2a',floors=null}={}){
  const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=rotY;s.add(g);
  box(w,h,d,col,{p:[0,h/2,0],parent:g,r:.08});
  pyramid(w*1.12,h*.55,d*1.12,roof,{p:[0,h+h*.55/2,0],parent:g});
  box(w*.22,1.3,.12,door,{p:[0,.65,d/2+.02],parent:g,r:.04});
  const fl=floors||Math.max(1,Math.round(h/2.2));const cols=Math.max(2,Math.round(w/1.6));
  for(let f=0;f<fl;f++)for(let c=0;c<cols;c++){const wx=(c-(cols-1)/2)*(w/cols),wy=f===0?2.4:2.4+f*(h-2.2)/Math.max(1,fl-1)*.9;if(f===0&&Math.abs(wx)<w*.2)continue;if(wy>h-.5)continue;
    const lit=night&&rnd(x*7+z*3+f*5+c)>.35;const wm=box(.62,.74,.08,'#fff',{p:[wx,wy,d/2+.02],parent:g,r:.02});
    const pane=new THREE.Mesh(rbox(.5,.62,.06,.01),lit?WIN_LIT:mat(night?'#1d2a44':'#7fc8f8',{rough:.15,metal:.3}));pane.position.set(wx,wy,d/2+.05);g.add(pane)}
  return g}
export function tree(s,x,z,sc=1,col='#4caf50'){const g=new THREE.Group();g.position.set(x,0,z);g.scale.setScalar(sc);s.add(g);box(.35,1.6,.35,'#7a5230',{p:[0,.8,0],parent:g,r:.05});
  box(1.8,1.2,1.8,col,{p:[0,2.1,0],parent:g,r:.15});box(1.3,.9,1.3,new THREE.Color(col).offsetHSL(0,0,.06).getStyle(),{p:[0,3,0],parent:g,r:.15});return g}
export function lamp(s,x,z,on=false){const g=new THREE.Group();g.position.set(x,0,z);s.add(g);box(.14,3.6,.14,'#333a44',{p:[0,1.8,0],parent:g,r:.03});
  const b=box(.4,.3,.4,on?'#ffe6a8':'#ddd',{p:[0,3.7,0],parent:g,r:.05,emissive:on?'#ffcc66':0x000000,ei:on?2:0});if(on){const L=new THREE.PointLight('#ffcc77',12,9,1.6);L.position.set(0,3.4,0);g.add(L)}return g}
export function cloud(s,x,y,z,sc=1){const g=new THREE.Group();g.position.set(x,y,z);g.scale.setScalar(sc);s.add(g);const m=mat('#ffffff',{rough:1,emissive:'#ffffff',ei:.35});
  [[0,0,0,3,1.4,2],[1.6,.4,0,2.4,1.6,1.8],[-1.7,.2,.2,2.2,1.2,1.6],[.4,.9,0,2,1.2,1.6]].forEach(([a,b,c,w,h,d])=>{const q=new THREE.Mesh(rbox(w,h,d,.5),m);q.position.set(a,b,c);g.add(q)});return g}
export function road(s,z0=-80,z1=30,w=6,night=false){const r=new THREE.Mesh(new THREE.PlaneGeometry(w,z1-z0),mat(night?'#2b2f3a':'#5d6470',{rough:.9}));r.rotation.x=-Math.PI/2;r.position.set(0,.01,(z0+z1)/2);r.receiveShadow=true;s.add(r);
  for(let z=z0;z<z1;z+=3){const d=new THREE.Mesh(new THREE.PlaneGeometry(.18,1.4),mat('#f5f5f5'));d.rotation.x=-Math.PI/2;d.position.set(0,.02,z);s.add(d)}
  for(const sx of[-1,1]){const sw=new THREE.Mesh(rbox(2.2,.18,z1-z0,.02),mat(night?'#555b66':'#c9ccd3'));sw.position.set(sx*(w/2+1.1),.09,(z0+z1)/2);sw.receiveShadow=true;s.add(sw)}}
function pull(p,l){const K=window.CAMK??1.3;const dx=p[0]-l[0],dy=p[1]-l[1],dz=p[2]-l[2];const d=Math.hypot(dx,dy,dz);const f=1+(K-1)*clamp((5-d)/2.5);return [l[0]+dx*f,l[1]+dy*f,l[2]+dz*f]}
export function camAt(cam,pos,look){cam.position.set(...pull(pos,look));cam.lookAt(...look)}
export function camPath(cam,t,keys){let i=0;while(i<keys.length-2&&t>keys[i+1][0])i++;const a=keys[i],b=keys[Math.min(i+1,keys.length-1)];const k=a===b?0:ease(clamp((t-a[0])/(b[0]-a[0])));
  const p=a[1].map((v,j)=>lerp(v,b[1][j],k)),l=a[2].map((v,j)=>lerp(v,b[2][j],k));cam.position.set(...pull(p,l));cam.lookAt(...l);if(a[3]!=null){cam.fov=lerp(a[3],b[3]??a[3],k);cam.updateProjectionMatrix()}}
export function project(obj,cam,off=[0,0,0]){const v=new THREE.Vector3();obj.getWorldPosition(v);v.x+=off[0];v.y+=off[1];v.z+=off[2];v.project(cam);return[(v.x+1)/2*W,(1-v.y)/2*H]}

// ---------- person v2 (smooth, polished) ----------
const G2={};function cap(r,l){const k='c'+r+'_'+l;return G2[k]||(G2[k]=new THREE.CapsuleGeometry(r,l,8,18))}
function sph(r,ws=28,hs=20){const k='s'+r+ws;return G2[k]||(G2[k]=new THREE.SphereGeometry(r,ws,hs))}
function M(col,rough=.62,o={}){return mat(col,{rough,...o})}
function mesh(geo,m,par,p=[0,0,0],sc=null,rot=null){const q=new THREE.Mesh(geo,m);q.position.set(...p);if(sc)q.scale.set(...sc);if(rot)q.rotation.set(...rot);q.castShadow=true;q.receiveShadow=true;par.add(q);return q}
const shade=(c,k)=>{const C=new THREE.Color(c);C.multiplyScalar(k);return '#'+C.getHexString()};
export function drawFace2(g,st){const S=512;g.clearRect(0,0,S,S);const ex=st.expr||'smile';const lx=(st.look?.[0]||0)*12,ly=(st.look?.[1]||0)*8;
  const iris=st.iris||'#5a3a22',brow=st.brow||'#2a1c12';g.save();g.translate(256,272);g.scale(1.24,1.24);g.translate(-256,-272);
  // cheeks
  g.fillStyle=ex==='laugh'||ex==='smile'?'rgba(255,110,110,.30)':'rgba(255,120,120,.14)';for(const s of[-1,1]){g.beginPath();g.ellipse(256+s*118,318,40,24,0,0,7);g.fill()}
  for(const s of[-1,1]){const cx=256+s*78,cy=232;
    const closed=st.blink||(st.wink&&s===1)||(ex==='laugh');
    if(closed){g.strokeStyle='#2a1a14';g.lineWidth=9;g.lineCap='round';g.beginPath();if(ex==='laugh')g.arc(cx,cy+12,26,Math.PI*1.15,Math.PI*1.85);else g.arc(cx,cy-6,26,Math.PI*.2,Math.PI*.8);g.stroke();continue}
    const ew=ex==='shock'?40:36,eh=ex==='shock'?50:(ex==='flat'?30:42);
    g.fillStyle='#fff';g.beginPath();g.ellipse(cx,cy,ew,eh,0,0,7);g.fill();
    g.save();g.beginPath();g.ellipse(cx,cy,ew,eh,0,0,7);g.clip();
    const ir=ex==='shock'?20:25;g.fillStyle=iris;g.beginPath();g.arc(cx+lx,cy+ly+3,ir,0,7);g.fill();
    g.fillStyle='#0d0a0a';g.beginPath();g.arc(cx+lx,cy+ly+3,ir*.55,0,7);g.fill();
    g.fillStyle='#fff';g.beginPath();g.arc(cx+lx+8,cy+ly-6,7,0,7);g.fill();g.beginPath();g.arc(cx+lx-7,cy+ly+12,3.5,0,7);g.fill();
    // upper lid
    const lid=ex==='flat'?.42:ex==='worry'||ex==='sad'?.25:ex==='angry'?.35:.06;if(lid>0){g.fillStyle=st.skin||'#f2c49b';g.fillRect(cx-ew-2,cy-eh-2,ew*2+4,eh*2*lid+2)}
    g.restore();g.strokeStyle='#2a1a14';g.lineWidth=6;g.beginPath();g.ellipse(cx,cy,ew,eh,0,Math.PI*1.08,Math.PI*1.92);g.stroke();
    // lashes
    g.lineWidth=5;g.lineCap='round';g.beginPath();g.moveTo(cx+s*ew*.92,cy-eh*.45);g.lineTo(cx+s*(ew+12),cy-eh*.7);g.stroke()}
  // brows
  g.strokeStyle=brow;g.lineWidth=14;g.lineCap='round';
  for(const s of[-1,1]){const cx=256+s*80;g.beginPath();
    if(ex==='angry'){g.moveTo(cx-s*-34,160);g.lineTo(cx+s*-30,186)}
    else if(ex==='sad'||ex==='worry'){g.moveTo(cx-s*-34,182);g.quadraticCurveTo(cx,168,cx+s*-30,158)}
    else if(ex==='shock'){g.moveTo(cx-32,150);g.quadraticCurveTo(cx,132,cx+32,150)}
    else{g.moveTo(cx-32,172);g.quadraticCurveTo(cx,156,cx+32,170)}g.stroke()}
  // mouth
  const tk=st.talk||0;const my=362;
  if(tk>.05||ex==='shock'||ex==='laugh'){const mh=ex==='shock'?62:ex==='laugh'?54:12+tk*50,mw=ex==='shock'?32:ex==='laugh'?62:40;
    g.fillStyle='#4a1414';g.beginPath();if(ex==='laugh'){g.moveTo(256-mw,my-10);g.quadraticCurveTo(256,my-18,256+mw,my-10);g.quadraticCurveTo(256,my+mh*1.3,256-mw,my-10)}else g.ellipse(256,my,mw,mh/2,0,0,7);g.fill();
    g.save();g.clip();g.fillStyle='#fff';g.fillRect(256-mw,my-mh/2-20,mw*2,ex==='laugh'?14:Math.min(14,mh*.25)+8);g.fillStyle='#e0626a';g.beginPath();g.ellipse(256,my+mh*.42,mw*.6,mh*.3,0,0,7);g.fill();g.restore()}
  else{g.strokeStyle='#4a1414';g.lineWidth=10;g.lineCap='round';g.beginPath();
    if(ex==='sad')g.arc(256,my+36,34,Math.PI*1.2,Math.PI*1.8);
    else if(ex==='flat'||ex==='worry'){g.moveTo(226,my);g.quadraticCurveTo(256,ex==='worry'?my-6:my+2,286,my+(ex==='worry'?4:0))}
    else if(ex==='angry'){g.moveTo(222,my+8);g.quadraticCurveTo(256,my-8,290,my+8)}
    else{g.arc(256,my-26,44,Math.PI*.22,Math.PI*.78)}g.stroke()}
  g.restore()}
export function makePerson(o={}){
  const skin=o.skin||'#f2c49b',shirt=o.shirt||'#3b82f6',pants=o.pants||'#25324d',hair=o.hair||'#3a2a1e',shoes=o.shoes||'#2b2b30';
  const mSkin=M(skin,.55),mShirt=M(shirt,.8),mPants=M(pants,.85),mHair=M(hair,.5),mShoe=M(shoes,.45),mSole=M('#f1f1f1',.6);
  const root=new THREE.Group(),body=new THREE.Group();root.add(body);const legs=[],arms=[];
  // legs
  for(const s of[-1,1]){const lg=new THREE.Group();lg.position.set(s*.19,.98,0);body.add(lg);
    mesh(cap(.16,.52),mPants,lg,[0,-.4,0]);
    const sh=new THREE.Group();sh.position.set(0,-.84,.06);lg.add(sh);mesh(sph(.2),mShoe,sh,[0,0,0],[.9,.62,1.35]);mesh(sph(.2),mSole,sh,[0,-.06,0],[.94,.3,1.38]);legs.push(lg)}
  mesh(cap(.3,.32),mPants,body,[0,1.02,0],[1.18,.8,.78],[0,0,Math.PI/2]);
  // torso (tapered)
  const tg=new THREE.LatheGeometry([[0,0],[.33,0],[.37,.12],[.36,.4],[.4,.62],[.42,.72],[.36,.82],[.16,.9],[0,.9]].map(([a,b])=>new THREE.Vector2(a,b)),32);
  const torso=mesh(tg,mShirt,body,[0,.98,0],[1.12,1,.72]);
  mesh(new THREE.TorusGeometry(.15,.045,10,24),M(shade(shirt,.82),.8),body,[0,1.86,0],null,[Math.PI/2,0,0]);
  mesh(new THREE.CylinderGeometry(.12,.13,.2,16),mSkin,body,[0,1.92,0]);
  if(o.tie){mesh(rbox(.11,.46,.03,.01),M('#d62828'),body,[0,1.55,.29],null,[-.12,0,0])}
  if(o.vest){}
  // arms
  for(const s of[-1,1]){const ag=new THREE.Group();ag.position.set(s*.5,1.74,0);body.add(ag);
    mesh(sph(.15),mShirt,ag,[0,0,0]);mesh(cap(.125,.3),mShirt,ag,[0,-.2,0]);
    mesh(cap(.105,.28),mSkin,ag,[0,-.52,0]);const hd=mesh(sph(.13),mSkin,ag,[0,-.79,.01],[1,1.12,.85]);mesh(sph(.055),mSkin,ag,[-s*.1,-.74,.07]);
    arms.push(ag)}
  // head
  const head=new THREE.Group();head.position.set(0,1.98,0);body.add(head);const HS=[1,1.04,.96],HY=.44,HR=.46;
  mesh(sph(HR,40,30),mSkin,head,[0,HY,0],HS);
  for(const s of[-1,1]){mesh(sph(.1),mSkin,head,[s*.45,HY,-.02],[.45,.85,.7]);mesh(sph(.05),M(shade(skin,.85)),head,[s*.47,HY,0],[.4,.6,.5])}
  mesh(sph(.075),M(shade(skin,.93),.5),head,[0,HY-.07,HR*.96+.01],[1,.85,.9]);
  // face patch
  const fc=document.createElement('canvas');fc.width=fc.height=512;const fg=fc.getContext('2d');const ftex=new THREE.CanvasTexture(fc);ftex.colorSpace=THREE.SRGBColorSpace;ftex.anisotropy=8;
  const fgeo=new THREE.SphereGeometry(HR*1.006,48,36,Math.PI/2-.95,1.9,Math.PI/2-.95,1.9);
  const face=new THREE.Mesh(fgeo,new THREE.MeshStandardMaterial({map:ftex,transparent:true,roughness:.5,polygonOffset:true,polygonOffsetFactor:-2}));face.position.set(0,HY,0);face.scale.set(...HS);head.add(face);
  let last='';const base={skin,iris:o.iris,brow:o.brow||shade(hair==='#e9e9e9'?'#9a9a9a':hair,.9)};face.userData.set=st=>{const k=JSON.stringify(st);if(k===last)return;last=k;drawFace2(fg,{...base,...st});ftex.needsUpdate=true};
  // hair
  const hs=o.hairStyle||'short';
  if(hs!=='bald'&&!o.cap){const hg=new THREE.SphereGeometry(HR*1.07,40,24,0,Math.PI*2,0,Math.PI*.42);mesh(hg,mHair,head,[0,HY+.02,-.02],HS);
    const bk=new THREE.SphereGeometry(HR*1.06,40,24,Math.PI,Math.PI,0,Math.PI*.62);mesh(bk,mHair,head,[0,HY+.01,-.03],HS);
    for(let i=0;i<5;i++){const a=(i-2)*.32;mesh(sph(.12),mHair,head,[Math.sin(a)*.34,HY+.36-Math.abs(i-2)*.03,Math.cos(a)*.3],[1.2,.6,.8],[.4,a,0])}
    for(const s of[-1,1])mesh(sph(.12),mHair,head,[s*.42,HY+.12,-.06],[.4,1.1,1])
    if(hs==='long'){mesh(cap(.34,.5),mHair,head,[0,HY-.25,-.22],[1.25,1,.55]);for(const s of[-1,1])mesh(cap(.12,.55),mHair,head,[s*.43,HY-.22,0],[.9,1,1.1])}}
  if(o.cap){const cg=new THREE.SphereGeometry(HR*1.08,40,24,0,Math.PI*2,0,Math.PI*.4);mesh(cg,M(o.cap,.7),head,[0,HY+.08,0],HS);
    mesh(new THREE.CylinderGeometry(.3,.3,.035,32,1,false,-Math.PI/2,Math.PI),M(shade(o.cap,.9),.7),head,[0,HY+.27,.3],[1,1,1.2],[.1,0,0]);
    mesh(sph(.06),M(shade(o.cap,.8)),head,[0,HY+.5,0]);
    if(hs!=='bald')for(const s of[-1,1])mesh(sph(.12),mHair,head,[s*.42,HY+.06,-.08],[.4,1,1])}
  if(o.mustache){for(const s of[-1,1])mesh(cap(.04,.12),mHair,head,[s*.07,HY-.14,.44],null,[0,0,s*1.25])}
  if(o.beard){mesh(sph(.3),mHair,head,[0,HY-.28,.12],[1.2,.7,1])}
  root.traverse(m=>{if(m.isMesh&&m!==face){m.castShadow=true;m.receiveShadow=true}});
  const P={root,body,head,arms,legs,torso,face,
    pose(p={}){const w=p.walk;const sw=w!=null?Math.sin(w):0;
      legs[0].rotation.x=sw*.55;legs[1].rotation.x=-sw*.55;body.position.y=w!=null?Math.abs(Math.cos(w))*.06:(p.bob||0);
      arms[0].rotation.x=-(p.armR??(w!=null?-sw*.5:0));arms[1].rotation.x=-(p.armL??(w!=null?sw*.5:0));
      arms[0].rotation.z=(p.armRz??0)+.08;arms[1].rotation.z=-(p.armLz??0)-.08;
      head.rotation.y=p.yaw||0;head.rotation.x=p.pitch||0;head.rotation.z=p.roll||0;body.rotation.z=p.lean||0;
      face.userData.set({expr:p.expr,talk:+(p.talk||0).toFixed(2),blink:!!p.blink,wink:!!p.wink,look:p.look})}};
  P.pose({});return P}
