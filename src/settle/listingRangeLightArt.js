// The Listing Range Light & Herring Smokehouse (Lower South Bay, real shoal at 24566, 8646).
// Anchored onto a real submerged granite shoal (high bedrock on port, drop-off to starboard),
// leaning 6 honest degrees to starboard: walkable leaning granite crib, half-sunken herring
// cellar with brass clockwork counterweight winch, alder herring smokehouse with twin stacks,
// walkable leaning keeper's room with shimmed dead-level table & painted-bubble spirit level,
// interior spiral stairs up to the leaning octagonal lantern gallery, rotating Fresnel prism,
// giant vertical brass plumb-bob, and live rolling physics for kegs & tins on the leaning floors.
// Chimney smoke uses shared kit.chimneys (src/settle/life.js -> src/flames.js) and lamp/beam use shared site.beacon (src/beacons.js).
import * as T from 'three/webgpu'
import {registerProp} from './registry.js'
import {onKitClose} from '../wonders/stopArt.js'
import {seeded} from '../../shared/rules.js'
import {outfit} from '../wardrobe.js'
import {women} from '../throng.js'
import {graniteMasonry} from '../webgpu/stonework.js'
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

// --- Cached procedural textures (no custom beam/smoke shaders) ---
let signTexCache=null
function makePlumbSignTex(){
 if(typeof document==='undefined')return null
 if(signTexCache)return signTexCache
 const cv=document.createElement('canvas')
 cv.width=512;cv.height=224
 const c=cv.getContext('2d')
 c.fillStyle='#8c261d'
 c.fillRect(0,0,512,224)
 // Weathered vertical wood grain
 c.fillStyle='rgba(30,8,6,0.16)'
 for(let x=0;x<512;x+=32)c.fillRect(x,0,2,224)
 // Cream painted border
 c.strokeStyle='#f2e6cf'
 c.lineWidth=10
 c.strokeRect(14,14,484,196)
 c.strokeStyle='#2a1a12'
 c.lineWidth=3
 c.strokeRect(24,24,464,176)
 // Bold legible lettering
 c.fillStyle='#f8f0dc'
 c.textAlign='center'
 c.textBaseline='middle'
 c.font='bold 38px Georgia, serif'
 c.fillText('TOWER IS PLUMB',256,82)
 c.fillStyle='#e9c675'
 c.font='bold 29px Georgia, serif'
 c.fillText('CHECK YOUR KEEL',256,146)
 // Nail heads
 c.fillStyle='#241c16'
 for(const [nx,ny] of [[34,34],[478,34],[34,190],[478,190]]){
  c.beginPath();c.arc(nx,ny,5,0,PI*2);c.fill()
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
 c.fillStyle='#efe4cc'
 c.fillRect(0,0,256,128)
 c.strokeStyle='#7a1e16'
 c.lineWidth=8
 c.strokeRect(8,8,240,112)
 c.fillStyle='#7a1e16'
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

let levelTexCache=null
function makeSpiritLevelTex(){
 if(typeof document==='undefined')return null
 if(levelTexCache)return levelTexCache
 const cv=document.createElement('canvas')
 cv.width=256;cv.height=64
 const c=cv.getContext('2d')
 // Mahogany body + brass end plates
 c.fillStyle='#5c2c16'
 c.fillRect(0,0,256,64)
 c.fillStyle='#c99e3e'
 c.fillRect(0,0,26,64);c.fillRect(230,0,26,64)
 // Central recessed brass sight window
 c.fillStyle='#d4b154'
 c.fillRect(74,10,108,44)
 // Glass spirit vial
 c.fillStyle='#c7e6a8'
 c.fillRect(82,16,92,32)
 // Real bubble pinned hard left (port uphill!), while a cheeky RED INK DOT sits dead centre!
 c.fillStyle='#f3ffe8'
 c.beginPath();c.ellipse(96,32,9,7,0,0,PI*2);c.fill()
 // Centre hairlines
 c.strokeStyle='#1d1812';c.lineWidth=3
 c.beginPath();c.moveTo(118,16);c.lineTo(118,48);c.moveTo(138,16);c.lineTo(138,48);c.stroke()
 // Keeper's painted vermilion dot dead centre!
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
 c.fillStyle='#3b2b1e'
 c.fillRect(0,0,384,128)
 c.strokeStyle='#d6b67c'
 c.lineWidth=6
 c.strokeRect(10,10,364,108)
 c.fillStyle='#f2dfb8'
 c.textAlign='center'
 c.textBaseline='middle'
 c.font='bold 34px Georgia, serif'
 c.fillText('ALDER HERRING',192,46)
 c.fillStyle='#d98a4a'
 c.font='bold 26px Georgia, serif'
 c.fillText('FERNAND GUERIN',192,88)
 const tex=new T.CanvasTexture(cv)
 tex.colorSpace=T.SRGBColorSpace
 return (smokeSignTexCache=tex)
}

// Helper: create a solid mesh with shadow flags and clean material reuse.
function addBox(parent,w,h,d,mat,x=0,y=0,z=0,rx=0,ry=0,rz=0){
 const m=new T.Mesh(new T.BoxGeometry(w,h,d),mat)
 m.position.set(x,y,z)
 if(rx||ry||rz)m.rotation.set(rx,ry,rz)
 m.castShadow=true;m.receiveShadow=true
 parent.add(m)
 return m
}
function addCyl(parent,rt,rb,h,seg,mat,x=0,y=0,z=0,rx=0,ry=0,rz=0){
 const m=new T.Mesh(new T.CylinderGeometry(rt,rb,h,seg),mat)
 m.position.set(x,y,z)
 if(rx||ry||rz)m.rotation.set(rx,ry,rz)
 m.castShadow=true;m.receiveShadow=true
 parent.add(m)
 return m
}

// Build an oak salted-herring cask (lying on its side along Z or standing upright along Y).
function makeHerringCask(mats,radius=.27,length=.72,horizontal=false){
 const g=new T.Group()
 const body=new T.Mesh(new T.CylinderGeometry(radius*.88,radius*.88,length,14),mats.oakBarrel)
 body.castShadow=true;body.receiveShadow=true
 g.add(body)
 // Slightly bulged bilge band
 const bilge=new T.Mesh(new T.CylinderGeometry(radius,radius,length*.46,14),mats.oakBarrel)
 bilge.castShadow=true;bilge.receiveShadow=true
 g.add(bilge)
 // Four dark wrought-iron hoops
 for(const hy of [-.38,-.16,.16,.38]){
  const hr=abs(hy)>.25?radius*.92:radius*1.01
  const hoop=new T.Mesh(new T.CylinderGeometry(hr,hr,.045,14),mats.iron)
  hoop.position.y=hy*length
  g.add(hoop)
 }
 if(horizontal)g.rotation.x=PI/2
 return g
}

// Build an octagonal hollow shell ring (8 flat walls with optional doorway cutout on south face +Z).
function addOctagonRing(parent,rBot,rTop,y0,h,mat,openSouth=false,openWindow=false,thick=.24){
 const sides=8
 for(let i=0;i<sides;i++){
  const a0=PI/8+i*(PI/4),a1=a0+PI/4
  const am=(a0+a1)/2
  // Face i=2 has am = 5*PI/8... check exact south (+Z): sin(a)=0, cos(a)=+1 => a=0.
  // With a0 = -PI/8 + i*PI/4: i=0 is south (+Z)!
  const ang=-PI/8+i*(PI/4)
  const mid=ang+PI/8
  const rMid=(rBot+rTop)/2
  const segLen=2*rMid*tan(PI/8)+.08
  const tiltWall=Math.atan2(rBot-rTop,h)
  const cx=sin(mid)*rMid,cz=cos(mid)*rMid
  const isSouth=(i===0)
  const isWindow=openWindow&&(i===2||i===4||i===6)
  if(isSouth&&openSouth){
   // Leave a clean 1.48 m open portal facing south (+Z) with lintel above!
   const doorW=1.48,doorH=min(h-.45,2.28)
   const sideW=max(.18,(segLen-doorW)/2)
   for(const s of [-1,1]){
    const off=s*(doorW/2+sideW/2)
    const jamb=new T.Mesh(new T.BoxGeometry(sideW,h,thick),mat)
    jamb.position.set(cx+cos(mid)*off,y0+h/2,cz-sin(mid)*off)
    jamb.rotation.y=mid
    jamb.castShadow=true;jamb.receiveShadow=true
    parent.add(jamb)
   }
   const lintelH=h-doorH
   if(lintelH>.06){
    const lintel=new T.Mesh(new T.BoxGeometry(doorW+.08,lintelH,thick),mat)
    lintel.position.set(cx,y0+doorH+lintelH/2,cz)
    lintel.rotation.y=mid
    lintel.castShadow=true;lintel.receiveShadow=true
    parent.add(lintel)
   }
  }else if(isWindow){
   // Window opening (sill below, header above, jambs left/right) so interior is bright & visible!
   const winW=1.08,sillH=.92,headH=.62,winH=max(.5,h-sillH-headH)
   const sill=new T.Mesh(new T.BoxGeometry(segLen,sillH,thick),mat)
   sill.position.set(cx,y0+sillH/2,cz);sill.rotation.y=mid
   sill.castShadow=true;sill.receiveShadow=true;parent.add(sill)
   const head=new T.Mesh(new T.BoxGeometry(segLen,headH,thick),mat)
   head.position.set(cx,y0+h-headH/2,cz);head.rotation.y=mid
   head.castShadow=true;head.receiveShadow=true;parent.add(head)
   const sideW=max(.16,(segLen-winW)/2)
   for(const s of [-1,1]){
    const off=s*(winW/2+sideW/2)
    const jp=new T.Mesh(new T.BoxGeometry(sideW,winH,thick),mat)
    jp.position.set(cx+cos(mid)*off,y0+sillH+winH/2,cz-sin(mid)*off)
    jp.rotation.y=mid
    jp.castShadow=true;jp.receiveShadow=true;parent.add(jp)
   }
  }else{
   const wall=new T.Mesh(new T.BoxGeometry(segLen,h+.04,thick),mat)
   wall.position.set(cx,y0+h/2,cz)
   wall.rotation.order='YXZ'
   wall.rotation.y=mid
   wall.rotation.x=-tiltWall
   wall.castShadow=true;wall.receiveShadow=true
   parent.add(wall)
  }
 }
}

function buildListingRangeLight(kit){
 const {b,root,site,lights,palette}=kit
 const stoneKey=palette?.granite?'granite':'stone'

 // Shared granite masonry material from graniteMasonry (stage5-air -> palette.granite) when available,
 // cleanly falling back to weathered Nipissing lake granite until stage5-air merges.
 const graniteMat=palette?.granite||new T.MeshStandardMaterial({color:0xb9aca1,roughness:.84,metalness:.03})
 const mats={
  granite:graniteMat,
  graniteDark:new T.MeshStandardMaterial({color:0x7c756c,roughness:.88}),
  tarTimber:new T.MeshStandardMaterial({color:0x3f342b,roughness:.88}),
  deckOak:new T.MeshStandardMaterial({color:0x7a5c40,roughness:.84}),
  deckPlankDark:new T.MeshStandardMaterial({color:0x5d4631,roughness:.86}),
  towerWhite:new T.MeshStandardMaterial({color:0xeee7d8,roughness:.76}),
  towerRed:new T.MeshStandardMaterial({color:0xa82820,roughness:.72}),
  trimGreen:new T.MeshStandardMaterial({color:0x234436,roughness:.74}),
  roofIron:new T.MeshStandardMaterial({color:0x2c3034,roughness:.62,metalness:.32}),
  iron:new T.MeshStandardMaterial({color:0x25282c,roughness:.54,metalness:.68}),
  brass:new T.MeshStandardMaterial({color:0xcfa03e,roughness:.30,metalness:.86}),
  copper:new T.MeshStandardMaterial({color:0xb3643d,roughness:.38,metalness:.74}),
  oakBarrel:new T.MeshStandardMaterial({color:0x865d38,roughness:.80}),
  cedarShim:new T.MeshStandardMaterial({color:0xc89a64,roughness:.82}),
  mahogany:new T.MeshStandardMaterial({color:0x542b1a,roughness:.62}),
  enamelBlue:new T.MeshStandardMaterial({color:0x2c5c7a,roughness:.32,metalness:.18}),
  herring:new T.MeshStandardMaterial({color:0xb97b3e,roughness:.58,metalness:.25}),
  glass:new T.MeshStandardMaterial({color:0xdff2f6,roughness:.10,metalness:.12,transparent:true,opacity:.34}),
  fresnelWhite:new T.MeshStandardMaterial({color:0xfff7dd,emissive:0xffdd94,emissiveIntensity:.95,roughness:.12,metalness:.25}),
  fresnelRed:new T.MeshStandardMaterial({color:0xff5a3a,emissive:0xd92616,emissiveIntensity:.85,roughness:.14,metalness:.22}),
  amberEmber:new T.MeshStandardMaterial({color:0xff6a20,emissive:0xff4408,emissiveIntensity:1.6,roughness:.5}),
  brineGlass:new T.MeshStandardMaterial({color:0x6ea878,roughness:.18,metalness:.1,transparent:true,opacity:.68}),
  chalkLine:new T.MeshStandardMaterial({color:0xf3eee0,roughness:.9}),
  woolBlanket:new T.MeshStandardMaterial({color:0x87322a,roughness:.92}),
  rope:new T.MeshStandardMaterial({color:0xb79b6b,roughness:.92}),
 }

 // --- 1. LEVEL LEEWARD BOAT LANDING WHARF & BOARDING RAMP (south side, flat y=0.56) ---
 const wharfGroup=new T.Group()
 wharfGroup.name='Leeward Landing Wharf'
 root.add(wharfGroup)
 // Heavy tarred pilings driven down into the -3 m South Bay shoal apron
 for(const px of [-3.4,-1.0,1.5,4.0,6.4]){
  for(const pz of [8.5,10.6,12.7]){
   addCyl(wharfGroup,.18,.20,5.0,8,mats.tarTimber,px,-2.12,pz)
  }
 }
 // Horizontal cross-stringers & weathered oak wharf planking (top surface y = 0.56)
 for(const pz of [8.5,10.6,12.7])addBox(wharfGroup,10.6,.22,.24,mats.tarTimber,1.5,.38,pz)
 for(let i=0;i<22;i++){
  const px=-3.55+i*.485
  addBox(wharfGroup,.44,.08,4.8,i%2?mats.deckOak:mats.deckPlankDark,px,.52,10.6)
 }
 // Wharf edge rub-rail, mooring bollards & coiled hawser
 addBox(wharfGroup,10.6,.14,.16,mats.tarTimber,1.5,.61,12.92)
 for(const bx of [-3.2,6.2]){
  addCyl(wharfGroup,.14,.16,.58,10,mats.tarTimber,bx,.82,12.65)
  addCyl(wharfGroup,.18,.18,.07,10,mats.iron,bx,1.12,12.65)
 }
 // Wharf lantern post (shared light + Mason lamp)
 addCyl(wharfGroup,.08,.10,2.75,8,mats.tarTimber,-3.35,1.92,12.45)
 addBox(wharfGroup,.65,.09,.09,mats.iron,-3.08,3.22,12.45)
 b.lamp(-2.82,3.04,12.45,.78,{glow:1.4})
 lights.push({x:-2.82,y:3.04,z:12.45,power:8,colour:0xffc070})
 // Open hollow cedar skiff moored calmly beside the south-east wharf edge
 const skiff=new T.Group()
 skiff.position.set(7.95,.06,10.9);skiff.rotation.y=-.18
 addBox(skiff,1.26,.07,3.1,mats.deckPlankDark,0,.04,0)
 addBox(skiff,.08,.36,3.3,mats.towerRed,-.64,.20,0)
 addBox(skiff,.08,.36,3.3,mats.towerRed,.64,.20,0)
 addBox(skiff,1.34,.36,.10,mats.towerRed,0,.20,1.62)
 addBox(skiff,.92,.36,.12,mats.towerRed,0,.20,-1.60)
 addBox(skiff,1.22,.06,.32,mats.cedarShim,0,.26,-.45)
 addBox(skiff,1.22,.06,.32,mats.cedarShim,0,.26,.55)
 addCyl(skiff,.025,.025,2.2,6,mats.cedarShim,-.34,.32,.05,PI/2,0,.08)
 addCyl(skiff,.025,.025,2.2,6,mats.cedarShim,.34,.32,.05,PI/2,0,-.08)
 wharfGroup.add(skiff)
 // Sloped boarding ramp bridging flat wharf (z=8.7, y=0.56) up to leaning crib (z=6.3, y=1.51)
 const rampLen=hypot(2.4,.95),rampPitch=Math.atan2(.95,2.4)
 const rampGroup=new T.Group()
 rampGroup.position.set(1.6,1.035,7.5)
 rampGroup.rotation.x=rampPitch
 addBox(rampGroup,2.6,.12,rampLen,mats.deckOak,0,-.06,0)
 for(const sx of [-1.22,1.22]){
  addBox(rampGroup,.10,.16,rampLen,mats.tarTimber,sx,.06,0)
  for(const rz of [-.9,0,.9])addBox(rampGroup,.09,.92,.09,mats.tarTimber,sx,.46,rz)
  addBox(rampGroup,.08,.08,rampLen,mats.cedarShim,sx,.92,0)
 }
 // Anti-slip cleats along boarding ramp
 for(let ci=-4;ci<=4;ci++)addBox(rampGroup,2.35,.035,.08,mats.deckPlankDark,0,.015,ci*.26)
 wharfGroup.add(rampGroup)

 // --- 2. MASTER 6-DEGREE STARBOARD-LEANING GRANITE CRIB & TOWER GROUP ---
 const tiltRoot=new T.Group()
 tiltRoot.name='Leaning Granite Crib & Range Light'
 tiltRoot.position.set(0,CRIB_Y0,0)
 tiltRoot.rotation.z=-TILT
 root.add(tiltRoot)

 // 2A. GRANITE-CRIB MASONRY PIER (graniteMasonry when stage5-air is merged -> palette.granite)
 // Main massive granite crib plunging 5.6 m down into the real submerged South Bay shoal,
 // stepped cleanly around the half-sunken Starboard Herring Cellar cutout (lx: +3.2..+6.8, lz: -5.2..+0.4).
 // Port & Center solid granite block (lx: -7.2..+3.2, lz: -7.2..+6.6)
 addBox(tiltRoot,10.4,5.4,13.8,mats.granite,-2.0,-2.72,-0.3)
 // Starboard-South granite pier block (lx: +3.2..+7.2, lz: +1.4..+6.6)
 addBox(tiltRoot,4.0,5.4,5.2,mats.granite,5.2,-2.72,4.0)
 // Starboard-North granite pier block (lx: +3.2..+7.2, lz: -7.2..-5.2)
 addBox(tiltRoot,4.0,5.4,2.0,mats.granite,5.2,-2.72,-6.2)
 // Granite foundation slab beneath the walkable half-sunken herring cellar (top at ly = -0.68)
 addBox(tiltRoot,4.0,4.75,6.6,mats.granite,5.2,-3.08,-1.9)
 // Starboard outer granite parapet cheek wall along the cellar edge (lx = +6.95)
 addBox(tiltRoot,.48,1.02,6.6,mats.granite,6.96,-.20,-1.9)
 // Heavy tarred timber ice-breaker apron & horizontal crib tie-logs wrapping the granite waterline!
 for(const iy of [-1.85,-1.20,-.55]){
  addBox(tiltRoot,14.7,.22,.24,mats.tarTimber,0,iy,6.72)
  addBox(tiltRoot,14.7,.22,.24,mats.tarTimber,0,iy,-7.32)
  addBox(tiltRoot,.24,.22,14.2,mats.tarTimber,-7.32,iy,-0.3)
  addBox(tiltRoot,.24,.22,14.2,mats.tarTimber,7.32,iy,-0.3)
 }
 // Sloped timber ice-breaker prow on the north windward face (-Z) facing South Bay winter ice
 addBox(tiltRoot,14.6,.35,2.2,mats.tarTimber,0,-1.25,-7.75,.52,0,0)
 // Oak crib decking planks flush on top of granite coping (top ly = 0.00, zero seam gap + board grooves!)
 addBox(tiltRoot,10.52,.08,13.7,mats.deckOak,-1.96,-.04,-0.3)
 addBox(tiltRoot,4.08,.08,5.3,mats.deckOak,5.18,-.04,4.0)
 addBox(tiltRoot,4.08,.08,2.08,mats.deckOak,5.18,-.04,-6.2)
 for(let pi=-6.4;pi<=6.2;pi+=.72){
  addBox(tiltRoot,10.4,.014,.05,mats.deckPlankDark,-1.96,.004,pi)
 }
 for(let pi=1.6;pi<=6.2;pi+=.72){
  addBox(tiltRoot,3.96,.014,.05,mats.deckPlankDark,5.18,.004,pi)
 }
 // Crib perimeter timber coaming & safety railings (open at south boarding ramp lx: +0.3..+2.9!)
 const addRailSeg=(x0,z0,x1,z1)=>{
  const len=hypot(x1-x0,z1-z0),ang=Math.atan2(x1-x0,z1-z0)
  const mx=(x0+x1)/2,mz=(z0+z1)/2
  addBox(tiltRoot,.12,.14,len,mats.tarTimber,mx,.07,mz,0,ang,0)
  addBox(tiltRoot,.08,.08,len,mats.towerWhite,mx,.94,mz,0,ang,0)
  addBox(tiltRoot,.06,.06,len,mats.towerRed,mx,.50,mz,0,ang,0)
  const posts=max(2,Math.round(len/2.1)+1)
  for(let i=0;i<posts;i++){
   const t=i/(posts-1)
   addBox(tiltRoot,.10,.98,.10,mats.tarTimber,x0+(x1-x0)*t,.49,z0+(z1-z0)*t)
  }
 }
 addRailSeg(-7.05,-7.05,7.05,-7.05) // North rail
 addRailSeg(-7.05,-7.05,-7.05,6.45) // Port high rail
 addRailSeg(7.05,-7.05,7.05,6.45)   // Starboard low rail
 addRailSeg(-7.05,6.45,.25,6.45)    // South-Port rail
 addRailSeg(2.95,6.45,7.05,6.45)    // South-Starboard rail

 // 2B. PORT HIGH-SIDE "COUNTERWEIGHT" BALLAST PILE (hilarious futile attempt to level the tower!)
 const ballast=new T.Group()
 ballast.position.set(-5.7,0,3.8)
 tiltRoot.add(ballast)
 // Stacked granite boulders, rusted anchor chain, and an old cast-iron stove plate
 const boulderPos=[
  [-.35,.32,.25,.75,.64,.68],[.42,.28,.35,.68,.56,.62],[0,.36,-.45,.86,.72,.78],
  [-.12,.82,.05,.72,.52,.66],[.55,.22,-.32,.56,.44,.52],[-.62,.24,-.48,.58,.48,.55]
 ]
 for(const [bx,by,bz,bw,bh,bd] of boulderPos){
  addBox(ballast,bw,bh,bd,mats.graniteDark,bx,by,bz,.06*bx,.4*bz,-.05*by)
 }
 // Coiled rusty anchor chain draped over the boulders
 addCyl(ballast,.42,.46,.16,12,mats.iron,.75,.08,.75)
 addBox(ballast,.92,.10,.65,mats.iron,-.55,.06,.95,0,.35,0)

 // 2C. HALF-SUNKEN LEANING HERRING CELLAR & CO-OP CLOCKWORK COUNTERWEIGHT WINCH (Starboard)
 const cellar=new T.Group()
 cellar.position.set(0,-.68,0)
 tiltRoot.add(cellar)
 // Cellar plank floor (ly = -0.68 in tiltRoot)
 addBox(cellar,3.6,.08,5.6,mats.deckPlankDark,5.0,-.04,-2.4)
 // Wide timber steps climbing south from cellar up to starboard-south foredeck (lz: +0.2..+1.5)
 for(let si=0;si<4;si++){
  addBox(cellar,2.3,.17,.36,mats.deckOak,4.6,.08+si*.17,.35+si*.33)
 }
 // Fernand's culprit: tightly stacked rows of heavy oak salted-herring casks packed into the starboard cellar!
 const caskSpots=[
  [6.15,.36,-4.6,false],[6.15,.36,-3.8,false],[6.15,.36,-3.0,false],[6.15,.36,-2.2,false],
  [6.15,.36,-1.4,false],[6.15,.36,-.6,false],
  [5.48,.36,-4.6,false],[5.48,.36,-3.8,false],
  [6.10,1.06,-4.2,false],[6.10,1.06,-3.4,false],[6.10,1.06,-2.6,false],[6.10,1.06,-1.8,false],
  [5.52,1.06,-4.2,false]
 ]
 for(const [cx,cy,cz,horiz] of caskSpots){
  const ck=makeHerringCask(mats,.27,.70,horiz)
  ck.position.set(cx,cy,cz)
  cellar.add(ck)
 }
 // Co-Op Station 1: Brass Clockwork Counterweight Winch bolted to the cellar bulkhead (lx=4.5, lz=-2.4)
 const winch=new T.Group()
 winch.position.set(4.55,0,-2.4)
 cellar.add(winch)
 addBox(winch,.22,1.25,.88,mats.iron,-.52,.62,0)
 addBox(winch,.22,1.25,.88,mats.iron,.52,.62,0)
 addBox(winch,1.26,.14,.92,mats.tarTimber,0,.07,0)
 // Winding drum & brass cogwheel (animated in onTick when wound!)
 const winchDrum=new T.Group()
 winchDrum.position.set(0,.82,0)
 winch.add(winchDrum)
 addCyl(winchDrum,.22,.22,.96,14,mats.brass,0,0,0,0,0,PI/2)
 addCyl(winchDrum,.36,.36,.08,16,mats.brass,.36,0,0,0,0,PI/2)
 addBox(winchDrum,.06,.56,.06,mats.iron,.66,.22,0)
 addCyl(winchDrum,.04,.04,.24,8,mats.cedarShim,.78,.48,0,0,0,PI/2)
 // Heavy cast-iron counterweight mass hanging on a chain beside the winch
 const counterWeight=addCyl(winch,.20,.22,.56,12,mats.iron,0,.44,-.55)
 addCyl(winch,.025,.025,2.2,6,mats.iron,0,1.65,-.55)

 // 2D. ALDER HERRING SMOKEHOUSE (North-Port quadrant: lx=-4.5, lz=-4.1)
 const smokeHouse=new T.Group()
 smokeHouse.position.set(-4.55,0,-4.2)
 tiltRoot.add(smokeHouse)
 // Tarred weathered board-and-batten timber walls (open south doorway facing crib deck!)
 addBox(smokeHouse,3.6,2.55,.18,mats.tarTimber,0,1.28,-1.55)       // North back wall
 addBox(smokeHouse,.18,2.55,3.2,mats.tarTimber,-1.72,1.28,0)      // West port wall
 addBox(smokeHouse,.18,2.55,3.2,mats.tarTimber,1.72,1.28,0)       // East side wall
 addBox(smokeHouse,1.15,2.55,.18,mats.tarTimber,-1.22,1.28,1.55)  // South left wall
 addBox(smokeHouse,1.15,2.55,.18,mats.tarTimber,1.22,1.28,1.55)   // South right wall
 addBox(smokeHouse,1.35,.55,.18,mats.tarTimber,0,2.28,1.55)       // South door lintel
 // Pitched corrugated iron gable roof + red ridge cap
 addBox(smokeHouse,3.9,.12,2.15,mats.roofIron,0,2.95,-.82,.38,0,0)
 addBox(smokeHouse,3.9,.12,2.15,mats.roofIron,0,2.95,.82,-.38,0,0)
 addBox(smokeHouse,3.96,.12,.20,mats.towerRed,0,3.34,0)
 // Twin tall black iron smokestacks rising above the smokehouse ridge
 addCyl(smokeHouse,.15,.18,2.25,10,mats.iron,-.85,4.15,-.15)
 addCyl(smokeHouse,.26,.15,.22,10,mats.iron,-.85,5.34,-.15)
 addCyl(smokeHouse,.15,.18,2.05,10,mats.iron,.85,4.05,-.15)
 addCyl(smokeHouse,.26,.15,.22,10,mats.iron,.85,5.14,-.15)
 // Interior cedar herring racks hung with golden-smoked Nipissing herring!
 for(const rz of [-.65,.15]){
  addBox(smokeHouse,3.1,.07,.07,mats.cedarShim,0,1.78,rz)
  for(let hi=-5;hi<=5;hi++){
   addBox(smokeHouse,.08,.32,.04,mats.herring,hi*.26,1.56,rz,0,.2*hi,0)
  }
 }
 // Warm smouldering alder chip firebox on the smokehouse floor
 addBox(smokeHouse,1.05,.38,.85,mats.graniteDark,0,.19,-.65)
 addBox(smokeHouse,.72,.12,.56,mats.amberEmber,0,.39,-.65)
 // Smokehouse signboard above doorway
 const shSign=new T.Mesh(new T.PlaneGeometry(2.0,.64),new T.MeshStandardMaterial({map:makeSmokehouseSignTex(),roughness:.75}))
 shSign.position.set(0,2.32,1.66)
 smokeHouse.add(shSign)
 // Stacked alder firewood beside smokehouse
 for(let wi=0;wi<5;wi++)addCyl(smokeHouse,.07,.075,.92,7,mats.cedarShim,-2.12,.14+wi*.12,.55,PI/2,0,0)

 // --- SHARED CHIMNEY SMOKE (via kit.chimneys -> src/settle/life.js -> src/flames.js burning()) ---
 // Twin alder smokehouse stacks (stoked:true) + keeper's room stove flue in exact settlement coordinates!
 const [s1x,s1y,s1z]=tiltToSite(-4.55-.85,5.42,-4.2-.15)
 const [s2x,s2y,s2z]=tiltToSite(-4.55+.85,5.22,-4.2-.15)
 const [s3x,s3y,s3z]=tiltToSite(-2.05,5.05,-1.15)
 if(kit.chimneys){
  kit.chimneys.push({x:s1x,y:s1y,z:s1z,r:.38,stoked:true})
  kit.chimneys.push({x:s2x,y:s2y,z:s2z,r:.38,stoked:true})
  kit.chimneys.push({x:s3x,y:s3y,z:s3z,r:.26,always:true})
 }
 // Warm firebox light inside smokehouse
 const [fx,fy,fz]=tiltToSite(-4.55,.55,-4.85)
 lights.push({x:fx,y:fy,z:fz,power:9,colour:0xff7a28})

 // 2E. LEANING OCTAGONAL RED-AND-WHITE BANDED LIGHTHOUSE TOWER (origin at 0, 0, 0 inside tiltRoot)
 // Walkable Keeper's Room base (ly = 0.14..3.34), tapered banded tower shaft (3.34..9.40),
 // Lantern Gallery (9.40), Brass & Glass Lantern Room (9.40..12.15), Copper Cupola & Finial (12.15..13.8)!
 const tower=new T.Group()
 tower.name='Octagonal Banded Range Tower'
 tiltRoot.add(tower)

 // Raised octagonal timber plinth & walkable leaning keeper's room floor (top ly = 0.14)
 addCyl(tower,2.85,2.95,.14,8,mats.deckOak,0,.07,0,0,PI/8,0)
 // Ground-story White Band (walkable Keeper's Room, open south doorway + 3 bright windows!)
 addOctagonRing(tower,2.80,2.68,.14,3.20,mats.towerWhite,true,true,.22)
 // Red-and-white horizontal daymark bands climbing to the lantern gallery (ly = 3.34..9.40)
 addOctagonRing(tower,2.68,2.42,3.34,2.02,mats.towerRed,false,false,.22)
 addOctagonRing(tower,2.42,2.16,5.36,2.02,mats.towerWhite,false,false,.22)
 addOctagonRing(tower,2.16,1.92,7.38,2.02,mats.towerRed,false,false,.22)
 // Dark green timber corner pilasters accenting the octagonal ribs
 for(let i=0;i<8;i++){
  const ang=PI/8+i*(PI/4)
  const r0=2.82,r1=1.94
  const mx=sin(ang)*(r0+r1)/2,mz=cos(ang)*(r0+r1)/2
  const rib=new T.Mesh(new T.BoxGeometry(.14,9.32,.14),mats.trimGreen)
  rib.position.set(mx,4.78,mz)
  rib.rotation.order='YXZ'
  rib.rotation.y=ang
  rib.rotation.x=-Math.atan2(r0-r1,9.26)
  tower.add(rib)
 }
 // South doorway green surround & red timber threshold step
 addBox(tower,1.62,.12,.38,mats.trimGreen,0,2.44,2.74)
 addBox(tower,1.56,.08,.48,mats.deckPlankDark,0,.06,2.92)

 // 2F. INSIDE THE WALKABLE LEANING KEEPER'S ROOM (ly = 0.14)
 const room=new T.Group()
 room.position.set(0,.14,0)
 tower.add(room)
 // Ceiling deck above keeper's room with open hatch for the spiral staircase
 addBox(room,4.9,.14,1.9,mats.deckPlankDark,0,3.16,-1.45)
 addBox(room,2.1,.14,2.5,mats.deckPlankDark,-1.45,3.16,.75)
 // Keeper's Cast-Iron Woodstove on the high north-port wall + glowing firebox + stovepipe
 addBox(room,.68,.82,.62,mats.iron,-1.75,.41,-1.32)
 addBox(room,.40,.20,.05,mats.amberEmber,-1.75,.34,-1.00)
 addCyl(room,.09,.09,4.25,8,mats.iron,-1.82,2.85,-1.32)
 // Leaning Bunk tucked along the west-port wall (red blanket & slid pillow!)
 addBox(room,.78,.52,1.68,mats.mahogany,-2.05,.26,.45)
 addBox(room,.72,.14,1.62,mats.woolBlanket,-2.05,.59,.45)
 addBox(room,.34,.15,.48,mats.towerWhite,-1.84,.71,.12)
 // *** THE SHIMMED DEAD-LEVEL KITCHEN TABLE (COUNTER-TILTED +6 DEG, COMPLETELY CLEAR OF SPIRAL STAIRS!) ***
 const tableGroup=new T.Group()
 tableGroup.position.set(-.58,0,.62)
 room.add(tableGroup)
 // Tabletop + apron counter-rotated +TILT so the tabletop is dead horizontal in world space!
 const levelTop=new T.Group()
 levelTop.position.set(0,.82,0)
 levelTop.rotation.z=+TILT
 tableGroup.add(levelTop)
 addBox(levelTop,1.56,.08,.96,mats.mahogany,0,0,0)
 addBox(levelTop,1.42,.10,.84,mats.mahogany,0,-.08,0)
 // Table legs: short port legs reach the high floor; starboard legs are propped up on HILARIOUS SHIMS!
 for(const lz of [-.36,.36]){
  addBox(tableGroup,.08,.74,.08,mats.mahogany,-.64,.37,lz) // port leg (short)
  addBox(tableGroup,.08,.72,.08,mats.mahogany,.64,.52,lz)  // starboard leg lifted on shims!
  // Stacked cedar wedges + thick green ledger book + flat river granite stone under each starboard leg!
  addBox(tableGroup,.22,.05,.18,mats.graniteDark,.64,.025,lz)
  addBox(tableGroup,.20,.055,.16,mats.trimGreen,.64,.078,lz,0,.25,0) // old ledger book!
  addBox(tableGroup,.22,.045,.15,mats.cedarShim,.64,.128,lz,0,-.12,.06)
  addBox(tableGroup,.18,.040,.14,mats.cedarShim,.64,.168,lz,0,.18,-.04)
 }
 // Dead-level tabletop props: blue enamel teapot, two tin mugs, AND THE KEEPER'S "TRUE" SPIRIT LEVEL!
 addCyl(levelTop,.11,.14,.20,12,mats.enamelBlue,-.38,.14,-.10)
 addCyl(levelTop,.055,.055,.11,10,mats.enamelBlue,-.10,.095,.18)
 addCyl(levelTop,.055,.055,.11,10,mats.enamelBlue,.44,.095,-.18)
 // Keeper's "True" Spirit Level (mahogany & brass bar with painted vermilion centre dot!)
 const spiritLevel=new T.Mesh(
  new T.BoxGeometry(.54,.065,.055),
  [mats.brass,mats.brass,new T.MeshStandardMaterial({map:makeSpiritLevelTex(),roughness:.38}),mats.mahogany,new T.MeshStandardMaterial({map:makeSpiritLevelTex(),roughness:.38}),mats.mahogany]
 )
 spiritLevel.position.set(.18,.075,.22)
 spiritLevel.rotation.y=-.16
 levelTop.add(spiritLevel)
 // Warm keeper's room lamp overhead (shared light)
 const [klx,kly,klz]=tiltToSite(0,2.72,-.15)
 b.lamp(klx,kly,klz,.7,{glow:1.1})
 lights.push({x:klx,y:kly,z:klz,power:11,colour:0xffcb82})

 // 2G. WALKABLE INTERIOR SPIRAL STAIRCASE (north-east quadrant, completely clear of the shimmed table!)
 const stairX=.82,stairZ=-.82
 addCyl(tower,.11,.13,9.4,10,mats.iron,stairX,4.82,stairZ)
 const totalTreads=34
 for(let ti=0;ti<totalTreads;ti++){
  const u=ti/totalTreads
  const ang=0.4+u*2.5*PI*2
  const ty=.32+u*9.08
  const tread=new T.Mesh(new T.BoxGeometry(.98,.065,.34),ti%2?mats.deckOak:mats.cedarShim)
  tread.position.set(stairX+sin(ang)*.58,ty,stairZ+cos(ang)*.58)
  tread.rotation.y=ang+PI/2
  tread.castShadow=true;tread.receiveShadow=true
  tower.add(tread)
 }

 // 2H. LEANING OCTAGONAL LANTERN GALLERY & ROTATING FRESNEL LANTERN HOUSE (ly = 9.40)
 const gallery=new T.Group()
 gallery.position.set(0,9.40,0)
 tiltRoot.add(gallery)
 // Cantilevered corbel brackets + octagonal gallery deck (radius 2.68 m)
 addCyl(gallery,2.72,2.45,.26,8,mats.towerRed,0,-.13,0,0,PI/8,0)
 addCyl(gallery,2.66,2.66,.08,8,mats.deckPlankDark,0,.04,0,0,PI/8,0)
 // Wrought-iron octagonal gallery railing
 for(let i=0;i<8;i++){
  const a0=PI/8+i*(PI/4),a1=a0+PI/4
  const r=2.56
  const x0=sin(a0)*r,z0=cos(a0)*r,x1=sin(a1)*r,z1=cos(a1)*r
  const len=hypot(x1-x0,z1-z0),ang=Math.atan2(x1-x0,z1-z0)
  addCyl(gallery,.045,.045,1.06,6,mats.iron,x0,.53,z0)
  addBox(gallery,.05,.05,len,mats.iron,(x0+x1)/2,1.04,(z0+z1)/2,0,ang,0)
  addBox(gallery,.04,.04,len,mats.towerWhite,(x0+x1)/2,.56,(z0+z1)/2,0,ang,0)
 }
 // Lantern House lower iron watch-room skirt + tall glass glazing + brass mullions
 addCyl(gallery,1.46,1.52,.92,8,mats.towerRed,0,.46,0,0,PI/8,0)
 addCyl(gallery,1.42,1.42,1.72,8,mats.glass,0,1.78,0,0,PI/8,0)
 for(let i=0;i<8;i++){
  const a=PI/8+i*(PI/4)
  addCyl(gallery,.04,.04,1.82,6,mats.brass,sin(a)*1.42,1.78,cos(a)*1.42)
 }
 // Domed copper lantern roof + ventilator ball & lightning rod finial
 addCyl(gallery,.38,1.56,.96,8,mats.towerRed,0,3.12,0,0,PI/8,0)
 const ventBall=new T.Mesh(new T.SphereGeometry(.26,12,10),mats.brass)
 ventBall.position.set(0,3.72,0)
 gallery.add(ventBall)
 addCyl(gallery,.02,.04,.95,6,mats.brass,0,4.32,0)

 // Rotating Brass Fresnel Prism Assembly inside the lantern glass (red & white sectors!)
 const fresnel=new T.Group()
 fresnel.position.set(0,1.78,0)
 gallery.add(fresnel)
 addCyl(fresnel,.54,.54,.14,12,mats.brass,0,-.56,0)
 addCyl(fresnel,.48,.48,.12,12,mats.brass,0,.56,0)
 // Concentric prismatic Fresnel rings (alternating warm white & ruby red harbour sectors)
 for(let fi=0;fi<4;fi++){
  const a=fi*(PI/2)
  const bullMat=fi%2===0?mats.fresnelWhite:mats.fresnelRed
  const bull=new T.Mesh(new T.CylinderGeometry(.32,.32,.18,12),bullMat)
  bull.position.set(sin(a)*.52,0,cos(a)*.52)
  bull.rotation.order='YXZ'
  bull.rotation.y=a
  bull.rotation.x=PI/2
  fresnel.add(bull)
  // Surrounding catadioptric brass lens ring
  addBox(fresnel,.06,1.08,.06,mats.brass,sin(a+PI/4)*.56,0,cos(a+PI/4)*.56)
 }
 // Inner glowing wick core tracked by shared src/beacons.js volumetric sweepLight!
 const fresnelCore=addCyl(fresnel,.20,.24,.48,10,mats.fresnelWhite,0,0,0)
 const untrackLens=trackLens(site,fresnelCore)
 // Shared gallery interior lamp light
 const [glx,gly,glz]=tiltToSite(0,11.18,0)
 lights.push({x:glx,y:gly,z:glz,power:16,colour:0xffe4a8})

 // Co-Op Station 2 on the south gallery deck: Brass Fresnel Brake Lever & Hand-Pumped Reed Foghorn!
 const brakeStand=new T.Group()
 brakeStand.position.set(.25,0,1.92)
 gallery.add(brakeStand)
 addBox(brakeStand,.42,.74,.38,mats.iron,0,.37,0)
 const brakeLever=new T.Group()
 brakeLever.position.set(0,.74,0)
 brakeStand.add(brakeLever)
 addCyl(brakeLever,.03,.03,.58,8,mats.brass,0,.28,0,0,0,.32)
 const leverKnob=new T.Mesh(new T.SphereGeometry(.07,10,8),mats.towerRed)
 leverKnob.position.set(-.18,.54,0)
 brakeLever.add(leverKnob)
 // Hand-pumped brass reed foghorn trumpet aimed out over South Bay (+Z)
 addBox(brakeStand,.52,.36,.44,mats.mahogany,-.72,.28,0)
 addCyl(brakeStand,.22,.06,.95,12,mats.brass,-.72,.64,.38,PI/2-.18,0,0)

 // --- 3. STRICTLY VERTICAL WORLD-SPACE COMEDIC CONTRAST PROPS ---
 // 3A. Giant Hanging Brass Plumb-Bob suspended from the starboard gallery rail!
 // Hanging dead vertical (-Y) while the tower leans 6 deg starboard leaves a glaring half-metre gap!
 const [pbx,pby,pbz]=tiltToSite(2.58,9.95,1.25)
 const plumbGroup=new T.Group()
 plumbGroup.position.set(pbx,pby,pbz)
 root.add(plumbGroup)
 const plumbLen=5.6
 addCyl(plumbGroup,.014,.014,plumbLen,6,mats.chalkLine,0,-plumbLen/2,0)
 // Heavy machined solid brass plumb-bob cone + finial
 addCyl(plumbGroup,.20,.02,.46,12,mats.brass,0,-plumbLen-.22,0)
 addCyl(plumbGroup,.20,.20,.14,12,mats.brass,0,-plumbLen+.06,0)
 // Small cheekily mounted "TRUE PLUMB <-- LINE" placard bolted to the leaning tower beside the gap
 const vMarkBack=new T.Mesh(new T.BoxGeometry(1.20,.62,.06),mats.tarTimber)
 vMarkBack.position.set(2.58,4.45,1.24)
 vMarkBack.rotation.y=1.12
 tiltRoot.add(vMarkBack)
 const vMark=new T.Mesh(new T.PlaneGeometry(1.12,.54),new T.MeshStandardMaterial({map:makeVerticalMarkTex(),roughness:.76}))
 vMark.position.set(2.63,4.45,1.27)
 vMark.rotation.y=1.12
 tiltRoot.add(vMark)

 // 3B. Prominent Hand-Painted Signboard facing approaching South Bay boats: "TOWER IS PLUMB / CHECK YOUR KEEL"
 const signGroup=new T.Group()
 const [sgx,sgy,sgz]=tiltToSite(-2.5,0,6.42)
 signGroup.position.set(sgx,sgy,sgz)
 root.add(signGroup)
 // Mounted strictly level (0 deg!) on twin posts so the crooked tower leans dramatically right behind it!
 addBox(signGroup,.11,2.05,.11,mats.tarTimber,-1.18,1.02,0)
 addBox(signGroup,.11,2.05,.11,mats.tarTimber,1.18,1.02,0)
 addBox(signGroup,2.62,1.18,.09,mats.tarTimber,0,1.56,0)
 const signFace=new T.Mesh(new T.PlaneGeometry(2.48,1.08),new T.MeshStandardMaterial({map:makePlumbSignTex(),roughness:.74}))
 signFace.position.set(0,1.56,.055)
 signGroup.add(signFace)

 // --- 4. LIVE 6-DEGREE ROLLING PHYSICS ON THE LEANING FLOORS ---
 // 4A. Loose Oak Salted-Herring Keg rolling downhill along the leaning crib deck (z = +3.65, x: -3.8..+6.45)!
 const rollingKeg=makeHerringCask(mats,.27,.72,true)
 rollingKeg.name='Runaway Herring Keg'
 root.add(rollingKeg)
 const kegState={
  x:-2.6,vx:0.15,rot:0,r:0.27,z:3.65,
  xMin:-3.8,xMax:6.42,
  nudgeTimer:3.5,
  lastShoveCount:0
 }
 // 4B. Rolling Brass Lantern-Oil Tin & Rolling Green Glass Brine Bottle inside the Leaning Keeper's Room!
 const rollingTin=new T.Group()
 addCyl(rollingTin,.105,.105,.28,12,mats.brass,0,0,0,PI/2,0,0)
 addCyl(rollingTin,.03,.03,.07,8,mats.copper,0,0,.17,PI/2,0,0)
 root.add(rollingTin)
 const tinState={x:-0.25,vx:0.1,rot:0,r:0.105,z:1.68,xMin:-1.55,xMax:1.65,nudgeTimer:2.0}

 const rollingBottle=new T.Group()
 addCyl(rollingBottle,.072,.072,.26,10,mats.brineGlass,0,0,0,PI/2,0,0)
 addCyl(rollingBottle,.026,.042,.11,8,mats.brineGlass,0,0,.18,PI/2,0,0)
 addCyl(rollingBottle,.022,.024,.04,8,mats.cedarShim,0,0,.25,PI/2,0,0)
 root.add(rollingBottle)
 const bottleState={x:-1.1,vx:0.05,rot:0,r:0.072,z:-1.12,xMin:-1.75,xMax:1.85,nudgeTimer:5.2}

 // 1D true incline-rolling integrator (a = g * sin(6 deg) / 1.5 = 0.684 m/s^2, rolling without slipping)
 const G_ROLL=9.81*SIN_T/1.5
 function stepRoller(st,mesh,baseY,dt,playerLocal,forceShove){
  if(forceShove){
   st.vx=-2.55
  }
  // If player walks right up against the rolling object from downhill, kick it back uphill!
  if(playerLocal){
   const dx=playerLocal.x-st.x,dz=playerLocal.z-st.z
   if(hypot(dx,dz)<.92&&abs(st.vx)<.85&&dx>-0.25){
    st.vx=-2.35
    st.nudgeTimer=14
   }
  }
  // Ambient periodic roll so visitors approaching by boat see a real barrel/tin actively rolling downhill!
  st.nudgeTimer-=dt
  if(st.nudgeTimer<=0){
   st.x=st.xMin+0.35
   st.vx=0.22
   st.nudgeTimer=13.5
  }
  st.vx+=G_ROLL*dt
  st.vx*=Math.exp(-.14*dt)
  st.x+=st.vx*dt
  if(st.x>=st.xMax){
   st.x=st.xMax
   st.vx=abs(st.vx)>.28?-st.vx*.34:0
  }else if(st.x<=st.xMin){
   st.x=st.xMin
   st.vx=abs(st.vx)*.22
  }
  st.rot-=st.vx*dt/st.r
  // Seat precisely on the tilted floor plane (normal offset = r / cos(TILT) in Y)
  mesh.position.set(st.x,leanY(baseY,st.x)+st.r/COS_T,st.z)
  mesh.rotation.set(0,0,st.rot)
 }

 // --- 5. LACY WAVE-BROKEN FOAM COLLAR AROUND THE GRANITE CRIB & WHARF ---
 function makeLacyFoamTex(seed){
  if(typeof document==='undefined')return null
  const cv=document.createElement('canvas')
  cv.width=256;cv.height=256
  const c=cv.getContext('2d'),rng=seeded(seed)
  c.clearRect(0,0,256,256)
  for(let i=0;i<140;i++){
   const ang=rng()*PI*2,rad=84+(rng()-.5)*30
   const x=128+cos(ang)*rad,y=128+sin(ang)*rad
   const rr=6+rng()*16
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
 const foamA=new T.Mesh(new T.PlaneGeometry(17.2,17.2),matFoamA)
 foamA.rotation.x=-PI/2;foamA.position.set(0,.04,-0.3);foamA.renderOrder=2
 const foamB=new T.Mesh(new T.PlaneGeometry(18.4,18.4),matFoamB)
 foamB.rotation.x=-PI/2;foamB.position.set(0,.05,-0.3);foamB.renderOrder=2
 root.add(foamA,foamB)

 // --- 6. THREE SHARED GPU THRONG VISUAL WORKERS (g.towns.throng; zero custom talk/prompt code!) ---
 let crowdList=null
 const crowdSpot=new T.Vector3(),crowdDir=new T.Vector3()
 function initRangeCrew(throng){
  const list=[]
  const addWorker=(spec,seed)=>{
   const r=seeded(seed%99991+1);r()
   const who=throng.add({
    as:spec.as,look:outfit(spec.as,r),
    size:women.has(spec.as)?.95+r()*.04:.99+r()*.05,
    thing:null
   })
   who.offset=0;who.shotId=false
   list.push({...spec,who,seed})
  }
  // 1. Human Ballast sitting comfortably atop the high port counterweight boulder pile!
  addWorker({as:'fisher',x:-5.72,y:leanY(CRIB_Y0,-5.72)+1.02,z:3.85,tx:0,tz:3.85,clip:'sit',alt:'sit'},61101)
  // 2. Alder smokehouse fire tender tending the hearth beside the open smokehouse doorway
  addWorker({as:'deckhand',x:-4.45,y:leanY(CRIB_Y0,-4.45),z:-2.05,tx:-4.55,tz:-4.2,clip:'tend',alt:'mend'},61147)
  // 3. Herring cellar cooper chocking casks down in the leaning starboard cellar
  addWorker({as:'smith',x:4.25,y:leanY(0.996,4.25),z:-3.55,tx:6.0,tz:-3.55,clip:'hammer',alt:'tend'},61189)
  return list
 }

 // --- 7. LIVE PER-FRAME TICK (Fresnel rotation, plumb-bob breeze, 6-deg rolling physics, foam, throng) ---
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

  // Rotate Fresnel prism assembly smoothly (faster when brake released & red sector active!)
  fresnel.rotation.y=t*(redActive?1.15:0.32)
  // Animate cellar clockwork winch drum & raised counterweight
  winchDrum.rotation.x=t*(winchDone?1.4:0.18)
  counterWeight.position.y=winchDone?1.35:0.44+.06*sin(t*.8)
  brakeLever.rotation.z=redActive?-0.52:0.28
  // Gentle South Bay wind sway on the vertical brass plumb-bob (always centered dead vertical!)
  plumbGroup.rotation.z=.018*sin(t*1.15)+.008*sin(t*2.4)
  plumbGroup.rotation.x=.014*cos(t*.92)

  // Compute local player position so player boots can kick rolling keg & tins uphill!
  let pLocal=null
  const pl=g?.player||g?.p
  if(pl&&Number.isFinite(pl.x)&&Number.isFinite(pl.z)){
   const dx=pl.x-site.x,dz=pl.z-site.z
   if(hypot(dx,dz)<24)pLocal={x:dx,z:dz}
  }
  stepRoller(kegState,rollingKeg,CRIB_Y0,dt,pLocal,shovedNow)
  stepRoller(tinState,rollingTin,CRIB_Y0+.14/COS_T,dt,pLocal,false)
  stepRoller(bottleState,rollingBottle,CRIB_Y0+.14/COS_T,dt,pLocal,false)

  // Lacy wave-broken foam shifting gently with waves and cooling softly at dusk
  const fR=.95-dusk*.56,fG=.98-dusk*.50,fB=1.0-dusk*.42
  foamA.position.set(sin(t*1.25)*.18,.04+sin(t*1.8)*.02,-0.3+cos(t*1.1)*.16)
  matFoamA.color.setRGB(fR,fG,fB)
  matFoamA.opacity=(.12+.06*(.5+.5*sin(t*1.5)))*(1-dusk*.55)
  foamB.position.set(cos(t*1.05+1.2)*.22,.05+cos(t*1.5+.7)*.02,-0.3+sin(t*1.2+1.8)*.18)
  matFoamB.color.setRGB(fR*.96,fG*.97,fB)
  matFoamB.opacity=(.09+.05*(.5+.5*cos(t*1.35+1.4)))*(1-dusk*.55)

  // Update shared GPU crowd workers
  const throng=g?.towns?.throng
  if(throng){
   if(!crowdList)crowdList=initRangeCrew(throng)
   const deckMat=(kit.root.parent&&kit.root.parent!==kit.scene?kit.root.parent:kit.root).matrix
   for(const e of crowdList){
    const yaw=Math.atan2(-(e.tx-e.x),-(e.tz-e.z))
    crowdSpot.set(e.x,e.y,e.z).applyMatrix4(deckMat)
    crowdDir.set(-sin(yaw),0,-cos(yaw)).transformDirection(deckMat)
    const cyc=((t+e.seed*.07)%12)<8?e.clip:e.alt
    e.who.put(crowdSpot.x,crowdSpot.y,crowdSpot.z,Math.atan2(-crowdDir.x,-crowdDir.z),cyc,t+e.seed*.13,null)
   }
  }
 }

 onKitClose(kit,()=>{
  untrackLens?.()
  if(crowdList){for(const e of crowdList)e.who.remove?.();crowdList=null}
  foamTexA?.dispose();foamTexB?.dispose();matFoamA.dispose();matFoamB.dispose()
 })

 // Initialize rollers cleanly on frame 0
 stepRoller(kegState,rollingKeg,CRIB_Y0,.016,null,false)
 stepRoller(tinState,rollingTin,CRIB_Y0+.14/COS_T,.016,null,false)
 stepRoller(bottleState,rollingBottle,CRIB_Y0+.14/COS_T,.016,null,false)

 // Register shared granite block into Mason (uses graniteMasonry once stage5-air lands)
 b.box(stoneKey,0xb9aca1,0,-.5,-0.3,1.2,.2,1.2)
}

registerProp('listing-range-light',buildListingRangeLight)

// Cheap distant stand-in (<= 3 batched Mason draws) readable 500+ m across Lower South Bay!
export function distantListingRangeLight(b,s){
 if(s.id!=='listing-range-light')return
 const m=b.at(0,0,0,0)
 // Dark granite crib base anchored in Lower South Bay
 m.box('granite',0xb9aca1,0,.35,-0.3,14.2,2.6,13.6)
 // Leaning red-and-white banded octagonal range light silhouette (true +X progression for unmistakable 6-deg heel!)
 m.round('plain',0xeee7d8,.24,3.1,0,2.65,3.2,2.65,8)
 m.round('plain',0xa82820,.58,5.6,0,2.40,2.2,2.40,8)
 m.round('plain',0xeee7d8,.90,7.8,0,2.15,2.2,2.15,8)
 m.round('plain',0xa82820,1.22,9.8,0,1.92,2.0,1.92,8)
 // Gallery & red copper cupola
 m.round('plain',0xa82820,1.42,11.0,0,2.62,.45,2.62,8)
 m.round('plain',0xffe8b0,1.58,12.3,0,1.32,1.8,1.32,8)
 m.round('plain',0xa82820,1.72,13.7,0,1.52,1.1,1.52,8)
 // Alder smokehouse & twin stacks on north-port
 m.box('oak',0x42362c,-4.5,3.2,-4.1,3.5,2.6,3.1)
 m.round('plain',0x282b30,-5.3,5.8,-4.2,.18,2.4,.18,6)
 m.round('plain',0x282b30,-3.7,5.7,-4.2,.18,2.2,.18,6)
}
