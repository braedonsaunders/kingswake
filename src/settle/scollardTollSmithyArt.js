// Bespoke WebGPU colour art for Scollard Corduroy Toll-Gate & Mail Smithy
// ("Barrière et Forge de Scollard") on Highway 64 South-Mid (-31858, 9632):
// - Working animated timber counterweight toll-bar spanning 28 split-cedar
//   corduroy road logs across Highway 64 (auto-opens on approach or rope pull)
// - Enterable dark soot-streaked brick & oak Mail Smithy with live
//   burning(blaze(...)) coal forge, animated double-chamber leather bellows,
//   horned anvil with glowing sleigh-runner steel, quenching slack-tub & steam
// - Enterable oxblood-and-cream Corduroy Toll-House with ledger window & desk
// - Open-fronted Mail-Cutter Shed sheltering a Royal Mail winter sleigh-cutter
// - Shared src/settle/yard.js ground blending (crushed forge-cinder, curving
//   wagon wheelRuts, and 3 shallow rainwater yardPools; zero plain beige sheet!)
// - Distinct fired-brick & dark ironstone masonry (zero grey pebble wallpaper!)
// - 16-worker midday / 8-worker evening throng using 100% real propGrips props.
import * as T from 'three'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import {SCOLLARD_ID,scollardTollState} from '../../shared/settle/scollardTollSmithy.js'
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
 addBox(list,.24,.18,fullD+.12,cx,baseY+roofH+.08,cz,0x3a3632,0,0,0,2.2)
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

// ── Distinct Scollard Materials (ZERO pebble wallpaper, ZERO orange logs!) ──
let _brickMat=null
function sharedSmithyBrickMat(){
 if(_brickMat)return _brickMat
 const rng=makeRng(8821)
 // Soot-streaked kiln-fired red-brown northern clay brick with lime mortar joints
 const tex=makeCanvasTex(512,512,(ctx,W,H)=>{
  ctx.fillStyle='#8c8478' // recessed weathered lime mortar
  ctx.fillRect(0,0,W,H)
  const rows=16,cols=8
  const rh=H/rows,cw=W/cols
  const palette=['#744c42','#684239','#7d5448','#5c3c35','#4f3632','#6e4a40','#563d38']
  for(let r=0;r<rows;r++){
   const off=(r%2)*(cw*.5)
   for(let c=-1;c<=cols;c++){
    const bx=c*cw+off+2,by=r*rh+2,bw=cw-4,bh=rh-4
    // Occasional dark over-fired clinker brick
    const isClinker=rng()<.13
    ctx.fillStyle=isClinker?'#3c3331':palette[(rng()*palette.length)|0]
    ctx.fillRect(bx,by,bw,bh)
    // Subtle kiln-baked edge highlight + lower shadow
    ctx.fillStyle='rgba(235,214,195,0.10)'
    ctx.fillRect(bx,by,bw,2.2)
    ctx.fillStyle='rgba(24,18,16,0.22)'
    ctx.fillRect(bx,by+bh-2.4,bw,2.4)
    // Fine clay grit speckles
    for(let k=0;k<7;k++){
     ctx.fillStyle=rng()<.5?'rgba(20,16,14,0.18)':'rgba(210,188,170,0.10)'
     ctx.fillRect(bx+rng()*bw,by+rng()*bh,2+rng()*4,1.5+rng()*2)
    }
   }
  }
  // Vertical coal-soot streaks near upper third
  const soot=ctx.createLinearGradient(0,0,0,H)
  soot.addColorStop(0,'rgba(24,22,22,0.34)')
  soot.addColorStop(.35,'rgba(28,25,24,0.10)')
  soot.addColorStop(1,'rgba(24,22,22,0.18)')
  ctx.fillStyle=soot
  ctx.fillRect(0,0,W,H)
 },[1,1])
 _brickMat=new T.MeshStandardMaterial({map:tex,roughness:.92,metalness:.03,vertexColors:true})
 return _brickMat
}

let _ironstoneMat=null
function sharedIronstonePlinthMat(){
 if(_ironstoneMat)return _ironstoneMat
 const rng=makeRng(8849)
 // Dressed charcoal-slate ironstone plinth blocks (clean masonry courses, zero pebbles)
 const tex=makeCanvasTex(512,512,(ctx,W,H)=>{
  ctx.fillStyle='#3b3e42'
  ctx.fillRect(0,0,W,H)
  const rows=5
  const rh=H/rows
  for(let r=0;r<rows;r++){
   let x=(r%2)?-64:0
   while(x<W){
    const bw=120+rng()*90
    const v=78+((rng()*28)|0)
    ctx.fillStyle=`rgb(${v-2},${v},${v+4})`
    ctx.fillRect(x+3,r*rh+3,bw-6,rh-6)
    ctx.fillStyle='rgba(220,224,230,0.12)'
    ctx.fillRect(x+3,r*rh+3,bw-6,3)
    ctx.fillStyle='rgba(16,18,22,0.28)'
    ctx.fillRect(x+3,(r+1)*rh-6,bw-6,3)
    x+=bw
   }
  }
 },[1,1])
 _ironstoneMat=new T.MeshStandardMaterial({map:tex,roughness:.90,metalness:.06,vertexColors:true})
 return _ironstoneMat
}

let _oxbloodMat=null
function sharedOxbloodClapboardMat(){
 if(_oxbloodMat)return _oxbloodMat
 const rng=makeRng(8861)
 // Weathered northern Ontario oxblood clapboard siding
 const tex=makeCanvasTex(512,512,(ctx,W,H)=>{
  ctx.fillStyle='#8c5048'
  ctx.fillRect(0,0,W,H)
  const boards=14,bh=H/boards
  for(let i=0;i<boards;i++){
   const y=i*bh
   const g=ctx.createLinearGradient(0,y,0,y+bh)
   g.addColorStop(0,'rgba(240,220,205,0.12)')
   g.addColorStop(.75,'rgba(120,62,56,0.06)')
   g.addColorStop(1,'rgba(28,16,14,0.42)')
   ctx.fillStyle=g
   ctx.fillRect(0,y,W,bh)
   ctx.fillStyle='rgba(22,12,10,0.48)'
   ctx.fillRect(0,y+bh-2,W,2)
   for(let k=0;k<18;k++){
    ctx.fillStyle=rng()<.5?'rgba(255,240,225,0.06)':'rgba(32,16,14,0.10)'
    ctx.fillRect(rng()*W,y+rng()*(bh-3),28+rng()*90,1.4)
   }
  }
 },[1,1])
 _oxbloodMat=new T.MeshStandardMaterial({map:tex,roughness:.84,metalness:.03,vertexColors:true})
 return _oxbloodMat
}

let _corduroyMat=null
function sharedCorduroyCedarMat(){
 if(_corduroyMat)return _corduroyMat
 const rng=makeRng(8877)
 // Weathered silver-grey split cedar bark & heartwood (cool natural tone, zero orange!)
 const tex=makeCanvasTex(512,512,(ctx,W,H)=>{
  ctx.fillStyle='#8e867c'
  ctx.fillRect(0,0,W,H)
  for(let i=0;i<900;i++){
   ctx.fillStyle=rng()<.55?'rgba(56,52,46,0.22)':'rgba(196,190,180,0.16)'
   ctx.fillRect(rng()*W,rng()*H,2+rng()*3,24+rng()*85)
  }
  for(let i=0;i<42;i++){
   ctx.fillStyle='rgba(36,33,30,0.30)'
   ctx.fillRect(rng()*W,rng()*H,1.5+rng()*2,50+rng()*140)
  }
 },[1,1])
 _corduroyMat=new T.MeshStandardMaterial({map:tex,roughness:.93,metalness:.02,vertexColors:true})
 return _corduroyMat
}

let _darkOakMat=null
function sharedDarkOakMat(){
 if(_darkOakMat)return _darkOakMat
 const rng=makeRng(8893)
 const tex=makeCanvasTex(512,512,(ctx,W,H)=>{
  ctx.fillStyle='#786a5c'
  ctx.fillRect(0,0,W,H)
  const boards=10,bh=H/boards
  for(let i=0;i<boards;i++){
   ctx.fillStyle=i%2?'rgba(42,36,30,0.14)':'rgba(182,168,150,0.08)'
   ctx.fillRect(0,i*bh,W,bh)
   ctx.fillStyle='rgba(26,22,18,0.44)'
   ctx.fillRect(0,i*bh+bh-2,W,2)
   for(let k=0;k<22;k++){
    ctx.fillStyle=rng()<.5?'rgba(32,26,20,0.16)':'rgba(202,190,172,0.10)'
    ctx.fillRect(rng()*W,i*bh+rng()*(bh-3),24+rng()*80,1.5)
   }
  }
 },[1,1])
 _darkOakMat=new T.MeshStandardMaterial({map:tex,roughness:.88,metalness:.03,vertexColors:true})
 return _darkOakMat
}

let _shingleMat=null
function sharedShingleMat(){
 if(_shingleMat)return _shingleMat
 const rng=makeRng(8911)
 const tex=makeCanvasTex(512,512,(ctx,W,H)=>{
  ctx.fillStyle='#66615b'
  ctx.fillRect(0,0,W,H)
  const rows=14,rh=H/rows
  for(let r=0;r<rows;r++){
   let x=(r%2)*20
   while(x<W){
    const sw=28+rng()*20
    const tone=84+((rng()*34)|0)
    ctx.fillStyle=`rgb(${tone+2},${tone},${tone-4})`
    ctx.fillRect(x,r*rh,sw-2,rh-2)
    ctx.fillStyle='rgba(22,20,18,0.42)'
    ctx.fillRect(x,(r+1)*rh-3,sw,3)
    x+=sw
   }
  }
 },[1,1])
 _shingleMat=new T.MeshStandardMaterial({map:tex,roughness:.92,metalness:.02,vertexColors:true})
 return _shingleMat
}

