// South-West Country (Highways 535 & 64, French River) 1-metre PBR props (Batch A).
// Daoust Ridge Waystation: heliotrope-tower, heliotrope-vane, waystation-sign.
// Shared cached PBR materials from stopArt.js, WebGPU-native standard materials.
import * as T from 'three'
import {
 addPart,mergeParts,beamGeo,onKitClose,
 sharedTimberMaterial,sharedMetalMaterial,sharedPaintedWoodMaterial,
 sharedMirrorMaterial,sharedSignboardMaterial,makeGraniteInstanced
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

let amberBeaconMat=null
function sharedAmberBeaconMaterial(){
 if(amberBeaconMat)return amberBeaconMat
 amberBeaconMat=new T.MeshStandardMaterial({
  name:'Shared amber ridge beacon glass',
  color:0xffd27a,
  emissive:new T.Color(0xff9d2e),
  emissiveIntensity:2.2,
  roughness:0.18,
  metalness:0.05
 })
 amberBeaconMat.userData.shared=true
 return amberBeaconMat
}

// Aged Ontario Forestry brass signal plate with stamped header & Duncan's white grease-pencil codes.
let codeCardMat=null
function sharedCodeCardMaterial(){
 if(codeCardMat)return codeCardMat
 const map=makeCanvasTex(512,320,(ctx,w,h)=>{
  const bg=ctx.createLinearGradient(0,0,w,h)
  bg.addColorStop(0,'#9c7e42');bg.addColorStop(0.5,'#876a35');bg.addColorStop(1,'#6d5327')
  ctx.fillStyle=bg;ctx.fillRect(0,0,w,h)
  ctx.strokeStyle='#2f2314';ctx.lineWidth=8;ctx.strokeRect(12,12,w-24,h-24)
  ctx.strokeStyle='rgba(235,212,152,0.45)';ctx.lineWidth=2;ctx.strokeRect(22,22,w-44,h-44)
  for(const [rx,ry] of [[28,28],[w-28,28],[28,h-28],[w-28,h-28]]){
   ctx.fillStyle='#32281c';ctx.beginPath();ctx.arc(rx,ry,7,0,PI*2);ctx.fill()
  }
  ctx.fillStyle='#1f170e';ctx.textAlign='center';ctx.textBaseline='middle'
  ctx.font='bold 24px Georgia, serif'
  ctx.fillText('ONT. FORESTRY · RIDGE CODE',w*0.5,58)
  ctx.fillStyle='rgba(36,26,14,0.65)';ctx.fillRect(44,82,w-88,3)
  ctx.fillStyle='#241a0f';ctx.font='bold 26px Georgia, serif'
  ctx.fillText('S = SMOKE   W = WATER',w*0.5,118)
  // Duncan's bold cream grease-pencil additions
  ctx.fillStyle='#f6efd9';ctx.font='bold 34px Georgia, serif'
  ctx.fillText('P = PEA-SOUP HOT',w*0.5,178)
  ctx.fillText('M = MOOSE · B = BAILIFF',w*0.5,232)
  ctx.fillStyle='rgba(246,239,217,0.82)';ctx.font='italic 20px Georgia, serif'
  ctx.fillText('Ignore Thu. smoke · ask Duncan',w*0.5,278)
 })
 codeCardMat=new T.MeshStandardMaterial({
  name:'Shared forestry code card brass',
  map,
  roughness:0.46,
  metalness:0.52
 })
 codeCardMat.userData.shared=true
 return codeCardMat
}

// Engraved brass azimuth bearing plate bolted to the front bevel of the granite sight-vane.
let vaneDialMat=null
function sharedVaneDialMaterial(){
 if(vaneDialMat)return vaneDialMat
 const map=makeCanvasTex(512,256,(ctx,w,h)=>{
  const bg=ctx.createLinearGradient(0,0,0,h)
  bg.addColorStop(0,'#463826');bg.addColorStop(1,'#31261a')
  ctx.fillStyle=bg;ctx.fillRect(0,0,w,h)
  ctx.strokeStyle='#c9a356';ctx.lineWidth=6;ctx.strokeRect(12,12,w-24,h-24)
  ctx.strokeStyle='rgba(201,163,86,0.45)';ctx.lineWidth=2;ctx.strokeRect(22,22,w-44,h-44)
  // Degree ticks across top rim
  for(let i=0;i<=16;i++){
   const x=56+i*(w-112)/16
   ctx.fillStyle='#d9b76a'
   ctx.fillRect(x-1.5,24,3,i%4===0?18:10)
  }
  ctx.fillStyle='#f0deae';ctx.textAlign='center';ctx.textBaseline='middle'
  ctx.font='bold 42px Georgia, serif'
  ctx.fillText('DAOUST VANE',w*0.5,108)
  ctx.fillStyle='#d4b26a';ctx.font='bold 24px Georgia, serif'
  ctx.fillText('SOUTH CUT · 184° · HWY 64',w*0.5,180)
  for(const [rx,ry] of [[28,28],[w-28,28],[28,h-28],[w-28,h-28]]){
   ctx.fillStyle='#b58f45';ctx.beginPath();ctx.arc(rx,ry,6,0,PI*2);ctx.fill()
  }
 })
 vaneDialMat=new T.MeshStandardMaterial({
  name:'Shared sight-vane bearing plate',
  map,
  roughness:0.42,
  metalness:0.58
 })
 vaneDialMat.userData.shared=true
 return vaneDialMat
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
// 1. Heliotrope Ridge-Mirror & Forestry Lookout Tower ('heliotrope-tower')
// Monumental 11.4 m Ontario Forestry cedar triangulation lookout tower seen
// over the white pines from 400+ m down Hwy 64: 4 battered cedar legs to a
// 7.4 m crow's-nest cab with a red hip roof, tapered signal mast to 11.4 m,
// red survey pennant, and hanging amber ridge beacon.
// At 1 m: waist-high cedar tripod sighting table directly in front (z = +1.55)
// holding the gleaming parabolic brass-and-silver sun-mirror with 3-blade
// hinged shutter louvers, knurled azimuth ring, and grounded grease-pencil card.
// ---------------------------------------------------------------------------
export function heliotropeTower(m,far,kit){
 if(far||!kit){
  // Monumental 11.4 m far landmark silhouette visible 400+ m down Highway 64!
  m.beam('oak',0x7e644b,[-1.36,0,-1.36],[-0.62,7.40,-0.62],0.12,0.085)
  m.beam('oak',0x7e644b,[1.36,0,-1.36],[0.62,7.40,-0.62],0.12,0.085)
  m.beam('oak',0x7e644b,[-1.36,0,1.36],[-0.62,7.40,0.62],0.12,0.085)
  m.beam('oak',0x7e644b,[1.36,0,1.36],[0.62,7.40,0.62],0.12,0.085)
  m.box('oak',0x7a6047,0,3.80,0,2.24,0.14,2.24)
  m.box('oak',0x7a6047,0,7.40,0,2.32,0.16,2.32)
  m.box('oak',0x6d543d,0,8.20,0,1.90,0.95,1.90)
  m.box('plain',0x8d2e24,0,9.32,0,2.45,0.68,2.45)
  m.beam('oak',0x8f7357,[0,9.50,0],[0,11.45,0],0.075,0.042)
  m.beam('oak',0x7c6147,[-0.86,10.62,0],[0.86,10.62,0],0.042,0.032)
  m.box('plain',0xb83326,0.62,11.08,0,1.18,0.34,0.05)
  m.box('lit',0xffb84d,0.72,10.22,0,0.28,0.36,0.28)
  return
 }

 const host=new T.Group()
 host.name='Heliotrope tower'
 host.position.set(m.x,m.y,m.z)
 host.rotation.y=m.a||0
 kit.root.add(host)

 const disposables=[]
 const timberParts=[]
 const metalParts=[]
 const paintParts=[]

 // 1. Sculpted pink Shield granite footing boulders (1 instanced draw)
 const granite=makeGraniteInstanced([
  {x:-1.42,y:0.06,z:-1.42,sx:0.74,sy:0.40,sz:0.68,ry:0.3,color:0xa88f84},
  {x:1.42,y:0.06,z:-1.42,sx:0.70,sy:0.38,sz:0.72,ry:1.4,color:0x9f877d},
  {x:-1.42,y:0.06,z:1.42,sx:0.72,sy:0.42,sz:0.66,ry:2.2,color:0xab9387},
  {x:1.42,y:0.06,z:1.42,sx:0.76,sy:0.39,sz:0.70,ry:0.9,color:0x9b8378},
  {x:0.0,y:-0.02,z:0.0,sx:1.78,sy:0.26,sz:1.68,ry:0.4,color:0x958077},
  {x:-0.12,y:0.03,z:1.58,sx:0.88,sy:0.26,sz:0.68,ry:1.8,color:0xa48c82}
 ],{seed:713,detail:3,castShadow:true,name:'Heliotrope tower granite footing'})
 host.add(granite)

 // 2. Four battered 7.4 m peeled-cedar corner legs + 4 tiers of X-braces
 const legs=[
  [[-1.36,0.16,-1.36],[-0.64,7.40,-0.64]],
  [[1.36,0.16,-1.36],[0.64,7.40,-0.64]],
  [[-1.36,0.16,1.36],[-0.64,7.40,0.64]],
  [[1.36,0.16,1.36],[0.64,7.40,0.64]]
 ]
 const legAt=(i,t)=>[
  legs[i][0][0]+(legs[i][1][0]-legs[i][0][0])*t,
  legs[i][0][1]+(legs[i][1][1]-legs[i][0][1])*t,
  legs[i][0][2]+(legs[i][1][2]-legs[i][0][2])*t
 ]
 for(let i=0;i<4;i++){
  addPart(timberParts,beamGeo(legs[i][0],legs[i][1],0.118,0.084,8),0x8f7458)
  const [bx,by,bz]=legs[i][0]
  addBox(metalParts,0.28,0.16,0.28,bx,by+0.03,bz,0x3c3a38)
  addBox(metalParts,0.05,0.28,0.28,bx,by+0.14,bz,0x444240)
  for(const by2 of [by+0.12,by+0.22]){
   const bolt=new T.CylinderGeometry(0.018,0.018,0.30,6)
   bolt.rotateZ(PI/2);bolt.translate(bx,by2,bz)
   addPart(metalParts,bolt,0x575450)
  }
 }

 const tiers=[0.20,0.46,0.72,0.96]
 const pairs=[[0,1],[1,3],[3,2],[2,0]]
 for(let ti=0;ti<tiers.length;ti++){
  const t=tiers[ti]
  for(const [a,c] of pairs){
   if(ti===0&&a===3&&c===2)continue
   addPart(timberParts,beamGeo(legAt(a,t),legAt(c,t),0.056,0.056,6),0x7c634a)
   const p=legAt(a,t)
   const bGeo=new T.CylinderGeometry(0.022,0.022,0.20,6)
   bGeo.translate(p[0],p[1],p[2])
   addPart(metalParts,bGeo,0x42403e)
  }
  if(ti<tiers.length-1){
   const t2=tiers[ti+1]
   for(const [a,c] of pairs){
    if(ti===0&&a===3&&c===2)continue
    addPart(timberParts,beamGeo(legAt(a,t),legAt(c,t2),0.044,0.044,6),0x735b43)
    addPart(timberParts,beamGeo(legAt(c,t),legAt(a,t2),0.044,0.044,6),0x6f5740)
   }
  }
 }

 // Mid-level rest deck at y = 3.80 m + full timber rung ladder from ground to 7.45 m
 for(let pi=-4;pi<=4;pi++){
  addBox(timberParts,2.14,0.07,0.22,0,3.80,pi*0.24,pi%2?0x876c52:0x7e644b)
 }
 addPart(timberParts,beamGeo([-1.24,0.18,-0.24],[-0.74,7.48,-0.24],0.038,0.034,6),0x866b50)
 addPart(timberParts,beamGeo([-1.24,0.18,0.24],[-0.74,7.48,0.24],0.038,0.034,6),0x866b50)
 for(let r=0;r<22;r++){
  const u=(r+0.6)/22.6
  const rx=-1.24+(-0.74+1.24)*u,ry=0.18+(7.48-0.18)*u
  addPart(timberParts,beamGeo([rx,ry,-0.24],[rx,ry,0.24],0.022,0.022,6),0x987d61)
 }

 // 3. Crow's-nest timber gallery (y = 7.40 m), waist parapet, open cab posts & red hip roof!
 for(let pi=-5;pi<=5;pi++){
  addBox(timberParts,2.40,0.08,0.20,0,7.40,pi*0.22,pi%2?0x84694f:0x7b6047)
 }
 // Gallery cantilevers under deck
 for(const gx of [-0.72,0.72]){
  addPart(timberParts,beamGeo([gx,6.65,-0.72],[gx*1.55,7.38,-1.12],0.055,0.05,6),0x755c44)
  addPart(timberParts,beamGeo([gx,6.65,0.72],[gx*1.55,7.38,1.12],0.055,0.05,6),0x755c44)
 }
 // Four corner lookout cab posts + open observation balustrade
 for(const [cx,cz] of [[-1.08,-1.08],[1.08,-1.08],[-1.08,1.08],[1.08,1.08]]){
  addPart(timberParts,beamGeo([cx,7.42,cz],[cx,9.02,cz],0.068,0.062,6),0x7e644b)
 }
 // Red-painted wooden waist cladding around the crow's-nest cab (y = 7.44..8.22 m)
 addBox(paintParts,2.24,0.78,0.06,0,7.84,-1.08,0x8d2e24)
 addBox(paintParts,2.24,0.78,0.06,0,7.84,1.08,0x8d2e24)
 addBox(paintParts,0.06,0.78,2.24,-1.08,7.84,0,0x852a21)
 addBox(paintParts,0.06,0.78,2.24,1.08,7.84,0,0x852a21)
 // Top handrail + eaves fascia frame
 addBox(timberParts,2.30,0.07,0.09,0,8.26,-1.08,0x987d61)
 addBox(timberParts,2.30,0.07,0.09,0,8.26,1.08,0x987d61)
 addBox(timberParts,0.09,0.07,2.30,-1.08,8.26,0,0x987d61)
 addBox(timberParts,0.09,0.07,2.30,1.08,8.26,0,0x987d61)
 addBox(timberParts,2.32,0.10,0.10,0,9.00,-1.08,0x765d45)
 addBox(timberParts,2.32,0.10,0.10,0,9.00,1.08,0x765d45)
 addBox(timberParts,0.10,0.10,2.32,-1.08,9.00,0,0x765d45)
 addBox(timberParts,0.10,0.10,2.32,1.08,9.00,0,0x765d45)

 // Pyramid shingled hip roof cap (y = 9.02..9.88 m) in deep forestry red-ochre
 const roofCone=new T.ConeGeometry(1.94,0.94,4)
 roofCone.rotateY(PI/4)
 roofCone.translate(0,9.48,0)
 addPart(paintParts,roofCone,0x8c3025)
 const roofTrim=new T.BoxGeometry(2.74,0.09,2.74)
 roofTrim.translate(0,9.02,0)
 addPart(timberParts,roofTrim,0x67503b)

 // 4. Soaring tapered signal mast up to y = 11.45 m + cross-yardarm + amber beacon + pennant
 addPart(timberParts,beamGeo([0,9.50,0],[0,11.45,0],0.076,0.040,8),0x957a5e)
 addPart(timberParts,beamGeo([-0.86,10.62,0],[0.86,10.62,0],0.038,0.030,6),0x82674d)
 const finial=new T.SphereGeometry(0.075,10,8)
 finial.translate(0,11.50,0)
 addPart(metalParts,finial,0xc2994b)
 for(const hy of [9.88,10.62,11.30]){
  const band=new T.CylinderGeometry(0.082,0.082,0.07,10)
  band.translate(0,hy,0)
  addPart(metalParts,band,0x3f3d3b)
 }

 // Hanging amber ridge beacon cage on the +X yardarm
 const bx=0.72,by=10.20,bz=0
 addPart(metalParts,beamGeo([bx,10.62,bz],[bx,by+0.30,bz],0.014,0.014,6),0x3b3937)
 const capCone=new T.ConeGeometry(0.22,0.16,8)
 capCone.translate(bx,by+0.24,bz)
 addPart(metalParts,capCone,0x3b3937)
 const botRing=new T.CylinderGeometry(0.16,0.14,0.08,8)
 botRing.translate(bx,by-0.19,bz)
 addPart(metalParts,botRing,0x3b3937)
 for(let ci=0;ci<4;ci++){
  const a=ci*PI/2+PI/4
  addPart(metalParts,beamGeo([bx+cos(a)*0.15,by-0.17,bz+sin(a)*0.15],[bx+cos(a)*0.16,by+0.18,bz+sin(a)*0.16],0.012,0.012,5),0x413f3d)
 }
 const beaconGeo=new T.CylinderGeometry(0.12,0.115,0.32,12)
 beaconGeo.translate(bx,by+0.01,bz)
 disposables.push(beaconGeo)
 host.add(new T.Mesh(beaconGeo,sharedAmberBeaconMaterial()))

 // Snapping red linen forestry survey pennant at masthead (y = 11.08 m)
 for(let seg=0;seg<5;seg++){
  const t0=seg/5
  const hSeg=0.42*(1-t0*0.62)
  const xMid=0.06+(seg+0.5)*0.25
  const zWave=sin(seg*0.95)*0.065
  addBox(paintParts,0.26,hSeg,0.022,xMid,11.08-t0*0.03,zWave,seg===0?0x8f261e:0xb83326,0,cos(seg*0.95)*0.16,0)
 }

 // 5. Waist-high Heliotrope Sighting Tripod & Brass Instrument (1-metre Hero at z = +1.55!)
 const tx=0,tz=1.55
 for(let i=0;i<3;i++){
  const a=i*(PI*2/3)+PI/6
  addPart(timberParts,beamGeo([tx+cos(a)*0.44,0.06,tz+sin(a)*0.44],[tx+cos(a)*0.13,1.02,tz+sin(a)*0.13],0.036,0.030,6),0x8c6e50)
  const foot=new T.ConeGeometry(0.034,0.09,6)
  foot.rotateX(PI);foot.translate(tx+cos(a)*0.44,0.045,tz+sin(a)*0.44)
  addPart(metalParts,foot,0x3c3a38)
 }
 const tableDisc=new T.CylinderGeometry(0.32,0.34,0.055,16)
 tableDisc.translate(tx,1.04,tz)
 addPart(timberParts,tableDisc,0x73563c)
 const rim=new T.TorusGeometry(0.325,0.014,8,24)
 rim.rotateX(PI/2);rim.translate(tx,1.045,tz)
 addPart(metalParts,rim,0xbf9547)
 const hub=new T.CylinderGeometry(0.11,0.13,0.065,16)
 hub.translate(tx,1.095,tz)
 addPart(metalParts,hub,0xb48a3f)
 for(let i=0;i<3;i++){
  const a=i*(PI*2/3)+0.4
  const sc=new T.CylinderGeometry(0.022,0.022,0.055,10)
  sc.translate(tx+cos(a)*0.18,1.08,tz+sin(a)*0.18)
  addPart(metalParts,sc,0xd2ab5a)
 }
 // Forged brass U-gimbal yoke holding the 28 cm parabolic sun-mirror at y = 1.34 m
 addBox(metalParts,0.34,0.032,0.046,tx,1.15,tz,0xb88f44)
 addBox(metalParts,0.032,0.22,0.042,tx-0.165,1.26,tz,0xb88f44)
 addBox(metalParts,0.032,0.22,0.042,tx+0.165,1.26,tz,0xb88f44)
 for(const sx of [-0.195,0.195]){
  const kn=new T.CylinderGeometry(0.026,0.026,0.04,12)
  kn.rotateZ(PI/2);kn.translate(tx+sx,1.34,tz)
  addPart(metalParts,kn,0xd7b060)
 }
 const mirrorDrum=new T.CylinderGeometry(0.145,0.138,0.046,20)
 mirrorDrum.rotateX(PI/2-0.16);mirrorDrum.translate(tx,1.34,tz-0.01)
 addPart(metalParts,mirrorDrum,0xc39a4b)
 const mirrorBezel=new T.TorusGeometry(0.142,0.014,8,24)
 mirrorBezel.rotateX(-0.16);mirrorBezel.translate(tx,1.345,tz+0.015)
 addPart(metalParts,mirrorBezel,0xd9b566)

 // Hinged 3-blade brass signal shutter louver + ivory pull-handle
 for(const sy of [-0.072,0,0.072]){
  addBox(metalParts,0.23,0.014,0.045,tx,1.345+sy,tz+0.068,0xaa813a,0.52,0,0)
 }
 addBox(metalParts,0.020,0.18,0.022,tx+0.125,1.345,tz+0.068,0x967032)
 const handle=new T.CylinderGeometry(0.014,0.014,0.08,8)
 handle.rotateZ(PI/2);handle.translate(tx+0.165,1.27,tz+0.068)
 addPart(paintParts,handle,0xe5dcc8)

 const mirrorGeo=new T.CircleGeometry(0.132,20)
 disposables.push(mirrorGeo)
 const mirrorGlass=new T.Mesh(mirrorGeo,sharedMirrorMaterial())
 mirrorGlass.position.set(tx,1.345,tz+0.018)
 mirrorGlass.rotation.x=-0.16
 host.add(mirrorGlass)

 // Grounded cedar reading-lectern standing cleanly to the right-front of the tripod
 const cx=tx+0.68,cy=1.08,cz=tz+0.18
 addPart(timberParts,beamGeo([cx,0.02,cz-0.02],[cx,cy-0.04,cz-0.02],0.042,0.036,6),0x7c6047)
 addBox(timberParts,0.48,0.31,0.026,cx,cy,cz,0x644932,-0.34,-0.22,0)
 const cardGeo=new T.PlaneGeometry(0.44,0.275)
 disposables.push(cardGeo)
 const codeCard=new T.Mesh(cardGeo,sharedCodeCardMaterial())
 codeCard.position.set(cx-0.004,cy+0.006,cz+0.016)
 codeCard.rotation.set(-0.34,-0.22,0)
 host.add(codeCard)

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
// 2. Paired Granite Sight-Vane Alidade ('heliotrope-vane')
// 3 draws: pink Shield granite outcrop bench, forged-iron tribrach + rotating
// brass crosshair alidade + copper plumb-bob, engraved front bearing plate.
// ---------------------------------------------------------------------------
export function heliotropeVane(m,far,kit){
 if(far||!kit){
  m.box('rock',0x9c867c,0,0.36,0,1.2,0.72,1.1)
  m.box('brass',0xc3994b,0,0.92,0,0.16,0.36,0.52)
  return
 }

 const host=new T.Group()
 host.name='Heliotrope sight-vane'
 host.position.set(m.x,m.y,m.z)
 host.rotation.y=m.a||0
 kit.root.add(host)

 const disposables=[]

 // Draw 1: Pink Shield granite outcrop pedestal & collar boulders
 const granite=makeGraniteInstanced([
  {x:0,y:0.24,z:0,sx:0.96,sy:0.56,sz:0.88,ry:0.2,color:0xa88f84},
  {x:-0.62,y:0.06,z:0.35,sx:0.52,sy:0.26,sz:0.46,ry:1.1,color:0x9c847a},
  {x:0.58,y:0.05,z:-0.32,sx:0.48,sy:0.24,sz:0.50,ry:2.4,color:0xa28b80},
  {x:0.15,y:0.04,z:0.64,sx:0.44,sy:0.20,sz:0.38,ry:0.7,color:0x947e75}
 ],{seed:719,detail:3,castShadow:true,name:'Heliotrope sight-vane granite'})
 host.add(granite)

 // Draw 2: Forged-iron tribrach collar, brass azimuth rule, tall sighting vanes, copper plumb-bob
 const metalParts=[]
 const topY=0.76
 const basePlate=new T.CylinderGeometry(0.30,0.34,0.065,16)
 basePlate.translate(0,topY,0)
 addPart(metalParts,basePlate,0x3c3a38)
 for(let i=0;i<3;i++){
  const a=i*(PI*2/3)
  addBox(metalParts,0.07,0.05,0.18,cos(a)*0.28,topY+0.01,sin(a)*0.28,0x444240,0,-a,0)
  const sc=new T.CylinderGeometry(0.024,0.024,0.085,10)
  sc.translate(cos(a)*0.24,topY+0.065,sin(a)*0.24)
  addPart(metalParts,sc,0xd1a857)
 }
 const pivot=new T.CylinderGeometry(0.075,0.085,0.06,16)
 pivot.translate(0,topY+0.085,0)
 addPart(metalParts,pivot,0xbe9446)
 addBox(metalParts,0.065,0.022,0.56,0,topY+0.12,0,0xcda352)
 addBox(metalParts,0.016,0.24,0.018,-0.036,topY+0.24,0.26,0xbf9547)
 addBox(metalParts,0.016,0.24,0.018,0.036,topY+0.24,0.26,0xbf9547)
 addBox(metalParts,0.090,0.018,0.020,0,topY+0.36,0.26,0xbf9547)
 addPart(metalParts,beamGeo([0,topY+0.13,0.26],[0,topY+0.35,0.26],0.003,0.003,4),0xf2d99a)
 addBox(metalParts,0.026,0.22,0.014,-0.018,topY+0.23,-0.26,0xb68b40)
 addBox(metalParts,0.026,0.22,0.014,0.018,topY+0.23,-0.26,0xb68b40)
 addBox(metalParts,0.062,0.018,0.016,0,topY+0.34,-0.26,0xb68b40)
 addPart(metalParts,beamGeo([0.28,topY+0.03,0],[0.38,topY+0.03,0],0.010,0.010,6),0x484644)
 addPart(metalParts,beamGeo([0.38,topY+0.03,0],[0.38,topY-0.18,0],0.004,0.004,4),0x6b6458)
 const bob=new T.ConeGeometry(0.034,0.088,10)
 bob.rotateX(PI);bob.translate(0.38,topY-0.22,0)
 addPart(metalParts,bob,0xb8663a)
 // Forged-iron mounting lug & bronze backing frame cleanly proud of the granite rim
 addPart(metalParts,beamGeo([0,topY+0.01,0.26],[0,topY+0.06,0.44],0.022,0.020,6),0x3c3a38)
 addBox(metalParts,0.44,0.23,0.024,0,topY+0.075,0.47,0x493b2a,-0.58,0,0)

 const mGeo=mergeParts(metalParts)
 disposables.push(mGeo)
 const metalMesh=new T.Mesh(mGeo,sharedMetalMaterial())
 metalMesh.castShadow=metalMesh.receiveShadow=true
 host.add(metalMesh)

 // Draw 3: Engraved brass azimuth bearing plate angled cleanly above the granite rim
 const dialGeo=new T.PlaneGeometry(0.41,0.205)
 disposables.push(dialGeo)
 const dial=new T.Mesh(dialGeo,sharedVaneDialMaterial())
 dial.position.set(0,topY+0.084,0.483)
 dial.rotation.x=-0.58
 dial.receiveShadow=true
 host.add(dial)

 onKitClose(kit,()=>{for(const d of disposables)d.dispose()})
}

// ---------------------------------------------------------------------------
// 3. Highway 64 Roadside Portal Welcome Arch ('waystation-sign')
// 3+1 draws: heavy peeled-cedar mortise-and-tenon arch with shingled cap,
// wrought-iron S-hooks & roadside lantern arm, double-sided weathered board.
// ---------------------------------------------------------------------------
export function waystationSign(m,far,kit){
 if(far||!kit){
  m.beam('oak',0x7c6147,[-1.18,0,0],[-1.18,2.85,0],0.11,0.10)
  m.beam('oak',0x7c6147,[1.18,0,0],[1.18,2.85,0],0.11,0.10)
  m.beam('oak',0x84674c,[-1.52,2.74,0],[1.52,2.74,0],0.10,0.10)
  m.box('oak',0x4c3a2a,0,1.81,0,1.84,0.86,0.08)
  m.box('lit',0xffb84d,1.74,2.14,0,0.18,0.24,0.18)
  return
 }

 const host=new T.Group()
 host.name='Waystation portal arch'
 host.position.set(m.x,m.y,m.z)
 host.rotation.y=m.a||0
 kit.root.add(host)

 const disposables=[]
 const timberParts=[]
 const metalParts=[]

 // Draw 1: Heavy peeled-cedar portal arch posts, crossbeam, knee-braces, weather cap
 for(const sx of [-1.18,1.18]){
  addPart(timberParts,beamGeo([sx,0,0],[sx,2.85,0],0.115,0.098,8),0x7c6147)
  addBox(timberParts,0.34,0.14,0.34,sx,0.07,0,0x5f4a37)
  addPart(timberParts,beamGeo([sx,2.08,0],[sx*0.58,2.68,0],0.062,0.062,6),0x876a4f)
 }
 addPart(timberParts,beamGeo([-1.52,2.74,0],[1.52,2.74,0],0.098,0.098,8),0x84674c)
 addBox(timberParts,3.16,0.048,0.36,0,2.94,-0.12,0x67503b,0.42,0,0)
 addBox(timberParts,3.16,0.048,0.36,0,2.94,0.12,0x6d553f,-0.42,0,0)
 addBox(timberParts,3.18,0.055,0.09,0,3.03,0,0x5c4734)
 addBox(timberParts,1.88,0.065,0.082,0,2.24,0,0x654e38)
 addBox(timberParts,1.88,0.065,0.082,0,1.38,0,0x654e38)
 addBox(timberParts,0.065,0.92,0.082,-0.92,1.81,0,0x654e38)
 addBox(timberParts,0.065,0.92,0.082,0.92,1.81,0,0x654e38)

 // Draw 2: Wrought-iron S-hooks, corner straps, and hanging road lantern bracket
 for(const hx of [-0.66,0.66]){
  const topRing=new T.TorusGeometry(0.052,0.014,6,14)
  topRing.translate(hx,2.56,0)
  addPart(metalParts,topRing,0x3a3836)
  const link=new T.TorusGeometry(0.048,0.013,6,14)
  link.rotateY(PI/2);link.translate(hx,2.44,0)
  addPart(metalParts,link,0x3e3c3a)
  const botRing=new T.TorusGeometry(0.046,0.013,6,14)
  botRing.translate(hx,2.33,0)
  addPart(metalParts,botRing,0x3a3836)
 }
 for(const sx of [-1.18,1.18]){
  addBox(metalParts,0.24,0.06,0.24,sx,2.68,0,0x3d3b39)
  addBox(metalParts,0.24,0.06,0.24,sx,2.08,0,0x3d3b39)
 }
 addPart(metalParts,beamGeo([1.22,2.42,0],[1.78,2.42,0],0.020,0.018,6),0x3c3a38)
 addPart(metalParts,beamGeo([1.22,2.04,0],[1.62,2.42,0],0.016,0.016,6),0x403e3c)
 const lx=1.74,ly=2.14
 addPart(metalParts,beamGeo([lx,2.42,0],[lx,ly+0.18,0],0.010,0.010,5),0x3a3836)
 const hood=new T.ConeGeometry(0.14,0.12,6)
 hood.translate(lx,ly+0.14,0)
 addPart(metalParts,hood,0x3b3937)
 const baseCup=new T.CylinderGeometry(0.10,0.08,0.06,6)
 baseCup.translate(lx,ly-0.14,0)
 addPart(metalParts,baseCup,0x3b3937)
 for(let ci=0;ci<4;ci++){
  const a=ci*PI/2
  addPart(metalParts,beamGeo([lx+cos(a)*0.095,ly-0.12,sin(a)*0.095],[lx+cos(a)*0.105,ly+0.11,sin(a)*0.105],0.008,0.008,4),0x42403e)
 }

 const coreGeo=new T.CylinderGeometry(0.072,0.068,0.20,10)
 coreGeo.translate(lx,ly,0)
 disposables.push(coreGeo)
 host.add(new T.Mesh(coreGeo,sharedAmberBeaconMaterial()))

 // Draw 3: Crisp double-sided weathered heritage signboard
 const boardGeo=new T.BoxGeometry(1.78,0.82,0.056)
 disposables.push(boardGeo)
 const board=new T.Mesh(
  boardGeo,
  sharedSignboardMaterial('daoust-waystation-sign','DAOUST RIDGE','ROOMS · FORGE · HWY 64',1051)
 )
 board.position.set(0,1.81,0)
 board.castShadow=board.receiveShadow=true
 host.add(board)

 const tGeo=mergeParts(timberParts),mGeo=mergeParts(metalParts)
 disposables.push(tGeo,mGeo)
 const tMesh=new T.Mesh(tGeo,sharedTimberMaterial())
 tMesh.castShadow=tMesh.receiveShadow=true
 host.add(tMesh)
 const mMesh=new T.Mesh(mGeo,sharedMetalMaterial())
 mMesh.castShadow=mMesh.receiveShadow=true
 host.add(mMesh)

 onKitClose(kit,()=>{for(const d of disposables)d.dispose()})
}
