import * as T from 'three'
import {makeSkiff} from './boats.js'
import {makePerson} from './people.js'
import {dyed,present} from './figures.js'
import {likeness} from './visages.js'
import {block} from './hats.js'
import {BUILD} from './rig.js'
import {flock} from './gulls.js'
import {fiddle,bowstick} from './siteMusic.js'

const {sin,cos,atan2,abs,max,min,sqrt,floor,PI}=Math
const clamp=(v,a=0,b=1)=>max(a,min(b,v))
const ease=x=>{const k=clamp(x);return k*k*(3-2*k)}

function hash2(a,b){
 let n=Math.imul(a|0,374761393)+Math.imul(b|0,668265263)
 n=(n^(n>>>13))*1274126177
 return ((n^(n>>>16))>>>0)/4294967296
}

// ---------------------------------------------------------------------------
// Shared procedural PBR textures & materials for Pair 3 (zero custom shaders)
// ---------------------------------------------------------------------------
let pair3Mats=null
function getPair3Mats(){
 if(pair3Mats)return pair3Mats

 // 1. Brushed black silk for the gentleman's top hat.
 const sc=document.createElement('canvas');sc.width=128;sc.height=128
 const sctx=sc.getContext('2d')
 sctx.fillStyle='#17191d';sctx.fillRect(0,0,128,128)
 for(let y=0;y<128;y+=2){
  const v=floor(20+hash2(y,7)*16)
  sctx.fillStyle=`rgba(${v},${v+2},${v+5},0.5)`
  sctx.fillRect(0,y,128,1)
 }
 const silkTex=new T.CanvasTexture(sc)
 silkTex.colorSpace=T.SRGBColorSpace;silkTex.wrapS=silkTex.wrapT=T.RepeatWrapping;silkTex.needsUpdate=true

 // 2. Woven cream straw basketweave for the summer boater hat.
 const stc=document.createElement('canvas');stc.width=128;stc.height=128
 const stctx=stc.getContext('2d')
 stctx.fillStyle='#d8c08a';stctx.fillRect(0,0,128,128)
 for(let y=0;y<128;y+=6){
  for(let x=0;x<128;x+=12){
   const off=(y/6)&1?6:0
   stctx.fillStyle=(x+off)%24===0?'rgba(182,150,94,0.65)':'rgba(232,214,166,0.55)'
   stctx.fillRect((x+off)%128,y,10,4)
  }
 }
 const strawTex=new T.CanvasTexture(stc)
 strawTex.colorSpace=T.SRGBColorSpace;strawTex.wrapS=strawTex.wrapT=T.RepeatWrapping;strawTex.repeat.set(3,2);strawTex.needsUpdate=true

 // 3. Organic multi-lobe luminous white-silver lake mist puff with smooth radial & bottom falloff
 //    so NO puff edge or wave intersection line ever shows (works in WebGL + WebGPU).
 const mc=document.createElement('canvas');mc.width=256;mc.height=256
 const mctx=mc.getContext('2d')
 mctx.clearRect(0,0,256,256)
 const blobs=[
  [128,118,86,.48],[92,130,66,.36],[166,128,66,.36],
  [114,94,62,.34],[148,98,60,.34],[128,144,72,.30],
  [78,116,48,.24],[180,114,48,.24]
 ]
 for(const [bx,by,br,ba] of blobs){
  const gr=mctx.createRadialGradient(bx,by,br*.06,bx,by,br)
  gr.addColorStop(0,`rgba(255,255,255,${ba})`)
  gr.addColorStop(.48,`rgba(242,248,254,${ba*.62})`)
  gr.addColorStop(1,'rgba(232,242,250,0)')
  mctx.fillStyle=gr;mctx.beginPath();mctx.arc(bx,by,br,0,PI*2);mctx.fill()
 }
 // Soft radial + bottom skirt vignette to guarantee alpha=0 well inside every quad border.
 const mImg=mctx.getImageData(0,0,256,256),md=mImg.data
 for(let y=0;y<256;y++){
  const v=y/255
  const botFade=clamp((1-v)/.24,0,1)
  const topFade=clamp(v/.12,0,1)
  const vMask=botFade*botFade*(3-2*botFade)*topFade
  for(let x=0;x<256;x++){
   const nx=(x/127.5)-1,ny=(y/127.5)-1
   const r=sqrt(nx*nx+ny*ny)
   const rFade=clamp((.96-r)/.28,0,1)
   const mask=rFade*rFade*(3-2*rFade)*vMask
   const o=(y*256+x)*4
   md[o+3]=Math.round(md[o+3]*mask)
  }
 }
 mctx.putImageData(mImg,0,0)
 const mistTex=new T.CanvasTexture(mc)
 mistTex.colorSpace=T.SRGBColorSpace;mistTex.needsUpdate=true

 // 4. Soft luminous silver dew-mote sprite.
 const dc=document.createElement('canvas');dc.width=64;dc.height=64
 const dctx=dc.getContext('2d')
 const dg=dctx.createRadialGradient(32,32,2,32,32,30)
 dg.addColorStop(0,'rgba(255,252,240,0.94)')
 dg.addColorStop(.4,'rgba(218,236,248,0.44)')
 dg.addColorStop(1,'rgba(200,224,240,0)')
 dctx.fillStyle=dg;dctx.fillRect(0,0,64,64)
 const moteTex=new T.CanvasTexture(dc)
 moteTex.colorSpace=T.SRGBColorSpace;moteTex.needsUpdate=true

 pair3Mats={
  silk:new T.MeshPhysicalMaterial({
   name:'Meeting · silk topper',map:silkTex,roughness:.48,metalness:.05,
   sheen:.58,sheenRoughness:.40,sheenColor:new T.Color(0x5a6472)
  }),
  straw:new T.MeshStandardMaterial({name:'Meeting · straw boater',map:strawTex,roughness:.82,metalness:0}),
  felt:new T.MeshPhysicalMaterial({
   name:'Meeting · wool tricorne',color:0x242934,roughness:.86,metalness:0,
   sheen:.42,sheenRoughness:.68,sheenColor:new T.Color(0x5b6578)
  }),
  ribbon:new T.MeshStandardMaterial({name:'Meeting · crimson ribbon',color:0xb21e24,roughness:.52,metalness:.02}),
  navy:new T.MeshStandardMaterial({name:'Meeting · navy ribbon',color:0x1b3054,roughness:.56,metalness:.02}),
  brass:new T.MeshStandardMaterial({name:'Meeting · hat buckle',color:0xd8a84a,roughness:.22,metalness:.90}),
  featherWhite:new T.MeshStandardMaterial({name:'Meeting · white plume',color:0xf8f5ec,roughness:.64,metalness:0,side:T.DoubleSide}),
  featherRed:new T.MeshStandardMaterial({name:'Meeting · red plume',color:0xc82824,roughness:.60,metalness:0,side:T.DoubleSide}),
  mistTex,
  moteTex
 }
 return pair3Mats
}

