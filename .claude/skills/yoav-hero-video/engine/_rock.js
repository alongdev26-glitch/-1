// ---- realistic boulder, inverted sword, no-clipping ----
function _h3(i,j,k){let n=i*374761393+j*668265263+k*2147483647;n=(n^(n>>>13))*1274126177;n=n^(n>>>16);return (n&0xffff)/65535}
function vnoise(px,py,pz){const i=Math.floor(px),j=Math.floor(py),k=Math.floor(pz),fx=px-i,fy=py-j,fz=pz-k;const s=a=>a*a*(3-2*a),u=s(fx),v=s(fy),w=s(fz);
  const L=(a,b,t)=>a+(b-a)*t;return L(L(L(_h3(i,j,k),_h3(i+1,j,k),u),L(_h3(i,j+1,k),_h3(i+1,j+1,k),u),v),L(L(_h3(i,j,k+1),_h3(i+1,j,k+1),u),L(_h3(i,j+1,k+1),_h3(i+1,j+1,k+1),u),v),w)}
function fbm(x_,y_,z_,o=5){let a=0,f=1,m=.5,t=0;for(let i=0;i<o;i++){a+=m*vnoise(x_*f+i*7.1,y_*f-i*3.3,z_*f+i*1.7);t+=m;f*=2.03;m*=.5}return a/t}
var _ROCKG=null;
function rockGeo(){if(_ROCKG)return _ROCKG;const g=new THREE.SphereGeometry(1,96,64);const p=g.attributes.position,n=p.count,col=new Float32Array(n*3),v=new THREE.Vector3();
  for(let i=0;i<n;i++){v.fromBufferAttribute(p,i);const d=fbm(v.x*1.2+3,v.y*1.2,v.z*1.2,5),d2=fbm(v.x*4,v.y*4,v.z*4,3);const d3=fbm(v.x*9,v.y*9,v.z*9,2);let r=.78+d*.5+d2*.1+d3*.035;
    // a few flat fracture planes
    r=Math.min(r,1.02-v.x*.12);v.multiplyScalar(r);v.x*=1.25;v.y*=.72;v.z*=1.0;if(v.y<-.12)v.y=-.12+(v.y+.12)*.12;p.setXYZ(i,v.x,v.y,v.z);
    const strata=Math.sin(v.y*22+d*9)*.035,dark=(r-.95)*.9;const dk=(r-.95)*.55,tn=d3*.08;let c=[.25+d2*.1+tn+strata*.6+dk,.235+d2*.09+tn+strata*.6+dk,.21+d2*.08+tn+strata*.6+dk];col.set(c.map(q=>Math.max(.04,Math.min(.45,q))),i*3)}
  g.computeVertexNormals();const nn=g.attributes.normal;
  for(let i=0;i<n;i++){const ny=nn.getY(i);v.fromBufferAttribute(p,i);const m=fbm(v.x*2.5+9,v.y*2.5,v.z*2.5,3);const moss=Math.max(0,Math.min(1,(ny-.45)*2.2))*Math.max(0,Math.min(1,(m-.45)*4));
    const base=[col[i*3],col[i*3+1],col[i*3+2]];const ms=[.10,.15,.04];const bot=v.y<-.05?.75:1;for(let c=0;c<3;c++)col[i*3+c]=(base[c]*(1-moss)+ms[c]*moss)*bot}
  g.setAttribute('color',new THREE.BufferAttribute(col,3));_ROCKG=g;return g}
var _COBT=null;
function cobbleTex(){if(_COBT)return _COBT;const c=document.createElement('canvas');c.width=c.height=1024;const q=c.getContext('2d');q.fillStyle='#7d756a';q.fillRect(0,0,1024,1024);
  let sd=1;const R_=()=>(sd=(sd*16807)%2147483647)/2147483647;for(let r=0;r<22;r++)for(let k=0;k<22;k++){const w=40+R_()*12,h=40+R_()*10,xx=k*46.5+(r%2)*23+R_()*4,yy=r*46.5+R_()*4;const l=150+R_()*45|0;
    q.fillStyle=`rgb(${l},${l-8},${l-20})`;q.beginPath();q.roundRect(xx,yy,w,h,10);q.fill();q.fillStyle='rgba(255,255,255,.08)';q.beginPath();q.roundRect(xx+4,yy+3,w-12,h*.4,8);q.fill()}
  _COBT=new THREE.CanvasTexture(c);_COBT.colorSpace=THREE.SRGBColorSpace;_COBT.anisotropy=8;return _COBT}
