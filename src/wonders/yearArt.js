// Procedural textures, physically grounded PBR materials, and detailed mesh
// builders for the seasonal Lake Nipissing happenings (src/wonders/year.js).
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {wicker} from '../wicker.js'

const {PI,sin,cos,abs,max,min,sqrt}=Math

// Deterministic PRNG for procedural textures and organic geometry variation.
function rng(seed){
 let s=(seed|0)||1
 return ()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296}
}

function makeCanvas(w,h,draw,{srgb=true,repeat=[1,1]}={}){
 if(typeof document==='undefined')return null
 const c=document.createElement('canvas')
 c.width=w;c.height=h
 draw(c.getContext('2d'),w,h)
 const tex=new T.CanvasTexture(c)
 tex.wrapS=tex.wrapT=T.RepeatWrapping
 tex.repeat.set(repeat[0],repeat[1])
 tex.anisotropy=8
 if(srgb)tex.colorSpace=T.SRGBColorSpace
 tex.needsUpdate=true
 return tex
}

function ensureNonIndexedColored(geo,colorHex,shadeFn){
 const g=geo.index?geo.toNonIndexed():geo.clone()
 if(!g.attributes.normal)g.computeVertexNormals()
 const pos=g.attributes.position,n=pos.count
 if(!g.attributes.uv){
  const uvs=new Float32Array(n*2)
  for(let i=0;i<n;i++){uvs[i*2]=pos.getX(i);uvs[i*2+1]=pos.getY(i)}
  g.setAttribute('uv',new T.BufferAttribute(uvs,2))
 }
 if(colorHex!==undefined){
  const col=new T.Color(colorHex),arr=new Float32Array(n*3)
  for(let i=0;i<n;i++){
   const f=shadeFn?shadeFn(pos.getX(i),pos.getY(i),pos.getZ(i),i):1
   arr[i*3]=col.r*f;arr[i*3+1]=col.g*f;arr[i*3+2]=col.b*f
  }
  g.setAttribute('color',new T.BufferAttribute(arr,3))
 }else if(!g.attributes.color){
  const arr=new Float32Array(n*3).fill(1)
  g.setAttribute('color',new T.BufferAttribute(arr,3))
 }
 return g
}

// ── 1. Real Cut Lake Ice (Portage Landing canal walls & floating cakes) ──
// Nearly colourless grey-blue, darker and greener inside, white trapped air-bubble
// strata, crisp vertical crosscut saw marks, wet dark base, snow-capped top.
let cutIceMapsCache
export function cutIceMaps(){
 if(cutIceMapsCache)return cutIceMapsCache
 const R=rng(719)
 const map=makeCanvas(512,512,(ctx,w,h)=>{
  // Note: Canvas y=0 is top (UV v=1 -> snow cap), y=h is bottom (UV v=0 -> wet dark base).
  const grad=ctx.createLinearGradient(0,0,0,h)
  grad.addColorStop(0.00,'#e6edf1') // wind-packed top snow crust
  grad.addColorStop(0.14,'#d8e2e8') // compacted snow-ice transition
  grad.addColorStop(0.22,'#a4b4ba') // frosted upper crystal ice
  grad.addColorStop(0.42,'#8da1a7') // near-colourless cool grey-blue heart-ice
  grad.addColorStop(0.68,'#6a8286') // deeper greenish-slate interior lake ice
  grad.addColorStop(0.84,'#476064') // wet dark lake-green lower band
  grad.addColorStop(1.00,'#283b3e') // submerged wet waterline shadow
  ctx.fillStyle=grad
  ctx.fillRect(0,0,w,h)

  // Deep greenish-grey internal translucency mottling (cloudy vs clear heart pockets).
  for(let i=0;i<110;i++){
   const x=R()*w,y=h*(0.20+R()*0.72),rx=18+R()*65,ry=8+R()*28
   const g2=ctx.createRadialGradient(x,y,2,x,y,rx)
   const dark=R()<0.55
   g2.addColorStop(0,dark?'rgba(42,64,66,0.28)':'rgba(198,212,218,0.22)')
   g2.addColorStop(1,'rgba(70,92,96,0)')
   ctx.fillStyle=g2
   ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,PI*2);ctx.fill()
  }

  // Horizontal white trapped air-bubble strata (characteristic of frozen lake ice).
  for(const [bandY,bandH,alpha] of [[0.23,0.06,0.52],[0.38,0.045,0.36],[0.56,0.035,0.26]]){
   const by=bandY*h,bh=bandH*h
   const bg=ctx.createLinearGradient(0,by-bh,0,by+bh)
   bg.addColorStop(0,'rgba(222,232,237,0)')
   bg.addColorStop(0.5,`rgba(226,235,240,${alpha})`)
   bg.addColorStop(1,'rgba(222,232,237,0)')
   ctx.fillStyle=bg
   ctx.fillRect(0,by-bh,w,bh*2)
   for(let b=0;b<220;b++){
    const bx=R()*w,yy=by+(R()-0.5)*bh*1.9,br=0.7+R()*2.3
    ctx.fillStyle=`rgba(238,244,248,${0.32+R()*0.48})`
    ctx.beginPath();ctx.ellipse(bx,yy,br*1.3,br*0.75,0,0,PI*2);ctx.fill()
   }
  }

  // Vertical crosscut ice-saw kerf marks scratched down the sawn ice face.
  for(let x=0;x<w;x+=2){
   const n=R()
   if(n<0.62){
    const bright=n<0.30
    const y0=h*(0.15+R()*0.07),y1=h*(0.88+R()*0.12)
    ctx.strokeStyle=bright?`rgba(228,236,240,${0.10+R()*0.16})`:`rgba(32,48,52,${0.12+R()*0.18})`
    ctx.lineWidth=0.7+R()*1.3
    ctx.beginPath()
    ctx.moveTo(x+(R()-0.5)*1.2,y0)
    ctx.lineTo(x+(R()-0.5)*1.8,y1)
    ctx.stroke()
   }
  }

  // Fine internal cleavage fracture lines & chipped frosty top lip.
  for(let i=0;i<26;i++){
   let fx=R()*w,fy=h*(0.24+R()*0.56)
   ctx.strokeStyle=`rgba(218,230,235,${0.18+R()*0.24})`
   ctx.lineWidth=0.7+R()*0.9
   ctx.beginPath();ctx.moveTo(fx,fy)
   for(let s=0;s<4;s++){fx+=(R()-0.5)*28;fy+=(R()-0.35)*22;ctx.lineTo(fx,fy)}
   ctx.stroke()
  }

  // Rich wind-packed granular snow cap across top border (y=0..0.20*h) matching real snow up close.
  for(let i=0;i<420;i++){
   const sx=R()*w,sy=h*R()*0.19,sr=2+R()*10
   const cool=R()<0.48
   ctx.fillStyle=cool?`rgba(182,198,210,${0.14+R()*0.22})`:`rgba(244,248,252,${0.22+R()*0.40})`
   ctx.beginPath();ctx.ellipse(sx,sy,sr*1.4,sr*0.75,0,0,PI*2);ctx.fill()
  }
  for(let i=0;i<600;i++){
   const sx=R()*w,sy=h*R()*0.18
   ctx.fillStyle=R()<0.5?`rgba(255,255,255,${0.25+R()*0.35})`:`rgba(150,168,180,${0.14+R()*0.18})`
   ctx.fillRect(sx,sy,1.5,1.5)
  }
 },{srgb:true})

 const Rb=rng(733)
 const bumpMap=makeCanvas(512,512,(ctx,w,h)=>{
  ctx.fillStyle='#808080'
  ctx.fillRect(0,0,w,h)
  // Crisp vertical saw-tooth striations in bump channel.
  for(let x=0;x<w;x+=2){
   const v=Math.round(92+Rb()*76)
   ctx.fillStyle=`rgb(${v},${v},${v})`
   ctx.fillRect(x,Math.round(h*0.16),1+Math.round(Rb()),Math.round(h*0.84))
  }
  // Pitted bubble-layer relief & chipped frosty snow crust at top.
  for(let i=0;i<420;i++){
   const x=Rb()*w,y=Rb()*h,r=1+Rb()*4.5
   const v=y<h*0.20?Math.round(135+Rb()*115):Math.round(70+Rb()*110)
   ctx.fillStyle=`rgba(${v},${v},${v},0.42)`
   ctx.beginPath();ctx.arc(x,y,r,0,PI*2);ctx.fill()
  }
 },{srgb:false})

 const Rr=rng(751)
 const roughnessMap=makeCanvas(512,512,(ctx,w,h)=>{
  // High value = rough matte snow (top); low value = glossy wet ice (bottom).
  const g=ctx.createLinearGradient(0,0,0,h)
  g.addColorStop(0.00,'#dadada') // snow cap ~0.85 roughness
  g.addColorStop(0.18,'#b6b6b6') // frosted snow-ice ~0.71
  g.addColorStop(0.26,'#5a5a5a') // sawn clear ice ~0.35
  g.addColorStop(0.75,'#383838') // damp heart-ice ~0.22
  g.addColorStop(1.00,'#161616') // wet waterline ~0.09
  ctx.fillStyle=g
  ctx.fillRect(0,0,w,h)
  // Frosty rough vertical saw grooves across glossy ice face.
  for(let x=0;x<w;x+=3){
   if(Rr()<0.45){
    ctx.fillStyle=`rgba(145,145,145,${0.18+Rr()*0.25})`
    ctx.fillRect(x,Math.round(h*0.20),1,Math.round(h*0.72))
   }
  }
 },{srgb:false})

 cutIceMapsCache={map,bumpMap,roughnessMap}
 return cutIceMapsCache
}

