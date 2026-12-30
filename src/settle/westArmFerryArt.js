// Bespoke WebGPU colour art for the West Arm Ferry Hamlet ("La Traversière"):
// Working articulated cable ferry scow with hinged drop-ramps, rotating sheaves,
// live sagging 95 m steel crossing cable, twin stone-crib slipways & winch towers,
// Ferrymaster's stone-base toll office, layered waterfront gravel/rut yard apron,
// animated wake foam, evening lanterns (soft native burning halos), and throng folk.
import * as T from 'three'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import {
 FERRY_ID,FERRY_ORIGIN_X,FERRY_ORIGIN_Z,FERRY_DECK_Y,
 FERRY_WEST_SHORE_X,FERRY_WEST_SHORE_Y,FERRY_WEST_FLAT_X,FERRY_WEST_LIP_X,
 FERRY_EAST_LIP_X,FERRY_EAST_FLAT_X,FERRY_EAST_SHORE_X,FERRY_EAST_SHORE_Y,
 FERRY_SLIP_HALF_Z,FERRY_X_WEST,FERRY_X_EAST,FERRY_HALF_L,FERRY_HALF_B,
 FERRY_RAMP_LEN,FERRY_RAMP_HALF_Z,FERRY_SPEED,westArmFerryPose,westArmSlipwayFloor
} from '../../shared/westArmFerry.js'
import {registerBuilding,registerProp} from './registry.js'
import {burning} from '../flames.js'
import {seeded} from '../../shared/rules.js'
import {outfit} from '../wardrobe.js'
import {clips} from '../throng.js'

const {sin,cos,abs,min,max,hypot,atan2,PI}=Math

const makeRng=seed=>{
 let s=(seed>>>0)||1
 return ()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296}
}

function makeCanvasTex(w,h,draw,repeat=null){
 const c=document.createElement('canvas')
 c.width=w;c.height=h
 const ctx=c.getContext('2d')
 draw(ctx,w,h)
 const tex=new T.CanvasTexture(c)
 tex.colorSpace=T.SRGBColorSpace
 if(repeat){
  tex.wrapS=T.RepeatWrapping
  tex.wrapT=T.RepeatWrapping
  tex.repeat.set(repeat[0],repeat[1])
 }
 tex.anisotropy=4
 tex.needsUpdate=true
 return tex
}

function paintGeo(geo,hex){
 const g=geo.index?geo.toNonIndexed():geo
 const count=g.attributes.position.count
 const col=new T.Color(hex)
 const arr=new Float32Array(count*3)
 for(let i=0;i<count;i++){
  arr[i*3]=col.r;arr[i*3+1]=col.g;arr[i*3+2]=col.b
 }
 g.setAttribute('color',new T.BufferAttribute(arr,3))
 if(!g.attributes.uv)g.setAttribute('uv',new T.BufferAttribute(new Float32Array(count*2),2))
 return g
}

function mergeParts(list){
 const m=mergeGeometries(list,false)
 for(const g of list)g.dispose()
 return m
}

function addPart(list,geo,hex){list.push(paintGeo(geo,hex))}

function addBox(list,w,h,d,x,y,z,hex,ry=0,rx=0,rz=0){
 const g=new T.BoxGeometry(w,h,d)
 g.translate(0,h*.5,0)
 if(rx)g.rotateX(rx)
 if(rz)g.rotateZ(rz)
 if(ry)g.rotateY(ry)
 g.translate(x,y,z)
 addPart(list,g,hex)
}

function addCyl(list,rt,rb,h,x,y,z,hex,segs=10,rx=0,rz=0,ry=0){
 const g=new T.CylinderGeometry(rt,rb,h,segs)
 g.translate(0,h*.5,0)
 if(rx)g.rotateX(rx)
 if(rz)g.rotateZ(rz)
 if(ry)g.rotateY(ry)
 g.translate(x,y,z)
 addPart(list,g,hex)
}

function beamGeo(a,b,r1,r2=r1,segs=6){
 const va=new T.Vector3(a[0],a[1],a[2]),vb=new T.Vector3(b[0],b[1],b[2])
 const dir=vb.clone().sub(va),len=dir.length()
 if(len<1e-4)return new T.BoxGeometry(.01,.01,.01)
 const g=new T.CylinderGeometry(r2,r1,len,segs)
 const q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),dir.normalize())
 g.applyMatrix4(new T.Matrix4().makeRotationFromQuaternion(q))
 const mid=va.add(vb).multiplyScalar(.5)
 g.translate(mid.x,mid.y,mid.z)
 return g
}

function freezeStatic(m){
 m.matrixAutoUpdate=false
 m.updateMatrix()
 return m
}

function onKitClose(kit,fn){
 const prev=kit.close
 kit.close=()=>{prev?.();fn()}
}

function onKitTurn(kit,fn){
 const prev=kit.turn
 kit.turn=env=>{prev?.(env);fn(env)}
}

// ---------------------------------------------------------------------------
// Shared weathered northern Ontario textures & PBR materials (cached once)
// ---------------------------------------------------------------------------
let _plankMat=null
function sharedPlankMaterial(){
 if(_plankMat)return _plankMat
 const rng=makeRng(4409)
 const map=makeCanvasTex(512,512,(ctx,W,H)=>{
  ctx.fillStyle='#c4ae90'
  ctx.fillRect(0,0,W,H)
  const nPlanks=10,ph=H/nPlanks
  for(let i=0;i<nPlanks;i++){
   const y=i*ph
   const v=Math.round((rng()-.5)*26)
   ctx.fillStyle=`rgb(${194+v},${172+v},${142+v})`
   ctx.fillRect(0,y,W,ph-2)
   for(let k=0;k<18;k++){
    const gy=y+2+rng()*(ph-6)
    ctx.strokeStyle=`rgba(72,54,36,${(.08+rng()*.14).toFixed(2)})`
    ctx.lineWidth=1+rng()*1.6
    ctx.beginPath()
    ctx.moveTo(0,gy)
    ctx.bezierCurveTo(W*.33,gy+(rng()-.5)*4,W*.66,gy+(rng()-.5)*4,W,gy)
    ctx.stroke()
   }
   ctx.fillStyle='rgba(44,34,24,0.62)'
   ctx.fillRect(0,y+ph-2,W,2)
   const jx=Math.floor(rng()*W)
   ctx.fillRect(jx,y,2,ph)
  }
 },[2,2])
 _plankMat=new T.MeshStandardMaterial({
  name:'West Arm ferry cedar planks',
  map,
  vertexColors:true,
  roughness:.88,
  metalness:.03
 })
 _plankMat.userData.shared=true
 return _plankMat
}

let _stoneMat=null
function sharedShieldStoneMaterial(){
 if(_stoneMat)return _stoneMat
 const rng=makeRng(7721)
 const map=makeCanvasTex(512,512,(ctx,W,H)=>{
  // Bright cream lime mortar + grey, Nipissing rose-pink & iron-rust Shield cobbles!
  ctx.fillStyle='#dcd4c2'
  ctx.fillRect(0,0,W,H)
  const rows=12,rh=H/rows
  for(let r=0;r<rows;r++){
   let x=-(r%2)*28
   const y=r*rh
   while(x<W+30){
    const sw=34+rng()*46,sh=rh-4-rng()*3
    const p=rng()
    let cr,cg,cb
    if(p<.42){const g=132+Math.round(rng()*52);cr=g+4;cg=g+2;cb=g}
    else if(p<.70){cr=168+Math.round(rng()*24);cg=152+Math.round(rng()*20);cb=148+Math.round(rng()*20)}
    else if(p<.88){cr=158+Math.round(rng()*22);cg=146+Math.round(rng()*20);cb=132+Math.round(rng()*18)}
    else{cr=186+Math.round(rng()*26);cg=176+Math.round(rng()*24);cb=154+Math.round(rng()*22)}
    ctx.fillStyle=`rgb(${cr},${cg},${cb})`
    ctx.beginPath()
    ctx.roundRect(x+2,y+2,sw-4,sh,5)
    ctx.fill()
    ctx.strokeStyle='rgba(58,52,46,0.34)'
    ctx.lineWidth=1.5
    ctx.stroke()
    x+=sw
   }
  }
 },[2,2])
 _stoneMat=new T.MeshStandardMaterial({
  name:'West Arm Shield rubble masonry',
  map,
  vertexColors:true,
  roughness:.92,
  metalness:.03
 })
 _stoneMat.userData.shared=true
 return _stoneMat
}

let _metalMat=null
function sharedIronMaterial(){
 if(_metalMat)return _metalMat
 _metalMat=new T.MeshStandardMaterial({
  name:'West Arm wrought iron & brass',
  vertexColors:true,
  roughness:.44,
  metalness:.62
 })
 _metalMat.userData.shared=true
 return _metalMat
}