// ---------------------------------------------------------------------------
// Shared sculpted hat builder (used both afloat AND on the owner's head!)
// ---------------------------------------------------------------------------
function buildLostHatMesh(style){
 const mats=getPair3Mats()
 const g=new T.Group()

 // Curved tall feather plume helper.
 const addPlume=(mat,x,y,z,ry=0)=>{
  const pts=[
   new T.Vector3(0,0,0),
   new T.Vector3(.018,.08,-.01),
   new T.Vector3(.055,.17,-.035),
   new T.Vector3(.115,.24,-.06)
  ]
  const curve=new T.CatmullRomCurve3(pts)
  const quill=new T.Mesh(new T.TubeGeometry(curve,10,.0045,5,false),mat)
  const vaneShape=new T.Shape()
  vaneShape.moveTo(0,0)
  vaneShape.quadraticCurveTo(.045,.10,.025,.24)
  vaneShape.quadraticCurveTo(.005,.26,-.018,.21)
  vaneShape.quadraticCurveTo(-.032,.10,0,0)
  const vaneGeo=new T.ShapeGeometry(vaneShape,10)
  const vane=new T.Mesh(vaneGeo,mat)
  vane.rotation.set(-.18,.25,-.28)
  const plume=new T.Group()
  plume.add(quill,vane)
  plume.position.set(x,y,z)
  plume.rotation.y=ry
  g.add(plume)
 }

 if(style===1){
  // Wide cream straw boater with crimson-and-navy ribbon band + ivory plume.
  const brim=new T.Mesh(new T.CylinderGeometry(.24,.245,.018,22),mats.straw)
  brim.position.y=.01;brim.castShadow=brim.receiveShadow=true;g.add(brim)
  const crown=new T.Mesh(new T.CylinderGeometry(.125,.132,.115,20),mats.straw)
  crown.position.y=.068;crown.castShadow=crown.receiveShadow=true;g.add(crown)
  const band=new T.Mesh(new T.CylinderGeometry(.133,.136,.042,20),mats.ribbon)
  band.position.y=.042;g.add(band)
  const stripe=new T.Mesh(new T.CylinderGeometry(.135,.137,.014,20),mats.navy)
  stripe.position.y=.042;g.add(stripe)
  addPlume(mats.featherWhite,.12,.055,-.04,-.35)
 }else if(style===2){
  // Jaunty dark felt tricorne with brass buckle + bright crimson plume.
  const crown=new T.Mesh(new T.SphereGeometry(.125,16,12,0,PI*2,0,PI*.56),mats.felt)
  crown.scale.set(1,1.05,1.08);crown.position.y=.02;crown.castShadow=true;g.add(crown)
  const brim=new T.Mesh(new T.CylinderGeometry(.23,.22,.024,3,1,false),mats.felt)
  brim.position.y=.035;brim.rotation.y=PI;brim.castShadow=true;g.add(brim)
  const band=new T.Mesh(new T.CylinderGeometry(.128,.132,.034,16),mats.ribbon)
  band.position.y=.042;g.add(band)
  const buckle=new T.Mesh(new T.BoxGeometry(.044,.040,.014),mats.brass)
  buckle.position.set(0,.045,-.134);g.add(buckle)
  addPlume(mats.featherRed,.10,.06,-.03,-.25)
 }else{
  // Classic tall black silk topper with bright crimson ribbon band, gold buckle & tall white feather!
  const brim=new T.Mesh(new T.CylinderGeometry(.22,.23,.016,22),mats.silk)
  brim.scale.set(.92,1,1.12);brim.position.y=.012;brim.castShadow=brim.receiveShadow=true;g.add(brim)
  const roll=new T.Mesh(new T.TorusGeometry(.21,.014,8,22),mats.silk)
  roll.rotation.x=PI/2;roll.scale.set(.92,1.12,1);roll.position.y=.016;g.add(roll)
  const crown=new T.Mesh(new T.CylinderGeometry(.138,.118,.23,22),mats.silk)
  crown.scale.set(.94,1,1.08);crown.position.y=.128;crown.castShadow=crown.receiveShadow=true;g.add(crown)
  const band=new T.Mesh(new T.CylinderGeometry(.124,.121,.046,22),mats.ribbon)
  band.scale.set(.95,1,1.09);band.position.y=.046;g.add(band)
  const buckle=new T.Mesh(new T.BoxGeometry(.042,.042,.016),mats.brass)
  buckle.position.set(0,.048,-.132);g.add(buckle)
  addPlume(mats.featherWhite,.115,.065,-.03,-.3)
 }

 return g
}

