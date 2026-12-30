// Shared cached procedural PBR textures, materials, and sculpted geometry helpers
// for the One-Metre Test upgrades across Lake Nipissing stops (yearArt.js standard).
// All materials & base textures are cached singletons so multiple stops share GPU
// resources cleanly and stay well within the +3 draws / +0.1 ms budget.
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {weathered,rockMaterial} from '../wildRocks.js'

const {PI,sin,cos,abs,max,min,sqrt,atan2,hypot}=Math

function rng(seed){
 let s=(seed|0)||1
 return ()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296}
}

function makeCanvas(w,h,draw,{srgb=true,repeat=[1,1],wrap=T.RepeatWrapping}={}){
 if(typeof document==='undefined')return null
 const c=document.createElement('canvas')
 c.width=w;c.height=h
 draw(c.getContext('2d'),w,h)
 const tex=new T.CanvasTexture(c)
 tex.wrapS=tex.wrapT=wrap
 tex.repeat.set(repeat[0],repeat[1])
 tex.anisotropy=8
 if(srgb)tex.colorSpace=T.SRGBColorSpace
 tex.needsUpdate=true
 return tex
}

// Chain disposal cleanly on kit.close without clobbering sibling props at the same site.
export function onKitClose(kit,fn){
 if(!kit)return
 const prev=kit.close
 kit.close=()=>{prev?.();fn()}
}

// Convert geometry to non-indexed with smooth pre-computed normals, UVs, and vertex colors.
// Always compute normals WHILE INDEXED so curved shells/bells/collars keep silky specular highlights!
export function addPart(parts,geo,colorHex=0xffffff,shadeFn=null){
 if(!geo.attributes.normal)geo.computeVertexNormals()
 const g=geo.index?geo.toNonIndexed():geo.clone()
 const pos=g.attributes.position,n=pos.count
 if(!g.attributes.uv){
  const uvs=new Float32Array(n*2)
  for(let i=0;i<n;i++){uvs[i*2]=pos.getX(i);uvs[i*2+1]=pos.getY(i)}
  g.setAttribute('uv',new T.BufferAttribute(uvs,2))
 }
 const col=new T.Color(colorHex),arr=new Float32Array(n*3)
 const existing=g.attributes.color
 for(let i=0;i<n;i++){
  const f=shadeFn?shadeFn(pos.getX(i),pos.getY(i),pos.getZ(i),i):1
  const er=existing?existing.getX(i):1
  const eg=existing?existing.getY(i):1
  const eb=existing?existing.getZ(i):1
  if(Array.isArray(f)){
   arr[i*3]=col.r*er*f[0];arr[i*3+1]=col.g*eg*f[1];arr[i*3+2]=col.b*eb*f[2]
  }else{
   arr[i*3]=col.r*er*f;arr[i*3+1]=col.g*eg*f;arr[i*3+2]=col.b*eb*f
  }
 }
 g.setAttribute('color',new T.BufferAttribute(arr,3))
 parts.push(g)
 geo.dispose()
}

// Merge non-indexed colored parts WITHOUT recomputing normals (preserves smooth shading!).
export function mergeParts(parts){
 const merged=mergeGeometries(parts,false)
 for(const p of parts)p.dispose()
 return merged
}

// Orient a cylinder or square beam cleanly from 3D point a to point b with UVs running along length.
export function beamGeo(a,b,rBot,rTop=rBot,segs=8,{square=false,uvScale=1}={}){
 const va=new T.Vector3(...a),vb=new T.Vector3(...b)
 const dir=vb.clone().sub(va),len=dir.length()
 if(len<1e-5)return new T.BoxGeometry(0.01,0.01,0.01)
 const g=square
  ? new T.BoxGeometry(rBot*2,len,rTop*2)
  : new T.CylinderGeometry(rTop,rBot,len,segs,1,false)
 // Scale V along beam length so wood grain / metal texture stays crisp at any length.
 const uv=g.attributes.uv
 if(uv&&uvScale!==1){
  for(let i=0;i<uv.count;i++)uv.setY(i,uv.getY(i)*len*uvScale)
 }
 g.computeVertexNormals()
 const q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),dir.normalize())
 const mid=va.clone().add(vb).multiplyScalar(0.5)
 const mat=new T.Matrix4().compose(mid,q,new T.Vector3(1,1,1))
 g.applyMatrix4(mat)
 return g
}

// ── 1. Shared Forged / Weathered / Patinated Metal PBR Material ──
// Fine brushed/rolled/cast foundry grain with delicate vertical patina streaks and subtle
// oxidation washes (no polka-dots!), multiplied by vertexColors for iron, bronze, brass, copper.
let metalMatCache
export function sharedMetalMaterial(){
 if(metalMatCache)return metalMatCache
 const R=rng(409)
 const map=makeCanvas(512,512,(ctx,w,h)=>{
  ctx.fillStyle='#cac8c3'
  ctx.fillRect(0,0,w,h)
  // Fine horizontal lathe-turning & rolled-plate brushed grain.
  for(let y=0;y<h;y++){
   const v=Math.round(188+sin(y*0.18)*8+R()*24)
   ctx.fillStyle=`rgba(${v},${v-1},${v-3},0.38)`
   ctx.fillRect(0,y,w,1)
  }
  // Soft wide cloudy oxidation washes (radial gradients with gentle falloff, never hard dots!).
  for(let i=0;i<90;i++){
   const x=R()*w,y=R()*h,r=24+R()*68
   const dark=R()<0.52
   const g=ctx.createRadialGradient(x,y,2,x,y,r)
   g.addColorStop(0,dark?'rgba(110,106,100,0.14)':'rgba(236,232,224,0.11)')
   g.addColorStop(1,'rgba(180,178,174,0)')
   ctx.fillStyle=g
   ctx.beginPath();ctx.arc(x,y,r,0,PI*2);ctx.fill()
  }
  // Delicate vertical rainwater oxidation & verdigris/rust patina streaks.
  for(let i=0;i<160;i++){
   const x=R()*w,y=R()*h,len=28+R()*110,lw=1+R()*2.4
   const dark=R()<0.65
   ctx.fillStyle=dark?`rgba(104,102,98,${0.06+R()*0.11})`:`rgba(232,230,224,${0.05+R()*0.08})`
   ctx.fillRect(x,y,lw,len)
  }
  // Fine sand-cast micro-pitting & forge scale speckles (1-2 px).
  for(let i=0;i<2200;i++){
   const x=R()*w,y=R()*h,v=R()<0.52?92:232
   ctx.fillStyle=`rgba(${v},${v},${v},${0.08+R()*0.12})`
   ctx.fillRect(x,y,1.5,1.5)
  }
 },{srgb:true,repeat:[1.5,1.5]})

 const Rb=rng(419)
 const bumpMap=makeCanvas(512,512,(ctx,w,h)=>{
  ctx.fillStyle='#808080'
  ctx.fillRect(0,0,w,h)
  for(let y=0;y<h;y+=2){
   const v=Math.round(116+Rb()*26)
   ctx.fillStyle=`rgba(${v},${v},${v},0.42)`
   ctx.fillRect(0,y,w,2)
  }
  // Fine sand-cast micro-pits & hammered forge texture.
  for(let i=0;i<1400;i++){
   const x=Rb()*w,y=Rb()*h,r=1+Rb()*3.2,v=Math.round(92+Rb()*72)
   ctx.fillStyle=`rgba(${v},${v},${v},0.22)`
   ctx.beginPath();ctx.arc(x,y,r,0,PI*2);ctx.fill()
  }
 },{srgb:false,repeat:[1.5,1.5]})

 const Rr=rng(431)
 const roughnessMap=makeCanvas(512,512,(ctx,w,h)=>{
  // Soft satin sand-cast / forged metal roughness (prevents hard black mirror reflection bands!).
  ctx.fillStyle='#a8a8a8'
  ctx.fillRect(0,0,w,h)
  for(let i=0;i<90;i++){
   const x=Rr()*w,y=Rr()*h,r=22+Rr()*64
   const rough=Rr()<0.55
   const g=ctx.createRadialGradient(x,y,2,x,y,r)
   g.addColorStop(0,rough?'rgba(218,218,218,0.26)':'rgba(122,122,122,0.24)')
   g.addColorStop(1,'rgba(168,168,168,0)')
   ctx.fillStyle=g
   ctx.beginPath();ctx.arc(x,y,r,0,PI*2);ctx.fill()
  }
 },{srgb:false,repeat:[1.5,1.5]})

 metalMatCache=new T.MeshStandardMaterial({
  name:'Shared weathered forged metal',
  map,
  bumpMap,
  bumpScale:0.008,
  roughnessMap,
  roughness:0.88,
  metalness:0.62,
  vertexColors:true
 })
 metalMatCache.userData.shared=true
 return metalMatCache
}

