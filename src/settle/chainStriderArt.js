import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {registerProp} from './registry.js'
import {onKitClose} from '../wonders/stopArt.js'
import {
 STRIDER_ID,STRIDER_HULL_X,STRIDER_HULL_W,STRIDER_HULL_L,
 STRIDER_SKIRT_Y,STRIDER_DECK_Y,STRIDER_CROWN_Y,STRIDER_ARCH_OUT,STRIDER_ARCH_IN,
 STRIDER_ARCH_HALF_Z,STRIDER_WHEEL_R,STRIDER_SNAGS,
 chainStriderPose,chainStriderArchY,chainStriderBuoys,chainStriderSnagAt
} from '../../shared/chainStrider.js'

const {abs,sin,cos,sqrt,acos,hypot,atan2,max,min,floor,PI}=Math

function normalizeGeo(g){
 const ng=g.index?g.toNonIndexed():g
 if(ng!==g)g.dispose()
 if(!ng.attributes.normal)ng.computeVertexNormals()
 if(!ng.attributes.uv){
  const n=ng.attributes.position.count
  ng.setAttribute('uv',new T.BufferAttribute(new Float32Array(n*2),2))
 }
 return ng
}

function pushBox(list,w,h,d,x,y,z,rx=0,ry=0,rz=0){
 const g=new T.BoxGeometry(w,h,d)
 if(rx)g.rotateX(rx)
 if(ry)g.rotateY(ry)
 if(rz)g.rotateZ(rz)
 g.translate(x,y,z)
 list.push(normalizeGeo(g))
}

// World-scaled longitudinal deck planking box: plank seams run straight fore-and-aft along Z!
function pushDeckBox(list,w,h,d,x,y,z){
 const g=normalizeGeo(new T.BoxGeometry(w,h,d))
 g.translate(x,y,z)
 const pos=g.attributes.position,nrm=g.attributes.normal,uv=g.attributes.uv
 for(let i=0;i<pos.count;i++){
  const px=pos.getX(i),py=pos.getY(i),pz=pos.getZ(i)
  if(abs(nrm.getY(i))>.5){
   uv.setXY(i,px*.55,pz*.26)
  }else if(abs(nrm.getX(i))>.5){
   uv.setXY(i,py*.55,pz*.26)
  }else{
   uv.setXY(i,px*.55,py*.55)
  }
 }
 uv.needsUpdate=true
 list.push(g)
}

function pushCyl(list,rt,rb,h,seg,x,y,z,rx=0,ry=0,rz=0){
 const g=new T.CylinderGeometry(rt,rb,h,seg)
 if(rx)g.rotateX(rx)
 if(ry)g.rotateY(ry)
 if(rz)g.rotateZ(rz)
 g.translate(x,y,z)
 list.push(normalizeGeo(g))
}

function pushSphere(list,r,ws,hs,x,y,z,sx=1,sy=1,sz=1){
 const g=new T.SphereGeometry(r,ws,hs)
 if(sx!==1||sy!==1||sz!==1)g.scale(sx,sy,sz)
 g.translate(x,y,z)
 list.push(normalizeGeo(g))
}

function finishParts(parts,mat,disposables,shadow=true){
 if(!parts.length)return null
 const geo=mergeGeometries(parts,false)
 for(const g of parts)g.dispose()
 const m=new T.Mesh(geo,mat)
 m.castShadow=shadow;m.receiveShadow=shadow
 disposables.push(geo)
 return m
}

// ── PROCEDURAL CANVAS TEXTURES (WebGPU-safe, zero external assets) ──

function makePlankTex(baseHex,seamHex,grainHex,tarBottom=false){
 const c=document.createElement('canvas');c.width=256;c.height=256
 const ctx=c.getContext('2d')
 ctx.fillStyle=baseHex;ctx.fillRect(0,0,256,256)
 const rows=8,rh=256/rows
 for(let r=0;r<rows;r++){
  const y=r*rh
  ctx.fillStyle=r%2?'rgba(255,245,230,0.05)':'rgba(0,0,0,0.07)'
  ctx.fillRect(0,y,256,rh)
  ctx.fillStyle=grainHex
  for(let k=0;k<7;k++){
   const gy=y+((r*13+k*11)%28)+2
   ctx.fillRect(0,gy,256,1.2)
  }
  const jx=((r*79+43)%220)+18
  ctx.fillStyle=seamHex
  ctx.fillRect(0,y,256,2.2)
  ctx.fillRect(jx,y,2,rh)
  ctx.fillStyle='rgba(20,16,12,0.55)'
  ctx.beginPath()
  ctx.arc(jx-6,y+rh*.3,1.8,0,PI*2);ctx.arc(jx-6,y+rh*.7,1.8,0,PI*2)
  ctx.arc(jx+7,y+rh*.3,1.8,0,PI*2);ctx.arc(jx+7,y+rh*.7,1.8,0,PI*2)
  ctx.fill()
 }
 if(tarBottom){
  const gr=ctx.createLinearGradient(0,128,0,256)
  gr.addColorStop(0,'rgba(18,14,10,0)')
  gr.addColorStop(.45,'rgba(16,12,9,0.55)')
  gr.addColorStop(1,'rgba(10,8,6,0.92)')
  ctx.fillStyle=gr;ctx.fillRect(0,128,256,128)
 }
 const tex=new T.CanvasTexture(c)
 tex.wrapS=tex.wrapT=T.RepeatWrapping
 tex.colorSpace=T.SRGBColorSpace
 return tex
}

// Straight longitudinal fore-and-aft deck planking texture (seams run vertically along V -> Z!)
function makeDeckPlankTex(baseHex,seamHex,grainHex){
 const c=document.createElement('canvas');c.width=256;c.height=256
 const ctx=c.getContext('2d')
 ctx.fillStyle=baseHex;ctx.fillRect(0,0,256,256)
 const cols=8,cw=256/cols
 for(let col=0;col<cols;col++){
  const x=col*cw
  ctx.fillStyle=col%2?'rgba(255,244,226,0.06)':'rgba(0,0,0,0.08)'
  ctx.fillRect(x,0,cw,256)
  ctx.fillStyle=grainHex
  for(let k=0;k<6;k++){
   const gx=x+((col*11+k*9)%26)+3
   ctx.fillRect(gx,0,1.2,256)
  }
  const jy=((col*83+37)%210)+22
  ctx.fillStyle=seamHex
  ctx.fillRect(x,0,2.2,256)
  ctx.fillRect(x,jy,cw,2.0)
  ctx.fillStyle='rgba(20,15,11,0.52)'
  ctx.beginPath()
  ctx.arc(x+cw*.3,jy-6,1.7,0,PI*2);ctx.arc(x+cw*.7,jy-6,1.7,0,PI*2)
  ctx.arc(x+cw*.3,jy+7,1.7,0,PI*2);ctx.arc(x+cw*.7,jy+7,1.7,0,PI*2)
  ctx.fill()
 }
 const tex=new T.CanvasTexture(c)
 tex.wrapS=tex.wrapT=T.RepeatWrapping
 tex.colorSpace=T.SRGBColorSpace
 return tex
}

function makeIronRedTex(){
 const c=document.createElement('canvas');c.width=256;c.height=256
 const ctx=c.getContext('2d')
 ctx.fillStyle='#912e21';ctx.fillRect(0,0,256,256)
 for(let i=0;i<60;i++){
  ctx.fillStyle=i%3?'rgba(62,18,12,0.12)':'rgba(195,86,58,0.11)'
  ctx.fillRect((i*37)%256,(i*53)%256,34+(i*19)%48,8+(i*7)%14)
 }
 ctx.strokeStyle='rgba(38,14,10,0.45)';ctx.lineWidth=2
 ctx.strokeRect(2,2,252,124);ctx.strokeRect(2,130,252,124)
 ctx.fillStyle='rgba(46,18,12,0.65)'
 for(let x=14;x<250;x+=28){
  for(const y of [10,118,138,246]){
   ctx.beginPath();ctx.arc(x,y,2.4,0,PI*2);ctx.fill()
  }
 }
 const tex=new T.CanvasTexture(c)
 tex.wrapS=tex.wrapT=T.RepeatWrapping
 tex.colorSpace=T.SRGBColorSpace
 return tex
}

function makeAwningTex(){
 const c=document.createElement('canvas');c.width=256;c.height=256
 const ctx=c.getContext('2d')
 const sw=32
 for(let x=0;x<256;x+=sw){
  const red=(x/sw)%2===0
  ctx.fillStyle=red?'#a92d20':'#f1e5cb'
  ctx.fillRect(x,0,sw,256)
  ctx.fillStyle=red?'rgba(58,10,6,0.09)':'rgba(116,94,66,0.08)'
  for(let y=0;y<256;y+=5)ctx.fillRect(x,y,sw,1.4)
  ctx.fillStyle='rgba(0,0,0,0.08)'
  ctx.fillRect(x,0,1.6,256)
 }
 ctx.fillStyle='#6c1b13';ctx.fillRect(0,236,256,12)
 ctx.fillStyle='#efe1c2';ctx.fillRect(0,248,256,8)
 const tex=new T.CanvasTexture(c)
 tex.wrapS=tex.wrapT=T.RepeatWrapping
 tex.colorSpace=T.SRGBColorSpace
 return tex
}

// Organic broken frothy whitewater lace texture (zero hard quad edges!)
function makeFoamTex(){
 const c=document.createElement('canvas');c.width=256;c.height=256
 const ctx=c.getContext('2d')
 ctx.clearRect(0,0,256,256)
 // Soft base aerated wash strongest right at the raked bow waterline (v = 0.08..0.38)
 const gr=ctx.createLinearGradient(0,0,0,256)
 gr.addColorStop(0,'rgba(246,252,255,0.0)')
 gr.addColorStop(.12,'rgba(246,252,255,0.72)')
 gr.addColorStop(.34,'rgba(232,246,255,0.42)')
 gr.addColorStop(.68,'rgba(218,240,252,0.12)')
 gr.addColorStop(1,'rgba(210,238,250,0.0)')
 ctx.fillStyle=gr
 ctx.fillRect(0,0,256,256)
 // Irregular frothy foam streaks & lacy aerated clusters
 for(let i=0;i<220;i++){
  const bx=((i*67+19)%232)+12
  const by=((i*41+23)%195)+12
  const rx=3+((i*17)%16)
  const ry=2+((i*13)%9)
  const falloff=max(0,1-(by-12)/195)
  const a=falloff*falloff*(.28+((i*7)%10)*.05)
  ctx.fillStyle=`rgba(255,255,255,${a.toFixed(2)})`
  ctx.beginPath();ctx.ellipse(bx,by,rx,ry,((i*29)%60)/100,0,PI*2);ctx.fill()
 }
 // Carve organic dark-water lace pockets so foam breaks up naturally into streaks
 ctx.globalCompositeOperation='destination-out'
 for(let i=0;i<75;i++){
  const hx=((i*89+31)%236)+10
  const hy=((i*53+64)%180)+55
  const r=4+((i*11)%14)
  ctx.fillStyle='rgba(0,0,0,0.55)'
  ctx.beginPath();ctx.arc(hx,hy,r,0,PI*2);ctx.fill()
 }
 // Smooth elliptical edge feather
 ctx.globalCompositeOperation='destination-in'
 const hg=ctx.createLinearGradient(0,0,256,0)
 hg.addColorStop(0,'rgba(255,255,255,0)')
 hg.addColorStop(.16,'rgba(255,255,255,1)')
 hg.addColorStop(.84,'rgba(255,255,255,1)')
 hg.addColorStop(1,'rgba(255,255,255,0)')
 ctx.fillStyle=hg;ctx.fillRect(0,0,256,256)
 const tex=new T.CanvasTexture(c)
 tex.wrapS=T.ClampToEdgeWrapping;tex.wrapT=T.ClampToEdgeWrapping
 tex.colorSpace=T.SRGBColorSpace
 return tex
}

