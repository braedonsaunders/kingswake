import {isCurtain} from './streamQueue.js'
import {prepareTow,swimAlong,tow} from './sturgeon.js'
import {crossings} from '../shared/crossings.js'
import {boatyard,updateCrossing} from './crossings.js'
import {meetingPerson} from '../shared/eventPeople.js'
import {absent,reactionAt} from '../shared/citizens.js'
import {reactFigure} from './reactFigure.js'
import {buildOddity,updateOddity} from './lakeOddities.js'
import {oddities} from '../shared/lakeOddities.js'
import {hazards,hazardPoint} from '../shared/lakeHazards.js'
import {buildHazard,updateHazard} from './lakeHazards.js'
import * as T from 'three'
import {beast,makeBeast} from './beasts.js'
import {flock} from './gulls.js'
import {glowball} from './beacons.js'
import {buildMailboxVisual,buildSofaVisual,updateMailboxVisual,updateSofaVisual} from './waterMeetingsPair2.js'
import {buildHatVisual,buildMistVisual,updateHatVisual,updateMistVisual} from './waterMeetingsPair3.js'
import {buildBeaverVisual,buildKiteVisual,buildLanternsVisual,buildTeaRaftVisual,updateBeaverVisual,updateKiteVisual,updateLanternsVisual,updateTeaRaftVisual} from './waterMeetingsPair45.js'
import {
 knocking,overhead,MEETING_KINDS,MEETING_RADIUS,compassOf,canMeetAction,meetingAt,meetingPrompt
} from '../shared/waterMeetings.js'

const {sin,cos,atan2,hypot,abs,max,min,sqrt,floor,PI}=Math
const clamp=(v,a=0,b=1)=>max(a,min(b,v))

// Deterministic pseudo-random helper for repeatable procedural textures.
function hash2(a,b){
 let n=Math.imul(a|0,374761393)+Math.imul(b|0,668265263)
 n=(n^(n>>>13))*1274126177
 return ((n^(n>>>16))>>>0)/4294967296
}

// ---------------------------------------------------------------------------
// 1. Common Loon breeding plumage + articulated racing bird
// ---------------------------------------------------------------------------
let loonMats=null
function getLoonMaterials(){
 if(loonMats)return loonMats
 const c=document.createElement('canvas');c.width=256;c.height=256
 const ctx=c.getContext('2d')
 ctx.fillStyle='#101417'
 ctx.fillRect(0,0,256,256)
 ctx.fillStyle='#eceae2'
 ctx.fillRect(0,184,256,72)
 ctx.fillStyle='#181e22'
 for(let x=0;x<256;x+=8){
  ctx.fillRect(x,178,4,8)
  ctx.fillRect((x+4)%256,186,3,5)
 }
 ctx.fillStyle='#f4f2ea'
 for(let row=0;row<9;row++){
  const y=38+row*14
  const h=row<2?4:row<6?7:5
  const w=row<2?4:row<6?9:6
  const step=row<2?12:16
  for(let x=(row%2)*(step>>1);x<256;x+=step){
   if(row>7&&((x/step)&1))continue
   ctx.fillRect(x+2,y,w,h)
  }
 }
 ctx.strokeStyle='rgba(255,255,255,0.08)'
 ctx.lineWidth=1
 for(let y=24;y<180;y+=6){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(256,y);ctx.stroke()}
 const bodyTex=new T.CanvasTexture(c)
 bodyTex.colorSpace=T.SRGBColorSpace;bodyTex.wrapS=T.RepeatWrapping;bodyTex.needsUpdate=true

 const nc=document.createElement('canvas');nc.width=256;nc.height=128
 const nctx=nc.getContext('2d')
 const grad=nctx.createLinearGradient(0,0,0,128)
 grad.addColorStop(0,'#0e1b18')
 grad.addColorStop(.5,'#11241e')
 grad.addColorStop(1,'#0d1416')
 nctx.fillStyle=grad;nctx.fillRect(0,0,256,128)
 nctx.fillStyle='#f4f2eb'
 for(let x=6;x<250;x+=10){
  const centerDist=abs(x-128)
  if(centerDist>16&&centerDist<116)nctx.fillRect(x,44,5,34)
  if(centerDist>30&&centerDist<88)nctx.fillRect(x+1,18,3,11)
 }
 const neckTex=new T.CanvasTexture(nc)
 neckTex.colorSpace=T.SRGBColorSpace;neckTex.wrapS=T.RepeatWrapping;neckTex.needsUpdate=true

 loonMats={
  body:new T.MeshStandardMaterial({name:'Loon · mantle',map:bodyTex,roughness:.36,metalness:.04}),
  neck:new T.MeshStandardMaterial({name:'Loon · collar',map:neckTex,roughness:.32,metalness:.06}),
  head:new T.MeshStandardMaterial({name:'Loon · head',color:0x10221c,roughness:.3,metalness:.08}),
  bill:new T.MeshStandardMaterial({name:'Loon · bill',color:0x1a1e24,roughness:.24,metalness:.08}),
  eye:new T.MeshStandardMaterial({name:'Loon · eye',color:0xd81e18,emissive:0x420604,roughness:.08,metalness:.05}),
  wing:new T.MeshStandardMaterial({name:'Loon · wing',map:bodyTex,roughness:.38,metalness:.04}),
  spray:new T.MeshStandardMaterial({name:'Meeting · spray',color:0xeef6fa,roughness:.45,metalness:0,transparent:true,opacity:.65,depthWrite:false}),
  drop:new T.MeshStandardMaterial({name:'Meeting · water drop',color:0xc8e4f2,emissive:0x14222a,emissiveIntensity:.08,roughness:.08,metalness:.04,envMapIntensity:1.6,transparent:true,opacity:.52,depthWrite:false})
 }
 return loonMats
}

function buildLoonVisual(){
 const mats=getLoonMaterials()
 const root=new T.Group();root.name='WaterMeeting · loon'
 const bodyGrp=new T.Group();root.add(bodyGrp)

 const bodyGeo=new T.SphereGeometry(1,22,14)
 bodyGeo.scale(.24,.155,.52)
 const body=new T.Mesh(bodyGeo,mats.body)
 body.position.set(0,.05,0)
 body.castShadow=body.receiveShadow=true
 bodyGrp.add(body)

 const rumpGeo=new T.ConeGeometry(.155,.34,14)
 rumpGeo.rotateX(PI/2+.16)
 const rump=new T.Mesh(rumpGeo,mats.body)
 rump.position.set(0,.055,.46)
 rump.scale.set(1.15,.62,1)
 bodyGrp.add(rump)

 const wings=[]
 for(const f of [-1,1]){
  const wGrp=new T.Group()
  wGrp.position.set(f*.145,.085,-.03)
  const wGeo=new T.SphereGeometry(1,14,10)
  wGeo.scale(.052,.088,.37)
  const wm=new T.Mesh(wGeo,mats.wing)
  wm.position.set(0,0,.05)
  wm.rotation.set(-.06,f*.06,f*.12)
  wm.castShadow=true
  wGrp.add(wm)
  bodyGrp.add(wGrp)
  wings.push(wGrp)
 }

 const chestGeo=new T.SphereGeometry(1,18,14)
 chestGeo.scale(.165,.148,.24)
 const chest=new T.Mesh(chestGeo,mats.body)
 chest.position.set(0,.078,-.30)
 bodyGrp.add(chest)

 const neckGrp=new T.Group()
 neckGrp.position.set(0,.125,-.34)
 bodyGrp.add(neckGrp)

 const neckGeo=new T.CylinderGeometry(.064,.114,.35,18,1,false)
 const neck=new T.Mesh(neckGeo,mats.neck)
 neck.position.set(0,.155,-.025)
 neck.rotation.x=-.12
 neck.castShadow=true
 neckGrp.add(neck)

 const headGrp=new T.Group()
 headGrp.position.set(0,.31,-.06)
 neckGrp.add(headGrp)

 const craniumGeo=new T.SphereGeometry(1,16,12)
 craniumGeo.scale(.084,.082,.125)
 const cranium=new T.Mesh(craniumGeo,mats.head)
 cranium.position.set(0,.02,-.03)
 cranium.castShadow=true
 headGrp.add(cranium)

 const browGeo=new T.SphereGeometry(1,12,8)
 browGeo.scale(.068,.055,.075)
 const brow=new T.Mesh(browGeo,mats.head)
 brow.position.set(0,.05,-.07)
 headGrp.add(brow)

 const eyeGeo=new T.SphereGeometry(.018,10,8)
 for(const f of [-1,1]){
  const eye=new T.Mesh(eyeGeo,mats.eye)
  eye.position.set(f*.071,.036,-.085)
  headGrp.add(eye)
 }

 const billGeo=new T.ConeGeometry(.026,.22,10)
 billGeo.rotateX(-PI/2-.04)
 const bill=new T.Mesh(billGeo,mats.bill)
 bill.position.set(0,.01,-.22)
 bill.scale.set(.78,1.05,1)
 bill.castShadow=true
 headGrp.add(bill)

 const bowRingGeo=new T.RingGeometry(.18,.34,18)
 bowRingGeo.rotateX(-PI/2)
 const bowRing=new T.Mesh(bowRingGeo,mats.spray)
 bowRing.position.set(0,.02,-.28)
 bowRing.visible=false
 root.add(bowRing)

 bodyGrp.scale.setScalar(1.28)
 const wake=buildWakeRibbon({length:54,bowHalf:.32,tailHalf:9.4,crestLift:.115,glints:0})
 return {
  root,bodyGrp,neckGrp,headGrp,wings,bowRing,wake,
  dispose(){
   wake.dispose()
   root.traverse(o=>{if(o.isMesh)o.geometry?.dispose()})
   root.removeFromParent()
  }
 }
}

