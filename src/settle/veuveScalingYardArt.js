// Bespoke WebGPU colour art for Veuve River Scaling Yard & Culler's Shanty
// ("Chantier de Mesurage de la Veuve") on Highway 64 North (-16242, -15025):
// - Tall 9.4 m pivoting timber boom-crane hoist swinging a massive broadaxe-hewn
//   squared waney-pine export baulk on taut steel cable & iron timber-dogs
// - Raised cant-hook scaling rollway & tiered squared waney-pine baulk stacks
// - Riveted iron Culler's Branding Brazier with live burning(blaze(...)) fire
//   and cherry-red glowing V-R iron timber brands
// - Enterable bright whitewashed board-and-batten Crown Culler's Shanty &
//   Halle aux Poutres Scale House with slate-blue trim & timber crib piers
// - Roadside wooden Teamsters' Weigh-Scale Platform & brass balance-beam box
// - Shared src/settle/yard.js ground blending (broadaxe chips, curving wagon
//   wheelRuts & merged shallow rainwater yardPools; zero beige sheet!)
// - 16-worker midday / 8-worker evening throng using 100% real propGrips props.
import * as T from 'three'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import {VEUVE_YARD_ID,veuveHoistState} from '../../shared/settle/veuveScalingYard.js'
import {registerBuilding,registerProp} from './registry.js'
import {burning,blaze} from '../flames.js'
import {yardApron,yardMaterial,wheelRut,yardPool} from './yard.js'
import {seeded} from '../../shared/rules.js'
import {outfit} from '../wardrobe.js'

const {sin,cos,abs,min,max,hypot,atan2,PI}=Math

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

function scaleBoxUVs(g,w,h,d,tile=2.4){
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

function scaleCylUVs(g,rMid,h,tile=2.4){
 const uv=g.attributes.uv,nrm=g.attributes.normal
 if(!uv||!nrm)return
 const circ=2*PI*rMid
 for(let i=0;i<uv.count;i++){
  if(abs(nrm.getY(i))>.7){
   uv.setXY(i,uv.getX(i)*(rMid*2/tile),uv.getY(i)*(rMid*2/tile))
  }else{
   uv.setXY(i,uv.getX(i)*(circ/tile),uv.getY(i)*(h/tile))
  }
 }
}

function addBox(list,w,h,d,x,y,z,hex,ry=0,rx=0,rz=0,tile=2.4){
 const g=new T.BoxGeometry(w,h,d)
 scaleBoxUVs(g,w,h,d,tile)
 if(rx)g.rotateX(rx)
 if(rz)g.rotateZ(rz)
 if(ry)g.rotateY(ry)
 g.translate(x,y,z)
 addPart(list,g,hex)
}

function addCyl(list,rt,rb,h,x,y,z,hex,seg=10,rx=0,ry=0,rz=0,tile=2.4){
 const g=new T.CylinderGeometry(rt,rb,h,seg)
 scaleCylUVs(g,(rt+rb)*.5,h,tile)
 if(rx)g.rotateX(rx)
 if(rz)g.rotateZ(rz)
 if(ry)g.rotateY(ry)
 g.translate(x,y,z)
 addPart(list,g,hex)
}

function beamGeo(a,b,r0,r1=r0,seg=8){
 const vA=new T.Vector3(...a),vB=new T.Vector3(...b)
 const dir=vB.clone().sub(vA)
 const len=dir.length()
 if(len<1e-4)return new T.CylinderGeometry(r1,r0,.01,seg)
 const g=new T.CylinderGeometry(r1,r0,len,seg)
 const q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),dir.normalize())
 g.applyQuaternion(q)
 g.translate((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2)
 return g
}

function addGableTriangles(list,W,D,roofH,cx,baseY,cz,hex,alongZ=false){
 const hw=W/2,hd=D/2
 const mkTri=(verts,uvs)=>{
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.BufferAttribute(new Float32Array(verts),3))
  g.setAttribute('uv',new T.BufferAttribute(new Float32Array(uvs),2))
  g.computeVertexNormals()
  addPart(list,g,hex)
 }
 if(!alongZ){
  mkTri([cx-hw,baseY,cz+hd,cx+hw,baseY,cz+hd,cx,baseY+roofH,cz+hd],[0,0,W/2.4,0,hw/2.4,roofH/2.4])
  mkTri([cx+hw,baseY,cz+hd,cx-hw,baseY,cz+hd,cx,baseY+roofH,cz+hd],[0,0,W/2.4,0,hw/2.4,roofH/2.4])
  mkTri([cx+hw,baseY,cz-hd,cx-hw,baseY,cz-hd,cx,baseY+roofH,cz-hd],[0,0,W/2.4,0,hw/2.4,roofH/2.4])
  mkTri([cx-hw,baseY,cz-hd,cx+hw,baseY,cz-hd,cx,baseY+roofH,cz-hd],[0,0,W/2.4,0,hw/2.4,roofH/2.4])
 }else{
  mkTri([cx+hw,baseY,cz-hd,cx+hw,baseY,cz+hd,cx+hw,baseY+roofH,cz],[0,0,D/2.4,0,hd/2.4,roofH/2.4])
  mkTri([cx+hw,baseY,cz+hd,cx+hw,baseY,cz-hd,cx+hw,baseY+roofH,cz],[0,0,D/2.4,0,hd/2.4,roofH/2.4])
  mkTri([cx-hw,baseY,cz+hd,cx-hw,baseY,cz-hd,cx-hw,baseY+roofH,cz],[0,0,D/2.4,0,hd/2.4,roofH/2.4])
  mkTri([cx-hw,baseY,cz-hd,cx-hw,baseY,cz+hd,cx-hw,baseY+roofH,cz],[0,0,D/2.4,0,hd/2.4,roofH/2.4])
 }
}

function addGableRoof(list,W,D,roofH,cx,baseY,cz,hex,overhang=.42){
 const hw=W/2+overhang
 const slopeLen=hypot(hw,roofH)+.12
 const angle=atan2(roofH,hw)
 const midX=hw/2,midY=baseY+roofH/2+.05
 const fullD=D+overhang*2
 addBox(list,slopeLen,.14,fullD,cx-midX,midY,cz,hex,0,0,angle,2.2)
 addBox(list,slopeLen,.14,fullD,cx+midX,midY,cz,hex,0,0,-angle,2.2)
 addBox(list,.22,.18,fullD+.12,cx,baseY+roofH+.08,cz,0x38444e,0,0,0,2.2)
}

function mergeParts(list){
 const valid=list.filter(Boolean)
 const merged=mergeGeometries(valid,false)
 for(const g of valid)g.dispose()
 return merged
}

function onKitTurn(kit,fn){
 if(kit.onTick){kit.onTick(fn);return}
 const prev=kit.turn
 kit.turn=prev?(env)=>{prev(env);fn(env)}:fn
}

function onKitClose(kit,fn){
 const prev=kit.close
 kit.close=prev?()=>{prev();fn()}:fn
}

// ── Distinct Veuve Scaling Yard Materials (whitewashed board-and-batten,
//    slate-blue trim, broadaxe-hewn pale waney pine, ZERO pebble wallpaper!) ─
let _whitewashMat=null
function sharedWhitewashBoardMat(){
 if(_whitewashMat)return _whitewashMat
 const rng=makeRng(9201)
 // Bright weathered cream-whitewashed vertical board-and-batten siding
 const tex=makeCanvasTex(512,512,(ctx,W,H)=>{
  ctx.fillStyle='#ded8c8'
  ctx.fillRect(0,0,W,H)
  const cols=12,cw=W/cols
  for(let c=0;c<cols;c++){
   const x=c*cw
   const shade=rng()<.5?'rgba(248,244,234,0.16)':'rgba(176,168,152,0.14)'
   ctx.fillStyle=shade
   ctx.fillRect(x,0,cw,H)
   // Vertical batten strip + crisp shadow edge
   ctx.fillStyle='rgba(72,68,62,0.34)'
   ctx.fillRect(x,0,3.5,H)
   ctx.fillStyle='rgba(255,252,244,0.30)'
   ctx.fillRect(x+3.5,0,5.5,H)
   ctx.fillStyle='rgba(84,78,70,0.22)'
   ctx.fillRect(x+9,0,2,H)
   // Soft weathered wood grain showing faintly through lime whitewash
   for(let k=0;k<18;k++){
    ctx.fillStyle=rng()<.5?'rgba(148,138,122,0.12)':'rgba(255,252,245,0.10)'
    ctx.fillRect(x+rng()*cw,rng()*H,1.8,36+rng()*110)
   }
  }
  // Subtle damp rain-splash darkening along bottom sill edge
  const bot=ctx.createLinearGradient(0,H*.78,0,H)
  bot.addColorStop(0,'rgba(92,84,74,0)')
  bot.addColorStop(1,'rgba(78,70,60,0.26)')
  ctx.fillStyle=bot
  ctx.fillRect(0,H*.78,W,H*.22)
 },[1,1])
 _whitewashMat=new T.MeshStandardMaterial({map:tex,roughness:.88,metalness:.02,vertexColors:true})
 return _whitewashMat
}

