// Bespoke WebGPU colour art for Wolseley Bush-Cruiser Lookout & Shelter
// ("Poste de Guet de Wolseley") on French River SW ridge (-42850, 14700):
// - Climbable 13.2 m braced-tamarack Ontario Forestry fire-lookout tower with
//   wide walkable 10 m catwalk balcony, glass-walled forest-green & cream
//   alidade cupola, pedestal-mounted turning brass heliograph mirror on the SE
//   catwalk corner, visible distant Daoust Ridge Morse reply-flash across the
//   eastern pines, swinging wind-vane pennant & evening beacon halo
// - Enterable low mossy saddle-notched white-pine log Cruiser's Shelter with
//   cantilevered overhanging gable purlin eave (zero porch posts, zero roof
//   signboard, real pineLogs.js furrowed bark & ringed sawn log ends)
// - Elevated bear-proof stilt Provision Cache with furrowed pine stilts,
//   flared tin bear-collars & leaning wooden ladder ("Dépôt de Ravitaillement")
// - Waxed-canvas bush-surveyor's wall tent with map table & brass transit tripod
// - Cedar portage canoe rack cradling two weathered cedar-and-canvas Prospector
//   bush canoes with curved gunwales, visible interior cedar ribs & thwarts,
//   canvas seams, portage scuffs, brass stem bands, dull barn-red & spruce-green
// - Stone-ringed graniteMasonry birch campfire with live 5-arg burning(blaze)
//   fire & hanging spruce-tea billy-pot + shared yard.js pine-duff ground
// - Bare forestry survey blaze-post with small brass marker (zero long-text boards)
// - 12-worker midday / 6-worker evening throng using 100% real propGrips props.
import * as T from 'three'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import {LOOKOUT_ID,wolseleyLookoutState} from '../../shared/settle/wolseleyBushLookout.js'
import {registerBuilding,registerProp} from './registry.js'
import {burning,blaze} from '../flames.js'
import {yardApron,yardMaterial,yardPool} from './yard.js'
import {whitePineLogMaterials,addPineLog} from './pineLogs.js'
import {graniteMasonry} from '../webgpu/stonework.js'

const {sin,cos,abs,min,max,hypot,atan2,pow,PI}=Math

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

