// Seven handcrafted Northern Roadside Curiosities & Funny Finds (Highway 17 North & Highway 534):
// Pure WebGPU-safe PBR + graniteMasonry + stopArt shared materials, zero GLSL, zero repeated white-sign panels!
// Every stop tells its joke through distinct 3D physical storytelling:
// 1. mooseVanityMirror: Antler-crowned gilded saloon mirror, flat cap & red bowtie on peg, vanity comb/brush, muddy hoofprints (no sign panel).
// 2. greatPotholeMonument: Granite-curbed puddle with half-sunk wagon wheel, bobbing miniature rowboat, tiny lighthouse, velvet ropes & low verdigris bronze cairn.
// 3. honestyPieSafe: Whitewashed screened pie-safe, coffee can overflowing with bear-paid pinecones, tipped blueberry pie plate, bear pawprints & dinner triangle (no sign panel).
// 4. overlyHonestFingerpost: 7 pointed chevron-tipped coloured wooden arrow blades with spinning crimson top arrow & brass weathercock (no rectangular frame sign).
// 5. wirelessOttawaPhone: Solitary telegraph pole, oak crank phone, dangling copper coil ending in a tin can, and giant east-pointing brass megaphone (no sign panel).
// 6. bearProofMailbox: 4.2 m sky-high stenciled "R.R. #3" tin mailbox, too-short ladder, postman's wooden stilts, poke-broom, claw marks & pulley flag (no sign panel).
// 7. fenceGateNoFence: Monumental granite piers & white five-bar gate with red rail-stenciled "SHUT GATE", heavy padlock & chain standing alone in open grass.
import * as T from 'three'
import {
 addPart,mergeParts,beamGeo,onKitClose,
 sharedTimberMaterial,sharedPaintedWoodMaterial,sharedMetalMaterial,sharedMirrorMaterial
} from './stopArt.js'
import {weathered,rockMaterial} from '../wildRocks.js'
import {graniteMasonry} from '../webgpu/stonework.js'

const {PI,sin,cos}=Math
const _texCache=new Map()
let _wildRockMat=null
const _rockGeos=new Map()

function chainTurn(kit,fn){
 const prev=kit.turn
 kit.turn=ctx=>{prev?.(ctx);fn(ctx)}
}

function addBatch(parent,arr,mat,disposables,cast=true,recv=true){
 if(!arr.length)return null
 const g=mergeParts(arr)
 disposables.push(g)
 const m=new T.Mesh(g,mat)
 m.castShadow=cast;m.receiveShadow=recv
 parent.add(m)
 return m
}

function makeBox(arr,w,h,d,x,y,z,col,ry=0,rx=0,rz=0){
 const g=new T.BoxGeometry(w,h,d)
 if(rx)g.rotateX(rx);if(rz)g.rotateZ(rz);if(ry)g.rotateY(ry)
 g.translate(x,y+h*.5,z)
 addPart(arr,g,col)
}

function makeCyl(arr,rt,rb,h,x,y,z,col,segs=12,rx=0,rz=0,ry=0){
 const g=new T.CylinderGeometry(rt,rb,h,segs)
 if(rx)g.rotateX(rx);if(rz)g.rotateZ(rz);if(ry)g.rotateY(ry)
 g.translate(x,y+h*.5,z)
 addPart(arr,g,col)
}

function sharedWildRock(){
 if(!_wildRockMat){
  _wildRockMat=rockMaterial()
  _wildRockMat.userData.shared=true
 }
 return _wildRockMat
}

function rockGeo(key,rx,ry,rz,seed){
 if(_rockGeos.has(key))return _rockGeos.get(key)
 const g=weathered(seed,false,3)
 g.scale(rx,ry,rz)
 g.computeVertexNormals()
 g.computeBoundingSphere()
 _rockGeos.set(key,g)
 return g
}

function makeTex(key,W,H,draw){
 if(_texCache.has(key))return _texCache.get(key)
 const c=document.createElement('canvas');c.width=W;c.height=H
 draw(c.getContext('2d'),W,H)
 const tex=new T.CanvasTexture(c)
 tex.colorSpace=T.SRGBColorSpace
 tex.anisotropy=8
 _texCache.set(key,tex)
 return tex
}

function attachPlane(host,disposables,tex,w,h,x,y,z,ry=0,rx=0,both=false,rough=.74,metal=.06){
 const mat=new T.MeshStandardMaterial({map:tex,roughness:rough,metalness:metal,name:'north-find-decal'})
 const geo=new T.PlaneGeometry(w,h)
 const nx=sin(ry)*.042,nz=cos(ry)*.042
 const f=new T.Mesh(geo,mat)
 f.position.set(x+(both?nx:0),y,z+(both?nz:0))
 f.rotation.order='YXZ'
 f.rotation.set(rx,ry,0)
 host.add(f)
 if(both){
  const b=new T.Mesh(geo,mat)
  b.position.set(x-nx,y,z-nz)
  b.rotation.set(rx,PI+ry,0)
  host.add(b)
 }
 disposables.push(geo,mat)
}

