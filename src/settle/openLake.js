// Bespoke 1-metre-standard WebGPU architecture & live motion for Lake Nipissing's
// moored open-water settlements: Booth's Floating Wanigan & Manitou Shoal Tender.
// Pure Three.js PBR built on stopArt.js materials.
import * as T from 'three'
import {registerProp} from './registry.js'
import {
 addPart,mergeParts,beamGeo,onKitClose,
 sharedTimberMaterial,sharedPaintedWoodMaterial,sharedMetalMaterial,addCastBellParts
} from '../wonders/stopArt.js'
import {rockMaterial} from '../wildRocks.js'
import {windAt} from '../../shared/navy.js'
import {floatPose} from '../../shared/sites.js'
import {DIVE_BELL_X,DIVE_BELL_Z,DIVE_PUMP_X,DIVE_PUMP_Z,DIVE_MAX_DEPTH,divePos} from '../../shared/pair.js'
import {seeded} from '../../shared/rules.js'
import {outfit} from '../wardrobe.js'
import {women} from '../throng.js'
import {WALTZ_SPAN,waltzRise} from '../wonders/motion.js'

const {PI,sin,cos,min,max,abs,hypot,atan2}=Math

function makeRng(seed){
 let s=(seed|0)||1
 return ()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296}
}

function addBox(parts,w,h,d,cx,yBot,cz,col,shadeFn,rotY=0){
 const g=new T.BoxGeometry(w,h,d)
 if(rotY)g.rotateY(rotY)
 g.translate(cx,yBot+h*.5,cz)
 addPart(parts,g,col,shadeFn)
}

function addCyl(parts,rTop,rBot,h,segs,cx,yBot,cz,col,shadeFn){
 const g=new T.CylinderGeometry(rTop,rBot,h,segs)
 g.translate(cx,yBot+h*.5,cz)
 addPart(parts,g,col,shadeFn)
}

function addHorizCyl(parts,rTop,rBot,len,segs,cx,cy,cz,col,shadeFn,rx=0,ry=0,rz=0){
 const g=new T.CylinderGeometry(rTop,rBot,len,segs)
 if(rx)g.rotateX(rx)
 if(ry)g.rotateY(ry)
 if(rz)g.rotateZ(rz)
 g.translate(cx,cy,cz)
 addPart(parts,g,col,shadeFn)
}

// Wet waterline darkening: timber and hull soak dark-slick near y = -0.45 m (waterline).
const wetShade=(yWater=-.45)=>(_x,y)=>{
 const h=y-yWater
 if(h<=0)return .48
 if(h<.42)return .48+.52*(h/.42)
 return 1
}

// Build aged, varied, butt-jointed deck planks with narrow dark seams, wear-stains,
// mossy outer boards, and proud paler fresh repair patches nailed over old timber!
function buildPatchedDeck(wParts,mParts,{x,z,w,d,seed=1,patchCount=5,stainAt=null}){
 const R=makeRng(seed)
 const plankW=.38,nRows=Math.max(4,Math.round(d/plankW)),step=d/nRows
 // Dark sub-deck stringers visible down inside the 3 cm plank gaps!
 addBox(wParts,w-.16,.06,d-.16,x,-.13,z,0x2c2219)
 const silverTones=[0x8c8478,0x7e776c,0x958c7e,0x736c62]
 const heartTones=[0x9c7f5c,0x8b6f4f,0x7f6548,0xa58965]
 const dampTones=[0x686752,0x61604d,0x726b58]
 for(let i=0;i<nRows;i++){
  const pz=z-d/2+(i+.5)*step
  const edge=min(i,nRows-1-i)<2
  let cursor=x-w/2+.06
  const endX=x+w/2-.06
  // Staggered butt-jointed boards of random length (2.1..5.4 m) with 3 cm dark gaps!
  let seg=0
  while(cursor<endX-.25){
   const len=min(endX-cursor,2.1+R()*3.3+(seg===0?R()*1.2:0))
   const cx=cursor+len*.5
   let col=edge&&R()<.65?dampTones[Math.floor(R()*dampTones.length)]
    :R()<.48?silverTones[Math.floor(R()*silverTones.length)]
    :heartTones[Math.floor(R()*heartTones.length)]
   // Tar/soot wear darkening around work stations (forge, windlass, air pump).
   if(stainAt&&stainAt.some(([sx,sz,sr])=>hypot(cx-sx,pz-sz)<sr)){
    col=R()<.5?0x50453a:0x5c4f42
   }
   const yJit=(R()-.5)*.012
   const gap=.028+R()*.012
   addBox(wParts,max(.2,len-.035),.075,step-gap,cx,-.072+yJit,pz,col)
   cursor+=len
   seg++
  }
 }
 // Pale freshly sawn replacement repair patches nailed slightly proud (+8 mm) with dark iron nails!
 for(let p=0;p<patchCount;p++){
  const pw=.95+R()*1.65,pd=step*(1+Math.floor(R()*2))-.02
  const px=x+(R()-.5)*(w-pw-1.2),pz=z+(R()-.5)*(d-pd-1.2)
  const pCol=p%2?0xc4a572:0xb99864
  addBox(wParts,pw,.024,pd,px,.002,pz,pCol)
  for(const sx of [-1,1])for(const sz of [-1,1]){
   addCyl(mParts,.016,.016,.012,5,px+sx*(pw*.42),.022,pz+sz*(pd*.36),0x26282c)
  }
 }
}

// Build a floating timber crib raft with cross-laid wet logs, patched aged deck, and corner iron straps.
function buildTimberCrib(wParts,mParts,{x,z,w,d,depth=1.14,seed=1,kerbs=[1,1,1,1],patchCount=4,stainAt=null}){
 const wet=wetShade(-.45)
 const cribCol=[0x6d5239,0x5f4731,0x765a3f,0x543f2b]
 // Solid buoyancy core below the deck stringers.
 addBox(wParts,w-.32,depth-.12,d-.32,x,-depth,z,0x3a2b1e,wet)
 // Three tiers of heavy peeled cedar/pine perimeter crib logs dipping into the water.
 for(let t=0;t<3;t++){
  const ty=-depth+.16+t*.34,r=.175
  for(const sz of [-1,1]){
   const lz=z+sz*(d/2-.16)
   addPart(wParts,beamGeo([x-w/2+.06,ty,lz],[x+w/2-.06,ty,lz],r,r,8,{uvScale:.45}),cribCol[(t+1)%4],wet)
  }
  for(const sx of [-1,1]){
   const lx=x+sx*(w/2-.16)
   addPart(wParts,beamGeo([lx,ty+.09,z-d/2+.06],[lx,ty+.09,z+d/2-.06],r,r,8,{uvScale:.45}),cribCol[(t+2)%4],wet)
  }
 }
 buildPatchedDeck(wParts,mParts,{x,z,w,d,seed,patchCount,stainAt})
 // Heavy chamfered oak edge kerbs on specified sides [N(-z), S(+z), W(-x), E(+x)].
 if(kerbs[0])addBox(wParts,w,.14,.22,x,-.02,z-d/2+.11,0x5d4630)
 if(kerbs[1])addBox(wParts,w,.14,.22,x,-.02,z+d/2-.11,0x5d4630)
 if(kerbs[2])addBox(wParts,.22,.14,d,x-w/2+.11,-.02,z,0x5d4630)
 if(kerbs[3])addBox(wParts,.22,.14,d,x+w/2-.11,-.02,z,0x5d4630)
 for(const sx of [-1,1])for(const sz of [-1,1]){
  addBox(mParts,.26,.58,.26,x+sx*(w/2-.15),-.54,z+sz*(d/2-.15),0x2b2d31)
 }
}

function addMooringBitt(wParts,mParts,x,z){
 addBox(wParts,.42,.08,.42,x,0,z,0x58422d)
 addCyl(wParts,.11,.13,.60,10,x,.06,z,0x6b5037)
 addHorizCyl(mParts,.034,.034,.50,8,x,.44,z,0x2e3035,null,0,0,PI/2)
 for(let i=0;i<3;i++){
  const tor=new T.TorusGeometry(.18+i*.02,.028,7,14)
  tor.rotateX(PI/2);tor.translate(x,.10+i*.046,z)
  addPart(wParts,tor,0xb79b6f)
 }
}

// Coiled hemp hawser lying flat on the planks.
function addRopeCoil(wParts,x,z,r=.42,turns=4,col=0xb89c6f){
 for(let i=0;i<turns;i++){
  const tor=new T.TorusGeometry(r-i*.065,.032,7,16)
  tor.rotateX(PI/2);tor.translate(x,.034+(i%2)*.012,z)
  addPart(wParts,tor,col)
 }
}

// Weathered timber safety rail section between (x0,z0) and (x1,z1) with natural rustic posts.
function addRailSection(wParts,x0,z0,x1,z1,posts=3){
 for(let i=0;i<posts;i++){
  const u=posts===1?.5:i/(posts-1)
  addBox(wParts,.12,.88,.12,x0+(x1-x0)*u,0,z0+(z1-z0)*u,i%2?0x6e573e:0x7a654d)
 }
 addPart(wParts,beamGeo([x0,.80,z0],[x1,.80,z1],.055,.052,6),0x7c674f)
 addPart(wParts,beamGeo([x0,.44,z0],[x1,.44,z1],.042,.042,6),0x6c5842)
}

function addLanternGlass(host,x,y,z,scale=1){
 const glassMat=new T.MeshStandardMaterial({
  color:0xfff1c9,emissive:0xffad42,emissiveIntensity:1.1,
  roughness:.22,metalness:.05,transparent:true,opacity:.88
 })
 const bulb=new T.Mesh(new T.CylinderGeometry(.11*scale,.09*scale,.24*scale,10),glassMat)
 bulb.position.set(x,y,z)
 host.add(bulb)
 return {mesh:bulb,mat:glassMat}
}

// Animated circling Lake Nipissing herring gulls wheeling overhead (seen from 150+ m!).
function buildCirclingGulls(host,disposables,{count=6,cx=0,cz=0,rMin=8,rMax=17,yMin=11,yMax=18,seed=1}){
 const R=makeRng(seed)
 const bodyGeo=new T.ConeGeometry(.14,.68,6);bodyGeo.rotateX(PI/2)
 const wingGeo=new T.BoxGeometry(.82,.04,.22);wingGeo.translate(.41,0,0)
 const whiteMat=new T.MeshStandardMaterial({color:0xf2f4f6,roughness:.75})
 const tipMat=new T.MeshStandardMaterial({color:0x66707a,roughness:.75})
 disposables.push(bodyGeo,wingGeo,whiteMat,tipMat)
 const gulls=[]
 for(let i=0;i<count;i++){
  const g=new T.Group()
  g.add(new T.Mesh(bodyGeo,whiteMat))
  const wL=new T.Mesh(wingGeo,i%2?whiteMat:tipMat);wL.scale.x=-1
  const wR=new T.Mesh(wingGeo,i%2?whiteMat:tipMat)
  g.add(wL,wR)
  host.add(g)
  gulls.push({
   g,wL,wR,
   rad:rMin+R()*(rMax-rMin),
   h:yMin+R()*(yMax-yMin),
   spd:(.24+R()*.14)*(i%2?1:-1),
   ph:R()*PI*2,
   flap:4.2+R()*2.2
  })
 }
 return t=>{
  for(const b of gulls){
   const a=b.ph+t*b.spd
   const gx=cx+cos(a)*b.rad,gz=cz+sin(a)*b.rad
   const gy=b.h+sin(t*.7+b.ph)*1.1
   b.g.position.set(gx,gy,gz)
   // Face tangent to orbit & bank smoothly inward!
   const tx=-sin(a)*b.spd,tz=cos(a)*b.spd
   b.g.rotation.set(0,atan2(tx,tz),b.spd>0?.26:-.26,'YXZ')
   // Alternate graceful glide and slow wingbeats.
   const flapAmp=sin(t*.45+b.ph)>-.2?.42:.06
   const ang=sin(t*b.flap+b.ph)*flapAmp
   b.wL.rotation.z=-ang;b.wR.rotation.z=ang
  }
 }
}

// Working hull fenders (swaying rope-wrapped cedar logs) + pulsing waterline wave-foam wisps!
function buildWaterlineRig(host,disposables,timberMat,metalMat,{fenders=[],foamPts=[],chains=[]}){
 const wet=wetShade(-.45)
 // Swaying slung hull fenders
 const fObjs=[]
 for(let i=0;i<fenders.length;i++){
  const [fx,fz,rotY=0]=fenders[i]
  const fg=new T.Group()
  fg.position.set(fx,-.05,fz)
  const fp=[],fm=[]
  addPart(fp,beamGeo([0,0,0],[0,-.52,0],.022,.022,6),0x9e855c)
  addCyl(fp,.13,.13,.78,10,0,-.95,0,0x6e5339,wet)
  for(const ry of [-.86,-.28])addCyl(fm,.145,.145,.04,10,0,ry,0x33353a)
  const g1=mergeParts(fp),g2=mergeParts(fm);disposables.push(g1,g2)
  fg.add(new T.Mesh(g1,timberMat),new T.Mesh(g2,metalMat))
  fg.rotation.y=rotY
  host.add(fg)
  fObjs.push({g:fg,ph:i*1.3})
 }
 // Soft frothy waterline wash-foam beads & streaks pulsing gently along hull/cribs (NO hard-edged flat rings!)
 const fGeo=new T.SphereGeometry(.14,7,5)
 fGeo.scale(1.8,.22,1.15)
 const fMat=new T.MeshStandardMaterial({
  color:0xeef7fb,roughness:.92,metalness:0,transparent:true,opacity:.44,depthWrite:false
 })
 disposables.push(fGeo,fMat)
 const wisps=foamPts.map(([fx,fz,ry],i)=>{
  const m=new T.Mesh(fGeo,fMat)
  m.position.set(fx,-.44,fz)
  m.rotation.y=ry||0
  host.add(m)
  return {m,fx,fz,ph:i*.87}
 })
 // Working anchor chains stretching down into the deep lake from hawsepipes!
 const cGeo=new T.CylinderGeometry(.045,.045,1,6)
 const cMat=new T.MeshStandardMaterial({color:0x323438,roughness:.72,metalness:.65})
 disposables.push(cGeo,cMat)
 const chainObjs=chains.map(([ax,ay,az,bx,by,bz],i)=>{
  const m=new T.Mesh(cGeo,cMat)
  host.add(m)
  return {m,a:new T.Vector3(ax,ay,az),b:new T.Vector3(bx,by,bz),ph:i*1.7}
 })
 const tmpMid=new T.Vector3(),tmpDir=new T.Vector3(),upV=new T.Vector3(0,1,0)
 return (t,heaveY=0)=>{
  for(const f of fObjs){
   f.g.rotation.z=.09*sin(t*1.9+f.ph)
   f.g.position.y=-.05+.05*sin(t*1.6+f.ph)
  }
  for(const w of wisps){
   const pulse=.65+.55*sin(t*1.85+w.ph)
   w.m.position.y=-.44-heaveY*.55+.03*sin(t*2.1+w.ph)
   w.m.scale.set(pulse,1,pulse)
  }
  for(const c of chainObjs){
   const bY=c.b.y-heaveY
   tmpMid.set((c.a.x+c.b.x)*.5,(c.a.y+bY)*.5,(c.a.z+c.b.z)*.5)
   tmpDir.set(c.b.x-c.a.x,bY-c.a.y,c.b.z-c.a.z)
   const len=max(.2,tmpDir.length())
   c.m.position.copy(tmpMid)
   c.m.scale.set(1,len,1)
   c.m.quaternion.setFromUnitVectors(upV,tmpDir.normalize())
  }
 }
}

// Wind-leaning soft overlapping woodsmoke plume (continuous wispy trail, never bead spheres!).
function buildWindSmoke(host,disposables,{x,y,z,count=20,scale=1,height=7.8,col=0xc2cbd2}){
 const n=max(18,count*2)
 const sGeo=new T.IcosahedronGeometry(.48*scale,1)
 // 4 shared soft opacity tiers so puffs fade gently from stack base to dissolving downwind wisps!
 const mats=[.20,.14,.09,.045].map(op=>new T.MeshStandardMaterial({
  color:col,roughness:1,metalness:0,transparent:true,opacity:op,depthWrite:false
 }))
 disposables.push(sGeo,...mats)
 const puffs=Array.from({length:n},(_,i)=>{
  const m=new T.Mesh(sGeo,mats[0])
  host.add(m)
  return {m,ph:i/n,j1:sin(i*2.399),j2:cos(i*2.399)}
 })
 return (t,windX,windZ,boost=1)=>{
  for(const p of puffs){
   const u=((t*.14+p.ph)%1)
   const drift=u*u*8.2*scale+u*1.1*scale
   const wobble=(.18+u*.58)*scale
   p.m.position.set(
    x+windX*drift+p.j1*wobble+.22*sin(t*.9+p.ph*7),
    y+u*height*scale,
    z+windZ*drift+p.j2*wobble+.22*cos(t*.8+p.ph*6)
   )
   const sc=(.62+u*2.9)*boost
   p.m.scale.set(sc*1.15,sc*.62,sc*1.15)
   p.m.rotation.set(p.ph*5,t*.25+p.ph*9,p.j1*.4)
   const tier=u<.25?0:u<.55?1:u<.82?2:3
   if(p.m.material!==mats[tier])p.m.material=mats[tier]
  }
 }
}

