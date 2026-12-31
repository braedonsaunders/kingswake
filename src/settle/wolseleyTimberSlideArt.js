// Bespoke WebGPU colour art for Wolseley Timber-Slide Landing ("Glissoire à Billes de Wolseley"):
// 46 m wet timber-crib log chute plunging down a 13.5 m Shield-granite bluff into a chained
// floating white-pine boom pond, 3 live animated sawlogs shooting down the chute into animated
// white-water splash plumes & expanding ripples, walkable timber boat wharf, steaming pine-tar
// caulking kettle with cedar embers, enterable Slide-Master's Shanty & Scalers' Tally Shed,
// cool weathered grey Shield stone (never orange!), layered 1024x1024 yard apron, rich dusk
// amber lantern glow & steam, and 16 midday / 8 evening throng shanty-men gripping real props.
import * as T from 'three'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import {SLIDE_ID,wolseleySlideState,wolseleyYardGagState} from '../../shared/settle/wolseleyTimberSlide.js'
import {registerBuilding,registerProp} from './registry.js'
import {burning,blaze} from '../flames.js'
import {whitePineLogMaterials,addPineLog} from './pineLogs.js'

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

function scaleBoxUVs(g,w,h,d,tile=2.6){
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

function scaleCylUVs(g,rMid,h,tile=2.6){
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

function addBox(list,w,h,d,x,y,z,hex,ry=0,rx=0,rz=0,uvTile=0){
 const g=new T.BoxGeometry(w,h,d)
 if(uvTile>0)scaleBoxUVs(g,w,h,d,uvTile)
 if(rx)g.rotateX(rx)
 if(rz)g.rotateZ(rz)
 if(ry)g.rotateY(ry)
 g.translate(x,y,z)
 addPart(list,g,hex)
}

function addCyl(list,rt,rb,h,x,y,z,hex,seg=10,rx=0,rz=0,ry=0,uvTile=0){
 const g=new T.CylinderGeometry(rt,rb,h,seg)
 if(uvTile>0)scaleCylUVs(g,(rt+rb)*.5,h,uvTile)
 if(rx)g.rotateX(rx)
 if(rz)g.rotateZ(rz)
 if(ry)g.rotateY(ry)
 g.translate(x,y,z)
 addPart(list,g,hex)
}

function beamGeo(a,b,r1=.08,r2=.08,seg=6){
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

function addGableRoof(parts,w,d,h,x,yBase,z,hex,ry=0,overhang=.40){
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
 addPart(parts,ridge,0x42382e)
}

function addGableTriangles(parts,w,d,h,x,yBase,z,hex,ry=0){
 const hw=w/2,hd=d/2
 const pos=new Float32Array([
  -hw,0,hd, hw,0,hd, 0,h,hd,
   hw,0,-hd,-hw,0,-hd, 0,h,-hd
 ])
 const uvs=new Float32Array([0,0, 1,0, .5,1, 0,0, 1,0, .5,1])
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.BufferAttribute(pos,3))
 g.setAttribute('uv',new T.BufferAttribute(uvs,2))
 g.computeVertexNormals()
 g.translate(0,yBase,0)
 if(ry)g.rotateY(ry)
 g.translate(x,0,z)
 addPart(parts,g,hex)
}

// ── Shared WebGPU-native PBR Materials ──────────────────────────────────────
// Cool weathered Shield granite (strictly cool greys & slate, NEVER orange!),
// tamarack/cedar timber, wet glistening chute plank, whitewash, shingle, iron, pine log!
let _stoneMat=null,_timberMat=null,_wetPlankMat=null,_whitewashMat=null,_shingleMat=null,_ironMat=null

function sharedShieldStoneMat(){
 if(_stoneMat)return _stoneMat
 const rng=makeRng(91411)
 // Massive rough-dressed squared granite crib blocks (big rectangular courses, deep mortar seams,
 // mineral grain & waterline moss - distinct from small fieldstone rubble!)
 const tex=makeCanvasTex(512,512,(ctx,W,H)=>{
  ctx.fillStyle='#5a5c5a'
  ctx.fillRect(0,0,W,H)
  const courses=[128,124,132,128]
  let y=0
  for(let r=0;r<courses.length;r++){
   const ch=courses[r]
   let x=(r%2)*-84
   while(x<W){
    const bw=136+Math.round(rng()*92)
    const gap=5
    const rx=x+gap*.5,ry=y+gap*.5,rw=bw-gap,rh=ch-gap
    const tone=rng()
    let cr,cg,cb
    if(tone<.50){
     const b=134+Math.round(rng()*34)
     cr=b;cg=b+1;cb=b+3
    }else if(tone<.78){
     const b=112+Math.round(rng()*30)
     cr=b-3;cg=b;cb=b+6
    }else{
     const b=144+Math.round(rng()*26)
     cr=b+6;cg=b+2;cb=b-3
    }
    ctx.fillStyle=`rgb(${cr},${cg},${cb})`
    ctx.fillRect(rx,ry,rw,rh)
    // Hand-split quarry face shading & top/bottom chiseled bevel
    const grad=ctx.createLinearGradient(rx,ry,rx,ry+rh)
    grad.addColorStop(0,'rgba(240,242,244,0.18)')
    grad.addColorStop(.14,'rgba(255,255,255,0.04)')
    grad.addColorStop(.82,'rgba(30,32,34,0.06)')
    grad.addColorStop(1,'rgba(24,26,28,0.30)')
    ctx.fillStyle=grad
    ctx.fillRect(rx,ry,rw,rh)
    // Split-granite speckles & subtle moss streak near joints
    for(let k=0;k<90;k++){
     const v=70+Math.round(rng()*130)
     ctx.fillStyle=`rgba(${v},${v},${v+2},0.18)`
     ctx.fillRect(rx+rng()*rw,ry+rng()*rh,2+rng()*6,1.5+rng()*4)
    }
    if(rng()<.38){
     ctx.fillStyle='rgba(76,92,66,0.22)'
     ctx.fillRect(rx+rng()*rw*.3,ry+rh-14,rw*(.35+rng()*.35),12)
    }
    ctx.strokeStyle='rgba(42,44,46,0.62)'
    ctx.lineWidth=2.5
    ctx.strokeRect(rx+.5,ry+.5,rw-1,rh-1)
    x+=bw
   }
   y+=ch
  }
 },[1,1])
 _stoneMat=new T.MeshStandardMaterial({map:tex,vertexColors:true,roughness:.92,metalness:.03})
 return _stoneMat
}

function sharedTimberMat(){
 if(_timberMat)return _timberMat
 const rng=makeRng(91422)
 const tex=makeCanvasTex(256,256,(ctx,W,H)=>{
  ctx.fillStyle='#c4b49f'
  ctx.fillRect(0,0,W,H)
  const planks=8,ph=H/planks
  for(let i=0;i<planks;i++){
   const y=i*ph
   const v=174+Math.round(rng()*36)
   ctx.fillStyle=`rgb(${v+10},${v+2},${v-10})`
   ctx.fillRect(0,y,W,ph-1.5)
   ctx.strokeStyle='rgba(72,56,40,0.18)'
   ctx.lineWidth=1
   for(let g=0;g<7;g++){
    const gy=y+2+rng()*(ph-4)
    ctx.beginPath();ctx.moveTo(0,gy);ctx.lineTo(W,gy+(rng()-.5)*3);ctx.stroke()
   }
   ctx.fillStyle='rgba(44,34,24,0.36)'
   ctx.fillRect(0,y+ph-1.8,W,1.8)
  }
 },[2.2,2.2])
 _timberMat=new T.MeshStandardMaterial({map:tex,vertexColors:true,roughness:.88,metalness:.04})
 return _timberMat
}

function sharedWetPlankMat(){
 if(_wetPlankMat)return _wetPlankMat
 const rng=makeRng(91433)
 const tex=makeCanvasTex(256,256,(ctx,W,H)=>{
  ctx.fillStyle='#5c5042'
  ctx.fillRect(0,0,W,H)
  const planks=10,ph=H/planks
  for(let i=0;i<planks;i++){
   const y=i*ph
   const v=88+Math.round(rng()*32)
   ctx.fillStyle=`rgb(${v+6},${v+2},${v-4})`
   ctx.fillRect(0,y,W,ph-1.5)
   // Wet water-sheen streaks running along the chute!
   for(let s=0;s<5;s++){
    ctx.fillStyle='rgba(216,232,240,0.16)'
    ctx.fillRect(rng()*W,y+rng()*(ph-4),32+rng()*64,2+rng()*2)
   }
   ctx.fillStyle='rgba(26,22,18,0.42)'
   ctx.fillRect(0,y+ph-1.6,W,1.6)
  }
 },[4.0,1.4])
 _wetPlankMat=new T.MeshStandardMaterial({map:tex,vertexColors:true,roughness:.24,metalness:.14})
 return _wetPlankMat
}

function sharedWhitewashMat(){
 if(_whitewashMat)return _whitewashMat
 const rng=makeRng(91444)
 const tex=makeCanvasTex(256,256,(ctx,W,H)=>{
  ctx.fillStyle='#e4e0d5'
  ctx.fillRect(0,0,W,H)
  const boards=8,bw=W/boards
  for(let i=0;i<boards;i++){
   const x=i*bw
   const v=212+Math.round(rng()*24)
   ctx.fillStyle=`rgb(${v+3},${v+1},${v-4})`
   ctx.fillRect(x,0,bw-2,H)
   ctx.fillStyle='rgba(104,98,88,0.34)'
   ctx.fillRect(x+bw-2,0,2,H)
  }
 },[2.0,1.6])
 _whitewashMat=new T.MeshStandardMaterial({map:tex,vertexColors:true,roughness:.92,metalness:.02})
 return _whitewashMat
}

function sharedShingleMat(){
 if(_shingleMat)return _shingleMat
 const rng=makeRng(91455)
 const tex=makeCanvasTex(256,256,(ctx,W,H)=>{
  ctx.fillStyle='#58524a'
  ctx.fillRect(0,0,W,H)
  const rows=12,rh=H/rows
  for(let r=0;r<rows;r++){
   const y=r*rh,off=(r%2)*14
   for(let x=-16;x<W+16;x+=24){
    const v=84+Math.round(rng()*34)
    ctx.fillStyle=`rgb(${v+3},${v},${v-5})`
    ctx.fillRect(x+off,y,22.5,rh-1.6)
   }
   ctx.fillStyle='rgba(24,22,18,0.42)'
   ctx.fillRect(0,y+rh-2,W,2)
  }
 },[2.4,2.4])
 _shingleMat=new T.MeshStandardMaterial({map:tex,vertexColors:true,roughness:.92,metalness:.04})
 return _shingleMat
}

function sharedIronMat(){
 if(_ironMat)return _ironMat
 const rng=makeRng(91466)
 const tex=makeCanvasTex(128,128,(ctx,W,H)=>{
  ctx.fillStyle='#949290'
  ctx.fillRect(0,0,W,H)
  for(let i=0;i<500;i++){
   const g=108+Math.round(rng()*52)
   ctx.fillStyle=`rgba(${g},${g-1},${g-2},0.25)`
   ctx.fillRect(rng()*W,rng()*H,2+rng()*4,2+rng()*4)
  }
 })
 _ironMat=new T.MeshStandardMaterial({map:tex,vertexColors:true,roughness:.56,metalness:.55})
 return _ironMat
}

let _paintMat=null,_brassMat=null
function sharedPaintedMat(){
 if(_paintMat)return _paintMat
 _paintMat=new T.MeshStandardMaterial({color:0xffffff,roughness:.76,metalness:.04,vertexColors:true})
 return _paintMat
}
function sharedBrassMat(){
 if(_brassMat)return _brassMat
 _brassMat=new T.MeshStandardMaterial({color:0xffffff,roughness:.28,metalness:.86,vertexColors:true})
 return _brassMat
}

// Z-fight-free 4-piece hollow diamond-leaded casement window (+Z/-Z wall)
function addDiamondWindowZ(trimParts,glowParts,ironParts,wx,wy,wz,w,h,opts={}){
 const dir=opts.dir||1
 const fw=.09,fd=.13
 const fCol=opts.frameCol??0x3e3228,sCol=opts.sillCol??0x30261e,mCol=opts.muntinCol??0xd8cebc
 addBox(trimParts,fw,h+fw*2,fd,wx-w/2-fw/2,wy,wz+dir*.02,fCol)
 addBox(trimParts,fw,h+fw*2,fd,wx+w/2+fw/2,wy,wz+dir*.02,fCol)
 addBox(trimParts,w+fw*2+.10,.10,fd+.04,wx,wy+h/2+fw/2+.01,wz+dir*.03,fCol)
 addBox(trimParts,w+fw*2+.14,.10,fd+.08,wx,wy-h/2-fw/2,wz+dir*.045,sCol)
 addBox(glowParts,w,h,.03,wx,wy,wz+dir*.032,0x344a5a)
 // Diagonal diamond-leaded muntins proud of glass (+0.048)
 const gz=wz+dir*.048
 addPart(trimParts,beamGeo([wx-w/2,wy-h/2,gz],[wx+w/2,wy+h/2,gz],.018,.018,6),mCol)
 addPart(trimParts,beamGeo([wx+w/2,wy-h/2,gz],[wx-w/2,wy+h/2,gz],.018,.018,6),mCol)
 addPart(trimParts,beamGeo([wx,wy-h/2,gz],[wx+w/2,wy,gz],.016,.016,6),mCol)
 addPart(trimParts,beamGeo([wx-w/2,wy,gz],[wx,wy+h/2,gz],.016,.016,6),mCol)
 addPart(trimParts,beamGeo([wx,wy-h/2,gz],[wx-w/2,wy,gz],.016,.016,6),mCol)
 addPart(trimParts,beamGeo([wx+w/2,wy,gz],[wx,wy+h/2,gz],.016,.016,6),mCol)
 // Optional top-hinged storm shutter propped open on wooden stay-sticks!
 if(opts.propShutter){
  const shCol=opts.shutterCol??0x7e2e26
  const topY=wy+h/2+fw
  addBox(trimParts,w+.12,.06,h*.72,wx,topY+.22,wz+dir*(.34),shCol,0,-dir*.56)
  addPart(trimParts,beamGeo([wx-w*.38,wy-h*.18,wz+dir*.06],[wx-w*.38,topY+.34,wz+dir*.58],.020,.020,6),0x5a4634)
  addPart(trimParts,beamGeo([wx+w*.38,wy-h*.18,wz+dir*.06],[wx+w*.38,topY+.34,wz+dir*.58],.020,.020,6),0x5a4634)
  if(ironParts){
   addBox(ironParts,.05,.04,.14,wx-w*.32,topY+.02,wz+dir*.08,0x282a2e)
   addBox(ironParts,.05,.04,.14,wx+w*.32,topY+.02,wz+dir*.08,0x282a2e)
  }
 }
}

// Z-fight-free 4-piece hollow vertical window (+X/-X wall or canted bay panel)
function addHollowWindow(trimParts,glowParts,wx,wy,wz,w,h,ry,opts={}){
 const cols=opts.cols||2,rows=opts.rows||3
 const fw=.085,fd=.12
 const fCol=opts.frameCol??0x2c483d,sCol=opts.sillCol??0x233830,mCol=opts.muntinCol??0xe8e2d4
 const ca=cos(ry),sa=sin(ry)
 const place=(lx,ly,lz)=>([wx+lx*ca+lz*sa,wy+ly,wz-lx*sa+lz*ca])
 const box=(bw,bh,bd,lx,ly,lz,col,target=trimParts)=>{
  const [px,py,pz]=place(lx,ly,lz)
  addBox(target,bw,bh,bd,px,py,pz,col,ry)
 }
 box(fw,h+fw*2,fd,-w/2-fw/2,0,.02,fCol)
 box(fw,h+fw*2,fd,w/2+fw/2,0,.02,fCol)
 box(w+fw*2+.08,.10,fd+.04,0,h/2+fw/2+.01,.03,fCol)
 box(w+fw*2+.12,.09,fd+.08,0,-h/2-fw/2,.045,sCol)
 box(w,h,.03,0,0,.032,0x344a5a,glowParts)
 for(let c=1;c<cols;c++)box(.034,h,.034,-w/2+(w*c)/cols,0,.048,mCol)
 for(let r=1;r<rows;r++)box(w,.036,.034,0,-h/2+(h*r)/rows,.048,mCol)
}

function makeSoftPuffTex(r=244,g=246,b=248){
 return makeCanvasTex(128,128,(ctx,W,H)=>{
  const grad=ctx.createRadialGradient(W/2,H/2,4,W/2,H/2,W/2)
  grad.addColorStop(0,`rgba(${r},${g},${b},0.72)`)
  grad.addColorStop(.46,`rgba(${r},${g},${b},0.36)`)
  grad.addColorStop(.80,`rgba(${r},${g},${b},0.09)`)
  grad.addColorStop(1,`rgba(${r},${g},${b},0)`)
  ctx.fillStyle=grad
  ctx.fillRect(0,0,W,H)
 })
}

// ── Localized Feathered Bark-Mulch, Mud-Rut, Chip-Pile & Tar-Soot Ground Patches ──
// Replaces any plain beige sheet so native rocky shore & mossy hillside blend with real bark, chips, mud & ruts!
function buildSlideYardApron(kit,host,disposables){
 const ground=kit.ground
 const rng=makeRng(91488)
 const addPatch=(cx,cz,w,d,yOff,drawFn)=>{
  const tex=makeCanvasTex(256,256,(ctx,W,H)=>{
   drawFn(ctx,W,H)
   ctx.globalCompositeOperation='destination-in'
   const m=ctx.createRadialGradient(W/2,H/2,W*.10,W/2,H/2,W*.49)
   m.addColorStop(0,'rgba(255,255,255,1)')
   m.addColorStop(.54,'rgba(255,255,255,0.72)')
   m.addColorStop(.86,'rgba(255,255,255,0.16)')
   m.addColorStop(1,'rgba(255,255,255,0)')
   ctx.fillStyle=m;ctx.fillRect(0,0,W,H)
   ctx.globalCompositeOperation='source-over'
  })
  const geo=new T.PlaneGeometry(w,d,Math.ceil(w),Math.ceil(d))
  geo.rotateX(-PI/2)
  geo.translate(cx,0,cz)
  const pos=geo.attributes.position
  for(let i=0;i<pos.count;i++){
   const gx=pos.getX(i),gz=pos.getZ(i)
   pos.setY(i,ground(gx,gz)+yOff)
  }
  geo.computeVertexNormals()
  const mat=new T.MeshStandardMaterial({
   map:tex,transparent:true,depthWrite:false,roughness:.95,metalness:.02,
   polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2
  })
  const mesh=new T.Mesh(geo,mat)
  mesh.receiveShadow=true
  host.add(mesh)
  disposables.push(tex,geo,mat)
 }
 // 1. Dark wet churned mud & twin cart-ruts climbing from boat wharf up past tally shed (-4.2, 8.8)
 addPatch(-4.2,8.8,13.5,11.5,.052,(ctx,W,H)=>{
  const g=ctx.createRadialGradient(W/2,H/2,12,W/2,H/2,W*.48)
  g.addColorStop(0,'rgba(76,63,50,0.88)')
  g.addColorStop(.56,'rgba(96,80,64,0.52)')
  g.addColorStop(1,'rgba(104,88,70,0)')
  ctx.fillStyle=g;ctx.fillRect(0,0,W,H)
  // Twin dark muddy wheel-ruts & scattered bark chips
  for(const off of [-18,18]){
   ctx.strokeStyle='rgba(46,36,28,0.62)'
   ctx.lineWidth=11;ctx.lineCap='round'
   ctx.beginPath()
   ctx.moveTo(28,H-42+off)
   ctx.quadraticCurveTo(W*.48,H*.56+off,W-28,54+off)
   ctx.stroke()
  }
  for(let i=0;i<1500;i++){
   ctx.fillStyle=rng()<.55?'rgba(138,104,68,0.48)':'rgba(52,42,32,0.44)'
   ctx.fillRect(rng()*W,rng()*H,1.5+rng()*3,1+rng()*1.8)
  }
 })
 // 2. Shredded pine-bark, wood-chips & dark tar-kettle soot below the lower chute (-3.8, 2.2)
 addPatch(-3.8,2.2,11.5,10.0,.052,(ctx,W,H)=>{
  const g=ctx.createRadialGradient(W/2,H/2,10,W/2,H/2,W*.48)
  g.addColorStop(0,'rgba(94,72,50,0.86)')
  g.addColorStop(.55,'rgba(118,92,64,0.48)')
  g.addColorStop(1,'rgba(118,92,64,0)')
  ctx.fillStyle=g;ctx.fillRect(0,0,W,H)
  const soot=ctx.createRadialGradient(W*.46,H*.68,6,W*.46,H*.68,54)
  soot.addColorStop(0,'rgba(32,28,25,0.82)')
  soot.addColorStop(1,'rgba(32,28,25,0)')
  ctx.fillStyle=soot;ctx.fillRect(0,0,W,H)
  for(let i=0;i<1400;i++){
   ctx.fillStyle=rng()<.48?'rgba(176,144,98,0.48)':'rgba(64,48,34,0.46)'
   ctx.fillRect(rng()*W,rng()*H,1.6+rng()*3.2,1+rng()*1.8)
  }
 })
 // 3. Muddy timber-skid bark bed beside the north shanty (-0.5, -8.5)
 addPatch(-0.5,-8.5,11.5,10.0,.052,(ctx,W,H)=>{
  const g=ctx.createRadialGradient(W/2,H/2,10,W/2,H/2,W*.48)
  g.addColorStop(0,'rgba(88,70,52,0.84)')
  g.addColorStop(.58,'rgba(108,86,62,0.46)')
  g.addColorStop(1,'rgba(108,86,62,0)')
  ctx.fillStyle=g;ctx.fillRect(0,0,W,H)
  for(let i=0;i<1200;i++){
   ctx.fillStyle=rng()<.5?'rgba(154,122,82,0.45)':'rgba(58,44,32,0.44)'
   ctx.fillRect(rng()*W,rng()*H,1.5+rng()*3,1+rng()*1.8)
  }
 })
 // 4. Soft-feathered rainwater puddle in the mud near wharf head
 const pudTex=makeCanvasTex(128,128,(ctx,W,H)=>{
  const g=ctx.createRadialGradient(W*.48,H*.50,8,W*.50,H*.50,W*.46)
  g.addColorStop(0,'rgba(68,84,96,0.74)')
  g.addColorStop(.58,'rgba(60,72,80,0.48)')
  g.addColorStop(.85,'rgba(58,66,72,0.16)')
  g.addColorStop(1,'rgba(58,66,72,0)')
  ctx.fillStyle=g;ctx.fillRect(0,0,W,H)
 })
 const pg=new T.PlaneGeometry(2.4,1.6)
 pg.rotateX(-PI/2);pg.rotateY(.28)
 pg.translate(-5.6,ground(-5.6,7.8)+.058,7.8)
 const pudMat=new T.MeshStandardMaterial({
  map:pudTex,roughness:.10,metalness:.42,transparent:true,depthWrite:false,
  polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2
 })
 const pudMesh=new T.Mesh(pg,pudMat)
 pudMesh.receiveShadow=true
 host.add(pudMesh)
 disposables.push(pudTex,pg,pudMat)
}

// ── Custom Enterable Building 1: Cabane du Glisseur (Catslide Saltbox Shanty) ─
// Completely distinct silhouette: steep asymmetric saltbox catslide roof running
// down over a rear cedar woodshed lean-to (NO cloned full-width front porch!),
// oxblood-red arched-top split Dutch door under a bracketed triangular storm-hood,
// diamond-leaded casement windows with propped-open top-hinged storm shutters,
// massive Shield-granite chimney, & crossed pike-pole crimson pennant emblem!
function drawSlideShanty(kit,bldg,y){
 bldg._yard=null
 const W=7.6,D=5.4,hw=W/2,hd=D/2,plinthH=.58,frontH=2.95,backH=2.05,peakH=5.35,ridgeZ=.75
 const g=new T.Group()
 g.position.set(bldg.x,y,bldg.z)
 g.rotation.y=bldg.a||0
 const stoneParts=[],woodParts=[],paintParts=[],roofParts=[],ironParts=[],brassParts=[],glowParts=[]
 const tStone=2.5

 // Cool grey Shield-granite foundation plinth + massive stone chimney on west end
 addBox(stoneParts,W+.22,plinthH+.6,D+.22,0,plinthH/2-.3,0,0xe2e2de,0,0,0,tStone)
 addBox(stoneParts,1.22,plinthH+peakH+1.15,1.22,-hw-.18,(plinthH+peakH+1.15)/2-.2,.35,0xd8dad8,0,0,0,tStone)
 addBox(stoneParts,1.38,.22,1.38,-hw-.18,plinthH+peakH+1.02,.35,0xc8ccca,0,0,0,tStone)
 // Rear woodshed lean-to stone pad (-Z behind catslide eave)
 addBox(stoneParts,W-.8,.34,1.65,0,plinthH/2-.12,-hd-.82,0xd6d8d4,0,0,0,tStone)

 // Squared dark cedar walls (front tall wall +Z, lower catslide back wall -Z, sloped side walls!)
 const doorW=1.28,doorH=2.14,sw=(W-doorW)/2
 addBox(woodParts,W,backH,.34,0,plinthH+backH/2,-hd+.17,0x7d654d)
 addBox(woodParts,sw,frontH,.34,-hw+sw/2,plinthH+frontH/2,hd-.17,0x856d54)
 addBox(woodParts,sw,frontH,.34,hw-sw/2,plinthH+frontH/2,hd-.17,0x856d54)
 addBox(woodParts,doorW+.24,frontH-doorH-.10,.34,0,plinthH+doorH+.10+(frontH-doorH-.10)/2,hd-.17,0x826a51)
 // Side rectangular wall up to backH + asymmetric catslide gable triangles up to peakH at ridgeZ!
 for(const sx of [-hw+.17,hw-.17]){
  addBox(woodParts,.34,backH,D,sx,plinthH+backH/2,0,0x79624a)
 }
 // Custom asymmetric saltbox side gables (double-sided) from backH at -hd to peakH at ridgeZ to frontH at +hd
 const addSidePoly=(x)=>{
  const zBack=-hd,zFront=hd,yBack=plinthH+backH,yFront=plinthH+frontH,yPeak=plinthH+peakH
  const tris=[
   [x,yBack,zBack, x,yBack,zFront, x,yFront,zFront],
   [x,yBack,zBack, x,yFront,zFront, x,yPeak,ridgeZ]
  ]
  for(const t of tris){
   const g1=new T.BufferGeometry()
   g1.setAttribute('position',new T.BufferAttribute(new Float32Array(t),3))
   g1.setAttribute('uv',new T.BufferAttribute(new Float32Array([0,0,1,0,.5,1]),2))
   g1.computeVertexNormals()
   addPart(woodParts,g1,0x7a634b)
   const g2=new T.BufferGeometry()
   g2.setAttribute('position',new T.BufferAttribute(new Float32Array([t[0],t[1],t[2],t[6],t[7],t[8],t[3],t[4],t[5]]),3))
   g2.setAttribute('uv',new T.BufferAttribute(new Float32Array([0,0,.5,1,1,0]),2))
   g2.computeVertexNormals()
   addPart(woodParts,g2,0x7a634b)
  }
 }
 addSidePoly(-hw+.15)
 addSidePoly(hw-.15)

 // ASYMMETRIC CATSLIDE SALTBOX ROOF: short steep front slope (+Z), long sweeping back slope (-Z over woodshed!)
 const fRun=hd-ridgeZ+.48,fRise=peakH-frontH
 const fLen=hypot(fRun,fRise)+.16,fAng=atan2(fRise,fRun)
 addBox(roofParts,W+.92,.14,fLen,0,plinthH+peakH-fRise/2+.06,ridgeZ+fRun/2,0x64584c,0,fAng,0,2.2)
 const bRun=ridgeZ-(-hd-1.55),bRise=peakH-(backH-.52)
 const bLen=hypot(bRun,bRise)+.16,bAng=atan2(bRise,bRun)
 addBox(roofParts,W+.92,.14,bLen,0,plinthH+peakH-bRise/2+.06,ridgeZ-bRun/2,0x5e5246,0,-bAng,0,2.2)
 // Ridge cap timber
 addBox(roofParts,W+1.02,.18,.22,0,plinthH+peakH+.08,ridgeZ,0x3c3228,0,0,0,2.2)
 // Rear woodshed lean-to posts & stacked cedar firewood tucked under the sweeping catslide eave!
 for(const px of [-hw+.55,0,hw-.55]){
  addBox(woodParts,.15,1.65,.15,px,plinthH+.82,-hd-1.25,0x624e3b)
 }
 addBox(woodParts,4.8,.88,.72,0,plinthH+.48,-hd-.78,0x947858)

 // Small granite entry stoop + projecting triangular cedar storm-hood (NO full-width porch!)
 addBox(stoneParts,2.1,.42,1.12,0,plinthH-.18,hd+.56,0xd6d8d4,0,0,0,tStone)
 addBox(woodParts,1.8,.12,.38,0,plinthH-.24,hd+1.26,0x866e54)
 // Bracketed triangular storm-hood above the oxblood-red Dutch door
 const hoodY=plinthH+doorH+.28
 addBox(roofParts,1.38,.11,1.12,-.52,hoodY+.36,hd+.52,0x5c5044,0,0,.44,2.0)
 addBox(roofParts,1.38,.11,1.12,.52,hoodY+.36,hd+.52,0x5c5044,0,0,-.44,2.0)
 addPart(woodParts,beamGeo([-.82,plinthH+doorH-.42,hd+.02],[-.82,hoodY+.08,hd+.88],.065,.065,6),0x5a4634)
 addPart(woodParts,beamGeo([.82,plinthH+doorH-.42,hd+.02],[.82,hoodY+.08,hd+.88],.065,.065,6),0x5a4634)

 // OXBLOOD-RED SPLIT DUTCH DOOR with iron strap-hinges & brass latch (upper half swung wide!)
 addBox(paintParts,.14,doorH+.06,.34,-doorW/2-.06,plinthH+doorH/2,hd-.10,0x423428)
 addBox(paintParts,.14,doorH+.06,.34,doorW/2+.06,plinthH+doorH/2,hd-.10,0x423428)
 addBox(paintParts,doorW+.28,.14,.34,0,plinthH+doorH+.06,hd-.10,0x423428)
 // Lower Dutch leaf slightly ajar inward, upper Dutch leaf swung wide open inward
 addBox(paintParts,doorW-.06,1.02,.08,-doorW/2-.22,plinthH+.54,hd-.42,0x842e26,-.52)
 addBox(paintParts,doorW-.06,1.04,.08,-doorW/2-.48,plinthH+1.60,hd-.68,0x8e332a,-1.18)
 addBox(ironParts,.58,.05,.10,-doorW/2-.22,plinthH+.78,hd-.42,0x24262a,-.52)
 addBox(brassParts,.12,.05,.11,-doorW/2+.06,plinthH+.92,hd-.22,0xdcb44c,-.52)

 // Interior floor, bunk with Hudson's Bay blanket, table & cast-iron box stove
 addBox(woodParts,W-.5,.16,D-.5,0,plinthH+.06,0,0x8c745a)
 addBox(woodParts,2.05,.46,.92,hw-1.35,plinthH+.34,-hd+.95,0x745c44)
 addBox(paintParts,1.88,.14,.84,hw-1.35,plinthH+.62,-hd+.95,0xa4342a)
 addBox(woodParts,1.5,.09,.90,-hw+1.45,plinthH+.84,.2,0x8e765c)
 addBox(ironParts,.72,.80,.62,-hw+.85,plinthH+.48,.35,0x343638)
 addCyl(ironParts,.09,.09,2.8,-hw+.85,plinthH+2.2,.35,0x303234,8)

 // DIAMOND-LEADED CASEMENT WINDOWS WITH PROPPED-OPEN TOP-HINGED STORM SHUTTERS!
 for(const wx of [-2.35,2.35]){
  addDiamondWindowZ(paintParts,glowParts,ironParts,wx,plinthH+1.62,hd,1.04,1.18,{
   dir:1,propShutter:true,shutterCol:0x822e26
  })
 }
 // East side vertical 4-pane casement window (4-piece hollow frame)
 addHollowWindow(paintParts,glowParts,hw,plinthH+1.58,.35,.96,1.22,PI/2,{
  cols:2,rows:2,frameCol:0x423428,sillCol:0x32261e
 })

 // SCULPTURAL EMBLEM (ZERO TEXT!): Crossed Forged Pike-Pole & Crimson Warning Pennant above Door!
 const emY=plinthH+frontH+.72,emZ=hd+.08
 addPart(woodParts,beamGeo([-1.15,emY-.26,emZ],[1.15,emY+.38,emZ],.038,.032,6),0x9e8260)
 addPart(woodParts,beamGeo([1.15,emY-.26,emZ],[-1.15,emY+.38,emZ],.038,.032,6),0x9e8260)
 addBox(ironParts,.28,.08,.06,1.22,emY+.40,emZ,0x2c3036,0,0,.26) // forged steel pike tip R
 addBox(ironParts,.28,.08,.06,-1.22,emY+.40,emZ,0x2c3036,0,0,-.26) // forged steel pike tip L
 // Carved crimson wooden slide-warning pennant below the crossed pikes
 addBox(paintParts,1.12,.42,.07,0,emY-.14,emZ+.04,0xb43428)
 addBox(brassParts,.18,.18,.09,0,emY+.08,emZ+.05,0xe0b84e,0,0,PI/4) // brass diamond boss

 const stoneMesh=new T.Mesh(mergeParts(stoneParts),sharedShieldStoneMat())
 const woodMesh=new T.Mesh(mergeParts(woodParts),sharedTimberMat())
 const paintMesh=new T.Mesh(mergeParts(paintParts),sharedPaintedMat())
 const roofMesh=new T.Mesh(mergeParts(roofParts),sharedShingleMat())
 const ironMesh=new T.Mesh(mergeParts(ironParts),sharedIronMat())
 const brassMesh=new T.Mesh(mergeParts(brassParts),sharedBrassMat())
 const glowMat=new T.MeshStandardMaterial({
  color:0x324656,emissive:0xffa83e,emissiveIntensity:.02,roughness:.14,metalness:.24,vertexColors:true
 })
 const glowMesh=new T.Mesh(mergeParts(glowParts),glowMat)
 for(const m of [stoneMesh,woodMesh,paintMesh,roofMesh])m.castShadow=m.receiveShadow=true
 g.add(stoneMesh,woodMesh,paintMesh,roofMesh,ironMesh,brassMesh,glowMesh)
 kit.root.add(g)

 const ca=cos(bldg.a||0),sa=sin(bldg.a||0)
 const lx=bldg.x+sa*(hd+1.6),lz=bldg.z+ca*(hd+1.6)
 kit.lights.push({x:lx,y:y+plinthH+2.45,z:lz,colour:0xffbe64,power:16,reach:20,on:g2=>(g2?.day??1)<.72?1:0})
 onKitTurn(kit,env=>{
  const night=env?.night!=null?env.night:max(0,min(1,1-(env?.day??1)*1.4))
  glowMat.emissiveIntensity=.02+night*1.32
 })
 onKitClose(kit,()=>{
  stoneMesh.geometry.dispose();woodMesh.geometry.dispose();paintMesh.geometry.dispose()
  roofMesh.geometry.dispose();ironMesh.geometry.dispose();brassMesh.geometry.dispose()
  glowMesh.geometry.dispose();glowMat.dispose()
 })
}

// ── Custom Enterable Building 2: Bureau du Mesureur (Gambrel Bay-Window House) ─
// Completely different outline from Cabane du Glisseur:
// - Classic two-pitch Québec GAMBREL roof with flared eaves (NO cloned front porch!)
// - Projecting 3-sided canted WHARF-VIEW BAY WINDOW on left front (+Z) so Delphine
//   can watch every pine log hit the boom pond from her scaling ledger desk!
// - Recessed spruce-green half-glass clerk door on the right beside the tally bench
// - Oversized carved white-pine log end-disc & brass crown-ring gable emblem (ZERO text!)
function drawTallyShed(kit,bldg,y){
 bldg._yard=null
 const W=8.2,D=5.8,hw=W/2,hd=D/2,plinthH=.58,lowerH=1.42,upperH=1.68
 const wallH=plinthH+lowerH+upperH
 const g=new T.Group()
 g.position.set(bldg.x,y,bldg.z)
 g.rotation.y=bldg.a||0
 const stoneParts=[],whiteParts=[],woodParts=[],paintParts=[],roofParts=[],ironParts=[],brassParts=[],glowParts=[]

 addBox(stoneParts,W+.22,plinthH+.6,D+.22,0,plinthH/2-.3,0,0xe0e2de,0,0,0,2.5)
 // Entry door shifted right (x = +1.95) so left half (-1.75) hosts the projecting Wharf-View Bay Window!
 const doorX=1.95,doorW=1.34,doorH=2.22
 const fLeftEnd=doorX-doorW/2,fRightStart=doorX+doorW/2
 // Crisp whitewashed lower boards + natural cedar upper cladding
 addBox(whiteParts,W,lowerH,.32,0,plinthH+lowerH/2,-hd+.16,0xf2efe6)
 addBox(whiteParts,.32,lowerH,D,-hw+.16,plinthH+lowerH/2,0,0xeeebe2)
 addBox(whiteParts,.32,lowerH,D,hw-.16,plinthH+lowerH/2,0,0xeeebe2)
 const leftLen=fLeftEnd-(-hw),rightLen=hw-fRightStart
 addBox(whiteParts,leftLen,lowerH,.32,-hw+leftLen/2,plinthH+lowerH/2,hd-.16,0xf2efe6)
 addBox(whiteParts,rightLen,lowerH,.32,fRightStart+rightLen/2,plinthH+lowerH/2,hd-.16,0xf2efe6)

 addBox(woodParts,W,upperH,.32,0,plinthH+lowerH+upperH/2,-hd+.16,0x7c6a56)
 addBox(woodParts,.32,upperH,D,-hw+.16,plinthH+lowerH+upperH/2,0,0x746350)
 addBox(woodParts,.32,upperH,D,hw-.16,plinthH+lowerH+upperH/2,0,0x746350)
 addBox(woodParts,leftLen,upperH,.32,-hw+leftLen/2,plinthH+lowerH+upperH/2,hd-.16,0x7c6a56)
 addBox(woodParts,rightLen,upperH,.32,fRightStart+rightLen/2,plinthH+lowerH+upperH/2,hd-.16,0x7c6a56)
 addBox(woodParts,doorW+.24,wallH-plinthH-doorH-.08,.32,doorX,plinthH+doorH+.08+(wallH-plinthH-doorH-.08)/2,hd-.16,0x7a6855)

 // Spruce-green corner trim & belt-course molding
 for(const sx of [-hw+.06,hw-.06]){
  for(const sz of [-hd+.06,hd-.06]){
   addBox(paintParts,.17,lowerH+upperH+.04,.17,sx,plinthH+(lowerH+upperH)/2,sz,0x2b4a3e)
  }
 }
 addBox(paintParts,W+.18,.10,D+.18,0,plinthH+lowerH,0,0x2b4a3e)

 // CLASSIC TWO-PITCH QUÉBEC GAMBREL ROOF (steep lower slope + gentle upper slope + flared eaves!)
 const gLowW=1.35,gLowH=1.72,gUpH=.92
 const gUpW=hw-gLowW // 2.75 m half-span of upper slope
 const roofD=D+.96
 const lowLen=hypot(gLowW+.22,gLowH)+.10,lowAng=atan2(gLowH,gLowW+.22)
 const upLen=hypot(gUpW,gUpH)+.14,upAng=atan2(gUpH,gUpW)
 for(const side of [-1,1]){
  addBox(roofParts,lowLen,.13,roofD,side*(hw-gLowW/2+.08),wallH+gLowH/2-.04,0,0x585046,0,0,-side*lowAng,2.2)
  addBox(roofParts,upLen,.13,roofD,side*(gUpW/2),wallH+gLowH+gUpH/2+.02,0,0x645b50,0,0,-side*upAng,2.2)
 }
 addBox(roofParts,.22,.18,roofD+.12,0,wallH+gLowH+gUpH+.06,0x3c342c,0,0,0,2.2)
 // Double-sided pentagonal gambrel gable infill on front (+Z) and back (-Z)
 const addGambrelFace=(z)=>{
  const y0=wallH,y1=wallH+gLowH,y2=wallH+gLowH+gUpH
  const tris=[
   [-hw,y0,z, hw,y0,z, gUpW,y1,z],
   [-hw,y0,z, gUpW,y1,z, -gUpW,y1,z],
   [-gUpW,y1,z, gUpW,y1,z, 0,y2,z]
  ]
  for(const t of tris){
   for(const rev of [false,true]){
    const g1=new T.BufferGeometry()
    const v=rev?[t[0],t[1],t[2],t[6],t[7],t[8],t[3],t[4],t[5]]:t
    g1.setAttribute('position',new T.BufferAttribute(new Float32Array(v),3))
    g1.setAttribute('uv',new T.BufferAttribute(new Float32Array([0,0,1,0,.5,1]),2))
    g1.computeVertexNormals()
    addPart(woodParts,g1,0x786652)
   }
  }
 }
 addGambrelFace(hd-.04)
 addGambrelFace(-hd+.04)

 // PROJECTING 3-SIDED CANTED WHARF-VIEW BAY WINDOW on left front (x = -1.65, +Z)!
 const bayX=-1.65,bayZ=hd+.54,bayBaseY=plinthH+.62,bayWinY=plinthH+1.78
 addBox(stoneParts,2.45,.88,1.02,bayX,plinthH+.06,hd+.42,0xdadcd8,0,0,0,2.5) // granite bay base
 addBox(whiteParts,1.46,.66,.22,bayX,bayBaseY+.22,hd+.86,0xf2efe6) // canted bay center wainscot
 addBox(whiteParts,.94,.66,.22,bayX-1.05,bayBaseY+.22,hd+.46,0xeeebe2,-.78) // canted bay L wainscot
 addBox(whiteParts,.94,.66,.22,bayX+1.05,bayBaseY+.22,hd+.46,0xeeebe2,.78) // canted bay R wainscot
 // Three tall narrow vertical windows (center + 2 canted 38-deg side cheeks!)
 addHollowWindow(paintParts,glowParts,bayX,bayWinY,hd+.94,1.32,1.42,0,{cols:2,rows:3})
 addHollowWindow(paintParts,glowParts,bayX-1.08,bayWinY,hd+.48,.82,1.42,-.78,{cols:1,rows:3})
 addHollowWindow(paintParts,glowParts,bayX+1.08,bayWinY,hd+.48,.82,1.42,.78,{cols:1,rows:3})
 // Pitched cedar-shingle bay-window hood rooflet
 addBox(roofParts,2.95,.14,1.32,bayX,plinthH+2.72,hd+.58,0x585046,0,.28,0,2.0)

 // RECESSED SPRUCE-GREEN HALF-GLASS CLERK DOOR on right front (x = +1.95) + timber step!
 addBox(stoneParts,1.85,.44,1.10,doorX,plinthH-.18,hd+.52,0xd8dad6,0,0,0,2.5)
 addBox(paintParts,.15,doorH+.04,.34,doorX-doorW/2-.06,plinthH+doorH/2,hd-.10,0x2b4a3e)
 addBox(paintParts,.15,doorH+.04,.34,doorX+doorW/2+.06,plinthH+doorH/2,hd-.10,0x2b4a3e)
 addBox(paintParts,doorW+.30,.14,.34,doorX,plinthH+doorH+.06,hd-.10,0x2b4a3e)
 // Small bracketed rain-canopy over clerk door only
 addBox(roofParts,1.85,.11,1.15,doorX,plinthH+doorH+.38,hd+.52,0x585046,0,.22,0,2.0)
 // Swung-open spruce-green half-glass clerk door leaf
 addBox(paintParts,doorW-.08,doorH-.06,.075,doorX+doorW/2-.18,plinthH+doorH/2,hd-.68,0x2d4e42,.95)
 addBox(brassParts,.12,.05,.12,doorX+doorW/2-.46,plinthH+1.04,hd-.36,0xdcb44c,.95)

 // Cedar scaling-stamp bench grounded solidly + forged iron stamps & grounded grease barrels!
 addBox(woodParts,1.88,.12,.58,-1.85,plinthH+.54,hd+1.38,0x967e62)
 for(const bx of [-2.58,-1.12])addBox(woodParts,.12,1.15,.50,bx,plinthH-.05,hd+1.38,0x6d5944)
 addBox(ironParts,.36,.12,.14,-2.10,plinthH+.66,hd+1.38,0x343436,.3)
 addBox(ironParts,.36,.12,.14,-1.55,plinthH+.66,hd+1.34,0x343436,-.25)
 // Shield-granite side barrel pad so both grease barrels rest 100% flush with zero floating gap!
 addBox(stoneParts,1.02,plinthH+.55,1.72,3.55,plinthH/2-.28,hd+1.06,0xd8dad6,0,0,0,2.5)
 for(const [bx,bz] of [[3.55,hd+.68],[3.55,hd+1.42]]){
  addCyl(woodParts,.30,.28,.78,bx,plinthH+.39,bz,0x8b6e4e,10)
  addCyl(ironParts,.315,.315,.055,bx,plinthH+.18,bz,0x343436,10)
  addCyl(ironParts,.315,.315,.055,bx,plinthH+.58,bz,0x343436,10)
 }

 // Interior floor, tally desk inside the bay window, & shelves
 addBox(woodParts,W-.5,.16,D-.5,0,plinthH+.06,0,0x846e56)
 addBox(woodParts,3.4,.12,.85,0,plinthH+1.02,-hd+1.25,0x91785e)

 // West side tall 6-pane scaling window (4-piece hollow casing, zero z-fighting!)
 addHollowWindow(paintParts,glowParts,-hw,plinthH+1.84,.15,1.08,1.38,-PI/2,{cols:2,rows:3})

 // SCULPTURAL EMBLEM IN GAMBREL GABLE PEAK (ZERO TEXT!):
 // Oversized carved white-pine log end-disc ringed in iron & brass Crown-Stamp crest!
 const emY=wallH+1.38,emZ=hd+.10
 addCyl(ironParts,.68,.68,.09,0,emY,emZ,0x2a2e34,16,PI/2) // outer iron boom-ring
 addCyl(woodParts,.58,.58,.11,0,emY,emZ+.02,0xe4d4b4,16,PI/2) // pale pine end-grain face
 addCyl(woodParts,.24,.24,.12,0,emY+.03,emZ+.03,0xb4966c,12,PI/2) // darker heartwood core
 // Gleaming brass crown-stamp silhouette embossed across the pine end-disc!
 addBox(brassParts,.54,.08,.06,0,emY-.14,emZ+.09,0xe2bc52)
 addPart(brassParts,beamGeo([-.24,emY-.12,emZ+.09],[-.12,emY+.18,emZ+.09],.03,.03,6),0xe2bc52)
 addPart(brassParts,beamGeo([-.12,emY+.18,emZ+.09],[0,emY-.04,emZ+.09],.03,.03,6),0xe2bc52)
 addPart(brassParts,beamGeo([0,emY-.04,emZ+.09],[.12,emY+.18,emZ+.09],.03,.03,6),0xe2bc52)
 addPart(brassParts,beamGeo([.12,emY+.18,emZ+.09],[.24,emY-.12,emZ+.09],.03,.03,6),0xe2bc52)

 const stoneMesh=new T.Mesh(mergeParts(stoneParts),sharedShieldStoneMat())
 const whiteMesh=new T.Mesh(mergeParts(whiteParts),sharedWhitewashMat())
 const woodMesh=new T.Mesh(mergeParts(woodParts),sharedTimberMat())
 const paintMesh=new T.Mesh(mergeParts(paintParts),sharedPaintedMat())
 const roofMesh=new T.Mesh(mergeParts(roofParts),sharedShingleMat())
 const ironMesh=new T.Mesh(mergeParts(ironParts),sharedIronMat())
 const brassMesh=new T.Mesh(mergeParts(brassParts),sharedBrassMat())
 const glowMat=new T.MeshStandardMaterial({
  color:0x324656,emissive:0xffa83e,emissiveIntensity:.02,roughness:.14,metalness:.24,vertexColors:true
 })
 const glowMesh=new T.Mesh(mergeParts(glowParts),glowMat)
 for(const m of [stoneMesh,whiteMesh,woodMesh,paintMesh,roofMesh])m.castShadow=m.receiveShadow=true
 g.add(stoneMesh,whiteMesh,woodMesh,paintMesh,roofMesh,ironMesh,brassMesh,glowMesh)
 kit.root.add(g)

 const ca=cos(bldg.a||0),sa=sin(bldg.a||0)
 const lx=bldg.x+sa*(hd+1.9),lz=bldg.z+ca*(hd+1.9)
 kit.lights.push({x:lx,y:y+plinthH+2.65,z:lz,colour:0xffbe64,power:16,reach:20,on:g2=>(g2?.day??1)<.72?1:0})
 onKitTurn(kit,env=>{
  const night=env?.night!=null?env.night:max(0,min(1,1-(env?.day??1)*1.4))
  glowMat.emissiveIntensity=.02+night*1.32
 })
 onKitClose(kit,()=>{
  stoneMesh.geometry.dispose();whiteMesh.geometry.dispose();woodMesh.geometry.dispose()
  paintMesh.geometry.dispose();roofMesh.geometry.dispose();ironMesh.geometry.dispose()
  brassMesh.geometry.dispose();glowMesh.geometry.dispose();glowMat.dispose()
 })
}

// ── Main Hero Prop: 46 m Timber-Slide Chute, Live Sawlogs, Boom Pond,
//    Timber Boat Wharf, Runaway 3-Act Pine-Tar Caulking Kettle Comedy,
//    Crossed Peavey-Pole Wharf Arrival Monument (ZERO text!) & Dusk Glow ────
function drawWolseleyTimberSlide(kit){
 const s=kit.site
 const ground=kit.ground
 const disposables=[]
 const host=new T.Group()
 kit.root.add(host)

 const waterHost=new T.Group()
 waterHost.position.set(0,-s.y,0)
 host.add(waterHost)

 // 1. Layered feathered bark-mulch, mud-rut & tar-soot yard apron
 buildSlideYardApron(kit,host,disposables)

 const stoneParts=[],timberParts=[],wetParts=[],ironParts=[],pineBarkParts=[],pineEndParts=[],whiteParts=[],paintParts=[],brassParts=[]
 const wStoneParts=[],wTimberParts=[],wIronParts=[],wPineBarkParts=[],wPineEndParts=[]
 const pineMats=whitePineLogMaterials()
 const tStone=2.5

 // 2. 46 m Wet Timber-Crib Log Slide ("Glissoire à Billes") from lx=+32 down to lx=-14.5!
 const chuteX0=32.0,chuteX1=-14.5
 const chuteY0=ground(chuteX0,0)+.65
 const chuteY1=-s.y+.88
 const chuteDx=chuteX1-chuteX0
 const chuteDy=chuteY1-chuteY0
 const chuteLen=hypot(chuteDx,chuteDy)
 const chutePitch=atan2(chuteDy,abs(chuteDx))
 const chuteYAt=u=>chuteY0+chuteDy*u
 const chuteXAt=u=>chuteX0+chuteDx*u

 const nBents=11
 for(let b=0;b<=nBents;b++){
  const u=b/nBents
  const bx=chuteXAt(u),by=chuteYAt(u)
  const gy=max(-s.y-1.6,ground(bx,0))
  const drop=max(.6,by-gy)
  const spread=1.18+drop*.11
  if(b>=7){
   const cribH=max(1.2,drop*.48)
   addBox(stoneParts,2.1,cribH+1.2,3.4,bx,gy+cribH/2-.5,0,0xdedfda,0,0,0,tStone)
  }
  for(const side of [-1,1]){
   addPart(timberParts,beamGeo([bx,gy-.35,side*spread],[bx,by-.12,side*1.12],.13,.12,6),0x7c644c)
  }
  addPart(timberParts,beamGeo([bx,by-.14,-1.45],[bx,by-.14,1.45],.14,.14,6),0x725b44)
  if(drop>1.6){
   addPart(timberParts,beamGeo([bx,gy+.28,-spread*.86],[bx,by-.35,1.08],.07,.07,5),0x6b5640)
   addPart(timberParts,beamGeo([bx,gy+.28,spread*.86],[bx,by-.35,-1.08],.07,.07,5),0x6b5640)
  }
 }

 const midX=(chuteX0+chuteX1)/2,midY=(chuteY0+chuteY1)/2
 addBox(wetParts,chuteLen,.18,1.88,midX,midY,0,0x7e7262,0,0,-chutePitch)
 for(const side of [-1,1]){
  addBox(timberParts,chuteLen,.88,.24,midX,midY+.46,side*1.02,0x856d54,0,side*.24,-chutePitch)
  addBox(timberParts,chuteLen,.16,.28,midX,midY+.90,side*1.12,0x6e5842,0,0,-chutePitch)
  addBox(ironParts,chuteLen,.05,.12,midX,midY+.11,side*.46,0x484a4c,0,0,-chutePitch)
 }
 const catLen=chuteLen*.62
 const catX0=chuteXAt(.38),catY0=chuteYAt(.38)
 const catMidX=(catX0+chuteX1)/2,catMidY=(catY0+chuteY1)/2
 addBox(timberParts,catLen,.12,.92,catMidX,catMidY+.26,-1.72,0x927a60,0,0,-chutePitch)
 addPart(timberParts,beamGeo([catX0,catY0+1.25,-2.12],[chuteX1,chuteY1+1.25,-2.12],.055,.055,5),0x887058)
 for(let k=0;k<=6;k++){
  const u=.38+(k/6)*.62
  const px=chuteXAt(u),py=chuteYAt(u)
  addBox(timberParts,.10,1.15,.10,px,py+.78,-2.12,0x6e5842)
 }

 const topY=chuteY0
 addBox(timberParts,5.8,.24,9.6,chuteX0+1.8,topY-.06,0,0x8a7258)
 for(const gz of [-4.2,0,4.2])addBox(timberParts,.22,3.4,.22,chuteX0+4.2,topY-1.8,gz,0x6b5640)
 for(const side of [-1,1]){
  addBox(timberParts,.26,4.2,.26,chuteX0-.6,topY+2.0,side*1.32,0x644f3c)
 }
 addBox(timberParts,.32,.34,3.15,chuteX0-.6,topY+4.05,0,0x644f3c)
 addBox(paintParts,.08,.65,1.05,chuteX0-.6,topY+4.55,1.25,0xb63c2e)
 addPart(timberParts,beamGeo([chuteX0+.4,topY+.95,1.1],[chuteX0+4.5,topY+1.65,10.5],.28,.28,6),0x7c644b)
 for(let r=0;r<3;r++){
  for(let k=0;k<4-r;k++){
   const lx=chuteX0+1.2+k*.58+r*.28,ly=topY+.34+r*.46
   addPineLog(pineBarkParts,pineEndParts,{
    len:4.4,r0:.25,r1:.24,x:lx,y:ly,z:-3.1,rx:PI/2,seg:10,
    barkTint:k%2?0xded8ce:0xd0c9be,endTint:0xf4ecdc,seed:810+r*13+k
   })
   addPineLog(pineBarkParts,pineEndParts,{
    len:4.2,r0:.25,r1:.24,x:lx,y:ly,z:3.1,rx:PI/2,seg:10,
    barkTint:k%2?0xd8d2c8:0xcac3b8,endTint:0xf0e8d8,seed:850+r*13+k
   })
  }
 }
 const gateGeo=paintGeo(new T.BoxGeometry(.16,1.35,2.25),0x725b44)
 const gateMesh=new T.Mesh(gateGeo,sharedTimberMat())
 gateMesh.position.set(chuteX0-.6,topY+1.15,0)
 host.add(gateMesh)
 disposables.push(gateGeo)

 // Lower Wire-Pulley Sluice Trip-Lever at (-5.8, -4.2) + overhead wire running to upper headgate
 {
  const lx=-5.8,lz=-4.2,ly=ground(lx,lz)
  addBox(stoneParts,1.15,.55,1.15,lx,ly+.25,lz,0xdadcd8,0,0,0,tStone)
  addBox(timberParts,.18,1.55,.18,lx,ly+1.05,lz,0x6a5540)
  addBox(ironParts,.55,.22,.28,lx,ly+1.02,lz,0x363638)
  addPart(ironParts,beamGeo([lx,ly+1.65,lz],[chuteX0-.6,topY+3.85,-1.25],.022,.022,5),0x3c3e42)
 }
 const leverPivot=new T.Group()
 leverPivot.position.set(-5.8,ground(-5.8,-4.2)+1.02,-4.2)
 const levG=paintGeo(new T.CylinderGeometry(.032,.038,1.35,6),0x9c3228)
 levG.translate(0,.65,0)
 const leverMesh=new T.Mesh(levG,sharedIronMat())
 leverPivot.add(leverMesh)
 host.add(leverPivot)
 disposables.push(levG)

 // 3. Walkable Timber Boat Wharf ("Quai de la Glissoire") at lz = +12.5, lx = -8.5..-25.5
 const wharfDeckY=1.15
 {
  const wX0=-8.0,wX1=-25.5,wZ=12.5,wW=4.2
  for(const cx of [-9.5,-15.5,-21.5,-24.6]){
   addBox(wStoneParts,2.2,3.4,wW+.2,cx,wharfDeckY-1.85,wZ,0xdcded8,0,0,0,tStone)
   for(const dz of [-wW/2-.06,wW/2+.06]){
    addCyl(wTimberParts,.14,.15,3.8,cx,wharfDeckY-.45,wZ+dz,0x6e5842,8)
   }
  }
  const wLen=abs(wX1-wX0)
  addBox(wTimberParts,wLen,.22,wW,(wX0+wX1)/2,wharfDeckY-.11,wZ,0x947c60)
  for(const dz of [-wW/2+.14,wW/2-.14]){
   addBox(wTimberParts,wLen,.16,.20,(wX0+wX1)/2,wharfDeckY+.08,wZ+dz,0x735c44)
  }
  const rampEndY=s.y+ground(-5.2,wZ)
  const rDx=2.8,rDy=rampEndY-wharfDeckY,rLen=hypot(rDx,rDy),rAng=atan2(rDy,rDx)
  addBox(wTimberParts,rLen+.2,.20,wW-0.2,-6.6,(wharfDeckY+rampEndY)/2-.10,wZ,0x8e765c,0,0,rAng)
  for(const [bx,bz] of [[-14.8,wZ-1.7],[-24.6,wZ-1.65],[-24.6,wZ+1.65]]){
   addCyl(wIronParts,.13,.15,.46,bx,wharfDeckY+.23,bz,0x343638,10)
   addCyl(wIronParts,.18,.18,.08,bx,wharfDeckY+.44,bz,0x343638,10)
  }
  addBox(wTimberParts,.16,3.45,.16,-24.4,wharfDeckY+1.72,wZ-1.85,0x963228)
  addBox(wIronParts,.06,.06,.56,-24.4,wharfDeckY+3.36,wZ-2.08,0x2c2e30)
  addCyl(wIronParts,.13,.10,.30,-24.4,wharfDeckY+3.08,wZ-2.32,0x2c2e30,8)
  addBox(wTimberParts,.86,.78,.86,-11.8,wharfDeckY+.39,wZ+1.15,0xb89668,.2)
  addCyl(wTimberParts,.30,.28,.78,-13.0,wharfDeckY+.39,wZ+1.25,0x92724e,10)
  addCyl(wIronParts,.315,.315,.05,-13.0,wharfDeckY+.20,wZ+1.25,0x323436,10)
  addCyl(wIronParts,.315,.315,.05,-13.0,wharfDeckY+.58,wZ+1.25,0x323436,10)
  kit.lights.push({x:-24.0,y:wharfDeckY+3.05-s.y,z:wZ-2.3,colour:0xffbe62,power:18,reach:24,on:g2=>(g2?.day??1)<.72?1:0})
 }

 // 4. Chained Cedar Floating Log-Boom Pond (4 cool-grey stone boom-cribs + boom sticks + 24 logs)
 const boomPts=[
  [-15.0,10.2],[-30.5,8.2],[-36.5,-2.5],[-31.5,-13.8],[-14.5,-14.5]
 ]
 for(let i=1;i<boomPts.length;i++){
  const [cx,cz]=boomPts[i]
  addBox(wStoneParts,2.6,4.2,2.6,cx,-.65,cz,0xd8dad6,0,0,0,tStone)
  addBox(wTimberParts,2.78,.28,2.78,cx,1.32,cz,0x745d46)
  addCyl(wTimberParts,.14,.14,1.35,cx,1.95,cz,0x644f3c,8)
 }
 for(let i=0;i<boomPts.length-1;i++){
  const [ax,az]=boomPts[i],[bx,bz]=boomPts[i+1]
  const segs=3
  for(let k=0;k<segs;k++){
   const u0=k/segs+.02,u1=(k+1)/segs-.02
   const x0=ax+(bx-ax)*u0,z0=az+(bz-az)*u0
   const x1=ax+(bx-ax)*u1,z1=az+(bz-az)*u1
   const bLen=hypot(x1-x0,z1-z0),bYaw=atan2(x1-x0,z1-z0)
   addPineLog(wPineBarkParts,wPineEndParts,{
    len:bLen,r0:.22,r1:.22,x:(x0+x1)/2,y:.08,z:(z0+z1)/2,rx:PI/2,ry:bYaw,seg:8,
    barkTint:0xc4beb4,endTint:0xdcd2be,seed:910+i*11+k
   })
   addPart(wIronParts,beamGeo([ax+(bx-ax)*(u1-.02),.12,az+(bz-az)*(u1-.02)],[ax+(bx-ax)*(u1+.04),.12,az+(bz-az)*(u1+.04)],.055,.055,5),0x36383a)
  }
 }
 const N_BOOM_LOGS=24
 const _bBark=[],_bEnd=[]
 addPineLog(_bBark,_bEnd,{len:4.6,r0:.25,r1:.23,rz:PI/2,seg:10,barkTint:0xc8c2b8,endTint:0xe6dcc8,seed:920})
 const boomBarkGeo=mergeParts(_bBark)
 const boomEndGeo=mergeParts(_bEnd)
 const boomBarkInst=new T.InstancedMesh(boomBarkGeo,pineMats.bark,N_BOOM_LOGS)
 const boomEndInst=new T.InstancedMesh(boomEndGeo,pineMats.end,N_BOOM_LOGS)
 boomBarkInst.castShadow=false;boomBarkInst.receiveShadow=true;boomBarkInst.frustumCulled=false
 boomEndInst.castShadow=false;boomEndInst.receiveShadow=true;boomEndInst.frustumCulled=false
 waterHost.add(boomBarkInst,boomEndInst)
 disposables.push(boomBarkGeo,boomEndGeo)
 const boomRng=makeRng(91499)
 const boomLogSpecs=[]
 for(let i=0;i<N_BOOM_LOGS;i++){
  boomLogSpecs.push({
   x:-20.0-boomRng()*12.8,
   z:-11.2+boomRng()*18.0,
   yaw:-.45+boomRng()*.90,
   len:.85+boomRng()*.34,
   phase:boomRng()*PI*2
  })
 }

 // 5. LIVE 3-ACT RUNAWAY PINE-TAR CAULKING KETTLE COMEDY at (-4.4, 4.6)!
 //    Lid blows 1.65 m skyward spinning, jib-arm tar-bucket catches rim & tips,
 //    launching Télesphore's bright yellow oilskin sou'wester hat into the air!
 const kx=-4.4,kz=4.6,ky=ground(kx,kz)
 const emberParts=[]
 {
  addBox(stoneParts,2.15,.86,.62,kx,ky+.43,kz-.76,0xdcded8,0,0,0,tStone)
  addBox(stoneParts,2.15,.86,.62,kx,ky+.43,kz+.76,0xdcded8,0,0,0,tStone)
  addBox(stoneParts,.68,.86,1.10,kx+.74,ky+.43,kz,0xd6d8d4,0,0,0,tStone)
  addBox(stoneParts,2.30,.15,2.30,kx,ky+.92,kz,0xc8ccca,0,0,0,tStone)
  addBox(ironParts,1.42,.12,.92,kx-.28,ky+.08,kz,0x221a16)
  // Cast-iron cauldron & glossy bubbling tar pitch
  addCyl(ironParts,.68,.54,.84,kx,ky+1.30,kz,0x2a2c2e,14)
  addCyl(ironParts,.74,.74,.08,kx,ky+1.72,kz,0x343638,14)
  addCyl(ironParts,.62,.62,.06,kx,ky+1.68,kz,0x141312,12)
  // Upright jib-crane mast post on NE corner of hearth
  addBox(timberParts,.16,2.95,.16,kx+1.28,ky+1.47,kz-.65,0x66523e)
  // Charred cedar splits + cherry coals + fat pine-knot pile right beside the open hearth mouth!
  for(const [cx,cy,cz,rx] of [[-.52,.22,-.18,.22],[-.48,.22,.18,-.24],[-.56,.30,0,.06]]){
   addCyl(timberParts,.062,.072,.74,kx+cx,ky+cy,kz+cz,0x261b15,6,PI/2+rx,0,.22)
  }
  for(let i=0;i<7;i++){
   const cg=new T.DodecahedronGeometry(.072+(i%2)*.022,0)
   cg.scale(1.15,.55,1.0)
   cg.translate(kx-.42+(i%3-.9)*.12,ky+.18+(i%2)*.04,kz+((i-3)*.11))
   addPart(emberParts,cg,i%2?0xc43c0e:0x88240a)
  }
  // Stacked birch-bark bale & fat pine-knot sabotage pile beside hearth
  addBox(whiteParts,.86,.52,.66,kx-.35,ky+.26,kz+1.48,0xe6e0d2,.22)
  addBox(timberParts,.78,.46,.58,kx+1.82,ky+.23,kz+1.35,0xa48862,-.2)
 }
 const emberMat=new T.MeshStandardMaterial({
  color:0x942c0e,emissive:0xc83a0a,emissiveIntensity:.75,roughness:.76,vertexColors:true
 })
 const emberMesh=new T.Mesh(mergeParts(emberParts),emberMat)
 host.add(emberMesh)
 disposables.push(emberMesh.geometry,emberMat)
 const kettleFire=burning(blaze(kx-.56,ky+.24,kz,.80,.70,{n:5,depth:.36,sparks:true,smoke:0,halo:1.6}))
 host.add(kettleFire)

 // Animated Iron-Banded Cedar Kettle Lid (blasts 1.65 m skyward spinning on boil-over!)
 const lidBaseY=ky+1.77
 const lidPivot=new T.Group()
 lidPivot.position.set(kx,lidBaseY,kz)
 host.add(lidPivot)
 const lidWood=[],lidIron=[]
 addCyl(lidWood,.68,.70,.08,0,0,0,0x9e7a52,14)
 addBox(lidIron,1.24,.04,.09,0,.05,0,0x2a2e34)
 addBox(lidIron,.09,.04,1.24,0,.05,0,0x2a2e34)
 addCyl(lidIron,.12,.12,.14,0,.11,0,0xb83428,8) // red painted handle knob for high visibility!
 const lidWoodMesh=new T.Mesh(mergeParts(lidWood),sharedTimberMat())
 const lidIronMesh=new T.Mesh(mergeParts(lidIron),sharedPaintedMat())
 lidWoodMesh.castShadow=true
 lidPivot.add(lidWoodMesh,lidIronMesh)
 disposables.push(lidWoodMesh.geometry,lidIronMesh.geometry)

 // Animated Swinging Jib-Arm + Tipping Iron Tar-Bucket hanging over the cauldron!
 const tarJibPivot=new T.Group()
 tarJibPivot.position.set(kx+1.28,ky+2.76,kz-.65)
 host.add(tarJibPivot)
 const tjWood=[],tjIron=[]
 addPart(tjWood,beamGeo([0,0,0],[-1.32,0,.70],.075,.065,6),0x6e5842)
 addPart(tjWood,beamGeo([0,-.72,0],[-.78,0,.42],.05,.05,6),0x624e3a)
 addCyl(tjIron,.022,.022,.52,-1.28,-.26,.68,0x2c3036,6)
 const tjWoodMesh=new T.Mesh(mergeParts(tjWood),sharedTimberMat())
 const tjIronMesh=new T.Mesh(mergeParts(tjIron),sharedIronMat())
 tarJibPivot.add(tjWoodMesh,tjIronMesh)
 disposables.push(tjWoodMesh.geometry,tjIronMesh.geometry)

 const bucketPivot=new T.Group()
 bucketPivot.position.set(-1.28,-.52,.68)
 tarJibPivot.add(bucketPivot)
 const bkIron=[],bkPaint=[]
 addCyl(bkIron,.22,.16,.34,0,-.22,0,0x282c32,10)
 addCyl(bkPaint,.20,.20,.05,0,-.06,0,0x141312,10) // glossy tar rim
 const bkIronMesh=new T.Mesh(mergeParts(bkIron),sharedIronMat())
 const bkPaintMesh=new T.Mesh(mergeParts(bkPaint),sharedPaintedMat())
 bucketPivot.add(bkIronMesh,bkPaintMesh)
 disposables.push(bkIronMesh.geometry,bkPaintMesh.geometry)

 // TÉLESPHORE'S FLYING YELLOW OILSKIN SOU'WESTER HAT & CAULKING MALLET!
 // Perched on the white birch-bark bale beside the hearth (parented to host!),
 // rockets 1.55 m skyward tumbling in mid-air during Act 1 & Act 2!
 const hatX=kx-.35,hatZ=kz+1.48,hatBaseY=ky+.56
 const hatGroup=new T.Group()
 hatGroup.position.set(hatX,hatBaseY,hatZ)
 host.add(hatGroup)
 const hatPaint=[],hatWood=[]
 addCyl(hatPaint,.34,.38,.06,0,.04,0,0xe6b828,12) // wide yellow oilskin rain brim
 addCyl(hatPaint,.15,.22,.22,0,.16,0,0xf0c638,10) // yellow sou'wester crown
 addCyl(hatPaint,.225,.225,.05,0,.08,0,0x262a30,10) // dark tar-stained hatband
 // Wooden caulking mallet bouncing right alongside the sou'wester
 addPart(hatWood,beamGeo([.28,.06,-.08],[.28,.06,.30],.022,.022,6),0x9c7c58)
 addCyl(hatWood,.07,.07,.20,.28,.07,.30,0x6e543c,8,0,0,PI/2)
 const hatPaintMesh=new T.Mesh(mergeParts(hatPaint),sharedPaintedMat())
 const hatWoodMesh=new T.Mesh(mergeParts(hatWood),sharedTimberMat())
 hatPaintMesh.castShadow=true
 hatGroup.add(hatPaintMesh,hatWoodMesh)
 disposables.push(hatPaintMesh.geometry,hatWoodMesh.geometry)

 // 6. WHARF-HEAD ARRIVAL MONUMENT at (-7.6, 15.6) - ZERO TEXT BOARDS!
 //    4.2 m Crossed Peavey-Pole Arch on Shield-Granite Cribwork suspending a
 //    swinging Crimson Boom-Chain Ring & Carved Pine End-Disc facing West Arm!
 const mx=-7.6,mz=15.6,my=ground(mx,mz)
 addBox(stoneParts,1.85,.62,2.85,mx,my+.28,mz,0xdadcd8,0,0,0,tStone)
 // Twin 4.2 m crossed tamarack peavey-poles rising in a bold X arch!
 addPart(timberParts,beamGeo([mx,my+.45,mz-1.15],[mx,my+4.25,mz+1.05],.095,.075,8),0x7c6248)
 addPart(timberParts,beamGeo([mx,my+.45,mz+1.15],[mx,my+4.25,mz-1.05],.095,.075,8),0x7c6248)
 // Forged steel pike-tips & curved peavey cant-hooks crowning both poles!
 addCyl(ironParts,.01,.075,.52,mx,my+4.46,mz+1.18,0x30343a,6,.48)
 addCyl(ironParts,.01,.075,.52,mx,my+4.46,mz-1.18,0x30343a,6,-.48)
 addBox(ironParts,.08,.48,.18,mx,my+3.85,mz+.96,0x2a2e34,0,.45)
 addBox(ironParts,.08,.48,.18,mx,my+3.85,mz-.96,0x2a2e34,0,-.45)
 // Iron collar binding the peavey crossing + horizontal boom-chain arm toward water (-X)
 addBox(ironParts,.26,.26,.28,mx,my+2.42,mz,0x2c3036)
 addBox(ironParts,1.35,.09,.09,mx-.58,my+2.86,mz,0x2c3036)
 addPart(ironParts,beamGeo([mx,my+2.36,mz],[mx-1.08,my+2.86,mz],.032,.032,6),0x2c3036)

 // Swinging Crimson Boom-Chain Ring & Carved Pine End-Disc Medallion (zero text!)
 const monSignPivot=new T.Group()
 monSignPivot.position.set(mx-1.05,my+2.82,mz)
 host.add(monSignPivot)
 const msIron=[],msPaint=[],msWood=[],msBrass=[]
 addCyl(msIron,.02,.02,.38,0,-.19,-.22,0x2c3036,6)
 addCyl(msIron,.02,.02,.38,0,-.19,.22,0x2c3036,6)
 addCyl(msPaint,.54,.54,.10,0,-.82,0,0xb43228,16,0,PI/2) // crimson boom ring
 addCyl(msWood,.42,.42,.12,0,-.82,0,0xe6d6b6,16,0,PI/2) // pale pine end-grain core
 addCyl(msWood,.16,.16,.13,0,-.80,0,0xb09268,12,0,PI/2) // darker heartwood
 // Brass log-hook cross embossed cleanly on both faces
 addBox(msBrass,.15,.44,.07,0,-.82,0,0xe4be54)
 addBox(msBrass,.15,.07,.44,0,-.82,0,0xe4be54)
 const msIronMesh=new T.Mesh(mergeParts(msIron),sharedIronMat())
 const msPaintMesh=new T.Mesh(mergeParts(msPaint),sharedPaintedMat())
 const msWoodMesh=new T.Mesh(mergeParts(msWood),sharedTimberMat())
 const msBrassMesh=new T.Mesh(mergeParts(msBrass),sharedBrassMat())
 monSignPivot.add(msIronMesh,msPaintMesh,msWoodMesh,msBrassMesh)
 disposables.push(msIronMesh.geometry,msPaintMesh.geometry,msWoodMesh.geometry,msBrassMesh.geometry)

 // Merge static PBR meshes
 const addMerged=(target,parts,mat)=>{
  if(!parts.length)return
  const m=new T.Mesh(mergeParts(parts),mat)
  m.castShadow=true;m.receiveShadow=true
  target.add(m)
  disposables.push(m.geometry)
 }
 addMerged(host,stoneParts,sharedShieldStoneMat())
 addMerged(host,timberParts,sharedTimberMat())
 addMerged(host,wetParts,sharedWetPlankMat())
 addMerged(host,ironParts,sharedIronMat())
 addMerged(host,pineBarkParts,pineMats.bark)
 addMerged(host,pineEndParts,pineMats.end)
 addMerged(host,whiteParts,sharedWhitewashMat())
 addMerged(host,paintParts,sharedPaintedMat())
 addMerged(host,brassParts,sharedBrassMat())

 addMerged(waterHost,wStoneParts,sharedShieldStoneMat())
 addMerged(waterHost,wTimberParts,sharedTimberMat())
 addMerged(waterHost,wIronParts,sharedIronMat())
 addMerged(waterHost,wPineBarkParts,pineMats.bark)
 addMerged(waterHost,wPineEndParts,pineMats.end)

 // 7. Three Live Animated White-Pine Sawlogs Shooting Down the 46 m Chute
 const _sBark=[],_sEnd=[]
 addPineLog(_sBark,_sEnd,{len:4.8,r0:.27,r1:.25,rz:PI/2,seg:10,barkTint:0xd6d0c6,endTint:0xf2e8d4,seed:940})
 const slideBarkGeo=mergeParts(_sBark)
 const slideEndGeo=mergeParts(_sEnd)
 const slideLogs=[]
 for(let i=0;i<3;i++){
  const grp=new T.Group()
  const bm=new T.Mesh(slideBarkGeo,pineMats.bark)
  const em=new T.Mesh(slideEndGeo,pineMats.end)
  bm.castShadow=bm.receiveShadow=true
  em.castShadow=em.receiveShadow=true
  grp.add(bm,em)
  host.add(grp)
  slideLogs.push(grp)
 }
 disposables.push(slideBarkGeo,slideEndGeo)

 // 8. Animated White-Water Splash Spray + Expanding Ripple Rings at Chute Foot
 const splashTex=makeSoftPuffTex(244,250,254)
 const puffGeo=new T.PlaneGeometry(1,1)
 const splashPuffs=[]
 for(let i=0;i<4;i++){
  const mat=new T.MeshBasicMaterial({map:splashTex,transparent:true,opacity:0,depthWrite:false,side:T.DoubleSide})
  const m=new T.Mesh(puffGeo,mat)
  waterHost.add(m)
  splashPuffs.push({mesh:m,phase:i/4,ox:-17.6-((i%2)*1.5),oz:(i-1.5)*.65})
  disposables.push(mat)
 }
 const ringTex=makeCanvasTex(128,128,(ctx,W,H)=>{
  const g=ctx.createRadialGradient(W/2,H/2,W*.26,W/2,H/2,W*.49)
  g.addColorStop(0,'rgba(240,248,255,0)')
  g.addColorStop(.55,'rgba(240,248,255,0.62)')
  g.addColorStop(1,'rgba(240,248,255,0)')
  ctx.fillStyle=g;ctx.fillRect(0,0,W,H)
 })
 const ringGeo=new T.PlaneGeometry(1,1)
 ringGeo.rotateX(-PI/2)
 const ringMat=new T.MeshBasicMaterial({map:ringTex,transparent:true,opacity:.55,depthWrite:false})
 const splashRing=new T.Mesh(ringGeo,ringMat)
 splashRing.position.set(-18.2,.08,0)
 waterHost.add(splashRing)
 disposables.push(splashTex,puffGeo,ringTex,ringGeo,ringMat)

 // 9. Animated Steaming Pine-Tar Kettle Plume (boosted by runaway kettle geyser!)
 const steamTex=makeSoftPuffTex(248,244,238)
 const steamPuffs=[]
 for(let i=0;i<6;i++){
  const mat=new T.MeshBasicMaterial({map:steamTex,transparent:true,opacity:.40,depthWrite:false,side:T.DoubleSide})
  const m=new T.Mesh(puffGeo,mat)
  host.add(m)
  steamPuffs.push({mesh:m,phase:i/6})
  disposables.push(mat)
 }
 disposables.push(steamTex)

 // 10. Evening-Only Warm Amber Lantern & Tar-Kettle Ground/Wharf Pools
 const poolTex=makeCanvasTex(256,256,(ctx,W,H)=>{
  const g=ctx.createRadialGradient(W/2,H/2,4,W/2,H/2,W/2)
  g.addColorStop(0,'rgba(255,176,76,0.84)')
  g.addColorStop(.46,'rgba(255,138,50,0.40)')
  g.addColorStop(1,'rgba(255,98,24,0)')
  ctx.fillStyle=g;ctx.fillRect(0,0,W,H)
 })
 const poolMat=new T.MeshBasicMaterial({
  map:poolTex,transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending
 })
 const poolGeos=[]
 for(const [px,pz,pw,pd] of [
  [kx,kz-.6,11.5,10.5],
  [-6.8,-3.5,10.5,9.5],
  [-8.6,9.8,10.5,9.5],
  [-4.2,-10.8,10.5,8.5],
  [-3.8,11.4,10.5,8.5]
 ]){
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

 const wharfPoolGeo=new T.PlaneGeometry(14.5,5.4)
 wharfPoolGeo.rotateX(-PI/2)
 wharfPoolGeo.translate(-19.2,wharfDeckY+.035,12.5)
 const wharfPoolMesh=new T.Mesh(wharfPoolGeo,poolMat)
 wharfPoolMesh.visible=false
 waterHost.add(wharfPoolMesh)
 disposables.push(poolTex,poolMat,yardPoolsMesh.geometry,wharfPoolGeo)

 const haloMesh=burning([
  ['halo',-9.6,ground(-9.6,10.6)+2.95,10.6,1.30,.88],
  ['wick',-9.6,ground(-9.6,10.6)+2.93,10.6,.11,.18],
  ['halo',-4.6,ground(-4.6,-7.6)+2.95,-7.6,1.30,.88],
  ['wick',-4.6,ground(-4.6,-7.6)+2.93,-7.6,.11,.18],
  ['halo',-24.4,wharfDeckY+3.08-s.y,10.18,1.38,.90],
  ['wick',-24.4,wharfDeckY+3.06-s.y,10.18,.11,.18]
 ])
 haloMesh.visible=false
 host.add(haloMesh)

 const kettleLight={x:kx,y:ky+1.55,z:kz-.8,colour:0xff8e34,power:24,reach:22,on:g2=>(g2?.day??1)<.76?1:0}
 const chuteLight={x:-9.5,y:ground(-9.5,-2.0)+3.2,z:-2.0,colour:0xffb85e,power:18,reach:22,on:g2=>(g2?.day??1)<.72?1:0}
 const yardLight={x:-5.5,y:ground(-5.5,8.5)+3.4,z:8.5,colour:0xffbc62,power:16,reach:20,on:g2=>(g2?.day??1)<.72?1:0}
 kit.lights.push(kettleLight,chuteLight,yardLight)

 let rushUntil=0,tarUntil=0,localChaosUntil=0,localChaosLevel=0
 if(kit.onEvent){
  kit.onEvent(ev=>{
   const id=ev?.id||ev?.doing||''
   const now=performance.now()*.001
   if(id==='trip-sluice')rushUntil=now+18
   if(id==='warm-pine-tar')tarUntil=now+16
   if(id==='stoke-tar-kettle'){
    localChaosLevel=now<localChaosUntil?min(3,localChaosLevel+1):1
    localChaosUntil=now+28
   }
  })
 }

 const dummy=new T.Object3D()

 onKitTurn(kit,env=>{
  const wTime=env?.g?.w?.time??env?.t??0
  const now=performance.now()*.001
  const siteState=env?.g?.w?.province?.sites?.state
  const srvChaosActive=siteState&&(siteState[SLIDE_ID+'.gagChaosAt']??-999)+28>wTime
  const srvChaos=srvChaosActive?(siteState[SLIDE_ID+'.gagLevel']||1):0
  const locChaos=now<localChaosUntil?localChaosLevel:0
  const chaos=max(srvChaos,locChaos)

  const srvRush=siteState&&(siteState[SLIDE_ID+'.sluiceRushAt']??-999)+18>wTime?1:0
  const rush=max(srvRush,max(0,min(1,(rushUntil-now)/18)))
  const srvTar=siteState&&(siteState[SLIDE_ID+'.tarBurstAt']??-999)+16>wTime?1:0
  const tarBoost=max(srvTar,max(0,min(1,(tarUntil-now)/16)))

  const night=env?.night!=null?env.night:max(0,min(1,1-(env?.day??1)*1.4))
  const st=wolseleySlideState(wTime,rush)
  const gag=wolseleyYardGagState(wTime,chaos)

  // Move sluice headgate & lower trip-lever
  gateMesh.position.y=topY+.88+st.gateOpen*1.05
  leverPivot.rotation.z=-.38-st.gateOpen*.55

  // LIVE 3-ACT RUNAWAY PINE-TAR KETTLE COMEDY!
  lidPivot.position.set(kx,lidBaseY+gag.lidHop,kz)
  lidPivot.rotation.set(gag.lidTilt,gag.lidSpin,gag.lidTilt*.65)
  tarJibPivot.rotation.y=gag.jibYaw
  bucketPivot.rotation.z=gag.bucketTip
  hatGroup.position.set(hatX,hatBaseY+gag.hatHop,hatZ)
  hatGroup.rotation.set(gag.hatSpin*.65,gag.hatSpin*.4,gag.hatSpin)

  // Gentle West Arm breeze sway on the wharf-head peavey medallion
  monSignPivot.rotation.z=sin(wTime*1.4)*.08

  // Animate 3 peeled white-pine sawlogs rushing down the 46 m wet chute into the splash pond
  for(let i=0;i<3;i++){
   const lg=st.logs[i],mesh=slideLogs[i]
   if(lg.stage==='wait'){
    mesh.visible=false
   }else if(lg.stage==='chute'){
    mesh.visible=true
    const lx=chuteXAt(lg.u),ly=chuteYAt(lg.u)+.36
    mesh.position.set(lx,ly,sin(lg.u*12+i)*.10)
    mesh.rotation.set(0,0,-chutePitch)
   }else if(lg.stage==='leap'){
    mesh.visible=true
    const u=lg.u
    const lx=chuteX1-u*3.9
    const ly=chuteY1+.34-u*1.12-u*u*.95
    mesh.position.set(lx,ly,0)
    mesh.rotation.set(0,0,-chutePitch-.22*u)
   }else{
    mesh.visible=true
    const u=lg.u
    const lx=chuteX1-3.9-u*7.2
    const ly=-s.y-.04+sin(u*PI*5)*.22*(1-u)
    mesh.position.set(lx,ly,(i-1)*u*2.4)
    mesh.rotation.set(0,(i-1)*u*.45,sin(u*PI*4)*.14*(1-u))
   }
  }

  // Animate bobbing white-pine sawlogs inside the chained cedar boom pond
  for(let i=0;i<N_BOOM_LOGS;i++){
   const b=boomLogSpecs[i]
   const bob=sin(wTime*1.3+b.phase)*.07
   const roll=sin(wTime*1.1+b.phase*1.3)*.06
   dummy.position.set(b.x,bob,b.z)
   dummy.rotation.set(roll,b.yaw,0)
   dummy.scale.set(b.len,1,1)
   dummy.updateMatrix()
   boomBarkInst.setMatrixAt(i,dummy.matrix)
   boomEndInst.setMatrixAt(i,dummy.matrix)
  }
  boomBarkInst.instanceMatrix.needsUpdate=true
  boomEndInst.instanceMatrix.needsUpdate=true

  // Animate chute-foot white-water splash spray & expanding foam ring
  const camPos=env?.g?.cam?.position
  const spAmp=max(.28,st.splashPeak)
  const rPulse=(wTime*.85)%1
  const rScale=2.6+rPulse*(5.4+spAmp*3.5)
  splashRing.scale.set(rScale,1,rScale)
  ringMat.opacity=(1-rPulse)*(.34+spAmp*.44)*(1-night*.35)
  for(const p of splashPuffs){
   const u=(wTime*(.62+rush*.38)+p.phase)%1
   const rise=u*(2.2+spAmp*3.6)
   p.mesh.position.set(p.ox-u*2.2,rise+.35,p.oz+sin(wTime*1.6+p.phase*7)*.45)
   const sc=.95+u*(2.2+spAmp*1.6)
   p.mesh.scale.set(sc,sc,1)
   if(camPos)p.mesh.lookAt(camPos)
   p.mesh.material.opacity=sin(u*PI)*(.28+spAmp*.48)*(1-night*.28)
   const gMix=night*.6
   p.mesh.material.color.setRGB(.94+gMix*.06,.96-gMix*.16,.98-gMix*.36)
  }

  // Animate steaming pine-tar kettle plume (supercharged during lid-blow geyser!)
  const steamBoost=max(tarBoost,gag.tarGeyser)
  emberMat.emissiveIntensity=(.60+sin(wTime*4.2)*.16+steamBoost*.65)*(1+night*.45)
  kettleLight.power=20+sin(wTime*3.6)*3+steamBoost*12
  for(const p of steamPuffs){
   const u=(wTime*(.16+steamBoost*.18)+p.phase)%1
   const rise=u*(4.2+steamBoost*3.4)
   p.mesh.position.set(kx+u*1.6+sin(wTime*.8+p.phase*6)*.35,ky+1.78+rise,kz+u*.7+cos(wTime*.7+p.phase*5)*.28)
   const sc=1.15+u*(2.6+steamBoost*1.6)
   p.mesh.scale.set(sc,sc,1)
   if(camPos)p.mesh.lookAt(camPos)
   p.mesh.material.opacity=sin(u*PI)*(.48+steamBoost*.28)*(1-night*.14)
   const gMix=max(0,1-u*1.8)*night
   p.mesh.material.color.setRGB(.95+gMix*.05,.92-gMix*.20,.88-gMix*.48)
  }

  const eveGlow=night>.10?min(1,(night-.10)/.35):0
  poolMat.opacity=.64*eveGlow*(.86+.14*sin(wTime*2.8))
  yardPoolsMesh.visible=eveGlow>.04
  wharfPoolMesh.visible=eveGlow>.04
  haloMesh.visible=eveGlow>.05||steamBoost>.15
 })

 onKitClose(kit,()=>{
  host.removeFromParent()
  kettleFire.geometry.dispose()
  for(const d of disposables)d?.dispose?.()
 })
}

// ── 300 m Distant LOD Stand-In (unmistakable 46 m Timber Chute down Granite Bluff!) ──
export function distantWolseleyTimberSlide(b,s){
 if(s?.id!==SLIDE_ID)return
 const y0=-s.y
 for(let i=0;i<5;i++){
  const u=i/4
  const lx=30-u*44,ly=y0+12.2-u*11.0
  b.box('oak',0x7a624a,lx,ly,0,9.5,1.2,2.4)
  b.box('rock',0x8a8c88,lx,ly-2.2,0,2.2,3.4,2.8)
 }
 b.box('oak',0x8c7458,-17.0,y0+1.1,12.5,16.0,.8,4.0)
}

registerBuilding('wolseley-slide-shanty',drawSlideShanty)
registerBuilding('wolseley-tally-shed',drawTallyShed)
registerProp('wolseley-timber-slide',drawWolseleyTimberSlide)
