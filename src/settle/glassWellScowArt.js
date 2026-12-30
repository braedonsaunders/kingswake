// The Glass-Well Scow over the Drowned Mill-Race (Upper French River, -8080, 12880).
// Pure Three.js WebGPU procedural builder: heavy tarred-oak observation scow with
// raked bows, straight flush oak planking, raised observation deck, 3-step stern
// skiff landing, central dry brass-framed crystal glass floor-well revealing a full
// 3D lit submerged 1864 granite mill-race & rocking overshot waterwheel cleanly above
// the lake water plane, winched copper drop-lantern, 13.4 m iron-red salvage gantry
// & brass grapple crane, scalloped teal-and-cream striped sun-awning, sage-green
// chart-house with copper-patina roof & brass diving helmet, mossy mill-dam pier tops
// breaking the swirling river outside with lacy broken wave foam, shared throng crowd,
// delicate daylight/dusk halos, and an ultra-cheap 1.55 km distant silhouette.
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {registerProp} from './registry.js'
import {onKitClose} from '../wonders/stopArt.js'
import {seeded} from '../../shared/rules.js'
import {outfit} from '../wardrobe.js'
import {women} from '../throng.js'

const PI=Math.PI,sin=Math.sin,cos=Math.cos,atan2=Math.atan2,min=Math.min,max=Math.max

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
  // Wet green river-moss waterline band near bottom
  for(let i=0;i<24;i++){
   const x=(i*41)%w
   ctx.fillStyle='rgba(44,78,42,0.34)'
   ctx.fillRect(x,h*.74+(i%5)*4,18+(i%4)*7,22)
  }
 })
}

function makeGraniteTex(mossy=true){
 return makeCanvas(256,256,(ctx,w,h)=>{
  ctx.fillStyle=mossy?'#4e5a56':'#626668'
  ctx.fillRect(0,0,w,h)
  const rows=6,rh=h/rows
  for(let r=0;r<rows;r++){
   const y=r*rh,off=(r%2)*44
   ctx.fillStyle='rgba(16,22,20,0.55)'
   ctx.fillRect(0,y,w,3)
   for(let c=0;c<4;c++){
    const x=(c*68+off)%w
    const shade=((r*13+c*29)%5)*9-18
    ctx.fillStyle=`rgb(${84+shade},${94+shade},${90+shade})`
    ctx.fillRect(x+3,y+3,62,rh-5)
    ctx.fillStyle='rgba(16,22,20,0.5)'
    ctx.fillRect(x,y,3,rh)
    // Speckled Shield granite feldspar & quartz
    for(let k=0;k<8;k++){
     ctx.fillStyle=k%2?'rgba(215,210,198,0.16)':'rgba(26,30,28,0.22)'
     ctx.fillRect(x+6+((r*19+k*13)%50),y+5+((c*17+k*11)%Math.max(8,Math.floor(rh-10))),4,3)
    }
    if(mossy&&(r+c)%2===0){
     ctx.fillStyle='rgba(56,104,54,0.42)'
     ctx.fillRect(x+4,y+2,44,12+(r%3)*5)
    }
   }
  }
 })
}

function makePitWallTex(){
 return makeCanvas(256,256,(ctx,w,h)=>{
  // Submerged mossy granite shaft fading into deep emerald river water
  const g=ctx.createLinearGradient(0,0,0,h)
  g.addColorStop(0,'#2e5858')
  g.addColorStop(.45,'#194246')
  g.addColorStop(1,'#0b262c')
  ctx.fillStyle=g
  ctx.fillRect(0,0,w,h)
  const rows=6,rh=h/rows
  for(let r=0;r<rows;r++){
   const y=r*rh,off=(r%2)*42
   ctx.fillStyle='rgba(5,16,18,0.55)'
   ctx.fillRect(0,y,w,3)
   for(let c=0;c<4;c++){
    const x=(c*66+off)%w
    ctx.fillStyle='rgba(56,112,102,0.16)'
    ctx.fillRect(x+3,y+3,58,rh-6)
    ctx.fillStyle='rgba(5,16,18,0.45)'
    ctx.fillRect(x,y,3,rh)
   }
  }
 })
}

function makePitFloorTex(){
 return makeCanvas(256,256,(ctx,w,h)=>{
  const g=ctx.createRadialGradient(w*.5,h*.5,18,w*.5,h*.5,w*.68)
  g.addColorStop(0,'#1b4e50')
  g.addColorStop(.55,'#11373c')
  g.addColorStop(1,'#081e24')
  ctx.fillStyle=g
  ctx.fillRect(0,0,w,h)
  // River cobbles & sand ripples on the sunken flume floor
  for(let i=0;i<68;i++){
   const x=(i*73+19)%w,y=(i*97+31)%h
   const rx=6+(i%7)*2.2,ry=5+(i%5)*2.0
   ctx.fillStyle=i%3===0?'rgba(90,118,108,0.28)':'rgba(46,72,70,0.34)'
   ctx.beginPath();ctx.ellipse(x,y,rx,ry,(i%6)*.5,0,PI*2);ctx.fill()
  }
 })
}

function makeCausticTex(){
 const tex=makeCanvas(256,256,(ctx,w,h)=>{
  ctx.clearRect(0,0,w,h)
  // Soft dappled underwater sunlight patches (zero hard cartoon outlines!)
  for(let i=0;i<42;i++){
   const cx=(i*67+23)%w,cy=(i*91+39)%h
   const rx=16+(i%5)*8,ry=10+(i%4)*6
   ctx.save()
   ctx.translate(cx,cy)
   ctx.rotate((i%7)*.45)
   const g=ctx.createRadialGradient(0,0,1,0,0,rx)
   g.addColorStop(0,'rgba(180,248,238,0.24)')
   g.addColorStop(.5,'rgba(130,224,218,0.10)')
   g.addColorStop(1,'rgba(90,190,190,0)')
   ctx.fillStyle=g
   ctx.scale(1,ry/rx)
   ctx.beginPath();ctx.arc(0,0,rx,0,PI*2);ctx.fill()
   ctx.restore()
  }
 })
 return tex
}

function makeAwningTex(){
 return makeCanvas(256,256,(ctx,w,h)=>{
  // Crisp teal-and-cream nautical canvas stripes with faint woven linen grain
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
  // Subtle bronze patina streaks
  for(let k=0;k<16;k++){
   ctx.fillStyle='rgba(118,86,48,0.18)'
   ctx.fillRect((k*43)%w,(k*29)%h,16,44)
  }
 })
}

