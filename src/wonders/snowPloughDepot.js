// The Snow-Plough Depot (Landmark #6, Highway 11 north of Wasi Crossing):
// Pure WebGPU-safe PBR + CanvasTexture + shared pale Shield granite (rockMaterial), zero GLSL.
// 1. snowPloughBarn (custom building on type:'depot', open:false, w:8.6, d:11.4, h:5.4):
//    - Tall weathered ochre-and-red timber Highway 11 Snow-Plough Shed with corrugated galvanized tin
//      gable roof, smoking cupola stovepipe, and massive double doors swung wide open onto the yard
//    - Bold painted fascia board: "HIGHWAY 11 SNOW-PLOUGH DEPOT · READY FOR BLIZZARDS SINCE JUNE 14"
//      and a deadpan daily alert slate beside the jamb: "TODAY'S SNOWFALL: 0 IN. · CREW STATUS: HIGH ALERT"
//    - Protruding half-out of the barn on greased timber test-skids sits "GRAND NORTHERN SNOW-EATER NO. 4":
//      an absurdly massive safety-yellow & soot-black riveted V-wedge & 6-blade iron rotary snow-plough
//      with timber cab, glowing coal stove window, roof stack, oiled brass headlamp, and curved discharge chute
//    - Directly across the greased skids in the green summer grass stands Wilbrod's "OFFICIAL JULY TEST DRIFT":
//      a towering fake snowbank heaped out of split flour sacks, whitewashed sawdust, and spilled goose feathers,
//      crowned with a crooked painted stake reading "OFFICIAL JULY TEST DRIFT · DO NOT SNEEZE"
//    - Live animation: pulling the brass test-throttle spins the 6-blade rotary turbine furiously, lurches
//      Snow-Eater No. 4 forward 1.35 m into the fake drift, and blasts a comical cloud of flour & feathers
//      out the top chute across the sunny yard while flipping the wooden "SUMMER DRILLS" tally board!
// 2. snowPloughYard (custom prop):
//    - 5.2 m painted wooden Snow-Depth Gauge Pole ("1926 RECORD: 14 FT 8 IN") with a red tin arrow sitting
//      down in the green grass at "TODAY: 0 IN. (WAIT FOR IT)"
//    - Wilbrod's "ALL-SEASON SLEIGH · PATENT PENDING": a curved-runner oak winter horse-sleigh absurdly
//      bolted onto four mismatched spoked buggy wheels, with giant snowshoes lashed to the dashboard
//    - Highway 11 double-sided signboard, iron blizzard-warning triangle gong on a cedar gallows,
//      rack of oversized snow-shovels & snowshoes, salt barrels, and pale Shield granite boulders.
import * as T from 'three'
import {
 addPart,mergeParts,beamGeo,onKitClose,
 sharedTimberMaterial,sharedPaintedWoodMaterial,sharedMetalMaterial
} from './stopArt.js'
import {weathered,block,rockMaterial} from '../wildRocks.js'

const {PI,sin,cos,abs,max,min}=Math

let _stoneMat=null,_brassMat=null,_tinRoofMat=null,_ploughSteelMat=null,_driftMat=null
let _fasciaTex=null,_alertTex=null,_driftSignTex=null,_gaugeTex=null,_sledSignTex=null
let _roadSignTex=null,_ploughSideTex=null,_puffTex=null,_cabWinTex=null,_sackTex=null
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

// Shared pale Canadian Shield granite (wildRocks rockMaterial)
function sharedDepotStone(){
 if(!_stoneMat){
  _stoneMat=rockMaterial()
  _stoneMat.userData.shared=true
 }
 return _stoneMat
}

// Oiled naval-brass PBR material (gleaming metallic highlights, zero flat yellow)
function getDepotBrassMat(){
 if(_brassMat)return _brassMat
 const S=256
 const cA=document.createElement('canvas');cA.width=S;cA.height=S
 const gA=cA.getContext('2d')
 gA.fillStyle='#c09d4e';gA.fillRect(0,0,S,S)
 for(let y=0;y<S;y++){
  const v=hash2(y,19)
  gA.fillStyle=v>.5?`rgba(250,228,154,${0.06+v*0.09})`:`rgba(78,56,18,${0.08+(1-v)*0.11})`
  gA.fillRect(0,y,S,1)
 }
 const map=new T.CanvasTexture(cA);map.wrapS=map.wrapT=T.RepeatWrapping;map.colorSpace=T.SRGBColorSpace
 const cR=document.createElement('canvas');cR.width=S;cR.height=S
 const gR=cR.getContext('2d')
 gR.fillStyle='#444444';gR.fillRect(0,0,S,S)
 for(let y=0;y<S;y++){
  const v=Math.round(44+hash2(y,29)*38)
  gR.fillStyle=`rgb(${v},${v},${v})`;gR.fillRect(0,y,S,1)
 }
 const roughMap=new T.CanvasTexture(cR);roughMap.wrapS=roughMap.wrapT=T.RepeatWrapping
 _brassMat=new T.MeshStandardMaterial({
  map,roughnessMap:roughMap,metalness:.90,roughness:.92,vertexColors:true,name:'plough-depot-brass'
 })
 _brassMat.userData.shared=true
 return _brassMat
}

// Weathered corrugated galvanized tin roof with subtle zinc panel ribs & rust patina
function getTinRoofMat(){
 if(_tinRoofMat)return _tinRoofMat
 const S=512
 const cA=document.createElement('canvas');cA.width=S;cA.height=S
 const g=cA.getContext('2d')
 const cB=document.createElement('canvas');cB.width=S;cB.height=S
 const gB=cB.getContext('2d')
 g.fillStyle='#7e868c';g.fillRect(0,0,S,S)
 gB.fillStyle='#808080';gB.fillRect(0,0,S,S)
 // Corrugated vertical ribs (every 16 px)
 for(let x=0;x<S;x+=16){
  const gr=g.createLinearGradient(x,0,x+16,0)
  gr.addColorStop(0,'#5d656b');gr.addColorStop(.35,'#98a1a8');gr.addColorStop(.65,'#879097');gr.addColorStop(1,'#596066')
  g.fillStyle=gr;g.fillRect(x,0,16,S)
  const gb=gB.createLinearGradient(x,0,x+16,0)
  gb.addColorStop(0,'#383838');gb.addColorStop(.45,'#d4d4d4');gb.addColorStop(1,'#383838')
  gB.fillStyle=gb;gB.fillRect(x,0,16,S)
 }
 // Overlapping horizontal sheet seams & warm iron-oxide rust streaks
 for(let y=128;y<S;y+=128){
  g.fillStyle='rgba(36,30,26,0.34)';g.fillRect(0,y,S,4)
  gB.fillStyle='#242424';gB.fillRect(0,y,S,4)
 }
 for(let i=0;i<65;i++){
  const rx=hash2(i,1)*S,ry=hash2(i,2)*S,rw=10+hash2(i,3)*34,rh=24+hash2(i,4)*95
  const rg=g.createLinearGradient(rx,ry,rx,ry+rh)
  rg.addColorStop(0,'rgba(138,72,38,0.42)')
  rg.addColorStop(1,'rgba(138,72,38,0)')
  g.fillStyle=rg;g.fillRect(rx,ry,rw,rh)
 }
 const map=new T.CanvasTexture(cA);map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(3.2,2.2);map.colorSpace=T.SRGBColorSpace
 const bumpMap=new T.CanvasTexture(cB);bumpMap.wrapS=bumpMap.wrapT=T.RepeatWrapping;bumpMap.repeat.set(3.2,2.2)
 _tinRoofMat=new T.MeshStandardMaterial({
  map,bumpMap,bumpScale:.024,metalness:.58,roughness:.52,vertexColors:true,name:'plough-depot-tin'
 })
 _tinRoofMat.userData.shared=true
 return _tinRoofMat
}

