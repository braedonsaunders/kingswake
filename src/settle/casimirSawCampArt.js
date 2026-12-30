// Bespoke WebGPU colour art for Casimir Saw-Camp & Misery-Whip Yard ("Camp de Scie Casimir"):
// Highway 535 North-Mid at (-40495, -5797):
// - Shared white-pine log & stump renderer (./pineLogs.js): grey-brown lengthwise-furrowed
//   white-pine bark + concentric-ringed sawn pine end-grain with darker heartwood & cracks
// - Two distinct building silhouettes (ZERO repeated dark sheds/porches/sign boxes):
//   * Low horizontal moss-chinked log Cook-Shanty ("Cuisine du Camp Casimir") with an
//     asymmetric north firewood lean-to, low 3-pane log windows & hanging iron dinner-triangle
//   * Tall bleached board-and-batten Saw-Filer's Shed ("Atelier du Limeur") with a steep
//     asymmetric shed roof & tall north-light studio glass bank pouring daylight over the vise
// - Ankle-deep yard of shredded pine bark, golden sawdust drifts, woodchips, muddy sleigh ruts
//   via shared yard.js + 9 standing felled white-pine stumps left across the clearing
// - Live animated 2-player misery-whip crosscut sawbuck, stone-ringed burning(blaze) bean-kettle
//   cook-fire, 22-log white-pine skidway, and 16 midday / 8 evening throng crew.
import * as T from 'three'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import {CASIMIR_ID,casimirSawState} from '../../shared/settle/casimirSawCamp.js'
import {registerBuilding,registerProp} from './registry.js'
import {burning,blaze} from '../flames.js'
import {yardApron,yardMaterial,yardPool,wheelRut} from './yard.js'
import {whitePineLogMaterials,addPineLog,addPineStump} from './pineLogs.js'
import {graniteMasonry} from '../webgpu/stonework.js'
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

function addBox(list,w,h,d,x,y,z,hex,ry=0,rx=0,rz=0,uvTile=0){
 const g=new T.BoxGeometry(w,h,d)
 if(uvTile>0)scaleBoxUVs(g,w,h,d,uvTile)
 if(rx)g.rotateX(rx)
 if(rz)g.rotateZ(rz)
 if(ry)g.rotateY(ry)
 g.translate(x,y,z)
 addPart(list,g,hex)
}

function addCyl(list,rt,rb,h,x,y,z,hex,seg=10,rx=0,rz=0,ry=0){
 const g=new T.CylinderGeometry(rt,rb,h,seg)
 if(rx)g.rotateX(rx)
 if(rz)g.rotateZ(rz)
 if(ry)g.rotateY(ry)
 g.translate(x,y,z)
 addPart(list,g,hex)
}

function beamGeo(a,b,r1=.07,r2=.07,seg=6){
 const va=new T.Vector3(a[0],a[1],a[2]),vb=new T.Vector3(b[0],b[1],b[2])
 const dir=vb.clone().sub(va),len=dir.length()
 if(len<1e-4)return new T.BoxGeometry(.02,.02,.02)
 const g=new T.CylinderGeometry(r2,r1,len,seg)
 const q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),dir.normalize())
 g.applyQuaternion(q)
 g.translate((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2)
 return g
}

function onKitClose(kit,fn){
 const prev=kit.close
 kit.close=()=>{prev?.();fn()}
}

function onKitTurn(kit,fn){
 const prev=kit.turn
 kit.turn=env=>{prev?.(env);fn(env)}
}

function mergeParts(parts){
 const m=mergeGeometries(parts,false)
 for(const p of parts)p.dispose()
 m.computeBoundingSphere()
 return m
}

function addGableRoof(parts,w,d,h,x,yBase,z,hex,ry=0,overhang=.42){
 const hw=w/2+overhang,hd=d/2+overhang
 const slopeLen=hypot(hw,h)
 const slopeAng=atan2(h,hw)
 const thickness=.12
 for(const side of [-1,1]){
  const g=new T.BoxGeometry(slopeLen,thickness,hd*2)
  g.rotateZ(-side*slopeAng)
  g.translate(side*hw/2,yBase+h/2+.02,0)
  if(ry)g.rotateY(ry)
  g.translate(x,0,z)
  addPart(parts,g,hex)
 }
 const ridge=new T.BoxGeometry(.18,.18,hd*2+.14)
 ridge.translate(0,yBase+h+.05,0)
 if(ry)ridge.rotateY(ry)
 ridge.translate(x,0,z)
 addPart(parts,ridge,0x443c32)
}

// Double-sided gable triangles so enterable interiors never show sky through gables!
function addGableTriangles(parts,w,d,h,x,yBase,z,hex,ry=0){
 const hw=w/2,hd=d/2
 const pos=new Float32Array([
  -hw,0,hd, hw,0,hd, 0,h,hd,
   hw,0,hd,-hw,0,hd, 0,h,hd,
   hw,0,-hd,-hw,0,-hd, 0,h,-hd,
  -hw,0,-hd, hw,0,-hd, 0,h,-hd
 ])
 const uvs=new Float32Array([
  0,0, 1,0, .5,1,  1,0, 0,0, .5,1,
  0,0, 1,0, .5,1,  1,0, 0,0, .5,1
 ])
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.BufferAttribute(pos,3))
 g.setAttribute('uv',new T.BufferAttribute(uvs,2))
 g.computeVertexNormals()
 g.translate(0,yBase,0)
 if(ry)g.rotateY(ry)
 g.translate(x,0,z)
 addPart(parts,g,hex)
}

// Double-sided shed/monopitch side-gable triangle (high at -hw = TRUE NORTH, low at +hw = South)
function addMonopitchTriangles(parts,w,d,hLow,hHigh,yBase,hex){
 const hw=w/2,hd=d/2
 const pos=new Float32Array([
  // Front +Z face (both windings)
  -hw,hLow,hd,  hw,hLow,hd, -hw,hHigh,hd,
   hw,hLow,hd, -hw,hLow,hd, -hw,hHigh,hd,
  // Back -Z face (both windings)
   hw,hLow,-hd, -hw,hLow,-hd, -hw,hHigh,-hd,
  -hw,hLow,-hd,  hw,hLow,-hd, -hw,hHigh,-hd
 ])
 const uvs=new Float32Array([
  0,0, 1,0, 1,1,  1,0, 0,0, 1,1,
  0,0, 1,0, 1,1,  1,0, 0,0, 1,1
 ])
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.BufferAttribute(pos,3))
 g.setAttribute('uv',new T.BufferAttribute(uvs,2))
 g.computeVertexNormals()
 g.translate(0,yBase,0)
 addPart(parts,g,hex)
}

// ── Shared WebGPU PBR Materials ──────────────────────────────────────────────
let _mossLogMat=null,_paleBoardMat=null,_cedarMat=null,_slabRoofMat=null
let _ironMat=null,_steelMat=null,_barkMulchMat=null,_sawdustMat=null

// Horizontal peeled pine logs packed with pale green-grey moss & lime chinking (Cook-Shanty!)
function sharedMossChinkLogMat(){
 if(_mossLogMat)return _mossLogMat
 const rng=makeRng(96411)
 const tex=makeCanvasTex(512,512,(ctx,W,H)=>{
  ctx.fillStyle='#5c5348'
  ctx.fillRect(0,0,W,H)
  const courses=7,ch=H/courses
  for(let r=0;r<courses;r++){
   const y=r*ch
   // Thick bright pale lime-and-green-moss chinking seam between horizontal logs
   ctx.fillStyle='#aeb498'
   ctx.fillRect(0,y,W,ch*.24)
   for(let m=0;m<110;m++){
    ctx.fillStyle=rng()<.52?'rgba(104,132,76,0.62)':'rgba(224,218,198,0.58)'
    ctx.fillRect(rng()*W,y+rng()*ch*.23,4+rng()*16,2+rng()*6)
   }
   // Cylindrical shaded peeled grey-brown pine log body
   const lg=ctx.createLinearGradient(0,y+ch*.17,0,y+ch)
   const v=96+Math.round(rng()*24)
   lg.addColorStop(0,`rgb(${v-18},${v-22},${v-26})`)
   lg.addColorStop(.26,`rgb(${v+26},${v+18},${v+8})`)
   lg.addColorStop(.68,`rgb(${v+6},${v},${v-8})`)
   lg.addColorStop(1,`rgb(${v-32},${v-34},${v-36})`)
   ctx.fillStyle=lg
   ctx.fillRect(0,y+ch*.17,W,ch*.83)
   // Subtle lengthwise wood grain & drying checks along each horizontal log
   ctx.strokeStyle='rgba(44,36,28,0.28)'
   ctx.lineWidth=1.2
   for(let g=0;g<9;g++){
    const gy=y+ch*.24+rng()*ch*.68
    ctx.beginPath();ctx.moveTo(0,gy);ctx.lineTo(W,gy+(rng()-.5)*4);ctx.stroke()
   }
  }
 },[1,1])
 _mossLogMat=new T.MeshStandardMaterial({map:tex,vertexColors:true,roughness:.92,metalness:.02})
 return _mossLogMat
}

// Bleached silvery-grey vertical board-and-batten spruce siding (Tall Saw-Filer's Shed!)
function sharedPaleBoardMat(){
 if(_paleBoardMat)return _paleBoardMat
 const rng=makeRng(96422)
 const tex=makeCanvasTex(512,512,(ctx,W,H)=>{
  ctx.fillStyle='#c4bfb4'
  ctx.fillRect(0,0,W,H)
  const boards=10,bw=W/boards
  for(let i=0;i<boards;i++){
   const x=i*bw
   const v=178+Math.round(rng()*28)
   ctx.fillStyle=`rgb(${v+2},${v},${v-5})`
   ctx.fillRect(x,0,bw-5,H)
   // Fine vertical silvery spruce grain
   for(let g=0;g<12;g++){
    ctx.fillStyle=rng()<.5?'rgba(110,104,96,0.16)':'rgba(232,228,220,0.14)'
    ctx.fillRect(x+rng()*(bw-6),0,1.2,H)
   }
   // Raised vertical batten strip & crisp shadow edge
   ctx.fillStyle=`rgb(${v-14},${v-15},${v-18})`
   ctx.fillRect(x+bw-6,0,5,H)
   ctx.fillStyle='rgba(48,46,42,0.44)'
   ctx.fillRect(x+bw-1.5,0,1.5,H)
  }
 },[1,1])
 _paleBoardMat=new T.MeshStandardMaterial({map:tex,vertexColors:true,roughness:.88,metalness:.03})
 return _paleBoardMat
}

