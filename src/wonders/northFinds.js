// Seven handcrafted Northern Roadside Curiosities & Funny Finds (Highway 17 North & Highway 534):
// Pure WebGPU-safe PBR + graniteMasonry + stopArt shared materials + crisp CanvasTextures (anisotropy=8), zero GLSL.
// 1. mooseVanityMirror: Gilded saloon mirror bolted to cedar posts facing the ditch ("MOOSE ADMIRING HIMSELF").
// 2. greatPotholeMonument: Granite-curbed rainwater puddle with miniature brass rowboat, tiny buoy & velvet ropes.
// 3. honestyPieSafe: Screened whitewashed wooden roadside pie-safe on granite base with chained coffee can & dinner triangle.
// 4. overlyHonestFingerpost: 10-arm contradictory painted fingerpost with animated spinning loose top arm & weathercock.
// 5. wirelessOttawaPhone: Solitary crank wall-telephone on a pine pole with 2 feet of copper wire ending in mid-air.
// 6. bearProofMailbox: Bright rural tin mailbox atop a 4.2-metre cedar pole with chained stepladder & rope-pulley red flag.
// 7. fenceGateNoFence: Grand iron-hinged painted farm gate between two coursed granite pillars with zero fence attached.
import * as T from 'three'
import {
 addPart,mergeParts,beamGeo,onKitClose,
 sharedTimberMaterial,sharedPaintedWoodMaterial,sharedMetalMaterial,sharedMirrorMaterial
} from './stopArt.js'
import {graniteMasonry} from '../webgpu/stonework.js'

const {PI,sin,cos,abs}=Math
const _texCache=new Map()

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

function makeCyl(arr,rt,rb,h,x,y,z,col,segs=12,rx=0,rz=0){
 const g=new T.CylinderGeometry(rt,rb,h,segs)
 if(rx)g.rotateX(rx);if(rz)g.rotateZ(rz)
 g.translate(x,y+h*.5,z)
 addPart(arr,g,col)
}

function makeSignTex(key,bg,border,lines,W=1024,H=512){
 if(_texCache.has(key))return _texCache.get(key)
 const c=document.createElement('canvas');c.width=W;c.height=H
 const g=c.getContext('2d')
 g.fillStyle=bg;g.fillRect(0,0,W,H)
 g.strokeStyle=border;g.lineWidth=18;g.strokeRect(14,14,W-28,H-28)
 g.textAlign='center';g.textBaseline='middle'
 const step=(H-72)/lines.length
 for(let i=0;i<lines.length;i++){
  const [text,col,size,italic]=lines[i]
  g.fillStyle=col
  g.font=`${italic?'italic':'bold'} ${size}px Georgia, serif`
  g.fillText(text,W/2,36+step*(i+.5),W-84)
 }
 const tex=new T.CanvasTexture(c)
 tex.colorSpace=T.SRGBColorSpace
 tex.anisotropy=8
 _texCache.set(key,tex)
 return tex
}

function attachPlaque(host,disposables,tex,w,h,x,y,z,ry=0,both=true){
 const mat=new T.MeshStandardMaterial({map:tex,roughness:.72,metalness:.04,name:'north-find-sign'})
 const geo=new T.PlaneGeometry(w,h)
 const nx=sin(ry)*.052,nz=cos(ry)*.052
 const f=new T.Mesh(geo,mat);f.position.set(x+nx,y,z+nz);f.rotation.y=ry
 host.add(f)
 if(both){
  const b=new T.Mesh(geo,mat);b.position.set(x-nx,y,z-nz);b.rotation.y=PI+ry
  host.add(b)
 }
 disposables.push(geo,mat)
}