// ── 2. Shared Weathered Rough Timber / Cedar / Bark / Hemp PBR Material ──
let timberMatCache
export function sharedTimberMaterial(){
 if(timberMatCache)return timberMatCache
 const R=rng(547)
 const map=makeCanvas(512,512,(ctx,w,h)=>{
  ctx.fillStyle='#cec6b8'
  ctx.fillRect(0,0,w,h)
  for(let x=0;x<w;x+=2){
   const shade=Math.round(176+sin(x*0.09)*14+cos(x*0.23)*10+(R()-0.5)*26)
   ctx.fillStyle=`rgba(${shade},${shade-4},${shade-10},0.55)`
   ctx.fillRect(x,0,2,h)
  }
  for(let i=0;i<95;i++){
   let gx=R()*w,gy=R()*h
   const dark=R()<0.65
   ctx.strokeStyle=dark?`rgba(72,62,50,${0.16+R()*0.26})`:`rgba(232,226,214,${0.12+R()*0.18})`
   ctx.lineWidth=0.8+R()*2.0
   ctx.beginPath();ctx.moveTo(gx,gy)
   for(let s=0;s<6;s++){gx+=(R()-0.5)*6;gy+=24+R()*42;ctx.lineTo(gx,gy)}
   ctx.stroke()
  }
  for(let k=0;k<8;k++){
   const kx=R()*w,ky=R()*h,kr=5+R()*11
   const g=ctx.createRadialGradient(kx,ky,1,kx,ky,kr*1.6)
   g.addColorStop(0,'rgba(56,44,34,0.52)')
   g.addColorStop(0.55,'rgba(98,84,68,0.28)')
   g.addColorStop(1,'rgba(160,148,132,0)')
   ctx.fillStyle=g
   ctx.beginPath();ctx.ellipse(kx,ky,kr*0.75,kr*1.6,0,0,PI*2);ctx.fill()
  }
  for(let px=0;px<w;px+=128){
   ctx.fillStyle='rgba(44,36,28,0.34)'
   ctx.fillRect(px,0,2,h)
   ctx.fillStyle='rgba(238,232,220,0.16)'
   ctx.fillRect(px+2,0,1.5,h)
  }
 },{srgb:true,repeat:[1,1]})

 const Rb=rng(563)
 const bumpMap=makeCanvas(512,512,(ctx,w,h)=>{
  ctx.fillStyle='#808080'
  ctx.fillRect(0,0,w,h)
  for(let x=0;x<w;x+=2){
   const v=Math.round(92+sin(x*0.11)*22+Rb()*44)
   ctx.fillStyle=`rgb(${v},${v},${v})`
   ctx.fillRect(x,0,2,h)
  }
  for(let i=0;i<70;i++){
   const x=Rb()*w,y=Rb()*h,len=30+Rb()*120
   ctx.fillStyle=`rgba(36,36,36,${0.32+Rb()*0.38})`
   ctx.fillRect(x,y,1.5+Rb()*1.5,len)
  }
  for(let px=0;px<w;px+=128){
   ctx.fillStyle='rgba(22,22,22,0.72)'
   ctx.fillRect(px,0,3,h)
  }
 },{srgb:false,repeat:[1,1]})

 timberMatCache=new T.MeshStandardMaterial({
  name:'Shared weathered rough timber',
  map,
  bumpMap,
  bumpScale:0.018,
  roughness:0.86,
  metalness:0.02,
  vertexColors:true
 })
 timberMatCache.userData.shared=true
 return timberMatCache
}

// ── 3. Shared Oiled Harness Leather PBR Material (for ox collar & straps) ──
let leatherMatCache
export function sharedLeatherMaterial(){
 if(leatherMatCache)return leatherMatCache
 const R=rng(613)
 const map=makeCanvas(512,512,(ctx,w,h)=>{
  ctx.fillStyle='#bda894'
  ctx.fillRect(0,0,w,h)
  // Soft gradual oil-patina sheen washes (never hard oval spots!).
  for(let i=0;i<70;i++){
   const x=R()*w,y=R()*h,r=28+R()*72
   const dark=R()<0.52
   const g=ctx.createRadialGradient(x,y,2,x,y,r)
   g.addColorStop(0,dark?'rgba(76,50,32,0.14)':'rgba(232,204,170,0.12)')
   g.addColorStop(1,'rgba(180,160,140,0)')
   ctx.fillStyle=g
   ctx.beginPath();ctx.arc(x,y,r,0,PI*2);ctx.fill()
  }
  // Fine leather flex-creases & pebble pores.
  for(let i=0;i<240;i++){
   let x=R()*w,y=R()*h
   ctx.strokeStyle=`rgba(58,36,22,${0.10+R()*0.16})`
   ctx.lineWidth=0.7+R()*1.0
   ctx.beginPath();ctx.moveTo(x,y)
   for(let s=0;s<4;s++){x+=(R()-0.5)*24;y+=(R()-0.5)*14;ctx.lineTo(x,y)}
   ctx.stroke()
  }
  for(let i=0;i<1800;i++){
   const x=R()*w,y=R()*h,v=R()<0.5?112:222
   ctx.fillStyle=`rgba(${v},${v-12},${v-22},0.10)`
   ctx.fillRect(x,y,1.5,1.5)
  }
  // Crisp saddle-stitched seam band along the leather collar edge.
  ctx.fillStyle='rgba(46,28,16,0.46)'
  ctx.fillRect(0,h*0.492,w,4)
  for(let x=4;x<w;x+=14){
   ctx.fillStyle='rgba(236,220,188,0.78)'
   ctx.fillRect(x,h*0.466,7,2.5)
   ctx.fillRect(x,h*0.524,7,2.5)
  }
 },{srgb:true,repeat:[3,1]})

 const Rb=rng(617)
 const bumpMap=makeCanvas(512,512,(ctx,w,h)=>{
  ctx.fillStyle='#808080'
  ctx.fillRect(0,0,w,h)
  for(let i=0;i<1500;i++){
   const x=Rb()*w,y=Rb()*h,r=1.0+Rb()*2.6,v=Math.round(98+Rb()*62)
   ctx.fillStyle=`rgba(${v},${v},${v},0.32)`
   ctx.beginPath();ctx.arc(x,y,r,0,PI*2);ctx.fill()
  }
  ctx.fillStyle='#242424'
  ctx.fillRect(0,h*0.492,w,5)
  for(let x=4;x<w;x+=14){
   ctx.fillStyle='#dadada'
   ctx.fillRect(x,h*0.466,7,3)
   ctx.fillRect(x,h*0.524,7,3)
  }
 },{srgb:false,repeat:[3,1]})

 leatherMatCache=new T.MeshStandardMaterial({
  name:'Shared oiled harness leather',
  map,
  bumpMap,
  bumpScale:0.012,
  roughness:0.54,
  metalness:0.05,
  vertexColors:true
 })
 leatherMatCache.userData.shared=true
 return leatherMatCache
}

