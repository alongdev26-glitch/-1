// ================= MANGAL helpers =================
const SUNNY={top:'#4fa8ff',bot:'#cfeaff',fog:'#d8efff',near:40,far:140,sun:[-10,18,8],sunCol:'#fff2d6',sunI:2.5,hemi:1.25,shadowR:16,target:[0,0,0]};
const SMOKY={top:'#7d7f86',bot:'#b9b6ae',fog:'#a9a79f',near:14,far:70,sun:[-10,18,8],sunCol:'#e8dcc4',sunI:1.6,hemi:1.1,shadowR:16};
const SPACE={top:'#000005',bot:'#05081a',fog:'#000',near:200,far:400,sun:[-20,10,10],sunCol:'#fff',sunI:3,hemi:.25,shadowR:6};
const CTRL={top:'#0b1530',bot:'#14244a',fog:'#0d1834',near:20,far:60,sun:[2,10,6],sunCol:'#b8d0ff',sunI:1.2,hemi:.8,shadowR:10};
const BEACH={top:'#38b6ff',bot:'#c9f0ff',fog:'#c9f0ff',near:40,far:140,sun:[-8,16,10],sunCol:'#fff5dc',sunI:2.6,hemi:1.3,shadowR:10};
const SHOP={top:'#fff',bot:'#f4f4f4',fog:'#f4f4f4',near:20,far:60,sun:[2,12,8],sunCol:'#fff',sunI:1.8,hemi:1.5,shadowR:10};
const DUSKY={top:'#ff8c61',bot:'#ffd29d',fog:'#ffc890',near:40,far:140,sun:[-12,8,6],sunCol:'#ffb27a',sunI:2.2,hemi:1.05,shadowR:16};
const UNCLE={shirt:'#ffffff',pants:'#3d5a80',hair:'#3a2a1e',mustache:true,skin:'#e0ac7e',hairStyle:'bald'};
const KID={shirt:'#ffd166',pants:'#3a86ff',hair:'#6b3e26',skin:'#f2c49b'};
const FLAGSHIRT={shirt:'#e9f5ff',pants:'#1d3557',hair:'#2a1c12',cap:'#1d6fd8',skin:'#f2c49b'};
const GL=c=>new THREE.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:2.2});
function mangal(par,px,pz,sc=1){const g=new THREE.Group();g.position.set(px,0,pz);g.scale.setScalar(sc);par.add(g);const blk=mat('#26262a',{metal:.5,rough:.45});
  box(1.5,.42,.6,'#26262a',{p:[0,1.15,0],parent:g,mat:blk,r:.04});for(const a of[-1,1])for(const b of[-1,1]){const l=new THREE.Mesh(new THREE.CylinderGeometry(.03,.03,1,6),blk);l.position.set(a*.65,.5,b*.22);g.add(l)}
  const coals=[];for(let i=0;i<18;i++){const m=new THREE.Mesh(new THREE.DodecahedronGeometry(.07,0),mat('#2a2220',{emissive:'#ff4d00',ei:0,nocache:true}));m.position.set(-.6+(i%9)*.15,1.38,i<9?-.1:.1);g.add(m);coals.push(m)}
  for(let i=0;i<9;i++){const r=new THREE.Mesh(new THREE.CylinderGeometry(.01,.01,.56,4),mat('#999',{metal:.8}));r.rotation.x=Math.PI/2;r.position.set(-.64+i*.16,1.46,0);g.add(r)}
  const meat=[];for(let i=0;i<4;i++){const sk=new THREE.Group();sk.position.set(-.45+i*.3,1.52,0);g.add(sk);const st=new THREE.Mesh(new THREE.CylinderGeometry(.008,.008,.62,4),mat('#bbb',{metal:.8}));st.rotation.x=Math.PI/2;sk.add(st);
    for(let j=0;j<4;j++){const c=new THREE.Mesh(rbox(.09,.09,.09,.02),mat(['#7a3b1e','#c1121f','#6a994e','#7a3b1e'][j]));c.position.z=-.2+j*.13;sk.add(c)}meat.push(sk)}
  const fl=new THREE.PointLight('#ff7a2a',0,3,1.6);fl.position.set(0,1.7,0);g.add(fl);
  g.userData={coals,meat,fl,set(k,t=0){coals.forEach((m,i)=>m.material.emissiveIntensity=k*(1.2+Math.sin(t*9+i*1.7)*.5));fl.intensity=k*3}};return g}
