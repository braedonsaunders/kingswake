// Verner Siding custom WebGPU landmarks (pure PBR / CanvasTexture, zero GLSL):
// 1. vernerCheeseGallows: 14.2 m timber cheese-hoist gallows & tilted balance beam holding
//    the 4.6 m golden-wax hooped Three-Ton Exhibition Cheddar over a buckled/splayed dray
//    wagon, with snapped frayed hemp hoist rope, twin turning oak capstans, and dynamic
//    evolution across visits (Visit 1 whole, Visit 2 wedge cut exposing pale curds,
//    Visit 3 second cut + bolted brass Exhibition Plaque) plus a giant conical woven-straw
//    rain hat that appears automatically in rain!
// 2. vernerFailedPlans: marks of failed cheese-moving schemes: the sawn-out creamery doorway
//    still four feet too narrow (with fresh sawdust, crosscut saw & chalk board), the
//    10.5 m timber skid-ramp leading nowhere into the SE hayfields, and the measuring-tape
//    & 4-foot brass calliper sawhorse where folks argue over inches.
// 3. vernerYardQueue: 3 queueing farm milk carts packed with tinned-steel milk churns,
//    stacked milk cans & drying oak cheese hoops in the tight cooperage-boiler working yard,
//    and the curd-tub bench where children sneak curds.
import * as T from 'three'
import {
 addPart,mergeParts,beamGeo,onKitClose,
 sharedTimberMaterial,sharedPaintedWoodMaterial,sharedMetalMaterial
} from './stopArt.js'
import {bankStone} from '../webgpu/landGround.js'
import {snowOn} from '../seasonView.js'
import {weatherAt} from '../../shared/skies.js'

const {PI,sin,cos,abs,min,max}=Math

let _waxTex=null,_curdTex=null,_strawTex=null,_bannerTex=null,_plaqueTex=null,_doorBoardTex=null,_rampSignTex=null,_tapeTex=null,_stoneMat=null,_tallyTex=null,_steamTex=null
let _vernerArrivals=0

function sharedVernerStone(){
 if(!_stoneMat){
  _stoneMat=bankStone()
  snowOn(_stoneMat,false,'stone')
  _stoneMat.userData.shared=true
 }
 return _stoneMat
}

function hash2(x,y){
 const n=sin(x*127.1+y*311.7)*43758.5453
 return n-Math.floor(n)
}

function getWaxTex(){
 if(_waxTex)return _waxTex
 const W=512,H=256
 const c=document.createElement('canvas');c.width=W;c.height=H
 const g=c.getContext('2d')
 const grad=g.createLinearGradient(0,0,0,H)
 grad.addColorStop(0,'#e0a738')
 grad.addColorStop(0.5,'#d4952a')
 grad.addColorStop(1,'#be7e20')
 g.fillStyle=grad;g.fillRect(0,0,W,H)
 for(let i=0;i<900;i++){
  const x=hash2(i,1)*W,y=hash2(i,2)*H
  const r=4+hash2(i,3)*18
  g.fillStyle=hash2(i,4)>.5?'rgba(248,208,110,0.10)':'rgba(145,86,16,0.10)'
  g.beginPath();g.arc(x,y,r,0,PI*2);g.fill()
 }
 g.strokeStyle='rgba(120,74,18,0.14)';g.lineWidth=1
 for(let y=0;y<H;y+=6){g.beginPath();g.moveTo(0,y);g.lineTo(W,y);g.stroke()}
 for(let x=0;x<W;x+=8){g.beginPath();g.moveTo(x,0);g.lineTo(x,H);g.stroke()}
 g.fillStyle='rgba(44,30,16,0.72)'
 g.textAlign='center'
 g.font='bold 32px Georgia, serif'
 g.fillText('VERNER · 6,140 LBS',W*.25,H*.56)
 g.fillText('VERNER · 6,140 LBS',W*.75,H*.56)
 _waxTex=new T.CanvasTexture(c)
 _waxTex.wrapS=_waxTex.wrapT=T.RepeatWrapping
 _waxTex.colorSpace=T.SRGBColorSpace
 return _waxTex
}

// Inner radial cut face: u = 0 is the cheese center core, u = 1 is the outer golden-wax rind.
// Crisp pale ivory-cream crumbly aged Ontario cheddar curd (matte dairy cream, angular curd facets,
// tiny dry mechanical fractures, thin golden-amber beeswax rind ONLY along the outer cut edge).
function getCurdTex(){
 if(_curdTex)return _curdTex
 const S=512
 const c=document.createElement('canvas');c.width=S;c.height=S
 const g=c.getContext('2d')
 // Warm yellow-ivory aged Ontario cheddar base (stays rich buttery cream even in blue sky shade)
 const grad=g.createLinearGradient(0,0,S,0)
 grad.addColorStop(0,'#f4d87c')
 grad.addColorStop(0.26,'#fceb9e')
 grad.addColorStop(0.86,'#f7df85')
 grad.addColorStop(0.97,'#e8bf54')
 grad.addColorStop(1,'#c67f1c')
 g.fillStyle=grad;g.fillRect(0,0,S,S)
 // Crumbly curd-facet polygons (warm butter-yellow & ivory curd plates where the wire broke the grain)
 for(let i=0;i<480;i++){
  const cx=hash2(i,11)*S,cy=hash2(i,12)*S
  const r=6+hash2(i,13)*17
  const sides=4+Math.floor(hash2(i,14)*3)
  const k=hash2(i,15)
  g.fillStyle=k<.40?'rgba(255,246,196,0.52)':k<.75?'rgba(240,206,104,0.42)':'rgba(214,168,62,0.30)'
  g.beginPath()
  for(let v=0;v<sides;v++){
   const ang=v/sides*PI*2+hash2(i*7+v,16)*.7
   const rad=r*(.62+.45*hash2(i*11+v,17))
   const px=cx+cos(ang)*rad,py=cy+sin(ang)*rad
   if(v===0)g.moveTo(px,py);else g.lineTo(px,py)
  }
  g.closePath();g.fill()
 }
 // Fine dry crumbly cheddar fracture hairlines & tiny pin-prick curd pockets
 g.lineCap='round'
 for(let i=0;i<260;i++){
  const x=hash2(i,31)*(S-18),y=14+hash2(i,32)*(S-28)
  const len=5+hash2(i,33)*16,ang=hash2(i,34)*PI
  g.strokeStyle=hash2(i,35)>.42?'rgba(158,108,28,0.38)':'rgba(255,248,204,0.56)'
  g.lineWidth=1+hash2(i,36)*1.2
  g.beginPath()
  g.moveTo(x,y)
  g.lineTo(x+cos(ang)*len*.55,y+sin(ang)*len*.55)
  g.lineTo(x+cos(ang+.35)*len,y+sin(ang+.35)*len)
  g.stroke()
 }
 for(let i=0;i<320;i++){
  const x=hash2(i,41)*(S-16),y=12+hash2(i,42)*(S-24)
  const rx=1.2+hash2(i,43)*2.6,ry=1.0+hash2(i,44)*1.9
  g.fillStyle=hash2(i,45)>.38?'rgba(162,110,28,0.36)':'rgba(255,248,208,0.62)'
  g.beginPath();g.ellipse(x,y,rx,ry,hash2(i,46)*PI,0,PI*2);g.fill()
 }
 // Gentle warm inner-corner AO near the V-notch spine (u = 0)
 const coreSh=g.createLinearGradient(0,0,S*.22,0)
 coreSh.addColorStop(0,'rgba(148,118,68,0.22)')
 coreSh.addColorStop(1,'rgba(148,118,68,0)')
 g.fillStyle=coreSh;g.fillRect(0,0,S*.22,S)
 // Crisp thin golden-amber beeswax rind ONLY along top, bottom, and outer circumference (u = 1)
 g.fillStyle='#c88422'
 g.fillRect(0,0,S,11);g.fillRect(0,S-11,S,11);g.fillRect(S-13,0,13,S)
 g.fillStyle='#9f6214'
 g.fillRect(0,0,S,4);g.fillRect(0,S-4,S,4);g.fillRect(S-5,0,5,S)
 _curdTex=new T.CanvasTexture(c)
 _curdTex.colorSpace=T.SRGBColorSpace
 return _curdTex
}

function getTallyBoardTex(){
 if(_tallyTex)return _tallyTex
 const W=512,H=256
 const c=document.createElement('canvas');c.width=W;c.height=H
 const g=c.getContext('2d')
 g.fillStyle='#2a3034';g.fillRect(0,0,W,H)
 g.strokeStyle='#7b5c3e';g.lineWidth=14
 g.strokeRect(7,7,W-14,H-14)
 g.strokeStyle='rgba(230,224,205,0.28)';g.lineWidth=2
 g.beginPath();g.moveTo(28,68);g.lineTo(W-28,68);g.stroke()
 g.textAlign='center'
 g.fillStyle='#f3ead2'
 g.font='bold 24px Georgia, serif'
 g.fillText('VERNER CREAMERY · VAT TALLY',W/2,50)
 g.textAlign='left'
 g.fillStyle='#e8dfca'
 g.font='21px Georgia, serif'
 g.fillText('VAT 1 (MORNING):   420 GAL  ·  98°F',38,108)
 g.fillText('VAT 2 (NOON):        390 GAL  ·  CURD SET',38,144)
 g.fillText('PRESSES:  12 ROUNDS  ·  CURING LOFT FULL',38,180)
 g.fillStyle='#e8ba5a'
 g.font='italic 20px Georgia, serif'
 g.fillText('EXHIBITION WHEEL: STILL 4 FT TOO WIDE',38,220)
 _tallyTex=new T.CanvasTexture(c)
 _tallyTex.colorSpace=T.SRGBColorSpace
 return _tallyTex
}

function getSteamTex(){
 if(_steamTex)return _steamTex
 const S=128
 const c=document.createElement('canvas');c.width=S;c.height=S
 const g=c.getContext('2d')
 const rad=g.createRadialGradient(S*.5,S*.5,S*.06,S*.5,S*.5,S*.48)
 rad.addColorStop(0,'rgba(255,254,248,0.62)')
 rad.addColorStop(0.45,'rgba(246,248,252,0.34)')
 rad.addColorStop(1,'rgba(240,244,248,0)')
 g.fillStyle=rad;g.fillRect(0,0,S,S)
 _steamTex=new T.CanvasTexture(c)
 _steamTex.colorSpace=T.SRGBColorSpace
 return _steamTex
}

