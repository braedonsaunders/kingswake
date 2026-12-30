// Mile-Zero Quarry Yard (Landmark #3, North Shore Highway at 8350, -13650):
// Pure WebGPU-safe PBR + CanvasTexture + shared pale Shield granite (rockMaterial), zero GLSL.
// 1. mileZeroQuarryDerrick (custom building, w:6.4, d:6.4, h:14.0):
//    - Towering 14 m stiff-leg Canadian Shield pink-granite derrick crane with twin diagonal
//      stiff-legs anchored to granite-filled timber counterweight cribs, steel cables & iron sheaves
//    - Animated 12 m swinging boom hoisting a 4-ton dressed granite obelisk carved "MILE ZREO"
//      (with a crooked wooden "0" correction patch and "DAYS SINCE LAST SPELLING MISTAKE: 0" sign!)
//    - Narrow-gauge stone-hauler flatcar on iron rails + geared brass/iron windlass crank
//    - Stepped pale Shield granite quarry bench behind the crane with plug-and-feather drill rows,
//      bright orange splitting wedges, blasting flag pole & interactive upper-seam stone-dust blast!
// 2. mileZeroQuarryShed (custom walkable building, open:true, w:5.0, d:4.2, h:2.5):
//    - Bespoke Stonecutter's Shed & Scale-House: stone dressing bench with half-carved chalked
//      "M-I-L-E  Z-E-R-O" practice slab, framed SPELLING & CHISEL CHART, wall rack of 18 chisels,
//      bush-hammers & iron wedges, hanging brass steelyard scale, glowing tempering brazier & kegs.
// 3. mileZeroQuarryYard (custom prop):
//    - Hall of Botched Milestones ("MLIE ZERO" split in two, "MILE 00", tiny "BUDGET RAN OUT" stub),
//      gleaming brass Dominion Survey Benchmark ("ACTUAL MILE ZERO -> 40 FT EAST"), brass blasting
//      horn post, roadside timber signboard, stacked ashlar blocks & Shield granite boulders.
import * as T from 'three'
import {
 addPart,mergeParts,beamGeo,onKitClose,
 sharedTimberMaterial,sharedPaintedWoodMaterial,sharedMetalMaterial
} from './stopArt.js'
import {weathered,block,rockMaterial} from '../wildRocks.js'
import {graniteMasonry} from '../webgpu/stonework.js'
import {buildingSpec} from '../../shared/settle/kit.js'

const {PI,sin,cos,abs,max,min}=Math

let _stoneMat=null,_brassMat=null,_roofMat=null,_shedWallMat=null,_shedFloorMat=null
let _obeliskTex=null,_tallyTex=null,_botch1Tex=null,_botch2Tex=null,_botch3Tex=null
let _roadSignTex=null,_benchSignTex=null,_spellChartTex=null,_kegTex=null,_dustTex=null,_barrowSignTex=null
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

// Shared pale pink-grey Canadian Shield granite (wildRocks rockMaterial)
function sharedQuarryStone(){
 if(!_stoneMat){
  _stoneMat=rockMaterial()
  _stoneMat.userData.shared=true
 }
 return _stoneMat
}

// Oiled naval-brass PBR material (gleaming highlights on benchmark, horn, steelyard & windlass)
function getQuarryBrassMat(){
 if(_brassMat)return _brassMat
 const S=256
 const cA=document.createElement('canvas');cA.width=S;cA.height=S
 const gA=cA.getContext('2d')
 gA.fillStyle='#c29e4c';gA.fillRect(0,0,S,S)
 for(let y=0;y<S;y++){
  const v=hash2(y,23)
  gA.fillStyle=v>.5?`rgba(252,232,162,${0.06+v*0.09})`:`rgba(74,52,16,${0.08+(1-v)*0.10})`
  gA.fillRect(0,y,S,1)
 }
 const map=new T.CanvasTexture(cA);map.wrapS=map.wrapT=T.RepeatWrapping;map.colorSpace=T.SRGBColorSpace
 const cR=document.createElement('canvas');cR.width=S;cR.height=S
 const gR=cR.getContext('2d')
 gR.fillStyle='#424242';gR.fillRect(0,0,S,S)
 for(let y=0;y<S;y++){
  const v=Math.round(40+hash2(y,31)*36)
  gR.fillStyle=`rgb(${v},${v},${v})`;gR.fillRect(0,y,S,1)
 }
 const roughMap=new T.CanvasTexture(cR);roughMap.wrapS=roughMap.wrapT=T.RepeatWrapping
 _brassMat=new T.MeshStandardMaterial({
  map,roughnessMap:roughMap,metalness:.90,roughness:.92,vertexColors:true,name:'quarry-naval-brass'
 })
 _brassMat.userData.shared=true
 return _brassMat
}

// Dark weathered corrugated iron roof for the Stonecutter's Shed
function getQuarryRoofMat(){
 if(_roofMat)return _roofMat
 const S=512
 const cA=document.createElement('canvas');cA.width=S;cA.height=S
 const g=cA.getContext('2d')
 const cB=document.createElement('canvas');cB.width=S;cB.height=S
 const gB=cB.getContext('2d')
 g.fillStyle='#5f676e';g.fillRect(0,0,S,S)
 gB.fillStyle='#808080';gB.fillRect(0,0,S,S)
 for(let x=0;x<S;x+=16){
  const gr=g.createLinearGradient(x,0,x+16,0)
  gr.addColorStop(0,'#464d54');gr.addColorStop(.4,'#7b848c');gr.addColorStop(1,'#42484f')
  g.fillStyle=gr;g.fillRect(x,0,16,S)
  const gb=gB.createLinearGradient(x,0,x+16,0)
  gb.addColorStop(0,'#3a3a3a');gb.addColorStop(.5,'#d2d2d2');gb.addColorStop(1,'#3a3a3a')
  gB.fillStyle=gb;gB.fillRect(x,0,16,S)
 }
 for(let i=0;i<50;i++){
  const rx=hash2(i,7)*S,ry=hash2(i,8)*S,rw=12+hash2(i,9)*30,rh=24+hash2(i,10)*80
  g.fillStyle='rgba(128,74,44,0.28)';g.fillRect(rx,ry,rw,rh)
 }
 const map=new T.CanvasTexture(cA);map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(3,2);map.colorSpace=T.SRGBColorSpace
 const bumpMap=new T.CanvasTexture(cB);bumpMap.wrapS=bumpMap.wrapT=T.RepeatWrapping;bumpMap.repeat.set(3,2)
 _roofMat=new T.MeshStandardMaterial({map,bumpMap,bumpScale:.024,metalness:.54,roughness:.58,vertexColors:true,name:'quarry-iron-roof'})
 _roofMat.userData.shared=true
 return _roofMat
}

// Helper: crisp high-anisotropy CanvasTexture so signs never blur at reading distance
function sharpSignTex(c){
 const tex=new T.CanvasTexture(c)
 tex.colorSpace=T.SRGBColorSpace
 tex.anisotropy=8
 return tex
}

// Engraved pink-granite obelisk face: "MILE ZREO" with frantic chisel correction & chalked arrow!
function getObeliskTex(){
 if(_obeliskTex)return _obeliskTex
 const W=768,H=1536
 const c=document.createElement('canvas');c.width=W;c.height=H
 const g=c.getContext('2d')
 g.fillStyle='#ccc0b5';g.fillRect(0,0,W,H)
 for(let i=0;i<2400;i++){
  const x=hash2(i,1)*W,y=hash2(i,2)*H,s=2+hash2(i,3)*6
  const pick=hash2(i,4)
  g.fillStyle=pick>.66?'rgba(216,188,176,0.42)':pick>.33?'rgba(104,96,90,0.32)':'rgba(244,238,230,0.38)'
  g.fillRect(x,y,s,s)
 }
 g.strokeStyle='#6e625a';g.lineWidth=18;g.strokeRect(44,48,W-88,H-96)
 g.strokeStyle='#e8ded4';g.lineWidth=6;g.strokeRect(64,68,W-128,H-136)
 g.textAlign='center'
 g.fillStyle='#3d3530';g.font='bold 72px Georgia, serif'
 g.fillText('DOMINION LINE',W/2,230,W-140)
 g.fillStyle='#554b44';g.font='bold 50px Georgia, serif'
 g.fillText('NORTH SHORE',W/2,310,W-140)
 g.fillStyle='#241e1a';g.font='bold 186px Georgia, serif'
 g.fillText('MILE',W/2,590,W-130)
 g.fillStyle='#241e1a';g.font='bold 190px Georgia, serif'
 g.fillText('ZREO',W/2,830,W-130)
 // Bold red stonecutter chalk X over "RE" and "E R !" scribbled above
 g.strokeStyle='#b8281c';g.lineWidth=16
 g.beginPath();g.moveTo(290,700);g.lineTo(506,842);g.moveTo(506,700);g.lineTo(290,842);g.stroke()
 g.fillStyle='#ad2218';g.font='bold 78px Georgia, serif'
 g.fillText('E  R  !',404,686)
 g.fillStyle='#4a403a';g.font='bold 48px Georgia, serif'
 g.fillText('ATTEMPT NO. 4',W/2,1025,W-140)
 g.fillStyle='#8c2218';g.font='bold 48px Georgia, serif'
 g.fillText('DO NOT SHOW',W/2,1135,W-140)
 g.fillText('THE MINISTER',W/2,1195,W-140)
 g.fillStyle='#352e29';g.font='bold 44px Georgia, serif'
 g.fillText('4.2 TONS',W/2,1350,W-140)
 _obeliskTex=sharpSignTex(c)
 return _obeliskTex
}

