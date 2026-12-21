// ================= GRANDMA helpers =================
const INDOOR={top:'#ffe9c7',bot:'#ffd9a0',fog:'#ffe0b0',near:20,far:60,sun:[4,12,8],sunCol:'#fff1d6',sunI:2.2,hemi:1.3,shadowR:10,target:[0,0,0]};
const OUT={top:'#f4a261',bot:'#ffd6a5',fog:'#ffd6a5',near:25,far:90,sun:[-8,10,10],sunCol:'#ffc89a',sunI:2.2,hemi:1.1,shadowR:14,target:[0,0,0]};
const GMA={shirt:'#9d4edd',pants:'#5e548e',hair:'#e9e9e9',hairStyle:'long',skin:'#f2c49b'};
const SOLDIER=i=>({shirt:'#5b6b3a',pants:'#4a5530',hair:HAIRS[i%6],skin:SKINS[(i*5)%6],cap:i%3===0?'#3f4a28':undefined});
function grandma(s,px,pz,ry=0){const P=P0(GMA,px,pz,ry,s);P.root.scale.setScalar(.92);const gm=mat('#2b2b2b',{rough:.3,metal:.5});
  for(const sx of[-1,1]){const r=new THREE.Mesh(new THREE.TorusGeometry(.12,.022,10,28),gm);r.position.set(sx*.17,.5,.47);P.head.add(r);const lens=new THREE.Mesh(new THREE.CircleGeometry(.11,24),new THREE.MeshStandardMaterial({color:'#dff4ff',transparent:true,opacity:.18,roughness:.05}));lens.position.set(sx*.17,.5,.472);P.head.add(lens);
    const arm=new THREE.Mesh(new THREE.CylinderGeometry(.012,.012,.42,6),gm);arm.rotation.x=Math.PI/2;arm.position.set(sx*.29,.52,.27);P.head.add(arm)}
  const br=new THREE.Mesh(new THREE.CylinderGeometry(.014,.014,.1,6),gm);br.rotation.z=Math.PI/2;br.position.set(0,.52,.48);P.head.add(br);
  const hm=mat('#ececec',{rough:.45});const bun=new THREE.Mesh(new THREE.SphereGeometry(.2,24,16),hm);bun.position.set(0,.92,-.22);bun.castShadow=true;P.head.add(bun);
  const pin=new THREE.Mesh(new THREE.CylinderGeometry(.015,.015,.5,6),mat('#c9184a'));pin.rotation.z=1.2;pin.position.set(0,.95,-.24);P.head.add(pin);
  const apg=new THREE.CylinderGeometry(.47,.4,.78,28,1,true,-1.05,2.1);const ap=new THREE.Mesh(apg,new THREE.MeshStandardMaterial({color:'#fff3b0',roughness:.8,side:THREE.DoubleSide}));ap.position.set(0,1.28,0);ap.scale.z=.76;ap.castShadow=true;P.body.add(ap);
  const pk=new THREE.Mesh(new THREE.CylinderGeometry(.475,.475,.16,20,1,true,-.35,.7),new THREE.MeshStandardMaterial({color:'#e85d75',roughness:.8,side:THREE.DoubleSide}));pk.position.set(0,1.15,0);pk.scale.z=.77;P.body.add(pk);
  const nk=new THREE.Mesh(new THREE.TorusGeometry(.17,.03,8,24),mat('#f8f8ff',{rough:.2}));nk.rotation.x=Math.PI/2.3;nk.position.set(0,1.82,.05);P.body.add(nk);
  return P}
const FOODC=['#e76f51','#f4a261','#2a9d8f','#e9c46a','#a7c957','#bc6c25','#ffb4a2'];
function plate(par,px,py,pz,i=0,food=true){const g=new THREE.Group();g.position.set(px,py,pz);par.add(g);const p=new THREE.Mesh(new THREE.CylinderGeometry(.32,.26,.05,24),mat('#ffffff'));g.add(p);
  if(food){const f=new THREE.Mesh(new THREE.SphereGeometry(.2,12,8),mat(FOODC[i%7],{rough:.8}));f.scale.y=.45;f.position.y=.07;g.add(f)}return g}