// Chipped-edge sawn lake ice cake geometry (unit scale: 1 x 1 x 1, foot at y=0, top at y=1).
// Bevelled arrises, organic saw-chipped corners, snow-capped top, clean vertical face UVs.
let cutIceGeoCache
export function cutIceBlockGeo(){
 if(cutIceGeoCache)return cutIceGeoCache
 const R=rng(911)
 const g=new T.BoxGeometry(1,1,1,6,5,6)
 g.translate(0,0.5,0)
 const pos=g.attributes.position,uv=g.attributes.uv
 const col=new Float32Array(pos.count*3)
 for(let i=0;i<pos.count;i++){
  let x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i)
  const ax=abs(x),az=abs(z)
  // Bevel & organically chip the vertical corners and top/bottom edges.
  const corner=max(0,ax+az-0.84)
  if(corner>0){
   const chip=0.34+0.26*sin(x*17.3+y*13.7+z*19.1)
   const shrink=1-corner*chip
   x*=shrink;z*=shrink
  }
  // Slight top bevel & drifted snow crown undulation.
  if(y>0.84){
   const edge=max(ax,az)
   if(edge>0.44){
    const bev=(edge-0.44)*0.32*(0.8+0.4*cos(x*21+z*19))
    y-=bev
    x*=1-bev*0.18;z*=1-bev*0.18
   }else{
    y+=0.025*sin(x*6.2+0.5)*cos(z*5.8-0.4)+0.015
   }
  }
  // Subtle organic saw-kerf roughness on side faces.
  if(y>0.06&&y<0.94){
   const j=0.012*sin(x*29+z*31+y*11)
   x+=j*(ax>0.4?1:0.3);z+=j*(az>0.4?1:0.3)
  }
  pos.setXYZ(i,x,y,z)

  // Map top snow face to top snow region of atlas (v in 0.86..0.99); side faces use full height v=y!
  const isTop=y>0.90&&ax<0.45&&az<0.45
  if(isTop){
   uv.setXY(i,x+0.5,0.88+0.11*(z+0.5))
   col[i*3]=0.96;col[i*3+1]=0.98;col[i*3+2]=1.0
  }else{
   const u=ax>az?(z+0.5):(x+0.5)
   uv.setXY(i,u,max(0.01,min(0.99,y)))
   // Subtle ambient darkening near base & bright frosted upper lip.
   const shade=0.84+0.16*y+(R()-0.5)*0.03
   col[i*3]=shade;col[i*3+1]=shade*1.01;col[i*3+2]=shade*1.02
  }
 }
 g.setAttribute('color',new T.BufferAttribute(col,3))
 g.computeVertexNormals()
 g.userData.shared=true
 cutIceGeoCache=g
 return g
}

// Sculpted sawn canal ice-bank strip (length L along Z, width W along X, thickness H along Y)
// with chipped bevelled inner cut-face showing vertical saw marks & bubble strata, and snow cap.
export function cutIceBankGeo(w,h,len,{segsZ=28,seed=1}={}){
 const g=new T.BoxGeometry(w,h,len,3,4,segsZ)
 g.translate(0,h*0.5,0)
 const pos=g.attributes.position,uv=g.attributes.uv
 const col=new Float32Array(pos.count*3)
 for(let i=0;i<pos.count;i++){
  let x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i)
  const ny=y/h
  // Organic snow-drift undulation on top & chipped lip along the sawn canal face.
  const chip=0.018*sin(z*3.7+seed*1.9)+0.011*cos(z*8.3+seed)
  if(ny>0.82){
   y+=0.035*(0.5+0.5*sin(z*0.9+x*2.1+seed))+0.016*cos(z*2.7+seed)
  }
  if(abs(x)>w*0.42&&ny>0.12&&ny<0.92){
   x+=chip
  }
  pos.setXYZ(i,x,y,z)
  const isTop=ny>0.88&&abs(x)<w*0.46
  if(isTop){
   uv.setXY(i,(z*0.45)%1+0.5,0.88+0.10*(x/w+0.5))
   col[i*3]=0.96;col[i*3+1]=0.98;col[i*3+2]=1.0
  }else{
   uv.setXY(i,z*0.72,max(0.01,min(0.99,ny)))
   const shade=0.88+0.12*ny
   col[i*3]=shade;col[i*3+1]=shade*1.01;col[i*3+2]=shade*1.02
  }
 }
 g.setAttribute('color',new T.BufferAttribute(col,3))
 g.computeVertexNormals()
 return g
}

export function makeStaticCutIceMaterial(){
 const maps=cutIceMaps()
 return new T.MeshStandardMaterial({
  name:'Cut lake ice',
  vertexColors:true,
  map:maps.map,
  bumpMap:maps.bumpMap,
  bumpScale:0.018,
  roughnessMap:maps.roughnessMap,
  roughness:0.85,
  metalness:0.06,
  transparent:true,
  opacity:0.93
 })
}

// ── 2. Real Lowbush Blueberry Bushes (15-25 cm tall) & Round Berry Clusters ──
// Crooked branching woody twigs emerging from granite cracks with tiny glossy
// oval August leaves (green + sun-bronzed crimson tips); NO green domes!
let berryBushGeoCache
export function lowbushBlueberryGeo(){
 if(berryBushGeoCache)return berryBushGeoCache
 const R=rng(409),parts=[]
 const twigColors=[0x584434,0x4c3a2c,0x644d39]
 const leafColors=[0x5d943c,0x72ab48,0x4f8434,0xa4652f,0xc24f34] // bright sunlit August lowbush green + vivid crimson-bronze tips

 // Build 5 crooked woody stems rising 15-24 cm from a tight crevice root.
 for(let s=0;s<5;s++){
  const ang=s*PI*2/5+(R()-0.5)*0.55
  const lean=0.14+R()*0.30
  const h=0.15+R()*0.09 // 15-24 cm true lowbush height!
  const midX=cos(ang)*h*lean*0.55,midZ=sin(ang)*h*lean*0.55
  const topX=cos(ang)*h*lean*1.25,topZ=sin(ang)*h*lean*1.25
  const pts=[new T.Vector3(0,0,0),new T.Vector3(midX,h*0.52,midZ),new T.Vector3(topX,h,topZ)]
  const curve=new T.CatmullRomCurve3(pts)
  const stem=new T.TubeGeometry(curve,4,0.0045+R()*0.002,4,false)
  parts.push(ensureNonIndexedColored(stem,twigColors[s%twigColors.length],(x,y)=>0.75+y*1.2))
  stem.dispose()

  // 2 fine side shoots per stem.
  for(let b=0;b<2;b++){
   const t0=0.42+b*0.26
   const p0=curve.getPoint(t0)
   const ba=ang+(b===0?0.75:-0.75)+(R()-0.5)*0.4
   const bl=0.055+R()*0.045
   const p1=new T.Vector3(p0.x+cos(ba)*bl,p0.y+bl*(0.55+R()*0.35),p0.z+sin(ba)*bl)
   const sub=new T.TubeGeometry(new T.LineCurve3(p0,p1),2,0.0028,3,false)
   parts.push(ensureNonIndexedColored(sub,twigColors[(s+b+1)%twigColors.length]))
   sub.dispose()

   // Small individual oval blueberry leaves (2.2-3.6 cm long) clustered along the shoot.
   for(let l=0;l<5;l++){
    const lu=0.25+l*0.18
    const lp=new T.Vector3().lerpVectors(p0,p1,lu)
    const la=ba+((l%2?1:-1)*1.05)+(R()-0.5)*0.5
    const lw=0.015+R()*0.007,ll=0.030+R()*0.014
    const lf=new T.BufferGeometry()
    // Pointed oval 2-triangle diamond leaf blade with subtle midrib cup.
    const verts=new Float32Array([
     0,0,0,   -lw,0.003,ll*0.48,  0,0.001,ll,
     0,0,0,    0,0.001,ll,        lw,0.003,ll*0.48
    ])
    lf.setAttribute('position',new T.BufferAttribute(verts,3))
    lf.rotateX(-0.22-R()*0.55)
    lf.rotateY(la)
    lf.translate(lp.x,lp.y,lp.z)
    const lc=leafColors[(s*7+b*3+l+(R()<0.22?3:0))%leafColors.length]
    parts.push(ensureNonIndexedColored(lf,lc,()=>0.86+R()*0.26))
    lf.dispose()
   }
  }
  // Crown leaves at main stem tip.
  for(let l=0;l<4;l++){
   const la=ang+l*1.55+(R()-0.5)*0.4
   const lw=0.015+R()*0.006,ll=0.028+R()*0.012
   const lf=new T.BufferGeometry()
   const verts=new Float32Array([
    0,0,0,   -lw,0.003,ll*0.48,  0,0.001,ll,
    0,0,0,    0,0.001,ll,        lw,0.003,ll*0.48
   ])
   lf.setAttribute('position',new T.BufferAttribute(verts,3))
   lf.rotateX(-0.18-R()*0.48)
   lf.rotateY(la)
   lf.translate(topX,h,topZ)
   const lc=leafColors[(s*5+l)%leafColors.length]
   parts.push(ensureNonIndexedColored(lf,lc,()=>0.88+R()*0.24))
   lf.dispose()
  }
 }
 const merged=mergeGeometries(parts,false)
 for(const p of parts)p.dispose()
 merged.computeVertexNormals()
 merged.userData.shared=true
 berryBushGeoCache=merged
 return merged
}

