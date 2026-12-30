// Bespoke WebGPU colour art for Veuve River Scaling Yard & Culler's Shanty
// ("Chantier de Mesurage de la Veuve") on Highway 64 North (-16242, -15025):
// - Tall 9.4 m pivoting timber boom-crane hoist running a continuous 3-act
//   ratchet-pawl pendulum comedy (drop-bounce launching Philémon's red lunch-tin,
//   24-deg nose-down weathervane spin-out, double yo-yo crank spinback) that
//   visitors can escalate by kicking the wooden brake-wedge loose!
// - Raised cant-hook scaling rollway & tiered squared waney-pine baulk stacks
// - Riveted iron Culler's Branding Brazier with live burning(blaze(...)) fire
//   and cherry-red glowing V-R iron timber brands
// - Two distinct whitewashed buildings (ZERO cream signboards!):
//     * Bureau du Trieur: louvered slate-blue ridge cupola + brass weathervane,
//       oversized brass timber-caliper gable emblem, Prussian-blue paneled door
//       with radiating half-round fanlight, tall 6-over-6 shuttered clerk sash windows
//     * Halle aux Poutres: NO front porch, projecting cantilevered hoist-gable hood
//       with hanging iron chain-pulley, heavy X-braced sliding barn doors on an
//       overhead iron roller track, and high horizontal clerestory workshop transoms
// - Roadside 3.8 m upright waney-pine monument totem crowned with crossed forged
//   broadaxes, arched brass caliper, and hanging iron V-R brand silhouette
// - Animated roadside Teamsters' Weigh-Scale Platform & bouncing brass poise beam
// - Shared src/settle/yard.js ground blending (broadaxe chips, wheelRuts, yardPools)
import * as T from 'three'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import {VEUVE_YARD_ID,veuveHoistState,veuveYardGagState} from '../../shared/settle/veuveScalingYard.js'
import {registerBuilding,registerProp} from './registry.js'
import {burning,blaze} from '../flames.js'
import {yardApron,yardMaterial,wheelRut,yardPool} from './yard.js'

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

// Z-fight-free 4-piece hollow window casing along +Z/-Z face (glass sits proudly
// outside wall with muntins proud of glass; NEVER a solid backing box!)
function addHollowWindowZ(trimParts,glowParts,ironParts,wx,wy,wz,w,h,opts={}){
 const dir=opts.dir||1
 const cols=opts.cols||2,rows=opts.rows||3
 const frameCol=opts.frameCol??0x364d60
 const sillCol=opts.sillCol??0x2d4152
 const sashCol=opts.sashCol??0xe8e2d4
 const glassCol=opts.glassCol??0x3a5162
 const fw=.095,fd=.13
 // 4-piece hollow surround: left jamb, right jamb, top lintel, proud bottom sill
 addBox(trimParts,fw,h+fw*2,fd,wx-w/2-fw/2,wy,wz+dir*.02,frameCol)
 addBox(trimParts,fw,h+fw*2,fd,wx+w/2+fw/2,wy,wz+dir*.02,frameCol)
 addBox(trimParts,w+fw*2+.10,.11,fd+.04,wx,wy+h/2+fw/2+.01,wz+dir*.03,frameCol)
 addBox(trimParts,w+fw*2+.14,.10,fd+.08,wx,wy-h/2-fw/2,wz+dir*.045,sillCol)
 // Optional peaked eyebrow pediment hood over the header
 if(opts.pediment){
  const ph=.24,pw=w*.58
  const len=hypot(pw,ph),ang=atan2(ph,pw)
  addBox(trimParts,len,.075,.15,wx-pw/2,wy+h/2+fw+ph/2+.02,wz+dir*.04,sillCol,0,0,ang)
  addBox(trimParts,len,.075,.15,wx+pw/2,wy+h/2+fw+ph/2+.02,wz+dir*.04,sillCol,0,0,-ang)
 }
 // Glass pane proud of wall (+0.032)
 addBox(glowParts,w,h,.03,wx,wy,wz+dir*.032,glassCol)
 // Crisp inner muntin grid proud of glass (+0.048)
 for(let c=1;c<cols;c++){
  const mx=wx-w/2+(w*c)/cols
  addBox(trimParts,.036,h,.035,mx,wy,wz+dir*.048,sashCol)
 }
 for(let r=1;r<rows;r++){
  const my=wy-h/2+(h*r)/rows
  addBox(trimParts,w,.038,.035,wx,my,wz+dir*.048,sashCol)
 }
 // Optional folded-back board-and-batten storm shutters on forged iron strap hinges
 if(opts.shutters){
  const shW=w*.46,shH=h+.04,shutCol=opts.shutterCol??0x3a5468
  for(const side of [-1,1]){
   const sx=wx+side*(w/2+fw+shW/2+.02)
   addBox(trimParts,shW,shH,.055,sx,wy,wz+dir*.045,shutCol)
   // Cross battens & iron strap hinges
   addBox(trimParts,shW-.04,.065,.07,sx,wy+shH*.28,wz+dir*.052,0x2e4456)
   addBox(trimParts,shW-.04,.065,.07,sx,wy-shH*.28,wz+dir*.052,0x2e4456)
   if(ironParts){
    addBox(ironParts,shW*.65,.038,.03,sx-side*shW*.16,wy+shH*.28,wz+dir*.082,0x26292e)
    addBox(ironParts,shW*.65,.038,.03,sx-side*shW*.16,wy-shH*.28,wz+dir*.082,0x26292e)
   }
  }
 }
}