// ── 4. Shared Sawn Stump Concentric Heartwood Growth-Ring Material ──
let stumpTopMatCache
export function sharedCutStumpMaterial(){
 if(stumpTopMatCache)return stumpTopMatCache
 const R=rng(641)
 const map=makeCanvas(512,512,(ctx,w,h)=>{
  const cx=w/2,cy=h/2,rad=w*0.48
  const bg=ctx.createRadialGradient(cx,cy,rad*0.04,cx,cy,rad)
  bg.addColorStop(0.00,'#9d6b3b')
  bg.addColorStop(0.32,'#b78249')
  bg.addColorStop(0.68,'#cfa064')
  bg.addColorStop(0.86,'#d8b47c')
  bg.addColorStop(0.94,'#6d4a2d')
  bg.addColorStop(1.00,'#3b281c')
  ctx.fillStyle=bg
  ctx.fillRect(0,0,w,h)

  for(let r=8;r<rad*0.92;r+=6.4){
   ctx.strokeStyle=`rgba(72,44,22,${0.22+R()*0.26})`
   ctx.lineWidth=1.1+R()*1.8
   ctx.beginPath()
   for(let j=0;j<=72;j++){
    const a=j*PI*2/72
    const wob=1+0.032*sin(a*3+r*0.04)+0.018*cos(a*5-r*0.03)
    const px=cx+cos(a)*r*wob,py=cy+sin(a)*r*wob
    if(j===0)ctx.moveTo(px,py);else ctx.lineTo(px,py)
   }
   ctx.stroke()
  }
  for(let c=0;c<7;c++){
   const a=c*(PI*2/7)+R()*0.55
   const len=rad*(0.28+R()*0.56)
   ctx.strokeStyle='rgba(34,20,10,0.68)'
   ctx.lineWidth=1.4+R()*2.2
   ctx.beginPath()
   ctx.moveTo(cx+cos(a)*6,cy+sin(a)*6)
   ctx.quadraticCurveTo(cx+cos(a+0.06)*len*0.5,cy+sin(a+0.06)*len*0.5,cx+cos(a)*len,cy+sin(a)*len)
   ctx.stroke()
  }
  for(let i=0;i<110;i++){
   const y=R()*h
   ctx.strokeStyle=R()<0.5?'rgba(244,224,184,0.12)':'rgba(56,36,18,0.14)'
   ctx.lineWidth=0.8+R()*1.2
   ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(w,y+(R()-0.5)*14);ctx.stroke()
  }
 },{srgb:true,wrap:T.ClampToEdgeWrapping})

 const Rb=rng(647)
 const bumpMap=makeCanvas(512,512,(ctx,w,h)=>{
  const cx=w/2,cy=h/2,rad=w*0.48
  ctx.fillStyle='#808080'
  ctx.fillRect(0,0,w,h)
  for(let r=8;r<rad*0.92;r+=6.4){
   ctx.strokeStyle='rgba(104,104,104,0.45)'
   ctx.lineWidth=1.6
   ctx.beginPath();ctx.arc(cx,cy,r,0,PI*2);ctx.stroke()
  }
  for(let i=0;i<90;i++){
   const y=Rb()*h
   ctx.strokeStyle='rgba(55,55,55,0.28)'
   ctx.lineWidth=1
   ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(w,y+(Rb()-0.5)*10);ctx.stroke()
  }
 },{srgb:false,wrap:T.ClampToEdgeWrapping})

 stumpTopMatCache=new T.MeshStandardMaterial({
  name:'Shared sawn stump heartwood',
  map,
  bumpMap,
  bumpScale:0.012,
  roughness:0.84,
  metalness:0.02
 })
 stumpTopMatCache.userData.shared=true
 return stumpTopMatCache
}

// ── 5. Shared Helical Painted Barber Pole PBR Material ──
let barberPoleMatCache
export function sharedBarberPoleMaterial(){
 if(barberPoleMatCache)return barberPoleMatCache
 const R=rng(673)
 const map=makeCanvas(512,512,(ctx,w,h)=>{
  ctx.fillStyle='#e8dfc9'
  ctx.fillRect(0,0,w,h)
  const bands=[
   {off:0.00,w:0.17,col:'#9c2c22'},
   {off:0.50,w:0.17,col:'#254a6e'}
  ]
  for(const b of bands){
   ctx.fillStyle=b.col
   for(let k=-2;k<=2;k++){
    const x0=(b.off+k)*w
    const bw=b.w*w
    ctx.beginPath()
    ctx.moveTo(x0,0);ctx.lineTo(x0+bw,0);ctx.lineTo(x0+bw+w,h);ctx.lineTo(x0+w,h)
    ctx.closePath();ctx.fill()
    ctx.strokeStyle='rgba(42,30,22,0.34)'
    ctx.lineWidth=2.5
    ctx.beginPath()
    ctx.moveTo(x0,0);ctx.lineTo(x0+w,h)
    ctx.moveTo(x0+bw,0);ctx.lineTo(x0+bw+w,h)
    ctx.stroke()
   }
  }
  for(let y=0;y<h;y+=3){
   ctx.fillStyle=R()<0.5?'rgba(62,48,34,0.06)':'rgba(255,248,232,0.05)'
   ctx.fillRect(0,y,w,1.5)
  }
  for(let i=0;i<180;i++){
   const x=R()*w,y=R()*h,rx=2+R()*7,ry=1+R()*4
   ctx.fillStyle=R()<0.6?'rgba(116,92,68,0.14)':'rgba(232,222,200,0.16)'
   ctx.beginPath();ctx.ellipse(x,y,rx,ry,R()*PI,0,PI*2);ctx.fill()
  }
 },{srgb:true,repeat:[1,3.5]})

 const bumpMap=makeCanvas(256,256,(ctx,w,h)=>{
  ctx.fillStyle='#808080'
  ctx.fillRect(0,0,w,h)
  for(let y=0;y<h;y+=2){
   const v=Math.round(118+sin(y*0.6)*10)
   ctx.fillStyle=`rgb(${v},${v},${v})`
   ctx.fillRect(0,y,w,2)
  }
 },{srgb:false,repeat:[1,3.5]})

 barberPoleMatCache=new T.MeshStandardMaterial({
  name:'Shared painted barber pole',
  map,
  bumpMap,
  bumpScale:0.005,
  roughness:0.44,
  metalness:0.06
 })
 barberPoleMatCache.userData.shared=true
 return barberPoleMatCache
}

// ── 6. Shared 1880s Steam Boiler Pressure Gauge Enamel Dial Material ──
let steamGaugeMatCache
export function sharedSteamGaugeMaterial(){
 if(steamGaugeMatCache)return steamGaugeMatCache
 const map=makeCanvas(512,512,(ctx,w,h)=>{
  const cx=w/2,cy=h/2,R=w*0.47
  const bg=ctx.createRadialGradient(cx,cy,R*0.14,cx,cy,R)
  bg.addColorStop(0.00,'#f2e9d2')
  bg.addColorStop(0.76,'#dfd2b2')
  bg.addColorStop(0.92,'#b8a57d')
  bg.addColorStop(1.00,'#6e5c3e')
  ctx.fillStyle=bg
  ctx.beginPath();ctx.arc(cx,cy,R,0,PI*2);ctx.fill()

  ctx.strokeStyle='rgba(72,56,36,0.22)'
  ctx.lineWidth=1.5
  ctx.beginPath();ctx.moveTo(cx+R*0.15,cy-R*0.82);ctx.lineTo(cx+R*0.26,cy-R*0.46);ctx.lineTo(cx+R*0.18,cy-R*0.22);ctx.stroke()

  const startA=PI*0.75,spanA=PI*1.5
  ctx.strokeStyle='#9d2b1f'
  ctx.lineWidth=14
  ctx.beginPath()
  ctx.arc(cx,cy,R*0.78,startA+spanA*0.75,startA+spanA)
  ctx.stroke()

  ctx.strokeStyle='#241e17'
  ctx.lineWidth=4
  ctx.beginPath();ctx.arc(cx,cy,R*0.85,startA,startA+spanA);ctx.stroke()
  ctx.lineWidth=2
  ctx.beginPath();ctx.arc(cx,cy,R*0.71,startA,startA+spanA);ctx.stroke()

  for(let i=0;i<=24;i++){
   const psi=i*5
   const a=startA+(psi/120)*spanA
   const major=psi%20===0
   const mid=psi%10===0&&!major
   const rOut=R*0.85
   const rIn=major?R*0.64:mid?R*0.71:R*0.76
   ctx.strokeStyle=psi>=90?'#8d2219':'#1e1913'
   ctx.lineWidth=major?6:mid?3.5:2
   ctx.beginPath()
   ctx.moveTo(cx+cos(a)*rIn,cy+sin(a)*rIn)
   ctx.lineTo(cx+cos(a)*rOut,cy+sin(a)*rOut)
   ctx.stroke()
   if(major){
    const nr=R*0.50
    ctx.fillStyle=psi>=90?'#822018':'#1d1812'
    ctx.font='bold 34px Georgia, serif'
    ctx.textAlign='center'
    ctx.textBaseline='middle'
    ctx.fillText(String(psi),cx+cos(a)*nr,cy+sin(a)*nr+2)
   }
  }
  ctx.fillStyle='#3c3123'
  ctx.font='bold 24px Georgia, serif'
  ctx.textAlign='center'
  ctx.fillText('STEAM',cx,cy-R*0.20)
  ctx.font='bold 20px Georgia, serif'
  ctx.fillText('LBS / SQ. IN.',cx,cy+R*0.42)
  ctx.font='italic 16px Georgia, serif'
  ctx.fillText('NIPISSING IRON WKS',cx,cy+R*0.56)

  const sheen=ctx.createLinearGradient(cx-R*0.7,cy-R*0.7,cx+R*0.3,cy+R*0.2)
  sheen.addColorStop(0,'rgba(255,252,242,0.22)')
  sheen.addColorStop(0.45,'rgba(255,252,242,0.06)')
  sheen.addColorStop(0.55,'rgba(255,252,242,0)')
  ctx.fillStyle=sheen
  ctx.beginPath();ctx.arc(cx,cy,R*0.92,0,PI*2);ctx.fill()
 },{srgb:true,wrap:T.ClampToEdgeWrapping})

 steamGaugeMatCache=new T.MeshStandardMaterial({
  name:'Shared steam gauge enamel dial',
  map,
  roughness:0.24,
  metalness:0.08
 })
 steamGaugeMatCache.userData.shared=true
 return steamGaugeMatCache
}