// Genuine small round hanging cluster of 7 lowbush blueberries (r ≈ 9-12 mm spheres,
// NOT pointed cones!). White base vertex colors tinted per-instance by live ripeness.
let roundBerryGeoCache
export function roundBerryClusterGeo(){
 if(roundBerryGeoCache)return roundBerryGeoCache
 const parts=[]
 // Tiny hanging cluster of 7 round spherical berries nestled tightly together.
 const offsets=[
  [ 0.000, 0.016, 0.000, 0.0115],
  [ 0.014, 0.006, 0.009, 0.0105],
  [-0.013, 0.008, 0.010, 0.0110],
  [ 0.006, 0.003,-0.014, 0.0100],
  [-0.012, 0.002,-0.010, 0.0095],
  [ 0.002,-0.009, 0.004, 0.0105],
  [-0.004,-0.007,-0.005, 0.0092]
 ]
 for(let i=0;i<offsets.length;i++){
  const [x,y,z,r]=offsets[i]
  const sph=new T.IcosahedronGeometry(r,1)
  sph.scale(1,0.92,1) // real blueberries are slightly oblate spheres
  sph.translate(x,y,z)
  const shade=0.84+0.16*((i%3)/2)
  parts.push(ensureNonIndexedColored(sph,0xffffff,(_,py)=>shade*(0.78+0.24*max(0,min(1,(py-y+r)/(2*r))))))
  sph.dispose()
 }
 const merged=mergeGeometries(parts,false)
 for(const p of parts)p.dispose()
 merged.computeVertexNormals()
 merged.userData.shared=true
 roundBerryGeoCache=merged
 return merged
}

// ── 3. Dull Yellow-Brown Brass, Hammered Copper, Pails & Steelyard ──
let metalMapsCache
function metalGrainMaps(){
 if(metalMapsCache)return metalMapsCache
 const R=rng(523)
 const bumpMap=makeCanvas(256,256,(ctx,w,h)=>{
  ctx.fillStyle='#808080'
  ctx.fillRect(0,0,w,h)
  // Fine brushed metal & faint hammer/patina grain.
  for(let y=0;y<h;y++){
   const v=Math.round(114+R()*28)
   ctx.fillStyle=`rgba(${v},${v},${v},0.45)`
   ctx.fillRect(0,y,w,1)
  }
  for(let i=0;i<260;i++){
   const x=R()*w,y=R()*h,r=2+R()*8,v=Math.round(98+R()*60)
   ctx.fillStyle=`rgba(${v},${v},${v},0.16)`
   ctx.beginPath();ctx.arc(x,y,r,0,PI*2);ctx.fill()
  }
 },{srgb:false})
 metalMapsCache={bumpMap}
 return metalMapsCache
}

// Dull aged yellow-brown brass with realistic metallic specular highlights (NOT orange!).
function makeDullBrassMaterial(name='Dull yellow-brown brass'){
 const {bumpMap}=metalGrainMaps()
 return new T.MeshStandardMaterial({
  name,
  color:0x9e8a4c,
  roughness:0.32,
  metalness:0.80,
  bumpMap,
  bumpScale:0.004
 })
}

// Galvanized weathered copper with crisp specular metal sheen.
function makeGalvanizedTinMaterial(name='Hammered copper'){
 const {bumpMap}=metalGrainMaps()
 return new T.MeshStandardMaterial({
  name,
  color:0xa8afb4,
  roughness:0.36,
  metalness:0.74,
  bumpMap,
  bumpScale:0.005
 })
}

// Detailed galvanized copper lard pail (hollow tapered cylinder, rolled rim lip,
// 2 horizontal pressed swage beads, riveted side ears, wire bail + wooden grip)
// plus a genuine visible heap of 56 round dusty-blue blueberries & tiny leaves!
export function makeTinBerryPail({scale=1,seed=1,hanging=false}={}){
 const grp=new T.Group()
 const tinMat=makeGalvanizedTinMaterial('Copper berry pail')
 const ironMat=new T.MeshStandardMaterial({name:'Pail bail wire',color:0x44484d,roughness:0.48,metalness:0.78})
 const woodMat=new T.MeshStandardMaterial({name:'Pail grip wood',color:0x765438,roughness:0.78,metalness:0.02})
 const berryMat=new T.MeshStandardMaterial({name:'Heaped pail blueberries',vertexColors:true,roughness:0.50,metalness:0.04})

 const rBot=0.104*scale,rTop=0.124*scale,h=0.225*scale
 // Tapered copper body + rolled rim torus + 2 swage beads.
 const tinParts=[]
 const body=new T.CylinderGeometry(rTop,rBot,h,20,1,false)
 body.translate(0,h*0.5,0)
 tinParts.push(ensureNonIndexedColored(body))
 body.dispose()
 const rim=new T.TorusGeometry(rTop+0.003*scale,0.006*scale,7,20)
 rim.rotateX(PI/2);rim.translate(0,h,0)
 tinParts.push(ensureNonIndexedColored(rim))
 rim.dispose()
 for(const ry of [0.28,0.72]){
  const rr=rBot+(rTop-rBot)*ry+0.002*scale
  const bead=new T.TorusGeometry(rr,0.0035*scale,6,20)
  bead.rotateX(PI/2);bead.translate(0,h*ry,0)
  tinParts.push(ensureNonIndexedColored(bead))
  bead.dispose()
 }
 const tinGeo=mergeGeometries(tinParts,false)
 for(const p of tinParts)p.dispose()
 const tinMesh=new T.Mesh(tinGeo,tinMat)
 grp.add(tinMesh)

 // Wire bail handle (upright if hanging on steelyard, relaxed slightly tilted if resting on blanket).
 const bailCurve=new T.CatmullRomCurve3([
  new T.Vector3(-rTop-0.005*scale,h*0.92,0),
  new T.Vector3(-rTop*0.85,h+0.095*scale,0),
  new T.Vector3(0,h+0.135*scale,0),
  new T.Vector3(rTop*0.85,h+0.095*scale,0),
  new T.Vector3(rTop+0.005*scale,h*0.92,0)
 ])
 const bailGeo=new T.TubeGeometry(bailCurve,14,0.0035*scale,6,false)
 const bailMesh=new T.Mesh(bailGeo,ironMat)
 const gripGeo=new T.CylinderGeometry(0.009*scale,0.009*scale,0.068*scale,8)
 gripGeo.rotateZ(PI/2);gripGeo.translate(0,h+0.135*scale,0)
 const gripMesh=new T.Mesh(gripGeo,woodMat)
 const bailPivot=new T.Group()
 bailPivot.add(bailMesh,gripMesh)
 if(!hanging){
  bailPivot.position.set(0,h*0.92,0)
  bailMesh.position.y=-h*0.92
  gripMesh.position.y=-h*0.92
  bailPivot.rotation.x=0.62
 }
 grp.add(bailPivot)

 // Genuine visible heap of 58 individual round blueberries mounding above the copper rim!
 const R=rng(seed*97+13)
 const berryParts=[]
 const tones=[0x263560,0x314574,0x3e5484,0x222d52,0x495d8c]
 // Dark base bed sitting just inside the rim so no silver bottom peeks between berries.
 const bed=new T.CylinderGeometry(rTop*0.93,rTop*0.88,0.018*scale,14)
 bed.translate(0,h-0.006*scale,0)
 berryParts.push(ensureNonIndexedColored(bed,0x1d2642))
 bed.dispose()

 // 3 concentric heaped rings + crown of round spherical blueberries.
 for(let i=0;i<58;i++){
  const a=i*2.39996+R()*0.3
  const rad=sqrt((i+0.5)/58)*rTop*0.88
  const dome=max(0,1-(rad/(rTop*0.96))**2)
  const br=(0.011+R()*0.0045)*scale
  const by=h+dome*0.046*scale+(R()-0.35)*0.010*scale
  const sph=new T.IcosahedronGeometry(br,1)
  sph.scale(1,0.90,1)
  sph.translate(cos(a)*rad,by,sin(a)*rad)
  const tc=tones[i%tones.length]
  berryParts.push(ensureNonIndexedColored(sph,tc,()=>0.82+R()*0.30))
  sph.dispose()
 }
 // 3 stray little green blueberry leaves tucked into the top heap for authentic bush-picked charm.
 for(let l=0;l<3;l++){
  const la=l*2.1+seed,lr=rTop*(0.32+R()*0.38)
  const lf=new T.BufferGeometry()
  const lw=0.010*scale,ll=0.025*scale
  lf.setAttribute('position',new T.BufferAttribute(new Float32Array([
   0,0,0, -lw,0.003,ll*0.5, 0,0.001,ll,
   0,0,0,  0,0.001,ll,      lw,0.003,ll*0.5
  ]),3))
  lf.rotateX(-0.25);lf.rotateY(la)
  lf.translate(cos(la)*lr,h+0.028*scale,sin(la)*lr)
  berryParts.push(ensureNonIndexedColored(lf,l===2?0x6c4c2b:0x3f5d2e))
  lf.dispose()
 }
 const berryGeo=mergeGeometries(berryParts,false)
 for(const p of berryParts)p.dispose()
 berryGeo.computeVertexNormals()
 grp.add(new T.Mesh(berryGeo,berryMat))

 return {
  group:grp,
  dispose(){
   tinGeo.dispose();bailGeo.dispose();gripGeo.dispose();berryGeo.dispose()
   tinMat.dispose();ironMat.dispose();woodMat.dispose();berryMat.dispose()
  }
 }
}

