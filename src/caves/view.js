import * as T from 'three'
import {caves} from '../../shared/caves/index.js'
import {mouthBasis} from '../../shared/caves/stone.js'
import {stoneMaps,geology} from '../wildStone.js'
import {reveal} from './cut.js'

const {sin,cos,abs,max,min,sqrt,hypot,PI}=Math
const hash=(a,b,c)=>{const x=sin(a*127.1+b*311.7+c*74.7)*43758.5453;return x-Math.floor(x)}

function mergeGeos(geos){
 let vCount=0,iCount=0
 for(const g of geos){
  vCount+=g.attributes.position.count
  iCount+=g.index?g.index.count:g.attributes.position.count
 }
 const pos=new Float32Array(vCount*3),nor=new Float32Array(vCount*3),idx=new Uint32Array(iCount)
 let vOff=0,iOff=0
 for(const g of geos){
  const p=g.attributes.position,n=g.attributes.normal
  pos.set(p.array,vOff*3)
  if(n)nor.set(n.array,vOff*3)
  if(g.index){
   const a=g.index.array
   for(let k=0;k<a.length;k++)idx[iOff+k]=a[k]+vOff
   iOff+=a.length
  }else{
   for(let k=0;k<p.count;k++)idx[iOff+k]=vOff+k
   iOff+=p.count
  }
  vOff+=p.count
  g.dispose()
 }
 const out=new T.BufferGeometry()
 out.setAttribute('position',new T.BufferAttribute(pos,3))
 out.setAttribute('normal',new T.BufferAttribute(nor,3))
 out.setIndex(new T.BufferAttribute(idx,1))
 return out
}

// Smooth glaciated Canadian Shield gneiss slab/boulder with stratified steps.
function rockBlob(cx,cy,cz,sx,sy,sz,seed,flatBottom=false,rx=0,ry=0,rz=0,detail=3){
 const g=new T.IcosahedronGeometry(1,detail)
 const p=g.attributes.position,m=new T.Matrix4().makeRotationFromEuler(new T.Euler(rx,ry,rz))
 const v=new T.Vector3()
 for(let i=0;i<p.count;i++){
  v.fromBufferAttribute(p,i)
  const n1=sin(v.x*2.4+seed*1.7)*cos(v.y*2.1-seed)+sin(v.z*2.7+seed*2.3)*.65
  const n2=sin(v.x*5.1-v.z*4.3+seed*3.1)*cos(v.y*4.6+seed)
  // Glaciated dome with subtle stepped bedding planes.
  const strata=.045*sin(v.y*8+v.x*2+seed)
  const ridge=1+.16*n1+.05*n2+strata-.06*abs(v.y)
  v.multiplyScalar(ridge)
  v.set(v.x*sx,v.y*sy,v.z*sz)
  if(flatBottom&&v.y< -sy*.32)v.y= -sy*.32+(v.y+sy*.32)*.18
  v.applyMatrix4(m)
  v.x+=cx;v.y+=cy;v.z+=cz
  p.setXYZ(i,v.x,v.y,v.z)
 }
 g.computeVertexNormals()
 return g
}

