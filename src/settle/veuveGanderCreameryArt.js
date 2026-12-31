// Bespoke WebGPU colour art for Veuve Pedal-Churn & Gander Creamery
// ("La Beurrerie du Jars de la Veuve") on Highway 64 North (-16242, -15025):
// - Hero Tandem Pedal Butter-Churn ("La Baratte à Deux Pédaliers") at (1.4, -1.8):
//   two facing cherry-red iron tractor-saddles, handlebars, rotating crank pedals,
//   taut sprocket chains, spoked cast-iron flywheel, central brass-hooped oak
//   stave butter-churn drum, popping foam/butter finish props, and hanging brass
//   cowbell on the mounting-block.
// - Live continuous 3-act yard comedy starring Général Patate, a sculpted
//   articulated Toulouse gander (hinged flapping wings, lunging S-neck, opening
//   orange bill, waddling webbed feet, scattering feather bursts) ambushing the
//   galvanized milk-can stand, flipping the brass can-lid & Noëlla's straw hat,
//   hopping onto the churn step to ring the cowbell, and tumbling the cream pail.
// - Enterable "La Beurrerie & Le Coin Sec" (-10.2, -2.4): asymmetric stone-and-board
//   Québec dairy with bell-cast slate-blue standing-seam tin roof, tall fieldstone
//   chimney (graniteMasonry), deep recessed arched Dry-Corner hearth alcove with
//   live glowing parlor woodstove, steaming copper kettle, catalogne-draped cedar
//   settle bench, and wool-sock drying rack.
// - Octagonal fieldstone & whitewashed plaster Spring-House ("La Laiterie de Source",
//   -6.2, 10.6) with conical cedar-shingle roof, copper louvered ventilator turret,
//   spinning tin gander weathervane, and slatted cedar gander coop pen.
// - Sculptural Highway 64 forged-iron churn-and-gander arch (ZERO cream signboards,
//   ZERO fillText, ZERO custom throng.add/makePerson).
import * as T from 'three'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import {VEUVE_CREAMERY_ID,veuveGanderGagState} from '../../shared/settle/veuveGanderCreamery.js'
import {CHURN_X,CHURN_Z,CHURN_SPAN,churnPos} from '../../shared/pair.js'
import {registerBuilding,registerProp} from './registry.js'
import {burning,blaze} from '../flames.js'
import {yardApron,yardMaterial,wheelRut,yardPool} from './yard.js'
import {graniteMasonry} from '../webgpu/stonework.js'
import {isNight} from '../../shared/talk.js'

const {sin,cos,abs,min,max,PI}=Math

const makeRng=seed=>{
 let s=(seed>>>0)||1
 return ()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296}
}

function makeCanvasTex(w,h,draw,repeat=null){
 const c=document.createElement('canvas')
 c.width=w;c.height=h
 const ctx=c.getContext('2d')
 draw(ctx,w,h)
 const tex=new T.CanvasTexture(c)
 tex.colorSpace=T.SRGBColorSpace
 if(repeat){
  tex.wrapS=T.RepeatWrapping
  tex.wrapT=T.RepeatWrapping
  tex.repeat.set(repeat[0],repeat[1])
 }
 tex.anisotropy=4
 tex.needsUpdate=true
 return tex
}

function paintGeo(geo,hex){
 const g=geo.index?geo.toNonIndexed():geo
 const count=g.attributes.position.count
 const col=new T.Color(hex)
 const arr=new Float32Array(count*3)
 for(let i=0;i<count;i++){
  arr[i*3]=col.r;arr[i*3+1]=col.g;arr[i*3+2]=col.b
 }
 g.setAttribute('color',new T.BufferAttribute(arr,3))
 if(!g.attributes.uv)g.setAttribute('uv',new T.BufferAttribute(new Float32Array(count*2),2))
 return g
}

function addPart(list,geo,hex){
 list.push(paintGeo(geo,hex))
}

function scaleBoxUVs(g,w,h,d,tile=2.2){
 const uv=g.attributes.uv,nrm=g.attributes.normal
 if(!uv||!nrm)return
 for(let i=0;i<uv.count;i++){
  const nx=abs(nrm.getX(i)),ny=abs(nrm.getY(i))
  let su=w/tile,sv=h/tile
  if(nx>.5){su=d/tile;sv=h/tile}
  else if(ny>.5){su=w/tile;sv=d/tile}
  uv.setXY(i,uv.getX(i)*su,uv.getY(i)*sv)
 }
}

function mergeList(list){
 if(!list.length)return null
 const m=mergeGeometries(list,false)
 for(const g of list)g.dispose()
 return m
}

function onKitTurn(kit,fn){
 if(kit.onTick){kit.onTick(fn);return}
 const prev=kit.turn
 kit.turn=prev?(env)=>{prev(env);fn(env)}:fn
}

let cachedMats=null
function getMats(){
 if(cachedMats)return cachedMats

 // Warm butter-cream vertical board-and-batten dairy siding
 const boardTex=makeCanvasTex(256,256,(ctx,w,h)=>{
  ctx.fillStyle='#dfd7c5'
  ctx.fillRect(0,0,w,h)
  const rng=makeRng(6101)
  const cols=8,cw=w/cols
  for(let i=0;i<cols;i++){
   const shade=216+Math.floor(rng()*16)
   ctx.fillStyle=`rgb(${shade},${shade-7},${shade-21})`
   ctx.fillRect(i*cw+3,0,cw-6,h)
   // Vertical batten strip
   ctx.fillStyle='rgba(84,74,58,0.22)'
   ctx.fillRect(i*cw,0,4,h)
   ctx.fillStyle='rgba(255,250,238,0.34)'
   ctx.fillRect(i*cw+4,0,2,h)
   for(let j=0;j<10;j++){
    const gy=rng()*h
    ctx.fillStyle='rgba(110,96,76,0.06)'
    ctx.fillRect(i*cw+4,gy,cw-6,2+rng()*3)
   }
  }
 },[1,1])

 // Standing-seam slate-blue tin dairy roof
 const tinTex=makeCanvasTex(256,256,(ctx,w,h)=>{
  ctx.fillStyle='#4a6173'
  ctx.fillRect(0,0,w,h)
  const rng=makeRng(6102)
  const pans=8,pw=w/pans
  for(let i=0;i<pans;i++){
   const v=70+Math.floor(rng()*14)
   ctx.fillStyle=`rgb(${v},${v+20},${v+34})`
   ctx.fillRect(i*pw+3,0,pw-5,h)
   ctx.fillStyle='rgba(24,36,46,0.45)'
   ctx.fillRect(i*pw,0,3,h)
   ctx.fillStyle='rgba(180,206,224,0.26)'
   ctx.fillRect(i*pw+3,0,2,h)
  }
  for(let y=0;y<h;y+=64){
   ctx.fillStyle='rgba(28,40,50,0.18)'
   ctx.fillRect(0,y,w,2)
  }
 },[1,1])

 // Weathered cedar roof shingles for the octagonal spring-house
 const shingleTex=makeCanvasTex(256,256,(ctx,w,h)=>{
  ctx.fillStyle='#635344'
  ctx.fillRect(0,0,w,h)
  const rng=makeRng(6103)
  const rows=10,rh=h/rows
  for(let r=0;r<rows;r++){
   const off=(r%2)*14
   for(let x=-16;x<w+16;x+=28){
    const s=84+Math.floor(rng()*28)
    ctx.fillStyle=`rgb(${s+12},${s-2},${s-14})`
    ctx.fillRect(x+off+1,r*rh+1,26,rh-2)
    ctx.fillStyle='rgba(28,22,16,0.36)'
    ctx.fillRect(x+off,r*rh+rh-2,28,2)
   }
  }
 },[1,1])

 // Hooped oak barrel staves for the butter-churn drum
 const staveTex=makeCanvasTex(256,128,(ctx,w,h)=>{
  ctx.fillStyle='#b8844c'
  ctx.fillRect(0,0,w,h)
  const rng=makeRng(6104)
  const n=16,sw=w/n
  for(let i=0;i<n;i++){
   const v=168+Math.floor(rng()*28)
   ctx.fillStyle=`rgb(${v},${Math.floor(v*.73)},${Math.floor(v*.43)})`
   ctx.fillRect(i*sw+1,0,sw-2,h)
   ctx.fillStyle='rgba(58,36,16,0.34)'
   ctx.fillRect(i*sw,0,2,h)
  }
 },[1,1])

 // Woven red-and-cream Québec catalogne rag-rug stripes for the warm dry-corner bench
 const catalogneTex=makeCanvasTex(128,128,(ctx,w,h)=>{
  const stripes=['#a63429','#e3d7be','#3c5970','#d9a23b','#8f2d24','#dfd4bc','#4d6b52','#e0d5bc']
  const sh=h/stripes.length
  for(let i=0;i<stripes.length;i++){
   ctx.fillStyle=stripes[i]
   ctx.fillRect(0,i*sh,w,sh)
   ctx.fillStyle='rgba(30,22,14,0.14)'
   for(let x=0;x<w;x+=6)ctx.fillRect(x,i*sh+(x%12?1:3),3,sh-4)
  }
 },[2,2])

 // Whitewashed dairy plaster for the upper spring-house band
 const plasterTex=makeCanvasTex(128,128,(ctx,w,h)=>{
  ctx.fillStyle='#e5dfd0'
  ctx.fillRect(0,0,w,h)
  const rng=makeRng(6105)
  for(let i=0;i<180;i++){
   const v=212+Math.floor(rng()*26)
   ctx.fillStyle=`rgba(${v},${v-6},${v-16},0.35)`
   ctx.fillRect(rng()*w,rng()*h,8+rng()*14,6+rng()*12)
  }
 },[2,1])

 cachedMats={
  board:new T.MeshStandardMaterial({map:boardTex,vertexColors:true,roughness:.84,metalness:.02}),
  tin:new T.MeshStandardMaterial({map:tinTex,vertexColors:true,roughness:.44,metalness:.36}),
  shingle:new T.MeshStandardMaterial({map:shingleTex,vertexColors:true,roughness:.88,metalness:.02}),
  stave:new T.MeshStandardMaterial({map:staveTex,vertexColors:true,roughness:.76,metalness:.04}),
  catalogne:new T.MeshStandardMaterial({map:catalogneTex,roughness:.92,metalness:.0}),
  plaster:new T.MeshStandardMaterial({map:plasterTex,vertexColors:true,roughness:.90,metalness:.0}),
  stone:graniteMasonry({vertexColors:true}),
  solid:new T.MeshStandardMaterial({vertexColors:true,roughness:.78,metalness:.06}),
  iron:new T.MeshStandardMaterial({vertexColors:true,roughness:.44,metalness:.62}),
  brass:new T.MeshStandardMaterial({vertexColors:true,roughness:.28,metalness:.78}),
  galv:new T.MeshStandardMaterial({vertexColors:true,roughness:.34,metalness:.66}),
  glass:new T.MeshStandardMaterial({
   color:0x324656,roughness:.14,metalness:.24,
   emissive:new T.Color(0xffba5a),emissiveIntensity:.02
  }),
  ember:new T.MeshStandardMaterial({
   color:0x3b180c,emissive:new T.Color(0xff6b1a),emissiveIntensity:1.5,roughness:.7
  })
 }
 return cachedMats
}

