// ---- sponsor end card: Deal City ----
const SPIMG=new Image();SPIMG.src='spon_icon.png';
function drawSpon(t){const u=t-window.SPON;const k=eout(clamp(u/.45));x.save();x.globalAlpha=k;
  const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'#1e63d6');g.addColorStop(1,'#0f3f9e');x.fillStyle=g;x.fillRect(0,0,W,H);
  const cols=['#e63946','#f4a261','#ffd93b','#2a9d8f','#3a86ff','#9b5de5'];for(let i=0;i<6;i++){x.fillStyle=cols[i];x.fillRect(i*W/6,0,W/6+1,22);x.fillRect(i*W/6,H-22,W/6+1,22)}
  const T=(s,X,Y,sz,f,st='#0a2a6a')=>{x.font=`700 ${sz}px R`;x.textAlign='center';x.direction='rtl';x.lineJoin='round';x.lineWidth=sz*.18;x.strokeStyle=st;x.strokeText(s,X,Y);x.fillStyle=f;x.fillText(s,X,Y)};
  T('הסרטון בחסות',540,330,78,'#fff');
  const b=back(clamp((u-.15)/.5)),sz=520*b;x.save();x.translate(540,720);x.rotate(Math.sin(u*2.2)*.04);x.shadowColor='rgba(0,0,0,.45)';x.shadowBlur=40;x.shadowOffsetY=16;
  x.beginPath();x.roundRect(-sz/2,-sz/2,sz,sz,sz*.22);x.fillStyle='#fff';x.fill();x.shadowColor='transparent';x.clip();if(SPIMG.complete&&sz>1)x.drawImage(SPIMG,-sz/2,-sz/2,sz,sz);x.restore();
  T('דיל סיטי',540,1150,150,'#fff');T('קונים • בונים • מנצחים!',540,1270,66,'#ffd93b');
  const p=1+Math.sin(u*5)*.04;x.save();x.translate(540,1480);x.scale(p,p);x.fillStyle='#ffd93b';x.beginPath();x.roundRect(-430,-80,860,150,75);x.fill();
  x.font='700 58px R';x.textAlign='center';x.direction='rtl';x.fillStyle='#0a2a6a';x.fillText('הורידו עכשיו • הקישור בתיאור',0,18);x.restore();
  x.font='700 54px R';x.direction='rtl';x.fillStyle='rgba(255,255,255,.85)';x.fillText('#דיל_סיטי',540,1680);x.restore()}
