// Escarpment Signal Tower (Landmark #5, Hwy 17 ridge NE of Corvenne, 2-player / solo with signalman):
// Pure WebGPU-safe PBR + CanvasTexture + shared pale Shield granite (rockMaterial), zero GLSL.
// 1. escarpmentTower (custom building on type:'lookout', h:16.5):
//    - Four pale Shield granite piers anchored deep into the real 1 m survey escarpment slope
//    - Tall three-tier canted heavy timber frame (0..16.5 m) with X-bracing, iron tie-plates, central
//      semaphore counterweight shaft, and 3-flight switchback timber staircase with 2 mid-landings
//    - Walkable 5.2 x 5.2 m upper signal gallery (y = 16.5 m) rising clear above the pine canopy so
//      Lake Nipissing shines openly across the aimed bearings, with milled lumber safety rails,
//      red-painted Watch-Hood shelter, smoking black cast-iron stovepipe chimney, and warm hanging lantern
//    - Central oiled naval-brass & dark-bronze Azimuth Sight-Table with engraved compass rose, real
//      lake bearings, matching roughness/bump maps, rotating alidade & heliograph mirror
//    - Twin cast-iron deck levers (Aim / Semaphore & Flash Mirror) linked up to a 25.5 m whitewashed
//      timber semaphore mast with twin 3.35 m red-and-white slatted blades, ruby/emerald spectacles,
//      live sunbeam heliograph flash, and distant answering harbour light over the open lake water!
// 2. escarpmentYard (custom prop):
//    - Pale Shield granite brow ledges & boulders (wildRocks rockMaterial + block/weathered),
//      Highway 17 roadside signboard, ground-level brass relay bell hood, and signal-flag rack.
import * as T from 'three'
import {
 addPart,mergeParts,beamGeo,onKitClose,
 sharedTimberMaterial,sharedPaintedWoodMaterial,sharedMetalMaterial
} from './stopArt.js'
import {weathered,block,rockMaterial} from '../wildRocks.js'
import {graniteMasonry} from '../webgpu/stonework.js'
import {buildingSpec} from '../../shared/settle/kit.js'

const {PI,sin,cos,abs,max,min}=Math

let _stoneMat=null,_brassMat=null,_railPaintMat=null,_railWoodMat=null
let _azimuthMaps=null,_bladeTex=null,_roadSignTex=null,_winTex=null,_beamTex=null,_answerTex=null
let _replyBoardTex=null,_pieTargetTex=null,_signalChartTex=null,_shackWallMat=null,_shackFloorMat=null
const _rockGeos=new Map()

function hash2(x,y){
 const n=sin(x*127.1+y*311.7)*43758.5453
 return n-Math.floor(n)
}

// Shared pale Canadian Shield granite (thr_phncdxskf4's triplanar rockMaterial from wildRocks.js)
function sharedEscarpmentStone(){
 if(!_stoneMat){
  _stoneMat=rockMaterial()
  _stoneMat.userData.shared=true
 }
 return _stoneMat
}

// Authentic brushed & oiled naval brass PBR material (high metalness, low specular roughness, fine lathe grain)
function getNavalBrassMat(){
 if(_brassMat)return _brassMat
 const S=256
 const cA=document.createElement('canvas');cA.width=S;cA.height=S
 const gA=cA.getContext('2d')
 gA.fillStyle='#c4a254';gA.fillRect(0,0,S,S)
 // Fine brushed satin metallic streaks & subtle bronze tarnish bands
 for(let y=0;y<S;y++){
  const v=hash2(y,13)
  gA.fillStyle=v>.5?`rgba(248,224,148,${0.06+v*0.09})`:`rgba(86,62,22,${0.07+(1-v)*0.11})`
  gA.fillRect(0,y,S,1)
 }
 for(let i=0;i<36;i++){
  const x=hash2(i,21)*S,y=hash2(i,22)*S,r=18+hash2(i,23)*42
  const gr=gA.createRadialGradient(x,y,2,x,y,r)
  gr.addColorStop(0,hash2(i,24)>.45?'rgba(74,52,18,0.16)':'rgba(255,238,176,0.12)')
  gr.addColorStop(1,'rgba(160,128,60,0)')
  gA.fillStyle=gr;gA.beginPath();gA.arc(x,y,r,0,PI*2);gA.fill()
 }
 const map=new T.CanvasTexture(cA)
 map.wrapS=map.wrapT=T.RepeatWrapping;map.colorSpace=T.SRGBColorSpace

 const cR=document.createElement('canvas');cR.width=S;cR.height=S
 const gR=cR.getContext('2d')
 gR.fillStyle='#464646';gR.fillRect(0,0,S,S) // ~0.27 base roughness (gleaming oiled brass)
 for(let y=0;y<S;y++){
  const v=Math.round(48+hash2(y,31)*34)
  gR.fillStyle=`rgb(${v},${v},${v})`;gR.fillRect(0,y,S,1)
 }
 for(let i=0;i<28;i++){
  const x=hash2(i,41)*S,y=hash2(i,42)*S,r=16+hash2(i,43)*38
  const gr=gR.createRadialGradient(x,y,2,x,y,r)
  gr.addColorStop(0,hash2(i,44)>.5?'rgba(128,128,128,0.45)':'rgba(32,32,32,0.45)')
  gr.addColorStop(1,'rgba(70,70,70,0)')
  gR.fillStyle=gr;gR.beginPath();gR.arc(x,y,r,0,PI*2);gR.fill()
 }
 const roughMap=new T.CanvasTexture(cR)
 roughMap.wrapS=roughMap.wrapT=T.RepeatWrapping

 const cB=document.createElement('canvas');cB.width=S;cB.height=S
 const gB=cB.getContext('2d')
 gB.fillStyle='#808080';gB.fillRect(0,0,S,S)
 for(let y=0;y<S;y++){
  const v=Math.round(112+hash2(y,51)*32)
  gB.fillStyle=`rgb(${v},${v},${v})`;gB.fillRect(0,y,S,1)
 }
 const bumpMap=new T.CanvasTexture(cB)
 bumpMap.wrapS=bumpMap.wrapT=T.RepeatWrapping

 _brassMat=new T.MeshStandardMaterial({
  map,roughnessMap:roughMap,bumpMap,bumpScale:.004,
  metalness:.90,roughness:.92,vertexColors:true,name:'escarpment-naval-brass'
 })
 _brassMat.userData.shared=true
 return _brassMat
}

// Smooth planed milled-lumber handrail materials (longitudinal grain only, zero cross-seams / zero bamboo bands!)
function getRailMaterials(){
 if(_railPaintMat&&_railWoodMat)return {railPaintMat:_railPaintMat,railWoodMat:_railWoodMat}
 const makeGrain=(baseHex,darkRgba,lightRgba,rough)=>{
  const W=512,H=128
  const c=document.createElement('canvas');c.width=W;c.height=H
  const g=c.getContext('2d')
  g.fillStyle=baseHex;g.fillRect(0,0,W,H)
  // Long continuous milled wood grain fibers strictly parallel to length (X axis)
  for(let y=0;y<H;y+=2){
   const v=hash2(y,71)
   g.fillStyle=v>.5?lightRgba:darkRgba
   g.fillRect(0,y,W,1.5)
  }
  for(let i=0;i<24;i++){
   const y=hash2(i,77)*H
   g.strokeStyle=darkRgba;g.lineWidth=1+hash2(i,78)*1.4
   g.beginPath();g.moveTo(0,y)
   g.bezierCurveTo(W*.33,y+(hash2(i,79)-.5)*6,W*.66,y+(hash2(i,80)-.5)*6,W,y)
   g.stroke()
  }
  const map=new T.CanvasTexture(c)
  map.wrapS=map.wrapT=T.RepeatWrapping;map.colorSpace=T.SRGBColorSpace
  const mat=new T.MeshStandardMaterial({map,roughness:rough,metalness:.03,vertexColors:true})
  mat.userData.shared=true
  return mat
 }
 _railPaintMat=makeGrain('#ece5d6','rgba(92,82,66,0.09)','rgba(255,252,244,0.12)',.74)
 _railWoodMat=makeGrain('#a8845c','rgba(54,38,22,0.14)','rgba(220,194,156,0.10)',.82)
 return {railPaintMat:_railPaintMat,railWoodMat:_railWoodMat}
}

// Orient a rectangular milled-lumber rail cleanly from 3D point a to b with continuous grain along length
function addRailBox(arr,a,b,w,h,col){
 const va=new T.Vector3(...a),vb=new T.Vector3(...b)
 const dir=vb.clone().sub(va),len=dir.length()
 if(len<1e-4)return
 const g=new T.BoxGeometry(len,h,w)
 const uv=g.attributes.uv
 // Keep texture repeat gentle (1 tile per ~2.4 m) so milled wood grain flows naturally along the rail
 const rep=max(.35,len/2.4)
 for(let i=0;i<uv.count;i++)uv.setX(i,uv.getX(i)*rep)
 g.computeVertexNormals()
 const xAxis=dir.clone().normalize()
 const worldUp=new T.Vector3(0,1,0)
 const zAxis=new T.Vector3().crossVectors(xAxis,worldUp)
 if(zAxis.lengthSq()<1e-5)zAxis.set(0,0,1)
 else zAxis.normalize()
 const yAxis=new T.Vector3().crossVectors(zAxis,xAxis).normalize()
 const basis=new T.Matrix4().makeBasis(xAxis,yAxis,zAxis)
 basis.setPosition(va.clone().add(vb).multiplyScalar(.5))
 g.applyMatrix4(basis)
 addPart(arr,g,col)
}

function chainTurn(kit,fn){
 const prev=kit.turn
 kit.turn=ctx=>{prev?.(ctx);fn(ctx)}
}

// Real-world bearings (degrees clockwise from North) from (35378, -9438) to actual lake landmarks:
// Tower local +Z faces yaw = -0.94 rad (~233.9 deg WSW across Hwy 17 toward Lake Nipissing).
// Conversion: world vector for compass bearing B is (sin(B), -cos(B)).
// Local angle theta (clockwise from +Z toward +X) for world bearing B given site yaw:
// local(0,1) -> world (sin(yaw), cos(yaw)), local(1,0) -> world (cos(yaw), -sin(yaw)).
const STATIONS=[
 {name:'Pinefast & South Reach',deg:200.6,armL:-.72,armR:-.18,dist:260,elev:-6.4},
 {name:'White Stair & Manitou',deg:239.1,armL:-.58,armR:.42,dist:260,elev:-6.8},
 {name:'Bellsound & Callander Bay',deg:151.7,armL:-.22,armR:-.64,dist:220,elev:-3.6},
 {name:'La Vase Divide & Trout Lake',deg:123.7,armL:.34,armR:-.52,dist:210,elev:-3.2}
]

function bearingToLocalYaw(deg,siteYaw){
 const rad=deg*PI/180
 const wx=sin(rad),wz=-cos(rad)
 const c=cos(siteYaw||0),s=sin(siteYaw||0)
 const lx=c*wx-s*wz,lz=s*wx+c*wz
 return Math.atan2(lx,lz)
}