// Real 3D Canadian Shield granite arch, cliff shoulders, mossy brow, and talus
// framing every mouth so the terrain cut and SDF crown are 100% enclosed.
function buildMouthArches(c,chart){
 const geos=[]
 for(const m of c.mouths||[]){
  if(m.kind==='sink')continue
  const [dx,dz]=mouthBasis(m),rx=-dz,rz=dx
  const seed=m.seed||7,fl=Array.isArray(m.floor)?m.floor:[m.y??0,m.y??0]
  const W=m.w,D=m.d,H=m.h??2.85,brow=m.brow??2.1
  const toLocal=(u,s,y)=>[m.x+rx*u+dx*s,y,m.z+rz*u+dz*s]
  const groundAt=(lx,lz)=>chart.height(c.x+lx,c.z+lz)-c.y
  const flAt=s=>fl[0]+(fl[1]-fl[0])*min(1,max(0,(s+D)/(2*D)))
  // 1. Heavy overhanging granite arch lintel & mossy crest completely enclosing the SDF roof.
  const spans=[
   {s:-D+1.35,u:-W*.98,yOff:H*.65,sx:1.55,sy:1.35,sz:1.6},
   {s:-D+1.35,u: W*.98,yOff:H*.65,sx:1.55,sy:1.35,sz:1.6},
   {s:-D+1.45,u:-W*.52,yOff:H*.96,sx:1.85,sy:1.15,sz:1.7},
   {s:-D+1.45,u: W*.52,yOff:H*.96,sx:1.85,sy:1.15,sz:1.7},
   {s:-D+1.55,u:0,     yOff:H*1.08,sx:2.35,sy:1.18,sz:1.95},
   // Thick mid-arch crown boulders (high enough to bury any SDF roof peak).
   {s:-D+3.2, u:-W*.8, yOff:H*.92,sx:2.25,sy:1.4, sz:2.2},
   {s:-D+3.2, u: W*.8, yOff:H*.92,sx:2.25,sy:1.4, sz:2.2},
   {s:-D+3.3, u:0,     yOff:H*1.12,sx:2.85,sy:1.45,sz:2.4},
   // Rear arch ridge sealing the back terrain cut well past +D+1.2.
   {s:D+.4,   u:-W*.88,yOff:H*.85,sx:2.4, sy:1.35,sz:2.4},
   {s:D+.4,   u: W*.88,yOff:H*.85,sx:2.4, sy:1.35,sz:2.4},
   {s:D+.5,   u:0,     yOff:H*.98,sx:3.1, sy:1.45,sz:2.6},
   // Mossy granite apron tapering naturally down into the hillside behind.
   {s:D+2.4,  u:-W*.65,yOff:.35,  sx:2.8, sy:1.15,sz:2.4,hill:true},
   {s:D+2.4,  u: W*.65,yOff:.35,  sx:2.8, sy:1.15,sz:2.4,hill:true},
   {s:D+2.7,  u:0,     yOff:.55,  sx:3.2, sy:1.2, sz:2.5,hill:true}
  ]
  spans.forEach((b,k)=>{
   const [lx,_,lz]=toLocal(b.u,b.s,0)
   const gy=groundAt(lx,lz)
   const cy=b.hill?gy+b.yOff:max(flAt(b.s)+b.yOff+brow*.22,gy+.45)
   const a=Math.atan2(dx,-dz)+(hash(k,seed,1)-.5)*.32
   geos.push(rockBlob(lx,cy,lz,b.sx,b.sy,b.sz,seed+k*1.37,false,(hash(k,seed,2)-.5)*.16,a,(hash(k,seed,3)-.5)*.14,3))
  })
  // 2. Flanking granite cliff shoulders on left and right covering the cut side walls.
  for(const side of [-1,1]){
   for(let k=0;k<7;k++){
    const t=k/6,s=-D-.5+t*(2*D+3.2)
    const u=side*(W+.88+.52*sin(t*PI)+.3*(hash(k,side,seed)-.5))
    const [lx,_,lz]=toLocal(u,s,0)
    const gy=groundAt(lx,lz),fY=flAt(s)
    const top=t<.16?gy+.88:max(gy+1.4,fY+H*(.72+.22*sin(t*PI)))
    const bot=min(fY-.6,gy-.7),sy=(top-bot)*.54
    geos.push(rockBlob(lx,(top+bot)*.5,lz,1.5+.32*hash(k,seed,4),sy,1.6+.3*hash(k,seed,5),seed+k*2.1+side*7,true,0,Math.atan2(dx,-dz)+(hash(k,side,6)-.5)*.45,0,3))
   }
   // Outer mossy talus boulders feathering into the forest floor.
   for(let k=0;k<5;k++){
    const s=-D-1.6+k*1.55+(hash(k,side,9)-.5)*.55
    const u=side*(W+2.2+1.6*hash(k,side,10))
    const [lx,_,lz]=toLocal(u,s,0)
    const gy=groundAt(lx,lz),sc=.62+.68*hash(k,side,11)
    geos.push(rockBlob(lx,gy+sc*.22,lz,sc*1.35,sc*.68,sc*1.15,seed+30+k*3.3+side*5,true,0,hash(k,side,12)*PI,0,2))
   }
  }
  // 3. Natural low threshold shoulder rocks at the front lip edges (wide open centre).
  for(const side of [-1,1]){
   const [lx,_,lz]=toLocal(side*(W+.05),-D-.2,0)
   const gy=groundAt(lx,lz)
   geos.push(rockBlob(lx,gy-.02,lz,1.1,.5,1.0,seed+60+side*3,true,0,side*.35,0,2))
  }
 }
 return geos.length?mergeGeos(geos):null
}

// Hanging stalactite & wet calcite formations on ceiling ribs for rich cave silhouettes.
function buildStalactites(c,survey){
 const geos=[]
 const addCluster=(cx,cz,r,yApprox,seed,n)=>{
  for(let k=0;k<n;k++){
   const a=hash(k,seed,1)*PI*2,d=r*(.2+.72*hash(k,seed,2))
   const x=cx+cos(a)*d,z=cz+sin(a)*d
   const sp=survey.span(x,yApprox,z)
   if(!sp||!Number.isFinite(sp.hi)||sp.hi-sp.lo<3.6)continue
   const len=.5+1.35*hash(k,seed,3),rad=.08+.15*hash(k,seed,4)
   const cone=new T.ConeGeometry(rad,len,7,2)
   cone.rotateX(PI)
   const p=cone.attributes.position
   for(let i=0;i<p.count;i++){
    const vx=p.getX(i),vy=p.getY(i),vz=p.getZ(i)
    const j=1+.2*sin(vy*7+k*3.1)
    p.setXYZ(i,x+vx*j,sp.hi-.05+vy-len*.42,z+vz*j)
   }
   cone.computeVertexNormals()
   geos.push(cone)
  }
 }
 for(const [i,r] of (c.rooms||[]).entries())if(r.h>=6)addCluster(r.x,r.z,min(r.rx,r.rz)*.78,r.y+1,11+i*17,22)
 return geos.length?mergeGeos(geos):null
}

