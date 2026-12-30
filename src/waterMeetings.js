import * as T from 'three'
import {another,beast,makeBeast} from './beasts.js'
import {
 MEETING_KINDS,MEETING_RADIUS,canMeetAction,meetingAt,meetingPrompt
} from '../shared/waterMeetings.js'

const {sin,cos,atan2,hypot,abs,max,min,PI}=Math
const clamp=(v,a=0,b=1)=>max(a,min(b,v))

// Procedural breeding-plumage feather texture for the Common Loon: glossy black
// mantle patterned with crisp white checkerboard rows and white belly flanks.
let loonMats=null
function getLoonMaterials(){
 if(loonMats)return loonMats
 const c=document.createElement('canvas');c.width=256;c.height=256
 const ctx=c.getContext('2d')
 // Glossy deep obsidian-black base
 ctx.fillStyle='#101417'
 ctx.fillRect(0,0,256,256)
 // Crisp white belly/flank band along the lower V rows
 ctx.fillStyle='#eceae2'
 ctx.fillRect(0,184,256,72)
 // Soft speckled black-on-white flank transition
 ctx.fillStyle='#181e22'
 for(let x=0;x<256;x+=8){
  ctx.fillRect(x,178,4,8)
  ctx.fillRect((x+4)%256,186,3,5)
 }
 // Iconic Common Loon white rectangular checkerboard spots across the back/mantle
 ctx.fillStyle='#f4f2ea'
 for(let row=0;row<9;row++){
  const y=38+row*14
  const h=row<2?4:row<6?7:5
  const w=row<2?4:row<6?9:6
  const step=row<2?12:16
  for(let x=(row%2)*(step>>1);x<256;x+=step){
   // Keep centre nape & tail darker, strongest checks along saddle & wing coverts
   if(row>7&&((x/step)&1))continue
   ctx.fillRect(x+2,y,w,h)
  }
 }
 // Subtle feather-shaft sheen lines
 ctx.strokeStyle='rgba(255,255,255,0.08)'
 ctx.lineWidth=1
 for(let y=24;y<180;y+=6){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(256,y);ctx.stroke()}
 const bodyTex=new T.CanvasTexture(c)
 bodyTex.colorSpace=T.SRGBColorSpace;bodyTex.wrapS=T.RepeatWrapping;bodyTex.needsUpdate=true

 // Neck collar canvas: bottle-green/black velvet with crisp vertical white necklace bars
 const nc=document.createElement('canvas');nc.width=256;nc.height=128
 const nctx=nc.getContext('2d')
 const grad=nctx.createLinearGradient(0,0,0,128)
 grad.addColorStop(0,'#0e1b18')
 grad.addColorStop(.5,'#11241e')
 grad.addColorStop(1,'#0d1416')
 nctx.fillStyle=grad;nctx.fillRect(0,0,256,128)
 // Bold white vertical-fluted necklace band + upper chin-strap flecks
 nctx.fillStyle='#f4f2eb'
 for(let x=6;x<250;x+=10){
  // Narrow break at very front & back of neck like a real Common Loon
  const centerDist=abs(x-128)
  if(centerDist>16&&centerDist<116){
   nctx.fillRect(x,44,5,34)
  }
  if(centerDist>30&&centerDist<88){
   nctx.fillRect(x+1,18,3,11)
  }
 }
 const neckTex=new T.CanvasTexture(nc)
 neckTex.colorSpace=T.SRGBColorSpace;neckTex.wrapS=T.RepeatWrapping;neckTex.needsUpdate=true

 loonMats={
  body:new T.MeshStandardMaterial({name:'Loon · mantle',map:bodyTex,roughness:.32,metalness:.06}),
  neck:new T.MeshStandardMaterial({name:'Loon · collar',map:neckTex,roughness:.28,metalness:.1}),
  head:new T.MeshStandardMaterial({name:'Loon · head',color:0x10221c,roughness:.26,metalness:.12}),
  bill:new T.MeshStandardMaterial({name:'Loon · bill',color:0x1a1e24,roughness:.22,metalness:.1}),
  eye:new T.MeshStandardMaterial({name:'Loon · eye',color:0xd81e18,emissive:0x420604,roughness:.08,metalness:.05}),
  wing:new T.MeshStandardMaterial({name:'Loon · wing',map:bodyTex,roughness:.36,metalness:.05}),
  spray:new T.MeshStandardMaterial({name:'Meeting · spray',color:0xeef6fa,roughness:.5,metalness:0,transparent:true,opacity:.65,depthWrite:false})
 }
 return loonMats
}