// ---------------------------------------------------------------------------
// 2. Clumped wet-fur procedural strand normal & roughness maps + moose model
// ---------------------------------------------------------------------------
let wetFurMaps=null
function getWetFurMaps(){
 if(wetFurMaps)return wetFurMaps
 const S=256
 const H=new Float32Array(S*S)
 const clumpMask=new Float32Array(S*S)

 // Matte mottled dark undercoat base with fine organic breakup (zero long lines).
 for(let y=0;y<S;y++)for(let x=0;x<S;x++){
  const coarse=hash2(x>>3,y>>3)
  const med=hash2(x>>2,y>>2)
  const fine=hash2(x,y)
  H[y*S+x]=.18+.18*coarse+.14*med+.12*fine
 }

 // ~3400 tiny, short, broken matted wet-hair tufts pointing down and slightly back
 // (10x finer & shorter than wood-like strands: invisible as lines at 5 m).
 const tufts=3400
 for(let i=0;i<tufts;i++){
  const sx=hash2(i,11)*S
  const sy=hash2(i,23)*S
  const len=2.5+hash2(i,37)*4.8
  const halfW=.7+hash2(i,51)*1.3
  const drift=(hash2(i,67)-.42)*2.2
  const peak=.44+hash2(i,83)*.44
  const steps=Math.ceil(len)
  for(let k=0;k<=steps;k++){
   const u=k/steps
   const taper=sin(u*PI)**.75
   const w=max(.6,halfW*taper)
   const cx=sx+drift*u
   const cy=sy+k
   const iy=((floor(cy)%S)+S)%S
   const x0=floor(cx-w),x1=Math.ceil(cx+w)
   for(let xi=x0;xi<=x1;xi++){
    const dx=(xi-cx)/w
    if(abs(dx)>=1)continue
    const prof=1-dx*dx
    const hVal=peak*taper*(.45+.55*prof)
    const ix=((xi%S)+S)%S
    const idx=iy*S+ix
    if(hVal>H[idx])H[idx]=hVal
    if(prof*taper>clumpMask[idx])clumpMask[idx]=prof*taper
   }
  }
 }

 // Pack normal map into RGBA (R=nx, G=ny, B=nz, A=ny) for both KW_PACKED and standard PBR.
 const normData=new Uint8Array(S*S*4)
 const roughData=new Uint8Array(S*S*4)
 const coatData=new Uint8Array(S*S*4)
 const strength=1.15
 for(let y=0;y<S;y++)for(let x=0;x<S;x++){
  const xm=(x-1+S)%S,xp=(x+1)%S
  const ym=(y-1+S)%S,yp=(y+1)%S
  const gx=(H[y*S+xp]-H[y*S+xm])*strength
  const gy=(H[yp*S+x]-H[ym*S+x])*strength
  let nx=-gx,ny=-gy,nz=1
  const inv=1/sqrt(nx*nx+ny*ny+nz*nz)
  nx*=inv;ny*=inv;nz*=inv
  const o=(y*S+x)*4
  const rx=clamp(Math.round((nx*.5+.5)*255),0,255)
  const ry=clamp(Math.round((ny*.5+.5)*255),0,255)
  const rz=clamp(Math.round((nz*.5+.5)*255),0,255)
  normData[o]=rx;normData[o+1]=ry;normData[o+2]=rz;normData[o+3]=ry

  // Matted wet micro-clumps: soft damp highlight (~0.48-0.56) on clumps, matte undercoat (~0.72-0.84).
  const c=clumpMask[y*S+x]
  const patch=.85+.15*hash2(x>>4,y>>4)
  const roughVal=clamp((.96-.30*c)*patch,0.60,1.0)
  const rg=Math.round(roughVal*255)
  roughData[o]=rg;roughData[o+1]=rg;roughData[o+2]=rg;roughData[o+3]=255

  // Dark warm soaked-brown wet fur matching wetMooseMat seamlessly for ears & rounded bell.
  const shade=.54+.46*H[y*S+x]
  coatData[o]=clamp(Math.round(54*shade),0,255)
  coatData[o+1]=clamp(Math.round(43*shade),0,255)
  coatData[o+2]=clamp(Math.round(36*shade),0,255)
  coatData[o+3]=255
 }

 const makeTex=(data,srgb,rep)=>{
  const tex=new T.DataTexture(data,S,S,T.RGBAFormat)
  tex.wrapS=tex.wrapT=T.RepeatWrapping
  tex.repeat.set(rep,rep)
  tex.magFilter=T.LinearFilter
  tex.minFilter=T.LinearMipmapLinearFilter
  tex.generateMipmaps=true
  tex.anisotropy=4
  if(srgb)tex.colorSpace=T.SRGBColorSpace
  tex.needsUpdate=true
  return tex
 }

 const normalTex=makeTex(normData,false,16)
 const roughTex=makeTex(roughData,false,16)
 const coatTex=makeTex(coatData,true,4)

 const attachMat=new T.MeshPhysicalMaterial({
  name:'WaterMeeting · wet fur attachment',
  map:coatTex,normalMap:normalTex,roughnessMap:roughTex,
  normalScale:new T.Vector2(.30,.30),
  roughness:.76,metalness:0,envMapIntensity:.44,
  sheen:.42,sheenRoughness:.28,sheenColor:new T.Color(0x8295a2),
  clearcoat:.14,clearcoatRoughness:.38
 })
 const earInnerMat=new T.MeshStandardMaterial({
  name:'WaterMeeting · moose ear inner',
  color:0x2b2420,normalMap:normalTex,roughnessMap:roughTex,
  normalScale:new T.Vector2(.28,.28),
  roughness:.88,metalness:0,envMapIntensity:.45
 })
 // Same soaked wet-fur coat + normal/roughness/sheen as the head so muzzle blends with zero seam.
 const muzzleMat=new T.MeshPhysicalMaterial({
  name:'WaterMeeting · moose muzzle',
  map:coatTex,vertexColors:true,normalMap:normalTex,roughnessMap:roughTex,
  normalScale:new T.Vector2(.30,.30),
  roughness:.76,metalness:0,envMapIntensity:.44,
  sheen:.42,sheenRoughness:.28,sheenColor:new T.Color(0x8295a2),
  clearcoat:.14,clearcoatRoughness:.38
 })

 wetFurMaps={normalTex,roughTex,coatTex,attachMat,earInnerMat,muzzleMat}
 return wetFurMaps
}

// Wet-fur material for the swimming bull moose: nearly black-brown soaked hide,
// ultra-fine broken matted micro-clumps (no wood-grain lines at 5 m), soft grazing
// wet edge light along the back via standard MeshPhysicalMaterial sheen.
let wetMooseMat=null
function getWetMooseMaterial(){
 if(wetMooseMat)return wetMooseMat
 const p=beast('moose')
 const {normalTex,roughTex}=getWetFurMaps()
 const m=new T.MeshPhysicalMaterial({
  name:'WaterMeeting · wet moose',
  map:p.material.map,
  normalMap:normalTex,
  roughnessMap:roughTex,
  normalScale:new T.Vector2(.30,-.30),
  roughness:.76,
  metalness:0,
  envMapIntensity:.44,
  color:new T.Color(.26,.225,.20),
  sheen:.42,
  sheenRoughness:.28,
  sheenColor:new T.Color(0x8295a2),
  clearcoat:.14,
  clearcoatRoughness:.38
 })
 m.defines={...p.material.defines}
 wetMooseMat=m
 return m
}

