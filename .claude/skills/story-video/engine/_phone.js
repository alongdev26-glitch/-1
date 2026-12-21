// ================= REAL PHONE UI =================
const TMPC=document.createElement('canvas');TMPC.width=360;TMPC.height=640;const tgx=TMPC.getContext('2d');
function blurBg(k=1,dark=.5){tgx.filter='blur(7px)';tgx.drawImage(c,0,0,360,640);tgx.filter='none';x.save();x.globalAlpha=k;x.drawImage(TMPC,0,0,W,H);x.fillStyle=`rgba(0,0,0,${dark})`;x.fillRect(0,0,W,H);x.restore()}
function RR(g,X,Y,w,h,r){g.beginPath();g.roundRect(X,Y,w,h,r)}
function T(g,s,X,Y,sz,col,al='center',font='R'){g.font=`700 ${sz}px ${font}`;g.fillStyle=col;g.textAlign=al;g.direction='rtl';g.textBaseline='middle';g.fillText(s,X,Y)}
function statusBar(g,SW,time,dark){const col=dark?'#fff':'#111';T(g,time,70,44,30,col);
  for(let i=0;i<4;i++){g.fillStyle=col;RR(g,SW-178+i*11,52-i*6-6,7,8+i*6,2);g.fill()}T(g,'5G',SW-112,45,24,col);
  g.strokeStyle=col;g.globalAlpha=.5;g.lineWidth=2.5;RR(g,SW-80,32,48,24,7);g.stroke();g.globalAlpha=1;g.fillStyle=col;RR(g,SW-76,36,30,16,4);g.fill();RR(g,SW-30,40,4,8,2);g.fill()}
const SKD='#d9a37a';
function hand(PW,PH,sk='#f2c49b'){const dk='#c48a62';
  for(let i=0;i<3;i++){const y=-40+i*140;x.save();x.translate(-PW/2-10,y);x.rotate(.08);const g=x.createLinearGradient(-70,0,40,0);g.addColorStop(0,dk);g.addColorStop(1,sk);x.fillStyle=g;RR(x,-90,-56,118,112,52);x.fill();
    x.fillStyle='rgba(255,225,215,.55)';RR(x,-2,-34,22,68,11);x.fill();x.restore()}
  x.save();const g=x.createLinearGradient(PW/2-160,PH/2-200,PW/2+200,PH/2+260);g.addColorStop(0,sk);g.addColorStop(1,dk);x.fillStyle=g;
  x.beginPath();x.ellipse(PW/2+90,PH/2+170,250,230,-.4,0,7);x.fill();
  x.translate(PW/2-28,PH/2-150);x.rotate(-.75);RR(x,-58,-60,116,300,58);x.fill();x.fillStyle='rgba(255,225,215,.6)';RR(x,-34,-44,68,80,30);x.fill();x.restore()}