function makeSignTex(braked){
 const c=document.createElement('canvas');c.width=512;c.height=256
 const ctx=c.getContext('2d')
 ctx.fillStyle='#ebe2cd';ctx.fillRect(0,0,512,256)
 ctx.strokeStyle='#7a241b';ctx.lineWidth=14;ctx.strokeRect(10,10,492,236)
 ctx.strokeStyle='#3d2e20';ctx.lineWidth=3;ctx.strokeRect(22,22,468,212)
 ctx.fillStyle='rgba(55,40,26,0.14)'
 ctx.fillRect(22,86,468,2);ctx.fillRect(22,168,468,2)

 ctx.textAlign='center'
 ctx.fillStyle='#2a2018'
 ctx.font='bold 20px Georgia, serif'
 ctx.fillText('STRAIGHT SHOT ARCH  -  EST. 11 YRS AGO',256,56)

 ctx.fillStyle='#8c2419'
 ctx.font='bold 42px Georgia, serif'
 ctx.fillText('ARRIVING TUESDAY',256,118)

 ctx.strokeStyle='#3b2d22';ctx.lineWidth=3
 const years=['YR 1','YR 2','YR 3','YR 4','YR 5','YR 6','YR 7','YR 8','YR 9','YR 10','YR 11']
 ctx.font='bold 16px monospace'
 for(let i=0;i<years.length;i++){
  const x=54+i*40
  ctx.fillStyle='#5c4a3a'
  ctx.fillText(years[i],x,155)
  ctx.strokeStyle='#8f261b';ctx.lineWidth=2.4
  ctx.beginPath();ctx.moveTo(x-16,159);ctx.lineTo(x+16,141);ctx.stroke()
 }

 ctx.fillStyle=braked?'#1c5c34':'#2b221a'
 ctx.font='bold 30px Georgia, serif'
 ctx.fillText(braked?'ARRIVAL: TODAY? (HOLDING)':'DAYS REMAINING:  2',256,210)

 const tex=new T.CanvasTexture(c)
 tex.colorSpace=T.SRGBColorSpace
 return tex
}

function makeSmokeTex(){
 const c=document.createElement('canvas');c.width=128;c.height=128
 const ctx=c.getContext('2d')
 const g=ctx.createRadialGradient(64,64,8,64,64,62)
 g.addColorStop(0,'rgba(242,238,230,0.88)')
 g.addColorStop(.45,'rgba(218,214,208,0.52)')
 g.addColorStop(.78,'rgba(194,192,190,0.16)')
 g.addColorStop(1,'rgba(180,180,180,0)')
 ctx.fillStyle=g;ctx.fillRect(0,0,128,128)
 const tex=new T.CanvasTexture(c)
 tex.colorSpace=T.SRGBColorSpace
 return tex
}

function makeGlowTex(){
 const c=document.createElement('canvas');c.width=128;c.height=128
 const ctx=c.getContext('2d')
 const g=ctx.createRadialGradient(64,64,4,64,64,62)
 g.addColorStop(0,'rgba(255,232,165,1)')
 g.addColorStop(.32,'rgba(255,176,78,0.62)')
 g.addColorStop(.72,'rgba(255,120,38,0.16)')
 g.addColorStop(1,'rgba(255,95,20,0)')
 ctx.fillStyle=g;ctx.fillRect(0,0,128,128)
 const tex=new T.CanvasTexture(c)
 tex.colorSpace=T.SRGBColorSpace
 return tex
}

// ── REAL RAKED SCOW HULL EXTRUSION (straight flush deck sheer!) ──
function makeScowBandGeo(ptsYZ,width,cx){
 const shape=new T.Shape()
 shape.moveTo(ptsYZ[0][0],ptsYZ[0][1])
 for(let i=1;i<ptsYZ.length;i++)shape.lineTo(ptsYZ[i][0],ptsYZ[i][1])
 shape.closePath()
 const geo=new T.ExtrudeGeometry(shape,{depth:width,bevelEnabled:false,curveSegments:1})
 geo.translate(0,0,-width*.5)
 geo.rotateY(-PI/2)
 geo.translate(cx,0,0)
 const pos=geo.attributes.position,uv=geo.attributes.uv
 for(let i=0;i<pos.count;i++){
  uv.setXY(i,(pos.getZ(i)+12)*.26,(pos.getY(i)+1.2)*.68)
 }
 uv.needsUpdate=true
 return normalizeGeo(geo)
}

// ── DRAPED SCALLOPED HANGING AWNING SKIRT BUILDER ──
function makeScallopSkirtGeo(length,baseDrop,scallops,amp,uRepeat){
 const segX=scallops*6,segY=3
 const geo=new T.PlaneGeometry(length,1,segX,segY)
 const pos=geo.attributes.position,uv=geo.attributes.uv
 const rest=new Float32Array(pos.count*3)
 const weight=new Float32Array(pos.count)
 for(let i=0;i<pos.count;i++){
  const x=pos.getX(i)
  const vTopDown=.5-pos.getY(i)
  const s=(x/length)+.5
  const lobe=abs(sin(s*scallops*PI))
  const drop=baseDrop+amp*Math.pow(lobe,.72)
  const y=-vTopDown*drop
  const z=vTopDown*vTopDown*.05*(.4+.6*lobe)
  pos.setXYZ(i,x,y,z)
  uv.setXY(i,s*uRepeat,1-vTopDown*.98)
  rest[i*3]=x;rest[i*3+1]=y;rest[i*3+2]=z
  weight[i]=vTopDown
 }
 geo.computeVertexNormals()
 return {geo,rest,weight}
}

// ── SOFT ROUNDED WATERLINE BOW-WAVE WHITEWATER APRON ──
// Hugs the raked scow bow waterline smoothly (rounded bow moustache, flat lacy feather out into waterTrails!)
function makeBowFoamCollarGeo(){
 const cols=18,rows=4
 const positions=[],uvs=[],indices=[]
 const halfW=STRIDER_HULL_W*.5
 for(let r=0;r<=rows;r++){
  const v=r/rows // 0 = tucked right against raked bow chine, 1 = lacy feathered trailing fringe
  for(let c=0;c<=cols;c++){
   const u=c/cols
   const side=(u-.5)*2 // -1..+1
   const aSide=abs(side)
   let x,z,y
   if(aSide<.40){
    const k=side/.40
    const bowArc=cos(k*PI*.5)
    x=k*(halfW+.06+v*.65)
    z=.10+bowArc*(.18+v*.45)-v*.15
    y=.13*(1-v)*(0.5+0.5*bowArc)+.03
   }else{
    const t=(aSide-.40)/.60 // 0 at rounded bow shoulder -> 1 trailing 4.4 m aft along cheek
    const sgn=side<0?-1:1
    x=sgn*(halfW+.04+v*(.68+t*1.15))
    z=.08-t*4.40-v*.35
    y=(.09*(1-t)+.03)*(1-v*.5)+.025
   }
   positions.push(x,y,z)
   uvs.push(u,v)
  }
 }
 for(let r=0;r<rows;r++){
  for(let c=0;c<cols;c++){
   const a=r*(cols+1)+c,b=a+1,d=a+cols+1,e=d+1
   indices.push(a,d,b,b,d,e)
  }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uvs,2))
 geo.setIndex(indices)
 geo.computeVertexNormals()
 return geo
}

// ── ARTICULATED MOVING IRON CHAIN PATH (exact tangent wrap over 6.7 m wheel!) ──
const W_Y=5.15
const FAIR_Y=4.55,FAIR_Z=6.80
const WATER_Y=-2.50,WATER_Z=11.15
const TANG_DY=FAIR_Y-W_Y,TANG_DZ=FAIR_Z
const TANG_D=hypot(TANG_DY,TANG_DZ)
const TANG_BETA=atan2(TANG_DY,TANG_DZ)
const TANG_GAMMA=acos(STRIDER_WHEEL_R/TANG_D)
const A_START=TANG_BETA+TANG_GAMMA
const A_END=PI-A_START
const TY_S=W_Y+STRIDER_WHEEL_R*sin(A_START),TZ_S=STRIDER_WHEEL_R*cos(A_START)
const TY_N=W_Y+STRIDER_WHEEL_R*sin(A_END),TZ_N=STRIDER_WHEEL_R*cos(A_END)

const CHAIN_L0=hypot(FAIR_Y-WATER_Y,FAIR_Z-WATER_Z)
const CHAIN_L1=sqrt(TANG_D*TANG_D-STRIDER_WHEEL_R*STRIDER_WHEEL_R)
const CHAIN_L2=STRIDER_WHEEL_R*(A_END-A_START)
const CHAIN_L3=CHAIN_L1
const CHAIN_L4=CHAIN_L0
const CHAIN_TOTAL=CHAIN_L0+CHAIN_L1+CHAIN_L2+CHAIN_L3+CHAIN_L4

function sampleChainYZ(s,out){
 let u=s
 if(u<CHAIN_L0){
  const k=u/CHAIN_L0
  out.y=WATER_Y+(FAIR_Y-WATER_Y)*k
  out.z=WATER_Z+(FAIR_Z-WATER_Z)*k
  out.ty=(FAIR_Y-WATER_Y)/CHAIN_L0
  out.tz=(FAIR_Z-WATER_Z)/CHAIN_L0
  return out
 }
 u-=CHAIN_L0
 if(u<CHAIN_L1){
  const k=u/CHAIN_L1
  out.y=FAIR_Y+(TY_S-FAIR_Y)*k
  out.z=FAIR_Z+(TZ_S-FAIR_Z)*k
  out.ty=(TY_S-FAIR_Y)/CHAIN_L1
  out.tz=(TZ_S-FAIR_Z)/CHAIN_L1
  return out
 }
 u-=CHAIN_L1
 if(u<CHAIN_L2){
  const a=A_START+u/STRIDER_WHEEL_R
  out.y=W_Y+(STRIDER_WHEEL_R+.06)*sin(a)
  out.z=(STRIDER_WHEEL_R+.06)*cos(a)
  out.ty=cos(a)
  out.tz=-sin(a)
  return out
 }
 u-=CHAIN_L2
 if(u<CHAIN_L3){
  const k=u/CHAIN_L3
  out.y=TY_N+(FAIR_Y-TY_N)*k
  out.z=TZ_N+(-FAIR_Z-TZ_N)*k
  out.ty=(FAIR_Y-TY_N)/CHAIN_L3
  out.tz=(-FAIR_Z-TZ_N)/CHAIN_L3
  return out
 }
 u-=CHAIN_L3
 const k=min(1,max(0,u/CHAIN_L4))
 out.y=FAIR_Y+(WATER_Y-FAIR_Y)*k
 out.z=-FAIR_Z+(-WATER_Z+FAIR_Z)*k
 out.ty=(WATER_Y-FAIR_Y)/CHAIN_L4
 out.tz=(-WATER_Z+FAIR_Z)/CHAIN_L4
 return out
}