// Hanging quarry chalk slate: HUGE bold lettering readable cleanly at 15 m!
function getTallyTex(){
 if(_tallyTex)return _tallyTex
 const W=1024,H=640
 const c=document.createElement('canvas');c.width=W;c.height=H
 const g=c.getContext('2d')
 g.fillStyle='#22272c';g.fillRect(0,0,W,H)
 g.strokeStyle='#dfd0aa';g.lineWidth=18;g.strokeRect(18,18,W-36,H-36)
 g.textAlign='center'
 g.fillStyle='#faf2dc';g.font='bold 74px Georgia, serif'
 g.fillText('DAYS SINCE LAST',W/2,124,W-96)
 g.fillText('SPELLING MISTAKE:',W/2,210,W-96)
 g.fillStyle='#f0523c';g.font='bold 295px Georgia, serif'
 g.fillText('0',W/2,492)
 g.fillStyle='#d2dee6';g.font='bold 46px Georgia, serif'
 g.fillText('RECORD: 3 DAYS',W/2,582,W-96)
 _tallyTex=sharpSignTex(c)
 return _tallyTex
}

// Helper for carved botched granite gravestone plaques in the Hall of Botched Milestones!
function makeBotchTex(line1,line2,note){
 const W=640,H=896
 const c=document.createElement('canvas');c.width=W;c.height=H
 const g=c.getContext('2d')
 g.fillStyle='#c9bdb2';g.fillRect(0,0,W,H)
 for(let i=0;i<1400;i++){
  const x=hash2(i,11)*W,y=hash2(i,12)*H
  g.fillStyle=i%2?'rgba(214,186,174,0.38)':'rgba(96,88,82,0.30)'
  g.fillRect(x,y,5,5)
 }
 g.strokeStyle='#635850';g.lineWidth=16;g.strokeRect(32,32,W-64,H-64)
 g.textAlign='center'
 g.fillStyle='#241e1a';g.font='bold 148px Georgia, serif'
 g.fillText(line1,W/2,290,W-96)
 g.fillText(line2,W/2,465,W-96)
 g.strokeStyle='#bc281c';g.lineWidth=16
 g.beginPath();g.moveTo(86,184);g.lineTo(W-86,520);g.stroke()
 g.fillStyle='#ab2216';g.font='bold 60px Georgia, serif'
 g.fillText(note,W/2,690,W-92)
 return sharpSignTex(c)
}

// Carved pink-granite monolith face texture (replaces the wooden charcoal highway signboard!)
function getRoadSignTex(){
 if(_roadSignTex)return _roadSignTex
 const W=1024,H=640
 const c=document.createElement('canvas');c.width=W;c.height=H
 const g=c.getContext('2d')
 g.fillStyle='#cfc2b6';g.fillRect(0,0,W,H)
 for(let i=0;i<2200;i++){
  const x=hash2(i,17)*W,y=hash2(i,18)*H,sz=2+hash2(i,19)*6
  const p=hash2(i,20)
  g.fillStyle=p>.66?'rgba(218,188,176,0.44)':p>.33?'rgba(104,96,90,0.34)':'rgba(246,240,232,0.40)'
  g.fillRect(x,y,sz,sz)
 }
 g.strokeStyle='#5a4f48';g.lineWidth=18;g.strokeRect(26,26,W-52,H-52)
 g.strokeStyle='#e6dcd2';g.lineWidth=5;g.strokeRect(46,46,W-92,H-92)
 g.textAlign='center'
 g.fillStyle='#241e1a';g.font='bold 84px Georgia, serif'
 g.fillText('MILE-ZERO QUARRY',W/2,168,W-120)
 g.fillStyle='#9c2418';g.font='bold 56px Georgia, serif'
 g.fillText('GRANITE & BLASTING',W/2,276,W-120)
 g.fillStyle='#2c241e';g.font='bold 50px Georgia, serif'
 g.fillText('CRANK DERRICK · SOUND HORN',W/2,388,W-120)
 g.fillStyle='#4a3e36';g.font='bold 46px Georgia, serif'
 g.fillText('FOURTH TRY IS THE CHARM',W/2,494,W-120)
 _roadSignTex=sharpSignTex(c)
 return _roadSignTex
}

// Hand-lettered wooden crate sign on the stone-barrow overflowing with chiseled-off wrong granite letters!
function getBarrowSignTex(){
 if(_barrowSignTex)return _barrowSignTex
 const W=768,H=320
 const c=document.createElement('canvas');c.width=W;c.height=H
 const g=c.getContext('2d')
 g.fillStyle='#f3e8cc';g.fillRect(0,0,W,H)
 g.strokeStyle='#422f1d';g.lineWidth=16;g.strokeRect(12,12,W-24,H-24)
 g.textAlign='center'
 g.fillStyle='#9c2218';g.font='bold 66px Georgia, serif'
 g.fillText('SPARE LETTERS',W/2,118,W-60)
 g.fillStyle='#1f242a';g.font='bold 52px Georgia, serif'
 g.fillText('R · E · O · Z (CHISELED OFF)',W/2,202,W-60)
 g.fillStyle='#4c3b28';g.font='bold 38px Georgia, serif'
 g.fillText('DO NOT MIX UP AGAIN',W/2,272,W-60)
 _barrowSignTex=sharpSignTex(c)
 return _barrowSignTex
}

function getBenchmarkSignTex(){
 if(_benchSignTex)return _benchSignTex
 const W=1024,H=448
 const c=document.createElement('canvas');c.width=W;c.height=H
 const g=c.getContext('2d')
 g.fillStyle='#f3e8cc';g.fillRect(0,0,W,H)
 g.strokeStyle='#382718';g.lineWidth=18;g.strokeRect(18,18,W-36,H-36)
 g.textAlign='center'
 g.fillStyle='#1f242a';g.font='bold 74px Georgia, serif'
 g.fillText('ACTUAL MILE ZERO ->',W/2,132,W-88)
 g.fillStyle='#b0281c';g.font='bold 64px Georgia, serif'
 g.fillText('40 FEET EAST (IN DITCH)',W/2,248,W-88)
 g.fillStyle='#35291e';g.font='bold 46px Georgia, serif'
 g.fillText('DO NOT MOVE BRASS DISK',W/2,356,W-88)
 _benchSignTex=sharpSignTex(c)
 return _benchSignTex
}

function getSpellChartTex(){
 if(_spellChartTex)return _spellChartTex
 const W=1024,H=680
 const c=document.createElement('canvas');c.width=W;c.height=H
 const g=c.getContext('2d')
 g.fillStyle='#f6eed9';g.fillRect(0,0,W,H)
 g.strokeStyle='#362617';g.lineWidth=20;g.strokeRect(12,12,W-24,H-24)
 g.strokeStyle='#a82c1e';g.lineWidth=6;g.strokeRect(34,34,W-68,H-68)
 g.textAlign='center'
 g.fillStyle='#1d2228';g.font='bold 58px Georgia, serif'
 g.fillText('QUARRY SPELLING GUIDE',W/2,118,W-108)
 g.fillStyle='#1f5a2f';g.font='bold 112px Georgia, serif'
 g.fillText('M-I-L-E  Z-E-R-O',W/2,258,W-104)
 g.fillStyle='#aa241a';g.font='bold 58px Georgia, serif'
 g.fillText('NOT "ZREO" · NOT "MLIE"',W/2,366,W-104)
 g.fillStyle='#34291e';g.font='bold 46px Georgia, serif'
 g.fillText('1. CHALK LETTERS FIRST',W/2,472,W-108)
 g.fillText('2. ASK WHO CAN READ',W/2,538,W-108)
 g.fillText('3. THEN CARVE GRANITE',W/2,604,W-108)
 _spellChartTex=sharpSignTex(c)
 return _spellChartTex
}

function getKegTex(){
 if(_kegTex)return _kegTex
 const W=1024,H=512
 const c=document.createElement('canvas');c.width=W;c.height=H
 const g=c.getContext('2d')
 g.fillStyle='#785536';g.fillRect(0,0,W,H)
 for(let x=0;x<W;x+=48){g.fillStyle='rgba(36,22,12,0.34)';g.fillRect(x,0,6,H)}
 g.fillStyle='#22262c';g.fillRect(0,40,W,36);g.fillRect(0,H-76,W,36)
 // Print bold BLASTING POWDER label on BOTH sides of the barrel so it reads cleanly from every angle!
 for(const cx of [W*.25,W*.75]){
  const lx=cx-215
  g.fillStyle='#f8ecd0';g.fillRect(lx,124,430,264)
  g.strokeStyle='#b4261a';g.lineWidth=10;g.strokeRect(lx+8,132,414,248)
  g.textAlign='center';g.fillStyle='#a82016';g.font='bold 72px Georgia, serif'
  g.fillText('BLASTING',cx,226,385)
  g.fillText('POWDER',cx,306,385)
  g.fillStyle='#1f242a';g.font='bold 34px Georgia, serif'
  g.fillText('NO SPELLING DEBATES',cx,362,385)
 }
 _kegTex=sharpSignTex(c)
 return _kegTex
}