let _waneyPineMat=null
function sharedWaneyPineMat(){
 if(_waneyPineMat)return _waneyPineMat
 const rng=makeRng(9221)
 // Broadaxe-hewn pale tan white-pine flats (cool natural export pine, ZERO orange!)
 const tex=makeCanvasTex(512,512,(ctx,W,H)=>{
  ctx.fillStyle='#c4b49a'
  ctx.fillRect(0,0,W,H)
  // Long straight white-pine grain fibers
  for(let i=0;i<1100;i++){
   ctx.fillStyle=rng()<.5?'rgba(142,126,102,0.20)':'rgba(226,214,192,0.18)'
   ctx.fillRect(rng()*W,rng()*H,40+rng()*130,1.5+rng()*2)
  }
  // Diagonal broadaxe hewing score marks across the squared timber face
  ctx.strokeStyle='rgba(92,80,64,0.16)'
  ctx.lineWidth=2
  for(let x=0;x<W;x+=28){
   ctx.beginPath()
   ctx.moveTo(x,0)
   ctx.lineTo(x+14,H)
   ctx.stroke()
  }
  // Silvery-brown bark bevel strips along top/bottom waney corners
  ctx.fillStyle='rgba(98,88,76,0.58)'
  ctx.fillRect(0,0,W,26)
  ctx.fillRect(0,H-26,W,26)
 },[1,1])
 _waneyPineMat=new T.MeshStandardMaterial({map:tex,roughness:.89,metalness:.02,vertexColors:true})
 return _waneyPineMat
}

let _timberMat=null
function sharedTimberFrameMat(){
 if(_timberMat)return _timberMat
 const rng=makeRng(9241)
 const tex=makeCanvasTex(512,512,(ctx,W,H)=>{
  ctx.fillStyle='#8c7e6e'
  ctx.fillRect(0,0,W,H)
  for(let i=0;i<800;i++){
   ctx.fillStyle=rng()<.5?'rgba(56,48,40,0.20)':'rgba(192,182,166,0.15)'
   ctx.fillRect(rng()*W,rng()*H,3+rng()*4,32+rng()*100)
  }
 },[1,1])
 _timberMat=new T.MeshStandardMaterial({map:tex,roughness:.90,metalness:.02,vertexColors:true})
 return _timberMat
}

let _slateShingleMat=null
function sharedSlateShingleMat(){
 if(_slateShingleMat)return _slateShingleMat
 const rng=makeRng(9261)
 const tex=makeCanvasTex(512,512,(ctx,W,H)=>{
  ctx.fillStyle='#565e66'
  ctx.fillRect(0,0,W,H)
  const rows=14,rh=H/rows
  for(let r=0;r<rows;r++){
   let x=(r%2)*18
   while(x<W){
    const sw=28+rng()*20
    const v=74+((rng()*30)|0)
    ctx.fillStyle=`rgb(${v-2},${v+2},${v+8})`
    ctx.fillRect(x,r*rh,sw-2,rh-2)
    ctx.fillStyle='rgba(20,24,28,0.42)'
    ctx.fillRect(x,(r+1)*rh-3,sw,3)
    x+=sw
   }
  }
 },[1,1])
 _slateShingleMat=new T.MeshStandardMaterial({map:tex,roughness:.90,metalness:.04,vertexColors:true})
 return _slateShingleMat
}

let _ironMat=null
function sharedIronMat(){
 if(_ironMat)return _ironMat
 _ironMat=new T.MeshStandardMaterial({color:0xffffff,roughness:.50,metalness:.74,vertexColors:true})
 return _ironMat
}

let _brassMat=null
function sharedBrassMat(){
 if(_brassMat)return _brassMat
 _brassMat=new T.MeshStandardMaterial({color:0xffffff,roughness:.30,metalness:.85,vertexColors:true})
 return _brassMat
}

let _paintMat=null
function sharedPaintedWoodMat(){
 if(_paintMat)return _paintMat
 _paintMat=new T.MeshStandardMaterial({color:0xffffff,roughness:.78,metalness:.04,vertexColors:true})
 return _paintMat
}

function makeSoftSmokeTex(r=230,g=228,b=224){
 return makeCanvasTex(128,128,(ctx,W,H)=>{
  const grad=ctx.createRadialGradient(W/2,H/2,6,W/2,H/2,W*.48)
  grad.addColorStop(0,`rgba(${r},${g},${b},0.62)`)
  grad.addColorStop(.52,`rgba(${r},${g},${b},0.28)`)
  grad.addColorStop(1,`rgba(${r},${g},${b},0)`)
  ctx.fillStyle=grad;ctx.fillRect(0,0,W,H)
 })
}

// ── Shared yard.js Ground Blending (damp pine-bark, broadaxe chip scatter,
//    curving teamster wheelRuts off Hwy 64 & merged shallow yardPools!) ──────
function buildVeuveYard(host,ground,disposables){
 const rng=makeRng(9281)
 const tex=makeCanvasTex(512,512,(ctx,W,H)=>{
  ctx.fillStyle='#6c6154'
  ctx.fillRect(0,0,W,H)
  // Damp pine bark strips, broadaxe pale wood chips & pebbled clay grit
  for(let i=0;i<6000;i++){
   const pick=rng()
   ctx.fillStyle=pick<.34?'rgba(58,48,38,0.34)'
    :pick<.68?'rgba(156,138,112,0.30)'
    :'rgba(202,184,152,0.26)'
   ctx.fillRect(rng()*W,rng()*H,2+rng()*5,1.5+rng()*3)
  }
  // Map yard region x in [-15..+15] (w=30), z in [-14..+14] (d=28)
  const toU=x=>((x+15)/30)*W
  const toV=z=>((z+14)/28)*H
  // Bright broadaxe wood-chip scatter around the scaling rollway (3.2, -1.2)
  const chips=ctx.createRadialGradient(toU(3.2),toV(-1.2),12,toU(3.2),toV(-1.2),125)
  chips.addColorStop(0,'rgba(198,178,144,0.52)')
  chips.addColorStop(.55,'rgba(158,138,108,0.24)')
  chips.addColorStop(1,'rgba(120,104,84,0)')
  ctx.fillStyle=chips;ctx.fillRect(0,0,W,H)
  // Charcoal scorch ring beneath the branding-iron brazier (2.8, -4.2)
  const ash=ctx.createRadialGradient(toU(3.2),toV(-5.4),4,toU(3.2),toV(-5.4),42)
  ash.addColorStop(0,'rgba(30,28,26,0.74)')
  ash.addColorStop(.6,'rgba(52,48,44,0.32)')
  ash.addColorStop(1,'rgba(68,62,54,0)')
  ctx.fillStyle=ash;ctx.fillRect(0,0,W,H)

  // Curving freight-wagon wheelRuts turning off Highway 64 (x = +14.2) over
  // the roadside weigh-scale (11.8, -1.5) into the boom-crane & scale-house yard
  ctx.strokeStyle='#3d342b'
  ctx.lineCap='round'
  for(const side of [-1,1]){
   const off=side*11.5
   ctx.lineWidth=11
   ctx.beginPath()
   ctx.moveTo(toU(14.8),toV(-1.5)+off)
   ctx.bezierCurveTo(toU(9.5),toV(-1.5)+off,toU(4.5),toV(1.2)+off,toU(-4.2),toV(4.2)+off)
   wheelRut(ctx,side)
   ctx.lineWidth=10
   ctx.beginPath()
   ctx.moveTo(toU(14.6),toV(-4.5)+off)
   ctx.bezierCurveTo(toU(8.2),toV(-3.2)+off,toU(1.5),toV(-4.8)+off,toU(-6.5),toV(-4.2)+off)
   wheelRut(ctx,side+2)
  }
 })
 const apronGeo=yardApron(ground,30,28,0,0,0)
 const apronMat=yardMaterial({map:tex,roughness:.95,metalness:.02})
 const apronMesh=new T.Mesh(apronGeo,apronMat)
 apronMesh.receiveShadow=true
 host.add(apronMesh)
 disposables.push(tex,apronGeo,apronMat)

 // Single merged mesh for 3 shallow rainwater yardPools (1 draw!)
 const poolGeos=[]
 for(const [px,pz,pw,pd,ang] of [
  [6.8,-6.2,2.6,1.6,.24],
  [-4.6,2.2,2.4,1.5,-.32],
  [4.4,6.4,2.5,1.6,.42]
 ]){
  poolGeos.push(yardPool(ground,px,pz,pw,pd,ang))
 }
 const mergedPools=mergeGeometries(poolGeos,false)
 for(const g of poolGeos)g.dispose()
 const poolMat=new T.MeshStandardMaterial({
  color:0x4b5c68,roughness:.10,metalness:.46,transparent:true,opacity:.72,
  depthWrite:false,vertexColors:true,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2
 })
 const pm=new T.Mesh(mergedPools,poolMat)
 pm.receiveShadow=true
 host.add(pm)
 disposables.push(mergedPools,poolMat)
}