// Build a sculpted cupped moose ear (~23 cm) with dark wet outer fur & fuzzy inner cup.
function buildMooseEar(side,furMat,innerMat){
 const piv=new T.Group()
 piv.name=side>0?'EarR':'EarL'
 const outerGeo=new T.CylinderGeometry(.032,.056,.23,12,4,true,0,PI*1.32)
 outerGeo.rotateY(-PI*.66)
 outerGeo.translate(0,.115,0)
 // Taper the upper ear tip into a pointed oval moose-ear leaf.
 const pos=outerGeo.attributes.position
 for(let i=0;i<pos.count;i++){
  const y=pos.getY(i),u=clamp(y/.23,0,1)
  const pinch=u<.15?.75+u*1.65:u>.65?max(.14,1-((u-.65)/.35)**1.55):1.06
  const bow=sin(u*PI)*.024
  pos.setX(i,pos.getX(i)*pinch)
  pos.setZ(i,pos.getZ(i)*pinch+bow)
 }
 outerGeo.computeVertexNormals()
 const outer=new T.Mesh(outerGeo,furMat)
 outer.castShadow=true
 piv.add(outer)

 const innerGeo=outerGeo.clone()
 innerGeo.scale(.86,.92,.82)
 const inner=new T.Mesh(innerGeo,innerMat)
 inner.material=innerMat
 inner.position.set(0,.008,-.008)
 // Flip faces inward so the concave cup lining faces forward.
 const idx=innerGeo.index
 if(idx){
  for(let i=0;i<idx.count;i+=3){
   const b=idx.getX(i+1),c=idx.getX(i+2)
   idx.setX(i+1,c);idx.setX(i+2,b)
  }
  innerGeo.computeVertexNormals()
 }
 piv.add(inner)
 return piv
}

// Build a soft, rounded wet-fur throat beard ("bell") tucked under the moose's jaw/throat
// (no pointed spike; plump rounded dewlap lobe that wraps angular throat shards near waterline).
function buildMooseBell(){
 // moose.bin carries its own throat beard; keep a clean pivot for dripping water beads (no added spike/ball).
 const piv=new T.Group()
 piv.name='MooseBell'
 return piv
}

let snortGeo=null,dropGeo=null
function buildMooseVisual(seed,gullClock){
 const scale=1.18
 const b=makeBeast('moose',{scale,seed})
 const mat=getWetMooseMaterial()
 const {attachMat,earInnerMat,muzzleMat}=getWetFurMaps()
 const mats=getLoonMaterials()
 b.mesh.material=mat
 const root=new T.Group();root.name='WaterMeeting · moose'
 root.add(b.group)

 if(!snortGeo){const c=document.createElement("canvas");c.width=64;c.height=64;const x=c.getContext("2d");const gr=x.createRadialGradient(32,32,2,32,32,30);gr.addColorStop(0,"rgba(240,248,255,0.62)");gr.addColorStop(.45,"rgba(225,240,250,0.28)");gr.addColorStop(1,"rgba(225,240,250,0)");x.fillStyle=gr;x.fillRect(0,0,64,64);snortGeo=new T.CanvasTexture(c);snortGeo.colorSpace=T.SRGBColorSpace}
 dropGeo??=new T.SphereGeometry(.011,8,6)

 const snorts=[],ears=[],bellDrops=[],backDrops=[]
 let bell=null

 if(b.bones.head){
  // Use moose.bin's own seamless wet-fur head & snout (zero extra cap or seam),
  // mounting only the nostril mist puffs at the lateral nostrils.
  const snout=new T.Group()
  snout.position.set(.106,-.262,-.362)
  snout.rotation.set(.06,-.19,0,'YXZ')
  b.bones.head.add(snout)
  for(const f of [-1,1]){
   const puff=new T.Sprite(new T.SpriteMaterial({map:snortGeo,transparent:true,opacity:.38,depthWrite:false}))
   puff.material.userData={own:true}
   puff.position.set(f*.078,.004,-.065)
   puff.visible=false
   snout.add(puff)
   snorts.push(puff)
  }

  // Articulated wet-fur moose ears seated right at the ear sockets under the antlers.
  for(const f of [-1,1]){
   const ear=buildMooseEar(f,attachMat,earInnerMat)
   ear.position.set(f*.155,-.055,.035)
   ear.rotation.order='YXZ'
   b.bones.head.add(ear)
   ears.push({grp:ear,side:f,phase:hash2(seed,f>0?7:13)*6.28})
  }

  // Rounded wet fur throat beard ("bell") tucked smoothly under the jaw/throat.
  bell=buildMooseBell()
  bell.position.set(.048,-.28,-.16)
  bell.rotation.set(0,-.16,0,'YXZ')
  b.bones.head.add(bell)
  for(let i=0;i<4;i++){
   const dm=new T.Mesh(dropGeo,mats.drop)
   dm.userData.sharedGeo=true
   dm.visible=false
   bell.add(dm)
   bellDrops.push({mesh:dm,phase:i/4})
  }
 }

 // Water droplets/rivulets running off the wet shoulders & upper back ridge.
 const mounts=[
  {bone:b.bones.chest,zBase:-.04,zSpan:.28,yTop:.29,xWide:.14},
  {bone:b.bones.hips,zBase:-.22,zSpan:.34,yTop:.23,xWide:.13}
 ]
 for(let i=0;i<12;i++){
  const mnt=mounts[i<6?0:1]
  if(!mnt.bone)continue
  const side=(i&1)?1:-1
  const uZ=((i%6)/5-.5)*mnt.zSpan
  const dm=new T.Mesh(dropGeo,mats.drop)
  dm.userData.sharedGeo=true
  mnt.bone.add(dm)
  backDrops.push({
   mesh:dm,side,
   z:mnt.zBase+uZ,
   yTop:mnt.yTop-.02*(i%3),
   xWide:mnt.xWide,
   phase:hash2(seed+i*7,41),
   speed:.52+hash2(seed+i*13,59)*.34
  })
 }

 // Long narrow light-catching V-wake ribbon (readable from 100 m on calm water).
 const wake=buildWakeRibbon({length:78,bowHalf:.68,tailHalf:14.5,crestLift:.14,glints:0})

 // Small flock of 5 Ring-billed gulls wheeling above the crossing moose.
 const gulls=flock(5,gullClock)
 gulls.mesh.frustumCulled=false

 return {
  root,beast:b,scale,snorts,ears,bell,bellDrops,backDrops,wake,gulls,
  dispose(){
   wake.dispose()
   gulls.dispose()
   for(const s of snorts)s.material.dispose()
   root.traverse(o=>{
    if(o.isMesh&&o!==b.mesh&&!o.userData.sharedGeo&&o.geometry!==snortGeo)o.geometry?.dispose()
   })
   b.dispose()
   root.removeFromParent()
  }
 }
}