// 1. THE MOOSE VANITY MIRROR (Hwy 17 North, -12059, -17711)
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
 // Two sturdy peeled cedar posts + decorative gilded saloon mirror frame facing the highway!
 for(const sx of [-1.05,1.05]){
  makeCyl(wood,.11,.13,2.75,sx,-.10,0,0x6a4b30,10)
  makeBox(metal,.26,.12,.26,sx,2.62,0,0xcfa442)
 }
 // Gilded ornate saloon mirror surround + scalloped pediment crown
 makeBox(metal,1.76,2.14,.14,0,.44,0,0xd4aa42)
 makeBox(metal,1.98,.18,.22,0,2.52,0,0xc99c36)
 makeBox(metal,1.10,.32,.18,0,2.70,0,0xdcb44e)
 // Little cedar shelf bolted below the glass holding a tin comb & moose hairbrush!
 makeBox(wood,1.68,.09,.36,0,.38,.20,0x785638)
 makeBox(paint,.28,.06,.12,-.42,.47,.22,0x8a2c22,.32)
 makeBox(metal,.22,.05,.04,.36,.47,.24,0xcfa442,-.24)
 // Reflective silvered saloon mirror glass
 const glass=new T.Mesh(new T.PlaneGeometry(1.48,1.88),sharedMirrorMaterial())
 glass.position.set(0,1.51,.085)
 host.add(glass);disposables.push(glass.geometry)

 // Crisp roadside notice board mounted cleanly in front of its support post
 const sAng=-.22,sOff=.12
 makeBox(wood,.12,1.62,.12,1.95,-.08,.35,0x5a4029,sAng)
 makeBox(paint,1.92,.96,.08,1.95+sin(sAng)*sOff,1.26,.35+cos(sAng)*sOff,0x2a313a,sAng)
 const tex=makeSignTex('moose-mirror-sign','#f6edd8','#6e1e18',[
  ['SLOW: MOOSE ADMIRING HIMSELF','#781e16',54,false],
  ['DO NOT HONK','#1c2228',66,false],
  ['IT RUINS HIS CONFIDENCE','#2a5a34',48,true]
 ])
 attachPlaque(host,disposables,tex,1.82,.86,1.95+sin(sAng)*sOff,1.74,.35+cos(sAng)*sOff,sAng,true)

 addBatch(host,wood,sharedTimberMaterial(),disposables,true,true)
 addBatch(host,paint,sharedPaintedWoodMaterial(),disposables,true,true)
 addBatch(host,metal,sharedMetalMaterial(),disposables,true,true)
 onKitClose(kit,()=>{host.removeFromParent();for(const d of disposables)d.dispose()})
}

// 2. THE GREAT POTHOLE OF '98 (Hwy 17 North, -11359, -17720)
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
 const stone=[],paint=[],metal=[]
 // Dignified granite curb framing the historic rainwater puddle!
 makeBox(stone,3.35,.26,.32,0,-.04, 1.25,0xb9aca1)
 makeBox(stone,3.35,.26,.32,0,-.04,-1.25,0xb9aca1)
 makeBox(stone,.32,.26,2.22,-1.52,-.04,0,0xb9aca1)
 makeBox(stone,.32,.26,2.22, 1.52,-.04,0,0xb9aca1)
 // Four brass museum stanchions & red velvet rope sagging cleanly round the puddle!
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

 // Miniature bobbing wooden rowboat & tiny red-and-white lighthouse buoy floating in the puddle!
 const boatGrp=new T.Group()
 boatGrp.position.set(-.35,.16,.15)
 host.add(boatGrp)
 {
  const bp=[],bm=[]
  makeBox(bp,.78,.14,.32,0,0,0,0xb83628)
  makeBox(bp,.62,.06,.24,0,.11,0,0x7c5838)
  makeBox(bp,.12,.04,.30,0,.15,0,0xf0e4c8)
  // Tiny brass buoy beside the boat
  makeCyl(bp,.08,.12,.38,.92,-.02,-.32,0xd42c22,10)
  makeCyl(bp,.07,.09,.12,.92,.14,-.32,0xf6f0e0,10)
  makeCyl(bm,.04,.04,.10,.92,.36,-.32,0xd8ae44,8)
  addBatch(boatGrp,bp,sharedPaintedWoodMaterial(),disposables,true,true)
  addBatch(boatGrp,bm,sharedMetalMaterial(),disposables,true,false)
 }

 // Dignified granite museum lectern behind the puddle
 makeBox(stone,.92,1.15,.52,0,-.06,-2.05,0xb9aca1)
 makeBox(metal,2.18,1.02,.08,0,1.02,-2.05,0x242a32,0,-.22,0)
 const tex=makeSignTex('pothole-98-sign','#222830','#d4aa42',[
  ["THE GREAT POTHOLE OF '98",'#f6edd4',62,false],
  ['NATIONAL HISTORIC SITE · DEPTH: 4 FT','#f0c454',44,false],
  ['DO NOT FEED THE TADPOLES','#cddae0',42,true]
 ])
 attachPlaque(host,disposables,tex,2.08,.92,0,1.53,-1.96,0,false)

 addBatch(host,stone,graniteMasonry({vertexColors:true}),disposables,true,true)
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

