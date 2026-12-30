// The Glass-Well Scow over the Drowned Mill-Race (Upper French River, -8080, 12880).
// Pass 2: Deep 4-6 m Beer-Lambert TSL underwater depth falloff into pitch river abyss,
// organic rough-hewn silt/algae-stained broken 1864 Shield granite (zero tiled masonry),
// partially collapsed mill-race arch & rubble, swaying river-weed ribbons, slow drifting
// silt particles, angled volumetric light shafts, swimming 3D Northern Pike & perch,
// dramatic dim-to-gold copper drop-lantern reveal, and dusk-tinted lacy Ice-Hut foam.
import * as T from 'three/webgpu'
import {
 positionWorld,normalWorld,uv,uniform,texture,float,vec3,vec4,
 mix,exp,clamp,length,max,dot,normalize,sin,cos,smoothstep
} from 'three/tsl'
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
   ctx.fillStyle=i%2?'rgba(255,255,255,0.04)':'rgba(0,0,0,0.05)'
   ctx.fillRect(0,y,w,step)
   ctx.fillStyle=grain
   for(let k=0;k<5;k++){
    ctx.fillRect(0,y+3+((i*17+k*11)%Math.max(4,Math.floor(step-5))),w,1.4)
   }
   ctx.fillStyle=seam
   ctx.fillRect(0,y,w,2)
   const bx=((i*89+37)%210)+22
   ctx.fillRect(bx,y,2,step)
   ctx.fillStyle='rgba(20,16,12,0.55)'
   ctx.fillRect(bx-5,y+step*.26,2.5,2.5)
   ctx.fillRect(bx+4,y+step*.70,2.5,2.5)
  }
 })
}

function makeTarHullTex(){
 return makeCanvas(256,256,(ctx,w,h)=>{
  const g=ctx.createLinearGradient(0,0,0,h)
  g.addColorStop(0,'#5d4631')
  g.addColorStop(.32,'#443324')
  g.addColorStop(.52,'#26221e')
  g.addColorStop(.82,'#1b1917')
  g.addColorStop(1,'#182419')
  ctx.fillStyle=g
  ctx.fillRect(0,0,w,h)
  for(let i=0;i<11;i++){
   const y=i*(h/11)
   ctx.fillStyle='rgba(0,0,0,0.45)'
   ctx.fillRect(0,y,w,2.2)
   ctx.fillStyle='rgba(255,240,210,0.04)'
   ctx.fillRect(0,y+2.5,w,1.2)
  }
  for(let i=0;i<24;i++){
   const x=(i*41)%w
   ctx.fillStyle='rgba(44,78,42,0.34)'
   ctx.fillRect(x,h*.74+(i%5)*4,18+(i%4)*7,22)
  }
 })
}

// Organic rough-hewn, silt-crusted, algae-stained Shield granite (ZERO clean bathroom-tile grids!)
function makeRoughRiverStoneTex(seed=91){
 return makeCanvas(256,256,(ctx,w,h)=>{
  const rng=seeded(seed)
  ctx.fillStyle='#363c35'
  ctx.fillRect(0,0,w,h)
  // High-contrast mottled Shield granite, iron-ochre silt, dark slate & velvety river algae
  for(let i=0;i<115;i++){
   const x=rng()*w,y=rng()*h,rx=10+rng()*34,ry=7+rng()*24
   const pick=i%5
   ctx.fillStyle=pick===0?'rgba(24,30,26,0.62)'
    :pick===1?'rgba(58,64,56,0.52)'
    :pick===2?'rgba(116,96,62,0.46)' // warm iron-oxide river silt
    :pick===3?'rgba(34,66,30,0.56)'  // thick velvety green-olive algae
    :'rgba(148,146,132,0.34)'        // pale quartz/feldspar chips
   ctx.beginPath()
   ctx.ellipse(x,y,rx,ry,rng()*PI,0,PI*2)
   ctx.fill()
  }
  // Deep jagged quarry fractures & broken stone crevices (never straight tiled mortar!)
  for(let i=0;i<24;i++){
   ctx.strokeStyle='rgba(8,12,10,0.78)'
   ctx.lineWidth=1.4+rng()*2.6
   ctx.beginPath()
   let x=rng()*w,y=rng()*h
   ctx.moveTo(x,y)
   for(let k=0;k<4;k++){
    x+=(rng()-.5)*48;y+=(rng()-.5)*40
    ctx.lineTo(x,y)
   }
   ctx.stroke()
   ctx.strokeStyle='rgba(164,168,154,0.20)'
   ctx.lineWidth=1
   ctx.stroke()
  }
  // Coarse mineral grain speckles
  for(let i=0;i<420;i++){
   ctx.fillStyle=i%2?'rgba(10,14,12,0.45)':'rgba(196,192,174,0.24)'
   ctx.fillRect(rng()*w,rng()*h,2+rng()*2.5,2+rng()*2.5)
  }
 })
}

// Weathered algae-draped submerged oak timber for the 1864 overshot waterwheel
function makeDrownedTimberTex(){
 return makeCanvas(256,256,(ctx,w,h)=>{
  const rng=seeded(147)
  ctx.fillStyle='#5c4a32'
  ctx.fillRect(0,0,w,h)
  for(let i=0;i<36;i++){
   const y=i*(h/36)
   ctx.fillStyle=i%3?'rgba(18,14,9,0.52)':'rgba(116,96,64,0.34)'
   ctx.fillRect(0,y,w,3+rng()*4)
  }
  // Thick river-silt & dark green algae streaks along waterlogged oak
  for(let i=0;i<50;i++){
   ctx.fillStyle=i%2?'rgba(32,62,28,0.54)':'rgba(118,98,62,0.42)'
   ctx.beginPath()
   ctx.ellipse(rng()*w,rng()*h,14+rng()*26,5+rng()*10,0,0,PI*2)
   ctx.fill()
  }
 })
}

// Dark organic muddy cobble & silt riverbed floor (dissolves cleanly into dark river abyss!)
function makeRiverbedSiltTex(){
 return makeCanvas(256,256,(ctx,w,h)=>{
  const rng=seeded(211)
  ctx.fillStyle='#14201c'
  ctx.fillRect(0,0,w,h)
  for(let i=0;i<120;i++){
   const x=rng()*w,y=rng()*h,rx=6+rng()*18,ry=4+rng()*14
   ctx.fillStyle=i%3===0?'rgba(48,58,44,0.42)':i%3===1?'rgba(12,20,18,0.62)':'rgba(92,80,54,0.36)'
   ctx.beginPath();ctx.ellipse(x,y,rx,ry,rng()*PI,0,PI*2);ctx.fill()
  }
 })
}

// Pitch-dark abyssal river-void texture for the outer perimeter (dissolves edges cleanly!)
function makeAbyssVoidTex(){
 return makeCanvas(128,128,(ctx,w,h)=>{
  const g=ctx.createLinearGradient(0,0,0,h)
  g.addColorStop(0,'#06181c')
  g.addColorStop(.28,'#020a0d')
  g.addColorStop(.68,'#010507')
  g.addColorStop(1,'#000203')
  ctx.fillStyle=g
  ctx.fillRect(0,0,w,h)
 })
}

// Soft feathered diagonal sunbeam shaft texture (clearly readable against dark deep water!)
function makeLightShaftTex(){
 const tex=makeCanvas(128,256,(ctx,w,h)=>{
  ctx.clearRect(0,0,w,h)
  for(let y=0;y<h;y+=2){
   const v=y/h
   const vertFade=Math.pow(1-v,1.25)*Math.min(1,v*5.5)
   const g=ctx.createLinearGradient(0,0,w,0)
   g.addColorStop(0,'rgba(110,205,190,0)')
   g.addColorStop(.22,'rgba(118,210,194,'+(vertFade*.12).toFixed(3)+')')
   g.addColorStop(.50,'rgba(168,236,218,'+(vertFade*.28).toFixed(3)+')')
   g.addColorStop(.78,'rgba(118,210,194,'+(vertFade*.12).toFixed(3)+')')
   g.addColorStop(1,'rgba(110,205,190,0)')
   ctx.fillStyle=g
   ctx.fillRect(0,y,w,2)
  }
 })
 if(tex)tex.wrapS=tex.wrapT=T.ClampToEdgeWrapping
 return tex
}

// Soft underwater silt/plankton speck texture
function makeMoteTex(){
 const tex=makeCanvas(64,64,(ctx,w,h)=>{
  const g=ctx.createRadialGradient(w*.5,h*.5,0,w*.5,h*.5,w*.5)
  g.addColorStop(0,'rgba(232,248,236,0.92)')
  g.addColorStop(.45,'rgba(176,224,202,0.40)')
  g.addColorStop(1,'rgba(130,190,175,0)')
  ctx.fillStyle=g
  ctx.fillRect(0,0,w,h)
 })
 if(tex)tex.wrapS=tex.wrapT=T.ClampToEdgeWrapping
 return tex
}

// Mottled olive-and-gold Northern Pike skin texture (crisp cream bean-spots along flanks!)
function makePikeTex(){
 const tex=makeCanvas(256,128,(ctx,w,h)=>{
  const g=ctx.createLinearGradient(0,0,0,h)
  g.addColorStop(0,'#2e4628')
  g.addColorStop(.42,'#58784a')
  g.addColorStop(.78,'#a4b288')
  g.addColorStop(1,'#e2e6cc')
  ctx.fillStyle=g
  ctx.fillRect(0,0,w,h)
  const rng=seeded(307)
  for(let i=0;i<72;i++){
   ctx.fillStyle='rgba(238,242,188,0.62)'
   ctx.beginPath()
   ctx.ellipse(rng()*w,h*(.22+rng()*.50),5+rng()*6,2.2+rng()*2.2,0,0,PI*2)
   ctx.fill()
  }
 })
 if(tex)tex.wrapS=tex.wrapT=T.ClampToEdgeWrapping
 return tex
}

function makeAwningTex(){
 return makeCanvas(256,256,(ctx,w,h)=>{
  const stripes=8,sw=w/stripes
  for(let i=0;i<stripes;i++){
   ctx.fillStyle=i%2===0?'#22646c':'#efe5ce'
   ctx.fillRect(i*sw,0,sw,h)
   ctx.fillStyle='rgba(0,0,0,0.06)'
   ctx.fillRect(i*sw,0,2,h)
  }
  ctx.fillStyle='rgba(130,104,70,0.09)'
  for(let y=0;y<h;y+=6)ctx.fillRect(0,y,w,1.5)
 })
}

function makeCabinSidingTex(){
 return makeCanvas(256,256,(ctx,w,h)=>{
  ctx.fillStyle='#3f6758'
  ctx.fillRect(0,0,w,h)
  for(let i=0;i<14;i++){
   const y=i*(h/14)
   ctx.fillStyle='rgba(235,244,232,0.12)'
   ctx.fillRect(0,y+2,w,3)
   ctx.fillStyle='rgba(14,28,22,0.48)'
   ctx.fillRect(0,y,w,2.5)
  }
 })
}

