import {makeChar,bx,mesh,THREE,ctex,M,clamp} from './ch.js';
export const SP={
tom:{kid:1,seed:41,skin:'#f4c6a0',hair:'#d8571f',hairStyle:'messy',shirt:'#16b3a6',pants:'#33406b',shoes:'#f4f4f4',socks:['#ffffff','#ffc52e'],iris:'#5a3a1a',iris2:'#c98a3a',browC:'#a8400f',freckles:1,cuff:'#ffc52e'},
dbl:{kid:1,seed:41,skin:'#f4c6a0',hair:'#d8571f',hairStyle:'messy',shirt:'#16b3a6',pants:'#33406b',shoes:'#f4f4f4',socks:['#ffffff','#ffc52e'],iris:'#5a3a1a',iris2:'#c98a3a',browC:'#a8400f',freckles:1,cuff:'#ffc52e'},
shk:{seed:43,skin:'#e9bd9b',hair:'#c9cbd6',hairStyle:'bun',browC:'#9a9cab',shirt:'#c2447c',pants:'#7a2c58',shoes:'#5a2a4a',wrinkles:1,buttons:1,lash:1,glasses:'#2a2a38',collar:'#ffe08a',iris:'#3a6a5a',iris2:'#8fd0b0',tw:.74,noseW:.16,noseH:.17,earring:'#ffd23f'},
mm:{seed:45,skin:'#f0be98',hair:'#a8401a',hairStyle:'bun',shirt:'#8a6ae0',pants:'#4a4a7a',lash:1,tw:.68,noseW:.13,noseH:.12,earring:'#ffd23f',iris:'#3a6a3a',iris2:'#8fd07a',browC:'#7a2c10'},
c1:{kid:1,seed:21,skin:'#f6cba6',hair:'#e8b04a',hairStyle:'pony',shirt:'#ff8fb1',pants:'#5a4fcf',short:1,lash:1},
c2:{kid:1,seed:23,skin:'#a86b42',hair:'#1a1210',hairStyle:'short',shirt:'#ff8a1f',pants:'#2a3b4d',short:1},
c3:{seed:25,skin:'#f0bd95',hair:'#5a3a20',hairStyle:'side',shirt:'#2aa86a',pants:'#38405a',short:1},
c4:{seed:27,skin:'#e6ab7e',hair:'#2a1a14',hairStyle:'long',shirt:'#ffc22e',pants:'#3a6a9a',short:1,lash:1},
c5:{kid:1,seed:29,skin:'#efb68c',hair:'#6b3d1f',hairStyle:'bigcurls',shirt:'#6fd0ff',pants:'#c2456b',short:1,lash:1}};
function extra(n,C){const T=C.T,TH=C.TH,hd=C.hd;
 if(n==='tom'||n==='dbl'){const q=n==='tom'?-1:1;
  // hoodie: hood roll, pocket, bolt on the chest, plaster on the cheek - mirrored on the double
  bx(T,.62,.16,.5,'#0f8f86',0,TH+.02,-.05,.08);bx(T,.4,.17,.05,'#0f8f86',0,TH*.2,.205,.04);for(const s of[-1,1])bx(T,.03,.2,.03,'#ffffff',s*.09,TH*.78,.215,.01);
  const b=new THREE.Group();b.position.set(q*.15,TH*.55,.215);b.scale.x=q;T.add(b);const sp=new THREE.Shape();[[.05,.16],[-.09,-.015],[-.015,-.015],[-.05,-.16],[.09,.03],[.015,.03]].forEach(([X,Y],k)=>k?sp.lineTo(X,Y):sp.moveTo(X,Y));mesh(b,new THREE.ExtrudeGeometry(sp,{depth:.02,bevelEnabled:true,bevelSize:.008,bevelThickness:.006,bevelSegments:2}),new THREE.MeshStandardMaterial({color:'#ffc52e',side:2,roughness:.5}),0,0,0);
  const p=new THREE.Group();p.position.set(q*.31,-.2,C.HD/2+.012);p.rotation.z=q*.45;hd.add(p);bx(p,.25,.095,.03,'#ff5d8f',0,0,0,.045);bx(p,.09,.085,.034,'#ffd9e6',0,0,.002,.01);for(const s of[-1,1])for(const u of[-1,1])mesh(p,new THREE.SphereGeometry(.008,6,5),'#c2326a',s*.085,u*.018,.017);C.pl=p}
 if(n==='shk'){for(let i=0;i<5;i++)for(const y of[0,1])mesh(hd,new THREE.CylinderGeometry(.085,.085,.24,12),i%2?'#ff8fb8':'#8fd0ff',(i-2)*.2,.4+y*.14,.28-y*.22).rotation.z=Math.PI/2;bx(T,.8,.12,.52,'#ffe08a',0,.16,0,.04)}
 if(n==='mm'){bx(T,.74,.1,.5,'#ffd23f',0,.14,0,.04);bx(hd,.98,.09,.8,'#ffd23f',0,.33,0,.04)}
 C.g.traverse(m=>{if(m.isMesh)m.frustumCulled=false});return C}
export const mk=()=>Object.fromEntries(Object.entries(SP).map(([k,v])=>[k,extra(k,makeChar(v))]));