let _ironMat=null
function sharedIronMat(){
 if(_ironMat)return _ironMat
 _ironMat=new T.MeshStandardMaterial({color:0xffffff,roughness:.52,metalness:.74,vertexColors:true})
 return _ironMat
}

let _paintedWoodMat=null
function sharedPaintedWoodMat(){
 if(_paintedWoodMat)return _paintedWoodMat
 _paintedWoodMat=new T.MeshStandardMaterial({color:0xffffff,roughness:.76,metalness:.05,vertexColors:true})
 return _paintedWoodMat
}

function makeSoftSmokeTex(r=228,g=224,b=218){
 return makeCanvasTex(128,128,(ctx,W,H)=>{
  const grad=ctx.createRadialGradient(W/2,H/2,6,W/2,H/2,W*.48)
  grad.addColorStop(0,`rgba(${r},${g},${b},0.62)`)
  grad.addColorStop(.52,`rgba(${r},${g},${b},0.28)`)
  grad.addColorStop(1,`rgba(${r},${g},${b},0)`)
  ctx.fillStyle=grad;ctx.fillRect(0,0,W,H)
 })
}

// ── Shared yard.js Ground Blending (crushed forge-cinder, curving wagon
//    wheelRuts, and 3 shallow rainwater yardPools - ZERO plain beige sheet!) ─
function buildScollardYard(host,ground,disposables){
 const rng=makeRng(8941)
 // 1. Crushed dark forge-cinder & clinker yard apron fading smoothly into
 //    native Hwy 64 dirt/grass via shared yardApron + yardMaterial!
 const tex=makeCanvasTex(512,512,(ctx,W,H)=>{
  ctx.fillStyle='#5c564f'
  ctx.fillRect(0,0,W,H)
  // Crushed forge clinker, coal grit & muddy clay flecks
  for(let i=0;i<5600;i++){
   const pick=rng()
   ctx.fillStyle=pick<.38?'rgba(38,35,34,0.34)'
    :pick<.72?'rgba(96,88,78,0.28)'
    :'rgba(134,122,106,0.22)'
   ctx.fillRect(rng()*W,rng()*H,1.5+rng()*4,1.5+rng()*3.5)
  }
  // Darker soot-trampled apron in front of the brick Mail Smithy (-7.5, -4.5)
  // Map world yard region x in [-16..+14] (w=30), z in [-14..+14] (d=28)
  const toU=x=>((x+16)/30)*W
  const toV=z=>((z+14)/28)*H
  const soot=ctx.createRadialGradient(toU(-7.2),toV(-2.5),10,toU(-7.2),toV(-2.5),115)
  soot.addColorStop(0,'rgba(26,24,24,0.62)')
  soot.addColorStop(.55,'rgba(44,40,38,0.28)')
  soot.addColorStop(1,'rgba(56,52,48,0)')
  ctx.fillStyle=soot;ctx.fillRect(0,0,W,H)

  // Curving wagon wheelRuts turning off Highway 64 (z=-13) into smithy & cutter shed
  ctx.strokeStyle='#342d26'
  ctx.lineCap='round'
  for(const side of [-1,1]){
   const off=side*11.5
   // Track A: Hwy 64 -> Mail Smithy shoeing apron
   ctx.lineWidth=11
   ctx.beginPath()
   ctx.moveTo(toU(-2.0)+off,toV(-13.8))
   ctx.bezierCurveTo(toU(-2.4)+off,toV(-8.2),toU(-5.4)+off,toV(-6.2),toU(-7.2)+off,toV(-3.2))
   wheelRut(ctx,side)
   // Track B: Hwy 64 -> Mail-Cutter Shed & toll-house yard
   ctx.lineWidth=10
   ctx.beginPath()
   ctx.moveTo(toU(1.2)+off,toV(-13.8))
   ctx.bezierCurveTo(toU(0.4)+off,toV(-5.5),toU(3.2)+off,toV(4.2),toU(7.8)+off,toV(10.5))
   wheelRut(ctx,side+2)
  }
 })
 const apronGeo=yardApron(ground,30,28,-1.0,0.0,0)
 const apronMat=yardMaterial({map:tex,roughness:.96,metalness:.02})
 const apronMesh=new T.Mesh(apronGeo,apronMat)
 apronMesh.receiveShadow=true
 host.add(apronMesh)
 disposables.push(tex,apronGeo,apronMat)

 // 2. Three shallow rainwater yardPools using shared yardPool helper!
 const poolMat=new T.MeshStandardMaterial({
  color:0x4a5b66,roughness:.10,metalness:.46,transparent:true,opacity:.72,
  depthWrite:false,vertexColors:true,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2
 })
 const poolGeos=[]
 for(const [px,pz,pw,pd,ang] of [
  [-1.8,-9.2,2.8,1.7,.22],
  [-11.2,-5.6,2.3,1.5,-.34],
  [3.6,3.8,2.5,1.6,.48]
 ]){
  poolGeos.push(yardPool(ground,px,pz,pw,pd,ang))
 }
 const mergedPools=mergeGeometries(poolGeos,false)
 for(const g of poolGeos)g.dispose()
 const pm=new T.Mesh(mergedPools,poolMat)
 pm.receiveShadow=true
 host.add(pm)
 disposables.push(mergedPools)
 disposables.push(poolMat)
}

