// La Vase Divide custom WebGPU landmark:
// Height-of-Land Watershed Divide Cairn & Twin Portage Canoe Rest
// - Dry-laid pink-grey Canadian Shield granite survey obelisk on stepped plinth
// - Engraved directional brass arms pointing WEST (Lake Nipissing / Huron) & EAST (Trout Lake / Ottawa)
// - Split-water granite spring basin with dual animated trickles parting west & east
// - Twin weathered cedar portage canoe-rest yokes flanking the crest so paddlers can set down their canoes
import * as T from 'three'
import {
 addPart,mergeParts,beamGeo,onKitClose,
 sharedTimberMaterial,sharedMetalMaterial
} from './stopArt.js'

const {PI,sin,cos,abs,min,max}=Math

let _cairnStoneTex=null,_plaqueTex=null,_trickleTex=null

function hash2(x,y){
 const n=sin(x*127.1+y*311.7)*43758.5453
 return n-Math.floor(n)
}

function getCairnGraniteTex(){
 if(_cairnStoneTex)return _cairnStoneTex
 const S=256
 const c=document.createElement('canvas');c.width=S;c.height=S
 const g=c.getContext('2d')
 g.fillStyle='#beb6ac';g.fillRect(0,0,S,S)
 for(let i=0;i<360;i++){
  const x=hash2(i,51)*S,y=hash2(i,52)*S
  const rx=5+hash2(i,53)*18,ry=3+hash2(i,54)*9
  const k=hash2(i,55)
  g.fillStyle=k<.34?'rgba(196,177,164,0.48)':k<.68?'rgba(146,144,140,0.44)':'rgba(112,118,100,0.32)'
  g.beginPath();g.ellipse(x,y,rx,ry,hash2(i,56)*PI,0,PI*2);g.fill()
 }
 // Horizontal dressed-stone mortar joints
 for(let row=0;row<6;row++){
  const y=row*(S/6)+10
  g.strokeStyle='rgba(78,74,69,0.42)';g.lineWidth=2
  g.beginPath();g.moveTo(0,y);g.lineTo(S,y);g.stroke()
  for(let col=0;col<3;col++){
   const x=((col+(row%2)*.5)*(S/3))%S
   g.beginPath();g.moveTo(x,y);g.lineTo(x,y+S/6);g.stroke()
  }
 }
 _cairnStoneTex=new T.CanvasTexture(c)
 _cairnStoneTex.wrapS=_cairnStoneTex.wrapT=T.RepeatWrapping
 _cairnStoneTex.colorSpace=T.SRGBColorSpace
 _cairnStoneTex.repeat.set(1.5,2.0)
 return _cairnStoneTex
}

function getBrassPlaqueTex(){
 if(_plaqueTex)return _plaqueTex
 const W=512,H=256
 const c=document.createElement('canvas');c.width=W;c.height=H
 const g=c.getContext('2d')
 const grad=g.createLinearGradient(0,0,W,H)
 grad.addColorStop(0,'#b59048')
 grad.addColorStop(0.5,'#c9a65c')
 grad.addColorStop(1,'#9b7837')
 g.fillStyle=grad;g.fillRect(0,0,W,H)
 g.strokeStyle='#4e3b1b';g.lineWidth=10
 g.strokeRect(12,12,W-24,H-24)
 g.lineWidth=2
 g.strokeRect(24,24,W-48,H-48)
 g.fillStyle='#2c2110'
 g.textAlign='center'
 g.font='bold 34px Georgia, serif'
 g.fillText('LA VASE HEIGHT OF LAND',W/2,84)
 g.font='bold 24px Georgia, serif'
 g.fillText('PARTAGE DES EAUX · 1858',W/2,124)
 g.beginPath();g.moveTo(76,146);g.lineTo(W-76,146);g.stroke()
 g.font='bold 22px Georgia, serif'
 g.fillText('← LAKE NIPISSING        OTTAWA RIVER →',W/2,190)
 g.font='italic 19px Georgia, serif'
 g.fillText('HURON WEST · ST. LAWRENCE EAST',W/2,222)
 _plaqueTex=new T.CanvasTexture(c)
 _plaqueTex.colorSpace=T.SRGBColorSpace
 return _plaqueTex
}

function getTrickleTex(){
 if(_trickleTex)return _trickleTex
 const W=128,H=256
 const c=document.createElement('canvas');c.width=W;c.height=H
 const g=c.getContext('2d')
 g.fillStyle='#29505d';g.fillRect(0,0,W,H)
 for(let i=0;i<90;i++){
  const x=hash2(i,71)*W,y=hash2(i,72)*H
  const rw=2+hash2(i,73)*6,rh=18+hash2(i,74)*56
  g.fillStyle=i%2?'rgba(210,235,244,0.46)':'rgba(110,165,182,0.34)'
  for(const oy of [y,y-H]){
   if(oy+rh<0||oy>H)continue
   g.beginPath();g.ellipse(x,oy+rh*.5,rw*.5,rh*.5,0,0,PI*2);g.fill()
  }
 }
 _trickleTex=new T.CanvasTexture(c)
 _trickleTex.wrapS=_trickleTex.wrapT=T.RepeatWrapping
 _trickleTex.colorSpace=T.SRGBColorSpace
 _trickleTex.repeat.set(1,2)
 return _trickleTex
}