// ── 7. Shared Antique Silvered-Glass Barber Mirror Material ──
// Clean mercury-silvered glass reflection gradient with delicate misty patina along the
// perimeter edges & tiny authentic silver-backing micro-specks (no polka-dots!).
let mirrorMatCache
export function sharedMirrorMaterial(){
 if(mirrorMatCache)return mirrorMatCache
 const R=rng(701)
 const map=makeCanvas(256,256,(ctx,w,h)=>{
  const g=ctx.createLinearGradient(0,0,w*0.75,h)
  g.addColorStop(0.00,'#dce5eb')
  g.addColorStop(0.28,'#c4d2d9')
  g.addColorStop(0.52,'#e4ecef')
  g.addColorStop(0.76,'#a3b2b7')
  g.addColorStop(1.00,'#889698')
  ctx.fillStyle=g
  ctx.fillRect(0,0,w,h)
  // Soft diagonal window-light glint across the glass.
  ctx.fillStyle='rgba(252,254,255,0.24)'
  ctx.beginPath()
  ctx.moveTo(w*0.14,0);ctx.lineTo(w*0.36,0);ctx.lineTo(0,h*0.42);ctx.lineTo(0,h*0.18)
  ctx.closePath();ctx.fill()
  ctx.fillStyle='rgba(252,254,255,0.12)'
  ctx.beginPath()
  ctx.moveTo(w*0.44,0);ctx.lineTo(w*0.52,0);ctx.lineTo(0,h*0.64);ctx.lineTo(0,h*0.54)
  ctx.closePath();ctx.fill()
  // Soft misty silver-backing edge patina hugging the perimeter frame.
  const vig=ctx.createRadialGradient(w*0.5,h*0.5,w*0.32,w*0.5,h*0.5,w*0.68)
  vig.addColorStop(0,'rgba(72,62,48,0)')
  vig.addColorStop(0.72,'rgba(78,68,54,0.10)')
  vig.addColorStop(1,'rgba(56,48,38,0.44)')
  ctx.fillStyle=vig
  ctx.fillRect(0,0,w,h)
  // Fine antique silvering micro-specks strictly near the outer 12% border.
  for(let i=0;i<280;i++){
   let x=R()*w,y=R()*h
   if(R()<0.5)x=R()<0.5?R()*w*0.11:w*(0.89+R()*0.11)
   else y=R()<0.5?R()*h*0.11:h*(0.89+R()*0.11)
   const r=0.8+R()*1.8
   ctx.fillStyle=`rgba(64,54,42,${0.18+R()*0.28})`
   ctx.beginPath();ctx.arc(x,y,r,0,PI*2);ctx.fill()
  }
  ctx.strokeStyle='rgba(44,38,32,0.48)'
  ctx.lineWidth=8
  ctx.strokeRect(4,4,w-8,h-8)
 },{srgb:true,wrap:T.ClampToEdgeWrapping})

 mirrorMatCache=new T.MeshStandardMaterial({
  name:'Shared tarnished barber mirror',
  map,
  roughness:0.12,
  metalness:0.90
 })
 mirrorMatCache.userData.shared=true
 return mirrorMatCache
}

// ── 8. Shared Lake Nipissing Granite Boulders InstancedMesh Helper ──
let rockMatCache
const rockGeoCache=new Map()
export function getGraniteGeo(seed=411,detail=3){
 let geo=rockGeoCache.get(seed*10+detail)
 if(!geo){
  geo=weathered(seed,false,detail)
  geo.userData.shared=true
  rockGeoCache.set(seed*10+detail,geo)
 }
 return geo
}
export function makeGraniteInstanced(instances,{seed=411,detail=3,castShadow=false,name='Stop granite'}={}){
 if(!rockMatCache){
  rockMatCache=rockMaterial()
  rockMatCache.userData.shared=true
 }
 let geo=rockGeoCache.get(seed*10+detail)
 if(!geo){
  geo=weathered(seed,false,detail)
  geo.userData.shared=true
  rockGeoCache.set(seed*10+detail,geo)
 }
 const mesh=new T.InstancedMesh(geo,rockMatCache,instances.length)
 mesh.name=name
 mesh.castShadow=castShadow
 mesh.receiveShadow=true
 const mat=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler()
 const p=new T.Vector3(),s=new T.Vector3()
 for(let i=0;i<instances.length;i++){
  const o=instances[i]
  p.set(o.x,o.y,o.z)
  e.set(o.rx||0,o.ry||0,o.rz||0)
  q.setFromEuler(e)
  s.set(o.sx??o.s??1,o.sy??o.s??1,o.sz??o.s??1)
  mat.compose(p,q,s)
  mesh.setMatrixAt(i,mat)
 }
 mesh.instanceMatrix.needsUpdate=true
 return mesh
}

// ── 9. Sculpted Hollow Cast-Bronze / Dull-Brass Bell Geometry Helper ──
// Smooth LatheGeometry with authentic flared sound-bow profile, hollow underside, cast-in
// molding rings, seamless wrapping UVs (zero front seam!), and optional authentic recessed
// jagged casting crack carved directly into the bronze wall (zero protruding Lego blocks!).
export function addCastBellParts(parts,{
 scale=1,
 yTop=0,
 bodyHex=0x527a6c,
 rimHex=0xb6954f,
 innerHex=0x2c3832,
 crack=false
}={}){
 const pts=[
  new T.Vector2(0.002, 0.00),
  new T.Vector2(0.24, -0.02),
  new T.Vector2(0.32, -0.10),
  new T.Vector2(0.37, -0.24),
  new T.Vector2(0.41, -0.46),
  new T.Vector2(0.46, -0.72),
  new T.Vector2(0.54, -0.94),
  new T.Vector2(0.66, -1.12),
  new T.Vector2(0.76, -1.24),
  new T.Vector2(0.79, -1.30),
  new T.Vector2(0.75, -1.34),
  new T.Vector2(0.67, -1.28),
  new T.Vector2(0.54, -1.04),
  new T.Vector2(0.39, -0.64),
  new T.Vector2(0.27, -0.22),
  new T.Vector2(0.002,-0.16)
 ].map(v=>new T.Vector2(v.x*scale,yTop+v.y*scale))

 // Use 64 radial segments when cracked so the jagged recessed V-fissure resolves razor-sharp!
 const segs=crack?64:32
 // Rotate start angle by PI/2 so LatheGeometry's seam sits on the side (+X), never dead-center (+Z)!
 const g=new T.LatheGeometry(pts,segs,PI*0.5,PI*2)
 const pos=g.attributes.position,uv=g.attributes.uv
 const col=new Float32Array(pos.count*3)
 const cBody=new T.Color(bodyHex),cRim=new T.Color(rimHex),cInner=new T.Color(innerHex),cCrack=new T.Color(0x28211a)
 const tmp=new T.Color()

 for(let i=0;i<pos.count;i++){
  let x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i)
  const r=hypot(x,z),a=atan2(z,x)
  const ny=(yTop-y)/(1.34*scale)
  const expectedOutR=(0.26+0.54*ny*ny)*scale
  const isInner=ny>0.12&&ny<0.96&&r<expectedOutR*0.86
  if(isInner){
   tmp.copy(cInner)
  }else if(ny>0.84){
   const u=min(1,(ny-0.84)/0.12)
   tmp.copy(cBody).lerp(cRim,0.45+0.55*u)
  }else{
   const patina=0.5+0.5*sin(a*5+ny*4.2)*cos(a*3-ny*2.1)
   tmp.copy(cBody).lerp(cRim,0.22+0.22*(1-patina))
  }

  // Fine hairline casting crack offset naturally off-center (no wide mirror-trough pinching normals!).
  if(crack&&!isInner&&ny>0.46){
   for(const sideA of [PI/2+0.34,-PI/2+0.28]){
    const t=max(0,(ny-0.46)/0.54)
    const zig=0.075*sin(t*11.5)+0.030*cos(t*21.0)-0.04*(1-t)
    const da=atan2(sin(a-(sideA+zig)),cos(a-(sideA+zig)))
    const halfW=0.020+0.022*t
    const d=abs(da)
    if(d<halfW){
     const depth=1-d/halfW
     // Tiny subtle notch without kinking curved bell normals into dark reflection bands.
     const pull=1-0.012*depth*scale/max(0.22,r)
     x*=pull;z*=pull
     tmp.lerp(cCrack,0.78*min(1,depth*1.25))
    }else if(d<halfW*1.8){
     tmp.lerp(cRim,0.18) // faint bright bronze wear lip along the crack edge
    }
   }
  }

  pos.setXYZ(i,x,y,z)
  // Keep LatheGeometry's built-in continuous UV.x (0..1 -> scaled by 2) for 100% seamless wrap!
  uv.setXY(i,uv.getX(i)*2.0,ny*1.6)
  col[i*3]=tmp.r;col[i*3+1]=tmp.g;col[i*3+2]=tmp.b
 }
 g.setAttribute('color',new T.BufferAttribute(col,3))
 g.computeVertexNormals()
 addPart(parts,g,0xffffff)

 for(const [ny,rr,tr] of [[0.24,0.388,0.016],[0.29,0.402,0.012],[0.71,0.556,0.018],[0.75,0.588,0.014]]){
  const ring=new T.TorusGeometry(rr*scale,tr*scale,8,32)
  ring.rotateX(PI/2)
  ring.translate(0,yTop-ny*1.34*scale,0)
  addPart(parts,ring,rimHex)
 }
}

