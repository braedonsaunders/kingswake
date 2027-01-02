import * as T from 'three'
import {iron,brass,sides,tau} from '../portsMason.js'
import {windAt} from '../../shared/navy.js'
import {age} from './ironwork.js'
import {addPart,mergeParts,beamGeo,onKitClose,sharedMetalMaterial,sharedTimberMaterial,sharedLeatherMaterial,sharedCutStumpMaterial,sharedBarberPoleMaterial,sharedMirrorMaterial,makeGraniteInstanced,addCastBellParts} from './stopArt.js'

const {sin,cos,min,max,exp,PI}=Math
const wood=0x8d5732,bark=0x533827,cedar=0xb66f3e,cut=0xd8a15a,red=0xb23322,cream=0xf2e8cf,tar=0x2c2623,stone=0x7c746e,steel=0x9ba3ac
const elapsed=(kit,id)=>max(0,age(kit,id))

function glow(kit,draw,x,y,z,a,rgb){
 const group=(kit.moving||kit.part)(draw,x,y,z,a)
 const mesh=group.children[0],mat=mesh.material=mesh.material.clone()
 mat.emissive.setRGB(...rgb)
 mesh.castShadow=false
 return {group,mat}
}

// 1. Haircut Stump: fluted cedar stump with annual growth rings, weathered mirror frame & tarnished
// silvered glass, copper shaving mug & brush, steel shears, and seamless helical painted barber pole.
export function barberStump(m,far,kit){
 if(far||!kit){
  m.round('plain',bark,0,-.25,0,.62,.92,.54,10)
  m.round('plain',cut,0,.67,0,.52,.03,.52,10)
  m.beam('plain',wood,[-1.45,-.2,-.55],[-1.45,2.55,-.55],.13)
  m.box('plain',bark,-1.45,1.55,-.42,.82,1.02,.09)
  m.box('plain',cream,1.45,-.1,-.4,.46,.52,.46)
  m.round('plain',cream,1.45,.42,-.4,.17,2.68,.17,10)
  m.round('plain',brass,1.45,3.15,-.4,.22,.22,.16,8)
  return
 }
 const host=new T.Group()
 host.name='Haircut stump'
 host.position.set(m.x,m.y,m.z)
 host.rotation.y=m.a
 kit.root.add(host)

 const disposables=[]
 const timberMat=sharedTimberMaterial()
 const metalMat=sharedMetalMaterial()
 const stumpTopMat=sharedCutStumpMaterial()
 const mirrorMat=sharedMirrorMaterial()
 const poleMat=sharedBarberPoleMaterial()

 // 1. Static timber & bark parts: fluted root-flared stump, footrest bench, mirror post & bevelled
 // wood frame, cedar shelf, shaving-brush handle & moulded painted-wood barber-pole plinth.
 const tParts=[]
 const barkCol=0x583f2e,plankCol=0x825b3d,cedarCol=0x9d6c45,postCol=0x6b4b34,plinthCol=0xd6cab2

 // Sculpted fluted cedar barber stump with flared basal root buttresses (smooth 28-segment cylinder).
 const stump=new T.CylinderGeometry(0.515,0.64,0.92,28,6,true)
 stump.translate(0,0.22,0)
 const spos=stump.attributes.position,suv=stump.attributes.uv
 for(let i=0;i<spos.count;i++){
  let x=spos.getX(i),y=spos.getY(i),z=spos.getZ(i)
  const a=Math.atan2(z,x),ny=max(0,min(1,(y+0.24)/0.92))
  // 6 organic root flutes flaring cleanly at ground level & subtle bark ridges up the trunk.
  const flare=(1-ny)*(1-ny)*(0.12*sin(a*5+0.4)+0.08*cos(a*3-0.7))
  const ridge=0.018*sin(a*11+y*4)+0.010*cos(a*17-y*3)
  const k=1+flare+ridge
  spos.setXYZ(i,x*k,y,z*k)
  suv.setXY(i,(a/PI+1)*1.6,ny*1.2)
 }
 stump.computeVertexNormals()
 addPart(tParts,stump,barkCol,(_,py)=>0.64+0.38*max(0,min(1,(py+0.24)/0.92)))

 // Weathered split-plank wooden footrest bench seated in front of the stump.
 for(let p=0;p<3;p++){
  const board=new T.BoxGeometry(1.48,0.068,0.22)
  board.translate(0,0.06,0.34+p*0.235)
  addPart(tParts,board,p===1?cedarCol:plankCol)
 }
 for(const sx of [-0.52,0.52]){
  const sleeper=new T.BoxGeometry(0.14,0.12,0.72)
  sleeper.translate(sx,-0.02,0.58)
  addPart(tParts,sleeper,barkCol)
 }

 // Left rough-hewn timber mirror post, bevelled mitred wood mirror frame & cedar toiletry shelf.
 addPart(tParts,beamGeo([-1.45,-0.22,-0.55],[-1.45,2.56,-0.55],0.095,0.084,10,{uvScale:0.8}),postCol)
 // Backboard & four bevelled mitred frame rails surrounding the tarnished mirror.
 const mBack=new T.BoxGeometry(0.84,1.04,0.055)
 mBack.translate(-1.45,1.55,-0.445)
 addPart(tParts,mBack,barkCol)
 for(const [fx,fy,fw,fh] of [
  [-1.45,2.04,0.86,0.085],[-1.45,1.06,0.86,0.085],
  [-1.84,1.55,0.085,0.92],[-1.06,1.55,0.085,0.92]
 ]){
  const rail=new T.BoxGeometry(fw,fh,0.082)
  rail.translate(fx,fy,-0.405)
  addPart(tParts,rail,plankCol)
 }
 // Cedar shelf + angled timber shelf corbels + turned shaving-brush resting on shelf.
 const shelf=new T.BoxGeometry(0.90,0.068,0.30)
 shelf.translate(-1.45,0.96,-0.30)
 addPart(tParts,shelf,cedarCol)
 for(const cx of [-1.74,-1.16]){
  addPart(tParts,beamGeo([cx,0.76,-0.44],[cx,0.93,-0.20],0.036,0.032,6,{square:true}),postCol)
 }
 // Wooden shaving brush handle + creamy boar-bristle tuft beside the copper mug.
 const brushH=new T.CylinderGeometry(0.018,0.023,0.072,10)
 brushH.translate(-1.24,1.032,-0.27)
 addPart(tParts,brushH,0x7c4628)
 const bristles=new T.CylinderGeometry(0.030,0.018,0.052,10)
 bristles.translate(-1.24,1.092,-0.27)
 addPart(tParts,bristles,0xe2d5ba)

 // Right barber-pole moulded weathered cream-painted wood plinth (stepped base & collar).
 const plinth1=new T.BoxGeometry(0.50,0.16,0.50)
 plinth1.translate(1.45,-0.02,-0.40)
 addPart(tParts,plinth1,plinthCol,()=>0.84)
 const plinth2=new T.BoxGeometry(0.42,0.28,0.42)
 plinth2.translate(1.45,0.20,-0.40)
 addPart(tParts,plinth2,plinthCol)
 const plinthCap=new T.BoxGeometry(0.46,0.08,0.46)
 plinthCap.translate(1.45,0.38,-0.40)
 addPart(tParts,plinthCap,plinthCol,()=>0.94)

 const timberGeo=mergeParts(tParts)
 disposables.push(timberGeo)
 const timberMesh=new T.Mesh(timberGeo,timberMat)
 timberMesh.castShadow=true
 timberMesh.receiveShadow=true
 host.add(timberMesh)

 // 2. Concentric annual growth-ring sawn stump top disc (1 non-shadow draw).
 const topGeo=new T.CircleGeometry(0.515,28)
 topGeo.rotateX(-PI/2)
 topGeo.translate(0,0.682,0)
 disposables.push(topGeo)
 const topMesh=new T.Mesh(topGeo,stumpTopMat)
 topMesh.castShadow=false
 topMesh.receiveShadow=true
 host.add(topMesh)

 // 3. Tarnished silvered-glass barber mirror recessed cleanly inside the wood frame (1 draw).
 const mirrorGeo=new T.PlaneGeometry(0.70,0.89)
 mirrorGeo.translate(-1.45,1.55,-0.388)
 disposables.push(mirrorGeo)
 const mirrorMesh=new T.Mesh(mirrorGeo,mirrorMat)
 mirrorMesh.castShadow=false
 mirrorMesh.receiveShadow=true
 host.add(mirrorMesh)

 // 4. Static forged iron lantern bracket, copper lantern frame/cap, galvanized copper shaving mug,
 // and barber-pole turned dull-brass finial orb & top/bottom brass collars (1 draw).
 const mParts=[]
 const ironCol=0x343232,tinCol=0xafb6bc,brassCol=0xb89b50
 // Forged iron wall lantern arm & decorative diagonal scroll brace.
 addPart(mParts,beamGeo([-1.45,2.36,-0.55],[-1.45,2.36,0.16],0.026,0.024,8),ironCol)
 addPart(mParts,beamGeo([-1.45,2.08,-0.52],[-1.45,2.36,-0.16],0.018,0.018,8),ironCol)
 // Hanging copper oil-lantern hood, chimney ventilator cap, lower oil fount & wire guard rods.
 const hood=new T.ConeGeometry(0.145,0.13,16)
 hood.translate(-1.45,2.14,0.12)
 addPart(mParts,hood,ironCol)
 const capTop=new T.CylinderGeometry(0.055,0.075,0.07,12)
 capTop.translate(-1.45,2.24,0.12)
 addPart(mParts,capTop,ironCol)
 const fount=new T.CylinderGeometry(0.115,0.135,0.095,16)
 fount.translate(-1.45,1.76,0.12)
 addPart(mParts,fount,tinCol)
 for(let r=0;r<4;r++){
  const ra=r*PI/2+PI/4
  const gx=-1.45+0.118*cos(ra),gz=0.12+0.118*sin(ra)
  addPart(mParts,beamGeo([gx,1.80,gz],[gx,2.08,gz],0.008,0.008,6),ironCol)
 }
 // Hammered copper shaving mug with rolled lip, curved handle & white soap lather mound on shelf.
 const mug=new T.CylinderGeometry(0.056,0.048,0.102,16)
 mug.translate(-1.60,1.045,-0.27)
 addPart(mParts,mug,tinCol)
 const mugRim=new T.TorusGeometry(0.056,0.006,6,16)
 mugRim.rotateX(PI/2)
 mugRim.translate(-1.60,1.096,-0.27)
 addPart(mParts,mugRim,tinCol)
 const mugHandle=new T.TorusGeometry(0.032,0.007,6,12,PI*1.3)
 mugHandle.rotateZ(-PI*0.65)
 mugHandle.translate(-1.656,1.048,-0.27)
 addPart(mParts,mugHandle,tinCol)
 const soap=new T.SphereGeometry(0.048,10,8)
 soap.scale(1,0.55,1)
 soap.translate(-1.60,1.098,-0.27)
 addPart(mParts,soap,0xf0eadc)
 // Barber-pole turned dull-brass base collar, upper crown collar & spherical finial orb.
 const botCollar=new T.TorusGeometry(0.178,0.022,8,22)
 botCollar.rotateX(PI/2)
 botCollar.translate(1.45,0.44,-0.40)
 addPart(mParts,botCollar,brassCol)
 const topCollar=new T.CylinderGeometry(0.195,0.172,0.11,22)
 topCollar.translate(1.45,3.11,-0.40)
 addPart(mParts,topCollar,brassCol)
 const finialOrb=new T.SphereGeometry(0.165,18,12)
 finialOrb.translate(1.45,3.30,-0.40)
 addPart(mParts,finialOrb,brassCol)
 const finialTip=new T.ConeGeometry(0.045,0.12,12)
 finialTip.translate(1.45,3.50,-0.40)
 addPart(mParts,finialTip,brassCol)

 const staticMetalGeo=mergeParts(mParts)
 disposables.push(staticMetalGeo)
 const staticMetalMesh=new T.Mesh(staticMetalGeo,metalMat)
 staticMetalMesh.castShadow=false
 staticMetalMesh.receiveShadow=true
 host.add(staticMetalMesh)

 // 5. Spinning helical painted barber pole (smooth 24-segment turned cylinder, ZERO Lego cubes!).
 const spin=new T.Group()
 spin.position.set(1.45,0.42,-0.40)
 const poleGeo=new T.CylinderGeometry(0.165,0.165,2.66,24,1,false)
 poleGeo.translate(0,1.33,0)
 poleGeo.computeVertexNormals()
 disposables.push(poleGeo)
 const poleMesh=new T.Mesh(poleGeo,poleMat)
 poleMesh.castShadow=false
 poleMesh.receiveShadow=true
 spin.add(poleMesh)
 host.add(spin)

 // 6. Animated forged-steel barber shears with tapered blades, brass pivot & twin finger rings.
 const snip=new T.Group()
 snip.position.set(-1.02,1.48,-0.32)
 const shParts=[]
 // Two crossed tapered steel blades meeting at the pivot screw.
 addPart(shParts,beamGeo([0,0.03,0],[0.20,-0.34,0.006],0.022,0.006,6,{square:true}),0xb4bcc2)
 addPart(shParts,beamGeo([0,0.03,0],[-0.18,-0.34,-0.006],0.022,0.006,6,{square:true}),0x9aa4ab)
 // Brass pivot screw & hanging peg.
 const piv=new T.CylinderGeometry(0.024,0.024,0.032,12)
 piv.rotateX(PI/2)
 piv.translate(0,0.03,0)
 addPart(shParts,piv,brassCol)
 // Twin oval finger-loop handles rising cleanly above the pivot.
 for(const f of sides){
  addPart(shParts,beamGeo([0,0.03,0],[f*0.055,0.14,0],0.011,0.011,6),brassCol)
  const ring=new T.TorusGeometry(0.044,0.011,7,14)
  ring.scale(0.85,1.2,0.75)
  ring.translate(f*0.068,0.19,0)
  addPart(shParts,ring,brassCol)
 }
 const shearsGeo=mergeParts(shParts)
 disposables.push(shearsGeo)
 const shearsMesh=new T.Mesh(shearsGeo,metalMat)
 shearsMesh.castShadow=false
 shearsMesh.receiveShadow=true
 snip.add(shearsMesh)
 host.add(snip)

 // 7. Warm glowing oil-lantern glass chimney (LatheGeometry, 1 draw, pulsing on take-trim).
 const cPts=[
  new T.Vector2(0.072,0.00),
  new T.Vector2(0.098,0.06),
  new T.Vector2(0.104,0.14),
  new T.Vector2(0.088,0.22),
  new T.Vector2(0.068,0.28)
 ]
 const lampGeo=new T.LatheGeometry(cPts,14)
 lampGeo.computeVertexNormals()
 const lampMat=new T.MeshStandardMaterial({
  name:'Barber lantern glass',
  color:0xffe4a0,
  emissive:new T.Color(3.4,1.8,0.55),
  emissiveIntensity:0.65,
  roughness:0.25
 })
 disposables.push(lampGeo,lampMat)
 const lampMesh=new T.Mesh(lampGeo,lampMat)
 lampMesh.position.set(-1.45,1.80,0.12)
 lampMesh.castShadow=false
 host.add(lampMesh)

 const [lx,ly,lz]=m.point(-1.45,1.9,.22)
 kit.lights.push({x:lx,y:ly,z:lz,power:12,colour:0xffbe66,on:g=>.5+min(1,max(0,1-(g.w.time-(g.w.province.sites.state[kit.site.id+'.take-trim.at']??-100))/9))})

 onKitClose(kit,()=>{
  host.removeFromParent()
  for(const d of disposables)d.dispose()
 })

 kit.turn=({g})=>{
  const t=g.w.time,e=elapsed(kit,'take-trim'),kick=e<9?exp(-e*.34):0
  spin.rotation.y=t*.9+kick*18
  snip.rotation.z=.22*sin(t*1.6)+kick*.75*sin(t*22)
  lampMat.emissiveIntensity=.65+1.8*kick
 }
}