function sharedCedarMat(){
 if(_cedarMat)return _cedarMat
 const rng=makeRng(96322)
 const tex=makeCanvasTex(256,256,(ctx,W,H)=>{
  ctx.fillStyle='#9e8f7b'
  ctx.fillRect(0,0,W,H)
  const planks=8,ph=H/planks
  for(let i=0;i<planks;i++){
   const y=i*ph
   const v=142+Math.round(rng()*28)
   ctx.fillStyle=`rgb(${v+6},${v+1},${v-6})`
   ctx.fillRect(0,y,W,ph-1.5)
   ctx.strokeStyle='rgba(64,54,44,0.20)'
   ctx.lineWidth=1
   for(let g=0;g<6;g++){
    const gy=y+2+rng()*(ph-4)
    ctx.beginPath();ctx.moveTo(0,gy);ctx.lineTo(W,gy+(rng()-.5)*3);ctx.stroke()
   }
   ctx.fillStyle='rgba(38,32,24,0.34)'
   ctx.fillRect(0,y+ph-1.8,W,1.8)
  }
 },[2.0,2.0])
 _cedarMat=new T.MeshStandardMaterial({map:tex,vertexColors:true,roughness:.90,metalness:.03})
 return _cedarMat
}

// Weathered mossy cedar-shake & tarred-slab roofing
function sharedSlabRoofMat(){
 if(_slabRoofMat)return _slabRoofMat
 const rng=makeRng(96344)
 const tex=makeCanvasTex(256,256,(ctx,W,H)=>{
  ctx.fillStyle='#5c5a52'
  ctx.fillRect(0,0,W,H)
  const rows=12,rh=H/rows
  for(let r=0;r<rows;r++){
   const y=r*rh,off=(r%2)*14
   for(let x=-16;x<W+16;x+=24){
    const v=88+Math.round(rng()*32)
    const moss=rng()<.22?12:0
    ctx.fillStyle=`rgb(${v-moss/2},${v+moss},${v-4})`
    ctx.fillRect(x+off,y,22.5,rh-1.6)
   }
   ctx.fillStyle='rgba(26,24,20,0.42)'
   ctx.fillRect(0,y+rh-2,W,2)
  }
 },[2.4,2.4])
 _slabRoofMat=new T.MeshStandardMaterial({map:tex,vertexColors:true,roughness:.94,metalness:.03})
 return _slabRoofMat
}

function sharedIronMat(){
 if(_ironMat)return _ironMat
 const rng=makeRng(96355)
 const tex=makeCanvasTex(128,128,(ctx,W,H)=>{
  ctx.fillStyle='#8c8c8e'
  ctx.fillRect(0,0,W,H)
  for(let i=0;i<500;i++){
   const g=98+Math.round(rng()*50)
   ctx.fillStyle=`rgba(${g},${g-1},${g-2},0.25)`
   ctx.fillRect(rng()*W,rng()*H,2+rng()*4,2+rng()*4)
  }
 })
 _ironMat=new T.MeshStandardMaterial({map:tex,vertexColors:true,roughness:.56,metalness:.56})
 return _ironMat
}

function sharedSteelMat(){
 if(_steelMat)return _steelMat
 _steelMat=new T.MeshStandardMaterial({color:0xd8dde2,vertexColors:true,roughness:.26,metalness:.82})
 return _steelMat
}

function sharedSawdustMat(){
 if(_sawdustMat)return _sawdustMat
 const rng=makeRng(96455)
 const tex=makeCanvasTex(256,256,(ctx,W,H)=>{
  ctx.fillStyle='#d8be88'
  ctx.fillRect(0,0,W,H)
  for(let i=0;i<2600;i++){
   const p=rng()
   ctx.fillStyle=p<.45?'rgba(244,224,174,0.52)':p<.78?'rgba(182,148,96,0.42)':'rgba(104,78,52,0.34)'
   ctx.fillRect(rng()*W,rng()*H,1.5+rng()*4,1+rng()*2.5)
  }
 },[2,2])
 _sawdustMat=new T.MeshStandardMaterial({map:tex,vertexColors:true,roughness:.96,metalness:.01})
 return _sawdustMat
}

function sharedBarkMulchMat(){
 if(_barkMulchMat)return _barkMulchMat
 const rng=makeRng(96466)
 const tex=makeCanvasTex(256,256,(ctx,W,H)=>{
  ctx.fillStyle='#4e4338'
  ctx.fillRect(0,0,W,H)
  for(let i=0;i<1800;i++){
   const p=rng()
   ctx.fillStyle=p<.45?'rgba(54,46,38,0.55)':p<.78?'rgba(102,88,72,0.45)':'rgba(196,170,124,0.30)'
   ctx.fillRect(rng()*W,rng()*H,3+rng()*10,1.5+rng()*3.5)
  }
 },[2,2])
 _barkMulchMat=new T.MeshStandardMaterial({map:tex,vertexColors:true,roughness:.96,metalness:.02})
 return _barkMulchMat
}

function makeSoftSmokeTex(r=238,g=236,b=230){
 return makeCanvasTex(128,128,(ctx,W,H)=>{
  const grad=ctx.createRadialGradient(W/2,H/2,4,W/2,H/2,W/2)
  grad.addColorStop(0,`rgba(${r},${g},${b},0.68)`)
  grad.addColorStop(.48,`rgba(${r},${g},${b},0.34)`)
  grad.addColorStop(.82,`rgba(${r},${g},${b},0.08)`)
  grad.addColorStop(1,`rgba(${r},${g},${b},0)`)
  ctx.fillStyle=grad
  ctx.fillRect(0,0,W,H)
 })
}

// ── Ankle-Deep Bark, Sawdust & Mud-Rutted Logging Yard via shared yard.js! ──
function buildCampYardGround(host,ground,disposables){
 const rng=makeRng(96377)
 const SIZE=34
 const toU=x=>((x+SIZE/2)/SIZE)*512
 const toV=z=>((z+SIZE/2)/SIZE)*512

 const tex=makeCanvasTex(512,512,(ctx,W,H)=>{
  // Rich dark shredded pine-bark & churned bush-mud camp floor base
  ctx.fillStyle='#52463a'
  ctx.fillRect(0,0,W,H)
  for(let i=0;i<7500;i++){
   const p=rng()
   ctx.fillStyle=p<.34?'rgba(52,44,36,0.48)'
    :p<.64?'rgba(104,88,68,0.38)'
    :p<.86?'rgba(182,154,110,0.34)'
    :'rgba(68,78,52,0.26)'
   ctx.fillRect(rng()*W,rng()*H,2+rng()*6,1.2+rng()*3.2)
  }

  // Heavy sled & log-wagon wheel ruts curving in off Highway 535 (-16,-1.5) to sawbuck & skidway
  ctx.save()
  ctx.lineCap='round'
  for(const off of [-.72,.72]){
   ctx.strokeStyle='rgba(42,35,28,0.52)'
   ctx.lineWidth=11
   ctx.beginPath()
   ctx.moveTo(toU(-16.5),toV(-1.5+off))
   ctx.quadraticCurveTo(toU(-6.0),toV(-2.2+off),toU(3.5),toV(-0.8+off))
   ctx.stroke()
   ctx.beginPath()
   ctx.moveTo(toU(-15.5),toV(-4.2+off))
   ctx.quadraticCurveTo(toU(-10.2),toV(-7.8+off),toU(-5.2),toV(-9.5+off))
   ctx.stroke()
  }
  ctx.restore()

  // Deep shredded grey-brown pine bark carpet around the 22-log skidway (-6.5, -10.5)
  const barkCarpet=ctx.createRadialGradient(toU(-6.5),toV(-10.5),16,toU(-6.5),toV(-10.5),128)
  barkCarpet.addColorStop(0,'rgba(64,52,42,0.88)')
  barkCarpet.addColorStop(.55,'rgba(82,68,54,0.56)')
  barkCarpet.addColorStop(1,'rgba(82,68,54,0)')
  ctx.fillStyle=barkCarpet;ctx.fillRect(0,0,W,H)
  for(let i=0;i<1600;i++){
   const ang=rng()*PI*2,rad=rng()*118
   const bx=toU(-6.5)+cos(ang)*rad,by=toV(-10.5)+sin(ang)*rad*.85
   ctx.fillStyle=rng()<.55?'rgba(48,40,32,0.62)':'rgba(136,114,84,0.44)'
   ctx.fillRect(bx,by,3+rng()*8,1.5+rng()*3)
  }

  // Wide golden-pale white-pine sawdust blanket spreading out from the misery-whip sawbuck (0, 0)
  const sawDrift=ctx.createRadialGradient(toU(0),toV(0),12,toU(0),toV(0),112)
  sawDrift.addColorStop(0,'rgba(226,198,142,0.92)')
  sawDrift.addColorStop(.42,'rgba(202,172,118,0.68)')
  sawDrift.addColorStop(.78,'rgba(164,136,92,0.28)')
  sawDrift.addColorStop(1,'rgba(140,116,80,0)')
  ctx.fillStyle=sawDrift;ctx.fillRect(0,0,W,H)
  for(let i=0;i<1800;i++){
   const ang=rng()*PI*2,rad=rng()*108
   const sx=toU(0)+cos(ang)*rad,sy=toV(0)+sin(ang)*rad*.9
   ctx.fillStyle=rng()<.62?'rgba(244,222,172,0.58)':'rgba(124,98,66,0.42)'
   ctx.fillRect(sx,sy,2+rng()*4,1.2+rng()*2.5)
  }

  // Secondary pale woodchip scatter around the chopping blocks & standing stumps
  for(const [cx,cz,r] of [[3.2,8.4,48],[-3.8,-5.2,44],[6.4,-7.5,52],[5.5,4.2,42]]){
   const wg=ctx.createRadialGradient(toU(cx),toV(cz),4,toU(cx),toV(cz),r)
   wg.addColorStop(0,'rgba(206,178,128,0.56)')
   wg.addColorStop(1,'rgba(206,178,128,0)')
   ctx.fillStyle=wg;ctx.fillRect(0,0,W,H)
  }

  // Dark charcoal & white birch-ash ring under the outdoor bean-kettle cook-fire (-2.5, 6.5)
  const ash=ctx.createRadialGradient(toU(-2.5),toV(6.5),8,toU(-2.5),toV(6.5),58)
  ash.addColorStop(0,'rgba(28,26,24,0.88)')
  ash.addColorStop(.52,'rgba(64,58,52,0.46)')
  ash.addColorStop(1,'rgba(78,72,64,0)')
  ctx.fillStyle=ash;ctx.fillRect(0,0,W,H)
 })

 const apronGeo=yardApron(ground,SIZE,SIZE,0,0,0)
 const apronMat=yardMaterial({map:tex,roughness:.96,metalness:.02})
 const apronMesh=new T.Mesh(apronGeo,apronMat)
 apronMesh.receiveShadow=true
 host.add(apronMesh)
 disposables.push(tex,apronGeo,apronMat)

 // Merged rainwater puddles in the muddy sleigh ruts (1 draw call!)
 const poolGeos=[
  yardPool(ground,-7.4,-2.8,2.6,1.6,.28),
  yardPool(ground,4.8,1.2,2.2,1.4,-.22)
 ]
 const mergedPools=mergeGeometries(poolGeos,false)
 for(const pg of poolGeos)pg.dispose()
 const poolMat=new T.MeshStandardMaterial({
  color:0x465864,roughness:.10,metalness:.44,transparent:true,opacity:.72,
  depthWrite:false,vertexColors:true,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2
 })
 const pm=new T.Mesh(mergedPools,poolMat)
 pm.receiveShadow=true
 host.add(pm)
 disposables.push(mergedPools,poolMat)
}

