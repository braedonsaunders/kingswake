// Escarpment Signal Tower (Landmark #5, Hwy 17 ridge NE of Corvenne, 2-player / solo with signalman):
// Pure WebGPU-safe PBR + CanvasTexture + shared Shield granite (bankStone), zero GLSL.
// 1. escarpmentTower (custom building on type:'lookout', h:6.2):
//    - Four grey-pink Shield granite piers anchored deep into the real 1 m survey escarpment slope
//    - Two-storey canted heavy timber frame (0..6.2 m) with X-bracing, iron tie-plates, central
//      semaphore counterweight shaft, and accessible exterior dog-leg wooden staircase with landing
//    - Walkable 5.0 x 5.0 m upper signal gallery (y = 6.2 m) with safety rails, red-painted Watch-Hood
//      shelter, smoking black cast-iron stovepipe chimney, and warm hanging brass lantern
//    - Central engraved Brass Azimuth Sight-Table with real compass bearings to Lake Nipissing landmarks
//      (White Stair & Manitou 239 deg, Bellsound & Callander Bay 152 deg, Pinefast 201 deg, La Vase 124 deg,
//      Corvenne Harbour 245 deg), plus a rotating brass alidade & Venetian-shutter heliograph mirror
//    - Twin cast-iron deck levers (Aim / Semaphore & Flash Mirror) linked up to a 15.2 m whitewashed
//      timber semaphore mast with twin 3.5 m red-and-white slatted chevron blades, ruby/emerald spectacles,
//      live sunbeam heliograph flash, and distant answering harbour light on the real lake bearing!
// 2. escarpmentYard (custom prop):
//    - Bare Shield granite escarpment brow ledges & boulders, Highway 17 roadside signboard,
//      ground-level brass relay bell hood, and signal-flag drying rack beside the Watch-Hut.
import * as T from 'three'
import {
 addPart,mergeParts,beamGeo,onKitClose,
 sharedTimberMaterial,sharedPaintedWoodMaterial,sharedMetalMaterial
} from './stopArt.js'
import {weathered} from '../wildRocks.js'
import {bankStone} from '../webgpu/landGround.js'
import {snowOn} from '../seasonView.js'

const {PI,sin,cos,abs,max,min}=Math

let _stoneMat=null,_azimuthTex=null,_bladeTex=null,_roadSignTex=null,_winTex=null,_beamTex=null,_answerTex=null
const _rockGeos=new Map()

function hash2(x,y){
 const n=sin(x*127.1+y*311.7)*43758.5453
 return n-Math.floor(n)
}

function sharedEscarpmentStone(){
 if(!_stoneMat){
  _stoneMat=bankStone()
  snowOn(_stoneMat,false,'stone')
  _stoneMat.userData.shared=true
 }
 return _stoneMat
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
 {name:'White Stair & Manitou',deg:239.1,armL:-.58,armR:.42,dist:210,elev:-1.8},
 {name:'Bellsound & Callander Bay',deg:151.7,armL:-.22,armR:-.64,dist:210,elev:-1.6},
 {name:'Pinefast & South Shore',deg:200.6,armL:-.72,armR:-.18,dist:220,elev:-2.0},
 {name:'La Vase Divide & Trout Lake',deg:123.7,armL:.34,armR:-.52,dist:200,elev:-1.2}
]

function bearingToLocalYaw(deg,siteYaw){
 const rad=deg*PI/180
 // World unit vector pointing toward compass bearing deg (0=N => -Z, 90=E => +X)
 const wx=sin(rad),wz=-cos(rad)
 const c=cos(siteYaw||0),s=sin(siteYaw||0)
 // toLocal: lx = c*wx - s*wz, lz = s*wx + c*wz
 const lx=c*wx-s*wz,lz=s*wx+c*wz
 return Math.atan2(lx,lz)
}

// 512x512 Engraved Aged Brass Azimuth Compass-Rose & Real Lake Bearing Table
function getAzimuthTex(){
 if(_azimuthTex)return _azimuthTex
 const S=512,cx=S/2,cy=S/2
 const c=document.createElement('canvas');c.width=S;c.height=S
 const g=c.getContext('2d')
 const grad=g.createRadialGradient(cx,cy,24,cx,cy,S*.5)
 grad.addColorStop(0,'#d8b460')
 grad.addColorStop(0.55,'#bf9642')
 grad.addColorStop(0.88,'#936e2a')
 grad.addColorStop(1,'#5c4318')
 g.fillStyle=grad;g.fillRect(0,0,S,S)
 // Subtle brushed brass circular sheen
 g.strokeStyle='rgba(255,240,190,0.12)';g.lineWidth=1
 for(let r=28;r<244;r+=5){g.beginPath();g.arc(cx,cy,r,0,PI*2);g.stroke()}
 // Outer engraved degree ring & compass ticks
 g.strokeStyle='#2d200d';g.lineWidth=4
 g.beginPath();g.arc(cx,cy,232,0,PI*2);g.stroke()
 g.lineWidth=2
 g.beginPath();g.arc(cx,cy,208,0,PI*2);g.stroke()
 g.beginPath();g.arc(cx,cy,140,0,PI*2);g.stroke()
 for(let deg=0;deg<360;deg+=5){
  const a=(deg-90)*PI/180,major=deg%30===0,mid=deg%10===0
  const r0=major?198:mid?210:218
  g.lineWidth=major?3:mid?1.8:1
  g.beginPath()
  g.moveTo(cx+cos(a)*r0,cy+sin(a)*r0)
  g.lineTo(cx+cos(a)*231,cy+sin(a)*231)
  g.stroke()
 }
 // Engraved 8-point compass star in center
 g.fillStyle='#3b2a11'
 for(let i=0;i<8;i++){
  const a=i*(PI/4),len=i%2===0?92:56
  g.beginPath()
  g.moveTo(cx,cy)
  g.lineTo(cx+cos(a-.18)*22,cy+sin(a-.18)*22)
  g.lineTo(cx+cos(a)*len,cy+sin(a)*len)
  g.lineTo(cx+cos(a+.18)*22,cy+sin(a+.18)*22)
  g.closePath();g.fill()
 }
 // Engraved station sightlines & labels at their real compass bearings
 const labels=[
  ['WHITE STAIR 239°',239.1],
  ['BELLSOUND 152°',151.7],
  ['PINEFAST 201°',200.6],
  ['LA VASE 124°',123.7],
  ['CORVENNE 245°',245.3]
 ]
 g.font='bold 14px Georgia, serif';g.textAlign='center';g.textBaseline='middle'
 for(const [txt,deg] of labels){
  const a=(deg-90)*PI/180
  g.strokeStyle='rgba(55,34,10,0.65)';g.lineWidth=2
  g.beginPath();g.moveTo(cx+cos(a)*46,cy+sin(a)*46);g.lineTo(cx+cos(a)*204,cy+sin(a)*204);g.stroke()
  g.save();g.translate(cx+cos(a)*168,cy+sin(a)*168);g.rotate(a+PI/2)
  g.fillStyle='#241708';g.fillText(txt,0,0)
  g.restore()
 }
 // Cardinal letters
 g.font='bold 24px Georgia, serif';g.fillStyle='#241708'
 for(const [ch,deg] of [['N',0],['E',90],['S',180],['W',270]]){
  const a=(deg-90)*PI/180
  g.fillText(ch,cx+cos(a)*114,cy+sin(a)*114)
 }
 _azimuthTex=new T.CanvasTexture(c)
 _azimuthTex.colorSpace=T.SRGBColorSpace
 return _azimuthTex
}