// 2. Finnish Choir Stage: dressed granite base & boulder pedestals, plank timber stage deck,
// continuous curved spruce/cedar acoustic sounding shell, cast-bronze chime & iron cressets.
export function choirShell(m,far,kit){
 if(far||!kit){
  m.box('plain',stone,0,-.2,-1.7,5.2,.52,2.1)
  for(let i=-3;i<=3;i++){
   const a=i*.34,x=2.75*sin(a),z=-2.55+1.25*(1-cos(a))
   m.box('plain',i%2?wood:cedar,x,1.55,z,.76,2.85,.22)
  }
  m.tube('plain',cedar,[[-2.6,2.75,-1.55],[-1.5,3.4,-1.8],[0,3.62,-1.9],[1.5,3.4,-1.8],[2.6,2.75,-1.55]],.16,8)
  m.round('plain',brass,0,2.7,-1.8,.38,.36,.16,10)
  return
 }
 const host=new T.Group()
 host.name='Finnish choir stage'
 host.position.set(m.x,m.y,m.z)
 host.rotation.y=m.a
 kit.root.add(host)

 const disposables=[]
 const timberMat=sharedTimberMaterial()
 const metalMat=sharedMetalMaterial()

 // 1. Static weathered plank stage deck + continuous curved cedar/spruce acoustic sounding shell
 // backed by structural ribs and overhead acoustic canopy (1 merged shadow-casting draw!).
 const tParts=[]
 const deckA=0x8d6c4d,deckB=0x7b5c40,staveA=0x9c6e46,staveB=0x895e3b,ribCol=0x553b28,trimCol=0x664932

 // Individual weathered deck planks resting atop the granite foundation (y = 0.08..0.28).
 for(let p=0;p<9;p++){
  const pz=-2.66+p*0.24
  const plank=new T.BoxGeometry(5.16,0.095,0.224)
  plank.translate(0,0.22,pz)
  addPart(tParts,plank,p%2?deckA:deckB)
 }
 // Heavy bevelled timber stage apron beam framing front & sides of the deck.
 const frontApron=new T.BoxGeometry(5.26,0.22,0.14)
 frontApron.translate(0,0.12,-0.64)
 addPart(tParts,frontApron,trimCol)
 for(const f of sides){
  const sideApron=new T.BoxGeometry(0.14,0.22,2.14)
  sideApron.translate(f*2.58,0.12,-1.68)
  addPart(tParts,sideApron,trimCol)
 }

 // Continuous curved acoustic bandshell: 13 interlocking vertical cedar staves with zero gaps,
 // curved outward like a real northern lakeside Finnish laululava acoustic shell!
 const N=13
 for(let i=0;i<N;i++){
  const u=(i/(N-1))*2-1 // -1..+1
  const a=u*1.08
  const x=2.72*sin(a),z=-2.68+1.34*(1-cos(a))
  const h=3.22-0.46*u*u
  const stave=new T.BoxGeometry(0.52,h,0.11)
  stave.rotateY(-a)
  stave.translate(x,0.26+h*0.5,z)
  addPart(tParts,stave,i%2?staveA:staveB,(_,py)=>0.76+0.26*min(1,max(0,py/3.4)))
 }
 // 7 curved heavy dark-timber structural arch ribs climbing the shell and curving forward overhead!
 for(let i=-3;i<=3;i++){
  const a=i*0.36
  const x0=2.66*sin(a),z0=-2.62+1.32*(1-cos(a))
  const topY=3.54-0.08*i*i
  const ribCurve=new T.CatmullRomCurve3([
   new T.Vector3(x0,0.18,z0),
   new T.Vector3(x0*0.97,1.65,z0-0.05),
   new T.Vector3(x0*0.88,2.92,z0+0.12),
   new T.Vector3(x0*0.76,topY,z0+0.78)
  ])
  addPart(tParts,new T.TubeGeometry(ribCurve,14,0.072,7,false),ribCol)
 }
 // Sloped overhead acoustic sounding canopy boards projecting forward above the choir!
 for(let i=0;i<11;i++){
  const u=(i/10)*2-1
  const a=u*0.96
  const x=2.36*sin(a),z=-2.36+1.02*(1-cos(a))+0.35
  const y=3.36-0.36*u*u
  const panel=new T.BoxGeometry(0.54,0.085,1.12)
  panel.rotateX(-0.22)
  panel.rotateY(-a)
  panel.translate(x,y,z)
  addPart(tParts,panel,i%2?staveB:staveA,()=>0.86)
 }
 // Curved moulded timber front arch fascia crowning the bandshell opening.
 const archCurve=new T.CatmullRomCurve3([
  new T.Vector3(-2.55,2.78,-1.18),
  new T.Vector3(-1.62,3.40,-1.44),
  new T.Vector3(0,3.68,-1.56),
  new T.Vector3(1.62,3.40,-1.44),
  new T.Vector3(2.55,2.78,-1.18)
 ])
 addPart(tParts,new T.TubeGeometry(archCurve,22,0.115,10,false),trimCol)

 const timberGeo=mergeParts(tParts)
 disposables.push(timberGeo)
 const timberMesh=new T.Mesh(timberGeo,timberMat)
 timberMesh.castShadow=true
 timberMesh.receiveShadow=true
 host.add(timberMesh)

 // 2. Genuine Lake Nipissing granite foundation stones & twin flanking granite cresset boulders!
 // (Single 1-draw InstancedMesh using wildRocks.js weathered() + rockMaterial()!)
 const boulders=makeGraniteInstanced([
  // Low granite masonry foundation plinth stones grounding the timber choir deck.
  {x:-2.15,y:-0.16,z:-0.86,sx:0.76,sy:0.26,sz:0.42,ry:0.22},
  {x:-0.74,y:-0.16,z:-0.88,sx:0.80,sy:0.25,sz:0.40,ry:1.64},
  {x: 0.74,y:-0.16,z:-0.88,sx:0.80,sy:0.25,sz:0.40,ry:2.88},
  {x: 2.15,y:-0.16,z:-0.86,sx:0.76,sy:0.26,sz:0.42,ry:4.12},
  {x:-2.52,y:-0.12,z:-1.92,sx:0.56,sy:0.30,sz:0.78,ry:0.95},
  {x: 2.52,y:-0.12,z:-1.92,sx:0.56,sy:0.30,sz:0.78,ry:3.40},
  // Twin prominent natural granite pedestals flanking the stage holding the forged-iron cressets!
  {x:-2.45,y: 0.24,z:-0.35,sx:0.56,sy:0.62,sz:0.52,ry:0.58},
  {x: 2.45,y: 0.24,z:-0.35,sx:0.54,sy:0.60,sz:0.55,ry:2.35}
 ],{seed:449,detail:3,castShadow:false,name:'Choir stage granite boulders'})
 host.add(boulders)

 // 3. Static twin forged-iron cresset fire-baskets & overhead bell hanger bracket (1 draw).
 const mParts=[]
 const ironDark=0x2e2d2d,charCoal=0x221d1a
 // Overhead forged iron bell mounting yoke bolted to the arch crown.
 addPart(mParts,beamGeo([0,3.62,-1.68],[0,3.46,-1.68],0.036,0.036,8),ironDark)
 const crownRing=new T.TorusGeometry(0.065,0.016,6,12)
 crownRing.translate(0,3.44,-1.68)
 addPart(mParts,crownRing,ironDark)

 // Twin forged-iron cresset fire-baskets anchored atop the flanking granite boulders.
 for(const f of sides){
  const cx=2.45*f,cz=-0.35,by=0.80
  // Three forged iron anchor legs gripping the granite top.
  for(let k=0;k<3;k++){
   const ka=k*tau/3+0.4
   addPart(mParts,beamGeo([cx+0.24*cos(ka),by-0.08,cz+0.24*sin(ka)],[cx+0.12*cos(ka),by+0.18,cz+0.12*sin(ka)],0.022,0.018,6),ironDark)
  }
  // Riveted wrought-iron fire pan & charred coal bed.
  const bowl=new T.CylinderGeometry(0.22,0.14,0.13,14)
  bowl.translate(cx,by+0.20,cz)
  addPart(mParts,bowl,ironDark)
  const coals=new T.SphereGeometry(0.18,10,6)
  coals.scale(1,0.38,1)
  coals.translate(cx,by+0.27,cz)
  addPart(mParts,coals,charCoal)
  // Upper forged-iron cresset rim ring + 6 curved basket guard ribs.
  const rim=new T.TorusGeometry(0.24,0.018,6,16)
  rim.rotateX(PI/2)
  rim.translate(cx,by+0.42,cz)
  addPart(mParts,rim,ironDark)
  for(let k=0;k<6;k++){
   const ka=k*tau/6
   addPart(mParts,beamGeo([cx+0.20*cos(ka),by+0.23,cz+0.20*sin(ka)],[cx+0.24*cos(ka),by+0.42,cz+0.24*sin(ka)],0.014,0.012,6),ironDark)
  }
 }
 const ironGeo=mergeParts(mParts)
 disposables.push(ironGeo)
 const ironMesh=new T.Mesh(ironGeo,metalMat)
 ironMesh.castShadow=false
 ironMesh.receiveShadow=true
 host.add(ironMesh)

 // 4. Moving cast-bronze conductor's chime bell hanging from the arch crown (1 draw).
 const bell=new T.Group()
 bell.position.set(0,3.44,-1.68)
 const bParts=[]
 addPart(bParts,beamGeo([0,0,0],[0,-0.46,0],0.020,0.020,8),ironDark)
 addCastBellParts(bParts,{
  scale:0.44,
  yTop:-0.42,
  bodyHex:0x8e763e,
  rimHex:0xc4a75c,
  innerHex:0x362d1a,
  crack:false
 })
 // Internal forged iron clapper rod & striking ball.
 addPart(bParts,beamGeo([0,-0.52,0],[0,-1.04,0],0.012,0.014,6),ironDark)
 const clap=new T.SphereGeometry(0.052,10,8)
 clap.translate(0,-1.04,0)
 addPart(bParts,clap,0x44403e)
 const bellGeo=mergeParts(bParts)
 disposables.push(bellGeo)
 const bellMesh=new T.Mesh(bellGeo,metalMat)
 bellMesh.castShadow=false
 bellMesh.receiveShadow=true
 bell.add(bellMesh)
 host.add(bell)

 // 5. Merged twin cresset flame clusters (1 single draw for both glowing braziers!).
 const flParts=[]
 for(const f of sides){
  const cx=2.45*f,cz=-0.35,by=1.08
  // Outer amber-orange flame envelope + inner hot golden tongue.
  for(let k=0;k<5;k++){
   const ka=k*tau/4+f*0.7
   const r=k===0?0.088:0.056,h=k===0?0.32:0.21+(k%2)*0.05
   const fPts=[
    new T.Vector2(0.002,0),
    new T.Vector2(r*0.85,h*0.14),
    new T.Vector2(r*0.96,h*0.36),
    new T.Vector2(r*0.64,h*0.64),
    new T.Vector2(r*0.24,h*0.86),
    new T.Vector2(0.002,h)
   ]
   const fg=new T.LatheGeometry(fPts,14)
   if(k>0)fg.rotateZ((k%2?1:-1)*0.12)
   fg.translate(cx+(k===0?0:0.072*cos(ka)),by-0.02,cz+(k===0?0:0.072*sin(ka)))
   addPart(flParts,fg,k===0?0xffe592:0xff8e2a,(_,py)=>{
    const u=max(0,min(1,(py-(by-0.02))/h))
    return [1.0, 0.55+0.45*u, 0.18+0.68*u*u]
   })
  }
 }
 const flameGeo=mergeParts(flParts)
 const flameMat=new T.MeshStandardMaterial({
  name:'Choir cresset flames',
  vertexColors:true,
  emissive:new T.Color(3.6,1.65,0.42),
  emissiveIntensity:0.65,
  roughness:0.3
 })
 disposables.push(flameGeo,flameMat)
 const flameMesh=new T.Mesh(flameGeo,flameMat)
 flameMesh.castShadow=false
 host.add(flameMesh)

 for(const f of sides){
  const [lx,ly,lz]=m.point(2.45*f,1.35,-.2)
  kit.lights.push({x:lx,y:ly,z:lz,power:16,colour:0xffb454,on:g=>{
   const s=g.w.province.sites.state,a1=g.w.time-(s[kit.site.id+'.sing-louder.at']??-100),a2=g.w.time-(s[kit.site.id+'.call-sauna.at']??-100)
   return .45+min(1,max(0,1-min(a1,a2)/10))*1.4
  }})
 }

 onKitClose(kit,()=>{
  host.removeFromParent()
  boulders.dispose()
  for(const d of disposables)d.dispose()
 })

 kit.turn=({g})=>{
  const t=g.w.time,e=min(elapsed(kit,'sing-louder'),elapsed(kit,'call-sauna')),kick=e<9?exp(-e*.35):0
  bell.rotation.x=.06*sin(t*1.4)+kick*.65*sin(e*7.5)
  bell.rotation.z=kick*.25*cos(e*5.2)
  flameMat.emissiveIntensity=.55+2.1*kick
 }
}