// ---------------------------------------------------------------------------
// 3. Long, narrow, wave-conforming V-wake ribbon (zero custom shaders)
// ---------------------------------------------------------------------------
let wakeMats=null
function getWakeMaterial(){
 if(wakeMats)return wakeMats
 const W=256,H=256
 // Colour + alpha canvas: crisp narrow silver-bright Kelvin V-crest arms
 // with fine diagonal feather wavelets and a translucent calm inner slick.
 const c=document.createElement('canvas');c.width=W;c.height=H
 const ctx=c.getContext('2d')
 const img=ctx.createImageData(W,H)
 const d=img.data
 const normData=new Uint8Array(W*H*4)

 for(let y=0;y<H;y++){
  const v=y/(H-1) // 0 = bow, 1 = far tail
  const bowIn=clamp(v/.035,0,1)
  const tailOut=1-clamp((v-.58)/.42,0,1)
  const env=bowIn*(tailOut*tailOut*(3-2*tailOut))
  for(let x=0;x<W;x++){
   const u=(x/(W-1))*2-1 // -1 .. +1 across wake
   const au=abs(u)
   // Primary sharp Kelvin V-crest at |u| = 0.84, secondary echo crest at 0.64.
   const dMain=(au-.84)/.092
   const dEcho=(au-.62)/.082
   const mainCrest=Math.exp(-dMain*dMain)
   const echoCrest=Math.exp(-dEcho*dEcho)*.56
   // Fine diagonal Kelvin feather wavelets along each arm.
   const feather=.68+.32*sin(v*78-au*24+sin(v*17+u*9)*.8)
   const ripple=.75+.25*sin(v*135+au*38)
   // Subtle white frothy bow collar right behind chest (v < 0.16).
   const bowFoam=Math.exp(-(((v-.05)/.075)**2))*Math.exp(-((au/.52)**2))*.58*(.6+.4*hash2(x>>1,y>>1))
   // Calm thin glassy V-sheen just inside the arms.
   const slick=(au<.84?(.05+.05*Math.exp(-(((au-.45)/.32)**2))):0)*(1-v*.6)

   const crest=(mainCrest*feather+echoCrest*ripple)
   const alpha=clamp((crest*.92+bowFoam+slick)*env,0,.96)

   // Pale sky-silver light along the crest lip, soft cool foam at bow.
   const bright=clamp(.78+.22*(mainCrest+bowFoam),0,1)
   const o=(y*W+x)*4
   d[o]=Math.round(224*bright+31*mainCrest)
   d[o+1]=Math.round(238*bright+17*mainCrest)
   d[o+2]=Math.round(248*bright+7*mainCrest)
   d[o+3]=Math.round(alpha*255)

   // Analytical tangent-space normal across the V-crest ridges + feather wavelets.
   const slopeX=(u>=0?1:-1)*(-dMain*mainCrest*1.85-dEcho*echoCrest*.95)
   const slopeY=.42*mainCrest*cos(v*78-au*24)
   const inv=1/sqrt(slopeX*slopeX+slopeY*slopeY+1)
   normData[o]=clamp(Math.round((-slopeX*inv*.5+.5)*255),0,255)
   normData[o+1]=clamp(Math.round((-slopeY*inv*.5+.5)*255),0,255)
   normData[o+2]=clamp(Math.round((inv*.5+.5)*255),0,255)
   normData[o+3]=255
  }
 }
 ctx.putImageData(img,0,0)
 const map=new T.CanvasTexture(c)
 map.colorSpace=T.SRGBColorSpace
 map.wrapS=T.ClampToEdgeWrapping
 map.wrapT=T.ClampToEdgeWrapping
 map.anisotropy=4
 map.needsUpdate=true

 const normalMap=new T.DataTexture(normData,W,H,T.RGBAFormat)
 normalMap.wrapS=T.ClampToEdgeWrapping
 normalMap.wrapT=T.ClampToEdgeWrapping
 normalMap.magFilter=T.LinearFilter
 normalMap.minFilter=T.LinearMipmapLinearFilter
 normalMap.generateMipmaps=true
 normalMap.needsUpdate=true

 wakeMats=new T.MeshStandardMaterial({
  name:'WaterMeeting · V-wake',
  map,normalMap,
  normalScale:new T.Vector2(1.9,1.9),
  color:0xf6fcff,
  emissive:0x9fc4de,
  emissiveIntensity:.62,
  roughness:.10,
  metalness:.05,
  envMapIntensity:2.6,
  transparent:true,
  opacity:.96,
  depthWrite:false,
  side:T.DoubleSide,
  polygonOffset:true,
  polygonOffsetFactor:-1,
  polygonOffsetUnits:-1
 })
 return wakeMats
}

// Across-row profile concentrating vertices right on the raised V-arms (|u|=0.84).
const WAKE_U=[-1,-.92,-.84,-.72,0,.72,.84,.92,1]
const WAKE_ROWS=26

function buildWakeRibbon({length,bowHalf,tailHalf,crestLift,glints=2}){
 const cols=WAKE_U.length
 const vCount=WAKE_ROWS*cols
 const pos=new Float32Array(vCount*3)
 const norm=new Float32Array(vCount*3)
 const uv=new Float32Array(vCount*2)
 const idx=[]
 for(let r=0;r<WAKE_ROWS;r++){
  const v=r/(WAKE_ROWS-1)
  for(let c=0;c<cols;c++){
   const k=r*cols+c
   uv[k*2]=(WAKE_U[c]+1)*.5
   uv[k*2+1]=v
   norm[k*3+1]=1
  }
  if(r<WAKE_ROWS-1){
   for(let c=0;c<cols-1;c++){
    const a=r*cols+c,b=a+1,d=(r+1)*cols+c,e=d+1
    idx.push(a,d,b,b,d,e)
   }
  }
 }
 const geo=new T.BufferGeometry()
 const posAttr=new T.BufferAttribute(pos,3);posAttr.setUsage(T.DynamicDrawUsage)
 const normAttr=new T.BufferAttribute(norm,3);normAttr.setUsage(T.DynamicDrawUsage)
 geo.setAttribute('position',posAttr)
 geo.setAttribute('normal',normAttr)
 geo.setAttribute('uv',new T.BufferAttribute(uv,2))
 geo.setIndex(idx)
 const mesh=new T.Mesh(geo,getWakeMaterial())
 mesh.name='WaterMeeting · wake'
 mesh.frustumCulled=false
 mesh.renderOrder=2

 // Subtle distant wake-edge sun glints so the shining V-wake catches the eye at 100 m.
 const glintGroup=new T.Group()
 const motes=[]
 for(let i=0;i<glints;i++){
  const sp=glowball(0xf2faff,1.05)
  sp.userData.own=true
  sp.visible=false
  glintGroup.add(sp)
  motes.push(sp)
 }

 return {
  mesh,glintGroup,motes,posAttr,normAttr,
  length,bowHalf,tailHalf,crestLift,
  dispose(){
   for(const sp of motes){sp.material?.dispose()}
   glintGroup.removeFromParent()
   mesh.removeFromParent()
   geo.dispose()
  }
 }
}

const wakeSample={}
function updateWakeRibbon(wake,m,t,d,wave,sampleWave,lengthScale=1,alphaScale=1){
 const {posAttr,normAttr,motes,bowHalf,tailHalf,crestLift}=wake
 const totalLen=wake.length*lengthScale
 const cols=WAKE_U.length
 const pos=posAttr.array,norm=normAttr.array
 const cur=meetingAt(m,t,wakeSample)
 const curSpeed=max(.6,cur.speed||1)
 const maxAge=totalLen/curSpeed

 // Record a few arm crest positions for subtle distant wake glitter.
 const glintSpots=[]

 for(let r=0;r<WAKE_ROWS;r++){
  const v=r/(WAKE_ROWS-1)
  const age=v*maxAge
  let q
  if(age<=0){q=cur}
  else if(m.actAt&&t-age<m.actAt&&m.kind==="loon"){
   const dtPre=m.actAt-(t-age),base=meetingAt(m,m.actAt,wakeSample)
   const sp=max(2.2,m.vx||m.vz?hypot(m.vx,m.vz):2.9),byaw=Number.isFinite(m.ryaw)?m.ryaw:base.yaw
   q={x:base.x-sin(byaw)*sp*dtPre,z:base.z+cos(byaw)*sp*dtPre,yaw:byaw,speed:sp}
  }else{q=meetingAt(m,t-age,wakeSample)}
  const dx=sin(q.yaw),dz=-cos(q.yaw)
  const rx=cos(q.yaw),rz=sin(q.yaw)
  // Start slightly ahead of the body centre so the V wraps cleanly around the chest.
  const cx=q.x+dx*(bowHalf*.85)
  const cz=q.z+dz*(bowHalf*.85)
  const halfW=bowHalf+(tailHalf*lengthScale-bowHalf)*(v**.92)
  const farLift=clamp((d-22)/65,0,1)*(crestLift*1.55)
  const crestH=(crestLift*(1-v*.62)+farLift*(1-v*.45))*alphaScale

  for(let c=0;c<cols;c++){
   const u=WAKE_U[c],au=abs(u)
   const wx=cx+rx*(u*halfW)
   const wz=cz+rz*(u*halfW)
   const wh=sampleWave(wave,wx,wz)
   // Raised narrow Kelvin crest along |u| = 0.84, tapering smoothly on both sides.
   const dArm=(au-.84)/.12
   const ridge=Math.exp(-dArm*dArm)
   const wy=wh+.05+farLift*.28*ridge+crestH*ridge
   const k=(r*cols+c)*3
   pos[k]=wx;pos[k+1]=wy;pos[k+2]=wz

   // Tilt vertex normal outward/inward across the raised V-crest ridge so sunlight
   // catches the bright edge cleanly from 100 m out.
   const tilt=u===0?0:(u>0?1:-1)*(-dArm*ridge*.68)
   const nx=rx*tilt,nz=rz*tilt,ny=1
   const inv=1/sqrt(nx*nx+ny*ny+nz*nz)
   norm[k]=nx*inv;norm[k+1]=ny*inv;norm[k+2]=nz*inv

   if((r===3||r===8||r===14)&&(c===2||c===6)){
    glintSpots.push({x:wx,y:wy+.06,z:wz,r,side:c===6?1:-1})
   }
  }
 }
 posAttr.needsUpdate=true
 normAttr.needsUpdate=true
 wake.mesh.visible=alphaScale>.05

 // Gentle water-facet sun glitter along the V-crests when viewed from mid/far distance.
 const farFade=clamp((d-24)/32,0,1)*clamp((240-d)/80,0,1)*alphaScale
 for(let i=0;i<motes.length;i++){
  const sp=motes[i]
  const spot=glintSpots[(i*2+(i&1))%max(1,glintSpots.length)]
  if(!spot||farFade<.04){sp.visible=false;continue}
  const pulse=max(0,sin(t*(2.1+i*.73)+i*2.4+(m.seed||0)))**6
  const pwr=farFade*(.22+.62*pulse)
  sp.visible=pwr>.04
  if(sp.visible){
   sp.position.set(spot.x,spot.y+.08,spot.z)
   sp.scale.setScalar(.55+.55*pulse)
   if(sp.material?.uniforms?.power)sp.material.uniforms.power.value=pwr
  }
 }
}

