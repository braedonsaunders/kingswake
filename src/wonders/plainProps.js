// Bespoke PBR props for the One-Metre Test Plain-stop upgrades (yearArt.js / stopArt.js standard).
// All materials & base textures are cached singletons in stopArt.js so each upgraded stop stays
// strictly within <= +3 draw calls and <= +0.1 ms, WebGL + WebGPU compatible.
import * as T from 'three'
import {
 addPart,mergeParts,beamGeo,onKitClose,
 sharedMetalMaterial,sharedWatchDialMaterial,
 makeGraniteInstanced,getGraniteGeo
} from './stopArt.js'

const {PI,sin,cos,max,min}=Math

// ── Quitting-Time Rock (quitting-time-rock) ──────────────────────────────────
// Shoulder-high Lake Nipissing granite boulder right beside the road bearing a
// hand-brushed lime-whitewash pocket watch stuck at 4:15, plus foreman Gilles's
// galvanized-tin whitewash pail, hog-bristle lime brush, and dented tin lunchbox.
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

 // 3. Foreman Gilles's galvanized-tin whitewash pail, lime-caked flat brush & dented lunchbox (1 draw).
 const mParts=[]
 const bx=-0.64,bz=0.74
 // Tapered galvanized tin bucket with rolled lip, pressed swage beads & wire bail.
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
 // Wide whitewash brush resting across the top rim of the bucket (wood handle + tin ferrule + lime bristles).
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

 // Dented tin foreman's lunchbox tucked beside the whitewash pail (domed lid + wire clasp).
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
