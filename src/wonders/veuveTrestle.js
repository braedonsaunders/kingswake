// Wagoner’s Trestle. The watch keeps the milk cart’s crossing open even
// though the guild has yet to pay for the far half of the bridge.
import * as T from 'three'
import {addPart,beamGeo,onKitClose,sharedTimberMaterial,sharedPaintedWoodMaterial,sharedMetalMaterial} from './stopArt.js'
import {hash2,addBatch,chainTurn,sharpSignTex,sharedWildRock,rockGeo,sharedBrassMaterial,sharedTinRoofMaterial} from './northKit.js'
import {graniteMasonry} from '../webgpu/stonework.js'
import {buildingSpec} from '../../shared/settle/kit.js'

const {PI,sin,cos,abs,max,min}=Math

let _boxWallMat=null,_boxFloorMat=null
let _endSignTex=null,_timetableTex=null,_roadSignTex=null,_fasciaTex=null
let _ruleBookTex=null,_clockFaceTex=null,_cartSignTex=null,_guildBoardTex=null,_waitPlaqueTex=null,_whistleTex=null

function getWatchboxInteriorMats(){
 if(_boxWallMat&&_boxFloorMat)return {wall:_boxWallMat,floor:_boxFloorMat}
 const makeBoards=(W,H,base,tints,rows)=>{
  const c=document.createElement('canvas');c.width=W;c.height=H
  const g=c.getContext('2d')
  g.fillStyle=base;g.fillRect(0,0,W,H)
  const rh=H/rows
  for(let i=0;i<rows;i++){
   g.fillStyle=tints[i%tints.length];g.fillRect(0,i*rh,W,rh-2)
   for(let k=0;k<12;k++){
    g.fillStyle=k%2?'rgba(54,36,20,0.08)':'rgba(255,240,210,0.06)'
    g.fillRect(0,i*rh+hash2(i*19+k,3)*rh,W,1.5)
   }
   g.fillStyle='rgba(38,26,16,0.44)';g.fillRect(0,(i+1)*rh-2,W,2)
  }
  const tex=new T.CanvasTexture(c);tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.colorSpace=T.SRGBColorSpace
  return tex
 }
 const wt=makeBoards(512,512,'#c4a26e',['#c8a672','#bc9a66','#cfa978','#b59360'],11)
 wt.repeat.set(1.5,1.2)
 _boxWallMat=new T.MeshStandardMaterial({map:wt,roughness:.84,metalness:0,vertexColors:true,name:'watchbox-wall'})
 _boxWallMat.userData.shared=true
 const ft=makeBoards(512,512,'#70543b',['#765940','#694e36','#7d6045','#624831'],9)
 ft.repeat.set(1.4,1.4)
 _boxFloorMat=new T.MeshStandardMaterial({map:ft,roughness:.80,metalness:0,vertexColors:true,name:'watchbox-floor'})
 _boxFloorMat.userData.shared=true
 return {wall:_boxWallMat,floor:_boxFloorMat}
}

// Huge crisp end-of-trestle punchline sign hovering in mid-air at Bent 5 over the Veuve gorge!
function getEndSignTex(){
 if(_endSignTex)return _endSignTex
 const W=1024,H=512
 const c=document.createElement('canvas');c.width=W;c.height=H
 const g=c.getContext('2d')
 g.fillStyle='#f6ecd2';g.fillRect(0,0,W,H)
 g.strokeStyle='#a82218';g.lineWidth=24;g.strokeRect(18,18,W-36,H-36)
 g.strokeStyle='#24282e';g.lineWidth=6;g.strokeRect(42,42,W-84,H-84)
 g.textAlign='center'
 g.fillStyle='#a82218';g.font='bold 96px Georgia, serif'
 g.fillText('ROAD ENDS',W/2,158,W-110)
 g.fillStyle='#1f252b';g.font='bold 64px Georgia, serif'
 g.fillText('FAR ABUTMENT PENDING',W/2,268,W-110)
 g.fillText('THE KING’S SEAL',W/2,344,W-110)
 g.fillStyle='#5c452b';g.font='bold 48px Georgia, serif'
 g.fillText('EST. LAST SPRING · MIND THE DROP',W/2,434,W-110)
 _endSignTex=sharpSignTex(c)
 return _endSignTex
}

// Big crisp chalked OFFICIAL COACH TIMETABLE beside the crossing
function getTimetableTex(){
 if(_timetableTex)return _timetableTex
 const W=1024,H=640
 const c=document.createElement('canvas');c.width=W;c.height=H
 const g=c.getContext('2d')
 g.fillStyle='#20262b';g.fillRect(0,0,W,H)
 g.strokeStyle='#e2c060';g.lineWidth=18;g.strokeRect(16,16,W-32,H-32)
 g.textAlign='center'
 g.fillStyle='#f8e08a';g.font='bold 68px Georgia, serif'
 g.fillText('GANDER CARAVAN TIMETABLE',W/2,110,W-90)
 g.fillStyle='#e2c060';g.fillRect(58,136,W-116,5)
 g.textAlign='left'
 const rows=[
  ['08:10 NORTH MAIL','DELAYED (38 YRS)','#f06852'],
  ['12:45 CROWN SHORE','NO ROAD YET','#f0c458'],
  ['16:15 THREE CARTS MILK','STILL WAITING','#f0c458'],
  ['NEXT REAL CARAVAN','ASK THE CAPITAL','#8cd896']
 ]
 let ry=228
 for(const [left,right,col] of rows){
  g.fillStyle='#f4ecd8';g.font='bold 44px Georgia, serif'
  g.fillText(left,60,ry,430)
  g.textAlign='right';g.fillStyle=col;g.font='bold 44px Georgia, serif'
  g.fillText(right,W-60,ry,395)
  g.textAlign='left'
  ry+=96
 }
 g.textAlign='center';g.fillStyle='#c0ced6';g.font='bold 38px Georgia, serif'
 g.fillText('BRIDGE KEEPER ON DUTY: Z. PLOUFFE',W/2,590,W-90)
 _timetableTex=sharpSignTex(c)
 return _timetableTex
}

// Classic cream-and-maroon hanging guild board (replaces the dark-charcoal 2-post sign!)
function getRoadSignTex(){
 if(_roadSignTex)return _roadSignTex
 const W=1024,H=512
 const c=document.createElement('canvas');c.width=W;c.height=H
 const g=c.getContext('2d')
 g.fillStyle='#f6eed8';g.fillRect(0,0,W,H)
 g.fillStyle='#6e1e18';g.fillRect(0,0,W,56);g.fillRect(0,H-56,W,56)
 g.strokeStyle='#24282e';g.lineWidth=14;g.strokeRect(20,66,W-40,H-132)
 g.textAlign='center'
 g.fillStyle='#faf2dc';g.font='bold 34px Georgia, serif'
 g.fillText('NORTH SHORE CARRIERS',W/2,40,W-80)
 g.fillText('TEST GATES · LIFT FLAG · TURN WINDLASS',W/2,H-18,W-80)
 g.fillStyle='#5c1814';g.font='bold 86px Georgia, serif'
 g.fillText('WAGONER’S POST',W/2,196,W-110)
 g.fillStyle='#1f252b';g.font='bold 56px Georgia, serif'
 g.fillText('POP. 1 · NO COACHES SINCE LAST SPRING',W/2,296,W-110)
 g.fillStyle='#2a5a32';g.font='bold 46px Georgia, serif'
 g.fillText('DUSK MAIL · STILL DUE',W/2,388,W-110)
 _roadSignTex=sharpSignTex(c)
 return _roadSignTex
}

// White-and-black road Whistling Post ("W") standing beside the guild bracket!
function getWhistleTex(){
 if(_whistleTex)return _whistleTex
 const W=256,H=512
 const c=document.createElement('canvas');c.width=W;c.height=H
 const g=c.getContext('2d')
 g.fillStyle='#f6f2e4';g.fillRect(0,0,W,H)
 g.strokeStyle='#1d2126';g.lineWidth=14;g.strokeRect(10,10,W-20,H-20)
 g.textAlign='center';g.textBaseline='middle'
 g.fillStyle='#1a1e24';g.font='bold 180px Georgia, serif'
 g.fillText('W',W/2,210)
 g.fillStyle='#8c2218';g.font='bold 42px Georgia, serif'
 g.fillText('BLOW',W/2,370)
 g.fillText('ANYWAY',W/2,424)
 _whistleTex=sharpSignTex(c)
 return _whistleTex
}

// Plaque nailed beside the mossy LAST SPRING suitcases & brass birdcage on the Passenger Waiting Platform!
function getWaitPlaqueTex(){
 if(_waitPlaqueTex)return _waitPlaqueTex
 const W=1024,H=384
 const c=document.createElement('canvas');c.width=W;c.height=H
 const g=c.getContext('2d')
 g.fillStyle='#f4ead0';g.fillRect(0,0,W,H)
 g.strokeStyle='#5c1e18';g.lineWidth=18;g.strokeRect(14,14,W-28,H-28)
 g.textAlign='center'
 g.fillStyle='#6e1e18';g.font='bold 64px Georgia, serif'
 g.fillText('COACH PASSENGERS',W/2,108,W-80)
 g.fillStyle='#1f252b';g.font='bold 52px Georgia, serif'
 g.fillText('LUGGAGE LEFT WAITING FOR THE',W/2,202,W-80)
 g.fillText('DUSK MAIL (MAY LAST SPRING)',W/2,278,W-80)
 g.fillStyle='#4a3d2e';g.font='italic 38px Georgia, serif'
 g.fillText('PLEASE DO NOT FEED THE GUILD HOUND',W/2,344,W-80)
 _waitPlaqueTex=sharpSignTex(c)
 return _waitPlaqueTex
}