function dining(s,{len=6,seats=6}={}){ground(s,'#b08968');box(20,7,.4,'#f2e2c4',{p:[0,3.5,-4]});box(.4,7,14,'#eddcb9',{p:[-7,3.5,1]});
  const fr=new THREE.Group();fr.position.set(2.5,4,-3.75);s.add(fr);box(1.8,1.3,.08,'#7a4e2d',{parent:fr});box(1.5,1,.1,'#a8dadc',{parent:fr});
  const win=new THREE.Group();win.position.set(-6.75,3.4,0);win.rotation.y=Math.PI/2;s.add(win);box(2.4,2,.12,'#fff',{parent:win});box(2.1,1.7,.14,'#8ecae6',{parent:win});
  const T=new THREE.Group();s.add(T);box(len,.15,2,'#8d5524',{p:[0,1.5,0],parent:T});box(len+.1,.04,2.1,'#fff',{p:[0,1.6,0],parent:T,r:.01});
  for(const a of[-1,1])for(const b of[-1,1])box(.15,1.45,.15,'#6b3e1e',{p:[a*(len/2-.3),.72,b*.8],parent:T});
  // food spread
  for(let i=0;i<Math.round(len*2.2);i++){const x=-len/2+.5+i*(len-1)/(Math.round(len*2.2)-1);const z=(i%2?.25:-.25)+(rnd(i)-.5)*.3;const k=i%4;
    if(k===0){const pot=new THREE.Mesh(new THREE.CylinderGeometry(.3,.28,.35,18),mat('#9b2226',{metal:.3}));pot.position.set(x,1.8,z);pot.castShadow=true;T.add(pot)}
    else if(k===1){const b=new THREE.Mesh(new THREE.SphereGeometry(.25,14,10),mat('#d4a373'));b.scale.set(1.5,.7,1);b.position.set(x,1.75,z);T.add(b)}
    else {const bw=new THREE.Mesh(new THREE.CylinderGeometry(.28,.18,.22,18),mat(FOODC[i%7]));bw.position.set(x,1.73,z);T.add(bw)}}
  for(const sx of[-.6,.6]){const c=new THREE.Mesh(new THREE.CylinderGeometry(.04,.04,.4,8),mat('#fff'));c.position.set(sx,1.85,-.75);T.add(c);const fl=new THREE.Mesh(new THREE.SphereGeometry(.05,8,6),GLOW('#ffcf6e'));fl.position.set(sx,2.1,-.75);T.add(fl)}
  return T}
function chair(s,px,pz,ry){const g=new THREE.Group();g.position.set(px,0,pz);g.rotation.y=ry;s.add(g);box(.8,.1,.8,'#6b3e1e',{p:[0,.9,0],parent:g});box(.8,1.2,.1,'#6b3e1e',{p:[0,1.5,-.38],parent:g});return g}
function seat(P){const op=P.pose;P.pose=(p={})=>{op(p);P.legs.forEach(l=>l.rotation.x=-1.4);P.body.position.y=-.03};P.pose({})}
function label3(s,text,p,w=2.4,h=.8,bg='#ffd93b',fg='#111'){const m=textPlane(text,w,h,{bg,fg,size:.62,emissive:true});m.position.set(...p);s.add(m);return m}
function tupper(par,y,col){const g=new THREE.Group();par.add(g);g.position.y=y;box(.8,.32,.6,col,{parent:g,r:.06,cast:true});const lid=box(.84,.07,.64,'#ffffff',{p:[0,.18,0],parent:g,r:.03});return g}
function phone(P,col='#111'){const g=new THREE.Group();P.arms[0].add(g);g.position.set(0,-.85,.12);box(.12,.24,.04,col,{parent:g,r:.02});return g}
function dict(t,t0,a,b){const k=pop(t,t0);if(k<=0)return;x.save();x.translate(540,430);x.scale(k,k);x.fillStyle='#fffdf5';x.shadowColor='rgba(0,0,0,.35)';x.shadowBlur=24;x.beginPath();x.roundRect(-430,-190,860,380,30);x.fill();x.shadowColor='transparent';
  x.fillStyle='#9d4edd';x.beginPath();x.roundRect(-430,-190,860,80,[30,30,0,0]);x.fill();x.fillStyle='#fff';x.font='700 50px R';x.textAlign='center';x.direction='rtl';x.textBaseline='middle';x.fillText('📖 מילון סבתא',0,-148);
  x.fillStyle='#111';x.font='700 66px R';x.fillText('"'+a+'"',0,-50);x.fillStyle='#9d4edd';x.font='700 60px R';x.fillText('⬇',0,25);
  if(t>t0+.9){x.fillStyle='#d62828';x.font='700 70px R';x.fillText('"'+b+'"',0,105)}x.restore()}

