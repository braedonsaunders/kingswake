// Ten handcrafted roadside curiosities covering the 10.03 km bare stretch of Highway 654 (pine/534):
// Pure WebGPU-safe PBR using whitePineLogMaterials / addPineLog / addPineStump (src/settle/pineLogs.js),
// graniteMasonry (src/webgpu/stonework.js), and stopArt shared materials. Zero GLSL, zero white-sign panels!
// 1. upsideDownCanoeShelter: Overturned red cedar canoe roofed on 4 white-pine posts with split-log bench & hanging kettle.
// 2. oldBootCedar: Gnarled dead white-pine snag festooned with 14 hanging logging boots, galoshes & one red Sunday slipper.
// 3. beaversLumberStack: Neat pyramid of freshly chewed pointed white-pine logs, gnawed stumps & brass surveyor level on top.
// 4. giantLoonWatchChair: Absurdly oversized 3.6 m Muskoka chair facing the bush with a tiny step-stool & cane fishing rod.
// 5. anvilPineStump: Massive iron-banded white-pine stump crowned with a chained cast-iron anvil, hanging hammer & quench tub.
// 6. kettleBoilFireArch: Freestanding coursed Shield granite chimney & glowing hearth standing alone with zero cabin walls.
// 7. pineLogHorse: Life-sized crude horse built from white-pine log rounds, sawhorse legs, tin-funnel ears & real saddle.
// 8. bottleWindOrgan: Cedar frame slung between granite cairns with 9 graduated coloured glass bottles & tethered wooden mallet.
// 9. wheelbarrowGraniteCairn: Ancient iron-wheeled barrow tipped upright in a granite ring overflowing with goldenrod & brass tripod.
// 10. copperFoghornTripod: Tall cedar tripod near the 56 m Hwy 654 bridge with coiled brass hand-bellows foghorn & red windsock.
import * as T from 'three'
import {
 addPart,mergeParts,beamGeo,onKitClose,
 sharedTimberMaterial,sharedPaintedWoodMaterial,sharedMetalMaterial
} from './stopArt.js'
import {whitePineLogMaterials,addPineLog,addPineStump} from '../settle/pineLogs.js'
import {graniteMasonry} from '../webgpu/stonework.js'
import {weathered,rockMaterial} from '../wildRocks.js'

const {PI,sin,cos}=Math
let _wildRockMat=null
const _rockGeos=new Map()

function chainTurn(kit,fn){
 const prev=kit.turn
 kit.turn=ctx=>{prev?.(ctx);fn(ctx)}
}

function addBatch(parent,arr,mat,disposables,cast=true,recv=true){
 if(!arr.length)return null
 const g=mergeParts(arr)
 disposables.push(g)
 const m=new T.Mesh(g,mat)
 m.castShadow=cast;m.receiveShadow=recv
 parent.add(m)
 return m
}

function makeBox(arr,w,h,d,x,y,z,col,ry=0,rx=0,rz=0){
 const g=new T.BoxGeometry(w,h,d)
 if(rx)g.rotateX(rx);if(rz)g.rotateZ(rz);if(ry)g.rotateY(ry)
 g.translate(x,y+h*.5,z)
 addPart(arr,g,col)
}

function makeCyl(arr,rt,rb,h,x,y,z,col,segs=12,rx=0,rz=0,ry=0){
 const g=new T.CylinderGeometry(rt,rb,h,segs)
 if(rx)g.rotateX(rx);if(rz)g.rotateZ(rz);if(ry)g.rotateY(ry)
 g.translate(x,y+h*.5,z)
 addPart(arr,g,col)
}

function sharedWildRock(){
 if(!_wildRockMat){
  _wildRockMat=rockMaterial()
  _wildRockMat.userData.shared=true
 }
 return _wildRockMat
}

function rockGeo(key,rx,ry,rz,seed){
 if(_rockGeos.has(key))return _rockGeos.get(key)
 const g=weathered(seed,false,3)
 g.scale(rx,ry,rz)
 g.computeVertexNormals()
 g.computeBoundingSphere()
 _rockGeos.set(key,g)
 return g
}

function flushPine(host,bark,end,disposables){
 const mats=whitePineLogMaterials()
 addBatch(host,bark,mats.bark,disposables,true,true)
 addBatch(host,end,mats.end,disposables,true,true)
}