// Red-and-white chevron slatted railway/harbour semaphore blade texture
function getBladeTex(){
 if(_bladeTex)return _bladeTex
 const W=512,H=128
 const c=document.createElement('canvas');c.width=W;c.height=H
 const g=c.getContext('2d')
 g.fillStyle='#a83024';g.fillRect(0,0,W,H)
 // Crisp white railway semaphore stripe near outer tip
 g.fillStyle='#ece4d2'
 g.fillRect(W*.66,0,W*.15,H)
 // Subtle horizontal plank-slat shadow lines & weathered grain
 for(let y=0;y<H;y+=24){
  g.fillStyle='rgba(28,16,12,0.18)';g.fillRect(0,y,W,2)
 }
 for(let i=0;i<220;i++){
  const x=hash2(i,1)*W,y=hash2(i,2)*H
  g.fillStyle=hash2(i,3)>.5?'rgba(255,244,226,0.08)':'rgba(40,18,12,0.10)'
  g.fillRect(x,y,14+hash2(i,4)*46,3)
 }
 // Dark weathered iron edge border
 g.strokeStyle='rgba(36,24,18,0.45)';g.lineWidth=6
 g.strokeRect(3,3,W-6,H-6)
 _bladeTex=new T.CanvasTexture(c)
 _bladeTex.colorSpace=T.SRGBColorSpace
 return _bladeTex
}

// Roadside Highway 17 Escarpment Signal Tower signboard texture
function getRoadSignTex(){
 if(_roadSignTex)return _roadSignTex
 const W=512,H=256
 const c=document.createElement('canvas');c.width=W;c.height=H
 const g=c.getContext('2d')
 g.fillStyle='#2a3338';g.fillRect(0,0,W,H)
 // Cream painted border & corner rivet accents
 g.strokeStyle='#e3d6b8';g.lineWidth=8
 g.strokeRect(12,12,W-24,H-24)
 g.strokeStyle='#a83a2c';g.lineWidth=3
 g.strokeRect(22,22,W-44,H-44)
 g.textAlign='center'
 g.fillStyle='#f4ead0'
 g.font='bold 26px Georgia, serif'
 g.fillText('ESCARPMENT SIGNAL TOWER',W/2,84,W-72)
 g.fillStyle='#e2b458'
 g.font='bold 19px Georgia, serif'
 g.fillText('ELEV. 27 M  ·  HARBOUR HELIOGRAPH',W/2,130,W-72)
 g.fillStyle='#d4cbb8'
 g.font='16px Georgia, serif'
 g.fillText('CLIMB TO AZIMUTH DECK  ·  WORK TWIN LEVERS',W/2,174,W-72)
 g.fillStyle='#b6c2c8'
 g.font='italic 15px Georgia, serif'
 g.fillText('WHITE STAIR 239°  ·  BELLSOUND 152°  ·  PINEFAST 201°',W/2,212,W-72)
 _roadSignTex=new T.CanvasTexture(c)
 _roadSignTex.colorSpace=T.SRGBColorSpace
 return _roadSignTex
}