function getStrawTex(){
 if(_strawTex)return _strawTex
 const S=256
 const c=document.createElement('canvas');c.width=S;c.height=S
 const g=c.getContext('2d')
 g.fillStyle='#c9a554';g.fillRect(0,0,S,S)
 for(let i=0;i<900;i++){
  const x=hash2(i,21)*S,y=hash2(i,22)*S
  const len=18+hash2(i,23)*44
  const k=hash2(i,24)
  g.strokeStyle=k<.33?'#dfc072':k<.66?'#b89242':'#9e7a34'
  g.lineWidth=1.5+hash2(i,25)*1.8
  g.beginPath();g.moveTo(x,y);g.lineTo(x+(hash2(i,26)-.5)*5,y+len);g.stroke()
 }
 for(let row=24;row<S;row+=38){
  g.strokeStyle='rgba(92,64,28,0.55)';g.lineWidth=4
  g.beginPath();g.moveTo(0,row);g.lineTo(S,row);g.stroke()
 }
 _strawTex=new T.CanvasTexture(c)
 _strawTex.wrapS=_strawTex.wrapT=T.RepeatWrapping
 _strawTex.repeat.set(5,2)
 _strawTex.colorSpace=T.SRGBColorSpace
 return _strawTex
}

function getBannerTex(){
 if(_bannerTex)return _bannerTex
 const W=640,H=128
 const c=document.createElement('canvas');c.width=W;c.height=H
 const g=c.getContext('2d')
 g.fillStyle='#f2ead6';g.fillRect(0,0,W,H)
 g.strokeStyle='#3f5668';g.lineWidth=8
 g.strokeRect(8,8,W-16,H-16)
 g.strokeStyle='#c28422';g.lineWidth=3
 g.strokeRect(18,18,W-36,H-36)
 g.textAlign='center'
 g.fillStyle='#243440'
 g.font='bold 34px Georgia, serif'
 g.fillText('VERNER THREE-TON CHEDDAR',W/2,62)
 g.fillStyle='#8c4322'
 g.font='bold 21px Georgia, serif'
 g.fillText('6,140 LBS · PRIDE OF NIPISSING DAIRIES',W/2,98)
 _bannerTex=new T.CanvasTexture(c)
 _bannerTex.colorSpace=T.SRGBColorSpace
 return _bannerTex
}

function getPlaqueTex(){
 if(_plaqueTex)return _plaqueTex
 const W=512,H=256
 const c=document.createElement('canvas');c.width=W;c.height=H
 const g=c.getContext('2d')
 g.fillStyle='#23313d';g.fillRect(0,0,W,H)
 g.strokeStyle='#d8ae50';g.lineWidth=10
 g.strokeRect(12,12,W-24,H-24)
 g.strokeStyle='#9b7932';g.lineWidth=3
 g.strokeRect(26,26,W-52,H-52)
 g.textAlign='center'
 g.fillStyle='#f0d07a'
 g.font='bold 28px Georgia, serif'
 g.fillText('EXHIBITION MONUMENT',W/2,72)
 g.fillStyle='#f2ead8'
 g.font='bold 24px Georgia, serif'
 g.fillText('VERNER THREE-TON CHEDDAR',W/2,116)
 g.fillStyle='#d8ae50'
 g.font='bold 22px Georgia, serif'
 g.fillText('UNMOVED SINCE 1898',W/2,160)
 g.fillStyle='#d5dde3'
 g.font='italic 19px Georgia, serif'
 g.fillText('Still Four Feet Wider Than Any Door',W/2,202)
 _plaqueTex=new T.CanvasTexture(c)
 _plaqueTex.colorSpace=T.SRGBColorSpace
 return _plaqueTex
}

function getDoorBoardTex(){
 if(_doorBoardTex)return _doorBoardTex
 const W=512,H=128
 const c=document.createElement('canvas');c.width=W;c.height=H
 const g=c.getContext('2d')
 g.fillStyle='#2f3337';g.fillRect(0,0,W,H)
 g.strokeStyle='#d8ceb8';g.lineWidth=6
 g.strokeRect(10,10,W-20,H-20)
 g.textAlign='center'
 g.fillStyle='#efe6d2'
 g.font='bold 27px Georgia, serif'
 g.fillText('SAWN TO 11 FT · STILL SHORT',W/2,58)
 g.fillStyle='#e2b458'
 g.font='bold 20px Georgia, serif'
 g.fillText('CHEESE MEASURES 15 FT ACROSS',W/2,96)
 _doorBoardTex=new T.CanvasTexture(c)
 _doorBoardTex.colorSpace=T.SRGBColorSpace
 return _doorBoardTex
}

function getRampSignTex(){
 if(_rampSignTex)return _rampSignTex
 const W=384,H=128
 const c=document.createElement('canvas');c.width=W;c.height=H
 const g=c.getContext('2d')
 g.fillStyle='#ece3ce';g.fillRect(0,0,W,H)
 g.strokeStyle='#5a4532';g.lineWidth=6
 g.strokeRect(8,8,W-16,H-16)
 g.textAlign='center'
 g.fillStyle='#342820'
 g.font='bold 26px Georgia, serif'
 g.fillText('FLATCAR SKID-RAMP',W/2,54)
 g.fillStyle='#8c2e22'
 g.font='bold 24px Georgia, serif'
 g.fillText('PLAN #2 · CANCELLED',W/2,94)
 _rampSignTex=new T.CanvasTexture(c)
 _rampSignTex.colorSpace=T.SRGBColorSpace
 return _rampSignTex
}

function getTapeTex(){
 if(_tapeTex)return _tapeTex
 const W=512,H=64
 const c=document.createElement('canvas');c.width=W;c.height=H
 const g=c.getContext('2d')
 g.fillStyle='#e6c862';g.fillRect(0,0,W,H)
 g.fillStyle='#24201a'
 for(let x=0;x<W;x+=16){
  const big=(x%64===0)
  g.fillRect(x,0,2.5,big?32:18)
  g.fillRect(x,H-(big?20:10),2.5,big?20:10)
 }
 g.font='bold 22px monospace';g.textAlign='center'
 for(let i=0;i<8;i++)g.fillText(`${i*2} FT`,32+i*64,44)
 _tapeTex=new T.CanvasTexture(c)
 _tapeTex.wrapS=_tapeTex.wrapT=T.RepeatWrapping
 _tapeTex.repeat.set(2,1)
 _tapeTex.colorSpace=T.SRGBColorSpace
 return _tapeTex
}

function chainTurn(kit,fn){
 const prev=kit.turn
 kit.turn=ctx=>{
  if(prev)prev(ctx)
  fn(ctx)
 }
}

// Helper to build a single golden-wax cheese cylinder with an optional pie-slice wedge cutout
// facing NORTH-EAST (toward Highway 17 & the main yard!) showing crisp pale crumbly curds inside!
function buildCheeseWheel({waxMat,curdMat,timberMat,metalMat,cutRad=0,disposables}){
 const grp=new T.Group()
 const R=2.30,H=2.10,halfH=H*.5
 // Center missing wedge at theta = PI - 0.50 (points north-east toward Highway 17 and the main yard camera!)
 const cutCenter=PI-.50
 const thetaLen=PI*2-cutRad
 const thetaStart=cutCenter+cutRad*.5

 // Outer wax shell + top & bottom waxed rinds
 const bodyGeo=new T.CylinderGeometry(R,R,H,36,1,false,thetaStart,thetaLen)
 const bodyM=new T.Mesh(bodyGeo,waxMat)
 bodyM.castShadow=bodyM.receiveShadow=true
 grp.add(bodyM)
 disposables.push(bodyGeo)

 // Build exact geometric radial cut-face quads directly from center axis (0, ±halfH, 0) to rim (R*sin(a), ±halfH, R*cos(a))
 // so they fit 100% flush inside the missing V-wedge with zero overhang!
 if(cutRad>.02){
  const pos=[],uv=[],idx=[]
  const addCutFace=(ang,flip)=>{
   const b=pos.length/3
   const rx=sin(ang)*R,rz=cos(ang)*R
   // 4 vertices: core-bot, rim-bot, rim-top, core-top (u=0 core, u=1 outer wax rim!)
   pos.push(
    0,-halfH,0,
    rx,-halfH,rz,
    rx, halfH,rz,
    0, halfH,0
   )
   uv.push(0,0, 1,0, 1,1, 0,1)
   if(flip)idx.push(b,b+2,b+1, b,b+3,b+2)
   else idx.push(b,b+1,b+2, b,b+2,b+3)
  }
  // Cut face at thetaStart faces backward into the empty wedge; cut face at thetaStart+thetaLen faces forward into it
  addCutFace(thetaStart,true)
  addCutFace(thetaStart+thetaLen,false)
  const cutGeo=new T.BufferGeometry()
  cutGeo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  cutGeo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  cutGeo.setIndex(idx)
  cutGeo.computeVertexNormals()
  const cutM=new T.Mesh(cutGeo,curdMat)
  cutM.castShadow=false;cutM.receiveShadow=true
  grp.add(cutM)
  disposables.push(cutGeo)
  // Real 3D crumbly yellow-ivory cheddar fragments & crumbs breaking along both cut edges & lower lip
  const crumbParts=[]
  for(const [ang,sideSign] of [[thetaStart,-1],[thetaStart+thetaLen,1]]){
   for(let c=0;c<18;c++){
    const f=.16+hash2(c,ang*13)*.78
    const cy=(c<11)?(-halfH+.05+hash2(c,71)*.26):(-halfH+.25+hash2(c,73)*(H-.48))
    const cr=.026+hash2(c,79)*.044
    const nx=cos(ang)*sideSign*.028,nz=-sin(ang)*sideSign*.028
    const cx=sin(ang)*R*f+nx,cz=cos(ang)*R*f+nz
    const cg=new T.DodecahedronGeometry(cr,0)
    cg.rotateX(hash2(c,83)*3.1);cg.rotateY(hash2(c,89)*3.1)
    cg.scale(1.15,.82,1.0);cg.translate(cx,cy,cz)
    addPart(crumbParts,cg,c%2?0xfae494:0xf2cf68)
   }
  }
  const crumbGeo=mergeParts(crumbParts)
  const crumbMat=new T.MeshStandardMaterial({vertexColors:true,roughness:.88,metalness:.01,emissive:0x3d2a08,emissiveIntensity:.08,name:'verner-cut-crumbs'})
  const crumbM=new T.Mesh(crumbGeo,crumbMat)
  grp.add(crumbM)
  disposables.push(crumbGeo,crumbMat)
 }

 // 3 steam-bent white-oak reinforcement hoops + iron turnbuckle lugs wrapping the uncut arc
 const hoopWood=[],hoopIron=[]
 for(const hy of [-.68,0,.68]){
  const segs=28
  for(let i=0;i<segs;i++){
   const t0=thetaStart+(i/segs)*thetaLen
   const t1=thetaStart+((i+1)/segs)*thetaLen
   const p0=[sin(t0)*(R+.04),hy,cos(t0)*(R+.04)]
   const p1=[sin(t1)*(R+.04),hy,cos(t1)*(R+.04)]
   const b=beamGeo(p0,p1,.065,.065,5)
   if(b)addPart(hoopWood,b,0x9e7d52)
  }
  for(const aLug of [thetaStart+.10,thetaStart+thetaLen-.10,thetaStart+thetaLen*.5]){
   const lug=new T.BoxGeometry(.18,.12,.14)
   lug.rotateY(aLug)
   lug.translate(sin(aLug)*(R+.08),hy,cos(aLug)*(R+.08))
   addPart(hoopIron,lug,0x33383f)
  }
 }
 // Top oak lifting cradle cross-beams & central iron lifting eye
 for(const rot of [0,PI/2]){
  const cr=new T.BoxGeometry(R*1.85,.14,.22)
  cr.rotateY(rot);cr.translate(0,halfH+.07,0)
  addPart(hoopWood,cr,0x785a3a)
 }
 const eye=new T.TorusGeometry(.22,.045,8,16)
 eye.translate(0,halfH+.24,0)
 addPart(hoopIron,eye,0x2e3339)

 const hwGeo=mergeParts(hoopWood),hiGeo=mergeParts(hoopIron)
 disposables.push(hwGeo,hiGeo)
 const hwM=new T.Mesh(hwGeo,timberMat),hiM=new T.Mesh(hiGeo,metalMat)
 hwM.castShadow=hwM.receiveShadow=hiM.castShadow=true
 grp.add(hwM,hiM)
 return grp
}

