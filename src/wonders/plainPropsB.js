// Bespoke PBR props for Plain Batch 3+ of the One-Metre Test upgrades (yearArt.js / stopArt.js standard).
// All materials & base textures are cached singletons in stopArt.js / yearArt.js so each upgraded stop stays
// strictly within <= +3 draw calls and <= +0.1 ms, WebGL + WebGPU compatible.
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {
 addPart,mergeParts,beamGeo,onKitClose,
 sharedMetalMaterial,sharedTimberMaterial,sharedAppleMaterial,addApplePart,
 sharedSyrupMaterial,sharedBlueberryClusterMaterial,addSculptedSmeltPart,
 makeGraniteInstanced,getGraniteGeo
} from './stopArt.js'
import {lowbushBlueberryGeo,roundBerryClusterGeo} from './yearArt.js'

const {PI,sin,cos,max,min,sqrt}=Math

// -- 1. Old Ridge Root Cellar (abandoned-root-cellar) ------------------------
// Intact dry-stone Nipissing granite root cellar cut into a burnt granite ridge,
// heavy vertical-plank cedar door latched tight with a carved pale-maple toggle,
// hammered wrought-iron strap hinges, and cool salt-glazed stoneware crocks &
// sugar jars resting on the flat granite threshold slab. (3 draws total.)
export function rootCellar(m,far,kit,pr){
 if(far||!kit){
  m.round('stone',0x7c746b,0,0.68,-0.25,1.45,1.25,1.15,8)
  m.box('oak',0x5f4a36,0,0.58,0.34,0.98,1.16,0.14)
  return
 }
 const host=new T.Group()
 host.name='Old ridge root cellar'
 host.position.set(m.x,m.y,m.z)
 // Face straight toward +Z (the prompt standing spot at (0, 1.55)) regardless of prop yaw.
 host.rotation.y=0
 kit.root.add(host)

 const disposables=[]

 // 1. Dry-stone Nipissing granite cellar mound, wing walls, dressed lintel & threshold slab (1 draw).
 const rockSpecs=[
  // Vaulted earth-and-granite ridge bank mound crowning behind and above the stone arch.
  {x: 0.00,y: 0.78,z:-0.88,sx:1.58,sy:0.96,sz:1.12,ry:0.22,rx:0.06,rz:-0.02},
  {x:-1.18,y: 0.56,z:-0.52,sx:0.96,sy:0.78,sz:0.88,ry:1.45,rx:-0.04,rz:0.08},
  {x: 1.18,y: 0.54,z:-0.50,sx:0.98,sy:0.76,sz:0.86,ry:2.75,rx:0.05,rz:-0.07},
  {x: 0.04,y: 1.28,z:-0.42,sx:1.34,sy:0.46,sz:0.78,ry:0.74,rx:0.04,rz:0.02},
  // Left dry-stone doorway wing-wall courses (framed wide so cedar door, both iron strap hinges & jamb show cleanly!).
  {x:-1.02,y: 0.24,z: 0.26,sx:0.42,sy:0.32,sz:0.40,ry:0.32,rx:0.02,rz:0.03},
  {x:-1.04,y: 0.62,z: 0.22,sx:0.40,sy:0.30,sz:0.38,ry:1.82,rx:-0.03,rz:-0.02},
  {x:-1.00,y: 1.02,z: 0.18,sx:0.40,sy:0.30,sz:0.36,ry:3.14,rx:0.03,rz:0.04},
  {x:-1.34,y: 0.20,z: 0.44,sx:0.44,sy:0.28,sz:0.38,ry:2.40,rx:-0.02,rz:0.05},
  // Right dry-stone doorway wing-wall courses (clear of the pale-maple toggle & wooden keeper!).
  {x: 1.02,y: 0.24,z: 0.26,sx:0.42,sy:0.32,sz:0.40,ry:1.10,rx:-0.02,rz:-0.03},
  {x: 1.04,y: 0.62,z: 0.22,sx:0.40,sy:0.30,sz:0.38,ry:2.65,rx:0.02,rz:0.03},
  {x: 1.00,y: 1.02,z: 0.18,sx:0.40,sy:0.30,sz:0.36,ry:0.55,rx:-0.03,rz:-0.02},
  {x: 1.32,y: 0.18,z: 0.46,sx:0.42,sy:0.26,sz:0.36,ry:3.85,rx:0.03,rz:-0.04},
  // Heavy horizontal dressed granite lintel slab crowning the timber cellar header cleanly!
  {x: 0.00,y: 1.56,z: 0.18,sx:1.22,sy:0.26,sz:0.42,ry:0.06,rx:0.02,rz:-0.01},
  // Broad flat granite threshold doorstep slab where the cool stoneware crocks sit!
  {x: 0.00,y: 0.02,z: 0.72,sx:0.96,sy:0.12,sz:0.48,ry:0.14,rx:0.00,rz:0.00}
 ]
 const granite=makeGraniteInstanced(rockSpecs,{seed:653,detail:3,castShadow:false,name:'Root cellar granite'})
 const stoneTints=[0xddd5cc,0xd6cec4,0xdcd4ca,0xcfc6bc,0xe2dad0,0xd5cdc3]
 const tc=new T.Color()
 for(let i=0;i<rockSpecs.length;i++){tc.setHex(stoneTints[i%stoneTints.length]);granite.setColorAt(i,tc)}
 if(granite.instanceColor)granite.instanceColor.needsUpdate=true
 host.add(granite)

 // 2. Heavy weathered cedar doorway frame, 6-plank Z-braced cellar door & carved pale-maple toggle (1 draw).
 const wParts=[]
 const damp=(_,py)=>0.74+0.26*min(1,max(0,py/0.55))

 // Deep shadowed cellar interior backing behind the door planks.
 const back=new T.BoxGeometry(1.16,1.34,0.16)
 back.translate(0,0.67,0.08)
 addPart(wParts,back,0x1d1713)

 // Squared weathered-cedar door jambs, threshold sill & heavy top header beam.
 for(const sx of [-0.56,0.56]){
  const jamb=new T.BoxGeometry(0.14,1.38,0.22)
  jamb.translate(sx,0.69,0.22)
  addPart(wParts,jamb,0x584534,damp)
 }
 const header=new T.BoxGeometry(1.28,0.14,0.24)
 header.translate(0,1.34,0.22)
 addPart(wParts,header,0x5a4635)
 const sill=new T.BoxGeometry(1.24,0.09,0.26)
 sill.translate(0,0.045,0.24)
 addPart(wParts,sill,0x4c3c2d)

 // Six individual vertical weathered cedar door planks with plank bevel shadows & warm tone variation!
 const plankCols=[0x725b45,0x67513d,0x796149,0x644f3b,0x745d46,0x6a543f]
 for(let i=0;i<6;i++){
  const px=-0.415+i*0.166
  const plank=new T.BoxGeometry(0.158,1.22,0.056)
  plank.translate(px,0.68,0.225+(i%2)*0.004)
  addPart(wParts,plank,plankCols[i],damp)
 }
 // Horizontal cedar cross-battens & diagonal Z-brace pegged across the door face.
 for(const by of [0.30,1.06]){
  const bat=new T.BoxGeometry(0.96,0.11,0.036)
  bat.translate(0,by,0.272)
  addPart(wParts,bat,0x5e4937,damp)
 }
 addPart(wParts,beamGeo([-0.40,0.34,0.272],[0.40,1.02,0.272],0.048,0.048,4,{square:true}),0x624d3a)

 // Carved pale-maple toggle latch (right edge, x=+0.36, y=0.72, z=0.31) engaging a slotted keeper on the jamb!
 const pivotBoss=new T.CylinderGeometry(0.032,0.038,0.042,10)
 pivotBoss.rotateX(PI/2); pivotBoss.translate(0.32,0.72,0.295)
 addPart(wParts,pivotBoss,0xcaa97a)
 // Sculpted pale-maple toggle bar reaching across the door seam into the jamb keeper.
 const toggleBar=new T.BoxGeometry(0.28,0.052,0.034)
 toggleBar.rotateZ(0.08); toggleBar.translate(0.41,0.73,0.318)
 addPart(wParts,toggleBar,0xe4cb9e)
 const thumbKnob=new T.SphereGeometry(0.028,8,6)
 thumbKnob.scale(1.1,0.85,0.9); thumbKnob.translate(0.27,0.72,0.325)
 addPart(wParts,thumbKnob,0xecd6ad)
 // Carved hardwood latch keeper block bolted to the right jamb.
 const keeperTop=new T.BoxGeometry(0.09,0.038,0.068)
 keeperTop.translate(0.54,0.785,0.318)
 addPart(wParts,keeperTop,0x6e553d)
 const keeperBot=new T.BoxGeometry(0.09,0.038,0.068)
 keeperBot.translate(0.54,0.685,0.318)
 addPart(wParts,keeperBot,0x6e553d)
 // Wooden crock lids resting atop the two salt-glazed stoneware crocks on the threshold.
 for(const [cx,cz,cr,cy] of [[-0.36,0.70,0.125,0.405],[0.38,0.74,0.108,0.365]]){
  const lid=new T.CylinderGeometry(cr,cr*1.04,0.028,16)
  lid.translate(cx,cy,cz)
  addPart(wParts,lid,0x7e6244)
  const knob=new T.CylinderGeometry(0.022,0.018,0.026,10)
  knob.translate(cx,cy+0.024,cz)
  addPart(wParts,knob,0x917252)
 }

 // 3. Forged-iron strap hinges, iron pull ring, two cool salt-glazed stoneware crocks & trail tins (1 draw).
 const mParts=[]
 const ironCol=0x2e2c2b,ironHi=0x4f4b48
 // Pair of hammered wrought-iron strap hinges spanning from the left jamb across the cedar planks.
 for(const hy of [0.30,1.06]){
  const strap=new T.BoxGeometry(0.62,0.056,0.018)
  strap.translate(-0.22,hy,0.298)
  addPart(mParts,strap,ironCol)
  // Spear-point forged hinge tip.
  const tip=new T.CylinderGeometry(0.004,0.038,0.072,4)
  tip.rotateZ(-PI/2); tip.scale(1,1,0.35); tip.translate(0.115,hy,0.298)
  addPart(mParts,tip,ironHi)
  // Iron pintle knuckle on the left jamb.
  const kn=new T.CylinderGeometry(0.018,0.018,0.11,10)
  kn.translate(-0.52,hy,0.305)
  addPart(mParts,kn,ironHi)
  // Forged square rivet studs along each strap hinge.
  for(const rx of [-0.42,-0.25,-0.08,0.05]){
   const riv=new T.SphereGeometry(0.011,6,5)
   riv.translate(rx,hy,0.311)
   addPart(mParts,riv,ironHi)
  }
 }
 // Forged-iron door pull ring & escutcheon plate below the maple toggle.
 const esc=new T.CylinderGeometry(0.038,0.042,0.014,10)
 esc.rotateX(PI/2); esc.translate(0.18,0.62,0.262)
 addPart(mParts,esc,ironCol)
 const pullRing=new T.TorusGeometry(0.052,0.010,7,16)
 pullRing.rotateX(0.22); pullRing.translate(0.18,0.57,0.285)
 addPart(mParts,pullRing,ironHi)

 // Two turned salt-glazed stoneware crocks (brown Albany-slip lower belly + cream glazed shoulder + cobalt stripe!).
 const crockSpecs=[
  {x:-0.36,z:0.70,sc:1.00,h:0.32},
  {x: 0.38,z:0.74,sc:0.86,h:0.28}
 ]
 for(const c of crockSpecs){
  const prof=[
   new T.Vector2(0.002,0.000),
   new T.Vector2(0.115*c.sc,0.000),
   new T.Vector2(0.140*c.sc,0.085*c.sc),
   new T.Vector2(0.144*c.sc,0.195*c.sc),
   new T.Vector2(0.130*c.sc,0.275*c.sc),
   new T.Vector2(0.136*c.sc,0.305*c.sc),
   new T.Vector2(0.118*c.sc,0.315*c.sc)
  ]
  const crock=new T.LatheGeometry(prof,20)
  crock.translate(c.x,0.082,c.z)
  // Color bottom half warm dark Albany-slip brown, upper shoulder creamy stoneware!
  const pos=crock.attributes.position
  const gNon=crock.index?crock.toNonIndexed():crock
  if(crock.index)crock.dispose()
  const p2=gNon.attributes.position
  const cols=new Float32Array(p2.count*3)
  const colLow=new T.Color(0x5b3b24),colHi=new T.Color(0xdcd1b8),colBlue=new T.Color(0x3b5c85)
  for(let k=0;k<p2.count;k++){
   const py=p2.getY(k)-0.082
   const u=py/(0.315*c.sc)
   const cc=(u>0.64&&u<0.74)?colBlue:(u<0.42?colLow:colHi)
   cols[k*3]=cc.r; cols[k*3+1]=cc.g; cols[k*3+2]=cc.b
  }
  gNon.setAttribute('color',new T.BufferAttribute(cols,3))
  mParts.push(gNon)
  // Ceramic ear lug handles on left & right of each crock.
  for(const s of [-1,1]){
   const lug=new T.TorusGeometry(0.026*c.sc,0.009*c.sc,6,10,PI)
   lug.rotateZ(s>0?-PI/2:PI/2); lug.translate(c.x+s*0.136*c.sc,0.082+0.21*c.sc,c.z)
   addPart(mParts,lug,0xd2c5ab)
  }
 }
 // Three preserved trail-food tins & two granulated maple-sugar jars tucked on the threshold stone!
 for(const [tx,tz,tr,th,col] of [
  [-0.08,0.74,0.048,0.13,0xa6aeb4],
  [ 0.04,0.82,0.046,0.11,0x9aa3aa],
  [ 0.14,0.72,0.048,0.13,0xb0b7bc],
  [-0.14,0.86,0.052,0.15,0xc69854],
  [ 0.19,0.86,0.050,0.14,0xb88642]
 ]){
  const can=new T.CylinderGeometry(tr,tr,th,14)
  can.translate(tx,0.085+th*0.5,tz)
  addPart(mParts,can,col)
  const cap=new T.CylinderGeometry(tr*0.86,tr*0.92,0.022,12)
  cap.translate(tx,0.085+th+0.011,tz)
  addPart(mParts,cap,0x858d94)
 }

 const woodGeo=mergeParts(wParts)
 const metalGeo=mergeParts(mParts)
 disposables.push(woodGeo,metalGeo)

 const woodMesh=new T.Mesh(woodGeo,sharedTimberMaterial())
 woodMesh.castShadow=false; woodMesh.receiveShadow=true
 host.add(woodMesh)

 const metalMesh=new T.Mesh(metalGeo,sharedMetalMaterial())
 metalMesh.castShadow=false; metalMesh.receiveShadow=true
 host.add(metalMesh)

 onKitClose(kit,()=>{
  host.removeFromParent()
  granite.dispose()
  for(const d of disposables)d.dispose()
 })
}