let _roofMat=null
function sharedShingleMaterial(){
 if(_roofMat)return _roofMat
 const rng=makeRng(6183)
 const map=makeCanvasTex(512,512,(ctx,W,H)=>{
  ctx.fillStyle='#5c5045'
  ctx.fillRect(0,0,W,H)
  const rows=16,rh=H/rows
  for(let r=0;r<rows;r++){
   const y=r*rh
   let x=-(r%2)*14
   while(x<W+20){
    const w=22+rng()*14,v=Math.round((rng()-.5)*24)
    ctx.fillStyle=`rgb(${96+v},${84+v},${72+v})`
    ctx.fillRect(x+1,y+1,w-2,rh-2)
    ctx.fillStyle='rgba(28,24,20,0.45)'
    ctx.fillRect(x,y+rh-2,w,2)
    x+=w
   }
  }
 },[2,2])
 _roofMat=new T.MeshStandardMaterial({
  name:'West Arm cedar roof shingles',
  map,
  vertexColors:true,
  roughness:.92,
  metalness:.02
 })
 _roofMat.userData.shared=true
 return _roofMat
}

let _yardMat=null
function sharedFerryYardMaterial(){
 if(_yardMat)return _yardMat
 const W=1024,H=1024,rng=makeRng(5192)
 // Maps lx in [-26, +12] (38 m), lz in [-24, +24] (48 m) -> pixel
 const px=lx=>((lx+26)/38)*W
 const py=lz=>((lz+24)/48)*H
 const rxS=m=>(m/38)*W
 const ryS=m=>(m/48)*H

 const map=makeCanvasTex(W,H,ctx=>{
  // Feathered crushed-gravel landing yard + shore shingle approach
  const lobes=[
   [-6,0,15.5,14.5,.94],
   [-15,-2,10.5,15.0,.88],
   [3,0,8.5,8.2,.95],
   [-6,12,11.0,9.5,.84],
   [-6,-13,10.5,9.5,.84]
  ]
  for(const [bx,bz,rx,rz,a] of lobes){
   const cx=px(bx),cy=py(bz),rad=max(rxS(rx),ryS(rz))
   ctx.save();ctx.translate(cx,cy);ctx.scale(rxS(rx)/rad,ryS(rz)/rad)
   const g=ctx.createRadialGradient(0,0,rad*.38,0,0,rad)
   g.addColorStop(0,`rgba(136,128,116,${a})`)
   g.addColorStop(.72,`rgba(122,114,98,${(a*.86).toFixed(2)})`)
   g.addColorStop(.92,`rgba(88,96,64,${(a*.38).toFixed(2)})`)
   g.addColorStop(1,'rgba(78,90,54,0)')
   ctx.fillStyle=g
   ctx.beginPath();ctx.arc(0,0,rad,0,PI*2);ctx.fill()
   ctx.restore()
  }
  ctx.globalCompositeOperation='source-atop'

  // Multi-scale crushed granite gravel, damp shore shingle & Shield pink grit
  for(let i=0;i<320;i++){
   const x=rng()*W,y=rng()*H,rad=16+rng()*64,p=rng()
   const rgb=p<.34?'74,62,48':p<.66?'158,154,148':p<.86?'166,138,124':'108,94,74'
   const rg=ctx.createRadialGradient(x,y,0,x,y,rad)
   rg.addColorStop(0,`rgba(${rgb},0.32)`)
   rg.addColorStop(.65,`rgba(${rgb},0.13)`)
   rg.addColorStop(1,`rgba(${rgb},0)`)
   ctx.fillStyle=rg
   ctx.beginPath();ctx.arc(x,y,rad,0,PI*2);ctx.fill()
  }

  // Trampled waterfront grass & clover islands breaking up the gravel turnaround
  const islands=[
   [-11,-5,3.4,2.2],[-9,5.5,3.0,2.4],[-18,7,3.8,3.2],[-16,-8,3.2,2.6],
   [-2,-10,3.0,2.4],[-1,10.5,3.2,2.6],[-13,15,4.2,2.8],[-4,-18,3.6,2.8]
  ]
  for(const [ix,iz,rx,rz] of islands){
   const cx=px(ix),cy=py(iz),rad=max(rxS(rx),ryS(rz))
   ctx.save();ctx.translate(cx,cy);ctx.scale(rxS(rx)/rad,ryS(rz)/rad)
   const g=ctx.createRadialGradient(0,0,0,0,0,rad)
   g.addColorStop(0,'rgba(78,104,50,0.78)')
   g.addColorStop(.65,'rgba(88,108,56,0.46)')
   g.addColorStop(1,'rgba(92,106,58,0)')
   ctx.fillStyle=g
   ctx.beginPath();ctx.arc(0,0,rad,0,PI*2);ctx.fill()
   ctx.restore()
  }

  // Twin curved wagon wheel tracks sweeping from the freight store & tea-shed straight onto the slipway!
  ctx.lineCap='round';ctx.lineJoin='round'
  for(const off of [-.78,.78]){
   ctx.strokeStyle='rgba(64,52,40,0.52)'
   ctx.lineWidth=11
   ctx.beginPath()
   ctx.moveTo(px(-22),py(-1+off))
   ctx.bezierCurveTo(px(-14),py(-1.2+off),px(-5),py(.2+off),px(6),py(off))
   ctx.stroke()

   ctx.strokeStyle='rgba(54,44,34,0.38)'
   ctx.lineWidth=8
   ctx.beginPath()
   ctx.moveTo(px(-11+off),py(10))
   ctx.bezierCurveTo(px(-6+off),py(6),px(-1),py(1.5+off),px(5.5),py(off))
   ctx.stroke()
  }

  // Coarse gravel & shore pebbles
  for(let i=0;i<1600;i++){
   const x=rng()*W,y=rng()*H,r=1.2+rng()*2.6,p=rng()
   ctx.fillStyle=p<.35?'rgba(196,192,184,0.42)':p<.65?'rgba(176,144,132,0.36)':'rgba(66,58,50,0.36)'
   ctx.fillRect(x,y,r,r)
  }
 })
 _yardMat=new T.MeshStandardMaterial({
  name:'West Arm Ferry landing yard',
  map,
  transparent:true,
  alphaTest:.03,
  roughness:.94,
  metalness:.02,
  polygonOffset:true,
  polygonOffsetFactor:-1,
  polygonOffsetUnits:-2
 })
 _yardMat.userData.shared=true
 return _yardMat
}

function makeSignTex(title,sub,bg='#22362a',border='#d4b46a',fg='#f5edd6'){
 return makeCanvasTex(512,160,(ctx,W,H)=>{
  ctx.fillStyle=bg
  ctx.fillRect(0,0,W,H)
  ctx.strokeStyle=border
  ctx.lineWidth=6
  ctx.strokeRect(10,10,W-20,H-20)
  ctx.fillStyle=fg
  ctx.textAlign='center'
  ctx.textBaseline='middle'
  ctx.font='bold 42px Georgia, serif'
  ctx.fillText(title,W/2,sub?H*.38:H*.5)
  if(sub){
   ctx.font='600 22px Georgia, serif'
   ctx.fillStyle='#dfd1aa'
   ctx.fillText(sub,W/2,H*.72)
  }
 })
}

function makeTimetableTex(){
 return makeCanvasTex(384,320,(ctx,W,H)=>{
  ctx.fillStyle='#24282b'
  ctx.fillRect(0,0,W,H)
  ctx.strokeStyle='#9c8862'
  ctx.lineWidth=8
  ctx.strokeRect(6,6,W-12,H-12)
  ctx.fillStyle='#f2ead4'
  ctx.textAlign='center'
  ctx.font='bold 28px Georgia, serif'
  ctx.fillText('WEST ARM FERRY',W/2,44)
  ctx.font='italic 19px Georgia, serif'
  ctx.fillStyle='#d4c69e'
  ctx.fillText('La Traversière - Cable Scow',W/2,76)
  ctx.strokeStyle='rgba(230,220,190,0.45)'
  ctx.lineWidth=2
  ctx.beginPath();ctx.moveTo(32,96);ctx.lineTo(W-32,96);ctx.stroke()
  ctx.textAlign='left'
  ctx.font='21px Georgia, serif'
  ctx.fillStyle='#efe7d0'
  const rows=[
   ['Foot passenger', '5¢'],
   ['Horse & cart', '15¢'],
   ['Crate of cheese', '3¢'],
   ['Dogs (sitting still)', 'FREE'],
   ['Runs', 'Every 90 sec']
  ]
  rows.forEach(([k,v],i)=>{
   const y=132+i*34
   ctx.fillText(k,34,y)
   ctx.textAlign='right'
   ctx.fillText(v,W-34,y)
   ctx.textAlign='left'
  })
 })
}