function makeCopperRoofTex(){
 return makeCanvas(256,256,(ctx,w,h)=>{
  ctx.fillStyle='#4f8776'
  ctx.fillRect(0,0,w,h)
  for(let i=0;i<12;i++){
   const x=i*(w/12)
   ctx.fillStyle='rgba(22,48,40,0.45)'
   ctx.fillRect(x,0,3,h)
   ctx.fillStyle='rgba(176,226,204,0.22)'
   ctx.fillRect(x+3,0,4,h)
  }
  for(let k=0;k<16;k++){
   ctx.fillStyle='rgba(118,86,48,0.18)'
   ctx.fillRect((k*43)%w,(k*29)%h,16,44)
  }
 })
}

function makeMillSignTex(){
 const tex=makeCanvas(512,256,(ctx,w,h)=>{
  ctx.fillStyle='#2b2118'
  ctx.fillRect(0,0,w,h)
  ctx.strokeStyle='#d9c49a'
  ctx.lineWidth=7
  ctx.strokeRect(14,14,w-28,h-28)
  ctx.textAlign='center'
  ctx.textBaseline='middle'
  ctx.fillStyle='#f3e8ce'
  ctx.font='bold 28px Georgia, serif'
  ctx.fillText('DROWNED MILL-RACE (1864)',w*.5,74)
  ctx.fillStyle='#f0b940'
  ctx.font='bold 25px Georgia, serif'
  ctx.fillText('LOOK DOWN · MIND THE GLASS',w*.5,136)
  ctx.fillStyle='#d4c5aa'
  ctx.font='italic 20px Georgia, serif'
  ctx.fillText('Octave Corbeau’s Sawmill - 6 m Below',w*.5,196)
 })
 if(tex)tex.wrapS=tex.wrapT=T.ClampToEdgeWrapping
 return tex
}

// Weathered silt-stained carved 1864 date slab
function makeDateStoneTex(){
 const tex=makeCanvas(256,128,(ctx,w,h)=>{
  ctx.fillStyle='#4a5248'
  ctx.fillRect(0,0,w,h)
  const rng=seeded(1864)
  for(let i=0;i<40;i++){
   ctx.fillStyle=i%2?'rgba(38,56,34,0.34)':'rgba(92,82,58,0.28)'
   ctx.beginPath();ctx.ellipse(rng()*w,rng()*h,18+rng()*20,8+rng()*12,rng()*PI,0,PI*2);ctx.fill()
  }
  ctx.strokeStyle='rgba(20,24,20,0.65)'
  ctx.lineWidth=5
  ctx.strokeRect(10,10,w-20,h-20)
  ctx.fillStyle='#c4c8b4'
  ctx.textAlign='center'
  ctx.textBaseline='middle'
  ctx.font='bold 60px Georgia, serif'
  ctx.fillText('1864',w*.5,h*.54)
 })
 if(tex)tex.wrapS=tex.wrapT=T.ClampToEdgeWrapping
 return tex
}

function makePortholeTex(){
 const tex=makeCanvas(128,128,(ctx,w,h)=>{
  const g=ctx.createRadialGradient(w*.5,h*.5,6,w*.5,h*.5,w*.5)
  g.addColorStop(0,'#fff0bd')
  g.addColorStop(.55,'#e89a38')
  g.addColorStop(1,'#5e3412')
  ctx.fillStyle=g
  ctx.fillRect(0,0,w,h)
 })
 if(tex)tex.wrapS=tex.wrapT=T.ClampToEdgeWrapping
 return tex
}

// Exact Ice-Hut Hamlet soft lacy broken wave-foam texture (feathered edges, zero solid blobs!)
function makeFoamTex(seed=71){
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
   g.addColorStop(0,`rgba(244,250,255,${peak.toFixed(2)})`)
   g.addColorStop(.45,`rgba(226,240,250,${(peak*.38).toFixed(2)})`)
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
  g.addColorStop(.26,'rgba(255,204,116,0.34)')
  g.addColorStop(.58,'rgba(255,156,64,0.09)')
  g.addColorStop(1,'rgba(255,130,40,0)')
  ctx.fillStyle=g
  ctx.fillRect(0,0,w,h)
 })
 if(tex)tex.wrapS=tex.wrapT=T.ClampToEdgeWrapping
 return tex
}

function makeSmokeTex(){
 const tex=makeCanvas(128,128,(ctx,w,h)=>{
  const g=ctx.createRadialGradient(w*.5,h*.5,4,w*.5,h*.5,w*.48)
  g.addColorStop(0,'rgba(244,242,236,0.60)')
  g.addColorStop(.5,'rgba(226,226,220,0.22)')
  g.addColorStop(1,'rgba(216,216,212,0)')
  ctx.fillStyle=g
  ctx.fillRect(0,0,w,h)
 })
 if(tex)tex.wrapS=tex.wrapT=T.ClampToEdgeWrapping
 return tex
}