// ── Custom Enterable Building 1: Bureau du Trieur (Whitewashed Culler's Shanty) ─
function drawVeuveCullersShanty(kit,bldg,y){
 bldg._yard=null
 const W=8.2,D=5.8,hw=W/2,hd=D/2,wallH=3.05,roofH=2.15,plinthH=.16
 const g=new T.Group()
 g.position.set(bldg.x,y,bldg.z)
 g.rotation.y=bldg.a||0
 const wallParts=[],trimParts=[],woodParts=[],roofParts=[],ironParts=[],glowParts=[],brassParts=[]

 const doorW=1.28,doorH=2.16
 // Rough-hewn timber crib piers + flush interior plank floor + wide covered front porch (+Z)
 for(const px of [-hw+.4,0,hw-.4]){
  for(const pz of [-hd+.4,hd-.4,hd+2.10]){
   addBox(woodParts,.52,.36,.52,px,.04,pz,0x64584c)
  }
 }
 addBox(woodParts,W+.14,.18,D+.14,0,plinthH-.04,0,0x92826e)
 addBox(woodParts,W+.22,.16,2.28,0,plinthH-.04,hd+1.14,0x988874)

 // Bright whitewashed board-and-batten walls with open front doorway (+Z)
 addBox(wallParts,W,wallH,.30,0,plinthH+wallH/2,-hd+.15,0xf8f5ec,0,0,0,2.2)
 addBox(wallParts,.30,wallH,D,-hw+.15,plinthH+wallH/2,0,0xf4f0e6,0,0,0,2.2)
 addBox(wallParts,.30,wallH,D,hw-.15,plinthH+wallH/2,0,0xf4f0e6,0,0,0,2.2)
 const sideW=(W-doorW)/2
 addBox(wallParts,sideW,wallH,.30,-hw+sideW/2,plinthH+wallH/2,hd-.15,0xfbf8f0,0,0,0,2.2)
 addBox(wallParts,sideW,wallH,.30,hw-sideW/2,plinthH+wallH/2,hd-.15,0xfbf8f0,0,0,0,2.2)
 addBox(wallParts,doorW+.24,wallH-doorH,.30,0,plinthH+doorH+(wallH-doorH)/2,hd-.15,0xf8f5ec,0,0,0,2.2)

 // Crisp slate-blue corner boards, door surround, porch posts & railings!
 for(const sx of [-hw+.06,hw-.06]){
  for(const sz of [-hd+.06,hd-.06]){
   addBox(trimParts,.18,wallH+.04,.18,sx,plinthH+wallH/2,sz,0x3c5264)
  }
 }
 addBox(trimParts,.16,doorH,.34,-doorW/2-.06,plinthH+doorH/2,hd-.14,0x3c5264)
 addBox(trimParts,.16,doorH,.34,doorW/2+.06,plinthH+doorH/2,hd-.14,0x3c5264)
 addBox(trimParts,doorW+.32,.16,.34,0,plinthH+doorH+.06,hd-.14,0x3c5264)
 // Open timber door swung inward
 addBox(trimParts,doorW-.06,doorH-.06,.08,doorW/2-.16,plinthH+doorH/2,hd-.70,0x44586a,.92)
 for(const px of [-hw+.28,-1.35,1.35,hw-.28]){
  addBox(trimParts,.17,wallH,.17,px,plinthH+wallH/2,hd+2.14,0x3c5264)
 }
 addBox(trimParts,W+.28,.18,.18,0,plinthH+wallH-.04,hd+2.14,0x3c5264)
 addBox(trimParts,hw-1.55,.09,.09,-hw/2-.68,plinthH+.92,hd+2.14,0x485e70)
 addBox(trimParts,hw-1.55,.09,.09,hw/2+.68,plinthH+.92,hd+2.14,0x485e70)
 // Porch rack displaying spare brass-hinged scaling rules!
 addBox(woodParts,1.45,.10,.34,2.15,plinthH+.96,hd+1.82,0x9e886c)
 for(let i=0;i<3;i++){
  addBox(brassParts,.92,.025,.05,2.15,plinthH+1.03,hd+1.72+i*.10,0xd6ae4e)
 }

 // Porch awning, double-sided whitewashed gable triangles & slate-grey cedar-shake roof
 addBox(roofParts,W+.68,.12,2.62,0,plinthH+wallH+.14,hd+1.22,0x58626b,0,.18,0,2.1)
 addGableTriangles(wallParts,W,D,roofH,0,plinthH+wallH,0,0xf2ede2)
 addGableRoof(roofParts,W,D,roofH,0,plinthH+wallH,0,0x5a646e,.44)
 // Tall cast-iron stovepipe climbing through roof
 addCyl(ironParts,.15,.16,2.55,-2.15,plinthH+wallH+roofH+.42,-.35,0x2a2c30,10)
 addCyl(ironParts,.26,.15,.16,-2.15,plinthH+wallH+roofH+1.72,-.35,0x24262a,10)

 // Interior Crown grading desk, brass caliper, chalk-slates & pot-bellied stove
 addBox(woodParts,2.45,.82,.92,1.65,plinthH+.41,-.35,0x9c8468)
 addBox(brassParts,.85,.04,.06,1.65,plinthH+.85,-.22,0xd8b050)
 addBox(ironParts,.82,.92,.74,-2.15,plinthH+.46,-.35,0x282a2e)

 // Mullioned glowing windows with slate-blue frames
 for(const wx of [-2.42,2.42]){
  addBox(trimParts,1.16,1.16,.14,wx,plinthH+1.66,hd-.02,0x3c5264)
  addBox(glowParts,.94,.94,.06,wx,plinthH+1.66,hd+.04,0xffd688)
  addBox(trimParts,.05,.96,.08,wx,plinthH+1.66,hd+.06,0x344858)
  addBox(trimParts,.96,.05,.08,wx,plinthH+1.66,hd+.06,0x344858)
 }
 for(const sx of [-hw-.02,hw+.02]){
  addBox(trimParts,.14,1.12,1.12,sx,plinthH+1.66,.1,0x3c5264)
  addBox(glowParts,.06,.92,.92,sx+(sx>0?.05:-.05),plinthH+1.66,.1,0xffd688)
 }
 // Porch lantern bracket
 addBox(ironParts,.06,.06,.46,-1.35,plinthH+2.64,hd+2.14,0x2b2d30)
 addCyl(ironParts,.11,.09,.24,-1.35,plinthH+2.42,hd+2.34,0x2b2d30,8)

 // Crisp bilingual fascia signboard (slate-blue border on cream!)
 const signTex=makeCanvasTex(512,112,(ctx,SW,SH)=>{
  ctx.fillStyle='#f4f0e4';ctx.fillRect(0,0,SW,SH)
  ctx.strokeStyle='#2f4556';ctx.lineWidth=7;ctx.strokeRect(5,5,SW-10,SH-10)
  ctx.fillStyle='#1f3140';ctx.font='bold 32px Georgia,serif';ctx.textAlign='center'
  ctx.fillText('BUREAU DU TRIEUR',SW/2,52)
  ctx.font='19px Georgia,serif';ctx.fillStyle='#455c6e'
  ctx.fillText('VEUVE CROWN CULLER’S SHANTY · SCALE',SW/2,88)
 })
 const signMat=new T.MeshStandardMaterial({map:signTex,roughness:.82})
 const signGeo=new T.BoxGeometry(4.6,.78,.09)
 const signMesh=new T.Mesh(signGeo,signMat)
 signMesh.position.set(0,plinthH+wallH+.62,hd+2.08)
 g.add(signMesh)

 const glowMat=new T.MeshStandardMaterial({
  color:0xffe4a8,emissive:0xffae46,emissiveIntensity:.34,roughness:.35,vertexColors:true
 })
 const wallMesh=new T.Mesh(mergeParts(wallParts),sharedWhitewashBoardMat())
 const trimMesh=new T.Mesh(mergeParts(trimParts),sharedPaintedWoodMat())
 const woodMesh=new T.Mesh(mergeParts(woodParts),sharedTimberFrameMat())
 const roofMesh=new T.Mesh(mergeParts(roofParts),sharedSlateShingleMat())
 const ironMesh=new T.Mesh(mergeParts(ironParts),sharedIronMat())
 const brassMesh=new T.Mesh(mergeParts(brassParts),sharedBrassMat())
 const glowMesh=new T.Mesh(mergeParts(glowParts),glowMat)
 for(const m of [wallMesh,trimMesh,woodMesh,roofMesh])m.castShadow=m.receiveShadow=true
 g.add(wallMesh,trimMesh,woodMesh,roofMesh,ironMesh,brassMesh,glowMesh)
 kit.root.add(g)

 const smokeTex=makeSoftSmokeTex(234,230,224)
 const pipePuffs=[]
 for(let i=0;i<4;i++){
  const sm=new T.SpriteMaterial({map:smokeTex,transparent:true,opacity:0,depthWrite:false})
  const sp=new T.Sprite(sm)
  g.add(sp)
  pipePuffs.push({sp,sm,phase:i/4})
 }

 onKitTurn(kit,env=>{
  const wTime=env?.g?.w?.time??env?.t??0
  const night=env?.night!=null?env.night:max(0,min(1,1-(env?.day??1)*1.4))
  glowMat.emissiveIntensity=.30+night*1.25
  for(const p of pipePuffs){
   const u=(wTime*.12+p.phase)%1
   p.sp.position.set(-2.15+u*1.5,plinthH+wallH+roofH+1.90+u*3.2,-.35+u*.6)
   const sc=.55+u*1.5
   p.sp.scale.set(sc,sc,1)
   p.sm.opacity=sin(u*PI)*.25*(1-night*.22)
  }
 })

 onKitClose(kit,()=>{
  wallMesh.geometry.dispose();trimMesh.geometry.dispose();woodMesh.geometry.dispose()
  roofMesh.geometry.dispose();ironMesh.geometry.dispose();brassMesh.geometry.dispose()
  glowMesh.geometry.dispose();glowMat.dispose()
  signGeo.dispose();signMat.dispose();signTex.dispose();smokeTex.dispose()
  for(const p of pipePuffs)p.sm.dispose()
 })
}

