// Bespoke WebGPU colour art for Scollard Corduroy Toll-Gate & Mail Smithy
// ("Barrière et Forge de Scollard") on Highway 64 South-Mid (-31858, 9632):
// - Working animated timber counterweight toll-bar spanning 54 split-cedar/pine
//   corduroy road logs across Highway 64 using shared src/settle/pineLogs.js
// - Armel's mud-trapped north bypass ditch with hidden cowbell & warning stake
//   for travellers trying to walk around the toll-gate without paying
// - Enterable wide open-fronted Royal Mail Smithy ("Forge de la Malle") with
//   cantilevered timber shoeing eave (NO 4-post porch!), towering tapered
//   graniteMasonry + soot-brick forge chimney, soot-blackened standing-seam
//   roof, east coal & iron-bar lean-to, wrought-iron hanging horseshoe trade
//   sign, live burning(blaze) coal forge, animated double-chamber bellows,
//   horned anvil with glowing sleigh-runner steel & steaming slack-tub
// - Enterable Canadian turnpike Toll-House ("Barrière de Scollard") with
//   steep 4-sided hipped roof, central stone-and-brick chimney, projecting
//   3-sided canted bay window watching Highway 64, coin-tray ledge, side
//   bracketed entry hood (NO front porch!), and graniteMasonry foundation
// - Asymmetric catslide Mail-Cutter Shed sheltering the Royal Mail winter
//   sleigh-cutter and stacked white-pine corduroy replacement logs
// - Shared src/settle/yard.js ground blending, src/webgpu/stonework.js
//   graniteMasonry (zero concrete plinths!), and 16 midday / 8 evening throng.
import * as T from 'three'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import {SCOLLARD_ID,scollardTollState,scollardYardGagState} from '../../shared/settle/scollardTollSmithy.js'
import {registerBuilding,registerProp} from './registry.js'
import {burning,blaze} from '../flames.js'
import {yardApron,yardMaterial,wheelRut,yardPool} from './yard.js'
import {whitePineLogMaterials,addPineLog} from './pineLogs.js'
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

function addTri(list,a,b,c,hex,uvs=[0,0,1,0,.5,1]){
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.BufferAttribute(new Float32Array([...a,...b,...c]),3))
 g.setAttribute('uv',new T.BufferAttribute(new Float32Array(uvs),2))
 g.computeVertexNormals()
 addPart(list,g,hex)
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