function makeChainLinkGeo(){
 const parts=[]
 pushBox(parts,.065,.065,.34,-.085,0,0)
 pushBox(parts,.065,.065,.34,.085,0,0)
 pushBox(parts,.23,.065,.075,0,0,-.155)
 pushBox(parts,.23,.065,.075,0,0,.155)
 const geo=mergeGeometries(parts,false)
 for(const p of parts)p.dispose()
 return geo
}

// ── 9 DISTINCT 3D BOTTOM SNAG PROPS (dangling from Gideon's iron-red snag-davit!) ──
function buildSnagProp(kind,mats,disposables){
 const g=new T.Group()
 const buckets=new Map()
 const add=(mat,fn)=>{
  let list=buckets.get(mat)
  if(!list){list=[];buckets.set(mat,list)}
  fn(list)
 }
 add(mats.iron,l=>{
  pushCyl(l,.026,.026,.16,6,0,.22,0)
  pushBox(l,.10,.035,.035,0,.14,0)
 })
 add(mats.weed,l=>{
  pushBox(l,.05,.38,.03,-.09,-.04,.07,.12,0,.18)
  pushBox(l,.04,.34,.03,.08,-.08,-.06,-.10,0,-.15)
  pushBox(l,.04,.28,.04,.03,-.12,.09,.08,.3,.10)
 })

 if(kind==='boot'){
  add(mats.lug,l=>{
   pushCyl(l,.14,.13,.46,10,0,-.12,0)
   pushBox(l,.24,.16,.44,0,-.34,.11)
  })
  add(mats.iron,l=>{
   pushBox(l,.26,.05,.46,0,-.43,.11)
   for(const hz of [-.06,.08,.22])pushCyl(l,.02,.02,.03,6,0,-.46,hz)
  })
  add(mats.crayfish,l=>{
   pushSphere(l,.09,8,6,0,.12,.02,1,1.3,1.1)
   pushBox(l,.05,.18,.05,-.11,.21,.10,-.45,0,.35)
   pushBox(l,.05,.18,.05,.11,.21,.10,-.45,0,-.35)
   pushSphere(l,.055,6,5,-.14,.29,.15)
   pushSphere(l,.055,6,5,.14,.29,.15)
  })
  add(mats.silver,l=>pushCyl(l,.03,.025,.05,8,.14,.31,.16))
 }else if(kind==='teacup'){
  add(mats.cream,l=>{
   pushCyl(l,.20,.15,.28,14,0,-.10,0)
   pushBox(l,.05,.16,.09,.22,-.10,0)
   pushBox(l,.34,.04,.16,0,.04,-.06)
  })
  add(mats.brass,l=>{
   pushCyl(l,.206,.206,.035,14,0,.035,0)
   pushCyl(l,.16,.16,.03,14,0,-.23,0)
  })
 }else if(kind==='eyeglasses'){
  add(mats.brass,l=>{
   pushCyl(l,.14,.14,.04,12,-.16,-.14,0,PI/2,0,0)
   pushCyl(l,.14,.14,.04,12,.16,-.14,0,PI/2,0,0)
   pushBox(l,.12,.03,.03,0,-.12,0)
   pushBox(l,.03,.03,.28,-.29,-.14,-.13)
   pushBox(l,.03,.03,.28,.29,-.14,-.13)
  })
  add(mats.glass,l=>{
   pushCyl(l,.11,.11,.02,12,-.16,-.14,0,PI/2,0,0)
   pushCyl(l,.11,.11,.02,12,.16,-.14,0,PI/2,0,0)
  })
  add(mats.crayfish,l=>pushSphere(l,.12,10,8,0,.08,.05))
  add(mats.cream,l=>pushSphere(l,.115,10,8,0,.01,.05,1,.6,1))
 }else if(kind==='lantern'){
  add(mats.verdigris,l=>{
   pushCyl(l,.19,.22,.10,8,0,-.34,0)
   pushCyl(l,.22,.15,.14,8,0,.04,0)
   pushCyl(l,.10,.12,.10,8,0,.15,0)
   for(let i=0;i<4;i++){
    const a=i*PI/2+PI/4
    pushCyl(l,.018,.018,.34,6,cos(a)*.18,-.15,sin(a)*.18)
   }
  })
  add(mats.lantern,l=>pushCyl(l,.14,.14,.28,10,0,-.15,0))
  add(mats.brass,l=>pushCyl(l,.17,.17,.05,10,0,-.28,0))
 }else if(kind==='grapnel'){
  add(mats.iron,l=>{
   pushCyl(l,.04,.045,.58,8,0,-.16,0)
   for(let i=0;i<4;i++){
    const a=i*PI/2
    pushBox(l,.05,.28,.05,cos(a)*.16,-.34,sin(a)*.16,sin(a)*.75,0,-cos(a)*.75)
    pushBox(l,.05,.18,.05,cos(a)*.27,-.22,sin(a)*.27,-sin(a)*.35,0,cos(a)*.35)
   }
  })
  add(mats.lug,l=>pushCyl(l,.13,.13,.10,10,0,.06,0))
 }else if(kind==='jug'){
  add(mats.cream,l=>{
   pushSphere(l,.23,12,10,0,-.20,0,1,1.18,1)
   pushCyl(l,.07,.10,.14,10,0,.06,0)
   pushBox(l,.05,.14,.05,.12,.01,0,0,0,-.35)
  })
  add(mats.red,l=>pushCyl(l,.078,.075,.07,10,0,.13,0))
  add(mats.lug,l=>pushCyl(l,.235,.22,.16,12,0,-.28,0))
 }else if(kind==='compass'){
  add(mats.brass,l=>{
   pushCyl(l,.22,.18,.18,14,0,-.16,0)
   pushBox(l,.54,.04,.04,0,-.09,0)
   pushCyl(l,.26,.26,.04,14,0,-.09,0)
  })
  add(mats.cream,l=>pushCyl(l,.18,.18,.03,14,0,-.06,0))
  add(mats.crayfish,l=>pushBox(l,.035,.02,.24,0,-.04,0))
 }else if(kind==='lure'){
  add(mats.copper,l=>{
   pushSphere(l,.14,10,8,-.04,-.18,0,.85,1.85,.22)
  })
  add(mats.iron,l=>{
   pushCyl(l,.015,.015,.16,6,-.04,-.45,0)
   pushBox(l,.16,.03,.03,-.04,-.50,0)
  })
  add(mats.silver,l=>{
   pushCyl(l,.12,.12,.05,12,.15,-.16,.08,PI/2,0,.25)
   pushCyl(l,.02,.02,.18,6,.12,-.02,.05)
  })
  add(mats.cream,l=>pushCyl(l,.095,.095,.06,12,.15,-.16,.08,PI/2,0,.25))
 }else{
  add(mats.copper,l=>{
   pushCyl(l,.11,.11,.56,12,-.04,-.18,0,.18,0,.24)
  })
  add(mats.red,l=>{
   pushCyl(l,.118,.118,.10,12,-.04,-.18,0,.18,0,.24)
  })
  add(mats.brass,l=>{
   pushCyl(l,.12,.12,.07,12,.02,.07,.04,.18,0,.24)
   pushCyl(l,.12,.12,.07,12,-.10,-.43,-.04,.18,0,.24)
   pushCyl(l,.085,.085,.03,10,.19,-.04,.06,PI/2,0,0)
   pushCyl(l,.024,.024,.30,8,.19,-.24,.06)
   pushBox(l,.10,.05,.03,.24,-.32,.06)
   pushBox(l,.08,.04,.03,.23,-.37,.06)
  })
 }

 for(const [mat,list] of buckets){
  const m=finishParts(list,mat,disposables,true)
  if(m)g.add(m)
 }
 return g
}

