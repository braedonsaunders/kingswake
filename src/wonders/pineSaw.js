// The Fallen Pine & Two-Player Crosscut "Misery Whip" Saw.
// A giant wind-thrown white pine blocking the granite bush road, a six-foot
// two-handled steel crosscut saw riding live in the deepening kerf, flying
// pine sawdust puffs, and a clean split roll uncovering the survey stake underneath.
import * as T from 'three'
import {
 addPart,mergeParts,beamGeo,onKitClose,
 sharedTimberMaterial,sharedMetalMaterial,sharedPaintedWoodMaterial
} from './stopArt.js'
import {sawPos} from '../../shared/pair.js'

const {PI,sin,cos,abs,min,max}=Math

function buildLogHalf(barkParts,heartParts,zStart,zEnd,rStart,rEnd,cutAtStart){
 const len=abs(zEnd-zStart),midZ=(zStart+zEnd)/2
 // Tapered bark trunk along Z (cylinder along Y rotated +PI/2 around X).
 const trunk=new T.CylinderGeometry(rEnd,rStart,len,16,4,true)
 trunk.rotateX(PI/2)
 trunk.translate(0,0,midZ)
 addPart(barkParts,trunk,0x5a412d)
 // Outer rough bark ridges along the log for crisp close-up texture.
 for(let i=0;i<8;i++){
  const a=i*PI/4+.18,rm=(rStart+rEnd)*.49
  const ridge=beamGeo([rm*cos(a),rm*sin(a),zStart+.15],[rm*cos(a),rm*sin(a),zEnd-.15],.045,.045,5)
  if(ridge)addPart(barkParts,ridge,i%2?0x493322:0x654933)
 }
 // Fresh bright golden pine heartwood cut face at the kerf.
 const rCut=cutAtStart?rStart:rEnd
 const zCut=cutAtStart?zStart:zEnd
 const face=new T.CylinderGeometry(rCut*.97,rCut*.97,.03,16)
 face.rotateX(PI/2)
 face.translate(0,0,zCut+(cutAtStart?.015:-.015))
 addPart(heartParts,face,0xe2bf7d)
 const core=new T.CylinderGeometry(rCut*.48,rCut*.48,.034,12)
 core.rotateX(PI/2)
 core.translate(0,0,zCut+(cutAtStart?.016:-.016))
 addPart(heartParts,core,0xc69652)
 // Opposite rough end cap.
 const rFar=cutAtStart?rEnd:rStart
 const zFar=cutAtStart?zEnd:zStart
 const endCap=new T.CylinderGeometry(rFar*.96,rFar*.96,.04,12)
 endCap.rotateX(PI/2)
 endCap.translate(0,0,zFar)
 addPart(barkParts,endCap,0x4a3424)
}

