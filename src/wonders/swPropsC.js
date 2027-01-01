// South-West & the king’s road/64 Country 1-metre PBR props (Batch C).
// St-Charles Stone Creamery: creamery-windmill, creamery-cheese-press, creamery-milk-stand.
// Shared cached PBR materials from stopArt.js, WebGPU-native standard materials.
import * as T from 'three'
import {
 addPart,mergeParts,beamGeo,onKitClose,
 sharedTimberMaterial,sharedMetalMaterial,sharedPaintedWoodMaterial,
 sharedSignboardMaterial,makeGraniteInstanced
} from './stopArt.js'

const {PI,sin,cos}=Math

function makeCanvasTex(w,h,draw){
 if(typeof document==='undefined')return null
 const c=document.createElement('canvas')
 c.width=w;c.height=h
 draw(c.getContext('2d'),w,h)
 const tex=new T.CanvasTexture(c)
 tex.colorSpace=T.SRGBColorSpace
 tex.anisotropy=4
 tex.needsUpdate=true
 return tex
}

let creamLanternMat=null
function sharedCreamLanternMaterial(){
 if(creamLanternMat)return creamLanternMat
 creamLanternMat=new T.MeshStandardMaterial({
  name:'Shared creamery amber lantern glass',
  color:0xffd584,
  emissive:new T.Color(0xff9e32),
  emissiveIntensity:2.3,
  roughness:0.16,
  metalness:0.05
 })
 creamLanternMat.userData.shared=true
 return creamLanternMat
}

// Engraved brass plaque mounted on the cedar lectern beside the twin-screw curd press.
let pressPlaqueMat=null
function sharedPressPlaqueMaterial(){
 if(pressPlaqueMat)return pressPlaqueMat
 const map=makeCanvasTex(512,256,(ctx,w,h)=>{
  const bg=ctx.createLinearGradient(0,0,0,h)
  bg.addColorStop(0,'#4b3b25');bg.addColorStop(1,'#332617')
  ctx.fillStyle=bg;ctx.fillRect(0,0,w,h)
  ctx.strokeStyle='#d6af5e';ctx.lineWidth=6;ctx.strokeRect(12,12,w-24,h-24)
  ctx.strokeStyle='rgba(214,175,94,0.45)';ctx.lineWidth=2;ctx.strokeRect(22,22,w-44,h-44)
  for(const [rx,ry] of [[28,28],[w-28,28],[28,h-28],[w-28,h-28]]){
   ctx.fillStyle='#bb9344';ctx.beginPath();ctx.arc(rx,ry,6,0,PI*2);ctx.fill()
  }
  ctx.fillStyle='#f6e6bc';ctx.textAlign='center';ctx.textBaseline='middle'
  ctx.font='bold 34px Georgia, serif'
  ctx.fillText('ST-CHARLES CURD PRESS',w*0.5,84)
  ctx.fillStyle='#e2c37c';ctx.font='bold 22px Georgia, serif'
  ctx.fillText('TWO HANDS ON THE SCREW-BARS',w*0.5,146)
  ctx.fillStyle='rgba(246,230,188,0.88)';ctx.font='italic 19px Georgia, serif'
  ctx.fillText('Turn level together for the dark cellar rounds',w*0.5,198)
 })
 pressPlaqueMat=new T.MeshStandardMaterial({
  name:'Shared creamery press brass plaque',
  map,
  roughness:0.44,
  metalness:0.54
 })
 pressPlaqueMat.userData.shared=true
 return pressPlaqueMat
}

// Painted wooden tail-vane signboard on the 8.4 m creamery windmill tower.
let vaneSignMat=null
function sharedVaneSignMaterial(){
 if(vaneSignMat)return vaneSignMat
 const map=makeCanvasTex(512,256,(ctx,w,h)=>{
  ctx.fillStyle='#8c2d23';ctx.fillRect(0,0,w,h)
  ctx.strokeStyle='#efe2c4';ctx.lineWidth=8;ctx.strokeRect(14,14,w-28,h-28)
  ctx.fillStyle='#f5ebd2';ctx.textAlign='center';ctx.textBaseline='middle'
  ctx.font='bold 54px Georgia, serif'
  ctx.fillText('ST-CHARLES',w*0.5,96)
  ctx.fillStyle='#e7c677';ctx.font='bold 34px Georgia, serif'
  ctx.fillText('CREAMERY · GUILD',w*0.5,174)
 })
 vaneSignMat=new T.MeshStandardMaterial({
  name:'Shared creamery windmill tail vane',
  map,
  roughness:0.78,
  metalness:0.05
 })
 vaneSignMat.userData.shared=true
 return vaneSignMat
}

