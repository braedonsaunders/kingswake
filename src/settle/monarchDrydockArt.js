// The S.S. Monarch Drydock & Bell-Foundry Barge (Lower French River Narrows, -18200, 19600).
// Pass 1 in full colour: U-shaped floating timber-crib drydock with hinged stern caisson gate,
// red-oxide scaffolding, twin boarding gangplanks, half-rebuilt listing side-wheeler S.S. Monarch
// (painted port paddle-box + exposed half-planked starboard wheel + 11.8 m twin-stripe funnel +
// open pilothouse & brass engine telegraph), glowing starboard firebrick charcoal bell-foundry
// (pumping twin leather bellows, swinging crucible derrick with live molten-bronze pour stream
// & ember sparks, green-sand bell mould, cracked 1879 bell vs fresh bronze bell gallows), live
// port caisson bilge pump, 4 shared-throng shipyard workers, delicate daytime/dusk lantern halos,
// real WebGPU firelight/lamps, and dusk-cooled lacy Ice-Hut wave foam.
import * as T from 'three/webgpu'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {registerProp} from './registry.js'
import {onKitClose} from '../wonders/stopArt.js'
import {seeded} from '../../shared/rules.js'
import {outfit} from '../wardrobe.js'
import {women} from '../throng.js'

const PI=Math.PI,sinM=Math.sin,cosM=Math.cos,atan2=Math.atan2,min=Math.min,maxM=Math.max

function makeCanvas(w,h,draw){
 if(typeof document==='undefined')return null
 const c=document.createElement('canvas')
 c.width=w;c.height=h
 draw(c.getContext('2d'),w,h)
 const tex=new T.CanvasTexture(c)
 tex.colorSpace=T.SRGBColorSpace
 tex.wrapS=tex.wrapT=T.RepeatWrapping
 tex.needsUpdate=true
 return tex
}

function makePlankTex(base,seam,grain,count=10){
 return makeCanvas(256,256,(ctx,w,h)=>{
  ctx.fillStyle=base
  ctx.fillRect(0,0,w,h)
  const step=h/count
  for(let i=0;i<count;i++){
   const y=i*step
   ctx.fillStyle=i%2?'rgba(255,255,255,0.04)':'rgba(0,0,0,0.06)'
   ctx.fillRect(0,y,w,step)
   ctx.fillStyle=grain
   for(let k=0;k<5;k++){
    ctx.fillRect(0,y+3+((i*17+k*13)%Math.max(4,Math.floor(step-5))),w,1.4)
   }
   ctx.fillStyle=seam
   ctx.fillRect(0,y,w,2)
   const bx=((i*83+41)%210)+22
   ctx.fillRect(bx,y,2,step)
   ctx.fillStyle='rgba(20,16,12,0.55)'
   ctx.fillRect(bx-5,y+step*.26,2.5,2.5)
   ctx.fillRect(bx+4,y+step*.70,2.5,2.5)
  }
 })
}

// Tarred heavy drydock crib timbers with waterline pitch band & green river algae skirt
function makeDrydockHullTex(){
 return makeCanvas(256,256,(ctx,w,h)=>{
  const g=ctx.createLinearGradient(0,0,0,h)
  g.addColorStop(0,'#5c4530')
  g.addColorStop(.30,'#423122')
  g.addColorStop(.52,'#24201c')
  g.addColorStop(.82,'#191715')
  g.addColorStop(1,'#182518')
  ctx.fillStyle=g
  ctx.fillRect(0,0,w,h)
  for(let i=0;i<11;i++){
   const y=i*(h/11)
   ctx.fillStyle='rgba(0,0,0,0.48)'
   ctx.fillRect(0,y,w,2.3)
   ctx.fillStyle='rgba(255,240,210,0.04)'
   ctx.fillRect(0,y+2.5,w,1.2)
  }
  for(let i=0;i<24;i++){
   ctx.fillStyle='rgba(44,78,40,0.36)'
   ctx.fillRect((i*43)%w,h*.74+(i%5)*4,18+(i%4)*8,24)
  }
 })
}

// Rusted red-oxide iron primer & patched riveted iron plates of the salvaged S.S. Monarch!
function makeMonarchHullTex(){
 return makeCanvas(256,256,(ctx,w,h)=>{
  const rng=seeded(1884)
  const g=ctx.createLinearGradient(0,0,0,h)
  g.addColorStop(0,'#303236')
  g.addColorStop(.28,'#49352c')
  g.addColorStop(.50,'#8d3724')
  g.addColorStop(.86,'#7a2b1c')
  g.addColorStop(1,'#4d2218')
  ctx.fillStyle=g
  ctx.fillRect(0,0,w,h)
  // Horizontal iron hull plate strakes & rivet rows
  for(let i=0;i<8;i++){
   const y=i*(h/8)
   ctx.fillStyle='rgba(12,10,10,0.45)'
   ctx.fillRect(0,y,w,2)
   ctx.fillStyle='rgba(220,145,105,0.16)'
   for(let rx=6;rx<w;rx+=14)ctx.fillRect(rx,y+5,2.4,2.4)
  }
  // Comical mismatched bolted repair patches in raw iron, fresh red-lead, and sheet copper!
  const patches=[
   [24,108,58,42,'#a84128'],
   [118,142,64,46,'#525860'],
   [182,88,52,38,'#b56638'],
   [58,186,70,40,'#9c3a22']
  ]
  for(const [px,py,pw,ph,col] of patches){
   ctx.fillStyle=col
   ctx.fillRect(px,py,pw,ph)
   ctx.strokeStyle='rgba(16,12,10,0.72)'
   ctx.lineWidth=2.5
   ctx.strokeRect(px,py,pw,ph)
   ctx.fillStyle='rgba(235,205,170,0.55)'
   for(let k=6;k<pw-4;k+=10){
    ctx.fillRect(px+k,py+4,2.2,2.2)
    ctx.fillRect(px+k,py+ph-6,2.2,2.2)
   }
  }
  // Rust streaks & river-mud smears
  for(let i=0;i<42;i++){
   ctx.fillStyle=i%2?'rgba(98,38,16,0.28)':'rgba(26,22,18,0.24)'
   ctx.fillRect(rng()*w,rng()*h,3+rng()*4,18+rng()*34)
  }
 })
}

// Painted 1880s side-wheeler paddlewheel housing: burgundy & cream sunburst with S.S. MONARCH gold script!
function makePaddleBoxTex(){
 const tex=makeCanvas(512,256,(ctx,w,h)=>{
  ctx.fillStyle='#7b2422'
  ctx.fillRect(0,0,w,h)
  // Decorative burgundy & cream radial louver sunburst filling the full semicircle
  const cx=w*.5,cy=h*.98,R=h*.94
  for(let i=0;i<18;i++){
   const a0=PI+(i/18)*PI,a1=PI+((i+1)/18)*PI
   ctx.fillStyle=i%2===0?'#7b2422':'#e4d3aa'
   ctx.beginPath()
   ctx.moveTo(cx,cy)
   ctx.arc(cx,cy,R,a0,a1)
   ctx.closePath()
   ctx.fill()
  }
  // Outer arched dark timber & gold trim rings
  ctx.strokeStyle='#261712'
  ctx.lineWidth=12
  ctx.beginPath();ctx.arc(cx,cy,R,PI,PI*2);ctx.stroke()
  ctx.strokeStyle='#e4b84e'
  ctx.lineWidth=7
  ctx.beginPath();ctx.arc(cx,cy,R*.88,PI,PI*2);ctx.stroke()
  // Crisp dark-and-gold S.S. MONARCH nameplate seated cleanly inside the lower chord!
  ctx.fillStyle='#221915'
  ctx.fillRect(w*.15,h*.62,w*.70,h*.28)
  ctx.strokeStyle='#e6bc54'
  ctx.lineWidth=4
  ctx.strokeRect(w*.165,h*.64,w*.67,h*.24)
  ctx.fillStyle='#fae090'
  ctx.textAlign='center'
  ctx.textBaseline='middle'
  ctx.font='bold 36px Georgia, serif'
  ctx.fillText('S.S. MONARCH',w*.5,h*.76)
  // Subtle weathered salt & soot patina
  const rng=seeded(411)
  for(let i=0;i<90;i++){
   ctx.fillStyle='rgba(40,32,24,0.12)'
   ctx.fillRect(rng()*w,rng()*h,4+rng()*10,2+rng()*5)
  }
 })
 if(tex)tex.wrapS=tex.wrapT=T.ClampToEdgeWrapping
 return tex
}

// Soot-blackened terracotta firebrick masonry for the charcoal bell-foundry cupola
function makeFirebrickTex(){
 return makeCanvas(256,256,(ctx,w,h)=>{
  const rng=seeded(613)
  ctx.fillStyle='#5c2f22'
  ctx.fillRect(0,0,w,h)
  const rows=12,rh=h/rows,bw=44
  for(let r=0;r<rows;r++){
   const off=(r%2)*(bw*.5)
   for(let x=-bw;x<w+bw;x+=bw){
    const tone=rng()
    ctx.fillStyle=tone<.33?'#6e3828':tone<.66?'#50281e':'#7c412c'
    ctx.fillRect(x+off+2,r*rh+2,bw-4,rh-4)
   }
  }
  // Charcoal soot gradient darkening toward the top chimney collar
  const g=ctx.createLinearGradient(0,0,0,h)
  g.addColorStop(0,'rgba(12,10,10,0.68)')
  g.addColorStop(.55,'rgba(22,16,14,0.22)')
  g.addColorStop(1,'rgba(255,110,30,0.12)')
  ctx.fillStyle=g
  ctx.fillRect(0,0,w,h)
 })
}

// Blazing charcoal ember & molten bronze texture
function makeEmberTex(){
 return makeCanvas(128,128,(ctx,w,h)=>{
  const rng=seeded(709)
  const g=ctx.createRadialGradient(w*.5,h*.5,4,w*.5,h*.5,w*.55)
  g.addColorStop(0,'#fff6c4')
  g.addColorStop(.38,'#ff9624')
  g.addColorStop(.75,'#c8340c')
  g.addColorStop(1,'#3a1208')
  ctx.fillStyle=g
  ctx.fillRect(0,0,w,h)
  for(let i=0;i<36;i++){
   ctx.fillStyle=i%2?'rgba(255,236,156,0.48)':'rgba(46,16,8,0.44)'
   ctx.beginPath();ctx.arc(rng()*w,rng()*h,4+rng()*8,0,PI*2);ctx.fill()
  }
 })
}