// Watchbox timber fascia board
function getFasciaTex(){
 if(_fasciaTex)return _fasciaTex
 const W=1024,H=224
 const c=document.createElement('canvas');c.width=W;c.height=H
 const g=c.getContext('2d')
 g.fillStyle='#5c1e1a';g.fillRect(0,0,W,H)
 g.strokeStyle='#e6be52';g.lineWidth=12;g.strokeRect(12,12,W-24,H-24)
 g.textAlign='center'
 g.fillStyle='#faf2dc';g.font='bold 76px Georgia, serif'
 g.fillText('WAGONER’S WATCHBOX NO. 4',W/2,118,W-70)
 g.fillStyle='#f0c85c';g.font='bold 38px Georgia, serif'
 g.fillText('NORTH SHORE GUILD · CROSSING GUARD',W/2,178,W-70)
 _fasciaTex=sharpSignTex(c)
 return _fasciaTex
}

// Framed interior OATH OF THE ROAD poster inside Watchbox
function getRuleBookTex(){
 if(_ruleBookTex)return _ruleBookTex
 const W=1024,H=680
 const c=document.createElement('canvas');c.width=W;c.height=H
 const g=c.getContext('2d')
 g.fillStyle='#f6eed9';g.fillRect(0,0,W,H)
 g.strokeStyle='#482218';g.lineWidth=20;g.strokeRect(12,12,W-24,H-24)
 g.strokeStyle='#a82a1e';g.lineWidth=6;g.strokeRect(36,36,W-72,H-72)
 g.textAlign='center'
 g.fillStyle='#6e1c14';g.font='bold 64px Georgia, serif'
 g.fillText("OATH OF THE ROAD",W/2,122,W-108)
 g.fillStyle='#24282e';g.font='bold 48px Georgia, serif'
 g.fillText('I KEEP THE ROAD',W/2,232,W-110)
 g.fillText('I LOWER THE BARS FOR MILK',W/2,324,W-110)
 g.fillText('I SWEAR THE FAR END IS COMING',W/2,416,W-110)
 g.fillText('I CHAIN THE CART AT DUSK',W/2,508,W-110)
 g.fillStyle='#1f5a2f';g.font='bold 44px Georgia, serif'
 g.fillText('BY TUSK AND IRON · 38 YEARS',W/2,606,W-110)
 _ruleBookTex=sharpSignTex(c)
 return _ruleBookTex
}

// Brass-rimmed guild Regulator Wall Clock face (live animated hands overlaid in 3D!)
function getClockFaceTex(){
 if(_clockFaceTex)return _clockFaceTex
 const S=512,cx=S/2,cy=S/2
 const c=document.createElement('canvas');c.width=S;c.height=S
 const g=c.getContext('2d')
 g.fillStyle='#faf3e0';g.fillRect(0,0,S,S)
 g.strokeStyle='#22262c';g.lineWidth=14
 g.beginPath();g.arc(cx,cy,S*.44,0,PI*2);g.stroke()
 g.lineWidth=4
 g.beginPath();g.arc(cx,cy,S*.40,0,PI*2);g.stroke()
 const nums=['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI']
 g.textAlign='center';g.textBaseline='middle';g.fillStyle='#1c2026';g.font='bold 40px Georgia, serif'
 for(let i=0;i<12;i++){
  const a=i*PI/6-PI/2
  g.fillText(nums[i],cx+cos(a)*S*.32,cy+sin(a)*S*.32)
 }
 g.fillStyle='#782018';g.font='bold 22px Georgia, serif'
 g.fillText('GUILD WATCH',cx,cy-60)
 g.fillStyle='#3c3228';g.font='bold 20px Georgia, serif'
 g.fillText('MILK CART',cx,cy+72)
 _clockFaceTex=sharpSignTex(c)
 return _clockFaceTex
}

// Side plate for the chained tread cart "THE WAGONER’S FLYER"
function getCartSignTex(){
 if(_cartSignTex)return _cartSignTex
 const W=1024,H=320
 const c=document.createElement('canvas');c.width=W;c.height=H
 const g=c.getContext('2d')
 g.fillStyle='#d89c24';g.fillRect(0,0,W,H)
 g.strokeStyle='#1f242a';g.lineWidth=18;g.strokeRect(14,14,W-28,H-28)
 g.textAlign='center'
 g.fillStyle='#1c2026';g.font='bold 88px Georgia, serif'
 g.fillText('THE WAGONER’S FLYER',W/2,140,W-90)
 g.fillStyle='#8c1e16';g.font='bold 52px Georgia, serif'
 g.fillText('CHAINED SHORT OF BENT 5!',W/2,244,W-90)
 _cartSignTex=sharpSignTex(c)
 return _cartSignTex
}

// Painted guild board under the bell
function getGuildBoardTex(word){
 const key=word
 if(_guildBoardTex&&_guildBoardTex[key])return _guildBoardTex[key]
 if(!_guildBoardTex)_guildBoardTex={}
 const W=1024,H=224
 const c=document.createElement('canvas');c.width=W;c.height=H
 const g=c.getContext('2d')
 g.fillStyle='#f6f2e4';g.fillRect(0,0,W,H)
 g.strokeStyle='#1d2126';g.lineWidth=16;g.strokeRect(12,12,W-24,H-24)
 g.textAlign='center';g.textBaseline='middle'
 g.fillStyle='#1a1e24';g.font='bold 126px Georgia, serif'
 g.fillText(word,W/2,H/2+6,W-80)
 _guildBoardTex[key]=sharpSignTex(c)
 return _guildBoardTex[key]
}