// Slim dull yellow-brown brass steelyard beam (3.2 cm tall x 1.3 cm wide, 86 cm long)
// with 14 filed weight notches, iron fulcrum hook & ring, sliding brass poise weight,
// and a real heaped copper berry pail suspended from the short end.
export function makeSteelyardRig(){
 const grp=new T.Group()
 const brassMat=makeDullBrassMaterial('Steelyard dull brass')
 const ironMat=new T.MeshStandardMaterial({name:'Steelyard iron',color:0x3b3d40,roughness:0.46,metalness:0.78})
 const disposables=[brassMat,ironMat]

 // Forged brass beam: short arm -0.24..0, long graduated arm 0..+0.64 (3.2 cm tall, 1.3 cm wide).
 const beamParts=[]
 const bar=new T.BoxGeometry(0.88,0.030,0.013)
 bar.translate(0.20,0,0)
 beamParts.push(ensureNonIndexedColored(bar))
 bar.dispose()
 // Fulcrum collar & flared end-knob at x=0 and x=+0.64.
 const hub=new T.CylinderGeometry(0.021,0.021,0.018,10)
 hub.rotateX(PI/2)
 beamParts.push(ensureNonIndexedColored(hub))
 hub.dispose()
 const knob=new T.SphereGeometry(0.016,8,8)
 knob.translate(0.645,0,0)
 beamParts.push(ensureNonIndexedColored(knob))
 knob.dispose()
 // 14 crisp filed graduation notches along the upper edge of the long arm (x = 0.08..0.58).
 for(let i=0;i<14;i++){
  const nx=0.08+i*0.037
  const notch=new T.BoxGeometry(0.005,0.011,0.016)
  notch.translate(nx,0.016,0)
  beamParts.push(ensureNonIndexedColored(notch))
  notch.dispose()
 }
 const beamGeo=mergeGeometries(beamParts,false)
 for(const p of beamParts)p.dispose()
 disposables.push(beamGeo)
 grp.add(new T.Mesh(beamGeo,brassMat))

 // Wrought-iron fulcrum suspension loop (at x=0) and load hook (at x=-0.22).
 const hookParts=[]
 const topLoop=new T.TorusGeometry(0.022,0.0045,6,14)
 topLoop.translate(0,0.026,0)
 hookParts.push(ensureNonIndexedColored(topLoop))
 topLoop.dispose()
 const loadRing=new T.TorusGeometry(0.018,0.004,6,12)
 loadRing.translate(-0.22,-0.024,0)
 hookParts.push(ensureNonIndexedColored(loadRing))
 loadRing.dispose()
 const loadStem=new T.CylinderGeometry(0.0045,0.0045,0.12,6)
 loadStem.translate(-0.22,-0.095,0)
 hookParts.push(ensureNonIndexedColored(loadStem))
 loadStem.dispose()
 const loadHook=new T.TorusGeometry(0.020,0.0045,6,12,PI*1.35)
 loadHook.rotateZ(PI*0.85);loadHook.translate(-0.22,-0.165,0)
 hookParts.push(ensureNonIndexedColored(loadHook))
 loadHook.dispose()
 const hookGeo=mergeGeometries(hookParts,false)
 for(const p of hookParts)p.dispose()
 disposables.push(hookGeo)
 grp.add(new T.Mesh(hookGeo,ironMat))

 // Sliding dull-brass teardrop poise weight suspended on a slim brass ring along the notched bar.
 const poiseGroup=new T.Group()
 const poiseParts=[]
 const slideRing=new T.TorusGeometry(0.021,0.0038,6,14)
 slideRing.rotateY(PI/2);slideRing.translate(0,0.002,0)
 poiseParts.push(ensureNonIndexedColored(slideRing))
 slideRing.dispose()
 const poiseNeck=new T.CylinderGeometry(0.0045,0.0045,0.042,6)
 poiseNeck.translate(0,-0.036,0)
 poiseParts.push(ensureNonIndexedColored(poiseNeck))
 poiseNeck.dispose()
 const poiseBody=new T.LatheGeometry([
  new T.Vector2(0.001,-0.128),
  new T.Vector2(0.028,-0.118),
  new T.Vector2(0.038,-0.095),
  new T.Vector2(0.032,-0.070),
  new T.Vector2(0.014,-0.056),
  new T.Vector2(0.005,-0.052)
 ],14)
 poiseParts.push(ensureNonIndexedColored(poiseBody))
 poiseBody.dispose()
 const poiseGeo=mergeGeometries(poiseParts,false)
 for(const p of poiseParts)p.dispose()
 disposables.push(poiseGeo)
 poiseGroup.add(new T.Mesh(poiseGeo,brassMat))
 poiseGroup.position.set(0.42,0,0)
 grp.add(poiseGroup)

 // Real copper berry pail heaped with round blueberries hanging from the short-arm hook.
 const pail=makeTinBerryPail({scale:0.94,seed:41,hanging:true})
 // Bail top is at y = h + 0.135*scale = 0.225*0.94 + 0.127 = 0.3385; attach right into hook at y = -0.178.
 pail.group.position.set(-0.22,-0.515,0)
 grp.add(pail.group)

 return {
  group:grp,
  poise:poiseGroup,
  dispose(){
   pail.dispose()
   for(const d of disposables)d.dispose()
  }
 }
}

// ── 4. Folded Woven-Wool Tartan Picnic Blanket with Lifted Corner & Bent Grass ──
let blanketMapsCache
function tartanBlanketMaps(){
 if(blanketMapsCache)return blanketMapsCache
 const R=rng(617)
 const map=makeCanvas(512,512,(ctx,w,h)=>{
  // Deep madder-red Scottish/Ontario wool tartan base.
  ctx.fillStyle='#8c2c24'
  ctx.fillRect(0,0,w,h)
  // Wide dark forest/navy settlers' checks.
  const bands=[[0.18,0.12,'#213347'],[0.68,0.12,'#213347'],[0.44,0.06,'#2a4434'],[0.94,0.06,'#2a4434']]
  for(const [u,bw,col] of bands){
   ctx.fillStyle=col
   ctx.globalAlpha=0.84
   ctx.fillRect(u*w,0,bw*w,h)
   ctx.fillRect(0,u*h,w,bw*h)
  }
  // Warm cream & muted ochre overcheck lines.
  ctx.globalAlpha=0.90
  for(const [u,bw,col] of [[0.235,0.016,'#dfd2b6'],[0.735,0.016,'#dfd2b6'],[0.468,0.010,'#c6a35c'],[0.968,0.010,'#c6a35c']]){
   ctx.fillStyle=col
   ctx.fillRect(u*w,0,bw*w,h)
   ctx.fillRect(0,u*h,w,bw*h)
  }
  // Diagonal wool-twill weave threads + slight weathered lint variation.
  ctx.globalAlpha=1.0
  for(let y=0;y<h;y+=3){
   ctx.fillStyle=y%6===0?'rgba(255,248,236,0.06)':'rgba(18,12,10,0.08)'
   ctx.fillRect(0,y,w,1)
  }
  for(let x=0;x<w;x+=3){
   ctx.fillStyle=x%6===0?'rgba(255,248,236,0.05)':'rgba(18,12,10,0.07)'
   ctx.fillRect(x,0,1,h)
  }
  // Subtle natural dirt/creased shading blotches.
  for(let i=0;i<90;i++){
   const x=R()*w,y=R()*h,r=12+R()*42
   ctx.fillStyle=R()<0.5?'rgba(28,18,14,0.04)':'rgba(230,218,195,0.035)'
   ctx.beginPath();ctx.arc(x,y,r,0,PI*2);ctx.fill()
  }
 },{srgb:true,repeat:[2.2,1.8]})

 const Rb=rng(619)
 const bumpMap=makeCanvas(256,256,(ctx,w,h)=>{
  ctx.fillStyle='#808080'
  ctx.fillRect(0,0,w,h)
  for(let y=0;y<h;y+=2){
   for(let x=0;x<w;x+=2){
    const twill=((x+y)&2)?148:106
    const v=twill+Math.round((Rb()-0.5)*22)
    ctx.fillStyle=`rgb(${v},${v},${v})`
    ctx.fillRect(x,y,2,2)
   }
  }
 },{srgb:false,repeat:[10,8]})

 blanketMapsCache={map,bumpMap}
 return blanketMapsCache
}

