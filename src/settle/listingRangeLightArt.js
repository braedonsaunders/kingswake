// The Listing Range Light & Herring Smokehouse (Lower South Bay, real shoal at 24566, 8646).
// Pass 2: shared photo-scanned surfaces (src/surfaces.js, src/webgpu/stonework.js, src/cordage.js),
// weathered banded tower (clapboards, rust runs under gallery, patched paint, salt/gull streaks,
// misaligned corner bands), worn individual-plank decks with gaps/nails/wet edges, organic
// rock-meets-water shore (weed, wet band, pebble scour) & asymmetric weathered fishing wharf,
// lived-in 6-deg keeper's room (wainscoting, framed windows + daylight shafts, leeboard bunk,
// long-legged stove + gimballed soup pot, plumb-hung crooked picture, tilted shelf of rolled
// goods, wall hooks, low-corner slide pile, shimmed dead-level table + doctored spirit level),
// full spiral staircase (newel post, helical outer stringer, risers, stanchions, hemp hand-rope),
// open cellar hatch + 30+ stacked herring casks + swell-rolling cask, and shared population/beacon/smoke.
import * as T from 'three/webgpu'
import {registerProp} from './registry.js'
import {onKitClose} from '../wonders/stopArt.js'
import {seeded} from '../../shared/rules.js'
import {graniteMasonry} from '../webgpu/stonework.js'
import {skin,pair} from '../surfaces.js'
import {hemp,sweep,lay} from '../cordage.js'
import {trackLens} from '../beacons.js'

const {sin,cos,tan,abs,max,min,PI,hypot}=Math

export const TILT=6*PI/180
export const SLOPE=tan(TILT)
const COS_T=cos(TILT)
const SIN_T=sin(TILT)
export const CRIB_Y0=1.68

// World Y of any tilted plane whose height at x=0 is baseY.
export const leanY=(baseY,wx)=>baseY-wx*SLOPE

// Transform local (lx, ly, lz) inside the 6-deg tilted group (origin at 0, CRIB_Y0, 0) to site coords.
function tiltToSite(lx,ly,lz){
 return [lx*COS_T+ly*SIN_T, CRIB_Y0-lx*SIN_T+ly*COS_T, lz]
}

// Scale BoxGeometry UVs to world metres so shared photo-scanned skins tile cleanly with zero stretch.
function scaleBoxUVs(geo,w,h,d,tile=1){
 const uv=geo.attributes.uv,nrm=geo.attributes.normal
 if(!uv||!nrm)return
 for(let i=0;i<uv.count;i++){
  const nx=abs(nrm.getX(i)),ny=abs(nrm.getY(i))
  let su=w/tile,sv=h/tile
  if(nx>.5){su=d/tile;sv=h/tile}
  else if(ny>.5){su=w/tile;sv=d/tile}
  uv.setXY(i,uv.getX(i)*su,uv.getY(i)*sv)
 }
}
function scaleCylUVs(geo,r,h,tile=1){
 const uv=geo.attributes.uv
 if(!uv)return
 const circ=max(.25,2*PI*r)
 for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*circ/tile,uv.getY(i)*h/tile)
}

// --- Cached procedural signage & weathered lighthouse exterior paint textures ---
let signTexCache=null
function makePlumbSignTex(){
 if(typeof document==='undefined')return null
 if(signTexCache)return signTexCache
 const cv=document.createElement('canvas')
 cv.width=512;cv.height=224
 const c=cv.getContext('2d')
 c.fillStyle='#7e241c'
 c.fillRect(0,0,512,224)
 // Weathered vertical wood planks & sun fading
 for(let x=0;x<512;x+=28){
  c.fillStyle=x%56?'rgba(24,8,5,0.16)':'rgba(255,230,200,0.05)'
  c.fillRect(x,0,28,224)
  c.fillStyle='rgba(18,6,4,0.34)'
  c.fillRect(x,0,2,224)
 }
 // Salt splashes along lower board
 c.fillStyle='rgba(235,230,218,0.12)'
 for(let i=0;i<36;i++)c.fillRect((i*41)%512,175+(i*13)%45,14+(i%18),3)
 c.strokeStyle='#ebe0c7'
 c.lineWidth=10
 c.strokeRect(14,14,484,196)
 c.strokeStyle='#2a1a12'
 c.lineWidth=3
 c.strokeRect(24,24,464,176)
 c.fillStyle='#f4ecd8'
 c.textAlign='center'
 c.textBaseline='middle'
 c.font='bold 38px Georgia, serif'
 c.fillText('TOWER IS PLUMB',256,82)
 c.fillStyle='#e5c171'
 c.font='bold 29px Georgia, serif'
 c.fillText('CHECK YOUR KEEL',256,146)
 // Rusted bolt heads + faint rust drips
 for(const [nx,ny] of [[34,34],[478,34],[34,190],[478,190]]){
  c.fillStyle='rgba(92,38,14,0.55)';c.fillRect(nx-2,ny,4,22)
  c.fillStyle='#2a1d14';c.beginPath();c.arc(nx,ny,5,0,PI*2);c.fill()
 }
 const tex=new T.CanvasTexture(cv)
 tex.colorSpace=T.SRGBColorSpace
 tex.anisotropy=4
 return (signTexCache=tex)
}

let verticalSignTexCache=null
function makeVerticalMarkTex(){
 if(typeof document==='undefined')return null
 if(verticalSignTexCache)return verticalSignTexCache
 const cv=document.createElement('canvas')
 cv.width=256;cv.height=128
 const c=cv.getContext('2d')
 c.fillStyle='#e5d9bf'
 c.fillRect(0,0,256,128)
 c.fillStyle='rgba(92,48,20,0.12)'
 for(let y=0;y<128;y+=16)c.fillRect(0,y,256,2)
 c.strokeStyle='#7a1e16'
 c.lineWidth=8
 c.strokeRect(8,8,240,112)
 c.fillStyle='#721c15'
 c.textAlign='center'
 c.textBaseline='middle'
 c.font='bold 32px Georgia, serif'
 c.fillText('TRUE PLUMB',128,46)
 c.font='bold 26px Georgia, serif'
 c.fillText('<-- LINE',128,88)
 const tex=new T.CanvasTexture(cv)
 tex.colorSpace=T.SRGBColorSpace
 return (verticalSignTexCache=tex)
}

let tallyTexCache=null
function makeTallySignTex(){
 if(typeof document==='undefined')return null
 if(tallyTexCache)return tallyTexCache
 const cv=document.createElement('canvas')
 cv.width=320;cv.height=144
 const c=cv.getContext('2d')
 c.fillStyle='#26282a'
 c.fillRect(0,0,320,144)
 c.strokeStyle='#634b35'
 c.lineWidth=10
 c.strokeRect(5,5,310,134)
 c.fillStyle='#e9e4d4'
 c.textAlign='center';c.textBaseline='middle'
 c.font='bold 24px Georgia, serif'
 c.fillText('SALT HERRING: 142',160,44)
 c.fillStyle='#d4c9a8'
 c.font='italic 20px Georgia, serif'
 c.fillText('STILL ROOM FOR 4 MORE',160,86)
 // Chalk tally slashes along bottom
 c.strokeStyle='#d8d4c5';c.lineWidth=2.5
 for(let g=0;g<5;g++){
  const bx=52+g*48
  for(let k=0;k<4;k++){c.beginPath();c.moveTo(bx+k*7,108);c.lineTo(bx+k*7,128);c.stroke()}
  c.beginPath();c.moveTo(bx-3,125);c.lineTo(bx+25,110);c.stroke()
 }
 const tex=new T.CanvasTexture(cv)
 tex.colorSpace=T.SRGBColorSpace
 return (tallyTexCache=tex)
}

let pictureTexCache=null
function makeCrookedPictureTex(){
 if(typeof document==='undefined')return null
 if(pictureTexCache)return pictureTexCache
 const cv=document.createElement('canvas')
 cv.width=256;cv.height=320
 const c=cv.getContext('2d')
 // Warm lake sky & blue water painting of the Range Light standing impossibly straight!
 const sky=c.createLinearGradient(0,0,0,210)
 sky.addColorStop(0,'#6e90ab');sky.addColorStop(1,'#d9ceb8')
 c.fillStyle=sky;c.fillRect(0,0,256,210)
 c.fillStyle='#3b5a6b';c.fillRect(0,210,256,110)
 // Straight granite crib
 c.fillStyle='#78736a';c.fillRect(58,195,140,32)
 // Dead-straight banded range light (irony: the real tower leans 6 deg!)
 const bands=[['#ede5d2',155,40,68],['#9c2a20',120,35,60],['#ede5d2',86,34,52],['#9c2a20',56,30,44]]
 for(const [col,y,h,w] of bands){c.fillStyle=col;c.fillRect(128-w/2,y,w,h)}
 c.fillStyle='#24282c';c.fillRect(102,48,52,8)
 c.fillStyle='#f8e4a8';c.fillRect(114,28,28,20)
 c.fillStyle='#9c2a20';c.beginPath();c.moveTo(106,28);c.lineTo(128,12);c.lineTo(150,28);c.closePath();c.fill()
 // Tiny golden sunbeam rays
 c.fillStyle='rgba(255,240,180,0.28)'
 c.beginPath();c.moveTo(142,38);c.lineTo(248,18);c.lineTo(248,58);c.closePath();c.fill()
 // Caption at bottom
 c.fillStyle='#221a12';c.fillRect(36,276,184,26)
 c.fillStyle='#e8dcb8';c.font='bold 15px Georgia, serif';c.textAlign='center';c.textBaseline='middle'
 c.fillText('SOUTH BAY LIGHT 1889',128,289)
 const tex=new T.CanvasTexture(cv)
 tex.colorSpace=T.SRGBColorSpace
 return (pictureTexCache=tex)
}

let levelTexCache=null
function makeSpiritLevelTex(){
 if(typeof document==='undefined')return null
 if(levelTexCache)return levelTexCache
 const cv=document.createElement('canvas')
 cv.width=256;cv.height=64
 const c=cv.getContext('2d')
 c.fillStyle='#5c2c16'
 c.fillRect(0,0,256,64)
 c.fillStyle='#c99e3e'
 c.fillRect(0,0,26,64);c.fillRect(230,0,26,64)
 c.fillStyle='#d4b154'
 c.fillRect(74,10,108,44)
 c.fillStyle='#c7e6a8'
 c.fillRect(82,16,92,32)
 // Real bubble pinned hard left (port uphill!), while a cheeky RED INK DOT sits dead centre!
 c.fillStyle='#f3ffe8'
 c.beginPath();c.ellipse(96,32,9,7,0,0,PI*2);c.fill()
 c.strokeStyle='#1d1812';c.lineWidth=3
 c.beginPath();c.moveTo(118,16);c.lineTo(118,48);c.moveTo(138,16);c.lineTo(138,48);c.stroke()
 c.fillStyle='#d9291c'
 c.beginPath();c.arc(128,32,7.5,0,PI*2);c.fill()
 c.fillStyle='#ff8a75'
 c.beginPath();c.arc(126,29,2.5,0,PI*2);c.fill()
 const tex=new T.CanvasTexture(cv)
 tex.colorSpace=T.SRGBColorSpace
 return (levelTexCache=tex)
}

let smokeSignTexCache=null
function makeSmokehouseSignTex(){
 if(typeof document==='undefined')return null
 if(smokeSignTexCache)return smokeSignTexCache
 const cv=document.createElement('canvas')
 cv.width=384;cv.height=128
 const c=cv.getContext('2d')
 c.fillStyle='#35261a'
 c.fillRect(0,0,384,128)
 for(let y=0;y<128;y+=24){c.fillStyle='rgba(0,0,0,0.22)';c.fillRect(0,y,384,2)}
 c.strokeStyle='#cdb07a'
 c.lineWidth=6
 c.strokeRect(10,10,364,108)
 c.fillStyle='#efe0bc'
 c.textAlign='center'
 c.textBaseline='middle'
 c.font='bold 34px Georgia, serif'
 c.fillText('ALDER HERRING',192,46)
 c.fillStyle='#d68748'
 c.font='bold 26px Georgia, serif'
 c.fillText('FERNAND GUERIN',192,88)
 const tex=new T.CanvasTexture(cv)
 tex.colorSpace=T.SRGBColorSpace
 return (smokeSignTexCache=tex)
}