// draws a full phone over a blurred scene. scr(g,SW,SH,t) draws the screen
function phoneUI(t,t0,scr,o={}){const k=o.noIn?1:eout(clamp((t-t0)/.35));if(k<=0)return;const PW=560,PH=1160;
  blurBg(k,o.dark??.5);x.save();const sh=o.shake||0;x.translate(540+Math.sin(t*90)*sh*9,(o.y||900)+(1-k)*1500+Math.cos(t*77)*sh*6);
  x.rotate((o.rot??-.035)+Math.sin(t*1.3)*.008+Math.sin(t*95)*sh*.012);const sc=o.sc||1;x.scale(sc,sc);
  x.shadowColor='rgba(0,0,0,.6)';x.shadowBlur=70;x.shadowOffsetY=34;
  let gr=x.createLinearGradient(-PW/2,0,PW/2,0);gr.addColorStop(0,'#4d4f55');gr.addColorStop(.06,'#d2d5dc');gr.addColorStop(.5,'#8d9097');gr.addColorStop(.94,'#dcdee4');gr.addColorStop(1,'#4a4c52');
  x.fillStyle=gr;RR(x,-PW/2-14,-PH/2-14,PW+28,PH+28,96);x.fill();x.shadowColor='transparent';
  x.fillStyle='#030303';RR(x,-PW/2-3,-PH/2-3,PW+6,PH+6,86);x.fill();
  x.fillStyle='#8f9299';RR(x,PW/2+12,-PH/2+250,8,150,3);x.fill();RR(x,-PW/2-20,-PH/2+210,8,80,3);x.fill();RR(x,-PW/2-20,-PH/2+320,8,80,3);x.fill();
  x.save();RR(x,-PW/2+12,-PH/2+12,PW-24,PH-24,76);x.clip();x.translate(-PW/2+12,-PH/2+12);const SW=PW-24,SH=PH-24;
  scr(x,SW,SH,t);statusBar(x,SW,o.time||'23:47',o.darkUI!==false);
  x.fillStyle=o.darkUI!==false?'rgba(255,255,255,.85)':'rgba(0,0,0,.8)';RR(x,SW/2-95,SH-22,190,8,4);x.fill();x.restore();
  x.fillStyle='#000';RR(x,-92,-PH/2+30,184,52,26);x.fill();x.fillStyle='#16203a';x.beginPath();x.arc(58,-PH/2+56,10,0,7);x.fill();
  const gl=x.createLinearGradient(-PW/2,-PH/2,PW/2,PH/2);gl.addColorStop(0,'rgba(255,255,255,.13)');gl.addColorStop(.3,'rgba(255,255,255,0)');gl.addColorStop(.62,'rgba(255,255,255,0)');gl.addColorStop(.64,'rgba(255,255,255,.06)');gl.addColorStop(.75,'rgba(255,255,255,0)');
  x.fillStyle=gl;RR(x,-PW/2,-PH/2,PW,PH,84);x.fill();
  if(o.hand!==false)hand(PW,PH,o.skin);
  if(o.tap){const d=t-o.tap[2];if(d>0&&d<.6){x.strokeStyle=`rgba(255,255,255,${1-d/.6})`;x.lineWidth=6;x.beginPath();x.arc(o.tap[0]-PW/2+12,o.tap[1]-PH/2+12,30+d*120,0,7);x.stroke()}}
  x.restore()}
// ---- avatar of grandma ----
function gmaAvatar(g,X,Y,r){g.save();g.beginPath();g.arc(X,Y,r,0,7);g.clip();g.fillStyle='#c8b6ff';g.fillRect(X-r,Y-r,2*r,2*r);g.fillStyle='#ececec';g.beginPath();g.arc(X,Y-r*.05,r*.62,0,7);g.fill();g.beginPath();g.arc(X,Y-r*.72,r*.25,0,7);g.fill();
  g.fillStyle='#f2c49b';g.beginPath();g.arc(X,Y+r*.1,r*.48,0,7);g.fill();g.fillStyle='#9d4edd';g.beginPath();g.ellipse(X,Y+r*1.05,r*.8,r*.5,0,0,7);g.fill();
  g.strokeStyle='#222';g.lineWidth=r*.06;for(const s of[-1,1]){g.beginPath();g.arc(X+s*r*.2,Y+r*.05,r*.15,0,7);g.stroke()}g.fillStyle='#222';for(const s of[-1,1]){g.beginPath();g.arc(X+s*r*.2,Y+r*.05,r*.05,0,7);g.fill()}
  g.strokeStyle='#6a2020';g.beginPath();g.arc(X,Y+r*.25,r*.15,.3,2.8);g.stroke();g.restore()}