// ---------------------------------------------------------------------------
// 1. The Lost Hat (afloat + circling gulls) AND Later Its Bareheaded Owner!
// ---------------------------------------------------------------------------
export function buildHatVisual(seed,gullClock,buildWakeRibbon){
 const style=(seed||0)%3
 const hatType=style===1?'straw':style===2?'tricorne':'topper'
 const root=new T.Group();root.name='WaterMeeting · lost hat'

 // Beat 1: Floating hat on the water + pair of curious circling gulls overhead.
 const hatGrp=new T.Group()
 const afloatHat=buildLostHatMesh(style)
 afloatHat.scale.setScalar(1.42)
 hatGrp.add(afloatHat)
 root.add(hatGrp)

 const gull=flock(2,gullClock)
 gull.mesh.frustumCulled=false

 // Beat 2: Bareheaded owner in a real Kingswake rowing skiff searching for his hat!
 const ownerGrp=new T.Group()
 ownerGrp.visible=false
 root.add(ownerGrp)

 const skiff=makeSkiff()
 ownerGrp.add(skiff)

 const as=present('villager',false)
 const person=makePerson('settler',as,false)
 const who='WaterMeeting.hatOwner.'+(seed||0)
 const body=person.group.children[0]
 // Explicitly BAREHEADED while searching (no wearHat); we mount the real restored hat on b.head!
 const look={...likeness(who,as),hat:null}
 body.material=dyed(as,look)
 body.castShadow=true;body.receiveShadow=true;body.frustumCulled=false

 const bone=n=>person.group.getObjectByName(n)
 const b={
  hips:bone('hips'),chest:bone('chest'),head:bone('head'),
  armR:bone('arm-1'),elbR:bone('elbow-1'),handR:bone('hand-1'),
  armL:bone('arm1'),elbL:bone('elbow1'),handL:bone('hand1'),
  legs:[-1,1].map(f=>['thigh','calf','foot'].map(n=>bone(n+f)))
 }

 // Exact matching hat mounted snugly onto the owner's brow using Kingswake's head landmarks!
 const ownerHat=buildLostHatMesh(style)
 const hatAnchor={x:0,y:.132,z:.006,tip:.06,scale:.88}
 const fitHat=()=>{
  const cut=body.material?.userData?.cut
  if(!cut?.marks?.eyes)return
  const q=block(cut.marks,hatType),k=BUILD[cut.sex||'m'].head,neck=cut.marks.neck
  hatAnchor.x=(q.x-neck[0])*k
  hatAnchor.y=(q.y-neck[1])*k-.024
  hatAnchor.z=(q.z-neck[2])*k+(cut.marks.fore||0)-.004
  hatAnchor.tip=q.tip
  hatAnchor.scale=k*q.s*.88
  ownerHat.scale.setScalar(hatAnchor.scale)
  ownerHat.rotation.set(hatAnchor.tip,0,.04)
  ownerHat.position.set(hatAnchor.x,hatAnchor.y,hatAnchor.z)
 }
 ownerHat.scale.setScalar(hatAnchor.scale)
 ownerHat.position.set(hatAnchor.x,hatAnchor.y,hatAnchor.z)
 ownerHat.rotation.set(hatAnchor.tip,0,.04)
 ownerHat.visible=false
 if(b.head)b.head.add(ownerHat)
 const cut=body.material?.userData?.cut
 if(cut?.ready)fitHat()
 else cut?.waiting?.push(fitHat)

 const personPivot=new T.Group()
 // Seated squarely on the middle rowing thwart (z = +0.55, y = 0.40) facing forward (-Z)
 // toward the oar handles (z = +0.04) and across the bow!
 personPivot.position.set(0,0,.55)
 personPivot.rotation.y=0
 personPivot.add(person.group)
 skiff.add(personPivot)

 const wake=buildWakeRibbon({length:48,bowHalf:.72,tailHalf:8.4,crestLift:.11,glints:0})

 return {
  root,hatGrp,afloatHat,gull,ownerGrp,skiff,personPivot,person,body,b,ownerHat,hatAnchor,wake,
  beat:0,
  dispose(){
   wake.dispose()
   gull.mesh.geometry?.dispose?.()
   gull.mesh.removeFromParent()
   body?.skeleton?.dispose?.()
   if(body?.material?.userData?.own)body.material.dispose()
   root.traverse(o=>{if(o.isMesh&&o!==body)o.geometry?.dispose?.()})
   root.removeFromParent()
  }
 }
}