// ── 1. BOOTH'S FLOATING WANIGAN (`wanigan-raft`) ──
function buildWanigan(kit){
 const {site:s,root}=kit
 const host=new T.Group()
 host.name='Booths Floating Wanigan'
 root.add(host)

 const disposables=[]
 const timberMat=sharedTimberMaterial()
 const paintMat=sharedPaintedWoodMaterial()
 const metalMat=sharedMetalMaterial()
 const wParts=[],pParts=[],mParts=[]
 const wet=wetShade(-.45)

 // Three tightened, aged & patched pine timber cribs matching shared/settle/east.js:
 // Main crib (17.6x14.8 at 0,-1.0), boom-gate slip (10.6x4.8 at 0,8.6), west forge pontoon (5.4x8.8 at -11.4,1.4).
 buildTimberCrib(wParts,mParts,{
  x:0,z:-1.0,w:17.6,d:14.8,depth:1.18,seed:101,kerbs:[1,0,0,1],patchCount:7,
  stainAt:[[3.6,8.2,3.0],[-6.6,2.4,2.4],[5.8,4.8,2.0]]
 })
 buildTimberCrib(wParts,mParts,{
  x:0,z:8.6,w:10.6,d:4.8,depth:1.08,seed:202,kerbs:[0,0,0,0],patchCount:3,
  stainAt:[[3.6,8.2,2.6]]
 })
 buildTimberCrib(wParts,mParts,{
  x:-11.4,z:1.4,w:5.4,d:8.8,depth:1.08,seed:303,kerbs:[1,1,1,0],patchCount:3,
  stainAt:[[-11.0,1.6,3.4]]
 })

 // Compact bolted iron toggle-straps across crib joints.
 for(const cx of [-3.4,0,3.4]){
  addBox(mParts,.14,.028,.46,cx,.002,6.3,0x2c2e32)
  for(const dz of [-.16,.16])addCyl(mParts,.026,.026,.022,6,cx,.024,6.3+dz,0x3c4047)
 }
 for(const cz of [-1.2,1.6,4.2]){
  addBox(mParts,.46,.028,.14,-8.7,.002,cz,0x2c2e32)
  for(const dx of [-.16,.16])addCyl(mParts,.026,.026,.022,6,-8.7+dx,.024,cz,0x3c4047)
 }

 // Mooring bitts & coiled hemp hawsers along deck edges.
 for(const [bx,bz] of [[-4.8,10.6],[4.8,10.6],[-4.8,6.7],[4.8,6.7],[-8.2,5.8],[8.2,5.8],[-13.5,5.2],[-13.5,-2.4]]){
  addMooringBitt(wParts,mParts,bx,bz)
 }
 addRopeCoil(wParts,-3.2,9.2,.44,4)
 addRopeCoil(wParts,6.2,5.2,.48,5)
 addRopeCoil(wParts,-7.8,5.0,.38,4)

 // Weathered cedar safety rails with honest working gaps!
 addRailSection(wParts,-8.4,-8.1,8.4,-8.1,7) // north back rail
 addRailSection(wParts,8.5,-7.9,8.5,-1.8,4)  // east rail behind nets
 addRailSection(wParts,8.5,1.4,8.5,5.8,3)    // east rail south section (gap at nets!)
 addRailSection(wParts,-8.5,-7.9,-8.5,-3.6,3)// west corner rail

 // ── LIVED-IN WANIGAN CLUTTER: Hog Pen, Vegetable Tubs, Tar Pot, Pike-Poles, Spare Oars ──
 // 1. Slatted cedar hog-pen & swill trough for our live cookhouse pig (x:-6.6, z:2.4)!
 addRailSection(wParts,-8.1,1.1,-5.2,1.1,3)
 addRailSection(wParts,-8.1,3.9,-5.2,3.9,3)
 addRailSection(wParts,-8.1,1.1,-8.1,3.9,3)
 addRailSection(wParts,-5.2,1.1,-5.2,2.1,2) // open gate gap for feeding!
 addBox(wParts,.95,.26,.42,-6.6,0,1.45,0x6a5036) // wooden swill trough
 addBox(wParts,.84,.08,.32,-6.6,.18,1.45,0x7f6c47) // mash inside trough

 // 2. Cookhouse vegetable barrel tubs brimming with cabbages & turnips (x:-5.8, z:-.9)!
 for(const [vx,vz,vegCol] of [[-5.7,-1.0,0x5a7f46],[-6.3,-.4,0x8c566e],[-5.5,-.2,0xb6955a]]){
  addCyl(wParts,.34,.30,.68,12,vx,0,vz,0x72563a)
  for(const hy of [.14,.54])addCyl(mParts,.35,.35,.04,12,vx,hy,vz,0x2e3034)
  for(let k=0;k<5;k++){
   const a=k*1.26,r=k===0?0:.14
   const veg=new T.DodecahedronGeometry(.11,1)
   veg.translate(vx+cos(a)*r,.66+(k===0?.05:0),vz+sin(a)*r)
   addPart(pParts,veg,vegCol)
  }
 }

 // 3. Black pine-tar caulking pot on iron tripod + oakum bundle & mallet (x:5.8, z:4.8)!
 const tx=5.8,tz=4.8
 for(let i=0;i<3;i++){
  const a=i*PI*2/3
  addPart(mParts,beamGeo([tx+cos(a)*.52,0,tz+sin(a)*.52],[tx,1.05,tz],.024,.022,6),0x2b2d32)
 }
 addCyl(mParts,.34,.28,.44,12,tx,.26,tz,0x232528) // iron cauldron
 addCyl(mParts,.31,.31,.04,12,tx,.68,tz,0x141517) // glossy black pine tar
 addBox(wParts,.55,.22,.34,tx+.68,0,tz-.28,0x8f744c) // oakum caulking bale

 // 4. Racked spruce pike-poles, peaveys & spare cedar oars leaning on the bunkhouse wall!
 for(let i=0;i<4;i++){
  const pz=-1.4+i*.32
  addPart(wParts,beamGeo([6.95,0,pz],[7.45,3.2,pz],.026,.024,6),0x9c7c54)
  addCyl(mParts,.01,.028,.22,6,7.45,3.18,pz,0x3c4047) // iron pike spike
 }
 // Spare cedar oars slung along the east rail.
 for(const oy of [.32,.56]){
  addPart(wParts,beamGeo([8.32,oy,1.8],[8.32,oy,5.4],.028,.024,6),0xa3855d)
  addBox(wParts,.04,.16,.72,8.32,oy-.08,5.1,0x997b54)
 }

 // ── TALL 13.5 m WANIGAN SPAR MAST, CROSS-YARD & 1.5 km STORM-LANTERN RIG (x:0.2, z:4.4) ──
 const mx=.2,mz=4.4
 addCyl(wParts,.10,.22,13.5,12,mx,0,mz,0x8c6d49)
 addBox(wParts,.95,.34,.95,mx,0,mz,0x58422d)
 for(const hy of [1.6,4.8,8.4,10.8,13.0])addCyl(mParts,.155,.155,.14,10,mx,hy,mz,0x2c2e32)
 addHorizCyl(wParts,.065,.08,4.2,8,mx,10.8,mz,0x806342,null,0,0,PI/2)
 // Iron shroud stays running down to deck ringbolts.
 for(const [sx,sz] of [[-3.4,2.4],[3.4,2.4],[0,7.8]]){
  addPart(mParts,beamGeo([mx,10.75,mz],[sx,.08,sz],.016,.016,6),0x36383c)
  addCyl(mParts,.065,.065,.12,6,sx,0,sz,0x2d2f33)
 }
 // Big brass storm-lantern hoisted high on the masthead (matches 1.5 km night beacon!).
 addPart(mParts,beamGeo([mx+1.55,10.8,mz],[mx+1.55,12.55,mz],.024,.024,6),0x2d2f33)
 addCyl(mParts,.28,.22,.16,10,mx+1.55,12.92,mz,0x7d6232)
 addCyl(mParts,.24,.26,.10,10,mx+1.55,12.38,mz,0x7d6232)
 const mastGlass=addLanternGlass(host,mx+1.55,12.68,mz,2.1)

 // ── BOOM-GATE A-FRAME WINDLASS GANTRY & INCLINED SKID (x:3.6, z:8.2) ──
 const gx=3.6,gz=8.2
 for(const sx of [-1,1]){
  addPart(wParts,beamGeo([gx+sx*1.45,0,gz-.95],[gx+sx*1.15,5.2,gz+.25],.14,.11,9,{uvScale:.4}),0x866745)
  addPart(wParts,beamGeo([gx+sx*1.45,0,gz+1.45],[gx+sx*1.15,5.2,gz+.25],.14,.11,9,{uvScale:.4}),0x795d3e)
  addBox(mParts,.34,.18,.34,gx+sx*1.45,0,gz-.95,0x2d2f33)
  addBox(mParts,.34,.18,.34,gx+sx*1.45,0,gz+1.45,0x2d2f33)
  addPart(wParts,beamGeo([gx+sx*1.3,2.4,gz-.38],[gx+sx*1.3,2.4,gz+.88],.085,.085,7),0x755a3c)
  addBox(mParts,.08,.48,.48,gx+sx*1.18,4.95,gz+.25,0x2d2f33)
 }
 addPart(wParts,beamGeo([gx-1.75,5.2,gz+.25],[gx+1.75,5.2,gz+.25],.15,.15,9,{uvScale:.45}),0x7a5d3d)
 addHorizCyl(mParts,.26,.26,.16,12,gx,4.76,gz+.25,0x33363b,null,0,0,PI/2)
 addPart(mParts,beamGeo([gx,5.18,gz+.25],[gx,4.76,gz+.25],.03,.03,6),0x2d2f33)
 // Inclined deadhead skid & oak rollers running down into open water.
 for(const sx of [-.82,.82]){
  addPart(wParts,beamGeo([gx+sx,.24,gz+.85],[gx+sx,-.48,gz+4.1],.13,.13,8,{uvScale:.5}),0x6b5138,wet)
 }
 for(let i=0;i<5;i++){
  const u=i/4,rz=gz+1.1+u*2.6,ry=.22-u*.56
  addHorizCyl(wParts,.09,.09,1.82,10,gx,ry,rz,0x856644,wet,0,0,PI/2)
 }
 for(const sx of [-1.0,1.0]){
  addBox(wParts,.18,1.38,.26,gx+sx,0,gz-.35,0x644b33)
  addHorizCyl(mParts,.11,.11,.22,8,gx+sx,1.18,gz-.35,0x2e3034,null,0,0,PI/2)
 }

 // ── FORGED IRON DINNER TRIANGLE GALLOWS (x:-1.0, z:1.9) ──
 addBox(wParts,.18,2.55,.18,-1.35,0,1.9,0x6b5138)
 addPart(wParts,beamGeo([-1.35,2.42,1.9],[-.56,2.42,1.9],.075,.075,6),0x75593d)
 addPart(wParts,beamGeo([-1.35,1.72,1.9],[-.82,2.42,1.9],.055,.055,6),0x6b5138)

 // ── PROPER TIMBER-FRAMED SMITHY FORGE SHED ON WEST PONTOON (x:-11.2, z:1.6) ──
 // Framed posts + 45-degree knee-braces + weathered board windbreak walls + rafters + tool rack + 3D coal bed!
 const fx=-11.2,fz=1.6
 for(const [px,pz,h] of [[-1.65,-2.1,3.15],[1.65,-2.1,2.72],[-1.65,2.1,3.15],[1.65,2.1,2.72]]){
  addBox(wParts,.18,h,.18,fx+px,0,fz+pz,0x604832)
  // Heavy 45-degree mortised knee-braces along Z and X!
  const dzDir=pz<0?1:-1,dxDir=px<0?1:-1
  addPart(wParts,beamGeo([fx+px,h-.72,fz+pz],[fx+px,h-.08,fz+pz+dzDir*.68],.065,.065,6),0x6e543a)
  addPart(wParts,beamGeo([fx+px,h-.68,fz+pz],[fx+px+dxDir*.64,h-.16,fz+pz],.065,.065,6),0x6e543a)
 }
 // Horizontal top plates, tie-beams & 5 sloped roof rafters visibly carrying the tin roof!
 addPart(wParts,beamGeo([fx-1.65,3.08,fz-2.15],[fx-1.65,3.08,fz+2.15],.10,.10,6),0x72583d)
 addPart(wParts,beamGeo([fx+1.65,2.68,fz-2.15],[fx+1.65,2.68,fz+2.15],.10,.10,6),0x72583d)
 for(let i=-2;i<=2;i++){
  const rz=fz+i*1.0
  addPart(wParts,beamGeo([fx-1.85,3.14,rz],[fx+1.85,2.68,rz],.075,.075,6),0x695037)
 }
 // Weathered vertical board-and-batten windbreak back wall (west side -X) + north half-wall shielding the fire!
 for(let i=0;i<11;i++){
  const bz=fz-2.0+i*.40
  const bCol=i%3===0?0x584637:i%2?0x665240:0x4f3e31
  addBox(wParts,.07,2.95,.36,fx-1.68,.06,bz,bCol)
 }
 for(let i=0;i<5;i++){
  const bx=fx-1.55+i*.38
  addBox(wParts,.34,2.85-i*.08,.07,bx,.06,fz-2.12,i%2?0x5e4a39:0x524132)
 }
 // Horizontal timber mid-girts & blacksmith tool rack (hanging iron tongs & horseshoes on windbreak wall!).
 addBox(wParts,.10,.12,4.2,fx-1.62,1.35,fz,0x70563c)
 for(let i=0;i<4;i++){
  const tz=fz-.9+i*.55
  addPart(mParts,beamGeo([fx-1.54,1.38,tz],[fx-1.54,.72,tz+.06],.018,.018,5),0x2d3035)
  addPart(mParts,beamGeo([fx-1.54,1.38,tz],[fx-1.54,.74,tz-.06],.018,.018,5),0x2d3035)
 }
 // Patched weathered galvanized corrugated tin roof (varied rust & zinc panels!).
 for(let i=-4;i<=4;i++){
  const rz=fz+i*.52
  const roof=new T.BoxGeometry(3.95,.05,.48)
  roof.rotateZ(-.115)
  roof.translate(fx,2.96,rz)
  addPart(mParts,roof,i%3===0?0x72594c:i%2?0x7a848a:0x687278)
 }
 // Insulated brick & wet-clay recessed hearth box + soot-darkened sheet-iron chimney hood + tall 6.5 m pipe!
 addBox(wParts,1.88,.14,1.42,fx-.52,0,fz-.55,0x574a41)
 addBox(wParts,1.66,.78,1.22,fx-.52,.14,fz-.55,0x864234)
 // Recessed brick kerb rim framing the deep coal pit!
 addBox(wParts,1.72,.14,.18,fx-.52,.90,fz-1.12,0x5e5750)
 addBox(wParts,1.72,.14,.18,fx-.52,.90,fz+.02,0x5e5750)
 addBox(wParts,.18,.14,1.26,fx-1.28,.90,fz-.55,0x5e5750)
 addBox(wParts,.18,.14,1.26,fx+.24,.90,fz-.55,0x5e5750)
 // Dark charcoal clinker bed heaped in 3D inside the recessed hearth!
 const coalRng=makeRng(404)
 for(let i=0;i<24;i++){
  const a=coalRng()*PI*2,rad=.06+coalRng()*.52
  const cx=fx-.52+cos(a)*rad,cz=fz-.55+sin(a)*rad*.78
  const cy=.92+(1-rad/.62)*.24+coalRng()*.06
  const chunk=new T.DodecahedronGeometry(.075+coalRng()*.065,0)
  chunk.scale(1.2,.75,1.0)
  chunk.translate(cx,cy,cz)
  addPart(mParts,chunk,i%3?0x1f1c1a:0x2d2724)
 }
 // Tilted plank coal-bin box beside the hearth.
 addBox(wParts,.92,.58,.64,fx-.75,0,fz+1.15,0x594533)
 for(let i=0;i<8;i++){
  const c=new T.DodecahedronGeometry(.09,0)
  c.translate(fx-.75+(coalRng()-.5)*.55,.55+coalRng()*.12,fz+1.15+(coalRng()-.5)*.38)
  addPart(mParts,c,0x1d1b19)
 }
 // Tapered sheet-iron hood + tall 6.5 m iron stovepipe (throws visible wind-leaning smoke!).
 addCyl(mParts,.22,.64,.98,8,fx-.52,1.62,fz-.55,0x2f3136)
 addCyl(mParts,.20,.22,3.9,8,fx-.52,2.58,fz-.55,0x2a2c30)
 // Cast-iron blacksmith anvil on hooped oak stump + stave quench barrel.
 addCyl(wParts,.34,.38,.66,12,fx+.78,0,fz+.45,0x614833)
 addCyl(wParts,.36,.36,.06,12,fx+.78,.54,fz+.45,0x2d2f33)
 addBox(mParts,.44,.14,.28,fx+.78,.66,fz+.45,0x2b2d32)
 addBox(mParts,.26,.16,.18,fx+.78,.79,fz+.45,0x2b2d32)
 addBox(mParts,.68,.16,.24,fx+.78,.94,fz+.45,0x3b3e44)
 addHorizCyl(mParts,.02,.09,.38,8,fx+1.28,1.02,fz+.45,0x45484f,null,0,0,-PI/2)
 addCyl(wParts,.32,.29,.76,12,fx+.88,0,fz-.85,0x694e34)
 for(const hy of [.14,.60])addCyl(mParts,.33,.33,.045,12,fx+.88,hy,fz-.85,0x2c2e32)
 const forgeGlass=addLanternGlass(host,fx+1.25,2.45,fz+1.5,.9)

 // Extra foreground wanigan clutter: stacked birch cordwood crib, vegetable tub with greens, gill-net rack & rope coil!
 for(let r=0;r<4;r++)for(let k=0;k<4;k++){
  addHorizCyl(wParts,.09,.08,1.35,7,2.4+k*.18,.09+r*.16,2.2,k%2?0x9c8262:0x765c3e,null,0,PI/2,PI/2)
 }
 addCyl(wParts,.36,.32,.62,12,1.65,0,.65,0x6e5136)
 addCyl(mParts,.37,.37,.04,12,1.65,.18,.65,0x2e3035)
 addCyl(mParts,.37,.37,.04,12,1.65,.52,.65,0x2e3035)
 for(let i=0;i<5;i++){
  const a=i*1.25
  const cab=new T.DodecahedronGeometry(.13,0);cab.translate(1.65+cos(a)*.14,.64,0.65+sin(a)*.14)
  addPart(pParts,cab,i%2?0x4f783e:0x668f4b) // fresh cabbages & greens in stave tub!
 }
 // Wooden drying rack with draped tan gill-net near starboard mid-deck (x:5.6, z:1.4)!
 addPart(wParts,beamGeo([5.6,0,0.4],[5.6,1.65,0.4],.055,.045,6),0x6e5237)
 addPart(wParts,beamGeo([5.6,0,2.4],[5.6,1.65,2.4],.055,.045,6),0x6e5237)
 addPart(wParts,beamGeo([5.6,1.60,0.3],[5.6,1.60,2.5],.045,.045,6),0x7c5d3f)
 for(let i=0;i<7;i++){
  addBox(pParts,.05,1.25+sin(i)*.15,.22,5.6+sin(i*.9)*.06,.28,.55+i*.28,i%2?0x766c55:0x625a46)
 }
 addRopeCoil(wParts,2.2,4.2,.44,4,0xb89c6c)


 // Assemble static merged meshes
 const woodGeo=mergeParts(wParts),paintGeo=mergeParts(pParts),metalGeo=mergeParts(mParts)
 disposables.push(woodGeo,paintGeo,metalGeo)
 const woodMesh=new T.Mesh(woodGeo,timberMat);woodMesh.castShadow=true;woodMesh.receiveShadow=true
 const paintMesh=new T.Mesh(paintGeo,paintMat);paintMesh.castShadow=true;paintMesh.receiveShadow=true
 const metalMesh=new T.Mesh(metalGeo,metalMat);metalMesh.castShadow=true;metalMesh.receiveShadow=true
 host.add(woodMesh,paintMesh,metalMesh)

 // ── ANIMATED SUB-ASSEMBLIES ──
 // A. Encircling White-Pine Log Boom Ring & Corralled Sawlogs
 const boomGroup=new T.Group()
 const bwParts=[],bmParts=[]
 const boomR=makeRng(777)
 const ringPts=[]
 for(let i=0;i<=22;i++){
  const ang=-PI*.72+(i/22)*(PI*1.44)
  const rx=17.8+1.2*sin(i*1.3),rz=14.6+1.0*cos(i*1.7)
  ringPts.push([sin(ang)*rx,-1.0-cos(ang)*rz])
 }
 for(let i=0;i<ringPts.length-1;i++){
  const [x0,z0]=ringPts[i],[x1,z1]=ringPts[i+1]
  const dx=x1-x0,dz=z1-z0,L=hypot(dx,dz),ux=dx/L,uz=dz/L
  addPart(bwParts,beamGeo([x0+ux*.26,-.42,z0+uz*.26],[x1-ux*.26,-.42,z1-uz*.26],.25,.22,9,{uvScale:.4}),i%2?0x886742:0x765938,wet)
  addPart(bmParts,beamGeo([x1-ux*.30,-.36,z1-uz*.30],[x1+ux*.30,-.36,z1+uz*.30],.042,.042,6),0x2d2f33)
 }
 for(let i=0;i<14;i++){
  const lx=-7.5+(i%7)*2.5+(boomR()-.5)*.8
  const lz=-11.2-Math.floor(i/7)*2.0+(boomR()-.5)*.6
  const ang=(boomR()-.5)*.55,len=2.6+boomR()*1.2,rad=.19+boomR()*.06
  addPart(bwParts,beamGeo([lx-cos(ang)*len/2,-.44,lz-sin(ang)*len/2],[lx+cos(ang)*len/2,-.44,lz+sin(ang)*len/2],rad,rad*.92,8,{uvScale:.5}),i%3?0x917049:0x7c5f3e,wet)
 }
 const bWoodGeo=mergeParts(bwParts),bMetalGeo=mergeParts(bmParts);disposables.push(bWoodGeo,bMetalGeo)
 boomGroup.add(new T.Mesh(bWoodGeo,timberMat),new T.Mesh(bMetalGeo,metalMat))
 host.add(boomGroup)

 // B. Windlass Drum & Waterlogged Pine Deadhead Log
 const windlassDrum=new T.Group()
 windlassDrum.position.set(gx,1.18,gz-.35)
 const dwParts=[],dmParts=[]
 addHorizCyl(dwParts,.22,.22,1.82,12,0,0,0,0x7e5e3d,null,0,0,PI/2)
 for(let i=-5;i<=5;i++){
  const t=new T.TorusGeometry(.245,.028,7,14);t.rotateY(PI/2);t.translate(i*.06,0,0)
  addPart(dwParts,t,0xc2a878)
 }
 addHorizCyl(dmParts,.34,.34,.06,12,-.80,0,0,0x2e3035,null,0,0,PI/2)
 for(let i=0;i<6;i++){
  const a=i*PI/3
  addPart(dwParts,beamGeo([-.90,0,0],[-.90,sin(a)*.82,cos(a)*.82],.045,.035,7),0x8f6c47)
 }
 const dWoodGeo=mergeParts(dwParts),dMetalGeo=mergeParts(dmParts);disposables.push(dWoodGeo,dMetalGeo)
 windlassDrum.add(new T.Mesh(dWoodGeo,timberMat),new T.Mesh(dMetalGeo,metalMat))
 host.add(windlassDrum)

 const deadheadLog=new T.Group()
 const dlParts=[],dlmParts=[]
 addPart(dlParts,beamGeo([0,0,-2.4],[0,0,2.4],.36,.30,12,{uvScale:.4}),0x4d3a27,wet)
 addPart(dlParts,beamGeo([.18,.08,-1.1],[.44,.32,-1.8],.08,.04,7),0x433120)
 addPart(dlmParts,beamGeo([-.34,.22,-1.7],[.34,.22,-1.7],.04,.04,6),0x2b2d31)
 addCyl(dlmParts,.1,.1,.08,8,0,.22,-1.7,0x33363b)
 const dlW=mergeParts(dlParts),dlM=mergeParts(dlmParts);disposables.push(dlW,dlM)
 const dlWM=new T.Mesh(dlW,timberMat);dlWM.castShadow=true;dlWM.receiveShadow=true
 deadheadLog.add(dlWM,new T.Mesh(dlM,metalMat))
 deadheadLog.position.set(gx,-.34,gz+3.65)
 host.add(deadheadLog)

 // C. Forged Iron Dinner Triangle
 const triangleGroup=new T.Group()
 triangleGroup.position.set(-.68,2.38,1.9)
 const triParts=[]
 addPart(triParts,beamGeo([0,0,0],[0,-.28,0],.012,.012,6),0x2e3034)
 addPart(triParts,beamGeo([0,-.28,0],[-.24,-.72,0],.022,.022,7),0x363a40)
 addPart(triParts,beamGeo([0,-.28,0],[.24,-.72,0],.022,.022,7),0x363a40)
 addPart(triParts,beamGeo([-.24,-.72,0],[.18,-.72,0],.022,.022,7),0x363a40)
 const triGeo=mergeParts(triParts);disposables.push(triGeo)
 triangleGroup.add(new T.Mesh(triGeo,metalMat))
 host.add(triangleGroup)

 // D. 3D Glowing Forge Coals, Flickering Flame Tongues, Bellows & Sparks!
 const glowCoalGeo=new T.DodecahedronGeometry(.075,0)
 const glowCoalMat=new T.MeshStandardMaterial({
  color:0x661a06,emissive:0xff4c08,emissiveIntensity:1.6,roughness:.82
 })
 disposables.push(glowCoalGeo,glowCoalMat)
 const hotCoals=[]
 for(let i=0;i<14;i++){
  const a=i*2.399,r=.04+(i%5)*.085
  const cm=new T.Mesh(glowCoalGeo,glowCoalMat)
  cm.position.set(fx-.52+cos(a)*r,1.02+(1-r/.42)*.14,fz-.55+sin(a)*r*.8)
  cm.scale.set(1.1,.85,.95);cm.rotation.set(i*.7,i*1.1,0)
  host.add(cm);hotCoals.push(cm)
 }
 // 3 sculpted translucent dancing flame tongues inside the coal hollow!
 const flameGeo=new T.ConeGeometry(.14,.46,6)
 flameGeo.translate(0,.23,0)
 const flameMat=new T.MeshStandardMaterial({
  color:0xffd26a,emissive:0xff7414,emissiveIntensity:2.8,
  roughness:.3,transparent:true,opacity:.78,depthWrite:false
 })
 disposables.push(flameGeo,flameMat)
 const flames=Array.from({length:3},(_,i)=>{
  const fm=new T.Mesh(flameGeo,flameMat)
  fm.position.set(fx-.52+(i-1)*.11,1.08,fz-.55+(i===1?-.05:.05))
  host.add(fm);return fm
 })

 const bellowsLeaf=new T.Group()
 bellowsLeaf.position.set(fx-.52,1.08,fz+.42)
 const bfParts=[]
 addBox(bfParts,.72,.08,.96,0,0,.48,0x6a492e)
 addBox(bfParts,.62,.16,.84,0,-.14,.44,0x3c2c22)
 const bfGeo=mergeParts(bfParts);disposables.push(bfGeo)
 bellowsLeaf.add(new T.Mesh(bfGeo,timberMat))
 host.add(bellowsLeaf)

 const sparkMat=new T.MeshStandardMaterial({color:0xffe49a,emissive:0xff9822,emissiveIntensity:2.6,roughness:.2})
 const sparkGeo=new T.SphereGeometry(.03,5,5);disposables.push(sparkGeo,sparkMat)
 const sparks=Array.from({length:12},(_,i)=>{
  const m=new T.Mesh(sparkGeo,sparkMat);m.visible=false;host.add(m);return {m,ph:i*.57}
 })

 // E. Large Wind-Rippling Red-and-Cream Logger's House Flag on the 13.5 m Mast!
 const flagGroup=new T.Group()
 flagGroup.position.set(mx,12.1,mz)
 const fGeo1=new T.PlaneGeometry(3.8,1.55,10,2);fGeo1.translate(1.9,0,0)
 const fMat1=new T.MeshStandardMaterial({color:0xa82e24,roughness:.85,side:T.DoubleSide})
 const fGeo2=new T.PlaneGeometry(3.8,.42,10,1);fGeo2.translate(1.9,0,.012)
 const fMat2=new T.MeshStandardMaterial({color:0xe8ddc2,roughness:.85,side:T.DoubleSide})
 const flagA=new T.Mesh(fGeo1,fMat1),flagB=new T.Mesh(fGeo2,fMat2)
 flagGroup.add(flagA,flagB)
 host.add(flagGroup)
 disposables.push(fGeo1,fMat1,fGeo2,fMat2)

 // F. Overhead laundry lines fluttering cleanly in the lake wind!
 const clothColors=[0xa8382c,0xd8d0bc,0x456078,0xc48b48]
 const washGeo=new T.PlaneGeometry(.58,.78,3,2);washGeo.translate(0,-.39,0)
 const washMats=clothColors.map(c=>new T.MeshStandardMaterial({color:c,roughness:.9,side:T.DoubleSide}))
 disposables.push(washGeo,...washMats)
 const washLine=new T.Mesh(beamGeo([-1.4,2.95,-1.5],[.2,3.45,4.4],.012,.012,5),timberMat)
 disposables.push(washLine.geometry);host.add(washLine)
 const washItems=[0,1,2,3,0].map((ci,i)=>{
  const u=.18+i*.16
  const m=new T.Mesh(washGeo,washMats[ci])
  m.position.set(-1.4+(1.6)*u,2.95+.50*u-.12*sin(u*PI),-1.5+5.9*u)
  m.rotation.y=PI/2-.24
  host.add(m);return {m,ph:i*1.4}
 })

 // G. Two tall wind-leaning smoke plumes (Cookhouse stovepipe + Forge stack) + 7 Circling Gulls + Working Waterline Rig!
 const tickCookSmoke=buildWindSmoke(host,disposables,{x:-3.8,y:4.8,z:-4.2,count:11,scale:1.15,height:9.2,col:0xdce1e6})
 const tickForgeSmoke=buildWindSmoke(host,disposables,{x:fx-.52,y:6.55,z:fz-.55,count:9,scale:1.05,height:8.2,col:0xbec4ca})
 const tickGulls=buildCirclingGulls(host,disposables,{count:7,cx:0,cz:0,rMin:8,rMax:17,yMin:12,yMax:19,seed:1892})
 const tickWaterRig=buildWaterlineRig(host,disposables,timberMat,metalMat,{
  fenders:[[-5.35,8.8,PI/2],[5.35,8.8,PI/2],[-4.2,11.05,0],[4.2,11.05,0],[-14.15,1.4,PI/2],[8.85,1.0,PI/2],[8.85,-4.0,PI/2]],
  foamPts:[
   [-5.4,9.8,0],[5.4,9.8,0],[0,11.2,0],[-8.9,4.2,PI/2],[-8.9,-3.8,PI/2],[8.9,4.0,PI/2],[8.9,-4.5,PI/2],
   [-14.2,3.8,PI/2],[-14.2,-1.2,PI/2],[-4.5,-8.5,0],[4.5,-8.5,0]
  ],
  chains:[[-8.2,0,-7.8,-11.5,-3.8,-11.2],[8.2,0,-7.8,11.5,-3.8,-11.2],[-13.4,0,5.2,-16.4,-3.8,7.4]]
 })

 if(kit.lights){
  kit.lights.push(
   {x:mx+1.55,y:12.68,z:mz,r:32,color:0xffb84d,on:g=>1-(g.day??1)*.85},
   {x:fx-.52,y:1.55,z:fz-.55,r:16,color:0xff7524,on:()=>.95}
  )
 }

 const prevTurn=kit.turn
 kit.turn=env=>{
  prevTurn?.(env)
  const {t,g,state,night}=env
  const wTime=g?.w?.time??t
  const fp=floatPose(s,wTime)
  const wind=windAt(wTime)
  const wRel=(wind.yaw||0)-(s.yaw||0)
  const wx=sin(wRel),wz=cos(wRel)

  // Log boom gently independent of the main crib heave!
  boomGroup.position.y=.06*sin(t*1.25)-fp.y*.35
  boomGroup.rotation.z=.009*sin(t*.9+.4)-fp.roll*.4

  // Flag & laundry align smoothly downwind with real windAt(wTime)!
  const flagYaw=atan2(-wz,wx)
  flagGroup.rotation.y=flagYaw+.14*sin(t*3.1)
  for(const w of washItems)w.m.rotation.x=.22+.26*sin(t*2.9+w.ph)

  mastGlass.mat.emissiveIntensity=.4+2.4*night
  forgeGlass.mat.emissiveIntensity=.45+1.45*night

  // Boom-gate windlass & deadhead
  const wState=state?.state?.[s.id+'.windlass']
  const wLive=!!wState&&wState.until>wTime
  const wAge=wLive?max(0,wTime-wState.at):0
  const heave=wLive?min(1,wAge/5.5)*(wState.paired?1:.55):0
  if(wLive)windlassDrum.rotation.x=wAge*(wState.paired?2.2:1.35)
  deadheadLog.position.set(gx,-.34+heave*.88+.035*(1-heave)*sin(t*1.6),gz+3.65-heave*2.35)
  deadheadLog.rotation.x=-.20*heave+.025*(1-heave)*cos(t*1.3)

  // Dinner triangle swing
  const triAt=state?.state?.[s.id+'.ring-triangle.at']??-999
  const triAge=wTime-triAt
  triangleGroup.rotation.z=triAge>=0&&triAge<8?.38*sin(triAge*8.5)*Math.exp(-triAge*.42):.02*sin(t*1.2)

  // 3D Forge firebed coals, dancing flames, bellows & sparks
  const fAt=state?.state?.[s.id+'.pump-forge.at']??-999
  const fAge=wTime-fAt
  const hot=fAge>=0&&fAge<14?Math.exp(-fAge*.16):0
  bellowsLeaf.rotation.x=hot?-.24*abs(sin(fAge*4.8)):0
  glowCoalMat.emissiveIntensity=1.2+2.6*hot+.35*sin(t*6.2)
  for(let i=0;i<flames.length;i++){
   const fm=flames[i],sc=.55+hot*.95+.22*sin(t*(8.5+i*2.3)+i)
   fm.scale.set(.75+.25*hot,sc,.75+.25*hot)
   fm.rotation.z=.14*sin(t*7.2+i*2.1)
  }
  for(const sp of sparks){
   sp.m.visible=hot>.06||sp.ph<.35
   if(!sp.m.visible)continue
   const u=((t*1.35+sp.ph)%1)
   sp.m.position.set(fx-.52+.22*sin(t*3+sp.ph*4),1.15+u*1.75,fz-.55+.20*cos(t*2.6+sp.ph*3))
   const sc=(1-u)*(.55+.85*hot)
   sp.m.scale.set(sc,sc,sc)
  }

  tickCookSmoke(t,wx,wz,1.0)
  tickForgeSmoke(t,wx,wz,1+.38*hot)
  tickGulls(t)
  tickWaterRig(t,fp.y)
 }

 onKitClose(kit,()=>{
  host.removeFromParent()
  for(const d of disposables)d.dispose()
  mastGlass.mesh.geometry.dispose();mastGlass.mat.dispose()
  forgeGlass.mesh.geometry.dispose();forgeGlass.mat.dispose()
 })
}

