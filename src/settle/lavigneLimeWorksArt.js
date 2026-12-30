// Bespoke WebGPU colour art for Lavigne Fieldstone Lime-Works ("Four à Chaux de Lavigne"):
// 7.8 m domed Shield-granite beehive lime kiln with glowing arched iron draft-door,
// iron tension bands, warm hearth sleigh-stones, animated rising cedar woodsmoke,
// inclined tamarack limestone charging trestle & dump-cart, twin steaming cedar whitewash
// slaking troughs & water cistern, custom enterable Stone Burner's Shed & Whitewashed
// Cooperage Barn, layered 1024x1024 limestone/cinder/rut/puddle yard apron, site-local
// furnace & evening lantern lights with soft ground pools, and a 16-worker throng company
// using 100% real propGrips props (zero empty-hand bending).
import * as T from 'three'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import {LIME_ID,lavigneKilnState} from '../../shared/settle/lavigneLimeWorks.js'
import {registerBuilding,registerProp} from './registry.js'
import {burning} from '../flames.js'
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

// World-metre UV scaling so irregular fieldstone boulders stay 1:1 on EVERY face & cylinder!
function scaleBoxUVs(g,w,h,d,tile=2.8){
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

function scaleCylUVs(g,rMid,h,tile=2.8){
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

// ── Shared WebGPU-native PBR Materials (world-scaled desaturated Shield fieldstone,
//    whitewashed spruce, weathered cedar/tamarack, slate shingles, forged iron, limestone) ──
let _stoneMat=null,_cedarMat=null,_whitewashMat=null,_shingleMat=null,_ironMat=null,_limestoneMat=null

function sharedShieldStoneMat(){
 if(_stoneMat)return _stoneMat
 const rng=makeRng(84211)
 const tex=makeCanvasTex(512,512,(ctx,W,H)=>{
  ctx.fillStyle='#cbc6ba'
  ctx.fillRect(0,0,W,H)
  for(let i=0;i<1600;i++){
   const g=186+Math.round(rng()*34)
   ctx.fillStyle=`rgba(${g},${g-3},${g-10},0.22)`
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
   grad.addColorStop(0,'rgba(246,244,238,0.16)')
   grad.addColorStop(.5,'rgba(128,128,128,0)')
   grad.addColorStop(1,'rgba(44,42,38,0.28)')
   ctx.fillStyle=grad
   ctx.fill()
   ctx.strokeStyle='rgba(72,68,62,0.44)'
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
    if(p<.54){
     const base=138+Math.round(rng()*50)
     cr=base+Math.round(rng()*6-3)
     cg=base+Math.round(rng()*5-2)
     cb=base+Math.round(rng()*7-1)
    }else if(p<.74){
     const base=156+Math.round(rng()*38)
     cr=base-4;cg=base;cb=base+7
    }else if(p<.88){
     cr=174+Math.round(rng()*20)
     cg=162+Math.round(rng()*18)
     cb=158+Math.round(rng()*18)
    }else{
     cr=166+Math.round(rng()*20)
     cg=156+Math.round(rng()*18)
     cb=144+Math.round(rng()*16)
    }
    const cx=x+sw*.5,cy=y+sh*.5+(rng()-.5)*6
    drawPolyStone(cx,cy,sw*.48,sh*.47,6+Math.floor(rng()*3),cr,cg,cb)
    if(isSpall&&rng()<.72){
     const b2=134+Math.round(rng()*42)
     drawPolyStone(cx+(rng()-.5)*6,y+bandH*.75,sw*.44,bandH*.26,6,b2,b2-1,b2+2)
    }
    x+=sw+4+rng()*5
   }
   y+=bandH+3+rng()*4
  }
 },[1,1])
 _stoneMat=new T.MeshStandardMaterial({map:tex,vertexColors:true,roughness:.92,metalness:.03})
 return _stoneMat
}

function sharedCedarPlankMat(){
 if(_cedarMat)return _cedarMat
 const rng=makeRng(84222)
 const tex=makeCanvasTex(256,256,(ctx,W,H)=>{
  ctx.fillStyle='#c9beae'
  ctx.fillRect(0,0,W,H)
  const planks=8,ph=H/planks
  for(let i=0;i<planks;i++){
   const y=i*ph
   const v=182+Math.round(rng()*34)
   ctx.fillStyle=`rgb(${v+8},${v+2},${v-8})`
   ctx.fillRect(0,y,W,ph-1.5)
   ctx.strokeStyle='rgba(78,64,48,0.16)'
   ctx.lineWidth=1
   for(let g=0;g<7;g++){
    const gy=y+2+rng()*(ph-4)
    ctx.beginPath();ctx.moveTo(0,gy);ctx.lineTo(W,gy+(rng()-.5)*3);ctx.stroke()
   }
   ctx.fillStyle='rgba(48,38,28,0.34)'
   ctx.fillRect(0,y+ph-1.8,W,1.8)
  }
 },[2.2,2.2])
 _cedarMat=new T.MeshStandardMaterial({map:tex,vertexColors:true,roughness:.88,metalness:.04})
 return _cedarMat
}

function sharedWhitewashWoodMat(){
 if(_whitewashMat)return _whitewashMat
 const rng=makeRng(84233)
 const tex=makeCanvasTex(256,256,(ctx,W,H)=>{
  ctx.fillStyle='#e5e1d6'
  ctx.fillRect(0,0,W,H)
  const boards=8,bw=W/boards
  for(let i=0;i<boards;i++){
   const x=i*bw
   const v=214+Math.round(rng()*24)
   ctx.fillStyle=`rgb(${v+3},${v+1},${v-4})`
   ctx.fillRect(x,0,bw-2,H)
   for(let s=0;s<10;s++){
    ctx.fillStyle=rng()<.5?'rgba(255,254,248,0.22)':'rgba(170,162,148,0.14)'
    ctx.fillRect(x+rng()*(bw-3),0,2+rng()*4,H)
   }
   ctx.fillStyle='rgba(105,98,88,0.34)'
   ctx.fillRect(x+bw-2,0,2,H)
  }
 },[2.0,1.6])
 _whitewashMat=new T.MeshStandardMaterial({map:tex,vertexColors:true,roughness:.93,metalness:.02})
 return _whitewashMat
}

function sharedShingleMat(){
 if(_shingleMat)return _shingleMat
 const rng=makeRng(84244)
 const tex=makeCanvasTex(256,256,(ctx,W,H)=>{
  ctx.fillStyle='#5c554c'
  ctx.fillRect(0,0,W,H)
  const rows=12,rh=H/rows
  for(let r=0;r<rows;r++){
   const y=r*rh,off=(r%2)*14
   for(let x=-16;x<W+16;x+=24){
    const v=86+Math.round(rng()*34)
    ctx.fillStyle=`rgb(${v+4},${v},${v-6})`
    ctx.fillRect(x+off,y,22.5,rh-1.6)
   }
   ctx.fillStyle='rgba(26,22,18,0.42)'
   ctx.fillRect(0,y+rh-2,W,2)
  }
 },[2.4,2.4])
 _shingleMat=new T.MeshStandardMaterial({map:tex,vertexColors:true,roughness:.92,metalness:.04})
 return _shingleMat
}

function sharedIronMat(){
 if(_ironMat)return _ironMat
 const rng=makeRng(84255)
 const tex=makeCanvasTex(128,128,(ctx,W,H)=>{
  ctx.fillStyle='#969490'
  ctx.fillRect(0,0,W,H)
  for(let i=0;i<600;i++){
   const g=110+Math.round(rng()*55)
   ctx.fillStyle=`rgba(${g},${g-2},${g-4},0.25)`
   ctx.fillRect(rng()*W,rng()*H,2+rng()*5,2+rng()*5)
  }
 })
 _ironMat=new T.MeshStandardMaterial({map:tex,vertexColors:true,roughness:.58,metalness:.52})
 return _ironMat
}

function sharedLimestoneMat(){
 if(_limestoneMat)return _limestoneMat
 const rng=makeRng(84266)
 const tex=makeCanvasTex(256,256,(ctx,W,H)=>{
  ctx.fillStyle='#d4d2c8'
  ctx.fillRect(0,0,W,H)
  for(let i=0;i<1100;i++){
   const g=172+Math.round(rng()*62)
   ctx.fillStyle=`rgba(${g-3},${g},${g+4},0.30)`
   ctx.beginPath()
   ctx.arc(rng()*W,rng()*H,2+rng()*7,0,PI*2)
   ctx.fill()
  }
 },[2,2])
 _limestoneMat=new T.MeshStandardMaterial({map:tex,vertexColors:true,roughness:.94,metalness:.02})
 return _limestoneMat
}

function makeSoftSmokeTex(r=236,g=232,b=226){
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

// ── Layered 1024x1024 RGBA Limestone, Cinder-Ash, Wagon-Rut & Puddle Apron ───
// Uses baked RGBA alpha feather (zero alphaMap, depthWrite:false) matching St-Charles!
function buildLimeYardApron(kit,host,disposables){
 const ground=kit.ground
 const rng=makeRng(84277)
 const tex=makeCanvasTex(1024,1024,(ctx,W,H)=>{
  const tx=lx=>(lx+26)/52*W
  const tz=lz=>(lz+20)/40*H
  // Base gravel & Shield earth
  ctx.fillStyle='#a89f8e'
  ctx.fillRect(0,0,W,H)
  // Fine organic crushed-limestone gravel & subtle earth mottling
  for(let i=0;i<420;i++){
   const gx=rng()*W,gy=rng()*H,gr=18+rng()*54
   const v=138+Math.round(rng()*48)
   const mg=ctx.createRadialGradient(gx,gy,2,gx,gy,gr)
   mg.addColorStop(0,`rgba(${v+3},${v},${v-7},0.16)`)
   mg.addColorStop(1,`rgba(${v+3},${v},${v-7},0)`)
   ctx.fillStyle=mg
   ctx.beginPath();ctx.arc(gx,gy,gr,0,PI*2);ctx.fill()
  }
  for(let i=0;i<14000;i++){
   const x=rng()*W,y=rng()*H
   const v=136+Math.round(rng()*62)
   ctx.fillStyle=`rgba(${v+2},${v},${v-6},0.24)`
   ctx.fillRect(x,y,1+rng()*1.4,1+rng()*1.4)
  }
  // Trampled green Shield grass & moss islands at outer corners
  for(const [gx,gy,rx,ry] of [
   [95,130,130,85],[920,145,125,95],[90,870,155,115],[915,880,150,120],
   [512,925,210,85],[125,520,95,120],[915,590,105,135]
  ]){
   const g=ctx.createRadialGradient(gx,gy,12,gx,gy,max(rx,ry))
   g.addColorStop(0,'rgba(88,106,64,0.86)')
   g.addColorStop(.62,'rgba(102,114,74,0.48)')
   g.addColorStop(1,'rgba(102,114,74,0)')
   ctx.fillStyle=g
   ctx.beginPath();ctx.ellipse(gx,gy,rx,ry,0,0,PI*2);ctx.fill()
  }
  // Charcoal cinder & cedar-ash apron fanned north of kiln firebox (0, -3.5)
  const ash=ctx.createRadialGradient(tx(0),tz(-4.2),18,tx(0),tz(-4.5),195)
  ash.addColorStop(0,'rgba(56,51,48,0.84)')
  ash.addColorStop(.48,'rgba(78,72,66,0.50)')
  ash.addColorStop(1,'rgba(92,86,78,0)')
  ctx.fillStyle=ash
  ctx.beginPath();ctx.arc(tx(0),tz(-4.5),200,0,PI*2);ctx.fill()
  // Bright chalky whitewash spatter & lime dust around slaking troughs (-11.5, -2.8)
  const limeW=ctx.createRadialGradient(tx(-11.2),tz(-2.8),20,tx(-11.2),tz(-2.8),180)
  limeW.addColorStop(0,'rgba(234,231,222,0.82)')
  limeW.addColorStop(.55,'rgba(220,217,208,0.42)')
  limeW.addColorStop(1,'rgba(216,213,204,0)')
  ctx.fillStyle=limeW
  ctx.beginPath();ctx.arc(tx(-11.2),tz(-2.8),185,0,PI*2);ctx.fill()
  // Limestone powder near cooperage awning (+11.2, -4.2) & quarry (+12.5, +11.5)
  for(const [cx,cz,rad] of [[11.2,-4.2,165],[12.5,11.5,180]]){
   const lg=ctx.createRadialGradient(tx(cx),tz(cz),16,tx(cx),tz(cz),rad)
   lg.addColorStop(0,'rgba(224,222,214,0.72)')
   lg.addColorStop(.58,'rgba(205,202,194,0.34)')
   lg.addColorStop(1,'rgba(198,195,186,0)')
   ctx.fillStyle=lg
   ctx.beginPath();ctx.arc(tx(cx),tz(cz),rad,0,PI*2);ctx.fill()
  }
  // Smoothly curved twin wagon-wheel ruts pulling off Highway 64 (z=-19) into cooperage & slaking yard
  const drawRutPair=(pts,w=10,col='rgba(92,82,68,0.42)')=>{
   for(const off of [-16,16]){
    ctx.strokeStyle=col
    ctx.lineWidth=w
    ctx.lineCap='round'
    ctx.lineJoin='round'
    ctx.beginPath()
    const mapped=pts.map(([px,pz])=>[tx(px)+off,tz(pz)])
    ctx.moveTo(mapped[0][0],mapped[0][1])
    for(let i=1;i<mapped.length-1;i++){
     const mx=(mapped[i][0]+mapped[i+1][0])*.5,my=(mapped[i][1]+mapped[i+1][1])*.5
     ctx.quadraticCurveTo(mapped[i][0],mapped[i][1],mx,my)
    }
    const last=mapped[mapped.length-1]
    ctx.lineTo(last[0],last[1])
    ctx.stroke()
   }
  }
  drawRutPair([[-3,-19.5],[-2.5,-13],[-1,-8.5],[4.5,-6.2],[10.2,-5.0],[10.5,-9.5],[6.5,-14.5],[2.5,-19.5]],12,'rgba(88,78,66,0.34)')
  drawRutPair([[-3,-18.5],[-5.5,-11.5],[-9.8,-6.2],[-10.8,-1.2],[-12.8,5.8]],10,'rgba(96,86,74,0.28)')
  drawRutPair([[10.2,-5.0],[5.2,-6.8],[-1.2,-9.2],[-2.8,-16.0]],5,'rgba(228,224,214,0.26)')
  // Fine limestone grit & dark cinder flecks (1..1.8 px, natural scatter!)
  for(let i=0;i<5000;i++){
   const x=rng()*W,y=rng()*H
   ctx.fillStyle=rng()<.58?'rgba(226,222,212,0.34)':'rgba(58,54,50,0.32)'
   ctx.fillRect(x,y,1+rng()*.9,1+rng()*.9)
  }
  // Bake smooth feathered edge alpha right into the RGBA canvas (no separate alphaMap!)
  ctx.globalCompositeOperation='destination-in'
  const mask=ctx.createRadialGradient(W/2,H/2,W*.26,W/2,H/2,W*.50)
  mask.addColorStop(0,'rgba(255,255,255,1)')
  mask.addColorStop(.74,'rgba(255,255,255,0.92)')
  mask.addColorStop(1,'rgba(255,255,255,0)')
  ctx.fillStyle=mask
  ctx.fillRect(0,0,W,H)
  ctx.globalCompositeOperation='source-over'
 })
 const geo=new T.PlaneGeometry(52,40,26,20)
 geo.rotateX(-PI/2)
 const pos=geo.attributes.position
 for(let i=0;i<pos.count;i++){
  const gx=pos.getX(i),gz=pos.getZ(i)
  pos.setY(i,ground(gx,gz)+.038)
 }
 geo.computeVertexNormals()
 const mat=new T.MeshStandardMaterial({
  map:tex,transparent:true,depthWrite:false,roughness:.94,metalness:.03,
  polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1
 })
 const mesh=new T.Mesh(geo,mat)
 mesh.receiveShadow=true
 mesh.castShadow=false
 host.add(mesh)
 disposables.push(tex,geo,mat)

 // Two organic soft-feathered rainwater puddles (1 draw, zero hard ellipse edge!)
 const pudTex=makeCanvasTex(128,128,(ctx,W,H)=>{
  const g=ctx.createRadialGradient(W*.48,H*.50,8,W*.50,H*.50,W*.46)
  g.addColorStop(0,'rgba(76,92,104,0.72)')
  g.addColorStop(.58,'rgba(66,78,86,0.48)')
  g.addColorStop(.84,'rgba(62,70,74,0.16)')
  g.addColorStop(1,'rgba(62,70,74,0)')
  ctx.fillStyle=g;ctx.fillRect(0,0,W,H)
 })
 const pudGeos=[]
 for(const [px,pz,sx,sz,rot] of [[-5.2,-9.4,2.4,1.55,.25],[7.4,3.8,2.2,1.45,-.18]]){
  const pg=new T.PlaneGeometry(sx,sz)
  pg.rotateX(-PI/2);pg.rotateY(rot)
  pg.translate(px,ground(px,pz)+.048,pz)
  pudGeos.push(pg)
 }
 const pudGeo=mergeParts(pudGeos)
 const pudMat=new T.MeshStandardMaterial({
  map:pudTex,roughness:.10,metalness:.42,transparent:true,depthWrite:false
 })
 const pudMesh=new T.Mesh(pudGeo,pudMat)
 pudMesh.receiveShadow=true
 host.add(pudMesh)
 disposables.push(pudTex,pudGeo,pudMat)
}

// ── Custom Enterable Building 1: Cabane du Chaufournier (Stone Burner's Shed) ──
function drawBurnersShed(kit,bldg,y){
 const W=7.2,D=5.6,hw=W/2,hd=D/2,wallH=2.9,roofH=2.2,plinthH=.45
 const g=new T.Group()
 g.position.set(bldg.x,y,bldg.z)
 g.rotation.y=bldg.a||0
 const stoneParts=[],woodParts=[],roofParts=[],ironParts=[],glowParts=[]

 const doorW=1.24,doorH=2.12,tStone=2.6
 addBox(stoneParts,W,wallH+plinthH,.38,0,(wallH+plinthH)/2,-hd+.19,0xe6e4de,0,0,0,tStone)
 addBox(stoneParts,.38,wallH+plinthH,D,-hw+.19,(wallH+plinthH)/2,0,0xe2e0da,0,0,0,tStone)
 addBox(stoneParts,.38,wallH+plinthH,D,hw-.19,(wallH+plinthH)/2,0,0xe2e0da,0,0,0,tStone)
 const sideW=(W-doorW)/2
 addBox(stoneParts,sideW,wallH+plinthH,.38,-hw+sideW/2,(wallH+plinthH)/2,hd-.19,0xe6e4de,0,0,0,tStone)
 addBox(stoneParts,sideW,wallH+plinthH,.38,hw-sideW/2,(wallH+plinthH)/2,hd-.19,0xe6e4de,0,0,0,tStone)
 addBox(stoneParts,doorW+.2,wallH+plinthH-doorH-.12,.38,0,doorH+.12+(wallH+plinthH-doorH-.12)/2,hd-.19,0xe4e2dc,0,0,0,tStone)
 addBox(stoneParts,1.15,wallH+roofH+1.2,1.15,-hw-.15,(wallH+roofH+1.2)/2,-.4,0xdad7cf,0,0,0,tStone)
 addBox(stoneParts,1.32,.22,1.32,-hw-.15,wallH+roofH+1.22,-.4,0xc8c5bc,0,0,0,tStone)

 addGableTriangles(woodParts,W,D,roofH,0,wallH+plinthH,0,0x8d7b66)
 addBox(woodParts,W-.4,.14,D-.4,0,.10,0,0x867058)
 addBox(woodParts,4.4,.22,1.9,0,.16,hd+.95,0x947e64)
 for(const px of [-2.0,2.0])addBox(woodParts,.16,2.45,.16,px,1.42,hd+1.75,0x6e5b46)
 addBox(woodParts,4.5,.12,2.1,0,2.72,hd+.98,0x6a5743,0,.18)
 addBox(woodParts,.14,doorH+.1,.44,-doorW/2,doorH/2+.16,hd-.18,0x5a4838)
 addBox(woodParts,.14,doorH+.1,.44,doorW/2,doorH/2+.16,hd-.18,0x5a4838)
 addBox(woodParts,doorW+.32,.18,.46,0,doorH+.22,hd-.18,0x524232)
 addBox(woodParts,1.12,doorH-.04,.08,-doorW/2-.42,doorH/2+.16,hd-.68,0x735b44,-.95)
 addBox(woodParts,2.0,.48,.95,hw-1.35,.40,-hd+.95,0x786048)
 addBox(woodParts,1.85,.14,.85,hw-1.35,.68,-hd+.95,0xb8b2a2)
 addBox(woodParts,1.4,.08,.85,-hw+1.35,.82,0,0x8b7358)
 for(const [lx,lz] of [[-.6,-.35],[.6,-.35],[-.6,.35],[.6,.35]])addBox(woodParts,.09,.78,.09,-hw+1.35+lx,.41,lz,0x66523e)
 addBox(woodParts,.45,.45,.45,-hw+1.35,.26,.72,0x7e664c)
 addBox(ironParts,.72,.82,.62,-hw+.85,.56,-.4,0x3a3836)
 addCyl(ironParts,.09,.09,2.8,-hw+.85,2.3,-.4,0x353332,8)
 const winSpecs=[[-2.1,1.65,hd+.02,0],[2.1,1.65,hd+.02,0],[hw+.02,1.65,-.6,PI/2],[hw+.02,1.65,1.1,PI/2]]
 for(const [wx,wy,wz,wa] of winSpecs){
  addBox(woodParts,1.08,1.16,.12,wx,wy,wz,0x4e4135,wa)
  addBox(glowParts,.86,.94,.16,wx,wy,wz,0xffd88c,wa)
  addBox(woodParts,.05,.96,.18,wx,wy,wz,0x4e4135,wa)
  addBox(woodParts,.88,.05,.18,wx,wy,wz,0x4e4135,wa)
 }
 addGableRoof(roofParts,W,D,roofH,0,wallH+plinthH,0,0x786c5e,0,.45)

 const signTex=makeCanvasTex(384,76,(ctx,cw,ch)=>{
  ctx.fillStyle='#3d352d';ctx.fillRect(0,0,cw,ch)
  ctx.strokeStyle='#d9d3c3';ctx.lineWidth=4;ctx.strokeRect(5,5,cw-10,ch-10)
  ctx.fillStyle='#f3efe2';ctx.font='bold 22px Georgia,serif';ctx.textAlign='center'
  ctx.fillText('CABANE DU CHAUFOURNIER',cw/2,33)
  ctx.font='14px Georgia,serif';ctx.fillStyle='#d8cfbc'
  ctx.fillText('BURNER’S WATCH-HOUSE · LAVIGNE',cw/2,57)
 })
 const signMat=new T.MeshStandardMaterial({map:signTex,roughness:.85})
 const signGeo=new T.PlaneGeometry(3.2,.72)
 const signMesh=new T.Mesh(signGeo,signMat)
 signMesh.position.set(0,2.78,hd+1.84)
 g.add(signMesh)

 const stoneMesh=new T.Mesh(mergeParts(stoneParts),sharedShieldStoneMat())
 const woodMesh=new T.Mesh(mergeParts(woodParts),sharedCedarPlankMat())
 const roofMesh=new T.Mesh(mergeParts(roofParts),sharedShingleMat())
 const ironMesh=new T.Mesh(mergeParts(ironParts),sharedIronMat())
 const glowMat=new T.MeshStandardMaterial({color:0xffe4ad,emissive:0xffa83c,emissiveIntensity:.35,roughness:.45})
 const glowMesh=new T.Mesh(mergeParts(glowParts),glowMat)
 stoneMesh.castShadow=stoneMesh.receiveShadow=true
 woodMesh.castShadow=woodMesh.receiveShadow=true
 roofMesh.castShadow=roofMesh.receiveShadow=true
 g.add(stoneMesh,woodMesh,roofMesh,ironMesh,glowMesh)
 kit.root.add(g)

 const ca=cos(bldg.a||0),sa=sin(bldg.a||0)
 const lx=bldg.x+sa*(hd+1.6),lz=bldg.z+ca*(hd+1.6)
 kit.lights.push({x:lx,y:y+2.55,z:lz,colour:0xffbe68,power:14,reach:18,on:g2=>(g2?.day??1)<.72?1:0})
 onKitTurn(kit,env=>{
  const night=env?.night!=null?env.night:max(0,min(1,1-(env?.day??1)*1.4))
  glowMat.emissiveIntensity=.28+night*2.2
 })
 onKitClose(kit,()=>{
  stoneMesh.geometry.dispose();woodMesh.geometry.dispose();roofMesh.geometry.dispose()
  ironMesh.geometry.dispose();glowMesh.geometry.dispose();glowMat.dispose()
  signGeo.dispose();signMat.dispose();signTex.dispose()
 })
}

// ── Custom Enterable Building 2: Tonnellerie & Magasin à Chaux (Cooperage Barn) ──
function drawLimeCooperage(kit,bldg,y){
 const W=9.2,D=6.4,hw=W/2,hd=D/2,plinthH=.65,lowerH=1.55,upperH=1.95,roofH=2.55
 const wallH=plinthH+lowerH+upperH
 const g=new T.Group()
 g.position.set(bldg.x,y,bldg.z)
 g.rotation.y=bldg.a||0
 const stoneParts=[],whiteParts=[],woodParts=[],roofParts=[],ironParts=[],glowParts=[]

 addBox(stoneParts,W+.18,plinthH,D+.18,0,plinthH/2,0,0xe2e0da,0,0,0,2.4)
 const doorW=1.85,doorH=2.35
 addBox(whiteParts,W,lowerH,.32,0,plinthH+lowerH/2,-hd+.16,0xf4f1e8)
 addBox(whiteParts,.32,lowerH,D,-hw+.16,plinthH+lowerH/2,0,0xf0ede4)
 addBox(whiteParts,.32,lowerH,D,hw-.16,plinthH+lowerH/2,0,0xf0ede4)
 const sw=(W-doorW)/2
 addBox(whiteParts,sw,lowerH,.32,-hw+sw/2,plinthH+lowerH/2,hd-.16,0xf4f1e8)
 addBox(whiteParts,sw,lowerH,.32,hw-sw/2,plinthH+lowerH/2,hd-.16,0xf4f1e8)

 addBox(woodParts,W,upperH,.32,0,plinthH+lowerH+upperH/2,-hd+.16,0x7d6b58)
 addBox(woodParts,.32,upperH,D,-hw+.16,plinthH+lowerH+upperH/2,0,0x766452)
 addBox(woodParts,.32,upperH,D,hw-.16,plinthH+lowerH+upperH/2,0,0x766452)
 addBox(woodParts,sw,upperH,.32,-hw+sw/2,plinthH+lowerH+upperH/2,hd-.16,0x7d6b58)
 addBox(woodParts,sw,upperH,.32,hw-sw/2,plinthH+lowerH+upperH/2,hd-.16,0x7d6b58)
 addBox(woodParts,doorW+.24,wallH-doorH-.16,.32,0,doorH+.16+(wallH-doorH-.16)/2,hd-.16,0x7a6856)
 addGableTriangles(woodParts,W,D,roofH,0,wallH,0,0x7a6856)

 addBox(woodParts,W+.4,.24,2.6,0,.30,hd+1.3,0x9b866c)
 for(const px of [-4.2,-1.5,1.5,4.2])addBox(woodParts,.18,2.95,.18,px,1.72,hd+2.35,0x675542)
 addBox(woodParts,W+.5,.14,2.8,0,3.26,hd+1.35,0x685848,0,.16)
 addBox(whiteParts,.88,doorH,.09,-doorW/2-.45,doorH/2+.22,hd+.42,0xeae6dc,1.25)
 addBox(whiteParts,.88,doorH,.09,doorW/2+.45,doorH/2+.22,hd+.42,0xeae6dc,-1.25)
 addBox(woodParts,W-.5,.16,D-.5,0,.36,0,0x857058)
 addBox(woodParts,3.2,.12,.92,-2.2,1.16,-hd+1.1,0x8e765c)
 for(const bx of [-3.4,-1.0])addBox(woodParts,.12,.82,.82,bx,.76,-hd+1.1,0x68543e)
 for(const [bx,by,bz] of [
  [-3.2,.82,hd+1.2],[-2.4,.82,hd+1.2],[-2.8,1.62,hd+1.2],
  [2.5,.82,hd+1.2],[3.3,.82,hd+1.2],[2.9,1.62,hd+1.2],
  [2.6,.82,-1.2],[3.4,.82,-1.2],[3.0,.82,-.3],[2.6,1.62,-1.0]
 ]){
  addCyl(whiteParts,.32,.30,.80,bx,by,bz,0xeeebe2,10)
  addCyl(ironParts,.335,.335,.06,bx,by-.22,bz,0x3c3a38,10)
  addCyl(ironParts,.335,.335,.06,bx,by+.22,bz,0x3c3a38,10)
 }
 addBox(woodParts,1.65,1.05,1.65,0,wallH+roofH+.22,0,0x8b7966)
 addGableRoof(roofParts,1.8,1.8,.75,0,wallH+roofH+.72,0,0x63584c,0,.18)
 addGableRoof(roofParts,W,D,roofH,0,wallH,0,0x6e6256,0,.48)
 for(const [wx,wy,wz,wa] of [[-2.8,2.1,hd+.02,0],[2.8,2.1,hd+.02,0],[0,2.1,-hd-.02,0]]){
  addBox(woodParts,1.12,1.12,.12,wx,wy,wz,0x4e4135,wa)
  addBox(glowParts,.88,.88,.16,wx,wy,wz,0xffd88c,wa)
  addBox(woodParts,.05,.90,.18,wx,wy,wz,0x4e4135,wa)
  addBox(woodParts,.90,.05,.18,wx,wy,wz,0x4e4135,wa)
 }

 const signTex=makeCanvasTex(320,72,(ctx,cw,ch)=>{
  ctx.fillStyle='#ece8dc';ctx.fillRect(0,0,cw,ch)
  ctx.strokeStyle='#433930';ctx.lineWidth=4;ctx.strokeRect(4,4,cw-8,ch-8)
  ctx.fillStyle='#2b241d';ctx.font='bold 22px Georgia,serif';ctx.textAlign='center'
  ctx.fillText('TONNELLERIE & CHAUX',cw/2,32)
  ctx.font='14px Georgia,serif';ctx.fillStyle='#54483c'
  ctx.fillText('DRY QUICKLIME BARRELS · LAVIGNE',cw/2,55)
 })
 const signMat=new T.MeshStandardMaterial({map:signTex,roughness:.88})
 const signGeo=new T.PlaneGeometry(4.4,.88)
 const signMesh=new T.Mesh(signGeo,signMat)
 signMesh.position.set(0,3.44,hd+2.48)
 g.add(signMesh)

 const stoneMesh=new T.Mesh(mergeParts(stoneParts),sharedShieldStoneMat())
 const whiteMesh=new T.Mesh(mergeParts(whiteParts),sharedWhitewashWoodMat())
 const woodMesh=new T.Mesh(mergeParts(woodParts),sharedCedarPlankMat())
 const roofMesh=new T.Mesh(mergeParts(roofParts),sharedShingleMat())
 const ironMesh=new T.Mesh(mergeParts(ironParts),sharedIronMat())
 const glowMat=new T.MeshStandardMaterial({color:0xffe4ad,emissive:0xffa83c,emissiveIntensity:.35,roughness:.45})
 const glowMesh=new T.Mesh(mergeParts(glowParts),glowMat)
 stoneMesh.castShadow=stoneMesh.receiveShadow=true
 whiteMesh.castShadow=whiteMesh.receiveShadow=true
 woodMesh.castShadow=woodMesh.receiveShadow=true
 roofMesh.castShadow=roofMesh.receiveShadow=true
 g.add(stoneMesh,whiteMesh,woodMesh,roofMesh,ironMesh,glowMesh)
 kit.root.add(g)

 const ca=cos(bldg.a||0),sa=sin(bldg.a||0)
 const lx=bldg.x+sa*(hd+2.1),lz=bldg.z+ca*(hd+2.1)
 kit.lights.push({x:lx,y:y+2.95,z:lz,colour:0xffbe68,power:15,reach:18,on:g2=>(g2?.day??1)<.72?1:0})
 onKitTurn(kit,env=>{
  const night=env?.night!=null?env.night:max(0,min(1,1-(env?.day??1)*1.4))
  glowMat.emissiveIntensity=.28+night*2.2
 })
 onKitClose(kit,()=>{
  stoneMesh.geometry.dispose();whiteMesh.geometry.dispose();woodMesh.geometry.dispose()
  roofMesh.geometry.dispose();ironMesh.geometry.dispose();glowMesh.geometry.dispose();glowMat.dispose()
  signGeo.dispose();signMat.dispose();signTex.dispose()
 })
}

// ── Throng Company: 16 midday workers + 8 evening kiln-watch burners,
//    100% real src/propGrips.js held props, ZERO empty-hand bending! ──────────
function makeLimeWorksCompany(kit){
 const s=kit.site
 const ground=kit.ground
 const slots=[]
 let built=false,released=false
 const specs=[
  // Midday quarry & limestone charging crew
  {id:'lw-pick-1',role:'citizen',x:12.6,z:11.6,a:-.6,clip:'dig',prop:'pick',mode:'day'},
  {id:'lw-stone-1',role:'citizen',path:[[11.4,9.8],[8.8,5.8],[5.4,2.8],[8.8,5.8]],speed:.72,clip:'crate',prop:'stone1',mode:'day'},
  {id:'lw-barrow-1',role:'citizen',path:[[9.5,8.2],[4.6,-5.8],[-3.5,-6.6],[3.8,-5.8]],speed:.88,clip:'barrow',prop:'wheelbarrow',mode:'day'},
  // Kiln stokers & firewood hands (west/north of kiln)
  {id:'lw-axe-1',role:'citizen',x:-7.6,z:4.4,a:1.2,clip:'chop',prop:'axe',mode:'day'},
  {id:'lw-log-1',role:'citizen',path:[[-7.2,2.2],[-4.6,-4.2],[-2.1,-5.2],[-5.2,-2.2]],speed:.78,clip:'shoulder',prop:'log',mode:'all'},
  {id:'lw-spade-1',role:'citizen',x:-2.3,z:-5.1,a:.45,clip:'dig',prop:'spade',mode:'all'},
  // Slaking troughs & whitewash crew (west yard)
  {id:'lw-spade-2',role:'goodwife',x:-10.2,z:-1.4,a:-.4,clip:'dig',prop:'spade',mode:'day'},
  {id:'lw-pail-1',role:'goodwife',path:[[-13.4,-2.6],[-10.6,-4.8],[-7.8,-6.8],[-10.8,-4.6]],speed:.82,clip:'pail',prop:'bucket',mode:'day'},
  {id:'lw-basket-1',role:'goodwife',x:-8.4,z:-7.8,a:1.15,clip:'chat',prop:'handbasket',mode:'day'},
  // Cooperage & barrel loading crew (east yard)
  {id:'lw-hammer-1',role:'citizen',x:11.6,z:-2.2,a:-1.4,clip:'hammer',prop:'hammer',mode:'day'},
  {id:'lw-barrel-1',role:'citizen',path:[[11.8,-4.8],[7.2,-6.8],[3.8,-8.8],[8.2,-6.4]],speed:.68,clip:'walk',prop:'barrel',mode:'day'},
  {id:'lw-tally-1',role:'citizen',x:8.4,z:-8.2,a:2.4,clip:'tally',prop:'books',mode:'day'},
  // Highway 64 visitors & teamsters stopping for lime & sleigh-stones
  {id:'lw-road-1',role:'goodwife',path:[[-8.5,-13.6],[-2.2,-12.5],[4.2,-12.2],[-2.2,-12.5]],speed:.95,clip:'walk',prop:'handbasket',mode:'day'},
  {id:'lw-road-2',role:'citizen',x:-4.6,z:-10.4,a:-.35,clip:'chat',prop:'books',mode:'day'},
  {id:'lw-road-3',role:'citizen',x:4.4,z:-10.6,a:-2.3,clip:'chat',prop:'bucket',mode:'day'},
  {id:'lw-hearth-1',role:'citizen',x:3.4,z:-4.8,a:2.65,clip:'idle',prop:'bucket',mode:'all'},
  // Evening kiln-watch crew (carrying warm lanterns around firebox & yard)
  {id:'lw-eve-1',role:'citizen',x:-3.8,z:-7.6,a:.65,clip:'chat',prop:'lantern',mode:'eve'},
  {id:'lw-eve-2',role:'citizen',path:[[-5.5,-8.8],[1.5,-8.2],[7.8,-6.6],[1.5,-8.2]],speed:.75,clip:'walk',prop:'lantern',mode:'eve'},
  {id:'lw-eve-3',role:'goodwife',x:-9.6,z:-5.2,a:1.05,clip:'idle',prop:'lantern',mode:'eve'},
  {id:'lw-eve-4',role:'citizen',x:9.2,z:-4.6,a:-1.65,clip:'idle',prop:'lantern',mode:'eve'}
 ]
 function ensure(throng){
  if(built||released||!throng)return
  built=true
  for(let i=0;i<specs.length;i++){
   const sp=specs[i]
   const seedNum=9410+i*41
   const r=seeded(seedNum)
   const as=sp.role==='goodwife'?'goodwife':'citizen'
   const look=outfit(as,r)
   const hatPick=r()
   const hat=as==='citizen'&&hatPick<.42
    ?{name:'tuque',tint:[0x8c2f27,0x2f4b6a,0x4c6238,0x6e543a][i%4]}
    :(as==='citizen'&&hatPick<.62?{name:'peaked',tint:0x363b42}:null)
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
    const held=(slot.id==='lw-spade-1'||slot.id==='lw-log-1'||slot.id==='lw-hearth-1')&&isEve?'lantern':(slot.prop||null)
    if(held==='lantern'&&slot.clip==='dig')clip='idle'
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

// ── Main Hero Prop: 7.8 m Domed Shield-Granite Beehive Lime Kiln, Trestle,
//    Slaking Troughs, Quarry Pile, Bilingual Signboard, Smoke & Steam! ────────
function drawLavigneBeehiveKiln(kit,pr){
 const ground=kit.ground
 const disposables=[]
 const host=new T.Group()
 kit.root.add(host)

 // 1. Layered 1024x1024 limestone / cinder / wagon-rut / puddle yard apron
 buildLimeYardApron(kit,host,disposables)

 const ky=ground(pr.x,pr.z)
 const stoneParts=[],cedarParts=[],whiteParts=[],ironParts=[],limeParts=[]
 const tStone=2.6

 // 2. 7.8 m Domed Shield-Granite Beehive Lime Kiln at (pr.x, ky, pr.z)
 const kx=pr.x,kz=pr.z
 const kilnBands=[
  [-.30,1.40,4.35,4.10,0xe6e4de],
  [1.40,3.10,4.10,3.62,0xe2e0da],
  [3.10,4.75,3.62,3.02,0xdedcd6],
  [4.75,6.15,3.02,2.35,0xdad7d0],
  [6.15,7.30,2.35,1.82,0xd5d2cb],
  [7.30,7.92,1.88,1.72,0xcac7bf]
 ]
 for(const [y0,y1,rb,rt,hex] of kilnBands){
  const h=y1-y0
  addCyl(stoneParts,rt,rb,h,kx,ky+y0+h/2,kz,hex,16,0,0,0,tStone)
 }
 addCyl(ironParts,1.38,1.25,.28,kx,ky+7.82,kz,0x2a2420,14)

 // Five wrought-iron kiln tension bands with bolted tie-lugs
 for(const [by,br] of [[1.45,4.12],[3.15,3.64],[4.80,3.04],[6.35,2.28],[7.68,1.84]]){
  const band=new T.TorusGeometry(br,.065,8,24)
  band.rotateX(PI/2)
  band.translate(kx,ky+by,kz)
  addPart(ironParts,band,0x363432)
  for(let k=0;k<4;k++){
   const ang=k*PI/2+PI/4
   addBox(ironParts,.22,.22,.16,kx+cos(ang)*br,ky+by,kz+sin(ang)*br,0x2a2826,ang)
  }
 }

 // Stone buttress piers & arched Firebox / Draft-Door on north face (-Z facing Hwy 64)
 for(const sx of [-1.42,1.42]){
  addBox(stoneParts,.98,3.25,1.55,kx+sx,ky+1.52,kz-3.95,0xe0ded8,0,0,0,tStone)
  addBox(stoneParts,1.08,.24,1.65,kx+sx,ky+3.18,kz-3.95,0xd2cfc8,0,0,0,tStone)
 }
 addBox(stoneParts,3.88,.85,1.45,kx,ky+2.92,kz-3.92,0xdad8d2,0,0,0,tStone)
 addBox(ironParts,2.10,.26,.45,kx,ky+2.42,kz-4.52,0x2b2826)
 addBox(ironParts,.22,2.45,.45,kx-.98,ky+1.22,kz-4.52,0x2b2826)
 addBox(ironParts,.22,2.45,.45,kx+.98,ky+1.22,kz-4.52,0x2b2826)
 // Recessed brick/soot firebox rear wall (pushed BACK so blazing coals & flames show cleanly!)
 addBox(ironParts,1.76,2.24,.45,kx,ky+1.16,kz-3.82,0x221b18)
 addBox(stoneParts,3.6,.22,1.45,kx,ky+.10,kz-4.85,0xc8c4bc,0,0,0,tStone)

 // Hinged cast-iron draft damper door (animated pivot so banking swings it wider!)
 const damperPivot=new T.Group()
 damperPivot.position.set(kx-.92,ky+1.12,kz-4.66)
 const dampParts=[]
 addBox(dampParts,.86,1.65,.10,.43,0,0,0x34302d)
 addBox(dampParts,.16,.48,.16,.72,.05,-.06,0x22201e)
 addBox(dampParts,.90,.12,.14,.43,.52,-.02,0x242220)
 addBox(dampParts,.90,.12,.14,.43,-.52,-.02,0x242220)
 const damperMesh=new T.Mesh(mergeParts(dampParts),sharedIronMat())
 damperPivot.add(damperMesh)
 damperPivot.rotation.y=-1.05
 host.add(damperPivot)
 disposables.push(damperMesh.geometry)

 // Sculpted blazing firebox coal bed, charred cedar billets & licking flame tongues (zero flat rectangle!)
 const emberParts=[]
 // Low glowing cinder & quicklime bed across the hearth floor
 addBox(emberParts,1.58,.32,.56,kx,ky+.24,kz-4.24,0xd94b10)
 // Irregular incandescent coal mounds heaped toward center
 for(let i=0;i<9;i++){
  const g=new T.DodecahedronGeometry(.20+(i%3)*.06,0)
  g.scale(1.25,.72,1.05)
  g.translate(kx+(i-4)*.18,ky+.42+(1-abs(i-4)/4.5)*.26,kz-4.34-(i%2)*.08)
  addPart(emberParts,g,i%2?0xff9428:0xe84c12)
 }
 // Charred dark cedar billets stacked criss-cross over the coals (breaks up glow naturally!)
 for(const [lx,ly,lz,rz,ry] of [
  [-.30,.56,-4.42,.28,.18],[.28,.54,-4.40,-.32,-.16],[.02,.70,-4.34,.08,.05],[-.08,.44,-4.48,-.12,.35]
 ]){
  addCyl(cedarParts,.085,.095,.96,kx+lx,ky+ly,kz+lz,0x2e2018,7,0,PI/2+rz,ry)
 }
 // Five tapered roaring flame tongues rising organically between the cedar billets
 for(const [fx,fy,fz,fr,fh,col] of [
  [-.42,.88,-4.26,.22,.78,0xff741c],
  [-.14,1.06,-4.22,.26,1.12,0xffa634],
  [.16,1.12,-4.24,.28,1.22,0xffbd48],
  [.44,.90,-4.28,.21,.82,0xff7820],
  [.0,0.82,-4.34,.24,.72,0xffd066]
 ]){
  const fg=new T.ConeGeometry(fr,fh,6)
  fg.scale(1.0,1.0,.62)
  fg.translate(kx+fx,ky+fy,kz+fz)
  addPart(emberParts,fg,col)
 }
 const emberMat=new T.MeshStandardMaterial({
  color:0xff9838,emissive:0xff6c16,emissiveIntensity:2.6,roughness:.38,vertexColors:true
 })
 const emberMesh=new T.Mesh(mergeParts(emberParts),emberMat)
 host.add(emberMesh)
 disposables.push(emberMesh.geometry,emberMat)

 // Warm granite Hearth Ledge on east side of firebox holding 5 smooth oval sleigh-stones!
 addBox(stoneParts,1.65,.78,1.05,kx+2.45,ky+.38,kz-4.25,0xd8d5ce,0,0,0,tStone)
 addBox(stoneParts,1.76,.14,1.16,kx+2.45,ky+.82,kz-4.25,0xc8c5bd,0,0,0,tStone)
 for(let i=0;i<5;i++){
  const sx=kx+1.90+i*.28,sz=kz-4.25+(i%2-.5)*.22
  const st=new T.SphereGeometry(.12,8,6)
  st.scale(1.2,.68,.95)
  st.translate(sx,ky+.95,sz)
  addPart(stoneParts,st,i%2?0xd8d0c6:0xc8c6c2)
 }
 addPart(ironParts,beamGeo([kx-1.95,ky+.05,kz-4.95],[kx-1.45,ky+2.35,kz-4.45],.028,.025,6),0x302e2c)
 addPart(ironParts,beamGeo([kx-2.18,ky+.05,kz-4.78],[kx-1.72,ky+2.15,kz-4.38],.024,.022,6),0x363432)

 // 3. Inclined Tamarack Timber Charging Trestle & Limestone Tramway (SE quarry -> kiln throat!)
 const tStart=[12.4,ground(12.4,11.4)+.32,11.4]
 const tEnd=[4.1,ky+5.45,kz]
 const tDir=[tEnd[0]-tStart[0],tEnd[1]-tStart[1],tEnd[2]-tStart[2]]
 const tLen=hypot(tDir[0],tDir[2])
 const tAng=atan2(tDir[0],tDir[2])
 const pxN=cos(tAng),pzN=-sin(tAng)
 for(let b=0;b<=4;b++){
  const u=b/4
  const bx=tStart[0]+tDir[0]*u,bz=tStart[2]+tDir[2]*u
  const deckY=tStart[1]+tDir[1]*u
  const gy=ground(bx,bz)
  const spread=.95+max(0,deckY-gy)*.14
  for(const side of [-1,1]){
   addPart(cedarParts,beamGeo(
    [bx+pxN*side*spread,gy-.15,bz+pzN*side*spread],
    [bx+pxN*side*.95,deckY,bz+pzN*side*.95],.12,.11,6),0x7c654d)
  }
  addPart(cedarParts,beamGeo(
   [bx-pxN*1.15,deckY,bz-pzN*1.15],
   [bx+pxN*1.15,deckY,bz+pzN*1.15],.12,.12,6),0x745d46)
  if(deckY-gy>1.4){
   addPart(cedarParts,beamGeo(
    [bx-pxN*spread*.9,gy+.4,bz-pzN*spread*.9],
    [bx+pxN*.95,deckY-.25,bz+pzN*.95],.06,.06,5),0x6b5640)
   addPart(cedarParts,beamGeo(
    [bx+pxN*spread*.9,gy+.4,bz+pzN*spread*.9],
    [bx-pxN*.95,deckY-.25,bz-pzN*.95],.06,.06,5),0x6b5640)
  }
 }
 for(const side of [-.75,.75]){
  addPart(cedarParts,beamGeo(
   [tStart[0]+pxN*side,tStart[1]+.08,tStart[2]+pzN*side],
   [tEnd[0]+pxN*side,tEnd[1]+.08,tEnd[2]+pzN*side],.11,.11,6),0x826a52)
  addPart(ironParts,beamGeo(
   [tStart[0]+pxN*side*.72,tStart[1]+.24,tStart[2]+pzN*side*.72],
   [tEnd[0]+pxN*side*.72,tEnd[1]+.24,tEnd[2]+pzN*side*.72],.036,.036,5),0x484644)
 }
 for(const side of [-1.04,1.04]){
  addPart(cedarParts,beamGeo(
   [tStart[0]+pxN*side,tStart[1]+1.05,tStart[2]+pzN*side],
   [tEnd[0]+pxN*side,tEnd[1]+1.05,tEnd[2]+pzN*side],.05,.05,5),0x8f775e)
 }
 const steps=Math.floor(tLen/.72)
 for(let i=0;i<=steps;i++){
  const u=i/steps
  const bx=tStart[0]+tDir[0]*u,by=tStart[1]+tDir[1]*u+.16,bz=tStart[2]+tDir[2]*u
  addBox(cedarParts,2.1,.08,.36,bx,by,bz,0x947d64,tAng)
 }
 addBox(cedarParts,3.0,.20,3.2,tEnd[0]-.3,tEnd[1]+.10,tEnd[2],0x8c755c)
 addPart(ironParts,beamGeo([tEnd[0]-.6,tEnd[1]+.35,tEnd[2]],[kx+1.45,ky+7.45,kz],.34,.26,6),0x42403e)
 {
  const u=.58
  const cx=tStart[0]+tDir[0]*u,cy=tStart[1]+tDir[1]*u+.64,cz=tStart[2]+tDir[2]*u
  const pitch=-atan2(tDir[1],tLen)
  addBox(cedarParts,1.15,.68,1.55,cx,cy,cz,0x7e644a,tAng,pitch)
  for(const [wx,wz] of [[-.56,-.48],[.56,-.48],[-.56,.48],[.56,.48]]){
   const rx=cx+pxN*wx+sin(tAng)*wz,rz=cz+pzN*wx+cos(tAng)*wz
   addCyl(ironParts,.22,.22,.08,rx,cy-.34,rz,0x343230,10,0,PI/2,tAng)
  }
  for(let k=0;k<7;k++){
   const st=new T.DodecahedronGeometry(.22+(k%3)*.06,0)
   st.translate(cx+(k%3-1)*.26,cy+.36+(k%2)*.14,cz+(Math.floor(k/3)-1)*.28)
   addPart(limeParts,st,k%2?0xd8d7d0:0xc4c5c0)
  }
 }

 // 4. Quarried Limestone Mound & Screening Sieve at SE Yard (13.0, 12.0)
 {
  const qx=13.0,qz=12.0,qy=ground(qx,qz)
  const qrng=makeRng(84299)
  for(let i=0;i<22;i++){
   const ang=qrng()*PI*2,rad=qrng()*2.8
   const r=.35+qrng()*.55
   const g=new T.DodecahedronGeometry(r,0)
   g.scale(1.15,.65+qrng()*.35,1.0)
   g.rotateY(qrng()*PI)
   g.translate(qx+cos(ang)*rad,qy+r*.42+(1-rad/3.0)*.65,qz+sin(ang)*rad)
   addPart(limeParts,g,qrng()<.5?0xd4d4cc:0xbfc2be)
  }
  addBox(cedarParts,1.4,.08,1.7,qx-2.5,qy+.85,qz-1.8,0x8b735a,-.45,.58)
  addPart(cedarParts,beamGeo([qx-2.9,qy,qz-1.3],[qx-2.9,qy+1.4,qz-1.8],.06,.06,5),0x755e46)
  addPart(cedarParts,beamGeo([qx-2.1,qy,qz-2.1],[qx-2.1,qy+1.4,qz-2.4],.06,.06,5),0x755e46)
 }

 // 5. Twin Steaming Cedar Whitewash Slaking Troughs & Raised Cistern (x=-11.5, z=-2.8)
 {
  const sx=-11.5,sz=-2.8,sy=ground(sx,sz)
  addBox(cedarParts,5.6,.34,4.2,sx,sy+.17,sz,0x9e8c74)
  for(const tz of [-.95,.95]){
   addBox(cedarParts,3.5,.64,.12,sx+.2,sy+.66,sz+tz-.62,0x8d7960)
   addBox(cedarParts,3.5,.64,.12,sx+.2,sy+.66,sz+tz+.62,0x8d7960)
   addBox(cedarParts,.12,.64,1.34,sx-1.5,sy+.66,sz+tz,0x8d7960)
   addBox(cedarParts,.12,.64,1.34,sx+1.9,sy+.66,sz+tz,0x8d7960)
   for(const [ix,iz] of [[-1.5,-.62],[1.9,-.62],[-1.5,.62],[1.9,.62]]){
    addBox(ironParts,.16,.68,.16,sx+ix,sy+.66,sz+tz+iz,0x3a3836)
   }
   addBox(whiteParts,3.26,.36,1.12,sx+.2,sy+.64,sz+tz,0xfaf8f2)
  }
  addPart(cedarParts,beamGeo([sx-1.2,sy+1.04,sz-1.45],[sx+1.6,sy+1.04,sz-.25],.03,.03,6),0x9c8262)
  addBox(cedarParts,.10,.26,.65,sx+1.55,sy+.96,sz-.28,0x8e7454,-.4)
  const cx=sx-2.35,cz=sz
  for(const [lx,lz] of [[-.52,-.52],[.52,-.52],[-.52,.52],[.52,.52]]){
   addBox(cedarParts,.14,1.45,.14,cx+lx,sy+.72,cz+lz,0x6e5a44)
  }
  addBox(cedarParts,1.45,.14,1.45,cx,sy+1.46,cz,0x7d6750)
  addCyl(cedarParts,.66,.62,1.28,cx,sy+2.14,cz,0x856d54,12)
  addCyl(ironParts,.675,.675,.07,cx,sy+1.82,cz,0x343230,12)
  addCyl(ironParts,.675,.675,.07,cx,sy+2.42,cz,0x343230,12)
  addBox(cedarParts,1.35,.16,.24,cx+.98,sy+1.56,cz,0x927c62,0,0,-.14)
  addBox(cedarParts,.16,3.25,.16,sx+2.4,sy+1.62,sz-1.85,0x62503e)
  addBox(cedarParts,.72,.12,.12,sx+2.12,sy+3.14,sz-1.85,0x62503e)
  kit.lights.push({x:sx+1.85,y:sy+2.95,z:sz-1.85,colour:0xffbe68,power:16,reach:20,on:g2=>(g2?.day??1)<.72?1:0})
 }

 // 6. Yard Stacked Whitewashed Lime Barrels & Cedar Firewood Cord-Stacks
 {
  const bClusters=[
   [8.4,-4.4,0],[9.2,-4.4,0],[8.8,-3.7,0],[8.8,-4.15,.82],
   [6.2,-7.6,0],[7.0,-7.6,0],[6.6,-6.9,0],
   [-11.2,-10.8,0],[-10.4,-10.8,0],[-10.8,-10.8,.82]
  ]
  for(const [bx,bz,dy] of bClusters){
   const by=ground(bx,bz)+.40+dy
   addCyl(whiteParts,.32,.30,.80,bx,by,bz,0xeeebe2,10)
   addCyl(ironParts,.335,.335,.055,bx,by-.22,bz,0x3a3836,10)
   addCyl(ironParts,.335,.335,.055,bx,by+.22,bz,0x3a3836,10)
  }
  const wx=-8.8,wz=3.6,wy=ground(wx,wz)
  for(let r=0;r<4;r++){
   for(let k=0;k<7;k++){
    addCyl(cedarParts,.11,.12,1.18,wx+(r%2)*.05,wy+.14+r*.23,wz-1.5+k*.48,k%2?0xa48966:0x8e7454,6,0,PI/2)
   }
  }
  for(const dz of [-1.8,1.8])addBox(cedarParts,.12,1.35,.12,wx,wy+.66,wz+dz,0x5a4836)
 }

 // 7. Bilingual Highway 64 Signboard ("FOUR À CHAUX DE LAVIGNE · LIME-WORKS")
 {
  const sx=-10.8,sz=-11.6,sy=ground(sx,sz)
  for(const dx of [-1.55,1.55]){
   addBox(stoneParts,.52,.65,.52,sx+dx,sy+.32,sz,0xd8d5ce,0,0,0,tStone)
   addBox(cedarParts,.18,2.65,.18,sx+dx,sy+1.72,sz,0x64513d)
  }
  addBox(cedarParts,3.55,.22,.28,sx,sy+2.98,sz,0x5a4836)
  const boardTex=makeCanvasTex(512,192,(ctx,W,H)=>{
   ctx.fillStyle='#3a3128';ctx.fillRect(0,0,W,H)
   ctx.strokeStyle='#ece8dc';ctx.lineWidth=6;ctx.strokeRect(8,8,W-16,H-16)
   ctx.fillStyle='#f7f4ea';ctx.font='bold 34px Georgia,serif';ctx.textAlign='center'
   ctx.fillText('FOUR À CHAUX DE LAVIGNE',W/2,62)
   ctx.fillStyle='#e2d8c2';ctx.font='bold 24px Georgia,serif'
   ctx.fillText('LAVIGNE FIELDSTONE LIME-WORKS',W/2,106)
   ctx.fillStyle='#c9bfaa';ctx.font='19px Georgia,serif'
   ctx.fillText('CHAUX VIVE · WHITEWASH · WARM SLEIGH-STONES · HWY 64',W/2,152)
  })
  const boardMat=new T.MeshStandardMaterial({map:boardTex,roughness:.84})
  const boardGeo=new T.BoxGeometry(3.25,1.22,.10)
  const boardMesh=new T.Mesh(boardGeo,boardMat)
  boardMesh.position.set(sx,sy+2.26,sz)
  host.add(boardMesh)
  disposables.push(boardTex,boardMat,boardGeo)
  kit.lights.push({x:sx+1.3,y:sy+3.05,z:sz-.45,colour:0xffbe68,power:15,reach:18,on:g2=>(g2?.day??1)<.72?1:0})
 }

 // Merge static PBR meshes (5 draw calls total for the entire lime-works compound!)
 const stoneMesh=new T.Mesh(mergeParts(stoneParts),sharedShieldStoneMat())
 const cedarMesh=new T.Mesh(mergeParts(cedarParts),sharedCedarPlankMat())
 const whiteMesh=new T.Mesh(mergeParts(whiteParts),sharedWhitewashWoodMat())
 const ironMesh=new T.Mesh(mergeParts(ironParts),sharedIronMat())
 const limeMesh=new T.Mesh(mergeParts(limeParts),sharedLimestoneMat())
 stoneMesh.castShadow=stoneMesh.receiveShadow=true
 cedarMesh.castShadow=cedarMesh.receiveShadow=true
 whiteMesh.castShadow=whiteMesh.receiveShadow=true
 ironMesh.castShadow=ironMesh.receiveShadow=true
 limeMesh.castShadow=limeMesh.receiveShadow=true
 host.add(stoneMesh,cedarMesh,whiteMesh,ironMesh,limeMesh)
 disposables.push(stoneMesh.geometry,cedarMesh.geometry,whiteMesh.geometry,ironMesh.geometry,limeMesh.geometry)

 // 8. Animated Cedar Woodsmoke Plume rising from the 7.8 m Kiln Throat
 const smokeTex=makeSoftSmokeTex(235,231,225)
 const smokeMat=new T.MeshBasicMaterial({
  map:smokeTex,transparent:true,opacity:.48,depthWrite:false,side:T.DoubleSide
 })
 const smokePuffs=[]
 const smokeGeo=new T.PlaneGeometry(1,1)
 for(let i=0;i<6;i++){
  const m=new T.Mesh(smokeGeo,smokeMat.clone())
  m.position.set(kx,ky+8.2+i*1.6,kz)
  host.add(m)
  smokePuffs.push({mesh:m,phase:i/6})
  disposables.push(m.material)
 }
 disposables.push(smokeTex,smokeMat,smokeGeo)

 // 9. Animated White Slaking Steam rising from the Cedar Troughs (-11.5, -2.8)
 const steamTex=makeSoftSmokeTex(252,250,246)
 const steamPuffs=[]
 const sBaseY=ground(-11.5,-2.8)+.85
 for(let i=0;i<4;i++){
  const mat=new T.MeshBasicMaterial({
   map:steamTex,transparent:true,opacity:.42,depthWrite:false,side:T.DoubleSide
  })
  const m=new T.Mesh(smokeGeo,mat)
  m.position.set(-11.3+(i%2-.5)*1.2,sBaseY+.6,i<2?-3.7:-1.9)
  host.add(m)
  steamPuffs.push({mesh:m,phase:i/4,ox:-11.3+((i%2)-.5)*1.1,oz:i<2?-3.75:-1.85})
  disposables.push(mat)
 }
 disposables.push(steamTex)

 // 10. Evening-Only Terrain-Conforming Warm Furnace & Lantern Ground Pools (ZERO daytime artefacts!)
 const poolTex=makeCanvasTex(256,256,(ctx,W,H)=>{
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
  [kx,kz-6.2,14.0,11.5],     // Molten furnace glow fanning out of kiln firebox!
  [-10.2,-3.6,10.5,9.5],     // Slaking troughs post lantern
  [10.8,-4.2,11.0,9.5],      // Cooperage awning & barrel yard lantern
  [-9.5,-11.4,9.5,8.5],      // Highway 64 signboard lantern
  [-13.0,6.0,9.5,8.5]        // Stone Burner's Shed porch lantern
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

 // Soft native burning() lantern & firebox halos (zero hard-edged discs!)
 const haloSpecs=[
  ['halo',kx,ky+1.05,kz-4.55,2.2,.88],
  ['halo',-9.65,ground(-9.65,-4.65)+2.95,-4.65,1.25,.85],
  ['wick',-9.65,ground(-9.65,-4.65)+2.93,-4.65,.11,.17],
  ['halo',-9.5,ground(-9.5,-11.2)+3.05,-11.2,1.25,.85],
  ['wick',-9.5,ground(-9.5,-11.2)+3.03,-11.2,.11,.17],
  ['halo',11.2,ground(11.2,-4.2)+2.95,-4.2,1.25,.85],
  ['wick',11.2,ground(11.2,-4.2)+2.93,-4.2,.11,.17]
 ]
 const haloMesh=burning(haloSpecs)
 haloMesh.visible=false
 host.add(haloMesh)

 // Site-local kiln furnace light + foreground evening fill light + throat glow
 const kilnLight={x:kx,y:ky+1.65,z:kz-5.2,colour:0xff842c,power:28,reach:24,on:g2=>(g2?.day??1)<.78?1:0}
 const yardFillLight={x:-2.2,y:ky+3.2,z:-9.8,colour:0xffb85c,power:18,reach:22,on:g2=>(g2?.day??1)<.72?1:0}
 const throatLight={x:kx,y:ky+8.3,z:kz,colour:0xff9238,power:12,reach:16,on:g2=>(g2?.day??1)<.78?1:0}
 kit.lights.push(kilnLight,yardFillLight,throatLight)

 let flareUntil=0,steamUntil=0
 if(kit.onEvent){
  kit.onEvent(ev=>{
   const id=ev?.id||ev?.doing||''
   const now=performance.now()*.001
   if(id==='bank-kiln')flareUntil=now+18
   if(id==='slake-lime')steamUntil=now+16
  })
 }

 // 11. Live Throng Workers Company (16 midday, 8 evening, 100% real held props!)
 const company=makeLimeWorksCompany(kit)

 onKitTurn(kit,env=>{
  const wTime=env?.g?.w?.time??env?.t??0
  const now=performance.now()*.001
  const flare=max(0,min(1,(flareUntil-now)/18))
  const steamBoost=max(0,min(1,(steamUntil-now)/16))
  const night=env?.night!=null?env.night:max(0,min(1,1-(env?.day??1)*1.4))
  const ks=lavigneKilnState(wTime,flare)

  emberMat.emissiveIntensity=(2.0+ks.heat*2.4)*(1+night*.65)
  damperPivot.rotation.y=-1.02-flare*.55
  kilnLight.power=22+ks.heat*12+flare*10
  const eveGlow=night>.10?min(1,(night-.10)/.35):0
  poolMat.opacity=(.64*eveGlow)*(.82+ks.heat*.22)
  yardPoolsMesh.visible=eveGlow>.04
  haloMesh.visible=eveGlow>.05||flare>.05

  const camPos=env?.g?.cam?.position
  for(const p of smokePuffs){
   const u=(wTime*.11*ks.smokeRate+p.phase)%1
   const rise=u*(8.5+flare*4.5)
   const driftX=u*4.2+sin(wTime*.6+p.phase*8)*.55
   const driftZ=u*1.8+cos(wTime*.5+p.phase*6)*.45
   p.mesh.position.set(kx+driftX,ky+8.15+rise,kz+driftZ)
   const sc=1.35+u*(3.2+flare*1.4)
   p.mesh.scale.set(sc,sc,1)
   if(camPos)p.mesh.lookAt(camPos)
   const fade=sin(u*PI)
   p.mesh.material.opacity=fade*(.40+flare*.22)*(1-night*.22)
   const glowMix=max(0,1-u*2.1)*night
   p.mesh.material.color.setRGB(.94+glowMix*.06,.90-glowMix*.24,.86-glowMix*.50)
  }

  for(const p of steamPuffs){
   const u=(wTime*(.16+steamBoost*.14)+p.phase)%1
   const rise=u*(2.4+steamBoost*3.2)
   p.mesh.position.set(p.ox+u*.9+sin(wTime*.9+p.phase*7)*.22,sBaseY+rise,p.oz+u*.4)
   const sc=.78+u*(1.45+steamBoost*1.35)
   p.mesh.scale.set(sc,sc,1)
   if(camPos)p.mesh.lookAt(camPos)
   p.mesh.material.opacity=sin(u*PI)*(.30+steamBoost*.42)
  }

  company.update(env)
 })

 onKitClose(kit,()=>{
  company.dispose()
  host.removeFromParent()
  for(const d of disposables)d?.dispose?.()
 })
}

// ── 300 m Distant LOD Stand-In (unmistakable 7.8 m Beehive Kiln + Trestle!) ──
export function distantLavigneLimeWorks(b,s){
 if(s?.id!==LIME_ID)return
 b.round('rock',0x8d8a82,0,1.6,1.5,4.2,3.2,3.4,10)
 b.round('rock',0x86837b,0,4.6,1.5,3.4,2.8,2.2,10)
 b.round('rock',0x7e7b74,0,6.9,1.5,2.2,1.9,1.7,10)
 b.box('plain',0xd86e24,0,1.1,-2.6,1.6,1.8,.6)
 b.box('oak',0x7a644c,7.8,2.6,6.5,9.2,.6,1.6)
}

registerBuilding('lime-burners-shed',drawBurnersShed)
registerBuilding('lime-cooperage-barn',drawLimeCooperage)
registerProp('lavigne-beehive-kiln',drawLavigneBeehiveKiln)