// Helper: 4-piece hollow window frame (ZERO Z-fighting!) with dark reflective
// day glass that warms amber at night, proud muntins, and optional shutters.
function addArchedDairyWindow(solidList,glassList,cx,cy,cz,w,h,faceSign=1,shutters=true){
 const fD=.11,bar=.065
 // 4 hollow jamb/header/sill rails
 const l=new T.BoxGeometry(bar,h,fD);l.translate(cx-w/2+bar/2,cy,cz+faceSign*.03)
 const r=new T.BoxGeometry(bar,h,fD);r.translate(cx+w/2-bar/2,cy,cz+faceSign*.03)
 const t=new T.BoxGeometry(w+.08,bar+.03,fD+.02);t.translate(cx,cy+h/2-bar/2,cz+faceSign*.035)
 const s=new T.BoxGeometry(w+.14,.075,fD+.06);s.translate(cx,cy-h/2-.01,cz+faceSign*.055)
 addPart(solidList,l,0xf2ead8);addPart(solidList,r,0xf2ead8)
 addPart(solidList,t,0x4c687a);addPart(solidList,s,0x4c687a)
 // Arched keystone trim cap above window
 const arch=new T.CylinderGeometry(w*.50,w*.50,fD*.9,12,1,false,0,PI)
 arch.rotateX(PI/2);arch.rotateZ(PI/2)
 // Actually orient half-disc in XY plane:
 const cap=new T.CylinderGeometry(w*.49,w*.49,.09,12,1,false,0,PI)
 cap.rotateZ(-PI/2);cap.rotateY(PI/2)
 // Clean simple pediment/eyebrow arch bars
 const browL=new T.BoxGeometry(w*.56,.065,fD+.03);browL.rotateZ(.24);browL.translate(cx-w*.24,cy+h/2+.09,cz+faceSign*.04)
 const browR=new T.BoxGeometry(w*.56,.065,fD+.03);browR.rotateZ(-.24);browR.translate(cx+w*.24,cy+h/2+.09,cz+faceSign*.04)
 addPart(solidList,browL,0x4c687a);addPart(solidList,browR,0x4c687a)
 arch.dispose();cap.dispose()
 // Recessed dark glass pane cleanly inside the hollow opening
 const gp=new T.BoxGeometry(w-bar*2+.01,h-bar*2+.01,.022)
 gp.translate(cx,cy,cz+faceSign*.018)
 glassList.push(gp)
 // Proud muntin crossbars
 const mv=new T.BoxGeometry(.028,h-bar*2,.025);mv.translate(cx,cy,cz+faceSign*.048)
 const mh1=new T.BoxGeometry(w-bar*2,.026,.025);mh1.translate(cx,cy+h*.15,cz+faceSign*.048)
 const mh2=new T.BoxGeometry(w-bar*2,.026,.025);mh2.translate(cx,cy-h*.15,cz+faceSign*.048)
 addPart(solidList,mv,0xf2ead8);addPart(solidList,mh1,0xf2ead8);addPart(solidList,mh2,0xf2ead8)
 // Dusty-blue scalloped wooden shutters flanking window
 if(shutters){
  for(const side of [-1,1]){
   const sh=new T.BoxGeometry(w*.44,h-.04,.04)
   sh.translate(cx+side*(w*.5+w*.24),cy,cz+faceSign*.04)
   addPart(solidList,sh,0x4c6a7d)
   const b1=new T.BoxGeometry(w*.40,.04,.055);b1.translate(cx+side*(w*.5+w*.24),cy+h*.28,cz+faceSign*.045)
   const b2=new T.BoxGeometry(w*.40,.04,.055);b2.translate(cx+side*(w*.5+w*.24),cy-h*.28,cz+faceSign*.045)
   addPart(solidList,b1,0x3c5566);addPart(solidList,b2,0x3c5566)
  }
  // Red-geranium sill planter box!
  const box=new T.BoxGeometry(w+.06,.18,.20);box.translate(cx,cy-h/2-.13,cz+faceSign*.14)
  addPart(solidList,box,0x5a7357)
  for(let fi=-2;fi<=2;fi++){
   const lf=new T.SphereGeometry(.075,6,5);lf.translate(cx+fi*.16,cy-h/2-.02,cz+faceSign*.16)
   addPart(solidList,lf,0x3d6b38)
   const bl=new T.SphereGeometry(.045,5,4);bl.translate(cx+fi*.16,cy-h/2+.04,cz+faceSign*.18)
   addPart(solidList,bl,fi%2?0xd94235:0xc9352a)
  }
 }
}

// Helper: Round Bull's-Eye Dairy Oculus Window (ZERO Z-fighting!)
function addOculusWindow(solidList,glassList,cx,cy,cz,r,faceSign=1){
 const ring=new T.TorusGeometry(r,.065,8,18)
 ring.translate(cx,cy,cz+faceSign*.04)
 addPart(solidList,ring,0xf2ead8)
 const outer=new T.TorusGeometry(r+.065,.035,6,18)
 outer.translate(cx,cy,cz+faceSign*.03)
 addPart(solidList,outer,0x4c687a)
 const disc=new T.CylinderGeometry(r-.03,r-.03,.022,16)
 disc.rotateX(PI/2);disc.translate(cx,cy,cz+faceSign*.018)
 glassList.push(disc)
 const mv=new T.BoxGeometry(.032,r*1.85,.028);mv.translate(cx,cy,cz+faceSign*.05)
 const mh=new T.BoxGeometry(r*1.85,.032,.028);mh.translate(cx,cy,cz+faceSign*.05)
 addPart(solidList,mv,0xf2ead8);addPart(solidList,mh,0xf2ead8)
}