// ── Custom Enterable Building 2: Halle aux Poutres (Scale & Tool House) ──────
function drawVeuveScaleHouse(kit,bldg,y){
 bldg._yard=null
 const W=7.8,D=5.6,hw=W/2,hd=D/2,wallH=2.95,roofH=1.95,plinthH=.14
 const g=new T.Group()
 g.position.set(bldg.x,y,bldg.z)
 g.rotation.y=bldg.a||0
 const wallParts=[],trimParts=[],woodParts=[],roofParts=[],ironParts=[],glowParts=[]

 const bayW=2.6,bayH=2.32,sideW=(W-bayW)/2
 addBox(woodParts,W+.14,.16,D+.14,0,plinthH-.03,0,0x8e806e)
 addBox(woodParts,W+.18,.14,1.95,0,plinthH-.03,hd+.98,0x948674)

 // Whitewashed board-and-batten walls with wide open tool-bay (+Z)
 addBox(wallParts,W,wallH,.28,0,plinthH+wallH/2,-hd+.14,0xf4efe4,0,0,0,2.2)
 addBox(wallParts,.28,wallH,D,-hw+.14,plinthH+wallH/2,0,0xf0ebe0,0,0,0,2.2)
 addBox(wallParts,.28,wallH,D,hw-.14,plinthH+wallH/2,0,0xf0ebe0,0,0,0,2.2)
 addBox(wallParts,sideW,wallH,.28,-hw+sideW/2,plinthH+wallH/2,hd-.14,0xf6f2e8,0,0,0,2.2)
 addBox(wallParts,sideW,wallH,.28,hw-sideW/2,plinthH+wallH/2,hd-.14,0xf6f2e8,0,0,0,2.2)
 addBox(wallParts,bayW+.24,wallH-bayH,.28,0,plinthH+bayH+(wallH-bayH)/2,hd-.14,0xf4efe4,0,0,0,2.2)

 // Slate-blue trim, double barn doors swung wide open, & porch overhang
 for(const sx of [-hw+.06,hw-.06]){
  for(const sz of [-hd+.06,hd-.06]){
   addBox(trimParts,.16,wallH+.04,.16,sx,plinthH+wallH/2,sz,0x3c5264)
  }
 }
 addBox(trimParts,1.26,bayH,.08,-bayW/2-.55,plinthH+bayH/2,hd+.42,0x445a6c,.75)
 addBox(trimParts,1.26,bayH,.08,bayW/2+.55,plinthH+bayH/2,hd+.42,0x445a6c,-.75)
 for(const px of [-hw+.24,hw-.24]){
  addBox(trimParts,.17,wallH,.17,px,plinthH+wallH/2,hd+1.82,0x3c5264)
 }
 addBox(trimParts,W+.22,.18,.18,0,plinthH+wallH-.04,hd+1.82,0x3c5264)
 addBox(roofParts,W+.62,.12,2.25,0,plinthH+wallH+.12,hd+1.02,0x58626b,0,.18,0,2.1)
 addGableTriangles(wallParts,W,D,roofH,0,plinthH+wallH,0,0xeee8dc)
 addGableRoof(roofParts,W,D,roofH,0,plinthH+wallH,0,0x5a646e,.42)

 // Interior workbench, coiled hoist chain drum, broadaxes & spare iron timber-dogs!
 addBox(woodParts,3.2,.84,.82,0,plinthH+.42,-hd+1.05,0x9e886c)
 addCyl(ironParts,.34,.34,.42,-2.2,plinthH+.42,-.2,0x363a40,12)
 addCyl(woodParts,.28,.30,.86,2.3,plinthH+.43,.1,0x7e6852,12)
 // Glowing windows
 for(const wx of [-2.45,2.45]){
  addBox(trimParts,1.06,1.06,.14,wx,plinthH+1.62,hd-.02,0x3c5264)
  addBox(glowParts,.86,.86,.06,wx,plinthH+1.62,hd+.04,0xffd688)
 }

 const signTex=makeCanvasTex(512,112,(ctx,SW,SH)=>{
  ctx.fillStyle='#f4f0e4';ctx.fillRect(0,0,SW,SH)
  ctx.strokeStyle='#2f4556';ctx.lineWidth=7;ctx.strokeRect(5,5,SW-10,SH-10)
  ctx.fillStyle='#1f3140';ctx.font='bold 32px Georgia,serif';ctx.textAlign='center'
  ctx.fillText('HALLE AUX POUTRES',SW/2,52)
  ctx.font='19px Georgia,serif';ctx.fillStyle='#455c6e'
  ctx.fillText('SCALING GEAR · HOIST CHAINS & AXES',SW/2,88)
 })
 const signMat=new T.MeshStandardMaterial({map:signTex,roughness:.82})
 const signGeo=new T.BoxGeometry(4.3,.74,.09)
 const signMesh=new T.Mesh(signGeo,signMat)
 signMesh.position.set(0,plinthH+wallH+.58,hd+1.76)
 g.add(signMesh)

 const glowMat=new T.MeshStandardMaterial({
  color:0xffe4a8,emissive:0xffae46,emissiveIntensity:.34,roughness:.35,vertexColors:true
 })
 const wallMesh=new T.Mesh(mergeParts(wallParts),sharedWhitewashBoardMat())
 const trimMesh=new T.Mesh(mergeParts(trimParts),sharedPaintedWoodMat())
 const woodMesh=new T.Mesh(mergeParts(woodParts),sharedTimberFrameMat())
 const roofMesh=new T.Mesh(mergeParts(roofParts),sharedSlateShingleMat())
 const ironMesh=new T.Mesh(mergeParts(ironParts),sharedIronMat())
 const glowMesh=new T.Mesh(mergeParts(glowParts),glowMat)
 for(const m of [wallMesh,trimMesh,woodMesh,roofMesh])m.castShadow=m.receiveShadow=true
 g.add(wallMesh,trimMesh,woodMesh,roofMesh,ironMesh,glowMesh)
 kit.root.add(g)

 onKitTurn(kit,env=>{
  const night=env?.night!=null?env.night:max(0,min(1,1-(env?.day??1)*1.4))
  glowMat.emissiveIntensity=.30+night*1.25
 })

 onKitClose(kit,()=>{
  wallMesh.geometry.dispose();trimMesh.geometry.dispose();woodMesh.geometry.dispose()
  roofMesh.geometry.dispose();ironMesh.geometry.dispose()
  glowMesh.geometry.dispose();glowMat.dispose()
  signGeo.dispose();signMat.dispose();signTex.dispose()
 })
}