// ── PASS 3 FULL CHAIN-STRIDER ART BUILDER ──
function buildChainStrider(kit){
 const {root}=kit
 const disposables=[]
 const host=new T.Group()
 host.name='chain-strider-painted'
 root.add(host)

 // Textures
 const texHullPlank=makePlankTex('#5c4734','#231912','rgba(35,24,15,0.22)',true)
 const texDeckPlank=makeDeckPlankTex('#745d45','#2b2016','rgba(44,32,20,0.18)')
 const texTarWood=makePlankTex('#27201a','#120e0b','rgba(12,9,6,0.34)',false)
 const texIronRed=makeIronRedTex()
 const texAwning=makeAwningTex()
 const texFoam=makeFoamTex()
 const texSignNormal=makeSignTex(false)
 const texSignBraked=makeSignTex(true)
 const texSmoke=makeSmokeTex()
 const texGlow=makeGlowTex()
 disposables.push(
  texHullPlank,texDeckPlank,texTarWood,texIronRed,texAwning,
  texFoam,texSignNormal,texSignBraked,texSmoke,texGlow
 )

 // Materials
 const mHullWood=new T.MeshStandardMaterial({map:texHullPlank,roughness:.82,metalness:.04})
 const mTarWood=new T.MeshStandardMaterial({map:texTarWood,roughness:.68,metalness:.06})
 const mWetEdge=new T.MeshStandardMaterial({map:texTarWood,color:0x4a3e33,roughness:.13,metalness:.14})
 const mDeckWood=new T.MeshStandardMaterial({map:texDeckPlank,roughness:.76,metalness:.04})
 const mVarnish=new T.MeshStandardMaterial({color:0xb87e3a,roughness:.24,metalness:.06})
 const mIronRed=new T.MeshStandardMaterial({map:texIronRed,roughness:.54,metalness:.36})
 const mDarkIron=new T.MeshStandardMaterial({color:0x2b3036,roughness:.44,metalness:.68})
 const mBrass=new T.MeshStandardMaterial({color:0xd8a84a,roughness:.24,metalness:.80})
 const mCopper=new T.MeshStandardMaterial({color:0xc46438,roughness:.28,metalness:.76})
 const mVerdigris=new T.MeshStandardMaterial({color:0x4f8c74,roughness:.56,metalness:.36})
 const mSilver=new T.MeshStandardMaterial({color:0xd6dce2,roughness:.22,metalness:.86})
 const mWeed=new T.MeshStandardMaterial({color:0x2c4b2d,roughness:.42,metalness:.04})
 const mCrayfish=new T.MeshStandardMaterial({color:0xc93524,roughness:.34,metalness:.10})
 const mGlass=new T.MeshStandardMaterial({color:0xa8d4e6,roughness:.12,metalness:.18})
 const mAwning=new T.MeshStandardMaterial({map:texAwning,roughness:.92,metalness:.01,side:T.DoubleSide})
 const mLuggage=new T.MeshStandardMaterial({color:0x6d4226,roughness:.72,metalness:.08})
 const mCream=new T.MeshStandardMaterial({color:0xebe0c8,roughness:.84,metalness:.02})
 const mLantern=new T.MeshStandardMaterial({color:0xffe4a8,emissive:0xffa030,emissiveIntensity:2.8,roughness:.2,metalness:.05})
 const mEmber=new T.MeshStandardMaterial({color:0xff7a26,emissive:0xff4408,emissiveIntensity:2.2,roughness:.4})
 const mHemp=new T.MeshStandardMaterial({color:0x9e8358,roughness:.90,metalness:.02})
 disposables.push(
  mHullWood,mTarWood,mWetEdge,mDeckWood,mVarnish,mIronRed,mDarkIron,
  mBrass,mCopper,mVerdigris,mSilver,mWeed,mCrayfish,mGlass,
  mAwning,mLuggage,mCream,mLantern,mEmber,mHemp
 )

 const pHull=[],pTar=[],pWet=[],pDeck=[],pVarnish=[],pRed=[],pIron=[],pBrass=[],pCopper=[],pLug=[],pCream=[],pLantern=[]

 // 1. TWIN 22-METRE RAKED TIMBER SCOW HULLS (clean raked bows + straight flush longitudinal oak deck!)
 const upperScow=[
  [-11.10,STRIDER_DECK_Y],[-10.55,.54],[10.55,.54],[11.10,STRIDER_DECK_Y]
 ]
 const wetBand=[
  [-10.72,.58],[-10.16,.20],[10.16,.20],[10.72,.58]
 ]
 const lowerTar=[
  [-10.28,.26],[-8.35,-1.05],[8.35,-1.05],[10.28,.26]
 ]

 for(const side of [-1,1]){
  const hx=side*STRIDER_HULL_X
  pHull.push(makeScowBandGeo(upperScow,STRIDER_HULL_W,hx))
  pWet.push(makeScowBandGeo(wetBand,STRIDER_HULL_W+.05,hx))
  pTar.push(makeScowBandGeo(lowerTar,STRIDER_HULL_W-.02,hx))

  // ONE continuous straight flush longitudinal-planked oak deck running -11.06..+11.06 (zero stair-step!)
  pushDeckBox(pDeck,STRIDER_HULL_W-.06,.09,22.12,hx,STRIDER_DECK_Y-.045,0)
  for(const end of [-1,1]){
   pushBox(pTar,STRIDER_HULL_W+.14,.20,.22,hx,STRIDER_DECK_Y-.01,end*11.08)
   pushBox(pTar,.22,.28,.44,hx+side*1.02,STRIDER_DECK_Y-.02,end*9.5)
   pushBox(pTar,.22,.28,.44,hx-side*1.02,STRIDER_DECK_Y-.02,end*9.5)
   pushCyl(pIron,.13,.16,.44,10,hx+side*.82,STRIDER_DECK_Y+.22,end*6.0)
   pushCyl(pBrass,.15,.15,.06,10,hx+side*.82,STRIDER_DECK_Y+.45,end*6.0)
   pushCyl(pIron,.13,.16,.44,10,hx-side*.82,STRIDER_DECK_Y+.22,end*6.0)
  }
  pushBox(pTar,.14,.16,22.0,hx+side*(STRIDER_HULL_W*.5+.06),STRIDER_DECK_Y-.12,0)
  pushBox(pTar,.14,.16,22.0,hx-side*(STRIDER_HULL_W*.5+.06),STRIDER_DECK_Y-.12,0)
  pushDeckBox(pDeck,.96,.12,10.6,hx+side*1.52,STRIDER_SKIRT_Y-.06,0)
  pushBox(pWet,.98,.26,10.6,hx+side*1.52,STRIDER_SKIRT_Y-.25,0)
  for(const z of [-4.8,-2.4,0,2.4,4.8]){
   pushBox(pTar,.18,.68,.18,hx+side*1.96,STRIDER_SKIRT_Y-.18,z)
   pushBox(pIron,.10,.06,.34,hx+side*1.92,STRIDER_SKIRT_Y+.03,z)
  }
  for(const z of [-9.2,-7.0,-4.8,4.8,7.0,9.2]){
   pushBox(pTar,.09,.96,.09,hx+side*.99,STRIDER_DECK_Y+.48,z)
   pushBox(pIron,.12,.06,.12,hx+side*.99,STRIDER_DECK_Y+.03,z)
  }
  pushBox(pTar,.09,.08,4.55,hx+side*.99,STRIDER_DECK_Y+.95,-7.0)
  pushBox(pTar,.09,.08,4.55,hx+side*.99,STRIDER_DECK_Y+.95,7.0)
  pushBox(pIron,.04,.04,4.55,hx+side*.99,STRIDER_DECK_Y+.52,-7.0)
  pushBox(pIron,.04,.04,4.55,hx+side*.99,STRIDER_DECK_Y+.52,7.0)
 }

 // 2. IRON-RED FORE & AFT HIGH-CLEARANCE TIE-BEAMS (y = 4.55 m) + SEATED KNEE BRACES + FAIRLEADS
 for(const z of [-6.8,6.8]){
  pushBox(pRed,9.8,.42,.48,0,4.55,z)
  pushBox(pIron,9.8,.08,.54,0,4.78,z)
  pushBox(pIron,9.8,.08,.54,0,4.32,z)
  for(const side of [-1,1]){
   pushBox(pRed,.30,3.58,.36,side*4.12,2.86,z,0,0,side*.17)
   // Properly angled diagonal knee brace seated cleanly from vertical pier into overhead tie-beam!
   pushBox(pRed,.22,2.10,.24,side*3.38,3.62,z,0,0,side*.76)
   pushBox(pIron,.56,.18,.56,side*4.42,STRIDER_DECK_Y+.09,z)
  }
  for(const sx of [-.26,.26])pushBox(pRed,.10,.92,.96,sx,4.55,z)
  pushCyl(pIron,.52,.52,.32,14,0,4.55,z,0,0,PI/2)
  pushCyl(pIron,.14,.14,.74,10,0,4.55,z,0,0,PI/2)
 }

 // 3. SOARING IRON-RED PARABOLIC TRUSS ARCH + OAK CLIMBABLE STAIR TREADS
 const segs=16
 for(const side of [-1,1]){
  for(let i=0;i<segs;i++){
   const x0=side*(STRIDER_ARCH_OUT-(STRIDER_ARCH_OUT-STRIDER_ARCH_IN)*i/segs)
   const x1=side*(STRIDER_ARCH_OUT-(STRIDER_ARCH_OUT-STRIDER_ARCH_IN)*(i+1)/segs)
   const y0=chainStriderArchY(abs(x0)),y1=chainStriderArchY(abs(x1))
   const mx=(x0+x1)/2,my=(y0+y1)/2
   const len=hypot(x1-x0,y1-y0),ang=atan2(y1-y0,x1-x0)
   for(const az of [-STRIDER_ARCH_HALF_Z+.15,STRIDER_ARCH_HALF_Z-.15]){
    pushBox(pRed,len+.09,.40,.34,mx,my-.09,az,0,0,ang)
    pushBox(pIron,len+.06,.06,.06,mx,my+.96,az,0,0,ang)
    if(i%3===0)pushCyl(pIron,.035,.035,1.02,6,x0,y0+.50,az)
    const iy0=y0-1.12,iy1=y1-1.12
    if(iy0>1.35&&iy1>1.35){
     pushBox(pRed,len+.07,.24,.22,mx,(iy0+iy1)/2,az,0,0,ang)
     if(i%2===0)pushBox(pIron,.15,1.12,.18,x0,(y0+iy0)/2,az,0,0,ang)
    }
   }
   pushDeckBox(pDeck,abs(x1-x0)+.18,.11,STRIDER_ARCH_HALF_Z*1.84,mx,my-.055,0)
   if(i%2===0)pushBox(pIron,.18,.18,STRIDER_ARCH_HALF_Z*2.04,x0,y0-.24,0)
  }
 }

 // 4. ELEVATED OPEN-AIR CROWN PULPIT (y = 8.96 m) + CAPTAIN PHINEAS'S TRANSIT + BRAKE/CLUTCH GEAR
 pushDeckBox(pDeck,3.55,.18,STRIDER_ARCH_HALF_Z*2,0,STRIDER_CROWN_Y-.09,0)
 pushBox(pRed,3.72,.20,STRIDER_ARCH_HALF_Z*2+.16,0,STRIDER_CROWN_Y-.26,0)
 for(const sx of [-1.68,1.68])pushBox(pIron,.08,.08,STRIDER_ARCH_HALF_Z*2,sx,STRIDER_CROWN_Y+1.02,0)
 for(const sz of [-STRIDER_ARCH_HALF_Z+.06,STRIDER_ARCH_HALF_Z-.06]){
  pushBox(pIron,3.44,.08,.08,0,STRIDER_CROWN_Y+1.02,sz)
  pushBox(pIron,3.44,.04,.04,0,STRIDER_CROWN_Y+.54,sz)
  for(const sx of [-1.68,-.56,.56,1.68])pushCyl(pIron,.04,.04,1.04,6,sx,STRIDER_CROWN_Y+.52,sz)
 }
 for(let i=0;i<3;i++){
  const a=i*PI*2/3+.3
  pushBox(pVarnish,.05,1.28,.05,sin(a)*.22,STRIDER_CROWN_Y+.60,1.82+cos(a)*.22,cos(a)*.26,0,-sin(a)*.26)
 }
 pushCyl(pBrass,.14,.14,.08,10,0,STRIDER_CROWN_Y+1.22,1.82)
 pushCyl(pBrass,.055,.065,.54,10,0,STRIDER_CROWN_Y+1.36,1.86,PI/2,0,0)
 for(const sx of [-1.62,1.62]){
  pushCyl(pBrass,.12,.14,.08,8,sx,STRIDER_CROWN_Y+1.10,2.24)
  pushCyl(pLantern,.10,.10,.24,8,sx,STRIDER_CROWN_Y+1.26,2.24)
  pushCyl(pBrass,.14,.04,.10,8,sx,STRIDER_CROWN_Y+1.42,2.24)
 }
 pushBox(pRed,.26,.94,.42,1.22,STRIDER_CROWN_Y+.47,.18)
 pushBox(pIron,.24,.46,.76,-1.22,STRIDER_CROWN_Y+.23,.18)

 // 5. TWIN IRON-RED A-FRAME WHEEL PIERS & FORGED HORIZONTAL AXLE (y = 5.15 m)
 pushCyl(pIron,.23,.23,9.2,12,0,W_Y,0,0,0,PI/2)
 for(const side of [-1,1]){
  pushBox(pRed,.46,4.15,.54,side*3.85,3.12,-1.12,.26,0,0)
  pushBox(pRed,.46,4.15,.54,side*3.85,3.12,1.12,-.26,0,0)
  pushBox(pIron,.70,.56,.98,side*3.85,W_Y,0)
  pushCyl(pBrass,.12,.12,.18,8,side*3.85,W_Y+.34,0)
 }

 // 6. STARBOARD GALLEY UNDER DRAPED, FLAPPING SCALLOPED STRIPED AWNING (z = -6.25..-2.65)
 for(const ax of [3.26,5.34]){
  for(const az of [-6.25,-2.65])pushCyl(pIron,.045,.05,2.42,6,ax,STRIDER_DECK_Y+1.21,az)
 }
 pushBox(pTar,.08,.08,3.76,3.26,STRIDER_DECK_Y+2.42,-4.45)
 pushBox(pTar,.08,.08,3.76,5.34,STRIDER_DECK_Y+2.18,-4.45)
 pushBox(pTar,2.16,.08,.08,4.30,STRIDER_DECK_Y+2.30,-6.25,0,0,-.11)
 pushBox(pTar,2.16,.08,.08,4.30,STRIDER_DECK_Y+2.30,-2.65,0,0,-.11)

 const awW=2.46,awL=3.96
 const roofGeo=new T.PlaneGeometry(awW,awL,10,14)
 roofGeo.rotateX(-PI/2)
 const rPos=roofGeo.attributes.position,rUv=roofGeo.attributes.uv
 const roofRestY=new Float32Array(rPos.count)
 const roofRipple=new Float32Array(rPos.count)
 for(let i=0;i<rPos.count;i++){
  const lx=rPos.getX(i),lz=rPos.getZ(i)
  const ux=(lx/awW)+.5
  const uz=(lz/awL)+.5
  const slopeY=(.5-ux)*.26
  const catSag=-.12*sin(ux*PI)*(1-.18*cos(uz*PI*2))
  const eaveDrop=(ux<.08||ux>.92)?-.05:0
  const y=slopeY+catSag+eaveDrop
  rPos.setY(i,y)
  rUv.setXY(i,uz*2.0,ux)
  roofRestY[i]=y
  roofRipple[i]=sin(ux*PI)*(.55+.45*sin(uz*PI))
 }
 roofGeo.computeVertexNormals()
 const awningRoof=new T.Mesh(roofGeo,mAwning)
 awningRoof.position.set(4.30,STRIDER_DECK_Y+2.34,-4.45)
 awningRoof.castShadow=true;awningRoof.receiveShadow=true
 host.add(awningRoof);disposables.push(roofGeo)

 const skirtList=[]
 const addSkirt=(len,drop,scallops,amp,uRep,px,py,pz,ry,rz=0,phaseOff=0)=>{
  const sk=makeScallopSkirtGeo(len,drop,scallops,amp,uRep)
  const m=new T.Mesh(sk.geo,mAwning)
  m.position.set(px,py,pz);m.rotation.set(0,ry,rz)
  m.castShadow=true
  host.add(m);disposables.push(sk.geo)
  skirtList.push({...sk,phaseOff,len})
 }
 addSkirt(awL,.32,8,.16,2.0,5.52,STRIDER_DECK_Y+2.17,-4.45,PI/2,0,0)
 addSkirt(awL,.26,8,.13,2.0,3.08,STRIDER_DECK_Y+2.42,-4.45,-PI/2,0,1.7)
 addSkirt(awW,.30,5,.15,1.25,4.30,STRIDER_DECK_Y+2.29,-2.48,0,-.105,.9)
 addSkirt(awW,.30,5,.15,1.25,4.30,STRIDER_DECK_Y+2.29,-6.42,PI,.105,2.4)

 // Cast-iron woodstove + glowing firebox + copper Landfall Chowder cauldron + clean connected stovepipe!
 pushBox(pIron,.66,.74,.78,4.96,STRIDER_DECK_Y+.37,-4.65)
 const ember=new T.Mesh(new T.BoxGeometry(.05,.18,.28),mEmber)
 ember.position.set(4.62,STRIDER_DECK_Y+.34,-4.65)
 host.add(ember);disposables.push(ember.geometry)
 pushCyl(pCopper,.27,.23,.36,12,4.96,STRIDER_DECK_Y+.92,-4.65)
 pushCyl(pBrass,.29,.29,.04,12,4.96,STRIDER_DECK_Y+1.08,-4.65)
 // Stovepipe elbows cleanly BELOW the scalloped awning skirt (y = +1.56) out to x = 5.74, then rises unbroken!
 pushCyl(pIron,.09,.09,.88,10,5.08,STRIDER_DECK_Y+1.16,-4.65)
 pushSphere(pIron,.105,8,6,5.08,STRIDER_DECK_Y+1.56,-4.65)
 pushCyl(pIron,.09,.09,.68,10,5.41,STRIDER_DECK_Y+1.56,-4.65,0,0,-PI/2)
 pushSphere(pIron,.105,8,6,5.74,STRIDER_DECK_Y+1.56,-4.65)
 pushCyl(pIron,.10,.10,2.58,10,5.74,STRIDER_DECK_Y+2.85,-4.65)
 pushCyl(pIron,.19,.04,.16,10,5.74,STRIDER_DECK_Y+4.18,-4.65)
 for(let i=0;i<4;i++)pushCyl(pCream,.065,.065,.54,7,5.04,STRIDER_DECK_Y+.08+(i%2)*.11,-5.68+floor(i/2)*.14,0,0,PI/2)
 pushBox(pDeck,.52,.07,1.10,3.55,STRIDER_DECK_Y+.82,-3.35)
 pushBox(pTar,.07,.82,.07,3.34,STRIDER_DECK_Y+.41,-3.80)
 pushBox(pTar,.07,.82,.07,3.34,STRIDER_DECK_Y+.41,-2.90)
 pushCyl(pCream,.10,.07,.09,8,3.55,STRIDER_DECK_Y+.90,-3.15)
 pushCyl(pCream,.10,.07,.09,8,3.55,STRIDER_DECK_Y+.90,-3.55)

 // 7. GIDEON'S IRON-RED SNAG-DAVIT CRANE, SPINNING CAPSTAN & SEPARATE WET CATCH-TRAY (zero overlap!)
 const CAP_X=3.66,CAP_Z=6.38
 pushCyl(pIron,.38,.42,.12,10,CAP_X,STRIDER_DECK_Y+.06,CAP_Z)
 const capstanPivot=new T.Group()
 capstanPivot.position.set(CAP_X,STRIDER_DECK_Y+.12,CAP_Z)
 const capIron=[],capWood=[],capBrass=[]
 pushCyl(capIron,.26,.32,.80,10,0,.40,0)
 pushCyl(capBrass,.29,.29,.08,10,0,.82,0)
 pushBox(capWood,1.12,.08,.08,0,.68,0)
 pushBox(capWood,.08,.08,1.12,0,.68,0)
 for(const [parts,mat] of [[capIron,mDarkIron],[capWood,mVarnish],[capBrass,mBrass]]){
  const cm=finishParts(parts,mat,disposables)
  if(cm)capstanPivot.add(cm)
 }
 host.add(capstanPivot)

 // Curved/angled iron-red Snag-Davit Crane bolted at (3.26, 5.62), booming cleanly over canal to (2.46, 3.52, 5.32)!
 const MAST_X=3.26,MAST_Z=5.62
 const DAVIT_X=2.46,DAVIT_Y=3.52,DAVIT_Z=5.32
 pushBox(pIron,.44,.14,.46,MAST_X,STRIDER_DECK_Y+.07,MAST_Z)
 pushCyl(pRed,.10,.13,1.98,10,MAST_X,STRIDER_DECK_Y+1.04,MAST_Z)
 // Boom cylinder computed straight from mast top (MAST_X, 3.04, MAST_Z) to sheave (DAVIT_X, DAVIT_Y, DAVIT_Z)
 const boomFrom=new T.Vector3(MAST_X,STRIDER_DECK_Y+1.84,MAST_Z)
 const boomTo=new T.Vector3(DAVIT_X,DAVIT_Y,DAVIT_Z)
 const boomVec=boomTo.clone().sub(boomFrom)
 const boomMesh=new T.Mesh(new T.CylinderGeometry(.085,.105,boomVec.length()+.14,10),mIronRed)
 boomMesh.position.copy(boomFrom).addScaledVector(boomVec,.5)
 boomMesh.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),boomVec.clone().normalize())
 boomMesh.castShadow=true;boomMesh.receiveShadow=true
 host.add(boomMesh);disposables.push(boomMesh.geometry)
 // Diagonal iron gusset brace cleanly supporting the boom
 const gusFrom=new T.Vector3(MAST_X,STRIDER_DECK_Y+1.26,MAST_Z)
 const gusTo=new T.Vector3((MAST_X+DAVIT_X)*.5,STRIDER_DECK_Y+2.08,(MAST_Z+DAVIT_Z)*.5)
 const gusVec=gusTo.clone().sub(gusFrom)
 const gusMesh=new T.Mesh(new T.BoxGeometry(.07,gusVec.length(),.07),mDarkIron)
 gusMesh.position.copy(gusFrom).addScaledVector(gusVec,.5)
 gusMesh.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),gusVec.clone().normalize())
 host.add(gusMesh);disposables.push(gusMesh.geometry)
 // Sheave cheek plates & gleaming brass pulley at davit tip
 pushBox(pRed,.16,.30,.24,DAVIT_X,DAVIT_Y+.02,DAVIT_Z)
 pushCyl(pBrass,.15,.15,.10,12,DAVIT_X,DAVIT_Y-.04,DAVIT_Z,PI/2,0,0)

 // Wet slotted oak catch-tray placed cleanly aft of davit mast (z = 4.78, zero intersection!)
 const TRAY_X=3.54,TRAY_Z=4.78
 pushBox(pWet,.70,.08,.88,TRAY_X,STRIDER_DECK_Y+.54,TRAY_Z)
 pushBox(pTar,.74,.11,.06,TRAY_X,STRIDER_DECK_Y+.59,TRAY_Z-.43)
 pushBox(pTar,.74,.11,.06,TRAY_X,STRIDER_DECK_Y+.59,TRAY_Z+.43)
 pushBox(pTar,.06,.11,.88,TRAY_X+.34,STRIDER_DECK_Y+.59,TRAY_Z)
 for(const lx of [TRAY_X-.28,TRAY_X+.28])for(const lz of [TRAY_Z-.36,TRAY_Z+.36]){
  pushBox(pRed,.065,.54,.065,lx,STRIDER_DECK_Y+.27,lz)
 }

 // Taut diagonal hemp hauling line from capstan drum up to davit sheave
 const haulFrom=new T.Vector3(CAP_X,STRIDER_DECK_Y+.58,CAP_Z)
 const haulTo=new T.Vector3(DAVIT_X,DAVIT_Y-.04,DAVIT_Z)
 const haulVec=haulTo.clone().sub(haulFrom)
 const haulLen=haulVec.length()
 const haulLine=new T.Mesh(new T.CylinderGeometry(.022,.022,haulLen,6),mHemp)
 haulLine.position.copy(haulFrom).addScaledVector(haulVec,.5)
 haulLine.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),haulVec.clone().normalize())
 host.add(haulLine);disposables.push(haulLine.geometry)

 // Dynamic vertical drop-line from davit sheave down to the live bottom snag hook
 const dropLineGeo=new T.CylinderGeometry(.022,.022,1,6)
 const dropLine=new T.Mesh(dropLineGeo,mHemp)
 host.add(dropLine);disposables.push(dropLineGeo)

 // All 9 distinct 3D bottom snags (swapped live via chainStriderSnagAt!)
 const snagMats={
  iron:mDarkIron,lug:mLuggage,cream:mCream,brass:mBrass,copper:mCopper,
  verdigris:mVerdigris,silver:mSilver,weed:mWeed,crayfish:mCrayfish,
  glass:mGlass,lantern:mLantern,red:mIronRed
 }
 const snagHolder=new T.Group()
 snagHolder.position.set(DAVIT_X,STRIDER_DECK_Y+1.08,DAVIT_Z)
 const snagMeshes=STRIDER_SNAGS.map((sn,idx)=>{
  const m=buildSnagProp(sn.kind,snagMats,disposables)
  m.visible=idx===0
  snagHolder.add(m)
  return m
 })
 host.add(snagHolder)

 // Gideon's red-lead paint pot & tallow grease bucket (neatly aft of catch-tray!)
 pushCyl(pRed,.16,.14,.28,10,3.52,STRIDER_DECK_Y+.14,4.02)
 pushCyl(pCream,.14,.14,.04,10,3.52,STRIDER_DECK_Y+.28,4.02)
 pushCyl(pTar,.18,.15,.32,10,3.54,STRIDER_DECK_Y+.16,3.58)
 pushCyl(pVarnish,.025,.025,1.24,6,3.54,STRIDER_DECK_Y+.72,3.58,.22,0,-.18)

 // 8. PORT DECK VISUAL COMEDY: BEATRICE'S LEDGER DESK + 4 LASHED SUITCASES + TOBY'S NEVER-USED GANGPLANK
 pushBox(pVarnish,.62,.06,1.18,-3.52,STRIDER_DECK_Y+.86,4.25)
 pushBox(pTar,.06,.86,.06,-3.28,STRIDER_DECK_Y+.43,3.74)
 pushBox(pTar,.06,.86,.06,-3.28,STRIDER_DECK_Y+.43,4.76)
 pushBox(pTar,.06,.86,.06,-3.76,STRIDER_DECK_Y+.43,3.74)
 pushBox(pTar,.06,.86,.06,-3.76,STRIDER_DECK_Y+.43,4.76)
 for(let i=0;i<11;i++){
  pushBox(i%2?pLug:pRed,.28,.055,.36,-3.50+(i%3)*.02,STRIDER_DECK_Y+.91+i*.056,4.52)
 }
 pushBox(pCream,.32,.02,.42,-3.50,STRIDER_DECK_Y+.90,3.94)
 pushCyl(pIron,.04,.05,.08,8,-3.38,STRIDER_DECK_Y+.92,3.76)

 const bags=[
  {z:2.95,w:.32,h:.56,d:.68,p:pLug},
  {z:3.72,w:.28,h:.48,d:.58,p:pRed},
  {z:4.45,w:.34,h:.60,d:.72,p:pLug},
  {z:5.22,w:.26,h:.44,d:.56,p:pCream}
 ]
 for(const b of bags){
  pushBox(b.p,b.w,b.h,b.d,-5.12,STRIDER_DECK_Y+b.h*.5,b.z)
  pushBox(pTar,b.w+.04,b.h+.03,.05,-5.12,STRIDER_DECK_Y+b.h*.5,b.z-b.d*.26)
  pushBox(pTar,b.w+.04,b.h+.03,.05,-5.12,STRIDER_DECK_Y+b.h*.5,b.z+b.d*.26)
  pushBox(pBrass,.06,.09,.08,-4.95,STRIDER_DECK_Y+b.h*.5,b.z-b.d*.26)
  pushBox(pBrass,.06,.09,.08,-4.95,STRIDER_DECK_Y+b.h*.5,b.z+b.d*.26)
 }

 pushBox(pVarnish,.62,.09,3.35,-5.00,STRIDER_DECK_Y+.36,-3.35,0,0,.42)
 for(let cz=-4.75;cz<=-1.95;cz+=.40){
  pushBox(pBrass,.58,.04,.06,-4.98,STRIDER_DECK_Y+.42,cz,0,0,.42)
 }
 pushCyl(pRed,.24,.24,.18,10,-3.60,STRIDER_DECK_Y+.09,-5.10)
 pushCyl(pCream,.20,.20,.14,10,-3.60,STRIDER_DECK_Y+.25,-5.10)

 // 9. TALL 17.5-METRE SIGNAL MAST (readable at 300+ m!) + CROSSTREE + WARM LANTERN
 const mastZ=-1.95,mastBase=STRIDER_CROWN_Y,mastH=8.6
 pushCyl(pRed,.09,.15,mastH,10,0,mastBase+mastH*.5,mastZ)
 pushCyl(pBrass,.16,.16,.24,10,0,mastBase+mastH+.12,mastZ)
 pushBox(pTar,3.8,.11,.12,0,14.30,mastZ)
 for(const sx of [-1.62,1.62]){
  const dy=5.34,dx=sx,len=hypot(dx,dy)
  pushCyl(pIron,.025,.025,len,6,sx*.5,mastBase+dy*.5,mastZ,0,0,atan2(dx,dy))
 }
 pushCyl(pBrass,.22,.26,.12,10,1.45,14.08,mastZ)
 pushCyl(pLantern,.22,.22,.46,10,1.45,13.78,mastZ)
 pushCyl(pBrass,.26,.18,.14,10,1.45,13.48,mastZ)
 const mGlow=new T.MeshBasicMaterial({
  map:texGlow,transparent:true,opacity:.72,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide
 })
 disposables.push(mGlow)
 const glowPlaneA=new T.Mesh(new T.PlaneGeometry(3.4,3.4),mGlow)
 glowPlaneA.position.set(1.45,13.78,mastZ)
 const glowPlaneB=new T.Mesh(new T.PlaneGeometry(3.4,3.4),mGlow)
 glowPlaneB.position.set(1.45,13.78,mastZ);glowPlaneB.rotation.y=PI/2
 host.add(glowPlaneA,glowPlaneB);disposables.push(glowPlaneA.geometry,glowPlaneB.geometry)

 // 10. FLUTTERING 4.2-METRE IRON-RED & CREAM PENNANT FLAG
 const flagSegs=6,flagW=4.2,flagH=1.25
 const flagGeo=new T.PlaneGeometry(flagW,flagH,flagSegs,2)
 flagGeo.translate(flagW*.5,0,0)
 const flagBaseX=new Float32Array(flagGeo.attributes.position.count)
 const flagBaseY=new Float32Array(flagGeo.attributes.position.count)
 for(let i=0;i<flagGeo.attributes.position.count;i++){
  const fx=flagGeo.attributes.position.getX(i),fy=flagGeo.attributes.position.getY(i)
  const tFrac=fx/flagW
  flagGeo.attributes.position.setY(i,fy*(1-tFrac*.42))
  flagBaseX[i]=fx;flagBaseY[i]=flagGeo.attributes.position.getY(i)
 }
 const flagMesh=new T.Mesh(flagGeo,mAwning)
 flagMesh.position.set(.08,16.55,mastZ)
 flagMesh.castShadow=true
 host.add(flagMesh);disposables.push(flagGeo)

 // 11. DOUBLE-SIDED "ARRIVING TUESDAY" BOW SIGNBOARD (swaps texture when braked!)
 const mSign=new T.MeshStandardMaterial({map:texSignNormal,roughness:.78,metalness:.03})
 disposables.push(mSign)
 const signFrame=new T.Group()
 signFrame.position.set(-4.25,3.32,7.38)
 signFrame.rotation.y=.08
 const signBack=new T.Mesh(new T.BoxGeometry(2.44,1.26,.08),mTarWood)
 const signFrontFace=new T.Mesh(new T.PlaneGeometry(2.32,1.16),mSign)
 signFrontFace.position.z=.045
 const signRearFace=new T.Mesh(new T.PlaneGeometry(2.32,1.16),mSign)
 signRearFace.position.z=-.045;signRearFace.rotation.y=PI
 signFrame.add(signBack,signFrontFace,signRearFace)
 host.add(signFrame)
 disposables.push(signBack.geometry,signFrontFace.geometry,signRearFace.geometry)
 pushBox(pIron,.08,.62,.08,-4.95,4.16,7.10,.58,0,0)
 pushBox(pIron,.08,.62,.08,-3.55,4.16,7.10,.58,0,0)

 // Merge all static material batches
 for(const [parts,mat] of [
  [pHull,mHullWood],[pTar,mTarWood],[pWet,mWetEdge],[pDeck,mDeckWood],
  [pVarnish,mVarnish],[pRed,mIronRed],[pIron,mDarkIron],[pBrass,mBrass],
  [pCopper,mCopper],[pLug,mLuggage],[pCream,mCream],[pLantern,mLantern]
 ]){
  const mesh=finishParts(parts,mat,disposables)
  if(mesh)host.add(mesh)
 }

 // 12. LIVE ROTATING 6.7-METRE IRON-RED SPOKED CHAIN-WHEEL
 const wheelPivot=new T.Group()
 wheelPivot.position.set(0,W_Y,0)
 host.add(wheelPivot)
 const wRed=[],wIron=[],wBrass=[]
 const rimSegs=24
 for(let i=0;i<rimSegs;i++){
  const a0=(i/rimSegs)*PI*2,a1=((i+1)/rimSegs)*PI*2,am=(a0+a1)/2
  const segL=2*STRIDER_WHEEL_R*sin(PI/rimSegs)+.12
  const cy=sin(am)*STRIDER_WHEEL_R,cz=cos(am)*STRIDER_WHEEL_R
  const rimRx=atan2(-cos(am),-sin(am))
  for(const rx of [-.58,.58])pushBox(wRed,.28,.42,segL,rx,cy,cz,rimRx,0,0)
  pushCyl(wIron,.10,.10,1.38,8,0,cy,cz,0,0,PI/2)
  if(i%2===0)pushCyl(wBrass,.06,.06,1.46,6,0,sin(am)*(STRIDER_WHEEL_R-.14),cos(am)*(STRIDER_WHEEL_R-.14),0,0,PI/2)
 }
 for(let i=0;i<12;i++){
  const a=(i/12)*PI*2
  const cy=sin(a)*STRIDER_WHEEL_R*.5,cz=cos(a)*STRIDER_WHEEL_R*.5
  for(const rx of [-.56,.56])pushBox(wRed,.15,.22,STRIDER_WHEEL_R,rx,cy,cz,-a,0,0)
 }
 pushCyl(wIron,.82,.82,1.62,14,0,0,0,0,0,PI/2)
 pushCyl(wRed,.92,.92,.22,14,-.68,0,0,0,0,PI/2)
 pushCyl(wRed,.92,.92,.22,14,.68,0,0,0,0,PI/2)
 for(const [parts,mat] of [[wRed,mIronRed],[wIron,mDarkIron],[wBrass,mBrass]]){
  const m=finishParts(parts,mat,disposables)
  if(m)wheelPivot.add(m)
 }

 // 13. ANIMATED CROWN BRAKE WHEEL, DOG-CLUTCH LEVER & CLAMPING BRAKE-SHOE
 const brakeWheel=new T.Group()
 brakeWheel.position.set(1.38,STRIDER_CROWN_Y+.96,.18)
 const bwParts=[]
 for(let i=0;i<12;i++){
  const a=(i/12)*PI*2,cy=sin(a)*.48,cz=cos(a)*.48
  pushBox(bwParts,.08,.09,.28,0,cy,cz,atan2(-cos(a),-sin(a)),0,0)
  if(i%2===0)pushBox(bwParts,.06,.07,.48,0,cy*.5,cz*.5,-a,0,0)
 }
 pushCyl(bwParts,.12,.12,.18,8,0,0,0,0,0,PI/2)
 const bwMesh=finishParts(bwParts,mIronRed,disposables)
 if(bwMesh)brakeWheel.add(bwMesh)
 host.add(brakeWheel)

 const clutchLever=new T.Group()
 clutchLever.position.set(-1.22,STRIDER_CROWN_Y+.38,.18)
 const clBar=new T.Mesh(new T.CylinderGeometry(.035,.045,1.08,8),mIronRed)
 clBar.position.y=.52
 const clKnob=new T.Mesh(new T.SphereGeometry(.09,10,8),mBrass)
 clKnob.position.y=1.08
 clutchLever.add(clBar,clKnob)
 host.add(clutchLever)
 disposables.push(clBar.geometry,clKnob.geometry)

 const brakeShoe=new T.Mesh(new T.BoxGeometry(1.42,.26,.92),mIronRed)
 brakeShoe.position.set(0,W_Y+STRIDER_WHEEL_R+.52,0)
 host.add(brakeShoe);disposables.push(brakeShoe.geometry)

 // 14. ARTICULATED WET MOVING IRON CHAIN LINKS (1 InstancedMesh)
 const N_LINKS=102
 const LINK_PITCH=CHAIN_TOTAL/N_LINKS
 const linkGeo=makeChainLinkGeo()
 const mWetChain=new T.MeshStandardMaterial({color:0xffffff,roughness:.17,metalness:.84})
 const chainInst=new T.InstancedMesh(linkGeo,mWetChain,N_LINKS)
 chainInst.castShadow=true;chainInst.receiveShadow=false
 chainInst.frustumCulled=false
 host.add(chainInst)
 disposables.push(linkGeo,mWetChain)

 // 15. DELICATE SPARKLING WATER DRIPS FALLING FROM RISING WET CHAIN, WHEEL RIM & WET SNAG
 const N_DRIPS=52
 const dripGeo=new T.BoxGeometry(.013,.12,.013)
 const mDrip=new T.MeshBasicMaterial({color:0xdaf0ff,transparent:true,opacity:.44,depthWrite:false})
 const dripInst=new T.InstancedMesh(dripGeo,mDrip,N_DRIPS)
 dripInst.frustumCulled=false
 host.add(dripInst)
 disposables.push(dripGeo,mDrip)

 // 16. SOFT LACY WATERLINE BOW-WAVE WHITEWATER APRONS (blending seamlessly into g.trails.pass foam!)
 const foamCollarGeo=makeBowFoamCollarGeo()
 const mBowFoam=new T.MeshBasicMaterial({
  map:texFoam,color:0xf2fbff,transparent:true,opacity:.68,depthWrite:false,side:T.DoubleSide
 })
 const bowFoamL=new T.Mesh(foamCollarGeo,mBowFoam)
 const bowFoamR=new T.Mesh(foamCollarGeo,mBowFoam)
 bowFoamL.renderOrder=2;bowFoamR.renderOrder=2
 host.add(bowFoamL,bowFoamR)
 disposables.push(foamCollarGeo,mBowFoam)

 // 17. TALL RISING PLUME OF COOK SMOKE FROM MAUDIE'S GALLEY STOVEPIPE (readable at 300+ m!)
 const N_SMOKE=18
 const smokeGeo=new T.PlaneGeometry(1,1)
 const mSmoke=new T.MeshBasicMaterial({
  map:texSmoke,transparent:true,opacity:.56,depthWrite:false,side:T.DoubleSide
 })
 const smokeInst=new T.InstancedMesh(smokeGeo,mSmoke,N_SMOKE)
 smokeInst.frustumCulled=false
 host.add(smokeInst)
 disposables.push(smokeGeo,mSmoke)

 // 18. FIXED-WORLD TARRED BARREL CHANNEL BUOYS WITH IRON-RED BANDS
 const buoySpecs=chainStriderBuoys()
 const buoyGroup=new T.Group()
 buoyGroup.name='chain-strider-buoys'
 const buoyGeoBody=new T.CylinderGeometry(.62,.62,1.35,10)
 const buoyGeoBand=new T.CylinderGeometry(.64,.64,.34,10)
 const buoyGeoMast=new T.CylinderGeometry(.06,.06,2.45,6)
 const buoyGeoFlag=new T.BoxGeometry(.64,.48,.07)
 disposables.push(buoyGeoBody,buoyGeoBand,buoyGeoMast,buoyGeoFlag)
 const buoyNodes=[]
 for(const b of buoySpecs){
  const bg=new T.Group()
  const body=new T.Mesh(buoyGeoBody,mTarWood);body.position.y=.35
  const band=new T.Mesh(buoyGeoBand,mIronRed);band.position.y=.48
  const mast=new T.Mesh(buoyGeoMast,mDarkIron);mast.position.y=1.55
  const flag=new T.Mesh(buoyGeoFlag,b.end?mIronRed:mCream);flag.position.set(.32,2.52,0)
  bg.add(body,band,mast,flag)
  bg.position.set(b.x,0,b.z)
  buoyGroup.add(bg)
  buoyNodes.push({g:bg,z:b.z})
 }
 kit.scene.add(buoyGroup)

 // Warm night lights (mast signal lantern + galley hearth + crown pulpit)
 if(kit.lights){
  kit.lights.push(
   {x:1.45,y:13.78,z:mastZ,r:28,power:16,colour:0xffb255,on:g=>1-.55*(g?.day??1)},
   {x:4.40,y:2.85,z:-4.45,r:14,power:10,colour:0xff9c48,on:g=>1-.65*(g?.day??1)},
   {x:0,y:STRIDER_CROWN_Y+1.4,z:2.1,r:14,power:8,colour:0xffb45c,on:g=>1-.70*(g?.day??1)}
  )
 }

 // Scratch math objects (zero per-frame heap allocations!)
 const dummy=new T.Object3D()
 const samplePt={y:0,z:0,ty:0,tz:1}
 const cWet=new T.Color(0x3a414a),cLead=new T.Color(0xe6dec8)
 const lineVec=new T.Vector3(),upVec=new T.Vector3(0,1,0)
 let lastSignBraked=false
 let lastYaw=PI
 let lastCreakAt=-999,lastCaptionAt=-999
 let lastSnagCranks=-1
 let brakeVisual=0

 const prevTurn=kit.turn
 kit.turn=env=>{
  prevTurn?.(env)
  const {t,dt=0.016,g,state,d,camera,night=0}=env
  const wTime=g?.w?.time??t
  const sState=state?.state??g?.w?.province?.sites?.state
  const pose=chainStriderPose(wTime,sState)
  const speed=abs(pose.vz)
  if(speed>.02)lastYaw=pose.vz>0?PI:0
  const risingSign=pose.dir>=0?1:-1

  // 1. Exact 1:1 turning 6.7 m iron-red spoked wheel
  wheelPivot.rotation.x=-pose.wheelAngle

  // 2. Crown brake wheel, dog-clutch lever, clamping brake shoe & signboard swap
  const targetBrake=pose.braked?1:0
  brakeVisual+=(targetBrake-brakeVisual)*min(1,dt*6)
  brakeWheel.rotation.x=brakeVisual*PI*1.5
  clutchLever.rotation.x=-.35+brakeVisual*.78
  brakeShoe.position.y=W_Y+STRIDER_WHEEL_R+.52-brakeVisual*.38
  if(pose.braked!==lastSignBraked){
   lastSignBraked=pose.braked
   mSign.map=pose.braked?texSignBraked:texSignNormal
   mSign.needsUpdate=true
  }

  // 3. Articulated wet moving iron links (1:1 roll with wheel, including Gideon's white-lead link #1408)
  const pairPitch=LINK_PITCH*2
  const shift=((pose.signedTravel%pairPitch)+pairPitch)%pairPitch
  const baseIdx=floor(pose.signedTravel/LINK_PITCH)
  for(let i=0;i<N_LINKS;i++){
   let s=i*LINK_PITCH+shift
   if(s>=CHAIN_TOTAL)s-=CHAIN_TOTAL
   sampleChainYZ(s,samplePt)
   const rx=atan2(-samplePt.ty,samplePt.tz)
   dummy.position.set(0,samplePt.y,samplePt.z)
   dummy.rotation.set(rx,0,(i&1)?PI/2:0,'XYZ')
   dummy.scale.set(1,1,1)
   dummy.updateMatrix()
   chainInst.setMatrixAt(i,dummy.matrix)
   const globalLink=baseIdx-i
   const is1408=((globalLink%120)+120)%120===0
   chainInst.setColorAt(i,is1408?cLead:cWet)
  }
  chainInst.instanceMatrix.needsUpdate=true
  if(chainInst.instanceColor)chainInst.instanceColor.needsUpdate=true

  // 4. Gideon's Live Snag-Davit: swap active bottom snag, animate wet hoist out of canal & spin capstan!
  const snagInfo=chainStriderSnagAt(wTime,sState)
  for(let i=0;i<snagMeshes.length;i++)snagMeshes[i].visible=(i===snagInfo.index)
  const liftEase=1-(1-snagInfo.lift)*(1-snagInfo.lift)
  const hangY=-.25+(STRIDER_DECK_Y+1.16+.25)*liftEase
  const swayX=sin(t*1.65)*.07*(.35+.65*liftEase)
  const swayZ=cos(t*1.35)*.05*(.35+.65*liftEase)
  const snagX=DAVIT_X+.14*liftEase+swayX
  const snagZ=DAVIT_Z+swayZ
  snagHolder.position.set(snagX,hangY,snagZ)
  snagHolder.rotation.set(swayZ*1.1,t*.42+snagInfo.index*1.1,-swayX*1.2)
  const topY=DAVIT_Y-.08,botY=hangY+.22
  lineVec.set(snagX-DAVIT_X,botY-topY,snagZ-DAVIT_Z)
  const dropLen=max(.08,lineVec.length())
  dropLine.position.set((DAVIT_X+snagX)*.5,(topY+botY)*.5,(DAVIT_Z+snagZ)*.5)
  dropLine.scale.set(1,dropLen,1)
  dropLine.quaternion.setFromUnitVectors(upVec,lineVec.multiplyScalar(1/dropLen))
  if(snagInfo.lift<1){
   capstanPivot.rotation.y=snagInfo.cranks*2.1+snagInfo.lift*PI*3.5
  }else{
   capstanPivot.rotation.y=snagInfo.cranks*2.1
  }
  if(snagInfo.cranks!==lastSnagCranks){
   if(lastSnagCranks>=0&&g?.sound&&(!d||d<110)){
    g.sound.emit('splash',{at:{x:pose.x+DAVIT_X,y:.5,z:pose.z+DAVIT_Z},v:.55})
   }
   lastSnagCranks=snagInfo.cranks
  }

  // 5. Delicate sparkling water drips off rising wet chain, wheel rim & dripping snag!
  const dripActive=pose.braked?.18:max(.28,speed/.9)
  for(let i=0;i<N_DRIPS;i++){
   const phase=((t*(.78+.22*(i%5))+i*.37)%1)
   if(i>=44){
    const k=i-44
    const p2=((t*(1.05+k*.09)+k*.23)%1)
    const sx=snagX+sin(k*5.1)*.09
    const sz=snagZ+cos(k*3.7)*.09
    const py=hangY-.32-p2*p2*2.2
    if(py<.08){
     dummy.position.set(0,-50,0);dummy.scale.set(0,0,0)
    }else{
     dummy.position.set(sx,py,sz);dummy.rotation.set(0,0,0);dummy.scale.set(1,1+p2,1)
    }
    dummy.updateMatrix();dripInst.setMatrixAt(i,dummy.matrix);continue
   }
   if(i>44*dripActive){
    dummy.position.set(0,-50,0);dummy.scale.set(0,0,0);dummy.updateMatrix()
    dripInst.setMatrixAt(i,dummy.matrix);continue
   }
   let sx,sy,sz
   if(i%3===0){
    const a=PI*.22+(i/44)*PI*.56
    sx=((i%2)*2-1)*.52+sin(i*17)*.08
    sy=W_Y+STRIDER_WHEEL_R*sin(a)-.35
    sz=risingSign*STRIDER_WHEEL_R*cos(a)
   }else{
    const k=.18+((i*29)%72)/100
    sx=sin(i*11)*.09
    sy=.4+k*4.1
    sz=risingSign*(10.4-k*3.6)
   }
   const fall=phase*phase*4.6
   const py=sy-fall
   if(py<.08){
    dummy.position.set(0,-50,0);dummy.scale.set(0,0,0)
   }else{
    dummy.position.set(sx,py,sz)
    dummy.rotation.set(0,0,0)
    dummy.scale.set(1,1+phase*1.1,1)
   }
   dummy.updateMatrix()
   dripInst.setMatrixAt(i,dummy.matrix)
  }
  dripInst.instanceMatrix.needsUpdate=true

  // 6. Draped awning breeze ripples & scalloped hanging skirt flapping!
  if(!d||d<180){
   const rp=roofGeo.attributes.position
   for(let i=0;i<rp.count;i++){
    const w=roofRipple[i]
    if(w>.01){
     const lz=rp.getZ(i)
     rp.setY(i,roofRestY[i]+sin(t*3.2+lz*1.6)*.028*w+sin(t*5.4+lz*2.9)*.012*w)
    }
   }
   rp.needsUpdate=true
   for(let s=0;s<skirtList.length;s++){
    const sk=skirtList[s],sp=sk.geo.attributes.position,rst=sk.rest,wt=sk.weight
    for(let i=0;i<sp.count;i++){
     const w=wt[i]
     if(w<=0)continue
     const bx=rst[i*3],by=rst[i*3+1],bz=rst[i*3+2]
     const flap=(sin(t*4.6+bx*2.1+sk.phaseOff)*.095+sin(t*7.8-bx*3.4+sk.phaseOff)*.038)*w*w
     sp.setXYZ(i,bx,by+abs(flap)*.18,bz+flap)
    }
    sp.needsUpdate=true
   }
  }

  // 7. Tall rising billowing cook smoke from Maudie's stovepipe (readable from 300+ m!)
  const camYaw=camera?atan2(camera.position.x-pose.x,camera.position.z-pose.z):0
  for(let i=0;i<N_SMOKE;i++){
   const age=((t*.16+i/N_SMOKE)%1)
   const rise=age*14.6
   const driftX=age*age*4.4+sin(t*.9+i*1.7)*.45*age
   const driftZ=-age*2.8+cos(t*.7+i*1.3)*.40*age
   const sz=.62+age*2.95
   const fade=sin(age*PI)
   const sc=sz*max(.01,fade)
   dummy.position.set(5.74+driftX,STRIDER_DECK_Y+4.26+rise,-4.65+driftZ)
   dummy.rotation.set(0,camYaw,age*2.2+i)
   dummy.scale.set(sc,sc*(.85+.3*sin(i+t)),1)
   dummy.updateMatrix()
   smokeInst.setMatrixAt(i,dummy.matrix)
  }
  smokeInst.instanceMatrix.needsUpdate=true

  // 8. Fluttering masthead pennant flag + warm lantern halo
  const fPos=flagGeo.attributes.position
  for(let i=0;i<fPos.count;i++){
   const fx=flagBaseX[i],frac=fx/flagW
   const wave=sin(t*5.4-frac*5.2)*.26*frac+sin(t*8.7-frac*9.1)*.08*frac
   fPos.setZ(i,wave)
   fPos.setY(i,flagBaseY[i]+sin(t*3.1-frac*3.2)*.07*frac)
  }
  fPos.needsUpdate=true
  const glowOp=.55+.45*night
  mGlow.opacity=glowOp*(.92+.08*sin(t*9.3))
  const gScale=1+.28*night
  glowPlaneA.scale.set(gScale,gScale,1);glowPlaneB.scale.set(gScale,gScale,1)

  // 9. NATURAL BOW FOAM: lacy bow-wave aprons + strong existing g.trails.pass WebGPU bow foam!
  const moveFrac=pose.braked?.08:min(1,max(.55,speed/.9))
  const bowZ=risingSign*10.22
  const bowRot=risingSign>0?0:PI
  const pulse=1+.05*sin(t*3.8)
  bowFoamL.position.set(-STRIDER_HULL_X,.01,bowZ);bowFoamL.rotation.y=bowRot
  bowFoamR.position.set(STRIDER_HULL_X,.01,bowZ);bowFoamR.rotation.y=bowRot
  bowFoamL.scale.set(pulse,1,pulse*(.88+.22*moveFrac))
  bowFoamR.scale.set(1+.05*sin(t*3.8+1.5),1,pulse*(.88+.22*moveFrac))
  mBowFoam.opacity=.68*moveFrac

  if(g?.trails&&(!d||d<420)){
   const wakeV=pose.braked?.05:max(6.4,speed*7.0)
   for(const [id,hx] of [['strider-L',-STRIDER_HULL_X],['strider-R',STRIDER_HULL_X]]){
    g.trails.pass(id,pose.x+hx,pose.z,lastYaw,wakeV,STRIDER_HULL_L,STRIDER_HULL_W+1.4,{
     wheels:0,
     past:(age,out)=>{
      const pp=chainStriderPose(wTime-age,sState)
      out.x=pp.x+hx;out.z=pp.z
      out.yaw=abs(pp.vz)>.02?(pp.vz>0?PI:0):lastYaw
      out.speed=pp.braked?.05:max(6.4,abs(pp.vz)*7.0)
     }
    })
   }
  }

  // 10. Spatial iron creak & wet chain rattle when moving (silenced when braked!)
  if(g?.sound&&!pose.braked&&speed>.15&&(!d||d<240)){
   const at={x:pose.x,y:W_Y,z:pose.z}
   if(wTime-lastCreakAt>4.6){
    lastCreakAt=wTime
    const vol=max(.14,1-(d??0)/240)
    g.sound.emit('creak',{at,v:vol*.75})
    if(d<90)g.sound.emit('splash',{at:{x:pose.x,y:.6,z:pose.z+risingSign*8.5},v:vol*.45})
   }
   if(g.sound.spelled&&(d??999)<120&&wTime-lastCaptionAt>24){
    lastCaptionAt=wTime
    g.sound.spelled.cue('Wet iron links clank over the great red wheel, dripping lake water into the canal',at,{secs:4.4})
   }
  }

  // 11. Bob only nearby track buoys (within 330 m)
  buoyGroup.visible=(d??0)<335
  if(buoyGroup.visible){
   for(let i=0;i<buoyNodes.length;i++){
    const bn=buoyNodes[i],dz=abs(bn.z-pose.z)
    if(dz>330){bn.g.visible=false;continue}
    bn.g.visible=true
    bn.g.position.y=.07*sin(t*1.6+i*1.3)
    bn.g.rotation.z=.08*sin(t*1.3+i)
   }
  }
 }

 onKitClose(kit,()=>{
  buoyGroup.removeFromParent()
  host.removeFromParent()
  for(const d of disposables)d.dispose?.()
 })
}

