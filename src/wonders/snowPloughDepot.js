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
import {graniteMasonry} from '../webgpu/stonework.js'
import {buildingSpec} from '../../shared/settle/kit.js'

const {PI,sin,cos,abs,max,min}=Math

let _stoneMat=null,_brassMat=null,_tinRoofMat=null,_ploughSteelMat=null,_driftMat=null
let _fasciaTex=null,_alertTex=null,_driftSignTex=null,_gaugeTex=null,_sledSignTex=null
let _roadSignTex=null,_ploughSideTex=null,_puffTex=null,_cabWinTex=null,_sackTex=null
let _flourDustTex=null,_snowChartTex=null,_cochraneMapTex=null,_blueprintTex=null,_officeWallMat=null,_officeFloorMat=null
let _crewTagTex=null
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

// Comical summer "Fake Snow Drift" material: shovel-scraped pastry flour, vertical drip rills & sawdust flecks!
function getFakeDriftMat(){
 if(_driftMat)return _driftMat
 const S=512
 const cA=document.createElement('canvas');cA.width=S;cA.height=S
 const g=cA.getContext('2d')
 const cB=document.createElement('canvas');cB.width=S;cB.height=S
 const gB=cB.getContext('2d')
 g.fillStyle='#f4efe1';g.fillRect(0,0,S,S)
 gB.fillStyle='#868686';gB.fillRect(0,0,S,S)
 for(let i=0;i<150;i++){
  const x=hash2(i,11)*S,y=hash2(i,12)*S,r=16+hash2(i,13)*44
  const gr=g.createRadialGradient(x,y,2,x,y,r)
  const shade=hash2(i,14)
  if(shade>.70){gr.addColorStop(0,'rgba(214,190,146,0.38)');gr.addColorStop(1,'rgba(240,234,218,0)')}
  else if(shade>.35){gr.addColorStop(0,'rgba(255,254,249,0.58)');gr.addColorStop(1,'rgba(244,239,224,0)')}
  else{gr.addColorStop(0,'rgba(198,188,166,0.34)');gr.addColorStop(1,'rgba(240,234,218,0)')}
  g.fillStyle=gr;g.beginPath();g.arc(x,y,r,0,PI*2);g.fill()
  const gb=gB.createRadialGradient(x,y,2,x,y,r)
  gb.addColorStop(0,shade>.35?'rgba(220,220,220,0.45)':'rgba(60,60,60,0.42)')
  gb.addColorStop(1,'rgba(128,128,128,0)')
  gB.fillStyle=gb;gB.beginPath();gB.arc(x,y,r,0,PI*2);gB.fill()
 }
 // Crisp shovel-blade scoop striations & curved flat scrape ridges
 for(let i=0;i<56;i++){
  const x=hash2(i,31)*S,y=hash2(i,32)*S,len=36+hash2(i,33)*78,ang=-.45+hash2(i,34)*.9
  g.save();g.translate(x,y);g.rotate(ang)
  g.fillStyle='rgba(176,164,142,0.28)';g.fillRect(-len*.5,-3,len,3)
  g.fillStyle='rgba(255,254,250,0.48)';g.fillRect(-len*.5,0,len,3)
  g.restore()
  gB.save();gB.translate(x,y);gB.rotate(ang)
  gB.fillStyle='#484848';gB.fillRect(-len*.5,-3,len,3)
  gB.fillStyle='#d8d8d8';gB.fillRect(-len*.5,0,len,3)
  gB.restore()
 }
 // Vertical flour-slump drip rivulets running down the mound faces
 for(let i=0;i<42;i++){
  const x=hash2(i,51)*S,y=hash2(i,52)*S,h=32+hash2(i,53)*88,w=3+hash2(i,54)*5
  const dg=g.createLinearGradient(x,y,x,y+h)
  dg.addColorStop(0,'rgba(255,253,246,0.52)');dg.addColorStop(1,'rgba(196,184,162,0.0)')
  g.fillStyle=dg;g.fillRect(x,y,w,h)
  gB.fillStyle='rgba(218,218,218,0.45)';gB.fillRect(x,y,w,h)
 }
 // Fine sawdust shavings & white goose-feather wisps
 for(let i=0;i<360;i++){
  const x=hash2(i,21)*S,y=hash2(i,22)*S,a=hash2(i,23)*PI
  g.save();g.translate(x,y);g.rotate(a)
  g.fillStyle=hash2(i,24)>.45?'rgba(255,255,252,0.72)':'rgba(192,158,108,0.46)'
  g.fillRect(-5,-1.1,10,2.2)
  g.restore()
 }
 const map=new T.CanvasTexture(cA);map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(2.4,2.0);map.colorSpace=T.SRGBColorSpace
 const bumpMap=new T.CanvasTexture(cB);bumpMap.wrapS=bumpMap.wrapT=T.RepeatWrapping;bumpMap.repeat.set(2.4,2.0)
 _driftMat=new T.MeshStandardMaterial({map,bumpMap,bumpScale:.038,roughness:.95,metalness:0,vertexColors:true,name:'plough-fake-drift'})
 _driftMat.userData.shared=true
 return _driftMat
}

// Soft feathered flour-dusting apron & spilled sack powder fanning out across the green July grass!
function getFlourDustTex(){
 if(_flourDustTex)return _flourDustTex
 const S=512,cx=S*.5,cy=S*.5
 const c=document.createElement('canvas');c.width=S;c.height=S
 const g=c.getContext('2d')
 g.clearRect(0,0,S,S)
 // Soft feathered irregular flour apron kept well inside the canvas so NO rectangular edge ever shows!
 const lobes=[
  [cx,cy,175,135,0.78],[cx-58,cy+16,120,92,0.68],[cx+60,cy+12,115,88,0.64],
  [cx-86,cy+46,78,58,0.72],[cx+74,cy+42,72,54,0.52],[cx-10,cy+64,95,52,0.50]
 ]
 for(const [lx,ly,rx,ry,op] of lobes){
  g.save();g.translate(lx,ly);g.scale(1,ry/rx)
  const gr=g.createRadialGradient(0,0,rx*.12,0,0,rx)
  gr.addColorStop(0,'rgba(246,242,229,'+op+')')
  gr.addColorStop(0.45,'rgba(242,236,218,'+(op*.54)+')')
  gr.addColorStop(0.78,'rgba(232,224,202,'+(op*.14)+')')
  gr.addColorStop(1,'rgba(232,224,202,0)')
  g.fillStyle=gr;g.beginPath();g.arc(0,0,rx,0,PI*2);g.fill()
  g.restore()
 }
 // Fine powdery flour speckles & sawdust crumbs (no oversized coins!) fading organically into the grass
 for(let i=0;i<900;i++){
  const ang=hash2(i,71)*PI*2,rad=48+Math.pow(hash2(i,72),.68)*158
  const px=cx+cos(ang)*rad,py=cy+sin(ang)*rad*.74
  const r=0.8+hash2(i,73)*2.4
  const fade=max(0,1-rad/212)
  const saw=hash2(i,74)>.72
  const a=fade*((saw?.24:.20)+hash2(i,75)*(saw?.32:.42))
  g.fillStyle=saw?'rgba(214,184,132,'+a+')':'rgba(248,244,232,'+a+')'
  g.beginPath();g.arc(px,py,r,0,PI*2);g.fill()
 }
 // Smooth elliptical alpha mask guarantees 0 opacity near all four borders
 g.globalCompositeOperation='destination-in'
 g.save();g.translate(cx,cy);g.scale(1,.82)
 const mask=g.createRadialGradient(0,0,120,0,0,242)
 mask.addColorStop(0,'rgba(255,255,255,1)')
 mask.addColorStop(0.68,'rgba(255,255,255,0.85)')
 mask.addColorStop(1,'rgba(255,255,255,0)')
 g.fillStyle=mask;g.beginPath();g.arc(0,0,242,0,PI*2);g.fill()
 g.restore()
 g.globalCompositeOperation='source-over'
 _flourDustTex=new T.CanvasTexture(c);_flourDustTex.colorSpace=T.SRGBColorSpace
 return _flourDustTex
}