// 3. Liar's Stump: 3.8 m notched white-pine snag, carved 9-ft pike signboard & clacking wooden pike-jaw pointer.
export function pikeNotchPost(m,far,kit){
 m.round('plain',0xc9b99b,0,-.35,0,.64,3.95,.36,11)
 for(let i=0;i<5;i++)m.at(0,0,0,i*tau/5).beam('plain',bark,[0,.38,.36],[0,-.15,.95],.19)
 // Bold red axe-notches climbing up to 9 feet
 for(let i=1;i<=9;i++){
  const y=.34*i+.22
  m.box('plain',i===9?red:0x7e281d,0,y,.42-(i*.02),.46,.07,.16)
  if(i%3===0)m.box('plain',cream,.38,y,.28,.22,.12,.06)
 }
 // Carved painted 9-foot northern pike trophy board bolted near the top
 m.box('plain',0x3d684a,0,3.28,.12,2.6,.46,.16)
 m.facets('plain',0x4d7e58,-1.45,3.28,.12,.42,.42,.18,6)
 m.facets('plain',0x4d7e58,1.38,3.28,.12,.38,.34,.18,6)
 m.round('plain',cream,1.18,3.34,.22,.07,.07,.04,8)
 m.box('plain',iron,0,.4,.44,.04,3.0,.04)
 function pointer(b){
  b.box('plain',brass,0,0,.04,.58,.14,.14)
  b.box('plain',red,.34,0,.04,.24,.18,.1)
  b.beam('plain',cedar,[0,0,.08],[-.48,.22,.18],.09)
 }
 if(far){pointer(m.at(0,3.15,.44));return}
 const slide=(kit.moving||kit.part)(pointer,...m.point(0,2.75,.44),m.a)
 kit.turn=({g})=>{
  const t=g.w.time,e=elapsed(kit,'check-notch'),u=min(1,e/1.2),drop=e<7?exp(-max(0,e-1.2)*.42):0
  const rise=e<7?sin(PI*.5*u)*drop:0
  slide.position.y=m.y+2.65+.58*rise
  slide.rotation.z=.05*sin(t*2)+rise*.38*sin(e*16)
 }
}