// Multi-pane 1898 Watch-Hood window glass (cool dark reflective panes, warm interior stove/lamp hints, white muntins)
function getWatchWindowTex(){
 if(_winTex)return _winTex
 const W=512,H=256
 const c=document.createElement('canvas');c.width=W;c.height=H
 const g=c.getContext('2d')
 // Deep reflective slate-blue & warm dark timber watch-room interior gradient
 const grad=g.createLinearGradient(0,0,0,H)
 grad.addColorStop(0,'#2e4152')
 grad.addColorStop(0.45,'#23303a')
 grad.addColorStop(0.78,'#3c3428')
 grad.addColorStop(1,'#4e3c28')
 g.fillStyle=grad;g.fillRect(0,0,W,H)
 // Soft cozy warm lantern pool inside center panes
 const glow=g.createRadialGradient(W*.5,H*.56,12,W*.5,H*.56,155)
 glow.addColorStop(0,'rgba(255,204,112,0.52)')
 glow.addColorStop(0.55,'rgba(232,158,64,0.22)')
 glow.addColorStop(1,'rgba(40,34,26,0)')
 g.fillStyle=glow;g.fillRect(0,0,W,H)
 // Subtle diagonal sky specular reflection streaks across the glass
 g.fillStyle='rgba(204,226,246,0.16)'
 for(let i=0;i<4;i++){
  g.beginPath()
  g.moveTo(24+i*128,0);g.lineTo(66+i*128,0);g.lineTo(18+i*128,H);g.lineTo(-10+i*128,H)
  g.closePath();g.fill()
 }
 // Crisp cream-white wooden sash mullions & horizontal muntin bars (8 panes across 4 bays)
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
  const v=y/(H-1) // 0 at mirror -> 1 at far end
  const halfW=.05+v*.44
  const axial=Math.pow(1-v,1.35)*(1-Math.exp(-v*26))
  for(let x=0;x<W;x++){
   const u=Math.abs((x/(W-1))*2-1) // 0 at center -> 1 at edge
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
 // Four crisp optical flare spikes
 g.strokeStyle='rgba(255,248,200,0.72)';g.lineWidth=4
 g.beginPath();g.moveTo(cx-110,cy);g.lineTo(cx+110,cy);g.moveTo(cx,cy-110);g.lineTo(cx,cy+110);g.stroke()
 _answerTex=new T.CanvasTexture(c)
 _answerTex.colorSpace=T.SRGBColorSpace
 return _answerTex
}

// 1. Custom Climbable Two-Storey Timber Semaphore & Heliograph Tower (type:'lookout', h:6.2)
export function escarpmentTower(kit,bldg,y){
 const host=new T.Group()
 host.name='Escarpment Signal Tower'
 host.position.set(bldg.x,y,bldg.z)
 host.rotation.y=bldg.a||0
 kit.root.add(host)

 const disposables=[]
 const timberMat=sharedTimberMaterial({roughness:.84,name:'escarpment-timber'})
 const paintMat=sharedPaintedWoodMaterial({roughness:.74,name:'escarpment-paint'})
 const metalMat=sharedMetalMaterial({metalness:.74,roughness:.34,name:'escarpment-iron'})
 const brassMat=sharedMetalMaterial({metalness:.88,roughness:.22,name:'escarpment-brass'})
 const stoneMat=sharedEscarpmentStone()
 const azimuthMat=new T.MeshStandardMaterial({map:getAzimuthTex(),roughness:.34,metalness:.68,name:'escarpment-azimuth'})
 const bladeMat=new T.MeshStandardMaterial({map:getBladeTex(),roughness:.68,metalness:.06,name:'escarpment-blade'})
 const glassMat=new T.MeshStandardMaterial({color:0xf4d898,emissive:0xffb852,emissiveIntensity:.55,roughness:.18,metalness:.10,name:'escarpment-glass'})
 const watchWinMat=new T.MeshStandardMaterial({map:getWatchWindowTex(),roughness:.16,metalness:.26,emissive:0x6e4e1c,emissiveIntensity:.16,name:'escarpment-watch-win'})
 const redLensMat=new T.MeshStandardMaterial({color:0xc82620,emissive:0xff3020,emissiveIntensity:.45,roughness:.15,metalness:.1,name:'escarpment-red-lens'})
 const greenLensMat=new T.MeshStandardMaterial({color:0x229848,emissive:0x28c858,emissiveIntensity:.40,roughness:.15,metalness:.1,name:'escarpment-green-lens'})
 const mirrorMat=new T.MeshStandardMaterial({color:0xf6f2e2,metalness:.96,roughness:.08,emissive:0xffe49c,emissiveIntensity:.18,name:'escarpment-mirror'})
 const beamMat=new T.MeshBasicMaterial({map:getBeamTex(),transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,opacity:0,name:'escarpment-beam'})
 const answerMat=new T.MeshBasicMaterial({map:getAnswerTex(),transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,opacity:0,name:'escarpment-answer'})
 disposables.push(azimuthMat,bladeMat,glassMat,watchWinMat,redLensMat,greenLensMat,mirrorMat,beamMat,answerMat)

 const wood=[],paint=[],metal=[],brass=[],stone=[]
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

 const deckY=bldg.h||6.2
 const botR=2.65,topR=2.22

 // --- A. Four Shield Granite Footing Piers & Canted Heavy Timber Bents (0..6.2 m) ---
 const corners=[[-1,-1],[1,-1],[1,1],[-1,1]]
 for(const [sx,sz] of corners){
  const bx=sx*botR,bz=sz*botR,tx=sx*topR,tz=sz*topR
  // Deep-skirted granite footing pier seated solidly into natural ridge slope (-1.6 m..+0.78 m)
  const pier=new T.BoxGeometry(1.02,2.38,1.02)
  pier.translate(bx,-.41,bz)
  addPart(stone,pier,0xc4beb6)
  const cap=new T.BoxGeometry(1.12,.14,1.12)
  cap.translate(bx,.76,bz)
  addPart(stone,cap,0xb5afa8)
  // Cast-iron anchor shoe & bolted tie-straps
  addBox(metal,.44,.32,.44,bx,.78,bz,0x2f353c)
  // Canted heavy square timber corner leg rising to upper deck
  const leg=beamGeo([bx,.82,bz],[tx,deckY-.06,tz],.24,.20,6)
  if(leg)addPart(wood,leg,0x674e36)
  // Mid-height iron splice collar at y = 3.25 m
  const mx=(bx+tx)*.5,mz=(bz+tz)*.5
  addBox(metal,.32,.22,.32,mx,3.14,mz,0x333941)
 }

 // Horizontal girth beams at y = 3.25 m & deck sill beams at y = 6.02 m + diagonal timber X-braces!
 const midR=(botR+topR)*.5
 for(let i=0;i<4;i++){
  const [ax,az]=corners[i],[bx2,bz2]=corners[(i+1)%4]
  const m0=[ax*midR,3.25,az*midR],m1=[bx2*midR,3.25,bz2*midR]
  const t0=[ax*topR,deckY-.18,az*topR],t1=[bx2*topR,deckY-.18,bz2*topR]
  const b0=[ax*botR,.92,az*botR],b1=[bx2*botR,.92,bz2*botR]
  const gMid=beamGeo(m0,m1,.16,.16,6);if(gMid)addPart(wood,gMid,0x72573d)
  const gTop=beamGeo(t0,t1,.20,.20,6);if(gTop)addPart(wood,gTop,0x624a33)
  // Skip blocking the front-lower stair entry at i===2 (z=+1 face lower half), full X-bracing elsewhere!
  if(i!==2){
   const d1=beamGeo(b0,m1,.11,.11,5);if(d1)addPart(wood,d1,0x5a432e)
   const d2=beamGeo(b1,m0,.11,.11,5);if(d2)addPart(wood,d2,0x5a432e)
  }
  const u1=beamGeo(m0,t1,.11,.11,5);if(u1)addPart(wood,u1,0x5e4731)
  const u2=beamGeo(m1,t0,.11,.11,5);if(u2)addPart(wood,u2,0x5e4731)
 }

 // --- B. Central Open Counterweight & Operating-Rod Shaft (0..6.2 m) ---
 for(const [rx,rz] of [[-.44,-1.05],[.44,-1.05]]){
  addBox(wood,.10,deckY,.10,rx,0,rz,0x59422d)
 }
 // Cast-iron semaphore counterbalance weights suspended cleanly inside the shaft
 addCyl(metal,.20,.20,.82,-.18,2.65,-1.05,0x2e343c,12)
 addCyl(metal,.18,.18,.68, .18,3.45,-1.05,0x353c45,12)
 // Twin vertical iron operating rods & overhead pulley sheaves rising straight to deck levers
 addCyl(metal,.024,.024,deckY+.8,-.18,deckY*.5,-1.05,0x49515a,6)
 addCyl(metal,.024,.024,deckY+.8, .18,deckY*.5,-1.05,0x49515a,6)
 addBox(wood,1.25,.58,.66,0,0,-1.05,0x6a5038) // ground timber counterweight catch-box

 // --- C. Accessible Exterior Dog-Leg Timber Staircase (Ground -> Mid Landing 3.1m -> Deck 6.2m) ---
 // Flight 1: starts at front foot (x=0.35, z=+3.35) climbing cleanly east/back to mid-landing (+2.68, +0.45, y=3.1)
 const f1Steps=12
 for(let k=0;k<f1Steps;k++){
  const u=(k+.5)/f1Steps
  const sx=.35+u*2.25,sy=.14+u*(3.08-.14),sz=3.30-u*2.55
  addBox(wood,1.08,.08,.28,sx,sy,sz,k%2?0x846544:0x7b5d3d,.74)
 }
 // Twin stringers & handrail for Flight 1
 for(const off of [-.52,.52]){
  const ox=off*.74,oz=off*.67
  const str=beamGeo([.35+ox,.06,3.30+oz],[2.60+ox,3.06,.75+oz],.10,.14,5)
  if(str)addPart(wood,str,0x5f4630)
  const rail=beamGeo([.35+ox,1.02,3.30+oz],[2.60+ox,4.02,.75+oz],.055,.055,5)
  if(rail)addPart(wood,rail,0x8e6e4a)
 }
 // Mid-storey railed timber landing at (+2.72, 3.10, -0.05) supported by stout timber posts
 addBox(wood,1.45,.14,1.65,2.78,3.04,-.05,0x785b3c)
 for(const pz of [-.78,.72]){
  addBox(wood,.16,3.20,.16,3.42,-.10,pz,0x5c442f)
  addBox(stone,.46,.95,.46,3.42,-.72,pz,0xbeb8b0) // grounded granite footing under stair post
  addBox(wood,.09,1.05,.09,3.42,3.14,pz,0x6e5338)
 }
 addBox(wood,.08,.07,1.60,3.42,4.10,-.05,0x8e6e4a)
 // Flight 2: climbs from mid-landing (+2.78, -0.70, y=3.10) up to upper signal deck (+1.45, -2.52 -> +2.48, y=6.20)
 const f2Steps=12
 for(let k=0;k<f2Steps;k++){
  const u=(k+.5)/f2Steps
  const sx=2.78-u*.52,sy=3.16+u*(deckY-3.18),sz=-.65-u*1.70
  addBox(wood,1.06,.08,.28,sx,sy,sz,k%2?0x846544:0x7b5d3d,.28)
 }
 for(const off of [-.52,.52]){
  const str=beamGeo([2.78+off,3.08,-.65],[2.26+off,deckY-.08,-2.35],.10,.14,5)
  if(str)addPart(wood,str,0x5f4630)
  const rail=beamGeo([2.78+off,4.04,-.65],[2.26+off,deckY+.92,-2.35],.055,.055,5)
  if(rail)addPart(wood,rail,0x8e6e4a)
 }

 // --- D. Walkable Upper Signal Gallery Deck (y = 6.2 m, 5.2 x 5.2 m) & Safety Rails ---
 // Heavy floor joists + weathered plank deck top sitting flush at y = deckY
 for(const jx of [-2.2,-1.1,0,1.1,2.2]){
  addBox(wood,.14,.22,5.30,jx,deckY-.34,0,0x5e4630)
 }
 for(let p=0;p<14;p++){
  const pz=-2.48+p*(4.96/13)
  addBox(wood,5.24,.10,.35,0,deckY-.10,pz,p%2?0x806343:0x765a3c)
 }
 // Cantilevered timber knee braces under deck eaves
 for(const [sx,sz] of corners){
  const br=beamGeo([sx*2.18,deckY-1.10,sz*2.18],[sx*2.55,deckY-.14,sz*2.55],.11,.11,5)
  if(br)addPart(wood,br,0x5a432e)
 }
 // Perimeter safety railings (with clean entry gap at back-right stair top x=+2.26, z=-2.55!)
 const addRailSeg=(x0,z0,x1,z1)=>{
  const L=Math.hypot(x1-x0,z1-z0)
  const nPosts=max(2,Math.round(L/1.25)+1)
  for(let i=0;i<nPosts;i++){
   const f=i/(nPosts-1)
   addBox(wood,.10,1.08,.10,x0+(x1-x0)*f,deckY,z0+(z1-z0)*f,0x674e36)
  }
  const topR2=beamGeo([x0,deckY+1.04,z0],[x1,deckY+1.04,z1],.065,.065,5)
  const midR2=beamGeo([x0,deckY+.54,z0],[x1,deckY+.54,z1],.045,.045,5)
  if(topR2)addPart(paint,topR2,0xe6dfd0) // crisp whitewashed railway handrail cap!
  if(midR2)addPart(wood,midR2,0x7c5f40)
 }
 addRailSeg(-2.52, 2.52, 2.52, 2.52) // SW panoramic lakeward rail
 addRailSeg(-2.52,-2.52,-2.52, 2.52) // NW side rail
 addRailSeg( 2.52,-1.75, 2.52, 2.52) // SE side rail (leaves stair top open!)
 addRailSeg(-2.52,-2.52, 1.45,-2.52) // NE rear rail (leaves stair top open!)

 // --- E. Red-Painted Upper Watch-Hood & Chart Shelter + Smoking Stovepipe Chimney ---
 // Positioned along rear-north portion of deck (z = -1.62, w = 3.20, d = 1.62) leaving front 3.1 m wide open!
 const hw=3.24,hd=1.64,hh=2.55,hz=-1.58
 addBox(paint,hw,hh,.14,0,deckY,hz-hd*.5,0x8a3327) // back wall
 addBox(paint,.14,hh,hd,-hw*.5,deckY,hz,0x8a3327)  // left wall
 addBox(paint,.14,hh,hd, hw*.5,deckY,hz,0x8a3327)  // right wall
 // Front shelter half-wall & glazed window mullions facing SW over the azimuth deck
 addBox(paint,hw,1.02,.14,0,deckY,hz+hd*.5,0x8a3327)
 addBox(paint,hw,.38,.14,0,deckY+hh-.38,hz+hd*.5,0x8a3327)
 // Crisp whitewashed corner trim boards & window sills
 for(const fx of [-1,1]){
  addBox(paint,.16,hh+.04,.18,fx*(hw*.5+.02),deckY,hz-hd*.5,0xebe3d2)
  addBox(paint,.16,hh+.04,.18,fx*(hw*.5+.02),deckY,hz+hd*.5,0xebe3d2)
 }
 addBox(paint,hw+.12,.09,.20,0,deckY+1.00,hz+hd*.5+.02,0xebe3d2)
 // Warm glowing glazed upper watch-window panes
 const winGeo=new T.BoxGeometry(hw-.36,1.12,.06)
 winGeo.translate(0,deckY+1.58,hz+hd*.5)
 const winM=new T.Mesh(winGeo,watchWinMat)
 host.add(winM);disposables.push(winGeo)
 for(const mx of [-.8,0,.8])addBox(paint,.07,1.16,.12,mx,deckY+1.02,hz+hd*.5,0xebe3d2)
 // Hipped weathered cedar-shingle watch-hood roof with overhanging eaves
 const roofGeo=new T.ConeGeometry(2.75,1.25,4)
 roofGeo.rotateY(PI/4)
 roofGeo.scale(1.18,1,.74)
 roofGeo.translate(0,deckY+hh+.60,hz)
 addPart(wood,roofGeo,0x59473a)
 // Crisp white fascia board around watch-hood roof eave
 addBox(paint,hw+.62,.12,hd+.56,0,deckY+hh-.04,hz,0xebe3d2)

 // Smoking black cast-iron stovepipe rising cleanly from Watch-Hood roof!
 const chX=-1.05,chZ=hz-.15,chTop=deckY+hh+1.82
 addCyl(metal,.12,.14,1.95,chX,deckY+hh+.82,chZ,0x262a30,10)
 addCyl(metal,.24,.10,.14,chX,chTop+.12,chZ,0x20242a,10) // rain cap
 for(const [gx,gz] of [[chX-.6,chZ+.5],[chX+.6,chZ+.5],[chX,chZ-.6]]){
  const gw=beamGeo([chX,chTop-.25,chZ],[gx,deckY+hh+.15,gz],.014,.014,4)
  if(gw)addPart(metal,gw,0x353b42)
 }
 // Register genuine settlement chimney smoke right at stovepipe top!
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

 // --- F. Central Cast-Iron & Engraved Brass Azimuth Sight-Table (x = 0, z = +0.72) ---
 const azX=0,azZ=.72
 addCyl(metal,.36,.44,.16,azX,deckY+.08,azZ,0x2a2f36,14)
 addCyl(metal,.14,.18,.94,azX,deckY+.60,azZ,0x30363e,12)
 addCyl(brass,.58,.60,.08,azX,deckY+1.06,azZ,0xb68d3a,24)
 // Engraved brass compass-rose plate facing skyward on top of the pedestal
 const plateGeo=new T.CylinderGeometry(.54,.54,.03,28)
 plateGeo.translate(azX,deckY+1.11,azZ)
 const plateM=new T.Mesh(plateGeo,azimuthMat)
 host.add(plateM);disposables.push(plateGeo)

 // Rotating Brass Alidade Bar + Venetian-Shutter Heliograph Mirror + Sunbeam Cone!
 const alidadeGrp=new T.Group()
 alidadeGrp.position.set(azX,deckY+1.14,azZ)
 host.add(alidadeGrp)
 const alBrass=[],alIron=[]
 addBox(alBrass,.08,.05,1.02,0,0,0,0xd6ab4c) // pointer bar along ±Z
 addBox(alBrass,.03,.28,.03,0,.04,.46,0xcda042) // front foresight pin
 addBox(alBrass,.03,.24,.03,0,.04,-.46,0xcda042) // rear peep-sight
 addCyl(alBrass,.05,.05,.32,0,.16,0,0xc69b3d,10) // mirror yoke post
 addBox(alBrass,.44,.05,.06,0,.30,0,0xd6ab4c) // mirror fork base
 for(const fx of [-.20,.20])addBox(alBrass,.04,.28,.05,fx,.32,0,0xcda042)
 addCyl(alBrass,.21,.21,.05,0,.46,0,0xd4aa4b,18,PI/2,0) // circular brass mirror bezel
 // Knurled brass elevation handwheel & iron shutter linkage collar
 addCyl(alIron,.09,.09,.03,.24,.46,0,0x3c434c,12,0,PI/2)
 const alBGeo=mergeParts(alBrass),alIGeo=mergeParts(alIron)
 disposables.push(alBGeo,alIGeo)
 alidadeGrp.add(new T.Mesh(alBGeo,brassMat),new T.Mesh(alIGeo,metalMat))
 // Gleaming silvered-brass heliograph mirror face pointing forward (+Z in alidadeGrp!)
 const mirGeo=new T.CircleGeometry(.185,18)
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

 // --- G. Twin Cast-Iron Deck Levers (Left = Red Aim/Semaphore Lever, Right = Brass Shutter Lever) ---
 const makeLever=(lx,lz,handleCol)=>{
  // Heavy floor mounting flange + arched notched cast-iron railway quadrant sector + brass bolt pins
  addBox(metal,.30,.06,.92,lx,deckY,lz,0x262b32)
  const quad=new T.CylinderGeometry(.42,.42,.10,16,1,false,0,PI)
  quad.rotateZ(PI/2);quad.translate(lx,deckY+.06,lz)
  addPart(metal,quad,0x303740)
  for(const bz of [-.34,.34])addCyl(brass,.032,.032,.14,lx,deckY+.10,lz+bz,0xc89b3e,8)
  const lvGrp=new T.Group()
  lvGrp.position.set(lx,deckY+.16,lz)
  host.add(lvGrp)
  const lm=[],lp=[]
  addCyl(lm,.026,.032,1.18,0,.58,0,0x3c444d,8)
  addCyl(lp,.045,.040,.28,0,1.18,0,handleCol,10)
  const lmG=mergeParts(lm),lpG=mergeParts(lp)
  disposables.push(lmG,lpG)
  lvGrp.add(new T.Mesh(lmG,metalMat),new T.Mesh(lpG,paintMat))
  return lvGrp
 }
 const leverAim=makeLever(-1.18,.88,0xb03024)
 const leverFlash=makeLever( 1.18,.88,0xd4a43c)

 // --- H. Tall Whitewashed Timber Semaphore Mast (y = 6.2..15.2 m) + Twin Red/White Blades ---
 const mastX=0,mastZ=hz-.05,mastTop=15.1
 // Sturdy whitewashed octagonal-look signal mast rising high above watch-hood roof
 addCyl(paint,.13,.19,mastTop-deckY,mastX,deckY+(mastTop-deckY)*.5,mastZ,0xebe4d4,10)
 // Iron climbing rungs up the mast back + 4 tensioned iron guy-rods anchored to deck corners
 for(let ry=deckY+3.8;ry<14.2;ry+=.45){
  addBox(metal,.36,.03,.04,mastX,ry,mastZ-.14,0x323840)
 }
 for(const [gx,gz] of corners){
  const guy=beamGeo([mastX,13.6,mastZ],[gx*2.42,deckY+.08,gz*2.42],.016,.016,4)
  if(guy)addPart(metal,guy,0x383f47)
 }
 // Tall brass signal lantern housing at y = 12.55 m + copper finial & iron weathervane at 15.2 m
 addBox(metal,.34,.42,.34,mastX,12.35,mastZ+.20,0x272c33)
 const mastLanGeo=new T.CylinderGeometry(.12,.12,.26,10)
 mastLanGeo.translate(mastX,12.56,mastZ+.20)
 const mastLanM=new T.Mesh(mastLanGeo,glassMat)
 host.add(mastLanM);disposables.push(mastLanGeo)
 addCyl(brass,.04,.09,.55,mastX,mastTop+.26,mastZ,0xd0a242,8)
 // Rotating wrought-iron weathervane arrow atop the finial
 const vaneGrp=new T.Group()
 vaneGrp.position.set(mastX,mastTop+.48,mastZ)
 host.add(vaneGrp)
 const vParts=[]
 addBox(vParts,1.15,.04,.03,0,0,0,0x282d34)
 addBox(vParts,.22,.18,.03,-.52,-.04,0,0x282d34) // tail fin
 const vGeo=mergeParts(vParts)
 disposables.push(vGeo)
 vaneGrp.add(new T.Mesh(vGeo,metalMat))

 // Twin 3.5 m Red-and-White Slatted Wooden Semaphore Arms with Ruby & Emerald Glass Spectacles!
 const makeArm=(ay,dirSign)=>{
  const grp=new T.Group()
  grp.position.set(mastX,ay,mastZ+.18)
  host.add(grp)
  // Blade extends 3.35 m outward in dirSign (+1 right, -1 left)
  const bGeo=new T.BoxGeometry(3.35,.42,.06)
  bGeo.translate(dirSign*1.68,0,0)
  const bM=new T.Mesh(bGeo,bladeMat)
  bM.castShadow=true
  grp.add(bM);disposables.push(bGeo)
  // Cast-iron pivot casting & counterweight spectacle plate on opposite side of mast
  const spIron=[]
  addCyl(spIron,.12,.12,.14,0,0,0,0x292f36,10,PI/2,0)
  addBox(spIron,.72,.52,.07,-dirSign*.38,-.16,0,0x2a3038)
  const spGeo=mergeParts(spIron)
  disposables.push(spGeo)
  grp.add(new T.Mesh(spGeo,metalMat))
  // Glowing red & green glass spectacle lenses
  const rGeo=new T.CylinderGeometry(.11,.11,.09,12)
  rGeo.rotateX(PI/2);rGeo.translate(-dirSign*.34,.04,0)
  const gGeo=new T.CylinderGeometry(.11,.11,.09,12)
  gGeo.rotateX(PI/2);gGeo.translate(-dirSign*.50,-.22,0)
  grp.add(new T.Mesh(rGeo,redLensMat),new T.Mesh(gGeo,greenLensMat))
  disposables.push(rGeo,gGeo)
  return grp
 }
 const armL=makeArm(13.55,-1)
 const armR=makeArm(11.95, 1)

 // Distant Answering Harbour Signal Beacon (positioned far out along aimed real lake bearing!)
 const answerGrp=new T.Group()
 answerGrp.visible=false
 host.add(answerGrp)
 const ansP1=new T.Mesh(new T.PlaneGeometry(18,18),answerMat)
 const ansP2=new T.Mesh(new T.PlaneGeometry(18,18),answerMat)
 ansP2.rotation.y=PI/2
 answerGrp.add(ansP1,ansP2)
 disposables.push(ansP1.geometry,ansP2.geometry)

 // Merge all static tower batches cleanly
 const woodGeo=mergeParts(wood),paintGeo=mergeParts(paint),metalGeo=mergeParts(metal),brassGeo=mergeParts(brass),stoneGeo=mergeParts(stone)
 disposables.push(woodGeo,paintGeo,metalGeo,brassGeo,stoneGeo)
 const wM=new T.Mesh(woodGeo,timberMat),pM=new T.Mesh(paintGeo,paintMat),mM=new T.Mesh(metalGeo,metalMat),bM=new T.Mesh(brassGeo,brassMat),sM=new T.Mesh(stoneGeo,stoneMat)
 wM.castShadow=wM.receiveShadow=pM.castShadow=pM.receiveShadow=mM.castShadow=bM.castShadow=sM.castShadow=sM.receiveShadow=true
 host.add(wM,pM,mM,bM,sM)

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
  // Shortest angular step
  let dy=tgtYaw-curYaw
  while(dy>PI)dy-=PI*2
  while(dy<-PI)dy+=PI*2
  curYaw+=dy*.08
  alidadeGrp.rotation.y=curYaw

  // Smooth semaphore blade swing + subtle bell test nod
  const bellVal=Number(sState['escarpment-signal-tower.bell']||0)
  if(bellVal!==lastBell){if(lastBell>=0)bellStart=t;lastBell=bellVal}
  const bellAge=t-bellStart
  const bellNod=(bellAge>=0&&bellAge<3.5)?sin(bellAge*5.2)*.26*(1-bellAge/3.5):0
  curArmL+=(st.armL-curArmL)*.06
  curArmR+=(st.armR-curArmR)*.06
  armL.rotation.z=curArmL+bellNod+.022*sin(t*.8)
  armR.rotation.z=curArmR-bellNod+.018*cos(t*.7)

  // Deck levers visually show active bearing & shutter state
  leverAim.rotation.x=-.32+(idx/3)*.64

  // Trigger heliograph sunbeam + distant answering harbour light on Lever 2 flash or explicit demo state!
  const flashVal=Number(sState['escarpment-signal-tower.flash']||0)
  if(flashVal!==lastFlash){if(lastFlash>=0)flashStart=t;lastFlash=flashVal}
  const forceDemo=!!sState['escarpment-signal-tower.demo-flash']
  const age=forceDemo?1.6:(t-flashStart)
  const beaming=forceDemo||(age>=0&&age<4.8)
  const pulse=forceDemo?1:(beaming?max(0,sin(age*6.4)*.55+.45)*(1-age/4.8):0)
  leverFlash.rotation.x=beaming?.42:-.28
  beamMat.opacity=beaming?.82*pulse:0
  glintMat.opacity=beaming?.95*pulse:0
  mirrorMat.emissiveIntensity=beaming?.18+1.8*pulse:.18

  // 1.1 s after mirror flash starts, the targeted distant harbour flashes back across the lake horizon!
  const ansActive=forceDemo||(age>=1.1&&age<6.5)
  answerGrp.visible=ansActive
  if(ansActive){
   const ansPulse=forceDemo?1:max(0,sin((age-1.1)*4.8)*.5+.5)
   answerMat.opacity=.92*ansPulse
   answerGrp.position.set(sin(curYaw)*st.dist,deckY+st.elev,cos(curYaw)*st.dist)
   const sc=.75+.55*ansPulse
   answerGrp.scale.setScalar(sc)
  }

  // Gentle wind drift on finial weathervane
  vaneGrp.rotation.y=.35+sin(t*.38)*.28
 })

 onKitClose(kit,()=>{
  host.removeFromParent()
  for(const d of disposables)d.dispose()
 })
}