// 1. 14.2 m Cheese-Hoist Gallows, Hanging 3-Ton Cheddar (with 3-visit evolution + rain hat),
//    Buckled Dray Wagon underneath, Snapped Hoist Rope, and Twin Turning Oak Capstans
export function vernerCheeseGallows(kit,pr){
 _vernerArrivals++
 const baseY=kit.ground?kit.ground(pr.x,pr.z):0
 const host=new T.Group()
 host.name='Verner Three-Ton Cheese Gallows'
 host.position.set(pr.x,baseY,pr.z)
 host.rotation.y=pr.a||0
 kit.root.add(host)

 const disposables=[]
 const timberMat=sharedTimberMaterial({roughness:.84,name:'verner-gallows-timber'})
 const paintMat=sharedPaintedWoodMaterial({roughness:.74,name:'verner-gallows-paint'})
 const metalMat=sharedMetalMaterial({metalness:.72,roughness:.36,name:'verner-gallows-iron'})
 const stoneMat=sharedVernerStone()
 const waxMat=new T.MeshStandardMaterial({map:getWaxTex(),roughness:.44,metalness:.04,name:'verner-cheese-wax'})
 const curdMat=new T.MeshStandardMaterial({map:getCurdTex(),color:0xfff6dc,emissive:0x4a3308,emissiveIntensity:.11,roughness:.86,metalness:.01,side:T.DoubleSide,name:'verner-cheese-curd'})
 const strawMat=new T.MeshStandardMaterial({map:getStrawTex(),roughness:.92,metalness:.01,side:T.DoubleSide,name:'verner-straw-hat'})
 const bannerMat=new T.MeshStandardMaterial({map:getBannerTex(),roughness:.78,metalness:.02,name:'verner-banner'})
 const plaqueMat=new T.MeshStandardMaterial({map:getPlaqueTex(),roughness:.48,metalness:.26,name:'verner-plaque'})
 disposables.push(waxMat,curdMat,strawMat,bannerMat,plaqueMat)

 const wood=[],paint=[],metal=[],stone=[]

 // A. Massive 14.2 m Timber A-Frame Hoist Gallows (4 legs anchored on Shield granite piers)
 const topY=12.4
 const legPairs=[
  [[-4.0,-2.6],[-3.2,-.35]],
  [[-4.0, 2.6],[-3.2, .35]],
  [[ 4.0,-2.6],[ 3.2,-.35]],
  [[ 4.0, 2.6],[ 3.2, .35]]
 ]
 for(const [[bx,bz],[tx,tz]] of legPairs){
  const pier=new T.BoxGeometry(.96,1.10,.96)
  pier.translate(bx,.15,bz)
  addPart(stone,pier,0xc8c3bc)
  const leg=beamGeo([bx,.45,bz],[tx,topY,tz],.20,.16,6)
  if(leg)addPart(wood,leg,0x674e36)
  const shoe=new T.BoxGeometry(.46,.32,.46)
  shoe.translate(bx,.66,bz)
  addPart(metal,shoe,0x2f343a)
 }
 for(const sx of [-1,1]){
  for(const cy of [4.4,8.4,12.1]){
   const u=cy/topY
   const lx=sx*(4.0*(1-u)+3.2*u),lz=2.6*(1-u)+.35*u
   const girt=new T.BoxGeometry(.28,.26,lz*2+.55)
   girt.translate(lx,cy,0)
   addPart(wood,girt,0x5a432e)
  }
  for(const [y0,y1] of [[.8,4.4],[4.4,8.4],[8.4,12.1]]){
   const u0=y0/topY,u1=y1/topY
   const x0=sx*(4.0*(1-u0)+3.2*u0),z0=2.6*(1-u0)+.35*u0
   const x1=sx*(4.0*(1-u1)+3.2*u1),z1=2.6*(1-u1)+.35*u1
   const d1=beamGeo([x0,y0,-z0],[x1,y1,z1],.09,.09,5)
   const d2=beamGeo([x0,y0,z0],[x1,y1,-z1],.09,.09,5)
   if(d1)addPart(wood,d1,0x523d2a)
   if(d2)addPart(wood,d2,0x523d2a)
  }
 }
 for(const cz of [-.38,.38]){
  const cap=new T.BoxGeometry(7.8,.42,.26)
  cap.translate(0,topY+.18,cz)
  addPart(wood,cap,0x5a432e)
 }
 for(const sx of [-1,1]){
  const kb=beamGeo([sx*3.45,9.6,0],[sx*1.65,topY+.05,0],.12,.12,5)
  if(kb)addPart(wood,kb,0x5e4630)
 }
 for(const side of [-1,1]){
  const slope=new T.BoxGeometry(8.4,.14,1.65)
  slope.rotateX(side*.56)
  slope.translate(0,topY+1.05,side*.66)
  addPart(paint,slope,0x495b68)
 }
 const ridgePole=new T.BoxGeometry(8.5,.18,.18)
 ridgePole.translate(0,topY+1.52,0)
 addPart(paint,ridgePole,0xefeae0)
 const finial=new T.CylinderGeometry(.03,.06,.95,8)
 finial.translate(0,topY+2.00,0)
 addPart(metal,finial,0x2e3339)

 // Overhead exhibition banner sized neatly inside the A-frame legs (5.15 m wide -> zero leg clipping!)
 const banBack=new T.BoxGeometry(5.15,1.08,.10)
 banBack.translate(0,10.75,0)
 addPart(paint,banBack,0x3f5668)
 const banGeo=new T.PlaneGeometry(4.96,1.00)
 const banN=new T.Mesh(banGeo,bannerMat);banN.position.set(0,10.75,-.06);banN.rotation.y=PI
 const banS=new T.Mesh(banGeo,bannerMat);banS.position.set(0,10.75, .06)
 host.add(banN,banS)
 disposables.push(banGeo)

 // B. Tilted Balance-Scale Beam + Stone Counterweight Crib + Suspended 3-Ton Cheddar
 const scalePivot=new T.Group()
 scalePivot.position.set(0,topY-.55,0)
 host.add(scalePivot)
 const sbWood=[],sbIron=[],sbStone=[]
 const mainBeam=new T.BoxGeometry(10.8,.32,.26)
 mainBeam.translate(1.4,0,0)
 addPart(sbWood,mainBeam,0x5f4631)
 const pivotPin=new T.CylinderGeometry(.14,.14,.85,12)
 pivotPin.rotateX(PI/2)
 addPart(sbIron,pivotPin,0x2c3137)
 for(const cz of [-.65,.65]){
  const ch=beamGeo([6.4,-.15,0],[6.4,-5.4,cz],.032,.032,6)
  if(ch)addPart(sbIron,ch,0x3b4149)
 }
 const crib=new T.BoxGeometry(1.75,1.35,1.65)
 crib.translate(6.4,-6.1,0)
 addPart(sbWood,crib,0x6e543b)
 for(const sy of [-6.55,-5.65]){
  const band=new T.BoxGeometry(1.82,.10,1.72)
  band.translate(6.4,sy,0)
  addPart(sbIron,band,0x2f343a)
 }
 for(let i=0;i<7;i++){
  const ang=i*2.2,rr=.35*(i%2+.4)
  const bld=new T.DodecahedronGeometry(.34+(i%3)*.06,0)
  bld.scale(1.1,.75,1.0)
  bld.translate(6.4+cos(ang)*rr,-5.30+(i%2)*.14,sin(ang)*rr)
  addPart(sbStone,bld,0xbeb9b2)
 }
 const sbwGeo=mergeParts(sbWood),sbiGeo=mergeParts(sbIron),sbsGeo=mergeParts(sbStone)
 disposables.push(sbwGeo,sbiGeo,sbsGeo)
 const sbwM=new T.Mesh(sbwGeo,timberMat),sbiM=new T.Mesh(sbiGeo,metalMat),sbsM=new T.Mesh(sbsGeo,stoneMat)
 sbwM.castShadow=sbiM.castShadow=sbsM.castShadow=true
 scalePivot.add(sbwM,sbiM,sbsM)

 // Cheese suspension group hanging from x = 0 under the gallows
 const cheeseRig=new T.Group()
 cheeseRig.position.set(0,3.05,0)
 host.add(cheeseRig)
 const slIron=[]
 const mainChain=beamGeo([0,1.30,0],[0,topY-3.55,0],.058,.058,8)
 if(mainChain)addPart(slIron,mainChain,0x353b42)
 const hook=new T.TorusGeometry(.26,.065,8,16)
 hook.translate(0,1.45,0)
 addPart(slIron,hook,0x2d3238)
 for(const [sx,sz] of [[-1.55,0],[1.55,0],[0,-1.55],[0,1.55]]){
  const sling=beamGeo([0,1.48,0],[sx,1.08,sz],.028,.028,6)
  if(sling)addPart(slIron,sling,0x3d444d)
 }
 const slGeo=mergeParts(slIron)
 disposables.push(slGeo)
 const slMesh=new T.Mesh(slGeo,metalMat)
 slMesh.castShadow=true
 cheeseRig.add(slMesh)

 // Three cheese-evolution variants (toggled cleanly by visit stage!)
 const cheeseWhole=buildCheeseWheel({waxMat,curdMat,timberMat,metalMat,cutRad:0,disposables})
 const cheeseSlice1=buildCheeseWheel({waxMat,curdMat,timberMat,metalMat,cutRad:.68,disposables})
 const cheeseSlice2=buildCheeseWheel({waxMat,curdMat,timberMat,metalMat,cutRad:1.18,disposables})
 cheeseSlice1.visible=false
 cheeseSlice2.visible=false
 cheeseRig.add(cheeseWhole,cheeseSlice1,cheeseSlice2)

 // Giant Conical Woven-Straw Rain Hat (appears automatically in rain!)
 const strawHat=new T.Group()
 strawHat.visible=false
 cheeseRig.add(strawHat)
 const hatCone=new T.ConeGeometry(2.92,1.62,28,1,true)
 hatCone.translate(0,1.05+.82,0)
 const hatMesh=new T.Mesh(hatCone,strawMat)
 hatMesh.castShadow=hatMesh.receiveShadow=true
 strawHat.add(hatMesh)
 disposables.push(hatCone)
 const hatRimParts=[],hatRopeParts=[]
 const brim=new T.TorusGeometry(2.90,.095,8,32)
 brim.rotateX(PI/2);brim.translate(0,1.06,0)
 addPart(hatRimParts,brim,0x8e6b36)
 const hatCap=new T.CylinderGeometry(.24,.36,.16,12)
 hatCap.translate(0,2.68,0)
 addPart(hatRimParts,hatCap,0x78562b)
 for(const ang of [0,PI/2,PI,PI*1.5]){
  const tie=beamGeo([cos(ang)*2.75,1.06,sin(ang)*2.75],[cos(ang)*2.34,.68,sin(ang)*2.34],.022,.022,5)
  if(tie)addPart(hatRopeParts,tie,0x9c8256)
 }
 const hrGeo=mergeParts(hatRimParts),hpGeo=mergeParts(hatRopeParts)
 disposables.push(hrGeo,hpGeo)
 strawHat.add(new T.Mesh(hrGeo,timberMat),new T.Mesh(hpGeo,timberMat))

 // Visit 2 Tasting Barrel & Cut Cheddar Wedge (visible Stage >= 2)
 const tastingGroup=new T.Group()
 tastingGroup.visible=false
 host.add(tastingGroup)
 const tbWood=[],tbCurd=[]
 const tBarrel=new T.CylinderGeometry(.42,.40,.92,14)
 tBarrel.translate(2.55,.46,-3.10)
 addPart(tbWood,tBarrel,0x76583b)
 const board=new T.BoxGeometry(.76,.06,.56)
 board.translate(2.55,.95,-3.10)
 addPart(tbWood,board,0x9c7d56)
 const wedge=new T.CylinderGeometry(.26,.26,.18,6,1,false,0,1.1)
 wedge.translate(2.55,1.07,-3.10)
 addPart(tbCurd,wedge,0xf2dc82)
 const tbwGeo=mergeParts(tbWood),tbcGeo=mergeParts(tbCurd)
 disposables.push(tbwGeo,tbcGeo)
 tastingGroup.add(new T.Mesh(tbwGeo,timberMat),new T.Mesh(tbcGeo,curdMat))

 // Visit 3 Bolted Exhibition Plaque & Wide-Set Stanchion Posts (visible Stage >= 3)
 const plaqueGroup=new T.Group()
 plaqueGroup.visible=false
 host.add(plaqueGroup)
 const pqWood=[],pqMetal=[]
 for(const px of [-1.06,1.06]){
  const post=new T.BoxGeometry(.13,2.15,.13)
  post.translate(px,1.07,-3.85)
  addPart(pqWood,post,0x3f5668)
 }
 const backing=new T.BoxGeometry(2.02,1.04,.10)
 backing.translate(0,1.65,-3.85)
 addPart(pqMetal,backing,0x2b3640)
 const pqwGeo=mergeParts(pqWood),pqmGeo=mergeParts(pqMetal)
 const pqFaceGeo=new T.PlaneGeometry(1.92,.94)
 disposables.push(pqwGeo,pqmGeo,pqFaceGeo)
 const pqFace=new T.Mesh(pqFaceGeo,plaqueMat)
 pqFace.position.set(0,1.65,-3.91);pqFace.rotation.y=PI
 plaqueGroup.add(new T.Mesh(pqwGeo,paintMat),new T.Mesh(pqmGeo,metalMat),pqFace)

 // C. Bent / Sagging Dray Wagon RIGHT UNDERNEATH the Cheese (buckled bed + splayed wheels!)
 for(const side of [-1,1]){
  const halfBed=new T.BoxGeometry(2.55,.16,2.18)
  halfBed.rotateZ(side*.13)
  halfBed.translate(side*1.20,.78,0)
  addPart(wood,halfBed,0x6e5338)
  const rail=new T.BoxGeometry(2.55,.20,.10)
  rail.rotateZ(side*.13)
  rail.translate(side*1.20,.96,1.04)
  addPart(paint,rail,0x586e7d)
  const rail2=new T.BoxGeometry(2.55,.20,.10)
  rail2.rotateZ(side*.13)
  rail2.translate(side*1.20,.96,-1.04)
  addPart(paint,rail2,0x586e7d)
 }
 for(const cz of [-.55,.55]){
  const block=new T.BoxGeometry(.95,.46,.32)
  block.translate(0,.23,cz)
  addPart(wood,block,0x856644)
 }
 // 4 spoked iron-tired wheels, rear pair splayed awkwardly outward under the 3-ton load!
 for(const [wx,wz,splay] of [[-1.75,-1.22,-.26],[-1.75,1.22,.26],[1.75,-1.18,-.08],[1.75,1.18,.08]]){
  const rim=new T.TorusGeometry(.56,.055,8,18)
  rim.rotateX(splay);rim.translate(wx,.56,wz)
  addPart(metal,rim,0x343940)
  const felloes=new T.TorusGeometry(.51,.045,7,18)
  felloes.rotateX(splay);felloes.translate(wx,.56,wz)
  addPart(wood,felloes,0x7d5e3e)
  const hub=new T.CylinderGeometry(.11,.11,.24,10)
  hub.rotateX(PI/2+splay);hub.translate(wx,.56,wz)
  addPart(wood,hub,0x5e452e)
  for(let k=0;k<8;k++){
   const sa=k*(PI/4)
   const sp=new T.CylinderGeometry(.024,.028,.98,5)
   sp.rotateZ(sa);sp.rotateX(splay);sp.translate(wx,.56,wz)
   addPart(wood,sp,0x7a5c3c)
  }
 }
 for(const sz of [-.48,.48]){
  const shaft=beamGeo([2.35,.88,sz],[4.25,1.45,sz*.82],.045,.038,5)
  if(shaft)addPart(wood,shaft,0x72563a)
 }

 // D. Snapped Hemp Hoist Rope (broken upper end dangling + clean coil on open gravel clear of granite pier!)
 const ropeUpper=beamGeo([-2.95,11.6,-1.15],[-3.15,6.8,-1.55],.042,.038,6)
 if(ropeUpper)addPart(wood,ropeUpper,0xb39a68)
 for(let i=0;i<5;i++){
  const a=i*(2*PI/5)
  const fr=beamGeo([-3.15,6.8,-1.55],[-3.15+cos(a)*.26,6.32,-1.55+sin(a)*.26],.014,.008,4)
  if(fr)addPart(wood,fr,0xc4ab76)
 }
 // Heavy snapped lower rope coil resting cleanly on open gravel at (-2.5, -3.9)
 for(let c=0;c<4;c++){
  const coil=new T.TorusGeometry(.48+c*.09,.046,6,18)
  coil.rotateX(PI/2);coil.translate(-2.5,.05+c*.065,-3.9)
  addPart(wood,coil,0xae9462)
 }
 const looseEnd=beamGeo([-1.95,.08,-3.85],[-.75,.06,-3.1],.038,.030,5)
 if(looseEnd)addPart(wood,looseEnd,0xb89f6e)

 // E. Twin Turning Oak Capstan Winches (west & east beside the gallows)
 const capstans=[]
 for(const cx of [-5.2,5.2]){
  const cBase=new T.CylinderGeometry(.56,.68,.26,12)
  cBase.translate(cx,.13,2.5)
  addPart(stone,cBase,0xbab5ad)
  const capGrp=new T.Group()
  capGrp.position.set(cx,.26,2.5)
  host.add(capGrp)
  const cw=[],ci=[]
  const drum=new T.CylinderGeometry(.28,.34,.96,12)
  drum.translate(0,.48,0)
  addPart(cw,drum,0x74583b)
  const capHead=new T.CylinderGeometry(.42,.40,.22,12)
  capHead.translate(0,1.04,0)
  addPart(ci,capHead,0x33383f)
  for(let b=0;b<4;b++){
   const ba=b*(PI/2)
   const bar=new T.CylinderGeometry(.038,.042,1.65,6)
   bar.rotateZ(PI/2);bar.rotateY(ba);bar.translate(cos(ba)*.85,1.04,-sin(ba)*.85)
   addPart(cw,bar,0x9e7d52)
  }
  const cwGeo=mergeParts(cw),ciGeo=mergeParts(ci)
  disposables.push(cwGeo,ciGeo)
  const cwM=new T.Mesh(cwGeo,timberMat),ciM=new T.Mesh(ciGeo,metalMat)
  cwM.castShadow=ciM.castShadow=true
  capGrp.add(cwM,ciM)
  capstans.push(capGrp)
 }

 const woodGeo=mergeParts(wood),paintGeo=mergeParts(paint),metalGeo=mergeParts(metal),stoneGeo=mergeParts(stone)
 disposables.push(woodGeo,paintGeo,metalGeo,stoneGeo)
 const wM=new T.Mesh(woodGeo,timberMat),pM=new T.Mesh(paintGeo,paintMat),mM=new T.Mesh(metalGeo,metalMat),sM=new T.Mesh(stoneGeo,stoneMat)
 wM.castShadow=wM.receiveShadow=pM.castShadow=pM.receiveShadow=mM.castShadow=sM.receiveShadow=true
 host.add(wM,pM,mM,sM)

 onKitClose(kit,()=>{
  host.removeFromParent()
  for(const d of disposables)d.dispose()
 })

 let capAngle=0,lastCrank=0,targetCap=0
 chainTurn(kit,({g,state})=>{
  const t=g?.w?.time||0
  const sState=state?.state||{}
  const done=g?.p?.jobs?.done||{}
  const explicitStage=Number(sState['verner-siding.cheese-stage']||0)
  const doneCount=(done['verner-siding.doorway-wager']?1:0)+(done['verner-siding.hoist-balance']?1:0)+(done['verner-siding.exhibition-plaque']?1:0)
  const stage=explicitStage||(doneCount>=2||_vernerArrivals>=3?3:doneCount>=1||_vernerArrivals>=2?2:1)
  cheeseWhole.visible=(stage<=1)
  cheeseSlice1.visible=(stage===2)
  cheeseSlice2.visible=(stage>=3)
  tastingGroup.visible=(stage>=2)
  plaqueGroup.visible=(stage>=3)

  const wx=kit.site?.x??-13500,wz=kit.site?.z??-17630
  const w=weatherAt(t,wx,wz)
  strawHat.visible=(w.rain>.22)||!!sState['verner-siding.rain-hat']

  const cranks=Number(sState['verner-siding.hoist-cranked']||0)
  if(cranks!==lastCrank){lastCrank=cranks;targetCap+=PI}
  capAngle+=(targetCap-capAngle)*.05
  for(const cap of capstans)cap.rotation.y=capAngle
  const crankRock=sin(capAngle)*.045
  scalePivot.rotation.z=-.055+crankRock+.012*sin(t*.7)
  cheeseRig.position.y=3.05+crankRock*1.4+.025*sin(t*.9)
  cheeseRig.rotation.y=.03*sin(t*.42)
 })
}