// 4. Runaway Ox Collar: weathered roadside timber hitch gantry with swinging stuffed oiled-leather
// draft collar, curved forged-iron hames, interlocking chain links & cast-brass hame bells.
export function oxCollarPost(m,far,kit){
 if(far||!kit){
  for(const f of sides){
   m.beam('plain',bark,[1.45*f,-.3,0],[1.32*f,3.25,0],.16)
   m.beam('plain',wood,[1.45*f,1.2,0],[2.05*f,-.2,0],.11)
  }
  m.box('plain',wood,0,3.18,0,3.45,.24,.24)
  m.box('plain',cedar,0,1.08,0,2.95,.14,.12)
  m.tube('plain',0x6b3e22,[[-.62,1.58,0],[-.66,2.14,0],[0,2.54,0],[.66,2.14,0],[.62,1.58,0]],.14,7)
  return
 }
 const host=new T.Group()
 host.name='Runaway ox collar'
 host.position.set(m.x,m.y,m.z)
 host.rotation.y=m.a
 kit.root.add(host)

 const disposables=[]
 const timberMat=sharedTimberMaterial()
 const leatherMat=sharedLeatherMaterial()
 const metalMat=sharedMetalMaterial()

 // 1. Static weathered timber roadside hitch gantry with mortised knee braces & iron straps (1 draw).
 const tParts=[]
 const postCol=0x654630,braceCol=0x785439,beamCol=0x876042,railCol=0x916a49,ironStrap=0x2c2a29
 for(const f of sides){
  // Tapered bark-stripped roadside hitch posts + angled basal knee braces + upper corner braces.
  addPart(tParts,beamGeo([1.44*f,-0.28,0],[1.34*f,3.26,0],0.118,0.102,10,{uvScale:0.75}),postCol,
   (_,py)=>0.70+0.32*min(1,max(0,py/3.2)))
  addPart(tParts,beamGeo([1.40*f,1.18,0],[2.06*f,-0.22,0],0.072,0.068,8,{square:true,uvScale:0.9}),braceCol)
  addPart(tParts,beamGeo([1.36*f,2.62,0],[0.86*f,3.16,0],0.062,0.062,6,{square:true,uvScale:0.9}),braceCol)
  // Forged iron top collar straps & rail brackets.
  const strap=new T.BoxGeometry(0.26,0.14,0.28)
  strap.translate(1.35*f,3.18,0)
  addPart(tParts,strap,ironStrap)
  const railBr=new T.BoxGeometry(0.26,0.18,0.18)
  railBr.translate(1.41*f,1.08,0)
  addPart(tParts,railBr,ironStrap)
 }
 // Heavy notched overhead crossbeam & lower hitching rail.
 const topBeam=new T.BoxGeometry(3.48,0.24,0.24)
 topBeam.translate(0,3.18,0)
 addPart(tParts,topBeam,beamCol)
 // Pitched cedar weather-cap board protecting the crossbeam top.
 const capBoard=new T.BoxGeometry(3.56,0.055,0.32)
 capBoard.translate(0,3.32,0)
 addPart(tParts,capBoard,postCol)
 const rail=new T.BoxGeometry(2.96,0.14,0.12)
 rail.translate(0,1.08,0)
 addPart(tParts,rail,railCol)
 // Center iron hanger eye bolted to the overhead crossbeam.
 const eye=new T.TorusGeometry(0.065,0.018,6,12)
 eye.translate(0,3.04,0)
 addPart(tParts,eye,ironStrap)

 const gantryGeo=mergeParts(tParts)
 disposables.push(gantryGeo)
 const gantryMesh=new T.Mesh(gantryGeo,timberMat)
 gantryMesh.castShadow=true
 gantryMesh.receiveShadow=true
 host.add(gantryMesh)

 // Swinging collar assembly pivoting cleanly from the iron ring at (0, 3.04, 0).
 const swing=new T.Group()
 swing.position.set(0,3.04,0)
 host.add(swing)

 // 2. Moving sculpted padded oiled-leather draft collar + inner bolster roll + buckled leather
 // throat straps & strapped camp nameplate (1 shadow-casting draw, sharedLeatherMaterial).
 const lParts=[]
 const darkLeather=0x5e361d,wornLeather=0x7b4a2a,strapLeather=0x462815,tagWood=0x7d3224

 // Authentic teardrop-oval padded leather collar body (closed smooth 38-sample TubeGeometry!).
 const collarPts=[]
 const Ncol=24
 for(let i=0;i<Ncol;i++){
  const a=i*tau/Ncol // 0 = top crown, PI = bottom throat
  const s=sin(a),c=cos(a)
  // Real draft collar is narrower at the crown & broader across the lower shoulders!
  const rx=0.52+0.12*(1-c)*0.5
  const ry=0.68
  const cy=-1.30
  collarPts.push(new T.Vector3(rx*s,cy+ry*c,0))
 }
 const collarCurve=new T.CatmullRomCurve3(collarPts,true,'centripetal')
 const mainRoll=new T.TubeGeometry(collarCurve,44,0.135,14,true)
 // Slightly flatten front-to-back & subtly thicken the lower shoulder pads for authentic hand-stuffed look.
 const cpos=mainRoll.attributes.position
 for(let i=0;i<cpos.count;i++){
  const x=cpos.getX(i),y=cpos.getY(i),z=cpos.getZ(i)
  const low=max(0,min(1,(-0.62-y)/1.36))
  cpos.setXYZ(i,x*(1+0.04*low),y,z*(0.82+0.12*low))
 }
 mainRoll.computeVertexNormals()
 addPart(lParts,mainRoll,darkLeather,(_,py)=>0.78+0.26*max(0,min(1,(py+2.0)/1.4)))

 // Inner lighter worn-leather rim bolster tucked around the collar throat opening.
 const innerPts=collarPts.map(v=>new T.Vector3(v.x*0.81,v.y*0.83-0.22,0.032))
 const innerCurve=new T.CatmullRomCurve3(innerPts,true,'centripetal')
 const innerRoll=new T.TubeGeometry(innerCurve,36,0.068,10,true)
 addPart(lParts,innerRoll,wornLeather)

 // Stitched leather crown cap & lower buckle throat-strap binding the collar ends cleanly.
 const crownCap=new T.CylinderGeometry(0.145,0.145,0.22,12)
 crownCap.rotateZ(PI/2)
 crownCap.translate(0,-0.62,0)
 addPart(lParts,crownCap,strapLeather)
 const throatStrap=new T.BoxGeometry(0.32,0.10,0.26)
 throatStrap.translate(0,-1.96,0)
 addPart(lParts,throatStrap,strapLeather)
 // Weathered camp tally plaque strapped neatly against the upper collar crown (NO floating red brick!).
 const plaque=new T.BoxGeometry(0.36,0.13,0.045)
 plaque.translate(0,-0.63,0.135)
 addPart(lParts,plaque,tagWood)

 const leatherGeo=mergeParts(lParts)
 disposables.push(leatherGeo)
 const leatherMesh=new T.Mesh(leatherGeo,leatherMat)
 leatherMesh.castShadow=true
 leatherMesh.receiveShadow=true
 swing.add(leatherMesh)

 // 3. Moving forged-iron suspension chain, curved iron hames with dull-brass hame balls,
 // iron trace-ring swag & twin genuine LatheGeometry cast-brass hame bells (1 draw!).
 const mParts=[]
 const ironCol=0x302e2d,dullBrass=0xb89a4e,bronzeBell=0xa28642

 // Interlocking forged iron suspension chain (6 alternating oval chain links from y=0 down to crown).
 for(let k=0;k<6;k++){
  const link=new T.TorusGeometry(0.046,0.014,6,12)
  link.scale(0.75,1.25,1)
  if(k%2)link.rotateY(PI/2)
  link.translate(0,-0.06-k*0.092,0)
  addPart(mParts,link,ironCol)
 }

 // Twin curved forged-iron hame bars hugging the leather collar groove + turned dull-brass hame knobs!
 for(const f of sides){
  const hameCurve=new T.CatmullRomCurve3([
   new T.Vector3(f*0.18,-0.46,0.04),
   new T.Vector3(f*0.48,-0.74,0.05),
   new T.Vector3(f*0.64,-1.28,0.04),
   new T.Vector3(f*0.56,-1.76,0.03),
   new T.Vector3(f*0.20,-2.02,0.02)
  ])
  addPart(mParts,new T.TubeGeometry(hameCurve,18,0.028,8,false),ironCol)
  // Turned dull-brass hame ball finials crowning each iron hame tip!
  const knob=new T.SphereGeometry(0.054,12,10)
  knob.translate(f*0.17,-0.42,0.04)
  addPart(mParts,knob,dullBrass)
  const collarRing=new T.TorusGeometry(0.038,0.010,6,10)
  collarRing.rotateX(PI/2)
  collarRing.translate(f*0.175,-0.47,0.04)
  addPart(mParts,collarRing,dullBrass)

  // Forged iron trace tug-hook & clevis ring at mid-flank holding each swinging brass hame bell!
  const clevis=new T.TorusGeometry(0.042,0.012,6,10)
  clevis.translate(f*0.72,-1.36,0.03)
  addPart(mParts,clevis,ironCol)
  addPart(mParts,beamGeo([f*0.64,-1.32,0.04],[f*0.75,-1.44,0.03],0.012,0.012,6),ironCol)

  // Genuine LatheGeometry cast-brass hame bell hanging cleanly from the flank clevis!
  const bTmp=[]
  addCastBellParts(bTmp,{
   scale:0.20,
   yTop:0,
   bodyHex:bronzeBell,
   rimHex:dullBrass,
   innerHex:0x362d1a,
   crack:false
  })
  const bOne=mergeParts(bTmp)
  bOne.translate(f*0.76,-1.42,0.03)
  mParts.push(bOne)
 }

 // Forged iron lower draft-chain swag hanging cleanly beneath the collar throat between the hame bottoms.
 const swagCurve=new T.CatmullRomCurve3([
  new T.Vector3(-0.56,-1.76,0.03),
  new T.Vector3(-0.28,-2.10,0.02),
  new T.Vector3( 0.00,-2.18,0.02),
  new T.Vector3( 0.28,-2.10,0.02),
  new T.Vector3( 0.56,-1.76,0.03)
 ])
 // Small linked chain beads along the lower draft swag + center draft ring.
 for(let k=0;k<=12;k++){
  const pt=swagCurve.getPoint(k/12)
  const link=new T.TorusGeometry(0.032,0.011,6,10)
  if(k%2)link.rotateX(PI/2)
  link.translate(pt.x,pt.y,pt.z)
  addPart(mParts,link,ironCol)
 }
 const draftRing=new T.TorusGeometry(0.068,0.016,7,14)
 draftRing.translate(0,-2.24,0.02)
 addPart(mParts,draftRing,ironCol)

 // Small stamped brass plaque rivets on the collar crown nameplate.
 for(const fx of [-0.14,0.14]){
  const stud=new T.SphereGeometry(0.014,6,5)
  stud.translate(fx,-0.63,0.160)
  addPart(mParts,stud,dullBrass)
 }

 const metalGeo=mergeParts(mParts)
 disposables.push(metalGeo)
 const metalMesh=new T.Mesh(metalGeo,metalMat)
 metalMesh.castShadow=false
 metalMesh.receiveShadow=true
 swing.add(metalMesh)

 onKitClose(kit,()=>{
  host.removeFromParent()
  for(const d of disposables)d.dispose()
 })

 kit.turn=({g})=>{
  const t=g.w.time,e=elapsed(kit,'whistle-reel'),kick=e<8?exp(-e*.32):0
  const gust=windAt(t).speed/14
  swing.rotation.x=.08*gust*sin(t*1.8)+kick*.62*sin(e*5.4)
  swing.rotation.z=.05*sin(t*1.2)+kick*.35*cos(e*4.1)
 }
}