// ── Custom Enterable Building 1: Cuisine du Camp Casimir ─────────────────────
// LOW horizontal moss-chinked log shanty with an asymmetric side firewood lean-to,
// small low 3-pane log windows, ZERO front porch, ZERO cream sign box!
function drawCasimirCookShanty(kit,bldg,y){
 bldg._yard=null
 const W=7.6,D=5.6,hw=W/2,hd=D/2,wallH=2.18,roofH=1.48,plinthH=.16
 const g=new T.Group()
 g.position.set(bldg.x,y,bldg.z)
 g.rotation.y=bldg.a||0
 const stoneParts=[],logWallParts=[],barkParts=[],endParts=[],cedarParts=[],roofParts=[],ironParts=[],glowParts=[]

 const doorW=1.18,doorH=1.86
 // Low field-granite corner pads & broad granite threshold stone (using shared graniteMasonry!)
 addBox(stoneParts,W+.18,plinthH+.14,D+.18,0,plinthH/2-.06,0,0xb9b4ac)
 addBox(stoneParts,1.85,.18,1.05,0,.07,hd+.48,0xb8b2a8)

 // Low horizontal moss-and-lime chinked log walls with open doorway (+Z)
 addBox(logWallParts,W,wallH,.34,0,plinthH+wallH/2,-hd+.17,0xeeeae2,0,0,0,2.2)
 addBox(logWallParts,.34,wallH,D,-hw+.17,plinthH+wallH/2,0,0xe6e2da,0,0,0,2.2)
 addBox(logWallParts,.34,wallH,D,hw-.17,plinthH+wallH/2,0,0xe6e2da,0,0,0,2.2)
 const sideW=(W-doorW)/2
 addBox(logWallParts,sideW,wallH,.34,-hw+sideW/2,plinthH+wallH/2,hd-.17,0xf0ece4,0,0,0,2.2)
 addBox(logWallParts,sideW,wallH,.34,hw-sideW/2,plinthH+wallH/2,hd-.17,0xf0ece4,0,0,0,2.2)
 addBox(logWallParts,doorW+.22,wallH-doorH,.34,0,plinthH+doorH+(wallH-doorH)/2,hd-.17,0xeeeae2,0,0,0,2.2)

 // Real protruding saddle-notched white-pine log corners (using shared pineLogs.js with ringed ends!)
 for(let c=0;c<6;c++){
  const ly=plinthH+.20+c*.34
  const bTint=c%2?0xdcd7ce:0xd0cbc2
  // Back wall full log
  addPineLog(barkParts,endParts,{len:W+.86,r0:.15,r1:.15,x:0,y:ly,z:-hd+.17,rz:PI/2,seg:8,barkTint:bTint,seed:10+c})
  // Front wall log split cleanly around open doorway below lintel
  if(ly<plinthH+doorH-.04){
   const segL=(W+.86-doorW-.16)/2
   const cx=(doorW+.16)/2+segL/2
   addPineLog(barkParts,endParts,{len:segL,r0:.15,r1:.15,x:-cx,y:ly,z:hd-.17,rz:PI/2,seg:8,barkTint:bTint,seed:20+c})
   addPineLog(barkParts,endParts,{len:segL,r0:.15,r1:.15,x:cx,y:ly,z:hd-.17,rz:PI/2,seg:8,barkTint:bTint,seed:30+c})
  }else{
   addPineLog(barkParts,endParts,{len:W+.86,r0:.15,r1:.15,x:0,y:ly,z:hd-.17,rz:PI/2,seg:8,barkTint:bTint,seed:40+c})
  }
  // Side wall protruding notched logs
  for(const sx of [-hw+.17,hw-.17]){
   addPineLog(barkParts,endParts,{len:D+.84,r0:.15,r1:.15,x:sx,y:ly+.14,z:0,rx:PI/2,seg:8,barkTint:bTint,seed:50+c+(sx>0?7:0)})
  }
 }

 // Interior plank floor, heavy swung batten door, cast-iron cookstove & long shanty bench table
 addBox(cedarParts,W-.32,.14,D-.32,0,plinthH-.03,0,0x948068)
 addBox(cedarParts,doorW-.06,doorH-.06,.09,doorW/2-.14,plinthH+doorH/2,hd-.68,0x64523e,.95)
 addBox(cedarParts,.14,doorH,.38,-doorW/2-.06,plinthH+doorH/2,hd-.16,0x4c4034)
 addBox(cedarParts,.14,doorH,.38,doorW/2+.06,plinthH+doorH/2,hd-.16,0x4c4034)
 addBox(cedarParts,doorW+.28,.14,.38,0,plinthH+doorH+.06,hd-.16,0x4c4034)
 addBox(ironParts,1.45,.86,.86,-hw+1.45,plinthH+.43,-.55,0x2a2c2e)
 addBox(cedarParts,3.8,.12,1.10,1.0,plinthH+.76,-.2,0x9e8466)
 for(const dz of [-.82,.82])addBox(cedarParts,3.6,.10,.34,1.0,plinthH+.44,-.2+dz,0x8a7256)

 // Low shallow-pitched mossy cedar-slab roof with projecting eaves & fat black stovepipe
 addGableTriangles(logWallParts,W,D,roofH,0,plinthH+wallH,0,0xe0dcd4)
 addGableRoof(roofParts,W,D,roofH,0,plinthH+wallH,0,0x747668,0,.58)
 addCyl(ironParts,.17,.19,2.65,-hw+1.45,plinthH+wallH+roofH+.42,-.55,0x282a2c,10)
 addCyl(ironParts,.30,.17,.18,-hw+1.45,plinthH+wallH+roofH+1.78,-.55,0x222426,10)

 // ASYMMETRIC NORTH SIDE LEAN-TO (-X local = TRUE NORTH at a=-1.57, facing into the camp yard!)
 // Sloping shed roof off the log wall sheltering firewood cords, washbench & hanging dinner-triangle!
 const ltW=2.55,ltD=D-.4
 const ltHi=plinthH+wallH+.08,ltLo=plinthH+1.48
 const ltAng=atan2(ltHi-ltLo,ltW+.35)
 const ltLen=hypot(ltW+.48,ltHi-ltLo)
 addBox(roofParts,ltLen,.11,ltD+.55,-hw-ltW/2-.08,(ltHi+ltLo)/2+.05,0,0x727466,0,0,ltAng)
 // Rough peeled cedar lean-to posts & open firewood rack underneath
 for(const lz of [-ltD/2+.22,0,ltD/2-.22]){
  addCyl(cedarParts,.085,.095,ltLo-plinthH+.16,-hw-ltW+.12,(ltLo+plinthH)/2-.04,lz,0x6e5e4c,7)
 }
 addBox(cedarParts,.12,.14,ltD+.10,-hw-ltW+.12,ltLo-.04,0,0x645544)
 // Cordwood stack & tin washbench tucked beneath the north lean-to eave
 for(let r=0;r<4;r++){
  for(let k=0;k<4;k++){
   addPineLog(barkParts,endParts,{
    len:.95,r0:.085,r1:.08,x:-hw-.72,y:plinthH+.12+r*.16,z:-1.65+k*.20+(r%2)*.07,
    rz:PI/2,seg:6,barkTint:0xd4cfc6,seed:200+r*9+k
   })
  }
 }
 addBox(cedarParts,.65,.09,1.65,-hw-1.15,plinthH+.74,1.25,0x8e785c) // washbench
 addBox(cedarParts,.10,.72,.10,-hw-1.15,plinthH+.36,.62,0x78644c)
 addBox(cedarParts,.10,.72,.10,-hw-1.15,plinthH+.36,1.88,0x78644c)
 addCyl(ironParts,.24,.18,.14,-hw-1.15,plinthH+.85,1.25,0x9ca2a8,10) // galvanized washbasin

 // Suspended forged-iron Dinner-Triangle + striker hanging right at the front-north lean-to corner!
 const tx=-hw-1.45,ty=plinthH+1.26,tz=hd-.12
 addPart(ironParts,beamGeo([tx,ltLo+.04,tz],[tx,ty+.24,tz],.016,.016,5),0x2a2c2e)
 addPart(ironParts,beamGeo([tx,ty+.24,tz],[tx-.24,ty-.20,tz],.022,.022,6),0x36383c)
 addPart(ironParts,beamGeo([tx,ty+.24,tz],[tx+.24,ty-.20,tz],.022,.022,6),0x36383c)
 addPart(ironParts,beamGeo([tx-.24,ty-.20,tz],[tx+.22,ty-.20,tz],.022,.022,6),0x36383c)
 addPart(ironParts,beamGeo([tx+.34,ty+.16,tz],[tx+.34,ty-.24,tz],.016,.016,5),0x484a4e)

 // Low horizontal 3-pane shanty windows tucked between the log courses (NOT square 2x2!)
 for(const wx of [-2.25,2.25]){
  addBox(cedarParts,1.34,.66,.14,wx,plinthH+1.24,hd-.02,0x443a30)
  addBox(glowParts,1.16,.48,.05,wx,plinthH+1.24,hd+.04,0xffffff)
  for(const mx of [-.38,.38])addBox(cedarParts,.05,.52,.07,wx+mx,plinthH+1.24,hd+.06,0x443a30)
 }
 addBox(cedarParts,.14,.64,1.26,hw+.02,plinthH+1.24,0,0x443a30)
 addBox(glowParts,.05,.46,1.08,hw+.05,plinthH+1.24,0,0xffffff)

 // Iron lantern bracket beside doorway
 addBox(ironParts,.06,.06,.42,1.18,plinthH+1.94,hd+.22,0x2c2e30)
 addCyl(ironParts,.10,.08,.22,1.18,plinthH+1.76,hd+.38,0x2c2e30,8)

 // Hand-lettered dark-charred cedar lintel board nailed flush above the door (NO white sign box!)
 const signTex=makeCanvasTex(512,96,(ctx,SW,SH)=>{
  ctx.fillStyle='#3d342b';ctx.fillRect(0,0,SW,SH)
  ctx.fillStyle='rgba(24,20,16,0.35)';ctx.fillRect(0,0,SW,8);ctx.fillRect(0,SH-8,SW,8)
  ctx.fillStyle='#ede6d6';ctx.font='bold 34px Georgia,serif';ctx.textAlign='center'
  ctx.fillText('CUISINE · CAMP CASIMIR',SW/2,60)
 })
 const signMat=new T.MeshStandardMaterial({map:signTex,roughness:.92})
 const signGeo=new T.BoxGeometry(3.3,.54,.07)
 const signMesh=new T.Mesh(signGeo,signMat)
 signMesh.position.set(0,plinthH+wallH+.30,hd+.06)
 g.add(signMesh)

 const winDayCol=new T.Color(0x6d7d84),winEveCol=new T.Color(0xffe09c)
 const glowMat=new T.MeshStandardMaterial({
  color:winDayCol.clone(),emissive:0xffaa3c,emissiveIntensity:.06,roughness:.24,metalness:.18,vertexColors:true
 })
 const pineMats=whitePineLogMaterials()
 const stoneMesh=new T.Mesh(mergeParts(stoneParts),graniteMasonry({vertexColors:true}))
 const logWallMesh=new T.Mesh(mergeParts(logWallParts),sharedMossChinkLogMat())
 const barkMesh=new T.Mesh(mergeParts(barkParts),pineMats.bark)
 const endMesh=new T.Mesh(mergeParts(endParts),pineMats.end)
 const cedarMesh=new T.Mesh(mergeParts(cedarParts),sharedCedarMat())
 const roofMesh=new T.Mesh(mergeParts(roofParts),sharedSlabRoofMat())
 const ironMesh=new T.Mesh(mergeParts(ironParts),sharedIronMat())
 const glowMesh=new T.Mesh(mergeParts(glowParts),glowMat)
 for(const m of [stoneMesh,logWallMesh,barkMesh,endMesh,cedarMesh,roofMesh])m.castShadow=m.receiveShadow=true
 g.add(stoneMesh,logWallMesh,barkMesh,endMesh,cedarMesh,roofMesh,ironMesh,glowMesh)
 kit.root.add(g)

 // Woodsmoke rising from the shanty range chimney
 const smokeTex=makeSoftSmokeTex(236,232,226)
 const pipePuffs=[]
 const ca=cos(bldg.a||0),sa=sin(bldg.a||0)
 const pxLocal=-hw+1.45,pzLocal=-.55
 const pipeWx=bldg.x+pxLocal*ca+pzLocal*sa
 const pipeWz=bldg.z-pxLocal*sa+pzLocal*ca
 const pipeWy=y+plinthH+wallH+roofH+1.86
 for(let i=0;i<6;i++){
  const pm=new T.MeshBasicMaterial({map:smokeTex,transparent:true,opacity:.30,depthWrite:false,color:0xe8e4dc})
  const pg=new T.PlaneGeometry(1.05,1.05)
  const mesh=new T.Mesh(pg,pm)
  kit.root.add(mesh)
  pipePuffs.push({mesh,mat:pm,geo:pg,phase:i/6})
 }

 const lx=bldg.x+sa*(hd+1.0),lz=bldg.z+ca*(hd+1.0)
 kit.lights.push({x:lx,y:y+2.5,z:lz,colour:0xffbe66,power:16,reach:18,on:g2=>(g2?.day??1)<.72?1:0})
 onKitTurn(kit,env=>{
  const wTime=env?.g?.w?.time??env?.t??0
  const night=env?.night!=null?env.night:max(0,min(1,1-(env?.day??1)*1.4))
  glowMat.color.lerpColors(winDayCol,winEveCol,min(1,night*1.4))
  glowMat.emissiveIntensity=.05+night*1.95
  const camPos=env?.g?.cam?.position
  for(const p of pipePuffs){
   const u=(wTime*.13+p.phase)%1
   p.mesh.position.set(pipeWx+u*2.2+sin(wTime*.7+p.phase*7)*.32,pipeWy+u*5.0,pipeWz+u*1.1)
   const sc=.70+u*1.85
   p.mesh.scale.set(sc,sc,1)
   if(camPos)p.mesh.lookAt(camPos)
   p.mat.opacity=sin(u*PI)*.32*(1-night*.28)
  }
 })
 onKitClose(kit,()=>{
  for(const m of [stoneMesh,logWallMesh,barkMesh,endMesh,cedarMesh,roofMesh,ironMesh,glowMesh])m.geometry.dispose()
  glowMat.dispose();signGeo.dispose();signMat.dispose();signTex.dispose();smokeTex.dispose()
  for(const p of pipePuffs){p.geo.dispose();p.mat.dispose()}
 })
}

