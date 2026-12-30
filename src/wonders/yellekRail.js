// Yellek Siding custom WebGPU railway landmarks (pure PBR / CanvasTexture, zero GLSL):
// 1. yellekWaterTower: 15.0 m hooped-cedar Canadian railway water tank on 12-post timber
//    trestle bents, frost-box riser, iron tension hoops, swinging counterweighted tender spout,
//    and sliding red/white water-level gauge (tall landmark visible from Highway 17).
// 2. yellekTurntable: Hand-pushed 14 m railway turntable in a raised dressed-granite retaining pit
//    with crushed-cinder floor clear of grass, steel ring rail, riveted iron plate-girder bridge,
//    oak armstrong push-bars, and a loaded Tuscan-red tie-and-iron flatcar that rotates when pushed.
// 3. yellekSidingTrack: 84 m standard-gauge steel railway siding on crushed ballast & creosote
//    ties following the 1 m LiDAR grade, planked timber station/freight platform with YELLEK
//    MILE 118 signboard, 7.4 m animated semaphore signal mast, and trackside mail-catcher crane.
import * as T from 'three'
import {
 addPart,mergeParts,beamGeo,onKitClose,
 sharedTimberMaterial,sharedPaintedWoodMaterial,sharedMetalMaterial
} from './stopArt.js'
import {rockMaterial} from '../wildRocks.js'

const {PI,sin,cos,abs,min,max,atan2}=Math

let _ballastTex=null,_signTex=null,_staveTex=null

function hash2(x,y){
 const n=sin(x*127.1+y*311.7)*43758.5453
 return n-Math.floor(n)
}

function getBallastTex(){
 if(_ballastTex)return _ballastTex
 const S=256
 const c=document.createElement('canvas');c.width=S;c.height=S
 const g=c.getContext('2d')
 g.fillStyle='#5c5a56';g.fillRect(0,0,S,S)
 for(let i=0;i<1600;i++){
  const x=hash2(i,1)*S,y=hash2(i,2)*S
  const rx=2+hash2(i,3)*5.5,ry=1.8+hash2(i,4)*4.5
  const k=hash2(i,5)
  g.fillStyle=k<.28?'#7b7770':k<.56?'#66635d':k<.82?'#4c4945':'#8d8278'
  g.beginPath();g.ellipse(x,y,rx,ry,hash2(i,6)*PI,0,PI*2);g.fill()
 }
 _ballastTex=new T.CanvasTexture(c)
 _ballastTex.wrapS=_ballastTex.wrapT=T.RepeatWrapping
 _ballastTex.colorSpace=T.SRGBColorSpace
 _ballastTex.repeat.set(16,2)
 return _ballastTex
}

function getCedarStaveTex(){
 if(_staveTex)return _staveTex
 const S=256
 const c=document.createElement('canvas');c.width=S;c.height=S
 const g=c.getContext('2d')
 g.fillStyle='#8c6e4e';g.fillRect(0,0,S,S)
 const cols=20
 for(let i=0;i<cols;i++){
  const x=i*(S/cols),w=S/cols
  const shade=hash2(i,31)
  g.fillStyle=shade<.33?'#846648':shade<.66?'#967756':'#7b5f43'
  g.fillRect(x,0,w-1,S)
  g.fillStyle='rgba(44,32,20,0.48)'
  g.fillRect(x,0,1.4,S)
 }
 const grad=g.createLinearGradient(0,S*.55,0,S)
 grad.addColorStop(0,'rgba(40,34,26,0)')
 grad.addColorStop(1,'rgba(36,30,22,0.42)')
 g.fillStyle=grad;g.fillRect(0,S*.55,S,S*.45)
 _staveTex=new T.CanvasTexture(c)
 _staveTex.wrapS=_staveTex.wrapT=T.RepeatWrapping
 _staveTex.colorSpace=T.SRGBColorSpace
 _staveTex.repeat.set(3,1)
 return _staveTex
}

function getStationBoardTex(){
 if(_signTex)return _signTex
 const W=512,H=128
 const c=document.createElement('canvas');c.width=W;c.height=H
 const g=c.getContext('2d')
 g.fillStyle='#242628';g.fillRect(0,0,W,H)
 g.strokeStyle='#e3d6b8';g.lineWidth=6
 g.strokeRect(8,8,W-16,H-16)
 g.fillStyle='#f0e6cc'
 g.textAlign='center'
 g.font='bold 48px Georgia, serif'
 g.fillText('YELLEK SIDING',W/2,64)
 g.font='bold 24px Georgia, serif'
 g.fillStyle='#d8b464'
 g.fillText('MILE 118 · NORTH BAY SUBDIVISION',W/2,102)
 _signTex=new T.CanvasTexture(c)
 _signTex.colorSpace=T.SRGBColorSpace
 return _signTex
}

function chainTurn(kit,fn){
 const prev=kit.turn
 kit.turn=ctx=>{
  if(prev)prev(ctx)
  fn(ctx)
 }
}