// ---------------------------------------------------------------------------
// 1. CUSTOM BUILDING: FERRYMASTER'S STONE-BASE TOLL OFFICE ('ferry-toll-office')
// ---------------------------------------------------------------------------
export function buildFerryTollOffice(kit,bldg,y){
 const {root,lights}=kit
 const host=new T.Group()
 host.name='West Arm Ferrymaster Toll Office'
 host.position.set(bldg.x,y,bldg.z)
 host.rotation.y=bldg.a||0
 root.add(host)

 const disposables=[]
 const stoneParts=[],woodParts=[],roofParts=[],ironParts=[],glassParts=[]
 const W=7.2,D=5.6,hw=W*.5,hd=D*.5
 const plinthH=1.08,wallH=2.45,ridgeH=1.95
 const stoneCol=0xeee7dc,cedarCol=0xd8c3a2,trimGreen=0x34553d,porchOak=0xb8966e

 // Fieldstone plinth descending -1.1 m so it sits solidly into the sloping bank
 addBox(stoneParts,W+.24,plinthH+1.1,D+.24,0,-1.1,0,stoneCol)
 // Corner granite quoins
 for(const sx of [-1,1])for(const sz of [-1,1]){
  addBox(stoneParts,.42,plinthH+.18,.42,sx*(hw+.02),-.05,sz*(hd+.02),0xe5dfd2)
 }

 // Weathered cedar plank upper walls
 addBox(woodParts,W,wallH,D,0,plinthH,0,cedarCol)
 // Corner trim boards in deep Nipissing spruce-green
 for(const sx of [-1,1])for(const sz of [-1,1]){
  addBox(woodParts,.18,wallH+.08,.18,sx*(hw-.02),plinthH,sz*(hd-.02),trimGreen)
 }
 // Horizontal belt course
 addBox(woodParts,W+.18,.12,D+.18,0,plinthH-.02,0,trimGreen)

 // Gable triangles (front/back along Z)
 const gableShape=new T.Shape()
 gableShape.moveTo(-hw,0);gableShape.lineTo(hw,0);gableShape.lineTo(0,ridgeH);gableShape.closePath()
 for(const sz of [-1,1]){
  const gg=new T.ExtrudeGeometry(gableShape,{depth:.18,bevelEnabled:false})
  gg.translate(0,plinthH+wallH,sz>0?hd-.18:-hd)
  addPart(woodParts,gg,cedarCol)
 }

 // Pitched cedar-shingle roof with deep lakeside eaves
 const slopeLen=hypot(hw+.55,ridgeH+.22)
 const slopeAng=atan2(ridgeH,hw)
 for(const sx of [-1,1]){
  const rg=new T.BoxGeometry(slopeLen,.14,D+1.1)
  rg.rotateZ(-sx*slopeAng)
  rg.translate(sx*(hw*.5+.08),plinthH+wallH+ridgeH*.5-.02,0)
  addPart(roofParts,rg,0xc8bdb0)
 }
 // Ridge cap & stove chimney pipe
 addBox(roofParts,.28,.16,D+1.16,0,plinthH+wallH+ridgeH-.02,0,0x45403a)
 addCyl(ironParts,.16,.18,1.55,-1.8,plinthH+wallH+ridgeH-.65,-.9,0x34363a,10)
 addCyl(ironParts,.26,.16,.18,-1.8,plinthH+wallH+ridgeH+.9,-.9,0x34363a,10)

 // Covered front toll porch (+Z facing the landing yard & slipway!)
 const porchD=1.85
 addBox(stoneParts,W+.1,plinthH+1.0,porchD+.1,0,-1.0,hd+porchD*.5,stoneCol)
 addBox(woodParts,W+.16,.12,porchD+.16,0,plinthH,hd+porchD*.5,porchOak)
 // Porch steps down onto the gravel yard
 for(let s=0;s<3;s++){
  addBox(woodParts,2.1,.16,.38,0,plinthH-.28*(s+1),hd+porchD+.22+s*.36,porchOak)
 }
 // Four porch posts + handrail + sloped porch awning roof
 for(const px of [-hw+.28,-1.25,1.25,hw-.28]){
  addBox(woodParts,.15,2.22,.15,px,plinthH+.12,hd+porchD-.18,trimGreen)
 }
 for(const rx of [-hw+1.12,hw-1.12]){
  addBox(woodParts,2.0,.09,.09,rx,plinthH+.92,hd+porchD-.18,trimGreen)
 }
 const pRoof=new T.BoxGeometry(W+.5,.12,porchD+.55)
 pRoof.rotateX(.26)
 pRoof.translate(0,plinthH+2.36,hd+porchD*.5+.06)
 addPart(roofParts,pRoof,0xb8ae9f)

 // Front door + brass handle + toll window shelf
 addBox(woodParts,1.16,2.08,.12,0,plinthH+.12,hd+.02,0x5c3c24)
 addBox(woodParts,1.34,2.18,.08,0,plinthH+.10,hd+.0,trimGreen)
 addBox(woodParts,1.4,.12,.42,1.95,plinthH+1.06,hd+.22,porchOak) // toll counter sill

 // Warm evening window panes (emissive toggled by night!)
 const winPositions=[
  [-1.95,plinthH+1.12,hd+.04,0],[1.95,plinthH+1.12,hd+.04,0],
  [hw+.04,plinthH+1.12,-1.1,PI/2],[hw+.04,plinthH+1.12,1.1,PI/2],
  [-hw-.04,plinthH+1.12,0,PI/2]
 ]
 for(const [wx,wy,wz,ry] of winPositions){
  addBox(woodParts,1.16,1.26,.10,wx,wy,wz,trimGreen,ry)
  addBox(glassParts,.92,1.02,.13,wx,wy+.12,wz,0xffe4a0,ry)
 }

 // Porch lantern bracket
 addBox(ironParts,.06,.06,.48,-1.25,plinthH+2.02,hd+porchD+.04,0x2a2d30)
 addCyl(ironParts,.11,.08,.24,-1.25,plinthH+1.76,hd+porchD+.22,0x35383c,8)

 // Painted signboard over the porch eaves ("WEST ARM FERRY / TOLL OFFICE - 5¢")
 const signTex=makeSignTex('WEST ARM FERRY','TOLL OFFICE · TRAVERSIER · 5¢')
 const signMat=new T.MeshStandardMaterial({map:signTex,roughness:.65,metalness:.05})
 const signGeo=new T.BoxGeometry(3.55,.92,.09)
 const signMesh=new T.Mesh(signGeo,signMat)
 signMesh.position.set(0,plinthH+2.85,hd+porchD+.06)
 freezeStatic(signMesh)
 host.add(signMesh)
 disposables.push(signTex,signMat,signGeo)

 const mStone=new T.Mesh(mergeParts(stoneParts),sharedShieldStoneMaterial())
 const mWood=new T.Mesh(mergeParts(woodParts),sharedPlankMaterial())
 const mRoof=new T.Mesh(mergeParts(roofParts),sharedShingleMaterial())
 const mIron=new T.Mesh(mergeParts(ironParts),sharedIronMaterial())
 const glassMat=new T.MeshStandardMaterial({
  name:'Toll office warm windows',
  color:0x4a5a68,
  emissive:new T.Color(0xffb856),
  emissiveIntensity:0,
  roughness:.22,
  metalness:.15
 })
 const mGlass=new T.Mesh(mergeParts(glassParts),glassMat)
 for(const m of [mStone,mWood,mRoof,mIron,mGlass]){
  m.castShadow=m!==mGlass
  m.receiveShadow=true
  freezeStatic(m)
  host.add(m)
  disposables.push(m.geometry)
 }
 disposables.push(glassMat)

 // Warm porch lantern light + soft native burning() halo!
 const lxLamp=bldg.x+cos(bldg.a||0)*(-1.25)+sin(bldg.a||0)*(hd+porchD+.24)
 const lzLamp=bldg.z-sin(bldg.a||0)*(-1.25)+cos(bldg.a||0)*(hd+porchD+.24)
 lights.push({x:lxLamp,y:y+plinthH+1.84,z:lzLamp,colour:0xffbe68,power:11,reach:16,on:g=>(g?.day??1)<.72?1:0})
 const porchHalo=burning([
  ['halo',-1.25,plinthH+1.84,hd+porchD+.22,1.15,.85],
  ['wick',-1.25,plinthH+1.82,hd+porchD+.22,.10,.16]
 ])
 porchHalo.visible=false
 host.add(porchHalo)

 onKitTurn(kit,({night=0})=>{
  const glow=night>.12?min(1,(night-.12)/.35):0
  glassMat.emissiveIntensity=glow*1.45
  porchHalo.visible=glow>.08
 })

 onKitClose(kit,()=>{
  host.removeFromParent()
  for(const d of disposables)d.dispose()
 })
}