function smoke(s,n,col='#9c9a94',op=.55){const a=[];const m=new THREE.MeshStandardMaterial({color:col,transparent:true,opacity:op,roughness:1,depthWrite:false});for(let i=0;i<n;i++){const q=new THREE.Mesh(new THREE.SphereGeometry(1,12,9),m);q.visible=false;s.add(q);a.push(q)}return a}
function smokeUpd(a,u,o,{rate=1,rise=1.2,spread=.5,size=.35,life=3}={}){a.forEach((q,i)=>{const d=((u*rate+i/a.length*life)%life);if(u<0){q.visible=false;return}q.visible=true;const k=d/life;q.position.set(o[0]+(rnd(i)-.5)*spread*(1+k*3)+Math.sin(d*2+i)*.1,o[1]+d*rise,o[2]+(rnd(i+5)-.5)*spread*(1+k*2));q.scale.setScalar(size*(.4+k*1.6))})}
function pchair(par,px,pz,ry=0){const g=new THREE.Group();g.position.set(px,0,pz);g.rotation.y=ry;par.add(g);const w=mat('#f7f7f7',{rough:.4});box(.9,.08,.85,'',{p:[0,.85,0],parent:g,mat:w,r:.03});const b=box(.9,.9,.06,'',{p:[0,1.35,-.45],parent:g,mat:w,r:.03});b.rotation.x=-.25;
  for(const a of[-1,1])for(const c of[-1,1]){const l=new THREE.Mesh(new THREE.CylinderGeometry(.03,.04,.85,6),w);l.position.set(a*.38,.42,c*.36);g.add(l)}return g}
function lounge(P,lean=.45){const op=P.pose;P.pose=(p={})=>{op(p);P.legs.forEach(l=>l.rotation.x=-.95);P.body.position.y=-.08;P.body.rotation.x=-lean};P.pose({})}
function yard(s,{fence=true}={}){ground(s,'#78b85c');if(fence){for(let i=0;i<16;i++)box(.18,1.2,.08,'#e9d8a6',{p:[-8+i*1.07,.6,-5]});box(17,.12,.06,'#e9d8a6',{p:[0,1,-5]})}
  house(s,0,-10,{w:10,h:6,d:6,col:'#f1e3c8',roof:'#b5651d'});const tb=new THREE.Group();s.add(tb);tb.position.set(2.4,0,.6);const w=mat('#f7f7f7',{rough:.4});box(2.6,.08,1.2,'',{p:[0,1.25,0],parent:tb,mat:w});
  for(const a of[-1,1])for(const c of[-1,1]){const l=new THREE.Mesh(new THREE.CylinderGeometry(.03,.03,1.25,6),w);l.position.set(a*1.15,.62,c*.5);tb.add(l)}
  [['#f6e7c1',.12],['#e9c46a',.1],['#e63946',.1],['#a7c957',.1]].forEach(([c,h],i)=>{const b=new THREE.Mesh(new THREE.CylinderGeometry(.2,.15,h*1.5,16),mat(c));b.position.set(-.9+i*.6,1.36,0);tb.add(b)});
  const fl=new THREE.Group();fl.position.set(-5,0,-4);s.add(fl);const pole=new THREE.Mesh(new THREE.CylinderGeometry(.04,.04,4,8),mat('#ddd',{metal:.6}));pole.position.y=2;fl.add(pole);
  const flag=new THREE.Mesh(new THREE.PlaneGeometry(1.5,1,10,4),new THREE.MeshStandardMaterial({side:THREE.DoubleSide,map:canvasTex(150,100,(g,w,h)=>{g.fillStyle='#fff';g.fillRect(0,0,w,h);g.fillStyle='#1d5fd6';g.fillRect(0,12,w,12);g.fillRect(0,h-24,w,12);g.strokeStyle='#1d5fd6';g.lineWidth=4;
    const cx=w/2,cy=h/2,r=18;for(const a of[0,Math.PI]){g.beginPath();for(let k=0;k<3;k++){const an=a-Math.PI/2+k*2*Math.PI/3;g.lineTo(cx+r*Math.cos(an),cy+r*Math.sin(an))}g.closePath();g.stroke()}})}));flag.position.set(.76,3.4,0);fl.add(flag);
  return {tb,flag}}
