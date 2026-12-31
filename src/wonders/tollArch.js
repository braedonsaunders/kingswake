// The Stone Toll-Arch & Gravity-Wagon Scale (Highway 534 / Road 69 at 40569, 18144):
// Pure WebGPU-safe PBR + graniteMasonry (src/webgpu/stonework.js) + high-res CanvasTextures (anisotropy=8), zero GLSL.
// 1. tollArchMonument (custom building, w:8.6, d:3.4, h:7.4):
//    - Towering coursed Shield granite triumphal highway toll-arch straddling the gravel weigh-lane,
//      carved keystone plaque ("COUNTY BRIDGE TOLL · 1¢ · BRIDGE REROUTED 1904"), twin wrought-iron
//      carriage lanterns, animated red-and-white striped toll boom, creaking oak gravity-wagon weighbridge,
//      tipping iron balance beam, chained 1-TON OFFICIAL TEST BOULDER, and clanging brass toll bell.
// 2. tollArchAlcove (custom walkable building, open:true, w:4.6, d:4.2, h:2.65):
//    - Bespoke dry-stone toll-keeper's alcove & weigh-room with crooked corrugated tin lean-to roof,
//      oak toll-token pigeonhole cabinet packed with unissued brass tokens, giant hanging brass
//      boot-and-pocket scale pan on a steelyard beam, framed 1904 BRIDGE TOLL TARIFF, and glowing coal brazier.
// 3. tollArchYard (custom prop):
//    - Split granite milestone obelisk approach sign, chalked toll tally easel ("WAGONS TOLLED THIS YEAR: 2 (BOTH WERE ME)"),
//      spare calibration granite weights, iron wheel-chocks, and natural Shield granite verge boulders.
import * as T from 'three'
import {
 addPart,mergeParts,beamGeo,onKitClose,
 sharedTimberMaterial,sharedPaintedWoodMaterial,sharedMetalMaterial
} from './stopArt.js'
import {weathered,rockMaterial} from '../wildRocks.js'
import {graniteMasonry} from '../webgpu/stonework.js'
import {whitePineLogMaterials,addPineLog} from '../settle/pineLogs.js'
import {buildingSpec} from '../../shared/settle/kit.js'

const {PI,sin,cos,abs,max}=Math

let _wildRockMat=null,_brassMat=null,_tinRoofMat=null,_inFloorMat=null
let _keystoneTex=null,_tariffTex=null,_ledgerTex=null,_roadShieldTex=null,_boulderTagTex=null
const _rockGeos=new Map()

