// South-West Country (Highways 535 & 64, French River) 1-metre PBR props (Batch B).
// Lantern Travelling Fair: fairground-capstan, fairground-bell-striker, fairground-gate.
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

let fairLanternMat=null
function sharedFairLanternMaterial(){
 if(fairLanternMat)return fairLanternMat
 fairLanternMat=new T.MeshStandardMaterial({
  name:'Shared fairground amber lantern glass',
  color:0xffd584,
  emissive:new T.Color(0xff9e32),
  emissiveIntensity:2.3,
  roughness:0.16,
  metalness:0.05
 })
 fairLanternMat.userData.shared=true
 return fairLanternMat
}

// Engraved brass capstan instruction plaque mounted beside the fairground capstan.
let capstanPlaqueMat=null
function sharedCapstanPlaqueMaterial(){
 if(capstanPlaqueMat)return capstanPlaqueMat
 const map=makeCanvasTex(512,256,(ctx,w,h)=>{
  const bg=ctx.createLinearGradient(0,0,0,h)
  bg.addColorStop(0,'#4c3c27');bg.addColorStop(1,'#342819')
  ctx.fillStyle=bg;ctx.fillRect(0,0,w,h)
  ctx.strokeStyle='#d4ad5c';ctx.lineWidth=6;ctx.strokeRect(12,12,w-24,h-24)
  ctx.strokeStyle='rgba(212,173,92,0.45)';ctx.lineWidth=2;ctx.strokeRect(22,22,w-44,h-44)
  for(const [rx,ry] of [[28,28],[w-28,28],[28,h-28],[w-28,h-28]]){
   ctx.fillStyle='#b89042';ctx.beginPath();ctx.arc(rx,ry,6,0,PI*2);ctx.fill()
  }
  ctx.fillStyle='#f5e4b8';ctx.textAlign='center';ctx.textBaseline='middle'
  ctx.font='bold 36px Georgia, serif'
  ctx.fillText('LANTERN CAPSTAN',w*0.5,86)
  ctx.fillStyle='#dfc17a';ctx.font='bold 22px Georgia, serif'
  ctx.fillText('TWO HANDS ON THE ASH BARS',w*0.5,148)
  ctx.fillStyle='rgba(245,228,184,0.86)';ctx.font='italic 19px Georgia, serif'
  ctx.fillText('Haul the ridge-pole taut to ring the bell',w*0.5,198)
 })
 capstanPlaqueMat=new T.MeshStandardMaterial({
  name:'Shared fairground capstan brass plaque',
  map,
  roughness:0.44,
  metalness:0.54
 })
 capstanPlaqueMat.userData.shared=true
 return capstanPlaqueMat
}

// Painted vertical test-your-strength scale board for the High-Striker tower.
// Canvas 256x1920 (1:7.5 aspect) matches 0.60x4.50 m board with natural 1:1 letter proportions!
let strikerBoardMat=null
function sharedStrikerBoardMaterial(){
 if(strikerBoardMat)return strikerBoardMat
 const map=makeCanvasTex(256,1920,(ctx,w,h)=>{
  const bg=ctx.createLinearGradient(0,0,0,h)
  bg.addColorStop(0,'#f4e8ca');bg.addColorStop(0.5,'#e9d9b6');bg.addColorStop(1,'#dac79e')
  ctx.fillStyle=bg;ctx.fillRect(0,0,w,h)
  // Festive crimson vertical border stripes + dark rule
  ctx.fillStyle='#9e2b22'
  ctx.fillRect(0,0,20,h);ctx.fillRect(w-20,0,20,h)
  ctx.strokeStyle='#2f2318';ctx.lineWidth=4
  ctx.strokeRect(22,18,w-44,h-36)
  // Small golden stars at top
  ctx.fillStyle='#c48e29';ctx.textAlign='center';ctx.textBaseline='middle'
  ctx.font='bold 34px Georgia, serif'
  ctx.fillText('★  ★  ★',w*0.5,84)
  // Horizontal graduations & vintage fairground rank marks (1:1 aspect!)
  const marks=[
   [195,'RING BELL!','#9e2b22',30],
   [495,'SHANTYMAN','#2d2219',26],
   [795,'TEAMSTER','#2d2219',28],
   [1095,'MILLHAND','#2d2219',28],
   [1395,'FARM BOY','#2d2219',28],
   [1695,'MILKMAID','#4b3a2c',26]
  ]
  for(const [y,label,col,sz] of marks){
   // Tick rule & side diamonds
   ctx.fillStyle='rgba(45,34,25,0.52)';ctx.fillRect(34,y-72,w-68,5)
   for(const my of [-120,-30,60]){
    if(y+my>120&&y+my<h-50){
     ctx.fillStyle='rgba(158,43,34,0.45)'
     ctx.fillRect(32,y+my,16,4);ctx.fillRect(w-48,y+my,16,4)
    }
   }
   ctx.fillStyle=col;ctx.textAlign='center';ctx.textBaseline='middle'
   ctx.font=`bold ${sz}px Georgia, serif`
   ctx.fillText(label,w*0.5,y)
  }
 })
 strikerBoardMat=new T.MeshStandardMaterial({
  name:'Shared fairground high-striker scale board',
  map,
  roughness:0.78,
  metalness:0.04
 })
 strikerBoardMat.userData.shared=true
 return strikerBoardMat
}