function waveFlag(f,t){const p=f.geometry.attributes.position;for(let i=0;i<p.count;i++){const xx=p.getX(i);p.setZ(i,Math.sin(xx*3+t*5)*.12*(xx+.75))}p.needsUpdate=true}
function aerial(s,N=5){ground(s,'#78b85c');const gs=[];for(let i=0;i<N;i++)for(let j=0;j<N;j++){const px=(i-(N-1)/2)*11,pz=(j-(N-1)/2)*11;house(s,px,pz-2.5,{w:5,h:4+rnd(i*7+j)*3,d:4.5,col:['#f1e3c8','#ffd6a5','#cdeac0','#bde0fe','#ffc8dd'][(i+j)%5],roof:['#b5651d','#6d597a','#386641','#bc4749'][(i*3+j)%4]});
    const m=mangal(s,px+2.6,pz+2.6,1.4);gs.push(m);if((i+j)%2)pchair(s,px-1,pz+3.4,.3)}
  for(let i=0;i<N+1;i++){const r=new THREE.Mesh(new THREE.PlaneGeometry(2.4,N*11+10),mat('#8a8f98'));r.rotation.x=-Math.PI/2;r.position.set((i-N/2)*11,.02,0);s.add(r);const r2=r.clone();r2.rotation.z=Math.PI/2;r2.position.set(0,.021,(i-N/2)*11);s.add(r2)}
  return gs}
function clockOv(t,X,Y,hh,mm,k=1){if(k<=0)return;x.save();x.translate(X,Y);x.scale(k,k);x.fillStyle='rgba(0,0,0,.72)';RR(x,-190,-70,380,140,40);x.fill();x.font='700 96px R';x.textAlign='center';x.direction='ltr';x.textBaseline='middle';x.fillStyle='#fff';
  x.fillText(`${String(hh).padStart(2,'0')}:${String(mm).padStart(2,'0')}`,0,6);x.restore()}
function earthTex(){return canvasTex(1024,512,(g,w,h)=>{g.fillStyle='#1f5fbf';g.fillRect(0,0,w,h);for(let i=0;i<26;i++){g.fillStyle=['#3f8f3a','#7fa650','#b89a5e'][i%3];g.beginPath();g.ellipse(rnd(i)*w,90+rnd(i+3)*330,40+rnd(i+7)*120,25+rnd(i+9)*70,rnd(i)*3,0,7);g.fill()}
  g.fillStyle='#c8a86b';g.beginPath();g.ellipse(w*.5,h*.33,70,50,.3,0,7);g.fill();g.fillStyle='#8fb35a';g.beginPath();g.ellipse(w*.47,h*.29,40,28,0,0,7);g.fill();
  for(let i=0;i<40;i++){g.fillStyle='rgba(255,255,255,.6)';g.beginPath();g.ellipse(rnd(i+40)*w,rnd(i+60)*h,30+rnd(i)*60,6+rnd(i+1)*10,0,0,7);g.fill()}
  const gr=g.createRadialGradient(w*.5,h*.34,5,w*.5,h*.34,70);gr.addColorStop(0,'rgba(120,120,120,.98)');gr.addColorStop(.7,'rgba(140,140,140,.85)');gr.addColorStop(1,'rgba(150,150,150,0)');g.fillStyle=gr;g.beginPath();g.arc(w*.5,h*.34,70,0,7);g.fill()})}