// Weathered painted lighthouse clapboard/render atlas across all 8 octagonal faces (u = face/8..(face+1)/8,
// v = 0 bottom ly=0.14 to v = 1 top ly=9.40): misaligned corner bands, horizontal plank joints, rust runs
// weeping down from under the gallery, patched touch-up paint, flaking grey bare wood, salt & gull streaks!
let towerWeatherTexCache=null
function makeTowerWeatherTex(){
 if(typeof document==='undefined')return null
 if(towerWeatherTexCache)return towerWeatherTexCache
 const W=1024,H=1024
 const cv=document.createElement('canvas')
 cv.width=W;cv.height=H
 const c=cv.getContext('2d')
 const rng=seeded(18917)
 const colW=W/8
 // Cheeky face-by-face vertical band offsets (pixels) so red/white bands visibly don't quite meet at corners!
 const bandJogs=[0,16,-12,20,-15,11,-18,9]
 const b1=Math.round(H*(1-3.20/9.26)) // white->red join
 const b2=Math.round(H*(1-5.22/9.26)) // red->white join
 const b3=Math.round(H*(1-7.24/9.26)) // white->red join

 for(let f=0;f<8;f++){
  const x0=f*colW,jog=bandJogs[f]
  const y1=b1+jog,y2=b2+Math.round(jog*.85),y3=b3+Math.round(jog*1.1)
  // Paint clapboard courses (every 18 px ~ 16 cm real siding) with subtle board-by-board weathering
  for(let y=0;y<H;y+=18){
   const isRed=(y<y3)||(y>=y2&&y<y1)
   const v=(rng()-.5)*14
   if(isRed){
    const r=Math.round(142+v),g=Math.round(40+v*.45),b=Math.round(33+v*.4)
    c.fillStyle=`rgb(${r},${g},${b})`
   }else{
    const r=Math.round(218+v),g=Math.round(210+v),b=Math.round(192+v*.9)
    c.fillStyle=`rgb(${r},${g},${b})`
   }
   c.fillRect(x0,y,colW+1,18)
   // Crisp clapboard underside lap shadow & highlight
   c.fillStyle='rgba(26,20,15,0.22)'
   c.fillRect(x0,y+16,colW+1,2)
   c.fillStyle='rgba(255,250,240,0.08)'
   c.fillRect(x0,y,colW+1,1.5)
  }
  // Slightly ragged hand-brushed band edges where Murdoch painted on a 6-deg ladder
  for(const by of [y1,y2,y3]){
   c.fillStyle='rgba(40,14,10,0.20)'
   for(let dx=0;dx<colW;dx+=8){
    c.fillRect(x0+dx,by-2+Math.round((rng()-.5)*4),8,4)
   }
  }
  // Patched paint rectangles (brighter fresh touch-ups brushed over older chalky paint)
  const patches=3+(f%2)
  for(let p=0;p<patches;p++){
   const px=x0+10+rng()*(colW-46)
   const py=90+rng()*(H-190)
   const pw=22+rng()*34,ph=20+rng()*38
   const inRed=(py<y3)||(py>=y2&&py<y1)
   c.fillStyle=inRed?'rgba(174,46,34,0.72)':'rgba(244,239,225,0.76)'
   c.fillRect(px,py,pw,ph)
   c.strokeStyle='rgba(55,44,34,0.22)';c.lineWidth=1.5
   c.strokeRect(px,py,pw,ph)
  }
  // Flaking grey bare-wood scuffs near base & mid-shaft
  for(let s=0;s<9;s++){
   const sx=x0+6+rng()*(colW-24),sy=180+rng()*(H-210)
   c.fillStyle='rgba(116,106,94,0.52)'
   c.fillRect(sx,sy,10+rng()*18,4+rng()*10)
  }
  // HEAVY RUST RUNS weeping straight down from under the iron gallery deck (top y = 0)!
  const rustCount=6+(f%3)
  for(let r=0;r<rustCount;r++){
   const rx=x0+8+rng()*(colW-16)
   const rLen=75+rng()*230
   const rW=2.5+rng()*5.5
   const rg=c.createLinearGradient(0,0,0,rLen)
   rg.addColorStop(0,'rgba(78,28,11,0.88)')
   rg.addColorStop(.38,'rgba(128,50,18,0.68)')
   rg.addColorStop(.78,'rgba(154,74,28,0.30)')
   rg.addColorStop(1,'rgba(154,74,28,0)')
   c.fillStyle=rg
   c.beginPath()
   c.moveTo(rx-rW,0);c.lineTo(rx+rW,0);c.lineTo(rx+rW*.25,rLen);c.lineTo(rx-rW*.25,rLen)
   c.closePath();c.fill()
  }
  // Mid-band iron bolt rust tears
  for(let b=0;b<4;b++){
   const bx=x0+12+rng()*(colW-24),by=220+rng()*540
   const bl=28+rng()*68
   const bg=c.createLinearGradient(0,by,0,by+bl)
   bg.addColorStop(0,'rgba(104,40,15,0.68)');bg.addColorStop(1,'rgba(124,52,20,0)')
   c.fillStyle=bg;c.fillRect(bx-2,by,4,bl)
  }
  // Subtle chalky white gull streaks & salt drips running delicately down from the cornice
  for(let g=0;g<6;g++){
   const gx=x0+8+rng()*(colW-16),gy=rng()*40
   const gl=40+rng()*135,gw=1.4+rng()*2.6
   const gg=c.createLinearGradient(0,gy,0,gy+gl)
   gg.addColorStop(0,'rgba(242,240,230,0.62)')
   gg.addColorStop(.45,'rgba(232,230,220,0.34)')
   gg.addColorStop(1,'rgba(232,230,220,0)')
   c.fillStyle=gg
   c.beginPath()
   c.moveTo(gx-gw*1.2,gy);c.lineTo(gx+gw*1.2,gy);c.lineTo(gx+gw*.25,gy+gl);c.lineTo(gx-gw*.25,gy+gl)
   c.closePath();c.fill()
  }
  // Salt spray crust & damp dark splash grime along the bottom 120 px where spray hits the tower base
  const splash=c.createLinearGradient(0,H-130,0,H)
  splash.addColorStop(0,'rgba(52,46,38,0)')
  splash.addColorStop(.65,'rgba(56,50,42,0.28)')
  splash.addColorStop(1,'rgba(36,34,28,0.58)')
  c.fillStyle=splash;c.fillRect(x0,H-130,colW+1,130)
  // Pale dried salt crust flecks near lower base
  for(let k=0;k<22;k++){
   c.fillStyle='rgba(232,228,218,0.24)'
   c.fillRect(x0+rng()*colW,H-115+rng()*95,6+rng()*14,2+rng()*3)
  }
 }
 const tex=new T.CanvasTexture(cv)
 tex.colorSpace=T.SRGBColorSpace
 tex.anisotropy=8
 return (towerWeatherTexCache=tex)
}

// Helper: create a solid box with true world-metre UVs so shared photo-scanned skins never stretch.
function addBox(parent,w,h,d,mat,x=0,y=0,z=0,rx=0,ry=0,rz=0,uvTile=1){
 const geo=new T.BoxGeometry(w,h,d)
 if(uvTile>0)scaleBoxUVs(geo,w,h,d,uvTile)
 const m=new T.Mesh(geo,mat)
 m.position.set(x,y,z)
 if(rx||ry||rz)m.rotation.set(rx,ry,rz)
 m.castShadow=true;m.receiveShadow=true
 parent.add(m)
 return m
}
function addCyl(parent,rt,rb,h,seg,mat,x=0,y=0,z=0,rx=0,ry=0,rz=0,uvTile=1){
 const geo=new T.CylinderGeometry(rt,rb,h,seg)
 if(uvTile>0)scaleCylUVs(geo,(rt+rb)/2,h,uvTile)
 const m=new T.Mesh(geo,mat)
 m.position.set(x,y,z)
 if(rx||ry||rz)m.rotation.set(rx,ry,rz)
 m.castShadow=true;m.receiveShadow=true
 parent.add(m)
 return m
}

// Build a weathered oak salted-herring cask (optionally open-headed and brimming with glinting silver herring!).
function makeHerringCask(mats,radius=.27,length=.72,horizontal=false,openFull=false){
 const g=new T.Group()
 const body=addCyl(g,radius*.88,radius*.88,length,14,mats.oakBarrel,0,0,0,0,0,0,.9)
 addCyl(g,radius,radius,length*.46,14,mats.oakBarrel,0,0,0,0,0,0,.9)
 // Four dark rusted wrought-iron hoops
 for(const hy of [-.38,-.16,.16,.38]){
  const hr=abs(hy)>.25?radius*.92:radius*1.01
  addCyl(g,hr,hr,.045,14,mats.iron,0,hy*length,0,0,0,0,.6)
 }
 if(openFull){
  // Dark brine interior + glinting silver-blue salted herring stacked across the open cask head!
  addCyl(g,radius*.80,radius*.80,.04,12,mats.deckWet,0,length*.46,0,0,0,0,1)
  for(let hi=0;hi<10;hi++){
   const ang=hi*.63,rr=(hi%3)*.065
   addBox(g,.055,.045,.20,hi%2?mats.silverHerring:mats.herring,sin(ang)*rr,length*.49+(hi%2)*.018,cos(ang)*rr,.12,ang,.18,0)
  }
 }
 if(horizontal)g.rotation.x=PI/2
 return g
}

// Build a single quad face with explicit [u0,v0,u1,v1] UVs mapped onto the weathered tower paint atlas.
function addAtlasPanel(parent,w,h,thick,mat,x,y,z,ry,rx,u0,u1,v0,v1){
 const geo=new T.BoxGeometry(w,h,thick)
 const uv=geo.attributes.uv
 for(let i=0;i<uv.count;i++){
  uv.setXY(i,u0+uv.getX(i)*(u1-u0),v0+uv.getY(i)*(v1-v0))
 }
 const m=new T.Mesh(geo,mat)
 m.position.set(x,y,z)
 m.rotation.order='YXZ'
 m.rotation.y=ry;m.rotation.x=rx
 m.castShadow=true;m.receiveShadow=true
 parent.add(m)
 return m
}

// Build the full 8-sided weathered lighthouse exterior shaft (y = 0.14..9.40) using the weathered paint atlas
// AND lined wooden wainscoting + lime-plaster interior walls inside the walkable keeper's room!
function buildWeatheredTowerShell(tower,mats){
 const yMin=0.14,yMax=9.40,H=yMax-yMin
 const rAt=y=>2.80-(y-yMin)/H*(2.80-1.92)
 // 1. Ground-story keeper's room (y = 0.14..3.34): doorway on South (i=0), windows on East (i=2), NW (i=5), West (i=6)
 // Dead-North face (i=4) stays solid inside to hold the plumb-hung crooked picture & tilted shelf of rolled goods!
 const groundH=3.20,rBot=rAt(yMin),rTop=rAt(yMin+groundH),rMid=(rBot+rTop)/2
 const tiltG=Math.atan2(rBot-rTop,groundH)
 for(let i=0;i<8;i++){
  const mid=i*(PI/4)
  const u0=i/8,u1=(i+1)/8
  const vBot=0,vTop=groundH/H
  const segLen=2*rMid*tan(PI/8)+.08
  const cx=sin(mid)*rMid,cz=cos(mid)*rMid
  const isSouth=(i===0)
  const isWindow=(i===2||i===5||i===6)
  // Helper to place matching interior wainscoting (0..1.08) + plaster (1.08..3.16) panels inset 0.15m inside wall
  const addLinedSegment=(offX,segW,segY0,segH,taper=0)=>{
   const rIn=rMid-.225
   const ix=sin(mid)*rIn+cos(mid)*offX,iz=cos(mid)*rIn-sin(mid)*offX
   const wainTop=min(segY0+segH,yMin+1.08)
   if(wainTop>segY0+.02){
    const wh=wainTop-segY0
    const m=addBox(tower,segW,wh,.045,mats.interiorWainscot,ix,segY0+wh/2,iz,0,0,0,1.2)
    m.rotation.order='YXZ';m.rotation.y=mid;m.rotation.x=-taper
   }
   const plasBot=max(segY0,yMin+1.08)
   if(segY0+segH>plasBot+.02){
    const ph=segY0+segH-plasBot
    const m=addBox(tower,segW,ph,.045,mats.interiorPlaster,ix,plasBot+ph/2,iz,0,0,0,1.5)
    m.rotation.order='YXZ';m.rotation.y=mid;m.rotation.x=-taper
   }
   if(segY0<=yMin+1.08&&segY0+segH>=yMin+1.12){
    const m=addBox(tower,segW+.02,.06,.07,mats.trimGreen,ix,yMin+1.09,iz,0,0,0,1.0)
    m.rotation.order='YXZ';m.rotation.y=mid;m.rotation.x=-taper
   }
  }

  if(isSouth){
   const doorW=1.48,doorH=2.28,sideW=max(.18,(segLen-doorW)/2)
   for(const s of [-1,1]){
    const off=s*(doorW/2+sideW/2)
    const su0=s<0?u0:u1-(sideW/segLen)*(u1-u0),su1=s<0?u0+(sideW/segLen)*(u1-u0):u1
    addAtlasPanel(tower,sideW,groundH,.20,mats.towerWeather,cx+cos(mid)*off,yMin+groundH/2,cz-sin(mid)*off,mid,0,su0,su1,vBot,vTop)
    addLinedSegment(off,sideW,yMin,groundH)
   }
   const lintelH=groundH-doorH
   addAtlasPanel(tower,doorW+.08,lintelH,.20,mats.towerWeather,cx,yMin+doorH+lintelH/2,cz,mid,0,u0+.2,u1-.2,doorH/H,vTop)
   addLinedSegment(0,doorW+.06,yMin+doorH,lintelH)
   // Framed green door jambs & lintel casing
   addBox(tower,.10,doorH+.06,.30,mats.trimGreen,cx-cos(mid)*(doorW/2),yMin+doorH/2,cz+sin(mid)*(doorW/2),0,mid,0,1)
   addBox(tower,.10,doorH+.06,.30,mats.trimGreen,cx+cos(mid)*(doorW/2),yMin+doorH/2,cz-sin(mid)*(doorW/2),0,mid,0,1)
   addBox(tower,doorW+.24,.12,.34,mats.trimGreen,cx,yMin+doorH+.04,cz,0,mid,0,1)
  }else if(isWindow){
   const winW=1.06,sillH=.90,headH=.66,winH=groundH-sillH-headH
   const sideW=max(.16,(segLen-winW)/2)
   addAtlasPanel(tower,segLen,sillH,.20,mats.towerWeather,cx,yMin+sillH/2,cz,mid,0,u0,u1,0,sillH/H)
   addAtlasPanel(tower,segLen,headH,.20,mats.towerWeather,cx,yMin+groundH-headH/2,cz,mid,0,u0,u1,(groundH-headH)/H,vTop)
   addLinedSegment(0,segLen,yMin,sillH)
   addLinedSegment(0,segLen,yMin+groundH-headH,headH)
   for(const s of [-1,1]){
    const off=s*(winW/2+sideW/2)
    addAtlasPanel(tower,sideW,winH,.20,mats.towerWeather,cx+cos(mid)*off,yMin+sillH+winH/2,cz-sin(mid)*off,mid,0,u0,u0+.22,sillH/H,(sillH+winH)/H)
    addLinedSegment(off,sideW,yMin+sillH,winH)
   }
   // Real deep timber window casing, splayed inner sill, and 4-pane cedar muntin crossbars!
   const wCy=yMin+sillH+winH/2
   addBox(tower,winW+.24,.09,.36,mats.cedarShim,cx,yMin+sillH-.02,cz,0,mid,0,1) // sill
   addBox(tower,winW+.22,.09,.32,mats.trimGreen,cx,yMin+sillH+winH+.02,cz,0,mid,0,1) // header
   for(const s of [-1,1]){
    const off=s*(winW/2+.04)
    addBox(tower,.09,winH+.10,.32,mats.trimGreen,cx+cos(mid)*off,wCy,cz-sin(mid)*off,0,mid,0,1)
   }
   // 4-pane muntin sash bars + subtle window glass pane
   addBox(tower,.045,winH,.05,mats.cedarShim,cx,wCy,cz,0,mid,0,1)
   addBox(tower,winW,.045,.05,mats.cedarShim,cx,wCy,cz,0,mid,0,1)
   const pane=new T.Mesh(new T.PlaneGeometry(winW-.04,winH-.04),mats.windowGlass)
   pane.position.set(cx,wCy,cz);pane.rotation.y=mid
   tower.add(pane)
   // Translucent sunlit window-light shaft pouring diagonally into the tilted keeper's room!
   if(i===6||i===5){
    const shaft=new T.Mesh(new T.PlaneGeometry(1.15,2.55),mats.dayShaft)
    const dirX=-sin(mid),dirZ=-cos(mid)
    shaft.position.set(cx+dirX*1.12,wCy-.58,cz+dirZ*1.12)
    shaft.rotation.order='YXZ'
    shaft.rotation.y=mid
    shaft.rotation.x=-.62
    shaft.renderOrder=4
    tower.add(shaft)
   }
  }else{
   addAtlasPanel(tower,segLen,groundH+.03,.20,mats.towerWeather,cx,yMin+groundH/2,cz,mid,-tiltG,u0,u1,vBot,vTop)
   addLinedSegment(0,segLen-.04,yMin,groundH,tiltG)
  }
 }
 // 2. Upper tapered lighthouse shaft (y = 3.34..9.40): continuous weathered banded clapboards!
 const upY0=yMin+groundH,upH=yMax-upY0
 const ur0=rAt(upY0),ur1=rAt(yMax),urMid=(ur0+ur1)/2
 const tiltUp=Math.atan2(ur0-ur1,upH)
 for(let i=0;i<8;i++){
  const mid=i*(PI/4)
  const segLen=2*urMid*tan(PI/8)+.10
  const cx=sin(mid)*urMid,cz=cos(mid)*urMid
  addAtlasPanel(tower,segLen,upH+.05,.22,mats.towerWeather,cx,upY0+upH/2,cz,mid,-tiltUp,i/8,(i+1)/8,groundH/H,1)
 }
}

