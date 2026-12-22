window.SCH_H??=12;window.SCH_DX??=2;window.SCH_DZ??=10;window.SCH_CELL??=3;window.SCH_RY??=0;
// ===== user's school model (FBX) -> merged colored chunks that can break apart =====
const {FBXLoader}=await import('three/addons/loaders/FBXLoader.js');const BGU=await import('three/addons/utils/BufferGeometryUtils.js');
const SCHPAL=[[/brick/i,'#c8644a'],[/concrete|white/i,'#efe6d6'],[/siding/i,'#f2d58a'],[/tile/i,'#9aa3ad'],[/glass|window_gray|reflect/i,'#8ecae6'],[/fenc/i,'#8d99a6'],[/sand|ground/i,'#d9c7a0'],[/mahogany/i,'#7a4a2a'],[/charcoal/i,'#3a3f47'],[/chrome/i,'#b8c2cc']];
const SCHT=window.NO_SCHOOL?null:await (async()=>{let o;try{o=await new FBXLoader().loadAsync('school.fbx')}catch(e){return null}o.updateMatrixWorld(true);const bb=new THREE.Box3().setFromObject(o);const sz=bb.getSize(new THREE.Vector3()),c=bb.getCenter(new THREE.Vector3());
  const K=window.SCH_H/sz.y;const N=new THREE.Matrix4().makeScale(K,K,K).multiply(new THREE.Matrix4().makeTranslation(-c.x,-bb.min.y,-c.z));
  const CS=window.SCH_CELL;const buck={};
  o.traverse(m=>{if(!m.isMesh)return;let g=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone();const keep=new THREE.BufferGeometry();keep.setAttribute('position',g.getAttribute('position'));if(g.getAttribute('normal'))keep.setAttribute('normal',g.getAttribute('normal'));else keep.computeVertexNormals();
    keep.applyMatrix4(new THREE.Matrix4().multiplyMatrices(N,m.matrixWorld));const mats=[].concat(m.material);const groups=g.groups.length?g.groups:[{start:0,count:keep.getAttribute('position').count,materialIndex:0}];
    groups.forEach(gr=>{const mt=mats[gr.materialIndex]||mats[0];let col=mt.color?'#'+mt.color.getHexString():'#cccccc';const hit=SCHPAL.find(p=>p[0].test(mt.name));if(hit)col=hit[1];else if(mt.map||mt.color.getHSL({}).l<.06)col='#e9e2d2';
      const P=keep.getAttribute('position'),Nn=keep.getAttribute('normal');const st=gr.start,cn=Math.min(gr.count,P.count-st);if(cn<=0)return;
      const pos=new Float32Array(cn*3),nor=new Float32Array(cn*3);pos.set(P.array.subarray(st*3,(st+cn)*3));nor.set(Nn.array.subarray(st*3,(st+cn)*3));
      // per-triangle bucketing so big meshes split into cells
      for(let t=0;t<cn;t+=3){const cx=(pos[t*3]+pos[t*3+3]+pos[t*3+6])/3,cy=(pos[t*3+1]+pos[t*3+4]+pos[t*3+7])/3,cz=(pos[t*3+2]+pos[t*3+5]+pos[t*3+8])/3;
        const key=Math.floor(cx/CS)+','+Math.floor(cy/(CS*.7))+','+Math.floor(cz/CS);const b=(buck[key]||(buck[key]={}));const a=(b[col]||(b[col]={p:[],n:[]}));
        for(let j=0;j<9;j++){a.p.push(pos[t*3+j]);a.n.push(nor[t*3+j])}}})});
  const cells=[];for(const key in buck){const [ix,iy,iz]=key.split(',').map(Number);const ctr=new THREE.Vector3((ix+.5)*CS,(iy+.5)*CS*.7,(iz+.5)*CS);const parts=[];
    for(const col in buck[key]){const a=buck[key][col];const g=new THREE.BufferGeometry();const pa=new Float32Array(a.p);for(let i=0;i<pa.length;i+=3){pa[i]-=ctr.x;pa[i+1]-=ctr.y;pa[i+2]-=ctr.z}
      g.setAttribute('position',new THREE.BufferAttribute(pa,3));g.setAttribute('normal',new THREE.BufferAttribute(new Float32Array(a.n),3));parts.push({col,g})}cells.push({ctr,parts})}
  const fb=new THREE.Box3();cells.forEach(c=>fb.expandByPoint(c.ctr));return {cells,size:sz.clone().multiplyScalar(K)}})();