// 1. THE UPSIDE-DOWN CANOE BUS-SHELTER (Hwy 654 km 1.0, 31521, 9675)
export function upsideDownCanoeShelter(m,far,kit){
 if(far||!kit){
  m.box('plain',0x8a4e30,0,1.2,0,3.8,2.2,1.6)
  m.box('plain',0xb42e22,0,2.45,0,4.8,.65,1.25)
  return
 }
 const host=new T.Group()
 host.name='The Upside-Down Canoe Bus-Shelter'
 host.position.set(m.x,m.y,m.z);host.rotation.y=m.a
 kit.root.add(host)

 const disposables=[]
 const bark=[],end=[],wood=[],paint=[],metal=[]
 // Four peeled white-pine log posts holding the overturned canoe overhead
 for(const [px,pz] of [[-1.55,-.65],[1.55,-.65],[-1.55,.65],[1.55,.65]]){
  addPineLog(bark,end,{len:2.35,r0:.11,r1:.095,x:px,y:1.05,z:pz,seed:11+px*3+pz})
 }
 // Crossbeams cradling the gunwales
 addPineLog(bark,end,{len:3.55,r0:.08,r1:.08,x:0,y:2.18,z:-.62,rz:PI/2,seed:18})
 addPineLog(bark,end,{len:3.55,r0:.08,r1:.08,x:0,y:2.18,z: .62,rz:PI/2,seed:19})

 // Overturned red canvas-and-cedar canoe hull acting as a highway waiting roof!
 const hullGrp=new T.Group()
 hullGrp.position.set(0,2.24,0)
 host.add(hullGrp)
 {
  const hp=[],hw=[]
  makeBox(hp,3.2,.18,1.28,0,.02,0,0xb42e22)
  makeBox(hp,2.6,.22,1.08,0,.20,0,0xa8281e)
  makeBox(hp,1.9,.18,.78,0,.40,0,0x9e241a)
  // Tapered bow & stern ends curving down like an authentic Peterborough canoe
  for(const sx of [-1,1]){
   makeBox(hp,.95,.16,.86,sx*1.92,.04,0,0xb42e22,0,0,-sx*.18)
   makeBox(hp,.68,.14,.50,sx*2.42,.18,0,0xa8281e,0,0,-sx*.34)
   makeBox(hw,.14,.55,.16,sx*2.70,.02,0,0xd6bc8c,0,0,-sx*.42) // ash stem bands
  }
  // Ash gunwale trim rails along both lower edges
  for(const sz of [-.65,.65])makeBox(hw,3.8,.08,.07,0,-.02,sz,0xd6bc8c)
  addBatch(hullGrp,hp,sharedPaintedWoodMaterial(),disposables,true,true)
  addBatch(hullGrp,hw,sharedTimberMaterial(),disposables,true,true)
 }

 // Split white-pine log waiting bench underneath + crossed wooden paddles leaning as windbreaks!
 addPineStump(bark,end,{h:.44,rTop:.22,rBot:.27,x:-1.05,y:0,z:-.10,seed:21})
 addPineStump(bark,end,{h:.44,rTop:.22,rBot:.27,x: 1.05,y:0,z:-.10,seed:22})
 makeBox(wood,2.75,.11,.46,0,.44,-.10,0xc6a272) // split timber seat plank
 for(const [px,rz] of [[-1.68,.24],[-1.52,-.22]]){
  makeCyl(wood,.024,.024,1.65,px,0,.45,0xb89060,8,0,rz)
  makeBox(paint,.22,.52,.03,px-rz*.65,.06,.45,0x2a5442,0,0,rz)
 }
 // Hanging battered tin kettle dangling from the middle thwart!
 const ketGrp=new T.Group()
 ketGrp.position.set(0,2.14,.18)
 host.add(ketGrp)
 {
  const km=[]
  addPart(km,beamGeo([0,0,0],[0,-.38,0],.012),0x252c34)
  makeCyl(km,.10,.14,.18,0,-.56,0,0x86909a,10)
  addBatch(ketGrp,km,sharedMetalMaterial(),disposables,true,false)
 }

 flushPine(host,bark,end,disposables)
 addBatch(host,wood,sharedTimberMaterial(),disposables,true,true)
 addBatch(host,paint,sharedPaintedWoodMaterial(),disposables,true,true)
 addBatch(host,metal,sharedMetalMaterial(),disposables,true,true)

 let kick=0,last=0
 chainTurn(kit,({g,state})=>{
  const t=g?.w?.time||0
  const c=Number(state?.state?.['hwy654-upside-down-canoe.tap']||0)
  if(c!==last){last=c;kick=1}
  kick*=0.98
  ketGrp.rotation.z=sin(t*7.5)*kick*.36+sin(t*1.2)*.03
  hullGrp.position.y=2.24+sin(t*16)*kick*.025
 })
 onKitClose(kit,()=>{host.removeFromParent();for(const d of disposables)d.dispose()})
}

// 2. THE OLD BOOT CEDAR (Hwy 654 km 1.9, 31857, 10510)
export function oldBootCedar(m,far,kit){
 if(far||!kit){
  m.box('plain',0x6a5542,0,0,0,.38,4.6,.38)
  m.box('plain',0x4a3424,.7,2.4,0,1.4,.22,.22)
  return
 }
 const host=new T.Group()
 host.name='The Old Boot Cedar'
 host.position.set(m.x,m.y,m.z);host.rotation.y=m.a
 kit.root.add(host)

 const disposables=[]
 const bark=[],end=[],wood=[],paint=[]
 // Gnarled dead white-pine snag rising 4.6 m with flared root base and 7 crooked limbs
 addPineStump(bark,end,{h:1.15,rTop:.26,rBot:.44,x:0,y:0,z:0,seed:31})
 addPineLog(bark,end,{len:3.65,r0:.25,r1:.12,x:0,y:2.82,z:0,rz:.06,seed:32})
 const branches=[
  [[0,1.75,0],[-1.35,2.25,.42],.075],
  [[0,2.15,0],[ 1.42,2.62,.28],.072],
  [[0,2.58,0],[-1.12,3.18,-.48],.065],
  [[0,2.95,0],[ 1.18,3.48,-.35],.062],
  [[0,3.38,0],[ .18,3.92,1.15],.055],
  [[0,3.62,0],[-.82,4.15,.55],.050],
  [[0,3.98,0],[ .76,4.45,.18],.045]
 ]
 for(const [a,b,r] of branches)addPart(wood,beamGeo(a,b,r),0x7c6a56)

 // Animated group of 14 mismatched boots, rubber galoshes & one bright red Sunday slipper dangling by laces!
 const bootGrp=new T.Group()
 host.add(bootGrp)
 {
  const bp=[],bw=[]
  const spots=[
   [-1.02,2.12,.32,0x4e321c],[-1.28,2.22,.40,0x2a2420],
   [ .98,2.45,.20,0x6e4422],[1.32,2.58,.26,0x252a30],
   [-.86,3.02,-.36,0x5a3a20],[-1.08,3.14,-.46,0x3c2c1c],
   [ .88,3.32,-.26,0x744c28],[1.14,3.44,-.34,0x22262c],
   [ .12,3.76,.88,0xc4281e],[ .22,3.88,1.08,0xc4281e], // pair of bright red Sunday slippers!
   [-.62,3.98,.42,0x4c3622],[-.78,4.10,.52,0x66482c],
   [ .54,4.28,.12,0x2a2e34],[ .72,4.40,.18,0x583c24]
  ]
  spots.forEach(([bx,by,bz,col],i)=>{
   const drop=.24+(i%3)*.12
   addPart(bw,beamGeo([bx,by,bz],[bx,by-drop,bz],.008),0xd2c2a2) // dangling bootlace
   makeBox(bp,.13,.22,.14,bx,by-drop-.22,bz,col,i*.9) // boot shaft
   makeBox(bp,.13,.09,.28,bx,by-drop-.26,bz+.06,col,i*.9) // boot toe
  })
  addBatch(bootGrp,bp,sharedPaintedWoodMaterial(),disposables,true,true)
  addBatch(bootGrp,bw,sharedTimberMaterial(),disposables,true,false)
 }
 // Two spare muddy boots sitting upright at the roots
 makeBox(paint,.14,.24,.30,-.52,0,.58,0x4a301a,.4)
 makeBox(paint,.14,.24,.30,-.30,0,.64,0x4a301a,-.2)

 flushPine(host,bark,end,disposables)
 addBatch(host,wood,sharedTimberMaterial(),disposables,true,true)
 addBatch(host,paint,sharedPaintedWoodMaterial(),disposables,true,true)

 let kick=0,last=0
 chainTurn(kit,({g,state})=>{
  const t=g?.w?.time||0
  const c=Number(state?.state?.['hwy654-boot-tree.toss']||0)
  if(c!==last){last=c;kick=1}
  kick*=0.984
  bootGrp.rotation.z=sin(t*3.6)*(.018+kick*.075)
 })
 onKitClose(kit,()=>{host.removeFromParent();for(const d of disposables)d.dispose()})
}