// Build an articulated Common Loon (~1.05 m long) whose neck & head pivot
// naturally to look back over its shoulder while racing across the waves.
function buildLoonVisual(){
 const mats=getLoonMaterials()
 const root=new T.Group();root.name='WaterMeeting · loon'
 const bodyGrp=new T.Group();root.add(bodyGrp)

 // Low, sleek tear-drop swimming hull riding deep in the water
 const bodyGeo=new T.SphereGeometry(1,22,14)
 bodyGeo.scale(.24,.155,.52)
 const body=new T.Mesh(bodyGeo,mats.body)
 body.position.set(0,.05,0)
 body.castShadow=body.receiveShadow=true
 bodyGrp.add(body)

 // Tapered rear rump & low water-hugging tail
 const rumpGeo=new T.ConeGeometry(.155,.34,14)
 rumpGeo.rotateX(PI/2+.16)
 const rump=new T.Mesh(rumpGeo,mats.body)
 rump.position.set(0,.055,.46)
 rump.scale.set(1.15,.62,1)
 bodyGrp.add(rump)

 // Folded sculpted wings tucked sleekly flush along the flanks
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

 // Proud tapered breast chest blending smoothly into the neck
 const chestGeo=new T.SphereGeometry(1,18,14)
 chestGeo.scale(.165,.148,.24)
 const chest=new T.Mesh(chestGeo,mats.body)
 chest.position.set(0,.078,-.30)
 bodyGrp.add(chest)

 // Articulated neck base pivoting smoothly out of the chest
 const neckGrp=new T.Group()
 neckGrp.position.set(0,.125,-.34)
 bodyGrp.add(neckGrp)

 const neckGeo=new T.CylinderGeometry(.064,.114,.35,18,1,false)
 const neck=new T.Mesh(neckGeo,mats.neck)
 neck.position.set(0,.155,-.025)
 neck.rotation.x=-.12
 neck.castShadow=true
 neckGrp.add(neck)

 // Articulated head pivoting atop the neck for genuine over-the-shoulder glances
 const headGrp=new T.Group()
 headGrp.position.set(0,.31,-.06)
 neckGrp.add(headGrp)

 const craniumGeo=new T.SphereGeometry(1,16,12)
 craniumGeo.scale(.084,.082,.125)
 const cranium=new T.Mesh(craniumGeo,mats.head)
 cranium.position.set(0,.02,-.03)
 cranium.castShadow=true
 headGrp.add(cranium)

 // Cheek/forehead brow ridge for distinct loon profile
 const browGeo=new T.SphereGeometry(1,12,8)
 browGeo.scale(.068,.055,.075)
 const brow=new T.Mesh(browGeo,mats.head)
 brow.position.set(0,.05,-.07)
 headGrp.add(brow)

 // Gleaming ruby-red eyes on both sides of the head
 const eyeGeo=new T.SphereGeometry(.018,10,8)
 for(const f of [-1,1]){
  const eye=new T.Mesh(eyeGeo,mats.eye)
  eye.position.set(f*.071,.036,-.085)
  headGrp.add(eye)
 }

 // Sharp straight slate-black dagger bill
 const billGeo=new T.ConeGeometry(.026,.22,10)
 billGeo.rotateX(-PI/2-.04)
 const bill=new T.Mesh(billGeo,mats.bill)
 bill.position.set(0,.01,-.22)
 bill.scale.set(.78,1.05,1)
 bill.castShadow=true
 headGrp.add(bill)

 // Subtle bow-water collar foam ring around breast while sprinting
 const bowRingGeo=new T.RingGeometry(.18,.34,18)
 bowRingGeo.rotateX(-PI/2)
 const bowRing=new T.Mesh(bowRingGeo,mats.spray)
 bowRing.position.set(0,.02,-.28)
 bowRing.visible=false
 root.add(bowRing)

 // Slightly heroic lake scale (~1.25x) so silhouette & white collar read at 30-100 m
 bodyGrp.scale.setScalar(1.28)
 return {
  root,bodyGrp,neckGrp,headGrp,wings,bowRing,
  dispose(){
   root.traverse(o=>{if(o.isMesh)o.geometry?.dispose()})
   root.removeFromParent()
  }
 }
}