// Build a smooth swept helical timber outer stringer & 3-strand hemp hand-rope for the spiral stair!
function buildHelixRibbon(cx,cz,r,y0,y1,startAng,turns,ribbonH,thick,segs,mat){
 const pos=[],nrm=[],uvs=[],idx=[]
 const addStrip=(rIn,rOut)=>{
  const base=pos.length/3
  for(let i=0;i<=segs;i++){
   const u=i/segs,a=startAng+u*turns*PI*2,y=y0+u*(y1-y0)
   const sa=sin(a),ca=cos(a)
   // 4 corners around cross-section: outer-bot, outer-top, inner-top, inner-bot
   const pts=[
    [cx+sa*rOut,y-ribbonH/2,cz+ca*rOut,sa,0,ca],
    [cx+sa*rOut,y+ribbonH/2,cz+ca*rOut,sa,0,ca],
    [cx+sa*rIn, y+ribbonH/2,cz+ca*rIn, -sa,0,-ca],
    [cx+sa*rIn, y-ribbonH/2,cz+ca*rIn, -sa,0,-ca]
   ]
   for(let k=0;k<4;k++){
    pos.push(pts[k][0],pts[k][1],pts[k][2])
    nrm.push(pts[k][3],pts[k][4],pts[k][5])
    uvs.push(u*turns*2*PI*r,k%2?ribbonH:0)
   }
  }
  for(let i=0;i<segs;i++){
   const a=base+i*4,b=base+(i+1)*4
   for(let k=0;k<4;k++){
    const kn=(k+1)%4
    idx.push(a+k,b+k,b+kn,a+k,b+kn,a+kn)
   }
  }
 }
 addStrip(r-thick/2,r+thick/2)
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geo.setAttribute('normal',new T.Float32BufferAttribute(nrm,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uvs,2))
 geo.setIndex(idx)
 geo.computeVertexNormals()
 const mesh=new T.Mesh(geo,mat)
 mesh.castShadow=true;mesh.receiveShadow=true
 return mesh
}