// ---- lock screen ----
function lockScr(n,tNew){return (g,SW,SH,t)=>{const gr=g.createLinearGradient(0,0,SW,SH);gr.addColorStop(0,'#1b1446');gr.addColorStop(.5,'#3a1f6e');gr.addColorStop(1,'#0e2a4a');g.fillStyle=gr;g.fillRect(0,0,SW,SH);
  for(let i=0;i<5;i++){g.fillStyle=`rgba(${120+i*20},${80+i*25},255,.16)`;g.beginPath();g.arc(SW*rnd(i+3),SH*rnd(i+9)*.8,120+rnd(i)*120,0,7);g.fill()}
  T(g,'🔒',SW/2,110,34,'#fff');T(g,'יום חמישי, 23 בנובמבר',SW/2,170,30,'rgba(255,255,255,.85)');T(g,'23:47',SW/2,280,150,'#fff');
  const N=Math.max(1,Math.floor(n));const bump=clamp((t-tNew)/.2);
  for(let j=2;j>=0;j--){if(N<=j)continue;const yy=520+j*18,ww=SW-60-j*40;g.fillStyle=j?`rgba(255,255,255,${.18-j*.05})`:'rgba(245,245,250,.92)';RR(g,(SW-ww)/2,yy-(j?0:bump*0),ww,j?150:150,30);g.fill()}
  // top card
  const cy=520;g.fillStyle='#25d366';RR(g,SW-30-34-62,cy+24,62,62,16);g.fill();g.fillStyle='#fff';g.beginPath();g.ellipse(SW-95,cy+53,20,17,0,0,7);g.fill();g.beginPath();g.moveTo(SW-110,cy+64);g.lineTo(SW-116,cy+76);g.lineTo(SW-100,cy+67);g.fill();
  T(g,'סבתא ❤️',SW-150,cy+46,32,'#111','right');T(g,'🎤 הודעה קולית (3:12)',SW-150,cy+92,28,'#333','right');T(g,'עכשיו',60,cy+46,24,'#777','left');
  if(N>1){g.fillStyle='rgba(255,255,255,.22)';RR(g,SW/2-150,720,300,58,29);g.fill();T(g,`+${N-1} התראות נוספות`,SW/2,750,28,'#fff')}
  // big unread bubble
  if(N>3){const k=back(clamp((t-tNew)/.25));g.save();g.translate(SW/2,900);g.scale(.85+.15*k,.85+.15*k);g.fillStyle='#ff3b30';g.beginPath();g.arc(0,0,92,0,7);g.fill();T(g,''+N,0,6,96,'#fff');g.restore();T(g,'הודעות קוליות מסבתא',SW/2,1030,32,'#fff')}
  g.fillStyle='rgba(255,255,255,.25)';for(const xx of[90,SW-90]){g.beginPath();g.arc(xx,SH-110,42,0,7);g.fill()}T(g,'🔦',90,SH-108,34,'#fff');T(g,'📷',SW-90,SH-108,34,'#fff')}}