// Wet-fur material for the swimming bull moose: reuses the scanned KTX2 colour
// & normal maps from beasts.js, omits the matte roughness floor so sunlight
// catches the wet shoulders & neck while the wide antlers stay crisp.
let wetMooseMat=null
function getWetMooseMaterial(){
 if(wetMooseMat)return wetMooseMat
 const p=beast('moose')
 const m=another(p)
 m.name='WaterMeeting · wet moose'
 m.onBeforeCompile=T.Material.prototype.onBeforeCompile
 m.customProgramCacheKey=()=>'wet-moose'
 m.roughness=.28
 m.metalness=.05
 m.envMapIntensity=1.5
 m.color.setRGB(.80,.75,.70)
 wetMooseMat=m
 return m
}

let snortGeo=null
function buildMooseVisual(seed){
 const scale=1.18
 const b=makeBeast('moose',{scale,seed})
 const mat=getWetMooseMaterial()
 b.mesh.material=mat
 const root=new T.Group();root.name='WaterMeeting · moose'
 root.add(b.group)

 // Subtle nostril mist puffs visible briefly when tapped on the rail
 snortGeo??=new T.SphereGeometry(.09,10,8)
 const mats=getLoonMaterials()
 const snorts=[]
 if(b.bones.head){
  for(const f of [-1,1]){
   const puff=new T.Mesh(snortGeo,mats.spray.clone())
   puff.material.userData={own:true}
   puff.position.set(f*.1,-.14,-.56)
   puff.visible=false
   b.bones.head.add(puff)
   snorts.push(puff)
  }
 }
 return {
  root,beast:b,scale,snorts,
  dispose(){
   for(const s of snorts)s.material.dispose()
   b.dispose()
   root.removeFromParent()
  }
 }
}

