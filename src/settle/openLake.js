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

const {PI,sin,cos,min,max,abs,hypot}=Math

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

// Vertical cylinder whose bottom sits at yBot.
function addCyl(parts,rTop,rBot,h,segs,cx,yBot,cz,col,shadeFn){
 const g=new T.CylinderGeometry(rTop,rBot,h,segs)
 g.translate(cx,yBot+h*.5,cz)
 addPart(parts,g,col,shadeFn)
}

// Rotated/horizontal cylinder centered accurately at (cx, cy, cz).
function addHorizCyl(parts,rTop,rBot,len,segs,cx,cy,cz,col,shadeFn,rx=0,ry=0,rz=0){
 const g=new T.CylinderGeometry(rTop,rBot,len,segs)
 if(rx)g.rotateX(rx)
 if(ry)g.rotateY(ry)
 if(rz)g.rotateZ(rz)
 g.translate(cx,cy,cz)
 addPart(parts,g,col,shadeFn)
}

// Wet waterline darkening: timber and painted hull soak dark near y = -0.45 (waterline).
const wetShade=(yWater=-.45)=>(_x,y)=>{
 const h=y-yWater
 if(h<=0)return .56
 if(h<.32)return .56+.44*(h/.32)
 return 1
}

// Build a planked timber deck & submerged cribbing raft section (top surface at y=0).
function buildTimberCrib(wParts,mParts,{x,z,w,d,depth=1.12,seed=1,kerbs=[1,1,1,1]}){
 const R=makeRng(seed),wet=wetShade(-.45)
 const cribCol=[0x6d5239,0x614832,0x775b40,0x58422d]
 // Solid dark buoyancy core beneath the planks so water never pokes through seams.
 addBox(wParts,w-.35,depth-.08,d-.35,x,-depth,z,0x433223,wet)
 // Cross-laid heavy peeled cedar/pine perimeter crib logs descending into the water.
 const tiers=3
 for(let t=0;t<tiers;t++){
  const ty=-depth+.16+t*.34,r=.175
  // North & south face logs
  for(const sz of [-1,1]){
   const lz=z+sz*(d/2-.16)
   const g=beamGeo([x-w/2+.06,ty,lz],[x+w/2-.06,ty,lz],r,r,8,{uvScale:.45})
   addPart(wParts,g,cribCol[(t+1)%4],wet)
  }
  // East & west face logs
  for(const sx of [-1,1]){
   const lx=x+sx*(w/2-.16)
   const g=beamGeo([lx,ty+.09,z-d/2+.06],[lx,ty+.09,z+d/2-.06],r,r,8,{uvScale:.45})
   addPart(wParts,g,cribCol[(t+2)%4],wet)
  }
 }
 // Individual bevelled deck planks running across X, slight per-plank colour variation.
 const plankW=.42,nPlanks=Math.max(4,Math.round(d/plankW)),step=d/nPlanks
 const deckTones=[0x9b7f5e,0x8f7455,0xa68967,0x856c50,0x93795a]
 for(let i=0;i<nPlanks;i++){
  const pz=z-d/2+(i+.5)*step
  const tone=deckTones[(i+Math.floor(R()*3))%deckTones.length]
  addBox(wParts,w-.08,.075,step-.025,x,-.072,pz,tone)
 }
 // Heavy chamfered oak edge kerbs on specified sides [N(-z), S(+z), W(-x), E(+x)].
 if(kerbs[0])addBox(wParts,w,.14,.22,x,-.02,z-d/2+.11,0x5e4630)
 if(kerbs[1])addBox(wParts,w,.14,.22,x,-.02,z+d/2-.11,0x5e4630)
 if(kerbs[2])addBox(wParts,.22,.14,d,x-w/2+.11,-.02,z,0x5e4630)
 if(kerbs[3])addBox(wParts,.22,.14,d,x+w/2-.11,-.02,z,0x5e4630)
 // Corner iron drift-straps & heavy forged bolt heads.
 for(const sx of [-1,1])for(const sz of [-1,1]){
  addBox(mParts,.28,.55,.28,x+sx*(w/2-.16),-.52,z+sz*(d/2-.16),0x2d2f33)
 }
}