function hash2(x,y){
 const n=sin(x*127.1+y*311.7)*43758.5453
 return n-Math.floor(n)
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

function chainTurn(kit,fn){
 const prev=kit.turn
 kit.turn=ctx=>{prev?.(ctx);fn(ctx)}
}

function sharpSignTex(c){
 const tex=new T.CanvasTexture(c)
 tex.colorSpace=T.SRGBColorSpace
 tex.anisotropy=8
 return tex
}

function sharedWildRock(){
 if(!_wildRockMat){
  _wildRockMat=rockMaterial()
  _wildRockMat.userData.shared=true
 }
 return _wildRockMat
}

function getTollBrassMat(){
 if(_brassMat)return _brassMat
 const S=256
 const cA=document.createElement('canvas');cA.width=S;cA.height=S
 const gA=cA.getContext('2d')
 gA.fillStyle='#c49b44';gA.fillRect(0,0,S,S)
 for(let y=0;y<S;y++){
  const v=hash2(y,19)
  gA.fillStyle=v>.5?`rgba(255,232,162,${0.06+v*0.08})`:`rgba(70,48,14,${0.08+(1-v)*0.10})`
  gA.fillRect(0,y,S,1)
 }
 const map=new T.CanvasTexture(cA);map.wrapS=map.wrapT=T.RepeatWrapping;map.colorSpace=T.SRGBColorSpace
 _brassMat=new T.MeshStandardMaterial({map,metalness:.88,roughness:.36,vertexColors:true,name:'toll-arch-brass'})
 _brassMat.userData.shared=true
 return _brassMat
}

function getCrookedTinMat(){
 if(_tinRoofMat)return _tinRoofMat
 const S=512
 const c=document.createElement('canvas');c.width=S;c.height=S
 const g=c.getContext('2d')
 const cB=document.createElement('canvas');cB.width=S;cB.height=S
 const gB=cB.getContext('2d')
 for(let x=0;x<S;x++){
  const w=.5+.5*sin(x/S*PI*36)
  const v=Math.round(108+w*42)
  g.fillStyle=`rgb(${v+6},${v+4},${v})`
  g.fillRect(x,0,1,S)
  const b=Math.round(92+w*140)
  gB.fillStyle=`rgb(${b},${b},${b})`
  gB.fillRect(x,0,1,S)
 }
 for(let i=0;i<900;i++){
  const x=hash2(i,7)*S,y=hash2(i,8)*S
  g.fillStyle=hash2(i,9)>.55?'rgba(128,62,28,.24)':'rgba(54,48,44,.16)'
  g.fillRect(x,y,4+hash2(i,10)*18,2+hash2(i,11)*9)
 }
 const map=new T.CanvasTexture(c);map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(2,2);map.colorSpace=T.SRGBColorSpace
 const bumpMap=new T.CanvasTexture(cB);bumpMap.wrapS=bumpMap.wrapT=T.RepeatWrapping;bumpMap.repeat.set(2,2)
 _tinRoofMat=new T.MeshStandardMaterial({map,bumpMap,bumpScale:.035,roughness:.62,metalness:.58,vertexColors:true,name:'toll-crooked-tin'})
 _tinRoofMat.userData.shared=true
 return _tinRoofMat
}

function getAlcoveFloorMat(){
 if(_inFloorMat)return _inFloorMat
 const S=512
 const c=document.createElement('canvas');c.width=S;c.height=S
 const g=c.getContext('2d')
 g.fillStyle='#5a422d';g.fillRect(0,0,S,S)
 const planks=8,pw=S/planks
 for(let i=0;i<planks;i++){
  const v=hash2(i,31)
  g.fillStyle=`rgb(${Math.round(78+v*24)},${Math.round(56+v*18)},${Math.round(38+v*14)})`
  g.fillRect(i*pw+2,0,pw-4,S)
  g.fillStyle='#2a1d12';g.fillRect(i*pw,0,2,S)
 }
 const map=new T.CanvasTexture(c);map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(2,2);map.colorSpace=T.SRGBColorSpace
 _inFloorMat=new T.MeshStandardMaterial({map,roughness:.88,metalness:.02,vertexColors:true,name:'toll-alcove-floor'})
 _inFloorMat.userData.shared=true
 return _inFloorMat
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

// --- HIGH-RES CANVAS TEXTURES ---

function getKeystoneTex(){
 if(_keystoneTex)return _keystoneTex
 const W=1024,H=384
 const c=document.createElement('canvas');c.width=W;c.height=H
 const g=c.getContext('2d')
 g.fillStyle='#232a32';g.fillRect(0,0,W,H)
 g.strokeStyle='#d6ab4c';g.lineWidth=16;g.strokeRect(14,14,W-28,H-28)
 g.strokeStyle='#8c261c';g.lineWidth=5;g.strokeRect(32,32,W-64,H-64)
 g.textAlign='center'
 g.fillStyle='#f6ecd4';g.font='bold 74px Georgia, serif'
 g.fillText('COUNTY BRIDGE TOLL · 1¢',W/2,126,W-90)
 g.fillStyle='#f0c456';g.font='bold 52px Georgia, serif'
 g.fillText('BRIDGE REROUTED 10 MI. SOUTH (1904)',W/2,222,W-90)
 g.fillStyle='#d4dde2';g.font='bold 42px Georgia, serif'
 g.fillText('EXACT PENNY STILL REQUIRED · STOP TO WEIGH',W/2,312,W-90)
 _keystoneTex=sharpSignTex(c)
 return _keystoneTex
}

function getTariffTex(){
 if(_tariffTex)return _tariffTex
 const W=1024,H=768
 const c=document.createElement('canvas');c.width=W;c.height=H
 const g=c.getContext('2d')
 g.fillStyle='#f4ebd4';g.fillRect(0,0,W,H)
 g.strokeStyle='#262d36';g.lineWidth=20;g.strokeRect(16,16,W-32,H-32)
 g.strokeStyle='#7a2018';g.lineWidth=6;g.strokeRect(36,36,W-72,H-72)
 g.textAlign='center'
 g.fillStyle='#6c1b14';g.font='bold 64px Georgia, serif'
 g.fillText('OFFICIAL 1904 BRIDGE TARIFF',W/2,118,W-100)
 g.fillStyle='#242a32';g.fillRect(80,144,W-160,6)
 const rows=[
  ['WAGON & TEAM (LOADED)', '1 CENT'],
  ['HORSEMAN OR MULE', '1/2 CENT'],
  ['PASSING MOOSE', 'FREE'],
  ['GOVT. BRIDGE INSPECTOR', '2 CENTS'],
  ['WALKER (HEAVY BOOTS)', 'WEIGHED FREE']
 ]
 g.font='bold 39px Georgia, serif'
 rows.forEach(([a,b],i)=>{
  const y=236+i*88
  g.textAlign='left';g.fillStyle='#1f252c';g.fillText(a,82,y,540)
  g.textAlign='right';g.fillStyle=i===2?'#226434':'#7c2018';g.fillText(b,W-82,y,290)
 })
 g.textAlign='center';g.fillStyle='#4a3d2e';g.font='italic 36px Georgia, serif'
 g.fillText('BY ORDER OF NIPISSING ROAD BOARD · NO CHANGE GIVEN',W/2,698,W-100)
 _tariffTex=sharpSignTex(c)
 return _tariffTex
}

function getLedgerTex(){
 if(_ledgerTex)return _ledgerTex
 const W=1024,H=640
 const c=document.createElement('canvas');c.width=W;c.height=H
 const g=c.getContext('2d')
 g.fillStyle='#1d242a';g.fillRect(0,0,W,H)
 g.strokeStyle='#9a7d52';g.lineWidth=22;g.strokeRect(12,12,W-24,H-24)
 g.textAlign='center'
 g.fillStyle='#f4e6c2';g.font='bold 64px Georgia, serif'
 g.fillText('HIGHWAY 534 TOLL LEDGER',W/2,110,W-90)
 g.fillStyle='#c49a3c';g.fillRect(80,136,W-160,5)
 g.fillStyle='#f8f4e8';g.font='bold 54px Georgia, serif'
 g.fillText('WAGONS TOLLED THIS YEAR: 2',W/2,248,W-90)
 g.fillStyle='#f0b84a';g.font='bold 52px Georgia, serif'
 g.fillText('(BOTH WERE ME)',W/2,334,W-90)
 g.fillStyle='#b8d6c2';g.font='bold 42px Georgia, serif'
 g.fillText('LAST ACTUAL BRIDGE CROSSING: MAY 1904',W/2,448,W-90)
 g.fillStyle='#e28b6b';g.font='italic 40px Georgia, serif'
 g.fillText('STEP ON THE WEIGHBRIDGE TO RING THE BELL',W/2,542,W-90)
 _ledgerTex=sharpSignTex(c)
 return _ledgerTex
}

function getRoadShieldTex(){
 if(_roadShieldTex)return _roadShieldTex
 const W=1024,H=512
 const c=document.createElement('canvas');c.width=W;c.height=H
 const g=c.getContext('2d')
 g.fillStyle='#f2ead6';g.fillRect(0,0,W,H)
 g.fillStyle='#1f2c3c';g.fillRect(0,0,W,64);g.fillRect(0,H-56,W,56)
 g.strokeStyle='#7a2018';g.lineWidth=14;g.strokeRect(20,76,W-40,H-144)
 g.textAlign='center'
 g.fillStyle='#f6edd6';g.font='bold 36px Georgia, serif'
 g.fillText('NIPISSING COUNTY ROAD & BRIDGE BOARD',W/2,44,W-70)
 g.fillText('WEIGHBRIDGE · TOLL BOOM · DRY-STONE ALCOVE',W/2,H-18,W-70)
 g.fillStyle='#6e1c14';g.font='bold 84px Georgia, serif'
 g.fillText('STONE TOLL-ARCH',W/2,196,W-90)
 g.fillStyle='#1c2228';g.font='bold 54px Georgia, serif'
 g.fillText('HAVE EXACT PENNY READY',W/2,292,W-90)
 g.fillStyle='#2a5a36';g.font='bold 46px Georgia, serif'
 g.fillText('NO BRIDGE AHEAD · TEST BOULDER ON DUTY',W/2,386,W-90)
 _roadShieldTex=sharpSignTex(c)
 return _roadShieldTex
}

function getBoulderTagTex(){
 if(_boulderTagTex)return _boulderTagTex
 const W=512,H=256
 const c=document.createElement('canvas');c.width=W;c.height=H
 const g=c.getContext('2d')
 g.fillStyle='#f4ead0';g.fillRect(0,0,W,H)
 g.strokeStyle='#232830';g.lineWidth=14;g.strokeRect(10,10,W-20,H-20)
 g.textAlign='center'
 g.fillStyle='#781e16';g.font='bold 64px Georgia, serif'
 g.fillText('1-TON',W/2,92,W-40)
 g.fillStyle='#1d2228';g.font='bold 44px Georgia, serif'
 g.fillText('OFFICIAL TEST',W/2,162,W-40)
 g.fillText('BOULDER',W/2,216,W-40)
 _boulderTagTex=sharpSignTex(c)
 return _boulderTagTex
}

// 1. Custom Building: Coursed Granite Toll-Arch + Gravity-Wagon Weighbridge + Chained 1-Ton Test Boulder + Toll Boom
export function tollArchMonument(kit,bldg,y){
 const host=new T.Group()
 host.name='Stone Toll-Arch & Gravity-Wagon Scale'
 host.position.set(bldg.x,y,bldg.z)
 host.rotation.y=bldg.a||0
 kit.root.add(host)

 const disposables=[]
 const masonryMat=graniteMasonry({vertexColors:true})
 const dressedMat=graniteMasonry({coursed:false,vertexColors:true})
 const timberMat=sharedTimberMaterial()
 const paintMat=sharedPaintedWoodMaterial()
 const metalMat=sharedMetalMaterial()
 const brassMat=getTollBrassMat()
 const keyMat=new T.MeshStandardMaterial({map:getKeystoneTex(),roughness:.66,metalness:.06,name:'toll-keystone-plaque'})
 const tagMat=new T.MeshStandardMaterial({map:getBoulderTagTex(),roughness:.74,metalness:.04,name:'toll-boulder-tag'})
 const lampGlassMat=new T.MeshStandardMaterial({color:0xffdd94,emissive:0xffa838,emissiveIntensity:.85,roughness:.24,metalness:.05,name:'toll-lamp-glass'})
 disposables.push(keyMat,tagMat,lampGlassMat)

 const stone=[],dressed=[],wood=[],paint=[],metal=[],brass=[]
 const addBox=(arr,w,h,d,x,yy,z,col,ry=0,rx=0,rz=0)=>{
  const g=new T.BoxGeometry(w,h,d)
  if(rx)g.rotateX(rx);if(rz)g.rotateZ(rz);if(ry)g.rotateY(ry)
  g.translate(x,yy+h*.5,z)
  addPart(arr,g,col)
 }
 const addCyl=(arr,rt,rb,h,x,yy,z,col,segs=12,rx=0,rz=0)=>{
  const g=new T.CylinderGeometry(rt,rb,h,segs)
  if(rx)g.rotateX(rx);if(rz)g.rotateZ(rz)
  g.translate(x,yy+h*.5,z)
  addPart(arr,g,col)
 }
 const addBeam=(arr,a,b,rad,col)=>{
  const g=beamGeo(a,b,rad)
  addPart(arr,g,col)
 }

 // --- A. Twin Coursed Shield Granite Triumphal Piers (span 4.6 m clear lane between x=-2.3 and +2.3!) ---
 for(const sx of [-3.35,3.35]){
  // Stepped granite plinth footing
  addBox(stone,2.45,.72,2.75,sx,-.24,0,0xb4a79c)
  // Main coursed granite pier shaft rising 5.05 m
  addBox(stone,2.05,4.85,2.28,sx,.44,0,0xb9aca1)
  // Pier capital collar
  addBox(stone,2.32,.34,2.56,sx,5.25,0,0xc3b6ab)
  // Decorative granite finial pyramid cap atop parapet
  addBox(dressed,1.15,.52,1.15,sx,7.20,0,0xc0b3a8)
  addBox(dressed,.68,.44,.68,sx,7.72,0,0xc8bbb0)
 }

 // --- B. Heavy Coursed Granite Arch Lintel, Voussoirs & Crown Parapet (clear head height = 4.95 m!) ---
 addBox(stone,9.0,1.42,2.22,0,5.55,0,0xb9aca1)
 addBox(stone,9.5,.34,2.58,0,6.92,0,0xc4b7ac) // overhanging cornice coping
 // Carved dressed-granite keystone + voussoir arch cheeks framing the opening
 addBox(dressed,1.05,1.28,2.30,0,5.32,0,0xc8bbb0)
 for(const sx of [-1,1]){
  addBox(dressed,.64,.96,2.28,sx*2.15,4.85,0,0xc0b3a8,0,0,sx*.42)
  addBox(dressed,.58,.84,2.28,sx*1.48,5.22,0,0xc2b5aa,0,0,sx*.22)
 }

 // Crisp bolted keystone toll plaques mounted proud on BOTH north (-Z) and south (+Z) faces of the arch!
 addBox(metal,4.36,1.48,.09,0,5.56,1.22,0x252c34)
 addBox(metal,4.36,1.48,.09,0,5.56,-1.22,0x252c34)
 const kGeo=new T.PlaneGeometry(4.22,1.34)
 const kS=new T.Mesh(kGeo,keyMat);kS.position.set(0,6.30,1.285)
 const kN=new T.Mesh(kGeo,keyMat);kN.position.set(0,6.30,-1.285);kN.rotation.y=PI
 host.add(kS,kN);disposables.push(kGeo)

 // Twin wrought-iron carriage lanterns mounted on south (+Z) face of both piers
 for(const sx of [-3.35,3.35]){
  addBox(metal,.12,.14,.72,sx,3.92,1.44,0x222830)
  addBeam(metal,[sx,3.42,1.14],[sx,3.96,1.72],.028,0x222830)
  addCyl(metal,.18,.12,.14,sx,3.78,1.74,0x252c34,8)
  addCyl(metal,.06,.24,.18,sx,4.24,1.74,0x252c34,8)
  const lg=new T.Mesh(new T.CylinderGeometry(.14,.11,.34,8),lampGlassMat)
  lg.position.set(sx,4.08,1.74)
  host.add(lg);disposables.push(lg.geometry)
  const ba=bldg.a||0
  const wx=bldg.x+sx*cos(ba)+1.74*sin(ba),wz=bldg.z-sx*sin(ba)+1.74*cos(ba)
  kit.lights.push({x:wx,y:y+4.1,z:wz,colour:0xffb858,power:12,on:g=>(g?.day??1)<.75?1:.22})
 }

 // --- C. Gravity-Wagon Oak Weighbridge Platform + Animated Overhead Balance Beam & Chained 1-Ton Test Boulder! ---
 // Stone pit curbing framing the weighbridge deck under the arch
 for(const sz of [-1.72,1.72])addBox(dressed,4.35,.16,.24,0,-.02,sz,0xb4a79c)
 for(const sx of [-2.12,2.12])addBox(dressed,.22,.16,3.55,sx,-.02,0,0xb4a79c)

 // Moving oak weighbridge deck group (dips cleanly when weighed!)
 const deckGrp=new T.Group()
 deckGrp.position.set(0,.04,0)
 host.add(deckGrp)
 {
  const dw=[],dm=[]
  for(let i=-5;i<=5;i++){
   addBox(dw,3.92,.12,.26,0,0,i*.29,i%2?0x684c32:0x5c422a)
  }
  for(const sx of [-1.85,1.85])addBox(dm,.14,.16,3.18,sx,.02,0,0x2a313a) // iron edge rails
  addBatch(deckGrp,dw,timberMat,disposables,true,true)
  addBatch(deckGrp,dm,metalMat,disposables,true,true)
 }

 // Heavy iron pivot truss perched on the east pier shoulder carrying the balance beam!
 addBox(metal,.36,1.35,.36,2.12,4.15,1.22,0x242a32)
 const beamGrp=new T.Group()
 beamGrp.position.set(2.12,4.78,1.22)
 host.add(beamGrp)
 {
  const bm=[],bb=[]
  // 4.8 m forged-iron steelyard balance beam reaching left over the lane & right over the test boulder!
  addBox(bm,4.95,.18,.14,-.35,-.09,0,0x28303a)
  // Upright iron indicator pointer needle rising from the fulcrum!
  addBox(bm,.07,1.18,.07,0,.04,0,0xb82c20)
  addCyl(bb,.16,.16,.12,0,-.06,0,0xd4aa42,12,PI/2,0) // brass fulcrum hub
  // Hanging rod connecting left end of balance beam down toward the weighbridge edge
  addCyl(bm,.026,.026,4.55,-2.12,-4.55,0,0x2c343e,8)
  addBatch(beamGrp,bm,metalMat,disposables,true,true)
  addBatch(beamGrp,bb,brassMat,disposables,true,false)
 }

 // Chained "1-TON OFFICIAL TEST BOULDER" hanging on the east side of the arch (x = +4.12, z = +1.22)!
 const boulderGrp=new T.Group()
 boulderGrp.position.set(4.12,4.70,1.22)
 host.add(boulderGrp)
 {
  const cm=[],cb=[]
  // Forged iron chain links dropping 2.55 m down to the boulder cradle
  for(let k=0;k<11;k++){
   addBox(cm,.07,.24,.04,0,-.24-k*.22,0,0x252c34,k%2?PI/2:0)
  }
  // Iron strap harness wrapping the 1-ton boulder
  addBox(cm,1.26,.08,.16,0,-2.95,0,0x28303a)
  addBox(cm,.16,.08,1.26,0,-2.95,0,0x28303a)
  addCyl(cb,.12,.12,.08,0,-2.48,0,0xd4aa42,10) // brass shackle ring
  // The 1-ton faceted Shield granite boulder itself (dressed graniteMasonry!)
  const bg=rockGeo('toll-1ton-boulder',.64,.56,.58,904)
  const bMesh=new T.Mesh(bg,dressedMat)
  bMesh.position.set(0,-3.08,0)
  bMesh.castShadow=bMesh.receiveShadow=true
  boulderGrp.add(bMesh)
  // Painted stencil tag bolted proud on iron carrier plates so irregular granite never clips text
  addBox(cm,.98,.50,.05,0,-3.29,.76,0x252c34)
  addBox(cm,.98,.50,.05,0,-3.29,-.76,0x252c34)
  const tGeo=new T.PlaneGeometry(.92,.46)
  const tF=new T.Mesh(tGeo,tagMat);tF.position.set(0,-3.04,.80)
  const tB=new T.Mesh(tGeo,tagMat);tB.position.set(0,-3.04,-.80);tB.rotation.y=PI
  boulderGrp.add(tF,tB);disposables.push(tGeo)
  addBatch(boulderGrp,cm,metalMat,disposables,true,true)
  addBatch(boulderGrp,cb,brassMat,disposables,true,false)
 }

 // Overhead cast-brass Toll Bell hanging from the west arch cheek!
 const bellGrp=new T.Group()
 bellGrp.position.set(-2.12,4.78,1.22)
 host.add(bellGrp)
 {
  const bb=[],bm=[]
  addBox(bm,.18,.28,.12,0,-.18,0,0x242a32)
  addCyl(bb,.09,.26,.34,0,-.52,0,0xd6ac42,14)
  addCyl(bb,.05,.05,.12,0,-.62,0,0x8a641c,8)
  addBatch(bellGrp,bb,brassMat,disposables,true,false)
  addBatch(bellGrp,bm,metalMat,disposables,true,true)
 }

 // --- D. Animated Red-and-White Striped Wooden Toll Boom on West Arch Cheek (x=-2.15, z=1.65) ---
 addBox(dressed,.68,.34,.68,-2.15,-.08,1.65,0xb9aca1)
 addBox(metal,.34,1.22,.34,-2.15,.22,1.65,0x262d36)
 addBox(brass,.22,.14,.22,-2.15,1.44,1.65,0xd4aa42)
 const boomGrp=new T.Group()
 boomGrp.position.set(-2.15,1.18,1.65)
 host.add(boomGrp)
 {
  const bp=[],bm=[]
  addCyl(bm,.19,.19,.18,-.62,0,0,0x222830,12,0,PI/2) // counterweight wheel
  addBox(bm,.76,.12,.10,-.32,-.06,0,0x303842)
  for(let s=0;s<7;s++){
   addBox(bp,.60,.12,.06,.34+s*.60,-.06,0,s%2?0xf6f0e0:0xc42c20)
  }
  addBatch(boomGrp,bp,paintMat,disposables,true,true)
  addBatch(boomGrp,bm,metalMat,disposables,true,true)
 }

 addBatch(host,stone,masonryMat,disposables,true,true)
 addBatch(host,dressed,dressedMat,disposables,true,true)
 addBatch(host,wood,timberMat,disposables,true,true)
 addBatch(host,paint,paintMat,disposables,true,true)
 addBatch(host,metal,metalMat,disposables,true,true)
 addBatch(host,brass,brassMat,disposables,true,false)

 // Live animation for weighbridge tipping, chained 1-ton boulder bobbing, toll bell & striped boom!
 let boomBlend=0,weighKick=0,lastWeigh=0
 chainTurn(kit,({g,state})=>{
  const t=g?.w?.time||0
  const sState=state?.state||{}
  const boomDown=Number(sState['highway-69-toll-arch.boom']||0)%2===1
  const wCount=Number(sState['highway-69-toll-arch.weigh']||0)
  if(wCount!==lastWeigh){lastWeigh=wCount;weighKick=1}
  weighKick*=0.985
  const targetBoom=boomDown?1:0
  boomBlend+=(targetBoom-boomBlend)*.07
  // Boom raised = 68 deg (1.18 rad), lowered = 0 rad across the weigh-lane!
  boomGrp.rotation.z=(1-boomBlend)*1.18
  // Balance beam tips down on weigh-lane side + gentle wind sway on the 1-ton boulder!
  const beamAngle=weighKick*.22*sin(t*5.2)+sin(t*.65)*.018
  beamGrp.rotation.z=beamAngle
  deckGrp.position.y=.04-max(0,weighKick*.14)
  boulderGrp.position.y=4.70+beamAngle*1.85
  boulderGrp.rotation.z=sin(t*.9)*.025+weighKick*.12*sin(t*4.6)
  // Bell swings when boom moves or weighbridge kicks!
  const ring=weighKick>.08||abs(targetBoom-boomBlend)>.04
  bellGrp.rotation.z=ring?sin(t*13)*.34:sin(t*.5)*.02
 })

 onKitClose(kit,()=>{
  host.removeFromParent()
  for(const d of disposables)d.dispose()
 })
}

// 2. Custom Walkable Building: Dry-Stone Toll-Keeper's Alcove & Weigh-Room (open:true, w:4.6, d:4.2, h:2.65)
export function tollArchAlcove(kit,bldg,y){
 bldg._yard=null
 const sp=buildingSpec(bldg)
 const W=sp.w||4.6,D=sp.d||4.2,H=sp.h||2.65
 const hw=W/2,hd=D/2

 const host=new T.Group()
 host.name="Dry-Stone Toll-Keeper's Alcove"
 host.position.set(bldg.x,y,bldg.z)
 host.rotation.y=bldg.a||0
 kit.root.add(host)

 const disposables=[]
 const masonryMat=graniteMasonry({vertexColors:true})
 const timberMat=sharedTimberMaterial()
 const paintMat=sharedPaintedWoodMaterial()
 const metalMat=sharedMetalMaterial()
 const brassMat=getTollBrassMat()
 const tinMat=getCrookedTinMat()
 const floorMat=getAlcoveFloorMat()
 const tariffMat=new T.MeshStandardMaterial({map:getTariffTex(),roughness:.74,metalness:.02,name:'toll-tariff-frame'})
 const emberMat=new T.MeshStandardMaterial({color:0xff7426,emissive:0xff5814,emissiveIntensity:1.5,roughness:.5,name:'toll-brazier-ember'})
 const lampMat=new T.MeshStandardMaterial({color:0xfff0be,emissive:0xffc456,emissiveIntensity:1.25,roughness:.22,name:'toll-alcove-lamp'})
 const glassMat=new T.MeshStandardMaterial({color:0x9eb8c4,roughness:.18,metalness:.1,transparent:true,opacity:.34,name:'toll-alcove-glass'})
 disposables.push(tariffMat,emberMat,lampMat,glassMat)

 const stone=[],wood=[],paint=[],metal=[],brass=[],tin=[],floor=[]
 const addBox=(arr,w,h,d,x,yy,z,col,ry=0,rx=0,rz=0)=>{
  const g=new T.BoxGeometry(w,h,d)
  if(rx)g.rotateX(rx);if(rz)g.rotateZ(rz);if(ry)g.rotateY(ry)
  g.translate(x,yy+h*.5,z)
  addPart(arr,g,col)
 }
 const addCyl=(arr,rt,rb,h,x,yy,z,col,segs=12,rx=0,rz=0)=>{
  const g=new T.CylinderGeometry(rt,rb,h,segs)
  if(rx)g.rotateX(rx);if(rz)g.rotateZ(rz)
  g.translate(x,yy+h*.5,z)
  addPart(arr,g,col)
 }
 const addBeam=(arr,a,b,rad,col)=>{
  const g=beamGeo(a,b,rad)
  addPart(arr,g,col)
 }

 // Dry-stone foundation plinth & oak plank floor
 addBox(stone,W+.46,.42,D+.46,0,-.28,0,0xb2a59a)
 addBox(floor,W-.26,.08,D-.26,0,.10,0,0x6e5138)
 const flY=.18

 // Coursed Shield granite perimeter walls (t = 0.28 m) with wide front doorway (+Z) and side window (-X / +X)!
 const t=.28
 // Back wall (-Z, solid coursed stone)
 addBox(stone,W,H,t,0,flY,-hd+t*.5,0xb9aca1)
 // Left (-X) & Right (+X) stone walls with recessed oak-framed glazed windows
 for(const sx of [-1,1]){
  const wx=sx*(hw-t*.5)
  addBox(stone,t,H,1.25,wx,flY,-hd+.62,0xb9aca1)
  addBox(stone,t,H,1.25,wx,flY, hd-.62,0xb9aca1)
  addBox(stone,t,.92,1.72,wx,flY,0,0xb9aca1) // below window sill
  addBox(stone,t,.58,1.72,wx,flY+H-.58,0,0xb9aca1) // above lintel
  addBox(wood,.32,.08,1.78,wx,flY+.88,0,0x5a4029) // oak sill
  addBox(wood,.32,.10,1.78,wx,flY+H-.64,0,0x5a4029) // oak lintel
  const gPane=new T.Mesh(new T.BoxGeometry(.03,1.16,1.64),glassMat)
  gPane.position.set(wx,flY+1.52,0)
  host.add(gPane);disposables.push(gPane.geometry)
 }
 // Front wall (+Z) with wide walkable 1.44 m doorway centered at x=0!
 const dw=1.44,sideW=(W-dw)/2
 addBox(stone,sideW,H,t,-hw+sideW*.5,flY,hd-t*.5,0xb9aca1)
 addBox(stone,sideW,H,t, hw-sideW*.5,flY,hd-t*.5,0xb9aca1)
 addBox(stone,dw+.2,H-2.16,t,0,flY+2.16,hd-t*.5,0xb9aca1)
 // Heavy oak lintel & stone doorstep
 addBox(wood,dw+.42,.14,.34,0,flY+2.10,hd-t*.5,0x543c26)
 addBox(stone,1.95,.18,.74,0,-.02,hd+.32,0xc2b5aa)

 // Crooked corrugated-tin lean-to roof sloping gently backward + crooked iron stovepipe!
 addBox(wood,W+.22,.14,D+.22,0,flY+H-.04,0,0x523b26) // wall plate
 for(let r=-2;r<=2;r++)addBox(wood,.12,.14,D+.55,r*.92,flY+H+.06,0,0x5e452e,0,-.12,0)
 addBox(tin,W+.85,.10,D+.92,0,flY+H+.22,0,0xa89f94,0,-.12,.045) // subtly crooked tin roof!
 // Stovepipe poking through the crooked tin roof
 addCyl(metal,.09,.10,1.65,1.28,flY+H+.12,-1.15,0x252b32,10,0,.07)
 addCyl(metal,.16,.16,.06,1.38,flY+H+1.78,-1.15,0x2a313a,10)

 // --- BESPOKE INTERIOR: Toll-Token Pigeonhole Cabinet, Giant Hanging Brass Boot Scale, 1904 Tariff & Coal Brazier! ---
 // 1. Oak Toll-Token Pigeonhole Cabinet against the back wall (-Z) stuffed with gleaming unissued brass tokens!
 const cabZ=-hd+.52
 addBox(wood,2.28,1.10,.46,-.42,flY,cabZ,0x66492e) // lower chest
 addBox(wood,2.24,1.02,.32,-.42,flY+1.10,cabZ-.06,0x583e26) // upper pigeonhole frame
 for(let r=0;r<3;r++){
  addBox(wood,2.16,.04,.30,-.42,flY+1.14+r*.32,cabZ-.05,0x76573a)
  for(let c=0;c<6;c++){
   const tx=-1.32+c*.36
   addBox(wood,.04,.30,.28,tx+.18,flY+1.16+r*.32,cabZ-.05,0x684b30)
   // Gleaming stacked brass penny-toll tokens sitting untouched in every cubby!
   addCyl(brass,.055,.055,.08+((r*3+c)%3)*.03,tx,flY+1.18+r*.32,cabZ+.01,0xd8b048,10)
  }
 }
 // Framed OFFICIAL 1904 BRIDGE TARIFF mounted prominently on the left (-X) stone wall!
 addBox(wood,.07,1.12,1.46,-hw+t+.04,flY+1.18,-.08,0x4e3722)
 const tfGeo=new T.PlaneGeometry(1.36,1.02)
 const tfM=new T.Mesh(tfGeo,tariffMat)
 tfM.position.set(-hw+t+.09,flY+1.74,-.08);tfM.rotation.y=PI/2
 host.add(tfM);disposables.push(tfGeo)

 // 2. Weigh-Counter & Giant Hanging Brass Boot-and-Pocket Scale-Pan (right side +X)
 addBox(wood,.72,.92,1.88,1.34,flY,.32,0x6b4d32)
 addBox(wood,.82,.07,1.98,1.34,flY+.92,.32,0x7c5b3c)
 // Iron steelyard arm protruding from right wall over the counter
 addBeam(metal,[hw-t,.18+2.18,.32],[1.02,.18+2.18,.32],.032,0x252c34)
 const scaleGrp=new T.Group()
 scaleGrp.position.set(1.12,flY+2.16,.32)
 host.add(scaleGrp)
 {
  const sb=[],sm=[]
  for(let k=0;k<3;k++){
   const a=k*PI*2/3
   addBeam(sm,[0,0,0],[cos(a)*.26,-.82,sin(a)*.26],.012,0x303842)
  }
  addCyl(sb,.30,.24,.09,0,-.88,0,0xd8ae46,16) // gleaming brass hanging scale pan!
  addCyl(sb,.08,.08,.10,0,-.06,0,0xcfa442,10)
  addBatch(scaleGrp,sb,brassMat,disposables,true,false)
  addBatch(scaleGrp,sm,metalMat,disposables,true,true)
 }

 // 3. Glowing Cast-Iron Coal Brazier & Tin Kettle on granite hearth (back-right corner)
 const bzX=1.28,bzZ=-1.15
 addBox(stone,.96,.08,.96,bzX,flY,bzZ,0xb4a79c)
 addCyl(metal,.28,.22,.62,bzX,flY+.08,bzZ,0x22272e,12)
 for(const a of [0,2.1,4.2])addBeam(metal,[bzX+cos(a)*.24,flY+.08,bzZ+sin(a)*.24],[bzX+cos(a)*.28,flY+.58,bzZ+sin(a)*.28],.025,0x2a313a)
 const emb=new T.Mesh(new T.CylinderGeometry(.24,.22,.12,12),emberMat)
 emb.position.set(bzX,flY+.68,bzZ)
 host.add(emb);disposables.push(emb.geometry)
 addCyl(metal,.09,.12,.15,bzX+.06,flY+.76,bzZ-.04,0x86909a,10) // battered tin kettle

 // Hanging brass interior lantern + warm room light
 addCyl(metal,.016,.016,.34,0,flY+H-.34,0,0x242a32,6)
 addCyl(brass,.22,.08,.11,0,flY+H-.44,0,0xd4aa42,12)
 const bulb=new T.Mesh(new T.SphereGeometry(.095,10,10),lampMat)
 bulb.position.set(0,flY+H-.52,0)
 host.add(bulb);disposables.push(bulb.geometry)
 kit.lights.push({x:bldg.x,y:y+flY+H-.6,z:bldg.z,colour:0xffbe62,power:11,on:g=>(g?.day??1)<.88?1:.55})

 addBatch(host,stone,masonryMat,disposables,true,true)
 addBatch(host,wood,timberMat,disposables,true,true)
 addBatch(host,paint,paintMat,disposables,true,true)
 addBatch(host,metal,metalMat,disposables,true,true)
 addBatch(host,brass,brassMat,disposables,true,false)
 addBatch(host,tin,tinMat,disposables,true,true)
 addBatch(host,floor,floorMat,disposables,false,true)

 // Gentle swing on the hanging boot scale-pan!
 let kick=0,lastS=0
 chainTurn(kit,({g,state})=>{
  const t=g?.w?.time||0
  const sCount=Number(state?.state?.['highway-69-toll-arch.boot-scale']||0)
  if(sCount!==lastS){lastS=sCount;kick=1}
  kick*=0.982
  scaleGrp.rotation.z=sin(t*3.8)*(.02+kick*.22)
  scaleGrp.rotation.x=cos(t*3.1)*(.015+kick*.14)
 })

 onKitClose(kit,()=>{
  host.removeFromParent()
  for(const d of disposables)d.dispose()
 })
}

// 3. Custom Yard Prop: Split-Granite Milestone Obelisk Sign + Chalked Toll Ledger Easel + Spare Calibration Stones & Wild Boulders
export function tollArchYard(kit,pr){
 const gnd=(x,z)=>kit.ground?kit.ground(x,z):0
 const host=new T.Group()
 host.name='Stone Toll-Arch Yard & Approach'
 host.position.set(0,0,0)
 kit.root.add(host)

 const disposables=[]
 const dressedMat=graniteMasonry({coursed:false,vertexColors:true})
 const wildRockMat=sharedWildRock()
 const timberMat=sharedTimberMaterial()
 const metalMat=sharedMetalMaterial()
 const brassMat=getTollBrassMat()
 const shieldMat=new T.MeshStandardMaterial({map:getRoadShieldTex(),roughness:.68,metalness:.06,name:'toll-road-shield'})
 const ledgerMat=new T.MeshStandardMaterial({map:getLedgerTex(),roughness:.76,metalness:.02,name:'toll-chalk-ledger'})
 disposables.push(shieldMat,ledgerMat)

 const dressed=[],wood=[],metal=[],brass=[],bark=[],end=[]
 const addBox=(arr,w,h,d,x,yy,z,col,ry=0,rx=0,rz=0)=>{
  const g=new T.BoxGeometry(w,h,d)
  if(rx)g.rotateX(rx);if(rz)g.rotateZ(rz);if(ry)g.rotateY(ry)
  g.translate(x,yy+h*.5,z)
  addPart(arr,g,col)
 }
 const addCyl=(arr,rt,rb,h,x,yy,z,col,segs=12,rx=0,rz=0)=>{
  const g=new T.CylinderGeometry(rt,rb,h,segs)
  if(rx)g.rotateX(rx);if(rz)g.rotateZ(rz)
  g.translate(x,yy+h*.5,z)
  addPart(arr,g,col)
 }
 const addBeam=(arr,a,b,rad,col)=>{
  const g=beamGeo(a,b,rad)
  addPart(arr,g,col)
 }

 // --- A. Upright Split-Granite Milestone Obelisk Sign facing the highway pull-off (+Z at x=6.8, z=7.8) ---
 const sx=6.8,sz=7.8,sy=gnd(sx,sz)
 addBox(dressed,1.55,.46,1.15,sx,sy-.12,sz,0xb4a79c) // stepped granite base
 addBox(dressed,1.08,2.95,.62,sx,sy+.30,sz,0xb9aca1) // upright carved milestone monolith
 addBox(dressed,.76,.46,.52,sx,sy+3.22,sz,0xc4b7ac)  // bevelled pyramid crown
 addBox(metal,2.78,1.42,.10,sx,sy+1.44,sz+.34,0x242a32) // bolted iron signboard backing
 const sGeo=new T.PlaneGeometry(2.64,1.30)
 const sF=new T.Mesh(sGeo,shieldMat);sF.position.set(sx,sy+2.15,sz+.40)
 const sB=new T.Mesh(sGeo,shieldMat);sB.position.set(sx,sy+2.15,sz+.28);sB.rotation.y=PI
 host.add(sF,sB);disposables.push(sGeo)

 // --- B. Chalked Toll Tally Slate on Iron Easel beside the weigh-lane (x=-4.4, z=4.6, angled cleanly toward approach!) ---
 const lx=-4.4,lz=4.6,ly=gnd(lx,lz),la=.38
 const toEasel=(ex,ey,ez)=>[lx+ex*cos(la)+ez*sin(la),ly+ey,lz-ex*sin(la)+ez*cos(la)]
 // All three easel legs placed strictly behind the rotated slate (ez <= -0.11) so zero leg ever clips the front face!
 addBeam(metal,toEasel(-.88,-.05,-.24),toEasel(-.54,2.34,-.11),.038,0x28303a)
 addBeam(metal,toEasel( .88,-.05,-.24),toEasel( .54,2.34,-.11),.038,0x28303a)
 addBeam(metal,toEasel(0,-.05,-1.18),toEasel(0,2.34,-.14),.038,0x28303a)
 addBox(wood,2.34,1.48,.10,lx,ly+.92,lz,0x583f28,la)
 const lGeo=new T.PlaneGeometry(2.20,1.36)
 const lnx=sin(la)*.062,lnz=cos(la)*.062
 const lF=new T.Mesh(lGeo,ledgerMat);lF.position.set(lx+lnx,ly+1.66,lz+lnz);lF.rotation.y=la
 const lB=new T.Mesh(lGeo,ledgerMat);lB.position.set(lx-lnx,ly+1.66,lz-lnz);lB.rotation.y=PI+la
 host.add(lF,lB);disposables.push(lGeo)

 // --- C. Spare Dressed-Granite Calibration Weights & Iron Wheel-Chocks beside the East Arch Pier ---
 for(const [wx,wz,szW,col] of [[5.8,1.8,.58,0xb9aca1],[6.6,2.2,.44,0xc2b5aa],[6.1,2.8,.36,0xb2a59a]]){
  const wy=gnd(wx,wz)
  addBox(dressed,szW,szW*.82,szW,wx,wy-.04,wz,col,.25)
  addCyl(brass,.07,.07,.08,wx,wy+szW*.80,wz,0xd4aa42,8) // brass lifting ring
 }
 // Pair of chained oak wheel-chocks resting by the weighbridge edge
 for(const cx of [-2.45,2.45]){
  const cy=gnd(cx,2.4)
  addBox(wood,.46,.22,.28,cx,cy-.02,2.4,0x6e4e32,.18)
  addBox(metal,.06,.06,.65,cx,cy+.04,2.0,0x262d36)
 }

 // --- C2. Natural Dry-Stone Field-Wall Curbing & Stacked White-Pine Firewood beside the Alcove (replaces auto box hedge!) ---
 for(let k=0;k<4;k++){
  const fx=-10.2+k*1.12,fz=5.35+(k%2)*.08,fy=gnd(fx,fz)
  addBox(dressed,1.02,.52,.44,fx,fy-.06,fz,k%2?0xb9aca1:0xb2a59a,(k-.5)*.06)
 }
 for(let r=0;r<3;r++)for(let c=0;c<4;c++){
  const lx=-8.9+c*.20,lz=4.85,ly=gnd(lx,lz)
  addPineLog(bark,end,{len:.95,r0:.085,r1:.08,x:lx,y:ly+.08+r*.15,z:lz,rx:PI/2,seed:195+r*4+c})
 }

 // --- D. Natural Shield Granite Verge Boulders framing the Highway 534 pull-off (wildRocks rockMaterial) ---
 const boulders=[
  [-10.8,5.2,1.35,.88,1.12,911],
  [-9.4,-6.8,1.52,.98,1.25,912],
  [9.6,-5.4,1.45,.92,1.18,913],
  [10.2,6.4,1.22,.78,1.04,914]
 ]
 for(let i=0;i<boulders.length;i++){
  const [bx,bz,rx,ry,rz,seed]=boulders[i]
  const m=new T.Mesh(rockGeo(`toll-boulder-${i}`,rx,ry,rz,seed),wildRockMat)
  m.position.set(bx,gnd(bx,bz)+ry*.26,bz)
  m.rotation.y=hash2(i,41)*PI*2
  m.castShadow=m.receiveShadow=true
  host.add(m)
 }

 addBatch(host,dressed,dressedMat,disposables,true,true)
 addBatch(host,wood,timberMat,disposables,true,true)
 addBatch(host,metal,metalMat,disposables,true,true)
 addBatch(host,brass,brassMat,disposables,true,false)
 const pineMats=whitePineLogMaterials()
 addBatch(host,bark,pineMats.bark,disposables,true,true)
 addBatch(host,end,pineMats.end,disposables,true,true)

 onKitClose(kit,()=>{
  host.removeFromParent()
  for(const d of disposables)d.dispose()
 })
}

// 4. 400 m Distant Skyline Stand-In: Monumental Granite Toll-Arch & Dry-Stone Alcove
export function distantTollArch(b,s){
 if(s?.id!=='highway-69-toll-arch')return
 const y0=-s.y
 // Twin granite piers + crowning arch lintel
 b.box('granite',0xb9aca1,-3.35,y0+3.5,-2.5,2.2,7.0,2.4)
 b.box('granite',0xb9aca1, 3.35,y0+3.5,-2.5,2.2,7.0,2.4)
 b.box('granite',0xc2b5aa,0,y0+6.4,-2.5,9.2,1.6,2.4)
 // Dry-stone alcove & crooked tin roof beside the west pier
 b.box('granite',0xb4a79c,-7.8,y0+1.4,2.2,4.6,2.6,4.2)
 b.box('plain',0x948c82,-7.8,y0+2.9,2.2,5.0,.4,4.6)
}
