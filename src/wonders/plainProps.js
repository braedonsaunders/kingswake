// Bespoke PBR props for the One-Metre Test Plain-stop upgrades (yearArt.js / stopArt.js standard).
// All materials & base textures are cached singletons in stopArt.js so each upgraded stop stays
// strictly within <= +3 draw calls and <= +0.1 ms, WebGL + WebGPU compatible.
import * as T from 'three'
import {
 addPart,mergeParts,beamGeo,onKitClose,
 sharedMetalMaterial,sharedTimberMaterial,sharedWatchDialMaterial,sharedStiltSignMaterial,
 makeGraniteInstanced,getGraniteGeo
} from './stopArt.js'

const {PI,sin,cos,max,min}=Math

// ── Quitting-Time Rock (quitting-time-rock) ──────────────────────────────────
// Shoulder-high Lake Nipissing granite boulder right beside the road bearing a
// hand-brushed lime-whitewash pocket watch stuck at 4:15, plus foreman Gilles's
// galvanized-copper whitewash pail, hog-bristle lime brush, and dented copper lunchbox.
export function quittingWatchRock(m,far,kit,pr){
 if(far||!kit){
  m.round('stone',0x8d857b,0,.78,0,.92,1.52,.62,8)
  return
 }
 const host=new T.Group()
 host.name='Quitting-time boulder'
 host.position.set(m.x,m.y,m.z)
 // Counter-rotate to face straight toward the prompt at (0, 9.6) regardless of prop yaw.
 host.rotation.y=0
 kit.root.add(host)

 const disposables=[]

 // 1. Shoulder-high weathered pink-grey Nipissing granite monolith + grounding foot rocks (1 draw).
 const rockSpecs=[
  {x: 0.00,y: 0.62,z: 0.00,sx:0.96,sy:0.92,sz:0.74,ry:0.25,rx:0.04,rz:-0.02},
  {x:-0.92,y: 0.16,z:-0.18,sx:0.58,sy:0.44,sz:0.52,ry:1.85,rx:-0.06,rz:0.10},
  {x: 0.62,y: 0.10,z:-0.58,sx:0.44,sy:0.34,sz:0.42,ry:3.40,rx:0.05,rz:-0.08}
 ]
 const granite=makeGraniteInstanced(rockSpecs,{seed:507,detail:3,castShadow:false,name:'Quitting-time granite'})
 host.add(granite)

 // 2. Curved lime-whitewash 4:15 pocket-watch face raycast cleanly onto the boulder's front face (1 draw).
 const mainSpec=rockSpecs[0]
 const rockMesh=new T.Mesh(getGraniteGeo(507,3))
 rockMesh.position.set(mainSpec.x,mainSpec.y,mainSpec.z)
 rockMesh.rotation.set(mainSpec.rx,mainSpec.ry,mainSpec.rz)
 rockMesh.scale.set(mainSpec.sx,mainSpec.sy,mainSpec.sz)
 rockMesh.updateMatrixWorld(true)

 const segs=14,pw=0.72,ph=0.82,cy=1.06
 const dialGeo=new T.PlaneGeometry(pw,ph,segs,segs)
 const dPos=dialGeo.attributes.position
 const ray=new T.Raycaster()
 const rOrig=new T.Vector3(),rDir=new T.Vector3(0,0,-1)
 const hitNorm=new T.Vector3()
 for(let i=0;i<dPos.count;i++){
  const px=dPos.getX(i),py=dPos.getY(i)+cy
  rOrig.set(px,py,2.0)
  ray.set(rOrig,rDir)
  const hits=ray.intersectObject(rockMesh,false)
  if(hits.length){
   const h=hits[0]
   if(h.face){
    hitNorm.copy(h.face.normal).transformDirection(rockMesh.matrixWorld).normalize()
   }else{
    hitNorm.set(0,0,1)
   }
   dPos.setXYZ(i,h.point.x+hitNorm.x*0.016,h.point.y+hitNorm.y*0.016,h.point.z+hitNorm.z*0.016)
  }else{
   dPos.setXYZ(i,px,py,0.52)
  }
 }
 dialGeo.computeVertexNormals()
 disposables.push(dialGeo)
 const dialMesh=new T.Mesh(dialGeo,sharedWatchDialMaterial())
 dialMesh.name='Lime-painted 4:15 pocket watch'
 dialMesh.castShadow=false
 dialMesh.receiveShadow=true
 host.add(dialMesh)

 // 3. Foreman Gilles's galvanized-copper whitewash pail, lime-caked flat brush & dented lunchbox (1 draw).
 const mParts=[]
 const bx=-0.64,bz=0.74
 // Tapered galvanized copper bucket with rolled lip, pressed swage beads & wire bail.
 const pail=new T.CylinderGeometry(0.145,0.115,0.26,18,1,true)
 pail.translate(bx,0.13,bz)
 addPart(mParts,pail,0x9fa5aa,(_,py)=>0.80+0.22*max(0,min(1,py/0.26)))
 const pailIn=new T.CylinderGeometry(0.141,0.112,0.255,16,1,true)
 pailIn.scale(-1,1,1)
 pailIn.translate(bx,0.13,bz)
 addPart(mParts,pailIn,0xc8c5bc)
 const rim=new T.TorusGeometry(0.146,0.008,7,18)
 rim.rotateX(PI/2)
 rim.translate(bx,0.26,bz)
 addPart(mParts,rim,0xb6bcc1)
 for(const sy of [0.09,0.19]){
  const sr=0.115+(0.145-0.115)*(sy/0.26)+0.004
  const sw=new T.TorusGeometry(sr,0.004,6,18)
  sw.rotateX(PI/2); sw.translate(bx,sy,bz)
  addPart(mParts,sw,0xb2b7bc)
 }
 // Milky lime whitewash surface inside the pail + dry white drips down the front rim.
 const limePool=new T.CircleGeometry(0.134,16)
 limePool.rotateX(-PI/2)
 limePool.translate(bx,0.21,bz)
 addPart(mParts,limePool,0xebeae0)
 for(const [dx,dz,dl] of [[0.03,0.144,0.12],[-0.04,0.141,0.09],[0.09,0.116,0.07]]){
  const drip=new T.BoxGeometry(0.018,dl,0.008)
  drip.translate(bx+dx,0.255-dl*0.5,bz+dz)
  addPart(mParts,drip,0xe4e2d6)
 }
 // Wire bail resting over one side of the bucket.
 const bailCurve=new T.CatmullRomCurve3([
  new T.Vector3(bx-0.146,0.245,bz),
  new T.Vector3(bx-0.155,0.165,bz+0.11),
  new T.Vector3(bx,0.115,bz+0.165),
  new T.Vector3(bx+0.155,0.165,bz+0.11),
  new T.Vector3(bx+0.146,0.245,bz)
 ])
 addPart(mParts,new T.TubeGeometry(bailCurve,14,0.0045,6,false),0x5a5e63)
 // Wide whitewash brush resting across the top rim of the bucket (wood handle + copper ferrule + lime bristles).
 const bHdl=beamGeo([bx-0.14,0.275,bz-0.06],[bx+0.02,0.275,bz+0.02],0.014,0.018,8)
 addPart(mParts,bHdl,0x8d6742)
 const bFer=new T.BoxGeometry(0.092,0.024,0.048)
 bFer.rotateY(-0.46)
 bFer.translate(bx+0.055,0.274,bz+0.036)
 addPart(mParts,bFer,0xaeb4b8)
 const bBris=new T.BoxGeometry(0.090,0.022,0.072)
 bBris.rotateY(-0.46)
 bBris.translate(bx+0.105,0.268,bz+0.062)
 addPart(mParts,bBris,0xebe7d8)

 // Dented copper foreman's lunchbox tucked beside the whitewash pail (domed lid + wire clasp).
 const lx=-0.28,lz=0.86
 const lBox=new T.BoxGeometry(0.24,0.13,0.15)
 lBox.rotateY(0.32)
 lBox.translate(lx,0.065,lz)
 addPart(mParts,lBox,0x4c5860)
 const lLid=new T.CylinderGeometry(0.074,0.074,0.242,10,1,false,0,PI)
 lLid.rotateZ(PI/2); lLid.rotateY(0.32)
 lLid.translate(lx,0.13,lz)
 addPart(mParts,lLid,0x5a6870)
 const lHandle=new T.TorusGeometry(0.042,0.006,6,12,PI)
 lHandle.rotateY(0.32)
 lHandle.translate(lx,0.20,lz)
 addPart(mParts,lHandle,0x3a3d40)

 const kitGeo=mergeParts(mParts)
 disposables.push(kitGeo)
 const kitMesh=new T.Mesh(kitGeo,sharedMetalMaterial())
 kitMesh.name='Foreman whitewash pail'
 kitMesh.castShadow=false
 kitMesh.receiveShadow=true
 host.add(kitMesh)

 onKitClose(kit,()=>{
  host.removeFromParent()
  granite.dispose()
  for(const d of disposables)d.dispose()
 })
}