// Battered safety-yellow & riveted steel material for Grand Northern Snow-Eater No. 4
function getPloughSteelMat(){
 if(_ploughSteelMat)return _ploughSteelMat
 const S=512
 const cA=document.createElement('canvas');cA.width=S;cA.height=S
 const g=cA.getContext('2d')
 const cB=document.createElement('canvas');cB.width=S;cB.height=S
 const gB=cB.getContext('2d')
 g.fillStyle='#d8d4c8';g.fillRect(0,0,S,S)
 gB.fillStyle='#808080';gB.fillRect(0,0,S,S)
 // Subtle brushed painted steel + scraped winter ice scars + rivet lines
 for(let i=0;i<240;i++){
  const x=hash2(i,3)*S,y=hash2(i,4)*S,len=16+hash2(i,5)*72
  g.fillStyle=hash2(i,6)>.55?'rgba(62,56,48,0.18)':'rgba(255,250,236,0.14)'
  g.fillRect(x,y,len,2)
 }
 // Plate seams & raised rivets every 128 px
 for(let p=0;p<S;p+=128){
  g.fillStyle='rgba(34,30,26,0.32)';g.fillRect(p,0,3,S);g.fillRect(0,p,S,3)
  gB.fillStyle='#3a3a3a';gB.fillRect(p,0,3,S);gB.fillRect(0,p,S,3)
  for(let r=16;r<S;r+=24){
   g.fillStyle='rgba(40,36,32,0.45)';g.beginPath();g.arc(p+10,r,3,0,PI*2);g.fill()
   gB.fillStyle='#dedede';gB.beginPath();gB.arc(p+10,r,3.5,0,PI*2);gB.fill()
  }
 }
 const map=new T.CanvasTexture(cA);map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(1.5,1.5);map.colorSpace=T.SRGBColorSpace
 const bumpMap=new T.CanvasTexture(cB);bumpMap.wrapS=bumpMap.wrapT=T.RepeatWrapping;bumpMap.repeat.set(1.5,1.5)
 _ploughSteelMat=new T.MeshStandardMaterial({
  map,bumpMap,bumpScale:.014,metalness:.52,roughness:.44,vertexColors:true,name:'plough-riveted-steel'
 })
 _ploughSteelMat.userData.shared=true
 return _ploughSteelMat
}

// Comical summer "Fake Snow Drift" material: lumpy spilled white flour, pale sawdust flecks, and tiny feathers!
function getFakeDriftMat(){
 if(_driftMat)return _driftMat
 const S=512
 const cA=document.createElement('canvas');cA.width=S;cA.height=S
 const g=cA.getContext('2d')
 g.fillStyle='#f3eedf';g.fillRect(0,0,S,S)
 // Soft flour-heap shading patches + pale tan pine-sawdust streaks + wispy goose feathers
 for(let i=0;i<160;i++){
  const x=hash2(i,11)*S,y=hash2(i,12)*S,r=14+hash2(i,13)*42
  const gr=g.createRadialGradient(x,y,2,x,y,r)
  const sawdust=hash2(i,14)>.66
  gr.addColorStop(0,sawdust?'rgba(218,194,148,0.42)':'rgba(255,253,246,0.52)')
  gr.addColorStop(1,'rgba(240,234,218,0)')
  g.fillStyle=gr;g.beginPath();g.arc(x,y,r,0,PI*2);g.fill()
 }
 // Little white feather strokes & golden pine wood-shavings
 for(let i=0;i<420;i++){
  const x=hash2(i,21)*S,y=hash2(i,22)*S,a=hash2(i,23)*PI
  g.save();g.translate(x,y);g.rotate(a)
  g.fillStyle=hash2(i,24)>.4?'rgba(255,255,252,0.72)':'rgba(196,164,114,0.46)'
  g.fillRect(-6,-1.2,12,2.4)
  g.restore()
 }
 const map=new T.CanvasTexture(cA);map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(2,2);map.colorSpace=T.SRGBColorSpace
 _driftMat=new T.MeshStandardMaterial({map,roughness:.94,metalness:0,vertexColors:true,name:'plough-fake-drift'})
 _driftMat.userData.shared=true
 return _driftMat
}

// Big painted timber fascia board over the wide open snow-plough barn doors
function getFasciaTex(){
 if(_fasciaTex)return _fasciaTex
 const W=1024,H=224
 const c=document.createElement('canvas');c.width=W;c.height=H
 const g=c.getContext('2d')
 g.fillStyle='#242c33';g.fillRect(0,0,W,H)
 g.strokeStyle='#e8b838';g.lineWidth=10;g.strokeRect(12,12,W-24,H-24)
 g.strokeStyle='#b43424';g.lineWidth=4;g.strokeRect(26,26,W-52,H-52)
 g.textAlign='center'
 g.fillStyle='#f6edd6';g.font='bold 48px Georgia, serif'
 g.fillText('HIGHWAY 11 SNOW-PLOUGH DEPOT',W/2,98,W-80)
 g.fillStyle='#f2c444';g.font='bold 30px Georgia, serif'
 g.fillText('READY FOR BLIZZARDS SINCE JUNE 14',W/2,164,W-80)
 _fasciaTex=new T.CanvasTexture(c);_fasciaTex.colorSpace=T.SRGBColorSpace
 return _fasciaTex
}

// Deadpan chalk alert board nailed beside the barn door jamb
function getAlertSlateTex(){
 if(_alertTex)return _alertTex
 const W=384,H=256
 const c=document.createElement('canvas');c.width=W;c.height=H
 const g=c.getContext('2d')
 g.fillStyle='#23282b';g.fillRect(0,0,W,H)
 g.strokeStyle='#8e6a42';g.lineWidth=12;g.strokeRect(6,6,W-12,H-12)
 g.textAlign='center'
 g.fillStyle='#e8c456';g.font='bold 22px Georgia, serif'
 g.fillText('DAILY DRIFT BULLETIN',W/2,48,W-40)
 g.strokeStyle='rgba(235,228,210,0.45)';g.lineWidth=2
 g.beginPath();g.moveTo(32,64);g.lineTo(W-32,64);g.stroke()
 g.fillStyle='#f2ede0';g.font='bold 26px Georgia, serif'
 g.fillText("TODAY'S SNOW: 0 IN.",W/2,110,W-40)
 g.fillStyle='#e45a44';g.font='bold 24px Georgia, serif'
 g.fillText('CREW: HIGH ALERT',W/2,154,W-40)
 g.fillStyle='#c4d2d8';g.font='italic 18px Georgia, serif'
 g.fillText('CHAINS ON · FLOUR BAGS READY',W/2,202,W-40)
 _alertTex=new T.CanvasTexture(c);_alertTex.colorSpace=T.SRGBColorSpace
 return _alertTex
}

// Crooked hand-painted stake jammed into the flour-and-feather July test drift
function getDriftSignTex(){
 if(_driftSignTex)return _driftSignTex
 const W=512,H=224
 const c=document.createElement('canvas');c.width=W;c.height=H
 const g=c.getContext('2d')
 g.fillStyle='#e4d7b8';g.fillRect(0,0,W,H)
 g.strokeStyle='#4a3420';g.lineWidth=10;g.strokeRect(10,10,W-20,H-20)
 g.textAlign='center'
 g.fillStyle='#9e281d';g.font='bold 34px Georgia, serif'
 g.fillText('OFFICIAL JULY TEST DRIFT',W/2,84,W-48)
 g.fillStyle='#241c14';g.font='bold 28px Georgia, serif'
 g.fillText('DO NOT SNEEZE',W/2,146,W-48)
 g.fillStyle='#5c4a36';g.font='italic 19px Georgia, serif'
 g.fillText('(FLOUR, SAWDUST & GOOSE DOWN)',W/2,190,W-48)
 _driftSignTex=new T.CanvasTexture(c);_driftSignTex.colorSpace=T.SRGBColorSpace
 return _driftSignTex
}