// ── 10. Shared Weathered Painted Clapboard & Timber Material ──
// Aged whitewash / painted timber planks with horizontal clapboard overlap shadow lines,
// subtle woodgrain showing through thin paint, and gentle weather-peel patina.
let paintedWoodMatCache
export function sharedPaintedWoodMaterial(){
 if(paintedWoodMatCache)return paintedWoodMatCache
 const R=rng(809)
 const map=makeCanvas(512,512,(ctx,w,h)=>{
  ctx.fillStyle='#e5e0d4'
  ctx.fillRect(0,0,w,h)
  const step=h/8
  for(let row=0;row<8;row++){
   const y0=row*step
   const tone=Math.round(218+(R()-0.5)*14)
   const g=ctx.createLinearGradient(0,y0,0,y0+step)
   g.addColorStop(0.00,`rgb(${tone+6},${tone+4},${tone})`)
   g.addColorStop(0.84,`rgb(${tone-6},${tone-8},${tone-11})`)
   g.addColorStop(0.95,`rgb(${tone-36},${tone-38},${tone-42})`)
   g.addColorStop(1.00,`rgb(${tone-64},${tone-66},${tone-68})`)
   ctx.fillStyle=g
   ctx.fillRect(0,y0,w,step)
   for(let dy=2;dy<step-4;dy+=2){
    const v=Math.round(194+R()*34)
    ctx.fillStyle=`rgba(${v},${v-3},${v-8},0.22)`
    ctx.fillRect(0,y0+dy,w,1.5)
   }
   for(let i=0;i<18;i++){
    const fx=R()*w,fy=y0+step*(0.65+R()*0.30),fw=4+R()*16,fh=1.5+R()*3.5
    ctx.fillStyle=`rgba(136,118,96,${0.14+R()*0.20})`
    ctx.fillRect(fx,fy,fw,fh)
   }
  }
  for(let i=0;i<60;i++){
   const x=R()*w,y=R()*h,len=28+R()*95
   ctx.fillStyle=`rgba(116,110,98,${0.05+R()*0.08})`
   ctx.fillRect(x,y,1.5+R()*2,len)
  }
 },{srgb:true,repeat:[1,1]})

 const Rb=rng(811)
 const bumpMap=makeCanvas(512,512,(ctx,w,h)=>{
  ctx.fillStyle='#808080'
  ctx.fillRect(0,0,w,h)
  const step=h/8
  for(let row=0;row<8;row++){
   const y0=row*step
   for(let dy=0;dy<step;dy+=2){
    const v=Math.round(112+Rb()*30)
    ctx.fillStyle=`rgb(${v},${v},${v})`
    ctx.fillRect(0,y0+dy,w,2)
   }
   ctx.fillStyle='#242424'
   ctx.fillRect(0,y0+step-4,w,4)
   ctx.fillStyle='#bdbdbd'
   ctx.fillRect(0,y0,w,2)
  }
 },{srgb:false,repeat:[1,1]})

 paintedWoodMatCache=new T.MeshStandardMaterial({
  name:'Shared weathered painted wood',
  map,
  bumpMap,
  bumpScale:0.015,
  roughness:0.80,
  metalness:0.02,
  vertexColors:true
 })
 paintedWoodMatCache.userData.shared=true
 return paintedWoodMatCache
}

// ── 11. Shared Fire-Kilned Masonry Brick & Lime Mortar Material ──
let brickMatCache
export function sharedBrickMaterial(){
 if(brickMatCache)return brickMatCache
 const R=rng(853)
 const map=makeCanvas(512,512,(ctx,w,h)=>{
  ctx.fillStyle='#9f9584'
  ctx.fillRect(0,0,w,h)
  const rows=12,cols=6,bh=h/rows,bw=w/cols,mort=4
  const tones=['#8c3f2a','#7c3624','#9b4a30','#6e3223','#85402b','#633022']
  for(let r=0;r<rows;r++){
   const off=(r%2)*(bw*0.5)
   for(let c=-1;c<=cols;c++){
    const x=c*bw+off+mort*0.5,y=r*bh+mort*0.5
    ctx.fillStyle=tones[Math.floor(R()*tones.length)]
    ctx.fillRect(x,y,bw-mort,bh-mort)
    for(let k=0;k<8;k++){
     const sx=x+R()*(bw-mort),sy=y+R()*(bh-mort),sr=3+R()*11
     ctx.fillStyle=R()<0.55?'rgba(32,20,14,0.18)':'rgba(196,128,88,0.14)'
     ctx.beginPath();ctx.arc(sx,sy,sr,0,PI*2);ctx.fill()
    }
    ctx.strokeStyle='rgba(44,24,16,0.28)'
    ctx.lineWidth=1.5
    ctx.strokeRect(x+1,y+1,bw-mort-2,bh-mort-2)
   }
  }
 },{srgb:true,repeat:[1.6,1.2]})

 const bumpMap=makeCanvas(512,512,(ctx,w,h)=>{
  ctx.fillStyle='#363636'
  ctx.fillRect(0,0,w,h)
  const rows=12,cols=6,bh=h/rows,bw=w/cols,mort=5
  for(let r=0;r<rows;r++){
   const off=(r%2)*(bw*0.5)
   for(let c=-1;c<=cols;c++){
    const x=c*bw+off+mort*0.5,y=r*bh+mort*0.5
    ctx.fillStyle='#b8b8b8'
    ctx.fillRect(x,y,bw-mort,bh-mort)
   }
  }
 },{srgb:false,repeat:[1.6,1.2]})

 brickMatCache=new T.MeshStandardMaterial({
  name:'Shared fire-kilned masonry brick',
  map,
  bumpMap,
  bumpScale:0.020,
  roughness:0.90,
  metalness:0.02,
  vertexColors:true
 })
 brickMatCache.userData.shared=true
 return brickMatCache
}