// 3. THE UNATTENDED HONESTY PIE-SAFE (Hwy 17 North, -10659, -17701)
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
 // Granite pedestal plinth + whitewashed wooden screened pie-safe with sloped shingle awning!
 makeBox(stone,1.56,.52,1.18,0,-.06,0,0xb9aca1)
 makeBox(paint,1.22,1.52,.78,0,.46,0,0xf2ead6)
 // Recessed tin-screen doors & visible blueberry pies sitting on wooden shelves inside!
 makeBox(metal,.96,1.18,.04,0,.64,.39,0x58626c)
 for(const py of [.78,1.14,1.48]){
  makeCyl(paint,.20,.16,.07,-.22,py,.26,0x9e6a3a,12) // golden pie crust
  makeCyl(paint,.16,.16,.03,-.22,py+.06,.26,0x362458,12) // deep blueberry filling!
  makeCyl(paint,.20,.16,.07, .24,py,.26,0xa87240,12)
  makeCyl(paint,.16,.16,.03, .24,py+.06,.26,0x3c2860,12)
 }
 // Little pitched cedar roof over the pie-safe
 makeBox(wood,1.52,.10,1.12,0,2.04,0,0x6e4e32,0,0,.18)
 // Chained tin coffee-can honesty box + oversized pinecone paid by a bear!
 makeCyl(metal,.12,.12,.22,.82,.48,.24,0xc43c2a,12)
 makeCyl(wood,.06,.09,.16,1.08,.48,.28,0x583c24,8) // shiny bear pinecone!

 // Hanging brass dinner-triangle on an iron gallows arm beside the pie-safe (rings on doing!)
 makeBox(wood,.14,2.35,.14,-1.05,-.06,0,0x5e442c)
 makeBox(metal,.68,.06,.06,-.76,2.18,0,0x252c34)
 const triGrp=new T.Group()
 triGrp.position.set(-.52,2.16,0)
 host.add(triGrp)
 {
  const tm=[]
  addPart(tm,beamGeo([0,0,0],[0,-.24,0],.012),0x2a313a)
  addPart(tm,beamGeo([0,-.24,0],[-.18,-.56,0],.018),0xd8b048)
  addPart(tm,beamGeo([0,-.24,0],[ .18,-.56,0],.018),0xd8b048)
  addPart(tm,beamGeo([-.18,-.56,0],[.15,-.56,0],.018),0xd8b048)
  addBatch(triGrp,tm,sharedMetalMaterial(),disposables,true,false)
 }

 // Crisp pie-safe sign overhead
 makeBox(paint,2.04,.94,.08,0,2.42,0,0x6e1e18)
 const tex=makeSignTex('honesty-pie-sign','#f6eed8','#3a245c',[
  ['BLUEBERRY PIES: 5¢ · HONESTY BOX','#36205a',56,false],
  ['BEAR PAID WITH A PINECONE','#7c2018',52,false],
  ['(PLEASE KEEP THE CHANGE)','#244e2e',46,true]
 ])
 attachPlaque(host,disposables,tex,1.94,.84,0,2.89,0,0,true)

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

// 4. THE OVERLY HONEST FINGERPOST (Hwy 17 North, -9962, -17666)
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
 const stone=[],paint=[],metal=[]
 // Granite base socket + 4.4 m whitewashed timber signpost
 makeBox(stone,.76,.44,.76,0,-.08,0,0xb9aca1)
 makeBox(paint,.22,4.45,.22,0,.32,0,0xf4efe0)
 makeBox(metal,.28,.16,.28,0,4.76,0,0x252c34)

 // 8 wildly contradictory painted wooden arrow blades radiating at staggered heights!
 const arms=[
  ['STURGEON FALLS: 6 MI ->', 3.68, .12, 0xf6eed8, '#1e242b'],
  ['STURGEON FALLS (IF MISSED): 412 MI', 3.24, 2.95, 0xf2d4a8, '#7a2018'],
  ['MOSQUITOES: EVERYWHERE', 2.80, 1.48, 0xe8f0dc, '#264e2c'],
  ['GOOD SPOT TO TURN BACK: 200 YDS', 2.38, -1.62, 0xf6eed8, '#283654'],
  ['OTTAWA: STILL THINKING ABOUT IT', 1.96, .75, 0xf4e4d0, '#6e1e18'],
  ['BLACKFLIES: JUST AHEAD', 1.54, -2.35, 0xece8dc, '#1e242b']
 ]
 arms.forEach(([txt,ay,ang,col,ink],i)=>{
  const gArm=new T.Group();gArm.position.set(0,ay,0);gArm.rotation.y=ang
  host.add(gArm)
  const ap=[]
  makeBox(ap,1.88,.32,.07,1.06,-.16,0,col)
  addBatch(gArm,ap,sharedPaintedWoodMaterial(),disposables,true,true)
  const tex=makeSignTex(`fp-arm-${i}`,'#f6eed8','#384048',[[txt,ink,40,false]],768,160)
  attachPlaque(gArm,disposables,tex,1.78,.26,1.06,0,0,0,true)
 })

 // Loose top spinning arrow arm & iron weathercock (spins briskly when player triggers doing!)
 const spinGrp=new T.Group()
 spinGrp.position.set(0,4.16,0)
 host.add(spinGrp)
 {
  const sp=[],sm=[]
  makeBox(sp,1.78,.32,.07,1.01,-.16,0,0xc42c20)
  makeBox(sm,.05,.62,.05,0,.62,0,0x252c34)
  makeBox(sm,.52,.22,.04,0,1.08,0,0xd4aa42)
  addBatch(spinGrp,sp,sharedPaintedWoodMaterial(),disposables,true,true)
  addBatch(spinGrp,sm,sharedMetalMaterial(),disposables,true,true)
  const tTop=makeSignTex('fp-arm-top','#c42c20','#f6eed8',[['ADVENTURE (SPIN TO PICK)','#faf2dc',38,false]],768,160)
  attachPlaque(spinGrp,disposables,tTop,1.68,.26,1.01,0,0,0,true)
 }

 addBatch(host,stone,graniteMasonry({vertexColors:true}),disposables,true,true)
 addBatch(host,paint,sharedPaintedWoodMaterial(),disposables,true,true)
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