// 5.2 m Snow-Depth Gauge Pole face ("1926 RECORD: 14 FT 8 IN" down to "0 IN - WAIT FOR IT")
function getGaugeTex(){
 if(_gaugeTex)return _gaugeTex
 const W=256,H=1024
 const c=document.createElement('canvas');c.width=W;c.height=H
 const g=c.getContext('2d')
 g.fillStyle='#f0e8d4';g.fillRect(0,0,W,H)
 g.strokeStyle='#262b30';g.lineWidth=8;g.strokeRect(4,4,W-8,H-8)
 // Alternating foot markings from 14 FT near top down to 0 FT at grass level
 for(let ft=0;ft<=14;ft++){
  const y=H-64-(ft/14)*(H-128)
  g.fillStyle=ft%2===0?'#22262a':'#a82e22'
  g.fillRect(10,y-4,ft%2===0?76:48,8)
  if(ft%2===0){
   g.fillStyle='#1f2327';g.font='bold 34px Georgia, serif';g.textAlign='left'
   g.fillText(ft+' FT',96,y+12)
  }
 }
 // Highlight the legendary 1926 blizzard record near top
 const yRec=H-64-(14/14)*(H-128)
 g.fillStyle='#b82a1e';g.fillRect(10,yRec-26,W-20,30)
 g.fillStyle='#fdf6e2';g.font='bold 20px Georgia, serif';g.textAlign='center'
 g.fillText('1926: 14 FT 8 IN!',W/2,yRec-4)
 // Highlight TODAY: 0 IN at the bottom grass line
 g.fillStyle='#2a5a2e';g.fillRect(10,H-54,W-20,42)
 g.fillStyle='#f7efc8';g.font='bold 21px Georgia, serif'
 g.fillText('TODAY: 0 IN.',W/2,H-26)
 _gaugeTex=new T.CanvasTexture(c);_gaugeTex.colorSpace=T.SRGBColorSpace
 return _gaugeTex
}

// Patent placard beside Wilbrod's All-Season Buggy-Wheeled Sleigh
function getSledSignTex(){
 if(_sledSignTex)return _sledSignTex
 const W=512,H=224
 const c=document.createElement('canvas');c.width=W;c.height=H
 const g=c.getContext('2d')
 g.fillStyle='#efe3c6';g.fillRect(0,0,W,H)
 g.strokeStyle='#3d2c1b';g.lineWidth=10;g.strokeRect(10,10,W-20,H-20)
 g.textAlign='center'
 g.fillStyle='#23282e';g.font='bold 32px Georgia, serif'
 g.fillText('ALL-SEASON SLEIGH',W/2,72,W-48)
 g.fillStyle='#a82c20';g.font='bold 24px Georgia, serif'
 g.fillText('PATENT PENDING · W. LAJOIE',W/2,122,W-48)
 g.fillStyle='#3c3024';g.font='italic 20px Georgia, serif'
 g.fillText('WHEELS FOR JULY · RUNNERS FOR AUGUST',W/2,174,W-48)
 _sledSignTex=new T.CanvasTexture(c);_sledSignTex.colorSpace=T.SRGBColorSpace
 return _sledSignTex
}

// Side stencil plate on Snow-Eater No. 4's safety-yellow cab
function getPloughSideTex(){
 if(_ploughSideTex)return _ploughSideTex
 const W=512,H=192
 const c=document.createElement('canvas');c.width=W;c.height=H
 const g=c.getContext('2d')
 g.fillStyle='#d49b24';g.fillRect(0,0,W,H)
 g.strokeStyle='#22262b';g.lineWidth=10;g.strokeRect(8,8,W-16,H-16)
 g.textAlign='center'
 g.fillStyle='#1d2024';g.font='bold 42px Georgia, serif'
 g.fillText('SNOW-EATER NO. 4',W/2,84,W-48)
 g.fillStyle='#7e1d16';g.font='bold 24px Georgia, serif'
 g.fillText("WINTER'S WORST NIGHTMARE",W/2,144,W-48)
 _ploughSideTex=new T.CanvasTexture(c);_ploughSideTex.colorSpace=T.SRGBColorSpace
 return _ploughSideTex
}

// Highway 11 roadside signboard texture
function getRoadSignTex(){
 if(_roadSignTex)return _roadSignTex
 const W=512,H=256
 const c=document.createElement('canvas');c.width=W;c.height=H
 const g=c.getContext('2d')
 g.fillStyle='#242b31';g.fillRect(0,0,W,H)
 g.strokeStyle='#e8b838';g.lineWidth=8;g.strokeRect(12,12,W-24,H-24)
 g.strokeStyle='#a83224';g.lineWidth=3;g.strokeRect(22,22,W-44,H-44)
 g.textAlign='center'
 g.fillStyle='#f6edd6';g.font='bold 28px Georgia, serif'
 g.fillText('THE SNOW-PLOUGH DEPOT',W/2,80,W-64)
 g.fillStyle='#f0be40';g.font='bold 20px Georgia, serif'
 g.fillText('HIGHWAY 11 · SNOW-EATER NO. 4',W/2,128,W-64)
 g.fillStyle='#d8d0bc';g.font='17px Georgia, serif'
 g.fillText('PULL THE THROTTLE · TEST JULY DRIFT',W/2,174,W-64)
 g.fillStyle='#aebcc4';g.font='italic 16px Georgia, serif'
 g.fillText('BLIZZARD DRILLS HELD RAIN OR SHINE',W/2,214,W-64)
 _roadSignTex=new T.CanvasTexture(c);_roadSignTex.colorSpace=T.SRGBColorSpace
 return _roadSignTex
}

// Warm reflective cab window panes for Snow-Eater No. 4
function getCabWinTex(){
 if(_cabWinTex)return _cabWinTex
 const W=256,H=256
 const c=document.createElement('canvas');c.width=W;c.height=H
 const g=c.getContext('2d')
 const gr=g.createLinearGradient(0,0,0,H)
 gr.addColorStop(0,'#2e3f4d');gr.addColorStop(.55,'#252e36');gr.addColorStop(1,'#4d3924')
 g.fillStyle=gr;g.fillRect(0,0,W,H)
 const gl=g.createRadialGradient(W*.5,H*.6,8,W*.5,H*.6,110)
 gl.addColorStop(0,'rgba(255,198,96,0.58)');gl.addColorStop(1,'rgba(40,30,20,0)')
 g.fillStyle=gl;g.fillRect(0,0,W,H)
 g.fillStyle='#e5dcc6'
 g.fillRect(0,0,W,12);g.fillRect(0,H-12,W,12);g.fillRect(0,0,12,H);g.fillRect(W-12,0,12,H)
 g.fillRect(W*.5-5,0,10,H);g.fillRect(0,H*.5-5,W,10)
 _cabWinTex=new T.CanvasTexture(c);_cabWinTex.colorSpace=T.SRGBColorSpace
 return _cabWinTex
}

// Stenciled canvas flour-sack texture for the burst bags beside Wilbrod's fake July snowbank
function getFlourSackTex(){
 if(_sackTex)return _sackTex
 const W=256,H=256
 const c=document.createElement('canvas');c.width=W;c.height=H
 const g=c.getContext('2d')
 g.fillStyle='#dfd1b0';g.fillRect(0,0,W,H)
 for(let y=0;y<H;y+=4){g.fillStyle=y%8?'rgba(120,96,64,0.08)':'rgba(255,250,236,0.08)';g.fillRect(0,y,W,2)}
 g.strokeStyle='#9c2d20';g.lineWidth=6;g.strokeRect(18,22,W-36,H-44)
 g.textAlign='center'
 g.fillStyle='#8c261c';g.font='bold 30px Georgia, serif'
 g.fillText('NORTHERN',W/2,88)
 g.fillStyle='#24282e';g.font='bold 34px Georgia, serif'
 g.fillText('PASTRY',W/2,134)
 g.fillText('FLOUR',W/2,174)
 g.fillStyle='#5c4a34';g.font='bold 18px Georgia, serif'
 g.fillText('100 LBS · SNOW DRILL',W/2,212)
 _sackTex=new T.CanvasTexture(c);_sackTex.colorSpace=T.SRGBColorSpace
 return _sackTex
}