function stars(s){const p=[];for(let i=0;i<600;i++){p.push((rnd(i)-.5)*300,(rnd(i+1)-.5)*300,-60-rnd(i+2)*100)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));s.add(new THREE.Points(g,new THREE.PointsMaterial({color:'#fff',size:.35})))}
function astro(s,px,pz,ry){const P=P0({shirt:'#f2f2f2',pants:'#e6e6e6',hair:'#3a2a1e',skin:'#f2c49b',shoes:'#cfcfcf'},px,pz,ry,s);
  const hel=new THREE.Mesh(new THREE.SphereGeometry(.62,30,22),new THREE.MeshStandardMaterial({color:'#dff4ff',transparent:true,opacity:.22,roughness:.05,metalness:.3,depthWrite:false}));hel.position.set(0,.44,0);P.head.add(hel);
  const pk=box(.6,.7,.3,'#d9d9d9',{p:[0,1.45,-.38],parent:P.body,r:.05});const fl=box(.18,.12,.02,'#1d5fd6',{p:[-.22,1.62,.3],parent:P.body,r:.01});return P}
function skewer(par){const g=new THREE.Group();par.add(g);const st=new THREE.Mesh(new THREE.CylinderGeometry(.02,.02,1.4,6),mat('#c0c0c0',{metal:.8,rough:.2}));g.add(st);
  for(let j=0;j<6;j++){const c=new THREE.Mesh(rbox(.18,.18,.18,.04),mat(['#7a3b1e','#c1121f','#6a994e','#7a3b1e','#f4a261','#7a3b1e'][j],{rough:.7}));c.position.y=-.45+j*.18;g.add(c)}return g}
function satellite(par){const g=new THREE.Group();par.add(g);box(.6,.6,.8,'#e0c060',{parent:g,metal:.7,rough:.3,r:.04});for(const a of[-1,1]){const p=box(1.3,.04,.6,'#1d3557',{p:[a*1,0,0],parent:g,metal:.4,rough:.3,r:.01});const ln=box(.4,.04,.04,'#999',{p:[a*.45,0,0],parent:g,r:0})}
  const d=new THREE.Mesh(new THREE.ConeGeometry(.25,.2,16,1,true),new THREE.MeshStandardMaterial({color:'#eee',side:THREE.DoubleSide}));d.rotation.x=-Math.PI/2;d.position.z=.5;g.add(d);return g}
function screen(par,w,h,draw,p,ry=0){const cv=document.createElement('canvas');cv.width=Math.round(w*160);cv.height=Math.round(h*160);const cg=cv.getContext('2d');const tx=new THREE.CanvasTexture(cv);tx.colorSpace=THREE.SRGBColorSpace;
  const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:tx,toneMapped:false}));m.position.set(...p);m.rotation.y=ry;par.add(m);box(w+.12,h+.12,.08,'#111',{p:[p[0],p[1],p[2]-.06],parent:par,r:.02});
  m.userData.draw=t=>{draw(cg,cv.width,cv.height,t);tx.needsUpdate=true};return m}