// Cast bronze fog-bell texture (cracked old 1879 bell vs gleaming fresh casting!)
function makeBellTex(cracked=false){
 return makeCanvas(256,256,(ctx,w,h)=>{
  const g=ctx.createLinearGradient(0,0,0,h)
  if(cracked){
   g.addColorStop(0,'#5d563c')
   g.addColorStop(.5,'#877344')
   g.addColorStop(1,'#4d5a46')
  }else{
   g.addColorStop(0,'#d4a240')
   g.addColorStop(.45,'#f4ca68')
   g.addColorStop(1,'#b57f2c')
  }
  ctx.fillStyle=g
  ctx.fillRect(0,0,w,h)
  // Cast rim mould bands
  ctx.fillStyle='rgba(255,244,200,0.22)'
  ctx.fillRect(0,h*.22,w,6)
  ctx.fillRect(0,h*.78,w,8)
  if(cracked){
   // Unmistakable jagged dark crack split down the 1879 bell!
   ctx.strokeStyle='#14100c'
   ctx.lineWidth=7
   ctx.beginPath()
   ctx.moveTo(w*.48,h*.98)
   ctx.lineTo(w*.52,h*.76)
   ctx.lineTo(w*.45,h*.56)
   ctx.lineTo(w*.53,h*.38)
   ctx.lineTo(w*.49,h*.22)
   ctx.stroke()
   ctx.strokeStyle='rgba(218,195,120,0.40)'
   ctx.lineWidth=2
   ctx.stroke()
  }
 })
}

// Clean well-bordered painted dockyard signboard (zero text clipping!)
function makeDrydockSignTex(){
 const tex=makeCanvas(512,256,(ctx,w,h)=>{
  ctx.fillStyle='#241c15'
  ctx.fillRect(0,0,w,h)
  ctx.strokeStyle='#d4b882'
  ctx.lineWidth=6
  ctx.strokeRect(20,20,w-40,h-40)
  ctx.textAlign='center'
  ctx.textBaseline='middle'
  ctx.fillStyle='#f6ecd6'
  ctx.font='bold 25px Georgia, serif'
  ctx.fillText('S.S. MONARCH DRYDOCK',w*.5,74)
  ctx.fillStyle='#f0b440'
  ctx.font='bold 20px Georgia, serif'
  ctx.fillText('SIXTH SUMMER OF REPAIRS',w*.5,134)
  ctx.fillStyle='#d4c4a6'
  ctx.font='italic 17px Georgia, serif'
  ctx.fillText('(DO NOT LEAN ON STARBOARD)',w*.5,190)
 })
 if(tex)tex.wrapS=tex.wrapT=T.ClampToEdgeWrapping
 return tex
}

function makeWaterArcTex(){
 const tex=makeCanvas(128,256,(ctx,w,h)=>{
  ctx.clearRect(0,0,w,h)
  const g=ctx.createLinearGradient(0,0,w,0)
  g.addColorStop(0,'rgba(210,238,248,0.18)')
  g.addColorStop(.5,'rgba(244,252,255,0.82)')
  g.addColorStop(1,'rgba(210,238,248,0.18)')
  ctx.fillStyle=g
  ctx.fillRect(0,0,w,h)
  const rng=seeded(919)
  for(let i=0;i<44;i++){
   ctx.fillStyle=i%2?'rgba(255,255,255,0.52)':'rgba(175,218,236,0.34)'
   ctx.fillRect(rng()*w,rng()*h,4+rng()*10,24+rng()*46)
  }
 })
 if(tex){tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(1,2.5)}
 return tex
}

function makeCabinClapTex(){
 return makeCanvas(256,256,(ctx,w,h)=>{
  ctx.fillStyle='#e5dcc4'
  ctx.fillRect(0,0,w,h)
  for(let i=0;i<14;i++){
   const y=i*(h/14)
   ctx.fillStyle='rgba(255,255,255,0.14)'
   ctx.fillRect(0,y+2,w,3)
   ctx.fillStyle='rgba(54,44,32,0.34)'
   ctx.fillRect(0,y,w,2.5)
  }
 })
}

function makePennantTex(){
 const tex=makeCanvas(256,128,(ctx,w,h)=>{
  ctx.fillStyle='#9c2b22'
  ctx.fillRect(0,0,w,h)
  ctx.fillStyle='#efe4c8'
  ctx.fillRect(0,h*.34,w,h*.32)
  ctx.fillStyle='#243648'
  ctx.fillRect(0,0,w*.32,h)
  ctx.fillStyle='#f0c452'
  ctx.beginPath();ctx.arc(w*.16,h*.5,20,0,PI*2);ctx.fill()
 })
 if(tex)tex.wrapS=tex.wrapT=T.ClampToEdgeWrapping
 return tex
}

// Exact Ice-Hut Hamlet soft lacy broken wave-foam texture (feathered edges, zero solid blobs!)
function makeFoamTex(seed=73){
 const tex=makeCanvas(256,256,(ctx,w,h)=>{
  ctx.clearRect(0,0,w,h)
  const rng=seeded(seed)
  for(let i=0;i<62;i++){
   const ang=rng()*PI*2
   const dist=w*(.10+rng()*.33)
   const cx=w*.5+cosM(ang)*dist
   const cy=h*.5+sinM(ang)*dist
   const rad=w*(.032+rng()*.072)
   const g=ctx.createRadialGradient(cx,cy,0,cx,cy,rad)
   const peak=.14+rng()*.24
   g.addColorStop(0,'rgba(244,250,255,'+peak.toFixed(2)+')')
   g.addColorStop(.45,'rgba(226,240,250,'+(peak*.38).toFixed(2)+')')
   g.addColorStop(1,'rgba(220,238,248,0)')
   ctx.fillStyle=g
   ctx.beginPath();ctx.arc(cx,cy,rad,0,PI*2);ctx.fill()
  }
  for(let i=0;i<24;i++){
   const ang=rng()*PI*2
   const dist=w*(.12+rng()*.29)
   const cx=w*.5+cosM(ang)*dist
   const cy=h*.5+sinM(ang)*dist
   ctx.save()
   ctx.translate(cx,cy)
   ctx.rotate(ang+PI*.5+(rng()-.5)*.7)
   const lw=w*(.07+rng()*.11),lh=w*(.012+rng()*.018)
   const g=ctx.createRadialGradient(0,0,0,0,0,lw*.55)
   g.addColorStop(0,'rgba(248,252,255,0.34)')
   g.addColorStop(.55,'rgba(232,244,252,0.10)')
   g.addColorStop(1,'rgba(225,240,248,0)')
   ctx.fillStyle=g
   ctx.scale(1,lh/lw)
   ctx.beginPath();ctx.arc(0,0,lw*.55,0,PI*2);ctx.fill()
   ctx.restore()
  }
 })
 if(tex)tex.wrapS=tex.wrapT=T.ClampToEdgeWrapping
 return tex
}

function makeHaloTex(){
 const tex=makeCanvas(128,128,(ctx,w,h)=>{
  const g=ctx.createRadialGradient(w*.5,h*.5,0,w*.5,h*.5,w*.5)
  g.addColorStop(0,'rgba(255,246,204,0.88)')
  g.addColorStop(.26,'rgba(255,198,108,0.36)')
  g.addColorStop(.58,'rgba(255,146,54,0.09)')
  g.addColorStop(1,'rgba(255,120,32,0)')
  ctx.fillStyle=g
  ctx.fillRect(0,0,w,h)
 })
 if(tex)tex.wrapS=tex.wrapT=T.ClampToEdgeWrapping
 return tex
}

function makeSmokeTex(){
 const tex=makeCanvas(128,128,(ctx,w,h)=>{
  const g=ctx.createRadialGradient(w*.5,h*.5,4,w*.5,h*.5,w*.48)
  g.addColorStop(0,'rgba(236,232,226,0.58)')
  g.addColorStop(.5,'rgba(216,214,208,0.22)')
  g.addColorStop(1,'rgba(200,200,198,0)')
  ctx.fillStyle=g
  ctx.fillRect(0,0,w,h)
 })
 if(tex)tex.wrapS=tex.wrapT=T.ClampToEdgeWrapping
 return tex
}

function makeSparkTex(){
 const tex=makeCanvas(64,64,(ctx,w,h)=>{
  const g=ctx.createRadialGradient(w*.5,h*.5,0,w*.5,h*.5,w*.5)
  g.addColorStop(0,'rgba(255,252,214,1.0)')
  g.addColorStop(.35,'rgba(255,176,56,0.78)')
  g.addColorStop(1,'rgba(255,90,16,0)')
  ctx.fillStyle=g
  ctx.fillRect(0,0,w,h)
 })
 if(tex)tex.wrapS=tex.wrapT=T.ClampToEdgeWrapping
 return tex
}

// Geometry helpers
function normalizeGeo(raw){
 const g=raw.index?raw.toNonIndexed():raw
 if(!g.attributes.normal)g.computeVertexNormals()
 if(!g.attributes.uv){
  const n=g.attributes.position.count
  g.setAttribute('uv',new T.BufferAttribute(new Float32Array(n*2),2))
 }
 const keep=new Set(['position','normal','uv'])
 for(const k of Object.keys(g.attributes))if(!keep.has(k))g.deleteAttribute(k)
 return g
}

function pushBox(list,w,h,d,x,y,z,rx=0,ry=0,rz=0){
 const g=new T.BoxGeometry(w,h,d)
 if(rx)g.rotateX(rx);if(ry)g.rotateY(ry);if(rz)g.rotateZ(rz)
 g.translate(x,y,z)
 list.push(normalizeGeo(g))
}