function addMooringBitt(wParts,mParts,x,z){
 addBox(wParts,.44,.08,.44,x,0,z,0x59422e)
 addCyl(wParts,.12,.14,.62,10,x,.06,z,0x6b5037)
 addHorizCyl(mParts,.035,.035,.52,8,x,.46,z,0x2f3136,null,0,0,PI/2)
 // Coiled hemp hawser around the bitt base.
 for(let i=0;i<3;i++){
  const tor=new T.TorusGeometry(.19+i*.02,.028,7,16)
  tor.rotateX(PI/2)
  tor.translate(x,.11+i*.048,z)
  addPart(wParts,tor,0xb99d70)
 }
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

// ── 1. BOOTH'S FLOATING WANIGAN (`wanigan-raft`) ──
function buildWanigan(kit){
 const {site:s,root}=kit
 const host=new T.Group()
 host.name='Booths Floating Wanigan'
 root.add(host)

 const disposables=[]
 const timberMat=sharedTimberMaterial()
 const metalMat=sharedMetalMaterial()
 const wParts=[],mParts=[]
 const wet=wetShade(-.45)

 // Three joined floating pine timber cribs matching decks in shared/settle/east.js:
 // Main crib (22x19 at 0,-1.5), forward landing slip (13.6x6.4 at 0,11.0), west forge pontoon (6x10.4 at -13.6,2.0).
 buildTimberCrib(wParts,mParts,{x:0,z:-1.5,w:22.0,d:19.0,depth:1.18,seed:101,kerbs:[1,0,0,1]})
 buildTimberCrib(wParts,mParts,{x:0,z:11.0,w:13.6,d:6.4,depth:1.08,seed:202,kerbs:[0,0,0,0]})
 buildTimberCrib(wParts,mParts,{x:-13.6,z:2.0,w:6.0,d:10.4,depth:1.08,seed:303,kerbs:[1,1,1,0]})

 // Compact forged-iron hinge-straps & drift-bolts seated flush across the crib seams.
 for(const cx of [-4.2,0,4.2]){
  addBox(mParts,.14,.028,.46,cx,.002,7.9,0x2c2e32)
  for(const dz of [-.16,.16])addCyl(mParts,.028,.028,.024,6,cx,.024,7.9+dz,0x3c4047)
 }
 for(const cz of [-1.2,2.2,5.6]){
  addBox(mParts,.46,.028,.14,-10.8,.002,cz,0x2c2e32)
  for(const dx of [-.16,.16])addCyl(mParts,.028,.028,.024,6,-10.8+dx,.024,cz,0x3c4047)
 }

 // Mooring bitts along the landing apron & west forge pontoon.
 for(const [bx,bz] of [[-6.1,13.6],[6.1,13.6],[-6.1,8.6],[6.1,8.6],[-10.2,7.1],[10.2,7.1],[-16.0,6.5],[-16.0,-2.4]]){
  addMooringBitt(wParts,mParts,bx,bz)
 }

 // Low timber tie-rail / safety fender behind the cookhouse & bunkhouse.
 for(let i=-4;i<=4;i++){
  const px=i*2.4
  addBox(wParts,.14,.86,.14,px,0,-10.7,0x674e36)
 }
 addBox(wParts,20.2,.1,.14,0,.78,-10.7,0x785c40)

 // ── Tall 8.4 m Wanigan Mast, Yardarm & Storm-Lantern Rig (x:0.2, z:5.4) ──
 const mx=.2,mz=5.4
 addCyl(wParts,.095,.18,8.4,12,mx,0,mz,0x916e47)
 addBox(wParts,.85,.28,.85,mx,0,mz,0x5a432d)
 // Iron collar bands + cross-tree yardarm squarely seated at y=6.8 m.
 for(const hy of [1.4,4.2,6.74,8.1])addCyl(mParts,.145,.145,.12,10,mx,hy,mz,0x2c2e32)
 addHorizCyl(wParts,.06,.075,3.2,8,mx,6.8,mz,0x856440,null,0,0,PI/2)
 // Guy stays to deck iron ringbolts.
 for(const [sx,sz] of [[-2.6,3.4],[2.6,3.4],[0,8.2]]){
  addPart(mParts,beamGeo([mx,6.75,mz],[sx,.08,sz],.014,.014,6),0x36383c)
  addCyl(mParts,.06,.06,.12,6,sx,0,sz,0x2d2f33)
 }
 // Hanging brass storm-lantern cage suspended cleanly beneath the yardarm!
 addPart(mParts,beamGeo([mx+1.25,6.8,mz],[mx+1.25,6.28,mz],.02,.02,6),0x2d2f33)
 addCyl(mParts,.22,.16,.14,10,mx+1.25,6.16,mz,0x8b6c32)
 addCyl(mParts,.18,.2,.08,10,mx+1.25,5.74,mz,0x8b6c32)
 const mastGlass=addLanternGlass(host,mx+1.25,5.98,mz,1.45)

 // ── Boom-Gate A-Frame Windlass Gantry & Inclined Timber Skid (x:4.8, z:10.4) ──
 const gx=4.8,gz=10.4
 for(const sx of [-1,1]){
  // A-frame heavy peeled cedar legs bolted to deck shoes.
  addPart(wParts,beamGeo([gx+sx*1.55,0,gz-1.05],[gx+sx*1.25,5.3,gz+.25],.14,.11,9,{uvScale:.4}),0x8d6c48)
  addPart(wParts,beamGeo([gx+sx*1.55,0,gz+1.55],[gx+sx*1.25,5.3,gz+.25],.14,.11,9,{uvScale:.4}),0x816240)
  addBox(mParts,.34,.18,.34,gx+sx*1.55,0,gz-1.05,0x2d2f33)
  addBox(mParts,.34,.18,.34,gx+sx*1.55,0,gz+1.55,0x2d2f33)
  // Horizontal brace & iron gusset plate at mid-height.
  addPart(wParts,beamGeo([gx+sx*1.4,2.4,gz-.42],[gx+sx*1.4,2.4,gz+.92],.085,.085,7),0x785c3d)
  addBox(mParts,.08,.48,.48,gx+sx*1.28,5.05,gz+.25,0x2d2f33)
 }
 // Top ridge beam & hanging iron chain block sheave.
 addPart(wParts,beamGeo([gx-1.85,5.3,gz+.25],[gx+1.85,5.3,gz+.25],.15,.15,9,{uvScale:.45}),0x7e5f3f)
 addHorizCyl(mParts,.26,.26,.16,12,gx,4.85,gz+.25,0x33363b,null,0,0,PI/2)
 addPart(mParts,beamGeo([gx,5.28,gz+.25],[gx,4.85,gz+.25],.03,.03,6),0x2d2f33)
 // Inclined timber deadhead skid & oak rollers running down into the open water slip.
 for(const sx of [-.85,.85]){
  addPart(wParts,beamGeo([gx+sx,.24,gz+.9],[gx+sx,-.48,gz+4.4],.13,.13,8,{uvScale:.5}),0x6b5138,wet)
 }
 for(let i=0;i<5;i++){
  const u=i/4,rz=gz+1.2+u*2.8,ry=.22-u*.56
  addHorizCyl(wParts,.09,.09,1.88,10,gx,ry,rz,0x856644,wet,0,0,PI/2)
 }
 // Windlass timber standards holding the spoked drum axle at y=1.18.
 for(const sx of [-1.05,1.05]){
  addBox(wParts,.18,1.38,.26,gx+sx,0,gz-.35,0x644b33)
  addHorizCyl(mParts,.11,.11,.22,8,gx+sx,1.18,gz-.35,0x2e3034,null,0,0,PI/2)
 }

 // ── Forged Iron Dinner Triangle Gallows (unoccluded in yard at x:-1.25, z:2.4) ──
 addBox(wParts,.18,2.55,.18,-1.25,0,2.4,0x6b5138)
 addPart(wParts,beamGeo([-1.25,2.42,2.4],[-.46,2.42,2.4],.075,.075,6),0x75593d)
 addPart(wParts,beamGeo([-1.25,1.72,2.4],[-.72,2.42,2.4],.055,.055,6),0x6b5138)

 // ── Open-Air Deck Forge on West Pontoon (x:-13.2, z:2.4) ──
 const fx=-13.2,fz=2.4
 // 4 timber awning posts + corrugated tin sloped weather canopy.
 for(const [px,pz,h] of [[-1.7,-2.0,3.1],[1.7,-2.0,2.75],[-1.7,2.0,3.1],[1.7,2.0,2.75]]){
  addBox(wParts,.16,h,.16,fx+px,0,fz+pz,0x654c35)
 }
 addPart(wParts,beamGeo([fx-1.7,3.06,fz-2.0],[fx-1.7,3.06,fz+2.0],.085,.085,6),0x74583c)
 addPart(wParts,beamGeo([fx+1.7,2.72,fz-2.0],[fx+1.7,2.72,fz+2.0],.085,.085,6),0x74583c)
 for(let i=-4;i<=4;i++){
  const rz=fz+i*.52
  const roof=new T.BoxGeometry(3.85,.05,.46)
  roof.rotateZ(-.098)
  roof.translate(fx,2.96,rz)
  addPart(mParts,roof,i%2?0x7d888e:0x707b82)
 }
 // Brick & wet-clay insulated hearth box (keeps the pine raft fire-safe!).
 addBox(wParts,1.85,.14,1.35,fx-.4,0,fz-.6,0x5a4c42) // stone/clay safety slab
 addBox(wParts,1.62,.76,1.15,fx-.4,.14,fz-.6,0x8f4739) // brick firebox
 addBox(wParts,1.72,.10,1.25,fx-.4,.88,fz-.6,0x6c655e) // slate lip
 // Iron chimney hood over the forge hearth.
 addCyl(mParts,.22,.62,.95,8,fx-.4,1.65,fz-.6,0x333539)
 addCyl(mParts,.21,.22,1.65,8,fx-.4,2.58,fz-.6,0x2d2f33)
 // Cast-iron blacksmith anvil on hooped oak stump (x:fx+0.85, z:fz+0.55).
 addCyl(wParts,.34,.38,.66,12,fx+.85,0,fz+.55,0x614833)
 addCyl(mParts,.36,.36,.06,12,fx+.85,.54,fz+.55,0x2d2f33)
 addBox(mParts,.44,.14,.28,fx+.85,.66,fz+.55,0x2b2d32)
 addBox(mParts,.26,.16,.18,fx+.85,.79,fz+.55,0x2b2d32)
 addBox(mParts,.68,.16,.24,fx+.85,.94,fz+.55,0x3b3e44)
 addHorizCyl(mParts,.02,.09,.38,8,fx+1.34,1.02,fz+.55,0x45484f,null,0,0,-PI/2) // tapered anvil horn flush with face
 // Oak stave quench barrel beside the anvil.
 addCyl(wParts,.33,.30,.78,12,fx+.95,0,fz-.85,0x694e34)
 for(const hy of [.14,.62])addCyl(mParts,.34,.34,.045,12,fx+.95,hy,fz-.85,0x2c2e32)
 // Forge awning lamp
 const forgeGlass=addLanternGlass(host,fx+1.3,2.52,fz+1.5,.9)

 // Assemble static merged meshes
 const woodGeo=mergeParts(wParts)
 const metalGeo=mergeParts(mParts)
 disposables.push(woodGeo,metalGeo)
 const woodMesh=new T.Mesh(woodGeo,timberMat)
 woodMesh.castShadow=true;woodMesh.receiveShadow=true
 const metalMesh=new T.Mesh(metalGeo,metalMat)
 metalMesh.castShadow=true;metalMesh.receiveShadow=true
 host.add(woodMesh,metalMesh)

 // ── Animated Sub-Assemblies (Pure WebGPU Meshes) ──
 // A. Encircling White-Pine Log Boom Ring & Corralled Sawlogs (bobbing gently on the lake swell!)
 const boomGroup=new T.Group()
 boomGroup.name='Wanigan Log Boom'
 const bwParts=[],bmParts=[]
 const boomR=makeRng(777)
 // Horseshoe ring of 22 chained white-pine boom-sticks surrounding north/west/east perimeter.
 const ringPts=[]
 const N_BOOM=22
 for(let i=0;i<=N_BOOM;i++){
  const ang=-PI*.72+(i/N_BOOM)*(PI*1.44) // wraps around -Z (back), -X (west), +X (east), leaving +Z slip open!
  const rx=21.5+1.4*sin(i*1.3),rz=18.2+1.2*cos(i*1.7)
  ringPts.push([sin(ang)*rx,-1.5-cos(ang)*rz])
 }
 for(let i=0;i<ringPts.length-1;i++){
  const [x0,z0]=ringPts[i],[x1,z1]=ringPts[i+1]
  const dx=x1-x0,dz=z1-z0,L=hypot(dx,dz)
  const ux=dx/L,uz=dz/L
  const logG=beamGeo([x0+ux*.28,-.42,z0+uz*.28],[x1-ux*.28,-.42,z1-uz*.28],.25,.22,9,{uvScale:.4})
  addPart(bwParts,logG,i%2?0x8e6b43:0x7e5e3a,wet)
  // Forged iron toggle-chain linking adjacent boom-sticks.
  addPart(bmParts,beamGeo([x1-ux*.32,-.36,z1-uz*.32],[x1+ux*.32,-.36,z1+uz*.32],.042,.042,6),0x2d2f33)
 }
 // 14 cut white-pine sawlogs corralled neatly inside the northern pocket behind the cookhouse.
 for(let i=0;i<14;i++){
  const lx=-9.5+(i%7)*3.1+(boomR()-.5)*.9
  const lz=-14.2-Math.floor(i/7)*2.2+(boomR()-.5)*.65
  const ang=(boomR()-.5)*.55,len=2.8+boomR()*1.2,rad=.19+boomR()*.06
  const p0=[lx-cos(ang)*len/2,-.44,lz-sin(ang)*len/2]
  const p1=[lx+cos(ang)*len/2,-.44,lz+sin(ang)*len/2]
  addPart(bwParts,beamGeo(p0,p1,rad,rad*.92,8,{uvScale:.5}),i%3?0x99764d:0x826341,wet)
 }
 const bWoodGeo=mergeParts(bwParts),bMetalGeo=mergeParts(bmParts)
 disposables.push(bWoodGeo,bMetalGeo)
 const bWoodMesh=new T.Mesh(bWoodGeo,timberMat)
 bWoodMesh.receiveShadow=true
 const bMetalMesh=new T.Mesh(bMetalGeo,metalMat)
 boomGroup.add(bWoodMesh,bMetalMesh)
 host.add(boomGroup)

 // B. Animated Boom-Gate Windlass Drum & Waterlogged Pine Deadhead Log
 const windlassDrum=new T.Group()
 windlassDrum.position.set(gx,1.18,gz-.35)
 const dwParts=[],dmParts=[]
 addHorizCyl(dwParts,.22,.22,1.88,12,0,0,0,0x7e5e3d,null,0,0,PI/2)
 // Coiled hemp tow-rope wrapped on drum.
 for(let i=-5;i<=5;i++){
  const t=new T.TorusGeometry(.245,.028,7,14)
  t.rotateY(PI/2);t.translate(i*.06,0,0)
  addPart(dwParts,t,0xc2a878)
 }
 // Spoked oak hand-wheel & iron ratchet gear on the west end.
 addHorizCyl(dmParts,.34,.34,.06,12,-.82,0,0,0x2e3035,null,0,0,PI/2)
 for(let i=0;i<6;i++){
  const a=i*PI/3
  addPart(dwParts,beamGeo([-.92,0,0],[-.92,sin(a)*.82,cos(a)*.82],.045,.035,7),0x8f6c47)
 }
 const dWoodGeo=mergeParts(dwParts),dMetalGeo=mergeParts(dmParts)
 disposables.push(dWoodGeo,dMetalGeo)
 windlassDrum.add(new T.Mesh(dWoodGeo,timberMat),new T.Mesh(dMetalGeo,metalMat))
 host.add(windlassDrum)

 const deadheadLog=new T.Group()
 const dlParts=[],dlmParts=[]
 // Massive dark waterlogged white-pine deadhead butt with iron rafting dogs & chain bridle!
 addPart(dlParts,beamGeo([0,0,-2.5],[0,0,2.5],.36,.30,12,{uvScale:.4}),0x4f3b28,wet)
 addPart(dlParts,beamGeo([.18,.08,-1.2],[.44,.32,-1.9],.08,.04,7),0x453322) // broken knot stub
 addPart(dlmParts,beamGeo([-.34,.22,-1.8],[.34,.22,-1.8],.04,.04,6),0x2b2d31) // rafting iron dog
 addCyl(dlmParts,.1,.1,.08,8,0,.22,-1.8,0x33363b)
 const dlW=mergeParts(dlParts),dlM=mergeParts(dlmParts)
 disposables.push(dlW,dlM)
 const dlWM=new T.Mesh(dlW,timberMat);dlWM.castShadow=true;dlWM.receiveShadow=true
 deadheadLog.add(dlWM,new T.Mesh(dlM,metalMat))
 deadheadLog.position.set(gx,-.34,gz+3.95)
 host.add(deadheadLog)

 // C. Animated Forged Iron Dinner Triangle (x:-0.58, z:2.4)
 const triangleGroup=new T.Group()
 triangleGroup.position.set(-.58,2.38,2.4)
 const triParts=[]
 addPart(triParts,beamGeo([0,0,0],[0,-.28,0],.012,.012,6),0x2e3034)
 addPart(triParts,beamGeo([0,-.28,0],[-.24,-.72,0],.022,.022,7),0x363a40)
 addPart(triParts,beamGeo([0,-.28,0],[.24,-.72,0],.022,.022,7),0x363a40)
 addPart(triParts,beamGeo([-.24,-.72,0],[.18,-.72,0],.022,.022,7),0x363a40)
 const triGeo=mergeParts(triParts);disposables.push(triGeo)
 triangleGroup.add(new T.Mesh(triGeo,metalMat))
 host.add(triangleGroup)

 // D. Animated Forge Ember Glow, Leather Bellows Leaf, Rising Spark Motes & Gentle Chimney Smoke
 const emberMat=new T.MeshStandardMaterial({
  color:0x4a1608,emissive:0xff5a14,emissiveIntensity:1.1,roughness:.75
 })
 const emberBed=new T.Mesh(new T.CylinderGeometry(.42,.48,.14,12),emberMat)
 emberBed.position.set(fx-.4,.96,fz-.6)
 host.add(emberBed)
 disposables.push(emberBed.geometry,emberMat)

 const bellowsLeaf=new T.Group()
 bellowsLeaf.position.set(fx-.4,1.08,fz+.42)
 const bfParts=[]
 addBox(bfParts,.72,.08,.96,0,0,.48,0x6a492e)
 addBox(bfParts,.62,.16,.84,0,-.14,.44,0x3c2c22)
 const bfGeo=mergeParts(bfParts);disposables.push(bfGeo)
 bellowsLeaf.add(new T.Mesh(bfGeo,timberMat))
 host.add(bellowsLeaf)

 const sparkMat=new T.MeshStandardMaterial({color:0xffe49a,emissive:0xff9822,emissiveIntensity:2.6,roughness:.2})
 const sparkGeo=new T.SphereGeometry(.032,5,5)
 disposables.push(sparkGeo,sparkMat)
 const sparks=Array.from({length:10},(_,i)=>{
  const m=new T.Mesh(sparkGeo,sparkMat)
  m.visible=false
  host.add(m)
  return {m,ph:i*.63}
 })

 // Gentle woodsmoke puffs curling up from the forge iron stack (seen from open water!)
 const smokeGeo=new T.IcosahedronGeometry(.32,1)
 const smokeMat=new T.MeshStandardMaterial({
  color:0xd8dce0,roughness:1,metalness:0,transparent:true,opacity:.34,depthWrite:false
 })
 disposables.push(smokeGeo,smokeMat)
 const smokePuffs=Array.from({length:7},(_,i)=>{
  const m=new T.Mesh(smokeGeo,smokeMat)
  host.add(m)
  return {m,ph:i/7}
 })

 // E. Gently Flapping Red-and-Cream Wanigan Pennant on the Masthead
 const flagGeo=new T.PlaneGeometry(2.1,.72,6,1)
 flagGeo.translate(1.05,0,0)
 const flagMat=new T.MeshStandardMaterial({color:0xa8362a,roughness:.85,side:T.DoubleSide})
 const pennant=new T.Mesh(flagGeo,flagMat)
 pennant.position.set(mx,7.95,mz)
 host.add(pennant)
 disposables.push(flagGeo,flagMat)

 // Register dusk/night lights on kit.lights (managed cleanly by src/sites.js!)
 if(kit.lights){
  kit.lights.push(
   {x:mx+1.25,y:5.98,z:mz,r:24,color:0xffb055,on:g=>1-(g.day??1)*.85},
   {x:fx-.4,y:1.55,z:fz-.6,r:14,color:0xff7b29,on:()=>.85}
  )
 }

 const prevTurn=kit.turn
 kit.turn=env=>{
  prevTurn?.(env)
  const {t,g,state,night}=env
  const wTime=g?.w?.time??t
  // Gentle swell bob on the log boom ring.
  boomGroup.position.y=.045*sin(t*1.15)
  boomGroup.rotation.z=.006*sin(t*.85+.4)
  // Flapping masthead pennant.
  pennant.rotation.y=.22+.18*sin(t*2.4)
  // Warm lantern glow strength scales up at dusk/night.
  const lampOn=.35+1.85*night
  mastGlass.mat.emissiveIntensity=lampOn
  forgeGlass.mat.emissiveIntensity=.45+1.35*night

  // Boom-gate windlass & waterlogged pine deadhead riding squarely on the oak rollers!
  const wState=state?.state?.[s.id+'.windlass']
  const wLive=!!wState&&wState.until>wTime
  const wAge=wLive?max(0,wTime-wState.at):0
  const heave=wLive?min(1,wAge/5.5)*(wState.paired?1:.55):0
  if(wLive){
   windlassDrum.rotation.x=wAge*(wState.paired?2.2:1.35)
  }
  deadheadLog.position.set(gx,-.34+heave*.90+.035*(1-heave)*sin(t*1.6),gz+3.95-heave*2.50)
  deadheadLog.rotation.x=-.20*heave+.025*(1-heave)*cos(t*1.3)

  // Iron dinner triangle swing on ring.
  const triAt=state?.state?.[s.id+'.ring-triangle.at']??-999
  const triAge=wTime-triAt
  triangleGroup.rotation.z=triAge>=0&&triAge<8?.38*sin(triAge*8.5)*Math.exp(-triAge*.42):.02*sin(t*1.2)

  // Deck forge bellows, rising embers/sparks & soft stack smoke.
  const fAt=state?.state?.[s.id+'.pump-forge.at']??-999
  const fAge=wTime-fAt
  const hot=fAge>=0&&fAge<14?Math.exp(-fAge*.16):0
  bellowsLeaf.rotation.x=hot?-.24*abs(sin(fAge*4.8)):0
  emberMat.emissiveIntensity=1.0+2.4*hot+.25*sin(t*5.1)
  for(const sp of sparks){
   sp.m.visible=hot>.08
   if(!sp.m.visible)continue
   const u=((t*1.3+sp.ph)%1)
   sp.m.position.set(fx-.4+.24*sin(t*3+sp.ph*4),1.05+u*1.75,fz-.6+.22*cos(t*2.6+sp.ph*3))
   const sc=(1-u)*(.7+.7*hot)
   sp.m.scale.set(sc,sc,sc)
  }
  for(const sm of smokePuffs){
   const u=((t*.16+sm.ph)%1)
   sm.m.position.set(fx-.4+u*1.6+.28*sin(t*.9+sm.ph*6),4.35+u*3.6,fz-.6-u*.8+.2*cos(t*.8+sm.ph*5))
   const sc=(.55+u*1.9)*(1+.35*hot)
   sm.m.scale.set(sc,sc*.78,sc)
  }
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
 const {site:s,root}=kit
 const host=new T.Group()
 host.name='Manitou Shoal Survey Tender'
 root.add(host)

 const disposables=[]
 const timberMat=sharedTimberMaterial()
 const paintMat=sharedPaintedWoodMaterial()
 const metalMat=sharedMetalMaterial()
 const wParts=[],pParts=[],mParts=[]
 const wet=wetShade(-.45)

 // ── Heavy Red-Oxide & Tarred-Oak Barge Scow Hull (12.6 x 24.0 m) ──
 // Submerged dark hull core + raked red-oxide marine sides ending cleanly UNDER the oak deck planks!
 addBox(pParts,12.2,.92,23.2,0,-1.18,0,0x352a24,wet)
 // Red-oxide hull box top at y = -0.075 m so all 52 weathered oak planks sit crisply ON TOP at y = 0!
 addBox(pParts,12.6,.525,24.0,0,-.60,0,0x7d3227,wet)
 // Cream waterline boot-top stripe along the hull perimeter.
 addBox(pParts,12.68,.11,24.08,0,-.36,0,0xdcd1b8)
 // Heavy rubbed white-oak fender strakes along port & starboard.
 for(const sx of [-1,1]){
  for(const fy of [-.16,.02]){
   addBox(wParts,.18,.11,23.6,sx*6.34,fy,0,0x6e5339)
  }
 }
 // Individual weathered oak deck planks spanning the entire working scow deck (y = -0.072..+0.003).
 const plankCount=52,step=23.6/plankCount
 const deckCols=[0x997f60,0x8d7456,0xa48968,0x836b50]
 for(let i=0;i<plankCount;i++){
  const pz=-11.8+(i+.5)*step
  addBox(wParts,12.16,.075,step-.022,0,-.072,pz,deckCols[i%4])
 }
 // Low painted marine bulwark coamings along port, stern & bow corners (leaving starboard pontoon opening clear!).
 addBox(pParts,.22,.34,23.8,-6.18,-.06,0,0x6c2b22)
 addBox(pParts,12.5,.34,.22,0,-.06,-11.88,0x6c2b22)
 addBox(pParts,.22,.34,7.6,6.18,-.06,-8.1,0x6c2b22)
 addBox(pParts,.22,.34,3.8,6.18,-.06,10.0,0x6c2b22)
 addBox(pParts,3.4,.34,.22,-4.5,-.06,11.88,0x6c2b22)
 addBox(pParts,2.8,.34,.22,4.8,-.06,11.88,0x6c2b22)

 // Connected starboard boarding pontoon (x:7.5, z:2.0, w:3.2, d:11.4) where skiffs tie up cleanly.
 buildTimberCrib(wParts,mParts,{x:7.5,z:2.0,w:3.2,d:11.4,depth:.95,seed:505,kerbs:[1,1,0,0]})
 for(const [bx,bz] of [[8.8,7.1],[8.8,-3.1],[8.8,2.0],[-5.6,11.2],[5.6,11.2],[-5.6,-11.2],[5.6,-11.2]]){
  addMooringBitt(wParts,mParts,bx,bz)
 }
 // Heavy anchor chain dipping off the port bow into the deep channel.
 addPart(mParts,beamGeo([-5.1,.16,11.5],[-5.7,-1.6,12.9],.055,.055,6),0x2d2f33)
 addCyl(mParts,.28,.34,.42,10,-5.0,.04,10.8,0x33363b)

 // ── Towering 7.4 m Oak A-Frame Diving-Bell Derrick (x:1.2, z:8.6 -> overhanging bow at z:13.0) ──
 const dx=1.2,dz=8.6,tipZ=13.0,tipY=7.2
 for(const sx of [-1,1]){
  // Heavy raked oak shear-legs leaning forward over the clear bow water!
  addPart(wParts,beamGeo([dx+sx*2.1,0,dz],[dx+sx*.38,tipY,tipZ],.17,.13,9,{uvScale:.4}),0x84623f)
  // Rear backstay struts anchoring the A-frame firmly to the mid-deck.
  addPart(wParts,beamGeo([dx+sx*2.1,0,dz-3.8],[dx+sx*.38,tipY,tipZ],.11,.095,8,{uvScale:.4}),0x765838)
  addBox(mParts,.42,.22,.42,dx+sx*2.1,0,dz,0x2d2f33)
  addBox(mParts,.34,.18,.34,dx+sx*2.1,0,dz-3.8,0x2d2f33)
 }
 // Cross-girts & diagonal X-braces between the A-frame legs.
 addPart(wParts,beamGeo([dx-1.45,2.7,dz+1.65],[dx+1.45,2.7,dz+1.65],.11,.11,8),0x785a3a)
 addPart(wParts,beamGeo([dx-.92,5.1,dz+3.1],[dx+.92,5.1,dz+3.1],.10,.10,8),0x785a3a)
 addPart(wParts,beamGeo([dx-1.42,2.7,dz+1.65],[dx+.9,5.1,dz+3.1],.07,.07,6),0x6c5134)
 addPart(wParts,beamGeo([dx+1.42,2.7,dz+1.65],[dx-.9,5.1,dz+3.1],.07,.07,6),0x6c5134)
 // Steel-strapped head crown & double bronze-bushed sheave block at tip!
 addBox(mParts,1.15,.28,.44,dx,tipY-.12,tipZ,0x2c2f34)
 addHorizCyl(mParts,.32,.32,.18,14,dx,tipY-.44,tipZ,0xb69044,null,0,0,PI/2)
 // Geared winch drum seated squarely inside its iron stanchion bearings at y = 0.72 m!
 for(const sx of [-.95,.95])addBox(mParts,.16,1.1,.52,dx+sx,0,dz-.2,0x2f3237)
 addHorizCyl(wParts,.24,.24,1.76,12,dx,.72,dz-.2,0xb69c6c,null,0,0,PI/2)
 addHorizCyl(mParts,.36,.36,.07,14,dx-.78,.72,dz-.2,0x33363b,null,0,0,PI/2)
 // Fall-rope running from winch drum up to the A-frame sheave.
 addPart(wParts,beamGeo([dx,.88,dz-.2],[dx,tipY-.35,tipZ],.032,.032,6),0xc3a876)

 // ── Twin-Flywheel Brass Hand-Crank Diving Air Pump (x:-2.1, z:8.4) ──
 const px=-2.1,pz=8.4
 addBox(wParts,1.18,.88,.86,px,0,pz,0x6e4e33)
 addBox(mParts,1.24,.08,.92,px,.86,pz,0x2e3035)
 // Twin vertical brass compression cylinders + pressure dial gauge.
 for(const cx of [-.24,.24]){
  addCyl(mParts,.12,.12,.68,12,px+cx,.92,pz,0xc79e4a)
  addCyl(mParts,.15,.15,.08,12,px+cx,1.56,pz,0x9e7a34)
 }
 addHorizCyl(mParts,.11,.11,.05,12,px,1.46,pz+.42,0xe6d4a8,null,PI/2,0,0)
 // Curved canvas air hose snaking across deck toward the bow diving-well.
 const hosePts=[
  new T.Vector3(px+.45,.42,pz+.35),new T.Vector3(px+1.2,.09,pz+1.6),
  new T.Vector3(dx-.5,.09,dz+2.8),new T.Vector3(dx-.18,.18,tipZ-.8)
 ]
 const hoseGeo=new T.TubeGeometry(new T.CatmullRomCurve3(hosePts),18,.045,8,false)
 addPart(wParts,hoseGeo,0x524c40)

 // ── Bow Brass Sounding-Lead Reel (x:-4.2, z:10.8) ──
 addBox(mParts,.16,.98,.16,-4.2,0,10.8,0x2d2f33)
 addHorizCyl(mParts,.28,.28,.24,12,-4.2,.96,10.8,0xc49c48,null,0,0,PI/2)
 addPart(wParts,beamGeo([-4.2,.96,10.8],[-4.2,-1.1,12.1],.014,.014,6),0xc7b084)
 addCyl(mParts,.06,.09,.28,10,-4.2,-1.25,12.1,0xc9a04b)

 // ── THE SURPRISE OFF THE BOW: Awash Shield Granite Shoal Ledge & Canted Steamboat Boiler ──
 // The dark wet granite shoal breaks the waterline at y=-0.45 m and plunges down to y=-2.6 m;
 // the riveted iron boiler, gleaming brass steam-dome, curved oak ribs & brass wheel rest half-awash!
 const reefGroup=new T.Group()
 reefGroup.name='Manitou Granite Shoal & Boiler'
 const rRockParts=[],rMetalParts=[],rWoodParts=[]
 const rRng=makeRng(909)
 // Glaciated dark Shield granite shoal humps rising through the wash (ZERO sand!).
 for(const [rx,ry,rz,sx,sy,sz] of [
  [-3.2,-1.05,17.8,6.8,2.1,5.6],
  [-6.0,-1.35,16.4,4.2,1.8,3.6],
  [-.6,-1.45,18.6,4.0,1.7,3.8],
  [-2.6,-.62,17.0,2.8,1.2,2.4]
 ]){
  const g=new T.DodecahedronGeometry(1,2)
  const pos=g.attributes.position
  for(let i=0;i<pos.count;i++){
   const vx=pos.getX(i),vy=pos.getY(i),vz=pos.getZ(i)
   const n=.88+.20*sin(vx*3.3+vz*2.5+rRng()*.6)
   pos.setXYZ(i,vx*sx*.5*n,vy*sy*.5*(vy>0?.55:1),vz*sz*.5*n)
  }
  g.translate(rx,ry,rz)
  addPart(rRockParts,g,0x555a61,wet)
 }
 // Riveted rust-brown cylindrical iron steam-boiler canted half-awash across the granite shoal!
 const bx=-3.1,by=-.28,bz=17.5
 addHorizCyl(rMetalParts,.62,.62,3.6,18,bx,by,bz,0x6e4230,wet,0,.42,PI/2-.22)
 // Heavy riveted iron boiler bands + gleaming brass steam-dome rising clear of the wash!
 for(const off of [-1.05,0,1.05]){
  addHorizCyl(rMetalParts,.66,.66,.13,18,bx+off*.88,by-off*.20,bz-off*.39,0x3c271f,wet,0,.42,PI/2-.22)
 }
 addCyl(rMetalParts,.28,.31,.46,14,bx-.15,by+.42,bz+.05,0xc89e48,wet) // gleaming brass steam dome
 addCyl(rMetalParts,.33,.33,.07,14,bx-.15,by+.84,bz+.05,0x9e7a34) // flanged dome cap
 // Curved weathered oak steamer hull ribs arching up out of the wash beside the boiler!
 for(let i=0;i<6;i++){
  const rz=16.0+i*.68,hTop=.08+sin(i*.55)*.14
  addPart(rWoodParts,beamGeo([-5.3,-.85,rz],[-4.1,hTop,rz+.15],.09,.075,7),0x6b533d,wet)
  addPart(rWoodParts,beamGeo([-4.1,hTop,rz+.15],[-2.8,-.68,rz+.28],.08,.07,7),0x5a4532,wet)
 }
 // Half-submerged spoked brass ship's wheel wedged against the dark wet granite boulder!
 const wx=-.95,wy=-.24,wz=17.1
 const wRim=new T.TorusGeometry(.52,.044,8,20)
 wRim.rotateX(PI/3);wRim.rotateZ(.35);wRim.translate(wx,wy,wz)
 addPart(rMetalParts,wRim,0xd4aa4e,wet)
 for(let i=0;i<6;i++){
  const a=i*PI/3
  addPart(rMetalParts,beamGeo([wx,wy,wz],[wx+cos(a)*.66,wy+sin(a)*.36,wz+sin(a)*.48],.024,.02,6),0xc99f46,wet)
 }
 const rRockGeo=mergeParts(rRockParts),rMetalGeo=mergeParts(rMetalParts),rWoodGeo=mergeParts(rWoodParts)
 disposables.push(rRockGeo,rMetalGeo,rWoodGeo)
 const rRockM=new T.Mesh(rRockGeo,rockMaterial());rRockM.castShadow=true;rRockM.receiveShadow=true
 const rMetalM=new T.Mesh(rMetalGeo,metalMat);rMetalM.castShadow=true;rMetalM.receiveShadow=true
 const rWoodM=new T.Mesh(rWoodGeo,timberMat);rWoodM.castShadow=true;rWoodM.receiveShadow=true
 reefGroup.add(rRockM,rMetalM,rWoodM)
 host.add(reefGroup)

 // Assemble static hull/deck/derrick meshes
 const woodGeo=mergeParts(wParts),paintGeo=mergeParts(pParts),metalGeo=mergeParts(mParts)
 disposables.push(woodGeo,paintGeo,metalGeo)
 const woodMesh=new T.Mesh(woodGeo,timberMat);woodMesh.castShadow=true;woodMesh.receiveShadow=true
 const paintMesh=new T.Mesh(paintGeo,paintMat);paintMesh.castShadow=true;paintMesh.receiveShadow=true
 const metalMesh=new T.Mesh(metalGeo,metalMat);metalMesh.castShadow=true;metalMesh.receiveShadow=true
 host.add(woodMesh,paintMesh,metalMesh)

 // ── Animated Sub-Assemblies ──
 // A. Tall Red-and-White Steel Channel Bell-Buoy moored off the bow-starboard (x:9.8, z:12.6)
 const buoyGroup=new T.Group()
 buoyGroup.position.set(9.8,-.45,12.6)
 const bpParts=[],bmParts=[]
 // Conical red steel float body + white band collar at waterline.
 addCyl(bpParts,1.42,.95,.95,16,0,-.45,0,0xa92e24,wet)
 addCyl(bpParts,1.46,1.42,.36,16,0,.48,0,0xebe4d2)
 addCyl(bpParts,1.08,1.44,.42,16,0,.84,0,0xa92e24)
 // 4-leg tapered steel lattice cage rising to y = 5.65 m (red & white alternating bands!).
 for(let i=0;i<4;i++){
  const a=i*PI/2+PI/4,a2=(i+1)*PI/2+PI/4
  const b0=[cos(a)*.92,1.18,sin(a)*.92],t0=[cos(a)*.36,5.42,sin(a)*.36]
  addPart(bpParts,beamGeo(b0,t0,.065,.052,7),i%2?0xebe4d2:0xb23228)
  for(const frac of [.28,.58,.86]){
   const r=.92+(.36-.92)*frac,hy=1.18+(5.42-1.18)*frac
   addPart(bpParts,beamGeo([cos(a)*r,hy,sin(a)*r],[cos(a2)*r,hy,sin(a2)*r],.042,.042,6),frac>.5?0xebe4d2:0xb23228)
  }
 }
 // Cast-bronze fog bell hanging inside the upper lattice!
 addCastBellParts(bmParts,{cx:0,yRim:3.45,cz:0,radius:.56,height:.72,bronzeHex:0xbd9442,ironHex:0x2d2f33})
 // Top brass lantern gallery & Fresnel hood.
 addCyl(bmParts,.48,.48,.12,12,0,5.42,0,0x2e3136)
 addCyl(bmParts,.36,.42,.20,12,0,6.08,0,0xa6833c)
 const bpGeo=mergeParts(bpParts),bmGeo=mergeParts(bmParts)
 disposables.push(bpGeo,bmGeo)
 const bpM=new T.Mesh(bpGeo,paintMat);bpM.castShadow=true
 const bmM=new T.Mesh(bmGeo,metalMat);bmM.castShadow=true
 buoyGroup.add(bpM,bmM)
 const buoyGlass=addLanternGlass(buoyGroup,0,5.82,0,1.75)
 host.add(buoyGroup)

 // B. Riveted Copper-and-Brass Diving Bell + Dynamic Fall-Cable + Lively Rising Air Bubbles!
 const divingBell=new T.Group()
 divingBell.position.set(dx,1.55,tipZ)
 const bellMParts=[]
 // LatheGeometry domed copper-brass bell shell!
 const bellProf=[
  new T.Vector2(.84,0),new T.Vector2(.86,.16),new T.Vector2(.76,.22),
  new T.Vector2(.72,1.08),new T.Vector2(.64,1.38),new T.Vector2(.46,1.62),
  new T.Vector2(.22,1.76),new T.Vector2(.01,1.80)
 ]
 const bellLathe=new T.LatheGeometry(bellProf,20)
 addPart(bellMParts,bellLathe,0xc48b43)
 // Heavy cast-iron ballast ring around the lower skirt & brass lifting bail at crown.
 addCyl(bellMParts,.88,.88,.22,20,0,-.02,0,0x2f3238)
 const bail=new T.TorusGeometry(.16,.035,8,14,PI)
 bail.translate(0,1.80,0)
 addPart(bellMParts,bail,0x34383e)
 // 4 brass-bezel viewing portholes around the bell waist.
 for(let i=0;i<4;i++){
  const a=i*PI/2+PI/4
  const bezel=new T.TorusGeometry(.16,.032,8,14)
  bezel.rotateY(a);bezel.translate(sin(a)*.74,.86,cos(a)*.74)
  addPart(bellMParts,bezel,0xd4ae58)
 }
 const bellGeo=mergeParts(bellMParts);disposables.push(bellGeo)
 const bellMesh=new T.Mesh(bellGeo,metalMat);bellMesh.castShadow=true
 divingBell.add(bellMesh)
 const bellPortGlass=addLanternGlass(divingBell,0,.86,0,2.8) // inner warm viewing light behind ports
 bellPortGlass.mesh.scale.set(2.15,1.25,2.15)
 host.add(divingBell)

 // Vertical winch fall-cable connecting A-frame sheave down to the diving bell bail.
 const cableGeo=new T.CylinderGeometry(.028,.028,1,6)
 const cableMat=new T.MeshStandardMaterial({color:0xb89d6d,roughness:.9})
 const bellCable=new T.Mesh(cableGeo,cableMat)
 host.add(bellCable)
 disposables.push(cableGeo,cableMat)

 // Twin spinning spoked brass flywheels on the air pump (x:px, z:pz).
 const flywheels=new T.Group()
 flywheels.position.set(px,1.02,pz)
 const fwParts=[]
 for(const sx of [-.66,.66]){
  const rim=new T.TorusGeometry(.44,.045,8,20)
  rim.rotateY(PI/2);rim.translate(sx,0,0)
  addPart(fwParts,rim,0x2f3237)
  for(let i=0;i<6;i++){
   const a=i*PI/3
   addPart(fwParts,beamGeo([sx,0,0],[sx,sin(a)*.42,cos(a)*.42],.022,.022,6),0xc29846)
  }
 }
 const fwGeo=mergeParts(fwParts);disposables.push(fwGeo)
 flywheels.add(new T.Mesh(fwGeo,metalMat))
 host.add(flywheels)

 // Lively cluster of 44 small frothy air-bubbles & surface spray beads popping around the descending bell!
 const bubGeo=new T.SphereGeometry(.042,7,7)
 const bubMat=new T.MeshStandardMaterial({
  color:0xf2fbff,emissive:0xa6dff5,emissiveIntensity:.28,
  roughness:.18,metalness:.04,transparent:true,opacity:.62,depthWrite:false
 })
 disposables.push(bubGeo,bubMat)
 const bubbles=Array.from({length:44},(_,i)=>({
  m:(()=>{const m=new T.Mesh(bubGeo,bubMat);m.visible=false;host.add(m);return m})(),
  ph:(i*0.31)%1,ang:i*2.399,rad:.78+(i%9)*.095,sz:.42+(i%5)*.18,pop:(i%3===0)
 }))

 if(kit.lights){
  kit.lights.push(
   {x:9.8,y:5.5,z:12.6,r:28,color:0xffcf70,on:g=>1-(g.day??1)*.85},
   {x:1.2,y:2.4,z:12.4,r:16,color:0xffb866,on:g=>1-(g.day??1)*.8}
  )
 }

 const prevTurn=kit.turn
 kit.turn=env=>{
  prevTurn?.(env)
  const {t,g,state,night}=env
  const wTime=g?.w?.time??t

  // Channel bell-buoy swell rocking + extra heave when fog-check lanyard is pulled.
  const bAt=state?.state?.[s.id+'.ring-buoy.at']??-999
  const bAge=wTime-bAt
  const toll=bAge>=0&&bAge<10?Math.exp(-bAge*.24):0
  buoyGroup.position.y=-.45+.09*sin(t*1.25)+.06*toll*sin(bAge*3.4)
  buoyGroup.rotation.z=(.065+.14*toll)*sin(t*1.15+.3)
  buoyGroup.rotation.x=(.045+.08*toll)*cos(t*.92)
  buoyGlass.mat.emissiveIntensity=.4+2.2*night

  // Brass diving bell descent + twin-flywheel air pump spin + frothy surface bubble plume!
  const dState=state?.state?.[s.id+'.dive']
  const dLive=!!dState&&dState.until>wTime
  const dAge=dLive?max(0,wTime-dState.at):0
  const maxDrop=dLive?(dState.paired?4.2:2.4):0
  // Smooth lower -> pause on reef -> haul back up before until.
  let drop=0
  if(dLive){
   const total=max(6,(dState.until-dState.at)||20)
   const u=dAge/total
   drop=u<.28?(u/.28)*maxDrop:u<.78?maxDrop:max(0,(1-u)/.22)*maxDrop
   flywheels.rotation.x=dAge*(dState.paired?5.2:3.1)
  }
  const bellY=1.55-drop
  divingBell.position.set(dx,bellY,tipZ)
  divingBell.rotation.z=.025*sin(t*1.3)*(1-min(1,drop*.3))
  bellPortGlass.mat.emissiveIntensity=dLive?1.9:.35+.8*night
  // Stretch cable from sheave (tipY-.44) down to bell crown (bellY+1.82).
  const topY=tipY-.44,botY=bellY+1.82,len=max(.2,topY-botY)
  bellCable.position.set(dx,(topY+botY)*.5,tipZ)
  bellCable.scale.set(1,len,1)

  // Lively frothy silver bubbles breaking right along the waterline around the diving bell!
  const bubOn=dLive&&bellY<.15
  for(const b of bubbles){
   b.m.visible=bubOn
   if(!bubOn)continue
   const u=((t*(dState.paired?1.35:.95)+b.ph)%1)
   const y=b.pop?(-.44+sin(u*PI)*.24):(-.47+u*.16)
   const r=b.rad*(.86+.45*u)
   b.m.position.set(dx+cos(b.ang+t*1.6)*r,y,tipZ+sin(b.ang+t*1.6)*r)
   const sc=b.sz*(1-.45*u)
   b.m.scale.set(sc,sc*(b.pop?1:.55),sc)
  }
 }

 onKitClose(kit,()=>{
  host.removeFromParent()
  for(const d of disposables)d.dispose()
  buoyGlass.mesh.geometry.dispose();buoyGlass.mat.dispose()
  bellPortGlass.mesh.geometry.dispose();bellPortGlass.mat.dispose()
 })
}

// Crisp low-draw horizon silhouettes for distantSettle (visible from 150-750 m across open lake!).
export function distantOpenLake(b,s){
 const id=s.settle?.id
 if(id==='wanigan-village'){
  b.box('oak',0x6c5137,0,-.45,-1.5,22,.5,19)
  b.box('oak',0x6c5137,0,-.45,11.0,13.6,.5,6.4)
  b.box('oak',0x654c35,-13.6,-.45,2.0,6.0,.5,10.4)
  // Tall mast + red pennant + A-frame windlass silhouette
  b.round('oak',0x8a6945,.2,0,5.4,.18,8.4,.11,7)
  b.box('plain',0xa8362a,1.2,7.6,5.4,2.0,.7,.1)
  b.box('oak',0x7e5f3f,4.8,0,10.4,3.4,5.2,.5)
  // Encircling boom ring stand-in
  for(let i=0;i<14;i++){
   const ang=-PI*.7+(i/13)*(PI*1.4)
   b.round('oak',0x7e5e3a,sin(ang)*21.2,-.42,-1.5-cos(ang)*18.0,.35,.32,.35,6)
  }
 }else if(id==='survey-barge'){
  // Red-oxide barge hull + oak working deck + starboard pontoon
  b.box('plain',0x7d3227,0,-.56,0,12.6,.54,24.0)
  b.box('oak',0x8c7356,0,-.02,0,12.2,.06,23.6)
  b.box('oak',0x6e5339,7.5,-.45,2.0,3.2,.5,11.4)
  // Tall A-frame diving derrick + hanging brass diving bell
  b.beam('oak',0x84623f,[-.9,0,8.6],[.8,7.2,13.0],.26,.26)
  b.beam('oak',0x84623f,[3.3,0,8.6],[1.6,7.2,13.0],.26,.26)
  b.round('brass',0xc48b43,1.2,1.6,13.0,.82,1.75,.55,10)
  // Tall red-and-white channel bell-buoy off the bow!
  b.round('plain',0xb23228,9.8,-.5,12.6,1.4,1.2,1.2,10)
  b.round('plain',0xebe4d2,9.8,.7,12.6,.85,2.2,.6,8)
  b.round('plain',0xb23228,9.8,2.9,12.6,.6,2.1,.4,8)
  b.round('lit',0xffd27a,9.8,5.1,12.6,.38,.55,.32,8)
 }
}

registerProp('wanigan-raft',buildWanigan)
registerProp('survey-barge',buildSurveyBarge)