function getStoneDustTex(){
 if(_dustTex)return _dustTex
 const S=256,cx=S/2,cy=S/2
 const c=document.createElement('canvas');c.width=S;c.height=S
 const g=c.getContext('2d')
 const gr=g.createRadialGradient(cx,cy,6,cx,cy,S*.46)
 gr.addColorStop(0,'rgba(222,214,204,0.92)')
 gr.addColorStop(.45,'rgba(198,188,178,0.68)')
 gr.addColorStop(.80,'rgba(176,168,158,0.22)')
 gr.addColorStop(1,'rgba(166,158,148,0)')
 g.fillStyle=gr;g.fillRect(0,0,S,S)
 // Tiny angular pink-grey granite chips flying inside the blast puff
 for(let i=0;i<22;i++){
  const a=hash2(i,41)*PI*2,r=22+hash2(i,42)*76
  g.save();g.translate(cx+cos(a)*r,cy+sin(a)*r);g.rotate(hash2(i,43)*PI)
  g.fillStyle=i%2?'rgba(154,136,126,0.92)':'rgba(98,92,88,0.88)'
  g.fillRect(-5,-4,10,8)
  g.restore()
 }
 _dustTex=new T.CanvasTexture(c);_dustTex.colorSpace=T.SRGBColorSpace
 return _dustTex
}

function getShedInteriorMats(){
 if(_shedWallMat&&_shedFloorMat)return {wall:_shedWallMat,floor:_shedFloorMat}
 const makeWood=(W,H,base,tints,rows,stoneDust)=>{
  const c=document.createElement('canvas');c.width=W;c.height=H
  const g=c.getContext('2d')
  g.fillStyle=base;g.fillRect(0,0,W,H)
  const rh=H/rows
  for(let i=0;i<rows;i++){
   g.fillStyle=tints[i%tints.length];g.fillRect(0,i*rh,W,rh-2)
   g.fillStyle='rgba(36,28,22,0.44)';g.fillRect(0,(i+1)*rh-2,W,2)
  }
  if(stoneDust){
   for(let i=0;i<60;i++){
    const x=hash2(i,71)*W,y=hash2(i,72)*H,r=10+hash2(i,73)*32
    const gr=g.createRadialGradient(x,y,2,x,y,r)
    gr.addColorStop(0,'rgba(218,210,202,0.24)');gr.addColorStop(1,'rgba(218,210,202,0)')
    g.fillStyle=gr;g.beginPath();g.arc(x,y,r,0,PI*2);g.fill()
   }
  }
  const tex=new T.CanvasTexture(c);tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.colorSpace=T.SRGBColorSpace
  return tex
 }
 const wt=makeWood(512,512,'#8d7c6a',['#938270','#867564','#9b8a78','#7f6f5e'],10,false)
 wt.repeat.set(1.4,1.2)
 _shedWallMat=new T.MeshStandardMaterial({map:wt,roughness:.88,metalness:0,vertexColors:true,name:'quarry-shed-wall'})
 _shedWallMat.userData.shared=true
 const ft=makeWood(512,512,'#6e6358',['#756a5f','#685d52','#7c7166','#62584e'],9,true)
 ft.repeat.set(1.5,1.5)
 _shedFloorMat=new T.MeshStandardMaterial({map:ft,roughness:.86,metalness:0,vertexColors:true,name:'quarry-shed-floor'})
 _shedFloorMat.userData.shared=true
 return {wall:_shedWallMat,floor:_shedFloorMat}
}

// Distant 400 m skyline stand-in: 14 m stiff-leg derrick mast, diagonal boom, hanging obelisk & quarry bench!
export function distantMileZeroQuarry(b,s){
 if(s?.id!=='mile-zero-quarry')return
 const y0=-s.y
 // Tall 14 m derrick mast + twin stiff-leg braces
 b.box('oak',0x7a593a,0,y0+6.8,-2.0,.52,13.8,.52)
 b.beam('oak',0x6c4e32,[0,y0+13.2,-2.0],[-6.8,y0+1.2,-7.4],.34)
 b.beam('oak',0x6c4e32,[0,y0+13.2,-2.0],[ 6.8,y0+1.2,-7.4],.34)
 // Swinging 12 m diagonal boom + suspended pale granite obelisk
 b.beam('oak',0x8a6440,[0,y0+1.4,-1.6],[1.2,y0+11.2,6.2],.30)
 b.box('rock',0xd2c4b8,1.1,y0+4.6,5.8,1.0,3.2,1.0)
 // Stepped pale Shield granite quarry cliff behind the crane
 b.box('rock',0xc7bbb0,0,y0+2.2,-11.2,16.0,4.6,5.4)
 b.box('rock',0xd0c4b8,-1.2,y0+4.8,-13.0,11.0,3.2,3.4)
}

