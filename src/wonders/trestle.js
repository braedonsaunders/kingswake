// High Timber Trestle & Live Two-Player Tread Cart (The High Trestle).
// Static timber trestle bents, stringers, paving, lookout bumper,
// and a single shared sculpted tread cart driven from server state so both
// riders, Gord (solo), and any spectator see and ride the same cart.
import * as T from 'three'
import {
 addPart,mergeParts,beamGeo,onKitClose,
 sharedTimberMaterial,sharedMetalMaterial,sharedPaintedWoodMaterial
} from './stopArt.js'
import {
 TRESTLE_Z0,TRESTLE_LEN,TRESTLE_RISE,TRESTLE_RAIL_Y,TRESTLE_DECK_H,
 TREAD_CART_PITCH,treadCartPos
} from '../../shared/pair.js'

const {PI,sin,cos,abs,min,max,floor}=Math

function buildSpokedWheel(metalParts,x,z,side){
 const r=.31
 // Open wheels let the spokes read in motion, even in silhouette.
 const rim=new T.TorusGeometry(r,.038,7,18)
 rim.rotateY(PI/2);rim.translate(x,0,z)
 addPart(metalParts,rim,0x824c26)
 const hub=new T.CylinderGeometry(.095,.095,.12,10)
 hub.rotateZ(PI/2);hub.translate(x,0,z)
 addPart(metalParts,hub,0x525860)
 const cap=new T.CylinderGeometry(.052,.052,.04,8)
 cap.rotateZ(PI/2);cap.translate(x+side*.07,0,z)
 addPart(metalParts,cap,0xb88c3a)
 for(let i=0;i<6;i++){
  const a=i*PI/3
  const sp=beamGeo([x,0,z],[x,r*cos(a),z+r*sin(a)],.024,.024,6)
  if(sp)addPart(metalParts,sp,0x8c6037)
 }
}