// 512x512 Engraved Spun-Brass Azimuth Compass-Rose with matching Roughness & Bump Maps
function getAzimuthMaps(){
 if(_azimuthMaps)return _azimuthMaps
 const S=512,cx=S/2,cy=S/2
 const cA=document.createElement('canvas');cA.width=S;cA.height=S
 const g=cA.getContext('2d')
 const cR=document.createElement('canvas');cR.width=S;cR.height=S
 const gR=cR.getContext('2d')
 const cB=document.createElement('canvas');cB.width=S;cB.height=S
 const gB=cB.getContext('2d')

 // Deep antique spun naval-brass radial sheen (rich bronze-gold, never flat yellow)
 const grad=g.createRadialGradient(cx,cy,18,cx,cy,S*.5)
 grad.addColorStop(0,'#c9a652')
 grad.addColorStop(0.45,'#a88336')
 grad.addColorStop(0.82,'#7c5c22')
 grad.addColorStop(1,'#473312')
 g.fillStyle=grad;g.fillRect(0,0,S,S)

 // Anisotropic radial satin sheen wedge highlights on spun brass face
 for(let k=0;k<4;k++){
  const a0=k*(PI/2)+.25
  const wg=g.createLinearGradient(cx+cos(a0)*220,cy+sin(a0)*220,cx-cos(a0)*220,cy-sin(a0)*220)
  wg.addColorStop(0,'rgba(255,240,185,0.16)')
  wg.addColorStop(0.5,'rgba(64,44,14,0.10)')
  wg.addColorStop(1,'rgba(255,240,185,0.16)')
  g.fillStyle=wg;g.fillRect(0,0,S,S)
 }

 // Roughness base: gleaming ~0.26 spun brass; Bump base: flat #888
 gR.fillStyle='#444444';gR.fillRect(0,0,S,S)
 gB.fillStyle='#888888';gB.fillRect(0,0,S,S)
 // Concentric lathe-turned micro-grooves
 for(let r=24;r<246;r+=3){
  g.strokeStyle=r%6===0?'rgba(255,238,180,0.11)':'rgba(46,32,10,0.10)'
  g.lineWidth=1;g.beginPath();g.arc(cx,cy,r,0,PI*2);g.stroke()
  gR.strokeStyle=r%6===0?'#343434':'#565656'
  gR.lineWidth=1;gR.beginPath();gR.arc(cx,cy,r,0,PI*2);gR.stroke()
  gB.strokeStyle=r%6===0?'#969696':'#767676'
  gB.lineWidth=1;gB.beginPath();gB.arc(cx,cy,r,0,PI*2);gB.stroke()
 }

 // Draw engraved dark-oxidised bronze linework into albedo (dark), roughness (matte #c8), and bump (recessed #34)
 const engrave=(fn)=>{
  fn(g,'#1f1407')
  fn(gR,'#c8c8c8')
  fn(gB,'#363636')
 }
 engrave((ctx,col)=>{
  ctx.strokeStyle=col;ctx.fillStyle=col
  ctx.lineWidth=4;ctx.beginPath();ctx.arc(cx,cy,232,0,PI*2);ctx.stroke()
  ctx.lineWidth=2;ctx.beginPath();ctx.arc(cx,cy,208,0,PI*2);ctx.stroke()
  ctx.beginPath();ctx.arc(cx,cy,140,0,PI*2);ctx.stroke()
  for(let deg=0;deg<360;deg+=5){
   const a=(deg-90)*PI/180,major=deg%30===0,mid=deg%10===0
   const r0=major?198:mid?210:218
   ctx.lineWidth=major?3:mid?1.8:1
   ctx.beginPath()
   ctx.moveTo(cx+cos(a)*r0,cy+sin(a)*r0)
   ctx.lineTo(cx+cos(a)*231,cy+sin(a)*231)
   ctx.stroke()
  }
  for(let i=0;i<8;i++){
   const a=i*(PI/4),len=i%2===0?92:56
   ctx.beginPath()
   ctx.moveTo(cx,cy)
   ctx.lineTo(cx+cos(a-.18)*22,cy+sin(a-.18)*22)
   ctx.lineTo(cx+cos(a)*len,cy+sin(a)*len)
   ctx.lineTo(cx+cos(a+.18)*22,cy+sin(a+.18)*22)
   ctx.closePath();ctx.fill()
  }
  const labels=[
   ['WHITE STAIR 239°',239.1],
   ['BELLSOUND 152°',151.7],
   ['PINEFAST 201°',200.6],
   ['LA VASE 124°',123.7],
   ['CORVENNE 245°',245.3]
  ]
  ctx.font='bold 14px Georgia, serif';ctx.textAlign='center';ctx.textBaseline='middle'
  for(const [txt,deg] of labels){
   const a=(deg-90)*PI/180
   ctx.lineWidth=2
   ctx.beginPath();ctx.moveTo(cx+cos(a)*46,cy+sin(a)*46);ctx.lineTo(cx+cos(a)*204,cy+sin(a)*204);ctx.stroke()
   ctx.save();ctx.translate(cx+cos(a)*168,cy+sin(a)*168);ctx.rotate(a+PI/2)
   ctx.fillText(txt,0,0)
   ctx.restore()
  }
  ctx.font='bold 24px Georgia, serif'
  for(const [ch,deg] of [['N',0],['E',90],['S',180],['W',270]]){
   const a=(deg-90)*PI/180
   ctx.fillText(ch,cx+cos(a)*114,cy+sin(a)*114)
  }
 })

 const map=new T.CanvasTexture(cA);map.colorSpace=T.SRGBColorSpace
 const roughnessMap=new T.CanvasTexture(cR)
 const bumpMap=new T.CanvasTexture(cB)
 _azimuthMaps={map,roughnessMap,bumpMap}
 return _azimuthMaps
}

// Red-and-white chevron slatted railway/harbour semaphore blade texture
function getBladeTex(){
 if(_bladeTex)return _bladeTex
 const W=512,H=128
 const c=document.createElement('canvas');c.width=W;c.height=H
 const g=c.getContext('2d')
 g.fillStyle='#a83024';g.fillRect(0,0,W,H)
 g.fillStyle='#ece4d2';g.fillRect(W*.66,0,W*.15,H)
 for(let y=0;y<H;y+=24){
  g.fillStyle='rgba(28,16,12,0.18)';g.fillRect(0,y,W,2)
 }
 for(let i=0;i<220;i++){
  const x=hash2(i,1)*W,y=hash2(i,2)*H
  g.fillStyle=hash2(i,3)>.5?'rgba(255,244,226,0.08)':'rgba(40,18,12,0.10)'
  g.fillRect(x,y,14+hash2(i,4)*46,3)
 }
 g.strokeStyle='rgba(36,24,18,0.45)';g.lineWidth=6
 g.strokeRect(3,3,W-6,H-6)
 _bladeTex=new T.CanvasTexture(c)
 _bladeTex.colorSpace=T.SRGBColorSpace
 return _bladeTex
}

function sharpSignTex(c){
 const tex=new T.CanvasTexture(c)
 tex.colorSpace=T.SRGBColorSpace
 tex.anisotropy=8
 return tex
}

// Distinct white-and-crimson maritime semaphore station board (zero dark-charcoal repetition!)
function getRoadSignTex(){
 if(_roadSignTex)return _roadSignTex
 const W=1024,H=512
 const c=document.createElement('canvas');c.width=W;c.height=H
 const g=c.getContext('2d')
 g.fillStyle='#f6f0df';g.fillRect(0,0,W,H)
 // Top & bottom maritime red-and-navy pennant stripe bars
 g.fillStyle='#a8281e';g.fillRect(0,0,W,42);g.fillRect(0,H-42,W,42)
 g.strokeStyle='#223b54';g.lineWidth=14;g.strokeRect(22,52,W-44,H-104)
 g.textAlign='center'
 g.fillStyle='#1d3348';g.font='bold 78px Georgia, serif'
 g.fillText('ESCARPMENT TOWER',W/2,162,W-110)
 g.fillStyle='#a8281e';g.font='bold 52px Georgia, serif'
 g.fillText('HARBOUR HELIOGRAPH · ELEV. 43 M',W/2,248,W-110)
 g.fillStyle='#242c34';g.font='bold 44px Georgia, serif'
 g.fillText('CLIMB TO DECK · WORK TWIN LEVERS',W/2,334,W-110)
 g.fillStyle='#3c556e';g.font='bold 38px Georgia, serif'
 g.fillText('OR TEST PRACTICE MIRROR BELOW',W/2,412,W-110)
 _roadSignTex=sharpSignTex(c)
 return _roadSignTex
}

// Ground-level comedic tripod chalkboard: CONFIRMED SIGNAL REPLIES (1927)
function getReplyBoardTex(){
 if(_replyBoardTex)return _replyBoardTex
 const W=1024,H=640
 const c=document.createElement('canvas');c.width=W;c.height=H
 const g=c.getContext('2d')
 g.fillStyle='#1e2830';g.fillRect(0,0,W,H)
 g.strokeStyle='#e4d8bc';g.lineWidth=16;g.strokeRect(16,16,W-32,H-32)
 g.textAlign='center'
 g.fillStyle='#f5d472';g.font='bold 58px Georgia, serif'
 g.fillText('CONFIRMED SIGNAL REPLIES (1927)',W/2,104,W-80)
 g.fillStyle='#e4d8bc';g.fillRect(58,130,W-116,4)
 const rows=[
  ['CORVENNE HARBOUR','142','#eef4f0'],
  ['SUN OFF A COW\'S BELL','19','#f4d47c'],
  ['LAKE SERPENT (CEDAR LOG)','7','#f09062'],
  ['MY WIFE WITH A PIE PAN','1','#ff7664']
 ]
 let ry=226
 for(const [lbl,num,col] of rows){
  g.textAlign='left';g.fillStyle='#f2ece0';g.font='bold 44px Georgia, serif'
  g.fillText(lbl,62,ry,720)
  g.textAlign='right';g.fillStyle=col;g.font='bold 56px Georgia, serif'
  g.fillText(num,W-66,ry,160)
  ry+=96
 }
 g.textAlign='center';g.fillStyle='#b8cad6';g.font='italic 36px Georgia, serif'
 g.fillText('SIGNALMAN E. LEPINE · PRACTICE MIRROR TO RIGHT ->',W/2,592,W-80)
 _replyBoardTex=sharpSignTex(c)
 return _replyBoardTex
}

// Painted target sign beneath the shiny tin pie-pan nailed to the practice post
function getPieTargetTex(){
 if(_pieTargetTex)return _pieTargetTex
 const W=768,H=320
 const c=document.createElement('canvas');c.width=W;c.height=H
 const g=c.getContext('2d')
 g.fillStyle='#f4ebd4';g.fillRect(0,0,W,H)
 g.strokeStyle='#a82a1e';g.lineWidth=16;g.strokeRect(14,14,W-28,H-28)
 g.textAlign='center'
 g.fillStyle='#a82a1e';g.font='bold 64px Georgia, serif'
 g.fillText('PIE-PAN TARGET',W/2,118,W-70)
 g.fillStyle='#1f2d3a';g.font='bold 46px Georgia, serif'
 g.fillText('10 YARDS · AIM FOR TIN',W/2,204,W-70)
 g.fillStyle='#4e4234';g.font='bold 36px Georgia, serif'
 g.fillText('(DO NOT BLIND THE DOG)',W/2,272,W-70)
 _pieTargetTex=sharpSignTex(c)
 return _pieTargetTex
}

// Interior wall chart inside the Signalman's Optics & Bunting Booth
function getSignalChartTex(){
 if(_signalChartTex)return _signalChartTex
 const W=1024,H=640
 const c=document.createElement('canvas');c.width=W;c.height=H
 const g=c.getContext('2d')
 g.fillStyle='#f5eed9';g.fillRect(0,0,W,H)
 g.strokeStyle='#1f364d';g.lineWidth=20;g.strokeRect(12,12,W-24,H-24)
 g.strokeStyle='#a82a1e';g.lineWidth=6;g.strokeRect(34,34,W-68,H-68)
 g.textAlign='center'
 g.fillStyle='#1b3045';g.font='bold 56px Georgia, serif'
 g.fillText('LAKE NIPISSING SIGNAL CODE',W/2,112,W-96)
 const entries=[
  ['1 LONG FLASH','HARBOUR CLEAR · COME AHEAD','#1f5a32'],
  ['2 SHORT FLASHES','SQUALL LINE OFF MANITOU','#b06818'],
  ['3 RAPID BLINKS','STOVE OUT · SEND KEROSENE','#a8261a'],
  ['WILD WAVING','THAT IS A CEDAR LOG, NOT A SERPENT','#26384a']
 ]
 let ry=216
 for(const [code,desc,col] of entries){
  g.textAlign='left';g.fillStyle=col;g.font='bold 40px Georgia, serif'
  g.fillText(code,64,ry,320)
  g.fillStyle='#24282e';g.font='bold 38px Georgia, serif'
  g.fillText(desc,396,ry,568)
  ry+=96
 }
 g.textAlign='center';g.fillStyle='#4a5e70';g.font='bold 34px Georgia, serif'
 g.fillText('WHITE STAIR 239 DEG · PINEFAST 201 DEG · BELLSOUND 152 DEG',W/2,588,W-96)
 _signalChartTex=sharpSignTex(c)
 return _signalChartTex
}