// ── Custom Enterable Building 2: Atelier du Limeur (Tall North-Light Shed!) ──
// Tall narrow bleached vertical board-and-batten workshop with a steep monopitch
// clerestory roof rising to 4.35 m on the north (+X local = true North!) with a huge
// continuous north-light studio glass bank pouring daylight directly over the saw-filing vise!
function drawCasimirFilerShed(kit,bldg,y){
 bldg._yard=null
 const W=5.4,D=6.2,hw=W/2,hd=D/2,hLow=2.45,hHigh=4.35,plinthH=.16
 const g=new T.Group()
 g.position.set(bldg.x,y,bldg.z)
 g.rotation.y=bldg.a||0
 const stoneParts=[],boardParts=[],cedarParts=[],roofParts=[],ironParts=[],steelParts=[],glowParts=[]

 const doorW=1.22,doorH=2.12
 // Coursed Shield granite foundation pad & threshold slab (shared graniteMasonry!)
 addBox(stoneParts,W+.18,plinthH+.14,D+.18,0,plinthH/2-.06,0,0xb9b4ac)
 addBox(stoneParts,1.65,.16,.88,.85,.06,hd+.42,0xb6b0a6)

 // Tall asymmetric vertical board-and-batten walls:
 // South wall (+X at a=-1.57): low 2.45 m; TRUE NORTH wall (-X): tall 4.35 m with huge north-light studio glass!
 addBox(boardParts,.28,hLow,D,hw-.14,plinthH+hLow/2,0,0xd6d2c8,0,0,0,2.4)
 // TRUE NORTH wall (-X): lower timber wainscot (1.68 m) + upper header (.75 m) + end piers framing huge north-light glass!
 const nWinY0=1.68,nWinH=1.92,nWinD=4.36
 addBox(boardParts,.28,nWinY0,D,-hw+.14,plinthH+nWinY0/2,0,0xdcd8ce,0,0,0,2.4)
 addBox(boardParts,.28,hHigh-(nWinY0+nWinH),D,-hw+.14,plinthH+nWinY0+nWinH+(hHigh-(nWinY0+nWinH))/2,0,0xdcd8ce,0,0,0,2.4)
 const nEndD=(D-nWinD)/2
 addBox(boardParts,.28,nWinH,nEndD,-hw+.14,plinthH+nWinY0+nWinH/2,-hd+nEndD/2,0xdcd8ce,0,0,0,2.4)
 addBox(boardParts,.28,nWinH,nEndD,-hw+.14,plinthH+nWinY0+nWinH/2,hd-nEndD/2,0xdcd8ce,0,0,0,2.4)

 // Back wall (-Z) & Front yard wall (+Z, with open doorway shifted right at x = +0.85 so vise sits right under the north-light!)
 addBox(boardParts,W,hLow,.28,0,plinthH+hLow/2,-hd+.14,0xd4d0c6,0,0,0,2.4)
 const dX=.85
 const leftW=(dX-doorW/2)-(-hw),rightW=hw-(dX+doorW/2)
 addBox(boardParts,leftW,hLow,.28,-hw+leftW/2,plinthH+hLow/2,hd-.14,0xdcd8ce,0,0,0,2.4)
 addBox(boardParts,rightW,hLow,.28,hw-rightW/2,plinthH+hLow/2,hd-.14,0xdcd8ce,0,0,0,2.4)
 addBox(boardParts,doorW+.20,hLow-doorH,.28,dX,plinthH+doorH+(hLow-doorH)/2,hd-.14,0xdcd8ce,0,0,0,2.4)
 // Monopitch sloping upper triangles on +Z and -Z gables (tall at -X North, low at +X South!)
 addMonopitchTriangles(boardParts,W,D,hLow,hHigh,plinthH,0xd4d0c6)

 // Steep single-slope monopitch shed roof (high at -X North, shedding rain down to +X South!)
 const slopeW=W+.92,slopeRise=hHigh-hLow
 const slopeLen=hypot(slopeW,slopeRise)
 const slopeAng=atan2(slopeRise,slopeW)
 addBox(roofParts,slopeLen,.13,D+.92,0,plinthH+(hLow+hHigh)/2+.08,0,0x64686a,0,0,-slopeAng)
 // Dark charcoal timber fascia & north drip-eave trim
 addBox(cedarParts,.14,.22,D+.96,-hw-.44,plinthH+hHigh+.16,0,0x3c3e42)
 addBox(cedarParts,.14,.20,D+.96,hw+.44,plinthH+hLow-.04,0,0x3c3e42)

 // HUGE CONTINUOUS NORTH-LIGHT STUDIO WINDOW BANK along the tall -X TRUE-NORTH wall (directly over the vise!)
 addBox(cedarParts,.12,nWinH+.18,nWinD+.18,-hw-.01,plinthH+nWinY0+nWinH/2,0,0x34383c)
 addBox(glowParts,.06,nWinH-.04,nWinD-.04,-hw-.07,plinthH+nWinY0+nWinH/2,0,0xffffff)
 for(let m=-2;m<=2;m++){
  addBox(cedarParts,.06,nWinH,.06,-hw-.09,plinthH+nWinY0+nWinH/2,m*.84,0x34383c)
 }
 addBox(cedarParts,.06,.06,nWinD,-hw-.09,plinthH+nWinY0+nWinH*.52,0,0x34383c)

 // Matching tall glazed clerestory workshop window on the front (+Z) north-left side above the exterior filing vise!
 addBox(cedarParts,1.92,1.28,.14,-1.15,plinthH+2.68,hd-.01,0x34383c)
 addBox(glowParts,1.74,1.10,.05,-1.15,plinthH+2.68,hd+.04,0xffffff)
 for(const mx of [-.55,0,.55])addBox(cedarParts,.05,1.14,.07,-1.15+mx,plinthH+2.68,hd+.06,0x34383c)
 addBox(cedarParts,1.78,.05,.07,-1.15,plinthH+2.68,hd+.06,0x34383c)

 // Interior floor, open workshop door, AND heavy interior north-light saw-filing vise right under the tall glass!
 addBox(cedarParts,W-.28,.14,D-.28,0,plinthH-.03,0,0x8a7864)
 addBox(cedarParts,doorW-.06,doorH-.06,.09,dX-doorW/2+.16,plinthH+doorH/2,hd-.68,0x4c4842,-.92)
 addBox(cedarParts,.12,doorH,.34,dX-doorW/2-.05,plinthH+doorH/2,hd-.14,0x3c3e42)
 addBox(cedarParts,.12,doorH,.34,dX+doorW/2+.05,plinthH+doorH/2,hd-.14,0x3c3e42)
 addBox(cedarParts,doorW+.24,.12,.34,dX,plinthH+doorH+.05,hd-.14,0x3c3e42)
 // Interior filing bench directly beneath the TRUE-NORTH glazing (-X wall!)
 addBox(cedarParts,.85,.12,4.2,-hw+.68,plinthH+.92,0,0x947c60)
 addBox(steelParts,.025,.20,2.15,-hw+.68,plinthH+1.14,0,0xdce2e8) // clamped interior crosscut saw under north light!
 addBox(ironParts,.58,.32,.28,1.15,plinthH+1.06,-hd+.82,0x343638) // saw-setting anvil

 // Exterior Saw-Filing Vise right outside the yard wall (+Z) beneath the tall north-side window!
 const vx=-1.18,vz=hd+.72
 addBox(cedarParts,2.10,.14,.30,vx,plinthH+1.04,vz,0x8d765c)
 addBox(cedarParts,.14,1.04,.24,vx-.78,plinthH+.52,vz,0x74604a)
 addBox(cedarParts,.14,1.04,.24,vx+.78,plinthH+.52,vz,0x74604a)
 addBox(steelParts,1.98,.20,.025,vx,plinthH+1.18,vz,0xdde2e8) // gleaming clamped steel saw blade!
 addCyl(cedarParts,.036,.036,.24,vx-1.02,plinthH+1.24,vz,0xb88652,7)
 addCyl(cedarParts,.036,.036,.24,vx+1.02,plinthH+1.24,vz,0xb88652,7)
 // Hanging rack of spare crosscut blades mounted flat on the exterior wall beside the vise
 for(const by of [1.46,1.82])addBox(steelParts,1.80,.15,.02,-1.18,plinthH+by,hd+.06,0xc8d0d8)

 // Wrought-iron bracket suspending a SHEET-IRON CROSSCUT SAW-BLADE SIGN (NO repeated rectangular signboard!)
 const sx=dX+.95,sy=plinthH+2.18,sz=hd+.48
 addBox(ironParts,.06,.06,.95,sx,sy+.36,sz-.05,0x2a2c30)
 addPart(ironParts,beamGeo([sx,sy+.36,sz+.35],[sx,sy+.14,sz+.35],.014,.014,5),0x2a2c30)
 addPart(ironParts,beamGeo([sx,sy+.36,sz-.25],[sx,sy+.14,sz-.25],.014,.014,5),0x2a2c30)
 addBox(steelParts,.03,.28,1.10,sx,sy,sz+.05,0xcfd6de) // hanging trade-sign saw blade!
 for(let k=-4;k<=4;k++)addBox(steelParts,.028,.07,.06,sx,sy-.17,sz+.05+k*.10,0xbcc4cc)

 // Iron lantern arm beside doorway
 addBox(ironParts,.06,.06,.42,dX-.82,plinthH+2.18,hd+.22,0x2c2e30)
 addCyl(ironParts,.10,.08,.22,dX-.82,plinthH+2.00,hd+.38,0x2c2e30,8)

 // Cool blue-sky north-light studio glass in daylight -> warm amber workshop lamp at evening!
 const glassDayCol=new T.Color(0x9ab4c4),glassEveCol=new T.Color(0xffe29e)
 const glowMat=new T.MeshStandardMaterial({
  color:glassDayCol.clone(),emissive:0xffad42,emissiveIntensity:.05,roughness:.16,metalness:.24,vertexColors:true
 })
 const stoneMesh=new T.Mesh(mergeParts(stoneParts),graniteMasonry({vertexColors:true}))
 const boardMesh=new T.Mesh(mergeParts(boardParts),sharedPaleBoardMat())
 const cedarMesh=new T.Mesh(mergeParts(cedarParts),sharedCedarMat())
 const roofMesh=new T.Mesh(mergeParts(roofParts),sharedSlabRoofMat())
 const ironMesh=new T.Mesh(mergeParts(ironParts),sharedIronMat())
 const steelMesh=new T.Mesh(mergeParts(steelParts),sharedSteelMat())
 const glowMesh=new T.Mesh(mergeParts(glowParts),glowMat)
 for(const m of [stoneMesh,boardMesh,cedarMesh,roofMesh])m.castShadow=m.receiveShadow=true
 g.add(stoneMesh,boardMesh,cedarMesh,roofMesh,ironMesh,steelMesh,glowMesh)
 kit.root.add(g)

 const ca=cos(bldg.a||0),sa=sin(bldg.a||0)
 const lx=bldg.x+sa*(hd+1.1),lz=bldg.z+ca*(hd+1.1)
 kit.lights.push({x:lx,y:y+3.0,z:lz,colour:0xffbe66,power:15,reach:18,on:g2=>(g2?.day??1)<.72?1:0})
 onKitTurn(kit,env=>{
  const night=env?.night!=null?env.night:max(0,min(1,1-(env?.day??1)*1.4))
  glowMat.color.lerpColors(glassDayCol,glassEveCol,min(1,night*1.4))
  glowMat.emissiveIntensity=.05+night*1.95
 })
 onKitClose(kit,()=>{
  for(const m of [stoneMesh,boardMesh,cedarMesh,roofMesh,ironMesh,steelMesh,glowMesh])m.geometry.dispose()
  glowMat.dispose()
 })
}