// 3. THE BEAVER'S LUMBER STACK (Hwy 654 km 2.9, 32217, 11389)
export function beaversLumberStack(m,far,kit){
 if(far||!kit){
  m.box('plain',0x6c543c,0,.6,0,2.8,1.3,1.6)
  return
 }
 const host=new T.Group()
 host.name="The Beaver's Lumber Stack"
 host.position.set(m.x,m.y,m.z);host.rotation.y=m.a
 kit.root.add(host)

 const disposables=[]
 const bark=[],end=[],wood=[],metal=[],stone=[]
 // Neatly stacked 4-3-2 pyramid of white-pine logs with bright pencil-chewed pointed tips!
 const rows=[[4,.18],[3,.50],[2,.82]]
 let seed=41
 for(const [cnt,ry] of rows){
  for(let i=0;i<cnt;i++){
   const oz=(i-(cnt-1)/2)*.36
   addPineLog(bark,end,{len:2.4,r0:.17,r1:.16,x:0,y:ry,z:oz,rz:PI/2,seed:seed++,caps:'none'})
   // Fresh pale-wood beaver-chewed conical tips on both ends of every log!
   makeCyl(wood,.02,.16,.34, 1.36,ry-.17,oz,0xe6cfa4,10,0,-PI/2)
   makeCyl(wood,.02,.16,.34,-1.36,ry-.17,oz,0xe6cfa4,10,0, PI/2)
  }
 }
 // Top "crown" chewed log + forgotten brass surveyor's spirit-level perched on top (wobbles on doing!)
 const topGrp=new T.Group()
 topGrp.position.set(0,1.14,0)
 host.add(topGrp)
 {
  const tb=[],te=[],tw=[],tm=[]
  addPineLog(tb,te,{len:2.3,r0:.16,r1:.16,x:0,y:0,z:0,rz:PI/2,seed:55,caps:'none'})
  makeCyl(tw,.02,.15,.32, 1.30,-.16,0,0xe6cfa4,10,0,-PI/2)
  makeCyl(tw,.02,.15,.32,-1.30,-.16,0,0xe6cfa4,10,0, PI/2)
  // Gleaming brass carpenter's level checking the beaver's stack!
  makeBox(tm,.68,.07,.06,0,.16,0,0xd8ae44)
  makeBox(tm,.14,.03,.07,0,.22,0,0x44b86a) // green bubble vial
  flushPine(topGrp,tb,te,disposables)
  addBatch(topGrp,tw,sharedTimberMaterial(),disposables,true,true)
  addBatch(topGrp,tm,sharedMetalMaterial(),disposables,true,false)
 }
 // Two freshly hourglass-gnawed pine stumps & woodchip mounds flanking the stack
 for(const [sx,sz] of [[-2.05,.65],[2.15,-.45]]){
  addPineStump(bark,end,{h:.52,rTop:.18,rBot:.30,x:sx,y:0,z:sz,seed:60+sx})
  makeCyl(wood,.03,.17,.36,sx,.52,sz,0xe8d2a6,10) // sharp gnawed pencil top
  makeCyl(wood,.48,.68,.08,sx,-.02,sz,0xd6ba88,10) // ring of pale beaver woodchips
 }
 // Low granite ditch stepping-stones beside the pile
 for(let k=-2;k<=2;k++)makeBox(stone,.44,.16,.38,k*.58,-.04,1.35,0xb9aca1,k*.2)

 flushPine(host,bark,end,disposables)
 addBatch(host,wood,sharedTimberMaterial(),disposables,true,true)
 addBatch(host,metal,sharedMetalMaterial(),disposables,true,true)
 addBatch(host,stone,graniteMasonry({vertexColors:true}),disposables,true,true)

 let kick=0,last=0
 chainTurn(kit,({g,state})=>{
  const t=g?.w?.time||0
  const c=Number(state?.state?.['hwy654-beaver-toll-pile.check']||0)
  if(c!==last){last=c;kick=1}
  kick*=0.98
  topGrp.rotation.x=sin(t*9)*kick*.14
 })
 onKitClose(kit,()=>{host.removeFromParent();for(const d of disposables)d.dispose()})
}