function makeBurgeeTex(){
 const tex=makeCanvas(256,128,(ctx,w,h)=>{
  ctx.fillStyle='#a82c22'
  ctx.fillRect(0,0,w,h)
  ctx.fillStyle='#e8b642'
  ctx.fillRect(0,h*.36,w,h*.28)
  ctx.fillStyle='#215e66'
  ctx.fillRect(0,0,w*.32,h)
  ctx.strokeStyle='#f2d88c'
  ctx.lineWidth=6
  ctx.beginPath();ctx.arc(w*.16,h*.5,24,0,PI*2);ctx.stroke()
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

// Rough chipped granite block (organic vertex jitter so zero stone ever reads like clean tile!)
function pushRoughStone(list,w,h,d,x,y,z,rx=0,ry=0,rz=0,seed=1,chipped=.10){
 const g=new T.BoxGeometry(w,h,d,3,2,3)
 const rng=seeded(seed)
 const pos=g.attributes.position
 const vMap=new Map()
 for(let i=0;i<pos.count;i++){
  const px=pos.getX(i),py=pos.getY(i),pz=pos.getZ(i)
  const k=`${Math.round(px*50)},${Math.round(py*50)},${Math.round(pz*50)}`
  let off=vMap.get(k)
  if(!off){
   off=[(rng()-.5)*w*chipped,(rng()-.5)*h*chipped,(rng()-.5)*d*chipped]
   vMap.set(k,off)
  }
  pos.setXYZ(i,px+off[0],py+off[1],pz+off[2])
 }
 if(rx)g.rotateX(rx);if(ry)g.rotateY(ry);if(rz)g.rotateZ(rz)
 g.translate(x,y,z)
 g.computeVertexNormals()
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

function pushSphere(list,r,ws,hs,x,y,z,sx=1,sy=1,sz=1,rx=0,ry=0,rz=0){
 const g=new T.SphereGeometry(r,ws,hs)
 g.scale(sx,sy,sz)
 if(rx)g.rotateX(rx);if(ry)g.rotateY(ry);if(rz)g.rotateZ(rz)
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

function buildGlassWellScow(kit){
 const host=new T.Group()
 host.name='glass-well-scow'
 kit.root.add(host)
 const disposables=[]
 const track=x=>{disposables.push(x);return x}

 // Procedural textures
 const deckTex=track(makePlankTex('#886d4d','#3c2c1d','rgba(44,30,18,0.22)',10))
 const darkWoodTex=track(makePlankTex('#483828','#201710','rgba(20,14,10,0.30)',8))
 const hullTex=track(makeTarHullTex())
 const roughStoneTex=track(makeRoughRiverStoneTex(91))
 const drownedWoodTex=track(makeDrownedTimberTex())
 const siltFloorTex=track(makeRiverbedSiltTex())
 const abyssVoidTex=track(makeAbyssVoidTex())
 const shaftTex=track(makeLightShaftTex())
 const moteTex=track(makeMoteTex())
 const pikeTex=track(makePikeTex())
 const awningTex=track(makeAwningTex())
 const cabinTex=track(makeCabinSidingTex())
 const copperRoofTex=track(makeCopperRoofTex())
 const signTex=track(makeMillSignTex())
 const dateStoneTex=track(makeDateStoneTex())
 const portTex=track(makePortholeTex())
 const foamTexA=track(makeFoamTex(71))
 const foamTexB=track(makeFoamTex(193))
 const haloTex=track(makeHaloTex())
 const smokeTex=track(makeSmokeTex())
 const burgeeTex=track(makeBurgeeTex())

 // Shared TSL underwater optics uniforms (updated every frame in exact world coordinates!)
 const uWellCenter=uniform(new T.Vector3(0,1.84,0))
 const uLanternWorld=uniform(new T.Vector3(0,2.2,0))
 const uLanternGlow=uniform(0.0) // starts strictly DIM (0.0) -> blooms to 1.0 when lantern lowers!
 const uSunDay=uniform(1.0)
 const uWaterTime=uniform(0.0)

 // TSL Deep-River Underwater Material Builder (linear WebGPU colour space!):
 // Simulates 4-6 m of dark Canadian-Shield river water falling off steeply from deep blue-green
 // near the glass into pitch-dark abyssal black below, with crisp directional rock sculpting,
 // upper-water sunlit caustic ripples, rotation-invariant perimeter void dissolution, AND a
 // dramatic warm golden reveal cone radiating from the live moving copper drop-lantern!
 function makeDeepRiverMat({map=null,tint=[1,1,1],uvScale=1,side=T.FrontSide,glint=0,isAbyss=false,fishLift=0}={}) {
  const mat=track(new T.MeshBasicNodeMaterial({side}))
  const rel=positionWorld.sub(uWellCenter)
  // Map local pit depth (-0.04..-1.76) cleanly into virtual 0.2 m .. 6.2 m river depth!
  const depthM=clamp(rel.y.negate().sub(.04).mul(3.55),0.0,6.4)
  // Rotation-invariant horizontal distance from well centre so outer walls melt into endless river void!
  const rHoriz=length(vec3(rel.x,float(0.0),rel.z))
  const edgeDark=smoothstep(2.05,3.15,rHoriz)

  const baseTex=map?texture(map,uv().mul(uvScale)).rgb:vec3(1,1,1)
  const albedo=baseTex.mul(vec3(tint[0],tint[1],tint[2]))

  // True linear WebGPU dark blue-green river column falling off into midnight abyssal black!
  const shallowWater=mix(vec3(0.0010,0.0046,0.0064),vec3(0.0038,0.0220,0.0230),uSunDay)
  const deepAbyss=mix(vec3(0.0002,0.0010,0.0016),vec3(0.0006,0.0040,0.0056),uSunDay)
  const waterCol=mix(shallowWater,deepAbyss,clamp(depthM.mul(0.20),0.0,1.0))

  // Directional river sunlight + strong normal sculpting so rough granite reads craggy, never smooth!
  const sunDir=normalize(vec3(-0.34,0.88,-0.32))
  const nSun=clamp(dot(normalWorld,sunDir),0.0,1.0)
  const nTop=clamp(normalWorld.y,0.0,1.0)
  const nShade=nSun.mul(0.76).add(nTop.mul(0.20)).add(0.06)

  // Steep Beer-Lambert daylight extinction: upper ledges & pike catch sun, 4-6 m wheel starts DIM & ghostly!
  const sunReach=exp(depthM.mul(fishLift>0?-0.52:-0.96)).mul(mix(float(0.025),float(1.18+fishLift),uSunDay))
  // Soft organic sunlight caustics shimmering in the top 3 m
  const cx=rel.x.mul(2.8).add(uWaterTime.mul(0.45))
  const cz=rel.z.mul(2.6).sub(uWaterTime.mul(0.38))
  const causticWave=sin(cx.add(sin(cz.mul(1.3)))).mul(cos(cz.sub(cos(cx.mul(1.2))))).mul(0.5).add(0.5)
  const caustic=causticWave.mul(causticWave).mul(exp(depthM.mul(-0.95))).mul(uSunDay).mul(0.44).mul(nTop)
  const sunLit=vec3(0.14,0.44,0.38).mul(sunReach.mul(nShade).add(caustic))

  // THE REVEAL: Warm golden copper drop-lantern slicing through the dark blue-green river depths!
  const toL=uLanternWorld.sub(positionWorld)
  const dL=length(toL)
  const lDir=normalize(toL)
  const lDiff=clamp(dot(normalWorld,lDir).mul(0.76).add(0.24),0.12,1.0)
  const lFall=exp(dL.mul(-0.76)).mul(uLanternGlow)
  const lanternLit=vec3(2.35,1.26,0.36).mul(lFall.mul(lDiff).mul(2.45+glint))

  const surfScale=isAbyss?float(0.22):float(1.0)
  const surface=albedo.mul(sunLit.add(lanternLit).add(vec3(0.002,0.007,0.008))).mul(surfScale)

  // Volumetric blue-green water-column murk -> golden lantern punches cleanly through the gloom!
  const murkBase=clamp(float(1.0).sub(exp(depthM.mul(fishLift>0?-0.38:-0.62))),0.0,0.96)
  const murk=murkBase.mul(clamp(float(1.0).sub(lFall.mul(0.86)),0.05,1.0))
  const warmScatter=vec3(0.28,0.14,0.03).mul(exp(dL.mul(-1.05)).mul(uLanternGlow).mul(0.36))
  const litCol=mix(surface,waterCol,murk).add(warmScatter)
  // Dissolve pit edges seamlessly into pitch-dark deep river void (ZERO rectangular pool walls!)
  const edgeCol=isAbyss?deepAbyss.mul(0.35):deepAbyss.mul(0.55)
  const finalCol=mix(litCol,edgeCol,isAbyss?clamp(edgeDark.add(0.45),0.0,0.95):edgeDark.mul(0.82))
  mat.colorNode=vec4(finalCol,float(1.0))
  return mat
 }

 // Underwater TSL materials (all share exact live 4-6 m depth falloff & copper lantern reveal!)
 const matAbyssWall=makeDeepRiverMat({map:abyssVoidTex,tint:[.42,.52,.50],uvScale:1,side:T.DoubleSide,isAbyss:true})
 const matRiverFloor=makeDeepRiverMat({map:siltFloorTex,tint:[.62,.70,.64],uvScale:2.8})
 const matUWStone=makeDeepRiverMat({map:roughStoneTex,tint:[.98,1.0,.92],uvScale:2.2})
 const matUWDateStone=makeDeepRiverMat({map:dateStoneTex,tint:[1.15,1.12,.98],uvScale:1,glint:.4})
 const matUWWheel=makeDeepRiverMat({map:drownedWoodTex,tint:[1.18,1.05,.86],uvScale:1.4,glint:.25})
 const matUWIron=makeDeepRiverMat({tint:[.38,.40,.38],glint:.3})
 const matUWBrass=makeDeepRiverMat({tint:[1.28,.96,.42],glint:1.6})
 const matUWWeed=makeDeepRiverMat({tint:[.24,.46,.22],side:T.DoubleSide})
 const matUWSilt=makeDeepRiverMat({map:siltFloorTex,tint:[.62,.58,.44],uvScale:1.8})
 const matPike=makeDeepRiverMat({map:pikeTex,tint:[1.22,1.25,1.08],side:T.DoubleSide,glint:.45,fishLift:.55})

 // Above-water materials
 const matDeck=track(new T.MeshStandardMaterial({map:deckTex,roughness:.86,metalness:.03}))
 const matDarkWood=track(new T.MeshStandardMaterial({map:darkWoodTex,roughness:.90,metalness:.04}))
 const matHull=track(new T.MeshStandardMaterial({map:hullTex,roughness:.84,metalness:.06}))
 const matIronRed=track(new T.MeshStandardMaterial({color:0x9e3226,roughness:.66,metalness:.14}))
 const matOchre=track(new T.MeshStandardMaterial({color:0xcf9a38,roughness:.76,metalness:.06}))
 const matTrim=track(new T.MeshStandardMaterial({color:0xeee3cc,roughness:.80,metalness:.02}))
 const matBrass=track(new T.MeshStandardMaterial({color:0xdca944,roughness:.30,metalness:.84}))
 const matCopper=track(new T.MeshStandardMaterial({color:0xc66b3c,roughness:.34,metalness:.80}))
 const matIron=track(new T.MeshStandardMaterial({color:0x2b2d30,roughness:.60,metalness:.66}))
 const matRope=track(new T.MeshStandardMaterial({color:0xa38a62,roughness:.92,metalness:.02}))
 const matWeed=track(new T.MeshStandardMaterial({color:0x2d5830,roughness:.88,metalness:.02}))
 const matPierStone=track(new T.MeshStandardMaterial({map:roughStoneTex,roughness:.94,metalness:.03}))
 const matCabin=track(new T.MeshStandardMaterial({map:cabinTex,roughness:.86,metalness:.03}))
 const matCopperRoof=track(new T.MeshStandardMaterial({map:copperRoofTex,roughness:.56,metalness:.36}))
 const matAwning=track(new T.MeshStandardMaterial({map:awningTex,roughness:.86,metalness:.02,side:T.DoubleSide}))
 const matSign=track(new T.MeshStandardMaterial({map:signTex,roughness:.82,metalness:.02}))
 const matPort=track(new T.MeshStandardMaterial({
  map:portTex,emissive:0xffab44,emissiveMap:portTex,emissiveIntensity:.30,roughness:.32,metalness:.08
 }))
 // Crystal-clear viewing plate glass (subtle dark river reflection tint, zero foggy glare!)
 const matGlass=track(new T.MeshBasicMaterial({
  color:0x2e6468,transparent:true,opacity:.07,depthWrite:false
 }))
 const matShaft=track(new T.MeshBasicMaterial({
  map:shaftTex,color:0xa8ece0,transparent:true,opacity:.52,
  blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide
 }))
 const matBurgee=track(new T.MeshStandardMaterial({map:burgeeTex,roughness:.82,metalness:.02,side:T.DoubleSide}))
 const matFoamA=track(new T.MeshBasicMaterial({map:foamTexA,color:0xf2f7fc,transparent:true,opacity:.42,depthWrite:false,side:T.DoubleSide}))
 const matFoamB=track(new T.MeshBasicMaterial({map:foamTexB,color:0xecf4fa,transparent:true,opacity:.36,depthWrite:false,side:T.DoubleSide}))

 // Static geometry buckets
 const gDeck=[],gDark=[],gHull=[],gRed=[],gOchre=[],gTrim=[]
 const gBrass=[],gCopper=[],gIron=[],gRope=[],gWeed=[],gPierStone=[],gCabin=[],gCRoof=[],gPort=[]
 // Underwater static buckets
 const gUWStone=[],gUWSilt=[],gUWIron=[],gUWBrass=[],gUWWood=[]

 // ── 1. MAIN RAISED OBSERVATION DECK (local y = 0, world y = +1.84) & TARRED SCOW HULL ──
 pushDeckBox(gDeck,3.0,.18,14.4,-3.8,-.09,0,false)
 pushDeckBox(gDeck,3.0,.18,14.4,3.8,-.09,0,false)
 pushDeckBox(gDeck,4.6,.18,4.2,0,-.09,-5.1,false)
 pushDeckBox(gDeck,4.6,.18,4.2,0,-.09,5.1,false)

 const hullH=2.50,hullCY=-1.10
 pushBox(gHull,.36,hullH,14.6,-5.22,hullCY,0)
 pushBox(gHull,.36,hullH,14.6,5.22,hullCY,0)
 pushBox(gHull,10.8,hullH,.36,0,hullCY,-7.22)
 pushBox(gHull,10.8,hullH,.36,0,hullCY,7.22)

 {
  const bowShape=new T.Shape()
  bowShape.moveTo(0,.14);bowShape.lineTo(1.35,.06);bowShape.lineTo(.42,-2.25);bowShape.lineTo(0,-2.35);bowShape.closePath()
  const bowN=new T.ExtrudeGeometry(bowShape,{depth:10.6,bevelEnabled:false})
  bowN.translate(0,0,-5.3);bowN.rotateY(PI*.5);bowN.translate(0,0,-7.22)
  gHull.push(normalizeGeo(bowN))
  const bowS=new T.ExtrudeGeometry(bowShape,{depth:10.6,bevelEnabled:false})
  bowS.translate(0,0,-5.3);bowS.rotateY(-PI*.5);bowS.translate(0,0,7.22)
  gHull.push(normalizeGeo(bowS))
  pushDeckBox(gDeck,10.4,.14,1.35,0,-.02,-7.85,false)
  pushDeckBox(gDeck,3.8,.14,1.25,-3.3,-.02,7.80,false)
  pushDeckBox(gDeck,3.8,.14,1.25,3.3,-.02,7.80,false)
 }

 for(const sx of [-1,1]){
  pushBox(gRed,.16,.18,15.8,sx*5.42,-.18,0)
  pushBox(gOchre,.12,.14,15.5,sx*5.40,.14,0)
  pushBox(gDark,.22,.20,15.0,sx*5.42,-1.10,0)
  for(const kz of [-6.0,-3.2,0,3.2,6.0]){
   pushBox(gDark,.16,2.10,.22,sx*5.44,-.95,kz)
  }
 }
 pushBox(gRed,10.9,.18,.18,0,-.12,-8.52)
 pushBox(gOchre,10.8,.14,.14,0,.14,-8.48)
 pushBox(gRed,10.9,.18,.18,0,-.12,8.48)
 for(let i=0;i<14;i++){
  const z=-6.5+i*1.0
  pushBox(gWeed,.09,.44,.22,-5.45,-1.88,z,0,.2*i,.12)
  pushBox(gWeed,.09,.44,.22,5.45,-1.88,z,0,-.2*i,-.12)
 }

 // ── 2. STERN SKIFF-BOARDING DOCK (local y = -1.44, world y = +0.40) & 3 OAK BOARDING STEPS ──
 pushDeckBox(gDeck,4.8,.18,2.9,0,-1.53,10.6,false)
 pushBox(gHull,4.9,.95,3.0,0,-2.02,10.6)
 pushBox(gRed,5.0,.14,.16,0,-1.52,12.08)
 for(const sx of [-1,1]){
  pushBox(gRed,.16,.14,3.0,sx*2.44,-1.52,10.6)
  for(const bz of [9.5,11.7]){
   pushCyl(gDark,.12,.14,.52,8,sx*2.1,-1.20,bz)
   pushCyl(gRope,.18,.18,.10,9,sx*2.1,-1.36,bz)
  }
 }
 for(const [sz,sy] of [[8.95,-1.08],[8.25,-.72],[7.55,-.36]]){
  pushDeckBox(gDeck,2.8,.16,.76,0,sy-.08,sz,false)
  pushBox(gDark,2.76,.36,.12,0,sy-.24,sz+.34)
 }
 for(const sx of [-1,1]){
  pushBeam(gDark,[sx*1.42,-1.44,9.35],[sx*1.42,0,7.15],.09,.09,6)
  pushCyl(gBrass,.04,.045,.95,7,sx*1.42,-.98,9.35)
  pushCyl(gBrass,.04,.045,.95,7,sx*1.42,.46,7.15)
  pushBeam(gBrass,[sx*1.42,-.52,9.35],[sx*1.42,.92,7.15],.034,.034,7)
 }
 for(const [a,b] of [
  [[-5.05,-6.9],[-5.05,6.9]],[[5.05,-6.9],[5.05,6.9]],
  [[-5.05,-6.9],[5.05,-6.9]],[[-5.05,6.9],[-1.45,6.9]],[[1.45,6.9],[5.05,6.9]]
 ]){
  const segs=4
  for(let k=0;k<=segs;k++){
   const u=k/segs
   const px=a[0]+(b[0]-a[0])*u,pz=a[1]+(b[1]-a[1])*u
   pushCyl(gDark,.055,.065,.94,6,px,.47,pz)
   pushSphere(gBrass,.068,7,6,px,.95,pz)
  }
  pushBeam(gRope,[a[0],.86,a[1]],[b[0],.86,b[1]],.030,.030,6)
  pushBeam(gRope,[a[0],.46,a[1]],[b[0],.46,b[1]],.022,.022,5)
 }

 // ── 3. DEEP 4-6 m SUBMERGED 1864 MILL-RACE INSIDE THE GLASS WELL (TSL ABYSS + LANTERN REVEAL!) ──
 const weedFronds=[]
 const siltMotes=[]
 const shaftMeshes=[]
 let pikeGroup=null,pikeMid=null,pikeTail=null,perchGroup=null
 {
  const pitW=4.6,pitD=6.0,pitTop=-.06,pitBot=-1.75,pitH=pitTop-pitBot
  // Pitch-dark abyssal void perimeter & deep silt riverbed (ZERO grid walls!)
  const wallN=new T.Mesh(track(new T.PlaneGeometry(pitW,pitH)),matAbyssWall)
  wallN.position.set(0,(pitTop+pitBot)*.5,-pitD*.5)
  host.add(wallN)
  const wallS=new T.Mesh(track(new T.PlaneGeometry(pitW,pitH)),matAbyssWall)
  wallS.rotation.y=PI;wallS.position.set(0,(pitTop+pitBot)*.5,pitD*.5)
  host.add(wallS)
  const wallW=new T.Mesh(track(new T.PlaneGeometry(pitD,pitH)),matAbyssWall)
  wallW.rotation.y=PI*.5;wallW.position.set(-pitW*.5,(pitTop+pitBot)*.5,0)
  host.add(wallW)
  const wallE=new T.Mesh(track(new T.PlaneGeometry(pitD,pitH)),matAbyssWall)
  wallE.rotation.y=-PI*.5;wallE.position.set(pitW*.5,(pitTop+pitBot)*.5,0)
  host.add(wallE)
  const floorM=new T.Mesh(track(new T.PlaneGeometry(pitW,pitD)),matRiverFloor)
  floorM.rotation.x=-PI*.5;floorM.position.set(0,pitBot,0)
  host.add(floorM)

  // Irregular rough-hewn 1864 Shield granite mill-race piers (stacked organic chipped boulders, NOT clean boxes!)
  let stSeed=401
  function buildRoughPier(px,pz){
   const rng=seeded(stSeed++)
   for(let row=0;row<4;row++){
    const bh=.28+rng()*.07
    const bw=.88-row*.06+(rng()-.5)*.14
    const bd=.84-row*.04+(rng()-.5)*.14
    const ox=(rng()-.5)*.10,oz=(rng()-.5)*.10
    const ry=(rng()-.5)*.16
    pushRoughStone(gUWStone,bw,bh,bd,px+ox,-1.62+row*.29,pz+oz,(rng()-.5)*.06,ry,(rng()-.5)*.06,stSeed++,0.14)
   }
   // Soft river-silt pillow settled atop each mossy granite pier ledge!
   pushSphere(gUWSilt,.38,8,6,px,-.66,pz,1.15,.22,1.05)
  }
  buildRoughPier(-1.82,-1.68)
  buildRoughPier(1.80,-1.72)
  buildRoughPier(-1.78,1.62)
  buildRoughPier(1.84,1.56)

  // North Mill-Race Arch (mostly intact rough-hewn 1864 masonry with irregular weathered voussoirs!)
  for(let i=0;i<9;i++){
   const u=(i+.5)/9
   const ang=PI*(.12+u*.76)
   const ax=-cosM(ang)*1.46
   const ay=-1.36+sinM(ang)*.72
   const jitter=(i%3-1)*.03
   pushRoughStone(gUWStone,.42+jitter,.30+(i%2)*.04,.74+jitter,ax,ay,-1.70+jitter,(i%2-.5)*.04,(i%3-1)*.05,PI*.5-ang,500+i,0.14)
  }
  // Carved weathered "1864" granite date slab tilted toward the glass on the north arch crown
  const dateStone=new T.Mesh(track(new T.BoxGeometry(.84,.16,.48)),matUWDateStone)
  dateStone.position.set(0,-.74,-1.56)
  dateStone.rotation.set(-.58,.05,-.04)
  host.add(dateStone)

  // Organic jagged dark canyon-ledge rocks framing the outer pit margins (breaks any straight pool edges!)
  for(const [bx,by,bz,bw,bh,bd,ry,sd] of [
   [-2.20,-1.18,-2.45,1.15,.95,1.20,.32,651],
   [2.18,-1.22,-2.40,1.20,.90,1.15,-.40,652],
   [-2.22,-1.26,0.10,1.05,.88,1.55,.15,653],
   [2.24,-1.24,-0.25,1.10,.92,1.60,-.20,654],
   [-2.15,-1.18,2.45,1.20,.96,1.25,-.28,655],
   [2.16,-1.22,2.42,1.15,.90,1.20,.36,656],
   [0.05,-1.36,-2.72,2.10,.78,.95,.06,657],
   [-0.12,-1.40,2.74,2.05,.72,.92,-.08,658]
  ]){
   pushRoughStone(gUWStone,bw,bh,bd,bx,by,bz,(sd%3-1)*.08,ry,(sd%2-.5)*.08,sd,0.20)
  }

  // South Mill-Race Arch - PARTIALLY COLLAPSED! Jagged broken stone teeth & tumbled granite rubble on the silt bed!
  for(const i of [0,1,2,6,7,8]){
   const u=(i+.5)/9
   const ang=PI*(.12+u*.76)
   const ax=-cosM(ang)*1.46
   const ay=-1.36+sinM(ang)*.72
   const droop=(i===2?.14:i===6?-.14:0)
   pushRoughStone(gUWStone,.42,.29,.72,ax,ay-(i===2||i===6?.05:0),1.58,0,(i%2-.5)*.08,PI*.5-ang+droop,540+i,0.16)
  }
  // Fallen broken arch keystone & granite rubble mound tumbled onto the riverbed below the collapsed south arch!
  for(const [rx,ry,rz,rw,rh,rd,ryaw,rtilt,sd] of [
   [-.36,-1.62,1.62,.52,.28,.46,.42,.28,601],
   [.24,-1.60,1.48,.46,.32,.40,-.35,-.22,602],
   [-.05,-1.66,1.88,.44,.24,.38,.85,.15,603],
   [-1.55,-1.64,-2.35,.64,.30,.54,.30,.12,604],
   [1.48,-1.62,-2.28,.58,.32,.48,-.48,.18,605],
   [-1.42,-1.65,.35,.48,.24,.44,.22,.10,606],
   [1.56,-1.64,-.85,.54,.26,.46,-.62,.14,607]
  ]){
   pushRoughStone(gUWStone,rw,rh,rd,rx,ry,rz,rtilt,ryaw,rtilt*.5,sd,0.18)
   pushSphere(gUWSilt,rw*.55,7,5,rx+.08,ry+rh*.38,rz-.05,1.2,.24,1.1)
  }

  // Sunken splintered cedar mill-flume beams, rusted iron bevel gears, sunken brass mill-bell & riveted strongbox
  pushBeam(gUWWood,[-1.55,-1.56,-2.55],[1.15,-1.50,-2.15],.11,.09,6)
  pushBeam(gUWWood,[-1.48,-1.60,2.22],[.92,-1.44,2.45],.12,.10,6)
  pushBeam(gUWWood,[1.10,-1.58,-1.25],[1.65,-1.32,.85],.09,.08,6)
  pushCyl(gUWIron,.44,.44,.14,12,1.22,-1.58,-.28,.24,0,.18)
  pushCyl(gUWIron,.28,.28,.16,10,1.48,-1.46,.34,.12,0,-.22)
  // Gleaming sunken brass 1864 mill-bell & strongbox (hidden in deep gloom until copper lantern lowers!)
  pushCone(gUWBrass,.24,.36,10,.98,-1.50,.82,.45,.3,-.2)
  pushSphere(gUWBrass,.13,8,7,.98,-1.38,.82)
  pushBox(gUWIron,.68,.38,.44,-1.18,-1.54,.92,0,.38,.08)
  pushBox(gUWBrass,.70,.05,.46,-1.18,-1.43,.92,0,.38,.08)

  // GIANT SUBMERGED BROKEN 1864 OVERSHOT TIMBER WATERWHEEL (sits deep in the dark gloom, revealed by copper lantern!)
  const wheelGroup=new T.Group()
  wheelGroup.position.set(-.06,-1.26,-.10)
  wheelGroup.rotation.set(.10,.26,.18)
  host.add(wheelGroup)
  host.userData.wheelGroup=wheelGroup
  {
   const ww=[],wi=[],wg=[],ws=[]
   const R=.82,W=1.32
   for(const sx of [-W*.48,W*.48]){
    for(let i=0;i<16;i++){
     if(sx>0&&i===5)continue
     const a0=i/16*PI*2,a1=(i+1)/16*PI*2,am=(a0+a1)*.5
     const segLen=2*R*sinM(PI/16)+.03
     pushBox(ww,.09,.15,segLen,sx,sinM(am)*R,cosM(am)*R,am,0,0)
    }
    for(let i=0;i<8;i++){
     const a=i/8*PI*2
     pushBeam(ww,[sx,0,0],[sx,sinM(a)*R,cosM(a)*R],.048,.040,5)
    }
   }
   for(let i=0;i<14;i++){
    if(i===3||i===5||i===10)continue
    const a=i/14*PI*2
    pushBox(ww,W-.06,.055,.19,0,sinM(a)*(R-.04),cosM(a)*(R-.04),a+.45,0,0)
    if(i%2===0){
     pushBox(wg,.28,.38,.06,(i%4?-.32:.28),sinM(a)*R-.14,cosM(a)*R,0,i,.22)
     pushSphere(ws,.16,6,5,(i%3-1)*.25,sinM(a)*(R-.02),cosM(a)*(R-.02),1.6,.22,.7)
    }
   }
   pushCyl(wi,.12,.12,W+.62,10,0,0,0,0,0,PI*.5)
   pushCyl(wi,.22,.22,.15,10,-W*.48,0,0,0,0,PI*.5)
   pushCyl(wi,.22,.22,.15,10,W*.48,0,0,0,0,PI*.5)
   const mW=finishParts(ww,matUWWheel,disposables,false)
   const mI=finishParts(wi,matUWIron,disposables,false)
   const mG=finishParts(wg,matUWWeed,disposables,false)
   const mS=finishParts(ws,matUWSilt,disposables,false)
   if(mW)wheelGroup.add(mW)
   if(mI)wheelGroup.add(mI)
   if(mG)wheelGroup.add(mG)
   if(mS)wheelGroup.add(mS)
  }

  // 18 Long Organic Swaying River-Weed Ribbons streaming slowly in the French River current!
  const wRng=seeded(777)
  for(let i=0;i<18;i++){
   const wx=(wRng()-.5)*3.6,wz=(wRng()-.5)*4.8
   const wy=-1.68+(i<6?.72:0)
   const h=.42+wRng()*.46
   const geo=track(new T.PlaneGeometry(.11+wRng()*.07,h,1,4))
   geo.translate(0,h*.5,0)
   const basePos=new Float32Array(geo.attributes.position.array)
   const m=new T.Mesh(geo,matUWWeed)
   m.position.set(wx,wy,wz)
   m.rotation.y=wRng()*PI
   host.add(m)
   weedFronds.push({geo,basePos,h,ph:wRng()*PI*2,spd:.9+wRng()*.7})
  }

  // SWIMMING 3D TROPHY FRENCH RIVER NORTHERN PIKE (articulated S-wave swimming tail!)
  pikeGroup=new T.Group()
  pikeGroup.position.set(0,-.44,.2)
  pikeGroup.scale.setScalar(1.25)
  host.add(pikeGroup)
  {
   const bodyGeo=track(new T.SphereGeometry(.09,10,8))
   bodyGeo.scale(.65,.85,3.2)
   pikeGroup.add(new T.Mesh(bodyGeo,matPike))
   const snoutGeo=track(new T.ConeGeometry(.055,.22,8))
   snoutGeo.rotateX(PI*.5);snoutGeo.scale(1.0,.52,1.0);snoutGeo.translate(0,-.005,.34)
   pikeGroup.add(new T.Mesh(snoutGeo,matPike))
   for(const sx of [-1,1]){
    const finG=track(new T.PlaneGeometry(.14,.08))
    finG.rotateX(-PI*.42);finG.rotateY(sx*.45);finG.translate(sx*.08,-.03,.12)
    pikeGroup.add(new T.Mesh(finG,matPike))
   }
   pikeMid=new T.Group()
   pikeMid.position.set(0,0,-.24)
   pikeGroup.add(pikeMid)
   const midG=track(new T.ConeGeometry(.072,.32,8))
   midG.rotateX(-PI*.5);midG.scale(.62,.90,1.0);midG.translate(0,0,-.15)
   pikeMid.add(new T.Mesh(midG,matPike))
   const dorsG=track(new T.PlaneGeometry(.02,.18))
   dorsG.rotateY(PI*.5);dorsG.scale(1,1,1.3);dorsG.translate(0,.07,-.14)
   pikeMid.add(new T.Mesh(dorsG,matPike))
   pikeTail=new T.Group()
   pikeTail.position.set(0,0,-.28)
   pikeMid.add(pikeTail)
   const tailShape=new T.Shape()
   tailShape.moveTo(0,0);tailShape.lineTo(-.16,.11);tailShape.lineTo(-.09,0);tailShape.lineTo(-.16,-.11);tailShape.closePath()
   const tailG=track(new T.ShapeGeometry(tailShape))
   tailG.rotateY(PI*.5)
   pikeTail.add(new T.Mesh(tailG,matPike))
  }

  // Smaller shadow perch cruising mid-water near the north arch!
  perchGroup=new T.Group()
  perchGroup.position.set(.85,-.64,-.75)
  perchGroup.scale.setScalar(1.20)
  host.add(perchGroup)
  {
   const pb=track(new T.SphereGeometry(.055,8,6))
   pb.scale(.55,1.05,2.3)
   perchGroup.add(new T.Mesh(pb,matPike))
   const pt=track(new T.PlaneGeometry(.12,.09))
   pt.rotateY(PI*.5);pt.translate(0,0,-.16)
   perchGroup.add(new T.Mesh(pt,matPike))
  }

  // 5 Crossed Diagonal Volumetric Sunlight Shafts slanting cleanly into the dark river abyss (visible straight down!)
  for(const [sx,sz,w,h,ry] of [
   [-.95,-.85,1.75,2.15,.18],
   [.80,-.30,1.65,2.15,-.14],
   [-.15,.55,1.80,2.10,.10],
   [.55,1.10,1.55,2.05,-.22],
   [-1.05,.90,1.45,2.00,.24]
  ]){
   const sg=track(new T.PlaneGeometry(w,h))
   const sm=new T.Mesh(sg,matShaft)
   sm.position.set(sx,-.80,sz)
   sm.rotation.set(.62,ry,.22)
   host.add(sm)
   shaftMeshes.push({m:sm,baseX:sx,ph:sx*2+sz})
  }

  // 72 Slow Drifting Underwater Silt & Plankton Particles catching sunbeams & lantern glow!
  const mRng=seeded(909)
  const moteMatDay=track(new T.SpriteMaterial({
   map:moteTex,color:0xb8ece0,transparent:true,opacity:.48,
   blending:T.AdditiveBlending,depthWrite:false
  }))
  const moteMatGold=track(new T.SpriteMaterial({
   map:moteTex,color:0xffd888,transparent:true,opacity:.56,
   blending:T.AdditiveBlending,depthWrite:false
  }))
  host.userData.moteMatDay=moteMatDay
  host.userData.moteMatGold=moteMatGold
  for(let i=0;i<72;i++){
   const sp=new T.Sprite(i%3===0?moteMatGold:moteMatDay)
   const sc=.028+mRng()*.042
   sp.scale.set(sc,sc,1)
   const mx=(mRng()-.5)*4.1,my=-.16-mRng()*1.42,mz=(mRng()-.5)*5.4
   sp.position.set(mx,my,mz)
   host.add(sp)
   siltMotes.push({sp,mx,my,mz,spd:.05+mRng()*.09,ph:mRng()*PI*2})
  }

  // CRYSTAL PLATE-GLASS VIEWING FLOOR + RIVETED BRASS MULLIONS + WAIST-HIGH BRASS RAILING!
  const glassPane=new T.Mesh(track(new T.PlaneGeometry(pitW,pitD)),matGlass)
  glassPane.rotation.x=-PI*.5
  glassPane.position.set(0,-.04,0)
  host.add(glassPane)
  pushBox(gIron,pitW+.28,.12,.14,0,.02,-pitD*.5-.06)
  pushBox(gIron,pitW+.28,.12,.14,0,.02,pitD*.5+.06)
  pushBox(gIron,.14,.12,pitD+.28,-pitW*.5-.06,.02,0)
  pushBox(gIron,.14,.12,pitD+.28,pitW*.5+.06,.02,0)
  pushBox(gBrass,.11,.08,pitD,0,-.02,0)
  pushBox(gBrass,pitW,.08,.11,0,-.02,-1.0)
  pushBox(gBrass,pitW,.08,.11,0,-.02,1.0)
  const railH=.88
  const railSegs=[
   [[-2.42,-3.12],[2.42,-3.12]],
   [[-2.42,-3.12],[-2.42,3.12]],
   [[2.42,-3.12],[2.42,3.12]],
   [[-2.42,3.12],[-.82,3.12]],
   [[.82,3.12],[2.42,3.12]]
  ]
  for(const [a,b] of railSegs){
   const d=Math.hypot(b[0]-a[0],b[1]-a[1])
   const n=Math.max(1,Math.round(d/2.2))
   for(let k=0;k<=n;k++){
    const u=k/n
    const px=a[0]+(b[0]-a[0])*u,pz=a[1]+(b[1]-a[1])*u
    pushCyl(gBrass,.034,.042,railH,7,px,railH*.5,pz)
    pushSphere(gBrass,.058,7,6,px,railH+.02,pz)
   }
   pushBeam(gBrass,[a[0],railH,a[1]],[b[0],railH,b[1]],.034,.034,8)
   pushBeam(gBrass,[a[0],railH*.48,a[1]],[b[0],railH*.48,b[1]],.020,.020,6)
  }
 }

 // ── 4. WINCHED COPPER DROP-LANTERN (DIM-TO-GOLD REVEAL!), GRAPPLE CRANE & 13.4 m SURVEY MAST ──
 const haloSprites=[]
 function addLanternHalo(x,y,z,nightScale,col=0xffe09c,parent=host,isDrop=false){
  const sm=track(new T.SpriteMaterial({
   map:haloTex,color:col,transparent:true,opacity:.08,
   blending:T.AdditiveBlending,depthWrite:false
  }))
  const sp=new T.Sprite(sm)
  sp.position.set(x,y,z)
  sp.scale.set(nightScale*.24,nightScale*.24,1)
  parent.add(sp)
  const rec={sp,mat:sm,nightScale,isDrop}
  haloSprites.push(rec)
  return rec
 }

 const gz=-1.6,ganH=5.4
 for(const sx of [-1,1]){
  pushBeam(gRed,[sx*3.25,0,gz-.75],[sx*2.65,ganH,gz],.13,.11,7)
  pushBeam(gRed,[sx*3.25,0,gz+.75],[sx*2.65,ganH,gz],.13,.11,7)
  pushBeam(gIron,[sx*3.10,1.65,gz-.55],[sx*3.10,1.65,gz+.55],.055,.055,6)
  pushBeam(gIron,[sx*2.90,3.45,gz-.32],[sx*2.90,3.45,gz+.32],.055,.055,6)
  pushBox(gIron,.55,.18,1.85,sx*3.25,.09,gz)
 }
 pushBox(gRed,6.2,.28,.24,0,ganH,gz)
 pushBox(gIron,6.3,.08,.34,0,ganH+.16,gz)
 pushBox(gIron,6.3,.08,.34,0,ganH-.16,gz)
 pushBeam(gIron,[-2.65,ganH-1.2,gz],[-1.45,ganH-.12,gz],.05,.05,5)
 pushBeam(gIron,[2.65,ganH-1.2,gz],[1.45,ganH-.12,gz],.05,.05,5)
 pushCyl(gBrass,.20,.20,.14,10,-.75,ganH-.30,gz,PI*.5,0,0)
 pushCyl(gBrass,.20,.20,.14,10,.65,ganH-.30,gz,PI*.5,0,0)

 pushBeam(gDark,[0,ganH,gz],[0,13.4,gz],.16,.075,9)
 for(const my of [7.2,9.4,11.2,12.6])pushCyl(gRed,.15,.15,.22,9,0,my,gz)
 pushBeam(gOchre,[-2.2,10.6,gz],[2.2,10.6,gz],.055,.045,7)
 pushCone(gRed,.22,.56,8,-2.0,10.15,gz,PI,0,0)
 pushCone(gTrim,.22,.56,8,2.0,10.15,gz,PI,0,0)
 for(const [gx,gz2] of [[-4.8,-6.5],[4.8,-6.5],[-4.8,4.2],[4.8,4.2]]){
  pushBeam(gRope,[0,10.5,gz],[gx,.12,gz2],.020,.020,5)
 }
 pushBeam(gIron,[0,12.88,gz],[.48,12.88,gz],.032,.032,5)
 pushCyl(gBrass,.17,.17,.08,8,.48,12.80,gz)
 pushCyl(gBrass,.15,.17,.08,8,.48,12.34,gz)
 const mastBulbMat=track(new T.MeshStandardMaterial({
  color:0xffe6a2,emissive:0xffb848,emissiveIntensity:.55,roughness:.3,metalness:0
 }))
 const mastBulb=new T.Mesh(track(new T.CylinderGeometry(.13,.13,.40,8)),mastBulbMat)
 mastBulb.position.set(.48,12.57,gz)
 host.add(mastBulb)
 addLanternHalo(.48,12.57,gz,2.30)

 const burgeeGroup=new T.Group()
 burgeeGroup.position.set(0,13.08,gz)
 host.add(burgeeGroup)
 const burgeeGeo=track(new T.PlaneGeometry(2.35,.95,8,2))
 burgeeGeo.translate(1.18,0,0)
 const burgeeBase=new Float32Array(burgeeGeo.attributes.position.array)
 burgeeGroup.add(new T.Mesh(burgeeGeo,matBurgee))

 function buildDeckWinch(wx,wz,drumMat){
  pushBox(gIron,.82,.14,.86,wx,.07,wz)
  pushBox(gRed,.12,.92,.76,wx-.32,.52,wz)
  pushBox(gRed,.12,.92,.76,wx+.32,.52,wz)
  const drum=new T.Group()
  drum.position.set(wx,.78,wz)
  host.add(drum)
  const dp=[],di=[]
  pushCyl(dp,.16,.16,.54,10,0,0,0,0,0,PI*.5)
  pushCyl(dp,.25,.25,.04,12,-.26,0,0,0,0,PI*.5)
  pushCyl(dp,.25,.25,.04,12,.26,0,0,0,0,PI*.5)
  pushCyl(di,.036,.036,.84,8,0,0,0,0,0,PI*.5)
  pushBox(di,.04,.34,.06,.42,.15,0)
  pushCyl(dp,.03,.03,.16,7,.50,.28,0,0,0,PI*.5)
  const m1=finishParts(dp,drumMat,disposables)
  const m2=finishParts(di,matIron,disposables)
  if(m1)drum.add(m1)
  if(m2)drum.add(m2)
  return drum
 }
 const grappleDrum=buildDeckWinch(3.55,-.2,matBrass)
 const lanternDrum=buildDeckWinch(-3.55,-.2,matCopper)

 // Waterproof Copper Drop-Lantern (starts RAISED & UNLIT at y = +0.58; descends clear beside the wheel at -1.04, +0.26!)
 const dropLanternGroup=new T.Group()
 dropLanternGroup.position.set(-1.04,.58,.26)
 host.add(dropLanternGroup)
 const dropBulbMat=track(new T.MeshStandardMaterial({
  color:0xfff0b8,emissive:0xffa832,emissiveIntensity:.12,roughness:.25,metalness:0
 }))
 {
  const cp=[]
  pushCone(cp,.20,.16,10,0,.22,0)
  pushCyl(cp,.17,.17,.06,10,0,-.20,0)
  for(let k=0;k<4;k++){
   const a=k*PI*.5
   pushBeam(cp,[cosM(a)*.17,.16,sinM(a)*.17],[cosM(a)*.17,-.18,sinM(a)*.17],.014,.014,5)
  }
  const m1=finishParts(cp,matCopper,disposables,false)
  if(m1)dropLanternGroup.add(m1)
  dropLanternGroup.add(new T.Mesh(track(new T.CylinderGeometry(.13,.13,.32,10)),dropBulbMat))
  addLanternHalo(0,0,0,2.55,0xffc864,dropLanternGroup,true)
 }
 const dropChain=new T.Mesh(track(new T.CylinderGeometry(.014,.014,6.4,6)),matBrass)
 dropChain.position.set(-1.04,3.80,.26)
 host.add(dropChain)

 // Animated 4-Jaw Brass Grappling Claw & 1864 Brass Sluice-Key
 const grappleGroup=new T.Group()
 grappleGroup.position.set(.68,.75,-.38)
 host.add(grappleGroup)
 {
  const gp=[]
  pushCyl(gp,.11,.13,.28,9,0,.18,0)
  for(let k=0;k<4;k++){
   const a=k*PI*.5
   pushBeam(gp,[cosM(a)*.08,.08,sinM(a)*.08],[cosM(a)*.26,-.16,sinM(a)*.26],.024,.020,5)
   pushBeam(gp,[cosM(a)*.26,-.16,sinM(a)*.26],[cosM(a)*.12,-.36,sinM(a)*.12],.020,.012,5)
  }
  pushCyl(gp,.07,.07,.03,8,0,-.22,0,PI*.5,0,0)
  pushBox(gp,.04,.22,.03,0,-.34,0)
  pushBox(gp,.08,.05,.03,.05,-.40,0)
  const m1=finishParts(gp,matBrass,disposables,false)
  if(m1)grappleGroup.add(m1)
 }
 const grappleChain=new T.Mesh(track(new T.CylinderGeometry(.015,.015,6.2,6)),matIron)
 grappleChain.position.set(.68,3.85,-.38)
 host.add(grappleChain)

 // ── 5. SCALLOPED TEAL-AND-CREAM STRIPED CANVAS SUN-AWNING OVER THE GLASS WELL ──
 {
  const awW=5.3,awD=5.6,awY=3.28,awZ=.15
  for(const sx of [-2.60,2.60])for(const sz of [-2.55,.15,2.85]){
   pushCyl(gBrass,.038,.044,awY,7,sx,awY*.5,sz)
   pushSphere(gBrass,.065,7,6,sx,awY+.05,sz)
  }
  pushBeam(gBrass,[-2.60,awY,-2.55],[-2.60,awY,2.85],.032,.032,6)
  pushBeam(gBrass,[2.60,awY,-2.55],[2.60,awY,2.85],.032,.032,6)
  const canopyGeo=track(new T.PlaneGeometry(awW,awD,12,10))
  canopyGeo.rotateX(-PI*.5)
  const cpos=canopyGeo.attributes.position
  for(let i=0;i<cpos.count;i++){
   const px=cpos.getX(i)
   cpos.setY(i,awY+cosM(px/(awW*.5)*PI*.5)*.46)
  }
  canopyGeo.translate(0,0,awZ)
  canopyGeo.computeVertexNormals()
  const canopyBase=new Float32Array(cpos.array)
  const canopyMesh=new T.Mesh(canopyGeo,matAwning)
  canopyMesh.castShadow=true
  host.add(canopyMesh)
  host.userData.canopy={geo:canopyGeo,base:canopyBase}

  const valanceMeshes=[]
  for(const sx of [-1,1]){
   const vGeo=track(new T.PlaneGeometry(awD,.46,16,3))
   const vp=vGeo.attributes.position
   for(let i=0;i<vp.count;i++){
    const vx=vp.getX(i),vy=vp.getY(i)
    if(vy<0)vp.setY(i,vy+Math.abs(sinM(vx*3.2))*.12)
   }
   vGeo.rotateY(sx*PI*.5)
   vGeo.translate(sx*awW*.5,awY-.22,awZ)
   vGeo.computeVertexNormals()
   const vBase=new Float32Array(vp.array)
   host.add(new T.Mesh(vGeo,matAwning))
   valanceMeshes.push({geo:vGeo,base:vBase,side:sx})
  }
  host.userData.valances=valanceMeshes
 }

 // ── 6. BOW SAGE-GREEN CHART-HOUSE, BRASS DIVING HELMET, SIGNBOARD & STERN LANTERNS ──
 {
  const cx=-1.75,cz=-5.35,cw=3.25,cd=2.45,chFront=2.35,chBack=1.95
  pushBox(gCabin,cw,chBack,cd,cx,chBack*.5,cz)
  const wg=new T.Shape()
  wg.moveTo(-cd*.5,0);wg.lineTo(cd*.5,0);wg.lineTo(cd*.5,chFront-chBack);wg.closePath()
  const wext=new T.ExtrudeGeometry(wg,{depth:cw,bevelEnabled:false})
  wext.translate(0,0,-cw*.5);wext.rotateY(-PI*.5);wext.translate(cx,chBack,cz)
  gCabin.push(normalizeGeo(wext))
  for(const sx of [-1,1])for(const sz of [-1,1]){
   pushBox(gTrim,.14,chBack+.20,.14,cx+sx*(cw*.5-.02),(chBack+.20)*.5,cz+sz*(cd*.5-.02))
  }
  const sl=Math.hypot(cd+.45,chFront-chBack)
  const sa=atan2(chFront-chBack,cd)
  pushBox(gCRoof,cw+.50,.09,sl,cx,(chFront+chBack)*.5+.06,cz,-sa,0,0)
  pushBox(gDark,.84,1.76,.08,cx-.65,.88,cz+cd*.5+.04)
  pushBox(gTrim,.94,1.86,.04,cx-.65,.88,cz+cd*.5+.02)
  pushSphere(gBrass,.045,6,6,cx-.34,.86,cz+cd*.5+.09)
  for(const [px,py,pz,ry] of [
   [cx+.68,1.32,cz+cd*.5+.05,0],
   [cx+cw*.5+.05,1.30,cz,PI*.5],
   [cx-cw*.5-.05,1.30,cz,-PI*.5]
  ]){
   pushCyl(gBrass,.32,.32,.08,12,px,py,pz,PI*.5,ry,0)
   pushCyl(gPort,.25,.25,.10,12,px,py,pz,PI*.5,ry,0)
  }
  const pipeX=cx-1.05,pipeZ=cz-.55
  pushCyl(gIron,.09,.10,1.65,8,pipeX,chBack+.82,pipeZ)
  pushCone(gIron,.19,.11,8,pipeX,chBack+1.72,pipeZ)
  host.userData.chimneyTop=[pipeX,chBack+1.75,pipeZ]
 }

 {
  const bx=2.15,bz=-5.25
  pushBox(gDark,2.35,.86,.92,bx,.43,bz)
  pushBox(gTrim,2.42,.05,.98,bx,.87,bz)
  const hx=bx-.45,hz=bz+.05
  pushCyl(gBrass,.26,.34,.14,10,hx,.96,hz)
  pushSphere(gBrass,.22,12,10,hx,1.18,hz,1,1.08,1)
  pushCyl(gCopper,.09,.09,.08,9,hx,1.18,hz+.20,PI*.5,0,0)
  pushCyl(gPort,.065,.065,.09,9,hx,1.18,hz+.21,PI*.5,0,0)
  pushCyl(gCopper,.07,.07,.08,8,hx-.19,1.18,hz+.05,0,0,PI*.5)
  pushCyl(gCopper,.07,.07,.08,8,hx+.19,1.18,hz+.05,0,0,PI*.5)
  pushCyl(gRope,.28,.28,.12,12,bx+.45,.95,bz+.05)
  pushCyl(gCopper,.28,.22,.10,12,3.70,.08,-2.20)
  pushSphere(gBrass,.08,7,6,3.66,.15,-2.18)
  pushBox(gDark,.72,.44,.52,3.85,.22,-2.95)
 }

 pushCyl(gDark,.055,.065,1.88,6,-3.82,.94,4.81)
 pushCyl(gDark,.055,.065,1.88,6,-2.56,.94,4.60)
 const signBoard=new T.Mesh(track(new T.BoxGeometry(1.96,.98,.07)),matSign)
 signBoard.position.set(-3.20,1.58,4.80)
 signBoard.rotation.set(0,.16,0)
 signBoard.castShadow=true
 host.add(signBoard)

 const postBulbMats=[]
 for(const lx of [-2.0,2.0]){
  pushCyl(gDark,.065,.08,2.15,7,lx,-.36,11.6)
  pushBeam(gIron,[lx,.66,11.6],[lx-(lx>0?.32:-.32),.66,11.6],.03,.03,5)
  const bx=lx-(lx>0?.28:-.28)
  pushCyl(gBrass,.11,.12,.06,7,bx,.58,11.6)
  pushCyl(gBrass,.10,.11,.06,7,bx,.30,11.6)
  const bm=track(new T.MeshStandardMaterial({
   color:0xffe49a,emissive:0xffad42,emissiveIntensity:.45,roughness:.35,metalness:0
  }))
  postBulbMats.push(bm)
  const bmesh=new T.Mesh(track(new T.CylinderGeometry(.082,.082,.25,7)),bm)
  bmesh.position.set(bx,.44,11.6)
  host.add(bmesh)
  addLanternHalo(bx,.44,11.6,1.25)
 }

 // ── 7. ROUGH-HEWN MOSSY MILL-DAM PIER TOPS & NON-STACKING DUSK-TINTED LACY WAVE FOAM ──
 const foamSpots=[
  {x:-5.6,z:-5.2,yaw:.2},{x:5.6,z:-5.2,yaw:1.1},
  {x:-5.6,z:0,yaw:.7},{x:5.6,z:0,yaw:2.1},
  {x:-5.6,z:5.2,yaw:1.6},{x:5.6,z:5.2,yaw:.4},
  {x:-2.6,z:-8.5,yaw:.5},{x:2.6,z:-8.5,yaw:1.8},
  {x:-2.5,z:11.6,yaw:1.2},{x:2.5,z:11.6,yaw:2.4}
 ]
 let pSeed=801
 for(const [px,pz,pw,pd,topY,rot,moorPt] of [
  [-5.2,-10.8,2.1,1.9,-1.05,.22,[-4.4,.1,-7.6]],
  [4.8,-11.2,2.2,1.8,-1.12,-.18,[4.4,.1,-7.6]],
  [-8.2,-2.2,1.9,2.1,-1.18,.35,[-5.2,.1,-2.2]],
  [8.2,1.8,1.9,2.0,-1.16,-.28,[5.2,.1,1.8]]
 ]){
  const h=topY+3.8
  pushRoughStone(gPierStone,pw,h,pd,px,topY-h*.5,pz,0,rot,0,pSeed++,0.12)
  pushRoughStone(gPierStone,pw+.16,.24,pd+.16,px,topY+.05,pz,0,rot,0,pSeed++,0.10)
  pushBox(gWeed,pw+.14,.42,pd+.14,px,-1.84,pz,0,rot,0)
  pushCyl(gRed,.045,.05,1.55,6,px,topY+.92,pz)
  pushCyl(gTrim,.052,.052,.32,6,px,topY+1.35,pz)
  pushBeam(gIron,[px,topY+.12,pz],moorPt,.034,.034,5)
  foamSpots.push({x:px,z:pz,yaw:rot})
 }

 // Exact Ice-Hut Hamlet non-stacking lacy wave-foam quads (2.2-2.5 m) — dimmed to moonlit slate at dusk!
 const foamPartsA=[],foamPartsB=[]
 for(let i=0;i<foamSpots.length;i++){
  const f=foamSpots[i]
  const pA=new T.PlaneGeometry(2.25,2.25)
  pA.rotateX(-PI*.5);pA.rotateY(f.yaw+(i%5)*.9);pA.translate(f.x,-1.81,f.z)
  foamPartsA.push(normalizeGeo(pA))
  const pB=new T.PlaneGeometry(2.55,2.55)
  pB.rotateX(-PI*.5);pB.rotateY(f.yaw+1.7+(i%4)*.7);pB.translate(f.x,-1.83,f.z)
  foamPartsB.push(normalizeGeo(pB))
 }
 const foamMeshA=finishParts(foamPartsA,matFoamA,disposables,false)
 const foamMeshB=finishParts(foamPartsB,matFoamB,disposables,false)
 if(foamMeshA)host.add(foamMeshA)
 if(foamMeshB)host.add(foamMeshB)

 // Finish & add all static batched meshes (underwater + above-water)
 const addMesh=(parts,mat,shadow=true)=>{
  const m=finishParts(parts,mat,disposables,shadow)
  if(m)host.add(m)
 }
 addMesh(gUWStone,matUWStone,false)
 addMesh(gUWSilt,matUWSilt,false)
 addMesh(gUWIron,matUWIron,false)
 addMesh(gUWBrass,matUWBrass,false)
 addMesh(gUWWood,matUWWheel,false)

 addMesh(gDeck,matDeck)
 addMesh(gDark,matDarkWood)
 addMesh(gHull,matHull)
 addMesh(gRed,matIronRed)
 addMesh(gOchre,matOchre)
 addMesh(gTrim,matTrim)
 addMesh(gBrass,matBrass)
 addMesh(gCopper,matCopper)
 addMesh(gIron,matIron)
 addMesh(gRope,matRope,false)
 addMesh(gWeed,matWeed,false)
 addMesh(gPierStone,matPierStone)
 addMesh(gCabin,matCabin)
 addMesh(gCRoof,matCopperRoof)
 addMesh(gPort,matPort,false)

 // ── 8. SOFT FEATHERED WOODSMOKE FROM CHART-HOUSE STOVEPIPE ──
 const smokePuffs=[]
 const cTop=host.userData.chimneyTop||[-2.8,3.7,-5.9]
 for(let i=0;i<7;i++){
  const smat=track(new T.SpriteMaterial({map:smokeTex,color:0xefece6,transparent:true,opacity:.42,depthWrite:false}))
  const sp=new T.Sprite(smat)
  host.add(sp)
  smokePuffs.push({m:sp,mat:smat,phase:i/7})
 }

 // ── 9. SHARED CROWD (g.towns.throng) ──
 let crowdList=null
 const crowdSpot=new T.Vector3(),crowdDir=new T.Vector3()
 function initScowCrowd(throng){
  const list=[]
  const addGuest=(spec,seed)=>{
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
  addGuest({kind:'viewer',as:'clerk',x:-2.78,z:1.25,tx:0,tz:-.15,clip:'lean',alt:'gaze'},31201)
  addGuest({kind:'viewer',as:'merchant',x:2.78,z:1.65,tx:-.15,tz:-.10,clip:'gaze',alt:'lean'},31247)
  addGuest({kind:'winch',as:'deckhand',x:4.25,z:-.22,tx:3.55,tz:-.20,clip:'tend',alt:'tally'},31289)
  addGuest({kind:'helm',as:'rover',x:1.85,z:-4.15,tx:1.75,tz:-5.20,clip:'browse',alt:'chat'},31327)
  return list
 }

 // Real warm WebGPU point lights (proper colour/power/reach schema; pit light is strictly OFF before reveal!)
 let pitLightFrac=0
 if(kit.lights){
  kit.lights.push(
   {x:-1.0,y:-.12,z:.26,colour:0xffa838,power:11,reach:9,on:()=>pitLightFrac>.05?pitLightFrac:0},
   {x:0,y:.6,z:11.4,colour:0xffad50,power:10,reach:14,on:g=>(g.day??1)<.75?1-(g.day??1)*.85:0},
   {x:0,y:12.6,z:-1.6,colour:0xffca68,power:14,reach:24,on:g=>(g.day??1)<.75?1-(g.day??1)*.88:0}
  )
 }

 // ── 10. LIVE PER-FRAME ANIMATION TICK ──
 const wheelGroup=host.userData.wheelGroup
 const canopy=host.userData.canopy
 const valances=host.userData.valances||[]
 const moteMatDay=host.userData.moteMatDay
 const moteMatGold=host.userData.moteMatGold
 const tmpWorld=new T.Vector3(),tmpLantern=new T.Vector3()
 const prevTurn=kit.turn
 kit.turn=env=>{
  prevTurn?.(env)
  const {t=0,g,state,night=0}=env||{}
  const wTime=g?.w?.time??t
  const dusk=maxM(0,min(1,night*1.25))
  const stMap=state?.state??g?.w?.province?.sites?.state

  const grapSt=stMap?.['glass-well-scow.grapple']
  const grapActive=!!(grapSt&&grapSt.until>wTime)
  const grapFrac=grapActive?min(1,maxM(0,(wTime-(grapSt.at||wTime))/maxM(1,(grapSt.until-(grapSt.at||wTime))))):0

  // THE REVEAL: Starts strictly DIM (lantern raised at y = +0.58, uLanternGlow = 0) ->
  // descends smoothly into the dark river when player lowers the copper drop-lantern or works the grapple!
  const dropAt=stMap?.['glass-well-scow.copper-drop-lantern.at']
  const dropAge=dropAt!=null?wTime-dropAt:999
  let reveal=0
  if(dropAge>=0&&dropAge<34){
   const rampIn=min(1,dropAge/3.0)
   const rampOut=dropAge>29?maxM(0,(34-dropAge)/5.0):1
   reveal=rampIn*rampOut
  }
  if(grapActive){
   reveal=maxM(reveal,min(1,sinM(grapFrac*PI)*1.6))
  }
  const ease=reveal*reveal*(3-2*reveal)
  pitLightFrac=ease*.92

  // Copper drop-lantern travels from raised standby (+0.58) straight down beside the sunken wheel (-0.82)!
  const dropY=.58-ease*1.40+sinM(t*1.35)*.035
  dropLanternGroup.position.y=dropY
  dropLanternGroup.rotation.z=sinM(t*1.1)*.06*(.4+.6*ease)
  dropChain.position.y=dropY+3.22
  lanternDrum.rotation.x=ease*5.2+sinM(t*.4)*.06

  // Update world-space TSL uniforms for exact 4-6 m depth extinction & live lantern reveal!
  host.updateWorldMatrix(true,false)
  tmpWorld.set(0,0,0).applyMatrix4(host.matrixWorld)
  uWellCenter.value.copy(tmpWorld)
  tmpLantern.set(dropLanternGroup.position.x,dropLanternGroup.position.y,dropLanternGroup.position.z).applyMatrix4(host.matrixWorld)
  uLanternWorld.value.copy(tmpLantern)
  uLanternGlow.value=ease
  uSunDay.value=1-dusk*.88
  uWaterTime.value=t

  // Drowned 1864 overshot waterwheel rocks & creaks gently in the French River current
  if(wheelGroup){
   wheelGroup.rotation.x=.10+sinM(t*.68)*.12+(grapActive?sinM(t*2.4)*.18:0)
  }

  // Swimming Trophy Northern Pike cruises lazily in a wide figure-8 through the sunlit upper-mid water!
  if(pikeGroup){
   const a=t*.28
   const px=sinM(a)*1.30,pz=sinM(a*2)*.95-.12
   const vx=cosM(a)*1.30,vz=cosM(a*2)*1.90
   pikeGroup.position.set(px,-.44+sinM(t*.55)*.08,pz)
   pikeGroup.rotation.y=atan2(vx,vz)
   const sw=sinM(t*4.4)
   if(pikeMid)pikeMid.rotation.y=sw*.22
   if(pikeTail)pikeTail.rotation.y=sinM(t*4.4-1.1)*.38
  }
  if(perchGroup){
   const a2=-t*.22+1.8
   const px2=cosM(a2)*1.12+.35,pz2=sinM(a2)*1.30-.35
   perchGroup.position.set(px2,-.64+cosM(t*.48)*.06,pz2)
   perchGroup.rotation.y=atan2(-sinM(a2)*1.12,cosM(a2)*1.30)
  }

  // Swaying river-weed ribbons streaming gently down-current (+z)
  for(const wf of weedFronds){
   const p=wf.geo.attributes.position,b=wf.basePos
   for(let i=0;i<p.count;i++){
    const bx=b[i*3],by=b[i*3+1],bz=b[i*3+2]
    const f=maxM(0,by/wf.h)
    p.setXYZ(i,bx+sinM(t*wf.spd+wf.ph+f*2.2)*.08*f,by,bz+.14*f*f+cosM(t*wf.spd*.8+wf.ph)*.05*f)
   }
   p.needsUpdate=true
  }

  // Diagonal volumetric sunlight shafts sway gently with surface wave refraction & fade out at dusk!
  matShaft.opacity=(.28+.05*sinM(t*1.1))*(1-dusk*.96)
  for(const sh of shaftMeshes){
   sh.m.position.x=sh.baseX+sinM(t*.55+sh.ph)*.09
  }

  // Slow drifting silt/plankton particles moving down-current (+z) & glowing warmly when lantern drops!
  if(moteMatDay)moteMatDay.opacity=.14+.36*(1-dusk)
  if(moteMatGold)moteMatGold.opacity=.04+ease*.72
  for(const m of siltMotes){
   const dz=((m.mz+t*m.spd+2.7)%5.4)-2.7
   m.sp.position.set(m.mx+sinM(t*.45+m.ph)*.12,m.my+cosM(t*.38+m.ph)*.05,dz)
  }

 // Starboard brass grappling claw lowers & hauls the gleaming 1864 Sluice-Key!
  if(grapActive){
   grappleDrum.rotation.x=t*(grapSt.paired?4.0:2.2)
   const lift=grapSt.paired?sinM(grapFrac*PI)*2.45:sinM(grapFrac*PI)*1.10
   grappleGroup.position.y=-.92+lift
   grappleGroup.rotation.y=t*1.5
  }else{
   grappleDrum.rotation.x=sinM(t*.45)*.08
   grappleGroup.position.y=.62+sinM(t*1.1)*.04
   grappleGroup.rotation.y=sinM(t*.6)*.22
  }
  grappleChain.position.y=grappleGroup.position.y+3.18

  // Scalloped teal-and-cream canvas sun-awning & valances ripple gently
  if(canopy){
   const p=canopy.geo.attributes.position,b=canopy.base
   for(let i=0;i<p.count;i++){
    const bx=b[i*3],by=b[i*3+1],bz=b[i*3+2]
    const edge=min(1,Math.abs(bx)/2.4)
    p.setY(i,by+sinM(t*2.6+bz*1.4+bx*.9)*.038*edge)
   }
   p.needsUpdate=true
  }
  for(const v of valances){
   const p=v.geo.attributes.position,b=v.base
   for(let i=0;i<p.count;i++){
    const bx=b[i*3],by=b[i*3+1],bz=b[i*3+2]
    const drop=maxM(0,3.28-by)/.46
    p.setX(i,bx+sinM(t*3.1+bz*1.9+v.side)*.055*drop)
   }
   p.needsUpdate=true
  }

  // Masthead survey burgee ripples in the breeze
  const bp=burgeeGeo.attributes.position
  for(let i=0;i<bp.count;i++){
   const bx=burgeeBase[i*3],by=burgeeBase[i*3+1],bz=burgeeBase[i*3+2]
   const u=maxM(0,bx/2.35)
   bp.setXYZ(i,bx,by+sinM(t*4.6-u*4.2)*.08*u,bz+cosM(t*3.9-u*3.6)*.16*u)
  }
  bp.needsUpdate=true
  burgeeGroup.rotation.y=-.20+sinM(t*.65)*.14

  // Lacy broken Ice-Hut-style river foam that drifts with waves AND dims/cools naturally at dusk!
  const fR=.95-dusk*.58,fG=.98-dusk*.52,fB=1.0-dusk*.44
  if(foamMeshA){
   foamMeshA.position.set(sinM(t*1.30)*.16,sinM(t*1.85)*.03,cosM(t*1.12)*.16)
   const sa=1+sinM(t*1.55)*.05
   foamMeshA.scale.set(sa,1,1+cosM(t*1.40)*.05)
   matFoamA.color.setRGB(fR,fG,fB)
   matFoamA.opacity=(.30+.16*(.5+.5*sinM(t*1.65)))*(1-dusk*.45)
  }
  if(foamMeshB){
   foamMeshB.position.set(cosM(t*1.08+1.3)*.20,cosM(t*1.60+.8)*.03,sinM(t*1.25+2.0)*.18)
   const sb=1+cosM(t*1.38+1.0)*.06
   foamMeshB.scale.set(sb,1,1+sinM(t*1.22+.7)*.05)
   matFoamB.color.setRGB(fR*.96,fG*.97,fB)
   matFoamB.opacity=(.24+.16*(.5+.5*cosM(t*1.42+1.8)))*(1-dusk*.45)
  }

  // Soft chart-house stovepipe woodsmoke
  for(const p of smokePuffs){
   const u=(t*.14+p.phase)%1
   p.m.position.set(cTop[0]+u*3.1+sinM(t*1.1+p.phase*6.28)*.30,cTop[1]+.20+u*4.2,cTop[2]+u*.75)
   const sc=.55+u*2.4
   p.m.scale.set(sc,sc*.88,1)
   p.mat.opacity=sinM(u*PI)*.42*(1-u*.35)
  }

  // Portholes, drop-lantern bulb & delicate halos!
  matPort.emissiveIntensity=.24+dusk*1.35
  dropBulbMat.emissiveIntensity=.22+ease*2.45
  mastBulbMat.emissiveIntensity=.32+dusk*1.55
  for(const bm of postBulbMats)bm.emissiveIntensity=.25+dusk*1.35
  for(const h of haloSprites){
   if(h.isDrop){
    const hs=h.nightScale*(.16+.84*ease)
    h.sp.scale.set(hs,hs,1)
    h.mat.opacity=.05+ease*.48+sinM(t*3.2)*.03*ease
   }else{
    const hs=h.nightScale*(.24+.76*dusk)
    h.sp.scale.set(hs,hs,1)
    h.mat.opacity=.08+dusk*.34+sinM(t*2.9)*.02*dusk
   }
  }

  // Shared GPU crowd placed in exact absolute floating-deck coordinates!
  const throng=g?.towns?.throng
  if(throng){
   if(!crowdList)crowdList=initScowCrowd(throng)
   const deckMat=(kit.root.parent&&kit.root.parent!==kit.scene?kit.root.parent:kit.root).matrix
   const placeGuest=(who,lx,ly,lz,localYaw,clip,runT,prop)=>{
    crowdSpot.set(lx,ly,lz).applyMatrix4(deckMat)
    crowdDir.set(-sinM(localYaw),0,-cosM(localYaw)).transformDirection(deckMat)
    who.put(crowdSpot.x,crowdSpot.y,crowdSpot.z,atan2(-crowdDir.x,-crowdDir.z),clip,runT,prop)
   }
   for(const e of crowdList){
    const yaw=atan2(-(e.tx-e.x),-(e.tz-e.z))
    const turn=((Math.floor(wTime*.18)+e.seed)%3)
    const clip=turn===0&&e.alt?e.alt:e.clip
    placeGuest(e.who,e.x,0,e.z,yaw,clip,wTime+e.seed*.07,e.prop||null)
   }
  }
 }

 onKitClose(kit,()=>{
  if(crowdList){for(const e of crowdList)e.who.leave();crowdList=null}
  host.removeFromParent()
  for(const d of disposables)d.dispose()
 })
}

// Ultra-cheap distant horizon silhouette (visible 220 m to 1,550 m down the Upper French River!).
export function distantGlassWellScow(b,s){
 if(s.settle?.id!=='glass-well-scow')return
 b.box('oak',0x3b2f24,0,-1.0,0,10.8,2.2,15.6)
 b.box('plain',0x9e3226,0,-.15,0,11.1,.26,15.9)
 b.box('oak',0x584432,0,-1.6,10.6,4.8,.9,3.0)
 b.box('plain',0x22646c,0,3.5,.15,5.4,.62,5.6)
 b.box('plain',0x3f6758,-1.75,1.15,-5.35,3.3,2.3,2.5)
 b.box('plain',0x9e3226,-2.9,2.7,-1.6,.40,5.4,.50)
 b.box('plain',0x9e3226,2.9,2.7,-1.6,.40,5.4,.50)
 b.box('plain',0x9e3226,0,5.4,-1.6,6.2,.36,.36)
 b.round('oak',0x4c3a28,0,5.4,-1.6,.16,8.0,.08,6)
 b.box('plain',0xcf9a38,0,10.6,-1.6,4.4,.18,.18)
 b.box('plain',0xa82c22,1.2,13.1,-1.6,2.3,.85,.14)
 b.round('lit',0xffca68,.48,12.6,-1.6,.34,.48,.32,7)
 b.box('plain',0x55625d,-5.2,-1.6,-10.8,2.2,1.1,2.0)
 b.box('plain',0x55625d,4.8,-1.6,-11.2,2.2,1.1,2.0)
}

registerProp('glass-well-scow',buildGlassWellScow)