// ── Throng Company: 16 midday hewers, scalers & teamsters + 8 evening watch,
//    using g.towns.throng + .put()/.hide()/.leave(), 100% real propGrips! ────
function makeVeuveCompany(kit){
 const s=kit.site
 const ground=kit.ground
 const slots=[]
 let built=false,released=false
 const specs=[
  // Midday scaling rollway & waney-pine broadaxe crew
  {id:'vv-axe-1',role:'citizen',x:6.7,z:-3.8,a:-1.55,clip:'chop',prop:'axe',mode:'day'},
  {id:'vv-axe-2',role:'citizen',x:-0.6,z:-7.8,a:-.45,clip:'chop',prop:'axe',mode:'day'},
  {id:'vv-tally-1',role:'citizen',x:6.8,z:1.8,a:-1.75,clip:'tally',prop:'books',mode:'day'},
  {id:'vv-hammer-1',role:'citizen',x:0.4,z:2.4,a:-2.35,clip:'hammer',prop:'hammer',mode:'day'},
  {id:'vv-log-1',role:'citizen',path:[[-5.2,-7.6],[-1.4,-4.2],[4.6,-6.2],[-1.4,-4.2]],speed:.75,clip:'shoulder',prop:'log',mode:'all'},
  {id:'vv-barrow-1',role:'citizen',path:[[-4.8,6.8],[0.8,4.6],[6.4,2.8],[0.8,4.6]],speed:.84,clip:'barrow',prop:'wheelbarrow',mode:'day'},
  // Highway 64 weigh-scale & roadside teamsters
  {id:'vv-weigh-1',role:'citizen',x:10.6,z:0.8,a:.55,clip:'tally',prop:'books',mode:'day'},
  {id:'vv-crate-1',role:'citizen',path:[[9.4,-5.6],[7.4,3.8],[-3.2,4.4],[7.4,3.8]],speed:.74,clip:'crate',prop:'crate',mode:'day'},
  {id:'vv-trav-1',role:'goodwife',path:[[10.8,-5.8],[7.2,-1.6],[8.4,3.8],[7.2,-1.6]],speed:.88,clip:'walk',prop:'handbasket',mode:'day'},
  {id:'vv-trav-2',role:'goodwife',x:-6.2,z:-6.2,a:.85,clip:'idle',prop:'handbasket',mode:'all'},
  // Culler's Shanty & Scale House yard hands
  {id:'vv-pail-1',role:'goodwife',path:[[-6.8,-1.8],[-2.2,-2.6],[1.2,-4.6],[-2.2,-2.6]],speed:.78,clip:'pail',prop:'bucket',mode:'day'},
  {id:'vv-spade-1',role:'citizen',x:-4.4,z:-8.2,a:.95,clip:'dig',prop:'spade',mode:'day'},
  {id:'vv-shed-1',role:'citizen',x:-4.6,z:9.4,a:-1.25,clip:'hammer',prop:'hammer',mode:'day'},
  {id:'vv-shed-2',role:'citizen',x:-3.8,z:7.2,a:-2.15,clip:'idle',prop:'books',mode:'day'},
  {id:'vv-barrel-1',role:'citizen',x:3.2,z:8.4,a:-.85,clip:'idle',prop:'barrel',mode:'day'},
  {id:'vv-bucket-1',role:'citizen',x:7.8,z:-4.8,a:1.65,clip:'idle',prop:'bucket',mode:'all'},
  // Evening lantern watch around weigh-scale, brazier & shanty
  {id:'vv-eve-1',role:'citizen',x:9.6,z:-2.8,a:-1.35,clip:'idle',prop:'lantern',mode:'eve'},
  {id:'vv-eve-2',role:'citizen',path:[[8.2,-5.6],[5.6,-6.2],[-5.8,-5.2],[5.6,-6.2]],speed:.72,clip:'walk',prop:'lantern',mode:'eve'},
  {id:'vv-eve-3',role:'goodwife',x:-6.4,z:-2.8,a:1.25,clip:'idle',prop:'lantern',mode:'eve'},
  {id:'vv-eve-4',role:'citizen',x:1.4,z:-5.2,a:.45,clip:'idle',prop:'lantern',mode:'eve'},
  {id:'vv-eve-5',role:'citizen',x:-3.8,z:6.4,a:.95,clip:'idle',prop:'lantern',mode:'eve'}
 ]
 function ensure(throng){
  if(built||released||!throng)return
  built=true
  for(let i=0;i<specs.length;i++){
   const sp=specs[i]
   const seedNum=9940+i*59
   const r=seeded(seedNum)
   const as=sp.role==='goodwife'?'goodwife':'citizen'
   const look=outfit(as,r)
   const hatPick=r()
   const hat=as==='citizen'&&hatPick<.45
    ?{name:'tuque',tint:[0x314a66,0x7c342a,0x485e3e,0x5e4d3c][i%4]}
    :(as==='citizen'&&hatPick<.72?{name:'peaked',tint:0x323a44}:null)
   const hand=throng.add({as,look,size:.95+r()*.10,hat})
   hand.offset=(seedNum%997)/997
   let totalLen=0
   if(sp.path&&sp.path.length>=2){
    for(let k=0;k<sp.path.length;k++){
     const a=sp.path[k],b=sp.path[(k+1)%sp.path.length]
     totalLen+=hypot(b[0]-a[0],b[1]-a[1])
    }
   }
   const slot={...sp,hand,seedNum,totalLen,hidden:false}
   if(!sp.path){
    const w=kit.toWorld(sp.x,sp.z)
    slot._wx=w.x;slot._wz=w.z;slot._wy=s.y+ground(sp.x,sp.z)
   }
   slots.push(slot)
  }
 }
 function sampleLoop(path,totalLen,dist){
  let d=((dist%totalLen)+totalLen)%totalLen
  for(let k=0;k<path.length;k++){
   const a=path[k],b=path[(k+1)%path.length]
   const seg=hypot(b[0]-a[0],b[1]-a[1])
   if(d<=seg||k===path.length-1){
    const u=seg>1e-4?d/seg:0
    return {x:a[0]+(b[0]-a[0])*u,z:a[1]+(b[1]-a[1])*u,yaw:atan2(b[0]-a[0],b[1]-a[1])}
   }
   d-=seg
  }
  return {x:path[0][0],z:path[0][1],yaw:0}
 }
 return {
  update(env){
   if(released)return
   const g=env?.g
   const throng=g?.towns?.throng
   if(!throng)return
   ensure(throng)
   const wTime=g?.w?.time??env?.t??0
   const isEve=(env?.night??0)>.22||(env?.day??1)<.52
   const px=g?.me?.x??g?.p?.x??g?.walker?.x??1e9
   const pz=g?.me?.z??g?.p?.z??g?.walker?.z??1e9
   const MIN_CLEAR=1.35
   for(const slot of slots){
    const active=slot.mode==='all'||(slot.mode==='eve'?isEve:!isEve)
    if(!active){
     if(!slot.hidden){slot.hand.hide();slot.hidden=true}
     continue
    }
    slot.hidden=false
    let wx,wy,wz,yaw,clip=slot.clip||'idle',run=wTime
    if(slot.path){
     const dist=wTime*(slot.speed||.8)+(slot.seedNum%19)
     const pt=sampleLoop(slot.path,slot.totalLen,dist)
     const w=kit.toWorld(pt.x,pt.z)
     wx=w.x;wz=w.z;wy=s.y+ground(pt.x,pt.z);yaw=pt.yaw;run=dist
    }else{
     wx=slot._wx;wy=slot._wy;wz=slot._wz;yaw=slot.a||0;run=wTime
    }
    const dx=wx-px,dz=wz-pz,dist=hypot(dx,dz)
    if(dist<MIN_CLEAR&&dist>1e-3){
     const push=(MIN_CLEAR-dist)/dist
     wx+=dx*push;wz+=dz*push
     if(slot.path)clip='idle'
    }
    const held=(slot.mode==='all'&&isEve)?'lantern':(slot.prop||null)
    if(held==='lantern'&&clip==='shoulder')clip='walk'
    slot.hand.put(wx,wy,wz,yaw,clip,run,held)
   }
  },
  dispose(){
   if(released)return
   released=true
   for(const slot of slots)slot.hand.leave()
   slots.length=0
  }
 }
}