export function fallenPineSaw(m,far,kit){
 const s=kit?.site
 const baseY=kit?.ground?kit.ground(0,0):0
 if(far){
  m.beam('plain',0x5a412d,[0,.48,-5],[0,.42,5],.48)
  m.box('plain',0x8d959c,0,.95,0,2.1,.14,.04)
  return
 }

 const host=new T.Group()
 host.name='Fallen Pine Crosscut Saw'
 kit.root.add(host)

 const disposables=[]
 const barkMat=sharedTimberMaterial({roughness:.92,name:'pine-saw-bark'})
 const heartMat=sharedTimberMaterial({roughness:.76,name:'pine-saw-heart'})
 const metalMat=sharedMetalMaterial({metalness:.72,roughness:.32,name:'pine-saw-steel'})
 const paintMat=sharedPaintedWoodMaterial({roughness:.78,name:'pine-saw-paint'})

 // 1. Static butt half of the fallen white pine (z = -5.2 to -0.025) + upturned mossy rootball.
 const southBark=[],southHeart=[]
 buildLogHalf(southBark,southHeart,-5.2,-.025,.58,.49,false)
 // Upturned jagged root spurs at z = -5.2.
 for(let i=0;i<7;i++){
  const a=i*2*PI/7+.2
  const rOut=1.05+(i%2)*.38
  const root=beamGeo([0,.15,-5.1],[rOut*cos(a),.25+rOut*sin(a)*.75,-5.65-(i%3)*.22],.12,.12,6)
  if(root)addPart(southBark,root,i%2?0x4f3826:0x634832)
 }
 // Two sturdy hemlock skids wedging the trunk on the granite bush road.
 for(const sz of [-2.4,-1.0]){
  const skid=new T.BoxGeometry(1.5,.14,.22)
  skid.translate(0,-.42,sz)
  addPart(southBark,skid,0x6e5138)
 }
 const southBarkGeo=mergeParts(southBark),southHeartGeo=mergeParts(southHeart)
 disposables.push(southBarkGeo,southHeartGeo)
 const southGroup=new T.Group()
 southGroup.position.set(0,baseY+.52,0)
 const sbMesh=new T.Mesh(southBarkGeo,barkMat),shMesh=new T.Mesh(southHeartGeo,heartMat)
 sbMesh.castShadow=sbMesh.receiveShadow=shMesh.receiveShadow=true
 southGroup.add(sbMesh,shMesh)
 host.add(southGroup)

 // 2. Mobile crown half of the fallen white pine (z = +0.025 to +5.1) ; rolls aside when cut through!
 const northBark=[],northHeart=[]
 buildLogHalf(northBark,northHeart,.025,5.1,.49,.36,true)
 // Snapped upper pine boughs near z = +3.5..+5.1.
 for(const [bx,by,bz,tx,ty,tz] of [
  [.15,.22,3.4,1.35,.55,4.3],[-.18,.18,3.9,-1.4,.42,4.8],[.08,.28,4.6,.65,.88,5.6],[-.12,.12,4.8,-.9,.3,5.8]
 ]){
  const limb=beamGeo([bx,by,bz],[tx,ty,tz],.075,.075,5)
  if(limb)addPart(northBark,limb,0x553d29)
 }
 const northBarkGeo=mergeParts(northBark),northHeartGeo=mergeParts(northHeart)
 disposables.push(northBarkGeo,northHeartGeo)
 const northGroup=new T.Group()
 northGroup.position.set(0,baseY+.52,0)
 const nbMesh=new T.Mesh(northBarkGeo,barkMat),nhMesh=new T.Mesh(northHeartGeo,heartMat)
 nbMesh.castShadow=nbMesh.receiveShadow=nhMesh.receiveShadow=true
 northGroup.add(nbMesh,nhMesh)
 host.add(northGroup)

 // 3. Unearthed Surveyor's Brass-Capped Road Stake & Cedar Wedge Box beneath the log at (0, 0.35)!
 const stakeMetal=[],stakeWood=[]
 const post=new T.BoxGeometry(.16,.62,.16)
 post.translate(0,.31,.38)
 addPart(stakeWood,post,0x7d5837)
 const brassCap=new T.CylinderGeometry(.095,.105,.07,10)
 brassCap.translate(0,.64,.38)
 addPart(stakeMetal,brassCap,0xd4a442)
 const wedge=new T.ConeGeometry(.09,.24,4)
 wedge.rotateZ(PI/2);wedge.translate(.36,.08,.48)
 addPart(stakeMetal,wedge,0x545b63)
 const stakeMGeo=mergeParts(stakeMetal),stakeWGeo=mergeParts(stakeWood)
 disposables.push(stakeMGeo,stakeWGeo)
 const stakeGroup=new T.Group()
 stakeGroup.position.set(0,baseY,0)
 stakeGroup.add(new T.Mesh(stakeWGeo,heartMat),new T.Mesh(stakeMGeo,metalMat))
 stakeGroup.visible=false
 host.add(stakeGroup)

 // 4. Growing golden pine sawdust mounds on both sides of the kerf.
 const dustGeo=new T.ConeGeometry(.38,.22,12)
 dustGeo.scale(1.15,1,.75)
 disposables.push(dustGeo)
 const dustMat=new T.MeshStandardMaterial({color:0xe5c47c,roughness:.96,metalness:0})
 disposables.push(dustMat)
 const dustL=new T.Mesh(dustGeo,dustMat),dustR=new T.Mesh(dustGeo,dustMat)
 dustL.position.set(-.58,baseY+.04,0)
 dustR.position.set(.58,baseY+.04,0)
 host.add(dustL,dustR)

 // 5. Six-foot Two-Handled Steel Crosscut "Misery Whip" Saw riding live in the kerf!
 const sawGroup=new T.Group()
 sawGroup.position.set(0,baseY+.98,0)
 host.add(sawGroup)
 const bladeParts=[],handleParts=[],paintParts=[]
 // Crescent-bellied steel blade (2.06 m long x 0.14 m high x 0.014 m thick) + lance teeth along bottom.
 const blade=new T.BoxGeometry(2.04,.13,.014)
 blade.translate(0,.02,0)
 addPart(bladeParts,blade,0xb6bfc7)
 for(let i=-12;i<=12;i++){
  const tooth=new T.ConeGeometry(.024,.045,3)
  tooth.rotateX(PI);tooth.translate(i*.078,-.062,0)
  addPart(bladeParts,tooth,0xd0d8e0)
 }
 // Two upright turned beechwood handles with steel loop ferrules at x = +-1.02 m!
 for(const fx of [-1,1]){
  const hx=fx*1.02
  const ferrule=new T.CylinderGeometry(.026,.028,.09,8)
  ferrule.translate(hx,.06,0)
  addPart(bladeParts,ferrule,0x3c4147)
  const collar=new T.BoxGeometry(.09,.06,.038)
  collar.translate(hx,.02,0)
  addPart(bladeParts,collar,0x494f56)
  const grip=new T.CylinderGeometry(.024,.028,.34,10)
  grip.translate(hx,.25,0)
  addPart(handleParts,grip,0xc69458)
  const knob=new T.SphereGeometry(.032,8,6)
  knob.translate(hx,.42,0)
  addPart(paintParts,knob,0x8f2e22)
 }
 const bladeGeo=mergeParts(bladeParts),handleGeo=mergeParts(handleParts),sPaintGeo=mergeParts(paintParts)
 disposables.push(bladeGeo,handleGeo,sPaintGeo)
 const bladeM=new T.Mesh(bladeGeo,metalMat)
 const handleM=new T.Mesh(handleGeo,heartMat)
 const paintM=new T.Mesh(sPaintGeo,paintMat)
 bladeM.castShadow=handleM.castShadow=true
 sawGroup.add(bladeM,handleM,paintM)

 // 6. Bursting golden sawdust spray particles (24 tiny wood-chip specs spraying out of the kerf on each pull!).
 const CHIP_N=24
 const chipGeo=new T.BoxGeometry(.028,.02,.024)
 const chipMat=new T.MeshBasicMaterial({color:0xf2d58f})
 const chips=new T.InstancedMesh(chipGeo,chipMat,CHIP_N)
 chips.frustumCulled=false
 host.add(chips)
 disposables.push(chipGeo,chipMat)
 const dummy=new T.Object3D(),zero=new T.Matrix4().makeScale(0,0,0)

 onKitClose(kit,()=>{
  host.removeFromParent()
  for(const d of disposables)d.dispose()
 })

 let burstAt=-99,burstDir=1,lastSawX=0
 kit.turn=({g,state})=>{
  const t=g.w.time,st=state?.state?.[s.id+'.saw']
  const pos=sawPos(st,t)
  // Detect stroke pull direction to trigger golden sawdust spray!
  if(abs(pos.x-lastSawX)>.12){
   burstAt=t
   burstDir=pos.x>lastSawX?1:-1
   lastSawX=pos.x
  }
  const splitK=pos.split?min(1,max(0,(t-(st?.splitAt??t))/.85)):0
  const ease=splitK*splitK*(3-2*splitK)
  // Cut crown half rolls cleanly aside once severed through!
  northGroup.position.set(ease*1.28,baseY+.52-ease*.06,ease*.28)
  northGroup.rotation.set(0,ease*.24,-ease*1.32)
  // Kerf deepens: saw rides smoothly down from top of bark (y = +0.96) to bottom (y = +0.16).
  sawGroup.visible=!pos.split||ease<.25
  sawGroup.position.set(pos.x,baseY+.96-pos.c*.82,0)
  // Reveal the brass-capped survey stake underneath once the trunk rolls clear!
  stakeGroup.visible=ease>.35
  // Sawdust mounds swell steadily as the cut deepens!
  const dScale=.22+pos.c*.95
  dustL.scale.set(dScale,dScale,dScale)
  dustR.scale.set(dScale,dScale,dScale)
  dustL.position.y=baseY+.02+.06*pos.c
  dustR.position.y=baseY+.02+.06*pos.c
  // Animate flying pine sawdust chips for 0.55 s after each pull stroke.
  const age=t-burstAt
  for(let i=0;i<CHIP_N;i++){
   if(age<0||age>.55||pos.split){
    chips.setMatrixAt(i,zero)
    continue
   }
   const frac=age/.55
   const side=i%3===0?-burstDir:burstDir
   const spread=((i*17)%11)/11-.5
   const spd=1.15+(i%5)*.26
   const x=side*(.48+spd*age)
   const y=baseY+.92-pos.c*.78+(.45+(i%4)*.12)*age-2.4*age*age
   const z=spread*.45
   const sc=(1-frac*.75)*(.7+(i%3)*.25)
   dummy.position.set(x,max(baseY+.02,y),z)
   dummy.rotation.set(age*8+i,age*6+i,0)
   dummy.scale.set(sc,sc,sc)
   dummy.updateMatrix()
   chips.setMatrixAt(i,dummy.matrix)
  }
  chips.instanceMatrix.needsUpdate=true
 }
}