function control(s){ground(s,'#1a2440');box(20,8,.3,'#1d2b52',{p:[0,4,-5]});const scr=[];
  const big=screen(s,6,3.2,(g,w,h,t)=>{g.fillStyle='#04122e';g.fillRect(0,0,w,h);g.strokeStyle='rgba(80,160,255,.25)';for(let i=0;i<w;i+=40){g.beginPath();g.moveTo(i,0);g.lineTo(i,h);g.stroke()}for(let i=0;i<h;i+=40){g.beginPath();g.moveTo(0,i);g.lineTo(w,i);g.stroke()}
    g.fillStyle='#2b6f3a';g.beginPath();g.ellipse(w*.3,h*.45,160,90,.2,0,7);g.fill();g.beginPath();g.ellipse(w*.62,h*.5,130,70,-.3,0,7);g.fill();const on=Math.floor(t*3)%2;g.fillStyle=on?'#ff2d2d':'#ff8080';g.beginPath();g.arc(w*.5,h*.42,26,0,7);g.fill();
    g.strokeStyle='#ff2d2d';g.lineWidth=5;g.beginPath();g.arc(w*.5,h*.42,40+(t*60)%60,0,7);g.stroke();g.font='700 64px R';g.textAlign='center';g.direction='rtl';g.fillStyle='#ffd93b';g.fillText('⚠️ הר געש?',w/2,h*.85);g.font='700 34px R';g.direction='ltr';g.fillStyle='#7fd1ff';g.fillText('ALERT  32.0N 34.8E',w/2,70)},[0,4,-4.8]);scr.push(big);
  for(const a of[-1,1])for(let r=0;r<2;r++){const d=new THREE.Group();d.position.set(a*3.2,0,-1+r*2.4);s.add(d);box(2.6,.1,1,'#2b3a5c',{p:[0,1.3,0],parent:d});box(2.6,1.25,.1,'#223152',{p:[0,.65,.45],parent:d});
    const m=screen(d,.9,.55,(g,w,h,t)=>{g.fillStyle='#062040';g.fillRect(0,0,w,h);g.strokeStyle='#33ff99';g.lineWidth=3;g.beginPath();for(let i=0;i<w;i+=4)g.lineTo(i,h/2+Math.sin(i*.08+t*6+a+r)*h*.3);g.stroke()},[0,1.75,-.2]);scr.push(m)}
  return scr}
function beach(s){const sand=new THREE.Mesh(new THREE.PlaneGeometry(200,200),mat('#f1d9a6',{rough:1}));sand.rotation.x=-Math.PI/2;sand.receiveShadow=true;s.add(sand);
  const sea=new THREE.Mesh(new THREE.PlaneGeometry(200,100),new THREE.MeshStandardMaterial({color:'#1fa3d9',roughness:.15,metalness:.2}));sea.rotation.x=-Math.PI/2;sea.position.set(0,.05,-56);s.add(sea);
  const um=new THREE.Group();um.position.set(-1.6,0,-1);s.add(um);const p=new THREE.Mesh(new THREE.CylinderGeometry(.04,.04,3,8),mat('#ddd'));p.position.y=1.5;um.add(p);const c=new THREE.Mesh(new THREE.ConeGeometry(1.8,.7,12,1,true),new THREE.MeshStandardMaterial({color:'#ff5d73',side:THREE.DoubleSide}));c.position.y=3;um.add(c);
  for(let i=0;i<5;i++){const t2=new THREE.Group();t2.position.set(-12+i*6,0,-10-rnd(i)*4);s.add(t2);const tr=new THREE.Mesh(new THREE.CylinderGeometry(.15,.22,4,8),mat('#8d6e4a'));tr.position.y=2;tr.rotation.z=.15;t2.add(tr);
    for(let k=0;k<6;k++){const l=new THREE.Mesh(new THREE.ConeGeometry(.35,2.2,4),mat('#2d9a4f'));l.position.set(.3,4,0);l.rotation.set(0,k*1.05,1.6);t2.add(l)}}}