// 5. Twelve-Foot Snow Gauge: 4.1 m red-and-cream foot-banded cedar mast, spinning brass wind-cups & sliding 1894 tack carriage.
export function snowGaugeMast(m,far,kit){
 // Pink granite cairn base
 for(let i=0;i<6;i++){
  const a=i*tau/6
  m.facets('plain',0x9c857d,.52*sin(a),.12,.52*cos(a),.44,.52,.38,7)
 }
 // 12 bold alternating red and cream foot-bands (0.31 m each = 3.72 m + finial = 4.15 m)
 for(let i=0;i<12;i++){
  m.box('plain',i%2?cream:red,0,.42+i*.31,0,.26,.31,.26)
  if((i+1)%3===0)m.box('plain',iron,0,.57+i*.31,0,.78,.06,.06)
 }
 // Bold 9-foot JAN 1894 crossbar plaque
 m.box('plain',brass,0,3.18,.16,.96,.2,.08)
 function vane(b){
  b.round('plain',iron,0,0,0,.045,.26)
  for(let i=0;i<4;i++){
   const q=b.at(0,.16,0,i*PI/2)
   q.beam('plain',iron,[0,0,0],[.52,0,0],.028)
   q.round('plain',brass,.54,0,0,.11,.13,.09,8)
  }
 }
 function slider(b){
  b.box('plain',brass,0,0,0,.42,.18,.42)
  b.box('plain',red,0,0,.24,.18,.12,.22)
 }
 if(far){vane(m.at(0,4.16,0));slider(m.at(0,3.18,0));return}
 const cups=(kit.moving||kit.part)(vane,...m.point(0,4.16,0),m.a)
 const ring=(kit.moving||kit.part)(slider,...m.point(0,1.55,0),m.a)
 kit.turn=({g})=>{
  const t=g.w.time,e=elapsed(kit,'read-snow-mark'),kick=e<7?exp(-e*.38):0
  const gust=max(.5,windAt(t).speed/8)
  cups.rotation.y=m.a+t*2.4*gust+kick*24
  const lift=e<7?sin(PI*min(1,e/5.2)):0
  ring.position.y=m.y+1.55+1.63*lift
 }
}