// 1. Custom 14 m Stiff-Leg Pink-Granite Derrick Crane, "MILE ZREO" Obelisk, Flatcar & Quarry Bench!
export function mileZeroQuarryDerrick(kit,bldg,y){
 const host=new T.Group()
 host.name='Mile-Zero Quarry Derrick & Granite Bench'
 host.position.set(bldg.x,y,bldg.z)
 host.rotation.y=bldg.a||0
 kit.root.add(host)

 const disposables=[]
 const timberMat=sharedTimberMaterial()
 const paintMat=sharedPaintedWoodMaterial()
 const metalMat=sharedMetalMaterial()
 const brassMat=getQuarryBrassMat()
 const stoneMat=sharedQuarryStone()

 const obeliskMat=new T.MeshStandardMaterial({map:getObeliskTex(),roughness:.84,metalness:.02,name:'quarry-obelisk-face'})
 const tallyMat=new T.MeshStandardMaterial({map:getTallyTex(),roughness:.82,metalness:.02,name:'quarry-spelling-tally'})
 const dustMat=new T.MeshBasicMaterial({map:getStoneDustTex(),transparent:true,depthWrite:false,side:T.DoubleSide,opacity:0,name:'quarry-blast-dust'})
 disposables.push(obeliskMat,tallyMat,dustMat)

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

 // --- A. Stepped Pale Shield Granite Pier & 14 m Heavy Timber Derrick Mast ---
 addBox(stone,2.8,1.50,2.8,0,-1.05,0,0xeee8df) // grounded Shield granite base pier
 addBox(stone,2.1,.42,2.1,0,.42,0,0xf2ece3)
 // Cast-iron turntable mast shoe & iron bearing collar
 addCyl(metal,.62,.76,.40,0,1.02,0,0x272c33,14)
 // Towering 13.8 m tapered octagonal/square Douglas-fir mast banded with bolted iron hoops!
 addBox(wood,.46,13.6,.46,0,1.05,0,0x7d5c3c)
 for(let hy=2.8;hy<=13.6;hy+=2.2){
  addBox(metal,.52,.14,.52,0,hy,0,0x2a3038)
 }
 // Top cast-iron goose-neck cap & spider-plate at y = 14.65
 addCyl(metal,.44,.44,.32,0,14.68,0,0x262b32,12)
 addBox(brass,.22,.22,.22,0,14.88,0,0xcda346) // gleaming brass finial cap atop the 14 m mast!

 // Twin Heavy Diagonal Timber Stiff-Legs anchored down to Timber-Cribbed Granite Counterweight Boxes!
 const legAnchors=[[-6.6,-5.6],[6.6,-5.6]]
 for(const [ax,az] of legAnchors){
  const leg=beamGeo([0,14.55,0],[ax,1.45,az],.32,.32,4,{square:true})
  if(leg)addPart(wood,leg,0x6e5034)
  // Heavy iron clevis strap at top and foot of each stiff-leg
  const sill=beamGeo([0,.85,0],[ax,.75,az],.28,.26,4,{square:true})
  if(sill)addPart(wood,sill,0x64492f)
  // Timber-cribbed granite counterweight box packed with quarried Shield granite blocks!
  addBox(wood,2.6,1.65,2.4,ax,-.20,az,0x5f462f)
  for(const ox of [-1.22,1.22])addBox(wood,.18,1.85,.18,ax+ox,-.20,az-1.1,0x4d3824)
  for(const ox of [-1.22,1.22])addBox(wood,.18,1.85,.18,ax+ox,-.20,az+1.1,0x4d3824)
  // Rough pale Shield granite counterweight blocks piled high inside the crib!
  addBox(stone,2.2,.85,2.0,ax,1.10,az,0xf0eae1,.08)
  addBox(stone,1.4,.62,1.3,ax-.25,1.85,az+.12,0xe8e0d6,-.16)
  addBox(stone,1.1,.52,1.1,ax+.42,1.82,az-.20,0xf4eee6,.22)
 }

 // --- B. ANIMATED SWINGING 12 m BOOM + SUSPENDED 4-TON "MILE ZREO" GRANITE OBELISK! ---
 const boomPivot=new T.Group()
 boomPivot.position.set(0,1.25,0)
 host.add(boomPivot)
 const bWood=[],bMetal=[],bBrass=[]
 // 12 m diagonal timber boom jutting upward and forward (+Z toward the narrow-gauge flatcar!)
 const tipY=10.6,tipZ=7.8
 const boomBeam=beamGeo([0,.15,.22],[0,tipY,tipZ],.30,.30,4,{square:true})
 if(boomBeam)addPart(bWood,boomBeam,0x8b6742)
 // Iron boom bands & twin forged topping-lift cables running back up to the mast spider-plate
 for(let f=.22;f<=.88;f+=.22){
  addBox(bMetal,.36,.12,.36,0,.15+(tipY-.15)*f,.22+(tipZ-.22)*f,0x2a3038)
 }
 const topCable1=beamGeo([-.12,13.4,.12],[-.12,tipY+.18,tipZ-.12],.024,.024,6)
 const topCable2=beamGeo([ .12,13.4,.12],[ .12,tipY+.18,tipZ-.12],.024,.024,6)
 if(topCable1)addPart(bMetal,topCable1,0x343c46)
 if(topCable2)addPart(bMetal,topCable2,0x343c46)
 // Iron pulley sheave block & brass bearing hub at the boom tip
 addBox(bMetal,.36,.58,.46,0,tipY-.36,tipZ-.05,0x252a30)
 addCyl(bBrass,.16,.16,.40,0,tipY-.08,tipZ-.05,0xc99f42,12,0,PI/2)
 addBatch(boomPivot,bWood,timberMat,disposables,true,true)
 addBatch(boomPivot,bMetal,metalMat,disposables,true,true)
 addBatch(boomPivot,bBrass,brassMat,disposables,true,false)

 // Pendulum-swaying iron hoist chains + 4-TON DRESSED GRANITE "MILE ZREO" OBELISK!
 const obeliskGrp=new T.Group()
 obeliskGrp.position.set(0,tipY-.42,tipZ-.05)
 boomPivot.add(obeliskGrp)
 const obStone=[],obMetal=[],obWood=[],obPaint=[]
 // Heavy vertical iron hoist cable & forged spreader bar + twin iron sling chains!
 addCyl(obMetal,.032,.032,3.4,0,-1.7,0,0x2e353e,8)
 addBox(obMetal,1.45,.14,.14,0,-3.48,0,0x242930) // iron lifting spreader beam
 for(const sx of [-.62,.62]){
  const c1=beamGeo([sx,-3.44,0],[sx*.78,-5.25,.42],.028,.028,6)
  const c2=beamGeo([sx,-3.44,0],[sx*.78,-5.25,-.42],.028,.028,6)
  if(c1)addPart(obMetal,c1,0x323942)
  if(c2)addPart(obMetal,c2,0x323942)
 }
 // Iron cinch bands hugging the obelisk waist
 addBox(obMetal,.82,.10,.82,0,-5.32,0,0x282e36)
 addBox(obMetal,.92,.10,.92,0,-6.72,0,0x282e36)
 // Monumental 4-ton Tapered Pink-Granite Obelisk (y = -7.35..-3.95, hovering right above the flatcar!)
 const obBody=new T.CylinderGeometry(.42,.56,3.05,4)
 obBody.rotateY(PI/4);obBody.translate(0,-5.82,0)
 addPart(obStone,obBody,0xf0e7de)
 const obCap=new T.ConeGeometry(.42,.52,4)
 obCap.rotateY(PI/4);obCap.translate(0,-4.04,0)
 addPart(obStone,obCap,0xf4ece4)
 // Engraved front & back "MILE ZREO" granite face plates!
 const faceGeo=new T.PlaneGeometry(.76,2.60)
 const fFront=new T.Mesh(faceGeo,obeliskMat);fFront.position.set(0,-5.82,.38);fFront.rotation.x=-.045
 const fBack=new T.Mesh(faceGeo,obeliskMat);fBack.position.set(0,-5.82,-.38);fBack.rotation.set(.045,PI,0)
 obeliskGrp.add(fFront,fBack);disposables.push(faceGeo)
 // Crooked wooden "0" correction patch nailed slapdash over the typo on the side!
 addBox(obWood,.32,.36,.04,.41,-5.96,.04,0xd8c394,PI/2,0,.14)
 addBox(obPaint,.18,.24,.05,.43,-5.96,.04,0xa8281c,PI/2,0,.14)
 addBatch(obeliskGrp,obStone,graniteMasonry({coursed:false,vertexColors:true}),disposables,true,true)
 addBatch(obeliskGrp,obMetal,metalMat,disposables,true,true)
 addBatch(obeliskGrp,obWood,timberMat,disposables,true,true)
 addBatch(obeliskGrp,obPaint,paintMat,disposables,true,true)

 // --- C. NARROW-GAUGE STONE-HAULER FLATCAR ON TIMBER-TIE RAILS UNDER THE OBELISK! ---
 const railZ=7.75
 for(const rz of [railZ-.66,railZ+.66]){
  addBox(metal,12.4,.09,.07,0,.12,rz,0x424a54) // steel narrow-gauge rails
 }
 for(let tx=-5.8;tx<=5.8;tx+=.88){
  addBox(wood,.20,.11,1.95,tx,.01,railZ,0x5a432d) // oak sleepers
 }
 // Heavy oak & iron stone flatcar parked squarely beneath the dangling obelisk!
 addBox(wood,3.6,.22,1.88,.20,.54,railZ,0x785838)
 addBox(metal,3.7,.08,1.94,.20,.50,railZ,0x272c33)
 for(const wx of [-.95,1.35])for(const wz of [-.66,.66]){
  addCyl(metal,.24,.24,.10,wx,.36,railZ+wz,0x2b313a,12,PI/2,0)
 }
 // Hanging chalk slate stand right beside the flatcar: "DAYS SINCE LAST SPELLING MISTAKE: 0"
 addBox(wood,.12,1.32,.12,3.45,-.08,railZ+1.15,0x5a432e)
 addBox(wood,1.92,1.24,.08,3.45,1.22,railZ+1.15,0x4f3a27,-.22)
 const tlGeo=new T.PlaneGeometry(1.80,1.12)
 const tnX=sin(-.22)*.048,tnZ=cos(-.22)*.048
 const tlF=new T.Mesh(tlGeo,tallyMat);tlF.position.set(3.45+tnX,1.84,railZ+1.15+tnZ);tlF.rotation.y=-.22
 const tlB=new T.Mesh(tlGeo,tallyMat);tlB.position.set(3.45-tnX,1.84,railZ+1.15-tnZ);tlB.rotation.y=PI-.22
 host.add(tlF,tlB);disposables.push(tlGeo)

 // --- D. GEARED BRASS & IRON DERRICK WINDLASS CRANK STAND (x = +3.1, z = +4.4) ---
 const wx=3.1,wz=4.4
 addBox(wood,1.35,.92,.95,wx,-.04,wz,0x644930)
 addBox(metal,1.42,.12,1.02,wx,.88,wz,0x282e36)
 addCyl(metal,.30,.30,.82,wx,1.22,wz,0x343c46,14,0,PI/2) // steel cable winding drum
 addCyl(brass,.42,.42,.08,wx+.46,1.22,wz,0xc89e40,18,0,PI/2) // gleaming brass bull-gear wheel!
 const crankGrp=new T.Group()
 crankGrp.position.set(wx+.54,1.22,wz)
 host.add(crankGrp)
 const ckM=[],ckB=[]
 addBox(ckM,.06,.52,.06,0,.22,0,0x2c333c)
 addCyl(ckB,.038,.038,.28,.16,.46,0,0xd0a646,10,0,PI/2) // brass crank handle!
 addBatch(crankGrp,ckM,metalMat,disposables,true,false)
 addBatch(crankGrp,ckB,brassMat,disposables,true,false)

 // --- E. STEPPED PALE SHIELD GRANITE QUARRY BENCH, PLUG-AND-FEATHER DRILL ROWS & BLAST SEAM! ---
 // Three terraced quarried pink-granite shelves rising dramatically behind the derrick crane!
 const benchSpecs=[
  [ 0.0,-10.2,16.4,2.4,4.2,0xf0e9e0],
  [-1.2,-12.0,12.2,4.6,3.6,0xebe3d8],
  [ 3.8,-11.8, 6.2,3.6,3.2,0xf3ece4]
 ]
 for(const [bx,bz,bw,bh,bd,col] of benchSpecs){
  addBox(stone,bw,bh+.8,bd,bx,-.8,bz,col)
 }
 // Neat quarryman's row of 10 plug-and-feather iron splitting wedges hammered along the upper seam!
 for(let k=0;k<10;k++){
  const sx=-4.4+k*.74
  addBox(metal,.05,.24,.06,sx,2.35,-8.35,0x262b32) // dark iron drill hole feather
  addBox(paint,.06,.28,.07,sx,2.52,-8.35,0xe0641e) // bright safety-orange iron splitting wedge!
 }
 // Freshly squared dressed Shield granite ashlar blocks stacked on oak skids beside the bench!
 addBox(wood,4.2,.14,.22,-5.4,0,2.2,0x5a432e)
 addBox(wood,4.2,.14,.22,-5.4,0,3.2,0x5a432e)
 for(let k=0;k<3;k++){
  addBox(stone,1.18,.78,.92,-6.6+k*1.28,.14,2.7,k%2?0xf2ece3:0xeae2d8)
 }
 addBox(stone,1.18,.78,.92,-5.96,.92,2.7,0xeee7de,.04)

 // Blasting Warning Flag Pole + Animated Red Pennant + Stone-Dust Blast Puff at the upper seam!
 addCyl(wood,.065,.085,5.6,6.8,2.6,-8.6,0x664b32,8)
 const flagGrp=new T.Group()
 flagGrp.position.set(6.8,3.2,-8.6)
 host.add(flagGrp)
 const flP=[]
 addBox(flP,.95,.54,.04,.48,0,0,0xc62c1e)
 addBatch(flagGrp,flP,paintMat,disposables,true,false)

 const blastGrp=new T.Group()
 blastGrp.position.set(-1.1,2.85,-8.35)
 host.add(blastGrp)
 const puffs=[]
 const puffGeo=new T.PlaneGeometry(1.8,1.8)
 disposables.push(puffGeo)
 for(let i=0;i<9;i++){
  const pm=new T.Mesh(puffGeo,dustMat)
  pm.rotation.z=i*.7
  blastGrp.add(pm)
  puffs.push({m:pm,phase:i/9,vx:(hash2(i,61)-.5)*3.4,vy:1.6+hash2(i,62)*2.6,vz:.8+hash2(i,63)*2.2})
 }

 addBatch(host,wood,timberMat,disposables,true,true)
 addBatch(host,paint,paintMat,disposables,true,true)
 addBatch(host,metal,metalMat,disposables,true,true)
 addBatch(host,brass,brassMat,disposables,true,false)
 addBatch(host,stone,graniteMasonry({vertexColors:true}),disposables,true,true)

 // --- F. Live Animation: Derrick Swing & Hoist + Blasting Horn Dust Puff! ---
 let lastCrank=-1,crankStart=-99,lastBlast=-1,blastStart=-99
 chainTurn(kit,({g,state})=>{
  const t=g?.w?.time||0
  const sState=state?.state||{}
  const crankVal=Number(sState['mile-zero-quarry.crank']||0)
  if(crankVal!==lastCrank){if(lastCrank>=0)crankStart=t;lastCrank=crankVal}
  const blastVal=Number(sState['mile-zero-quarry.blast']||0)
  if(blastVal!==lastBlast){if(lastBlast>=0)blastStart=t;lastBlast=blastVal}
  const forceDemo=!!sState['mile-zero-quarry.demo-blast']

  const cAge=t-crankStart
  const cranking=cAge>=0&&cAge<7.5
  const cEnv=cranking?sin(min(1,cAge/7.5)*PI):0
  // Gentle wind sway on the suspended 4-ton obelisk + dramatic 28 deg boom swing when cranked!
  const targetYaw=.08+cEnv*.48+sin(t*.35)*.025
  boomPivot.rotation.y=targetYaw
  obeliskGrp.rotation.z=sin(t*1.15)*(.022+cEnv*.055)
  obeliskGrp.position.y=tipY-.42+cEnv*.95
  crankGrp.rotation.x=cranking?(cAge*5.2):(t*.18)

  const bAge=forceDemo?1.6:(t-blastStart)
  const blasting=forceDemo||(bAge>=0&&bAge<4.5)
  const bEnv=forceDemo?1:(blasting?sin(min(1,bAge/4.5)*PI):0)
  flagGrp.position.y=3.2+bEnv*2.0
  dustMat.opacity=blasting?.88*bEnv:0
  if(blasting){
   for(const pf of puffs){
    const u=((t*.85+pf.phase)%1)
    pf.m.position.set(pf.vx*u,pf.vy*u-u*u*1.1,pf.vz*u)
    pf.m.scale.setScalar(.7+u*2.2)
    pf.m.rotation.z=t*1.8+pf.phase*8
   }
  }
 })

 onKitClose(kit,()=>{
  host.removeFromParent()
  for(const d of disposables)d.dispose()
 })
}