// Subdivided undulating wool blanket conforming to local terrain, with organic folds,
// one visibly lifted & curled corner, and curved bent grass blades around its edges.
export function makeFoldedPicnicBlanket(groundFn,cx,cz,w=2.55,d=2.05){
 const grp=new T.Group()
 const {map,bumpMap}=tartanBlanketMaps()
 const mat=new T.MeshStandardMaterial({
  name:'Folded tartan wool blanket',
  map,
  bumpMap,
  bumpScale:0.014,
  roughness:0.92,
  metalness:0.0,
  side:T.DoubleSide
 })

 const segX=36,segZ=28
 const geo=new T.PlaneGeometry(w,d,segX,segZ)
 geo.rotateX(-PI/2)
 const pos=geo.attributes.position
 const yBase=groundFn(cx,cz)
 for(let i=0;i<pos.count;i++){
  let lx=pos.getX(i),lz=pos.getZ(i)
  const u=lx/(w*0.5),v=lz/(d*0.5) // -1..+1
  const gy=groundFn(cx+lx,cz+lz)-yBase
  // Soft diagonal cloth folds and creases across the wool blanket.
  const fold1=0.022*sin(lx*3.6+lz*2.1)*expEdge(u,v)
  const fold2=0.016*cos(lx*5.4-lz*3.9+0.8)*expEdge(u,v)
  const ridge=0.028*Math.exp(-((lx*0.7+lz*0.9-0.25)**2)*7.5)
  let y=gy+0.048+fold1+fold2+ridge

  // Lift & gently curl the southeast corner (+u, +v) as if caught by a summit breeze!
  const cDist=max(0,(u+v-1.08)/0.92) // 0..1 inside the +X,+Z corner triangle
  if(cDist>0){
   const curl=cDist*cDist
   y+=curl*0.145
   // Pull corner slightly inward as real woven cloth folds back on itself.
   lx-=curl*0.115
   lz-=curl*0.095
  }
  pos.setXYZ(i,lx,y,lz)
 }
 geo.computeVertexNormals()
 const clothMesh=new T.Mesh(geo,mat)
 clothMesh.position.set(cx,yBase,cz)
 grp.add(clothMesh)

 // Bent grass blades leaning over and pushed down around the blanket perimeter.
 const R=rng(641)
 const grassParts=[]
 const gCols=[0x4d622f,0x5f7036,0x73763b,0x3f5327]
 for(let i=0;i<56;i++){
  const edge=i%4
  let gx,gz,outX=0,outZ=0
  const s=(R()-0.5)*2
  if(edge===0){gx=s*w*0.50;gz=-d*0.50+(R()-0.5)*0.12;outZ=-1}
  else if(edge===1){gx=s*w*0.50;gz=d*0.50+(R()-0.5)*0.12;outZ=1}
  else if(edge===2){gx=-w*0.50+(R()-0.5)*0.12;gz=s*d*0.50;outX=-1}
  else{gx=w*0.50+(R()-0.5)*0.12;gz=s*d*0.50;outX=1}
  const by=groundFn(cx+gx,cz+gz)-yBase
  const gh=0.11+R()*0.11
  const yaw=Math.atan2(outX,outZ)+(R()-0.5)*1.1
  // Bent ribbon grass blade (2 segments curving outward/sideways as pressed by the blanket edge).
  const bw=0.014+R()*0.008
  const bend=0.06+R()*0.08
  const blade=new T.BufferGeometry()
  const verts=new Float32Array([
   -bw,0,0,          bw,0,0,          -bw*0.7,gh*0.55,bend*0.4,
    bw,0,0,          bw*0.7,gh*0.55,bend*0.4, -bw*0.7,gh*0.55,bend*0.4,
   -bw*0.7,gh*0.55,bend*0.4, bw*0.7,gh*0.55,bend*0.4, 0,gh*0.88,bend*1.25
  ])
  blade.setAttribute('position',new T.BufferAttribute(verts,3))
  blade.rotateY(yaw)
  blade.translate(cx+gx,yBase+by,cz+gz)
  grassParts.push(ensureNonIndexedColored(blade,gCols[i%gCols.length],(_,py)=>0.78+min(0.35,(py-yBase-by)*2.4)))
  blade.dispose()
 }
 const grassGeo=mergeGeometries(grassParts,false)
 for(const p of grassParts)p.dispose()
 grassGeo.computeVertexNormals()
 const grassMat=new T.MeshStandardMaterial({name:'Blanket edge grass',vertexColors:true,roughness:0.84,side:T.DoubleSide})
 grp.add(new T.Mesh(grassGeo,grassMat))

 return {
  group:grp,
  dispose(){geo.dispose();mat.dispose();grassGeo.dispose();grassMat.dispose()}
 }
}

function expEdge(u,v){
 const e=max(abs(u),abs(v))
 return 0.45+0.55*(1-min(1,e*e))
}

// ── 5. Real Woven Wicker Hamper with Checked Cloth Drape, Ribbon & Bow (Parish Box Social) ──
let boxWickerGeoCache
function boxWickerGeo(){
 if(boxWickerGeoCache)return boxWickerGeoCache
 const g=wicker({w:0.20,d:0.145,h:0.20,top:0.43})
 g.userData.shared=true
 boxWickerGeoCache=g
 return g
}

const ginghamCache=new Map()
function ginghamClothMaps(accentHex=0x9c2c28){
 const key=String(accentHex)
 if(ginghamCache.has(key))return ginghamCache.get(key)
 const c=new T.Color(accentHex)
 const r=Math.round(c.r*255),g=Math.round(c.g*255),b=Math.round(c.b*255)
 const map=makeCanvas(256,256,(ctx,w,h)=>{
  // Warm unbleached cream linen base.
  ctx.fillStyle="#efe6d3"
  ctx.fillRect(0,0,w,h)
  // Classic woven gingham checks (half-opacity intersecting warp & weft bands).
  const step=32
  ctx.fillStyle=`rgba(${r},${g},${b},0.46)`
  for(let x=0;x<w;x+=step*2)ctx.fillRect(x,0,step,h)
  for(let y=0;y<h;y+=step*2)ctx.fillRect(0,y,w,step)
  // Subtle woven linen thread texture.
  for(let y=0;y<h;y+=3){
   ctx.fillStyle=y%6===0?"rgba(255,250,240,0.10)":"rgba(30,22,16,0.06)"
   ctx.fillRect(0,y,w,1)
  }
  for(let x=0;x<w;x+=3){
   ctx.fillStyle=x%6===0?"rgba(255,250,240,0.08)":"rgba(30,22,16,0.05)"
   ctx.fillRect(x,0,1,h)
  }
 },{srgb:true,repeat:[2.2,2.2]})
 const out={map}
 ginghamCache.set(key,out)
 return out
}