function getShackInteriorMats(){
 if(_shackWallMat&&_shackFloorMat)return {wall:_shackWallMat,floor:_shackFloorMat}
 const makeBoards=(W,H,base,tints,rows)=>{
  const c=document.createElement('canvas');c.width=W;c.height=H
  const g=c.getContext('2d')
  g.fillStyle=base;g.fillRect(0,0,W,H)
  const rh=H/rows
  for(let i=0;i<rows;i++){
   g.fillStyle=tints[i%tints.length];g.fillRect(0,i*rh,W,rh-2)
   g.fillStyle='rgba(36,42,48,0.28)';g.fillRect(0,(i+1)*rh-2,W,2)
  }
  const tex=new T.CanvasTexture(c);tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.colorSpace=T.SRGBColorSpace
  return tex
 }
 const wt=makeBoards(512,512,'#dfd8c6',['#e4ddcc','#d8d0be','#e8e1d0','#d3cbb8'],12)
 wt.repeat.set(1.5,1.2)
 _shackWallMat=new T.MeshStandardMaterial({map:wt,roughness:.84,metalness:0,vertexColors:true,name:'escarpment-shack-wall'})
 _shackWallMat.userData.shared=true
 const ft=makeBoards(512,512,'#6e563f',['#755c44','#67503a','#7c6249','#604a36'],10)
 ft.repeat.set(1.4,1.4)
 _shackFloorMat=new T.MeshStandardMaterial({map:ft,roughness:.80,metalness:0,vertexColors:true,name:'escarpment-shack-floor'})
 _shackFloorMat.userData.shared=true
 return {wall:_shackWallMat,floor:_shackFloorMat}
}

// Multi-pane 1898 Watch-Hood window glass (cool dark reflective panes, warm interior stove/lamp hints, white muntins)
function getWatchWindowTex(){
 if(_winTex)return _winTex
 const W=512,H=256
 const c=document.createElement('canvas');c.width=W;c.height=H
 const g=c.getContext('2d')
 const grad=g.createLinearGradient(0,0,0,H)
 grad.addColorStop(0,'#2e4152')
 grad.addColorStop(0.45,'#23303a')
 grad.addColorStop(0.78,'#3c3428')
 grad.addColorStop(1,'#4e3c28')
 g.fillStyle=grad;g.fillRect(0,0,W,H)
 const glow=g.createRadialGradient(W*.5,H*.56,12,W*.5,H*.56,155)
 glow.addColorStop(0,'rgba(255,204,112,0.52)')
 glow.addColorStop(0.55,'rgba(232,158,64,0.22)')
 glow.addColorStop(1,'rgba(40,34,26,0)')
 g.fillStyle=glow;g.fillRect(0,0,W,H)
 g.fillStyle='rgba(204,226,246,0.16)'
 for(let i=0;i<4;i++){
  g.beginPath()
  g.moveTo(24+i*128,0);g.lineTo(66+i*128,0);g.lineTo(18+i*128,H);g.lineTo(-10+i*128,H)
  g.closePath();g.fill()
 }
 g.fillStyle='#dfd6c3'
 g.fillRect(0,0,W,10);g.fillRect(0,H-10,W,10)
 g.fillRect(0,H*.5-4,W,8)
 for(let i=0;i<=8;i++)g.fillRect(Math.round(i*(W/8))-4,0,8,H)
 _winTex=new T.CanvasTexture(c)
 _winTex.colorSpace=T.SRGBColorSpace
 return _winTex
}

// Soft 2D-feathered golden-white optical sunbeam (zero hard cone edges!)
function getBeamTex(){
 if(_beamTex)return _beamTex
 const W=256,H=256
 const c=document.createElement('canvas');c.width=W;c.height=H
 const g=c.getContext('2d')
 const img=g.createImageData(W,H)
 for(let y=0;y<H;y++){
  const v=y/(H-1)
  const halfW=.05+v*.44
  const axial=Math.pow(1-v,1.35)*(1-Math.exp(-v*26))
  for(let x=0;x<W;x++){
   const u=Math.abs((x/(W-1))*2-1)
   const rad=Math.max(0,1-u/halfW)
   const a=Math.pow(rad,2.2)*axial
   const idx=(y*W+x)*4
   img.data[idx]=255
   img.data[idx+1]=244
   img.data[idx+2]=176
   img.data[idx+3]=Math.round(Math.min(1,a)*235)
  }
 }
 g.putImageData(img,0,0)
 _beamTex=new T.CanvasTexture(c)
 _beamTex.colorSpace=T.SRGBColorSpace
 return _beamTex
}

// Radial golden-amber starburst for the distant answering harbour signal light
function getAnswerTex(){
 if(_answerTex)return _answerTex
 const S=256,cx=S/2,cy=S/2
 const c=document.createElement('canvas');c.width=S;c.height=S
 const g=c.getContext('2d')
 const grad=g.createRadialGradient(cx,cy,2,cx,cy,S*.48)
 grad.addColorStop(0,'rgba(255,255,238,1.0)')
 grad.addColorStop(0.22,'rgba(255,232,132,0.92)')
 grad.addColorStop(0.55,'rgba(255,186,62,0.36)')
 grad.addColorStop(1,'rgba(255,160,40,0.0)')
 g.fillStyle=grad;g.fillRect(0,0,S,S)
 // Soft feathered optical starburst rays (no hard white hairline!)
 for(let k=0;k<4;k++){
  const a=k*(PI/4)
  const rg=g.createLinearGradient(cx-cos(a)*92,cy-sin(a)*92,cx+cos(a)*92,cy+sin(a)*92)
  rg.addColorStop(0,'rgba(255,246,190,0)')
  rg.addColorStop(0.5,'rgba(255,248,210,0.42)')
  rg.addColorStop(1,'rgba(255,246,190,0)')
  g.strokeStyle=rg;g.lineWidth=k%2===0?7:4
  g.beginPath();g.moveTo(cx-cos(a)*92,cy-sin(a)*92);g.lineTo(cx+cos(a)*92,cy+sin(a)*92);g.stroke()
 }
 _answerTex=new T.CanvasTexture(c)
 _answerTex.colorSpace=T.SRGBColorSpace
 return _answerTex
}

