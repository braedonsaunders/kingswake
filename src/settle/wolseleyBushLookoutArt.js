// Bespoke WebGPU colour art for Wolseley Bush-Cruiser Lookout & Shelter
// ("Poste de Guet de Wolseley") on French River SW ridge (-42850, 14700):
// - Lofty 13.2 m braced-tamarack Ontario Forestry fire-lookout tower with
//   glass-walled forest-green & cream alidade cupola, animated turning brass
//   heliograph mirror, swinging wind-vane pennant & evening beacon halo
// - Enterable hand-notched silvery saddle-log Cruiser's Shelter with mossy
//   cedar-shake roof & wide front veranda ("Abri des Forestiers")
// - Elevated bear-proof stilt Provision Cache with bright tin bear-collars
//   and leaning wooden ladder ("Dépôt de Ravitaillement")
// - Waxed-canvas bush-surveyor's wall tent with map table & brass transit tripod
// - Cedar portage canoe rack cradling two upturned painted bush canoes
// - Stone-ringed birch campfire with live 5-arg burning(blaze) fire & hanging
//   spruce-tea billy-pot + shared yard.js pine-duff ground & merged yardPools
// - 12-worker midday / 6-worker evening throng using 100% real propGrips props.
import * as T from 'three'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import {LOOKOUT_ID,wolseleyLookoutState} from '../../shared/settle/wolseleyBushLookout.js'
import {registerBuilding,registerProp} from './registry.js'
import {burning,blaze} from '../flames.js'
import {yardApron,yardMaterial,yardPool} from './yard.js'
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