// Faceted deep-sapphire kyanite crystal veins embedded directly in rock walls.
function buildCrystals(c){
 const list=(c.lamps||[]).filter(l=>l.kind==='crystal')
 if(!list.length)return null
 const geos=[]
 const up=new T.Vector3(0,1,0),dir=new T.Vector3(),q=new T.Quaternion()
 for(const [idx,l] of list.entries()){
  const [cx,cy,cz]=l.at,sc=l.r||1
  const [wx,wy,wz]=l.wall||[0,1,0]
  dir.set(wx,wy,wz).normalize()
  q.setFromUnitVectors(up,dir)
  const blades=7+Math.floor(hash(idx,3,1)*5)
  for(let k=0;k<blades;k++){
   const h=(.28+.48*hash(idx,k,2))*sc,rad=(.042+.048*hash(idx,k,3))*sc
   const g=new T.CylinderGeometry(rad*.12,rad,h,5,1)
   const tilt=.18+.52*hash(idx,k,4),ang=hash(idx,k,5)*PI*2
   g.translate(0,h*.36,0)
   g.rotateZ(tilt);g.rotateY(ang)
   g.applyQuaternion(q)
   g.translate(cx-dir.x*.12+(hash(idx,k,6)-.5)*.24*sc,cy-dir.y*.12+(hash(idx,k,7)-.5)*.20*sc,cz-dir.z*.12+(hash(idx,k,8)-.5)*.24*sc)
   g.computeVertexNormals()
   geos.push(g)
  }
 }
 const mat=new T.MeshStandardMaterial({
  color:0x1d4d85,emissive:0x103262,emissiveIntensity:.48,roughness:.14,metalness:.32,flatShading:true
 })
 return new T.Mesh(mergeGeos(geos),mat)
}

// Wrought-iron & brass storm lanterns resting on low stone cairns along passage edges.
function buildLanterns(c){
 const list=(c.lamps||[]).filter(l=>!l.kind||l.kind==='lantern'||l.kind==='camp')
 if(!list.length)return null
 const group=new T.Group()
 const iron=new T.MeshStandardMaterial({color:0x1e1b18,roughness:.58,metalness:.72})
 const stone=new T.MeshStandardMaterial({color:0x36383b,roughness:.92,metalness:.05})
 const glass=new T.MeshBasicMaterial({color:0xffcb70})
 const glowTex=(()=>{
  const cv=document.createElement('canvas');cv.width=cv.height=64
  const ctx=cv.getContext('2d'),gr=ctx.createRadialGradient(32,32,2,32,32,30)
  gr.addColorStop(0,'rgba(255,205,110,0.85)')
  gr.addColorStop(.32,'rgba(255,130,38,0.34)')
  gr.addColorStop(1,'rgba(255,90,15,0)')
  ctx.fillStyle=gr;ctx.fillRect(0,0,64,64)
  const t=new T.CanvasTexture(cv);t.needsUpdate=true;return t
 })()
 const haloMat=new T.SpriteMaterial({map:glowTex,color:0xffb252,transparent:true,blending:T.AdditiveBlending,depthWrite:false,opacity:.68})
 const baseGeo=new T.CylinderGeometry(.11,.13,.07,8)
 const capGeo=new T.ConeGeometry(.13,.1,8)
 const bodyGeo=new T.CylinderGeometry(.08,.08,.21,8)
 const cairnGeo=rockBlob(0,.16,0,.32,.2,.28,91,true,0,0,0,1)
 for(const [i,l] of list.entries()){
  const [x,y,z]=l.at,item=new T.Group()
  item.position.set(x,y,z)
  const cairn=new T.Mesh(cairnGeo,stone);cairn.rotation.y=i*1.7;item.add(cairn)
  const base=new T.Mesh(baseGeo,iron);base.position.y=.34;item.add(base)
  const chim=new T.Mesh(bodyGeo,glass);chim.position.y=.48;item.add(chim)
  const cap=new T.Mesh(capGeo,iron);cap.position.y=.63;item.add(cap)
  const sp=new T.Sprite(haloMat);sp.position.y=.5;sp.scale.set(1.05,1.05,1);item.add(sp)
  item.userData.lampId=l.id
  group.add(item)
 }
 return group
}