// ---- chat screen ----
function wave(g,X,Y,w,seed,prog,col,col2){for(let i=0;i<26;i++){const h=8+rnd(i*7+seed)*30;g.fillStyle=i/26<prog?col2:col;RR(g,X+i*(w/26),Y-h/2,w/26-4,h,3);g.fill()}}
function chatScr(tScroll,tLast){return (g,SW,SH,t)=>{g.fillStyle='#ece5dd';g.fillRect(0,0,SW,SH);g.strokeStyle='rgba(0,0,0,.05)';g.lineWidth=3;for(let i=0;i<40;i++){g.beginPath();g.arc(rnd(i)*SW,rnd(i+50)*SH,10+rnd(i+9)*16,0,5);g.stroke()}
  // messages (from bottom)
  const sc=clamp((t-tScroll)/1.6);const showLast=t>tLast;const lk=back(clamp((t-tLast)/.3));
  const list=[];for(let i=36;i>=0;i--)list.push(i);
  const tr=(1-ease(sc))*3400;g.save();g.translate(0,tr);
  let yy=SH-170-(showLast?150*eout(clamp((t-tLast)/.25)):0);
  list.forEach((i,j)=>{const by=yy-j*118;if(by+tr<-200||by+tr>SH+200)return;const bw=390,bx=SW-30-bw;g.fillStyle='#fff';RR(g,bx,by-48,bw,96,22);g.fill();
    g.fillStyle='#34b7f1';g.beginPath();g.moveTo(bx+bw-60,by-18);g.lineTo(bx+bw-60,by+18);g.lineTo(bx+bw-30,by);g.fill();
    wave(g,bx+90,by-8,220,i,i===36?.3:0,'#b9c3c9','#34b7f1');gmaAvatar(g,bx+46,by,30);
    T(g,['3:12','4:47','2:05','6:30','1:58','9:14','0:47'][i%7],bx+bw-96,by+28,20,'#888','right');T(g,`23:${String(10+i).padStart(2,'0')}`,bx+100,by+30,18,'#999','left')});
  g.restore();
  if(showLast){g.save();const bx=SW-30-230,by=SH-170;g.translate(SW-30,by);g.scale(lk,lk);g.translate(-(SW-30),-by);g.fillStyle='#fff';g.shadowColor='rgba(0,0,0,.15)';g.shadowBlur=8;RR(g,bx,by-62,230,124,24);g.fill();g.shadowColor='transparent';
    T(g,'תבוא.',bx+130,by-6,64,'#111');T(g,'23:47',bx+40,by+38,18,'#999','left');g.restore()}
  // header
  g.fillStyle='#f7f7f7';g.fillRect(0,0,SW,190);g.fillStyle='rgba(0,0,0,.08)';g.fillRect(0,190,SW,2);T(g,'›',SW-40,130,64,'#007aff');T(g,'37',SW-80,132,26,'#007aff');
  gmaAvatar(g,SW-160,128,40);T(g,'סבתא ❤️',SW-215,112,34,'#111','right');const typing=Math.floor(t*3)%4;T(g,'מקלידה'+'.'.repeat(typing),SW-215,150,24,'#25a35a','right');
  T(g,'📞',70,128,34,'#007aff');T(g,'📹',140,128,34,'#007aff');
  g.fillStyle='#f7f7f7';g.fillRect(0,SH-110,SW,110);g.fillStyle='#fff';RR(g,90,SH-92,SW-180,58,29);g.fill();T(g,'הודעה',SW-120,SH-62,26,'#aaa','right');
  g.fillStyle='#25d366';g.beginPath();g.arc(48,SH-63,30,0,7);g.fill();T(g,'🎤',48,SH-61,28,'#fff')}}
// ---- call screen ----
function callScr(name,subFn,{spk=-1,avatar='🪖',bg=['#2b3a2a','#101810'],big=false,ff=false,vc=-1,end=false}={}){return (g,SW,SH,t)=>{const gr=g.createLinearGradient(0,0,0,SH);gr.addColorStop(0,bg[0]);gr.addColorStop(1,bg[1]);g.fillStyle=gr;g.fillRect(0,0,SW,SH);
  g.fillStyle='rgba(255,255,255,.12)';g.beginPath();g.arc(SW/2,250,96,0,7);g.fill();T(g,avatar,SW/2,256,92,'#fff');
  T(g,name,SW/2,big?430:410,big?72:50,'#fff');T(g,subFn(t),SW/2,big?510:470,big?48:32,'rgba(255,255,255,.75)');
  if(ff&&ff(t)){T(g,'⏩',SW/2,big?590:540,60,'#ffd93b')}
  const labels=[['🔇','השתק'],['⌨️','מקלדת'],['🔊','רמקול'],['➕','הוסף'],['📹','וידאו'],['👤','אנשי קשר']];
  labels.forEach(([ic,lb],i)=>{const cx=SW/2+(1-(i%3))*170,cy=700+Math.floor(i/3)*200;const on=i===2&&spk>=0&&t>spk;g.fillStyle=on?'#fff':'rgba(255,255,255,.18)';g.beginPath();g.arc(cx,cy,64,0,7);g.fill();
    T(g,ic,cx,cy+2,48,on?'#111':'#fff');T(g,lb,cx,cy+96,24,'#fff')});
  g.fillStyle='#ff3b30';g.beginPath();g.arc(SW/2,SH-180,66,0,7);g.fill();g.save();g.translate(SW/2,SH-178);g.rotate(2.36);T(g,'📞',0,0,52,'#fff');g.restore();
  if(vc>=0&&t>vc){const k=back(clamp((t-vc)/.3));g.save();g.translate(SW/2,400);g.scale(k,k);g.fillStyle='rgba(20,20,20,.92)';RR(g,-250,-230,500,190,30);g.fill();T(g,'🎙️ משנה קול',0,-190,30,'#ffd93b');
    ['ילד','רובוט','מפקד 🎖️'].forEach((s,i)=>{const on=i===2&&t>vc+.5;g.fillStyle=on?'#ffd93b':'rgba(255,255,255,.15)';RR(g,-235+i*160,-150,150,56,28);g.fill();T(g,s,-160+i*160,-121,26,on?'#111':'#fff')});
    g.fillStyle='rgba(255,255,255,.2)';RR(g,-220,-70,440,10,5);g.fill();const sl=clamp((t-vc-.5)/.6);g.fillStyle='#ffd93b';RR(g,-220,-70,440*(.3+.65*sl),10,5);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(-220+440*(.3+.65*sl),-65,16,0,7);g.fill();g.restore()}}}