// ── Throng Company: 16 midday shanty-men + 8 evening camp-hands ─────────────
function makeCasimirCompany(kit){
 const s=kit.site
 const ground=kit.ground
 const slots=[]
 let built=false,released=false
 const specs=[
  {id:'cs-saw-1',role:'citizen',x:-.2,z:-1.55,a:.12,clip:'saw',prop:'saw',mode:'day'},
  {id:'cs-axe-1',role:'citizen',x:-3.8,z:-5.2,a:-.65,clip:'chop',prop:'axe',mode:'day'},
  {id:'cs-log-1',role:'citizen',path:[[-5.5,-7.5],[-2.5,-3.2],[2.5,-1.5],[-2.5,-3.2]],speed:.76,clip:'shoulder',prop:'log',mode:'all'},
  {id:'cs-barrow-1',role:'citizen',path:[[-1.8,-2.2],[4.8,-4.5],[6.8,-1.8],[2.5,2.5]],speed:.84,clip:'barrow',prop:'wheelbarrow',mode:'day'},
  {id:'cs-axe-2',role:'citizen',x:2.2,z:8.2,a:1.35,clip:'chop',prop:'axe',mode:'day'},
  {id:'cs-tally-1',role:'citizen',x:-4.4,z:-8.2,a:-.95,clip:'tally',prop:'books',mode:'day'},
  {id:'cs-crate-1',role:'citizen',path:[[-8.5,-6.2],[-6.8,-1.4],[-2.5,2.2],[-6.8,-1.4]],speed:.74,clip:'crate',prop:'crate',mode:'day'},
  {id:'cs-hammer-1',role:'citizen',x:5.2,z:-6.2,a:1.45,clip:'hammer',prop:'hammer',mode:'day'},
  {id:'cs-books-1',role:'citizen',x:5.6,z:-5.6,a:-2.2,clip:'idle',prop:'books',mode:'day'},
  {id:'cs-pail-1',role:'goodwife',path:[[7.2,6.2],[2.5,6.8],[-1.2,5.6],[2.8,5.8]],speed:.80,clip:'pail',prop:'bucket',mode:'day'},
  {id:'cs-basket-1',role:'goodwife',x:6.2,z:3.8,a:-1.35,clip:'idle',prop:'handbasket',mode:'day'},
  {id:'cs-spade-1',role:'citizen',x:-4.2,z:5.4,a:1.15,clip:'dig',prop:'spade',mode:'day'},
  {id:'cs-road-1',role:'goodwife',path:[[-10.4,-4.2],[-7.2,1.2],[-8.4,5.8],[-7.2,1.2]],speed:.92,clip:'walk',prop:'handbasket',mode:'day'},
  {id:'cs-road-2',role:'citizen',x:-8.6,z:-2.2,a:1.25,clip:'idle',prop:'bucket',mode:'all'},
  {id:'cs-road-3',role:'citizen',x:3.8,z:2.2,a:-2.4,clip:'idle',prop:'books',mode:'all'},
  {id:'cs-barrel-1',role:'citizen',x:6.6,z:7.4,a:2.1,clip:'idle',prop:'barrel',mode:'day'},
  {id:'cs-eve-1',role:'citizen',x:-4.8,z:5.2,a:1.15,clip:'idle',prop:'lantern',mode:'eve'},
  {id:'cs-eve-2',role:'citizen',path:[[-6.2,2.5],[1.2,3.4],[6.4,1.2],[1.2,3.4]],speed:.72,clip:'walk',prop:'lantern',mode:'eve'},
  {id:'cs-eve-3',role:'goodwife',x:3.4,z:6.4,a:-1.55,clip:'idle',prop:'lantern',mode:'eve'},
  {id:'cs-eve-4',role:'citizen',x:5.8,z:-4.2,a:-1.45,clip:'idle',prop:'lantern',mode:'eve'},
  {id:'cs-eve-5',role:'citizen',x:-1.8,z:-2.4,a:.55,clip:'idle',prop:'lantern',mode:'eve'}
 ]
 function ensure(throng){
  if(built||released||!throng)return
  built=true
  for(let i=0;i<specs.length;i++){
   const sp=specs[i]
   const seedNum=9650+i*47
   const r=seeded(seedNum)
   const as=sp.role==='goodwife'?'goodwife':'citizen'
   const look=outfit(as,r)
   const hatPick=r()
   const hat=as==='citizen'&&hatPick<.48
    ?{name:'tuque',tint:[0x8c2f27,0x2f4b6a,0x4c6238,0x6e543a][i%4]}
    :(as==='citizen'&&hatPick<.68?{name:'peaked',tint:0x363b42}:null)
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
   const isEve=(env?.night??0)>.25||(env?.day??1)<.52
   const px=g?.me?.x??g?.p?.x??1e9,pz=g?.me?.z??g?.p?.z??1e9
   for(const slot of slots){
    const active=slot.mode==='all'||(slot.mode==='day'?!isEve:isEve)
    if(!active){
     if(!slot.hidden){slot.hand.hide();slot.hidden=true}
     continue
    }
    slot.hidden=false
    let wx,wy,wz,yaw,clip=slot.clip||'idle',run=wTime
    if(slot.path){
     const dist=wTime*(slot.speed||.8)+(slot.seedNum%19)
     const pt=sampleLoop(slot.path,slot.totalLen,dist)
     const wp=kit.toWorld(pt.x,pt.z)
     wx=wp.x;wz=wp.z;wy=s.y+ground(pt.x,pt.z);yaw=pt.yaw
     run=dist
    }else{
     wx=slot._wx;wy=slot._wy;wz=slot._wz;yaw=slot.a||0
     run=wTime
    }
    const dx=wx-px,dz=wz-pz,dp=hypot(dx,dz)
    if(dp<1.25&&dp>1e-3){
     const push=(1.25-dp)/dp
     wx+=dx*push;wz+=dz*push
    }
    const held=(slot.id==='cs-log-1'||slot.id==='cs-road-2'||slot.id==='cs-road-3')&&isEve?'lantern':(slot.prop||null)
    if(held==='lantern'&&slot.clip==='shoulder')clip='walk'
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

// ── Hero Prop: Live Animated Misery-Whip Crosscut Sawbuck, 22-Log White-Pine
//    Skidway (./pineLogs.js), Ankle-Deep Bark/Sawdust/Stumps, Cook-Fire! ─────
function drawCasimirMiseryWhip(kit,pr){
 const ground=kit.ground
 const disposables=[]
 const host=new T.Group()
 kit.root.add(host)

 // 1. Ankle-deep bark, sawdust, mud-rutted sleigh tracks & puddles via shared yard.js!
 buildCampYardGround(host,ground,disposables)

 const stoneParts=[],cedarParts=[],barkParts=[],endParts=[],ironParts=[],steelParts=[],sawdustParts=[],barkMulchParts=[]

 // 2. Centerpiece: Misery-Whip Crosscut Sawbuck & 5.2 m White-Pine Butt-Log at (pr.x, pr.z)
 const sx=pr.x,sz=pr.z,sy=ground(sx,sz)
 {
  for(const dz of [-.95,.95]){
   addBox(cedarParts,4.8,.16,.24,sx,sy+.08,sz+dz,0x7d6d5c)
  }
  for(const bx of [-1.55,1.55]){
   addPart(cedarParts,beamGeo([sx+bx,sy,sz-.92],[sx+bx,sy+1.38,sz+.55],.10,.10,6),0x82705d)
   addPart(cedarParts,beamGeo([sx+bx,sy,sz+.92],[sx+bx,sy+1.38,sz-.55],.10,.10,6),0x82705d)
   addPart(cedarParts,beamGeo([sx+bx,sy+.58,sz-.66],[sx+bx,sy+.58,sz+.66],.07,.07,6),0x70604e)
  }
  // Massive 5.2 m white-pine butt-log with real lengthwise grey-brown bark & concentric-ringed sawn ends!
  addPineLog(barkParts,endParts,{len:2.52,r0:.43,r1:.41,x:sx-1.32,y:sy+1.04,z:sz,rz:PI/2,seg:14,barkTint:0xe2ddd4,endTint:0xf4ecdc,seed:101})
  addPineLog(barkParts,endParts,{len:2.52,r0:.41,r1:.40,x:sx+1.32,y:sy+1.04,z:sz,rz:PI/2,seg:14,barkTint:0xdcd7ce,endTint:0xf2ead8,seed:102})
  addCyl(ironParts,.36,.36,.10,sx,sy+1.04,sz,0x48321e,10,0,PI/2,0) // dark saw-kerf recess

  // Organic irregular ankle-deep golden sawdust drift heaped directly beneath the saw-kerf!
  for(const [dx,dz,rx,ry,rz] of [[0,0,1.15,.36,.95],[-.65,.38,.92,.18,.78],[.78,-.32,.88,.16,.72]]){
   const m=new T.DodecahedronGeometry(1,1)
   m.scale(rx,ry,rz)
   m.rotateY(dx*2+dz)
   m.translate(sx+dx,sy+ry*.35,sz+dz)
   addPart(sawdustParts,m,0xe6cc94)
  }

  // Four freshly bucked 1.1 m white-pine butt-rounds stacked beside the sawbuck (ringed ends!)
  let bIdx=0
  for(const [rx,rz,ry] of [[-2.7,2.15,.18],[-1.15,2.55,-.12],[1.45,2.45,.24],[2.95,2.05,-.22]]){
   const gy=ground(sx+rx,sz+rz)
   addPineLog(barkParts,endParts,{
    len:1.08,r0:.37,r1:.36,x:sx+rx,y:gy+.36,z:sz+rz,rz:PI/2,ry,seg:12,
    barkTint:bIdx%2?0xe0dbd2:0xd4cfc6,endTint:0xf4ecdc,seed:110+bIdx
   })
   bIdx++
  }
 }

 // Live Animated 2.15 m Steel Misery-Whip Crosscut Saw (separate moving Group!)
 const sawPivot=new T.Group()
 sawPivot.position.set(sx,sy+1.26,sz)
 {
  const bSteel=[],bWood=[]
  addBox(bSteel,.028,.22,2.18,0,0,0,0xdce2e8)
  for(let k=-8;k<=8;k++)addBox(bSteel,.024,.06,.05,0,-.13,k*.115,0xcad2da)
  for(const hz of [-1.06,1.06]){
   addCyl(bSteel,.032,.034,.08,0,.12,hz,0x44464a,8)
   addCyl(bWood,.036,.042,.42,0,.34,hz,0xc48f56,8)
  }
  const sMesh=new T.Mesh(mergeParts(bSteel),sharedSteelMat())
  const hMesh=new T.Mesh(mergeParts(bWood),sharedCedarMat())
  sMesh.castShadow=hMesh.castShadow=true
  sawPivot.add(sMesh,hMesh)
  host.add(sawPivot)
  disposables.push(sMesh.geometry,hMesh.geometry)
 }

 // Animated flying golden sawdust chips spraying from the kerf!
 const chipGeo=paintGeo(new T.BoxGeometry(.055,.04,.055),0xf0d292)
 const chipMat=new T.MeshStandardMaterial({color:0xf4d89a,roughness:.9,vertexColors:true})
 const N_CHIPS=14
 const chipInst=new T.InstancedMesh(chipGeo,chipMat,N_CHIPS)
 chipInst.frustumCulled=false
 host.add(chipInst)
 disposables.push(chipGeo,chipMat)

 // 3. Tiered 22-Log White-Pine Skidway at (-6.5, -10.5) using shared pineLogs.js!
 //    Grey-brown lengthwise-furrowed bark + ringed sawn ends with darker heartwood & cracks!
 {
  const lx=-6.5,lz=-10.5,ly=ground(lx,lz)
  for(const dx of [-1.85,1.85]){
   addBox(cedarParts,.28,.24,6.4,lx+dx,ly+.12,lz,0x6e5e4e)
   addBox(cedarParts,.34,.55,.32,lx+dx,ly+.34,lz+3.05,0x5e5042)
  }
  const tiers=[7,6,5,4]
  let idx=0
  for(let t=0;t<tiers.length;t++){
   const count=tiers[t]
   for(let j=0;j<count;j++){
    const zOff=(j-(count-1)/2)*.74
    const yOff=.52+t*.62
    const len=5.2+((idx*17)%7)*.14
    const bShade=[0xe4dfd6,0xd6d1c8,0xccc7be,0xdcd7ce][idx%4]
    const eShade=[0xf6eedc,0xeee4ce,0xe8dec6,0xf2e9d6][idx%4]
    addPineLog(barkParts,endParts,{
     len,r0:.35,r1:.33,x:lx+((idx%3)-1)*.18,y:ly+yOff,z:lz+zOff,rz:PI/2,seg:11,
     barkTint:bShade,endTint:eShade,seed:300+idx
    })
    idx++
   }
  }
  // Irregular ankle-deep stripped white-pine bark-slab & sawdust piles heaped along the foot of the skidway!
  const srng=makeRng(96521)
  for(let k=0;k<38;k++){
   const ang=srng()*PI*2,rad=2.2+srng()*2.8
   const bx=lx+cos(ang)*rad*1.15,bz=lz+sin(ang)*rad
   const by=ground(bx,bz)
   const w=.26+srng()*.58,d=.14+srng()*.24,h=.04+srng()*.07
   addBox(barkMulchParts,w,h,d,bx,by+h*.45,bz,srng()<.5?0x766c60:0x60564c,srng()*PI*2,(srng()-.5)*.28,(srng()-.5)*.28)
  }
 }

 // 4. Standing Felled White-Pine Stumps & Ankle-Deep Scattered Bark Slabs / Woodchips!
 {
  const stumps=[
   // [x, z, height, rTop, rBot, hasAxe] — all checked clear of buildings, paths, doings & cameras!
   [-2.7,-8.3,.74,.38,.48,true],   // chopping stump beside skidway with buried double-bit axe!
   [-11.2,-11.4,.68,.40,.54,false],
   [-11.8,3.6,.56,.34,.46,false],
   [-6.4,10.8,.82,.42,.56,false],
   [1.4,-11.2,.64,.36,.49,false],
   [4.6,-12.8,.52,.32,.44,false],
   [4.2,1.6,.46,.30,.40,false],
   [-5.8,3.4,.50,.32,.42,false],
   [7.2,10.4,.72,.38,.52,false]
  ]
  for(let i=0;i<stumps.length;i++){
   const [stx,stz,sth,rt,rb,hasAxe]=stumps[i]
   const sty=ground(stx,stz)
   addPineStump(barkParts,endParts,{
    h:sth,rTop:rt,rBot:rb,x:stx,y:sty,z:stz,ry:i*1.1,seg:11,
    barkTint:i%2?0xe0dbd2:0xd2cdc4,endTint:0xf2ead6,seed:500+i
   })
   // Scattered fresh pale woodchips & bark curls around the base of every felled stump!
   for(let c=0;c<10;c++){
    const ca=(c/10)*PI*2+i*.7,cr=rb+.12+(c%3)*.18
    const cx=stx+cos(ca)*cr,cz=stz+sin(ca)*cr,cy=ground(cx,cz)
    if(c%2===0)addBox(sawdustParts,.16,.035,.10,cx,cy+.02,cz,0xe6ce96,ca+.4,.1,-.1)
    else addBox(barkMulchParts,.24,.04,.13,cx,cy+.025,cz,0x746a5e,ca-.3,-.1,.12)
   }
   if(hasAxe){
    addBox(steelParts,.28,.16,.04,stx+.05,sty+sth+.06,stz,0xcdd4dc,.4)
    addPart(cedarParts,beamGeo([stx+.05,sty+sth+.06,stz],[stx+.68,sty+sth+.52,stz+.28],.028,.024,6),0xc89a64)
   }
  }

  // 55 scattered loose bark slabs, off-cut pine wedges & golden woodchips strewn across the camp yard!
  const drng=makeRng(96544)
  for(let i=0;i<55;i++){
   const cx=(drng()-.5)*22,cz=(drng()-.5)*21
   // Keep immediate fire ring & doorways tidy enough to walk
   if(hypot(cx-(-2.5),cz-6.5)<2.2)continue
   if(cx>7.2&&(abs(cz-5.5)<4.2||abs(cz-(-7.8))<4.0))continue
   const cy=ground(cx,cz)
   const isChip=drng()<.48
   const w=isChip?(.12+drng()*.22):(.22+drng()*.48)
   const d=isChip?(.08+drng()*.16):(.14+drng()*.26)
   const h=isChip?(.03+drng()*.04):(.04+drng()*.06)
   const ry=drng()*PI*2
   if(isChip){
    addBox(sawdustParts,w,h,d,cx,cy+h*.45,cz,drng()<.5?0xe8d098:0xd4b882,ry,(drng()-.5)*.2,(drng()-.5)*.2)
   }else{
    addBox(barkMulchParts,w,h,d,cx,cy+h*.45,cz,drng()<.5?0x84786a:0x6e6256,ry,(drng()-.5)*.25,(drng()-.5)*.25)
   }
  }
 }

 // 5. Stone-Ringed Outdoor Shanty Cook-Fire & Hanging Cast-Iron Bean-Kettle at (-2.5, 6.5)
 const fx=-2.5,fz=6.5,fy=ground(fx,fz)
 const emberParts=[]
 {
  const frng=makeRng(96388)
  for(let i=0;i<14;i++){
   const a=i/14*PI*2
   const rad=1.06+(frng()-.5)*.12
   const r=.22+frng()*.08
   const bg=new T.DodecahedronGeometry(r,1)
   bg.scale(1.18,.68,.94)
   bg.rotateY(a+frng()*.6)
   bg.translate(fx+cos(a)*rad,fy+r*.52,fz+sin(a)*rad)
   addPart(stoneParts,bg,[0xb8b2aa,0xa8a29a,0xc2bcb4][i%3])
  }
  addCyl(ironParts,.92,.96,.10,fx,fy+.06,fz,0x221b17,12)
  for(const [cx,cy,cz,ry] of [[-.22,.16,.10,.45],[.20,.16,-.14,-.55],[0,.24,.04,1.25],[-.14,.22,-.18,2.1]]){
   addCyl(cedarParts,.068,.076,.88,fx+cx,fy+cy,fz+cz,0x261b15,7,PI/2,0,ry)
  }
  for(let i=0;i<9;i++){
   const cg=new T.DodecahedronGeometry(.075+(i%3)*.022,0)
   cg.scale(1.15,.55,1.0)
   const a=i/9*PI*2,r=.18+(i%3)*.14
   cg.translate(fx+cos(a)*r,fy+.15,fz+sin(a)*r)
   addPart(emberParts,cg,i%2?0xc43c0e:0x88240a)
  }
  for(let k=0;k<3;k++){
   const a=k*PI*2/3+.35
   addPart(ironParts,beamGeo([fx+cos(a)*1.32,fy-.05,fz+sin(a)*1.32],[fx,fy+2.18,fz],.032,.028,6),0x2d2f32)
  }
  addPart(ironParts,beamGeo([fx,fy+2.15,fz],[fx,fy+1.38,fz],.018,.018,5),0x36383b)
  addCyl(ironParts,.44,.36,.52,fx,fy+1.08,fz,0x242628,12)
  addCyl(ironParts,.48,.48,.06,fx,fy+1.34,fz,0x303234,12)
  addCyl(ironParts,.38,.38,.05,fx,fy+1.31,fz,0x9e823c,10)
  for(const [bx,bz,ba] of [[-2.4,3.4,.12],[.4,6.4,1.52]]){
   const by=ground(bx,bz)
   addPineLog(barkParts,endParts,{len:2.4,r0:.21,r1:.21,x:bx,y:by+.42,z:bz,rz:PI/2,ry:ba,seg:10,barkTint:0xd8d2c8,seed:610+Math.round(bx*10)})
   addCyl(cedarParts,.15,.15,.44,bx-cos(ba)*.85,by+.16,bz+sin(ba)*.85,0x78644e,8,PI/2,0,ba)
   addCyl(cedarParts,.15,.15,.44,bx+cos(ba)*.85,by+.16,bz-sin(ba)*.85,0x78644e,8,PI/2,0,ba)
  }
 }
 const emberMat=new T.MeshStandardMaterial({
  color:0x942c0e,emissive:0xc83a0a,emissiveIntensity:.70,roughness:.76,vertexColors:true
 })
 const emberMesh=new T.Mesh(mergeParts(emberParts),emberMat)
 host.add(emberMesh)
 disposables.push(emberMesh.geometry,emberMat)
 const cookFire=burning(blaze(fx,fy+.22,fz,1.08,1.16,{n:6,depth:.40,sparks:true,smoke:0,halo:1.9}))
 host.add(cookFire)

 // 6. Rough-Hewn Roadside Pine Gallows-Post & Hanging Slab Sign facing Highway 535 at (-11.8, -5.5)
 //    (Distinct hand-blazed logging-camp marker instead of a rectangular boxed signboard!)
 {
  const bx=-11.8,bz=-5.5,by=ground(bx,bz)
  addPineLog(barkParts,endParts,{len:3.3,r0:.17,r1:.14,x:bx,y:by+1.55,z:bz-1.45,seg:9,barkTint:0xd6d1c8,seed:701,caps:'top'})
  addPineLog(barkParts,endParts,{len:3.0,r0:.11,r1:.10,x:bx,y:by+2.95,z:bz+.02,rx:PI/2,seg:8,barkTint:0xd8d3ca,seed:702})
  addPart(cedarParts,beamGeo([bx,by+2.15,bz-1.40],[bx,by+2.95,bz-.55],.07,.07,6),0x6c5e4e)
  for(const dz of [-.95,.85])addPart(ironParts,beamGeo([bx,by+2.92,bz+dz],[bx,by+2.46,bz+dz],.014,.014,5),0x2a2c2e)
  addBox(ironParts,.06,.06,.42,bx,by+2.82,bz+1.45,0x2c2e30)
  addCyl(ironParts,.11,.09,.24,bx,by+2.60,bz+1.62,0x2c2e30,8)
  const boardTex=makeCanvasTex(512,160,(ctx,W,H)=>{
   ctx.fillStyle='#5c4f41';ctx.fillRect(0,0,W,H)
   // Rough dark bark top & bottom live-edge borders
   ctx.fillStyle='#362e26';ctx.fillRect(0,0,W,16);ctx.fillRect(0,H-16,W,16)
   ctx.fillStyle='#f4ede0';ctx.font='bold 34px Georgia,serif';ctx.textAlign='center'
   ctx.fillText('CAMP DE SCIE CASIMIR',W/2,76)
   ctx.fillStyle='#ded5c2';ctx.font='20px Georgia,serif'
   ctx.fillText('HWY 535 · MISERY-WHIP & SOUPE AUX POIS',W/2,120)
  })
  const boardMat=new T.MeshStandardMaterial({map:boardTex,roughness:.92})
  const boardGeo=new T.BoxGeometry(.09,.82,2.45)
  const boardMesh=new T.Mesh(boardGeo,boardMat)
  boardMesh.position.set(bx,by+2.06,bz-.05)
  host.add(boardMesh)
  disposables.push(boardTex,boardMat,boardGeo)
 }

 // Merge static PBR parts (8 lean draw calls including shared pineLogs.js bark & ringed ends!)
 const pineMats=whitePineLogMaterials()
 const addMerged=(parts,mat)=>{
  if(!parts.length)return
  const m=new T.Mesh(mergeParts(parts),mat)
  m.castShadow=true;m.receiveShadow=true
  host.add(m)
  disposables.push(m.geometry)
 }
 addMerged(stoneParts,graniteMasonry({coursed:false,vertexColors:true}))
 addMerged(cedarParts,sharedCedarMat())
 addMerged(barkParts,pineMats.bark)
 addMerged(endParts,pineMats.end)
 addMerged(ironParts,sharedIronMat())
 addMerged(steelParts,sharedSteelMat())
 addMerged(sawdustParts,sharedSawdustMat())
 addMerged(barkMulchParts,sharedBarkMulchMat())

 // 7. Gentle rising pea-soup steam above the hanging bean-kettle
 const steamTex=makeSoftSmokeTex(244,242,236)
 const steamPuffs=[]
 for(let i=0;i<7;i++){
  const sm=new T.MeshBasicMaterial({map:steamTex,transparent:true,opacity:.36,depthWrite:false,color:0xf2efe8})
  const sg=new T.PlaneGeometry(.95,.95)
  const mesh=new T.Mesh(sg,sm)
  host.add(mesh)
  steamPuffs.push({mesh,mat:sm,geo:sg,phase:i/7})
 }
 disposables.push(steamTex)

 // 8. Warm Evening Ground Glow Pools & Soft burning() Lantern Halos
 const poolTex=makeCanvasTex(128,128,(ctx,W,H)=>{
  const g=ctx.createRadialGradient(W/2,H/2,4,W/2,H/2,W/2)
  g.addColorStop(0,'rgba(255,172,72,0.84)')
  g.addColorStop(.45,'rgba(255,134,48,0.40)')
  g.addColorStop(1,'rgba(255,96,24,0)')
  ctx.fillStyle=g;ctx.fillRect(0,0,W,H)
 })
 const poolMat=new T.MeshBasicMaterial({
  map:poolTex,transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending
 })
 const poolGeos=[]
 const poolDefs=[
  [fx,fz,12.5,12.5],
  [sx,sz,10.5,9.5],
  [8.0,5.5,9.5,8.5],
  [8.0,-7.8,9.0,8.5],
  [-11.4,-4.2,9.5,8.5]
 ]
 for(const [px,pz,pw,pd] of poolDefs){
  const pg=new T.PlaneGeometry(pw,pd,6,6)
  pg.rotateX(-PI/2)
  const pa=pg.attributes.position
  for(let i=0;i<pa.count;i++){
   const gx=pa.getX(i)+px,gz=pa.getZ(i)+pz
   pa.setX(i,gx);pa.setZ(i,gz);pa.setY(i,ground(gx,gz)+.065)
  }
  pg.computeVertexNormals()
  poolGeos.push(pg)
 }
 const yardPoolsMesh=new T.Mesh(mergeParts(poolGeos),poolMat)
 yardPoolsMesh.visible=false
 host.add(yardPoolsMesh)
 disposables.push(poolTex,poolMat,yardPoolsMesh.geometry)

 const haloMesh=burning([
  ['halo',-11.8,ground(-11.8,-3.9)+2.60,-3.88,1.25,.85],
  ['wick',-11.8,ground(-11.8,-3.9)+2.58,-3.88,.11,.17],
  ['halo',6.8,ground(6.8,-2.2)+2.95,-2.2,1.25,.85],
  ['wick',6.8,ground(6.8,-2.2)+2.93,-2.2,.11,.17],
  ['halo',-10.2,ground(-10.2,-1.6)+2.95,-1.6,1.25,.85],
  ['wick',-10.2,ground(-10.2,-1.6)+2.93,-1.6,.11,.17]
 ])
 haloMesh.visible=false
 host.add(haloMesh)

 const fireLight={x:fx,y:fy+1.55,z:fz,colour:0xff8e34,power:28,reach:24,on:g2=>(g2?.day??1)<.78?1:0}
 const sawLight={x:-2.2,y:sy+3.2,z:-1.2,colour:0xffbc60,power:18,reach:22,on:g2=>(g2?.day??1)<.72?1:0}
 const roadLight={x:-10.2,y:ground(-10.2,-3.5)+3.1,z:-3.5,colour:0xffbe64,power:15,reach:20,on:g2=>(g2?.day??1)<.72?1:0}
 kit.lights.push(fireLight,sawLight,roadLight)

 let sawBoostUntil=0
 if(kit.onEvent){
  kit.onEvent(ev=>{
   const id=ev?.id||ev?.doing||''
   const now=performance.now()*.001
   if(id==='pull-whip-saw'||id==='hone-saw-teeth')sawBoostUntil=now+18
  })
 }

 const company=makeCasimirCompany(kit)
 const dummy=new T.Object3D()

 onKitTurn(kit,env=>{
  const wTime=env?.g?.w?.time??env?.t??0
  const now=performance.now()*.001
  const boost=max(0,min(1,(sawBoostUntil-now)/18))
  const night=env?.night!=null?env.night:max(0,min(1,1-(env?.day??1)*1.4))
  const st=casimirSawState(wTime,boost)

  sawPivot.position.set(sx,sy+1.26-abs(st.stroke)*.05,sz+st.stroke*.46)
  sawPivot.rotation.x=st.stroke*.08

  for(let i=0;i<N_CHIPS;i++){
   const u=(wTime*(1.45+boost*.9)+i/N_CHIPS)%1
   const side=i%2?1:-1
   const cx=sx+sin(i*3.7)*.18
   const cz=sz+side*(.14+u*.68)+st.stroke*.22
   const cy=sy+1.02-u*u*.82+sin(u*PI)*.14
   const sc=(.65+st.chips*.55)*(1-u*.55)
   dummy.position.set(cx,cy,cz)
   dummy.rotation.set(wTime*4+i,wTime*3-i,i)
   dummy.scale.set(sc,sc,sc)
   dummy.updateMatrix()
   chipInst.setMatrixAt(i,dummy.matrix)
  }
  chipInst.instanceMatrix.needsUpdate=true

  emberMat.emissiveIntensity=(.55+sin(wTime*4.2)*.14)*(1+night*.45)
  fireLight.power=24+sin(wTime*3.8)*4
  const eveGlow=night>.10?min(1,(night-.10)/.35):0
  poolMat.opacity=.64*eveGlow*(.86+.14*sin(wTime*2.8))
  yardPoolsMesh.visible=eveGlow>.04
  haloMesh.visible=eveGlow>.05

  const camPos=env?.g?.cam?.position
  for(const p of steamPuffs){
   const u=(wTime*.15+p.phase)%1
   const rise=u*3.6
   p.mesh.position.set(fx+u*1.2+sin(wTime*.8+p.phase*7)*.24,fy+1.45+rise,fz+u*.7)
   const sc=.75+u*1.85
   p.mesh.scale.set(sc,sc,1)
   if(camPos)p.mesh.lookAt(camPos)
   p.mat.opacity=sin(u*PI)*.42*(1-night*.18)
   const gMix=max(0,1-u*1.8)*night
   p.mat.color.setRGB(.95+gMix*.05,.92-gMix*.18,.88-gMix*.44)
  }

  company.update(env)
 })

 onKitClose(kit,()=>{
  company.dispose()
  cookFire.geometry?.dispose?.()
  cookFire.material?.dispose?.()
  haloMesh.geometry?.dispose?.()
  haloMesh.material?.dispose?.()
  for(const p of steamPuffs){p.geo.dispose();p.mat.dispose()}
  for(const d of disposables)d.dispose?.()
 })
}

// Cheap distant LOD stand-in (<= 3 draws via shared Mason)
export function distantCasimirSawCamp(b,s){
 if(s.id!==CASIMIR_ID)return
 const m=b.at(0,0,0,0)
 m.box('oak',0x665e54,-6.5,1.2,-10.5,5.2,2.2,4.4)
 m.box('oak',0x7c7266,0,.9,0,4.8,1.1,1.4)
}

registerBuilding('casimir-cook-shanty',drawCasimirCookShanty)
registerBuilding('casimir-filer-shed',drawCasimirFilerShed)
registerProp('casimir-misery-whip',drawCasimirMiseryWhip)