// ---------------------------------------------------------------------------
// BUILDING 1: "La Beurrerie & Le Coin Sec" (Dry-Corner Stone & Board Dairy)
// Local building frame (rotated by bldg.a = 1.57, so local +Z faces world +X
// toward the pedal-churn courtyard and Highway 64!).
//   Local X runs along world -Z (north is -X, south is +X).
//   Local Z runs along world +X (front is +Z = +3.3, back is -Z = -3.3).
//   Warm Dry-Corner recessed alcove occupies local X in [-0.2, +3.6], Z in [+0.4, +3.3]
//   so in world space it sits around x = -7.4..-9.8, z = -2.2..-5.8!
//   Wait: with a = +1.57 (90 deg CCW around Y):
//     world_x = bx + lx*cos(a) + lz*sin(a) ≈ bx + lz
//     world_z = bz - lx*sin(a) + lz*cos(a) ≈ bz - lx
//   Let's verify: bx=-10.2, bz=-2.4:
//     Dry-Corner bench world pos = (-7.35, -2.0) => lz ≈ +2.85, lx ≈ -0.4!
//     So the recessed Dry-Corner alcove should span local X in [-2.0, +1.8], Z in [+0.5, +3.2]!
//     And the closed Creamery Butter-Room spans local X in [+1.8, +4.8] (south wing) or [-4.8, -2.0] (north wing)!
//     Putting the Stone Hearth & Recessed Dry-Corner on the SOUTH/CENTER (+X = -1.8..+2.0 -> world z = -4.4..-0.6)
//     and the Tall Bell-Cast Board-and-Batten Creamery Wing on the NORTH (-X = -4.8..-1.8 -> world z = -0.6..+2.4)
//     aligns the warm stove & settle bench DEAD-ON with world (-7.35, -2.0)!
// ---------------------------------------------------------------------------
registerBuilding('veuve-dry-corner-house',(kit,bldg,y)=>{
 const mats=getMats()
 const root=new T.Group()
 root.position.set(bldg.x,y,bldg.z)
 root.rotation.y=bldg.a||0
 kit.root.add(root)

 const stoneList=[],boardList=[],tinList=[],solidList=[],ironList=[],brassList=[],glassList=[]

 // 1. Heavy fieldstone foundation & Dry-Corner flagged stone floor
 const baseSlab=new T.BoxGeometry(9.6,.72,6.6);scaleBoxUVs(baseSlab,9.6,.72,6.6,2.2)
 baseSlab.translate(0,-.14,0);addPart(stoneList,baseSlab,0xb9aca1)
 // Warm stone step leading right into the Dry-Corner arch (facing +Z / courtyard)
 const step1=new T.BoxGeometry(4.0,.22,.78);scaleBoxUVs(step1,4.0,.22,.78,1.8)
 step1.translate(.15,.05,3.55);addPart(stoneList,step1,0xc2b6a9)
 // Dutch door stone threshold on the north creamery wing (lx = -3.3)
 const step2=new T.BoxGeometry(1.7,.22,.75);scaleBoxUVs(step2,1.7,.22,.75,1.8)
 step2.translate(-3.3,.05,3.52);addPart(stoneList,step2,0xc0b4a7)

 // 2. North Creamery Wing (board-and-batten butter room, lx in [-4.7, -1.6], lz in [-3.1, +3.1])
 const nW=3.2,nH=3.75,nD=6.2
 const nCore=new T.BoxGeometry(nW,nH,nD);scaleBoxUVs(nCore,nW,nH,nD,2.0)
 nCore.translate(-3.15,.22+nH/2,0);addPart(boardList,nCore,0xf0eadc)
 // Corner sage-green trim pilasters
 for(const sx of [-4.74,-1.56])for(const sz of [-3.08,3.08]){
  const post=new T.BoxGeometry(.16,nH+.05,.16);post.translate(sx,.22+nH/2,sz)
  addPart(solidList,post,0x5a7357)
 }
 // Front gable triangle on North Creamery Wing (facing +Z)
 const gShape=new T.Shape()
 gShape.moveTo(-1.65,0);gShape.lineTo(1.65,0);gShape.lineTo(0,2.05);gShape.closePath()
 const gFront=new T.ExtrudeGeometry(gShape,{depth:.24,bevelEnabled:false})
 gFront.translate(-3.15,.22+nH,2.92);addPart(boardList,gFront,0xeee7d7)
 const gBack=new T.ExtrudeGeometry(gShape,{depth:.24,bevelEnabled:false})
 gBack.translate(-3.15,.22+nH,-3.14);addPart(boardList,gBack,0xeee7d7)

 // Steep Bell-Cast Curved Québec Standing-Seam Tin Roof over North Creamery Wing
 const rLen=6.7
 for(const side of [-1,1]){
  // Upper steep pitch
  const uSlab=new T.BoxGeometry(1.75,.12,rLen);scaleBoxUVs(uSlab,1.75,.12,rLen,1.8)
  uSlab.rotateZ(-side*.84);uSlab.translate(-3.15+side*.60,.22+nH+1.45,0)
  addPart(tinList,uSlab,0xb8cbd8)
  // Lower flared bell-cast eave skirt!
  const lSlab=new T.BoxGeometry(1.12,.11,rLen+.08);scaleBoxUVs(lSlab,1.12,.11,rLen+.08,1.8)
  lSlab.rotateZ(-side*.44);lSlab.translate(-3.15+side*1.58,.22+nH+.44,0)
  addPart(tinList,lSlab,0xb0c4d2)
 }
 // Ridge cap & finial spike on creamery gable
 const nRidge=new T.BoxGeometry(.22,.16,rLen+.14);nRidge.translate(-3.15,.22+nH+2.10,0)
 addPart(tinList,nRidge,0x95adbd)
 const finial=new T.ConeGeometry(.07,.55,6);finial.translate(-3.15,.22+nH+2.42,3.16)
 addPart(brassList,finial,0xd9a441)

 // Dutch Split Stable Door on North Creamery Wing (lx = -3.15, lz = +3.1)
 const dFrameL=new T.BoxGeometry(.10,2.24,.14);dFrameL.translate(-3.72,1.34,3.12)
 const dFrameR=new T.BoxGeometry(.10,2.24,.14);dFrameR.translate(-2.58,1.34,3.12)
 const dFrameT=new T.BoxGeometry(1.34,.12,.16);dFrameT.translate(-3.15,2.44,3.13)
 addPart(solidList,dFrameL,0xf2ead8);addPart(solidList,dFrameR,0xf2ead8);addPart(solidList,dFrameT,0x4c687a)
 // Warm dark interior backing behind open upper half
 const dBack=new T.BoxGeometry(1.06,2.14,.04);dBack.translate(-3.15,1.29,3.06)
 addPart(solidList,dBack,0x2a1e16)
 // Lower shut cross-buck Dutch door leaf (painted buttermilk-sage!)
 const dLow=new T.BoxGeometry(1.04,1.06,.07);dLow.translate(-3.15,.76,3.11)
 addPart(solidList,dLow,0x5a7859)
 const dShelf=new T.BoxGeometry(1.10,.06,.16);dShelf.translate(-3.15,1.30,3.15)
 addPart(solidList,dShelf,0xd6b078)
 // Upper Dutch door leaf swung invitingly open 52 deg!
 const dUp=new T.BoxGeometry(1.02,1.04,.065)
 dUp.translate(.51,0,0);dUp.rotateY(-0.92);dUp.translate(-3.66,1.84,3.12)
 addPart(solidList,dUp,0x668464)
 // Brass latch handle on lower leaf
 const latch=new T.BoxGeometry(.05,.18,.07);latch.translate(-2.74,1.12,3.17)
 addPart(brassList,latch,0xdba744)

 // Round Bull's-Eye Dairy Oculus Window in upper creamery gable!
 addOculusWindow(solidList,glassList,-3.15,.22+nH+.82,3.16,.54,1)
 // Arched dairy windows on west/north side walls of creamery wing
 const sideWinG=new T.Group()
 addArchedDairyWindow(solidList,glassList,-3.15,2.2,-3.12,1.05,1.38,-1,true)
 // Left side wall (-X = -4.75) arched window
 const swL=[],swG=[]
 addArchedDairyWindow(swL,swG,0,2.2,0,1.05,1.38,1,true)
 for(const g of swL){g.rotateY(-PI/2);g.translate(-4.75,0,.35);solidList.push(g)}
 for(const g of swG){g.rotateY(-PI/2);g.translate(-4.75,0,.35);glassList.push(g)}
 sideWinG.clear()

 // 3. South/Center Fieldstone Hearth Wing & RECESSED ARCHED DRY CORNER ("Le Coin Sec")
 //    Spans lx in [-1.6, +4.7], lz in [-3.1, +3.1]:
 //    - Back solid stone room: lx in [-1.6, +4.7], lz in [-3.1, +0.45]
 //    - South solid fieldstone hearth wall (with fireplace/chimney!): lx in [+2.15, +4.7], lz in [+0.45, +3.1]
 //    - Recessed OPEN-ARCHED DRY CORNER ALCOVE: lx in [-1.55, +2.15], lz in [+0.45, +3.1]
 //      (3.7 m wide x 2.65 m deep, completely roofed & sheltered from rain, open toward courtyard +Z!)
 const sH=3.35
 const backStone=new T.BoxGeometry(6.3,sH,3.55);scaleBoxUVs(backStone,6.3,sH,3.55,2.1)
 backStone.translate(1.55,.22+sH/2,-1.32);addPart(stoneList,backStone,0xbfb2a4)
 const hearthWall=new T.BoxGeometry(2.55,sH,2.75);scaleBoxUVs(hearthWall,2.55,sH,2.75,2.1)
 hearthWall.translate(3.42,.22+sH/2,1.72);addPart(stoneList,hearthWall,0xb8aa9c)
 // Dry-corner wooden plank ceiling overhead so rain NEVER gets in
 const alcCeil=new T.BoxGeometry(3.8,.16,2.75);alcCeil.translate(.30,.22+sH-.12,1.76)
 addPart(solidList,alcCeil,0x7e5e3d)
 // Warm paneled cedar wainscot, chair-rail & butter-mould shelf lining the dry-corner back wall!
 const wainscot=new T.BoxGeometry(3.65,2.95,.10);wainscot.translate(.30,1.68,.50)
 addPart(solidList,wainscot,0x8f663f)
 const lowerPanel=new T.BoxGeometry(3.62,1.15,.13);lowerPanel.translate(.30,.82,.52)
 addPart(solidList,lowerPanel,0x734f2e)
 const chairRail=new T.BoxGeometry(3.66,.08,.18);chairRail.translate(.30,1.42,.54)
 addPart(solidList,chairRail,0x593c22)
 const shelf=new T.BoxGeometry(1.55,.07,.24);shelf.translate(-.35,2.18,.62)
 addPart(solidList,shelf,0x664528)
 for(const bx of [-.82,.12]){
  const brk=new T.BoxGeometry(.07,.22,.20);brk.translate(bx,2.04,.60)
  addPart(solidList,brk,0x543820)
 }
 // Two carved oak butter moulds & hanging copper cream-dipper on the dry-corner shelf!
 const mould1=new T.CylinderGeometry(.11,.13,.16,10);mould1.translate(-.72,2.30,.64)
 const mould2=new T.BoxGeometry(.22,.14,.15);mould2.translate(-.32,2.29,.64)
 const crock=new T.CylinderGeometry(.10,.12,.22,10);crock.translate(.12,2.33,.64)
 addPart(solidList,mould1,0xd8b27c);addPart(solidList,mould2,0xcda36b);addPart(solidList,crock,0xd8d0be)
 const dipper=new T.CylinderGeometry(.07,.06,.11,8);dipper.translate(-.08,1.88,.58)
 const dipH=new T.CylinderGeometry(.014,.014,.32,6);dipH.translate(-.08,2.06,.58)
 addPart(brassList,dipper,0xd47d3d);addPart(brassList,dipH,0xc97b42)
 // Heavy arched timber beam & stone corbel piers framing the Dry-Corner entrance (lz = +3.02)
 for(const px of [-1.42,2.04]){
  const pier=new T.BoxGeometry(.36,1.15,.44);scaleBoxUVs(pier,.36,1.15,.44,1.6)
  pier.translate(px,.78,2.98);addPart(stoneList,pier,0xb6a89a)
  const post=new T.BoxGeometry(.24,2.12,.26);post.translate(px,2.38,2.98)
  addPart(solidList,post,0x5a422c)
 }
 const lintel=new T.BoxGeometry(3.95,.28,.34);lintel.translate(.31,3.34,2.98)
 addPart(solidList,lintel,0x5a422c)
 // Curved knee-braces forming the welcoming shelter arch
 for(const [px,s] of [[-1.12,1],[1.74,-1]]){
  const br=new T.BoxGeometry(.78,.18,.20);br.rotateZ(s*.68);br.translate(px,3.02,2.98)
  addPart(solidList,br,0x6e5135)
 }
 // Arched dairy window on the stone hearth front wall (lx = +3.42, lz = +3.10)
 addArchedDairyWindow(solidList,glassList,3.42,2.02,3.10,1.02,1.28,1,true)

 // Steep Bell-Cast Slate-Blue Tin Roof over the Hearth & Dry-Corner Wing
 const sLen=6.55
 for(const side of [-1,1]){
  const uS=new T.BoxGeometry(sLen,.12,2.18);scaleBoxUVs(uS,sLen,.12,2.18,1.8)
  uS.rotateX(side*.72);uS.translate(1.55,.22+sH+1.16,side*.78)
  addPart(tinList,uS,0xb8cbd8)
  const lS=new T.BoxGeometry(sLen+.10,.11,1.52);scaleBoxUVs(lS,sLen+.10,.11,1.52,1.8)
  lS.rotateX(side*.34);lS.translate(1.55,.22+sH+.26,side*2.32)
  addPart(tinList,lS,0xb0c4d2)
 }
 // East end gable on hearth wing (lx = +4.65)
 const eShape=new T.Shape()
 eShape.moveTo(-3.1,0);eShape.lineTo(3.1,0);eShape.lineTo(0,1.85);eShape.closePath()
 const eGable=new T.ExtrudeGeometry(eShape,{depth:.22,bevelEnabled:false})
 eGable.rotateY(PI/2);eGable.translate(4.52,.22+sH,0);addPart(boardList,eGable,0xede6d6)
 const sRidge=new T.BoxGeometry(sLen+.12,.16,.22);sRidge.translate(1.55,.22+sH+1.84,0)
 addPart(tinList,sRidge,0x95adbd)

 // 4. Tall Tapered Fieldstone Chimney rising 6.9 m beside the Dry Corner (lx = +2.25, lz = +1.45)
 const chBase=new T.BoxGeometry(1.42,4.4,1.42);scaleBoxUVs(chBase,1.42,4.4,1.42,2.0)
 chBase.translate(2.38,2.42,1.45);addPart(stoneList,chBase,0xb5a799)
 const chTop=new T.BoxGeometry(1.06,2.65,1.06);scaleBoxUVs(chTop,1.06,2.65,1.06,1.8)
 chTop.translate(2.38,5.75,1.45);addPart(stoneList,chTop,0xbbaea0)
 const chCap=new T.BoxGeometry(1.24,.14,1.24);chCap.translate(2.38,7.08,1.45)
 addPart(stoneList,chCap,0x8c8176)
 const sparkHood=new T.ConeGeometry(.42,.42,4);sparkHood.rotateY(PI/4);sparkHood.translate(2.38,7.38,1.45)
 addPart(ironList,sparkHood,0x2c3035)
 kit.chimneys.push({x:bldg.x+1.45,y:y+7.25,z:bldg.z-2.38})

 // Sculpted beaten-copper creamery milk-can crest with twin ear handles (ZERO text!)
 const jugBody=new T.CylinderGeometry(.19,.20,.38,12);jugBody.translate(3.42,3.16,3.20)
 const jugShld=new T.CylinderGeometry(.11,.19,.14,12);jugShld.translate(3.42,3.42,3.20)
 const jugNeck=new T.CylinderGeometry(.11,.11,.10,12);jugNeck.translate(3.42,3.53,3.20)
 const jugRim=new T.TorusGeometry(.12,.024,6,12);jugRim.rotateX(PI/2);jugRim.translate(3.42,3.58,3.20)
 const jugBase=new T.TorusGeometry(.20,.022,6,12);jugBase.rotateX(PI/2);jugBase.translate(3.42,2.98,3.20)
 addPart(brassList,jugBody,0xc97b42);addPart(brassList,jugShld,0xd18648)
 addPart(brassList,jugNeck,0xc97b42);addPart(brassList,jugRim,0xe0ac48);addPart(brassList,jugBase,0xdca542)
 for(const side of [-1,1]){
  const ear=new T.TorusGeometry(.085,.020,6,10,PI);ear.rotateZ(side*PI/2);ear.translate(3.42+side*.19,3.34,3.20)
  addPart(brassList,ear,0xe0ac48)
 }

 // 5. INSIDE THE WARM, DRY CORNER ("Le Coin Sec"):
 //    - Glowing Cast-Iron Parlor Woodstove at (lx = +1.55, lz = +1.55)
 const hearthPad=new T.BoxGeometry(1.38,.12,1.28);scaleBoxUVs(hearthPad,1.38,.12,1.28,1.4)
 hearthPad.translate(1.48,.28,1.52);addPart(stoneList,hearthPad,0x8f857a)
 const stoveBody=new T.BoxGeometry(.76,.92,.66);stoveBody.translate(1.48,.86,1.52)
 addPart(ironList,stoveBody,0x2a2d32)
 const stoveTop=new T.BoxGeometry(.88,.08,.76);stoveTop.translate(1.48,1.34,1.52)
 addPart(ironList,stoveTop,0x363a40)
 for(const sx of [-.32,.32])for(const sz of [-.26,.26]){
  const leg=new T.CylinderGeometry(.035,.045,.20,6);leg.translate(1.48+sx,.38,1.52+sz)
  addPart(ironList,leg,0x24272b)
 }
 // Stovepipe rising & elbowing into granite chimney
 const pipeV=new T.CylinderGeometry(.095,.095,1.55,10);pipeV.translate(1.48,2.14,1.52)
 const pipeH=new T.CylinderGeometry(.095,.095,.82,10);pipeH.rotateZ(PI/2);pipeH.translate(1.86,2.85,1.52)
 addPart(ironList,pipeV,0x282b30);addPart(ironList,pipeH,0x282b30)
 // Glowing open firebox grate facing the settle bench (-X)
 const grate=new T.Mesh(new T.BoxGeometry(.05,.36,.42),mats.ember)
 grate.position.set(1.09,.82,1.52);root.add(grate)
 // Live burning(blaze(...)) hearth flames inside the parlor stove!
 const stoveFire=burning(blaze(1.04,.82,1.52,.34,.46,{n:5,sparks:true,halo:1.25}))
 root.add(stoveFire)
 // Steaming hammered copper tea-kettle sitting on the stove top!
 const ketBody=new T.SphereGeometry(.17,10,8);ketBody.scale(1,.82,1);ketBody.translate(1.42,1.48,1.48)
 const ketLid=new T.CylinderGeometry(.06,.08,.05,8);ketLid.translate(1.42,1.62,1.48)
 const ketSpout=new T.CylinderGeometry(.018,.032,.18,6);ketSpout.rotateZ(.75);ketSpout.translate(1.24,1.52,1.48)
 const ketHandle=new T.TorusGeometry(.14,.018,6,10,PI);ketHandle.translate(1.42,1.60,1.48)
 addPart(brassList,ketBody,0xd47d3d);addPart(brassList,ketLid,0xe2984f)
 addPart(brassList,ketSpout,0xd47d3d);addPart(brassList,ketHandle,0x2b2e33)

 //    - High-Backed Cedar Settle Bench draped with Québec catalogne quilt!
 //      Placed at local (lx = -0.45, lz = +2.68) => world (-7.52, -1.95) right under warm-dry-corner sit!
 const bSeat=new T.BoxGeometry(1.75,.09,.62);bSeat.translate(-.48,.66,2.38)
 const bBack=new T.BoxGeometry(1.75,.86,.09);bBack.translate(-.48,1.10,2.08)
 const bArmL=new T.BoxGeometry(.09,.64,.62);bArmL.translate(-1.32,.86,2.38)
 const bArmR=new T.BoxGeometry(.09,.64,.62);bArmR.translate(.36,.86,2.38)
 for(const lx of [-1.26,.30])for(const lz of [2.14,2.62]){
  const leg=new T.BoxGeometry(.08,.48,.08);leg.translate(lx,.42,lz);addPart(solidList,leg,0x6e4b2a)
 }
 addPart(solidList,bSeat,0x8a5e35);addPart(solidList,bBack,0x7d5530)
 addPart(solidList,bArmL,0x754e2c);addPart(solidList,bArmR,0x754e2c)
 // Catalogne striped quilt cushion & backrest throw on the dry-corner bench!
 const cushion=new T.Mesh(new T.BoxGeometry(1.56,.11,.54),mats.catalogne)
 cushion.position.set(-.48,.75,2.40);root.add(cushion)
 const throwBlanket=new T.Mesh(new T.BoxGeometry(.62,.76,.14),mats.catalogne)
 throwBlanket.position.set(-.95,1.10,2.14);root.add(throwBlanket)

 //    - Wooden Boot-and-Sock Drying Rack beside the stove (lx = +0.55, lz = +0.92)!
 for(const sx of [.12,.98]){
  const up=new T.CylinderGeometry(.028,.032,1.35,6);up.translate(sx,.90,.92)
  addPart(solidList,up,0x91673c)
  const ft=new T.BoxGeometry(.06,.06,.48);ft.translate(sx,.25,.92)
  addPart(solidList,ft,0x7a542f)
 }
 for(const ry of [.76,1.12,1.46]){
  const bar=new T.CylinderGeometry(.02,.02,.96,6);bar.rotateZ(PI/2);bar.translate(.55,ry,.92)
  addPart(solidList,bar,0xa87e4d)
 }
 // Hanging knitted red & cream wool socks + yellow waxed slicker coat drying by the fire!
 const sockCols=[0xb8352a,0xe3d6bd,0xb8352a,0x3c5c75]
 for(let i=0;i<4;i++){
  const sx=.24+i*.20
  const sk=new T.BoxGeometry(.08,.28,.04);sk.translate(sx,1.30,.95)
  const toe=new T.BoxGeometry(.08,.07,.10);toe.translate(sx,1.17,.99)
  addPart(solidList,sk,sockCols[i]);addPart(solidList,toe,0xede3cf)
 }
 // Yellow oilskin rain slicker hanging off the lower bar
 const slicker=new T.BoxGeometry(.38,.56,.09);slicker.translate(.78,.82,.96)
 addPart(solidList,slicker,0xd9a834)
 // Pair of wet traveller boots warming on the stone hearth slab
 for(const bz of [1.25,1.45]){
  const bt=new T.BoxGeometry(.22,.24,.11);bt.translate(.92,.46,bz)
  addPart(solidList,bt,0x4a3321)
 }

 //    - Hanging brass hearth lantern inside the Dry Corner alcove
 const lanChain=new T.CylinderGeometry(.012,.012,.65,5);lanChain.translate(.32,3.02,2.05)
 const lanCap=new T.ConeGeometry(.14,.14,8);lanCap.translate(.32,2.68,2.05)
 addPart(brassList,lanChain,0x3a3228);addPart(brassList,lanCap,0xc8953b)
 const lanGlobe=new T.Mesh(new T.CylinderGeometry(.09,.08,.22,8),mats.glass)
 lanGlobe.position.set(.32,2.52,2.05);root.add(lanGlobe)

 // Merge & add static geometry batches
 const addMerged=(list,mat,cast=true,recv=true)=>{
  const g=mergeList(list)
  if(!g)return null
  const m=new T.Mesh(g,mat)
  m.castShadow=cast;m.receiveShadow=recv
  root.add(m);return m
 }
 addMerged(stoneList,mats.stone,true,true)
 addMerged(boardList,mats.board,true,true)
 addMerged(tinList,mats.tin,true,true)
 addMerged(solidList,mats.solid,true,true)
 addMerged(ironList,mats.iron,true,true)
 addMerged(brassList,mats.brass,true,true)
 const glassM=mergeList(glassList)
 if(glassM){
  const gm=new T.Mesh(glassM,mats.glass)
  root.add(gm)
 }

 // Warm hearth light inside the Dry Corner (glows softly by day, bright amber in rain/evening!)
 kit.lights.push({
  x:bldg.x+1.9,y:y+2.15,z:bldg.z-.32,
  colour:0xff9c42,power:24,reach:20,
  on:g2=>(g2?.day??1)<.78?1.0:.55
 })

 onKitTurn(kit,env=>{
  const wTime=env?.g?.w?.time??env?.t??0
  const night=env?.night!=null?env.night:(isNight(wTime)?1:0)
  mats.glass.emissiveIntensity=.02+night*1.32
 })
})