// 1. THE MOOSE VANITY MIRROR (Hwy 17 North, -12059, -17711) - zero sign panel!
export function mooseVanityMirror(m,far,kit){
 if(far||!kit){
  m.box('plain',0x6a4b30,-1.1,0,0,.18,2.5,.18)
  m.box('plain',0x6a4b30, 1.1,0,0,.18,2.5,.18)
  m.box('brass',0xcfa442,0,1.25,0,1.65,2.0,.14)
  return
 }
 const host=new T.Group()
 host.name='The Moose Vanity Mirror'
 host.position.set(m.x,m.y,m.z);host.rotation.y=m.a
 kit.root.add(host)

 const disposables=[]
 const wood=[],paint=[],metal=[]
 // Two sturdy peeled cedar posts + decorative gilded saloon mirror frame facing the highway
 for(const sx of [-1.05,1.05]){
  makeCyl(wood,.11,.13,2.75,sx,-.10,0,0x6a4b30,10)
  makeBox(metal,.26,.12,.26,sx,2.62,0,0xcfa442)
 }
 // Gilded ornate saloon mirror surround + scalloped pediment crown
 makeBox(metal,1.76,2.14,.14,0,.44,0,0xd4aa42)
 makeBox(metal,1.98,.18,.22,0,2.52,0,0xc99c36)
 makeBox(metal,1.10,.30,.18,0,2.70,0,0xdcb44e)

 // Massive carved branching moose antlers crowning the gilded saloon mirror!
 for(const sx of [-1,1]){
  addPart(wood,beamGeo([sx*.18,2.88,.04],[sx*.82,3.18,.08],.065),0xccbca0)
  addPart(wood,beamGeo([sx*.82,3.18,.08],[sx*1.42,3.44,.04],.055),0xc4b396)
  // Palmated moose antler tines reaching skyward
  addPart(wood,beamGeo([sx*.68,3.12,.08],[sx*.62,3.52,.14],.038),0xd4c5aa)
  addPart(wood,beamGeo([sx*1.02,3.26,.06],[sx*1.08,3.72,.12],.036),0xd4c5aa)
  addPart(wood,beamGeo([sx*1.28,3.38,.05],[sx*1.48,3.82,.08],.034),0xd4c5aa)
  addPart(wood,beamGeo([sx*1.42,3.44,.04],[sx*1.74,3.62,.02],.030),0xc8b89c)
 }

 // Brass coat-peg bolted to the right cedar post holding a tweed flat cap & bright red bowtie!
 makeCyl(metal,.025,.025,.38,1.26,1.88,.04,0xd4aa42,8,0,PI/2)
 makeCyl(paint,.20,.22,.10,1.42,1.90,.08,0x6e5c46,12,.35,0) // flat cap crown
 makeBox(paint,.24,.03,.16,1.42,1.86,.20,0x4e4030,0,.35,0) // cap brim
 // Oversized bright red moose bowtie hung below the cap
 makeBox(paint,.16,.11,.04,1.32,1.62,.10,0xb8241c,0,0,.22)
 makeBox(paint,.16,.11,.04,1.50,1.62,.10,0xb8241c,0,0,-.22)
 makeBox(paint,.06,.06,.05,1.41,1.64,.11,0x8a1812)

 // Cedar vanity shelf bolted below the glass holding oversized wooden hairbrush, brass comb & pomade tin
 makeBox(wood,1.72,.09,.40,0,.38,.22,0x785638)
 makeBox(paint,.32,.07,.14,-.44,.47,.24,0x8a2c22,.32) // wooden hairbrush back
 makeBox(wood,.30,.04,.12,-.44,.44,.24,0x3a2818,.32) // bristles
 makeBox(metal,.28,.05,.04,.38,.47,.26,0xd4aa42,-.24) // oversized brass comb
 makeCyl(metal,.09,.09,.08,.02,.47,.26,0x2a5442,12) // green pomade tin
 makeCyl(metal,.095,.095,.02,.02,.55,.26,0xd8b048,12) // brass lid

 // Four giant muddy moose hoofprints stamped into the earth directly in front of the mirror!
 for(const [hx,hz,ha] of [[-.42,1.18,.12],[.38,1.26,-.08],[-.52,1.92,.06],[.46,2.04,-.14]]){
  makeBox(wood,.09,.025,.24,hx-.055,.01,hz,0x3b2c1e,ha)
  makeBox(wood,.09,.025,.24,hx+.055,.01,hz,0x3b2c1e,ha)
 }

 // Reflective silvered saloon mirror glass
 const glass=new T.Mesh(new T.PlaneGeometry(1.48,1.88),sharedMirrorMaterial())
 glass.position.set(0,1.51,.085)
 host.add(glass);disposables.push(glass.geometry)

 addBatch(host,wood,sharedTimberMaterial(),disposables,true,true)
 addBatch(host,paint,sharedPaintedWoodMaterial(),disposables,true,true)
 addBatch(host,metal,sharedMetalMaterial(),disposables,true,true)
 onKitClose(kit,()=>{host.removeFromParent();for(const d of disposables)d.dispose()})
}