// 1. Tall 15.0 m Hooped-Cedar Railway Water Tower & Swing Tender Spout
export function yellekWaterTower(kit,pr){
 const baseY=kit.ground?kit.ground(pr.x,pr.z):0
 const host=new T.Group()
 host.name='Yellek Railway Water Tower'
 host.position.set(pr.x,baseY,pr.z)
 host.rotation.y=pr.a||0
 kit.root.add(host)

 const disposables=[]
 const timberMat=sharedTimberMaterial({roughness:.84,name:'yellek-tower-timber'})
 const paintMat=sharedPaintedWoodMaterial({roughness:.76,name:'yellek-tower-paint'})
 const metalMat=sharedMetalMaterial({metalness:.72,roughness:.36,name:'yellek-tower-iron'})
 const staveMat=new T.MeshStandardMaterial({
  map:getCedarStaveTex(),vertexColors:true,roughness:.86,metalness:.02,name:'yellek-tower-stave'
 })
 const stoneMat=rockMaterial(0)
 disposables.push(staveMat,stoneMat)

 const wood=[],paint=[],metal=[],staves=[],stone=[]
 const lift=1.40 // 15.0 m total height so the cedar vat commands the Highway 17 skyline!

 // A. 12 heavy trestle posts (chamfered 4x4 grid) anchored on granite piers + X-bracing (y = 0..6.8 m)
 const xs=[-2.0,-.68,.68,2.0],zs=[-2.0,-.68,.68,2.0]
 for(let ix=0;ix<4;ix++)for(let iz=0;iz<4;iz++){
  if((ix===0||ix===3)&&(iz===0||iz===3))continue
  const px=xs[ix],pz=zs[iz]
  const pier=new T.BoxGeometry(.68,1.15,.68)
  pier.translate(px,.10,pz)
  addPart(stone,pier,0xc8c3bc)
  const postH=5.35+lift
  const post=new T.BoxGeometry(.27,postH,.27)
  post.translate(px,.45+postH*.5,pz)
  addPart(wood,post,0x5a4533)
 }
 // Horizontal tie-girts & diagonal timber sway-bracing
 for(const gy of [2.55,4.65,6.35]){
  for(const z of zs){
   const w=(abs(z)>1.5)?2.2:4.35
   const g=new T.BoxGeometry(w,.20,.20)
   g.translate(0,gy,z)
   addPart(wood,g,0x67503b)
  }
  for(const x of xs){
   const d=(abs(x)>1.5)?2.2:4.35
   const g=new T.BoxGeometry(.20,.20,d)
   g.translate(x,gy,0)
   addPart(wood,g,0x67503b)
  }
 }
 for(const side of [-1,1]){
  for(const [y0,y1] of [[.65,2.55],[2.55,4.65],[4.65,6.35]]){
   const b1=beamGeo([-.68,y0,side*2.0],[.68,y1,side*2.0],.08,.08,5)
   const b2=beamGeo([.68,y0,side*2.0],[-.68,y1,side*2.0],.08,.08,5)
   const b3=beamGeo([side*2.0,y0,-.68],[side*2.0,y1,.68],.08,.08,5)
   const b4=beamGeo([side*2.0,y0,.68],[side*2.0,y1,-.68],.08,.08,5)
   for(const b of [b1,b2,b3,b4])if(b)addPart(wood,b,0x523f2e)
  }
 }

 // B. Central insulated frost-box riser (Tuscan railway red) protecting the standpipe
 const frostH=5.65+lift
 const frostBox=new T.BoxGeometry(1.52,frostH,1.52)
 frostBox.translate(0,frostH*.5,0)
 addPart(paint,frostBox,0x853428)
 for(const sx of [-.78,.78])for(const sz of [-.78,.78]){
  const trim=new T.BoxGeometry(.10,frostH+.04,.10)
  trim.translate(sx,frostH*.5,sz)
  addPart(paint,trim,0xd8a852)
 }

 // C. Heavy timber chime-joist deck (y = 6.8..7.2 m)
 const deckY=5.64+lift
 const deck=new T.CylinderGeometry(2.72,2.72,.38,16)
 deck.translate(0,deckY,0)
 addPart(wood,deck,0x5d4734)

 // D. Massive 4.8 m diameter x 5.0 m tall Cedar-Stave Water Tank (y = 7.2..12.2 m)
 const tubBot=5.80+lift
 const tub=new T.CylinderGeometry(2.28,2.42,5.00,24,1,false)
 tub.translate(0,tubBot+2.50,0)
 addPart(staves,tub,0xd8c8b4)

 // 10 Forged-Iron Tension Hoops
 const hoopOffsets=[.28,.54,.84,1.18,1.58,2.04,2.56,3.14,3.78,4.46]
 for(const ho of hoopOffsets){
  const hy=tubBot+ho,u=ho/5.0
  const rad=2.42*(1-u)+2.28*u+.032
  const hoop=new T.TorusGeometry(rad,.028,6,28)
  hoop.rotateX(PI/2);hoop.translate(0,hy,0)
  addPart(metal,hoop,0x2e3237)
  const lug=new T.BoxGeometry(.14,.09,.12)
  lug.translate(rad+.03,hy,0)
  addPart(metal,lug,0x3d4248)
 }

 // E. Steep Conical Shingle-Slate Railway Roof (y = 12.2..15.0 m) + Finial
 const eaveY=tubBot+5.0
 const eaves=new T.CylinderGeometry(2.88,2.88,.14,20)
 eaves.translate(0,eaveY,0)
 addPart(paint,eaves,0x853428)
 const roof=new T.ConeGeometry(2.92,2.82,20)
 roof.translate(0,eaveY+1.44,0)
 addPart(paint,roof,0x495159)
 const finial=new T.CylinderGeometry(.025,.055,.88,8)
 finial.translate(0,eaveY+2.98,0)
 addPart(metal,finial,0x2f343a)
 const ball=new T.SphereGeometry(.12,10,8)
 ball.translate(0,eaveY+2.94,0)
 addPart(metal,ball,0xc49c48)

 // F. Exterior iron ladder on east side + sliding red-and-white water-level gauge board on west
 const ladH=eaveY-.15
 for(const lz of [-.22,.22]){
  const rail=new T.CylinderGeometry(.024,.024,ladH,6)
  rail.translate(2.58,ladH*.5+.15,lz)
  addPart(metal,rail,0x33373d)
 }
 for(let r=0;r<28;r++){
  const ry=.55+r*.42
  if(ry>eaveY-.1)break
  const rung=new T.CylinderGeometry(.016,.016,.46,6)
  rung.rotateX(PI/2);rung.translate(2.58,ry,0)
  addPart(metal,rung,0x3c4147)
 }
 const gBoard=new T.BoxGeometry(.22,4.4,.05)
 gBoard.translate(-2.46,tubBot+2.5,0)
 addPart(paint,gBoard,0xece5d4)
 const gaugeTarget=new T.Group()
 gaugeTarget.position.set(-2.52,tubBot+2.4,0)
 host.add(gaugeTarget)
 const gtParts=[]
 addPart(gtParts,new T.BoxGeometry(.06,.38,.38),0xb53226)
 const gtGeo=mergeParts(gtParts)
 disposables.push(gtGeo)
 gaugeTarget.add(new T.Mesh(gtGeo,paintMat))

 // G. Counterweighted Swinging Iron Locomotive Water Spout (exact trig so nozzle cuff & pull-chain connect seamlessly!)
 const pivY=tubBot+.55,pivZ=-2.36
 const spoutPivot=new T.Group()
 spoutPivot.position.set(0,pivY,pivZ)
 host.add(spoutPivot)
 const spParts=[]
 // Pipe runs cleanly from hinge (0,0,0) to tip (0, tipY, tipZ) angled slightly upward in stowed poise
 const tipY=.95,tipZ=-2.75
 const pipe=beamGeo([0,0,0],[0,tipY,tipZ],.22,.16,12)
 if(pipe)addPart(spParts,pipe,0x434950)
 // Hinged cast-iron elbow flange at tank wall
 const flange=new T.CylinderGeometry(.32,.32,.18,12)
 flange.rotateX(PI/2);flange.translate(0,0,.04)
 addPart(spParts,flange,0x30353b)
 // Down-turned sheet-iron tender delivery cuff seated RIGHT on the pipe tip!
 const cuff=new T.CylinderGeometry(.17,.22,.56,12)
 cuff.rotateX(.15);cuff.translate(0,tipY-.24,tipZ-.06)
 addPart(spParts,cuff,0x30353b)
 // Hanging iron pull-chain descending straight from the delivery cuff lip
 const chain=new T.CylinderGeometry(.016,.016,2.85,6)
 chain.translate(0,tipY-1.92,tipZ-.10)
 addPart(spParts,chain,0x4f555c)
 const ring=new T.TorusGeometry(.085,.018,6,12)
 ring.translate(0,tipY-3.38,tipZ-.10)
 addPart(spParts,ring,0x585f68)
 // Twin suspension cables running from spout tip-band up to the eave pulley sheaves
 for(const sx of [-.52,.52]){
  const stay=beamGeo([0,tipY+.04,tipZ+.35],[sx,eaveY-pivY-.35,-.15],.014,.014,5)
  if(stay)addPart(spParts,stay,0x484e56)
 }
 const spGeo=mergeParts(spParts)
 disposables.push(spGeo)
 const spMesh=new T.Mesh(spGeo,metalMat)
 spMesh.castShadow=true
 spoutPivot.add(spMesh)
 // Twin pulley arms & vertical cast-iron counterweights hugging the north tank staves
 for(const sx of [-.52,.52]){
  const arm=new T.BoxGeometry(.09,.12,.76)
  arm.translate(sx,eaveY-.35,-2.52)
  addPart(metal,arm,0x33383e)
  const cw=new T.CylinderGeometry(.13,.13,.76,10)
  cw.translate(sx,tubBot+2.35,-2.60)
  addPart(metal,cw,0x2c3035)
  const cable=beamGeo([sx,eaveY-.35,-2.60],[sx,tubBot+2.72,-2.60],.014,.014,5)
  if(cable)addPart(metal,cable,0x4a5058)
 }

 const woodGeo=mergeParts(wood),paintGeo=mergeParts(paint),metalGeo=mergeParts(metal),staveGeo=mergeParts(staves),stoneGeo=mergeParts(stone)
 disposables.push(woodGeo,paintGeo,metalGeo,staveGeo,stoneGeo)
 const wM=new T.Mesh(woodGeo,timberMat),pM=new T.Mesh(paintGeo,paintMat),mM=new T.Mesh(metalGeo,metalMat),stM=new T.Mesh(staveGeo,staveMat),rM=new T.Mesh(stoneGeo,stoneMat)
 wM.castShadow=wM.receiveShadow=pM.castShadow=pM.receiveShadow=mM.castShadow=stM.castShadow=stM.receiveShadow=rM.receiveShadow=true
 host.add(wM,pM,mM,stM,rM)

 onKitClose(kit,()=>{
  host.removeFromParent()
  for(const d of disposables)d.dispose()
 })

 chainTurn(kit,({g})=>{
  const t=g?.w?.time||0
  spoutPivot.rotation.x=.025*sin(t*.9)
  gaugeTarget.position.y=tubBot+2.45+.12*sin(t*.45)
 })
}