// 4. THE TWELVE-FOOT LOON-WATCH CHAIR (Hwy 654 km 3.8, 32552, 12278)
export function giantLoonWatchChair(m,far,kit){
 if(far||!kit){
  m.box('plain',0x8a6a44,0,1.6,0,2.4,3.4,2.2)
  return
 }
 const host=new T.Group()
 host.name='The Twelve-Foot Loon-Watch Chair'
 host.position.set(m.x,m.y,m.z);host.rotation.y=m.a
 kit.root.add(host)

 const disposables=[]
 const wood=[],paint=[],metal=[]
 // Colossal 3.6 m tall Muskoka/Adirondack chair built of weathered pine planks!
 // Front legs & sweeping rear runners
 for(const sx of [-1.05,1.05]){
  makeBox(wood,.22,1.65,.24,sx,0,.82,0x8e6b46)
  addPart(wood,beamGeo([sx,1.28,.82],[sx,.08,-1.18],.12),0x7c5c3b) // sloping rear legs
  // Huge paddle armrests (wide enough for a picnic!)
  makeBox(paint,.42,.12,2.15,sx*1.04,1.62,-.04,0x346246)
 }
 // Deep slatted tilted seat (1.2 m off the ground!)
 for(let i=0;i<6;i++){
  makeBox(paint,1.98,.10,.26,0,1.18-i*.10,.72-i*.30,i%2?0x3a6c4e:0x325e42,0,.28,0)
 }
 // Towering fanned Muskoka backrest rising 3.55 m into the sky!
 for(let i=-2;i<=2;i++){
  const h=2.55-Math.abs(i)*.22
  makeBox(paint,.32,h,.09,i*.38,1.12,-.78,0x346246,0,-.26,-i*.045)
 }
 // Tiny normal-human wooden step-stool placed comedically beside the front-right leg!
 makeBox(wood,.52,.06,.34,1.48,.34,1.12,0xb48a58)
 for(const [lx,lz] of [[1.28,1.00],[1.68,1.00],[1.28,1.24],[1.68,1.24]])makeBox(wood,.06,.34,.06,lx,0,lz,0x8a643c)

 // Tin-can cupholder bolted to the left armrest holding an animated flexing bamboo fishing rod & bite-bell!
 makeCyl(metal,.10,.10,.18,-1.12,1.74,.72,0xc43c2a,12)
 const rodGrp=new T.Group()
 rodGrp.position.set(-1.12,1.88,.72)
 host.add(rodGrp)
 {
  const rw=[],rm=[]
  addPart(rw,beamGeo([0,0,0],[-.32,2.35,1.45],.028),0xc8a45c)
  addPart(rw,beamGeo([-.32,2.35,1.45],[-.44,2.85,2.35],.014),0xd8b86e)
  makeCyl(rm,.05,.07,.10,-.44,2.75,2.35,0xd8ae44,8) // tiny brass bite-bell on rod tip
  addBatch(rodGrp,rw,sharedTimberMaterial(),disposables,true,false)
  addBatch(rodGrp,rm,sharedMetalMaterial(),disposables,true,false)
 }

 addBatch(host,wood,sharedTimberMaterial(),disposables,true,true)
 addBatch(host,paint,sharedPaintedWoodMaterial(),disposables,true,true)
 addBatch(host,metal,sharedMetalMaterial(),disposables,true,true)

 let kick=0,last=0
 chainTurn(kit,({g,state})=>{
  const t=g?.w?.time||0
  const c=Number(state?.state?.['hwy654-giant-fishing-chair.ring']||0)
  if(c!==last){last=c;kick=1}
  kick*=0.98
  rodGrp.rotation.x=sin(t*6.5)*(.025+kick*.18)
 })
 onKitClose(kit,()=>{host.removeFromParent();for(const d of disposables)d.dispose()})
}