function addGableRoof(list,W,D,roofH,cx,baseY,cz,hex,overhang=.46,frontExtra=0){
 const hw=W/2+overhang
 const slopeLen=hypot(hw,roofH)+.12
 const angle=atan2(roofH,hw)
 const midX=hw/2,midY=baseY+roofH/2+.05
 const fullD=D+overhang*2+frontExtra
 const zShift=cz+frontExtra/2
 addBox(list,slopeLen,.14,fullD,cx-midX,midY,zShift,hex,0,0,angle,2.2)
 addBox(list,slopeLen,.14,fullD,cx+midX,midY,zShift,hex,0,0,-angle,2.2)
 addBox(list,.22,.18,fullD+.12,cx,baseY+roofH+.08,zShift,0x3c4438,0,0,0,2.2)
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

// Distinct Bush-Lookout Materials (moss-chinked logs, mossy cedar shakes,
// waxed canvas tent, weathered painted-canvas canoe duck; shared pineLogs & graniteMasonry!)
let _saddleLogMat=null
function sharedSaddleLogMat(){
 if(_saddleLogMat)return _saddleLogMat
 const rng=makeRng(9501)
 const tex=makeCanvasTex(512,512,(ctx,W,H)=>{
  ctx.fillStyle='#7e7468'
  ctx.fillRect(0,0,W,H)
  const courses=8,ch=H/courses
  for(let r=0;r<courses;r++){
   const y=r*ch
   const g=ctx.createLinearGradient(0,y,0,y+ch)
   g.addColorStop(0,'rgba(210,202,190,0.20)')
   g.addColorStop(.45,'rgba(126,116,104,0.06)')
   g.addColorStop(.84,'rgba(40,36,30,0.38)')
   g.addColorStop(1,'rgba(154,162,130,0.72)')
   ctx.fillStyle=g
   ctx.fillRect(0,y,W,ch)
   for(let k=0;k<36;k++){
    ctx.fillStyle=rng()<.5?'rgba(44,39,34,0.24)':'rgba(192,184,170,0.16)'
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
 const tex=makeCanvasTex(512,512,(ctx,W,H)=>{
  ctx.fillStyle='#56584e'
  ctx.fillRect(0,0,W,H)
  const rows=14,rh=H/rows
  for(let r=0;r<rows;r++){
   let x=(r%2)*18
   while(x<W){
    const sw=26+rng()*20
    const moss=rng()<.34
    if(moss){
     const v=74+((rng()*28)|0)
     ctx.fillStyle=`rgb(${v-16},${v+14},${v-22})`
    }else{
     const v=76+((rng()*28)|0)
     ctx.fillStyle=`rgb(${v+4},${v},${v-6})`
    }
    ctx.fillRect(x,r*rh,sw-2,rh-2)
    ctx.fillStyle='rgba(20,22,18,0.42)'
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
  for(let i=0;i<2400;i++){
   ctx.fillStyle=rng()<.5?'rgba(148,138,118,0.14)':'rgba(252,248,236,0.14)'
   ctx.fillRect(rng()*W,rng()*H,3+rng()*5,2)
  }
  for(let x=64;x<W;x+=128){
   ctx.fillStyle='rgba(110,100,84,0.26)'
   ctx.fillRect(x,0,3,H)
  }
  const g=ctx.createLinearGradient(0,H*.76,0,H)
  g.addColorStop(0,'rgba(88,78,64,0)')
  g.addColorStop(1,'rgba(78,68,54,0.34)')
  ctx.fillStyle=g;ctx.fillRect(0,H*.76,W,H*.24)
 },[1,1])
 _canvasMat=new T.MeshStandardMaterial({map:tex,roughness:.92,metalness:.02,side:T.DoubleSide,vertexColors:true})
 return _canvasMat
}

// Weathered painted #8 canvas-duck bush canoe material (U = girth, V = length):
// 26 subtle transverse cedar-rib impressions, stitched longitudinal canvas seams,
// granite portage scrape-scuffs & dark spruce-pitch repair patches (ZERO plastic shine!)
let _canoeCanvasMat=null
function sharedCanoeCanvasMat(){
 if(_canoeCanvasMat)return _canoeCanvasMat
 const rng=makeRng(9577)
 const tex=makeCanvasTex(512,512,(ctx,W,H)=>{
  ctx.fillStyle='#d8d2c8'
  ctx.fillRect(0,0,W,H)

  // Matte woven #8 canvas duck cloth grain + brush strokes
  for(let i=0;i<4200;i++){
   const x=rng()*W,y=rng()*H
   ctx.fillStyle=rng()<.5?'rgba(42,38,34,0.08)':'rgba(250,246,238,0.08)'
   ctx.fillRect(x,y,2+rng()*6,1.5+rng()*3)
  }

  // 26 transverse bent-cedar rib impressions telegraphing softly through stretched canvas
  const ribs=26,step=H/ribs
  for(let r=0;r<ribs;r++){
   const y=r*step
   const rg=ctx.createLinearGradient(0,y,0,y+step)
   rg.addColorStop(0,'rgba(28,24,20,0.22)')
   rg.addColorStop(.18,'rgba(248,244,234,0.18)')
   rg.addColorStop(.52,'rgba(128,124,118,0)')
   rg.addColorStop(.86,'rgba(28,24,20,0.16)')
   rg.addColorStop(1,'rgba(28,24,20,0.22)')
   ctx.fillStyle=rg
   ctx.fillRect(0,y,W,step)
  }

  // Longitudinal stitched canvas overlap seams along bilges + keel wear strip
  for(const sx of [W*.24,W*.50,W*.76]){
   ctx.fillStyle='rgba(36,30,24,0.34)'
   ctx.fillRect(sx-2,0,3.5,H)
   ctx.fillStyle='rgba(242,236,224,0.22)'
   ctx.fillRect(sx+1.5,0,2,H)
   // Fine canvas stitch ticks along bilge seams
   ctx.fillStyle='rgba(28,22,18,0.38)'
   for(let y=4;y<H;y+=9)ctx.fillRect(sx-1,y,2.5,4)
  }

  // Subtle mineral waterline tide-line near the upper gunwale edges (U near 0.14 & 0.86)
  for(const wx of [W*.13,W*.87]){
   const wg=ctx.createLinearGradient(wx-18,0,wx+18,0)
   wg.addColorStop(0,'rgba(218,212,198,0)')
   wg.addColorStop(.5,'rgba(218,212,198,0.26)')
   wg.addColorStop(1,'rgba(218,212,198,0)')
   ctx.fillStyle=wg;ctx.fillRect(wx-18,0,36,H)
  }

  // Granite portage rock-scrape scuffs exposing pale primed canvas along bilges & keel!
  for(let i=0;i<38;i++){
   const ux=(.22+rng()*.56)*W
   const uy=(.10+rng()*.80)*H
   const len=12+rng()*46
   const ang=(rng()-.5)*.45
   ctx.save()
   ctx.translate(ux,uy);ctx.rotate(ang)
   ctx.fillStyle=rng()<.68?'rgba(232,224,206,0.52)':'rgba(196,184,164,0.44)'
   ctx.fillRect(-2,-len/2,2.2+rng()*4.2,len)
   ctx.restore()
  }

  // Four dark spruce-pitch / marine-glue repair patches on the worn bottom
  for(let i=0;i<5;i++){
   const px=(.30+rng()*.40)*W
   const py=(.16+rng()*.68)*H
   const rw=8+rng()*14,rh=14+rng()*24
   ctx.fillStyle='rgba(44,34,24,0.58)'
   ctx.beginPath()
   ctx.ellipse(px,py,rw,rh,(rng()-.5)*.6,0,PI*2)
   ctx.fill()
  }
 })
 _canoeCanvasMat=new T.MeshStandardMaterial({
  map:tex,roughness:.90,metalness:.01,side:T.DoubleSide,vertexColors:true
 })
 return _canoeCanvasMat
}

// Builds one realistic upturned cedar-and-canvas Prospector bush canoe:
// lofted double-ended hull with sharp curved stems, curved ash gunwale rails,
// exterior hardwood keel, brass stem bang-bands, visible interior bent cedar
// ribs, carrying thwarts/yoke, and bow/stern cedar decks!
function addBushCanoe(canvasParts,woodParts,brassParts,{cx,cy,cz,hullCol,seed=1}){
 const L=4.92,halfL=L/2,maxHalfB=.44,maxDepth=.40
 const nU=16,nV=24

 const halfBeam=s=>maxHalfB*pow(max(0,1-s*s),.56)
 const gunwaleY=s=>.075*(1-s*s)
 const stemProf=s=>pow(max(0,1-pow(abs(s),4.4)),.36)
 const hullPt=(u,s)=>{
  const ang=(u-.5)*PI
  const hb=halfBeam(s)
  const tumble=1+.055*sin(u*PI)
  const x=sin(ang)*hb*tumble
  const y=gunwaleY(s)+maxDepth*stemProf(s)*pow(max(0,cos(ang)),.72)
  const z=s*halfL
  return [x,y,z]
 }

 // 1. Lofted canvas hull shell with clean (girth U, length V) UVs
 const verts=[],uvs=[]
 const grid=[]
 for(let iv=0;iv<=nV;iv++){
  const v=iv/nV,s=v*2-1
  const row=[]
  for(let iu=0;iu<=nU;iu++){
   const u=iu/nU
   const p=hullPt(u,s)
   row.push({p:[cx+p[0],cy+p[1],cz+p[2]],u,v})
  }
  grid.push(row)
 }
 const pushTri=(a,b,c)=>{
  verts.push(...a.p,...b.p,...c.p)
  uvs.push(a.u,a.v,b.u,b.v,c.u,c.v)
 }
 for(let iv=0;iv<nV;iv++){
  for(let iu=0;iu<nU;iu++){
   const a=grid[iv][iu],b=grid[iv+1][iu],c=grid[iv][iu+1],d=grid[iv+1][iu+1]
   pushTri(a,b,c)
   pushTri(c,b,d)
  }
 }
 const hullGeo=new T.BufferGeometry()
 hullGeo.setAttribute('position',new T.BufferAttribute(new Float32Array(verts),3))
 hullGeo.setAttribute('uv',new T.BufferAttribute(new Float32Array(uvs),2))
 hullGeo.computeVertexNormals()
 addPart(canvasParts,hullGeo,hullCol)

 // 2. Prominent curved steamed-ash gunwale rails tracing the sheerline bow-to-stern!
 const gSteps=14
 for(const side of [-1,1]){
  for(let i=0;i<gSteps;i++){
   const s0=(i/gSteps)*2-1,s1=((i+1)/gSteps)*2-1
   const p0=[cx+side*(halfBeam(s0)+.014),cy+gunwaleY(s0)+.012,cz+s0*halfL]
   const p1=[cx+side*(halfBeam(s1)+.014),cy+gunwaleY(s1)+.012,cz+s1*halfL]
   addPart(woodParts,beamGeo(p0,p1,.026,.026,6),0xbfa06e)
  }
 }

 // 3. Raised exterior hardwood keel strip + curved brass bow & stern stem bang-bands!
 for(let i=0;i<nV;i++){
  const s0=(i/nV)*2-1,s1=((i+1)/nV)*2-1
  const q0=hullPt(.5,s0),q1=hullPt(.5,s1)
  const p0=[cx+q0[0],cy+q0[1]+.012,cz+q0[2]]
  const p1=[cx+q1[0],cy+q1[1]+.012,cz+q1[2]]
  const isStem=abs((s0+s1)*.5)>.76
  if(isStem){
   addPart(brassParts,beamGeo(p0,p1,.018,.018,6),0xd2ad52)
  }else{
   addPart(woodParts,beamGeo(p0,p1,.022,.022,6),0x98784e)
  }
 }

 // 4. Visible upturned interior bent honey-cedar ribs (15 curved arches inside hull!)
 const ribCount=15
 for(let r=0;r<ribCount;r++){
  const s=-.80+(r/(ribCount-1))*1.60
  const ribSegs=6
  for(let k=0;k<ribSegs;k++){
   const u0=.06+(k/ribSegs)*.88,u1=.06+((k+1)/ribSegs)*.88
   const q0=hullPt(u0,s),q1=hullPt(u1,s)
   const p0=[cx+q0[0]*.93,cy+q0[1]-.026,cz+q0[2]]
   const p1=[cx+q1[0]*.93,cy+q1[1]-.026,cz+q1[2]]
   addPart(woodParts,beamGeo(p0,p1,.014,.014,5),0xc6a066)
  }
 }

 // 5. Three ash cross-thwarts (including centre portage yoke) & cedar bow/stern decks!
 for(const s of [-.56,0,.56]){
  const hb=halfBeam(s)
  const ty=cy+gunwaleY(s)+.038
  const wThwart=s===0?.095:.055
  addBox(woodParts,hb*1.92,.026,wThwart,cx,ty,cz+s*halfL,0xb6925c)
 }
 for(const sign of [-1,1]){
  const sDeck=sign*.84
  addBox(woodParts,halfBeam(sDeck)*1.55,.025,.42,cx,cy+gunwaleY(sDeck)+.028,cz+sDeck*halfL,0xa88452)
 }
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

// Golden 4-ray sunburst star texture for the heliograph mirror glint & distant Daoust Ridge Morse reply
function makeHelioStarTex(){
 return makeCanvasTex(128,128,(ctx,W,H)=>{
  const cx=W/2,cy=H/2
  const grad=ctx.createRadialGradient(cx,cy,2,cx,cy,W*.48)
  grad.addColorStop(0,'rgba(255,252,226,1)')
  grad.addColorStop(.22,'rgba(255,222,118,0.88)')
  grad.addColorStop(.55,'rgba(255,180,64,0.30)')
  grad.addColorStop(1,'rgba(255,160,40,0)')
  ctx.fillStyle=grad
  ctx.fillRect(0,0,W,H)
  ctx.strokeStyle='rgba(255,248,208,0.92)'
  ctx.lineWidth=3.5
  ctx.beginPath()
  ctx.moveTo(cx,6);ctx.lineTo(cx,H-6)
  ctx.moveTo(6,cy);ctx.lineTo(W-6,cy)
  ctx.stroke()
  ctx.strokeStyle='rgba(255,236,164,0.55)'
  ctx.lineWidth=2
  ctx.beginPath()
  ctx.moveTo(22,22);ctx.lineTo(W-22,H-22)
  ctx.moveTo(W-22,22);ctx.lineTo(22,H-22)
  ctx.stroke()
 })
}

// Shared yard.js Ground Blending (pine-needle duff, crushed ridge-gravel
// footpaths, campfire charcoal ring & merged rainwater yardPools!)
function buildLookoutClearing(host,ground,disposables){
 const rng=makeRng(9601)
 const tex=makeCanvasTex(512,512,(ctx,W,H)=>{
  ctx.fillStyle='#5c5646'
  ctx.fillRect(0,0,W,H)
  for(let i=0;i<6000;i++){
   const pick=rng()
   ctx.fillStyle=pick<.36?'rgba(62,74,48,0.34)'
    :pick<.70?'rgba(104,88,68,0.30)'
    :'rgba(148,136,116,0.24)'
   ctx.fillRect(rng()*W,rng()*H,2+rng()*4,1.5+rng()*3)
  }
  const toU=x=>((x+14)/28)*W
  const toV=z=>((z+14)/28)*H
  ctx.strokeStyle='rgba(128,116,96,0.52)'
  ctx.lineWidth=26
  ctx.lineCap='round'
  for(const [x0,z0,x1,z1] of [
   [-8.5,5.5,0,0],[0,0,4.2,-6.2],[0,0,-8.2,-5.5],[0,0,9.2,2.0],[4.2,-6.2,9.2,-6.2]
  ]){
   ctx.beginPath();ctx.moveTo(toU(x0),toV(z0));ctx.lineTo(toU(x1),toV(z1));ctx.stroke()
  }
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

// Custom Enterable Building 1: Abri des Forestiers
// Low mossy saddle-notched white-pine log bush shelter with cantilevered
// overhanging gable purlin eave (ZERO porch posts, ZERO roof-edge signboard,
// real whitePineLogMaterials furrowed bark & ringed sawn log ends!)
function drawCruiserShelter(kit,bldg,y){
 bldg._yard=null
 const W=7.2,D=5.4,hw=W/2,hd=D/2,wallH=2.34,roofH=2.08,plinthH=.18
 const frontOverhang=1.42
 const g=new T.Group()
 g.position.set(bldg.x,y,bldg.z)
 g.rotation.y=bldg.a||0
 const logParts=[],pineBark=[],pineEnd=[],woodParts=[],roofParts=[],ironParts=[],paintParts=[],glowParts=[],brassParts=[],graniteParts=[]

 const doorX=-.48,doorW=1.18,doorH=1.96
 for(const sx of [-hw+.28,hw-.28]){
  for(const sz of [-hd+.28,hd-.28]){
   addBox(graniteParts,.78,.32,.78,sx,plinthH-.06,sz,0x787068,0,0,0,1.2)
  }
 }
 addBox(graniteParts,1.65,.14,1.05,doorX,.07,hd+.42,0x827970,0,0,0,1.2)
 addBox(woodParts,W+.08,.16,D+.08,0,plinthH-.02,0,0x7c6e5c)

 addBox(logParts,W,wallH,.34,0,plinthH+wallH/2,-hd+.17,0xebe5db,0,0,0,2.2)
 addBox(logParts,.34,wallH,D,-hw+.17,plinthH+wallH/2,0,0xe4ded4,0,0,0,2.2)
 addBox(logParts,.34,wallH,D,hw-.17,plinthH+wallH/2,0,0xe4ded4,0,0,0,2.2)
 const leftW=(doorX-doorW/2)-(-hw)
 const rightW=hw-(doorX+doorW/2)
 addBox(logParts,leftW,wallH,.34,-hw+leftW/2,plinthH+wallH/2,hd-.17,0xeee8de,0,0,0,2.2)
 addBox(logParts,rightW,wallH,.34,hw-rightW/2,plinthH+wallH/2,hd-.17,0xeee8de,0,0,0,2.2)
 addBox(logParts,doorW+.22,wallH-doorH,.34,doorX,plinthH+doorH+(wallH-doorH)/2,hd-.17,0xebe5db,0,0,0,2.2)

 for(let c=0;c<7;c++){
  const ly=plinthH+.20+c*.33
  const bTint=c%2?0xe2dcd2:0xd4cec4
  addPineLog(pineBark,pineEnd,{len:W+.96,r0:.15,r1:.14,x:0,y:ly,z:-hd+.17,rz:PI/2,seg:9,barkTint:bTint,seed:5410+c})
  if(ly<plinthH+doorH-.04){
   const segL=leftW+.42
   const segR=rightW+.42
   addPineLog(pineBark,pineEnd,{len:segL,r0:.15,r1:.14,x:-hw-.42+segL/2,y:ly,z:hd-.17,rz:PI/2,seg:9,barkTint:bTint,seed:5420+c})
   addPineLog(pineBark,pineEnd,{len:segR,r0:.15,r1:.14,x:hw+.42-segR/2,y:ly,z:hd-.17,rz:PI/2,seg:9,barkTint:bTint,seed:5430+c})
  }else{
   addPineLog(pineBark,pineEnd,{len:W+.96,r0:.15,r1:.14,x:0,y:ly,z:hd-.17,rz:PI/2,seg:9,barkTint:bTint,seed:5440+c})
  }
  for(const sx of [-hw+.17,hw-.17]){
   addPineLog(pineBark,pineEnd,{len:D+.92,r0:.15,r1:.14,x:sx,y:ly+.13,z:0,rx:PI/2,seg:9,barkTint:bTint,seed:5450+c+(sx>0?11:0)})
  }
 }

 // Cantilevered overhanging white-pine ridge & eave roof purlins (ZERO porch posts!)
 const purlinLen=D+frontOverhang+1.05
 const purlinZ=frontOverhang/2
 addPineLog(pineBark,pineEnd,{len:purlinLen,r0:.15,r1:.14,x:0,y:plinthH+wallH+roofH-.06,z:purlinZ,rx:PI/2,seg:9,barkTint:0xdcd5ca,seed:5471})
 for(const sx of [-hw+.22,hw-.22]){
  addPineLog(pineBark,pineEnd,{len:purlinLen,r0:.14,r1:.13,x:sx,y:plinthH+wallH+.02,z:purlinZ,rx:PI/2,seg:9,barkTint:0xd6cfc4,seed:5472+(sx>0?5:0)})
  addPart(woodParts,beamGeo([sx,plinthH+wallH-.86,hd-.02],[sx,plinthH+wallH-.04,hd+1.08],.085,.085,7),0x726454)
 }
 for(const sx of [-hw*.52,hw*.52]){
  addPineLog(pineBark,pineEnd,{len:purlinLen,r0:.12,r1:.11,x:sx,y:plinthH+wallH+roofH*.50,z:purlinZ,rx:PI/2,seg:8,barkTint:0xdad3c8,seed:5479+(sx>0?5:0)})
 }

 addBox(paintParts,.13,doorH,.38,doorX-doorW/2-.05,plinthH+doorH/2,hd-.16,0x375240)
 addBox(paintParts,.13,doorH,.38,doorX+doorW/2+.05,plinthH+doorH/2,hd-.16,0x375240)
 addBox(paintParts,doorW+.26,.14,.38,doorX,plinthH+doorH+.06,hd-.16,0x375240)
 addBox(paintParts,doorW-.06,doorH-.06,.08,doorX+doorW/2-.16,plinthH+doorH/2,hd-.68,0x3e5c48,.92)

 addBox(woodParts,1.18,.08,.30,1.52,plinthH+.88,hd+.18,0x86745c)
 addPart(woodParts,beamGeo([1.05,plinthH+.58,hd+.02],[1.05,plinthH+.86,hd+.28],.04,.04,6),0x72624c)
 addPart(woodParts,beamGeo([1.98,plinthH+.58,hd+.02],[1.98,plinthH+.86,hd+.28],.04,.04,6),0x72624c)
 addCyl(brassParts,.09,.09,.04,1.35,plinthH+.94,hd+.18,0xd8b252,10)
 addCyl(brassParts,.09,.09,.04,1.68,plinthH+.94,hd+.18,0xd8b252,10)

 addGableTriangles(logParts,W,D,roofH,0,plinthH+wallH,0,0xe0dad0)
 addGableRoof(roofParts,W,D,roofH,0,plinthH+wallH,0,0x8c9880,.52,frontOverhang)
 addCyl(ironParts,.14,.15,2.35,-1.75,plinthH+wallH+roofH+.34,-.35,0x2a2c30,10)
 addCyl(ironParts,.25,.14,.15,-1.75,plinthH+wallH+roofH+1.54,-.35,0x24262a,10)

 addBox(woodParts,2.0,.48,.96,1.72,plinthH+.24,-.82,0x7e6d5a)
 addBox(paintParts,1.88,.16,.86,1.72,plinthH+.54,-.82,0x4a5e4c)
 addBox(ironParts,.82,.72,.68,-1.75,plinthH+.36,-.35,0x282a2e)

 addBox(paintParts,.90,.82,.14,1.72,plinthH+1.52,hd-.02,0x375240)
 addBox(glowParts,.72,.64,.06,1.72,plinthH+1.52,hd+.04,0xffd686)
 addBox(paintParts,.045,.66,.08,1.72,plinthH+1.52,hd+.06,0x2e4636)
 addBox(paintParts,.74,.045,.08,1.72,plinthH+1.52,hd+.06,0x2e4636)

 addBox(paintParts,.14,.92,.96,hw+.02,plinthH+1.38,-.25,0x375240)
 addBox(glowParts,.06,.74,.78,hw+.07,plinthH+1.38,-.25,0xffd686)
 addBox(paintParts,.08,.76,.045,hw+.08,plinthH+1.38,-.25,0x2e4636)
 addBox(paintParts,.08,.045,.80,hw+.08,plinthH+1.38,-.25,0x2e4636)

 const pineMats=whitePineLogMaterials()
 const glowMat=new T.MeshStandardMaterial({
  color:0xffe4a4,emissive:0xffad42,emissiveIntensity:.34,roughness:.35,vertexColors:true
 })
 const logMesh=new T.Mesh(mergeParts(logParts),sharedSaddleLogMat())
 const barkMesh=new T.Mesh(mergeParts(pineBark),pineMats.bark)
 const endMesh=new T.Mesh(mergeParts(pineEnd),pineMats.end)
 const woodMesh=new T.Mesh(mergeParts(woodParts),sharedTamarackMat())
 const roofMesh=new T.Mesh(mergeParts(roofParts),sharedMossyShakeMat())
 const paintMesh=new T.Mesh(mergeParts(paintParts),sharedPaintedWoodMat())
 const graniteMesh=new T.Mesh(mergeParts(graniteParts),graniteMasonry({coursed:false,vertexColors:true}))
 const ironMesh=new T.Mesh(mergeParts(ironParts),sharedIronMat())
 const brassMesh=new T.Mesh(mergeParts(brassParts),sharedBrassMat())
 const glowMesh=new T.Mesh(mergeParts(glowParts),glowMat)
 for(const m of [logMesh,barkMesh,endMesh,woodMesh,roofMesh,paintMesh,graniteMesh])m.castShadow=m.receiveShadow=true
 g.add(logMesh,barkMesh,endMesh,woodMesh,roofMesh,paintMesh,graniteMesh,ironMesh,brassMesh,glowMesh)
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
   p.sp.position.set(-1.75+u*1.5,plinthH+wallH+roofH+1.72+u*3.2,-.35+u*.6)
   const sc=.55+u*1.45
   p.sp.scale.set(sc,sc,1)
   p.sm.opacity=sin(u*PI)*.25*(1-night*.22)
  }
 })

 onKitClose(kit,()=>{
  logMesh.geometry.dispose();barkMesh.geometry.dispose();endMesh.geometry.dispose()
  woodMesh.geometry.dispose();roofMesh.geometry.dispose();graniteMesh.geometry.dispose()
  paintMesh.geometry.dispose();ironMesh.geometry.dispose();brassMesh.geometry.dispose()
  glowMesh.geometry.dispose();glowMat.dispose();smokeTex.dispose()
  for(const p of pipePuffs)p.sm.dispose()
 })
}

// Custom Building 2: Dépôt de Ravitaillement (Elevated Bear-Proof Stilt Cache!)
function drawProvisionCache(kit,bldg,y){
 bldg._yard=null
 const W=3.6,D=3.2,hw=W/2,hd=D/2,stiltH=1.95,wallH=2.15,roofH=1.45
 const g=new T.Group()
 g.position.set(bldg.x,y,bldg.z)
 g.rotation.y=bldg.a||0
 const woodParts=[],pineBark=[],pineEnd=[],tinParts=[],paintParts=[],roofParts=[]

 let idx=0
 for(const sx of [-hw+.35,hw-.35]){
  for(const sz of [-hd+.35,hd-.35]){
   addPineLog(pineBark,pineEnd,{len:stiltH+.20,r0:.15,r1:.13,x:sx,y:stiltH/2-.06,z:sz,seg:9,barkTint:0xdcd4c8,seed:5510+(idx++),caps:'top'})
   addCyl(tinParts,.16,.38,.36,sx,stiltH*.58,sz,0xb4bac0,12)
  }
 }
 addBox(woodParts,W+.40,.18,D+1.15,0,stiltH,.35,0xb6a690)
 addBox(woodParts,W,wallH,.22,0,stiltH+wallH/2,-hd+.11,0xd4c6b0)
 addBox(woodParts,.22,wallH,D,-hw+.11,stiltH+wallH/2,0,0xcebfa8)
 addBox(woodParts,.22,wallH,D,hw-.11,stiltH+wallH/2,0,0xcebfa8)
 addBox(woodParts,W,wallH,.22,0,stiltH+wallH/2,hd-.11,0xd8cab4)
 for(const sx of [-hw-.01,hw+.01]){
  for(const sz of [-hd-.01,hd+.01])addBox(paintParts,.14,wallH,.14,sx,stiltH+wallH/2,sz,0xe6dec8)
 }
 addBox(paintParts,1.26,1.80,.10,0,stiltH+.92,hd+.01,0xe6dec8)
 addBox(paintParts,1.08,1.64,.12,0,stiltH+.92,hd+.03,0x375240)
 addGableTriangles(woodParts,W,D,roofH,0,stiltH+wallH,0,0xcebfa8)
 addGableRoof(roofParts,W,D+1.05,roofH,0,stiltH+wallH,.32,0x929c88,.38)

 for(const lx of [-.34,.34]){
  addPart(woodParts,beamGeo([lx,0,hd+1.78],[lx,stiltH+.12,hd+.90],.042,.042,6),0x9c8668)
 }
 for(let r=1;r<=6;r++){
  const u=r/7
  addBox(woodParts,.72,.05,.06,0,u*(stiltH+.06),hd+1.78-u*.88,0xa69072)
 }

 const pineMats=whitePineLogMaterials()
 const woodMesh=new T.Mesh(mergeParts(woodParts),sharedTamarackMat())
 const barkMesh=new T.Mesh(mergeParts(pineBark),pineMats.bark)
 const endMesh=new T.Mesh(mergeParts(pineEnd),pineMats.end)
 const tinMesh=new T.Mesh(mergeParts(tinParts),sharedGalvTinMat())
 const paintMesh=new T.Mesh(mergeParts(paintParts),sharedPaintedWoodMat())
 const roofMesh=new T.Mesh(mergeParts(roofParts),sharedMossyShakeMat())
 for(const m of [woodMesh,barkMesh,endMesh,tinMesh,paintMesh,roofMesh])m.castShadow=m.receiveShadow=true
 g.add(woodMesh,barkMesh,endMesh,tinMesh,paintMesh,roofMesh)
 kit.root.add(g)

 onKitClose(kit,()=>{
  woodMesh.geometry.dispose();barkMesh.geometry.dispose();endMesh.geometry.dispose()
  tinMesh.geometry.dispose();paintMesh.geometry.dispose();roofMesh.geometry.dispose()
 })
}

<<<<<<< HEAD
// Hero Prop: 13.2 m Braced-Tamarack Fire-Lookout Tower, Answering Heliograph Cupola,
// Waxed-Canvas Survey Tent, Canoe Rack & Stone-Ringed Campfire
=======
// Throng Company: 12 midday bush-cruisers & rangers + 6 evening watch,
// using g.towns.throng + .put()/.hide()/.leave(), 100% real propGrips!
function makeLookoutCompany(kit){
 const s=kit.site
 const ground=kit.ground
 const slots=[]
 let built=false,released=false
 const specs=[
  {id:'wl-axe-1',role:'citizen',x:-5.4,z:12.4,a:-1.15,clip:'chop',prop:'axe',mode:'day'},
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

// Hero Prop: Climbable 13.2 m Braced-Tamarack Fire-Lookout Tower, Catwalk Heliograph,
// Waxed-Canvas Survey Tent, Ribbed Cedar-and-Canvas Bush Canoes & Campfire
>>>>>>> 23d62cfa
function drawWolseleyLookoutTower(kit){
 const ground=kit.ground
 const host=new T.Group()
 host.name='Wolseley Forestry Lookout Tower & Camp'
 kit.root.add(host)
 const disposables=[]

 // 1. Shared yard.js pine-needle clearing & merged granite rainwater puddles!
 buildLookoutClearing(host,ground,disposables)

 const woodParts=[],pineBark=[],pineEnd=[],graniteParts=[],paintParts=[],roofParts=[],ironParts=[],brassParts=[],glowParts=[],canoeCanvasParts=[]

 // 2. Climbable 13.2 m Ontario Forestry Braced-Tamarack Fire-Lookout Tower at (0, 0)!
 const baseY=ground(0,0)
 const H_DECK=10.0,rBot=2.45,rTop=1.52
 const corner=(sx,sz,u)=>{
  const r=rBot+(rTop-rBot)*u
  return [sx*r,baseY+u*H_DECK,sz*r]
 }
 const dirs=[[-1,-1],[1,-1],[1,1],[-1,1]]
 for(const [sx,sz] of dirs){
  const p0=corner(sx,sz,0),p1=corner(sx,sz,1)
  const gy=ground(p0[0],p0[2])
  addBox(graniteParts,.96,.62,.96,p0[0],gy+.22,p0[2],0x7e766e,0,0,0,1.4)
  addPart(woodParts,beamGeo([p0[0],gy+.38,p0[2]],p1,.17,.13,8),0x8a7964)
  addPart(ironParts,beamGeo([p0[0]*1.32,gy+.05,p0[2]*1.32],corner(sx,sz,.45),.018,.018,5),0x363a40)
 }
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

 // Wide Walkable 360-deg Catwalk Balcony Deck (5.30 x 5.30) & Railings at y = 10.0 m!
 const cy=baseY+H_DECK
 addBox(woodParts,5.30,.18,5.30,0,cy,0,0x887862)
 // Diagonal timber outrigger knee-brackets supporting the wider balcony overhang
 for(const [sx,sz] of dirs){
  addPart(woodParts,beamGeo(corner(sx,sz,.84),[sx*2.46,cy-.04,sz*2.46],.085,.075,6),0x786854)
 }
 for(let i=0;i<4;i++){
  const [ax,az]=dirs[i],[bx,bz]=dirs[(i+1)%4]
  addBox(paintParts,.12,1.12,.12,ax*2.54,cy+.60,az*2.54,0xe6dfc8)
  addBox(paintParts,.09,1.10,.09,(ax+bx)*1.27,cy+.59,(az+bz)*1.27,0xe6dfc8)
  addPart(paintParts,beamGeo([ax*2.54,cy+1.10,az*2.54],[bx*2.54,cy+1.10,bz*2.54],.055,.055,6),0xe6dfc8)
  addPart(paintParts,beamGeo([ax*2.54,cy+.58,az*2.54],[bx*2.54,cy+.58,bz*2.54],.04,.04,6),0xe6dfc8)
 }

 // Forest-Green & Cream Glass-Walled Observatory Cupola (3.02 x 3.02, y = 10.0..12.6 m)!
 const cupW=3.02,cupH=2.45
 addBox(paintParts,cupW,1.08,cupW,0,cy+.58,0,0x375240)
 addBox(paintParts,cupW+.12,.14,cupW+.12,0,cy+1.14,0,0xe8e0ca)
 addBox(paintParts,cupW+.12,.22,cupW+.12,0,cy+cupH,0,0x375240)
 for(const sx of [-cupW/2,0,cupW/2]){
  for(const sz of [-cupW/2,cupW/2]){
   addBox(paintParts,.12,1.28,.12,sx,cy+1.78,sz,0xe8e0ca)
  }
 }
 for(const sx of [-cupW/2,cupW/2]){
  addBox(paintParts,.12,1.28,.12,sx,cy+1.78,0,0xe8e0ca)
 }
 addBox(glowParts,cupW-.14,1.20,cupW-.14,0,cy+1.78,0,0xffffff)
 addCyl(brassParts,.48,.48,.08,0,cy+1.26,0,0xd6ae4e,12)

 // Hipped Pyramid Mossy-Shake Cupola Roof + Copper Lightning Rod
 const pyrGeo=new T.ConeGeometry(2.80,1.55,4)
 pyrGeo.rotateY(PI/4)
 pyrGeo.translate(0,cy+cupH+.82,0)
 addPart(roofParts,pyrGeo,0x8e9884)
 addCyl(brassParts,.035,.045,1.35,0,cy+cupH+2.10,0,0xd8a648,8)

 // Waist-High Turned-Oak & Brass Heliograph Pedestal + U-Yoke Cradle on SE Catwalk!
 const hx=2.22,hz=2.22,hy=cy+1.54
 addCyl(woodParts,.08,.11,1.14,hx,cy+.65,hz,0x7c664c,8)
 addCyl(brassParts,.13,.15,.08,hx,cy+1.22,hz,0xd6ae4e,10)
 addBox(brassParts,.04,.04,.52,hx,cy+1.29,hz,0xd6ae4e)
 addBox(brassParts,.035,.28,.035,hx,cy+1.42,hz-.24,0xd6ae4e)
 addBox(brassParts,.035,.28,.035,hx,cy+1.42,hz+.24,0xd6ae4e)
 addPart(brassParts,beamGeo([hx,cy+1.26,hz],[hx+.42,cy+1.30,hz-.12],.018,.018,6),0xd8b252)

 const helioPivot=new T.Group()
 helioPivot.position.set(hx,hy,hz)
 host.add(helioPivot)
 const helioFrameGeo=new T.CylinderGeometry(.25,.25,.055,14)
 helioFrameGeo.rotateX(PI/2)
 const helioMat=new T.MeshStandardMaterial({
  color:0xffe8a2,emissive:0xffcc58,emissiveIntensity:.85,roughness:.12,metalness:.92
 })
 const helioMesh=new T.Mesh(helioFrameGeo,helioMat)
 helioPivot.add(helioMesh)
 disposables.push(helioFrameGeo,helioMat)

 const starTex=makeHelioStarTex()
 const towerGlintMat=new T.SpriteMaterial({
  map:starTex,color:0xfff2b8,transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending
 })
 const towerGlint=new T.Sprite(towerGlintMat)
 towerGlint.position.set(hx,hy,hz)
 towerGlint.scale.set(2.4,2.4,1)
 host.add(towerGlint)

 // Distant Octave heliograph answer-back blinking across the eastern pine canopy (bearing 074 deg)!
 const replyMat=new T.SpriteMaterial({
  map:starTex,color:0xffe48a,transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending
 })
 const replySprite=new T.Sprite(replyMat)
 replySprite.position.set(122,cy+1.6,-32)
 replySprite.scale.set(9.5,9.5,1)
 host.add(replySprite)
 disposables.push(starTex,towerGlintMat,replyMat)

 const vanePivot=new T.Group()
 vanePivot.position.set(0,cy+cupH+2.52,0)
 host.add(vanePivot)
 const vaneParts=[]
 addBox(vaneParts,.04,.06,1.25,0,0,.22,0x2e3238)
 addBox(vaneParts,.03,.32,.68,0,.04,-.42,0xb4382c)
 addBox(vaneParts,.03,.12,.38,0,.04,-.42,0xf0ead8)
 const vaneMesh=new T.Mesh(mergeParts(vaneParts),sharedPaintedWoodMat())
 vanePivot.add(vaneMesh)
 disposables.push(vaneMesh.geometry)

 // 3. Stone-Ringed Birch Campfire & Suspended Iron Tea-Billy at (4.2, -6.2)!
 const fx=4.2,fz=-6.2,fy=ground(fx,fz)
 for(let i=0;i<11;i++){
  const a=(i/11)*PI*2,r=.96+(i%2)*.10
  const tint=i%2?0x766e66:0x867d74
  const rock=new T.DodecahedronGeometry(.24+(i%3)*.03,0)
  rock.scale(1.12,.72,.96);rock.rotateY(a);rock.translate(fx+cos(a)*r,fy+.13,fz+sin(a)*r)
  addPart(graniteParts,rock,tint)
 }
 for(let i=0;i<4;i++){
  const a=i*.78+.2
  addCyl(woodParts,.07,.08,.92,fx+cos(a)*.12,fy+.14,fz+sin(a)*.12,0x342c26,7,PI/2-.22,a)
 }
 for(let i=0;i<3;i++){
  const a=(i/3)*PI*2+.4
  addPart(woodParts,beamGeo([fx+cos(a)*1.12,fy,fz+sin(a)*1.12],[fx,fy+1.92,fz],.045,.035,6),0x7a6a58)
 }
 addPart(ironParts,beamGeo([fx,fy+1.88,fz],[fx,fy+1.14,fz],.016,.016,5),0x282a2e)
 addCyl(ironParts,.26,.22,.34,fx,fy+.96,fz,0x24262a,10)
 addPineLog(pineBark,pineEnd,{len:2.25,r0:.23,r1:.21,x:fx-1.95,y:fy+.22,z:fz-1.35,ry:.62,rz:PI/2,seg:10,barkTint:0xdcd4c8,seed:5601})
 addPineLog(pineBark,pineEnd,{len:2.25,r0:.23,r1:.21,x:fx+2.15,y:fy+.22,z:fz+.65,ry:-.48,rz:PI/2,seg:10,barkTint:0xd4ccc0,seed:5602})

 const coalMat=new T.MeshStandardMaterial({color:0x3c160c,emissive:0xff5014,emissiveIntensity:.85,roughness:.85})
 const coalGeo=new T.CylinderGeometry(.56,.64,.12,10)
 const coalMesh=new T.Mesh(coalGeo,coalMat)
 coalMesh.position.set(fx,fy+.12,fz)
 host.add(coalMesh)
 disposables.push(coalGeo,coalMat)

 const campFire=burning(blaze(fx,fy+.18,fz,.74,1.08,{n:6,sparks:true,halo:1.85}))
 host.add(campFire)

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
 addBox(tentCanvas,.05,tWall,td,-tw/2,tWall/2,0,0xf0eadc)
 addBox(tentCanvas,.05,tWall,td,tw/2,tWall/2,0,0xf0eadc)
 addBox(tentCanvas,tw,tWall,.05,0,tWall/2,-td/2,0xeae4d6)
 const slopeL=hypot(tw/2+.14,tPeak-tWall)
 const slopeAng=atan2(tPeak-tWall,tw/2+.14)
 addBox(tentCanvas,slopeL,.05,td+.30,-tw/4,(tWall+tPeak)/2,0,0xf4eee0,0,0,slopeAng)
 addBox(tentCanvas,slopeL,.05,td+.30,tw/4,(tWall+tPeak)/2,0,0xf4eee0,0,0,-slopeAng)
 addGableTriangles(tentCanvas,tw,td,tPeak-tWall,0,tWall,0,0xebe5d7)
 addCyl(tentWood,.045,.045,td+.55,0,tPeak+.02,0,0x8a765c,7,PI/2)
 addCyl(tentWood,.045,.045,tPeak+.12,0,tPeak/2,td/2+.04,0x8a765c,7)
 addCyl(tentWood,.045,.045,tPeak+.12,0,tPeak/2,-td/2-.04,0x8a765c,7)
 addBox(tentWood,1.65,.80,.92,-.55,.40,-.35,0x947e62)
 addBox(tentCanvas,1.25,.03,.74,-.55,.82,-.35,0xf8f3e4)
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

 // 5. Cedar Portage Canoe Rack holding Two Ribbed Painted-Canvas Bush Canoes at (10.2, 2.2)!
 const cx=10.2,cz=2.2,cy0=ground(cx,cz)
 for(const dz of [-1.75,1.75]){
  addPineLog(pineBark,pineEnd,{len:1.58,r0:.10,r1:.09,x:cx-1.36,y:cy0+.75,z:cz+dz,seg:8,barkTint:0xd4ccc0,seed:5710+(dz>0?1:0),caps:'top'})
  addPineLog(pineBark,pineEnd,{len:1.58,r0:.10,r1:.09,x:cx+1.36,y:cy0+.75,z:cz+dz,seg:8,barkTint:0xd4ccc0,seed:5712+(dz>0?1:0),caps:'top'})
  addBox(woodParts,2.95,.12,.14,cx,cy0+1.16,cz+dz,0x827460)
 }
 // Two weathered Prospector cedar-and-canvas canoes (faded spruce green + dull weathered barn-red)
 addBushCanoe(canoeCanvasParts,woodParts,brassParts,{cx:cx-.68,cy:cy0+1.20,cz,hullCol:0x425848,seed:1})
 addBushCanoe(canoeCanvasParts,woodParts,brassParts,{cx:cx+.68,cy:cy0+1.20,cz,hullCol:0x863b2f,seed:2})
 // Two varnished ash canoe paddles leaning neatly against the rack post
 addPart(woodParts,beamGeo([cx-1.60,cy0,cz-2.10],[cx-1.36,cy0+1.52,cz-1.75],.024,.024,6),0xa28862)
 addBox(woodParts,.18,.52,.03,cx-1.58,cy0+.28,cz-2.06,0xa88e66,0,.18)
 addPart(woodParts,beamGeo([cx+1.62,cy0,cz+2.08],[cx+1.38,cy0+1.48,cz+1.75],.024,.024,6),0x987e58)
 addBox(woodParts,.18,.52,.03,cx+1.60,cy0+.28,cz+2.04,0x9e845e,0,-.18)

 // 6. Bare Cedar Forestry Blaze-Post & Small Brass Survey Marker at (3.2, 5.2)
 const sx=3.2,sz=5.2,sy=ground(sx,sz)
 addPineLog(pineBark,pineEnd,{len:1.72,r0:.11,r1:.10,x:sx,y:sy+.82,z:sz,seg:8,barkTint:0xd8d0c4,seed:5633,caps:'top'})
 const markerGeo=new T.CylinderGeometry(.18,.18,.025,3)
 markerGeo.rotateX(PI/2)
 markerGeo.translate(sx,sy+1.36,sz+.11)
 addPart(brassParts,markerGeo,0xd6ae4e)

 const pineMats=whitePineLogMaterials()
 const cupDayCol=new T.Color(0x98b4c4),cupEveCol=new T.Color(0xffe6a8)
 const cupGlowMat=new T.MeshStandardMaterial({
  color:cupDayCol.clone(),emissive:0xffad42,emissiveIntensity:.05,roughness:.18,metalness:.20,vertexColors:true
 })
 const woodMesh=new T.Mesh(mergeParts(woodParts),sharedTamarackMat())
 const barkMesh=new T.Mesh(mergeParts(pineBark),pineMats.bark)
 const endMesh=new T.Mesh(mergeParts(pineEnd),pineMats.end)
 const graniteMesh=new T.Mesh(mergeParts(graniteParts),graniteMasonry({coursed:false,vertexColors:true}))
 const paintMesh=new T.Mesh(mergeParts(paintParts),sharedPaintedWoodMat())
 const canoeMesh=new T.Mesh(mergeParts(canoeCanvasParts),sharedCanoeCanvasMat())
 const roofMesh=new T.Mesh(mergeParts(roofParts),sharedMossyShakeMat())
 const ironMesh=new T.Mesh(mergeParts(ironParts),sharedIronMat())
 const brassMesh=new T.Mesh(mergeParts(brassParts),sharedBrassMat())
 const glowMesh=new T.Mesh(mergeParts(glowParts),cupGlowMat)
 for(const m of [woodMesh,barkMesh,endMesh,graniteMesh,paintMesh,canoeMesh,roofMesh])m.castShadow=m.receiveShadow=true
 host.add(woodMesh,barkMesh,endMesh,graniteMesh,paintMesh,canoeMesh,roofMesh,ironMesh,brassMesh,glowMesh)
 disposables.push(
  woodMesh.geometry,barkMesh.geometry,endMesh.geometry,graniteMesh.geometry,
  paintMesh.geometry,canoeMesh.geometry,roofMesh.geometry,ironMesh.geometry,
  brassMesh.geometry,glowMesh.geometry,cupGlowMat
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
  [fx,fz,12.0,12.0],
  [3.4,3.2,9.5,9.5],
  [-6.2,3.8,9.5,9.5],
  [-8.5,-5.5,8.5,8.5]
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
  ['halo',0,cy+1.82,0,3.2,1.6],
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

 let flashUntil=0,lastServerReplyAt=-1
 if(kit.onEvent){
  kit.onEvent(ev=>{
   const id=ev?.id||ev?.doing||''
   if(id==='flash-heliograph')flashUntil=performance.now()*.001+18
  })
 }

 onKitTurn(kit,env=>{
  const wTime=env?.g?.w?.time??env?.t??0
  const now=performance.now()*.001
  const srvReplyAt=env?.g?.w?.province?.sites?.state?.[LOOKOUT_ID+'.helioReplyAt']
  if(Number.isFinite(srvReplyAt)&&srvReplyAt!==lastServerReplyAt){
   lastServerReplyAt=srvReplyAt
   if(wTime-srvReplyAt<20)flashUntil=max(flashUntil,now+18)
  }
  const fBoost=max(0,min(1,(flashUntil-now)/18))
  const night=env?.night!=null?env.night:max(0,min(1,1-(env?.day??1)*1.4))
  const st=wolseleyLookoutState(wTime,fBoost)

  // Turn brass heliograph mirror, flare sunburst glint, & blink Octave's Morse reply on Daoust Ridge!
  helioPivot.rotation.y=st.mirrorYaw
  helioMat.emissiveIntensity=.45+st.mirrorGlint*1.65
  const glintAlpha=fBoost>.05?(st.mirrorGlint*.92):(st.mirrorGlint>.76?(st.mirrorGlint-.76)*2.4:0)
  towerGlintMat.opacity=min(1,glintAlpha)
  const gSc=1.5+glintAlpha*2.2
  towerGlint.scale.set(gSc,gSc,1)
  towerGlint.visible=glintAlpha>.03

  const idleBlink=(wTime%14)<1.6&&sin(wTime*11)>0.35?.45:0
  const replyAlpha=st.replyBlink?1:idleBlink
  replyMat.opacity=replyAlpha
  const rSc=6.5+replyAlpha*6.5
  replySprite.scale.set(rSc,rSc,1)
  replySprite.visible=replyAlpha>.03

  vanePivot.rotation.y=st.vaneYaw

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

 })

 onKitClose(kit,()=>{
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