// ── 12. Shared Orchard Apple Skin Material & Dimpled Apple Helper ──
let appleMatCache
export function sharedAppleMaterial(){
 if(appleMatCache)return appleMatCache
 const R=rng(877)
 const map=makeCanvas(256,256,(ctx,w,h)=>{
  ctx.fillStyle='#dcd4c4'
  ctx.fillRect(0,0,w,h)
  for(let x=0;x<w;x+=3){
   const v=Math.round(196+sin(x*0.22)*18+R()*22)
   ctx.fillStyle=`rgba(${v},${v-6},${v-12},0.35)`
   ctx.fillRect(x,0,3,h)
  }
  for(let i=0;i<320;i++){
   const x=R()*w,y=R()*h
   ctx.fillStyle=R()<0.7?'rgba(248,238,208,0.42)':'rgba(94,68,38,0.22)'
   ctx.fillRect(x,y,1.5,1.5)
  }
 },{srgb:true,repeat:[1,1]})
 appleMatCache=new T.MeshStandardMaterial({
  name:'Shared orchard apples',
  map,
  roughness:0.34,
  metalness:0.02,
  vertexColors:true
 })
 appleMatCache.userData.shared=true
 return appleMatCache
}

export function addApplePart(parts,x,y,z,r,hex,tilt=0,yaw=0){
 const pts=[
  new T.Vector2(0.002,-0.78),
  new T.Vector2(0.42, -0.84),
  new T.Vector2(0.84, -0.56),
  new T.Vector2(1.00, -0.08),
  new T.Vector2(0.94,  0.48),
  new T.Vector2(0.60,  0.84),
  new T.Vector2(0.20,  0.82),
  new T.Vector2(0.002, 0.58)
 ].map(v=>new T.Vector2(v.x*r,v.y*r))
 const g=new T.LatheGeometry(pts,10)
 g.rotateZ(tilt)
 g.rotateY(yaw)
 g.translate(x,y,z)
 addPart(parts,g,hex,(_,py)=>0.80+0.26*max(0,min(1,(py-(y-r))/(2*r))))
 const st=new T.CylinderGeometry(r*0.07,r*0.09,r*0.46,5)
 st.rotateZ(tilt+0.18)
 st.rotateY(yaw)
 st.translate(x,y+r*0.86,z)
 addPart(parts,st,0x422b18)
}

// ── 13. Shared Boiling Amber Maple Syrup & Froth Material ──
let syrupMatCache
export function sharedSyrupMaterial(){
 if(syrupMatCache)return syrupMatCache
 const R=rng(907)
 const map=makeCanvas(512,512,(ctx,w,h)=>{
  const bg=ctx.createLinearGradient(0,0,w,0)
  bg.addColorStop(0.00,'#9d4b12')
  bg.addColorStop(0.45,'#b86019')
  bg.addColorStop(0.82,'#964610')
  bg.addColorStop(1.00,'#7c350a')
  ctx.fillStyle=bg
  ctx.fillRect(0,0,w,h)
  for(let i=0;i<110;i++){
   const x=R()*w,y=R()*h,r=14+R()*48
   const g=ctx.createRadialGradient(x,y,2,x,y,r)
   g.addColorStop(0,R()<0.55?'rgba(232,164,72,0.34)':'rgba(92,36,6,0.28)')
   g.addColorStop(1,'rgba(160,82,20,0)')
   ctx.fillStyle=g
   ctx.beginPath();ctx.arc(x,y,r,0,PI*2);ctx.fill()
  }
  for(let i=0;i<260;i++){
   const x=R()*w,y=R()*h,r=2+R()*9
   const g=ctx.createRadialGradient(x,y,0.5,x,y,r)
   g.addColorStop(0,'rgba(248,224,168,0.68)')
   g.addColorStop(0.6,'rgba(226,170,92,0.32)')
   g.addColorStop(1,'rgba(180,96,24,0)')
   ctx.fillStyle=g
   ctx.beginPath();ctx.arc(x,y,r,0,PI*2);ctx.fill()
  }
 },{srgb:true,repeat:[1.2,1.0]})

 const Rb=rng(911)
 const bumpMap=makeCanvas(256,256,(ctx,w,h)=>{
  ctx.fillStyle='#808080'
  ctx.fillRect(0,0,w,h)
  for(let i=0;i<260;i++){
   const x=Rb()*w,y=Rb()*h,r=3+Rb()*12
   const g=ctx.createRadialGradient(x,y,0,x,y,r)
   g.addColorStop(0,'rgba(210,210,210,0.45)')
   g.addColorStop(1,'rgba(128,128,128,0)')
   ctx.fillStyle=g
   ctx.beginPath();ctx.arc(x,y,r,0,PI*2);ctx.fill()
  }
 },{srgb:false,repeat:[1.2,1.0]})

 syrupMatCache=new T.MeshStandardMaterial({
  name:'Shared boiling amber maple syrup',
  map,
  bumpMap,
  bumpScale:0.008,
  roughness:0.16,
  metalness:0.08,
  vertexColors:true
 })
 syrupMatCache.userData.shared=true
 return syrupMatCache
}


// ── 14. Shared Gilt-Edged Psalm Parchment Material (stop-choir-beaver) ──
let psalmMatCache
export function sharedPsalmSheetMaterial(){
 if(psalmMatCache)return psalmMatCache
 const R=rng(941)
 const map=makeCanvas(512,512,(ctx,w,h)=>{
  // Aged cream rag-parchment with slight water-damp staining at bottom right.
  const bg=ctx.createLinearGradient(0,0,w,h)
  bg.addColorStop(0,'#eee3c8')
  bg.addColorStop(0.65,'#e5d6b4')
  bg.addColorStop(1,'#cbb88e')
  ctx.fillStyle=bg
  ctx.fillRect(0,0,w,h)
  // Soft paper fiber grain & damp tide blotches.
  for(let i=0;i<180;i++){
   const x=R()*w,y=R()*h,r=10+R()*38
   const g=ctx.createRadialGradient(x,y,1,x,y,r)
   g.addColorStop(0,R()<0.5?'rgba(155,132,92,0.12)':'rgba(255,248,230,0.12)')
   g.addColorStop(1,'rgba(200,180,140,0)')
   ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,r,0,PI*2);ctx.fill()
  }
  // Damp creek water stain sweeping into lower-right corner.
  const stain=ctx.createRadialGradient(w*0.86,h*0.86,10,w*0.82,h*0.82,210)
  stain.addColorStop(0,'rgba(116,92,62,0.42)')
  stain.addColorStop(0.75,'rgba(132,106,72,0.18)')
  stain.addColorStop(1,'rgba(132,106,72,0)')
  ctx.fillStyle=stain;ctx.fillRect(0,0,w,h)
  // Gold-leaf gilt outer border + fine inner crimson rule.
  ctx.strokeStyle='#c99b38';ctx.lineWidth=18
  ctx.strokeRect(14,14,w-28,h-28)
  ctx.strokeStyle='#8e2d24';ctx.lineWidth=3
  ctx.strokeRect(32,32,w-64,h-64)
  // Latin rubric header.
  ctx.fillStyle='#8c261d'
  ctx.font='bold 24px Georgia, serif'
  ctx.textAlign='center'
  ctx.fillText('PSALMUS CXLVIII · LAUDATE',w*0.5,72)
  // Five 4-line red Gregorian chant staves with crisp black square neumes!
  for(let st=0;st<5;st++){
   const y0=102+st*76
   ctx.strokeStyle='#9b3328';ctx.lineWidth=2
   for(let ln=0;ln<4;ln++){
    ctx.beginPath();ctx.moveTo(54,y0+ln*10);ctx.lineTo(w-54,y0+ln*10);ctx.stroke()
   }
   // Illuminated initial drop-cap on stave 0.
   if(st===0){
    ctx.fillStyle='#962a20';ctx.fillRect(54,y0-4,34,38)
    ctx.strokeStyle='#d4a63f';ctx.lineWidth=2.5;ctx.strokeRect(54,y0-4,34,38)
    ctx.fillStyle='#f4e6c4';ctx.font='bold 28px Georgia, serif'
    ctx.fillText('L',71,y0+25)
   }
   // Black square Gregorian neumes along each staff.
   ctx.fillStyle='#1f1916'
   let nx=st===0?104:66
   while(nx<w-68){
    const lineIdx=Math.floor(R()*4)
    const ny=y0+lineIdx*10-4
    ctx.fillRect(nx,ny,10,8)
    if(R()<0.38){
     ctx.fillRect(nx+11,ny+(R()<0.5?-5:5),10,8)
     ctx.fillRect(nx+9,ny-2,2,14)
     nx+=28+R()*16
    }else{
     if(R()<0.45)ctx.fillRect(nx+8,ny,2,16)
     nx+=18+R()*14
    }
   }
   // Latin chant lyric line below each staff.
   ctx.fillStyle='#3b2e24';ctx.font='italic 15px Georgia, serif';ctx.textAlign='left'
   const words=['Lau-da-te  Do-mi-num  de  cae-lis  in  ex-cel-sis','Can-ta-te  il-li  can-ti-cum  no-vum  be-ne','In  vo-ce  ma-gna  su-per  a-quas  mul-tas','Be-ne-di-ci-te  fon-tes  et  flu-mi-na  la-cus','Glo-ri-a  Pa-tri  et  Fi-li-o  in  sae-cu-la']
   ctx.fillText(words[st],60,y0+52)
  }
 },{srgb:true,wrap:T.ClampToEdgeWrapping})
 psalmMatCache=new T.MeshStandardMaterial({
  name:'Shared gilt psalm sheet',
  map,
  roughness:0.86,
  metalness:0.06,
  side:T.DoubleSide,
  vertexColors:true
 })
 psalmMatCache.userData.shared=true
 return psalmMatCache
}