// 2. THE GREAT POTHOLE OF '98 (Hwy 17 North, -11359, -17720) - sunken wagon wheel + low verdigris bronze cairn!
export function greatPotholeMonument(m,far,kit){
 if(far||!kit){
  m.box('granite',0xb9aca1,0,.1,0,3.2,.32,2.6)
  m.box('plain',0xc42c20,0,.4,0,.22,.65,.22)
  return
 }
 const host=new T.Group()
 host.name="The Great Pothole of '98"
 host.position.set(m.x,m.y,m.z);host.rotation.y=m.a
 kit.root.add(host)

 const disposables=[]
 const stone=[],wood=[],paint=[],metal=[]
 // Dignified granite curb framing the historic rainwater puddle
 makeBox(stone,3.35,.26,.32,0,-.04, 1.25,0xb9aca1)
 makeBox(stone,3.35,.26,.32,0,-.04,-1.25,0xb9aca1)
 makeBox(stone,.32,.26,2.22,-1.52,-.04,0,0xb9aca1)
 makeBox(stone,.32,.26,2.22, 1.52,-.04,0,0xb9aca1)
 // Four brass museum stanchions & red velvet rope
 const corners=[[-1.78,-1.52],[1.78,-1.52],[1.78,1.52],[-1.78,1.52]]
 for(let i=0;i<4;i++){
  const [cx,cz]=corners[i],[nx,nz]=corners[(i+1)%4]
  makeCyl(metal,.05,.09,.08,cx,0,cz,0xd4aa42,10)
  makeCyl(metal,.03,.03,.92,cx,.08,cz,0xcfa442,8)
  makeCyl(metal,.06,.06,.08,cx,1.0,cz,0xdcb44e,10)
  addPart(paint,beamGeo([cx,.88,cz],[nx,.88,nz],.024),0x8c1e24)
 }
 // Shimmering rainwater puddle surface inside the granite curb
 const waterMat=new T.MeshStandardMaterial({color:0x365b6e,roughness:.12,metalness:.25,name:'pothole-puddle'})
 const puddle=new T.Mesh(new T.BoxGeometry(2.74,.08,2.18),waterMat)
 puddle.position.set(0,.10,0)
 host.add(puddle);disposables.push(puddle.geometry,waterMat)

 // Half-sunk wooden wagon wheel sticking out of the puddle at a dramatic tilt!
 const whGrp=new T.Group()
 whGrp.position.set(-.78,.28,-.22)
 whGrp.rotation.set(.28,.45,-.32)
 host.add(whGrp)
 {
  const ww=[],wm=[]
  makeCyl(ww,.11,.11,.24,0,-.12,0,0x5a3e26,10,PI/2) // wooden hub
  for(let k=0;k<8;k++){
   const a=k*PI/4
   addPart(ww,beamGeo([0,0,0],[cos(a)*.58,sin(a)*.58,0],.022),0x6e4e32)
   const a2=(k+1)*PI/4
   addPart(ww,beamGeo([cos(a)*.58,sin(a)*.58,0],[cos(a2)*.58,sin(a2)*.58,0],.038),0x5a3e26)
   addPart(wm,beamGeo([cos(a)*.61,sin(a)*.61,0],[cos(a2)*.61,sin(a2)*.61,0],.018),0x2a313a)
  }
  addBatch(whGrp,ww,sharedTimberMaterial(),disposables,true,true)
  addBatch(whGrp,wm,sharedMetalMaterial(),disposables,true,true)
 }

 // Miniature bobbing wooden rowboat & tiny red-and-white lighthouse buoy floating in the puddle!
 const boatGrp=new T.Group()
 boatGrp.position.set(.28,.16,.24)
 host.add(boatGrp)
 {
  const bp=[],bm=[]
  makeBox(bp,.78,.14,.32,0,0,0,0xb83628)
  makeBox(bp,.62,.06,.24,0,.11,0,0x7c5838)
  makeBox(bp,.12,.04,.30,0,.15,0,0xf0e4c8)
  makeCyl(bp,.08,.12,.38,.74,-.02,-.42,0xd42c22,10)
  makeCyl(bp,.07,.09,.12,.74,.14,-.42,0xf6f0e0,10)
  makeCyl(bm,.04,.04,.10,.74,.36,-.42,0xd8ae44,8)
  addBatch(boatGrp,bp,sharedPaintedWoodMaterial(),disposables,true,true)
  addBatch(boatGrp,bm,sharedMetalMaterial(),disposables,true,false)
 }

 // Low rough-granite parks cairn boulder with an angled cast-verdigris bronze plaque (no billboard frame!)
 const cairn=new T.Mesh(rockGeo('pothole-cairn',.95,.62,.72,981),sharedWildRock())
 cairn.position.set(0,.44,-2.12)
 cairn.castShadow=cairn.receiveShadow=true
 host.add(cairn)
 makeBox(metal,1.22,.64,.06,0,.92,-1.96,0x344a42,0,-.52,0)
 const bronzeTex=makeTex('pothole-bronze-cairn',512,256,(g,W,H)=>{
  g.fillStyle='#2a443c';g.fillRect(0,0,W,H)
  g.strokeStyle='#c9a34c';g.lineWidth=12;g.strokeRect(10,10,W-20,H-20)
  g.textAlign='center';g.textBaseline='middle'
  g.fillStyle='#e8ca74';g.font='bold 42px Georgia, serif'
  g.fillText("POTHOLE OF '98",W/2,78,W-54)
  g.fillStyle='#d4b868';g.font='bold 30px Georgia, serif'
  g.fillText('HISTORIC DEPTH · 4 FT',W/2,146,W-54)
  g.fillStyle='#a8c4b4';g.font='italic 26px Georgia, serif'
  g.fillText('DO NOT FEED TADPOLES',W/2,202,W-54)
 })
 attachPlane(host,disposables,bronzeTex,1.14,.56,0,1.24,-1.84,0,-.52,false,.42,.72)

 addBatch(host,stone,graniteMasonry({vertexColors:true}),disposables,true,true)
 addBatch(host,wood,sharedTimberMaterial(),disposables,true,true)
 addBatch(host,paint,sharedPaintedWoodMaterial(),disposables,true,true)
 addBatch(host,metal,sharedMetalMaterial(),disposables,true,true)

 chainTurn(kit,({g})=>{
  const t=g?.w?.time||0
  boatGrp.position.y=.16+sin(t*2.4)*.022
  boatGrp.rotation.z=sin(t*1.9)*.07
  boatGrp.rotation.y=.32+sin(t*.7)*.14
 })
 onKitClose(kit,()=>{host.removeFromParent();for(const d of disposables)d.dispose()})
}