// 5. THE BLACKSMITH'S STUMP & RINGING ANVIL (Hwy 654 km 4.8, 32927, 13151)
export function anvilPineStump(m,far,kit){
 if(far||!kit){
  m.box('plain',0x6a5038,0,.5,0,1.2,1.1,1.2)
  m.box('plain',0x2a313a,0,1.15,0,.9,.35,.32)
  return
 }
 const host=new T.Group()
 host.name="The Blacksmith's Stump & Ringing Anvil"
 host.position.set(m.x,m.y,m.z);host.rotation.y=m.a
 kit.root.add(host)

 const disposables=[]
 const bark=[],end=[],wood=[],metal=[]
 // Massive 1.1 m flared white-pine stump bound with two forged iron wagon-tire hoops!
 addPineStump(bark,end,{h:.92,rTop:.48,rBot:.68,x:0,y:0,z:0,seed:71})
 makeCyl(metal,.52,.54,.08,0,.64,0,0x28303a,16)
 makeCyl(metal,.58,.60,.08,0,.28,0,0x28303a,16)

 // Classic horned cast-iron blacksmith's anvil chained squarely atop the stump!
 makeBox(metal,.62,.14,.32,0,.92,0,0x252c34) // anvil foot
 makeBox(metal,.44,.22,.22,0,1.06,0,0x2a313a) // waist
 makeBox(metal,.74,.16,.28,.04,1.26,0,0x343d48) // steel face
 makeCyl(metal,.03,.13,.46,-.44,1.20,0,0x343d48,10,0,PI/2) // tapered bick horn
 // Forged chain draping down to an iron staple in the stump
 addPart(metal,beamGeo([.28,1.04,.16],[.44,.52,.36],.02),0x222830)

 // Animated iron blacksmith's hammer suspended on a spring-arm ready to strike the anvil!
 const hamGrp=new T.Group()
 hamGrp.position.set(.56,1.24,-.22)
 host.add(hamGrp)
 {
  const hw=[],hm=[]
  makeBox(hw,.05,.72,.05,0,0,0,0x8a643e,0,0,.55)
  makeBox(hm,.24,.12,.12,-.36,.52,0,0x2a313a,0,0,.55)
  addBatch(hamGrp,hw,sharedTimberMaterial(),disposables,true,true)
  addBatch(hamGrp,hm,sharedMetalMaterial(),disposables,true,true)
 }

 // Oak quench barrel filled with dark water + upright spoked wagon wheel leaning on a Shield boulder
 makeCyl(wood,.36,.32,.78,1.28,0,.32,0x6e4e32,12)
 makeCyl(metal,.37,.37,.05,1.28,.62,.32,0x262d36,12)
 makeCyl(metal,.35,.35,.05,1.28,.18,.32,0x262d36,12)
 const rock=new T.Mesh(rockGeo('anvil-boulder',.78,.54,.64,741),sharedWildRock())
 rock.position.set(-1.35,.28,-.32);rock.castShadow=rock.receiveShadow=true
 host.add(rock)
 // Wagon wheel leaning against the boulder
 const wGrp=new T.Group();wGrp.position.set(-1.12,.58,.24);wGrp.rotation.set(-.22,.42,0);host.add(wGrp)
 {
  const ww=[],wm=[]
  makeCyl(ww,.10,.10,.20,0,-.10,0,0x5a3e26,10,PI/2)
  for(let k=0;k<8;k++){
   const a=k*PI/4,a2=(k+1)*PI/4
   addPart(ww,beamGeo([0,0,0],[cos(a)*.56,sin(a)*.56,0],.02),0x6e4e32)
   addPart(ww,beamGeo([cos(a)*.56,sin(a)*.56,0],[cos(a2)*.56,sin(a2)*.56,0],.034),0x5a3e26)
   addPart(wm,beamGeo([cos(a)*.59,sin(a)*.59,0],[cos(a2)*.59,sin(a2)*.59,0],.016),0x262d36)
  }
  addBatch(wGrp,ww,sharedTimberMaterial(),disposables,true,true)
  addBatch(wGrp,wm,sharedMetalMaterial(),disposables,true,true)
 }

 flushPine(host,bark,end,disposables)
 addBatch(host,wood,sharedTimberMaterial(),disposables,true,true)
 addBatch(host,metal,sharedMetalMaterial(),disposables,true,true)

 let kick=0,last=0
 chainTurn(kit,({g,state})=>{
  const t=g?.w?.time||0
  const c=Number(state?.state?.['hwy654-granite-anvil-stump.strike']||0)
  if(c!==last){last=c;kick=1}
  kick*=0.96
  hamGrp.rotation.z=sin(t*14)*kick*.55
 })
 onKitClose(kit,()=>{host.removeFromParent();for(const d of disposables)d.dispose()})
}

// 6. THE KETTLE-BOIL FIRE-ARCH (Hwy 654 km 5.7, 33262, 14041)
export function kettleBoilFireArch(m,far,kit){
 if(far||!kit){
  m.box('granite',0xb9aca1,0,2.1,0,2.1,4.2,1.3)
  return
 }
 const host=new T.Group()
 host.name='The Kettle-Boil Fire-Arch'
 host.position.set(m.x,m.y,m.z);host.rotation.y=m.a
 kit.root.add(host)

 const disposables=[]
 const stone=[],bark=[],end=[],metal=[]
 // Freestanding coursed Shield granite cabin fireplace & chimney standing completely alone in the bush!
 makeBox(stone,2.45,.34,1.65,0,-.06,.24,0xb4a79c) // hearth stone
 makeBox(stone,.62,1.65,1.25,-.86,.26,0,0xb9aca1) // left cheek
 makeBox(stone,.62,1.65,1.25, .86,.26,0,0xb9aca1) // right cheek
 makeBox(stone,2.34,1.65,.38,0,.26,-.44,0xb2a59a) // fireback
 makeBox(stone,2.48,.46,1.34,0,1.90,0,0xc4b7ac) // dressed granite mantel lintel
 makeBox(stone,1.52,1.45,1.02,0,2.36,-.12,0xb9aca1) // tapered chimney breast
 makeBox(stone,1.04,1.40,.84,0,3.80,-.14,0xb4a79c) // upper chimney stack
 makeBox(stone,1.22,.16,1.02,0,5.20,-.14,0xc4b7ac) // chimney crown
 // Crooked iron stovepipe cap perched on the granite stack
 makeCyl(metal,.14,.16,.72,0,5.32,-.14,0x252c34,10,0,.08)

 // Glowing bed of campfire coals inside the open firebox + warm night light!
 const emberMat=new T.MeshStandardMaterial({color:0xff7426,emissive:0xff5814,emissiveIntensity:1.5,roughness:.5,name:'hwy654-hearth-embers'})
 const embers=new T.Mesh(new T.CylinderGeometry(.46,.58,.14,12),emberMat)
 embers.position.set(0,.34,.04)
 host.add(embers);disposables.push(embers.geometry,emberMat)
 kit.lights.push({x:m.x,y:m.y+1.1,z:m.z,colour:0xff9c42,power:12,on:g=>(g?.day??1)<.82?1:.35})

 // Swinging blackened cast-iron kettle hung from an iron crane inside the firebox
 const ketGrp=new T.Group()
 ketGrp.position.set(0,1.76,.06)
 host.add(ketGrp)
 {
  const km=[]
  addPart(km,beamGeo([0,0,0],[0,-.82,0],.014),0x222830)
  makeCyl(km,.18,.22,.26,0,-1.08,0,0x22272e,12)
  makeCyl(km,.04,.03,.16,.20,-.96,0,0x22272e,8,0,-.7) // spout
  addBatch(ketGrp,km,sharedMetalMaterial(),disposables,true,true)
 }
 // Neatly stacked split white-pine firewood beside the left cheek
 for(let r=0;r<3;r++)for(let c=0;c<3;c++){
  addPineLog(bark,end,{len:.85,r0:.08,r1:.08,x:-1.72+c*.17,y:.08+r*.15,z:.12,rx:PI/2,seed:80+r*3+c})
 }

 addBatch(host,stone,graniteMasonry({vertexColors:true}),disposables,true,true)
 flushPine(host,bark,end,disposables)
 addBatch(host,metal,sharedMetalMaterial(),disposables,true,true)

 let kick=0,last=0
 chainTurn(kit,({g,state})=>{
  const t=g?.w?.time||0
  const c=Number(state?.state?.['hwy654-upside-down-stovepipe.boil']||0)
  if(c!==last){last=c;kick=1}
  kick*=0.98
  ketGrp.rotation.z=sin(t*4.2)*(.025+kick*.28)
 })
 onKitClose(kit,()=>{host.removeFromParent();for(const d of disposables)d.dispose()})
}