// Weathered painted wooden tug name board ("WAHNAPITAE · 1884") readable at 4-6 m through the bell porthole.
function makeWahnapitaeBoardTex(){
 const c=document.createElement('canvas');c.width=512;c.height=128
 const g=c.getContext('2d')
 const bg=g.createLinearGradient(0,0,0,128)
 bg.addColorStop(0,'#17241e');bg.addColorStop(.55,'#141f1a');bg.addColorStop(1,'#1c271d')
 g.fillStyle=bg;g.fillRect(0,0,512,128)
 for(let y=0;y<128;y+=4){
  g.fillStyle=y%8===0?'rgba(255,245,220,.05)':'rgba(0,0,0,.14)'
  g.fillRect(0,y,512,2)
 }
 g.strokeStyle='rgba(226,194,120,.86)';g.lineWidth=4
 g.strokeRect(10,10,492,108)
 g.strokeStyle='rgba(226,194,120,.38)';g.lineWidth=1.5
 g.strokeRect(17,17,478,94)
 for(const [bx,by] of [[24,24],[488,24],[24,104],[488,104]]){
  g.fillStyle='#967a44';g.beginPath();g.arc(bx,by,5,0,PI*2);g.fill()
 }
 g.textAlign='center';g.textBaseline='middle'
 g.font='bold 58px Georgia, serif'
 g.fillStyle='rgba(6,10,8,.9)';g.fillText('WAHNAPITAE',259,55)
 g.fillStyle='#f6e8c2';g.fillText('WAHNAPITAE',256,52)
 g.font='bold 21px Georgia, serif'
 g.fillStyle='#d4c290';g.fillText('LAKE NIPISSING · 1884',256,95)
 const alg=g.createLinearGradient(0,94,0,128)
 alg.addColorStop(0,'rgba(44,68,46,0)');alg.addColorStop(1,'rgba(34,54,36,.44)')
 g.fillStyle=alg;g.fillRect(0,94,512,34)
 const tex=new T.CanvasTexture(c)
 tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
 return tex
}

// Brushed & riveted aged dark-brass interior bulkhead texture (authentic tarnished cabin plates, never flat yellow!).
function makeAgedBrassTex(){
 const c=document.createElement('canvas');c.width=256;c.height=256
 const g=c.getContext('2d')
 const gr=g.createLinearGradient(0,0,0,256)
 gr.addColorStop(0,'#7b582c');gr.addColorStop(.48,'#6a4a24');gr.addColorStop(1,'#4d3418')
 g.fillStyle=gr;g.fillRect(0,0,256,256)
 const rng=makeRng(1884)
 // Subtle hammered dimples & oil-rubbed tarnish mottling
 for(let i=0;i<260;i++){
  const x=rng()*256,y=rng()*256,r=4+rng()*14
  g.fillStyle=rng()>.5?'rgba(220,175,98,.055)':'rgba(24,15,6,.085)'
  g.beginPath();g.arc(x,y,r,0,PI*2);g.fill()
 }
 // Horizontal brushed grain & dark riveted panel seams
 for(let y=0;y<256;y+=3){
  g.fillStyle=y%6===0?'rgba(255,216,140,.03)':'rgba(18,10,4,.045)'
  g.fillRect(0,y,256,1)
 }
 g.strokeStyle='rgba(20,12,4,.55)';g.lineWidth=3
 g.strokeRect(2,2,252,124);g.strokeRect(2,128,252,126)
 for(const sy of [12,118,138,244])for(let x=14;x<250;x+=28){
  g.fillStyle='rgba(18,10,4,.55)';g.beginPath();g.arc(x+1,sy+1,3.4,0,PI*2);g.fill()
  g.fillStyle='rgba(198,150,76,.65)';g.beginPath();g.arc(x,sy,3.0,0,PI*2);g.fill()
 }
 const tex=new T.CanvasTexture(c)
 tex.wrapS=T.RepeatWrapping;tex.wrapT=T.RepeatWrapping;tex.repeat.set(4,2)
 tex.colorSpace=T.SRGBColorSpace
 return tex
}

// Live hydrostatic brass depth dial (0-48 FT) mounted inside the diving bell beside the front porthole.
function makeDepthGauge(){
 const base=document.createElement('canvas');base.width=256;base.height=256
 const bg=base.getContext('2d')
 bg.fillStyle='#241a10';bg.fillRect(0,0,256,256)
 const face=bg.createRadialGradient(128,128,14,128,128,116)
 face.addColorStop(0,'#eadfc0');face.addColorStop(.78,'#c8b68c');face.addColorStop(1,'#7d6b48')
 bg.fillStyle=face;bg.beginPath();bg.arc(128,128,114,0,PI*2);bg.fill()
 bg.strokeStyle='#2c2116';bg.lineWidth=5;bg.beginPath();bg.arc(128,128,108,0,PI*2);bg.stroke()
 bg.textAlign='center';bg.textBaseline='middle'
 for(let i=0;i<=16;i++){
  const a=PI*.78+i*(PI*1.44/16),maj=i%4===0
  bg.strokeStyle=i>=12?'#882218':'#241c13';bg.lineWidth=maj?4:2
  bg.beginPath()
  bg.moveTo(128+cos(a)*(maj?80:90),128+sin(a)*(maj?80:90))
  bg.lineTo(128+cos(a)*103,128+sin(a)*103);bg.stroke()
  if(maj){
   bg.fillStyle=i>=12?'#7c1e15':'#221a12'
   bg.font='bold 16px Georgia, serif'
   bg.fillText(String(i*3),128+cos(a)*68,128+sin(a)*68)
  }
 }
 bg.fillStyle='#221a12';bg.font='bold 20px Georgia, serif'
 bg.fillText('DEPTH',128,92)
 // Recessed brass readout window below center hub for live feet counter
 bg.fillStyle='#2a2016';bg.fillRect(92,168,72,28)
 bg.strokeStyle='#8e6c32';bg.lineWidth=2.5;bg.strokeRect(92,168,72,28)

 const c=document.createElement('canvas');c.width=256;c.height=256
 const g=c.getContext('2d')
 const tex=new T.CanvasTexture(c)
 tex.colorSpace=T.SRGBColorSpace
 let lastFt=-1
 function setFeet(ft){
  const n=max(0,min(48,Math.round(ft)))
  if(n===lastFt)return
  lastFt=n
  g.drawImage(base,0,0)
  g.fillStyle='#f4e6be';g.textAlign='center';g.textBaseline='middle'
  g.font='bold 19px Georgia, serif'
  g.fillText(n+' FT',128,183)
  tex.needsUpdate=true
 }
 setFeet(0)
 return {tex,setFeet}
}

// Soft striated volumetric underwater light-shaft texture (pure CanvasTexture, 100% WebGPU).
function makeShaftTex(){
 const c=document.createElement('canvas');c.width=128;c.height=256
 const g=c.getContext('2d')
 const img=g.createImageData(128,256),d=img.data
 for(let y=0;y<256;y++){
  const v=y/255
  const vf=Math.min(1,v/.10)*Math.pow(1-v,1.05)
  for(let x=0;x<128;x++){
   const u=x/127
   const edge=Math.pow(Math.sin(u*PI),2.0)
   const streak=.62+.24*Math.sin(u*PI*5+.4)+.14*Math.sin(u*PI*11+1.7)
   const a=Math.max(0,Math.min(1,edge*vf*streak))
   const k=(y*128+x)*4
   d[k]=210;d[k+1]=252;d[k+2]=240;d[k+3]=Math.round(a*255)
  }
 }
 g.putImageData(img,0,0)
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace
 return tex
}

// Soft organic bottom-silt cloud puff texture (zero square edges).
function makeSiltTex(){
 const c=document.createElement('canvas');c.width=128;c.height=128
 const g=c.getContext('2d')
 const gr=g.createRadialGradient(64,64,6,64,64,62)
 gr.addColorStop(0,'rgba(154,138,96,.92)')
 gr.addColorStop(.42,'rgba(118,108,74,.58)')
 gr.addColorStop(.75,'rgba(84,80,58,.22)')
 gr.addColorStop(1,'rgba(68,70,52,0)')
 g.fillStyle=gr;g.fillRect(0,0,128,128)
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace
 return tex
}

// Sculpted multi-part Lake Nipissing Lake Sturgeon (Acipenser fulvescens) with dorsal/lateral scutes,
// flattened shovel snout, sensory barbels, swept tapered fins, and articulated heterocercal tail!
function buildSturgeonModel(disposables){
 const bodyParts=[],tailParts=[]
 const prof=[
  new T.Vector2(.003,1.18),new T.Vector2(.058,1.06),new T.Vector2(.108,.88),
  new T.Vector2(.162,.60),new T.Vector2(.198,.24),new T.Vector2(.188,-.14),
  new T.Vector2(.142,-.50),new T.Vector2(.088,-.80),new T.Vector2(.050,-1.02)
 ]
 const body=new T.LatheGeometry(prof,14)
 body.rotateX(PI/2)
 const bp=body.attributes.position
 for(let i=0;i<bp.count;i++){
  const x=bp.getX(i),y=bp.getY(i),z=bp.getZ(i)
  const snoutFlat=z>.65?1-(z-.65)*.55:1
  const ny=y<0?y*.58*snoutFlat:y*.88*snoutFlat
  const nx=x*(z>.75?1.15:.90)
  bp.setXYZ(i,nx,ny,z)
 }
 body.computeVertexNormals()
 const fishShade=(x,y,z)=>{
  const belly=y<-.03?1.48:y<.05?1.10:.74
  const mottle=.90+.16*sin(z*9.2+x*11)*cos(z*5.4)
  return belly*mottle
 }
 addPart(bodyParts,body,0x7b8062,fishShade)
 // Dorsal & lateral rows of armored diamond bony scutes
 for(let i=0;i<10;i++){
  const z=.54-i*.15,r=i<4?.132+.010*i:.162-(i-4)*.017
  const sc=new T.OctahedronGeometry(.036,0)
  sc.scale(.62,.50,1.45);sc.translate(0,r,z)
  addPart(bodyParts,sc,0xd8cca8)
  if(i>=1&&i<=8){
   for(const sx of [-1,1]){
    const ls=new T.OctahedronGeometry(.026,0)
    ls.scale(.40,.52,1.25);ls.translate(sx*(r+.015),.01,z-.04)
    addPart(bodyParts,ls,0xc6bc98)
   }
  }
 }
 // Tapered swept organic pectoral, pelvic & dorsal fins (smooth tapered cones, zero blocky boxes!)
 for(const sx of [-1,1]){
  const pec=new T.ConeGeometry(.12,.38,5)
  pec.scale(.20,1,.85);pec.rotateZ(-sx*1.38);pec.rotateY(-sx*.38);pec.translate(sx*.26,-.075,.28)
  addPart(bodyParts,pec,0x6d7254)
  const pel=new T.ConeGeometry(.075,.20,5)
  pel.scale(.20,1,.80);pel.rotateZ(-sx*1.32);pel.rotateY(-sx*.35);pel.translate(sx*.14,-.08,-.36)
  addPart(bodyParts,pel,0x696e52)
  const iris=new T.SphereGeometry(.028,7,6);iris.translate(sx*.108,.036,.82)
  addPart(bodyParts,iris,0xc8ae60)
  const eye=new T.SphereGeometry(.018,6,6);eye.translate(sx*.122,.038,.83)
  addPart(bodyParts,eye,0x141712)
  for(const bz of [.92,.99]){
   addPart(bodyParts,beamGeo([sx*(bz>.96?.028:.055),-.03,bz],[sx*(bz>.96?.038:.078),-.14,bz+.03],.007,.003,5),0xd4c8a2)
  }
 }
 const dors=new T.ConeGeometry(.10,.26,5)
 dors.scale(.20,1,.95);dors.rotateX(-.65);dors.translate(0,.16,-.56)
 addPart(bodyParts,dors,0x666c50)

 const upLobe=new T.ConeGeometry(.13,.60,5)
 upLobe.scale(.22,1,.85);upLobe.rotateX(-1.12);upLobe.translate(0,.16,-.26)
 addPart(tailParts,upLobe,0x74785b)
 const loLobe=new T.ConeGeometry(.10,.34,5)
 loLobe.scale(.22,1,.8);loLobe.rotateX(-2.15);loLobe.translate(0,-.09,-.15)
 addPart(tailParts,loLobe,0xaba788)

 const bGeo=mergeParts(bodyParts),tGeo=mergeParts(tailParts)
 const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.42,metalness:.10})
 disposables.push(bGeo,tGeo,mat)
 return ()=>{
  const g=new T.Group()
  const bm=new T.Mesh(bGeo,mat),tm=new T.Mesh(tGeo,mat)
  tm.position.set(0,0,-1.00)
  g.add(bm,tm)
  return {g,tail:tm}
 }
}