export function updateHatVisual(e,at,t,dt,d,wave,sampleWave,updateWakeRibbon,g){
 const {vis,m}=e
 const {root,hatGrp,gull,ownerGrp,skiff,person,b,ownerHat,hatAnchor,wake}=vis

 if(at.hidden){
  hatGrp.visible=false
  ownerGrp.visible=false
  gull.mesh.visible=false
  wake.mesh.visible=false
  return
 }

 if(at.phase==='hat'){
  hatGrp.visible=true
  ownerGrp.visible=false
  wake.mesh.visible=false

  const hC=sampleWave(wave,at.x,at.z)
  const hF=sampleWave(wave,at.x,at.z-.45)
  const hB=sampleWave(wave,at.x,at.z+.45)
  const hR=sampleWave(wave,at.x+.45,at.z)
  const hL=sampleWave(wave,at.x-.45,at.z)
  const pitch=clamp(atan2(hF-hB,.9)*1.1,-.38,.38)+.06*sin(t*2.4+(m.seed||0))
  const roll=clamp(atan2(hL-hR,.9)*1.1,-.38,.38)+.06*cos(t*1.9+(m.seed||0))

  root.position.set(at.x,hC-.018+.015*sin(t*2.8+(m.seed||0)),at.z)
  root.rotation.order='YXZ'
  root.rotation.set(pitch,-at.yaw,roll)

  // Pair of curious gulls wheeling low over the floating hat to draw the eye from 90 m!
  gull.mesh.visible=(g.day??1)>.12&&d<420
  if(gull.mesh.visible){
   for(let i=0;i<2;i++){
    const dir=i?-1:1
    const ang=t*(.66+i*.11)*dir+(m.seed||0)*1.9+i*2.6
    const rad=4.2+i*1.9+.7*sin(t*.45+i)
    const gx=at.x+cos(ang)*rad,gz=at.z+sin(ang)*rad*.88
    const gy=hC+3.6+i*1.8+1.0*sin(t*.92+i*1.7)
    const vx=-sin(ang)*rad*dir,vz=cos(ang)*rad*.88*dir
    gull.place(i,gx,gy,gz,atan2(-vx,-vz),.06*cos(t*.92+i),dir*.34,.96+i*.06)
   }
   gull.done()
  }

  if(t>e.rippleAt&&d<150){
   e.rippleAt=t+1.1
   g.ripple?.(at.x,at.z,.48)
  }
  return
 }

 // Beat 2: Bareheaded owner in his rowing skiff (either searching or beaming with restored hat!).
 hatGrp.visible=false
 gull.mesh.visible=false
 ownerGrp.visible=true

 const dx=sin(at.yaw),dz=-cos(at.yaw)
 const rx=cos(at.yaw),rz=sin(at.yaw)
 const bow=sampleWave(wave,at.x+dx*1.5,at.z+dz*1.5)
 const aft=sampleWave(wave,at.x-dx*1.5,at.z-dz*1.5)
 const rW=sampleWave(wave,at.x+rx*.7,at.z+rz*.7)
 const lW=sampleWave(wave,at.x-rx*.7,at.z-rz*.7)
 const hAvg=(bow+aft+rW+lW)*.25
 const pitch=clamp(atan2(bow-aft,3)*.85,-.30,.30)
 const roll=clamp(atan2(rW-lW,1.4)*.65,-.28,.28)

 root.position.set(at.x,hAvg-.02,at.z)
 root.rotation.order='YXZ'
 root.rotation.set(pitch,-at.yaw,roll)

 const searching=at.phase==='owner'
 const rowing=searching||at.speed>.35
 const rate=searching?2.8:at.speed>.35?3.6:0
 vis.beat=(vis.beat||0)+min(.08,max(0,dt))*rate
 const oarsOut=rowing?1:0
 skiff.oars(oarsOut*.75,oarsOut*.75,vis.beat,1,min(.05,max(.001,dt)),1-(g.day??1))

 person.update(t,0,0,false,{id:820+(m.seed||0),act:'idle'},t)
 if(b.hips){b.hips.position.set(0,.46,0);b.hips.rotation.set(0,0,0)}
 for(const [thigh,calf,foot] of b.legs){
  if(thigh)thigh.rotation.set(1.42,0,0)
  if(calf)calf.rotation.set(-1.38,0,0)
  if(foot)foot.rotation.set(.05,0,0)
 }

 if(searching){
  ownerHat.visible=false
  // Bareheaded rower peering anxiously left and right, periodically raising right hand to shade his brow!
  const scan=sin(t*1.15+(m.seed||0))
  const shadeCycle=.5+.5*sin(t*.85)
  const shade=ease((shadeCycle-.30)/.45)
  const pull=sin(vis.beat)*.20
  if(b.chest)b.chest.rotation.set(-.10+pull*.40,scan*.22,0)
  if(b.head)b.head.rotation.set(.05,scan*.84,scan*-.08)
  // Left hand on oar handle; right hand alternates between oar & shading his bare forehead searching!
  if(b.armL)b.armL.rotation.set(.68+pull,0,.18)
  if(b.elbL)b.elbL.rotation.set(.82-pull*.45,0,0)
  if(b.armR)b.armR.rotation.set(.68*(1-shade)+1.64*shade+pull*(1-shade),-.15*shade,-.18-.28*shade)
  if(b.elbR)b.elbR.rotation.set(.82*(1-shade)+1.48*shade,0,0)
 }else{
  // Hat restored cleanly onto his head! Right hand reaches right up to tip the brim warmly, then rows away!
  const rest=at.restored||1
  ownerHat.visible=true
  ownerHat.position.set(hatAnchor.x,hatAnchor.y+(1-rest)*.22,hatAnchor.z)
  const tipPhase=clamp(1-(at.since||0)/4.2,0,1)
  const tipWave=sin((at.since||0)*4.2)*.10
  const pull=at.speed>.35?sin(vis.beat)*.26:0
  if(b.chest)b.chest.rotation.set(-.08+pull*.45,0,0)
  if(b.head)b.head.rotation.set(-.05*tipPhase,.14*sin(t*1.2)*tipPhase,0)
  if(b.armL)b.armL.rotation.set(.62+pull,0,.16)
  if(b.elbL)b.elbL.rotation.set(.86-pull*.4,0,0)
  // Right hand touches & tips the restored hat brim (matching the brow-shade inward yaw), then returns to oar.
  if(b.armR)b.armR.rotation.set(.62*(1-tipPhase)+(1.74+tipWave)*tipPhase,-.18*tipPhase,-.18-.26*tipPhase)
  if(b.elbR)b.elbR.rotation.set(.86*(1-tipPhase)+(1.52+tipWave)*tipPhase,0,0)
 }

 // Crisp V-wake & oar ripples whenever his skiff is under way.
 if(at.speed>.35){
  updateWakeRibbon(wake,m,t,d,wave,sampleWave,clamp(at.speed/2.2,.55,1.05),at.fade??1)
  if(t>e.rippleAt&&d<200){
   e.rippleAt=t+.68
   g.ripple?.(at.x+dx*1.4,at.z+dz*1.4,.72)
  }
 }else{
  wake.mesh.visible=false
 }
}