// -- 2. Maple-Sugar Arch Kettle (maple-arch-stones) --------------------------
// Horseshoe dry-laid Nipissing granite sugar-bush boiling arch with rear stone
// chimney stack, flanged cast-iron syrup kettle brimming with glossy boiling
// amber maple syrup & frothy foam, sap gathering pail, waxed syrup copper, white
// birchbark tinder curls, cedar skimming ladle & live fire/steam. (3 draws total.)
export function mapleArchKettle(m,far,kit,pr){
 if(far||!kit){
  m.round('stone',0x7a7269,0,0.34,0,0.72,0.52,0.68,8)
  m.round('plain',0x2b2928,0,0.56,0,0.44,0.38,0.44,10)
  return
 }
 // Live glowing firebox coals, curling white maple steam plume & rising birch sparks in kit.b (0 extra draws!).
 m.box('fire',0xff6a1a,0,0.13,0.10,0.34,0.13,0.30)
 m.effect('smoke',0,0.92,0,0.36,0.034)
 m.effect('spark',0,0.22,0.18,0.22,0.24)
 // Charred split white-birch firebox logs & curled white birchbark firestarter rolls at the front arch mouth!
 m.beam('bark',0xded8cc,[-0.26,0.07,0.46],[0.18,0.12,-0.12],0.044,0.040)
 m.beam('bark',0xdad3c6,[0.28,0.07,0.48],[-0.16,0.11,-0.08],0.042,0.038)
 m.beam('bark',0x3d2e24,[-0.14,0.13,0.30],[0.22,0.14,-0.06],0.036,0.034)
 for(const [bx,bz,ba] of [[-0.08,0.64,0.3],[0.09,0.68,-0.4],[0.01,0.74,0.9]]){
  m.at(bx,0.05,bz,ba).round('bark',0xf2ece0,0,0,0,0.036,0.11,0.032,7)
 }
 // Aline's long-handled carved cedar skimming ladle resting diagonally across the right kettle rim!
 m.beam('oak',0xcfa978,[0.08,0.68,0.04],[0.54,0.98,0.36],0.016,0.014)
 m.round('oak',0xd8b482,0.08,0.68,0.04,0.075,0.028,0.075,10)

 const host=new T.Group()
 host.name='Maple-sugar arch kettle'
 host.position.set(m.x,m.y,m.z)
 host.rotation.y=m.a||0
 kit.root.add(host)

 const disposables=[]

 // 1. Horseshoe dry-laid Nipissing granite sugar-bush boiling arch & rear smoke flue stack (1 draw).
 const stones=[]
 // Two courses of horseshoe arch stones leaving the front (+Z) stoking mouth wide open!
 for(let course=0;course<2;course++){
  const n=7
  for(let i=0;i<n;i++){
   // Angle sweeps from +38 deg around the back (-Z) to +322 deg, leaving front mouth clear.
   const a=0.66+i*((PI*2-1.32)/(n-1))+course*0.10
   const rad=0.58-course*0.03
   stones.push({
    x:sin(a)*rad,y:0.13+course*0.24,z:cos(a)*rad,
    sx:0.25+(i%3)*0.03,sy:0.21,sz:0.23,
    ry:a+0.4,rx:(i%2?0.05:-0.04),rz:0.02
   })
  }
 }
 // Rear dry-stone chimney flue stack rising behind the kettle (z = -0.72) to draw the birch fire!
 stones.push(
  {x: 0.00,y:0.22,z:-0.78,sx:0.46,sy:0.28,sz:0.34,ry:0.18,rx:0.02,rz:0.00},
  {x: 0.02,y:0.54,z:-0.80,sx:0.40,sy:0.26,sz:0.30,ry:1.65,rx:-0.03,rz:0.02},
  {x:-0.02,y:0.84,z:-0.82,sx:0.34,sy:0.24,sz:0.26,ry:0.88,rx:0.02,rz:-0.02},
  {x: 0.00,y:1.08,z:-0.82,sx:0.32,sy:0.18,sz:0.24,ry:2.40,rx:0.00,rz:0.00}
 )
 // Flat hearth stone beside the arch for the copper sap pail & waxed syrup copper.
 stones.push({x:0.86,y:0.05,z:0.46,sx:0.44,sy:0.14,sz:0.40,ry:0.32,rx:0,rz:0})
 const granite=makeGraniteInstanced(stones,{seed:661,detail:3,castShadow:false,name:'Maple arch granite'})
 const tc=new T.Color()
 for(let i=0;i<stones.length;i++){
  // Subtle woodsmoke darkening on inner hearth stones, warmer pink-grey granite on outer stack.
  tc.setHex(i<7?0xb0a79e:(i<14?0xcbc3b9:0xdad2c8))
  granite.setColorAt(i,tc)
 }
 if(granite.instanceColor)granite.instanceColor.needsUpdate=true
 host.add(granite)

 // 2. Heavy flanged cast-iron syrup kettle + galvanized sap bucket + waxed syrup copper (1 draw).
 const mParts=[]
 const ky=0.30
 const kettleProf=[
  new T.Vector2(0.002,0.000),
  new T.Vector2(0.280,0.020),
  new T.Vector2(0.410,0.110),
  new T.Vector2(0.460,0.250),
  new T.Vector2(0.468,0.390),
  new T.Vector2(0.505,0.445),
  new T.Vector2(0.482,0.465),
  new T.Vector2(0.448,0.435),
  new T.Vector2(0.432,0.350)
 ]
 const kettle=new T.LatheGeometry(kettleProf,28)
 kettle.translate(0,ky,0)
 addPart(mParts,kettle,0x49433e,(_,py)=>{
  const u=max(0,min(1,(py-ky)/0.46))
  // Soot-darkened cast-iron belly rising into warm seasoned gunmetal/rust highlight on the flange!
  return 0.56+0.68*u
 })
 // Rolled iron flange lip & twin forged bail ears + folded iron carrying bail resting along rear rim.
 const lip=new T.TorusGeometry(0.492,0.018,8,28)
 lip.rotateX(PI/2); lip.translate(0,ky+0.452,0)
 addPart(mParts,lip,0x494542)
 for(const s of [-1,1]){
  const ear=new T.BoxGeometry(0.075,0.068,0.065)
  ear.translate(s*0.515,ky+0.435,0)
  addPart(mParts,ear,0x433f3d)
  const pin=new T.CylinderGeometry(0.012,0.012,0.082,8)
  pin.rotateX(PI/2); pin.translate(s*0.525,ky+0.448,0)
  addPart(mParts,pin,0x645e59)
 }
 const bail=new T.TorusGeometry(0.525,0.012,7,24,PI)
 bail.rotateX(-1.32); bail.translate(0,ky+0.448,0)
 addPart(mParts,bail,0x4b4846)

 // Galvanized-copper maple sap gathering pail standing on the right flat rock (x=0.88, z=0.40)!
 const px=0.88,pz=0.40,py0=0.11
 const pail=new T.CylinderGeometry(0.155,0.122,0.30,18,1,true)
 pail.translate(px,py0+0.15,pz)
 addPart(mParts,pail,0xaab2b8,(_,py)=>0.82+0.20*max(0,min(1,(py-py0)/0.30)))
 const pailIn=new T.CylinderGeometry(0.150,0.118,0.295,16,1,true)
 pailIn.scale(-1,1,1); pailIn.translate(px,py0+0.15,pz)
 addPart(mParts,pailIn,0x7d868d)
 const pailRim=new T.TorusGeometry(0.156,0.008,6,18)
 pailRim.rotateX(PI/2); pailRim.translate(px,py0+0.30,pz)
 addPart(mParts,pailRim,0xc2cacf)
 const sapTop=new T.CircleGeometry(0.145,16)
 sapTop.rotateX(-PI/2); sapTop.translate(px,py0+0.25,pz)
 addPart(mParts,sapTop,0xc4d0d4)
 const pBail=new T.TorusGeometry(0.160,0.005,6,16,PI)
 pBail.rotateX(0.75); pBail.translate(px,py0+0.29,pz)
 addPart(mParts,pBail,0x5a5f65)

 // Waxed rectangular sugar-maker's syrup copper with brass screw cap right beside the pail!
 const tx=0.68,tz=0.68
 const copper=new T.BoxGeometry(0.13,0.21,0.09)
 copper.rotateY(-0.35); copper.translate(tx,0.16,tz)
 addPart(mParts,copper,0xb8bfc4)
 const tinCap=new T.CylinderGeometry(0.022,0.022,0.024,10)
 tinCap.translate(tx,0.275,tz)
 addPart(mParts,tinCap,0xc09b4a)

 // 3. Glossy boiling amber maple syrup surface brimming inside the wide cast-iron kettle (1 draw).
 const sParts=[]
 const syrupY=ky+0.395
 const syrupPool=new T.CylinderGeometry(0.452,0.445,0.04,26)
 syrupPool.translate(0,syrupY-0.015,0)
 addPart(sParts,syrupPool,0xffffff)
 // Delicate pale-cream boiling maple froth crescents gathered softly along the inner rim & ladle!
 for(let i=0;i<28;i++){
  const ang=i*0.23+(i%3)*0.08
  const rad=0.33+(i%4)*0.028
  const r=0.012+(i%3)*0.0065
  const foam=new T.SphereGeometry(r,6,5)
  foam.scale(1.4,0.32,1.1)
  foam.translate(cos(ang)*rad,syrupY+0.006+(i%2)*0.003,sin(ang)*rad)
  addPart(sParts,foam,i%2?0xfff1cf:0xf7d89c)
 }
 // Soft central simmering froth cluster right around the dipping cedar ladle!
 for(let i=0;i<10;i++){
  const a=i*0.65,r=0.011+(i%3)*0.005
  const b=new T.SphereGeometry(r,6,5)
  b.scale(1.2,0.35,1.2)
  b.translate(0.08+cos(a)*(0.03+i*0.009),syrupY+0.007,0.04+sin(a)*(0.03+i*0.008))
  addPart(sParts,b,0xfff3d6)
 }

 const metalGeo=mergeParts(mParts)
 const syrupGeo=mergeParts(sParts)
 disposables.push(metalGeo,syrupGeo)

 const metalMesh=new T.Mesh(metalGeo,sharedMetalMaterial())
 metalMesh.castShadow=false; metalMesh.receiveShadow=true
 host.add(metalMesh)

 const syrupMesh=new T.Mesh(syrupGeo,sharedSyrupMaterial())
 syrupMesh.castShadow=false; syrupMesh.receiveShadow=true
 host.add(syrupMesh)

 onKitClose(kit,()=>{
  host.removeFromParent()
  granite.dispose()
  for(const d of disposables)d.dispose()
 })
}