function towel(s,px,pz,col){const m=new THREE.Mesh(new THREE.PlaneGeometry(1.3,2.8),mat(col,{rough:1}));m.rotation.x=-Math.PI/2;m.position.set(px,.03,pz);s.add(m)}
function lieBack(P){P.root.rotation.x=-Math.PI/2;P.root.position.y=.45}
function rain(s,n){const a=[];const m=new THREE.MeshStandardMaterial({color:'#b5835a',transparent:true,opacity:.8,roughness:.2});for(let i=0;i<n;i++){const q=new THREE.Mesh(new THREE.SphereGeometry(.06,8,6),m);q.scale.y=2.5;s.add(q);a.push(q)}return a}
function rainUpd(a,u,c=[0,0,0],sp=10){a.forEach((q,i)=>{const H2=9;const y=H2-((u*7+rnd(i)*H2)%H2);q.position.set(c[0]+(rnd(i+1)-.5)*sp,y,c[2]+(rnd(i+2)-.5)*sp)})}
function pitaShelf(s){ground(s,'#e8e8e8');box(20,6,.3,'#f6f1e6',{p:[0,3,-3]});const sh=new THREE.Group();s.add(sh);sh.position.set(0,0,-2.2);const pitas=[];
  for(let r=0;r<4;r++){box(6,.1,1,'#c9ccd3',{p:[0,.5+r*.75,0],parent:sh,metal:.4});for(let i=0;i<14;i++){const st=new THREE.Group();st.position.set(-2.7+i*.42,.58+r*.75,0);sh.add(st);for(let k=0;k<4;k++){const p=new THREE.Mesh(new THREE.CylinderGeometry(.18,.18,.04,16),mat('#e6c08a',{rough:.9}));p.position.y=k*.05;st.add(p)}pitas.push(st)}}
  for(const a of[-1,1])box(.1,3.4,1,'#9aa0aa',{p:[a*3.05,1.7,0],parent:sh});const sign=label3(s,'🫓 פיתות',[0,3.95,-2.1],2.2,.6,'#e63946','#fff');return pitas}
function phoneStock(t0,tJump){return (g,SW,SH,t)=>{g.fillStyle='#0b0b0d';g.fillRect(0,0,SW,SH);T(g,'מניות',SW-40,150,56,'#fff','right');T(g,'יום העצמאות',SW-40,200,28,'#8e8e93','right');
  const rows=[['🫓 פיתה','PITA','+4,750%','#30d158'],['🍗 כנפיים','WING','+380%','#30d158'],['🥗 סלט','SALAD','-12%','#ff453a'],['🍉 אבטיח','MELON','+0.2%','#30d158']];
  rows.forEach(([a,b,c2,col],i)=>{const y=290+i*110;T(g,a,SW-40,y-14,36,'#fff','right');T(g,b,SW-40,y+24,22,'#8e8e93','right');g.fillStyle=col;RR(g,40,y-28,150,56,12);g.fill();T(g,c2,115,y,26,'#fff');g.fillStyle='#222';g.fillRect(30,y+50,SW-60,1)});
  const k=clamp((t-t0)/1.6);g.strokeStyle='#30d158';g.lineWidth=6;g.beginPath();const gx0=40,gy0=1000,gw=SW-80;for(let i=0;i<=60*k;i++){const xx=gx0+i/60*gw;const yy=gy0-((i/60)**3)*300-Math.sin(i*1.7)*12;i?g.lineTo(xx,yy):g.moveTo(xx,yy)}g.stroke();
  const gg=g.createLinearGradient(0,700,0,1000);gg.addColorStop(0,'rgba(48,209,88,.3)');gg.addColorStop(1,'rgba(48,209,88,0)');g.lineTo(gx0+gw*k,gy0);g.lineTo(gx0,gy0);g.fillStyle=gg;g.fill();
  if(t>tJump){const kk=back(clamp((t-tJump)/.3));g.save();g.translate(SW/2,800);g.scale(kk,kk);g.fillStyle='#30d158';RR(g,-230,-70,460,140,30);g.fill();T(g,'1 🫓 = 3 🍗',0,4,64,'#fff');g.restore()}}}