function pushDeckBox(list,w,h,d,x,y,z,alongX=false){
 const g=new T.BoxGeometry(w,h,d)
 const pos=g.attributes.position,u=g.attributes.uv
 for(let i=0;i<pos.count;i++){
  const px=pos.getX(i),pz=pos.getZ(i)
  u.setXY(i,(alongX?pz:px)*.34,(alongX?px:pz)*.34)
 }
 g.translate(x,y,z)
 list.push(normalizeGeo(g))
}

function pushCyl(list,rt,rb,h,seg,x,y,z,rx=0,ry=0,rz=0){
 const g=new T.CylinderGeometry(rt,rb,h,seg)
 if(rx)g.rotateX(rx);if(ry)g.rotateY(ry);if(rz)g.rotateZ(rz)
 g.translate(x,y,z)
 list.push(normalizeGeo(g))
}

function pushCone(list,r,h,seg,x,y,z,rx=0,ry=0,rz=0){
 const g=new T.ConeGeometry(r,h,seg)
 if(rx)g.rotateX(rx);if(ry)g.rotateY(ry);if(rz)g.rotateZ(rz)
 g.translate(x,y,z)
 list.push(normalizeGeo(g))
}

function pushSphere(list,r,ws,hs,x,y,z,sx=1,sy=1,sz=1){
 const g=new T.SphereGeometry(r,ws,hs)
 g.scale(sx,sy,sz)
 g.translate(x,y,z)
 list.push(normalizeGeo(g))
}

function pushBeam(list,a,b,r1,r2=r1,seg=7){
 const vA=new T.Vector3(...a),vB=new T.Vector3(...b)
 const dir=vB.clone().sub(vA)
 const len=dir.length()
 if(len<1e-4)return
 const g=new T.CylinderGeometry(r2,r1,len,seg)
 const q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),dir.normalize())
 g.applyQuaternion(q)
 g.translate((a[0]+b[0])*.5,(a[1]+b[1])*.5,(a[2]+b[2])*.5)
 list.push(normalizeGeo(g))
}

function finishParts(list,mat,disposables,cast=true){
 if(!list.length)return null
 const merged=mergeGeometries(list,false)
 for(const g of list)g.dispose()
 disposables.push(merged)
 const mesh=new T.Mesh(merged,mat)
 mesh.castShadow=cast
 mesh.receiveShadow=true
 return mesh
}

// Builds a true lathed bronze river fog-bell with flare rim, waist, crown loop & inner clapper!
function buildBellMesh(matBronze,matIron,disposables,scale=1){
 const pts=[
  new T.Vector2(.01,.58),
  new T.Vector2(.15,.54),
  new T.Vector2(.21,.44),
  new T.Vector2(.24,.28),
  new T.Vector2(.30,.12),
  new T.Vector2(.40,.02),
  new T.Vector2(.37,0),
  new T.Vector2(.27,.10),
  new T.Vector2(.19,.42),
  new T.Vector2(.01,.48)
 ]
 const g=new T.LatheGeometry(pts,18)
 g.scale(scale,scale,scale)
 g.translate(0,-.58*scale,0)
 disposables.push(g)
 const grp=new T.Group()
 const m=new T.Mesh(g,matBronze)
 m.castShadow=true
 grp.add(m)
 const clapper=new T.Mesh(new T.SphereGeometry(.07*scale,8,6),matIron)
 disposables.push(clapper.geometry)
 clapper.position.set(0,-.56*scale,0)
 grp.add(clapper)
 return grp
}