// 2. Custom Granite Escarpment Yard: Shield Granite Brow Outcrops, Highway 17 Signboard,
//    Ground-Level Relay Bell Post, and Signal-Flag Rack beside the Watch-Hut
export function escarpmentYard(kit,pr){
 const gnd=(x,z)=>kit.ground?kit.ground(x,z):0
 const host=new T.Group()
 host.name='Escarpment Signal Yard & Outcrops'
 host.position.set(0,0,0)
 kit.root.add(host)

 const disposables=[]
 const timberMat=sharedTimberMaterial({roughness:.85,name:'escarpment-yard-timber'})
 const paintMat=sharedPaintedWoodMaterial({roughness:.76,name:'escarpment-yard-paint'})
 const metalMat=sharedMetalMaterial({metalness:.74,roughness:.36,name:'escarpment-yard-iron'})
 const brassMat=sharedMetalMaterial({metalness:.88,roughness:.24,name:'escarpment-yard-brass'})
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
 const addCyl=(arr,rt,rb,h,x,y,z,col,segs=10)=>{
  const g=new T.CylinderGeometry(rt,rb,h,segs)
  g.translate(x,y,z)
  addPart(arr,g,col)
 }

 // --- A. Bare Grey-Pink Shield Granite Escarpment Outcrop Ledges & Boulders (bankStone!) ---
 // Clear of tower piers (±2.65), stair foot (0, +3.4), hut (-8.2,-1.5), and central footpath (x=0, z>4)
 const outcrops=[
  // SW escarpment rim rock shelves framing the view over Highway 17 & Lake Nipissing
  [-7.2, 9.8, 3.2, 1.35, 2.4, .35],
  [-4.4,11.6, 2.4, 1.05, 1.9, .18],
  [ 5.6, 8.8, 3.5, 1.45, 2.5,-.28],
  [ 9.4, 6.2, 2.8, 1.25, 2.2,-.45],
  [ 8.2,-5.4, 3.1, 1.50, 2.3, .52],
  [-3.8,-6.2, 2.9, 1.30, 2.1,-.22],
  [ 4.2,-6.8, 2.6, 1.15, 2.0, .14],
  [-11.6, 5.2, 2.7, 1.20, 2.1, .42],
  // Smaller flanking boulders along the Highway 17 turnout ascent
  [-3.8,18.2, 1.6, .85, 1.4, .22],
  [ 3.6,15.8, 1.9, .95, 1.5,-.31],
  [ 4.2,21.5, 2.1, 1.00, 1.7, .12]
 ]
 const graniteBuckets=[[],[],[]]
 for(let i=0;i<outcrops.length;i++){
  const [rx,rz,sx,sy,sz,rot]=outcrops[i]
  const ry=gnd(rx,rz)
  graniteBuckets[i%3].push({x:rx,y:ry+sy*.12,z:rz,sx:sx*.58,sy:sy*.56,sz:sz*.58,ry:rot,rx:(hash2(i,9)-.5)*.08,rz:(hash2(i,10)-.5)*.08})
 }
 const rockSeeds=[613,631,647]
 for(let bi=0;bi<graniteBuckets.length;bi++){
  const list=graniteBuckets[bi]
  if(!list.length)continue
  let rGeo=_rockGeos.get(rockSeeds[bi])
  if(!rGeo){rGeo=weathered(rockSeeds[bi],false,3);rGeo.userData.shared=true;_rockGeos.set(rockSeeds[bi],rGeo)}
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

 // --- B. Highway 17 Roadside Timber Signboard (x = -3.4, z = +23.2, faces +Z toward Hwy 17!) ---
 const sx=-3.4,sz=23.2,sy=gnd(sx,sz)
 for(const dx of [-1.22,1.22]){
  addBox(wood,.15,2.55,.15,sx+dx,sy-.20,sz,0x5f4731)
  addBox(stone,.44,.48,.44,sx+dx,sy-.18,sz,0xbcb6ae)
 }
 addBox(wood,2.76,.12,.22,sx,sy+2.32,sz,0x6e5339) // rain cap beam
 addBox(wood,2.58,1.28,.10,sx,sy+1.04,sz,0x4c3a29)
 const signGeo=new T.PlaneGeometry(2.46,1.18)
 const sFront=new T.Mesh(signGeo,signMat)
 sFront.position.set(sx,sy+1.68,sz+.06)
 const sBack=new T.Mesh(signGeo,signMat)
 sBack.position.set(sx,sy+1.68,sz-.06);sBack.rotation.y=PI
 host.add(sFront,sBack);disposables.push(signGeo)

 // --- C. Ground-Level Brass Relay Bell Hood & Counterweight Pulley Post (x = +2.8, z = +3.8) ---
 const bx=2.8,bz=3.8,by=gnd(bx,bz)
 addBox(wood,.14,2.35,.14,bx,by-.15,bz,0x624a33)
 addBox(wood,.68,.09,.12,bx+.26,by+2.10,bz,0x74583c)
 addBox(wood,.86,.08,.56,bx+.22,by+2.28,bz,0x544234) // little rain hood
 addCyl(brass,.17,.22,.28,bx+.46,by+1.90,bz,0xd4a43e,14) // gleaming brass relay bell!
 addCyl(metal,.02,.02,1.15,bx+.46,by+1.25,bz,0x8a7554,6) // pull lanyard hanging down

 // --- D. Signal-Flag Rack & Oil-Can Crate beside Watch-Hut (x = -5.2, z = +1.4) ---
 const fx=-5.2,fz=1.4,fy=gnd(fx,fz)
 for(const dx of [-.95,.95])addBox(wood,.09,1.55,.09,fx+dx,fy-.08,fz,0x674e36,.32)
 addBox(wood,2.15,.08,.08,fx,fy+1.40,fz,0x7a5c3d,.32)
 // Three vivid maritime/railway signal flags draped neatly over the rack rail
 const flagCols=[0xb43225,0xebe3d2,0x2f5a84]
 for(let k=0;k<3;k++){
  const ox=(k-1)*.62
  addBox(paint,.48,.78,.05,fx+ox*.95,fy+.62,fz-ox*.30,flagCols[k],.32)
 }
 // Brass signal-oil cans & wooden lantern chest tucked under the rack
 addBox(wood,.72,.44,.46,fx-.32,fy,fz+.42,0x74573b,.32)
 addCyl(brass,.10,.12,.30,fx+.38,fy+.15,fz+.32,0xcfa242,10)
 addCyl(brass,.09,.11,.26,fx+.62,fy+.13,fz+.26,0xb88d36,10)

 const woodGeo=mergeParts(wood),paintGeo=mergeParts(paint),metalGeo=mergeParts(metal),brassGeo=mergeParts(brass),stoneGeo=mergeParts(stone)
 disposables.push(woodGeo,paintGeo,metalGeo,brassGeo,stoneGeo)
 const wM=new T.Mesh(woodGeo,timberMat),pM=new T.Mesh(paintGeo,paintMat),mM=new T.Mesh(metalGeo,metalMat),bM=new T.Mesh(brassGeo,brassMat),sM=new T.Mesh(stoneGeo,stoneMat)
 wM.castShadow=wM.receiveShadow=pM.castShadow=pM.receiveShadow=mM.castShadow=bM.castShadow=sM.castShadow=sM.receiveShadow=true
 host.add(wM,pM,mM,bM,sM)

 onKitClose(kit,()=>{
  host.removeFromParent()
  for(const d of disposables)d.dispose()
 })
}