// ---- grandma big-text contact search ----
function gDialScr(tFind,tCall){return (g,SW,SH,t)=>{if(t>tCall)return callScr('המפקד 🪖',()=> 'מחייג'+'.'.repeat(Math.floor(t*3)%4),{avatar:'🪖',bg:['#3b2a4a','#120a1a'],big:true})(g,SW,SH,t);
  g.fillStyle='#fff';g.fillRect(0,0,SW,SH);T(g,'אנשי קשר',SW-40,150,64,'#111','right');g.fillStyle='#eee';RR(g,30,200,SW-60,90,22);g.fill();
  const q='מפקד';const n=Math.min(q.length,Math.floor((t-tFind+.4)*7));T(g,'🔍 '+q.slice(0,Math.max(0,n))+(Math.floor(t*4)%2?'|':''),SW-60,248,52,'#111','right');
  const rows=n>=q.length?[['המפקד 🪖','של הנכד'],]:[['אבא','נייד'],['אורי הספר',''],['איציק מהשוק','']];
  rows.forEach(([a,b],i)=>{const y=380+i*170;g.fillStyle=i===0&&n>=q.length?'#e8f5e9':'#fff';g.fillRect(0,y-75,SW,150);g.fillStyle='#ddd';g.fillRect(40,y+75,SW-80,2);T(g,a,SW-50,y-14,70,'#111','right');if(b)T(g,b,SW-50,y+46,36,'#888','right')});
  if(n>=q.length){g.fillStyle='#34c759';g.beginPath();g.arc(100,380,60,0,7);g.fill();T(g,'📞',100,382,52,'#fff')}
  T(g,'גודל טקסט: ענק 👵',SW/2,SH-150,34,'#9d4edd')}}
// ---- 3D phone held in hand (screen texture) ----
function phone3(s,scrFn){const g=new THREE.Group();s.add(g);const body=new THREE.Mesh(rbox(.17,.34,.022,.025),mat('#1c1c1f',{rough:.3,metal:.6}));g.add(body);
  const frame=new THREE.Mesh(rbox(.176,.346,.016,.028),mat('#b8bbc2',{rough:.25,metal:.9}));g.add(frame);
  const cv=document.createElement('canvas');cv.width=268;cv.height=556;const cg=cv.getContext('2d');const tex=new THREE.CanvasTexture(cv);tex.colorSpace=THREE.SRGBColorSpace;
  const scr=new THREE.Mesh(new THREE.PlaneGeometry(.156,.324),new THREE.MeshBasicMaterial({map:tex,toneMapped:false}));scr.position.z=.0125;g.add(scr);
  const back=new THREE.Mesh(rbox(.06,.06,.01,.015),mat('#2a2a2e',{rough:.2,metal:.5}));back.position.set(.04,.11,-.013);g.add(back);
  g.userData.draw=(t)=>{cg.save();cg.scale(268/536,556/1132);(scrFn||((gg,SW,SH)=>{gg.fillStyle='#111';gg.fillRect(0,0,SW,SH)}))(cg,536,1132,t);cg.restore();tex.needsUpdate=true};
  const pl=new THREE.PointLight('#9fc4ff',.0,2.2,1.6);pl.position.z=.2;g.add(pl);g.userData.light=pl;return g}