// ---------------------------------------------------------------------------
// BUILDING 2: "La Laiterie de Source & Enclos du Jars"
// Octagonal fieldstone & whitewashed plaster spring-house with steep conical
// cedar-shingle roof, copper louvered ventilator turret, spinning tin gander
// weathervane, and attached slatted cedar gander coop pen!
// ---------------------------------------------------------------------------
registerBuilding('veuve-spring-house',(kit,bldg,y)=>{
 const mats=getMats()
 const root=new T.Group()
 root.position.set(bldg.x,y,bldg.z)
 root.rotation.y=bldg.a||0
 kit.root.add(root)

 const stoneList=[],plasterList=[],shingleList=[],solidList=[],brassList=[],ironList=[],glassList=[]

 // Octagonal fieldstone lower milk-cooling drum (R = 3.05 m)
 const octBase=new T.CylinderGeometry(3.05,3.22,2.15,8)
 octBase.translate(0,.98,0);addPart(stoneList,octBase,0xb9aca1)
 // Stone plinth ring
 const octPlinth=new T.CylinderGeometry(3.28,3.36,.42,8)
 octPlinth.translate(0,.02,0);addPart(stoneList,octPlinth,0xa89b90)
 // Whitewashed lime-plaster upper octagonal band
 const octUp=new T.CylinderGeometry(2.94,3.02,1.15,8)
 octUp.translate(0,2.55,0);addPart(plasterList,octUp,0xf2ece0)
 // Sage-green timber eave cornice ring
 const cornice=new T.CylinderGeometry(3.16,2.98,.18,8)
 cornice.translate(0,3.16,0);addPart(solidList,cornice,0x4c687a)

 // Steep 8-sided conical cedar-shingle roof!
 const cone=new T.ConeGeometry(3.52,2.75,8)
 cone.translate(0,4.58,0);addPart(shingleList,cone,0xcbbca8)
 // Copper louvered octagonal dairy ventilator turret crowning the cone
 const cupBase=new T.CylinderGeometry(.68,.76,.78,8)
 cupBase.translate(0,6.12,0);addPart(solidList,cupBase,0xe8e0ce)
 for(let i=0;i<8;i++){
  const ang=i*PI/4
  const lv=new T.BoxGeometry(.34,.42,.06)
  lv.rotateY(-ang);lv.translate(sin(ang)*.68,6.12,cos(ang)*.68)
  addPart(solidList,lv,0x3d5563)
 }
 const cupRoof=new T.ConeGeometry(.86,.68,8)
 cupRoof.translate(0,6.82,0);addPart(brassList,cupRoof,0x5a8e7a)

 // Stone-framed cedar spring-cellar door cleanly proud of the sloped octagonal stone drum
 const dCasing=new T.BoxGeometry(1.42,2.14,.42);dCasing.translate(0,1.08,3.08)
 addPart(stoneList,dCasing,0xa89c90)
 const dLintel=new T.BoxGeometry(1.56,.18,.48);dLintel.translate(0,2.16,3.10)
 addPart(stoneList,dLintel,0x978b80)
 const dSlab=new T.BoxGeometry(1.06,1.92,.14);dSlab.translate(0,1.00,3.26)
 addPart(solidList,dSlab,0x5a7556)
 for(const vx of [-.26,0,.26]){
  const seam=new T.BoxGeometry(.024,1.88,.025);seam.translate(vx,1.00,3.34)
  addPart(solidList,seam,0x3f543c)
 }
 for(const hy of [.54,1.46]){
  const strap=new T.BoxGeometry(.74,.065,.05);strap.translate(-.14,hy,3.35)
  addPart(ironList,strap,0x2a2e33)
 }
 const latch=new T.BoxGeometry(.06,.20,.08);latch.translate(.38,1.04,3.36)
 addPart(brassList,latch,0xdca542)
 const st1=new T.BoxGeometry(1.62,.22,.78);st1.translate(0,.04,3.52)
 addPart(stoneList,st1,0xb9aca1)

 // Three narrow recessed milk-cooling slit windows around the octagonal drum
 for(const ang of [PI/2,-PI/2,PI]){
  const wx=sin(ang)*2.94,wz=cos(ang)*2.94
  const fr=new T.BoxGeometry(.54,.84,.16);fr.rotateY(ang);fr.translate(wx,2.52,wz)
  addPart(solidList,fr,0x4c687a)
  const gl=new T.BoxGeometry(.36,.64,.04);gl.rotateY(ang);gl.translate(sin(ang)*3.01,2.52,cos(ang)*3.01)
  glassList.push(gl)
 }

 // Attached Slatted Cedar Gander Coop Pen (on local +Z/+X flank -> east yard side!)
 const penX=3.85,penZ=.55
 // Corner coop posts & horizontal slatted rails
 const pPts=[[penX-1.05,penZ-1.25],[penX+1.25,penZ-1.25],[penX+1.25,penZ+1.25],[penX-1.05,penZ+1.25]]
 for(const [px,pz] of pPts){
  const po=new T.BoxGeometry(.10,1.08,.10);po.translate(px,.54,pz)
  addPart(solidList,po,0xe8e0cf)
 }
 for(const ry of [.32,.64,.94]){
  const rN=new T.BoxGeometry(2.35,.07,.05);rN.translate(penX+.10,ry,penZ-1.25)
  const rS=new T.BoxGeometry(2.35,.07,.05);rS.translate(penX+.10,ry,penZ+1.25)
  const rE=new T.BoxGeometry(.05,.07,2.55);rE.translate(penX+1.25,ry,penZ)
  addPart(solidList,rN,0xeae2d0);addPart(solidList,rS,0xeae2d0);addPart(solidList,rE,0xeae2d0)
 }
 // Cozy miniature pitched gander roost house inside the pen
 const roost=new T.BoxGeometry(1.05,.82,1.10);roost.translate(penX-.25,.42,penZ-.35)
 addPart(solidList,roost,0xdfcfba)
 const rRoofL=new T.BoxGeometry(.76,.08,1.28);rRoofL.rotateZ(.55);rRoofL.translate(penX-.55,.98,penZ-.35)
 const rRoofR=new T.BoxGeometry(.76,.08,1.28);rRoofR.rotateZ(-.55);rRoofR.translate(penX+.05,.98,penZ-.35)
 addPart(solidList,rRoofL,0x9e3e32);addPart(solidList,rRoofR,0x9e3e32)
 const rDoor=new T.BoxGeometry(.44,.54,.08);rDoor.translate(penX-.25,.28,penZ+.22)
 addPart(solidList,rDoor,0x2a1f16)
 // Galvanized water pan & cedar feed trough
 const pan=new T.CylinderGeometry(.24,.20,.10,10);pan.translate(penX+.58,.08,penZ+.55)
 addPart(ironList,pan,0xa4b0b8)

 // Merge static batches
 const addM=(list,mat)=>{
  const g=mergeList(list)
  if(!g)return
  const m=new T.Mesh(g,mat)
  m.castShadow=true;m.receiveShadow=true
  root.add(m)
 }
 addM(stoneList,mats.stone)
 addM(plasterList,mats.plaster)
 addM(shingleList,mats.shingle)
 addM(solidList,mats.solid)
 addM(brassList,mats.brass)
 addM(ironList,mats.iron)
 const gm=mergeList(glassList)
 if(gm)root.add(new T.Mesh(gm,mats.glass))

 // Spinning Tin Gander Weathervane atop the spring-house cupola!
 const vane=new T.Group()
 vane.position.set(0,7.22,0)
 root.add(vane)
 const vList=[]
 const rod=new T.CylinderGeometry(.022,.022,.65,6);rod.translate(0,.20,0);addPart(vList,rod,0x2b2f34)
 const arrow=new T.BoxGeometry(1.15,.04,.04);arrow.translate(0,.46,0);addPart(vList,arrow,0xdba744)
 const gBody=new T.SphereGeometry(.18,8,6);gBody.scale(1.45,.75,.55);gBody.translate(.04,.64,0);addPart(vList,gBody,0xd4963c)
 const gNeck=new T.CylinderGeometry(.045,.065,.28,6);gNeck.rotateZ(-.45);gNeck.translate(.26,.78,0);addPart(vList,gNeck,0xd4963c)
 const gWing=new T.BoxGeometry(.26,.34,.04);gWing.rotateZ(.25);gWing.translate(-.02,.80,0);addPart(vList,gWing,0xe4ad4e)
 const vg=mergeList(vList)
 if(vg)vane.add(new T.Mesh(vg,mats.brass))

 onKitTurn(kit,env=>{
  const wTime=env?.g?.w?.time??env?.t??0
  vane.rotation.y=sin(wTime*.42)*.55+.35
 })
})