export function makeWaterMeetings(scene,chart,g,palette,send){
 const live=new Map()
 const cur={},pastOut={}
 const sampleWave=(wave,x,z)=>{
  if(typeof wave==='function')return wave(x,z)
  return 0
 }

 function createEntry(m){
  const vis=m.kind==='moose'?buildMooseVisual(m.seed):buildLoonVisual()
  scene.add(vis.root)
  const e={m,vis,rippleAt:0,lastState:m.state}
  live.set(m.id,e)
  return e
 }

 function removeEntry(id,e){
  e.vis.dispose()
  live.delete(id)
 }

 function updateMoose(e,at,t,dt,d,wave){
  const {vis,m}=e,{beast:b,scale,snorts}=vis
  const dx=sin(at.yaw),dz=-cos(at.yaw)
  const rx=cos(at.yaw),rz=sin(at.yaw)
  const hC=sampleWave(wave,at.x,at.z)
  const hF=sampleWave(wave,at.x+dx*1.2,at.z+dz*1.2)
  const hB=sampleWave(wave,at.x-dx*1.2,at.z-dz*1.2)
  const hR=sampleWave(wave,at.x+rx*.7,at.z+rz*.7)
  const hL=sampleWave(wave,at.x-rx*.7,at.z-rz*.7)
  const pitch=clamp(atan2(hF-hB,2.4),-.24,.24)
  const roll=clamp(atan2(hL-hR,1.4),-.22,.22)

  // Sink hull so ONLY wet back ridge, shoulder hump, neck, head & palmate antlers
  // sit above the real wave surface; legs stay completely submerged.
  const waterline=hC-1.56*scale+.03*sin(t*1.9+(m.seed||0))
  vis.root.position.set(at.x,waterline,at.z)
  vis.root.rotation.order='YXZ'
  vis.root.rotation.set(pitch,-at.yaw,roll)

  // Drive swimming gait + slow unhurried sideways look when tapped.
  const p=beast('moose')
  b.update(t,dt,at.speed,{swim:1,look:at.lookBack*.75},min(d,12))
  // Keep LOD 0 (full sculpted antlers & fur) crisp out to 75 m, LOD 1 to 220 m.
  if(p.ready)b.mesh.geometry=p.levels[d<75?0:d<220?1:2]
  // Keep hind legs & tail tucked deep underwater even in 0.5 m wave troughs.
  if(b.bones.tail0)b.bones.tail0.rotation.set(-.95,0,0)
  for(const k of ['bu1','bu-1'])if(b.bones[k])b.bones[k].rotation.x=-.25+.22*sin(t*4.5+(k==='bu1'?0:PI))
  for(const k of ['bl1','bl-1'])if(b.bones[k])b.bones[k].rotation.x=-.65
  if(b.bones.neck&&b.bones.head){
   // Hold neck & muzzle proudly clear of 0.5 m waves while swimming.
   b.bones.neck.rotation.x=.39+pitch*.35+.025*sin(t*1.6)
   b.bones.neck.rotation.y+=at.lookBack*.42
   b.bones.head.rotation.x=-.19+.03*cos(t*1.6)
   b.bones.head.rotation.y+=at.lookBack*.48
   b.bones.head.rotation.z=at.lookBack*.12+(at.earFlick||0)*.06
  }

  // Brief white mist puff from the nostrils on snort.
  for(let i=0;i<snorts.length;i++){
   const puf=snorts[i],s=at.snort||0
   puf.visible=s>.04
   if(puf.visible){
    puf.scale.setScalar(.7+s*1.5)
    puf.position.z=-.56-s*.26
    puf.position.y=-.14+s*.08
    puf.material.opacity=s*.52
   }
  }

  // Continuous GPU V-wake trail in the lake water shader from frame 1.
  g.trails?.pass('wm:'+m.id,at.x,at.z,at.yaw,max(2.55,at.speed*1.75),3.1,1.42,{
   past:(age,out)=>{
    const q=meetingAt(m,t-age,pastOut)
    out.x=q.x;out.z=q.z;out.yaw=q.yaw;out.speed=max(2.55,q.speed*1.75)
   }
  })

  // Periodic expanding water rings at the moose's chest breaking the surface.
  if(t>e.rippleAt&&d<220){
   e.rippleAt=t+.68
   g.ripple?.(at.x+dx*.95,at.z+dz*.95,.92)
  }
 }

 function updateLoon(e,at,t,dt,d,wave){
  const {vis,m}=e,{bodyGrp,neckGrp,headGrp,wings,bowRing}=vis
  const dx=sin(at.yaw),dz=-cos(at.yaw)
  const rx=cos(at.yaw),rz=sin(at.yaw)
  const hC=sampleWave(wave,at.x,at.z)
  const hF=sampleWave(wave,at.x+dx*.65,at.z+dz*.65)
  const hB=sampleWave(wave,at.x-dx*.65,at.z-dz*.65)
  const hR=sampleWave(wave,at.x+rx*.45,at.z+rz*.45)
  const hL=sampleWave(wave,at.x-rx*.45,at.z-rz*.45)
  const pitch=clamp(atan2(hF-hB,1.3),-.32,.32)
  const roll=clamp(atan2(hL-hR,.9),-.28,.28)

  // Real wave surface height minus dive depth when submerging.
  const sub=at.submerge||0
  const bob=.018*sin(t*3.1+(m.seed||0))
  const divePitch=sub>.05?-sub*.55:0
  vis.root.position.set(at.x,hC-.055+bob-sub*.55,at.z)
  vis.root.rotation.order='YXZ'
  vis.root.rotation.set(pitch+divePitch,-at.yaw,roll)
  vis.root.visible=sub<.96

  // Articulated neck & head genuinely crane and twist back over the shoulder.
  const racing=m.state==='racing'
  const look=at.lookBack||0
  neckGrp.rotation.x=(racing?-.14:0)+.04*sin(t*(racing?5.2:2.4))
  neckGrp.rotation.y=look*.72
  headGrp.rotation.y=look*1.22
  headGrp.rotation.z=-look*.14
  headGrp.rotation.x=(racing?.12:.04)+.03*cos(t*(racing?5.2:2.4))

  // Wing flutter burst right after being challenged to race.
  const burst=racing&&t-m.actAt<2.2?sin((t-m.actAt)*16)*clamp(1-(t-m.actAt)/2.2):0
  for(let i=0;i<wings.length;i++){
   const f=i?1:-1
   wings[i].rotation.z=f*(abs(burst)*.52+(racing?.06:0))
  }

  // Crisp bow-foam collar when streaking at race speed.
  bowRing.visible=sub<.2&&at.speed>2.2
  if(bowRing.visible){
   const s=.85+.18*sin(t*9)
   bowRing.scale.set(s,1,s*1.25)
   bowRing.material.opacity=clamp((at.speed-1.8)/3.2,0,1)*.52
  }

  // Continuous GPU V-wake trail in the lake shader.
  if(sub<.45){
   const wSpeed=max(2.9,at.speed*1.28)
   g.trails?.pass('wm:'+m.id,at.x,at.z,at.yaw,wSpeed,1.65,.92,{
    past:(age,out)=>{
     const q=meetingAt(m,t-age,pastOut)
     out.x=q.x;out.z=q.z;out.yaw=q.yaw;out.speed=max(2.9,q.speed*1.28)
    }
   })
  }

  // Splash rings on state transitions (race start / victory dive) and fast cruising.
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
  const list=g.w?.meetings||[]
  const t=g.w?.time||0
  const eye=camera?.position
  const keep=new Set()

  for(let i=0;i<list.length;i++){
   const m=list[i]
   const at=meetingAt(m,t,cur)
   const d=eye?hypot(at.x-eye.x,at.z-eye.z):0
   // Hard 600 m draw cull.
   if(d>MEETING_RADIUS||at.left<=0)continue
   keep.add(m.id)
   let e=live.get(m.id)
   if(!e)e=createEntry(m)
   else e.m=m
   if(m.kind==='moose')updateMoose(e,at,t,dt,d,wave)
   else if(m.kind==='loon')updateLoon(e,at,t,dt,d,wave)
  }

  for(const [id,e] of live){
   if(!keep.has(id))removeEntry(id,e)
  }
 }

 // Prompt for skiff / swim / shore (used by src/crossing.js).
 function offer(q){
  if(!q)return null
  const list=g.w?.meetings
  if(!list?.length)return null
  const t=g.w.time
  const pos=q.row&&g.w.province?.skiffs?.[q.row]?g.w.province.skiffs[q.row]:q
  let best=null,bestD=Infinity
  for(let i=0;i<list.length;i++){
   const m=list[i]
   if(!canMeetAction(m,pos,t,false))continue
   const at=meetingAt(m,t)
   const d=hypot(pos.x-at.x,pos.z-at.z)
   if(d<bestD){bestD=d;best=m}
  }
  if(!best)return null
  const text=meetingPrompt(best,false)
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
   if(!canMeetAction(m,s,t,true))continue
   const curAt=meetingAt(m,t)
   const d=hypot(s.x-curAt.x,s.z-curAt.z)
   if(d<bestD){bestD=d;best=m;bestAt=curAt}
  }
  if(!best)return null
  const def=MEETING_KINDS[best.kind]
  const text=meetingPrompt(best,true)
  return text?{
   id:best.id,text,at:{x:bestAt.x,z:bestAt.z},
   reach:def.shipReach||def.reach,y:best.kind==='moose'?1.2:.4,
   go:()=>(send||g.send)?.('meeting',{id:best.id})
  }:null
 }

 function event(m){
  if(!m||m.type!=='meeting')return
  if(m.text)g.note?.(m.text)
  if(m.sound)g.sound?.play(m.sound,.88)
 }

 return {update,offer,at,event,live}
}