// 6. Lantern-Glass Shoal: 3.9 m whitewashed weathered-timber shoal beacon tripod on granite
// outcrop with forged-iron straps, red sheet-iron cupola & rotating concentric Fresnel prism lens.
export function shoalBeaconLens(m,far,kit){
 if(far||!kit){
  m.facets('plain',stone,0,-.22,0,1.45,.55,1.25,9)
  for(let i=0;i<3;i++){
   const a=i*tau/3+.4
   m.beam('plain',cream,[1.08*sin(a),-.1,1.08*cos(a)],[.38*sin(a),2.9,.38*cos(a)],.15)
   m.beam('plain',red,[.76*sin(a),1.2,.76*cos(a)],[.76*sin(a+tau/3),1.2,.76*cos(a+tau/3)],.09)
  }
  m.round('plain',wood,0,2.88,0,.64,.14,.64,12)
  m.round('plain',red,0,3.88,0,.56,.34,.12,12)
  m.round('plain',0xffd275,0,3.44,0,.36,.54,.36,10)
  return
 }
 const host=new T.Group()
 host.name='Shoal beacon lens'
 host.position.set(m.x,m.y,m.z)
 host.rotation.y=m.a
 kit.root.add(host)

 const disposables=[]
 const paintMat=sharedTimberMaterial()

 // 1. Static weathered whitewashed timber tripod, barn-red bolted cross-ties, gallery deck,
 // iron anchor straps, eye-level wick-service box, red cupola & brass finial (1 shadow-casting draw!).
 const wParts=[]
 const whitewash=0xe6dfd0,barnRed=0x8d2d22,deckTimber=0x7c583b,ironDark=0x2e2c2d,brassTip=0xb89a50
 for(let i=0;i<3;i++){
  const a=i*tau/3+0.4,aNext=(i+1)*tau/3+0.4
  const p0=[1.08*sin(a),-0.10,1.08*cos(a)],p1=[0.38*sin(a),2.92,0.38*cos(a)]
  addPart(wParts,beamGeo(p0,p1,0.088,0.074,4,{square:true,uvScale:0.55}),whitewash,
   (_,py)=>0.76+0.26*min(1,max(0,py/3.0)))
  // Forged iron ankle shoe & bolt flange anchoring each tripod leg into the granite shoal!
  const shoe=new T.BoxGeometry(0.24,0.16,0.24)
  shoe.rotateY(-a)
  shoe.translate(1.02*sin(a),0.04,1.02*cos(a))
  addPart(wParts,shoe,ironDark)
  // Snug forged-iron strap collars aligned exactly to the tilted leg axis at y = 1.20 & y = 2.15!
  const legAt=u=>[1.08*sin(a)+(0.38-1.08)*sin(a)*u,-0.10+3.02*u,1.08*cos(a)+(0.38-1.08)*cos(a)*u]
  addPart(wParts,beamGeo(legAt(0.405),legAt(0.455),0.092,0.092,4,{square:true}),ironDark)
  addPart(wParts,beamGeo(legAt(0.725),legAt(0.765),0.085,0.085,4,{square:true}),ironDark)
  // Crisp barn-red horizontal cross-tie beams at mid-height (y = 1.20) & upper strut (y = 2.15).
  addPart(wParts,beamGeo([0.775*sin(a),1.20,0.775*cos(a)],[0.775*sin(aNext),1.20,0.775*cos(aNext)],0.036,0.036,4,{square:true,uvScale:0.55}),barnRed)
  addPart(wParts,beamGeo([0.555*sin(a),2.15,0.555*cos(a)],[0.555*sin(aNext),2.15,0.555*cos(aNext)],0.030,0.030,4,{square:true,uvScale:0.55}),barnRed)
  // Diagonal barn-red X-brace strut between tripod legs.
  addPart(wParts,beamGeo([0.765*sin(a),1.22,0.765*cos(a)],[0.555*sin(aNext),2.13,0.555*cos(aNext)],0.024,0.024,4,{square:true,uvScale:0.55}),barnRed)
 }
 // Weathered cedar & iron keeper wick-trimming locker mounted on the front red mid-tie (between a2 & a0)!
 {
  const a0=0.4,a2=2*tau/3+0.4
  const mx=0.775*(sin(a0)+sin(a2))*0.5,mz=0.775*(cos(a0)+cos(a2))*0.5
  const faceAng=Math.atan2(mx,mz)
  const boxBody=new T.BoxGeometry(0.34,0.28,0.20)
  boxBody.rotateY(faceAng)
  boxBody.translate(mx,1.38,mz)
  addPart(wParts,boxBody,deckTimber)
  const boxLid=new T.BoxGeometry(0.37,0.042,0.24)
  boxLid.rotateX(0.14)
  boxLid.rotateY(faceAng)
  boxLid.translate(mx,1.53,mz)
  addPart(wParts,boxLid,barnRed)
  const hasp=new T.BoxGeometry(0.038,0.11,0.024)
  hasp.rotateY(faceAng)
  hasp.translate(mx+0.105*sin(faceAng),1.38,mz+0.105*cos(faceAng))
  addPart(wParts,hasp,ironDark)
  // Dull-brass coal-oil can resting atop the keeper locker.
  const can=new T.CylinderGeometry(0.044,0.050,0.115,12)
  can.translate(mx-0.07*cos(faceAng),1.605,mz+0.07*sin(faceAng))
  addPart(wParts,can,brassTip)
  const spout=new T.ConeGeometry(0.015,0.095,8)
  spout.translate(mx-0.07*cos(faceAng),1.70,mz+0.07*sin(faceAng))
  addPart(wParts,spout,brassTip)
 }
 // Forged-iron climbing rungs bolted up the rear leg.
 for(let r=0;r<6;r++){
  const u=0.14+r*0.14,ry=u*2.85,rad=1.08-(1.08-0.38)*u,ra=0.4
  addPart(wParts,beamGeo([rad*sin(ra)-0.16*cos(ra),ry,rad*cos(ra)+0.16*sin(ra)],[rad*sin(ra)+0.16*cos(ra),ry,rad*cos(ra)-0.16*sin(ra)],0.015,0.015,6),ironDark)
 }
 // Octagonal weathered timber lantern gallery deck + iron railing ring & cast-iron lantern pedestal.
 const deck=new T.CylinderGeometry(0.68,0.65,0.14,12)
 deck.translate(0,2.89,0)
 addPart(wParts,deck,deckTimber)
 const pedestal=new T.CylinderGeometry(0.50,0.54,0.14,16)
 pedestal.translate(0,3.03,0)
 addPart(wParts,pedestal,ironDark)
 // Painted barn-red sheet-iron lantern cupola dome, ventilator ball & brass lightning spire!
 const roofEave=new T.TorusGeometry(0.56,0.032,7,18)
 roofEave.rotateX(PI/2)
 roofEave.translate(0,3.84,0)
 addPart(wParts,roofEave,ironDark)
 const dome=new T.ConeGeometry(0.57,0.38,16)
 dome.translate(0,4.03,0)
 addPart(wParts,dome,barnRed)
 const ventBall=new T.SphereGeometry(0.11,12,8)
 ventBall.translate(0,4.24,0)
 addPart(wParts,ventBall,brassTip)
 const spire=new T.ConeGeometry(0.028,0.22,8)
 spire.translate(0,4.42,0)
 addPart(wParts,spire,brassTip)

 const tripodGeo=mergeParts(wParts)
 disposables.push(tripodGeo)
 const tripodMesh=new T.Mesh(tripodGeo,paintMat)
 tripodMesh.castShadow=true
 tripodMesh.receiveShadow=true
 host.add(tripodMesh)

 // 2. Genuine Lake Nipissing granite shoal outcrop boulders grounding the beacon (1 InstancedMesh).
 const boulders=makeGraniteInstanced([
  {x: 0.00,y:-0.26,z: 0.00,sx:1.25,sy:0.44,sz:1.18,ry:0.30},
  {x: 0.72,y:-0.22,z: 0.62,sx:0.74,sy:0.36,sz:0.68,ry:1.55},
  {x:-0.78,y:-0.24,z: 0.45,sx:0.70,sy:0.34,sz:0.74,ry:2.85},
  {x:-0.12,y:-0.24,z:-0.82,sx:0.82,sy:0.38,sz:0.66,ry:4.20}
 ],{seed:461,detail:3,castShadow:false,name:'Shoal beacon granite'})
 host.add(boulders)

 // 3. Rotating stepped concentric Fresnel prism glass drum + brass glazing bars & glowing core!
 const hood=new T.Group()
 hood.position.set(0,3.10,0)
 const lParts=[]
 // Concentric stepped prismatic Fresnel lens rings (LatheGeometry with horizontal dioptric ridges).
 const fPts=[
  new T.Vector2(0.36,0.00),new T.Vector2(0.41,0.05),new T.Vector2(0.37,0.10),
  new T.Vector2(0.42,0.18),new T.Vector2(0.38,0.24),new T.Vector2(0.43,0.34),
  new T.Vector2(0.43,0.40),new T.Vector2(0.38,0.50),new T.Vector2(0.42,0.56),
  new T.Vector2(0.37,0.64),new T.Vector2(0.41,0.69),new T.Vector2(0.36,0.74)
 ]
 const fresnel=new T.LatheGeometry(fPts,24)
 addPart(lParts,fresnel,0xffe4a2)
 // 6 vertical tarnished brass glazing ribs framing the stepped Fresnel drum.
 for(let i=0;i<6;i++){
  const a=i*tau/6
  addPart(lParts,beamGeo([0.43*sin(a),0,0.43*cos(a)],[0.43*sin(a),0.74,0.43*cos(a)],0.022,0.022,6),0x7c6430)
 }
 // Upper & lower brass lens retaining rings.
 for(const ly of [0.02,0.72]){
  const ring=new T.TorusGeometry(0.42,0.024,6,20)
  ring.rotateX(PI/2)
  ring.translate(0,ly,0)
  addPart(lParts,ring,0x7c6430)
 }
 const lensGeo=mergeParts(lParts)
 const lensMat=new T.MeshStandardMaterial({
  name:'Fresnel prism lantern',
  vertexColors:true,
  emissive:new T.Color(2.4,1.5,0.48),
  emissiveIntensity:0.75,
  roughness:0.18,
  metalness:0.25
 })
 disposables.push(lensGeo,lensMat)
 const lensMesh=new T.Mesh(lensGeo,lensMat)
 lensMesh.castShadow=false
 hood.add(lensMesh)
 host.add(hood)

 const [lx,ly,lz]=m.point(0,3.45,0)
 kit.lights.push({x:lx,y:ly,z:lz,power:28,colour:0xffc456,on:g=>{
  const e=g.w.time-(g.w.province.sites.state[kit.site.id+'.trim-beacon.at']??-100)
  return .55+min(1,max(0,1-e/24))*1.8
 }})

 onKitClose(kit,()=>{
  host.removeFromParent()
  boulders.dispose()
  for(const d of disposables)d.dispose()
 })

 kit.turn=({g})=>{
  const t=g.w.time,e=elapsed(kit,'trim-beacon'),hot=e<24?max(0,1-e/24):0
  hood.rotation.y=t*(.35+1.45*hot)
  lensMat.emissiveIntensity=.75+2.6*hot
 }
}