function addBox(parts,w,h,d,x,y,z,hex,rx=0,ry=0,rz=0){
 const g=new T.BoxGeometry(w,h,d)
 if(rx)g.rotateX(rx)
 if(ry)g.rotateY(ry)
 if(rz)g.rotateZ(rz)
 g.translate(x,y,z)
 addPart(parts,g,hex)
}

// Helper: builds a flush vertex-colored cedar backing box for a lectern plaque.
function buildLecternFrame(w,h,d,hex){
 const parts=[]
 addBox(parts,w,h,d,0,0,0,hex)
 return mergeParts(parts)
}

// ---------------------------------------------------------------------------
// 1. Timber Windmill & Copper Creamery Water-Tower ('creamery-windmill')
// 8.4 m silhouette seen 350+ m down the king’s road: four-legged X-braced timber
// derrick, iron-hooped cedar cooling tank, verdigris copper conical cap,
// 8-blade wooden fan-wheel, painted tail-vane, and granite pump-trough base.
// ---------------------------------------------------------------------------
export function creameryWindmill(m,far,kit){
 if(far||!kit){
  m.beam('oak',0x7b5f45,[-1.0,0,-1.0],[-0.45,6.4,-0.45],0.11,0.08)
  m.beam('oak',0x7b5f45,[1.0,0,-1.0],[0.45,6.4,-0.45],0.11,0.08)
  m.beam('oak',0x7b5f45,[-1.0,0,1.0],[-0.45,6.4,0.45],0.11,0.08)
  m.beam('oak',0x7b5f45,[1.0,0,1.0],[0.45,6.4,0.45],0.11,0.08)
  m.box('oak',0x6c523a,0,4.9,0,1.55,1.55,1.55)
  m.box('plain',0x4c7c69,0,6.05,0,1.72,0.55,1.72)
  m.box('plain',0xdccca8,0,7.55,0.65,2.6,2.6,0.14)
  m.box('plain',0x8c2d23,0,7.55,-1.25,0.12,0.72,1.6)
  return
 }

 const host=new T.Group()
 host.name='Creamery windmill tower'
 host.position.set(m.x,m.y,m.z)
 host.rotation.y=m.a||0
 kit.root.add(host)

 const disposables=[]
 const timberParts=[]
 const metalParts=[]
 const paintParts=[]

 // 1. Four pink Shield granite pier footings + central pump-well stone (1 instanced draw)
 const granite=makeGraniteInstanced([
  {x:-1.18,y:0.06,z:-1.18,sx:0.52,sy:0.24,sz:0.52,ry:0.2,color:0xa48c81},
  {x:1.18,y:0.06,z:-1.18,sx:0.52,sy:0.24,sz:0.52,ry:1.1,color:0x9b8378},
  {x:-1.18,y:0.06,z:1.18,sx:0.52,sy:0.24,sz:0.52,ry:2.0,color:0xa78f84},
  {x:1.18,y:0.06,z:1.18,sx:0.52,sy:0.24,sz:0.52,ry:0.6,color:0x967f75},
  {x:0,y:0.04,z:0.15,sx:0.95,sy:0.20,sz:0.95,ry:0.4,color:0xa28a7f}
 ],{seed:831,detail:3,castShadow:true,name:'Windmill granite footings'})
 host.add(granite)

 // 2. Four tapered cedar derrick corner legs (y = 0.08 -> 6.45 m) + girts & X-bracing
 const corners=[[-1,-1],[1,-1],[1,1],[-1,1]]
 const rAt=y=>1.16+(0.44-1.16)*(y/6.45)
 for(const [sx,sz] of corners){
  addPart(timberParts,beamGeo([sx*1.16,0.08,sz*1.16],[sx*0.44,6.45,sz*0.44],0.105,0.074,8),0x7c5f44)
 }
 // Horizontal girts & X-braces at three tiers (y = 1.85, 3.75, 5.85)
 const tiers=[[0.30,1.95],[1.95,3.85],[3.85,5.95]]
 for(const [y0,y1] of tiers){
  const r0=rAt(y0),r1=rAt(y1)
  for(let i=0;i<4;i++){
   const [ax,az]=corners[i],[bx,bz]=corners[(i+1)%4]
   addPart(timberParts,beamGeo([ax*r1,y1,az*r1],[bx*r1,y1,bz*r1],0.056,0.056,6),0x886a4d)
   // Keep lower front face open for pump access, X-brace other panels
   if(y0>1.0||i!==2){
    addPart(timberParts,beamGeo([ax*r0,y0,az*r0],[bx*r1,y1,bz*r1],0.036,0.036,5),0x6e533a)
    addPart(timberParts,beamGeo([bx*r0,y0,bz*r0],[ax*r1,y1,az*r1],0.036,0.036,5),0x6e533a)
   }
  }
 }
 // Timber maintenance ladder climbing the right flank (+x face)
 for(const lz of [-0.26,0.26]){
  addPart(timberParts,beamGeo([1.14,0.12,lz],[0.62,4.35,lz],0.034,0.030,6),0x8c6d4e)
 }
 for(let r=0;r<12;r++){
  const t=(r+0.5)/12
  const lx=1.14+(0.62-1.14)*t,ly=0.12+(4.35-0.12)*t
  addPart(timberParts,beamGeo([lx,ly,-0.28],[lx,ly,0.28],0.018,0.018,5),0xa08160)
 }

 // 3. Elevated cedar-stave milk-cooling water tank (y = 3.95..5.65 m) + 5 forged iron hoops + copper cap
 addBox(timberParts,1.88,0.12,1.88,0,3.92,0,0x6a4f38)
 const tankBody=new T.CylinderGeometry(0.76,0.80,1.62,16)
 tankBody.translate(0,4.78,0)
 addPart(timberParts,tankBody,0x856648)
 for(let h=0;h<5;h++){
  const hoop=new T.TorusGeometry(0.805-h*0.008,0.018,7,22)
  hoop.rotateX(PI/2);hoop.translate(0,4.12+h*0.32,0)
  addPart(metalParts,hoop,0x3a3836)
 }
 // Verdigris copper conical cupola roof over the cooling tank
 const capCone=new T.ConeGeometry(0.96,0.68,16)
 capCone.translate(0,5.92,0)
 addPart(paintParts,capCone,0x497966)
 const capRim=new T.TorusGeometry(0.94,0.028,7,22)
 capRim.rotateX(PI/2);capRim.translate(0,5.60,0)
 addPart(metalParts,capRim,0x5a8d78)

 // 4. Central vertical iron riser pump-pipe, hand-brake furling lever & chilled splash trough at 1 m
 addPart(metalParts,beamGeo([0,0.16,0],[0,4.05,0],0.055,0.050,10),0x3e3c3a)
 addPart(metalParts,beamGeo([0.14,0.95,0.10],[0.14,6.40,0.10],0.014,0.014,6),0x484543)
 // Cast-iron furling brake quadrant & red-tipped handle at y = 1.15 m
 addBox(metalParts,0.22,0.44,0.12,0.44,0.92,0.62,0x3b3937)
 addPart(metalParts,beamGeo([0.44,0.96,0.62],[0.86,1.38,0.88],0.024,0.020,6),0x444240)
 addPart(paintParts,beamGeo([0.74,1.26,0.80],[0.90,1.42,0.90],0.028,0.026,6),0x9c2c22)
 // Brass discharge spout & cedar cooling catch-tub at ground level
 addPart(metalParts,beamGeo([0,0.95,0.04],[0,0.88,0.46],0.032,0.028,8),0xc99f4c)
 const tub=new T.CylinderGeometry(0.36,0.32,0.48,14)
 tub.translate(0,0.36,0.52)
 addPart(timberParts,tub,0x7d5e42)
 const tubWater=new T.CylinderGeometry(0.32,0.32,0.04,14)
 tubWater.translate(0,0.56,0.52)
 addPart(paintParts,tubWater,0x4c7989)

 // 5. Turntable head (y = 6.55..7.65 m), 8-blade wooden wind-wheel (r = 1.48 m) & painted tail-vane!
 addPart(metalParts,beamGeo([0,6.25,0],[0,7.55,0],0.075,0.068,10),0x3e3c3a)
 const headBox=new T.CylinderGeometry(0.20,0.20,0.72,10)
 headBox.rotateX(PI/2);headBox.translate(0,7.55,0.14)
 addPart(metalParts,headBox,0x42403e)
 // Wind-wheel rim rings + 8 angled cream-and-red painted wooden sail blades
 const wz=0.58
 for(const rad of [0.58,1.32]){
  const rim=new T.TorusGeometry(rad,0.022,7,24)
  rim.translate(0,7.55,wz)
  addPart(metalParts,rim,0x3c3a38)
 }
 const hub=new T.CylinderGeometry(0.14,0.14,0.16,12)
 hub.rotateX(PI/2);hub.translate(0,7.55,wz)
 addPart(metalParts,hub,0xc79d4b)
 for(let i=0;i<8;i++){
  const a=i*(PI*2/8)+0.22
  // Radial steel spoke
  addPart(metalParts,beamGeo([0,7.55,wz],[cos(a)*1.46,7.55+sin(a)*1.46,wz],0.018,0.015,6),0x403e3c)
  // Angled painted wooden fan blade
  const bx=cos(a)*0.96,by=7.55+sin(a)*0.96
  const gBlade=new T.BoxGeometry(0.92,0.34,0.026)
  gBlade.rotateX(0.32)
  gBlade.rotateZ(a)
  gBlade.translate(bx,by,wz+0.02)
  addPart(paintParts,gBlade,i%2?0xede0c2:0x9e2d24)
 }
 // Rear tail-vane spar + double-sided painted 'ST-CHARLES / CREAMERY · GUILD' vane!
 addPart(metalParts,beamGeo([0,7.55,-0.16],[0,7.55,-1.95],0.028,0.022,6),0x3e3c3a)
 const vaneGeo=new T.BoxGeometry(0.036,0.78,1.42)
 disposables.push(vaneGeo)
 const vaneMesh=new T.Mesh(vaneGeo,sharedVaneSignMaterial())
 vaneMesh.position.set(0,7.58,-1.36)
 vaneMesh.castShadow=true
 host.add(vaneMesh)

 const tGeo=mergeParts(timberParts),mGeo=mergeParts(metalParts),pGeo=mergeParts(paintParts)
 disposables.push(tGeo,mGeo,pGeo)
 const tMesh=new T.Mesh(tGeo,sharedTimberMaterial())
 tMesh.castShadow=tMesh.receiveShadow=true
 host.add(tMesh)
 const mMesh=new T.Mesh(mGeo,sharedMetalMaterial())
 mMesh.castShadow=mMesh.receiveShadow=true
 host.add(mMesh)
 const pMesh=new T.Mesh(pGeo,sharedPaintedWoodMaterial())
 pMesh.castShadow=pMesh.receiveShadow=true
 host.add(pMesh)

 onKitClose(kit,()=>{for(const d of disposables)d.dispose()})
}