// ── Custom Enterable Building 1: Forge de la Malle (Brick Mail Smithy) ───────
// Entrance & wide open wagon-shoeing arch face NORTH (-Z) toward Highway 64!
function drawScollardMailSmithy(kit,bldg,y){
 bldg._yard=null
 const W=9.0,D=6.6,hw=W/2,hd=D/2,wallH=3.45,roofH=2.45,plinthH=.08
 const g=new T.Group()
 g.position.set(bldg.x,y,bldg.z)
 g.rotation.y=bldg.a||0
 const brickParts=[],stoneParts=[],woodParts=[],roofParts=[],ironParts=[],glowParts=[],brassParts=[]

 // Ground-level flagstone smithy floor so horses, wagons & smiths stand cleanly with zero sunken feet!
 addBox(stoneParts,W+.16,.14,D+.16,0,.01,0,0x9a9ea2,0,0,0,2.4)
 // Exterior low ironstone drip-skirt along side & back walls
 addBox(stoneParts,W+.28,.44,.42,0,.16,hd-.12,0xd6dce2,0,0,0,2.0)
 addBox(stoneParts,.42,.44,D+.24,-hw+.12,.16,0,0xd6dce2,0,0,0,2.0)
 addBox(stoneParts,.42,.44,D+.24,hw-.12,.16,0,0xd6dce2,0,0,0,2.0)
 // Front north shoeing porch apron slab
 addBox(stoneParts,W+.18,.12,2.25,0,.02,-hd-1.12,0xa2a6aa,0,0,0,2.2)

 // Brick walls (south back, east & west sides, north front with wide 3.4 m open forge archway!)
 const archW=3.4,archH=2.62,sideW=(W-archW)/2
 addBox(brickParts,W,wallH,.38,0,plinthH+wallH/2,hd-.19,0xf0ebe6,0,0,0,2.2)
 addBox(brickParts,.38,wallH,D,-hw+.19,plinthH+wallH/2,0,0xebe6e0,0,0,0,2.2)
 addBox(brickParts,.38,wallH,D,hw-.19,plinthH+wallH/2,0,0xebe6e0,0,0,0,2.2)
 // North front wall flanking the wide open shoeing bay (-Z)
 addBox(brickParts,sideW,wallH,.38,-hw+sideW/2,plinthH+wallH/2,-hd+.19,0xf4efe8,0,0,0,2.2)
 addBox(brickParts,sideW,wallH,.38,hw-sideW/2,plinthH+wallH/2,-hd+.19,0xf4efe8,0,0,0,2.2)
 addBox(brickParts,archW+.32,wallH-archH,.38,0,plinthH+archH+(wallH-archH)/2,-hd+.19,0xeae4dc,0,0,0,2.2)
 // Dressed ironstone corner quoins & heavy oak archway lintel beam!
 for(const sx of [-hw+.14,hw-.14]){
  for(const sz of [-hd+.14,hd-.14]){
   for(let q=0;q<5;q++){
    const qw=q%2?.48:.34
    addBox(stoneParts,qw,.44,.44,sx,plinthH+.42+q*.64,sz,0xd4d8de,0,0,0,1.8)
   }
  }
 }
 addBox(woodParts,archW+.55,.26,.46,0,plinthH+archH+.08,-hd+.19,0x4c3f34)
 addBox(woodParts,.24,archH,.42,-archW/2-.06,plinthH+archH/2,-hd+.19,0x4c3f34)
 addBox(woodParts,.24,archH,.42,archW/2+.06,plinthH+archH/2,-hd+.19,0x4c3f34)

 // Open north timber canopy sheltering the outdoor shoeing bay
 for(const px of [-hw+.30,-1.85,1.85,hw-.30]){
  addBox(woodParts,.20,wallH,.20,px,plinthH+wallH/2,-hd-2.08,0x4e4238)
  addBox(stoneParts,.36,.32,.36,px,.16,-hd-2.08,0xcad0d6,0,0,0,1.6)
 }
 addBox(woodParts,W+.30,.22,.22,0,plinthH+wallH-.06,-hd-2.08,0x463b32)
 addBox(roofParts,W+.72,.13,2.65,0,plinthH+wallH+.12,-hd-1.15,0x58534d,0,-.18,0,2.2)

 // Main timber-framed gable ends & cedar-shake roof
 addGableTriangles(woodParts,W,D,roofH,0,plinthH+wallH,0,0x5a4c40)
 addGableRoof(roofParts,W,D,roofH,0,plinthH+wallH,0,0x5a544e,.46)

 // Tall brick forge chimney rising cleanly through the west roof slope!
 const fx=-1.95,fz=1.25
 addBox(brickParts,1.42,plinthH+wallH+roofH+2.35,1.34,fx,(plinthH+wallH+roofH+2.35)/2,fz+.45,0xdad4ce,0,0,0,2.0)
 addBox(stoneParts,1.64,.22,1.56,fx,plinthH+wallH+roofH+2.38,fz+.45,0xadb2b8,0,0,0,1.8)

 // Waist-high brick forge hearth + recessed glowing coke fire-pot + black-iron fume hood!
 addBox(brickParts,1.95,.96,1.45,fx,plinthH+.48,fz,0xe2dcd6,0,0,0,1.8)
 // Hearth side cheeks & rear backwall framing the burning(blaze) coals
 addBox(brickParts,.28,.62,1.35,fx-.84,plinthH+1.26,fz,0xd8d0c8,0,0,0,1.8)
 addBox(brickParts,.28,.62,1.35,fx+.84,plinthH+1.26,fz,0xd8d0c8,0,0,0,1.8)
 addBox(brickParts,1.86,.82,.30,fx,plinthH+1.36,fz+.56,0xc8c0b8,0,0,0,1.8)
 // Riveted black-iron pyramidal fume hood & flue pipe into brick chimney
 addCyl(ironParts,.38,.96,1.15,fx,plinthH+2.58,fz+.08,0x2e3034,4,0,PI/4)
 addBox(ironParts,1.52,.10,1.32,fx,plinthH+2.02,fz+.06,0x282a2e)
 // Dark coal/coke mound tucked around the forge fire
 for(let i=0;i<10;i++){
  const ang=i*.628,rad=.24+(i%3)*.12
  addBox(ironParts,.18,.11,.15,fx+cos(ang)*rad,plinthH+1.00,fz-.06+sin(ang)*rad*.75,0x242224,ang*.7,.2,.1)
 }

 // Horned cast-iron anvil mounted on heavy iron-banded elm stump (visible right through archway!)
 const ax=1.15,az=0.15
 addCyl(woodParts,.36,.42,.74,ax,plinthH+.37,az,0x6e5b48,12)
 addCyl(ironParts,.39,.39,.06,ax,plinthH+.62,az,0x34363a,12)
 addCyl(ironParts,.41,.41,.06,ax,plinthH+.20,az,0x34363a,12)
 // Anvil base, waist, face, and tapered bick horn
 addBox(ironParts,.68,.12,.34,ax,plinthH+.80,az,0x2f3236)
 addBox(ironParts,.46,.22,.22,ax,plinthH+.96,az,0x36393e)
 addBox(ironParts,.84,.18,.28,ax+.04,plinthH+1.14,az,0x42464c)
 addCyl(ironParts,.02,.12,.42,ax+.64,plinthH+1.15,az,0x484c52,10,0,0,-PI/2)
 // Forging hammer resting beside anvil & iron tongs hanging on stump
 addBox(woodParts,.04,.40,.04,ax-.24,plinthH+1.26,az+.06,0x9e8260,0,.35,1.42)
 addBox(ironParts,.15,.08,.08,ax-.40,plinthH+1.28,az+.06,0x383c42)

 // Wooden quenching slack-tub filled with dark water beside anvil (ax+1.35)
 const qx=2.55,qz=.75
 addCyl(woodParts,.48,.42,.82,qx,plinthH+.41,qz,0x6b5846,14)
 addCyl(ironParts,.49,.49,.05,qx,plinthH+.68,qz,0x303236,14)
 addCyl(ironParts,.45,.45,.05,qx,plinthH+.22,qz,0x303236,14)
 addCyl(ironParts,.44,.44,.04,qx,plinthH+.74,qz,0x2d434e,14) // dark quench water surface

 // Wall cooling rack beside front north arch with hanging Royal Mail horseshoes!
 const rx=-2.85,rz=-hd-.04
 addBox(woodParts,1.65,.22,.09,rx,plinthH+1.52,rz,0x5a4838)
 for(let i=0;i<5;i++){
  const hx=rx-.62+i*.31
  addCyl(ironParts,.08,.08,.03,hx,plinthH+1.36,rz-.06,0x464a52,10,PI/2)
  addCyl(brassParts,.022,.022,.05,hx,plinthH+1.52,rz-.05,0xcfa44e,6,PI/2)
 }

 // Glowing mullioned windows (front flanking arch + east & west walls)
 for(const wx of [-3.15,3.15]){
  addBox(woodParts,1.18,1.18,.14,wx,plinthH+1.72,-hd-.02,0x3a3028)
  addBox(glowParts,.98,.98,.06,wx,plinthH+1.72,-hd-.07,0xffca72)
  addBox(woodParts,.05,1.0,.09,wx,plinthH+1.72,-hd-.09,0x3a3028)
  addBox(woodParts,1.0,.05,.09,wx,plinthH+1.72,-hd-.09,0x3a3028)
 }
 for(const sx of [-hw-.02,hw+.02]){
  addBox(woodParts,.14,1.18,1.18,sx,plinthH+1.72,-.4,0x3a3028)
  addBox(glowParts,.06,.98,.98,sx+(sx>0?.05:-.05),plinthH+1.72,-.4,0xffca72)
  addBox(woodParts,.09,1.0,.05,sx+(sx>0?.07:-.07),plinthH+1.72,-.4,0x3a3028)
  addBox(woodParts,.09,.05,1.0,sx+(sx>0?.07:-.07),plinthH+1.72,-.4,0x3a3028)
 }

 // Exterior forged-iron porch lantern bracket above archway
 addBox(ironParts,.06,.06,.52,1.88,plinthH+2.68,-hd-2.08,0x2a2c30)
 addCyl(ironParts,.12,.09,.25,1.88,plinthH+2.46,-hd-2.28,0x2a2c30,8)

 // Bilingual fascia signboard above north canopy eaves (facing Highway 64!)
 const signTex=makeCanvasTex(512,112,(ctx,SW,SH)=>{
  ctx.fillStyle='#ede6d6';ctx.fillRect(0,0,SW,SH)
  ctx.strokeStyle='#3a2b24';ctx.lineWidth=6;ctx.strokeRect(5,5,SW-10,SH-10)
  ctx.fillStyle='#2a201c';ctx.font='bold 33px Georgia,serif';ctx.textAlign='center'
  ctx.fillText('FORGE DE LA MALLE',SW/2,52)
  ctx.font='19px Georgia,serif';ctx.fillStyle='#5c3d34'
  ctx.fillText('SCOLLARD MAIL SMITHY · RUNNERS & TIRES',SW/2,88)
 })
 const signMat=new T.MeshStandardMaterial({map:signTex,roughness:.82})
 const signGeo=new T.BoxGeometry(4.8,.82,.10)
 const signMesh=new T.Mesh(signGeo,signMat)
 signMesh.position.set(0,plinthH+wallH+.62,-hd-2.02)
 signMesh.rotation.y=PI // face -Z (north toward Highway 64)
 g.add(signMesh)

 // Live glowing cherry-red steel sleigh-runner resting on the anvil face!
 const hotIronMat=new T.MeshStandardMaterial({
  color:0x4a241c,emissive:0xff5a18,emissiveIntensity:1.15,roughness:.42,metalness:.65
 })
 const hotRunnerGeo=new T.BoxGeometry(.96,.05,.07)
 const hotRunner=new T.Mesh(hotRunnerGeo,hotIronMat)
 hotRunner.position.set(ax+.06,plinthH+1.26,az)
 hotRunner.rotation.y=.18
 g.add(hotRunner)

 // Glowing bed of cherry-red forge coals tucked under the shared burning(blaze) fire!
 const coalMat=new T.MeshStandardMaterial({
  color:0x3c160c,emissive:0xff4c12,emissiveIntensity:.85,roughness:.85
 })
 const coalGeo=new T.CylinderGeometry(.42,.52,.14,10)
 const coalBed=new T.Mesh(coalGeo,coalMat)
 coalBed.position.set(fx,plinthH+1.00,fz-.04)
 g.add(coalBed)

 // Real shared burning(blaze(...)) live forge flame with licking tongues, sparks & halo!
 const forgeFire=burning(blaze(fx,plinthH+1.00,fz-.12,.76,1.02,{n:6,sparks:true,halo:1.65}))
 g.add(forgeFire)

 // Animated Double-Chamber Leather Great Bellows mounted on sturdy oak trestle frame!
 const bx=-.28,by=plinthH+1.16,bz=1.32
 // Sturdy timber trestle frame grounded cleanly on the flagstone floor + overhead fulcrum post!
 for(const lx of [bx-.32,bx+.32]){
  for(const lz of [bz-.52,bz+.52]){
   addBox(woodParts,.10,by-plinthH,.10,lx,plinthH+(by-plinthH)/2,lz,0x6e5642)
  }
 }
 addBox(woodParts,.74,.09,1.14,bx,plinthH+.42,bz,0x68503c)
 // Tall oak fulcrum standard supporting the overhead ash pump-lever (zero floating parts!)
 addBox(woodParts,.11,2.25,.11,bx+.36,plinthH+1.12,bz+.12,0x644d3a)
 addBox(ironParts,.18,.14,.16,bx+.36,by+.72,bz+.12,0x34383e)
 const bellowsBaseGeo=new T.BoxGeometry(.78,.10,1.26)
 const bellowsTopGeo=new T.BoxGeometry(.74,.09,1.22)
 const hideGeo=new T.CylinderGeometry(.32,.36,.36,8)
 const woodBMat=new T.MeshStandardMaterial({color:0x785c44,roughness:.84})
 const hideMat=new T.MeshStandardMaterial({color:0x543e2e,roughness:.90})
 const bellowsBase=new T.Mesh(bellowsBaseGeo,woodBMat)
 bellowsBase.position.set(bx,by,bz)
 g.add(bellowsBase)
 const bellowsHide=new T.Mesh(hideGeo,hideMat)
 bellowsHide.position.set(bx,by+.22,bz)
 g.add(bellowsHide)
 const bellowsTopPivot=new T.Group()
 bellowsTopPivot.position.set(bx,by+.42,bz-.58)
 const bellowsTop=new T.Mesh(bellowsTopGeo,woodBMat)
 bellowsTop.position.set(0,0,.58)
 bellowsTopPivot.add(bellowsTop)
 // Vertical iron link rod connecting upper bellows board up to overhead ash pump-pole
 const linkGeo=new T.CylinderGeometry(.022,.022,.46,6)
 const linkMesh=new T.Mesh(linkGeo,sharedIronMat())
 linkMesh.position.set(.06,.22,.70)
 bellowsTopPivot.add(linkMesh)
 // Overhead ash pump-pole lever resting cleanly on the fulcrum standard
 const poleGeo=new T.CylinderGeometry(.034,.038,1.72,6)
 const poleMesh=new T.Mesh(poleGeo,woodBMat)
 poleMesh.rotation.z=PI/2-.16
 poleMesh.position.set(.48,.44,.70)
 bellowsTopPivot.add(poleMesh)
 g.add(bellowsTopPivot)
 // Brass nozzle feeding from bellows into brick forge tuyere
 addPart(brassParts,beamGeo([bx-.34,by+.12,bz-.10],[fx+.88,plinthH+1.06,fz+.04],.055,.04,8),0xc89e4c)

 const glowMat=new T.MeshStandardMaterial({
  color:0xffe2a0,emissive:0xffa83c,emissiveIntensity:.38,roughness:.36,vertexColors:true
 })
 const brickMesh=new T.Mesh(mergeParts(brickParts),sharedSmithyBrickMat())
 const stoneMesh=new T.Mesh(mergeParts(stoneParts),sharedIronstonePlinthMat())
 const woodMesh=new T.Mesh(mergeParts(woodParts),sharedDarkOakMat())
 const roofMesh=new T.Mesh(mergeParts(roofParts),sharedShingleMat())
 const ironMesh=new T.Mesh(mergeParts(ironParts),sharedIronMat())
 const brassMesh=new T.Mesh(mergeParts(brassParts),new T.MeshStandardMaterial({color:0xffffff,roughness:.34,metalness:.82,vertexColors:true}))
 const glowMesh=new T.Mesh(mergeParts(glowParts),glowMat)
 for(const m of [brickMesh,stoneMesh,woodMesh,roofMesh])m.castShadow=m.receiveShadow=true
 g.add(brickMesh,stoneMesh,woodMesh,roofMesh,ironMesh,brassMesh,glowMesh)
 kit.root.add(g)

 // Gentle dark coal-smoke rising from the tall brick forge chimney + white steam from quench tub!
 const coalSmokeTex=makeSoftSmokeTex(188,184,180)
 const steamTex=makeSoftSmokeTex(238,240,244)
 const chimneyPuffs=[],steamPuffs=[]
 for(let i=0;i<6;i++){
  const sm=new T.SpriteMaterial({map:coalSmokeTex,transparent:true,opacity:0,depthWrite:false})
  const sp=new T.Sprite(sm)
  g.add(sp)
  chimneyPuffs.push({sp,sm,phase:i/6})
 }
 for(let i=0;i<4;i++){
  const sm=new T.SpriteMaterial({map:steamTex,transparent:true,opacity:0,depthWrite:false})
  const sp=new T.Sprite(sm)
  g.add(sp)
  steamPuffs.push({sp,sm,phase:i/4})
 }

 // Warm forge hearth interior & exterior archway light (visible day & night, brighter at dusk!)
 const forgeLight={
  x:bldg.x+fx,y:y+plinthH+1.75,z:bldg.z+fz,
  colour:0xff7b28,power:22,reach:20,
  on:g2=>(g2?.day??1)<.82?1:.45
 }
 const porchLight={
  x:bldg.x+1.88,y:y+plinthH+2.65,z:bldg.z-hd-2.35,
  colour:0xffb858,power:16,reach:22,
  on:g2=>(g2?.day??1)<.74?1:0
 }
 kit.lights.push(forgeLight,porchLight)

 let forgeBoostUntil=0
 if(kit.onEvent){
  kit.onEvent(ev=>{
   const id=ev?.id||ev?.doing||''
   if(id==='pump-mail-forge')forgeBoostUntil=performance.now()*.001+18
  })
 }

 onKitTurn(kit,env=>{
  const wTime=env?.g?.w?.time??env?.t??0
  const now=performance.now()*.001
  const boost=max(0,min(1,(forgeBoostUntil-now)/18))
  const night=env?.night!=null?env.night:max(0,min(1,1-(env?.day??1)*1.4))
  const st=scollardTollState(wTime,0,boost)

  // Animate double-chamber leather forge bellows pumping steadily
  bellowsTopPivot.rotation.x=-.10-st.bellows*.24
  bellowsHide.scale.y=.72+st.bellows*.48

  // Pulse glowing coal bed, hot sleigh-runner steel & window warmth
  coalMat.emissiveIntensity=(.62+st.forgeHeat*.55)*(1+night*.35)
  hotIronMat.emissiveIntensity=(.85+st.forgeHeat*.65)
  glowMat.emissiveIntensity=.32+night*1.25
  forgeLight.power=18+st.forgeHeat*12+night*10

  // Chimney coal-smoke wisps
  for(const p of chimneyPuffs){
   const u=(wTime*.13+p.phase)%1
   p.sp.position.set(fx+u*1.9+sin(wTime*.65+p.phase*7)*.32,plinthH+wallH+roofH+2.65+u*4.6,fz+.45+u*.8)
   const sc=.85+u*2.35
   p.sp.scale.set(sc,sc,1)
   p.sm.opacity=sin(u*PI)*(.36+boost*.16)*(1-night*.25)
  }
  // Slack-tub quench steam wisps
  for(const p of steamPuffs){
   const u=(wTime*.20+p.phase)%1
   p.sp.position.set(qx+sin(wTime+p.phase*5)*.14,plinthH+.90+u*1.65,qz+cos(wTime*.8+p.phase*4)*.12)
   const sc=.42+u*.95
   p.sp.scale.set(sc,sc,1)
   p.sm.opacity=sin(u*PI)*(.28+boost*.20)
  }
 })

 onKitClose(kit,()=>{
  forgeFire.geometry?.dispose?.();forgeFire.material?.dispose?.()
  brickMesh.geometry.dispose();stoneMesh.geometry.dispose();woodMesh.geometry.dispose()
  roofMesh.geometry.dispose();ironMesh.geometry.dispose();brassMesh.geometry.dispose()
  brassMesh.material.dispose();glowMesh.geometry.dispose();glowMat.dispose()
  hotRunnerGeo.dispose();hotIronMat.dispose();coalGeo.dispose();coalMat.dispose()
  bellowsBaseGeo.dispose();bellowsTopGeo.dispose();hideGeo.dispose();linkGeo.dispose();poleGeo.dispose()
  woodBMat.dispose();hideMat.dispose()
  signGeo.dispose();signMat.dispose();signTex.dispose()
  coalSmokeTex.dispose();steamTex.dispose()
  for(const p of chimneyPuffs)p.sm.dispose()
  for(const p of steamPuffs)p.sm.dispose()
 })
}