// Soft flour-cloud & fluttering feather-puff texture for the Snow-Eater discharge blast!
function getPuffTex(){
 if(_puffTex)return _puffTex
 const S=256,cx=S/2,cy=S/2
 const c=document.createElement('canvas');c.width=S;c.height=S
 const g=c.getContext('2d')
 const gr=g.createRadialGradient(cx,cy,8,cx,cy,S*.46)
 gr.addColorStop(0,'rgba(255,253,245,0.95)')
 gr.addColorStop(0.42,'rgba(248,242,226,0.72)')
 gr.addColorStop(0.76,'rgba(236,226,204,0.22)')
 gr.addColorStop(1,'rgba(232,222,198,0.0)')
 g.fillStyle=gr;g.fillRect(0,0,S,S)
 // Crisp white goose-feather flecks suspended inside the flour blast!
 for(let i=0;i<18;i++){
  const a=hash2(i,41)*PI*2,r=18+hash2(i,42)*78
  g.save();g.translate(cx+cos(a)*r,cy+sin(a)*r);g.rotate(hash2(i,43)*PI)
  g.fillStyle='rgba(255,255,252,0.92)'
  g.beginPath();g.ellipse(0,0,12,3.5,0,0,PI*2);g.fill()
  g.restore()
 }
 _puffTex=new T.CanvasTexture(c);_puffTex.colorSpace=T.SRGBColorSpace
 return _puffTex
}