// 2. Bespoke Walkable Stonecutter's Shed & Scale-House (custom:'quarry-tool-shed', open:true):
//    - Dressed Shield granite plinth, squared-timber walls, corrugated dark-iron roof, swinging door
//    - Stonecutter's dressing bench with half-carved chalked "M-I-L-E  Z-E-R-O" practice slab & brass square
//    - Framed OFFICIAL QUARRY SPELLING GUIDE ("NOT ZREO! NOT MLIE! NOT 00!")
//    - Left-wall pegboard rack of 18 stone chisels, bush-hammers, iron wedges & wooden mallets
//    - Hanging oiled brass steelyard scale, glowing tempering brazier & blasting-powder kegs!
export function mileZeroQuarryShed(kit,bldg,y){
 const sp=buildingSpec(bldg)
 const W=sp.w,D=sp.d,H=sp.h,ridge=sp.ridge,dw=sp.door
 const hw=W*.5,hd=D*.5,flY=.08,dh=min(2.14,H-.24)

 const host=new T.Group()
 host.name='Stonecutter Shed & Scale-House'
 host.position.set(bldg.x,y,bldg.z)
 host.rotation.y=bldg.a||0
 kit.root.add(host)

 const disposables=[]
 const timberMat=sharedTimberMaterial()
 const paintMat=sharedPaintedWoodMaterial()
 const metalMat=sharedMetalMaterial()
 const brassMat=getQuarryBrassMat()
 const stoneMat=sharedQuarryStone()
 const roofMat=getQuarryRoofMat()
 const {wall:inWallMat,floor:inFloorMat}=getShedInteriorMats()

 const spellMat=new T.MeshStandardMaterial({map:getSpellChartTex(),roughness:.76,metalness:.02,name:'quarry-spell-chart'})
 const kegMat=new T.MeshStandardMaterial({map:getKegTex(),roughness:.84,metalness:.04,name:'quarry-powder-keg'})
 const glassMat=new T.MeshStandardMaterial({color:0xddecf5,roughness:.12,metalness:.15,transparent:true,opacity:.26,side:T.DoubleSide,name:'quarry-shed-glass'})
 const coalMat=new T.MeshStandardMaterial({color:0xff7218,emissive:0xff4c08,emissiveIntensity:2.1,roughness:.36,name:'quarry-brazier-coal'})
 const lampGlassMat=new T.MeshStandardMaterial({color:0xfff0c2,emissive:0xffc450,emissiveIntensity:1.1,roughness:.18,name:'quarry-shed-lamp'})
 disposables.push(spellMat,kegMat,glassMat,coalMat,lampGlassMat)

 const wood=[],paint=[],inWall=[],inFloor=[],metal=[],brass=[],stone=[],roof=[]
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

 // --- A. Dressed Pale Shield Granite Plinth & Stone-Dusted Timber Floor ---
 addBox(stone,W+.30,1.12,D+.30,0,-1.10,0,0xeee8df)
 addBox(stone,dw+.54,.44,.52,0,-.34,hd+.26,0xebe4da)
 addBox(inFloor,W-.24,.08,D-.24,0,.02,0,0xffffff)

 // --- B. Weathered Slate-Grey Board-and-Batten Exterior & Warm Timber Interior Walls ---
 const extCol=0x5e686b,trimCol=0xeae2cf
 addBox(paint,W,H,.09,0,flY,-hd+.045,extCol)
 addBox(inWall,W-.20,H-.06,.09,0,flY,-hd+.13,0xd8ccbc)
 addBox(paint,.09,H,D,-hw+.045,flY,0,extCol)
 addBox(inWall,.09,H-.06,D-.20,-hw+.13,flY,0,0xd8ccbc)
 // Right wall with bright daylight sash window
 const rWinZ=.55,rWinW=1.18,rWinY0=.96,rWinY1=2.04
 addBox(paint,.09,H,rWinZ-rWinW*.5+hd,hw-.045,flY,(-hd+(rWinZ-rWinW*.5))*.5,extCol)
 addBox(paint,.09,H,hd-(rWinZ+rWinW*.5),hw-.045,flY,((rWinZ+rWinW*.5)+hd)*.5,extCol)
 addBox(paint,.09,rWinY0-flY,rWinW,hw-.045,flY,rWinZ,extCol)
 addBox(paint,.09,H-(rWinY1-flY),rWinW,hw-.045,rWinY1,rWinZ,extCol)
 addBox(inWall,.09,H-.06,rWinZ-rWinW*.5+hd-.10,hw-.13,flY,(-hd+.10+(rWinZ-rWinW*.5))*.5,0xd8ccbc)
 addBox(inWall,.09,H-.06,hd-.10-(rWinZ+rWinW*.5),hw-.13,flY,((rWinZ+rWinW*.5)+hd-.10)*.5,0xd8ccbc)
 addBox(inWall,.09,rWinY0-flY,rWinW,hw-.13,flY,rWinZ,0xd8ccbc)
 addBox(inWall,.09,H-.06-(rWinY1-flY),rWinW,hw-.13,rWinY1,rWinZ,0xd8ccbc)
 addBox(paint,.22,.07,rWinW+.16,hw-.08,rWinY0-.04,rWinZ,trimCol)
 addBox(paint,.22,.07,rWinW+.16,hw-.08,rWinY1,rWinZ,trimCol)
 addBox(paint,.05,rWinY1-rWinY0,.04,hw-.08,rWinY0,rWinZ,trimCol)
 addBox(paint,.05,.04,rWinW,hw-.08,(rWinY0+rWinY1)*.5,rWinZ,trimCol)
 const rGlass=new T.Mesh(new T.PlaneGeometry(rWinW,rWinY1-rWinY0),glassMat)
 rGlass.position.set(hw-.08,(rWinY0+rWinY1)*.5,rWinZ);rGlass.rotation.y=PI/2
 host.add(rGlass);disposables.push(rGlass.geometry)

 // Front wall with open doorway (dw = 1.3 m) & flanking bright daylight windows
 const pierW=(W-dw)*.5,fWinW=.88,fWinY0=.96,fWinY1=2.02
 for(const sx of [-1,1]){
  const wCx=sx*(dw*.5+pierW*.5)
  addBox(paint,pierW,fWinY0-flY,.09,wCx,flY,hd-.045,extCol)
  addBox(paint,pierW,H-(fWinY1-flY),.09,wCx,fWinY1,hd-.045,extCol)
  addBox(inWall,pierW-.08,fWinY0-flY,.09,wCx,flY,hd-.13,0xd8ccbc)
  addBox(inWall,pierW-.08,H-.06-(fWinY1-flY),.09,wCx,fWinY1,hd-.13,0xd8ccbc)
  const sideW=(pierW-fWinW)*.5
  for(const ox of [-1,1]){
   const px=wCx+ox*(fWinW*.5+sideW*.5)
   addBox(paint,sideW,fWinY1-fWinY0,.09,px,fWinY0,hd-.045,extCol)
   addBox(inWall,sideW,fWinY1-fWinY0,.09,px,fWinY0,hd-.13,0xd8ccbc)
  }
  addBox(paint,fWinW+.16,.07,.22,wCx,fWinY0-.04,hd-.08,trimCol)
  addBox(paint,fWinW+.16,.07,.22,wCx,fWinY1,hd-.08,trimCol)
  addBox(paint,.04,fWinY1-fWinY0,.05,wCx,fWinY0,hd-.08,trimCol)
  addBox(paint,fWinW,.04,.05,wCx,(fWinY0+fWinY1)*.5,hd-.08,trimCol)
  const fGlass=new T.Mesh(new T.PlaneGeometry(fWinW,fWinY1-fWinY0),glassMat)
  fGlass.position.set(wCx,(fWinY0+fWinY1)*.5,hd-.08)
  host.add(fGlass);disposables.push(fGlass.geometry)
 }
 addBox(paint,dw+.24,H-dh,.09,0,flY+dh,hd-.045,extCol)
 addBox(inWall,dw+.16,H-dh-.06,.09,0,flY+dh,hd-.13,0xd8ccbc)
 for(const sx of [-1,1])addBox(paint,.11,dh,.24,sx*(dw*.5+.05),flY,hd-.08,trimCol)
 addBox(paint,dw+.26,.11,.24,0,flY+dh,hd-.08,trimCol)
 for(const sx of [-1,1])for(const sz of [-1,1]){
  addBox(paint,.18,H+.04,.18,sx*(hw+.01),flY,sz*(hd+.01),trimCol)
 }

 // Swinging front timber door hooked into kit.doors
 {
  const m=kit.b.at(bldg.x,y,bldg.z,bldg.a||0)
  const lw=dw-.04,pt=m.point(-dw*.5+.02,flY,hd)
  const pivot=kit.part(p=>{
   const segs=5
   for(let i=0;i<segs;i++){
    p.box('oak',0x7a422b,(i+.5)*lw/segs,0,0,lw/segs-.012,dh-.04,.055,.84+.1*(i%2))
   }
   for(const hy of [.28,dh-.34])p.box('oak',0x262b32,lw*.32,hy,.035,lw*.56,.05,.015,.45)
   p.box('oak',0xc99f44,lw-.14,dh*.46,.045,.04,.10,.06,.95)
  },pt[0],pt[1],pt[2],bldg.a||0)
  pivot.userData.moves=true
  kit.doors.push({pivot,x:pt[0],z:pt[2],baseA:bldg.a||0,dir:1,open:0,buildingId:bldg.id})
 }

 // Gables, exposed rafters & dark corrugated iron roof
 const gSteps=8
 for(const gz of [-hd+.06,hd-.06]){
  for(let k=0;k<gSteps;k++){
   const f=(k+.5)/gSteps,rowW=W*(1-f)+.12,rowH=ridge/gSteps+.02
   addBox(paint,rowW,rowH,.12,0,flY+H+k*(ridge/gSteps),gz,k%2?extCol:0x545d60)
  }
 }
 const slopeLen=Math.hypot(hw+.48,ridge+.18),slopeAng=Math.atan2(ridge,hw)
 for(const sx of [-1,1]){
  const rg=new T.BoxGeometry(slopeLen,.10,D+.78)
  rg.rotateZ(-sx*slopeAng);rg.translate(sx*(hw*.5+.10),flY+H+ridge*.5-.02,0)
  addPart(roof,rg,0xc8cfd4)
  const cg=new T.BoxGeometry(slopeLen-.4,.04,D-.16)
  cg.rotateZ(-sx*slopeAng);cg.translate(sx*(hw*.5-.02),flY+H+ridge*.5-.10,0)
  addPart(wood,cg,0x66523e)
 }
 addBox(roof,.24,.12,D+.82,0,flY+H+ridge+.01,0,0x9ca4aa)
 for(const rz of [-1.3,0,1.3])addBox(wood,W-.32,.11,.11,0,flY+H-.08,rz,0x58422d)

 // --- C. STONECUTTER'S DRESSING BENCH, PRACTICE GRANITE SLAB & SPELLING CHART (BACK WALL) ---
 const bkZ=-hd+.62
 addBox(wood,2.35,.09,.82,-.18,flY+.76,bkZ,0x7d5d3d) // heavy oak dressing benchtop
 for(const lx of [-1.05,0,1.05])for(const lz of [-.32,.32]){
  addBox(wood,.10,.76,.10,-.18+lx,flY,bkZ+lz,0x5e442c)
 }
 // Half-carved pink-granite practice slab sitting on timber blocks on the dressing bench!
 addBox(stone,1.12,.22,.56,-.32,flY+.85,bkZ+.02,0xefe7de,.04)
 // Stonecutter's wooden mallet, point chisels & gleaming brass try-square (matching the find!)
 addCyl(wood,.055,.055,.18,.52,flY+.91,bkZ+.08,0x946f48,10,0,PI/2)
 addCyl(wood,.02,.02,.32,.52,flY+.89,bkZ+.24,0x82603d,8,PI/2,0)
 addBox(brass,.42,.018,.045,.58,flY+.86,bkZ-.16,0xd0a644,.22) // brass try-square blade
 addBox(brass,.045,.018,.28,.40,flY+.86,bkZ-.06,0xd0a644,.22)
 // Giant framed OFFICIAL QUARRY SPELLING GUIDE mounted squarely above the dressing bench!
 addBox(wood,1.88,1.22,.05,-.12,flY+1.14,-hd+.21,0x493522)
 const spMesh=new T.Mesh(new T.PlaneGeometry(1.78,1.12),spellMat)
 spMesh.position.set(-.12,flY+1.75,-hd+.245)
 host.add(spMesh);disposables.push(spMesh.geometry)

 // --- D. LEFT-WALL STONECUTTER'S TOOL PEGBOARD (18 CHISELS, BUSH-HAMMERS & IRON WEDGES!) ---
 const lxWall=-hw+.23
 addBox(wood,.06,1.35,D-.72,lxWall,flY+.98,0,0x6a4e34)
 for(let k=0;k<18;k++){
  const tz=-hd+.52+k*((D-1.04)/17)
  if(k%3===0){
   // Heavy iron bush-hammer hanging head-up
   addBox(metal,.09,.16,.11,lxWall+.07,flY+1.98,tz,0x343c46)
   addCyl(wood,.018,.018,.58,lxWall+.06,flY+1.68,tz,0x926e48,6)
  }else if(k%3===1){
   // Bright safety-orange splitting wedge + steel point chisel
   addBox(paint,.04,.22,.06,lxWall+.06,flY+1.76,tz,0xe0641e)
   addCyl(metal,.014,.014,.38,lxWall+.06,flY+1.32,tz,0x525c68,6)
  }else{
   // Turned wooden stonecutter's mallet
   addCyl(wood,.045,.045,.15,lxWall+.07,flY+1.92,tz,0xa27b50,8,0,PI/2)
   addCyl(wood,.016,.016,.44,lxWall+.06,flY+1.62,tz,0x86633f,6)
  }
 }

 // --- E. HANGING OILED NAVAL-BRASS STEELYARD STONE-SCALE + TEMPERING BRAZIER + POWDER KEGS ---
 // Brass steelyard hanging from the oak roof beam at (x = +1.35, z = -1.15)
 const scX=1.35,scZ=-1.15
 addCyl(metal,.016,.016,.66,scX,flY+H-.40,scZ,0x2a3038,6)
 addBox(brass,1.12,.045,.045,scX,flY+H-.74,scZ,0xd0a646,.32) // long graduated brass steelyard beam!
 addCyl(metal,.012,.012,.22,scX+.42,flY+H-.85,scZ-.14,0x2a3038,6)
 addCyl(brass,.12,.14,.18,scX+.42,flY+H-.98,scZ-.14,0xc49a3a,12) // sliding brass poise weight
 addCyl(metal,.012,.012,.48,scX-.40,flY+H-.98,scZ+.14,0x2a3038,6)
 addCyl(metal,.28,.24,.06,scX-.40,flY+H-1.24,scZ+.14,0x343c46,14) // hanging stone-weighing pan

 // Cast-iron chisel-tempering coal brazier in back-right/mid-right + smoking stovepipe!
 const brX=hw-.70,brZ=hd-.86
 addBox(stone,.96,.12,.96,brX,flY,brZ,0xe8e0d6)
 addCyl(metal,.34,.28,.64,brX,flY+.42,brZ,0x242930,14)
 const coalM=new T.Mesh(new T.CylinderGeometry(.28,.24,.10,12),coalMat)
 coalM.position.set(brX,flY+.76,brZ)
 host.add(coalM);disposables.push(coalM.geometry)
 // Suspended iron smoke hood & stovepipe rising cleanly through the corrugated roof!
 const pipeTop=flY+H+ridge*.68+1.10
 addCyl(metal,.12,.42,.56,brX,flY+1.65,brZ,0x242930,12)
 addCyl(metal,.10,.10,pipeTop-(flY+1.90),brX,(pipeTop+flY+1.90)*.5,brZ,0x1e2228,10)
 const ca=cos(bldg.a||0),sa=sin(bldg.a||0)
 kit.chimneys.push({
  buildingId:bldg.id,always:true,
  x:bldg.x+ca*brX+sa*brZ,y:y+pipeTop+.18,z:bldg.z-sa*brX+ca*brZ,r:.32
 })

 // Two stenciled blasting-powder kegs tucked safely near the back-right corner
 const kegGeo=new T.CylinderGeometry(.22,.22,.56,14)
 disposables.push(kegGeo)
 for(const [kx,kz,kr] of [[1.62,-1.35,.25],[1.92,-0.88,-.45]]){
  const km=new T.Mesh(kegGeo,kegMat)
  km.position.set(kx,flY+.28,kz);km.rotation.y=kr
  km.castShadow=km.receiveShadow=true
  host.add(km)
 }

 // Warm hanging brass oil lamp centered over the dressing bench + interior light
 addCyl(metal,.012,.012,.34,0,flY+H-.17,.22,0x252a30,6)
 addCyl(brass,.22,.08,.12,0,flY+H-.36,.22,0xc9a042,12)
 const globe=new T.Mesh(new T.SphereGeometry(.095,12,10),lampGlassMat)
 globe.position.set(0,flY+H-.46,.22)
 host.add(globe);disposables.push(globe.geometry)
 const lm=kit.b.at(bldg.x,y,bldg.z,bldg.a||0)
 const lp=lm.point(0,flY+H-.86,-.15)
 kit.lights.push({x:lp[0],y:lp[1],z:lp[2],colour:0xffc672,power:9.5,on:()=>1})

 addBatch(host,wood,timberMat,disposables,true,true)
 addBatch(host,paint,paintMat,disposables,true,true)
 addBatch(host,inWall,inWallMat,disposables,false,true)
 addBatch(host,inFloor,inFloorMat,disposables,false,true)
 addBatch(host,metal,metalMat,disposables,true,true)
 addBatch(host,brass,brassMat,disposables,true,false)
 addBatch(host,stone,graniteMasonry({vertexColors:true}),disposables,true,true)
 addBatch(host,roof,roofMat,disposables,true,true)

 onKitClose(kit,()=>{
  host.removeFromParent()
  for(const d of disposables)d.dispose()
 })
}