// ── Custom Enterable Building 2: Barrière de Scollard (Oxblood Toll-House) ───
// Porch & ledger ticket window face NORTH (-Z) directly toward Highway 64!
function drawScollardTollHouse(kit,bldg,y){
 bldg._yard=null
 const W=6.2,D=5.0,hw=W/2,hd=D/2,wallH=2.95,roofH=2.05,plinthH=.46
 const g=new T.Group()
 g.position.set(bldg.x,y,bldg.z)
 g.rotation.y=bldg.a||0
 const clapParts=[],stoneParts=[],trimParts=[],roofParts=[],ironParts=[],glowParts=[],brassParts=[]

 const doorW=1.22,doorH=2.12
 // Dark ironstone foundation plinth + porch footing
 addBox(stoneParts,W+.22,plinthH+.20,D+.22,0,plinthH/2-.08,0,0xd6dce2,0,0,0,2.0)
 addBox(stoneParts,W+.16,plinthH-.06,2.15,0,(plinthH-.06)/2-.06,-hd-1.08,0xcbd0d6,0,0,0,2.0)
 // Timber interior floor & covered front porch deck + steps facing north (-Z)
 addBox(trimParts,W-.26,plinthH,D-.26,0,plinthH/2,0,0x8a765f)
 addBox(trimParts,W+.22,.20,2.22,0,plinthH-.05,-hd-1.10,0x86725c)
 addBox(trimParts,1.95,.15,.42,0,plinthH-.22,-hd-2.36,0x7e6b56)
 addBox(trimParts,1.95,.15,.42,0,plinthH-.38,-hd-2.72,0x74624e)

 // Oxblood clapboard walls (open north doorway + projecting ticket window bay)
 addBox(clapParts,W,wallH,.32,0,plinthH+wallH/2,hd-.16,0xf2e8e4,0,0,0,2.2)
 addBox(clapParts,.32,wallH,D,-hw+.16,plinthH+wallH/2,0,0xeee4e0,0,0,0,2.2)
 addBox(clapParts,.32,wallH,D,hw-.16,plinthH+wallH/2,0,0xeee4e0,0,0,0,2.2)
 const leftW=hw-.61,rightW=hw-.61
 addBox(clapParts,leftW,wallH,.32,-hw+leftW/2,plinthH+wallH/2,-hd+.16,0xf6ece8,0,0,0,2.2)
 addBox(clapParts,rightW,wallH,.32,hw-rightW/2,plinthH+wallH/2,-hd+.16,0xf6ece8,0,0,0,2.2)
 addBox(clapParts,doorW+.24,wallH-doorH,.32,0,plinthH+doorH+(wallH-doorH)/2,-hd+.16,0xf2e8e4,0,0,0,2.2)

 // Cream corner boards, fascia & porch posts
 for(const sx of [-hw+.06,hw-.06]){
  for(const sz of [-hd+.06,hd-.06]){
   addBox(trimParts,.18,wallH+.04,.18,sx,plinthH+wallH/2,sz,0xd8d0be)
  }
 }
 // Open timber door swung inward
 addBox(trimParts,doorW-.06,doorH-.06,.08,-doorW/2+.16,plinthH+doorH/2,-hd+.68,0x584434,-.95)
 for(const px of [-hw+.26,-1.18,1.18,hw-.26]){
  addBox(trimParts,.16,wallH,.16,px,plinthH+wallH/2,-hd-2.06,0xd6cebc)
 }
 addBox(trimParts,W+.26,.18,.18,0,plinthH+wallH-.04,-hd-2.06,0xd6cebc)
 // Porch side railings
 addBox(trimParts,hw-1.35,.09,.09,-hw/2-.58,plinthH+.92,-hd-2.06,0xd4ccba)
 addBox(trimParts,hw-1.35,.09,.09,hw/2+.58,plinthH+.92,-hd-2.06,0xd4ccba)

 // Sloping porch awning + cedar-shingle gable roof + iron stovepipe
 addBox(roofParts,W+.64,.12,2.52,0,plinthH+wallH+.14,-hd-1.16,0x54504a,0,-.18,0,2.1)
 addGableTriangles(clapParts,W,D,roofH,0,plinthH+wallH,0,0xeee2dc)
 addGableRoof(roofParts,W,D,roofH,0,plinthH+wallH,0,0x56524c,.42)
 addCyl(ironParts,.14,.15,2.45,1.65,plinthH+wallH+roofH+.38,.45,0x2a2c30,10)
 addCyl(ironParts,.25,.14,.15,1.65,plinthH+wallH+roofH+1.64,.45,0x24262a,10)

 // Interior toll-keeper's desk, brass coin scale, mail-pouch bin & stove (enterable!)
 addBox(trimParts,2.1,.84,.78,-1.55,plinthH+.42,-hd+.95,0x7d654b)
 addCyl(brassParts,.12,.08,.18,-1.45,plinthH+.93,-hd+.82,0xd2a84e,8)
 addBox(trimParts,.72,.62,.54,1.65,plinthH+.31,-.45,0x8b745a) // mail-pouch crate
 addBox(ironParts,.76,.74,.62,1.65,plinthH+.37,.52,0x282a2e)  // parlor wood-stove

 // Brass toll-gate hand-bell hanging on the west porch post
 addCyl(brassParts,.14,.06,.22,-1.18,plinthH+2.10,-hd-2.20,0xd6ab48,10)
 addBox(ironParts,.05,.05,.24,-1.18,plinthH+2.24,-hd-2.12,0x2b2d30)

 // Mullioned glowing ledger windows (front + both sides)
 for(const wx of [-1.92,1.92]){
  addBox(trimParts,1.12,1.12,.14,wx,plinthH+1.62,-hd-.02,0xdcd4c2)
  addBox(glowParts,.92,.92,.06,wx,plinthH+1.62,-hd-.06,0xffd482)
  addBox(trimParts,.05,.94,.08,wx,plinthH+1.62,-hd-.08,0x443a32)
  addBox(trimParts,.94,.05,.08,wx,plinthH+1.62,-hd-.08,0x443a32)
 }
 // Exterior wooden toll-shelf beneath west ticket window
 addBox(trimParts,1.25,.08,.34,-1.92,plinthH+1.04,-hd-.18,0x846c54)
 for(const sx of [-hw-.02,hw+.02]){
  addBox(trimParts,.14,1.08,1.08,sx,plinthH+1.62,.15,0xdcd4c2)
  addBox(glowParts,.06,.88,.88,sx+(sx>0?.05:-.05),plinthH+1.62,.15,0xffd482)
 }

 // Bilingual fascia signboard facing Highway 64 (-Z)
 const signTex=makeCanvasTex(512,112,(ctx,SW,SH)=>{
  ctx.fillStyle='#f0eadc';ctx.fillRect(0,0,SW,SH)
  ctx.strokeStyle='#5c2c26';ctx.lineWidth=6;ctx.strokeRect(5,5,SW-10,SH-10)
  ctx.fillStyle='#2c1e1a';ctx.font='bold 31px Georgia,serif';ctx.textAlign='center'
  ctx.fillText('BARRIÈRE DE SCOLLARD',SW/2,52)
  ctx.font='19px Georgia,serif';ctx.fillStyle='#5c322c'
  ctx.fillText('HWY 64 CORDUROY TOLL-HOUSE · POST',SW/2,88)
 })
 const signMat=new T.MeshStandardMaterial({map:signTex,roughness:.82})
 const signGeo=new T.BoxGeometry(4.3,.76,.09)
 const signMesh=new T.Mesh(signGeo,signMat)
 signMesh.position.set(0,plinthH+wallH+.58,-hd-2.00)
 signMesh.rotation.y=PI
 g.add(signMesh)

 const glowMat=new T.MeshStandardMaterial({
  color:0xffe4a6,emissive:0xffac42,emissiveIntensity:.35,roughness:.35,vertexColors:true
 })
 const clapMesh=new T.Mesh(mergeParts(clapParts),sharedOxbloodClapboardMat())
 const stoneMesh=new T.Mesh(mergeParts(stoneParts),sharedIronstonePlinthMat())
 const trimMesh=new T.Mesh(mergeParts(trimParts),sharedDarkOakMat())
 const roofMesh=new T.Mesh(mergeParts(roofParts),sharedShingleMat())
 const ironMesh=new T.Mesh(mergeParts(ironParts),sharedIronMat())
 const brassMesh=new T.Mesh(mergeParts(brassParts),new T.MeshStandardMaterial({color:0xffffff,roughness:.32,metalness:.84,vertexColors:true}))
 const glowMesh=new T.Mesh(mergeParts(glowParts),glowMat)
 for(const m of [clapMesh,stoneMesh,trimMesh,roofMesh])m.castShadow=m.receiveShadow=true
 g.add(clapMesh,stoneMesh,trimMesh,roofMesh,ironMesh,brassMesh,glowMesh)
 kit.root.add(g)

 const smokeTex=makeSoftSmokeTex(232,228,222)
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
  glowMat.emissiveIntensity=.30+night*1.28
  for(const p of pipePuffs){
   const u=(wTime*.11+p.phase)%1
   p.sp.position.set(1.65+u*1.4,plinthH+wallH+roofH+1.82+u*3.2,.45+u*.6)
   const sc=.55+u*1.45
   p.sp.scale.set(sc,sc,1)
   p.sm.opacity=sin(u*PI)*.24*(1-night*.22)
  }
 })

 onKitClose(kit,()=>{
  clapMesh.geometry.dispose();stoneMesh.geometry.dispose();trimMesh.geometry.dispose()
  roofMesh.geometry.dispose();ironMesh.geometry.dispose();brassMesh.geometry.dispose()
  brassMesh.material.dispose();glowMesh.geometry.dispose();glowMat.dispose()
  signGeo.dispose();signMat.dispose();signTex.dispose();smokeTex.dispose()
  for(const p of pipePuffs)p.sm.dispose()
 })
}