// 5. THE WIRE-LESS OTTAWA TELEPHONE POST (Hwy 17 North, -9361, -17303)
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
 const wood=[],paint=[],metal=[]
 // Tall weathered cedar telegraph pole with crossarm & turquoise glass insulators
 makeCyl(wood,.12,.16,5.15,0,-.12,0,0x5c432c,10)
 makeBox(wood,1.65,.14,.14,0,4.55,0,0x523b26)
 for(const ix of [-.62,.62])makeCyl(metal,.05,.06,.14,ix,4.69,0,0x448ea2,8)
 // Two feet of coiled copper wire leaving the top insulator and ending completely in mid-air!
 addPart(metal,beamGeo([-.62,4.78,0],[-.82,4.32,.18],.016),0xb86e3c)
 addPart(metal,beamGeo([-.82,4.32,.18],[-.56,3.92,.08],.016),0xb86e3c)
 addPart(metal,beamGeo([-.56,3.92,.08],[-.76,3.55,.22],.016),0xb86e3c)

 // Classic oak magneto wall-telephone box mounted at chest height facing the highway!
 makeBox(wood,.48,.82,.28,0,1.12,.18,0x7c4e2a)
 makeBox(wood,.56,.08,.36,0,1.58,.18,0x6a4020) // slant writing shelf
 // Twin brass ringer bells on top of the phone box + black iron speaking-horn & hanging ear-receiver!
 for(const bx of [-.10,.10])makeCyl(metal,.075,.075,.05,bx,1.94,.24,0xd8ae44,10,PI/2,0)
 makeCyl(metal,.09,.03,.18,0,1.66,.38,0x222830,10,PI/2,0) // speaking horn
 makeCyl(metal,.05,.04,.22,-.30,1.42,.20,0x222830,8) // hanging earpiece

 // Animated brass hand-crank on the right side of the telephone box!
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

 // Large-letter instruction plaque above the telephone box
 makeBox(paint,1.98,.96,.08,0,2.24,.14,0x242a32)
 const tex=makeSignTex('wireless-phone-sign','#f6edd8','#203044',[
  ['LONG DISTANCE TO OTTAWA','#781e16',58,false],
  ['CRANK THREE TIMES','#1e242c',60,false],
  ['IF NO ANSWER, SHOUT EAST','#265430',50,true]
 ])
 attachPlaque(host,disposables,tex,1.88,.86,0,2.72,.14,0,true)

 addBatch(host,wood,sharedTimberMaterial(),disposables,true,true)
 addBatch(host,paint,sharedPaintedWoodMaterial(),disposables,true,true)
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