function addGableRoof(list,W,D,roofH,cx,baseY,cz,hex,overhang=.46){
 const hw=W/2+overhang
 const slopeLen=hypot(hw,roofH)+.12
 const angle=atan2(roofH,hw)
 const midX=hw/2,midY=baseY+roofH/2+.05
 const fullD=D+overhang*2
 addBox(list,slopeLen,.14,fullD,cx-midX,midY,cz,hex,0,0,angle,2.2)
 addBox(list,slopeLen,.14,fullD,cx+midX,midY,cz,hex,0,0,-angle,2.2)
 addBox(list,.22,.18,fullD+.12,cx,baseY+roofH+.08,cz,0x3c4438,0,0,0,2.2)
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

// ── Distinct Bush-Lookout Materials (saddle-notched logs, mossy shakes,
//    waxed canvas tent, dressed dark granite footings; ZERO pebble wallpaper!) ─
let _saddleLogMat=null
function sharedSaddleLogMat(){
 if(_saddleLogMat)return _saddleLogMat
 const rng=makeRng(9501)
 // Weathered silvery-brown horizontal cedar logs with pale lime chinking lines
 const tex=makeCanvasTex(512,512,(ctx,W,H)=>{
  ctx.fillStyle='#8c8276'
  ctx.fillRect(0,0,W,H)
  const courses=8,ch=H/courses
  for(let r=0;r<courses;r++){
   const y=r*ch
   const g=ctx.createLinearGradient(0,y,0,y+ch)
   g.addColorStop(0,'rgba(225,218,206,0.22)')
   g.addColorStop(.45,'rgba(138,128,116,0.06)')
   g.addColorStop(.86,'rgba(44,39,34,0.34)')
   g.addColorStop(1,'rgba(208,200,184,0.72)') // pale lime-and-moss chinking seam!
   ctx.fillStyle=g
   ctx.fillRect(0,y,W,ch)
   for(let k=0;k<36;k++){
    ctx.fillStyle=rng()<.5?'rgba(48,43,38,0.22)':'rgba(202,194,182,0.16)'
    ctx.fillRect(rng()*W,y+3+rng()*(ch-10),28+rng()*110,1.5+rng()*1.8)
   }
  }
 },[1,1])
 _saddleLogMat=new T.MeshStandardMaterial({map:tex,roughness:.92,metalness:.02,vertexColors:true})
 return _saddleLogMat
}

let _mossyShakeMat=null
function sharedMossyShakeMat(){
 if(_mossyShakeMat)return _mossyShakeMat
 const rng=makeRng(9521)
 // Weathered cedar roof shakes mottled with Shield forest-green moss & lichen
 const tex=makeCanvasTex(512,512,(ctx,W,H)=>{
  ctx.fillStyle='#5c5a52'
  ctx.fillRect(0,0,W,H)
  const rows=14,rh=H/rows
  for(let r=0;r<rows;r++){
   let x=(r%2)*18
   while(x<W){
    const sw=26+rng()*20
    const moss=rng()<.28
    if(moss){
     const v=78+((rng()*28)|0)
     ctx.fillStyle=`rgb(${v-14},${v+10},${v-22})`
    }else{
     const v=78+((rng()*28)|0)
     ctx.fillStyle=`rgb(${v+4},${v},${v-6})`
    }
    ctx.fillRect(x,r*rh,sw-2,rh-2)
    ctx.fillStyle='rgba(20,22,18,0.40)'
    ctx.fillRect(x,(r+1)*rh-3,sw,3)
    x+=sw
   }
  }
 },[1,1])
 _mossyShakeMat=new T.MeshStandardMaterial({map:tex,roughness:.93,metalness:.02,vertexColors:true})
 return _mossyShakeMat
}

let _tamarackMat=null
function sharedTamarackMat(){
 if(_tamarackMat)return _tamarackMat
 const rng=makeRng(9541)
 const tex=makeCanvasTex(512,512,(ctx,W,H)=>{
  ctx.fillStyle='#8c7c68'
  ctx.fillRect(0,0,W,H)
  for(let i=0;i<900;i++){
   ctx.fillStyle=rng()<.5?'rgba(56,48,38,0.22)':'rgba(198,186,168,0.16)'
   ctx.fillRect(rng()*W,rng()*H,2+rng()*3,34+rng()*110)
  }
 },[1,1])
 _tamarackMat=new T.MeshStandardMaterial({map:tex,roughness:.89,metalness:.02,vertexColors:true})
 return _tamarackMat
}

let _canvasMat=null
function sharedCanvasTentMat(){
 if(_canvasMat)return _canvasMat
 const rng=makeRng(9561)
 const tex=makeCanvasTex(512,512,(ctx,W,H)=>{
  ctx.fillStyle='#d8cfba'
  ctx.fillRect(0,0,W,H)
  // Subtle woven canvas duck texture + vertical stitched seam bands
  for(let i=0;i<2400;i++){
   ctx.fillStyle=rng()<.5?'rgba(148,138,118,0.14)':'rgba(252,248,236,0.14)'
   ctx.fillRect(rng()*W,rng()*H,3+rng()*5,2)
  }
  for(let x=64;x<W;x+=128){
   ctx.fillStyle='rgba(110,100,84,0.26)'
   ctx.fillRect(x,0,3,H)
  }
  // Faint earthy dampness near ground skirt
  const g=ctx.createLinearGradient(0,H*.76,0,H)
  g.addColorStop(0,'rgba(88,78,64,0)')
  g.addColorStop(1,'rgba(78,68,54,0.34)')
  ctx.fillStyle=g;ctx.fillRect(0,H*.76,W,H*.24)
 },[1,1])
 _canvasMat=new T.MeshStandardMaterial({map:tex,roughness:.92,metalness:.02,side:T.DoubleSide,vertexColors:true})
 return _canvasMat
}

let _graniteMat=null
function sharedGraniteBlockMat(){
 if(_graniteMat)return _graniteMat
 const rng=makeRng(9581)
 const tex=makeCanvasTex(256,256,(ctx,W,H)=>{
  ctx.fillStyle='#6c7074'
  ctx.fillRect(0,0,W,H)
  for(let i=0;i<2200;i++){
   const pick=rng()
   ctx.fillStyle=pick<.35?'rgba(42,44,48,0.26)':pick<.70?'rgba(176,178,182,0.20)':'rgba(128,116,112,0.18)'
   ctx.fillRect(rng()*W,rng()*H,2+rng()*3,2+rng()*3)
  }
 },[1,1])
 _graniteMat=new T.MeshStandardMaterial({map:tex,roughness:.90,metalness:.04,vertexColors:true})
 return _graniteMat
}

let _paintMat=null
function sharedPaintedWoodMat(){
 if(_paintMat)return _paintMat
 _paintMat=new T.MeshStandardMaterial({color:0xffffff,roughness:.76,metalness:.05,vertexColors:true})
 return _paintMat
}

let _ironMat=null
function sharedIronMat(){
 if(_ironMat)return _ironMat
 _ironMat=new T.MeshStandardMaterial({color:0xffffff,roughness:.48,metalness:.76,vertexColors:true})
 return _ironMat
}

let _tinMat=null
function sharedGalvTinMat(){
 if(_tinMat)return _tinMat
 _tinMat=new T.MeshStandardMaterial({color:0xffffff,roughness:.50,metalness:.36,vertexColors:true})
 return _tinMat
}

let _brassMat=null
function sharedBrassMat(){
 if(_brassMat)return _brassMat
 _brassMat=new T.MeshStandardMaterial({color:0xffffff,roughness:.24,metalness:.90,vertexColors:true})
 return _brassMat
}

function makeSoftSmokeTex(r=234,g=232,b=228){
 return makeCanvasTex(128,128,(ctx,W,H)=>{
  const grad=ctx.createRadialGradient(W/2,H/2,6,W/2,H/2,W*.48)
  grad.addColorStop(0,`rgba(${r},${g},${b},0.62)`)
  grad.addColorStop(.52,`rgba(${r},${g},${b},0.28)`)
  grad.addColorStop(1,`rgba(${r},${g},${b},0)`)
  ctx.fillStyle=grad;ctx.fillRect(0,0,W,H)
 })
}

// ── Shared yard.js Ground Blending (pine-needle duff, crushed ridge-gravel
//    footpaths, campfire charcoal ring & merged rainwater yardPools!) ────────
function buildLookoutClearing(host,ground,disposables){
 const rng=makeRng(9601)
 const tex=makeCanvasTex(512,512,(ctx,W,H)=>{
  ctx.fillStyle='#5c5646'
  ctx.fillRect(0,0,W,H)
  // Pine-needle duff, mossy flecks & crushed Shield granite gravel
  for(let i=0;i<6000;i++){
   const pick=rng()
   ctx.fillStyle=pick<.36?'rgba(62,74,48,0.34)'
    :pick<.70?'rgba(104,88,68,0.30)'
    :'rgba(148,136,116,0.24)'
   ctx.fillRect(rng()*W,rng()*H,2+rng()*4,1.5+rng()*3)
  }
  const toU=x=>((x+14)/28)*W
  const toV=z=>((z+14)/28)*H
  // Trodden sandy-gravel bush footpaths linking tower (0,0), campfire (4.2,-6.2),
  // shelter (-8.2,5.5), survey tent (-8.5,-5.5) & canoe rack (9.5,2.0)
  ctx.strokeStyle='rgba(128,116,96,0.52)'
  ctx.lineWidth=26
  ctx.lineCap='round'
  for(const [x0,z0,x1,z1] of [
   [-8.5,5.5,0,0],[0,0,4.2,-6.2],[0,0,-8.2,-5.5],[0,0,9.2,2.0],[4.2,-6.2,9.2,-6.2]
  ]){
   ctx.beginPath();ctx.moveTo(toU(x0),toV(z0));ctx.lineTo(toU(x1),toV(z1));ctx.stroke()
  }
  // Charcoal & white birch-ash ring under the outdoor campfire (4.2, -6.2)
  const ash=ctx.createRadialGradient(toU(4.2),toV(-6.2),6,toU(4.2),toV(-6.2),52)
  ash.addColorStop(0,'rgba(28,26,24,0.84)')
  ash.addColorStop(.55,'rgba(66,62,56,0.38)')
  ash.addColorStop(1,'rgba(82,76,66,0)')
  ctx.fillStyle=ash;ctx.fillRect(0,0,W,H)
 })
 const apronGeo=yardApron(ground,28,28,0,0,0)
 const apronMat=yardMaterial({map:tex,roughness:.96,metalness:.02})
 const apronMesh=new T.Mesh(apronGeo,apronMat)
 apronMesh.receiveShadow=true
 host.add(apronMesh)
 disposables.push(tex,apronGeo,apronMat)

 const poolGeos=[
  yardPool(ground,-3.8,-2.4,2.2,1.4,.35),
  yardPool(ground,6.4,5.2,2.4,1.5,-.28)
 ]
 const mergedPools=mergeGeometries(poolGeos,false)
 for(const g of poolGeos)g.dispose()
 const poolMat=new T.MeshStandardMaterial({
  color:0x475a66,roughness:.10,metalness:.46,transparent:true,opacity:.72,
  depthWrite:false,vertexColors:true,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2
 })
 const pm=new T.Mesh(mergedPools,poolMat)
 pm.receiveShadow=true
 host.add(pm)
 disposables.push(mergedPools,poolMat)
}

// ── Custom Enterable Building 1: Abri des Forestiers (Mossy Saddle-Log Cabin) ─
function drawCruiserShelter(kit,bldg,y){
 bldg._yard=null
 const W=7.8,D=5.6,hw=W/2,hd=D/2,wallH=2.85,roofH=2.10,plinthH=.16
 const g=new T.Group()
 g.position.set(bldg.x,y,bldg.z)
 g.rotation.y=bldg.a||0
 const logParts=[],woodParts=[],roofParts=[],ironParts=[],paintParts=[],glowParts=[],brassParts=[]

 const doorW=1.24,doorH=2.10
 // Ground-level timber floor & covered front veranda deck (+Z facing clearing!)
 addBox(woodParts,W+.12,.16,D+.12,0,plinthH-.03,0,0x827462)
 addBox(woodParts,W+.22,.16,2.25,0,plinthH-.03,hd+1.12,0x8a7c68)

 // Hand-notched saddle-log walls (main courses + overhanging notched log ends!)
 addBox(logParts,W,wallH,.34,0,plinthH+wallH/2,-hd+.17,0xeee8de,0,0,0,2.2)
 addBox(logParts,.34,wallH,D,-hw+.17,plinthH+wallH/2,0,0xe8e2d8,0,0,0,2.2)
 addBox(logParts,.34,wallH,D,hw-.17,plinthH+wallH/2,0,0xe8e2d8,0,0,0,2.2)
 const sideW=(W-doorW)/2
 addBox(logParts,sideW,wallH,.34,-hw+sideW/2,plinthH+wallH/2,hd-.17,0xf0eae0,0,0,0,2.2)
 addBox(logParts,sideW,wallH,.34,hw-sideW/2,plinthH+wallH/2,hd-.17,0xf0eae0,0,0,0,2.2)
 addBox(logParts,doorW+.24,wallH-doorH,.34,0,plinthH+doorH+(wallH-doorH)/2,hd-.17,0xeee8de,0,0,0,2.2)
 // Real protruding saddle-notched cedar log corners on all 4 corners!
 for(let c=0;c<8;c++){
  const ly=plinthH+.22+c*.35
  const col=c%2?0x8e8376:0x7e7468
  // Back wall full-width saddle-notched log
  addCyl(woodParts,.15,.16,W+.88,0,ly,-hd+.17,col,7,0,0,PI/2,2.4)
  // Front wall log: split cleanly on either side of the open doorway below lintel!
  if(ly<plinthH+doorH-.04){
   const segLen=(W+.88-doorW-.16)/2
   const segCx=(doorW+.16)/2+segLen/2
   addCyl(woodParts,.15,.16,segLen,-segCx,ly,hd-.17,col,7,0,0,PI/2,2.4)
   addCyl(woodParts,.15,.16,segLen,segCx,ly,hd-.17,col,7,0,0,PI/2,2.4)
  }else{
   addCyl(woodParts,.15,.16,W+.88,0,ly,hd-.17,col,7,0,0,PI/2,2.4)
  }
  for(const sx of [-hw+.17,hw-.17]){
   addCyl(woodParts,.15,.16,D+.86,sx,ly+.14,0,col,7,PI/2,0,0,2.4)
  }
 }

 // Forest-green timber door trim, swung door & peeled cedar veranda posts
 addBox(paintParts,.14,doorH,.38,-doorW/2-.05,plinthH+doorH/2,hd-.16,0x375240)
 addBox(paintParts,.14,doorH,.38,doorW/2+.05,plinthH+doorH/2,hd-.16,0x375240)
 addBox(paintParts,doorW+.28,.14,.38,0,plinthH+doorH+.06,hd-.16,0x375240)
 addBox(paintParts,doorW-.06,doorH-.06,.08,doorW/2-.16,plinthH+doorH/2,hd-.68,0x3e5c48,.92)
 for(const px of [-hw+.30,-1.35,1.35,hw-.30]){
  addCyl(woodParts,.11,.12,wallH,px,plinthH+wallH/2,hd+2.08,0x7c6e5c,8)
 }
 addBox(woodParts,W+.40,.18,.20,0,plinthH+wallH-.04,hd+2.08,0x726452)
 // Veranda shelf displaying spare brass forestry sighting compasses!
 addBox(woodParts,1.4,.09,.34,2.2,plinthH+.95,hd+1.72,0x8e7c64)
 addCyl(brassParts,.09,.09,.04,2.1,plinthH+1.02,hd+1.72,0xd8b252,10)
 addCyl(brassParts,.09,.09,.04,2.42,plinthH+1.02,hd+1.72,0xd8b252,10)

 // Mossy cedar-shake porch awning + double-sided log gable + main roof + stovepipe
 addBox(roofParts,W+.82,.13,2.62,0,plinthH+wallH+.14,hd+1.22,0x8c9684,0,.18,0,2.1)
 addGableTriangles(logParts,W,D,roofH,0,plinthH+wallH,0,0xe4ded4)
 addGableRoof(roofParts,W,D,roofH,0,plinthH+wallH,0,0x929c88,.48)
 addCyl(ironParts,.14,.15,2.45,-1.85,plinthH+wallH+roofH+.38,-.35,0x2a2c30,10)
 addCyl(ironParts,.25,.14,.15,-1.85,plinthH+wallH+roofH+1.64,-.35,0x24262a,10)

 // Interior cruiser's bunk, iron box-stove & wall map table
 addBox(woodParts,2.1,.52,.98,1.85,plinthH+.26,-.85,0x7e6d5a)
 addBox(paintParts,1.98,.16,.88,1.85,plinthH+.58,-.85,0x4a5e4c) // green wool blanket
 addBox(ironParts,.82,.74,.68,-1.85,plinthH+.37,-.35,0x282a2e)

 // Mullioned glowing windows with forest-green frames
 for(const wx of [-2.25,2.25]){
  addBox(paintParts,1.12,1.12,.14,wx,plinthH+1.58,hd-.02,0x375240)
  addBox(glowParts,.92,.92,.06,wx,plinthH+1.58,hd+.04,0xffd686)
  addBox(paintParts,.05,.94,.08,wx,plinthH+1.58,hd+.06,0x2e4636)
  addBox(paintParts,.94,.05,.08,wx,plinthH+1.58,hd+.06,0x2e4636)
 }
 for(const sx of [-hw-.02,hw+.02]){
  addBox(paintParts,.14,1.06,1.06,sx,plinthH+1.58,.1,0x375240)
  addBox(glowParts,.06,.86,.86,sx+(sx>0?.05:-.05),plinthH+1.58,.1,0xffd686)
 }

 // Forest-green & cream bilingual fascia signboard
 const signTex=makeCanvasTex(512,112,(ctx,SW,SH)=>{
  ctx.fillStyle='#efe9d8';ctx.fillRect(0,0,SW,SH)
  ctx.strokeStyle='#2c4635';ctx.lineWidth=7;ctx.strokeRect(5,5,SW-10,SH-10)
  ctx.fillStyle='#1f3528';ctx.font='bold 31px Georgia,serif';ctx.textAlign='center'
  ctx.fillText('ABRI DES FORESTIERS',SW/2,52)
  ctx.font='19px Georgia,serif';ctx.fillStyle='#3d5c48'
  ctx.fillText('WOLSELEY BUSH-CRUISER SHELTER',SW/2,88)
 })
 const signMat=new T.MeshStandardMaterial({map:signTex,roughness:.82})
 const signGeo=new T.BoxGeometry(4.4,.76,.09)
 const signMesh=new T.Mesh(signGeo,signMat)
 signMesh.position.set(0,plinthH+wallH+.60,hd+2.02)
 g.add(signMesh)

 const glowMat=new T.MeshStandardMaterial({
  color:0xffe4a4,emissive:0xffad42,emissiveIntensity:.34,roughness:.35,vertexColors:true
 })
 const logMesh=new T.Mesh(mergeParts(logParts),sharedSaddleLogMat())
 const woodMesh=new T.Mesh(mergeParts(woodParts),sharedTamarackMat())
 const roofMesh=new T.Mesh(mergeParts(roofParts),sharedMossyShakeMat())
 const paintMesh=new T.Mesh(mergeParts(paintParts),sharedPaintedWoodMat())
 const ironMesh=new T.Mesh(mergeParts(ironParts),sharedIronMat())
 const brassMesh=new T.Mesh(mergeParts(brassParts),sharedBrassMat())
 const glowMesh=new T.Mesh(mergeParts(glowParts),glowMat)
 for(const m of [logMesh,woodMesh,roofMesh,paintMesh])m.castShadow=m.receiveShadow=true
 g.add(logMesh,woodMesh,roofMesh,paintMesh,ironMesh,brassMesh,glowMesh)
 kit.root.add(g)

 const smokeTex=makeSoftSmokeTex(232,228,224)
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
   const u=(wTime*.11+p.phase)%1
   p.sp.position.set(-1.85+u*1.5,plinthH+wallH+roofH+1.82+u*3.2,-.35+u*.6)
   const sc=.55+u*1.45
   p.sp.scale.set(sc,sc,1)
   p.sm.opacity=sin(u*PI)*.25*(1-night*.22)
  }
 })

 onKitClose(kit,()=>{
  logMesh.geometry.dispose();woodMesh.geometry.dispose();roofMesh.geometry.dispose()
  paintMesh.geometry.dispose();ironMesh.geometry.dispose();brassMesh.geometry.dispose()
  glowMesh.geometry.dispose();glowMat.dispose()
  signGeo.dispose();signMat.dispose();signTex.dispose();smokeTex.dispose()
  for(const p of pipePuffs)p.sm.dispose()
 })
}