// ── Hero Prop: 9.4 m Timber Boom-Crane Hoist, Squared Waney-Pine Rollway Deck,
//    burning(blaze) Branding Brazier, Teamsters' Weigh-Scale & yard.js Ground ─
function drawVeuveScalingHoist(kit){
 const ground=kit.ground
 const host=new T.Group()
 host.name='Veuve Scaling Yard Hoist & Rollway'
 kit.root.add(host)
 const disposables=[]

 // 1. Shared yard.js ground blending (broadaxe chips, curving wheelRuts, merged yardPools!)
 buildVeuveYard(host,ground,disposables)

 const waneyParts=[],timberParts=[],ironParts=[],brassParts=[],paintParts=[]

 // Helper: add a chamfered broadaxe-hewn squared waney-pine export baulk!
 const addWaneyBaulk=(list,len,w,x,y,z,ry=0,col=0xe6dcc8)=>{
  addBox(list,w,w,len,x,y,z,col,ry,0,0,2.4)
  // Darkened heartwood butt-end bands with chalked Crown mark hint
  const s=sin(ry),c=cos(ry)
  for(const end of [-len/2-.01,len/2+.01]){
   addBox(timberParts,w*.84,w*.84,.04,x+s*end,y,z+c*end,0xb4a488,ry)
  }
 }

 // 2. Tall 9.4 m Timber Boom-Crane Hoist at (-1.5, -0.5)!
 const mx=-1.5,mz=-0.5,my=ground(mx,mz)
 // Heavy braced timber crib base + three stiff-leg diagonal backstays grounded cleanly!
 addBox(timberParts,2.2,.68,2.2,mx,my+.32,mz,0x6e6052)
 addBox(ironParts,2.3,.09,2.3,mx,my+.58,mz,0x32363c)
 // 9.4 m vertical octagonal tamarack king-mast
 addCyl(timberParts,.22,.28,9.4,mx,my+4.7,mz,0x7e6d5a,8)
 addCyl(ironParts,.30,.30,.24,mx,my+9.35,mz,0x2e3238,8) // iron mast cap collar
 // Two heavy angled stiff-leg timber backstays anchored into timber anchor cribs west & south-west
 for(const [ax,az] of [[mx-5.2,mz-3.8],[mx-4.8,mz+4.6]]){
  const ay=ground(ax,az)
  addBox(timberParts,1.4,.52,1.4,ax,ay+.24,az,0x6a5c4e)
  addPart(timberParts,beamGeo([ax,ay+.42,az],[mx,my+8.8,mz],.15,.13,8),0x786856)
  addPart(timberParts,beamGeo([ax,ay+.38,az],[mx,my+.55,mz],.14,.14,8),0x6e5f4e)
 }
 // Forged iron hand-crank winch drum & ratchet gear mounted on the south face of the mast!
 const wy=my+1.25
 addBox(ironParts,.92,.48,.58,mx,wy,mz+.52,0x2e3238)
 addCyl(ironParts,.22,.22,.72,mx,wy,mz+.58,0x42464e,12,0,0,PI/2) // wound hoist drum
 addCyl(ironParts,.32,.32,.07,mx+.42,wy,mz+.58,0x34383e,14,0,0,PI/2) // toothed ratchet wheel
 addPart(ironParts,beamGeo([mx+.48,wy,mz+.58],[mx+.48,wy+.42,mz+.58],.03,.03,6),0x3c4046)
 addPart(timberParts,beamGeo([mx+.48,wy+.42,mz+.58],[mx+.82,wy+.42,mz+.58],.036,.036,6),0x9c8466) // crank handle

 // Animated Swinging Jib Arm Pivot Group!
 const jibPivot=new T.Group()
 jibPivot.position.set(mx,my+1.8,mz)
 host.add(jibPivot)
 const jibWood=[],jibIron=[]
 // 7.2 m inclined tamarack boom jib climbing from (0, 0, 0) out to (+6.2, +5.4, 0)
 addPart(jibWood,beamGeo([0,0,0],[6.2,5.6,0],.16,.13,8),0x82705c)
 // Horizontal collar strut + top iron tie-rod back to mast crown (0, 7.4, 0)
 addPart(jibIron,beamGeo([0,7.4,0],[6.2,5.6,0],.035,.035,6),0x363a40)
 addCyl(jibIron,.26,.26,.12,6.2,5.55,0,0x32363c,12,PI/2) // crown pulley sheave
 const jibWoodMesh=new T.Mesh(mergeParts(jibWood),sharedTimberFrameMat())
 const jibIronMesh=new T.Mesh(mergeParts(jibIron),sharedIronMat())
 jibWoodMesh.castShadow=jibWoodMesh.receiveShadow=true
 jibPivot.add(jibWoodMesh,jibIronMesh)
 disposables.push(jibWoodMesh.geometry,jibIronMesh.geometry)

 // Suspended Hoist Cable + Iron Timber-Dogs + Massive 6.2 m Squared Waney-Pine Baulk!
 const hoistHang=new T.Group()
 hoistHang.position.set(6.2,5.5,0)
 jibPivot.add(hoistHang)
 const cableGeo=new T.CylinderGeometry(.024,.024,1.0,6)
 const cableMesh=new T.Mesh(cableGeo,sharedIronMat())
 cableMesh.position.set(0,-.5,0)
 hoistHang.add(cableMesh)
 const loadPivot=new T.Group()
 hoistHang.add(loadPivot)
 const loadWaney=[],loadIron=[]
 // Massive suspended export waney-pine baulk (6.2 m x 0.62 m x 0.62 m!)
 addBox(loadWaney,.62,.62,6.2,0,0,0,0xeee4d0,0,0,0,2.4)
 // Forged iron timber-dogs & lifting spreader-bar gripping the squared baulk!
 addBox(loadIron,.74,.08,.16,0,.38,-1.15,0x2e3238)
 addBox(loadIron,.74,.08,.16,0,.38,1.15,0x2e3238)
 addPart(loadIron,beamGeo([0,1.05,0],[0,.40,-1.15],.024,.024,6),0x363a40)
 addPart(loadIron,beamGeo([0,1.05,0],[0,.40,1.15],.024,.024,6),0x363a40)
 const loadWaneyMesh=new T.Mesh(mergeParts(loadWaney),sharedWaneyPineMat())
 const loadIronMesh=new T.Mesh(mergeParts(loadIron),sharedIronMat())
 loadWaneyMesh.castShadow=loadWaneyMesh.receiveShadow=true
 loadPivot.add(loadWaneyMesh,loadIronMesh)
 disposables.push(cableGeo,loadWaneyMesh.geometry,loadIronMesh.geometry)

 // 3. Raised Cant-Hook Scaling Rollway & Tiered Waney-Pine Baulk Stacks!
 // Main scaling rollway deck at (3.2, -0.8) right beneath the swinging boom jib
 for(const rz of [-3.4,1.8]){
  addBox(timberParts,6.2,.28,.34,3.4,ground(3.4,rz)+.32,rz,0x6e6050)
  for(const sx of [.6,3.4,6.2]){
   addBox(timberParts,.36,.36,.42,sx,ground(sx,rz)+.14,rz,0x5e5246)
  }
 }
 // Six broadaxe-hewn squared waney-pine baulks resting across the scaling skids
 for(let i=0;i<6;i++){
  const bx=1.1+i*.88,bz=-.8+(i%2)*.18
  const col=[0xeee4d0,0xe4dac6,0xdcd2be,0xeae0cc][i%4]
  addWaneyBaulk(waneyParts,6.8,.58,bx,ground(bx,bz)+.74,bz,.02*(i%3-1),col)
 }
 // Second tiered export stack of 9 waney-pine baulks north-west (-2.2, -10.4)
 for(let row=0;row<3;row++){
  const cnt=4-row
  for(let k=0;k<cnt;k++){
   const bx=-3.4+k*.70+row*.35,bz=-10.4
   const by=ground(bx,bz)+.34+row*.58
   const col=[0xe8dec9,0xded4be,0xd4cab4][((row+k)%3)]
   addWaneyBaulk(waneyParts,7.2,.58,bx,by,bz,.08,col)
  }
 }

 // 4. Riveted Iron Culler's Branding Brazier at (2.8, -4.2) with LIVE burning(blaze)!
 const fbx=3.2,fbz=-5.4,fby=ground(fbx,fbz)
 // Tripod forged-iron legs + wide flared iron fire-bowl
 for(let i=0;i<3;i++){
  const a=(i/3)*PI*2+.3
  addPart(ironParts,beamGeo([fbx+cos(a)*.52,fby,fbz+sin(a)*.52],[fbx+cos(a)*.30,fby+.68,fbz+sin(a)*.30],.04,.035,6),0x2c2e32)
 }
 addCyl(ironParts,.58,.36,.42,fbx,fby+.80,fbz,0x2a2c30,12)
 addCyl(ironParts,.62,.62,.06,fbx,fby+.98,fbz,0x383c42,12)
 // Glowing bed of charcoal coals + 3 long forged-iron V-R branding irons leaning in!
 const coalMat=new T.MeshStandardMaterial({color:0x3c160c,emissive:0xff5014,emissiveIntensity:.85,roughness:.84})
 const coalGeo=new T.CylinderGeometry(.48,.42,.12,10)
 const coalMesh=new T.Mesh(coalGeo,coalMat)
 coalMesh.position.set(fbx,fby+.98,fbz)
 host.add(coalMesh)
 disposables.push(coalGeo,coalMat)

 const tipMat=new T.MeshStandardMaterial({color:0x542216,emissive:0xff5a18,emissiveIntensity:1.15,roughness:.40,metalness:.65})
 const tipGeos=[]
 for(let i=0;i<3;i++){
  const a=.4+i*.95
  addPart(ironParts,beamGeo([fbx+cos(a)*.14,fby+1.02,fbz+sin(a)*.14],[fbx+cos(a)*.78,fby+1.82,fbz+sin(a)*.78],.02,.02,6),0x363a40)
  const tg=new T.BoxGeometry(.12,.09,.06)
  tg.translate(fbx+cos(a)*.14,fby+1.02,fbz+sin(a)*.14)
  tipGeos.push(tg)
 }
 const tipMesh=new T.Mesh(mergeParts(tipGeos),tipMat)
 host.add(tipMesh)
 disposables.push(tipMesh.geometry,tipMat)

 // Real shared 5-arg burning(blaze(...)) live flame with embers & halo!
 const brazierFire=burning(blaze(fbx,fby+1.02,fbz,.68,.95,{n:6,sparks:true,halo:1.75}))
 host.add(brazierFire)

 // 5. Roadside Teamsters' Wooden Weigh-Scale Platform & Brass Balance-Beam at (11.8, -1.5)!
 const wx=11.8,wz=-1.5,wy0=ground(wx,wz)
 // Heavy flush plank drive-on platform (3.6 m x 6.4 m) framed in iron curb plates
 addBox(timberParts,3.5,.12,6.2,wx,wy0+.04,wz,0x948470)
 addBox(ironParts,3.66,.14,.14,wx,wy0+.05,wz-3.12,0x34383e)
 addBox(ironParts,3.66,.14,.14,wx,wy0+.05,wz+3.12,0x34383e)
 addBox(ironParts,.14,.14,6.2,wx-1.78,wy0+.05,wz,0x34383e)
 addBox(ironParts,.14,.14,6.2,wx+1.78,wy0+.05,wz,0x34383e)
 // Slate-blue painted wooden weigh-beam pillar & polished brass poise balance-beam!
 const pbx=wx-2.18,pbz=wz-1.2,pby=ground(pbx,pbz)
 addBox(paintParts,.44,1.62,.52,pbx,pby+.81,pbz,0x3c5264)
 addBox(paintParts,.62,.16,.72,pbx,pby+1.66,pbz,0xe4ded0)
 addBox(brassParts,.05,.07,1.08,pbx+.28,pby+1.36,pbz,0xd8b04e) // brass weigh-beam
 addCyl(brassParts,.08,.08,.16,pbx+.28,pby+1.26,pbz+.28,0xd6ab48,8) // hanging poise weight

 // 6. Roadside Bilingual Crown Scaling Notice Board at (12.6, -7.8) facing Hwy 64 (+X)!
 const nx=12.6,nz=-7.8,ny=ground(nx,nz)
 addBox(timberParts,.16,2.30,.16,nx,ny+1.15,nz-1.15,0x5a4e42)
 addBox(timberParts,.16,2.30,.16,nx,ny+1.15,nz+1.15,0x5a4e42)
 addBox(paintParts,.28,.16,2.68,nx,ny+2.34,nz,0x3c5264)
 const boardTex=makeCanvasTex(512,256,(ctx,BW,BH)=>{
  ctx.fillStyle='#f3efe2';ctx.fillRect(0,0,BW,BH)
  ctx.strokeStyle='#2f4556';ctx.lineWidth=8;ctx.strokeRect(8,8,BW-16,BH-16)
  ctx.fillStyle='#1f3140';ctx.font='bold 29px Georgia,serif';ctx.textAlign='center'
  ctx.fillText('CHANTIER DE LA VEUVE',BW/2,52)
  ctx.font='bold 20px Georgia,serif';ctx.fillStyle='#3c5468'
  ctx.fillText('CROWN TIMBER SCALING & WEIGH-SCALE',BW/2,88)
  ctx.fillStyle='#2e2a26';ctx.font='19px Georgia,serif'
  ctx.fillText('WANEY PINE SCALED INSIDE BARK',BW/2,142)
  ctx.fillText('SOUND EXPORT BAULKS BRANDED V-R',BW/2,178)
  ctx.fillStyle='#544c44';ctx.font='italic 17px Georgia,serif'
  ctx.fillText('Weigh loaded teams before Veuve flats',BW/2,220)
 })
 const boardMat=new T.MeshStandardMaterial({map:boardTex,roughness:.84})
 const boardGeo=new T.BoxGeometry(.09,1.12,2.26)
 const boardMesh=new T.Mesh(boardGeo,boardMat)
 boardMesh.position.set(nx,ny+1.54,nz)
 host.add(boardMesh)
 disposables.push(boardTex,boardMat,boardGeo)

 const waneyMesh=new T.Mesh(mergeParts(waneyParts),sharedWaneyPineMat())
 const timberMesh=new T.Mesh(mergeParts(timberParts),sharedTimberFrameMat())
 const ironMesh=new T.Mesh(mergeParts(ironParts),sharedIronMat())
 const brassMesh=new T.Mesh(mergeParts(brassParts),sharedBrassMat())
 const paintMesh=new T.Mesh(mergeParts(paintParts),sharedPaintedWoodMat())
 for(const m of [waneyMesh,timberMesh,paintMesh])m.castShadow=m.receiveShadow=true
 host.add(waneyMesh,timberMesh,ironMesh,brassMesh,paintMesh)
 disposables.push(
  waneyMesh.geometry,timberMesh.geometry,ironMesh.geometry,
  brassMesh.geometry,paintMesh.geometry
 )

 // 7. Warm Evening Ground Glow Pools & Soft burning() Lantern Halos!
 const glowPoolTex=makeCanvasTex(128,128,(ctx,W,H)=>{
  const grad=ctx.createRadialGradient(W/2,H/2,4,W/2,H/2,W/2)
  grad.addColorStop(0,'rgba(255,172,72,0.84)')
  grad.addColorStop(.48,'rgba(255,130,44,0.38)')
  grad.addColorStop(1,'rgba(255,92,22,0)')
  ctx.fillStyle=grad;ctx.fillRect(0,0,W,H)
 })
 const glowPoolMat=new T.MeshBasicMaterial({
  map:glowPoolTex,transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending
 })
 const glowPoolGeos=[]
 for(const [px,pz,pw,pd] of [
  [fbx,fbz,11.5,11.5], // Branding brazier amber glow across rollway!
  [10.6,-3.5,11.0,9.5], // Roadside weigh-scale & notice board lamp
  [-7.2,-4.2,9.5,9.0],  // Culler's Shanty whitewashed porch glow
  [-5.6,3.8,9.5,8.5]    // Central yard lantern post
 ]){
  const pg=new T.PlaneGeometry(pw,pd,6,6)
  pg.rotateX(-PI/2)
  const pa=pg.attributes.position
  for(let i=0;i<pa.count;i++){
   const lx=pa.getX(i)+px,lz=pa.getZ(i)+pz
   pa.setX(i,lx);pa.setZ(i,lz);pa.setY(i,ground(lx,lz)+.065)
  }
  pg.computeVertexNormals()
  glowPoolGeos.push(pg)
 }
 const yardGlowMesh=new T.Mesh(mergeParts(glowPoolGeos),glowPoolMat)
 yardGlowMesh.visible=false
 host.add(yardGlowMesh)
 disposables.push(glowPoolTex,glowPoolMat,yardGlowMesh.geometry)

 const haloMesh=burning([
  ['halo',10.6,ground(10.6,-6.2)+2.95,-6.2,1.25,.85],
  ['wick',10.6,ground(10.6,-6.2)+2.93,-6.2,.11,.17],
  ['halo',-5.6,ground(-5.6,3.8)+2.95,3.8,1.25,.85],
  ['wick',-5.6,ground(-5.6,3.8)+2.93,3.8,.11,.17],
  ['halo',-6.26,ground(-6.26,-5.55)+2.58,-5.55,1.15,.85],
  ['wick',-6.26,ground(-6.26,-5.55)+2.56,-5.55,.10,.16]
 ])
 haloMesh.visible=false
 host.add(haloMesh)

 const fireLight={x:fbx,y:fby+1.65,z:fbz,colour:0xff8832,power:24,reach:24,on:g2=>(g2?.day??1)<.78?1:0}
 const roadLight={x:10.6,y:ground(10.6,-4.2)+3.2,z:-4.2,colour:0xffbe62,power:18,reach:22,on:g2=>(g2?.day??1)<.74?1:0}
 const yardLight={x:-4.5,y:ground(-4.5,0.5)+3.2,z:0.5,colour:0xffb858,power:16,reach:22,on:g2=>(g2?.day??1)<.74?1:0}
 kit.lights.push(fireLight,roadLight,yardLight)

 let hoistBoostUntil=0,brandBoostUntil=0
 if(kit.onEvent){
  kit.onEvent(ev=>{
   const id=ev?.id||ev?.doing||''
   const now=performance.now()*.001
   if(id==='crank-boom-hoist')hoistBoostUntil=now+18
   if(id==='brand-waney-baulk')brandBoostUntil=now+18
  })
 }

 const company=makeVeuveCompany(kit)

 onKitTurn(kit,env=>{
  const wTime=env?.g?.w?.time??env?.t??0
  const now=performance.now()*.001
  const hBoost=max(0,min(1,(hoistBoostUntil-now)/18))
  const bBoost=max(0,min(1,(brandBoostUntil-now)/18))
  const night=env?.night!=null?env.night:max(0,min(1,1-(env?.day??1)*1.4))
  const st=veuveHoistState(wTime,hBoost,bBoost)

  // Swing the 9.4 m timber boom-crane jib & hoist the squared waney-pine baulk!
  jibPivot.rotation.y=st.jibYaw
  cableMesh.scale.y=st.cableDrop
  cableMesh.position.y=-st.cableDrop*.5
  loadPivot.position.y=-st.cableDrop-1.05
  loadPivot.rotation.z=st.sway
  loadPivot.rotation.y=sin(wTime*.42)*.14

  // Breathe branding-brazier embers & evening amber glow
  coalMat.emissiveIntensity=(.62+st.brandHeat*.55)*(1+night*.38)
  tipMat.emissiveIntensity=.95+st.brandHeat*.65
  fireLight.power=22+st.brandHeat*10
  const eveGlow=night>.10?min(1,(night-.10)/.35):0
  glowPoolMat.opacity=.62*eveGlow*(.88+.12*sin(wTime*2.8))
  yardGlowMesh.visible=eveGlow>.04
  haloMesh.visible=eveGlow>.05

  company.update(env)
 })

 onKitClose(kit,()=>{
  company.dispose()
  brazierFire.geometry?.dispose?.();brazierFire.material?.dispose?.()
  haloMesh.geometry?.dispose?.();haloMesh.material?.dispose?.()
  for(const d of disposables)d.dispose?.()
 })
}

// Cheap distant LOD stand-in (<= 3 draws via shared Mason)
export function distantVeuveScalingYard(b,s){
 if(s.id!==VEUVE_YARD_ID)return
 const m=b.at(0,0,0,0)
 // Tall 9.4 m timber boom-crane mast silhouette + squared waney-pine deck
 m.box('oak',0x7a6a58,-1.5,4.7,-0.5,.45,9.4,.45)
 m.box('oak',0xcabaa0,3.2,1.1,-0.8,5.8,1.1,6.4)
}

registerBuilding('veuve-cullers-shanty',drawVeuveCullersShanty)
registerBuilding('veuve-scale-house',drawVeuveScaleHouse)
registerProp('veuve-scaling-hoist',drawVeuveScalingHoist)