// ── Goose Island Field Spotting Glass & Tally Lectern (goose-island-landing, days 112-119) ──
export function gooseWatchGlass(kit,pr){
 const gy=kit.ground(pr.x,pr.z)
 const host=new T.Group()
 host.name='Goose watch glass'
 host.position.set(pr.x,gy,pr.z)
 host.rotation.y=pr.a||0
 kit.root.add(host)

 const disposables=[]
 const wParts=[],mParts=[]

 // 1. Oak field tripod (3 tapered splayed legs + center collar + spread braces).
 const hubY=1.22
 for(let i=0;i<3;i++){
  const a=i*PI*2/3+0.52
  const fx=sin(a)*0.56,fz=cos(a)*0.56
  addPart(wParts,beamGeo([fx,0.04,fz],[sin(a)*0.055,hubY,cos(a)*0.055],0.022,0.028,8),0x6e4e33)
  // Forged brass tripod foot spur & leg ferrule.
  addPart(mParts,beamGeo([fx*1.04,-0.02,fz*1.04],[fx*0.97,0.10,fz*0.97],0.008,0.024,8),0xb3964f)
  // Slotted brass spreader strut halfway down.
  addPart(mParts,beamGeo([sin(a)*0.27,0.66,cos(a)*0.27],[0,0.62,0],0.009,0.009,6),0x9e8344)
 }
 // Turned mahogany hub block & brass alt-azimuth yoke.
 const hub=new T.CylinderGeometry(0.068,0.078,0.09,14)
 hub.translate(0,hubY,0)
 addPart(wParts,hub,0x583a24)
 const stem=new T.CylinderGeometry(0.026,0.032,0.14,12)
 stem.translate(0,hubY+0.11,0)
 addPart(mParts,stem,0xb69952)
 for(const sx of [-0.052,0.052]){
  const arm=new T.BoxGeometry(0.018,0.12,0.032)
  arm.translate(sx,hubY+0.21,0)
  addPart(mParts,arm,0xa88c48)
 }
 const trunnion=new T.CylinderGeometry(0.018,0.018,0.14,10)
 trunnion.rotateZ(PI/2); trunnion.translate(0,hubY+0.245,0)
 addPart(mParts,trunnion,0xc7aa5e)

 // 2. Stepped 3-draw turned dull-brass & leather-wrapped maritime spotting telescope
 // angled upward (+22 deg) toward migrating northern goose skeins!
 const scopeMat=new T.Matrix4().compose(
  new T.Vector3(0,hubY+0.245,0),
  new T.Quaternion().setFromEuler(new T.Euler(-0.36,0.18,0,'YXZ')),
  new T.Vector3(1,1,1)
 )
 function addScopeCyl(rTop,rBot,len,zMid,col,segs=18){
  const g=new T.CylinderGeometry(rTop,rBot,len,segs)
  g.rotateX(PI/2); g.translate(0,0,zMid); g.applyMatrix4(scopeMat)
  addPart(mParts,g,col)
 }
 // Main mahogany-sleeved barrel (in wood mesh) + stepped brass draw tubes & flared dew hood (in metal mesh).
 const mainSleeve=new T.CylinderGeometry(0.044,0.042,0.44,18)
 mainSleeve.rotateX(PI/2); mainSleeve.translate(0,0,0.04); mainSleeve.applyMatrix4(scopeMat)
 addPart(wParts,mainSleeve,0x5f3822)
 addScopeCyl(0.048,0.046,0.045,0.28,0xb89a52) // forward brass collar
 addScopeCyl(0.054,0.048,0.18,0.39,0xc2a45a)  // flared objective dew-hood
 addScopeCyl(0.046,0.046,0.032,-0.19,0xb4964f) // rear collar
 addScopeCyl(0.034,0.036,0.20,-0.30,0xc6aa60)  // mid draw tube
 addScopeCyl(0.024,0.027,0.16,-0.46,0xb89a52)  // eyepiece draw tube
 addScopeCyl(0.031,0.024,0.035,-0.55,0x49443e) // dark brass eyecup
 // Dark reflective glass objective lens recessed inside the dew hood.
 const lens=new T.CircleGeometry(0.046,16)
 lens.translate(0,0,0.46); lens.applyMatrix4(scopeMat)
 addPart(mParts,lens,0x27404e)

 // 3. Weathered cedar field tally lectern standing beside the tripod (-0.64, -0.14) with tally slate!
 const lx=-0.64,lz=-0.16
 addPart(wParts,beamGeo([lx,0,lz],[lx,1.02,lz],0.045,0.038,8),0x6e5339)
 for(const a of [0.3,2.4,4.5]){
  addPart(wParts,beamGeo([lx+sin(a)*0.28,0.02,lz+cos(a)*0.28],[lx,0.24,lz],0.028,0.024,6),0x5e4630)
 }
 const deskMat=new T.Matrix4().compose(
  new T.Vector3(lx,1.04,lz),
  new T.Quaternion().setFromEuler(new T.Euler(0.24,-0.35,0,'YXZ')),
  new T.Vector3(1,1,1)
 )
 const desk=new T.BoxGeometry(0.48,0.030,0.34)
 desk.applyMatrix4(deskMat)
 addPart(wParts,desk,0x7c5e41)
 // Raised chalk-tray lip along the bottom edge of the lectern desk.
 const lip=new T.BoxGeometry(0.48,0.032,0.024)
 lip.translate(0,0.022,-0.162); lip.applyMatrix4(deskMat)
 addPart(wParts,lip,0x6b4e34)
 // Dark framed tally slate resting flush on the tilted lectern surface.
 const slate=new T.BoxGeometry(0.34,0.016,0.24)
 slate.translate(-0.04,0.023,0.01); slate.applyMatrix4(deskMat)
 addPart(wParts,slate,0x303438)
 // Chalk stub seated flush inside the chalk tray lip.
 const chalk=new T.CylinderGeometry(0.008,0.009,0.075,6)
 chalk.rotateZ(PI/2); chalk.translate(0.02,0.024,-0.135); chalk.applyMatrix4(deskMat)
 addPart(wParts,chalk,0xebe8de)
 // Small brass wharf tally bell seated solidly on a flat top corner shelf of the lectern.
 const bell=new T.CylinderGeometry(0.020,0.038,0.062,12)
 bell.translate(0.17,0.046,0.08); bell.applyMatrix4(deskMat)
 addPart(mParts,bell,0xc5a858)
 const bellKnob=new T.SphereGeometry(0.012,8,6)
 bellKnob.translate(0.17,0.082,0.08); bellKnob.applyMatrix4(deskMat)
 addPart(mParts,bellKnob,0xd2b564)

 const woodGeo=mergeParts(wParts)
 const metalGeo=mergeParts(mParts)
 disposables.push(woodGeo,metalGeo)

 const woodMesh=new T.Mesh(woodGeo,sharedTimberMaterial())
 woodMesh.castShadow=true; woodMesh.receiveShadow=true
 host.add(woodMesh)

 const metalMesh=new T.Mesh(metalGeo,sharedMetalMaterial())
 metalMesh.castShadow=false; metalMesh.receiveShadow=true
 host.add(metalMesh)

 onKitClose(kit,()=>{
  host.removeFromParent()
  for(const d of disposables)d.dispose()
 })
}