// 1. Custom Snow-Plough Barn + Animated "Snow-Eater No. 4" + Summer Flour & Feather Test Drift!
export function snowPloughBarn(kit,bldg,y){
 const host=new T.Group()
 host.name='Highway 11 Snow-Plough Barn'
 host.position.set(bldg.x,y,bldg.z)
 host.rotation.y=bldg.a||0
 kit.root.add(host)

 const disposables=[]
 const timberMat=sharedTimberMaterial()
 const paintMat=sharedPaintedWoodMaterial()
 const metalMat=sharedMetalMaterial()
 const brassMat=getDepotBrassMat()
 const stoneMat=sharedDepotStone()
 const tinMat=getTinRoofMat()
 const steelMat=getPloughSteelMat()
 const driftMat=getFakeDriftMat()

 const fasciaMat=new T.MeshStandardMaterial({map:getFasciaTex(),roughness:.72,metalness:.04,name:'plough-fascia'})
 const alertMat=new T.MeshStandardMaterial({map:getAlertSlateTex(),roughness:.78,metalness:.02,name:'plough-alert'})
 const driftSignMat=new T.MeshStandardMaterial({map:getDriftSignTex(),roughness:.76,metalness:.02,name:'plough-drift-sign'})
 const sideMat=new T.MeshStandardMaterial({map:getPloughSideTex(),roughness:.46,metalness:.36,name:'plough-side-plate'})
 const cabWinMat=new T.MeshStandardMaterial({map:getCabWinTex(),roughness:.18,metalness:.22,emissive:0x664418,emissiveIntensity:.18,name:'plough-cab-win'})
 const lampGlassMat=new T.MeshStandardMaterial({color:0xfff0c0,emissive:0xffca58,emissiveIntensity:.65,roughness:.14,metalness:.1,name:'plough-lamp-glass'})
 const puffMat=new T.MeshBasicMaterial({map:getPuffTex(),transparent:true,depthWrite:false,side:T.DoubleSide,opacity:0,name:'plough-flour-puff'})
 const sackMat=new T.MeshStandardMaterial({map:getFlourSackTex(),roughness:.92,metalness:0,name:'plough-flour-sack'})
 disposables.push(fasciaMat,alertMat,driftSignMat,sideMat,cabWinMat,lampGlassMat,puffMat,sackMat)

 const wood=[],paint=[],metal=[],brass=[],stone=[],tin=[],steel=[],drift=[]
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

 // --- A. Pale Shield Granite Plinth & Tall Timber Snow-Plough Barn Shell (w=8.6, d=11.4, h=5.4) ---
 const W=8.6,D=11.4,H=5.4,hw=W*.5,hd=D*.5
 // Grounded Shield granite foundation walls (-1.1..+0.42 m)
 addBox(stone,W+.4,1.52,D+.4,0,-1.10,0,0xf0ebe2)
 // Rear & side walls in bold weathered highway-ochre & deep barn-red wainscoting
 addBox(paint,W,H,.24,0,.40,-hd+.12,0x8f3426) // rear wall
 for(const sx of [-1,1]){
  addBox(paint,.24,1.85,D,sx*(hw-.12),.40,0,0x7e2d22) // lower barn-red skirt
  addBox(paint,.24,H-1.85,D,sx*(hw-.12),2.25,0,0xc99638) // upper highway-department ochre!
  // Crisp whitewashed vertical corner & bay pilasters
  for(const pz of [-hd,-hd*.33,hd*.33,hd]){
   addBox(paint,.22,H+.04,.24,sx*(hw+.02),.40,pz,0xebe4d4)
  }
  // Horizontal belt rail separating red skirt from ochre siding
  addBox(paint,.28,.12,D+.16,sx*hw,2.20,0,0xebe4d4)
 }
 // Front wall piers flanking the huge 5.0 m wide x 4.5 m tall open plough bay!
 const bayW=5.0,bayH=4.55,pierW=(W-bayW)*.5
 for(const sx of [-1,1]){
  const px=sx*(bayW*.5+pierW*.5)
  addBox(paint,pierW,H,.24,px,.40,hd-.12,0xc99638)
  addBox(paint,pierW,1.85,.26,px,.40,hd-.11,0x7e2d22)
 }
 // Heavy front header lintel above the open plough doorway + timber interior walls/floor
 addBox(paint,bayW+.3,H-bayH+.2,.28,0,.40+bayH,hd-.12,0x8f3426)
 addBox(wood,W-.5,.16,D-.5,0,.34,0,0x5a4634) // dark timber shop floor inside bay
 addBox(wood,W-.5,H-.1,.20,0,.42,-hd+.32,0x493828) // dark shadow back inside barn

 // Wide-open double heavy-timber barn doors swung outward at ±116 deg with forged iron strap hinges!
 for(const sx of [-1,1]){
  const hingeX=sx*(bayW*.5+.04),hingeZ=hd+.02
  const dAng=sx*(-1.95) // swung proudly wide open!
  const doorW=bayW*.5-.08
  const dcx=hingeX-sx*cos(dAng)*doorW*.5,dcz=hingeZ-sx*sin(dAng)*doorW*.5
  // Note: simple clean angled door leaf extending outward from jamb
  const outX=hingeX+sx*(.95),outZ=hingeZ+1.65
  const dirA=Math.atan2(outX-hingeX,outZ-hingeZ)
  addBox(paint,.14,bayH-.10,doorW,(hingeX+outX)*.5,.44,(hingeZ+outZ)*.5,0x883124,dirA)
  // Diagonal white X-brace & iron strap hinges on each flung-open door
  addBox(paint,.18,.14,doorW-.16,(hingeX+outX)*.5,.44+bayH*.5,(hingeZ+outZ)*.5,0xebe4d4,dirA)
  addBox(metal,.20,.08,1.15,(hingeX+outX)*.5,.44+1.1,(hingeZ+outZ)*.5,0x272c33,dirA)
  addBox(metal,.20,.08,1.15,(hingeX+outX)*.5,.44+bayH-1.1,(hingeZ+outZ)*.5,0x272c33,dirA)
 }

 // Front & rear triangular wooden gables built from stepped weathered horizontal clapboard courses
 const ridgeH=2.95,gSteps=10
 for(const gz of [-hd+.12,hd-.12]){
  for(let k=0;k<gSteps;k++){
   const f=(k+.5)/gSteps,rowW=W*(1-f)+.18,rowH=ridgeH/gSteps+.02
   addBox(paint,rowW,rowH,.24,0,.40+H+k*(ridgeH/gSteps),gz,k%2?0xc99638:0xbe8d32)
  }
 }
 // Sloped corrugated tin roof planes with generous eaves
 const slopeLen=Math.hypot(hw+.72,ridgeH+.28)
 const slopeAng=Math.atan2(ridgeH,hw)
 for(const sx of [-1,1]){
  const rg=new T.BoxGeometry(slopeLen,.12,D+1.15)
  rg.rotateZ(-sx*slopeAng)
  rg.translate(sx*(hw*.5+.18),.40+H+ridgeH*.5-.06,0)
  addPart(tin,rg,0xd4dadf)
 }
 addBox(tin,.32,.18,D+1.25,0,.40+H+ridgeH-.04,0,0xa8b0b6) // metal ridge cap

 // Rooftop ventilation cupola + smoking cast-iron coal chimney
 const cupY=.40+H+ridgeH-.25
 addBox(paint,1.95,1.35,2.15,0,cupY,-1.4,0x8f3426)
 addBox(paint,2.22,.12,2.42,0,cupY+1.32,-1.4,0xebe4d4)
 const cupRoof=new T.ConeGeometry(1.78,.85,4)
 cupRoof.rotateY(PI/4);cupRoof.translate(0,cupY+1.84,-1.4)
 addPart(tin,cupRoof,0xc8cfd4)
 const chX=2.25,chZ=-2.6,chTop=.40+H+ridgeH+1.75
 addCyl(metal,.15,.18,2.6,chX,chTop-1.3,chZ,0x252a30,10)
 addCyl(metal,.28,.12,.16,chX,chTop+.08,chZ,0x1f2328,10)
 const ca=cos(bldg.a||0),sa=sin(bldg.a||0)
 kit.chimneys.push({
  buildingId:bldg.id,always:true,
  x:bldg.x+ca*chX+sa*chZ,y:y+chTop+.22,z:bldg.z-sa*chX+ca*chZ,r:.42
 })

 // Big Fascia Signboard mounted cleanly across the front barn header below the tin eaves (zero roof clipping!)
 addBox(wood,5.50,1.10,.14,0,.40+4.64,hd+.07,0x4c3a28)
 const fGeo=new T.PlaneGeometry(5.36,0.98)
 const fMesh=new T.Mesh(fGeo,fasciaMat)
 fMesh.position.set(0,.40+5.19,hd+.16)
 host.add(fMesh);disposables.push(fGeo)

 // Daily Drift Bulletin on a freestanding cedar post clear to the right of the swung-open barn door!
 addBox(wood,.14,2.45,.14,4.55,-.10,hd+1.15,0x5a432e)
 addBox(wood,1.46,.98,.08,4.55,1.48,hd+1.15,0x59422d,-.18)
 const aGeo=new T.PlaneGeometry(1.36,.88)
 const aMesh=new T.Mesh(aGeo,alertMat)
 aMesh.position.set(4.54,1.97,hd+1.21);aMesh.rotation.y=-.18
 host.add(aMesh);disposables.push(aGeo)

 // --- B. Greased Timber Test-Skid Rails Extending Out of the Barn into the Sunny Summer Yard ---
 for(const rx of [-1.22,1.22]){
  addBox(wood,.26,.22,13.6,rx,.02,5.6,0x58422d) // heavy oak skid timber
  addBox(metal,.09,.06,13.6,rx,.24,5.6,0x464e58) // greased iron runner strap gleaming on top!
 }
 for(let tz=-.4;tz<=12.0;tz+=1.15){
  addBox(wood,3.2,.12,.22,0,-.02,tz,0x664e36) // cross-ties seated in gravel
 }

 // --- C. "GRAND NORTHERN SNOW-EATER NO. 4" (Animated Sliding Plough + Spinning 6-Blade Rotary Wheel!) ---
 const ploughGrp=new T.Group()
 ploughGrp.position.set(0,.30,5.25) // protruding proudly half-out of the wide-open barn doors!
 host.add(ploughGrp)

 const pSteel=[],pMetal=[],pWood=[],pBrass=[]
 // Heavy riveted steel underframe & bogie skids
 addBox(pMetal,2.65,.32,5.10,0,.04,-1.05,0x252a30)
 for(const sx of [-1.22,1.22])for(const sz of [-2.8,-.6,1.1]){
  addCyl(pMetal,.34,.34,.14,sx,.32,sz,0x2e343c,14,0,PI/2) // cast-iron flanged rail wheels
 }
 // Warm ochre-yellow timber & steel operator cab behind the prow
 addBox(pSteel,2.78,2.55,3.25,0,.36,-1.85,0xd49b24)
 addBox(pMetal,2.94,.16,3.42,0,2.90,-1.85,0x24282e) // overhanging iron cab roof
 addBox(pSteel,1.75,.72,1.65,0,3.06,-2.15,0xb83324) // red lookout cupola on top of cab!
 addCyl(pMetal,.14,.16,1.15,0,3.95,-2.65,0x1f242a,10) // coal heater stack on plough roof
 // Side stencil plates ("SNOW-EATER NO. 4 · WINTER'S WORST NIGHTMARE") on both cab flanks
 const sPlateGeo=new T.PlaneGeometry(2.65,.96)
 const spL=new T.Mesh(sPlateGeo,sideMat);spL.position.set(-1.41,1.62,-1.85);spL.rotation.y=-PI/2
 const spR=new T.Mesh(sPlateGeo,sideMat);spR.position.set( 1.41,1.62,-1.85);spR.rotation.y= PI/2
 // Glowing cab lookout windows
 const cwGeo=new T.PlaneGeometry(.95,.62)
 const cwL=new T.Mesh(cwGeo,cabWinMat);cwL.position.set(-1.41,2.32,-1.25);cwL.rotation.y=-PI/2
 const cwR=new T.Mesh(cwGeo,cabWinMat);cwR.position.set( 1.41,2.32,-1.25);cwR.rotation.y= PI/2
 const cwF=new T.Mesh(cwGeo,cabWinMat);cwF.position.set(0,3.40,-1.31)
 ploughGrp.add(spL,spR,cwL,cwR,cwF);disposables.push(sPlateGeo,cwGeo)

 // MASSIVE Flared Riveted V-Wedge Steel Prow & Wing-Blades (3.8 m wide, 3.0 m tall!)
 // Left & right swept V-wings meeting at a sharp steel nose prow at z = +2.35
 for(const sx of [-1,1]){
  // Lower heavy black scraper moldboard
  addBox(pMetal,.16,1.25,2.45,sx*.98,.16,1.15,0x22262c,sx*.62,-.18,0)
  // Upper flared highway-yellow riveted snow-thrower wing
  addBox(pSteel,.16,1.72,2.55,sx*1.12,1.18,1.02,0xdfaa2c,sx*.58,-.24,sx*.22)
  // Heavy diagonal iron stiffener ribs bracing the wings back to the cab
  const rib=beamGeo([sx*1.65,1.85,.15],[sx*1.25,1.25,-.65],.07,.07,4,{square:true})
  if(rib)addPart(pMetal,rib,0x2a3038)
 }
 // Deep dark circular rotary-turbine shroud drum (open-ended hollow throat + recessed dark backplate!)
 const drumWall=new T.CylinderGeometry(1.14,1.16,.76,24,1,true)
 drumWall.rotateX(PI/2);drumWall.translate(0,1.42,.92)
 addPart(pMetal,drumWall,0x22272e)
 const drumBack=new T.CylinderGeometry(1.12,1.12,.08,24)
 drumBack.rotateX(PI/2);drumBack.translate(0,1.42,.56)
 addPart(pMetal,drumBack,0x181c22)
 // Hollow highway-yellow steel front safety bezel ring (lets all 6 spinning iron scoop blades shine!)
 const frontBezel=new T.TorusGeometry(1.15,.085,12,28)
 frontBezel.translate(0,1.42,1.28)
 addPart(pSteel,frontBezel,0xdfaa2c)
 // Sculpted arched riveted snow-discharge chute rising from the rotary drum with curved red deflector elbow!
 addCyl(pMetal,.34,.40,.92,0,2.72,.80,0x262b32,14)
 addCyl(pMetal,.38,.38,.10,0,3.18,.80,0x343b44,14) // bolted iron flange collar
 addCyl(pSteel,.34,.36,.52,.14,3.44,.80,0xb43224,14,0,-.45)
 addCyl(pSteel,.38,.32,.48,.44,3.62,.80,0xa42b1f,14,0,-1.05) // curved side-throwing chute snout!

 // Gleaming Oiled Naval-Brass Locomotive Headlamp perched proudly atop the prow!
 addCyl(pBrass,.24,.28,.38,0,3.15,.15,0xc69d44,16,PI/2,0)
 addCyl(pMetal,.26,.26,.08,0,3.15,-.04,0x252a30,16,PI/2,0)
 const hlGeo=new T.CircleGeometry(.21,16)
 hlGeo.translate(0,3.15,.36)
 const hlM=new T.Mesh(hlGeo,lampGlassMat)
 ploughGrp.add(hlM);disposables.push(hlGeo)

 // Giant 6-Blade Spinning Cast-Iron Rotary Snow-Turbine Wheel inside the front drum!
 const turbineGrp=new T.Group()
 turbineGrp.position.set(0,1.42,1.06)
 ploughGrp.add(turbineGrp)
 const tParts=[],tBrass=[],tSteel=[]
 addCyl(tBrass,.22,.28,.34,0,0,.06,0xc89e44,16,PI/2,0) // gleaming naval-brass spinner nosecone
 for(let b=0;b<6;b++){
  const a=b*(PI/3)
  const bg=new T.BoxGeometry(.34,.92,.09)
  bg.rotateY(.46) // pitched snow-chewing rotary scoop angle
  bg.translate(0,.52,.04)
  bg.rotateZ(a)
  addPart(tParts,bg,b%2?0x3a434e:0x4b5563)
  // Bright safety-yellow cutting edge along each rotary blade tip!
  const edge=new T.BoxGeometry(.09,.88,.06)
  edge.rotateY(.46)
  edge.translate(.14,.52,.10)
  edge.rotateZ(a)
  addPart(tSteel,edge,0xe0ab2c)
 }
 addBatch(turbineGrp,tParts,metalMat,disposables,true,false)
 addBatch(turbineGrp,tSteel,steelMat,disposables,true,false)
 addBatch(turbineGrp,tBrass,brassMat,disposables,true,false)

 // Billowing Flour & Goose-Feather Discharge Blast Plume (arcs out of top red chute across the sunny yard!)
 const plumeGrp=new T.Group()
 plumeGrp.position.set(.68,3.72,.80)
 ploughGrp.add(plumeGrp)
 const puffs=[]
 const puffGeo=new T.PlaneGeometry(1.5,1.5)
 disposables.push(puffGeo)
 for(let i=0;i<10;i++){
  const pm=new T.Mesh(puffGeo,puffMat)
  pm.rotation.z=i*.65
  plumeGrp.add(pm)
  puffs.push({m:pm,phase:i/10})
 }

 addBatch(ploughGrp,pSteel,steelMat,disposables,true,true)
 addBatch(ploughGrp,pMetal,metalMat,disposables,true,true)
 addBatch(ploughGrp,pBrass,brassMat,disposables,true,false)

 // --- D. Brass Test-Throttle Lever Stand beside the Prow (x = +3.15, z = +7.2) ---
 addBox(metal,.36,.08,.78,3.15,.02,7.2,0x262b32)
 const tQuad=new T.CylinderGeometry(.38,.38,.09,14,1,false,0,PI)
 tQuad.rotateZ(PI/2);tQuad.translate(3.15,.08,7.2)
 addPart(metal,tQuad,0x303740)
 const throttleGrp=new T.Group()
 throttleGrp.position.set(3.15,.16,7.2)
 host.add(throttleGrp)
 const thM=[],thB=[]
 addCyl(thM,.026,.032,1.15,0,.56,0,0x39414a,10)
 addCyl(thB,.048,.040,.28,0,1.16,0,0xc99f42,12)
 const thMG=mergeParts(thM),thBG=mergeParts(thB)
 disposables.push(thMG,thBG)
 throttleGrp.add(new T.Mesh(thMG,metalMat),new T.Mesh(thBG,brassMat))

 // --- E. THE SUMMER PUNCHLINE: "OFFICIAL JULY TEST DRIFT" (Shoveled Flour Heaps, Burst Flour Sacks & Sawdust!) ---
 const driftMounds=[
  [0,9.85,2.25,1.15,1.35,0xf5f0e0,11],
  [-1.32,9.62,1.52,.82,1.10,0xeee6d0,23],
  [ 1.35,9.72,1.48,.86,1.14,0xf2ebda,37],
  [ 0.18,10.52,1.32,.68,1.02,0xe8dec6,53],
  [-0.78,10.68,0.92,.44,0.85,0xe0cfa8,67], // spilled golden pine-sawdust apron!
  [ 0.96,10.62,0.86,.40,0.80,0xdfd0ae,79]
 ]
 for(const [dx,dz,rx,ry,rz,col,sd] of driftMounds){
  const dg=new T.SphereGeometry(1,22,16)
  const pos=dg.attributes.position
  for(let i=0;i<pos.count;i++){
   const vx=pos.getX(i),vy=pos.getY(i),vz=pos.getZ(i)
   // Organic shoveled lumps & crisp shovel-blade creases (no smooth egg-loaf!)
   const lump=1+.18*sin(vx*5.2+sd)+.14*cos(vz*4.8-sd*.7)+.10*sin((vx+vz)*9.1+vy*4.0)
   const yFlat=vy<0?vy*.35:vy
   pos.setXYZ(i,vx*rx*lump,yFlat*ry*lump,vz*rz*lump)
  }
  dg.computeVertexNormals()
  dg.translate(dx,ry*.32,dz)
  addPart(drift,dg,col)
 }
 // Propped stenciled "NORTHERN PASTRY FLOUR" burst canvas sacks leaning right against the fake drift!
 const sackSpecs=[[-1.85,11.35,.28,.22],[1.78,11.25,-.26,-.20],[-2.55,10.65,.55,.26]]
 const sackGeo=new T.BoxGeometry(.48,.76,.26)
 disposables.push(sackGeo)
 for(const [fx,fz,ry,rz] of sackSpecs){
  const sm=new T.Mesh(sackGeo,sackMat)
  sm.position.set(fx,.34,fz);sm.rotation.set(.18,ry,rz)
  sm.castShadow=sm.receiveShadow=true
  host.add(sm)
 }
 // Crooked wooden stake sign jammed proudly into the top of the fake July drift!
 addBox(wood,.09,1.85,.09,.15,.55,10.25,0x644a32,0,0,-.08)
 addBox(wood,1.64,.78,.07,.24,1.62,10.25,0x523c28,.12,0,-.07)
 const dsGeo=new T.PlaneGeometry(1.54,.68)
 const dsFront=new T.Mesh(dsGeo,driftSignMat)
 dsFront.position.set(.26,2.01,10.30);dsFront.rotation.set(0,.12,-.07)
 const dsBack=new T.Mesh(dsGeo,driftSignMat)
 dsBack.position.set(.22,2.01,10.20);dsBack.rotation.set(0,PI+.12,.07)
 host.add(dsFront,dsBack);disposables.push(dsGeo)

 // Merge static barn batches cleanly
 addBatch(host,wood,timberMat,disposables,true,true)
 addBatch(host,paint,paintMat,disposables,true,true)
 addBatch(host,metal,metalMat,disposables,true,true)
 addBatch(host,brass,brassMat,disposables,true,false)
 addBatch(host,stone,stoneMat,disposables,true,true)
 addBatch(host,tin,tinMat,disposables,true,true)
 addBatch(host,drift,driftMat,disposables,true,true)

 // --- F. Live Comedic Animation: Rotary Turbine Spin, Plough Lurch & Flour/Feather Blast! ---
 let lastTest=-1,testStart=-99,spinAngle=0
 chainTurn(kit,({g,state})=>{
  const t=g?.w?.time||0
  const sState=state?.state||{}
  const testVal=Number(sState['snow-plough-depot.test']||0)
  if(testVal!==lastTest){if(lastTest>=0)testStart=t;lastTest=testVal}
  const forceDemo=!!sState['snow-plough-depot.demo-blast']
  const age=forceDemo?2.2:(t-testStart)
  const blasting=forceDemo||(age>=0&&age<5.5)
  const env=forceDemo?1:(blasting?sin(min(1,age/5.5)*PI):0)

  // Idle slow warm-up creep (Wilbrod ALWAYS keeps the wheel oiled), wild spin during blast!
  spinAngle+=blasting?.28:.012
  turbineGrp.rotation.z=spinAngle
  // Snow-Eater No. 4 lurches 1.35 m forward on its greased skids right into the flour drift!
  ploughGrp.position.z=5.25+env*1.35
  throttleGrp.rotation.x=blasting?.46:-.26

  // Billowing white flour & goose-feather clouds arc out of the top red discharge chute!
  puffMat.opacity=blasting?.86*env:0
  if(blasting){
   for(const pf of puffs){
    const u=((t*.95+pf.phase)%1)
    pf.m.position.set(u*4.6,u*2.8-u*u*1.9,sin(u*PI*2+pf.phase*6)*.55)
    const sc=.65+u*2.1
    pf.m.scale.setScalar(sc)
    pf.m.rotation.z=t*2.4+pf.phase*9
   }
  }
 })

 onKitClose(kit,()=>{
  host.removeFromParent()
  for(const d of disposables)d.dispose()
 })
}