// ── 2. MANITOU SHOAL SURVEY & DIVING TENDER (`survey-barge`) ──
function buildSurveyBarge(kit){
 const {site:s,root,scene}=kit
 const host=new T.Group()
 host.name='Manitou Shoal Survey Tender'
 root.add(host)

 const disposables=[]
 const timberMat=sharedTimberMaterial()
 const paintMat=sharedPaintedWoodMaterial()
 const metalMat=sharedMetalMaterial()
 const wParts=[],pParts=[],mParts=[]
 const wet=wetShade(-.45)

 // ── Heavy Red-Oxide & Patched Oak Barge Scow Hull (10.8 x 19.6 m) ──
 addBox(pParts,10.4,.96,18.8,0,-1.22,0,0x352a24,wet)
 addBox(pParts,10.8,.525,19.6,0,-.60,0,0x7d3227,wet) // top cleanly at y=-0.075 UNDER the oak planks!
 addBox(pParts,10.88,.11,19.68,0,-.36,0,0xdcd1b8) // cream waterline boot-top
 for(const sx of [-1,1])for(const fy of [-.16,.02]){
  addBox(wParts,.18,.11,19.2,sx*5.44,fy,0,0x6e5339)
 }
 // Patched, weathered, butt-jointed oak scow deck planks!
 buildPatchedDeck(wParts,mParts,{
  x:0,z:0,w:10.4,d:19.2,seed:512,patchCount:6,
  stainAt:[[DIVE_BELL_X,7.2,2.6],[DIVE_PUMP_X,DIVE_PUMP_Z,2.4],[-3.6,8.4,1.8]]
 })
 // Low painted marine bulwark coamings + timber safety rails with working gaps!
 addBox(pParts,.22,.34,19.4,-5.28,-.06,0,0x6c2b22)
 addBox(pParts,10.7,.34,.22,0,-.06,-9.68,0x6c2b22)
 addBox(pParts,.22,.34,5.8,5.28,-.06,-6.7,0x6c2b22)
 addBox(pParts,.22,.34,3.2,5.28,-.06,8.1,0x6c2b22)
 addBox(pParts,2.8,.34,.22,-3.9,-.06,9.68,0x6c2b22)
 addBox(pParts,2.4,.34,.22,4.1,-.06,9.68,0x6c2b22)
 addRailSection(wParts,-5.2,-9.5,5.2,-9.5,5)
 addRailSection(wParts,-5.2,-9.2,-5.2,-1.0,4)
 addRailSection(wParts,-5.2,2.0,-5.2,9.2,4)

 // Connected starboard boarding pontoon (x:6.6, z:1.8, w:2.8, d:9.6)
 buildTimberCrib(wParts,mParts,{x:6.6,z:1.8,w:2.8,d:9.6,depth:.96,seed:505,kerbs:[1,1,0,0],patchCount:3})
 for(const [bx,bz] of [[7.6,6.1],[7.6,-2.5],[7.6,1.8],[-4.6,9.0],[4.6,9.0],[-4.6,-9.0],[4.6,-9.0]]){
  addMooringBitt(wParts,mParts,bx,bz)
 }

 // ── LIVED-IN HYDROGRAPHIC & SALVAGE DECK CLUTTER ──
 // 1. Spare red-and-white striped spar buoys lashed in oak chocks along port mid-deck!
 for(const [sy,sx] of [[.26,-4.45],[.26,-3.95]]){
  addBox(wParts,.72,.14,.18,-4.2,0,5.2,0x5e4630)
  addBox(wParts,.72,.14,.18,-4.2,0,3.2,0x5e4630)
  addHorizCyl(pParts,.16,.14,1.6,10,sx,sy,4.8,0xb23228,null,PI/2,0,0)
  addHorizCyl(pParts,.15,.16,1.4,10,sx,sy,3.3,0xebe4d2,null,PI/2,0,0)
 }
 // 2. Surveyor's wooden tripod & gleaming brass transit + red-white stadia rods (x:3.8, z:4.8)!
 const stx=3.8,stz=4.8
 for(let i=0;i<3;i++){
  const a=i*PI*2/3+.3
  addPart(wParts,beamGeo([stx+cos(a)*.42,0,stz+sin(a)*.42],[stx,1.32,stz],.024,.02,6),0x886743)
 }
 addCyl(mParts,.09,.10,.16,10,stx,1.30,stz,0xb08b3f)
 addHorizCyl(mParts,.038,.034,.36,10,stx,1.44,stz,0xc29c4a,null,PI/2,.4,0)
 for(let i=0;i<3;i++){
  addBox(pParts,.06,2.1,.04,4.75,0,-3.6+i*.18,i%2?0xb23228:0xebe4d2)
 }
 // 3. Heavy coiled canvas diving hose, hawser coils, tar bucket & anchor windlass capstan!
 addRopeCoil(wParts,-1.4,4.8,.48,5,0x665e4e)
 addRopeCoil(wParts,4.1,7.0,.42,4,0xb89c6f)
 addCyl(mParts,.18,.15,.34,10,2.8,0,6.2,0x25272b) // tar caulking pail
 addCyl(mParts,.28,.34,.44,10,-4.4,.04,8.6,0x33363b) // port bow anchor capstan

 // ── TALL 11.4 m OAK A-FRAME DIVING-BELL DERRICK (overhanging bow at DIVE_BELL_X=1.0, DIVE_BELL_Z=10.6) ──
 const dx=DIVE_BELL_X,dz=6.6,tipZ=DIVE_BELL_Z,tipY=11.4
 for(const sx of [-1,1]){
  addPart(wParts,beamGeo([dx+sx*2.05,0,dz],[dx+sx*.38,tipY,tipZ],.18,.13,9,{uvScale:.4}),0x805f3e)
  addPart(wParts,beamGeo([dx+sx*2.05,0,dz-3.8],[dx+sx*.38,tipY,tipZ],.12,.095,8,{uvScale:.4}),0x715437)
  addBox(mParts,.42,.22,.42,dx+sx*2.05,0,dz,0x2d2f33)
  addBox(mParts,.34,.18,.34,dx+sx*2.05,0,dz-3.8,0x2d2f33)
 }
 addPart(wParts,beamGeo([dx-1.55,3.4,dz+1.2],[dx+1.55,3.4,dz+1.2],.11,.11,8),0x75583a)
 addPart(wParts,beamGeo([dx-1.10,6.8,dz+2.4],[dx+1.10,6.8,dz+2.4],.10,.10,8),0x75583a)
 addPart(wParts,beamGeo([dx-.66,9.4,dz+3.3],[dx+.66,9.4,dz+3.3],.09,.09,8),0x75583a)
 addPart(wParts,beamGeo([dx-1.52,3.4,dz+1.2],[dx+1.08,6.8,dz+2.4],.07,.07,6),0x694f34)
 addPart(wParts,beamGeo([dx+1.52,3.4,dz+1.2],[dx-1.08,6.8,dz+2.4],.07,.07,6),0x694f34)
 addBox(mParts,1.15,.30,.46,dx,tipY-.12,tipZ,0x2c2f34)
 addHorizCyl(mParts,.34,.34,.20,14,dx,tipY-.46,tipZ,0x8c703a,null,0,0,PI/2)
 // Geared winch drum seated squarely inside its iron stanchions at y = 0.72 m!
 for(const sx of [-.95,.95])addBox(mParts,.16,1.1,.52,dx+sx,0,dz-.2,0x2f3237)
 addHorizCyl(wParts,.24,.24,1.76,12,dx,.72,dz-.2,0xb69c6c,null,0,0,PI/2)
 addHorizCyl(mParts,.36,.36,.07,14,dx-.78,.72,dz-.2,0x33363b,null,0,0,PI/2)
 addPart(wParts,beamGeo([dx,.88,dz-.2],[dx,tipY-.38,tipZ],.034,.034,6),0xc3a876)

 // ── TWIN-FLYWHEEL BRASS HAND-CRANK DIVING AIR PUMP (x:DIVE_PUMP_X, z:DIVE_PUMP_Z) ──
 const px=DIVE_PUMP_X,pz=DIVE_PUMP_Z
 addBox(wParts,1.16,.88,.84,px,0,pz,0x6a4b32)
 addBox(mParts,1.22,.08,.90,px,.86,pz,0x2e3035)
 for(const cx of [-.24,.24]){
  addCyl(mParts,.12,.12,.68,12,px+cx,.92,pz,0x9e7e3e) // dull aged brass cylinders
  addCyl(mParts,.15,.15,.08,12,px+cx,1.56,pz,0x4c7464) // verdigris brass cap!
 }
 addHorizCyl(mParts,.11,.11,.05,12,px,1.46,pz+.42,0xe2d2aa,null,PI/2,0,0)
 const hoseGeo=new T.TubeGeometry(new T.CatmullRomCurve3([
  new T.Vector3(px+.45,.42,pz+.35),new T.Vector3(px+1.1,.09,pz+1.5),
  new T.Vector3(dx-.45,.09,dz+2.5),new T.Vector3(dx-.18,.18,tipZ-.7)
 ]),18,.045,8,false)
 addPart(wParts,hoseGeo,0x4e483d)

 // ── BOW BRASS SOUNDING-LEAD REEL (x:-3.6, z:8.4) ──
 addBox(mParts,.16,.98,.16,-3.6,0,8.4,0x2d2f33)
 addHorizCyl(mParts,.28,.28,.24,12,-3.6,.96,8.4,0xa88642,null,0,0,PI/2)
 addPart(wParts,beamGeo([-3.6,.96,8.4],[-3.6,-1.1,9.9],.014,.014,6),0xc7b084)

 // Assemble static hull/deck/derrick meshes on the heaving/tilting tender root!
 const woodGeo=mergeParts(wParts),paintGeo=mergeParts(pParts),metalGeo=mergeParts(mParts)
 disposables.push(woodGeo,paintGeo,metalGeo)
 const woodMesh=new T.Mesh(woodGeo,timberMat);woodMesh.castShadow=true;woodMesh.receiveShadow=true
 const paintMesh=new T.Mesh(paintGeo,paintMat);paintMesh.castShadow=true;paintMesh.receiveShadow=true
 const metalMesh=new T.Mesh(metalGeo,metalMat);metalMesh.castShadow=true;metalMesh.receiveShadow=true
 host.add(woodMesh,paintMesh,metalMesh)

 // ── FIXED BEDROCK GROUP (Attached to `scene` so Granite Shoal & 14 m Seafloor NEVER heave with the barge!) ──
 const bedrockHost=new T.Group()
 bedrockHost.name='Manitou Granite Shoal & 14m Wreck Floor'
 bedrockHost.position.set(s.x,s.y,s.z)
 bedrockHost.rotation.y=s.yaw||0
 scene.add(bedrockHost)

 const rRockParts=[],rMetalParts=[],rWoodParts=[]
 const rRng=makeRng(909)
 // 1. Half-awash Shield granite shoal & canted riveted iron steam-boiler off the port bow!
 for(const [rx,ry,rz,sx,sy,sz] of [
  [-3.2,-1.05,15.6,6.8,2.1,5.6],[-6.0,-1.35,14.2,4.2,1.8,3.6],
  [-.6,-1.45,16.4,4.0,1.7,3.8],[-2.6,-.62,14.8,2.8,1.2,2.4]
 ]){
  const g=new T.DodecahedronGeometry(1,2),pos=g.attributes.position
  for(let i=0;i<pos.count;i++){
   const vx=pos.getX(i),vy=pos.getY(i),vz=pos.getZ(i)
   const n=.88+.20*sin(vx*3.3+vz*2.5+rRng()*.6)
   pos.setXYZ(i,vx*sx*.5*n,vy*sy*.5*(vy>0?.55:1),vz*sz*.5*n)
  }
  g.translate(rx,ry,rz);addPart(rRockParts,g,0x555a61,wet)
 }
 const bx=-3.1,by=-.28,bz=15.3
 addHorizCyl(rMetalParts,.62,.62,3.6,18,bx,by,bz,0x6e4230,wet,0,.42,PI/2-.22)
 for(const off of [-1.05,0,1.05]){
  addHorizCyl(rMetalParts,.66,.66,.13,18,bx+off*.88,by-off*.20,bz-off*.39,0x3c271f,wet,0,.42,PI/2-.22)
 }
 addCyl(rMetalParts,.28,.31,.46,14,bx-.15,by+.42,bz+.05,0xa88440,wet)
 addCyl(rMetalParts,.33,.33,.07,14,bx-.15,by+.84,bz+.05,0x486e5f) // green patina flange
 for(let i=0;i<6;i++){
  const rz=13.8+i*.68,hTop=.08+sin(i*.55)*.14
  addPart(rWoodParts,beamGeo([-5.3,-.85,rz],[-4.1,hTop,rz+.15],.09,.075,7),0x6b533d,wet)
  addPart(rWoodParts,beamGeo([-4.1,hTop,rz+.15],[-2.8,-.68,rz+.28],.08,.07,7),0x5a4532,wet)
 }
 const wx=-.95,wy=-.24,wz=14.9
 const wRim=new T.TorusGeometry(.52,.044,8,20);wRim.rotateX(PI/3);wRim.rotateZ(.35);wRim.translate(wx,wy,wz)
 addPart(rMetalParts,wRim,0xb89242,wet)
 for(let i=0;i<6;i++){
  const a=i*PI/3
  addPart(rMetalParts,beamGeo([wx,wy,wz],[wx+cos(a)*.66,wy+sin(a)*.36,wz+sin(a)*.48],.024,.02,6),0xaa843a,wet)
 }

 // 2. WORTH DIVING 13 METRES FOR: Granite Canyon, Sunken Paddle-Tug "Wahnapitae" + Name Board, Light Shafts, Sturgeon & Salvage!
 // floorY = -11.25 places the granite canyon floor right beneath the bell bottom landing (bellY = -11.05)!
 const fx0=DIVE_BELL_X,fz0=DIVE_BELL_Z,floorY=-11.25
 for(const [rx,ry,rz,sx,sy,sz] of [
  [fx0,floorY-.82,fz0+1.5,20,1.65,20],
  [fx0-6.2,floorY+1.5,fz0+3.2,6.5,5.4,9.0],
  [fx0+6.6,floorY+1.7,fz0+4.0,7.0,5.8,8.5],
  [fx0+.4,floorY+2.5,fz0+9.8,14.0,6.4,5.2],
  [fx0-1.4,floorY+.24,fz0+3.1,2.8,.85,2.2]
 ]){
  const g=new T.DodecahedronGeometry(1,2),pos=g.attributes.position
  for(let i=0;i<pos.count;i++){
   const vx=pos.getX(i),vy=pos.getY(i),vz=pos.getZ(i)
   const n=.88+.20*sin(vx*2.9+vz*3.1+rRng())
   pos.setXYZ(i,vx*sx*.5*n,vy*sy*.5*(vy>0&&ry<floorY?.45:1),vz*sz*.5*n)
  }
  g.translate(rx,ry,rz);addPart(rRockParts,g,0x4c545d)
 }

 // Readable sunken 1880s wooden paddle-tug "WAHNAPITAE" resting 4.8 m directly ahead of the bell porthole!
 // Note: looking +Z from the bell, +X is screen-LEFT and -X is screen-RIGHT!
 const tugGroup=new T.Group()
 tugGroup.position.set(fx0+.10,floorY+.12,fz0+4.95)
 tugGroup.rotation.set(.04,.08,-.10)
 bedrockHost.add(tugGroup)
 const twParts=[],tmParts=[],tpParts=[]
 addPart(twParts,beamGeo([-4.2,.10,0],[4.1,.25,0],.26,.22,8),0x4b3a2b)
 addBox(twParts,7.0,.18,2.7,0,.78,.85,0x5a4634)
 for(let sRow=0;sRow<7;sRow++){
  const sy=.28+sRow*.23
  const pCol=sRow%3===0?0x5c4734:sRow%2?0x68513c:0x4f3e2e
  addBox(twParts,4.4,.20,.11,-.25,sy,-.42,pCol)
  if(sRow!==2&&sRow!==3)addBox(twParts,2.2,.20,.11,2.95,sy,-.42,pCol)
 }
 addBox(tpParts,7.2,.11,.16,0,1.82,-.46,0xd8ceba)
 addBox(tpParts,7.2,.22,.13,0,1.98,-.44,0x27352e)
 addPart(twParts,beamGeo([-3.5,.12,-.38],[-4.05,2.15,-.38],.14,.11,7),0x5a4634)
 for(let i=0;i<11;i++){
  const rx=-3.2+i*.64
  addPart(twParts,beamGeo([rx,.18,-.28],[rx,2.12+sin(i*.5)*.16,-.32],.095,.075,6),0x483829)
  addPart(twParts,beamGeo([rx,.18,1.95],[rx,1.95+cos(i*.5)*.2,2.1],.095,.075,6),0x3f3124)
 }
 // Pilothouse frame, spoked brass helm & engine telegraph atop the deck (slightly right-of-center)
 for(const [px2,pz2] of [[-1.65,.2],[-.15,.2],[-1.65,1.5],[-.15,1.5]]){
  addBox(twParts,.13,1.55,.13,px2,.86,pz2,0x644e39)
 }
 addBox(tpParts,1.72,.12,1.52,-.9,2.38,.85,0x36443d)
 addBox(tpParts,1.62,.58,.10,-.9,.92,.20,0xc6bca6)
 const hRim=new T.TorusGeometry(.34,.032,7,16);hRim.translate(-.9,1.56,.46)
 addPart(tmParts,hRim,0xb89248)
 addCyl(tmParts,.14,.19,1.08,10,-2.15,.86,.45,0x8a723e)
 addCyl(tmParts,.18,.18,.22,10,-2.15,1.92,.45,0x4c7866)
 // Fallen riveted iron smokestack leaning aft from the boiler deck
 addPart(tmParts,beamGeo([.45,.95,.95],[1.85,2.75,1.55],.34,.31,12),0x3b3532)
 // Upright 3.1 m spoked iron-and-oak side paddlewheel on the left (+X = screen-LEFT) framing the name board!
 const pwx=2.05,pwy=1.74,pwz=-.68
 for(const dzOff of [-.34,.34]){
  const pwRim=new T.TorusGeometry(1.48,.07,8,24);pwRim.translate(pwx,pwy,pwz+dzOff)
  addPart(tmParts,pwRim,0x52483f)
 }
 addHorizCyl(tmParts,.24,.24,1.04,12,pwx,pwy,pwz,0x424a45,null,PI/2,0,0)
 for(let i=0;i<10;i++){
  const a=i*PI/5,ca=cos(a),sa=sin(a)
  addPart(tmParts,beamGeo([pwx,pwy,pwz-.32],[pwx+ca*1.48,pwy+sa*1.48,pwz-.32],.042,.035,6),0x5a4e42)
  addPart(tmParts,beamGeo([pwx,pwy,pwz+.32],[pwx+ca*1.48,pwy+sa*1.48,pwz+.32],.042,.035,6),0x5a4e42)
  addBox(twParts,.11,.34,.76,pwx+ca*1.42,pwy+sa*1.42-.17,pwz,0x765c42)
 }
 const twGeo=mergeParts(twParts),tmGeo=mergeParts(tmParts),tpGeo=mergeParts(tpParts)
 disposables.push(twGeo,tmGeo,tpGeo)
 tugGroup.add(new T.Mesh(twGeo,timberMat),new T.Mesh(tmGeo,metalMat),new T.Mesh(tpGeo,paintMat))

 // Crisp weathered painted wooden NAME BOARD ("WAHNAPITAE · 1884") centered dead-ahead of the front porthole!
 const boardTex=makeWahnapitaeBoardTex()
 const boardMat=new T.MeshStandardMaterial({map:boardTex,roughness:.55,metalness:.06,emissive:0x322918,emissiveIntensity:.34})
 const boardBack=new T.Mesh(new T.BoxGeometry(2.32,.56,.08),timberMat)
 boardBack.position.set(-.68,1.50,-.52)
 const boardFace=new T.Mesh(new T.PlaneGeometry(2.24,.50),boardMat)
 boardFace.position.set(-.68,1.50,-.565)
 boardFace.rotation.y=PI
 tugGroup.add(boardBack,boardFace)
 disposables.push(boardTex,boardMat,boardBack.geometry,boardFace.geometry)

 // Spilled freight barrels & copper ingots scattered along the granite canyon floor
 for(let i=0;i<6;i++){
  const ix=fx0-1.6+i*.58,iz=fz0+3.45+(i%2)*.42
  addBox(rMetalParts,.40,.14,.18,ix,floorY+.28,iz,i%2?0xcc7c48:0xad6238,null,i*.45)
 }
 for(const [bx2,bz2] of [[fx0+2.4,fz0+3.3],[fx0-2.5,fz0+3.5]]){
  addHorizCyl(rWoodParts,.30,.28,.78,10,bx2,floorY+.30,bz2,0x664e38,null,0,bx2,PI/2)
 }
 // Raised granite salvage ledge & open captain's chart-box visible cleanly in the lower-right of the porthole!
 const slx=fx0-.88,sly=floorY+.78,slz=fz0+3.35
 addBox(rRockParts,1.45,.66,1.15,slx,floorY+.06,slz,0x4c545d)
 addBox(rWoodParts,.72,.26,.44,slx,sly-.10,slz,0x5a402a,null,.32)
 addBox(rMetalParts,.76,.05,.46,slx,sly+.08,slz,0x8a6d38,null,.32)

 const rRockGeo=mergeParts(rRockParts),rMetalGeo=mergeParts(rMetalParts),rWoodGeo=mergeParts(rWoodParts)
 disposables.push(rRockGeo,rMetalGeo,rWoodGeo)
 const rRockM=new T.Mesh(rRockGeo,rockMaterial());rRockM.castShadow=true;rRockM.receiveShadow=true
 const rMetalM=new T.Mesh(rMetalGeo,metalMat);rMetalM.castShadow=true;rMetalM.receiveShadow=true
 const rWoodM=new T.Mesh(rWoodGeo,timberMat);rWoodM.castShadow=true;rWoodM.receiveShadow=true
 bedrockHost.add(rRockM,rMetalM,rWoodM)

 // SOMETHING TO FIND: The Wahnapitae's gleaming sealed brass log-tube resting on the open salvage box!
 const findGroup=new T.Group()
 findGroup.position.set(slx,sly+.26,slz-.05)
 findGroup.rotation.set(.18,.42,-.10)
 const fTubeMat=new T.MeshStandardMaterial({
  color:0xe8bc5a,emissive:0x784e10,emissiveIntensity:.65,roughness:.26,metalness:.74
 })
 const fWaxMat=new T.MeshStandardMaterial({color:0x9c281e,emissive:0x420e08,emissiveIntensity:.45,roughness:.45})
 const fTube=new T.Mesh(new T.CylinderGeometry(.078,.078,.54,14).rotateZ(PI/2),fTubeMat)
 const fCap1=new T.Mesh(new T.CylinderGeometry(.092,.092,.085,14).rotateZ(PI/2).translate(-.27,0,0),fTubeMat)
 const fCap2=new T.Mesh(new T.CylinderGeometry(.092,.092,.085,14).rotateZ(PI/2).translate(.27,0,0),fTubeMat)
 const fSeal=new T.Mesh(new T.SphereGeometry(.044,8,8).translate(0,.075,0),fWaxMat)
 const glintMat=new T.MeshBasicMaterial({
  color:0xffe49c,transparent:true,opacity:.72,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide
 })
 const glintA=new T.Mesh(new T.PlaneGeometry(.52,.085),glintMat)
 const glintB=new T.Mesh(new T.PlaneGeometry(.085,.52),glintMat)
 glintA.position.set(0,.10,-.09);glintB.position.set(0,.10,-.09)
 findGroup.add(fTube,fCap1,fCap2,fSeal,glintA,glintB)
 bedrockHost.add(findGroup)
 disposables.push(fTubeMat,fWaxMat,glintMat,fTube.geometry,fCap1.geometry,fCap2.geometry,fSeal.geometry,glintA.geometry,glintB.geometry)

 // Swaying deep-water lake pondweed fronds rooted beside the granite boulders
 const weedGeo=new T.PlaneGeometry(.18,1.55,1,5);weedGeo.translate(0,.775,0)
 const weedMat=new T.MeshStandardMaterial({color:0x3a523c,roughness:.85,side:T.DoubleSide})
 disposables.push(weedGeo,weedMat)
 const weeds=[
  [fx0-2.1,floorY+.2,fz0+3.2,1.1],[fx0-1.7,floorY+.25,fz0+4.0,.9],[fx0+2.2,floorY+.2,fz0+3.6,1.2],
  [fx0+1.7,floorY+.18,fz0+4.4,.95],[fx0-.2,floorY+.18,fz0+4.1,.85],[fx0-2.6,floorY+.22,fz0+4.6,1.3]
 ].map(([wx2,wy2,wz2,sc],i)=>{
  const wm=new T.Mesh(weedGeo,weedMat)
  wm.position.set(wx2,wy2,wz2);wm.scale.setScalar(sc);wm.rotation.y=i*1.1
  bedrockHost.add(wm);return {m:wm,ph:i*1.3}
 })

 // 3. VOLUMETRIC SHAFTS OF SUNLIGHT FROM ABOVE (strictly outside bell z >= fz0+3.2, angling away so NEVER clipping cabin!)
 const shaftTex=makeShaftTex()
 const shaftMat=new T.MeshBasicMaterial({
  map:shaftTex,color:0xa8f0dc,transparent:true,opacity:.26,
  blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,fog:false
 })
 disposables.push(shaftTex,shaftMat)
 const shafts=[
  {x:fx0-.7,z:fz0+3.8,w:2.2,h:12.6,tiltZ:.26,tiltX:.05,ph:0},
  {x:fx0+1.3,z:fz0+4.5,w:2.6,h:12.8,tiltZ:.24,tiltX:.06,ph:1.1},
  {x:fx0-2.0,z:fz0+5.2,w:2.4,h:12.6,tiltZ:.28,tiltX:.05,ph:2.3},
  {x:fx0+.2,z:fz0+3.4,w:1.8,h:12.2,tiltZ:.22,tiltX:.04,ph:3.4},
  {x:fx0+2.5,z:fz0+4.0,w:2.2,h:12.4,tiltZ:.27,tiltX:.05,ph:4.5},
  {x:fx0-.8,z:fz0+6.2,w:3.2,h:13.0,tiltZ:.25,tiltX:.06,ph:5.2}
 ].map(s0=>{
  const sg=new T.Group()
  const pA=new T.Mesh(new T.PlaneGeometry(s0.w,s0.h),shaftMat)
  const pB=new T.Mesh(new T.PlaneGeometry(s0.w,s0.h),shaftMat)
  pB.rotation.y=PI/2.4
  sg.add(pA,pB)
  sg.position.set(s0.x,floorY+s0.h*.5+.2,s0.z)
  sg.rotation.set(s0.tiltX,0,s0.tiltZ)
  sg.visible=false
  bedrockHost.add(sg)
  disposables.push(pA.geometry,pB.geometry)
  return {...s0,g:sg}
 })

 // 4. TOUCHDOWN SILT CLOUD (billowing dark olive lake-bottom silt rising past lower window rim on touchdown!)
 const siltTex=makeSiltTex()
 const siltMat=new T.MeshBasicMaterial({
  map:siltTex,color:0xa89b72,transparent:true,opacity:0,depthWrite:false,side:T.DoubleSide
 })
 const siltGeo=new T.PlaneGeometry(1.65,1.20)
 disposables.push(siltTex,siltMat,siltGeo)
 const siltPuffs=Array.from({length:30},(_,i)=>{
  const m=new T.Mesh(siltGeo,siltMat)
  m.visible=false
  bedrockHost.add(m)
  const ang=i<14?(-.52+(i/13)*1.04):(i*2.399)
  const rad=i<14?(1.65+(i%4)*.32):(1.35+(i%5)*.45)
  return {m,ang,rad,ph:i*.73,sc:.76+(i%4)*.26,front:i<14}
 })

 // 5. SCULPTED ANCIENT LAKE NIPISSING STURGEON with Hero 2.0 m Sturgeon passing cleanly in side-profile past the glass!
 const makeSturgeon=buildSturgeonModel(disposables)
 const sturgeons=[
  {hero:true,sc:.78,cx:fx0-.34,cz:fz0+3.22,rx:2.30,rz:.55,y:floorY+.96,spd:.24,ph:1.48},
  {hero:false,sc:.86,cx:fx0-.6,cz:fz0+4.1,rx:3.4,rz:1.6,y:floorY+2.55,spd:-.21,ph:.4},
  {hero:false,sc:.82,cx:fx0+.8,cz:fz0+4.3,rx:3.8,rz:1.9,y:floorY+3.85,spd:.19,ph:2.9},
  {hero:false,sc:.76,cx:fx0,cz:fz0+3.6,rx:4.0,rz:2.0,y:floorY+5.50,spd:-.23,ph:4.6}
 ].map(cfg=>{
  const st=makeSturgeon()
  st.g.scale.setScalar(cfg.sc)
  bedrockHost.add(st.g)
  return {...cfg,...st}
 })

 // ── ANIMATED SUB-ASSEMBLIES ON THE TENDER ──
 // A. Tall 7.4 m Red-and-White Steel Channel Bell-Buoy moored off bow-starboard (x:8.6, z:10.4)
 const buoyGroup=new T.Group()
 buoyGroup.position.set(8.6,-.45,10.4)
 const bpParts=[],bmParts=[]
 addCyl(bpParts,1.48,.98,1.02,16,0,-.45,0,0xa92e24,wet)
 addCyl(bpParts,1.52,1.48,.38,16,0,.55,0,0xebe4d2)
 addCyl(bpParts,1.12,1.50,.46,16,0,.92,0,0xa92e24)
 for(let i=0;i<4;i++){
  const a=i*PI/2+PI/4,a2=(i+1)*PI/2+PI/4
  const b0=[cos(a)*.95,1.32,sin(a)*.95],t0=[cos(a)*.38,6.75,sin(a)*.38]
  addPart(bpParts,beamGeo(b0,t0,.07,.055,7),i%2?0xebe4d2:0xb23228)
  for(const frac of [.24,.52,.78,.94]){
   const r=.95+(.38-.95)*frac,hy=1.32+(6.75-1.32)*frac
   addPart(bpParts,beamGeo([cos(a)*r,hy,sin(a)*r],[cos(a2)*r,hy,sin(a2)*r],.045,.045,6),frac>.5?0xebe4d2:0xb23228)
  }
 }
 addCastBellParts(bmParts,{cx:0,yRim:4.35,cz:0,radius:.60,height:.78,bronzeHex:0xa9843c,ironHex:0x2d2f33})
 addCyl(bmParts,.52,.52,.14,12,0,6.75,0,0x2e3136)
 addCyl(bmParts,.38,.44,.22,12,0,7.48,0,0x7d6232)
 const bpGeo=mergeParts(bpParts),bmGeo=mergeParts(bmParts);disposables.push(bpGeo,bmGeo)
 buoyGroup.add(new T.Mesh(bpGeo,paintMat),new T.Mesh(bmGeo,metalMat))
 const buoyGlass=addLanternGlass(buoyGroup,0,7.18,0,2.05)
 host.add(buoyGroup)

 // B. PATINATED COPPER-AND-BRASS DIVING BELL:
 // Exterior = dull hammered copper & verdigris; Interior = warm oil-lamp-lit DARK AGED RIVETED BRASS (fog:false, zero corner gaps!)
 const divingBell=new T.Group()
 divingBell.position.set(dx,1.55,tipZ)
 const bellCuParts=[],bellVerdParts=[],bellIronParts=[]
 const bellIntParts=[],bellIntTrimParts=[]
 const dentLathe=(prof,segs=24)=>{
  const g=new T.LatheGeometry(prof,segs),bPos=g.attributes.position
  for(let i=0;i<bPos.count;i++){
   const vx=bPos.getX(i),vy=bPos.getY(i),vz=bPos.getZ(i),rad=hypot(vx,vz)
   if(rad>.15&&vy>.18&&vy<1.92){
    const ang=atan2(vz,vx)
    const dent=1-.026*sin(ang*5+vy*4.4)*cos(ang*3-vy*6.2)-.015*sin(ang*9+vy*7.5)
    bPos.setX(i,vx*dent);bPos.setZ(i,vz*dent)
   }
  }
  g.computeVertexNormals()
  return g
 }
 const mott=(x,y,z)=>.86+.20*sin(x*7.1+y*5.4)*cos(z*6.3-y*4.8)
 addPart(bellCuParts,dentLathe([
  new T.Vector2(.92,0),new T.Vector2(.94,.18),new T.Vector2(.84,.24),new T.Vector2(.80,.58)
 ]),0x6b4532,mott)
 addPart(bellCuParts,dentLathe([
  new T.Vector2(.80,1.30),new T.Vector2(.74,1.54),new T.Vector2(.54,1.80),
  new T.Vector2(.24,1.96),new T.Vector2(.01,2.02)
 ]),0x684331,mott)
 for(let i=0;i<4;i++){
  const a=i*PI/2+PI/4
  const pier=new T.CylinderGeometry(.805,.805,.74,8,1,true,a-.36,.72)
  pier.translate(0,.94,0)
  addPart(bellCuParts,pier,0x694533)
 }

 // 2. INTERIOR DRY-AIR AGED RIVETED BRASS CABIN LINER (r = 0.774, BackSide, fog:false, textured warm antique brass!)
 const brassMott=(x,y,z)=>.84+.20*sin(x*10.5+y*8.2)*cos(z*9.4-y*6.8)
 addPart(bellIntParts,new T.LatheGeometry([
  new T.Vector2(.82,.04),new T.Vector2(.776,.22),new T.Vector2(.774,.59)
 ],24),0x6c4c26,brassMott)
 addPart(bellIntParts,new T.LatheGeometry([
  new T.Vector2(.774,1.29),new T.Vector2(.71,1.52),new T.Vector2(.51,1.78),new T.Vector2(.22,1.93),new T.Vector2(.01,1.98)
 ],24),0x725128,brassMott)
 for(let i=0;i<4;i++){
  const a=i*PI/2+PI/4
  const iPier=new T.CylinderGeometry(.774,.774,.74,8,1,true,a-.36,.72)
  iPier.translate(0,.94,0)
  addPart(bellIntParts,iPier,0x745229,brassMott)
  addPart(bellIntTrimParts,beamGeo([sin(a)*.754,.56,cos(a)*.754],[sin(a)*.754,1.32,cos(a)*.754],.028,.028,7),0x4f3518)
  for(const ry of [.64,.79,.94,1.09,1.24]){
   const rv=new T.SphereGeometry(.016,6,5);rv.translate(sin(a)*.738,ry,cos(a)*.738)
   addPart(bellIntTrimParts,rv,0xa87d38)
  }
 }
 // Horizontal riveted antique-brass bulkhead rings inside the bell
 for(const sy of [.59,1.29,1.58]){
  const sr=sy<1.4?.756:.67
  const iRing=new T.TorusGeometry(sr,.022,8,24);iRing.rotateX(PI/2);iRing.translate(0,sy,0)
  addPart(bellIntTrimParts,iRing,0x583c1c)
  for(let r=0;r<20;r++){
   const a=r*PI*2/20
   const rv=new T.SphereGeometry(.015,5,5);rv.translate(sin(a)*(sr-.018),sy,cos(a)*(sr-.018))
   addPart(bellIntTrimParts,rv,0xaa803b)
  }
 }
 // Curved oak seat ring + coiled copper signal lanyard & brass pull-ring on starboard-forward pier
 const bench=new T.TorusGeometry(.64,.082,8,20);bench.rotateX(PI/2);bench.translate(0,.34,0)
 addPart(bellIntTrimParts,bench,0x4c3018)
 addPart(bellIntTrimParts,beamGeo([-.46,.68,.56],[-.46,1.26,.56],.011,.011,6),0x7c5726)
 const pullRing=new T.TorusGeometry(.044,.011,7,14);pullRing.rotateY(.62);pullRing.translate(-.46,.92,.55)
 addPart(bellIntTrimParts,pullRing,0xb5883e)

 // Exterior riveted horizontal seam bands & green verdigris patina
 for(const sy of [.24,.58,1.30,1.62]){
  const sr=sy<.3?.86:sy<1.32?.815:.67
  const ring=new T.TorusGeometry(sr,.022,8,24);ring.rotateX(PI/2);ring.translate(0,sy,0)
  addPart(bellVerdParts,ring,0x3c5b50)
  const strap=new T.TorusGeometry(sr+.014,.026,8,24);strap.rotateX(PI/2);strap.translate(0,sy+.042,0)
  addPart(bellCuParts,strap,0x583b2c)
  for(let r=0;r<16;r++){
   const a=r*PI*2/16
   const rv=new T.SphereGeometry(.022,5,5)
   rv.translate(sin(a)*(sr+.032),sy+.042,cos(a)*(sr+.032))
   addPart(bellIronParts,rv,0x3a322d)
  }
 }
 const skirtRing=new T.TorusGeometry(.93,.10,8,24);skirtRing.rotateX(PI/2);skirtRing.translate(0,.08,0)
 addPart(bellIronParts,skirtRing,0x2a2d32)
 addCyl(bellVerdParts,.26,.30,.12,14,0,1.94,0,0x39584d)
 const bail=new T.TorusGeometry(.18,.04,8,14,PI);bail.translate(0,2.04,0)
 addPart(bellIronParts,beamGeo([0,1.38,0],[0,1.94,0],.014,.014,6),0x3a322d)
 addPart(bellIronParts,bail,0x33363b)

 // 4 wide bolted circular brass portholes (r = 0.35 m!) with flush riveted aged-brass spandrel masks -> ZERO corner gaps!
 const bellMaskParts=[]
 for(let i=0;i<4;i++){
  const a=i*PI/2
  const px2=sin(a)*.81,pz2=cos(a)*.81
  const ix2=sin(a)*.758,iz2=cos(a)*.758
  const tx=cos(a)*.35,tz=-sin(a)*.35
  // Circular riveted-brass spandrel plate flush at r=0.758 sealing all 4 corners cleanly around the circular viewport!
  const mask=new T.RingGeometry(.34,.56,28);mask.rotateY(a+PI);mask.translate(sin(a)*.758,.94,cos(a)*.758)
  addPart(bellMaskParts,mask,0x745229)
  const maskOut=new T.RingGeometry(.34,.52,24);maskOut.rotateY(a);maskOut.translate(sin(a)*.792,.94,cos(a)*.792)
  addPart(bellCuParts,maskOut,0x674331)

  const seat=new T.TorusGeometry(.36,.024,8,22);seat.rotateY(a);seat.translate(sin(a)*.795,.94,cos(a)*.795)
  addPart(bellVerdParts,seat,0x3a594e)
  const bezel=new T.TorusGeometry(.355,.040,8,24);bezel.rotateY(a);bezel.translate(px2,.94,pz2)
  addPart(bellCuParts,bezel,0x8a703c)
  const iBezel=new T.TorusGeometry(.348,.044,8,24);iBezel.rotateY(a);iBezel.translate(ix2,.94,iz2)
  addPart(bellIntTrimParts,iBezel,0x8e662b)
  for(let b=0;b<12;b++){
   const ba=b*PI*2/12,bx3=cos(ba)*.368,by3=sin(ba)*.368
   const bolt=new T.SphereGeometry(.015,5,5)
   bolt.translate(ix2+cos(a)*bx3-sin(a)*.036,.94+by3,iz2-sin(a)*bx3-cos(a)*.036)
   addPart(bellIntTrimParts,bolt,0xbd9044)
  }
  if(i!==0){
   addPart(bellIronParts,beamGeo([px2-tx*.86,.94,pz2-tz*.86],[px2+tx*.86,.94,pz2+tz*.86],.011,.011,5),0x2a2d32)
   addPart(bellIronParts,beamGeo([px2,.62,pz2],[px2,1.26,pz2],.011,.011,5),0x2a2d32)
  }
 }

 const agedBrassTex=makeAgedBrassTex()
 const cuMat=new T.MeshStandardMaterial({vertexColors:true,roughness:.64,metalness:.54,side:T.FrontSide})
 const verdMat=new T.MeshStandardMaterial({vertexColors:true,roughness:.84,metalness:.18})
 const bellIntMat=new T.MeshStandardMaterial({
  map:agedBrassTex,vertexColors:true,roughness:.54,metalness:.44,side:T.BackSide,fog:false,
  emissive:0x2e1a07,emissiveIntensity:.24
 })
 const bellIntMaskMat=new T.MeshStandardMaterial({
  map:agedBrassTex,vertexColors:true,roughness:.54,metalness:.44,side:T.FrontSide,fog:false,
  emissive:0x2e1a07,emissiveIntensity:.24
 })
 const bellIntTrimMat=new T.MeshStandardMaterial({
  vertexColors:true,roughness:.44,metalness:.54,fog:false,
  emissive:0x241405,emissiveIntensity:.20
 })
 const bellBrassSolidMat=new T.MeshStandardMaterial({
  color:0x8c6429,roughness:.42,metalness:.56,fog:false,
  emissive:0x241405,emissiveIntensity:.20
 })
 const bellCuGeo=mergeParts(bellCuParts),bellVerdGeo=mergeParts(bellVerdParts),bellIronGeo=mergeParts(bellIronParts)
 const bellIntGeo=mergeParts(bellIntParts),bellMaskGeo=mergeParts(bellMaskParts),bellIntTrimGeo=mergeParts(bellIntTrimParts)
 disposables.push(agedBrassTex,cuMat,verdMat,bellIntMat,bellIntMaskMat,bellIntTrimMat,bellBrassSolidMat,bellCuGeo,bellVerdGeo,bellIronGeo,bellIntGeo,bellMaskGeo,bellIntTrimGeo)
 const bCuM=new T.Mesh(bellCuGeo,cuMat);bCuM.castShadow=true
 divingBell.add(
  bCuM,new T.Mesh(bellVerdGeo,verdMat),new T.Mesh(bellIronGeo,metalMat),
  new T.Mesh(bellIntGeo,bellIntMat),new T.Mesh(bellMaskGeo,bellIntMaskMat),new T.Mesh(bellIntTrimGeo,bellIntTrimMat)
 )

 // Live Interior Brass Depth Gauge Dial + Sweeping 3D Needle mounted on port-forward pier
 const depthGauge=makeDepthGauge()
 const gaugeMat=new T.MeshStandardMaterial({
  map:depthGauge.tex,roughness:.36,metalness:.10,fog:false,emissive:0x281e0c,emissiveIntensity:.24
 })
 const gaugeNeedleMat=new T.MeshStandardMaterial({
  color:0x8e1e16,roughness:.38,metalness:.28,fog:false,emissive:0x2a0804,emissiveIntensity:.22
 })
 const gaugeGroup=new T.Group()
 gaugeGroup.position.set(.47,.97,.54)
 gaugeGroup.lookAt(0,.94,-.06)
 const gCase=new T.Mesh(new T.CylinderGeometry(.104,.108,.044,18).rotateX(PI/2),bellBrassSolidMat)
 const gFace=new T.Mesh(new T.CircleGeometry(.090,18),gaugeMat)
 gFace.position.z=.024
 const gaugeNeedle=new T.Group()
 gaugeNeedle.position.z=.028
 const gPtrGeo=new T.BoxGeometry(.078,.0065,.003);gPtrGeo.translate(.028,0,0)
 const gPtr=new T.Mesh(gPtrGeo,gaugeNeedleMat)
 const gCapGeo=new T.CylinderGeometry(.011,.012,.007,12).rotateX(PI/2)
 const gCap=new T.Mesh(gCapGeo,bellBrassSolidMat);gCap.position.z=.002
 gaugeNeedle.add(gPtr,gCap)
 gaugeNeedle.rotation.z=-PI*.78
 gaugeGroup.add(gCase,gFace,gaugeNeedle)
 divingBell.add(gaugeGroup)
 disposables.push(depthGauge.tex,gaugeMat,gaugeNeedleMat,gCase.geometry,gFace.geometry,gPtrGeo,gCapGeo)

 // Subtle thick observation glass band (fog:false)
 const portPaneGeo=new T.CylinderGeometry(.785,.785,.68,24,1,true)
 portPaneGeo.translate(0,.94,0)
 const portPaneMat=new T.MeshBasicMaterial({
  color:0xb8e0d8,transparent:true,opacity:.06,depthWrite:false,side:T.DoubleSide,fog:false
 })
 disposables.push(portPaneGeo,portPaneMat)
 divingBell.add(new T.Mesh(portPaneGeo,portPaneMat))

 // Overhead interior brass ship's lantern (warm gentle oil-lamp glow!)
 const bellLamp=addLanternGlass(divingBell,0,1.40,.22,.64)
 bellLamp.mat.fog=false
 const lCap=new T.Mesh(new T.ConeGeometry(.10,.07,10),bellBrassSolidMat);lCap.position.set(0,1.48,.22)
 const lBase=new T.Mesh(new T.CylinderGeometry(.08,.10,.045,10),bellBrassSolidMat);lBase.position.set(0,1.31,.22)
 disposables.push(lCap.geometry,lBase.geometry);divingBell.add(lCap,lBase)

 // Moody warm oil-lamp cabin light (gentle 3.8..5.2 intensity -> rich antique brass sheen, NEVER blown-out yellow!)
 const bellCabinLight=new T.PointLight(0xffa43c,4.5,2.8,1.5)
 bellCabinLight.position.set(0,1.24,.16)
 divingBell.add(bellCabinLight)
 const bellLight=new T.PointLight(0xffce78,0,24,1.3)
 bellLight.position.set(0,.96,1.65)
 const wreckLight=new T.PointLight(0xffd48c,0,16,1.18)
 wreckLight.position.set(0,1.25,3.75)
 divingBell.add(bellLight,wreckLight)
 const beamConeGeo=new T.ConeGeometry(1.45,4.2,14,1,true)
 beamConeGeo.rotateX(-PI/2);beamConeGeo.translate(0,0,2.1)
 const beamConeMat=new T.MeshBasicMaterial({
  map:shaftTex,color:0xffd896,transparent:true,opacity:0,
  blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,fog:false
 })
 const beamCone=new T.Mesh(beamConeGeo,beamConeMat)
 beamCone.position.set(0,.94,.85)
 divingBell.add(beamCone)
 disposables.push(beamConeGeo,beamConeMat)
 host.add(divingBell)

 // Vertical winch fall-cable + twin spinning air-pump flywheels
 const cableGeo=new T.CylinderGeometry(.03,.03,1,6)
 const cableMat=new T.MeshStandardMaterial({color:0xb89d6d,roughness:.9})
 const bellCable=new T.Mesh(cableGeo,cableMat)
 host.add(bellCable);disposables.push(cableGeo,cableMat)

 const flywheels=new T.Group()
 flywheels.position.set(px,1.02,pz)
 const fwParts=[]
 for(const sx of [-.66,.66]){
  const rim=new T.TorusGeometry(.44,.045,8,20);rim.rotateY(PI/2);rim.translate(sx,0,0)
  addPart(fwParts,rim,0x2f3237)
  for(let i=0;i<6;i++){
   const a=i*PI/3
   addPart(fwParts,beamGeo([sx,0,0],[sx,sin(a)*.42,cos(a)*.42],.022,.022,6),0x9c7b3b)
  }
 }
 const fwGeo=mergeParts(fwParts);disposables.push(fwGeo)
 flywheels.add(new T.Mesh(fwGeo,metalMat))
 host.add(flywheels)

 // Bold wind-blown red-and-white Marine Survey diver-down pennant atop the 11.4 m derrick!
 const flagGroup=new T.Group()
 flagGroup.position.set(dx,tipY+.15,tipZ)
 const sfGeo=new T.PlaneGeometry(3.4,1.45,10,2);sfGeo.translate(1.7,0,0)
 const sfMat=new T.MeshStandardMaterial({color:0xb22c22,roughness:.85,side:T.DoubleSide})
 const diagGeo=new T.PlaneGeometry(3.2,.30,8,1);diagGeo.rotateZ(-.36);diagGeo.translate(1.7,0,.012)
 const diagMat=new T.MeshStandardMaterial({color:0xf0ead8,roughness:.85,side:T.DoubleSide})
 flagGroup.add(new T.Mesh(sfGeo,sfMat),new T.Mesh(diagGeo,diagMat))
 host.add(flagGroup)
 disposables.push(sfGeo,sfMat,diagGeo,diagMat)

 // Delicate shimmering silver air bubbles rising past the front porthole (small realistic spheres, 1.3-2.3 m out!)
 const bubGeo=new T.SphereGeometry(.020,7,7)
 const bubMat=new T.MeshStandardMaterial({
  color:0xe8fbff,emissive:0x9ce2f4,emissiveIntensity:.52,
  roughness:.12,metalness:.08,transparent:true,opacity:.48,depthWrite:false,fog:false
 })
 disposables.push(bubGeo,bubMat)
 const bubbles=Array.from({length:72},(_,i)=>({
  m:(()=>{const m=new T.Mesh(bubGeo,bubMat);m.visible=false;host.add(m);return m})(),
  ph:(i*.19)%1,
  ang:i<34?(-.48+(i/33)*.96):(i*2.399),
  rad:i<34?(1.35+(i%6)*.18):(.86+(i%8)*.12),
  sz:.42+(i%5)*.22,pop:(i%3===0),front:i<34
 }))

 // Wind-leaning chart-cabin coal smoke + 6 circling gulls + working fenders, chains & waterline foam!
 const tickCabinSmoke=buildWindSmoke(host,disposables,{x:0,y:4.2,z:-5.2,count:9,scale:1.0,height:8.0,col:0xcfd6dc})
 const tickGulls=buildCirclingGulls(host,disposables,{count:6,cx:1.5,cz:4,rMin:8,rMax:16,yMin:11,yMax:17,seed:1894})
 const tickWaterRig=buildWaterlineRig(host,disposables,timberMat,metalMat,{
  fenders:[[8.05,5.2,PI/2],[8.05,-1.6,PI/2],[5.45,-6.2,PI/2],[-5.45,-5.8,PI/2],[-5.45,3.8,PI/2],[-5.45,8.2,PI/2]],
  foamPts:[
   [-5.5,8.2,PI/2],[-5.5,2.0,PI/2],[-5.5,-5.5,PI/2],[5.5,8.2,PI/2],[5.5,-6.2,PI/2],
   [8.1,5.0,PI/2],[8.1,-1.5,PI/2],[0,-9.9,0],[-3.2,9.9,0],[3.4,9.9,0]
  ],
  chains:[[-4.4,.12,9.4,-5.8,-3.8,11.6],[4.4,.12,-9.4,6.4,-3.8,-11.8],[-4.4,.12,-9.4,-6.4,-3.8,-11.8]]
 })

 if(kit.lights){
  kit.lights.push(
   {x:8.6,y:7.18,z:10.4,r:34,color:0xffcf6a,on:g=>1-(g.day??1)*.85},
   {x:1.0,y:2.8,z:9.6,r:18,color:0xffb866,on:g=>1-(g.day??1)*.8}
  )
 }

 const prevTurn=kit.turn
 kit.turn=env=>{
  prevTurn?.(env)
  const {t,g,state,night}=env
  const wTime=g?.w?.time??t
  const fp=floatPose(s,wTime)
  const wind=windAt(wTime)
  const wRel=(wind.yaw||0)-(s.yaw||0)
  const wx=sin(wRel),wz=cos(wRel)

  flagGroup.rotation.y=atan2(-wz,wx)+.16*sin(t*3.3)

  const bAt=state?.state?.[s.id+'.ring-buoy.at']??-999
  const bAge=wTime-bAt
  const toll=bAge>=0&&bAge<10?Math.exp(-bAge*.24):0
  buoyGroup.position.y=-.45-fp.y*.5+.12*sin(t*1.3)+.06*toll*sin(bAge*3.4)
  buoyGroup.rotation.z=(.085+.15*toll)*sin(t*1.2+.3)-fp.roll*.6
  buoyGroup.rotation.x=(.055+.08*toll)*cos(t*.95)-fp.pitch*.6
  buoyGlass.mat.emissiveIntensity=.45+2.5*night

  // Playable 3-minute copper diving bell descent + antique lit brass inside + depth light falloff + shafts + silt + salvage!
  const dp=divePos(state?.state?.[s.id+'.dive'],wTime)
  const bellY=dp.bellY
  const under=dp.active&&bellY<.25
  const depthFrac=dp.depthFrac||0
  const depthLight=Math.exp(min(0,bellY)*.085)
  divingBell.position.set(dx,bellY,tipZ)
  divingBell.rotation.z=.022*sin(t*1.3)*(1-min(1,dp.drop*.2))
  if(dp.active)flywheels.rotation.x=dp.flywheel
  // Live hydrostatic brass depth gauge: 3D needle sweeps smoothly & dial readout counts real depth in feet!
  const depthFt=max(0,min(48,(dp.drop||0)*3.28084))
  depthGauge.setFeet(depthFt)
  gaugeNeedle.rotation.z=-(PI*.78+(depthFt/48)*(PI*1.44)+(dp.active?.008*sin(t*7.2):0))

  // Warm moody oil-lamp cabin glow (antique brass interior, never blown-out yellow!)
  const lampPow=dp.active?1.65:.55+1.0*night
  bellLamp.mat.emissiveIntensity=lampPow
  bellCabinLight.intensity=dp.active?(3.8+1.6*depthFrac):(2.2+2.4*night)
  bellIntMat.emissiveIntensity=dp.active?(.22+.12*depthFrac):.10
  bellIntMaskMat.emissiveIntensity=bellIntMat.emissiveIntensity
  bellIntTrimMat.emissiveIntensity=dp.active?(.18+.10*depthFrac):.08
  bellBrassSolidMat.emissiveIntensity=bellIntTrimMat.emissiveIntensity

  // Forward searchlight ramps up smoothly as natural light falls off with depth!
  const lampOn=dp.active&&bellY<-.5
  bellLight.intensity=lampOn?(16+36*depthFrac):0
  wreckLight.intensity=lampOn?(16+42*depthFrac):0
  beamCone.visible=lampOn&&depthFrac>.25
  beamConeMat.opacity=lampOn?(.035*depthFrac):0

  // Volumetric shafts of sunlight from above (bright turquoise-gold at 4 m, haunting dimmer rays at 13 m!)
  const daySun=max(.08,1-(night||0))
  shaftMat.opacity=under?(.36*depthLight*daySun):0
  shaftMat.color.setRGB(.42+.34*depthLight,.76+.22*depthLight,.72+.18*depthLight)
  for(const sh of shafts){
   sh.g.visible=under&&shaftMat.opacity>.015
   if(sh.g.visible){
    sh.g.position.x=sh.x+.22*sin(t*.45+sh.ph)
    sh.g.rotation.z=sh.tiltZ+.03*sin(t*.6+sh.ph)
   }
  }

  // Touchdown silt cloud billowing softly up past the lower rim of the front porthole!
  const siltAmt=under?max(0,min(1,(dp.drop-(DIVE_MAX_DEPTH-2.2))/1.6)):0
  siltMat.opacity=siltAmt*(.56+.08*sin(t*.9))
  for(const p of siltPuffs){
   p.m.visible=siltAmt>.02
   if(!p.m.visible)continue
   const u=(t*.16+p.ph)%1
   const spread=p.rad*(.84+.40*u)*(.72+.28*siltAmt)
   const rise=p.front?(.56+.72*sin(u*PI)+.12*sin(t+p.ph)):(.38+1.05*u)
   p.m.position.set(fx0+sin(p.ang)*spread+.16*sin(t*.7+p.ph),floorY+rise,fz0+cos(p.ang)*spread)
   p.m.lookAt(fx0,bellY+.94,fz0)
   const sc=p.sc*(.85+.42*u)
   p.m.scale.set(sc,sc*.72,1)
  }

  // Interactive bottom salvage find (Wahnapitae brass log-tube) glinting softly until hooked!
  findGroup.visible=!dp.found
  if(findGroup.visible){
   const tw=.5+.5*sin(t*3.8)
   glintMat.opacity=.36+.48*tw
   glintA.rotation.z=t*.6;glintB.rotation.z=t*.6
   const gs=.78+.40*tw
   glintA.scale.set(gs,gs,1);glintB.scale.set(gs,gs,1)
  }

  for(const w of weeds){
   w.m.rotation.z=.14*sin(t*1.1+w.ph)
   w.m.rotation.x=.08*cos(t*.85+w.ph)
  }

  const topY=tipY-.46,botY=bellY+2.06,len=max(.2,topY-botY)
  bellCable.position.set(dx,(topY+botY)*.5,tipZ)
  bellCable.scale.set(1,len,1)

  // Delicate rising silver air bubbles past the front glass & around the bell skirt!
  for(const b of bubbles){
   b.m.visible=under
   if(!under)continue
   const u=((t*(dp.paired?.88:.70)+b.ph)%1)
   const deepSpan=bellY<-1.8
   const y=deepSpan?(bellY+.08+u*min(3.4,-.35-bellY)):(b.pop?(-.44+sin(u*PI)*.24):(-.47+u*.16))
   const wob=.10*sin(t*2.4+b.ph*9)
   const ang=b.front?(b.ang+wob*.22):(b.ang+t*1.1)
   const r=b.rad*(.94+.24*u)
   b.m.position.set(dx+sin(ang)*r+wob,y,tipZ+cos(ang)*r)
   const sc=b.sz*(.88+.35*sin(u*PI))
   b.m.scale.set(sc,sc*(b.pop?1:.80),sc)
  }

  // Ancient Lake Nipissing sturgeon gliding calmly in side-profile past the front porthole & sunken paddle-tug!
  for(const st of sturgeons){
   const a=st.ph+t*st.spd
   const sx=st.cx+cos(a)*st.rx,sz=st.cz+sin(a)*st.rz
   const vx=-sin(a)*st.rx*st.spd,vz=cos(a)*st.rz*st.spd
   st.g.position.set(sx,st.y+.14*sin(t*.75+st.ph),sz)
   st.g.rotation.y=atan2(vx,vz)
   st.g.rotation.z=.05*sin(t*1.8+st.ph)
   st.tail.rotation.y=.30*sin(t*3.1+st.ph)
  }

  tickCabinSmoke(t,wx,wz,1.0)
  tickGulls(t)
  tickWaterRig(t,fp.y)
 }

 onKitClose(kit,()=>{
  host.removeFromParent()
  bedrockHost.removeFromParent()
  for(const d of disposables)d.dispose()
  buoyGlass.mesh.geometry.dispose();buoyGlass.mat.dispose()
  bellLamp.mesh.geometry.dispose();bellLamp.mat.dispose()
 })
}