// Angular weathered white-quartz trail stones with blue painted numerals on top.
function buildTrailStones(c,chart){
 const list=c.approach?.stones
 if(!list?.length)return null
 const group=new T.Group()
 const bodyMat=new T.MeshStandardMaterial({color:0xb8b5ae,roughness:.9,metalness:.03})
 const makeCapTex=num=>{
  const cv=document.createElement('canvas');cv.width=cv.height=128
  const ctx=cv.getContext('2d')
  ctx.fillStyle='#bcb9b1';ctx.fillRect(0,0,128,128)
  for(let i=0;i<140;i++){
   ctx.fillStyle=i%2?'rgba(85,82,76,0.2)':'rgba(235,232,225,0.22)'
   ctx.fillRect(hash(i,num,1)*128,hash(i,num,2)*128,7,5)
  }
  ctx.fillStyle='#1d4a7a';ctx.font='bold 74px Georgia, serif';ctx.textAlign='center';ctx.textBaseline='middle'
  ctx.fillText(String(num),64,66)
  const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;return t
 }
 list.forEach(([lx,lz],i)=>{
  const gy=chart.height(c.x+lx,c.z+lz)-c.y
  const st=new T.Group();st.position.set(lx,gy+.04,lz)
  const g=rockBlob(0,0,0,.24,.10,.21,100+i*7,true,0,hash(i,2,3)*PI,0,2)
  const gp=g.attributes.position;for(let k=0;k<gp.count;k++)if(gp.getY(k)>.085)gp.setY(k,.085);g.computeVertexNormals()
  const body=new T.Mesh(g,bodyMat)
  st.add(body)
  // Flat painted top facet oriented readable from the trail.
  const cap=new T.Mesh(new T.CircleGeometry(.14,12),new T.MeshStandardMaterial({map:makeCapTex(i+1),roughness:.88}))
  cap.rotation.x=-PI/2;cap.position.y=.089
  st.add(cap)
  group.add(st)
 })
 return group
}

// Cedar marker stake near the cave trail.
function buildSigns(c,chart){
 const list=(c.texts||[]).filter(t=>t.kind==='sign')
 if(!list.length)return null
 const group=new T.Group()
 const wood=new T.MeshStandardMaterial({color:0x4b3b2d,roughness:.92})
 for(const t of list){
  const [lx,,lz]=t.at,gy=chart.height(c.x+lx,c.z+lz)-c.y
  const g=new T.Group();g.position.set(lx,gy,lz);g.rotation.y=t.yaw||0
  const post=new T.Mesh(new T.BoxGeometry(.11,1.25,.09),wood);post.position.y=.55;post.rotation.z=.04;g.add(post)
  const cv=document.createElement('canvas');cv.width=256;cv.height=96
  const ctx=cv.getContext('2d')
  ctx.fillStyle='#8c7962';ctx.fillRect(0,0,256,96)
  ctx.strokeStyle='#3d3124';ctx.lineWidth=6;ctx.strokeRect(4,4,248,88)
  ctx.fillStyle='#193f6b';ctx.font='bold 34px Georgia, serif';ctx.textAlign='center';ctx.textBaseline='middle'
  ctx.fillText(t.title||c.name,128,48)
  const boardTex=new T.CanvasTexture(cv);boardTex.colorSpace=T.SRGBColorSpace
  const board=new T.Mesh(new T.BoxGeometry(.76,.28,.045),new T.MeshStandardMaterial({map:boardTex,roughness:.88}))
  board.position.set(.1,1.0,.04);board.rotation.z=-.03;g.add(board)
  group.add(g)
 }
 return group
}

// Surveyor's tin box / interactive cave finds.
function buildThings(c){
 const list=c.things||[]
 if(!list.length)return null
 const group=new T.Group()
 const tinMat=new T.MeshStandardMaterial({color:0x5e4d3e,roughness:.62,metalness:.55})
 const rockMat=new T.MeshStandardMaterial({color:0x2b629e,roughness:.28,metalness:.25})
 for(const th of list){
  const [x,y,z]=th.at,g=new T.Group();g.position.set(x,y,z)
  const box=new T.Mesh(new T.BoxGeometry(.42,.2,.28),tinMat);box.position.y=.1;box.rotation.y=.4;g.add(box)
  const weight=new T.Mesh(new T.DodecahedronGeometry(.085,0),rockMat);weight.position.set(.04,.24,0);g.add(weight)
  group.add(g)
 }
 return group
}

