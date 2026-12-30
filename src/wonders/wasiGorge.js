// Wasi Crossing custom WebGPU landmarks:
// 1. wasi-mill-gorge: craggy Canadian Shield granite waterfall cliff & boulder-lined
//    gorge, mossy timber headrace flume feeding a turning 3.4 m oak waterwheel right
//    beside the saw mill, dark rushing whitewater stream, and timber king-post gorge
//    bridge in clear sight from the village yard.
// 2. wasi-weigh-wagon: timber-and-iron freight weighbridge with brass steelyard post
//    and an unhitched loaded hay-and-oat freight wagon resting its shafts on a timber
//    weigh-jack while Orville, Hilaire Mercier and Marcel Brisson argue beside it.
import * as T from 'three'
import {
 addPart,mergeParts,beamGeo,onKitClose,
 sharedTimberMaterial,sharedPaintedWoodMaterial,sharedMetalMaterial
} from './stopArt.js'

const {PI,sin,cos,abs,min,max}=Math

let _waterTex=null,_foamTex=null,_graniteTex=null,_hayTex=null

function hash2(x,y){
 const n=sin(x*127.1+y*311.7)*43758.5453
 return n-Math.floor(n)
}

// Deep northern Shield river slate-teal with fine streaky whitewater rapids
function getRushWaterTexture(){
 if(_waterTex)return _waterTex
 const W=256,H=512
 const c=document.createElement('canvas');c.width=W;c.height=H
 const g=c.getContext('2d')
 const grad=g.createLinearGradient(0,0,W,0)
 grad.addColorStop(0,'#1c343c')
 grad.addColorStop(0.22,'#244650')
 grad.addColorStop(0.50,'#2e5865')
 grad.addColorStop(0.78,'#23444e')
 grad.addColorStop(1,'#1a3139')
 g.fillStyle=grad;g.fillRect(0,0,W,H)
 for(let i=0;i<220;i++){
  const x=hash2(i,1)*W,y=hash2(i,2)*H
  const w=1.8+hash2(i,3)*6.5,h=24+hash2(i,4)*92
  const foam=hash2(i,5)
  if(foam>.68)g.fillStyle=`rgba(225,240,245,${0.26+hash2(i,6)*0.40})`
  else if(foam>.36)g.fillStyle=`rgba(116,162,176,${0.22+hash2(i,6)*0.24})`
  else g.fillStyle='rgba(16,34,40,0.34)'
  for(const oy of [y,y-H]){
   if(oy+h<0||oy>H)continue
   g.beginPath();g.ellipse(x,oy+h*.5,w*.5,h*.5,0,0,PI*2);g.fill()
  }
 }
 _waterTex=new T.CanvasTexture(c)
 _waterTex.wrapS=_waterTex.wrapT=T.RepeatWrapping
 _waterTex.colorSpace=T.SRGBColorSpace
 _waterTex.repeat.set(1.1,2.6)
 return _waterTex
}

// Frothy falling cascade water for the granite falls and flume spill
function getCascadeFoamTexture(){
 if(_foamTex)return _foamTex
 const W=256,H=256
 const c=document.createElement('canvas');c.width=W;c.height=H
 const g=c.getContext('2d')
 g.fillStyle='#5c8591';g.fillRect(0,0,W,H)
 for(let i=0;i<260;i++){
  const x=hash2(i,11)*W,y=hash2(i,12)*H
  const rw=3+hash2(i,13)*11,rh=24+hash2(i,14)*84
  g.fillStyle=i%3===0?'rgba(242,249,252,0.78)':'rgba(194,220,230,0.52)'
  for(const oy of [y,y-H]){
   if(oy+rh<0||oy>H)continue
   g.beginPath();g.ellipse(x,oy+rh*.5,rw*.5,rh*.5,0,0,PI*2);g.fill()
  }
 }
 _foamTex=new T.CanvasTexture(c)
 _foamTex.wrapS=_foamTex.wrapT=T.RepeatWrapping
 _foamTex.colorSpace=T.SRGBColorSpace
 _foamTex.repeat.set(1.3,1.8)
 return _foamTex
}