function makeMillSignTex(){
 const tex=makeCanvas(512,256,(ctx,w,h)=>{
  // Tarred cedar board with clean cream border & generous margins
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

function makeDateStoneTex(){
 const tex=makeCanvas(256,128,(ctx,w,h)=>{
  ctx.fillStyle='#5c6a64'
  ctx.fillRect(0,0,w,h)
  ctx.strokeStyle='#24302c'
  ctx.lineWidth=8
  ctx.strokeRect(8,8,w-16,h-16)
  ctx.fillStyle='#dce4dc'
  ctx.textAlign='center'
  ctx.textBaseline='middle'
  ctx.font='bold 64px Georgia, serif'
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

function makeFoamTex(seed=41){
 const tex=makeCanvas(256,256,(ctx,w,h)=>{
  ctx.clearRect(0,0,w,h)
  const rng=seeded(seed)
  for(let i=0;i<58;i++){
   const ang=rng()*PI*2
   const dist=w*(.10+rng()*.34)
   const cx=w*.5+cos(ang)*dist
   const cy=h*.5+sin(ang)*dist
   const rad=w*(.04+rng()*.09)
   const g=ctx.createRadialGradient(cx,cy,0,cx,cy,rad)
   const peak=.16+rng()*.30
   g.addColorStop(0,`rgba(244,250,255,${peak.toFixed(2)})`)
   g.addColorStop(.45,`rgba(228,242,250,${(peak*.42).toFixed(2)})`)
   g.addColorStop(1,'rgba(220,238,248,0)')
   ctx.fillStyle=g
   ctx.beginPath();ctx.arc(cx,cy,rad,0,PI*2);ctx.fill()
  }
  for(let i=0;i<24;i++){
   const ang=rng()*PI*2
   const dist=w*(.12+rng()*.30)
   const cx=w*.5+cos(ang)*dist
   const cy=h*.5+sin(ang)*dist
   ctx.save()
   ctx.translate(cx,cy)
   ctx.rotate(ang+PI*.5+(rng()-.5)*.7)
   const lw=w*(.08+rng()*.12),lh=w*(.014+rng()*.020)
   const g=ctx.createRadialGradient(0,0,0,0,0,lw*.55)
   g.addColorStop(0,'rgba(248,252,255,0.40)')
   g.addColorStop(.6,'rgba(232,244,252,0.12)')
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
  // Tiny brass wheel emblem in canton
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

function pushDeckBox(list,w,h,d,x,y,z,alongX=false){
 const g=new T.BoxGeometry(w,h,d)
 const pos=g.attributes.position,uv=g.attributes.uv
 for(let i=0;i<pos.count;i++){
  const px=pos.getX(i),pz=pos.getZ(i)
  uv.setXY(i,(alongX?pz:px)*.34,(alongX?px:pz)*.34)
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
 const graniteTex=track(makeGraniteTex(true))
 const pitWallTex=track(makePitWallTex())
 const pitFloorTex=track(makePitFloorTex())
 const causticTex=track(makeCausticTex())
 const awningTex=track(makeAwningTex())
 const cabinTex=track(makeCabinSidingTex())
 const copperRoofTex=track(makeCopperRoofTex())
 const signTex=track(makeMillSignTex())
 const dateStoneTex=track(makeDateStoneTex())
 const portTex=track(makePortholeTex())
 const foamTexA=track(makeFoamTex(53))
 const foamTexB=track(makeFoamTex(139))
 const haloTex=track(makeHaloTex())
 const smokeTex=track(makeSmokeTex())
 const burgeeTex=track(makeBurgeeTex())

 // Materials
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
 const matWeed=track(new T.MeshStandardMaterial({color:0x2d6836,roughness:.88,metalness:.02}))
 const matGranite=track(new T.MeshStandardMaterial({map:graniteTex,roughness:.92,metalness:.04}))
 const matWetWood=track(new T.MeshStandardMaterial({map:darkWoodTex,color:0x7aa090,roughness:.62,metalness:.06}))
 const matCabin=track(new T.MeshStandardMaterial({map:cabinTex,roughness:.86,metalness:.03}))
 const matCopperRoof=track(new T.MeshStandardMaterial({map:copperRoofTex,roughness:.56,metalness:.36}))
 const matPitWall=track(new T.MeshStandardMaterial({map:pitWallTex,roughness:.88,metalness:.04}))
 const matPitFloor=track(new T.MeshStandardMaterial({map:pitFloorTex,roughness:.92,metalness:.02}))
 const matAwning=track(new T.MeshStandardMaterial({map:awningTex,roughness:.86,metalness:.02,side:T.DoubleSide}))
 const matSign=track(new T.MeshStandardMaterial({map:signTex,roughness:.82,metalness:.02}))
 const matDateStone=track(new T.MeshStandardMaterial({map:dateStoneTex,roughness:.88,metalness:.04}))
 const matPort=track(new T.MeshStandardMaterial({
  map:portTex,emissive:0xffab44,emissiveMap:portTex,emissiveIntensity:.30,roughness:.32,metalness:.08
 }))
 const matGlass=track(new T.MeshStandardMaterial({
  color:0x8fd6d0,roughness:.10,metalness:.14,transparent:true,opacity:.22,depthWrite:false
 }))
 const matCaustic=track(new T.MeshBasicMaterial({
  map:causticTex,color:0xa6fff4,transparent:true,opacity:.30,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide
 }))
 const matBurgee=track(new T.MeshStandardMaterial({map:burgeeTex,roughness:.82,metalness:.02,side:T.DoubleSide}))
 const matFoamA=track(new T.MeshBasicMaterial({map:foamTexA,transparent:true,opacity:.54,depthWrite:false,side:T.DoubleSide}))
 const matFoamB=track(new T.MeshBasicMaterial({map:foamTexB,transparent:true,opacity:.46,depthWrite:false,side:T.DoubleSide}))

 // Static geometry buckets
 const gDeck=[],gDark=[],gHull=[],gRed=[],gOchre=[],gTrim=[]
 const gBrass=[],gCopper=[],gIron=[],gRope=[],gWeed=[],gGranite=[],gWetWood=[],gCabin=[],gCRoof=[],gPort=[]

 // ── 1. MAIN RAISED OBSERVATION DECK (local y = 0, world y = +1.84) AROUND CENTRAL GLASS WELL ──
 // Straight flush oak deck boards framing the 4.6 m x 6.0 m central glass floor-well!
 pushDeckBox(gDeck,3.0,.18,14.4,-3.8,-.09,0,false)
 pushDeckBox(gDeck,3.0,.18,14.4,3.8,-.09,0,false)
 pushDeckBox(gDeck,4.6,.18,4.2,0,-.09,-5.1,false)
 pushDeckBox(gDeck,4.6,.18,4.2,0,-.09,5.1,false)

 // Heavy tarred-oak scow hull sides extending smoothly from deck (+0.16) below waterline (-2.35)!
 // (Completely encloses the deep glass-well hydroscope shaft above world y = 0!)
 const hullH=2.50,hullCY=-1.10
 pushBox(gHull,.36,hullH,14.6,-5.22,hullCY,0)
 pushBox(gHull,.36,hullH,14.6,5.22,hullCY,0)
 pushBox(gHull,10.8,hullH,.36,0,hullCY,-7.22)
 pushBox(gHull,10.8,hullH,.36,0,hullCY,7.22)

 // Raked angled scow swim-bows (north bow z = -7.2..-8.5, south counter z = +7.2..+8.4)
 // Built with clean angled wedges so boards run straight with zero stair-stepping!
 {
  const bowShape=new T.Shape()
  bowShape.moveTo(0,.14);bowShape.lineTo(1.35,.06);bowShape.lineTo(.42,-2.25);bowShape.lineTo(0,-2.35);bowShape.closePath()
  const bowN=new T.ExtrudeGeometry(bowShape,{depth:10.6,bevelEnabled:false})
  bowN.translate(0,0,-5.3);bowN.rotateY(PI*.5);bowN.translate(0,0,-7.22)
  gHull.push(normalizeGeo(bowN))
  const bowS=new T.ExtrudeGeometry(bowShape,{depth:10.6,bevelEnabled:false})
  bowS.translate(0,0,-5.3);bowS.rotateY(-PI*.5);bowS.translate(0,0,7.22)
  gHull.push(normalizeGeo(bowS))
  // Flush bow & stern deck caps
  pushDeckBox(gDeck,10.4,.14,1.35,0,-.02,-7.85,false)
  pushDeckBox(gDeck,3.8,.14,1.25,-3.3,-.02,7.80,false)
  pushDeckBox(gDeck,3.8,.14,1.25,3.3,-.02,7.80,false)
 }

 // Bold iron-red rub-rails, ochre sheer stripe & corner fenders wrapping the entire scow hull
 for(const sx of [-1,1]){
  pushBox(gRed,.16,.18,15.8,sx*5.42,-.18,0)
  pushBox(gOchre,.12,.14,15.5,sx*5.40,.14,0)
  pushBox(gDark,.22,.20,15.0,sx*5.42,-1.10,0)
  // Vertical timber side ribs / fenders
  for(const kz of [-6.0,-3.2,0,3.2,6.0]){
   pushBox(gDark,.16,2.10,.22,sx*5.44,-.95,kz)
  }
 }
 pushBox(gRed,10.9,.18,.18,0,-.12,-8.52)
 pushBox(gOchre,10.8,.14,.14,0,.14,-8.48)
 pushBox(gRed,10.9,.18,.18,0,-.12,8.48)
 // Green river-weed clinging around the hull waterline (local y = -1.84)
 for(let i=0;i<14;i++){
  const z=-6.5+i*1.0
  pushBox(gWeed,.09,.44,.22,-5.45,-1.88,z,0,.2*i,.12)
  pushBox(gWeed,.09,.44,.22,5.45,-1.88,z,0,-.2*i,-.12)
 }

 // ── 2. STERN SKIFF-BOARDING DOCK (local y = -1.32, world y = +0.52) & 3 OAK BOARDING STEPS ──
 pushDeckBox(gDeck,4.8,.18,2.9,0,-1.53,10.6,false)
 pushBox(gHull,4.9,.95,3.0,0,-2.02,10.6)
 pushBox(gRed,5.0,.14,.16,0,-1.52,12.08)
 for(const sx of [-1,1]){
  pushBox(gRed,.16,.14,3.0,sx*2.44,-1.52,10.6)
  // Heavy stern mooring bollards with hemp wraps
  for(const bz of [9.5,11.7]){
   pushCyl(gDark,.12,.14,.52,8,sx*2.1,-1.20,bz)
   pushCyl(gRope,.18,.18,.10,9,sx*2.1,-1.36,bz)
  }
 }
 // Three wide oak steps climbing from stern dock (-1.32) up to raised observation deck (0)
 for(const [sz,sy] of [[8.95,-1.08],[8.25,-.72],[7.55,-.36]]){
  pushDeckBox(gDeck,2.8,.16,.76,0,sy-.08,sz,false)
  pushBox(gDark,2.76,.36,.12,0,sy-.24,sz+.34)
 }
 // Sloped stair stringers & turned brass boarding handrails
 for(const sx of [-1,1]){
  pushBeam(gDark,[sx*1.42,-1.44,9.35],[sx*1.42,0,7.15],.09,.09,6)
  pushCyl(gBrass,.04,.045,.95,7,sx*1.42,-.98,9.35)
  pushCyl(gBrass,.04,.045,.95,7,sx*1.42,.46,7.15)
  pushBeam(gBrass,[sx*1.42,-.52,9.35],[sx*1.42,.92,7.15],.034,.034,7)
 }
 // Outer deck safety stanchions & rope rails around bow/sides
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

 // ── 3. CENTRAL GLASS FLOOR-WELL & 3D LIT SUBMERGED 1864 GRANITE MILL-RACE (ABOVE world y = 0!) ──
 // Everything inside this dry hydroscope pit sits between local y = -0.06 and local y = -1.72
 // (world y = +1.78 down to world y = +0.12), so the opaque lake surface at world y = 0 NEVER occludes it!
 {
  const pitW=4.6,pitD=6.0,pitTop=-.06,pitBot=-1.72,pitH=pitTop-pitBot
  // Deep-water emerald pit lining walls & cobbled riverbed floor
  const wallN=new T.Mesh(track(new T.PlaneGeometry(pitW,pitH)),matPitWall)
  wallN.position.set(0,(pitTop+pitBot)*.5,-pitD*.5)
  host.add(wallN)
  const wallS=new T.Mesh(track(new T.PlaneGeometry(pitW,pitH)),matPitWall)
  wallS.rotation.y=PI;wallS.position.set(0,(pitTop+pitBot)*.5,pitD*.5)
  host.add(wallS)
  const wallW=new T.Mesh(track(new T.PlaneGeometry(pitD,pitH)),matPitWall)
  wallW.rotation.y=PI*.5;wallW.position.set(-pitW*.5,(pitTop+pitBot)*.5,0)
  host.add(wallW)
  const wallE=new T.Mesh(track(new T.PlaneGeometry(pitD,pitH)),matPitWall)
  wallE.rotation.y=-PI*.5;wallE.position.set(pitW*.5,(pitTop+pitBot)*.5,0)
  host.add(wallE)
  const floorM=new T.Mesh(track(new T.PlaneGeometry(pitW,pitD)),matPitFloor)
  floorM.rotation.x=-PI*.5;floorM.position.set(0,pitBot,0)
  host.add(floorM)

  // Submerged 1864 Cut-Granite Mill-Race Twin Arches spanning the wheel-pit!
  for(const az of [-1.75,1.55]){
   // Stepped ashlar granite abutments on both sides of the flume
   pushBox(gGranite,.95,1.35,.82,-1.82,-1.06,az)
   pushBox(gGranite,.95,1.35,.82,1.82,-1.06,az)
   // Curved multi-voussoir granite arch spanning across x = -1.45..+1.45
   const archN=9
   for(let i=0;i<archN;i++){
    const u=(i+.5)/archN
    const ang=PI*(.12+u*.76)
    const ax=-cos(ang)*1.48
    const ay=-1.26+sin(ang)*.82
    pushBox(gGranite,.44,.32,.76,ax,ay,az,0,0,PI*.5-ang)
   }
  }
  // Carved "1864" granite keystone plaque facing straight up at observers on the north arch!
  const dateStone=new T.Mesh(track(new T.BoxGeometry(.78,.14,.44)),matDateStone)
  dateStone.position.set(0,-.40,-1.75)
  dateStone.rotation.x=.22
  host.add(dateStone)

  // Submerged mossy cedar flume timbers, river cobbles, iron bevel gears, sunken brass mill-bell & strongbox!
  pushBeam(gWetWood,[-1.4,-1.56,-2.6],[1.2,-1.52,-2.2],.11,.10,6)
  pushBeam(gWetWood,[-1.5,-1.58,2.1],[1.4,-1.50,2.4],.12,.11,6)
  // Meshing rusted iron mill bevel gears resting beside the waterwheel
  pushCyl(gIron,.44,.44,.14,12,1.25,-1.56,-.25,.24,0,.18)
  pushCyl(gIron,.28,.28,.16,10,1.52,-1.44,.38,.12,0,-.22)
  // Gleaming submerged brass 1864 mill-bell & riveted iron mill strongbox!
  pushCone(gBrass,.22,.34,10,1.02,-1.48,.92,.45,.3,-.2)
  pushSphere(gBrass,.12,8,7,1.02,-1.36,.92)
  pushBox(gIron,.68,.38,.44,-1.18,-1.51,.98,0,.38,.08)
  pushBox(gBrass,.70,.05,.46,-1.18,-1.40,.98,0,.38,.08)
  // Rounded river cobbles & swaying submerged weed tufts across the pit floor
  for(const [cx,cz,r] of [
   [-1.5,-2.3,.24],[1.4,-2.4,.28],[-.6,2.3,.26],[.9,2.2,.22],[-1.7,.1,.25],[1.6,-1.1,.24],[.3,-1.0,.18]
  ]){
   pushSphere(gGranite,r,8,6,cx,-1.64,cz,1.2,.62,1.0)
   pushBox(gWeed,.09,.48,.14,cx+.12,-1.44,cz+.08,0,cx*2,.16)
  }

  // GIANT SUBMERGED BROKEN OVERSHOT TIMBER WATERWHEEL (animated rocking/turning in the current!)
  const wheelGroup=new T.Group()
  wheelGroup.position.set(-.18,-1.06,-.12)
  wheelGroup.rotation.set(.12,.22,.16)
  host.add(wheelGroup)
  host.userData.wheelGroup=wheelGroup
  {
   const ww=[],wi=[],wg=[]
   const R=.76,W=1.22
   // Twin circular oak shrouds (built from 16 crisp rim segments)
   for(const sx of [-W*.48,W*.48]){
    for(let i=0;i<16;i++){
     const a0=i/16*PI*2,a1=(i+1)/16*PI*2,am=(a0+a1)*.5
     const segLen=2*R*sin(PI/16)+.03
     pushBox(ww,.09,.14,segLen,sx,sin(am)*R,cos(am)*R,am,0,0)
    }
    // 8 radial oak spokes
    for(let i=0;i<8;i++){
     const a=i/8*PI*2
     pushBeam(ww,[sx,0,0],[sx,sin(a)*R,cos(a)*R],.045,.038,5)
    }
   }
   // 14 timber overshot waterwheel bucket-paddles (skip 2 broken ones so it reads as genuinely drowned & weathered!)
   for(let i=0;i<14;i++){
    if(i===3||i===10)continue
    const a=i/14*PI*2
    pushBox(ww,W-.06,.05,.18,0,sin(a)*(R-.04),cos(a)*(R-.04),a+.45,0,0)
    if(i%3===0){
     pushBox(wg,.22,.34,.08,(i%2?-.28:.26),sin(a)*R-.12,cos(a)*R,0,i,.2)
    }
   }
   // Heavy rusted iron axle & hub flanges
   pushCyl(wi,.11,.11,W+.55,10,0,0,0,0,0,PI*.5)
   pushCyl(wi,.20,.20,.14,10,-W*.48,0,0,0,0,PI*.5)
   pushCyl(wi,.20,.20,.14,10,W*.48,0,0,0,0,PI*.5)
   const mW=finishParts(ww,matWetWood,disposables,false)
   const mI=finishParts(wi,matIron,disposables,false)
   const mG=finishParts(wg,matWeed,disposables,false)
   if(mW)wheelGroup.add(mW)
   if(mI)wheelGroup.add(mI)
   if(mG)wheelGroup.add(mG)
  }

  // Two gentle shimmering underwater caustic curtains inside the pit (just under glass & over cobbles)
  const causticTop=new T.Mesh(track(new T.PlaneGeometry(pitW-.12,pitD-.12)),matCaustic)
  causticTop.rotation.x=-PI*.5
  causticTop.position.set(0,-.16,0)
  host.add(causticTop)
  const causticBot=new T.Mesh(track(new T.PlaneGeometry(pitW-.16,pitD-.16)),matCaustic)
  causticBot.rotation.x=-PI*.5
  causticBot.position.set(0,-1.65,0)
  host.add(causticBot)
  host.userData.causticTop=causticTop
  host.userData.causticBot=causticBot

  // CRYSTAL PLATE-GLASS VIEWING FLOOR + RIVETED BRASS MULLIONS + WAIST-HIGH BRASS RAILING!
  const glassPane=new T.Mesh(track(new T.PlaneGeometry(pitW,pitD)),matGlass)
  glassPane.rotation.x=-PI*.5
  glassPane.position.set(0,-.04,0)
  host.add(glassPane)
  // Heavy iron & brass well coaming + 6-pane riveted brass mullions
  pushBox(gIron,pitW+.28,.12,.14,0,.02,-pitD*.5-.06)
  pushBox(gIron,pitW+.28,.12,.14,0,.02,pitD*.5+.06)
  pushBox(gIron,.14,.12,pitD+.28,-pitW*.5-.06,.02,0)
  pushBox(gIron,.14,.12,pitD+.28,pitW*.5+.06,.02,0)
  pushBox(gBrass,.11,.08,pitD,0,-.02,0)
  pushBox(gBrass,pitW,.08,.11,0,-.02,-1.0)
  pushBox(gBrass,pitW,.08,.11,0,-.02,1.0)
  // Turned brass observation railing around the glass well (open entry gap on south side x = -0.8..+0.8!)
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

 // ── 4. WINCHED WATERPROOF COPPER DROP-LANTERN + STARBOARD BRASS GRAPPLE CRANE & 13.4 m SURVEY MAST ──
 const haloSprites=[]
 function addLanternHalo(x,y,z,nightScale,col=0xffe09c,parent=host){
  const sm=track(new T.SpriteMaterial({
   map:haloTex,color:col,transparent:true,opacity:.09,
   blending:T.AdditiveBlending,depthWrite:false
  }))
  const sp=new T.Sprite(sm)
  sp.position.set(x,y,z)
  sp.scale.set(nightScale*.24,nightScale*.24,1)
  parent.add(sp)
  haloSprites.push({sp,mat:sm,nightScale})
  return {sp,mat:sm}
 }

 // Iron-Red A-Frame Salvage Gantry straddling the glass well at z = -1.6
 const gz=-1.6,ganH=5.4
 for(const sx of [-1,1]){
  pushBeam(gRed,[sx*3.25,0,gz-.75],[sx*2.65,ganH,gz],.13,.11,7)
  pushBeam(gRed,[sx*3.25,0,gz+.75],[sx*2.65,ganH,gz],.13,.11,7)
  pushBeam(gIron,[sx*3.10,1.65,gz-.55],[sx*3.10,1.65,gz+.55],.055,.055,6)
  pushBeam(gIron,[sx*2.90,3.45,gz-.32],[sx*2.90,3.45,gz+.32],.055,.055,6)
  // Heavy riveted base shoes
  pushBox(gIron,.55,.18,1.85,sx*3.25,.09,gz)
 }
 // Overhead iron-red gantry I-beam & diagonal knee braces
 pushBox(gRed,6.2,.28,.24,0,ganH,gz)
 pushBox(gIron,6.3,.08,.34,0,ganH+.16,gz)
 pushBox(gIron,6.3,.08,.34,0,ganH-.16,gz)
 pushBeam(gIron,[-2.65,ganH-1.2,gz],[-1.45,ganH-.12,gz],.05,.05,5)
 pushBeam(gIron,[2.65,ganH-1.2,gz],[1.45,ganH-.12,gz],.05,.05,5)
 // Overhead brass trolley sheaves
 pushCyl(gBrass,.20,.20,.14,10,-.75,ganH-.30,gz,PI*.5,0,0)
 pushCyl(gBrass,.20,.20,.14,10,.65,ganH-.30,gz,PI*.5,0,0)

 // Tall 13.4 m Ochre-and-Iron-Red Survey Mast rising cleanly from the gantry crown!
 pushBeam(gDark,[0,ganH,gz],[0,13.4,gz],.16,.075,9)
 for(const my of [7.2,9.4,11.2,12.6]){
  pushCyl(gRed,.15,.15,.22,9,0,my,gz)
 }
 // Survey cross-yard with red-and-white sighting cones (readable at 300 m - 1.5 km!)
 pushBeam(gOchre,[-2.2,10.6,gz],[2.2,10.6,gz],.055,.045,7)
 pushCone(gRed,.22,.56,8,-2.0,10.15,gz,PI,0,0)
 pushCone(gTrim,.22,.56,8,2.0,10.15,gz,PI,0,0)
 // Guy stays from mast to bow & flanks
 for(const [gx,gz2] of [[-4.8,-6.5],[4.8,-6.5],[-4.8,4.2],[4.8,4.2]]){
  pushBeam(gRope,[0,10.5,gz],[gx,.12,gz2],.020,.020,5)
 }
 // Masthead Brass Beacon Lantern at y = 12.6 (quarter-size daylight glint, soft dusk halo!)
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

 // Rippling Red-Gold-Teal Survey Burgee Flag at masthead (y = 13.15)
 const burgeeGroup=new T.Group()
 burgeeGroup.position.set(0,13.08,gz)
 host.add(burgeeGroup)
 const burgeeGeo=track(new T.PlaneGeometry(2.35,.95,8,2))
 burgeeGeo.translate(1.18,0,0)
 const burgeeBase=new Float32Array(burgeeGeo.attributes.position.array)
 const burgeeMesh=new T.Mesh(burgeeGeo,matBurgee)
 burgeeGroup.add(burgeeMesh)

 // Starboard Brass Grapple Winch Drum (x = 3.55, z = -0.2) & Port Copper Drop-Lantern Winch (x = -3.55, z = -0.2)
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

 // Animated Waterproof Copper Drop-Lantern hanging straight down inside the illuminated glass pit!
 const dropLanternGroup=new T.Group()
 dropLanternGroup.position.set(-.78,-.88,.48)
 host.add(dropLanternGroup)
 const dropBulbMat=track(new T.MeshStandardMaterial({
  color:0xfff0b8,emissive:0xffb038,emissiveIntensity:1.55,roughness:.25,metalness:0
 }))
 {
  const cp=[],gl=[]
  pushCone(cp,.20,.16,10,0,.22,0)
  pushCyl(cp,.17,.17,.06,10,0,-.20,0)
  for(let k=0;k<4;k++){
   const a=k*PI*.5
   pushBeam(cp,[cos(a)*.17,.16,sin(a)*.17],[cos(a)*.17,-.18,sin(a)*.17],.014,.014,5)
  }
  const m1=finishParts(cp,matCopper,disposables,false)
  if(m1)dropLanternGroup.add(m1)
  const bulb=new T.Mesh(track(new T.CylinderGeometry(.13,.13,.32,10)),dropBulbMat)
  dropLanternGroup.add(bulb)
  // Soft warm underwater bloom right around the submerged copper lantern!
  addLanternHalo(0,0,0,1.45,0xffcb68,dropLanternGroup)
 }
 // Drop-lantern suspension chain down from gantry sheave
 const dropChain=new T.Mesh(track(new T.CylinderGeometry(.014,.014,6.4,6)),matBrass)
 dropChain.position.set(-.78,2.25,.48)
 host.add(dropChain)

 // Animated 4-Jaw Brass Grappling Claw & Heirloom 1864 Brass Sluice-Key hanging from starboard gantry!
 const grappleGroup=new T.Group()
 grappleGroup.position.set(.68,-.75,-.38)
 host.add(grappleGroup)
 {
  const gp=[],gi=[]
  pushCyl(gp,.11,.13,.28,9,0,.18,0)
  for(let k=0;k<4;k++){
   const a=k*PI*.5
   pushBeam(gp,[cos(a)*.08,.08,sin(a)*.08],[cos(a)*.26,-.16,sin(a)*.26],.024,.020,5)
   pushBeam(gp,[cos(a)*.26,-.16,sin(a)*.26],[cos(a)*.12,-.36,sin(a)*.12],.020,.012,5)
  }
  // Heirloom cast-brass 1864 Sluice-Key clutched in the jaws when hauled!
  pushCyl(gp,.07,.07,.03,8,0,-.22,0,PI*.5,0,0)
  pushBox(gp,.04,.22,.03,0,-.34,0)
  pushBox(gp,.08,.05,.03,.05,-.40,0)
  const m1=finishParts(gp,matBrass,disposables,false)
  if(m1)grappleGroup.add(m1)
 }
 const grappleChain=new T.Mesh(track(new T.CylinderGeometry(.015,.015,6.2,6)),matIron)
 grappleChain.position.set(.68,2.35,-.38)
 host.add(grappleChain)

 // ── 5. SCALLOPED TEAL-AND-CREAM STRIPED CANVAS SUN-AWNING OVER THE GLASS WELL ──
 // Cuts glare off the viewing glass and ripples softly in the river breeze!
 {
  const awW=5.3,awD=5.6,awY=3.28,awZ=.15
  // Six turned brass awning stanchions
  for(const sx of [-2.60,2.60])for(const sz of [-2.55,.15,2.85]){
   pushCyl(gBrass,.038,.044,awY,7,sx,awY*.5,sz)
   pushSphere(gBrass,.065,7,6,sx,awY+.05,sz)
  }
  pushBeam(gBrass,[-2.60,awY,-2.55],[-2.60,awY,2.85],.032,.032,6)
  pushBeam(gBrass,[2.60,awY,-2.55],[2.60,awY,2.85],.032,.032,6)
  // Gently arched canvas canopy (animated subtle breeze ripple!)
  const canopyGeo=track(new T.PlaneGeometry(awW,awD,12,10))
  canopyGeo.rotateX(-PI*.5)
  const cpos=canopyGeo.attributes.position
  for(let i=0;i<cpos.count;i++){
   const px=cpos.getX(i),pz=cpos.getZ(i)
   const arch=cos(px/(awW*.5)*PI*.5)*.46
   cpos.setY(i,awY+arch)
  }
  canopyGeo.translate(0,0,awZ)
  canopyGeo.computeVertexNormals()
  const canopyBase=new Float32Array(cpos.array)
  const canopyMesh=new T.Mesh(canopyGeo,matAwning)
  canopyMesh.castShadow=true
  host.add(canopyMesh)
  host.userData.canopy={geo:canopyGeo,base:canopyBase}

  // Hanging scalloped valance curtains along east & west edges of the striped awning!
  const valanceMeshes=[]
  for(const sx of [-1,1]){
   const vGeo=track(new T.PlaneGeometry(awD,.46,16,3))
   const vp=vGeo.attributes.position
   for(let i=0;i<vp.count;i++){
    const vx=vp.getX(i),vy=vp.getY(i)
    if(vy<0){
     const scallop=Math.abs(sin(vx*3.2))*.12
     vp.setY(i,vy+scallop)
    }
   }
   vGeo.rotateY(sx*PI*.5)
   vGeo.translate(sx*awW*.5,awY-.22,awZ)
   vGeo.computeVertexNormals()
   const vBase=new Float32Array(vp.array)
   const vm=new T.Mesh(vGeo,matAwning)
   host.add(vm)
   valanceMeshes.push({geo:vGeo,base:vBase,side:sx})
  }
  host.userData.valances=valanceMeshes
 }

 // ── 6. BOW SAGE-GREEN CHART-HOUSE, COPPER-PATINA ROOF, BRASS DIVING HELMET & SIGNBOARD ──
 {
  const cx=-1.75,cz=-5.35,cw=3.25,cd=2.45,chFront=2.35,chBack=1.95
  // Sage-green clapboard walls & cream corner posts
  pushBox(gCabin,cw,chBack,cd,cx,chBack*.5,cz)
  const wg=new T.Shape()
  wg.moveTo(-cd*.5,0);wg.lineTo(cd*.5,0);wg.lineTo(cd*.5,chFront-chBack);wg.closePath()
  const wext=new T.ExtrudeGeometry(wg,{depth:cw,bevelEnabled:false})
  wext.translate(0,0,-cw*.5);wext.rotateY(-PI*.5);wext.translate(cx,chBack,cz)
  gCabin.push(normalizeGeo(wext))
  for(const sx of [-1,1])for(const sz of [-1,1]){
   pushBox(gTrim,.14,chBack+.20,.14,cx+sx*(cw*.5-.02),(chBack+.20)*.5,cz+sz*(cd*.5-.02))
  }
  // Oxidized verdigris copper-patina sloped roof
  const sl=Math.hypot(cd+.45,chFront-chBack)
  const sa=atan2(chFront-chBack,cd)
  pushBox(gCRoof,cw+.50,.09,sl,cx,(chFront+chBack)*.5+.06,cz,-sa,0,0)
  // Cabin door & glowing brass-framed porthole windows!
  pushBox(gDark,.84,1.76,.08,cx-.65,.88,cz+cd*.5+.04)
  pushBox(gTrim,.94,1.86,.04,cx-.65,.88,cz+cd*.5+.02)
  pushSphere(gBrass,.045,6,6,cx-.34,.86,cz+cd*.5+.09)
  // Two round brass-framed portholes facing deck & river
  for(const [px,py,pz,ry] of [
   [cx+.68,1.32,cz+cd*.5+.05,0],
   [cx+cw*.5+.05,1.30,cz,PI*.5],
   [cx-cw*.5-.05,1.30,cz,-PI*.5]
  ]){
   pushCyl(gBrass,.32,.32,.08,12,px,py,pz,PI*.5,ry,0)
   pushCyl(gPort,.25,.25,.10,12,px,py,pz,PI*.5,ry,0)
  }
  // Iron stovepipe with cap (emits soft woodsmoke!)
  const pipeX=cx-1.05,pipeZ=cz-.55
  pushCyl(gIron,.09,.10,1.65,8,pipeX,chBack+.82,pipeZ)
  pushCone(gIron,.19,.11,8,pipeX,chBack+1.72,pipeZ)
  host.userData.chimneyTop=[pipeX,chBack+1.75,pipeZ]
 }

 // Starboard Bow Workbench with Gleaming Brass Diving Helmet, Coiled Air-Hose & Copper Salvage Tray!
 {
  const bx=2.15,bz=-5.25
  pushBox(gDark,2.35,.86,.92,bx,.43,bz)
  pushBox(gTrim,2.42,.05,.98,bx,.87,bz)
  // Gleaming 1880s Brass Diving Helmet (dome + breastplate + 3 glass faceports!)
  const hx=bx-.45,hz=bz+.05
  pushCyl(gBrass,.26,.34,.14,10,hx,.96,hz)
  pushSphere(gBrass,.22,12,10,hx,1.18,hz,1,1.08,1)
  pushCyl(gCopper,.09,.09,.08,9,hx,1.18,hz+.20,PI*.5,0,0)
  pushCyl(gPort,.065,.065,.09,9,hx,1.18,hz+.21,PI*.5,0,0)
  pushCyl(gCopper,.07,.07,.08,8,hx-.19,1.18,hz+.05,0,0,PI*.5)
  pushCyl(gCopper,.07,.07,.08,8,hx+.19,1.18,hz+.05,0,0,PI*.5)
  // Coiled rubber/hemp diving air-hose & copper sorting salvage tray
  pushCyl(gRope,.28,.28,.12,12,bx+.45,.95,bz+.05)
  pushCyl(gCopper,.28,.22,.10,12,3.70,.08,-2.20)
  pushSphere(gBrass,.08,7,6,3.66,.15,-2.18)
  pushBox(gDark,.72,.44,.52,3.85,.22,-2.95)
 }

 // Hand-Painted Mill-Race Signboard on South-West Deck (generous wood margin, crisp readability!)
 pushCyl(gDark,.055,.065,1.88,6,-3.82,.94,4.81)
 pushCyl(gDark,.055,.065,1.88,6,-2.56,.94,4.60)
 const signBoard=new T.Mesh(track(new T.BoxGeometry(1.96,.98,.07)),matSign)
 signBoard.position.set(-3.20,1.58,4.80)
 signBoard.rotation.set(0,.16,0)
 signBoard.castShadow=true
 host.add(signBoard)

 // Two Stern Skiff-Landing Lantern Posts (x = ±2.0, z = 11.6) with delicate daylight/dusk halos!
 const postBulbMats=[]
 for(const lx of [-2.0,2.0]){
  pushCyl(gDark,.065,.08,2.15,7,lx,-.26,11.6)
  pushBeam(gIron,[lx,.76,11.6],[lx-(lx>0?.32:-.32),.76,11.6],.03,.03,5)
  const bx=lx-(lx>0?.28:-.28)
  pushCyl(gBrass,.11,.12,.06,7,bx,.68,11.6)
  pushCyl(gBrass,.10,.11,.06,7,bx,.40,11.6)
  const bm=track(new T.MeshStandardMaterial({
   color:0xffe49a,emissive:0xffad42,emissiveIntensity:.45,roughness:.35,metalness:0
  }))
  postBulbMats.push(bm)
  const bmesh=new T.Mesh(track(new T.CylinderGeometry(.082,.082,.25,7)),bm)
  bmesh.position.set(bx,.54,11.6)
  host.add(bmesh)
  addLanternHalo(bx,.54,11.6,1.25)
 }

 // ── 7. FOUR MOSSY GRANITE MILL-DAM PIER TOPS BREAKING THE RIVER OUTSIDE + LACY WAVE FOAM ──
 const foamSpots=[
  {x:-5.5,z:-5.2,yaw:.2,s:1.45},{x:5.5,z:-5.2,yaw:1.1,s:1.45},
  {x:-5.5,z:0,yaw:.7,s:1.50},{x:5.5,z:0,yaw:2.1,s:1.50},
  {x:-5.5,z:5.2,yaw:1.6,s:1.45},{x:5.5,z:5.2,yaw:.4,s:1.45},
  {x:0,z:-8.5,yaw:0,s:1.85},{x:-3.2,z:-8.3,yaw:.5,s:1.55},{x:3.2,z:-8.3,yaw:1.8,s:1.55},
  {x:0,z:12.1,yaw:.3,s:1.55},{x:-2.6,z:10.6,yaw:1.2,s:1.30},{x:2.6,z:10.6,yaw:2.4,s:1.30}
 ]
 for(const [px,pz,pw,pd,topY,rot,moorPt] of [
  [-5.2,-10.8,2.1,1.9,-1.05,.22,[-4.4,.1,-7.6]],
  [4.8,-11.2,2.2,1.8,-1.12,-.18,[4.4,.1,-7.6]],
  [-8.2,-2.2,1.9,2.1,-1.18,.35,[-5.2,.1,-2.2]],
  [8.2,1.8,1.9,2.0,-1.16,-.28,[5.2,.1,1.8]]
 ]){
  const h=topY+3.8
  pushBox(gGranite,pw,h,pd,px,topY-h*.5,pz,0,rot,0)
  pushBox(gGranite,pw+.18,.22,pd+.18,px,topY+.05,pz,0,rot,0)
  // Mossy weed skirt at river waterline (local y = -1.84)
  pushBox(gWeed,pw+.16,.42,pd+.16,px,-1.84,pz,0,rot,0)
  // Red-and-white survey range pole planted in each drowned pier top
  pushCyl(gRed,.045,.05,1.55,6,px,topY+.92,pz)
  pushCyl(gTrim,.052,.052,.32,6,px,topY+1.35,pz)
  // Heavy rusted mooring chain running taut from the drowned pier to the scow hull!
  pushBeam(gIron,[px,topY+.12,pz],moorPt,.034,.034,5)
  foamSpots.push({x:px,z:pz,yaw:rot,s:1.75})
 }

 // Two layered lacy broken-up wave-moving sea-foam sheets at the exact river waterline (local y = -1.82)!
 const foamPartsA=[],foamPartsB=[]
 for(let i=0;i<foamSpots.length;i++){
  const f=foamSpots[i],sc=f.s||1.4
  const pA=new T.PlaneGeometry(2.3*sc,2.3*sc)
  pA.rotateX(-PI*.5);pA.rotateY(f.yaw+(i%5)*.9);pA.translate(f.x,-1.81,f.z)
  foamPartsA.push(normalizeGeo(pA))
  const pB=new T.PlaneGeometry(2.65*sc,2.65*sc)
  pB.rotateX(-PI*.5);pB.rotateY(f.yaw+1.7+(i%4)*.7);pB.translate(f.x,-1.83,f.z)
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
 addMesh(gHull,matHull)
 addMesh(gRed,matIronRed)
 addMesh(gOchre,matOchre)
 addMesh(gTrim,matTrim)
 addMesh(gBrass,matBrass)
 addMesh(gCopper,matCopper)
 addMesh(gIron,matIron)
 addMesh(gRope,matRope,false)
 addMesh(gWeed,matWeed,false)
 addMesh(gGranite,matGranite)
 addMesh(gWetWood,matWetWood)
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

 // ── 9. SHARED CROWD (g.towns.throng): 2 LEANING OVER GLASS WELL, 1 AT GRAPPLE WINCH, 1 BY DIVING HELMET ──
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
  // Two observers leaning over the brass rail gazing straight down at the 1864 waterwheel!
  addGuest({kind:'viewer',as:'clerk',x:-2.78,z:1.25,tx:0,tz:-.15,clip:'lean',alt:'gaze'},31201)
  addGuest({kind:'viewer',as:'merchant',x:2.78,z:1.65,tx:-.15,tz:-.10,clip:'gaze',alt:'lean'},31247)
  // One deckhand tending the starboard brass grapple winch
  addGuest({kind:'winch',as:'deckhand',x:4.25,z:-.22,tx:3.55,tz:-.20,clip:'tend',alt:'tally'},31289)
  // One curious visitor inspecting the gleaming brass diving helmet & chart bench at the bow
  addGuest({kind:'helm',as:'rover',x:1.85,z:-4.15,tx:1.75,tz:-5.20,clip:'browse',alt:'chat'},31327)
  return list
 }

 // Real warm WebGPU point lights: inside the glass pit (lighting the sunken granite arch & wheel!),
 // stern landing steps, bow chart-house & tall 12.6 m survey mast beacon!
 if(kit.lights){
  kit.lights.push(
   {x:-.6,y:-.8,z:.3,r:16,color:0xffb648,on:g=>.55+(1-(g.day??1))*.65},
   {x:0,y:.6,z:11.4,r:15,color:0xffad50,on:g=>1-(g.day??1)*.85},
   {x:0,y:12.6,z:-1.6,r:28,color:0xffca68,on:g=>1-(g.day??1)*.88}
  )
 }

 // ── 10. LIVE PER-FRAME ANIMATION TICK ──
 const wheelGroup=host.userData.wheelGroup
 const causticTop=host.userData.causticTop
 const causticBot=host.userData.causticBot
 const canopy=host.userData.canopy
 const valances=host.userData.valances||[]
 const prevTurn=kit.turn
 kit.turn=env=>{
  prevTurn?.(env)
  const {t=0,g,state,night=0}=env||{}
  const wTime=g?.w?.time??t
  const dusk=max(0,min(1,night*1.25))

  const grapSt=state?.state?.['glass-well-scow.grapple']??g?.w?.province?.sites?.state?.['glass-well-scow.grapple']
  const grapActive=!!(grapSt&&grapSt.until>wTime)
  const grapFrac=grapActive?min(1,max(0,(wTime-(grapSt.at||wTime))/max(1,(grapSt.until-(grapSt.at||wTime))))):0

  // Drowned 1864 timber waterwheel rocks & creaks gently in the French River current!
  if(wheelGroup){
   wheelGroup.rotation.x=.12+sin(t*.72)*.14+(grapActive?sin(t*2.4)*.18:0)
  }

  // Waterproof copper drop-lantern bobs gently in the river current, dipping deeper at dusk or during haul!
  const dropY=-.82-dusk*.30-(grapActive?sin(grapFrac*PI)*.25:0)+sin(t*1.4)*.05
  dropLanternGroup.position.y=dropY
  dropLanternGroup.rotation.z=sin(t*1.1)*.08
  dropChain.position.y=dropY+3.22
  lanternDrum.rotation.x=sin(t*.5)*.12+dusk*.8

  // Starboard brass grappling claw lowers & hauls the gleaming 1864 Sluice-Key!
  if(grapActive){
   grappleDrum.rotation.x=t*(grapSt.paired?4.0:2.2)
   const lift=grapSt.paired?sin(grapFrac*PI)*2.45:sin(grapFrac*PI)*1.10
   grappleGroup.position.y=-.92+lift
   grappleGroup.rotation.y=t*1.5
  }else{
   grappleDrum.rotation.x=sin(t*.45)*.08
   grappleGroup.position.y=-.74+sin(t*1.25)*.08
   grappleGroup.rotation.y=sin(t*.6)*.22
  }
  grappleChain.position.y=grappleGroup.position.y+3.18

  // Shimmering underwater caustics drift cleanly inside the glass well
  if(causticTop){
   causticTop.position.x=sin(t*.65)*.12
   causticTop.position.z=cos(t*.52)*.14
   matCaustic.opacity=.16+.06*(.5+.5*sin(t*1.8))-dusk*.04
  }
  if(causticBot){
   causticBot.position.x=cos(t*.58)*.10
   causticBot.position.z=sin(t*.49)*.12
  }

  // Scalloped teal-and-cream canvas sun-awning & valances ripple gently in the river breeze
  if(canopy){
   const p=canopy.geo.attributes.position,b=canopy.base
   for(let i=0;i<p.count;i++){
    const bx=b[i*3],by=b[i*3+1],bz=b[i*3+2]
    const edge=min(1,Math.abs(bx)/2.4)
    p.setY(i,by+sin(t*2.6+bz*1.4+bx*.9)*.038*edge)
   }
   p.needsUpdate=true
  }
  for(const v of valances){
   const p=v.geo.attributes.position,b=v.base
   for(let i=0;i<p.count;i++){
    const bx=b[i*3],by=b[i*3+1],bz=b[i*3+2]
    const drop=max(0,3.28-by)/.46
    p.setX(i,bx+sin(t*3.1+bz*1.9+v.side)*.055*drop)
   }
   p.needsUpdate=true
  }

  // Masthead survey burgee ripples in the west breeze
  const bp=burgeeGeo.attributes.position
  for(let i=0;i<bp.count;i++){
   const bx=burgeeBase[i*3],by=burgeeBase[i*3+1],bz=burgeeBase[i*3+2]
   const u=max(0,bx/2.35)
   bp.setXYZ(i,bx,by+sin(t*4.6-u*4.2)*.08*u,bz+cos(t*3.9-u*3.6)*.16*u)
  }
  bp.needsUpdate=true
  burgeeGroup.rotation.y=-.20+sin(t*.65)*.14

  // Two-layer broken lacy river-foam curls & breathes around the hull and drowned granite piers!
  if(foamMeshA){
   foamMeshA.position.set(sin(t*1.25)*.16,sin(t*1.75)*.03,cos(t*1.05)*.18)
   const sa=1+sin(t*1.5)*.05
   foamMeshA.scale.set(sa,1,1+cos(t*1.35)*.05)
   matFoamA.opacity=.32+.18*(.5+.5*sin(t*1.6))
  }
  if(foamMeshB){
   foamMeshB.position.set(cos(t*1.05+1.3)*.20,cos(t*1.55+.8)*.03,sin(t*1.20+2.0)*.20)
   const sb=1+cos(t*1.35+1.0)*.06
   foamMeshB.scale.set(sb,1,1+sin(t*1.20+.7)*.05)
   matFoamB.opacity=.26+.18*(.5+.5*cos(t*1.40+1.8))
  }

  // Soft chart-house stovepipe woodsmoke
  for(const p of smokePuffs){
   const u=(t*.14+p.phase)%1
   p.m.position.set(cTop[0]+u*3.1+sin(t*1.1+p.phase*6.28)*.30,cTop[1]+.20+u*4.2,cTop[2]+u*.75)
   const sc=.55+u*2.4
   p.m.scale.set(sc,sc*.88,1)
   p.mat.opacity=sin(u*PI)*.42*(1-u*.35)
  }

  // Portholes, underwater copper drop-lantern & delicate quarter-size-daylight / soft-night halos!
  matPort.emissiveIntensity=.24+dusk*1.35
  dropBulbMat.emissiveIntensity=1.25+dusk*1.35+(grapActive?.5:0)
  mastBulbMat.emissiveIntensity=.32+dusk*1.55
  for(const bm of postBulbMats)bm.emissiveIntensity=.25+dusk*1.35
  for(const h of haloSprites){
   const hs=h.nightScale*(.24+.76*dusk)
   h.sp.scale.set(hs,hs,1)
   h.mat.opacity=.08+dusk*.34+sin(t*2.9)*.02*dusk
  }

  // Shared GPU crowd placed in exact absolute floating-deck coordinates!
  const throng=g?.towns?.throng
  if(throng){
   if(!crowdList)crowdList=initScowCrowd(throng)
   const deckMat=(kit.root.parent&&kit.root.parent!==kit.scene?kit.root.parent:kit.root).matrix
   const placeGuest=(who,lx,ly,lz,localYaw,clip,runT,prop)=>{
    crowdSpot.set(lx,ly,lz).applyMatrix4(deckMat)
    crowdDir.set(-sin(localYaw),0,-cos(localYaw)).transformDirection(deckMat)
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
 // Tarred scow hull + ochre trim + low stern dock
 b.box('oak',0x3b2f24,0,-1.0,0,10.8,2.2,15.6)
 b.box('plain',0x9e3226,0,-.15,0,11.1,.26,15.9)
 b.box('oak',0x584432,0,-1.6,10.6,4.8,.9,3.0)
 // Teal-and-cream sun-awning + sage-green chart-house
 b.box('plain',0x22646c,0,3.5,.15,5.4,.62,5.6)
 b.box('plain',0x3f6758,-1.75,1.15,-5.35,3.3,2.3,2.5)
 // Iron-red salvage gantry + tall 13.4 m survey mast + cross-yard + beacon
 b.box('plain',0x9e3226,-2.9,2.7,-1.6,.40,5.4,.50)
 b.box('plain',0x9e3226,2.9,2.7,-1.6,.40,5.4,.50)
 b.box('plain',0x9e3226,0,5.4,-1.6,6.2,.36,.36)
 b.round('oak',0x4c3a28,0,5.4,-1.6,.16,8.0,.08,6)
 b.box('plain',0xcf9a38,0,10.6,-1.6,4.4,.18,.18)
 b.box('plain',0xa82c22,1.2,13.1,-1.6,2.3,.85,.14)
 b.round('lit',0xffca68,.48,12.6,-1.6,.34,.48,.32,7)
 // Mossy granite mill-dam pier tops off the bow
 b.box('plain',0x55625d,-5.2,-1.6,-10.8,2.2,1.1,2.0)
 b.box('plain',0x55625d,4.8,-1.6,-11.2,2.2,1.1,2.0)
}

registerProp('glass-well-scow',buildGlassWellScow)