// 7. THE PINE-LOG WOODEN HORSE (Hwy 654 km 6.6, 33015, 14726)
export function pineLogHorse(m,far,kit){
 if(far||!kit){
  m.box('plain',0x7a5c3e,0,1.0,0,1.8,1.5,.75)
  return
 }
 const host=new T.Group()
 host.name='The Pine-Log Wooden Horse'
 host.position.set(m.x,m.y,m.z);host.rotation.y=m.a
 kit.root.add(host)

 const disposables=[]
 const bark=[],end=[],wood=[],paint=[],metal=[],stone=[]
 // Horizontal white-pine log torso + four splayed sawhorse legs!
 addPineLog(bark,end,{len:1.62,r0:.26,r1:.25,x:0,y:1.12,z:0,rz:PI/2,seed:91})
 for(const [lx,lz,tx,tz] of [[-.56,-.18,-.72,-.38],[-.56,.18,-.72,.38],[.56,-.18,.72,-.38],[.56,.18,.72,.38]]){
  addPart(wood,beamGeo([lx,1.04,lz],[tx,0,tz],.065),0x7c5a3a)
 }
 // Real leather saddle & red wool blanket cinched across the log torso!
 makeBox(paint,.62,.08,.56,-.04,1.35,0,0xa82820) // red saddle blanket
 makeBox(paint,.46,.14,.48,-.04,1.40,0,0x5a341c) // leather saddle seat
 makeBox(paint,.12,.14,.28,.16,1.46,0,0x4a2a16) // pommel horn
 // Broom-bristle tail bolted to the rear log end!
 addPart(wood,beamGeo([-.82,1.12,0],[-1.18,.68,0],.032),0x6c4c2c)
 makeBox(paint,.26,.34,.14,-1.22,.42,0,0xc8a454,0,0,.35)

 // Animated nodding white-pine log neck & head with bright tin-funnel ears & rope reins!
 const headGrp=new T.Group()
 headGrp.position.set(.74,1.24,0)
 host.add(headGrp)
 {
  const hb=[],he=[],hm=[],hp=[]
  addPineLog(hb,he,{len:.78,r0:.13,r1:.11,x:.18,y:.28,z:0,rz:-.48,seed:92})
  addPineLog(hb,he,{len:.58,r0:.12,r1:.09,x:.52,y:.48,z:0,rz:1.25,seed:93})
  // Twin galvanized tin-funnel ears!
  makeCyl(hm,.01,.065,.20,.32,.66,-.09,0xa8b2bc,8,-.22,0)
  makeCyl(hm,.01,.065,.20,.32,.66, .09,0xa8b2bc,8, .22,0)
  // Painted button eyes
  makeCyl(hp,.028,.028,.02,.46,.56,.11,0xf4efe0,8,PI/2)
  makeCyl(hp,.028,.028,.02,.46,.56,-.11,0xf4efe0,8,PI/2)
  flushPine(headGrp,hb,he,disposables)
  addBatch(headGrp,hm,sharedMetalMaterial(),disposables,true,true)
  addBatch(headGrp,hp,sharedPaintedWoodMaterial(),disposables,true,true)
 }

 // Granite hitching-post + rope rein + shiny tin oat-bucket sitting politely in front of the wooden horse!
 makeBox(stone,.34,1.22,.34,1.72,-.06,.24,0xb9aca1)
 makeCyl(metal,.06,.06,.06,1.72,1.16,.24,0xd4aa42,8)
 addPart(wood,beamGeo([1.26,1.52,.04],[1.72,1.08,.24],.014),0xc8b288)
 makeCyl(metal,.19,.15,.30,1.42,0,-.22,0x9ca6b0,12) // empty tin oat bucket

 flushPine(host,bark,end,disposables)
 addBatch(host,wood,sharedTimberMaterial(),disposables,true,true)
 addBatch(host,paint,sharedPaintedWoodMaterial(),disposables,true,true)
 addBatch(host,metal,sharedMetalMaterial(),disposables,true,true)
 addBatch(host,stone,graniteMasonry({vertexColors:true}),disposables,true,true)

 let kick=0,last=0
 chainTurn(kit,({g,state})=>{
  const t=g?.w?.time||0
  const c=Number(state?.state?.['hwy654-sawhorse-horse.pat']||0)
  if(c!==last){last=c;kick=1}
  kick*=0.98
  headGrp.rotation.z=sin(t*5.5)*kick*.26+sin(t*.9)*.03
 })
 onKitClose(kit,()=>{host.removeFromParent();for(const d of disposables)d.dispose()})
}