// -- 3. Wayside Bush Cider Press (stop-cider-press) --------------------------
// Heavy mortised weathered-oak bush cider press with slatted oak pomace crib,
// acme-threaded forged-iron screw & capstan lever, grooved spout pouring fresh
// amber cider into a hooped oak catch tub, orchard crate heaped with sculpted
// Fameuse & russet apples, and the corked stoneware cider jug + paper tag
// ("TRY A CUP, LEAVE A COPPER") on the press bed. (3 draws total.)
export function bushCiderPress(m,far,kit,pr){
 if(far||!kit){
  m.box('oak',0x6c4a2e,0,0.85,0,1.25,1.72,0.88)
  return
 }
 const host=new T.Group()
 host.name='Wayside bush cider press'
 host.position.set(m.x,m.y,m.z)
 // Aim the front cider spout, catch tub & stoneware jug straight toward the camera at (0.35, 1.45).
 host.rotation.y=-0.95
 kit.root.add(host)

 const disposables=[]
 const oak=0x765032,oakDark=0x523621,oakLight=0x936943

 // 1. Mortised weathered-oak press frame, slatted crib, catch tub, orchard crate & stoneware jug (1 draw).
 const wParts=[]
 const damp=(_,py)=>0.78+0.22*min(1,max(0,py/0.50))

 // Twin ground sled runners, upright mortised oak posts, trestle legs & heavy crosshead beam.
 for(const s of [-1,1]){
  const skid=new T.BoxGeometry(1.66,0.16,0.18)
  skid.translate(0,0.08,s*0.44)
  addPart(wParts,skid,oakDark,damp)
  const post=new T.BoxGeometry(0.18,1.86,0.18)
  post.translate(s*0.58,0.96,0)
  addPart(wParts,post,oak,damp)
  const brace=new T.BoxGeometry(0.12,0.62,0.78)
  brace.translate(s*0.46,0.42,0)
  addPart(wParts,brace,oakDark,damp)
 }
 const crossHead=new T.BoxGeometry(1.54,0.24,0.26)
 crossHead.translate(0,1.78,0)
 addPart(wParts,crossHead,oak)

 // Grooved oak pressing bed with raised juice-channel walls & protruding front cider spout (+Z).
 const bed=new T.BoxGeometry(1.16,0.11,1.02)
 bed.translate(0,0.70,0)
 addPart(wParts,bed,oakLight)
 const backRail=new T.BoxGeometry(1.16,0.10,0.08)
 backRail.translate(0,0.79,-0.47)
 addPart(wParts,backRail,oakDark)
 for(const s of [-1,1]){
  const sideRail=new T.BoxGeometry(0.08,0.10,1.02)
  sideRail.translate(s*0.54,0.79,0)
  addPart(wParts,sideRail,oakDark)
  const spoutWall=new T.BoxGeometry(0.04,0.075,0.42)
  spoutWall.translate(s*0.095,0.74,0.66)
  addPart(wParts,spoutWall,oakDark)
 }
 const spoutFloor=new T.BoxGeometry(0.22,0.055,0.42)
 spoutFloor.rotateX(0.08); spoutFloor.translate(0,0.695,0.66)
 addPart(wParts,spoutFloor,oakLight)

 // 14 slatted oak pomace-crib staves arranged in an open ring + thick circular oak press platen!
 for(let i=0;i<14;i++){
  const a=i*PI*2/14
  const stave=new T.BoxGeometry(0.062,0.58,0.036)
  stave.rotateY(-a); stave.translate(cos(a)*0.36,1.05,sin(a)*0.36)
  addPart(wParts,stave,i%2?oakLight:oak)
 }
 const platen=new T.CylinderGeometry(0.325,0.325,0.075,18)
 platen.translate(0,1.24,0)
 addPart(wParts,platen,oakDark)

 // Staved oak cider catch tub sitting on the ground beneath the front spout (z = 0.86)!
 const tub=new T.CylinderGeometry(0.285,0.255,0.52,18,1,true)
 tub.translate(0,0.26,0.86)
 addPart(wParts,tub,oak,damp)
 const tubIn=new T.CylinderGeometry(0.275,0.248,0.50,16,1,true)
 tubIn.scale(-1,1,1); tubIn.translate(0,0.26,0.86)
 addPart(wParts,tubIn,oakDark)

 // Slatted wooden orchard crate filled with apples sitting left of the press (x = -0.96, z = 0.34).
 const crMat=new T.Matrix4().compose(
  new T.Vector3(-0.96,0.20,0.34),
  new T.Quaternion().setFromEuler(new T.Euler(0,0.28,0)),
  new T.Vector3(1,1,1)
 )
 for(const s of [-1,1]){
  const endP=new T.BoxGeometry(0.035,0.38,0.42)
  endP.translate(s*0.26,0,0); endP.applyMatrix4(crMat)
  addPart(wParts,endP,oak)
  for(const sy of [-0.12,0.0,0.12]){
   const slat=new T.BoxGeometry(0.55,0.088,0.025)
   slat.translate(0,sy,s*0.205); slat.applyMatrix4(crMat)
   addPart(wParts,slat,oakLight)
  }
 }
 const crBot=new T.BoxGeometry(0.54,0.03,0.42)
 crBot.translate(0,-0.17,0); crBot.applyMatrix4(crMat)
 addPart(wParts,crBot,oakDark)

 // Corked stoneware cider jug sitting prominently on the front-right press bed (x=0.38, y=0.755, z=0.34)
 // with wooden cork stopper & pale cream hand-lettered twine tag ("TRY A CUP, LEAVE A COPPER")!
 const jx=0.39,jy=0.755,jz=0.34
 const jugProf=[
  new T.Vector2(0.002,0.000),
  new T.Vector2(0.088,0.000),
  new T.Vector2(0.106,0.085),
  new T.Vector2(0.102,0.175),
  new T.Vector2(0.068,0.235),
  new T.Vector2(0.032,0.270),
  new T.Vector2(0.038,0.295),
  new T.Vector2(0.028,0.305)
 ]
 const jug=new T.LatheGeometry(jugProf,18)
 jug.translate(jx,jy,jz)
 addPart(wParts,jug,0xdccfb4,(_,py)=>py>jy+0.20?0.62:1.0)
 const jugH=new T.TorusGeometry(0.044,0.011,6,12,PI*1.2)
 jugH.rotateZ(-PI*0.65); jugH.translate(jx+0.062,jy+0.215,jz)
 addPart(wParts,jugH,0x6e4a2d)
 const cork=new T.CylinderGeometry(0.025,0.021,0.045,10)
 cork.translate(jx,jy+0.318,jz)
 addPart(wParts,cork,0xb68a58)
 // Crisp pale parchment neck-tag tied to the jug throat.
 const tag=new T.BoxGeometry(0.072,0.095,0.008)
 tag.rotateX(-0.18); tag.rotateY(-0.22); tag.translate(jx-0.01,jy+0.20,jz+0.105)
 addPart(wParts,tag,0xf2e7ce)

 // 2. Acme-threaded forged-iron screw, capstan bar, iron crib hoops, copper cup & glowing amber cider (1 draw).
 const mParts=[]
 const ironCol=0x302e2d,ironHi=0x514d4a,tinCol=0xb6bec4,ciderCol=0xc97b1e

 // Heavy forged-iron post bolster caps & cast-iron threaded crosshead collar nut.
 for(const s of [-1,1]){
  const cap=new T.BoxGeometry(0.22,0.16,0.22)
  cap.translate(s*0.58,1.90,0)
  addPart(mParts,cap,ironCol)
 }
 const collar=new T.CylinderGeometry(0.125,0.132,0.28,12)
 collar.translate(0,1.79,0)
 addPart(mParts,collar,ironCol)
 // Vertical forged-iron press screw shaft + 14 helical acme thread rings!
 const shaft=new T.CylinderGeometry(0.044,0.044,0.88,14)
 shaft.translate(0,1.68,0)
 addPart(mParts,shaft,ironHi)
 for(let t=0;t<14;t++){
  const th=new T.TorusGeometry(0.052,0.010,6,14)
  th.rotateX(PI/2+0.09); th.translate(0,1.32+t*0.046,0)
  addPart(mParts,th,ironHi)
 }
 // Cast-iron capstan hub & horizontal turning lever bar with ball weights!
 const hub=new T.CylinderGeometry(0.078,0.078,0.11,12)
 hub.translate(0,2.08,0)
 addPart(mParts,hub,ironCol)
 const lever=new T.CylinderGeometry(0.022,0.022,1.12,10)
 lever.rotateZ(PI/2); lever.rotateY(0.32); lever.translate(0,2.08,0)
 addPart(mParts,lever,ironHi)
 for(const s of [-1,1]){
  const ball=new T.SphereGeometry(0.044,10,8)
  ball.translate(s*0.55*cos(0.32),2.08,-s*0.55*sin(0.32))
  addPart(mParts,ball,ironCol)
 }
 // Twin riveted forged-iron hoops & clasp lugs binding the slatted apple crib.
 for(const hy of [0.89,1.21]){
  const hoop=new T.CylinderGeometry(0.398,0.398,0.044,24,1,true)
  hoop.translate(0,hy,0)
  addPart(mParts,hoop,ironCol)
  const clasp=new T.BoxGeometry(0.068,0.058,0.064)
  clasp.translate(0,hy,0.405)
  addPart(mParts,clasp,ironHi)
 }
 // Forged-iron barrel hoops around the oak catch tub.
 for(const hy of [0.12,0.40]){
  const rr=0.255+(0.285-0.255)*(hy/0.52)+0.005
  const band=new T.CylinderGeometry(rr,rr,0.038,20,1,true)
  band.translate(0,hy,0.86)
  addPart(mParts,band,ironCol)
 }
 // Galvanized-copper tasting mug resting on the press bed beside the cider jug.
 const mug=new T.CylinderGeometry(0.048,0.042,0.105,14)
 mug.translate(0.24,0.808,0.44)
 addPart(mParts,mug,tinCol)
 const mugH=new T.TorusGeometry(0.028,0.006,6,10,PI*1.3)
 mugH.rotateZ(-PI*0.65); mugH.translate(0.192,0.808,0.44)
 addPart(mParts,mugH,tinCol)
 // Glossy amber pressed apple cider pooling in the oak catch tub & trickling down the spout!
 const pool=new T.CircleGeometry(0.268,20)
 pool.rotateX(-PI/2); pool.translate(0,0.44,0.86)
 addPart(mParts,pool,ciderCol)
 const spoutRun=new T.BoxGeometry(0.11,0.018,0.38)
 spoutRun.rotateX(0.08); spoutRun.translate(0,0.728,0.65)
 addPart(mParts,spoutRun,ciderCol)
 const dripStream=new T.CylinderGeometry(0.014,0.018,0.28,8)
 dripStream.translate(0,0.57,0.855)
 addPart(mParts,dripStream,0xd88c28)

 // 3. Sculpted dimpled Fameuse crimson, russet-gold & green orchard apples (1 draw).
 const aParts=[]
 const appleCols=[0x9c221b,0xb52d22,0xc47e2a,0x8c231a,0x6e8532,0xa83a20]
 // Heap of apples visible through the upper slats of the oak crib!
 for(let i=0;i<14;i++){
  const ang=i*2.39996,rad=0.06+sqrt(i/14)*0.24
  addApplePart(aParts,cos(ang)*rad,1.295+(i%2)*0.028,sin(ang)*rad,0.048+(i%3)*0.005,appleCols[i%appleCols.length],0.25*(i%3-1),ang)
 }
 // Overflowing mound of sculpted apples inside the slatted orchard crate at (-0.96, 0.34)!
 for(let i=0;i<18;i++){
  const lx=((i*37)%100/100-0.5)*0.40
  const lz=((i*61)%100/100-0.5)*0.28
  const ly=0.38+(i>9?0.065:0.0)+((i%3)*0.016)
  const wx=-0.96+lx*cos(0.28)+lz*sin(0.28)
  const wz= 0.34-lx*sin(0.28)+lz*cos(0.28)
  addApplePart(aParts,wx,ly,wz,0.048+(i%3)*0.006,appleCols[(i+2)%appleCols.length],0.3*(i%3-1),i*0.9)
 }
 // Three crisp apples resting loose on the front-left press bed.
 addApplePart(aParts,-0.34,0.798,0.36,0.048,0xa6251d,0.18,0.4)
 addApplePart(aParts,-0.25,0.796,0.42,0.045,0xc4822c,-0.22,1.6)
 addApplePart(aParts,-0.39,0.794,0.26,0.044,0x6e8432,0.15,2.7)

 const woodGeo=mergeParts(wParts)
 const metalGeo=mergeParts(mParts)
 const appleGeo=mergeParts(aParts)
 disposables.push(woodGeo,metalGeo,appleGeo)

 const woodMesh=new T.Mesh(woodGeo,sharedTimberMaterial())
 woodMesh.castShadow=false; woodMesh.receiveShadow=true
 host.add(woodMesh)

 const metalMesh=new T.Mesh(metalGeo,sharedMetalMaterial())
 metalMesh.castShadow=false; metalMesh.receiveShadow=true
 host.add(metalMesh)

 const appleMesh=new T.Mesh(appleGeo,sharedAppleMaterial())
 appleMesh.castShadow=false; appleMesh.receiveShadow=true
 host.add(appleMesh)

 onKitClose(kit,()=>{
  host.removeFromParent()
  for(const d of disposables)d.dispose()
 })
}