// Z-fight-free 4-piece hollow window casing along +X/-X side wall
function addHollowWindowX(trimParts,glowParts,wx,wy,wz,d,h,opts={}){
 const dir=opts.dir||1
 const cols=opts.cols||3,rows=opts.rows||2
 const frameCol=opts.frameCol??0x364d60
 const sillCol=opts.sillCol??0x2d4152
 const sashCol=opts.sashCol??0xe8e2d4
 const glassCol=opts.glassCol??0x3a5162
 const fw=.09,fd=.12
 addBox(trimParts,fd,h+fw*2,fw,wx+dir*.02,wy,wz-d/2-fw/2,frameCol)
 addBox(trimParts,fd,h+fw*2,fw,wx+dir*.02,wy,wz+d/2+fw/2,frameCol)
 addBox(trimParts,fd+.04,.10,d+fw*2+.10,wx+dir*.03,wy+h/2+fw/2+.01,wz,frameCol)
 addBox(trimParts,fd+.08,.09,d+fw*2+.14,wx+dir*.045,wy-h/2-fw/2,wz,sillCol)
 addBox(glowParts,.03,h,d,wx+dir*.032,wy,wz,glassCol)
 for(let c=1;c<cols;c++){
  const mz=wz-d/2+(d*c)/cols
  addBox(trimParts,.035,h,.036,wx+dir*.048,wy,mz,sashCol)
 }
 for(let r=1;r<rows;r++){
  const my=wy-h/2+(h*r)/rows
  addBox(trimParts,.035,.038,d,wx+dir*.048,my,wz,sashCol)
 }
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
 const tex=makeCanvasTex(512,512,(ctx,W,H)=>{
  ctx.fillStyle='#ded8c8'
  ctx.fillRect(0,0,W,H)
  const cols=12,cw=W/cols
  for(let c=0;c<cols;c++){
   const x=c*cw
   const shade=rng()<.5?'rgba(248,244,234,0.16)':'rgba(176,168,152,0.14)'
   ctx.fillStyle=shade
   ctx.fillRect(x,0,cw,H)
   ctx.fillStyle='rgba(72,68,62,0.34)'
   ctx.fillRect(x,0,3.5,H)
   ctx.fillStyle='rgba(255,252,244,0.30)'
   ctx.fillRect(x+3.5,0,5.5,H)
   ctx.fillStyle='rgba(84,78,70,0.22)'
   ctx.fillRect(x+9,0,2,H)
   for(let k=0;k<18;k++){
    ctx.fillStyle=rng()<.5?'rgba(148,138,122,0.12)':'rgba(255,252,245,0.10)'
    ctx.fillRect(x+rng()*cw,rng()*H,1.8,36+rng()*110)
   }
  }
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
 const tex=makeCanvasTex(512,512,(ctx,W,H)=>{
  ctx.fillStyle='#c4b49a'
  ctx.fillRect(0,0,W,H)
  for(let i=0;i<1100;i++){
   ctx.fillStyle=rng()<.5?'rgba(142,126,102,0.20)':'rgba(226,214,192,0.18)'
   ctx.fillRect(rng()*W,rng()*H,40+rng()*130,1.5+rng()*2)
  }
  ctx.strokeStyle='rgba(92,80,64,0.16)'
  ctx.lineWidth=2
  for(let x=0;x<W;x+=28){
   ctx.beginPath()
   ctx.moveTo(x,0)
   ctx.lineTo(x+14,H)
   ctx.stroke()
  }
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
 _ironMat=new T.MeshStandardMaterial({color:0xffffff,roughness:.48,metalness:.76,vertexColors:true})
 return _ironMat
}

let _brassMat=null
function sharedBrassMat(){
 if(_brassMat)return _brassMat
 _brassMat=new T.MeshStandardMaterial({color:0xffffff,roughness:.28,metalness:.86,vertexColors:true})
 return _brassMat
}

let _paintMat=null
function sharedPaintedWoodMat(){
 if(_paintMat)return _paintMat
 _paintMat=new T.MeshStandardMaterial({color:0xffffff,roughness:.76,metalness:.04,vertexColors:true})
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
  for(let i=0;i<6000;i++){
   const pick=rng()
   ctx.fillStyle=pick<.34?'rgba(58,48,38,0.34)'
    :pick<.68?'rgba(156,138,112,0.30)'
    :'rgba(202,184,152,0.26)'
   ctx.fillRect(rng()*W,rng()*H,2+rng()*5,1.5+rng()*3)
  }
  const toU=x=>((x+15)/30)*W
  const toV=z=>((z+14)/28)*H
  const chips=ctx.createRadialGradient(toU(3.2),toV(-1.2),12,toU(3.2),toV(-1.2),125)
  chips.addColorStop(0,'rgba(198,178,144,0.52)')
  chips.addColorStop(.55,'rgba(158,138,108,0.24)')
  chips.addColorStop(1,'rgba(120,104,84,0)')
  ctx.fillStyle=chips;ctx.fillRect(0,0,W,H)
  const ash=ctx.createRadialGradient(toU(3.2),toV(-5.4),4,toU(3.2),toV(-5.4),42)
  ash.addColorStop(0,'rgba(30,28,26,0.74)')
  ash.addColorStop(.6,'rgba(52,48,44,0.32)')
  ash.addColorStop(1,'rgba(68,62,54,0)')
  ctx.fillStyle=ash;ctx.fillRect(0,0,W,H)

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

// ── Custom Enterable Building 1: Bureau du Trieur (Cupola Culler's Shanty) ───
// Distinct silhouette: slate-blue louvered ridge cupola + brass caliper weathervane,
// oversized brass timber-caliper gable emblem (ZERO signboard!), Prussian-blue
// paneled door crowned by a radiating half-round fanlight transom, and tall
// 6-over-6 shuttered clerk sash windows with peaked eyebrow pediments!
function drawVeuveCullersShanty(kit,bldg,y){
 bldg._yard=null
 const W=8.2,D=5.8,hw=W/2,hd=D/2,wallH=3.15,roofH=2.25,plinthH=.16
 const g=new T.Group()
 g.position.set(bldg.x,y,bldg.z)
 g.rotation.y=bldg.a||0
 const wallParts=[],trimParts=[],woodParts=[],roofParts=[],ironParts=[],glowParts=[],brassParts=[]

 const doorW=1.28,doorH=2.14
 // Rough-hewn timber crib piers + flush interior plank floor + stepped front veranda (+Z)
 for(const px of [-hw+.4,0,hw-.4]){
  for(const pz of [-hd+.4,hd-.4,hd+1.85]){
   addBox(woodParts,.52,.36,.52,px,.04,pz,0x64584c)
  }
 }
 addBox(woodParts,W+.14,.18,D+.14,0,plinthH-.04,0,0x92826e)
 addBox(woodParts,W+.18,.16,2.04,0,plinthH-.04,hd+1.02,0x988874)
 // Low front entry step
 addBox(woodParts,1.8,.10,.46,0,plinthH-.11,hd+2.18,0x8c7c68)

 // Bright whitewashed board-and-batten walls with open front doorway (+Z)
 addBox(wallParts,W,wallH,.30,0,plinthH+wallH/2,-hd+.15,0xf8f5ec,0,0,0,2.2)
 addBox(wallParts,.30,wallH,D,-hw+.15,plinthH+wallH/2,0,0xf4f0e6,0,0,0,2.2)
 addBox(wallParts,.30,wallH,D,hw-.15,plinthH+wallH/2,0,0xf4f0e6,0,0,0,2.2)
 const sideW=(W-doorW)/2
 addBox(wallParts,sideW,wallH,.30,-hw+sideW/2,plinthH+wallH/2,hd-.15,0xfbf8f0,0,0,0,2.2)
 addBox(wallParts,sideW,wallH,.30,hw-sideW/2,plinthH+wallH/2,hd-.15,0xfbf8f0,0,0,0,2.2)
 addBox(wallParts,doorW+.24,wallH-doorH,.30,0,plinthH+doorH+(wallH-doorH)/2,hd-.15,0xf8f5ec,0,0,0,2.2)

 // Crisp slate-blue corner boards & chamfered veranda posts (NO cream signboard!)
 for(const sx of [-hw+.06,hw-.06]){
  for(const sz of [-hd+.06,hd-.06]){
   addBox(trimParts,.18,wallH+.04,.18,sx,plinthH+wallH/2,sz,0x354c5e)
  }
 }
 // Tall Prussian-blue door surround + radiating half-round fanlight transom overhead!
 addBox(trimParts,.15,doorH+.04,.34,-doorW/2-.06,plinthH+doorH/2,hd-.12,0x2e4558)
 addBox(trimParts,.15,doorH+.04,.34,doorW/2+.06,plinthH+doorH/2,hd-.12,0x2e4558)
 addBox(trimParts,doorW+.34,.12,.34,0,plinthH+doorH+.05,hd-.12,0x2e4558)
 // Half-round fanlight glass & radiating ivory spokes above door lintel
 const fanY=plinthH+doorH+.12,fanR=.58
 for(let i=0;i<6;i++){
  const a0=(i/6)*PI,a1=((i+1)/6)*PI,am=(a0+a1)*.5
  addBox(trimParts,.28,.07,.10,cos(am)*(fanR+.04),fanY+sin(am)*(fanR+.04),hd+.03,0x2e4558,0,0,am-PI/2)
  addBox(glowParts,.24,.24,.03,cos(am)*(fanR*.55),fanY+sin(am)*(fanR*.55),hd+.028,0x3a5264,0,0,am-PI/2)
  addPart(trimParts,beamGeo([0,fanY,hd+.048],[cos(a0)*fanR,fanY+sin(a0)*fanR,hd+.048],.016,.016,6),0xeee8da)
 }
 // Open paneled Prussian-blue clerk door swung inward with brass latch!
 const doorX=doorW/2-.16,doorZ=hd-.70
 addBox(trimParts,doorW-.06,doorH-.06,.075,doorX,plinthH+doorH/2,doorZ,0x2b455a,.95)
 addBox(trimParts,doorW-.36,.68,.095,doorX-.02,plinthH+1.52,doorZ-.02,0x3b5870,.95)
 addBox(trimParts,doorW-.36,.62,.095,doorX-.02,plinthH+.62,doorZ-.02,0x3b5870,.95)
 addBox(brassParts,.14,.05,.12,doorX-.34,plinthH+1.02,doorZ-.28,0xdab24e,.95)

 // Chamfered veranda posts, diagonal knee-braces & porch rack displaying spare brass scaling rules
 for(const px of [-hw+.28,-1.35,1.35,hw-.28]){
  addBox(trimParts,.16,wallH-.04,.16,px,plinthH+wallH/2,hd+1.90,0x354c5e)
  // Decorative diagonal corner brackets at post tops
  addPart(trimParts,beamGeo([px,plinthH+wallH-.58,hd+1.90],[px+(px<0?.42:-.42),plinthH+wallH-.12,hd+1.90],.045,.045,6),0x455e72)
 }
 addBox(trimParts,W+.26,.18,.18,0,plinthH+wallH-.04,hd+1.90,0x354c5e)
 addBox(trimParts,hw-1.55,.09,.09,-hw/2-.68,plinthH+.92,hd+1.90,0x485e70)
 addBox(trimParts,hw-1.55,.09,.09,hw/2+.68,plinthH+.92,hd+1.90,0x485e70)
 // Porch rack displaying spare brass-hinged scaling rules
 addBox(woodParts,1.45,.10,.34,2.15,plinthH+.96,hd+1.62,0x9e886c)
 for(let i=0;i<3;i++){
  addBox(brassParts,.92,.025,.05,2.15,plinthH+1.03,hd+1.52+i*.10,0xd6ae4e)
 }

 // Porch awning, double-sided whitewashed gable triangles & slate-grey cedar-shake roof
 addBox(roofParts,W+.64,.12,2.38,0,plinthH+wallH+.14,hd+1.10,0x58626b,0,.20,0,2.1)
 addGableTriangles(wallParts,W,D,roofH,0,plinthH+wallH,0,0xf2ede2)
 addGableRoof(roofParts,W,D,roofH,0,plinthH+wallH,0,0x5a646e,.44)

 // DISTINCTIVE ROOF SILHOUETTE: Slate-Blue Louvered Ridge Cupola + Brass Weathervane!
 const cupY=plinthH+wallH+roofH-.22
 addBox(trimParts,1.62,.52,1.62,0,cupY,0,0x354c5e) // cupola base skirt
 // Four corner posts + dark recessed ventilation louvers on all 4 faces
 for(const cx of [-.68,.68]){
  for(const cz of [-.68,.68]){
   addBox(trimParts,.14,1.08,.14,cx,cupY+.76,cz,0xeae4d4)
  }
 }
 addBox(trimParts,1.22,.96,1.22,0,cupY+.76,0,0x273540) // dark louver core
 for(let lv=0;lv<4;lv++){
  const ly=cupY+.42+lv*.22
  addBox(trimParts,1.34,.06,1.34,0,ly,0,0x3e5668)
 }
 // Pyramidal slate-shingle cupola roof cap + tall brass weathervane arrow!
 const capY=cupY+1.34
 addCyl(roofParts,.06,1.18,.82,0,capY+.38,0,0x4c5660,4,0,PI/4,0,2.2)
 addCyl(brassParts,.035,.045,1.25,0,capY+1.26,0,0xdcb652,8)
 addBox(brassParts,.04,.16,1.18,0,capY+1.62,0,0xe2bc58) // weathervane arrow shaft
 addBox(brassParts,.03,.28,.34,0,capY+1.62,-.56,0xd6ae4a) // vane tail fin
 addBox(brassParts,.04,.22,.22,0,capY+1.62,.56,0xe8c460,0,PI/4) // arrow head

 // OVERSIZED BRASS & OAK TIMBER CALIPER GABLE EMBLEM (replaces text signboard!)
 const emY=plinthH+wallH+1.06,emZ=hd+.14
 addBox(woodParts,2.10,.14,.10,0,emY+.26,emZ,0x6e543a) // graduated oak beam
 addBox(brassParts,2.16,.06,.12,0,emY+.26,emZ+.02,0xdcb44c) // brass face rule
 // Two sweeping curved brass caliper jaws opening downward to frame a timber cross-section!
 addBox(brassParts,.12,.86,.10,-.92,emY-.14,emZ+.02,0xd8b048,0,0,.18)
 addBox(brassParts,.12,.86,.10,.92,emY-.14,emZ+.02,0xd8b048,0,0,-.18)
 addBox(brassParts,.32,.10,.10,-.72,emY-.52,emZ+.02,0xdcb44c,0,0,-.22)
 addBox(brassParts,.32,.10,.10,.72,emY-.52,emZ+.02,0xdcb44c,0,0,.22)
 // Central brass scale ring & pointer needle
 addCyl(brassParts,.18,.18,.08,0,emY+.52,emZ+.02,0xe2bc56,12,PI/2)
 addBox(ironParts,.05,.46,.06,0,emY+.06,emZ+.04,0x2a2e34)

 // Tall cast-iron stovepipe climbing through west slope
 addCyl(ironParts,.15,.16,2.55,-2.35,plinthH+wallH+roofH+.42,-.35,0x2a2c30,10)
 addCyl(ironParts,.26,.15,.16,-2.35,plinthH+wallH+roofH+1.72,-.35,0x24262a,10)

 // Interior Crown grading desk, brass caliper & pot-bellied stove
 addBox(woodParts,2.45,.82,.92,1.65,plinthH+.41,-.35,0x9c8468)
 addBox(brassParts,.85,.04,.06,1.65,plinthH+.85,-.22,0xd8b050)
 addBox(ironParts,.82,.92,.74,-2.35,plinthH+.46,-.35,0x282a2e)

 // Tall 6-over-6 shuttered clerk sash windows with peaked eyebrow pediments (ZERO z-fighting!)
 for(const wx of [-2.48,2.48]){
  addHollowWindowZ(trimParts,glowParts,ironParts,wx,plinthH+1.58,hd,1.02,1.46,{
   dir:1,cols:2,rows:3,pediment:true,shutters:true,shutterCol:0x365064
  })
 }
 // Side vertical 4-pane clerk windows (4-piece hollow casings)
 for(const sx of [-hw,hw]){
  addHollowWindowX(trimParts,glowParts,sx,plinthH+1.64,.2,.96,1.38,{
   dir:sx>0?1:-1,cols:2,rows:2
  })
 }
 // Porch lantern bracket
 addBox(ironParts,.06,.06,.46,-1.35,plinthH+2.64,hd+1.90,0x2b2d30)
 addCyl(ironParts,.11,.09,.24,-1.35,plinthH+2.42,hd+2.10,0x2b2d30,8)

 // Cool dark reflective slate glass by day -> warm interior lamp glow at night!
 const glowMat=new T.MeshStandardMaterial({
  color:0x324656,emissive:0xffa83e,emissiveIntensity:.02,roughness:.14,metalness:.24,vertexColors:true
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
  glowMat.emissiveIntensity=.02+night*1.28
  for(const p of pipePuffs){
   const u=(wTime*.12+p.phase)%1
   p.sp.position.set(-2.35+u*1.5,plinthH+wallH+roofH+1.90+u*3.2,-.35+u*.6)
   const sc=.55+u*1.5
   p.sp.scale.set(sc,sc,1)
   p.sm.opacity=sin(u*PI)*.25*(1-night*.22)
  }
 })

 onKitClose(kit,()=>{
  wallMesh.geometry.dispose();trimMesh.geometry.dispose();woodMesh.geometry.dispose()
  roofMesh.geometry.dispose();ironMesh.geometry.dispose();brassMesh.geometry.dispose()
  glowMesh.geometry.dispose();glowMat.dispose();smokeTex.dispose()
  for(const p of pipePuffs)p.sm.dispose()
 })
}

// ── Custom Enterable Building 2: Halle aux Poutres (Sliding-Door Hoist Shed) ─
// Completely different outline from Bureau du Trieur: NO front porch! Instead:
// - Cantilevered triangular hoist-gable hood projecting 1.35 m from the roof peak
//   with exposed oak cathead beam & hanging forged-iron chain-pulley hook
// - Heavy X-braced sliding timber barn doors hanging from an overhead black-iron
//   rail track & roller wheels, rolled wide open to either side of the gear bay
// - High horizontal multi-pane workshop clerestory transom windows under the eaves!
// - ZERO text signboards!
function drawVeuveScaleHouse(kit,bldg,y){
 bldg._yard=null
 const W=7.8,D=5.8,hw=W/2,hd=D/2,wallH=3.10,roofH=2.15,plinthH=.14
 const g=new T.Group()
 g.position.set(bldg.x,y,bldg.z)
 g.rotation.y=bldg.a||0
 const wallParts=[],trimParts=[],woodParts=[],roofParts=[],ironParts=[],glowParts=[]

 const bayW=2.68,bayH=2.36,sideW=(W-bayW)/2
 // Heavy timber foundation sills + flush plank floor + rugged drive-in timber apron (NO porch roof!)
 addBox(woodParts,W+.18,.18,D+.18,0,plinthH-.04,0,0x8a7c6a)
 addBox(woodParts,3.4,.12,.95,0,plinthH-.07,hd+.48,0x7c6e5c) // sloped loading sill ramp

 // Weathered warm-ash whitewashed board-and-batten walls with wide open tool-bay (+Z)
 addBox(wallParts,W,wallH,.28,0,plinthH+wallH/2,-hd+.14,0xefeae0,0,0,0,2.2)
 addBox(wallParts,.28,wallH,D,-hw+.14,plinthH+wallH/2,0,0xebe6dc,0,0,0,2.2)
 addBox(wallParts,.28,wallH,D,hw-.14,plinthH+wallH/2,0,0xebe6dc,0,0,0,2.2)
 addBox(wallParts,sideW,wallH,.28,-hw+sideW/2,plinthH+wallH/2,hd-.14,0xf2ede2,0,0,0,2.2)
 addBox(wallParts,sideW,wallH,.28,hw-sideW/2,plinthH+wallH/2,hd-.14,0xf2ede2,0,0,0,2.2)
 addBox(wallParts,bayW+.24,wallH-bayH,.28,0,plinthH+bayH+(wallH-bayH)/2,hd-.14,0xefeae0,0,0,0,2.2)

 // Dark slate corner trim & thick timber door jambs
 for(const sx of [-hw+.06,hw-.06]){
  for(const sz of [-hd+.06,hd-.06]){
   addBox(trimParts,.16,wallH+.04,.16,sx,plinthH+wallH/2,sz,0x344654)
  }
 }
 addBox(woodParts,.18,bayH,.34,-bayW/2-.08,plinthH+bayH/2,hd-.12,0x665848)
 addBox(woodParts,.18,bayH,.34,bayW/2+.08,plinthH+bayH/2,hd-.12,0x665848)
 addBox(woodParts,bayW+.38,.18,.34,0,plinthH+bayH+.08,hd-.12,0x665848)

 // OVERHEAD BLACK-IRON SLIDING DOOR TRACK + HEAVY X-BRACED SLIDING BARN DOORS!
 const trackY=plinthH+bayH+.24
 addBox(ironParts,5.8,.09,.08,0,trackY,hd+.10,0x24282e) // continuous iron rail
 for(const bx of [-2.6,-1.4,0,1.4,2.6]){
  addBox(ironParts,.08,.16,.14,bx,trackY,hd+.05,0x2c3038) // rail brackets
 }
 // Two heavy X-braced barn doors slid open onto the side walls
 for(const side of [-1,1]){
  const dx=side*(bayW/2+.86)
  const dw=1.42,dh=bayH-.04,dy=plinthH+dh/2
  addBox(trimParts,dw,dh,.08,dx,dy,hd+.10,0x3f5464) // slate-blue plank door leaf
  // Framing rails + bold diagonal X-braces!
  addBox(trimParts,dw+.02,.12,.11,dx,dy+dh/2-.06,hd+.11,0x2e404e)
  addBox(trimParts,dw+.02,.12,.11,dx,dy-dh/2+.06,hd+.11,0x2e404e)
  addBox(trimParts,.12,dh,.11,dx-dw/2+.06,dy,hd+.11,0x2e404e)
  addBox(trimParts,.12,dh,.11,dx+dw/2-.06,dy,hd+.11,0x2e404e)
  addPart(trimParts,beamGeo([dx-dw/2+.10,dy-dh/2+.10,hd+.12],[dx+dw/2-.10,dy+dh/2-.10,hd+.12],.05,.05,6),0x2e404e)
  addPart(trimParts,beamGeo([dx+dw/2-.10,dy-dh/2+.10,hd+.12],[dx-dw/2+.10,dy+dh/2-.10,hd+.12],.05,.05,6),0x2e404e)
  // Two overhead forged-iron roller wheels & strap hangers per door
  for(const rx of [-.42,.42]){
   addCyl(ironParts,.10,.10,.06,dx+rx,trackY+.04,hd+.10,0x282c32,10,PI/2)
   addBox(ironParts,.07,.38,.05,dx+rx,trackY-.16,hd+.14,0x20242a)
  }
 }

 // Main gable roof + PROJECTING CANTILEVERED HOIST-GABLE HOOD (+Z peak)!
 addGableTriangles(wallParts,W,D,roofH,0,plinthH+wallH,0,0xebe5d8)
 addGableRoof(roofParts,W,D,roofH,0,plinthH+wallH,0,0x525c66,.44)
 // Projecting triangular hoist hood jutting 1.35 m out from the front peak!
 const hoodZ=hd+.72,hoodW=2.9,hoodH=1.18,hoodBaseY=plinthH+wallH+roofH-hoodH+.06
 const hSlope=hypot(hoodW/2+.22,hoodH)+.08,hAng=atan2(hoodH,hoodW/2+.22)
 addBox(roofParts,hSlope,.13,1.65,-(hoodW/2+.22)/2,hoodBaseY+hoodH/2+.04,hoodZ,0x4c5660,0,0,hAng,2.1)
 addBox(roofParts,hSlope,.13,1.65,(hoodW/2+.22)/2,hoodBaseY+hoodH/2+.04,hoodZ,0x4c5660,0,0,-hAng,2.1)
 // Protruding squared oak cathead hoist-beam + diagonal braces + hanging iron pulley & hook!
 const beamY=plinthH+wallH+roofH-.48
 addBox(woodParts,.24,.24,2.15,0,beamY,hd+.82,0x6e5c4a)
 addPart(woodParts,beamGeo([-.65,plinthH+wallH-.05,hd+.02],[-.12,beamY-.06,hd+1.15],.075,.07,6),0x685846)
 addPart(woodParts,beamGeo([.65,plinthH+wallH-.05,hd+.02],[.12,beamY-.06,hd+1.15],.075,.07,6),0x685846)
 // Pulley sheave wheel, iron chain, and curved lifting hook hanging under the cathead!
 addCyl(ironParts,.22,.22,.10,0,beamY-.28,hd+1.42,0x2a2e34,12,0,0,PI/2)
 addCyl(ironParts,.028,.028,1.18,0,beamY-.92,hd+1.42,0x343840,6)
 addCyl(ironParts,.11,.11,.05,0,beamY-1.56,hd+1.42,0x262a30,10,PI/2) // iron hook loop

 // HIGH HORIZONTAL CLERESTORY WORKSHOP TRANSOM WINDOWS (totally distinct from Shanty!)
 // Horizontal 4-pane clerestory ribbon along both side walls high under the eaves
 for(const sx of [-hw,hw]){
  addHollowWindowX(trimParts,glowParts,sx,plinthH+2.38,0,3.45,.66,{
   dir:sx>0?1:-1,cols:4,rows:1,frameCol:0x344654,sillCol:0x2a3a46
  })
 }
 // Horizontal 3-pane workshop transom window right above the wide sliding-door track!
 addHollowWindowZ(trimParts,glowParts,null,0,plinthH+wallH+.46,hd,1.76,.56,{
  dir:1,cols:3,rows:1,frameCol:0x344654,sillCol:0x2a3a46
 })

 // Interior workbench, coiled iron hoist-chain drum, chopping block with embedded broadaxe!
 addBox(woodParts,3.2,.84,.82,0,plinthH+.42,-hd+1.05,0x9e886c)
 addCyl(ironParts,.34,.34,.42,-2.2,plinthH+.42,-.2,0x363a40,12)
 addCyl(woodParts,.28,.30,.86,2.25,plinthH+.43,.1,0x7e6852,12)
 // Broadaxe planted upright in chopping block
 addPart(woodParts,beamGeo([2.25,plinthH+.86,.1],[2.48,plinthH+1.52,.22],.028,.024,6),0xb69c78)
 addBox(ironParts,.04,.26,.34,2.25,plinthH+.92,.1,0x3a4048,0,0,.18)

 const glowMat=new T.MeshStandardMaterial({
  color:0x324656,emissive:0xffa83e,emissiveIntensity:.02,roughness:.14,metalness:.24,vertexColors:true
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
  glowMat.emissiveIntensity=.02+night*1.28
 })

 onKitClose(kit,()=>{
  wallMesh.geometry.dispose();trimMesh.geometry.dispose();woodMesh.geometry.dispose()
  roofMesh.geometry.dispose();ironMesh.geometry.dispose()
  glowMesh.geometry.dispose();glowMat.dispose()
 })
}

// ── Hero Prop: 9.4 m Runaway Timber Boom-Crane Hoist (Live 3-Act Comedy!),
//    Squared Waney-Pine Rollway + Philémon's Flying Red Lunch-Tin,
//    burning(blaze) Branding Brazier, Bouncing Brass Weigh-Scale,
//    Roadside Broadaxe & Caliper Pine Totem (ZERO text!), & yard.js Ground ─
function drawVeuveScalingHoist(kit){
 const ground=kit.ground
 const host=new T.Group()
 host.name='Veuve Scaling Yard Hoist & Rollway'
 kit.root.add(host)
 const disposables=[]

 // 1. Shared yard.js ground blending (broadaxe chips, curving wheelRuts, merged yardPools!)
 buildVeuveYard(host,ground,disposables)

 const waneyParts=[],timberParts=[],ironParts=[],brassParts=[],paintParts=[]

 const addWaneyBaulk=(list,len,w,x,y,z,ry=0,col=0xe6dcc8)=>{
  addBox(list,w,w,len,x,y,z,col,ry,0,0,2.4)
  const s=sin(ry),c=cos(ry)
  for(const end of [-len/2-.01,len/2+.01]){
   addBox(timberParts,w*.84,w*.84,.04,x+s*end,y,z+c*end,0xb4a488,ry)
  }
 }

 // 2. Tall 9.4 m Timber Boom-Crane Hoist at (-1.5, -0.5)!
 const mx=-1.5,mz=-0.5,my=ground(mx,mz)
 addBox(timberParts,2.2,.68,2.2,mx,my+.32,mz,0x6e6052)
 addBox(ironParts,2.3,.09,2.3,mx,my+.58,mz,0x32363c)
 addCyl(timberParts,.22,.28,9.4,mx,my+4.7,mz,0x7e6d5a,8)
 addCyl(ironParts,.30,.30,.24,mx,my+9.35,mz,0x2e3238,8)
 for(const [ax,az] of [[mx-5.2,mz-3.8],[mx-4.8,mz+4.6]]){
  const ay=ground(ax,az)
  addBox(timberParts,1.4,.52,1.4,ax,ay+.24,az,0x6a5c4e)
  addPart(timberParts,beamGeo([ax,ay+.42,az],[mx,my+8.8,mz],.15,.13,8),0x786856)
  addPart(timberParts,beamGeo([ax,ay+.38,az],[mx,my+.55,mz],.14,.14,8),0x6e5f4e)
 }
 // Forged iron winch housing, hoist drum & toothed ratchet wheel on south face of mast
 const wy=my+1.25
 addBox(ironParts,.92,.48,.58,mx,wy,mz+.52,0x2e3238)
 addCyl(ironParts,.22,.22,.72,mx,wy,mz+.58,0x42464e,12,0,0,PI/2)
 addCyl(ironParts,.32,.32,.07,mx+.42,wy,mz+.58,0x34383e,14,0,0,PI/2)

 // Animated Winch Crank Handle (spins backward furiously on pawl slip!)
 const crankPivot=new T.Group()
 crankPivot.position.set(mx+.48,wy,mz+.58)
 host.add(crankPivot)
 const crankIron=[],crankWood=[]
 addPart(crankIron,beamGeo([0,0,0],[0,.46,0],.032,.032,6),0x3c4046)
 addPart(crankWood,beamGeo([0,.46,0],[.36,.46,0],.042,.042,8),0xb69262)
 const crankIronMesh=new T.Mesh(mergeParts(crankIron),sharedIronMat())
 const crankWoodMesh=new T.Mesh(mergeParts(crankWood),sharedTimberFrameMat())
 crankPivot.add(crankIronMesh,crankWoodMesh)
 disposables.push(crankIronMesh.geometry,crankWoodMesh.geometry)

 // Visible bright tamarack brake-wedge jammed beside the ratchet wheel (kicked by visitors!)
 const wedgePivot=new T.Group()
 wedgePivot.position.set(mx+.42,wy-.34,mz+.82)
 host.add(wedgePivot)
 const wedgeGeo=paintGeo(new T.BoxGeometry(.18,.14,.42),0xd8a84e)
 const wedgeMesh=new T.Mesh(wedgeGeo,sharedPaintedWoodMat())
 wedgeMesh.rotation.x=-.24
 wedgePivot.add(wedgeMesh)
 disposables.push(wedgeGeo)

 // Animated Swinging Jib Arm Pivot Group!
 const jibPivot=new T.Group()
 jibPivot.position.set(mx,my+1.8,mz)
 host.add(jibPivot)
 const jibWood=[],jibIron=[]
 addPart(jibWood,beamGeo([0,0,0],[6.2,5.6,0],.16,.13,8),0x82705c)
 addPart(jibIron,beamGeo([0,7.4,0],[6.2,5.6,0],.035,.035,6),0x363a40)
 addCyl(jibIron,.26,.26,.12,6.2,5.55,0,0x32363c,12,PI/2)
 const jibWoodMesh=new T.Mesh(mergeParts(jibWood),sharedTimberFrameMat())
 const jibIronMesh=new T.Mesh(mergeParts(jibIron),sharedIronMat())
 jibWoodMesh.castShadow=jibWoodMesh.receiveShadow=true
 jibPivot.add(jibWoodMesh,jibIronMesh)
 disposables.push(jibWoodMesh.geometry,jibIronMesh.geometry)

 // Suspended Hoist Cable + Iron Timber-Dogs + Massive 6.2 m Squared Waney-Pine Baulk!
 const hoistHang=new T.Group()
 hoistHang.position.set(6.2,5.5,0)
 jibPivot.add(hoistHang)
 const cableGeo=new T.CylinderGeometry(.026,.026,1.0,6)
 const cableMesh=new T.Mesh(cableGeo,sharedIronMat())
 cableMesh.position.set(0,-.5,0)
 hoistHang.add(cableMesh)
 const loadPivot=new T.Group()
 hoistHang.add(loadPivot)
 const loadWaney=[],loadIron=[]
 // Pivot at top shackle ring (0,0,0) so cable stays locked during 25-deg tilts!
 addCyl(loadIron,.09,.09,.05,0,0,0,0x2c3036,10,0,0,PI/2)
 addBox(loadWaney,.64,.64,6.2,0,-1.05,0,0xeee4d0,0,0,0,2.4)
 addBox(loadIron,.76,.09,.18,0,-.67,-1.15,0x2e3238)
 addBox(loadIron,.76,.09,.18,0,-.67,1.15,0x2e3238)
 addPart(loadIron,beamGeo([0,0,0],[0,-.65,-1.15],.026,.026,6),0x363a40)
 addPart(loadIron,beamGeo([0,0,0],[0,-.65,1.15],.026,.026,6),0x363a40)
 const loadWaneyMesh=new T.Mesh(mergeParts(loadWaney),sharedWaneyPineMat())
 const loadIronMesh=new T.Mesh(mergeParts(loadIron),sharedIronMat())
 loadWaneyMesh.castShadow=loadWaneyMesh.receiveShadow=true
 loadPivot.add(loadWaneyMesh,loadIronMesh)
 disposables.push(cableGeo,loadWaneyMesh.geometry,loadIronMesh.geometry)

 // 3. Raised Cant-Hook Scaling Rollway & Tiered Waney-Pine Baulk Stacks!
 for(const rz of [-3.4,1.8]){
  addBox(timberParts,6.2,.28,.34,3.4,ground(3.4,rz)+.32,rz,0x6e6050)
  for(const sx of [.6,3.4,6.2]){
   addBox(timberParts,.36,.36,.42,sx,ground(sx,rz)+.14,rz,0x5e5246)
  }
 }
 for(let i=0;i<6;i++){
  const bx=1.1+i*.88,bz=-.8+(i%2)*.18
  const col=[0xeee4d0,0xe4dac6,0xdcd2be,0xeae0cc][i%4]
  addWaneyBaulk(waneyParts,6.8,.58,bx,ground(bx,bz)+.74,bz,.02*(i%3-1),col)
 }
 for(let row=0;row<3;row++){
  const cnt=4-row
  for(let k=0;k<cnt;k++){
   const bx=-3.4+k*.70+row*.35,bz=-10.4
   const by=ground(bx,bz)+.34+row*.58
   const col=[0xe8dec9,0xded4be,0xd4cab4][((row+k)%3)]
   addWaneyBaulk(waneyParts,7.2,.58,bx,by,bz,.08,col)
  }
 }

 // PHILÉMON'S FLYING RED TIN LUNCH-PAIL (parented to host at rollway NE corner!)
 // Rockets skyward and tumbles whenever Gidéon's runaway hoist drops a baulk!
 const tinX=5.50,tinZ=-3.55,tinBaseY=ground(tinX,tinZ)+1.03
 const lunchTinGroup=new T.Group()
 lunchTinGroup.position.set(tinX,tinBaseY,tinZ)
 host.add(lunchTinGroup)
 const tinPaint=[],tinBrass=[],tinIron=[]
 addBox(tinPaint,.36,.26,.24,0,.13,0,0xcc3226) // bright vermilion lunchbox body
 addCyl(tinPaint,.12,.12,.36,0,.28,0,0xb8291e,10,0,0,PI/2) // vaulted dome lid
 addBox(tinBrass,.06,.09,.04,-.10,.23,.13,0xe2bc52) // brass lid clasp L
 addBox(tinBrass,.06,.09,.04,.10,.23,.13,0xe2bc52) // brass lid clasp R
 addPart(tinIron,beamGeo([-.12,.34,0],[0,.46,0],.014,.014,6),0x30343a) // bail handle
 addPart(tinIron,beamGeo([.12,.34,0],[0,.46,0],.014,.014,6),0x30343a)
 // Tin enamel coffee mug bouncing right alongside the pail
 addCyl(tinPaint,.065,.065,.14,.28,.07,.04,0xf0ece0,8)
 addBox(tinPaint,.05,.07,.02,.35,.07,.04,0x2e4c68)
 const tinPaintMesh=new T.Mesh(mergeParts(tinPaint),sharedPaintedWoodMat())
 const tinBrassMesh=new T.Mesh(mergeParts(tinBrass),sharedBrassMat())
 const tinIronMesh=new T.Mesh(mergeParts(tinIron),sharedIronMat())
 tinPaintMesh.castShadow=true
 lunchTinGroup.add(tinPaintMesh,tinBrassMesh,tinIronMesh)
 disposables.push(tinPaintMesh.geometry,tinBrassMesh.geometry,tinIronMesh.geometry)

 // Rollway slam wood-dust puffs when the two-ton baulk bounces!
 const dustTex=makeSoftSmokeTex(214,196,162)
 const slamPuffs=[]
 for(let i=0;i<4;i++){
  const sm=new T.SpriteMaterial({map:dustTex,transparent:true,opacity:0,depthWrite:false})
  const sp=new T.Sprite(sm)
  host.add(sp)
  slamPuffs.push({sp,sm,ang:(i/4)*PI*2+.4})
 }
 disposables.push(dustTex)

 // 4. Riveted Iron Culler's Branding Brazier at (3.2, -5.4) with LIVE burning(blaze)!
 const fbx=3.2,fbz=-5.4,fby=ground(fbx,fbz)
 for(let i=0;i<3;i++){
  const a=(i/3)*PI*2+.3
  addPart(ironParts,beamGeo([fbx+cos(a)*.52,fby,fbz+sin(a)*.52],[fbx+cos(a)*.30,fby+.68,fbz+sin(a)*.30],.04,.035,6),0x2c2e32)
 }
 addCyl(ironParts,.58,.36,.42,fbx,fby+.80,fbz,0x2a2c30,12)
 addCyl(ironParts,.62,.62,.06,fbx,fby+.98,fbz,0x383c42,12)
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

 const brazierFire=burning(blaze(fbx,fby+1.02,fbz,.68,.95,{n:6,sparks:true,halo:1.75}))
 host.add(brazierFire)

 // 5. Roadside Teamsters' Wooden Weigh-Scale Platform & Bouncing Brass Beam at (11.8, -1.5)!
 const wx=11.8,wz=-1.5,wy0=ground(wx,wz)
 addBox(timberParts,3.5,.12,6.2,wx,wy0+.04,wz,0x948470)
 addBox(ironParts,3.66,.14,.14,wx,wy0+.05,wz-3.12,0x34383e)
 addBox(ironParts,3.66,.14,.14,wx,wy0+.05,wz+3.12,0x34383e)
 addBox(ironParts,.14,.14,6.2,wx-1.78,wy0+.05,wz,0x34383e)
 addBox(ironParts,.14,.14,6.2,wx+1.78,wy0+.05,wz,0x34383e)
 // Slate-blue weigh-beam pillar + animated bouncing brass balance-beam & sliding poise!
 const pbx=wx-2.18,pbz=wz-1.2,pby=ground(pbx,pbz)
 addBox(paintParts,.44,1.62,.52,pbx,pby+.81,pbz,0x354c5e)
 addBox(paintParts,.62,.16,.72,pbx,pby+1.66,pbz,0xe4ded0)

 const weighBeamPivot=new T.Group()
 weighBeamPivot.position.set(pbx+.28,pby+1.36,pbz)
 host.add(weighBeamPivot)
 const wbGeo=paintGeo(new T.BoxGeometry(.06,.08,1.22),0xe0b852)
 const wbMesh=new T.Mesh(wbGeo,sharedBrassMat())
 weighBeamPivot.add(wbMesh)
 const poiseGeo=paintGeo(new T.CylinderGeometry(.095,.095,.18,10),0xd6ab48)
 const poiseMesh=new T.Mesh(poiseGeo,sharedBrassMat())
 poiseMesh.position.set(0,-.11,.28)
 weighBeamPivot.add(poiseMesh)
 disposables.push(wbGeo,poiseGeo)

 // 6. Roadside Highway 64 Emblem Monument at (12.6, -7.8) - ZERO TEXT BOARDS!
 //    Upright 3.8 m squared waney-pine totem crowned with giant crossed forged
 //    broadaxes, an arched brass scaling caliper, & hanging iron V-R brand iron!
 const nx=12.6,nz=-7.8,ny=ground(nx,nz)
 // Squared timber crib plinth + iron collar bands
 addBox(timberParts,1.45,.44,1.45,nx,ny+.20,nz,0x645648)
 addBox(ironParts,1.52,.07,1.52,nx,ny+.38,nz,0x2e3238)
 // Upright broadaxe-hewn squared white-pine totem column (3.55 m tall!)
 addBox(waneyParts,.58,3.55,.58,nx,ny+2.05,nz,0xeee2cc,0,0,0,2.2)
 addBox(ironParts,.64,.09,.64,nx,ny+1.25,nz,0x2e3238)
 addBox(ironParts,.64,.09,.64,nx,ny+2.85,nz,0x2e3238)
 // Slate-blue hipped rain cap on totem top
 addCyl(paintParts,.08,.56,.34,nx,ny+3.98,nz,0x354c5e,4,0,PI/4)
 // GIANT CROSSED FORGED BROADAXES bolted across the Highway 64 (+X) face!
 const axX=nx+.34,axY=ny+2.18
 addPart(timberParts,beamGeo([axX,axY-.86,nz-.74],[axX,axY+.86,nz+.74],.045,.040,8),0xc2a478)
 addPart(timberParts,beamGeo([axX,axY-.86,nz+.74],[axX,axY+.86,nz-.74],.045,.040,8),0xc2a478)
 // Flared dark-steel broadaxe blades angled cleanly at upper tips
 addBox(ironParts,.07,.44,.52,axX+.03,axY+.68,nz+.58,0x30363e,0,-.72,0)
 addBox(ironParts,.07,.44,.52,axX+.03,axY+.68,nz-.58,0x30363e,0,.72,0)
 addBox(brassParts,.09,.16,.16,axX+.04,axY,nz,0xe0b84e) // brass center boss
 // Arched brass scaling caliper crowning the totem + projecting highway iron arm!
 addBox(brassParts,.10,.12,1.65,nx,ny+3.45,nz,0xdcb44c)
 addBox(brassParts,.10,.78,.10,nx,ny+3.12,nz-.78,0xd6ae46,.0,.18,0)
 addBox(brassParts,.10,.78,.10,nx,ny+3.12,nz+.78,0xd6ae46,0,-.18,0)
 // Projecting iron arm toward Highway 64 (+X) carrying a swinging forged V-R brand iron!
 addBox(ironParts,1.18,.08,.08,nx+.72,ny+3.28,nz,0x2a2e34)
 addPart(ironParts,beamGeo([nx+.30,ny+2.74,nz],[nx+1.06,ny+3.28,nz],.032,.032,6),0x2a2e34)
 // Swinging forged-iron trade medallion (brass hoop + forged V-R iron bars - sculptural emblem!)
 const brandSignPivot=new T.Group()
 brandSignPivot.position.set(nx+1.08,ny+3.24,nz)
 host.add(brandSignPivot)
 const bsIron=[],bsBrass=[]
 addCyl(bsIron,.018,.018,.34,0,-.17,-.20,0x2e3238,6)
 addCyl(bsIron,.018,.018,.34,0,-.17,.20,0x2e3238,6)
 // Heavy dark-iron oval ring framed in gleaming brass
 addBox(bsIron,.07,.78,.88,0,-.72,0,0x2c323a)
 addBox(bsBrass,.09,.84,.08,0,-.72,-.44,0xe0b84e)
 addBox(bsBrass,.09,.84,.08,0,-.72,.44,0xe0b84e)
 addBox(bsBrass,.09,.08,.96,0,-.32,0,0xe0b84e)
 addBox(bsBrass,.09,.08,.96,0,-1.12,0,0xe0b84e)
 // Sculpted symmetric brass pine-tree & caliper-ring emblem on both faces (zero text!)
 addBox(bsBrass,.11,.48,.07,0,-.76,0,0xe8c45c) // pine trunk
 addBox(bsBrass,.11,.07,.54,0,-.86,0,0xe8c45c) // lower boughs
 addBox(bsBrass,.11,.07,.40,0,-.68,0,0xe8c45c) // mid boughs
 addBox(bsBrass,.11,.07,.24,0,-.52,0,0xe8c45c) // crown boughs
 addBox(bsBrass,.11,.12,.12,0,-.42,0,0xf0cc64,0,PI/4) // finial diamond
 const bsIronMesh=new T.Mesh(mergeParts(bsIron),sharedIronMat())
 const bsBrassMesh=new T.Mesh(mergeParts(bsBrass),sharedBrassMat())
 brandSignPivot.add(bsIronMesh,bsBrassMesh)
 disposables.push(bsIronMesh.geometry,bsBrassMesh.geometry)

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
  [fbx,fbz,11.5,11.5],
  [10.6,-3.5,11.0,9.5],
  [-7.2,-4.2,9.5,9.0],
  [-5.6,3.8,9.5,8.5]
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

 let localChaosUntil=0,localChaosLevel=0,brandBoostUntil=0,weighKickUntil=0
 if(kit.onEvent){
  kit.onEvent(ev=>{
   const id=ev?.id||ev?.doing||''
   const now=performance.now()*.001
   if(id==='kick-hoist-brake'){
    localChaosLevel=now<localChaosUntil?min(3,localChaosLevel+1):1
    localChaosUntil=now+28
   }
   if(id==='brand-waney-baulk')brandBoostUntil=now+18
   if(id==='weigh-road-load')weighKickUntil=now+10
  })
 }

 onKitTurn(kit,env=>{
  const wTime=env?.g?.w?.time??env?.t??0
  const now=performance.now()*.001
  const siteState=env?.g?.w?.province?.sites?.state
  const srvChaosActive=siteState&&(siteState[VEUVE_YARD_ID+'.gagChaosAt']??-999)+28>wTime
  const srvChaos=srvChaosActive?(siteState[VEUVE_YARD_ID+'.gagLevel']||1):0
  const locChaos=now<localChaosUntil?localChaosLevel:0
  const chaos=max(srvChaos,locChaos)

  const srvBrand=siteState&&(siteState[VEUVE_YARD_ID+'.brandBurstAt']??-999)+14>wTime?1:0
  const bBoost=max(srvBrand,max(0,min(1,(brandBoostUntil-now)/18)))
  const srvWeigh=siteState&&(siteState[VEUVE_YARD_ID+'.weighKickAt']??-999)+10>wTime?1:0
  const wKick=max(srvWeigh,max(0,min(1,(weighKickUntil-now)/10)))

  const night=env?.night!=null?env.night:max(0,min(1,1-(env?.day??1)*1.4))
  const st=veuveHoistState(wTime,chaos/3,bBoost)
  const gag=veuveYardGagState(wTime,chaos)

  // Live 3-act runaway boom-crane hoist comedy!
  jibPivot.rotation.y=st.jibYaw+gag.jibKick
  const drop=max(1.15,min(3.75,st.cableDrop+gag.dropKick))
  cableMesh.scale.y=drop
  cableMesh.position.y=-drop*.5
  loadPivot.position.y=-drop
  loadPivot.rotation.x=gag.baulkTilt
  loadPivot.rotation.z=st.sway+gag.baulkTilt*.22
  loadPivot.rotation.y=sin(wTime*.42)*.14+gag.baulkSpin

  // Winch crank spins backward furiously on pawl slip; wooden brake-wedge rattles loose!
  crankPivot.rotation.x=gag.crankSpin
  wedgePivot.position.z=mz+.82+(chaos>0?.18+abs(sin(wTime*9))*.08:0)
  wedgePivot.rotation.z=chaos>0?sin(wTime*14)*.45:0

  // Philémon's bright red tin lunch-pail launches skyward and tumbles off the rollway!
  lunchTinGroup.position.set(tinX,tinBaseY+gag.tinHop,tinZ)
  lunchTinGroup.rotation.set(gag.tinSpin*.65,gag.tinSpin*.35,gag.tinSpin)

  // Eulalie's roadside brass weigh-beam bounces & poise weight zips along the rail!
  const weighOsc=wKick*sin(wTime*11)*.46
  weighBeamPivot.rotation.x=gag.beamBounce+weighOsc
  poiseMesh.position.z=.28+sin(wTime*4.2+gag.beamBounce*5)*.16+wKick*.26*sin(wTime*7)

  // Rollway wood-dust puffs when the baulk thumps down
  for(const p of slamPuffs){
   const d=gag.slamDust
   p.sp.visible=d>.04
   if(p.sp.visible){
    const r=.6+d*1.6
    p.sp.position.set(3.2+cos(p.ang)*r,ground(3.2,-0.8)+.55+d*1.1,-0.8+sin(p.ang)*r)
    const sc=.75+d*1.85
    p.sp.scale.set(sc,sc,1)
    p.sm.opacity=d*.44
   }
  }

  // Gentle breeze sway on the hanging forged V-R highway emblem
  brandSignPivot.rotation.z=sin(wTime*1.35)*.08

  // Breathe branding-brazier embers & evening amber glow
  coalMat.emissiveIntensity=(.62+st.brandHeat*.55)*(1+night*.38)
  tipMat.emissiveIntensity=.95+st.brandHeat*.65
  fireLight.power=22+st.brandHeat*10
  const eveGlow=night>.10?min(1,(night-.10)/.35):0
  glowPoolMat.opacity=.62*eveGlow*(.88+.12*sin(wTime*2.8))
  yardGlowMesh.visible=eveGlow>.04
  haloMesh.visible=eveGlow>.05
 })

 onKitClose(kit,()=>{
  brazierFire.geometry?.dispose?.();brazierFire.material?.dispose?.()
  haloMesh.geometry?.dispose?.();haloMesh.material?.dispose?.()
  for(const p of slamPuffs)p.sm.dispose()
  for(const d of disposables)d.dispose?.()
 })
}

// Cheap distant LOD stand-in (<= 3 draws via shared Mason)
export function distantVeuveScalingYard(b,s){
 if(s.id!==VEUVE_YARD_ID)return
 const m=b.at(0,0,0,0)
 m.box('oak',0x7a6a58,-1.5,4.7,-0.5,.45,9.4,.45)
 m.box('oak',0xcabaa0,3.2,1.1,-0.8,5.8,1.1,6.4)
}

registerBuilding('veuve-cullers-shanty',drawVeuveCullersShanty)
registerBuilding('veuve-scale-house',drawVeuveScaleHouse)
registerProp('veuve-scaling-hoist',drawVeuveScalingHoist)