// Soft pleated gingham cloth tucked inside the wicker rim and hanging gracefully over the side & corner.
function makeHamperClothDrapeGeo(scale=1){
 // Parameterize a single folded cloth corner-napkin:
 // u in [-1..+1] wraps around the front-left corner of the elliptical wicker rim,
 // v in [0..1] starts tucked inside the top (v=0), crests cleanly over the woven rim (v=0.22),
 // and hangs down the outside wall with gentle fabric pleats to a pointed napkin corner (v=1).
 const segU=26,segV=14
 const positions=[],uvs=[],indices=[]
 for(let iv=0;iv<=segV;iv++){
  const v=iv/segV
  for(let iu=0;iu<=segU;iu++){
   const u=(iu/segU)*2-1 // -1..+1
   // Wrap angle around the side/front corner (from left-back side to front-right, leaving bow visible!).
   const ang=0.95+u*1.08 // radians centered near front-left corner (+Z, -X)
   const pleat=v>0.20 ? sin(u*PI*4.5)*(v-0.20)*0.011 : 0
   const flare=v>0.22 ? (v-0.22)*0.018 : 0
   let radX,radZ,y
   if(v<0.22){
    // Tucked smoothly over the top supper contents & cresting the woven rim lip.
    const t=v/0.22
    const rx=0.145+t*0.068
    const rz=0.105+t*0.052
    radX=rx;radZ=rz
    y=0.202+sin(t*PI)*0.016
   }else{
    // Hanging gracefully down the outer wicker wall with a natural triangular napkin point at u=0.
    const t=(v-0.22)/0.78
    const hangLen=(0.135-0.065*u*u)*(1+0.08*sin(u*PI*3))
    radX=0.213+flare+pleat
    radZ=0.157+flare+pleat
    y=0.204-t*hangLen
   }
   positions.push(cos(ang)*radX*scale,y*scale,sin(ang)*radZ*scale)
   uvs.push(iu/segU,v)
  }
 }
 const stride=segU+1
 for(let iv=0;iv<segV;iv++){
  for(let iu=0;iu<segU;iu++){
   const a=iv*stride+iu,b=a+1,c=a+stride,d=c+1
   indices.push(a,c,b,b,c,d)
  }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute("position",new T.Float32BufferAttribute(positions,3))
 geo.setAttribute("uv",new T.Float32BufferAttribute(uvs,2))
 geo.setIndex(indices)
 geo.computeVertexNormals()
 return geo
}

export function makeWovenHamper(ribbonHex=0xb82e2a,{scale=1}={}){
 const grp=new T.Group()
 const wickerMat=new T.MeshStandardMaterial({name:"Woven willow hamper",vertexColors:true,roughness:0.82,metalness:0.02})
 const mesh=new T.Mesh(boxWickerGeo(),wickerMat)
 mesh.scale.setScalar(scale)
 grp.add(mesh)

 // Checked gingham cloth draped neatly over the woven rim and hanging down the side.
 const clothMaps=ginghamClothMaps(ribbonHex)
 const clothMat=new T.MeshStandardMaterial({
  name:"Hamper checked cloth",
  map:clothMaps.map,
  roughness:0.90,
  metalness:0.0,
  side:T.DoubleSide
 })
 const clothGeo=makeHamperClothDrapeGeo(scale)
 const clothMesh=new T.Mesh(clothGeo,clothMat)
 grp.add(clothMesh)

 // Satin ribbon waist-band + twin bow loops + draped tails around the woven basket.
 const ribMat=new T.MeshStandardMaterial({name:"Hamper satin ribbon",color:ribbonHex,roughness:0.46,metalness:0.04,side:T.DoubleSide})
 const rParts=[]
 const band=new T.CylinderGeometry(0.214*scale,0.208*scale,0.036*scale,22,1,true)
 band.scale(1,1,0.75)
 band.translate(0,0.125*scale,0)
 rParts.push(ensureNonIndexedColored(band))
 band.dispose()
 // Bow loops & ribbon tails on the front-right face (+Z) clear of the draped checked cloth.
 for(const side of [-1,1]){
  const loop=new T.TorusGeometry(0.029*scale,0.0085*scale,6,12)
  loop.scale(1.32,0.74,0.52)
  loop.rotateZ(side*0.32)
  loop.translate((0.035+side*0.036)*scale,0.138*scale,0.162*scale)
  rParts.push(ensureNonIndexedColored(loop))
  loop.dispose()
  const tail=new T.PlaneGeometry(0.022*scale,0.092*scale)
  tail.rotateZ(-side*0.24)
  tail.translate((0.035+side*0.026)*scale,0.084*scale,0.164*scale)
  rParts.push(ensureNonIndexedColored(tail))
  tail.dispose()
 }
 const knot=new T.SphereGeometry(0.015*scale,8,8)
 knot.translate(0.035*scale,0.132*scale,0.164*scale)
 rParts.push(ensureNonIndexedColored(knot))
 knot.dispose()
 const ribGeo=mergeGeometries(rParts,false)
 for(const p of rParts)p.dispose()
 const ribMesh=new T.Mesh(ribGeo,ribMat)
 grp.add(ribMesh)

 return {
  group:grp,
  ribbonMat:ribMat,
  clothMat,
  setAccent(hex){
   ribMat.color.setHex(hex)
   const m=ginghamClothMaps(hex)
   if(clothMat.map!==m.map){clothMat.map=m.map;clothMat.needsUpdate=true}
  },
  dispose(){wickerMat.dispose();clothGeo.dispose();clothMat.dispose();ribGeo.dispose();ribMat.dispose()}
 }
}

// ── 5b. Brass Hanging Spring-Balance Scale with Enamel Dial & Live Weight Needle ──
let scaleDialTexCache
function springBalanceDialTexture(){
 if(scaleDialTexCache)return scaleDialTexCache
 scaleDialTexCache=makeCanvas(512,512,(ctx,w,h)=>{
  const cx=w/2,cy=h/2,R=w*0.46
  // Warm aged cream enamel dial face with subtle outer brass shadow ring.
  const bg=ctx.createRadialGradient(cx,cy,R*0.15,cx,cy,R)
  bg.addColorStop(0.00,"#f5eedc")
  bg.addColorStop(0.80,"#e6dbc0")
  bg.addColorStop(0.95,"#c8b58b")
  bg.addColorStop(1.00,"#8d7546")
  ctx.fillStyle=bg
  ctx.beginPath();ctx.arc(cx,cy,R,0,PI*2);ctx.fill()

  // Inner engraved hairline circle & brass-framed outer tick ring.
  ctx.strokeStyle="#2a241b"
  ctx.lineWidth=4
  ctx.beginPath();ctx.arc(cx,cy,R*0.86,0,PI*2);ctx.stroke()
  ctx.lineWidth=2
  ctx.beginPath();ctx.arc(cx,cy,R*0.72,0,PI*2);ctx.stroke()

  // Graduated 0-6 lb ticks spanning 300 degrees clockwise from top (12 o-clock = 0 lb).
  const startA=-PI/2
  const spanA=PI*1.666
  for(let i=0;i<=30;i++){
   const lb=i*0.2
   const a=startA+(lb/6)*spanA
   const major=i%5===0
   const half=!major&&i%2===0
   const rOut=R*0.86
   const rIn=major?R*0.66:half?R*0.74:R*0.78
   ctx.strokeStyle="#201c16"
   ctx.lineWidth=major?6:half?3:2
   ctx.beginPath()
   ctx.moveTo(cx+cos(a)*rIn,cy+sin(a)*rIn)
   ctx.lineTo(cx+cos(a)*rOut,cy+sin(a)*rOut)
   ctx.stroke()
   if(major){
    const num=Math.round(lb)
    const nr=R*0.50
    ctx.fillStyle="#1c1812"
    ctx.font="bold 44px Georgia, serif"
    ctx.textAlign="center"
    ctx.textBaseline="middle"
    ctx.fillText(String(num),cx+cos(a)*nr,cy+sin(a)*nr+2)
   }
  }
  ctx.fillStyle="#4a3d28"
  ctx.font="bold 24px Georgia, serif"
  ctx.textAlign="center"
  ctx.fillText("LBS",cx,cy+R*0.30)
  ctx.font="italic 17px Georgia, serif"
  ctx.fillText("ST. ROCH",cx,cy-R*0.23)
 },{srgb:true})
 return scaleDialTexCache
}

// Authentic dull yellow-brown brass circular hanging spring balance (r = 0.12 m)
// with turned brass bezel, baked-enamel 0-6 lb dial face on front & back, and
// rotating blued-steel weight needles showing the hanging basket's live poundage!
export function makeBrassSpringBalance(){
 const grp=new T.Group()
 const brassMat=makeDullBrassMaterial("Spring-balance dull brass")
 const ironMat=new T.MeshStandardMaterial({name:"Spring-balance iron",color:0x2e3338,roughness:0.42,metalness:0.82})
 const needleMat=new T.MeshStandardMaterial({name:"Spring-balance blued needle",color:0x1b2432,roughness:0.32,metalness:0.85})
 const dialMat=new T.MeshStandardMaterial({
  name:"Spring-balance enamel dial",
  map:springBalanceDialTexture(),
  roughness:0.36,
  metalness:0.04
 })
 const disposables=[brassMat,ironMat,needleMat,dialMat]

 // Brass housing parts: top ring, circular casing drum, front & back turned brass bezels, lower collar.
 const bParts=[]
 const topRing=new T.TorusGeometry(0.028,0.006,8,16)
 topRing.translate(0,-0.026,0)
 bParts.push(ensureNonIndexedColored(topRing))
 topRing.dispose()

 const topNeck=new T.CylinderGeometry(0.015,0.020,0.036,12)
 topNeck.translate(0,-0.064,0)
 bParts.push(ensureNonIndexedColored(topNeck))
 topNeck.dispose()

 const drum=new T.CylinderGeometry(0.122,0.122,0.046,28)
 drum.rotateX(PI/2)
 drum.translate(0,-0.195,0)
 bParts.push(ensureNonIndexedColored(drum))
 drum.dispose()

 for(const side of [-1,1]){
  const bezel=new T.TorusGeometry(0.118,0.012,10,28)
  bezel.translate(0,-0.195,side*0.024)
  bParts.push(ensureNonIndexedColored(bezel))
  bezel.dispose()
 }

 const botCollar=new T.CylinderGeometry(0.022,0.016,0.044,12)
 botCollar.translate(0,-0.330,0)
 bParts.push(ensureNonIndexedColored(botCollar))
 botCollar.dispose()

 const brassGeo=mergeGeometries(bParts,false)
 for(const p of bParts)p.dispose()
 disposables.push(brassGeo)
 grp.add(new T.Mesh(brassGeo,brassMat))

 // Crisp circular enamel dial faces on both front (+Z) and back (-Z).
 const dialGeo=new T.CircleGeometry(0.110,28)
 disposables.push(dialGeo)
 const frontDial=new T.Mesh(dialGeo,dialMat)
 frontDial.position.set(0,-0.195,0.0255)
 const backDial=new T.Mesh(dialGeo,dialMat)
 backDial.position.set(0,-0.195,-0.0255)
 backDial.rotation.y=PI
 grp.add(frontDial,backDial)

 // Rotating blued-steel weight pointer needles (front + back) with brass center cap!
 const needleParts=[]
 const blade=new T.BufferGeometry()
 blade.setAttribute("position",new T.BufferAttribute(new Float32Array([
  -0.0065,-0.022,0,   0.0065,-0.022,0,   0,0.094,0
 ]),3))
 blade.computeVertexNormals()
 needleParts.push(ensureNonIndexedColored(blade))
 blade.dispose()
 const tail=new T.CircleGeometry(0.011,10)
 tail.translate(0,-0.024,0)
 needleParts.push(ensureNonIndexedColored(tail))
 tail.dispose()
 const needleGeo=mergeGeometries(needleParts,false)
 for(const p of needleParts)p.dispose()
 const bossGeo=new T.CylinderGeometry(0.011,0.013,0.008,12)
 bossGeo.rotateX(PI/2)
 disposables.push(needleGeo,bossGeo)

 const frontNeedle=new T.Group()
 frontNeedle.position.set(0,-0.195,0.0305)
 frontNeedle.add(new T.Mesh(needleGeo,needleMat),new T.Mesh(bossGeo,brassMat))

 const backNeedle=new T.Group()
 backNeedle.position.set(0,-0.195,-0.0305)
 backNeedle.rotation.y=PI
 backNeedle.add(new T.Mesh(needleGeo,needleMat),new T.Mesh(bossGeo,brassMat))
 grp.add(frontNeedle,backNeedle)

 // Lower iron draw-rod & forged hook ring holding the hanging wicker hamper handle.
 const iParts=[]
 const rod=new T.CylinderGeometry(0.0065,0.0065,0.135,8)
 rod.translate(0,-0.405,0)
 iParts.push(ensureNonIndexedColored(rod))
 rod.dispose()
 const hook=new T.TorusGeometry(0.025,0.0055,6,14,PI*1.45)
 hook.rotateZ(PI*0.78)
 hook.translate(0,-0.485,0)
 iParts.push(ensureNonIndexedColored(hook))
 hook.dispose()
 const ironGeo=mergeGeometries(iParts,false)
 for(const p of iParts)p.dispose()
 disposables.push(ironGeo)
 grp.add(new T.Mesh(ironGeo,ironMat))

 return {
  group:grp,
  setWeight(lb){
   // 0 lb = top (angle 0), 6 lb = 300 degrees clockwise (-PI*1.666 around +Z).
   const ang=-(max(0,min(6,lb))/6)*(PI*1.666)
   frontNeedle.rotation.z=ang
   backNeedle.rotation.z=ang
  },
  dispose(){for(const d of disposables)d.dispose()}
 }
}

// ── 6. Hand-Frozen Translucent Lake-Ice Lantern (Harrow Cove Promenade) ──
// Nearly colourless grey-blue frozen bucket lake ice with white air-bubble strata,
// smooth uneven melted rim, glossy sculpted frozen drips clinging down the outside,
// and a separate opaque inner tallow candle + bright glowing flame visible RIGHT
// THROUGH the translucent cold ice wall (brightest near the flame, fading cleanly
// to clear cold ice at the rim).
let frostedLanternMapsCache
export function frostedIceLanternMaps(){
 if(frostedLanternMapsCache)return frostedLanternMapsCache
 const R=rng(827)
 const map=makeCanvas(512,512,(ctx,w,h)=>{
  // Canvas y=0 is UV v=1 (cold clear uneven rim), y=h is UV v=0 (thicker frosted base).
  const g=ctx.createLinearGradient(0,0,0,h)
  g.addColorStop(0.00,"#e2ecf2") // cold clear frosty ice lip
  g.addColorStop(0.16,"#bfd0da") // pale near-colourless grey-blue ice
  g.addColorStop(0.48,"#96adb7") // cool lake-ice body with faint greenish slate
  g.addColorStop(0.82,"#748d97") // thicker darker lower ice wall
  g.addColorStop(1.00,"#58717b") // wet cold ice base
  ctx.fillStyle=g
  ctx.fillRect(0,0,w,h)

  // Horizontal trapped white air-bubble bands & elongated freeze-crystal streaks.
  for(const [by,bh,al] of [[0.14,0.04,0.34],[0.38,0.05,0.28],[0.68,0.05,0.30]]){
   for(let i=0;i<160;i++){
    const x=R()*w,y=h*(by+(R()-0.5)*bh*2),rx=1+R()*2.4,ry=3+R()*11
    ctx.fillStyle=`rgba(240,248,252,${al*(0.35+R()*0.8)})`
    ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,PI*2);ctx.fill()
   }
  }
  // Delicate vertical frozen water-drip streaks & crystalline micro-fractures.
  for(let i=0;i<54;i++){
   let x=R()*w,y=h*(0.03+R()*0.65)
   ctx.strokeStyle=`rgba(236,246,252,${0.18+R()*0.24})`
   ctx.lineWidth=0.7+R()*0.9
   ctx.beginPath();ctx.moveTo(x,y)
   for(let s=0;s<3;s++){x+=(R()-0.5)*14;y+=12+R()*28;ctx.lineTo(x,y)}
   ctx.stroke()
  }
 },{srgb:true})

 // Emissive map: pure honey-gold & yellow-white candle scatter right beside the inner flame
 // (never brick red!), fading cleanly to ZERO (#000000 -> cold pale grey-blue ice) across
 // the upper wall, uneven melted rim, and frozen drips (y=0.00..0.24).
 const emissiveMap=makeCanvas(512,512,(ctx,w,h)=>{
  const g=ctx.createLinearGradient(0,0,0,h)
  g.addColorStop(0.00,"#000000") // cold pale ice rim & frozen drips (zero warmth!)
  g.addColorStop(0.22,"#000000") // cold upper wall
  g.addColorStop(0.34,"#4a3208") // soft pale-gold scatter rising toward upper wall
  g.addColorStop(0.47,"#e6b33c") // luminous honey-gold glow beside the flame
  g.addColorStop(0.58,"#fff3b0") // bright warm yellow-white heart level with flame
  g.addColorStop(0.72,"#dba232") // honey-gold lower scatter
  g.addColorStop(0.88,"#5e3d0a") // soft warm base glow
  g.addColorStop(1.00,"#1c1102")
  ctx.fillStyle=g
  ctx.fillRect(0,0,w,h)
  // Vertical frozen melt-drip & trapped bubble refraction streaks through the honey-gold glow.
  for(let i=0;i<150;i++){
   const x=R()*w,y=h*(0.34+R()*0.52),rx=3+R()*11,ry=8+R()*28
   ctx.fillStyle=R()<0.52?"rgba(0,0,0,0.20)":"rgba(255,248,200,0.22)"
   ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,PI*2);ctx.fill()
  }
 },{srgb:true})

 const bumpMap=makeCanvas(512,512,(ctx,w,h)=>{
  ctx.fillStyle="#808080"
  ctx.fillRect(0,0,w,h)
  // Smooth vertical frozen melt-drip ridges & subtle trapped-bubble dimples.
  for(let i=0;i<260;i++){
   const x=R()*w,y=R()*h,rx=2+R()*6,ry=8+R()*32,v=Math.round(92+R()*72)
   ctx.fillStyle=`rgba(${v},${v},${v},0.32)`
   ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,PI*2);ctx.fill()
  }
 },{srgb:false})

 const roughnessMap=makeCanvas(512,512,(ctx,w,h)=>{
  // Glassy wet frozen ice (roughness ~0.18-0.36) with slightly frostier bubble strata.
  ctx.fillStyle="#343434"
  ctx.fillRect(0,0,w,h)
  for(const [by,bh] of [[0.14,0.05],[0.38,0.06],[0.68,0.06]]){
   const fg=ctx.createLinearGradient(0,h*(by-bh),0,h*(by+bh))
   fg.addColorStop(0,"rgba(115,115,115,0)")
   fg.addColorStop(0.5,"rgba(115,115,115,0.55)")
   fg.addColorStop(1,"rgba(115,115,115,0)")
   ctx.fillStyle=fg
   ctx.fillRect(0,h*(by-bh),w,h*bh*2)
  }
 },{srgb:false})

 frostedLanternMapsCache={map,emissiveMap,bumpMap,roughnessMap}
 return frostedLanternMapsCache
}