function rockSword(R,col,glow){const sw=sword(col,glow);sw.rotation.set(Math.PI-.18,0,0);sw.position.set(0,R.userData.sy,R.userData.sz);R.add(sw);return sw}
function rock(s,x=0,z=0){const g=new THREE.Group();g.position.set(x,0,z);s.add(g);
  const m=new THREE.Mesh(rockGeo(),new THREE.MeshStandardMaterial({vertexColors:true,roughness:.96,metalness:0}));m.scale.setScalar(1.15);m.position.y=.12;m.castShadow=m.receiveShadow=true;g.add(m);
  // rubble + tufts around the base
  for(let i=0;i<9;i++){const a=i/9*6.28+rnd(i+40)*.5,r=1.7+rnd(i+41)*.7;const st=new THREE.Mesh(rockGeo(),m.material);st.scale.setScalar(.09+rnd(i+42)*.13);st.position.set(Math.cos(a)*r,.02,Math.sin(a)*r*.85);st.rotation.y=rnd(i+43)*6;st.castShadow=true;g.add(st)}
  const gm=new THREE.MeshStandardMaterial({color:'#4f7a2c',roughness:.9});for(let i=0;i<14;i++){const a=i/14*6.28+rnd(i+60),r=1.45+rnd(i+61)*.35;const t_=new THREE.Mesh(new THREE.ConeGeometry(.05,.22+rnd(i+62)*.15,4),gm);t_.position.set(Math.cos(a)*r,.1,Math.sin(a)*r*.85);t_.rotation.z=(rnd(i+63)-.5)*.6;g.add(t_)}
  // find the surface height at the sword spot
  const sz=.42,ray=new THREE.Raycaster(new THREE.Vector3(0,5,sz),new THREE.Vector3(0,-1,0));m.updateMatrixWorld(true);g.updateMatrixWorld(true);const hit=ray.intersectObject(m)[0];const top=hit?hit.point.y-g.position.y:1;
  g.userData.top=top;g.userData.sy=top+.4;g.userData.sz=sz;
  const crack=new THREE.Mesh(new THREE.CircleGeometry(.16,16),new THREE.MeshBasicMaterial({color:'#2a2622'}));crack.rotation.x=-Math.PI/2+.25;crack.position.set(0,top+.012,sz);g.add(crack);
  const sw=rockSword(g,'#c9ccd3',.15);g.userData.sw=sw;
  const pl=new THREE.Mesh(new THREE.CircleGeometry(5,64),new THREE.MeshStandardMaterial({map:cobbleTex(),roughness:.95}));pl.rotation.x=-Math.PI/2;pl.position.y=.03;pl.receiveShadow=true;g.add(pl);
  const curb=new THREE.Mesh(new THREE.TorusGeometry(5,.12,8,80),mat('#9a9184',{rough:.9}));curb.rotation.x=Math.PI/2;curb.position.y=.04;curb.scale.z=.5;g.add(curb);
  g.userData.rx=1.25*1.15+.22;g.userData.rz=1.15+.22;(s.userData.rocks=s.userData.rocks||[]).push(g);return g}
function pushOut(s){const rs=s.userData.rocks;if(!rs)return;if(!s.userData.people)s.userData.people=s.children.filter(c=>c.getObjectByProperty('isSkinnedMesh',true));
  for(const p of s.userData.people){if(!p.visible)continue;for(const r of rs){const dx=(p.position.x-r.position.x)/r.userData.rx,dz=(p.position.z-r.position.z)/r.userData.rz,d=Math.hypot(dx,dz);
    if(d<1&&p.position.y<1.5){const k=d<1e-4?1:1/d;p.position.x=r.position.x+dx*k*r.userData.rx;p.position.z=r.position.z+dz*k*r.userData.rz}}}}
SPEC.forEach(o=>{const f=o.upd;o.upd=function(t,l){f.call(this,t,l);pushOut(this.s)}});