// 3. THE UNATTENDED HONESTY PIE-SAFE (Hwy 17 North, -10659, -17701) - zero sign panel!
export function honestyPieSafe(m,far,kit){
 if(far||!kit){
  m.box('granite',0xb9aca1,0,.2,0,1.4,.5,1.1)
  m.box('plain',0xf2ebd8,0,.7,0,1.15,1.55,.78)
  return
 }
 const host=new T.Group()
 host.name='The Honesty Pie-Safe'
 host.position.set(m.x,m.y,m.z);host.rotation.y=m.a
 kit.root.add(host)

 const disposables=[]
 const stone=[],wood=[],paint=[],metal=[]
 // Granite pedestal plinth + whitewashed wooden screened pie-safe with sloped cedar awning
 makeBox(stone,1.72,.52,1.28,0,-.06,0,0xb9aca1)
 makeBox(paint,1.22,1.52,.78,-.12,.46,0,0xf2ead6)
 // Recessed dark screen doors + 6 visible blueberry pies sitting on wooden shelves inside!
 makeBox(metal,.96,1.18,.04,-.12,.64,.39,0x58626c)
 for(const py of [.78,1.14,1.48]){
  makeCyl(paint,.20,.16,.07,-.34,py,.26,0x9e6a3a,12)
  makeCyl(paint,.16,.16,.03,-.34,py+.06,.26,0x362458,12)
  makeCyl(paint,.20,.16,.07, .12,py,.26,0xa87240,12)
  makeCyl(paint,.16,.16,.03, .12,py+.06,.26,0x3c2860,12)
 }
 // Little pitched cedar roof over the pie-safe
 makeBox(wood,1.62,.10,1.20,-.12,2.06,0,0x6e4e32,0,0,.16)

 // Visual bear-payment gag: chained red coffee can OVERFLOWING with a comical heap of 11 brown pinecones!
 makeCyl(metal,.14,.14,.26,.68,.46,.22,0xc43c2a,12)
 makeCyl(metal,.05,.05,.02,.70,.72,.24,0xe0b640,10) // single glint of gold coin under the pinecones
 const cones=[
  [.68,.72,.22,.05],[.58,.72,.28,.3],[.78,.72,.28,-.25],[.64,.74,.14,.2],
  [.74,.74,.15,-.3],[.68,.84,.22,.1],[.62,.82,.26,-.2],[.74,.82,.25,.25],
  [.54,.48,.42,.6],[.86,.48,.34,-.4],[.92,.48,.16,.4]
 ]
 for(const [cx,cy,cz,tilt] of cones){
  makeCyl(wood,.045,.075,.15,cx,cy,cz,0x5a3c22,8,tilt,tilt*.7)
 }
 // Tipped tin pie plate on the stone corner with purple blueberry smear & missing slice!
 makeCyl(metal,.18,.15,.04,-.64,.48,.48,0x9ea8b2,12,0,0,.12)
 makeCyl(paint,.13,.13,.02,-.64,.52,.48,0x3c2062,10)

 // Five big muddy bear pawprints leading from the grass straight up to the pie-safe!
 for(const [px,pz,pa] of [[-.52,1.62,.2],[.18,1.38,-.15],[-.34,1.12,.1],[.24,.92,-.08],[-.12,.76,.05]]){
  makeCyl(wood,.14,.14,.025,px,.005,pz,0x3a2818,10)
  for(let t=-2;t<=2;t++){
   makeCyl(wood,.032,.032,.025,px+t*.052,.008,pz-.14,0x3a2818,6)
  }
 }

 // Hanging brass dinner-triangle on an iron gallows arm beside the pie-safe (rings on doing!)
 makeBox(wood,.14,2.45,.14,-1.18,-.06,0,0x5e442c)
 makeBox(metal,.68,.06,.06,-.88,2.28,0,0x252c34)
 const triGrp=new T.Group()
 triGrp.position.set(-.64,2.26,0)
 host.add(triGrp)
 {
  const tm=[]
  addPart(tm,beamGeo([0,0,0],[0,-.24,0],.012),0x2a313a)
  addPart(tm,beamGeo([0,-.24,0],[-.18,-.56,0],.018),0xd8b048)
  addPart(tm,beamGeo([0,-.24,0],[ .18,-.56,0],.018),0xd8b048)
  addPart(tm,beamGeo([-.18,-.56,0],[.15,-.56,0],.018),0xd8b048)
  addBatch(triGrp,tm,sharedMetalMaterial(),disposables,true,false)
 }

 addBatch(host,stone,graniteMasonry({vertexColors:true}),disposables,true,true)
 addBatch(host,wood,sharedTimberMaterial(),disposables,true,true)
 addBatch(host,paint,sharedPaintedWoodMaterial(),disposables,true,true)
 addBatch(host,metal,sharedMetalMaterial(),disposables,true,true)

 let ringKick=0,lastR=0
 chainTurn(kit,({g,state})=>{
  const t=g?.w?.time||0
  const c=Number(state?.state?.['hwy17-honesty-pie-box.ring']||0)
  if(c!==lastR){lastR=c;ringKick=1}
  ringKick*=0.982
  triGrp.rotation.z=sin(t*12)*ringKick*.38+sin(t*1.1)*.03
 })
 onKitClose(kit,()=>{host.removeFromParent();for(const d of disposables)d.dispose()})
}