function chainTurn(kit,fn){
 const prev=kit.turn
 kit.turn=ctx=>{
  if(prev)prev(ctx)
  fn(ctx)
 }
}

export function laVaseDivideStone(kit,pr){
 const baseY=kit.ground?kit.ground(pr.x,pr.z):0
 const host=new T.Group()
 host.name='La Vase Divide Watershed Cairn'
 host.position.set(pr.x,baseY,pr.z)
 host.rotation.y=pr.a||0
 kit.root.add(host)

 const disposables=[]
 const stoneMat=new T.MeshStandardMaterial({
  map:getCairnGraniteTex(),vertexColors:true,roughness:.88,metalness:.03,name:'divide-cairn-stone'
 })
 const metalMat=sharedMetalMaterial({metalness:.76,roughness:.32,name:'divide-cairn-brass'})
 const timberMat=sharedTimberMaterial({roughness:.84,name:'divide-cairn-cedar'})
 const plaqueMat=new T.MeshStandardMaterial({
  map:getBrassPlaqueTex(),metalness:.62,roughness:.38,name:'divide-cairn-plaque'
 })
 const westTex=getTrickleTex().clone(),eastTex=getTrickleTex().clone()
 westTex.needsUpdate=eastTex.needsUpdate=true
 const westWaterMat=new T.MeshStandardMaterial({
  map:westTex,roughness:.20,metalness:.16,transparent:true,opacity:.92,name:'divide-water-west'
 })
 const eastWaterMat=new T.MeshStandardMaterial({
  map:eastTex,roughness:.20,metalness:.16,transparent:true,opacity:.92,name:'divide-water-east'
 })
 disposables.push(stoneMat,plaqueMat,westTex,eastTex,westWaterMat,eastWaterMat)

 const stones=[],brass=[],wood=[]

 // A. Stepped octagonal Canadian Shield granite plinth (2.8 m wide)
 const plinth1=new T.CylinderGeometry(1.55,1.72,.32,8)
 plinth1.translate(0,.16,0)
 addPart(stones,plinth1,0xc6beb4)
 const plinth2=new T.CylinderGeometry(1.16,1.28,.28,8)
 plinth2.translate(0,.44,0)
 addPart(stones,plinth2,0xd0c8be)

 // B. Tapered dressed-granite watershed obelisk rising to 3.15 m
 const shaft=new T.CylinderGeometry(.42,.66,2.15,4)
 shaft.rotateY(PI/4);shaft.translate(0,1.62,0)
 addPart(stones,shaft,0xd5cdc3)
 const cap=new T.ConeGeometry(.56,.58,4)
 cap.rotateY(PI/4);cap.translate(0,2.96,0)
 addPart(stones,cap,0xc9c1b6)

 // Natural rough Shield boulders tucked gently around the base of the plinth
 for(const [bx,bz,rx,ry,rz,col] of [
  [-1.75,.55,.52,.32,.44,0xbcb4aa],[1.78,.48,.48,.30,.42,0xc2bab0],
  [-1.55,-.85,.44,.26,.40,0xb6aea4],[1.62,-.80,.46,.28,.38,0xc0b8ae]
 ]){
  const g=new T.DodecahedronGeometry(1,1)
  g.scale(rx,ry,rz);g.translate(bx,ry*.65,bz)
  addPart(stones,g,col)
 }

 // C. Engraved bronze plaque mounted on both north (down-street) and south (chapel) faces
 const plaqueGeo=new T.PlaneGeometry(.82,.42)
 const pNorth=new T.Mesh(plaqueGeo,plaqueMat)
 pNorth.position.set(0,1.65,-.44);pNorth.rotation.y=PI;pNorth.rotation.x=-.08
 const pSouth=new T.Mesh(plaqueGeo,plaqueMat)
 pSouth.position.set(0,1.65,.44);pSouth.rotation.x=-.08
 host.add(pNorth,pSouth)
 disposables.push(plaqueGeo)

 // D. Cast-brass twin watershed directional finial & rain-gauge cup on top (y = 3.2..4.15 m)
 const spire=new T.CylinderGeometry(.032,.048,.92,8)
 spire.translate(0,3.62,0)
 addPart(brass,spire,0xc79e49)
 const orb=new T.SphereGeometry(.11,10,8)
 orb.translate(0,3.34,0)
 addPart(brass,orb,0xd4ad58)
 // East-West watershed directional arrow bar (x-axis: -x West Nipissing, +x East Ottawa)
 const arm=new T.BoxGeometry(1.75,.055,.055)
 arm.translate(0,3.88,0)
 addPart(brass,arm,0xd2a852)
 const westTip=new T.ConeGeometry(.12,.28,4)
 westTip.rotateZ(PI/2);westTip.translate(-.98,3.88,0)
 addPart(brass,westTip,0xd9b35e)
 const eastTip=new T.ConeGeometry(.12,.28,4)
 eastTip.rotateZ(-PI/2);eastTip.translate(.98,3.88,0)
 addPart(brass,eastTip,0xd9b35e)
 // Brass compass ring & small survey rain-gauge mounted on the north-west ledge
 const ring=new T.TorusGeometry(.26,.024,6,18)
 ring.translate(0,3.88,0)
 addPart(brass,ring,0xb88e3d)
 const gauge=new T.CylinderGeometry(.075,.065,.32,10)
 gauge.translate(-.82,.72,-.48)
 addPart(brass,gauge,0xc89f4b)

 // E. Split-Water Granite Trough at the north base: one spring dividing west (Nipissing) & east (Ottawa)!
 for(const sx of [-1,1]){
  const chWallF=new T.BoxGeometry(2.15,.22,.12)
  chWallF.translate(sx*1.18,.44,-1.05)
  addPart(stones,chWallF,0xbcb4aa)
  const chWallB=new T.BoxGeometry(2.15,.22,.12)
  chWallB.translate(sx*1.18,.44,-.65)
  addPart(stones,chWallB,0xb6aea4)
  const chFloor=new T.BoxGeometry(2.15,.10,.34)
  chFloor.translate(sx*1.18,.38,-.85)
  addPart(stones,chFloor,0x9e978e)
 }
 // Center watershed divider wedge stone
 const wedge=new T.ConeGeometry(.24,.34,4)
 wedge.rotateY(PI/4);wedge.translate(0,.52,-.85)
 addPart(stones,wedge,0xd0c8be)
 // Animated split-water ribbons flowing opposite ways (west -> -x, east -> +x)
 const wRunGeo=new T.PlaneGeometry(2.05,.30)
 wRunGeo.rotateX(-PI/2)
 const wRun=new T.Mesh(wRunGeo,westWaterMat)
 wRun.position.set(-1.16,.48,-.85)
 const eRunGeo=new T.PlaneGeometry(2.05,.30)
 eRunGeo.rotateX(-PI/2)
 const eRun=new T.Mesh(eRunGeo,eastWaterMat)
 eRun.position.set(1.16,.48,-.85)
 host.add(wRun,eRun)
 disposables.push(wRunGeo,eRunGeo)

 // F. Twin Weathered Cedar Portage Canoe-Rest Racks flanking the cairn (x = -3.6 and +3.6)
 const addCanoeRest=(rx,rz,ry)=>{
  const g=new T.Group()
  g.position.set(rx,0,rz);g.rotation.y=ry
  const parts=[]
  for(const pz of [-1.25,1.25]){
   for(const px of [-.42,.42]){
    const post=new T.CylinderGeometry(.065,.075,1.28,7)
    post.rotateZ(px>0?.18:-.18)
    post.translate(px,.58,pz)
    addPart(parts,post,0x7d654b)
   }
   const cross=new T.BoxGeometry(.96,.10,.12)
   cross.translate(0,1.16,pz)
   addPart(parts,cross,0x8b7256)
  }
  const rail=new T.BoxGeometry(.10,.09,2.75)
  rail.translate(0,1.08,0)
  addPart(parts,rail,0x755f47)
  const geo=mergeParts(parts)
  disposables.push(geo)
  const m=new T.Mesh(geo,timberMat)
  m.castShadow=m.receiveShadow=true
  g.add(m)
  host.add(g)
 }
 addCanoeRest(-3.75,.25,.12)
 addCanoeRest(3.75,.25,-.12)

 const stoneGeo=mergeParts(stones),brassGeo=mergeParts(brass)
 disposables.push(stoneGeo,brassGeo)
 const sM=new T.Mesh(stoneGeo,stoneMat),bM=new T.Mesh(brassGeo,metalMat)
 sM.castShadow=sM.receiveShadow=bM.castShadow=true
 host.add(sM,bM)

 onKitClose(kit,()=>{
  host.removeFromParent()
  for(const d of disposables)d.dispose()
 })

 let lastT=null
 chainTurn(kit,({g})=>{
  const t=g?.w?.time||0
  const dt=lastT==null?0.016:min(.1,max(0,abs(t-lastT)))
  lastT=t
  // Water visibly parts opposite ways from the crest!
  westTex.offset.x=(westTex.offset.x+dt*.55)%1
  eastTex.offset.x=(eastTex.offset.x-dt*.55)%1
 })
}