// ── Stilts Portage Rack & Mud-Gauge Post (stilts-portage) ───────────────────
// Timber stilt rack holding 3 pairs of painted/cedar bog-crossing stilts (blue short pair,
// ochre medium pair, tall unpainted cedar pair), mud-caked gauge post, waxed waterproof pack,
// and hand-painted weathered cedar signboard ("BLUE PAIR: SHORT MEN").
export function portageStiltRack(m,far,kit,pr){
 if(far||!kit){
  m.box('oak',0x5f4630,-0.8,1.0,0,0.14,2.1,0.14)
  m.box('oak',0x5f4630, 0.8,1.0,0,0.14,2.1,0.14)
  m.box('oak',0x4b3827, 0.0,1.95,0,1.8,0.44,0.08)
  return
 }
 const host=new T.Group()
 host.name='Portage stilt rack'
 host.position.set(m.x,m.y,m.z)
 host.rotation.y=m.a||0
 kit.root.add(host)

 const disposables=[]
 const wParts=[]

 // 1. Sturdy twin-post weathered cedar rack frame; left post is the clay-caked mud-line gauge!
 // Left gauge post with dark dried clay staining up to 0.85 m (~3 feet) & carved foot notches.
 const lPost=new T.CylinderGeometry(0.068,0.084,2.24,10,8)
 lPost.translate(-0.86,1.10,0)
 addPart(wParts,lPost,0x7c6145,(_,py)=>{
  if(py<0.86)return [0.58,0.52,0.46] // dried dark bog-clay coating up to 3-foot mud-line!
  return 0.88+0.12*max(0,min(1,(py-0.86)/1.3))
 })
 for(const [ny,col] of [[0.32,0xcab99c],[0.60,0xcab99c],[0.88,0x4c78a8],[1.16,0xd8c8a8]]){
  const notch=new T.BoxGeometry(0.16,0.022,0.032)
  notch.translate(-0.86,ny,0.072)
  addPart(wParts,notch,col)
 }
 // Right upright post + diagonal ground braces + top crossbar + lower stilt-rest rail.
 const rPost=new T.CylinderGeometry(0.068,0.082,2.24,10,6)
 rPost.translate(0.86,1.10,0)
 addPart(wParts,rPost,0x745a40,(_,py)=>py<0.55?0.68:0.92)
 for(const sx of [-0.86,0.86]){
  addPart(wParts,beamGeo([sx,0.02,-0.52],[sx,0.82,-0.02],0.044,0.038,7),0x654e37)
  addPart(wParts,beamGeo([sx,0.02, 0.42],[sx,0.68, 0.02],0.040,0.035,7),0x654e37)
 }
 addPart(wParts,beamGeo([-0.98,1.52,0],[0.98,1.52,0],0.046,0.046,8),0x7c6145)
 addPart(wParts,beamGeo([-0.92,0.22,0.34],[0.92,0.22,0.34],0.042,0.042,8),0x6b543c)
 // Backing plank frame behind the signboard.
 const signBack=new T.BoxGeometry(1.62,0.48,0.045)
 signBack.translate(0,1.98,0)
 addPart(wParts,signBack,0x4b3828)

 // 2. Three distinct pairs of tall wooden bog-crossing stilts leaning neatly in the rack!
 const pairs=[
  // Cobalt-blue short pair (surveyor's pair!)
  {xs:[-0.56,-0.38], h:1.86, stepY:0.52, col:0x3f6f9e, footCol:0x2f547a},
  // Ochre-yellow medium pair
  {xs:[-0.08, 0.10], h:2.14, stepY:0.74, col:0xc7953c, footCol:0x9c7228},
  // Tall unpainted weathered cedar pair (long legs / deep bog!)
  {xs:[ 0.36, 0.54], h:2.44, stepY:0.98, col:0xc5a374, footCol:0xa07e52}
 ]
 for(const prSt of pairs){
  for(const sx of prSt.xs){
   const bot=[sx,0.02,0.30]
   const top=[sx,prSt.h,-0.16]
   // Main tapered wooden stilt pole with dried clay mud darkening on the bottom 0.45 m!
   const pole=beamGeo(bot,top,0.024,0.021,8)
   addPart(wParts,pole,prSt.col,(_,py)=>py<0.42?[0.55,0.48,0.42]:1.0)
   // Bolted triangular wooden footrest stirrup block + rawhide ankle strap loop!
   const u=prSt.stepY/prSt.h
   const fz=bot[2]+(top[2]-bot[2])*u
   const step=new T.BoxGeometry(0.056,0.075,0.16)
   step.translate(sx,prSt.stepY,fz+0.085)
   addPart(wParts,step,prSt.footCol)
   const brace=beamGeo([sx,prSt.stepY-0.14,fz+0.01],[sx,prSt.stepY-0.02,fz+0.13],0.016,0.016,6)
   addPart(wParts,brace,prSt.footCol)
   const strap=new T.TorusGeometry(0.044,0.008,5,10,PI*1.35)
   strap.rotateY(PI/2); strap.translate(sx,prSt.stepY+0.048,fz+0.082)
   addPart(wParts,strap,0x5a3b24)
  }
 }

 // 3. Waterproof waxed-canvas trail pack hung high & dry on a wooden peg on the right post!
 addPart(wParts,beamGeo([0.86,1.32,0],[1.06,1.38,0.14],0.022,0.018,7),0x7c5e3f)
 const pack=new T.BoxGeometry(0.32,0.38,0.18)
 pack.rotateY(-0.24); pack.rotateZ(0.06)
 pack.translate(1.04,1.12,0.16)
 addPart(wParts,pack,0x6e684c,(_,py)=>0.86+0.16*max(0,min(1,(py-0.9)/0.4)))
 const flap=new T.BoxGeometry(0.33,0.14,0.195)
 flap.rotateY(-0.24); flap.rotateZ(0.06)
 flap.translate(1.04,1.25,0.17)
 addPart(wParts,flap,0x7e7657)
 for(const fx of [-0.08,0.08]){
  const buckleStrap=new T.BoxGeometry(0.032,0.22,0.024)
  buckleStrap.rotateY(-0.24)
  buckleStrap.translate(1.04+fx,1.16,0.255)
  addPart(wParts,buckleStrap,0x4c301c)
 }

 const woodGeo=mergeParts(wParts)
 disposables.push(woodGeo)
 const woodMesh=new T.Mesh(woodGeo,sharedTimberMaterial())
 woodMesh.castShadow=true; woodMesh.receiveShadow=true
 host.add(woodMesh)

 // 4. Hand-painted weathered cedar signboard ("BLUE PAIR: SHORT MEN") facing +Z (1 draw).
 const signGeo=new T.PlaneGeometry(1.56,0.44)
 signGeo.translate(0,1.98,0.028)
 disposables.push(signGeo)
 const signMesh=new T.Mesh(signGeo,sharedStiltSignMaterial())
 signMesh.castShadow=false; signMesh.receiveShadow=true
 host.add(signMesh)

 onKitClose(kit,()=>{
  host.removeFromParent()
  for(const d of disposables)d.dispose()
 })
}