// ---------------------------------------------------------------------------
// 4. Wave history helper for delayed back-behind-head articulation in waves
// ---------------------------------------------------------------------------
function pushWaveHist(hist,t,hHead,hMid,hTail){
 const last=hist[hist.length-1]
 // Reset history cleanly on large time jumps (e.g. seek/teleport).
 if(last&&abs(t-last.t)>1.5)hist.length=0
 if(!last||t>last.t+.012){
  hist.push({t,hHead,hMid,hTail})
  while(hist.length>64&&t-hist[0].t>1.4)hist.shift()
 }
}

function delayedWave(hist,targetT,fallback){
 if(!hist.length)return fallback
 if(targetT<=hist[0].t)return hist[0].hMid
 for(let i=hist.length-1;i>0;i--){
  const a=hist[i-1],b=hist[i]
  if(targetT>=a.t&&targetT<=b.t){
   const f=(b.t-a.t)>1e-4?(targetT-a.t)/(b.t-a.t):0
   return a.hMid+(b.hMid-a.hMid)*f
  }
 }
 return hist[hist.length-1].hMid
}

// ---------------------------------------------------------------------------
// 5. Main client water-meetings controller
// ---------------------------------------------------------------------------
export function makeWaterMeetings(scene,chart,g,palette,send){
 let underway=false
 const buildCrossing=boatyard()
 const live=new Map()
 const cued=new Set()
 const gullClock={value:0}
 const cur={},pastOut={}
 const sampleWave=(wave,x,z)=>{
  if(typeof wave==='function')return wave(x,z)
  return 0
 }

 function viewerPose(camera){
  const q=g.walker||g.p?.ship
  if(q&&q.x!==undefined){
   const yaw=q.yaw??(camera?atan2(-sin(camera.rotation.y),cos(camera.rotation.y)):0)
   return {x:q.x,z:q.z,yaw}
  }
  if(camera){
   const dir=new T.Vector3(0,0,-1).applyQuaternion(camera.quaternion)
   return {x:camera.position.x,z:camera.position.z,yaw:atan2(dir.x,-dir.z)}
  }
  return null
 }

 function fireStartCue(e,at,t,camera){
  const {m}=e
  cued.add(m.id)
  const viewer=viewerPose(camera)
  if(oddities[m.kind]){
   if(m.state!=='idle')return
   const {cue,call}=oddities[m.kind]
   g.sound?.spelled?.cue(cue,at,{viewer,suppress:[call],secs:5})
   g.sound?.emit(call,{at:{x:at.x,y:2,z:at.z},v:.76,r:330})
  }else if(hazards[m.kind]){
   if(m.state==='safe')return
   const where=viewer?compassOf(at.x-viewer.x,at.z-viewer.z)+' · ':''
   const text=where+hazards[m.kind].warn
   g.note?.(text)
   g.sound?.spelled?.cue(text,at,{viewer,secs:6})
   g.sound?.emit('creak',{at:{x:at.x,y:.6,z:at.z},v:1,r:540})
   e.snortCueAt=t+.6
  }else if(m.kind==='loon'){
   // Real loon wail from its direction, TWICE (first now, second ~3.3 s later).
   g.sound?.spelled?.cue('A loon calls across the water',at,{viewer,suppress:['loon'],secs:5.2})
   g.sound?.emit('loon',{at:{x:at.x,y:.6,z:at.z},v:.95,r:600})
   e.secondCallAt=t+3.3
  }else if(m.kind==='moose'){
   // Moose blows & snorts across the water + wheeling gulls overhead.
   g.sound?.spelled?.cue('Something large is swimming',at,{viewer,suppress:['blow','huff','gull'],secs:5.2})
   g.sound?.emit('blow',{at:{x:at.x,y:1.4,z:at.z},v:.95,r:260})
   e.snortCueAt=t+1.15
   e.gullCueAt=t+2.05
  }else if(m.kind==='sofa'){
   g.sound?.spelled?.cue('Timber creaks and someone is snoring on the water',at,{viewer,suppress:['creak','huff'],secs:5.2})
   g.sound?.emit('creak',{at:{x:at.x,y:.8,z:at.z},v:.82,rate:.86,r:240})
   e.snortCueAt=t+1.1
  }else if(m.kind==='mailbox'){
   g.sound?.spelled?.cue('An iron latch rattles on the water',at,{viewer,suppress:['knock','creak'],secs:5.2})
   g.sound?.emit('knock',{at:{x:at.x,y:1.5,z:at.z},v:.78,rate:1.75,r:220})
   e.snortCueAt=t+1.4
  }else if(m.kind==='hat'){
   if(m.state==='owner'){
    e.ownerCued=true
    g.sound?.spelled?.cue('A bareheaded oarsman is peering across the water',at,{viewer,suppress:['creak','row'],secs:5.2})
    g.sound?.emit('creak',{at:{x:at.x,y:.9,z:at.z},v:.78,rate:1.05,r:240})
    e.snortCueAt=t+1.25
   }else if(m.state==='idle'){
    g.sound?.spelled?.cue('A gull circles low over something bobbing',at,{viewer,suppress:['gull','splash'],secs:5.2})
    g.sound?.emit('gull',{at:{x:at.x,y:5.5,z:at.z},v:.82,r:260})
    e.snortCueAt=t+1.2
   }
  }else if(m.kind==='mist'){
   g.sound?.spelled?.cue('A lone fiddle plays inside a ring of mist',at,{viewer,suppress:['isle-fiddler'],secs:5.6})
   g.sound?.emit('isle-fiddler',{at:{x:at.x,y:1.4,z:at.z},v:.92,r:260})
   if(e.vis)e.vis.nextSongAt=t+10.5
  }else if(m.kind==='lanterns'){
   g.sound?.spelled?.cue('Warm lights drift slowly across the dark water',at,{viewer,suppress:['lap'],secs:5.4})
   g.sound?.emit('lap',{at:{x:at.x,y:.4,z:at.z},v:.72,r:200})
  }else if(m.kind==='tearaft'){
   g.sound?.spelled?.cue('China clinks gently on a drifting raft',at,{viewer,suppress:['creak','knock'],secs:5.2})
   g.sound?.emit('creak',{at:{x:at.x,y:.7,z:at.z},v:.76,rate:1.12,r:220})
   e.snortCueAt=t+1.15
  }else if(m.kind==='beaver'){
   g.sound?.spelled?.cue('Branches rustle and a broad tail slaps the water',at,{viewer,suppress:['splash'],secs:5.2})
   g.sound?.emit('splash',{at:{x:at.x,y:.4,z:at.z},v:.90,rate:.78,r:260})
   e.snortCueAt=t+1.25
  }else if(m.kind==='kite'){
   g.sound?.spelled?.cue('Canvas snaps and hums high above the water',at,{viewer,suppress:['sail','creak'],secs:5.2})
   g.sound?.emit('sail',{at:{x:at.x,y:12,z:at.z},v:.84,rate:1.16,r:280})
   e.snortCueAt=t+1.3
  }
 }

 function createEntry(m){
  const vis=m.kind==='keel'||m.kind==='sturgeon'?tow(m,palette):crossings[m.kind]?buildCrossing(m)
   :hazards[m.kind]?buildHazard(m,palette,g)
   :oddities[m.kind]?buildOddity(m,palette)
   :m.kind==='moose'?buildMooseVisual(m.seed,gullClock)
   :m.kind==='sofa'?buildSofaVisual(m.seed,buildWakeRibbon)
   :m.kind==='mailbox'?buildMailboxVisual(m.seed)
   :m.kind==='hat'?buildHatVisual(m.seed,gullClock,buildWakeRibbon)
   :m.kind==='mist'?buildMistVisual(m.seed,palette)
   :m.kind==='lanterns'?buildLanternsVisual(m.seed)
   :m.kind==='tearaft'?buildTeaRaftVisual(m.seed)
   :m.kind==='beaver'?buildBeaverVisual(m.seed,buildWakeRibbon)
   :m.kind==='kite'?buildKiteVisual(m.seed)
   :buildLoonVisual()
  scene.add(vis.root)
  if(vis.wake){scene.add(vis.wake.mesh);scene.add(vis.wake.glintGroup)}
  if(vis.gulls)scene.add(vis.gulls.mesh)
  if(vis.gull)scene.add(vis.gull.mesh)
  const e={
   m,vis,rippleAt:0,lastState:m.state,
   ownerCued:false,
   waveHist:[],
   secondCallAt:0,snortCueAt:0,gullCueAt:0
  }
  live.set(m.id,e)
  return e
 }

 function removeEntry(id,e){
  e.vis.dispose()
  live.delete(id)
  cued.delete(id)
 }

 function updateMoose(e,at,t,dt,d,wave){
  const {vis,m}=e,{beast:b,scale,snorts,ears,bell,bellDrops,backDrops,wake,gulls}=vis
  const dx=sin(at.yaw),dz=-cos(at.yaw)
  const rx=cos(at.yaw),rz=sin(at.yaw)

  // Sample real waves at head/chest, shoulders/mid, and rump/back + left/right roll.
  const hHead=sampleWave(wave,at.x+dx*1.12,at.z+dz*1.12)
  const hMid=sampleWave(wave,at.x+dx*.12,at.z+dz*.12)
  const hTail=sampleWave(wave,at.x-dx*1.18,at.z-dz*1.18)
  const hR=sampleWave(wave,at.x+rx*.75,at.z+rz*.75)
  const hL=sampleWave(wave,at.x-rx*.75,at.z-rz*.75)

  // Delay the back's rise and dip ~0.42 s behind the head so the spine undulates
  // naturally over 0.5 m waves rather than bobbing as one rigid piece.
  pushWaveHist(e.waveHist,t,hHead,hMid,hTail)
  const hBackLag=delayedWave(e.waveHist,t-.42,hTail)
  const hBack=hBackLag*.65+hTail*.35

  const rearPitch=clamp(atan2(hMid-hBack,1.25),-.30,.30)
  const frontPitch=clamp(atan2(hHead-hMid,1.02),-.32,.32)
  const spineFlex=clamp((frontPitch-rearPitch)*1.18,-.34,.34)
  const roll=clamp(atan2(hL-hR,1.5),-.24,.24)

  // Sink hull so ONLY wet back ridge, shoulder hump, neck, head & palmate antlers
  // sit above the real wave surface; legs stay completely submerged.
  const hAnchor=hBack*.56+hMid*.44
  const waterline=hAnchor-1.58*scale+.026*sin(t*1.85+(m.seed||0))
  vis.root.position.set(at.x,waterline,at.z)
  vis.root.rotation.order='YXZ'
  vis.root.rotation.set(rearPitch,-at.yaw,roll)

  // Drive swimming gait + slow unhurried sideways look when tapped.
  const p=beast('moose')
  b.update(t,dt,at.speed,{swim:1,look:at.lookBack*.75},min(d,12))
  if(p.ready)b.mesh.geometry=p.levels[d<85?0:d<240?1:2]

  // Keep hind legs & tail tucked deep underwater even in 0.5 m wave troughs.
  if(b.bones.tail0)b.bones.tail0.rotation.set(-.95,0,0)
  for(const k of ['bu1','bu-1'])if(b.bones[k])b.bones[k].rotation.x=-.28+.20*sin(t*4.5+(k==='bu1'?0:PI))
  for(const k of ['bl1','bl-1'])if(b.bones[k])b.bones[k].rotation.x=-.68

  // Independent wave lag articulation along the spine: hips/back dip & rise after head.
  if(b.bones.hips){
   b.bones.hips.position.y=b.rest.y+(hBack-hMid)*.38
  }
  if(b.bones.chest){
   b.bones.chest.rotation.x+=spineFlex
   b.bones.chest.rotation.z-=roll*.25
  }
  if(b.bones.neck&&b.bones.head){
   // Hold neck & muzzle clear of 0.5 m crests while counter-stabilizing spine flex.
   const neckX=.37-spineFlex*.38+frontPitch*.26+.025*sin(t*1.6)
   b.bones.neck.rotation.x=neckX
   b.bones.neck.rotation.y+=at.lookBack*.42
   b.bones.head.rotation.x=-.18-frontPitch*.12+.028*cos(t*1.6)
   b.bones.head.rotation.y+=at.lookBack*.48
   b.bones.head.rotation.z=at.lookBack*.10+(at.earFlick||0)*.05
  }

  // Independent articulated wet ears: listening radar + periodic water-shake flicks
  // + turning the near-side ear directly toward the boat when hailed.
  for(let i=0;i<ears.length;i++){
   const ear=ears[i],f=ear.side
   const radar=.18*sin(t*(.85+i*.31)+ear.phase)+.09*cos(t*2.1+ear.phase)
   // Periodic crisp double ear-flick every ~4.6 s to shake water drops off.
   const cyc=(t*.22+ear.phase*.4)%1
   const shake=cyc<.14?sin(cyc/.14*PI*3)*.34:0
   const toward=at.lookBack*f>0?abs(at.lookBack):0
   const tapFlick=(at.earFlick||0)*(toward>.1?.46:.18)
   ear.grp.rotation.z=f*(-1.06+.18*radar+shake*.55+tapFlick*.5-toward*.28)
   ear.grp.rotation.y=f*(.34+.38*radar+toward*.72)+shake*.32
   ear.grp.rotation.x=-.14+.12*sin(t*1.3+ear.phase)+shake*.25
  }

  // Hanging wet fur bell swinging gently with gravity & dripping into the water.
  if(bell){
   bell.rotation.x=-.18-.28*(rearPitch+spineFlex)+.06*sin(t*2.3+(m.seed||0))
   bell.rotation.z=-roll*.65+.05*sin(t*1.9+1.1)
   for(let i=0;i<bellDrops.length;i++){
    const dr=bellDrops[i]
    const u=(t*.95+dr.phase)%1
    dr.mesh.visible=d<45
    if(dr.mesh.visible){
     if(u<.30){
      // Water bead swells at the soaked tip of the bell before detaching.
      const grow=u/.30
      dr.mesh.position.set(0,-.255-.018*grow,0)
      dr.mesh.scale.set(.75+.45*grow,.9+.75*grow,.75+.45*grow)
     }else{
      // Falls smoothly under gravity toward the lake surface.
      const fall=(u-.30)/.70
      dr.mesh.position.set(0,-.273-.38*fall*fall,0)
      dr.mesh.scale.set(.68,1.55+fall*.65,.68)
     }
    }
   }
  }

  // Water droplets running down off the wet shoulders & upper back ridge.
  const showRunoff=d<45
  for(let i=0;i<backDrops.length;i++){
   const dr=backDrops[i]
   dr.mesh.visible=showRunoff
   if(!showRunoff)continue
   const u=(t*dr.speed+dr.phase)%1
   // Follow the curved flank contour from dorsal spine ridge down toward waterline.
   const slide=u*u
   const xOut=dr.side*(.135+dr.xWide*sin(u*PI*.52))
   const yOut=dr.yTop-.24*slide
   dr.mesh.position.set(xOut,yOut,dr.z+.02*u)
   const sc=.48+.52*sin(u*PI)
   dr.mesh.scale.set(.68*sc,(1.45+.95*u)*sc,.68*sc)
  }

  // Nostril mist puffs on snort (and brief breath puff on initial blow cue).
  const blowAge=t-m.t0
  const introBlow=blowAge<3.2?sin(clamp((blowAge-.3)/2.4,0,1)*PI)*.7:0
  const snortVal=max(at.snort||0,introBlow)
  for(let i=0;i<snorts.length;i++){
   const puf=snorts[i]
   puf.visible=snortVal>.04
   if(puf.visible){
    puf.scale.setScalar(.18+snortVal*.28)
    puf.position.z=-.065-snortVal*.20
    puf.position.y=.004+snortVal*.06
    puf.material.opacity=snortVal*.36
   }
  }

  // Delayed world-cue audio follow-ups (huff + wheeling gulls).
  if(e.snortCueAt&&t>=e.snortCueAt){
   e.snortCueAt=0
   g.sound?.emit('huff',{at:{x:at.x,y:1.3,z:at.z},v:.88,r:220})
  }
  if(e.gullCueAt&&t>=e.gullCueAt){
   e.gullCueAt=0
   g.sound?.emit('gull',{at:{x:at.x,y:12,z:at.z},v:.62,r:260})
  }

  // Long narrow light-catching V-wake ribbon readable from 100 m on calm water.
  updateWakeRibbon(wake,m,t,d,wave,sampleWave,1,at.fade??1)

  // Wheeling flock of 5 gulls overhead, drawing the eye from 100 m without any UI marker.
  if(gulls){
   gulls.mesh.visible=(g.day??1)>.12&&d<460
   if(gulls.mesh.visible){
    const shift=(m.seed||0)*1.37
    for(let i=0;i<5;i++){
     const u=t+shift+i*4.13
     const rad=6.5+2.6*(i%3)+1.4*sin(u*.41)
     const ang=u*(.42+.07*(i%3))+i*1.25
     const turn=i%2?-1:1
     const gx=at.x+cos(ang)*rad
     const gz=at.z+turn*sin(ang)*rad*.84
     const gy=hMid+7.2+1.8*(i%3)+1.85*sin(u*.62+i)
     const vx=-sin(ang)*rad,vz=turn*cos(ang)*rad*.84
     gulls.place(i,gx,gy,gz,atan2(-vx,-vz),.08*cos(u*.62+i),turn*(.26+.16*cos(2*ang)),.95+.08*(i%3))
    }
    gulls.done()
   }
  }

  // Near-field GPU wake churn + chest ripples.
  g.trails?.pass('wm:'+m.id,at.x,at.z,at.yaw,max(2.6,at.speed*1.8),3.1,1.45,{
   past:(age,out)=>{
    const q=meetingAt(m,t-age,pastOut)
    out.x=q.x;out.z=q.z;out.yaw=q.yaw;out.speed=max(2.6,q.speed*1.8)
   }
  })
  if(t>e.rippleAt&&d<220){
   e.rippleAt=t+.68
   g.ripple?.(at.x+dx*.95,at.z+dz*.95,.95)
  }
 }

 function updateLoon(e,at,t,dt,d,wave){
  const {vis,m}=e,{bodyGrp,neckGrp,headGrp,wings,bowRing,wake}=vis
  const dx=sin(at.yaw),dz=-cos(at.yaw)
  const rx=cos(at.yaw),rz=sin(at.yaw)
  const hHead=sampleWave(wave,at.x+dx*.58,at.z+dz*.58)
  const hMid=sampleWave(wave,at.x,at.z)
  const hTail=sampleWave(wave,at.x-dx*.58,at.z-dz*.58)
  const hR=sampleWave(wave,at.x+rx*.45,at.z+rz*.45)
  const hL=sampleWave(wave,at.x-rx*.45,at.z-rz*.45)

  // Buoyant delayed tail pitch behind chest in 0.5 m waves.
  pushWaveHist(e.waveHist,t,hHead,hMid,hTail)
  const hTailLag=delayedWave(e.waveHist,t-.22,hTail)
  const hBack=hTailLag*.55+hTail*.45
  const pitch=clamp(atan2(hHead-hBack,1.16),-.34,.34)
  const roll=clamp(atan2(hL-hR,.9),-.28,.28)

  const sub=at.submerge||0
  const bob=.018*sin(t*3.1+(m.seed||0))
  const divePitch=sub>.05?-sub*.55:0
  vis.root.position.set(at.x,(hMid*.65+hBack*.35)-.055+bob-sub*.55,at.z)
  vis.root.rotation.order='YXZ'
  vis.root.rotation.set(pitch+divePitch,-at.yaw,roll)
  vis.root.visible=sub<.96

  // Second real loon wail ~3.3 s after first arrival call.
  if(e.secondCallAt&&t>=e.secondCallAt){
   e.secondCallAt=0
   g.sound?.emit('loon',{at:{x:at.x,y:.6,z:at.z},v:.88,rate:1.03,r:600})
  }

  // Articulated neck & head stabilize against wave pitch while glancing back over shoulder.
  const racing=m.state==='racing'
  const look=at.lookBack||0
  neckGrp.rotation.x=(racing?-.14:0)-pitch*.42+.04*sin(t*(racing?5.2:2.4))
  neckGrp.rotation.y=look*.72
  headGrp.rotation.y=look*1.22
  headGrp.rotation.z=-look*.14-roll*.35
  headGrp.rotation.x=(racing?.12:.04)-pitch*.18+.03*cos(t*(racing?5.2:2.4))

  const burst=racing&&t-m.actAt<2.2?sin((t-m.actAt)*16)*clamp(1-(t-m.actAt)/2.2):0
  for(let i=0;i<wings.length;i++){
   const f=i?1:-1
   wings[i].rotation.z=f*(abs(burst)*.52+(racing?.06:0))
  }

  bowRing.visible=sub<.2&&at.speed>2.2
  if(bowRing.visible){
   const s=.85+.18*sin(t*9)
   bowRing.scale.set(s,1,s*1.25)
   bowRing.material.opacity=clamp((at.speed-1.8)/3.2,0,1)*.52
  }

  // Crisp narrow shining V-wake readable from 100 m on calm water.
  updateWakeRibbon(wake,m,t,d,wave,sampleWave,racing?1.2:1,clamp(1-sub*2.2,0,1)*(at.fade??1))

  if(sub<.45){
   const wSpeed=max(2.9,at.speed*1.28)
   g.trails?.pass('wm:'+m.id,at.x,at.z,at.yaw,wSpeed,1.65,.92,{
    past:(age,out)=>{
     const q=meetingAt(m,t-age,pastOut)
     out.x=q.x;out.z=q.z;out.yaw=q.yaw;out.speed=max(2.9,q.speed*1.28)
    }
   })
  }

  if(e.lastState!==m.state){
   e.lastState=m.state
   g.ripple?.(at.x,at.z,1.15)
  }
  if(t>e.rippleAt&&d<220&&sub<.5){
   e.rippleAt=t+(racing?.38:.75)
   g.ripple?.(at.x+dx*.35,at.z+dz*.35,racing?.72:.52)
  }
 }

 function update(dt,camera,wave){
  if(!underway&&!isCurtain()&&(g.p?.travel?.row||Math.abs(g.p?.ship?.speed)>.5)){
   underway=true
   prepareTow(palette)
  }
  const list=g.w?.meetings||[]
  const t=g.w?.time||0
  gullClock.value=t
  const eye=camera?.position
  const keep=new Set()

  for(let i=0;i<list.length;i++){
   const m=list[i]
   if((m.kind==='keel'||m.kind==='sturgeon')&&isCurtain())continue
   const at=meetingAt(m,t,cur)
   const d=eye?hypot(at.x-eye.x,at.z-eye.z):0
   // Hard 600 m draw cull.
   if(d>MEETING_RADIUS||at.left<=0)continue
   keep.add(m.id)
   let e=live.get(m.id)
   if(!e)e=createEntry(m)
   else e.m=m
   if(e.vis.fish){swimAlong(e,at,t,dt,d,wave,g);continue}
   if(!cued.has(m.id)&&d<(hazards[m.kind]?390:260)&&!at.hidden)fireStartCue(e,at,t,camera)
   if(m.kind==='hat'&&m.state==='owner'&&!e.ownerCued&&d<260)fireStartCue(e,at,t,camera)
   if(crossings[m.kind])updateCrossing(e,at,t,wave,sampleWave,eye)
   else if(hazards[m.kind])updateHazard(e,at,t,dt,wave,g)
   else if(oddities[m.kind]){
    updateOddity(e,at,t,wave,g)
    if(m.kind==='breakfast'&&m.state==='idle'&&d<145&&!e.called){
     e.called=true
     g.note?.('Raft cook · “Has the tea gone by yet?”')
    }
   }
   else if(m.kind==='moose')updateMoose(e,at,t,dt,d,wave)
   else if(m.kind==='loon')updateLoon(e,at,t,dt,d,wave)
   else if(m.kind==='sofa'){
    if(e.snortCueAt&&t>=e.snortCueAt){e.snortCueAt=0;g.sound?.emit('huff',{at:{x:at.x,y:1.0,z:at.z},v:.72,rate:.74,r:200})}
    updateSofaVisual(e,at,t,dt,d,wave,sampleWave,updateWakeRibbon,g)
   }else if(m.kind==='mailbox'){
    if(e.snortCueAt&&t>=e.snortCueAt){e.snortCueAt=0;g.sound?.emit('creak',{at:{x:at.x,y:1.2,z:at.z},v:.62,rate:1.35,r:200})}
    updateMailboxVisual(e,at,t,dt,d,wave,sampleWave,g)
   }else if(m.kind==='hat'){
    if(e.snortCueAt&&t>=e.snortCueAt){
     e.snortCueAt=0
     if(m.state==='owner')g.sound?.emit('row',{at:{x:at.x,y:.6,z:at.z},v:.76,r:220})
     else g.sound?.emit('splash',{at:{x:at.x,y:.4,z:at.z},v:.62,rate:1.15,r:180})
    }
    updateHatVisual(e,at,t,dt,d,wave,sampleWave,updateWakeRibbon,g)
   }else if(m.kind==='mist'){
    updateMistVisual(e,at,t,dt,d,wave,sampleWave,camera,g)
   }else if(m.kind==='lanterns'){
    updateLanternsVisual(e,at,t,dt,d,wave,sampleWave,g)
   }else if(m.kind==='tearaft'){
    if(e.snortCueAt&&t>=e.snortCueAt){e.snortCueAt=0;g.sound?.emit('knock',{at:{x:at.x,y:.9,z:at.z},v:.58,rate:2.1,r:180})}
    updateTeaRaftVisual(e,at,t,dt,d,wave,sampleWave,g)
   }else if(m.kind==='beaver'){
    if(e.snortCueAt&&t>=e.snortCueAt){e.snortCueAt=0;g.sound?.emit('splash',{at:{x:at.x,y:.4,z:at.z},v:.82,rate:.84,r:240})}
    updateBeaverVisual(e,at,t,dt,d,wave,sampleWave,updateWakeRibbon,g)
   }else if(m.kind==='kite'){
    if(e.snortCueAt&&t>=e.snortCueAt){e.snortCueAt=0;g.sound?.emit('creak',{at:{x:at.x,y:.7,z:at.z},v:.66,rate:1.4,r:200})}
    updateKiteVisual(e,at,t,dt,d,wave,sampleWave,g)
   }
   const actor=e.vis.person
   if(actor){
    const p=meetingPerson(m,t,at)
    actor.group.visible=!!p&&!absent(g.w,p.key)
    if(!actor.group.visible)continue
    actor.group.shotId=p.key
    const fear=reactionAt(g.w,p.key)
    reactFigure(actor,fear)
    g.population?.track(p.key,p,actor.group,p.x,p.y,p.z,p.angle,fear?.clip||'sit')
   }
  }

  for(const [id,e] of live){
   if(!keep.has(id))removeEntry(id,e)
  }
 }

 function parley(){
  const raid=knocking(g.w,g.p.id)
  if(raid)return {id:raid.id,text:'Knock back under the hull',go:()=>(send||g.send)?.('meeting',{id:raid.id})}
  const e=overhead(g.w,g.p.id)
  if(!e||!['circle','warn'].includes(e.shadow.phase))return
  const id='sky.'+e.id
  return {id,text:'Hang out a fish for the Krell',go:()=>(send||g.send)?.('meeting',{id})}
 }

 // Prompt for skiff / swim / shore (used by src/crossing.js).
 function offer(q){
  if(!q)return null
  const gift=q.row&&parley();if(gift)return gift
  const list=g.w?.meetings
  if(!list?.length)return null
  const t=g.w.time
  const pos=q.row&&g.w.province?.skiffs?.[q.row]?g.w.province.skiffs[q.row]:q
  let best=null,bestD=Infinity
  for(let i=0;i<list.length;i++){
   const m=list[i]
   if(absent(g.w,'meeting.'+m.id)||!canMeetAction(m,pos,t,false))continue
   const at=meetingAt(m,t)
   const d=hypot(pos.x-at.x,pos.z-at.z)
   if(d<bestD){bestD=d;best=m}
  }
  if(!best)return null
  const text=meetingPrompt(best,false,g.p?.id,t,pos.v)
  return text?{text,go:()=>(send||g.send)?.('meeting',{id:best.id})}:null
 }

 // Prompt for sailing ships at the helm (used by src/helmUse.js).
 function at(s){
  if(!s)return null
  const list=g.w?.meetings
  if(!list?.length)return null
  const t=g.w.time
  let best=null,bestAt=null,bestD=Infinity
  for(let i=0;i<list.length;i++){
   const m=list[i]
   if(absent(g.w,'meeting.'+m.id)||!canMeetAction(m,s,t,true))continue
   const curAt=hazards[m.kind]?hazardPoint(m,s,t):meetingAt(m,t)
   const d=hypot(s.x-curAt.x,s.z-curAt.z)
   if(d<bestD){bestD=d;best=m;bestAt=curAt}
  }
  if(!best)return null
  const def=MEETING_KINDS[best.kind]
  const text=meetingPrompt(best,true,g.p?.id,t,s.speed)
  const y=best.kind==='moose'?1.2
   :best.kind==='mailbox'?1.5
   :best.kind==='sofa'?1.1
   :best.kind==='mist'?1.35
   :best.kind==='hat'?(best.state==='owner'?1.1:.4)
   :best.kind==='lanterns'?.45
   :best.kind==='tearaft'?1.05
   :best.kind==='beaver'?.55
   :best.kind==='kite'?1.4
   :.4
  return text?{
   id:best.id,text,at:{x:bestAt.x,z:bestAt.z},
   reach:def.shipReach||def.reach,y,
   go:()=>(send||g.send)?.('meeting',{id:best.id})
  }:null
 }

 function event(m){
  if(!m||m.type!=='meeting')return
  if(m.text)g.note?.(m.text)
  if(m.sound){
   if(Number.isFinite(m.x)&&Number.isFinite(m.z))g.sound?.emit(m.sound,{at:{x:m.x,y:1,z:m.z},v:.9})
   else g.sound?.play(m.sound,.88)
  }
 }

 // Soft bow contact against the sofa raft so normal rowing pushes it without clipping or hard rebound.
 function sofaShove(b){
  if(!live.size||!b)return null
  const t=g.w?.time||0,a=sin(b.yaw),c=-cos(b.yaw)
  let best=null
  for(const e of live.values()){
   if(e.m.kind!=='sofa'||e.m.state==='landed'||e.m.state==='woke')continue
   const at=meetingAt(e.m,t,pastOut)
   if(hypot(b.x-at.x,b.z-at.z)>8)continue
   for(const u0 of [2.05,0,-1.7]){
    const qx=b.x+a*u0,qz=b.z+c*u0
    const dx=qx-at.x,dz=qz-at.z,dist=hypot(dx,dz)
    const rad=u0>1?1.88:2.05
    if(dist>=rad)continue
    const deep=rad-dist
    if(best&&deep<best.deep)continue
    const nx=dist>.01?dx/dist:-a,nz=dist>.01?dz/dist:-c
    const step=min(.35,deep)
    best={deep,x:nx*step,z:nz*step,vx:(b.vx||0)*.78,vz:(b.vz||0)*.78}
   }
  }
  return best
 }

 return {update,offer,at,event,sofaShove,live,parley}
}