// ---------------------------------------------------------------------------
// 2. Twin-Screw Oak Curd & Cheddar Press + Curing Rack ('creamery-cheese-press')
// Courtyard centerpiece & 2-player mechanic: heavy white-oak mortised frame,
// twin vertical iron lead-screws with brass capstan nuts & ash cross-bars,
// iron-hooped cedar curd-vat, copper whey trough, 3 stacked wax-rind cheddar
// wheels on a side curing rack, and a flush cedar-framed engraved brass plaque.
// ---------------------------------------------------------------------------
export function creameryCheesePress(m,far,kit){
 if(far||!kit){
  m.box('oak',0x7c5e42,0,1.05,0,2.05,2.05,0.88)
  m.box('plain',0xe2b64e,-1.35,0.82,0,0.75,0.95,0.68)
  return
 }

 const host=new T.Group()
 host.name='Creamery cheese press'
 host.position.set(m.x,m.y,m.z)
 host.rotation.y=m.a||0
 kit.root.add(host)

 const disposables=[]
 const timberParts=[]
 const metalParts=[]
 const paintParts=[]

 // 1. Pink Shield granite plinth slabs grounding the press (1 instanced draw)
 const granite=makeGraniteInstanced([
  {x:0,y:0.04,z:0,sx:1.52,sy:0.18,sz:0.92,ry:0.04,color:0xa68e83},
  {x:-1.38,y:0.03,z:-0.05,sx:0.72,sy:0.16,sz:0.64,ry:0.18,color:0x9b8378}
 ],{seed:832,detail:3,castShadow:true,name:'Press granite plinth'})
 host.add(granite)

 // 2. Heavy white-oak twin-post press frame + thick bed beam + mortised crown header
 for(const sx of [-0.88,0.88]){
  addBox(timberParts,0.22,2.14,0.24,sx,1.15,0,0x7d5f43)
  addBox(timberParts,0.28,0.16,0.92,sx,0.18,0,0x6a4f37)
  // Knee braces into bed beam
  addPart(timberParts,beamGeo([sx,0.24,-0.36],[sx,0.64,0],0.064,0.060,6),0x88694c)
  addPart(timberParts,beamGeo([sx,0.24,0.36],[sx,0.64,0],0.064,0.060,6),0x88694c)
  // Iron tie-straps bolting crown header
  addBox(metalParts,0.26,0.08,0.28,sx,2.10,0,0x3a3836)
 }
 // Massive press bed & mortised crown header beam
 addBox(timberParts,2.12,0.16,0.74,0,0.68,0,0x856649)
 addBox(timberParts,2.24,0.24,0.30,0,2.12,0,0x795b40)
 // Moving heavy oak follower platen beam resting on the curd vat
 addBox(timberParts,1.48,0.16,0.52,0,1.44,0,0x8d6e50)

 // 3. Twin vertical turned iron lead-screws, brass capstan nuts & projecting ash turn-bars!
 for(const sx of [-0.46,0.46]){
  addPart(metalParts,beamGeo([sx,1.42,0],[sx,2.46,0],0.044,0.044,12),0x484644)
  // Threaded collar ridges
  for(let r=0;r<7;r++){
   const th=new T.TorusGeometry(0.048,0.008,6,14)
   th.rotateX(PI/2);th.translate(sx,1.56+r*0.12,0)
   addPart(metalParts,th,0x5a5754)
  }
  // Turned brass capstan nut riding beneath the crown header
  const nut=new T.CylinderGeometry(0.11,0.11,0.14,8)
  nut.translate(sx,1.88,0)
  addPart(metalParts,nut,0xd2a74f)
  // Long projecting ash screw-turn bar (two hands turning together!)
  const dir=sx<0?-1:1
  addPart(timberParts,beamGeo([sx-dir*0.12,1.88,0],[sx+dir*0.76,1.86,0.42],0.028,0.024,8),0xa78964)
  addPart(paintParts,beamGeo([sx+dir*0.54,1.865,0.30],[sx+dir*0.74,1.86,0.41],0.030,0.028,8),0x9e2d24)
 }

 // 4. Iron-hooped cedar curd-vat cylinder + golden cheddar wheel emerging + hammered copper whey trough
 const vat=new T.CylinderGeometry(0.36,0.38,0.54,18)
 vat.translate(0,1.06,0)
 addPart(timberParts,vat,0x8b6c4e)
 for(const hy of [0.88,1.06,1.24]){
  const hoop=new T.TorusGeometry(0.382,0.016,7,20)
  hoop.rotateX(PI/2);hoop.translate(0,hy,0)
  addPart(metalParts,hoop,0x3c3a38)
 }
 // Warm golden-yellow cheddar curd block peeking under the oak follower disc
 const curd=new T.CylinderGeometry(0.33,0.33,0.12,16)
 curd.translate(0,1.34,0)
 addPart(paintParts,curd,0xe8bd54)
 // Hammered copper whey drip-tray & spout pouring into a wooden catch-bucket
 addBox(metalParts,1.08,0.05,0.68,0,0.78,0.02,0xb87243)
 addBox(metalParts,0.20,0.06,0.24,0,0.76,0.42,0xc57d4b)
 const wheyBucket=new T.CylinderGeometry(0.20,0.16,0.34,12)
 wheyBucket.translate(0,0.32,0.52)
 addPart(timberParts,wheyBucket,0x7e6043)
 const wheyPool=new T.CylinderGeometry(0.18,0.18,0.03,12)
 wheyPool.translate(0,0.46,0.52)
 addPart(paintParts,wheyPool,0xf0dca0)

 // 5. Cedar cheese-curing rack on the left (-x) holding THREE 80-lb waxed yellow cheddar wheels!
 const rx=-1.42
 for(const sx of [rx-0.30,rx+0.30]){
  for(const sz of [-0.26,0.26]){
   addPart(timberParts,beamGeo([sx,0.12,sz],[sx,1.32,sz],0.036,0.034,6),0x7c5f44)
  }
 }
 for(const [sy,col,wax] of [[0.46,0xd97d32,0xa64e1c],[0.88,0xcbd0c8,0x7e8f94],[1.26,0xe6d6b0,0xb69554]]){
  addBox(timberParts,0.72,0.048,0.62,rx,sy-0.03,0,0x8c6d4e)
  const wheel=new T.CylinderGeometry(0.24,0.24,0.22,16)
  wheel.translate(rx,sy+0.11,0)
  addPart(paintParts,wheel,col)
  // Crimson wax parish seal band round the cheddar equator
  const seal=new T.TorusGeometry(0.243,0.015,6,18)
  seal.rotateX(PI/2);seal.translate(rx,sy+0.11,0)
  addPart(paintParts,seal,wax)
 }

 // 6. Grounded dark-cedar lectern at front-right holding the flush engraved brass plaque
 const px=1.24,py=0.98,pz=0.96
 addPart(timberParts,beamGeo([px,0.02,pz],[px,py-0.02,pz],0.042,0.036,6),0x75593f)
 const lecternHead=new T.Group()
 lecternHead.position.set(px,py,pz)
 lecternHead.rotation.order='YXZ'
 lecternHead.rotation.set(-0.34,-0.28,0)
 const backGeo=buildLecternFrame(0.50,0.28,0.032,0x5a422d)
 const plGeo=new T.PlaneGeometry(0.45,0.23)
 disposables.push(backGeo,plGeo)
 const backMesh=new T.Mesh(backGeo,sharedTimberMaterial())
 backMesh.castShadow=backMesh.receiveShadow=true
 lecternHead.add(backMesh)
 const plaque=new T.Mesh(plGeo,sharedPressPlaqueMaterial())
 plaque.position.set(0,0,0.018)
 lecternHead.add(plaque)
 host.add(lecternHead)

 const tGeo=mergeParts(timberParts),mGeo=mergeParts(metalParts),pGeo=mergeParts(paintParts)
 disposables.push(tGeo,mGeo,pGeo)
 const tMesh=new T.Mesh(tGeo,sharedTimberMaterial())
 tMesh.castShadow=tMesh.receiveShadow=true
 host.add(tMesh)
 const mMesh=new T.Mesh(mGeo,sharedMetalMaterial())
 mMesh.castShadow=mMesh.receiveShadow=true
 host.add(mMesh)
 const pMesh=new T.Mesh(pGeo,sharedPaintedWoodMaterial())
 pMesh.castShadow=pMesh.receiveShadow=true
 host.add(pMesh)

 onKitClose(kit,()=>{for(const d of disposables)d.dispose()})
}