// ── Custom Building 2: Dépôt de Ravitaillement (Elevated Bear-Proof Cache!) ──
function drawProvisionCache(kit,bldg,y){
 bldg._yard=null
 const W=3.6,D=3.2,hw=W/2,hd=D/2,stiltH=1.95,wallH=2.15,roofH=1.45
 const g=new T.Group()
 g.position.set(bldg.x,y,bldg.z)
 g.rotation.y=bldg.a||0
 const woodParts=[],tinParts=[],paintParts=[],roofParts=[]

 // Four tall smooth cedar stilts with weathered zinc galvanized anti-bear collars!
 for(const sx of [-hw+.35,hw-.35]){
  for(const sz of [-hd+.35,hd-.35]){
   addCyl(woodParts,.13,.15,stiltH+.20,sx,stiltH/2-.06,sz,0x988a76,8)
   // Conical/flared weathered galvanized tin bear-collar halfway up each post!
   addCyl(tinParts,.16,.38,.36,sx,stiltH*.58,sz,0xb4bac0,12)
  }
 }
 // Cross-bracing joists & overhanging porch platform at y = stiltH
 addBox(woodParts,W+.40,.18,D+1.15,0,stiltH,.35,0xb6a690)
 // Weathered pale-cedar plank storehouse perched atop the stilts
 addBox(woodParts,W,wallH,.22,0,stiltH+wallH/2,-hd+.11,0xd4c6b0)
 addBox(woodParts,.22,wallH,D,-hw+.11,stiltH+wallH/2,0,0xcebfa8)
 addBox(woodParts,.22,wallH,D,hw-.11,stiltH+wallH/2,0,0xcebfa8)
 addBox(woodParts,W,wallH,.22,0,stiltH+wallH/2,hd-.11,0xd8cab4)
 // Cream corner trim & forest-green bolted provision door on front (+Z)
 for(const sx of [-hw-.01,hw+.01]){
  for(const sz of [-hd-.01,hd+.01])addBox(paintParts,.14,wallH,.14,sx,stiltH+wallH/2,sz,0xe6dec8)
 }
 addBox(paintParts,1.26,1.80,.10,0,stiltH+.92,hd+.01,0xe6dec8)
 addBox(paintParts,1.08,1.64,.12,0,stiltH+.92,hd+.03,0x375240)
 addGableTriangles(woodParts,W,D,roofH,0,stiltH+wallH,0,0xcebfa8)
 addGableRoof(roofParts,W,D+1.05,roofH,0,stiltH+wallH,.32,0x929c88,.38)

 // Removable wooden access ladder leaning neatly against the elevated front porch!
 for(const lx of [-.34,.34]){
  addPart(woodParts,beamGeo([lx,0,hd+1.78],[lx,stiltH+.12,hd+.90],.042,.042,6),0x9c8668)
 }
 for(let r=1;r<=6;r++){
  const u=r/7
  addBox(woodParts,.72,.05,.06,0,u*(stiltH+.06),hd+1.78-u*.88,0xa69072)
 }

 const woodMesh=new T.Mesh(mergeParts(woodParts),sharedTamarackMat())
 const tinMesh=new T.Mesh(mergeParts(tinParts),sharedGalvTinMat())
 const paintMesh=new T.Mesh(mergeParts(paintParts),sharedPaintedWoodMat())
 const roofMesh=new T.Mesh(mergeParts(roofParts),sharedMossyShakeMat())
 for(const m of [woodMesh,tinMesh,paintMesh,roofMesh])m.castShadow=m.receiveShadow=true
 g.add(woodMesh,tinMesh,paintMesh,roofMesh)
 kit.root.add(g)

 onKitClose(kit,()=>{
  woodMesh.geometry.dispose();tinMesh.geometry.dispose()
  paintMesh.geometry.dispose();roofMesh.geometry.dispose()
 })
}