// ── 3. THE CEDAR-CASK PAVILION (`floating-pavilion`) ──
// Octagonal open-colonnade Victorian dance pavilion riding on 24 pitched cedar barrels,
// sweeping bell-cast pagoda roof, glowing glazed cupola, brass barrel-organ, lantern garlands,
// daytime rehearsal & sleeping bandstand bench, and two-player waltz on the waves!

function makePavilionFloorTex(){
 const c=document.createElement('canvas');c.width=512;c.height=512
 const g=c.getContext('2d'),cx=256,cy=256
 // Outer weathered cedar promenade rim
 g.fillStyle='#726656';g.fillRect(0,0,512,512)
 // Concentric octagonal parquet dance floor in warm varnished honey-maple & amber oak
 const rings=[
  {r:244,col:'#7c6b54'},{r:226,col:'#a67d4c'},{r:204,col:'#b78d56'},
  {r:176,col:'#9d7443'},{r:148,col:'#be955c'},{r:120,col:'#a47a48'},
  {r:92,col:'#c49c64'},{r:64,col:'#6c4b2b'}
 ]
 const octPath=(rad)=>{
  g.beginPath()
  for(let i=0;i<8;i++){
   const a=i*PI/4+PI/8
   const x=cx+cos(a)*rad,y=cy+sin(a)*rad
   if(i===0)g.moveTo(x,y);else g.lineTo(x,y)
  }
  g.closePath()
 }
 for(const rg of rings){
  octPath(rg.r);g.fillStyle=rg.col;g.fill()
  g.strokeStyle='rgba(44,28,14,.42)';g.lineWidth=2.5;g.stroke()
 }
 // Radial parquet plank seams & subtle plank tone variation across all 8 wedges
 const rng=makeRng(1894)
 for(let w=0;w<8;w++){
  const a0=w*PI/4+PI/8,a1=(w+1)*PI/4+PI/8,am=(a0+a1)*.5
  g.save();g.beginPath();g.moveTo(cx,cy);g.lineTo(cx+cos(a0)*244,cy+sin(a0)*244);g.lineTo(cx+cos(a1)*244,cy+sin(a1)*244);g.closePath();g.clip()
  const dx=cos(am),dy=sin(am),tx=-dy,ty=dx
  for(let r=66;r<240;r+=9){
   g.strokeStyle=rng()>.5?'rgba(62,38,18,.28)':'rgba(255,226,174,.14)'
   g.lineWidth=2.2
   g.beginPath()
   g.moveTo(cx+dx*r-tx*160,cy+dy*r-ty*160)
   g.lineTo(cx+dx*r+tx*160,cy+dy*r+ty*160)
   g.stroke()
  }
  g.restore()
  // Dark walnut spoke inlay dividers
  g.strokeStyle='rgba(58,36,18,.68)';g.lineWidth=3.5
  g.beginPath();g.moveTo(cx+cos(a0)*64,cy+sin(a0)*64);g.lineTo(cx+cos(a0)*226,cy+sin(a0)*226);g.stroke()
 }
 // Central inlaid brass & walnut 8-point compass rose medallion
 g.fillStyle='#4a301a';g.beginPath();g.arc(cx,cy,62,0,PI*2);g.fill()
 g.strokeStyle='#d4aa52';g.lineWidth=5;g.beginPath();g.arc(cx,cy,56,0,PI*2);g.stroke()
 g.strokeStyle='#b68c3a';g.lineWidth=2;g.beginPath();g.arc(cx,cy,48,0,PI*2);g.stroke()
 for(let i=0;i<8;i++){
  const a=i*PI/4,maj=i%2===0,len=maj?50:34
  g.fillStyle=maj?'#e2be68':'#b89042'
  g.beginPath();g.moveTo(cx,cy)
  g.lineTo(cx+cos(a-.18)*13,cy+sin(a-.18)*13)
  g.lineTo(cx+cos(a)*len,cy+sin(a)*len)
  g.lineTo(cx+cos(a+.18)*13,cy+sin(a+.18)*13)
  g.closePath();g.fill()
 }
 g.fillStyle='#f0d080';g.beginPath();g.arc(cx,cy,9,0,PI*2);g.fill()
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
 return tex
}