const SCHM={};const schMat=c=>SCHM[c]||(SCHM[c]=new THREE.MeshStandardMaterial({color:c,roughness:.85,side:THREE.DoubleSide}));
function school(s,x_,z_,ry=window.SCH_RY){const g=new THREE.Group();g.position.set(x_,0,z_);g.rotation.y=ry;s.add(g);const B=[];if(!SCHT){g.userData.boom=()=>{};return g}
  SCHT.cells.forEach((c,i)=>{const cg=new THREE.Group();cg.position.copy(c.ctr);g.add(cg);c.parts.forEach(p=>{const m=new THREE.Mesh(p.g,schMat(p.col));m.castShadow=true;m.receiveShadow=true;cg.add(m)});
    const out=new THREE.Vector3(c.ctr.x,0,c.ctr.z).normalize();B.push({m:cg,p0:c.ctr.clone(),v:new THREE.Vector3(out.x*(2+rnd(i)*4),2+c.ctr.y*.5+rnd(i+3)*4,out.z*(2+rnd(i+5)*3)+5+rnd(i+7)*5),r:new THREE.Vector3((rnd(i+1)-.5)*6,(rnd(i+2)-.5)*6,(rnd(i+4)-.5)*6),dl:rnd(i+9)*.35})});
  s.updateMatrixWorld(true);{const b0=new THREE.Box3().setFromObject(g);g.position.z+=z_-b0.max.z;g.position.x+=x_-(b0.min.x+b0.max.x)/2+(window.SCH_DX??0);g.position.z+=(window.SCH_DZ??0)}
  // hide town pieces that overlap the school footprint
  s.updateMatrixWorld(true);const fb=new THREE.Box3().setFromObject(g).expandByScalar(1.5);const v=new THREE.Vector3();
  s.children.forEach(o=>{if(o===g||!o.isMesh&&!o.isGroup)return;o.getWorldPosition(v);if(v.x>fb.min.x&&v.x<fb.max.x&&v.z>fb.min.z&&v.z<fb.max.z&&o.geometry?.type!=='PlaneGeometry')o.visible=false});
  g.userData.boom=(d)=>{B.forEach(b=>{const dd=Math.min(Math.max(0,d-b.dl),2.4);if(dd<=0){b.m.position.copy(b.p0);b.m.rotation.set(0,0,0);return}
    b.m.position.set(b.p0.x+b.v.x*dd,Math.max(.4,b.p0.y+b.v.y*dd-4.9*dd*dd*.7),b.p0.z+b.v.z*dd);b.m.rotation.set(b.r.x*dd,b.r.y*dd,b.r.z*dd)})};return g}
// ===== grey freeze wave (world-space sphere; everything inside turns grey, except kept objects) =====
const GWU={gwC:{value:new THREE.Vector3()},gwR:{value:0},gwA:{value:0}};window.GWU=GWU;
function gwPatch(m){if(m.userData.gw)return m;m.userData.gw=1;const ob=m.onBeforeCompile;m.onBeforeCompile=(sh,r)=>{if(ob)ob(sh,r);Object.assign(sh.uniforms,GWU);
    sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vGW;').replace('#include <project_vertex>','#include <project_vertex>\nvGW=(modelMatrix*vec4(transformed,1.)).xyz;');
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vGW;uniform vec3 gwC;uniform float gwR;uniform float gwA;')
      .replace('#include <dithering_fragment>','#include <dithering_fragment>\n{float dd=length(vGW-gwC);float k=smoothstep(gwR,gwR-1.2,dd)*gwA;float gy=dot(gl_FragColor.rgb,vec3(.299,.587,.114));gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(gy)*vec3(.92,.96,1.04),k);float e=exp(-pow((dd-gwR)*1.6,2.))*gwA;gl_FragColor.rgb+=vec3(.55,.8,1.)*e*.7;}')};
  const ck=m.customProgramCacheKey?.bind(m);m.customProgramCacheKey=()=>(ck?ck():'')+'gw';m.needsUpdate=true;return m}
function greyable(s,keep=[]){const ks=new Set();keep.forEach(k=>k.traverse(o=>{if(o.material)[].concat(o.material).forEach(mm=>ks.add(mm))}));
  s.traverse(o=>{if(!o.material)return;let inK=false;keep.forEach(k=>{let p=o;while(p){if(p===k)inK=true;p=p.parent}});if(inK)return;
    if(Array.isArray(o.material))o.material=o.material.map(mm=>gwPatch(ks.has(mm)?mm.clone():mm));else o.material=gwPatch(ks.has(o.material)?o.material.clone():o.material)})}
