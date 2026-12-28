// end card scene of a short: question to the viewers + door to the next city
import * as L from './lib.js';const{S,D,door,actor,txt,back,st,T,px,rnd}=L;
export const outro=(n,o,bg)=>{L.cityDef({...o,keys:'לשקר המרק מלך? לא? למעלה? הצעדים לישון? באמת? לחבק? הצבע גיל מתגעגעים? בקופסה? הצל מוזר לחזור? בתגובות!'});
 const q=(t,u)=>{const k=back(st(u,.05,.3));[[150,150,-.18,'#ffd23f'],[930,150,.18,'#ff7ab8']].forEach(([X,Y,r,c],i)=>txt('?',X,Y+Math.sin(t*5+i)*16,210*k+1,c,{lw:.13,r:r+Math.sin(t*4+i)*.06}))};
 S(0,0,{set:'pl',sg:1,bg:'folk',bgex:'happy',c:{d:7,y:1.6,m:'in'},fx:[['pop',.05,.8],['ding',.15,.6]],f(t,u,l){actor(['ido',-.5,.3,'wow>grin@.4','talk>point@.55',{ry:.05}],t,u,l);actor(D(.85,.45,{wow:1,wag:3,ry:-.15}),t,u,l)},ov:q});
 S(1,0,{set:'pl',sg:1,c:{d:9,y:1.9,m:'in'},fx:[['whoosh',0,.7],['tada',.15,.6]],f(t,u,l){door(t,.55,-1.2,0,String(n+1),.35+.1*Math.sin(t*3),1);actor(['ido',-1.35,.7,'laugh','cheer',{ry:.25}],t,u,l);actor(D(1.65,.8,{pant:1,wag:4,ry:-.3}),t,u,l);for(let i=0;i<16;i++){const k=(t*.7+rnd(i))%1;px('glow',.55+(rnd(i+3)-.5)*2.4,.4+rnd(i+6)*2.8,-.9+k,.1*(1-k),'#ffd23f')}},ov(t,u){txt('העיר הבאה…',540,150,130*back(st(u,.1,.3))+1,'#ffd23f',{lw:.16,r:-.03})}});
};