// Clear black Canadian Shield cave water tucked under the basin walls.
function buildPools(c){
 const list=c.pools||[]
 if(!list.length)return null
 const group=new T.Group(),mats=[]
 const lampPos=Array.from({length:6},()=>new T.Vector4())
 const lampCol=Array.from({length:6},()=>new T.Vector3())
 const lights=(c.lamps||[]).filter(l=>l.lit!==false).slice(0,6)
 lights.forEach((l,i)=>{
  lampPos[i].set(l.at[0],l.at[1]+.6,l.at[2],l.kind==='crystal'?2.5:10)
  if(l.kind==='crystal'){const col=new T.Color(l.color??0x3b82d6);lampCol[i].set(col.r,col.g,col.b)}
  else lampCol[i].set(1.,.58,.22)
 })
 for(const p of list){
  const geo=new T.PlaneGeometry(p.rx*2,p.rz*2,1,1);geo.rotateX(-PI/2)
  const mat=new T.ShaderMaterial({
   transparent:true,depthWrite:false,
   uniforms:{time:{value:0},eye:{value:new T.Vector3()},lamps:{value:lampPos},lampCols:{value:lampCol}},
   vertexShader:`varying vec3 wp;void main(){wp=position+vec3(${p.x.toFixed(2)},${p.y.toFixed(2)},${p.z.toFixed(2)});gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
   fragmentShader:`
    varying vec3 wp;uniform float time;uniform vec3 eye;
    uniform vec4 lamps[6];uniform vec3 lampCols[6];
    void main(){
     vec2 q=wp.xz;
     float r1=sin(q.x*3.6+time*1.1)*cos(q.y*3.2-time*.9);
     float r2=sin((q.x*.8-q.y*1.1)*5.9-time*1.6)*.5;
     float r3=cos((q.x*1.3+q.y*.7)*9.1+time*2.1)*.25;
     vec3 N=normalize(vec3(.024*(r1+r2+r3),1.,.024*(r2-r1+r3)));
     vec3 V=normalize(eye-wp);
     float ndv=max(0.,dot(N,V)),fres=pow(1.-ndv,4.5);
     // Clear black mirror water: near-black ink base with crisp lantern & crystal glints.
     vec3 col=vec3(.0015,.0025,.0035)+vec3(.012,.018,.024)*fres;
     for(int i=0;i<6;i++)if(lamps[i].w>0.){
      vec3 toL=lamps[i].xyz-wp;
      float d2=dot(toL,toL),d=sqrt(d2)+.01;
      vec3 L=toL/d;
      float spec=pow(max(0.,dot(N,normalize(L+V))),96.)/(1.+.07*d2);
      float sheen=pow(max(0.,dot(N,normalize(L+V))),14.)/(1.+.16*d2)*.06;
      col+=lampCols[i]*(spec*2.8+sheen)*lamps[i].w*.18;
     }
     // Subtle player lantern shimmer on the water ahead.
     vec3 pL=normalize(eye+vec3(.25,-.1,0.)-wp);
     float pd2=dot(eye-wp,eye-wp);
     col+=vec3(1.,.62,.28)*pow(max(0.,dot(N,normalize(pL+V))),80.)/(1.+.09*pd2)*.8;
     float alpha=clamp(.52+.42*fres,0.,.92);
     gl_FragColor=vec4(col,alpha);
     #include <tonemapping_fragment>
     #include <colorspace_fragment>
    }
   `
  })
  const m=new T.Mesh(geo,mat);m.position.set(p.x,p.y,p.z)
  group.add(m);mats.push(mat)
 }
 return {group,mats}
}

// Subtle cool draught of mist drifting low out of the cave mouth.
function buildMist(c){
 if(!c.approach?.mist)return null
 const m=(c.mouths||[]).find(o=>o.kind!=='sink')
 if(!m)return null
 const [dx,dz]=mouthBasis(m),rx=-dz,rz=dx
 const cv=document.createElement('canvas');cv.width=cv.height=64
 const ctx=cv.getContext('2d'),gr=ctx.createRadialGradient(32,32,4,32,32,31)
 gr.addColorStop(0,'rgba(195,212,226,0.16)')
 gr.addColorStop(.5,'rgba(185,205,220,0.06)')
 gr.addColorStop(1,'rgba(185,205,220,0)')
 ctx.fillStyle=gr;ctx.fillRect(0,0,64,64)
 const tex=new T.CanvasTexture(cv)
 const group=new T.Group(),wisps=[]
 for(let i=0;i<6;i++){
  const mat=new T.SpriteMaterial({map:tex,transparent:true,depthWrite:false,opacity:.15})
  const sp=new T.Sprite(mat),phase=i/6
  sp.scale.set(2.2+hash(i,1,2)*1.4,.9+hash(i,2,3)*.5,1)
  group.add(sp);wisps.push({sp,phase,u:(hash(i,3,4)-.5)*m.w*.9,h:.22+hash(i,4,5)*.55})
 }
 return {group,update(t){
  for(const w of wisps){
   const k=(w.phase+t*.055)%1,s=-m.d+1.6-k*4.0
   w.sp.position.set(m.x+rx*w.u+dx*s,w.h-.2*(1-k),m.z+rz*w.u+dz*s)
   w.sp.material.opacity=.18*sin(k*PI)
  }
 }}
}

function gneiss(c,exterior=false){
 const lamps=Array.from({length:16},()=>new T.Vector4())
 const lampCols=Array.from({length:16},()=>new T.Vector3())
 const list=(c.lamps||[]).slice(0,16)
 for(let i=0;i<list.length;i++){
  const l=list[i],[x,y,z]=l.at
  if(l.kind==='crystal'){
   const [wx,wy,wz]=l.wall||[0,1,0],wl=hypot(wx,wy,wz)||1
   lamps[i].set(x+wx/wl*.55,y+wy/wl*.55,z+wz/wl*.55,2.6*(l.r||1))
   const col=new T.Color(l.color??0x3278c8)
   lampCols[i].set(col.r,col.g,col.b)
  }else if(l.kind==='foxfire'){
   lamps[i].set(x,y+.15,z,1.5*(l.r||1))
   lampCols[i].set(.3,.88,.48)
  }else{
   lamps[i].set(x,y+.55,z,l.lit===false?0:l.kind==='camp'?18:9.5)
   lampCols[i].set(1.,.52,.18)
  }
 }
 const mouths=Array.from({length:4},()=>new T.Vector4(0,0,0,-1))
 const mList=[]
 for(const m of c.mouths||[]){
  if(m.kind==='sink')mList.push([m.x,m.y??0,m.z,m.w*2.1])
  else{
   const [dx,dz]=mouthBasis(m)
   mList.push([m.x-dx*(m.d-.8),m.y??0,m.z-dz*(m.d-.8),m.w*2.1])
  }
 }
 for(const sh of c.shafts||[])if(sh.sky)mList.push([sh.x,sh.y1-1,sh.z,sh.r*2.4])
 for(let i=0;i<min(4,mList.length);i++){
  const e=mList[i];mouths[i].set(e[0],e[1],e[2],e[3])
 }
 const poolY=c.pools?.[0]?.y??-999
 return new T.ShaderMaterial({
  uniforms:{
   ...stoneMaps(),
   eye:{value:new T.Vector3()},
   eyeOff:{value:new T.Vector3(.26,-.24,-.06)},
   day:{value:1},
   time:{value:0},
   torch:{value:0},
   poolY:{value:poolY},
   exterior:{value:exterior?1:0},
   lamps:{value:lamps},
   lampCols:{value:lampCols},
   mouths:{value:mouths}
  },
  vertexShader:`
   varying vec3 at,n;
   void main(){
    at=position;n=normal;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
   }
  `,
  fragmentShader:geology+`
   varying vec3 at,n;
   uniform float day,time,torch,poolY,exterior;
   uniform vec3 eye,eyeOff;
   uniform vec4 lamps[16],mouths[4];
   uniform vec3 lampCols[16];
   vec3 pointLight(vec3 toL,vec3 N,vec3 V,vec3 albedo,float gloss,float specPow){
    float d2=dot(toL,toL),d=sqrt(d2)+.001;
    vec3 L=toL/d;
    float ndl=max(0.,dot(N,L));
    float wrap=max(0.,(dot(N,L)+.14)/1.14);
    float spec=pow(max(0.,dot(N,normalize(L+V))),specPow)*gloss;
    float att=1./(1.+.16*d+.22*d2);
    return (albedo*(.12*wrap+.88*ndl)+vec3(spec))*att;
   }
   void main(){
    vec3 p=at,landN=normalize(n);
    vec3 weights=landN*landN;weights*=weights;weights/=max(dot(weights,vec3(1.)),.001);
    // Inclined Canadian Shield metamorphic foliation & fracture joints.
    vec3 strike=vec3(p.x-p.y*.19+p.z*.17,p.y+p.x*.24-p.z*.21,p.z+p.y*.26-p.x*.22);
    vec4 cloud=projectStone(minerals,strike*vec3(.042,.06,.042),weights);
    strike+=vec3(.78*cloud.r,.68*cloud.r+.19*cloud.a,.74*cloud.r);
    vec3 bedSlope,fineSlope;
    vec4 bed=stratum(strike*vec3(.058,.072,.058),weights,bedSlope);
    vec4 rock=stratum(strike*vec3(.22,.28,.22)+.63,weights,fineSlope);
    vec4 fault=projectStone(joints,vec3(strike.x-.34*p.y,p.y+.1*p.z,strike.z+.22*p.y)*vec3(.085,.028,.085)+.32,weights);
    vec4 grit=projectStone(minerals,p*.72,weights);
    vec4 fine=projectStone(minerals,p*2.9,weights);
    float grain=grit.b-.5,crack=1.-smoothstep(.08,.36,fault.g+.14*(rock.g-.5));
    // Deep, moody Canadian Shield charcoal-slate & dusty rose-grey gneiss.
    float oxide=smoothstep(.32,.80,.48*cloud.r+.34*bed.a+.18*rock.a);
    float lamina=smoothstep(.20,.78,cloud.a*.46+rock.a*.36+grit.a*.18);
    float mica=smoothstep(.68,.84,fine.g*.58+grit.b*.42);
    // Subtle mineral quartz veins (blended softly into granite, no hard rings).
    float vein=smoothstep(.76,.92,rock.a*.62+cloud.r*.38)*smoothstep(.35,.7,bed.g);
    vec3 base=mix(vec3(.036,.042,.052),vec3(.095,.078,.072),oxide);
    base*=.58+.60*lamina+.24*grain-.15*mica;
    base+=vec3(.13,.125,.12)*vein*.55+vec3(.07,.065,.06)*smoothstep(.78,.95,grit.b);
    // Deep crevice & fracture joint darkening for dramatic chiselled Shield rock.
    float faces=(.20+1.22*bed.g)*(.56+.72*rock.g)*(.78+.36*fault.g-.58*crack*smoothstep(.16,.70,bed.a));
    base*=clamp(faces,.16,1.15);
    // Perturb normal from triplanar bedding + crisp screen-space micro-relief.
    vec3 stoneSlope=.82*bedSlope+.38*fineSlope;
    vec3 N=normalize(landN-stoneSlope*(exterior>.5?.55:.74));
    float rel=bed.g*.44+rock.g*.34+grit.a*.14+fine.b*.08;
    vec3 dp1=dFdx(at),dp2=dFdy(at);
    vec3 r1=cross(dp2,N),r2=cross(N,dp1);
    float det=dot(dp1,r1);
    if(abs(det)>1e-7){
     vec3 grad=(dFdx(rel)*r1+dFdy(rel)*r2)*sign(det);
     N=normalize(N-grad/max(abs(det),length(grad)*4.8)*.52);
    }
    // Distinct dark damp gravel & silt floor inside caves.
    float isFloor=smoothstep(.64,.86,landN.y)*(1.-exterior);
    vec3 gravel=mix(vec3(.028,.027,.025),vec3(.062,.056,.048),smoothstep(.24,.76,grit.r*.55+fine.a*.45));
    base=mix(base,gravel*(.76+.48*fine.b),isFloor*.82);
    // Wet lower walls, seepage runs, and mineral flowstone streaks.
    float nearWater=1.-smoothstep(-.1,2.0,p.y-poolY);
    float seepage=smoothstep(.52,.70,fault.a+.08*grain)*(1.-smoothstep(.22,.62,abs(landN.y)))*(1.-exterior*.7);
    float wet=clamp(max(nearWater,seepage*.85),0.,1.);
    float flowstone=smoothstep(.70,.86,fault.a*bed.a+.14*grit.r)*(1.-smoothstep(.2,.58,abs(landN.y)))*(1.-exterior);
    base=mix(base,vec3(.13,.115,.095),flowstone*.42);
    base*=mix(1.,.52,wet);
    // Daylight reach from nearest mouth/skylight; exterior arch underside stays deeply shadowed.
    float dayReach=0.;
    vec3 dayVec=vec3(0.,1.,0.);
    for(int i=0;i<4;i++)if(mouths[i].w>0.){
     vec3 toM=mouths[i].xyz-at;
     float dist=length(toM);
     float reach=exp(-max(0.,dist-mouths[i].w*.4)*.19);
     if(reach>dayReach){dayReach=reach;dayVec=normalize(toM+vec3(0.,.9,0.));}
    }
    float extTop=exterior*smoothstep(-.18,.42,landN.y)*smoothstep(-.35,.55,at.y);
    dayReach=max(dayReach,extTop);
    // Moss & lichen strictly on sunlit upper exterior granite and sunlit mouth threshold (never arch underside!).
    float mossAllow=exterior>.5?smoothstep(.42,.76,landN.y)*smoothstep(.15,.75,at.y):smoothstep(.45,.78,landN.y)*smoothstep(.35,.82,dayReach);
    float mossMask=mossAllow*smoothstep(.34,.68,cloud.r*.55+grit.g*.45);
    float lichenMask=mossAllow*smoothstep(.55,.75,grit.r*.5+rock.a*.5)*(1.-mossMask);
    vec3 mossCol=mix(vec3(.042,.075,.024),vec3(.095,.138,.044),grit.b);
    vec3 lichenCol=vec3(.15,.17,.13)*(.8+.4*fine.a);
    base=mix(base,mossCol,mossMask*(exterior>.5?.88:.48));
    base=mix(base,lichenCol,lichenMask*.52);
    float gloss=(.05+.58*mica+.55*wet)*(1.-mossMask*.92);
    float specPow=mix(38.,92.,max(wet,mica));
    vec3 V=normalize(eye-at);
    // Cool dark Shield ambient inside; forest sky ambient outside.
    vec3 skyAmb=mix(vec3(.008,.012,.019),vec3(.12,.17,.22)*(.2+.8*day),dayReach);
    float hemi=.5+.5*N.y;
    vec3 col=base*skyAmb*hemi;
    // Directional sunlight outside and soft cool-warm daylight spilling into the mouth.
    vec3 sunL=normalize(mix(dayVec,vec3(.38,.82,.42),extTop));
    float sunDiff=max(0.,dot(N,sunL));
    vec3 sunCol=mix(vec3(.14,.20,.32),vec3(1.12,1.02,.84),day);
    col+=base*sunCol*sunDiff*dayReach*(extTop>.5?1.15:.72);
    col+=vec3(pow(max(0.,dot(N,normalize(sunL+V))),specPow)*gloss*.3)*sunCol*dayReach;
    // Player carried lantern with natural amber falloff & warm mica glints.
    float flick=1.+.04*sin(time*11.3)+.025*sin(time*26.7);
    col+=pointLight(eye+eyeOff-at,N,V,base,gloss,specPow)*vec3(1.,.55,.20)*torch*flick;
    // Cave lanterns, campfires, kyanite crystals, and foxfire.
    for(int i=0;i<16;i++)if(lamps[i].w>0.){
     float f=lampCols[i].r>.8?flick:1.;
     col+=pointLight(lamps[i].xyz-at,N,V,base,gloss,specPow)*lampCols[i]*lamps[i].w*f;
    }
    // Deep cool subterranean haze for silhouette separation & scale.
    float dist=length(eye-at);
    float fogAmt=(1.-exp(-dist*(exterior>.5?.0012:.032)))*(1.-extTop*.9);
    vec3 fogCol=mix(vec3(.005,.008,.014),vec3(.06,.085,.12)*(.2+.8*day),dayReach*.45);
    col=mix(col,fogCol,fogAmt);
    gl_FragColor=vec4(col,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }
  `
 })
}

export function underground(scene,chart,g){
 let current,worker,root,mats=[],poolMats=[],mist=null,archMat=null
 function change(c){
  worker?.terminate()
  if(root){
   root.removeFromParent()
   root.traverse(o=>{
    o.geometry?.dispose()
    if(Array.isArray(o.material))o.material.forEach(m=>{m.map?.dispose();m.dispose()})
    else if(o.material){o.material.map?.dispose();o.material.dispose()}
   })
   root=null;mats=[];poolMats=[];mist=null;archMat=null
  }
  current=c;reveal(null)
  if(!c)return
  worker=new Worker(new URL('./worker.js',import.meta.url),{type:'module'})
  worker.onmessage=({data:{points,indices}})=>{
   if(current!==c)return
   const geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.BufferAttribute(points,3))
   geo.setIndex(new T.BufferAttribute(indices,1))
   geo.computeVertexNormals()
   const rock=gneiss(c,false)
   archMat=gneiss(c,true)
   mats=[rock,archMat]
   root=new T.Group()
   root.position.set(c.x,c.y,c.z)
   root.add(new T.Mesh(geo,rock))
   const archGeo=buildMouthArches(c,chart)
   if(archGeo)root.add(new T.Mesh(archGeo,archMat))
   import('../../shared/caves/stone.js').then(({survey})=>{
    if(current!==c||!root)return
    const stGeo=buildStalactites(c,survey(c))
    if(stGeo)root.add(new T.Mesh(stGeo,rock))
   })
   const crystals=buildCrystals(c);if(crystals)root.add(crystals)
   const lanterns=buildLanterns(c);if(lanterns)root.add(lanterns)
   const stones=buildTrailStones(c,chart);if(stones)root.add(stones)
   const signs=buildSigns(c,chart);if(signs)root.add(signs)
   const things=buildThings(c);if(things)root.add(things)
   const pools=buildPools(c);if(pools){root.add(pools.group);poolMats=pools.mats}
   mist=buildMist(c);if(mist)root.add(mist.group)
   scene.add(root);reveal(c)
  }
  worker.postMessage(c)
 }
 const eyeLocal=new T.Vector3(),off=new T.Vector3()
 return camera=>{
  const p=camera.position
  const c=caves.find(o=>abs(o.x-p.x)<240&&abs(o.z-p.z)<300)
  if(current!==c)change(c)
  if(!root)return
  eyeLocal.copy(p).sub(root.position)
  off.set(.28,-.24,-.06).applyQuaternion(camera.quaternion)
  const held=g.p?.tool==='lantern'&&!g.swim
  const star=g.p?.keeps?.includes('star')
  const full=star||g.p?.lamp>g.w?.time
  const torch=held?(star?17:full?12.5:8.5)*(g.p.gear?.glass?1.25:1):.65
  const day=g.day??1,time=g.clock??0
  for(const m of mats){
   m.uniforms.eye.value.copy(eyeLocal)
   m.uniforms.eyeOff.value.copy(off)
   m.uniforms.torch.value=torch
   m.uniforms.day.value=day
   m.uniforms.time.value=time
  }
  for(const pm of poolMats){
   pm.uniforms.eye.value.copy(eyeLocal)
   pm.uniforms.time.value=time
  }
  mist?.update(time)
 }
}