// 4. THE OVERLY HONEST FINGERPOST (Hwy 17 North, -9962, -17666) - pointed coloured wooden arrows, zero rectangular white sign!
export function overlyHonestFingerpost(m,far,kit){
 if(far||!kit){
  m.box('plain',0xf2ebd8,0,0,0,.22,4.4,.22)
  m.box('plain',0xc42c20,.7,3.4,0,1.5,.22,.08)
  m.box('plain',0x245638,-.7,2.8,0,1.5,.22,.08)
  return
 }
 const host=new T.Group()
 host.name='The Overly Honest Fingerpost'
 host.position.set(m.x,m.y,m.z);host.rotation.y=m.a
 kit.root.add(host)

 const disposables=[]
 const stone=[],wood=[],metal=[]
 makeBox(stone,.76,.44,.76,0,-.08,0,0xb9aca1)
 makeBox(wood,.22,4.45,.22,0,.32,0,0x785c40) // weathered cedar post
 makeBox(metal,.28,.16,.28,0,4.76,0,0x252c34)

 // Helper to sculpt a real pointed chevron arrow blade (no rectangular black frame!)
 function buildArrowBlade(parent,key,txt,bgHex,bgCss,inkCss,len,ay,ang){
  const gArm=new T.Group();gArm.position.set(0,ay,0);gArm.rotation.y=ang
  parent.add(gArm)
  const ap=[]
  // Rectangular shaft + pointed diamond chevron tip!
  makeBox(ap,len,.30,.07,.14+len*.5,-.15,0,bgHex)
  makeBox(ap,.22,.22,.068,.14+len,-.11,0,bgHex,0,0,PI/4)
  addBatch(gArm,ap,sharedPaintedWoodMaterial(),disposables,true,true)
  const tex=makeTex(key,768,144,(g,W,H)=>{
   g.fillStyle=bgCss;g.fillRect(0,0,W,H)
   g.textAlign='center';g.textBaseline='middle'
   g.fillStyle=inkCss;g.font='bold 42px Georgia, serif'
   g.fillText(txt,W/2,H/2,W-48)
  })
  attachPlane(gArm,disposables,tex,len-.08,.24,.14+len*.5,0,0,0,0,true)
  return gArm
 }

 const arms=[
  ['STURGEON FALLS · 6 MI', 3.68, .12, 0x345238, '#345238', '#f4ebd4', 1.76],
  ['IF MISSED · 412 MI', 3.24, 2.95, 0xc89a42, '#c89a42', '#1d2228', 1.64],
  ['MOSQUITOES · EVERYWHERE', 2.80, 1.48, 0x364a5e, '#364a5e', '#f2ead6', 1.84],
  ['TURN BACK · 200 YDS', 2.38, -1.62, 0x8e4228, '#8e4228', '#f6edd8', 1.68],
  ['OTTAWA · MAYBE', 1.96, .75, 0x6e543a, '#6e543a', '#f6edd8', 1.56],
  ['BLACKFLIES · AHEAD', 1.54, -2.35, 0x485838, '#485838', '#f4ebd4', 1.64]
 ]
 arms.forEach(([txt,ay,ang,bgHex,bgCss,inkCss,len],i)=>{
  buildArrowBlade(host,`fp-chevron-${i}`,txt,bgHex,bgCss,inkCss,len,ay,ang)
 })

 // Loose top spinning crimson arrow blade & brass weathercock!
 const spinGrp=buildArrowBlade(host,'fp-chevron-top','ADVENTURE (SPIN)',0xb82820,'#b82820','#faf0d8',1.66,4.16,0)
 {
  const sm=[]
  makeBox(sm,.05,.62,.05,0,.62,0,0x252c34)
  makeBox(sm,.52,.22,.04,0,1.08,0,0xd4aa42)
  addBatch(spinGrp,sm,sharedMetalMaterial(),disposables,true,true)
 }

 addBatch(host,stone,graniteMasonry({vertexColors:true}),disposables,true,true)
 addBatch(host,wood,sharedTimberMaterial(),disposables,true,true)
 addBatch(host,metal,sharedMetalMaterial(),disposables,true,true)

 let spinVel=0,lastSpin=0
 chainTurn(kit,({g,state})=>{
  const t=g?.w?.time||0
  const c=Number(state?.state?.['hwy17-wrong-way-signpost.spin']||0)
  if(c!==lastSpin){lastSpin=c;spinVel=.36}
  spinVel*=0.985
  spinGrp.rotation.y+=spinVel+sin(t*.6)*.004
 })
 onKitClose(kit,()=>{host.removeFromParent();for(const d of disposables)d.dispose()})
}