// 2. Marks of Failed Plans:
//    - Sawn-out creamery doorway still 4 feet too narrow (with fresh sawdust, crosscut saw & chalk board)
//    - 10.5 m timber skid-ramp leading nowhere into the open SE hayfield (double-sided sign!)
//    - Measuring-tape & 4-foot brass calliper sawhorse right beside the hanging cheddar
export function vernerFailedPlans(kit,pr){
 const gnd=(x,z)=>kit.ground?kit.ground(x,z):0
 const host=new T.Group()
 host.name='Verner Failed Cheese-Moving Plans'
 host.position.set(0,0,0)
 kit.root.add(host)

 const disposables=[]
 const timberMat=sharedTimberMaterial({roughness:.85,name:'verner-failed-timber'})
 const paintMat=sharedPaintedWoodMaterial({roughness:.76,name:'verner-failed-paint'})
 const metalMat=sharedMetalMaterial({metalness:.70,roughness:.36,name:'verner-failed-iron'})
 const doorBoardMat=new T.MeshStandardMaterial({map:getDoorBoardTex(),roughness:.72,name:'verner-door-board'})
 const rampSignMat=new T.MeshStandardMaterial({map:getRampSignTex(),roughness:.78,name:'verner-ramp-sign'})
 const tapeMat=new T.MeshStandardMaterial({map:getTapeTex(),roughness:.80,name:'verner-tape'})
 disposables.push(doorBoardMat,rampSignMat,tapeMat)

 const wood=[],paint=[],metal=[]

 // A. Sawn-Out Creamery Doorway Collar framing the real walk-in east door of Great Creamery (x = -11.24, z = 1.5, facing +X)
 //    Framed cleanly BELOW the Creamery nameplate so neither sign clips!
 const dx=-11.24,dz=1.5,dy=gnd(dx,dz)
 for(const sz of [-1.96,1.96]){
  const jamb=new T.BoxGeometry(.26,2.85,.22)
  jamb.translate(dx+.05,dy+1.42,dz+sz)
  addPart(wood,jamb,0xd9bc86)
  // Jagged saw-kerf notch stubs at upper doorway corners
  const kerf=new T.BoxGeometry(.28,.32,.34)
  kerf.rotateX(sz>0?.22:-.22)
  kerf.translate(dx+.07,dy+2.72,dz+sz*.90)
  addPart(wood,kerf,0xe6cc98)
 }
 // Bright pale sawdust mounds spilled to either side of the walk-in sill
 for(const [oz,r,h] of [[-1.92,.52,.28],[-1.42,.36,.18],[1.42,.38,.20],[1.95,.54,.30]]){
  const sd=new T.ConeGeometry(r,h,8)
  sd.translate(dx+.42,dy+h*.42,dz+oz)
  addPart(wood,sd,0xebd29a)
 }
 // Discarded two-man crosscut saw leaning against south jamb
 const sawBlade=new T.BoxGeometry(.02,1.75,.14)
 sawBlade.rotateZ(.24);sawBlade.rotateY(.32)
 sawBlade.translate(dx+.55,dy+.88,dz+2.10)
 addPart(metal,sawBlade,0x858d96)
 for(const sy of [.15,1.65]){
  const hdl=new T.CylinderGeometry(.024,.024,.28,6)
  hdl.rotateZ(PI/2);hdl.translate(dx+.34+sy*.24,dy+sy,dz+2.10)
  addPart(wood,hdl,0x7c5534)
 }
 // Chalk-marked sign tacked cleanly above the Creamery nameplate ("SAWN TO 11 FT · STILL SHORT")
 const dbBack=new T.BoxGeometry(.08,.76,2.95)
 dbBack.translate(dx+.16,dy+3.95,dz)
 addPart(paint,dbBack,0x2b2f34)
 const dbGeo=new T.PlaneGeometry(2.84,.68)
 const dbMesh=new T.Mesh(dbGeo,doorBoardMat)
 dbMesh.position.set(dx+.21,dy+3.95,dz);dbMesh.rotation.y=PI/2
 host.add(dbMesh)
 disposables.push(dbGeo)

 // B. 10.5 m Timber Skid-Ramp Leading Nowhere (SE edge at x = +12.5, z = +13.5, pointing SE into the open hayfield!)
 const rx=12.5,rz=13.5,rAng=.62
 const rDirX=cos(rAng),rDirZ=sin(rAng)
 const rNx=-rDirZ,rNz=rDirX
 const rLen=10.5,rSteps=16
 for(let i=0;i<=rSteps;i++){
  const u=i/rSteps
  const dist=u*rLen
  const px=rx+rDirX*dist,pz=rz+rDirZ*dist
  const gy=gnd(px,pz)
  const deckY=gnd(rx,rz)+.14+u*1.72
  const plank=new T.BoxGeometry(.58,.11,3.35)
  plank.rotateY(-rAng)
  plank.translate(px,deckY,pz)
  addPart(wood,plank,i%2?0x7d6143:0x6d5338)
  if(i>0&&i%4===0){
   const bH=max(.35,deckY-gy+.25)
   for(const s of [-1.35,0,1.35]){
    const post=new T.BoxGeometry(.22,bH,.22)
    post.translate(px+rNx*s,deckY-bH*.5,pz+rNz*s)
    addPart(wood,post,0x58422d)
   }
   const cap=new T.BoxGeometry(.24,.20,3.25)
   cap.rotateY(-rAng);cap.translate(px,deckY-.14,pz)
   addPart(wood,cap,0x5f4832)
  }
 }
 for(const s of [-.88,.88]){
  const x0=rx+rNx*s,z0=rz+rNz*s,y0=gnd(rx,rz)+.24
  const x1=rx+rDirX*rLen+rNx*s,z1=rz+rDirZ*rLen+rNz*s,y1=gnd(rx,rz)+1.96
  const rail=beamGeo([x0,y0,z0],[x1,y1,z1],.10,.10,6)
  if(rail)addPart(wood,rail,0x91734d)
 }
 const ex=rx+rDirX*(rLen-.25),ez=rz+rDirZ*(rLen-.25),ey=gnd(rx,rz)+1.90
 const chock=new T.BoxGeometry(.28,.22,2.65)
 chock.rotateY(-rAng);chock.translate(ex,ey,ez)
 addPart(paint,chock,0x8e3b2c)
 // Double-sided "FLATCAR SKID-RAMP · PLAN #2 · CANCELLED" signpost facing straight toward the yard!
 const sx=rx+rDirX*1.6+rNx*2.5,sz=rz+rDirZ*1.6+rNz*2.5,sy=gnd(sx,sz)
 const sPost=new T.BoxGeometry(.12,1.72,.12)
 sPost.translate(sx,sy+.86,sz)
 addPart(wood,sPost,0x5d4630)
 const signRot=-rAng+PI/2
 const sBack=new T.BoxGeometry(1.52,.56,.08)
 sBack.rotateY(signRot);sBack.translate(sx,sy+1.52,sz)
 addPart(wood,sBack,0x6a5038)
 const rsGeo=new T.PlaneGeometry(1.44,.48)
 const rsFront=new T.Mesh(rsGeo,rampSignMat)
 rsFront.position.set(sx-rDirX*.05,sy+1.52,sz-rDirZ*.05);rsFront.rotation.y=signRot+PI
 const rsBack=new T.Mesh(rsGeo,rampSignMat)
 rsBack.position.set(sx+rDirX*.05,sy+1.52,sz+rDirZ*.05);rsBack.rotation.y=signRot
 host.add(rsFront,rsBack)
 disposables.push(rsGeo)

 // C. Stretched 4.8 m Surveyor Measuring Tape & Oversized 4-Foot Brass Calliper Sawhorse (x = +3.2, z = -6.2)
 const mx=3.2,mz=-6.2,my=gnd(mx,mz)
 const benchTop=new T.BoxGeometry(1.85,.10,.62)
 benchTop.translate(mx,my+.84,mz)
 addPart(wood,benchTop,0x856645)
 for(const lx of [-.72,.72])for(const lz of [-.22,.22]){
  const leg=new T.BoxGeometry(.09,.84,.09)
  leg.translate(mx+lx,my+.42,mz+lz)
  addPart(wood,leg,0x634b33)
 }
 const calSpine=new T.BoxGeometry(1.35,.06,.07)
 calSpine.translate(mx,my+.92,mz)
 addPart(metal,calSpine,0xcba248)
 for(const cx of [-.58,.46]){
  const jaw=new T.BoxGeometry(.07,.06,.48)
  jaw.translate(mx+cx,my+.92,mz+.22)
  addPart(metal,jaw,0xd8b154)
 }
 for(const tx of [-2.3,2.3]){
  const sy0=gnd(tx,-5.2)
  const stake=new T.CylinderGeometry(.035,.030,.72,6)
  stake.translate(tx,sy0+.34,-5.2)
  addPart(paint,stake,0xa83628)
 }
 const tapeGeo=new T.PlaneGeometry(4.6,.14)
 tapeGeo.rotateX(-PI/2)
 const tapeMesh=new T.Mesh(tapeGeo,tapeMat)
 tapeMesh.position.set(0,gnd(0,-5.2)+.18,-5.2)
 host.add(tapeMesh)
 disposables.push(tapeGeo)

 const woodGeo=mergeParts(wood),paintGeo=mergeParts(paint),metalGeo=mergeParts(metal)
 disposables.push(woodGeo,paintGeo,metalGeo)
 const wM=new T.Mesh(woodGeo,timberMat),pM=new T.Mesh(paintGeo,paintMat),mM=new T.Mesh(metalGeo,metalMat)
 wM.castShadow=wM.receiveShadow=pM.castShadow=pM.receiveShadow=mM.castShadow=mM.receiveShadow=true
 host.add(wM,pM,mM)

 onKitClose(kit,()=>{
  host.removeFromParent()
  for(const d of disposables)d.dispose()
 })
}