// 3. Custom Mile-Zero Quarry Yard Props: Hall of Botched Milestones, Actual Mile-Zero Brass Benchmark,
//    Blasting Horn Post, Roadside Signboard & Pale Shield Granite Boulders!
export function mileZeroQuarryYard(kit,pr){
 const gnd=(x,z)=>kit.ground?kit.ground(x,z):0
 const host=new T.Group()
 host.name='Mile-Zero Quarry Yard & Botched Milestones'
 host.position.set(0,0,0)
 kit.root.add(host)

 const disposables=[]
 const timberMat=sharedTimberMaterial()
 const paintMat=sharedPaintedWoodMaterial()
 const metalMat=sharedMetalMaterial()
 const brassMat=getQuarryBrassMat()
 const stoneMat=sharedQuarryStone()

 if(!_botch1Tex)_botch1Tex=makeBotchTex('MLIE','ZERO','CRACKED IN HALF!')
 if(!_botch2Tex)_botch2Tex=makeBotchTex('MILE','00','ONE TOO MANY!')
 if(!_botch3Tex)_botch3Tex=makeBotchTex('MILE','Z...','BUDGET RAN OUT')
 const b1Mat=new T.MeshStandardMaterial({map:_botch1Tex,roughness:.84,metalness:.02,name:'quarry-botch-1'})
 const b2Mat=new T.MeshStandardMaterial({map:_botch2Tex,roughness:.84,metalness:.02,name:'quarry-botch-2'})
 const b3Mat=new T.MeshStandardMaterial({map:_botch3Tex,roughness:.84,metalness:.02,name:'quarry-botch-3'})
 const roadSignMat=new T.MeshStandardMaterial({map:getRoadSignTex(),roughness:.74,metalness:.04,name:'quarry-road-sign'})
 const benchSignMat=new T.MeshStandardMaterial({map:getBenchmarkSignTex(),roughness:.76,metalness:.02,name:'quarry-bench-sign'})
 disposables.push(b1Mat,b2Mat,b3Mat,roadSignMat,benchSignMat)

 const wood=[],paint=[],metal=[],brass=[],stone=[]
 const addBox=(arr,w,h,d,x,y,z,col,ry=0,rx=0,rz=0)=>{
  const g=new T.BoxGeometry(w,h,d)
  if(rx)g.rotateX(rx);if(rz)g.rotateZ(rz);if(ry)g.rotateY(ry)
  g.translate(x,y+h*.5,z)
  addPart(arr,g,col)
 }
 const addCyl=(arr,rt,rb,h,x,y,z,col,segs=12,rx=0,rz=0)=>{
  const g=new T.CylinderGeometry(rt,rb,h,segs)
  if(rx)g.rotateX(rx);if(rz)g.rotateZ(rz)
  g.translate(x,y,z)
  addPart(arr,g,col)
 }

 // --- A. THE HALL OF BOTCHED MILESTONES (x = -6.6..-2.2, z = +10.2) ---
 // 1. "MLIE ZERO" broken in two & propped awkwardly on cedar skids!
 {
  const bx=-6.4,bz=10.2,by=gnd(bx,bz)
  addBox(wood,1.65,.14,.88,bx,by-.02,bz,0x5a432d,.22)
  addBox(stone,.88,1.55,.72,bx,by+.10,bz,0xeee7de,.22,0,.09)
  addBox(stone,.84,.72,.68,bx+.92,by-.04,bz+.35,0xe8e0d6,.48,.35,.72) // broken top half lying beside it!
  const pGeo=new T.PlaneGeometry(.70,1.25)
  const pm=new T.Mesh(pGeo,b1Mat);pm.position.set(bx+.08,by+.88,bz+.36);pm.rotation.set(0,.22,.09)
  host.add(pm);disposables.push(pGeo)
 }
 // 2. "MILE 00" leaning slightly backward in shame!
 {
  const bx=-4.2,bz=10.8,by=gnd(bx,bz)
  addBox(stone,.92,1.95,.76,bx,by-.08,bz,0xf1eae1,.08,-.10,0)
  const pGeo=new T.PlaneGeometry(.74,1.45)
  const pm=new T.Mesh(pGeo,b2Mat);pm.position.set(bx+.03,by+.96,bz+.42);pm.rotation.set(-.10,.08,0)
  host.add(pm);disposables.push(pGeo)
 }
 // 3. Tiny 85 cm "BUDGET RAN OUT" stub!
 {
  const bx=-2.2,bz=11.1,by=gnd(bx,bz)
  addBox(stone,.76,.92,.68,bx,by-.06,bz,0xebe4da,-.14)
  const pGeo=new T.PlaneGeometry(.62,.74)
  const pm=new T.Mesh(pGeo,b3Mat);pm.position.set(bx-.05,by+.44,bz+.35);pm.rotation.y=-.14
  host.add(pm);disposables.push(pGeo)
 }

 // --- B. THE ACTUAL DOMINION SURVEY BRASS BENCHMARK + ARROW SIGN (x = +6.4, z = +11.4) ---
 {
  const bx=6.4,bz=11.4,by=gnd(bx,bz)
  // Flat-topped Shield granite outcrop holding the gleaming engraved naval-brass survey disk!
  addBox(stone,1.45,.82,1.35,bx,by-.24,bz,0xf2ece3,.32)
  addCyl(brass,.22,.24,.06,bx,by+.60,bz,0xd4aa46,18) // gleaming brass Dominion Survey disk!
  addCyl(brass,.04,.04,.08,bx,by+.63,bz,0xe4be58,10) // raised center survey pip
  // Painted wooden arrow sign right beside the rock: "ACTUAL MILE ZERO -> 40 FEET EAST"
  addBox(wood,.10,1.52,.10,bx+1.15,by-.08,bz-.35,0x5a432e)
  addBox(wood,1.62,.76,.07,bx+1.15,by+1.10,bz-.35,0x4c3826,-.28)
  const bsGeo=new T.PlaneGeometry(1.52,.66)
  const bsF=new T.Mesh(bsGeo,benchSignMat);bsF.position.set(bx+1.13,by+1.48,bz-.30);bsF.rotation.y=-.28
  const bsB=new T.Mesh(bsGeo,benchSignMat);bsB.position.set(bx+1.17,by+1.48,bz-.40);bsB.rotation.y=PI-.28
  host.add(bsF,bsB);disposables.push(bsGeo)
 }

 // --- C. QUARRY BLASTING HORN ON CEDAR POST (x = +5.2, z = +6.8) ---
 {
  const hx=5.2,hz=6.8,hy=gnd(hx,hz)
  addBox(wood,.15,2.25,.15,hx,hy-.15,hz,0x5f4630)
  addBox(wood,.86,.08,.52,hx+.24,hy+2.10,hz,0x4e3926)
  // Gleaming naval-brass bell horn mounted sideways ready to blow!
  addCyl(brass,.05,.24,.78,hx+.26,hy+1.78,hz+.12,0xd2a846,14,0,PI/2)
  addCyl(metal,.025,.025,.42,hx+.12,hy+1.52,hz+.12,0x343c46,8)
 }

 // --- D. SPLIT PINK-GRANITE MONOLITH ROADSIDE SIGN WITH IRON SPLITTING WEDGES! (x = -4.2, z = +17.4) ---
 {
  const sx=-4.2,sz=17.4,sy=gnd(sx,sz)
  // Heavy quarry-chocked pale pink-granite monolith slab standing upright right at the highway edge!
  addBox(stone,2.78,2.14,.56,sx,sy-.18,sz,0xeee6dc,.04)
  // Wedge chock boulders bracing both ends of the upright monolith
  addBox(stone,.76,.58,.78,sx-1.56,sy-.12,sz+.06,0xe4dbd0,.22)
  addBox(stone,.72,.52,.74,sx+1.52,sy-.12,sz-.08,0xe8e0d6,-.18)
  // Five bright safety-orange iron splitting wedges still hammered into the rough top seam of the slab!
  for(let k=0;k<5;k++){
   const wx=sx-.96+k*.48
   addBox(metal,.06,.18,.08,wx,sy+1.90,sz,0x252b32)
   addBox(paint,.08,.26,.09,wx,sy+2.04,sz,0xe0641e)
  }
  const rsGeo=new T.PlaneGeometry(2.44,1.52)
  const rsF=new T.Mesh(rsGeo,roadSignMat);rsF.position.set(sx+.01,sy+.96,sz+.29);rsF.rotation.y=.04
  const rsB=new T.Mesh(rsGeo,roadSignMat);rsB.position.set(sx-.01,sy+.96,sz-.29);rsB.rotation.y=PI+.04
  host.add(rsF,rsB);disposables.push(rsGeo)
 }

 // --- D2. OVERFLOWING OAK STONE-BARROW OF CHISELED-OFF WRONG LETTERS + LOADED GRANITE STONE-BOAT! ---
 {
  const barSignMat=new T.MeshStandardMaterial({map:getBarrowSignTex(),roughness:.76,name:'quarry-barrow-sign'})
  disposables.push(barSignMat)
  // Oak stone-barrow parked right beneath MILE ZREO at (-2.5, 7.4) overflowing with broken granite letter blocks!
  const bx=-2.5,bz=7.4,by=gnd(bx,bz)
  addBox(wood,1.28,.48,.92,bx,by+.36,bz,0x745436,.28) // oak barrow box
  addBox(wood,.08,.08,2.35,bx-.34,by+.32,bz+.18,0x5a412a,.28) // left barrow shaft
  addBox(wood,.08,.08,2.35,bx+.34,by+.32,bz-.02,0x5a412a,.28) // right barrow shaft
  for(const ox of [-.36,.36])addBox(wood,.08,.36,.08,bx+ox,by,bz+.32,0x543c26,.28) // rear rest legs
  addCyl(metal,.28,.28,.10,bx-.28,by+.28,bz-.96,0x2b313a,14,0,PI/2) // iron front wheel
  // Mound of chiseled-off pink granite letter fragments & stone chips piled high inside the barrow!
  const chips=[
   [-.22,.84,-.12,.38,.28,.26,.4,.2],[.18,.86,-.08,.36,.30,.24,-.3,.1],
   [-.04,.94,.16,.42,.26,.28,.2,-.25],[.26,.82,.20,.30,.24,.22,.6,.18],
   [-.30,.88,.14,.32,.22,.24,-.5,-.14],[.02,1.08,-.04,.34,.22,.22,.15,.32]
  ]
  for(const [cx,cy,cz,w,h,d,ry,rz] of chips){
   addBox(stone,w,h,d,bx+cx,by+cy,bz+cz,0xefe7de,ry,0,rz)
  }
  // Crisp sign leaning on the barrow front: "SPARE LETTERS: R · E · O · Z (CHISELED OFF)"
  const bGeo=new T.PlaneGeometry(1.18,.48)
  const bF=new T.Mesh(bGeo,barSignMat);bF.position.set(bx+.14,by+.62,bz+.48);bF.rotation.y=.28
  host.add(bF);disposables.push(bGeo)

  // Heavy oak granite stone-boat skid loaded with 2 dressed granite curbstones near the drive (-6.8, 14.8)!
  const sbx=-6.8,sbz=14.8,sby=gnd(sbx,sbz)
  addBox(wood,1.65,.14,2.45,sbx,sby+.02,sbz,0x664a30,-.24)
  addBox(wood,1.65,.14,.62,sbx+.28,sby+.16,sbz+1.34,0x5a412a,-.24,-.42,0) // curved sled nose
  addBox(stone,1.18,.62,.92,sbx-.04,sby+.16,sbz-.34,0xf0e9e0,-.24)
  addBox(stone,1.12,.58,.86,sbx+.14,sby+.16,sbz+.62,0xe8e0d6,-.18)
  addBox(metal,.06,.06,2.10,sbx+.48,sby+.22,sbz+1.95,0x2a3038,-.24) // iron tow chain to hitch
 }

 // --- E. NATURAL PALE SHIELD GRANITE BOULDERS & QUARRY SPOIL HEAPS (wildRocks rockMaterial) ---
 const rockList=[
  [-9.8,12.8,1.35,.38,0],
  [ 9.6,13.6,1.45,-.28,1],
  [ 9.8, 2.6,1.28,.22,2],
  [-11.8,-4.2,1.52,-.44,0],
  [ 10.4,-6.8,1.60,.18,1],
  [ -8.2,-9.6,1.65,.52,2]
 ]
 const buckets=[[],[],[]]
 for(let i=0;i<rockList.length;i++){
  const [px,pz,rad,rot,bi]=rockList[i]
  const py=gnd(px,pz)
  buckets[bi].push({x:px,y:py+rad*.14,z:pz,sx:rad*1.12,sy:rad*.84,sz:rad*1.02,ry:rot,rx:0,rz:0})
 }
 const rockDefs=[
  {key:'qry-blk-801',make:()=>block(801,true,11)},
  {key:'qry-wth-809',make:()=>weathered(809,false,3)},
  {key:'qry-blk-819',make:()=>block(819,true,10)}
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
 addBatch(host,stone,graniteMasonry({coursed:false,vertexColors:true}),disposables,true,true)

 onKitClose(kit,()=>{
  host.removeFromParent()
  for(const d of disposables)d.dispose()
 })
}
