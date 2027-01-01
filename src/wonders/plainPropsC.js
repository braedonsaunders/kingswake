// Bespoke PBR props for Plain Batch 4 of the One-Metre Test upgrades (yearArt.js / stopArt.js standard).
// All materials & base textures are cached singletons in stopArt.js so each upgraded stop stays
// strictly within <= +3 draw calls and <= +0.1 ms, WebGL + WebGPU compatible.
import * as T from 'three'
import {
 addPart,mergeParts,beamGeo,onKitClose,
 sharedMetalMaterial,sharedTimberMaterial,
 makeGraniteInstanced
} from './stopArt.js'

const {PI,sin,cos,max,min}=Math

// -- 1. LAST SPRING Wager Biscuit Tin (portage-tube-4) ------------------------------
// Peeled white-pine pennant mast braced in a Nipissing granite cairn with a
// fluttering crimson-and-cream canvas wager pennant, and a tilted flat granite
// cap-slab sheltering the soldered dull-brass LAST SPRING biscuit copper, pewter finish
// plaque, sovereign gold coins & sealed spruce-cordial flasks. (3 draws total.)
export function wagerBiscuitTin(m,far,kit,pr){
 if(far||!kit){
  m.round('stone',0x807971,0,0.22,0,0.85,0.45,0.75,8)
  m.beam('oak',0x9a8262,[-0.16,0,-0.10],[-0.10,2.65,-0.08],0.055,0.032)
  return
 }
 const host=new T.Group()
 host.name='LAST SPRING wager biscuit copper'
 host.position.set(m.x,m.y,m.z)
 host.rotation.y=0
 kit.root.add(host)

 const disposables=[]

 // 1. Nipissing granite cairn bracing the pine mast + tilted flat cap-slab sheltering the copper (1 draw).
 const stones=[
  // Mast-foot cairn boulders.
  {x:-0.36,y:0.16,z:-0.26,sx:0.38,sy:0.28,sz:0.34,ry:0.42,rx:0.05,rz:-0.04},
  {x: 0.12,y:0.15,z:-0.38,sx:0.42,sy:0.26,sz:0.36,ry:1.85,rx:-0.04,rz:0.06},
  {x:-0.52,y:0.12,z: 0.14,sx:0.34,sy:0.22,sz:0.32,ry:2.70,rx:0.03,rz:0.04},
  {x: 0.44,y:0.14,z:-0.06,sx:0.36,sy:0.24,sz:0.34,ry:0.95,rx:-0.05,rz:-0.03},
  // Raised flat granite plinth slab & cheek-stones holding the brass copper cleanly above the ferns!
  {x: 0.06,y:0.18,z: 0.58,sx:0.76,sy:0.24,sz:0.62,ry:0.12,rx:0.00,rz:0.00},
  {x:-0.42,y:0.32,z: 0.34,sx:0.28,sy:0.28,sz:0.32,ry:1.15,rx:0.02,rz:0.04},
  {x: 0.48,y:0.30,z: 0.30,sx:0.28,sy:0.26,sz:0.30,ry:2.35,rx:-0.03,rz:-0.02},
  // Tilted flat granite cap-slab propped back behind the open soldered brass biscuit copper!
  {x: 0.04,y:0.52,z: 0.08,sx:0.68,sy:0.14,sz:0.44,ry:0.08,rx:0.42,rz:-0.03}
 ]
 const granite=makeGraniteInstanced(stones,{seed:701,detail:3,castShadow:false,name:'Wager islet granite'})
 const tc=new T.Color()
 for(let i=0;i<stones.length;i++){
  tc.setHex(i===7?0xe4dcd2:(i%2?0xd8d0c7:0xcdc4ba))
  granite.setColorAt(i,tc)
 }
 if(granite.instanceColor)granite.instanceColor.needsUpdate=true
 host.add(granite)

 // 2. Peeled white-pine pennant mast, waving crimson-and-cream canvas wager pennant, halyard & pemmican wrap (1 draw).
 const wParts=[]
 const damp=(_,py)=>0.76+0.24*min(1,max(0,py/0.55))
 // Slightly wind-leaning peeled white-pine mast (h = 2.60 m).
 addPart(wParts,beamGeo([-0.18,-0.08,-0.12],[-0.12,2.52,-0.08],0.064,0.034,10),0xb4966e,damp)
 // Turned pine finial ball & cross-pin atop the mast.
 const fin=new T.SphereGeometry(0.056,10,8)
 fin.translate(-0.12,2.55,-0.08)
 addPart(wParts,fin,0xc6a97e)
 // Wooden halyard belaying cleat pegged at chest height + coiled hemp halyard line.
 const cleat=new T.BoxGeometry(0.036,0.16,0.048)
 cleat.translate(-0.16,1.18,-0.04)
 addPart(wParts,cleat,0x7d6040)
 addPart(wParts,beamGeo([-0.16,1.22,-0.04],[-0.13,2.38,-0.04],0.007,0.007,6),0xcbb892)
 // Smooth continuous waving canvas wager pennant (single sculpted cloth banner, zero segment steps!)
 const pGeo=new T.BoxGeometry(0.94,0.34,0.012,18,6,1)
 const pp=pGeo.attributes.position
 for(let k=0;k<pp.count;k++){
  const x0=pp.getX(k)+0.47,y0=pp.getY(k),z0=pp.getZ(k)
  const u=x0/0.94
  const taper=1-0.58*u
  const wave=sin(u*PI*2.4)*0.065*u
  const droop=-0.04*u*u
  pp.setXYZ(k,-0.12+x0,1.90+y0*taper+droop,-0.06+z0+wave)
 }
 pGeo.computeVertexNormals()
 const pNon=pGeo.index?pGeo.toNonIndexed():pGeo
 if(pGeo.index)pGeo.dispose()
 const pPos=pNon.attributes.position
 const pCols=new Float32Array(pPos.count*3)
 const cRed=new T.Color(0x982f24),cCream=new T.Color(0xe4d7ba),cHem=new T.Color(0x7d251b)
 for(let k=0;k<pPos.count;k++){
  const u=(pPos.getX(k)+0.12)/0.94
  const v=pPos.getY(k)-1.90
  const cc=(Math.abs(v)<0.045*(1-0.45*u)&&u>0.08&&u<0.86)?cCream:(u<0.07?cHem:cRed)
  pCols[k*3]=cc.r; pCols[k*3+1]=cc.g; pCols[k*3+2]=cc.b
 }
 pNon.setAttribute('color',new T.BufferAttribute(pCols,3))
 wParts.push(pNon)
 // Horizontal wooden pennant staff cleat lacing the banner to the mast.
 addPart(wParts,beamGeo([-0.15,2.06,-0.08],[0.18,2.06,-0.06],0.014,0.011,7),0x7e6243)
 // Waxed trail-pemmican cloth parcel resting beside the biscuit copper + weathered broken canoe paddle stub.
 const parc=new T.BoxGeometry(0.14,0.055,0.095)
 parc.rotateY(0.42); parc.translate(-0.28,0.40,0.74)
 addPart(wParts,parc,0xcab58c)
 addPart(wParts,beamGeo([-0.58,0.04,0.22],[-0.34,1.02,-0.16],0.017,0.015,8),0x98744a)
 const blade=new T.BoxGeometry(0.12,0.34,0.018)
 blade.rotateX(-0.34); blade.rotateZ(-0.24); blade.translate(-0.54,0.22,0.16)
 addPart(wParts,blade,0xa68052)

 // 3. Soldered dull-brass LAST SPRING biscuit copper (propped open!), pewter finish plaque, gold sovereigns & cordial flasks (1 draw).
 const mParts=[]
 const brass=0xb69244,brassHi=0xcda958,solder=0xb5bdc3,pewter=0x9ba4ac,gold=0xdeb03c
 const tinMat=new T.Matrix4().compose(
  new T.Vector3(0.04,0.38,0.68),
  new T.Quaternion().setFromEuler(new T.Euler(0.06,0.24,0)),
  new T.Vector3(1,1,1)
 )
 const pushT=(g,col)=>{g.applyMatrix4(tinMat);addPart(mParts,g,col)}
 // Rectangular soldered sheet-brass biscuit box (0.34 x 0.16 x 0.24 m), hollow interior!
 const tW=0.34,tH=0.155,tD=0.24,tT=0.012
 const bot=new T.BoxGeometry(tW,tT,tD); bot.translate(0,tT*0.5,0); pushT(bot,brass)
 for(const s of [-1,1]){
  const wallZ=new T.BoxGeometry(tW,tH,tT); wallZ.translate(0,tH*0.5,s*(tD*0.5-tT*0.5)); pushT(wallZ,brass)
  const wallX=new T.BoxGeometry(tT,tH,tD); wallX.translate(s*(tW*0.5-tT*0.5),tH*0.5,0); pushT(wallX,brass)
  // Bright silver-lead vertical soldered corner seams!
  for(const sz of [-1,1]){
   const seam=new T.BoxGeometry(0.016,tH+0.004,0.016)
   seam.translate(s*(tW*0.5-0.002),tH*0.5,sz*(tD*0.5-0.002))
   pushT(seam,solder)
  }
 }
 // Twin front brass toggle hasps & centre padlock staple.
 for(const hx of [-0.095,0.095]){
  const hasp=new T.BoxGeometry(0.028,0.068,0.014)
  hasp.translate(hx,tH-0.04,tD*0.5+0.008)
  pushT(hasp,brassHi)
 }
 // Hinged brass lid propped half-open backward so the pewter plaque & sovereign gold shine out!
 const lidPivot=new T.Matrix4().compose(
  new T.Vector3(0,tH,-tD*0.5),
  new T.Quaternion().setFromEuler(new T.Euler(-0.78,0,0)),
  new T.Vector3(1,1,1)
 )
 const lidTop=new T.BoxGeometry(tW+0.012,0.018,tD+0.012)
 lidTop.translate(0,0.01,tD*0.5); lidTop.applyMatrix4(lidPivot); pushT(lidTop,brassHi)
 const lidRim=new T.BoxGeometry(tW+0.014,0.024,0.014)
 lidRim.translate(0,-0.004,tD+0.002); lidRim.applyMatrix4(lidPivot); pushT(lidRim,solder)
 // Embossed pewter finish plaque ("FASTEST PADDLE ON WEST ARM, LAST SPRING") angled inside the open copper!
 const plaque=new T.BoxGeometry(0.18,0.012,0.11)
 plaque.rotateX(0.32); plaque.translate(-0.04,0.085,-0.01)
 pushT(plaque,pewter)
 // Two glinting stacks of sovereign gold coins nestled beside the pewter plaque!
 for(let c=0;c<12;c++){
  const coin=new T.CylinderGeometry(0.018,0.018,0.006,12)
  const sx=0.075+(c%3)*0.032,sz=-0.035+((c*3)%5)*0.018
  coin.translate(sx,0.018+Math.floor(c/3)*0.007,sz)
  pushT(coin,gold)
 }
 // Two sealed spruce-cordial flasks standing on the raised granite plinth right beside the biscuit copper!
 for(const [fx,fz,col] of [[0.34,0.74,0x3c5840],[0.44,0.66,0x496649]]){
  const fl=new T.CylinderGeometry(0.034,0.038,0.16,12)
  fl.translate(fx,0.455,fz)
  addPart(mParts,fl,col)
  const nk=new T.CylinderGeometry(0.014,0.024,0.052,10)
  nk.translate(fx,0.558,fz)
  addPart(mParts,nk,col)
  const seal=new T.CylinderGeometry(0.016,0.016,0.018,10)
  seal.translate(fx,0.588,fz)
  addPart(mParts,seal,brassHi)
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

// -- 2. Echo Amphitheatre Stone Seat & Tin Megaphone (echo-amphitheatre) -----
// Curved natural pale West Arm Nipissing granite theatre seat & acoustic rock
// arc, crowned with a large riveted galvanized-copper & brass-rimmed riverman's
// speaking-horn, corked clear spirit bottle, and six bright coins. (3 draws total.)
export function echoMegaphoneSeat(m,far,kit,pr){
 if(far||!kit){
  m.round('stone',0x968f86,0,0.34,0,1.45,0.58,0.95,8)
  return
 }
 const host=new T.Group()
 host.name='Echo amphitheatre seat'
 host.position.set(m.x,m.y,m.z)
 // Face cleanly toward the prompt camera at (1.15, 2.80) from (0, 1.0).
 host.rotation.y=0.55
 kit.root.add(host)

 const disposables=[]

 // 1. Curved natural theatre of pale West Arm granite slabs & flat central stone seat (1 draw).
 const stones=[
  // Flat central stone seat slab (top at y ~ 0.48 m) resting on two solid granite bolsters!
  {x: 0.00,y:0.35,z: 0.04,sx:0.98,sy:0.19,sz:0.48,ry:0.06,rx:0.00,rz:0.00},
  {x:-0.58,y:0.14,z: 0.02,sx:0.36,sy:0.24,sz:0.38,ry:1.25,rx:0.02,rz:0.03},
  {x: 0.58,y:0.14,z: 0.02,sx:0.36,sy:0.24,sz:0.38,ry:2.45,rx:-0.02,rz:-0.02},
  // Curving semicircular pale West Arm granite acoustic amphitheatre wall behind the seat!
  {x:-1.18,y:0.34,z:-0.28,sx:0.56,sy:0.48,sz:0.48,ry:0.48,rx:0.04,rz:-0.04},
  {x:-0.66,y:0.54,z:-0.78,sx:0.64,sy:0.66,sz:0.54,ry:1.62,rx:-0.03,rz:0.03},
  {x: 0.04,y:0.64,z:-0.96,sx:0.72,sy:0.76,sz:0.56,ry:2.90,rx:0.03,rz:-0.02},
  {x: 0.72,y:0.52,z:-0.74,sx:0.62,sy:0.64,sz:0.52,ry:0.85,rx:-0.04,rz:0.04},
  {x: 1.22,y:0.32,z:-0.22,sx:0.54,sy:0.44,sz:0.46,ry:2.10,rx:0.03,rz:-0.03}
 ]
 const granite=makeGraniteInstanced(stones,{seed:719,detail:3,castShadow:false,name:'Echo amphitheatre granite'})
 const tc=new T.Color()
 // Pale sun-bleached West Arm granite tones!
 for(let i=0;i<stones.length;i++){
  tc.setHex(i<3?0xe8e2d9:(i%2?0xded8ce:0xe5dfd6))
  granite.setColorAt(i,tc)
 }
 if(granite.instanceColor)granite.instanceColor.needsUpdate=true
 host.add(granite)

 // 2. Riveted galvanized-copper & brass-rimmed speaking-horn megaphone, spirit bottle & 6 bright coins (1 draw).
 const mParts=[]
 const copper=0xb4bcc2,tinDark=0x565e65,brass=0xb89649,gold=0xdfb23d
 // Place the flared copper megaphone resting prominently across the flat stone seat angled toward viewer!
 const hMat=new T.Matrix4().compose(
  new T.Vector3(-0.08,0.745,0.06),
  new T.Quaternion().setFromEuler(new T.Euler(0.08,0.42,-0.06)),
  new T.Vector3(1,1,1)
 )
 const pushH=(g,col)=>{g.applyMatrix4(hMat);addPart(mParts,g,col)}
 // Outer flared conical galvanized-copper speaking horn (mouthpiece at -Z, wide bell facing +Z toward viewer!).
 const hornLen=0.68,rBack=0.034,rBell=0.175
 const coneOut=new T.CylinderGeometry(rBell,rBack,hornLen,24,1,true)
 coneOut.rotateX(PI/2)
 pushH(coneOut,copper)
 // Dark shaded hollow interior wall of the speaking horn so you look right into the cone!
 const coneIn=new T.CylinderGeometry(rBell-0.005,rBack-0.004,hornLen-0.006,20,1,true)
 coneIn.rotateX(PI/2); coneIn.scale(-1,1,1)
 pushH(coneIn,tinDark)
 // Rolled dull-brass bell rim torus + turned brass mouthpiece lip + mid-cone reinforcing bead!
 const bellRim=new T.TorusGeometry(rBell,0.011,8,24)
 bellRim.translate(0,0,hornLen*0.5)
 pushH(bellRim,brass)
 const mouthLip=new T.TorusGeometry(rBack+0.005,0.008,7,14)
 mouthLip.translate(0,0,-hornLen*0.5)
 pushH(mouthLip,brass)
 const midBead=new T.TorusGeometry((rBack+rBell)*0.52,0.007,6,20)
 midBead.translate(0,0,0.02)
 pushH(midBead,0x8d959b)
 // Row of raised copper rivets along the top lap seam of the cone!
 for(let k=0;k<7;k++){
  const u=0.12+k*0.12
  const rr=rBack+(rBell-rBack)*u+0.004
  const riv=new T.SphereGeometry(0.0075,6,5)
  riv.translate(0,rr,(u-0.5)*hornLen)
  pushH(riv,0xced6dc)
 }
 // Forged curved metal strap carrying handle riveted along the top of the megaphone!
 const hCurve=new T.CatmullRomCurve3([
  new T.Vector3(0,rBack+(rBell-rBack)*0.22,-0.18),
  new T.Vector3(0,rBack+(rBell-rBack)*0.40+0.075,-0.04),
  new T.Vector3(0,rBack+(rBell-rBack)*0.56, 0.08)
 ])
 pushH(new T.TubeGeometry(hCurve,12,0.009,6,false),0x4f4b48)

 // Small clear-glass rivermen's spirit bottle resting beside the megaphone on the flat stone seat!
 const bx=0.42,by=0.535,bz=-0.02
 const botProf=[
  new T.Vector2(0.002,0.000),
  new T.Vector2(0.044,0.000),
  new T.Vector2(0.046,0.125),
  new T.Vector2(0.020,0.175),
  new T.Vector2(0.017,0.235),
  new T.Vector2(0.021,0.245),
  new T.Vector2(0.015,0.248)
 ]
 const bottle=new T.LatheGeometry(botProf,16)
 bottle.translate(bx,by,bz)
 addPart(mParts,bottle,0xc4d3d8)
 // Six bright riverman gold coins scattered cleanly on the flat granite seat beside the bottle!
 for(const [cx,cz,cy] of [
  [0.24,0.18,0.004],[0.275,0.15,0.004],[0.255,0.165,0.011],
  [0.32,0.21,0.004],[0.35,0.14,0.004],[0.295,0.09,0.004]
 ]){
  const coin=new T.CylinderGeometry(0.017,0.017,0.005,12)
  coin.translate(cx,by+cy,cz)
  addPart(mParts,coin,gold)
 }

 // 3. Cork stopper, weathered cedar acoustic seat plank & coiled riverman's rope beside the stone (1 draw).
 const wParts=[]
 const cork=new T.CylinderGeometry(0.014,0.012,0.032,10)
 cork.translate(bx,by+0.256,bz)
 addPart(wParts,cork,0xb68a58)
 // Weathered driftwood footrest log set along the base of the stone seat + coiled hemp rope!
 addPart(wParts,beamGeo([-0.68,0.07,0.48],[0.64,0.07,0.44],0.068,0.062,10),0x8f8578)
 for(let r=0;r<4;r++){
  const rope=new T.TorusGeometry(0.11-r*0.016,0.013,6,14)
  rope.rotateX(PI/2); rope.translate(0.76,0.04+r*0.018,0.38)
  addPart(wParts,rope,0xc8b288)
 }

 const metalGeo=mergeParts(mParts)
 const woodGeo=mergeParts(wParts)
 disposables.push(metalGeo,woodGeo)

 const metalMesh=new T.Mesh(metalGeo,sharedMetalMaterial())
 metalMesh.castShadow=false; metalMesh.receiveShadow=true
 host.add(metalMesh)

 const woodMesh=new T.Mesh(woodGeo,sharedTimberMaterial())
 woodMesh.castShadow=false; woodMesh.receiveShadow=true
 host.add(woodMesh)

 onKitClose(kit,()=>{
  host.removeFromParent()
  granite.dispose()
  for(const d of disposables)d.dispose()
 })
}

// -- 3. Heron Granite Shelf Bench (heron-granite-shelf) ----------------------
// Broad low sun-warmed bare Nipissing granite shore shelf supporting a
// hand-pegged weathered cedar bench facing the West Bay heron shallows,
// a pair of carved ash skiff oars leaning across the bench end, and a waxed
// galvanized-copper tackle box + tallow grease copper tucked under the oar blade.
// (3 draws total.)
export function heronShelfBench(m,far,kit,pr){
 if(far||!kit){
  m.round('stone',0x928a80,0,0.10,0,1.5,0.22,1.1,8)
  m.box('oak',0x837563,0,0.48,0,1.52,0.12,0.44)
  return
 }
 const host=new T.Group()
 host.name='Heron granite shelf bench'
 host.position.set(m.x,m.y,m.z)
 host.rotation.y=m.a||0
 kit.root.add(host)

 const disposables=[]

 // 1. Broad sun-warmed bare Nipissing granite shore shelf rising cleanly above the shore flora (1 draw).
 const slabs=[
  {x: 0.00,y: 0.14,z: 0.00,sx:1.72,sy:0.30,sz:1.28,ry:0.12,rx:0.00,rz:0.00},
  {x: 1.28,y: 0.10,z: 0.30,sx:1.16,sy:0.28,sz:0.96,ry:1.45,rx:-0.02,rz:0.02},
  {x:-1.22,y: 0.12,z:-0.18,sx:1.10,sy:0.28,sz:0.92,ry:2.60,rx:0.02,rz:-0.02},
  {x: 0.34,y: 0.08,z: 0.98,sx:1.30,sy:0.24,sz:0.86,ry:0.78,rx:0.02,rz:0.00},
  {x:-0.24,y: 0.10,z:-0.88,sx:1.22,sy:0.24,sz:0.84,ry:3.40,rx:-0.01,rz:0.01}
 ]
 const granite=makeGraniteInstanced(slabs,{seed:727,detail:3,castShadow:false,name:'Heron granite shelf'})
 const tc=new T.Color()
 for(let i=0;i<slabs.length;i++){
  tc.setHex(i%2?0xe5ddd4:0xdcd4ca)
  granite.setColorAt(i,tc)
 }
 if(granite.instanceColor)granite.instanceColor.needsUpdate=true
 host.add(granite)

 // 2. Weathered driftwood-cedar shore bench (seat at y=0.54 m for sit doing!) & pair of carved ash skiff oars (1 draw).
 const wParts=[]
 const damp=(_,py)=>0.80+0.20*min(1,max(0,(py-0.14)/0.40))
 // Twin notched sun-silvered cedar block legs grounded solidly into the granite shelf.
 for(const sx of [-0.56,0.56]){
  const leg=new T.BoxGeometry(0.14,0.38,0.42)
  leg.translate(sx,0.32,0)
  addPart(wParts,leg,0x6e5f4f,damp)
  const foot=new T.BoxGeometry(0.18,0.08,0.48)
  foot.translate(sx,0.17,0)
  addPart(wParts,foot,0x5f5244)
 }
 // Horizontal cedar stretcher beam wedged through both legs.
 const stretch=new T.BoxGeometry(1.36,0.075,0.085)
 stretch.translate(0,0.28,0)
 addPart(wParts,stretch,0x6b5c4b)
 // Two wide weathered sun-silvered cedar seat planks (y = 0.54 m, matching heron-seat y=.58!).
 for(const [sz,col] of [[-0.115,0x968978],[0.115,0x8d806f]]){
  const plank=new T.BoxGeometry(1.62,0.064,0.215)
  plank.translate(0,0.535,sz)
  addPart(wParts,plank,col)
 }
 // Low sun-bleached cedar backrest rail behind the seat (-Z side) so open West Bay & skiff stay in clear view!
 for(const sx of [-0.58,0.58]){
  const post=new T.BoxGeometry(0.068,0.34,0.068)
  post.rotateX(-0.14); post.translate(sx,0.68,-0.22)
  addPart(wParts,post,0x736453)
 }
 const rail=new T.BoxGeometry(1.56,0.11,0.044)
 rail.rotateX(-0.14); rail.translate(0,0.77,-0.25)
 addPart(wParts,rail,0x958776)

 // Pair of carved ash skiff oars leaning diagonally across the right bench end (blade hovering over tackle copper!).
 function addOar(p0,p1,bladeYaw){
  addPart(wParts,beamGeo(p0,p1,0.022,0.017,8),0xc8ab7e)
  // Leather oarlock collar wrap halfway up the loom.
  const mx=p0[0]*0.38+p1[0]*0.62,my=p0[1]*0.38+p1[1]*0.62,mz=p0[2]*0.38+p1[2]*0.62
  const collar=new T.CylinderGeometry(0.026,0.026,0.12,10)
  collar.rotateZ(0.85); collar.translate(mx,my,mz)
  addPart(wParts,collar,0x5a3e28)
  // Tapered feathered ash oar blade at the p0 end!
  const blade=new T.BoxGeometry(0.135,0.52,0.018)
  blade.rotateX(0.42); blade.rotateY(bladeYaw); blade.rotateZ(0.82)
  blade.translate(p0[0]+0.12,p0[1]+0.12,p0[2]+0.04)
  addPart(wParts,blade,0xd4b98d)
 }
 addOar([0.62,0.28,-0.44],[-0.28,0.88,0.34],0.25)
 addOar([0.84,0.25,-0.24],[ 0.08,0.84,0.44],-0.18)

 // 3. Waxed galvanized-copper tackle box tucked under the oar blade, brass tallow copper & granite mooring ring (1 draw).
 const mParts=[]
 const copper=0xa8b1b8,tinHi=0xc0c8ce,brass=0xb89649,iron=0x3b3d40
 const tx=0.58,ty=0.39,tz=-0.42
 const tMat=new T.Matrix4().compose(
  new T.Vector3(tx,ty,tz),
  new T.Quaternion().setFromEuler(new T.Euler(0,-0.32,0)),
  new T.Vector3(1,1,1)
 )
 const pushTk=(g,col)=>{g.applyMatrix4(tMat);addPart(mParts,g,col)}
 // Rectangular hinged waxed-copper tackle box (0.28 x 0.13 x 0.16 m) with rolled lid, brass clasp & wire handle!
 const box=new T.BoxGeometry(0.28,0.115,0.16)
 box.translate(0,0.058,0); pushTk(box,copper)
 const lid=new T.BoxGeometry(0.29,0.026,0.17)
 lid.translate(0,0.122,0); pushTk(lid,tinHi)
 const clasp=new T.BoxGeometry(0.036,0.042,0.014)
 clasp.translate(0,0.105,-0.084); pushTk(clasp,brass)
 const handle=new T.TorusGeometry(0.046,0.006,6,12,PI)
 handle.translate(0,0.135,0); pushTk(handle,iron)
 // Round dull-brass waterproofing tallow-grease copper sitting right beside the tackle box!
 const grease=new T.CylinderGeometry(0.056,0.056,0.046,16)
 grease.translate(0.30,ty+0.023,-0.52)
 addPart(mParts,grease,brass)
 // Leaded forged-iron skiff mooring eye-bolt & ring anchored into the bare granite shelf at the water edge!
 const pin=new T.CylinderGeometry(0.018,0.022,0.08,8)
 pin.translate(-0.78,0.38,0.44)
 addPart(mParts,pin,iron)
 const ring=new T.TorusGeometry(0.064,0.013,7,16)
 ring.rotateX(1.18); ring.translate(-0.78,0.41,0.49)
 addPart(mParts,ring,0x525559)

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

// -- 4. First Tin-Can Milepost (stop-can-one) --------------------------------
// Leaning shaggy white-cedar milepost braced in granite stones beside the road
// with a pegged cross-arm hanging three dented nail-punched biscuit tins by
// twisted baling wire like a trapper's wind-chime, plus a blazed notch holding
// two copper nails & a waxed pemmican pouch. (3 draws total.)
export function tinCanMilepost(m,far,kit,pr){
 if(far||!kit){
  m.beam('bark',0x6c5a47,[0,0,0],[0.16,2.15,0],0.095,0.072)
  m.beam('oak',0x78624c,[-0.35,1.82,0],[0.55,1.86,0],0.036,0.032)
  return
 }
 const host=new T.Group()
 host.name='First copper-can milepost'
 host.position.set(m.x,m.y,m.z)
 // Face the hanging biscuit tins straight toward the camera at (-0.30, 3.25) from (-2.0, 2.0).
 host.rotation.y=0.94
 kit.root.add(host)

 const disposables=[]

 // 1. Collar of 5 Nipissing granite road stones wedging the leaning cedar post (1 draw).
 const stones=[]
 for(let i=0;i<5;i++){
  const a=i*PI*2/5+0.35
  stones.push({
   x:cos(a)*0.28,y:0.10+(i%2)*0.03,z:sin(a)*0.26,
   sx:0.24+(i%3)*0.04,sy:0.18,sz:0.22,
   ry:a+0.6,rx:(i%2?0.05:-0.04),rz:0.03
  })
 }
 const granite=makeGraniteInstanced(stones,{seed:733,detail:3,castShadow:false,name:'Milepost collar stones'})
 host.add(granite)

 // 2. Leaning shaggy white-cedar post, pegged cross-arm, diagonal knee-brace, blazed notch & pemmican pouch (1 draw).
 const wParts=[]
 const damp=(_,py)=>0.74+0.26*min(1,max(0,py/0.60))
 // Leaning rough-barked white-cedar post (tilted ~7 deg right for authentic roadside sag!).
 addPart(wParts,beamGeo([0,-0.12,0],[0.24,2.12,0.04],0.105,0.078,10),0x6c5947,damp)
 // Axe-blazed pale heartwood notch cut cleanly into the front face at chest height!
 const blaze=new T.BoxGeometry(0.11,0.34,0.036)
 blaze.rotateZ(-0.11); blaze.translate(0.11,1.12,0.088)
 addPart(wParts,blaze,0xc8a97c)
 // Tied waxed pemmican pouch tucked behind a loose strip of cedar bark!
 const pouch=new T.SphereGeometry(0.056,10,8)
 pouch.scale(0.85,1.25,0.68); pouch.translate(0.22,1.02,0.04)
 addPart(wParts,pouch,0xb08b5a)
 // Pegged cedar cross-arm reaching out horizontally at y = 1.78 m to hang the three biscuit tins!
 addPart(wParts,beamGeo([-0.34,1.76,0.03],[0.76,1.82,0.04],0.042,0.034,8),0x7c6751)
 // Diagonal cedar knee-brace supporting the hanging cross-arm.
 addPart(wParts,beamGeo([0.16,1.34,0.03],[0.48,1.79,0.04],0.028,0.024,7),0x705d49)
 // Carved weathered wooden trail arrow pegged at the top of the post pointing southeast!
 const arrow=new T.BoxGeometry(0.42,0.095,0.026)
 arrow.translate(0.28,1.98,0.08)
 addPart(wParts,arrow,0x8f7658)
 const aTip=new T.CylinderGeometry(0.004,0.072,0.11,3)
 aTip.rotateZ(-PI/2); aTip.scale(1,1,0.35); aTip.translate(0.54,1.98,0.08)
 addPart(wParts,aTip,0x8f7658)

 // 3. Three dented nail-punched tinplate biscuit tins dangling on baling wire + two copper nails (1 draw).
 const mParts=[]
 const tin1=0xaab2b8,tin2=0xb9c1c7,tinBrass=0xb89c62,wireCol=0x4a4e53,copper=0xc97442

 // Helper: twisted baling wire suspension cord from cross-arm down to a hanging copper!
 const hangWire=(x0,y0,x1,y1,z)=>{
  addPart(mParts,beamGeo([x0,y0,z],[x1,y1,z],0.005,0.005,5),wireCol)
  const loop=new T.TorusGeometry(0.042,0.006,5,10)
  loop.rotateY(PI/2); loop.translate(x0,y0,z)
  addPart(mParts,loop,wireCol)
 }

 // Tin #1 (left of post, x = -0.22, y = 1.38): square weathered biscuit copper canted slightly in the breeze!
 hangWire(-0.22,1.77,-0.22,1.49,0.04)
 const sqTin=new T.BoxGeometry(0.16,0.20,0.12)
 sqTin.rotateY(0.32); sqTin.rotateZ(0.07); sqTin.translate(-0.22,1.38,0.04)
 addPart(mParts,sqTin,tin1)
 const sqRim=new T.BoxGeometry(0.17,0.022,0.13)
 sqRim.rotateY(0.32); sqRim.rotateZ(0.07); sqRim.translate(-0.21,1.48,0.04)
 addPart(mParts,sqRim,0xc4ccd1)

 // Tin #2 (center-right, lowest hero clue copper! x = 0.34, y = 1.12): flat-hung round biscuit copper face showing
 // crisp nail-punched dot-letters & a punched directional arrow right toward the viewer!
 hangWire(0.34,1.80,0.34,1.28,0.05)
 const roundTin=new T.CylinderGeometry(0.155,0.155,0.068,22)
 roundTin.rotateX(PI/2); roundTin.rotateY(-0.08); roundTin.translate(0.34,1.12,0.05)
 addPart(mParts,roundTin,tin2)
 const roundLip=new T.TorusGeometry(0.156,0.009,7,22)
 roundLip.rotateY(-0.08); roundLip.translate(0.34,1.12,0.084)
 addPart(mParts,roundLip,0xd0d7dc)
 // Nail-punched dot trail-blaze arrow & clue letters embossed across the front face of the lowest copper!
 const punchPts=[
  // Horizontal arrow shaft
  [-0.08,0.00],[-0.05,0.00],[-0.02,0.00],[0.01,0.00],[0.04,0.00],[0.07,0.00],
  // Arrow head pointing right (southeast)
  [0.04,0.032],[0.04,-0.032],[0.06,0.018],[0.06,-0.018],[0.09,0.00],
  // Punched "I" / "SE" clue dots above & below arrow
  [-0.05,0.055],[-0.02,0.055],[0.01,0.055],[0.04,0.055],
  [-0.04,-0.055],[0.00,-0.055],[0.04,-0.055]
 ]
 for(const [px,py] of punchPts){
  const hole=new T.CylinderGeometry(0.007,0.007,0.008,6)
  hole.rotateX(PI/2); hole.translate(0.34+px,1.12+py,0.088)
  addPart(mParts,hole,0x272a2e)
 }

 // Tin #3 (outer right tip of cross-arm, x = 0.66, y = 1.44): tall aged-brass cylindrical canister!
 hangWire(0.66,1.81,0.66,1.56,0.04)
 const cylTin=new T.CylinderGeometry(0.078,0.074,0.23,18)
 cylTin.rotateZ(-0.09); cylTin.translate(0.66,1.43,0.04)
 addPart(mParts,cylTin,tinBrass)
 const cylRim=new T.TorusGeometry(0.079,0.007,6,18)
 cylRim.rotateX(PI/2); cylRim.rotateZ(-0.09); cylRim.translate(0.65,1.545,0.04)
 addPart(mParts,cylRim,0xd0b476)

 // Two forged copper nails driven half-in beside the axe-blazed notch!
 for(const ny of [1.18,1.06]){
  const nail=new T.CylinderGeometry(0.006,0.004,0.068,6)
  nail.rotateX(PI/2-0.18); nail.translate(0.11,ny,0.125)
  addPart(mParts,nail,copper)
  const head=new T.CylinderGeometry(0.013,0.013,0.008,8)
  head.rotateX(PI/2-0.18); head.translate(0.11,ny+0.006,0.158)
  addPart(mParts,head,0xdf8952)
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

// -- 5. Old Pete's Tin-Can Point Bench (stop-can-three) ----------------------
// Flat shoreline shelf of warm red-pink Nipissing granite supporting a
// sun-silvered driftwood slab bench facing open Northwest Bay, with a final
// nail-punched biscuit copper wired tight beneath the seat plank and Old Pete's
// pried-open cedar cache box revealing moosehide, brass compass, gold coins &
// a pine-cordial flask. (3 draws total.)
export function tincanPointBench(m,far,kit,pr){
 if(far||!kit){
  m.round('stone',0xa37f74,0,0.10,0,1.4,0.22,1.05,8)
  m.box('oak',0x8d8376,0,0.48,0,1.58,0.12,0.46)
  return
 }
 const host=new T.Group()
 host.name='Old Pete copper-can bench'
 host.position.set(m.x,m.y,m.z)
 host.rotation.y=m.a||0
 kit.root.add(host)

 const disposables=[]

 // 1. Broad flat shoreline shelf of warm red-pink Nipissing granite (1 draw).
 const slabs=[
  {x: 0.00,y: 0.04,z: 0.00,sx:1.54,sy:0.20,sz:1.08,ry:0.18,rx:0.00,rz:0.00},
  {x:-1.16,y: 0.02,z: 0.24,sx:0.96,sy:0.18,sz:0.84,ry:1.35,rx:0.02,rz:-0.02},
  {x: 1.18,y: 0.00,z:-0.16,sx:1.02,sy:0.18,sz:0.82,ry:2.48,rx:-0.02,rz:0.02},
  {x: 0.14,y:-0.01,z: 0.88,sx:1.18,sy:0.15,sz:0.74,ry:0.92,rx:0.01,rz:0.00},
  {x:-0.18,y: 0.01,z:-0.82,sx:1.08,sy:0.16,sz:0.72,ry:3.25,rx:-0.01,rz:0.01}
 ]
 const granite=makeGraniteInstanced(slabs,{seed:743,detail:3,castShadow:false,name:'Red granite point shelf'})
 const redGranite=[0xe8beb2,0xdfb4a8,0xe4b8ac,0xd9aea1,0xe2b6aa]
 const tc=new T.Color()
 for(let i=0;i<slabs.length;i++){tc.setHex(redGranite[i%redGranite.length]);granite.setColorAt(i,tc)}
 if(granite.instanceColor)granite.instanceColor.needsUpdate=true
 host.add(granite)

 // 2. Sun-silvered driftwood slab bench & Old Pete's pried-open cedar cache box with moosehide roll (1 draw).
 const wParts=[]
 const damp=(_,py)=>0.80+0.20*min(1,max(0,(py-0.14)/0.38))
 // Twin crooked sun-silvered driftwood bolster logs supporting the seat slab.
 for(const sx of [-0.58,0.58]){
  addPart(wParts,beamGeo([sx,0.21,-0.22],[sx,0.21,0.22],0.115,0.105,10),0x837a6f,damp)
  addPart(wParts,beamGeo([sx,0.22,0],[sx+(sx>0?0.04:-0.04),0.50,0],0.095,0.088,9),0x8a8175,damp)
 }
 // Broad gnarled sun-silvered driftwood slab bench seat facing open Northwest Bay (+Z)!
 const seatMain=new T.BoxGeometry(1.68,0.072,0.44)
 seatMain.translate(0,0.545,0)
 addPart(wParts,seatMain,0x9d9486)
 // Subtle live-edge driftwood chamfer strips along front & back edges + wooden pegs.
 for(const s of [-1,1]){
  addPart(wParts,beamGeo([-0.82,0.54,s*0.225],[0.82,0.54,s*0.225],0.032,0.028,7),0x8e8578)
 }
 // Old Pete's pried-open cedar cache box tucked neatly under the bench (pulled slightly toward -Z camera!).
 const cx=0.14,cy=0.175,cz=-0.16
 const cMat=new T.Matrix4().compose(
  new T.Vector3(cx,cy,cz),
  new T.Quaternion().setFromEuler(new T.Euler(0,0.28,0)),
  new T.Vector3(1,1,1)
 )
 const pushC=(g,col)=>{g.applyMatrix4(cMat);addPart(wParts,g,col)}
 const bW=0.44,bH=0.15,bD=0.28,bT=0.018
 const bBot=new T.BoxGeometry(bW,bT,bD); bBot.translate(0,bT*0.5,0); pushC(bBot,0x6e4e34)
 for(const s of [-1,1]){
  const wZ=new T.BoxGeometry(bW,bH,bT); wZ.translate(0,bH*0.5,s*(bD*0.5-bT*0.5)); pushC(wZ,0x7d5a3d)
  const wX=new T.BoxGeometry(bT,bH,bD); wX.translate(s*(bW*0.5-bT*0.5),bH*0.5,0); pushC(wX,0x735237)
 }
 // Pried-off cedar cache lid resting askew beside the open box!
 const lid=new T.BoxGeometry(bW+0.02,0.022,bD+0.02)
 lid.rotateY(-0.55); lid.rotateZ(-0.18); lid.translate(cx+0.34,cy+0.04,cz-0.18)
 addPart(wParts,lid,0x856244)
 // Rolled oiled-moosehide wrap & rich dark brown cured marten pelt nestled inside the left side of the box!
 const hideRoll=new T.CylinderGeometry(0.054,0.052,0.22,12)
 hideRoll.rotateZ(PI/2); hideRoll.translate(-0.08,0.075,0.01)
 pushC(hideRoll,0xa88254)
 const pelt=new T.SphereGeometry(0.068,10,8)
 pelt.scale(1.4,0.55,0.85); pelt.translate(-0.06,0.125,-0.02)
 pushC(pelt,0x493221)

 // 3. Final nail-punched biscuit copper wired tight beneath the bench plank + brass compass, gold coins & cordial flask (1 draw).
 const mParts=[]
 const copper=0xb2bac0,wire=0x4c5056,brass=0xc29e4c,gold=0xe0b23c,glass=0x3a6144
 // Final nail-punched galvanized biscuit copper lashed directly underneath the bench plank on the left!
 const bx=-0.42,by=0.43,bz=-0.12
 const bTin=new T.BoxGeometry(0.24,0.125,0.18)
 bTin.translate(bx,by,bz)
 addPart(mParts,bTin,copper)
 // Two taut loops of twisted baling wire wrapping cleanly over the driftwood seat plank & around the copper!
 for(const wx of [-0.07,0.07]){
  const loop=new T.BoxGeometry(0.012,0.23,0.46)
  loop.translate(bx+wx,0.48,0)
  addPart(mParts,loop,wire)
 }
 // Nail-punched clue dots on the front (-Z) side of the under-bench biscuit copper!
 for(let d=0;d<6;d++){
  const dot=new T.CylinderGeometry(0.006,0.006,0.008,6)
  dot.rotateX(PI/2); dot.translate(bx-0.06+d*0.024,by+((d%2)*0.02-0.01),bz-0.092)
  addPart(mParts,dot,0x272a2e)
 }
 // Inside/beside the pried-open cedar cache box: brass pocket compass (open lid!), 8 gold coins & pine-cordial flask!
 const pushM=(g,col)=>{g.applyMatrix4(cMat);addPart(mParts,g,col)}
 const compCase=new T.CylinderGeometry(0.042,0.042,0.018,16)
 compCase.translate(0.11,0.052,-0.02); pushM(compCase,brass)
 const compDial=new T.CylinderGeometry(0.036,0.036,0.005,14)
 compDial.translate(0.11,0.062,-0.02); pushM(compDial,0xede4ce)
 const compLid=new T.CylinderGeometry(0.041,0.041,0.008,14)
 compLid.rotateX(1.25); compLid.translate(0.11,0.088,0.02); pushM(compLid,brass)
 // 8 glinting gold coins stacked inside the right corner of Old Pete's cache box!
 for(let k=0;k<8;k++){
  const coin=new T.CylinderGeometry(0.016,0.016,0.005,10)
  coin.translate(0.06+(k%2)*0.034,0.025+Math.floor(k/2)*0.006,0.055)
  pushM(coin,gold)
 }
 // Corked dark-green glass pine-cordial flask resting right beside the cache box on the red granite shelf!
 const flask=new T.CylinderGeometry(0.038,0.042,0.17,14)
 flask.translate(cx-0.30,cy+0.085,cz-0.18)
 addPart(mParts,flask,glass)
 const fNeck=new T.CylinderGeometry(0.015,0.025,0.055,10)
 fNeck.translate(cx-0.30,cy+0.195,cz-0.18)
 addPart(mParts,fNeck,glass)
 const fCap=new T.CylinderGeometry(0.017,0.017,0.020,10)
 fCap.translate(cx-0.30,cy+0.228,cz-0.18)
 addPart(mParts,fCap,brass)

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