// Steep 4-sided hipped roof with solid soffit underside & ridge/hip caps
function addHippedRoof(roofList,ironList,W,D,roofH,baseY,hex,oh=.44){
 const tw=W+oh*2,td=D+oh*2
 const hw=tw/2,hd=td/2
 const rHalf=max(.25,(tw-td)/2)
 const NW=[-hw,baseY,-hd],NE=[hw,baseY,-hd],SE=[hw,baseY,hd],SW=[-hw,baseY,hd]
 const RW=[-rHalf,baseY+roofH,0],RE=[rHalf,baseY+roofH,0]
 const uW=tw/2.2,uD=td/2.2,uR=(rHalf*2)/2.2,uS=hypot(hd,roofH)/2.2
 // North slope (-Z, +Y)
 addTri(roofList,NE,NW,RW,hex,[uW,0,0,0,(uW-uR)/2,uS])
 addTri(roofList,NE,RW,RE,hex,[uW,0,(uW-uR)/2,uS,(uW+uR)/2,uS])
 // South slope (+Z, +Y)
 addTri(roofList,SW,SE,RE,hex,[0,0,uW,0,(uW+uR)/2,uS])
 addTri(roofList,SW,RE,RW,hex,[0,0,(uW+uR)/2,uS,(uW-uR)/2,uS])
 // West hip (-X, +Y)
 addTri(roofList,NW,SW,RW,hex,[0,0,uD,0,uD/2,uS])
 // East hip (+X, +Y)
 addTri(roofList,SE,NE,RE,hex,[0,0,uD,0,uD/2,uS])
 // Solid underside soffit slab so eaves never look paper-thin from below
 addBox(roofList,tw-.04,.10,td-.04,0,baseY-.04,0,0x343230,0,0,0,2.2)
 // Dark iron hip-cap ribs & ridge flashing
 for(const [p0,p1] of [[NW,RW],[SW,RW],[NE,RE],[SE,RE],[RW,RE]]){
  addPart(ironList,beamGeo(p0,p1,.06,.06,6),0x2d3034)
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

// ── Distinct Scollard Materials (graniteMasonry, pineLogs, soot-tin roof, fired brick) ──
let _brickMat=null
function sharedSmithyBrickMat(){
 if(_brickMat)return _brickMat
 const rng=makeRng(8821)
 // Soot-streaked kiln-fired red-brown northern clay brick with lime mortar joints
 const tex=makeCanvasTex(512,512,(ctx,W,H)=>{
  ctx.fillStyle='#7e776c'
  ctx.fillRect(0,0,W,H)
  const rows=16,cols=8
  const rh=H/rows,cw=W/cols
  const palette=['#6f483e','#623e36','#785044','#553832','#47322e','#66443b','#4f3934']
  for(let r=0;r<rows;r++){
   const off=(r%2)*(cw*.5)
   for(let c=-1;c<=cols;c++){
    const bx=c*cw+off+2,by=r*rh+2,bw=cw-4,bh=rh-4
    const isClinker=rng()<.18
    ctx.fillStyle=isClinker?'#342c2a':palette[(rng()*palette.length)|0]
    ctx.fillRect(bx,by,bw,bh)
    ctx.fillStyle='rgba(230,210,192,0.09)'
    ctx.fillRect(bx,by,bw,2.2)
    ctx.fillStyle='rgba(20,16,14,0.26)'
    ctx.fillRect(bx,by+bh-2.4,bw,2.4)
    for(let k=0;k<7;k++){
     ctx.fillStyle=rng()<.5?'rgba(18,14,12,0.22)':'rgba(205,184,166,0.09)'
     ctx.fillRect(bx+rng()*bw,by+rng()*bh,2+rng()*4,1.5+rng()*2)
    }
   }
  }
  // Heavy coal-soot streaking across upper brick courses
  const soot=ctx.createLinearGradient(0,0,0,H)
  soot.addColorStop(0,'rgba(18,16,16,0.46)')
  soot.addColorStop(.38,'rgba(24,22,22,0.16)')
  soot.addColorStop(1,'rgba(20,18,18,0.22)')
  ctx.fillStyle=soot
  ctx.fillRect(0,0,W,H)
 },[1,1])
 _brickMat=new T.MeshStandardMaterial({map:tex,roughness:.92,metalness:.04,vertexColors:true})
 _brickMat.userData.shared=true
 return _brickMat
}

let _sootRoofMat=null
function sharedSootRoofMat(){
 if(_sootRoofMat)return _sootRoofMat
 const rng=makeRng(8837)
 // Heavily soot-blackened corrugated / standing-seam blacksmith tin roof
 const tex=makeCanvasTex(512,512,(ctx,W,H)=>{
  ctx.fillStyle='#2e2e30'
  ctx.fillRect(0,0,W,H)
  const ribs=16,rw=W/ribs
  for(let i=0;i<ribs;i++){
   const x=i*rw
   const v=44+((rng()*18)|0)
   ctx.fillStyle=`rgb(${v+2},${v+1},${v})`
   ctx.fillRect(x,0,rw-3,H)
   // Raised standing seam highlight & cast shadow
   ctx.fillStyle='rgba(128,126,124,0.24)'
   ctx.fillRect(x+rw-4,0,1.5,H)
   ctx.fillStyle='rgba(12,12,12,0.62)'
   ctx.fillRect(x+rw-2.5,0,2.5,H)
   // Subtle forge-cinder rust specks near lower seams
   for(let k=0;k<16;k++){
    ctx.fillStyle=rng()<.65?'rgba(16,15,15,0.38)':'rgba(98,64,46,0.18)'
    ctx.fillRect(x+rng()*(rw-4),rng()*H,2+rng()*6,10+rng()*42)
   }
  }
  // Velvety black coal-soot wash drifting across the roof
  const soot=ctx.createRadialGradient(W*.35,H*.45,20,W*.35,H*.45,W*.62)
  soot.addColorStop(0,'rgba(12,11,11,0.72)')
  soot.addColorStop(.55,'rgba(18,17,17,0.34)')
  soot.addColorStop(1,'rgba(28,28,30,0)')
  ctx.fillStyle=soot
  ctx.fillRect(0,0,W,H)
 },[1,1])
 _sootRoofMat=new T.MeshStandardMaterial({map:tex,roughness:.76,metalness:.26,vertexColors:true})
 _sootRoofMat.userData.shared=true
 return _sootRoofMat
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
 _oxbloodMat.userData.shared=true
 return _oxbloodMat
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
 _darkOakMat.userData.shared=true
 return _darkOakMat
}

let _slateShingleMat=null
function sharedSlateShingleMat(){
 if(_slateShingleMat)return _slateShingleMat
 const rng=makeRng(8911)
 // Cool charcoal-slate shingles for the steep-hipped turnpike toll-house
 const tex=makeCanvasTex(512,512,(ctx,W,H)=>{
  ctx.fillStyle='#4b4f54'
  ctx.fillRect(0,0,W,H)
  const rows=14,rh=H/rows
  for(let r=0;r<rows;r++){
   let x=(r%2)*20
   while(x<W){
    const sw=28+rng()*18
    const tone=70+((rng()*26)|0)
    ctx.fillStyle=`rgb(${tone-2},${tone+1},${tone+5})`
    ctx.fillRect(x,r*rh,sw-2,rh-2)
    ctx.fillStyle='rgba(18,20,22,0.46)'
    ctx.fillRect(x,(r+1)*rh-3,sw,3)
    x+=sw
   }
  }
 },[1,1])
 _slateShingleMat=new T.MeshStandardMaterial({map:tex,roughness:.88,metalness:.06,vertexColors:true})
 _slateShingleMat.userData.shared=true
 return _slateShingleMat
}

let _ironMat=null
function sharedIronMat(){
 if(_ironMat)return _ironMat
 _ironMat=new T.MeshStandardMaterial({color:0xffffff,roughness:.52,metalness:.74,vertexColors:true})
 _ironMat.userData.shared=true
 return _ironMat
}

let _paintedWoodMat=null
function sharedPaintedWoodMat(){
 if(_paintedWoodMat)return _paintedWoodMat
 _paintedWoodMat=new T.MeshStandardMaterial({color:0xffffff,roughness:.76,metalness:.05,vertexColors:true})
 _paintedWoodMat.userData.shared=true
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
//    wheelRuts, and 4 rainwater/mud yardPools including north bypass ditch!) ─
function buildScollardYard(host,ground,disposables){
 const rng=makeRng(8941)
 const tex=makeCanvasTex(512,512,(ctx,W,H)=>{
  ctx.fillStyle='#5a534c'
  ctx.fillRect(0,0,W,H)
  for(let i=0;i<5600;i++){
   const pick=rng()
   ctx.fillStyle=pick<.40?'rgba(34,31,30,0.36)'
    :pick<.74?'rgba(94,86,76,0.28)'
    :'rgba(130,118,102,0.22)'
   ctx.fillRect(rng()*W,rng()*H,1.5+rng()*4,1.5+rng()*3.5)
  }
  const toU=x=>((x+16)/30)*W
  const toV=z=>((z+14)/28)*H
  // Heavy black forge-cinder & coal-dust apron spilling out the wide open smithy front
  const soot=ctx.createRadialGradient(toU(-7.4),toV(-2.2),12,toU(-7.4),toV(-2.2),126)
  soot.addColorStop(0,'rgba(22,20,20,0.68)')
  soot.addColorStop(.55,'rgba(40,36,34,0.32)')
  soot.addColorStop(1,'rgba(56,52,48,0)')
  ctx.fillStyle=soot;ctx.fillRect(0,0,W,H)

  ctx.strokeStyle='#322b24'
  ctx.lineCap='round'
  for(const side of [-1,1]){
   const off=side*11.5
   ctx.lineWidth=11
   ctx.beginPath()
   ctx.moveTo(toU(-2.0)+off,toV(-13.8))
   ctx.bezierCurveTo(toU(-2.4)+off,toV(-8.2),toU(-5.4)+off,toV(-6.2),toU(-7.2)+off,toV(-3.2))
   wheelRut(ctx,side)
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

 const poolMat=new T.MeshStandardMaterial({
  color:0x44535c,roughness:.10,metalness:.46,transparent:true,opacity:.76,
  depthWrite:false,vertexColors:true,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2
 })
 const poolGeos=[]
 for(const [px,pz,pw,pd,ang] of [
  [-1.8,-9.2,2.8,1.7,.22],
  [-11.2,-5.6,2.3,1.5,-.34],
  [3.6,3.8,2.5,1.6,.48],
  [-2.0,-20.8,4.6,2.2,.08] // Armel's dark mud-trap bypass ditch north of Highway 64!
 ]){
  poolGeos.push(yardPool(ground,px,pz,pw,pd,ang))
 }
 const mergedPools=mergeGeometries(poolGeos,false)
 for(const g of poolGeos)g.dispose()
 const pm=new T.Mesh(mergedPools,poolMat)
 pm.receiveShadow=true
 host.add(pm)
 disposables.push(mergedPools,poolMat)
}

// ── Custom Enterable Building 1: Forge de la Malle (Wide Open-Fronted Mail Smithy) ─
// Unmistakable working smithy outline: 5.6 m WIDE OPEN FRONT facing Highway 64 (-Z)
// with deep cantilevered bracketed overhang (NO 4-post porch!), towering tapered
// graniteMasonry + soot-brick chimney, soot-blackened standing-seam iron roof,
// east coal & iron-bar lean-to crib, and wrought-iron hanging horseshoe trade sign!
function drawScollardMailSmithy(kit,bldg,y){
 bldg._yard=null
 const W=9.2,D=6.6,hw=W/2,hd=D/2,wallH=3.35,roofH=2.35,plinthH=.08
 const g=new T.Group()
 g.position.set(bldg.x,y,bldg.z)
 g.rotation.y=bldg.a||0
 const brickParts=[],stoneParts=[],woodParts=[],roofParts=[],ironParts=[],glowParts=[],brassParts=[]
 const stoneMat=graniteMasonry({vertexColors:true})

 // Ground-level stone hearth slab & shoeing apron (zero sunken feet!)
 addBox(stoneParts,W+.20,.14,D+.20,0,.01,0,0xa89f96,0,0,0,2.4)
 addBox(stoneParts,W+.24,.10,1.85,0,.01,-hd-.92,0xa29a90,0,0,0,2.4)
 // Low rugged graniteMasonry drip-base on side & rear walls
 addBox(stoneParts,W+.30,.52,.44,0,.22,hd-.12,0xb9aca1,0,0,0,2.0)
 addBox(stoneParts,.44,.52,D+.24,-hw+.12,.22,0,0xb9aca1,0,0,0,2.0)
 addBox(stoneParts,.44,.52,D+.24,hw-.12,.22,0,0xb9aca1,0,0,0,2.0)

 // Soot-streaked brick back, west, and east walls + NARROW corner return piers
 // leaving a dramatic 5.6 m WIDE OPEN FRONT BAY (-Z) right onto Highway 64!
 const openW=5.6,pierW=(W-openW)/2 // 1.8 m masonry cheeks left & right
 addBox(brickParts,W,wallH,.38,0,plinthH+wallH/2,hd-.19,0xeae2da,0,0,0,2.2)
 addBox(brickParts,.38,wallH,D,-hw+.19,plinthH+wallH/2,0,0xe4dcd4,0,0,0,2.2)
 addBox(brickParts,.38,wallH,D,hw-.19,plinthH+wallH/2,0,0xe4dcd4,0,0,0,2.2)
 // Narrow front brick piers flanking the 5.6 m wide open smithy mouth
 addBox(brickParts,pierW,wallH,.42,-hw+pierW/2,plinthH+wallH/2,-hd+.21,0xeee6de,0,0,0,2.2)
 addBox(brickParts,pierW,wallH,.42,hw-pierW/2,plinthH+wallH/2,-hd+.21,0xeee6de,0,0,0,2.2)
 // Heavy charred-oak front beam spanning the entire 5.6 m wide mouth + knee braces!
 addBox(woodParts,openW+.60,.36,.44,0,plinthH+wallH-.22,-hd+.18,0x3c322a)
 addBox(woodParts,.24,wallH-.20,.36,-openW/2+.04,plinthH+(wallH-.20)/2,-hd+.18,0x3c322a)
 addBox(woodParts,.24,wallH-.20,.36,openW/2-.04,plinthH+(wallH-.20)/2,-hd+.18,0x3c322a)
 // Diagonal oak knee-braces framing the wide open smithy bay
 addPart(woodParts,beamGeo([-openW/2+.08,plinthH+wallH-1.15,-hd+.18],[-openW/2+1.05,plinthH+wallH-.28,-hd+.18],.09,.09,6),0x3f342b)
 addPart(woodParts,beamGeo([openW/2-.08,plinthH+wallH-1.15,-hd+.18],[openW/2-1.05,plinthH+wallH-.28,-hd+.18],.09,.09,6),0x3f342b)
 // Two wrought-iron tie-rod star plates bolted through the front masonry piers
 for(const sx of [-hw+.88,hw-.88]){
  addBox(ironParts,.28,.28,.08,sx,plinthH+wallH-.48,-hd-.02,0x2a2c30,0,0,PI/4)
 }

 // DEEP CANTILEVERED SHOEING EAVE OVERHANG (1.65 m deep on massive angled corbel
 // brackets - ZERO front porch posts, completely distinct from every porch shed!)
 const eaveDepth=1.70
 addBox(roofParts,W+.84,.14,eaveDepth+.45,0,plinthH+wallH+.08,-hd-eaveDepth/2+.05,0x646260,0,-.22,0,2.0)
 for(const bx of [-hw+.45,-openW/2+.04,openW/2-.04,hw-.45]){
  addPart(woodParts,beamGeo([bx,plinthH+wallH-1.30,-hd+.04],[bx,plinthH+wallH-.12,-hd-eaveDepth+.18],.10,.09,6),0x3c322a)
  addBox(woodParts,.14,.14,eaveDepth+.10,bx,plinthH+wallH-.14,-hd-eaveDepth/2+.02,0x382e26)
 }

 // Main darkened timber gables & heavily SOOT-BLACKENED standing-seam iron roof!
 addGableTriangles(woodParts,W,D,roofH,0,plinthH+wallH,0,0x443a32)
 {
  const oh=.46,rw=W/2+oh
  const slopeLen=hypot(rw,roofH)+.14,ang=atan2(roofH,rw),fullD=D+oh*2
  addBox(roofParts,slopeLen,.14,fullD,-rw/2,plinthH+wallH+roofH/2+.05,0,0x585654,0,0,ang,2.0)
  addBox(roofParts,slopeLen,.14,fullD,rw/2,plinthH+wallH+roofH/2+.05,0,0x6a6866,0,0,-ang,2.0)
  // Raised iron ridge ventilator monitor running half the roof length to vent forge heat!
  addBox(woodParts,1.45,.52,2.8,0,plinthH+wallH+roofH+.22,0,0x3c342e)
  addBox(ironParts,1.52,.22,2.6,0,plinthH+wallH+roofH+.24,0,0x242628) // louvered vent slats
  addBox(roofParts,1.95,.10,3.2,0,plinthH+wallH+roofH+.52,0,0x4e4c4a,0,0,0,1.8)
 }

 // ASYMMETRIC EAST LEAN-TO COAL & IRON-BAR CRIB (+X wall) - breaks box outline!
 {
  const lw=2.35,ld=4.4,lhOut=1.78,lhIn=2.45,lMidX=hw+lw/2,lZ=.45
  const lSlope=hypot(lw+.35,lhIn-lhOut),lAng=atan2(lhIn-lhOut,lw+.35)
  addBox(roofParts,lSlope,.11,ld+.55,hw+lw/2+.08,(lhOut+lhIn)/2+.12,lZ,0x5c5a58,0,0,-lAng,2.0)
  // Heavy bare corner posts planted straight into the cinder yard (zero concrete plinths!)
  for(const pz of [lZ-ld/2+.16,lZ,lZ+ld/2-.16]){
   addBox(woodParts,.16,lhOut+.10,.16,hw+lw-.14,lhOut/2,pz,0x463a30)
  }
  addBox(woodParts,.16,.16,ld,hw+lw-.14,lhOut,lZ,0x40352c)
  // Slatted oak coal bin walls + mounded black glistening smithing coal inside!
  addBox(woodParts,lw-.16,1.02,.14,lMidX,.52,lZ+ld/2-.12,0x544638)
  addBox(woodParts,.14,1.02,ld*.58,hw+lw-.16,.52,lZ+.65,0x544638)
  addBox(woodParts,lw-.16,1.02,.14,lMidX,.52,lZ-.52,0x544638)
  for(let k=0;k<12;k++){
   const cx=hw+.42+(k%3)*.58,cz=lZ-.15+Math.floor(k/3)*.52
   addBox(ironParts,.52,.36+(k%2)*.18,.48,cx,.68+(k%3)*.12,cz,0x1d1e20,k*.4,.18,.12)
  }
  // Stacked forged iron bar-stock & spare wagon tires leaning in north bay of lean-to
  for(let k=0;k<5;k++){
   addPart(ironParts,beamGeo([hw+.25,.08,lZ-1.8+k*.22],[hw+1.85,1.25,lZ-1.7+k*.22],.028,.028,5),0x3a3e44)
  }
 }

 // TOWERING STEPPED & TAPERED FORGE CHIMNEY (graniteMasonry base + soot-brick stack
 // soaring 2.9 m ABOVE the main ridge on the west flank - unmistakable smithy landmark!)
 const fx=-2.15,fz=1.25
 // Wide battered graniteMasonry lower hearth breast (2.3 m x 1.7 m up to 2.5 m)
 addBox(stoneParts,2.30,2.55,1.72,fx,1.24,fz+.35,0xb9aca1,0,0,0,2.0)
 // Stepped soot-brick mid-chimney shoulder (1.85 m x 1.48 m up to 5.4 m)
 addBox(brickParts,1.86,3.05,1.48,fx,3.95,fz+.38,0xcbc2ba,0,0,0,1.9)
 // Tall tapered soot-brick chimney shaft rising high above the roof to y = 8.75 m!
 addBox(brickParts,1.34,3.55,1.24,fx,7.05,fz+.40,0xb2a8a0,0,0,0,1.8)
 // Corbeled brick & granite crown + black wrought-iron spark-arrestor hood!
 addBox(stoneParts,1.56,.22,1.46,fx,8.82,fz+.40,0xa69d94,0,0,0,1.6)
 addBox(ironParts,.08,.56,.08,fx-.50,9.16,fz-.04,0x242628)
 addBox(ironParts,.08,.56,.08,fx+.50,9.16,fz-.04,0x242628)
 addBox(ironParts,.08,.56,.08,fx-.50,9.16,fz+.84,0x242628)
 addBox(ironParts,.08,.56,.08,fx+.50,9.16,fz+.84,0x242628)
 addBox(ironParts,1.46,.12,1.36,fx,9.46,fz+.40,0x242628)

 // Waist-high brick forge hearth + recessed glowing coke fire-pot + riveted black-iron hood!
 addBox(brickParts,1.95,.96,1.45,fx,plinthH+.48,fz-.12,0xdad2ca,0,0,0,1.8)
 addBox(brickParts,.28,.62,1.35,fx-.84,plinthH+1.26,fz-.12,0xd0c8c0,0,0,0,1.8)
 addBox(brickParts,.28,.62,1.35,fx+.84,plinthH+1.26,fz-.12,0xd0c8c0,0,0,0,1.8)
 addCyl(ironParts,.38,.98,1.18,fx,plinthH+2.58,fz-.04,0x2a2c30,4,0,PI/4)
 addBox(ironParts,1.56,.10,1.36,fx,plinthH+2.02,fz-.06,0x24262a)
 for(let i=0;i<10;i++){
  const ang=i*.628,rad=.24+(i%3)*.12
  addBox(ironParts,.18,.11,.15,fx+cos(ang)*rad,plinthH+1.00,fz-.18+sin(ang)*rad*.75,0x201e20,ang*.7,.2,.1)
 }

 // Horned cast-iron anvil mounted on heavy iron-banded elm stump (front & center in open bay!)
 const ax=1.05,az=-0.35
 addCyl(woodParts,.36,.42,.74,ax,plinthH+.37,az,0x6e5b48,12)
 addCyl(ironParts,.39,.39,.06,ax,plinthH+.62,az,0x34363a,12)
 addCyl(ironParts,.41,.41,.06,ax,plinthH+.20,az,0x34363a,12)
 addBox(ironParts,.68,.12,.34,ax,plinthH+.80,az,0x2f3236)
 addBox(ironParts,.46,.22,.22,ax,plinthH+.96,az,0x36393e)
 addBox(ironParts,.84,.18,.28,ax+.04,plinthH+1.14,az,0x42464c)
 addCyl(ironParts,.02,.12,.42,ax+.64,plinthH+1.15,az,0x484c52,10,0,0,-PI/2)
 addBox(woodParts,.04,.40,.04,ax-.24,plinthH+1.26,az+.06,0x9e8260,0,.35,1.42)
 addBox(ironParts,.15,.08,.08,ax-.40,plinthH+1.28,az+.06,0x383c42)

 // Wooden quenching slack-tub filled with dark water beside anvil
 const qx=2.55,qz=.55
 addCyl(woodParts,.48,.42,.82,qx,plinthH+.41,qz,0x6b5846,14)
 addCyl(ironParts,.49,.49,.05,qx,plinthH+.68,qz,0x303236,14)
 addCyl(ironParts,.45,.45,.05,qx,plinthH+.22,qz,0x303236,14)
 addCyl(ironParts,.44,.44,.04,qx,plinthH+.74,qz,0x2d434e,14)

 // Wall cooling rack on west front brick pier with hand-stamped Royal Mail horseshoes
 const rx=-hw+.92,rz=-hd-.04
 addBox(woodParts,1.45,.20,.09,rx,plinthH+1.52,rz,0x4e3e30)
 for(let i=0;i<5;i++){
  const hx=rx-.52+i*.26
  addCyl(ironParts,.08,.08,.03,hx,plinthH+1.36,rz-.06,0x464a52,10,PI/2)
  addCyl(brassParts,.022,.022,.05,hx,plinthH+1.52,rz-.05,0xcfa44e,6,PI/2)
 }

 // Arched brick-voussoir workshop lunette windows with curved iron fan-bars,
 // dark soot-tinted glass (ember-lit at night only) & propped-open iron storm shutters!
 for(const sx of [-hw-.02,hw+.02]){
  const out=sx>0?1:-1
  const wy=plinthH+1.82,wz=-.95
  addBox(stoneParts,.26,.14,1.76,sx+out*.04,wy-.52,wz,0xa99e94,0,0,0,1.6)
  addBox(ironParts,.16,.96,1.56,sx,wy,wz,0x26282c)
  addBox(glowParts,.06,.82,1.38,sx+out*.05,wy,wz,0x2c363e)
  for(let k=0;k<7;k++){
   const a=k/6*PI
   const bz=wz+cos(a)*.74,by=wy+.42+sin(a)*.42
   addBox(brickParts,.24,.20,.22,sx+out*.04,by,bz,k%2?0xd6c8be:0xc2b4aa,0,a-PI/2,0,1.6)
   addPart(ironParts,beamGeo([sx+out*.09,wy-.38,wz],[sx+out*.09,by-.06,bz],.022,.022,5),0x26282c)
  }
  addBox(ironParts,.08,.05,1.42,sx+out*.09,wy+.02,wz,0x26282c)
  // Heavy propped-open black iron storm shutter angled outward on twin iron stay-rods!
  addBox(ironParts,.06,.78,1.52,sx+out*.38,wy+.58,wz,0x2d3036,0,0,out*-.82)
  for(const sz of [wz-.58,wz+.58]){
   addPart(ironParts,beamGeo([sx+out*.06,wy-.32,sz],[sx+out*.60,wy+.36,sz],.020,.020,5),0x282a2e)
  }
 }

 // OVERSIZED WROUGHT-IRON HANGING BLACKSMITH TRADE SIGN on NE front pier (giant horseshoe + crossed tongs!)
 {
  const sx=hw-.50,sy=plinthH+3.02,sz=-hd-.05
  addBox(ironParts,.07,.07,1.82,sx,sy,sz-.88,0x222428)
  addPart(ironParts,beamGeo([sx,sy-.86,sz],[sx,sy,sz-1.35],.036,.036,6),0x222428)
  addPart(ironParts,beamGeo([sx,sy+.42,sz],[sx,sy,sz-.78],.028,.028,6),0x222428)
  addBox(ironParts,.035,.34,.035,sx,sy-.20,sz-1.08,0x282a2e)
  addBox(ironParts,.035,.34,.035,sx,sy-.20,sz-1.54,0x282a2e)
  const hsY=sy-.78,hsZ=sz-1.31,hsR=.48
  for(let k=0;k<11;k++){
   const a0=-PI*.18+(k/11)*(PI*1.36),a1=-PI*.18+((k+1)/11)*(PI*1.36)
   addPart(ironParts,beamGeo(
    [sx,hsY+sin(a0)*hsR,hsZ+cos(a0)*hsR],
    [sx,hsY+sin(a1)*hsR,hsZ+cos(a1)*hsR],.052,.052,6
   ),0x2a2d34)
  }
  for(const a of [-.12,PI*.25,PI*.5,PI*.75,PI*1.12]){
   addCyl(brassParts,.038,.038,.12,sx,hsY+sin(a)*hsR,hsZ+cos(a)*hsR,0xdcb252,6,0,0,PI/2)
  }
  addPart(ironParts,beamGeo([sx,hsY-.26,hsZ-.24],[sx,hsY+.26,hsZ+.24],.024,.024,5),0x363a40)
  addPart(ironParts,beamGeo([sx,hsY-.26,hsZ+.24],[sx,hsY+.26,hsZ-.24],.024,.024,5),0x363a40)
 }

 // Hanging forged horseshoes along the open smithy front beam (ZERO text plaques!)
 for(const lx of [-2.1,-1.1,0,1.1,2.1]){
  addCyl(ironParts,.11,.11,.035,lx,plinthH+wallH-.46,-hd-.04,0x34383e,10,PI/2)
  addBox(ironParts,.025,.24,.025,lx,plinthH+wallH-.32,-hd-.04,0x282a2e)
 }
 // Exterior forged-iron lantern hanging beneath the cantilevered eave
 addBox(ironParts,.05,.46,.05,openW/2-.42,plinthH+wallH-.32,-hd-1.22,0x282a2e)
 addCyl(ironParts,.13,.09,.28,openW/2-.42,plinthH+wallH-.62,-hd-1.22,0x2a2c30,8)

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
 coalBed.position.set(fx,plinthH+1.00,fz-.16)
 g.add(coalBed)

 // Real shared burning(blaze(...)) live forge flame with licking tongues, sparks & halo!
 const forgeFire=burning(blaze(fx,plinthH+1.00,fz-.22,.78,1.06,{n:6,sparks:true,halo:1.75}))
 g.add(forgeFire)

 // Animated Double-Chamber Leather Great Bellows mounted on sturdy oak trestle frame!
 const bx=-.35,by=plinthH+1.16,bz=1.18
 for(const lx of [bx-.32,bx+.32]){
  for(const lz of [bz-.52,bz+.52]){
   addBox(woodParts,.10,by-plinthH,.10,lx,plinthH+(by-plinthH)/2,lz,0x6e5642)
  }
 }
 addBox(woodParts,.74,.09,1.14,bx,plinthH+.42,bz,0x68503c)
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
 const linkGeo=new T.CylinderGeometry(.022,.022,.46,6)
 const linkMesh=new T.Mesh(linkGeo,sharedIronMat())
 linkMesh.position.set(.06,.22,.70)
 bellowsTopPivot.add(linkMesh)
 const poleGeo=new T.CylinderGeometry(.034,.038,1.72,6)
 const poleMesh=new T.Mesh(poleGeo,woodBMat)
 poleMesh.rotation.z=PI/2-.16
 poleMesh.position.set(.48,.44,.70)
 bellowsTopPivot.add(poleMesh)
 g.add(bellowsTopPivot)
 addPart(brassParts,beamGeo([bx-.34,by+.12,bz-.10],[fx+.88,plinthH+1.06,fz-.08],.055,.04,8),0xc89e4c)

 const glowMat=new T.MeshStandardMaterial({
  color:0x2c3842,emissive:0xff7426,emissiveIntensity:.04,roughness:.16,metalness:.26,vertexColors:true
 })
 const brickMesh=new T.Mesh(mergeParts(brickParts),sharedSmithyBrickMat())
 const stoneMesh=new T.Mesh(mergeParts(stoneParts),stoneMat)
 const woodMesh=new T.Mesh(mergeParts(woodParts),sharedDarkOakMat())
 const roofMesh=new T.Mesh(mergeParts(roofParts),sharedSootRoofMat())
 const ironMesh=new T.Mesh(mergeParts(ironParts),sharedIronMat())
 const brassMat=new T.MeshStandardMaterial({color:0xffffff,roughness:.34,metalness:.82,vertexColors:true})
 const brassMesh=new T.Mesh(mergeParts(brassParts),brassMat)
 const glowMesh=new T.Mesh(mergeParts(glowParts),glowMat)
 for(const m of [brickMesh,stoneMesh,woodMesh,roofMesh])m.castShadow=m.receiveShadow=true
 g.add(brickMesh,stoneMesh,woodMesh,roofMesh,ironMesh,brassMesh,glowMesh)
 kit.root.add(g)

 // Coal-smoke rising from the towering forge chimney + white steam from quench tub!
 const coalSmokeTex=makeSoftSmokeTex(164,160,158)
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

 const forgeLight={
  x:bldg.x+fx,y:y+plinthH+1.75,z:bldg.z+fz-.2,
  colour:0xff7b28,power:24,reach:22,
  on:g2=>(g2?.day??1)<.84?1:.48
 }
 const eaveLight={
  x:bldg.x+openW/2-.42,y:y+plinthH+wallH-.65,z:bldg.z-hd-1.22,
  colour:0xffb858,power:18,reach:22,
  on:g2=>(g2?.day??1)<.74?1:0
 }
 kit.lights.push(forgeLight,eaveLight)

 let forgeBoostUntil=0
 let localOutcome=''
 if(kit.onEvent){
  kit.onEvent(ev=>{
   const id=ev?.id||ev?.doing||''
   if(id==='pump-mail-forge'){
    forgeBoostUntil=performance.now()*.001+18
    if(ev?.outcome)localOutcome=ev.outcome
   }
  })
 }

 onKitTurn(kit,env=>{
  const wTime=env?.g?.w?.time??env?.t??0
  const now=performance.now()*.001
  const siteState=env?.g?.w?.province?.sites?.state
  const srvBurst=max(0,min(1,(18-(wTime-(siteState?.[SCOLLARD_ID+'.forgeBurstAt']??-999)))/18))
  const boost=max(srvBurst,max(0,min(1,(forgeBoostUntil-now)/18)))
  const outcome=srvBurst>0?(siteState?.[SCOLLARD_ID+'.forgeOutcome']||localOutcome):localOutcome
  const night=env?.night!=null?env.night:max(0,min(1,1-(env?.day??1)*1.4))
  const st=scollardTollState(wTime,0,boost)

  bellowsTopPivot.rotation.x=-.10-st.bellows*.24
  bellowsHide.scale.y=.72+st.bellows*.48
  const hotSurge=outcome==='cinder-volcano'?boost*.9:boost*.45
  coalMat.emissiveIntensity=(.65+st.forgeHeat*.55+hotSurge)*(1+night*.35)
  hotIronMat.emissiveIntensity=(.88+st.forgeHeat*.65+hotSurge)
  glowMat.emissiveIntensity=.04+night*1.18+hotSurge*.55
  forgeLight.power=20+st.forgeHeat*12+hotSurge*16+night*10

  const steamSurge=outcome==='steam-cloud'?boost:0
  for(const p of chimneyPuffs){
   const u=(wTime*.13+p.phase)%1
   p.sp.position.set(fx+u*2.1+sin(wTime*.65+p.phase*7)*.35,9.55+u*4.8,fz+.40+u*.85)
   const sc=.95+u*(2.55+hotSurge*1.4)
   p.sp.scale.set(sc,sc,1)
   p.sm.opacity=sin(u*PI)*(.40+boost*.22)*(1-night*.22)
  }
  for(const p of steamPuffs){
   const u=(wTime*(.20+steamSurge*.18)+p.phase)%1
   p.sp.position.set(qx+sin(wTime+p.phase*5)*(.14+steamSurge*.45),plinthH+.90+u*(1.65+steamSurge*2.2),qz+cos(wTime*.8+p.phase*4)*(.12+steamSurge*.45))
   const sc=.42+u*(.95+steamSurge*2.2)
   p.sp.scale.set(sc,sc,1)
   p.sm.opacity=sin(u*PI)*(.28+boost*.24+steamSurge*.32)
  }
 })

 onKitClose(kit,()=>{
  forgeFire.geometry?.dispose?.();forgeFire.material?.dispose?.()
  brickMesh.geometry.dispose();stoneMesh.geometry.dispose();woodMesh.geometry.dispose()
  roofMesh.geometry.dispose();ironMesh.geometry.dispose();brassMesh.geometry.dispose()
  brassMat.dispose();glowMesh.geometry.dispose();glowMat.dispose()
  hotRunnerGeo.dispose();hotIronMat.dispose();coalGeo.dispose();coalMat.dispose()
  bellowsBaseGeo.dispose();bellowsTopGeo.dispose();hideGeo.dispose();linkGeo.dispose();poleGeo.dispose()
  woodBMat.dispose();hideMat.dispose()
  coalSmokeTex.dispose();steamTex.dispose()
  for(const p of chimneyPuffs)p.sm.dispose()
  for(const p of steamPuffs)p.sm.dispose()
 })
}

// ── Custom Enterable Building 2: Barrière de Scollard (Ontario Turnpike Toll-House) ─
// Distinct octagonal-bay Canadian turnpike silhouette: square oxblood clapboard
// core on graniteMasonry plinth, STEEP 4-SIDED HIPPED SLATE ROOF with central
// chimney, PROJECTING 3-SIDED CANTED BAY WINDOW watching Highway 64 (-Z) with
// coin-tray ledge & brass bell, and west side bracketed door-hood (NO front porch!).
function drawScollardTollHouse(kit,bldg,y){
 bldg._yard=null
 const W=5.8,D=5.0,hw=W/2,hd=D/2,wallH=2.92,roofH=2.65,plinthH=.44
 const g=new T.Group()
 g.position.set(bldg.x,y,bldg.z)
 g.rotation.y=bldg.a||0
 const clapParts=[],stoneParts=[],trimParts=[],roofParts=[],ironParts=[],glowParts=[],brassParts=[],brickParts=[],paintParts=[]
 const stoneMat=graniteMasonry({vertexColors:true})

 // Granite foundation plinth under main square house + projecting bay footprint!
 addBox(stoneParts,W+.22,plinthH+.22,D+.22,0,plinthH/2-.08,0,0xb9aca1,0,0,0,2.0)
 addBox(stoneParts,2.95,plinthH+.18,1.10,0,plinthH/2-.08,-hd-.48,0xb4a79c,0,0,0,2.0)
 // Timber interior floor (walkable!)
 addBox(trimParts,W-.26,plinthH,D-.26,0,plinthH/2,0,0x8a765f)

 // Main oxblood clapboard walls:
 // South back (+Z), East side (+X), West side (-X) with open yard doorway,
 // and North front (-Z) flanking the projecting 3-sided canted bay!
 const doorW=1.18,doorH=2.12,doorZ=.25
 addBox(clapParts,W,wallH,.30,0,plinthH+wallH/2,hd-.15,0xf0e4e0,0,0,0,2.2)
 addBox(clapParts,.30,wallH,D,hw-.15,plinthH+wallH/2,0,0xebe0dc,0,0,0,2.2)
 // West wall (-X) split cleanly around open entry door (facing central smithy yard!)
 const wNorthLen=(doorZ-doorW/2)-(-hd)
 const wSouthLen=hd-(doorZ+doorW/2)
 addBox(clapParts,.30,wallH,wNorthLen,-hw+.15,plinthH+wallH/2,-hd+wNorthLen/2,0xeee2de,0,0,0,2.2)
 addBox(clapParts,.30,wallH,wSouthLen,-hw+.15,plinthH+wallH/2,hd-wSouthLen/2,0xeee2de,0,0,0,2.2)
 addBox(clapParts,.30,wallH-doorH,doorW+.20,-hw+.15,plinthH+doorH+(wallH-doorH)/2,doorZ,0xeee2de,0,0,0,2.2)
 // Compact bracketed timber door-hood & two granite stone steps on west doorway (NO porch!)
 addBox(stoneParts,.78,.22,1.58,-hw-.44,.11,doorZ,0xb9aca1,0,0,0,1.6)
 addBox(stoneParts,.46,.18,1.50,-hw-.94,.04,doorZ,0xb2a59a,0,0,0,1.6)
 addBox(roofParts,1.15,.10,1.76,-hw-.52,plinthH+doorH+.28,doorZ,0x484c52,0,0,.28,2.0)
 for(const dz of [doorZ-.76,doorZ+.76]){
  addPart(trimParts,beamGeo([-hw-.04,plinthH+doorH-.46,dz],[-hw-.92,plinthH+doorH+.16,dz],.06,.06,6),0xd8d0be)
 }
 // Distinct SPLIT DUTCH STABLE-DOOR on west entry (crisp cream architrave + two separate bottle-green leaves!):
 {
  addBox(trimParts,.10,doorH+.16,.14,-hw-.02,plinthH+doorH/2+.04,doorZ-doorW/2-.06,0xdcd4c2)
  addBox(trimParts,.10,doorH+.16,.14,-hw-.02,plinthH+doorH/2+.04,doorZ+doorW/2+.06,0xdcd4c2)
  addBox(trimParts,.12,.14,doorW+.28,-hw-.02,plinthH+doorH+.06,doorZ,0xdcd4c2)
  const lh=doorH*.47,uh=doorH*.49
  // Lower half-leaf painted bottle-green swung outward along the south cheek (visible from yard, doorway clear!)
  addBox(paintParts,.08,lh,doorW-.10,-hw-.22,plinthH+lh/2,doorZ+doorW/2+.22,0x2f5440,2.78)
  addBox(trimParts,.10,.08,doorW-.12,-hw-.22,plinthH+lh-.04,doorZ+doorW/2+.22,0xd8d0be,2.78)
  addBox(ironParts,.10,.055,.52,-hw-.20,plinthH+lh*.70,doorZ+doorW/2+.16,0x26282c,2.78)
  addBox(ironParts,.10,.055,.52,-hw-.20,plinthH+lh*.26,doorZ+doorW/2+.16,0x26282c,2.78)
  // Upper glazed Dutch half-leaf swung wide inward at a contrasting angle!
  addBox(paintParts,.08,uh,doorW-.10,-hw+.68,plinthH+lh+uh/2+.02,doorZ-.44,0x2f5440,1.22)
  addBox(glowParts,.10,uh-.30,doorW-.38,-hw+.68,plinthH+lh+uh/2+.02,doorZ-.44,0x354b5c,1.22)
  addBox(trimParts,.11,.045,doorW-.34,-hw+.68,plinthH+lh+uh/2+.02,doorZ-.44,0xd8d0be,1.22)
  addBox(trimParts,.11,uh-.28,.045,-hw+.68,plinthH+lh+uh/2+.02,doorZ-.44,0xd8d0be,1.22)
 }

 // North wall (-Z) flanking the 3.2 m canted bay opening
 const bayBaseHalf=1.60,nFlank=hw-bayBaseHalf
 addBox(clapParts,nFlank,wallH,.30,-hw+nFlank/2,plinthH+wallH/2,-hd+.15,0xf4eae6,0,0,0,2.2)
 addBox(clapParts,nFlank,wallH,.30,hw-nFlank/2,plinthH+wallH/2,-hd+.15,0xf4eae6,0,0,0,2.2)

 // PROJECTING 3-SIDED CANTED TURNPIKE BAY WINDOW facing Highway 64 (-Z)!
 // Base corners: (-1.60, -hd) to (+1.60, -hd); front flat face: (-0.75, -hd-0.96) to (+0.75, -hd-0.96)
 const bayDepth=.96,bayFrontHalf=.75,bayH=wallH-.18
 const cheekDx=bayBaseHalf-bayFrontHalf,cheekDz=bayDepth
 const cheekLen=hypot(cheekDx,cheekDz),cheekAng=atan2(cheekDz,cheekDx)
 // Front flat bay wall + Z-FIGHT-FREE deep-framed slate-glazed ticket window with diamond-leaded transom & pediment drip-cap!
 addBox(clapParts,bayFrontHalf*2+.10,bayH,.22,0,plinthH+bayH/2,-hd-bayDepth,0xf6ece8,0,0,0,2.0)
 addBox(trimParts,1.16,.11,.14,0,plinthH+2.26,-hd-bayDepth-.14,0xdcd4c2)
 addBox(trimParts,1.16,.11,.14,0,plinthH+1.06,-hd-bayDepth-.14,0xdcd4c2)
 addBox(trimParts,.11,1.16,.14,-.52,plinthH+1.66,-hd-bayDepth-.14,0xdcd4c2)
 addBox(trimParts,.11,1.16,.14,.52,plinthH+1.66,-hd-bayDepth-.14,0xdcd4c2)
 addPart(trimParts,beamGeo([-.68,plinthH+2.32,-hd-bayDepth-.20],[0,plinthH+2.56,-hd-bayDepth-.20],.08,.07,5),0xdcd4c2)
 addPart(trimParts,beamGeo([.68,plinthH+2.32,-hd-bayDepth-.20],[0,plinthH+2.56,-hd-bayDepth-.20],.08,.07,5),0xdcd4c2)
 addBox(glowParts,.93,1.12,.04,0,plinthH+1.66,-hd-bayDepth-.15,0x354b5c)
 addBox(trimParts,.95,.055,.04,0,plinthH+1.90,-hd-bayDepth-.19,0xdcd4c2)
 addBox(trimParts,.04,.78,.04,0,plinthH+1.50,-hd-bayDepth-.19,0xdcd4c2)
 addPart(trimParts,beamGeo([-.45,plinthH+1.92,-hd-bayDepth-.195],[0,plinthH+2.20,-hd-bayDepth-.195],.018,.018,4),0xdcd4c2)
 addPart(trimParts,beamGeo([0,plinthH+1.92,-hd-bayDepth-.195],[-.45,plinthH+2.20,-hd-bayDepth-.195],.018,.018,4),0xdcd4c2)
 addPart(trimParts,beamGeo([0,plinthH+1.92,-hd-bayDepth-.195],[.45,plinthH+2.20,-hd-bayDepth-.195],.018,.018,4),0xdcd4c2)
 addPart(trimParts,beamGeo([.45,plinthH+1.92,-hd-bayDepth-.195],[0,plinthH+2.20,-hd-bayDepth-.195],.018,.018,4),0xdcd4c2)
 addBox(trimParts,1.26,.09,.36,0,plinthH+1.00,-hd-bayDepth-.28,0x7d644c)
 addBox(paintParts,1.28,.44,.07,0,plinthH+.58,-hd-bayDepth-.14,0x2f5440)
 addBox(trimParts,1.34,.06,.09,0,plinthH+.80,-hd-bayDepth-.15,0xd8d0be)
 addBox(trimParts,1.34,.06,.09,0,plinthH+.36,-hd-bayDepth-.15,0xd8d0be)
 for(let k=0;k<8;k++){
  const a0=k/8*PI*2,a1=(k+1)/8*PI*2
  addPart(brassParts,beamGeo([cos(a0)*.14,plinthH+.58+sin(a0)*.14,-hd-bayDepth-.19],[cos(a1)*.14,plinthH+.58+sin(a1)*.14,-hd-bayDepth-.19],.018,.018,5),0xdcb04c)
 }
 addCyl(brassParts,.13,.05,.20,-bayFrontHalf-.06,plinthH+2.10,-hd-bayDepth-.14,0xd8ae48,10)
 addBox(ironParts,.05,.05,.24,-bayFrontHalf-.06,plinthH+2.24,-hd-bayDepth-.06,0x2a2c30)

 for(const side of [-1,1]){
  const cx=side*(bayFrontHalf+cheekDx/2),cz=-hd-bayDepth/2
  const ry=-side*cheekAng
  const nx=side*sin(cheekAng),nz=-cos(cheekAng)
  const tx=cos(cheekAng),tz=side*sin(cheekAng)
  addBox(clapParts,cheekLen+.08,bayH,.22,cx,plinthH+bayH/2,cz,0xf0e4e0,ry,0,0,2.0)
  addBox(trimParts,.14,bayH+.06,.14,side*bayFrontHalf,plinthH+bayH/2,-hd-bayDepth,0xd8d0be)
  addBox(trimParts,.84,.10,.14,cx+nx*.14,plinthH+2.24,cz+nz*.14,0xdcd4c2,ry)
  addBox(trimParts,.84,.10,.14,cx+nx*.14,plinthH+1.08,cz+nz*.14,0xdcd4c2,ry)
  addBox(trimParts,.10,1.12,.14,cx+nx*.14-tx*.37,plinthH+1.66,cz+nz*.14-tz*.37,0xdcd4c2,ry)
  addBox(trimParts,.10,1.12,.14,cx+nx*.14+tx*.37,plinthH+1.66,cz+nz*.14+tz*.37,0xdcd4c2,ry)
  addBox(glowParts,.64,1.08,.04,cx+nx*.15,plinthH+1.66,cz+nz*.15,0x354b5c,ry)
  addBox(trimParts,.66,.05,.04,cx+nx*.185,plinthH+1.90,cz+nz*.185,0xdcd4c2,ry)
  addBox(trimParts,.04,.78,.04,cx+nx*.185,plinthH+1.50,cz+nz*.185,0xdcd4c2,ry)
 }
 {
  const oh=.18,byTop=plinthH+bayH-.06,peak=[0,plinthH+wallH-.02,-hd+.02]
  const pW=[-bayBaseHalf-oh,byTop,-hd+.02],pNW=[-bayFrontHalf-oh*.60,byTop,-hd-bayDepth-oh]
  const pNE=[bayFrontHalf+oh*.60,byTop,-hd-bayDepth-oh],pE=[bayBaseHalf+oh,byTop,-hd+.02]
  addTri(roofParts,pNE,pNW,peak,0x9ea4aa)
  addTri(roofParts,pNW,pW,peak,0x92989e)
  addTri(roofParts,pE,pNE,peak,0x92989e)
  addBox(roofParts,3.06,.08,1.18,0,byTop-.02,-hd-.54,0x484c52)
 }

 for(const sx of [-hw+.06,hw-.06]){
  for(const sz of [-hd+.06,hd-.06]){
   addBox(trimParts,.16,wallH+.04,.16,sx,plinthH+wallH/2,sz,0xd8d0be)
  }
 }
 // West-north yard window with BOTTLE-GREEN LOUVERED SHUTTERS visible right in the yard view!
 {
  const wz=-1.35
  addBox(trimParts,.14,.10,.78,-hw-.02,plinthH+2.20,wz,0xdcd4c2)
  addBox(trimParts,.14,.10,.78,-hw-.02,plinthH+1.12,wz,0xdcd4c2)
  addBox(trimParts,.14,1.04,.10,-hw-.02,plinthH+1.66,wz-.34,0xdcd4c2)
  addBox(trimParts,.14,1.04,.10,-hw-.02,plinthH+1.66,wz+.34,0xdcd4c2)
  addBox(glowParts,.04,1.00,.58,-hw-.04,plinthH+1.66,wz,0x354b5c)
  addBox(trimParts,.04,1.00,.04,-hw-.07,plinthH+1.66,wz,0xdcd4c2)
  addBox(trimParts,.04,.04,.58,-hw-.07,plinthH+1.86,wz,0xdcd4c2)
  for(const dz of [-.56,.56]){
   addBox(paintParts,.07,1.12,.34,-hw-.04,plinthH+1.66,wz+dz,0x2f5440)
   for(let lv=0;lv<5;lv++)addBox(trimParts,.09,.03,.26,-hw-.06,plinthH+1.26+lv*.19,wz+dz,0x223d2e)
   addBox(ironParts,.10,.045,.16,-hw-.06,plinthH+2.02,wz+dz-Math.sign(dz)*.10,0x26282c)
   addBox(ironParts,.10,.045,.16,-hw-.06,plinthH+1.30,wz+dz-Math.sign(dz)*.10,0x26282c)
  }
 }
 // East & South tall recessed slate-glazed windows flanked by BOTTLE-GREEN LOUVERED SHUTTERS on iron strap-hinges!
 {
  addBox(trimParts,.14,.10,.92,hw+.02,plinthH+2.24,0,0xdcd4c2)
  addBox(trimParts,.14,.10,.92,hw+.02,plinthH+1.08,0,0xdcd4c2)
  addBox(trimParts,.14,1.10,.10,hw+.02,plinthH+1.66,-.41,0xdcd4c2)
  addBox(trimParts,.14,1.10,.10,hw+.02,plinthH+1.66,.41,0xdcd4c2)
  addBox(glowParts,.04,1.06,.72,hw+.04,plinthH+1.66,0,0x354b5c)
  addBox(trimParts,.04,1.06,.045,hw+.07,plinthH+1.66,0,0xdcd4c2)
  addBox(trimParts,.04,.045,.72,hw+.07,plinthH+1.88,0,0xdcd4c2)
  for(const sz of [-.66,.66]){
   addBox(paintParts,.07,1.18,.40,hw+.06,plinthH+1.66,sz,0x2f5440)
   for(let lv=0;lv<6;lv++)addBox(trimParts,.09,.03,.32,hw+.08,plinthH+1.22+lv*.17,sz,0x223d2e)
   addBox(ironParts,.10,.05,.18,hw+.08,plinthH+2.06,sz-Math.sign(sz)*.14,0x26282c)
   addBox(ironParts,.10,.05,.18,hw+.08,plinthH+1.26,sz-Math.sign(sz)*.14,0x26282c)
  }
  addBox(trimParts,.92,.10,.14,0,plinthH+2.24,hd+.02,0xdcd4c2)
  addBox(trimParts,.92,.10,.14,0,plinthH+1.08,hd+.02,0xdcd4c2)
  addBox(trimParts,.10,1.10,.14,-.41,plinthH+1.66,hd+.02,0xdcd4c2)
  addBox(trimParts,.10,1.10,.14,.41,plinthH+1.66,hd+.02,0xdcd4c2)
  addBox(glowParts,.72,1.06,.04,0,plinthH+1.66,hd+.04,0x354b5c)
  addBox(trimParts,.045,1.06,.04,0,plinthH+1.66,hd+.07,0xdcd4c2)
  addBox(trimParts,.72,.045,.04,0,plinthH+1.88,hd+.07,0xdcd4c2)
  for(const sx of [-.66,.66]){
   addBox(paintParts,.40,1.18,.07,sx,plinthH+1.66,hd+.06,0x2f5440)
   for(let lv=0;lv<6;lv++)addBox(trimParts,.32,.03,.09,sx,plinthH+1.22+lv*.17,hd+.08,0x223d2e)
  }
 }

 addHippedRoof(roofParts,ironParts,W,D,roofH,plinthH+wallH,0xbcc2c8,.46)
 addBox(brickParts,.92,2.15,.92,0,plinthH+wallH+roofH+.45,.15,0xd4c8be,0,0,0,1.8)
 addBox(stoneParts,1.12,.18,1.12,0,plinthH+wallH+roofH+1.52,.15,0xb9aca1,0,0,0,1.6)
 addCyl(ironParts,.18,.22,.48,0,plinthH+wallH+roofH+1.82,.15,0x26282c,10)

 addBox(trimParts,2.0,.84,.72,0,plinthH+.42,-hd+.45,0x7d654b)
 addCyl(brassParts,.12,.08,.18,-.35,plinthH+.93,-hd+.35,0xd2a84e,8)
 addBox(trimParts,.72,.62,.54,1.65,plinthH+.31,.65,0x8b745a)
 addBox(ironParts,.76,.78,.68,0,plinthH+.39,.15,0x282a2e)
 addCyl(ironParts,.11,.11,3.2,0,plinthH+2.35,.15,0x26282c,8)

 const glowMat=new T.MeshStandardMaterial({
  color:0x364c5c,emissive:0xffa838,emissiveIntensity:.02,roughness:.12,metalness:.26,vertexColors:true
 })
 const clapMesh=new T.Mesh(mergeParts(clapParts),sharedOxbloodClapboardMat())
 const stoneMesh=new T.Mesh(mergeParts(stoneParts),stoneMat)
 const brickMesh=new T.Mesh(mergeParts(brickParts),sharedSmithyBrickMat())
 const trimMesh=new T.Mesh(mergeParts(trimParts),sharedDarkOakMat())
 const roofMesh=new T.Mesh(mergeParts(roofParts),sharedSlateShingleMat())
 const ironMesh=new T.Mesh(mergeParts(ironParts),sharedIronMat())
 const brassMat=new T.MeshStandardMaterial({color:0xffffff,roughness:.32,metalness:.84,vertexColors:true})
 const brassMesh=new T.Mesh(mergeParts(brassParts),brassMat)
 const paintMesh=new T.Mesh(mergeParts(paintParts),sharedPaintedWoodMat())
 const glowMesh=new T.Mesh(mergeParts(glowParts),glowMat)
 for(const m of [clapMesh,stoneMesh,brickMesh,trimMesh,roofMesh,paintMesh])m.castShadow=m.receiveShadow=true
 g.add(clapMesh,stoneMesh,brickMesh,trimMesh,roofMesh,ironMesh,brassMesh,paintMesh,glowMesh)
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
  glowMat.emissiveIntensity=.02+night*1.26
  for(const p of pipePuffs){
   const u=(wTime*.11+p.phase)%1
   p.sp.position.set(u*1.4,plinthH+wallH+roofH+2.10+u*3.2,.15+u*.6)
   const sc=.55+u*1.45
   p.sp.scale.set(sc,sc,1)
   p.sm.opacity=sin(u*PI)*.24*(1-night*.22)
  }
 })

 onKitClose(kit,()=>{
  clapMesh.geometry.dispose();stoneMesh.geometry.dispose();brickMesh.geometry.dispose()
  trimMesh.geometry.dispose();roofMesh.geometry.dispose();ironMesh.geometry.dispose()
  brassMesh.geometry.dispose();brassMat.dispose();glowMesh.geometry.dispose();glowMat.dispose()
  paintMesh.geometry.dispose();smokeTex.dispose()
  for(const p of pipePuffs)p.sm.dispose()
 })
}

// ── Custom Building 3: Remise des Traîneaux (Asymmetric Catslide Cutter Shed) ─
// Tall open front (+Z), sweeping low catslide back slope (-Z), bare timber posts,
// Royal Mail sleigh-cutter on oak blocks, & stacked pineLogs.js replacement poles!
function drawScollardCutterShed(kit,bldg,y){
 bldg._yard=null
 const W=7.6,D=5.8,hw=W/2,hd=D/2,frontH=3.35,backH=1.85,plinthH=.16
 const g=new T.Group()
 g.position.set(bldg.x,y,bldg.z)
 g.rotation.y=bldg.a||0
 const woodParts=[],pineBarkParts=[],pineEndParts=[],roofParts=[],ironParts=[],paintParts=[]
 const pineMats=whitePineLogMaterials()

 // Weathered plank floor slab
 addBox(woodParts,W,plinthH,D,0,plinthH/2,0,0x9e8f7e)
 // Low rear wall (-Z) & sloped side walls matching asymmetric catslide monopitch!
 addBox(woodParts,W,backH,.26,0,plinthH+backH/2,-hd+.13,0xb0a08c)
 const midH=(frontH+backH)/2
 for(const sx of [-hw+.13,hw-.13]){
  addBox(woodParts,.26,backH,D,sx,plinthH+backH/2,0,0xa89986)
  // Upper sloped side-wall wedge from backH (-hd) up to frontH (+hd)
  const out=sx>0?1:-1
  const wA=[sx+out*.13,plinthH+backH,-hd],wB=[sx+out*.13,plinthH+backH,hd],wC=[sx+out*.13,plinthH+frontH,hd]
  if(out>0){
   addTri(woodParts,wB,wA,wC,0xa49582)
   addTri(woodParts,wA,wB,wC,0x8e8070)
  }else{
   addTri(woodParts,wA,wB,wC,0xa49582)
   addTri(woodParts,wB,wA,wC,0x8e8070)
  }
 }
 // Tall bare cedar front posts & diagonal braces framing open front (+Z)
 for(const px of [-hw+.22,0.95,hw-.22]){
  addBox(woodParts,.22,frontH,.22,px,plinthH+frontH/2,hd-.18,0x8c7b68)
 }
 addBox(woodParts,W,.24,.24,0,plinthH+frontH-.08,hd-.18,0x887864)
 addPart(woodParts,beamGeo([-hw+.24,plinthH+frontH-.95,hd-.18],[-hw+1.15,plinthH+frontH-.12,hd-.18],.08,.08,6),0x8c7b68)
 addPart(woodParts,beamGeo([hw-.24,plinthH+frontH-.95,hd-.18],[hw-1.15,plinthH+frontH-.12,hd-.18],.08,.08,6),0x8c7b68)

 // Long sweeping single-slope catslide roof from frontH (+hd) down to backH (-hd)!
 const roofRun=D+1.10,roofDrop=frontH-backH,roofLen=hypot(roofRun,roofDrop),roofPitch=atan2(roofDrop,roofRun)
 addBox(roofParts,W+.90,.14,roofLen,0,plinthH+midH+.08,0,0x6e6a64,0,-roofPitch,0,2.2)

 // Hero Inside Prop: Royal Mail Winter Sleigh-Cutter rolled right forward in the open bay!
 const cx=-.95,cz=.95
 addBox(woodParts,1.85,.34,.28,cx,plinthH+.17,cz-.72,0x5e4d3e)
 addBox(woodParts,1.85,.34,.28,cx,plinthH+.17,cz+.78,0x5e4d3e)
 for(const sx of [-.68,.68]){
  addBox(woodParts,.09,.10,2.55,cx+sx,plinthH+.42,cz,0x8a7256)
  addBox(ironParts,.10,.035,2.60,cx+sx,plinthH+.36,cz,0x5c626a)
  addPart(woodParts,beamGeo([cx+sx,plinthH+.42,cz+1.26],[cx+sx,plinthH+.92,cz+1.72],.048,.042,6),0x8a7256)
  addPart(ironParts,beamGeo([cx+sx,plinthH+.37,cz+1.28],[cx+sx,plinthH+.89,cz+1.76],.03,.025,6),0x626870)
  for(const kz of [-.85,.05,.88]){
   addBox(ironParts,.05,.46,.05,cx+sx,plinthH+.66,cz+kz,0x2e3034)
  }
 }
 addBox(paintParts,1.38,.12,2.15,cx,plinthH+.92,cz-.05,0x3c6c52)
 addBox(paintParts,1.42,.66,.12,cx,plinthH+1.28,cz-1.08,0x3c6c52)
 addBox(paintParts,.10,.56,2.12,cx-.66,plinthH+1.22,cz-.05,0x3c6c52)
 addBox(paintParts,.10,.56,2.12,cx+.66,plinthH+1.22,cz-.05,0x3c6c52)
 addBox(paintParts,1.46,.08,2.18,cx,plinthH+1.52,cz-.05,0xebe2c8)
 addBox(paintParts,1.34,.54,.10,cx,plinthH+1.26,cz+1.06,0x3a2e26,0,-.22)
 addBox(paintParts,1.22,.28,.56,cx,plinthH+1.14,cz-.62,0x4e3226)
 for(const sx of [-.52,.52]){
  addPart(woodParts,beamGeo([cx+sx,plinthH+.88,cz+1.12],[cx+sx*.82,plinthH+.94,cz+2.65],.038,.032,6),0x887056)
 }

 // Stacked seasoned white-pine / cedar corduroy replacement logs (shared pineLogs.js!)
 for(let row=0;row<3;row++){
  for(let k=0;k<4-row;k++){
   const px=1.82+k*.36+row*.18,py=plinthH+.18+row*.31
   addPineLog(pineBarkParts,pineEndParts,{
    len:3.6,r0:.16,r1:.15,x:px,y:py,z:-.20,rx:PI/2,seg:10,
    barkTint:k%2?0xdad4ca:0xccc6bc,endTint:0xf2eadc,seed:740+row*9+k
   })
  }
 }

 const woodMesh=new T.Mesh(mergeParts(woodParts),sharedDarkOakMat())
 const barkMesh=new T.Mesh(mergeParts(pineBarkParts),pineMats.bark)
 const endMesh=new T.Mesh(mergeParts(pineEndParts),pineMats.end)
 const roofMesh=new T.Mesh(mergeParts(roofParts),sharedSootRoofMat())
 const ironMesh=new T.Mesh(mergeParts(ironParts),sharedIronMat())
 const paintMesh=new T.Mesh(mergeParts(paintParts),sharedPaintedWoodMat())
 for(const m of [woodMesh,barkMesh,endMesh,roofMesh,paintMesh])m.castShadow=m.receiveShadow=true
 g.add(woodMesh,barkMesh,endMesh,roofMesh,ironMesh,paintMesh)
 kit.root.add(g)

 onKitClose(kit,()=>{
  woodMesh.geometry.dispose();barkMesh.geometry.dispose();endMesh.geometry.dispose()
  roofMesh.geometry.dispose();ironMesh.geometry.dispose();paintMesh.geometry.dispose()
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
  {id:'sc-smith-1',role:'citizen',x:-5.4,z:-5.2,a:-.55,clip:'hammer',prop:'hammer',mode:'day'},
  {id:'sc-smith-2',role:'citizen',x:-9.8,z:-5.6,a:.65,clip:'idle',prop:'bucket',mode:'day'},
  {id:'sc-barrow-1',role:'citizen',path:[[-5.5,-5.2],[-1.5,-2.5],[2.4,4.2],[-1.5,-2.5]],speed:.82,clip:'barrow',prop:'wheelbarrow',mode:'day'},
  {id:'sc-spade-1',role:'citizen',x:-11.2,z:-3.2,a:1.1,clip:'dig',prop:'spade',mode:'day'},
  {id:'sc-axe-1',role:'citizen',x:-6.8,z:-11.2,a:-.42,clip:'chop',prop:'axe',mode:'day'},
  {id:'sc-log-1',role:'citizen',path:[[5.8,8.5],[2.2,1.5],[-4.8,-9.2],[2.2,1.5]],speed:.76,clip:'shoulder',prop:'log',mode:'all'},
  {id:'sc-axe-2',role:'citizen',x:5.6,z:-10.8,a:2.4,clip:'chop',prop:'axe',mode:'day'},
  {id:'sc-toll-1',role:'citizen',x:2.6,z:-9.6,a:-1.1,clip:'idle',prop:'books',mode:'day'},
  {id:'sc-crate-1',role:'citizen',path:[[4.8,-6.2],[-1.4,-8.4],[-6.8,-6.4],[-1.4,-8.4]],speed:.74,clip:'crate',prop:'crate',mode:'day'},
  {id:'sc-trav-1',role:'goodwife',path:[[8.2,-11.2],[3.5,-7.2],[5.2,-3.8],[3.5,-7.2]],speed:.88,clip:'walk',prop:'handbasket',mode:'day'},
  {id:'sc-trav-2',role:'goodwife',x:3.2,z:-4.8,a:.95,clip:'idle',prop:'handbasket',mode:'all'},
  {id:'sc-pail-1',role:'goodwife',path:[[-9.6,-5.8],[-3.2,-4.4],[1.8,-5.2],[-3.2,-4.4]],speed:.78,clip:'pail',prop:'bucket',mode:'day'},
  {id:'sc-shed-1',role:'citizen',x:5.8,z:10.6,a:1.25,clip:'hammer',prop:'hammer',mode:'day'},
  {id:'sc-shed-2',role:'citizen',x:4.4,z:8.2,a:-1.85,clip:'idle',prop:'books',mode:'day'},
  {id:'sc-yard-1',role:'citizen',x:-1.8,z:3.6,a:-.65,clip:'idle',prop:'barrel',mode:'day'},
  {id:'sc-yard-2',role:'citizen',x:-11.8,z:2.4,a:1.35,clip:'idle',prop:'bucket',mode:'all'},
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

// ── Hero Custom Prop: Counterweight Toll-Gate, Split-Pine/Cedar Corduroy Roadway,
//    Armel's Mud-Trapped North Bypass Ditch, Outdoor Shoeing Trestle & Tariff Post ─
function drawScollardTollGate(kit){
 const ground=kit.ground
 const host=new T.Group()
 host.name='Scollard Corduroy Toll-Gate & Yard'
 kit.root.add(host)
 const disposables=[]

 buildScollardYard(host,ground,disposables)

 const pineBarkParts=[],pineEndParts=[],woodParts=[],stoneParts=[],ironParts=[],paintParts=[],brassParts=[]
 const pineMats=whitePineLogMaterials()
 const stoneMat=graniteMasonry({vertexColors:true})
 const rng=makeRng(8971)

 // 2. Split-Cedar / White-Pine Corduroy Roadway (54 weathered half-sunk logs
 //    laid across Highway 64 using shared pineLogs.js - ringed ends visible at shoulders!)
 const roadZ=-15.5
 for(let i=0;i<54;i++){
  const lx=-12.8+i*.48+(rng()-.5)*.04
  const rLog=.14+rng()*.026
  const len=5.15+(rng()-.5)*.26
  const gy=ground(lx,roadZ)
  const barkTint=[0xd2ccc2,0xc6c0b6,0xbcb6ac,0xcec8be,0xc0bab0][i%5]
  addPineLog(pineBarkParts,pineEndParts,{
   len,r0:rLog,r1:rLog*1.03,x:lx,y:gy-rLog*.72+.04,z:roadZ+(rng()-.5)*.07,
   rx:PI/2,seg:8,barkTint,endTint:0xe6dcc8,seed:610+i
  })
 }
 // Longitudinal curb stringers locking the corduroy edges tight
 for(const cz of [roadZ-2.66,roadZ+2.66]){
  for(let k=0;k<3;k++){
   const sx=-8.8+k*8.8
   addPineLog(pineBarkParts,pineEndParts,{
    len:8.9,r0:.15,r1:.16,x:sx,y:ground(sx,cz)+.06,z:cz,
    rz:PI/2,seg:8,barkTint:0xbcb6ac,endTint:0xdcd2be,seed:680+k
   })
  }
 }

 // 3. Heavy Timber Counterweight Toll-Gate flanking Highway 64 at x = -2.0!
 const gx=-2.0,gzS=-11.9,gzN=-19.1
 const gyS=ground(gx,gzS),gyN=ground(gx,gzN)
 // South fulcrum timber posts seated in rugged graniteMasonry collar (zero concrete!)
 addBox(stoneParts,.96,.38,.86,gx,gyS+.14,gzS,0xb9aca1,0,0,0,1.8)
 addBox(woodParts,.32,2.45,.32,gx-.22,gyS+1.26,gzS,0x4e4236)
 addBox(woodParts,.32,2.45,.32,gx+.22,gyS+1.26,gzS,0x4e4236)
 addBox(woodParts,.84,.18,.38,gx,gyS+2.48,gzS,0x42382e)
 addBox(ironParts,.84,.10,.36,gx,gyS+1.52,gzS,0x2c2e32)
 addCyl(ironParts,.04,.04,.88,gx,gyS+1.52,gzS,0x34383e,8,0,0,PI/2)
 // Animated fulcrum brass bell that jangles whenever the counterweight slams or jams!
 const bellPivot=new T.Group()
 bellPivot.position.set(gx+.44,gyS+2.28,gzS+.06)
 host.add(bellPivot)
 {
  const bParts=[]
  addCyl(bParts,.14,.05,.22,0,-.12,0,0xdcb04c,10)
  addCyl(bParts,.03,.03,.08,0,-.24,0,0x403628,6)
  const bMat=new T.MeshStandardMaterial({color:0xffffff,roughness:.30,metalness:.86,vertexColors:true})
  const bMesh=new T.Mesh(mergeParts(bParts),bMat)
  bellPivot.add(bMesh)
  disposables.push(bMesh.geometry,bMat)
 }
 // North latch catch-post planted bare into earth (zero white concrete block!)
 addBox(woodParts,.28,2.15,.28,gx,gyN+.98,gzN,0x4a3e32)
 addBox(ironParts,.34,.14,.14,gx,gyN+1.52,gzN+.12,0x2c2e32)

 // 3b. Armel's Mud-Trapped North Bypass Ditch (x = -2.0, z = -20.8)!
 //     Sunken angled corduroy logs, alder trip-wire + brass cowbell, and a MUD-CAKED
 //     LEATHER BOOT STUCK UPRIGHT IN THE BLACK MUCK (zero text boards, visual joke!)
 {
  const dx=-2.0,dz=-20.8,dy=ground(dx,dz)
  addPineLog(pineBarkParts,pineEndParts,{
   len:2.4,r0:.13,r1:.12,x:dx-.55,y:dy+.04,z:dz-.25,rx:PI/2,ry:.35,rz:.12,
   barkTint:0x9e988e,endTint:0xc8bfa8,seed:701
  })
  addPineLog(pineBarkParts,pineEndParts,{
   len:2.0,r0:.12,r1:.11,x:dx+.65,y:dy+.02,z:dz+.30,rx:PI/2,ry:-.42,rz:-.10,
   barkTint:0x969086,endTint:0xc4bba4,seed:702
  })
  const sx=dx+.25,sz=dz-1.25,sy=ground(sx,sz)
  addBox(woodParts,.11,1.46,.11,sx,sy+.68,sz,0x4e4234,.14,.06,-.08)
  addPart(ironParts,beamGeo([gx,gyN+1.10,gzN],[sx,sy+1.10,sz],.016,.016,5),0x303236)
  addBox(brassParts,.18,.26,.13,sx-.06,sy+1.06,sz+.06,0xdcb04c,.2)
  // Visual punchline: one mud-caked lace-up leather boot stuck upright in the black clay!
  const bx=dx+.10,bz=dz-.12,by=ground(bx,bz)
  addCyl(paintParts,.085,.072,.38,bx,by+.18,bz,0x4a3122,8,.22,.16,-.18)
  addBox(paintParts,.15,.11,.26,bx+.06,by+.06,bz+.08,0x3c271b,.22,.10)
  addCyl(paintParts,.16,.20,.06,bx+.02,by+.03,bz+.02,0x2a241e,10)
 }

 // Animated Counterweight Toll-Bar Pivot Group + LIVE CONTINUOUS PHYSICAL COMEDY PROPS!
 const barPivot=new T.Group()
 barPivot.position.set(gx,gyS+1.52,gzS)
 host.add(barPivot)
 const barParts=[],barIron=[],barStone=[]
 const segs=9
 for(let i=0;i<segs;i++){
  const z0=-.20-i*.80
  const col=i%2===0?0xd8d0be:0x86352c
  const thick=.13-i*.006
  addBox(barParts,thick,thick,.81,0,0,z0-.40,col)
 }
 addBox(barParts,.18,.18,1.95,0,0,.95,0x524438)
 addBox(barParts,.72,.62,.88,0,-.10,1.62,0x4e4034)
 addBox(barIron,.76,.06,.92,0,.16,1.62,0x2c2e32)
 addBox(barIron,.76,.06,.92,0,-.34,1.62,0x2c2e32)
 for(const [sx,sz,sr] of [[-.16,1.46,.18],[.15,1.52,.17],[-.06,1.76,.19],[.18,1.78,.15]]){
  addBox(barStone,sr*1.4,sr*1.1,sr*1.3,sx,.26,sz,0xb9aca1,sx*3,.2,.1,1.4)
 }
 const barMesh=new T.Mesh(mergeParts(barParts),sharedPaintedWoodMat())
 const barIronMesh=new T.Mesh(mergeParts(barIron),sharedIronMat())
 const barStoneMesh=new T.Mesh(mergeParts(barStone),stoneMat)
 barMesh.castShadow=barMesh.receiveShadow=true
 barPivot.add(barMesh,barIronMesh,barStoneMesh)
 disposables.push(barMesh.geometry,barIronMesh.geometry,barStoneMesh.geometry)

 // Swinging brass signal lantern on its own pivot at the middle of the striped bar!
 const lanternPivot=new T.Group()
 lanternPivot.position.set(0,-.04,-3.65)
 barPivot.add(lanternPivot)
 {
  const lIron=[],lBrass=[]
  addBox(lIron,.03,.24,.03,0,-.12,0,0x2a2c30)
  addCyl(lIron,.13,.09,.25,0,-.30,0,0x34363c,8)
  addCyl(lBrass,.11,.11,.05,0,-.19,0,0xdcb04c,8)
  const lIM=new T.Mesh(mergeParts(lIron),sharedIronMat())
  const lBM=new T.Mesh(mergeParts(lBrass),new T.MeshStandardMaterial({color:0xffffff,roughness:.30,metalness:.84,vertexColors:true}))
  lanternPivot.add(lIM,lBM)
  disposables.push(lIM.geometry,lBM.geometry,lBM.material)
 }
 const barHalo=burning([
  ['halo',0,-.30,0,1.15,.85],
  ['wick',0,-.31,0,.10,.16]
 ])
 barHalo.visible=false
 lanternPivot.add(barHalo)

 // Live Comedy Prop 1: Armel's BRIGHT RED TIN GREASE-PAIL perched on the ballast box
 const pailGroup=new T.Group()
 pailGroup.position.set(gx+.05,gyS+1.98,gzS+1.62)
 host.add(pailGroup)
 {
  const pPaint=[],pIron=[]
  addCyl(pPaint,.17,.13,.30,0,0,0,0xb23228,10)
  addCyl(pIron,.175,.175,.03,0,.14,0,0x2a2c30,10)
  addCyl(pIron,.13,.13,.03,0,-.13,0,0x26282c,10)
  addPart(pIron,beamGeo([-.17,.14,0],[0,.34,0],.014,.014,4),0x30343a)
  addPart(pIron,beamGeo([.17,.14,0],[0,.34,0],.014,.014,4),0x30343a)
  const pMesh=new T.Mesh(mergeParts(pPaint),sharedPaintedWoodMat())
  const pIMesh=new T.Mesh(mergeParts(pIron),sharedIronMat())
  pMesh.castShadow=true
  pailGroup.add(pMesh,pIMesh)
  disposables.push(pMesh.geometry,pIMesh.geometry)
 }

 // Live Comedy Prop 2: Armel's SPARE LEATHER BOOT on the rear edge of the ballast box!
 const spareBootGroup=new T.Group()
 spareBootGroup.position.set(gx-.22,gyS+1.96,gzS+1.92)
 host.add(spareBootGroup)
 {
  const bPaint=[]
  addCyl(bPaint,.075,.065,.30,0,.04,0,0x583b28,8)
  addBox(bPaint,.13,.09,.22,0,-.09,.07,0x422c1e)
  const bm=new T.Mesh(mergeParts(bPaint),sharedPaintedWoodMat())
  spareBootGroup.add(bm)
  disposables.push(bm.geometry)
 }

 // Visitor Sabotage Rocks (1..3 chunky granite cobbles piled onto the box when visitor makes it worse!)
 const extraRocks=[]
 for(const [rx,ry,rz,rs] of [[0,.42,1.52,.22],[-.18,.52,1.72,.20],[.19,.54,1.66,.21]]){
  const rParts=[]
  addBox(rParts,rs*1.45,rs*1.15,rs*1.35,0,0,0,0xc6b9ae,rx*4,.3,.2,1.4)
  const rm=new T.Mesh(mergeParts(rParts),stoneMat)
  rm.position.set(rx,ry,rz)
  rm.visible=false
  rm.castShadow=true
  barPivot.add(rm)
  extraRocks.push(rm)
  disposables.push(rm.geometry)
 }

 const slamDustTex=makeSoftSmokeTex(188,176,158)
 const slamPuffs=[]
 for(let i=0;i<3;i++){
  const sm=new T.SpriteMaterial({map:slamDustTex,transparent:true,opacity:0,depthWrite:false})
  const sp=new T.Sprite(sm)
  host.add(sp)
  slamPuffs.push({sp,sm,off:i-1})
 }
 disposables.push(slamDustTex)

 // 4. Outdoor Iron-Tire Shoeing Trestle & Leaning Freight Wheels at (-4.2, -6.6)
 const tx=-4.2,tz=-6.6,ty=ground(tx,tz)
 addBox(woodParts,2.4,.14,.32,tx,ty+.78,tz,0x665442,.12)
 for(const sx of [-.85,.85]){
  addPart(woodParts,beamGeo([tx+sx-.18,ty,tz-.32],[tx+sx,ty+.76,tz],.06,.055,6),0x58483a)
  addPart(woodParts,beamGeo([tx+sx+.18,ty,tz+.32],[tx+sx,ty+.76,tz],.06,.055,6),0x58483a)
 }
 addBox(ironParts,2.05,.045,.065,tx,ty+.87,tz,0x484e56,.12)
 const wx=-2.3,wz=-5.8,wy=ground(wx,wz)
 addCyl(woodParts,.10,.11,1.35,wx,wy+.66,wz,0x544538,8)
 for(let wIdx=0;wIdx<2;wIdx++){
  const wox=wx+.18+wIdx*.24,woy=wy+.62,woz=wz-.06+wIdx*.16
  const tilt=.22-wIdx*.08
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

 // 5. ICONIC ROADSIDE ARRIVAL EMBLEM at (9.2, -12.0), ZERO TEXT BOARDS!
 const nx=11.4,nz=-12.0,ny=ground(nx,nz)
 addBox(woodParts,.22,3.45,.22,nx+1.05,ny+1.66,nz,0x4a3e32)
 addBox(woodParts,2.15,.20,.22,nx+.08,ny+3.28,nz,0x44382c)
 addPart(woodParts,beamGeo([nx+.96,ny+2.28,nz],[nx+.04,ny+3.22,nz],.09,.09,6),0x4e4234)
 addBox(ironParts,.26,.12,.26,nx+1.05,ny+3.28,nz,0x282a2e)
 addBox(paintParts,.44,.58,.36,nx+1.36,ny+1.42,nz,0x8c2e26)
 addBox(ironParts,.48,.07,.40,nx+1.36,ny+1.73,nz,0x2e3034)
 addBox(brassParts,.24,.05,.04,nx+1.36,ny+1.54,nz-.18,0xdcb04c)
 const wheelEmblemPivot=new T.Group()
 wheelEmblemPivot.position.set(nx-.22,ny+3.18,nz)
 host.add(wheelEmblemPivot)
 {
  const wWood=[],wIron=[],wBrass=[]
  addBox(wIron,.03,.38,.03,-.18,-.20,0,0x2a2c30)
  addBox(wIron,.03,.38,.03,.18,-.20,0,0x2a2c30)
  const wy0=-1.04,wr=.66
  for(let k=0;k<12;k++){
   const a0=(k/12)*PI*2,a1=((k+1)/12)*PI*2
   const p0=[cos(a0)*wr,wy0+sin(a0)*wr,0]
   const p1=[cos(a1)*wr,wy0+sin(a1)*wr,0]
   addPart(wIron,beamGeo(p0,p1,.045,.045,5),0x2d3138)
   addPart(wWood,beamGeo([cos(a0)*(wr-.06),wy0+sin(a0)*(wr-.06),0],[cos(a1)*(wr-.06),wy0+sin(a1)*(wr-.06),0],.038,.038,5),0x7c654c)
   addPart(wWood,beamGeo([0,wy0,0],p0,.028,.024,5),0x887056)
  }
  addCyl(wWood,.11,.11,.22,0,wy0,0,0x5a4838,10,PI/2)
  addCyl(wBrass,.06,.06,.24,0,wy0,0,0xdcb04c,8,PI/2)
  const hy0=wy0-.88
  addBox(wIron,.025,.24,.025,0,wy0-.68,0,0x2a2c30)
  for(let k=0;k<10;k++){
   const a0=(k/10)*PI*2,a1=((k+1)/10)*PI*2
   addPart(wBrass,beamGeo([cos(a0)*.18,hy0+sin(a0)*.18,0],[cos(a1)*.18,hy0+sin(a1)*.18,0],.024,.024,5),0xdcb04c)
  }
  addCyl(wBrass,.12,.03,.28,.22,hy0-.06,0,0xe2b856,10,0,0,-PI/2-.22)
  const wwM=new T.Mesh(mergeParts(wWood),sharedDarkOakMat())
  const wiM=new T.Mesh(mergeParts(wIron),sharedIronMat())
  const wbMat=new T.MeshStandardMaterial({color:0xffffff,roughness:.28,metalness:.88,vertexColors:true})
  const wbM=new T.Mesh(mergeParts(wBrass),wbMat)
  wwM.castShadow=true
  wheelEmblemPivot.add(wwM,wiM,wbM)
  disposables.push(wwM.geometry,wiM.geometry,wbM.geometry,wbMat)
 }

 const barkMesh=new T.Mesh(mergeParts(pineBarkParts),pineMats.bark)
 const endMesh=new T.Mesh(mergeParts(pineEndParts),pineMats.end)
 const woodMesh=new T.Mesh(mergeParts(woodParts),sharedDarkOakMat())
 const stoneMesh=new T.Mesh(mergeParts(stoneParts),stoneMat)
 const ironMesh=new T.Mesh(mergeParts(ironParts),sharedIronMat())
 const paintMesh=new T.Mesh(mergeParts(paintParts),sharedPaintedWoodMat())
 const brassMat=new T.MeshStandardMaterial({color:0xffffff,roughness:.32,metalness:.84,vertexColors:true})
 const brassMesh=new T.Mesh(mergeParts(brassParts),brassMat)
 for(const m of [barkMesh,endMesh,woodMesh,stoneMesh,paintMesh])m.castShadow=m.receiveShadow=true
 host.add(barkMesh,endMesh,woodMesh,stoneMesh,ironMesh,paintMesh,brassMesh)
 disposables.push(
  barkMesh.geometry,endMesh.geometry,woodMesh.geometry,stoneMesh.geometry,
  ironMesh.geometry,paintMesh.geometry,brassMesh.geometry,brassMat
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
  [-7.5,-3.2,13.0,11.5], // Wide open Mail Smithy forge spill!
  [-2.0,-14.8,11.0,9.5], // Highway 64 toll-gate signal lantern pool
  [6.8,-4.2,9.5,8.8],    // Toll-house canted bay window glow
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
  ['halo',-5.12,ground(-5.12,-3.02)+2.82,-3.02,1.15,.85],
  ['wick',-5.12,ground(-5.12,-3.02)+2.80,-3.02,.10,.16]
 ])
 haloMesh.visible=false
 host.add(haloMesh)

 const gateLight={x:-2.0,y:ground(-2.0,-15.5)+3.2,z:-15.5,colour:0xffb454,power:22,reach:24,on:g2=>(g2?.day??1)<.74?1:0}
 const yardLight={x:1.5,y:ground(1.5,-5.5)+3.3,z:-5.5,colour:0xffbc62,power:18,reach:24,on:g2=>(g2?.day??1)<.74?1:0}
 const tollLight={x:6.8,y:ground(6.8,-4.2)+2.9,z:-4.2,colour:0xffb252,power:15,reach:20,on:g2=>(g2?.day??1)<.74?1:0}
 kit.lights.push(gateLight,yardLight,tollLight)

 let gateHoldUntil=0
 let gateLift=0
 let localChaosUntil=0
 let localChaosLevel=0
 if(kit.onEvent){
  kit.onEvent(ev=>{
   const id=ev?.id||ev?.doing||''
   if((id==='raise-toll-bar'&&ev?.barOpens!==false)||(id==='bluff-toll-gate'&&ev?.barOpens===true)){
    gateHoldUntil=performance.now()*.001+22
   }
   if(id==='sabotage-counterweight'){
    const now=performance.now()*.001
    localChaosLevel=now<localChaosUntil?min(3,localChaosLevel+1):(ev?.level||1)
    localChaosUntil=now+28
   }
  })
 }

 const company=makeScollardCompany(kit)

 onKitTurn(kit,env=>{
  const wTime=env?.g?.w?.time??env?.t??0
  const now=performance.now()*.001
  const night=env?.night!=null?env.night:max(0,min(1,1-(env?.day??1)*1.4))
  const siteState=env?.g?.w?.province?.sites?.state

  const srvOpen=(siteState?.[SCOLLARD_ID+'.tollOpen']??0)>wTime
  const targetOpen=(now<gateHoldUntil||srvOpen)?1:0
  gateLift+=(targetOpen-gateLift)*.08

  const srvChaos=(siteState?.[SCOLLARD_ID+'.gagChaosAt']??-999)+28>wTime?(siteState?.[SCOLLARD_ID+'.gagLevel']||1):0
  const locChaos=now<localChaosUntil?localChaosLevel:0
  const chaosLevel=max(srvChaos,locChaos)
  const st=scollardTollState(wTime,gateLift,0)
  const gag=scollardYardGagState(wTime,chaosLevel)

  const pitchAng=st.barAngle+gag.barKick*(1-gateLift*.85)
  barPivot.rotation.x=pitchAng
  const boxY=gyS+1.52-sin(pitchAng)*1.62+.46
  const boxZ=gzS+cos(pitchAng)*1.62
  pailGroup.position.set(gx+.05+sin(gag.pailSpin)*.14,boxY+gag.pailHeight*(1-gateLift*.8)*1.35,boxZ+sin(gag.pailSpin*.5)*.10)
  pailGroup.rotation.set(gag.pailSpin,gag.pailSpin*.45,sin(gag.pailSpin)*.4)
  const bootBoxY=gyS+1.52-sin(pitchAng)*1.92+.44
  const bootBoxZ=gzS+cos(pitchAng)*1.92
  spareBootGroup.position.set(gx-.22,bootBoxY+gag.bootHop*(1-gateLift*.8)*1.35,bootBoxZ)
  spareBootGroup.rotation.set(gag.bootHop*2.1,0,gag.bootHop*.9)
  for(let i=0;i<extraRocks.length;i++)extraRocks[i].visible=chaosLevel>i
  lanternPivot.rotation.z=gag.lanternSwing
  bellPivot.rotation.z=gag.bellJangle
  wheelEmblemPivot.rotation.z=sin(wTime*1.05)*.045
  wheelEmblemPivot.rotation.y=sin(wTime*.62)*.08
  for(const pf of slamPuffs){
   const d=gag.slamDust*(1-gateLift*.8)
   pf.sp.visible=d>.04
   pf.sp.position.set(gx+pf.off*.45,gyS+.35+d*.55,gzS+1.65+pf.off*.20)
   const sc=.55+d*1.15
   pf.sp.scale.set(sc,sc,1)
   pf.sm.opacity=d*.46
  }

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
  for(const pf of slamPuffs)pf.sm.dispose()
  for(const d of disposables)d.dispose?.()
 })
}

// Cheap distant LOD stand-in (<= 3 draws via shared Mason)
export function distantScollardTollSmithy(b,s){
 if(s.id!==SCOLLARD_ID)return
 const m=b.at(0,0,0,0)
 // Tall tapered granite+brick forge chimney silhouette + Highway 64 toll-gate post
 m.box('granite',0xb9aca1,-9.6,4.5,2.7,1.5,7.4,1.5)
 m.box('oak',0x7a4238,-2.0,1.6,-15.5,0.4,1.4,7.4)
}

registerBuilding('scollard-mail-smithy',drawScollardMailSmithy)
registerBuilding('scollard-toll-house',drawScollardTollHouse)
registerBuilding('scollard-cutter-shed',drawScollardCutterShed)
registerProp('scollard-toll-gate',drawScollardTollGate)