function buildMonarchDrydock(kit){
 const host=new T.Group()
 host.name='monarch-drydock'
 kit.root.add(host)
 const disposables=[]
 const track=x=>{disposables.push(x);return x}

 // Procedural textures
 const deckTex=track(makePlankTex('#8a6e4d','#3c2c1d','rgba(44,30,18,0.22)',10))
 const darkWoodTex=track(makePlankTex('#483828','#1e1610','rgba(18,12,8,0.32)',8))
 const dockHullTex=track(makeDrydockHullTex())
 const monarchHullTex=track(makeMonarchHullTex())
 const paddleBoxTex=track(makePaddleBoxTex())
 const firebrickTex=track(makeFirebrickTex())
 const emberTex=track(makeEmberTex())
 const bellCrackedTex=track(makeBellTex(true))
 const bellFreshTex=track(makeBellTex(false))
 const signTex=track(makeDrydockSignTex())
 const cabinTex=track(makeCabinClapTex())
 const pennantTex=track(makePennantTex())
 const foamTexA=track(makeFoamTex(73))
 const foamTexB=track(makeFoamTex(197))
 const haloTex=track(makeHaloTex())
 const smokeTex=track(makeSmokeTex())
 const sparkTex=track(makeSparkTex())

 // Materials
 const matDeck=track(new T.MeshStandardMaterial({map:deckTex,roughness:.86,metalness:.03}))
 const matDarkWood=track(new T.MeshStandardMaterial({map:darkWoodTex,roughness:.90,metalness:.04}))
 const matDockHull=track(new T.MeshStandardMaterial({map:dockHullTex,roughness:.85,metalness:.05}))
 const matMonarchHull=track(new T.MeshStandardMaterial({map:monarchHullTex,roughness:.74,metalness:.36}))
 const matPaddleBox=track(new T.MeshStandardMaterial({map:paddleBoxTex,roughness:.78,metalness:.04,side:T.DoubleSide}))
 const matFirebrick=track(new T.MeshStandardMaterial({map:firebrickTex,roughness:.92,metalness:.05}))
 const matEmber=track(new T.MeshStandardMaterial({
  map:emberTex,color:0xffb844,emissive:0xff6a12,emissiveMap:emberTex,emissiveIntensity:1.55,roughness:.45,metalness:0
 }))
 const matMolten=track(new T.MeshBasicMaterial({color:0xffc248,transparent:true,opacity:.92}))
 const matIronRed=track(new T.MeshStandardMaterial({color:0x9e3222,roughness:.66,metalness:.18}))
 const matOchre=track(new T.MeshStandardMaterial({color:0xd19b38,roughness:.76,metalness:.06}))
 const matBurgundy=track(new T.MeshStandardMaterial({color:0x6d2220,roughness:.78,metalness:.06}))
 const matCabin=track(new T.MeshStandardMaterial({map:cabinTex,roughness:.84,metalness:.02}))
 const matTrimGreen=track(new T.MeshStandardMaterial({color:0x2b5040,roughness:.78,metalness:.04}))
 const matBrass=track(new T.MeshStandardMaterial({color:0xdca942,roughness:.28,metalness:.86}))
 const matCopper=track(new T.MeshStandardMaterial({color:0xc4693a,roughness:.36,metalness:.78}))
 const matIron=track(new T.MeshStandardMaterial({color:0x272a2e,roughness:.58,metalness:.68}))
 const matLeather=track(new T.MeshStandardMaterial({color:0x5e341e,roughness:.86,metalness:.04}))
 const matRope=track(new T.MeshStandardMaterial({color:0xa88f64,roughness:.92,metalness:.02}))
 const matSand=track(new T.MeshStandardMaterial({color:0x5c5746,roughness:.96,metalness:.01}))
 const matCoal=track(new T.MeshStandardMaterial({color:0x1b1c1f,roughness:.88,metalness:.12}))
 const matBellCracked=track(new T.MeshStandardMaterial({map:bellCrackedTex,roughness:.46,metalness:.72,side:T.DoubleSide}))
 const matBellFresh=track(new T.MeshStandardMaterial({map:bellFreshTex,roughness:.24,metalness:.88,side:T.DoubleSide}))
 const matSign=track(new T.MeshStandardMaterial({map:signTex,roughness:.82,metalness:.02}))
 const matPennant=track(new T.MeshStandardMaterial({map:pennantTex,roughness:.82,metalness:.02,side:T.DoubleSide}))
 const waterArcTex=track(makeWaterArcTex())
 const matSplash=track(new T.MeshBasicMaterial({map:waterArcTex,color:0xe8f6fb,transparent:true,opacity:.76,depthWrite:false}))
 const matFoamA=track(new T.MeshBasicMaterial({map:foamTexA,color:0xf2f7fc,transparent:true,opacity:.40,depthWrite:false,side:T.DoubleSide}))
 const matFoamB=track(new T.MeshBasicMaterial({map:foamTexB,color:0xecf4fa,transparent:true,opacity:.34,depthWrite:false,side:T.DoubleSide}))

 // Static geometry buckets
 const gDeck=[],gDark=[],gDockHull=[],gMonarch=[],gRed=[],gOchre=[],gBurg=[],gCabin=[],gGreen=[]
 const gBrass=[],gCopper=[],gIron=[],gLeather=[],gRope=[],gBrick=[],gSand=[],gCoal=[]

 // ── 1. U-SHAPED FLOATING TIMBER-CRIB DRYDOCK PONTOON & STERN CAISSON GATE ──
 // Exact alignment with site.decks (local y = 0 => world y = +0.72; stern wharf y = -0.32 => world y = +0.40)
 // Port Wing-Wall (x: -6.6..-4.0, z: -10.0..+9.6)
 pushDeckBox(gDeck,2.6,.18,19.6,-5.3,-.09,-.2,false)
 pushBox(gDockHull,2.56,1.38,19.5,-5.3,-.85,-.2)
 // Starboard Foundry Wing-Wall (x: +3.8..+7.2, z: -10.0..+9.6)
 pushDeckBox(gDeck,3.4,.18,19.6,5.5,-.09,-.2,false)
 pushBox(gDockHull,3.36,1.38,19.5,5.5,-.85,-.2)
 // Bow Cross-Bulkhead Timber Bridge (x: -6.9..+6.9, z: -10.6..-8.4)
 pushDeckBox(gDeck,13.8,.18,2.2,0,-.09,-9.5,true)
 pushBox(gDockHull,13.7,1.38,2.16,0,-.85,-9.5)
 // Stern Hinged Iron-Strapped Caisson Gate (x: -6.3..+6.3, z: +8.4..+10.2)
 pushDeckBox(gDeck,12.6,.18,1.8,0,-.09,9.3,true)
 pushBox(gDark,8.0,1.42,1.15,0,-.84,9.3)
 for(const gx of [-3.6,-1.8,0,1.8,3.6]){
  pushBox(gIron,.14,1.46,1.22,gx,-.82,9.3)
 }
 // Twin brass caisson sluice-valve handwheels flanking the stern gate walk!
 for(const sx of [-3.4,3.4]){
  pushCyl(gIron,.05,.06,.75,7,sx,.36,8.65)
  pushCyl(gBrass,.28,.28,.05,12,sx,.76,8.65)
  pushCyl(gIron,.08,.08,.08,8,sx,.76,8.65)
 }
 // Submerged/pumped drydock basin floor (local y = -0.64 => world y = +0.08, strictly dry above water!)
 pushDeckBox(gDark,8.0,.18,17.0,0,-.72,0,false)
 // Heavy oak keel-blocks running down the basin centreline supporting the S.S. Monarch!
 for(let kz=-6.2;kz<=5.4;kz+=1.65){
  pushBox(gDark,1.35,.52,.42,0,-.38,kz)
  pushBox(gOchre,1.05,.18,.34,0,-.04,kz)
 }

 // Outer heavy rubbing fenders, vermilion rubbing-strake & yellow-ochre cap-rail
 for(const [fx,fw] of [[-6.64,-1],[7.24,1]]){
  pushBox(gRed,.16,.18,20.2,fx,-.14,-.2)
  pushBox(gOchre,.12,.12,19.8,fx,.08,-.2)
  for(let fz=-9.4;fz<=9.0;fz+=2.3){
   pushBox(gDark,.20,1.48,.22,fx,-.72,fz)
  }
 }
 pushBox(gRed,14.1,.18,.18,0,-.14,-10.64)
 pushBox(gOchre,13.9,.12,.14,0,.08,-10.60)
 // Stern Skiff-Boarding Wharf (x: -3.1..+3.1, z: +9.9..+12.9, local y = -0.32 => world y = +0.40)
 pushDeckBox(gDeck,6.2,.18,3.0,0,-.41,11.4,false)
 pushBox(gDockHull,6.1,.82,2.95,0,-.90,11.4)
 pushBox(gRed,6.3,.14,.16,0,-.40,12.92)
 for(const sx of [-1,1]){
  pushBox(gRed,.16,.14,3.0,sx*3.14,-.40,11.4)
  for(const bz of [10.4,12.4]){
   pushCyl(gDark,.12,.14,.52,8,sx*2.75,-.08,bz)
   pushCyl(gRope,.18,.18,.10,9,sx*2.75,-.24,bz)
  }
 }
 // Wide low oak step bridging stern wharf (-0.32) up onto caisson crossing (0.0)
 pushDeckBox(gDeck,3.8,.16,.72,0,-.24,10.12,true)

 // Outer safety stanchions & double hemp hawser rails (leaving boarding & gangplank openings!)
 const railSegs=[
  [[-6.45,-10.35],[6.95,-10.35]],
  [[-6.45,-10.35],[-6.45,9.65]],
  [[6.95,-10.35],[6.95,9.65]],
  [[-6.45,9.65],[-2.1,9.65]],
  [[2.1,9.65],[6.95,9.65]]
 ]
 for(const [a,b] of railSegs){
  const d=Math.hypot(b[0]-a[0],b[1]-a[1])
  const n=Math.max(1,Math.round(d/3.2))
  for(let k=0;k<=n;k++){
   const u=k/n
   const px=a[0]+(b[0]-a[0])*u,pz=a[1]+(b[1]-a[1])*u
   pushCyl(gDark,.055,.065,.94,6,px,.47,pz)
   pushSphere(gOchre,.065,7,6,px,.95,pz)
  }
  pushBeam(gRope,[a[0],.86,a[1]],[b[0],.86,b[1]],.030,.030,6)
  pushBeam(gRope,[a[0],.46,a[1]],[b[0],.46,b[1]],.022,.022,5)
 }

 // ── 2. RED-OXIDE TIMBER SCAFFOLDING, SHORING BEAMS & TWIN BOARDING GANGPLANKS ──
 // Port Gangplank (x: -4.3..-2.1, z: +0.8..+3.2, local y = +0.36)
 pushDeckBox(gDeck,2.2,.14,2.4,-3.2,.29,2.0,true)
 pushBeam(gRed,[-4.2,0,.95],[-2.1,.72,.95],.06,.06,6)
 pushBeam(gRed,[-4.2,0,3.05],[-2.1,.72,3.05],.06,.06,6)
 pushBeam(gRed,[-4.2,.95,.95],[-2.1,1.62,.95],.038,.038,6)
 pushBeam(gRed,[-4.2,.95,3.05],[-2.1,1.62,3.05],.038,.038,6)
 for(const gx of [-4.15,-2.15])for(const gz of [.95,3.05]){
  pushCyl(gRed,.045,.05,.98,6,gx,gx<-3?.48:1.18,gz)
 }
 // Starboard Gangplank (x: +2.1..+4.1, z: -4.3..-2.1, local y = +0.36)
 pushDeckBox(gDeck,2.0,.14,2.2,3.1,.29,-3.2,true)
 pushBeam(gRed,[4.0,0,-4.2],[2.1,.72,-4.2],.06,.06,6)
 pushBeam(gRed,[4.0,0,-2.2],[2.1,.72,-2.2],.06,.06,6)
 pushBeam(gRed,[4.0,.95,-4.2],[2.1,1.62,-4.2],.038,.038,6)
 pushBeam(gRed,[4.0,.95,-2.2],[2.1,1.62,-2.2],.038,.038,6)
 for(const gx of [4.0,2.15])for(const gz of [-4.2,-2.2]){
  pushCyl(gRed,.045,.05,.98,6,gx,gx>3?.48:1.18,gz)
 }
 // Tall red-oxide drydock scaffolding towers + hanging painter's stages + angled timber shores propping up the Monarch!
 for(const [sx,sz] of [[-3.7,-5.8],[-3.7,-1.5],[-3.7,5.2],[3.5,-6.2],[3.5,3.2],[3.5,5.8]]){
  pushCyl(gRed,.07,.08,3.6,6,sx,1.18,sz)
  pushBeam(gOchre,[sx,-.55,sz],[sx>0?2.1:-2.1,.45,sz],.085,.085,6)
 }
 // Horizontal red-oxide scaffold catwalk beams & X-braces on port bow & starboard quarter
 pushBeam(gRed,[-3.7,2.45,-5.8],[-3.7,2.45,-1.5],.055,.055,6)
 pushBeam(gRed,[-3.7,.85,-5.8],[-3.7,2.45,-1.5],.035,.035,5)
 pushBeam(gRed,[-3.7,2.45,-5.8],[-3.7,.85,-1.5],.035,.035,5)
 pushBox(gDeck,.72,.08,4.4,-3.55,1.65,-3.65)
 // Hanging red paint pail on scaffold + wooden painter's ladder leaning against the bow!
 pushCyl(gRed,.16,.13,.28,9,-3.55,1.82,-4.4)
 pushBeam(gOchre,[-3.55,0,-6.6],[-2.1,2.2,-6.1],.04,.04,5)
 pushBeam(gOchre,[-3.55,0,-6.1],[-2.1,2.2,-5.6],.04,.04,5)
 for(let r=1;r<=6;r++){
  const u=r/7
  pushBeam(gOchre,[-3.55+u*1.45,u*2.2,-6.6+u*.5],[-3.55+u*1.45,u*2.2,-6.1+u*.5],.022,.022,5)
 }

 // ── 3. THE HALF-REBUILT SIDE-WHEELER S.S. MONARCH (cradled at deck y = +0.72!) ──
 // Walkable steamer main deck (exact match to site.decks: x: -2.4..+2.4, z: -7.4..+6.2, y = +0.72)
 pushDeckBox(gDeck,4.8,.16,13.6,0,.64,-.6,false)
 // Rusted red-oxide & patched iron steamer hull (sculpted pointed bow & rounded stern below deck!)
 {
  const hs=new T.Shape()
  hs.moveTo(0,-8.15) // sharp clipper bow pointing -z
  hs.quadraticCurveTo(2.45,-6.4,2.48,-3.2)
  hs.lineTo(2.48,4.6)
  hs.quadraticCurveTo(2.38,6.75,0,7.05) // rounded counter stern
  hs.quadraticCurveTo(-2.38,6.75,-2.48,4.6)
  hs.lineTo(-2.48,-3.2)
  hs.quadraticCurveTo(-2.45,-6.4,0,-8.15)
  const hullGeo=new T.ExtrudeGeometry(hs,{depth:1.18,bevelEnabled:true,bevelThickness:.10,bevelSize:.12,bevelSegments:2})
  hullGeo.rotateX(PI*.5)
  hullGeo.translate(0,.54,0)
  // Tile UVs smoothly along hull length & height for riveted iron strakes + patches!
  const pos=hullGeo.attributes.position,u=hullGeo.attributes.uv
  for(let i=0;i<pos.count;i++){
   u.setXY(i,(pos.getZ(i)+8.5)*.22,(pos.getY(i)+.8)*.72)
  }
  gMonarch.push(normalizeGeo(hullGeo))
 }
 // Bolted raised copper & iron emergency patch plates slapped awkwardly over the starboard bow!
 pushBox(gCopper,.12,.76,1.65,2.50,.10,-4.6,0,-.06,.05)
 pushBox(gIron,.10,.62,1.25,2.52,-.04,-2.6,0,0,-.04)
 pushBox(gRed,.12,.70,1.50,-2.52,.12,3.4,0,0,.04)
 // Steamer timber deck bulwarks (waist-high, open at both gangplanks!)
 for(const [bx,bz,bw,bd] of [
  [-2.38,-3.4,.14,8.0],[-2.38,4.7,.14,3.0],
  [2.38,-5.9,.14,3.0],[2.38,2.1,.14,8.2],
  [0,6.2,.48*10,.14]
 ]){
  pushBox(gCabin,bw,.68,bd,bx,1.06,bz)
  pushBox(gBurg,bw+.06,.09,bd+.06,bx,1.42,bz)
 }
 // Raked timber bowsprit jutting dramatically past the bow cross-bridge!
 pushBeam(gOchre,[0,1.20,-7.4],[0,2.25,-10.8],.11,.06,8)
 pushBeam(gRope,[0,2.20,-10.6],[0,5.2,-4.0],.022,.022,5)

 // PORT PAINTED PADDLEWHEEL BOX (faded burgundy & cream sunburst with S.S. MONARCH!)
 {
  const pb=new T.CylinderGeometry(1.75,1.75,.95,18,1,false,0,PI)
  pb.rotateZ(PI*.5)
  pb.rotateX(PI*.5)
  pb.translate(-2.78,1.10,.20)
  gBurg.push(normalizeGeo(pb))
  const faceGeo=track(new T.CircleGeometry(1.74,24,0,PI))
  {
   const pos=faceGeo.attributes.position,u=faceGeo.attributes.uv
   for(let i=0;i<pos.count;i++){
    u.setXY(i,pos.getX(i)/(2*1.74)+.5,pos.getY(i)/1.74)
   }
  }
  faceGeo.rotateY(-PI*.5)
  const faceMesh=new T.Mesh(faceGeo,matPaddleBox)
  faceMesh.position.set(-3.27,1.10,.20)
  host.add(faceMesh)
  // Top deck walking sponsor & gold trim
  pushBox(gDeck,.95,.14,3.7,-2.78,.72,.20)
 }

 // EXPOSED UNFINISHED STARBOARD PADDLEWHEEL (raw iron-red spoked rims & missing buckets! Rocks slowly!)
 const stbdWheel=new T.Group()
 stbdWheel.position.set(2.82,1.12,.20)
 host.add(stbdWheel)
 {
  const wr=[],ww=[],wi=[]
  const R=1.52,W=.92
  for(const sx of [-W*.46,W*.46]){
   for(let i=0;i<16;i++){
    const a0=i/16*PI*2,a1=(i+1)/16*PI*2,am=(a0+a1)*.5
    const segLen=2*R*sinM(PI/16)+.03
    pushBox(wr,.08,.12,segLen,sx,sinM(am)*R,cosM(am)*R,am,0,0)
   }
   for(let i=0;i<8;i++){
    const a=i/8*PI*2
    pushBeam(wr,[sx,0,0],[sx,sinM(a)*R,cosM(a)*R],.045,.038,5)
   }
  }
  // Leave 4 bucket paddles visibly missing so the repair story reads at a glance!
  for(let i=0;i<14;i++){
   if(i===1||i===2||i===7||i===11)continue
   const a=i/14*PI*2
   pushBox(ww,W+.08,.07,.24,0,sinM(a)*(R-.04),cosM(a)*(R-.04),a+.45,0,0)
  }
  pushCyl(wi,.15,.15,W+.45,10,0,0,0,0,0,PI*.5)
  pushCyl(wi,.26,.26,.14,10,-W*.46,0,0,0,0,PI*.5)
  pushCyl(wi,.26,.26,.14,10,W*.46,0,0,0,0,PI*.5)
  const m1=finishParts(wr,matIronRed,disposables)
  const m2=finishParts(ww,matDeck,disposables)
  const m3=finishParts(wi,matIron,disposables)
  if(m1)stbdWheel.add(m1)
  if(m2)stbdWheel.add(m2)
  if(m3)stbdWheel.add(m3)
 }

 // OPEN FORWARD STEAMER PILOTHOUSE (z = -4.2, white clapboard + forest-green window sash + visible brass ship wheel!)
 {
  const px=0,pz=-4.2,pw=2.65,pd=2.30,baseY=.72
  // Waist-high clapboard cabin walls
  pushBox(gCabin,pw,1.02,.14,px,baseY+.51,pz-pd*.5)
  pushBox(gCabin,.14,1.02,pd,px-pw*.5,baseY+.51,pz)
  pushBox(gCabin,.14,1.02,pd,px+pw*.5,baseY+.51,pz)
  pushBox(gCabin,.82,1.02,.14,px-.92,baseY+.51,pz+pd*.5)
  pushBox(gCabin,.82,1.02,.14,px+.92,baseY+.51,pz+pd*.5)
  // Corner mullions framing open panoramic pilothouse windows
  for(const sx of [-1,1])for(const sz of [-1,1]){
   pushBox(gGreen,.14,2.25,.14,px+sx*(pw*.5-.02),baseY+1.12,pz+sz*(pd*.5-.02))
  }
  pushBox(gGreen,.10,1.25,.10,px,baseY+1.62,pz-pd*.5)
  // Overhanging dark roof with vermilion edge trim & brass ventilator cowl
  pushBox(gDark,pw+.52,.12,pd+.52,px,baseY+2.28,pz)
  pushBox(gRed,pw+.58,.08,pd+.58,px,baseY+2.20,pz)
  pushCyl(gBrass,.16,.14,.42,9,px,baseY+2.54,pz)
  // Visible oak-and-brass ship's wheel inside the open pilothouse!
  pushCyl(gDark,.10,.14,.92,8,px,baseY+.46,pz-.45)
  pushCyl(gBrass,.40,.40,.06,12,px,baseY+1.05,pz-.35,PI*.5,0,0)
  for(let k=0;k<8;k++){
   const a=k*PI/4
   pushBeam(gOchre,[px,baseY+1.05,pz-.35],[px+cosM(a)*.52,baseY+1.05+sinM(a)*.52,pz-.35],.020,.016,5)
  }
  // Capt. Alistair's gleaming brass Engine-Room Telegraph standing proudly outside the pilothouse!
  const tx=.68,tz=-2.35
  pushCyl(gBrass,.08,.14,1.02,8,tx,baseY+.51,tz)
  pushCyl(gBrass,.22,.22,.12,12,tx,baseY+1.12,tz,0,0,PI*.5)
  pushBeam(gIron,[tx,baseY+1.12,tz],[tx+.04,baseY+1.36,tz+.18],.018,.018,5)
  pushSphere(gOchre,.045,6,6,tx+.04,baseY+1.38,tz+.19)
 }

 // TOWERING 11.8 m TWIN-STRIPE BLACK-AND-VERMILION STEAMER FUNNEL + MASTHEAD LANTERN + PENNANT!
 const haloSprites=[]
 function addLanternHalo(x,y,z,nightScale,col=0xffdf96,parent=host,isFire=false){
  const sm=track(new T.SpriteMaterial({
   map:haloTex,color:col,transparent:true,opacity:.08,
   blending:T.AdditiveBlending,depthWrite:false
  }))
  const sp=new T.Sprite(sm)
  sp.position.set(x,y,z)
  sp.scale.set(nightScale*.24,nightScale*.24,1)
  parent.add(sp)
  const rec={sp,mat:sm,nightScale,isFire}
  haloSprites.push(rec)
  return rec
 }
 {
  const fx=0,fz=-1.35
  // Boiler casing & copper steam dome beneath the funnel
  pushBox(gIron,1.72,1.15,2.25,fx,1.28,fz)
  pushCyl(gCopper,.52,.56,.72,12,fx,2.15,fz+.65)
  pushSphere(gCopper,.52,12,8,fx,2.50,fz+.65)
  // Tall black iron smokestack rising to y = 10.6 m with wide vermilion & gold twin bands!
  pushCyl(gIron,.52,.58,8.8,14,fx,6.20,fz)
  pushCyl(gRed,.55,.55,1.45,14,fx,8.10,fz)
  pushCyl(gOchre,.56,.56,.26,14,fx,7.25,fz)
  pushCyl(gOchre,.56,.56,.26,14,fx,8.95,fz)
  pushCyl(gIron,.64,.54,.36,14,fx,10.62,fz)
  // Polished brass steamer whistle pipe bolted up the front of the funnel!
  pushCyl(gBrass,.06,.06,5.8,8,fx,5.6,fz-.62)
  pushCyl(gBrass,.11,.11,.55,10,fx,8.65,fz-.62)
  // Signal jackstaff rising above funnel to y = 12.6 m with masthead lantern & fluttering pennant!
  pushBeam(gDark,[fx,2.95,-4.2],[fx,12.6,-4.2],.11,.055,8)
  pushBeam(gOchre,[-1.6,10.4,-4.2],[1.6,10.4,-4.2],.045,.040,6)
  // Guy-wire funnel stays anchored to wing-walls
  for(const [gx,gz] of [[-5.6,-4.2],[5.6,-4.2],[-5.6,2.2],[5.6,2.2]]){
   pushBeam(gRope,[fx,9.6,fz],[gx,.15,gz],.020,.020,5)
  }
  // Masthead lantern
  const mastBulbMat=track(new T.MeshStandardMaterial({
   color:0xffe6a2,emissive:0xffb848,emissiveIntensity:.50,roughness:.3,metalness:0
  }))
  const mastBulb=new T.Mesh(track(new T.CylinderGeometry(.13,.13,.38,8)),mastBulbMat)
  mastBulb.position.set(.42,12.2,-4.2)
  host.add(mastBulb)
  pushBeam(gIron,[0,12.48,-4.2],[.42,12.48,-4.2],.03,.03,5)
  pushCyl(gBrass,.17,.17,.08,8,.42,12.40,-4.2)
  pushCyl(gBrass,.16,.17,.08,8,.42,11.98,-4.2)
  addLanternHalo(.42,12.2,-4.2,2.25)
  host.userData.mastBulbMat=mastBulbMat

  // Fluttering swallowtail Monarch burgee pennant
  const penGroup=new T.Group()
  penGroup.position.set(0,12.42,-4.2)
  host.add(penGroup)
  const penGeo=track(new T.PlaneGeometry(2.35,.90,8,2))
  penGeo.translate(1.18,0,0)
  const penBase=new Float32Array(penGeo.attributes.position.array)
  penGroup.add(new T.Mesh(penGeo,matPennant))
  host.userData.pennant={group:penGroup,geo:penGeo,base:penBase}
 }

 // ── 4. STARBOARD BELL-FOUNDRY BARGE: CHARCOAL CUPOLA, BELLOWS, CRUCIBLE POUR & BELL GALLOWS! ──
 // Firebrick & iron-banded charcoal cupola furnace (x = +6.15, z = -3.0)
 const cupX=6.15,cupZ=-3.0
 {
  pushBox(gBrick,2.05,.38,2.05,cupX,.19,cupZ) // heavy firebrick hearth pad
  pushCyl(gBrick,.86,.94,2.45,14,cupX,1.58,cupZ)
  for(const by of [.78,1.52,2.26]){
   pushCyl(gIron,.94,.94,.09,14,cupX,by,cupZ)
  }
  pushCone(gIron,.98,.95,12,cupX,3.25,cupZ)
  pushCyl(gIron,.34,.38,2.65,10,cupX,4.90,cupZ)
  pushCone(gIron,.55,.22,10,cupX,6.28,cupZ) // spark-arrestor cap!
  // Glowing charcoal firebox opening facing inboard (-x) so you see blazing embers across the dock!
  const emberMesh=new T.Mesh(track(new T.BoxGeometry(.26,.72,.86)),matEmber)
  emberMesh.position.set(cupX-.84,.88,cupZ)
  host.add(emberMesh)
  pushBox(gIron,.14,.14,1.02,cupX-.92,1.28,cupZ)
  addLanternHalo(cupX-.98,.92,cupZ,2.45,0xff8e2c,host,true)
  // Overflowing timber charcoal bunker right behind the furnace
  pushBox(gDark,1.35,.78,1.45,cupX,.39,cupZ-1.85)
  pushSphere(gCoal,.58,8,6,cupX,.80,cupZ-1.85,1.1,.52,1.2)
 }

 // Animated Twin Oak-and-Leather Forge Bellows (x = +4.85, z = -2.85)
 const bellowsTop=new T.Group()
 bellowsTop.position.set(cupX-.96,.85,cupZ+.2)
 host.add(bellowsTop)
 {
  // Lower fixed oak leaf & nozzle pipe into cupola tuyere
  pushCyl(gIron,.08,.09,.55,7,cupX-1.08,.76,cupZ+.2,0,0,PI*.5)
  pushBox(gDark,1.05,.09,.78,cupX-1.52,.66,cupZ+.2)
  pushCyl(gDark,.06,.07,.66,6,cupX-1.92,.33,cupZ+.2)
  // Moving upper hinged oak-and-leather bellows leaf + pumping handle!
  const bt=[],bl=[],bh=[]
  pushBox(bt,1.06,.09,.76,-.54,.24,0)
  pushBox(bl,.92,.32,.68,-.52,.06,0)
  pushBeam(bh,[-.95,.28,0],[-1.52,.62,0],.032,.028,6)
  const m1=finishParts(bt,matDarkWood,disposables)
  const m2=finishParts(bl,matLeather,disposables)
  const m3=finishParts(bh,matOchre,disposables)
  if(m1)bellowsTop.add(m1)
  if(m2)bellowsTop.add(m2)
  if(m3)bellowsTop.add(m3)
 }

 // Green-Sand Bell-Mould Flask (x = +5.75, z = +0.55) + Swinging Iron Pouring Derrick & Live Molten Crucible!
 const mouldX=5.75,mouldZ=.55
 pushCyl(gIron,.78,.82,.68,14,mouldX,.34,mouldZ)
 pushCyl(gIron,.84,.84,.08,14,mouldX,.16,mouldZ)
 pushCyl(gIron,.84,.84,.08,14,mouldX,.54,mouldZ)
 pushCyl(gSand,.72,.72,.12,14,mouldX,.66,mouldZ)
 pushCone(gIron,.22,.16,10,mouldX,.76,mouldZ,PI,0,0) // pouring sprue funnel!
 // Open molten bronze pool glow sitting inside the sprue funnel during pour!
 const mouldGlowMesh=new T.Mesh(track(new T.CircleGeometry(.20,12)),matMolten)
 mouldGlowMesh.rotation.x=-PI*.5
 mouldGlowMesh.position.set(mouldX,.75,mouldZ)
 mouldGlowMesh.visible=false
 host.add(mouldGlowMesh)

 // Swinging Red-Iron Crucible Derrick anchored at (x = +6.55, z = -0.9)
 const derrickPivot=new T.Group()
 derrickPivot.position.set(6.55,0,-.95)
 host.add(derrickPivot)
 {
  const dr=[],di=[]
  pushCyl(dr,.12,.14,4.2,8,0,2.1,0)
  pushBeam(dr,[0,3.85,0],[0,3.85,1.85],.09,.08,7)
  pushBeam(dr,[0,2.40,0],[0,3.85,1.35],.065,.065,6)
  pushCyl(di,.04,.04,1.95,6,0,2.92,1.65)
  const m1=finishParts(dr,matIronRed,disposables)
  const m2=finishParts(di,matIron,disposables)
  if(m1)derrickPivot.add(m1)
  if(m2)derrickPivot.add(m2)
 }
 // Hanging iron yoke & glowing graphite-iron bronze crucible pot!
 const crucibleGroup=new T.Group()
 crucibleGroup.position.set(0,1.82,1.65)
 derrickPivot.add(crucibleGroup)
 {
  const ci=[]
  pushCyl(ci,.28,.20,.46,12,0,0,0)
  pushBeam(ci,[-.34,.02,0],[.34,.02,0],.03,.03,6)
  pushBeam(ci,[-.34,.02,0],[0,.48,0],.025,.025,6)
  pushBeam(ci,[.34,.02,0],[0,.48,0],.025,.025,6)
  const m1=finishParts(ci,matIron,disposables)
  if(m1)crucibleGroup.add(m1)
  const moltenTop=new T.Mesh(track(new T.CircleGeometry(.23,12)),matEmber)
  moltenTop.rotation.x=-PI*.5
  moltenTop.position.set(0,.24,0)
  crucibleGroup.add(moltenTop)
 }
 // Live animated molten-bronze liquid pour stream from crucible lip straight into the bell mould!
 const pourStream=new T.Mesh(track(new T.CylinderGeometry(.045,.075,1.15,9)),matMolten)
 pourStream.position.set(mouldX,1.25,mouldZ)
 pourStream.visible=false
 host.add(pourStream)

 // TIMBER BELL-TESTING GALLOWS (x = +5.70, z = +3.95) holding Cracked 1879 Bell & Gleaming Fresh Cast #7!
 {
  const gx=5.70,gz=3.95
  pushBeam(gDark,[gx-1.05,0,gz-.75],[gx-.92,3.15,gz],.10,.09,6)
  pushBeam(gDark,[gx-1.05,0,gz+.75],[gx-.92,3.15,gz],.10,.09,6)
  pushBeam(gDark,[gx+1.05,0,gz-.75],[gx+.92,3.15,gz],.10,.09,6)
  pushBeam(gDark,[gx+1.05,0,gz+.75],[gx+.92,3.15,gz],.10,.09,6)
  pushBox(gDark,2.35,.22,.22,gx,3.15,gz)
  pushBox(gRed,2.45,.08,.28,gx,3.28,gz)
  // Left bell: visibly cracked old 1879 fog-bell
  const oldBell=buildBellMesh(matBellCracked,matIron,disposables,1.18)
  oldBell.position.set(gx-.48,3.05,gz)
  oldBell.rotation.z=.08 // hangs slightly crooked!
  host.add(oldBell)
  // Right bell: gleaming fresh-cast bronze fog-bell (swings & tolls on pour!)
  const newBell=buildBellMesh(matBellFresh,matIron,disposables,1.26)
  newBell.position.set(gx+.48,3.05,gz)
  host.add(newBell)
  host.userData.oldBell=oldBell
  host.userData.newBell=newBell
  // Bronze slag skimming tray & ore chunks beside the gallows (find.bronze-dross-box at 5.8, 5.6)
  pushBox(gDark,1.05,.38,.78,5.8,.19,5.6)
  pushBox(gCopper,.88,.08,.62,5.8,.41,5.6)
 }

 // ── 5. PORT WING-WALL: DOCKYARD SIGNBOARD, CLANKING BILGE PUMP, WORKBENCH & STERN LANTERNS ──
 // Painted dockyard signboard facing visitors stepping up from the stern skiff wharf!
 pushCyl(gDark,.06,.07,1.95,6,-6.10,.98,7.40)
 pushCyl(gDark,.06,.07,1.95,6,-4.45,.98,7.05)
 const signBoard=new T.Mesh(
  track(new T.BoxGeometry(2.08,1.04,.08)),
  [matDarkWood,matDarkWood,matDarkWood,matDarkWood,matSign,matSign]
 )
 signBoard.position.set(-5.28,1.62,7.22)
 signBoard.rotation.set(0,.20,0)
 signBoard.castShadow=true
 host.add(signBoard)

 // Tall Red-Iron Caisson Bilge Pump (x = -5.85, z = -3.8) + Animated Rocker Beam & Frothy Curved Discharge Arc!
 pushBox(gDark,.88,.22,.92,-5.85,.11,-3.8)
 pushCyl(gRed,.22,.26,1.18,10,-5.85,.78,-3.8)
 pushCyl(gIron,.14,.14,.85,8,-6.32,.86,-3.8,0,0,PI*.5) // overboard discharge spout!
 const bilgeBeam=new T.Group()
 bilgeBeam.position.set(-5.85,1.38,-3.8)
 host.add(bilgeBeam)
 {
  const br=[],bi=[]
  pushBeam(br,[-.25,0,0],[.95,.22,0],.045,.040,6)
  pushCyl(bi,.05,.05,.52,6,0,-.22,0)
  pushCyl(bi,.04,.04,.34,6,.95,.22,0,PI*.5,0,0)
  const m1=finishParts(br,matIronRed,disposables)
  const m2=finishParts(bi,matIron,disposables)
  if(m1)bilgeBeam.add(m1)
  if(m2)bilgeBeam.add(m2)
 }
 const bilgeSplash=new T.Group()
 bilgeSplash.visible=false
 host.add(bilgeSplash)
 const arcCurve=new T.QuadraticBezierCurve3(
  new T.Vector3(-6.72,.84,-3.8),
  new T.Vector3(-7.32,.56,-3.8),
  new T.Vector3(-7.74,-.72,-3.8)
 )
 const bilgeArcMesh=new T.Mesh(track(new T.TubeGeometry(arcCurve,16,.056,8,false)),matSplash)
 bilgeSplash.add(bilgeArcMesh)
 const bilgeRingMat=track(new T.MeshBasicMaterial({map:foamTexA,color:0xeef8fc,transparent:true,opacity:.68,depthWrite:false,side:T.DoubleSide}))
 const bilgeRing=new T.Mesh(track(new T.PlaneGeometry(1.45,1.45)),bilgeRingMat)
 bilgeRing.rotation.x=-PI*.5
 bilgeRing.position.set(-7.74,-.67,-3.8)
 bilgeSplash.add(bilgeRing)
 const bilgeDrops=[]
 const dropMat=track(new T.SpriteMaterial({map:smokeTex,color:0xe8f6fb,transparent:true,opacity:.62,depthWrite:false}))
 for(let i=0;i<8;i++){
  const sp=new T.Sprite(dropMat)
  sp.scale.set(.18,.18,1)
  bilgeSplash.add(sp)
  bilgeDrops.push({m:sp,ph:i/8,ang:(i/8)*PI*2})
 }

 // Shipwright oak knees, pitch barrels & rivet keg (find.rivet-keg at -5.5, 5.4)
 pushBox(gDark,1.85,.82,.72,-5.9,.41,.6)
 pushCyl(gDark,.26,.24,.66,10,-5.85,.33,5.4)
 pushCyl(gCopper,.27,.27,.06,10,-5.85,.66,5.4)
 pushCyl(gDark,.30,.28,.76,10,-5.95,.38,4.55)
 pushCyl(gIron,.31,.31,.05,10,-5.95,.56,4.55)
 pushCyl(gIron,.31,.31,.05,10,-5.95,.22,4.55)
 // Stacked spare white-oak hull planks along bow cross-bridge
 for(let k=0;k<4;k++)pushBox(gDeck,3.6,.10,.32,-2.2,.05+k*.11,-9.85+(k%2)*.08)

 // Stern Skiff-Wharf Lantern Posts (quarter-size halos by day, soft warm glow at dusk!)
 const postBulbMats=[]
 for(const lx of [-2.4,2.4]){
  pushCyl(gDark,.065,.08,2.15,7,lx,.72,12.4)
  pushBeam(gIron,[lx,1.76,12.4],[lx-(lx>0?.32:-.32),1.76,12.4],.03,.03,5)
  const bx=lx-(lx>0?.28:-.28)
  pushCyl(gBrass,.11,.12,.06,7,bx,1.68,12.4)
  pushCyl(gBrass,.10,.11,.06,7,bx,1.40,12.4)
  const bm=track(new T.MeshStandardMaterial({
   color:0xffe49a,emissive:0xffad42,emissiveIntensity:.45,roughness:.35,metalness:0
  }))
  postBulbMats.push(bm)
  const bmesh=new T.Mesh(track(new T.CylinderGeometry(.082,.082,.25,7)),bm)
  bmesh.position.set(bx,1.54,12.4)
  host.add(bmesh)
  addLanternHalo(bx,1.54,12.4,1.30)
 }

 // ── 6. NON-STACKING LACY WAVE-MOVING ICE-HUT FOAM (COOLED & DIMMED AT DUSK!) ──
 const foamSpots=[
  {x:-6.8,z:-7.8,yaw:.2},{x:7.4,z:-7.8,yaw:1.1},
  {x:-6.8,z:-2.2,yaw:.8},{x:7.4,z:-2.2,yaw:2.2},
  {x:-6.8,z:3.4,yaw:1.5},{x:7.4,z:3.4,yaw:.4},
  {x:-6.8,z:8.6,yaw:2.1},{x:7.4,z:8.6,yaw:.9},
  {x:-3.2,z:-10.8,yaw:.5},{x:3.2,z:-10.8,yaw:1.8},
  {x:-3.2,z:12.6,yaw:1.2},{x:3.2,z:12.6,yaw:2.5}
 ]
 const foamPartsA=[],foamPartsB=[]
 for(let i=0;i<foamSpots.length;i++){
  const f=foamSpots[i]
  const pA=new T.PlaneGeometry(2.35,2.35)
  pA.rotateX(-PI*.5);pA.rotateY(f.yaw+(i%5)*.9);pA.translate(f.x,-.69,f.z)
  foamPartsA.push(normalizeGeo(pA))
  const pB=new T.PlaneGeometry(2.65,2.65)
  pB.rotateX(-PI*.5);pB.rotateY(f.yaw+1.7+(i%4)*.7);pB.translate(f.x,-.71,f.z)
  foamPartsB.push(normalizeGeo(pB))
 }
 const foamMeshA=finishParts(foamPartsA,matFoamA,disposables,false)
 const foamMeshB=finishParts(foamPartsB,matFoamB,disposables,false)
 if(foamMeshA)host.add(foamMeshA)
 if(foamMeshB)host.add(foamMeshB)

 // Finish & add all static batched meshes
 const addMesh=(parts,mat,shadow=true)=>{
  const m=finishParts(parts,mat,disposables,shadow)
  if(m)host.add(m)
 }
 addMesh(gDeck,matDeck)
 addMesh(gDark,matDarkWood)
 addMesh(gDockHull,matDockHull)
 addMesh(gMonarch,matMonarchHull)
 addMesh(gRed,matIronRed)
 addMesh(gOchre,matOchre)
 addMesh(gBurg,matBurgundy)
 addMesh(gCabin,matCabin)
 addMesh(gGreen,matTrimGreen)
 addMesh(gBrass,matBrass)
 addMesh(gCopper,matCopper)
 addMesh(gIron,matIron)
 addMesh(gLeather,matLeather)
 addMesh(gRope,matRope,false)
 addMesh(gBrick,matFirebrick)
 addMesh(gSand,matSand)
 addMesh(gCoal,matCoal)

 // ── 7. CHARCOAL CUPOLA SMOKE PLUME & RISING ORANGE FOUNDRY EMBER SPARKS ──
 const smokePuffs=[]
 for(let i=0;i<9;i++){
  const smat=track(new T.SpriteMaterial({map:smokeTex,color:0xe8e4de,transparent:true,opacity:.40,depthWrite:false}))
  const sp=new T.Sprite(smat)
  host.add(sp)
  smokePuffs.push({m:sp,mat:smat,phase:i/9})
 }
 const emberSparks=[]
 const sparkMat=track(new T.SpriteMaterial({
  map:sparkTex,color:0xffb844,transparent:true,opacity:.85,
  blending:T.AdditiveBlending,depthWrite:false
 }))
 const spRng=seeded(1879)
 for(let i=0;i<24;i++){
  const sp=new T.Sprite(sparkMat)
  const sc=.08+spRng()*.12
  sp.scale.set(sc,sc,1)
  host.add(sp)
  emberSparks.push({
   m:sp,ph:spRng(),spd:.38+spRng()*.45,
   ox:(spRng()-.5)*.9,oz:(spRng()-.5)*.9,
   fromMould:i<10
  })
 }

 // ── 8. SHARED GPU CROWD (g.towns.throng) - 4 LIVED-IN SHIPYARD & FOUNDRY HANDS! ──
 let crowdList=null
 const crowdSpot=new T.Vector3(),crowdDir=new T.Vector3()
 function initDrydockCrowd(throng){
  const list=[]
  const addWorker=(spec,seed)=>{
   const r=seeded(seed%99991+1);r()
   const who=throng.add({
    as:spec.as,look:outfit(spec.as,r),
    size:women.has(spec.as)?.95+r()*.04:.99+r()*.05,
    thing:spec.prop||null
   })
   who.offset=0
   who.shotId=false
   list.push({...spec,who,seed})
  }
  // 1. Hull patch riveter working beside the starboard bow patch from the starboard gangplank
  addWorker({as:'smith',x:3.1,y:.36,z:-3.2,tx:2.3,tz:-3.2,clip:'hammer',alt:'tend'},41101)
  // 2. Foundry apprentice standing clear beside the charcoal bellows handle
  addWorker({as:'deckhand',x:4.25,y:0,z:-1.85,tx:5.3,tz:-2.9,clip:'tend',alt:'tally'},41143)
  // 3. Caulker inspecting the painted port S.S. Monarch paddle-box
  addWorker({as:'clerk',x:-4.85,y:0,z:.10,tx:-2.9,tz:.20,clip:'gaze',alt:'lean'},41189)
  // 4. Dockhand tallying oak timber & rivet kegs on the stern caisson bridge
  addWorker({as:'merchant',x:-1.8,y:0,z:9.25,tx:0,tz:6.0,clip:'tally',alt:'chat'},41227)
  return list
 }

 // Real WebGPU point lights (proper colour/power/reach schema!)
 let furnacePower=1.0
 if(kit.lights){
  kit.lights.push(
   {x:cupX-1.15,y:1.15,z:cupZ,colour:0xff7e24,power:16,reach:16,on:()=>furnacePower},
   {x:mouldX,y:1.35,z:mouldZ,colour:0xffa834,power:14,reach:12,on:()=>furnacePower>1.2?1.15:0},
   {x:0,y:1.4,z:12.4,colour:0xffad50,power:10,reach:14,on:g=>(g.day??1)<.75?1-(g.day??1)*.85:0},
   {x:0,y:12.2,z:-4.2,colour:0xffca68,power:15,reach:26,on:g=>(g.day??1)<.75?1-(g.day??1)*.88:0}
  )
 }

 // ── 9. LIVE PER-FRAME ANIMATION TICK ──
 const mastBulbMat=host.userData.mastBulbMat
 const pennant=host.userData.pennant
 const oldBell=host.userData.oldBell
 const newBell=host.userData.newBell
 const prevTurn=kit.turn
 kit.turn=env=>{
  prevTurn?.(env)
  const {t=0,g,state,night=0}=env||{}
  const wTime=g?.w?.time??t
  const dusk=maxM(0,min(1,night*1.25))
  const stMap=state?.state??g?.w?.province?.sites?.state

  // Live two-player / solo bell-foundry pour animation!
  const pourSt=stMap?.['monarch-drydock.bellPour']
  const pourActive=!!(pourSt&&pourSt.until>wTime)
  const pourFrac=pourActive?min(1,maxM(0,(wTime-(pourSt.at||wTime))/maxM(1,(pourSt.until-(pourSt.at||wTime))))):0
  const pouring=pourActive&&pourFrac>.18&&pourFrac<.82

  // Live solo caisson bilge pump animation (20 s timed window)
  const pumpAt=stMap?.['monarch-drydock.monarch-bilge-pump.at']
  const pumpAge=pumpAt!=null?wTime-pumpAt:999
  const pumping=pumpAge>=0&&pumpAge<20

  // Furnace firelight & pulsing charcoal embers
  const firePulse=.88+.16*sinM(t*5.4)+.08*cosM(t*9.1)
  furnacePower=(.55+dusk*.65+(pourActive?.85:0))*firePulse
  matEmber.emissiveIntensity=(1.35+(pourActive?1.55:0))*firePulse

  // Twin leather forge bellows pump steadily (faster during pour!)
  const belRate=pourActive?5.8:1.6
  bellowsTop.rotation.z=.08+(.5+.5*sinM(t*belRate))*(pourActive?.24:.11)

  // Swinging iron crucible derrick & blazing molten-bronze pour stream!
  if(pourActive){
   const swing=min(1,pourFrac*4.5)*(pourFrac>.85?maxM(0,(1-pourFrac)/.15):1)
   derrickPivot.rotation.y=-.52+swing*.06 // centred directly over mouldX=5.75, mouldZ=0.55!
   const tilt=pouring?sinM((pourFrac-.18)/.64*PI)*1.05:0
   crucibleGroup.rotation.z=-tilt
   pourStream.visible=pouring&&tilt>.25
   mouldGlowMesh.visible=pouring&&tilt>.25
   if(pourStream.visible){
    const sc=.85+.25*sinM(t*18)
    pourStream.scale.set(sc,1,sc)
   }
  }else{
   derrickPivot.rotation.y=-.34+sinM(t*.38)*.08
   crucibleGroup.rotation.z=sinM(t*.7)*.04
   pourStream.visible=false
   mouldGlowMesh.visible=false
  }

  // Bell-testing gallows: fresh casting #7 swings vigorously during & right after pour!
  if(oldBell)oldBell.rotation.z=.08+sinM(t*.9)*.025
  if(newBell){
   const ringAmp=pourActive&&pourFrac>.65?.34:(.03)
   newBell.rotation.z=sinM(t*(pourActive?4.6:1.1))*ringAmp
  }

  // Port caisson bilge pump rocker beam & frothy overboard splash!
  if(pumping){
   bilgeBeam.rotation.z=sinM(t*5.4)*.32
   bilgeSplash.visible=true
   if(waterArcTex)waterArcTex.offset.y=-t*3.2
   const sp=.92+.18*sinM(t*9)
   bilgeRing.scale.set(sp,sp,1)
   bilgeRing.rotation.z=t*.9
   for(const d of bilgeDrops){
    const u=(t*1.6+d.ph)%1
    const r=.12+u*.58
    d.m.position.set(-7.74+cosM(d.ang)*r,-.64+sinM(u*PI)*.42,-3.8+sinM(d.ang)*r)
    const sc=.14+u*.24
    d.m.scale.set(sc,sc,1)
   }
  }else{
   bilgeBeam.rotation.z=-.12+sinM(t*.5)*.02
   bilgeSplash.visible=false
  }

  // Exposed half-planked starboard paddlewheel rocks subtly with the French River swell
  stbdWheel.rotation.x=sinM(t*.72)*.05

  // Fluttering swallowtail Monarch burgee pennant
  if(pennant){
   const bp=pennant.geo.attributes.position
   for(let i=0;i<bp.count;i++){
    const bx=pennant.base[i*3],by=pennant.base[i*3+1],bz=pennant.base[i*3+2]
    const u=maxM(0,bx/2.35)
    bp.setXYZ(i,bx,by+sinM(t*4.4-u*4.0)*.08*u,bz+cosM(t*3.7-u*3.5)*.16*u)
   }
   bp.needsUpdate=true
   pennant.group.rotation.y=-.18+sinM(t*.6)*.14
  }

  // Charcoal cupola smoke plume rising high into the French River gorge!
  for(const p of smokePuffs){
   const u=(t*.15+p.phase)%1
   p.m.position.set(cupX+u*2.8+sinM(t*1.2+p.phase*6.28)*.32,6.35+u*4.8,cupZ+u*.9)
   const sc=.62+u*2.6
   p.m.scale.set(sc,sc*.88,1)
   p.mat.opacity=sinM(u*PI)*(.38+(pourActive?.18:0))*(1-u*.35)
  }

  // Rising glowing orange foundry ember sparks (surge brightly from furnace & bell mould during pour!)
  sparkMat.opacity=.45+dusk*.40+(pourActive?.30:0)
  for(const e of emberSparks){
   const u=(t*e.spd+e.ph)%1
   const useMould=e.fromMould&&pourStream.visible
   const bx=useMould?mouldX:cupX-.45
   const by=useMould?.82:6.15
   const bz=useMould?mouldZ:cupZ
   e.m.position.set(
    bx+e.ox*u*(useMould?1.1:.85)+sinM(t*3.5+e.ph*6.28)*.22*u,
    by+u*(useMould?2.6:3.2),
    bz+e.oz*u*(useMould?1.1:.85)
   )
   e.m.visible=!e.fromMould||pourStream.visible
  }

  // Lacy broken Ice-Hut-style river foam that drifts with waves & dims/cools smoothly at dusk!
  const fR=.95-dusk*.58,fG=.98-dusk*.52,fB=1.0-dusk*.44
  if(foamMeshA){
   foamMeshA.position.set(sinM(t*1.30)*.16,sinM(t*1.85)*.03,cosM(t*1.12)*.16)
   const sa=1+sinM(t*1.55)*.05
   foamMeshA.scale.set(sa,1,1+cosM(t*1.40)*.05)
   matFoamA.color.setRGB(fR,fG,fB)
   matFoamA.opacity=(.30+.15*(.5+.5*sinM(t*1.65)))*(1-dusk*.45)
  }
  if(foamMeshB){
   foamMeshB.position.set(cosM(t*1.08+1.3)*.20,cosM(t*1.60+.8)*.03,sinM(t*1.25+2.0)*.18)
   const sb=1+cosM(t*1.38+1.0)*.06
   foamMeshB.scale.set(sb,1,1+sinM(t*1.22+.7)*.05)
   matFoamB.color.setRGB(fR*.96,fG*.97,fB)
   matFoamB.opacity=(.24+.15*(.5+.5*cosM(t*1.42+1.8)))*(1-dusk*.45)
  }

  // Delicate quarter-size-by-day lamp halos softening into warm dusk glows!
  if(mastBulbMat)mastBulbMat.emissiveIntensity=.32+dusk*1.55
  for(const bm of postBulbMats)bm.emissiveIntensity=.25+dusk*1.35
  for(const h of haloSprites){
   if(h.isFire){
    const hs=h.nightScale*(.38+.62*dusk+(pourActive?.38:0))*firePulse
    h.sp.scale.set(hs,hs,1)
    h.mat.opacity=(.18+.38*dusk+(pourActive?.28:0))*firePulse
   }else{
    const hs=h.nightScale*(.24+.76*dusk)
    h.sp.scale.set(hs,hs,1)
    h.mat.opacity=.08+dusk*.34+sinM(t*2.9)*.02*dusk
   }
  }

  // Shared GPU crowd placed in exact absolute floating-deck coordinates!
  const throng=g?.towns?.throng
  if(throng){
   if(!crowdList)crowdList=initDrydockCrowd(throng)
   const deckMat=(kit.root.parent&&kit.root.parent!==kit.scene?kit.root.parent:kit.root).matrix
   const placeWorker=(who,lx,ly,lz,localYaw,clip,runT,prop)=>{
    crowdSpot.set(lx,ly,lz).applyMatrix4(deckMat)
    crowdDir.set(-sinM(localYaw),0,-cosM(localYaw)).transformDirection(deckMat)
    who.put(crowdSpot.x,crowdSpot.y,crowdSpot.z,atan2(-crowdDir.x,-crowdDir.z),clip,runT,prop)
   }
   for(const e of crowdList){
    const yaw=atan2(-(e.tx-e.x),-(e.tz-e.z))
    const turn=((Math.floor(wTime*.18)+e.seed)%3)
    const clip=turn===0&&e.alt?e.alt:e.clip
    placeWorker(e.who,e.x,e.y||0,e.z,yaw,clip,wTime+e.seed*.07,e.prop||null)
   }
  }
 }

 onKitClose(kit,()=>{
  if(crowdList){for(const e of crowdList)e.who.leave();crowdList=null}
  host.removeFromParent()
  for(const d of disposables)d.dispose()
 })
}