// 2. Custom Snow-Plough Depot Yard: 5.2 m Snow-Depth Gauge Pole ("TODAY: 0 IN."),
//    Wilbrod's "ALL-SEASON SLEIGH · PATENT PENDING" on buggy wheels, Highway 11 Signboard,
//    Blizzard-Warning Iron Triangle Gong, Snow-Shovel Rack & Pale Shield Granite Boulders!
export function snowPloughYard(kit,pr){
 const gnd=(x,z)=>kit.ground?kit.ground(x,z):0
 const host=new T.Group()
 host.name='Snow-Plough Depot Yard & Comedic Props'
 host.position.set(0,0,0)
 kit.root.add(host)

 const disposables=[]
 const timberMat=sharedTimberMaterial()
 const paintMat=sharedPaintedWoodMaterial()
 const metalMat=sharedMetalMaterial()
 const brassMat=getDepotBrassMat()
 const stoneMat=sharedDepotStone()
 const gaugeMat=new T.MeshStandardMaterial({map:getGaugeTex(),roughness:.74,metalness:.02,name:'plough-gauge-mat'})
 const sledSignMat=new T.MeshStandardMaterial({map:getSledSignTex(),roughness:.76,metalness:.02,name:'plough-sled-sign'})
 const roadSignMat=new T.MeshStandardMaterial({map:getRoadSignTex(),roughness:.74,metalness:.04,name:'plough-road-sign'})
 disposables.push(gaugeMat,sledSignMat,roadSignMat)

 const wood=[],paint=[],metal=[],brass=[],stone=[]
 const addBox=(arr,w,h,d,x,y,z,col,ry=0,rx=0,rz=0)=>{
  const g=new T.BoxGeometry(w,h,d)
  if(rx)g.rotateX(rx);if(rz)g.rotateZ(rz);if(ry)g.rotateY(ry)
  g.translate(x,y+h*.5,z)
  addPart(arr,g,col)
 }
 const addCyl=(arr,rt,rb,h,x,y,z,col,segs=14,rx=0,rz=0)=>{
  const g=new T.CylinderGeometry(rt,rb,h,segs)
  if(rx)g.rotateX(rx);if(rz)g.rotateZ(rz)
  g.translate(x,y,z)
  addPart(arr,g,col)
 }

 // --- A. 5.2 m Snow-Depth Gauge Pole ("1926: 14 FT 8 IN" ... "TODAY: 0 IN.") at (x=+6.2, z=+8.6) ---
 const gx=6.2,gz=8.6,gy=gnd(gx,gz)
 addBox(stone,.92,.58,.92,gx,gy-.22,gz,0xf0ebe2) // pale Shield granite base plinth
 addBox(wood,.32,5.30,.18,gx,gy+.20,gz,0x5a432e,.35) // stout graduated wooden post
 const gfGeo=new T.PlaneGeometry(.46,4.85)
 const gfF=new T.Mesh(gfGeo,gaugeMat)
 gfF.position.set(gx+.04,gy+2.72,gz+.12);gfF.rotation.y=.35
 const gfB=new T.Mesh(gfGeo,gaugeMat)
 gfB.position.set(gx-.04,gy+2.72,gz-.12);gfB.rotation.y=PI+.35
 host.add(gfF,gfB);disposables.push(gfGeo)
 // Little red tin pointer arrow resting dead on the summer grass at 0 INCHES!
 addBox(paint,.72,.18,.08,gx-.48,gy+.30,gz+.15,0xb82b20,.35)
 // Little weatherproof gable cap atop the 14-foot gauge pole
 addBox(paint,.68,.10,.46,gx,gy+5.48,gz,0xb82b20,.35)

 // --- B. Wilbrod's "ALL-SEASON SLEIGH · PATENT PENDING" (Winter Sleigh Bolted onto 4 Buggy Wheels!) ---
 const slX=-6.6,slZ=7.8,slY=gnd(slX,slZ),slA=.42
 const sledGrp=new T.Group()
 sledGrp.position.set(slX,slY,slZ)
 sledGrp.rotation.y=slA
 host.add(sledGrp)
 const sWood=[],sPaint=[],sMetal=[],sBrass=[]
 // Four mismatched spoked iron-rimmed buggy wheels carrying the winter sleigh absurdly high!
 const wheelSpec=[[-.92,.56,-1.05,.56],[.92,.56,-1.05,.56],[-.88,.44,1.02,.44],[.88,.44,1.02,.44]]
 for(const [wx,wy,wz,wr] of wheelSpec){
  const rim=new T.TorusGeometry(wr,.04,8,20)
  rim.rotateY(PI/2);rim.translate(wx,wy,wz)
  addPart(sMetal,rim,0x2b3138)
  addCyl(sWood,.09,.09,.18,wx,wy,wz,0x6e4f32,10,0,PI/2)
  for(let sp=0;sp<8;sp++){
   const sa=sp*(PI/4)
   const spoke=beamGeo([wx,wy,wz],[wx,wy+sin(sa)*wr,wz+cos(sa)*wr],.022,.022,5)
   if(spoke)addPart(sWood,spoke,0x8a643d)
  }
 }
 // Iron axles bolting the buggy wheels straight underneath the curved wooden winter sleigh runners!
 addBox(sMetal,1.98,.08,.08,0,.52,-1.05,0x282e36)
 addBox(sMetal,1.90,.08,.08,0,.40, 1.02,0x282e36)
 for(const rx of [-.68,.68]){
  addBox(sWood,.08,.10,2.95,rx,.62,.05,0x5f442c) // winter sleigh runners hovering 60 cm off the dirt!
  addBox(sWood,.08,.10,.72,rx,.84,1.62,0x5f442c,0,-.62,0) // curled front sleigh runner tips!
 }
 // Bright crimson-and-cream winter cutter sleigh body perched on top
 addBox(sPaint,1.38,.54,2.28,0,.78,-.08,0x9e2c22)
 addBox(sPaint,1.46,.08,2.34,0,1.30,-.08,0xe8b838) // gold pinstripe rail
 addBox(sPaint,1.34,.58,.14,0,1.28,-1.14,0x8a261e) // high sleigh backrest
 addBox(sPaint,1.34,.42,.62,0,1.02,-.78,0x3d4f62) // blue wool winter lap-blanket on seat in July!
 addBox(sPaint,1.38,.66,.12,0,1.08,1.04,0x9e2c22,0,.22,0) // curved winter dashboard
 // Pair of giant webbed wooden snowshoes strapped proudly to the sleigh flank!
 for(const sz of [-.35,.22]){
  addCyl(sWood,.24,.18,.04,.74,1.08,sz,0xb48a52,12,0,PI/2)
  addBox(sWood,.04,.06,.34,.74,1.08,sz+.24,0x785532)
 }
 // Gleaming brass winter foot-warmer & sleigh-bell bar across the dashboard
 addCyl(sBrass,.024,.024,1.36,0,1.72,1.12,0xc89e40,10,0,PI/2)
 for(const bx of [-.42,-.14,.14,.42])addCyl(sBrass,.045,.045,.09,bx,1.65,1.12,0xd8b252,10)
 addBatch(sledGrp,sWood,timberMat,disposables,true,true)
 addBatch(sledGrp,sPaint,paintMat,disposables,true,true)
 addBatch(sledGrp,sMetal,metalMat,disposables,true,true)
 addBatch(sledGrp,sBrass,brassMat,disposables,true,false)
 // Hand-lettered patent placard posted right beside the wheeled sleigh
 const plX=-4.6,plZ=9.4,plY=gnd(plX,plZ)
 addBox(wood,.10,1.42,.10,plX,plY-.08,plZ,0x5f462f)
 addBox(wood,1.52,.72,.07,plX,plY+1.04,plZ,0x4e3926,.35)
 const ssGeo=new T.PlaneGeometry(1.42,.62)
 const ssF=new T.Mesh(ssGeo,sledSignMat);ssF.position.set(plX+.02,plY+1.40,plZ+.05);ssF.rotation.y=.35
 const ssB=new T.Mesh(ssGeo,sledSignMat);ssB.position.set(plX-.02,plY+1.40,plZ-.05);ssB.rotation.y=PI+.35
 host.add(ssF,ssB);disposables.push(ssGeo)

 // --- C. Blizzard-Warning Iron Triangle Gong on Cedar Gallows (x = +4.8, z = +12.6) ---
 const bx=4.8,bz=12.6,by=gnd(bx,bz)
 addBox(wood,.15,2.55,.15,bx,by-.15,bz,0x614832)
 addBox(wood,.82,.10,.12,bx+.32,by+2.28,bz,0x74583c)
 addBox(wood,.94,.08,.54,bx+.26,by+2.42,bz,0x523f30) // rain cap
 // Forged heavy iron triangle gong suspended by chain + brass striker mallet!
 const triPts=[[bx+.55,by+2.05,bz],[bx+.30,by+1.52,bz],[bx+.80,by+1.52,bz]]
 for(let i=0;i<3;i++){
  const tb=beamGeo(triPts[i],triPts[(i+1)%3],.024,.024,6)
  if(tb)addPart(metal,tb,0x2b313a)
 }
 addCyl(metal,.015,.015,.32,bx+.55,by+2.18,bz,0x3c434d,6)
 addCyl(brass,.032,.032,.42,bx+.14,by+1.38,bz+.12,0xc69d42,10) // brass striker pin

 // --- D. Rack of 6 Oversized Wooden Snow-Shovels & Salt Barrels beside Warming Office (x = -6.2, z = +1.8) ---
 const rx=-6.2,rz=1.8,ry=gnd(rx,rz)
 for(const dx of [-1.05,1.05])addBox(wood,.09,1.38,.09,rx+dx,ry-.08,rz,0x664d35,.25)
 addBox(wood,2.30,.08,.09,rx,ry+1.16,rz,0x785b3d,.25)
 for(let k=0;k<6;k++){
  const ox=-.82+k*.33
  addBox(wood,.04,1.25,.04,rx+ox,ry+.32,rz+.12,0x8f6e48,.25,.14,0)
  addBox(paint,.28,.36,.04,rx+ox,ry+.02,rz+.22,k%2?0xd49c28:0xa63024,.25,.14,0) // big bright snow-scoop blades!
 }

 // --- E. Highway 11 Roadside Timber Signboard (x = -3.8, z = +18.2, facing +Z toward Hwy 11!) ---
 const sx=-3.8,sz=18.2,sy=gnd(sx,sz)
 for(const dx of [-1.22,1.22]){
  addBox(wood,.15,2.55,.15,sx+dx,sy-.20,sz,0x5f4731)
  addBox(stone,.46,.48,.46,sx+dx,sy-.18,sz,0xf0ebe2)
 }
 addBox(wood,2.76,.12,.22,sx,sy+2.32,sz,0x6e5339)
 addBox(wood,2.58,1.28,.10,sx,sy+1.04,sz,0x4c3a29)
 const rsGeo=new T.PlaneGeometry(2.46,1.18)
 const rsF=new T.Mesh(rsGeo,roadSignMat);rsF.position.set(sx,sy+1.68,sz+.06)
 const rsB=new T.Mesh(rsGeo,roadSignMat);rsB.position.set(sx,sy+1.68,sz-.06);rsB.rotation.y=PI
 host.add(rsF,rsB);disposables.push(rsGeo)

 // --- F. Natural Pale Shield Granite Highway-Cut Boulders (wildRocks rockMaterial, unstretched!) ---
 const rockList=[
  [-9.8,13.5,1.25,.42,0],
  [ 8.6,14.8,1.40,-.32,1],
  [ 9.4, 3.2,1.20,.24,2],
  [-12.4,4.8,1.30,-.45,0],
  [ 7.4,-8.2,1.45,.18,1]
 ]
 const buckets=[[],[],[]]
 for(let i=0;i<rockList.length;i++){
  const [px,pz,rad,rot,bi]=rockList[i]
  const py=gnd(px,pz)
  buckets[bi].push({x:px,y:py+rad*.14,z:pz,sx:rad*1.08,sy:rad*.80,sz:rad*.98,ry:rot,rx:0,rz:0})
 }
 const rockDefs=[
  {key:'dep-blk-701',make:()=>block(701,true,11)},
  {key:'dep-wth-709',make:()=>weathered(709,false,3)},
  {key:'dep-blk-719',make:()=>block(719,true,10)}
 ]
 for(let bi=0;bi<buckets.length;bi++){
  const list=buckets[bi];if(!list.length)continue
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

 addBatch(host,wood,timberMat,disposables,true,true)
 addBatch(host,paint,paintMat,disposables,true,true)
 addBatch(host,metal,metalMat,disposables,true,true)
 addBatch(host,brass,brassMat,disposables,true,false)
 addBatch(host,stone,stoneMat,disposables,true,true)

 onKitClose(kit,()=>{
  host.removeFromParent()
  for(const d of disposables)d.dispose()
 })
}