// ---------------------------------------------------------------------------
// 2. CUSTOM PROP: WORKING CABLE FERRY + TWIN SLIPWAYS + CABLE + YARD + CROWD
//    Registered as custom prop 'west-arm-ferry-system'
// ---------------------------------------------------------------------------
function makeHamletCompany(){
 const specs=[
  // Travellers & deckhands right on the West Bank landing & slipway apron
  {id:'wf-wait-1',role:'goodwife',x:3.2,z:2.1,a:1.35,clip:'idle',prop:'handbasket',mode:'day'},
  {id:'wf-wait-2',role:'merchant',x:4.4,z:1.5,a:-1.75,clip:'tally',prop:'books',mode:'day'},
  {id:'wf-wait-3',role:'citizen',x:9.2,z:-1.9,a:1.55,clip:'idle',mode:'all'},
  {id:'wf-deck-1',role:'docker',x:12.6,z:2.4,a:-.85,clip:'idle',prop:'bucket',mode:'all'},
  // Freight & tea-shed folk in the sunlit gravel turnaround yard
  {id:'wf-yard-1',role:'docker',x:-7.8,z:2.6,a:.45,clip:'bear',prop:'crate',mode:'day'},
  {id:'wf-yard-2',role:'goodwife',x:-6.2,z:6.8,a:-1.25,clip:'idle',prop:'handbasket',mode:'day'},
  {id:'wf-yard-3',role:'citizen',x:-4.9,z:6.3,a:1.85,clip:'idle',mode:'day'},
  {id:'wf-yard-4',role:'elder',x:-1.8,z:-5.2,a:.72,clip:'idle',mode:'day'},
  // Strollers walking between the tea-shed, toll office, and slipway!
  {id:'wf-walk-1',role:'citizen',loop:[[-10.5,3.4],[-2.2,2.2],[7.5,1.2],[-1.5,-3.6]],spd:.94,mode:'day'},
  {id:'wf-walk-2',role:'goodwife',loop:[[-7.4,8.6],[2.4,3.8],[1.2,-4.6],[-9.2,-3.2]],spd:.90,mode:'all'},
  {id:'wf-walk-3',role:'docker',loop:[[-12.0,-1.8],[-3.5,-1.5],[6.8,-1.2],[-4.2,3.4]],spd:.98,mode:'day'},
  // Two waiting travellers across the narrows on the East Bank landing!
  {id:'wf-east-1',role:'citizen',x:119.5,z:1.8,a:-1.55,clip:'idle',mode:'all'},
  {id:'wf-east-2',role:'goodwife',x:120.4,z:2.9,a:-1.85,clip:'idle',prop:'handbasket',mode:'day'},
  // Evening lantern strollers outside the toll office & tea-shed
  {id:'wf-eve-1',role:'citizen',x:-4.2,z:-4.8,a:1.15,clip:'idle',prop:'lantern',mode:'eve'}
 ]
 return specs.map((sp,i)=>{
  const seed=8421+i*67
  const r=seeded(seed)
  return {...sp,seed,phase:r()*6.28,hand:null,_lx:1e9,_lz:1e9,_wy:0}
 })
}