// ---------------------------------------------------------------------------
// 2. Ring of Mist with a Hovering Self-Playing Fiddle & Nobody There!
// ---------------------------------------------------------------------------
export function buildMistVisual(seed,palette){
 const mats=getPair3Mats()
 const root=new T.Group();root.name='WaterMeeting · mist fiddle'

 // Layered circular wall of soft luminous white-silver mist puffs (NO flat water sheet!).
 // Every puff samples live sea.wave(x, z) individually and fades smoothly to zero above the waterline,
 // so waves never cut hard edges, while the taller brighter outer bank reads clearly from 95 m.
 const mistPuffs=[]
 const mistMat=new T.MeshBasicMaterial({
  name:'Meeting · mist ring',map:mats.mistTex,color:0xf4f9ff,
  transparent:true,opacity:.72,depthWrite:false,side:T.DoubleSide
 })
 const puffGeo=new T.PlaneGeometry(1,1)
 // 20 tall outer-bank puffs (readable from 95 m) + 18 soft wave-hugging inner collar puffs.
 const outerN=20,innerN=18,count=outerN+innerN
 for(let i=0;i<count;i++){
  const ring=i<outerN?0:1
  const idx=ring?i-outerN:i
  const total=ring?innerN:outerN
  const baseAng=(idx/total)*PI*2+(ring?.28:0)+hash2(seed+i,3)*.20
  const rad=(ring?5.6:8.0)+(hash2(seed+i,11)-.5)*1.3
  const w=(ring?5.8:8.4)+hash2(seed+i,19)*2.2
  const h=(ring?3.2:5.6)+hash2(seed+i,29)*1.9
  const mesh=new T.Mesh(puffGeo,mistMat)
  mesh.scale.set(w,h,1)
  mesh.renderOrder=4
  root.add(mesh)
  mistPuffs.push({
   mesh,baseAng,rad,w,h,ring,
   driftSpeed:(ring?-.052:.038)*(1+(hash2(seed+i,37)-.5)*.3),
   bobPhase:hash2(seed+i,43)*PI*2,
   yOff:h*.46+(ring?.12:.42)
  })
 }

 // 16 slow-rising luminous silver dew-motes drifting inside the empty mist clearing.
 const motes=[]
 const moteMat=new T.SpriteMaterial({
  map:mats.moteTex,color:0xeef7ff,transparent:true,opacity:.58,depthWrite:false
 })
 for(let i=0;i<16;i++){
  const sp=new T.Sprite(moteMat)
  sp.scale.setScalar(.18+hash2(seed+i,53)*.22)
  sp.renderOrder=5
  root.add(sp)
  motes.push({
   sp,
   ang:hash2(seed+i,59)*PI*2,
   rad:.5+hash2(seed+i,67)*4.8,
   phase:hash2(seed+i,71),
   speed:.14+hash2(seed+i,79)*.12
  })
 }

 // The warm varnished fiddle + horsehair bow hovering in mid-air over empty water!
 const fiddleGrp=new T.Group()
 fiddleGrp.name='UnseenFiddler'
 root.add(fiddleGrp)

 const fidMesh=fiddle(palette)
 fidMesh.scale.setScalar(1.48)
 fidMesh.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}})
 const fidWrap=new T.Group()
 // Classic violinist's tilt: neck angled forward-left, warm spruce top catching sunlight.
 fidWrap.rotation.set(-.34,.22,.52,'YXZ')
 fidWrap.add(fidMesh)
 fiddleGrp.add(fidWrap)

 const bowMesh=bowstick(palette)
 bowMesh.scale.setScalar(1.48)
 bowMesh.traverse(o=>{if(o.isMesh)o.castShadow=true})
 const bowWrap=new T.Group()
 bowWrap.add(bowMesh)
 fiddleGrp.add(bowWrap)

 return {
  root,mistPuffs,mistMat,motes,moteMat,fiddleGrp,fidWrap,bowWrap,
  nextSongAt:0,
  repriseAt:0,
  dispose(){
   mistMat.dispose()
   moteMat.dispose()
   puffGeo.dispose()
   fiddleGrp.traverse(o=>{if(o.isMesh)o.geometry?.dispose?.()})
   root.removeFromParent()
  }
 }
}