function makePavilionBannerTex(){
 const c=document.createElement('canvas');c.width=512;c.height=128
 const g=c.getContext('2d')
 const bg=g.createLinearGradient(0,0,0,128)
 bg.addColorStop(0,'#4f1d18');bg.addColorStop(.5,'#64241e');bg.addColorStop(1,'#3e1511')
 g.fillStyle=bg;g.fillRect(0,0,512,128)
 g.strokeStyle='#e0b962';g.lineWidth=5;g.strokeRect(8,8,496,112)
 g.strokeStyle='rgba(224,185,98,.48)';g.lineWidth=1.8;g.strokeRect(16,16,480,96)
 g.textAlign='center';g.textBaseline='middle'
 g.font='bold 29px Georgia, serif'
 g.fillStyle='rgba(20,8,6,.85)';g.fillText('THE CEDAR-CASK PAVILION',258,52)
 g.fillStyle='#f6e6bc';g.fillText('THE CEDAR-CASK PAVILION',256,50)
 g.font='bold 18px Georgia, serif'
 g.fillStyle='#dfc07c';g.fillText('LAKE NIPISSING · EST. 1894',256,92)
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
 return tex
}

function makeSheetMusicTex(){
 const c=document.createElement('canvas');c.width=128;c.height=160
 const g=c.getContext('2d')
 g.fillStyle='#efe6cd';g.fillRect(0,0,128,160)
 g.strokeStyle='#9b8c6e';g.lineWidth=2;g.strokeRect(5,5,118,150)
 g.fillStyle='#2b2218';g.textAlign='center';g.font='bold 12px Georgia, serif'
 g.fillText('NIPISSING WALTZ',64,22)
 for(let st=0;st<4;st++){
  const y0=38+st*28
  g.strokeStyle='rgba(44,34,24,.55)';g.lineWidth=1
  for(let l=0;l<5;l++){g.beginPath();g.moveTo(14,y0+l*3.5);g.lineTo(114,y0+l*3.5);g.stroke()}
  g.fillStyle='#241c14'
  for(let n=0;n<7;n++){
   const nx=22+n*13,ny=y0+((n*3+st*2)%5)*3.5
   g.beginPath();g.ellipse(nx,ny,2.6,1.9,-.3,0,PI*2);g.fill()
   g.fillRect(nx+2,ny-10,1.2,10)
  }
 }
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace
 return tex
}

// Seamless satin vertical-grain turned wood texture (ZERO horizontal clapboard seams on columns & rails!).
function makeTurnedWoodTex(){
 const c=document.createElement('canvas');c.width=256;c.height=256
 const g=c.getContext('2d'),rng=makeRng(189401)
 g.fillStyle='#ede8dc';g.fillRect(0,0,256,256)
 for(let x=0;x<256;x+=2){
  const v=(rng()-.5)*14
  g.fillStyle=v>0?`rgba(255,252,244,${(v/80).toFixed(3)})`:`rgba(92,76,58,${(-v/90).toFixed(3)})`
  g.fillRect(x,0,2,256)
 }
 // Subtle vertical lathe brush & fine satin lacquer sheen
 for(let i=0;i<36;i++){
  const x=rng()*256,w=1+rng()*2.5
  g.fillStyle=rng()>.5?'rgba(255,255,255,.045)':'rgba(65,50,36,.045)'
  g.fillRect(x,0,w,256)
 }
 const tex=new T.CanvasTexture(c)
 tex.wrapS=T.RepeatWrapping;tex.wrapT=T.RepeatWrapping;tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
 return tex
}

// Wet-stave cedar barrel textures (albedo + roughnessMap): vertical staves, tarred pitch seams & glossy wet splash band!
function makeBarrelStaveTextures(){
 const c=document.createElement('canvas');c.width=256;c.height=256
 const g=c.getContext('2d'),rng=makeRng(189402)
 const rc=document.createElement('canvas');rc.width=256;rc.height=256
 const rg=rc.getContext('2d')
 // UV on rotated barrel Lathe: U wraps around circumference (staves), V runs along barrel length!
 // Wait: on LatheGeometry(prof, segs) rotated Z by PI/2, U = around circumference (0..1, bottom is U~0.25/0.75 depending on phase)
 // Paint 18 rich vertical cedar staves along U with pitch seams + natural wood grain!
 const staves=18,sw=256/staves
 for(let i=0;i<staves;i++){
  const x=i*sw,shade=.84+rng()*.30
  const r=Math.round(138*shade),gr=Math.round(96*shade),b=Math.round(58*shade)
  g.fillStyle=`rgb(${r},${gr},${b})`
  g.fillRect(x,0,sw+1,256)
  // Stave grain streaks
  for(let k=0;k<4;k++){
   g.fillStyle=rng()>.5?'rgba(255,222,174,.08)':'rgba(32,18,8,.14)'
   g.fillRect(x+2+rng()*(sw-4),0,1.5,256)
  }
  // Dark pine-tarred seam between adjacent staves
  g.fillStyle='rgba(24,14,7,.78)'
  g.fillRect(x,0,2,256)
  // Pitch drips near ends
  g.fillStyle='rgba(28,18,10,.32)'
  g.fillRect(x+2,0,sw-2,18+rng()*24)
  g.fillRect(x+2,238-rng()*24,sw-2,40)
 }
 // Glossy water-soaked splash darkening on lower half & ends (roughness drops to 0.22 on wet staves!)
 rg.fillStyle='#d4d4d4';rg.fillRect(0,0,256,256)
 // After LatheGeometry.rotateZ(PI/2): Y = r*sin(2*PI*U), so top is U=0.25 (dry), waterline sides U=0/0.5, bottom is U=0.75 (soaked)!
 const wetGrad=g.createLinearGradient(0,0,256,0)
 wetGrad.addColorStop(0,'rgba(24,20,14,.42)')
 wetGrad.addColorStop(.16,'rgba(36,28,18,.05)')
 wetGrad.addColorStop(.34,'rgba(36,28,18,.05)')
 wetGrad.addColorStop(.52,'rgba(22,22,14,.48)')
 wetGrad.addColorStop(.75,'rgba(14,16,11,.74)')
 wetGrad.addColorStop(.96,'rgba(22,22,14,.46)')
 wetGrad.addColorStop(1,'rgba(24,20,14,.42)')
 g.fillStyle=wetGrad;g.fillRect(0,0,256,256)
 // Lush olive-green algae & damp waterline moss streaks hugging the soaked splash zone (U=0.50..0.98)!
 for(let i=0;i<42;i++){
  const x=124+rng()*128,y=rng()*256
  g.fillStyle=rng()>.35?'rgba(42,74,30,.50)':'rgba(28,52,22,.44)'
  g.fillRect(x,y,5+rng()*11,16+rng()*46)
 }
 const rGrad=rg.createLinearGradient(0,0,256,0)
 rGrad.addColorStop(0,'#585858')
 rGrad.addColorStop(.25,'#dcdcdc')
 rGrad.addColorStop(.48,'#606060')
 rGrad.addColorStop(.75,'#222222')
 rGrad.addColorStop(1,'#585858')
 rg.fillStyle=rGrad;rg.fillRect(0,0,256,256)

 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 const roughnessMap=new T.CanvasTexture(rc);roughnessMap.anisotropy=4
 return {map,roughnessMap}
}

// Pleated paper carnival lantern textures (map + emissiveMap): crisp bamboo ribs, paper fiber & warm candle core!
function makePaperLanternTextures(tintHex,coreHex){
 const c=document.createElement('canvas');c.width=256;c.height=256
 const g=c.getContext('2d'),rng=makeRng(tintHex^1894)
 const ec=document.createElement('canvas');ec.width=256;ec.height=256
 const eg=ec.getContext('2d')

 const tc=new T.Color(tintHex),cc=new T.Color(coreHex)
 const toRgb=(col,m=1)=>`rgb(${Math.min(255,Math.round(col.r*255*m))},${Math.min(255,Math.round(col.g*255*m))},${Math.min(255,Math.round(col.b*255*m))})`

 // Albedo: rich dyed mulberry paper, darker toward top/bottom collars, warm luminous belly
 const bg=g.createLinearGradient(0,0,0,256)
 bg.addColorStop(0,'#2c1810')
 bg.addColorStop(.12,toRgb(tc,.62))
 bg.addColorStop(.32,toRgb(tc,.92))
 bg.addColorStop(.50,toRgb(cc,1.04))
 bg.addColorStop(.68,toRgb(tc,.92))
 bg.addColorStop(.88,toRgb(tc,.60))
 bg.addColorStop(1,'#28140d')
 g.fillStyle=bg;g.fillRect(0,0,256,256)

 // Fine horizontal bamboo-wire & mulberry paper fiber grain
 for(let y=24;y<232;y+=6){
  g.fillStyle=y%12===0?'rgba(58,28,12,.16)':'rgba(255,244,214,.09)'
  g.fillRect(0,y,256,2)
 }
 for(let i=0;i<180;i++){
  g.fillStyle=rng()>.5?'rgba(255,246,220,.08)':'rgba(70,32,12,.09)'
  g.fillRect(rng()*256,24+rng()*208,6+rng()*14,1.5)
 }

 // EmissiveMap: warm glowing candle core centered in the belly, attenuated at top/bottom & along bamboo ribs!
 const ebg=eg.createLinearGradient(0,0,0,256)
 ebg.addColorStop(0,'#060302')
 ebg.addColorStop(.14,toRgb(tc,.18))
 ebg.addColorStop(.32,toRgb(tc,.56))
 ebg.addColorStop(.50,toRgb(cc,1.0))
 ebg.addColorStop(.68,toRgb(tc,.56))
 ebg.addColorStop(.86,toRgb(tc,.16))
 ebg.addColorStop(1,'#050201')
 eg.fillStyle=ebg;eg.fillRect(0,0,256,256)

 // 16 vertical pleated bamboo ribs (visible both in daylight albedo AND silhouetted against the warm core at night!)
 const ribs=16,rw=256/ribs
 for(let i=0;i<ribs;i++){
  const rx=i*rw
  // Subtle pleated shadow beside each rib
  g.fillStyle='rgba(46,20,8,.42)';g.fillRect(rx,18,2.4,220)
  g.fillStyle='rgba(255,238,200,.14)';g.fillRect(rx+2.4,24,2.2,208)
  eg.fillStyle='rgba(16,6,2,.72)';eg.fillRect(rx,0,2.8,256)
 }
 // Decorative lacquered collar rings top & bottom
 g.fillStyle='#3b1c12';g.fillRect(0,0,256,20);g.fillRect(0,236,256,20)
 g.fillStyle='#d4a648';g.fillRect(0,19,256,3);g.fillRect(0,234,256,3)

 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 const emissiveMap=new T.CanvasTexture(ec);emissiveMap.colorSpace=T.SRGBColorSpace;emissiveMap.anisotropy=4
 return {map,emissiveMap}
}

// Single-piece continuous turned Victorian column (plinth + base torus + entasis shaft + neck ring + bell capital).
function makeTurnedColumnGeo(colH){
 const prof=[
  new T.Vector2(.01,0),new T.Vector2(.24,0),new T.Vector2(.23,.52),new T.Vector2(.20,.56),
  new T.Vector2(.235,.61),new T.Vector2(.18,.68),new T.Vector2(.162,.76),
  new T.Vector2(.154,1.65),new T.Vector2(.146,2.60),new T.Vector2(.136,3.45),
  new T.Vector2(.165,3.56),new T.Vector2(.142,3.62),new T.Vector2(.225,3.82),
  new T.Vector2(.255,3.92),new T.Vector2(.255,colH),new T.Vector2(.01,colH)
 ]
 const g=new T.LatheGeometry(prof,24).toNonIndexed()
 g.computeVertexNormals()
 const pos=g.attributes.position,col=new Float32Array(pos.count*3),c=new T.Color()
 for(let i=0;i<pos.count;i++){
  const y=pos.getY(i)
  if(y<.54)c.setHex(0x7d2d24)       // oxblood plinth
  else if(y>3.84)c.setHex(0x7d2d24) // oxblood abacus cap
  else if(y<.65||y>3.54)c.setHex(0xe4d9be) // cream base/capital moulding
  else c.setHex(0xf1ead8)           // seamless satin cream turned shaft!
  col[i*3]=c.r;col[i*3+1]=c.g;col[i*3+2]=c.b
 }
 g.setAttribute('color',new T.BufferAttribute(col,3))
 return g
}

// Single-piece turned Victorian vase baluster spindle (zero stacked cylinder seams!).
function makeTurnedBalusterGeo(){
 const prof=[
  new T.Vector2(.032,0),new T.Vector2(.032,.07),new T.Vector2(.020,.14),
  new T.Vector2(.042,.28),new T.Vector2(.038,.42),new T.Vector2(.022,.56),
  new T.Vector2(.034,.66),new T.Vector2(.030,.76)
 ]
 return new T.LatheGeometry(prof,8)
}

// Bulged pitched cedar barrel geometry along X axis (used for inner static barrels & shared live barrel mesh).
function makeBarrelGeo(len=1.20,rEnd=.34,rMid=.44){
 const prof=[
  new T.Vector2(.01,-len*.5),new T.Vector2(rEnd,-len*.5),new T.Vector2(rEnd+.055,-len*.32),
  new T.Vector2(rMid,0),new T.Vector2(rEnd+.055,len*.32),new T.Vector2(rEnd,len*.5),new T.Vector2(.01,len*.5)
 ]
 const bg=new T.LatheGeometry(prof,18)
 bg.rotateZ(PI/2)
 return bg
}

function addCedarBarrel(wParts,mParts,cx,cy,cz,rotY,wet,{len=1.12,rEnd=.33,rMid=.43,col=0x7c5838}={}){
 const bg=makeBarrelGeo(len,rEnd,rMid)
 if(rotY)bg.rotateY(rotY)
 bg.translate(cx,cy,cz)
 addPart(wParts,bg,col,wet)
 for(const [off,hr] of [[-len*.42,rEnd+.022],[-len*.19,rMid-.012],[len*.19,rMid-.012],[len*.42,rEnd+.022]]){
  const hg=new T.CylinderGeometry(hr+.012,hr+.012,.048,14,1,true)
  hg.rotateZ(PI/2);hg.translate(off,0,0)
  if(rotY)hg.rotateY(rotY)
  hg.translate(cx,cy,cz)
  addPart(mParts,hg,0x27292e)
 }
}

// Handsome wooden Nipissing rowboat / cedar skiff tied up alongside the pavilion landing!
function buildMooredSkiff(disposables,timberMat,turnedWoodMat,metalMat,{len=4.1,beam=1.28,hullCol=0x456054,trimCol=0xebe2cc,withLantern=false}){
 const grp=new T.Group()
 const hParts=[],tParts=[],mParts=[]
 // Pointed double-ended cedar skiff hull built from curved strake sections
 const segs=14
 for(let i=0;i<segs;i++){
  const u0=-.5+i/segs,u1=-.5+(i+1)/segs
  const z0=u0*len,z1=u1*len
  const w0=beam*.5*Math.pow(max(.03,cos(u0*PI)),.68)
  const w1=beam*.5*Math.pow(max(.03,cos(u1*PI)),.68)
  const sheer0=.26+.11*abs(u0*2),sheer1=.26+.11*abs(u1*2)
  for(const sx of [-1,1]){
   addPart(hParts,beamGeo([sx*w0*.66,-.14,z0],[sx*w1*.66,-.14,z1],.045,.045,5),hullCol)
   addPart(hParts,beamGeo([sx*w0,sheer0,z0],[sx*w1,sheer1,z1],.038,.042,6),trimCol)
   // Smooth lapstrake side hull planking panels connecting keel-chine to sheer
   const mx=sx*(w0+w1)*.43,mz=(z0+z1)*.5,dz=abs(z1-z0)+.04,ang=atan2(sx*(w1-w0),z1-z0)
   addBox(hParts,.055,(sheer0+sheer1)*.5+.14,dz,mx,-.14,mz,hullCol,null,ang)
  }
  // Bottom floorboard plank across chine
  addBox(tParts,(w0+w1)*.66,.045,abs(z1-z0)+.02,0,-.12,(z0+z1)*.5,0x7d6142)
 }
 // Bow & stern stem posts + 3 interior wooden thwarts (seats)
 addBox(tParts,.09,.48,.11,0,-.12,-len*.49,0x6e4e32)
 addBox(tParts,.09,.48,.11,0,-.12,len*.49,0x6e4e32)
 for(const tz of [-len*.24,0,len*.24]){
  const tw=beam*.76*Math.pow(cos((tz/len)*PI),.65)
  addBox(tParts,tw,.045,.26,0,.18,tz,0x8d6c47)
 }
 // Pair of stowed spruce oars resting neatly across the thwarts!
 for(const ox of [-.18,.18]){
  addPart(tParts,beamGeo([ox,.24,-len*.34],[ox*.85,.24,len*.36],.024,.024,6),0xb69566)
  addBox(tParts,.11,.02,.46,ox*.85,.23,len*.34,0xa88658)
 }
 // Brass oarlocks & bow mooring ring
 for(const sx of [-1,1])addCyl(mParts,.022,.022,.08,6,sx*beam*.46,.29,0,0xc69e46)
 addCyl(mParts,.035,.035,.04,8,0,.38,-len*.47,0x2e3136)

 const hGeo=mergeParts(hParts),tGeo=mergeParts(tParts),mGeo=mergeParts(mParts)
 disposables.push(hGeo,tGeo,mGeo)
 const hm=new T.Mesh(hGeo,turnedWoodMat);hm.castShadow=true;hm.receiveShadow=true
 const tm=new T.Mesh(tGeo,timberMat);tm.castShadow=true;tm.receiveShadow=true
 grp.add(hm,tm,new T.Mesh(mGeo,metalMat))

 let bowLampMat=null
 if(withLantern){
  const post=new T.Mesh(new T.CylinderGeometry(.016,.018,.52,6),metalMat)
  post.position.set(0,.56,-len*.44)
  bowLampMat=new T.MeshStandardMaterial({color:0xffdc8a,emissive:0xffa638,emissiveIntensity:.35,roughness:.28})
  const bulb=new T.Mesh(new T.SphereGeometry(.075,8,7),bowLampMat)
  bulb.position.set(0,.84,-len*.44)
  grp.add(post,bulb)
  disposables.push(post.geometry,bulb.geometry,bowLampMat)
 }
 return {grp,bowLampMat}
}