// 6. THE FOUR-METRE BEAR-PROOF MAILBOX (Hwy 17 North, -8770, -16928)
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
 // Tall 4.2 m peeled cedar pole with braced bracket holding an absurdly high rural tin mailbox!
 makeCyl(wood,.11,.14,4.25,0,-.12,0,0x624830,10)
 makeBox(wood,.38,.12,.76,0,4.12,.06,0x583f28)
 // Galvanized arched rural mailbox perched 4.2 m in the air!
 makeBox(metal,.36,.24,.68,0,4.24,.06,0x9aa4ae)
 makeCyl(metal,.18,.18,.68,0,4.46,.06,0xa4aeb8,12,PI/2,0)
 // Animated red tin mail flag on the side of the sky-high mailbox (pulled by a pulley rope!)
 const flagGrp=new T.Group()
 flagGrp.position.set(.20,4.34,.22)
 host.add(flagGrp)
 {
  const fp=[]
  makeBox(fp,.04,.38,.06,0,0,0,0xd42c20)
  makeBox(fp,.04,.12,.22,0,.28,.08,0xd42c20)
  addBatch(flagGrp,fp,sharedPaintedWoodMaterial(),disposables,true,true)
 }
 // Pulley rope dropping down from the high red flag to a brass cleat at standing height!
 addPart(wood,beamGeo([.22,4.30,.22],[.22,1.18,.22],.014),0xc8b48c)
 makeBox(metal,.16,.05,.08,.16,1.16,.18,0xd4aa42)

 // Rickety wooden stepladder leaning against the left (-X) side of the pole (still 2 metres too short, zero sign overlap!)
 for(const lz of [-.22,.22])addPart(wood,beamGeo([-1.32,0,lz],[-.15,2.35,lz],.042),0x785a3a)
 for(let r=0;r<6;r++){
  const u=(r+.5)/6
  const rx=-1.32+u*1.17,ry=u*2.35
  makeBox(wood,.08,.04,.48,rx,ry,0,0x866644)
 }

 // Crisp sign nailed cleanly to the front face (+Z = 0.21) of the cedar pole, proud of the 0.14 radius!
 makeBox(paint,1.98,.96,.08,0,1.52,.21,0x243428)
 const tex=makeSignTex('tall-mailbox-sign','#f6edd8','#204a2c',[
  ['RURAL ROUTE 3 · BEAR-PROOF HEIGHT','#1e482a',52,false],
  ['MOUNTED ABOVE BEAR REACH','#781e16',56,false],
  ['POSTMAN PLEASE BRING STILTS','#1c2228',48,true]
 ])
 attachPlaque(host,disposables,tex,1.88,.86,0,2.00,.21,0,false)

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

// 7. THE FENCE GATE WITH NO FENCE (Hwy 534 approaching the Stone Toll-Arch, 38700, 19076)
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
 // Two monumental coursed Shield granite gate pillars standing utterly alone in open grass!
 for(const sx of [-1.88,1.88]){
  makeBox(stone,.82,.34,.82,sx,-.08,0,0xb4a79c)
  makeBox(stone,.68,1.88,.68,sx,.22,0,0xb9aca1)
  makeBox(stone,.84,.22,.84,sx,2.08,0,0xc4b7ac)
  makeCyl(metal,.12,.16,.24,sx,2.30,0,0xd4aa42,10) // brass ball finial!
 }
 // Animated white-painted five-bar farm gate hinged cleanly to the left pillar!
 const gateGrp=new T.Group()
 gateGrp.position.set(-1.52,.18,0)
 host.add(gateGrp)
 {
  const gp=[],gm=[]
  for(const gy of [.12,.40,.68,.96,1.24])makeBox(gp,3.02,.10,.06,1.51,gy,0,0xf4efe0)
  for(const gx of [.08,1.51,2.94])makeBox(gp,.11,1.34,.08,gx,.04,0,0xf4efe0)
  addPart(gp,beamGeo([.12,.14,0],[2.90,1.26,0],.045),0xeee8d6)
  // Forged iron strap hinges & brass cowbell dangling on the latch!
  for(const hy of [.24,1.12])makeBox(gm,.54,.08,.10,.26,hy,0,0x252c34)
  makeCyl(gm,.07,.10,.16,2.92,.78,.12,0xd8b048,10) // cowbell on latch
  addBatch(gateGrp,gp,sharedPaintedWoodMaterial(),disposables,true,true)
  addBatch(gateGrp,gm,sharedMetalMaterial(),disposables,true,true)

  // Strict enamel sign bolted squarely to the middle of the gate!
  const tex=makeSignTex('no-fence-gate-sign','#f6edd8','#7a2018',[
   ['KEEP GATE SHUT AT ALL TIMES','#781e16',58,false],
   ['CATTLE WILL NOT WALK AROUND IT','#1c2228',50,false],
   ['(WE ASKED THEM POLITELY)','#285432',48,true]
  ])
  attachPlaque(gateGrp,disposables,tex,1.94,.76,1.51,.72,0,0,true)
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