// Organic mottled Canadian Shield pink-grey granite gneiss with lichen & fissures
function getGraniteTexture(){
 if(_graniteTex)return _graniteTex
 const S=256
 const c=document.createElement('canvas');c.width=S;c.height=S
 const g=c.getContext('2d')
 g.fillStyle='#b3aaa0';g.fillRect(0,0,S,S)
 for(let i=0;i<420;i++){
  const x=hash2(i,21)*S,y=hash2(i,22)*S
  const rx=4+hash2(i,23)*18,ry=3+hash2(i,24)*10
  const k=hash2(i,25)
  g.fillStyle=k<.32?'rgba(182,163,150,0.48)':k<.64?'rgba(138,136,132,0.46)':k<.84?'rgba(98,104,88,0.34)':'rgba(208,202,194,0.36)'
  g.beginPath();g.ellipse(x,y,rx,ry,hash2(i,26)*PI,0,PI*2);g.fill()
 }
 for(let i=0;i<26;i++){
  g.strokeStyle='rgba(74,69,64,0.36)';g.lineWidth=1.2+hash2(i,27)
  const y=hash2(i,29)*S
  g.beginPath();g.moveTo(0,y);g.quadraticCurveTo(S*.5,y+(hash2(i,30)-.5)*24,S,y+(hash2(i,31)-.5)*18);g.stroke()
 }
 _graniteTex=new T.CanvasTexture(c)
 _graniteTex.wrapS=_graniteTex.wrapT=T.RepeatWrapping
 _graniteTex.colorSpace=T.SRGBColorSpace
 _graniteTex.repeat.set(2,2)
 return _graniteTex
}

// Fibrous dried straw-hay texture (natural muted golden-tan, never bright yellow!)
function getHayTexture(){
 if(_hayTex)return _hayTex
 const S=256
 const c=document.createElement('canvas');c.width=S;c.height=S
 const g=c.getContext('2d')
 g.fillStyle='#9f864d';g.fillRect(0,0,S,S)
 for(let i=0;i<2000;i++){
  const x=hash2(i,41)*S,y=hash2(i,42)*S
  const len=8+hash2(i,43)*24,ang=(hash2(i,44)-.5)*.65
  const pick=hash2(i,45)
  g.strokeStyle=pick<.40?'#bfa566':pick<.76?'#917740':'#705a2d'
  g.lineWidth=1.1+hash2(i,46)*1.1
  g.beginPath();g.moveTo(x,y);g.lineTo(x+cos(ang)*len,y+sin(ang)*len);g.stroke()
 }
 _hayTex=new T.CanvasTexture(c)
 _hayTex.wrapS=_hayTex.wrapT=T.RepeatWrapping
 _hayTex.colorSpace=T.SRGBColorSpace
 _hayTex.repeat.set(2,2)
 return _hayTex
}

function chainTurn(kit,fn){
 const prev=kit.turn
 kit.turn=ctx=>{
  if(prev)prev(ctx)
  fn(ctx)
 }
}

