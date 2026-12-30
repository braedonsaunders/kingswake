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
import {DIVE_BELL_X,DIVE_BELL_Z,DIVE_PUMP_X,DIVE_PUMP_Z,divePos} from '../../shared/pair.js'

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

 // 2. WORTH DIVING 13 METRES FOR: The 14 m Shield Granite Canyon & Sunken 1880s Paddle-Tug "Wahnapitae"!
 // Centered right around the diving bell's bottom landing zone (local x:1.0, z:10.6, y:-14.6..-9.8 m)!
 const fx0=DIVE_BELL_X,fz0=DIVE_BELL_Z,floorY=-12.8
 // Folded dark Shield granite canyon floor & dramatic flanking ledges.
 for(const [rx,ry,rz,sx,sy,sz] of [
  [fx0,floorY-.8,fz0,18,1.8,18],
  [fx0-6.2,floorY+1.4,fz0+2.5,6.5,5.2,8.5],
  [fx0+6.8,floorY+1.8,fz0+4.2,7.2,5.8,8.0],
  [fx0+.5,floorY+2.4,fz0+9.2,13.0,6.2,5.5],
  [fx0-3.2,floorY+.5,fz0+4.8,4.6,2.2,4.2]
 ]){
  const g=new T.DodecahedronGeometry(1,2),pos=g.attributes.position
  for(let i=0;i<pos.count;i++){
   const vx=pos.getX(i),vy=pos.getY(i),vz=pos.getZ(i)
   const n=.86+.24*sin(vx*2.9+vz*3.1+rRng())
   pos.setXYZ(i,vx*sx*.5*n,vy*sy*.5,vz*sz*.5*n)
  }
  g.translate(rx,ry,rz);addPart(rRockParts,g,0x49515a)
 }
 // Sunken timber paddle-tug "Wahnapitae" resting canted 4.8 m ahead of the diving bell window!
 const tx0=fx0+.4,ty0=floorY+.6,tz0=fz0+5.2
 // Broken oak keel, stern-post, canted deck & 9 curved hull ribs!
 addPart(rWoodParts,beamGeo([tx0-4.6,ty0-.2,tz0-.6],[tx0+4.2,ty0+.7,tz0+.8],.32,.26,8),0x524030)
 addBox(rWoodParts,6.2,.18,2.8,tx0-.2,ty0+.65,tz0+.1,0x5f4b38,null,.16)
 for(let i=0;i<9;i++){
  const u=(i/8-.5)*7.6,rx=tx0+u,rz=tz0+u*.16
  addPart(rWoodParts,beamGeo([rx,ty0,rz-1.5],[rx,ty0+2.1+sin(i*.6)*.45,rz-1.85],.11,.08,7),0x5d4936)
  addPart(rWoodParts,beamGeo([rx,ty0,rz+1.5],[rx,ty0+1.9+cos(i*.5)*.4,rz+1.75],.11,.08,7),0x4e3d2d)
 }
 // Towering 3.4 m spoked iron-and-oak side paddlewheel standing upright right outside the bell porthole!
 const pwx=tx0-1.9,pwy=ty0+1.9,pwz=tz0-1.55
 for(const dzOff of [-.38,.38]){
  const pwRim=new T.TorusGeometry(1.65,.075,8,24);pwRim.rotateY(.22);pwRim.translate(pwx,pwy,pwz+dzOff)
  addPart(rMetalParts,pwRim,0x49443e)
 }
 addHorizCyl(rMetalParts,.28,.28,1.15,12,pwx,pwy,pwz,0x3c4340,null,PI/2,.22,0)
 for(let i=0;i<10;i++){
  const a=i*PI/5,ca=cos(a),sa=sin(a)
  addPart(rMetalParts,beamGeo([pwx,pwy,pwz-.36],[pwx+ca*1.65,pwy+sa*1.65,pwz-.36],.045,.038,6),0x544a40)
  addPart(rMetalParts,beamGeo([pwx,pwy,pwz+.36],[pwx+ca*1.65,pwy+sa*1.65,pwz+.36],.045,.038,6),0x544a40)
  // Oak paddle float blades spanning the twin rims!
  addBox(rWoodParts,.12,.38,.86,pwx+ca*1.58,pwy+sa*1.58-.19,pwz,0x6e563e,null,.22)
 }
 // Tarnished brass ship's binnacle & engine telegraph still standing on the canted tug deck!
 addCyl(rMetalParts,.18,.24,1.28,10,tx0+1.4,ty0+.82,tz0-.2,0x7d6b3c)
 addCyl(rMetalParts,.22,.22,.24,10,tx0+1.4,ty0+2.05,tz0-.2,0x4a7564) // verdigris brass binnacle hood!
 // Spilled freight barrels & gleaming copper ingots scattered on the granite ledge right below the bell!
 for(let i=0;i<7;i++){
  const ix=fx0-2.2+i*.75,iz=fz0+3.0+(i%3)*.55
  addBox(rMetalParts,.44,.16,.20,ix,floorY+.42,iz,i%2?0xc47546:0xa65f38,null,i*.5) // gleaming copper ingots!
 }
 for(const [bx2,bz2] of [[fx0+2.8,fz0+2.6],[fx0+3.5,fz0+3.1],[fx0-3.2,fz0+3.1]]){
  addHorizCyl(rWoodParts,.32,.30,.82,10,bx2,floorY+.38,bz2,0x634d38,null,0,bx2,PI/2)
 }

 const rRockGeo=mergeParts(rRockParts),rMetalGeo=mergeParts(rMetalParts),rWoodGeo=mergeParts(rWoodParts)
 disposables.push(rRockGeo,rMetalGeo,rWoodGeo)
 const rRockM=new T.Mesh(rRockGeo,rockMaterial());rRockM.castShadow=true;rRockM.receiveShadow=true
 const rMetalM=new T.Mesh(rMetalGeo,metalMat);rMetalM.castShadow=true;rMetalM.receiveShadow=true
 const rWoodM=new T.Mesh(rWoodGeo,timberMat);rWoodM.castShadow=true;rWoodM.receiveShadow=true
 bedrockHost.add(rRockM,rMetalM,rWoodM)

 // 3. Five Ancient Lake Nipissing Sturgeon (1.6-2.4 m!) gliding calmly past the diving bell portholes!
 const sturGeo=new T.ConeGeometry(.20,1.95,7);sturGeo.rotateX(-PI/2)
 const tailGeo=new T.ConeGeometry(.18,.62,5);tailGeo.rotateX(PI/2);tailGeo.translate(0,.04,-1.05)
 const finGeo=new T.BoxGeometry(.72,.04,.24);finGeo.translate(0,-.08,.22)
 const sturMat=new T.MeshStandardMaterial({color:0x6f7358,roughness:.42,metalness:.14})
 const bellyMat=new T.MeshStandardMaterial({color:0xb5b194,roughness:.5})
 disposables.push(sturGeo,tailGeo,finGeo,sturMat,bellyMat)
 const sturgeons=Array.from({length:5},(_,i)=>{
  const sg=new T.Group()
  const body=new T.Mesh(sturGeo,sturMat),tail=new T.Mesh(tailGeo,bellyMat),fins=new T.Mesh(finGeo,sturMat)
  sg.add(body,tail,fins)
  const sc=.85+(i%3)*.22
  sg.scale.set(sc,sc*.78,sc)
  bedrockHost.add(sg)
  return {g:sg,tail,r:2.6+i*.95,y:floorY+1.95+(i%3)*.65,spd:(.24+(i%3)*.06)*(i%2?1:-1),ph:i*1.25+.4}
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

 // B. DULL PATINATED COPPER-AND-BRASS DIVING BELL (Green verdigris seams, dents, 4 true open viewing windows & interior hanging lamp!)
 const divingBell=new T.Group()
 divingBell.position.set(dx,1.55,tipZ)
 const bellCuParts=[],bellVerdParts=[],bellIronParts=[]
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
 // 1. Lower riveted hammered-copper skirt (y = 0.00..0.64) + upper hammered-copper dome (y = 1.24..2.02),
 // leaving a true hollow waist (y = 0.64..1.24) spanned by 4 solid copper piers & 4 open glass viewing bays!
 const mott=(x,y,z)=>.86+.20*sin(x*7.1+y*5.4)*cos(z*6.3-y*4.8)
 addPart(bellCuParts,dentLathe([
  new T.Vector2(.92,0),new T.Vector2(.94,.18),new T.Vector2(.84,.24),new T.Vector2(.80,.64)
 ]),0x6b4532,mott)
 addPart(bellCuParts,dentLathe([
  new T.Vector2(.80,1.24),new T.Vector2(.74,1.52),new T.Vector2(.54,1.80),
  new T.Vector2(.24,1.96),new T.Vector2(.01,2.02)
 ]),0x684331,mott)
 // 4 curved riveted copper structural corner piers at 45, 135, 225, 315 deg (leaving 4 wide 52-deg open windows at 0, 90, 180, 270 deg!)
 for(let i=0;i<4;i++){
  const a=i*PI/2+PI/4
  const pier=new T.CylinderGeometry(.805,.805,.62,8,1,true,a-.50,1.00)
  pier.translate(0,.94,0)
  addPart(bellCuParts,pier,0x694533)
  // Interior dark iron backing rib on each pier
  addPart(bellIronParts,beamGeo([sin(a)*.77,.62,cos(a)*.77],[sin(a)*.77,1.26,cos(a)*.77],.04,.04,6),0x2d3035)
 }
 // Interior diver wooden seat bench around lower skirt (visible from outside through the windows!)
 const bench=new T.TorusGeometry(.64,.08,7,18);bench.rotateX(PI/2);bench.translate(0,.34,0)
 addPart(bellCuParts,bench,0x5a422e)

 // Riveted horizontal seam bands & green verdigris patina pooled cleanly in the seams!
 for(const sy of [.24,.62,1.24,1.62]){
  const sr=sy<.3?.86:sy<1.3?.815:.67
  const ring=new T.TorusGeometry(sr,.022,8,24);ring.rotateX(PI/2);ring.translate(0,sy,0)
  addPart(bellVerdParts,ring,0x3c5b50) // verdigris green seam collar!
  const strap=new T.TorusGeometry(sr+.014,.026,8,24);strap.rotateX(PI/2);strap.translate(0,sy+.042,0)
  addPart(bellCuParts,strap,0x583b2c) // riveted copper overlap strap
  for(let r=0;r<16;r++){
   const a=r*PI*2/16
   const rv=new T.SphereGeometry(.022,5,5)
   rv.translate(sin(a)*(sr+.032),sy+.042,cos(a)*(sr+.032))
   addPart(bellIronParts,rv,0x3a322d)
  }
 }
 // Heavy cast-iron ballast skirt ring + verdigris crown valve + lifting shackle bail.
 const skirtRing=new T.TorusGeometry(.93,.10,8,24);skirtRing.rotateX(PI/2);skirtRing.translate(0,.08,0)
 addPart(bellIronParts,skirtRing,0x2a2d32)
 addCyl(bellVerdParts,.26,.30,.12,14,0,1.94,0,0x39584d) // green patina crown collar
 const bail=new T.TorusGeometry(.18,.04,8,14,PI);bail.translate(0,2.04,0)
 addPart(bellIronParts,beamGeo([0,1.22,0],[0,1.94,0],.014,.014,6),0x3a322d)
 addPart(bellIronParts,bail,0x33363b)

 // 4 open bolted brass viewing window frames with green verdigris seats & protective iron cross-bars!
 for(let i=0;i<4;i++){
  const a=i*PI/2
  const px2=sin(a)*.82,pz2=cos(a)*.82
  const tx=cos(a)*.30,tz=-sin(a)*.30
  // Green patina framing collar + tarnished brass bolted frame
  const seat=new T.TorusGeometry(.28,.024,8,18);seat.rotateY(a);seat.translate(sin(a)*.80,.94,cos(a)*.80)
  addPart(bellVerdParts,seat,0x3a594e)
  const bezel=new T.TorusGeometry(.27,.040,8,20);bezel.rotateY(a);bezel.translate(px2,.94,pz2)
  addPart(bellCuParts,bezel,0x947942)
  // Thin protective wrought-iron cross-bars across the exterior glass (thin enough to look cleanly past!)
  addPart(bellIronParts,beamGeo([px2-tx*.86,.94,pz2-tz*.86],[px2+tx*.86,.94,pz2+tz*.86],.012,.012,5),0x2a2d32)
  addPart(bellIronParts,beamGeo([px2,.68,pz2],[px2,1.20,pz2],.012,.012,5),0x2a2d32)
 }

 const cuMat=new T.MeshStandardMaterial({vertexColors:true,roughness:.64,metalness:.54,side:T.DoubleSide})
 const verdMat=new T.MeshStandardMaterial({vertexColors:true,roughness:.84,metalness:.18})
 const bellCuGeo=mergeParts(bellCuParts),bellVerdGeo=mergeParts(bellVerdParts),bellIronGeo=mergeParts(bellIronParts)
 disposables.push(cuMat,verdMat,bellCuGeo,bellVerdGeo,bellIronGeo)
 const bCuM=new T.Mesh(bellCuGeo,cuMat);bCuM.castShadow=true
 divingBell.add(bCuM,new T.Mesh(bellVerdGeo,verdMat),new T.Mesh(bellIronGeo,metalMat))

 // Clear thick greenish-tinted observation glass band around the open window bays (truly see-through both ways!)
 const portPaneGeo=new T.CylinderGeometry(.795,.795,.56,24,1,true)
 portPaneGeo.translate(0,.94,0)
 const portPaneMat=new T.MeshBasicMaterial({
  color:0x9ac7be,transparent:true,opacity:.14,depthWrite:false,side:T.DoubleSide
 })
 disposables.push(portPaneGeo,portPaneMat)
 divingBell.add(new T.Mesh(portPaneGeo,portPaneMat))
 // Real hanging interior brass ship's lantern (offset slightly to starboard-forward so it glows warmly from outside without blocking the diver's centre sightline!)
 const bellLamp=addLanternGlass(divingBell,0,1.24,.08,.75)
 const lCap=new T.Mesh(new T.ConeGeometry(.11,.08,10),metalMat);lCap.position.set(0,1.35,.08)
 const lBase=new T.Mesh(new T.CylinderGeometry(.09,.11,.05,10),metalMat);lBase.position.set(0,1.13,.08)
 disposables.push(lCap.geometry,lBase.geometry);divingBell.add(lCap,lBase)
 // Forward underwater searchlight clear of the glass cylinder, illuminating the sunken paddle-tug, copper ingots & sturgeon!
 const bellLight=new T.PointLight(0xffcb78,0,36,1.2)
 bellLight.position.set(0,.62,2.25)
 divingBell.add(bellLight)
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

 // Lively rising silver air bubbles breaking around the diving bell & underwater column!
 const bubGeo=new T.SphereGeometry(.042,7,7)
 const bubMat=new T.MeshStandardMaterial({
  color:0xf2fbff,emissive:0xa6dff5,emissiveIntensity:.32,
  roughness:.18,metalness:.04,transparent:true,opacity:.62,depthWrite:false
 })
 disposables.push(bubGeo,bubMat)
 const bubbles=Array.from({length:48},(_,i)=>({
  m:(()=>{const m=new T.Mesh(bubGeo,bubMat);m.visible=false;host.add(m);return m})(),
  ph:(i*.29)%1,ang:i*2.399,rad:.72+(i%9)*.10,sz:.42+(i%5)*.18,pop:(i%3===0)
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

  // Derrick diver-down flag snaps downwind!
  flagGroup.rotation.y=atan2(-wz,wx)+.16*sin(t*3.3)

  // Channel bell-buoy rocks independently on the swell + extra toll heave!
  const bAt=state?.state?.[s.id+'.ring-buoy.at']??-999
  const bAge=wTime-bAt
  const toll=bAge>=0&&bAge<10?Math.exp(-bAge*.24):0
  buoyGroup.position.y=-.45-fp.y*.5+.12*sin(t*1.3)+.06*toll*sin(bAge*3.4)
  buoyGroup.rotation.z=(.085+.15*toll)*sin(t*1.2+.3)-fp.roll*.6
  buoyGroup.rotation.x=(.055+.08*toll)*cos(t*.95)-fp.pitch*.6
  buoyGlass.mat.emissiveIntensity=.45+2.5*night

  // Playable 3-minute copper diving bell descent + interior lamp + underwater searchlight + bubbles!
  const dp=divePos(state?.state?.[s.id+'.dive'],wTime)
  const bellY=dp.bellY
  divingBell.position.set(dx,bellY,tipZ)
  divingBell.rotation.z=.022*sin(t*1.3)*(1-min(1,dp.drop*.2))
  if(dp.active)flywheels.rotation.x=dp.flywheel
  const lampPow=dp.active?2.2:.55+1.1*night
  bellLamp.mat.emissiveIntensity=lampPow
  bellLight.intensity=dp.active&&bellY<-.5?54:0
  // Turn on the bell's real underwater searchlight as it descends into the dark depths!
  

  const topY=tipY-.46,botY=bellY+2.06,len=max(.2,topY-botY)
  bellCable.position.set(dx,(topY+botY)*.5,tipZ)
  bellCable.scale.set(1,len,1)

  const bubOn=dp.active&&bellY<.25
  for(const b of bubbles){
   b.m.visible=bubOn
   if(!bubOn)continue
   const u=((t*(dp.paired?1.35:1.0)+b.ph)%1)
   const deepSpan=bellY<-1.8
   const y=deepSpan?(bellY+.2+u*min(5.2,-.42-bellY)):(b.pop?(-.44+sin(u*PI)*.24):(-.47+u*.16))
   const r=b.rad*(.82+.48*u)
   b.m.position.set(dx+cos(b.ang+t*1.7)*r,y,tipZ+sin(b.ang+t*1.7)*r)
   const sc=b.sz*(1-.38*u)
   b.m.scale.set(sc,sc*(b.pop?1:.62),sc)
  }

  // Ancient Lake Nipissing sturgeon gliding calmly past the sunken paddle-tug!
  for(const st of sturgeons){
   const a=st.ph+t*st.spd
   const sx=fx0+cos(a)*st.r,sz=fz0+2.8+sin(a)*st.r*.75
   st.g.position.set(sx,st.y+.25*sin(t*.8+st.ph),sz)
   st.g.rotation.y=atan2(-sin(a)*st.spd,cos(a)*st.spd*.75)
   st.tail.rotation.y=.24*sin(t*3.2+st.ph)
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
 }
}

registerProp('wanigan-raft',buildWanigan)
registerProp('survey-barge',buildSurveyBarge)