// 1. Custom Climbable Three-Tier Timber Semaphore & Heliograph Tower (type:'lookout', h:16.5)
export function escarpmentTower(kit,bldg,y){
 const host=new T.Group()
 host.name='Escarpment Signal Tower'
 host.position.set(bldg.x,y,bldg.z)
 host.rotation.y=bldg.a||0
 kit.root.add(host)

 const disposables=[]
 const timberMat=sharedTimberMaterial()
 const paintMat=sharedPaintedWoodMaterial()
 const metalMat=sharedMetalMaterial()
 const brassMat=getNavalBrassMat()
 const {railPaintMat,railWoodMat}=getRailMaterials()
 const stoneMat=sharedEscarpmentStone()
 const azMaps=getAzimuthMaps()
 const azimuthMat=new T.MeshStandardMaterial({
  map:azMaps.map,roughnessMap:azMaps.roughnessMap,bumpMap:azMaps.bumpMap,bumpScale:.006,
  roughness:.92,metalness:.88,name:'escarpment-azimuth'
 })
 const bladeMat=new T.MeshStandardMaterial({map:getBladeTex(),roughness:.68,metalness:.06,name:'escarpment-blade'})
 const glassMat=new T.MeshStandardMaterial({color:0xf4d898,emissive:0xffb852,emissiveIntensity:.55,roughness:.18,metalness:.10,name:'escarpment-glass'})
 const watchWinMat=new T.MeshStandardMaterial({map:getWatchWindowTex(),roughness:.16,metalness:.26,emissive:0x6e4e1c,emissiveIntensity:.16,name:'escarpment-watch-win'})
 const redLensMat=new T.MeshStandardMaterial({color:0xc82620,emissive:0xff3020,emissiveIntensity:.45,roughness:.15,metalness:.1,name:'escarpment-red-lens'})
 const greenLensMat=new T.MeshStandardMaterial({color:0x229848,emissive:0x28c858,emissiveIntensity:.40,roughness:.15,metalness:.1,name:'escarpment-green-lens'})
 const mirrorMat=new T.MeshStandardMaterial({color:0xf6f2e2,metalness:.96,roughness:.06,emissive:0xffe49c,emissiveIntensity:.16,name:'escarpment-mirror'})
 const beamMat=new T.MeshBasicMaterial({map:getBeamTex(),transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,opacity:0,name:'escarpment-beam'})
 const answerMat=new T.MeshBasicMaterial({map:getAnswerTex(),transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,opacity:0,name:'escarpment-answer'})
 disposables.push(azimuthMat,bladeMat,glassMat,watchWinMat,redLensMat,greenLensMat,mirrorMat,beamMat,answerMat)

 const wood=[],paint=[],metal=[],brass=[],stone=[],railPaint=[],railWood=[]
 const addBox=(arr,w,h,d,x,yy,z,col,ry=0,rx=0,rz=0)=>{
  const g=new T.BoxGeometry(w,h,d)
  if(rx)g.rotateX(rx);if(rz)g.rotateZ(rz);if(ry)g.rotateY(ry)
  g.translate(x,yy+h*.5,z)
  addPart(arr,g,col)
 }
 const addCyl=(arr,rt,rb,h,x,yy,z,col,segs=14,rx=0,rz=0)=>{
  const g=new T.CylinderGeometry(rt,rb,h,segs)
  if(rx)g.rotateX(rx);if(rz)g.rotateZ(rz)
  g.translate(x,yy,z)
  addPart(arr,g,col)
 }

 const deckY=bldg.h||21.0
 const tiers=max(2,Math.round(deckY/5.4))
 const tierH=deckY/tiers
 const botR=3.55,topR=2.24
 const radAt=yy=>botR+(topR-botR)*(yy/deckY)

 // --- A. Four Pale Shield Granite Footing Piers & Three-Tier Canted Heavy Timber Trestle (0..deckY) ---
 const corners=[[-1,-1],[1,-1],[1,1],[-1,1]]
 for(const [sx,sz] of corners){
  const bx=sx*botR,bz=sz*botR,tx=sx*topR,tz=sz*topR
  // Stepped pale Shield granite ashlar pier anchored deep into the real ridge slope (-1.8 m..+0.88 m)
  const pierBase=new T.BoxGeometry(1.24,2.10,1.24)
  pierBase.translate(bx,-.60,bz)
  addPart(stone,pierBase,0xf2ede4)
  const pierMid=new T.BoxGeometry(1.04,.52,1.04)
  pierMid.translate(bx,.54,bz)
  addPart(stone,pierMid,0xf6f2ea)
  const cap=new T.BoxGeometry(1.12,.14,1.12)
  cap.translate(bx,.86,bz)
  addPart(stone,cap,0xebe5da)
  // Cast-iron anchor shoe & bolted tie-straps
  addBox(metal,.48,.34,.48,bx,.90,bz,0x2a3038)
  // Canted heavy square timber corner leg rising to upper deck
  const leg=beamGeo([bx,.92,bz],[tx,deckY-.06,tz],.25,.20,4,{square:true,uvScale:.35})
  if(leg)addPart(wood,leg,0x674e36)
  // Iron splice collars at each tier level
  for(let t=1;t<tiers;t++){
   const yy=t*tierH,rr=radAt(yy)
   addBox(metal,.36,.24,.36,sx*rr,yy-.12,sz*rr,0x30363e)
  }
 }

 // Horizontal girth beams & full diagonal timber X-braces across all tiers
 for(let t=0;t<tiers;t++){
  const y0=t===0?.96:t*tierH
  const y1=(t+1)*tierH-(t===tiers-1?.18:0)
  const r0=radAt(y0),r1=radAt(y1)
  for(let i=0;i<4;i++){
   const [ax,az]=corners[i],[bx2,bz2]=corners[(i+1)%4]
   const p0=[ax*r0,y0,az*r0],p1=[bx2*r0,y0,bz2*r0]
   const q0=[ax*r1,y1,az*r1],q1=[bx2*r1,y1,bz2*r1]
   const girth=beamGeo(q0,q1,.17,.17,4,{square:true,uvScale:.35})
   if(girth)addPart(wood,girth,t===tiers-1?0x624a33:0x72573d)
   // Leave bottom front entry (t===0, i===2) open for stair foot, X-brace every other bay!
   if(!(t===0&&i===2)){
    const d1=beamGeo(p0,q1,.10,.10,4,{square:true,uvScale:.35})
    const d2=beamGeo(p1,q0,.10,.10,4,{square:true,uvScale:.35})
    if(d1)addPart(wood,d1,0x5a432e)
    if(d2)addPart(wood,d2,0x5a432e)
   }
  }
 }

 // --- B. Central Open Counterweight & Operating-Rod Shaft (0..deckY) ---
 for(const [rx,rz] of [[-.44,-1.05],[.44,-1.05]]){
  addBox(wood,.11,deckY,.11,rx,0,rz,0x59422d)
 }
 addCyl(metal,.22,.22,.92,-.18,3.25,-1.05,0x2a3038,12)
 addCyl(metal,.20,.20,.78, .18,4.65,-1.05,0x333a44,12)
 addCyl(metal,.025,.025,deckY+.8,-.18,deckY*.5,-1.05,0x49515a,6)
 addCyl(metal,.025,.025,deckY+.8, .18,deckY*.5,-1.05,0x49515a,6)
 addBox(wood,1.28,.60,.68,0,0,-1.05,0x6a5038)

 // --- C. Accessible Switchback Exterior Timber Staircase (Ground -> Landings -> Upper Deck) ---
 const buildFlight=(a,b,steps)=>{
  const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2]
  const yaw=Math.atan2(dx,dz)
  const px=cos(yaw),pz=-sin(yaw) // right perpendicular to flight
  for(let k=0;k<steps;k++){
   const u=(k+.5)/steps
   addBox(wood,1.06,.07,.28,a[0]+dx*u,a[1]+dy*u,a[2]+dz*u,k%2?0x846544:0x7b5d3d,yaw)
  }
  for(const off of [-.52,.52]){
   const ox=px*off,oz=pz*off
   const str=beamGeo([a[0]+ox,a[1]-.06,a[2]+oz],[b[0]+ox,b[1]-.06,b[2]+oz],.08,.12,4,{square:true,uvScale:.35})
   if(str)addPart(wood,str,0x5f4630)
   addRailBox(railWood,[a[0]+ox,a[1]+.96,a[2]+oz],[b[0]+ox,b[1]+.96,b[2]+oz],.075,.055,0x9e7a52)
   addRailBox(railWood,[a[0]+ox,a[1]+.50,a[2]+oz],[b[0]+ox,b[1]+.50,b[2]+oz],.055,.045,0x856442)
  }
 }
 // Landing waypoints wrapping cleanly around the east & north-east exterior of the 3-tier frame
 const l1Y=deckY*.33,l2Y=deckY*.67
 // Flight 1: front-right foot (0.4, 0.1, 3.85) -> Landing 1 (+3.35, l1Y, 0.45)
 buildFlight([.4,.1,3.85],[3.35,l1Y,.45],20)
 addBox(wood,1.50,.14,1.65,3.42,l1Y-.06,.0,0x785b3c)
 for(const pz of [-.74,.74]){
  addBox(wood,.15,l1Y+.08,.15,4.08,-.10,pz,0x5c442f)
  addBox(stone,.50,.95,.50,4.08,-.72,pz,0xf0ebe2)
  addBox(wood,.09,1.04,.09,4.08,l1Y,pz,0x6e5338)
 }
 addRailBox(railWood,[4.08,l1Y+1.00,-.74],[4.08,l1Y+1.00,.74],.08,.055,0x9e7a52)
 // Flight 2: Landing 1 (+3.42, l1Y, -0.75) -> Landing 2 (+0.45, l2Y, -3.18)
 buildFlight([3.42,l1Y,-.75],[.45,l2Y,-3.18],20)
 addBox(wood,1.65,.14,1.45,.0,l2Y-.06,-3.24,0x785b3c)
 for(const px of [-.74,.74]){
  const br=beamGeo([px,l2Y-1.8,-radAt(l2Y-1.8)],[px,l2Y-.06,-3.84],.11,.11,4,{square:true,uvScale:.35})
  if(br)addPart(wood,br,0x5c442f)
  addBox(wood,.09,1.04,.09,px,l2Y,-3.86,0x6e5338)
 }
 addRailBox(railWood,[-.74,l2Y+1.00,-3.86],[.74,l2Y+1.00,-3.86],.08,.055,0x9e7a52)
 // Flight 3: Landing 2 (+0.78, l2Y, -3.22) -> Upper Deck stair entry (+2.32, deckY, -2.42)
 buildFlight([.78,l2Y,-3.22],[2.32,deckY,-2.42],20)

 // --- D. Walkable Upper Signal Gallery Deck (y = deckY, 5.2 x 5.2 m) & Milled Timber Safety Rails ---
 for(const jx of [-2.2,-1.1,0,1.1,2.2]){
  addBox(wood,.14,.22,5.30,jx,deckY-.34,0,0x5e4630)
 }
 for(let p=0;p<14;p++){
  const pz=-2.48+p*(4.96/13)
  addBox(wood,5.24,.10,.35,0,deckY-.10,pz,p%2?0x806343:0x765a3c)
 }
 for(const [sx,sz] of corners){
  const br=beamGeo([sx*2.18,deckY-1.10,sz*2.18],[sx*2.55,deckY-.14,sz*2.55],.11,.11,4,{square:true,uvScale:.35})
  if(br)addPart(wood,br,0x5a432e)
 }
 // Crisp rectangular milled-lumber safety rails (zero cylindrical bamboo texture repeat!)
 const addRailSeg=(x0,z0,x1,z1)=>{
  const L=Math.hypot(x1-x0,z1-z0)
  const nPosts=max(2,Math.round(L/1.25)+1)
  for(let i=0;i<nPosts;i++){
   const f=i/(nPosts-1)
   addBox(wood,.11,1.06,.11,x0+(x1-x0)*f,deckY,z0+(z1-z0)*f,0x674e36)
  }
  // Wide flat-topped whitewashed cap rail (0.12 m wide x 0.06 m thick) & warm cedar mid-rail
  addRailBox(railPaint,[x0,deckY+1.06,z0],[x1,deckY+1.06,z1],.12,.06,0xf0eadc)
  addRailBox(railWood,[x0,deckY+.54,z0],[x1,deckY+.54,z1],.075,.048,0x94724e)
 }
 addRailSeg(-2.52, 2.52, 2.52, 2.52) // SW panoramic lakeward rail
 addRailSeg(-2.52,-2.52,-2.52, 2.52) // NW side rail
 addRailSeg( 2.52,-1.75, 2.52, 2.52) // SE side rail (leaves stair top open!)
 addRailSeg(-2.52,-2.52, 1.45,-2.52) // NE rear rail (leaves stair top open!)

 // --- E. Red-Painted Upper Watch-Hood & Chart Shelter + Smoking Stovepipe Chimney ---
 const hw=3.24,hd=1.64,hh=2.55,hz=-1.58
 addBox(paint,hw,hh,.14,0,deckY,hz-hd*.5,0x8a3327)
 addBox(paint,.14,hh,hd,-hw*.5,deckY,hz,0x8a3327)
 addBox(paint,.14,hh,hd, hw*.5,deckY,hz,0x8a3327)
 addBox(paint,hw,1.02,.14,0,deckY,hz+hd*.5,0x8a3327)
 addBox(paint,hw,.38,.14,0,deckY+hh-.38,hz+hd*.5,0x8a3327)
 for(const fx of [-1,1]){
  addBox(paint,.16,hh+.04,.18,fx*(hw*.5+.02),deckY,hz-hd*.5,0xebe3d2)
  addBox(paint,.16,hh+.04,.18,fx*(hw*.5+.02),deckY,hz+hd*.5,0xebe3d2)
 }
 addBox(paint,hw+.12,.09,.20,0,deckY+1.00,hz+hd*.5+.02,0xebe3d2)
 const winGeo=new T.BoxGeometry(hw-.36,1.12,.06)
 winGeo.translate(0,deckY+1.58,hz+hd*.5)
 const winM=new T.Mesh(winGeo,watchWinMat)
 host.add(winM);disposables.push(winGeo)
 for(const mx of [-.8,0,.8])addBox(paint,.07,1.16,.12,mx,deckY+1.02,hz+hd*.5,0xebe3d2)
 const roofGeo=new T.ConeGeometry(2.75,1.25,4)
 roofGeo.rotateY(PI/4)
 roofGeo.scale(1.18,1,.74)
 roofGeo.translate(0,deckY+hh+.60,hz)
 addPart(wood,roofGeo,0x59473a)
 addBox(paint,hw+.62,.12,hd+.56,0,deckY+hh-.04,hz,0xebe3d2)

 // Smoking black cast-iron stovepipe rising cleanly from Watch-Hood roof!
 const chX=-1.05,chZ=hz-.15,chTop=deckY+hh+1.82
 addCyl(metal,.12,.14,1.95,chX,deckY+hh+.82,chZ,0x262a30,10)
 addCyl(metal,.24,.10,.14,chX,chTop+.12,chZ,0x20242a,10)
 for(const [gx,gz] of [[chX-.6,chZ+.5],[chX+.6,chZ+.5],[chX,chZ-.6]]){
  const gw=beamGeo([chX,chTop-.25,chZ],[gx,deckY+hh+.15,gz],.014,.014,4)
  if(gw)addPart(metal,gw,0x353b42)
 }
 const ca=cos(bldg.a||0),sa=sin(bldg.a||0)
 kit.chimneys.push({
  buildingId:bldg.id,always:true,
  x:bldg.x+ca*chX+sa*chZ,
  y:y+chTop+.24,
  z:bldg.z-sa*chX+ca*chZ,
  r:.36
 })

 // Warm brass hanging watch-lantern under the front watch-hood eave
 addBox(metal,.05,.40,.05,0,deckY+hh-.42,hz+hd*.5+.26,0x2c323a)
 const lGlass=new T.CylinderGeometry(.11,.09,.24,8)
 lGlass.translate(0,deckY+hh-.52,hz+hd*.5+.26)
 const lMesh=new T.Mesh(lGlass,glassMat)
 host.add(lMesh);disposables.push(lGlass)
 if(kit.lights){
  kit.lights.push({
   x:bldg.x+sa*(hz+hd*.5+.35),y:y+deckY+hh-.52,z:bldg.z+ca*(hz+hd*.5+.35),
   colour:0xffbe68,dist:11,power:2.2,on:g=>(g?.day??1)<.75?1:.35
  })
 }

 // --- F. Central Cast-Iron & Oiled Naval-Brass Azimuth Sight-Table (x = 0, z = +0.72) ---
 const azX=0,azZ=.72
 addCyl(metal,.38,.46,.16,azX,deckY+.08,azZ,0x262b32,16) // heavy cast-iron base flange
 addCyl(metal,.14,.19,.92,azX,deckY+.58,azZ,0x2e343c,14) // fluted pedestal column
 addCyl(brass,.22,.24,.09,azX,deckY+.94,azZ,0x8f6b28,18) // dark bronze collar ring
 addCyl(brass,.59,.62,.07,azX,deckY+1.04,azZ,0xb68d3a,28) // stepped naval-brass bezel rim
 addCyl(metal,.605,.605,.025,azX,deckY+1.01,azZ,0x2b3038,28) // dark iron retaining band for crisp contrast
 // Engraved spun-brass compass-rose plate facing skyward on top of the pedestal
 const plateGeo=new T.CylinderGeometry(.55,.55,.03,32)
 plateGeo.translate(azX,deckY+1.10,azZ)
 const plateM=new T.Mesh(plateGeo,azimuthMat)
 host.add(plateM);disposables.push(plateGeo)

 // Rotating Oiled Naval-Brass Alidade Bar + Heliograph Mirror + Feathered Sunbeam!
 const alidadeGrp=new T.Group()
 alidadeGrp.position.set(azX,deckY+1.13,azZ)
 host.add(alidadeGrp)
 const alBrass=[],alIron=[]
 addBox(alBrass,.08,.045,1.04,0,0,0,0xc69d46) // machined pointer bar along ±Z
 addBox(alIron,.09,.02,1.06,0,-.01,0,0x343a42) // dark iron underside runner
 addBox(alBrass,.028,.28,.028,0,.04,.46,0xb68b34) // front foresight pin
 addBox(alBrass,.028,.24,.028,0,.04,-.46,0xb68b34) // rear peep-sight
 addCyl(alBrass,.065,.075,.08,0,.04,0,0x8d6926,14) // turned bronze central hub
 addCyl(alBrass,.045,.050,.30,0,.18,0,0xc69d46,14) // mirror yoke post
 addBox(alBrass,.44,.045,.06,0,.30,0,0xc69d46) // mirror fork crossbar
 for(const fx of [-.20,.20]){
  addBox(alBrass,.038,.28,.048,fx,.32,0,0xb48932)
  addCyl(alIron,.045,.045,.035,fx,.46,0,0x2c323a,10,0,PI/2) // dark iron trunnion bearings
 }
 addCyl(alBrass,.215,.215,.055,0,.46,0,0xc99f44,24,PI/2,0) // circular machined brass mirror bezel
 addCyl(alIron,.222,.222,.02,0,.46,-.022,0x2b313a,24,PI/2,0) // dark back-housing rim
 addCyl(alBrass,.085,.085,.028,.25,.46,0,0xdab75a,14,0,PI/2) // knurled polished brass elevation wheel
 const alBGeo=mergeParts(alBrass),alIGeo=mergeParts(alIron)
 disposables.push(alBGeo,alIGeo)
 alidadeGrp.add(new T.Mesh(alBGeo,brassMat),new T.Mesh(alIGeo,metalMat))
 // Gleaming silvered-brass heliograph mirror face pointing forward (+Z in alidadeGrp!)
 const mirGeo=new T.CircleGeometry(.188,22)
 mirGeo.translate(0,.46,.032)
 const mirM=new T.Mesh(mirGeo,mirrorMat)
 alidadeGrp.add(mirM);disposables.push(mirGeo)
 // Soft crossed feathered optical sunbeam quads projecting forward (+Z) from the mirror + mirror starburst flare!
 const beamPlane1=new T.PlaneGeometry(3.2,26)
 beamPlane1.rotateX(PI/2);beamPlane1.translate(0,.46,13.05)
 const beamPlane2=new T.PlaneGeometry(3.2,26)
 beamPlane2.rotateX(PI/2);beamPlane2.rotateZ(PI/2);beamPlane2.translate(0,.46,13.05)
 const beamM1=new T.Mesh(beamPlane1,beamMat),beamM2=new T.Mesh(beamPlane2,beamMat)
 const glintGeo=new T.PlaneGeometry(1.15,1.15)
 const glintMat=new T.MeshBasicMaterial({map:getAnswerTex(),transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,opacity:0,name:'escarpment-glint'})
 const glintM=new T.Mesh(glintGeo,glintMat)
 glintM.position.set(0,.46,.08)
 alidadeGrp.add(beamM1,beamM2,glintM);disposables.push(beamPlane1,beamPlane2,glintGeo,glintMat)

 // --- G. Twin Cast-Iron Deck Levers (Left = Red Aim/Semaphore Lever, Right = Naval-Brass Shutter Lever) ---
 const makeLever=(lx,lz,handleCol,isBrassHandle=false)=>{
  addBox(metal,.30,.06,.92,lx,deckY,lz,0x262b32)
  const quad=new T.CylinderGeometry(.42,.42,.10,16,1,false,0,PI)
  quad.rotateZ(PI/2);quad.translate(lx,deckY+.06,lz)
  addPart(metal,quad,0x303740)
  for(const bz of [-.34,.34])addCyl(brass,.032,.032,.14,lx,deckY+.10,lz+bz,0xb88f38,10)
  const lvGrp=new T.Group()
  lvGrp.position.set(lx,deckY+.16,lz)
  host.add(lvGrp)
  const lm=[],lh=[]
  addCyl(lm,.026,.032,1.18,0,.58,0,0x3c444d,10)
  addCyl(lh,.044,.038,.28,0,1.18,0,handleCol,12)
  const lmG=mergeParts(lm),lhG=mergeParts(lh)
  disposables.push(lmG,lhG)
  lvGrp.add(new T.Mesh(lmG,metalMat),new T.Mesh(lhG,isBrassHandle?brassMat:paintMat))
  return lvGrp
 }
 const leverAim=makeLever(-1.18,.88,0xb03024,false)
 const leverFlash=makeLever( 1.18,.88,0xc9a044,true)

 // --- H. Tall Whitewashed Timber Semaphore Mast (deckY..deckY+9.0 m) + Twin Red/White Blades ---
 const mastX=0,mastZ=hz-.05,mastTop=deckY+9.0
 addCyl(paint,.13,.19,mastTop-deckY,mastX,deckY+(mastTop-deckY)*.5,mastZ,0xebe4d4,10)
 for(let ry=deckY+3.8;ry<mastTop-.8;ry+=.45){
  addBox(metal,.36,.03,.04,mastX,ry,mastZ-.14,0x323840)
 }
 for(const [gx,gz] of corners){
  const guy=beamGeo([mastX,mastTop-1.4,mastZ],[gx*2.42,deckY+.08,gz*2.42],.016,.016,4)
  if(guy)addPart(metal,guy,0x383f47)
 }
 const lanY=deckY+6.4
 addBox(metal,.34,.42,.34,mastX,lanY-.20,mastZ+.20,0x272c33)
 const mastLanGeo=new T.CylinderGeometry(.12,.12,.26,10)
 mastLanGeo.translate(mastX,lanY,mastZ+.20)
 const mastLanM=new T.Mesh(mastLanGeo,glassMat)
 host.add(mastLanM);disposables.push(mastLanGeo)
 addCyl(brass,.04,.09,.55,mastX,mastTop+.26,mastZ,0xc2983e,10)
 const vaneGrp=new T.Group()
 vaneGrp.position.set(mastX,mastTop+.48,mastZ)
 host.add(vaneGrp)
 const vParts=[]
 addBox(vParts,1.15,.04,.03,0,0,0,0x282d34)
 addBox(vParts,.22,.18,.03,-.52,-.04,0,0x282d34)
 const vGeo=mergeParts(vParts)
 disposables.push(vGeo)
 vaneGrp.add(new T.Mesh(vGeo,metalMat))

 // Twin 3.35 m Red-and-White Slatted Wooden Semaphore Arms with Ruby & Emerald Glass Spectacles!
 const makeArm=(ay,dirSign)=>{
  const grp=new T.Group()
  grp.position.set(mastX,ay,mastZ+.18)
  host.add(grp)
  const bGeo=new T.BoxGeometry(3.35,.42,.06)
  bGeo.translate(dirSign*1.68,0,0)
  const bM=new T.Mesh(bGeo,bladeMat)
  bM.castShadow=true
  grp.add(bM);disposables.push(bGeo)
  const spIron=[]
  addCyl(spIron,.12,.12,.14,0,0,0,0x292f36,10,PI/2,0)
  addBox(spIron,.72,.52,.07,-dirSign*.38,-.16,0,0x2a3038)
  const spGeo=mergeParts(spIron)
  disposables.push(spGeo)
  grp.add(new T.Mesh(spGeo,metalMat))
  const rGeo=new T.CylinderGeometry(.11,.11,.09,12)
  rGeo.rotateX(PI/2);rGeo.translate(-dirSign*.34,.04,0)
  const gGeo=new T.CylinderGeometry(.11,.11,.09,12)
  gGeo.rotateX(PI/2);gGeo.translate(-dirSign*.50,-.22,0)
  grp.add(new T.Mesh(rGeo,redLensMat),new T.Mesh(gGeo,greenLensMat))
  disposables.push(rGeo,gGeo)
  return grp
 }
 const armL=makeArm(deckY+7.4,-1)
 const armR=makeArm(deckY+5.8, 1)

 // Distant Answering Harbour Signal Beacon (shining out over Lake Nipissing along aimed bearing!)
 const answerGrp=new T.Group()
 answerGrp.visible=false
 host.add(answerGrp)
 const ansP1=new T.Mesh(new T.PlaneGeometry(18,18),answerMat)
 const ansP2=new T.Mesh(new T.PlaneGeometry(18,18),answerMat)
 ansP2.rotation.y=PI/2
 answerGrp.add(ansP1,ansP2)
 disposables.push(ansP1.geometry,ansP2.geometry)

 // Merge all static tower batches cleanly
 const woodGeo=mergeParts(wood),paintGeo=mergeParts(paint),metalGeo=mergeParts(metal)
 const brassGeo=mergeParts(brass),stoneGeo=mergeParts(stone)
 const rPaintGeo=mergeParts(railPaint),rWoodGeo=mergeParts(railWood)
 disposables.push(woodGeo,paintGeo,metalGeo,brassGeo,stoneGeo,rPaintGeo,rWoodGeo)
 const wM=new T.Mesh(woodGeo,timberMat),pM=new T.Mesh(paintGeo,paintMat),mM=new T.Mesh(metalGeo,metalMat)
 const bM=new T.Mesh(brassGeo,brassMat),sM=new T.Mesh(stoneGeo,graniteMasonry({vertexColors:true}))
 const rpM=new T.Mesh(rPaintGeo,railPaintMat),rwM=new T.Mesh(rWoodGeo,railWoodMat)
 wM.castShadow=wM.receiveShadow=pM.castShadow=pM.receiveShadow=mM.castShadow=bM.castShadow=sM.castShadow=sM.receiveShadow=rpM.castShadow=rwM.castShadow=true
 host.add(wM,pM,mM,bM,sM,rpM,rwM)

 // --- I. Live Animation: Azimuth Rotation, Semaphore Blades, Heliograph Flash & Distant Harbour Answer ---
 const siteYaw=kit.site?.yaw??-.94
 let curYaw=bearingToLocalYaw(STATIONS[0].deg,siteYaw)
 let curArmL=STATIONS[0].armL,curArmR=STATIONS[0].armR
 let lastFlash=-1,flashStart=-99,lastBell=-1,bellStart=-99

 chainTurn(kit,({g,state})=>{
  const t=g?.w?.time||0
  const sState=state?.state||{}
  const idx=Math.abs(Math.floor(Number(sState['escarpment-signal-tower.bearing']||0)))%STATIONS.length
  const st=STATIONS[idx]
  const tgtYaw=bearingToLocalYaw(st.deg,siteYaw)
  let dy=tgtYaw-curYaw
  while(dy>PI)dy-=PI*2
  while(dy<-PI)dy+=PI*2
  curYaw+=dy*.08
  alidadeGrp.rotation.y=curYaw

  const bellVal=Number(sState['escarpment-signal-tower.bell']||0)
  if(bellVal!==lastBell){if(lastBell>=0)bellStart=t;lastBell=bellVal}
  const bellAge=t-bellStart
  const bellNod=(bellAge>=0&&bellAge<3.5)?sin(bellAge*5.2)*.26*(1-bellAge/3.5):0
  curArmL+=(st.armL-curArmL)*.06
  curArmR+=(st.armR-curArmR)*.06
  armL.rotation.z=curArmL+bellNod+.022*sin(t*.8)
  armR.rotation.z=curArmR-bellNod+.018*cos(t*.7)

  leverAim.rotation.x=-.32+(idx/3)*.64

  const flashVal=Number(sState['escarpment-signal-tower.flash']||0)
  if(flashVal!==lastFlash){if(lastFlash>=0)flashStart=t;lastFlash=flashVal}
  const forceDemo=!!sState['escarpment-signal-tower.demo-flash']
  const age=forceDemo?1.6:(t-flashStart)
  const beaming=forceDemo||(age>=0&&age<4.8)
  const pulse=forceDemo?1:(beaming?max(0,sin(age*6.4)*.55+.45)*(1-age/4.8):0)
  leverFlash.rotation.x=beaming?.42:-.28
  beamMat.opacity=beaming?.82*pulse:0
  glintMat.opacity=beaming?.95*pulse:0
  mirrorMat.emissiveIntensity=beaming?.16+1.8*pulse:.16

  const ansActive=forceDemo||(age>=1.1&&age<6.5)
  answerGrp.visible=ansActive
  if(ansActive){
   const ansPulse=forceDemo?1:max(0,sin((age-1.1)*4.8)*.5+.5)
   answerMat.opacity=.92*ansPulse
   answerGrp.position.set(sin(curYaw)*st.dist,deckY+st.elev,cos(curYaw)*st.dist)
   const sc=.75+.55*ansPulse
   answerGrp.scale.setScalar(sc)
  }

  vaneGrp.rotation.y=.35+sin(t*.38)*.28
 })

 onKitClose(kit,()=>{
  host.removeFromParent()
  for(const d of disposables)d.dispose()
 })
}