// 1. Custom Trestle Viaduct + Abutment + Chained Tread Cart + 10.5 m Animated Banner Mast
export function veuveTrestleAbutment(kit,bldg,y){
 const host=new T.Group()
 host.name="Wagoner’s Timber Trestle & Banner"
 host.position.set(bldg.x,y,bldg.z)
 host.rotation.y=bldg.a||0
 kit.root.add(host)

 const ba=bldg.a||0,bCos=cos(ba),bSin=sin(ba)
 const localGnd=(lx,lz)=>kit.ground?(kit.ground(bldg.x+lx*bCos+lz*bSin,bldg.z-lx*bSin+lz*bCos)-y):0

 const disposables=[]
 const timberMat=sharedTimberMaterial()
 const paintMat=sharedPaintedWoodMaterial()
 const metalMat=sharedMetalMaterial()
 const brassMat=sharedBrassMaterial()
 const stoneMat=graniteMasonry({vertexColors:true})

 const endSignMat=new T.MeshStandardMaterial({map:getEndSignTex(),roughness:.72,metalness:.02,name:'trestle-end-sign'})
 const cartSignMat=new T.MeshStandardMaterial({map:getCartSignTex(),roughness:.58,metalness:.14,name:'wagoner-sign'})
 const redLampMat=new T.MeshStandardMaterial({color:0xff4432,emissive:0xff2818,emissiveIntensity:.85,roughness:.18,metalness:.1,name:'trestle-red-lamp'})
 const grnLampMat=new T.MeshStandardMaterial({color:0x44ee72,emissive:0x22cc52,emissiveIntensity:.85,roughness:.18,metalness:.1,name:'trestle-grn-lamp'})
 disposables.push(endSignMat,cartSignMat,redLampMat,grnLampMat)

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
  g.translate(x,yy+h*.5,z)
  addPart(arr,g,col)
 }
 const addBeam=(arr,a,b,rad,col)=>{
  const g=beamGeo(new T.Vector3(...a),new T.Vector3(...b),rad)
  addPart(arr,g,col)
 }

 // --- A. Dressed Pale Shield Granite Abutment & South Ballast Grade (localZ = +20 down to 0) ---
 const deckY=.32 // deck planks sit at y = 0.32..0.48 above terrace; road surface = 0.62 m
 // South gravel/stone approach ballast bed running from yard crossing (+20) into the abutment (0)
 addBox(stone,3.5,.38,20.5,0,-.12,10.2,0xb9aca1)
 // Massive battered granite bridge abutment wall anchoring Bent 0 at the gorge lip (z = -1.5)
 addBox(stone,5.0,2.4,2.8,0,-2.12,-1.5,0xb9aca1)
 addBox(stone,5.4,.42,3.1,0,-.06,-1.5,0xc4b7ac) // granite coping cap
 // Wing walls flaring outward along the terrace lip
 addBox(stone,1.1,1.8,3.6,-2.8,-1.55,.4,0xb7aaa0,-.32)
 addBox(stone,1.1,1.8,3.6, 2.8,-1.55,.4,0xb7aaa0, .32)

 // --- B. THE 46-METRE TIMBER TRESTLE VIADUCT STEPPING DOWN INTO THE REAL WAGONER’S RIVER GORGE! ---
 // Runs straight NORTH from z = -2 out to z = -48 where ground drops 5.5 m below the roadway!
 const bentZs=[-6,-14,-22,-30,-38,-46]
 for(let bi=0;bi<bentZs.length;bi++){
  const bz=bentZs[bi]
  const gCenter=localGnd(0,bz)
  const gLeft=localGnd(-2.4,bz)
  const gRight=localGnd(2.4,bz)
  const footY=min(gCenter,gLeft,gRight)-.75 // bury granite mudsill shoes deep into real gorge slope
  const capY=deckY-.46 // bottom of stringers / top of bent cap beam
  const bentH=max(1.2,capY-footY)

  // Heavy horizontal bent cap timber + concrete/granite pier footing strip in the gorge bed
  addBox(wood,4.6,.36,.38,0,capY-.36,bz,0x5a432d)
  addBox(stone,5.4,.85,1.2,0,footY-.15,bz,0xded8ce)

  // Four battered vertical/slanted creosote posts (2 inner plumb posts, 2 outer battered batter-posts)
  const topXs=[-1.85,-.72,.72,1.85]
  const botXs=[-1.85-bentH*.16,-.72,.72,1.85+bentH*.16]
  for(let pi=0;pi<4;pi++){
   addBeam(wood,[botXs[pi],footY+.35,bz],[topXs[pi],capY-.20,bz],.18,0x4c3724)
   // Iron drift-bolt plate collar at cap joint
   addBox(metal,.40,.22,.44,topXs[pi],capY-.40,bz,0x2a3038)
  }

  // Multi-story timber X-bracing (sway braces) scaling cleanly with bent height!
  const tiers=bentH>4.2?2:1
  for(let ti=0;ti<tiers;ti++){
   const y0=footY+.55+ti*(bentH-.9)/tiers
   const y1=footY+.55+(ti+1)*(bentH-.9)/tiers
   const w0=1.85+(capY-y0)*.14
   const w1=1.85+(capY-y1)*.14
   // Horizontal girt plank at tier break
   if(ti>0)addBox(wood,w0*2+.5,.24,.28,0,y0-.12,bz,0x563f2a)
   // Bold diagonal X sway braces bolted across front and back of bent
   addBeam(wood,[-w0,y0,bz+.22],[w1,y1,bz+.22],.10,0x624932)
   addBeam(wood,[ w0,y0,bz-.22],[-w1,y1,bz-.22],.10,0x624932)
  }

  // Longitudinal tower struts & diagonal traction bracing linking adjacent tall bents!
  if(bi>0){
   const prevZ=bentZs[bi-1]
   const midY=max(footY+1.4,capY-2.6)
   for(const sx of [-1.75,1.75]){
    addBeam(wood,[sx,midY,prevZ],[sx,midY,bz],.11,0x523c28)
    addBeam(wood,[sx,capY-.35,prevZ],[sx,midY,bz],.09,0x604730)
   }
  }
 }

 // Twin massive longitudinal deck stringer chords spanning from abutment (-1.5) to Bent 5 (-47.2)
 for(const sx of [-.92,-.52,.52,.92]){
  addBox(wood,.30,.46,46.4,sx,deckY-.46,-24.2,0x4e3926)
 }

 // The tread cart runs on oak paving. Stagger the joints and peg the edges.
 for(let i=0;i<144;i++){
  const z=19.5-i*.462,wide=z<-1
  const timber=[0x846142,0x735235,0x634729,0x755637,0x684c30][i%5]
  addBox(wood,wide?3.9:2.55,.32,.453,wide?-.55:0,deckY,z,timber)
  for(const side of [-1,1])addBox(wood,.052,.018,.052,side*1.05,deckY+.32,z,0x49331e)
 }
 // Heavy outer wooden guard timbers bolted along the trestle deck
 for(const gx of [-1.26,1.26]){
  addBox(wood,.18,.18,46.2,gx,deckY+.16,-24.1,0x624932)
 }

 // West-side plank catwalk & safety handrail running out along the trestle (-1.5 to -46.8)
 addBox(wood,.95,.07,45.5,-1.95,deckY+.17,-24.1,0x765b3f)
 for(let pz=-2;pz>=-46.5;pz-=3.7){
  addBox(wood,.11,1.18,.11,-2.42,deckY+.16,pz,0x5a432d)
 }
 addBox(wood,.09,.09,45.5,-2.42,deckY+1.26,-24.1,0x6e5339) // top handrail
 addBox(wood,.07,.07,45.5,-2.42,deckY+.74,-24.1,0x624932) // mid rail

 // --- C. THE CLIFFHANGER AT BENT 5 (z = -46.8, suspended 5.5 m above the Veuve River valley!) ---
 // Massive iron-bound road bumping post + red warning lantern + huge "ROAD ENDS" billboard!
 addBox(wood,2.3,.92,.44,0,deckY+.16,-46.9,0x5a432d)
 addBox(paint,2.1,.52,.10,0,deckY+.38,-46.66,0xb62c20) // bright red bumper strike-plate
 addBeam(wood,[-.75,deckY+.18,-44.6],[-.75,deckY+1.02,-46.8],.12,0x4c3724)
 addBeam(wood,[ .75,deckY+.18,-44.6],[ .75,deckY+1.02,-46.8],.12,0x4c3724)
 addBox(metal,.28,.34,.28,0,deckY+1.08,-46.9,0x242a30) // lantern housing
 const endLamp=new T.Mesh(new T.SphereGeometry(.14,12,10),redLampMat)
 endLamp.position.set(0,deckY+1.36,-46.9)
 host.add(endLamp);disposables.push(endLamp.geometry)

 // Giant crisp double-sided "ROAD ENDS / FAR ABUTMENT PENDING PAYMENT" billboard right at Bent 5!
 for(const sx of [-1.2,1.2])addBox(wood,.16,1.72,.16,sx,deckY+.16,-47.1,0x4a3624)
 addBox(wood,3.5,1.76,.12,0,deckY+1.82,-47.1,0x5a432d)
 const esGeo=new T.PlaneGeometry(3.32,1.60)
 const esFront=new T.Mesh(esGeo,endSignMat);esFront.position.set(0,deckY+2.70,-47.02)
 const esBack=new T.Mesh(esGeo,endSignMat);esBack.position.set(0,deckY+2.70,-47.18);esBack.rotation.y=PI
 host.add(esFront,esBack);disposables.push(esGeo)

 // --- D. ANIMATED CHAINED TREAD CART ("THE WAGONER’S FLYER") ON OAK PLANKS (localZ = +1.4) ---
 const carGrp=new T.Group()
 carGrp.position.set(0,deckY+.32,1.4)
 host.add(carGrp)
 const cw=[],cp=[],cm=[],cb=[]
 // Oak frame & oxblood-red side boards
 addBox(cw,1.72,.14,2.15,0,.22,0,0x6e5338)
 addBox(cp,1.76,.22,.10,0,.34, 1.04,0xb42c20)
 addBox(cp,1.76,.22,.10,0,.34,-1.04,0xb42c20)
 addBox(cp,.10,.22,2.15,-0.84,.34,0,0xb42c20)
 addBox(cp,.10,.22,2.15, 0.84,.34,0,0xb42c20)
 // Tusk finials and lashings on the crossbar trestle
 for(const s of [-1,1]){
  const x=s*.77
  addBeam(cw,[x,.34,-.91],[x,.85,-1.16],.072,0xe1cba7)
  addBeam(cw,[x,.85,-1.16],[x,1.06,-1.08],.042,0xf3e8c3)
  for(let i=0;i<3;i++)addBox(cb,.14,.035,.17,x,.6+i*.055,-1.06-i*.025,0x906329)
 }
 // Oak cheeks carry the windlass clear of the deck.
 for(const x of [-.48,.48]){
  addBox(cw,.14,.91,.16,x,.36,0,0x64402a)
  for(const end of [-1,1])addBeam(cw,[x,.36,end*.56],[x,1.07,0],.063,0x865032)
  addBox(cm,.17,.19,.19,x,1.09,0,0x392f28)
 }
 // Four oak wheels with iron hubs
 for(const wz of [-.72,.72]){
  addCyl(cm,.04,.04,1.62,0,.24-.81,wz,0x262c34,10,0,PI/2)
  for(const wx of [-.72,.72]){
   const rim=new T.TorusGeometry(.217,.033,6,16)
   rim.rotateY(PI/2);rim.translate(wx,.24,wz)
   addPart(cw,rim,0x87512c)
   for(let j=0;j<8;j++)addBeam(cw,[wx,.24,wz],[wx,.24+.22*cos(j*PI/4),wz+.22*sin(j*PI/4)],.018,0xb18854)
   addCyl(cm,.07,.07,.16,wx,.16,wz,0x4c5662,12,0,PI/2)
  }
 }
 addBatch(carGrp,cw,timberMat,disposables,true,true)
 addBatch(carGrp,cp,paintMat,disposables,true,true)
 addBatch(carGrp,cm,metalMat,disposables,true,true)
 addBatch(carGrp,cb,brassMat,disposables,true,false)
 // Crisp yellow side stencil plates ("THE WAGONER’S FLYER · CHAINED SHORT OF BENT 5!")
 const hcGeo=new T.PlaneGeometry(1.56,.46)
 const hcL=new T.Mesh(hcGeo,cartSignMat);hcL.position.set(-.90,.46,0);hcL.rotation.y=-PI/2
 const hcR=new T.Mesh(hcGeo,cartSignMat);hcR.position.set( .90,.46,0);hcR.rotation.y= PI/2
 carGrp.add(hcL,hcR);disposables.push(hcGeo)

 // A handspike wheel to either side of a rope drum. Turn both with the
 // spindle so the spokes pay out line as the cart tugs at its tether.
 const winch=new T.Group()
 winch.position.y=1.18
 carGrp.add(winch)
 const drum=[],rims=[],pins=[]
 addCyl(drum,.19,.19,.85,0,-.425,0,0x724429,14,0,PI/2)
 for(let i=-4;i<=4;i++){
  const rope=new T.TorusGeometry(.19,.039,5,14).rotateY(PI/2)
  addPart(drum,rope.translate(i*.08,0,0),i%2?0xbf9358:0xe1b573)
 }
 for(const side of [-1,1]){
  const x=side*.63
  addCyl(pins,.11,.11,.29,x,-.145,0,0x352d24,12,0,PI/2)
  addPart(rims,new T.TorusGeometry(.43,.046,6,20).rotateY(PI/2).translate(x,0,0),0xbd873b)
  for(let i=0;i<6;i++){
   const a=i*PI/3,c=cos(a),s=sin(a)
   addBeam(drum,[x,0,0],[x,.57*c,.57*s],.038,0x874a23)
   addBeam(rims,[x,.48*c,.48*s],[x,.52*c,.52*s],.046,0xe7b758)
  }
 }
 addBatch(winch,drum,timberMat,disposables,true,true)
 addBatch(winch,rims,brassMat,disposables,true,true)
 addBatch(winch,pins,metalMat,disposables,true,true)

 // Heavy padlocked iron safety chain bolting the cart's south axle firmly to a stout tie-post!
 addBox(wood,.22,1.05,.22,0,deckY+.12,3.45,0x4a3624)
 addBox(brass,.14,.18,.08,0,deckY+.78,3.32,0xd2a842) // oversized brass padlock!
 addBeam(metal,[0,deckY+.72,3.34],[0,deckY+.56,2.35],.038,0x242a32)

 // --- E. TOWERING 10.5 m BANNER MAST (west side of abutment at x=-3.4, z=-3.6) ---
 const smX=-3.4,smZ=-3.6
 addBox(stone,1.35,.55,1.35,smX,-.12,smZ,0xe2dbd1)
 addBox(wood,.28,10.2,.28,smX,.35,smZ,0x634932) // tall road signal mast
 addBox(metal,.32,.65,.32,smX,.35,smZ,0x282e36) // iron base boot
 addCyl(brass,.16,.16,.24,smX,10.55,smZ,0xcfa442,12) // brass finial pinnacle
 // Iron climbing ladder up the west face of the mast
 for(const dz of [-.16,.16])addBox(metal,.035,9.6,.035,smX-.26,.55,smZ+dz,0x282e36)
 for(let ly=.9;ly<9.9;ly+=.46)addBox(metal,.03,.03,.34,smX-.26,ly,smZ,0x363e48)
 // Signal lamp bracket & glowing coloured lenses (red top danger lamp + green lower clear lamp)
 addBox(metal,.45,.42,.42,smX+.28,9.25,smZ,0x242a30)
 const semRed=new T.Mesh(new T.SphereGeometry(.14,12,10),redLampMat)
 semRed.position.set(smX+.48,9.46,smZ)
 addBox(metal,.45,.42,.42,smX+.28,7.85,smZ,0x242a30)
 const semGrn=new T.Mesh(new T.SphereGeometry(.14,12,10),grnLampMat)
 semGrn.position.set(smX+.48,8.06,smZ)
 host.add(semRed,semGrn);disposables.push(semRed.geometry,semGrn.geometry)

 // The watch raises one standard while lowering the other. Split tails
 // and folds distinguish them even if neither lantern can be seen.
 addBox(wood,3.86,.14,.16,smX,10.21,smZ,0x553925)
 const standard=(side,colour,trim)=>{
  const grp=new T.Group(),cloth=[]
  host.add(grp)
  grp.position.set(smX+side*1.13,0,smZ+.14)
  for(const dx of [-.57,.57])addBeam(wood,[grp.position.x+dx,1,grp.position.z],[grp.position.x+dx,10.28,grp.position.z],.019,0xab8355)
  addBox(cloth,1.25,.074,.076,0,0,0,0x634428)
  for(let i=0;i<11;i++){
   const x=(i-5)*.096,z=.062*sin(i*1.26),tip=1.65+Math.abs(i-5)*.098
   addBox(cloth,.103,tip,.064,x,-tip,z,colour)
   addBox(cloth,.108,.18,.074,x,-.82+Math.abs(i-5)*.08,z,trim)
  }
  addBatch(grp,cloth,paintMat,disposables,true,true)
  return grp
 }
 const stop=standard(-1,0xa4231b,0xf7deaa),go=standard(1,0x366042,0xf0b33f)
 stop.position.y=10;go.position.y=5.75

 // Ground-level iron signal throw lever beside the mast (at local x=-3.1, z=-4.2)
 addBox(metal,.52,.42,.24,smX+.35,.04,smZ-.65,0x2c333c)
 const hoistLever=new T.Group()
 hoistLever.position.set(smX+.35,.42,smZ-.65)
 host.add(hoistLever)
 {
  const lm=[],lp=[]
  addCyl(lm,.026,.032,1.18,0,.58,0,0x343c46,8)
  addCyl(lp,.045,.040,.28,0,1.14,0,0xc42e20,10)
  addBatch(hoistLever,lm,metalMat,disposables,true,true)
  addBatch(hoistLever,lp,paintMat,disposables,true,true)
 }

 // Merge static batches
 addBatch(host,wood,timberMat,disposables,true,true)
 addBatch(host,paint,paintMat,disposables,true,true)
 addBatch(host,metal,metalMat,disposables,true,true)
 addBatch(host,brass,brassMat,disposables,true,false)
 addBatch(host,stone,stoneMat,disposables,true,true)

 // --- F. Live Animation: Road standards + Tread Cart Walking Beam ---
 let lastTurn=-1,winchStart=-99,hoistBlend=0
 chainTurn(kit,({g,state})=>{
  const t=g?.w?.time||0
  const sState=state?.state||{}
  const roadClear=(Number(sState['veuve-flagmans-trestle.semaphore']||0)%2===1)||!!sState['veuve-flagmans-trestle.demo-active']
  const target=roadClear?1:0
  hoistBlend+=(target-hoistBlend)*.09
  stop.position.y=10-hoistBlend*4.25
  go.position.y=5.75+hoistBlend*4.25
  hoistLever.rotation.x=(hoistBlend-.5)*.72
  redLampMat.emissiveIntensity=roadClear?.18:.95
  grnLampMat.emissiveIntensity=roadClear?.95:.18

  const turn=Number(sState['veuve-flagmans-trestle.pump']||0)
  if(turn!==lastTurn){if(lastTurn>=0)winchStart=t;lastTurn=turn}
  const forceDemo=!!sState['veuve-flagmans-trestle.demo-active']
  const age=forceDemo?1.6:(t-winchStart)
  const winding=forceDemo||(age>=0&&age<5.5)
  if(winding){
   const env=forceDemo?1:sin(min(1,age/5.5)*PI)
   winch.rotation.x=-abs(sin(t*3.6))*.74*env
   // Tiny tug against the iron safety chain!
   carGrp.position.z=1.4-abs(sin(t*3.6))*.14*env
  }else{
   winch.rotation.x=sin(t*.7)*.04
   carGrp.position.z=1.4
  }
 })

 onKitClose(kit,()=>{
  host.removeFromParent()
  for(const d of disposables)d.dispose()
 })
}