// ── 15. Shared Lime-Painted 4:15 Pocket-Watch Dial Material (quitting-time-rock) ──
let watchDialMatCache
export function sharedWatchDialMaterial(){
 if(watchDialMatCache)return watchDialMatCache
 const R=rng(953)
 const map=makeCanvas(512,512,(ctx,w,h)=>{
  ctx.clearRect(0,0,w,h)
  const cx=w*0.5,cy=h*0.56,rad=w*0.37
  // Hand-brushed lime-whitewash pocket-watch winding stem & bow ring at 12 o'clock.
  ctx.strokeStyle='rgba(238,236,225,0.88)'
  ctx.lineWidth=14
  ctx.beginPath();ctx.arc(cx,cy-rad-42,30,0,PI*2);ctx.stroke()
  ctx.fillStyle='rgba(232,229,216,0.92)'
  ctx.fillRect(cx-15,cy-rad-20,30,26)
  // Rough dry-brushed lime whitewash dial disc with authentic uneven brush edge & drips!
  for(let k=0;k<22;k++){
   const ang=R()*PI*2,dr=(R()-0.5)*7
   ctx.fillStyle='rgba(241,239,229,0.22)'
   ctx.beginPath();ctx.arc(cx+cos(ang)*dr,cy+sin(ang)*dr,rad-3+R()*7,0,PI*2);ctx.fill()
  }
  ctx.fillStyle='rgba(240,238,228,0.88)'
  ctx.beginPath();ctx.arc(cx,cy,rad-4,0,PI*2);ctx.fill()
  // Paint drips running slightly down the granite below the bottom rim.
  for(let d=0;d<7;d++){
   const dx=cx+(d-3)*34+(R()-0.5)*14
   const dy=cy+sqrt(max(0,rad*rad-(dx-cx)*(dx-cx)))-4
   const dl=16+R()*34
   const dg=ctx.createLinearGradient(dx,dy,dx,dy+dl)
   dg.addColorStop(0,'rgba(236,234,224,0.72)')
   dg.addColorStop(1,'rgba(236,234,224,0)')
   ctx.fillStyle=dg
   ctx.fillRect(dx-3.5,dy,7,dl)
  }
  // Subtle raw stone porosity showing through the brushed lime coat.
  for(let i=0;i<260;i++){
   const a=R()*PI*2,rr=sqrt(R())*(rad-6)
   const px=cx+cos(a)*rr,py=cy+sin(a)*rr
   ctx.fillStyle=R()<0.55?'rgba(148,142,132,0.12)':'rgba(255,253,246,0.14)'
   ctx.beginPath();ctx.arc(px,py,2+R()*7,0,PI*2);ctx.fill()
  }
  // Charcoal-painted outer double case ring & minute track.
  ctx.strokeStyle='#262422';ctx.lineWidth=7
  ctx.beginPath();ctx.arc(cx,cy,rad-6,0,PI*2);ctx.stroke()
  ctx.lineWidth=2.5
  ctx.beginPath();ctx.arc(cx,cy,rad-18,0,PI*2);ctx.stroke()
  for(let m=0;m<60;m++){
   const a=-PI/2+m*PI*2/60
   const r1=rad-18,r2=m%5===0?rad-30:rad-24
   ctx.lineWidth=m%5===0?4:1.8
   ctx.beginPath();ctx.moveTo(cx+cos(a)*r1,cy+sin(a)*r1);ctx.lineTo(cx+cos(a)*r2,cy+sin(a)*r2);ctx.stroke()
  }
  // Hand-painted Roman numerals around the dial.
  const nums=['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI']
  ctx.fillStyle='#1f1d1b';ctx.font='bold 28px Georgia, serif'
  ctx.textAlign='center';ctx.textBaseline='middle'
  for(let n=0;n<12;n++){
   const a=-PI/2+n*PI*2/12
   ctx.fillText(nums[n],cx+cos(a)*(rad-50),cy+sin(a)*(rad-50))
  }
  // Faint chalky smudge marks near 4:16 and 4:17 where road hands tried to stretch the shift!
  ctx.strokeStyle='rgba(92,88,82,0.28)';ctx.lineWidth=8;ctx.lineCap='round'
  for(const sm of [16,17]){
   const sa=-PI/2+sm*PI*2/60
   ctx.beginPath();ctx.moveTo(cx+cos(sa)*24,cy+sin(sa)*24);ctx.lineTo(cx+cos(sa)*(rad-34),cy+sin(sa)*(rad-34));ctx.stroke()
  }
  // Bold painted spade hour hand (4:15 -> 4.25 hours) & long minute hand (15 min -> 3 o'clock)!
  ctx.strokeStyle='#181614';ctx.fillStyle='#181614';ctx.lineCap='round'
  const ha=-PI/2+(4.25/12)*PI*2
  ctx.lineWidth=12
  ctx.beginPath();ctx.moveTo(cx-cos(ha)*18,cy-sin(ha)*18);ctx.lineTo(cx+cos(ha)*(rad*0.54),cy+sin(ha)*(rad*0.54));ctx.stroke()
  const ma=-PI/2+(15/60)*PI*2
  ctx.lineWidth=8.5
  ctx.beginPath();ctx.moveTo(cx-cos(ma)*22,cy-sin(ma)*22);ctx.lineTo(cx+cos(ma)*(rad*0.78),cy+sin(ma)*(rad*0.78));ctx.stroke()
  // Center pin & small painted '1887' foreman mark below center.
  ctx.beginPath();ctx.arc(cx,cy,11,0,PI*2);ctx.fill()
  ctx.fillStyle='#4a443e';ctx.font='bold 18px Georgia, serif'
  ctx.fillText('1887',cx,cy+52)
 },{srgb:true,wrap:T.ClampToEdgeWrapping})
 watchDialMatCache=new T.MeshStandardMaterial({
  name:'Shared lime-painted 4:15 watch dial',
  map,
  transparent:true,
  alphaTest:0.04,
  roughness:0.94,
  metalness:0.02,
  polygonOffset:true,
  polygonOffsetFactor:-2,
  polygonOffsetUnits:-2
 })
 watchDialMatCache.userData.shared=true
 return watchDialMatCache
}

// ── 16. Shared Lowbush Blueberry Foliage & Dusty Berry Cluster Materials ──
let bushMatCache,berryClusterMatCache
export function sharedBlueberryBushMaterial(){
 if(bushMatCache)return bushMatCache
 bushMatCache=new T.MeshStandardMaterial({
  name:'Shared lowbush blueberry foliage',
  vertexColors:true,
  roughness:0.74,
  metalness:0.02,
  side:T.DoubleSide
 })
 bushMatCache.userData.shared=true
 return bushMatCache
}
export function sharedBlueberryClusterMaterial(){
 if(berryClusterMatCache)return berryClusterMatCache
 berryClusterMatCache=new T.MeshStandardMaterial({
  name:'Shared wild blueberry clusters',
  vertexColors:true,
  roughness:0.46,
  metalness:0.04
 })
 berryClusterMatCache.userData.shared=true
 return berryClusterMatCache
}