// 3. Bustling Dairy Yard: 3 Queueing Milk Carts packed with Tinned Churns, Stacked Milk Cans,
//    Drying Oak Cheese Hoops in the tight Cooperage-Boiler Alley, and the Curd-Stealing Tub Bench
export function vernerYardQueue(kit,pr){
 const gnd=(x,z)=>kit.ground?kit.ground(x,z):0
 const host=new T.Group()
 host.name='Verner Milk Carts & Churns'
 host.position.set(0,0,0)
 kit.root.add(host)

 const disposables=[]
 const timberMat=sharedTimberMaterial({roughness:.84,name:'verner-queue-timber'})
 const paintMat=sharedPaintedWoodMaterial({roughness:.75,name:'verner-queue-paint'})
 const tinMat=sharedMetalMaterial({metalness:.76,roughness:.28,name:'verner-queue-tin'})
 const curdMat=new T.MeshStandardMaterial({map:getCurdTex(),roughness:.86,name:'verner-queue-curd'})
 disposables.push(curdMat)

 const wood=[],paint=[],tin=[],curd=[]

 const addChurn=(x,y,z)=>{
  const body=new T.CylinderGeometry(.17,.18,.48,10)
  body.translate(x,y+.24,z)
  addPart(tin,body,0xc4ccd2)
  const neck=new T.CylinderGeometry(.10,.17,.14,10)
  neck.translate(x,y+.55,z)
  addPart(tin,neck,0xd0d8de)
  const lid=new T.CylinderGeometry(.12,.11,.08,10)
  lid.translate(x,y+.65,z)
  addPart(tin,lid,0xb5bec6)
  for(const hx of [-.18,.18]){
   const hdl=new T.TorusGeometry(.05,.012,5,8)
   hdl.rotateY(PI/2);hdl.translate(x+hx,y+.45,z)
   addPart(tin,hdl,0x8a9299)
  }
 }

 // A. 3 Queueing Farm Milk Carts waiting along the NW yard entry
 const carts=[
  {x:-6.2,z:-15.8,a:.26,col:0x587182},
  {x:-8.0,z:-10.2,a:.14,col:0xa87c3e},
  {x:-9.2,z:-4.8,a:.38,col:0x4b6352}
 ]
 for(const c of carts){
  const cy=gnd(c.x,c.z)
  const mRot=new T.Matrix4().makeRotationY(c.a).setPosition(c.x,cy,c.z)
  const pushW=(g,col)=>{g.applyMatrix4(mRot);addPart(wood,g,col)}
  const pushP=(g,col)=>{g.applyMatrix4(mRot);addPart(paint,g,col)}
  const pushT=(g,col)=>{g.applyMatrix4(mRot);addPart(tin,g,col)}

  const bed=new T.BoxGeometry(1.58,.12,2.45)
  bed.translate(0,.68,0);pushW(bed,0x74583c)
  for(const sx of [-.78,.78]){
   const side=new T.BoxGeometry(.08,.48,2.48)
   side.translate(sx,.96,0);pushP(side,c.col)
   const rim=new T.TorusGeometry(.52,.042,7,16)
   rim.rotateY(PI/2);rim.translate(sx+.12,.52,0);pushT(rim,0x343940)
   const fel=new T.TorusGeometry(.48,.035,6,16)
   fel.rotateY(PI/2);fel.translate(sx+.12,.52,0);pushW(fel,0x7e5f40)
   for(let k=0;k<6;k++){
    const sp=new T.CylinderGeometry(.02,.024,.90,5)
    sp.rotateX(k*(PI/3));sp.translate(sx+.12,.52,0);pushW(sp,0x7a5c3d)
   }
  }
  const front=new T.BoxGeometry(1.60,.48,.08)
  front.translate(0,.96,1.22);pushP(front,c.col)
  for(const sx of [-.42,.42]){
   const sh=beamGeo([sx,.70,1.22],[sx*.82,.62,2.85],.038,.032,5)
   if(sh)pushW(sh,0x6a4f34)
  }
  for(const ux of [-.42,0,.42])for(const uz of [-.72,-.12,.48]){
   if(ux===0&&uz===.48)continue
   const p=new T.Vector3(ux,.74,uz).applyMatrix4(mRot)
   addChurn(p.x,p.y,p.z)
  }
 }

 // B. Clusters of Milk Churns & Drying Oak Cheese Hoops in the tight Cooperage-Boiler Alley (clear of walls & NPCs!)
 const churnClusters=[
  [-10.4,-2.4],[-10.0,-2.0],[-10.6,-1.8],[-9.8,-2.6],
  [6.4,-20.2],[6.9,-20.0],[6.6,-19.6],[7.1,-20.5],
  [14.2,-4.6],[14.7,-4.2],[14.5,-3.8],[15.1,-4.8]
 ]
 for(const [cx,cz] of churnClusters)addChurn(cx,gnd(cx,cz),cz)

 // Drying stacks of steam-bent oak cheese hoops positioned cleanly on open alley gravel
 for(const [hx,hz,cnt] of [[12.8,-1.8,4],[16.6,-5.8,3],[17.8,-4.2,3]]){
  const hy=gnd(hx,hz)
  for(let k=0;k<cnt;k++){
   const hoop=new T.TorusGeometry(.55,.045,7,18)
   hoop.rotateX(PI/2);hoop.translate(hx,hy+.06+k*.11,hz)
   addPart(wood,hoop,k%2?0x9c7b4e:0x886942)
  }
 }

 // C. Curd-Stealing Bench & Open Wooden Curd Tub (x = -4.6, z = +6.0)
 const bx=-4.6,bz=6.0,by=gnd(bx,bz)
 const bTop=new T.BoxGeometry(1.75,.09,.56)
 bTop.rotateY(.22);bTop.translate(bx,by+.52,bz)
 addPart(wood,bTop,0x846646)
 for(const lx of [-.65,.65]){
  const leg=new T.BoxGeometry(.12,.52,.44)
  leg.rotateY(.22);leg.translate(bx+lx,by+.26,bz)
  addPart(wood,leg,0x644c34)
 }
 const tub=new T.CylinderGeometry(.36,.32,.36,14)
 tub.translate(bx-.20,by+.74,bz+.04)
 addPart(wood,tub,0x7d5d3d)
 const fill=new T.CylinderGeometry(.33,.33,.06,12)
 fill.translate(bx-.20,by+.90,bz+.04)
 addPart(curd,fill,0xf4de86)
 for(let i=0;i<6;i++){
  const lump=new T.DodecahedronGeometry(.055+(i%2)*.025,0)
  lump.translate(bx+.24+i*.09,by+.59,bz-.08+(i%3)*.08)
  addPart(curd,lump,0xf6e292)
 }

 const woodGeo=mergeParts(wood),paintGeo=mergeParts(paint),tinGeo=mergeParts(tin),curdGeo=mergeParts(curd)
 disposables.push(woodGeo,paintGeo,tinGeo,curdGeo)
 const wM=new T.Mesh(woodGeo,timberMat),pM=new T.Mesh(paintGeo,paintMat),tM=new T.Mesh(tinGeo,tinMat),cM=new T.Mesh(curdGeo,curdMat)
 wM.castShadow=wM.receiveShadow=pM.castShadow=pM.receiveShadow=tM.castShadow=tM.receiveShadow=cM.castShadow=true
 host.add(wM,pM,tM,cM)

 onKitClose(kit,()=>{
  host.removeFromParent()
  for(const d of disposables)d.dispose()
 })
}