// 2. Custom Granite Escarpment Yard: Pale Shield Granite Brow Outcrops (rockMaterial + block/weathered),
//    Highway 17 Signboard, Ground-Level Brass Relay Bell Post, and Signal-Flag Rack beside Watch-Hut
export function escarpmentYard(kit,pr){
 const gnd=(x,z)=>kit.ground?kit.ground(x,z):0
 const host=new T.Group()
 host.name='Escarpment Signal Yard & Outcrops'
 host.position.set(0,0,0)
 kit.root.add(host)

 const disposables=[]
 const timberMat=sharedTimberMaterial()
 const paintMat=sharedPaintedWoodMaterial()
 const metalMat=sharedMetalMaterial()
 const brassMat=getNavalBrassMat()
 const stoneMat=sharedEscarpmentStone()
 const signMat=new T.MeshStandardMaterial({map:getRoadSignTex(),roughness:.74,metalness:.04,name:'escarpment-road-sign'})
 disposables.push(signMat)

 const wood=[],paint=[],metal=[],brass=[],stone=[]
 const addBox=(arr,w,h,d,x,y,z,col,ry=0)=>{
  const g=new T.BoxGeometry(w,h,d)
  if(ry)g.rotateY(ry)
  g.translate(x,y+h*.5,z)
  addPart(arr,g,col)
 }
 const addCyl=(arr,rt,rb,h,x,y,z,col,segs=12)=>{
  const g=new T.CylinderGeometry(rt,rb,h,segs)
  g.translate(x,y,z)
  addPart(arr,g,col)
 }

 // --- A. Pale Shield Granite Escarpment Outcrops & Boulders (wildRocks rockMaterial, unstretched proportions!) ---
 const outcrops=[
  // [x, z, radius, rotY, shapeIdx] - near-isotropic proportions (no stretched flat blobs!)
  [-7.4, 9.6, 1.55, .35, 0],
  [-5.2,11.2, 1.15, .18, 1],
  [ 5.8, 8.8, 1.65,-.28, 2],
  [ 8.9, 6.4, 1.35,-.45, 0],
  [ 8.4,-5.4, 1.50, .52, 1],
  [-4.4,-6.4, 1.35,-.22, 2],
  [ 4.6,-6.8, 1.25, .14, 0],
  [-11.8,5.2, 1.35, .42, 1],
  [-4.0,18.0, 0.95, .22, 2],
  [ 3.8,15.8, 1.10,-.31, 0],
  [ 4.4,21.4, 1.15, .12, 1]
 ]
 const graniteBuckets=[[],[],[]]
 for(let i=0;i<outcrops.length;i++){
  const [rx,rz,rad,rot,bi]=outcrops[i]
  const ry=gnd(rx,rz)
  // Seat bedrock boulders naturally into the ground with gentle 1.15:0.85:1.05 proportions (never flattened!)
  graniteBuckets[bi].push({
   x:rx,y:ry+rad*.14,z:rz,
   sx:rad*(1.05+hash2(i,2)*.18),
   sy:rad*(.76+hash2(i,3)*.18),
   sz:rad*(.95+hash2(i,4)*.18),
   ry:rot,rx:(hash2(i,9)-.5)*.08,rz:(hash2(i,10)-.5)*.08
  })
 }
 // Mix sharp-chipped Shield granite blocks (block(seed,true)) & weathered granite boulders (weathered)
 const rockDefs=[
  {key:'blk-613',make:()=>block(613,true,12)},
  {key:'wth-631',make:()=>weathered(631,false,3)},
  {key:'blk-647',make:()=>block(647,true,10)}
 ]
 for(let bi=0;bi<graniteBuckets.length;bi++){
  const list=graniteBuckets[bi]
  if(!list.length)continue
  let rGeo=_rockGeos.get(rockDefs[bi].key)
  if(!rGeo){rGeo=rockDefs[bi].make();rGeo.userData.shared=true;_rockGeos.set(rockDefs[bi].key,rGeo)}
  const im=new T.InstancedMesh(rGeo,stoneMat,list.length)
  im.castShadow=im.receiveShadow=true
  const m4=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler(),pv=new T.Vector3(),sv=new T.Vector3()
  for(let k=0;k<list.length;k++){
   const o=list[k]
   pv.set(o.x,o.y,o.z);e.set(o.rx,o.ry,o.rz);q.setFromEuler(e);sv.set(o.sx,o.sy,o.sz)
   m4.compose(pv,q,sv);im.setMatrixAt(k,m4)
  }
  im.instanceMatrix.needsUpdate=true
  host.add(im);disposables.push(im)
 }

 // --- B. Tall Whitewashed Maritime Semaphore Signpost (distinct from 2-post charcoal boards!) ---
 const sx=-3.4,sz=23.2,sy=gnd(sx,sz)
 addBox(stone,.76,.56,.76,sx,sy-.22,sz,0xeee9e0)
 addCyl(paint,.11,.14,4.25,sx,sy+2.05,sz,0xf2ede0,10) // whitewashed maritime mast
 addBox(paint,.28,.12,.28,sx,sy+4.18,sz,0xa8281e) // crimson masthead cap
 addCyl(brass,.05,.09,.36,sx,sy+4.44,sz,0xcfa442,10) // brass finial spire
 // Twin angled red-and-white maritime semaphore blades mounted high on the mast!
 {
  const b1=new T.BoxGeometry(1.45,.22,.05);b1.rotateZ(.46);b1.translate(sx+.56,sy+3.65,sz+.14);addPart(paint,b1,0xa8281e)
  const b2=new T.BoxGeometry(1.45,.22,.05);b2.rotateZ(-.46);b2.translate(sx-.56,sy+3.35,sz+.14);addPart(paint,b2,0xf4eee0)
 }
 // Horizontal iron cross-arm suspending the crisp white-and-crimson maritime board
 addBox(metal,2.68,.08,.08,sx+1.15,sy+2.68,sz,0x252b32)
 addBox(paint,2.48,1.24,.10,sx+1.22,sy+1.34,sz,0x223b54)
 const signGeo=new T.PlaneGeometry(2.38,1.14)
 const sFront=new T.Mesh(signGeo,signMat)
 sFront.position.set(sx+1.22,sy+1.96,sz+.06)
 const sBack=new T.Mesh(signGeo,signMat)
 sBack.position.set(sx+1.22,sy+1.96,sz-.06);sBack.rotation.y=PI
 host.add(sFront,sBack);disposables.push(signGeo)

 // --- C. Ground-Level Comedic Tripod Chalkboard: CONFIRMED SIGNAL REPLIES (1927) at (-2.6, 11.2) ---
 const replyMat=new T.MeshStandardMaterial({map:getReplyBoardTex(),roughness:.76,metalness:.02,name:'escarpment-reply-board'})
 const pieSignMat=new T.MeshStandardMaterial({map:getPieTargetTex(),roughness:.74,metalness:.02,name:'escarpment-pie-sign'})
 const tinMat=new T.MeshStandardMaterial({color:0xe8eef4,metalness:.92,roughness:.14,emissive:0xffde88,emissiveIntensity:.08,name:'escarpment-pie-tin'})
 const pieBeamMat=new T.MeshBasicMaterial({map:getBeamTex(),transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,opacity:0,name:'escarpment-pie-beam'})
 disposables.push(replyMat,pieSignMat,tinMat,pieBeamMat)
 {
  const rx=-2.6,rz=11.2,ry=gnd(rx,rz)
  // Three-legged cedar easel tripod facing +Z toward arriving travellers!
  const l1=beamGeo([rx-.82,ry-.08,rz-.06],[rx-.46,ry+2.16,rz-.22],.055,.055,5,{square:true})
  const l2=beamGeo([rx+.82,ry-.08,rz-.06],[rx+.46,ry+2.16,rz-.22],.055,.055,5,{square:true})
  const l3=beamGeo([rx,ry-.08,rz-1.14],[rx,ry+2.16,rz-.24],.055,.055,5,{square:true})
  if(l1)addPart(wood,l1,0x664b32);if(l2)addPart(wood,l2,0x664b32);if(l3)addPart(wood,l3,0x58402a)
  addBox(wood,2.14,1.34,.09,rx,ry+.88,rz+.06,0x493524,.12)
  const rGeo=new T.PlaneGeometry(2.02,1.24)
  const rnx=sin(.12)*.052,rnz=cos(.12)*.052
  const rF=new T.Mesh(rGeo,replyMat);rF.position.set(rx+rnx,ry+1.55,rz+.06+rnz);rF.rotation.y=.12
  const rB=new T.Mesh(rGeo,replyMat);rB.position.set(rx-rnx,ry+1.55,rz+.06-rnz);rB.rotation.y=PI+.12
  host.add(rF,rB);disposables.push(rGeo)
 }

 // --- D. Ground-Level Practice Brass Mirror Tripod (2.4, 11.2) -> Tin Pie-Pan Target Post (6.6, 13.4)! ---
 const mx=2.4,mz=11.2,my=gnd(mx,mz)
 const tx=6.6,tz=13.4,ty=gnd(tx,tz)
 const aimYaw=Math.atan2(tx-mx,tz-mz)
 const aimDist=Math.hypot(tx-mx,tz-mz)
 // Turned cedar tripod legs + naval-brass practice mirror yoke
 for(let k=0;k<3;k++){
  const a=k*(PI*2/3)+.4
  const leg=beamGeo([mx+cos(a)*.48,my-.08,mz+sin(a)*.48],[mx,my+1.26,mz],.038,.038,6)
  if(leg)addPart(wood,leg,0x6b4e34)
 }
 addCyl(brass,.12,.14,.10,mx,my+1.30,mz,0xc49c42,14)
 addBox(brass,.34,.04,.05,mx,my+1.36,mz,0xc49c42,aimYaw)
 addCyl(brass,.16,.16,.05,mx,my+1.54,mz,0xd4ab4a,18)
 const pracMir=new T.Mesh(new T.CircleGeometry(.14,18),tinMat)
 pracMir.position.set(mx+sin(aimYaw)*.04,my+1.54,mz+cos(aimYaw)*.04);pracMir.rotation.y=aimYaw
 host.add(pracMir);disposables.push(pracMir.geometry)
 // Target whitewashed post holding a shiny tin pie-pan nailed right through the center!
 addBox(paint,.15,2.25,.15,tx,ty-.12,tz,0xf2ede0)
 addBox(paint,1.28,.54,.07,tx,ty+.62,tz,0x223b54,aimYaw+PI)
 const psGeo=new T.PlaneGeometry(1.18,.46)
 const psF=new T.Mesh(psGeo,pieSignMat)
 psF.position.set(tx-sin(aimYaw)*.046,ty+.89,tz-cos(aimYaw)*.046);psF.rotation.y=aimYaw+PI
 const psB=new T.Mesh(psGeo,pieSignMat)
 psB.position.set(tx+sin(aimYaw)*.046,ty+.89,tz+cos(aimYaw)*.046);psB.rotation.y=aimYaw
 host.add(psF,psB);disposables.push(psGeo)
 const pieGrp=new T.Group()
 pieGrp.position.set(tx-sin(aimYaw)*.12,ty+1.62,tz-cos(aimYaw)*.12)
 pieGrp.rotation.y=aimYaw+PI
 host.add(pieGrp)
 const piePanGeo=new T.CylinderGeometry(.24,.19,.055,20)
 piePanGeo.rotateX(PI/2)
 const piePanM=new T.Mesh(piePanGeo,tinMat)
 piePanM.castShadow=true
 pieGrp.add(piePanM);disposables.push(piePanGeo)
 // Short golden practice sunbeam spanning from the brass tripod mirror right onto the tin pie pan!
 const pbGrp=new T.Group()
 pbGrp.position.set(mx,my+1.54,mz)
 pbGrp.rotation.y=aimYaw
 host.add(pbGrp)
 const pbGeo=new T.PlaneGeometry(.75,aimDist)
 pbGeo.rotateX(PI/2);pbGeo.translate(0,0,aimDist*.5)
 const pbM1=new T.Mesh(pbGeo,pieBeamMat)
 const pbM2=new T.Mesh(pbGeo,pieBeamMat);pbM2.rotation.z=PI/2
 pbGrp.add(pbM1,pbM2);disposables.push(pbGeo)

 // --- E. Ground-Level Naval-Brass Relay Bell Hood & Counterweight Pulley Post (x = +3.2, z = +4.2) ---
 const bx=3.2,bz=4.2,by=gnd(bx,bz)
 addBox(wood,.14,2.35,.14,bx,by-.15,bz,0x624a33)
 addBox(wood,.68,.09,.12,bx+.26,by+2.10,bz,0x74583c)
 addBox(wood,.86,.08,.56,bx+.22,by+2.28,bz,0x544234)
 addCyl(brass,.15,.22,.28,bx+.46,by+1.90,bz,0xc49c42,18) // gleaming naval-brass relay bell
 addCyl(metal,.16,.16,.04,bx+.46,by+2.05,bz,0x2a3038,14) // dark wrought-iron bell yoke
 addCyl(metal,.02,.02,1.15,bx+.46,by+1.25,bz,0x8a7554,6)

 // --- F. Signal-Flag Rack & Oil-Can Crate beside Optics Booth (x = -5.2, z = +1.4) ---
 const fx=-5.2,fz=1.4,fy=gnd(fx,fz)
 for(const dx of [-.95,.95])addBox(wood,.09,1.55,.09,fx+dx,fy-.08,fz,0x674e36,.32)
 addBox(wood,2.15,.08,.08,fx,fy+1.40,fz,0x7a5c3d,.32)
 const flagCols=[0xb43225,0xebe3d2,0x2f5a84]
 for(let k=0;k<3;k++){
  const ox=(k-1)*.62
  addBox(paint,.48,.78,.05,fx+ox*.95,fy+.62,fz-ox*.30,flagCols[k],.32)
 }
 addBox(wood,.72,.44,.46,fx-.32,fy,fz+.42,0x74573b,.32)
 addCyl(brass,.10,.12,.30,fx+.38,fy+.15,fz+.32,0xc49b40,14)
 addCyl(brass,.09,.11,.26,fx+.62,fy+.13,fz+.26,0xa88130,14)

 // Live practice mirror beam & rattling pie-pan animation!
 let lastPie=-1,pieStart=-99
 chainTurn(kit,({g,state})=>{
  const t=g?.w?.time||0
  const sState=state?.state||{}
  const val=Number(sState['escarpment-signal-tower.piepan']||0)
  if(val!==lastPie){if(lastPie>=0)pieStart=t;lastPie=val}
  const forceDemo=!!sState['escarpment-signal-tower.demo-flash']
  const age=forceDemo?1.2:(t-pieStart)
  const active=forceDemo||(age>=0&&age<3.6)
  const pulse=forceDemo?1:(active?max(0,sin(age*8.2)*.5+.5)*(1-age/3.6):0)
  pieBeamMat.opacity=active?.78*pulse:0
  tinMat.emissiveIntensity=active?.08+1.65*pulse:.08
  pieGrp.rotation.x=active?sin(t*22)*.24*(1-age/3.6):0
 })

 const woodGeo=mergeParts(wood),paintGeo=mergeParts(paint),metalGeo=mergeParts(metal),brassGeo=mergeParts(brass),stoneGeo=mergeParts(stone)
 disposables.push(woodGeo,paintGeo,metalGeo,brassGeo,stoneGeo)
 const wM=new T.Mesh(woodGeo,timberMat),pM=new T.Mesh(paintGeo,paintMat),mM=new T.Mesh(metalGeo,metalMat),bM=new T.Mesh(brassGeo,brassMat),sM=new T.Mesh(stoneGeo,graniteMasonry({vertexColors:true}))
 wM.castShadow=wM.receiveShadow=pM.castShadow=pM.receiveShadow=mM.castShadow=bM.castShadow=sM.castShadow=sM.receiveShadow=true
 host.add(wM,pM,mM,bM,sM)

 onKitClose(kit,()=>{
  host.removeFromParent()
  for(const d of disposables)d.dispose()
 })
}