// 5. THE WIRE-LESS OTTAWA TELEPHONE POST (Hwy 17 North, -9361, -17303) - zero sign panel!
export function wirelessOttawaPhone(m,far,kit){
 if(far||!kit){
  m.box('plain',0x5e442c,0,0,0,.22,4.8,.22)
  m.box('plain',0x7c4824,0,1.35,.22,.46,.72,.28)
  return
 }
 const host=new T.Group()
 host.name='The Wire-Less Ottawa Telephone'
 host.position.set(m.x,m.y,m.z);host.rotation.y=m.a
 kit.root.add(host)

 const disposables=[]
 const wood=[],metal=[]
 // Tall weathered cedar telegraph pole with crossarm & turquoise glass insulators
 makeCyl(wood,.12,.16,5.15,0,-.12,0,0x5c432c,10)
 makeBox(wood,1.65,.14,.14,0,4.55,0,0x523b26)
 for(const ix of [-.62,.62])makeCyl(metal,.05,.06,.14,ix,4.69,0,0x448ea2,8)

 // Two feet of coiled copper wire leaving the insulator and ending in a dangling TIN CAN in mid-air!
 addPart(metal,beamGeo([-.62,4.78,0],[-.82,4.32,.18],.016),0xb86e3c)
 addPart(metal,beamGeo([-.82,4.32,.18],[-.56,3.92,.08],.016),0xb86e3c)
 addPart(metal,beamGeo([-.56,3.92,.08],[-.74,3.44,.14],.016),0xb86e3c)
 makeCyl(metal,.11,.11,.24,-.74,3.20,.14,0xb4bec8,12) // bright tin can on the end of the wire!

 // Giant flared brass speaking megaphone bolted to the pole pointing dead EAST toward Ottawa!
 makeCyl(metal,.06,.34,1.15,.58,2.52,.06,0xd8ae44,14,0,PI/2)
 makeCyl(metal,.04,.04,.34,.14,2.35,.06,0x252c34,8) // iron mounting collar

 // Classic oak magneto wall-telephone box mounted at chest height facing the highway
 makeBox(wood,.48,.82,.28,0,1.12,.18,0x7c4e2a)
 makeBox(wood,.56,.08,.36,0,1.58,.18,0x6a4020)
 for(const bx of [-.10,.10])makeCyl(metal,.075,.075,.05,bx,1.94,.24,0xd8ae44,10,PI/2,0)
 makeCyl(metal,.09,.03,.18,0,1.66,.38,0x222830,10,PI/2,0)
 makeCyl(metal,.05,.04,.22,-.30,1.42,.20,0x222830,8)

 // Animated brass hand-crank on the right side of the telephone box
 const crankGrp=new T.Group()
 crankGrp.position.set(.26,1.48,.20)
 host.add(crankGrp)
 {
  const cm=[]
  makeBox(cm,.08,.04,.04,.04,-.02,0,0xd4aa42)
  makeBox(cm,.04,.22,.04,.08,-.02,0,0xd4aa42)
  makeBox(cm,.09,.04,.04,.12,.16,0,0x4e321c)
  addBatch(crankGrp,cm,sharedMetalMaterial(),disposables,true,false)
 }

 addBatch(host,wood,sharedTimberMaterial(),disposables,true,true)
 addBatch(host,metal,sharedMetalMaterial(),disposables,true,true)

 let crankSpin=0,lastC=0
 chainTurn(kit,({state})=>{
  const c=Number(state?.state?.['hwy17-tin-telephone-booth.crank']||0)
  if(c!==lastC){lastC=c;crankSpin=1}
  crankSpin*=0.975
  crankGrp.rotation.x+=crankSpin*.42
 })
 onKitClose(kit,()=>{host.removeFromParent();for(const d of disposables)d.dispose()})
}