// 2. Bespoke Walkable Keeper’s Watchbox (Road Guild Crossing Shanty, open:true, zero generic bed/rug!)
export function wagonerWatchBox(kit,bldg,y){
 const spec=buildingSpec(bldg)
 const W=spec.w,D=spec.d,H=spec.h,hw=W*.5,hd=D*.5
 const dw=1.12,dh=2.08
 const host=new T.Group()
 host.name="Zotique’s Watch House"
 host.position.set(bldg.x,y,bldg.z)
 host.rotation.y=bldg.a||0
 kit.root.add(host)

 const disposables=[]
 const timberMat=sharedTimberMaterial()
 const paintMat=sharedPaintedWoodMaterial()
 const metalMat=sharedMetalMaterial()
 const brassMat=sharedBrassMaterial()
 const stoneMat=graniteMasonry({vertexColors:true})
 const roofMat=sharedTinRoofMaterial()
 const {wall:inWallMat,floor:inFloorMat}=getWatchboxInteriorMats()

 const fasciaMat=new T.MeshStandardMaterial({map:getFasciaTex(),roughness:.74,metalness:.04,name:'watchbox-fascia'})
 const ruleMat=new T.MeshStandardMaterial({map:getRuleBookTex(),roughness:.80,metalness:0,name:'watchbox-rules'})
 const clockMat=new T.MeshStandardMaterial({map:getClockFaceTex(),roughness:.44,metalness:.08,name:'watchbox-clock'})
 const glassMat=new T.MeshStandardMaterial({color:0xb8d4e6,roughness:.18,metalness:.14,transparent:true,opacity:.32,name:'watchbox-glass'})
 const lampRedMat=new T.MeshStandardMaterial({color:0xff4c38,emissive:0xff2c1a,emissiveIntensity:.85,roughness:.18,name:'watchbox-lan-red'})
 const lampGrnMat=new T.MeshStandardMaterial({color:0x4ce874,emissive:0x22c850,emissiveIntensity:.85,roughness:.18,name:'watchbox-lan-grn'})
 const lampAmbMat=new T.MeshStandardMaterial({color:0xffca54,emissive:0xffa624,emissiveIntensity:.85,roughness:.18,name:'watchbox-lan-amb'})
 const emberMat=new T.MeshStandardMaterial({color:0xff6620,emissive:0xff400c,emissiveIntensity:1.15,roughness:.62,name:'watchbox-ember'})
 const ceilingLampMat=new T.MeshStandardMaterial({color:0xfff0c4,emissive:0xffcc62,emissiveIntensity:.85,roughness:.16,name:'watchbox-lamp-globe'})
 disposables.push(fasciaMat,ruleMat,clockMat,glassMat,lampRedMat,lampGrnMat,lampAmbMat,emberMat,ceilingLampMat)

 const wood=[],paint=[],metal=[],brass=[],stone=[],copper=[],inWall=[],inFloor=[]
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

 // --- A. Foundation Plinth (top kept cleanly at y=+0.02 so zero Z-fighting with interior floor y=0.02..0.10!) ---
 addBox(stone,W+.28,1.12,D+.28,0,-1.10,0,0xe6dfd6)
 addBox(stone,dw+.52,.44,.50,0,-.34,hd+.25,0xeee8de)
 addBox(inFloor,W-.22,.08,D-.22,0,.02,0,0xffffff)
 const flY=.10

 // --- B. Exterior Mustard-Ochre Clapboard Shell with Oxblood-Maroon Trim & Interior Pine Lining ---
 const extCol=0xc8983e,trimCol=0x5c1f1a
 const wt=.14
 // Back wall (-z)
 addBox(paint,W,H,wt,0,flY,-hd+wt*.5,extCol)
 addBox(inWall,W-.28,H,.06,0,flY,-hd+.17,0xffffff)
 // Left (-x) and Right (+x) walls with wide lookout windows
 const winFrame=(cx,cz,ry)=>{
  addBox(paint,1.22,.10,.16,cx,flY+.88,cz,trimCol,ry)
  addBox(paint,1.22,.10,.16,cx,flY+2.00,cz,trimCol,ry)
  addBox(paint,.10,1.08,.16,cx-(ry?0:.56),flY+.96,cz-(ry?.56:0),trimCol,ry)
  addBox(paint,.10,1.08,.16,cx+(ry?0:.56),flY+.96,cz+(ry?.56:0),trimCol,ry)
  addBox(paint,.05,1.04,.06,cx,flY+.96,cz,0xf2ead6,ry)
  addBox(paint,1.10,.05,.06,cx,flY+1.48,cz,0xf2ead6,ry)
  const gp=new T.Mesh(new T.PlaneGeometry(1.06,1.02),glassMat)
  gp.position.set(cx,flY+1.48,cz);gp.rotation.y=ry
  host.add(gp);disposables.push(gp.geometry)
 }
 for(const sx of [-1,1]){
  const wx=sx*(hw-wt*.5),ix=sx*(hw-.17)
  addBox(paint,wt,.92,D,wx,flY,0,extCol)
  addBox(paint,wt,H-2.04,D,wx,flY+2.04,0,extCol)
  addBox(paint,wt,1.12,D*.5-.58,wx,flY+.92,-(hd-(D*.5-.58)*.5),extCol)
  addBox(paint,wt,1.12,D*.5-.58,wx,flY+.92, (hd-(D*.5-.58)*.5),extCol)
  addBox(inWall,.06,.92,D-.28,ix,flY,0,0xffffff)
  addBox(inWall,.06,H-2.04,D-.28,ix,flY+2.04,0,0xffffff)
  addBox(inWall,.06,1.12,D*.5-.62,ix,flY+.92,-(hd-.14-(D*.5-.62)*.5),0xffffff)
  addBox(inWall,.06,1.12,D*.5-.62,ix,flY+.92, (hd-.14-(D*.5-.62)*.5),0xffffff)
  winFrame(wx,0,PI/2)
 }
 // Front wall (+z, facing EAST toward the road & crossing gates!) with wide doorway + front lookout panes
 const sideW=(W-dw)*.5
 for(const sx of [-1,1]){
  const cx=sx*(dw*.5+sideW*.5)
  addBox(paint,sideW,.94,wt,cx,flY,hd-wt*.5,extCol)
  addBox(paint,sideW,H-2.02,wt,cx,flY+2.02,hd-wt*.5,extCol)
  addBox(paint,.28,1.08,wt,sx*(hw-.14),flY+.94,hd-wt*.5,extCol)
  addBox(paint,.28,1.08,wt,sx*(dw*.5+.14),flY+.94,hd-wt*.5,extCol)
  addBox(inWall,sideW-.14,.94,.06,sx*(dw*.5+(sideW-.14)*.5),flY,hd-.17,0xffffff)
  addBox(inWall,sideW-.14,H-2.02,.06,sx*(dw*.5+(sideW-.14)*.5),flY+2.02,hd-.17,0xffffff)
  addBox(inWall,.28,1.08,.06,sx*(hw-.18),flY+.94,hd-.17,0xffffff)
  addBox(inWall,.28,1.08,.06,sx*(dw*.5+.14),flY+.94,hd-.17,0xffffff)
  const wPane=sideW-.56
  if(wPane>.35){
   const gp=new T.Mesh(new T.PlaneGeometry(wPane,1.02),glassMat)
   gp.position.set(cx,flY+1.48,hd-wt*.5)
   host.add(gp);disposables.push(gp.geometry)
   addBox(paint,wPane+.12,.08,.16,cx,flY+.90,hd-wt*.5,trimCol)
   addBox(paint,wPane+.12,.08,.16,cx,flY+1.98,hd-wt*.5,trimCol)
  }
 }
 addBox(paint,dw+.24,H-dh,wt,0,flY+dh,hd-wt*.5,extCol)
 addBox(inWall,dw+.24,H-dh,.06,0,flY+dh,hd-.17,0xffffff)
 // Maroon corner boards & door casing
 for(const sx of [-1,1])for(const sz of [-1,1])addBox(paint,.16,H+.06,.16,sx*(hw+.01),flY,sz*(hd+.01),trimCol)
 addBox(paint,dw+.22,.11,.18,0,flY+dh,hd-.05,trimCol)
 for(const sx of [-1,1])addBox(paint,.10,dh,.18,sx*(dw*.5+.04),flY,hd-.05,trimCol)

 // Painted timber fascia board over the front door ("WAGONER’S WATCHBOX NO. 4")
 addBox(paint,3.3,.56,.08,0,flY+H-.28,hd+.07,trimCol)
 const fcGeo=new T.PlaneGeometry(3.16,.46)
 const fcM=new T.Mesh(fcGeo,fasciaMat);fcM.position.set(0,flY+H,hd+.12)
 host.add(fcM);disposables.push(fcGeo)

 // Swinging oxblood-maroon front door wired to kit.doors
 const pivot=new T.Group()
 pivot.position.set(-dw*.5,flY,hd-.06)
 host.add(pivot)
 const dp=[],db=[]
 addBox(dp,dw-.06,dh-.04,.07,dw*.5-.03,0,0,0x6e241c)
 addBox(dp,.82,.74,.09,dw*.5-.03,1.12,0,0x823026)
 addBox(dp,.82,.68,.09,dw*.5-.03,.24,0,0x5a1c16)
 addCyl(db,.036,.036,.09,dw-.18,1.02,0,0xcda242,10,PI/2)
 addBatch(pivot,dp,paintMat,disposables,true,true)
 addBatch(pivot,db,brassMat,disposables,true,false)
 if(kit.doors)kit.doors.push({pivot,x:bldg.x+sin(bldg.a||0)*hd,z:bldg.z+cos(bldg.a||0)*hd,open:0})

 // Gable corrugated-iron roof + exposed rafters + smoking cast-iron stovepipe
 const roofPitch=.46,ridgeH=hw*Math.tan(roofPitch)
 const slopeLen=Math.hypot(hw+.48,ridgeH+.20)
 for(const sx of [-1,1]){
  const rg=new T.BoxGeometry(slopeLen,.10,D+.92)
  rg.rotateZ(-sx*roofPitch)
  rg.translate(sx*(hw*.5+.08),flY+H+ridgeH*.5+.04,0)
  addPart(copper,rg,0xd8e0e6)
  // Interior ceiling timber rafters
  const ig=new T.BoxGeometry(slopeLen-.35,.06,D-.18)
  ig.rotateZ(-sx*roofPitch)
  ig.translate(sx*(hw*.5-.02),flY+H+ridgeH*.5-.07,0)
  addPart(wood,ig,0x5e452e)
 }
 for(const gz of [-hd+.07,hd-.07]){
  const sh=new T.Shape()
  sh.moveTo(-hw,0);sh.lineTo(hw,0);sh.lineTo(0,ridgeH);sh.closePath()
  const gg=new T.ExtrudeGeometry(sh,{depth:.12,bevelEnabled:false})
  gg.translate(0,flY+H,gz-.06)
  addPart(paint,gg,trimCol)
 }
 for(const tz of [-1.25,0,1.25])addBox(wood,W-.26,.13,.14,0,flY+H-.08,tz,0x4c3622)
 // Smoking stovepipe rising out of the back-left (southwest) corner above the stove!
 const stX=-hw+.72,stZ=-hd+.72
 addCyl(metal,.09,.10,2.86,stX,flY+1.04,stZ,0x252b32,12)
 addCyl(metal,.19,.11,.16,stX,flY+3.88,stZ,0x343c46,12)
 if(kit.chimneys){
  const a=bldg.a||0,ca=cos(a),sa=sin(a)
  kit.chimneys.push({x:bldg.x+stX*ca+stZ*sa,y:y+flY+3.95,z:bldg.z-stX*sa+stZ*ca,always:true})
 }

 // --- C. BESPOKE CARRIERS WATCHBOX INTERIOR (ZERO GENERIC BED OR RUG!) ---
 // The gate tolls are weighed here. The two pans hang clear of the counter.
 const lvX=1.35,lvZ=hd-.52
 addBox(wood,1.34,.52,.39,lvX,flY,lvZ,0x633821)
 addBox(wood,1.42,.08,.46,lvX,flY+.52,lvZ,0x422619)
 addCyl(brass,.027,.06,.82,lvX,flY+.6,lvZ,0xc99f42)
 addBox(brass,.97,.05,.05,lvX,flY+1.32,lvZ,0xd9a540)
 const addBeam=(parts,a,b,r,c)=>addPart(parts,beamGeo(a,b,r),c)
 for(const s of [-1,1]){
  const x=lvX+s*.43
  addCyl(brass,.172,.104,.063,x,flY+.79,lvZ,0xc58f37)
  for(let i=0;i<3;i++){
   const a=i*2*PI/3
   addBeam(metal,[x,flY+1.32,lvZ],[x+.16*cos(a),flY+.85,lvZ+.16*sin(a)],.008,0x483322)
  }
  addBox(metal,.078,.52,.41,x,flY,lvZ,0x372c28)
 }
 for(let i=0;i<4;i++)addCyl(metal,.04,.055,.068+.022*i,lvX-.21+.14*i,flY+.6,lvZ+.12,0x503627,8)

 // 2) Framed OATH OF THE ROAD & Live Ticking Brass guild Regulator Wall Clock on Back Wall (-z)!
 const bkZ=-hd+.22
 addBox(wood,1.62,1.10,.06,-.28,flY+1.10,bkZ,0x4a3422)
 const rbGeo=new T.PlaneGeometry(1.48,.98)
 const rbM=new T.Mesh(rbGeo,ruleMat);rbM.position.set(-.28,flY+1.65,bkZ+.04)
 host.add(rbM);disposables.push(rbGeo)

 // Regulator Clock mounted on back-right wall with brass bezel & live rotating hands!
 const ckX=1.22,ckY=flY+1.72,ckZ=bkZ+.04
 addCyl(wood,.38,.38,.09,ckX,ckY-.02,ckZ-.02,0x4f3520,20,PI/2)
 addCyl(brass,.34,.34,.11,ckX,ckY-.02,ckZ-.01,0xcfa442,20,PI/2)
 const ckFace=new T.Mesh(new T.CircleGeometry(.30,24),clockMat)
 ckFace.position.set(ckX,ckY,ckZ+.05)
 host.add(ckFace);disposables.push(ckFace.geometry)
 const minHand=new T.Mesh(new T.BoxGeometry(.022,.22,.015),metalMat)
 minHand.geometry.translate(0,.09,0)
 minHand.position.set(ckX,ckY,ckZ+.065)
 const hrHand=new T.Mesh(new T.BoxGeometry(.030,.14,.015),metalMat)
 hrHand.geometry.translate(0,.05,0)
 hrHand.position.set(ckX,ckY,ckZ+.062)
 host.add(minHand,hrHand);disposables.push(minHand.geometry,hrHand.geometry)

 // 3) Flag & Adlake Brass Signal Lantern Rack along Left (-x / south) wall: 12 rolled flags + 6 glowing lanterns!
 const lfX=-hw+.22
 addBox(wood,.08,1.52,2.45,lfX,flY+.66,.22,0x5a422c)
 addBox(wood,.22,.07,2.45,lfX+.10,flY+1.82,.22,0x6e5138) // lantern shelf
 addBox(wood,.14,.07,2.45,lfX+.08,flY+1.06,.22,0x6e5138) // flag rack bar
 const flagCols=[0xc42c20,0x2a7a3e,0xf0ead6]
 for(let i=0;i<12;i++){
  const fz=-.88+i*.20
  addCyl(wood,.014,.014,.92,lfX+.11,flY+.68,fz,0x8c6842,6)
  addCyl(paint,.032,.032,.46,lfX+.11,flY+1.12,fz,flagCols[i%3],8) // rolled signal flag!
 }
 const lanMats=[lampRedMat,lampGrnMat,lampAmbMat]
 for(let i=0;i<6;i++){
  const lz=-.78+i*.40
  addCyl(brass,.095,.11,.08,lfX+.14,flY+1.89,lz,0xcfa442,10) // brass Adlake base
  addCyl(brass,.085,.07,.07,lfX+.14,flY+2.14,lz,0xcfa442,10) // brass dome cap
  const gl=new T.Mesh(new T.CylinderGeometry(.068,.068,.18,10),lanMats[i%3])
  gl.position.set(lfX+.14,flY+2.05,lz)
  host.add(gl);disposables.push(gl.geometry)
 }

 // 4) Ledger Desk along Right (+x / north) wall (find 'flagman-whistle' sits right here!)
 const dkX=hw-.78,dkZ=-.35
 addBox(wood,1.08,.07,1.95,dkX,flY+.72,dkZ,0x6e5034)
 for(const dx of [-.44,.44])for(const dz of [-.86,.86])addBox(wood,.08,.72,.08,dkX+dx,flY,dkZ+dz,0x543c26)
 // A goose quill beside the watch ledger and its brass inkpot.
 addBox(wood,.31,.043,.41,dkX,flY+.79,dkZ-.38,0x422d1c)
 addBox(wood,.29,.03,.38,dkX,flY+.833,dkZ-.38,0xe1c697)
 addCyl(brass,.05,.07,.11,dkX-.21,flY+.79,dkZ-.4,0xd2a842,10)
 addBeam(wood,[dkX-.21,flY+.87,dkZ-.4],[dkX-.09,flY+1.21,dkZ-.42],.008,0x634934)
 for(let i=0;i<8;i++)addBeam(wood,[dkX-.16+i*.009,flY+1+i*.026,dkZ-.41],[dkX-.09+i*.003,flY+1.05+i*.025,dkZ-.41],.014,0xede1bc)
 // Brass signal whistle copper (for the 'flagman-whistle' find!) + copper lunch pail
 addBox(brass,.22,.11,.15,dkX-.05,flY+.79,dkZ+.05,0xcfa442)
 addBox(metal,.24,.18,.16,dkX+.12,flY+.79,dkZ+.52,0x485460)
 // Timber stool pulled up to the ledger desk
 addCyl(wood,.20,.20,.05,dkX-.78,flY+.48,dkZ-.10,0x6e5034,12)
 for(let li=0;li<3;li++){
  const a=li*PI*2/3
  addCyl(wood,.024,.020,.50,dkX-.78+cos(a)*.12,flY,dkZ-.10+sin(a)*.12,0x523b26,6)
 }

 // 5) Roaring Cast-Iron Stove in back-left (-x,-z) corner with steaming copper teapot!
 addBox(stone,1.08,.08,1.08,stX,flY,stZ,0xcac4bc) // stone hearth pad
 addCyl(metal,.28,.32,.96,stX,flY+.08,stZ,0x22272e,14)
 addCyl(metal,.34,.34,.08,stX,flY+1.04,stZ,0x2c333c,14)
 const emb=new T.Mesh(new T.BoxGeometry(.18,.14,.05),emberMat)
 emb.position.set(stX+.24,flY+.46,stZ+.18);emb.rotation.y=.65
 host.add(emb);disposables.push(emb.geometry)
 addCyl(metal,.09,.11,.14,stX+.18,flY+1.12,stZ+.14,0x86909a,10) // copper teapot beside stovepipe!
 addBox(metal,.34,.32,.28,stX+.64,flY+.04,stZ+.16,0x2a3038) // coal scuttle

 // Hanging brass lamp lifted cleanly high under rafters
 addCyl(metal,.014,.014,.32,0,flY+H-.16,.18,0x242a30,6)
 addCyl(brass,.22,.08,.12,0,flY+H-.34,.18,0xcfa442,12)
 const globe=new T.Mesh(new T.SphereGeometry(.095,12,10),ceilingLampMat)
 globe.position.set(0,flY+H-.44,.18)
 host.add(globe);disposables.push(globe.geometry)

 addBatch(host,wood,timberMat,disposables,true,true)
 addBatch(host,paint,paintMat,disposables,true,true)
 addBatch(host,metal,metalMat,disposables,true,true)
 addBatch(host,brass,brassMat,disposables,true,false)
 addBatch(host,stone,stoneMat,disposables,true,true)
 addBatch(host,copper,roofMat,disposables,true,true)
 addBatch(host,inWall,inWallMat,disposables,false,true)
 addBatch(host,inFloor,inFloorMat,disposables,false,true)

 // Live ticking Regulator Clock hands!
 chainTurn(kit,({g})=>{
  const t=g?.w?.time||0
  minHand.rotation.z=-(t*.045)
  hrHand.rotation.z=-(PI*0.71+t*.0038) // hovers eternally near 4:15!
 })

 onKitClose(kit,()=>{
  host.removeFromParent()
  for(const d of disposables)d.dispose()
 })
}