// 8. THE ROAD-CREW GLASS BOTTLE ORGAN (Hwy 654 km 7.5, 32214, 15119)
export function bottleWindOrgan(m,far,kit){
 if(far||!kit){
  m.box('granite',0xb9aca1,-1.4,.4,0,.7,.8,.7)
  m.box('granite',0xb9aca1, 1.4,.4,0,.7,.8,.7)
  m.box('plain',0x6c4e32,0,2.3,0,3.2,.18,.18)
  return
 }
 const host=new T.Group()
 host.name='The Road-Crew Glass Bottle Organ'
 host.position.set(m.x,m.y,m.z);host.rotation.y=m.a
 kit.root.add(host)

 const disposables=[]
 const stone=[],bark=[],end=[],wood=[]
 // Twin coursed Shield granite cairn bases holding upright white-pine frame posts & heavy crossbar
 for(const sx of [-1.45,1.45]){
  makeBox(stone,.76,.74,.76,sx,-.06,0,0xb9aca1)
  addPineLog(bark,end,{len:2.15,r0:.10,r1:.09,x:sx,y:1.68,z:0,seed:101+sx})
 }
 addPineLog(bark,end,{len:3.45,r0:.09,r1:.09,x:0,y:2.68,z:0,rz:PI/2,seed:105})

 // 9 graduated green, amber, and cobalt glass bottles suspended on twine (sway & chime on doing!)
 const bottlesGrp=new T.Group()
 bottlesGrp.position.set(0,2.62,0)
 host.add(bottlesGrp)
 const glassCols=[0x2c8a4c,0xc88424,0x285ea8]
 for(let i=0;i<9;i++){
  const bx=(i-4)*.28
  const drop=.44+i*.065
  addPart(wood,beamGeo([bx,0,0],[bx,-drop,0],.008),0xd2c09a)
  const gMat=new T.MeshStandardMaterial({
   color:glassCols[i%3],roughness:.12,metalness:.08,transparent:true,opacity:.78,name:'bottle-organ-glass'
  })
  const bGeo=new T.CylinderGeometry(.065,.075,.34,10)
  const bMesh=new T.Mesh(bGeo,gMat)
  bMesh.position.set(bx,-drop-.20,0)
  const nGeo=new T.CylinderGeometry(.024,.045,.12,8)
  const nMesh=new T.Mesh(nGeo,gMat)
  nMesh.position.set(bx,-drop-.02,0)
  bottlesGrp.add(bMesh,nMesh)
  disposables.push(gMat,bGeo,nGeo)
 }
 // Tethered wooden striking mallet hanging beside the right post
 addPart(wood,beamGeo([1.32,1.95,.12],[1.06,1.42,.18],.01),0xd2c09a)
 makeCyl(wood,.02,.02,.42,1.06,1.18,.18,0x8a643c,8,0,.4)
 makeCyl(wood,.055,.055,.14,.92,1.38,.18,0x6e4a28,10,PI/2)

 addBatch(host,stone,graniteMasonry({vertexColors:true}),disposables,true,true)
 flushPine(host,bark,end,disposables)
 addBatch(host,wood,sharedTimberMaterial(),disposables,true,true)

 let kick=0,last=0
 chainTurn(kit,({g,state})=>{
  const t=g?.w?.time||0
  const c=Number(state?.state?.['hwy654-bottle-organ.play']||0)
  if(c!==last){last=c;kick=1}
  kick*=0.98
  bottlesGrp.rotation.x=sin(t*7.2)*(.025+kick*.28)
 })
 onKitClose(kit,()=>{host.removeFromParent();for(const d of disposables)d.dispose()})
}