// 7. Wagon Iron Anvil: 3.2 m bush-forge tripod, gleaming forged axle, suspended striker hammer & forge sparks.
export function railAnvilForge(m,far,kit){
 // An axle forged flat for the face, with one round journal left for a horn.
 m.round('plain',bark,0,-.22,0,.64,1.02,.58,12)
 m.box('plain',steel,-.11,.86,0,.88,.16,.33)
 m.box('plain',iron,-.11,.78,0,.86,.09,.41)
 m.tube('plain',steel,[[.28,.934,0],[.49,.94,0],[.81,.98,0]],t=>.134-.103*t,10)
 for(const x of [-.42,.19]){
  m.box('plain',iron,x,.71,0,.093,.19,.48)
  for(const s of sides)m.round('plain',brass,x,.89,s*.207,.034,.047,.032,6)
 }
 // Tall bush-forge tripod gantry rising 3.2 m above the fireweed
 for(let i=0;i<3;i++){
  const a=i*tau/3+.52
  m.beam('plain',wood,[1.65*sin(a),-.2,1.65*cos(a)],[.18*sin(a),3.25,.18*cos(a)],.14)
 }
 m.round('plain',iron,0,3.18,0,.22,.16,.22,8)
 // Glowing stone coal hearth beside the block
 m.facets('plain',stone,-1.55,.05,.65,.78,.68,.68,8)
 m.fire(-1.55,.68,.65,.62,.42,{lit:true})
 m.effect('smoke',-1.55,1.15,.65,.16,.05)
 function striker(b){
  b.beam('plain',iron,[0,0,0],[0,-1.88,0],.035)
  b.box('plain',iron,0,-1.96,0,.38,.22,.22)
  b.box('plain',steel,.2,-1.96,0,.1,.22,.22)
 }
 if(far){striker(m.at(0,3.12,0));return}
 const hammer=(kit.moving||kit.part)(striker,...m.point(0,3.12,0),m.a)
 const flash=glow(kit,b=>b.facets('plain',0xfff2a8,0,0,0,.32,.32,.32,7),...m.point(0,.98,0),m.a,[5.5,3.2,.8])
 const [lx,ly,lz]=m.point(0,1.25,.3)
 kit.lights.push({x:lx,y:ly,z:lz,power:24,colour:0xffaa44,on:g=>{
  const e=g.w.time-(g.w.province.sites.state[kit.site.id+'.ring-rail.at']??-100)
  return e>=0&&e<3.2?exp(-e*1.4)*2.2:.25
 }})
 kit.turn=({g})=>{
  const t=g.w.time,e=elapsed(kit,'ring-rail'),kick=e<5?exp(-e*.6):0
  hammer.rotation.z=.05*sin(t*1.5)+kick*.78*sin(e*9.5)
  const sp=e<1.8?exp(-e*2.4):0
  flash.group.visible=sp>.06
  flash.group.scale.setScalar(.3+1.4*sp)
  flash.mat.emissiveIntensity=3.5*sp
 }
}

// 8. Cedar Shingle-Horse: roofed red-cedar shake drying gantry with banded split-shake bundles,
// pegged straddle shaving-horse, curled shavings heap, wooden club mallet, and animated forged-iron froe.
export function shingleHorse(m,far,kit){
 if(far||!kit){
  for(const fx of [-1.7,1.7]){
   m.beam('plain',wood,[fx,-.2,-1.15],[fx,2.55,-1.15],.15)
   m.beam('plain',bark,[fx,2.55,-1.85],[fx,3.05,-1.15],.11)
   m.beam('plain',bark,[fx,2.55,-.45],[fx,3.05,-1.15],.11)
  }
  m.box('plain',cedar,0,2.82,-1.15,3.8,.18,1.65)
  for(const ry of [.48,1.2,1.92])m.box('plain',0xc47743,0,ry,-1.15,3.0,.46,.82)
  m.box('plain',wood,0,.86,.82,2.25,.18,.4)
  for(const fx of [-.86,.86])for(const fz of [.52,1.12])m.beam('plain',bark,[fx,-.15,fz],[fx*.72,.88,.82],.08)
  m.box('plain',cedar,-.15,1.12,.82,.26,.48,.22)
  return
 }
 const host=new T.Group()
 host.name='Cedar shingle horse'
 host.position.set(m.x,m.y,m.z)
 host.rotation.y=m.a
 kit.root.add(host)

 const disposables=[]
 const timberMat=sharedTimberMaterial()
 const metalMat=sharedMetalMaterial()
 const wParts=[]
 const postCol=0x7a5234,barkCol=0x523927,benchCol=0x8c5b37,strapCol=0x332d28
 const shakeCols=[0xb86634,0xc77742,0xa6582c,0xd28b4e,0x995832]
 const shavCols=[0xe5c387,0xd9ad6a,0xecce96,0xc98f4f]

 // 1. Peaked weathered-cedar shake drying gantry behind the horse (z = -1.15).
 for(const fx of [-1.70,1.70]){
  addPart(wParts,beamGeo([fx,-0.20,-1.15],[fx,2.58,-1.15],0.095,0.088,4,{square:true,uvScale:0.55}),postCol,
   (_,py)=>0.74+0.26*min(1,max(0,py/2.6)))
  // Peaked roof rafters & angled diagonal knee braces
  addPart(wParts,beamGeo([fx,2.44,-1.92],[fx,3.04,-1.15],0.052,0.052,4,{square:true,uvScale:0.55}),barkCol)
  addPart(wParts,beamGeo([fx,2.44,-0.38],[fx,3.04,-1.15],0.052,0.052,4,{square:true,uvScale:0.55}),barkCol)
  addPart(wParts,beamGeo([fx,1.98,-1.15],[fx-Math.sign(fx)*0.52,2.50,-1.15],0.044,0.044,4,{square:true}),barkCol)
 }
 // Top tie-beam & ridge beam
 addPart(wParts,beamGeo([-1.82,2.52,-1.15],[1.82,2.52,-1.15],0.068,0.068,4,{square:true,uvScale:0.55}),postCol)
 addPart(wParts,beamGeo([-1.92,3.04,-1.15],[1.92,3.04,-1.15],0.055,0.055,4,{square:true,uvScale:0.55}),barkCol)
 // Pitched overlapping cedar-board roof slopes (front & back, instead of a flat slab!)
 for(const side of [-1,1]){
  for(let b=0;b<4;b++){
   const t=(b+0.5)/4
   const ry=3.02-t*0.56,rz=-1.15+side*(t*0.76)
   const plank=new T.BoxGeometry(3.86,0.036,0.23)
   plank.rotateX(side*0.64)
   plank.translate(0,ry,rz)
   addPart(wParts,plank,b%2?0x8a5837:0x7b4e30)
  }
 }
 // Three open shelf-rail tiers holding 12 banded split-cedar shake bundles (4 per tier)!
 for(let ti=0;ti<3;ti++){
  const sy=[0.46,1.18,1.90][ti]
  for(const rz of [-1.46,-0.84]){
   addPart(wParts,beamGeo([-1.72,sy,rz],[1.72,sy,rz],0.042,0.042,4,{square:true,uvScale:0.55}),barkCol)
  }
  for(let bi=0;bi<4;bi++){
   const bx=-1.14+bi*0.76
   const seed=ti*13+bi*7
   // Each bundle is 5 staggered split cedar shake layers with subtle colour & taper variation
   for(let li=0;li<5;li++){
    const lx=bx+((seed+li*3)%5-2)*0.008
    const lz=-1.15+((seed+li*5)%5-2)*0.014
    const ly=sy+0.075+li*0.078
    const layer=new T.BoxGeometry(0.65,0.068,0.74+((seed+li)%3)*0.025)
    layer.rotateY(((seed+li*7)%7-3)*0.012)
    layer.translate(lx,ly,lz)
    addPart(wParts,layer,shakeCols[(seed+li)%shakeCols.length],
     (_,py)=>0.88+0.14*min(1,max(0,(py-sy)/0.44)))
   }
   // Two dark binding straps cinched around each shake bundle
   for(const sx of [-0.18,0.18]){
    const band=new T.BoxGeometry(0.028,0.405,0.78)
    band.translate(bx+sx,sy+0.235,-1.15)
    addPart(wParts,band,strapCol)
   }
  }
 }

 // 2. Foreground pegged straddle shaving-horse (z = 0.82).
 // Heavy hewn plank bench with chamfered underside cleats & protruding round oak tenon pegs
 const seat=new T.BoxGeometry(2.26,0.135,0.38)
 seat.translate(0,0.92,0.82)
 addPart(wParts,seat,benchCol,(_,py)=>0.86+0.16*min(1,max(0,(py-0.84)/0.14)))
 // Sloped breast-table rising toward the clamping head on the left side
 const ramp=new T.BoxGeometry(0.68,0.075,0.30)
 ramp.rotateZ(0.24)
 ramp.translate(-0.34,1.04,0.82)
 addPart(wParts,ramp,0x99653d)
 // Four splayed shaved-bark round legs + lower cross stretchers + foot-treadle clamp bar
 for(const fx of [-0.88,0.88]){
  for(const fz of [0.54,1.10]){
   addPart(wParts,beamGeo([fx,-0.12,fz],[fx*0.76,0.94,0.82+(fz-0.82)*0.42],0.056,0.048,8),barkCol,
    (_,py)=>0.70+0.30*min(1,max(0,py/0.95)))
   // Visible pegged tenon cap protruding slightly through top of the bench
   const peg=new T.CylinderGeometry(0.036,0.036,0.025,8)
   peg.translate(fx*0.76,0.995,0.82+(fz-0.82)*0.42)
   addPart(wParts,peg,0xc69862)
  }
  addPart(wParts,beamGeo([fx*0.86,0.28,0.58],[fx*0.86,0.28,1.06],0.034,0.034,6),barkCol)
 }
 // Foot-clamp pivot frame & wooden clamping jaw holding the upright bolt
 addPart(wParts,beamGeo([-0.30,0.22,0.68],[-0.26,1.22,0.68],0.028,0.028,6),postCol)
 addPart(wParts,beamGeo([-0.30,0.22,0.96],[-0.26,1.22,0.96],0.028,0.028,6),postCol)
 addPart(wParts,beamGeo([-0.30,0.24,0.64],[-0.30,0.24,1.00],0.032,0.032,6),postCol)
 const jaw=new T.BoxGeometry(0.11,0.085,0.34)
 jaw.translate(-0.26,1.22,0.82)
 addPart(wParts,jaw,postCol)

 // Upright quarter-round red-cedar bolt clamped in the horse (rough bark back, warm split cedar face!)
 const bolt=new T.CylinderGeometry(0.135,0.148,0.52,10)
 bolt.translate(-0.14,1.24,0.82)
 addPart(wParts,bolt,0xc4733e,(px,py,pz)=>{
  const barkSide=px<-0.18||pz<0.76
  return barkSide?0.58:0.96+0.08*min(1,max(0,(py-1.0)/0.5))
 })
 // Freshly riven cedar shake resting flat on the right side of the horse + turned wooden froe club (mallet)!
 const spareShake=new T.BoxGeometry(0.46,0.020,0.19)
 spareShake.rotateY(0.18)
 spareShake.translate(0.48,1.00,0.83)
 addPart(wParts,spareShake,0xdaa162)
 // Wooden club mallet (beetle) resting beside the spare shake
 const malHead=new T.CylinderGeometry(0.056,0.064,0.21,12)
 malHead.rotateZ(PI/2)
 malHead.rotateY(-0.32)
 malHead.translate(0.84,1.045,0.77)
 addPart(wParts,malHead,0x9e7144)
 const malHandle=new T.CylinderGeometry(0.021,0.025,0.28,10)
 malHandle.rotateZ(PI/2)
 malHandle.rotateY(-0.32)
 malHandle.translate(0.64,1.03,0.835)
 addPart(wParts,malHandle,0xcda56e)

 // 3. Organic pile of 54 curled fresh cedar wood shavings & split chips around the shaving-horse!
 for(let i=0;i<54;i++){
  const ang=i*2.39996
  const r=0.12+Math.sqrt(i/54)*0.86
  const sx=Math.cos(ang)*r*1.12,sz=0.82+Math.sin(ang)*r*0.74
  const hgt=0.015+max(0,1-r/0.95)*0.095
  const len=0.11+(i%5)*0.028,wid=0.032+(i%4)*0.011
  const curl=new T.BoxGeometry(len,0.008,wid)
  curl.rotateX(((i*7)%11-5)*0.09)
  curl.rotateZ(((i*11)%13-6)*0.08)
  curl.rotateY(ang+((i*3)%5)*0.4)
  curl.translate(sx,hgt,sz)
  addPart(wParts,curl,shavCols[i%shavCols.length])
 }

 const staticGeo=mergeParts(wParts)
 disposables.push(staticGeo)
 const staticMesh=new T.Mesh(staticGeo,timberMat)
 staticMesh.castShadow=true
 staticMesh.receiveShadow=true
 host.add(staticMesh)

 // 4. Animated forged-iron froe, turned ash handle & freshly splitting cedar shake!
 const blade=new T.Group()
 blade.position.set(-0.12,1.44,0.82)
 const fmParts=[],fwParts=[]
 // Forged dark-iron froe blade with tapered honed bevel & circular forged eye collar
 const fSpine=new T.BoxGeometry(0.42,0.072,0.024)
 fSpine.translate(0.02,0.01,0)
 addPart(fmParts,fSpine,0x34363a)
 const fEdge=new T.BoxGeometry(0.41,0.026,0.010)
 fEdge.translate(0.02,-0.034,0)
 addPart(fmParts,fEdge,0x8e969e)
 const fEye=new T.CylinderGeometry(0.038,0.038,0.082,12)
 fEye.translate(-0.19,0.005,0)
 addPart(fmParts,fEye,0x2e3034)
 const fMetalGeo=mergeParts(fmParts)
 // Turned blonde-ash froe handle rising from the forged eye
 const handle=new T.CylinderGeometry(0.020,0.026,0.54,10)
 handle.translate(-0.19,0.26,0)
 addPart(fwParts,handle,0xdac094)
 // Tapered split cedar shake peeling cleanly away from the bolt under the froe edge
 const splitShake=new T.BoxGeometry(0.022,0.44,0.20)
 splitShake.rotateZ(-0.16)
 splitShake.translate(0.14,-0.02,0)
 addPart(fwParts,splitShake,0xdfaa68)
 const fWoodGeo=mergeParts(fwParts)
 disposables.push(fMetalGeo,fWoodGeo)

 const fMetalMesh=new T.Mesh(fMetalGeo,metalMat)
 fMetalMesh.castShadow=false
 fMetalMesh.receiveShadow=true
 const fWoodMesh=new T.Mesh(fWoodGeo,timberMat)
 fWoodMesh.castShadow=false
 fWoodMesh.receiveShadow=true
 blade.add(fMetalMesh,fWoodMesh)
 host.add(blade)

 onKitClose(kit,()=>{
  host.removeFromParent()
  for(const d of disposables)d.dispose()
 })

 kit.turn=({g})=>{
  const t=g.w.time,e=elapsed(kit,'split-shake'),kick=e<5?exp(-e*.55):0
  blade.rotation.z=-.12+.04*sin(t*1.2)-kick*.88*sin(e*7.2)
  blade.position.y=1.44-.18*kick*max(0,sin(e*7.2))
 }
}