// Wilbrod's framed HIGHWAY 11 SNOWFALL LEDGER (1898-1934) wall chart inside the Warming Office
function getSnowChartTex(){
 if(_snowChartTex)return _snowChartTex
 const W=768,H=464
 const c=document.createElement('canvas');c.width=W;c.height=H
 const g=c.getContext('2d')
 g.fillStyle='#f3ead4';g.fillRect(0,0,W,H)
 g.strokeStyle='#3d2b1a';g.lineWidth=14;g.strokeRect(7,7,W-14,H-14)
 g.strokeStyle='#8e3224';g.lineWidth=3;g.strokeRect(22,22,W-44,H-44)
 g.textAlign='center'
 g.fillStyle='#1d242b';g.font='bold 30px Georgia, serif'
 g.fillText('HIGHWAY 11 SNOWFALL LEDGER (1898-1934)',W/2,64)
 g.fillStyle='#6c4a2d';g.font='italic 18px Georgia, serif'
 g.fillText('MEASURED BY FOREMAN W. LAJOIE · OFFICIAL DRIFT HEIGHTS (FEET)',W/2,92)
 const gx0=86,gx1=W-48,gy0=126,gy1=382
 g.strokeStyle='rgba(44,62,80,0.22)';g.lineWidth=2
 g.font='bold 16px Georgia, serif';g.textAlign='right';g.fillStyle='#2a343e'
 for(let ft=0;ft<=16;ft+=4){
  const yy=gy1-(ft/16)*(gy1-gy0)
  g.beginPath();g.moveTo(gx0,yy);g.lineTo(gx1,yy);g.stroke()
  g.fillText(ft+' FT',gx0-12,yy+6)
 }
 const bars=[
  ['1898',8.2,'#466f94'],['1904',10.6,'#3f678c'],['1910',9.4,'#4a7499'],['1916',12.1,'#345c82'],
  ['1922',11.0,'#426b90'],['1926',14.7,'#b82a1e'],['1930',10.4,'#466f94'],['1933',11.8,'#3a6288'],
  ['JULY 14',0.15,'#2e6e36']
 ]
 const step=(gx1-gx0)/bars.length
 bars.forEach(([yr,val,col],i)=>{
  const bx=gx0+i*step+12,bw=step-24,bh=(val/16)*(gy1-gy0)
  g.fillStyle=col;g.fillRect(bx,gy1-bh,bw,bh)
  g.strokeStyle='#1f262d';g.lineWidth=2;g.strokeRect(bx,gy1-bh,bw,bh)
  g.fillStyle=yr==='JULY 14'?'#9c2218':'#23282e';g.font='bold 14px Georgia, serif';g.textAlign='center'
  g.fillText(yr,bx+bw/2,gy1+22)
 })
 g.fillStyle='#a8261a';g.font='bold 17px Georgia, serif';g.textAlign='center'
 g.fillText('1926 RECORD: 14 FT 8 IN!',gx0+5.5*step,gy0+14)
 g.fillStyle='#8c2218';g.font='bold 15px Georgia, serif'
 g.fillText('0.0 IN.',gx0+8.5*step,gy1-46)
 g.fillText('(SUSPICIOUS!)',gx0+8.5*step,gy1-26)
 g.strokeStyle='#242a30';g.lineWidth=3
 g.beginPath();g.moveTo(gx0,gy0);g.lineTo(gx0,gy1);g.lineTo(gx1,gy1);g.stroke()
 _snowChartTex=new T.CanvasTexture(c);_snowChartTex.colorSpace=T.SRGBColorSpace
 return _snowChartTex
}

// Wilbrod's framed COCHRANE COLD-FRONT TRACKER blizzard map on the right office wall
function getCochraneMapTex(){
 if(_cochraneMapTex)return _cochraneMapTex
 const W=512,H=384
 const c=document.createElement('canvas');c.width=W;c.height=H
 const g=c.getContext('2d')
 g.fillStyle='#24333d';g.fillRect(0,0,W,H)
 g.strokeStyle='#c9a252';g.lineWidth=10;g.strokeRect(8,8,W-16,H-16)
 g.textAlign='center'
 g.fillStyle='#f4ebd4';g.font='bold 24px Georgia, serif'
 g.fillText('COCHRANE COLD-FRONT TRACKER',W/2,46)
 g.strokeStyle='rgba(200,224,238,0.14)';g.lineWidth=1.5
 for(let x=48;x<W-32;x+=48){g.beginPath();g.moveTo(x,64);g.lineTo(x,H-36);g.stroke()}
 for(let y=64;y<H-32;y+=48){g.beginPath();g.moveTo(32,y);g.lineTo(W-32,y);g.stroke()}
 g.strokeStyle='#7cc6f0';g.lineWidth=6
 for(const [x0,y0,x1,y1] of [[120,88,245,255],[255,82,265,248],[388,92,285,258]]){
  g.beginPath();g.moveTo(x0,y0);g.lineTo(x1,y1);g.stroke()
  g.fillStyle='#7cc6f0';g.beginPath();g.arc(x1,y1,7,0,PI*2);g.fill()
 }
 g.fillStyle='#b8e4ff';g.font='bold 18px Georgia, serif'
 g.fillText('ARCTIC GUSTS (ANY MINUTE!)',W/2,92)
 g.strokeStyle='#e04838';g.lineWidth=4
 g.beginPath();g.arc(W/2,276,34,0,PI*2);g.stroke()
 g.fillStyle='#e04838';g.beginPath();g.arc(W/2,276,8,0,PI*2);g.fill()
 g.fillStyle='#f8e4a0';g.font='bold 20px Georgia, serif'
 g.fillText('HIGHWAY 11 DEPOT · STAND BY!',W/2,344)
 _cochraneMapTex=new T.CanvasTexture(c);_cochraneMapTex.colorSpace=T.SRGBColorSpace
 return _cochraneMapTex
}

// Rolled snowdrift cross-section blueprint spread across Wilbrod's drafting desk
function getBlueprintTex(){
 if(_blueprintTex)return _blueprintTex
 const W=512,H=320
 const c=document.createElement('canvas');c.width=W;c.height=H
 const g=c.getContext('2d')
 g.fillStyle='#244b78';g.fillRect(0,0,W,H)
 g.strokeStyle='rgba(235,246,255,0.22)';g.lineWidth=1
 for(let x=0;x<W;x+=24){g.beginPath();g.moveTo(x,0);g.lineTo(x,H);g.stroke()}
 for(let y=0;y<H;y+=24){g.beginPath();g.moveTo(0,y);g.lineTo(W,y);g.stroke()}
 g.strokeStyle='#eef7ff';g.lineWidth=3;g.strokeRect(14,14,W-28,H-28)
 g.beginPath();g.arc(148,162,74,0,PI*2);g.stroke()
 for(let k=0;k<6;k++){
  const a=k*PI/3
  g.beginPath();g.moveTo(148,162);g.lineTo(148+cos(a)*70,162+sin(a)*70);g.stroke()
 }
 g.beginPath();g.moveTo(250,240);g.quadraticCurveTo(340,78,468,240);g.stroke()
 g.fillStyle='#eef7ff';g.font='bold 18px Georgia, serif';g.textAlign='center'
 g.fillText('SNOW-EATER NO. 4 · ROTARY & DRIFT SPEC',W/2,44)
 g.font='14px Georgia, serif'
 g.fillText('FLOUR TEST GRADE: PASTRY FINE',362,276)
 _blueprintTex=new T.CanvasTexture(c);_blueprintTex.colorSpace=T.SRGBColorSpace
 return _blueprintTex
}