// 1. Wasi Mill Gorge:
//    Local z = -9.5..-5.0 (west/forest side behind mill): craggy 2.4 m granite waterfall cliff
//    Local z = -5.0..-0.2 (beside mill north gable): mossy timber flume & 3.4 m overshot waterwheel
//    Local z = +3.6 (yard side): timber king-post gorge bridge clearly visible from the yard
//    Local z = +6.5..+9.5: rushing stream narrows between mossy boulders & ferns into a rocky outflow
export function wasiMillGorge(kit,pr){
 const baseY=kit.ground?kit.ground(pr.x,pr.z):0
 const host=new T.Group()
 host.name='Wasi Mill Gorge'
 host.position.set(pr.x,baseY,pr.z)
 host.rotation.y=pr.a||0
 kit.root.add(host)

 const disposables=[]
 const timberMat=sharedTimberMaterial({roughness:.84,name:'wasi-gorge-timber'})
 const metalMat=sharedMetalMaterial({metalness:.68,roughness:.40,name:'wasi-gorge-iron'})
 const rockMat=new T.MeshStandardMaterial({
  map:getGraniteTexture(),vertexColors:true,roughness:.92,metalness:.02,name:'wasi-gorge-rock'
 })
 const mossMat=new T.MeshStandardMaterial({
  vertexColors:true,roughness:.92,metalness:0,name:'wasi-gorge-foliage'
 })
 const waterTex=getRushWaterTexture().clone()
 waterTex.needsUpdate=true
 const waterMat=new T.MeshStandardMaterial({
  map:waterTex,roughness:.24,metalness:.14,transparent:true,opacity:.94,name:'wasi-gorge-water'
 })
 const foamTex=getCascadeFoamTexture().clone()
 foamTex.needsUpdate=true
 const foamMat=new T.MeshStandardMaterial({
  map:foamTex,roughness:.36,metalness:.04,transparent:true,opacity:.92,side:T.DoubleSide,name:'wasi-gorge-foam'
 })
 const sprayMat=new T.MeshStandardMaterial({
  color:0xe8f3f7,roughness:.78,metalness:0,transparent:true,opacity:.72,name:'wasi-gorge-spray'
 })
 disposables.push(rockMat,mossMat,waterTex,waterMat,foamTex,foamMat,sprayMat)

 const rockParts=[],woodParts=[],ironParts=[],fernParts=[]

 // Organic craggy Canadian Shield boulder / outcrop helper (never boxy rectangles!)
 const addBoulder=(x,y,z,rx,ry,rz,rotY,col,flatTop=.72)=>{
  const g=new T.DodecahedronGeometry(1,1)
  const p=g.attributes.position
  for(let i=0;i<p.count;i++){
   let vx=p.getX(i),vy=p.getY(i),vz=p.getZ(i)
   const n=1+.18*sin(vx*4.2+x*1.7+vz*3.1)+.14*cos(vy*5.1-z*1.3+vx*2.7)
   if(vy>.25)vy=.25+(vy-.25)*flatTop
   p.setXYZ(i,vx*rx*n,vy*ry*n,vz*rz*n)
  }
  g.rotateY(rotY)
  g.translate(x,y,z)
  g.computeVertexNormals()
  addPart(rockParts,g,col)
 }

 // Riverside mossy fern/alder tuft tucked into granite cracks
 const addTuft=(x,y,z,sc,col)=>{
  for(let i=0;i<5;i++){
   const a=i*1.25+x*.7
   const g=new T.ConeGeometry(.24*sc,.55*sc,5)
   g.rotateZ(.52+(i%2)*.18)
   g.rotateY(a)
   g.translate(x+cos(a)*.12*sc,y+.18*sc,z+sin(a)*.12*sc)
   addPart(fernParts,g,col)
  }
 }

 // A. Craggy 2.4 m granite waterfall cliff & gorge headwall (west/back end, z = -10.2 .. -5.6)
 const cliffBoulders=[
  // Upper cliff crest flanking the foaming falls
  [-2.8,1.55,-8.6,2.1,1.75,1.8,.3,0xc8beb2,.65],
  [2.7,1.65,-8.5,2.2,1.85,1.9,-.4,0xc2b8ac,.65],
  [-4.1,1.25,-7.1,1.8,1.45,1.7,.6,0xbcb4aa,.70],
  [4.0,1.35,-7.0,1.9,1.55,1.8,-.5,0xc6bcb0,.70],
  [0.0,1.85,-9.8,3.6,1.65,1.6,.1,0xb7afa5,.55],
  // Wet dark stepped waterfall lip boulders right in the plunging cascade
  [-1.3,1.25,-7.2,1.25,.85,1.05,.2,0x8f8a83,.60],
  [1.2,1.32,-7.1,1.30,.90,1.10,-.3,0x959088,.60],
  [-.2,.82,-6.1,1.65,.62,.95,.1,0x86837c,.55],
  [-1.6,.35,-5.1,1.10,.48,.95,.4,0x8d8982,.65],
  [1.5,.38,-5.0,1.15,.50,.90,-.4,0x928d85,.65]
 ]
 for(const b of cliffBoulders)addBoulder(...b)

 // B. Natural boulder-lined gorge banks on both sides (z = -5.5 .. +9.2), hiding every water edge!
 const bankBoulders=[
  // Mill side (x < 0, tucked neatly along mill wall & under bridge abutment)
  [-3.2,.42,-4.2,1.45,.85,1.55,.2,0xc0b7ab,.65],
  [-3.1,.32,-2.2,1.35,.72,1.45,-.3,0xb9b0a4,.68],
  [-3.3,.26,-.2,1.40,.65,1.40,.4,0xc2b9ad,.65],
  [-3.2,.24,1.8,1.35,.60,1.45,-.2,0xbab2a7,.68],
  [-3.5,.22,5.6,1.50,.62,1.50,.5,0xc4bbb0,.65],
  [-2.8,.18,7.3,1.35,.55,1.35,-.3,0xb5aea4,.68],
  [-1.9,.15,8.6,1.20,.48,1.15,.6,0xa8a399,.70],
  // Yard side (x > 0, kept low & natural so the gorge & waterfall stay wide open from the yard!)
  [3.2,.55,-4.4,1.55,.92,1.60,-.3,0xc5bcb0,.65],
  [3.1,.40,-2.3,1.45,.75,1.50,.2,0xbcb3a7,.68],
  [3.2,.28,-.1,1.40,.62,1.45,-.4,0xc0b7ac,.68],
  [3.1,.24,1.9,1.35,.58,1.40,.3,0xb8b0a5,.68],
  [3.4,.22,5.7,1.45,.58,1.50,-.2,0xc2b9ae,.65],
  [2.6,.18,7.4,1.35,.52,1.35,.4,0xb4ada3,.68],
  [1.7,.15,8.7,1.20,.46,1.15,-.5,0xa7a198,.70],
  // Rocky boulder weir / culvert closure at the yard end (z = +9.4) so the stream disappears naturally under stones
  [0.0,.28,9.6,2.15,.55,1.25,.1,0xb0a99f,.60],
  [-.9,.12,9.0,.95,.36,.90,.5,0x8d8981,.65],
  [.9,.12,9.1,.95,.36,.85,-.4,0x908c84,.65],
  // Wet dark mid-stream cobbles & stepping rocks
  [.9,.08,-1.8,.78,.30,.72,.6,0x85827b,.60],
  [-.7,.06,1.2,.72,.28,.68,-.5,0x8a867e,.60],
  [.6,.06,6.4,.75,.28,.70,.3,0x86827b,.60]
 ]
 for(const b of bankBoulders)addBoulder(...b)

 // Mossy fern clusters in crevices along the granite gorge
 const tufts=[
  [-3.8,1.6,-8.2,1.2,0x436034],[3.7,1.7,-8.1,1.15,0x4b6939],
  [-3.6,.72,-3.8,1.0,0x3f5b31],[3.6,.82,-4.0,1.05,0x486637],
  [3.4,.54,0.8,.95,0x456335],[-3.4,.52,6.2,.95,0x415d32],
  [3.2,.50,6.6,.90,0x4a6838],[-1.8,.42,9.2,1.05,0x3e5a30],
  [1.9,.42,9.1,1.0,0x466436],[0.1,.52,9.9,1.1,0x425e33]
 ]
 // mossy boulders frame the banks naturally without blocky cone tufts

 // C. Running water: high rock-shelf pool, dramatic 2.2 m foaming waterfall drop, and tapered rushing gorge stream
 const upperPool=new T.PlaneGeometry(3.8,2.6,6,4)
 upperPool.rotateX(-PI/2)
 const upMesh=new T.Mesh(upperPool,waterMat)
 upMesh.position.set(0,2.15,-8.5)
 host.add(upMesh)

 // Dramatic curved foaming waterfall plunging from y = 2.15 (z = -7.3) down to y = 0.14 (z = -4.6)
 const fallGeo=new T.PlaneGeometry(3.6,3.8,10,14)
 const fp=fallGeo.attributes.position
 for(let i=0;i<fp.count;i++){
  const u=fp.getX(i),v=fp.getY(i)
  const t=(1.9-v)/3.8 // 0 at crest -> 1 at plunge pool
  const z=-7.3+t*2.85
  const y=2.16-Math.pow(t,.76)*2.04+.06*sin(t*PI*4)+.04*sin(u*2.8)
  fp.setXYZ(i,u*(.88+.16*t),y,z)
 }
 fallGeo.computeVertexNormals()
 const fallMesh=new T.Mesh(fallGeo,foamMat)
 host.add(fallMesh)

 // Tapered organic gorge stream (narrowing naturally at z = +9.2 under the mossy culvert rocks - NEVER a flat square!)
 const streamGeo=new T.PlaneGeometry(4.6,14.6,10,18)
 streamGeo.rotateX(-PI/2)
 const sp=streamGeo.attributes.position
 for(let i=0;i<sp.count;i++){
  const ux=sp.getX(i),uz=sp.getZ(i) // uz: -7.3 .. +7.3
  const z=uz+2.0 // world local z: -5.3 .. +9.3
  const t=(z+5.3)/14.6
  const taper=t>.75?max(.32,1-(t-.75)*2.4):1
  const meander=sin(t*PI*2.2)*.26
  const ripple=.02*sin(ux*3.2+z*2.1)
  sp.setXYZ(i,ux*taper+meander,.12+ripple,z)
 }
 streamGeo.computeVertexNormals()
 const streamMesh=new T.Mesh(streamGeo,waterMat)
 streamMesh.receiveShadow=true
 host.add(streamMesh)
 disposables.push(upperPool,fallGeo,streamGeo)

 // Billowing plunge-pool foam cushions at the foot of the waterfall & under the waterwheel
 const foamPuffs=[]
 for(let i=0;i<12;i++){
  const g=new T.DodecahedronGeometry(.28+(i%3)*.12,1)
  g.scale(1.45,.34,1.15)
  const m=new T.Mesh(g,sprayMat)
  const isWheel=i>=7
  const px=isWheel?-1.45+(i-7)*.22:-1.4+(i)*.46
  const pz=isWheel?-.65+(i%2)*.35:-4.55-((i*5)%4)*.24
  m.position.set(px,.18+(i%2)*.04,pz)
  host.add(m)
  foamPuffs.push({m,baseY:m.position.y,phase:i*.85})
  disposables.push(g)
 }

 // D. Mossy Timber Headrace Flume tapping the waterfall cliff (z = -7.8) straight onto the overshot wheel (z = -1.2)!
 const flumeFloor=new T.BoxGeometry(1.14,.12,6.8)
 flumeFloor.translate(-1.55,2.62,-4.4)
 addPart(woodParts,flumeFloor,0x6e5740)
 for(const fx of [-2.10,-1.00]){
  const wall=new T.BoxGeometry(.10,.44,6.8)
  wall.translate(fx,2.84,-4.4)
  addPart(woodParts,wall,0x7d644a)
 }
 for(const fz of [-6.4,-4.0,-1.8]){
  for(const fx of [-2.00,-1.10]){
   const post=new T.BoxGeometry(.16,2.72,.16)
   post.translate(fx,1.28,fz)
   addPart(woodParts,post,0x5f4c39)
  }
  const cap=new T.BoxGeometry(1.34,.14,.18)
  cap.translate(-1.55,2.54,fz)
  addPart(woodParts,cap,0x6b5540)
  const br=beamGeo([-2.00,.50,fz],[-1.10,2.45,fz],.06,.06,5)
  if(br)addPart(woodParts,br,0x594736)
 }
 const flumeWater=new T.PlaneGeometry(.94,6.6)
 flumeWater.rotateX(-PI/2)
 const fwMesh=new T.Mesh(flumeWater,foamMat)
 fwMesh.position.set(-1.55,2.82,-4.4)
 host.add(fwMesh)
 // Pouring whitewater sheet spilling off the front end of the flume onto the turning wheel buckets
 const spoutGeo=new T.PlaneGeometry(.82,2.15)
 spoutGeo.rotateX(.34)
 const spoutMesh=new T.Mesh(spoutGeo,foamMat)
 spoutMesh.position.set(-1.55,1.82,-.72)
 host.add(spoutMesh)
 disposables.push(flumeWater,spoutGeo)

 // E. Turning 3.4 m Timber & Iron Overshot Waterwheel right beside Wasi Flume & Saw Mill!
 const wheelGroup=new T.Group()
 wheelGroup.position.set(-1.68,1.72,-.25)
 host.add(wheelGroup)
 const wWood=[],wIron=[]
 const R=1.60,W=.90
 for(const fx of [-W*.46,W*.46]){
  const rim=new T.TorusGeometry(R,.11,7,22)
  rim.rotateY(PI/2);rim.translate(fx,0,0)
  addPart(wWood,rim,0x6e543b)
  const band=new T.TorusGeometry(R+.09,.028,6,22)
  band.rotateY(PI/2);band.translate(fx,0,0)
  addPart(wIron,band,0x3a3f45)
 }
 for(let i=0;i<8;i++){
  const a=i*PI/4
  for(const fx of [-W*.42,W*.42]){
   const sp=beamGeo([fx,0,0],[fx,cos(a)*R,sin(a)*R],.065,.055,6)
   if(sp)addPart(wWood,sp,0x7e6246)
  }
 }
 for(let i=0;i<16;i++){
  const a=i*PI/8
  const pad=new T.BoxGeometry(W,.28,.065)
  pad.rotateX(a-.28)
  pad.translate(0,cos(a)*(R-.05),sin(a)*(R-.05))
  addPart(wWood,pad,0x5a4632)
 }
 const axle=new T.CylinderGeometry(.14,.14,3.1,10)
 axle.rotateZ(PI/2);axle.translate(-1.05,0,0)
 addPart(wIron,axle,0x353a3f)
 const wWoodGeo=mergeParts(wWood),wIronGeo=mergeParts(wIron)
 disposables.push(wWoodGeo,wIronGeo)
 const wwMesh=new T.Mesh(wWoodGeo,timberMat),wiMesh=new T.Mesh(wIronGeo,metalMat)
 wwMesh.castShadow=wwMesh.receiveShadow=true
 wheelGroup.add(wwMesh,wiMesh)

 // Stacked stone wheel-axle pier
 const pier=new T.BoxGeometry(.68,1.88,.88)
 pier.translate(-.85,.88,-.25)
 addPart(rockParts,pier,0xb5ada3)

 // F. Timber King-Post Gorge Bridge spanning the rushing stream cleanly on stone abutments (z = +3.8)
 const bz=3.8,by=1.02,span=7.0,bw=2.85
 for(const sx of [-3.55,3.55]){
  const ab=new T.BoxGeometry(1.15,1.45,bw+.45)
  ab.translate(sx,.36,bz)
  addPart(rockParts,ab,0xb2aaa0)
  addBoulder(sx*1.06,.30,bz+1.45,.85,.55,.85,sx>0?.3:-.3,0xb9b0a6,.6)
  addBoulder(sx*1.06,.30,bz-1.45,.85,.55,.85,sx>0?-.2:.2,0xb3aba1,.6)
 }
 for(const dz of [-1.12,0,1.12]){
  const str=new T.BoxGeometry(span+.3,.22,.18)
  str.translate(0,by-.11,bz+dz)
  addPart(woodParts,str,0x6a533e)
 }
 for(let i=0;i<20;i++){
  const px=-span*.48+(i+.5)*(span*.96/20)
  const plank=new T.BoxGeometry(.33,.08,bw)
  plank.translate(px,by+.03,bz)
  addPart(woodParts,plank,i%2?0x8c7458:0x7e674d)
 }
 // Grounded sloping timber approach ramps sloping cleanly DOWN (-sx) from deck (by) to dirt!
 for(const sx of [-1,1]){
  const rampLen=2.4
  const ramp=new T.BoxGeometry(rampLen,.12,bw-.08)
  ramp.rotateZ(-sx*.40)
  ramp.translate(sx*(span*.5+rampLen*.46),by-.44,bz)
  addPart(woodParts,ramp,0x7c654d)
 }
 for(const sz of [-bw*.48,bw*.48]){
  const z=bz+sz
  for(const px of [-3.35,3.35]){
   const p=new T.BoxGeometry(.17,1.18,.17)
   p.translate(px,by+.58,z)
   addPart(woodParts,p,0x644f3b)
  }
  const king=new T.BoxGeometry(.19,2.10,.19)
  king.translate(0,by+1.05,z)
  addPart(woodParts,king,0x604c38)
  const d1=beamGeo([-3.35,by+.14,z],[0,by+2.04,z],.085,.085,6)
  const d2=beamGeo([3.35,by+.14,z],[0,by+2.04,z],.085,.085,6)
  if(d1)addPart(woodParts,d1,0x745c44)
  if(d2)addPart(woodParts,d2,0x745c44)
  const topR=new T.BoxGeometry(span-.4,.10,.11)
  topR.translate(0,by+1.04,z)
  addPart(woodParts,topR,0x80684e)
  const midR=new T.BoxGeometry(span-.4,.08,.09)
  midR.translate(0,by+.56,z)
  addPart(woodParts,midR,0x725b44)
  const rod=new T.CylinderGeometry(.022,.022,2.00,6)
  rod.translate(0,by+.98,z)
  addPart(ironParts,rod,0x353a40)
 }

 const rockGeo=mergeParts(rockParts),woodGeo=mergeParts(woodParts),ironGeo=mergeParts(ironParts)
 disposables.push(rockGeo,woodGeo,ironGeo)
 const rM=new T.Mesh(rockGeo,rockMat),wM=new T.Mesh(woodGeo,timberMat),iM=new T.Mesh(ironGeo,metalMat)
 rM.castShadow=rM.receiveShadow=wM.castShadow=wM.receiveShadow=iM.castShadow=true
 host.add(rM,wM,iM)

 onKitClose(kit,()=>{
  host.removeFromParent()
  for(const d of disposables)d.dispose()
 })

 let lastT=null
 chainTurn(kit,({g})=>{
  const t=g?.w?.time||0
  const dt=lastT==null?0.016:min(.1,max(0,abs(t-lastT)))
  lastT=t
  waterTex.offset.y=(waterTex.offset.y+dt*.95)%1
  foamTex.offset.y=(foamTex.offset.y-dt*1.90)%1
  wheelGroup.rotation.x=t*.72
  for(const p of foamPuffs){
   const b=sin(t*3.8+p.phase)
   p.m.position.y=p.baseY+b*.04
   const sc=.92+.14*abs(b)
   p.m.scale.set(sc,sc,sc)
  }
 })
}