function buildFloatingPavilion(kit){
 const host=new T.Group()
 kit.root.add(host)
 const disposables=[]
 const timberMat=sharedTimberMaterial(),paintMat=sharedPaintedWoodMaterial(),metalMat=sharedMetalMaterial()
 const turnedTex=makeTurnedWoodTex()
 const turnedWoodMat=new T.MeshStandardMaterial({map:turnedTex,vertexColors:true,roughness:.44,metalness:.04})
 const barrelTex=makeBarrelStaveTextures()
 const barrelMat=new T.MeshStandardMaterial({map:barrelTex.map,roughnessMap:barrelTex.roughnessMap,roughness:.92,metalness:.05,vertexColors:true})
 const weedMat=new T.MeshStandardMaterial({color:0x38522d,roughness:.62,metalness:.04,side:T.DoubleSide})
 disposables.push(turnedTex,turnedWoodMat,barrelTex.map,barrelTex.roughnessMap,barrelMat,weedMat)

 const wParts=[],pParts=[],twParts=[],mParts=[]
 const s=kit.site
 const wet=wetShade(-.48)
 const R=makeRng(1894)

 // 1. TWENTY-EIGHT PITCHED HOOPED CEDAR BARRELS AT THE WATERLINE WITH WET STAVES, WEED & INDEPENDENT WAVE ROCKING!
 const outerBarrelGeo=makeBarrelGeo(1.22,.35,.45).toNonIndexed()
 outerBarrelGeo.computeVertexNormals()
 const bPos=outerBarrelGeo.attributes.position,bCol=new Float32Array(bPos.count*3)
 for(let i=0;i<bPos.count;i++){
  const y=bPos.getY(i),f=y<0?.62:.96
  bCol[i*3]=f;bCol[i*3+1]=f;bCol[i*3+2]=f
 }
 outerBarrelGeo.setAttribute('color',new T.BufferAttribute(bCol,3))

 const hoopParts=[]
 for(const [off,hr] of [[-.51,.372],[-.23,.438],[.23,.438],[.51,.372]]){
  const hg=new T.CylinderGeometry(hr+.012,hr+.012,.048,16,1,true)
  hg.rotateZ(PI/2);hg.translate(off,0,0)
  addPart(hoopParts,hg,0x27292e)
 }
 // Hemp lashing collars gripping each barrel
 for(const off of [-.36,.36]){
  const rg=new T.TorusGeometry(.42,.024,6,14);rg.rotateY(PI/2);rg.translate(off,0,0)
  addPart(hoopParts,rg,0x8a7554)
 }
 const sharedHoopGeo=mergeParts(hoopParts)
 // Lush trailing freshwater lake-weed & algae ribbons clinging to the waterline of each barrel!
 const weedFrondGeo=new T.ConeGeometry(.10,.64,4)
 weedFrondGeo.scale(1,1,.24);weedFrondGeo.rotateX(PI);weedFrondGeo.translate(0,-.30,0)
 disposables.push(outerBarrelGeo,sharedHoopGeo,weedFrondGeo)

 const liveBarrels=[]
 const addLiveBarrel=(bx,by,bz,rotY,scale=1,ph=0)=>{
  const grp=new T.Group()
  grp.position.set(bx,by,bz);grp.rotation.y=rotY;grp.scale.setScalar(scale)
  const bm=new T.Mesh(outerBarrelGeo,barrelMat);bm.castShadow=true;bm.receiveShadow=true
  const hm=new T.Mesh(sharedHoopGeo,metalMat)
  grp.add(bm,hm)
  const weeds=[]
  for(let k=0;k<8;k++){
   const wx=-.48+(k/7)*.96,side=k%2?1:-1,wz=side*(.42+((k*7)%3)*.03)
   const wf=new T.Mesh(weedFrondGeo,weedMat)
   wf.position.set(wx,-.03,wz)
   wf.rotation.set(.26*side,k*.8,.14*side)
   wf.scale.set(.85+(k%3)*.18,.82+(k%2)*.26,1)
   grp.add(wf);weeds.push(wf)
  }
  host.add(grp)
  liveBarrels.push({grp,by,rotY,ph,weeds})
 }

 // Outer ring of 16 live moving cedar puncheons (r = 8.42 m) + timber saddle chocks!
 for(let i=0;i<16;i++){
  const a=i*PI/8+PI/16
  const bx=sin(a)*8.42,bz=cos(a)*8.42
  addLiveBarrel(bx,-.38,bz,a,1.0,i*.85+sin(a)*1.4)
  addBox(wParts,.24,.22,1.15,sin(a)*7.9,-.26,cos(a)*7.9,0x58402a,wet,a)
 }
 // Inner support ring of 8 submerged barrels tucked cleanly beneath the maple floor
 const barrelCols=[0x7d5836,0x6e4c2e,0x86603c,0x735032]
 for(let i=0;i<8;i++){
  const a=i*PI/4+PI/8
  addCedarBarrel(wParts,mParts,sin(a)*4.65,-.50,cos(a)*4.65,a,wet,{len:1.14,rEnd:.30,rMid:.38,col:barrelCols[(i+1)%4]})
 }
 // 4 live landing barrels beneath the south skiff landing finger!
 for(const [idx,[lx,lz]] of [[-1.65,9.1],[1.65,9.1],[-1.65,11.1],[1.65,11.1]].entries()){
  addLiveBarrel(lx,-.46,lz,PI/2,.82,4.2+idx*1.1)
 }

 // Heavy octagonal cedar sub-frame ring beams & radial floor joists resting directly atop the barrel saddles
 const octPts=(rad)=>Array.from({length:8},(_,i)=>{const a=i*PI/4+PI/8;return [sin(a)*rad,cos(a)*rad]})
 const outerPts=octPts(8.55),colPts=octPts(7.72),railPts=octPts(8.22)
 for(let i=0;i<8;i++){
  const [x0,z0]=outerPts[i],[x1,z1]=outerPts[(i+1)%8]
  addPart(wParts,beamGeo([x0,-.18,z0],[x1,-.18,z1],.22,.22,6),0x5a422b,wet)
  addPart(wParts,beamGeo([0,-.18,0],[x0,-.18,z0],.16,.16,6),0x4e3824,wet)
  // Smooth painted oxblood-vermilion perimeter rub-fascia skirting the octagon edge
  addPart(twParts,beamGeo([x0,-.06,z0],[x1,-.06,z1],.14,.20,6),0x7d2d24)
 }
 // South skiff landing finger (x:0, z:10.0, w:3.8, d:4.8) with patched weathered deck planks + mooring cleats!
 buildPatchedDeck(wParts,mParts,{x:0,z:10.0,w:3.8,d:4.8,seed:94,patchCount:2})
 for(const sx of [-1.82,1.82]){
  addPart(wParts,beamGeo([sx,-.16,7.7],[sx,-.16,12.3],.16,.16,6),0x5a422b,wet)
  addBox(mParts,.28,.08,.12,sx*.82,.02,10.9,0x2b2e33)
  addBox(wParts,.18,.18,.18,sx*.92,.02,11.9,0x6e5138)
 }

 // 2. POLISHED OCTAGONAL MAPLE PARQUET DANCE FLOOR WITH INLAID BRASS COMPASS ROSE!
 const floorTex=makePavilionFloorTex()
 const floorMat=new T.MeshStandardMaterial({map:floorTex,roughness:.42,metalness:.08})
 const floorGeo=new T.CylinderGeometry(8.52,8.52,.10,8)
 floorGeo.rotateY(PI/8)
 floorGeo.translate(0,-.05,0)
 const floorMesh=new T.Mesh(floorGeo,floorMat)
 floorMesh.receiveShadow=true
 host.add(floorMesh)
 disposables.push(floorTex,floorMat,floorGeo)

 // 3. SEAMLESS ONE-PIECE TURNED WOOD COLONNADE, GINGERBREAD FRETWORK ARCHES & TURNED VASE BALUSTRADE!
 const colH=3.95
 const colProto=makeTurnedColumnGeo(colH)
 const balProto=makeTurnedBalusterGeo()
 disposables.push(colProto,balProto)
 for(let i=0;i<8;i++){
  const [cx,cz]=colPts[i],[nx,nz]=colPts[(i+1)%8]
  const [rx0,rz0]=railPts[i],[rx1,rz1]=railPts[(i+1)%8]
  // Single seamless turned Victorian column in one piece (zero horizontal clapboard seams!)
  const colM=new T.Mesh(colProto,turnedWoodMat)
  colM.position.set(cx,0,cz);colM.castShadow=true;colM.receiveShadow=true
  host.add(colM)
  // Upper open ring fascia beam & double trim moulding between columns (seamless turned wood!)
  addPart(twParts,beamGeo([cx,colH-.08,cz],[nx,colH-.08,nz],.16,.24,6),0xefe7d4)
  addPart(twParts,beamGeo([cx,colH-.26,cz],[nx,colH-.26,nz],.07,.07,6),0x7d2d24)
  // Delicate scalloped Victorian gingerbread spandrel arches & fretwork lattice under each bay!
  const steps=8
  for(let k=0;k<steps;k++){
   const u0=k/steps,u1=(k+1)/steps,um=(u0+u1)*.5
   const archH=(u)=>colH-.18-.82*Math.pow(1-sin(u*PI),1.65)
   const ax0=cx+(nx-cx)*u0,az0=cz+(nz-cz)*u0
   const ax1=cx+(nx-cx)*u1,az1=cz+(nz-cz)*u1
   addPart(twParts,beamGeo([ax0,archH(u0),az0],[ax1,archH(u1),az1],.045,.045,6),0xf2ead8)
   const amx=cx+(nx-cx)*um,amz=cz+(nz-cz)*um
   const ay=archH(um)
   if(colH-.24-ay>.12){
    addPart(twParts,beamGeo([amx,ay,amz],[amx,colH-.22,amz],.024,.024,5),0xe6dcc4)
   }
  }
  // Seamless turned Victorian vase-spindle balustrade on 6 of 8 sides (keep South landing & East mooring open!)
  const midZ=(rz0+rz1)*.5,midX=(rx0+rx1)*.5
  const isSouthOpen=midZ>6.5,isEastGap=midX>6.5&&abs(midZ)<2.5
  if(!isSouthOpen&&!isEastGap){
   addPart(twParts,beamGeo([rx0,.92,rz0],[rx1,.92,rz1],.08,.068,8),0x7d2d24)
   addPart(twParts,beamGeo([rx0,.14,rz0],[rx1,.14,rz1],.065,.052,6),0xe8dec6)
   const spN=12
   for(let j=1;j<spN;j++){
    const u=j/spN
    const bg=balProto.clone()
    bg.translate(rx0+(rx1-rx0)*u,.16,rz0+(rz1-rz0)*u)
    addPart(twParts,bg,0xf0e9d7)
   }
  }else if(isSouthOpen){
   // Flanked decorative landing entrance newel posts with gilded brass ball finials!
   for(const [px2,pz2] of [[-1.95,8.05],[1.95,8.05]]){
    addBox(twParts,.28,1.18,.28,px2,0,pz2,0x7d2d24)
    addBox(twParts,.34,.08,.34,px2,1.16,pz2,0xefe7d4)
    const fin=new T.SphereGeometry(.10,10,8);fin.translate(px2,1.32,pz2)
    addPart(mParts,fin,0xd4aa4e)
   }
  }
 }

 // 4. SWEEPING BELL-CAST OCTAGONAL PAGODA ROOF + VAULTED HONEY-CEDAR CEILING + GLAZED LANTERN CUPOLA!
 const roofProf=[
  new T.Vector2(9.15,3.78),new T.Vector2(8.55,4.15),new T.Vector2(7.20,4.85),
  new T.Vector2(5.45,5.68),new T.Vector2(3.65,6.52),new T.Vector2(2.15,7.18)
 ]
 const roofOut=new T.LatheGeometry(roofProf,8)
 roofOut.rotateY(PI/8)
 const roofGeo=roofOut.toNonIndexed()
 roofGeo.computeVertexNormals()
 addPart(pParts,roofGeo,0x3d5c62,(_x,y)=>y>6.5?1.08:y<4.3?.86:1.0)
 // Warm honey-cedar vaulted interior ceiling underside + 8 exposed radial hip rafters!
 const ceilProf=[
  new T.Vector2(2.05,7.06),new T.Vector2(3.65,6.38),new T.Vector2(5.45,5.54),
  new T.Vector2(7.20,4.72),new T.Vector2(8.42,4.04),new T.Vector2(8.98,3.76)
 ]
 const ceilGeo=new T.LatheGeometry(ceilProf,8)
 ceilGeo.rotateY(PI/8)
 addPart(wParts,ceilGeo,0x946b42)
 for(let i=0;i<8;i++){
  const a=i*PI/4+PI/8
  addPart(mParts,beamGeo([sin(a)*9.15,3.82,cos(a)*9.15],[sin(a)*2.15,7.22,cos(a)*2.15],.055,.045,6),0xc89f48)
  addPart(wParts,beamGeo([sin(a)*8.20,3.96,cos(a)*8.20],[sin(a)*2.05,7.02,cos(a)*2.05],.095,.085,6),0x6e4a2b)
  const a2=(i+1)*PI/4+PI/8
  addPart(twParts,beamGeo([sin(a)*9.12,3.76,cos(a)*9.12],[sin(a2)*9.12,3.76,cos(a2)*9.12],.09,.12,6),0xefe7d4)
 }

 // OCTAGONAL GLAZED LANTERN CUPOLA (y = 7.12 -> 9.40 m, glowing amber across 1.6 km at dusk/night!)
 const cupR=2.08
 for(let i=0;i<8;i++){
  const a=i*PI/4+PI/8,a2=(i+1)*PI/4+PI/8
  addPart(twParts,beamGeo([sin(a)*cupR,7.08,cos(a)*cupR],[sin(a)*cupR,9.38,cos(a)*cupR],.09,.09,6),0xefe7d4)
  addPart(twParts,beamGeo([sin(a)*cupR,7.14,cos(a)*cupR],[sin(a2)*cupR,7.14,cos(a2)*cupR],.10,.12,6),0x7d2d24)
  addPart(twParts,beamGeo([sin(a)*cupR,9.36,cos(a)*cupR],[sin(a2)*cupR,9.36,cos(a2)*cupR],.11,.14,6),0xefe7d4)
  const mx=(sin(a)+sin(a2))*cupR*.5,mz=(cos(a)+cos(a2))*cupR*.5
  addPart(twParts,beamGeo([mx,7.18,mz],[mx,9.32,mz],.028,.028,5),0xe6dcc4)
  addPart(twParts,beamGeo([sin(a)*cupR,8.25,cos(a)*cupR],[sin(a2)*cupR,8.25,cos(a2)*cupR],.028,.028,5),0xe6dcc4)
 }
 const cupGlassGeo=new T.CylinderGeometry(cupR-.06,cupR-.06,2.14,8,1,true)
 cupGlassGeo.rotateY(PI/8);cupGlassGeo.translate(0,8.25,0)
 const cupGlassMat=new T.MeshStandardMaterial({
  color:0xffe49c,emissive:0xffa838,emissiveIntensity:.45,roughness:.24,metalness:.06,
  transparent:true,opacity:.88,side:T.DoubleSide
 })
 host.add(new T.Mesh(cupGlassGeo,cupGlassMat))
 disposables.push(cupGlassGeo,cupGlassMat)

 // Steep ogee verdigris-copper cupola dome (y = 9.36 -> 11.45 m) + tall gilded finial spire to 13.85 m!
 const domeProf=[
  new T.Vector2(2.45,9.36),new T.Vector2(2.22,9.62),new T.Vector2(1.58,10.05),
  new T.Vector2(.88,10.62),new T.Vector2(.36,11.15),new T.Vector2(.04,11.48)
 ]
 const domeGeo=new T.LatheGeometry(domeProf,8).toNonIndexed()
 domeGeo.rotateY(PI/8);domeGeo.computeVertexNormals()
 addPart(mParts,domeGeo,0x497366)
 const orb=new T.SphereGeometry(.24,10,8);orb.translate(0,11.58,0)
 addPart(mParts,orb,0xdfb24c)
 addCyl(mParts,.04,.065,2.25,8,0,11.62,0,0xd4a442)

 // 5. CURVED NORTH ACOUSTIC BANDSTAND SHELL + FAIRGROUND BRASS BARREL-ORGAN + DAYTIME REHEARSAL PROPS!
 const bsZ=-4.2
 for(let i=0;i<5;i++){
  const a0=PI-.78+(i/5)*1.56,a1=PI-.78+((i+1)/5)*1.56
  const x0=sin(a0)*3.45,z0=bsZ+2.1+cos(a0)*2.55
  const x1=sin(a1)*3.45,z1=bsZ+2.1+cos(a1)*2.55
  const mx=(x0+x1)*.5,mz=(z0+z1)*.5,len=hypot(x1-x0,z1-z0),ang=atan2(x1-x0,z1-z0)
  addBox(twParts,.12,3.15,len+.05,mx,0,mz,0xf0e6cf,null,ang)
  addBox(twParts,.16,.52,len+.06,mx,0,mz,0x7d2d24,null,ang)
  addBox(twParts,.16,.28,len+.06,mx,2.92,mz,0x7d2d24,null,ang)
 }
 addCyl(wParts,3.15,3.25,.14,12,0,0,bsZ+.2,0x6e4a2b)
 const banTex=makePavilionBannerTex()
 const banMat=new T.MeshStandardMaterial({map:banTex,roughness:.45,metalness:.10})
 const banBack=new T.Mesh(new T.BoxGeometry(3.45,.78,.10),turnedWoodMat)
 banBack.position.set(0,3.55,bsZ-.26)
 const banFace=new T.Mesh(new T.PlaneGeometry(3.36,.70),banMat)
 banFace.position.set(0,3.55,bsZ-.20)
 host.add(banBack,banFace)
 disposables.push(banTex,banMat,banBack.geometry,banFace.geometry)

 // SCULPTED MAHOGANY & BRASS FAIRGROUND BARREL-ORGAN (x:0, z:-4.68) with 11 brass pipes!
 const ox=0,oz=-4.68
 addBox(wParts,1.64,1.18,.86,ox,.14,oz,0x582c1e)
 addBox(wParts,1.74,.10,.94,ox,1.30,oz,0x703926)
 addBox(mParts,1.52,.07,.06,ox,1.22,oz+.44,0xd4a846)
 addBox(mParts,1.52,.07,.06,ox,.28,oz+.44,0xd4a846)
 for(let i=-5;i<=5;i++){
  const ph=1.18-abs(i)*.12
  addCyl(mParts,.044,.044,ph,10,ox+i*.125,1.38,oz+.16,i%2?0xdcb252:0xc69b3e)
  addCyl(mParts,.052,.052,.04,10,ox+i*.125,1.38+ph-.06,oz+.16,0x7d2d24)
 }
 addPart(wParts,beamGeo([ox-.78,1.36,oz+.12],[ox-.78,2.24,oz+.12],.07,.07,6),0x582c1e)
 addPart(wParts,beamGeo([ox+.78,1.36,oz+.12],[ox+.78,2.24,oz+.12],.07,.07,6),0x582c1e)
 addPart(wParts,beamGeo([ox-.82,2.24,oz+.12],[ox,2.68,oz+.12],.08,.07,6),0x703926)
 addPart(wParts,beamGeo([ox+.82,2.24,oz+.12],[ox,2.68,oz+.12],.08,.07,6),0x703926)
 addBox(wParts,.24,.10,.10,ox-.66,1.40,oz+.28,0x8b6743,null,.35)
 addCyl(wParts,.02,.02,.28,6,ox-.56,1.40,oz+.28,0x9e7c54)

 // Daytime rehearsal props: 3 music stands with readable sheet music + upright double bass + snare drum!
 const sheetTex=makeSheetMusicTex()
 const sheetMat=new T.MeshStandardMaterial({map:sheetTex,roughness:.75,side:T.DoubleSide})
 disposables.push(sheetTex,sheetMat)
 for(const [mx,mz,ma] of [[-2.35,-3.25,.35],[-1.15,-3.65,.12],[1.45,-3.55,-.25]]){
  addCyl(mParts,.025,.035,1.08,7,mx,.14,mz,0x2e3136)
  for(let k=0;k<3;k++){
   const la=k*PI*2/3
   addPart(mParts,beamGeo([mx,.32,mz],[mx+sin(la)*.24,.14,mz+cos(la)*.24],.018,.016,5),0x2e3136)
  }
  const desk=new T.Mesh(new T.BoxGeometry(.44,.32,.02),timberMat)
  desk.position.set(mx,1.22,mz);desk.rotation.set(-.42,ma,0)
  const page=new T.Mesh(new T.PlaneGeometry(.38,.28),sheetMat)
  page.position.set(mx+sin(ma)*.02,1.23,mz+cos(ma)*.02);page.rotation.set(-.42,ma,0)
  host.add(desk,page);disposables.push(desk.geometry,page.geometry)
 }
 const ubx=-2.02,ubz=-3.82
 addCyl(mParts,.012,.012,.30,6,ubx,.14,ubz,0xc8ccd0)
 addHorizCyl(wParts,.24,.24,.17,14,ubx,.64,ubz,0x8a4220,null,PI/2,0,.18)
 addHorizCyl(wParts,.19,.19,.16,14,ubx+.02,1.00,ubz,0x8a4220,null,PI/2,0,.18)
 addBox(wParts,.22,.22,.15,ubx+.01,.72,ubz,0x7a381a,null,.18)
 addBox(wParts,.06,.04,.02,ubx+.02,.68,ubz+.10,0xd6c49a,null,.18)
 addPart(wParts,beamGeo([ubx+.02,1.14,ubz+.04],[ubx+.06,1.98,ubz-.04],.038,.030,6),0x2d1c12)
 addBox(wParts,.07,.16,.07,ubx+.06,1.96,ubz-.04,0x6e3418,null,.18)
 addCyl(twParts,.26,.26,.24,14,-1.55,.76,-4.05,0xefe7d4)
 addCyl(mParts,.27,.27,.035,14,-1.55,.98,-4.05,0xd4a846)
 addCyl(mParts,.27,.27,.035,14,-1.55,.76,-4.05,0xd4a846)
 addCyl(mParts,.02,.025,.64,6,-1.55,.14,-4.05,0x2e3136)

 // East bandstand bench dressing for sleeping Gaspard (folded crimson cushion + brass cornet + tilted straw boater!)
 addBox(twParts,1.05,.07,.42,2.52,.47,-3.68,0x8b2922,null,-.42)
 const cornetGroup=new T.Group()
 cornetGroup.position.set(2.78,.56,-3.52);cornetGroup.rotation.set(.08,.95,.18)
 const cParts=[]
 addHorizCyl(cParts,.022,.085,.34,10,0,0,0,0xdeb54e,null,0,0,PI/2)
 addHorizCyl(cParts,.016,.016,.24,8,-.02,.05,0,0xcda23f,null,0,0,PI/2)
 const cGeo=mergeParts(cParts);disposables.push(cGeo)
 cornetGroup.add(new T.Mesh(cGeo,metalMat))
 host.add(cornetGroup)
 const napHat=new T.Group()
 napHat.position.set(3.04,.58,-3.44);napHat.rotation.set(.22,.42,-.24)
 const hBrim=new T.Mesh(new T.CylinderGeometry(.21,.21,.018,16),new T.MeshStandardMaterial({color:0xe0c98e,roughness:.82}))
 const hCrown=new T.Mesh(new T.CylinderGeometry(.125,.13,.10,16),hBrim.material)
 hCrown.position.y=.055
 const hRib=new T.Mesh(new T.CylinderGeometry(.133,.133,.032,16),new T.MeshStandardMaterial({color:0x7d231e,roughness:.75}))
 hRib.position.y=.026
 napHat.add(hBrim,hCrown,hRib)
 host.add(napHat)
 disposables.push(hBrim.geometry,hBrim.material,hCrown.geometry,hRib.geometry,hRib.material)

 // West refreshment table dressing (glass cider punch bowl, brass ladle & 4 tin tumblers!)
 addCyl(mParts,.28,.16,.24,14,-5.40,.78,1.60,0xc8dce2)
 addCyl(mParts,.06,.06,.13,8,-5.02,.78,1.35,0xb8bec2)
 addCyl(mParts,.06,.06,.13,8,-5.12,.78,1.82,0xb8bec2)
 addCyl(mParts,.06,.06,.13,8,-5.68,.78,1.42,0xb8bec2)
 addCyl(mParts,.06,.06,.13,8,-5.72,.78,1.76,0xb8bec2)
 // Small hooped cedar deck-bucket set near the east gap for any seasick dancer!
 addCyl(wParts,.18,.14,.30,10,7.18,0,-1.35,0x7d5a3b)
 addCyl(mParts,.175,.175,.025,10,7.18,.22,-1.35,0x2e3136)
 addCyl(mParts,.155,.155,.025,10,7.18,.08,-1.35,0x2e3136)

 // Assemble static merged meshes
 const woodGeo=mergeParts(wParts),paintGeo=mergeParts(pParts),turnedGeo=mergeParts(twParts),metalGeo=mergeParts(mParts)
 disposables.push(woodGeo,paintGeo,turnedGeo,metalGeo)
 const woodMesh=new T.Mesh(woodGeo,timberMat);woodMesh.castShadow=true;woodMesh.receiveShadow=true
 const paintMesh=new T.Mesh(paintGeo,paintMat);paintMesh.castShadow=true;paintMesh.receiveShadow=true
 const turnedMesh=new T.Mesh(turnedGeo,turnedWoodMat);turnedMesh.castShadow=true;turnedMesh.receiveShadow=true
 const metalMesh=new T.Mesh(metalGeo,metalMat);metalMesh.castShadow=true;metalMesh.receiveShadow=true
 host.add(woodMesh,paintMesh,turnedMesh,metalMesh)

 // ── ANIMATED SUB-ASSEMBLIES ──
 // A. Spinning Brass Barrel-Organ Flywheel, Pinned Music Cylinder & Pumping Leather Bellows!
 const organFlywheel=new T.Group()
 organFlywheel.position.set(ox+.86,.82,oz+.04)
 const ofParts=[]
 const fRim=new T.TorusGeometry(.30,.028,7,18);fRim.rotateY(PI/2)
 addPart(ofParts,fRim,0xd8ae4a)
 for(let i=0;i<6;i++){
  const a=i*PI/3
  addPart(ofParts,beamGeo([0,0,0],[0,sin(a)*.29,cos(a)*.29],.018,.018,6),0xc29638)
 }
 addHorizCyl(ofParts,.022,.022,.16,7,.09,.24,0,0x6e4a2b,null,0,0,PI/2)
 const ofGeo=mergeParts(ofParts);disposables.push(ofGeo)
 organFlywheel.add(new T.Mesh(ofGeo,metalMat))
 host.add(organFlywheel)

 const organBarrel=new T.Group()
 organBarrel.position.set(ox,.96,oz+.34)
 const obParts=[]
 addHorizCyl(obParts,.14,.14,1.16,12,0,0,0,0x8b643b,null,0,0,PI/2)
 for(let i=0;i<24;i++){
  const a=i*2.399,px2=-.50+(i/23)*1.0
  addBox(obParts,.022,.022,.022,px2,sin(a)*.145,cos(a)*.145,0xe6be5a)
 }
 const obGeo=mergeParts(obParts);disposables.push(obGeo)
 organBarrel.add(new T.Mesh(obGeo,metalMat))
 host.add(organBarrel)

 const organBellows=new T.Group()
 organBellows.position.set(ox-.84,.48,oz+.05)
 const blParts=[]
 addBox(blParts,.34,.22,.56,-.16,0,0,0x4c2d1e)
 addBox(blParts,.36,.05,.58,-.16,.22,0,0x7d4c2c)
 const blGeo=mergeParts(blParts);disposables.push(blGeo)
 organBellows.add(new T.Mesh(blGeo,timberMat))
 host.add(organBellows)

 // B. Central Swinging Wrought-Iron & Pleated Frosted-Glass Chandelier with Warm Inner Candle Cores!
 const chandelier=new T.Group()
 chandelier.position.set(0,6.85,0)
 const chParts=[]
 addCyl(chParts,.032,.032,2.45,8,0,-2.45,0,0x2a2d32)
 const chRing=new T.TorusGeometry(1.18,.045,8,24);chRing.rotateX(PI/2);chRing.translate(0,-2.45,0)
 addPart(chParts,chRing,0x2c2f34)
 for(let i=0;i<8;i++){
  const a=i*PI/4
  addPart(chParts,beamGeo([0,-1.55,0],[sin(a)*1.16,-2.45,cos(a)*1.16],.018,.018,5),0x36383d)
 }
 const chGeo=mergeParts(chParts);disposables.push(chGeo)
 chandelier.add(new T.Mesh(chGeo,metalMat))
 const chanTex=makePaperLanternTextures(0xf5d694,0xfff2c6)
 const chanGlobeGeo=new T.SphereGeometry(.14,12,10)
 const chanGlobeMat=new T.MeshStandardMaterial({
  map:chanTex.map,emissiveMap:chanTex.emissiveMap,color:0xffffff,emissive:0xffbe54,
  emissiveIntensity:.45,roughness:.36,metalness:.04,transparent:true,opacity:.92
 })
 const coreGeo=new T.SphereGeometry(.052,8,7)
 const coreMat=new T.MeshBasicMaterial({color:0xfff6d2})
 disposables.push(chanTex.map,chanTex.emissiveMap,chanGlobeGeo,chanGlobeMat,coreGeo,coreMat)
 for(let i=0;i<8;i++){
  const a=i*PI/4
  const gl=new T.Mesh(chanGlobeGeo,chanGlobeMat)
  gl.position.set(sin(a)*1.18,-2.28,cos(a)*1.18)
  const core=new T.Mesh(coreGeo,coreMat)
  core.position.copy(gl.position)
  chandelier.add(core,gl)
 }
 host.add(chandelier)

 // C. 32 PLEATED PAPER CARNIVAL LANTERNS WITH BAMBOO RIBS, LACQUERED COLLARS & WARM CANDLE CORES!
 const festParts=[]
 // Sculpted pleated Chinese/Victorian ribbed lantern silhouette (LatheGeometry with pinched top/bottom collars!)
 const lanProf=[
  new T.Vector2(.01,-.18),new T.Vector2(.068,-.18),new T.Vector2(.072,-.15),
  new T.Vector2(.132,-.09),new T.Vector2(.158,0),new T.Vector2(.132,.09),
  new T.Vector2(.072,.15),new T.Vector2(.068,.18),new T.Vector2(.01,.18)
 ]
 const lanternGeo=new T.LatheGeometry(lanProf,24)
 const lanternPal=[
  [0xe89634,0xffe49c],[0xd44b2c,0xffba78],[0xebc052,0xfff2b8],[0xdf7228,0xffd084]
 ]
 const lanternMats=lanternPal.map(([tint,core])=>{
  const tx=makePaperLanternTextures(tint,core)
  disposables.push(tx.map,tx.emissiveMap)
  return new T.MeshStandardMaterial({
   map:tx.map,emissiveMap:tx.emissiveMap,color:0xffffff,emissive:core,
   emissiveIntensity:.35,roughness:.68,metalness:.02
  })
 })
 disposables.push(lanternGeo,...lanternMats)
 for(let i=0;i<8;i++){
  const [x0,z0]=colPts[i],[x1,z1]=colPts[(i+1)%8]
  for(let k=0;k<6;k++){
   const u0=k/6,u1=(k+1)/6
   const sag=u=>.62*sin(u*PI)
   addPart(festParts,beamGeo(
    [x0+(x1-x0)*u0,3.62-sag(u0),z0+(z1-z0)*u0],
    [x0+(x1-x0)*u1,3.62-sag(u1),z0+(z1-z0)*u1],.012,.012,4),0x28292d)
  }
  for(let l=1;l<=3;l++){
   const u=l/4,ly=3.62-.62*sin(u*PI)-.17
   const lm=new T.Mesh(lanternGeo,lanternMats[(i+l)%4])
   lm.position.set(x0+(x1-x0)*u,ly,z0+(z1-z0)*u)
   host.add(lm)
  }
  const a=i*PI/4+PI/8
  const ux0=sin(a)*2.25,uz0=cos(a)*2.25,ux1=sin(a)*8.95,uz1=cos(a)*8.95
  addPart(festParts,beamGeo([ux0,6.55,uz0],[ux1,3.62,uz1],.012,.012,4),0x2a2b30)
  const lm2=new T.Mesh(lanternGeo,lanternMats[(i*2)%4])
  lm2.position.set((ux0+ux1)*.5,4.82,(uz0+uz1)*.5)
  host.add(lm2)
 }
 const festGeo=mergeParts(festParts);disposables.push(festGeo)
 host.add(new T.Mesh(festGeo,metalMat))

 // D. 4 WOODEN BOATS TIED UP ALONGSIDE THE LANDING FINGER & EAST RAIL (keeping south landing tip open for players!)
 const mooredBoats=[]
 const boatSpecs=[
  {x:-3.15,z:10.4,yaw:.12,len:4.0,beam:1.26,hullCol:0x3c5a4c,trimCol:0xebe2cc,lan:true,tie:[-1.80,.06,9.1]},
  {x:3.18,z:10.5,yaw:-.14,len:3.9,beam:1.22,hullCol:0x7e5432,trimCol:0xe6d4b2,lan:false,tie:[1.80,.06,9.1]},
  {x:9.85,z:1.35,yaw:-1.38,len:4.2,beam:1.28,hullCol:0x425668,trimCol:0x7d2d24,lan:true,tie:[8.20,.14,1.65]},
  {x:7.85,z:6.75,yaw:-.74,len:3.7,beam:1.18,hullCol:0x6e4e35,trimCol:0xeae2ce,lan:false,tie:[6.35,.14,5.75]}
 ]
 const ropeParts=[]
 for(const [bi,bs] of boatSpecs.entries()){
  const sk=buildMooredSkiff(disposables,timberMat,turnedWoodMat,metalMat,{len:bs.len,beam:bs.beam,hullCol:bs.hullCol,trimCol:bs.trimCol,withLantern:bs.lan})
  sk.grp.position.set(bs.x,-.50,bs.z);sk.grp.rotation.y=bs.yaw
  host.add(sk.grp)
  // Hemp painter line mooring bow stem ring cleanly to pavilion cleat/bitts
  const bowX=bs.x-sin(bs.yaw)*bs.len*.47,bowZ=bs.z-cos(bs.yaw)*bs.len*.47
  addPart(ropeParts,beamGeo(bs.tie,[bowX,-.14,bowZ],.018,.018,5),0x9c8662)
  mooredBoats.push({...sk,x:bs.x,z:bs.z,yaw:bs.yaw,ph:bi*1.7+.6})
 }
 const ropeGeo=mergeParts(ropeParts);disposables.push(ropeGeo)
 host.add(new T.Mesh(ropeGeo,timberMat))

 // E. Gilded Wind-Turning Weathervane & Twin Fluttering Crimson-Gold Festival Pennants at 13.5 m!
 const vaneGroup=new T.Group()
 vaneGroup.position.set(0,13.45,0)
 const vParts=[]
 addPart(vParts,beamGeo([-.85,0,0],[.95,0,0],.03,.03,6),0xe4ba52)
 addBox(vParts,.34,.22,.03,-.72,-.11,0,0xe4ba52)
 const tip=new T.ConeGeometry(.10,.26,6);tip.rotateZ(-PI/2);tip.translate(1.02,0,0)
 addPart(vParts,tip,0xf0ca64)
 const vGeo=mergeParts(vParts);disposables.push(vGeo)
 vaneGroup.add(new T.Mesh(vGeo,metalMat))
 const penGeo=new T.PlaneGeometry(2.6,.56,8,1);penGeo.translate(1.3,0,0)
 const penMat=new T.MeshStandardMaterial({color:0xa82a22,roughness:.82,side:T.DoubleSide})
 const penTrimGeo=new T.PlaneGeometry(2.5,.14,8,1);penTrimGeo.translate(1.25,0,.01)
 const penTrimMat=new T.MeshStandardMaterial({color:0xe8c468,roughness:.75,side:T.DoubleSide})
 const penMesh=new T.Mesh(penGeo,penMat),penTrim=new T.Mesh(penTrimGeo,penTrimMat)
 penMesh.position.y=-.52;penTrim.position.y=-.52
 vaneGroup.add(penMesh,penTrim)
 host.add(vaneGroup)
 disposables.push(penGeo,penMat,penTrimGeo,penTrimMat)

 // F. Daytime Circling Lake Gulls + Working Barrel Waterline Rig (Fenders, Foam & Anchor Chains)!
 const tickGulls=buildCirclingGulls(host,disposables,{count:6,cx:0,cz:0,rMin:9,rMax:17,yMin:12.5,yMax:18.5,seed:1894})
 const fenders=[],foamPts=[],chains=[]
 for(let i=0;i<8;i++){
  const a=i*PI/4+PI/8
  fenders.push([sin(a)*8.72,cos(a)*8.72,a])
  foamPts.push([sin(a)*8.92,cos(a)*8.92,a])
  if(i%2===0)chains.push([sin(a)*8.2,-.1,cos(a)*8.2,sin(a)*12.2,-4.2,cos(a)*12.2])
 }
 for(const [fx,fz] of [[-1.95,9.6],[1.95,9.6],[-1.95,11.6],[1.95,11.6]])foamPts.push([fx,fz,PI/2])
 const tickWaterRig=buildWaterlineRig(host,disposables,timberMat,metalMat,{fenders,foamPts,chains})

 // G. SHARED CROWD PATH (g.towns.throng): 9 waltzing couples, 4 wallflowers, 1 seasick rail-leaner, 1 counting chaperone at night; 7 daytime visitors!
 let crowdList=null
 const crowdSpot=new T.Vector3(),crowdDir=new T.Vector3()
 const DANCE_SECS=4.654 // clips.dance.secs in src/throng.js
 function initPavilionCrowd(throng){
  const list=[]
  const addGuest=(spec,seed)=>{
   const r=seeded(seed%99991+1);r()
   const as=spec.as
   const who=throng.add({
    as,look:outfit(as,r),
    size:women.has(as)?.94+r()*.05:.98+r()*.06,
    thing:spec.prop||null
   })
   who.offset=0
   who.shotId=false
   list.push({...spec,who,seed})
  }
  // 9 dancing couples (18 dancers): 6 on outer waltz ellipse, 3 on inner compass-rose ellipse!
  const menKinds=['clerk','merchant','sailor','lord','rover','clerk','sailor','merchant','rover']
  const womenKinds=['maid','goodwife','maid','captain','maid','goodwife','deckhand','maid','goodwife']
  for(let c=0;c<9;c++){
   const inner=c<3,idx=inner?c:c-3,total=inner?3:6
   const off=(idx/total)*PI*2+(inner?.4:0)
   const rx=inner?2.15:4.45,rz=inner?1.45:2.95,spd=inner?.31:.25
   // Couple 0 also rehearses slowly by day!
   addGuest({kind:'couple',couple:c,role:0,as:menKinds[c],off,rx,rz,spd,day:c===0},18941+c*37)
   addGuest({kind:'couple',couple:c,role:1,as:womenKinds[c],off,rx,rz,spd,day:c===0},18942+c*37)
  }
  // 4 Wallflowers along the turned Victorian balustrade (two also chat/sip by day!)
  const wallflowers=[
   {as:'maid',x:-5.78,z:-.82,tx:0,tz:1.8,clip:'lean',day:false},
   {as:'sailor',x:-5.52,z:3.65,tx:0,tz:1.8,clip:'sup',prop:'mug',day:true,dx:-4.8,dz:1.8,dtx:-5.4,dtz:1.6,dclip:'sup'},
   {as:'goodwife',x:6.02,z:3.05,tx:0,tz:1.8,clip:'clap',day:true,dx:-4.6,dz:1.2,dtx:-5.1,dtz:1.7,dclip:'chat'},
   {as:'clerk',x:4.28,z:5.35,tx:0,tz:1.8,clip:'clap',day:true,dx:6.1,dz:-1.1,dtx:9.0,dtz:-1.1,dclip:'lean'}
  ]
  wallflowers.forEach((w,i)=>addGuest({kind:'wall', ...w},19101+i*29))
  // 1 Seasick guest hanging over the east rail facing out over the dark heaving waves!
  addGuest({kind:'seasick',as:'clerk',x:6.95,z:-1.85,tx:10.5,tz:-1.85,day:false},19251)
  // 1 Stately chaperone counting heads & couples from beside the west rail (tallies by day too!)
  addGuest({kind:'chaperone',as:'crone',x:-4.35,z:4.55,tx:0,tz:1.9,clip:'tally',day:true,dx:2.6,dz:4.4,dtx:0,dtz:0,dclip:'tally'},19301)
  // 1 Daytime-only curious visitor watching Hector mend the 11-pipe brass barrel-organ!
  addGuest({kind:'daywatch',as:'rover',x:-.9,z:-2.2,tx:0,tz:-4.5,clip:'gaze',day:true},19351)
  return list
 }

 // Warm evening/dusk lights illuminating the maple dance floor, bandstand & cupola!
 if(kit.lights){
  kit.lights.push(
   {x:0,y:4.3,z:0,r:34,color:0xffbe5c,on:g=>1-(g.day??1)*.82},
   {x:0,y:8.3,z:0,r:40,color:0xffc664,on:g=>1-(g.day??1)*.88},
   {x:0,y:2.8,z:-4.2,r:22,color:0xffae4a,on:g=>1-(g.day??1)*.78}
  )
 }

 const prevTurn=kit.turn
 kit.turn=env=>{
  prevTurn?.(env)
  const {t,g,state,night}=env
  const wTime=g?.w?.time??t
  const fp=floatPose(s,wTime)
  const wind=windAt(wTime)
  const wRel=(wind.yaw||0)-(s.yaw||0)
  const wx=sin(wRel),wz=cos(wRel)

  // Wind-turning cupola weathervane & fluttering silk festival pennant!
  vaneGroup.rotation.y=atan2(-wz,wx)+.12*sin(t*3.2)

  // Swinging wrought-iron chandelier subtly counter-sways against the barrel deck roll!
  chandelier.rotation.z=-fp.roll*.85+.035*sin(t*1.35)
  chandelier.rotation.x=-fp.pitch*.85+.025*cos(t*1.15)

  // Dusk & night pleated paper lanterns, chandelier & glowing cupola ramp with warm core (never flat discs!)
  const glow=max(0,min(1,(night||0)*1.35))
  const lampBoost=.30+1.38*glow
  chanGlobeMat.emissiveIntensity=.38+1.25*glow
  cupGlassMat.emissiveIntensity=.35+2.65*glow
  for(let i=0;i<lanternMats.length;i++){
   lanternMats[i].emissiveIntensity=lampBoost*(.93+.07*sin(t*3.2+i*1.7))
  }

  // Independent wave bobbing, rolling & swaying waterline weed on every outer & landing cedar barrel!
  for(const b of liveBarrels){
   const w1=sin(t*1.85+b.ph),w2=cos(t*1.35+b.ph*1.4)
   b.grp.position.y=b.by+.044*w1+.018*w2
   b.grp.rotation.set(.10*w1,b.rotY,.032*w2)
   for(let k=0;k<b.weeds.length;k++){
    b.weeds[k].rotation.z=.20*sin(t*2.1+b.ph+k*.9)
   }
  }

  // Independent gentle wave bobbing & bow lantern glow on the 4 boats tied up at the landing!
  for(const mb of mooredBoats){
   const w1=sin(t*1.6+mb.ph),w2=cos(t*1.25+mb.ph*1.3)
   mb.grp.position.y=-.50-fp.y*.45+.065*w1
   mb.grp.rotation.set(.045*w2-fp.pitch*.75,mb.yaw+.03*w1,.065*w1-fp.roll*.75)
   if(mb.bowLampMat)mb.bowLampMat.emissiveIntensity=.20+1.65*glow
  }

  // Brass barrel-organ spins & pumps bellows continuously at dusk/night OR for 16 s after mending/cranking by day!
  const mAt=state?.state?.[s.id+'.mend-organ.at']??-999
  const mAge=wTime-mAt
  const mending=mAge>=0&&mAge<16
  const rAt=state?.state?.[s.id+'.rehearse.at']??-999
  const rAge=wTime-rAt
  const rehearsing=rAge>=0&&rAge<14
  const playing=glow>.30||mending||rehearsing
  if(playing){
   const spd=mending?3.4:2.2
   organFlywheel.rotation.x=t*spd
   organBarrel.rotation.x=t*spd*.42
   organBellows.rotation.z=.18*sin(t*spd*1.4)
  }else{
   organBellows.rotation.z=.02*sin(t*.7)
  }

  // Daytime napping hat & resting cornet on bandstand bench (visible while Gaspard sleeps by day, tucked away at dusk!)
  const napping=glow<.30
  napHat.visible=napping
  cornetGroup.visible=napping
  if(napping)napHat.rotation.x=.24+.04*sin(t*1.1)

  // Shared GPU crowd on the heaving maple floor: 9 couples + wallflowers + seasick + chaperone at night; 7 folk by day!
  const throng=g?.towns?.throng
  if(throng){
   if(!crowdList)crowdList=initPavilionCrowd(throng)
   const evening=(night||0)>.16
   // Use non-rebased absolute deck matrix (entry.root.matrix) so feet ride heave/pitch/roll in exact lake coordinates!
   const deckMat=(kit.root.parent&&kit.root.parent!==kit.scene?kit.root.parent:kit.root).matrix
   const hSpan=WALTZ_SPAN*.5
   const rise=.055*waltzRise(wTime)
   const placeGuest=(who,lx,ly,lz,localYaw,clip,runT,prop)=>{
    crowdSpot.set(lx,ly,lz).applyMatrix4(deckMat)
    crowdDir.set(-sin(localYaw),0,-cos(localYaw)).transformDirection(deckMat)
    who.put(crowdSpot.x,crowdSpot.y,crowdSpot.z,atan2(-crowdDir.x,-crowdDir.z),clip,runT,prop)
   }
   for(const e of crowdList){
    if(e.kind==='couple'){
     if(!evening&&!e.day){e.who.hide();continue}
     const spd=evening?e.spd:e.spd*.65
     const a=wTime*spd+e.off
     const cx=sin(a)*e.rx,cz=2.05+cos(a)*e.rz
     const v=a+wTime*(evening?.88:.58)+PI*e.role
     const lx=cx+sin(v)*hSpan,lz=cz+cos(v)*hSpan
     // Beat-locked dance cycle from shared lake time with opposite-foot phase (+0.5 cycle) between partners!
     const beatPhase=(wTime*(evening?1/DANCE_SECS:.65/DANCE_SECS))+e.role*.5+e.couple*.08
     placeGuest(e.who,lx,rise,lz,v,'dance',beatPhase*DANCE_SECS,null)
    }else if(e.kind==='wall'){
     if(!evening&&!e.day){e.who.hide();continue}
     const lx=evening?e.x:e.dx,lz=evening?e.z:e.dz
     const tx=evening?e.tx:e.dtx,tz=evening?e.tz:e.dtz
     const clip=evening?e.clip:e.dclip
     placeGuest(e.who,lx,0,lz,atan2(-(tx-lx),-(tz-lz)),clip,wTime+e.seed*.1,e.prop||null)
    }else if(e.kind==='seasick'){
     if(!evening){e.who.hide();continue}
     // Leaning over the east rail, swaying noticeably with the barrel roll!
     const sway=.08*sin(t*2.1)
     placeGuest(e.who,e.x+sway,0,e.z,atan2(-(e.tx-e.x),-(e.tz-e.z))+.14*sin(t*1.4),'crouch',wTime,null)
    }else if(e.kind==='chaperone'){
     const lx=evening?e.x:e.dx,lz=evening?e.z:e.dz
     const tx=evening?e.tx:e.dtx,tz=evening?e.tz:e.dtz
     placeGuest(e.who,lx,0,lz,atan2(-(tx-lx),-(tz-lz)),evening?e.clip:e.dclip,wTime+1.2,null)
    }else if(e.kind==='daywatch'){
     if(evening){e.who.hide();continue}
     placeGuest(e.who,e.x,0,e.z,atan2(-(e.tx-e.x),-(e.tz-e.z)),e.clip,wTime+2.4,null)
    }
   }
  }

  tickGulls(t)
  tickWaterRig(t,fp.y)
 }

 onKitClose(kit,()=>{
  if(crowdList){for(const e of crowdList)e.who.leave();crowdList=null}
  host.removeFromParent()
  for(const d of disposables)d.dispose()
 })
}