// ── 17. Sculpted Silver Smelt Geometry Helper (smelt bucket & willow dip-net) ──
// Sleek curved fusiform smelt with dark slate-blue back, gleaming silver flanks,
// pale belly, dorsal fin & forked caudal tail (replaces flat diamond facets!).
export function addSculptedSmeltPart(parts,{x=0,y=0,z=0,yaw=0,pitch=0,roll=0,scale=1,bend=0.014}={}){
 const len=0.22*scale,segs=7,radSegs=8
 const g=new T.CylinderGeometry(0.004*scale,0.002*scale,len,radSegs,segs,false)
 g.rotateX(PI/2) // length runs along Z from -len/2 (nose) to +len/2 (tail)
 const pos=g.attributes.position
 const cols=new Float32Array(pos.count*3)
 const backCol=new T.Color(0x3a5d73),flankCol=new T.Color(0xd8e8f3),bellyCol=new T.Color(0xf4f8fc)
 const tmp=new T.Color()
 for(let i=0;i<pos.count;i++){
  const pz=pos.getZ(i),u=(pz+len/2)/len // 0=nose, 1=tail
  // Fusiform smelt cross-section profile (fuller behind gill, slender tail peduncle).
  const w=sin(powClamp(u,0.68)*PI)*0.0155*scale+0.0022*scale
  const h=sin(powClamp(u,0.72)*PI)*0.0215*scale+0.0025*scale
  const px=pos.getX(i),py=pos.getY(i)
  const r0=hypot(px,py)||1
  const nx=px/r0,ny=py/r0
  const curveX=bend*scale*sin(u*PI*1.35)
  pos.setXYZ(i,nx*w+curveX,ny*h,pz)
  if(ny>0.38)tmp.copy(flankCol).lerp(backCol,min(1,(ny-0.38)/0.55))
  else if(ny<-0.30)tmp.copy(flankCol).lerp(bellyCol,min(1,(-ny-0.30)/0.65))
  else tmp.copy(flankCol)
  cols[i*3]=tmp.r;cols[i*3+1]=tmp.g;cols[i*3+2]=tmp.b
 }
 g.setAttribute('color',new T.BufferAttribute(cols,3))
 g.computeVertexNormals()
 // Forked silver tail fin blade.
 const tailPts=new Float32Array([
  0,0,len*0.46,  0,0.021*scale,len*0.64,  0,0.001*scale,len*0.56,
  0,0,len*0.46,  0,0.001*scale,len*0.56,  0,-0.020*scale,len*0.64,
  0,0,len*0.46,  0,0.001*scale,len*0.56,  0,0.021*scale,len*0.64,
  0,0,len*0.46,  0,-0.020*scale,len*0.64, 0,0.001*scale,len*0.56
 ])
 const tail=new T.BufferGeometry()
 tail.setAttribute('position',new T.BufferAttribute(tailPts,3))
 tail.computeVertexNormals()
 const m=new T.Matrix4().compose(
  new T.Vector3(x,y,z),
  new T.Quaternion().setFromEuler(new T.Euler(pitch,yaw,roll,'YXZ')),
  new T.Vector3(1,1,1)
 )
 g.applyMatrix4(m)
 tail.applyMatrix4(m)
 addPart(parts,g,0xffffff)
 addPart(parts,tail,0x9fb8c9)
}
function powClamp(u,p){return Math.pow(max(0,min(1,u)),p)}


// ── 18. Shared Painted Cedar Stilt-Rack Signboard Material (stilts-portage) ──
let stiltSignMatCache
export function sharedStiltSignMaterial(){
 if(stiltSignMatCache)return stiltSignMatCache
 const R=rng(971)
 const map=makeCanvas(512,256,(ctx,w,h)=>{
  const bg=ctx.createLinearGradient(0,0,0,h)
  bg.addColorStop(0,'#4f3d2d')
  bg.addColorStop(0.5,'#453425')
  bg.addColorStop(1,'#3a2b1f')
  ctx.fillStyle=bg
  ctx.fillRect(0,0,w,h)
  for(let y=0;y<h;y++){
   const v=Math.round(58+sin(y*0.14)*8+R()*14)
   ctx.fillStyle='rgba('+(v+14)+','+(v+2)+','+(v-10)+',0.28)'
   ctx.fillRect(0,y,w,1)
  }
  ctx.fillStyle='rgba(24,16,10,0.58)'
  ctx.fillRect(0,h*0.5-2,w,4)
  ctx.fillStyle='rgba(232,223,200,0.92)'
  ctx.font='bold 40px Georgia, serif'
  ctx.textAlign='center'; ctx.textBaseline='middle'
  ctx.fillText('BLUE PAIR: SHORT MEN',w*0.5,h*0.30)
  ctx.fillStyle='rgba(206,196,172,0.85)'
  ctx.font='bold 27px Georgia, serif'
  ctx.fillText('LONG CEDAR: DEEP BOG',w*0.5,h*0.72)
  for(let i=0;i<90;i++){
   const x=R()*w,y=R()*h,r=2+R()*7
   ctx.fillStyle=R()<0.6?'rgba(62,48,34,0.28)':'rgba(44,34,24,0.22)'
   ctx.beginPath();ctx.arc(x,y,r,0,PI*2);ctx.fill()
  }
  for(const [nx,ny] of [[24,24],[w-24,24],[24,h-24],[w-24,h-24]]){
   ctx.fillStyle='#2a2420'
   ctx.beginPath();ctx.arc(nx,ny,7,0,PI*2);ctx.fill()
  }
 },{srgb:true,wrap:T.ClampToEdgeWrapping})
 stiltSignMatCache=new T.MeshStandardMaterial({
  name:'Shared portage stilt signboard',
  map,
  roughness:0.86,
  metalness:0.04
 })
 stiltSignMatCache.userData.shared=true
 return stiltSignMatCache
}

// -- 19. Shared Painted Heritage Signboard Material (cached by key) ----------
const signboardMatCache=new Map()
export function sharedSignboardMaterial(key,line1,line2,seed=977){
 if(signboardMatCache.has(key))return signboardMatCache.get(key)
 const R=rng(seed)
 const map=makeCanvas(512,256,(ctx,w,h)=>{
  const bg=ctx.createLinearGradient(0,0,0,h)
  bg.addColorStop(0,"#533f2e")
  bg.addColorStop(0.5,"#483627")
  bg.addColorStop(1,"#3c2d20")
  ctx.fillStyle=bg
  ctx.fillRect(0,0,w,h)
  for(let y=0;y<h;y++){
   const v=Math.round(60+sin(y*0.14)*8+R()*14)
   ctx.fillStyle="rgba("+(v+14)+","+(v+2)+","+(v-10)+",0.28)"
   ctx.fillRect(0,y,w,1)
  }
  ctx.fillStyle="rgba(22,15,9,0.56)"
  ctx.fillRect(0,h*0.5-2,w,4)
  ctx.strokeStyle="rgba(226,214,186,0.34)"
  ctx.lineWidth=4
  ctx.strokeRect(14,14,w-28,h-28)
  ctx.fillStyle="rgba(238,229,205,0.94)"
  ctx.font="bold 50px Georgia, serif"
  ctx.textAlign="center"; ctx.textBaseline="middle"
  ctx.fillText(line1,w*0.5,line2?h*0.34:h*0.50)
  if(line2){
   ctx.fillStyle="rgba(214,204,178,0.88)"
   ctx.font="bold 28px Georgia, serif"
   ctx.fillText(line2,w*0.5,h*0.72)
  }
  for(let i=0;i<85;i++){
   const x=R()*w,y=R()*h,r=2+R()*6
   ctx.fillStyle=R()<0.6?"rgba(60,46,32,0.26)":"rgba(42,32,22,0.20)"
   ctx.beginPath();ctx.arc(x,y,r,0,PI*2);ctx.fill()
  }
  for(const [nx,ny] of [[24,24],[w-24,24],[24,h-24],[w-24,h-24]]){
   ctx.fillStyle="#282320"
   ctx.beginPath();ctx.arc(nx,ny,7,0,PI*2);ctx.fill()
  }
 },{srgb:true,wrap:T.ClampToEdgeWrapping})
 const mat=new T.MeshStandardMaterial({
  name:"Shared heritage signboard "+key,
  map,
  roughness:0.86,
  metalness:0.04
 })
 mat.userData.shared=true
 signboardMatCache.set(key,mat)
 return mat
}