// 2. Hand-Pushed 14 m Railway Turntable Pit & Bridge + Loaded Tuscan-Red Tie Flatcar
//    Raised dressed-granite retaining pit floor sits cleanly above local ground (zero grass poke-through!)
export function yellekTurntable(kit,pr){
 const baseY=kit.ground?kit.ground(pr.x,pr.z):0
 const host=new T.Group()
 host.name='Yellek Hand-Pushed Railway Turntable'
 host.position.set(pr.x,baseY,pr.z)
 host.rotation.y=pr.a||0
 kit.root.add(host)

 const disposables=[]
 const timberMat=sharedTimberMaterial({roughness:.84,name:'yellek-tt-timber'})
 const paintMat=sharedPaintedWoodMaterial({roughness:.76,name:'yellek-tt-paint'})
 const metalMat=sharedMetalMaterial({metalness:.74,roughness:.34,name:'yellek-tt-iron'})
 const stoneMat=rockMaterial(0)
 const pitFloorMat=new T.MeshStandardMaterial({
  map:getBallastTex(),color:0x78746d,roughness:.95,metalness:.02,name:'yellek-tt-pit'
 })
 disposables.push(stoneMat,pitFloorMat)

 const stone=[],metal=[],wood=[]
 const R=6.95,yFloor=.34,yTop=1.08

 // A. Dressed-granite retaining pit wall + outer sloped masonry apron (sinks to -0.95 m so zero gap on slope!)
 const segs=32
 for(let i=0;i<segs;i++){
  const a0=i*(2*PI/segs),a1=(i+1)*(2*PI/segs),am=(a0+a1)*.5
  const arc=2*PI*(R+.40)/segs+.10
  const wall=new T.BoxGeometry(.88,2.04,arc)
  wall.rotateY(-am)
  wall.translate(cos(am)*(R+.40),yTop-1.02,sin(am)*(R+.40))
  addPart(stone,wall,i%2?0xc4bfb7:0xbab5ad)
  // Flat coping stone rim capping the pit edge
  const cope=new T.BoxGeometry(1.02,.14,arc+.04)
  cope.rotateY(-am)
  cope.translate(cos(am)*(R+.42),yTop+.05,sin(am)*(R+.42))
  addPart(stone,cope,0xd4cfc7)
 }
 // Raised crushed-cinder circular pit deck slab (solid thickness down to -0.50 m so zero terrain pokes through!)
 const floorGeo=new T.CylinderGeometry(R+.08,R+.08,.84,32)
 floorGeo.translate(0,yFloor-.42,0)
 const floorMesh=new T.Mesh(floorGeo,pitFloorMat)
 floorMesh.receiveShadow=true
 host.add(floorMesh)
 disposables.push(floorGeo)

 // Concentric circular steel ring rail inside pit + heavy central cast-iron kingpin pivot
 const ringRail=new T.TorusGeometry(R-.46,.065,7,40)
 ringRail.rotateX(PI/2);ringRail.translate(0,yFloor+.07,0)
 addPart(metal,ringRail,0x5a6068)
 const kingBase=new T.CylinderGeometry(.92,1.18,.48,14)
 kingBase.translate(0,yFloor+.24,0)
 addPart(stone,kingBase,0xb5b0a8)
 const kingCap=new T.CylinderGeometry(.56,.68,.32,14)
 kingCap.translate(0,yFloor+.58,0)
 addPart(metal,kingCap,0x34393f)

 // 4 Short radiating approach/storage rail stubs with solid stone/timber crib embankments sloping down to grade
 const stubAngles=[PI*1.16,0,PI*.5,PI]
 for(const sa of stubAngles){
  const stubLen=4.2
  // Sloped stone embankment ramp supporting each lead-in rail stub
  const emb=new T.BoxGeometry(stubLen,1.20,2.65)
  emb.rotateZ(-.16)
  emb.translate(R+stubLen*.5+.55,yTop-.88,0)
  emb.rotateY(-sa)
  addPart(stone,emb,0xb8b3aa)
  for(const rg of [-.72,.72]){
   const rail=new T.BoxGeometry(stubLen,.11,.08)
   rail.rotateZ(-.16)
   rail.translate(R+stubLen*.5+.52,yTop-.18,rg)
   rail.rotateY(-sa)
   addPart(metal,rail,0x747c86)
  }
  for(let t=0;t<7;t++){
   const dist=R+.90+t*.56
   const ty=yTop+.04-(dist-(R+.85))*.16
   const tie=new T.BoxGeometry(.22,.11,2.25)
   tie.translate(dist,ty,0)
   tie.rotateY(-sa)
   addPart(wood,tie,0x4c3a2b)
  }
 }

 const stoneGeo=mergeParts(stone),pitMetalGeo=mergeParts(metal),pitWoodGeo=mergeParts(wood)
 disposables.push(stoneGeo,pitMetalGeo,pitWoodGeo)
 const stM=new T.Mesh(stoneGeo,stoneMat),pmM=new T.Mesh(pitMetalGeo,metalMat),pwM=new T.Mesh(pitWoodGeo,timberMat)
 stM.castShadow=stM.receiveShadow=pmM.receiveShadow=pwM.receiveShadow=true
 host.add(stM,pmM,pwM)

 // B. Rotating Riveted Iron Plate-Girder Turntable Bridge + Armstrong Push-Bars + Loaded Flatcar!
 const bridge=new T.Group()
 bridge.position.set(0,0,0)
 host.add(bridge)
 const bWood=[],bIron=[],bPaint=[]
 const bLen=R*2-.18

 for(const gz of [-.98,.98]){
  const web=new T.BoxGeometry(bLen,.78,.11)
  web.translate(0,yTop-.30,gz)
  addPart(bIron,web,0x333940)
  const topFlange=new T.BoxGeometry(bLen+.06,.09,.24)
  topFlange.translate(0,yTop+.11,gz)
  addPart(bIron,topFlange,0x444b54)
  const botFlange=new T.BoxGeometry(bLen,.09,.22)
  botFlange.translate(0,yTop-.68,gz)
  addPart(bIron,botFlange,0x2a2f35)
  for(let rx=-6.0;rx<=6.0;rx+=1.2){
   const rib=new T.BoxGeometry(.07,.76,.19)
   rib.translate(rx,yTop-.30,gz)
   addPart(bIron,rib,0x3f464e)
  }
 }
 for(const gx of [-(R-.46),R-.46])for(const gz of [-.98,.98]){
  const wh=new T.CylinderGeometry(.22,.22,.11,12)
  wh.rotateX(PI/2);wh.translate(gx,yFloor+.26,gz)
  addPart(bIron,wh,0x4d545d)
 }
 for(let tx=-6.4;tx<=6.4;tx+=.52){
  const tie=new T.BoxGeometry(.22,.12,2.75)
  tie.translate(tx,yTop+.04,0)
  addPart(bWood,tie,0x584432)
 }
 for(const rz of [-.72,.72]){
  const rail=new T.BoxGeometry(bLen,.12,.08)
  rail.translate(0,yTop+.16,rz)
  addPart(bIron,rail,0x7e8690)
 }
 for(const wz of [-1.28,1.28]){
  const walk=new T.BoxGeometry(bLen-.4,.06,.48)
  walk.translate(0,yTop+.12,wz)
  addPart(bWood,walk,0x765e46)
 }
 // Twin 3.3 m Oak "Armstrong" Hand-Push Levers jutting from both ends!
 for(const end of [-1,1]){
  const pole=beamGeo([end*5.6,yTop+.18,end*1.12],[end*(R+1.65),yTop+1.05,end*1.38],.065,.052,7)
  if(pole)addPart(bWood,pole,0x8a6d4b)
  const collar=new T.BoxGeometry(.34,.18,.22)
  collar.translate(end*5.8,yTop+.22,end*1.14)
  addPart(bIron,collar,0x2f343a)
  const grip=new T.CylinderGeometry(.056,.052,.52,8)
  grip.rotateZ(PI/2);grip.translate(end*(R+1.55),yTop+1.02,end*1.37)
  addPart(bPaint,grip,0xa53628)
 }

 // C. Vintage Tuscan-Red Railway Tie & Section Flatcar parked squarely on the turntable rails!
 const carY=yTop+.22
 for(const ax of [-2.05,2.05]){
  const axle=new T.CylinderGeometry(.065,.065,1.62,8)
  axle.rotateX(PI/2);axle.translate(ax,carY+.34,0)
  addPart(bIron,axle,0x2d3238)
  for(const wz of [-.72,.72]){
   const wheel=new T.CylinderGeometry(.34,.34,.11,14)
   wheel.rotateX(PI/2);wheel.translate(ax,carY+.34,wz)
   addPart(bIron,wheel,0x495059)
   const flange=new T.CylinderGeometry(.39,.39,.03,14)
   flange.rotateX(PI/2);flange.translate(ax,carY+.34,wz*.90)
   addPart(bIron,flange,0x636b75)
  }
 }
 const deckC=new T.BoxGeometry(6.2,.24,2.16)
 deckC.translate(0,carY+.84,0)
 addPart(bPaint,deckC,0x8b3326)
 for(const sz of [-1.06,1.06]){
  const sill=new T.BoxGeometry(6.26,.28,.08)
  sill.translate(0,carY+.78,sz)
  addPart(bPaint,sill,0x73291e)
  for(let sx=-2.6;sx<=2.6;sx+=1.3){
   const stake=new T.BoxGeometry(.09,.88,.09)
   stake.translate(sx,carY+1.32,sz)
   addPart(bWood,stake,0x6c543c)
  }
 }
 const bStem=new T.CylinderGeometry(.026,.026,1.35,8)
 bStem.translate(-2.95,carY+1.52,.62)
 addPart(bIron,bStem,0x353b42)
 const bWheel=new T.TorusGeometry(.24,.025,6,14)
 bWheel.rotateX(PI/2);bWheel.translate(-2.95,carY+2.18,.62)
 addPart(bIron,bWheel,0x4e555e)
 for(let row=0;row<3;row++)for(let col=0;col<5;col++){
  const tie=new T.BoxGeometry(2.35,.19,.24)
  tie.translate(.65,carY+1.06+row*.20,-.64+col*.32)
  addPart(bWood,tie,(row+col)%2?0x664e38:0x58422f)
 }
 for(let k=0;k<4;k++){
  const spRail=new T.BoxGeometry(2.55,.11,.08)
  spRail.translate(-1.55,carY+1.02,-.54+k*.36)
  addPart(bIron,spRail,0x626a74)
 }

 const bwGeo=mergeParts(bWood),biGeo=mergeParts(bIron),bpGeo=mergeParts(bPaint)
 disposables.push(bwGeo,biGeo,bpGeo)
 const bwM=new T.Mesh(bwGeo,timberMat),biM=new T.Mesh(biGeo,metalMat),bpM=new T.Mesh(bpGeo,paintMat)
 bwM.castShadow=bwM.receiveShadow=biM.castShadow=biM.receiveShadow=bpM.castShadow=bpM.receiveShadow=true
 bridge.add(bwM,biM,bpM)

 onKitClose(kit,()=>{
  host.removeFromParent()
  for(const d of disposables)d.dispose()
 })

 let curAngle=.32,targetAngle=.32,lastSpin=0
 chainTurn(kit,({g,state})=>{
  const t=g?.w?.time||0
  const spun=state?.state?.['yellek-siding.turntable-spun']||0
  if(spun!==lastSpin){lastSpin=spun;targetAngle+=PI*.5}
  curAngle+=(targetAngle-curAngle)*.04
  bridge.rotation.y=curAngle+.03*sin(t*.35)
 })
}

