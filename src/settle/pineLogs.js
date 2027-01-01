// Shared realistic Eastern White-Pine log & stump geometry/material helpers for timber places
// (Casimir Saw-Camp, Wolseley Timber-Slide, Veuve Scaling Yard, and north/east logging sites).
//
// Exports:
// - whitePineLogMaterials(): { bark, end } cached shared MeshStandardMaterials (userData.shared = true)
//   * bark: grey-brown lengthwise-furrowed white-pine bark (zero orange, zero horizontal rings)
//   * end:  sawn pine end-grain with concentric growth rings, pale sapwood, darker heartwood,
//           bark rim, and radial drying cracks
// - addPineLog(barkParts, endParts, opts): pushes open-ended bark barrel + circular end caps
//   into two separate geometry arrays (entire 22-log skidway renders in just 2 draw calls!)
// - addPineStump(barkParts, endParts, opts): flared standing felled white-pine stump with
//   lengthwise furrowed bark, optional felling kerf notch, and ringed sawn end-grain top.
import * as T from 'three'

const {sin,cos,PI}=Math

const makeRng=seed=>{
 let s=(seed>>>0)||1
 return ()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296}
}

function makeTex(w,h,draw,repeat=false){
 const c=document.createElement('canvas')
 c.width=w;c.height=h
 const ctx=c.getContext('2d')
 draw(ctx,w,h)
 const tex=new T.CanvasTexture(c)
 tex.colorSpace=T.SRGBColorSpace
 if(repeat){
  tex.wrapS=T.RepeatWrapping
  tex.wrapT=T.RepeatWrapping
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

let _sharedMats=null

export function whitePineLogMaterials(){
 if(_sharedMats)return _sharedMats

 // 1. Lengthwise furrowed grey-brown Eastern White-Pine bark (seamless, runs strictly along V!)
 const barkTex=makeTex(512,512,(ctx,W,H)=>{
  const rng=makeRng(44109)
  ctx.fillStyle='#564f47'
  ctx.fillRect(0,0,W,H)

  // Broad vertical scaly bark plates in weathered grey-brown & umber-grey (ZERO orange!)
  for(let i=0;i<220;i++){
   const x=rng()*W,y=rng()*H
   const pw=6+rng()*16,ph=42+rng()*140
   const pick=rng()
   const v=72+Math.round(rng()*36)
   ctx.fillStyle=pick<.42
    ?`rgba(${v+5},${v+2},${v-3},0.65)`
    :pick<.78
     ?`rgba(${v+14},${v+10},${v+4},0.55)`
     :`rgba(${v-14},${v-15},${v-16},0.60)`
   for(const dy of [-H,0,H]){
    ctx.fillRect(x,y+dy,pw,ph)
   }
  }

  // Deep organic lengthwise fissures running strictly top-to-bottom (seamlessly wrapped!)
  for(let i=0;i<68;i++){
   const baseX=(i/68)*W+(rng()-.5)*6
   const lw=1.4+rng()*3.2
   ctx.strokeStyle=rng()<.55?'rgba(34,30,26,0.78)':'rgba(46,40,35,0.62)'
   ctx.lineWidth=lw
   ctx.beginPath()
   const amp=3+rng()*5
   const freq=1+Math.floor(rng()*3)
   const ph=rng()*PI*2
   for(let y=0;y<=H;y+=16){
    const x=baseX+sin((y/H)*PI*2*freq+ph)*amp
    if(y===0)ctx.moveTo(x,y);else ctx.lineTo(x,y)
   }
   ctx.stroke()
   // Subtle pale grey weathered ridge highlight alongside major fissures
   if(rng()<.58){
    ctx.strokeStyle='rgba(148,140,130,0.28)'
    ctx.lineWidth=1.2+rng()*1.4
    ctx.beginPath()
    for(let y=0;y<=H;y+=16){
     const x=baseX+lw*.9+sin((y/H)*PI*2*freq+ph)*amp
     if(y===0)ctx.moveTo(x,y);else ctx.lineTo(x,y)
    }
    ctx.stroke()
   }
  }

  // Fine lengthwise fibrous grain streaks & occasional pale northern shield lichen
  for(let i=0;i<1600;i++){
   const x=rng()*W,y=rng()*H
   ctx.fillStyle=rng()<.5?'rgba(32,28,24,0.24)':'rgba(136,128,118,0.20)'
   ctx.fillRect(x,y,1+rng()*1.8,8+rng()*24)
  }
  for(let i=0;i<32;i++){
   const lx=rng()*W,ly=rng()*H,lr=4+rng()*11
   const lg=ctx.createRadialGradient(lx,ly,1,lx,ly,lr)
   lg.addColorStop(0,'rgba(146,154,136,0.28)')
   lg.addColorStop(1,'rgba(146,154,136,0)')
   ctx.fillStyle=lg
   ctx.beginPath();ctx.arc(lx,ly,lr,0,PI*2);ctx.fill()
  }
 },true)

 // 2. Sawn White-Pine End-Grain (concentric rings, pale sapwood, darker heartwood, radial cracks!)
 const endTex=makeTex(512,512,(ctx,W,H)=>{
  const rng=makeRng(44197)
  const cx=W/2,cy=H/2,R=W*.49
  ctx.fillStyle='#3c352e'
  ctx.fillRect(0,0,W,H)

  // Irregular dark furrowed outer bark rim
  ctx.beginPath()
  for(let k=0;k<=96;k++){
   const a=(k/96)*PI*2
   const r=R*(.965+.025*sin(a*9)+.015*cos(a*17))
   const x=cx+cos(a)*r,y=cy+sin(a)*r
   if(k===0)ctx.moveTo(x,y);else ctx.lineTo(x,y)
  }
  ctx.closePath()
  ctx.fillStyle='#4a4138'
  ctx.fill()

  // Pale freshly sawn white-pine sapwood face + warmer darker heartwood core
  const faceR=R*.905
  const woodGrad=ctx.createRadialGradient(cx,cy,4,cx,cy,faceR)
  woodGrad.addColorStop(0,'#8d6945')
  woodGrad.addColorStop(.28,'#a37d56')
  woodGrad.addColorStop(.48,'#c29f74')
  woodGrad.addColorStop(.60,'#dfd0b0')
  woodGrad.addColorStop(.92,'#eadcc0')
  woodGrad.addColorStop(1,'#cbb894')
  ctx.beginPath()
  for(let k=0;k<=96;k++){
   const a=(k/96)*PI*2
   const r=faceR*(.98+.018*sin(a*5+1.1)+.012*cos(a*11-.4))
   const x=cx+cos(a)*r,y=cy+sin(a)*r
   if(k===0)ctx.moveTo(x,y);else ctx.lineTo(x,y)
  }
  ctx.closePath()
  ctx.fillStyle=woodGrad
  ctx.fill()

  // 26 concentric slightly undulating annual growth rings (tighter toward bark!)
  const ringCount=26
  const offX=(rng()-.5)*14,offY=(rng()-.5)*14
  for(let n=1;n<=ringCount;n++){
   const u=Math.pow(n/ringCount,.92)
   const rr=faceR*(.06+u*.91)
   const inHeart=u<.48
   ctx.strokeStyle=inHeart
    ?`rgba(92,62,36,${(.28+rng()*.18).toFixed(2)})`
    :`rgba(142,110,72,${(.22+rng()*.16).toFixed(2)})`
   ctx.lineWidth=inHeart?(1.4+rng()*1.4):(1.0+rng()*1.3)
   ctx.beginPath()
   const w1=.014+.010*rng(),w2=.008+.008*rng()
   const p1=rng()*PI*2,p2=rng()*PI*2
   for(let k=0;k<=72;k++){
    const a=(k/72)*PI*2
    const rad=rr*(1+w1*sin(a*3+p1)+w2*cos(a*7+p2))
    const x=cx+offX*(1-u)+cos(a)*rad
    const y=cy+offY*(1-u)+sin(a)*rad
    if(k===0)ctx.moveTo(x,y);else ctx.lineTo(x,y)
   }
   ctx.closePath()
   ctx.stroke()
  }

  // Subtle crosscut saw-blade kerf chatter across the sawn face
  ctx.strokeStyle='rgba(120,96,68,0.08)'
  ctx.lineWidth=1.2
  for(let y=24;y<H-24;y+=6){
   ctx.beginPath()
   ctx.moveTo(24,y+sin(y*.05)*2)
   ctx.lineTo(W-24,y+12+sin(y*.05)*2)
   ctx.stroke()
  }

  // Dark pith core + 5 natural radial drying/checking cracks radiating out from center!
  ctx.fillStyle='#4a3320'
  ctx.beginPath();ctx.arc(cx+offX,cy+offY,5.5,0,PI*2);ctx.fill()

  const crackAngles=[.38,1.72,2.95,4.35,5.48]
  for(let c=0;c<crackAngles.length;c++){
   const baseA=crackAngles[c]+(rng()-.5)*.22
   const len=faceR*(c<3?(.52+rng()*.32):(.28+rng()*.24))
   const steps=12
   ctx.strokeStyle='rgba(44,30,19,0.82)'
   ctx.lineCap='round'
   let px=cx+offX,py=cy+offY
   for(let s=1;s<=steps;s++){
    const f=s/steps
    const a=baseA+sin(f*4.5+c)*.07
    const nx=cx+offX+cos(a)*len*f
    const ny=cy+offY+sin(a)*len*f
    ctx.lineWidth=Math.max(.8,(1-f*.78)*(c<2?4.2:2.6))
    ctx.beginPath();ctx.moveTo(px,py);ctx.lineTo(nx,ny);ctx.stroke()
    px=nx;py=ny
   }
  }
 },false)

 const bark=new T.MeshStandardMaterial({
  name:'WhitePineBark',map:barkTex,vertexColors:true,roughness:.93,metalness:.02
 })
 const end=new T.MeshStandardMaterial({
  name:'WhitePineEndGrain',map:endTex,vertexColors:true,roughness:.84,metalness:.02
 })
 bark.userData.shared=true
 end.userData.shared=true
 _sharedMats={bark,end}
 return _sharedMats
}

function makeBarkBarrel(r0,r1,len,seg){
 const g=new T.CylinderGeometry(r1,r0,len,seg,1,true)
 const uv=g.attributes.uv
 const rMid=(r0+r1)*.5
 const uScale=Math.max(1,Math.round((2*PI*rMid)/1.15))
 const vScale=Math.max(.35,len/2.3)
 for(let i=0;i<uv.count;i++){
  uv.setXY(i,uv.getX(i)*uScale,uv.getY(i)*vScale)
 }
 return g
}

function makeEndCap(r,yPos,flipBottom,seg,rotZ){
 const g=new T.CircleGeometry(r,seg)
 // CircleGeometry lies in XY facing +Z with radial 0..1 UVs centered at (0.5, 0.5).
 if(rotZ)g.rotateZ(rotZ)
 g.rotateX(flipBottom?PI/2:-PI/2)
 g.translate(0,yPos,0)
 return g
}

// Appends a realistic sawn white-pine log into separate barkParts and endParts arrays.
// Default cylinder axis is Y (vertical); pass rz = PI/2 for X-aligned logs, rx = PI/2 for Z-aligned logs.
export function addPineLog(barkParts,endParts,{
 len=4.5,r0=.34,r1=.32,x=0,y=0,z=0,rx=0,ry=0,rz=0,seg=12,
 barkTint=0xe8e4dc,endTint=0xf4ede0,seed=1,caps='both'
}={}){
 const rotA=((seed*2654435761)>>>0)/4294967296*PI*2
 const xform=g=>{
  if(rx)g.rotateX(rx)
  if(rz)g.rotateZ(rz)
  if(ry)g.rotateY(ry)
  g.translate(x,y,z)
  return g
 }
 barkParts.push(paintGeo(xform(makeBarkBarrel(r0,r1,len,seg)),barkTint))
 if(caps==='both'||caps==='top'){
  endParts.push(paintGeo(xform(makeEndCap(r1,len/2,false,seg,rotA)),endTint))
 }
 if(caps==='both'||caps==='bottom'){
  endParts.push(paintGeo(xform(makeEndCap(r0,-len/2,true,seg,rotA+1.7)),endTint))
 }
}

// Appends a standing felled white-pine stump with root flare, furrowed bark, and ringed sawn top.
export function addPineStump(barkParts,endParts,{
 h=.62,rTop=.34,rBot=.48,x=0,y=0,z=0,ry=0,seg=11,
 barkTint=0xe2ddd4,endTint=0xefe6d4,seed=1,flare=true
}={}){
 const rotA=((seed*2654435761)>>>0)/4294967296*PI*2
 const barrel=makeBarkBarrel(rBot,rTop,h+.10,seg)
 if(flare){
  const pos=barrel.attributes.position
  for(let i=0;i<pos.count;i++){
   const py=pos.getY(i)
   if(py<0){
    const px=pos.getX(i),pz=pos.getZ(i)
    const ang=Math.atan2(pz,px)
    const root=1+.14*Math.max(0,sin(ang*4+rotA))
    pos.setX(i,px*root);pos.setZ(i,pz*root)
   }
  }
  barrel.computeVertexNormals()
 }
 if(ry)barrel.rotateY(ry)
 barrel.translate(x,y+h/2-.04,z)
 barkParts.push(paintGeo(barrel,barkTint))

 const top=makeEndCap(rTop,h+.01,false,seg,rotA)
 if(ry)top.rotateY(ry)
 top.translate(x,y,z)
 endParts.push(paintGeo(top,endTint))
}