// 3. Custom Yard Prop: Animated Twin Crossing Gates + Guild Board + Bell + Timetable +
//    Team Bells + the king’s road Signboard + Plank Stacks & Shield Granite Boulders!
export function veuveTrestleYard(kit,pr){
 const gnd=(x,z)=>kit.ground?kit.ground(x,z):0
 const host=new T.Group()
 host.name="Wagoner’s Trestle Crossing & Yard"
 host.position.set(0,0,0)
 kit.root.add(host)

 const disposables=[]
 const timberMat=sharedTimberMaterial()
 const paintMat=sharedPaintedWoodMaterial()
 const metalMat=sharedMetalMaterial()
 const brassMat=sharedBrassMaterial()
 const stoneMat=sharedWildRock()

 const ttMat=new T.MeshStandardMaterial({map:getTimetableTex(),roughness:.74,metalness:.02,name:'trestle-timetable'})
 const roadSignMat=new T.MeshStandardMaterial({map:getRoadSignTex(),roughness:.72,metalness:.04,name:'trestle-road-sign'})
 const cbGuildMat=new T.MeshStandardMaterial({map:getGuildBoardTex('CARRIERS'),roughness:.68,metalness:.02,name:'trestle-guild'})
 const cbCrossMat=new T.MeshStandardMaterial({map:getGuildBoardTex('CROSSING'),roughness:.68,metalness:.02,name:'trestle-cb-cross'})
 disposables.push(ttMat,roadSignMat,cbGuildMat,cbCrossMat)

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
  g.translate(x,yy+h*.5,z)
  addPart(arr,g,col)
 }
 const addBeam=(arr,a,b,rad,col)=>{
  const g=beamGeo(new T.Vector3(...a),new T.Vector3(...b),rad)
  addPart(arr,g,col)
 }

 // --- A. Twin Animated Oak Toll Bars straddling the roadway at z = +11.5! ---
 const gateZ=11.5
 const makeGate=(gx,dir)=>{
  const gy=gnd(gx,gateZ)
  addBox(stone,.76,.32,.76,gx,gy-.10,gateZ,0xb9aca1)
  addBox(metal,.36,1.25,.36,gx,gy+.18,gateZ,0x2a313a) // cast-iron gate pedestal
  addBox(brass,.22,.16,.22,gx,gy+1.43,gateZ,0xcfa442) // brass finial cap
  const armGrp=new T.Group()
  armGrp.position.set(gx,gy+1.14,gateZ)
  host.add(armGrp)
  const ap=[],am=[]
  // Iron counterweight and a red-bound oak bar with the keeper’s tusk marks.
  addCyl(am,.18,.18,.16,-dir*.55,0,0,0x242a32,12,0,PI/2)
  addBox(am,.68,.12,.10,-dir*.28,-.06,0,0x343c46)
  addBox(ap,4.1,.18,.14,dir*2.05,-.09,0,0x774021)
  for(const step of [.18,1.45,2.77,3.95]){
   addBox(ap,.28,.205,.154,dir*step,-.1025,0,0x992923)
   for(const f of [-1,1])addBox(ap,.034,.18,.164,dir*step+f*.048,-.09,0,0xf2cd89,0,0,-f*.44)
  }
  addBatch(armGrp,ap,paintMat,disposables,true,true)
  addBatch(armGrp,am,metalMat,disposables,true,true)
  return armGrp
 }
 const gateW=makeGate(0.6, 1) // west pedestal swings EAST across road
 const gateE=makeGate(6.4,-1) // east pedestal swings WEST across road

 // Two painted guild boards on oak, with curved tusks bracketing the bell.
 const cbX=-.55,cbZ=12.6,cbY=gnd(cbX,cbZ)
 addBox(wood,.18,4.1,.18,cbX,cbY-.10,cbZ,0x523420)
 const cbGeo=new T.PlaneGeometry(1.88,.36)
 for(const [mat,h] of [[cbGuildMat,3.38],[cbCrossMat,2.95]]){
  addBox(wood,1.96,.41,.23,cbX,cbY+h-.205,cbZ,0x663615)
  for(const f of [-1,1]){
   const face=new T.Mesh(cbGeo,mat)
   face.position.set(cbX,cbY+h,cbZ+f*.119)
   face.rotation.y=f<0?PI:0
   host.add(face)
  }
 }
 for(const f of [-1,1]){
  const foot=cbX+f*.74,tip=cbX+f*.93
  addBeam(paint,[foot,cbY+3.55,cbZ],[tip,cbY+3.86,cbZ],.086,0xe6c896)
  addBeam(paint,[tip,cbY+3.86,cbZ],[tip-f*.08,cbY+4.12,cbZ],.05,0xffedc4)
 }
 disposables.push(cbGeo)
 // Animated clanging brass crossing bell atop the guild post!
 const bellGrp=new T.Group()
 bellGrp.position.set(cbX,cbY+4.05,cbZ)
 host.add(bellGrp)
 {
  const bb=[]
  addCyl(bb,.08,.22,.26,0,-.22,0,0xd4aa42,14)
  addBatch(bellGrp,bb,brassMat,disposables,true,false)
 }

 // --- B. Huge Crisp Chalked "GANDER CARAVAN TIMETABLE" Board facing the yard & road (at x=-4.4, z=12.8) ---
 const ttX=-4.4,ttZ=12.8,ttY=gnd(ttX,ttZ)
 for(const dx of [-1.02,1.02])addBox(wood,.14,2.45,.14,ttX+dx,ttY-.12,ttZ,0x523c28)
 addBox(wood,2.38,1.50,.10,ttX,ttY+1.02,ttZ,0x483422,.24)
 const ttGeo=new T.PlaneGeometry(2.24,1.38)
 const tnX=sin(.24)*.058,tnZ=cos(.24)*.058
 const ttF=new T.Mesh(ttGeo,ttMat);ttF.position.set(ttX+tnX,ttY+1.77,ttZ+tnZ);ttF.rotation.y=.24
 const ttB=new T.Mesh(ttGeo,ttMat);ttB.position.set(ttX-tnX,ttY+1.77,ttZ-tnZ);ttB.rotation.y=PI+.24
 host.add(ttF,ttB);disposables.push(ttGeo)

 // A rack of small team bells. Each team wears a different pitch.
 const tpX=-9,tpZ=2.8,tpY=gnd(tpX,tpZ)
 for(const s of [-1,1])addCyl(wood,.086,.105,2.56,tpX+s*.78,tpY-.14,tpZ,0x5e4730,9)
 addBox(wood,2.02,.17,.19,tpX,tpY+2.28,tpZ,0x523d28)
 for(let i=-2;i<=2;i++){
  const x=tpX+i*.286,y=tpY+1.53+i*.074
  addBeam(wood,[x,tpY+2.34,tpZ],[x,y,tpZ],.02,0x956232)
  addCyl(metal,.065,.13,.2,x,y,tpZ,0xc68948,10)
  addCyl(metal,.14,.14,.041,x,y,tpZ,0xe1b465,10)
  addCyl(metal,.032,.042,.092,x,y-.081,tpZ,0x493932,7)
 }

 // --- D. Tall Whitewashed Road Whistling-Post & Scrolled-Iron Hanging Guild Sign (x=-17.5, z=9.0) ---
 {
  const whMat=new T.MeshStandardMaterial({map:getWhistleTex(),roughness:.72,name:'trestle-whistle-post'})
  const wpMat=new T.MeshStandardMaterial({map:getWaitPlaqueTex(),roughness:.76,name:'trestle-wait-plaque'})
  disposables.push(whMat,wpMat)

  const rsX=-17.5,rsZ=9.0,rsY=gnd(rsX,rsZ)
  // Tall whitewashed road post with maroon pinnacle + scrolled wrought-iron gallows arm!
  addBox(stone,.76,.48,.76,rsX,rsY-.16,rsZ-1.45,0xb9aca1)
  addBox(paint,.24,4.25,.24,rsX,rsY+.18,rsZ-1.45,0xf4efe0)
  addBox(paint,.32,.18,.32,rsX,rsY+4.42,rsZ-1.45,0x6e1e18)
  addCyl(brass,.07,.10,.34,rsX,rsY+4.60,rsZ-1.45,0xcfa442,10)
  // Wrought-iron horizontal gallows arm + diagonal scroll brace suspending the guild board!
  addBox(metal,.09,.10,3.35,rsX,rsY+3.46,rsZ+.20,0x242a32)
  addBeam(metal,[rsX,rsY+2.42,rsZ-1.35],[rsX,rsY+3.48,rsZ-.35],.045,0x242a32)
  for(const hz of [-.95,.95])addBox(metal,.05,.38,.05,rsX,rsY+3.12,rsZ+.35+hz,0x2c333c)
  addBox(paint,.12,1.44,2.88,rsX,rsY+1.74,rsZ+.35,0x5c1e18)
  const rsGeo=new T.PlaneGeometry(2.74,1.32)
  const rsW=new T.Mesh(rsGeo,roadSignMat);rsW.position.set(rsX-.07,rsY+2.46,rsZ+.35);rsW.rotation.y=-PI/2
  const rsE=new T.Mesh(rsGeo,roadSignMat);rsE.position.set(rsX+.07,rsY+2.46,rsZ+.35);rsE.rotation.y= PI/2
  host.add(rsW,rsE);disposables.push(rsGeo)

  // White-and-black road Whistling Post ("W · BLOW ANYWAY") standing beside the drive at (-17.5, 11.8)!
  const wx=-17.5,wz=11.8,wy=gnd(wx,wz)
  addBox(paint,.22,1.72,.38,wx,wy-.10,wz,0xf4f0e2)
  const whGeo=new T.PlaneGeometry(.34,.72)
  const whW=new T.Mesh(whGeo,whMat);whW.position.set(wx-.12,wy+1.22,wz);whW.rotation.y=-PI/2
  const whE=new T.Mesh(whGeo,whMat);whE.position.set(wx+.12,wy+1.22,wz);whE.rotation.y= PI/2
  host.add(whW,whE);disposables.push(whGeo)

  // --- D2. MOSSY LAST SPRING COACH PASSENGERS, LEATHER TRUNKS, BRASS BIRDCAGE & UMBRELLA! (-5.6, 17.6) ---
  const px=-5.6,pz=17.6,py=gnd(px,pz)
  // Low creosote timber waiting platform + canopy shelter posts & sloped maroon copper awning!
  addBox(wood,4.6,.24,2.25,px,py-.04,pz,0x644a32)
  for(const ox of [-2.05,2.05]){
   addBox(wood,.14,2.55,.14,px+ox,py+.18,pz+.94,0x543d29)
   addBox(wood,.14,2.25,.14,px+ox,py+.18,pz-.86,0x543d29)
  }
  // Sloped coach canopy roof over the waiting bench (faces north -Z toward crossing gates!)
  addBox(paint,4.9,.12,2.55,px,py+2.48,pz+.04,0x6e1e18,0,-.15,0)
  // Slatted waiting bench along back of platform
  addBox(wood,3.6,.08,.54,px,py+.66,pz+.58,0x785a3d)
  addBox(wood,3.6,.46,.07,px,py+.82,pz+.84,0x725438)
  for(const lx of [-1.5,0,1.5])addBox(wood,.09,.48,.48,px+lx,py+.20,pz+.58,0x523b26)
  // Forgotten LAST SPRING passenger luggage: strapped coach trunk, leather valise, brass birdcage & black umbrella!
  addBox(paint,.94,.52,.56,px-1.18,py+.20,pz-.18,0x583c28,.16) // coach trunk
  addBox(brass,.98,.05,.60,px-1.18,py+.48,pz-.18,0xc69d40,.16) // brass trunk clasp band
  addBox(paint,.56,.40,.24,px-.38,py+.20,pz-.22,0x7a482b,-.24) // strapped leather suitcase
  addBox(paint,.42,.28,.22,px-1.14,py+.72,pz-.18,0x3c5238,.42) // mossy hatbox on trunk!
  // Gleaming brass domed birdcage resting on the waiting bench!
  const bcX=px+.86,bcZ=pz+.52
  addCyl(brass,.18,.20,.05,bcX,py+.74,bcZ,0xcfa442,14)
  addCyl(brass,.17,.17,.36,bcX,py+.78,bcZ,0xd6ae4c,8)
  addCyl(brass,.05,.18,.14,bcX,py+1.14,bcZ,0xcfa442,12)
  // Forgotten black umbrella leaning against the bench end
  addBeam(metal,[px+1.52,py+.22,pz+.24],[px+1.66,py+1.04,pz+.64],.022,0x22262c)
  // Crisp coach stand fascia board mounted cleanly along the canopy roof eave (unobstructed luggage below!)
  addBox(paint,2.68,.76,.08,px,py+2.24,pz-.94,0x5c1e18)
  const wpGeo=new T.PlaneGeometry(2.56,.66)
  const wpN=new T.Mesh(wpGeo,wpMat);wpN.position.set(px,py+2.62,pz-.99);wpN.rotation.y=PI
  const wpS=new T.Mesh(wpGeo,wpMat);wpS.position.set(px,py+2.62,pz-.89)
  host.add(wpN,wpS);disposables.push(wpGeo)
 }

 // --- E. Road Yard Clutter: Oak Planks, Spare Stringers, Spike Kegs & Shield Granite Boulders ---
 // Stacked oak planks on east side of crossing (x=8.2, z=5.5)
 const stY=gnd(8.2,5.5)
 for(let row=0;row<3;row++){
  for(let k=0;k<4;k++){
   addBox(wood,2.35,.18,.24,8.2,stY+row*.19,4.7+k*.30,row%2?0x4c3825:0x5a432d)
  }
 }
 // Pair of spare stringers resting on timber skids (x=8.4, z=1.2)
 const srY=gnd(8.4,1.2)
 for(const sz of [-1.8,1.8])addBox(wood,1.2,.16,.20,8.4,srY,1.2+sz,0x5a432d)
 for(const sx of [-.24,.24])addBox(wood,.21,.14,5.4,8.4+sx,srY+.16,1.2,0x5c4434)
 // Wooden coal bunker & iron bridge-spike kegs behind the watchbox
 const cbkY=gnd(-12.2,6.5)
 addBox(wood,1.65,.92,1.35,-12.2,cbkY-.06,6.5,0x56402b)
 addBox(metal,1.45,.34,1.15,-12.2,cbkY+.68,6.5,0x1f2328) // black coal heap
 for(const [kx,kz] of [[-5.6,6.2],[-6.2,5.8]]){
  const ky=gnd(kx,kz)
  addCyl(wood,.22,.24,.56,kx,ky-.04,kz,0x6e5034,10)
  addCyl(metal,.24,.24,.06,kx,ky+.12,kz,0x2a3038,10)
  addCyl(metal,.24,.24,.06,kx,ky+.40,kz,0x2a3038,10)
 }

 // Pale Canadian Shield granite boulders framing the gorge rim and pull-off!
 const boulders=[
  [-11.5,-2.5,1.25,.82,1.05,51],
  [-5.2,-6.8,1.45,.95,1.18,52],
  [9.4,-3.8,1.55,1.05,1.22,53],
  [10.2,9.2,1.10,.72,.94,54],
  [-14.8,13.5,1.30,.85,1.08,55]
 ]
 for(let i=0;i<boulders.length;i++){
  const [bx,bz,rx,ry,rz,seed]=boulders[i]
  const m=new T.Mesh(rockGeo(`veuve-${i}`,rx,ry,rz,seed),stoneMat)
  m.position.set(bx,gnd(bx,bz)+ry*.26,bz)
  m.rotation.y=hash2(i,21)*PI*2
  m.castShadow=m.receiveShadow=true
  host.add(m)
 }

 addBatch(host,wood,timberMat,disposables,true,true)
 addBatch(host,paint,paintMat,disposables,true,true)
 addBatch(host,metal,metalMat,disposables,true,true)
 addBatch(host,brass,brassMat,disposables,true,false)
 addBatch(host,stone,graniteMasonry({vertexColors:true}),disposables,true,true)

 // --- F. Live Crossing Gate & Brass Warning Bell Animation ---
 let gateBlend=0
 chainTurn(kit,({g,state})=>{
  const t=g?.w?.time||0
  const sState=state?.state||{}
  const gatesDown=(Number(sState['veuve-flagmans-trestle.gates']||0)%2===1)||!!sState['veuve-flagmans-trestle.demo-active']
  const target=gatesDown?1:0
  gateBlend+=(target-gateBlend)*.07
  // Up = 72 deg (1.25 rad) raised; Down = 0 rad horizontal across the road!
  const ang=(1-gateBlend)*1.25
  gateW.rotation.z= ang
  gateE.rotation.z=-ang
  // Clanging brass bell swings briskly whenever gates are lowered or moving!
  const ringing=gatesDown||abs(target-gateBlend)>.04
  bellGrp.rotation.z=ringing?sin(t*14)*.32:0
 })

 onKitClose(kit,()=>{
  host.removeFromParent()
  for(const d of disposables)d.dispose()
 })
}