export function highTrestle(m,far,kit){
 // Distant view: simple iconic trestle silhouette via mason builder so it reads
 // from afar across Lake Nipissing without allocating near meshes.
 const s=kit?.site
 const baseY=kit?.ground?kit.ground(0,0):0
 const railYAt=z=>{
  const u=max(0,min(1,(z-TRESTLE_Z0)/TRESTLE_LEN))
  return baseY+TRESTLE_RAIL_Y+u*TRESTLE_RISE
 }
 if(far){
  for(let i=0;i<=11;i++){
   const z=2.0+i*5.5,top=TRESTLE_RAIL_Y+(i/11)*TRESTLE_RISE
   for(const f of [-1,1])m.beam('plain',0x6c4c33,[f*1.35,top-.3,z],[f*2.2,-12,z],.16)
   m.box('plain',0x5c3f29,0,top-.24,z,3.4,.28,.28)
  }
  for(const f of [-1,1])m.beam('plain',0x543924,[f*.72,TRESTLE_RAIL_Y,0],[f*.72,TRESTLE_RAIL_Y+TRESTLE_RISE,65],.22)
  return
 }

 const host=new T.Group()
 host.name='High Trestle'
 kit.root.add(host)

 const woodParts=[],paintParts=[],metalParts=[]
 const disposables=[]
 const timberMat=sharedTimberMaterial({roughness:.88,name:'trestle-timber'})
 const paintMat=sharedPaintedWoodMaterial({roughness:.74,name:'trestle-paint'})
 const metalMat=sharedMetalMaterial({metalness:.62,roughness:.42,name:'trestle-iron'})

 // 1. Boarding platform beside the bluff abutment (z = -0.8..5.8, x = +1.35..+3.55).
 const platY=railYAt(2.5)+.24
 for(let i=0;i<18;i++){
  const pz=-.6+i*.36
  const plank=new T.BoxGeometry(2.15,.075,.31)
  plank.translate(2.45,platY,pz)
  addPart(woodParts,plank,i%2?0x8a6544:0x7c5a3c)
 }
 for(const bx of [1.55,3.35]){
  const joist=new T.BoxGeometry(.18,.22,6.6)
  joist.translate(bx,platY-.15,2.5)
  addPart(woodParts,joist,0x64472e)
  for(const pz of [-.2,2.5,5.2]){
   const gY=kit.ground(bx,pz)-.7
   const h=max(.6,platY-.15-gY)
   const post=new T.BoxGeometry(.2,h,.2)
   post.translate(bx,gY+h/2,pz)
   addPart(woodParts,post,0x583e28)
  }
 }
 // Approach ramp steps onto boarding deck from the shore path.
 for(let k=0;k<3;k++){
  const st=new T.BoxGeometry(.42,.12,2.2)
  st.translate(3.72+k*.36,platY-.14-k*.16,1.6)
  addPart(woodParts,st,0x7d5b3e)
 }

 // 2. Twelve framed timber trestle bents descending cleanly to rock & lakebed.
 const waterBed=-s.y-2.2
 for(let i=0;i<12;i++){
  const z=2.0+i*5.5
  const topY=railYAt(z)-.28
  const gCenter=kit.ground(0,z)
  const botY=min(gCenter-1.1,waterBed)
  const H=max(1.8,topY-botY)
  // Heavy horizontal bent cap.
  const cap=new T.BoxGeometry(3.8,.32,.32)
  cap.translate(0,topY-.16,z)
  addPart(woodParts,cap,0x6a4b32)
  // Four bent posts: two plumb inner posts + two battered outer posts (1:8 splay).
  for(const side of [-1,1]){
   const pIn=beamGeo([side*.78,topY-.26,z],[side*.84,botY,z],.145,.145,6)
   if(pIn)addPart(woodParts,pIn,0x61442c)
   const splay=min(2.1,H*.115)
   const pOut=beamGeo([side*1.45,topY-.26,z],[side*(1.45+splay),botY,z],.15,.15,6)
   if(pOut)addPart(woodParts,pOut,0x593d27)
  }
  // Horizontal story girts + diagonal X-bracing bays every 4.2 m down tall bents.
  const stories=max(1,floor(H/4.2))
  for(let st=0;st<stories;st++){
   const yHi=topY-.32-st*4.2
   const yLo=max(botY+.4,yHi-4.1)
   if(yHi-yLo<1.2)continue
   const fracHi=(topY-yHi)/H,fracLo=(topY-yLo)/H
   const wHi=1.42+min(2.1,H*.115)*fracHi
   const wLo=1.42+min(2.1,H*.115)*fracLo
   const girt=new T.BoxGeometry(wLo*2+.25,.2,.22)
   girt.translate(0,yLo,z)
   addPart(woodParts,girt,0x553b26)
   const br1=beamGeo([-wHi,yHi,z+.16],[wLo,yLo,z+.16],.075,.075,5)
   const br2=beamGeo([wHi,yHi,z-.16],[-wLo,yLo,z-.16],.075,.075,5)
   if(br1)addPart(woodParts,br1,0x735237)
   if(br2)addPart(woodParts,br2,0x735237)
  }
  // Longitudinal tie-girts linking consecutive tall bents for authentic stiffness.
  if(i>0&&H>4.5){
   const prevZ=2.0+(i-1)*5.5
   const midY=topY-4.3
   if(midY>kit.ground(0,(z+prevZ)/2)+.3){
    for(const side of [-1,1]){
     const lg=beamGeo([side*1.58,midY,prevZ],[side*1.58,midY,z],.095,.095,5)
     if(lg)addPart(woodParts,lg,0x5f422b)
    }
   }
  }
 }

 // 3. Heavy longitudinal stringers, pegged cedar planks and guard timbers.
 const zStart=-.5,zEnd=64.6
 const yStart=railYAt(zStart),yEnd=railYAt(zEnd)
 for(const sx of [-.84,-.60,.60,.84]){
  const str=beamGeo([sx,yStart-.22,zStart],[sx,yEnd-.22,zEnd],.115,.115,6)
  if(str)addPart(woodParts,str,0x5b3f28)
 }
 for(const gx of [-1.22,1.22]){
  const guard=beamGeo([gx,yStart+.02,zStart],[gx,yEnd+.02,zEnd],.085,.085,5)
  if(guard)addPart(woodParts,guard,0x7b583a)
 }
 for(let z=zStart;z<=zEnd;z+=.38){
  const ty=railYAt(z)-.09
  const tie=new T.BoxGeometry(2.68,.17,.37)
  tie.rotateX(-TREAD_CART_PITCH)
  tie.translate(0,ty,z)
  addPart(woodParts,tie,(floor(z*2)%2)?0x6f4e34:0x63452d)
 }
 // Square pegs and edge blocks hold down the roadway.
 for(let z=0;z<zEnd;z+=1.52)for(const x of [-1.15,1.15])
  addPart(woodParts,new T.BoxGeometry(.095,.045,.095).translate(x,railYAt(z),z),0x432d22)
 // 4. Far Lookout Platform & Wheel-Stop Bumper at Bent 12 (z = 62.6..65.8).
 const lookY=railYAt(63.4)-.04
 for(let i=0;i<10;i++){
  const plank=new T.BoxGeometry(4.4,.08,.30)
  plank.translate(0,lookY,62.7+i*.33)
  addPart(woodParts,plank,i%2?0x846040:0x765437)
 }
 // Lookout handrail posts & top rail around the far crown (open front rail for panoramic view!).
 const posts=[[-2.1,62.8],[-2.1,65.7],[0,65.7],[2.1,65.7],[2.1,62.8]]
 for(const [px,pz] of posts){
  const p=new T.BoxGeometry(.12,1.12,.12)
  p.translate(px,lookY+.56,pz)
  addPart(woodParts,p,0x64462d)
 }
 const railSegs=[
  [[-2.1,lookY+1.06,62.8],[-2.1,lookY+1.06,65.7]],
  [[-2.1,lookY+1.06,65.7],[2.1,lookY+1.06,65.7]],
  [[2.1,lookY+1.06,65.7],[2.1,lookY+1.06,62.8]]
 ]
 for(const [a,b] of railSegs){
  const rTop=beamGeo(a,b,.052,.052,6)
  const rMid=beamGeo([a[0],a[1]-.46,a[2]],[b[0],b[1]-.46,b[2]],.038,.038,5)
  if(rTop)addPart(woodParts,rTop,0x8b6747)
  if(rMid)addPart(woodParts,rMid,0x735237)
 }
 // Stout red-and-iron wheel-stop bumper at z = 64.2.
 for(const bx of [-.72,.72]){
  const b1=beamGeo([bx,lookY+.04,63.5],[bx,lookY+.88,64.45],.095,.095,6)
  const b2=beamGeo([bx,lookY+.04,65.05],[bx,lookY+.88,64.45],.095,.095,6)
  if(b1)addPart(paintParts,b1,0x8f2d22)
  if(b2)addPart(paintParts,b2,0x8f2d22)
 }
 const stopBar=new T.BoxGeometry(2.15,.22,.22)
 stopBar.translate(0,lookY+.76,64.35)
 addPart(paintParts,stopBar,0x9e3226)
 const stopPlate=new T.BoxGeometry(2.0,.14,.05)
 stopPlate.translate(0,lookY+.76,64.22)
 addPart(metalParts,stopPlate,0x363b40)

 const woodGeo=mergeParts(woodParts),paintGeo=mergeParts(paintParts),metalGeo=mergeParts(metalParts)
 disposables.push(woodGeo,paintGeo,metalGeo)
 const woodMesh=new T.Mesh(woodGeo,timberMat)
 const paintMesh=new T.Mesh(paintGeo,paintMat)
 const metalMesh=new T.Mesh(metalGeo,metalMat)
 woodMesh.receiveShadow=paintMesh.receiveShadow=metalMesh.receiveShadow=true
 host.add(woodMesh,paintMesh,metalMesh)

 // 5. The Live Moving Tread Cart (shared by both riders, Gord, and spectators!).
 const car=new T.Group()
 car.name='Tread Cart'
 car.position.set(0,railYAt(TRESTLE_Z0),TRESTLE_Z0)
 car.rotation.x=-TREAD_CART_PITCH
 host.add(car)

 // 5a. Static cart body (deck planks, teal side sills, iron straps, A-frame gallows, headlamp).
 const cWood=[],cPaint=[],cMetal=[]
 const deckY=TRESTLE_DECK_H
 // Red longitudinal & end sills.
 for(const fx of [-.78,.78]){
  const sill=new T.BoxGeometry(.13,.16,2.52)
  sill.translate(fx,deckY-.1,0)
  addPart(cPaint,sill,0x20534d)
 }
 for(const fz of [-1.22,1.22]){
  const endSill=new T.BoxGeometry(1.74,.16,.13)
  endSill.translate(0,deckY-.1,fz)
  addPart(cPaint,endSill,0x20534d)
  // Corner iron bumper plates & bolts.
  const plate=new T.BoxGeometry(1.78,.09,.04)
  plate.translate(0,deckY-.1,fz+(fz>0?.07:-.07))
  addPart(cMetal,plate,0x32373c)
 }
 // Weathered oak deck planks.
 for(let i=0;i<9;i++){
  const px=-.68+i*.17
  const plank=new T.BoxGeometry(.155,.06,2.46)
  plank.translate(px,deckY-.01,0)
  addPart(cWood,plank,i%2?0xb88044:0xa77138)
 }
 // Plaited leather lashings and brass bosses along the cart sills.
 for(const side of [-1,1])for(let j=-3;j<=3;j++){
  const z=j*.24,x=side*.89
  for(const d of [-1,1])addPart(cWood,beamGeo([x,deckY-.18,z],[x,deckY-.045,z+.11*d],.021),0xb79356)
  addPart(cMetal,new T.BoxGeometry(.054,.048,.048).translate(x,deckY-.18,z),0xe1ae53)
 }
 // Under-deck axle journals and crank case.
 for(const az of [-.74,.74]){
  for(const ax of [-.78,.78]){
   const jbox=new T.BoxGeometry(.16,.18,.22)
   jbox.translate(ax,.38,az)
   addPart(cMetal,jbox,0x2c3035)
  }
 }
 const gearBox=new T.BoxGeometry(.36,.34,.42)
 gearBox.translate(0,deckY-.16,.12)
 addPart(cMetal,gearBox,0x25282c)
 // Krell knotwork across the driving axle. The crossbars swing clear
 // above the drum, with room at both ends for the riders.
 addPart(cWood,new T.CylinderGeometry(.228,.228,.83,12).rotateZ(PI/2).translate(0,deckY+.21,0),0x64442b)
 for(let j=-3;j<=3;j++){
  const turn=new T.TorusGeometry(.228,.037,6,15).rotateY(PI/2)
  addPart(cWood,turn.translate(j*.084,deckY+.21,0),j%2?0xcea060:0x9b7339)
 }
 for(const s of [-1,1]){
  const x=s*.46
  addPart(cPaint,new T.CylinderGeometry(.267,.267,.085,12).rotateZ(PI/2).translate(x,deckY+.21,0),0x1e4946)
  for(let i=0;i<8;i++){
   const a=i*PI/4
   addPart(cMetal,beamGeo([x*1.1,deckY+.21,0],[x*1.1,deckY+.21+.22*cos(a),.22*sin(a)],.019),0xc69e56)
  }
 }
 // Central A-frame gallows supporting the walking-beam pivot at y = deckY + 1.12.
 const pivotY=deckY+1.12
 for(const fx of [-.42,.42]){
  for(const fz of [-.34,.34]){
   const leg=beamGeo([fx,deckY+.02,fz],[fx*.22,pivotY,0],.052,.052,6)
   if(leg)addPart(cPaint,leg,0x603e22)
  }
 }
 const crown=new T.BoxGeometry(.32,.18,.24)
 crown.translate(0,pivotY,0)
 addPart(cMetal,crown,0x30343a)
 const hubPin=new T.CylinderGeometry(.055,.055,.38,10)
 hubPin.rotateZ(PI/2);hubPin.translate(0,pivotY,0)
 addPart(cMetal,hubPin,0xc7983e)
 // Bow brass rail lantern on deck corner.
 const lampBase=new T.CylinderGeometry(.09,.11,.24,10)
 lampBase.translate(.64,deckY+.14,1.08)
 addPart(cMetal,lampBase,0x2f3338)
 const lampCap=new T.ConeGeometry(.12,.09,10)
 lampCap.translate(.64,deckY+.30,1.08)
 addPart(cMetal,lampCap,0x2f3338)

 const cWoodGeo=mergeParts(cWood),cPaintGeo=mergeParts(cPaint),cMetalGeo=mergeParts(cMetal)
 disposables.push(cWoodGeo,cPaintGeo,cMetalGeo)
 const cWoodM=new T.Mesh(cWoodGeo,timberMat)
 const cPaintM=new T.Mesh(cPaintGeo,paintMat)
 const cMetalM=new T.Mesh(cMetalGeo,metalMat)
 cWoodM.castShadow=cPaintM.castShadow=cMetalM.castShadow=true
 car.add(cWoodM,cPaintM,cMetalM)

 // Warm glowing lamp glass (bright at dusk/night).
 const glassGeo=new T.CylinderGeometry(.072,.072,.12,10)
 const glassMat=new T.MeshBasicMaterial({color:0xffe49c,transparent:true,opacity:.2})
 const lampGlass=new T.Mesh(glassGeo,glassMat)
 lampGlass.position.set(.64,deckY+.21,1.08)
 car.add(lampGlass)
 disposables.push(glassGeo,glassMat)

 // 5b. Two rotating wheelsets (front & rear spoked wheels on solid axles).
 const wheelSets=[]
 for(const az of [-.74,.74]){
  const wsParts=[]
  const axle=new T.CylinderGeometry(.044,.044,1.66,10)
  axle.rotateZ(PI/2)
  addPart(wsParts,axle,0x30343a)
  buildSpokedWheel(wsParts,-.72,0,-1)
  buildSpokedWheel(wsParts,.72,0,1)
  const wsGeo=mergeParts(wsParts)
  disposables.push(wsGeo)
  const ws=new T.Mesh(wsGeo,metalMat)
  ws.position.set(0,.34,az)
  ws.castShadow=true
  car.add(ws)
  wheelSets.push(ws)
 }

 // 5c. Carved oak rocker with two ash grips, centred on the riders’ hands.
 const rocker=new T.Group()
 rocker.position.set(0,pivotY,0)
 car.add(rocker)
 const rMetal=[],rPaint=[],rWood=[]
 for(const end of [-1,1]){
  addPart(rWood,beamGeo([0,0,0],[0,0,end*.66],.065,.065,8),0x864825)
  for(const side of [-1,1]){
   const tip=[side*.47,0,end*.66],knee=[side*.2,.11,end*.43]
   addPart(rPaint,beamGeo([0,0,0],knee,.045,.045,6),0x245852)
   addPart(rWood,beamGeo(knee,tip,.043,.043,6),0xbf8b48)
   const ferrule=new T.CylinderGeometry(.046,.046,.054,8).rotateZ(PI/2)
   addPart(rMetal,ferrule.translate(side*.47,0,end*.66),0xd6ae63)
  }
 }
 const pivotBoss=new T.CylinderGeometry(.085,.085,.22,12)
 pivotBoss.rotateZ(PI/2)
 addPart(rMetal,pivotBoss,0xc7983e)
 for(const fz of [-1,1]){
  const yoke=new T.BoxGeometry(.14,.09,.28)
  yoke.translate(0,0,fz*.62)
  addPart(rPaint,yoke,0x9c3224)
  // Wide crossbar steel core + warm turned ash handgrips on both sides!
  const rod=new T.CylinderGeometry(.024,.024,1.06,8)
  rod.rotateZ(PI/2);rod.translate(0,0,fz*.66)
  addPart(rMetal,rod,0x454b52)
  for(const fx of [-.28,.28]){
   const grip=new T.CylinderGeometry(.033,.033,.34,10)
   grip.rotateZ(PI/2);grip.translate(fx,0,fz*.66)
   addPart(rWood,grip,0xc69358)
  }
 }
 const rMetalGeo=mergeParts(rMetal),rPaintGeo=mergeParts(rPaint),rWoodGeo=mergeParts(rWood)
 disposables.push(rMetalGeo,rPaintGeo,rWoodGeo)
 rocker.add(new T.Mesh(rMetalGeo,metalMat),new T.Mesh(rPaintGeo,paintMat),new T.Mesh(rWoodGeo,timberMat))

 // 5d. Vertical connecting crank rod from walking beam down to gear box.
 const rodGeo=new T.CylinderGeometry(.024,.024,1.0,8)
 rodGeo.translate(0,-.5,0)
 disposables.push(rodGeo)
 const crankRod=new T.Mesh(rodGeo,metalMat)
 crankRod.position.set(.10,pivotY,0)
 car.add(crankRod)

 // 5e. Pivoting Iron Hand-Brake Lever & Brake Shoe Linkage on starboard edge.
 const brakeGroup=new T.Group()
 brakeGroup.position.set(.74,deckY+.02,-.28)
 car.add(brakeGroup)
 const bMetal=[],bPaint=[]
 const bBar=new T.BoxGeometry(.036,.88,.052)
 bBar.translate(0,.44,0)
 addPart(bMetal,bBar,0x33373d)
 const bGrip=new T.CylinderGeometry(.028,.028,.16,8)
 bGrip.translate(0,.88,0)
 addPart(bPaint,bGrip,0x9e3123)
 const bGeoM=mergeParts(bMetal),bGeoP=mergeParts(bPaint)
 disposables.push(bGeoM,bGeoP)
 brakeGroup.add(new T.Mesh(bGeoM,metalMat),new T.Mesh(bGeoP,paintMat))

 onKitClose(kit,()=>{
  host.removeFromParent()
  for(const d of disposables)d.dispose()
 })

 let lastJoint=-1,lastBrakeSnd=-9
 kit.turn=({g,state,night})=>{
  const t=g.w.time,st=state?.state?.[s.id+'.trolley']
  const pos=treadCartPos(st,t)
  car.position.set(0,baseY+pos.railY,pos.z)
  rocker.rotation.x=pos.beam
  for(const ws of wheelSets)ws.rotation.x=pos.wheelAngle
  // Connecting rod follows walking beam arm at z = +0.44.
  const hz=cos(pos.beam)*.44,hy=pivotY-sin(pos.beam)*.44
  const dy=hy-(deckY-.08),dz=hz-.12
  crankRod.position.set(.10,hy,hz)
  crankRod.rotation.x=-Math.atan2(dz,dy)
  crankRod.scale.y=Math.hypot(dy,dz)
  // Brake lever pulls back crisply when braking.
  brakeGroup.rotation.x=pos.brake?-.52:.08
  glassMat.opacity=night>.08?.92:.18
  // Subtle plank rattle & brake-shoe squeal heard by riders and nearby spectators.
  const joint=floor(pos.z/5.5)
  if(pos.active&&abs(pos.v)>1.4&&joint!==lastJoint){
   lastJoint=joint
   const at=car.getWorldPosition(new T.Vector3())
   g.sound?.emit('metal',{at:{x:at.x,y:at.y,z:at.z},v:min(.32,.12+abs(pos.v)*.022),rate:.62+abs(pos.v)*.025,r:48})
  }
  if(pos.brake&&abs(pos.v)>1.6&&t-lastBrakeSnd>.65){
   lastBrakeSnd=t
   const at=car.getWorldPosition(new T.Vector3())
   g.sound?.emit('metal',{at:{x:at.x,y:at.y,z:at.z},v:.28,rate:1.68,r:44})
  }
 }
}
