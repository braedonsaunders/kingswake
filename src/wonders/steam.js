import * as T from 'three'
import {brass,iron,sides,tau} from '../portsMason.js'
import {age} from './ironwork.js'
import {
 addPart,mergeParts,onKitClose,
 sharedMetalMaterial,sharedTimberMaterial,sharedSteamGaugeMaterial,makeGraniteInstanced
} from './stopArt.js'

const {sin,cos,PI,min,max,abs}=Math
const soot=0x231f1e,rust=0x8e4728,red=0xa44026,copper=0xc67237
// The shell lies along the keel, with the firebox looking up the bank.
function plate(b,c,x,y,z,r,n=20){
 for(let j=0;j<n;j++){
  const edge=k=>[x+r*cos(k*tau/n),y+r*sin(k*tau/n),z]
  b.face('plain',c,[x,y,z],edge(j),edge(j+1))
 }
}
function boilerFar(m){
 const b=m.at(0,.74,0)
 b.tube('plain',rust,[[0,0,-2.16],[0,0,-1.97],[0,0,1.85]],.89,14)
 plate(b,0x703926,0,0,1.866,.88,14)
 plate(b.at(0,0,-2.16,PI),iron,0,0,0,.89,14)
 for(const z of [-2.16,-1.13,.39,1.74])b.tube('plain',iron,[[0,0,z],[0,0,z+.12]],.918,14)
 for(const f of sides)b.box('plain',iron,f*.81,-.58,.3,.16,.34,3.72)
 b.round('plain',soot,0,.74,-1.36,.43,.39,.29)
 b.tube('plain',iron,[[0,1,-1.36],[0,1.92,-1.36],[.33,2.66,-1.42],[.33,3,-1.42]],.262,10)
 b.round('plain',iron,0,.71,.41,.4,.4,.36)
 b.round('plain',brass,0,1.25,.41,.083,.27)
 b.box('plain',soot,0,-.5,1.88,1.13,1,.096)
}