// Tall unmistakable horizon silhouettes for distantSettle (visible from 220 m to 1,500 m across open lake!).
export function distantOpenLake(b,s){
 const id=s.settle?.id
 if(id==='wanigan-village'){
  b.box('oak',0x6c5137,0,-.45,-1.0,17.6,.5,14.8)
  b.box('oak',0x6c5137,0,-.45,8.6,10.6,.5,4.8)
  b.box('oak',0x654c35,-11.4,-.45,1.4,5.4,.5,8.8)
  // Tall 13.5 m spar mast + bold red-and-cream house flag + high forge stovepipe!
  b.round('oak',0x8a6945,.2,0,4.4,.22,13.5,.11,7)
  b.box('plain',0xa82e24,2.0,11.6,4.4,3.8,1.5,.12)
  b.round('plain',0x2f3136,-11.7,2.4,1.0,.24,4.2,.20,7)
  b.box('oak',0x7e5f3f,3.6,0,8.2,3.0,5.2,.5)
 }else if(id==='survey-barge'){
  b.box('plain',0x7d3227,0,-.56,0,10.8,.54,19.6)
  b.box('oak',0x8c7356,0,-.02,0,10.4,.06,19.2)
  b.box('oak',0x6e5339,6.6,-.45,1.8,2.8,.5,9.6)
  // Tall 11.4 m A-frame diving derrick + bold red-white diver pennant + patinated copper bell
  b.beam('oak',0x805f3e,[-1.0,0,6.6],[.6,11.4,10.6],.28,.26)
  b.beam('oak',0x805f3e,[3.0,0,6.6],[1.4,11.4,10.6],.28,.26)
  b.box('plain',0xb22c22,2.6,10.9,10.6,3.4,1.4,.12)
  b.round('brass',0x6e4835,1.0,1.6,10.6,.90,2.0,.60,10)
  // Tall 7.4 m red-and-white channel bell-buoy off the bow!
  b.round('plain',0xb23228,8.6,-.5,10.4,1.48,1.3,1.2,10)
  b.round('plain',0xebe4d2,8.6,.8,10.4,.90,2.8,.62,8)
  b.round('plain',0xb23228,8.6,3.6,10.4,.62,3.1,.42,8)
  b.round('lit',0xffcf6a,8.6,6.8,10.4,.44,.75,.38,8)
 }else if(id==='floating-pavilion'){
  // Unmistakable circular/octagonal barrel-moored Victorian pagoda pavilion + glowing lantern cupola + 13.8 m spire!
  b.round('oak',0x765334,0,-.46,0,8.7,.48,8.7,12)
  b.round('plain',0x7d2d24,0,-.04,0,8.6,.22,8.6,8)
  for(let i=0;i<8;i++){
   const a=i*PI/4+PI/8
   b.round('plain',0xefe7d4,sin(a)*7.7,0,cos(a)*7.7,.18,3.95,.16,6)
  }
  b.round('plain',0x3d5c62,0,3.85,0,9.1,3.35,2.2,8)
  b.round('lit',0xffc864,0,7.15,0,2.05,2.25,2.05,8)
  b.round('brass',0x497366,0,9.40,0,2.35,2.10,.15,8)
  b.round('brass',0xd4a442,0,11.50,0,.08,2.35,.04,6)
  b.box('plain',0xa82a22,1.3,12.85,0,2.6,.56,.10)
 }
}

registerProp('wanigan-raft',buildWanigan)
registerProp('survey-barge',buildSurveyBarge)
registerProp('floating-pavilion',buildFloatingPavilion)