// Ultra-cheap distant horizon silhouette (<= 3 batched draws, readable 1.55 km down the Lower French River gorge!).
export function distantMonarchDrydock(b,s){
 if(s.settle?.id!=='monarch-drydock')return
 // U-shaped timber drydock pontoon
 b.box('oak',0x3d2e20,-5.3,-.5,-.2,2.6,1.4,19.6)
 b.box('oak',0x3d2e20,5.5,-.5,-.2,3.4,1.4,19.6)
 b.box('oak',0x483828,0,-.5,-9.5,13.8,1.4,2.2)
 b.box('oak',0x483828,0,-.5,9.3,12.6,1.4,1.8)
 // Cradled S.S. Monarch red-oxide hull, white pilothouse, paddle-box & towering twin-stripe funnel!
 b.box('plain',0x8c3522,0,.2,-.6,4.9,1.3,14.2)
 b.box('plain',0x6d2220,-2.8,1.3,.2,1.0,2.2,3.4)
 b.box('plain',0xe5dcc4,0,1.9,-4.2,2.7,2.3,2.4)
 b.round('plain',0x25282c,0,6.2,-1.35,.56,8.8,.52,8)
 b.round('plain',0x9e3222,0,8.1,-1.35,.59,1.5,.59,8)
 // Starboard charcoal cupola furnace & masthead beacon
 b.round('plain',0x643224,6.15,2.2,-3.0,.92,3.4,.85,8)
 b.round('lit',0xff9830,5.3,1.0,-3.0,.45,.65,.45,6)
 b.round('lit',0xffc864,.42,12.2,-4.2,.35,.48,.35,6)
}

registerProp('monarch-drydock',buildMonarchDrydock)