function groupChat(t0){const msgs=[['אבא','מתי אוכלים??','14:05',0],['דוד אבי 🔥','עוד שתי דקות','14:06',1],['סבתא','אני מתעלפת','15:12',0],['דוד אבי 🔥','עוד שתי דקות','15:13',1],['הילדים','😭😭😭','16:20',0],['דוד אבי 🔥','עוד שתי דקות','16:58',1]];
  return (g,SW,SH,t)=>{g.fillStyle='#ece5dd';g.fillRect(0,0,SW,SH);const n=Math.min(msgs.length,Math.floor((t-t0)/.45)+1);let y=230;
    msgs.slice(0,n).forEach(([who,txt,tm,me],i)=>{const bw=me?330:360,bx=me?30:SW-30-bw;const kk=i===n-1?back(clamp((t-t0-i*.45)/.25)):1;g.save();g.translate(bx+bw/2,y+55);g.scale(kk,kk);g.translate(-(bx+bw/2),-(y+55));
      g.fillStyle=me?'#dcf8c6':'#fff';RR(g,bx,y,bw,110,22);g.fill();T(g,who,bx+bw-20,y+28,22,me?'#e76f51':'#2a9d8f','right');T(g,txt,bx+bw-20,y+70,34,'#111','right');T(g,tm,bx+50,y+92,18,'#888');g.restore();y+=130});
    g.fillStyle='#f7f7f7';g.fillRect(0,0,SW,190);T(g,'המנגל של דוד אבי 🔥',SW/2+20,110,34,'#111');T(g,'אבא, סבתא, דוד אבי, הילדים...',SW/2+20,150,22,'#888');T(g,'‹',40,128,64,'#007aff');
    g.fillStyle='#f7f7f7';g.fillRect(0,SH-110,SW,110);g.fillStyle='#fff';RR(g,90,SH-92,SW-180,58,29);g.fill();T(g,'הודעה',SW-120,SH-62,26,'#aaa','right')}}
function newsLock(t0){return (g,SW,SH,t)=>{const gr=g.createLinearGradient(0,0,SW,SH);gr.addColorStop(0,'#5e8fd8');gr.addColorStop(1,'#1d3557');g.fillStyle=gr;g.fillRect(0,0,SW,SH);T(g,'יום העצמאות 🇮🇱',SW/2,170,30,'#fff');T(g,'14:00',SW/2,280,150,'#fff');
  const k=back(clamp((t-t0)/.3));g.save();g.translate(SW/2,560);g.scale(k,k);g.fillStyle='rgba(245,245,250,.95)';RR(g,-SW/2+30,-90,SW-60,190,30);g.fill();g.fillStyle='#d62828';RR(g,SW/2-30-34-62,-66,62,62,14);g.fill();T(g,'📰',SW/2-95,-34,34,'#fff');
  T(g,'🚨 מבזק',SW/2-150,-48,30,'#d62828','right');T(g,'ענן עשן ענק מכסה את ישראל',SW/2-60,0,30,'#111','right');T(g,'תושבים מדווחים: "מריח מעולה"',SW/2-60,48,26,'#555','right');T(g,'עכשיו',-SW/2+80,-48,22,'#777');g.restore()}}


function sink(s){ground(s,'#d8cfc0');box(14,6,.3,'#bfe3e0',{p:[0,3,-2.6]});for(let i=0;i<12;i++)for(let j=0;j<5;j++)box(.5,.5,.02,(i+j)%2?'#fff':'#e8f6f5',{p:[-3+i*.52,1.9+j*.52,-2.44],r:.01,cast:false});
  box(6,1.6,1.2,'#f1faee',{p:[0,.8,-1.9]});box(6.1,.1,1.3,'#9aa',{p:[0,1.65,-1.9],metal:.4,rough:.3});box(1.4,.2,.9,'#cfd8dc',{p:[0,1.62,-1.9],metal:.8,rough:.2});
  const tap=new THREE.Mesh(new THREE.TorusGeometry(.2,.04,8,16,Math.PI),mat('#ccc',{metal:.9,rough:.2}));tap.position.set(0,1.95,-2.3);s.add(tap)}