// Warm honey-pine planked wall & bare oiled plank floor materials for Wilbrod's Warming Office
function getOfficeInteriorMats(){
 if(_officeWallMat&&_officeFloorMat)return {wall:_officeWallMat,floor:_officeFloorMat}
 const makePlanks=(W,H,base,tints,boards,dust=false)=>{
  const c=document.createElement('canvas');c.width=W;c.height=H
  const g=c.getContext('2d')
  g.fillStyle=base;g.fillRect(0,0,W,H)
  const bh=H/boards
  for(let i=0;i<boards;i++){
   g.fillStyle=tints[i%tints.length]
   g.fillRect(0,i*bh,W,bh-2)
   for(let k=0;k<18;k++){
    g.fillStyle=k%2?'rgba(62,40,20,0.08)':'rgba(255,236,204,0.06)'
    g.fillRect(0,i*bh+hash2(i*23+k,9)*bh,W,1.5)
   }
   g.fillStyle='rgba(42,28,16,0.42)';g.fillRect(0,(i+1)*bh-2,W,2)
  }
  if(dust){
   for(let i=0;i<40;i++){
    const x=W*.28+hash2(i,81)*W*.44,y=H*.55+hash2(i,82)*H*.42,r=6+hash2(i,83)*26
    const gr=g.createRadialGradient(x,y,1,x,y,r)
    gr.addColorStop(0,'rgba(245,239,224,0.22)');gr.addColorStop(1,'rgba(245,239,224,0)')
    g.fillStyle=gr;g.beginPath();g.arc(x,y,r,0,PI*2);g.fill()
   }
  }
  const tex=new T.CanvasTexture(c);tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.colorSpace=T.SRGBColorSpace
  return tex
 }
 const wTex=makePlanks(512,512,'#b89364',['#bd9868','#b08a5c','#c4a070','#a88355'],12,false)
 wTex.repeat.set(1.5,1.2)
 _officeWallMat=new T.MeshStandardMaterial({map:wTex,roughness:.84,metalness:0,vertexColors:true,name:'depot-office-wall'})
 _officeWallMat.userData.shared=true
 const fTex=makePlanks(512,512,'#825e3c',['#886441','#7c5938','#906c48','#745233'],10,true)
 fTex.repeat.set(1.4,1.4)
 _officeFloorMat=new T.MeshStandardMaterial({map:fTex,roughness:.78,metalness:0,vertexColors:true,name:'depot-office-floor'})
 _officeFloorMat.userData.shared=true
 return {wall:_officeWallMat,floor:_officeFloorMat}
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

// Repurposed yellow-and-black-striped steel snow-plough blade upright roadside sign (high-res, anisotropy=8!)
function getRoadSignTex(){
 if(_roadSignTex)return _roadSignTex
 const W=1024,H=512
 const c=document.createElement('canvas');c.width=W;c.height=H
 const g=c.getContext('2d')
 g.fillStyle='#e0a824';g.fillRect(0,0,W,H)
 // Diagonal black highway-plough hazard chevrons along left & right steel wing edges!
 g.fillStyle='#1f2328'
 for(let y=-120;y<H+120;y+=64){
  g.beginPath();g.moveTo(0,y);g.lineTo(96,y+56);g.lineTo(96,y+88);g.lineTo(0,y+32);g.closePath();g.fill()
  g.beginPath();g.moveTo(W,y);g.lineTo(W-96,y+56);g.lineTo(W-96,y+88);g.lineTo(W,y+32);g.closePath();g.fill()
 }
 g.strokeStyle='#1f2328';g.lineWidth=18;g.strokeRect(108,22,W-216,H-44)
 g.textAlign='center'
 g.fillStyle='#1b1f24';g.font='bold 74px Georgia, serif'
 g.fillText('SNOW-PLOUGH DEPOT',W/2,148,W-260)
 g.fillStyle='#8c2218';g.font='bold 52px Georgia, serif'
 g.fillText('READY SINCE JUNE 14',W/2,246,W-260)
 g.fillStyle='#1f2328';g.font='bold 44px Georgia, serif'
 g.fillText('PULL THROTTLE · TEST JULY DRIFT',W/2,340,W-260)
 g.fillStyle='#3c3428';g.font='bold 38px Georgia, serif'
 g.fillText('HWY 11 · SNOW-EATER NO. 4',W/2,424,W-260)
 _roadSignTex=new T.CanvasTexture(c);_roadSignTex.colorSpace=T.SRGBColorSpace;_roadSignTex.anisotropy=8
 return _roadSignTex
}

// Hand-lettered wooden crew name-tags pinned to Wilbrod's 3 burlap flour-sack snowmen!
function getCrewTagTex(idx){
 if(!_crewTagTex)_crewTagTex={}
 if(_crewTagTex[idx])return _crewTagTex[idx]
 const labels=[
  ['STAN','SHOVEL #1','#9e261c'],
  ['MAURICE','SHOVEL #2','#214e78'],
  ['THE NEW GUY','(MELTED)','#2c5c32']
 ][idx]
 const W=512,H=256
 const c=document.createElement('canvas');c.width=W;c.height=H
 const g=c.getContext('2d')
 g.fillStyle='#f3e8ce';g.fillRect(0,0,W,H)
 g.strokeStyle='#3d2b1a';g.lineWidth=14;g.strokeRect(10,10,W-20,H-20)
 g.textAlign='center'
 g.fillStyle=labels[2];g.font='bold 74px Georgia, serif'
 g.fillText(labels[0],W/2,118,W-60)
 g.fillStyle='#24282e';g.font='bold 56px Georgia, serif'
 g.fillText(labels[1],W/2,202,W-60)
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8
 _crewTagTex[idx]=tex
 return tex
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

 // --- E. THE SUMMER PUNCHLINE: "OFFICIAL JULY TEST DRIFT" (Shovel-Marked Flour Drift, Drips, Soft Edge & Grass Dust!) ---
 const ba=bldg.a||0,bCos=cos(ba),bSin=sin(ba)
 const localGnd=(lx,lz)=>kit.ground?(kit.ground(bldg.x+lx*bCos+lz*bSin,bldg.z-lx*bSin+lz*bCos)-y):0
 {
  const dW=4.8,dD=3.6,cx=0,cz=9.88
  const hg=new T.PlaneGeometry(dW,dD,48,38)
  hg.rotateX(-PI/2)
  const pos=hg.attributes.position
  // 7 distinct concave shovel-scoop cuts carved into the front and shoulders of the mound
  const scoops=[
   [-1.18, 0.56, .62, .44, .34],
   [-0.36, 0.72, .58, .40, .38],
   [ 0.54, 0.66, .64, .42, .36],
   [ 1.32, 0.42, .56, .40, .30],
   [-1.56,-0.12, .54, .42, .24],
   [ 1.52,-0.18, .54, .42, .24],
   [ 0.08,-0.58, .68, .46, .28]
  ]
  const cols=new Float32Array(pos.count*3)
  const tmpC=new T.Color()
  for(let i=0;i<pos.count;i++){
   const lx=pos.getX(i),lz=pos.getZ(i)
   const gY=localGnd(lx+cx,lz+cz)
   const ang=Math.atan2(lz,lx)
   const edgeWobble=1+.15*sin(ang*3+.6)+.11*cos(ang*5-1.1)+.07*sin(ang*7+2.2)
   const nx=lx/(dW*.44*edgeWobble),nz=lz/(dD*.44*edgeWobble)
   const r2=nx*nx+nz*nz
   let h=0
   if(r2<1.0){
    const falloff=Math.pow(1-r2,1.65)
    const ridge1=Math.exp(-((lx+.28)*(lx+.28)*.42+(lz+.08)*(lz+.08)*.75))*1.12
    const ridge2=Math.exp(-((lx-1.08)*(lx-1.08)*.75+(lz-.06)*(lz-.06)*1.10))*.74
    const ridge3=Math.exp(-((lx+1.38)*(lx+1.38)*.88+(lz-.22)*(lz-.22)*1.25))*.58
    h=(ridge1+ridge2+ridge3)*(.35+.65*falloff)
    let scoopCut=0
    for(const [sx,sz,srx,srz,sd] of scoops){
     const dx=(lx-sx)/srx,dz=(lz-sz)/srz,d2=dx*dx+dz*dz
     if(d2<1.0){
      const bowl=Math.pow(1-d2,1.35)
      scoopCut+=bowl*sd
     }else if(d2<1.45){
      const rim=Math.sin((1.45-d2)/.45*PI)
      h+=rim*sd*.16*falloff
     }
    }
    h=max(0,h-scoopCut)
    const dripPhase=sin(lx*7.4+sin(lz*3.2)*.8)*cos(lz*4.5-lx*2.1)
    const drips=max(0,dripPhase)*0.085*Math.exp(-Math.abs(r2-.52)*4.2)
    h+=drips+.035*sin(lx*9.5+lz*7.2)*falloff
    // Taper outer perimeter cleanly below the true local ground contour so no skirt rectangle ever shows!
    const edgeDip=r2>.78?-((r2-.78)/.22)*0.22:0
    pos.setY(i,gY+h+edgeDip)
    const sawMix=max(0,min(1,(r2-.42)*1.5))*((sin(lx*4.1-lz*3.3)*.5+.5))
    const shadow=max(0,min(1,scoopCut*1.45))
    tmpC.setRGB(.96-shadow*.09-sawMix*.05,.94-shadow*.10-sawMix*.09,.88-shadow*.11-sawMix*.18)
   }else{
    pos.setY(i,gY-0.32)
    tmpC.setRGB(.90,.86,.76)
   }
   cols[i*3]=tmpC.r;cols[i*3+1]=tmpC.g;cols[i*3+2]=tmpC.b
  }
  hg.setAttribute('color',new T.BufferAttribute(cols,3))
  hg.computeVertexNormals()
  hg.translate(cx,0,cz)
  const driftMesh=new T.Mesh(hg,driftMat)
  driftMesh.castShadow=driftMesh.receiveShadow=true
  host.add(driftMesh);disposables.push(hg)
 }
 // Soft feathered white flour-dusting & spilled powder fan hugging the true sloping July grass!
 {
  const dustMat=new T.MeshStandardMaterial({
   map:getFlourDustTex(),transparent:true,depthWrite:false,roughness:.96,metalness:0,
   polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,name:'plough-flour-dust'
  })
  const dustGeo=new T.PlaneGeometry(7.2,5.6,18,14)
  dustGeo.rotateX(-PI/2)
  const dp=dustGeo.attributes.position
  for(let i=0;i<dp.count;i++){
   const vx=dp.getX(i),vz=dp.getZ(i)
   dp.setY(i,localGnd(vx,vz+10.15)+.028)
  }
  dustGeo.computeVertexNormals()
  const dustM=new T.Mesh(dustGeo,dustMat)
  dustM.position.set(0,0,10.15)
  dustM.receiveShadow=true
  host.add(dustM);disposables.push(dustMat,dustGeo)
 }
 // Small slumped flour spill cones pouring onto the greased oak rails & out of the burst flour sack!
 for(const [dx,dz,rx,ry,rz,col] of [[-1.22,8.58,.38,.18,.44,0xf5f0e2],[1.22,8.64,.36,.16,.40,0xf2ecdc],[-1.68,11.12,.58,.24,.48,0xf6f1e4]]){
  const sg=new T.ConeGeometry(1,1,16,3)
  sg.scale(rx,ry,rz)
  sg.translate(dx,ry*.46,dz)
  addPart(drift,sg,col)
 }
 // Propped stenciled "NORTHERN PASTRY FLOUR" burst canvas sacks leaning right against the fake drift!
 const sackSpecs=[[-1.92,11.28,.34,.24],[1.82,11.18,-.28,-.22],[-2.58,10.58,.58,.28]]
 const sackGeo=new T.BoxGeometry(.48,.76,.26)
 disposables.push(sackGeo)
 for(const [fx,fz,ry,rz] of sackSpecs){
  const sm=new T.Mesh(sackGeo,sackMat)
  sm.position.set(fx,.34,fz);sm.rotation.set(.18,ry,rz)
  sm.castShadow=sm.receiveShadow=true
  host.add(sm)
 }
 // Weathered ash-handled snow shovel stabbed upright at a jaunty angle right into the shoulder of the flour drift!
 {
  const shGrp=new T.Group()
  shGrp.position.set(1.18,.52,9.72);shGrp.rotation.set(.16,-.32,-.24)
  const sw=[],sp=[],sm=[]
  addBox(sp,.38,.36,.035,0,.16,0,0xb23224)
  addBox(sm,.39,.05,.042,0,.01,0,0x49525c)
  addCyl(sw,.024,.026,1.18,0,.86,0,0x96724c,8)
  addBox(sw,.14,.035,.035,0,1.46,0,0x7d5d3c)
  for(const dx of [-.06,.06])addBox(sw,.025,.12,.03,dx,1.35,0,0x7d5d3c)
  addBatch(shGrp,sw,timberMat,disposables,true,true)
  addBatch(shGrp,sp,paintMat,disposables,true,true)
  addBatch(shGrp,sm,metalMat,disposables,true,true)
  host.add(shGrp)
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
 addBatch(host,stone,graniteMasonry({vertexColors:true}),disposables,true,true)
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

 // --- E. Repurposed Curved Steel Snow-Plough Wing Blade Upright Sign (x = -3.8, z = +18.2) ---
 {
  const sx=-3.8,sz=18.2,sy=gnd(sx,sz)
  // Heavy riveted black iron A-frame tripod bolted to granite chocks
  for(const dx of [-1.12,1.12]){
   addBox(stone,.54,.44,.58,sx+dx,sy-.18,sz,0xeee9e0)
   const fLeg=beamGeo([sx+dx,sy+.10,sz+.56],[sx+dx,sy+2.36,sz-.04],.055,.055,5,{square:true})
   const bLeg=beamGeo([sx+dx,sy+.10,sz-.64],[sx+dx,sy+2.36,sz-.04],.055,.055,5,{square:true})
   if(fLeg)addPart(metal,fLeg,0x252b32)
   if(bLeg)addPart(metal,bLeg,0x252b32)
  }
  // Heavy curved-back steel snow-plough wing blade mounted sideways as the depot sign!
  addBox(paint,2.92,1.46,.14,sx,sy+.86,sz,0xd8a022)
  addBox(metal,3.00,.14,.22,sx,sy+.80,sz+.02,0x22262c) // heavy bottom ice-scraper cutting edge!
  addBox(metal,2.96,.10,.18,sx,sy+2.28,sz,0x252b32) // top rolled steel flange
  const rsGeo=new T.PlaneGeometry(2.80,1.34)
  const rsF=new T.Mesh(rsGeo,roadSignMat);rsF.position.set(sx,sy+1.59,sz+.08)
  const rsB=new T.Mesh(rsGeo,roadSignMat);rsB.position.set(sx,sy+1.59,sz-.08);rsB.rotation.y=PI
  host.add(rsF,rsB);disposables.push(rsGeo)
 }

 // --- E2. WILBROD'S "JULY BLIZZARD CREW": 3 Burlap Flour-Sack Snowmen in Knit Toques & Scarves! ---
 {
  const crewMat=new T.MeshStandardMaterial({color:0xf0e7d0,roughness:.94,metalness:0,vertexColors:true,name:'plough-crew-burlap'})
  const dustMat=new T.MeshStandardMaterial({map:getFlourDustTex(),transparent:true,depthWrite:false,roughness:.96,name:'plough-crew-puddle'})
  disposables.push(crewMat,dustMat)
  const crewParts=[]
  const addSph=(arr,r,x,yy,z,sx,sy,sz,col,seg=12)=>{
   const g=new T.SphereGeometry(r,seg,seg);g.scale(sx,sy,sz);g.translate(x,yy,z);addPart(arr,g,col)
  }
  // Snowmen 1 & 2 standing proudly on duty beside the campfire: STAN (red toque) & MAURICE (navy toque)
  const standing=[
   {idx:0,x:-4.0,z:1.9,rot:.32,toque:0xb82c20,scarf:0x2b5c86,shovelCol:0xd49c28},
   {idx:1,x:-3.5,z:3.3,rot:-.24,toque:0x244e78,scarf:0xb82c20,shovelCol:0xa82c20}
  ]
  for(const sm of standing){
   const by=gnd(sm.x,sm.z)
   // Three tied burlap pastry-flour sacks stacked like a snowman!
   addSph(crewParts,.44,sm.x,by+.36,sm.z,1.08,.92,1.04,0xe8dec6,14)
   addSph(crewParts,.34,sm.x,by+.94,sm.z,1.02,.96,1.00,0xf0e8d4,14)
   addSph(crewParts,.24,sm.x,by+1.42,sm.z,1.00,1.02,1.00,0xf5efe0,12)
   // Wool knit toque + pom-pom + knit scarf wrapping the flour-sack neck!
   addSph(paint,.245,sm.x,by+1.54,sm.z,1.04,.82,1.04,sm.toque,12)
   addSph(paint,.08,sm.x,by+1.78,sm.z,1,1,1,0xf4ecda,8)
   const scT=new T.TorusGeometry(.22,.055,8,16);scT.rotateX(PI/2);scT.translate(sm.x,by+1.22,sm.z);addPart(paint,scT,sm.scarf)
   // Painted wooden carrot peg nose + coal eyes facing +Z (rotated by sm.rot)
   const nx=sin(sm.rot),nz=cos(sm.rot)
   const nose=new T.ConeGeometry(.04,.22,8);nose.rotateX(PI/2);nose.rotateY(sm.rot)
   nose.translate(sm.x+nx*.30,by+1.42,sm.z+nz*.30);addPart(paint,nose,0xe86e1c)
   for(const ex of [-.08,.08]){
    const px=sm.x+nx*.22+nz*ex,pz=sm.z+nz*.22-nx*ex
    addSph(metal,.028,px,by+1.49,pz,1,1,1,0x1a1e24,6)
   }
   // Stick arms holding an upright snow-shovel ready for July blizzards!
   const armR=beamGeo([sm.x+nz*.28,by+1.02,sm.z-nx*.28],[sm.x+nz*.66+nx*.14,by+1.16,sm.z-nx*.66+nz*.14],.028,.024,5)
   const armL=beamGeo([sm.x-nz*.28,by+1.02,sm.z+nx*.28],[sm.x-nz*.62+nx*.10,by+.84,sm.z+nx*.62+nz*.10],.028,.024,5)
   if(armR)addPart(wood,armR,0x64482e);if(armL)addPart(wood,armL,0x64482e)
   const shX=sm.x+nz*.68+nx*.14,shZ=sm.z-nx*.68+nz*.14
   addCyl(wood,.018,.020,1.42,shX,by+.88,shZ,0x8c6842,6)
   addBox(paint,.28,.34,.04,shX,by+.02,shZ,sm.shovelCol,sm.rot)
   // Crisp wooden chest name-tag hanging on the middle flour sack!
   const tMat=new T.MeshStandardMaterial({map:getCrewTagTex(sm.idx),roughness:.78,name:'crew-tag-'+sm.idx})
   disposables.push(tMat)
   const tGeo=new T.PlaneGeometry(.46,.23)
   const tm=new T.Mesh(tGeo,tMat)
   tm.position.set(sm.x+nx*.37,by+.96,sm.z+nz*.37);tm.rotation.y=sm.rot
   host.add(tm);disposables.push(tGeo)
  }
  // Snowman 3: "THE NEW GUY (MELTED)" slumped hilariously into a puddle of flour with fallen green toque & carrot!
  {
   const mx=-4.9,mz=4.1,my=gnd(mx,mz)
   const pud=new T.Mesh(new T.PlaneGeometry(2.1,1.9),dustMat)
   pud.rotation.x=-PI/2;pud.position.set(mx,my+.03,mz);host.add(pud);disposables.push(pud.geometry)
   addSph(crewParts,.52,mx,my+.16,mz,1.25,.42,1.18,0xede5cf,14) // slumped pancake flour-sack body!
   addSph(crewParts,.26,mx+.16,my+.32,mz+.14,1.08,.58,1.02,0xf4ede0,12) // sagging head!
   addSph(paint,.24,mx+.22,my+.44,mz+.18,1.04,.64,1.04,0x2e6e36,10) // green wool toque sliding sideways
   const cn=new T.ConeGeometry(.038,.20,8);cn.rotateZ(PI/2);cn.translate(mx+.36,my+.16,mz+.46);addPart(paint,cn,0xe86e1c) // fallen carrot
   // Tilted name-tag stake stuck right into the melted flour puddle!
   addBox(wood,.05,.62,.05,mx-.24,my-.04,mz+.42,0x5a422c,.18)
   const tMat=new T.MeshStandardMaterial({map:getCrewTagTex(2),roughness:.78,name:'crew-tag-2'})
   disposables.push(tMat)
   const tGeo=new T.PlaneGeometry(.56,.28)
   const tm=new T.Mesh(tGeo,tMat);tm.position.set(mx-.24,my+.48,mz+.46);tm.rotation.y=.22
   const tmB=new T.Mesh(tGeo,tMat);tmB.position.set(mx-.24,my+.48,mz+.39);tmB.rotation.y=PI+.22
   host.add(tm,tmB);disposables.push(tGeo)
  }
  addBatch(host,crewParts,crewMat,disposables,true,true)
 }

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
 addBatch(host,stone,graniteMasonry({vertexColors:true}),disposables,true,true)

 onKitClose(kit,()=>{
  host.removeFromParent()
  for(const d of disposables)d.dispose()
 })
}

// 3. Bespoke Walkable Depot Warming Office (custom:'depot-warming-office', type:'hut', open:true):
//    Unmistakably Wilbrod's winter-obsessed July HQ:
//    - 40 individual snow shovels packed double-tier along the entire left wall
//    - Framed HIGHWAY 11 SNOWFALL LEDGER & COCHRANE COLD-FRONT TRACKER wall charts
//    - Heavy pine drafting desk with rolled rotary blueprint, winter strongbox & gleaming brass snow-drift calipers
//    - CAPTAIN CHILLY: a proud taxidermied Emperor penguin on a turned cedar pedestal wearing a red knit scarf
//    - Roaring July cast-iron pot-belly stove with glowing firebox, steaming copper kettle & smoking stovepipe!
export function depotWarmingOffice(kit,bldg,y){
 const sp=buildingSpec(bldg)
 const W=sp.w,D=sp.d,H=sp.h,ridge=sp.ridge,dw=sp.door
 const hw=W*.5,hd=D*.5,flY=.08,dh=min(2.16,H-.24)

 const host=new T.Group()
 host.name='Depot Warming Office (Wilbrod Lajoie)'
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
 const {wall:inWallMat,floor:inFloorMat}=getOfficeInteriorMats()

 const chartMat=new T.MeshStandardMaterial({map:getSnowChartTex(),roughness:.74,metalness:.02,name:'office-snow-chart'})
 const mapMat=new T.MeshStandardMaterial({map:getCochraneMapTex(),roughness:.76,metalness:.02,name:'office-cochrane-map'})
 const bpMat=new T.MeshStandardMaterial({map:getBlueprintTex(),roughness:.78,metalness:.02,name:'office-blueprint'})
 const glassMat=new T.MeshStandardMaterial({color:0xdcecf5,roughness:.12,metalness:.15,transparent:true,opacity:.28,side:T.DoubleSide,name:'office-daylight-glass'})
 const fireMat=new T.MeshStandardMaterial({color:0xff7618,emissive:0xff5208,emissiveIntensity:2.2,roughness:.35,name:'office-stove-fire'})
 const penguinMat=new T.MeshStandardMaterial({roughness:.34,metalness:.08,vertexColors:true,name:'office-stuffed-penguin'})
 const lampGlassMat=new T.MeshStandardMaterial({color:0xfff1c4,emissive:0xffc652,emissiveIntensity:1.15,roughness:.16,name:'office-lamp-globe'})
 disposables.push(chartMat,mapMat,bpMat,glassMat,fireMat,penguinMat,lampGlassMat)

 const wood=[],paint=[],inWall=[],inFloor=[],metal=[],brass=[],stone=[],tin=[],peng=[]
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
 const addSph=(arr,r,x,yy,z,sx,sy,sz,col,seg=14)=>{
  const g=new T.SphereGeometry(r,seg,seg)
  g.scale(sx,sy,sz);g.translate(x,yy,z)
  addPart(arr,g,col)
 }

 // --- A. Pale Shield Granite Plinth & Bare Oiled Pine Plank Floor (NO generic hut rug!) ---
 addBox(stone,W+.28,1.12,D+.28,0,-1.10,0,0xeee9e0)
 addBox(stone,dw+.52,.44,.48,0,-.34,hd+.24,0xebe5da)
 addBox(inFloor,W-.24,.08,D-.24,0,.02,0,0xffffff)

 // --- B. Crimson Board-and-Batten Exterior + Warm Honey-Pine Interior Walls + Daylight Windows ---
 const extRed=0x8f3426,trimCol=0xf0e7d4
 addBox(paint,W,H,.09,0,flY,-hd+.045,extRed)
 addBox(inWall,W-.20,H-.06,.09,0,flY,-hd+.13,0xf2e4cc)
 addBox(paint,.09,H,D,-hw+.045,flY,0,extRed)
 addBox(inWall,.09,H-.06,D-.20,-hw+.13,flY,0,0xf2e4cc)
 // Right wall with bright central daylight sash window
 const rWinZ=.75,rWinW=1.18,rWinY0=.96,rWinY1=2.08
 addBox(paint,.09,H,rWinZ-rWinW*.5+hd,hw-.045,flY,(-hd+(rWinZ-rWinW*.5))*.5,extRed)
 addBox(paint,.09,H,hd-(rWinZ+rWinW*.5),hw-.045,flY,((rWinZ+rWinW*.5)+hd)*.5,extRed)
 addBox(paint,.09,rWinY0-flY,rWinW,hw-.045,flY,rWinZ,extRed)
 addBox(paint,.09,H-(rWinY1-flY),rWinW,hw-.045,rWinY1,rWinZ,extRed)
 addBox(inWall,.09,H-.06,rWinZ-rWinW*.5+hd-.10,hw-.13,flY,(-hd+.10+(rWinZ-rWinW*.5))*.5,0xf2e4cc)
 addBox(inWall,.09,H-.06,hd-.10-(rWinZ+rWinW*.5),hw-.13,flY,((rWinZ+rWinW*.5)+hd-.10)*.5,0xf2e4cc)
 addBox(inWall,.09,rWinY0-flY,rWinW,hw-.13,flY,rWinZ,0xf2e4cc)
 addBox(inWall,.09,H-.06-(rWinY1-flY),rWinW,hw-.13,rWinY1,rWinZ,0xf2e4cc)
 addBox(paint,.22,.07,rWinW+.18,hw-.08,rWinY0-.04,rWinZ,trimCol)
 addBox(paint,.22,.07,rWinW+.18,hw-.08,rWinY1,rWinZ,trimCol)
 addBox(paint,.05,rWinY1-rWinY0,.04,hw-.08,rWinY0,rWinZ,trimCol)
 addBox(paint,.05,.04,rWinW,hw-.08,(rWinY0+rWinY1)*.5,rWinZ,trimCol)
 const rGlass=new T.Mesh(new T.PlaneGeometry(rWinW,rWinY1-rWinY0),glassMat)
 rGlass.position.set(hw-.08,(rWinY0+rWinY1)*.5,rWinZ);rGlass.rotation.y=PI/2
 host.add(rGlass);disposables.push(rGlass.geometry)

 // Front wall with open doorway (dw = 1.3 m) & flanking bright daylight windows
 const pierW=(W-dw)*.5,fWinW=.92,fWinY0=.96,fWinY1=2.04
 for(const sx of [-1,1]){
  const wCx=sx*(dw*.5+pierW*.5)
  addBox(paint,pierW,fWinY0-flY,.09,wCx,flY,hd-.045,extRed)
  addBox(paint,pierW,H-(fWinY1-flY),.09,wCx,fWinY1,hd-.045,extRed)
  addBox(inWall,pierW-.08,fWinY0-flY,.09,wCx,flY,hd-.13,0xf2e4cc)
  addBox(inWall,pierW-.08,H-.06-(fWinY1-flY),.09,wCx,fWinY1,hd-.13,0xf2e4cc)
  const sideW=(pierW-fWinW)*.5
  for(const ox of [-1,1]){
   const px=wCx+ox*(fWinW*.5+sideW*.5)
   addBox(paint,sideW,fWinY1-fWinY0,.09,px,fWinY0,hd-.045,extRed)
   addBox(inWall,sideW,fWinY1-fWinY0,.09,px,fWinY0,hd-.13,0xf2e4cc)
  }
  addBox(paint,fWinW+.16,.07,.22,wCx,fWinY0-.04,hd-.08,trimCol)
  addBox(paint,fWinW+.16,.07,.22,wCx,fWinY1,hd-.08,trimCol)
  addBox(paint,.04,fWinY1-fWinY0,.05,wCx,fWinY0,hd-.08,trimCol)
  addBox(paint,fWinW,.04,.05,wCx,(fWinY0+fWinY1)*.5,hd-.08,trimCol)
  const fGlass=new T.Mesh(new T.PlaneGeometry(fWinW,fWinY1-fWinY0),glassMat)
  fGlass.position.set(wCx,(fWinY0+fWinY1)*.5,hd-.08)
  host.add(fGlass);disposables.push(fGlass.geometry)
 }
 addBox(paint,dw+.24,H-dh,.09,0,flY+dh,hd-.045,extRed)
 addBox(inWall,dw+.16,H-dh-.06,.09,0,flY+dh,hd-.13,0xf2e4cc)
 for(const sx of [-1,1])addBox(paint,.11,dh,.24,sx*(dw*.5+.05),flY,hd-.08,trimCol)
 addBox(paint,dw+.26,.11,.24,0,flY+dh,hd-.08,trimCol)
 for(const sx of [-1,1])for(const sz of [-1,1]){
  addBox(paint,.18,H+.04,.18,sx*(hw+.01),flY,sz*(hd+.01),trimCol)
 }

 // Swinging front door hooked cleanly into kit.doors
 {
  const m=kit.b.at(bldg.x,y,bldg.z,bldg.a||0)
  const lw=dw-.04,pt=m.point(-dw*.5+.02,flY,hd)
  const pivot=kit.part(p=>{
   const segs=5
   for(let i=0;i<segs;i++){
    p.box('oak',0x2d4a3a,(i+.5)*lw/segs,0,0,lw/segs-.012,dh-.04,.055,.84+.1*(i%2))
   }
   for(const hy of [.28,dh-.34])p.box('oak',0x2a2e34,lw*.32,hy,.035,lw*.56,.05,.015,.45)
   p.box('oak',0xc99f44,lw-.14,dh*.46,.045,.04,.10,.06,.95)
  },pt[0],pt[1],pt[2],bldg.a||0)
  pivot.userData.moves=true
  kit.doors.push({pivot,x:pt[0],z:pt[2],baseA:bldg.a||0,dir:1,open:0,buildingId:bldg.id})
 }

 // --- C. Gables, Exposed Interior Rafters & Corrugated Galvanized Tin Roof ---
 const gSteps=8
 for(const gz of [-hd+.06,hd-.06]){
  for(let k=0;k<gSteps;k++){
   const f=(k+.5)/gSteps,rowW=W*(1-f)+.12,rowH=ridge/gSteps+.02
   addBox(paint,rowW,rowH,.12,0,flY+H+k*(ridge/gSteps),gz,k%2?extRed:0x822e22)
  }
 }
 const slopeLen=Math.hypot(hw+.48,ridge+.18),slopeAng=Math.atan2(ridge,hw)
 for(const sx of [-1,1]){
  const rg=new T.BoxGeometry(slopeLen,.10,D+.78)
  rg.rotateZ(-sx*slopeAng)
  rg.translate(sx*(hw*.5+.10),flY+H+ridge*.5-.02,0)
  addPart(tin,rg,0xd0d7dc)
  const cg=new T.BoxGeometry(slopeLen-.4,.04,D-.16)
  cg.rotateZ(-sx*slopeAng)
  cg.translate(sx*(hw*.5-.02),flY+H+ridge*.5-.10,0)
  addPart(wood,cg,0x70543a)
 }
 addBox(tin,.24,.12,D+.82,0,flY+H+ridge+.01,0,0xa6aeb4)
 for(const rz of [-1.4,0,1.4])addBox(wood,W-.32,.11,.11,0,flY+H-.08,rz,0x583f29)
 addBox(wood,.12,.14,D-.24,0,flY+H+ridge-.24,0,0x543c27)

 // --- D. FORTY SNOW SHOVELS IN A DOUBLE-TIER WALL RACK ALONG THE ENTIRE LEFT WALL! ---
 const rxWall=-hw+.24
 addBox(wood,.08,.09,D-.46,rxWall,flY+1.04,0,0x644930)
 addBox(wood,.08,.09,D-.46,rxWall,flY+2.18,0,0x644930)
 addBox(wood,.16,.05,D-.46,rxWall+.05,flY+1.16,0,0x785a3e)
 addBox(brass,.03,.12,.88,rxWall+.05,flY+2.30,0,0xc9a044)
 const bladeCols=[0x9fa8b0,0xb03224,0xd69f28,0x3a5c7e,0x8c959d]
 for(let tier=0;tier<2;tier++){
  const baseY=tier===0?(flY+.02):(flY+1.22)
  for(let k=0;k<20;k++){
   const sz=-hd+.34+k*((D-.68)/19)
   const bCol=bladeCols[(k+tier*2)%bladeCols.length]
   const sTilt=tier===0?.08:.05
   addBox(paint,.028,.28,.16,rxWall+.09,baseY+.02,sz,bCol,0,0,-sTilt)
   addCyl(wood,.014,.015,.78,rxWall+.06,baseY+.66,sz,k%2?0x9a754e:0x886440,6,0,-sTilt)
   addBox(wood,.024,.024,.095,rxWall+.04,baseY+1.04,sz,0x6e4e31)
  }
 }

 // --- E. HUGE FRAMED WALL SNOW CHARTS (HIGHWAY 11 SNOWFALL LEDGER + COCHRANE COLD-FRONT MAP) ---
 addBox(wood,1.84,1.12,.05,-.22,flY+1.18,-hd+.21,0x4b3522)
 const scMesh=new T.Mesh(new T.PlaneGeometry(1.74,1.02),chartMat)
 scMesh.position.set(-.22,flY+1.74,-hd+.245)
 host.add(scMesh);disposables.push(scMesh.geometry)
 addBox(wood,.05,.96,1.28,hw-.21,flY+1.16,-1.18,0x4b3522)
 const cmMesh=new T.Mesh(new T.PlaneGeometry(1.18,.86),mapMat)
 cmMesh.position.set(hw-.245,flY+1.64,-1.18);cmMesh.rotation.y=-PI/2
 host.add(cmMesh);disposables.push(cmMesh.geometry)

 // --- F. HEAVY PINE DRAFTING DESK WITH BLUEPRINT, WINTER STRONGBOX & OVERSIZED BRASS DRIFT CALIPERS! ---
 const dkX=-.32,dkZ=-hd+.66,dkW=1.82,dkD=.78,dkH=.78
 addBox(wood,dkW,.06,dkD,dkX,flY+dkH-.06,dkZ,0x85603d)
 for(const lx of [-dkW*.44,dkW*.44])for(const lz of [-dkD*.42,dkD*.42]){
  addBox(wood,.08,dkH-.06,.08,dkX+lx,flY,dkZ+lz,0x64472c)
 }
 addBox(wood,dkW-.18,.07,.07,dkX,flY+.22,dkZ,0x5a4028)
 const bpMesh=new T.Mesh(new T.PlaneGeometry(.92,.56),bpMat)
 bpMesh.rotation.x=-PI/2;bpMesh.rotation.z=.06
 bpMesh.position.set(dkX-.18,flY+dkH+.008,dkZ+.02)
 host.add(bpMesh);disposables.push(bpMesh.geometry)
 addBox(metal,.38,.18,.28,dkX-.64,flY+dkH,dkZ-.08,0x36424c,.18)
 addBox(metal,.38,.03,.28,dkX-.68,flY+dkH+.22,dkZ-.24,0x2e3942,.18,-1.1,0)
 addBox(paint,.16,.07,.14,dkX-.64,flY+dkH+.14,dkZ-.08,0xb83024,.32)
 {
  const calX=dkX+.32,calZ=dkZ+.06,calY=flY+dkH+.028
  addCyl(brass,.036,.036,.04,calX,calY,calZ-.22,0xd4ab4a,12)
  for(const sx of [-1,1]){
   const segs=[[0,0],[sx*.14,.14],[sx*.22,.32],[sx*.16,.48],[sx*.04,.54]]
   for(let j=0;j<segs.length-1;j++){
    const a=segs[j],b=segs[j+1]
    const leg=beamGeo([calX+a[0],calY,calZ-.22+a[1]],[calX+b[0],calY,calZ-.22+b[1]],.026,.016,4,{square:true})
    if(leg)addPart(brass,leg,0xd0a646)
   }
  }
  const arc=new T.TorusGeometry(.24,.012,8,18,PI*.55)
  arc.rotateX(PI/2);arc.rotateY(-PI*.275);arc.translate(calX,calY+.012,calZ-.18)
  addPart(brass,arc,0xc49a3a)
  addCyl(brass,.04,.045,.09,dkX+.72,flY+dkH+.045,dkZ-.18,0xc2983c,10)
 }

 // --- G. THE STUFFED PENGUIN ("CAPTAIN CHILLY · SOUTH POLE ADVISOR") ON A CEDAR PEDESTAL! ---
 {
  const px=1.18,pz=-hd+.74,pedH=.96
  addBox(wood,.54,.10,.54,px,flY,pz,0x5a3e26)
  addCyl(wood,.12,.16,pedH-.18,px,flY+.10+(pedH-.18)*.5,pz,0x735032,14)
  addBox(wood,.48,.09,.48,px,flY+pedH-.09,pz,0x5a3e26)
  addBox(brass,.28,.07,.02,px,flY+pedH-.08,pz+.245,0xd2a846)
  const py=flY+pedH
  for(const fx of [-.075,.075]){
   addBox(peng,.085,.028,.13,px+fx,py,pz+.04,0xe87b1e,fx*.4)
  }
  addSph(peng,.20,px,py+.30,pz-.01,1.02,1.52,.92,0x171c22,18)
  addSph(peng,.17,px,py+.29,pz+.075,.90,1.34,.72,0xf7f5ee,16)
  addBox(peng,.10,.06,.12,px,py+.05,pz-.16,0x161b21,0,.38,0)
  for(const sx of [-1,1]){
   const fg=new T.SphereGeometry(.09,12,10)
   fg.scale(.34,2.15,.72);fg.rotateZ(sx*.34);fg.translate(px+sx*.23,py+.31,pz+.01)
   addPart(peng,fg,0x181d24)
  }
  addSph(peng,.125,px,py+.66,pz+.02,1.0,1.05,1.02,0x151a20,16)
  for(const sx of [-1,1]){
   addSph(peng,.042,px+sx*.095,py+.62,pz+.04,.75,1.35,.85,0xf2b530,10)
   addSph(peng,.016,px+sx*.055,py+.68,pz+.115,1,1,1,0xf4f0e4,8)
   addSph(peng,.010,px+sx*.057,py+.68,pz+.126,1,1,1,0x0c0e12,8)
  }
  const beak=new T.ConeGeometry(.038,.14,10)
  beak.rotateX(PI/2+.16);beak.translate(px,py+.645,pz+.185)
  addPart(peng,beak,0xf0841a)
  const scarfRing=new T.TorusGeometry(.118,.032,10,18)
  scarfRing.rotateX(PI/2);scarfRing.translate(px,py+.555,pz+.02)
  addPart(paint,scarfRing,0xb8261c)
  addBox(paint,.065,.22,.028,px+.08,py+.35,pz+.15,0xb8261c,-.18,-.12,-.16)
  addBox(paint,.070,.03,.032,px+.095,py+.34,pz+.16,0xf2e4be,-.18,-.12,-.16)
 }

 // --- H. ROARING JULY CAST-IRON POT-BELLY STOVE + SMOKING STOVEPIPE + HANGING BRASS LAMP ---
 const stX=hw-.68,stZ=hd-.86
 addBox(metal,.92,.03,.92,stX,flY,stZ,0x252a30)
 addCyl(metal,.24,.28,.44,stX,flY+.24,stZ,0x22262c,14)
 addSph(metal,.31,stX,flY+.66,stZ,1.0,1.05,1.0,0x1f2329,14)
 addCyl(metal,.22,.26,.34,stX,flY+1.04,stZ,0x242930,14)
 const fgMesh=new T.Mesh(new T.BoxGeometry(.22,.16,.08),fireMat)
 fgMesh.position.set(stX-.24,flY+.58,stZ-.16);fgMesh.rotation.y=-PI/3
 host.add(fgMesh);disposables.push(fgMesh.geometry)
 addSph(brass,.12,stX+.04,flY+1.28,stZ+.04,1.0,.82,1.0,0xc6943c,12)
 const pipeTop=flY+H+ridge*.68+1.15
 addCyl(metal,.09,.095,pipeTop-(flY+1.16),stX,(pipeTop+flY+1.16)*.5,stZ,0x1e2228,10)
 addCyl(metal,.18,.09,.12,stX,pipeTop+.06,stZ,0x1a1e24,10)
 const ca=cos(bldg.a||0),sa=sin(bldg.a||0)
 kit.chimneys.push({
  buildingId:bldg.id,always:true,
  x:bldg.x+ca*stX+sa*stZ,y:y+pipeTop+.18,z:bldg.z-sa*stX+ca*stZ,r:.32
 })
 for(let b=0;b<5;b++){
  addCyl(wood,.045,.048,.48,stX-.06+(b%3)*.11,flY+.07+Math.floor(b/3)*.09,stZ-.66,0xd8cbb2,8,PI/2,0)
 }

 addCyl(metal,.012,.012,.38,0,flY+H-.19,.20,0x252a30,6)
 addCyl(brass,.22,.08,.12,0,flY+H-.40,.20,0xc9a042,12)
 const globe=new T.Mesh(new T.SphereGeometry(.095,12,10),lampGlassMat)
 globe.position.set(0,flY+H-.50,.20)
 host.add(globe);disposables.push(globe.geometry)
 const lm=kit.b.at(bldg.x,y,bldg.z,bldg.a||0)
 const lp=lm.point(0,flY+H-.90,-.20)
 kit.lights.push({x:lp[0],y:lp[1],z:lp[2],colour:0xffc672,power:9.5,on:()=>1})

 addBatch(host,wood,timberMat,disposables,true,true)
 addBatch(host,paint,paintMat,disposables,true,true)
 addBatch(host,inWall,inWallMat,disposables,false,true)
 addBatch(host,inFloor,inFloorMat,disposables,false,true)
 addBatch(host,metal,metalMat,disposables,true,true)
 addBatch(host,brass,brassMat,disposables,true,false)
 addBatch(host,stone,graniteMasonry({vertexColors:true}),disposables,true,true)
 addBatch(host,tin,tinMat,disposables,true,true)
 addBatch(host,peng,penguinMat,disposables,true,true)

 onKitClose(kit,()=>{
  host.removeFromParent()
  for(const d of disposables)d.dispose()
 })
}