// ---------------------------------------------------------------------------
// 3. the king’s road Milk-Can Weigh-Stand & Parish Sign ('creamery-milk-stand')
// Roadside timber loading dock, roofed cedar weigh-canopy, 5 gleaming tinned
// 8-gallon milk cans with arched handles & brass lids, suspended brass
// steelyard beam scale, hanging amber lantern, and double-sided parish sign.
// ---------------------------------------------------------------------------
export function creameryMilkStand(m,far,kit){
 if(far||!kit){
  m.box('oak',0x7a5d42,0,0.42,0,3.3,0.82,1.25)
  m.beam('oak',0x7a5d42,[-1.5,0,0],[-1.5,3.3,0],0.11,0.09)
  m.beam('oak',0x7a5d42,[1.5,0,0],[1.5,3.3,0],0.11,0.09)
  m.box('oak',0x5c4633,0,3.45,0,3.6,0.42,1.5)
  m.box('oak',0x4b3828,0,2.78,0,2.9,0.78,0.08)
  return
 }

 const host=new T.Group()
 host.name='Creamery milk-can weigh-stand'
 host.position.set(m.x,m.y,m.z)
 host.rotation.y=m.a||0
 kit.root.add(host)

 const disposables=[]
 const timberParts=[]
 const metalParts=[]
 const paintParts=[]

 // 1. Sturdy timber roadside loading platform (3.3 m wide, 0.78 m deck height) + corner posts
 for(const sx of [-1.52,1.52]){
  for(const sz of [-0.52,0.52]){
   addPart(timberParts,beamGeo([sx,0,sz],[sx,0.78,sz],0.088,0.084,8),0x6d523a)
  }
  // Tall front canopy masts rising to 3.35 m + diagonal knee braces
  addPart(timberParts,beamGeo([sx,0.76,0],[sx,3.36,0],0.105,0.092,8),0x7d6045)
  addPart(timberParts,beamGeo([sx,2.78,0],[sx*1.16,3.26,0],0.056,0.054,6),0x886a4d)
  addBox(metalParts,0.22,0.06,0.22,sx,3.18,0,0x3c3a38)
 }
 // Plank deck & side ledger rails
 addBox(timberParts,3.32,0.10,1.22,0,0.78,0,0x856649)
 addBox(timberParts,3.34,0.12,0.08,0,0.68,0.56,0x6e533a)
 addBox(timberParts,3.34,0.12,0.08,0,0.68,-0.56,0x6e533a)
 // Shingled gable canopy roof & ridge cap
 addPart(timberParts,beamGeo([-1.82,3.26,0],[1.82,3.26,0],0.10,0.10,8),0x7e6146)
 addBox(timberParts,3.76,0.06,0.86,0,3.52,-0.34,0x634d38,0.44,0,0)
 addBox(timberParts,3.76,0.06,0.86,0,3.52,0.34,0x6d553f,-0.44,0,0)
 addBox(timberParts,3.80,0.07,0.12,0,3.72,0,0x584432)

 // 2. Five gleaming tinned-steel 8-gallon dairy milk cans lined up on the weigh deck!
 const cans=[
  [-1.12,0.02,0.12],[-0.62,-0.12,-0.08],[-0.14,0.08,0.06],
  [0.54,0.18,0.0], // Can #4 sitting right beneath the brass steelyard scale!
  [1.08,-0.08,0.18]
 ]
 for(const [idx,[cx,cz,ry]] of cans.entries()){
  const y0=0.83
  // Lower tinned cylindrical body + rolled bottom chime ring
  const body=new T.CylinderGeometry(0.165,0.172,0.42,14)
  body.translate(cx,y0+0.21,cz)
  addPart(metalParts,body,idx===3?0xcad2d8:0xbcc5cc)
  const chime=new T.TorusGeometry(0.172,0.012,6,16)
  chime.rotateX(PI/2);chime.translate(cx,y0+0.02,cz)
  addPart(metalParts,chime,0x8c969e)
  // Tapered breast shoulder + narrow milk-can neck
  const breast=new T.CylinderGeometry(0.095,0.165,0.13,14)
  breast.translate(cx,y0+0.485,cz)
  addPart(metalParts,breast,0xc4cdd4)
  const neck=new T.CylinderGeometry(0.095,0.095,0.08,14)
  neck.translate(cx,y0+0.585,cz)
  addPart(metalParts,neck,0xb2bcc4)
  // Domed plug-lid with brass pull-loop on top
  const lid=new T.CylinderGeometry(0.105,0.108,0.042,14)
  lid.translate(cx,y0+0.635,cz)
  addPart(metalParts,lid,idx===3?0xd8b156:0xaab4bc)
  // Twin arched side grab-handles
  for(const side of [-1,1]){
   const hx=cx+cos(ry)*side*0.16,hz=cz+sin(ry)*side*0.16
   addPart(metalParts,beamGeo([hx,y0+0.44,hz],[hx+cos(ry)*side*0.03,y0+0.52,hz+sin(ry)*side*0.03],0.010,0.010,5),0x7c868e)
  }
  // Red parish dairy tag band painted around Can #4 (the clue can!)
  if(idx===3){
   const tag=new T.TorusGeometry(0.168,0.014,6,16)
   tag.rotateX(PI/2);tag.translate(cx,y0+0.26,cz)
   addPart(paintParts,tag,0xa42e24)
  }
 }

 // 3. Hanging brass steelyard beam scale suspended above Can #4!
 const sx=0.54,sz=0.18
 addPart(metalParts,beamGeo([sx,2.24,sz],[sx,1.92,sz],0.010,0.010,6),0x3c3a38)
 addPart(metalParts,beamGeo([sx-0.38,1.92,sz],[sx+0.44,1.90,sz],0.015,0.013,6),0xd4aa52)
 addPart(metalParts,beamGeo([sx-0.22,1.92,sz],[sx-0.22,1.62,sz],0.009,0.009,5),0x403e3c)
 // Sliding brass poise counter-weight on the steelyard arm
 const poise=new T.CylinderGeometry(0.038,0.044,0.09,10)
 poise.translate(sx+0.28,1.82,sz)
 addPart(metalParts,poise,0xdcb358)

 // 4. Wrought-iron roadside amber lantern bracket on the right mast (+x)
 addPart(metalParts,beamGeo([1.52,2.72,0],[2.06,2.72,0],0.018,0.016,6),0x3c3a38)
 addPart(metalParts,beamGeo([1.52,2.38,0],[1.88,2.72,0],0.014,0.014,6),0x403e3c)
 const lx=2.00,ly=2.45
 addPart(metalParts,beamGeo([lx,2.72,0],[lx,ly+0.16,0],0.010,0.010,5),0x3a3836)
 const hood=new T.ConeGeometry(0.13,0.11,6)
 hood.translate(lx,ly+0.13,0)
 addPart(metalParts,hood,0x3b3937)
 const cup=new T.CylinderGeometry(0.09,0.075,0.055,6)
 cup.translate(lx,ly-0.13,0)
 addPart(metalParts,cup,0x3b3937)
 const core=new T.CylinderGeometry(0.068,0.064,0.18,10)
 core.translate(lx,ly,0)
 disposables.push(core)
 host.add(new T.Mesh(core,sharedCreamLanternMaterial()))

 // 5. Framed double-sided the king’s road signboard suspended cleanly beneath the header
 addBox(timberParts,2.82,0.065,0.082,0,3.04,0,0x634d38)
 addBox(timberParts,2.82,0.065,0.082,0,2.24,0,0x634d38)
 addBox(timberParts,0.065,0.86,0.082,-1.38,2.64,0,0x634d38)
 addBox(timberParts,0.065,0.86,0.082,1.38,2.64,0,0x634d38)
 const boardGeo=new T.BoxGeometry(2.70,0.74,0.054)
 disposables.push(boardGeo)
 const board=new T.Mesh(
  boardGeo,
  sharedSignboardMaterial('st-charles-creamery-sign','ST-CHARLES','CREAMERY · HWY 535',1117)
 )
 board.position.set(0,2.64,0)
 board.castShadow=board.receiveShadow=true
 host.add(board)

 const tGeo=mergeParts(timberParts),mGeo=mergeParts(metalParts),pGeo=mergeParts(paintParts)
 disposables.push(tGeo,mGeo,pGeo)
 const tMesh=new T.Mesh(tGeo,sharedTimberMaterial())
 tMesh.castShadow=tMesh.receiveShadow=true
 host.add(tMesh)
 const mMesh=new T.Mesh(mGeo,sharedMetalMaterial())
 mMesh.castShadow=mMesh.receiveShadow=true
 host.add(mMesh)
 const pMesh=new T.Mesh(pGeo,sharedPaintedWoodMaterial())
 pMesh.castShadow=pMesh.receiveShadow=true
 host.add(pMesh)

 onKitClose(kit,()=>{for(const d of disposables)d.dispose()})
}