// 6. THE FOUR-METRE BEAR-PROOF MAILBOX (Hwy 17 North, -8770, -16928) - zero sign panel, stilts + short ladder + claw gouges!
export function bearProofMailbox(m,far,kit){
 if(far||!kit){
  m.box('plain',0x644a32,0,0,0,.18,4.2,.18)
  m.box('plain',0x929da6,0,4.2,0,.36,.32,.68)
  return
 }
 const host=new T.Group()
 host.name='The Four-Metre Bear-Proof Mailbox'
 host.position.set(m.x,m.y,m.z);host.rotation.y=m.a
 kit.root.add(host)

 const disposables=[]
 const wood=[],paint=[],metal=[]
 // Tall 4.2 m peeled cedar pole with braced bracket holding an absurdly high rural tin mailbox
 makeCyl(wood,.11,.14,4.25,0,-.12,0,0x624830,10)
 makeBox(wood,.42,.12,.82,0,4.12,.06,0x583f28)
 addPart(wood,beamGeo([0,3.55,0],[0,4.12,.38],.04),0x583f28)
 // Deep diagonal bear claw gouges scratched across the lower cedar trunk!
 for(let g=0;g<4;g++){
  addPart(wood,beamGeo([-.08,1.25+g*.10,.13],[.09,1.12+g*.10,.13],.014),0xcaa678)
 }

 // Galvanized arched rural mailbox perched 4.2 m in the air with "R.R. #3" painted straight on its tin sides!
 makeBox(metal,.38,.26,.74,0,4.24,.06,0x9aa4ae)
 makeCyl(metal,.19,.19,.74,0,4.48,.06,0xa4aeb8,12,PI/2,0)
 const rrTex=makeTex('mailbox-rr3-stencil',256,96,(g,W,H)=>{
  g.fillStyle='#8c98a4';g.fillRect(0,0,W,H)
  g.textAlign='center';g.textBaseline='middle'
  g.fillStyle='#1f262e';g.font='bold 64px Georgia, serif'
  g.fillText('R.R. #3',W/2,H/2,W-18)
 })
 attachPlane(host,disposables,rrTex,.64,.22,.20,4.38,.06,PI/2,0,false,.45,.65)
 attachPlane(host,disposables,rrTex,.64,.22,-.20,4.38,.06,-PI/2,0,false,.45,.65)

 // Animated red tin mail flag on the side of the sky-high mailbox (pulled by a pulley rope)
 const flagGrp=new T.Group()
 flagGrp.position.set(.21,4.34,.22)
 host.add(flagGrp)
 {
  const fp=[]
  makeBox(fp,.04,.38,.06,0,0,0,0xd42c20)
  makeBox(fp,.04,.12,.22,0,.28,.08,0xd42c20)
  addBatch(flagGrp,fp,sharedPaintedWoodMaterial(),disposables,true,true)
 }
 // Pulley rope dropping down from the high red flag to a brass cleat at standing height
 addPart(wood,beamGeo([.22,4.30,.22],[.22,1.18,.22],.014),0xc8b48c)
 makeBox(metal,.16,.05,.08,.16,1.16,.18,0xd4aa42)

 // Rickety wooden stepladder leaning cleanly on the left (-X) side (still 2 metres too short, zero obstruction!)
 for(const lz of [-.22,.22])addPart(wood,beamGeo([-1.36,0,lz],[-.14,2.28,lz],.042),0x785a3a)
 for(let r=0;r<6;r++){
  const u=(r+.5)/6
  const rx=-1.36+u*1.22,ry=u*2.28
  makeBox(wood,.08,.04,.48,rx,ry,0,0x866644)
 }

 // Pair of absurdly tall wooden postman's stilts with red footrest cleats leaning against the right (+X) side!
 for(const [sz,off] of [[-.16,0],[.18,.12]]){
  addPart(wood,beamGeo([.88+off,0,sz],[.14,2.85,sz],.034),0x8c6842)
  makeBox(paint,.24,.07,.10,.64+off,.92,sz,0xb82c20,0,0,-.25) // red foot stirrup
 }
 // Long wooden poke-broom leaning beside the front-right to whack the mail flag!
 addPart(wood,beamGeo([.48,0,.64],[.10,2.55,.16],.022),0x745434)
 makeBox(paint,.32,.14,.08,.08,2.50,.14,0xc99c46,0,0,.18)

 addBatch(host,wood,sharedTimberMaterial(),disposables,true,true)
 addBatch(host,paint,sharedPaintedWoodMaterial(),disposables,true,true)
 addBatch(host,metal,sharedMetalMaterial(),disposables,true,true)

 let flagBlend=0
 chainTurn(kit,({state})=>{
  const up=Number(state?.state?.['hwy17-tall-mailbox.flag']||0)%2===1
  flagBlend+=((up?1:0)-flagBlend)*.10
  flagGrp.rotation.x=(1-flagBlend)*1.45
 })
 onKitClose(kit,()=>{host.removeFromParent();for(const d of disposables)d.dispose()})
}