// 4. Inside The Great Verner Creamery & Vat Hall (w = 15.6, d = 10.4, floor y = +0.08, door at +z):
//    Four steam-jacketed copper & wood-staved curd vats, two long slatted curd-draining tables piled
//    with fresh pale curds, four cast-iron & oak gang screw cheese presses, rear & loft curing shelves
//    full of waxed 40-lb cheddar rounds, overhead copper steam piping, dairy wall wainscot & timber
//    framing bays, slate daily vat tally board, and animated rising vat steam plumes.
export function vernerVatHall(kit,pr){
 const bldg=kit.site?.settle?.buildings?.find(b=>b.id==='creamery')
 const baseY=(bldg?._y??(kit.ground?kit.ground(pr.x,pr.z):0))+.08
 const host=new T.Group()
 host.name='Verner Creamery Vat Hall Interior'
 host.position.set(pr.x,baseY,pr.z)
 host.rotation.y=pr.a||0
 kit.root.add(host)

 const disposables=[]
 const timberMat=sharedTimberMaterial({roughness:.84,name:'verner-vat-timber'})
 const paintMat=sharedPaintedWoodMaterial({roughness:.78,name:'verner-vat-paint'})
 const metalMat=sharedMetalMaterial({metalness:.76,roughness:.30,name:'verner-vat-metal'})
 const copperMat=sharedMetalMaterial({metalness:.86,roughness:.24,name:'verner-vat-copper'})
 const curdMat=new T.MeshStandardMaterial({color:0xf7efd2,roughness:.88,metalness:.01,name:'verner-vat-curd'})
 const waxWheelMat=new T.MeshStandardMaterial({map:getWaxTex(),roughness:.44,metalness:.04,name:'verner-vat-wax'})
 const tallyMat=new T.MeshStandardMaterial({map:getTallyBoardTex(),roughness:.72,metalness:.04,name:'verner-vat-tally'})
 const steamMat=new T.MeshBasicMaterial({map:getSteamTex(),transparent:true,depthWrite:false,opacity:.46,side:T.DoubleSide,name:'verner-vat-steam'})
 disposables.push(curdMat,waxWheelMat,tallyMat,steamMat)

 const wood=[],paint=[],metal=[],copper=[],curd=[],wheels=[]
 const addBox=(arr,w,h,d,x,y,z,col,ry=0)=>{
  const g=new T.BoxGeometry(w,h,d)
  if(ry)g.rotateY(ry)
  g.translate(x,y+h*.5,z)
  addPart(arr,g,col)
 }
 const addCyl=(arr,rt,rb,h,x,y,z,col,segs=14,rx=0,rz=0)=>{
  const g=new T.CylinderGeometry(rt,rb,h,segs)
  if(rx)g.rotateX(rx);if(rz)g.rotateZ(rz)
  g.translate(x,y,z)
  addPart(arr,g,col)
 }

 // --- A. Interior Wall Wear, Timber Framing Bays & Weathered Limewashed Dairy Wainscot ---
 // Breaks up the 15.6 m wide horizontal walls cleanly with dark posts, braces, & damp-splashed dado
 const W=15.05,D=9.85,hx=W*.5,hz=D*.5
 // Lower limewashed dado panels along back wall (-z) and side walls (±x), plus darker wet splash base
 for(let i=0;i<5;i++){
  const sx=-hx+1.5+i*3.0,c=i%2?0xdcd4c2:0xd2c9b6
  addBox(paint,2.94,1.18,.07,sx,0,-hz+.08,c)
  addBox(paint,2.94,.26,.08,sx,0,-hz+.09,0xa9a18f) // damp mop-splash base wear
 }
 for(const fx of [-1,1]){
  for(let i=0;i<3;i++){
   const sz=-hz+1.65+i*3.25,c=(i+(fx>0?1:0))%2?0xd8d0be:0xcec5b2
   addBox(paint,.07,1.18,3.18,fx*(hx-.08),0,sz,c)
   addBox(paint,.08,.26,3.18,fx*(hx-.09),0,sz,0xa59d8b)
  }
  // Chair rail cap along side dado
  addBox(wood,.11,.08,D-.1,fx*(hx-.09),1.16,0,0x644a32)
 }
 // Chair rail along rear dado
 addBox(wood,W-.1,.08,.11,0,1.16,-hz+.09,0x644a32)

 // Exposed interior heavy timber wall posts & upper knee-braces every ~3 m
 for(const px of [-hx+.14,-4.4,-1.7,1.7,4.4,hx-.14]){
  addBox(wood,.20,4.30,.20,px,0,-hz+.14,0x4e3927)
  if(abs(px)<hx-.5){
   const br=beamGeo([px,3.25,-hz+.18],[px,4.15,-hz+1.05],.13,.13,6)
   if(br)addPart(wood,br,0x5a422d)
  }
 }
 for(const fx of [-1,1])for(const pz of [-hz+.14,-1.6,1.6,hz-.14]){
  addBox(wood,.20,4.30,.20,fx*(hx-.14),0,pz,0x4e3927)
  if(abs(pz)<hz-.5){
   const br=beamGeo([fx*(hx-.18),3.35,pz],[fx*(hx-1.08),4.22,pz],.13,.13,6)
   if(br)addPart(wood,br,0x5a422d)
  }
 }

 // Slate Batch Tally Board mounted center-back wall (well above stand slot 4)
 const tallyM=new T.Mesh(new T.PlaneGeometry(2.55,1.28),tallyMat)
 tallyM.position.set(0,2.55,-hz+.18)
 host.add(tallyM)
 disposables.push(tallyM.geometry)

 // Wall-hung spare bent white-oak cheese hoops on the left/right timber posts
 for(const [hx2,hz2] of [[-hx+.22,-1.6],[-hx+.22,1.6],[hx-.22,-1.6],[hx-.22,1.6]]){
  const hp=new T.TorusGeometry(.44,.035,7,18)
  hp.rotateY(PI/2);hp.translate(hx2,2.15,hz2)
  addPart(wood,hp,0x987549)
 }

 // --- B. Four Giant Steam-Jacketed Copper & Wood-Staved Curd Vats ---
 const steamSources=[]
 const addVat=(vx,vz,vw,vd,orientZ=false)=>{
  const Lx=orientZ?vd:vw,Lz=orientZ?vw:vd
  // Heavy timber cradle legs & steam box under-pan
  for(const sx of [-Lx*.42,0,Lx*.42])for(const sz of [-Lz*.40,Lz*.40]){
   addBox(wood,.14,.30,.14,vx+sx,0,vz+sz,0x59422e)
  }
  // Staved painted dairy-blue & oak outer steam jacket
  addBox(paint,Lx,.64,Lz,vx,.28,vz,0x5e7584)
  // Vertical oak staves & twin dark iron tension bands around the vat exterior
  for(const hy of [.40,.78]){
   addBox(metal,Lx+.05,.05,Lz+.05,vx,hy,vz,0x2e333a)
  }
  // Gleaming rolled copper top rim & recessed copper liner walls
  addBox(copper,Lx+.08,.07,.11,vx,.90,vz-Lz*.5,0xb86d3b)
  addBox(copper,Lx+.08,.07,.11,vx,.90,vz+Lz*.5,0xb86d3b)
  addBox(copper,.11,.07,Lz+.08,vx-Lx*.5,.90,vz,0xb86d3b)
  addBox(copper,.11,.07,Lz+.08,vx+Lx*.5,.90,vz,0xb86d3b)
  // Warm milky-cream milk & floating curd surface inside vat
  addBox(curd,Lx-.18,.08,Lz-.18,vx,.82,vz,0xf7f0d4)
  // Floating pale golden curd ribbons / islands across the warm milk
  for(let k=0;k<7;k++){
   const fx=vx+(hash2(k,vx*7)-.5)*(Lx-.55),fz=vz+(hash2(k,vz*11)-.5)*(Lz-.55)
   addCyl(curd,.18+hash2(k,19)*.14,.18+hash2(k,19)*.14,.04,fx,.91,fz,k%2?0xfaf4de:0xf1e1a8,8)
  }
  // Brass whey drain spigot & catch-pail at the aisle-facing end
  const spX=orientZ?(vx>0?vx-Lx*.5-.12:vx+Lx*.5+.12):vx
  const spZ=orientZ?vz:vz+Lz*.5+.12
  addCyl(copper,.045,.045,.18,spX,.42,spZ,0xc89a42,8,orientZ?0:PI/2,orientZ?PI/2:0)
  addCyl(metal,.20,.16,.32,spX,.16,spZ,0x9fa8b0,12)
  // Long wooden curd-rake & brass-wire curd-harp resting across the vat rim
  const rk=beamGeo([vx-Lx*.42,.98,vz-Lz*.22],[vx+Lx*.42,.98,vz+Lz*.22],.035,.035,6)
  if(rk)addPart(wood,rk,0xa88656)
  addBox(wood,.08,.04,.46,vx+Lx*.25,.97,vz+.10,0x8b6a42,orientZ?PI/2:0)
  // Vertical copper steam-supply pipe descending from overhead steam header into the vat jacket
  const pipeX=orientZ?vx:vx-Lx*.38,pipeZ=orientZ?vz-Lz*.38:vz
  addCyl(copper,.042,.042,3.15,pipeX,2.45,pipeZ,0xb46838,8)
  addCyl(copper,.085,.085,.05,pipeX,1.55,pipeZ,0xd09b3e,10) // brass steam valve wheel
  steamSources.push([vx,1.02,vz,Lx*.34,Lz*.34])
 }
 // Two central steaming milk vats flanking the entry aisle (leaves x in [-1.15, 1.15] wide open!)
 addVat(-2.40,-.85,2.30,1.46,false)
 addVat( 2.40,-.85,2.30,1.46,false)
 // Two side steaming vats positioned right in front of indoor worker stand slots (±4.98, -2.88)!
 addVat(-6.35,-2.55,2.75,1.38,true)
 addVat( 6.35,-2.55,2.75,1.38,true)

 // Overhead copper steam-header manifold pipe running across the vat hall at y = 3.95 m
 addCyl(copper,.065,.065,13.0,0,3.95,-2.10,0xb46838,10,0,PI/2)
 addCyl(copper,.055,.055,2.20,-2.40,3.95,-1.45,0xb46838,8,PI/2,0)
 addCyl(copper,.055,.055,2.20, 2.40,3.95,-1.45,0xb46838,8,PI/2,0)

 // --- C. Two Long Slatted Oak Curd-Draining & Salting Tables (z = +2.30) ---
 const addCurdTable=(tx,tz)=>{
  for(const lx of [-1.25,0,1.25])for(const lz of [-.46,.46]){
   addBox(wood,.11,.82,.11,tx+lx,0,tz+lz,0x634a34)
  }
  // Slatted oak table bed + raised side rails
  addBox(wood,2.76,.08,1.10,tx,.82,tz,0x91704c)
  addBox(wood,2.78,.14,.07,tx,.86,tz-.54,0x7d5e3d)
  addBox(wood,2.78,.14,.07,tx,.86,tz+.54,0x7d5e3d)
  // Draped pale linen cheesecloth & heaped mounds of fresh pale crumbly curds!
  addBox(paint,2.45,.04,.94,tx,.90,tz,0xf3eee0)
  for(let k=0;k<22;k++){
   const mx=tx-1.05+(k/21)*2.10+(hash2(k,tx+1)-.5)*.14
   const mz=tz+(hash2(k,tx+3)-.5)*.64
   const r=.065+hash2(k,tx+5)*.042
   const lump=new T.DodecahedronGeometry(r,0)
   lump.rotateX(hash2(k,17)*3.1);lump.rotateY(hash2(k,23)*3.1)
   lump.scale(1.15,.72,1.05);lump.translate(mx,.94+r*.55,mz)
   addPart(curd,lump,k%3===0?0xfaf4de:k%3===1?0xf4e8c0:0xede0b4)
  }
  // Wooden curd-scoop / paddle resting diagonally on the drained curds
  const pad=beamGeo([tx-.45,1.04,tz-.22],[tx+.42,1.06,tz+.24],.024,.024,5)
  if(pad)addPart(wood,pad,0xa58354)
  addBox(wood,.22,.03,.15,tx+.46,1.03,tz+.26,0x99774b,.45)
  // Wooden salt tub & gleaming tinned milk churns tucked beside the curd table
  addCyl(wood,.22,.19,.34,tx+(tx<0?-1.1:1.1),1.08,tz-.28,0x856442,12)
  addCyl(paint,.19,.19,.04,tx+(tx<0?-1.1:1.1),1.24,tz-.28,0xf6f5ef,10)
  for(const off of [-.35,.22]){
   const cx=tx+(tx<0?-1.68:1.68),cz=tz+off
   addCyl(metal,.19,.19,.52,cx,.26,cz,0xb2bac2,12)
   addCyl(metal,.11,.18,.14,cx,.59,cz,0xc2cad2,12)
   addCyl(metal,.13,.13,.07,cx,.69,cz,0x9fa8b0,12)
  }
 }
 addCurdTable(-3.15,2.30)
 addCurdTable( 3.15,2.30)

 // --- D. Four Heavy Cast-Iron & Oak Gang Screw Cheese-Presses ---
 const addGangPress=(px,pz,orientZ=false)=>{
  const Lx=orientZ?.86:2.45,Lz=orientZ?2.45:.86
  // Heavy timber press bench frame & cast-iron end uprights
  for(const sx of [-Lx*.44,Lx*.44])for(const sz of [-Lz*.42,Lz*.42]){
   addBox(wood,.14,.84,.14,px+sx,0,pz+sz,0x58402c)
  }
  addBox(wood,Lx,.12,Lz,px,.76,pz,0x7d5e3d)
  // Vertical cast-iron press uprights & top tie-rod
  const u0x=orientZ?px:px-Lx*.45,u0z=orientZ?pz-Lz*.45:pz
  const u1x=orientZ?px:px+Lx*.45,u1z=orientZ?pz+Lz*.45:pz
  addBox(metal,.14,.92,.14,u0x,.82,u0z,0x2f353c)
  addBox(metal,.14,.92,.14,u1x,.82,u1z,0x2f353c)
  const rod=beamGeo([u0x,1.52,u0z],[u1x,1.52,u1z],.055,.055,8)
  if(rod)addPart(metal,rod,0x3c434c)
  // Row of 3 hooped cheddar cheese drums being squeezed tightly inside the gang press!
  for(let k=-1;k<=1;k++){
   const dx=orientZ?px:px+k*.58,dz=orientZ?pz+k*.58:pz
   addCyl(wood,.26,.26,.44,dx,1.14,dz,0x9b794d,14,orientZ?PI/2:0,orientZ?0:PI/2)
   // Twin dark iron hoops around each pressing drum
   for(const hOff of [-.14,.14]){
    addCyl(metal,.275,.275,.04,orientZ?dx:dx+hOff,1.14,orientZ?dz+hOff:dz,0x2b3037,14,orientZ?PI/2:0,orientZ?0:PI/2)
   }
  }
  // Threaded iron press screw & big spoked cast-iron handwheel at the drive end
  const wx=orientZ?px:px+Lx*.56,wz=orientZ?pz+Lz*.56:pz
  addCyl(metal,.045,.045,.62,orientZ?px:px+Lx*.38,1.14,orientZ?pz+Lz*.38:pz,0x555d66,10,orientZ?PI/2:0,orientZ?0:PI/2)
  const wheel=new T.TorusGeometry(.30,.032,7,18)
  if(!orientZ)wheel.rotateY(PI/2)
  wheel.translate(wx,1.14,wz)
  addPart(metal,wheel,0x282d34)
 }
 // Rear-hall presses + side-bay presses (clear of worker slots ±4.98,-2.88 and ±5.03,+0.55!)
 addGangPress(-2.75,-3.65,false)
 addGangPress( 2.75,-3.65,false)
 addGangPress(-6.50, 1.35,true)
 addGangPress( 6.50, 1.35,true)

 // --- E. Tiered Pine Cheese-Curing Racks & Loft Gallery Cheddar Wheels ---
 const addWheel=(wx,wy,wz,r=.24,h=.20)=>{
  const g=new T.CylinderGeometry(r,r,h,16)
  g.translate(wx,wy+h*.5,wz)
  addPart(wheels,g,0xffffff)
 }
 const addCuringRack=(rx,rz,rw)=>{
  for(const fx of [-rw*.48,0,rw*.48])for(const fz of [-.28,.28]){
   addBox(wood,.09,2.85,.09,rx+fx,0,rz+fz,0x664c34)
  }
  for(let lv=0;lv<4;lv++){
   const sy=.42+lv*.68
   addBox(wood,rw,.06,.64,rx,sy,rz,0x8c6d48)
   const cnt=Math.max(3,Math.floor(rw/.56))
   for(let i=0;i<cnt;i++){
    const wx=rx-rw*.40+(i/(cnt-1))*rw*.80
    addWheel(wx,sy+.06,rz,.21,.19)
   }
  }
 }
 addCuringRack(-5.25,-4.52,2.20)
 addCuringRack( 5.25,-4.52,2.20)
 // Stack golden aging cheddar rounds & shipping boxes up along the rear loft gallery (y = 4.22, z = -3.72)!
 for(let i=0;i<14;i++){
  const wx=-5.2+i*.80
  addWheel(wx,4.18,-3.65,.24,.22)
  if(i%2===0)addWheel(wx,4.40,-3.65,.23,.21)
 }

 // Merge static interior batches
 const woodGeo=mergeParts(wood),paintGeo=mergeParts(paint),metalGeo=mergeParts(metal),copperGeo=mergeParts(copper),curdGeo=mergeParts(curd),wheelGeo=mergeParts(wheels)
 disposables.push(woodGeo,paintGeo,metalGeo,copperGeo,curdGeo,wheelGeo)
 const wM=new T.Mesh(woodGeo,timberMat),pM=new T.Mesh(paintGeo,paintMat),mM=new T.Mesh(metalGeo,metalMat),coM=new T.Mesh(copperGeo,copperMat),cuM=new T.Mesh(curdGeo,curdMat),whM=new T.Mesh(wheelGeo,waxWheelMat)
 wM.castShadow=wM.receiveShadow=pM.castShadow=pM.receiveShadow=mM.castShadow=coM.castShadow=cuM.receiveShadow=whM.castShadow=true
 host.add(wM,pM,mM,coM,cuM,whM)

 // --- F. Animated Rising White Steam Plumes above all 4 Hot Milk Vats ---
 const puffGeo=new T.PlaneGeometry(1.15,1.15)
 disposables.push(puffGeo)
 const puffs=[]
 for(let sIdx=0;sIdx<steamSources.length;sIdx++){
  const [sx,sy,sz,rx,rz]=steamSources[sIdx]
  for(let k=0;k<4;k++){
   // Crossed vertical planes so steam reads cleanly from every viewing angle in WebGPU!
   const g=new T.Group()
   const p1=new T.Mesh(puffGeo,steamMat),p2=new T.Mesh(puffGeo,steamMat)
   p2.rotation.y=PI/2
   g.add(p1,p2)
   const phase=(sIdx*.27+k*.25)%1
   const ox=(hash2(sIdx*7+k,51)-.5)*rx*1.4
   const oz=(hash2(sIdx*7+k,52)-.5)*rz*1.4
   g.position.set(sx+ox,sy+.35+phase*1.75,sz+oz)
   const sc=.65+phase*.95
   g.scale.set(sc,sc,sc)
   host.add(g)
   puffs.push({g,sx:sx+ox,sy,sz:sz+oz,phase,speed:.16+hash2(sIdx*5+k,53)*.07})
  }
 }
 chainTurn(kit,({g})=>{
  const t=g?.w?.time||0
  for(const pf of puffs){
   const u=(pf.phase+t*pf.speed)%1
   pf.g.position.set(
    pf.sx+sin(t*.7+pf.phase*12)*.14*u,
    pf.sy+.25+u*2.15,
    pf.sz+cos(t*.6+pf.phase*9)*.14*u
   )
   const sc=(.55+u*1.05)*sin(u*PI)
   pf.g.scale.setScalar(Math.max(.01,sc))
   pf.g.rotation.y=t*.22+pf.phase*6
  }
 })

 onKitClose(kit,()=>{
  host.removeFromParent()
  for(const d of disposables)d.dispose()
 })
}