// 4. 400 m Distant Skyline Stand-In: Timber Trestle Viaduct + 10.5 m Banner Mast + Ochre Watchbox
export function distantVeuveTrestle(b,s){
 if(s?.id!=='veuve-flagmans-trestle')return
 const y0=-s.y
 // Single-lane timber trestle viaduct deck & 4 tall timber bents stepping north into the Veuve gorge
 b.box('oak',0x5a432d,3.5,y0+.5,-25,3.2,.8,46)
 for(const [bz,bh] of [[-12,3.4],[-22,5.0],[-34,6.8],[-46,8.2]]){
  b.box('oak',0x4a3523,3.5,y0+.5-bh*.5,bz,4.2,bh,.55)
 }
 b.box('plain',0x624630,.1,y0,-5.6,.38,10.5,.38)
 b.box('plain',0x624630,.1,y0+10.2,-5.6,3.86,.18,.18)
 for(const s of [-1,1])b.box('plain',s<0?0xa4231b:0x366042,.1+s*1.13,y0+(s<0?8:3.75),-5.6,1.12,2,.16)
 // Mustard-ochre Keeper’s Watchbox silhouette
 b.box('plain',0xc8983e,-8.5,y0+1.5,9.0,4.4,2.8,4.0)
 b.box('plain',0x5c1f1a,-8.5,y0+3.4,9.0,4.8,1.1,4.4)
}
