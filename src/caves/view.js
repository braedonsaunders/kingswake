import * as T from 'three'
import {caves} from '../../shared/caves/index.js'
import {mouthBasis} from '../../shared/caves/stone.js'
import {stoneMaps,geology} from '../wildStone.js'
import {reveal} from './cut.js'
import {caveLampLit} from './play.js'
import {buildMineTimbers,buildRails,buildLifts,buildPumps,buildDoors,buildMineGlow} from './mineView.js'

const {sin,cos,abs,max,min,sqrt,hypot,atan2,PI}=Math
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
 const seg=detail>=3?18:12,g=new T.SphereGeometry(1,seg,Math.round(seg*.75))
 const p=g.attributes.position,m=new T.Matrix4().makeRotationFromEuler(new T.Euler(rx,ry,rz))
 const v=new T.Vector3()
 for(let i=0;i<p.count;i++){
  v.fromBufferAttribute(p,i)
  const n1=sin(v.x*2.4+seed*1.7)*cos(v.y*2.1-seed)+sin(v.z*2.7+seed*2.3)*.65
  const n2=sin(v.x*5.1-v.z*4.3+seed*3.1)*cos(v.y*4.6+seed)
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

// Real 3D Canadian Shield granite arches framing every mouth AND mossy rims ringing skylights.
function buildMouthArches(c,chart){
 const geos=[]
 const groundAt=(lx,lz)=>chart.height(c.x+lx,c.z+lz)-c.y
 for(const m of c.mouths||[]){
  if(m.kind==='sink')continue
  const [dx,dz]=mouthBasis(m),rx=-dz,rz=dx
  const seed=m.seed||7,fl=Array.isArray(m.floor)?m.floor:[m.y??0,m.y??0]
  const W=m.w,D=m.d,H=m.h??2.85,brow=m.brow??2.1
  const toLocal=(u,s,y)=>[m.x+rx*u+dx*s,y,m.z+rz*u+dz*s]
  const flAt=s=>fl[0]+(fl[1]-fl[0])*min(1,max(0,(s+D)/(2*D)))
  const spans=[
   {s:-D+1.35,u:-W*.98,yOff:H*.65,sx:1.55,sy:1.35,sz:1.6},
   {s:-D+1.35,u: W*.98,yOff:H*.65,sx:1.55,sy:1.35,sz:1.6},
   {s:-D+1.45,u:-W*.52,yOff:H*.96,sx:1.85,sy:1.15,sz:1.7},
   {s:-D+1.45,u: W*.52,yOff:H*.96,sx:1.85,sy:1.15,sz:1.7},
   {s:-D+1.55,u:0,     yOff:H*1.08,sx:2.35,sy:1.18,sz:1.95},
   {s:-D+3.2, u:-W*.8, yOff:H*.92,sx:2.25,sy:1.4, sz:2.2},
   {s:-D+3.2, u: W*.8, yOff:H*.92,sx:2.25,sy:1.4, sz:2.2},
   {s:-D+3.3, u:0,     yOff:H*1.12,sx:2.85,sy:1.45,sz:2.4},
   {s:D+.4,   u:-W*.88,yOff:H*.85,sx:2.4, sy:1.35,sz:2.4},
   {s:D+.4,   u: W*.88,yOff:H*.85,sx:2.4, sy:1.35,sz:2.4},
   {s:D+.5,   u:0,     yOff:H*.98,sx:3.1, sy:1.45,sz:2.6},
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
   for(let k=0;k<5;k++){
    const s=-D-1.6+k*1.55+(hash(k,side,9)-.5)*.55
    const u=side*(W+2.2+1.6*hash(k,side,10))
    const [lx,_,lz]=toLocal(u,s,0)
    const gy=groundAt(lx,lz),sc=.62+.68*hash(k,side,11)
    geos.push(rockBlob(lx,gy+sc*.22,lz,sc*1.35,sc*.68,sc*1.15,seed+30+k*3.3+side*5,true,0,hash(k,side,12)*PI,0,2))
   }
  }
  for(const side of [-1,1]){
   const [lx,_,lz]=toLocal(side*(W+.05),-D-.2,0)
   const gy=groundAt(lx,lz)
   geos.push(rockBlob(lx,gy-.02,lz,1.1,.5,1.0,seed+60+side*3,true,0,side*.35,0,2))
  }
 }
 // Ring sky shafts on the surface with mossy Shield boulders so the oculus rim looks natural from both sides.
 for(const [si,sh] of (c.shafts||[]).entries()){
  if(!sh.sky)continue
  const n=14
  for(let k=0;k<n;k++){
   const a=k/n*PI*2,r=sh.r+.95+.35*hash(k,si,1)
   const lx=sh.x+cos(a)*r,lz=sh.z+sin(a)*r,gy=groundAt(lx,lz)
   geos.push(rockBlob(lx,gy+.15,lz,1.45+.4*hash(k,si,2),1.05+.35*hash(k,si,3),1.35+.35*hash(k,si,4),80+si*19+k*2.3,true,0,a+.4,0,2))
  }
 }
 // Natural mossy gneiss shoreline boulders breaking up central islet & lake-facing cove edges.
 for(const [li,l] of (c.levels||[]).entries()){
  if((!l.islet&&!l.shore)||!l.r)continue
  const n=l.islet?10:8
  for(let k=0;k<n;k++){
   const a=k/n*PI*2+.35*hash(k,li,5),r=l.r-.35+.45*hash(k,li,6)
   const lx=l.x+cos(a)*r,lz=l.z+sin(a)*r
   const sc=(l.islet?.68:.82)+.55*hash(k,li,7)
   geos.push(rockBlob(lx,l.y-.32+sc*.14,lz,sc*1.45,sc*.78,sc*1.2,140+li*17+k*3.1,true,0,a+.5,0,2))
  }
  if(l.islet){
   geos.push(rockBlob(l.x-1.05,l.y+.06,l.z+.85,1.25,.38,1.05,191,true,0,.4,0,2))
   geos.push(rockBlob(l.x+1.35,l.y+.02,l.z-.65,.95,.28,.85,197,true,0,1.2,0,2))
  }
 }
 return geos.length?mergeGeos(geos):null
}

// Volumetric skylight sunbeam/moonbeam descending through sky shafts, tilting dynamically with the hour.
function buildSkylights(c){
 const list=(c.shafts||[]).filter(sh=>sh.sky)
 if(!list.length)return null
 const group=new T.Group(),beams=[]
 const floorY=(c.pools?.[0]?.y??c.bounds[1])-.5
 for(const sh of list){
  const topY=(sh.y1??c.bounds[4])-.2,H=max(8,topY-floorY)
  const geo=new T.CylinderGeometry(sh.r*.88,sh.r*2.25,H,24,1,true)
  // Pivot at the top oculus so tilting along sunDir swings the beam across the cavern below.
  geo.translate(0,-H*.5,0)
  const mat=new T.ShaderMaterial({
   transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,
   uniforms:{time:{value:0},day:{value:1},col:{value:new T.Color(0xfff0d0)},strength:{value:1}},
   vertexShader:`
    varying vec2 vUv;varying vec3 vNorm,vView;
    void main(){
     vUv=uv;
     vec4 mv=modelViewMatrix*vec4(position,1.);
     vNorm=normalize(normalMatrix*normal);
     vView=normalize(-mv.xyz);
     gl_Position=projectionMatrix*mv;
    }
   `,
   fragmentShader:`
    varying vec2 vUv;varying vec3 vNorm,vView;
    uniform float time,day,strength;uniform vec3 col;
    void main(){
     float edge=pow(abs(dot(vNorm,vView)),1.65);
     float topFade=smoothstep(1.,.82,vUv.y);
     float botFade=smoothstep(0.,.24,vUv.y);
     float streaks=.76+.24*sin(vUv.x*31.4+vUv.y*6.-time*.28)*cos(vUv.x*18.8-time*.18);
     float dust=.86+.14*sin(vUv.y*28.+time*.65+vUv.x*12.);
     float alpha=edge*topFade*botFade*streaks*dust*strength;
     gl_FragColor=vec4(col*alpha,alpha);
    }
   `
  })
  const m=new T.Mesh(geo,mat)
  m.position.set(sh.x,topY,sh.z)
  m.renderOrder=12
  group.add(m)
  beams.push({mesh:m,mat,sh,topY,H})
 }
 const spot=new T.Vector4(0,-999,0,0)
 return {
  group,spot,
  update(time,day,sunDir){
   const b=beams[0]
   if(!b)return
   // Tilt the shaft opposite the sun direction (steep at noon, slanted morning/afternoon, cool vertical-ish at night).
   const sx=sunDir?.x??.25,sy=max(.28,sunDir?.y??.85),sz=sunDir?.z??.25
   const night=1-day
   const tx=day>.18?max(-.42,min(.42,-sx/sy*.55)):.12*sin(time*.02)
   const tz=day>.18?max(-.42,min(.42,-sz/sy*.55)):.10*cos(time*.02)
   for(const it of beams){
    it.mesh.rotation.set(tz,0,-tx)
    it.mat.uniforms.time.value=time
    it.mat.uniforms.day.value=day
    // Warm sunlit dust by day, soft silver-blue moonbeam by night.
    const gold=max(0,1-abs(day-.35)*2.4)
    it.mat.uniforms.col.value.setRGB(
     .14*night+(.82+.18*gold)*day,
     .24*night+(.86+.02*gold)*day,
     .48*night+(.92-.22*gold)*day
    )
    it.mat.uniforms.strength.value=night*.09+day*.17
   }
   // Ground impact point of the primary skylight shaft for real moving light on walls, islet, and lake!
   const drop=b.topY-floorY
   spot.set(b.sh.x+tx*drop,floorY+1.4,b.sh.z+tz*drop,max(.28,day*1.45+night*.32))
  }
 }
}

// Animated subterranean waterfall pouring out of a cliff cleft with rising plunge-pool mist.
function buildFalls(c){
 const list=c.falls||[]
 if(!list.length)return null
 const group=new T.Group(),mats=[],mists=[]
 const mistTex=(()=>{
  const cv=document.createElement('canvas');cv.width=cv.height=64
  const ctx=cv.getContext('2d'),gr=ctx.createRadialGradient(32,32,4,32,32,31)
  gr.addColorStop(0,'rgba(148,176,198,0.28)')
  gr.addColorStop(.5,'rgba(130,160,185,0.11)')
  gr.addColorStop(1,'rgba(118,148,176,0)')
  ctx.fillStyle=gr;ctx.fillRect(0,0,64,64)
  const t=new T.CanvasTexture(cv);t.needsUpdate=true;return t
 })()
 for(const f of list){
  const [x0,y0,z0]=f.at,[x1,y1,z1]=f.to,w=f.w||3.2
  const H=max(2,y0-y1),dx=x1-x0,dz=z1-z0
  const horiz=hypot(dx,dz)||1,nx=dx/horiz,nz=dz/horiz,rx=-nz,rz=nx
  // Two slightly offset curved curtains for rich depth & translucency.
  for(const layer of [0,1]){
   const geo=new T.PlaneGeometry(w*(layer?.86:1.05),H,10,20)
   const pos=geo.attributes.position
   for(let i=0;i<pos.count;i++){
    const u=pos.getX(i),v=(H*.5-pos.getY(i))/H
    // Parabolic free-fall arc out from the cliff cleft down into the lake.
    const arc=(horiz+layer*.35)*sqrt(max(0,v))+(layer?-.18:.18)*sin(u*2.4+v*5)
    const lx=x0+rx*u+nx*arc,ly=y0-v*H,lz=z0+rz*u+nz*arc
    pos.setXYZ(i,lx,ly,lz)
   }
   geo.computeVertexNormals()
   const mat=new T.ShaderMaterial({
    transparent:true,depthWrite:false,side:T.DoubleSide,
    uniforms:{time:{value:0},day:{value:1}},
    vertexShader:`varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`
     varying vec2 vUv;uniform float time,day;
     float n(vec2 p){return sin(p.x)*cos(p.y);}
     void main(){
      float t=time*${layer?'2.6':'2.1'};
      vec2 p=vec2(vUv.x*14.,vUv.y*12.+t);
      float s1=.5+.5*n(p+vec2(0.,sin(p.x*1.7)));
      float s2=.5+.5*n(p*2.3+vec2(1.4,t*1.2));
      float streak=smoothstep(.24,.88,s1*.62+s2*.38);
      float edge=smoothstep(0.,.18,vUv.x)*smoothstep(1.,.82,vUv.x);
      float foam=max(streak,smoothstep(.28,0.,vUv.y)*.85+smoothstep(.88,1.,vUv.y)*.45);
      float lit=.32+.68*day;
      vec3 dark=vec3(.06,.11,.16)*lit,white=vec3(.68,.78,.86)*lit;
      vec3 col=mix(dark,white,foam);
      float topFade=smoothstep(1.,.86,vUv.y);float alpha=edge*topFade*(${layer?.38:.58}+.34*foam);
      gl_FragColor=vec4(col,alpha);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
     }
    `
   })
   const mesh=new T.Mesh(geo,mat);mesh.renderOrder=8
   group.add(mesh);mats.push(mat)
  }
  // Swirling mist & spray plumes at the plunge pool base.
  for(let k=0;k<8;k++){
   const sm=new T.SpriteMaterial({map:mistTex,transparent:true,depthWrite:false,opacity:.26})
   const sp=new T.Sprite(sm),ph=k/8
   sp.scale.set(3.2+hash(k,1,2)*2.0,2.2+hash(k,2,3)*1.2,1)
   group.add(sp);mists.push({sp,ph,x:x1+rx*(hash(k,3,4)-.5)*w*1.1,y:y1+.4,z:z1+rz*(hash(k,4,5)-.5)*w*1.1,nx,nz})
  }
 }
 return {
  group,
  update(time,day){
   for(const m of mats){m.uniforms.time.value=time;m.uniforms.day.value=day}
   for(const w of mists){
    const k=(w.ph+time*.22)%1
    w.sp.position.set(w.x+w.nx*k*2.4,w.y+k*2.1,w.z+w.nz*k*2.4)
    w.sp.material.opacity=(.08+.10*day)*sin(k*PI)
   }
  }
 }
}

// Hanging knotted rope ladders & mine timber ladders.
function buildLadders(c){
 const list=c.ladders||[]
 if(!list.length)return null
 const ropeGeos=[],woodGeos=[]
 for(const l of list){
  const [x0,y0,z0]=l.at,[x1,y1,z1]=l.top
  const H=max(1,y1-y0),yaw=l.yaw||0,rx=cos(yaw),rz=sin(yaw)
  // Two taut hemp side ropes anchored to a weathered cedar tie-off stake at the balcony lip.
  for(const side of [-.26,.26]){
   const g=new T.CylinderGeometry(.038,.038,H+.45,7)
   g.translate(x0+rx*side,y0+H*.5+.05,z0+rz*side)
   ropeGeos.push(g)
  }
  const steps=Math.max(3,Math.floor(H/.4))
  for(let k=0;k<=steps;k++){
   const y=y0+.22+k*(H-.32)/steps
   const g=new T.CylinderGeometry(.034,.036,.64,7)
   g.rotateZ(PI/2)
   g.rotateY(-yaw+(hash(k,1,2)-.5)*.06)
   g.translate(x0,y,z0)
   woodGeos.push(g)
   for(const side of [-.26,.26]){
    const kn=new T.SphereGeometry(.058,6,5)
    kn.translate(x0+rx*side,y,z0+rz*side)
    ropeGeos.push(kn)
   }
  }
  const anchor=new T.CylinderGeometry(.055,.065,.7,7)
  anchor.translate(x1,y1+.2,z1)
  woodGeos.push(anchor)
 }
 const group=new T.Group()
 if(ropeGeos.length)group.add(new T.Mesh(mergeGeos(ropeGeos),new T.MeshStandardMaterial({color:0x6d5a42,roughness:.95})))
 if(woodGeos.length)group.add(new T.Mesh(mergeGeos(woodGeos),new T.MeshStandardMaterial({color:0x4c3928,roughness:.9})))
 return group
}

// Small flock of dark silhouette bats fluttering out of the cave mouth at dusk & night.
function buildBats(c){
 if(!c.approach?.bats&&!(c.beasts||[]).some(b=>b.kind==='bats'))return null
 const m=(c.mouths||[]).find(o=>o.kind!=='sink')
 if(!m)return null
 const [dx,dz]=mouthBasis(m),rx=-dz,rz=dx
 const group=new T.Group(),bats=[]
 const mat=new T.MeshBasicMaterial({color:0x0f0e13,side:T.DoubleSide})
 const wingGeo=new T.BufferGeometry()
 wingGeo.setAttribute('position',new T.BufferAttribute(new Float32Array([0,0,0, .24,.04,.06, .16,0,-.09, 0,0,0, .16,0,-.09, 0,0,-.06]),3))
 for(let i=0;i<12;i++){
  const b=new T.Group()
  const lw=new T.Mesh(wingGeo,mat),rw=new T.Mesh(wingGeo,mat);rw.scale.x=-1
  b.add(lw,rw);group.add(b)
  bats.push({b,lw,rw,ph:hash(i,1,2)*PI*2,rad:3.2+hash(i,2,3)*4.5,spd:1.1+hash(i,3,4)*.8,h:1.4+hash(i,4,5)*2.4})
 }
 return {
  group,
  update(time,day){
   const vis=day<.52
   group.visible=vis
   if(!vis)return
   const ox=m.x-dx*(m.d+2.5),oz=m.z-dz*(m.d+2.5),oy=(Array.isArray(m.floor)?m.floor[0]:(m.y??0))
   for(const it of bats){
    const a=time*it.spd+it.ph
    const u=sin(a)*it.rad,s=cos(a*.65)*it.rad*.8
    it.b.position.set(ox+rx*u+dx*s,oy+it.h+sin(a*2.1)*.55,oz+rz*u+dz*s)
    it.b.rotation.y=atan2(cos(a)*it.rad,-sin(a*.65)*it.rad*.8)
    const flap=sin(time*15+it.ph*3)*.75
    it.lw.rotation.z=flap;it.rw.rotation.z=-flap
   }
  }
 }
}

// Hanging stalactite & wet calcite formations on cathedral ceiling ribs (skipping skylight openings).
function buildStalactites(c,survey){
 const geos=[]
 const skies=(c.shafts||[]).filter(sh=>sh.sky)
 const addCluster=(cx,cz,rx,rz,yApprox,seed,n)=>{
  for(let k=0;k<n;k++){
   const a=hash(k,seed,1)*PI*2,d=.22+.72*hash(k,seed,2)
   const x=cx+cos(a)*rx*d,z=cz+sin(a)*rz*d
   if(skies.some(sh=>hypot(x-sh.x,z-sh.z)<sh.r+2.8))continue
   const sp=survey.span(x,yApprox,z)
   if(!sp||!Number.isFinite(sp.hi)||sp.hi-sp.lo<4.2)continue
   const big=sp.hi-sp.lo>15
   const len=(big?1.2+2.6*hash(k,seed,3):.5+1.3*hash(k,seed,3))
   const rad=(big?.16+.28*hash(k,seed,4):.08+.15*hash(k,seed,4))
   const cone=new T.ConeGeometry(rad,len,7,2)
   cone.rotateX(PI)
   const p=cone.attributes.position
   for(let i=0;i<p.count;i++){
    const vx=p.getX(i),vy=p.getY(i),vz=p.getZ(i)
    const j=1+.18*sin(vy*5+k*3.1)
    p.setXYZ(i,x+vx*j,sp.hi-.06+vy-len*.42,z+vz*j)
   }
   cone.computeVertexNormals()
   geos.push(cone)
  }
 }
 for(const [i,r] of (c.rooms||[]).entries())if(r.h>=6)addCluster(r.x,r.z,r.rx*.82,r.rz*.82,r.y+1.5,11+i*17,r.h>18?36:18)
 return geos.length?mergeGeos(geos):null
}

// Faceted deep-sapphire kyanite crystal veins rooted directly in rock walls.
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
  const blades=8+Math.floor(hash(idx,3,1)*5)
  for(let k=0;k<blades;k++){
   const h=(.32+.54*hash(idx,k,2))*sc,rad=(.045+.052*hash(idx,k,3))*sc
   const g=new T.CylinderGeometry(rad*.12,rad,h,5,1)
   const tilt=.18+.52*hash(idx,k,4),ang=hash(idx,k,5)*PI*2
   g.translate(0,h*.36,0)
   g.rotateZ(tilt);g.rotateY(ang)
   g.applyQuaternion(q)
   g.translate(cx-dir.x*.12+(hash(idx,k,6)-.5)*.28*sc,cy-dir.y*.12+(hash(idx,k,7)-.5)*.22*sc,cz-dir.z*.12+(hash(idx,k,8)-.5)*.28*sc)
   g.computeVertexNormals()
   geos.push(g)
  }
 }
 const tint=new T.Color(list[0]?.color??0x1d4d85)
 const mat=new T.MeshStandardMaterial({
  color:tint,emissive:tint.clone().multiplyScalar(.45),emissiveIntensity:.65,roughness:.14,metalness:.32,flatShading:true
 })
 return new T.Mesh(mergeGeos(geos),mat)
}

// Wrought-iron & brass storm lanterns on stone cairns with live synced lit/unlit toggle.
function buildLanterns(c){
 const list=(c.lamps||[]).filter(l=>!l.kind||l.kind==='lantern')
 if(!list.length)return null
 const group=new T.Group(),handles=[]
 const iron=new T.MeshStandardMaterial({color:0x1e1b18,roughness:.58,metalness:.72})
 const stone=new T.MeshStandardMaterial({color:0x36383b,roughness:.92,metalness:.05})
 const glassOn=new T.MeshBasicMaterial({color:0xffcb70})
 const glassOff=new T.MeshStandardMaterial({color:0x323438,roughness:.35,metalness:.1})
 const glowTex=(()=>{
  const cv=document.createElement('canvas');cv.width=cv.height=64
  const ctx=cv.getContext('2d'),gr=ctx.createRadialGradient(32,32,2,32,32,30)
  gr.addColorStop(0,'rgba(255,205,110,0.88)')
  gr.addColorStop(.32,'rgba(255,130,38,0.34)')
  gr.addColorStop(1,'rgba(255,90,15,0)')
  ctx.fillStyle=gr;ctx.fillRect(0,0,64,64)
  const t=new T.CanvasTexture(cv);t.needsUpdate=true;return t
 })()
 const haloMat=new T.SpriteMaterial({map:glowTex,color:0xffb252,transparent:true,blending:T.AdditiveBlending,depthWrite:false,opacity:.7})
 const baseGeo=new T.CylinderGeometry(.11,.13,.07,8)
 const capGeo=new T.ConeGeometry(.13,.1,8)
 const bodyGeo=new T.CylinderGeometry(.08,.08,.21,8)
 const cairnGeo=rockBlob(0,.16,0,.32,.2,.28,91,true,0,0,0,1)
 for(const [i,l] of list.entries()){
  const [x,y,z]=l.at,item=new T.Group()
  item.position.set(x,y,z)
  const cairn=new T.Mesh(cairnGeo,stone);cairn.rotation.y=i*1.7;item.add(cairn)
  const base=new T.Mesh(baseGeo,iron);base.position.y=.34;item.add(base)
  const chim=new T.Mesh(bodyGeo,l.lit===false?glassOff:glassOn);chim.position.y=.48;item.add(chim)
  const cap=new T.Mesh(capGeo,iron);cap.position.y=.63;item.add(cap)
  const sp=new T.Sprite(haloMat);sp.position.y=.5;sp.scale.set(1.1,1.1,1);sp.visible=l.lit!==false;item.add(sp)
  group.add(item)
  handles.push({l,chim,sp,lit:l.lit!==false})
 }
 return {
  group,
  sync(st,now){
   for(const h of handles){
    const on=caveLampLit(h.l,st,now)
    if(on!==h.lit){h.lit=on;h.chim.material=on?glassOn:glassOff;h.sp.visible=on}
   }
  }
 }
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
  st.add(new T.Mesh(g,bodyMat))
  const cap=new T.Mesh(new T.CircleGeometry(.14,12),new T.MeshStandardMaterial({map:makeCapTex(i+1),roughness:.88}))
  cap.rotation.x=-PI/2;cap.position.y=.089
  st.add(cap);group.add(st)
 })
 return group
}

// Cedar marker stakes near cave mouths.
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

// Storytelling interactive finds (surveyor's tin, sounding lead, canvas satchel & brass transit, rock hammer).
function buildThings(c){
 const list=c.things||[]
 if(!list.length)return null
 const group=new T.Group()
 const tinMat=new T.MeshStandardMaterial({color:0x5e4d3e,roughness:.62,metalness:.55})
 const canvasMat=new T.MeshStandardMaterial({color:0x6e5f44,roughness:.92})
 const brassMat=new T.MeshStandardMaterial({color:0xb88f3d,roughness:.28,metalness:.85})
 const woodMat=new T.MeshStandardMaterial({color:0x5b422a,roughness:.88})
 const steelMat=new T.MeshStandardMaterial({color:0x565c66,roughness:.42,metalness:.78})
 const ropeMat=new T.MeshStandardMaterial({color:0x8a7554,roughness:.95})
 const rockMat=new T.MeshStandardMaterial({color:0x2b629e,emissive:0x0e2a50,emissiveIntensity:.35,roughness:.22,metalness:.3})
 for(const th of list){
  const [x,y,z]=th.at,g=new T.Group();g.position.set(x,y,z)
  if(th.kind==='chest'){
   const oak=new T.Mesh(new T.BoxGeometry(.96,.54,.58),woodMat);oak.position.y=.27;g.add(oak)
   const lid=new T.Mesh(new T.CylinderGeometry(.29,.29,.96,10,1,false,0,PI),woodMat);lid.rotation.z=PI/2;lid.position.y=.54;g.add(lid)
   for(const sx of [-.38,0,.38]){const band=new T.Mesh(new T.BoxGeometry(.07,.58,.62),steelMat);band.position.set(sx,.29,0);g.add(band)}
   const lock=new T.Mesh(new T.BoxGeometry(.14,.16,.06),brassMat);lock.position.set(0,.44,.31);g.add(lock)
  }else if(th.kind==='crate'){
   const box=new T.Mesh(new T.BoxGeometry(.72,.52,.52),woodMat);box.position.y=.26;g.add(box)
   const kegMat=new T.MeshStandardMaterial({color:0x6e2a1e,roughness:.78})
   const keg=new T.Mesh(new T.CylinderGeometry(.16,.16,.38,10),kegMat);keg.position.set(.12,.71,0);g.add(keg)
   const horn=new T.Mesh(new T.ConeGeometry(.07,.28,8),brassMat);horn.position.set(-.18,.62,.1);horn.rotation.z=.7;g.add(horn)
  }else if(th.kind==='ledger'){
   const desk=new T.Mesh(new T.BoxGeometry(.78,.68,.54),woodMat);desk.position.y=.34;g.add(desk)
   const paper=new T.MeshStandardMaterial({color:0xd8ccb0,roughness:.92})
   const book=new T.Mesh(new T.BoxGeometry(.38,.05,.28),paper);book.position.set(0,.71,0);book.rotation.y=.18;g.add(book)
   const ink=new T.Mesh(new T.CylinderGeometry(.035,.04,.07,8),steelMat);ink.position.set(.24,.72,-.12);g.add(ink)
  }else if(th.kind==='satchel'){
   const leather=new T.MeshStandardMaterial({color:0x3f2918,roughness:.78})
   const paper=new T.MeshStandardMaterial({color:0xd8ccb0,roughness:.92})
   g.position.y-=.07
   const bag=new T.Mesh(rockBlob(0,.22,0,.29,.15,.20,213,true,0,.35,0,2),canvasMat);g.add(bag)
   for(const sx of [-.12,.12]){
    const strap=new T.Mesh(new T.BoxGeometry(.045,.22,.36),leather);strap.position.set(sx*.9,.22,0);strap.rotation.y=.35;g.add(strap)
    const buckle=new T.Mesh(new T.BoxGeometry(.055,.045,.04),brassMat);buckle.position.set(sx*.9+.06,.20,.16);buckle.rotation.y=.35;g.add(buckle)
   }
   const roll=new T.Mesh(new T.CylinderGeometry(.042,.042,.42,10),paper);roll.rotation.z=PI/2;roll.rotation.y=.4;roll.position.set(-.05,.35,-.06);g.add(roll)
   const transit=new T.Mesh(new T.CylinderGeometry(.085,.095,.055,14),brassMat);transit.position.set(.34,.11,.12);g.add(transit)
   const ring=new T.Mesh(new T.TorusGeometry(.065,.011,7,14),brassMat);ring.position.set(.34,.19,.12);ring.rotation.y=.5;g.add(ring)
   const ledger=new T.Mesh(new T.BoxGeometry(.27,.038,.21),leather);ledger.position.set(-.22,.10,.25);ledger.rotation.y=-.25;g.add(ledger)
   const pages=new T.Mesh(new T.BoxGeometry(.24,.044,.18),paper);pages.position.set(-.22,.104,.25);pages.rotation.y=-.25;g.add(pages)
   for(let k=0;k<5;k++){
    const bl=new T.Mesh(new T.CylinderGeometry(.01,.035,.14+.07*(k%3),5),rockMat)
    bl.position.set(.18+cos(k*1.3)*.09,.14,-.14+sin(k*1.3)*.08);bl.rotation.set((k-2)*.22,k*.9,(k%2?.28:-.22));g.add(bl)
   }
  }else if(th.kind==='lead'){
   const coil=new T.Mesh(new T.TorusGeometry(.22,.055,8,16),ropeMat);coil.rotation.x=PI/2;coil.position.y=.055;g.add(coil)
   const wt=new T.Mesh(new T.ConeGeometry(.07,.24,8),steelMat);wt.position.set(.04,.12,.04);g.add(wt)
  }else if(th.kind==='hammer'){
   const handle=new T.Mesh(new T.CylinderGeometry(.022,.025,.48,7),woodMat);handle.position.set(0,.12,0);handle.rotation.z=1.15;g.add(handle)
   const head=new T.Mesh(new T.BoxGeometry(.18,.055,.05),steelMat);head.position.set(-.2,.22,0);head.rotation.z=.22;g.add(head)
   const gem=new T.Mesh(new T.DodecahedronGeometry(.1,0),rockMat);gem.position.set(.12,.08,.06);g.add(gem)
  }else{
   const box=new T.Mesh(new T.BoxGeometry(.42,.2,.28),tinMat);box.position.y=.1;box.rotation.y=.4;g.add(box)
   const weight=new T.Mesh(new T.DodecahedronGeometry(.085,0),rockMat);weight.position.set(.04,.24,0);g.add(weight)
  }
  group.add(g)
 }
 return group
}

// Clear black Canadian Shield cave lake reflecting skylight/stars, lanterns, and sapphire kyanite.
function buildPools(c,lamps,lampCols){
 const list=c.pools||[]
 if(!list.length)return null
 const group=new T.Group(),mats=[],entries=[]
 for(const p of list){
  const geo=new T.PlaneGeometry(p.rx*2,p.rz*2,1,1);geo.rotateX(-PI/2)
  const mat=new T.ShaderMaterial({
   transparent:true,depthWrite:false,
   uniforms:{
    time:{value:0},day:{value:1},eye:{value:new T.Vector3()},
    skySpot:{value:new T.Vector4(0,-999,0,0)},
    lamps:{value:lamps},lampCols:{value:lampCols}
   },
   vertexShader:`varying vec3 wp;void main(){wp=position+vec3(${p.x.toFixed(2)},${p.y.toFixed(2)},${p.z.toFixed(2)});gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
   fragmentShader:`
    varying vec3 wp;uniform float time,day;uniform vec3 eye;uniform vec4 skySpot;
    uniform vec4 lamps[20];uniform vec3 lampCols[20];
    void main(){
     vec2 q=wp.xz;
     float r1=sin(q.x*3.4+time*1.05)*cos(q.y*3.0-time*.85);
     float r2=sin((q.x*.8-q.y*1.1)*5.7-time*1.5)*.5;
     float r3=cos((q.x*1.3+q.y*.7)*8.9+time*1.9)*.25;
     vec3 N=normalize(vec3(.026*(r1+r2+r3),1.,.026*(r2-r1+r3)));
     vec3 V=normalize(eye-wp);
     float ndv=max(0.,dot(N,V)),fres=pow(1.-ndv,4.2);
     vec3 col=vec3(.0016,.0026,.0038)+vec3(.011,.018,.026)*fres;
     // Skylight pool reflection (sunlit blue-gold shimmer by day, crisp moonlight & star glints at night).
     if(skySpot.w>0.){
      vec3 toS=vec3(skySpot.x,skySpot.y+26.,skySpot.z)-wp;
      float sd=length(wp.xz-skySpot.xz);
      float pool=exp(-sd*sd*.0085);
      vec3 sL=normalize(toS);
      float spec=pow(max(0.,dot(N,normalize(sL+V))),72.);
      vec3 dayCol=vec3(.24,.38,.52),nightCol=vec3(.08,.14,.28);
      col+=mix(nightCol,dayCol,day)*pool*(.16+fres*.65+spec*1.8)*skySpot.w;
      // Subtle star sparkles reflected on black lake water at night under the oculus.
      float star=pow(max(0.,sin(q.x*13.7+r1*2.)*cos(q.y*14.3-r2*2.)),28.)*(1.-day)*pool;
      col+=vec3(.55,.72,1.)*star*1.4;
     }
     for(int i=0;i<20;i++)if(lamps[i].w>0.){
      vec3 toL=lamps[i].xyz-wp;
      float d2=dot(toL,toL),d=sqrt(d2)+.01;
      vec3 L=toL/d;
      float spec=pow(max(0.,dot(N,normalize(L+V))),92.)/(1.+.045*d2);
      float sheen=pow(max(0.,dot(N,normalize(L+V))),14.)/(1.+.11*d2)*.055;
      col+=lampCols[i]*(spec*2.6+sheen)*lamps[i].w*.14;
     }
     vec3 pL=normalize(eye+vec3(.25,-.1,0.)-wp);
     float pd2=dot(eye-wp,eye-wp);
     col+=vec3(1.,.62,.28)*pow(max(0.,dot(N,normalize(pL+V))),80.)/(1.+.08*pd2)*.75;
     float alpha=clamp(.58+.38*fres,0.,.94);
     gl_FragColor=vec4(col,alpha);
     #include <tonemapping_fragment>
     #include <colorspace_fragment>
    }
   `
  })
  const m=new T.Mesh(geo,mat);m.position.set(p.x,p.y,p.z)
  group.add(m);mats.push(mat);entries.push({p,m})
 }
 return {group,mats,sync(st){for(const {p,m} of entries){if(!p.drain)continue;const drained=!!(st?.pumps?.[p.drain]||st?.[p.drain]);if(drained&&p.drainedY==null){m.visible=false}else{m.visible=true;m.position.y=drained?p.drainedY:p.y}}}}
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

function makeLampUniforms(c){
 const lamps=Array.from({length:20},()=>new T.Vector4())
 const lampCols=Array.from({length:20},()=>new T.Vector3())
 const list=(c.lamps||[]).slice(0,20)
 const sync=(st,now)=>{
  for(let i=0;i<list.length;i++){
   const l=list[i],[x,y,z]=l.at
   if(l.kind==='crystal'){
    const [wx,wy,wz]=l.wall||[0,1,0],wl=hypot(wx,wy,wz)||1
    lamps[i].set(x+wx/wl*.65,y+wy/wl*.65,z+wz/wl*.65,3.2*(l.r||1))
    const col=new T.Color(l.color??0x3278c8)
    lampCols[i].set(col.r,col.g,col.b)
   }else if(l.kind==='foxfire'){
    lamps[i].set(x,y+.15,z,1.8*(l.r||1))
    lampCols[i].set(.3,.88,.48)
   }else{
    const on=caveLampLit(l,st,now)
    lamps[i].set(x,y+.58,z,on?(l.kind==='camp'?20:11.5):0)
    lampCols[i].set(1.,.52,.18)
   }
  }
 }
 sync(null,0)
 return {lamps,lampCols,sync}
}

function gneiss(c,lamps,lampCols,exterior=false){
 const mouths=Array.from({length:4},()=>new T.Vector4(0,0,0,-1))
 const mList=[]
 for(const m of c.mouths||[]){
  if(m.kind==='sink')mList.push([m.x,m.y??0,m.z,m.w*2.1])
  else{
   const [dx,dz]=mouthBasis(m)
   mList.push([m.x-dx*(m.d-.8),Array.isArray(m.floor)?m.floor[0]:(m.y??0),m.z-dz*(m.d-.8),m.w*2.1])
  }
 }
 for(const sh of c.shafts||[])if(sh.sky)mList.push([sh.x,(sh.y1??c.bounds[4])-1,sh.z,sh.r*2.8])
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
   skySpot:{value:new T.Vector4(0,-999,0,0)},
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
   uniform vec4 lamps[20],mouths[4],skySpot;
   uniform vec3 lampCols[20];
   vec3 pointLight(vec3 toL,vec3 N,vec3 V,vec3 albedo,float gloss,float specPow){
    float d2=dot(toL,toL),d=sqrt(d2)+.001;
    vec3 L=toL/d;
    float ndl=max(0.,dot(N,L));
    float wrap=max(0.,(dot(N,L)+.16)/1.16);
    float spec=pow(max(0.,dot(N,normalize(L+V))),specPow)*gloss;
    float att=1./(1.+.13*d+.16*d2);
    return (albedo*(.14*wrap+.86*ndl)+vec3(spec))*att;
   }
   void main(){
    vec3 p=at,landN=normalize(n);
    vec3 weights=landN*landN;weights*=weights;weights/=max(dot(weights,vec3(1.)),.001);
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
    float oxide=smoothstep(.32,.80,.48*cloud.r+.34*bed.a+.18*rock.a);
    float lamina=smoothstep(.20,.78,cloud.a*.46+rock.a*.36+grit.a*.18);
    float mica=smoothstep(.68,.84,fine.g*.58+grit.b*.42);
    float vein=smoothstep(.76,.92,rock.a*.62+cloud.r*.38)*smoothstep(.35,.7,bed.g);
    vec3 base=mix(vec3(.036,.042,.054),vec3(.095,.078,.072),oxide);
    base*=.58+.60*lamina+.24*grain-.15*mica;
    base+=vec3(.13,.125,.12)*vein*.55+vec3(.07,.065,.06)*smoothstep(.78,.95,grit.b);
    float faces=(.20+1.22*bed.g)*(.56+.72*rock.g)*(.78+.36*fault.g-.58*crack*smoothstep(.16,.70,bed.a));
    base*=clamp(faces,.16,1.15);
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
    float isFloor=smoothstep(.64,.86,landN.y)*(1.-exterior);
    vec3 gravel=mix(vec3(.028,.027,.025),vec3(.062,.056,.048),smoothstep(.24,.76,grit.r*.55+fine.a*.45));
    base=mix(base,gravel*(.76+.48*fine.b),isFloor*.82);
    float nearWater=1.-smoothstep(-.1,2.4,p.y-poolY);
    float seepage=smoothstep(.52,.70,fault.a+.08*grain)*(1.-smoothstep(.22,.62,abs(landN.y)))*(1.-exterior*.7);
    float wet=clamp(max(nearWater,seepage*.85),0.,1.);
    float flowstone=smoothstep(.70,.86,fault.a*bed.a+.14*grit.r)*(1.-smoothstep(.2,.58,abs(landN.y)))*(1.-exterior);
    base=mix(base,vec3(.13,.115,.095),flowstone*.44);
    base*=mix(1.,.54,wet);
    // Daylight from mouths & skylight shafts, plus moving ground skylight pool.
    float dayReach=0.;
    vec3 dayVec=vec3(0.,1.,0.);
    for(int i=0;i<4;i++)if(mouths[i].w>0.){
     vec3 toM=mouths[i].xyz-at;
     float dist=length(toM);
     float reach=exp(-max(0.,dist-mouths[i].w*.45)*.16);
     if(reach>dayReach){dayReach=reach;dayVec=normalize(toM+vec3(0.,.9,0.));}
    }
    float spotReach=0.;
    if(skySpot.w>0.){
     float sd=length(at.xz-skySpot.xz);
     float cone=exp(-sd*sd*.0085)*smoothstep(-32.,-24.,at.y);
     spotReach=cone*skySpot.w;
     if(spotReach>dayReach){dayVec=normalize(vec3(skySpot.x-at.x*.2,14.,skySpot.z-at.z*.2)-at+vec3(0.,18.,0.));}
    }
    float extTop=exterior*smoothstep(-.18,.42,landN.y)*smoothstep(-.35,.55,at.y-mouths[0].y+2.);
    dayReach=max(dayReach,extTop);
    // Moss on exterior boulders, sunlit mouth thresholds, AND the skylight-bathed central islet!
    float isletMoss=smoothstep(.48,.78,landN.y)*smoothstep(.15,.7,spotReach)*(1.-exterior);
    float mossAllow=exterior>.5?smoothstep(.42,.76,landN.y):max(isletMoss,smoothstep(.45,.78,landN.y)*smoothstep(.35,.82,dayReach));
    float mossMask=mossAllow*smoothstep(.34,.68,cloud.r*.55+grit.g*.45);
    float lichenMask=mossAllow*smoothstep(.55,.75,grit.r*.5+rock.a*.5)*(1.-mossMask);
    vec3 mossCol=mix(vec3(.042,.075,.024),vec3(.095,.138,.044),grit.b);
    vec3 lichenCol=vec3(.15,.17,.13)*(.8+.4*fine.a);
    base=mix(base,mossCol,mossMask*(exterior>.5?.88:.65));
    base=mix(base,lichenCol,lichenMask*.52);
    float gloss=(.05+.58*mica+.55*wet)*(1.-mossMask*.92);
    float specPow=mix(38.,92.,max(wet,mica));
    vec3 V=normalize(eye-at);
    // Cathedral cool ambient (brighter near skylight & mouths, deep slate-blue in far shadows).
    vec3 skyAmb=mix(vec3(.012,.018,.028),vec3(.13,.19,.26)*(.22+.78*day),max(dayReach,spotReach*.7));
    float hemi=.5+.5*N.y;
    vec3 col=base*skyAmb*hemi;
    vec3 sunL=normalize(mix(dayVec,vec3(.38,.82,.42),extTop));
    float sunDiff=max(0.,dot(N,sunL));
    vec3 sunCol=mix(vec3(.14,.22,.38),vec3(1.12,1.02,.84),day);
    float litReach=max(dayReach,spotReach);
    col+=base*sunCol*sunDiff*litReach*(extTop>.5?1.15:.85);
    col+=vec3(pow(max(0.,dot(N,normalize(sunL+V))),specPow)*gloss*.32)*sunCol*litReach;
    // Direct skylight column bounce lighting the surrounding cathedral walls & pillars.
    if(skySpot.w>0.){
     vec3 bCol=mix(vec3(.16,.28,.54),vec3(.78,.88,1.),day);
     col+=pointLight(vec3(skySpot.x,skySpot.y+7.5,skySpot.z)-at,N,V,base,gloss,specPow)*bCol*(day*16.+4.5)*skySpot.w;
    }
    float flick=1.+.04*sin(time*11.3)+.025*sin(time*26.7);
    col+=pointLight(eye+eyeOff-at,N,V,base,gloss,specPow)*vec3(1.,.55,.20)*torch*flick;
    for(int i=0;i<20;i++)if(lamps[i].w>0.){
     float f=lampCols[i].r>.8?flick:1.;
     col+=pointLight(lamps[i].xyz-at,N,V,base,gloss,specPow)*lampCols[i]*lamps[i].w*f;
    }
    float dist=length(eye-at);
    float fogAmt=(1.-exp(-dist*(exterior>.5?.0012:.016)))*(1.-extTop*.9);
    vec3 fogCol=mix(vec3(.006,.011,.020),vec3(.06,.095,.14)*(.22+.78*day),max(dayReach,spotReach)*.55);
    col=mix(col,fogCol,fogAmt);
    gl_FragColor=vec4(col,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }
  `
 })
}

export function underground(scene,chart,g){
 let current,worker,root,mats=[],poolMats=[],poolsObj=null,mist=null,skylights=null,falls=null,bats=null,lanterns=null,lampRig=null,railsObj=null,liftsObj=null,pumpsObj=null,doorsObj=null,mineGlow=null,prevTime=0
 function change(c){
  worker?.terminate()
  if(root){
   root.removeFromParent()
   root.traverse(o=>{
    o.geometry?.dispose()
    if(Array.isArray(o.material))o.material.forEach(m=>{m.map?.dispose();m.bumpMap?.dispose();m.dispose()})
    else if(o.material){o.material.map?.dispose();o.material.bumpMap?.dispose();o.material.dispose()}
   })
   root=null;mats=[];poolMats=[];poolsObj=null;mist=null;skylights=null;falls=null;bats=null;lanterns=null;lampRig=null;railsObj=null;liftsObj=null;pumpsObj=null;doorsObj=null;mineGlow=null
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
   lampRig=makeLampUniforms(c)
   const rock=gneiss(c,lampRig.lamps,lampRig.lampCols,false)
   const archMat=gneiss(c,lampRig.lamps,lampRig.lampCols,true)
   mats=[rock,archMat]
   root=new T.Group()
   root.userData.caveKeep=true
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
   lanterns=buildLanterns(c);if(lanterns)root.add(lanterns.group)
   const stones=buildTrailStones(c,chart);if(stones)root.add(stones)
   const signs=buildSigns(c,chart);if(signs)root.add(signs)
   const things=buildThings(c);if(things)root.add(things)
   const ladders=buildLadders(c);if(ladders)root.add(ladders)
   const timbers=buildMineTimbers(c);if(timbers)root.add(timbers)
   railsObj=buildRails(c);if(railsObj)root.add(railsObj.group)
   liftsObj=buildLifts(c);if(liftsObj)root.add(liftsObj.group)
   pumpsObj=buildPumps(c);if(pumpsObj)root.add(pumpsObj.group)
   doorsObj=buildDoors(c,rock);if(doorsObj)root.add(doorsObj.group)
   mineGlow=buildMineGlow(c);if(mineGlow)root.add(mineGlow.group)
   poolsObj=buildPools(c,lampRig.lamps,lampRig.lampCols);if(poolsObj){root.add(poolsObj.group);poolMats=poolsObj.mats}
   skylights=buildSkylights(c);if(skylights)root.add(skylights.group)
   falls=buildFalls(c);if(falls)root.add(falls.group)
   mist=buildMist(c);if(mist)root.add(mist.group)
   bats=buildBats(c);if(bats)root.add(bats.group)
   scene.add(root);reveal(c)
  }
  worker.postMessage(c)
 }
 const eyeLocal=new T.Vector3(),off=new T.Vector3()
 return (camera,sky)=>{
  const p=camera.position
  const c=caves.find(o=>abs(o.x-p.x)<260&&abs(o.z-p.z)<320)
  if(current!==c)change(c)
  if(!root)return
  eyeLocal.copy(p).sub(root.position)
  off.set(.28,-.24,-.06).applyQuaternion(camera.quaternion)
  const held=g.p?.tool==='lantern'&&!g.swim
  const star=g.p?.keeps?.includes('star')
  const full=star||g.p?.lamp>g.w?.time
  const torch=held?(star?17:full?13.5:9.5)*(g.p.gear?.glass?1.25:1):.75
  const day=g.day??1,time=g.clock??0,now=g.w?.time??0
  const st=g.w?.province?.caves?.[c.id]
  lampRig?.sync(st,now)
  const dt=Math.min(.1,Math.max(0,time-prevTime));prevTime=time
  lanterns?.sync(st,now)
  poolsObj?.sync(st)
  railsObj?.sync(st)
  liftsObj?.sync(st)
  pumpsObj?.update(st,dt)
  doorsObj?.update(st,now,time)
  mineGlow?.update(st,now,time)
  skylights?.update(time,day,sky?.sunDir?.value)
  falls?.update(time,day)
  bats?.update(time,day)
  mist?.update(time)
  for(const m of mats){
   m.uniforms.eye.value.copy(eyeLocal)
   m.uniforms.eyeOff.value.copy(off)
   m.uniforms.torch.value=torch
   m.uniforms.day.value=day
   m.uniforms.time.value=time
   if(skylights)m.uniforms.skySpot.value.copy(skylights.spot)
  }
  for(const pm of poolMats){
   pm.uniforms.eye.value.copy(eyeLocal)
   pm.uniforms.day.value=day
   pm.uniforms.time.value=time
   if(skylights)pm.uniforms.skySpot.value.copy(skylights.spot)
  }
 }
}