function holdPhone(ph,P,armIdx=0,off=[0,-.86,.16],look=null){const v=new THREE.Vector3();P.arms[armIdx].localToWorld(v.set(...off));ph.position.copy(v);if(look)ph.lookAt(...look)}
function chapter(t,t0,n,sub){const d=t-t0;if(d<0||d>1.5)return;const k=d<.22?eout(d/.22):d>1.2?1-eout((d-1.2)/.3):1;x.save();x.globalAlpha=k;x.fillStyle='rgba(10,10,20,.6)';x.fillRect(0,0,W,H);
  x.translate(540,760);const s=.8+.2*back(clamp(d/.3));x.scale(s,s);x.textAlign='center';x.direction='rtl';x.textBaseline='middle';x.lineJoin='round';
  x.font='700 92px R';x.fillStyle='#ffd93b';x.fillText('דרך מס׳',0,-230);x.font='700 420px R';x.lineWidth=34;x.strokeStyle='#000';x.strokeText(n,0,0);x.fillStyle='#fff';x.fillText(n,0,0);
  x.font='700 84px R';x.lineWidth=18;x.strokeText(sub,0,250);x.fillStyle='#fff';x.fillText(sub,0,250);x.restore()}
function cctv(t,cam='CAM 03'){x.save();x.globalCompositeOperation='saturation';x.fillStyle='#000';x.fillRect(0,0,W,H);x.globalCompositeOperation='source-over';x.fillStyle='rgba(30,60,30,.18)';x.fillRect(0,0,W,H);
  for(let y=0;y<H;y+=6){x.fillStyle=`rgba(0,0,0,${.12+rnd(y+Math.floor(t*24))*.08})`;x.fillRect(0,y,W,2)}
  const by=(t*300)%H;x.fillStyle='rgba(255,255,255,.06)';x.fillRect(0,by,W,40);
  x.font='700 54px R';x.textAlign='left';x.direction='ltr';x.fillStyle='#fff';x.fillText(cam,60,150);if(Math.floor(t*2)%2){x.fillStyle='#ff2d2d';x.beginPath();x.arc(880,132,18,0,7);x.fill()}x.fillStyle='#fff';x.fillText('REC',910,150);
  const s=Math.floor(t*1)%60;x.font='700 46px R';x.fillText(`23-11  23:51:${String(7+s).padStart(2,'0')}`,60,1820-100);x.strokeStyle='rgba(255,255,255,.7)';x.lineWidth=5;
  for(const [a,b,c2,d] of[[40,40,1,1],[1040,40,-1,1],[40,1880,1,-1],[1040,1880,-1,-1]]){x.beginPath();x.moveTo(a,b+d*80);x.lineTo(a,b);x.lineTo(a+c2*80,b);x.stroke()}x.restore()}
function commentBox(t,t0,txt,dy=0){const k=eout(clamp((t-t0)/.35));if(k<=0)return;x.save();x.translate(0,(1-k)*400+dy);x.fillStyle='rgba(255,255,255,.97)';x.shadowColor='rgba(0,0,0,.3)';x.shadowBlur=30;RR(x,50,1120,980,250,40);x.fill();x.shadowColor='transparent';
  x.beginPath();x.arc(940,1200,46,0,7);x.fillStyle='#ffd93b';x.fill();T(x,'🙂',940,1202,50,'#111');T(x,'הוסף תגובה...',870,1196,40,'#888','right');
  const n=Math.floor(clamp((t-t0-.5)*12,0,txt.length));const tt=txt.slice(0,n);x.fillStyle='#eee';RR(x,90,1260,900,80,20);x.fill();T(x,tt+(Math.floor(t*3)%2?'|':''),960,1302,44,'#111','right');
  T(x,'👇',540,1040+Math.sin(t*8)*14,110,'#fff');x.restore()}