// -- 4. Willow-Wattle Eel Creel & Stone Weir (stop-eel-weir) -----------------
// Low V-shaped wings of stacked Lake Nipissing granite river cobbles and woven
// willow-wattle weir hurdles channelling straight to a hand-woven tapered willow
// funnel eel creel basket with gleaming fresh pickerel inside & coiled twine.
// (3 draws total.)
export function eelWeirCreel(m,far,kit,pr){
 if(far||!kit){
  m.round('stone',0x7a746c,0,0.18,0,1.2,0.32,0.9,8)
  m.round('oak',0x9a7545,0,0.36,0.2,0.24,0.48,0.24,8)
  return
 }
 const host=new T.Group()
 host.name='Willow-wattle eel creel'
 host.position.set(m.x,m.y,m.z)
 // Open the V-shaped weir & conical creel mouth cleanly toward the camera at (-1.35, 2.05).
 host.rotation.y=0.65
 kit.root.add(host)

 const disposables=[]

 // 1. V-shaped stacked Nipissing granite creek-cobble fish weir arms & central landing slab (1 draw).
 const stones=[]
 // Broad flat wet granite weir-throat slab cradling the woven willow creel!
 stones.push({x:0.04,y:0.03,z:0.24,sx:0.78,sy:0.12,sz:0.62,ry:0.28,rx:0,rz:0})
 // Left and right converging V-weir boulder wings angling outward toward +Z and back toward -Z.
 for(const side of [-1,1]){
  for(let i=0;i<7;i++){
   const t=i/6
   const x=side*(0.42+t*1.22)
   const z=-0.56+t*1.12+(i%2)*0.08
   stones.push({
    x,y:0.11+(i%3)*0.04,z,
    sx:0.24+(i%3)*0.05,sy:0.18+(i%2)*0.04,sz:0.22+(i%2)*0.04,
    ry:i*1.1+side*0.4,rx:(i%2?0.05:-0.04),rz:0.03
   })
  }
 }
 // Flat dry flank cobble holding the braided twine coil on the left.
 stones.push({x:-0.66,y:0.06,z:0.66,sx:0.34,sy:0.12,sz:0.28,ry:0.55,rx:0,rz:0})
 const granite=makeGraniteInstanced(stones,{seed:677,detail:3,castShadow:false,name:'Eel weir cobbles'})
 const tc=new T.Color()
 for(let i=0;i<stones.length;i++){
  // Slightly darker wet shoreline sheen on the throat cobbles.
  tc.setHex(i<3?0xbeb8af:(i%2?0xd2cbc1:0xc6bfb4))
  granite.setColorAt(i,tc)
 }
 if(granite.instanceColor)granite.instanceColor.needsUpdate=true
 host.add(granite)

 // 2. Hand-woven tapered willow eel creel basket, woven willow-wattle weir hurdles & coiled twine (1 draw).
 const wParts=[]

 // Helper: authentic bottle-tapered eel creel profile radius r(u) for u in [0 (tail) .. 1 (mouth)].
 const creelR=u=>{
  if(u<0.15)return 0.065+u*0.72
  if(u<0.62)return 0.173+sin(((u-0.15)/0.47)*PI*0.75)*0.082
  return 0.232-(u-0.62)*0.11
 }
 const creelLen=0.98
 // Place the woven willow creel tilted slightly upward on the central flat rock so the conical funnel reads clearly!
 const creelMat=new T.Matrix4().compose(
  new T.Vector3(0.06,0.34,0.24),
  new T.Quaternion().setFromEuler(new T.Euler(-0.24,0.30,0.08)),
  new T.Vector3(1,1,1)
 )
 const pushCreel=(g,col)=>{g.applyMatrix4(creelMat);addPart(wParts,g,col)}

 // 16 curved longitudinal peeled-willow warp ribs running from tail plug to wide mouth hoop.
 for(let i=0;i<16;i++){
  const a=i*PI*2/16
  const pts=[]
  for(let k=0;k<=8;k++){
   const u=k/8
   const rr=creelR(u)
   pts.push(new T.Vector3(cos(a)*rr,sin(a)*rr,(u-0.5)*creelLen))
  }
  const curve=new T.CatmullRomCurve3(pts)
  pushCreel(new T.TubeGeometry(curve,12,0.0075,5,false),i%2?0xba8d50:0x9b703a)
 }
 // 12 concentric woven willow weft hoops encircling the creel (alternating golden-willow & dark osier!).
 for(let k=0;k<12;k++){
  const u=0.05+k*(0.93/11)
  const rr=creelR(u)+0.005
  const thick=(k===0||k===11)?0.015:0.0095
  const hoop=new T.TorusGeometry(rr,thick,6,20)
  hoop.translate(0,0,(u-0.5)*creelLen)
  pushCreel(hoop,k===11?0xc89d5e:(k%2?0xa67a42:0x7e582b))
 }
 // Recessed conical inward-pointing willow funnel throat (12 sharpened converging osier rods inside the mouth!).
 for(let i=0;i<12;i++){
  const a=i*PI*2/12
  const rOut=creelR(0.96)-0.008
  const rIn=0.058
  const p0=[cos(a)*rOut,sin(a)*rOut,0.47*creelLen]
  const p1=[cos(a)*rIn,sin(a)*rIn,0.16*creelLen]
  pushCreel(beamGeo(p0,p1,0.0065,0.0045,5),0xc29758)
 }
 // Inner throat ring binding the converging funnel tips.
 const throatRing=new T.TorusGeometry(0.062,0.007,5,14)
 throatRing.translate(0,0,0.16*creelLen)
 pushCreel(throatRing,0x7c572b)
 // Turned wooden tail plug tied cleanly into the narrow rear end of the creel!
 const plug=new T.CylinderGeometry(0.056,0.068,0.08,12)
 plug.rotateX(PI/2); plug.translate(0,0,-0.49*creelLen)
 pushCreel(plug,0x6e4e2e)
 // Arched bent-willow carrying handle strapped over the top belly of the creel!
 const hCurve=new T.CatmullRomCurve3([
  new T.Vector3(0,creelR(0.32),-0.18),
  new T.Vector3(0,creelR(0.50)+0.13,0.02),
  new T.Vector3(0,creelR(0.72),0.22)
 ])
 pushCreel(new T.TubeGeometry(hCurve,12,0.013,6,false),0x8f6634)

 // Two low woven willow-wattle weir wing hurdles flanking the stone V-weir!
 for(const side of [-1,1]){
  const pts=[]
  for(let k=0;k<4;k++){
   const t=k/3
   const sx=side*(0.62+t*1.02)
   const sz=-0.42+t*0.82
   pts.push([sx,sz])
   // Driven weathered cedar weir stake.
   addPart(wParts,beamGeo([sx,-0.08,sz],[sx+(side*0.03),0.78+(k%2)*0.08,sz],0.034,0.028,7),0x6c5945)
  }
  // 9 tight interwoven courses of golden-brown & dark osier willow rods forming real wattle hurdles!
  for(let row=0;row<9;row++){
   const ry=0.09+row*0.068
   const wPts=pts.map(([sx,sz],idx)=>new T.Vector3(sx+((idx+row)%2?0.026:-0.026)*side,ry,sz))
   const wCurve=new T.CatmullRomCurve3(wPts)
   addPart(wParts,new T.TubeGeometry(wCurve,16,0.016,5,false),row%2?0xa47a44:0x7d582d)
  }
 }
 // Dry coil of pale braided hemp fishing twine & wooden net-needle on the left flank cobble.
 for(let r=0;r<4;r++){
  const coil=new T.TorusGeometry(0.082-r*0.012,0.011,6,14)
  coil.rotateX(PI/2); coil.translate(-0.66,0.145+r*0.014,0.66)
  addPart(wParts,coil,0xd4be92)
 }
 const needle=new T.BoxGeometry(0.20,0.014,0.036)
 needle.rotateY(0.45); needle.translate(-0.64,0.205,0.66)
 addPart(wParts,needle,0x8b6239)

 // 3. Two gleaming wet sculpted pickerel inside the open willow creel & one beside it + binding wire (1 draw).
 const mParts=[]
 // Helper to tint sculpted fish to warm brassy olive-gold Lake Nipissing pickerel!
 const tintPickerel=g=>{
  const c=g.attributes.color
  for(let k=0;k<c.count;k++){
   c.setXYZ(k,min(1,c.getX(k)*1.08),min(1,c.getY(k)*1.02),c.getZ(k)*0.68)
  }
  return g
 }
 // Pickerel #1 & #2 glistening right inside the conical willow mouth of the creel!
 const fishTmp=[]
 addSculptedSmeltPart(fishTmp,{x:0.02,y:-0.09,z:0.06,yaw:0.22,pitch:-0.12,roll:0.35,scale:2.15,bend:0.024})
 addSculptedSmeltPart(fishTmp,{x:-0.06,y:-0.07,z:-0.08,yaw:-0.35,pitch:0.08,roll:-0.42,scale:1.95,bend:-0.020})
 for(const fg of fishTmp){
  fg.applyMatrix4(creelMat)
  mParts.push(tintPickerel(fg))
 }
 // Third fresh pickerel resting on the wet flat granite slab just beside the creel mouth!
 const shoreFish=[]
 addSculptedSmeltPart(shoreFish,{x:0.34,y:0.155,z:0.56,yaw:-0.62,pitch:0.04,roll:1.42,scale:2.15,bend:0.028})
 for(const fg of shoreFish)mParts.push(tintPickerel(fg))
 // Forged wire lashings binding the top willow wattle rods to the cedar weir stakes.
 for(const side of [-1,1]){
  for(const [sx,sz] of [[side*0.62,-0.42],[side*1.64,0.40]]){
   const wire=new T.TorusGeometry(0.036,0.006,5,10)
   wire.rotateX(PI/2); wire.translate(sx,0.64,sz)
   addPart(mParts,wire,0x575b60)
  }
 }

 const woodGeo=mergeParts(wParts)
 const metalGeo=mergeParts(mParts)
 disposables.push(woodGeo,metalGeo)

 const woodMesh=new T.Mesh(woodGeo,sharedTimberMaterial())
 woodMesh.castShadow=false; woodMesh.receiveShadow=true
 host.add(woodMesh)

 const metalMesh=new T.Mesh(metalGeo,sharedMetalMaterial())
 metalMesh.castShadow=false; metalMesh.receiveShadow=true
 host.add(metalMesh)

 onKitClose(kit,()=>{
  host.removeFromParent()
  granite.dispose()
  for(const d of disposables)d.dispose()
 })
}