// 9. Abandoned Sleigh Runners: 3.2 m propped 12-ft iron-shod logging runners against a windfall + swinging skidding-chain & sleigh bells.
export function sleighRunners(m,far,kit){
 // Weathered cedar windfall timber cross-brace
 m.beam('plain',bark,[-2.6,.22,-1.1],[2.6,1.58,-1.1],.28)
 // Two massive 12-foot curved ash logging runners propped upright & shining with forged steel shoes
 for(const fx of [-1.05,1.05]){
  m.tube('plain',cedar,[[fx,-.15,1.55],[fx,.95,.65],[fx,2.35,-.35],[fx,3.15,-.95],[fx,3.38,-1.45]],.12,7)
  m.tube('plain',steel,[[fx,-.18,1.62],[fx,.92,.73],[fx,2.32,-.27],[fx,3.12,-.87],[fx,3.36,-1.42]],.045,6)
  m.beam('plain',wood,[fx,.75,.5],[fx,1.72,-.95],.09)
 }
 // Heavy cross-bolster tying the pair of runners high above the wildflowers
 m.box('plain',wood,0,2.28,-.32,2.58,.24,.22)
 m.box('plain',red,0,2.28,-.2,2.2,.1,.08)
 function chains(b){
  for(const fx of [-.75,0,.75]){
   b.beam('plain',iron,[fx,0,0],[fx,-1.18,0],.038)
   b.round('plain',brass,fx,-1.24,0,.13,.14,.1,8)
  }
  b.box('plain',iron,0,-.56,0,1.62,.06,.06)
 }
 if(far){chains(m.at(0,2.16,-.22));return}
 const swing=(kit.moving||kit.part)(chains,...m.point(0,2.16,-.22),m.a)
 kit.turn=({g})=>{
  const t=g.w.time,e=elapsed(kit,'pace-runners'),kick=e<6?exp(-e*.4):0
  swing.rotation.x=.06*sin(t*1.6)+kick*.58*sin(e*6.8)
  swing.rotation.z=kick*.22*cos(e*5.2)
 }
}

// 10. Whirlpool Marker Keg: 3.3 m river-driver's lashed tripod spar, red pennant & swinging iron-chained tarred oak marker keg.
export function whirlpoolKeg(m,far,kit){
 // Bleached pine root + tall lashed river-driver's marker spar tripod
 m.round('plain',0xb9aa93,-1.2,-.15,-.55,.52,.85,.44,9)
 for(let i=0;i<3;i++){
  const a=i*tau/3+.3
  m.beam('plain',0xc4b59c,[1.35*sin(a),-.2,1.35*cos(a)],[.12*sin(a),3.35,.12*cos(a)],.13)
 }
 // High red river-driver's sash pennant flying from the peak (reads from skiff across the bay!)
 m.box('plain',red,.52,3.12,0,1.15,.32,.05)
 function keg(b){
  b.beam('plain',iron,[0,0,0],[0,-1.52,0],.045)
  b.round('plain',tar,0,-2.05,0,.48,.92,.44,12)
  b.round('plain',red,0,-1.78,0,.5,.18,.48,12)
  b.round('plain',red,0,-2.32,0,.5,.18,.48,12)
  b.round('plain',iron,0,-2.05,0,.51,.08,.51,12)
 }
 if(far){keg(m.at(0,3.22,0));return}
 const buoy=(kit.moving||kit.part)(keg,...m.point(0,3.22,0),m.a)
 kit.turn=({g})=>{
  const t=g.w.time,e=elapsed(kit,'pull-chain'),kick=e<7?exp(-e*.34):0
  buoy.position.y=m.y+3.22+.32*kick*max(0,sin(PI*min(1,e/2.2)))
  buoy.rotation.x=.07*sin(t*1.5)+kick*.56*sin(e*5.2)
  buoy.rotation.z=.05*cos(t*1.1)+kick*.32*cos(e*4.3)
 }
}