// ── Custom Building 3: Remise des Traîneaux (Open-Fronted Royal Mail Cutter Shed) ─
function drawScollardCutterShed(kit,bldg,y){
 bldg._yard=null
 const W=7.6,D=5.6,hw=W/2,hd=D/2,wallH=2.95,roofH=1.85,plinthH=.16
 const g=new T.Group()
 g.position.set(bldg.x,y,bldg.z)
 g.rotation.y=bldg.a||0
 const woodParts=[],cedarParts=[],roofParts=[],ironParts=[],paintParts=[]

 // Timber sill & weathered plank floor
 addBox(woodParts,W,plinthH,D,0,plinthH/2,0,0x9e8f7e)
 // Three enclosed walls in warm weathered silver-cedar barnboard (readable in shade!)
 addBox(woodParts,W,wallH,.26,0,plinthH+wallH/2,-hd+.13,0xb4a490)
 addBox(woodParts,.26,wallH,D,-hw+.13,plinthH+wallH/2,0,0xac9d8a)
 addBox(woodParts,.26,wallH,D,hw-.13,plinthH+wallH/2,0,0xac9d8a)
 // Front heavy timber posts + diagonal knee braces
 for(const px of [-hw+.22,hw-.22]){
  addBox(woodParts,.22,wallH,.22,px,plinthH+wallH/2,hd-.18,0x968572)
 }
 addBox(woodParts,W,.22,.22,0,plinthH+wallH-.08,hd-.18,0x92816e)
 addPart(woodParts,beamGeo([-hw+.24,plinthH+wallH-.95,hd-.18],[-hw+1.15,plinthH+wallH-.12,hd-.18],.08,.08,6),0x968572)
 addPart(woodParts,beamGeo([hw-.24,plinthH+wallH-.95,hd-.18],[hw-1.15,plinthH+wallH-.12,hd-.18],.08,.08,6),0x968572)
 addGableTriangles(woodParts,W,D,roofH,0,plinthH+wallH,0,0xa69682)
 addGableRoof(roofParts,W,D,roofH,0,plinthH+wallH,0,0x6e6860,.44)

 // Hero Inside Prop: Royal Mail Winter Sleigh-Cutter rolled right forward in the open bay!
 const cx=-.85,cz=.95
 // Two heavy oak shoeing blocks supporting the cutter
 addBox(woodParts,1.85,.34,.28,cx,plinthH+.17,cz-.72,0x5e4d3e)
 addBox(woodParts,1.85,.34,.28,cx,plinthH+.17,cz+.78,0x5e4d3e)
 // Twin curved ash runners shod with bright forged steel!
 for(const sx of [-.68,.68]){
  addBox(woodParts,.09,.10,2.55,cx+sx,plinthH+.42,cz,0x8a7256)
  addBox(ironParts,.10,.035,2.60,cx+sx,plinthH+.36,cz,0x5c626a)
  // Upward-curving bow of runner (+Z)
  addPart(woodParts,beamGeo([cx+sx,plinthH+.42,cz+1.26],[cx+sx,plinthH+.92,cz+1.72],.048,.042,6),0x8a7256)
  addPart(ironParts,beamGeo([cx+sx,plinthH+.37,cz+1.28],[cx+sx,plinthH+.89,cz+1.76],.03,.025,6),0x626870)
  // Vertical iron stanchions lifting the cutter body above runners
  for(const kz of [-.85,.05,.88]){
   addBox(ironParts,.05,.46,.05,cx+sx,plinthH+.66,cz+kz,0x2e3034)
  }
 }
 // Dark forest-green painted Royal Mail cutter body with cream trim & curved dashboard
 addBox(paintParts,1.38,.12,2.15,cx,plinthH+.92,cz-.05,0x3c6c52) // floorboard
 addBox(paintParts,1.42,.66,.12,cx,plinthH+1.28,cz-1.08,0x3c6c52) // rear backrest
 addBox(paintParts,.10,.56,2.12,cx-.66,plinthH+1.22,cz-.05,0x3c6c52) // left side panel
 addBox(paintParts,.10,.56,2.12,cx+.66,plinthH+1.22,cz-.05,0x3c6c52) // right side panel
 addBox(paintParts,1.46,.08,2.18,cx,plinthH+1.52,cz-.05,0xebe2c8)   // cream top rail
 addBox(paintParts,1.34,.54,.10,cx,plinthH+1.26,cz+1.06,0x3a2e26,0,-.22) // leather dash
 addBox(paintParts,1.22,.28,.56,cx,plinthH+1.14,cz-.62,0x4e3226)    // tufted brown leather bench
 // Long ash hitch shafts extending forward
 for(const sx of [-.52,.52]){
  addPart(woodParts,beamGeo([cx+sx,plinthH+.88,cz+1.12],[cx+sx*.82,plinthH+.94,cz+2.65],.038,.032,6),0x887056)
 }

 // Stacked dry split-cedar corduroy replacement poles on the east side of the shed!
 for(let row=0;row<3;row++){
  for(let k=0;k<4-row;k++){
   const px=1.95+k*.30+row*.15,py=plinthH+.16+row*.26
   addCyl(cedarParts,.13,.14,3.4,px,py,-.25,0x928a80,8,PI/2)
  }
 }

 const woodMesh=new T.Mesh(mergeParts(woodParts),sharedDarkOakMat())
 const cedarMesh=new T.Mesh(mergeParts(cedarParts),sharedCorduroyCedarMat())
 const roofMesh=new T.Mesh(mergeParts(roofParts),sharedShingleMat())
 const ironMesh=new T.Mesh(mergeParts(ironParts),sharedIronMat())
 const paintMesh=new T.Mesh(mergeParts(paintParts),sharedPaintedWoodMat())
 for(const m of [woodMesh,cedarMesh,roofMesh,paintMesh])m.castShadow=m.receiveShadow=true
 g.add(woodMesh,cedarMesh,roofMesh,ironMesh,paintMesh)
 kit.root.add(g)

 onKitClose(kit,()=>{
  woodMesh.geometry.dispose();cedarMesh.geometry.dispose();roofMesh.geometry.dispose()
  ironMesh.geometry.dispose();paintMesh.geometry.dispose()
 })
}