// ---------------------------------------------------------------------------
// HERO PROP ASSEMBLY: "veuve-pedal-churn-yard"
// Houses:
//   1. Tandem Pedal Butter-Churn (animated cranks, chains, flywheel, oak drum,
//      popping buttermilk/foam finish visual & cowbell) at (CHURN_X, CHURN_Z)
//   2. Sculpted Articulated Toulouse Gander ("Général Patate") running live
//      3-act yard comedy + bursting feathers
//   3. Roadside Milk-Can Stand with flying brass lid, tumbling cream pail &
//      Noëlla's airborne straw sunhat at (7.4, -2.6)
//   4. Sculptural Highway 64 Iron Churn-and-Gander Arch (ZERO text!) at (11.4, -6.4)
//   5. Packed-gravel creamery yard apron, milk-cart wheel ruts & spring puddle
// ---------------------------------------------------------------------------
registerProp('veuve-pedal-churn-yard',(kit,pr)=>{
 const mats=getMats()
 const root=new T.Group()
 kit.root.add(root)
 const gnd=(x,z)=>kit.ground(x,z)

 // 0. Blended Creamery Yard Ground (gravel apron, milk-cart wheel ruts, spring drain pool)
 const yardTex=makeCanvasTex(512,512,(ctx,W,H)=>{
  ctx.fillStyle='#a89b80'
  ctx.fillRect(0,0,W,H)
  const rng=makeRng(6144)
  for(let i=0;i<900;i++){
   const v=142+Math.floor(rng()*44)
   ctx.fillStyle='rgba('+v+','+(v-10)+','+(v-26)+',0.28)'
   ctx.fillRect(rng()*W,rng()*H,2+rng()*6,2+rng()*6)
  }
  ctx.strokeStyle='#63533d'
  ctx.lineWidth=14
  for(const side of [-1,1]){
   ctx.beginPath()
   ctx.moveTo(W*.86,H*.24+side*18)
   ctx.quadraticCurveTo(W*.66,H*.42+side*18,W*.56,H*.82+side*16)
   wheelRut(ctx,side)
  }
 })
 const yMat=yardMaterial({map:yardTex,roughness:.94,metalness:.02})
 const apron=yardApron(gnd,28,26,1.5,1.2)
 const apronM=new T.Mesh(apron,yMat);apronM.receiveShadow=true;root.add(apronM)
 const poolMat=new T.MeshStandardMaterial({color:0x4b6370,roughness:.14,metalness:.28,transparent:true,opacity:.74,depthWrite:false,vertexColors:true})
 const pool=yardPool(gnd,-2.2,7.4,2.6,1.9,.4)
 const pm=new T.Mesh(pool,poolMat);pm.receiveShadow=true;root.add(pm)

 // =========================================================================
 // 1. TANDEM PEDAL BUTTER-CHURN ("La Baratte à Deux Pédaliers") at (1.4, -1.8)
 // =========================================================================
 const churnY=gnd(CHURN_X,CHURN_Z)
 const churnGroup=new T.Group()
 churnGroup.position.set(CHURN_X,churnY,CHURN_Z)
 root.add(churnGroup)

 const cStone=[],cWood=[],cIron=[],cBrass=[]
 // Octagonal fieldstone churn pad
 const pad=new T.CylinderGeometry(2.35,2.48,.18,8);pad.translate(0,.04,0)
 addPart(cStone,pad,0xb9aca1)

 // Heavy sage-green A-frame timber trestle supporting the central butter-churn axle
 for(const sz of [-.72,.72]){
  const sill=new T.BoxGeometry(3.45,.16,.18);sill.translate(0,.18,sz)
  addPart(cWood,sill,0x4f6b53)
  for(const sx of [-.68,.68]){
   const leg=new T.BoxGeometry(.14,1.38,.14)
   leg.rotateZ(sx>0?.28:-.28);leg.translate(sx*.78,.82,sz)
   addPart(cWood,leg,0x5a785d)
  }
  const bear=new T.BoxGeometry(.34,.18,.22);bear.translate(0,1.46,sz)
  addPart(cIron,bear,0x2c3035)
 }
 // Cross-ties under the barrel & butter-board drain tray
 for(const sx of [-1.52,-.55,.55,1.52]){
  const tie=new T.BoxGeometry(.14,.14,1.54);tie.translate(sx,.18,0)
  addPart(cWood,tie,0x49624c)
 }
 const tray=new T.BoxGeometry(.95,.07,.82);tray.translate(0,.34,0)
 addPart(cWood,tray,0xd6ba8b)

 // Two facing cast-iron bicycle-pedal stations (Role 0 at x=-1.35 facing +X, Role 1 at x=+1.35 facing -X)
 for(const side of [-1,1]){
  const sx=side*CHURN_SPAN
  // Tubular wrought-iron bicycle frame triangle
  const seatTube=new T.CylinderGeometry(.032,.036,.92,8)
  seatTube.rotateZ(side*-.18);seatTube.translate(sx,.58,0)
  addPart(cIron,seatTube,0x2d3338)
  const headTube=new T.CylinderGeometry(.032,.032,.98,8)
  headTube.rotateZ(side*.16);headTube.translate(sx-side*.42,.68,0)
  addPart(cIron,headTube,0x2d3338)
  const topBar=new T.CylinderGeometry(.026,.026,.46,8)
  topBar.rotateZ(PI/2);topBar.translate(sx-side*.22,.92,0)
  addPart(cIron,topBar,0x2d3338)
  const downBar=new T.CylinderGeometry(.026,.026,.54,8)
  downBar.rotateZ(side*.58);downBar.translate(sx-side*.22,.56,0)
  addPart(cIron,downBar,0x2d3338)

  // Moulded cherry-red painted steel tractor saddle!
  const saddle=new T.SphereGeometry(.22,10,7)
  saddle.scale(1.15,.26,1.25);saddle.translate(sx+side*.04,1.02,0)
  addPart(cIron,saddle,0xb8352a)
  const spring=new T.CylinderGeometry(.045,.045,.10,6);spring.translate(sx+side*.02,.96,0)
  addPart(cBrass,spring,0xc8953b)

  // Swept wrought-iron handlebars with turned birchwood grips & miniature brass bell!
  const stem=new T.CylinderGeometry(.022,.022,.16,6);stem.translate(sx-side*.48,1.16,0)
  const hBar=new T.CylinderGeometry(.020,.020,.64,6);hBar.rotateX(PI/2);hBar.translate(sx-side*.46,1.22,0)
  addPart(cIron,stem,0x30363b);addPart(cIron,hBar,0x30363b)
  for(const gz of [-.30,.30]){
   const grip=new T.CylinderGeometry(.028,.028,.14,6);grip.rotateX(PI/2);grip.translate(sx-side*.44,1.22,gz)
   addPart(cWood,grip,0xd6b078)
  }
  const tBell=new T.SphereGeometry(.042,7,5);tBell.translate(sx-side*.46,1.26,.16)
  addPart(cBrass,tBell,0xe3b14a)

  // Taut upper & lower iron sprocket drive chains running from crank to churn axle!
  const chTop=new T.BoxGeometry(.92,.024,.024);chTop.rotateZ(side*-.88);chTop.translate(sx-side*.46,.98,.32)
  const chBot=new T.BoxGeometry(.92,.024,.024);chBot.rotateZ(side*-.88);chBot.translate(sx-side*.46,.82,.32)
  addPart(cIron,chTop,0x25282c);addPart(cIron,chBot,0x25282c)
 }

 // Wooden mounting-block & hanging brass cowbell post on the south side of the churn (for Patate's Act 1!)
 const mBlock=new T.BoxGeometry(.72,.44,.52);mBlock.translate(.02,.24,2.38)
 addPart(cWood,mBlock,0x9e7446)
 const bPost=new T.CylinderGeometry(.045,.055,1.22,7);bPost.translate(.02,.62,1.62)
 const bArm=new T.BoxGeometry(.06,.06,.56);bArm.translate(.02,1.18,1.88)
 addPart(cWood,bPost,0x6e4e2e);addPart(cWood,bArm,0x6e4e2e)

 const addChurnM=(list,mat)=>{
  const g=mergeList(list)
  if(!g)return
  const m=new T.Mesh(g,mat)
  m.castShadow=true;m.receiveShadow=true
  churnGroup.add(m)
 }
 addChurnM(cStone,mats.stone)
 addChurnM(cWood,mats.solid)
 addChurnM(cIron,mats.iron)
 addChurnM(cBrass,mats.brass)

 // ANIMATED PARTS ON THE TANDEM CHURN:
 // 1a. Central tumbling octagonal oak stave butter-churn drum!
 const drumPivot=new T.Group()
 drumPivot.position.set(0,1.46,0)
 churnGroup.add(drumPivot)
 const dStaves=[],dBrass=[],dWood=[]
 const barrel=new T.CylinderGeometry(.56,.56,1.12,12)
 barrel.rotateX(PI/2);addPart(dStaves,barrel,0xe0c29a)
 // Bulged barrel heads
 const headF=new T.CylinderGeometry(.53,.53,.06,12);headF.rotateX(PI/2);headF.translate(0,0,.56)
 const headB=new T.CylinderGeometry(.53,.53,.06,12);headB.rotateX(PI/2);headB.translate(0,0,-.56)
 addPart(dWood,headF,0xc79963);addPart(dWood,headB,0xc79963)
 // 4 gleaming hammered-brass barrel hoops!
 for(const hz of [-.44,-.18,.18,.44]){
  const hoop=new T.TorusGeometry(.565,.028,7,18);hoop.translate(0,0,hz)
  addPart(dBrass,hoop,0xdca542)
 }
 // Top turned-cedar bunghole stopper & brass drain spigot
 const bung=new T.CylinderGeometry(.095,.075,.20,8);bung.translate(0,.62,0)
 addPart(dWood,bung,0x8a5b32)
 const spigot=new T.CylinderGeometry(.032,.038,.22,7);spigot.translate(0,-.62,0)
 addPart(dBrass,spigot,0xe3b34f)
 // Axle shaft
 const axle=new T.CylinderGeometry(.045,.045,1.82,8);axle.rotateX(PI/2)
 addPart(dBrass,axle,0x40464d)
 drumPivot.add(new T.Mesh(mergeList(dStaves),mats.stave))
 drumPivot.add(new T.Mesh(mergeList(dWood),mats.solid))
 drumPivot.add(new T.Mesh(mergeList(dBrass),mats.brass))

 // 1b. Spoked cast-iron creamery flywheel (spins fast with cadence!)
 const flyPivot=new T.Group()
 flyPivot.position.set(0,1.46,.84)
 churnGroup.add(flyPivot)
 const fList=[]
 const fRim=new T.TorusGeometry(.60,.042,8,20);addPart(fList,fRim,0x2b3036)
 const fHub=new T.CylinderGeometry(.09,.09,.12,10);fHub.rotateX(PI/2);addPart(fList,fHub,0xc8953b)
 for(let i=0;i<6;i++){
  const sp=new T.BoxGeometry(.045,1.16,.04);sp.rotateZ(i*PI/6);addPart(fList,sp,0x373d44)
 }
 const flyMesh=new T.Mesh(mergeList(fList),mats.iron)
 flyMesh.castShadow=true;flyPivot.add(flyMesh)

 // 1c. Two rotating bicycle crank & wooden pedal assemblies!
 const cranks=[]
 for(const side of [-1,1]){
  const cp=new T.Group()
  cp.position.set(side*CHURN_SPAN-side*.30,.46,0)
  churnGroup.add(cp)
  const kList=[]
  const gear=new T.CylinderGeometry(.20,.20,.035,14);gear.rotateX(PI/2);gear.translate(0,0,.22)
  addPart(kList,gear,0x3d434a)
  for(const pz of [-1,1]){
   const arm=new T.BoxGeometry(.035,.26,.03);arm.translate(0,pz*.12,pz*.24)
   addPart(kList,arm,0x2a2f35)
   const ped=new T.BoxGeometry(.12,.045,.14);ped.translate(0,pz*.24,pz*.31)
   addPart(kList,ped,0xc4955c)
  }
  cp.add(new T.Mesh(mergeList(kList),mats.iron))
  cranks.push(cp)
 }

 // 1d. Hanging swinging brass cowbell (pecked by Général Patate in Act 1!)
 const bellPivot=new T.Group()
 bellPivot.position.set(.02,1.16,2.14)
 churnGroup.add(bellPivot)
 const blList=[]
 const bCone=new T.CylinderGeometry(.055,.115,.22,6);bCone.translate(0,-.14,0)
 addPart(blList,bCone,0xdfa93e)
 const bLoop=new T.TorusGeometry(.035,.012,5,8);bLoop.translate(0,-.02,0)
 addPart(blList,bLoop,0x35393f)
 bellPivot.add(new T.Mesh(mergeList(blList),mats.brass))

 // 1e. Finish-outcome visual pop-ups (golden butter pat & snowy cream-foam puff!)
 const butterPat=new T.Mesh(new T.BoxGeometry(.36,.16,.24),new T.MeshStandardMaterial({color:0xf2cb57,roughness:.45}))
 butterPat.position.set(0,.46,0);butterPat.visible=false;churnGroup.add(butterPat)
 const foamPuff=new T.Group()
 foamPuff.position.set(0,2.12,0);foamPuff.visible=false;churnGroup.add(foamPuff)
 const foamMat=new T.MeshStandardMaterial({color:0xfaf6ec,roughness:.92})
 for(let i=0;i<5;i++){
  const s=new T.Mesh(new T.SphereGeometry(.18+(i%2)*.07,8,6),foamMat)
  s.position.set((i-2)*.11,i*.09,sin(i*2.1)*.08)
  foamPuff.add(s)
 }

 // =========================================================================
 // 2. ROADSIDE MILK-CAN STAND & FLYING COMEDY PROPS at (7.4, -2.6)
 // =========================================================================
 const standX=7.4,standZ=-2.6,standY=gnd(standX,standZ)
 const standGroup=new T.Group()
 standGroup.position.set(standX,standY,standZ)
 root.add(standGroup)

 const stWood=[],stGalv=[],stBrass=[]
 // Raised cedar dairy milk-can loading deck
 const deck=new T.BoxGeometry(2.45,.12,1.65);deck.translate(0,.78,0)
 addPart(stWood,deck,0x9e7448)
 for(const px of [-1.08,1.08])for(const pz of [-.68,.68]){
  const post=new T.BoxGeometry(.13,.86,.13);post.translate(px,.40,pz)
  addPart(stWood,post,0x735232)
 }
 // Back hitch rail & fence post holding Noëlla's straw sunhat!
 const hPost=new T.CylinderGeometry(.065,.075,1.52,7);hPost.translate(1.22,.76,.74)
 addPart(stWood,hPost,0x6e4f30)
 const hRail=new T.BoxGeometry(2.45,.09,.08);hRail.translate(0,1.22,-.74)
 addPart(stWood,hRail,0x85603a)

 // 4 stationary galvanized creamery milk cans + 1 centerpiece open-topped can
 const canPos=[[-.78,-.28],[-.22,-.34],[.38,-.24],[.82,.20],[-.32,.28]]
 for(let i=0;i<canPos.length;i++){
  const [cx,cz]=canPos[i]
  const body=new T.CylinderGeometry(.21,.22,.64,12);body.translate(cx,1.16,cz)
  const shld=new T.CylinderGeometry(.12,.21,.16,12);shld.translate(cx,1.56,cz)
  const neck=new T.CylinderGeometry(.12,.12,.14,12);neck.translate(cx,1.70,cz)
  addPart(stGalv,body,0xc4cdd4);addPart(stGalv,shld,0xb8c3cb);addPart(stGalv,neck,0xcad3da)
  if(i<4){
   const lid=new T.CylinderGeometry(.135,.135,.06,12);lid.translate(cx,1.79,cz)
   addPart(stBrass,lid,0xd6a141)
  }
 }
 standGroup.add(new T.Mesh(mergeList(stWood),mats.solid))
 standGroup.add(new T.Mesh(mergeList(stGalv),mats.galv))
 standGroup.add(new T.Mesh(mergeList(stBrass),mats.brass))

 // Animated flying brass milk-can lid (launches skyward in Act 0 & Act 2!)
 const flyingLid=new T.Group()
 flyingLid.position.set(-.32,1.80,.28)
 standGroup.add(flyingLid)
 const flG=[]
 const fDisk=new T.CylinderGeometry(.14,.14,.065,12)
 const fKnob=new T.TorusGeometry(.055,.014,5,8,PI);fKnob.translate(0,.04,0)
 addPart(flG,fDisk,0xe0ab44);addPart(flG,fKnob,0xc88e2e)
 flyingLid.add(new T.Mesh(mergeList(flG),mats.brass))

 // Animated Noëlla's straw sunhat with dusty-blue silk ribbon (flips off the post!)
 const strawHat=new T.Group()
 strawHat.position.set(1.22,1.54,.74)
 standGroup.add(strawHat)
 const hatG=[]
 const brim=new T.CylinderGeometry(.32,.34,.032,14);addPart(hatG,brim,0xe5c87b)
 const crown=new T.CylinderGeometry(.15,.18,.16,12);crown.translate(0,.09,0);addPart(hatG,crown,0xdec06e)
 const rib=new T.CylinderGeometry(.184,.184,.045,12);rib.translate(0,.04,0);addPart(hatG,rib,0x3c6280)
 strawHat.add(new T.Mesh(mergeList(hatG),mats.solid))

 // Animated tumbling enamel cream-pail beside the milk-can stand!
 const creamPail=new T.Group()
 creamPail.position.set(-1.32,.26,.42)
 standGroup.add(creamPail)
 const plG=[]
 const pBody=new T.CylinderGeometry(.21,.16,.44,12);addPart(plG,pBody,0xd8e0e6)
 const pRim=new T.TorusGeometry(.21,.018,6,14);pRim.rotateX(PI/2);pRim.translate(0,.22,0);addPart(plG,pRim,0x355773)
 const pMilk=new T.CylinderGeometry(.19,.19,.03,10);pMilk.translate(0,.16,0);addPart(plG,pMilk,0xfbf7eb)
 creamPail.add(new T.Mesh(mergeList(plG),mats.solid))

 // =========================================================================
 // 3. SCULPTED ARTICULATED TOULOUSE GANDER ("Général Patate")
 // =========================================================================
 const gander=new T.Group()
 root.add(gander)

 // Plump slate-grey & snow-white Toulouse feathered torso + classic keel dewlap + barred tail
 const gbList=[]
 const torso=new T.SphereGeometry(.34,16,12);torso.scale(.92,.82,1.38);torso.translate(0,.55,0)
 addPart(gbList,torso,0x7d848a)
 const chest=new T.SphereGeometry(.26,14,10);chest.scale(.94,.90,1.02);chest.translate(0,.53,.24)
 addPart(gbList,chest,0x91989e)
 const belly=new T.SphereGeometry(.28,14,10);belly.scale(.86,.68,1.14);belly.translate(0,.41,-.02)
 addPart(gbList,belly,0xf3f0e8)
 const tail=new T.ConeGeometry(.15,.38,10);tail.rotateX(-1.12);tail.translate(0,.62,-.50)
 addPart(gbList,tail,0xebe8df)
 const tailTip=new T.ConeGeometry(.10,.19,10);tailTip.rotateX(-1.12);tailTip.translate(0,.67,-.61)
 addPart(gbList,tailTip,0x494f54)
 const ganderBody=new T.Mesh(mergeList(gbList),mats.solid)
 ganderBody.castShadow=true;gander.add(ganderBody)

 // Articulated S-curved neck, head, crisp eye-rings, and hinged bright-orange serrated bill!
 const neckPivot=new T.Group()
 neckPivot.position.set(0,.68,.32)
 gander.add(neckPivot)
 const nkList=[]
 const nkLow=new T.CylinderGeometry(.088,.125,.38,12);nkLow.rotateX(.18);nkLow.translate(0,.16,.05)
 const nkHigh=new T.CylinderGeometry(.074,.090,.34,12);nkHigh.rotateX(-.12);nkHigh.translate(0,.44,.09)
 const head=new T.SphereGeometry(.118,12,10);head.scale(.92,.88,1.16);head.translate(0,.62,.11)
 const throat=new T.SphereGeometry(.072,10,8);throat.scale(.85,.95,1.05);throat.translate(0,.53,.15)
 addPart(nkList,nkLow,0x6e757c);addPart(nkList,nkHigh,0x636a72)
 addPart(nkList,head,0x585f66);addPart(nkList,throat,0x858d94)
 // Bright orange upper bill, knob & glossy dark eyes with crisp pale eye-rings
 const uBill=new T.ConeGeometry(.056,.23,10);uBill.rotateX(PI/2+.08);uBill.translate(0,.62,.28)
 addPart(nkList,uBill,0xe87a24)
 for(const ex of [-.086,.086]){
  const ring=new T.SphereGeometry(.030,8,6);ring.translate(ex,.65,.165)
  const eye=new T.SphereGeometry(.021,8,6);eye.translate(ex*1.04,.652,.178)
  addPart(nkList,ring,0xebe7de);addPart(nkList,eye,0x141518)
 }
 neckPivot.add(new T.Mesh(mergeList(nkList),mats.solid))
 // Lower hinged orange mandible that snaps open when honking!
 const jawPivot=new T.Group()
 jawPivot.position.set(0,.59,.20)
 neckPivot.add(jawPivot)
 const jawG=new T.ConeGeometry(.044,.19,8);jawG.rotateX(PI/2);jawG.translate(0,0,.08)
 jawPivot.add(new T.Mesh(paintGeo(jawG,0xd96b1c),mats.solid))

 // Hinged Left & Right Sculpted Feathered Flapping Wings (organic contoured ellipsoids + flight plumes!)
 const makeWing=side=>{
  const wp=new T.Group()
  wp.position.set(side*.26,.61,.04)
  gander.add(wp)
  const wList=[]
  const cov=new T.SphereGeometry(.26,12,8);cov.scale(.24,.66,1.38);cov.translate(side*.06,-.04,-.04)
  const edge=new T.SphereGeometry(.22,10,8);edge.scale(.18,.48,1.25);edge.translate(side*.09,-.08,-.10)
  addPart(wList,cov,0x858d94);addPart(wList,edge,0xedeae2)
  for(let f=0;f<4;f++){
   const pl=new T.ConeGeometry(.055,.32,6)
   pl.rotateX(-PI/2-.08-f*.06);pl.rotateZ(side*.12)
   pl.translate(side*(.08+f*.012),-.08-f*.028,-.22-f*.06)
   addPart(wList,pl,f%2?0x3e444a:0x555c63)
  }
  const wm=new T.Mesh(mergeList(wList),mats.solid)
  wm.castShadow=true;wp.add(wm)
  return wp
 }
 const wingL=makeWing(-1),wingR=makeWing(1)

 // Waddling bright-orange legs & webbed feet!
 const makeFoot=side=>{
  const fp=new T.Group()
  fp.position.set(side*.13,.32,0)
  gander.add(fp)
  const fList=[]
  const leg=new T.CylinderGeometry(.024,.022,.28,6);leg.translate(0,-.14,0)
  const web=new T.BoxGeometry(.13,.025,.18);web.translate(0,-.29,.05)
  addPart(fList,leg,0xe0701e);addPart(fList,web,0xe87a24)
  fp.add(new T.Mesh(mergeList(fList),mats.solid))
  return fp
 }
 const footL=makeFoot(-1),footR=makeFoot(1)

 // Bursting goose feathers floating in the air during chaos/ambushes!
 const feathers=new T.Group()
 feathers.visible=false
 root.add(feathers)
 const fQuills=[]
 for(let i=0;i<7;i++){
  const q=new T.Mesh(paintGeo(new T.BoxGeometry(.045,.18,.012),i%2?0xf5f2ea:0x7c838a),mats.solid)
  feathers.add(q);fQuills.push(q)
 }

 // =========================================================================
 // 4. SCULPTURAL HIGHWAY 64 CHURN-AND-GANDER IRON ARCH (ZERO fillText!)
 //    Standing proudly at (11.4, -6.4) facing Highway 64!
 // =========================================================================
 const archX=11.4,archZ=-6.4,archY=gnd(archX,archZ)
 const archGroup=new T.Group()
 archGroup.position.set(archX,archY,archZ)
 archGroup.rotation.y=-.28
 root.add(archGroup)

 const aStone=[],aIron=[],aBrass=[],aGalv=[]
 // Twin dry-laid granite stone footings + stacked galvanized milk-can piers!
 for(const side of [-1,1]){
  const px=side*1.58
  const ft=new T.BoxGeometry(.92,.72,.92);scaleBoxUVs(ft,.92,.72,.92,1.6)
  ft.translate(px,.30,0);addPart(aStone,ft,0xb9aca1)
  const canB=new T.CylinderGeometry(.28,.30,.72,12);canB.translate(px,1.02,0)
  addPart(aGalv,canB,0xc4cdd4)
  const post=new T.CylinderGeometry(.065,.078,3.65,8);post.translate(px,2.15,0)
  addPart(aIron,post,0x2a2f35)
  const cap=new T.SphereGeometry(.11,8,6);cap.translate(px,4.02,0)
  addPart(aBrass,cap,0xdca542)
 }
 // Forged-iron arched lintel & decorative scrollwork
 const archBar=new T.TorusGeometry(1.58,.065,8,20,PI)
 archBar.translate(0,2.85,0);addPart(aIron,archBar,0x2a2f35)
 const tieBar=new T.BoxGeometry(3.16,.07,.07);tieBar.translate(0,2.85,0)
 addPart(aIron,tieBar,0x343a42)
 // Wrought-iron corner scroll rings & finial spire beneath the weathervane
 for(const side of [-1,1]){
  const sc=new T.TorusGeometry(.22,.028,6,14);sc.translate(side*1.26,3.12,0)
  addPart(aIron,sc,0x30363d)
 }
 const spire=new T.CylinderGeometry(.024,.032,.36,8);spire.translate(0,4.54,0)
 addPart(aIron,spire,0x2a2f35)
 // Sleek beaten-copper flying gander weathervane crowning the arch (y = 4.78 m)!
 const vgBody=new T.SphereGeometry(.24,12,8);vgBody.scale(1.62,.70,.46);vgBody.translate(0,4.78,0)
 const vgTail=new T.ConeGeometry(.10,.26,7);vgTail.rotateZ(1.25);vgTail.translate(-.40,4.82,0)
 const vgNeck=new T.CylinderGeometry(.052,.078,.42,8);vgNeck.rotateZ(-.58);vgNeck.translate(.38,4.94,0)
 const vgHead=new T.SphereGeometry(.075,8,6);vgHead.translate(.56,5.08,0)
 const vgBill=new T.ConeGeometry(.038,.16,6);vgBill.rotateZ(-PI/2);vgBill.translate(.69,5.08,0)
 const vgWingL=new T.SphereGeometry(.24,10,6);vgWingL.scale(.72,1.25,.16);vgWingL.rotateZ(.36);vgWingL.rotateX(.34);vgWingL.translate(-.04,5.04,.11)
 const vgWingR=new T.SphereGeometry(.24,10,6);vgWingR.scale(.72,1.25,.16);vgWingR.rotateZ(.36);vgWingR.rotateX(-.34);vgWingR.translate(-.04,5.04,-.11)
 addPart(aBrass,vgBody,0xd6903a);addPart(aBrass,vgTail,0xc88030)
 addPart(aBrass,vgNeck,0xd6903a);addPart(aBrass,vgHead,0xde9a42);addPart(aBrass,vgBill,0xebb24d)
 addPart(aBrass,vgWingL,0xe29d42);addPart(aBrass,vgWingR,0xe29d42)

 archGroup.add(new T.Mesh(mergeList(aStone),mats.stone))
 archGroup.add(new T.Mesh(mergeList(aIron),mats.iron))
 archGroup.add(new T.Mesh(mergeList(aBrass),mats.brass))
 archGroup.add(new T.Mesh(mergeList(aGalv),mats.galv))

 // Giant suspended tilted brass-hooped butter-churn emblem rocking gently in the arch!
 const signChurn=new T.Group()
 signChurn.position.set(0,3.52,0)
 archGroup.add(signChurn)
 const scW=[],scB=[]
 const scCyl=new T.CylinderGeometry(.32,.32,.74,10);scCyl.rotateZ(.32);addPart(scW,scCyl,0xdcb786)
 for(const hy of [-.24,.24]){
  const hp=new T.TorusGeometry(.325,.024,6,14);hp.rotateX(PI/2);hp.translate(0,hy,0);hp.rotateZ(.32)
  addPart(scB,hp,0xe0ab44)
 }
 const scDash=new T.CylinderGeometry(.032,.032,.62,6);scDash.translate(0,.52,0);scDash.rotateZ(.32)
 addPart(scW,scDash,0x8c5f34)
 signChurn.add(new T.Mesh(mergeList(scW),mats.stave))
 signChurn.add(new T.Mesh(mergeList(scB),mats.brass))

 // Warm evening courtyard lantern pools & soft burning() halos
 const haloStandY=gnd(7.4,-2.6)
 const haloMesh=burning([
  ['halo',CHURN_X,churnY+2.55,CHURN_Z,1.9],
  ['halo',11.4,archY+3.45,-6.4,1.65],
  ['halo',7.4,haloStandY+1.95,-2.6,1.35]
 ])
 haloMesh.visible=false
 root.add(haloMesh)

 kit.lights.push(
  {x:CHURN_X,y:churnY+2.6,z:CHURN_Z,colour:0xffbe66,power:22,reach:22,on:g2=>(g2?.day??1)<.74?1:0},
  {x:11.4,y:archY+3.4,z:-6.4,colour:0xffb454,power:16,reach:18,on:g2=>(g2?.day??1)<.74?1:0}
 )

 // Live animation tick (gander 3-act comedy + tandem pedal churn + swaying emblem!)
 onKitTurn(kit,env=>{
  const stMap=env?.g?.w?.province?.sites?.state
  const wTime=env?.g?.w?.time??env?.t??0
  const night=env?.night!=null?env.night:(isNight(wTime)?1:0)
  haloMesh.visible=night>.08
  const chaosAt=stMap?.[VEUVE_CREAMERY_ID+'.gagChaosAt']??-999
  const chaos=chaosAt+30>wTime?(stMap?.[VEUVE_CREAMERY_ID+'.gagLevel']||1):0

  // 1. Live 3-act Général Patate yard comedy!
  const gag=veuveGanderGagState(wTime,chaos)
  const gy=gnd(gag.gx,gag.gz)+gag.gy
  gander.position.set(gag.gx,gy,gag.gz)
  gander.rotation.set(0,gag.gyaw,gag.waddle*.42)
  neckPivot.rotation.x=.22+gag.neckStretch*.95
  jawPivot.rotation.x=gag.billOpen*.55
  wingL.rotation.z=-.14-gag.wingFlap*1.12
  wingR.rotation.z=.14+gag.wingFlap*1.12
  footL.rotation.x=gag.waddle*1.8
  footR.rotation.x=-gag.waddle*1.8

  // Flying brass milk-can lid, straw sunhat, cream-pail & swinging churn cowbell
  flyingLid.position.set(-.32,1.80+gag.lidHop,.28)
  flyingLid.rotation.set(gag.lidSpin,gag.lidSpin*.7,0)
  strawHat.position.set(1.22,1.54+gag.hatHop,.74)
  strawHat.rotation.set(gag.hatSpin*.6,gag.hatSpin,gag.hatSpin*.35)
  creamPail.position.set(-1.32-gag.pailTilt*.28,.26-min(.08,gag.pailTilt*.08),.42)
  creamPail.rotation.set(0,gag.pailRoll,gag.pailTilt*1.45)
  bellPivot.rotation.z=gag.bellSwing

  // Bursting floating feathers during ambush / escalation
  if(gag.featherBurst>.05){
   feathers.visible=true
   feathers.position.set(gag.gx,gy+.72,gag.gz)
   for(let i=0;i<fQuills.length;i++){
    const ang=i*(PI*2/fQuills.length)+wTime*2.4
    const rad=.35+gag.featherBurst*(.55+(i%3)*.22)
    fQuills[i].position.set(cos(ang)*rad,sin(ang*1.7+i)*.35+gag.featherBurst*.55,sin(ang)*rad)
    fQuills[i].rotation.set(wTime*4+i,ang,wTime*3)
   }
  }else{
   feathers.visible=false
  }

  // 2. Tandem Pedal Butter-Churn live rotation & finish pop-ups!
  const chSt=stMap?.[VEUVE_CREAMERY_ID+'.churn']
  const cp=churnPos(chSt,wTime)
  const idleSway=cp.active?0:sin(wTime*.6)*.04
  drumPivot.rotation.x=cp.drum+idleSway
  flyPivot.rotation.z=-cp.flywheel
  cranks[0].rotation.z=-cp.crank
  cranks[1].rotation.z=cp.crank
  const freshDone=Boolean(cp.done&&(wTime-cp.doneAt)<9.5)
  butterPat.visible=Boolean(freshDone&&(cp.outcome==='golden-print'||cp.outcome==='gander-verdict'))
  foamPuff.visible=Boolean(freshDone&&(cp.outcome==='foam-volcano'||cp.outcome==='buttermilk-geyser'))
  if(foamPuff.visible){
   const pulse=1+sin(wTime*6)*.08
   foamPuff.scale.set(pulse,pulse,pulse)
  }

  // 3. Roadside suspended butter-churn emblem rocking gently in Highway 64 breeze
  signChurn.rotation.z=sin(wTime*1.35)*.09
 })
})