export function boiler(m,far,kit){
 if(far||!kit){boilerFar(m);return}
 const host=new T.Group()
 host.name='Alligator boiler'
 host.position.set(m.x,m.y,m.z)
 host.rotation.y=m.a
 kit.root.add(host)

 const disposables=[]
 const metalMat=sharedMetalMaterial()
 const dialMat=sharedSteamGaugeMaterial()

 // 1. Static riveted wrought-iron boiler shell, dished end plates, lap-seam bands,
 // domed iron rivets, oxidized copper feed pipes, stack, steam dome & brass pressure gauge casing.
 const mParts=[]
 const yC=0.74
 const rustPlate=0x76432d,darkIron=0x383432,sootIron=0x23201f,rivetCol=0x82513a
 const agedCopper=0x9c623d,dullBrass=0xb89c54,oxideRed=0x8a3125,bluedSteel=0x222c38

 // Main horizontal boiler drum (smooth 28-segment cylinder with lower-belly AO darkening).
 const drum=new T.CylinderGeometry(0.89,0.89,4.02,28,4,false)
 drum.rotateX(PI/2)
 drum.translate(0,yC,-0.15)
 addPart(mParts,drum,rustPlate,(_,py)=>{
  const u=max(0,min(1,(py-(yC-0.89))/1.78))
  return 0.68+0.34*u
 })

 // Slightly dished forged front & rear boiler tube-sheet heads.
 const frontHead=new T.SphereGeometry(0.88,24,10,0,PI*2,0,PI*0.36)
 frontHead.rotateX(PI/2)
 frontHead.scale(1,1,0.22)
 frontHead.translate(0,yC,1.79)
 addPart(mParts,frontHead,0x643827,(_,py)=>0.72+0.30*max(0,min(1,(py-(yC-0.89))/1.78)))

 const rearHead=new T.SphereGeometry(0.88,24,10,0,PI*2,0,PI*0.36)
 rearHead.rotateX(-PI/2)
 rearHead.scale(1,1,0.22)
 rearHead.translate(0,yC,-2.09)
 addPart(mParts,rearHead,darkIron)

 // Four riveted lap-seam boiler wrapper straps + low-profile hammered round rivet heads.
 for(const z of [-2.12,-1.10,0.40,1.75]){
  const strap=new T.CylinderGeometry(0.914,0.914,0.135,28,1,true)
  strap.rotateX(PI/2)
  strap.translate(0,yC,z)
  addPart(mParts,strap,0x4c3a32,(_,py)=>0.70+0.32*max(0,min(1,(py-(yC-0.91))/1.82)))
  // Bevelled edge rings on each strap.
  for(const dz of [-0.068,0.068]){
   const lip=new T.TorusGeometry(0.904,0.011,6,28)
   lip.translate(0,yC,z+dz)
   addPart(mParts,lip,darkIron)
  }
  // 22 small authentic domed iron rivets spaced neatly around the exposed upper/side arc.
  for(let i=0;i<22;i++){
   const a=-0.52+i*(PI+1.04)/21
   const rx=0.916*cos(a),ry=yC+0.916*sin(a)
   const riv=new T.SphereGeometry(0.022,7,5)
   riv.scale(0.85,0.85,0.65)
   riv.rotateZ(a)
   riv.translate(rx,ry,z)
   addPart(mParts,riv,rivetCol)
  }
 }

 // Forged cast-iron cradle saddle brackets gripping the lower shell above the granite boulders.
 for(const f of sides){
  for(const cz of [-1.05,0.95]){
   const br=new T.BoxGeometry(0.24,0.26,0.46)
   br.rotateZ(f*0.35)
   br.translate(f*0.76,0.18,cz)
   addPart(mParts,br,darkIron)
  }
  // Oxidized copper side water-feed & stay-pipes with brass flange unions.
  const pCurve=new T.CatmullRomCurve3([
   new T.Vector3(0.90*f,yC+0.04,-1.64),
   new T.Vector3(0.95*f,yC+0.21,-1.40),
   new T.Vector3(0.95*f,yC+0.21,1.42),
   new T.Vector3(0.76*f,yC+0.29,1.88),
   new T.Vector3(0.64*f,yC+0.44,1.94)
  ])
  addPart(mParts,new T.TubeGeometry(pCurve,18,0.044,10,false),agedCopper)
  for(const uz of [-1.36,0.0,1.40]){
   const union=new T.CylinderGeometry(0.064,0.064,0.07,10)
   union.rotateX(PI/2)
   union.translate(0.95*f,yC+0.21,uz)
   addPart(mParts,union,dullBrass)
  }
 }

 // Cast-iron firebox surround frame with warm rust patina, edge-lit bevel flange & corner bolts.
 const fbBack=new T.BoxGeometry(1.16,1.02,0.11)
 fbBack.translate(0,yC-0.02,1.86)
 addPart(mParts,fbBack,0x342924)
 // Raised weathered cast-iron firebox doorframe lip + brighter worn-rust edge highlight + 8 hex bolts!
 for(const [bx,by,bw,bh] of [
  [0,yC+0.47,1.22,0.10],[0,yC-0.51,1.22,0.10],
  [-0.56,yC-0.02,0.10,1.02],[0.56,yC-0.02,0.10,1.02]
 ]){
  const fbar=new T.BoxGeometry(bw,bh,0.09)
  fbar.translate(bx,by,1.91)
  addPart(mParts,fbar,0x6e4736,(_,py)=>0.84+0.20*max(0,min(1,(py-(yC-0.55))/1.10)))
 }
 // Thin edge-lit cast flange bead catching sky/sun light around the firebox perimeter.
 for(const [bx,by,bw,bh] of [
  [0,yC+0.515,1.24,0.022],[0,yC-0.555,1.24,0.022],
  [-0.605,yC-0.02,0.022,1.08],[0.605,yC-0.02,0.022,1.08]
 ]){
  const edge=new T.BoxGeometry(bw,bh,0.024)
  edge.translate(bx,by,1.955)
  addPart(mParts,edge,0xa47c62)
 }
 for(const bx of [-0.56,0.56])for(const by of [yC+0.46,yC,yC-0.48]){
  const fbBolt=new T.CylinderGeometry(0.022,0.022,0.028,6)
  fbBolt.rotateX(PI/2)
  fbBolt.translate(bx,by,1.962)
  addPart(mParts,fbBolt,0xb58662)
 }
 // Recessed ash-pit grate bars inside the mouth.
 for(let g=-3;g<=3;g++){
  const grate=new T.BoxGeometry(0.036,0.52,0.03)
  grate.translate(g*0.125,yC-0.12,1.915)
  addPart(mParts,grate,0x1d1a19)
 }

 // Smokestack base collar, riveted iron flue & flared rain crown.
 const stackBase=new T.CylinderGeometry(0.32,0.44,0.38,16)
 stackBase.translate(0,yC+0.92,-1.36)
 addPart(mParts,stackBase,sootIron)
 const stackCurve=new T.CatmullRomCurve3([
  new T.Vector3(0,yC+1.04,-1.36),
  new T.Vector3(0,yC+1.92,-1.36),
  new T.Vector3(0.31,yC+2.68,-1.42),
  new T.Vector3(0.33,yC+3.02,-1.42)
 ])
 addPart(mParts,new T.TubeGeometry(stackCurve,14,0.245,16,false),darkIron)
 const stackCrown=new T.TorusGeometry(0.27,0.042,8,16)
 stackCrown.rotateX(PI/2)
 stackCrown.translate(0.33,yC+2.96,-1.42)
 addPart(mParts,stackCrown,rustPlate)

 // Steam dome, dull-brass safety whistle & spoked oxide-red cast-iron stop-valve wheel.
 const dome=new T.CylinderGeometry(0.36,0.40,0.42,18)
 dome.translate(0,yC+0.92,0.41)
 addPart(mParts,dome,darkIron)
 const domeCap=new T.SphereGeometry(0.36,18,8,0,PI*2,0,PI*0.5)
 domeCap.scale(1,0.45,1)
 domeCap.translate(0,yC+1.13,0.41)
 addPart(mParts,domeCap,rustPlate)
 const whistle=new T.CylinderGeometry(0.068,0.074,0.30,14)
 whistle.translate(0,yC+1.36,0.41)
 addPart(mParts,whistle,dullBrass)
 const wheelRim=new T.TorusGeometry(0.165,0.022,8,18)
 wheelRim.rotateX(PI/2)
 wheelRim.translate(0,yC+1.52,0.41)
 addPart(mParts,wheelRim,oxideRed)
 for(let sp=0;sp<4;sp++){
  const spoke=new T.CylinderGeometry(0.012,0.012,0.32,6)
  spoke.rotateZ(PI/2)
  spoke.rotateY(sp*PI/4)
  spoke.translate(0,yC+1.52,0.41)
  addPart(mParts,spoke,oxideRed)
 }

 // Oxidized copper gauge siphon pipe & turned dull-brass circular steam pressure gauge housing.
 const gPipe=new T.CatmullRomCurve3([
  new T.Vector3(0.61,yC+0.38,1.88),
  new T.Vector3(0.61,yC+0.78,1.89),
  new T.Vector3(0.45,yC+0.98,1.89),
  new T.Vector3(0.35,yC+1.04,1.89)
 ])
 addPart(mParts,new T.TubeGeometry(gPipe,12,0.036,10,false),agedCopper)
 const gx=0.35,gy=yC+1.055,gz=1.90
 const gDrum=new T.CylinderGeometry(0.242,0.242,0.13,26)
 gDrum.rotateX(PI/2)
 gDrum.translate(gx,gy,gz-0.02)
 addPart(mParts,gDrum,dullBrass)
 const gBezel=new T.TorusGeometry(0.236,0.022,10,28)
 gBezel.translate(gx,gy,gz+0.048)
 addPart(mParts,gBezel,dullBrass)
 // 3D blued-steel pressure pointer needle (resting near 18 PSI cold residual) + brass boss.
 const needlePts=new Float32Array([
  -0.012,-0.042,0,  0.012,-0.042,0,  0,0.175,0
 ])
 const needle=new T.BufferGeometry()
 needle.setAttribute('position',new T.BufferAttribute(needlePts,3))
 needle.computeVertexNormals()
 needle.rotateZ(1.92) // pointing cleanly down-left toward ~15-20 PSI
 needle.translate(gx,gy,gz+0.058)
 addPart(mParts,needle,bluedSteel)
 const boss=new T.CylinderGeometry(0.024,0.028,0.018,12)
 boss.rotateX(PI/2)
 boss.translate(gx,gy,gz+0.060)
 addPart(mParts,boss,dullBrass)

 const staticGeo=mergeParts(mParts)
 disposables.push(staticGeo)
 const staticMesh=new T.Mesh(staticGeo,metalMat)
 staticMesh.castShadow=true
 staticMesh.receiveShadow=true
 host.add(staticMesh)

 // 2. Baked-enamel 0-120 PSI steam gauge dial face (1 non-shadow draw).
 const dialGeo=new T.CircleGeometry(0.220,28)
 disposables.push(dialGeo)
 const dialMesh=new T.Mesh(dialGeo,dialMat)
 dialMesh.position.set(gx,gy,gz+0.051)
 dialMesh.castShadow=false
 dialMesh.receiveShadow=true
 host.add(dialMesh)

 // 3. Genuine Lake Nipissing granite cradle boulders (1 InstancedMesh draw, wildRocks.js).
 const boulders=makeGraniteInstanced([
  {x:-0.92,y:-0.04,z:1.02,sx:0.52,sy:0.38,sz:0.64,ry:0.42},
  {x: 0.92,y:-0.04,z:1.02,sx:0.54,sy:0.36,sz:0.62,ry:2.15},
  {x:-0.94,y:-0.06,z:-1.08,sx:0.58,sy:0.40,sz:0.72,ry:1.28},
  {x: 0.94,y:-0.06,z:-1.08,sx:0.55,sy:0.38,sz:0.68,ry:3.85}
 ],{seed:419,detail:3,castShadow:false,name:'Boiler granite cradles'})
 host.add(boulders)

 // 4. Hinged rust-patinated & edge-lit cast-iron firebox door (1 merged moving mesh).
 const door=new T.Group()
 door.position.set(-0.46,yC-0.02,1.96)
 const dParts=[]
 // Main bevelled heavy rust-patinated cast-iron door leaf (reads cleanly even in shade!).
 const dLeaf=new T.BoxGeometry(0.96,0.84,0.065)
 dLeaf.translate(0.46,0,0)
 addPart(dParts,dLeaf,0x6e4a39,(_,py)=>0.86+0.20*max(0,min(1,(py+0.42)/0.84)))
 // Worn metallic edge-light bevel frame around all four borders of the door leaf!
 for(const [ex,ey,ew,eh] of [
  [0.46,0.405,0.96,0.028],[0.46,-0.405,0.96,0.028],
  [-0.005,0,0.028,0.84],[0.925,0,0.028,0.84]
 ]){
  const rim=new T.BoxGeometry(ew,eh,0.032)
  rim.translate(ex,ey,0.028)
  addPart(dParts,rim,0xa8846a)
 }
 // Raised inner cast-iron firebox door panel with warm rust-oxide wash & worn top lip.
 const dPanel=new T.BoxGeometry(0.80,0.68,0.038)
 dPanel.translate(0.46,0,0.036)
 addPart(dParts,dPanel,0x82553f,(px,py)=>0.84+0.18*max(0,min(1,(py+0.34)/0.68))+0.08*sin(px*11+py*9))
 // Raised edge-lit louver-box bezel framing the 6 recessed draft-damper vents!
 for(const [lx,ly,lw,lh] of [
  [0.46,0.145,0.62,0.026],[0.46,-0.185,0.62,0.026],
  [0.16,-0.02,0.026,0.34],[0.76,-0.02,0.026,0.34]
 ]){
  const lBezel=new T.BoxGeometry(lw,lh,0.028)
  lBezel.translate(lx,ly,0.060)
  addPart(dParts,lBezel,0xb28a6c)
 }
 // 6 dark recessed draft-damper louver slots with bright rust-worn slat ribs between them.
 for(let j=0;j<6;j++){
  const slot=new T.BoxGeometry(0.050,0.29,0.022)
  slot.translate(0.22+0.096*j,-0.02,0.058)
  addPart(dParts,slot,0x221b18)
  if(j<5){
   const rib=new T.BoxGeometry(0.030,0.29,0.026)
   rib.translate(0.268+0.096*j,-0.02,0.062)
   addPart(dParts,rib,0x9e7154)
  }
 }
 // Pair of forged rust-patinated iron strap hinges with cylindrical knuckle barrels & bright rivets.
 for(const f of sides){
  const hy=f*0.26
  const strap=new T.BoxGeometry(0.46,0.074,0.030)
  strap.translate(0.21,hy,0.064)
  addPart(dParts,strap,0x985b3b)
  const knuckle=new T.CylinderGeometry(0.048,0.048,0.165,12)
  knuckle.translate(0,hy,0.040)
  addPart(dParts,knuckle,0x785d4d)
  for(const rx of [0.14,0.34]){
   const hr=new T.SphereGeometry(0.019,7,5)
   hr.translate(rx,hy,0.080)
   addPart(dParts,hr,0xc49c68)
  }
 }
 // Wrought-iron latch bar, catch keeper & turned dull-brass cool-touch handle.
 const latch=new T.BoxGeometry(0.52,0.066,0.036)
 latch.translate(0.86,0.0,0.074)
 addPart(dParts,latch,0x8c705c)
 const keeper=new T.BoxGeometry(0.07,0.14,0.052)
 keeper.translate(0.95,0.0,0.064)
 addPart(dParts,keeper,0xa6866c)
 const handleNeck=new T.CylinderGeometry(0.022,0.022,0.07,8)
 handleNeck.rotateX(PI/2)
 handleNeck.translate(1.06,0.0,0.096)
 addPart(dParts,handleNeck,0x9c806a)
 const grip=new T.CylinderGeometry(0.039,0.033,0.18,12)
 grip.rotateZ(PI/2)
 grip.translate(1.07,0.0,0.128)
 addPart(dParts,grip,0xd0b264)

 const doorGeo=mergeParts(dParts)
 disposables.push(doorGeo)
 const doorMesh=new T.Mesh(doorGeo,metalMat)
 doorMesh.castShadow=false
 doorMesh.receiveShadow=true
 door.add(doorMesh)
 host.add(door)

 // 5. Soot & ash puff emitted when clanging the firebox door (hidden at rest = 0 draws).
 const ash=new T.Group()
 const aParts=[]
 for(let i=0;i<28;i++){
  const a=i*2.4,r=0.09+i*0.011
  const puff=new T.IcosahedronGeometry(0.052,0)
  puff.scale(1,1.3,0.45)
  puff.translate(r*cos(a),0.42*sin(a),i*0.032)
  addPart(aParts,puff,i%3?0x3a322c:0x766c60)
 }
 const ashGeo=mergeParts(aParts)
 const ashMat=new T.MeshStandardMaterial({name:'Firebox ash puff',vertexColors:true,roughness:0.95})
 disposables.push(ashGeo,ashMat)
 const ashMesh=new T.Mesh(ashGeo,ashMat)
 ashMesh.castShadow=false
 ash.add(ashMesh)
 ash.visible=false
 host.add(ash)

 onKitClose(kit,()=>{
  host.removeFromParent()
  boulders.dispose()
  for(const d of disposables)d.dispose()
 })

 kit.turn=()=>{
  const t=max(0,age(kit,'clang-firebox'))
  door.rotation.y=-1.7*min(1,t*3,max(0,(6-t)*0.63))
  const u=(t-0.14)/1.5
  ash.visible=u>0&&u<1
  if(ash.visible){
   ash.position.set(0.22*u,yC+0.3*sin(PI*u)-0.49*u,2.02+u*0.68)
   ash.scale.set(0.26+u,0.28+u,0.09+0.64*u)
   ash.scale.multiplyScalar(min(1,(1-u)*3))
  }
 }
}