// ── Throng Company: 16 midday workers & road travellers + 8 evening crew,
//    100% real propGrips.js props, ZERO empty-hand bending! ──────────────────
function makeScollardCompany(kit){
 const s=kit.site
 const ground=kit.ground
 const slots=[]
 let built=false,released=false
 const specs=[
  // Midday smithy & shoeing-apron workers
  {id:'sc-smith-1',role:'citizen',x:-5.4,z:-5.2,a:-.55,clip:'hammer',prop:'hammer',mode:'day'},
  {id:'sc-smith-2',role:'citizen',x:-9.8,z:-5.6,a:.65,clip:'idle',prop:'bucket',mode:'day'},
  {id:'sc-barrow-1',role:'citizen',path:[[-5.5,-5.2],[-1.5,-2.5],[2.4,4.2],[-1.5,-2.5]],speed:.82,clip:'barrow',prop:'wheelbarrow',mode:'day'},
  {id:'sc-spade-1',role:'citizen',x:-11.2,z:-3.2,a:1.1,clip:'dig',prop:'spade',mode:'day'},
  // Corduroy road-mending crew along south shoulder of Highway 64 (z = -11..-12)
  {id:'sc-axe-1',role:'citizen',x:-6.8,z:-11.2,a:-.42,clip:'chop',prop:'axe',mode:'day'},
  {id:'sc-log-1',role:'citizen',path:[[5.8,8.5],[2.2,1.5],[-4.8,-9.2],[2.2,1.5]],speed:.76,clip:'shoulder',prop:'log',mode:'all'},
  {id:'sc-axe-2',role:'citizen',x:5.6,z:-10.8,a:2.4,clip:'chop',prop:'axe',mode:'day'},
  // Toll-gate & Highway 64 roadside travellers
  {id:'sc-toll-1',role:'citizen',x:2.6,z:-9.6,a:-1.1,clip:'tally',prop:'books',mode:'day'},
  {id:'sc-crate-1',role:'citizen',path:[[4.8,-6.2],[-1.4,-8.4],[-6.8,-6.4],[-1.4,-8.4]],speed:.74,clip:'crate',prop:'crate',mode:'day'},
  {id:'sc-trav-1',role:'goodwife',path:[[8.2,-11.2],[3.5,-7.2],[5.2,-3.8],[3.5,-7.2]],speed:.88,clip:'walk',prop:'handbasket',mode:'day'},
  {id:'sc-trav-2',role:'goodwife',x:3.2,z:-4.8,a:.95,clip:'idle',prop:'handbasket',mode:'all'},
  {id:'sc-pail-1',role:'goodwife',path:[[-9.6,-5.8],[-3.2,-4.4],[1.8,-5.2],[-3.2,-4.4]],speed:.78,clip:'pail',prop:'bucket',mode:'day'},
  // Mail-Cutter Shed & yard wheelwrights
  {id:'sc-shed-1',role:'citizen',x:5.8,z:10.6,a:1.25,clip:'hammer',prop:'hammer',mode:'day'},
  {id:'sc-shed-2',role:'citizen',x:4.4,z:8.2,a:-1.85,clip:'idle',prop:'books',mode:'day'},
  {id:'sc-yard-1',role:'citizen',x:-1.8,z:3.6,a:-.65,clip:'idle',prop:'barrel',mode:'day'},
  {id:'sc-yard-2',role:'citizen',x:-11.8,z:2.4,a:1.35,clip:'idle',prop:'bucket',mode:'all'},
  // Evening gate-watch & smithy lantern crew
  {id:'sc-eve-1',role:'citizen',x:-0.6,z:-10.8,a:-.55,clip:'idle',prop:'lantern',mode:'eve'},
  {id:'sc-eve-2',role:'citizen',path:[[-5.6,-6.2],[0.8,-8.8],[6.2,-5.6],[0.8,-8.8]],speed:.72,clip:'walk',prop:'lantern',mode:'eve'},
  {id:'sc-eve-3',role:'goodwife',x:4.6,z:-4.2,a:-1.35,clip:'idle',prop:'lantern',mode:'eve'},
  {id:'sc-eve-4',role:'citizen',x:-5.4,z:-4.4,a:.25,clip:'idle',prop:'lantern',mode:'eve'},
  {id:'sc-eve-5',role:'citizen',x:4.8,z:7.2,a:1.45,clip:'idle',prop:'lantern',mode:'eve'}
 ]
 function ensure(throng){
  if(built||released||!throng)return
  built=true
  for(let i=0;i<specs.length;i++){
   const sp=specs[i]
   const seedNum=9820+i*53
   const r=seeded(seedNum)
   const as=sp.role==='goodwife'?'goodwife':'citizen'
   const look=outfit(as,r)
   const hatPick=r()
   const hat=as==='citizen'&&hatPick<.45
    ?{name:'tuque',tint:[0x7c2d26,0x2e4866,0x495e3a,0x5f4b38][i%4]}
    :(as==='citizen'&&hatPick<.72?{name:'peaked',tint:0x34383e}:null)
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
 function update(env){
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
 }
 function dispose(){
  if(released)return
  released=true
  for(const slot of slots)slot.hand.leave()
  slots.length=0
 }
 return {update,dispose}
}

// ── Hero Custom Prop: Counterweight Toll-Gate, Split-Cedar Corduroy Roadway,
//    Outdoor Shoeing Trestle, Royal Mail Tariff Board & yard.js Ground ───────
function drawScollardTollGate(kit){
 const ground=kit.ground
 const host=new T.Group()
 host.name='Scollard Corduroy Toll-Gate & Yard'
 kit.root.add(host)
 const disposables=[]

 // 1. Shared yard.js ground blending (crushed dark forge-cinder, curving wagon
 //    wheelRuts, and 3 shallow rainwater yardPools - zero beige sheet!)
 buildScollardYard(host,ground,disposables)

 const cedarParts=[],woodParts=[],stoneParts=[],ironParts=[],paintParts=[],brassParts=[]
 const rng=makeRng(8971)

 // 2. Split-Cedar Corduroy Roadway (28 weathered silver-grey half-round logs
 //    laid flush across Highway 64 along z = -15.5 m, x = -13.5..+13.5 m!)
 const roadZ=-15.5
 for(let i=0;i<54;i++){
  const lx=-12.8+i*.48+(rng()-.5)*.04
  const rLog=.14+rng()*.028
  const len=5.15+(rng()-.5)*.26
  const gy=ground(lx,roadZ)
  // Sunk half-deep so road stays smoothly passable (+0.038 m proud of grade!)
  const col=[0x9e968a,0x8e867c,0x847d74,0x968e82,0x7d766d][i%5]
  addCyl(cedarParts,rLog,rLog*1.03,len,lx,gy-rLog*.72+.04,roadZ+(rng()-.5)*.07,col,8,PI/2,0,0,2.2)
 }
 // North & south longitudinal cedar curb stringers holding the corduroy ends tight
 for(const cz of [roadZ-2.66,roadZ+2.66]){
  for(let k=0;k<3;k++){
   const sx=-8.8+k*8.8
   addCyl(cedarParts,.15,.16,8.9,sx,ground(sx,cz)+.06,cz,0x7c756c,8,0,0,PI/2,2.4)
  }
 }

 // 3. Heavy Timber Counterweight Toll-Gate flanking Highway 64 at x = -2.0!
 const gx=-2.0,gzS=-11.9,gzN=-19.1
 const gyS=ground(gx,gzS),gyN=ground(gx,gzN)
 // South fulcrum timber post & ironstone anchor plinth
 addBox(stoneParts,.78,.48,.78,gx,gyS+.18,gzS,0xc8ced4,0,0,0,1.6)
 addBox(woodParts,.32,2.35,.32,gx-.22,gyS+1.24,gzS,0x4e4236)
 addBox(woodParts,.32,2.35,.32,gx+.22,gyS+1.24,gzS,0x4e4236)
 addBox(woodParts,.82,.18,.38,gx,gyS+2.42,gzS,0x42382e)
 // Wrought-iron trunnion pivot straps & brass gate-bell on south fulcrum post
 addBox(ironParts,.84,.10,.36,gx,gyS+1.52,gzS,0x2c2e32)
 addCyl(ironParts,.04,.04,.88,gx,gyS+1.52,gzS,0x34383e,8,0,0,PI/2)
 addCyl(brassParts,.13,.05,.20,gx+.42,gyS+2.18,gzS+.06,0xd6ab48,10)
 // North latch catch-post on far side of Highway 64
 addBox(stoneParts,.68,.44,.68,gx,gyN+.16,gzN,0xc8ced4,0,0,0,1.6)
 addBox(woodParts,.28,1.95,.28,gx,gyN+1.06,gzN,0x4e4236)
 addBox(ironParts,.34,.14,.14,gx,gyN+1.52,gzN+.12,0x2c2e32)

 // Animated Counterweight Toll-Bar Pivot Group!
 const barPivot=new T.Group()
 barPivot.position.set(gx,gyS+1.52,gzS)
 host.add(barPivot)
 const barParts=[],barIron=[],barStone=[]
 // Striped red-and-cream tamarack drop-arm reaching 7.3 m north across Highway 64
 const segs=9
 for(let i=0;i<segs;i++){
  const z0=-.20-i*.80
  const col=i%2===0?0xd8d0be:0x86352c
  const thick=.13-i*.006
  addBox(barParts,thick,thick,.81,0,0,z0-.40,col)
 }
 // South tail beam (+Z) carrying the heavy stone-ballasted timber counterweight box!
 addBox(barParts,.18,.18,1.95,0,0,.95,0x524438)
 addBox(barParts,.72,.62,.88,0,-.10,1.62,0x4e4034)
 addBox(barIron,.76,.06,.92,0,.16,1.62,0x2c2e32)
 addBox(barIron,.76,.06,.92,0,-.34,1.62,0x2c2e32)
 // Shield granite ballast stones piled visibly inside top of counterweight box!
 for(const [sx,sz,sr] of [[-.16,1.46,.18],[.15,1.52,.17],[-.06,1.76,.19],[.18,1.78,.15]]){
  addBox(barStone,sr*1.4,sr*1.1,sr*1.3,sx,.26,sz,0xc4cad0,sx*3,.2,.1,1.4)
 }
 // Hanging brass signal lantern suspended at mid-road over Highway 64 (z = -3.65)
 addBox(barIron,.03,.24,.03,0,-.14,-3.65,0x2a2c30)
 addCyl(barIron,.12,.09,.24,0,-.32,-3.65,0x34363c,8)
 const barMesh=new T.Mesh(mergeParts(barParts),sharedPaintedWoodMat())
 const barIronMesh=new T.Mesh(mergeParts(barIron),sharedIronMat())
 const barStoneMesh=new T.Mesh(mergeParts(barStone),sharedIronstonePlinthMat())
 barMesh.castShadow=barMesh.receiveShadow=true
 barPivot.add(barMesh,barIronMesh,barStoneMesh)
 disposables.push(barMesh.geometry,barIronMesh.geometry,barStoneMesh.geometry)

 // Soft evening halo attached right to the toll-bar signal lantern!
 const barHalo=burning([
  ['halo',0,-.32,-3.65,1.15,.85],
  ['wick',0,-.33,-3.65,.10,.16]
 ])
 barHalo.visible=false
 barPivot.add(barHalo)

 // 4. Outdoor Iron-Tire Shoeing Trestle & Leaning Freight Wheels at (-4.2, -6.6)
 const tx=-4.2,tz=-6.6,ty=ground(tx,tz)
 addBox(woodParts,2.4,.14,.32,tx,ty+.78,tz,0x665442,.12)
 for(const sx of [-.85,.85]){
  addPart(woodParts,beamGeo([tx+sx-.18,ty,tz-.32],[tx+sx,ty+.76,tz],.06,.055,6),0x58483a)
  addPart(woodParts,beamGeo([tx+sx+.18,ty,tz+.32],[tx+sx,ty+.76,tz],.06,.055,6),0x58483a)
 }
 // Clamped bent steel runner band on trestle
 addBox(ironParts,2.05,.045,.065,tx,ty+.87,tz,0x484e56,.12)
 // Two large spoked iron-rimmed freight wagon wheels leaning against a timber post!
 const wx=-2.3,wz=-5.8,wy=ground(wx,wz)
 addCyl(woodParts,.10,.11,1.35,wx,wy+.66,wz,0x544538,8)
 for(let wIdx=0;wIdx<2;wIdx++){
  const wox=wx+.18+wIdx*.24,woy=wy+.62,woz=wz-.06+wIdx*.16
  const tilt=.22-wIdx*.08
  // Outer iron tire + wooden felloe ring (12 segments)
  for(let k=0;k<12;k++){
   const a0=(k/12)*PI*2,a1=((k+1)/12)*PI*2
   const p0=[wox+sin(tilt)*cos(a0)*.58,woy+sin(a0)*.58,woz+cos(a0)*.58]
   const p1=[wox+sin(tilt)*cos(a1)*.58,woy+sin(a1)*.58,woz+cos(a1)*.58]
   addPart(ironParts,beamGeo(p0,p1,.036,.036,5),0x363a40)
   if(k%2===0){
    addPart(woodParts,beamGeo([wox,woy,woz],p0,.026,.022,5),0x7c6852)
   }
  }
  addCyl(woodParts,.09,.09,.20,wox,woy,woz,0x5a4a3a,8,0,0,PI/2)
 }

 // 5. Roadside Tariff Notice Board & Red Royal Mail Post-Box at (9.2, -12.0)
 const nx=9.2,nz=-12.0,ny=ground(nx,nz)
 addBox(stoneParts,.46,.32,.46,nx-1.15,ny+.14,nz,0xc4cad0,0,0,0,1.4)
 addBox(stoneParts,.46,.32,.46,nx+1.15,ny+.14,nz,0xc4cad0,0,0,0,1.4)
 addBox(woodParts,.15,2.25,.15,nx-1.15,ny+1.14,nz,0x4c4034)
 addBox(woodParts,.15,2.25,.15,nx+1.15,ny+1.14,nz,0x4c4034)
 addBox(woodParts,2.68,.16,.28,nx,ny+2.30,nz,0x42382e)
 // Red wooden Royal Mail post-box mounted on west side of notice post!
 addBox(paintParts,.42,.56,.34,nx-1.45,ny+1.32,nz,0x8c2e26)
 addBox(ironParts,.46,.07,.38,nx-1.45,ny+1.62,nz,0x2e3034)
 addBox(brassParts,.22,.05,.04,nx-1.45,ny+1.44,nz-.17,0xd8ae4e)

 const boardTex=makeCanvasTex(512,256,(ctx,BW,BH)=>{
  ctx.fillStyle='#efe9da';ctx.fillRect(0,0,BW,BH)
  ctx.strokeStyle='#4e2822';ctx.lineWidth=8;ctx.strokeRect(8,8,BW-16,BH-16)
  ctx.fillStyle='#2a1d18';ctx.font='bold 30px Georgia,serif';ctx.textAlign='center'
  ctx.fillText('BARRIÈRE DE SCOLLARD',BW/2,52)
  ctx.font='bold 20px Georgia,serif';ctx.fillStyle='#6b2e26'
  ctx.fillText('HWY 64 CORDUROY TOLL & ROYAL MAIL',BW/2,88)
  ctx.fillStyle='#322c26';ctx.font='19px Georgia,serif'
  ctx.fillText('HORSE: 2¢  ·  CUTTER: 4¢  ·  FREIGHT: 8¢',BW/2,142)
  ctx.fillText('ROYAL MAIL & DOCTOR PASS FREE',BW/2,178)
  ctx.fillStyle='#5c5044';ctx.font='italic 17px Georgia,serif'
  ctx.fillText('Mail Smithy open dawn to dusk for runners & tires',BW/2,220)
 })
 const boardMat=new T.MeshStandardMaterial({map:boardTex,roughness:.84})
 const boardGeo=new T.BoxGeometry(2.26,1.12,.09)
 const boardMesh=new T.Mesh(boardGeo,boardMat)
 boardMesh.position.set(nx,ny+1.52,nz)
 boardMesh.rotation.y=PI // face -Z toward Highway 64
 host.add(boardMesh)
 disposables.push(boardTex,boardMat,boardGeo)

 const cedarMesh=new T.Mesh(mergeParts(cedarParts),sharedCorduroyCedarMat())
 const woodMesh=new T.Mesh(mergeParts(woodParts),sharedDarkOakMat())
 const stoneMesh=new T.Mesh(mergeParts(stoneParts),sharedIronstonePlinthMat())
 const ironMesh=new T.Mesh(mergeParts(ironParts),sharedIronMat())
 const paintMesh=new T.Mesh(mergeParts(paintParts),sharedPaintedWoodMat())
 const brassMesh=new T.Mesh(mergeParts(brassParts),new T.MeshStandardMaterial({color:0xffffff,roughness:.32,metalness:.84,vertexColors:true}))
 for(const m of [cedarMesh,woodMesh,stoneMesh,paintMesh])m.castShadow=m.receiveShadow=true
 host.add(cedarMesh,woodMesh,stoneMesh,ironMesh,paintMesh,brassMesh)
 disposables.push(
  cedarMesh.geometry,woodMesh.geometry,stoneMesh.geometry,
  ironMesh.geometry,paintMesh.geometry,brassMesh.geometry,brassMesh.material
 )

 // 6. Warm Evening Ground Glow Pools & Soft burning() Lantern Halos!
 const glowPoolTex=makeCanvasTex(128,128,(ctx,W,H)=>{
  const grad=ctx.createRadialGradient(W/2,H/2,4,W/2,H/2,W/2)
  grad.addColorStop(0,'rgba(255,168,68,0.84)')
  grad.addColorStop(.48,'rgba(255,126,42,0.38)')
  grad.addColorStop(1,'rgba(255,88,20,0)')
  ctx.fillStyle=grad;ctx.fillRect(0,0,W,H)
 })
 const glowPoolMat=new T.MeshBasicMaterial({
  map:glowPoolTex,transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending
 })
 const glowPoolGeos=[]
 for(const [px,pz,pw,pd] of [
  [-7.5,-3.2,12.0,11.0], // Mail Smithy open forge-arch spill!
  [-2.0,-14.8,11.0,9.5], // Highway 64 toll-gate signal lantern pool
  [7.2,-4.2,9.5,8.8],    // Toll-house porch lamp
  [-2.4,-4.6,9.5,8.5]    // Smithy yard post-lantern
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
  ['halo',1.4,ground(1.4,-11.4)+2.95,-11.4,1.25,.85],
  ['wick',1.4,ground(1.4,-11.4)+2.93,-11.4,.11,.17],
  ['halo',-2.4,ground(-2.4,-4.6)+2.95,-4.6,1.25,.85],
  ['wick',-2.4,ground(-2.4,-4.6)+2.93,-4.6,.11,.17],
  ['halo',-5.62,ground(-5.62,-4.08)+2.90,-4.08,1.15,.85],
  ['wick',-5.62,ground(-5.62,-4.08)+2.88,-4.08,.10,.16]
 ])
 haloMesh.visible=false
 host.add(haloMesh)

 // Site-local evening lights (toll-gate crossing + yard fill + toll-house porch)
 const gateLight={x:-2.0,y:ground(-2.0,-15.5)+3.2,z:-15.5,colour:0xffb454,power:22,reach:24,on:g2=>(g2?.day??1)<.74?1:0}
 const yardLight={x:1.5,y:ground(1.5,-5.5)+3.3,z:-5.5,colour:0xffbc62,power:18,reach:24,on:g2=>(g2?.day??1)<.74?1:0}
 const tollLight={x:7.2,y:ground(7.2,-4.0)+2.9,z:-4.0,colour:0xffb252,power:15,reach:20,on:g2=>(g2?.day??1)<.74?1:0}
 kit.lights.push(gateLight,yardLight,tollLight)

 let gateHoldUntil=0
 let gateLift=0
 if(kit.onEvent){
  kit.onEvent(ev=>{
   const id=ev?.id||ev?.doing||''
   if(id==='raise-toll-bar')gateHoldUntil=performance.now()*.001+20
  })
 }

 const company=makeScollardCompany(kit)
 const gateWorld=kit.toWorld(gx,roadZ)

 onKitTurn(kit,env=>{
  const wTime=env?.g?.w?.time??env?.t??0
  const now=performance.now()*.001
  const night=env?.night!=null?env.night:max(0,min(1,1-(env?.day??1)*1.4))

  // Smoothly open the Highway 64 counterweight toll-bar when player approaches
  // within 8.5 m OR pulls the counterweight rope!
  const walk=env?.g?.walker
  const nearGate=walk?hypot(walk.x-gateWorld.x,walk.z-gateWorld.z)<8.5:false
  const targetOpen=(now<gateHoldUntil||nearGate)?1:0
  gateLift+=(targetOpen-gateLift)*.08
  const st=scollardTollState(wTime,gateLift,0)
  // Rotate bar upward around +X (so the -Z road arm lifts cleanly into the sky!)
  barPivot.rotation.x=-st.barAngle

  const eveGlow=night>.10?min(1,(night-.10)/.35):0
  glowPoolMat.opacity=.62*eveGlow*(.88+.12*sin(wTime*2.6))
  yardGlowMesh.visible=eveGlow>.04
  haloMesh.visible=eveGlow>.05
  barHalo.visible=eveGlow>.05

  company.update(env)
 })

 onKitClose(kit,()=>{
  company.dispose()
  haloMesh.geometry?.dispose?.();haloMesh.material?.dispose?.()
  barHalo.geometry?.dispose?.();barHalo.material?.dispose?.()
  for(const d of disposables)d.dispose?.()
 })
}

// Cheap distant LOD stand-in (<= 3 draws via shared Mason)
export function distantScollardTollSmithy(b,s){
 if(s.id!==SCOLLARD_ID)return
 const m=b.at(0,0,0,0)
 // Dark brick forge chimney silhouette + Highway 64 toll-gate post
 m.box('rock',0x583c34,-9.4,4.2,2.7,1.4,6.4,1.4)
 m.box('oak',0x7a4238,-2.0,1.6,-15.5,0.4,1.4,7.4)
}

registerBuilding('scollard-mail-smithy',drawScollardMailSmithy)
registerBuilding('scollard-toll-house',drawScollardTollHouse)
registerBuilding('scollard-cutter-shed',drawScollardCutterShed)
registerProp('scollard-toll-gate',drawScollardTollGate)