// 2. Wasi Freight Weighbridge + Unhitched Loaded Hay-and-Oats Freight Wagon
//    (Real animated horse teams stand right beside it in the yard!)
export function wasiWeighWagon(kit,pr){
 const baseY=kit.ground?kit.ground(pr.x,pr.z):0
 const host=new T.Group()
 host.name='Wasi Weighbridge Wagon'
 host.position.set(pr.x,baseY,pr.z)
 host.rotation.y=pr.a||0
 kit.root.add(host)

 const disposables=[]
 const timberMat=sharedTimberMaterial({roughness:.82,name:'wasi-weigh-timber'})
 const paintMat=sharedPaintedWoodMaterial({roughness:.76,name:'wasi-weigh-paint'})
 const metalMat=sharedMetalMaterial({metalness:.72,roughness:.36,name:'wasi-weigh-metal'})
 const hayMat=new T.MeshStandardMaterial({
  map:getHayTexture(),vertexColors:true,roughness:.96,metalness:0,name:'wasi-weigh-hay'
 })
 disposables.push(hayMat)

 const wood=[],paint=[],metal=[],hay=[]

 // A. Flush timber-plank platform weighbridge (2.65 m x 5.1 m) + iron rim frame
 const plat=new T.BoxGeometry(2.65,.11,5.1)
 plat.translate(0,.055,0)
 addPart(wood,plat,0x6e5943)
 for(let i=-5;i<=5;i++){
  const seam=new T.BoxGeometry(2.58,.015,.03)
  seam.translate(0,.112,i*.44)
  addPart(metal,seam,0x34383d)
 }
 for(const fx of [-1.36,1.36]){
  const rail=new T.BoxGeometry(.09,.13,5.2)
  rail.translate(fx,.065,0)
  addPart(metal,rail,0x3b4046)
 }
 // Cast-iron & brass steelyard weigh-post right beside the platform
 const postBase=new T.BoxGeometry(.52,.22,.52)
 postBase.translate(-1.78,.11,-.5)
 addPart(metal,postBase,0x373c42)
 const postCol=new T.CylinderGeometry(.075,.095,1.55,10)
 postCol.translate(-1.78,.92,-.5)
 addPart(metal,postCol,0x3f454c)
 const headBox=new T.BoxGeometry(.22,.26,.46)
 headBox.translate(-1.78,1.72,-.5)
 addPart(metal,headBox,0x454c54)

 const beamGrp=new T.Group()
 beamGrp.position.set(-1.78,1.74,-.5)
 host.add(beamGrp)
 const bParts=[]
 const bar=new T.BoxGeometry(.045,.045,1.18)
 bar.translate(0,0,.22)
 addPart(bParts,bar,0xd1a345)
 const poise=new T.CylinderGeometry(.065,.075,.16,10)
 poise.translate(0,-.14,.62)
 addPart(bParts,poise,0xb8862f)
 const hook=new T.CylinderGeometry(.014,.014,.14,6)
 hook.translate(0,-.05,.62)
 addPart(bParts,hook,0x4a4f56)
 const beamGeoM=mergeParts(bParts)
 disposables.push(beamGeoM)
 beamGrp.add(new T.Mesh(beamGeoM,metalMat))

 // B. Loaded northern freight wagon sitting squarely on the weighbridge (unhitched on a shaft-prop block!)
 const wz=-.30
 const addWheel=(wx,wz0,rad)=>{
  const rim=new T.TorusGeometry(rad,.045,7,18)
  rim.rotateY(PI/2);rim.translate(wx,rad+.08,wz0)
  addPart(wood,rim,0x6e4e35)
  const tire=new T.TorusGeometry(rad+.038,.018,6,18)
  tire.rotateY(PI/2);tire.translate(wx,rad+.08,wz0)
  addPart(metal,tire,0x383d42)
  const hub=new T.CylinderGeometry(.09,.09,.22,8)
  hub.rotateZ(PI/2);hub.translate(wx,rad+.08,wz0)
  addPart(metal,hub,0x444a50)
  for(let k=0;k<10;k++){
   const a=k*PI/5
   const sp=beamGeo([wx,rad+.08,wz0],[wx,rad+.08+cos(a)*rad,wz0+sin(a)*rad],.022,.018,5)
   if(sp)addPart(wood,sp,0x7e5a3d)
  }
 }
 addWheel(-.96,wz-1.15,.64);addWheel(.96,wz-1.15,.64)
 addWheel(-.96,wz+1.10,.50);addWheel(.96,wz+1.10,.50)
 for(const [az,ay] of [[wz-1.15,.72],[wz+1.10,.58]]){
  const ax=new T.BoxGeometry(2.05,.12,.12)
  ax.translate(0,ay,az)
  addPart(wood,ax,0x5a4230)
 }
 const bed=new T.BoxGeometry(1.74,.14,3.35)
 bed.translate(0,.98,wz)
 addPart(paint,bed,0x8a3a2c)
 for(const fx of [-.84,.84]){
  const side=new T.BoxGeometry(.09,.62,3.35)
  side.translate(fx,1.34,wz)
  addPart(paint,side,0x944031)
 }
 for(const fz of [wz-1.64,wz+1.64]){
  const end=new T.BoxGeometry(1.74,.62,.09)
  end.translate(0,1.34,fz)
  addPart(paint,end,0x833628)
 }
 const seat=new T.BoxGeometry(1.66,.08,.36)
 seat.translate(0,1.76,wz+1.32)
 addPart(wood,seat,0x7a5c40)
 // Unhitched team-pole & doubletree resting cleanly on a timber weigh-jack prop
 const pole=beamGeo([0,.72,wz+1.25],[0,.62,wz+3.55],.052,.040,6)
 if(pole)addPart(wood,pole,0x6e533c)
 const jack=new T.BoxGeometry(.22,.56,.22)
 jack.translate(0,.34,wz+2.95)
 addPart(wood,jack,0x5e4934)
 const dtree=new T.BoxGeometry(1.55,.08,.10)
 dtree.translate(0,.74,wz+1.75)
 addPart(wood,dtree,0x664d37)

 // Stacked fibrous straw-hay bales (rounded organic edges, muted dried-hay tones) + tied oat sacks + lashing ropes
 const addBale=(bx,by,bz0,bw,bh,bd,ry,col)=>{
  const g=new T.BoxGeometry(bw,bh,bd,4,3,4)
  const p=g.attributes.position
  for(let i=0;i<p.count;i++){
   const vx=p.getX(i),vy=p.getY(i),vz=p.getZ(i)
   const edge=1-.08*(abs(vx)/(bw*.5)*abs(vy)/(bh*.5)+abs(vz)/(bd*.5)*abs(vy)/(bh*.5))
   const n=edge+.04*sin(vx*11+vz*9+bx*4)+.03*cos(vy*13-vx*7)
   p.setXYZ(i,vx*n,vy*n,vz*n)
  }
  g.rotateY(ry)
  g.translate(bx,by,bz0)
  g.computeVertexNormals()
  addPart(hay,g,col)
  // Twine bands around each bale
  for(const tz of [-bd*.26,bd*.26]){
   const tw=new T.BoxGeometry(bw+.03,bh+.02,.025)
   tw.rotateY(ry);tw.translate(bx,by,bz0+tz)
   addPart(wood,tw,0x6a5538)
  }
 }
 addBale(-.38,1.58,wz-.82,.78,.48,.96,.04,0xbca56e)
 addBale(.40,1.58,wz-.76,.76,.48,.96,-.05,0xb39c66)
 addBale(-.36,1.58,wz+.18,.78,.48,.94,-.03,0xb7a069)
 addBale(.38,1.58,wz+.22,.76,.48,.94,.04,0xc0a871)
 addBale(-.02,2.02,wz-.42,.92,.44,1.02,.06,0xb69e68)
 // 4 tied burlap oat/flour sacks nestled beside the upper hay bale
 for(const [sx,sy,sz] of [[-.36,1.98,wz+.55],[.34,1.96,wz+.52],[.02,2.00,wz-1.18],[.46,2.02,wz-.36]]){
  const sk=new T.SphereGeometry(.26,8,6)
  sk.scale(1.12,.74,1.38)
  sk.translate(sx,sy,sz)
  addPart(hay,sk,0xc4b89c)
 }
 // Hemp lashing ropes crisscrossing the load
 for(const lz of [wz-.88,wz-.18,wz+.48]){
  const r1=beamGeo([-.84,1.62,lz],[0,2.28,lz],.016,.016,5)
  const r2=beamGeo([.84,1.62,lz],[0,2.28,lz],.016,.016,5)
  if(r1)addPart(wood,r1,0x766143)
  if(r2)addPart(wood,r2,0x766143)
 }

 const woodGeo=mergeParts(wood),paintGeo=mergeParts(paint),metalGeo=mergeParts(metal),hayGeo=mergeParts(hay)
 disposables.push(woodGeo,paintGeo,metalGeo,hayGeo)
 const wM=new T.Mesh(woodGeo,timberMat),pM=new T.Mesh(paintGeo,paintMat),mM=new T.Mesh(metalGeo,metalMat),hM=new T.Mesh(hayGeo,hayMat)
 wM.castShadow=wM.receiveShadow=pM.castShadow=mM.castShadow=hM.castShadow=true
 host.add(wM,pM,mM,hM)

 onKitClose(kit,()=>{
  host.removeFromParent()
  for(const d of disposables)d.dispose()
 })

 chainTurn(kit,({g})=>{
  const t=g?.w?.time||0
  beamGrp.rotation.x=-.08+.035*sin(t*2.1)
 })
}
