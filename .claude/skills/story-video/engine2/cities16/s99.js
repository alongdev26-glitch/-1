// cover still only: node rn.js 99 cover cover.png
import * as L from './lib.js';const{S,D,door,px,rnd,actor,txt,x,THREE,big}=L;
L.cityDef({rule:' | ',mood:['mind','dusk',.45],tint:'#e8d8ff',signCol:'#3a1f5a',keys:''});
S(0,0,{set:'pl',sg:0,c:{d:10,y:2.1,h:-.5,m:'x'},f(t,u,l){
 [[.55,-2.2,1.15,'16',.6]].forEach(([X,Z,s,n,k],i)=>door(t+i,X,Z,0,n,k,s,i));
 for(let i=0;i<170;i++)px('ball',(rnd(i)-.5)*9,.0+rnd(i+9)*.05,-3+rnd(i+3)*7,.3+rnd(i+5)*.55,['#e8260a','#ff4d10','#ff9a10'][i%3]);
 px('cube',.15,.22,.9,[3.2,.5,1.4],'#6a4a8a');
 actor(['ido',-.5,.85,'scream','fear',{y:.47,ry:.05,s:1.12}],1,u,l);actor(D(.95,1.05,{y:.47,ry:-.25,wow:1,s:1.12}),1,u,l);
 actor(['cp1',-2.0,-.5,'angry','point',{ry:.35,y:.3}],1,u,l);actor(['myr',2.0,-.9,'smug','hips',{ry:-.3,y:.75}],1,u,l)}});
window.CT=()=>{x.setTransform(1,0,0,1,0,0);const g=x.createLinearGradient(0,0,0,700);g.addColorStop(0,'rgba(40,10,90,.8)');g.addColorStop(1,'rgba(40,10,90,0)');x.fillStyle=g;x.fillRect(0,0,1080,700);
 txt('בעיר הזאת',540,200,188,'#ffdd1f',{ex:26,exc:'#8a1a10',lw:.16,r:-.02});txt('16 חוקים מטורפים!',540,400,122,'#ffffff',{ex:22,exc:'#e8203a',lw:.16,r:-.02});
 x.save();x.translate(540,1700);x.rotate(-.03);x.fillStyle='#e8203a';x.strokeStyle='#fff';x.lineWidth=10;x.beginPath();x.roundRect(-400,-85,800,170,34);x.fill();x.stroke();x.restore();txt('הסרט המלא!',540,1700,126,'#ffffff',{lw:0,r:-.03})};