// ── Leaning Table Rock Shelter (leaning-table-rock) ─────────────────────────
// Massive cantilevered ice-shoved Nipissing granite erratic slab balanced on 3 fieldstone
// cobbles, sheltering a bone-dry stacked rick of split white-birch firewood & bannock parcel.
export function leaningTableRock(m,far,kit,pr){
 if(far||!kit){
  m.round('stone',0x8b847a,0,1.35,0,1.9,0.85,1.5,8)
  return
 }
 const host=new T.Group()
 host.name='Leaning table rock'
 host.position.set(m.x,m.y,m.z)
 host.rotation.y=0 // Face the open dry shelter straight +Z toward the prompt at (0, 1)!
 kit.root.add(host)

 const disposables=[]

 // 1. Massive cantilevered granite erratic roof slab + 3 rounded supporting cobbles (1 InstancedMesh).
 const rocks=[
  // Giant tilted glacial erratic table slab overhanging clearly over the shelter cavity!
  {x: 0.00,y: 1.62,z:-0.20,sx:1.88,sy:0.68,sz:1.52,rx:-0.18,ry:0.22,rz:0.06},
  // Three sturdy rounded Shield granite fieldstone cobble supports holding the slab aloft.
  {x:-1.12,y: 0.44,z:-0.62,sx:0.56,sy:0.58,sz:0.54,rx:0.10,ry:1.10,rz:-0.08},
  {x: 1.08,y: 0.42,z:-0.58,sx:0.54,sy:0.54,sz:0.52,rx:-0.08,ry:2.45,rz:0.12},
  {x:-0.12,y: 0.36,z:-1.22,sx:0.68,sy:0.48,sz:0.58,rx:0.05,ry:3.80,rz:-0.04},
  // Flat dry hearth stone floor slab inside the overhang.
  {x: 0.05,y:-0.06,z: 0.12,sx:0.86,sy:0.14,sz:0.68,rx:0.02,ry:0.45,rz:0.01}
 ]
 const granite=makeGraniteInstanced(rocks,{seed:613,detail:3,castShadow:false,name:'Table rock granite'})
 host.add(granite)

 // 2. Bone-dry stacked rick of split white-birch firewood & twine-tied waxed bannock parcel tucked underneath!
 const wParts=[]
 let st=61311
 const R=()=>{st=(Math.imul(st,1664525)+1013904223)>>>0;return st/4294967296}
 // Ground sleeper rails keeping firewood off damp moss.
 for(const rz of [-0.42,-0.02]){
  addPart(wParts,beamGeo([-0.78,0.06,rz],[0.76,0.06,rz],0.036,0.036,7),0x6c533a)
 }
 // 26 stacked split white-birch billets (bright papery birch bark backs + pale split cream faces!).
 for(let row=0;row<4;row++){
  const count=7-row
  for(let j=0;j<count;j++){
   const lx=-0.56+row*0.075+j*0.185+(R()-0.5)*0.025
   const ly=0.145+row*0.112
   const lz=-0.22+(R()-0.5)*0.06
   const rad=0.056+R()*0.014
   const len=0.58+R()*0.08
   const halfLog=new T.CylinderGeometry(rad,rad*1.04,len,8,1,false,0,PI)
   halfLog.rotateX(PI/2)
   halfLog.rotateZ((R()-0.5)*0.45+(j%2?0:PI))
   halfLog.translate(lx,ly,lz)
   addPart(wParts,halfLog,j%3===0?0xe8e1d4:0xdfd2b8)
   // Pale split flat heartwood face capping the half-cylinder.
   const flatFace=new T.BoxGeometry(rad*1.92,0.016,len*0.98)
   flatFace.translate(lx,ly,lz)
   addPart(wParts,flatFace,0xebd5a7)
  }
 }
 // Dry cedar shelf stone-side holding a twine-tied waxed-paper bannock parcel right at reach (+Z).
 const shelf=new T.BoxGeometry(0.46,0.028,0.30)
 shelf.rotateY(0.14)
 shelf.translate(0.18,0.11,0.34)
 addPart(wParts,shelf,0x916e48)
 const parcel=new T.BoxGeometry(0.24,0.085,0.18)
 parcel.rotateY(-0.18)
 parcel.translate(0.18,0.165,0.34)
 addPart(wParts,parcel,0xe7d9b6)
 // Twine cross-tie around the waxed bannock parcel.
 for(const [tw,td] of [[0.25,0.014],[0.014,0.19]]){
  const twine=new T.BoxGeometry(tw,0.092,td)
  twine.rotateY(-0.18)
  twine.translate(0.18,0.166,0.34)
  addPart(wParts,twine,0x6e5337)
 }

 const woodGeo=mergeParts(wParts)
 disposables.push(woodGeo)
 const woodMesh=new T.Mesh(woodGeo,sharedTimberMaterial())
 woodMesh.castShadow=true; woodMesh.receiveShadow=true
 host.add(woodMesh)

 onKitClose(kit,()=>{
  host.removeFromParent()
  granite.dispose()
  for(const d of disposables)d.dispose()
 })
}