// Four notes across six hollows. The two middle mallets each have
// a neighbour tuned to the same pitch.
function cedarPipeFar(m,i,h,r){
 const edge=(j,y,d)=>[d*sin(j*PI/8),y,d*cos(j*PI/8)]
 for(let j=0;j<16;j++){
  const c=[0x874e33,0x70412b,0x7d4930,0x8e573b][(j+i)%4],a=j+1
  m.face('plain',c,edge(j,-.39,r),edge(a,-.39,r),edge(a,h,r*.86),edge(j,h,r*.86))
  m.face('plain',0xe2bc84,edge(j,h,r*.86),edge(a,h,r*.86),edge(a,h,r*.66),edge(j,h,r*.66))
  m.face('plain',0x38201a,edge(j,h,r*.66),edge(a,h,r*.66),edge(a,h-.38,r*.66),edge(j,h-.38,r*.66))
 }
 m.round('plain',soot,0,h-.4,0,r*.68,.022,undefined,16)
 for(const y of [.22,h*.55,h-.24]){
  const d=r*(1-.132*y/h)
  m.round('plain',iron,0,y,0,d+.024,.104,d+.02,16,false)
 }
}

export function cedarPipe(m,far,kit,pr){
 const i=Number(pr.id.slice(-1))-1,h=3.6-i*.396,r=.49-.035*i
 const id=['pipe-low','pipe-mid','pipe-mid','pipe-high','pipe-high','pipe-top'][i]
 if(far||!kit){cedarPipeFar(m,i,h,r);return}

 const host=new T.Group()
 host.name='Cedar organ pipe'
 host.position.set(m.x,m.y,m.z)
 host.rotation.y=m.a
 kit.root.add(host)

 const disposables=[]
 const woodMat=sharedTimberMaterial()
 const metalMat=sharedMetalMaterial()

 const trunk=new T.Group()
 trunk.rotation.order='YXZ'
 host.add(trunk)

 const wParts=[],mParts=[]
 const rTop=r*0.86,rIn=r*0.65

 // 1. Fluted shaggy weathered eastern-white-cedar hollow trunk with bark ribs & root flare.
 const outer=new T.CylinderGeometry(rTop,r*1.04,h+0.42,24,10,true)
 const oPos=outer.attributes.position
 const oUv=outer.attributes.uv
 for(let k=0;k<oPos.count;k++){
  const x=oPos.getX(k),y=oPos.getY(k),z=oPos.getZ(k)
  const u=(y+(h+0.42)*0.5)/(h+0.42)
  const a=Math.atan2(x,z),rad=Math.hypot(x,z)
  const flare=Math.pow(max(0,1-u),2.6)*(0.065+0.032*sin(a*5+i*1.3))
  const barkRib=0.014*sin(a*16+i*0.9+y*0.6)+0.008*cos(a*24-y*1.4)
  const nr=rad+flare+barkRib
  oPos.setX(k,sin(a)*nr); oPos.setZ(k,cos(a)*nr)
  oUv.setXY(k,oUv.getX(k)*2.2,u*h*0.85)
 }
 outer.computeVertexNormals()
 outer.translate(0,(h-0.42)*0.5,0)
 addPart(wParts,outer,0x7d583d,(px,py,pz)=>{
  const u=max(0,min(1,(py+0.4)/(h+0.4)))
  const a=Math.atan2(px,pz)
  const groove=0.90+0.12*sin(a*16+i*0.9+py*0.6)
  return groove*(0.66+0.34*Math.pow(u,0.45))
 })

 // Pale golden-amber sawn cedar heartwood top collar rim with fine concentric growth rings.
 const rim=new T.RingGeometry(rIn,rTop+0.008,24,2)
 rim.rotateX(-PI/2)
 rim.translate(0,h,0)
 addPart(wParts,rim,0xdcb782,(px,_,pz)=>{
  const d=Math.hypot(px,pz)/rTop
  return 0.86+0.14*sin(d*28)
 })
 // Bevelled upper edge lip so the top rim catches crisp highlights.
 const rimBead=new T.TorusGeometry((rTop+rIn)*0.5,0.016,6,24)
 rimBead.rotateX(PI/2)
 rimBead.scale(1,0.55,1)
 rimBead.translate(0,h-0.004,0)
 addPart(wParts,rimBead,0xcfa46d)

 // Deep charred hollow inner pipe bore & dark acoustic bottom floor.
 const bore=new T.CylinderGeometry(rIn,rIn*0.98,0.62,20,1,true)
 bore.scale(-1,1,1)
 bore.translate(0,h-0.31,0)
 addPart(wParts,bore,0x2c1e18,(_,py)=>0.42+0.55*max(0,min(1,(py-(h-0.62))/0.62)))
 const boreFloor=new T.CircleGeometry(rIn,18)
 boreFloor.rotateX(-PI/2)
 boreFloor.translate(0,h-0.60,0)
 addPart(wParts,boreFloor,0x191311)

 // Carved acoustic tuning-lip notch & inlaid pale maple pitch-tally pins on front face.
 const dMid=r*(1-0.132*(1.18/h))
 const notch=new T.BoxGeometry(0.14,0.065,0.045)
 notch.translate(0,1.03,dMid-0.005)
 addPart(wParts,notch,0x2a1b14)
 const lipBevel=new T.BoxGeometry(0.17,0.022,0.040)
 lipBevel.rotateX(0.35)
 lipBevel.translate(0,1.072,dMid+0.006)
 addPart(wParts,lipBevel,0xc79e6a)
 for(let k=0;k<=i;k++){
  const peg=new T.CylinderGeometry(0.010,0.011,0.095,8)
  peg.translate((k-i/2)*0.046,1.19,dMid+0.012)
  addPart(wParts,peg,0xe8cf9a)
 }

 // On the wide bass pipe (pipe-1), rest two turned maple mallets casually across the top rim!
 if(i===0){
  for(const [mx,mz,rot] of [[-0.08,0.06,0.42],[0.09,-0.08,-0.28]]){
   const hdl=new T.CylinderGeometry(0.013,0.016,0.46,8)
   hdl.rotateZ(PI/2); hdl.rotateY(rot)
   hdl.translate(mx,h+0.022,mz)
   addPart(wParts,hdl,0xbc915e)
   const head=new T.CylinderGeometry(0.036,0.036,0.115,10)
   head.rotateX(PI/2); head.rotateY(rot)
   head.translate(mx+cos(rot)*0.19,h+0.038,mz-sin(rot)*0.19)
   addPart(wParts,head,0xdfb77d)
  }
 }

 // 2. Three forged satin-iron barrel tension hoops with bevel rims, domed rivets & dull-brass lugs.
 for(const y of [0.24,h*0.54,h-0.24]){
  const d=r*(1-0.132*(y/h))+0.018
  const hoop=new T.CylinderGeometry(d+0.006,d+0.010,0.098,24,1,true)
  hoop.translate(0,y,0)
  addPart(mParts,hoop,0x3f4042,(_,py)=>0.84+0.18*max(0,min(1,(py-(y-0.05))/0.10)))
  for(const dy of [-0.049,0.049]){
   const hEdge=new T.TorusGeometry(d+0.008,0.007,6,24)
   hEdge.rotateX(PI/2)
   hEdge.translate(0,y+dy,0)
   addPart(mParts,hEdge,0x5a5856)
  }
  // 10 hammered iron rivets spaced around the hoop.
  for(let rv=0;rv<10;rv++){
   const ra=-PI*0.85+rv*(PI*1.7/9)
   const riv=new T.SphereGeometry(0.013,6,5)
   riv.translate(sin(ra)*(d+0.012),y,cos(ra)*(d+0.012))
   addPart(mParts,riv,0x6a635c)
  }
  // Dull-brass bolted tension clasp lug on the front center of each hoop!
  const lug=new T.BoxGeometry(0.088,0.072,0.034)
  lug.translate(0,y,d+0.016)
  addPart(mParts,lug,0xb89a52)
  for(const bx of [-0.026,0.026]){
   const bolt=new T.CylinderGeometry(0.009,0.009,0.022,6)
   bolt.rotateX(PI/2)
   bolt.translate(bx,y,d+0.034)
   addPart(mParts,bolt,0xd0b468)
  }
 }
 // Forged iron mallet fulcrum bracket, backplate & pivot clevis pin at y=1.42 m.
 const dBr=r*(1-0.132*(1.42/h))+0.014
 const plate=new T.BoxGeometry(0.14,0.18,0.022)
 plate.translate(0,1.42,dBr)
 addPart(mParts,plate,0x454342)
 const arm=new T.BoxGeometry(0.056,0.048,0.30)
 arm.translate(0,1.42,dBr+0.15)
 addPart(mParts,arm,0x4e4a47)
 const clevis=new T.CylinderGeometry(0.024,0.024,0.095,10)
 clevis.rotateZ(PI/2)
 clevis.translate(0,1.42,dBr+0.265)
 addPart(mParts,clevis,0xb4964e)
 // Small dark iron escutcheon bar framing the inlaid pitch tally pegs.
 const esc=new T.BoxGeometry(0.06+i*0.046,0.022,0.018)
 esc.translate(0,1.14,dMid+0.008)
 addPart(mParts,esc,0x4a4643)

 const trunkWoodGeo=mergeParts(wParts)
 const trunkMetalGeo=mergeParts(mParts)
 disposables.push(trunkWoodGeo,trunkMetalGeo)

 const trunkWoodMesh=new T.Mesh(trunkWoodGeo,woodMat)
 trunkWoodMesh.castShadow=true
 trunkWoodMesh.receiveShadow=true
 trunk.add(trunkWoodMesh)

 const trunkMetalMesh=new T.Mesh(trunkMetalGeo,metalMat)
 trunkMetalMesh.castShadow=false
 trunkMetalMesh.receiveShadow=true
 trunk.add(trunkMetalMesh)

 // 3. Swinging turned-maple striker mallet pivoted at the fulcrum clevis (1 merged wood mesh).
 const mallet=new T.Group()
 mallet.rotation.order='YXZ'
 mallet.position.set(0,1.42,dBr+0.255)
 host.add(mallet)

 const mlParts=[]
 // Iron pivot collar + slender tapered ash pendulum shaft.
 const collar=new T.CylinderGeometry(0.028,0.028,0.046,10)
 collar.translate(0,-0.02,0)
 addPart(mlParts,collar,0x474544)
 const shaft=new T.CylinderGeometry(0.015,0.021,0.72,10)
 shaft.translate(0,-0.38,0)
 addPart(mlParts,shaft,0xb98d59)
 // Dark stitched-leather grip sleeve around the mid-shaft.
 const grip=new T.CylinderGeometry(0.025,0.027,0.20,12)
 grip.translate(0,-0.46,0)
 addPart(mlParts,grip,0x5c3621)
 for(const gy of [-0.365,-0.555]){
  const ring=new T.TorusGeometry(0.025,0.005,6,12)
  ring.rotateX(PI/2)
  ring.translate(0,gy,0)
  addPart(mlParts,ring,0xb8994e)
 }
 // Turned barrel-shaped maple drum-mallet head with bevelled strike faces & rawhide bumper bands!
 const headProf=[
  new T.Vector2(0.001,-0.125),
  new T.Vector2(0.056,-0.122),
  new T.Vector2(0.072,-0.102),
  new T.Vector2(0.078,-0.045),
  new T.Vector2(0.078, 0.045),
  new T.Vector2(0.072, 0.102),
  new T.Vector2(0.056, 0.122),
  new T.Vector2(0.001, 0.125)
 ]
 const head=new T.LatheGeometry(headProf,16)
 head.rotateX(PI/2)
 head.translate(0,-0.72,0)
 addPart(mlParts,head,0xdfb67a,(_,py,pz)=>abs(pz)>0.10?0.84:0.96+0.08*sin(py*18))
 // Rawhide bumper binding rings around the mallet head.
 for(const bz of [-0.078,0.078]){
  const band=new T.TorusGeometry(0.076,0.008,6,16)
  band.translate(0,-0.72,bz)
  addPart(mlParts,band,0x7c4e2e)
 }

 const malletGeo=mergeParts(mlParts)
 disposables.push(malletGeo)
 const malletMesh=new T.Mesh(malletGeo,woodMat)
 malletMesh.castShadow=false
 malletMesh.receiveShadow=true
 mallet.add(malletMesh)

 onKitClose(kit,()=>{
  host.removeFromParent()
  for(const d of disposables)d.dispose()
 })

 const pipes=kit.pipes??=[]
 pipes.push({trunk,mallet,id})
 kit.turn??=()=>{
  for(const {trunk,mallet,id} of pipes){
   const t=max(0,age(kit,id))
   mallet.rotation.x=.24*cos(t*16)*Math.exp(-t*3.2)
   trunk.rotation.z=.017*sin(t*34)*Math.exp(-t*4)
  }
 }
}