// 7. THE FENCE GATE WITH NO FENCE (Hwy 534 approaching the Stone Toll-Arch, 38700, 19076) - rail-stenciled "SHUT GATE" + giant padlock!
export function fenceGateNoFence(m,far,kit){
 if(far||!kit){
  m.box('granite',0xb9aca1,-1.85,.9,0,.68,1.95,.68)
  m.box('granite',0xb9aca1, 1.85,.9,0,.68,1.95,.68)
  m.box('plain',0xf4efe0,0,.9,0,3.2,1.15,.12)
  return
 }
 const host=new T.Group()
 host.name='The Fence Gate With No Fence'
 host.position.set(m.x,m.y,m.z);host.rotation.y=m.a
 kit.root.add(host)

 const disposables=[]
 const stone=[],metal=[]
 // Two monumental coursed Shield granite gate pillars standing utterly alone in open grass
 for(const sx of [-1.88,1.88]){
  makeBox(stone,.82,.34,.82,sx,-.08,0,0xb4a79c)
  makeBox(stone,.68,1.88,.68,sx,.22,0,0xb9aca1)
  makeBox(stone,.84,.22,.84,sx,2.08,0,0xc4b7ac)
  makeCyl(metal,.12,.16,.24,sx,2.30,0,0xd4aa42,10)
 }
 // Animated white-painted five-bar farm gate hinged cleanly to the left pillar
 const gateGrp=new T.Group()
 gateGrp.position.set(-1.52,.18,0)
 host.add(gateGrp)
 {
  const gp=[],gm=[]
  for(const gy of [.12,.40,.68,.96,1.24])makeBox(gp,3.02,.12,.06,1.51,gy,0,0xf4efe0)
  for(const gx of [.08,1.51,2.94])makeBox(gp,.11,1.34,.08,gx,.04,0,0xf4efe0)
  addPart(gp,beamGeo([.12,.14,0],[2.90,1.26,0],.045),0xeee8d6)
  // Forged iron strap hinges, oversized padlock & security chain on a gate with zero fence!
  for(const hy of [.24,1.12])makeBox(gm,.54,.08,.10,.26,hy,0,0x252c34)
  makeCyl(gm,.07,.10,.16,2.92,.78,.12,0xd8b048,10) // brass cowbell on latch
  // Chunky iron security chain + absurdly oversized brass padlock hanging on the latch!
  addPart(gm,beamGeo([2.92,.98,.06],[3.18,.74,.14],.025),0x252c34)
  makeBox(gm,.22,.26,.09,3.04,.46,.14,0xd4aa42) // giant brass padlock body
  makeBox(gm,.14,.14,.04,3.04,.72,.14,0x2a313a) // padlock shackle
  addBatch(gateGrp,gp,sharedPaintedWoodMaterial(),disposables,true,true)
  addBatch(gateGrp,gm,sharedMetalMaterial(),disposables,true,true)

  // Red barn-paint stencil directly on the white middle gate rail ("SHUT GATE · NO EXCEPTIONS")
  const railTex=makeTex('gate-rail-stencil',768,96,(g,W,H)=>{
   g.fillStyle='#f4efe0';g.fillRect(0,0,W,H)
   g.textAlign='center';g.textBaseline='middle'
   g.fillStyle='#8c1e18';g.font='bold 56px Georgia, serif'
   g.fillText('KEEP SHUT · NO EXCEPTIONS',W/2,H/2,W-30)
  })
  attachPlane(gateGrp,disposables,railTex,2.56,.12,1.51,.74,0,0,0,true)
 }

 addBatch(host,stone,graniteMasonry({vertexColors:true}),disposables,true,true)
 addBatch(host,metal,sharedMetalMaterial(),disposables,true,true)

 let openBlend=0
 chainTurn(kit,({state})=>{
  const isOpen=Number(state?.state?.['hwy534-shortcut-gate.swing']||0)%2===1
  openBlend+=((isOpen?1:0)-openBlend)*.08
  gateGrp.rotation.y=openBlend*1.32
 })
 onKitClose(kit,()=>{host.removeFromParent();for(const d of disposables)d.dispose()})
}