// Cheap distant LOD stand-in for the whole creamery (<= 3 draws via Mason)
export function distantVeuveGanderCreamery(b,s){
 if(s.id!==VEUVE_CREAMERY_ID)return
 // Dry-Corner Stone & Board Dairy silhouette with slate-blue tin mansard + tall chimney
 const m1=b.at(-10.2,0,-2.4,1.57)
 m1.box('boardwood',0xdcd5c4,-3.1,2.0,0,3.2,3.7,6.2)
 m1.box('granite',0xb9aca1,1.6,1.8,-1.2,6.2,3.4,3.6)
 m1.box('slate',0x4a6173,0,4.5,0,9.6,1.8,6.6)
 m1.box('granite',0xb5a799,2.4,3.8,1.4,1.2,7.0,1.2)
 // Octagonal conical-roofed Spring-House
 const m2=b.at(-6.2,0,10.6,1.40)
 m2.round('granite',0xb9aca1,0,1.2,0,3.1,2.4,3.1,8)
 m2.round('oak',0x635344,0,4.2,0,3.4,2.8,0.1,8)
 // Central Tandem Pedal Butter-Churn & Highway 64 Iron Arch
 const m3=b.at(CHURN_X,0,CHURN_Z,0)
 m3.box('boardwood',0x5a785d,0,.9,0,3.2,1.4,1.4)
 m3.round('oak',0xc8955c,0,1.5,0,.6,1.1,.6,8)
 const m4=b.at(11.4,0,-6.4,-.28)
 m4.box('plain',0x2a2f35,-1.6,2.0,0,.18,4.0,.18)
 m4.box('plain',0x2a2f35,1.6,2.0,0,.18,4.0,.18)
 m4.box('plain',0x2a2f35,0,3.8,0,3.4,.18,.18)
}