// Smooth 32-segment hollow hand-frozen bucket lake-ice shell with organic uneven
// melted rim and glossy rounded frozen drip beads clinging down the outside.
// Normals are computed WHILE INDEXED so the ice keeps silky glassy highlights!
let frostedLanternGeoCache
export function frostedIceLanternGeo(){
 if(frostedLanternGeoCache)return frostedLanternGeoCache
 const parts=[]

 // 1. Smooth hollow frozen bucket shell (thicker frosty base, thinner uneven melted rim).
 const pts=[
  new T.Vector2(0.001,0.00),
  new T.Vector2(0.158,0.00),
  new T.Vector2(0.172,0.05),
  new T.Vector2(0.180,0.14),
  new T.Vector2(0.184,0.24),
  new T.Vector2(0.178,0.34),
  new T.Vector2(0.166,0.385),
  new T.Vector2(0.152,0.392), // smooth rounded melted rim crest
  new T.Vector2(0.138,0.372),
  new T.Vector2(0.132,0.26),
  new T.Vector2(0.124,0.13),
  new T.Vector2(0.098,0.068),
  new T.Vector2(0.001,0.062)
 ]
 const shell=new T.LatheGeometry(pts,32)
 const pos=shell.attributes.position,uv=shell.attributes.uv
 const col=new Float32Array(pos.count*3)
 for(let i=0;i<pos.count;i++){
  let x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i)
  const a=Math.atan2(z,x),r=Math.hypot(x,z)
  // Graceful natural uneven melted rim (low warm-air saddle on one side + gentle waves).
  if(y>0.24){
   const u=max(0,min(1,(y-0.24)/0.16))
   const wave=0.024*sin(a*2+0.6)+0.015*cos(a*3-0.8)+0.008*sin(a*5+1.1)
   y+=wave*u*u
  }
  // Subtle organic hand-frozen wall thickness undulation (never faceted spikes).
  const wallBump=1+0.028*sin(a*3+y*7.5)+0.016*cos(a*5-y*5.5)
  pos.setXYZ(i,x*wallBump,y,z*wallBump)
  // Map height cleanly across v = 0.0..1.0 (base v=0, uneven rim v=0.98).
  const v=max(0.01,min(0.99,y/0.415))
  uv.setXY(i,(a/PI+1)*0.5,v)
  const inner=r<0.136&&y>0.06&&y<0.34
  col[i*3]=inner?1.0:0.95;col[i*3+1]=inner?0.98:0.98;col[i*3+2]=inner?0.94:1.0
 }
 shell.setAttribute("color",new T.BufferAttribute(col,3))
 shell.computeVertexNormals() // Smooth curved normals BEFORE toNonIndexed!
 parts.push(ensureNonIndexedColored(shell))
 shell.dispose()

 // 2. Fourteen smooth glossy rounded frozen drip beads hugging the outside rim & upper wall.
 const R=rng(839)
 for(let d=0;d<14;d++){
  const a=d*(PI*2/14)+(R()-0.5)*0.22
  const dripLen=0.055+R()*0.115
  const dripR=0.009+R()*0.007
  const rimWave=0.024*sin(a*2+0.6)+0.015*cos(a*3-0.8)+0.008*sin(a*5+1.1)
  const topY=0.372+rimWave*0.85
  const rOut=0.175*(1+0.028*sin(a*3+topY*7.5)+0.016*cos(a*5-topY*5.5))
  // Rounded glossy icicle teardrop profile (bulbous frozen bead at bottom, blended into rim at top).
  const dPts=[
   new T.Vector2(0.001,0.0),
   new T.Vector2(dripR*0.72,dripLen*0.07),
   new T.Vector2(dripR*0.95,dripLen*0.18),
   new T.Vector2(dripR*0.82,dripLen*0.42),
   new T.Vector2(dripR*0.76,dripLen*0.75),
   new T.Vector2(dripR*0.92,dripLen*0.95),
   new T.Vector2(0.001,dripLen)
  ]
  const drip=new T.LatheGeometry(dPts,10)
  drip.scale(1.0,1.0,0.62) // flattened against the outer ice wall
  drip.rotateY(-a+PI/2)
  drip.translate(cos(a)*rOut,topY-dripLen,sin(a)*rOut)
  drip.computeVertexNormals() // Smooth glassy drip normals BEFORE toNonIndexed!
  const dNon=ensureNonIndexedColored(drip,0xe4f0f6)
  const duv=dNon.attributes.uv
  // Map drips strictly into cold clear upper-ice UV band (v = 0.84..0.96 -> zero orange glow!).
  for(let k=0;k<duv.count;k++)duv.setXY(k,0.5,0.88)
  parts.push(dNon)
  drip.dispose()
 }

 // Do NOT call merged.computeVertexNormals() on non-indexed geometry (would flatten curved ice!).
 const merged=mergeGeometries(parts,false)
 for(const p of parts)p.dispose()
 merged.userData.shared=true
 frostedLanternGeoCache=merged
 return merged
}