// Ultra-cheap 1.5 km distant silhouette stand-in
export function distantChainStrider(b,s){
 if(s.settle?.id!==STRIDER_ID)return
 const tar=0x2e251e,red=0x922f22,cream=0xe2d6be,smoke=0xd8d6d0
 b.box('plain',tar,-STRIDER_HULL_X,-.35,0,STRIDER_HULL_W,1.55,STRIDER_HULL_L)
 b.box('plain',tar,STRIDER_HULL_X,-.35,0,STRIDER_HULL_W,1.55,STRIDER_HULL_L)
 b.box('plain',red,-3.3,.95,0,1.1,6.5,4.2)
 b.box('plain',red,3.3,.95,0,1.1,6.5,4.2)
 b.box('plain',red,0,8.55,0,4.6,1.2,4.4)
 b.box('plain',red,0,1.85,0,1.5,6.6,6.6)
 b.box('plain',cream,4.3,3.3,-4.45,2.2,.4,3.9)
 b.box('plain',red,0,8.96,-1.95,.28,8.6,.28)
 b.box('plain',red,1.9,16.1,-1.95,3.8,1.1,.18)
 b.box('lit',0xffbe66,1.45,13.5,-1.95,.65,.85,.65)
 b.box('plain',smoke,6.6,5.2,-4.65,1.6,11.5,1.6)
}

registerProp(STRIDER_ID,buildChainStrider)