function buildHelixRope(cx,cz,r,y0,y1,startAng,turns,radius,segs,mat){
 const pts=[]
 for(let i=0;i<=segs;i++){
  const u=i/segs,a=startAng+u*turns*PI*2,y=y0+u*(y1-y0)
  pts.push([cx+sin(a)*r,y,cz+cos(a)*r])
 }
 const pos=[],nrm=[],uvs=[],idx=[],sides=7
 sweep(pts,radius,sides,(p,n,u,v)=>{pos.push(...p);nrm.push(...n);uvs.push(u,v/(radius*lay))})
 const ring=sides+1
 for(let i=0;i<pts.length-1;i++){
  for(let j=0;j<sides;j++){
   const a=i*ring+j,b=(i+1)*ring+j
   idx.push(a,b,b+1,a,b+1,a+1)
  }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geo.setAttribute('normal',new T.Float32BufferAttribute(nrm,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uvs,2))
 geo.setIndex(idx)
 const mesh=new T.Mesh(geo,mat)
 mesh.castShadow=true;mesh.receiveShadow=true
 return mesh
}

function buildListingRangeLight(kit){
 const {b,root,site,lights,palette}=kit
 const stoneKey=palette?.granite?'granite':'stone'
 const hasDom=typeof document!=='undefined'

 // --- SHARED PHOTO-SCANNED SURFACES (src/surfaces.js, src/webgpu/stonework.js, src/cordage.js) ---
 const skinned=(name,surf,opts,extra={})=>{
  const m=new T.MeshStandardMaterial({name,...extra})
  skin(m,surf,opts)
  return m
 }
 const towerWeatherMat=new T.MeshStandardMaterial({
  name:'RL Weathered Banded Tower',
  map:makeTowerWeatherTex(),
  roughness:.84,metalness:.02
 })
 if(hasDom){
  const [,plasterNormal]=pair('plaster',2.4)
  towerWeatherMat.normalMap=plasterNormal
  towerWeatherMat.normalScale=new T.Vector2(.28,.28)
 }
 const mats={
  granite:graniteMasonry(),
  graniteDark:graniteMasonry({coursed:false}),
  towerWeather:towerWeatherMat,
  deckBoardA:skinned('RL Deck Oak A','planks',{unit:1.6,tone:[.44,.35,.26],own:.34,bump:1.25}),
  deckBoardB:skinned('RL Deck Boards B','boards',{unit:1.8,tone:[.50,.45,.39],own:.30,bump:1.20}),
  deckBoardC:skinned('RL Deck Dark C','planks',{unit:1.5,tone:[.31,.24,.18],own:.38,bump:1.30}),
  deckWet:skinned('RL Deck Wet Edge','timber',{unit:1.4,tone:[.15,.14,.12],own:.45,bump:1.15,rough:.58}),
  tarTimber:skinned('RL Tar Timber','boards',{unit:1.4,tone:[.13,.10,.08],own:.25,bump:1.35}),
  cedarShim:skinned('RL Cedar','timber',{unit:1.0,tone:[.60,.45,.28],own:.30,bump:1.05}),
  mahogany:skinned('RL Mahogany','timber',{unit:1.0,tone:[.28,.14,.09],own:.20,bump:.95,rough:.70}),
  oakBarrel:skinned('RL Herring Cask','planks',{unit:.9,tone:[.43,.30,.18],own:.36,bump:1.25}),
  trimGreen:skinned('RL Harbour Green','timber',{unit:1.2,tone:[.14,.28,.21],own:.12,bump:1.0}),
  towerWhite:skinned('RL Painted White','plaster',{unit:1.6,tone:[.82,.79,.73],own:.10,bump:.95}),
  towerRed:skinned('RL Painted Red','plaster',{unit:1.6,tone:[.54,.16,.13],own:.10,bump:1.05}),
  interiorWainscot:skinned('RL Interior Wainscot','boards',{unit:1.2,tone:[.46,.36,.25],own:.28,bump:1.15}),
  interiorPlaster:skinned('RL Interior Plaster','plaster',{unit:1.6,tone:[.78,.74,.64],own:.14,bump:1.15}),
  roofIron:skinned('RL Sheet Iron Roof','iron',{unit:1.2,tone:[.20,.22,.24],own:.18,bump:1.15,rough:.64},{metalness:.36}),
  iron:skinned('RL Cast Iron','iron',{unit:.9,tone:[.16,.17,.19],own:.15,bump:1.10,rough:.56},{metalness:.62}),
  ironRust:skinned('RL Rusted Iron','iron',{unit:.8,tone:[.36,.19,.11],own:.18,bump:1.30,rough:.82},{metalness:.32}),
  brass:skinned('RL Brass','iron',{unit:.6,tone:[.80,.60,.24],own:.06,bump:.45,rough:.32},{metalness:.84}),
  copper:skinned('RL Copper','iron',{unit:.7,tone:[.64,.35,.22],own:.10,bump:.55,rough:.38},{metalness:.72}),
  woolBlanket:skinned('RL Wool Blanket','linen',{unit:.6,tone:[.48,.16,.14],own:.08,bump:.90,rough:.92}),
  linenPillow:skinned('RL Linen Ticking','linen',{unit:.5,tone:[.78,.74,.66],own:.08,bump:.85,rough:.90}),
  canvasSack:skinned('RL Salt Sack','hessian',{unit:.7,tone:[.62,.54,.42],own:.15,bump:.95,rough:.90}),
  shingleScour:skinned('RL Shingle Scour','pebbles',{unit:1.8,tone:[.34,.32,.29],own:.45,bump:1.35,rough:.84}),
  oilskin:skinned('RL Yellow Oilskin','linen',{unit:.6,tone:[.76,.58,.14],own:.08,bump:.75,rough:.62}),
  ropeMat:hemp({vertexColors:false,color:0xc4ad80}),
  enamelBlue:new T.MeshStandardMaterial({color:0x2b5b78,roughness:.30,metalness:.20}),
  herring:new T.MeshStandardMaterial({color:0xb8783b,roughness:.54,metalness:.26}),
  silverHerring:new T.MeshStandardMaterial({color:0x8fa6b5,roughness:.28,metalness:.68}),
  soupGold:new T.MeshStandardMaterial({color:0xd89d3e,emissive:0x4a2a06,emissiveIntensity:.35,roughness:.22,metalness:.05}),
  glass:new T.MeshStandardMaterial({color:0xdff2f6,roughness:.10,metalness:.12,transparent:true,opacity:.34}),
  windowGlass:new T.MeshStandardMaterial({color:0xcce6ec,roughness:.08,metalness:.15,transparent:true,opacity:.22,side:T.DoubleSide}),
  dayShaft:new T.MeshBasicMaterial({color:0xfff1c8,transparent:true,opacity:.09,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide}),
  fresnelWhite:new T.MeshStandardMaterial({color:0xfff7dd,emissive:0xffdd94,emissiveIntensity:.95,roughness:.12,metalness:.25}),
  fresnelRed:new T.MeshStandardMaterial({color:0xff5a3a,emissive:0xd92616,emissiveIntensity:.85,roughness:.14,metalness:.22}),
  amberEmber:new T.MeshStandardMaterial({color:0xff6a20,emissive:0xff4408,emissiveIntensity:1.7,roughness:.5}),
  brineGlass:new T.MeshStandardMaterial({color:0x6ea878,roughness:.18,metalness:.1,transparent:true,opacity:.68}),
  weedOlive:new T.MeshStandardMaterial({color:0x2f3e1e,roughness:.62,side:T.DoubleSide}),
  weedKelp:new T.MeshStandardMaterial({color:0x1f2d17,roughness:.58,side:T.DoubleSide}),
  darkHold:new T.MeshStandardMaterial({color:0x100d0a,roughness:.98}),
 }
 const deckMats=[mats.deckBoardA,mats.deckBoardB,mats.deckBoardC]
 const deckRng=seeded(7731)

 // --- 1. ASYMMETRIC WEATHERED LEEWARD FISHING WHARF, CRIB NOSE & SKIFF STAGE (flat y = 0.56) ---
 const wharfGroup=new T.Group()
 wharfGroup.name='Leeward Weathered Wharf'
 root.add(wharfGroup)
 // Battered oak pilings (some slightly leaning, varied heights, iron hoop bands!)
 const wharfPiles=[
  [-4.6,9.2,0.04,-.03,1.25],[-4.8,11.4,-.05,.04,1.05],
  [-3.2,8.6,.02,0,.78],[-3.3,10.6,-.03,.02,.78],[-3.2,12.7,.04,-.03,1.38],
  [-0.9,8.6,0,0,.76],[-0.9,10.6,0,0,.76],[-0.9,12.7,-.02,.02,.82],
  [1.5,8.6,0,0,.76],[1.5,10.6,0,0,.76],[1.5,12.7,.03,0,.92],
  [3.9,8.6,0,0,.76],[3.9,10.6,0,0,.76],[3.9,12.7,-.04,.03,1.26],
  [5.4,9.8,.03,-.02,.72],[5.5,12.3,-.03,.04,1.18],
  [6.8,10.1,-.02,.03,.68],[6.9,12.1,.04,-.02,.88]
 ]
 for(const [px,pz,rx,rz,topY] of wharfPiles){
  const h=topY+2.9
  addCyl(wharfGroup,.15,.19,h,8,mats.tarTimber,px,topY-h/2,pz,rx,0,rz,1.2)
  if(topY>.95)addCyl(wharfGroup,.165,.165,.06,10,mats.ironRust,px,topY-.06,pz,rx,0,rz,.6)
 }
 // Horizontal stringers + diagonal timber cross-braces beneath the main wharf
 for(const pz of [8.7,10.65,12.6])addBox(wharfGroup,8.8,.22,.24,mats.tarTimber,.9,.36,pz,0,0,0,1.4)
 addBox(wharfGroup,2.4,.20,.22,mats.tarTimber,-4.1,.34,10.3,0,.18,0,1.2)
 // Individual weathered wharf deck planks (real 3 cm dark gaps, irregular jutting ends, nail lines, wet outer edge!)
 for(let i=0;i<24;i++){
  const px=-3.55+i*.375
  const jitterLen=(deckRng()-.5)*.34
  const jitterZ=(deckRng()-.5)*.14
  const isWet=(i===0||i===23||i%7===0)
  const pMat=isWet?mats.deckWet:deckMats[i%3]
  addBox(wharfGroup,.34,.075,4.55+jitterLen,pMat,px,.522,10.65+jitterZ,0,(deckRng()-.5)*.008,0,1.3)
  // Iron nail heads across the 3 cross-stringers
  for(const nz of [8.7,10.65,12.6]){
   addBox(wharfGroup,.035,.012,.035,mats.iron,px-.09,.562,nz,0,0,0,0)
   addBox(wharfGroup,.035,.012,.035,mats.iron,px+.09,.562,nz,0,0,0,0)
  }
 }
 // West stone-filled timber crib nose bridging organically toward the port shoal islet
 addBox(wharfGroup,1.9,1.25,2.7,mats.granite,-4.45,-.12,10.3,0,.14,0,1)
 for(let i=0;i<6;i++){
  addBox(wharfGroup,1.85+(deckRng()-.5)*.22,.075,.36,i%2?mats.deckBoardC:mats.deckWet,-4.42,.522,9.15+i*.44,0,.14,0,1.1)
 }
 // East lower wet step-down skiff landing stage (y = 0.30) breaking the rectangular outline!
 for(const pz of [10.0,12.0])addBox(wharfGroup,2.4,.18,.20,mats.tarTimber,6.0,.16,pz,0,0,0,1.2)
 for(let i=0;i<6;i++){
  addBox(wharfGroup,.34,.07,2.45+(deckRng()-.5)*.22,i>3?mats.deckWet:mats.deckBoardC,5.08+i*.375,.27,11.05+(deckRng()-.5)*.10,0,0,0,1.1)
 }
 // Step plank linking main wharf down to lower skiff stage + rope-wrapped boat fenders
 addBox(wharfGroup,.36,.07,1.45,mats.deckWet,4.88,.40,10.85,0,0,0,1)
 for(const fz of [10.3,11.6])addCyl(wharfGroup,.09,.09,.56,8,mats.ropeMat,7.12,.14,fz,0,0,.08,.4)
 // Working dock clutter: fish-cleaning box, canvas salt sack, coiled hemp mooring hawser, upside-down pail on piling
 addBox(wharfGroup,1.05,.42,.62,mats.deckBoardC,-2.45,.77,11.85,0,.22,0,1)
 addBox(wharfGroup,.48,.34,.36,mats.canvasSack,-1.65,.73,12.05,.08,-.35,.06,.7)
 addCyl(wharfGroup,.26,.28,.12,12,mats.ropeMat,3.9,.62,12.1,0,0,0,.4)
 addCyl(wharfGroup,.14,.18,.26,10,mats.ironRust,-4.6,1.34,9.2,.12,0,-.15,.5)
 // Wharf lantern post (shared light + Mason lamp)
 addCyl(wharfGroup,.08,.10,2.75,8,mats.tarTimber,-3.25,1.92,12.65,0,0,0,1)
 addBox(wharfGroup,.65,.09,.09,mats.iron,-2.98,3.22,12.65,0,0,0,.8)
 b.lamp(-2.72,3.04,12.65,.78,{glow:1.4})
 lights.push({x:-2.72,y:3.04,z:12.65,power:8,colour:0xffc070})
 // Open hollow red-painted cedar skiff moored beside the lower wet skiff stage
 const skiff=new T.Group()
 skiff.position.set(8.05,.06,11.15);skiff.rotation.y=-.22
 addBox(skiff,1.26,.07,3.1,mats.deckWet,0,.04,0,0,0,0,1)
 addBox(skiff,.08,.36,3.3,mats.towerRed,-.64,.20,0,0,0,0,1)
 addBox(skiff,.08,.36,3.3,mats.towerRed,.64,.20,0,0,0,0,1)
 addBox(skiff,1.34,.36,.10,mats.towerRed,0,.20,1.62,0,0,0,1)
 addBox(skiff,.92,.36,.12,mats.towerRed,0,.20,-1.60,0,0,0,1)
 addBox(skiff,1.22,.06,.32,mats.cedarShim,0,.26,-.45,0,0,0,1)
 addBox(skiff,1.22,.06,.32,mats.cedarShim,0,.26,.55,0,0,0,1)
 addCyl(skiff,.025,.025,2.2,6,mats.cedarShim,-.34,.32,.05,PI/2,0,.08,1)
 addCyl(skiff,.025,.025,2.2,6,mats.cedarShim,.34,.32,.05,PI/2,0,-.08,1)
 wharfGroup.add(skiff)
 // Sloped boarding ramp with weathered boards & anti-slip cleats bridging flat wharf up to leaning crib
 const rampLen=hypot(2.4,.95),rampPitch=Math.atan2(.95,2.4)
 const rampGroup=new T.Group()
 rampGroup.position.set(1.6,1.035,7.5)
 rampGroup.rotation.x=rampPitch
 for(let ri=0;ri<7;ri++){
  addBox(rampGroup,.33,.10,rampLen,deckMats[ri%3],-1.08+ri*.36,-.05,0,0,0,0,1.2)
 }
 for(const sx of [-1.22,1.22]){
  addBox(rampGroup,.10,.16,rampLen,mats.tarTimber,sx,.06,0,0,0,0,1)
  for(const rz of [-.9,0,.9])addBox(rampGroup,.09,.92,.09,mats.tarTimber,sx,.46,rz,0,0,0,1)
  addBox(rampGroup,.08,.08,rampLen,mats.cedarShim,sx,.92,0,0,0,0,1)
 }
 for(let ci=-4;ci<=4;ci++)addBox(rampGroup,2.35,.035,.08,mats.deckWet,0,.015,ci*.26,0,0,0,1)
 wharfGroup.add(rampGroup)

 // --- 2. MASTER 6-DEGREE STARBOARD-LEANING GRANITE CRIB & TOWER GROUP ---
 const tiltRoot=new T.Group()
 tiltRoot.name='Leaning Granite Crib & Range Light'
 tiltRoot.position.set(0,CRIB_Y0,0)
 tiltRoot.rotation.z=-TILT
 root.add(tiltRoot)

 // 2A. GRANITE-CRIB MASONRY PIER (graniteMasonry())
 addBox(tiltRoot,10.4,5.4,13.8,mats.granite,-2.0,-2.72,-0.3,0,0,0,0)
 addBox(tiltRoot,4.0,5.4,5.2,mats.granite,5.2,-2.72,4.0,0,0,0,0)
 addBox(tiltRoot,4.0,5.4,2.0,mats.granite,5.2,-2.72,-6.2,0,0,0,0)
 addBox(tiltRoot,4.0,4.75,6.6,mats.granite,5.2,-3.08,-1.9,0,0,0,0)
 addBox(tiltRoot,.48,1.02,6.6,mats.granite,6.96,-.20,-1.9,0,0,0,0)
 // Heavy tarred timber ice-breaker apron & horizontal crib tie-logs wrapping the granite waterline
 for(const iy of [-1.85,-1.20,-.55]){
  addBox(tiltRoot,14.7,.22,.24,mats.tarTimber,0,iy,6.72,0,0,0,1.6)
  addBox(tiltRoot,14.7,.22,.24,mats.tarTimber,0,iy,-7.32,0,0,0,1.6)
  addBox(tiltRoot,.24,.22,14.2,mats.tarTimber,-7.32,iy,-0.3,0,0,0,1.6)
  addBox(tiltRoot,.24,.22,14.2,mats.tarTimber,7.32,iy,-0.3,0,0,0,1.6)
 }
 addBox(tiltRoot,14.6,.35,2.2,mats.tarTimber,0,-1.25,-7.75,.52,0,0,1.6)

 // Worn Individual-Plank Crib Decking (real dark timber-joist gaps, varied boards, nail lines, wet starboard edge!)
 // Dark sub-deck joist bed recessed 6 cm below boards so every plank gap reads darkly!
 addBox(tiltRoot,10.4,.08,13.6,mats.tarTimber,-2.0,-.09,-0.3,0,0,0,1.8)
 addBox(tiltRoot,3.96,.08,5.15,mats.tarTimber,5.18,-.09,4.0,0,0,0,1.5)
 addBox(tiltRoot,3.96,.08,1.95,mats.tarTimber,5.18,-.09,-6.2,0,0,0,1.5)
 // Port & Center planks running east-west (z = -7.0..+6.45, 34 individual weathered planks with 2.5 cm gaps!)
 for(let pi=0;pi<35;pi++){
  const pz=-6.92+pi*.39
  const pMat=(pi===0||pi===34)?mats.deckWet:deckMats[(pi*5+1)%3]
  addBox(tiltRoot,10.42,.06,0.362,pMat,-1.98,-.03,pz,0,0,0,1.5)
  // Iron nail-line rows across the north-south sleepers
  if(pi%2===0){
   for(const nx of [-6.4,-3.6,-0.8,2.4])addBox(tiltRoot,.035,.012,.035,mats.iron,nx,.004,pz,0,0,0,0)
  }
 }
 // Starboard-South foredeck planks (leaving an open cutout for the Starboard Cellar Hatch at lx: 3.9..5.4, lz: 1.5..3.0!)
 for(let pi=0;pi<13;pi++){
  const pz=1.55+pi*.39
  const isHatchRow=(pz>=1.45&&pz<=3.05)
  const isWetEdge=(pi>=10)
  if(isHatchRow){
   // Planks framing left & right of the open cellar hatch
   addBox(tiltRoot,.68,.06,.362,mats.deckWet,3.55,-.03,pz,0,0,0,1.2)
   addBox(tiltRoot,1.65,.06,.362,mats.deckWet,6.32,-.03,pz,0,0,0,1.2)
  }else{
   addBox(tiltRoot,3.96,.06,.362,isWetEdge?mats.deckWet:deckMats[(pi+2)%3],5.18,-.03,pz,0,0,0,1.3)
  }
 }
 // Starboard-North deck planks (wet-splashed edge!)
 for(let pi=0;pi<5;pi++){
  const pz=-6.95+pi*.39
  addBox(tiltRoot,3.96,.06,.362,pi<2?mats.deckWet:deckMats[pi%3],5.18,-.03,pz,0,0,0,1.3)
 }

 // Crib perimeter timber coaming & safety railings (open at south boarding ramp lx: +0.3..+2.9!)
 const addRailSeg=(x0,z0,x1,z1)=>{
  const len=hypot(x1-x0,z1-z0),ang=Math.atan2(x1-x0,z1-z0)
  const mx=(x0+x1)/2,mz=(z0+z1)/2
  addBox(tiltRoot,.12,.14,len,mats.tarTimber,mx,.07,mz,0,ang,0,1.2)
  addBox(tiltRoot,.08,.08,len,mats.towerWhite,mx,.94,mz,0,ang,0,1.2)
  addBox(tiltRoot,.06,.06,len,mats.towerRed,mx,.50,mz,0,ang,0,1.2)
  const posts=max(2,Math.round(len/2.1)+1)
  for(let i=0;i<posts;i++){
   const t=i/(posts-1)
   addBox(tiltRoot,.10,.98,.10,mats.tarTimber,x0+(x1-x0)*t,.49,z0+(z1-z0)*t,0,0,0,1)
  }
 }
 addRailSeg(-7.05,-7.05,7.05,-7.05) // North rail
 addRailSeg(-7.05,-7.05,-7.05,6.45) // Port high rail
 addRailSeg(7.05,-7.05,7.05,6.45)   // Starboard low rail
 addRailSeg(-7.05,6.45,.25,6.45)    // South-Port rail
 addRailSeg(2.95,6.45,7.05,6.45)    // South-Starboard rail
 // Diagonal timber shoring struts bracing the overloaded starboard railing against the herring casks!
 for(const sz of [-3.6,-1.8,3.8,5.4]){
  addBox(tiltRoot,.10,1.15,.10,mats.tarTimber,6.72,.44,sz,0,0,.52,1)
 }

 // 2B. PORT HIGH-SIDE "COUNTERWEIGHT" BALLAST PILE (futile attempt to level the tower!)
 const ballast=new T.Group()
 ballast.position.set(-5.7,0,3.8)
 tiltRoot.add(ballast)
 const boulderPos=[
  [-.35,.32,.25,.75,.64,.68],[.42,.28,.35,.68,.56,.62],[0,.36,-.45,.86,.72,.78],
  [-.12,.82,.05,.72,.52,.66],[.55,.22,-.32,.56,.44,.52],[-.62,.24,-.48,.58,.48,.55]
 ]
 for(const [bx,by,bz,bw,bh,bd] of boulderPos){
  addBox(ballast,bw,bh,bd,mats.graniteDark,bx,by,bz,.06*bx,.4*bz,-.05*by,0)
 }
 addCyl(ballast,.42,.46,.16,12,mats.ironRust,.75,.08,.75,0,0,0,.8)
 addBox(ballast,.92,.10,.65,mats.ironRust,-.55,.06,.95,0,.35,0,.8)

 // 2C. HALF-SUNKEN LEANING HERRING CELLAR, OPEN HATCH & OVERLOADED CASK STACKS (THE CAUSE OF THE LEAN!)
 const cellar=new T.Group()
 cellar.position.set(0,-.68,0)
 tiltRoot.add(cellar)
 // Wet brine-soaked individual planks on the sunken cellar floor (ly = -0.68 in tiltRoot)
 for(let ci=0;ci<15;ci++){
  addBox(cellar,3.6,.06,.35,ci%3===0?mats.deckBoardC:mats.deckWet,5.0,-.03,-5.0+ci*.37,0,0,0,1.2)
 }
 // Wide weathered timber steps climbing south from cellar up to starboard-south foredeck
 for(let si=0;si<4;si++){
  addBox(cellar,2.1,.17,.36,si<2?mats.deckWet:mats.deckBoardA,4.45,.08+si*.17,.35+si*.33,0,0,0,1.1)
 }
 // OPEN HINGED STARBOARD CELLAR HATCH + DARK SUB-DECK HERRING HOLD + BARREL SKID CHUTE!
 const hatchGroup=new T.Group()
 hatchGroup.position.set(4.68,0,2.25)
 tiltRoot.add(hatchGroup)
 // Dark sub-deck vault recessed inside hatchway with 5 herring casks visibly jammed below deck!
 addBox(hatchGroup,1.42,.08,1.42,mats.darkHold,0,-.62,0,0,0,0,0)
 addBox(hatchGroup,1.46,.62,.10,mats.tarTimber,0,-.30,-.72,0,0,0,1)
 addBox(hatchGroup,1.46,.62,.10,mats.tarTimber,0,-.30,.72,0,0,0,1)
 addBox(hatchGroup,.10,.62,1.46,mats.tarTimber,-.72,-.30,0,0,0,0,1)
 addBox(hatchGroup,.10,.62,1.46,mats.tarTimber,.72,-.30,0,0,0,0,1)
 // Raised hatch coaming
 addBox(hatchGroup,1.62,.16,.12,mats.tarTimber,0,.08,-.76,0,0,0,1)
 addBox(hatchGroup,1.62,.16,.12,mats.tarTimber,0,.08,.76,0,0,0,1)
 addBox(hatchGroup,.12,.16,1.62,mats.tarTimber,-.76,.08,0,0,0,0,1)
 addBox(hatchGroup,.12,.16,1.62,mats.tarTimber,.76,.08,0,0,0,0,1)
 // Casks visibly crammed inside the open dark hold, peeking up above the lip!
 for(const [hx,hy,hz,hHoriz] of [[-.32,-.28,-.26,false],[.30,-.26,-.24,false],[-.28,-.24,.32,false],[.32,-.22,.30,false],[.02,.08,.05,true]]){
  const hCask=makeHerringCask(mats,.25,.66,hHoriz)
  hCask.position.set(hx,hy,hz)
  hatchGroup.add(hCask)
 }
 // Heavy iron-strapped plank hatch lid thrown WIDE OPEN (106 deg) on rusted hinges!
 const hatchLid=new T.Group()
 hatchLid.position.set(0,.16,.76)
 hatchLid.rotation.x=1.84 // thrown back open toward south (+Z) so north/south cameras look straight into the hold!
 for(let li=0;li<5;li++){
  addBox(hatchLid,1.52,.07,.28,li%2?mats.deckBoardA:mats.deckBoardC,0,0,-.18-li*.30,0,0,0,1.1)
 }
 for(const sx of [-.52,.52]){
  addBox(hatchLid,.10,.03,1.42,mats.ironRust,sx,.045,-.76,0,0,0,.8)
 }
 hatchGroup.add(hatchLid)
 // Twin timber barrel-skid chute beams descending from the open hatch straight into the sunken cellar!
 for(const sx of [-.24,.24]){
  addBox(tiltRoot,.10,.12,2.15,mats.cedarShim,5.32+sx,-.24,.88,-.34,0,0,1)
 }
 // Hand-painted chalk tally board bolted to cellar cheek: "SALT HERRING: 142 / STILL ROOM FOR 4 MORE"
 addBox(cellar,1.30,.64,.06,mats.tarTimber,3.38,1.12,-1.75,0,PI/2,0,1)
 const tallyPlane=new T.Mesh(new T.PlaneGeometry(1.22,.56),new T.MeshStandardMaterial({map:makeTallySignTex(),roughness:.85}))
 tallyPlane.position.set(3.42,1.12,-1.75);tallyPlane.rotation.y=PI/2
 cellar.add(tallyPlane)

 // MORE HERRING CASKS THAN SENSE! 27 tightly stacked salted-herring casks crammed onto the starboard half!
 // Bottom tier (12 casks), second tier (9 casks), third pyramid tier (4 casks), plus 2 open-headed herring casks!
 const caskSpots=[
  // Back wall outer row (bottom tier)
  [6.32,.36,-4.72,false,false],[6.32,.36,-4.02,false,false],[6.32,.36,-3.32,false,false],
  [6.32,.36,-2.62,false,false],[6.32,.36,-1.92,false,false],[6.32,.36,-1.22,false,false],
  [6.32,.36,-.52,false,false],
  // Inner cellar row (bottom tier, leaving room for cooper at x=4.25, z=-3.35 & winch at x=4.55, z=-2.4)
  [5.66,.36,-4.72,false,false],[5.66,.36,-4.02,false,false],[5.66,.36,-3.32,false,true], // open brimming herring cask!
  [5.66,.36,-1.32,false,false],[5.66,.36,-.62,false,false],
  // Second stacked tier
  [6.28,1.06,-4.38,false,false],[6.28,1.06,-3.68,false,false],[6.28,1.06,-2.98,false,false],
  [6.28,1.06,-2.28,false,false],[6.28,1.06,-1.58,false,false],[6.28,1.06,-.88,false,false],
  [5.68,1.06,-4.38,false,false],[5.68,1.06,-3.68,false,false],[5.68,1.06,-.98,false,false],
  // Third towering tier (visibly taller than the starboard rail from 150 m & hero view!)
  [6.24,1.76,-4.02,false,false],[6.24,1.76,-3.32,false,false],[6.24,1.76,-2.62,false,false],
  [6.24,1.76,-1.92,false,false]
 ]
 for(const [cx,cy,cz,horiz,openFull] of caskSpots){
  const ck=makeHerringCask(mats,.27,.70,horiz,openFull)
  ck.position.set(cx,cy,cz)
  cellar.add(ck)
 }
 // Overflow herring casks stacked right up against the starboard-south foredeck rail too!
 const deckOverflowCasks=[
  [6.35,.36,3.45,false,false],[6.35,.36,4.15,false,false],[6.35,.36,4.85,false,false],[6.35,.36,5.55,false,false],
  [5.68,.36,4.45,false,false],[5.68,.36,5.15,false,true],
  [6.32,1.06,3.80,false,false],[6.32,1.06,4.50,false,false],[6.32,1.06,5.20,false,false]
 ]
 for(const [cx,cy,cz,horiz,openFull] of deckOverflowCasks){
  const ck=makeHerringCask(mats,.27,.70,horiz,openFull)
  ck.position.set(cx,cy,cz)
  tiltRoot.add(ck)
 }
 // One loose heavy salted-herring cask in the half-sunken cellar rolling gently back-and-forth with the lake swell!
 const swellCask=makeHerringCask(mats,.27,.70,true,false)
 swellCask.position.set(5.05,.27,-.35)
 cellar.add(swellCask)

 // Co-Op Station 1: Brass Clockwork Counterweight Winch bolted to the cellar bulkhead (lx=4.55, lz=-2.4)
 const winch=new T.Group()
 winch.position.set(4.55,0,-2.4)
 cellar.add(winch)
 addBox(winch,.22,1.25,.88,mats.iron,-.52,.62,0,0,0,0,.9)
 addBox(winch,.22,1.25,.88,mats.iron,.52,.62,0,0,0,0,.9)
 addBox(winch,1.26,.14,.92,mats.tarTimber,0,.07,0,0,0,0,1)
 const winchDrum=new T.Group()
 winchDrum.position.set(0,.82,0)
 winch.add(winchDrum)
 addCyl(winchDrum,.22,.22,.96,14,mats.brass,0,0,0,0,0,PI/2,.7)
 addCyl(winchDrum,.36,.36,.08,16,mats.brass,.36,0,0,0,0,PI/2,.6)
 addBox(winchDrum,.06,.56,.06,mats.iron,.66,.22,0,0,0,0,.6)
 addCyl(winchDrum,.04,.04,.24,8,mats.cedarShim,.78,.48,0,0,0,PI/2,.6)
 const counterWeight=addCyl(winch,.20,.22,.56,12,mats.ironRust,0,.44,-.55,0,0,0,.8)
 addCyl(winch,.025,.025,2.2,6,mats.ironRust,0,1.65,-.55,0,0,0,.6)

 // 2D. ALDER HERRING SMOKEHOUSE (North-Port quadrant: lx=-4.55, lz=-4.2)
 const smokeHouse=new T.Group()
 smokeHouse.position.set(-4.55,0,-4.2)
 tiltRoot.add(smokeHouse)
 addBox(smokeHouse,3.6,2.55,.18,mats.tarTimber,0,1.28,-1.55,0,0,0,1.3)
 addBox(smokeHouse,.18,2.55,3.2,mats.tarTimber,-1.72,1.28,0,0,0,0,1.3)
 addBox(smokeHouse,.18,2.55,3.2,mats.tarTimber,1.72,1.28,0,0,0,0,1.3)
 addBox(smokeHouse,1.15,2.55,.18,mats.tarTimber,-1.22,1.28,1.55,0,0,0,1.3)
 addBox(smokeHouse,1.15,2.55,.18,mats.tarTimber,1.22,1.28,1.55,0,0,0,1.3)
 addBox(smokeHouse,1.35,.55,.18,mats.tarTimber,0,2.28,1.55,0,0,0,1.3)
 // Vertical exterior battens on smokehouse so it reads as real board-and-batten timber!
 for(let bi=-3;bi<=3;bi++){
  if(abs(bi)===0)continue
  addBox(smokeHouse,.06,2.52,.05,mats.deckBoardC,bi*.52,1.26,1.65,0,0,0,1)
 }
 addBox(smokeHouse,3.9,.12,2.15,mats.roofIron,0,2.95,-.82,.38,0,0,1.3)
 addBox(smokeHouse,3.9,.12,2.15,mats.roofIron,0,2.95,.82,-.38,0,0,1.3)
 addBox(smokeHouse,3.96,.12,.20,mats.towerRed,0,3.34,0,0,0,0,1.2)
 addCyl(smokeHouse,.15,.18,2.25,10,mats.iron,-.85,4.15,-.15,0,0,0,1)
 addCyl(smokeHouse,.26,.15,.22,10,mats.ironRust,-.85,5.34,-.15,0,0,0,.7)
 addCyl(smokeHouse,.15,.18,2.05,10,mats.iron,.85,4.05,-.15,0,0,0,1)
 addCyl(smokeHouse,.26,.15,.22,10,mats.ironRust,.85,5.14,-.15,0,0,0,.7)
 for(const rz of [-.65,.15]){
  addBox(smokeHouse,3.1,.07,.07,mats.cedarShim,0,1.78,rz,0,0,0,1)
  for(let hi=-5;hi<=5;hi++)addBox(smokeHouse,.08,.32,.04,mats.herring,hi*.26,1.56,rz,0,.2*hi,0,0)
 }
 addBox(smokeHouse,1.05,.38,.85,mats.graniteDark,0,.19,-.65,0,0,0,0)
 addBox(smokeHouse,.72,.12,.56,mats.amberEmber,0,.39,-.65,0,0,0,0)
 const shSign=new T.Mesh(new T.PlaneGeometry(2.0,.64),new T.MeshStandardMaterial({map:makeSmokehouseSignTex(),roughness:.78}))
 shSign.position.set(0,2.32,1.66)
 smokeHouse.add(shSign)
 for(let wi=0;wi<5;wi++)addCyl(smokeHouse,.07,.075,.92,7,mats.cedarShim,-2.12,.14+wi*.12,.55,PI/2,0,0,.8)

 // --- SHARED CHIMNEY SMOKE (via kit.chimneys -> src/settle/life.js -> src/flames.js burning()) ---
 const [s1x,s1y,s1z]=tiltToSite(-4.55-.85,5.42,-4.2-.15)
 const [s2x,s2y,s2z]=tiltToSite(-4.55+.85,5.22,-4.2-.15)
 const [s3x,s3y,s3z]=tiltToSite(-1.25,5.05,-1.35)
 if(kit.chimneys){
  kit.chimneys.push({x:s1x,y:s1y,z:s1z,r:.38,stoked:true})
  kit.chimneys.push({x:s2x,y:s2y,z:s2z,r:.38,stoked:true})
  kit.chimneys.push({x:s3x,y:s3y,z:s3z,r:.26,always:true})
 }
 const [fx,fy,fz]=tiltToSite(-4.55,.55,-4.85)
 lights.push({x:fx,y:fy,z:fz,power:9,colour:0xff7a28})

 // 2E. WEATHERED LEANING OCTAGONAL RED-AND-WHITE BANDED LIGHTHOUSE TOWER
 const tower=new T.Group()
 tower.name='Octagonal Banded Range Tower'
 tiltRoot.add(tower)
 // Octagonal timber plinth + worn boarded keeper's room interior floor (top ly = 0.14)
 addCyl(tower,2.85,2.95,.12,8,mats.tarTimber,0,.06,0,0,PI/8,0,1.4)
 for(let fi=-6;fi<=6;fi++){
  const fz=fi*.36
  const fw=2*sqrtClamp(2.58*2.58-fz*fz)
  if(fw>.6)addBox(tower,fw,.035,.33,deckMats[abs(fi)%3],0,.128,fz,0,0,0,1.3)
 }
 buildWeatheredTowerShell(tower,mats)
 // Dark weathered harbour-green corner pilasters accenting the octagonal ribs
 for(let i=0;i<8;i++){
  const ang=PI/8+i*(PI/4)
  const r0=2.82,r1=1.94
  const mx=sin(ang)*(r0+r1)/2,mz=cos(ang)*(r0+r1)/2
  const rib=addBox(tower,.14,9.32,.14,mats.trimGreen,mx,4.78,mz,0,0,0,1.2)
  rib.rotation.order='YXZ'
  rib.rotation.y=ang;rib.rotation.x=-Math.atan2(r0-r1,9.26)
 }
 addBox(tower,1.62,.10,.46,mats.deckBoardC,0,.06,2.92,0,0,0,1)

 // 2F. LIVED-IN 6-DEGREE KEEPER'S ROOM (ly = 0.14 inside tower)
 const room=new T.Group()
 room.position.set(0,.14,0)
 tower.add(room)
 // Timber ceiling joists & partial ceiling deck framing the open NE spiral stair hatch
 addBox(room,4.9,.12,1.6,mats.deckBoardC,0,3.16,-1.65,0,0,0,1.4)
 addBox(room,2.3,.12,2.8,mats.deckBoardC,-1.35,3.16,.65,0,0,0,1.4)
 for(const jx of [-1.75,-.75,.25,1.25]){
  addBox(room,.12,.16,4.8,mats.tarTimber,jx,3.04,0,0,0,0,1.4)
 }

 // 2F-1. CAST-IRON WOODSTOVE WITH ONE VISIBLY LONG STARBOARD LEG + GIMBALLED SOUP POT (NW: lx=-1.22, lz=-1.28)
 const stoveGroup=new T.Group()
 stoveGroup.position.set(-1.22,0,-1.28)
 room.add(stoveGroup)
 // Nailed cast-iron hearth plate lying flat on the leaning floor
 addBox(stoveGroup,1.02,.03,.92,mats.iron,0,.015,0,0,0,0,.9)
 // Counter-tilted DEAD-LEVEL stove body (+TILT!) held level by short port legs & unmistakably LONG starboard legs!
 const stoveBody=new T.Group()
 stoveBody.position.set(0,.30,0)
 stoveBody.rotation.z=+TILT
 stoveGroup.add(stoveBody)
 addBox(stoveBody,.66,.54,.58,mats.iron,0,.27,0,0,0,0,.8)
 addBox(stoveBody,.72,.05,.64,mats.iron,0,.55,0,0,0,0,.8) // lipped stove top
 addBox(stoveBody,.36,.22,.05,mats.amberEmber,0,.22,.29,0,0,0,0) // glowing grate
 addBox(stoveBody,.05,.24,.04,mats.iron,-.19,.22,.30,0,.35,0,.5) // ajar draft door
 // Two SHORT port legs (0.20 m) vs TWO VISIBLY LONG extended starboard legs (0.36 m + iron collar + granite shim!)
 for(const lz of [-.22,.22]){
  addCyl(stoveGroup,.036,.042,.24,8,mats.iron,-.26,.14,lz,0,0,0,.6) // short port leg
  addCyl(stoveGroup,.040,.048,.38,8,mats.ironRust,.26,.19,lz,0,0,0,.6) // visibly LONG extended starboard leg!
  addCyl(stoveGroup,.062,.062,.06,8,mats.brass,.26,.20,lz,0,0,0,.5) // bolted extension coupler collar
  addBox(stoveGroup,.16,.05,.16,mats.graniteDark,.26,.035,lz,0,.2,0,0) // wedged stone foot
 }
 // Iron stovepipe rising straight up from the level stove and elbowing into the tilted ceiling
 addCyl(stoveBody,.08,.085,2.55,10,mats.iron,-.12,1.82,-.14,0,0,-TILT*.4,.9)
 // WROUGHT-IRON DOUBLE GIMBAL YOKE + SWINGING CAST-IRON SOUP POT WITH GOLDEN FISH CHOWDER!
 addBox(stoveBody,.04,.42,.04,mats.ironRust,-.22,.76,.08,0,0,0,.5)
 addBox(stoveBody,.04,.42,.04,mats.ironRust,.22,.76,.08,0,0,0,.5)
 addCyl(stoveBody,.18,.18,.03,14,mats.brass,0,.84,.08,0,0,0,.5) // gimbal pivot ring
 const gimbalPot=new T.Group()
 gimbalPot.position.set(0,.84,.08)
 stoveBody.add(gimbalPot)
 addCyl(gimbalPot,.15,.13,.20,14,mats.iron,0,-.06,0,0,0,0,.7) // hanging iron pot
 addCyl(gimbalPot,.135,.135,.03,12,mats.soupGold,0,.03,0,0,0,0,0) // simmering golden fish chowder!
 addCyl(gimbalPot,.014,.014,.28,6,mats.cedarShim,.06,.11,.02,.28,0,-.42,.5) // wooden soup ladle!
 // Nailed coal scuttle & wedged firewood box beside stove
 addCyl(stoveGroup,.14,.11,.26,10,mats.ironRust,-.56,.13,.28,.12,0,0,.7)
 addBox(stoveGroup,.38,.22,.28,mats.deckBoardC,.52,.11,-.32,0,.15,0,.8)

 // 2F-2. BUNK BED WITH TALL BOLTED ANTI-ROLL LEEBOARD ALONG THE LOW STARBOARD SIDE (W-SW: lx=-1.72, lz=+0.52)
 const bunk=new T.Group()
 bunk.position.set(-1.72,0,.52)
 room.add(bunk)
 addBox(bunk,.84,.48,1.72,mats.mahogany,0,.24,0,0,0,0,1)
 // Headboard & footboard
 addBox(bunk,.88,.92,.08,mats.mahogany,0,.46,-.86,0,0,0,1)
 addBox(bunk,.88,.72,.08,mats.mahogany,0,.36,.86,0,0,0,1)
 // Tall bolted oak LEEBOARD running the entire length of the low starboard edge (x = +0.42) so Murdoch stays in bed!
 addBox(bunk,.07,.40,1.72,mats.cedarShim,.41,.68,0,0,0,0,1)
 for(const bz of [-.68,-.22,.22,.68])addBox(bunk,.09,.045,.045,mats.iron,.41,.68,bz,0,0,0,0) // iron bolt heads!
 // Mattress, folded wool blanket, and linen pillow wedged hard against the leeboard!
 addBox(bunk,.74,.14,1.62,mats.linenPillow,-.02,.54,0,0,0,0,.7)
 addBox(bunk,.72,.10,1.12,mats.woolBlanket,-.01,.62,.20,0,0,0,.6)
 addBox(bunk,.34,.15,.46,mats.linenPillow,.16,.66,-.52,0,.14,-.08,.5)
 // Nailed wooden shoe-cleat box tucked underneath bunk
 addBox(bunk,.42,.18,.34,mats.deckBoardA,.12,.09,.15,0,0,0,.8)

 // 2F-3. FRAMED PICTURE HUNG STRICTLY PLUMB (+6 DEG -> LOOKS CROOKED!) + TILTED SHELF OF ROLLED THINGS (North wall!)
 // Placed on solid Dead-North wall (lz = -2.36, lx = -0.32) — straight ahead when looking in from the doorway!
 const picGroup=new T.Group()
 picGroup.position.set(-.32,2.04,-2.36)
 // Brass nail in tilted wall + picture frame counter-rotated +TILT so it hangs strictly plumb & visibly crooked!
 addCyl(picGroup,.022,.022,.06,8,mats.brass,0,.36,-.02,PI/2,0,0,0)
 const picHang=new T.Group()
 picHang.position.set(0,.36,0)
 picHang.rotation.z=+TILT // HANGS TRUE TO GRAVITY -> LOOKS 6 DEG CROOKED AGAINST THE LEANING WALL!
 picGroup.add(picHang)
 // Inverted-V brass hanging wire
 addBox(picHang,.012,.22,.012,mats.brass,-.14,-.08,0,0,0,-1.0,0)
 addBox(picHang,.012,.22,.012,mats.brass,.14,-.08,0,0,0,1.0,0)
 // Carved mahogany frame + painted miniature canvas of the Range Light standing straight
 addBox(picHang,.68,.82,.05,mats.mahogany,0,-.50,0,0,0,0,.8)
 const picFace=new T.Mesh(new T.PlaneGeometry(.56,.70),new T.MeshStandardMaterial({map:makeCrookedPictureTex(),roughness:.62}))
 picFace.position.set(0,-.50,.028)
 picHang.add(picFace)
 room.add(picGroup)

 // ONE TILTED WALL SHELF OF THINGS THAT ALL ROLLED/SLID TO THE LOW STARBOARD END! (North wall, below crooked picture)
 const shelf=new T.Group()
 shelf.position.set(-.32,1.26,-2.28) // mounted square to leaning wall -> slopes 6 deg down to +X!
 room.add(shelf)
 addBox(shelf,1.32,.05,.24,mats.cedarShim,0,0,0,0,0,0,1)
 // Brass brackets + tall vertical end-stop cleat at the low starboard end (x = +0.64)
 addBox(shelf,.05,.18,.20,mats.iron,-.52,-.11,-.02,0,0,0,.5)
 addBox(shelf,.05,.18,.20,mats.iron,.52,-.11,-.02,0,0,0,.5)
 addBox(shelf,.05,.24,.24,mats.cedarShim,.65,.12,0,0,0,0,.7)
 // Left 70% of shelf is completely BARE, while ALL 7 objects are jammed chaotically against the starboard end-stop!
 addCyl(shelf,.055,.055,.16,10,mats.enamelBlue,.55,.105,0,0,0,0,.5)           // jammed enamel mug
 addCyl(shelf,.048,.048,.19,10,mats.brineGlass,.44,.12,.03,0,0,-.06,.5)       // leaning spice jar
 addCyl(shelf,.058,.058,.14,10,mats.brass,.33,.095,-.02,0,0,-.10,.5)          // brass oil can
 addBox(shelf,.11,.08,.14,mats.towerRed,.53,.22,-.02,0,.18,-.22,.5)           // precariously stacked tin on top!
 addBox(shelf,.10,.14,.09,mats.trimGreen,.22,.095,.02,0,-.12,-.16,.5)         // slid wooden matchbox
 addCyl(shelf,.032,.032,.22,8,mats.linenPillow,.41,.22,.04,PI/2,.25,-.15,.5)  // rolled chart wedged on top
 addCyl(shelf,.045,.045,.12,8,mats.ironRust,.12,.085,-.03,0,0,-.28,.5)        // tipped pepper tin mid-slide!

 // 2F-4. THINGS HUNG PLUMB FROM WALL HOOKS (SW wall i=7) + LOW-CORNER SLIDE PILE (SE corner lx=+1.68, lz=+1.18)
 const hookWall=new T.Group()
 hookWall.position.set(-1.55,1.88,1.72);hookWall.rotation.y=-PI/4
 room.add(hookWall)
 addBox(hookWall,.96,.12,.05,mats.cedarShim,0,0,0,0,0,0,1)
 // Plumb-hanging yellow oilskin coat, coiled hemp rope, and iron skillet (cant +TILT away from wall!)
 const coatHang=new T.Group();coatHang.position.set(-.28,-.02,.06);coatHang.rotation.z=+TILT
 // Flared yellow oilskin slicker coat with draped shoulders, two hanging sleeves, collar & brass buttons + sou'wester brim
 addCyl(coatHang,.14,.23,.68,10,mats.oilskin,0,-.38,0,0,0,0,.6)
 addCyl(coatHang,.055,.065,.46,8,mats.oilskin,-.17,-.32,.01,0,0,.16,.5)
 addCyl(coatHang,.055,.065,.46,8,mats.oilskin,.17,-.32,.01,0,0,-.16,.5)
 addCyl(coatHang,.09,.12,.08,10,mats.tarTimber,0,-.04,0,0,0,0,.5)
 for(let bi=0;bi<4;bi++)addCyl(coatHang,.014,.014,.02,6,mats.brass,0,-.16-bi*.12,.14+bi*.018,PI/2,0,0,0)
 addCyl(coatHang,.12,.22,.10,12,mats.oilskin,0,.07,.02,.18,0,0,.5) // wide-brimmed sou'wester hat on top peg
 hookWall.add(coatHang)
 const ropeHang=new T.Group();ropeHang.position.set(.08,-.02,.06);ropeHang.rotation.z=+TILT
 addCyl(ropeHang,.14,.14,.06,12,mats.ropeMat,0,-.18,0,PI/2,0,0,.4)
 hookWall.add(ropeHang)
 const panHang=new T.Group();panHang.position.set(.34,-.02,.06);panHang.rotation.z=+TILT
 addBox(panHang,.035,.22,.02,mats.iron,0,-.12,0,0,0,0,.5)
 addCyl(panHang,.14,.13,.045,12,mats.iron,0,-.32,0,PI/2,0,0,.6)
 hookWall.add(panHang)

 // Low-Corner Slide Pile (SE low corner: everything unnailed has slid right down to starboard!)
 const lowPile=new T.Group()
 lowPile.position.set(1.62,0,1.18)
 room.add(lowPile)
 // Tipped 3-legged wooden stool wedged against baseboard
 const tippedStool=new T.Group();tippedStool.position.set(.12,.22,-.08);tippedStool.rotation.set(.32,.45,1.18)
 addCyl(tippedStool,.19,.19,.05,12,mats.deckBoardA,0,.38,0,0,0,0,.8)
 for(let li=0;li<3;li++){const a=li*2*PI/3;addCyl(tippedStool,.025,.028,.38,6,mats.cedarShim,sin(a)*.12,.19,cos(a)*.12,0,0,0,.6)}
 lowPile.add(tippedStool)
 // Bunched-up rolled rag rug + overturned boot + loose salt-pork tins + enamel bucket in the low corner
 addCyl(lowPile,.11,.11,.78,10,mats.woolBlanket,-.12,.11,.36,PI/2,.42,0,.6)
 addCyl(lowPile,.14,.11,.26,10,mats.enamelBlue,.26,.14,.32,.95,-.35,.25,.6)
 addCyl(lowPile,.06,.06,.14,10,mats.towerRed,-.28,.07,.06,0,0,PI/2,.5)
 addCyl(lowPile,.055,.055,.13,10,mats.brass,-.18,.06,-.18,PI/2,.4,0,.5)
 addBox(lowPile,.12,.22,.28,mats.tarTimber,.06,.11,.54,.15,.6,.85,.6) // overturned rubber boot

 // 2F-5. THE SHIMMED DEAD-LEVEL KITCHEN TABLE + MURDOCH'S "TRUE" SPIRIT LEVEL (lx=-0.26, lz=+0.78)
 const tableGroup=new T.Group()
 tableGroup.position.set(-.26,0,.78)
 room.add(tableGroup)
 const levelTop=new T.Group()
 levelTop.position.set(0,.82,0)
 levelTop.rotation.z=+TILT
 tableGroup.add(levelTop)
 addBox(levelTop,1.52,.08,.94,mats.mahogany,0,0,0,0,0,0,1)
 addBox(levelTop,1.38,.10,.82,mats.mahogany,0,-.08,0,0,0,0,1)
 for(const lz of [-.35,.35]){
  addBox(tableGroup,.08,.74,.08,mats.mahogany,-.62,.37,lz,0,0,0,.8)
  addBox(tableGroup,.08,.72,.08,mats.mahogany,.62,.52,lz,0,0,0,.8)
  addBox(tableGroup,.22,.05,.18,mats.graniteDark,.62,.025,lz,0,0,0,0)
  addBox(tableGroup,.20,.055,.16,mats.trimGreen,.62,.078,lz,0,.25,0,.7) // green ledger book
  addBox(tableGroup,.22,.045,.15,mats.cedarShim,.62,.128,lz,0,-.12,.06,.7)
  addBox(tableGroup,.18,.040,.14,mats.cedarShim,.62,.168,lz,0,.18,-.04,.7)
 }
 // Dead-level tabletop props: blue enamel teapot, two mugs (one inside a nailed cedar cup-cleat!), & Spirit Level!
 // Blue enamel teapot with domed lid, knob, curved spout & arched handle + two handled tin mugs!
 addCyl(levelTop,.10,.14,.18,14,mats.enamelBlue,-.38,.13,-.10,0,0,0,0)
 addCyl(levelTop,.04,.10,.05,12,mats.enamelBlue,-.38,.245,-.10,0,0,0,0)
 addCyl(levelTop,.02,.02,.03,8,mats.brass,-.38,.28,-.10,0,0,0,0)
 addCyl(levelTop,.018,.028,.15,8,mats.enamelBlue,-.26,.17,-.10,0,0,-.68,0) // spout
 addBox(levelTop,.06,.11,.02,mats.enamelBlue,-.50,.14,-.10,0,0,0,0) // handle
 addCyl(levelTop,.055,.055,.11,10,mats.enamelBlue,-.10,.095,.18,0,0,0,0)
 addBox(levelTop,.04,.07,.018,mats.enamelBlue,-.04,.095,.18,0,0,0,0)
 addBox(levelTop,.16,.04,.16,mats.cedarShim,-.10,.055,.18,0,0,0,.5) // nailed mug anti-slide cleat!
 addCyl(levelTop,.055,.055,.11,10,mats.enamelBlue,.44,.095,-.18,0,0,0,0)
 addBox(levelTop,.04,.07,.018,mats.enamelBlue,.50,.095,-.18,0,0,0,0)
 const spiritLevel=new T.Mesh(
  new T.BoxGeometry(.54,.065,.055),
  [mats.brass,mats.brass,new T.MeshStandardMaterial({map:makeSpiritLevelTex(),roughness:.38}),mats.mahogany,new T.MeshStandardMaterial({map:makeSpiritLevelTex(),roughness:.38}),mats.mahogany]
 )
 spiritLevel.position.set(.18,.075,.22);spiritLevel.rotation.y=-.16
 levelTop.add(spiritLevel)
 // Warm keeper's room lamp + gentle window-bounce interior fill light
 const [klx,kly,klz]=tiltToSite(0,2.72,-.15)
 b.lamp(klx,kly,klz,.7,{glow:1.1})
 lights.push({x:klx,y:kly,z:klz,power:12,colour:0xffd08c})
 const [wlx,wly,wlz]=tiltToSite(-1.35,1.65,.15)
 lights.push({x:wlx,y:wly,z:wlz,power:7,colour:0xfff0d4})

 // 2G. PROPER INTERIOR SPIRAL STAIRCASE (NEWEL POST + HELICAL OUTER STRINGER + RISERS + HEMP HAND-ROPE!)
 const stairX=.82,stairZ=-.82,stairTurns=2.5,stairStart=0.4,stairY0=.24,stairY1=9.40
 // Substantial turned timber central newel post + wrought-iron collar bands + brass gallery finial
 addCyl(tower,.15,.17,10.3,12,mats.tarTimber,stairX,5.25,stairZ,0,0,0,1.2)
 for(let ry=1.0;ry<=9.5;ry+=1.4)addCyl(tower,.175,.175,.07,12,mats.iron,stairX,ry,stairZ,0,0,0,.6)
 const finial=new T.Mesh(new T.SphereGeometry(.17,10,8),mats.brass)
 finial.position.set(stairX,10.48,stairZ);tower.add(finial)
 // Continuous helical outer laminated plank stringer connecting EVERY tread outer edge!
 tower.add(buildHelixRibbon(stairX,stairZ,1.06,stairY0,stairY1,stairStart,stairTurns,.25,.08,96,mats.deckBoardA))
 // 34 solid timber treads + under-tread riser boards mortised between central post & outer stringer (ZERO floating treads!)
 const totalTreads=34
 for(let ti=0;ti<totalTreads;ti++){
  const u=ti/totalTreads
  const ang=stairStart+u*stairTurns*PI*2
  const ty=stairY0+.08+u*(stairY1-stairY0-.08)
  const tread=addBox(tower,.96,.065,.34,ti%2?mats.deckBoardA:mats.cedarShim,stairX+sin(ang)*.58,ty,stairZ+cos(ang)*.58,0,ang+PI/2,0,1)
  // Solid riser/gusset board beneath each tread joining inner post to outer stringer
  addBox(tower,.92,.22,.05,mats.deckBoardC,stairX+sin(ang)*.56,ty-.13,stairZ+cos(ang)*.56,0,ang+PI/2,0,1)
  // Iron stanchion baluster rising from the outer stringer every 2 treads to carry the hemp hand-rope
  if(ti%2===0){
   addCyl(tower,.024,.028,.96,6,mats.iron,stairX+sin(ang)*1.06,ty+.48,stairZ+cos(ang)*1.06,0,0,0,.6)
  }
 }
 // Continuous 3-strand twisted hemp hand-rope spiralling through the stanchions (src/cordage.js)!
 tower.add(buildHelixRope(stairX,stairZ,1.06,stairY0+1.0,stairY1+.96,stairStart,stairTurns,.032,120,mats.ropeMat))

 // 2H. LEANING OCTAGONAL LANTERN GALLERY & ROTATING FRESNEL LANTERN HOUSE (ly = 9.40)
 const gallery=new T.Group()
 gallery.position.set(0,9.40,0)
 tiltRoot.add(gallery)
 addCyl(gallery,2.72,2.45,.26,8,mats.towerRed,0,-.13,0,0,PI/8,0,1.4)
 addCyl(gallery,2.66,2.66,.08,8,mats.deckBoardC,0,.04,0,0,PI/8,0,1.4)
 // Rusted cast-iron corbel brackets beneath gallery deck (source of the weeping rust runs!)
 for(let i=0;i<8;i++){
  const a=i*(PI/4)
  addBox(gallery,.12,.42,.56,mats.ironRust,sin(a)*2.28,-.36,cos(a)*2.28,0,a,0,.7)
 }
 for(let i=0;i<8;i++){
  const a0=PI/8+i*(PI/4),a1=a0+PI/4,r=2.56
  const x0=sin(a0)*r,z0=cos(a0)*r,x1=sin(a1)*r,z1=cos(a1)*r
  const len=hypot(x1-x0,z1-z0),ang=Math.atan2(x1-x0,z1-z0)
  addCyl(gallery,.045,.045,1.06,6,mats.iron,x0,.53,z0,0,0,0,.8)
  addBox(gallery,.05,.05,len,mats.iron,(x0+x1)/2,1.04,(z0+z1)/2,0,ang,0,.8)
  addBox(gallery,.04,.04,len,mats.towerWhite,(x0+x1)/2,.56,(z0+z1)/2,0,ang,0,.8)
 }
 addCyl(gallery,1.46,1.52,.92,8,mats.towerRed,0,.46,0,0,PI/8,0,1.2)
 addCyl(gallery,1.42,1.42,1.72,8,mats.glass,0,1.78,0,0,PI/8,0,0)
 for(let i=0;i<8;i++){
  const a=PI/8+i*(PI/4)
  addCyl(gallery,.04,.04,1.82,6,mats.brass,sin(a)*1.42,1.78,cos(a)*1.42,0,0,0,.6)
 }
 addCyl(gallery,.38,1.56,.96,8,mats.towerRed,0,3.12,0,0,PI/8,0,1.2)
 const ventBall=new T.Mesh(new T.SphereGeometry(.26,12,10),mats.brass)
 ventBall.position.set(0,3.72,0);gallery.add(ventBall)
 addCyl(gallery,.02,.04,.95,6,mats.brass,0,4.32,0,0,0,0,.5)

 // Rotating Brass Fresnel Prism Assembly tracked by shared src/beacons.js!
 const fresnel=new T.Group()
 fresnel.position.set(0,1.78,0)
 gallery.add(fresnel)
 addCyl(fresnel,.54,.54,.14,12,mats.brass,0,-.56,0,0,0,0,.6)
 addCyl(fresnel,.48,.48,.12,12,mats.brass,0,.56,0,0,0,0,.6)
 for(let fi=0;fi<4;fi++){
  const a=fi*(PI/2)
  const bull=new T.Mesh(new T.CylinderGeometry(.32,.32,.18,12),fi%2===0?mats.fresnelWhite:mats.fresnelRed)
  bull.position.set(sin(a)*.52,0,cos(a)*.52)
  bull.rotation.order='YXZ';bull.rotation.y=a;bull.rotation.x=PI/2
  fresnel.add(bull)
  addBox(fresnel,.06,1.08,.06,mats.brass,sin(a+PI/4)*.56,0,cos(a+PI/4)*.56,0,0,0,.6)
 }
 const fresnelCore=addCyl(fresnel,.20,.24,.48,10,mats.fresnelWhite,0,0,0,0,0,0,0)
 const untrackLens=trackLens(site,fresnelCore)
 const [glx,gly,glz]=tiltToSite(0,11.18,0)
 lights.push({x:glx,y:gly,z:glz,power:16,colour:0xffe4a8})

 // Co-Op Station 2 on the south gallery deck: Brass Fresnel Brake Lever & Hand-Pumped Reed Foghorn
 const brakeStand=new T.Group()
 brakeStand.position.set(.25,0,1.92)
 gallery.add(brakeStand)
 addBox(brakeStand,.42,.74,.38,mats.iron,0,.37,0,0,0,0,.8)
 const brakeLever=new T.Group()
 brakeLever.position.set(0,.74,0);brakeStand.add(brakeLever)
 addCyl(brakeLever,.03,.03,.58,8,mats.brass,0,.28,0,0,0,.32,.5)
 const leverKnob=new T.Mesh(new T.SphereGeometry(.07,10,8),mats.towerRed)
 leverKnob.position.set(-.18,.54,0);brakeLever.add(leverKnob)
 addBox(brakeStand,.52,.36,.44,mats.mahogany,-.72,.28,0,0,0,0,.8)
 addCyl(brakeStand,.24,.06,.78,12,mats.brass,-.72,.58,.36,PI/2-.18,0,0,.6)

 // --- 3. STRICTLY VERTICAL GIANT BRASS PLUMB-BOB & LEVEL SIGNBOARD ---
 const [pbx,pby,pbz]=tiltToSite(2.38,9.40,1.10)
 const plumbGroup=new T.Group()
 plumbGroup.position.set(pbx,pby,pbz)
 root.add(plumbGroup)
 addCyl(plumbGroup,.016,.016,5.85,6,mats.ropeMat,0,-2.92,0,0,0,0,.4)
 addCyl(plumbGroup,.24,.01,.68,14,mats.brass,0,-6.18,0,0,0,0,.6)
 addCyl(plumbGroup,.26,.24,.10,14,mats.brass,0,-5.82,0,0,0,0,.6)
 // Cheeky "TRUE PLUMB <-- LINE" placard bolted to leaning tower beside the gap
 addBox(tiltRoot,1.20,.62,.06,mats.tarTimber,2.58,4.45,1.24,0,1.12,0,1)
 const vMark=new T.Mesh(new T.PlaneGeometry(1.12,.54),new T.MeshStandardMaterial({map:makeVerticalMarkTex(),roughness:.76}))
 vMark.position.set(2.63,4.45,1.27);vMark.rotation.y=1.12
 tiltRoot.add(vMark)
 // Level hand-painted signboard: "TOWER IS PLUMB / CHECK YOUR KEEL"
 const signGroup=new T.Group()
 const [sgx,sgy,sgz]=tiltToSite(-2.5,0,6.42)
 signGroup.position.set(sgx,sgy,sgz)
 root.add(signGroup)
 addBox(signGroup,.11,2.05,.11,mats.tarTimber,-1.18,1.02,0,0,0,0,1)
 addBox(signGroup,.11,2.05,.11,mats.tarTimber,1.18,1.02,0,0,0,0,1)
 addBox(signGroup,2.62,1.18,.09,mats.tarTimber,0,1.56,0,0,0,0,1)
 const signFace=new T.Mesh(new T.PlaneGeometry(2.48,1.08),new T.MeshStandardMaterial({map:makePlumbSignTex(),roughness:.74}))
 signFace.position.set(0,1.56,.055);signGroup.add(signFace)

 // --- 4. LIVE 6-DEGREE ROLLING PHYSICS (FOREDECK KEG, KEEPER'S ROOM OIL TIN & BRINE BOTTLE) ---
 const rollingKeg=makeHerringCask(mats,.27,.72,true,false)
 rollingKeg.name='Runaway Herring Keg'
 root.add(rollingKeg)
 const kegState={x:-2.6,vx:0.15,rot:0,r:0.27,z:3.65,xMin:-3.8,xMax:4.25,nudgeTimer:3.5,lastShoveCount:0}

 const rollingTin=new T.Group()
 addCyl(rollingTin,.105,.105,.28,12,mats.brass,0,0,0,PI/2,0,0,.5)
 addCyl(rollingTin,.03,.03,.07,8,mats.copper,0,0,.17,PI/2,0,0,.4)
 root.add(rollingTin)
 const tinState={x:-0.25,vx:0.1,rot:0,r:0.105,z:1.68,xMin:-1.35,xMax:1.45,nudgeTimer:2.0}

 const rollingBottle=new T.Group()
 addCyl(rollingBottle,.072,.072,.26,10,mats.brineGlass,0,0,0,PI/2,0,0,0)
 addCyl(rollingBottle,.026,.042,.11,8,mats.brineGlass,0,0,.18,PI/2,0,0,0)
 addCyl(rollingBottle,.022,.024,.04,8,mats.cedarShim,0,0,.25,PI/2,0,0,.4)
 root.add(rollingBottle)
 const bottleState={x:-1.0,vx:0.05,rot:0,r:0.072,z:-0.55,xMin:-1.35,xMax:1.35,nudgeTimer:5.2}

 const G_ROLL=9.81*SIN_T/1.5
 function stepRoller(st,mesh,baseY,dt,playerLocal,forceShove){
  if(forceShove)st.vx=-2.55
  if(playerLocal){
   const dx=playerLocal.x-st.x,dz=playerLocal.z-st.z
   if(hypot(dx,dz)<.92&&abs(st.vx)<.85&&dx>-0.25){st.vx=-2.35;st.nudgeTimer=14}
  }
  st.nudgeTimer-=dt
  if(st.nudgeTimer<=0){st.x=st.xMin+0.35;st.vx=0.22;st.nudgeTimer=13.5}
  st.vx+=G_ROLL*dt
  st.vx*=Math.exp(-.14*dt)
  st.x+=st.vx*dt
  if(st.x>=st.xMax){st.x=st.xMax;st.vx=abs(st.vx)>.28?-st.vx*.34:0}
  else if(st.x<=st.xMin){st.x=st.xMin;st.vx=abs(st.vx)*.22}
  st.rot-=st.vx*dt/st.r
  mesh.position.set(st.x,leanY(baseY,st.x)+st.r/COS_T,st.z)
  mesh.rotation.set(0,0,st.rot)
 }

 // --- 5. ROCK-MEETS-WATER: WET GRANITE BOULDERS, COBBLE SCOUR & DRAPED LAKE WEED ---
 const shoreGroup=new T.Group()
 shoreGroup.name='Waterline Weed Scour & Wet Rocks'
 root.add(shoreGroup)
 const wRng=seeded(4109)
 // Organic wave-rounded Canadian Shield granite boulders (displaced DodecahedronGeometry, ZERO blocky tiles!)
 const addShieldBoulder=(x,y,z,rx,ry,rz,seedOff)=>{
  const geo=new T.DodecahedronGeometry(1,1)
  const pos=geo.attributes.position,br=seeded(4109+seedOff)
  const cache=new Map()
  for(let i=0;i<pos.count;i++){
   const px=pos.getX(i),py=pos.getY(i),pz=pos.getZ(i)
   const k=Math.round(px*50)+','+Math.round(py*50)+','+Math.round(pz*50)
   let jitter=cache.get(k)
   if(jitter===undefined){jitter=.78+br()*.42;cache.set(k,jitter)}
   pos.setXYZ(i,px*rx*jitter,py*ry*jitter,pz*rz*jitter)
  }
  geo.computeVertexNormals()
  const m=new T.Mesh(geo,mats.graniteDark)
  m.position.set(x,y,z);m.rotation.set((br()-.5)*.25,br()*PI,(br()-.5)*.25)
  m.castShadow=true;m.receiveShadow=true
  shoreGroup.add(m)
 }
 const shoreRocks=[
  [-8.3,.02,4.4,1.15,.44,.95],[-8.9,-.06,1.3,1.35,.40,1.12],[-8.1,-.04,-2.5,1.08,.42,.98],
  [-7.5,.00,6.9,1.22,.38,1.05],[-6.1,-.03,8.5,1.10,.36,.92],[-9.5,.08,7.3,1.30,.48,1.10],
  [-7.7,-.08,-6.2,1.15,.38,1.02],[7.65,-.16,3.0,.82,.32,.78],[7.55,-.18,-3.6,.88,.30,.82]
 ]
 shoreRocks.forEach((r,i)=>addShieldBoulder(r[0],r[1],r[2],r[3],r[4],r[5],i*31))
 // Half-submerged wave-scoured granite cobble clusters bridging islet, crib & west wharf nose!
 for(let ci=0;ci<28;ci++){
  const side=ci<20?-1:1
  const cx=side<0?-6.0-wRng()*3.8:7.35+wRng()*.85
  const cz=side<0?4.5+wRng()*7.2:-6.0+wRng()*11.8
  addShieldBoulder(cx,-.09+wRng()*.12,cz,.24+wRng()*.34,.12+wRng()*.14,.22+wRng()*.32,900+ci*17)
 }
 // Natural clustered & curved dark-olive lake-weed fronds hugging closely along the wet crib waterline & boulders!
 const weedFronds=[]
 const weedShape=new T.Shape()
 weedShape.moveTo(0,0)
 weedShape.quadraticCurveTo(.06,.22,.02,.48)
 weedShape.quadraticCurveTo(-.03,.70,.01,.92)
 weedShape.quadraticCurveTo(-.06,.64,-.04,.34)
 weedShape.quadraticCurveTo(-.05,.12,0,0)
 const weedGeo=new T.ShapeGeometry(weedShape,5)
 const addWeedCluster=(x,z,alongYaw)=>{
  const count=2+Math.floor(wRng()*3)
  for(let k=0;k<count;k++){
   const sc=.38+wRng()*.52
   const m=new T.Mesh(weedGeo,wRng()>.5?mats.weedOlive:mats.weedKelp)
   m.scale.set(sc*.85,sc,1)
   m.position.set(x+(wRng()-.5)*.28,.015+wRng()*.04,z+(wRng()-.5)*.28)
   const baseYaw=alongYaw+(wRng()-.5)*.95
   m.rotation.order='YXZ'
   m.rotation.set(-PI/2+.10+wRng()*.14,baseYaw,0)
   shoreGroup.add(m)
   weedFronds.push({m,baseYaw,ph:wRng()*PI*2})
  }
 }
 // Irregular organic patches hugging the crib waterline & wharf pilings (NOT evenly spaced comb teeth!)
 const weedSpots=[
  [-6.2,6.78,.3],[-3.8,6.80,.2],[-1.1,6.76,-.2],[2.8,6.78,.4],[5.6,6.76,-.3],
  [7.36,4.8,1.4],[7.38,1.6,1.7],[7.36,-1.2,1.5],[7.38,-4.5,1.6],
  [-7.36,4.5,-1.5],[-7.38,0.8,-1.7],[-7.36,-3.2,-1.4],
  [-4.6,9.4,.8],[-4.9,11.5,-.4],[-3.2,12.7,.2],[1.4,12.8,-.3],[5.5,12.3,.5],[6.9,11.2,1.2]
 ]
 for(const [wx,wz,ang] of weedSpots)addWeedCluster(wx,wz,ang)

 // Lacy wave-broken foam collar breaking organically around crib, shoal & wharf
 function makeLacyFoamTex(seed){
  if(!hasDom)return null
  const cv=document.createElement('canvas')
  cv.width=256;cv.height=256
  const c=cv.getContext('2d'),rng=seeded(seed)
  c.clearRect(0,0,256,256)
  for(let i=0;i<150;i++){
   const ang=rng()*PI*2,rad=84+(rng()-.5)*32
   const x=128+cos(ang)*rad,y=128+sin(ang)*rad,rr=5+rng()*15
   const g=c.createRadialGradient(x,y,0,x,y,rr)
   g.addColorStop(0,'rgba(245,250,255,0.42)')
   g.addColorStop(.55,'rgba(232,244,252,0.18)')
   g.addColorStop(1,'rgba(220,238,248,0)')
   c.fillStyle=g;c.beginPath();c.arc(x,y,rr,0,PI*2);c.fill()
  }
  const tex=new T.CanvasTexture(cv)
  tex.colorSpace=T.SRGBColorSpace
  return tex
 }
 const foamTexA=makeLacyFoamTex(911),foamTexB=makeLacyFoamTex(1933)
 const matFoamA=new T.MeshBasicMaterial({map:foamTexA,transparent:true,opacity:.14,depthWrite:false,side:T.DoubleSide})
 const matFoamB=new T.MeshBasicMaterial({map:foamTexB,transparent:true,opacity:.10,depthWrite:false,side:T.DoubleSide})
 const foamA=new T.Mesh(new T.PlaneGeometry(17.8,17.8),matFoamA)
 foamA.rotation.x=-PI/2;foamA.position.set(0,.04,-0.3);foamA.renderOrder=2
 const foamB=new T.Mesh(new T.PlaneGeometry(19.0,19.0),matFoamB)
 foamB.rotation.x=-PI/2;foamB.position.set(0,.05,-0.3);foamB.renderOrder=2
 root.add(foamA,foamB)

 // --- 6. LIVE PER-FRAME TICK (Fresnel sweep, plumb-bob, gimballed soup pot, swell cask, rolling physics, weed & foam) ---
 // NOTE: Crew (ballast fisher, fire tender, cooper) live in shared/population.js — ZERO throng.add here!
 let prevT=null
 const prevTurn=kit.turn
 kit.turn=env=>{
  prevTurn?.(env)
  const {t=0,g,state,night=0}=env||{}
  const dt=min(.05,max(.001,prevT==null?.016:t-prevT))
  prevT=t
  const dusk=max(0,min(1,night*1.25))
  const open=state?.open??g?.w?.province?.sites?.open??{}
  const stMap=state?.state??g?.w?.province?.sites?.state??{}
  const redActive=!!open[site.id+'.rlight-brake']
  const winchDone=!!open[site.id+'.rlight-winch']
  const shoveCount=stMap[site.id+'.rlight-keg']||0
  const shovedNow=shoveCount!==kegState.lastShoveCount
  kegState.lastShoveCount=shoveCount

  fresnel.rotation.y=t*(redActive?1.15:0.32)
  winchDrum.rotation.x=t*(winchDone?1.4:0.18)
  counterWeight.position.y=winchDone?1.35:0.44+.06*sin(t*.8)
  brakeLever.rotation.z=redActive?-0.52:0.28
  // Gentle South Bay breeze on strictly vertical brass plumb-bob
  plumbGroup.rotation.z=.018*sin(t*1.15)+.008*sin(t*2.4)
  plumbGroup.rotation.x=.014*cos(t*.92)
  // Subtle simmer-rock on the gimballed cast-iron soup pot inside the keeper's room
  gimbalPot.rotation.z=.045*sin(t*1.7)
  gimbalPot.rotation.x=.028*cos(t*1.3)
  // Loose salted-herring cask in the half-sunken cellar rolling gently back-and-forth with the lake swell!
  const swell=sin(t*.95)*.22+sin(t*1.85)*.05
  swellCask.position.x=5.05+swell
  swellCask.rotation.z=-swell/.27

  let pLocal=null
  const pl=g?.player||g?.p
  if(pl&&Number.isFinite(pl.x)&&Number.isFinite(pl.z)){
   const dx=pl.x-site.x,dz=pl.z-site.z
   if(hypot(dx,dz)<24)pLocal={x:dx,z:dz}
  }
  stepRoller(kegState,rollingKeg,CRIB_Y0,dt,pLocal,shovedNow)
  stepRoller(tinState,rollingTin,CRIB_Y0+.14/COS_T,dt,pLocal,false)
  stepRoller(bottleState,rollingBottle,CRIB_Y0+.14/COS_T,dt,pLocal,false)

  // Gentle swell sway on waterline lake-weed fronds
  for(const wf of weedFronds){
   wf.m.rotation.y=wf.baseYaw+.22*sin(t*1.35+wf.ph)
  }
  // Softly fade window daylight shafts at dusk/night
  mats.dayShaft.opacity=.09*(1-dusk*.92)

  // Lacy wave-broken foam shifting gently with waves and cooling softly at dusk
  const fR=.95-dusk*.56,fG=.98-dusk*.50,fB=1.0-dusk*.42
  foamA.position.set(sin(t*1.25)*.18,.04+sin(t*1.8)*.02,-0.3+cos(t*1.1)*.16)
  matFoamA.color.setRGB(fR,fG,fB)
  matFoamA.opacity=(.12+.06*(.5+.5*sin(t*1.5)))*(1-dusk*.55)
  foamB.position.set(cos(t*1.05+1.2)*.22,.05+cos(t*1.5+.7)*.02,-0.3+sin(t*1.2+1.8)*.18)
  matFoamB.color.setRGB(fR*.96,fG*.97,fB)
  matFoamB.opacity=(.09+.05*(.5+.5*cos(t*1.35+1.4)))*(1-dusk*.55)
 }

 onKitClose(kit,()=>{
  untrackLens?.()
  foamTexA?.dispose();foamTexB?.dispose();matFoamA.dispose();matFoamB.dispose()
 })

 // Initialize rollers cleanly on frame 0
 stepRoller(kegState,rollingKeg,CRIB_Y0,.016,null,false)
 stepRoller(tinState,rollingTin,CRIB_Y0+.14/COS_T,.016,null,false)
 stepRoller(bottleState,rollingBottle,CRIB_Y0+.14/COS_T,.016,null,false)

 // Register shared granite block into Mason
 b.box(stoneKey,0xb9aca1,0,-.5,-0.3,1.2,.2,1.2)
}

function sqrtClamp(v){return v>0?Math.sqrt(v):0}

registerProp('listing-range-light',buildListingRangeLight)

// Distant batched Mason stand-in (<= 3 draw calls!) — unmistakable 6-deg tilted red-and-white tower from 150+ m!
export function distantListingRangeLight(m,s){
 if(s.id!=='listing-range-light')return
 // Granite crib base anchored in Lower South Bay (uses palette.granite with vertex colors!)
 m.box('granite',0xb9aca1,0,.35,-0.3,14.2,2.6,13.6)
 // 6-deg starboard-leaning banded octagonal tower shaft built as stepped leaning bands
 const bandH=[3.1,2.0,2.0,2.0],bandR=[2.65,2.40,2.14,1.90],bandC=[0xeae2d2,0x9e2a20,0xeae2d2,0x9e2a20]
 let ly=1.68
 for(let i=0;i<4;i++){
  const midY=ly+bandH[i]/2,lx=(midY-1.68)*SIN_T
  m.box('plain',bandC[i],lx,midY,0,bandR[i]*1.88,bandH[i]+.08,bandR[i]*1.88)
  ly+=bandH[i]
 }
 // Leaning red gallery & brass-lit cupola at top (~12 m)
 m.box('plain',0x9e2a20,1.02,11.0,0,4.8,.45,4.8)
 m.box('plain',0xffe8b0,1.16,12.2,0,2.3,1.7,2.3)
 m.box('plain',0x9e2a20,1.26,13.5,0,2.6,.95,2.6)
 // Alder smokehouse & twin stacks on north-port + starboard herring cask pile silhouette
 m.box('plain',0x3b2f26,-4.4,3.3,-4.2,3.6,2.5,3.2)
 m.box('plain',0x25282c,-5.2,6.0,-4.3,.32,2.6,.32)
 m.box('plain',0x25282c,-3.6,5.9,-4.3,.32,2.4,.32)
 m.box('plain',0x7a5434,5.9,1.8,-2.2,1.6,1.9,4.2)
}