// 3. Bespoke Walkable Hip-Roofed Signalman's Optics & Bunting Booth (custom:'escarpment-signal-shack'):
//    Replaces the generic stock bed/table/rug hut with an unmistakably maritime hip-roofed watch shack:
//    - Hipped cedar-shingle roof topped with a white cupola & red weather pennant (totally distinct from gable boxes!)
//    - Whitewashed plank walls with maritime navy-blue trim & open south lookout shutters
//    - Overhead ceiling bunting of colorful signal flags, brass Fresnel lens bench with spare ruby/emerald lenses,
//      cedar signal case, framed LAKE NIPISSING SIGNAL CODE chart, brass spyglass on tripod & ship-galley stove!
export function escarpmentSignalShack(kit,bldg,y){
 const sp=buildingSpec(bldg)
 const W=sp.w,D=sp.d,H=sp.h,dw=sp.door||1.22
 const hw=W*.5,hd=D*.5,flY=.10,dh=min(2.12,H-.24)

 const host=new T.Group()
 host.name='Signalman Optics & Bunting Booth'
 host.position.set(bldg.x,y,bldg.z)
 host.rotation.y=bldg.a||0
 kit.root.add(host)

 const disposables=[]
 const timberMat=sharedTimberMaterial()
 const paintMat=sharedPaintedWoodMaterial()
 const metalMat=sharedMetalMaterial()
 const brassMat=getNavalBrassMat()
 const stoneMat=sharedEscarpmentStone()
 const {wall:inWallMat,floor:inFloorMat}=getShackInteriorMats()

 const chartMat=new T.MeshStandardMaterial({map:getSignalChartTex(),roughness:.76,metalness:.02,name:'shack-signal-chart'})
 const glassMat=new T.MeshStandardMaterial({color:0xd8eaf4,roughness:.14,metalness:.14,transparent:true,opacity:.26,side:T.DoubleSide,name:'shack-glass'})
 const rubyMat=new T.MeshStandardMaterial({color:0xd62820,emissive:0xff3020,emissiveIntensity:.72,roughness:.16,name:'shack-ruby-lens'})
 const emerMat=new T.MeshStandardMaterial({color:0x22a854,emissive:0x28cc64,emissiveIntensity:.68,roughness:.16,name:'shack-emer-lens'})
 const lampMat=new T.MeshStandardMaterial({color:0xfff0c4,emissive:0xffc658,emissiveIntensity:1.1,roughness:.18,name:'shack-lamp'})
 const fireMat=new T.MeshStandardMaterial({color:0xff7420,emissive:0xff4c10,emissiveIntensity:1.8,roughness:.4,name:'shack-galley-fire'})
 disposables.push(chartMat,glassMat,rubyMat,emerMat,lampMat,fireMat)

 const wood=[],paint=[],inWall=[],inFloor=[],metal=[],brass=[],stone=[]
 const addBox=(arr,w,h,d,x,yy,z,col,ry=0,rx=0,rz=0)=>{
  const g=new T.BoxGeometry(w,h,d)
  if(rx)g.rotateX(rx);if(rz)g.rotateZ(rz);if(ry)g.rotateY(ry)
  g.translate(x,yy+h*.5,z)
  addPart(arr,g,col)
 }
 const addCyl=(arr,rt,rb,h,x,yy,z,col,segs=12,rx=0,rz=0)=>{
  const g=new T.CylinderGeometry(rt,rb,h,segs)
  if(rx)g.rotateX(rx);if(rz)g.rotateZ(rz)
  g.translate(x,yy,z)
  addPart(arr,g,col)
 }
 const addBatch=(arr,mat,cast=true,recv=true)=>{
  if(!arr.length)return
  const g=mergeParts(arr);disposables.push(g)
  const m=new T.Mesh(g,mat);m.castShadow=cast;m.receiveShadow=recv
  host.add(m)
 }

 // --- A. Pale Shield Granite Plinth (top cleanly at +0.02, zero Z-fighting!) & Bare Plank Floor ---
 addBox(stone,W+.30,1.12,D+.30,0,-1.10,0,0xeee8df)
 addBox(stone,dw+.52,.44,.52,0,-.34,hd+.26,0xece5db)
 addBox(inFloor,W-.22,.08,D-.22,0,.02,0,0xffffff)

 // --- B. Whitewashed Exterior Walls with Maritime Navy-Blue Trim & Wide Lookout Windows ---
 const extCol=0xece5d4,trimCol=0x26435e,shutterCol=0xa42b20
 // Back wall (-z)
 addBox(paint,W,H,.10,0,flY,-hd+.05,extCol)
 addBox(inWall,W-.22,H-.06,.08,0,flY,-hd+.13,0xffffff)
 // Left (-x) and Right (+x) walls with wide open lookout windows & red maritime shutters!
 for(const sx of [-1,1]){
  const wx=sx*(hw-.05),ix=sx*(hw-.13),wW=1.24,wY0=.96,wY1=2.04
  addBox(paint,.10,H,hd-wW*.5,wx,flY,-(wW*.5+(hd-wW*.5)*.5),extCol)
  addBox(paint,.10,H,hd-wW*.5,wx,flY, (wW*.5+(hd-wW*.5)*.5),extCol)
  addBox(paint,.10,wY0-flY,wW,wx,flY,0,extCol)
  addBox(paint,.10,H-(wY1-flY),wW,wx,wY1,0,extCol)
  addBox(inWall,.08,H-.06,hd-wW*.5-.10,ix,flY,-(wW*.5+(hd-wW*.5-.10)*.5),0xffffff)
  addBox(inWall,.08,H-.06,hd-wW*.5-.10,ix,flY, (wW*.5+(hd-wW*.5-.10)*.5),0xffffff)
  addBox(inWall,.08,wY0-flY,wW,ix,flY,0,0xffffff)
  addBox(inWall,.08,H-.06-(wY1-flY),wW,ix,wY1,0,0xffffff)
  addBox(paint,.20,.08,wW+.18,wx,wY0-.04,0,trimCol)
  addBox(paint,.20,.08,wW+.18,wx,wY1,0,trimCol)
  // Pinned-open crimson exterior shutters flanking each lookout window!
  for(const sz of [-1,1]){
   addBox(paint,.06,wY1-wY0,.46,wx+sx*.07,wY0,sz*(wW*.5+.24),shutterCol)
  }
  const gp=new T.Mesh(new T.PlaneGeometry(wW,wY1-wY0),glassMat)
  gp.position.set(wx,(wY0+wY1)*.5,0);gp.rotation.y=PI/2
  host.add(gp);disposables.push(gp.geometry)
 }
 // Front wall (+z) with doorway & flanking narrow signal-watch panes
 const pierW=(W-dw)*.5,fWinW=.82,fWinY0=.98,fWinY1=2.02
 for(const sx of [-1,1]){
  const wCx=sx*(dw*.5+pierW*.5)
  addBox(paint,pierW,fWinY0-flY,.10,wCx,flY,hd-.05,extCol)
  addBox(paint,pierW,H-(fWinY1-flY),.10,wCx,fWinY1,hd-.05,extCol)
  addBox(inWall,pierW-.08,fWinY0-flY,.08,wCx,flY,hd-.13,0xffffff)
  addBox(inWall,pierW-.08,H-.06-(fWinY1-flY),.08,wCx,fWinY1,hd-.13,0xffffff)
  const sideW=(pierW-fWinW)*.5
  for(const ox of [-1,1]){
   const px=wCx+ox*(fWinW*.5+sideW*.5)
   addBox(paint,sideW,fWinY1-fWinY0,.10,px,fWinY0,hd-.05,extCol)
   addBox(inWall,sideW,fWinY1-fWinY0,.08,px,fWinY0,hd-.13,0xffffff)
  }
  addBox(paint,fWinW+.16,.07,.20,wCx,fWinY0-.04,hd-.07,trimCol)
  addBox(paint,fWinW+.16,.07,.20,wCx,fWinY1,hd-.07,trimCol)
  const fg=new T.Mesh(new T.PlaneGeometry(fWinW,fWinY1-fWinY0),glassMat)
  fg.position.set(wCx,(fWinY0+fWinY1)*.5,hd-.07)
  host.add(fg);disposables.push(fg.geometry)
 }
 addBox(paint,dw+.24,H-dh,.10,0,flY+dh,hd-.05,extCol)
 addBox(inWall,dw+.16,H-dh-.06,.08,0,flY+dh,hd-.13,0xffffff)
 for(const sx of [-1,1])addBox(paint,.11,dh,.22,sx*(dw*.5+.05),flY,hd-.07,trimCol)
 addBox(paint,dw+.26,.11,.22,0,flY+dh,hd-.07,trimCol)
 for(const sx of [-1,1])for(const sz of [-1,1]){
  addBox(paint,.18,H+.06,.18,sx*(hw+.01),flY,sz*(hd+.01),trimCol)
 }

 // Swinging maritime navy-blue door wired cleanly into kit.doors
 {
  const m=kit.b.at(bldg.x,y,bldg.z,bldg.a||0)
  const lw=dw-.04,pt=m.point(-dw*.5+.02,flY,hd)
  const pivot=kit.part(p=>{
   for(let i=0;i<5;i++)p.box('oak',0x26435e,(i+.5)*lw/5,0,0,lw/5-.012,dh-.04,.055,.86+.08*(i%2))
   for(const hy of [.30,dh-.34])p.box('oak',0x252b32,lw*.32,hy,.035,lw*.56,.05,.015,.45)
   p.box('oak',0xcda242,lw-.14,dh*.46,.045,.04,.10,.06,.95)
  },pt[0],pt[1],pt[2],bldg.a||0)
  pivot.userData.moves=true
  kit.doors.push({pivot,x:pt[0],z:pt[2],baseA:bldg.a||0,dir:1,open:0,buildingId:bldg.id})
 }

 // --- C. DISTINCT HIPPED CEDAR-SHINGLE ROOF + WHITE LANTERN CUPOLA & RED PENNANT! ---
 // Completely different silhouette from our three gable-roofed sheds/offices!
 addBox(paint,W+.86,.14,D+.86,0,flY+H-.04,0,trimCol) // wide overhanging maritime eaves
 const hipRoof=new T.ConeGeometry(Math.hypot(hw+.52,hd+.52),1.75,4)
 hipRoof.rotateY(PI/4);hipRoof.translate(0,flY+H+.96,0)
 addPart(wood,hipRoof,0x5a483a)
 // Square white wooden observation cupola crowning the hip peak + brass finial & red wind pennant!
 const cupY=flY+H+1.62
 addBox(paint,1.18,.78,1.18,0,cupY,0,extCol)
 addBox(paint,1.34,.09,1.34,0,cupY+.76,0,trimCol)
 const cupRoof=new T.ConeGeometry(.96,.52,4)
 cupRoof.rotateY(PI/4);cupRoof.translate(0,cupY+1.10,0)
 addPart(paint,cupRoof,trimCol)
 addCyl(brass,.03,.06,.55,0,cupY+1.58,0,0xcfa442,10)
 addBox(paint,.72,.26,.03,.38,cupY+1.62,0,0xb82c20) // bright red weather pennant atop the cupola!
 // Interior tie-beams + colorful triangular maritime signal-flag bunting strung diagonally overhead!
 for(const tz of [-1.2,0,1.2])addBox(wood,W-.30,.10,.10,0,flY+H-.08,tz,0x5c452f)
 const buntCols=[0xb82c20,0xf2ead6,0x24568a,0xe6b432]
 for(let i=0;i<10;i++){
  const u=(i+.5)/10,bx=-hw+.45+u*(W-.90),bz=-hd+.45+u*(D-.90)
  const sag=sin(u*PI)*.22
  const flagG=new T.ConeGeometry(.14,.28,3)
  flagG.rotateZ(PI);flagG.translate(bx,flY+H-.24-sag,bz)
  addPart(paint,flagG,buntCols[i%buntCols.length])
 }

 // --- D. SIGNALMAN'S FRESNEL LENS WORKBENCH, CEDAR SIGNAL CASE, CODE CHART & SPYGLASS TRIPOD! ---
 // Central-back optics workbench aligned cleanly with the 'heliograph-case' find at world (-9.2, -2.0)!
 const tbX=-.14,tbZ=-.68,tbH=.68
 addBox(wood,1.88,.08,.86,tbX,flY+tbH-.08,tbZ,0x7c5a3a)
 for(const lx of [-.82,.82])for(const lz of [-.34,.34])addBox(wood,.09,tbH-.08,.09,tbX+lx,flY,tbZ+lz,0x583f28)
 // Felt-lined cedar signal case right at (-0.17, -0.36) matching 'heliograph-case' find!
 addBox(wood,.56,.18,.38,tbX-.04,flY+tbH,tbZ+.24,0x8b4a2b,.08)
 addBox(brass,.58,.03,.40,tbX-.04,flY+tbH+.16,tbZ+.24,0xcda344,.08)
 // Spare gleaming ruby & emerald Fresnel semaphore lenses resting on brass cradles on the bench!
 const rubM=new T.Mesh(new T.CylinderGeometry(.13,.13,.09,16),rubyMat)
 rubM.position.set(tbX+.48,flY+tbH+.10,tbZ-.08);rubM.rotation.x=PI/2
 const emM=new T.Mesh(new T.CylinderGeometry(.13,.13,.09,16),emerMat)
 emM.position.set(tbX+.48,flY+tbH+.10,tbZ+.16);emM.rotation.x=PI/2
 host.add(rubM,emM);disposables.push(rubM.geometry,emM.geometry)
 // Brass heliograph calibration mirror & oil flasks on bench
 addCyl(brass,.09,.10,.24,tbX-.62,flY+tbH+.12,tbZ-.12,0xcda242,12)
 addCyl(brass,.07,.08,.18,tbX-.42,flY+tbH+.09,tbZ-.18,0xb88e34,12)

 // Framed LAKE NIPISSING SIGNAL CODE chart on the back wall (-z)!
 addBox(wood,1.98,1.24,.05,0,flY+1.12,-hd+.20,0x26435e)
 const chM=new T.Mesh(new T.PlaneGeometry(1.88,1.14),chartMat)
 chM.position.set(0,flY+1.74,-hd+.235)
 host.add(chM);disposables.push(chM.geometry)

 // Naval-Brass Harbour Spyglass on a Turned Tripod standing by the right lookout window!
 const spX=hw-.86,spZ=.08
 for(let k=0;k<3;k++){
  const a=k*(PI*2/3)
  const lg=beamGeo([spX+cos(a)*.36,flY,spZ+sin(a)*.36],[spX,flY+1.26,spZ],.03,.03,6)
  if(lg)addPart(wood,lg,0x64482e)
 }
 addCyl(brass,.07,.08,.09,spX,flY+1.30,spZ,0xcda444,12)
 addCyl(brass,.055,.042,.92,spX+.18,flY+1.38,spZ,0xd4ab4a,14,0,PI/2) // brass spyglass barrel aimed east/south!

 // Compact Cast-Iron Ship-Galley Stove in back-left (-x, -z) corner + smoking stovepipe!
 const stX=-hw+.72,stZ=-hd+.72
 addBox(stone,.96,.08,.96,stX,flY,stZ,0xe6dfd6)
 addBox(metal,.58,.68,.54,stX,flY+.08,stZ,0x242930)
 const fm=new T.Mesh(new T.BoxGeometry(.18,.14,.05),fireMat)
 fm.position.set(stX+.30,flY+.40,stZ+.10);fm.rotation.y=PI/2
 host.add(fm);disposables.push(fm.geometry)
 addCyl(brass,.11,.13,.16,stX+.06,flY+.84,stZ-.06,0xc89e40,12) // copper tea kettle on galley stove
 const pipeTop=flY+H+2.10
 addCyl(metal,.085,.09,pipeTop-(flY+.76),stX,(pipeTop+flY+.76)*.5,stZ,0x1f242a,10)
 addCyl(metal,.18,.09,.12,stX,pipeTop+.06,stZ,0x1a1e24,10)
 const ca=cos(bldg.a||0),sa=sin(bldg.a||0)
 kit.chimneys.push({buildingId:bldg.id,always:true,x:bldg.x+ca*stX+sa*stZ,y:y+pipeTop+.18,z:bldg.z-sa*stX+ca*stZ,r:.32})

 // Warm hanging brass maritime gimbal lantern + interior light
 addCyl(metal,.012,.012,.34,0,flY+H-.17,.22,0x262c34,6)
 addCyl(brass,.22,.08,.12,0,flY+H-.36,.22,0xcda344,12)
 const gl=new T.Mesh(new T.SphereGeometry(.095,12,10),lampMat)
 gl.position.set(0,flY+H-.46,.22);host.add(gl);disposables.push(gl.geometry)
 const lm=kit.b.at(bldg.x,y,bldg.z,bldg.a||0)
 const lp=lm.point(0,flY+H-.86,-.10)
 kit.lights.push({x:lp[0],y:lp[1],z:lp[2],colour:0xffc876,power:9.5,on:()=>1})

 addBatch(wood,timberMat,true,true)
 addBatch(paint,paintMat,true,true)
 addBatch(inWall,inWallMat,false,true)
 addBatch(inFloor,inFloorMat,false,true)
 addBatch(metal,metalMat,true,true)
 addBatch(brass,brassMat,true,false)
 addBatch(stone,graniteMasonry({vertexColors:true}),true,true)

 onKitClose(kit,()=>{
  host.removeFromParent()
  for(const d of disposables)d.dispose()
 })
}