// -- 5. Burnt-Ridge Blueberry Barren (blueberry-barren) ----------------------
// Sun-baked pink-grey Lake Nipissing granite barren ridge carpeted in raycasted
// 15-24 cm lowbush blueberry shrubs & round dusty-blue berry clusters, with two
// hand-woven splint-ash picking baskets brimming with ripe berries resting on
// the flat central granite picking slab. (3 draws total.)
export function blueberryBarrenLedge(m,far,kit,pr){
 if(far||!kit){
  m.round('stone',0x8a8179,0,0.22,0,1.65,0.45,1.45,8)
  return
 }
 const host=new T.Group()
 host.name='Blueberry barren ledge'
 host.position.set(m.x,m.y,m.z)
 host.rotation.y=0
 kit.root.add(host)

 const disposables=[]

 // 1. Sun-baked pink-grey Nipissing granite barren slabs + flat central picking rock (1 draw).
 const slabs=[
  // Flat central picking slab rising gently to y ~ 0.34 m where the two ash baskets sit!
  {x: 0.00,y: 0.02,z: 0.14,sx:1.22,sy:0.38,sz:1.06,ry:0.20,rx:0.00,rz:0.00},
  // Surrounding sun-baked shield-granite whaleback shoulders carpeted in lowbush berries.
  {x:-1.38,y: 0.14,z:-0.32,sx:1.25,sy:0.58,sz:1.12,ry:1.52,rx:-0.04,rz:0.06},
  {x: 1.42,y: 0.12,z:-0.28,sx:1.28,sy:0.56,sz:1.08,ry:2.80,rx:0.05,rz:-0.05},
  {x: 0.06,y: 0.24,z:-1.18,sx:1.48,sy:0.64,sz:1.02,ry:0.84,rx:0.06,rz:-0.02},
  {x:-0.98,y:-0.04,z: 0.96,sx:0.96,sy:0.34,sz:0.82,ry:3.90,rx:-0.03,rz:0.04},
  {x: 1.06,y:-0.05,z: 0.88,sx:0.92,sy:0.32,sz:0.80,ry:2.15,rx:0.03,rz:-0.03}
 ]
 const granite=makeGraniteInstanced(slabs,{seed:683,detail:3,castShadow:false,name:'Blueberry barren granite'})
 const pinkTints=[0xf2e4de,0xebdfd8,0xf4e6df,0xe6dcd6,0xeee1da,0xe9ded7]
 const tc=new T.Color()
 for(let i=0;i<slabs.length;i++){tc.setHex(pinkTints[i%pinkTints.length]);granite.setColorAt(i,tc)}
 if(granite.instanceColor)granite.instanceColor.needsUpdate=true
 host.add(granite)

 // Temporary collision meshes matching the granite slabs so every shrub & basket sits solidly on rock!
 const baseGeo=getGraniteGeo(683,3)
 const tempMeshes=slabs.map(o=>{
  const tm=new T.Mesh(baseGeo)
  tm.position.set(o.x,o.y,o.z)
  tm.rotation.set(o.rx||0,o.ry||0,o.rz||0)
  tm.scale.set(o.sx,o.sy,o.sz)
  tm.updateMatrixWorld(true)
  return tm
 })
 const ray=new T.Raycaster(),orig=new T.Vector3(),down=new T.Vector3(0,-1,0)
 function rockY(x,z){
  orig.set(x,3.5,z); ray.set(orig,down)
  const hits=ray.intersectObjects(tempMeshes,false)
  return hits.length?hits[0].point.y:null
 }

 // Compute exact rock surface elevations for the two woven splint-ash picking baskets!
 const b1x=-0.30,b1z=0.16,b1y=(rockY(b1x,b1z)??0.28)-0.015
 const b2x= 0.34,b2z=0.28,b2y=(rockY(b2x,b2z)??0.26)-0.015

 // 2. ONE merged vertex-colored mesh of 44 raycasted lowbush blueberry shrubs + 86 round dusty-blue
 //    berry clusters (both growing on the granite ridge AND brimming inside both ash baskets!) (1 draw).
 const bushBase=lowbushBlueberryGeo()
 const clusterBase=roundBerryClusterGeo()
 const floraParts=[]
 const mTmp=new T.Matrix4(),qTmp=new T.Quaternion(),eTmp=new T.Euler(),pTmp=new T.Vector3(),sTmp=new T.Vector3()
 let st=68341
 const R=()=>{st=(Math.imul(st,1664525)+1013904223)>>>0;return st/4294967296}
 const berryCols=[0x2c4276,0x37518b,0x253864,0x425e9a]

 function pushCluster(x,y,z,ry,sc,hex){
  const g=clusterBase.clone()
  pTmp.set(x,y,z); eTmp.set(0,ry,0); qTmp.setFromEuler(eTmp); sTmp.setScalar(sc)
  mTmp.compose(pTmp,qTmp,sTmp); g.applyMatrix4(mTmp)
  const cAttr=g.attributes.color
  tc.setHex(hex)
  for(let k=0;k<cAttr.count;k++){
   cAttr.setXYZ(k,cAttr.getX(k)*tc.r,cAttr.getY(k)*tc.g,cAttr.getZ(k)*tc.b)
  }
  floraParts.push(g)
 }

 for(let i=0;i<36;i++){
  const ang=i*2.39996+(R()-0.5)*0.20
  const rad=0.56+sqrt((i+0.5)/36)*1.92
  const bx=cos(ang)*rad,bz=sin(ang)*rad-0.12
  // Keep the central flat picking rock clear around the two ash baskets!
  if(Math.hypot(bx-b1x,bz-b1z)<0.42||Math.hypot(bx-b2x,bz-b2z)<0.40)continue
  const sy=rockY(bx,bz)
  if(sy===null||sy<0.04)continue
  const sc=0.90+R()*0.40
  const bg=bushBase.clone()
  pTmp.set(bx,sy-0.025,bz); eTmp.set(0,R()*PI*2,0); qTmp.setFromEuler(eTmp); sTmp.setScalar(sc)
  mTmp.compose(pTmp,qTmp,sTmp); bg.applyMatrix4(mTmp)
  floraParts.push(bg)
  // 1-2 plump round dusty-blue berry clusters tucked in each shrub's twigs!
  const nCl=1+(R()<0.45?1:0)
  for(let k=0;k<nCl;k++){
   const ca=R()*PI*2,cr=0.04+R()*0.10
   pushCluster(
    bx+cos(ca)*cr,
    sy+0.075*sc+R()*0.075*sc,
    bz+sin(ca)*cr,
    R()*PI*2,
    0.95+R()*0.38,
    berryCols[Math.floor(R()*berryCols.length)]
   )
  }
 }

 // Brimming rounded heaps of plump harvested wild blueberries inside BOTH woven splint-ash baskets!
 for(const [cx,cy,cz,radTop,hFill] of [[b1x,b1y,b1z,0.205,0.245],[b2x,b2y,b2z,0.180,0.215]]){
  // Deep recessed shadow backing tucked underneath the heaped round berry clusters so zero dark gaps show,
  // while every visible surface is plump individual round blueberries (never a flat blue disc!).
  const bed=new T.IcosahedronGeometry(radTop*0.92,1)
  bed.scale(1,0.22,1)
  bed.translate(cx,cy+hFill-0.038,cz)
  const bNon=bed.index?bed.toNonIndexed():bed
  if(bed.index)bed.dispose()
  const bp=bNon.attributes.position
  const bc=new Float32Array(bp.count*3)
  tc.setHex(0x16213d)
  for(let q=0;q<bp.count;q++){
   bc[q*3]=tc.r; bc[q*3+1]=tc.g; bc[q*3+2]=tc.b
  }
  bNon.setAttribute('color',new T.BufferAttribute(bc,3))
  if(!bNon.attributes.uv)bNon.setAttribute('uv',new T.BufferAttribute(new Float32Array(bp.count*2),2))
  floraParts.push(bNon)
  // Dense brimming heap of 24 overlapping round blueberry clusters crowning each ash basket!
  for(let k=0;k<24;k++){
   const a=k*2.39996
   const r=(k===0?0:0.022+sqrt(k/24)*(radTop-0.024))
   const domeY=cy+hFill+0.004+max(0,0.056*(1-(r/radTop)*(r/radTop)))
   pushCluster(
    cx+cos(a)*r,
    domeY,
    cz+sin(a)*r,
    a,
    1.28+(k%3)*0.16,
    berryCols[k%berryCols.length]
   )
  }
 }
 // A few spilled stray berry clusters resting right on the flat granite beside the baskets!
 pushCluster(b1x+0.25,b1y+0.02,b1z+0.24,0.4,1.0,0x2e457a)
 pushCluster(b2x-0.22,b2y+0.02,b2z+0.22,1.9,0.95,0x37518b)

 const floraGeo=mergeGeometries(floraParts,false)
 for(const p of floraParts)p.dispose()
 disposables.push(floraGeo)
 const floraMesh=new T.Mesh(floraGeo,sharedBlueberryClusterMaterial())
 floraMesh.name='Blueberry barren flora & berries'
 floraMesh.castShadow=false; floraMesh.receiveShadow=true
 host.add(floraMesh)

 // 3. Two hand-woven splint-ash picking baskets on the flat rock + charred fire-bleached cedar snag (1 draw).
 const wParts=[]
 function addAshBasket(cx,cy,cz,rBot,rTop,h,yaw){
  const bMat=new T.Matrix4().compose(
   new T.Vector3(cx,cy,cz),
   new T.Quaternion().setFromEuler(new T.Euler(0,yaw,0)),
   new T.Vector3(1,1,1)
  )
  const pushB=(g,col)=>{g.applyMatrix4(bMat);addPart(wParts,g,col)}
  // Solid inner basket floor.
  const bot=new T.CylinderGeometry(rBot*0.98,rBot*0.98,0.018,16)
  bot.translate(0,0.010,0)
  pushB(bot,0x8b6a42)
  // 7 overlapping horizontal woven splint-ash courses alternating warm blonde ash & golden-tan splints!
  const courses=7,ch=h/courses
  for(let k=0;k<courses;k++){
   const u0=k/courses,u1=(k+1)/courses
   const rb=rBot+(rTop-rBot)*u0,rt=rBot+(rTop-rBot)*u1
   const band=new T.CylinderGeometry(rt+(k%2?0.005:0),rb+(k%2?0.005:0),ch*0.92,20,1,true)
   band.translate(0,(u0+u1)*0.5*h,0)
   pushB(band,k%2?0xd4b47e:0xb8935c)
   const bandIn=new T.CylinderGeometry(rt-0.005,rb-0.005,ch*0.92,16,1,true)
   bandIn.scale(-1,1,1); bandIn.translate(0,(u0+u1)*0.5*h,0)
   pushB(bandIn,0x8a6a40)
  }
  // 12 vertical ash upright splint staves weaving up the exterior wall.
  for(let i=0;i<12;i++){
   const a=i*PI*2/12
   const p0=[cos(a)*(rBot+0.004),0.01,sin(a)*(rBot+0.004)]
   const p1=[cos(a)*(rTop+0.005),h,sin(a)*(rTop+0.005)]
   pushB(beamGeo(p0,p1,0.0085,0.0085,4,{square:true}),i%2?0xc7a36b:0xa6804b)
  }
  // Double-lashed thick split-ash rim hoop crowning the basket mouth!
  const rim=new T.TorusGeometry(rTop+0.004,0.016,7,22)
  rim.rotateX(PI/2); rim.translate(0,h,0)
  pushB(rim,0xcfa972)
  // Gracefully arched bent-ash carrying handle!
  const hCurve=new T.CatmullRomCurve3([
   new T.Vector3(-rTop,h-0.01,0),
   new T.Vector3(-rTop*0.84,h+0.19,0),
   new T.Vector3(0,h+0.25,0),
   new T.Vector3(rTop*0.84,h+0.19,0),
   new T.Vector3(rTop,h-0.01,0)
  ])
  pushB(new T.TubeGeometry(hCurve,18,0.013,6,false),0xc69f66)
 }

 // Basket 1 (larger main woven splint-ash berry basket, front-left of flat slab).
 addAshBasket(b1x,b1y,b1z,0.165,0.225,0.26,0.38)
 // Basket 2 (slightly smaller companion ash picking basket angled right beside it!).
 addAshBasket(b2x,b2y,b2z,0.145,0.198,0.23,-0.62)
 // Fire-silvered charred cedar snag root bleached by the old ridge burn on the rear granite flank!
 addPart(wParts,beamGeo([-1.15,0.22,-0.88],[-0.62,0.72,-1.12],0.068,0.036,8),0x6c655c)
 addPart(wParts,beamGeo([-0.82,0.48,-1.02],[-0.52,0.68,-0.82],0.032,0.014,6),0x453e37)

 const woodGeo=mergeParts(wParts)
 disposables.push(woodGeo)
 const woodMesh=new T.Mesh(woodGeo,sharedTimberMaterial())
 woodMesh.castShadow=false; woodMesh.receiveShadow=true
 host.add(woodMesh)

 onKitClose(kit,()=>{
  host.removeFromParent()
  granite.dispose()
  for(const d of disposables)d.dispose()
 })
}