// 9. THE RETIRED WHEELBARROW & GRANITE CAIRN (Hwy 654 km 8.4, 31431, 15561)
export function wheelbarrowGraniteCairn(m,far,kit){
 if(far||!kit){
  m.box('granite',0xb9aca1,0,.35,0,2.2,.7,2.2)
  m.box('plain',0x8a4824,0,1.2,0,1.1,1.1,.8)
  return
 }
 const host=new T.Group()
 host.name='The Retired Wheelbarrow & Granite Cairn'
 host.position.set(m.x,m.y,m.z);host.rotation.y=m.a
 kit.root.add(host)

 const disposables=[]
 const stone=[],wood=[],paint=[],metal=[]
 // Circular collar of Shield granite slabs framing the retired road-crew barrow
 for(let k=0;k<8;k++){
  const a=k*PI/4
  makeBox(stone,.86,.52,.36,cos(a)*1.02,-.04,sin(a)*1.02,k%2?0xb9aca1:0xc4b7ac,-a+PI/2)
 }
 // Ancient wooden barrow tipped upright in the granite collar, overflowing with goldenrod blooms!
 makeBox(wood,1.08,.56,.78,0,.44,0,0x785638,.22,.28,0) // wooden tray
 for(const sz of [-.34,.34])addPart(wood,beamGeo([-.35,.62,sz],[-1.45,.18,sz*1.15],.04),0x6c4c30) // handles
 // Wild goldenrod & purple asters spilling out of the retired wheelbarrow!
 for(let k=0;k<12;k++){
  const a=k*.52,r=.12+(k%3)*.14
  makeCyl(paint,.04,.09,.44,cos(a)*r,.92,sin(a)*r,k%3?0xdcb228:0x7c58a4,6,(k%2?.2:-.2))
 }
 // Animated squeaky spoked iron wheel perched up in the air at the front of the tipped barrow!
 const whGrp=new T.Group()
 whGrp.position.set(.82,1.12,.04)
 host.add(whGrp)
 {
  const wm=[]
  makeCyl(wm,.06,.06,.18,0,-.09,0,0x252c34,8,PI/2)
  for(let k=0;k<6;k++){
   const a=k*PI/3,a2=(k+1)*PI/3
   addPart(wm,beamGeo([0,0,0],[cos(a)*.34,sin(a)*.34,0],.014),0x303842)
   addPart(wm,beamGeo([cos(a)*.34,sin(a)*.34,0],[cos(a2)*.34,sin(a2)*.34,0],.024),0x252c34)
  }
  addBatch(whGrp,wm,sharedMetalMaterial(),disposables,true,true)
 }
 // Brass surveyor's transit tripod standing beside a cracked granite millstone bench!
 for(const a of [0,2.1,4.2])addPart(wood,beamGeo([1.65+cos(a)*.42,0,.55+sin(a)*.42],[1.65,1.42,.55],.022),0x8c6842)
 makeCyl(metal,.09,.09,.12,1.65,1.42,.55,0xd8ae44,10)
 makeCyl(metal,.045,.045,.42,1.65,1.52,.55,0xd8ae44,10,PI/2)
 makeCyl(stone,.62,.62,.24,-1.65,.12,.68,0xb8aba0,14) // cracked millstone seat

 addBatch(host,stone,graniteMasonry({vertexColors:true}),disposables,true,true)
 addBatch(host,wood,sharedTimberMaterial(),disposables,true,true)
 addBatch(host,paint,sharedPaintedWoodMaterial(),disposables,true,true)
 addBatch(host,metal,sharedMetalMaterial(),disposables,true,true)

 let spin=0,last=0
 chainTurn(kit,({state})=>{
  const c=Number(state?.state?.['hwy654-wheelbarrow-planter.spin']||0)
  if(c!==last){last=c;spin=1}
  spin*=0.98
  whGrp.rotation.z-=spin*.34+.004
 })
 onKitClose(kit,()=>{host.removeFromParent();for(const d of disposables)d.dispose()})
}

// 10. THE COPPER FOG-HORN TURNOUT (Hwy 654 km 9.6, 30812, 16351 - approaching the 56 m Hwy 654 bridge & Hwy 534!)
export function copperFoghornTripod(m,far,kit){
 if(far||!kit){
  m.box('plain',0x644a32,0,1.5,0,1.4,3.4,1.4)
  m.box('brass',0xd4aa42,0,2.5,0,.7,.7,1.4)
  return
 }
 const host=new T.Group()
 host.name='The Copper Fog-Horn Turnout'
 host.position.set(m.x,m.y,m.z);host.rotation.y=m.a
 kit.root.add(host)

 const disposables=[]
 const bark=[],end=[],wood=[],paint=[],metal=[]
 // Tall 3.5 m peeled cedar tripod lashed with iron collar + wooden deck platform!
 for(const a of [.4,2.5,4.6]){
  addPart(wood,beamGeo([cos(a)*1.18,0,sin(a)*1.18],[cos(a)*.18,3.65,sin(a)*.18],.095),0x6c5036)
 }
 makeBox(wood,1.25,.12,1.25,0,1.58,0,0x7c5c3e) // bellows deck
 addPineStump(bark,end,{h:.45,rTop:.24,rBot:.32,x:0,y:0,z:.92,seed:121}) // stepping stump

 // Coiled brass hand-bellows foghorn aimed boldly up the valley!
 makeBox(paint,.72,.26,.54,0,1.72,-.08,0x7a241c) // leather bellows accordion
 makeBox(wood,.78,.08,.58,0,1.98,-.08,0x5a3e26) // bellows top board
 makeCyl(metal,.09,.44,1.35,0,2.24,.45,0xd8ae44,16,PI/2) // massive flared brass foghorn bell!
 makeCyl(metal,.12,.12,.38,0,2.04,-.12,0xc89a36,12) // brass intake pipe

 // Animated pump handle & fluttering red canvas windsock mast on top!
 const handleGrp=new T.Group()
 handleGrp.position.set(.42,1.94,-.08)
 host.add(handleGrp)
 {
  const hw=[]
  makeBox(hw,.95,.07,.07,.45,0,0,0x8c643c)
  addBatch(handleGrp,hw,sharedTimberMaterial(),disposables,true,true)
 }
 makeCyl(metal,.03,.035,1.25,0,3.55,0,0x252c34,8)
 const sockGrp=new T.Group()
 sockGrp.position.set(0,4.68,0)
 host.add(sockGrp)
 {
  const sp=[]
  makeCyl(sp,.16,.07,.95,.48,0,0,0xc82c22,10,0,-PI/2)
  makeCyl(sp,.13,.11,.24,.38,0,0,0xf6efe0,10,0,-PI/2)
  addBatch(sockGrp,sp,sharedPaintedWoodMaterial(),disposables,true,false)
 }

 flushPine(host,bark,end,disposables)
 addBatch(host,wood,sharedTimberMaterial(),disposables,true,true)
 addBatch(host,paint,sharedPaintedWoodMaterial(),disposables,true,true)
 addBatch(host,metal,sharedMetalMaterial(),disposables,true,true)

 let kick=0,last=0
 chainTurn(kit,({g,state})=>{
  const t=g?.w?.time||0
  const c=Number(state?.state?.['hwy654-copper-horn-post.blow']||0)
  if(c!==last){last=c;kick=1}
  kick*=0.97
  handleGrp.rotation.z=sin(t*10)*kick*.42
  sockGrp.rotation.y=sin(t*1.4)*.24+kick*.5
  sockGrp.rotation.z=sin(t*4.5)*.08
 })
 onKitClose(kit,()=>{host.removeFromParent();for(const d of disposables)d.dispose()})
}