// Separate opaque inner ivory tallow candle + wick + bright glowing teardrop flame
// rendered BEFORE the translucent lake-ice shell so the real warm flame shines clearly
// right through the frosted ice wall and is directly visible inside the hollow cavity!
// Soft radial honey-gold snow-glow texture for the warm candlelight pool around each lantern's foot.
let snowGlowTexCache
export function iceLanternSnowGlowTexture(){
 if(snowGlowTexCache)return snowGlowTexCache
 snowGlowTexCache=makeCanvas(256,256,(ctx,w,h)=>{
  const cx=w/2,cy=h/2,r=w/2
  const g=ctx.createRadialGradient(cx,cy,r*0.08,cx,cy,r)
  g.addColorStop(0.00,"rgba(255,222,126,0.72)")
  g.addColorStop(0.28,"rgba(248,196,88,0.48)")
  g.addColorStop(0.62,"rgba(218,154,50,0.18)")
  g.addColorStop(1.00,"rgba(0,0,0,0.00)")
  ctx.fillStyle=g
  ctx.fillRect(0,0,w,h)
 },{srgb:true})
 return snowGlowTexCache
}

let lanternCoreGeoCache
export function iceLanternCoreGeo(){
 if(lanternCoreGeoCache)return lanternCoreGeoCache
 const parts=[]

 // 1. Turned cream tallow candle stub with softly dished melted wax pool on top (y = 0.062..0.172).
 // Designed to be multiplied by HDR material color (~4.2, 3.8, 3.0) so the melted top pool glows
 // bright warm cream-gold from above while the lower wax stays warm shaded ivory (never dark grey!).
 const waxPts=[
  new T.Vector2(0.001,0.062),
  new T.Vector2(0.038,0.062),
  new T.Vector2(0.036,0.118),
  new T.Vector2(0.034,0.162),
  new T.Vector2(0.030,0.172), // soft rounded melted candle rim
  new T.Vector2(0.020,0.165), // concave sunlit melted tallow pool
  new T.Vector2(0.001,0.163)
 ]
 const wax=new T.LatheGeometry(waxPts,16)
 wax.computeVertexNormals()
 const waxNon=ensureNonIndexedColored(wax,0xffffff)
 const wc=waxNon.attributes.color,wp=waxNon.attributes.position
 for(let i=0;i<wp.count;i++){
  const px=wp.getX(i),py=wp.getY(i),pz=wp.getZ(i)
  const rad=Math.hypot(px,pz)
  const u=max(0,min(1,(py-0.062)/0.110))
  // Bright translucent golden-ivory top pool right beneath the flame (especially near wick!)
  const topPool=py>0.156?(1-min(1,rad/0.036))*0.34+0.18:0
  const r=min(0.88,0.18+0.34*u*u+topPool)
  const g=min(0.80,0.14+0.29*u*u+topPool*0.88)
  const b=min(0.58,0.09+0.18*u*u+topPool*0.58)
  wc.setXYZ(i,r,g,b)
 }
 parts.push(waxNon)
 wax.dispose()

 // 2. Tiny charred cotton wick rising cleanly from the melted tallow pool.
 const wick=new T.CylinderGeometry(0.0026,0.0032,0.015,6)
 wick.translate(0,0.170,0)
 wick.computeVertexNormals()
 parts.push(ensureNonIndexedColored(wick,0x140d08))
 wick.dispose()

 // 3. Sculpted glowing candle flame teardrop (y = 0.172..0.304, radius 0.031 m): clearly visible
 // both from above and through the frosted ice wall, HDR bright yellow-white at the heart!
 const flPts=[
  new T.Vector2(0.001,0.172),
  new T.Vector2(0.018,0.184),
  new T.Vector2(0.031,0.212),
  new T.Vector2(0.027,0.248),
  new T.Vector2(0.014,0.282),
  new T.Vector2(0.001,0.304)
 ]
 const flame=new T.LatheGeometry(flPts,16)
 flame.computeVertexNormals()
 const flNon=ensureNonIndexedColored(flame,0xffffff)
 const fc=flNon.attributes.color,fp=flNon.attributes.position
 for(let i=0;i<fp.count;i++){
  const u=max(0,min(1,(fp.getY(i)-0.172)/0.132))
  // Incandescent bright yellow-white core -> luminous honey-gold upper flame (never dark or red!).
  const r=1.0
  const g=u<0.65 ? 0.99-u*0.08 : max(0.76, 0.94-(u-0.65)*0.52)
  const b=u<0.55 ? 0.92-u*0.26 : max(0.32, 0.78-(u-0.55)*1.02)
  fc.setXYZ(i,r,g,b)
 }
 parts.push(flNon)
 flame.dispose()

 const merged=mergeGeometries(parts,false)
 for(const p of parts)p.dispose()
 merged.userData.shared=true
 lanternCoreGeoCache=merged
 return merged
}