export function buildWestArmFerrySystem(kit){
 const {root,site:s,ground,lights}=kit
 const disposables=[]

 // Water-referenced host: y = 0 inside waterHost is exact lake waterline (worldY = 0)!
 const waterHost=new T.Group()
 waterHost.name='West Arm Cable Ferry & Slipways'
 waterHost.position.set(0,-s.y,0)
 root.add(waterHost)

 // Helper to convert world X to site-local X (yaw === 0)
 const toLx=wx=>wx-FERRY_ORIGIN_X
 const wShoreLx=toLx(FERRY_WEST_SHORE_X) // +2.8
 const wFlatLx=toLx(FERRY_WEST_FLAT_X)   // +8.8
 const wLipLx=toLx(FERRY_WEST_LIP_X)     // +19.0
 const eLipLx=toLx(FERRY_EAST_LIP_X)     // +111.0
 const eFlatLx=toLx(FERRY_EAST_FLAT_X)   // +117.5
 const eShoreLx=toLx(FERRY_EAST_SHORE_X) // +123.2

 // -------------------------------------------------------------------------
 // A. LAYERED GRAVEL / WHEEL-RUT / CLOVER LANDING YARD APRON (West Bank)
 // -------------------------------------------------------------------------
 const baseY=ground(0,0)
 const apronGeo=new T.PlaneGeometry(38,48,20,24)
 apronGeo.rotateX(-PI/2)
 const pa=apronGeo.attributes.position
 for(let i=0;i<pa.count;i++){
  const lx=pa.getX(i)-7.0 // covers lx in [-26, +12]
  const lz=pa.getZ(i)     // covers lz in [-24, +24]
  pa.setX(i,lx)
  const gy=ground(lx,lz)
  pa.setY(i,s.y+gy+.035)
 }
 apronGeo.computeVertexNormals()
 const apron=new T.Mesh(apronGeo,sharedFerryYardMaterial())
 apron.receiveShadow=true
 freezeStatic(apron)
 waterHost.add(apron)
 disposables.push(apronGeo)

 // Glossy rainwater puddle in the gravel turnaround rut (1 draw!)
 const pudGeo=new T.CircleGeometry(1.15,16)
 pudGeo.scale(1.45,.88,1);pudGeo.rotateX(-PI/2);pudGeo.rotateY(.18)
 pudGeo.translate(-3.4,s.y+ground(-3.4,1.6)+.048,1.6)
 const pudMat=new T.MeshStandardMaterial({
  name:'West Arm landing puddle',
  color:0x3a4a56,roughness:.07,metalness:.24,transparent:true,opacity:.78
 })
 const pudMesh=new T.Mesh(pudGeo,pudMat)
 pudMesh.receiveShadow=true
 freezeStatic(pudMesh)
 waterHost.add(pudMesh)
 disposables.push(pudGeo,pudMat)

 // -------------------------------------------------------------------------
 // B. TWIN ROCK-FILLED TIMBER-CRIB SLIPWAYS, WINCH TOWERS & EAST SHELTER
 // -------------------------------------------------------------------------
 const cribStone=[],slipWood=[],slipIron=[],slipRoof=[]
 const slipW=FERRY_SLIP_HALF_Z*2 // 6.4 m
 const dockWood=0xc8ad88,cribLog=0x927656,redPaint=0xb53c2e,ironDark=0x34383e,brassCol=0xd6ac48

 // 1. West Bank Crib Pier (wFlatLx..wLipLx at y = FERRY_DECK_Y) + Sloped Shore Ramp (wShoreLx..wFlatLx)
 const wPierLen=wLipLx-wFlatLx
 addBox(cribStone,wPierLen-.35,3.2,slipW-.4,wFlatLx+wPierLen*.5,-2.52,0,0xe5ded2)
 addBox(slipWood,wPierLen+.1,.18,slipW,wFlatLx+wPierLen*.5,FERRY_DECK_Y-.18,0,dockWood)
 // Heavy cedar curb rails & crib log wall framing on both sides
 for(const sz of [-1,1]){
  addBox(slipWood,wPierLen,.22,.26,wFlatLx+wPierLen*.5,FERRY_DECK_Y,sz*(FERRY_SLIP_HALF_Z-.14),cribLog)
  for(let lx=wFlatLx+1.0;lx<=wLipLx-.6;lx+=2.4){
   addCyl(slipWood,.17,.19,3.6,lx,-2.6,sz*(FERRY_SLIP_HALF_Z+.18),0x7c6248,8)
   addCyl(slipIron,.18,.18,.10,lx,.90,sz*(FERRY_SLIP_HALF_Z+.18),ironDark,8)
  }
 }
 // Sloped timber shore approach ramp connecting dry West Bank to level crib pier
 const wRampDx=wFlatLx-wShoreLx,wRampDy=FERRY_DECK_Y-FERRY_WEST_SHORE_Y
 const wRampLen=hypot(wRampDx,wRampDy),wRampAng=atan2(wRampDy,wRampDx)
 const wRampGeo=new T.BoxGeometry(wRampLen+.25,.22,slipW)
 wRampGeo.rotateZ(wRampAng)
 wRampGeo.translate((wShoreLx+wFlatLx)*.5,(FERRY_WEST_SHORE_Y+FERRY_DECK_Y)*.5-.10,0)
 addPart(slipWood,wRampGeo,dockWood)
 // Flanking stone cheek curbs along the West ramp
 for(const sz of [-1,1]){
  addBox(cribStone,wRampDx+.4,1.6,.48,(wShoreLx+wFlatLx)*.5,-.2,sz*(FERRY_SLIP_HALF_Z+.22),0xe6dfd3)
 }

 // 2. East Bank Crib Pier (eLipLx..eFlatLx at y = FERRY_DECK_Y) + Sloped Shore Ramp (eFlatLx..eShoreLx)
 const ePierLen=eFlatLx-eLipLx
 addBox(cribStone,ePierLen-.35,3.2,slipW-.4,eLipLx+ePierLen*.5,-2.52,0,0xe5ded2)
 addBox(slipWood,ePierLen+.1,.18,slipW,eLipLx+ePierLen*.5,FERRY_DECK_Y-.18,0,dockWood)
 for(const sz of [-1,1]){
  addBox(slipWood,ePierLen,.22,.26,eLipLx+ePierLen*.5,FERRY_DECK_Y,sz*(FERRY_SLIP_HALF_Z-.14),cribLog)
  for(let lx=eLipLx+.7;lx<=eFlatLx-.6;lx+=2.4){
   addCyl(slipWood,.17,.19,3.6,lx,-2.6,sz*(FERRY_SLIP_HALF_Z+.18),0x7c6248,8)
   addCyl(slipIron,.18,.18,.10,lx,.90,sz*(FERRY_SLIP_HALF_Z+.18),ironDark,8)
  }
 }
 const eRampDx=eShoreLx-eFlatLx,eRampDy=FERRY_EAST_SHORE_Y-FERRY_DECK_Y
 const eRampLen=hypot(eRampDx,eRampDy),eRampAng=atan2(eRampDy,eRampDx)
 const eRampGeo=new T.BoxGeometry(eRampLen+.3,.22,slipW)
 eRampGeo.rotateZ(eRampAng)
 eRampGeo.translate((eFlatLx+eShoreLx)*.5,(FERRY_DECK_Y+FERRY_EAST_SHORE_Y)*.5-.10,0)
 addPart(slipWood,eRampGeo,dockWood)
 for(const sz of [-1,1]){
  addBox(cribStone,eRampDx+.5,2.2,.48,(eFlatLx+eShoreLx)*.5,-.15,sz*(FERRY_SLIP_HALF_Z+.22),0xe6dfd3)
 }

 // 3. Twin Timber A-Frame Cable Winch Towers (anchor BOTH ends of the 95 m steel crossing cable!)
 const WEST_WINCH_X=12.4,EAST_WINCH_X=116.2,WINCH_Z=-3.25,WINCH_Y=2.58
 for(const [wx,dir] of [[WEST_WINCH_X,1],[EAST_WINCH_X,-1]]){
  // Stone-crib anchor footing
  addBox(cribStone,2.4,3.2,2.2,wx,-2.35,WINCH_Z,0xe4ddd0)
  // A-frame heavy timber legs & crossbeam
  addPart(slipWood,beamGeo([wx-.95,.82,WINCH_Z-.65],[wx,4.15,WINCH_Z],.12,.10,6),redPaint)
  addPart(slipWood,beamGeo([wx+.95,.82,WINCH_Z-.65],[wx,4.15,WINCH_Z],.12,.10,6),redPaint)
  addPart(slipWood,beamGeo([wx-.95,.82,WINCH_Z+.65],[wx,4.15,WINCH_Z],.12,.10,6),redPaint)
  addPart(slipWood,beamGeo([wx+.95,.82,WINCH_Z+.65],[wx,4.15,WINCH_Z],.12,.10,6),redPaint)
  addBox(slipWood,2.1,.22,1.5,wx,2.20,WINCH_Z,cribLog)
  // Small shingled winch cap roof
  const capG=new T.BoxGeometry(1.75,.12,1.55)
  capG.translate(wx,4.22,WINCH_Z)
  addPart(slipRoof,capG,0xbcb0a0)
  // Tensioning iron cable drum + ratchet wheel
  addCyl(slipIron,.34,.34,1.05,wx,WINCH_Y-.1,WINCH_Z-.52,ironDark,12,PI/2)
  addCyl(slipIron,.52,.52,.08,wx,WINCH_Y-.1,WINCH_Z+.18,redPaint,14,PI/2)
  // Rear anchor stay-cable pinned into a granite anchor block
  addBox(cribStone,1.1,1.0,1.1,wx-dir*3.6,.1,WINCH_Z,0xdcd5c8)
  addPart(slipIron,beamGeo([wx,WINCH_Y,WINCH_Z],[wx-dir*3.6,.85,WINCH_Z],.04,.04,6),ironDark)
 }

 // 4. Twin Brass Ferry-Call Bell Posts + Slipway Lantern Posts (West & East Landings!)
 const haloList=[]
 for(const [bx,bz] of [[10.8,3.45],[116.8,3.45]]){
  addBox(slipWood,.22,2.75,.22,bx,.78,bz,redPaint)
  addBox(slipWood,.82,.14,.18,bx+.26,3.38,bz,redPaint)
  // Hanging gleaming brass ferry bell
  addCyl(slipIron,.08,.22,.28,bx+.48,2.98,bz,brassCol,12)
  addCyl(slipIron,.03,.03,.12,bx+.48,2.88,bz,ironDark,6)
  // Tall timber lantern post beside the slipway edge
  addBox(slipWood,.15,3.45,.15,bx-1.2,.78,bz+.12,cribLog)
  addBox(slipIron,.06,.06,.52,bx-1.2,4.08,bz-.12,ironDark)
  addCyl(slipIron,.12,.09,.28,bx-1.2,3.78,bz-.34,ironDark,8)
  haloList.push(['halo',bx-1.2,3.88,bz-.34,1.35,.92],['wick',bx-1.2,3.86,bz-.34,.10,.18])
  lights.push({x:bx-1.2,y:3.88-s.y,z:bz-.34,colour:0xffc168,power:14,reach:20,on:g=>(g?.day??1)<.72?1:0})
 }

 // 5. West Slipway Chalk Timetable Board
 const ttTex=makeTimetableTex()
 const ttMat=new T.MeshStandardMaterial({map:ttTex,roughness:.72,metalness:.04})
 const ttGeo=new T.BoxGeometry(.09,1.18,1.42)
 const ttMesh=new T.Mesh(ttGeo,ttMat)
 ttMesh.position.set(6.8,2.05,3.85)
 ttMesh.rotation.y=-.38
 freezeStatic(ttMesh)
 waterHost.add(ttMesh)
 disposables.push(ttTex,ttMat,ttGeo)
 addBox(slipWood,.14,2.4,.14,6.55,.78,3.42,cribLog)
 addBox(slipWood,.14,2.4,.14,7.05,.78,4.28,cribLog)

 // 6. East Bank Covered Waiting Shelter & Bench (gives travellers a real destination across the channel!)
 const esX=120.8,esZ=5.0,esY=1.95
 addBox(cribStone,3.8,1.8,2.4,esX,esY-1.7,esZ,0xe4ddd0)
 addBox(slipWood,3.8,.14,2.4,esX,esY,esZ,dockWood)
 for(const dx of [-1.7,1.7])for(const dz of [-1.0,1.0]){
  addBox(slipWood,.15,2.35,.15,esX+dx,esY+.14,esZ+dz,cribLog)
 }
 addBox(slipWood,3.5,2.1,.14,esX,esY+.14,esZ+1.06,0xcbb695) // back windbreak wall
 addBox(slipWood,2.9,.12,.52,esX,esY+.56,esZ+.58,dockWood) // waiting bench seat
 const eShRoof=new T.BoxGeometry(4.3,.14,2.95)
 eShRoof.rotateX(-.18)
 eShRoof.translate(esX,esY+2.52,esZ)
 addPart(slipRoof,eShRoof,0xb8ac9c)
 const eSignTex=makeSignTex('EAST BANK LANDING','RING BELL FOR WEST ARM FERRY','#2a343b')
 const eSignMat=new T.MeshStandardMaterial({map:eSignTex,roughness:.68,metalness:.05})
 const eSignGeo=new T.BoxGeometry(2.6,.68,.08)
 const eSignMesh=new T.Mesh(eSignGeo,eSignMat)
 eSignMesh.position.set(esX,esY+2.15,esZ-1.08)
 freezeStatic(eSignMesh)
 waterHost.add(eSignMesh)
 disposables.push(eSignTex,eSignMat,eSignGeo)

 // 7. West Landing Cargo Stacks (salt barrels & freight crates waiting for next crossing)
 for(const [cx,cz,cw,ch,cd,ry] of [
  [2.5,-4.4,.95,.85,.95,.2],[3.6,-4.2,.82,.72,.82,-.18],[3.0,-4.3,.74,.65,.74,.42]
 ]){
  const cy=s.y+ground(cx,cz)
  addBox(slipWood,cw,ch,cd,cx,cy,cz,0xc49f70,ry)
 }
 for(const [bx,bz] of [[5.2,-4.0],[5.9,-4.5],[4.8,-4.9]]){
  const by=s.y+ground(bx,bz)
  addCyl(slipWood,.34,.32,.88,bx,by,bz,0x9e7448,10)
  addCyl(slipIron,.35,.35,.06,bx,by+.22,bz,ironDark,10)
  addCyl(slipIron,.35,.35,.06,bx,by+.66,bz,ironDark,10)
 }

 // Commit merged static slipway & shelter meshes (4 draw calls total!)
 for(const [parts,mat] of [
  [cribStone,sharedShieldStoneMaterial()],
  [slipWood,sharedPlankMaterial()],
  [slipIron,sharedIronMaterial()],
  [slipRoof,sharedShingleMaterial()]
 ]){
  const m=new T.Mesh(mergeParts(parts),mat)
  m.castShadow=true;m.receiveShadow=true
  freezeStatic(m)
  waterHost.add(m)
  disposables.push(m.geometry)
 }

 const slipHalos=burning(haloList)
 slipHalos.visible=false
 waterHost.add(slipHalos)

 // -------------------------------------------------------------------------
 // C. CONTINUOUS LIVE SAGGING STEEL CROSSING CABLE (56 segments, 1 InstancedMesh!)
 // -------------------------------------------------------------------------
 const N_CABLE=24
 const cableGeo=new T.CylinderGeometry(.042,.042,1,6)
 const cableMat=new T.MeshStandardMaterial({
  name:'West Arm steel crossing cable',
  color:0x32373e,roughness:.42,metalness:.74
 })
 const cableInst=new T.InstancedMesh(cableGeo,cableMat,N_CABLE)
 cableInst.castShadow=false
 cableInst.frustumCulled=false
 waterHost.add(cableInst)
 disposables.push(cableGeo,cableMat)

 // -------------------------------------------------------------------------
 // D. THE WORKING MOVING CABLE FERRY SCOW ("La Traversière")
 // -------------------------------------------------------------------------
 const scowGroup=new T.Group()
 scowGroup.name='La Traversière Cable Ferry Scow'
 waterHost.add(scowGroup)

 const scowWood=[],scowIron=[],scowRoof=[]
 const HL=FERRY_HALF_L,HB=FERRY_HALF_B,DY=FERRY_DECK_Y

 // Flat-bottomed flared double-ended timber scow hull (tarred dark strake + red-oxide & cedar sheer!)
 addBox(scowWood,HL*2-.8,.68,HB*2-.25,0,-.34,0,0x3c342e)      // tarred dark waterline hull
 addBox(scowWood,HL*2,.46,HB*2,0,.34,0,redPaint)              // bold Nipissing ferry-red topsides
 addBox(scowWood,HL*2+.16,.14,HB*2+.18,0,.72,0,0x4a3828)      // heavy bolted oak rub-rail
 addBox(scowWood,HL*2-.1,.08,HB*2-.12,0,DY-.08,0,0xd0b894)    // bright weathered cedar deck planks
 // Twin darker worn wagon-wheel track strips running straight down the centre of the deck
 for(const tz of [-.78,.78]){
  addBox(scowWood,HL*2-.3,.025,.42,0,DY+.005,tz,0x8c7254)
 }

 // Timber gunwale railings & stanchions along North & South flanks
 for(const sz of [-1,1]){
  const rz=sz*(HB-.10)
  addBox(scowWood,HL*2-.6,.10,.12,0,DY+.92,rz,0xe4d5b8)
  addBox(scowWood,HL*2-.6,.08,.10,0,DY+.48,rz,redPaint)
  for(let lx=-HL+.5;lx<=HL-.4;lx+=1.8){
   addBox(scowWood,.12,1.04,.12,lx,DY,rz,0x5e4630)
  }
 }

 // Twin Painted-Red Timber Gallows Portal Frames at West & East ends (support drop-ramp lifting chains!)
 const gH=3.28
 for(const sx of [-1,1]){
  const gx=sx*(HL-.35)
  for(const sz of [-1,1]){
   addBox(scowWood,.22,gH,.22,gx,DY,sz*(FERRY_RAMP_HALF_Z+.18),redPaint)
   addPart(scowWood,beamGeo([gx-sx*1.35,DY,sz*(FERRY_RAMP_HALF_Z+.18)],[gx,DY+gH-.4,sz*(FERRY_RAMP_HALF_Z+.18)],.09,.08,6),redPaint)
  }
  // Overhead gallows crossbeam (high at y = 4.05 m: plenty of clearance for players & carts!)
  addBox(scowWood,.28,.24,(FERRY_RAMP_HALF_Z+.42)*2,gx,DY+gH-.12,0,redPaint)
  // Top-mounted iron lifting pulleys
  for(const sz of [-1,1]){
   addCyl(scowIron,.14,.14,.10,gx,DY+gH+.04,sz*(FERRY_RAMP_HALF_Z-.12),ironDark,10,PI/2)
  }
  // Hanging bow/stern lantern beneath gallows crossbeam
  addCyl(scowIron,.11,.08,.24,gx+sx*.18,DY+gH-.42,0,ironDark,8)
 }

 // Painted ferry nameboards mounted on both gallows crossbeams ("LA TRAVERSIÈRE · WEST ARM")
 const nameTex=makeSignTex('LA TRAVERSIÈRE','WEST ARM CABLE FERRY','#8b2e24','#e6cf94','#faf2dc')
 const nameMat=new T.MeshStandardMaterial({map:nameTex,roughness:.62,metalness:.06})
 const nameGeo=new T.BoxGeometry(.08,.48,2.95)
 for(const sx of [-1,1]){
  const nm=new T.Mesh(nameGeo,nameMat)
  nm.position.set(sx*(HL-.18),DY+gH+.18,0)
  scowGroup.add(nm)
 }
 disposables.push(nameTex,nameMat,nameGeo)

 // North Cable Guide-Trough (guides the steel crossing cable cleanly across the north gunwale!)
 const SHEAVE_Z=-HB-.08,SHEAVE_Y=DY+.68
 addBox(scowWood,HL*2-1.2,.24,.36,0,DY+.44,SHEAVE_Z,0x5c4734)
 addBox(scowIron,HL*2-1.4,.06,.24,0,DY+.66,SHEAVE_Z,ironDark)

 // Cosy Ferryman's Shelter Booth tucked neatly against the South gunwale (keeps 4.4 m deck wide open!)
 const bhX=0.6,bhZ=HB-.74
 addBox(scowWood,2.35,2.22,1.15,bhX,DY,bhZ,0xc9b08a)
 addBox(scowWood,2.45,.12,1.25,bhX,DY+2.22,bhZ,redPaint)
 const bhRoof=new T.BoxGeometry(2.75,.12,1.55)
 bhRoof.rotateX(.18)
 bhRoof.translate(bhX,DY+2.36,bhZ)
 addPart(scowRoof,bhRoof,0x645c54)
 // Red-and-cream life-ring buoy mounted on the shelter wall
 const ringGeo=new T.TorusGeometry(.32,.085,8,16)
 ringGeo.rotateY(PI/2)
 ringGeo.translate(bhX-1.21,DY+1.32,bhZ)
 addPart(scowWood,ringGeo,0xece5d4)

 // Commit merged scow static parts (3 draws!)
 for(const [parts,mat] of [
  [scowWood,sharedPlankMaterial()],
  [scowIron,sharedIronMaterial()],
  [scowRoof,sharedShingleMaterial()]
 ]){
  const m=new T.Mesh(mergeParts(parts),mat)
  m.castShadow=true;m.receiveShadow=true
  scowGroup.add(m)
  disposables.push(m.geometry)
 }

 // Warm glowing ferryman booth window + bow/stern lantern halos moving WITH the scow!
 const scowGlowMat=new T.MeshStandardMaterial({
  color:0x4a5b66,emissive:new T.Color(0xffbe5c),emissiveIntensity:0,roughness:.22,metalness:.1
 })
 const glowParts=[]
 addBox(glowParts,1.1,.78,.08,bhX,DY+1.0,bhZ-.58,0xffdc8a)
 addCyl(glowParts,.12,.10,.26,-HL+.15,DY+gH-.44,0,0xffe49c,8)
 addCyl(glowParts,.12,.10,.26,HL-.15,DY+gH-.44,0,0xffe49c,8)
 const bhWinGeo=mergeParts(glowParts)
 const bhWin=new T.Mesh(bhWinGeo,scowGlowMat)
 scowGroup.add(bhWin)
 disposables.push(scowGlowMat,bhWinGeo)

 const scowHalos=burning([
  ['halo',-HL+.15,DY+gH-.30,0,1.45,.95],
  ['wick',-HL+.15,DY+gH-.32,0,.11,.18],
  ['halo',HL-.15,DY+gH-.30,0,1.45,.95],
  ['wick',HL-.15,DY+gH-.32,0,.11,.18],
  ['halo',bhX,DY+1.95,bhZ-.75,1.05,.72]
 ])
 scowHalos.visible=false
 scowGroup.add(scowHalos)

 // Articulated West & East Hinged Timber Drop-Ramps (lower flat onto crib piers, raise 38 deg underway!)
 function buildDropRamp(dirSign){
  const piv=new T.Group()
  piv.position.set(dirSign*HL,DY,0)
  const rWood=[],rIron=[]
  const rw=FERRY_RAMP_HALF_Z*2
  addBox(rWood,FERRY_RAMP_LEN,.10,rw,dirSign*FERRY_RAMP_LEN*.5,-.04,0,0xd0b892)
  // Iron strap hinges & bevelled steel shore-lip plate
  for(const rz of [-1.65,0,1.65]){
   addBox(rIron,FERRY_RAMP_LEN*.88,.04,.12,dirSign*FERRY_RAMP_LEN*.45,.04,rz,ironDark)
  }
  addBox(rIron,.22,.06,rw,dirSign*(FERRY_RAMP_LEN-.08),-.01,0,0x484d54)
  // Side wooden curb edges on the ramp
  for(const sz of [-1,1]){
   addBox(rWood,FERRY_RAMP_LEN,.14,.12,dirSign*FERRY_RAMP_LEN*.5,.05,sz*(FERRY_RAMP_HALF_Z-.06),redPaint)
  }
  const mw=new T.Mesh(mergeParts(rWood),sharedPlankMaterial())
  const mi=new T.Mesh(mergeParts(rIron),sharedIronMaterial())
  mw.castShadow=true;mw.receiveShadow=true
  piv.add(mw,mi)
  disposables.push(mw.geometry,mi.geometry)
  scowGroup.add(piv)
  return piv
 }
 const westRampPivot=buildDropRamp(-1)
 const eastRampPivot=buildDropRamp(1)

 // Rotating Cast-Iron Cable Guide-Sheaves (spin in exact 1:1 rolling contact with the steel cable!)
 const sheaves=[]
 for(const sx of [-5.4,5.4]){
  const sp=new T.Group()
  sp.position.set(sx,SHEAVE_Y,SHEAVE_Z)
  const sg=[]
  const rim=new T.TorusGeometry(.42,.065,8,18)
  addPart(sg,rim,redPaint)
  for(let k=0;k<4;k++){
   const a=k*PI/4
   addPart(sg,beamGeo([cos(a)*-.40,sin(a)*-.40,0],[cos(a)*.40,sin(a)*.40,0],.03,.03,6),ironDark)
  }
  addCyl(sg,.12,.12,.16,0,-.08,0,ironDark,10,PI/2)
  const sm=new T.Mesh(mergeParts(sg),sharedIronMaterial())
  sp.add(sm)
  disposables.push(sm.geometry)
  scowGroup.add(sp)
  sheaves.push(sp)
 }

 // Working Hand/Donkey Capstan Drum & Handspokes beside the Ferryman's Shelter!
 const capstanPivot=new T.Group()
 capstanPivot.position.set(-1.55,DY,HB-.88)
 const capParts=[]
 addCyl(capParts,.28,.34,.92,0,0,0,0x484c52,12)
 addCyl(capParts,.38,.38,.12,0,.86,0,redPaint,12)
 for(let k=0;k<4;k++){
  const a=k*PI/2
  addPart(capParts,beamGeo([0,.92,0],[cos(a)*.95,.96,sin(a)*.95],.035,.028,6),0xcba978)
 }
 const capMesh=new T.Mesh(mergeParts(capParts),sharedPlankMaterial())
 capstanPivot.add(capMesh)
 disposables.push(capMesh.geometry)
 scowGroup.add(capstanPivot)

 // Vertical spoked iron-and-oak ferry winch-wheel positioned right between the ferryman's hands!
 const wheelPivot=new T.Group()
 wheelPivot.position.set(-1.55,DY+1.06,HB-1.18)
 const wParts=[]
 const wRim=new T.TorusGeometry(.36,.038,8,18)
 addPart(wParts,wRim,redPaint)
 for(let k=0;k<6;k++){
  const a=k*PI/3
  addPart(wParts,beamGeo([0,0,0],[cos(a)*.44,sin(a)*.44,0],.022,.020,6),0xd2b07a)
 }
 addCyl(wParts,.08,.08,.18,0,-.09,0,ironDark,8,PI/2)
 const wMesh=new T.Mesh(mergeParts(wParts),sharedIronMaterial())
 wheelPivot.add(wMesh)
 disposables.push(wMesh.geometry)
 scowGroup.add(wheelPivot)

 // Real throng ferryman slot riding live on the moving scow deck right beside the capstan!
 const ferrymanSlot={seed:8999,phase:.4,hand:null}

 // -------------------------------------------------------------------------
 // E. ANIMATED STERN WAKE & BOW FOAM (26 soft foam ellipses, 1 InstancedMesh!)
 // -------------------------------------------------------------------------
 const N_WAKE=26
 const wakeTex=makeCanvasTex(128,128,(ctx,W,H)=>{
  const g=ctx.createRadialGradient(W/2,H/2,4,W/2,H/2,W/2)
  g.addColorStop(0,'rgba(240,248,255,0.68)')
  g.addColorStop(.55,'rgba(218,236,246,0.34)')
  g.addColorStop(1,'rgba(200,224,238,0)')
  ctx.fillStyle=g;ctx.fillRect(0,0,W,H)
 })
 const wakeGeo=new T.PlaneGeometry(1,1)
 wakeGeo.rotateX(-PI/2)
 const wakeMat=new T.MeshBasicMaterial({
  map:wakeTex,transparent:true,opacity:.65,depthWrite:false
 })
 const wakeInst=new T.InstancedMesh(wakeGeo,wakeMat,N_WAKE)
 wakeInst.frustumCulled=false
 waterHost.add(wakeInst)
 disposables.push(wakeTex,wakeGeo,wakeMat)

 // Warm golden evening lantern pool overlay on the scow deck & slipways (2 draws, evening only!)
 const poolTex=makeCanvasTex(256,256,(ctx,W,H)=>{
  const g=ctx.createRadialGradient(W/2,H/2,4,W/2,H/2,W/2)
  g.addColorStop(0,'rgba(255,204,116,0.75)')
  g.addColorStop(.45,'rgba(255,176,84,0.36)')
  g.addColorStop(1,'rgba(255,148,54,0)')
  ctx.fillStyle=g;ctx.fillRect(0,0,W,H)
 })
 const poolMat=new T.MeshBasicMaterial({
  map:poolTex,transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending
 })
 const scowPoolGeos=[]
 for(const px of [-HL+1.8,0,HL-1.8]){
  const pg=new T.PlaneGeometry(6.8,5.6)
  pg.rotateX(-PI/2);pg.translate(px,DY+.035,0)
  scowPoolGeos.push(pg)
 }
 const scowPoolMesh=new T.Mesh(mergeParts(scowPoolGeos),poolMat)
 scowPoolMesh.visible=false
 scowGroup.add(scowPoolMesh)

 const slipPoolGeos=[]
 for(const [px,pz] of [[12.5,0.6],[16.8,0],[114.8,0.6]]){
  const pg=new T.PlaneGeometry(8.2,6.2)
  pg.rotateX(-PI/2);pg.translate(px,DY+.035,pz)
  slipPoolGeos.push(pg)
 }
 const slipPoolMesh=new T.Mesh(mergeParts(slipPoolGeos),poolMat)
 slipPoolMesh.visible=false
 waterHost.add(slipPoolMesh)
 disposables.push(poolTex,poolMat,scowPoolMesh.geometry,slipPoolMesh.geometry)

 // Dynamic moving evening ferry lights in SITE-LOCAL coordinates (bow & stern gallows lanterns!)
 const ferryLightW={x:20,y:DY+gH-.45-s.y,z:0,colour:0xffbe64,power:16,reach:22,on:g=>(g?.day??1)<.72?1:0}
 const ferryLightE={x:33,y:DY+gH-.45-s.y,z:0,colour:0xffbe64,power:16,reach:22,on:g=>(g?.day??1)<.72?1:0}
 lights.push(ferryLightW,ferryLightE)

 // -------------------------------------------------------------------------
 // F. MIDDAY & EVENING HAMLET THRONG CROWD (g.towns.throng)
 // -------------------------------------------------------------------------
 const company=makeHamletCompany()
 let throngRef=null
 let crowdActive=false

 function ensureHand(slot,throng){
  if(slot.hand)return slot.hand
  const r=seeded(slot.seed)
  const as=slot.role==='goodwife'?'goodwife':'citizen'
  const hatPick=r()
  const hat=hatPick<.32?{name:'tuque',tint:[0x9c2e28,0x2f4b6a,0x4c6238,0x7d5836][slot.seed%4]}:hatPick<.48?{name:'peaked',tint:0x363b42}:null
  const h=throng.add({as,look:outfit(as,r),size:.95+r()*.10,hat})
  h.offset=slot.phase
  slot.hand=h
  return h
 }

 function hideCrowd(){
  if(!crowdActive)return
  crowdActive=false
  for(const slot of company)if(slot.hand)slot.hand.hide()
  if(ferrymanSlot.hand)ferrymanSlot.hand.hide()
 }

 // Scratch math objects for zero-allocation per-frame updates
 const dummy=new T.Object3D()
 const pA=new T.Vector3(),pB=new T.Vector3(),vDir=new T.Vector3(),vUp=new T.Vector3(0,1,0)
 const qRot=new T.Quaternion()

 function placeCableSeg(idx,ax,ay,az,bx,by,bz){
  pA.set(ax,ay,az);pB.set(bx,by,bz)
  vDir.subVectors(pB,pA)
  const len=vDir.length()
  if(len<1e-4){
   dummy.position.set(0,-50,0);dummy.scale.set(0,0,0);dummy.updateMatrix()
   cableInst.setMatrixAt(idx,dummy.matrix);return
  }
  dummy.position.addVectors(pA,pB).multiplyScalar(.5)
  qRot.setFromUnitVectors(vUp,vDir.normalize())
  dummy.quaternion.copy(qRot)
  dummy.scale.set(1,len,1)
  dummy.updateMatrix()
  cableInst.setMatrixAt(idx,dummy.matrix)
 }

 // -------------------------------------------------------------------------
 // G. PER-FRAME ANIMATION TICK (Ferry pose, ramps, sheaves, cable, wake, crowd!)
 // -------------------------------------------------------------------------
 onKitTurn(kit,env=>{
  const {t,g,d=0,night=0}=env
  const wTime=g?.w?.time??t
  const pose=westArmFerryPose(wTime)
  const scowLx=pose.x-FERRY_ORIGIN_X

  // 1. Move & float the working ferry scow cleanly!
  scowGroup.position.set(scowLx,pose.y,0)
  scowGroup.rotation.set(pose.pitch,0,pose.roll,'YXZ')

  // 2. Articulate hinged West & East drop-ramps (flat onto slipway when docked, 38 deg up underway!)
  westRampPivot.rotation.z=-(1-pose.westRamp)*.66
  eastRampPivot.rotation.z=(1-pose.eastRamp)*.66

  // 3. Spin iron guide-sheaves & capstan wheel in exact rolling contact with steel cable!
  for(const sp of sheaves)sp.rotation.z=-pose.sheaveAngle
  capstanPivot.rotation.y=pose.sheaveAngle*.65
  wheelPivot.rotation.z=-pose.sheaveAngle*.85
  // Real throng ferryman updated below alongside crowd

  // 4. Update continuous 95 m sagging steel crossing cable (west span + trough + east span = 56 segs!)
  const wSheaveX=scowLx-5.4,eSheaveX=scowLx+5.4
  const sheaveY=pose.y+SHEAVE_Y
  const nW=10,nM=4,nE=10
  let seg=0
  const sagW=min(1.55,max(.18,(wSheaveX-WEST_WINCH_X)*.022))
  for(let i=0;i<nW;i++){
   const u0=i/nW,u1=(i+1)/nW
   const x0=WEST_WINCH_X+(wSheaveX-WEST_WINCH_X)*u0
   const y0=WINCH_Y+(sheaveY-WINCH_Y)*u0-4*sagW*u0*(1-u0)
   const x1=WEST_WINCH_X+(wSheaveX-WEST_WINCH_X)*u1
   const y1=WINCH_Y+(sheaveY-WINCH_Y)*u1-4*sagW*u1*(1-u1)
   placeCableSeg(seg++,x0,y0,WINCH_Z,x1,y1,WINCH_Z)
  }
  for(let i=0;i<nM;i++){
   const u0=i/nM,u1=(i+1)/nM
   const x0=wSheaveX+(eSheaveX-wSheaveX)*u0
   const x1=wSheaveX+(eSheaveX-wSheaveX)*u1
   placeCableSeg(seg++,x0,sheaveY,SHEAVE_Z,x1,sheaveY,SHEAVE_Z)
  }
  const sagE=min(1.55,max(.18,(EAST_WINCH_X-eSheaveX)*.022))
  for(let i=0;i<nE;i++){
   const u0=i/nE,u1=(i+1)/nE
   const x0=eSheaveX+(EAST_WINCH_X-eSheaveX)*u0
   const y0=sheaveY+(WINCH_Y-sheaveY)*u0-4*sagE*u0*(1-u0)
   const x1=eSheaveX+(EAST_WINCH_X-eSheaveX)*u1
   const y1=sheaveY+(WINCH_Y-sheaveY)*u1-4*sagE*u1*(1-u1)
   placeCableSeg(seg++,x0,y0,WINCH_Z,x1,y1,WINCH_Z)
  }
  cableInst.instanceMatrix.needsUpdate=true

  // 5. Animated stern wake & bow ripple foam behind moving scow!
  const speedRatio=min(1,abs(pose.vx)/FERRY_SPEED)
  const wakeDir=pose.vx>=0?-1:1
  for(let i=0;i<N_WAKE;i++){
   if(speedRatio<.06){
    dummy.position.set(0,-50,0);dummy.scale.set(0,0,0);dummy.updateMatrix()
    wakeInst.setMatrixAt(i,dummy.matrix);continue
   }
   const age=((wTime*.55+i/N_WAKE)%1)
   const dist=HL+.6+age*17.5*speedRatio
   const spread=(i%2===0?1:-1)*(.7+age*2.6)+sin(i*7.1)*.45
   const sc=(1.3+age*3.1)*(1-age*.65)*speedRatio
   dummy.position.set(scowLx+wakeDir*dist,.06,spread)
   dummy.rotation.set(0,0,0)
   dummy.scale.set(sc*1.5,1,sc)
   dummy.updateMatrix()
   wakeInst.setMatrixAt(i,dummy.matrix)
  }
  wakeInst.instanceMatrix.needsUpdate=true

  // 6. Evening lanterns & soft halos
  const glow=night>.12?min(1,(night-.12)/.35):0
  scowGlowMat.emissiveIntensity=glow*2.6
  wakeMat.opacity=.62*(1-night*.72)
  scowHalos.visible=glow>.08
  slipHalos.visible=glow>.08
  poolMat.opacity=.58*glow
  scowPoolMesh.visible=glow>.06
  slipPoolMesh.visible=glow>.06
  ferryLightW.x=scowLx-HL+.6
  ferryLightE.x=scowLx+HL-.6

  // 7. Midday & evening hamlet crowd via g.towns.throng (1.25 m player clearance!)
  const throng=g?.towns?.throng
  if(throng)throngRef=throng
  if(!throng||d>210){hideCrowd();return}
  crowdActive=true
  const isEve=night>.28
  const pWx=g?.me?.x??g?.p?.x??1e9,pWz=g?.me?.z??g?.p?.z??1e9

  // Live throng ferryman riding smoothly on the moving scow beside his capstan wheel!
  {
   if(!ferrymanSlot.hand){
    const r=seeded(ferrymanSlot.seed)
    const fh=throng.add({as:'citizen',look:outfit('citizen',r),size:1.03,hat:{name:'peaked',tint:0x243246}})
    fh.offset=ferrymanSlot.phase
    ferrymanSlot.hand=fh
   }
   const underway=abs(pose.vx)>.15
   const fClip=underway?'wheel':isEve?'idle':'tally'
   const fProp=underway?null:isEve?'lantern':'books'
   const fYaw=underway?PI:(pose.atWest?-PI/2:PI/2)
   ferrymanSlot.hand.put(pose.x-1.55,pose.y+DY,pose.z+HB-1.64,fYaw,fClip,wTime,fProp)
  }
  for(const slot of company){
   const onDuty=slot.mode==='all'||(slot.mode==='day'&&!isEve)||(slot.mode==='eve'&&isEve)
   if(!onDuty){if(slot.hand)slot.hand.hide();continue}
   const h=ensureHand(slot,throng)
   let lx=slot.x??0,lz=slot.z??0,yaw=slot.a??0,clip=slot.clip||'chat',run=wTime
   if(slot.loop){
    const pts=slot.loop,n=pts.length
    let total=0
    const lens=[]
    for(let i=0;i<n;i++){
     const a=pts[i],b=pts[(i+1)%n]
     const L=hypot(b[0]-a[0],b[1]-a[1])
     lens.push(L);total+=L
    }
    const dist=((wTime*(slot.spd||.92)+slot.phase*3)%total+total)%total
    let acc=0,segI=0
    for(let i=0;i<n;i++){if(acc+lens[i]>=dist){segI=i;break}acc+=lens[i]}
    const a=pts[segI],b=pts[(segI+1)%n],u=(dist-acc)/max(.01,lens[segI])
    lx=a[0]+(b[0]-a[0])*u;lz=a[1]+(b[1]-a[1])*u
    yaw=atan2(b[0]-a[0],b[1]-a[1])
    clip='walk';run=dist
   }
   const w=kit.toWorld(lx,lz)
   let wx=w.x,wz=w.z
   const pdx=wx-pWx,pdz=wz-pWz,pd=hypot(pdx,pdz)
   if(pd<1.25&&pd>1e-3){
    wx=pWx+(pdx/pd)*1.25;wz=pWz+(pdz/pd)*1.25
   }
   if(abs(lx-slot._lx)>.25||abs(lz-slot._lz)>.25){
    slot._lx=lx;slot._lz=lz
    const slipY=westArmSlipwayFloor(wx,wz)
    slot._wy=slipY>-Infinity?slipY:s.y+ground(lx,lz)
   }
   const held=slot.id==='wf-deck-1'&&isEve?'lantern':(slot.prop||null)
   h.put(wx,slot._wy,wz,yaw,clip,run,held)
  }
 })

 onKitClose(kit,()=>{
  for(const slot of company){if(slot.hand){slot.hand.leave();slot.hand=null}}
  if(ferrymanSlot.hand){ferrymanSlot.hand.leave();ferrymanSlot.hand=null}
  waterHost.removeFromParent()
  for(const d of disposables)d.dispose()
 })
}

// ---------------------------------------------------------------------------
// 3. DISTANT STAND-IN FOR THE WEST ARM FERRY CROSSING (visible from 400 m!)
// ---------------------------------------------------------------------------
export function distantWestArmFerry(b,s){
 if(s?.id!==FERRY_ID)return
 const y0=-s.y
 // Twin red winch towers + silhouette of ferry scow mid-channel + East shelter
 for(const wx of [12.4,116.2]){
  b.box('oak',0xb03c2e,wx,y0+.8,-3.25,1.8,3.6,1.5)
 }
 b.box('oak',0xb03c2e,65,y0+.2,0,12.8,1.2,6.0)
 b.box('oak',0x8c7052,120.8,y0+2.0,5.0,3.8,2.4,2.4)
}

registerBuilding('ferry-toll-office',buildFerryTollOffice)
registerProp('west-arm-ferry-system',buildWestArmFerrySystem)