// ── Iron-Rung Fire-Watch Bluff & Dry Signal Locker (iron-rung-outcrop) ──────
// Steep 2.65 m Lake Nipissing granite bluff drilled with 6 leaded hand-forged wrought-iron
// climbing rungs leading up to a summit stone cairn, plus the lookout's riveted iron dry
// signal locker & brass-capped oil flasks on the lower-right shelf.
export function ironRungOutcrop(m,far,kit,pr){
 if(far||!kit){
  m.round('stone',0x898279,0,1.25,0,1.4,2.4,1.1,8)
  return
 }
 const host=new T.Group()
 host.name='Iron-rung fire bluff'
 host.position.set(m.x,m.y,m.z)
 host.rotation.y=0 // Face the climbing rungs & dry signal locker cleanly toward the prompt at (0.9, 1.2)!
 kit.root.add(host)

 const disposables=[]

 // 1. Steep 2.65 m granite fire-watch bluff + lower locker shelf + 4-stone summit cairn (1 draw).
 const rocks=[
  {x: 0.00,y: 1.18,z:-0.34,sx:1.42,sy:1.45,sz:1.12,rx:0.06,ry:0.35,rz:-0.04},
  {x:-1.08,y: 0.56,z:-0.12,sx:0.86,sy:0.78,sz:0.82,rx:-0.04,ry:1.65,rz:0.08},
  {x: 0.96,y: 0.34,z: 0.42,sx:0.78,sy:0.52,sz:0.74,rx:0.03,ry:2.90,rz:-0.05}, // locker ledge!
  {x: 0.02,y: 2.58,z:-0.38,sx:0.42,sy:0.24,sz:0.38,rx:0.02,ry:0.8,rz:0.01},   // cairn base
  {x: 0.00,y: 2.82,z:-0.36,sx:0.30,sy:0.18,sz:0.28,rx:-0.03,ry:2.1,rz:0.02},  // cairn mid
  {x: 0.01,y: 3.00,z:-0.37,sx:0.18,sy:0.14,sz:0.18,rx:0.04,ry:3.4,rz:-0.02}   // cairn cap
 ]
 const granite=makeGraniteInstanced(rocks,{seed:619,detail:3,castShadow:false,name:'Fire bluff granite'})
 host.add(granite)

 // Build temp raycast mesh for the main bluff so every iron climbing rung seats cleanly in the cliff!
 const mainSpec=rocks[0]
 const bluffMesh=new T.Mesh(getGraniteGeo(619,3))
 bluffMesh.position.set(mainSpec.x,mainSpec.y,mainSpec.z)
 bluffMesh.rotation.set(mainSpec.rx,mainSpec.ry,mainSpec.rz)
 bluffMesh.scale.set(mainSpec.sx,mainSpec.sy,mainSpec.sz)
 bluffMesh.updateMatrixWorld(true)
 const ray=new T.Raycaster(),rOrig=new T.Vector3(),rDir=new T.Vector3(0,0,-1)
 function bluffZ(x,y){
  rOrig.set(x,y,2.5); ray.set(rOrig,rDir)
  const hits=ray.intersectObject(bluffMesh,false)
  return hits.length?hits[0].point.z:0.55
 }

 // 2. Six leaded hand-forged wrought-iron U-shaped climbing rungs + riveted iron dry signal locker (2 draws).
 const mParts=[]
 for(let r=0;r<6;r++){
  const ry=0.44+r*0.35
  const rx=(r%2?-0.04:0.04)
  const zL=bluffZ(rx-0.18,ry),zR=bluffZ(rx+0.18,ry)
  const zFront=max(zL,zR)+0.16
  // Two horizontal iron tangs driven into the granite with poured grey lead socket collars!
  for(const [tx,tz] of [[rx-0.18,zL],[rx+0.18,zR]]){
   addPart(mParts,beamGeo([tx,ry,tz-0.08],[tx,ry,zFront],0.015,0.014,8),0x5a4c44)
   const lead=new T.CylinderGeometry(0.028,0.032,0.026,10)
   lead.rotateX(PI/2); lead.translate(tx,ry,tz+0.008)
   addPart(mParts,lead,0x8d9398)
  }
  // Curved forged iron grab bar connecting the two tangs (worn brighter iron along the top grip!).
  addPart(mParts,beamGeo([rx-0.18,ry,zFront],[rx+0.18,ry,zFront],0.015,0.015,8),0x7c6658)
  for(const tx of [rx-0.18,rx+0.18]){
   const corner=new T.SphereGeometry(0.016,6,5)
   corner.translate(tx,ry,zFront)
   addPart(mParts,corner,0x66544a)
  }
 }

 // Lookout's riveted painted-iron dry signal locker seated squarely on the lower-right granite shelf!
 const lx=0.72,ly=0.74,lz=0.68
 const box=new T.BoxGeometry(0.48,0.32,0.32)
 box.rotateY(-0.34); box.translate(lx,ly+0.16,lz)
 addPart(mParts,box,0x495358,(_,py)=>0.84+0.18*max(0,min(1,(py-ly)/0.32)))
 // Overhanging rainproof sloped iron lid + forged iron strap hinges + brass padlock & hasp!
 const lid=new T.BoxGeometry(0.52,0.045,0.36)
 lid.rotateX(0.06); lid.rotateY(-0.34); lid.translate(lx,ly+0.335,lz)
 addPart(mParts,lid,0x7d4431)
 // Bright weathered signal-red iron lookout cross emblem on front face + brass hasp/padlock!
 const lockerMat=new T.Matrix4().compose(
  new T.Vector3(lx,ly+0.16,lz),
  new T.Quaternion().setFromEuler(new T.Euler(0,-0.34,0)),
  new T.Vector3(1,1,1)
 )
 for(const [cw,ch,ox,oy] of [[0.14,0.032,-0.12,0.02],[0.032,0.14,-0.12,0.02]]){
  const bar=new T.BoxGeometry(cw,ch,0.012)
  bar.translate(ox,oy,0.162); bar.applyMatrix4(lockerMat)
  addPart(mParts,bar,0xa83b2b)
 }
 const hasp=new T.BoxGeometry(0.042,0.11,0.018)
 hasp.translate(0.06,0.08,0.168); hasp.applyMatrix4(lockerMat)
 addPart(mParts,hasp,0x3d3f42)
 const lock=new T.BoxGeometry(0.056,0.068,0.026)
 lock.translate(0.06,0.02,0.180); lock.applyMatrix4(lockerMat)
 addPart(mParts,lock,0xb99b50)
 // Two copper & dull-brass signal-lantern oil flasks resting right beside the dry signal locker!
 for(const [fx,fz,rot] of [[0.34,0.92,0.2],[0.46,0.82,-0.4]]){
  const flask=new T.CylinderGeometry(0.044,0.048,0.15,12)
  flask.translate(fx,ly-0.02,fz)
  addPart(mParts,flask,0xa0a6ab)
  const cap=new T.CylinderGeometry(0.016,0.022,0.036,10)
  cap.translate(fx,ly+0.072,fz)
  addPart(mParts,cap,0xbfa154)
 }

 const metalGeo=mergeParts(mParts)
 disposables.push(metalGeo)
 const metalMesh=new T.Mesh(metalGeo,sharedMetalMaterial())
 metalMesh.castShadow=true; metalMesh.receiveShadow=true
 host.add(metalMesh)

 onKitClose(kit,()=>{
  host.removeFromParent()
  granite.dispose()
  for(const d of disposables)d.dispose()
 })
}