// ── Throng Company: 12 midday bush-cruisers & rangers + 6 evening watch,
//    using g.towns.throng + .put()/.hide()/.leave(), 100% real propGrips! ────
function makeLookoutCompany(kit){
 const s=kit.site
 const ground=kit.ground
 const slots=[]
 let built=false,released=false
 const specs=[
  // Midday fire-rangers, timber surveyors & portage canoe hands (all clear of tower/tent/fire/rack!)
  {id:'wl-axe-1',role:'citizen',x:-1.4,z:9.6,a:-.95,clip:'chop',prop:'axe',mode:'day'},
  {id:'wl-tally-1',role:'citizen',x:-5.6,z:-4.8,a:-1.15,clip:'tally',prop:'books',mode:'day'},
  {id:'wl-hammer-1',role:'citizen',x:7.8,z:2.8,a:1.35,clip:'hammer',prop:'hammer',mode:'day'},
  {id:'wl-log-1',role:'citizen',path:[[-2.2,7.8],[0.4,5.4],[4.2,3.6],[0.4,5.4]],speed:.76,clip:'shoulder',prop:'log',mode:'all'},
  {id:'wl-crate-1',role:'citizen',path:[[6.8,-4.2],[2.6,-2.4],[-5.4,2.8],[2.6,-2.4]],speed:.74,clip:'crate',prop:'crate',mode:'day'},
  {id:'wl-pail-1',role:'goodwife',path:[[-6.2,3.6],[-0.8,-4.8],[2.4,-7.4],[-0.8,-4.8]],speed:.78,clip:'pail',prop:'bucket',mode:'day'},
  {id:'wl-trav-1',role:'goodwife',x:-6.4,z:-2.2,a:.85,clip:'idle',prop:'handbasket',mode:'all'},
  {id:'wl-books-1',role:'citizen',x:4.4,z:0.8,a:-1.45,clip:'idle',prop:'books',mode:'day'},
  {id:'wl-spade-1',role:'citizen',x:6.2,z:-9.2,a:.95,clip:'dig',prop:'spade',mode:'day'},
  {id:'wl-barrow-1',role:'citizen',path:[[-3.8,4.6],[2.8,4.8],[6.8,-0.8],[2.8,4.8]],speed:.82,clip:'barrow',prop:'wheelbarrow',mode:'day'},
  {id:'wl-bucket-1',role:'citizen',x:1.4,z:-7.8,a:.55,clip:'idle',prop:'bucket',mode:'all'},
  {id:'wl-barrel-1',role:'citizen',x:7.6,z:-4.6,a:-2.1,clip:'idle',prop:'barrel',mode:'day'},
  // Evening campfire & lookout watch lantern crew
  {id:'wl-eve-1',role:'citizen',x:2.2,z:-5.2,a:.65,clip:'idle',prop:'lantern',mode:'eve'},
  {id:'wl-eve-2',role:'citizen',path:[[-5.6,3.4],[1.8,3.6],[5.6,-4.2],[1.8,3.6]],speed:.70,clip:'walk',prop:'lantern',mode:'eve'},
  {id:'wl-eve-3',role:'goodwife',x:5.8,z:-5.4,a:-1.55,clip:'idle',prop:'lantern',mode:'eve'},
  {id:'wl-eve-4',role:'citizen',x:-4.8,z:-3.8,a:.45,clip:'idle',prop:'lantern',mode:'eve'}
 ]
 function ensure(throng){
  if(built||released||!throng)return
  built=true
  for(let i=0;i<specs.length;i++){
   const sp=specs[i]
   const seedNum=9990+i*61
   const r=seeded(seedNum)
   const as=sp.role==='goodwife'?'goodwife':'citizen'
   const look=outfit(as,r)
   const hatPick=r()
   const hat=as==='citizen'&&hatPick<.48
    ?{name:'tuque',tint:[0x32503c,0x7c342a,0x364c64,0x64503c][i%4]}
    :(as==='citizen'&&hatPick<.74?{name:'peaked',tint:0x344238}:null)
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

// ── Hero Prop: 13.2 m Braced-Tamarack Fire-Lookout Tower, Heliograph Cupola,
//    Waxed-Canvas Survey Tent, Canoe Rack & Stone-Ringed Campfire ────────────
function drawWolseleyLookoutTower(kit){
 const ground=kit.ground
 const host=new T.Group()
 host.name='Wolseley Forestry Lookout Tower & Camp'
 kit.root.add(host)
 const disposables=[]

 // 1. Shared yard.js pine-needle clearing & merged granite rainwater puddles!
 buildLookoutClearing(host,ground,disposables)

 const woodParts=[],graniteParts=[],paintParts=[],roofParts=[],ironParts=[],brassParts=[],glowParts=[],canvasParts=[]

 // 2. Lofty 13.2 m Ontario Forestry Braced-Tamarack Fire-Lookout Tower at (0, 0)!
 const baseY=ground(0,0)
 const H_DECK=10.0,rBot=2.45,rTop=1.52
 const corner=(sx,sz,u)=>{
  const r=rBot+(rTop-rBot)*u
  return [sx*r,baseY+u*H_DECK,sz*r]
 }
 // Four dressed dark-granite footing piers + massive battered tamarack corner legs!
 const dirs=[[-1,-1],[1,-1],[1,1],[-1,1]]
 for(const [sx,sz] of dirs){
  const p0=corner(sx,sz,0),p1=corner(sx,sz,1)
  const gy=ground(p0[0],p0[2])
  addBox(graniteParts,.92,.58,.92,p0[0],gy+.22,p0[2],0xc4cad0,0,0,0,1.4)
  addPart(woodParts,beamGeo([p0[0],gy+.38,p0[2]],p1,.17,.13,8),0x8a7964)
  // Diagonal steel lightning-rod guy-wire anchoring each tower foot
  addPart(ironParts,beamGeo([p0[0]*1.32,gy+.05,p0[2]*1.32],corner(sx,sz,.45),.018,.018,5),0x363a40)
 }
 // Three tiers of horizontal timber girts + criss-cross diagonal X-bracing struts!
 const tiers=[0,.34,.67,1.0]
 for(let t=0;t<tiers.length-1;t++){
  const u0=tiers[t],u1=tiers[t+1]
  for(let i=0;i<4;i++){
   const [ax,az]=dirs[i],[bx,bz]=dirs[(i+1)%4]
   const a0=corner(ax,az,u0),b0=corner(bx,bz,u0)
   const a1=corner(ax,az,u1),b1=corner(bx,bz,u1)
   if(t>0)addPart(woodParts,beamGeo(a0,b0,.10,.10,6),0x7c6c58)
   addPart(woodParts,beamGeo(a0,b1,.075,.075,6),0x746552)
   addPart(woodParts,beamGeo(b0,a1,.075,.075,6),0x746552)
  }
 }
 // Zigzagging timber staircase flights & intermediate landing decks up the tower core!
 for(let f=0;f<3;f++){
  const y0=baseY+f*3.30,y1=baseY+(f+1)*3.30
  const side=f%2===0?-1:1
  const pA=[side*1.15,y0,-1.15],pB=[side*1.15,y1,1.15]
  addPart(woodParts,beamGeo([pA[0]-.36,pA[1],pA[2]],[pB[0]-.36,pB[1],pB[2]],.05,.05,6),0x928068)
  addPart(woodParts,beamGeo([pA[0]+.36,pA[1],pA[2]],[pB[0]+.36,pB[1],pB[2]],.05,.05,6),0x928068)
  for(let s=1;s<=7;s++){
   const u=s/8
   addBox(woodParts,.76,.06,.24,pA[0],y0+u*3.30,-1.15+u*2.30,0xa08e74)
  }
  if(f<2)addBox(woodParts,2.8,.12,1.15,0,y1,side>0?1.15:-1.15,0x867560)
 }

 // Overhanging Catwalk Balcony Deck & Railings at y = 10.0 m!
 const cy=baseY+H_DECK
 addBox(woodParts,4.55,.18,4.55,0,cy,0,0x887862)
 for(let i=0;i<4;i++){
  const [ax,az]=dirs[i],[bx,bz]=dirs[(i+1)%4]
  addBox(paintParts,.12,1.08,.12,ax*2.18,cy+.58,az*2.18,0xe6dfc8)
  addPart(paintParts,beamGeo([ax*2.18,cy+1.06,az*2.18],[bx*2.18,cy+1.06,bz*2.18],.055,.055,6),0xe6dfc8)
  addPart(paintParts,beamGeo([ax*2.18,cy+.56,az*2.18],[bx*2.18,cy+.56,bz*2.18],.04,.04,6),0xe6dfc8)
 }

 // Forest-Green & Cream Glass-Walled Observatory Cupola (y = 10.0..12.6 m)!
 const cupW=3.15,cupH=2.45
 // Lower wainscoted forest-green timber walls (1.05 m) + 360-deg glowing glass sash!
 addBox(paintParts,cupW,1.08,cupW,0,cy+.58,0,0x375240)
 addBox(paintParts,cupW+.12,.14,cupW+.12,0,cy+1.14,0,0xe8e0ca) // cream window sill
 addBox(paintParts,cupW+.12,.22,cupW+.12,0,cy+cupH,0,0x375240)  // upper eaves fascia
 // Corner & mid mullions framing the 360-deg glowing glass cupola!
 for(const sx of [-cupW/2,0,cupW/2]){
  for(const sz of [-cupW/2,cupW/2]){
   addBox(paintParts,.12,1.28,.12,sx,cy+1.78,sz,0xe8e0ca)
  }
 }
 for(const sx of [-cupW/2,cupW/2]){
  addBox(paintParts,.12,1.28,.12,sx,cy+1.78,0,0xe8e0ca)
 }
 // 360-degree observatory glass panes (sky-reflective in day, warm amber beacon at night!)
 addBox(glowParts,cupW-.14,1.20,cupW-.14,0,cy+1.78,0,0xffffff)
 // Interior circular brass Osborne Fire-Finder Alidade pedestal
 addCyl(brassParts,.48,.48,.08,0,cy+1.26,0,0xd6ae4e,12)

 // Hipped Pyramid Mossy-Shake Cupola Roof (4-sided cone) + Copper Lightning Rod!
 const pyrGeo=new T.ConeGeometry(2.85,1.55,4)
 pyrGeo.rotateY(PI/4)
 pyrGeo.translate(0,cy+cupH+.82,0)
 addPart(roofParts,pyrGeo,0x8e9884)
 addCyl(brassParts,.035,.045,1.35,0,cy+cupH+2.10,0,0xd8a648,8) // lightning spire

 // Animated Turning Brass Heliograph Signal Mirror + Wind-Vane Pennant atop Cupola!
 const helioPivot=new T.Group()
 helioPivot.position.set(1.65,cy+1.38,1.65)
 host.add(helioPivot)
 const helioFrameGeo=new T.CylinderGeometry(.26,.26,.06,12)
 helioFrameGeo.rotateX(PI/2)
 const helioMat=new T.MeshStandardMaterial({
  color:0xffe8a2,emissive:0xffcc58,emissiveIntensity:.85,roughness:.12,metalness:.92
 })
 const helioMesh=new T.Mesh(helioFrameGeo,helioMat)
 helioPivot.add(helioMesh)
 disposables.push(helioFrameGeo,helioMat)

 const vanePivot=new T.Group()
 vanePivot.position.set(0,cy+cupH+2.52,0)
 host.add(vanePivot)
 const vaneParts=[]
 addBox(vaneParts,.04,.06,1.25,0,0,.22,0x2e3238)
 addBox(vaneParts,.03,.32,.68,0,.04,-.42,0xb4382c) // bright red wind-vane tail pennant
 addBox(vaneParts,.03,.12,.38,0,.04,-.42,0xf0ead8) // crisp white centre stripe
 const vaneMesh=new T.Mesh(mergeParts(vaneParts),sharedPaintedWoodMat())
 vanePivot.add(vaneMesh)
 disposables.push(vaneMesh.geometry)

 // 3. Stone-Ringed Birch Campfire & Suspended Iron Tea-Billy at (4.2, -6.2)!
 const fx=4.2,fz=-6.2,fy=ground(fx,fz)
 for(let i=0;i<11;i++){
  const a=(i/11)*PI*2,r=.96+(i%2)*.10
  addBox(graniteParts,.42,.30,.36,fx+cos(a)*r,fy+.14,fz+sin(a)*r,0xbec4ca,a,.1,.1,1.2)
 }
 // Charred white-birch campfire logs + forked cedar tripod suspending black iron billy-pot!
 for(let i=0;i<4;i++){
  const a=i*.78+.2
  addCyl(woodParts,.07,.08,.92,fx+cos(a)*.12,fy+.14,fz+sin(a)*.12,0x342c26,7,PI/2-.22,a)
 }
 for(let i=0;i<3;i++){
  const a=(i/3)*PI*2+.4
  addPart(woodParts,beamGeo([fx+cos(a)*1.12,fy,fz+sin(a)*1.12],[fx,fy+1.92,fz],.045,.035,6),0x7a6a58)
 }
 addPart(ironParts,beamGeo([fx,fy+1.88,fz],[fx,fy+1.14,fz],.016,.016,5),0x282a2e)
 addCyl(ironParts,.26,.22,.34,fx,fy+.96,fz,0x24262a,10) // blackened tea billy-pot
 // Two hewn cedar campfire sitting logs nearby
 addCyl(woodParts,.22,.24,2.2,fx-1.95,fy+.22,fz-1.35,0x8a7c6a,8,0,.62,PI/2)
 addCyl(woodParts,.22,.24,2.2,fx+2.15,fy+.22,fz+.65,0x867866,8,0,-.48,PI/2)

 // Glowing bed of cherry-red birch coals + REAL 5-arg burning(blaze(...)) campfire!
 const coalMat=new T.MeshStandardMaterial({color:0x3c160c,emissive:0xff5014,emissiveIntensity:.85,roughness:.85})
 const coalGeo=new T.CylinderGeometry(.56,.64,.12,10)
 const coalMesh=new T.Mesh(coalGeo,coalMat)
 coalMesh.position.set(fx,fy+.12,fz)
 host.add(coalMesh)
 disposables.push(coalGeo,coalMat)

 const campFire=burning(blaze(fx,fy+.18,fz,.74,1.08,{n:6,sparks:true,halo:1.85}))
 host.add(campFire)

 // Gentle white spruce-tea steam puffs rising from the hanging billy-pot
 const steamTex=makeSoftSmokeTex(238,240,242)
 const steamPuffs=[]
 for(let i=0;i<5;i++){
  const sm=new T.SpriteMaterial({map:steamTex,transparent:true,opacity:0,depthWrite:false})
  const sp=new T.Sprite(sm)
  host.add(sp)
  steamPuffs.push({sp,sm,phase:i/5})
 }
 disposables.push(steamTex)

 // 4. Waxed-Canvas Bush-Surveyor's Wall Tent & Brass Transit Tripod at (-9.5, -6.5)!
 const tx=-9.5,tz=-6.5,ty=ground(tx,tz),tRot=.42
 const tw=3.6,td=4.4,tWall=1.25,tPeak=2.65
 const tentG=new T.Group()
 tentG.position.set(tx,ty,tz)
 tentG.rotation.y=tRot
 const tentCanvas=[],tentWood=[],tentBrass=[]
 // Canvas side walls, back wall & pitched ridge roof (open front +Z facing tower!)
 addBox(tentCanvas,.05,tWall,td,-tw/2,tWall/2,0,0xf0eadc)
 addBox(tentCanvas,.05,tWall,td,tw/2,tWall/2,0,0xf0eadc)
 addBox(tentCanvas,tw,tWall,.05,0,tWall/2,-td/2,0xeae4d6)
 const slopeL=hypot(tw/2+.14,tPeak-tWall)
 const slopeAng=atan2(tPeak-tWall,tw/2+.14)
 addBox(tentCanvas,slopeL,.05,td+.30,-tw/4,(tWall+tPeak)/2,0,0xf4eee0,0,0,slopeAng)
 addBox(tentCanvas,slopeL,.05,td+.30,tw/4,(tWall+tPeak)/2,0,0xf4eee0,0,0,-slopeAng)
 addGableTriangles(tentCanvas,tw,td,tPeak-tWall,0,tWall,0,0xebe5d7)
 // Timber ridge-pole, front/back upright poles & interior map-drafting table!
 addCyl(tentWood,.045,.045,td+.55,0,tPeak+.02,0,0x8a765c,7,PI/2)
 addCyl(tentWood,.045,.045,tPeak+.12,0,tPeak/2,td/2+.04,0x8a765c,7)
 addCyl(tentWood,.045,.045,tPeak+.12,0,tPeak/2,-td/2-.04,0x8a765c,7)
 addBox(tentWood,1.65,.80,.92,-.55,.40,-.35,0x947e62) // map table
 addBox(tentCanvas,1.25,.03,.74,-.55,.82,-.35,0xf8f3e4) // spread township survey map
 // Brass surveyor's transit mounted on 3-legged wooden tripod right outside tent!
 const trX=1.55,trZ=td/2+.95
 for(let i=0;i<3;i++){
  const a=(i/3)*PI*2+.3
  addPart(tentWood,beamGeo([trX+cos(a)*.42,0,trZ+sin(a)*.42],[trX,1.38,trZ],.025,.022,6),0x8c7456)
 }
 addCyl(tentBrass,.09,.09,.12,trX,1.44,trZ,0xd8b252,10)
 addCyl(tentBrass,.045,.045,.42,trX,1.56,trZ,0xd6ab48,8,PI/2)
 const tentCanvasMesh=new T.Mesh(mergeParts(tentCanvas),sharedCanvasTentMat())
 const tentWoodMesh=new T.Mesh(mergeParts(tentWood),sharedTamarackMat())
 const tentBrassMesh=new T.Mesh(mergeParts(tentBrass),sharedBrassMat())
 tentCanvasMesh.castShadow=tentCanvasMesh.receiveShadow=true
 tentG.add(tentCanvasMesh,tentWoodMesh,tentBrassMesh)
 host.add(tentG)
 disposables.push(tentCanvasMesh.geometry,tentWoodMesh.geometry,tentBrassMesh.geometry)

 // 5. Cedar Portage Canoe Rack holding Two Upturned Painted Bush Canoes at (10.2, 2.2)!
 const cx=10.2,cz=2.2,cy0=ground(cx,cz)
 for(const dz of [-1.85,1.85]){
  addCyl(woodParts,.09,.10,1.55,cx-1.35,cy0+.76,cz+dz,0x786a58,8)
  addCyl(woodParts,.09,.10,1.55,cx+1.35,cy0+.76,cz+dz,0x786a58,8)
  addBox(woodParts,2.95,.12,.14,cx,cy0+1.18,cz+dz,0x827460)
 }
 // Two 4.8 m sculpted upturned cedar-and-canvas Ontario bush canoes resting on the rack!
 for(let k=0;k<2;k++){
  const ox=cx+(k===0?-.68:.68),col=k===0?0x395844:0xc84c32
  const hull=new T.SphereGeometry(1,16,10,0,PI*2,0,PI/2)
  const pos=hull.attributes.position
  for(let i=0;i<pos.count;i++){
   const ux=pos.getX(i),uy=pos.getY(i),uz=pos.getZ(i)
   // Smooth classic pointed-bow/stern canoe sheer & beam profile
   const zLen=uz*2.42
   const beam=Math.max(0,1-uz*uz*.92)
   const sheer=.08*(uz*uz)
   pos.setXYZ(i,ux*.45*Math.pow(beam,.28),uy*.38+sheer,zLen)
  }
  hull.computeVertexNormals()
  hull.translate(ox,cy0+1.24,cz)
  addPart(paintParts,hull,col)
  // Cedar gunwale edge rails & bottom keel strip along upturned hull
  addBox(woodParts,.05,.04,4.2,ox-.36,cy0+1.25,cz,0x9a7e5c)
  addBox(woodParts,.05,.04,4.2,ox+.36,cy0+1.25,cz,0x9a7e5c)
  addBox(woodParts,.05,.04,4.1,ox,cy0+1.62,cz,0x9a7e5c)
 }
 // Two varnished ash canoe paddles leaning neatly against the rack post
 addPart(woodParts,beamGeo([cx-1.58,cy0,cz-2.15],[cx-1.36,cy0+1.52,cz-1.85],.024,.024,6),0xa28862)
 addBox(woodParts,.18,.52,.03,cx-1.56,cy0+.28,cz-2.12,0xa88e66,0,.18)

 // 6. Trailhead Ranger Signboard beside Tower Base at (3.2, 5.2)!
 const sx=3.2,sz=5.2,sy=ground(sx,sz)
 addBox(woodParts,.14,2.10,.14,sx-1.05,sy+1.05,sz,0x5a4e40)
 addBox(woodParts,.14,2.10,.14,sx+1.05,sy+1.05,sz,0x5a4e40)
 addBox(paintParts,2.46,.14,.24,sx,sy+2.14,sz,0x375240)
 const signTex=makeCanvasTex(512,256,(ctx,BW,BH)=>{
  ctx.fillStyle='#f2ece0';ctx.fillRect(0,0,BW,BH)
  ctx.strokeStyle='#2c4635';ctx.lineWidth=8;ctx.strokeRect(8,8,BW-16,BH-16)
  ctx.fillStyle='#1f3528';ctx.font='bold 29px Georgia,serif';ctx.textAlign='center'
  ctx.fillText('POSTE DE GUET WOLSELEY',BW/2,52)
  ctx.font='bold 20px Georgia,serif';ctx.fillStyle='#3b5a46'
  ctx.fillText('ONTARIO FORESTRY FIRE-LOOKOUT',BW/2,88)
  ctx.fillStyle='#2e2a24';ctx.font='19px Georgia,serif'
  ctx.fillText('ELEVATION 22 M · TOWER 13 M',BW/2,142)
  ctx.fillText('HELIOGRAPH LINK TO DAOUST RIDGE',BW/2,178)
  ctx.fillStyle='#564e44';ctx.font='italic 17px Georgia,serif'
  ctx.fillText('Keep campfires inside granite ring & food in cache',BW/2,220)
 })
 const signMat=new T.MeshStandardMaterial({map:signTex,roughness:.84})
 const signGeo=new T.BoxGeometry(2.08,1.06,.08)
 const signMesh=new T.Mesh(signGeo,signMat)
 signMesh.position.set(sx,sy+1.46,sz)
 host.add(signMesh)
 disposables.push(signTex,signMat,signGeo)

 const cupDayCol=new T.Color(0x98b4c4),cupEveCol=new T.Color(0xffe6a8)
 const cupGlowMat=new T.MeshStandardMaterial({
  color:cupDayCol.clone(),emissive:0xffad42,emissiveIntensity:.05,roughness:.18,metalness:.20,vertexColors:true
 })
 const woodMesh=new T.Mesh(mergeParts(woodParts),sharedTamarackMat())
 const graniteMesh=new T.Mesh(mergeParts(graniteParts),sharedGraniteBlockMat())
 const paintMesh=new T.Mesh(mergeParts(paintParts),sharedPaintedWoodMat())
 const roofMesh=new T.Mesh(mergeParts(roofParts),sharedMossyShakeMat())
 const ironMesh=new T.Mesh(mergeParts(ironParts),sharedIronMat())
 const brassMesh=new T.Mesh(mergeParts(brassParts),sharedBrassMat())
 const glowMesh=new T.Mesh(mergeParts(glowParts),cupGlowMat)
 for(const m of [woodMesh,graniteMesh,paintMesh,roofMesh])m.castShadow=m.receiveShadow=true
 host.add(woodMesh,graniteMesh,paintMesh,roofMesh,ironMesh,brassMesh,glowMesh)
 disposables.push(
  woodMesh.geometry,graniteMesh.geometry,paintMesh.geometry,roofMesh.geometry,
  ironMesh.geometry,brassMesh.geometry,glowMesh.geometry,cupGlowMat
 )

 // 7. Warm Evening Ground Glow Pools & Soft burning() Beacon/Lantern Halos!
 const glowPoolTex=makeCanvasTex(128,128,(ctx,W,H)=>{
  const grad=ctx.createRadialGradient(W/2,H/2,4,W/2,H/2,W/2)
  grad.addColorStop(0,'rgba(255,170,68,0.84)')
  grad.addColorStop(.48,'rgba(255,126,42,0.38)')
  grad.addColorStop(1,'rgba(255,88,20,0)')
  ctx.fillStyle=grad;ctx.fillRect(0,0,W,H)
 })
 const glowPoolMat=new T.MeshBasicMaterial({
  map:glowPoolTex,transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending
 })
 const glowPoolGeos=[]
 for(const [px,pz,pw,pd] of [
  [fx,fz,12.0,12.0],    // Birch campfire warm amber clearing pool!
  [3.4,3.2,9.5,9.5],    // Tower base lantern pool
  [-6.2,3.8,9.5,9.5],   // Cruiser's Shelter veranda lantern
  [-8.5,-5.5,8.5,8.5]   // Survey tent glow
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
  ['halo',0,cy+1.82,0,3.2,1.6], // High cupola evening beacon visible across French River pines!
  ['halo',3.4,ground(3.4,3.2)+2.95,3.2,1.25,.85],
  ['wick',3.4,ground(3.4,3.2)+2.93,3.2,.11,.17],
  ['halo',-6.2,ground(-6.2,3.8)+2.95,3.8,1.25,.85],
  ['wick',-6.2,ground(-6.2,3.8)+2.93,3.8,.11,.17]
 ])
 haloMesh.visible=false
 host.add(haloMesh)

 const fireLight={x:fx,y:fy+1.55,z:fz,colour:0xff8830,power:28,reach:24,on:g2=>(g2?.day??1)<.78?1:0}
 const cupLight={x:0,y:cy+1.85,z:0,colour:0xffc264,power:26,reach:32,on:g2=>(g2?.day??1)<.74?1:0}
 const campLight={x:-4.5,y:ground(-4.5,2.5)+3.2,z:2.5,colour:0xffb858,power:16,reach:22,on:g2=>(g2?.day??1)<.74?1:0}
 kit.lights.push(fireLight,cupLight,campLight)

 let flashUntil=0
 if(kit.onEvent){
  kit.onEvent(ev=>{
   const id=ev?.id||ev?.doing||''
   if(id==='flash-heliograph')flashUntil=performance.now()*.001+18
  })
 }

 const company=makeLookoutCompany(kit)

 onKitTurn(kit,env=>{
  const wTime=env?.g?.w?.time??env?.t??0
  const now=performance.now()*.001
  const fBoost=max(0,min(1,(flashUntil-now)/18))
  const night=env?.night!=null?env.night:max(0,min(1,1-(env?.day??1)*1.4))
  const st=wolseleyLookoutState(wTime,fBoost)

  // Turn brass heliograph mirror & swing red-and-white wind-vane pennant atop cupola!
  helioPivot.rotation.y=st.mirrorYaw
  helioMat.emissiveIntensity=.45+st.mirrorGlint*1.65
  vanePivot.rotation.y=st.vaneYaw

  // Breathe campfire coals, cupola glass lamp & spruce-tea billy steam
  coalMat.emissiveIntensity=(.58+st.fireGlow*.48)*(1+night*.40)
  const cupWarm=min(1,night*1.35+fBoost*.75)
  cupGlowMat.color.lerpColors(cupDayCol,cupEveCol,cupWarm)
  cupGlowMat.emissiveIntensity=.04+night*1.75+fBoost*.75
  fireLight.power=24+st.fireGlow*8
  const eveGlow=night>.10?min(1,(night-.10)/.35):0
  glowPoolMat.opacity=.64*eveGlow*(.86+.14*sin(wTime*2.8))
  yardGlowMesh.visible=eveGlow>.04
  haloMesh.visible=eveGlow>.05

  for(const p of steamPuffs){
   const u=(wTime*.17+p.phase)%1
   p.sp.position.set(fx+u*1.1+sin(wTime*.8+p.phase*7)*.22,fy+1.25+u*3.2,fz+u*.65)
   const sc=.65+u*1.65
   p.sp.scale.set(sc,sc,1)
   p.sm.opacity=sin(u*PI)*.38*(1-night*.18)
  }

  company.update(env)
 })

 onKitClose(kit,()=>{
  company.dispose()
  campFire.geometry?.dispose?.();campFire.material?.dispose?.()
  haloMesh.geometry?.dispose?.();haloMesh.material?.dispose?.()
  for(const p of steamPuffs)p.sm.dispose()
  for(const d of disposables)d.dispose?.()
 })
}

// Cheap distant LOD stand-in (<= 3 draws via shared Mason; unmistakable 13 m tower!)
export function distantWolseleyBushLookout(b,s){
 if(s.id!==LOOKOUT_ID)return
 const m=b.at(0,0,0,0)
 m.box('oak',0x7a6a58,0,5.2,0,2.8,10.2,2.8)
 m.box('oak',0x375240,0,11.6,0,3.4,2.8,3.4)
}

registerBuilding('wolseley-cruiser-shelter',drawCruiserShelter)
registerBuilding('wolseley-cache-shed',drawProvisionCache)
registerProp('wolseley-lookout-tower',drawWolseleyLookoutTower)