export function updateMistVisual(e,at,t,dt,d,wave,sampleWave,camera,g){
 const {vis,m}=e
 const {root,mistPuffs,mistMat,motes,moteMat,fiddleGrp,fidWrap,bowWrap}=vis

 const fade=at.fade??1
 const dissolve=at.dissolve||0
 const bowAmt=at.bow||0
 const hC=sampleWave(wave,at.x,at.z)

 root.position.set(at.x,0,at.z)
 root.visible=fade>.02

 // Arrange mist puffs around the circular perimeter, riding live wave height & facing camera gently.
 // Boost opacity slightly at long range so the white mist ring stands out cleanly from 95 m in calm water.
 const lift=dissolve*2.4
 const expand=1+dissolve*.32
 const farBoost=clamp((d-38)/55,0,1)*.20
 mistMat.opacity=(.66+farBoost)*fade
 moteMat.opacity=.58*fade

 const eye=camera?.position
 for(let i=0;i<mistPuffs.length;i++){
  const p=mistPuffs[i]
  const ang=p.baseAng+t*p.driftSpeed
  const r=p.rad*expand
  const px=cos(ang)*r,pz=sin(ang)*r
  const hw=sampleWave(wave,at.x+px,at.z+pz)
  const bob=.14*sin(t*.75+p.bobPhase)
  p.mesh.position.set(px,hw+p.yOff+bob+lift,pz)
  if(eye){
   // Face horizontally toward camera so puffs always look lush and volumetric without tipping awkwardly.
   p.mesh.rotation.y=atan2(eye.x-(at.x+px),eye.z-(at.z+pz))
  }else{
   p.mesh.rotation.y=-ang
  }
 }

 // Rising silvery dew-motes inside the ring clearing.
 for(let i=0;i<motes.length;i++){
  const mt=motes[i]
  const u=(t*mt.speed+mt.phase)%1
  const ang=mt.ang+t*.18
  const mx=cos(ang)*mt.rad,mz=sin(ang)*mt.rad
  mt.sp.position.set(mx,hC+.25+u*2.8+lift*.6,mz)
  const s=(.16+.18*sin(u*PI))*(1+bowAmt*.35)
  mt.sp.scale.setScalar(s)
 }

 // Hovering self-playing fiddle & bow in the completely empty center of the mist ring!
 const hoverY=hC+1.36+.045*sin(t*1.45+(m.seed||0))+lift*.7
 fiddleGrp.position.set(0,hoverY,0)
 // Slowly faces toward the approaching player if nearby so the violin & courtly bow read cleanly!
 let faceYaw=at.yaw
 if(eye&&d<85){
  faceYaw=atan2(eye.x-at.x,eye.z-at.z)
 }
 fiddleGrp.rotation.set(bowAmt*.72,faceYaw,0,'YXZ')

 const playing=at.playing
 // 3/4 waltz bowing rhythm: long smooth down-bow on beat 1, crisp up-bow on beats 2-3!
 const waltz=(t*1.35)%3
 const stroke=playing?(waltz<1.5?cos((waltz/1.5)*PI):-cos(((waltz-1.5)/1.5)*PI)):0
 const stringRock=playing?sin(t*2.7)*.14:0

 fidWrap.rotation.set(-.34+.04*sin(t*1.35),.22+.08*sin(t*.9),.52+.05*stroke,'YXZ')
 // Bow sits across the strings just above the bridge, then sweeps gracefully aside during the courtly bow!
 const bx=.08+stroke*.22+bowAmt*.34
 const by=-.04+.06*stringRock+bowAmt*.16
 const bz=.11+.02*abs(stroke)+bowAmt*.08
 bowWrap.position.set(bx,by,bz)
 bowWrap.rotation.set(.18+stringRock-bowAmt*.55,PI*.48+.08*stroke+bowAmt*.45,-.14-bowAmt*.38,'YXZ')

 // Fade fiddle cleanly as it dissolves into lifting mist after the bow.
 fiddleGrp.visible=fade>.04
 fiddleGrp.scale.setScalar(1-dissolve*.35)

 // Spatial fiddle waltz reprise every ~10.5 s while player is near & ring is playing!
 if(playing&&d<165&&t>=vis.nextSongAt){
  vis.nextSongAt=t+10.5
  g.sound?.emit('isle-fiddler',{at:{x:at.x,y:hoverY,z:at.z},v:.88,r:240})
 }
 // Brief joyous final note ~0.9 s after player claps!
 if(m.state==='acted'&&!vis.repriseAt){
  vis.repriseAt=t+.95
 }
 if(vis.repriseAt>0&&t>=vis.repriseAt){
  vis.repriseAt=-1
  g.sound?.emit('isle-fiddler',{at:{x:at.x,y:hoverY,z:at.z},v:.78,rate:1.05,r:240})
 }

 // Concentric calm water ripples directly under the hovering fiddle.
 if(t>e.rippleAt&&d<160&&fade>.15){
  e.rippleAt=t+1.05
  g.ripple?.(at.x,at.z,.62)
 }
}