function addBox(parts,w,h,d,x,y,z,hex,rx=0,ry=0,rz=0){
 const g=new T.BoxGeometry(w,h,d)
 if(rx)g.rotateX(rx)
 if(ry)g.rotateY(ry)
 if(rz)g.rotateZ(rz)
 g.translate(x,y,z)
 addPart(parts,g,hex)
}

// ---------------------------------------------------------------------------
// 1. Cedar Fairground Capstan & Striped Tent-Pole ('fairground-capstan')
// Seen 300+ m down the king’s road via tall 7.2 m mast, carnival bunting & amber hoop.
// At 1 m: heavy octagonal iron-hooped maple capstan drum on pink granite collar,
// 4 removable ash push-bars, forged iron pawl teeth, coiled hawser, brass plaque.
// ---------------------------------------------------------------------------
export function fairgroundCapstan(m,far,kit){
 if(far||!kit){
  m.beam('oak',0x8a6d50,[0,0,0],[0,7.2,0],0.14,0.07)
  m.box('oak',0x6d523a,0,0.72,0,1.05,1.1,1.05)
  m.box('plain',0xb43225,0,6.65,0,1.8,0.32,0.12)
  m.box('plain',0xd8a83b,0,5.85,0,2.8,0.22,0.12)
  m.box('lit',0xffb84d,0,5.15,0,0.55,0.28,0.55)
  return
 }

 const host=new T.Group()
 host.name='Fairground capstan'
 host.position.set(m.x,m.y,m.z)
 host.rotation.y=m.a||0
 kit.root.add(host)

 const disposables=[]
 const timberParts=[]
 const metalParts=[]
 const paintParts=[]

 // 1. Pink Shield granite base collar stones (1 instanced draw)
 const granite=makeGraniteInstanced([
  {x:0,y:0.04,z:0,sx:1.25,sy:0.24,sz:1.25,ry:0.3,color:0xa68e83},
  {x:-1.05,y:0.02,z:0.55,sx:0.54,sy:0.20,sz:0.46,ry:1.2,color:0x9b8378},
  {x:1.02,y:0.02,z:-0.58,sx:0.52,sy:0.18,sz:0.48,ry:2.4,color:0xa99186},
  {x:0.65,y:0.02,z:0.95,sx:0.46,sy:0.19,sz:0.42,ry:0.8,color:0x957e74}
 ],{seed:811,detail:3,castShadow:true,name:'Capstan granite collar'})
 host.add(granite)

 // 2. Heavy octagonal iron-hooped maple capstan drum + forged ratchet pawl wheel
 const baseCollar=new T.CylinderGeometry(0.68,0.74,0.14,12)
 baseCollar.translate(0,0.21,0)
 addPart(metalParts,baseCollar,0x3c3a38)
 // Ratchet teeth ring
 for(let i=0;i<16;i++){
  const a=i*(PI*2/16)
  addBox(metalParts,0.06,0.09,0.10,cos(a)*0.64,0.29,sin(a)*0.64,0x494644,0,-a,0)
 }
 // Pivoted iron pawl dogs on granite rim
 for(const a of [0.4,3.54]){
  addBox(metalParts,0.08,0.07,0.26,cos(a)*0.78,0.26,sin(a)*0.78,0x383634,0,-a+0.2,0)
 }

 // Waisted octagonal maple drum (lower bell, narrow barrel, wide capstan head)
 const lowerBell=new T.CylinderGeometry(0.36,0.52,0.44,8)
 lowerBell.translate(0,0.50,0)
 addPart(timberParts,lowerBell,0x856648)
 const waistDrum=new T.CylinderGeometry(0.36,0.36,0.34,8)
 waistDrum.translate(0,0.88,0)
 addPart(timberParts,waistDrum,0x775a3e)
 const capHead=new T.CylinderGeometry(0.56,0.44,0.28,8)
 capHead.translate(0,1.16,0)
 addPart(timberParts,capHead,0x8c6c4d)

 // Three forged iron hoops + brass dome cap
 for(const [ry,rad] of [[0.34,0.51],[0.71,0.38],[1.06,0.47],[1.28,0.565]]){
  const hoop=new T.TorusGeometry(rad,0.020,8,20)
  hoop.rotateX(PI/2);hoop.translate(0,ry,0)
  addPart(metalParts,hoop,0x3a3836)
 }

 // Coiled golden-hemp hawser wrapped tightly around the waist barrel
 for(let c=0;c<5;c++){
  const coil=new T.TorusGeometry(0.405,0.024,7,20)
  coil.rotateX(PI/2);coil.translate(0,0.75+c*0.052,0)
  addPart(paintParts,coil,c%2?0xc4a976:0xb59966)
 }

 // Four long removable ash push-bars slotted through the capstan head (2-player handles!)
 for(let i=0;i<4;i++){
  const a=i*(PI/2)+PI/4
  const x0=cos(a)*0.32,z0=sin(a)*0.32
  const x1=cos(a)*1.68,z1=sin(a)*1.68
  addPart(timberParts,beamGeo([x0,1.16,z0],[x1,1.14,z1],0.044,0.036,8),0xa38562)
  // Iron socket collar + red-painted grip band near the outer push end
  const sock=new T.CylinderGeometry(0.054,0.054,0.12,8)
  sock.rotateZ(PI/2);sock.rotateY(-a);sock.translate(cos(a)*0.58,1.16,sin(a)*0.58)
  addPart(metalParts,sock,0x403e3c)
  addPart(paintParts,beamGeo([cos(a)*1.38,1.145,sin(a)*1.38],[cos(a)*1.62,1.141,sin(a)*1.62],0.040,0.038,8),0x9f2e24)
 }

 // 3. Soaring 7.2 m striped fairground centre-pole rising right through the capstan
 addPart(timberParts,beamGeo([0,1.25,0],[0,7.20,0],0.115,0.064,10),0x8f7153)
 // Festive painted red & cream barber bands near the upper pole
 for(let b=0;b<5;b++){
  const band=new T.CylinderGeometry(0.092-b*0.004,0.096-b*0.004,0.34,10)
  band.translate(0,3.2+b*0.58,0)
  addPart(paintParts,band,b%2?0xeee2c6:0xb13026)
 }
 // Gilded brass crown ball & wrought-iron masthead cross-arm
 const crown=new T.SphereGeometry(0.14,12,10)
 crown.translate(0,7.28,0)
 addPart(metalParts,crown,0xd4aa52)

 // Hanging amber fairground lantern ring at y = 4.95 m (4 glowing warm lanterns!)
 const ringHoop=new T.TorusGeometry(0.76,0.022,8,20)
 ringHoop.rotateX(PI/2);ringHoop.translate(0,4.95,0)
 addPart(metalParts,ringHoop,0x3c3a38)
 for(let i=0;i<4;i++){
  const a=i*(PI/2)+PI/4
  const lx=cos(a)*0.76,lz=sin(a)*0.76
  addPart(metalParts,beamGeo([0,5.55,0],[lx,4.95,lz],0.012,0.012,6),0x42403e)
  const cap=new T.ConeGeometry(0.12,0.10,6)
  cap.translate(lx,4.82,lz)
  addPart(metalParts,cap,0x3a3836)
  const glass=new T.CylinderGeometry(0.068,0.062,0.18,10)
  glass.translate(lx,4.68,lz)
  disposables.push(glass)
  host.add(new T.Mesh(glass,sharedFairLanternMaterial()))
 }

 // 4 radiating carnival bunting lines (red / gold / cobalt pennant triangles!)
 const buntCols=[0xb43225,0xdca638,0x2f5a8c,0xebe0c4]
 for(let r=0;r<4;r++){
  const a=r*(PI/2)
  const xEnd=cos(a)*2.8,zEnd=sin(a)*2.8
  addPart(paintParts,beamGeo([0,6.65,0],[xEnd,5.25,zEnd],0.008,0.008,5),0xc9b48a)
  for(let k=1;k<=5;k++){
   const t=k/6
   const px=xEnd*t,py=6.65+(5.25-6.65)*t-0.14,pz=zEnd*t
   addBox(paintParts,0.24,0.26,0.018,px,py,pz,buntCols[(r+k)%4],0,-a,0)
  }
 }

 // 4. Grounded cedar lectern in the clear open wedge between ash bars, flush brass plaque
 const px=0.72,py=0.98,pz=1.68
 addPart(timberParts,beamGeo([px,0.02,pz],[px,py-0.02,pz],0.044,0.036,6),0x785c42)
 const lecternHead=new T.Group()
 lecternHead.position.set(px,py,pz)
 lecternHead.rotation.order='YXZ'
 lecternHead.rotation.set(-0.34,-0.24,0)
 const backGeo=new T.BoxGeometry(0.50,0.28,0.030)
 const plGeo=new T.PlaneGeometry(0.45,0.23)
 disposables.push(backGeo,plGeo)
 const backMesh=new T.Mesh(backGeo,sharedTimberMaterial())
 backMesh.castShadow=backMesh.receiveShadow=true
 lecternHead.add(backMesh)
 const plaque=new T.Mesh(plGeo,sharedCapstanPlaqueMaterial())
 plaque.position.set(0,0,0.017)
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
// 2. High-Striker Ring-the-Bell Tower & Mallet Rack ('fairground-bell-striker')
// 5.6 m red-and-cream test-your-strength tower, brass slide-wire & crown bell,
// oak strike-lever, vertical painted score board, and twin banded wooden mallets.
// ---------------------------------------------------------------------------
export function fairgroundBellStriker(m,far,kit){
 if(far||!kit){
  m.box('oak',0x7a5c41,0,0.22,0,1.5,0.42,1.9)
  m.box('plain',0xa42f25,0,2.8,0,0.62,5.1,0.22)
  m.box('brass',0xd9ae52,0,5.48,0,0.34,0.34,0.34)
  return
 }

 const host=new T.Group()
 host.name='Fairground high-striker'
 host.position.set(m.x,m.y,m.z)
 host.rotation.y=m.a||0
 kit.root.add(host)

 const disposables=[]
 const timberParts=[]
 const metalParts=[]
 const paintParts=[]

 // Heavy timber base sill & angled rear brace struts
 addBox(timberParts,1.46,0.18,1.88,0,0.09,0.28,0x6e533a)
 addBox(timberParts,1.32,0.14,0.52,0,0.24,0.88,0x7c5f44)
 for(const sx of [-0.42,0.42]){
  addPart(timberParts,beamGeo([sx,0.16,-0.55],[sx*0.65,2.95,-0.08],0.068,0.058,6),0x7d6044)
  addPart(timberParts,beamGeo([sx,0.16,0.72],[sx,5.18,0],0.066,0.058,6),0x8b6c4e)
 }
 // Vertical painted tower backing column (red frame + cream crown pediment)
 addBox(paintParts,0.68,4.96,0.12,0,2.68,-0.04,0x9e2b22)
 addBox(paintParts,0.86,0.18,0.22,0,5.20,-0.02,0xede0c2)
 addBox(paintParts,0.96,0.12,0.26,0,5.32,-0.02,0xb13026)

 // Gleaming spun-brass crown bell at y = 5.56 m + striker clapper bracket
 const bellDome=new T.CylinderGeometry(0.10,0.22,0.26,16)
 bellDome.translate(0,5.56,0.06)
 addPart(metalParts,bellDome,0xddb253)
 const bellLip=new T.TorusGeometry(0.215,0.024,8,20)
 bellLip.rotateX(PI/2);bellLip.translate(0,5.44,0.06)
 addPart(metalParts,bellLip,0xe6be62)
 addPart(metalParts,beamGeo([0,5.32,0.06],[0,5.78,0.06],0.018,0.016,6),0x3c3a38)

 // Vertical taut brass slide-wire + heavy iron slider puck perched at y = 0.65 m
 addPart(metalParts,beamGeo([0,0.34,0.10],[0,5.42,0.10],0.010,0.010,6),0xc79e4d)
 const puck=new T.CylinderGeometry(0.11,0.12,0.14,14)
 puck.translate(0,0.66,0.10)
 addPart(metalParts,puck,0x3d3b39)
 const puckRim=new T.TorusGeometry(0.118,0.014,6,16)
 puckRim.rotateX(PI/2);puckRim.translate(0,0.66,0.10)
 addPart(metalParts,puckRim,0xd1a650)

 // Pivoted oak teeter-lever & iron strike anvil pad at front (z = +0.92)
 addBox(metalParts,0.44,0.22,0.16,0,0.34,0.52,0x3b3937)
 addBox(timberParts,0.24,0.10,1.08,0,0.36,0.52,0x8c6d4d,0.16,0,0)
 const strikePad=new T.CylinderGeometry(0.16,0.18,0.08,14)
 strikePad.translate(0,0.32,0.96)
 addPart(metalParts,strikePad,0x494644)

 // Side mallet rack with TWO heavy iron-banded wooden fair mallets (1 m hero detail!)
 const rx=0.88,rz=0.42
 addPart(timberParts,beamGeo([rx,0.02,rz-0.24],[rx,1.08,rz-0.24],0.036,0.032,6),0x7c5f44)
 addPart(timberParts,beamGeo([rx,0.02,rz+0.24],[rx,1.08,rz+0.24],0.036,0.032,6),0x7c5f44)
 addBox(timberParts,0.08,0.08,0.62,rx,0.92,rz,0x6e533a)
 for(const [mi,mz] of [[0,rz-0.12],[1,rz+0.12]]){
  // Long ash mallet handle leaning at a natural grab angle
  addPart(timberParts,beamGeo([rx+0.14,0.08,mz],[rx+0.02,1.12,mz],0.022,0.020,6),0xa38562)
  const head=new T.CylinderGeometry(0.082,0.082,0.26,12)
  head.rotateZ(PI/2);head.translate(rx+0.02,1.10,mz)
  addPart(timberParts,head,mi?0x7d5d3f:0x8a6949)
  for(const ox of [-0.11,0.11]){
   const band=new T.TorusGeometry(0.083,0.010,6,14)
   band.rotateY(PI/2);band.translate(rx+0.02+ox,1.10,mz)
   addPart(metalParts,band,0x3d3b39)
  }
 }

 // Front painted score-scale board (0.60x4.50 m matching 1:7.5 canvas aspect!)
 const boardGeo=new T.PlaneGeometry(0.60,4.50)
 disposables.push(boardGeo)
 const board=new T.Mesh(boardGeo,sharedStrikerBoardMaterial())
 board.position.set(0,2.76,0.028)
 board.receiveShadow=true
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

// ---------------------------------------------------------------------------
// 3. the king’s road Fairground Banner Arch ('fairground-gate')
// Wide 4.8 m clear-span twin peeled-spruce masts, pennant finials, hanging amber
// lanterns on both flanks, and double-sided weathered banner overhead.
// ---------------------------------------------------------------------------
export function fairgroundGate(m,far,kit){
 if(far||!kit){
  m.beam('oak',0x7d6146,[-2.45,0,0],[-2.45,4.15,0],0.13,0.10)
  m.beam('oak',0x7d6146,[2.45,0,0],[2.45,4.15,0],0.13,0.10)
  m.beam('oak',0x86684c,[-2.85,3.55,0],[2.85,3.55,0],0.11,0.11)
  m.box('oak',0x4b3828,0,2.85,0,3.25,0.92,0.09)
  m.box('plain',0xb43225,-2.45,4.35,0,0.65,0.28,0.05)
  m.box('plain',0xdca638,2.45,4.35,0,0.65,0.28,0.05)
  return
 }

 const host=new T.Group()
 host.name='Fairground banner gate'
 host.position.set(m.x,m.y,m.z)
 host.rotation.y=m.a||0
 kit.root.add(host)

 const disposables=[]
 const timberParts=[]
 const metalParts=[]
 const paintParts=[]

 // Tall twin peeled-spruce masts (4.8 m wide walkable entrance!) + knee braces + cap beam
 for(const sx of [-2.45,2.45]){
  addPart(timberParts,beamGeo([sx,0,0],[sx,4.25,0],0.135,0.108,8),0x7c6045)
  addBox(timberParts,0.38,0.16,0.38,sx,0.08,0,0x5f4936)
  addPart(timberParts,beamGeo([sx,2.55,0],[sx*0.64,3.48,0],0.072,0.072,6),0x896c50)
  addBox(metalParts,0.28,0.07,0.28,sx,3.48,0,0x3c3a38)
  addBox(metalParts,0.28,0.07,0.28,sx,2.55,0,0x3c3a38)
  // Brass masthead finial & fluttering pennant flag on each post
  const fin=new T.SphereGeometry(0.08,10,8)
  fin.translate(sx,4.32,0)
  addPart(metalParts,fin,0xd4aa52)
  const dir=sx<0?-1:1
  for(let seg=0;seg<4;seg++){
   const hSeg=0.34*(1-seg*0.18)
   addBox(paintParts,0.22,hSeg,0.018,sx+dir*(0.14+seg*0.20),4.08-seg*0.02,sin(seg*0.9)*0.04,sx<0?0xb43225:0xdca638,0,cos(seg*0.9)*0.15,0)
  }
  // Wrought-iron lantern bracket hanging on each outer flank
  addPart(metalParts,beamGeo([sx,3.05,0],[sx+dir*0.64,3.05,0],0.020,0.018,6),0x3c3a38)
  addPart(metalParts,beamGeo([sx,2.66,0],[sx+dir*0.44,3.05,0],0.016,0.016,6),0x403e3c)
  const lx=sx+dir*0.58,ly=2.76
  addPart(metalParts,beamGeo([lx,3.05,0],[lx,ly+0.18,0],0.010,0.010,5),0x3a3836)
  const hood=new T.ConeGeometry(0.14,0.12,6)
  hood.translate(lx,ly+0.14,0)
  addPart(metalParts,hood,0x3b3937)
  const cup=new T.CylinderGeometry(0.10,0.08,0.06,6)
  cup.translate(lx,ly-0.14,0)
  addPart(metalParts,cup,0x3b3937)
  const core=new T.CylinderGeometry(0.072,0.068,0.20,10)
  core.translate(lx,ly,0)
  disposables.push(core)
  host.add(new T.Mesh(core,sharedFairLanternMaterial()))
 }

 // Heavy mortised header beam + shingled gable cap
 addPart(timberParts,beamGeo([-2.92,3.56,0],[2.92,3.56,0],0.115,0.115,8),0x84674c)
 addBox(timberParts,5.96,0.052,0.40,0,3.78,-0.13,0x67503b,0.42,0,0)
 addBox(timberParts,5.96,0.052,0.40,0,3.78,0.13,0x6d553f,-0.42,0,0)
 addBox(timberParts,5.98,0.06,0.10,0,3.88,0,0x5c4734)

 // Overhead framed signboard hanging cleanly at y = 2.86 m (2.38 m headroom beneath!)
 addBox(timberParts,3.18,0.072,0.088,0,3.31,0,0x654e38)
 addBox(timberParts,3.18,0.072,0.088,0,2.41,0,0x654e38)
 addBox(timberParts,0.072,0.96,0.088,-1.56,2.86,0,0x654e38)
 addBox(timberParts,0.072,0.96,0.088,1.56,2.86,0,0x654e38)
 for(const hx of [-1.05,1.05]){
  const ring=new T.TorusGeometry(0.052,0.014,6,14)
  ring.translate(hx,3.44,0)
  addPart(metalParts,ring,0x3a3836)
 }

 const boardGeo=new T.BoxGeometry(3.06,0.84,0.058)
 disposables.push(boardGeo)
 const board=new T.Mesh(
  boardGeo,
  sharedSignboardMaterial('lantern-fair-gate','LANTERN FAIR','PRIZES · ROOMS · HWY 535',1091)
 )
 board.position.set(0,2.86,0)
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