// ── Creekside Riveted Copper Wash-Boiler (stop-wash-boiler) ─────────────────
// Soot-darkened granite firestone hearth ring cradling a hammered riveted oval copper
// wash-boiler with askew domed copper lid, frothy white lye-soap suds, peeled spruce
// stirring paddle, charred birch billets, corrugated washboard & dry cedar chips.
export function copperWashBoiler(m,far,kit,pr){
 if(far||!kit){
  m.round('plain',0xb86634,0,0.45,0,0.42,0.48,0.38,10)
  return
 }
 // Keep live firebox glow & curling white steam/smoke plume in kit.b (0 extra draw calls!).
 m.box('fire',0xff6a1a,0,0.14,0,0.36,0.14,0.24)
 m.effect('smoke',0,0.88,0,0.28,0.028)
 m.effect('spark',0,0.22,0,0.18,0.22)

 const host=new T.Group()
 host.name='Copper wash boiler'
 host.position.set(m.x,m.y,m.z)
 host.rotation.y=m.a||0
 kit.root.add(host)

 const disposables=[]

 // 1. Ring of 8 soot-darkened Nipissing granite firestones + flat linen-folding rock (1 draw).
 const stones=[]
 for(let i=0;i<8;i++){
  const a=i*PI*2/8+0.2
  stones.push({
   x:cos(a)*0.56,y:0.12,z:sin(a)*0.40,
   sx:0.24+(i%3)*0.03,sy:0.22,sz:0.22,
   ry:a+0.4,rx:(i%2?0.06:-0.05)
  })
 }
 // Flat creekside granite rock beside the hearth for folded linen.
 stones.push({x:-0.96,y:0.08,z:0.22,sx:0.46,sy:0.18,sz:0.38,ry:0.35})
 const hearth=makeGraniteInstanced(stones,{seed:631,detail:3,castShadow:false,name:'Wash boiler firestones'})
 host.add(hearth)

 // 2. Large hammered oval riveted copper wash-boiler with askew domed lid & creamy lye suds (1 draw).
 const mParts=[]
 const by=0.34,bh=0.44
 // Oval boiler shell (scale X=1.38, Z=0.82 on r=0.30 -> 0.83 m x 0.49 m classic copper wash boiler!).
 const shell=new T.CylinderGeometry(0.315,0.295,bh,28,4,true)
 shell.scale(1.38,1,0.82)
 shell.translate(0,by+bh*0.5,0)
 addPart(mParts,shell,0xc87440,(_,py)=>{
  const u=max(0,min(1,(py-by)/bh))
  // Realistic wood-fire soot blackening near the lower belly fading into bright hammered copper!
  return u<0.32?0.26+u*1.75:0.82+0.22*u
 })
 const inner=new T.CylinderGeometry(0.308,0.290,bh-0.02,24,1,true)
 inner.scale(-1.38,1,0.82)
 inner.translate(0,by+bh*0.5,0)
 addPart(mParts,inner,0x7d4c32)
 // Rolled copper top rim torus & pressed mid-belly swage bead.
 for(const [ry,rad,thick,col] of [[by+bh,0.317,0.014,0xd88850],[by+bh*0.55,0.308,0.008,0xc06e3c]]){
  const ring=new T.TorusGeometry(rad,thick,8,28)
  ring.rotateX(PI/2); ring.scale(1.38,1,0.82); ring.translate(0,ry,0)
  addPart(mParts,ring,col)
 }
 // Vertical riveted copper lap seam along the front face!
 for(let rv=0;rv<6;rv++){
  const riv=new T.SphereGeometry(0.009,6,5)
  riv.translate(0.08,by+0.08+rv*0.062,0.258)
  addPart(mParts,riv,0xdf945c)
 }
 // Pair of forged-iron riveted side bail handles gripping both oval ends.
 for(const s of [-1,1]){
  const plate=new T.BoxGeometry(0.018,0.11,0.12)
  plate.translate(s*0.435,by+bh-0.09,0)
  addPart(mParts,plate,0x4c4846)
  const bail=new T.TorusGeometry(0.065,0.010,6,14,PI)
  bail.rotateY(PI/2); bail.rotateZ(s*0.55)
  bail.translate(s*0.465,by+bh-0.09,0)
  addPart(mParts,bail,0x55524f)
 }
 // Creamy frothy boiling lye-soap suds bed brimming inside the open copper mouth!
 const suds=new T.CircleGeometry(0.298,24)
 suds.rotateX(-PI/2); suds.scale(1.36,1,0.80); suds.translate(0,by+bh-0.055,0)
 addPart(mParts,suds,0xf2efe6)
 for(let b=0;b<14;b++){
  const a=b*2.39,r=0.06+0.18*Math.sqrt(b/14)
  const foam=new T.SphereGeometry(0.036+(b%3)*0.014,8,6)
  foam.scale(1.3,0.48,1.0)
  foam.translate(cos(a)*r*1.25,by+bh-0.048,sin(a)*r*0.75)
  addPart(mParts,foam,0xf8f6ef)
 }
 // Oval domed hammered-copper lid propped slightly askew on the left rim so steam & suds show!
 const lidRim=new T.CylinderGeometry(0.322,0.322,0.034,26)
 lidRim.scale(1.38,1,0.82)
 const lidDome=new T.SphereGeometry(0.318,24,8,0,PI*2,0,PI*0.36)
 lidDome.scale(1.38,0.28,0.82); lidDome.translate(0,0.012,0)
 const lidHandle=new T.TorusGeometry(0.058,0.010,6,12,PI)
 lidHandle.translate(0,0.092,0)
 const lidMat=new T.Matrix4().compose(
  new T.Vector3(-0.18,by+bh+0.042,-0.03),
  new T.Quaternion().setFromEuler(new T.Euler(-0.08,0.18,0.26)),
  new T.Vector3(1,1,1)
 )
 for(const [g,col] of [[lidRim,0xc4723e],[lidDome,0xd6844c],[lidHandle,0x4c4846]]){
  g.applyMatrix4(lidMat); addPart(mParts,g,col)
 }

 // 3. Peeled spruce stirring paddle, charred birch firebox billets, corrugated washboard & cedar chips (1 draw).
 const wParts=[]
 // Crossed charred firebox logs tucked under the boiler belly.
 for(const [a0,b0] of [
  [[-0.44,0.07,-0.22],[0.42,0.11,0.24]],
  [[-0.38,0.09, 0.22],[0.40,0.08,-0.20]],
  [[-0.32,0.15, 0.02],[0.36,0.17,-0.06]]
 ]){
  addPart(wParts,beamGeo(a0,b0,0.042,0.038,7),0x3b2d23)
 }
 // Peeled pale spruce laundry stirring paddle resting diagonally out of the soapy suds!
 addPart(wParts,beamGeo([0.08,by+0.20,0.02],[0.48,by+bh+0.64,0.16],0.018,0.015,8),0xd9be90)
 const blade=new T.BoxGeometry(0.092,0.24,0.018)
 blade.rotateZ(-0.46); blade.rotateY(-0.28)
 blade.translate(0.14,by+0.31,0.04)
 addPart(wParts,blade,0xe2ca9d)
 // Wooden & corrugated washboard leaning against the right firestone (x=0.72, z=0.34).
 const wbMat=new T.Matrix4().compose(
  new T.Vector3(0.72,0.28,0.34),
  new T.Quaternion().setFromEuler(new T.Euler(-0.34,-0.52,0)),
  new T.Vector3(1,1,1)
 )
 for(const sx of [-0.15,0.15]){
  const rail=new T.BoxGeometry(0.036,0.62,0.026)
  rail.translate(sx,0,0); rail.applyMatrix4(wbMat)
  addPart(wParts,rail,0x8b6944)
 }
 for(const [ry,rh] of [[0.24,0.09],[-0.26,0.05]]){
  const bar=new T.BoxGeometry(0.32,rh,0.028)
  bar.translate(0,ry,0); bar.applyMatrix4(wbMat)
  addPart(wParts,bar,0x97734c)
 }
 const scrubPlate=new T.BoxGeometry(0.27,0.38,0.016)
 scrubPlate.translate(0,-0.02,0); scrubPlate.applyMatrix4(wbMat)
 addPart(wParts,scrubPlate,0x9ea5aa)
 // Stacked dry cedar fire-chips ready to feed under the belly (front-left).
 for(let c=0;c<12;c++){
  const ang=c*0.58,r=0.10+(c%3)*0.07
  const chip=new T.BoxGeometry(0.14,0.022,0.048)
  chip.rotateY(ang); chip.rotateZ((c%2?0.12:-0.08))
  chip.translate(-0.56+cos(ang)*r,0.03+(c%4)*0.018,0.56+sin(ang)*r)
  addPart(wParts,chip,c%2?0xd7b685:0xc29c6a)
 }
 // Folded bleached linen stack on the left flat granite rock.
 const linen=new T.BoxGeometry(0.34,0.09,0.26)
 linen.rotateY(0.35); linen.translate(-0.96,0.21,0.22)
 addPart(wParts,linen,0xe8e2d4)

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
  hearth.dispose()
  for(const d of disposables)d.dispose()
 })
}
