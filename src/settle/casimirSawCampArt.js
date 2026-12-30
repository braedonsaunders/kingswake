// Bespoke WebGPU colour art for Casimir Saw-Camp & Misery-Whip Yard ("Camp de Scie Casimir"):
// Highway 535 North-Mid at (-40495, -5797): live animated 2-player misery-whip crosscut sawbuck
// biting through a 5.2 m white-pine butt-log with golden sawdust chips, stone-ringed outdoor
// shanty cook-fire using shared burning(blaze(...)) with hanging steaming bean-kettle, tiered
// 22-log white-pine skidway, custom enterable Cedar Cook-Shanty (with hanging iron dinner-triangle)
// & Saw-Filer's Shed (with clamped crosscut saw-vise), localized feathered sawdust/ash patches
// letting Hwy 535 meet the native pebbled dirt seamlessly, and a 16-worker throng company using
// 100% real propGrips props.
import * as T from 'three'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import {CASIMIR_ID,casimirSawState} from '../../shared/settle/casimirSawCamp.js'
import {registerBuilding,registerProp} from './registry.js'
import {burning,blaze} from '../flames.js'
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

function addGableRoof(parts,w,d,h,x,yBase,z,hex,ry=0,overhang=.38){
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
 addPart(parts,ridge,0x44392e)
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

// ── Shared WebGPU PBR Materials (cool weathered grey Shield stone, dark cedar,
//    whitewashed spruce, cedar shingles, peeled white-pine sawlog, forged iron/steel) ──
let _stoneMat=null,_cedarMat=null,_whitewashMat=null,_shingleMat=null,_ironMat=null,_pineMat=null,_steelMat=null

function sharedShieldStoneMat(){
 if(_stoneMat)return _stoneMat
 const rng=makeRng(96311)
 const tex=makeCanvasTex(512,512,(ctx,W,H)=>{
  ctx.fillStyle='#c8c8c4'
  ctx.fillRect(0,0,W,H)
  for(let i=0;i<1500;i++){
   const g=180+Math.round(rng()*34)
   ctx.fillStyle=`rgba(${g},${g},${g+2},0.22)`
   ctx.fillRect(rng()*W,rng()*H,2+rng()*4,2+rng()*4)
  }
  const drawPolyStone=(cx,cy,rx,ry,verts,cr,cg,cb)=>{
   const pts=[]
   for(let k=0;k<verts;k++){
    const ang=(k/verts)*PI*2+(rng()-.5)*.38
    const rad=.78+rng()*.32
    pts.push([cx+cos(ang)*rx*rad,cy+sin(ang)*ry*rad])
   }
   ctx.beginPath()
   ctx.moveTo(pts[0][0],pts[0][1])
   for(let k=1;k<pts.length;k++)ctx.lineTo(pts[k][0],pts[k][1])
   ctx.closePath()
   ctx.fillStyle=`rgb(${cr},${cg},${cb})`
   ctx.fill()
   const grad=ctx.createLinearGradient(cx,cy-ry,cx,cy+ry)
   grad.addColorStop(0,'rgba(244,245,244,0.16)')
   grad.addColorStop(.5,'rgba(128,128,128,0)')
   grad.addColorStop(1,'rgba(44,46,48,0.28)')
   ctx.fillStyle=grad
   ctx.fill()
   ctx.strokeStyle='rgba(68,70,72,0.44)'
   ctx.lineWidth=1.5
   ctx.stroke()
  }
  let y=4
  while(y<H-10){
   const bandH=36+Math.round(rng()*28)
   let x=-8+Math.round(rng()*14)
   while(x<W+14){
    const isSpall=rng()<.25
    const sw=isSpall?(26+rng()*28):(48+rng()*60)
    const sh=isSpall?(bandH*.46+rng()*9):(bandH*(.76+rng()*.30))
    const p=rng()
    let cr,cg,cb
    if(p<.60){
     const base=138+Math.round(rng()*50)
     cr=base+Math.round(rng()*5-2)
     cg=base+Math.round(rng()*5-2)
     cb=base+Math.round(rng()*7-1)
    }else if(p<.82){
     const base=152+Math.round(rng()*38)
     cr=base-4;cg=base;cb=base+8
    }else{
     const base=162+Math.round(rng()*28)
     cr=base+4;cg=base+1;cb=base-3
    }
    const cx=x+sw*.5,cy=y+sh*.5+(rng()-.5)*6
    drawPolyStone(cx,cy,sw*.48,sh*.47,6+Math.floor(rng()*3),cr,cg,cb)
    if(isSpall&&rng()<.72){
     const b2=134+Math.round(rng()*42)
     drawPolyStone(cx+(rng()-.5)*6,y+bandH*.75,sw*.44,bandH*.26,6,b2,b2,b2+3)
    }
    x+=sw+4+rng()*5
   }
   y+=bandH+3+rng()*4
  }
 },[1,1])
 _stoneMat=new T.MeshStandardMaterial({map:tex,vertexColors:true,roughness:.92,metalness:.03})
 return _stoneMat
}

function sharedCedarMat(){
 if(_cedarMat)return _cedarMat
 const rng=makeRng(96322)
 const tex=makeCanvasTex(256,256,(ctx,W,H)=>{
  ctx.fillStyle='#c4b7a4'
  ctx.fillRect(0,0,W,H)
  const planks=8,ph=H/planks
  for(let i=0;i<planks;i++){
   const y=i*ph
   const v=174+Math.round(rng()*36)
   ctx.fillStyle=`rgb(${v+8},${v+2},${v-8})`
   ctx.fillRect(0,y,W,ph-1.5)
   ctx.strokeStyle='rgba(74,60,46,0.18)'
   ctx.lineWidth=1
   for(let g=0;g<7;g++){
    const gy=y+2+rng()*(ph-4)
    ctx.beginPath();ctx.moveTo(0,gy);ctx.lineTo(W,gy+(rng()-.5)*3);ctx.stroke()
   }
   ctx.fillStyle='rgba(44,36,26,0.36)'
   ctx.fillRect(0,y+ph-1.8,W,1.8)
  }
 },[2.2,2.2])
 _cedarMat=new T.MeshStandardMaterial({map:tex,vertexColors:true,roughness:.88,metalness:.04})
 return _cedarMat
}

function sharedWhitewashMat(){
 if(_whitewashMat)return _whitewashMat
 const rng=makeRng(96333)
 const tex=makeCanvasTex(256,256,(ctx,W,H)=>{
  ctx.fillStyle='#e4e0d5'
  ctx.fillRect(0,0,W,H)
  const boards=8,bw=W/boards
  for(let i=0;i<boards;i++){
   const x=i*bw
   const v=212+Math.round(rng()*24)
   ctx.fillStyle=`rgb(${v+3},${v+1},${v-4})`
   ctx.fillRect(x,0,bw-2,H)
   ctx.fillStyle='rgba(102,96,86,0.34)'
   ctx.fillRect(x+bw-2,0,2,H)
  }
 },[2.0,1.6])
 _whitewashMat=new T.MeshStandardMaterial({map:tex,vertexColors:true,roughness:.92,metalness:.02})
 return _whitewashMat
}

function sharedShingleMat(){
 if(_shingleMat)return _shingleMat
 const rng=makeRng(96344)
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
 const rng=makeRng(96355)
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

function sharedSteelMat(){
 if(_steelMat)return _steelMat
 _steelMat=new T.MeshStandardMaterial({color:0xd8dde2,vertexColors:true,roughness:.28,metalness:.82})
 return _steelMat
}

function sharedPineLogMat(){
 if(_pineMat)return _pineMat
 const rng=makeRng(96366)
 const tex=makeCanvasTex(256,256,(ctx,W,H)=>{
  ctx.fillStyle='#b88e5c'
  ctx.fillRect(0,0,W,H)
  for(let i=0;i<420;i++){
   const y=rng()*H,h=2+rng()*6
   ctx.fillStyle=rng()<.44?'rgba(90,60,36,0.34)':'rgba(222,188,136,0.28)'
   ctx.fillRect(0,y,W,h)
  }
  for(let i=0;i<180;i++){
   ctx.fillStyle='rgba(66,44,26,0.32)'
   ctx.fillRect(rng()*W,rng()*H,16+rng()*48,1.5+rng()*2)
  }
 },[2.0,1.0])
 _pineMat=new T.MeshStandardMaterial({map:tex,vertexColors:true,roughness:.78,metalness:.04})
 return _pineMat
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

// ── Localized Radially-Feathered Sawdust, Bark-Mulch, Cook-Ash & Puddle Patches ──
// Lets Highway 535 meet Kingswake's native pebbled dirt & grass seamlessly (ZERO stripes!)
function buildCampGroundPatches(kit,host,disposables){
 const ground=kit.ground
 const rng=makeRng(96377)
 const addPatch=(cx,cz,w,d,yOff,drawFn)=>{
  const tex=makeCanvasTex(256,256,(ctx,W,H)=>{
   drawFn(ctx,W,H)
   ctx.globalCompositeOperation='destination-in'
   const m=ctx.createRadialGradient(W/2,H/2,W*.10,W/2,H/2,W*.49)
   m.addColorStop(0,'rgba(255,255,255,1)')
   m.addColorStop(.52,'rgba(255,255,255,0.72)')
   m.addColorStop(.84,'rgba(255,255,255,0.18)')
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
  mesh.castShadow=false
  host.add(mesh)
  disposables.push(tex,geo,mat)
 }
 // 1. Bright golden white-pine sawdust & wood-chips spread beneath misery-whip sawbuck (0, 0)
 addPatch(0,0,9.2,7.8,.052,(ctx,W,H)=>{
  const g=ctx.createRadialGradient(W/2,H/2,8,W/2,H/2,W*.48)
  g.addColorStop(0,'rgba(222,188,126,0.88)')
  g.addColorStop(.52,'rgba(196,162,106,0.52)')
  g.addColorStop(1,'rgba(176,144,96,0)')
  ctx.fillStyle=g;ctx.fillRect(0,0,W,H)
  for(let i=0;i<1400;i++){
   const x=rng()*W,y=rng()*H
   ctx.fillStyle=rng()<.65?'rgba(244,218,162,0.55)':'rgba(148,108,68,0.42)'
   ctx.fillRect(x,y,1.4+rng()*2.2,1+rng()*1.6)
  }
 })
 // 2. Shredded cedar bark & pine needles beneath the tiered log skidway (-6.5, -10.5)
 addPatch(-6.5,-10.5,10.5,9.0,.052,(ctx,W,H)=>{
  const g=ctx.createRadialGradient(W/2,H/2,10,W/2,H/2,W*.48)
  g.addColorStop(0,'rgba(116,86,58,0.74)')
  g.addColorStop(.58,'rgba(128,98,66,0.42)')
  g.addColorStop(1,'rgba(128,98,66,0)')
  ctx.fillStyle=g;ctx.fillRect(0,0,W,H)
  for(let i=0;i<900;i++){
   ctx.fillStyle=rng()<.5?'rgba(92,66,44,0.45)':'rgba(176,138,94,0.36)'
   ctx.fillRect(rng()*W,rng()*H,2+rng()*3,1+rng()*1.5)
  }
 })
 // 3. Charcoal & birch-ash patch under the stone-ringed outdoor cook-fire (-2.5, 6.5)
 addPatch(-2.5,6.5,6.2,6.2,.052,(ctx,W,H)=>{
  const g=ctx.createRadialGradient(W/2,H/2,6,W/2,H/2,W*.46)
  g.addColorStop(0,'rgba(44,40,36,0.82)')
  g.addColorStop(.55,'rgba(72,66,58,0.42)')
  g.addColorStop(1,'rgba(86,80,72,0)')
  ctx.fillStyle=g;ctx.fillRect(0,0,W,H)
 })
 // 4. Two soft-feathered rainwater puddles well inside the camp yard
 const pudTex=makeCanvasTex(128,128,(ctx,W,H)=>{
  const g=ctx.createRadialGradient(W*.48,H*.50,8,W*.50,H*.50,W*.46)
  g.addColorStop(0,'rgba(74,90,102,0.70)')
  g.addColorStop(.58,'rgba(64,76,84,0.46)')
  g.addColorStop(.84,'rgba(60,68,72,0.16)')
  g.addColorStop(1,'rgba(60,68,72,0)')
  ctx.fillStyle=g;ctx.fillRect(0,0,W,H)
 })
 const pudGeos=[]
 for(const [px,pz,sx,sz,rot] of [[-7.2,-2.8,2.4,1.5,.28],[5.4,1.2,2.1,1.4,-.22]]){
  const pg=new T.PlaneGeometry(sx,sz)
  pg.rotateX(-PI/2);pg.rotateY(rot)
  pg.translate(px,ground(px,pz)+.058,pz)
  pudGeos.push(pg)
 }
 const pudGeo=mergeParts(pudGeos)
 const pudMat=new T.MeshStandardMaterial({
  map:pudTex,roughness:.10,metalness:.42,transparent:true,depthWrite:false,
  polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2
 })
 const pudMesh=new T.Mesh(pudGeo,pudMat)
 pudMesh.receiveShadow=true
 host.add(pudMesh)
 disposables.push(pudTex,pudGeo,pudMat)
}

// ── Custom Enterable Building 1: Cuisine du Camp Casimir (Cedar Cook-Shanty) ──
function drawCasimirCookShanty(kit,bldg,y){
 const W=8.4,D=6.2,hw=W/2,hd=D/2,wallH=3.0,roofH=2.3,plinthH=.52
 const g=new T.Group()
 g.position.set(bldg.x,y,bldg.z)
 g.rotation.y=bldg.a||0
 const stoneParts=[],woodParts=[],roofParts=[],ironParts=[],glowParts=[]

 const doorW=1.32,doorH=2.16,tStone=2.5
 // Cool-grey Shield fieldstone plinth (NEVER orange!)
 addBox(stoneParts,W+.22,plinthH+.20,D+.22,0,plinthH/2-.08,0,0xdedfda,0,0,0,tStone)
 // Weathered cedar walls with open front door (+Z)
 addBox(woodParts,W,wallH,.34,0,plinthH+wallH/2,-hd+.17,0x826a52)
 addBox(woodParts,.34,wallH,D,-hw+.17,plinthH+wallH/2,0,0x7d654e)
 addBox(woodParts,.34,wallH,D,hw-.17,plinthH+wallH/2,0,0x7d654e)
 const sideW=(W-doorW)/2
 addBox(woodParts,sideW,wallH,.34,-hw+sideW/2,plinthH+wallH/2,hd-.17,0x866e56)
 addBox(woodParts,sideW,wallH,.34,hw-sideW/2,plinthH+wallH/2,hd-.17,0x866e56)
 addBox(woodParts,doorW+.24,wallH-doorH,.34,0,plinthH+doorH+(wallH-doorH)/2,hd-.17,0x826a52)
 // Floor deck & covered front porch
 addBox(woodParts,W-.3,plinthH,D-.3,0,plinthH/2,0,0x927a60)
 addBox(woodParts,W+.24,.22,2.35,0,plinthH-.05,hd+1.18,0x8d755c)
 addBox(stoneParts,W+.18,plinthH-.08,2.25,0,(plinthH-.08)/2-.05,hd+1.14,0xd2d4d0,0,0,0,tStone)
 // Front entry steps
 addBox(woodParts,2.1,.16,.44,0,plinthH-.24,hd+2.52,0x866e56)
 addBox(woodParts,2.1,.16,.44,0,plinthH-.42,hd+2.88,0x7e664f)
 // Open timber door swung inward & porch posts
 addBox(woodParts,doorW-.06,doorH-.06,.09,doorW/2-.18,plinthH+doorH/2,hd-.72,0x644f3c,.92)
 for(const px of [-hw+.28,-1.45,1.45,hw-.28]){
  addBox(woodParts,.18,wallH,.18,px,plinthH+wallH/2,hd+2.18,0x66523e)
 }
 addBox(woodParts,W+.32,.20,.20,0,plinthH+wallH-.04,hd+2.18,0x614e3a)
 // Sloping porch awning + main gable shingle roof
 addBox(roofParts,W+.72,.12,2.72,0,plinthH+wallH+.14,hd+1.26,0x58524a,0,.18,0)
 addGableTriangles(woodParts,W,D,roofH,0,plinthH+wallH,0,0x755f49)
 addGableRoof(roofParts,W,D,roofH,0,plinthH+wallH,0,0x5c554c,0,.44)
 // Tall forged-iron cast-iron stovepipe climbing through roof + rain cap!
 addCyl(ironParts,.16,.18,2.85,-hw+1.55,plinthH+wallH+roofH+.45,-.55,0x2e2e30,10)
 addCyl(ironParts,.28,.16,.18,-hw+1.55,plinthH+wallH+roofH+1.92,-.55,0x28282a,10)

 // Suspended forged-iron Dinner-Triangle + striker rod hanging on the front porch!
 const tx=-2.25,ty=plinthH+2.15,tz=hd+1.92
 addPart(ironParts,beamGeo([tx,ty+.62,tz],[tx,ty+.24,tz],.016,.016,5),0x2a2c2e)
 addPart(ironParts,beamGeo([tx,ty+.24,tz],[tx-.26,ty-.22,tz],.022,.022,6),0x36383c)
 addPart(ironParts,beamGeo([tx,ty+.24,tz],[tx+.26,ty-.22,tz],.022,.022,6),0x36383c)
 addPart(ironParts,beamGeo([tx-.26,ty-.22,tz],[tx+.24,ty-.22,tz],.022,.022,6),0x36383c)
 addPart(ironParts,beamGeo([tx+.36,ty+.18,tz],[tx+.36,ty-.26,tz],.016,.016,5),0x484a4e)

 // Interior furnishings (visible through doorway & enterable): cast-iron range, long dining table & benches
 addBox(ironParts,1.45,.92,.88,-hw+1.55,plinthH+.46,-.55,0x2a2c2e)
 addBox(woodParts,4.2,.12,1.15,1.1,plinthH+.78,-.2,0xa28664)
 for(const dz of [-.86,.86]){
  addBox(woodParts,4.0,.10,.36,1.1,plinthH+.46,-.2+dz,0x8e7252)
 }
 // Glowing mullioned windows (front & sides)
 for(const wx of [-2.45,2.45]){
  addBox(woodParts,1.14,1.14,.14,wx,plinthH+1.65,hd-.03,0x3c3024)
  addBox(glowParts,.94,.94,.06,wx,plinthH+1.65,hd+.02,0xffd082)
  addBox(woodParts,.05,.96,.08,wx,plinthH+1.65,hd+.04,0x3c3024)
  addBox(woodParts,.96,.05,.08,wx,plinthH+1.65,hd+.04,0x3c3024)
 }
 for(const sx of [-hw-.02,hw+.02]){
  addBox(woodParts,.14,1.14,1.14,sx,plinthH+1.65,0,0x3c3024)
  addBox(glowParts,.06,.94,.94,sx+(sx>0?.03:-.03),plinthH+1.65,0,0xffd082)
 }
 // Porch lantern
 addBox(ironParts,.06,.06,.44,1.55,plinthH+2.62,hd+2.18,0x2c2e30)
 addCyl(ironParts,.11,.09,.24,1.55,plinthH+2.42,hd+2.36,0x2c2e30,8)

 // Bilingual fascia signboard above porch eaves
 const signTex=makeCanvasTex(512,112,(ctx,SW,SH)=>{
  ctx.fillStyle='#ede9dd';ctx.fillRect(0,0,SW,SH)
  ctx.strokeStyle='#38312a';ctx.lineWidth=6;ctx.strokeRect(5,5,SW-10,SH-10)
  ctx.fillStyle='#2b251e';ctx.font='bold 31px Georgia,serif';ctx.textAlign='center'
  ctx.fillText('CUISINE DU CAMP CASIMIR',SW/2,52)
  ctx.font='19px Georgia,serif';ctx.fillStyle='#564b3e'
  ctx.fillText('COOK-SHANTY · PEA SOUP & BANNOCK',SW/2,88)
 })
 const signMat=new T.MeshStandardMaterial({map:signTex,roughness:.84})
 const signGeo=new T.BoxGeometry(4.4,.78,.09)
 const signMesh=new T.Mesh(signGeo,signMat)
 signMesh.position.set(0,plinthH+wallH+.62,hd+2.12)
 g.add(signMesh)

 const glowMat=new T.MeshStandardMaterial({
  color:0xffe09c,emissive:0xffad42,emissiveIntensity:.35,roughness:.35,vertexColors:true
 })
 const stoneMesh=new T.Mesh(mergeParts(stoneParts),sharedShieldStoneMat())
 const woodMesh=new T.Mesh(mergeParts(woodParts),sharedCedarMat())
 const roofMesh=new T.Mesh(mergeParts(roofParts),sharedShingleMat())
 const ironMesh=new T.Mesh(mergeParts(ironParts),sharedIronMat())
 const glowMesh=new T.Mesh(mergeParts(glowParts),glowMat)
 for(const m of [stoneMesh,woodMesh,roofMesh])m.castShadow=m.receiveShadow=true
 g.add(stoneMesh,woodMesh,roofMesh,ironMesh,glowMesh)
 kit.root.add(g)

 // Gentle woodsmoke rising from the cook-shanty stovepipe
 const smokeTex=makeSoftSmokeTex(236,232,226)
 const pipePuffs=[]
 const ca=cos(bldg.a||0),sa=sin(bldg.a||0)
 const pxLocal=-hw+1.55,pzLocal=-.55
 const pipeWx=bldg.x+pxLocal*ca+pzLocal*sa
 const pipeWz=bldg.z-pxLocal*sa+pzLocal*ca
 const pipeWy=y+plinthH+wallH+roofH+2.0
 for(let i=0;i<7;i++){
  const pm=new T.MeshBasicMaterial({map:smokeTex,transparent:true,opacity:.32,depthWrite:false,color:0xe8e4dc})
  const pg=new T.PlaneGeometry(1.1,1.1)
  const mesh=new T.Mesh(pg,pm)
  kit.root.add(mesh)
  pipePuffs.push({mesh,mat:pm,geo:pg,phase:i/7})
 }

 const lx=bldg.x+sa*(hd+2.3),lz=bldg.z+ca*(hd+2.3)
 kit.lights.push({x:lx,y:y+3.1,z:lz,colour:0xffbe66,power:16,reach:18,on:g2=>(g2?.day??1)<.72?1:0})
 onKitTurn(kit,env=>{
  const wTime=env?.g?.w?.time??env?.t??0
  const night=env?.night!=null?env.night:max(0,min(1,1-(env?.day??1)*1.4))
  glowMat.emissiveIntensity=.30+night*2.2
  const camPos=env?.g?.cam?.position
  for(const p of pipePuffs){
   const u=(wTime*.13+p.phase)%1
   const rise=u*5.4
   p.mesh.position.set(pipeWx+u*2.4+sin(wTime*.7+p.phase*7)*.35,pipeWy+rise,pipeWz+u*1.2)
   const sc=.75+u*1.9
   p.mesh.scale.set(sc,sc,1)
   if(camPos)p.mesh.lookAt(camPos)
   p.mat.opacity=sin(u*PI)*.34*(1-night*.28)
  }
 })
 onKitClose(kit,()=>{
  stoneMesh.geometry.dispose();woodMesh.geometry.dispose();roofMesh.geometry.dispose()
  ironMesh.geometry.dispose();glowMesh.geometry.dispose();glowMat.dispose()
  signGeo.dispose();signMat.dispose();signTex.dispose();smokeTex.dispose()
  for(const p of pipePuffs){p.geo.dispose();p.mat.dispose()}
 })
}

// ── Custom Enterable Building 2: Atelier du Limeur (Saw-Filer's Shed) ────────
function drawCasimirFilerShed(kit,bldg,y){
 const W=7.4,D=5.6,hw=W/2,hd=D/2,wallH=2.9,roofH=2.1,plinthH=.48
 const g=new T.Group()
 g.position.set(bldg.x,y,bldg.z)
 g.rotation.y=bldg.a||0
 const stoneParts=[],whiteParts=[],woodParts=[],roofParts=[],ironParts=[],steelParts=[],glowParts=[]

 const doorW=1.28,doorH=2.12,tStone=2.5
 addBox(stoneParts,W+.20,plinthH+.18,D+.20,0,plinthH/2-.06,0,0xdcded8,0,0,0,tStone)
 // Whitewashed lower wainscoting + dark board-and-batten upper siding
 const wainH=1.18,upH=wallH-wainH
 addBox(whiteParts,W,wainH,.34,0,plinthH+wainH/2,-hd+.17,0xe8e4da)
 addBox(woodParts,W,upH,.34,0,plinthH+wainH+upH/2,-hd+.17,0x66584a)
 addBox(whiteParts,.34,wainH,D,-hw+.17,plinthH+wainH/2,0,0xe4e0d6)
 addBox(woodParts,.34,upH,D,-hw+.17,plinthH+wainH+upH/2,0,0x625446)
 addBox(whiteParts,.34,wainH,D,hw-.17,plinthH+wainH/2,0,0xe4e0d6)
 addBox(woodParts,.34,upH,D,hw-.17,plinthH+wainH+upH/2,0,0x625446)
 const sideW=(W-doorW)/2
 addBox(whiteParts,sideW,wainH,.34,-hw+sideW/2,plinthH+wainH/2,hd-.17,0xe8e4da)
 addBox(woodParts,sideW,upH,.34,-hw+sideW/2,plinthH+wainH+upH/2,hd-.17,0x685a4c)
 addBox(whiteParts,sideW,wainH,.34,hw-sideW/2,plinthH+wainH/2,hd-.17,0xe8e4da)
 addBox(woodParts,sideW,upH,.34,hw-sideW/2,plinthH+wainH+upH/2,hd-.17,0x685a4c)
 addBox(woodParts,doorW+.24,wallH-doorH,.34,0,plinthH+doorH+(wallH-doorH)/2,hd-.17,0x66584a)
 // Interior floor, filing workbench & deep covered porch
 addBox(woodParts,W-.3,plinthH,D-.3,0,plinthH/2,0,0x8c745a)
 addBox(woodParts,W+.22,.22,2.25,0,plinthH-.05,hd+1.12,0x8a7258)
 addBox(stoneParts,W+.18,plinthH-.08,2.18,0,(plinthH-.08)/2-.05,hd+1.10,0xd0d2ce,0,0,0,tStone)
 addBox(woodParts,2.0,.16,.44,0,plinthH-.24,hd+2.42,0x826a50)
 addBox(woodParts,doorW-.06,doorH-.06,.09,-doorW/2+.16,plinthH+doorH/2,hd-.68,0x5e4c3a,-.95)
 for(const px of [-hw+.26,-1.45,1.45,hw-.26]){
  addBox(woodParts,.18,wallH,.18,px,plinthH+wallH/2,hd+2.08,0x604e3b)
 }
 addBox(woodParts,W+.28,.20,.20,0,plinthH+wallH-.04,hd+2.08,0x5c4a38)
 addBox(roofParts,W+.68,.12,2.60,0,plinthH+wallH+.14,hd+1.20,0x58524a,0,.18,0)
 addGableTriangles(woodParts,W,D,roofH,0,plinthH+wallH,0,0x665646)
 addGableRoof(roofParts,W,D,roofH,0,plinthH+wallH,0,0x5c554c,0,.42)

 // Exterior Cedar Saw-Filing Vise clamping a gleaming 2.0 m misery-whip saw under the porch eaves!
 const vx=2.05,vz=hd+1.22
 addBox(woodParts,2.15,.14,.32,vx,plinthH+1.06,vz,0x8d7254)
 addBox(woodParts,.14,1.06,.24,vx-.82,plinthH+.53,vz,0x765e46)
 addBox(woodParts,.14,1.06,.24,vx+.82,plinthH+.53,vz,0x765e46)
 addBox(steelParts,1.98,.20,.025,vx,plinthH+1.20,vz,0xdde2e8) // clamped crosscut saw blade!
 addCyl(woodParts,.036,.036,.24,vx-1.02,plinthH+1.26,vz,0xb88652,7)
 addCyl(woodParts,.036,.036,.24,vx+1.02,plinthH+1.26,vz,0xb88652,7)
 // Spare hanging crosscut blades & peavey cant-hooks along back interior wall
 for(const by of [1.45,1.88]){
  addBox(steelParts,1.85,.16,.02,1.6,plinthH+by,-hd+.40,0xcdd4dc)
 }
 // Interior bench & anvil block
 addBox(woodParts,3.6,.12,.85,-1.2,plinthH+.84,-hd+.75,0x8e7458)
 addBox(ironParts,.58,.32,.28,-2.1,plinthH+1.06,-hd+.75,0x343638)

 // Glowing mullioned windows
 for(const wx of [-2.25,2.25]){
  addBox(woodParts,1.12,1.12,.14,wx,plinthH+1.65,hd-.03,0x3c3024)
  addBox(glowParts,.92,.92,.06,wx,plinthH+1.65,hd+.02,0xffd082)
  addBox(woodParts,.05,.94,.08,wx,plinthH+1.65,hd+.04,0x3c3024)
  addBox(woodParts,.94,.05,.08,wx,plinthH+1.65,hd+.04,0x3c3024)
 }
 addBox(ironParts,.06,.06,.42,-1.55,plinthH+2.54,hd+2.08,0x2c2e30)
 addCyl(ironParts,.11,.09,.24,-1.55,plinthH+2.34,hd+2.26,0x2c2e30,8)

 // Bilingual fascia signboard
 const signTex=makeCanvasTex(512,112,(ctx,SW,SH)=>{
  ctx.fillStyle='#ede9dd';ctx.fillRect(0,0,SW,SH)
  ctx.strokeStyle='#38312a';ctx.lineWidth=6;ctx.strokeRect(5,5,SW-10,SH-10)
  ctx.fillStyle='#2b251e';ctx.font='bold 31px Georgia,serif';ctx.textAlign='center'
  ctx.fillText('ATELIER DU LIMEUR',SW/2,52)
  ctx.font='19px Georgia,serif';ctx.fillStyle='#564b3e'
  ctx.fillText('SAW-FILER’S SHED · RAKER GAUGES & OIL',SW/2,88)
 })
 const signMat=new T.MeshStandardMaterial({map:signTex,roughness:.84})
 const signGeo=new T.BoxGeometry(4.1,.76,.09)
 const signMesh=new T.Mesh(signGeo,signMat)
 signMesh.position.set(0,plinthH+wallH+.60,hd+2.02)
 g.add(signMesh)

 const glowMat=new T.MeshStandardMaterial({
  color:0xffe09c,emissive:0xffad42,emissiveIntensity:.35,roughness:.35,vertexColors:true
 })
 const stoneMesh=new T.Mesh(mergeParts(stoneParts),sharedShieldStoneMat())
 const whiteMesh=new T.Mesh(mergeParts(whiteParts),sharedWhitewashMat())
 const woodMesh=new T.Mesh(mergeParts(woodParts),sharedCedarMat())
 const roofMesh=new T.Mesh(mergeParts(roofParts),sharedShingleMat())
 const ironMesh=new T.Mesh(mergeParts(ironParts),sharedIronMat())
 const steelMesh=new T.Mesh(mergeParts(steelParts),sharedSteelMat())
 const glowMesh=new T.Mesh(mergeParts(glowParts),glowMat)
 for(const m of [stoneMesh,whiteMesh,woodMesh,roofMesh])m.castShadow=m.receiveShadow=true
 g.add(stoneMesh,whiteMesh,woodMesh,roofMesh,ironMesh,steelMesh,glowMesh)
 kit.root.add(g)

 const ca=cos(bldg.a||0),sa=sin(bldg.a||0)
 const lx=bldg.x+sa*(hd+2.2),lz=bldg.z+ca*(hd+2.2)
 kit.lights.push({x:lx,y:y+3.0,z:lz,colour:0xffbe66,power:15,reach:18,on:g2=>(g2?.day??1)<.72?1:0})
 onKitTurn(kit,env=>{
  const night=env?.night!=null?env.night:max(0,min(1,1-(env?.day??1)*1.4))
  glowMat.emissiveIntensity=.30+night*2.2
 })
 onKitClose(kit,()=>{
  stoneMesh.geometry.dispose();whiteMesh.geometry.dispose();woodMesh.geometry.dispose()
  roofMesh.geometry.dispose();ironMesh.geometry.dispose();steelMesh.geometry.dispose()
  glowMesh.geometry.dispose();glowMat.dispose()
  signGeo.dispose();signMat.dispose();signTex.dispose()
 })
}

// ── Throng Company: 16 midday shanty-men + 8 evening camp-hands,
//    100% real propGrips.js held props, ZERO empty-hand bending! ──────────────
function makeCasimirCompany(kit){
 const s=kit.site
 const ground=kit.ground
 const slots=[]
 let built=false,released=false
 const specs=[
  // Midday misery-whip & log-bucking crew around sawbuck (0, 0)
  {id:'cs-saw-1',role:'citizen',x:-.2,z:-1.55,a:.12,clip:'saw',prop:'saw',mode:'day'},
  {id:'cs-axe-1',role:'citizen',x:-3.8,z:-5.2,a:-.65,clip:'chop',prop:'axe',mode:'day'},
  {id:'cs-log-1',role:'citizen',path:[[-5.5,-7.5],[-2.5,-3.2],[2.5,-1.5],[-2.5,-3.2]],speed:.76,clip:'shoulder',prop:'log',mode:'all'},
  {id:'cs-barrow-1',role:'citizen',path:[[-1.8,-2.2],[4.8,-4.5],[6.8,-1.8],[2.5,2.5]],speed:.84,clip:'barrow',prop:'wheelbarrow',mode:'day'},
  {id:'cs-axe-2',role:'citizen',x:2.2,z:8.2,a:1.35,clip:'chop',prop:'axe',mode:'day'},
  // Skidway & timber-scaling crew (-6.5, -10.5)
  {id:'cs-tally-1',role:'citizen',x:-4.4,z:-8.2,a:-.95,clip:'tally',prop:'books',mode:'day'},
  {id:'cs-crate-1',role:'citizen',path:[[-8.5,-6.2],[-6.8,-1.4],[-2.5,2.2],[-6.8,-1.4]],speed:.74,clip:'crate',prop:'crate',mode:'day'},
  // Saw-filer's shed & anvil crew (east-north)
  {id:'cs-hammer-1',role:'citizen',x:5.2,z:-6.2,a:1.45,clip:'hammer',prop:'hammer',mode:'day'},
  {id:'cs-books-1',role:'citizen',x:5.6,z:-5.6,a:-2.2,clip:'idle',prop:'books',mode:'day'},
  // Cook-shanty & bean-kettle crew (east-south)
  {id:'cs-pail-1',role:'goodwife',path:[[7.2,6.2],[2.5,6.8],[-1.2,5.6],[2.8,5.8]],speed:.80,clip:'pail',prop:'bucket',mode:'day'},
  {id:'cs-basket-1',role:'goodwife',x:6.2,z:3.8,a:-1.35,clip:'idle',prop:'handbasket',mode:'day'},
  {id:'cs-spade-1',role:'citizen',x:-4.2,z:5.4,a:1.15,clip:'dig',prop:'spade',mode:'day'},
  // Highway 535 roadside visitors & teamsters stopping in
  {id:'cs-road-1',role:'goodwife',path:[[-10.4,-4.2],[-7.2,1.2],[-8.4,5.8],[-7.2,1.2]],speed:.92,clip:'walk',prop:'handbasket',mode:'day'},
  {id:'cs-road-2',role:'citizen',x:-8.6,z:-2.2,a:1.25,clip:'idle',prop:'bucket',mode:'all'},
  {id:'cs-road-3',role:'citizen',x:3.8,z:2.2,a:-2.4,clip:'idle',prop:'books',mode:'all'},
  {id:'cs-barrel-1',role:'citizen',x:6.6,z:7.4,a:2.1,clip:'idle',prop:'barrel',mode:'day'},
  // Evening shanty crew gathering around cook-fire & lanterns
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

// ── Hero Prop: Live Animated Misery-Whip Crosscut Sawbuck, Tiered Log Skidway,
//    Stone-Ringed Shanty Cook-Fire with Breathing Fire & Hanging Bean-Kettle,
//    and Roadside Bilingual Timber Signboard! ─────────────────────────────────
function drawCasimirMiseryWhip(kit,pr){
 const ground=kit.ground
 const disposables=[]
 const host=new T.Group()
 kit.root.add(host)

 // 1. Localized feathered golden sawdust, bark-mulch, ash & rainwater puddles
 buildCampGroundPatches(kit,host,disposables)

 const stoneParts=[],cedarParts=[],pineParts=[],ironParts=[],steelParts=[]
 const tStone=2.4

 // 2. Centerpiece: Misery-Whip Crosscut Sawbuck & 5.2 m Peeled White-Pine Butt-Log at (pr.x, pr.z)
 const sx=pr.x,sz=pr.z,sy=ground(sx,sz)
 {
  // Heavy cedar ground skids & twin X-frame notched sawbucks
  for(const dz of [-.95,.95]){
   addBox(cedarParts,4.8,.16,.24,sx,sy+.08,sz+dz,0x7d654d)
  }
  for(const bx of [-1.55,1.55]){
   addPart(cedarParts,beamGeo([sx+bx,sy,sz-.92],[sx+bx,sy+1.38,sz+.55],.10,.10,6),0x887056)
   addPart(cedarParts,beamGeo([sx+bx,sy,sz+.92],[sx+bx,sy+1.38,sz-.55],.10,.10,6),0x887056)
   addPart(cedarParts,beamGeo([sx+bx,sy+.58,sz-.66],[sx+bx,sy+.58,sz+.66],.07,.07,6),0x755e47)
  }
  // Massive 5.2 m peeled white-pine butt-log cradled in the X-notches (two halves with real saw-kerf!)
  addCyl(pineParts,.41,.43,2.52,sx-1.32,sy+1.04,sz,0xd6ae78,14,0,PI/2,0)
  addCyl(pineParts,.40,.41,2.52,sx+1.32,sy+1.04,sz,0xd4ab74,14,0,PI/2,0)
  // Golden freshly cut log end-grain discs + dark kerf recess at x=0
  addCyl(pineParts,.38,.38,.06,sx-2.59,sy+1.04,sz,0xe8cc98,12,0,PI/2,0)
  addCyl(pineParts,.37,.37,.06,sx+2.59,sy+1.04,sz,0xe8cc98,12,0,PI/2,0)
  addCyl(ironParts,.36,.36,.10,sx,sy+1.04,sz,0x48321e,10,0,PI/2,0) // saw kerf shadow
  // Growing golden cedar-sawdust cone mound right beneath the saw-kerf!
  addCyl(pineParts,.16,.92,.44,sx,sy+.20,sz,0xe6c88a,12)
  // Four freshly bucked 1.1 m white-pine butt-rounds stacked beside the sawbuck
  for(const [rx,rz,ry] of [[-2.7,2.15,.18],[-1.15,2.55,-.12],[1.45,2.45,.24],[2.95,2.05,-.22]]){
   const gy=ground(sx+rx,sz+rz)
   addCyl(pineParts,.36,.37,1.08,sx+rx,gy+.36,sz+rz,0xd4aa74,12,0,PI/2,ry)
  }
 }

 // Live Animated 2.15 m Steel Misery-Whip Crosscut Saw (separate moving Group!)
 const sawPivot=new T.Group()
 sawPivot.position.set(sx,sy+1.26,sz)
 {
  const bSteel=[],bWood=[]
  // Arched toothed steel crosscut blade running north-south (along Z) through the kerf
  addBox(bSteel,.028,.22,2.18,0,0,0,0xdce2e8)
  for(let k=-8;k<=8;k++){
   addBox(bSteel,.024,.06,.05,0,-.13,k*.115,0xcad2da)
  }
  // Twin vertical turned-maple handles + iron collar ferrules at +/-1.06 m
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

 // 3. Tiered White-Pine Log Skidway at (-6.5, -10.5) (22 peeled sawlogs stacked 4 tiers high!)
 {
  const lx=-6.5,lz=-10.5,ly=ground(lx,lz)
  // Heavy tamarack ground skids + timber stop-chocks
  for(const dx of [-1.85,1.85]){
   addBox(cedarParts,.28,.24,6.4,lx+dx,ly+.12,lz,0x6e5842)
   addBox(cedarParts,.34,.55,.32,lx+dx,ly+.34,lz+3.05,0x5e4a38)
  }
  // 4 stacked pyramid tiers of peeled white-pine sawlogs (7 + 6 + 5 + 4 = 22 logs!)
  const tiers=[7,6,5,4]
  let idx=0
  for(let t=0;t<tiers.length;t++){
   const count=tiers[t]
   for(let j=0;j<count;j++){
    const zOff=(j-(count-1)/2)*.74
    const yOff=.52+t*.62
    const len=5.2+((idx*17)%7)*.14
    const shade=[0xd6ae78,0xcba26c,0xdfb984,0xc29864][idx%4]
    addCyl(pineParts,.33,.35,len,lx+((idx%3)-1)*.18,ly+yOff,lz+zOff,shade,10,0,PI/2,0)
    idx++
   }
  }
  // Chopping stump + buried double-bit felling axe beside skidway
  const bx=lx+3.8,bz=lz+2.2,by=ground(bx,bz)
  addCyl(pineParts,.42,.46,.74,bx,by+.37,bz,0xa48058,10)
  addBox(steelParts,.28,.16,.04,bx+.05,by+.80,bz,0xcdd4dc,.4)
  addPart(cedarParts,beamGeo([bx+.05,by+.80,bz],[bx+.68,by+1.26,bz+.28],.028,.024,6),0xc89a64)
 }

 // 4. Stone-Ringed Outdoor Shanty Cook-Fire & Hanging Cast-Iron Bean-Kettle at (-2.5, 6.5)
 const fx=-2.5,fz=6.5,fy=ground(fx,fz)
 const emberParts=[]
 {
  // 14 rounded weathered grey Shield-granite hearth boulders in a natural camp fire-ring (NEVER orange!)
  const frng=makeRng(96388)
  for(let i=0;i<14;i++){
   const a=i/14*PI*2
   const rad=1.06+(frng()-.5)*.12
   const r=.22+frng()*.08
   const bg=new T.DodecahedronGeometry(r,1)
   bg.scale(1.18,.68,.94)
   bg.rotateY(a+frng()*.6)
   bg.translate(fx+cos(a)*rad,fy+r*.52,fz+sin(a)*rad)
   addPart(stoneParts,bg,[0xb8bcb8,0xa6aaa8,0xc4c6c2][i%3])
  }
  // Dark soot & ash fire-bed + charred birch logs + low subtle glowing cherry coals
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
  // Forged-iron cooking tripod + iron chain + suspended cast-iron pea-soup kettle!
  for(let k=0;k<3;k++){
   const a=k*PI*2/3+.35
   addPart(ironParts,beamGeo([fx+cos(a)*1.32,fy-.05,fz+sin(a)*1.32],[fx,fy+2.18,fz],.032,.028,6),0x2d2f32)
  }
  addPart(ironParts,beamGeo([fx,fy+2.15,fz],[fx,fy+1.38,fz],.018,.018,5),0x36383b)
  addCyl(ironParts,.44,.36,.52,fx,fy+1.08,fz,0x242628,12)
  addCyl(ironParts,.48,.48,.06,fx,fy+1.34,fz,0x303234,12)
  addCyl(ironParts,.38,.38,.05,fx,fy+1.31,fz,0x9e823c,10) // warm yellow pea-soup surface!
  // Two split-log camp benches facing the fire
  for(const [bx,bz,ba] of [[-2.4,3.4,.12],[.4,6.4,1.52]]){
   const by=ground(bx,bz)
   addCyl(cedarParts,.22,.22,2.4,bx,by+.42,bz,0x9a7b58,10,0,PI/2,ba)
   addCyl(cedarParts,.15,.15,.44,bx-cos(ba)*.85,by+.16,bz+sin(ba)*.85,0x785e44,8,PI/2,0,ba)
   addCyl(cedarParts,.15,.15,.44,bx+cos(ba)*.85,by+.16,bz-sin(ba)*.85,0x785e44,8,PI/2,0,ba)
  }
 }
 const emberMat=new T.MeshStandardMaterial({
  color:0x942c0e,emissive:0xc83a0a,emissiveIntensity:.70,roughness:.76,vertexColors:true
 })
 const emberMesh=new T.Mesh(mergeParts(emberParts),emberMat)
 host.add(emberMesh)
 disposables.push(emberMesh.geometry,emberMat)
 // Shared breathing wood fire + rising embers + soft air halo (NEVER paper triangles!)
 const cookFire=burning(blaze(fx,fy+.22,fz,1.08,1.16,{n:6,depth:.40,sparks:true,smoke:0,halo:1.9}))
 host.add(cookFire)

 // 5. Roadside Bilingual Timber Signboard facing Highway 535 at (-11.8, -5.5)
 {
  const bx=-11.8,bz=-5.5,by=ground(bx,bz)
  for(const dz of [-1.45,1.45]){
   addBox(stoneParts,.46,.52,.46,bx,by+.24,bz+dz,0xd8dad6,0,0,0,tStone)
   addBox(cedarParts,.16,2.75,.16,bx,by+1.64,bz+dz,0x66523e)
  }
  addBox(cedarParts,.26,.20,3.35,bx,by+3.02,bz,0x5a4836)
  // Hanging lantern arm on south post
  addBox(ironParts,.06,.06,.48,bx,by+2.82,bz+1.68,0x2c2e30)
  addCyl(ironParts,.11,.09,.24,bx,by+2.60,bz+1.86,0x2c2e30,8)
  const boardTex=makeCanvasTex(512,192,(ctx,W,H)=>{
   ctx.fillStyle='#352c24';ctx.fillRect(0,0,W,H)
   ctx.strokeStyle='#e8e4d8';ctx.lineWidth=6;ctx.strokeRect(8,8,W-16,H-16)
   ctx.fillStyle='#f8f4e8';ctx.font='bold 26px Georgia,serif';ctx.textAlign='center'
   ctx.fillText('CAMP DE SCIE CASIMIR',W/2,62)
   ctx.fillStyle='#e4dac4';ctx.font='bold 21px Georgia,serif'
   ctx.fillText('CASIMIR SAW-CAMP',W/2,108)
   ctx.fillStyle='#cac2ae';ctx.font='15px Georgia,serif'
   ctx.fillText('HWY 535 · MISERY-WHIP · WHITE PINE & PEA SOUP',W/2,154)
  })
  const boardMat=new T.MeshStandardMaterial({map:boardTex,roughness:.84})
  const boardGeo=new T.BoxGeometry(.10,1.18,3.15)
  const boardMesh=new T.Mesh(boardGeo,boardMat)
  boardMesh.position.set(bx,by+2.26,bz)
  host.add(boardMesh)
  disposables.push(boardTex,boardMat,boardGeo)
 }

 // Merge static PBR parts (5 lean draw calls total!)
 const addMerged=(parts,mat)=>{
  if(!parts.length)return
  const m=new T.Mesh(mergeParts(parts),mat)
  m.castShadow=true;m.receiveShadow=true
  host.add(m)
  disposables.push(m.geometry)
 }
 addMerged(stoneParts,sharedShieldStoneMat())
 addMerged(cedarParts,sharedCedarMat())
 addMerged(pineParts,sharedPineLogMat())
 addMerged(ironParts,sharedIronMat())
 addMerged(steelParts,sharedSteelMat())

 // 6. Gentle rising pea-soup steam above the hanging bean-kettle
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

 // 7. Warm Evening Ground Glow Pools & Soft burning() Lantern Halos (zero hard-edged discs!)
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
  [fx,fz,12.5,12.5],          // Warm birch cook-fire glow across shanty yard!
  [sx,sz,10.5,9.5],           // Misery-whip sawbuck work-lantern glow
  [8.4,5.5,9.5,8.5],          // Cook-shanty porch lantern
  [8.4,-7.8,9.0,8.5],         // Saw-filer's shed porch lantern
  [-11.4,-4.2,9.5,8.5]        // Highway 535 roadside signboard lantern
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
  ['halo',-11.8,ground(-11.8,-3.6)+2.60,-3.64,1.25,.85],
  ['wick',-11.8,ground(-11.8,-3.6)+2.58,-3.64,.11,.17],
  ['halo',6.8,ground(6.8,-2.2)+2.95,-2.2,1.25,.85],
  ['wick',6.8,ground(6.8,-2.2)+2.93,-2.2,.11,.17],
  ['halo',-10.2,ground(-10.2,-1.6)+2.95,-1.6,1.25,.85],
  ['wick',-10.2,ground(-10.2,-1.6)+2.93,-1.6,.11,.17]
 ])
 haloMesh.visible=false
 host.add(haloMesh)

 // Site-local evening lights (cook-fire + sawbuck fill + roadside glow so foreground faces stay lit!)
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

  // Rock the 6-foot misery-whip crosscut saw back & forth through the pine kerf!
  sawPivot.position.set(sx,sy+1.26-abs(st.stroke)*.05,sz+st.stroke*.46)
  sawPivot.rotation.x=st.stroke*.08

  // Spray animated golden pine sawdust flecks down onto the shaving mound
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

  // Breathe cook-fire coals, kettle steam & evening amber glow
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
 // White-pine log skidway silhouette + sawbuck block
 m.box('oak',0xb48a58,-6.5,1.2,-10.5,5.2,2.2,4.4)
 m.box('oak',0xc89e68,0,.9,0,4.8,1.1,1.4)
}

registerBuilding('casimir-cook-shanty',drawCasimirCookShanty)
registerBuilding('casimir-filer-shed',drawCasimirFilerShed)
registerProp('casimir-misery-whip',drawCasimirMiseryWhip)