// 3. 84 m Standard-Gauge Steel Siding + Individual-Plank Timber Platform + Semaphore Mast + Mail Crane
export function yellekSidingTrack(kit,pr){
 const gnd=(lx,lz)=>kit.ground?kit.ground(pr.x+lx,pr.z+lz):0
 const host=new T.Group()
 host.name='Yellek Siding Track & Semaphore'
 host.position.set(pr.x,0,pr.z)
 kit.root.add(host)

 const disposables=[]
 const timberMat=sharedTimberMaterial({roughness:.84,name:'yellek-track-timber'})
 const paintMat=sharedPaintedWoodMaterial({roughness:.76,name:'yellek-track-paint'})
 const metalMat=sharedMetalMaterial({metalness:.74,roughness:.32,name:'yellek-track-steel'})
 const ballastMat=new T.MeshStandardMaterial({
  map:getBallastTex(),roughness:.94,metalness:.02,name:'yellek-ballast'
 })
 const signMat=new T.MeshStandardMaterial({
  map:getStationBoardTex(),roughness:.68,metalness:.04,name:'yellek-station-sign'
 })
 const glassRed=new T.MeshStandardMaterial({color:0xc82820,emissive:0x66100a,emissiveIntensity:.45,roughness:.22})
 const glassGrn=new T.MeshStandardMaterial({color:0x229948,emissive:0x0b4c20,emissiveIntensity:.45,roughness:.22})
 disposables.push(ballastMat,signMat,glassRed,glassGrn)

 const wood=[],paint=[],metal=[]

 // A. 84 m Crushed-Granite Ballast Roadbed conforming smoothly to the 1 m LiDAR ground
 const segs=42,trackLen=84
 const balGeo=new T.PlaneGeometry(trackLen,3.45,segs,4)
 balGeo.rotateX(-PI/2)
 const bp=balGeo.attributes.position
 for(let i=0;i<bp.count;i++){
  const lx=bp.getX(i),lz=bp.getZ(i)
  const edge=abs(lz)/1.725
  const crown=(1-edge*edge)*.14
  bp.setY(i,gnd(lx,lz)+crown+.015)
 }
 balGeo.computeVertexNormals()
 const balMesh=new T.Mesh(balGeo,ballastMat)
 balMesh.receiveShadow=true
 host.add(balMesh)
 disposables.push(balGeo)

 for(let lx=-41.5;lx<=41.5;lx+=.62){
  const ty=gnd(lx,0)+.14
  const tie=new T.BoxGeometry(.22,.11,2.38)
  tie.translate(lx,ty,0)
  addPart(wood,tie,(Math.round(lx*3)%2)?0x4a3829:0x554130)
 }
 const railStep=2.0
 for(let lx=-42;lx<42;lx+=railStep){
  const x0=lx,x1=min(42,lx+railStep)
  const y0=gnd(x0,0)+.24,y1=gnd(x1,0)+.24
  for(const rz of [-.72,.72]){
   const seg=beamGeo([x0,y0,rz],[x1,y1,rz],.052,.058,5)
   if(seg)addPart(metal,seg,0x7c848e)
  }
 }
 // Curved turnout lead spur curving from main siding (x = +8, z = 0) to the turntable pit approach (x = +19.5, z = +10.2)
 const spurPts=12
 for(let i=0;i<spurPts;i++){
  const t0=i/spurPts,t1=(i+1)/spurPts
  const pt=t=>[8+t*11.6,t*t*10.4]
  const [x0,z0]=pt(t0),[x1,z1]=pt(t1)
  const ang=atan2(z1-z0,x1-x0)
  const nx=-sin(ang),nz=cos(ang)
  const y0=gnd(x0,z0)+.18,y1=gnd(x1,z1)+.18
  for(const side of [-.72,.72]){
   const seg=beamGeo([x0+nx*side,y0,z0+nz*side],[x1+nx*side,y1,z1+nz*side],.050,.054,5)
   if(seg)addPart(metal,seg,0x757d87)
  }
  const mx=(x0+x1)*.5,mz=(z0+z1)*.5,my=gnd(mx,mz)+.10
  const tie=new T.BoxGeometry(.22,.10,2.25)
  tie.rotateY(-ang);tie.translate(mx,my,mz)
  addPart(wood,tie,0x4e3c2d)
 }

 // B. Heavy Individual-Plank Timber Station & Freight Platform (x = -12..+22, z = -5.2..-2.1)
 const pY=gnd(0,-3.6)+.52
 // Continuous sub-stringers underneath the cross-planks
 for(const sz of [-4.95,-3.65,-2.35]){
  const str=new T.BoxGeometry(34.0,.16,.18)
  str.translate(5.0,pY-.12,sz)
  addPart(wood,str,0x584432)
 }
 // Individual weathered cross-planks (68 boards across 34 m so crisp plank seams read close-up!)
 const nPlanks=68,plankW=34.0/nPlanks
 for(let i=0;i<nPlanks;i++){
  const px=-12.0+(i+.5)*plankW
  const shade=(i%4===0)?0x846c50:(i%3===0)?0x745d44:(i%2===0)?0x7d654b:0x6d573f
  const plank=new T.BoxGeometry(plankW-.025,.08,3.10)
  plank.translate(px,pY+.01, -3.65)
  addPart(wood,plank,shade)
 }
 // Yellow painted railway safety edge strip along trackside lip
 const safety=new T.BoxGeometry(34.0,.028,.14)
 safety.translate(5.0,pY+.055,-2.16)
 addPart(paint,safety,0xd6a642)
 for(let px=-11.5;px<=21.5;px+=3.3){
  for(const pz of [-5.0,-2.3]){
   const gy=gnd(px,pz)
   const h=max(.35,pY-gy+.35)
   const post=new T.BoxGeometry(.22,h,.22)
   post.translate(px,pY-h*.5,pz)
   addPart(wood,post,0x574331)
  }
 }
 for(const [ex,dir] of [[-12.0,-1],[22.0,1]]){
  const ramp=new T.BoxGeometry(2.6,.12,2.90)
  ramp.rotateZ(dir*-.20)
  ramp.translate(ex+dir*1.25,pY-.24,-3.65)
  addPart(wood,ramp,0x745d44)
 }
 // Heritage YELLEK SIDING · MILE 118 station nameboard mounted facing east-west down the platform too!
 const sbY=pY+2.65
 for(const sz of [-4.85,-2.55]){
  const sp=new T.BoxGeometry(.14,2.85,.14)
  sp.translate(-2.0,pY+1.40,sz)
  addPart(paint,sp,0x2a2d30)
 }
 const boardBack=new T.BoxGeometry(.10,.82,2.95)
 boardBack.translate(-2.0,sbY,-3.70)
 addPart(paint,boardBack,0x26292c)
 const signGeo=new T.PlaneGeometry(2.80,.74)
 const signEast=new T.Mesh(signGeo,signMat)
 signEast.position.set(-1.91,sbY,-3.70);signEast.rotation.y=PI/2
 const signWest=new T.Mesh(signGeo,signMat)
 signWest.position.set(-2.09,sbY,-3.70);signWest.rotation.y=-PI/2
 host.add(signEast,signWest)
 disposables.push(signGeo)

 // C. 7.4 m Animated Telegraph Semaphore Signal Mast (x = +7.8, z = -2.65)
 //    Rotated cleanly so the red-and-white swallowtail blade projects across the steel rails (+Z) and faces down the platform!
 const smX=7.8,smZ=-2.65,smY=gnd(smX,smZ)
 const smBase=new T.BoxGeometry(.76,.55,.76)
 smBase.translate(smX,smY+.26,smZ)
 addPart(metal,smBase,0x343940)
 const mast=new T.BoxGeometry(.22,7.25,.22)
 mast.translate(smX,smY+3.85,smZ)
 addPart(paint,mast,0xece5d4)
 const finial=new T.ConeGeometry(.14,.42,8)
 finial.translate(smX,smY+7.65,smZ)
 addPart(metal,finial,0x2e3339)
 for(const lx of [-.14,.14]){
  const lr=new T.CylinderGeometry(.016,.016,6.8,6)
  lr.translate(smX+lx,smY+3.75,smZ-.20)
  addPart(metal,lr,0x2e3339)
 }
 for(let r=0;r<18;r++){
  const rg=new T.CylinderGeometry(.012,.012,.30,6)
  rg.rotateZ(PI/2);rg.translate(smX,smY+.65+r*.36,smZ-.20)
  addPart(metal,rg,0x3a4048)
 }
 const leverBox=new T.BoxGeometry(.36,.58,.46)
 leverBox.translate(smX+.46,smY+.82,smZ)
 addPart(metal,leverBox,0x383e45)
 const leverHandle=beamGeo([smX+.46,smY+1.05,smZ],[smX+.88,smY+1.75,smZ+.12],.024,.024,6)
 if(leverHandle)addPart(paint,leverHandle,0xa83226)

 // Pivoting Red-and-White Swallowtail Semaphore Arm projecting over the track (+Z), face visible east & west!
 const semPivot=new T.Group()
 semPivot.position.set(smX+.15,smY+6.65,smZ)
 host.add(semPivot)
 const saPaint=[],saIron=[]
 const blade=new T.BoxGeometry(.055,.32,1.95)
 blade.translate(0,0,.96)
 addPart(saPaint,blade,0xb82e24)
 const stripe=new T.BoxGeometry(.064,.325,.28)
 stripe.translate(0,0,1.42)
 addPart(saPaint,stripe,0xf2ead6)
 const spec=new T.BoxGeometry(.065,.50,.44)
 spec.translate(0,-.08,-.24)
 addPart(saIron,spec,0x2d3238)
 const saPGeo=mergeParts(saPaint),saIGeo=mergeParts(saIron)
 disposables.push(saPGeo,saIGeo)
 semPivot.add(new T.Mesh(saPGeo,paintMat),new T.Mesh(saIGeo,metalMat))
 const lensGeo=new T.CylinderGeometry(.10,.10,.08,12)
 lensGeo.rotateZ(PI/2)
 const redLens=new T.Mesh(lensGeo,glassRed)
 redLens.position.set(0,.04,-.26)
 const grnLens=new T.Mesh(lensGeo,glassGrn)
 grnLens.position.set(0,-.19,-.26)
 semPivot.add(redLens,grnLens)
 disposables.push(lensGeo)

 // D. Trackside Iron Mail-Bag Catcher Gallows Crane (x = -7.6, z = -2.15)
 const mcX=-7.6,mcZ=-2.15,mcY=gnd(mcX,mcZ)
 const mcPost=new T.CylinderGeometry(.075,.095,3.55,10)
 mcPost.translate(mcX,mcY+1.78,mcZ)
 addPart(metal,mcPost,0x2c3036)
 const mcBase=new T.BoxGeometry(.52,.36,.52)
 mcBase.translate(mcX,mcY+.18,mcZ)
 addPart(wood,mcBase,0x574331)
 for(const ay of [1.75,2.95]){
  const arm=new T.BoxGeometry(.06,.07,.86)
  arm.translate(mcX,mcY+ay,mcZ+.42)
  addPart(metal,arm,0x3c424a)
 }
 const bagGrp=new T.Group()
 bagGrp.position.set(mcX,mcY+2.35,mcZ+.78)
 host.add(bagGrp)
 const bagParts=[]
 const bagTop=new T.CylinderGeometry(.17,.11,.50,10)
 bagTop.translate(0,.28,0)
 addPart(bagParts,bagTop,0x7d4c2a)
 const bagBot=new T.CylinderGeometry(.11,.18,.52,10)
 bagBot.translate(0,-.26,0)
 addPart(bagParts,bagBot,0x764626)
 const cinch=new T.TorusGeometry(.115,.026,6,12)
 cinch.rotateX(PI/2)
 addPart(bagParts,cinch,0x332316)
 const bagGeo=mergeParts(bagParts)
 disposables.push(bagGeo)
 const bagMesh=new T.Mesh(bagGeo,timberMat)
 bagMesh.castShadow=true
 bagGrp.add(bagMesh)

 const woodGeo=mergeParts(wood),paintGeo=mergeParts(paint),metalGeo=mergeParts(metal)
 disposables.push(woodGeo,paintGeo,metalGeo)
 const wM=new T.Mesh(woodGeo,timberMat),pM=new T.Mesh(paintGeo,paintMat),mM=new T.Mesh(metalGeo,metalMat)
 wM.castShadow=wM.receiveShadow=pM.castShadow=pM.receiveShadow=mM.castShadow=mM.receiveShadow=true
 host.add(wM,pM,mM)

 onKitClose(kit,()=>{
  host.removeFromParent()
  for(const d of disposables)d.dispose()
 })

 chainTurn(kit,({g,state})=>{
  const t=g?.w?.time||0
  const clear=!!state?.state?.['yellek-siding.semaphore-clear']
  const want=clear?.72:0
  semPivot.rotation.x+=(want-semPivot.rotation.x)*.08
  bagGrp.rotation.z=.045*sin(t*1.8)
 })
}
