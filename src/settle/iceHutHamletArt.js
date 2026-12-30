// The Spring-Refuser Ice-Hut Hamlet (`ice-hut-hamlet`): four brightly painted winter
// ice-fishing shanties lashed onto yellow/cedar emergency flotation barrels and wooden
// catwalks five kilometres west of Iron Island, with sleigh runners still dripping weed,
// an open-front stove-and-bait shanty, a central summer ice-hole dip-reel, a 13.5 m
// crazy-compass mast twitching east toward Iron Island, and lived-in anglers & card players.
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {registerProp} from './registry.js'
import {onKitClose} from '../wonders/stopArt.js'
import {seeded} from '../../shared/rules.js'
import {outfit} from '../wardrobe.js'
import {women} from '../throng.js'

const {abs,sin,cos,atan2,max,min,PI}=Math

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

// World-scaled planked deck box so boards run straight without stair-stepping.
function pushDeckBox(list,w,h,d,x,y,z,alongX=false){
 const g=normalizeGeo(new T.BoxGeometry(w,h,d))
 g.translate(x,y,z)
 const pos=g.attributes.position,nrm=g.attributes.normal,uv=g.attributes.uv
 for(let i=0;i<pos.count;i++){
  const px=pos.getX(i),py=pos.getY(i),pz=pos.getZ(i)
  if(abs(nrm.getY(i))>.5){
   if(alongX)uv.setXY(i,pz*.55,px*.28)
   else uv.setXY(i,px*.55,pz*.28)
  }else if(abs(nrm.getX(i))>.5){
   uv.setXY(i,py*.55,pz*.28)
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

function pushCone(list,r,h,seg,x,y,z,rx=0,ry=0,rz=0){
 const g=new T.ConeGeometry(r,h,seg)
 if(rx)g.rotateX(rx)
 if(ry)g.rotateY(ry)
 if(rz)g.rotateZ(rz)
 g.translate(x,y,z)
 list.push(normalizeGeo(g))
}

function pushSphere(list,r,ws,hs,x,y,z,sx=1,sy=1,sz=1,rx=0,ry=0,rz=0){
 const g=new T.SphereGeometry(r,ws,hs)
 if(sx!==1||sy!==1||sz!==1)g.scale(sx,sy,sz)
 if(rx)g.rotateX(rx)
 if(ry)g.rotateY(ry)
 if(rz)g.rotateZ(rz)
 g.translate(x,y,z)
 list.push(normalizeGeo(g))
}

function pushBeam(list,p1,p2,r1,r2=r1,seg=7){
 const dx=p2[0]-p1[0],dy=p2[1]-p1[1],dz=p2[2]-p1[2]
 const len=Math.hypot(dx,dy,dz)
 if(len<1e-4)return
 const g=new T.CylinderGeometry(r2,r1,len,seg)
 const q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(dx/len,dy/len,dz/len))
 g.applyQuaternion(q)
 g.translate((p1[0]+p2[0])*.5,(p1[1]+p2[1])*.5,(p1[2]+p2[2])*.5)
 list.push(normalizeGeo(g))
}

function pushGable(list,w,h,d,x,y,z,alongZ=true){
 const s=new T.Shape()
 s.moveTo(-w*.5,0)
 s.lineTo(w*.5,0)
 s.lineTo(0,h)
 s.closePath()
 const g=new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:false})
 g.translate(0,0,-d*.5)
 if(!alongZ)g.rotateY(PI*.5)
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

// ── PROCEDURAL CANVAS TEXTURES (WebGPU-safe, zero external files) ──

function makePlankTex(baseHex,seamHex,grainHex){
 const c=document.createElement('canvas');c.width=256;c.height=256
 const ctx=c.getContext('2d')
 ctx.fillStyle=baseHex;ctx.fillRect(0,0,256,256)
 const rows=8,rh=256/rows
 for(let r=0;r<rows;r++){
  const y=r*rh
  ctx.fillStyle=r%2?'rgba(255,246,232,0.06)':'rgba(0,0,0,0.08)'
  ctx.fillRect(0,y,256,rh)
  ctx.fillStyle=grainHex
  for(let k=0;k<7;k++){
   const gy=y+((r*13+k*11)%28)+2
   ctx.fillRect(0,gy,256,1.2)
  }
  const jx=((r*73+37)%210)+22
  ctx.fillStyle=seamHex
  ctx.fillRect(0,y,256,2.2)
  ctx.fillRect(jx,y,2,rh)
  ctx.fillStyle='rgba(22,18,14,0.55)'
  for(const nx of [jx-5,jx+7]){
   ctx.beginPath();ctx.arc(nx,y+7,1.4,0,PI*2);ctx.arc(nx,y+rh-7,1.4,0,PI*2);ctx.fill()
  }
 }
 const tex=new T.CanvasTexture(c)
 tex.wrapS=tex.wrapT=T.RepeatWrapping
 tex.colorSpace=T.SRGBColorSpace
 return tex
}

function makeClapboardTex(baseHex,shadowHex,wearHex,vertical=false){
 const c=document.createElement('canvas');c.width=256;c.height=256
 const ctx=c.getContext('2d')
 ctx.fillStyle=baseHex;ctx.fillRect(0,0,256,256)
 const bands=10,step=256/bands
 for(let i=0;i<bands;i++){
  const p=i*step
  if(!vertical){
   const g=ctx.createLinearGradient(0,p,0,p+step)
   g.addColorStop(0,'rgba(255,250,238,0.08)')
   g.addColorStop(.78,'rgba(0,0,0,0.04)')
   g.addColorStop(1,shadowHex)
   ctx.fillStyle=g;ctx.fillRect(0,p,256,step)
   ctx.fillStyle=wearHex
   for(let k=0;k<4;k++){
    const wx=((i*67+k*59)%220)+10
    ctx.fillRect(wx,p+step-4,18+((i+k)%14),2.4)
   }
  }else{
   ctx.fillStyle=i%2?'rgba(255,248,230,0.05)':'rgba(0,0,0,0.07)'
   ctx.fillRect(p,0,step,256)
   ctx.fillStyle=shadowHex
   ctx.fillRect(p,0,2.4,256)
   ctx.fillStyle=wearHex
   ctx.fillRect(p+4,218,step-8,38)
  }
 }
 const damp=ctx.createLinearGradient(0,196,0,256)
 damp.addColorStop(0,'rgba(26,24,20,0)')
 damp.addColorStop(1,'rgba(24,22,18,0.34)')
 ctx.fillStyle=damp;ctx.fillRect(0,196,256,60)
 const tex=new T.CanvasTexture(c)
 tex.wrapS=tex.wrapT=T.RepeatWrapping
 tex.colorSpace=T.SRGBColorSpace
 return tex
}

function makeTinRoofTex(baseHex,ribHex,rustHex){
 const c=document.createElement('canvas');c.width=256;c.height=256
 const ctx=c.getContext('2d')
 ctx.fillStyle=baseHex;ctx.fillRect(0,0,256,256)
 for(let x=0;x<256;x+=12){
  ctx.fillStyle='rgba(255,255,255,0.12)';ctx.fillRect(x,0,4,256)
  ctx.fillStyle=ribHex;ctx.fillRect(x+6,0,4,256)
 }
 ctx.fillStyle='rgba(20,22,24,0.28)'
 ctx.fillRect(0,126,256,3)
 ctx.fillStyle=rustHex
 for(let i=0;i<18;i++){
  const rx=(i*47+13)%240,ry=(i*71+19)%230
  ctx.fillRect(rx,ry,8+(i%10),18+(i%22))
 }
 const tex=new T.CanvasTexture(c)
 tex.wrapS=tex.wrapT=T.RepeatWrapping
 tex.colorSpace=T.SRGBColorSpace
 return tex
}

function makeBarrelTex(baseHex,staveHex,hoopHex){
 const c=document.createElement('canvas');c.width=256;c.height=256
 const ctx=c.getContext('2d')
 ctx.fillStyle=baseHex;ctx.fillRect(0,0,256,256)
 for(let x=0;x<256;x+=16){
  ctx.fillStyle=x%32?'rgba(255,248,220,0.06)':'rgba(0,0,0,0.08)'
  ctx.fillRect(x,0,16,256)
  ctx.fillStyle=staveHex;ctx.fillRect(x,0,2,256)
 }
 ctx.fillStyle=hoopHex
 for(const hy of [22,74,174,226])ctx.fillRect(0,hy,256,11)
 const wet=ctx.createLinearGradient(0,0,256,0)
 wet.addColorStop(0,'rgba(16,24,18,0.44)')
 wet.addColorStop(.26,'rgba(22,34,20,0.04)')
 wet.addColorStop(.74,'rgba(22,34,20,0.04)')
 wet.addColorStop(1,'rgba(16,24,18,0.44)')
 ctx.fillStyle=wet;ctx.fillRect(0,0,256,256)
 const tex=new T.CanvasTexture(c)
 tex.wrapS=tex.wrapT=T.RepeatWrapping
 tex.colorSpace=T.SRGBColorSpace
 return tex
}

// Lacy broken-up sea-foam alpha texture (zero hard solid white rings!).
function makeFoamTex(seedVal=71){
 const c=document.createElement('canvas');c.width=256;c.height=256
 const ctx=c.getContext('2d')
 ctx.clearRect(0,0,256,256)
 const r=seeded(seedVal)
 // Irregular frothy arcs & soft bubble wisps arranged in a loose broken collar
 for(let i=0;i<95;i++){
  const ang=r()*PI*2
  // Leave organic breaks around the perimeter so foam reads as broken-up wave froth
  if(sin(ang*3+seedVal)>.58&&r()<.72)continue
  const dist=66+r()*40
  const px=128+cos(ang)*dist,py=128+sin(ang)*dist
  const rad=5+r()*16
  const al=.08+r()*.22
  const g=ctx.createRadialGradient(px,py,0,px,py,rad)
  g.addColorStop(0,`rgba(236,246,250,${al.toFixed(3)})`)
  g.addColorStop(.52,`rgba(224,238,246,${(al*.48).toFixed(3)})`)
  g.addColorStop(1,'rgba(215,232,242,0)')
  ctx.fillStyle=g
  ctx.beginPath();ctx.arc(px,py,rad,0,PI*2);ctx.fill()
 }
 // Fine lacy whitecap speckles inside the froth
 for(let i=0;i<110;i++){
  const ang=r()*PI*2
  if(sin(ang*3+seedVal)>.50&&r()<.65)continue
  const dist=70+r()*36
  const px=128+cos(ang)*dist,py=128+sin(ang)*dist
  const rad=1.4+r()*3.2
  ctx.fillStyle=`rgba(246,252,255,${(.14+r()*.28).toFixed(3)})`
  ctx.beginPath();ctx.arc(px,py,rad,0,PI*2);ctx.fill()
 }
 // Erase inner barrel core & outer edge softly so zero hard geometric boundary ever shows
 ctx.globalCompositeOperation='destination-out'
 const inner=ctx.createRadialGradient(128,128,28,128,128,62)
 inner.addColorStop(0,'rgba(0,0,0,1)')
 inner.addColorStop(.68,'rgba(0,0,0,0.65)')
 inner.addColorStop(1,'rgba(0,0,0,0)')
 ctx.fillStyle=inner;ctx.beginPath();ctx.arc(128,128,62,0,PI*2);ctx.fill()
 ctx.globalCompositeOperation='source-over'
 const tex=new T.CanvasTexture(c)
 tex.colorSpace=T.SRGBColorSpace
 return tex
}

function makeThawSignTex(){
 const c=document.createElement('canvas');c.width=512;c.height=256
 const ctx=c.getContext('2d')
 ctx.fillStyle='#5c4530';ctx.fillRect(0,0,512,256)
 for(let y=0;y<256;y+=64){
  ctx.fillStyle=y%128?'rgba(255,242,220,0.06)':'rgba(0,0,0,0.08)'
  ctx.fillRect(0,y,512,64)
  ctx.fillStyle='#2c1f14';ctx.fillRect(0,y,512,3)
 }
 ctx.strokeStyle='#2b1d12';ctx.lineWidth=10;ctx.strokeRect(8,8,496,240)
 // Generous side margins so zero letters ever touch or run over the board edge!
 ctx.fillStyle='#ece4d2';ctx.font='bold 44px Georgia, serif';ctx.textAlign='center'
 ctx.fillText('ICE STILL SAFE',256,88)
 // Bold red paint strike-through across ICE
 ctx.strokeStyle='#b42c22';ctx.lineWidth=12;ctx.lineCap='round'
 ctx.beginPath();ctx.moveTo(86,78);ctx.lineTo(190,64);ctx.stroke()
 ctx.beginPath();ctx.moveTo(90,60);ctx.lineTo(186,86);ctx.stroke()
 // Repainted yellow lettering comfortably inside the wood frame
 ctx.fillStyle='#f2c64b';ctx.font='bold 34px Georgia, serif'
 ctx.fillText('BARRELS STILL SAFE',256,162)
 ctx.fillStyle='#dfd5be';ctx.font='italic 20px Georgia, serif'
 ctx.fillText('Runners stay greased till Dec. - C. Gauthier',256,214)
 const tex=new T.CanvasTexture(c)
 tex.colorSpace=T.SRGBColorSpace
 return tex
}

function makeChalkMenuTex(){
 const c=document.createElement('canvas');c.width=256;c.height=256
 const ctx=c.getContext('2d')
 ctx.fillStyle='#232826';ctx.fillRect(0,0,256,256)
 ctx.strokeStyle='#87633e';ctx.lineWidth=14;ctx.strokeRect(7,7,242,242)
 ctx.fillStyle='#ece8dc';ctx.font='bold 26px Georgia, serif';ctx.textAlign='center'
 ctx.fillText('STOVE & BAIT',128,48)
 ctx.fillStyle='#d4cebe';ctx.font='21px Georgia, serif'
 ctx.fillText('HOT COFFEE - FREE',128,94)
 ctx.fillText('CHOWDER - 26',128,132)
 ctx.fillText('MINNOWS - FRESH',128,170)
 ctx.fillStyle='#f0be52';ctx.font='italic 19px Georgia, serif'
 ctx.fillText('NO THAW ADMITTED',128,214)
 const tex=new T.CanvasTexture(c)
 tex.colorSpace=T.SRGBColorSpace
 return tex
}

function makeWindowTex(){
 const c=document.createElement('canvas');c.width=128;c.height=128
 const ctx=c.getContext('2d')
 const g=ctx.createRadialGradient(64,64,8,64,64,72)
 g.addColorStop(0,'#ffe8a6')
 g.addColorStop(.55,'#e8a84a')
 g.addColorStop(1,'#8f5422')
 ctx.fillStyle=g;ctx.fillRect(0,0,128,128)
 ctx.fillStyle='rgba(255,252,245,0.22)'
 ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(34,0);ctx.lineTo(0,34);ctx.fill()
 ctx.beginPath();ctx.moveTo(128,0);ctx.lineTo(94,0);ctx.lineTo(128,34);ctx.fill()
 ctx.beginPath();ctx.moveTo(0,128);ctx.lineTo(34,128);ctx.lineTo(0,94);ctx.fill()
 ctx.beginPath();ctx.moveTo(128,128);ctx.lineTo(94,128);ctx.lineTo(128,94);ctx.fill()
 ctx.fillStyle='#3c2a1b'
 ctx.fillRect(60,0,8,128);ctx.fillRect(0,60,128,8)
 ctx.strokeStyle='#3c2a1b';ctx.lineWidth=10;ctx.strokeRect(5,5,118,118)
 const tex=new T.CanvasTexture(c)
 tex.colorSpace=T.SRGBColorSpace
 return tex
}

// Delicate soft lantern aura (smooth exponential fade, never a hard orange blob!).
function makeHaloTex(){
 const c=document.createElement('canvas');c.width=128;c.height=128
 const ctx=c.getContext('2d')
 const g=ctx.createRadialGradient(64,64,1,64,64,62)
 g.addColorStop(0,'rgba(255,244,205,0.72)')
 g.addColorStop(.18,'rgba(255,214,136,0.34)')
 g.addColorStop(.45,'rgba(248,176,88,0.10)')
 g.addColorStop(.78,'rgba(235,146,64,0.02)')
 g.addColorStop(1,'rgba(220,120,40,0)')
 ctx.fillStyle=g;ctx.fillRect(0,0,128,128)
 const tex=new T.CanvasTexture(c)
 tex.colorSpace=T.SRGBColorSpace
 return tex
}

function makeSmokeTex(){
 const c=document.createElement('canvas');c.width=128;c.height=128
 const ctx=c.getContext('2d')
 const g=ctx.createRadialGradient(64,64,6,64,64,60)
 g.addColorStop(0,'rgba(240,237,230,0.62)')
 g.addColorStop(.45,'rgba(226,224,218,0.32)')
 g.addColorStop(.82,'rgba(215,214,210,0.07)')
 g.addColorStop(1,'rgba(210,210,208,0)')
 ctx.fillStyle=g;ctx.fillRect(0,0,128,128)
 const tex=new T.CanvasTexture(c)
 tex.colorSpace=T.SRGBColorSpace
 return tex
}

function makeWindsockTex(){
 const c=document.createElement('canvas');c.width=256;c.height=64
 const ctx=c.getContext('2d')
 for(let i=0;i<6;i++){
  ctx.fillStyle=i%2===0?'#b82e24':'#efe5ce'
  ctx.fillRect(i*43,0,43,64)
 }
 ctx.fillStyle='rgba(30,22,18,0.14)'
 ctx.fillRect(0,54,256,10)
 const tex=new T.CanvasTexture(c)
 tex.colorSpace=T.SRGBColorSpace
 return tex
}

// Hand-drawn card-crate top with fanned euchre/cribbage playing cards & score chalk!
function makeCardTableTex(){
 const c=document.createElement('canvas');c.width=256;c.height=256
 const ctx=c.getContext('2d')
 ctx.fillStyle='#5c452f';ctx.fillRect(0,0,256,256)
 for(let y=0;y<256;y+=52){
  ctx.fillStyle=y%104?'rgba(255,244,226,0.06)':'rgba(0,0,0,0.08)'
  ctx.fillRect(0,y,256,52)
  ctx.fillStyle='#2a1d12';ctx.fillRect(0,y,256,2.5)
 }
 const drawCard=(cx,cy,rot,suit,red)=>{
  ctx.save();ctx.translate(cx,cy);ctx.rotate(rot)
  ctx.fillStyle='#f3ecd8';ctx.fillRect(-16,-23,32,46)
  ctx.strokeStyle='#382b1f';ctx.lineWidth=1.5;ctx.strokeRect(-16,-23,32,46)
  ctx.fillStyle=red?'#b52822':'#1f2326';ctx.font='bold 18px Georgia, serif';ctx.textAlign='center'
  ctx.fillText(suit,0,7)
  ctx.restore()
 }
 drawCard(112,118,-.28,'♥',true)
 drawCard(142,114,.22,'♠',false)
 drawCard(124,142,.48,'♦',true)
 drawCard(84,158,-.12,'♣',false)
 // Face-down draw deck
 ctx.save();ctx.translate(182,158);ctx.rotate(.15)
 ctx.fillStyle='#962a22';ctx.fillRect(-16,-23,32,46)
 ctx.strokeStyle='#efe6d2';ctx.lineWidth=2;ctx.strokeRect(-13,-20,26,40)
 ctx.restore()
 // Chalk tally marks scratched into crate edge
 ctx.strokeStyle='rgba(238,232,216,0.75)';ctx.lineWidth=2
 for(let i=0;i<4;i++){ctx.beginPath();ctx.moveTo(28+i*8,34);ctx.lineTo(28+i*8,52);ctx.stroke()}
 ctx.beginPath();ctx.moveTo(24,49);ctx.lineTo(56,37);ctx.stroke()
 const tex=new T.CanvasTexture(c)
 tex.colorSpace=T.SRGBColorSpace
 return tex
}

function buildIceHutHamlet(kit){
 const host=new T.Group()
 host.name='ice-hut-hamlet'
 kit.root.add(host)
 const disposables=[]
 const track=x=>{disposables.push(x);return x}

 // Procedural textures
 const deckTex=track(makePlankTex('#856b4d','#3b2c1d','rgba(44,30,18,0.22)'))
 const darkWoodTex=track(makePlankTex('#4d3c2b','#221810','rgba(22,15,10,0.3)'))
 const redSidingTex=track(makeClapboardTex('#9a3326','#541913','rgba(235,212,185,0.22)',false))
 const ochreSidingTex=track(makeClapboardTex('#c89434','#7b5518','rgba(248,236,196,0.18)',true))
 const blueSidingTex=track(makeClapboardTex('#3d668c','#1e3750','rgba(218,228,238,0.22)',false))
 const greenSidingTex=track(makeClapboardTex('#415b43','#223324','rgba(175,186,162,0.16)',true))
 const tinGalvTex=track(makeTinRoofTex('#8c9296','#52585c','rgba(136,68,36,0.32)'))
 const tinGreenTex=track(makeTinRoofTex('#3c5c4a','#20362a','rgba(128,66,34,0.26)'))
 const yellowBarrelTex=track(makeBarrelTex('#d2a234','#6e5114','#282a2e'))
 const cedarBarrelTex=track(makeBarrelTex('#765234','#392414','#25272b'))
 const foamTexA=track(makeFoamTex(71))
 const foamTexB=track(makeFoamTex(193))
 const thawSignTex=track(makeThawSignTex())
 const menuTex=track(makeChalkMenuTex())
 const cardTableTex=track(makeCardTableTex())
 const winTex=track(makeWindowTex())
 const haloTex=track(makeHaloTex())
 const smokeTex=track(makeSmokeTex())
 const sockTex=track(makeWindsockTex())

 // Materials
 const matDeck=track(new T.MeshStandardMaterial({map:deckTex,roughness:.88,metalness:.03}))
 const matDarkWood=track(new T.MeshStandardMaterial({map:darkWoodTex,roughness:.92,metalness:.04}))
 const matTrim=track(new T.MeshStandardMaterial({color:0xece2cc,roughness:.82,metalness:.02}))
 const matRedHut=track(new T.MeshStandardMaterial({map:redSidingTex,roughness:.86,metalness:.03}))
 const matOchreHut=track(new T.MeshStandardMaterial({map:ochreSidingTex,roughness:.86,metalness:.03}))
 const matBlueHut=track(new T.MeshStandardMaterial({map:blueSidingTex,roughness:.86,metalness:.03}))
 const matGreenHut=track(new T.MeshStandardMaterial({map:greenSidingTex,roughness:.90,metalness:.03}))
 const matTinGalv=track(new T.MeshStandardMaterial({map:tinGalvTex,roughness:.58,metalness:.42}))
 const matTinGreen=track(new T.MeshStandardMaterial({map:tinGreenTex,roughness:.62,metalness:.34}))
 const matYBarrel=track(new T.MeshStandardMaterial({map:yellowBarrelTex,roughness:.72,metalness:.10}))
 const matCBarrel=track(new T.MeshStandardMaterial({map:cedarBarrelTex,roughness:.78,metalness:.08}))
 const matIron=track(new T.MeshStandardMaterial({color:0x2b2d30,roughness:.62,metalness:.62}))
 const matBrass=track(new T.MeshStandardMaterial({color:0xd8a842,roughness:.32,metalness:.82}))
 const matRedPaint=track(new T.MeshStandardMaterial({color:0xb82e24,roughness:.68,metalness:.08}))
 const matBluePaint=track(new T.MeshStandardMaterial({color:0x2e5c8e,roughness:.64,metalness:.12}))
 const matRope=track(new T.MeshStandardMaterial({color:0x9e855c,roughness:.94,metalness:.02}))
 const matWeed=track(new T.MeshStandardMaterial({color:0x36522e,roughness:.92,metalness:.02}))
 const matBirch=track(new T.MeshStandardMaterial({color:0xe2d8c5,roughness:.85,metalness:.02}))
 const matWin=track(new T.MeshStandardMaterial({
  map:winTex,emissive:0xffa63e,emissiveMap:winTex,emissiveIntensity:.25,roughness:.42,metalness:.08
 }))
 const matStoveGlow=track(new T.MeshStandardMaterial({
  color:0xff7626,emissive:0xff5814,emissiveIntensity:1.65,roughness:.4,metalness:.05
 }))
 const matHoleWater=track(new T.MeshStandardMaterial({
  color:0x13303e,roughness:.18,metalness:.25,transparent:true,opacity:.92
 }))
 const matSign=track(new T.MeshStandardMaterial({map:thawSignTex,roughness:.84,metalness:.02}))
 const matMenu=track(new T.MeshStandardMaterial({map:menuTex,roughness:.88,metalness:.02}))
 const matCardTop=track(new T.MeshStandardMaterial({map:cardTableTex,roughness:.84,metalness:.02}))
 const matSock=track(new T.MeshStandardMaterial({map:sockTex,roughness:.82,metalness:.02,side:T.DoubleSide}))
 const matFoamA=track(new T.MeshBasicMaterial({map:foamTexA,transparent:true,opacity:.55,depthWrite:false,side:T.DoubleSide}))
 const matFoamB=track(new T.MeshBasicMaterial({map:foamTexB,transparent:true,opacity:.48,depthWrite:false,side:T.DoubleSide}))

 // Static geometry buckets
 const gDeck=[],gDark=[],gTrim=[],gRed=[],gOchre=[],gBlue=[],gGreen=[]
 const gTinGalv=[],gTinGreen=[],gYBarrel=[],gCBarrel=[],gIron=[],gBrass=[]
 const gRedPaint=[],gBluePaint=[],gRope=[],gWeed=[],gBirch=[],gWin=[],gGlow=[]

 // ── 1. WALKABLE TIMBER DECKS & CENTRAL FRAMED ICE-HOLE ──
 pushDeckBox(gDeck,3.68,.16,7.8,-2.06,-.08,0,false)
 pushDeckBox(gDeck,2.88,.16,7.8,2.46,-.08,0,false)
 pushDeckBox(gDeck,1.24,.16,3.08,.4,-.08,-2.36,false)
 pushDeckBox(gDeck,1.24,.16,3.48,.4,-.08,2.16,false)
 // Raised timber coaming & deep water plane inside the square floor-hole
 pushBox(gDark,1.44,.16,.12,.4,.04,-.88)
 pushBox(gDark,1.44,.16,.12,.4,.04,.48)
 pushBox(gDark,.12,.16,1.24,-.28,.04,-.2)
 pushBox(gDark,.12,.16,1.24,1.08,.04,-.2)
 pushBox(gDark,1.28,.45,.08,.4,-.32,-.84)
 pushBox(gDark,1.28,.45,.08,.4,-.32,.44)
 pushBox(gDark,.08,.45,1.28,-.24,-.32,-.2)
 pushBox(gDark,.08,.45,1.28,1.04,-.32,-.2)
 const holeWater=new T.Mesh(track(new T.PlaneGeometry(1.22,1.22)),matHoleWater)
 holeWater.rotation.x=-PI*.5
 holeWater.position.set(.4,-.42,-.2)
 host.add(holeWater)

 // South skiff landing step (-0.14 below plaza) + catwalks + 4 hut float pads
 pushDeckBox(gDeck,4.4,.16,5.0,0,-.22,6.1,false)
 pushDeckBox(gDeck,3.4,.16,2.4,-5.3,-.08,.4,true)
 pushDeckBox(gDeck,4.4,.16,5.0,-8.4,-.08,.2,false)
 pushDeckBox(gDeck,2.8,.16,3.2,0,-.08,-5.2,false)
 pushDeckBox(gDeck,5.8,.16,4.4,0,-.08,-8.6,false)
 pushDeckBox(gDeck,3.4,.16,2.4,5.3,-.08,.4,true)
 pushDeckBox(gDeck,4.4,.16,5.0,8.4,-.08,.2,false)
 pushDeckBox(gDeck,3.2,.16,2.2,-4.6,-.08,-4.6,true)
 pushDeckBox(gDeck,4.2,.16,4.0,-7.6,-.08,-6.4,false)

 // Under-deck cedar cribbing stringers & perimeter rub-rails
 for(const [x,z,w,d] of [
  [0,0,7.9,7.9],[-8.4,.2,4.5,5.1],[0,-8.6,5.9,4.5],[8.4,.2,4.5,5.1],[-7.6,-6.4,4.3,4.1]
 ]){
  pushBox(gDark,w,.14,.16,x,-.22,z-d*.48)
  pushBox(gDark,w,.14,.16,x,-.22,z+d*.48)
  pushBox(gDark,.16,.14,d,x-w*.48,-.22,z)
  pushBox(gDark,.16,.14,d,x+w*.48,-.22,z)
 }
 // Catwalk rope handrails
 for(const [x1,z1,x2,z2] of [
  [-6.4,-.75,-3.8,-.75],[-6.4,1.55,-3.8,1.55],
  [3.8,-.75,6.4,-.75],[3.8,1.55,6.4,1.55],
  [-1.3,-3.8,-1.3,-6.5],[1.3,-3.8,1.3,-6.5],
  [-3.2,-3.6,-5.8,-5.5]
 ]){
  pushCyl(gDark,.055,.065,.95,6,x1,.46,z1)
  pushCyl(gDark,.055,.065,.95,6,x2,.46,z2)
  pushBeam(gRope,[x1,.84,z1],[x2,.84,z2],.028,.028,6)
 }

 // ── 2. EMERGENCY FLOTATION BARRELS, LASHINGS, WEED & BROKEN WAVE-MOVING FOAM ──
 const foamSpots=[]
 function addBarrel(x,z,yaw,yellow=true){
  const list=yellow?gYBarrel:gCBarrel
  const c=cos(yaw),s=sin(yaw)
  const g=new T.CylinderGeometry(.42,.42,1.16,12)
  const pos=g.attributes.position
  for(let i=0;i<pos.count;i++){
   const py=pos.getY(i)
   const bulge=1+.11*(1-(py/.58)*(py/.58))
   pos.setX(i,pos.getX(i)*bulge)
   pos.setZ(i,pos.getZ(i)*bulge)
  }
  g.rotateX(PI*.5)
  g.rotateY(yaw)
  g.translate(x,-.44,z)
  list.push(normalizeGeo(g))
  for(const off of [-.34,.34]){
   const lx=x+s*off,lz=z+c*off
   pushBeam(gRope,[lx-c*.40,-.24,lz+s*.40],[lx-c*.24,-.08,lz+s*.24],.026,.026,5)
   pushBeam(gRope,[lx+c*.40,-.24,lz-s*.40],[lx+c*.24,-.08,lz-s*.24],.026,.026,5)
  }
  for(let k=-1;k<=1;k++){
   const wx=x+s*(k*.34)+c*.38,wz=z+c*(k*.34)-s*.38
   pushBox(gWeed,.07,.38,.15,wx,-.62,wz,0,yaw+.3*k,.18*k)
  }
  foamSpots.push({x,z,yaw})
 }

 for(const [bx,bz,by,yel] of [
  [-3.85,-2.6,0,true],[-3.85,2.6,0,false],[3.85,-2.6,0,false],[3.85,2.6,0,true],
  [-2.6,3.85,PI*.5,true],[2.6,3.85,PI*.5,false],[-2.6,-3.85,PI*.5,false],[2.6,-3.85,PI*.5,true]
 ])addBarrel(bx,bz,by,yel)
 for(const [bx,bz,by,yel] of [
  [-2.25,4.9,0,true],[-2.25,7.3,0,false],[2.25,4.9,0,false],[2.25,7.3,0,true],
  [-1.1,8.65,PI*.5,true],[1.1,8.65,PI*.5,true]
 ])addBarrel(bx,bz,by,yel)
 for(const [bx,bz,by,yel] of [
  [-10.65,-1.2,0,true],[-10.65,1.5,0,true],[-6.25,-1.5,0,false],[-6.25,1.8,0,true],
  [-8.4,-2.35,PI*.5,true],[-8.4,2.75,PI*.5,false]
 ])addBarrel(bx,bz,by,yel)
 for(const [bx,bz,by,yel] of [
  [-2.95,-7.6,0,true],[-2.95,-9.8,0,false],[2.95,-7.6,0,false],[2.95,-9.8,0,true],
  [-1.6,-10.85,PI*.5,true],[1.6,-10.85,PI*.5,true]
 ])addBarrel(bx,bz,by,yel)
 for(const [bx,bz,by,yel] of [
  [10.65,-1.2,0,true],[10.65,1.5,0,false],[6.25,-1.5,0,true],[6.25,1.8,0,false],
  [8.4,-2.35,PI*.5,false],[8.4,2.75,PI*.5,true]
 ])addBarrel(bx,bz,by,yel)
 for(const [bx,bz,by,yel] of [
  [-9.75,-6.4,0,true],[-5.55,-7.2,0,false],[-7.6,-8.45,PI*.5,true],[-7.6,-4.45,PI*.5,true]
 ])addBarrel(bx,bz,by,yel)

 // Two layered lacy broken-up foam sheets (soft alpha-textured quads, ZERO hard rings!)
 const foamPartsA=[],foamPartsB=[]
 for(let i=0;i<foamSpots.length;i++){
  const f=foamSpots[i]
  const pA=new T.PlaneGeometry(2.15,2.15)
  pA.rotateX(-PI*.5)
  pA.rotateY(f.yaw+(i%5)*.9)
  pA.translate(f.x,-.51,f.z)
  foamPartsA.push(normalizeGeo(pA))
  const pB=new T.PlaneGeometry(2.45,2.45)
  pB.rotateX(-PI*.5)
  pB.rotateY(f.yaw+1.7+(i%4)*.7)
  pB.translate(f.x,-.53,f.z)
  foamPartsB.push(normalizeGeo(pB))
 }
 const foamMeshA=finishParts(foamPartsA,matFoamA,disposables,false)
 const foamMeshB=finishParts(foamPartsB,matFoamB,disposables,false)
 if(foamMeshA)host.add(foamMeshA)
 if(foamMeshB)host.add(foamMeshB)

 // ── 3. WOODEN SLEIGH RUNNERS BOLTED VISIBLY UNDERNEATH EVERY ICE HUT ──
 function addSleighRunners(cx,cz,spanW,len,yaw){
  const c=cos(yaw),s=sin(yaw)
  const pt=(lx,ly,lz)=>[cx+lx*c+lz*s,ly,cz-lx*s+lz*c]
  for(const side of [-1,1]){
   const rx=side*(spanW*.42)
   pushBeam(gDark,pt(rx,.07,-len*.52),pt(rx,.07,len*.52),.075,.075,6)
   pushBeam(gIron,pt(rx,.01,-len*.50),pt(rx,.01,len*.50),.026,.026,5)
   pushBeam(gDark,pt(rx,.07,len*.52),pt(rx,.24,len*.64),.068,.055,6)
   pushBeam(gDark,pt(rx,.24,len*.64),pt(rx,.46,len*.69),.055,.042,6)
   pushBeam(gDark,pt(rx,.07,-len*.52),pt(rx,.22,-len*.63),.068,.052,6)
   for(const kz of [-len*.34,0,len*.34]){
    pushBeam(gDark,pt(rx,.08,kz),pt(rx,.28,kz),.055,.055,5)
   }
   const wp=pt(rx,.12,len*.58)
   pushBox(gWeed,.09,.28,.12,wp[0],wp[1]-.14,wp[2],0,yaw,.14*side)
  }
 }

 // ── 4. FOUR DISTINCT COLOURFUL ICE-FISHING SHANTIES ──
 function addStovepipe(x,yBase,z,h,leanX=0,leanZ=0){
  const top=[x+leanX,yBase+h,z+leanZ]
  pushBeam(gIron,[x,yBase,z],top,.09,.085,8)
  pushCyl(gIron,.14,.16,.12,8,x,yBase+.08,z)
  pushCone(gIron,.19,.11,8,top[0],top[1]+.14,top[2])
  pushBeam(gIron,top,[top[0]+.09,top[1]+.10,top[2]],.014,.014,4)
  pushBeam(gIron,top,[top[0]-.09,top[1]+.10,top[2]],.014,.014,4)
  return top
 }

 function addClosedShanty({x,z,w,d,wallH,roofH,yaw,wallBucket,roofBucket,doorBucket,pipeOff}){
  const c=cos(yaw),s=sin(yaw)
  const pt=(lx,ly,lz)=>[x+lx*c+lz*s,ly,z-lx*s+lz*c]
  const y0=.24
  addSleighRunners(x,z,w,d+.55,yaw)
  pushBox(wallBucket,w,wallH,d,x,y0+wallH*.5,z,0,yaw,0)
  const g1=new T.Shape()
  g1.moveTo(-w*.5,0);g1.lineTo(w*.5,0);g1.lineTo(0,roofH);g1.closePath()
  const ext=new T.ExtrudeGeometry(g1,{depth:d,bevelEnabled:false})
  ext.translate(0,0,-d*.5);ext.rotateY(yaw);ext.translate(x,y0+wallH,z)
  wallBucket.push(normalizeGeo(ext))
  for(const sx of [-1,1])for(const sz of [-1,1]){
   const cp=pt(sx*(w*.5-.02),y0+wallH*.5,sz*(d*.5-.02))
   pushBox(gTrim,.12,wallH+.06,.12,cp[0],cp[1],cp[2],0,yaw,0)
  }
  const slopeLen=Math.hypot(w*.5+.26,roofH+.08)
  const slopeAng=atan2(roofH,w*.5)
  for(const side of [-1,1]){
   const rx=side*(w*.25+.06),ry=y0+wallH+roofH*.5+.02
   const p=pt(rx,ry,0)
   const rg=new T.BoxGeometry(slopeLen,.08,d+.48)
   rg.rotateZ(-side*slopeAng)
   rg.rotateY(yaw)
   rg.translate(p[0],p[1],p[2])
   roofBucket.push(normalizeGeo(rg))
  }
  pushBox(gIron,.18,.09,d+.50,x,y0+wallH+roofH+.05,z,0,yaw,0)
  const dp=pt(-.35,y0+.92,d*.5+.03)
  pushBox(doorBucket,.82,1.76,.08,dp[0],dp[1],dp[2],0,yaw,0)
  pushBox(gTrim,.94,1.88,.04,dp[0],dp[1],dp[2],0,yaw,0)
  const knob=pt(-.04,y0+.90,d*.5+.08)
  pushSphere(gBrass,.045,6,6,knob[0],knob[1],knob[2])
  const wp1=pt(.56,y0+1.28,d*.5+.04)
  pushBox(gWin,.72,.66,.06,wp1[0],wp1[1],wp1[2],0,yaw,0)
  pushBox(gTrim,.84,.78,.03,wp1[0],wp1[1],wp1[2],0,yaw,0)
  const wp2=pt(w*.5+.04,y0+1.28,0)
  pushBox(gWin,.06,.66,.78,wp2[0],wp2[1],wp2[2],0,yaw,0)
  pushBox(gTrim,.03,.78,.90,wp2[0],wp2[1],wp2[2],0,yaw,0)
  const wp3=pt(-w*.5-.04,y0+1.28,0)
  pushBox(gWin,.06,.66,.78,wp3[0],wp3[1],wp3[2],0,yaw,0)
  pushBox(gTrim,.03,.78,.90,wp3[0],wp3[1],wp3[2],0,yaw,0)
  const sp=pt(pipeOff[0],y0+wallH+roofH*.55,pipeOff[1])
  return addStovepipe(sp[0],sp[1],sp[2],1.45,pipeOff[2]||0,pipeOff[3]||0)
 }

 // HUT 1 (WEST): Barn-Red "THE JANUARY"
 addClosedShanty({
  x:-9.0,z:.2,w:3.0,d:2.45,wallH:2.25,roofH:.95,yaw:PI*.5,
  wallBucket:gRed,roofBucket:gTinGalv,doorBucket:gDark,pipeOff:[-.7,-.5,-.06,.05]
 })

 // HUT 3 (EAST): Faded Cobalt-Blue "PERCH PALACE"
 addClosedShanty({
  x:9.0,z:.2,w:3.0,d:2.45,wallH:2.25,roofH:.95,yaw:-PI*.5,
  wallBucket:gBlue,roofBucket:gTinGalv,doorBucket:gOchre,pipeOff:[.65,-.45,.07,-.05]
 })

 // HUT 2 (NORTH): Mustard-Ochre OPEN-FRONT "STOVE & BAIT" SHANTY
 {
  const x=0,z=-9.45,w=4.3,d=2.4,wallH=2.4,roofH=1.05,y0=.22
  addSleighRunners(x,z,w-.3,d+.6,0)
  pushDeckBox(gDeck,w,.12,d,x,y0-.04,z,false)
  pushBox(gOchre,w,wallH,.16,x,y0+wallH*.5,z-d*.5+.08)
  pushBox(gOchre,.16,wallH,d,x-w*.5+.08,y0+wallH*.5,z)
  pushBox(gOchre,.16,wallH,d,x+w*.5-.08,y0+wallH*.5,z)
  pushBox(gTrim,.19,wallH+.04,.19,x-w*.5+.06,y0+wallH*.5,z+d*.5-.05)
  pushBox(gTrim,.19,wallH+.04,.19,x+w*.5-.06,y0+wallH*.5,z+d*.5-.05)
  pushBox(gOchre,w,.34,.16,x,y0+wallH-.17,z+d*.5-.08)
  pushGable(gOchre,d,roofH,w,x,y0+wallH,z,false)
  const slopeLen=Math.hypot(d*.5+.65,roofH+.1)
  const slopeAng=atan2(roofH,d*.5+.3)
  pushBox(gTinGreen,w+.55,.08,slopeLen,x,y0+wallH+roofH*.5+.02,z+d*.25+.22,slopeAng,0,0)
  pushBox(gTinGreen,w+.55,.08,slopeLen,x,y0+wallH+roofH*.5+.02,z-d*.25-.10,-slopeAng,0,0)
  pushBox(gIron,w+.58,.09,.18,x,y0+wallH+roofH+.06,z)
  pushBox(gWin,.06,.68,.84,x-w*.5-.03,y0+1.32,z-.1)
  pushBox(gTrim,.03,.80,.96,x-w*.5-.02,y0+1.32,z-.1)
  pushBox(gWin,.06,.68,.84,x+w*.5+.03,y0+1.32,z-.1)
  pushBox(gTrim,.03,.80,.96,x+w*.5+.02,y0+1.32,z-.1)

  // Glowing Cast-Iron Potbelly Stove + Blue Coffee Pot + Birch Firewood
  const sx=-.35,sz=-9.55
  pushBox(gIron,.92,.06,.92,sx,y0+.05,sz)
  pushCyl(gIron,.28,.34,.36,10,sx,y0+.26,sz)
  pushSphere(gIron,.36,10,8,sx,y0+.66,sz,1,1.12,1)
  pushCyl(gIron,.32,.28,.24,10,sx,y0+1.06,sz)
  pushBox(gGlow,.30,.24,.08,sx,y0+.64,sz+.33)
  pushBox(gIron,.34,.04,.10,sx,y0+.74,sz+.34)
  pushBox(gIron,.34,.04,.10,sx,y0+.54,sz+.34)
  pushCyl(gBluePaint,.10,.14,.24,9,sx+.12,y0+1.30,sz+.06)
  pushCone(gBluePaint,.10,.06,9,sx+.12,y0+1.45,sz+.06)
  pushBeam(gBluePaint,[sx+.22,y0+1.24,sz+.06],[sx+.32,y0+1.36,sz+.06],.022,.015,5)
  const chimneyTop=addStovepipe(sx-.06,y0+1.16,sz-.08,3.95,.14,-.08)
  host.userData.chimneyTop=chimneyTop

  for(let r=0;r<3;r++)for(let k=0;k<4;k++){
   pushCyl(gBirch,.065,.07,.58,6,-1.68+k*.13,y0+.10+r*.12,-9.95,0,0,PI*.5)
  }
  pushBox(gDark,1.35,.86,.56,1.22,y0+.43,-9.75)
  pushCyl(gRedPaint,.16,.14,.32,9,1.05,y0+1.02,-9.68)
  pushCyl(gBrass,.14,.12,.22,9,1.46,y0+.98,-9.72)
  const menuBoard=new T.Mesh(track(new T.BoxGeometry(.86,.86,.05)),matMenu)
  menuBoard.position.set(1.55,y0+1.52,-8.36)
  host.add(menuBoard)
 }

 // HUT 4 (NW): Tar-Paper Moss-Green "THE BUNK-BOX"
 {
  const x=-8.2,z=-6.8,w=2.45,d=2.65,hFront=2.25,hBack=1.72,y0=.22,yaw=.32
  const c=cos(yaw),s=sin(yaw)
  const pt=(lx,ly,lz)=>[x+lx*c+lz*s,ly,z-lx*s+lz*c]
  addSleighRunners(x,z,w,d+.5,yaw)
  pushBox(gGreen,w,hBack,d,x,y0+hBack*.5,z,0,yaw,0)
  const wg=new T.Shape()
  wg.moveTo(-d*.5,0);wg.lineTo(d*.5,0);wg.lineTo(d*.5,hFront-hBack);wg.closePath()
  const wext=new T.ExtrudeGeometry(wg,{depth:w,bevelEnabled:false})
  wext.translate(0,0,-w*.5);wext.rotateY(-PI*.5+yaw);wext.translate(x,y0+hBack,z)
  gGreen.push(normalizeGeo(wext))
  const patch1=pt(w*.5+.03,y0+1.05,.25)
  pushBox(gTinGalv,.04,.62,.74,patch1[0],patch1[1],patch1[2],0,yaw,0)
  const sl=Math.hypot(d+.45,hFront-hBack)
  const sa=atan2(hFront-hBack,d)
  const rp=pt(0,y0+(hFront+hBack)*.5+.05,0)
  const rgeo=new T.BoxGeometry(w+.46,.08,sl)
  rgeo.rotateX(-sa);rgeo.rotateY(yaw);rgeo.translate(rp[0],rp[1],rp[2])
  gTinGreen.push(normalizeGeo(rgeo))
  const dp=pt(-.35,y0+.86,d*.5+.03)
  pushBox(gDark,.74,1.64,.07,dp[0],dp[1],dp[2],0,yaw,0)
  const wp=pt(.52,y0+1.24,d*.5+.04)
  pushBox(gWin,.62,.58,.06,wp[0],wp[1],wp[2],0,yaw,0)
  pushBox(gTrim,.72,.68,.03,wp[0],wp[1],wp[2],0,yaw,0)
  const sp=pt(-.45,y0+hBack+.25,-.5)
  addStovepipe(sp[0],sp[1],sp[2],1.35,-.06,-.04)
 }

 // ── 5. CENTRAL BRASS DIP-REEL GALLOWS, WINTER TIP-UP, JIGGING RODS & CARD-TABLE CRATE ──
 pushBeam(gDark,[-.34,0,-.2],[-.24,1.52,-.2],.075,.065,6)
 pushBeam(gDark,[1.14,0,-.2],[1.04,1.52,-.2],.075,.065,6)
 pushBox(gDark,1.52,.13,.15,.4,1.52,-.2)
 pushBeam(gIron,[-.28,1.08,-.2],[.02,1.48,-.2],.028,.028,5)
 pushBeam(gIron,[1.08,1.08,-.2],[.78,1.48,-.2],.028,.028,5)
 pushCyl(gBrass,.11,.11,.22,8,.4,1.38,-.2,0,0,PI*.5)
 const reelGroup=new T.Group()
 reelGroup.position.set(.4,1.12,-.2)
 host.add(reelGroup)
 {
  const rp=[],rb=[]
  pushCyl(rb,.13,.13,.46,10,0,0,0,0,0,PI*.5)
  pushCyl(rb,.22,.22,.03,12,-.23,0,0,0,0,PI*.5)
  pushCyl(rb,.22,.22,.03,12,.23,0,0,0,0,PI*.5)
  pushCyl(rp,.035,.035,.78,8,.20,0,0,0,0,PI*.5)
  pushBox(rp,.04,.34,.06,.56,.14,0)
  pushCyl(rb,.03,.03,.16,7,.64,.29,0,0,0,PI*.5)
  const m1=finishParts(rp,matIron,disposables)
  const m2=finishParts(rb,matBrass,disposables)
  if(m1)reelGroup.add(m1)
  if(m2)reelGroup.add(m2)
 }
 const cableMesh=new T.Mesh(track(new T.CylinderGeometry(.014,.014,2.4,6)),matIron)
 cableMesh.position.set(.4,.05,-.2)
 host.add(cableMesh)
 const haulGroup=new T.Group()
 haulGroup.position.set(.4,-.95,-.2)
 host.add(haulGroup)
 {
  const hp=[],hb=[],hw=[]
  pushSphere(hp,.21,8,7,0,0,0,1.15,.9,.95)
  pushCyl(hb,.055,.055,.022,8,.17,.06,.11,0,0,.6)
  pushBeam(hb,[-.14,.05,.12],[-.25,-.04,.17],.015,.010,5)
  pushBox(hw,.09,.28,.13,.04,-.18,.08,0,.4,.2)
  const m1=finishParts(hp,matIron,disposables)
  const m2=finishParts(hb,matBrass,disposables)
  const m3=finishParts(hw,matWeed,disposables)
  if(m1)haulGroup.add(m1)
  if(m2)haulGroup.add(m2)
  if(m3)haulGroup.add(m3)
 }

 // Clovis's winter tip-up stick + bobbing red flag
 pushBox(gDark,.72,.05,.06,-1.18,.03,.66,0,.35,0)
 pushBox(gDark,.05,.05,.72,-1.18,.03,.66,0,.35,0)
 const tipFlag=new T.Group()
 tipFlag.position.set(-1.18,.06,.66)
 host.add(tipFlag)
 {
  const s1=new T.Mesh(track(new T.CylinderGeometry(.012,.012,.68,5)),matIron)
  s1.position.y=.34;tipFlag.add(s1)
  const f1=new T.Mesh(track(new T.BoxGeometry(.24,.15,.02)),matRedPaint)
  f1.position.set(.12,.60,0);tipFlag.add(f1)
 }

 // Two animated jigging rods held over the square ice-hole by our lived-in crowd anglers!
 const jigRods=[]
 function addJigRod(hx,hy,hz,tx,tz,ph){
  const g=new T.Group()
  g.position.set(hx,hy,hz)
  g.rotation.y=atan2(tx-hx,tz-hz)
  const dx=tx-hx,dz=tz-hz,reach=Math.hypot(dx,dz)
  // Short winter birch jigging rod extending from angler's hand out over the hole
  const rod=new T.Mesh(track(new T.CylinderGeometry(.010,.018,reach,6)),matBirch)
  rod.rotation.x=PI*.42
  rod.position.set(0,.10,reach*.48)
  g.add(rod)
  // Taut fishing line dipping straight down from rod tip into the open square ice-hole!
  const line=new T.Mesh(track(new T.CylinderGeometry(.004,.004,1.55,4)),matTrim)
  line.position.set(0,-.58,reach*.94)
  g.add(line)
  host.add(g)
  jigRods.push({g,ph})
 }
 addJigRod(.74,1.04,.74,.52,.02,0)
 addJigRod(-.48,1.04,-.46,.16,-.22,2.1)

 // Lived-in Card-Playing Bait-Crate Table right beside Nora's warm Stove Shanty (1.65, -7.35)!
 {
  const cx=1.65,cz=-7.35
  // Waist-high double-stacked bait crate & plank card table
  pushBox(gDark,.86,.78,.86,cx,.39,cz)
  pushBox(gTrim,.90,.04,.90,cx,.77,cz)
  const topMesh=new T.Mesh(track(new T.PlaneGeometry(.82,.82)),matCardTop)
  topMesh.rotation.x=-PI*.5
  topMesh.position.set(cx,.795,cz)
  host.add(topMesh)
  // Two enameled tin coffee mugs & brass coins on the card crate
  pushCyl(gBluePaint,.048,.052,.11,8,cx-.26,.845,cz+.24)
  pushCyl(gRedPaint,.048,.052,.11,8,cx+.26,.845,cz-.24)
  pushCyl(gBrass,.024,.024,.012,7,cx-.14,.802,cz-.16)
  pushCyl(gBrass,.024,.024,.012,7,cx-.08,.802,cz-.18)
  // Spare wooden stool tucked beside the table (clear of standing cronies' boots!)
  const sx=cx+.84,sz=cz-.15
  pushCyl(gDark,.17,.17,.05,9,sx,.38,sz)
  for(const [lx,lz] of [[-.10,-.10],[.10,-.10],[0,.11]]){
   pushBeam(gDark,[sx+lx,.36,sz+lz],[sx+lx*1.3,0,sz+lz*1.3],.024,.020,5)
  }
 }

 // Upside-down 5-gallon fishing buckets & leaning spiral ice-auger
 pushCyl(gRedPaint,.18,.21,.44,10,-1.85,.22,1.15)
 pushCyl(gBluePaint,.18,.21,.44,10,4.55,.22,.95)
 pushCyl(gYBarrel,.16,.18,.38,9,2.15,.19,1.75)
 pushBeam(gIron,[7.55,.05,-1.05],[7.82,1.52,-1.05],.024,.024,6)
 pushBeam(gRedPaint,[7.68,1.52,-1.05],[8.08,1.52,-1.05],.022,.022,6)
 for(let k=0;k<4;k++){
  pushCyl(gIron,.11,.11,.03,8,7.58+k*.04,.16+k*.14,-1.05,.25,0,-.15)
 }

 // ── 6. TALL 13.5 m CRAZY-COMPASS MAST ──
 const mx=2.9,mz=-2.8
 pushBox(gDark,.72,.88,.72,mx,.44,mz)
 pushBeam(gDark,[mx,0,mz],[mx+.14,13.5,mz-.08],.19,.085,9)
 for(const by of [2.4,5.6,8.7,10.7,12.1]){
  const f=by/13.5
  pushCyl(gIron,.19-f*.095+.015,.19-f*.095+.015,.10,9,mx+.14*f,by,mz-.08*f)
 }
 const mastTop=[mx+.11,10.6,mz-.06]
 for(const [gx,gz] of [[mx+1.0,mz+2.6],[mx-2.4,mz-1.0],[mx+1.0,mz-1.0],[mx-1.6,mz+2.4]]){
  pushBeam(gRope,mastTop,[gx,.08,gz],.022,.022,5)
  pushCyl(gIron,.06,.06,.14,6,gx,.06,gz)
 }
 const ringX=mx+.09,ringZ=mz-.05
 pushBeam(gBrass,[ringX-1.05,8.8,ringZ],[ringX+1.05,8.8,ringZ],.036,.036,6)
 pushBeam(gBrass,[ringX,8.8,ringZ-1.05],[ringX,8.8,ringZ+1.05],.036,.036,6)
 pushCone(gBrass,.11,.26,6,ringX+1.12,8.8,ringZ,0,0,-PI*.5)
 pushCone(gBrass,.11,.26,6,ringX-1.12,8.8,ringZ,0,0,PI*.5)
 pushCone(gBrass,.11,.26,6,ringX,8.8,ringZ+1.12,PI*.5,0,0)
 pushCone(gBrass,.11,.26,6,ringX,8.8,ringZ-1.12,-PI*.5,0,0)

 const needleGroup=new T.Group()
 needleGroup.position.set(ringX,9.22,ringZ)
 host.add(needleGroup)
 {
  const npRed=[],npBrass=[]
  pushBox(npRed,1.42,.16,.36,.72,0,0)
  pushCone(npRed,.26,.54,4,1.62,0,0,0,0,-PI*.5)
  pushBox(npBrass,1.25,.14,.22,-.62,0,0)
  pushSphere(npBrass,.20,8,8,-1.32,0,0,1,.5,1)
  pushCyl(npBrass,.20,.22,.28,10,0,0,0)
  const mr=finishParts(npRed,matRedPaint,disposables)
  const mb=finishParts(npBrass,matBrass,disposables)
  if(mr)needleGroup.add(mr)
  if(mb)needleGroup.add(mb)
 }

 // Warm Masthead Storm-Lantern with quarter-size daytime glint and soft night halo!
 const lX=mx+.11,lY=10.9,lZ=mz-.06
 pushBeam(gIron,[lX,lY+.32,lZ],[lX+.46,lY+.32,lZ],.032,.032,5)
 pushCyl(gBrass,.18,.18,.08,8,lX+.46,lY+.24,lZ)
 pushCyl(gBrass,.16,.18,.08,8,lX+.46,lY-.24,lZ)
 const mastBulbMat=track(new T.MeshStandardMaterial({
  color:0xffe49e,emissive:0xffb84a,emissiveIntensity:.75,roughness:.3,metalness:0
 }))
 const mastBulb=new T.Mesh(track(new T.CylinderGeometry(.13,.13,.42,8)),mastBulbMat)
 mastBulb.position.set(lX+.46,lY,lZ)
 host.add(mastBulb)
 const haloSprites=[]
 function addLanternHalo(x,y,z,nightScale){
  const sm=track(new T.SpriteMaterial({
   map:haloTex,color:0xffe09c,transparent:true,opacity:.09,
   blending:T.AdditiveBlending,depthWrite:false
  }))
  const sp=new T.Sprite(sm)
  sp.position.set(x,y,z)
  sp.scale.set(nightScale*.24,nightScale*.24,1)
  host.add(sp)
  haloSprites.push({sp,mat:sm,nightScale})
 }
 addLanternHalo(lX+.46,lY,lZ,2.35)

 // Striped Red-and-Cream Windsock at masthead
 const sockGroup=new T.Group()
 sockGroup.position.set(mx+.13,12.65,mz-.08)
 host.add(sockGroup)
 const sockGeo=track(new T.CylinderGeometry(.14,.32,2.45,10,6,true))
 sockGeo.rotateZ(-PI*.5)
 sockGeo.translate(1.25,0,0)
 const sockBasePos=new Float32Array(sockGeo.attributes.position.array)
 const sockMesh=new T.Mesh(sockGeo,matSock)
 sockGroup.add(sockMesh)

 // ── 7. HAND-PAINTED THAW SIGNBOARD, SCULPTED MITTENS CLOTHESLINE, TOBOGGAN & LANDING LANTERNS ──
 pushCyl(gDark,.06,.07,1.98,6,-3.08,.98,2.91,0,0,.04)
 pushCyl(gDark,.06,.07,1.94,6,-1.72,.96,2.85,0,0,-.03)
 const signBoard=new T.Mesh(track(new T.BoxGeometry(1.94,.96,.07)),matSign)
 signBoard.position.set(-2.4,1.62,3.0)
 signBoard.rotation.set(0,.12,-.03)
 signBoard.castShadow=true
 host.add(signBoard)

 // Tipped-over Red Winter Toboggan & bollards on South Skiff Landing step (-0.14)
 pushBox(gRedPaint,.52,.05,1.65,-1.45,.12,5.55,.04,.22,.48)
 pushBox(gBirch,.50,.04,.38,-1.50,.26,6.46,-.62,.22,.48)
 for(const [bx,bz] of [[-1.95,4.3],[1.95,4.3],[-1.95,8.2],[1.95,8.2]]){
  pushCyl(gDark,.11,.13,.56,8,bx,.14,bz)
  pushCyl(gRope,.17,.17,.10,9,bx,-.02,bz)
 }
 const postBulbMats=[]
 for(const lx of [-1.8,1.8]){
  pushCyl(gBirch,.065,.08,2.35,7,lx,1.02,8.1)
  pushBeam(gDark,[lx,2.08,8.1],[lx-(lx>0?.32:-.32),2.08,8.1],.035,.035,5)
  const bx=lx-(lx>0?.28:-.28)
  pushCyl(gBrass,.11,.12,.06,7,bx,2.00,8.1)
  pushCyl(gBrass,.10,.11,.06,7,bx,1.70,8.1)
  const bm=track(new T.MeshStandardMaterial({
   color:0xffe296,emissive:0xffa942,emissiveIntensity:.55,roughness:.35,metalness:0
  }))
  postBulbMats.push(bm)
  const bmesh=new T.Mesh(track(new T.CylinderGeometry(.085,.085,.26,7)),bm)
  bmesh.position.set(bx,1.85,8.1)
  host.add(bmesh)
  addLanternHalo(bx,1.85,8.1,1.30)
 }

 // Clothesline with sculpted knitted mittens (rounded palms + clear thumbs + cream ribbed cuffs!)
 // and detailed red wool union-suit long-johns (cream collar, ankle/wrist cuffs & buttons)!
 const clA=[-6.9,2.45,-6.4],clB=[-2.15,2.55,-8.65]
 for(let k=0;k<8;k++){
  const u0=k/8,u1=(k+1)/8
  const p0=[clA[0]+(clB[0]-clA[0])*u0,clA[1]+(clB[1]-clA[1])*u0-Math.sin(u0*PI)*.28,clA[2]+(clB[2]-clA[2])*u0]
  const p1=[clA[0]+(clB[0]-clA[0])*u1,clA[1]+(clB[1]-clA[1])*u1-Math.sin(u1*PI)*.28,clA[2]+(clB[2]-clA[2])*u1]
  pushBeam(gRope,p0,p1,.016,.016,5)
 }
 const laundryItems=[]
 for(let i=0;i<6;i++){
  const u=(i+1)/7
  const lx=clA[0]+(clB[0]-clA[0])*u
  const ly=clA[1]+(clB[1]-clA[1])*u-Math.sin(u*PI)*.28
  const lz=clA[2]+(clB[2]-clA[2])*u
  const item=new T.Group()
  item.position.set(lx,ly,lz)
  item.rotation.y=atan2(clB[0]-clA[0],clB[2]-clA[2])+PI*.5
  const mat=i===2?matRedPaint:i%2?matBluePaint:matOchreHut
  if(i===2){
   const lp=[],lt=[]
   // Red wool union-suit body, sleeves & two legs
   pushBox(lp,.36,.44,.065,0,-.26,0)
   pushBox(lp,.15,.44,.065,-.11,-.68,0,0,0,-.06)
   pushBox(lp,.15,.44,.065,.11,-.68,0,0,0,.06)
   pushBox(lp,.13,.36,.055,-.24,-.24,0,0,0,.22)
   pushBox(lp,.13,.36,.055,.24,-.24,0,0,0,-.22)
   // Cream collar, ankle/wrist cuffs & 3 front buttons
   pushBox(lt,.18,.07,.075,0,-.05,0)
   pushBox(lt,.16,.065,.075,-.12,-.89,0)
   pushBox(lt,.16,.065,.075,.12,-.89,0)
   pushBox(lt,.14,.06,.065,-.28,-.40,0,0,0,.22)
   pushBox(lt,.14,.06,.065,.28,-.40,0,0,0,-.22)
   for(const by of [-.14,-.24,-.34])pushSphere(lt,.022,6,5,0,by,.042)
   const m1=finishParts(lp,mat,disposables,false)
   const m2=finishParts(lt,matTrim,disposables,false)
   if(m1)item.add(m1)
   if(m2)item.add(m2)
  }else{
   // Sculpted knitted winter mitten: rounded oval palm + bold angled thumb + contrast cream ribbed cuff!
   const mp=[],mc=[]
   const thumbDir=i%2?1:-1
   // Rounded knitted palm (soft flattened oval, never a sharp brick!)
   pushSphere(mp,.13,10,8,0,-.25,0,.85,1.18,.42)
   // Distinct rounded knitted thumb sticking unmistakably out the side!
   pushSphere(mp,.062,8,7,thumbDir*.115,-.23,0,.78,1.35,.48,0,0,-thumbDir*.72)
   pushSphere(mp,.042,7,6,thumbDir*.155,-.27,0,1,1,.55)
   // Ribbed cream wool wrist cuff + clothespin at top
   pushCyl(mc,.082,.092,.10,10,0,-.075,0,0,0,0)
   pushBox(mc,.04,.07,.05,0,-.01,0)
   const m1=finishParts(mp,mat,disposables,false)
   const m2=finishParts(mc,matTrim,disposables,false)
   if(m1)item.add(m1)
   if(m2)item.add(m2)
  }
  host.add(item)
  laundryItems.push({g:item,phase:i*1.1})
 }

 // Festive pennant bunting strung from Mast to Barn-Red Hut and Cobalt-Blue Hut
 for(const [pa,pb] of [
  [[mx+.08,7.2,mz-.04],[-7.6,3.2,.2]],
  [[mx+.08,7.2,mz-.04],[7.6,3.2,.2]]
 ]){
  for(let k=0;k<8;k++){
   const u0=k/8,u1=(k+1)/8
   const q0=[pa[0]+(pb[0]-pa[0])*u0,pa[1]+(pb[1]-pa[1])*u0-Math.sin(u0*PI)*.55,pa[2]+(pb[2]-pa[2])*u0]
   const q1=[pa[0]+(pb[0]-pa[0])*u1,pa[1]+(pb[1]-pa[1])*u1-Math.sin(u1*PI)*.55,pa[2]+(pb[2]-pa[2])*u1]
   pushBeam(gRope,q0,q1,.014,.014,4)
  }
  for(let i=1;i<=7;i++){
   const u=i/8
   const px=pa[0]+(pb[0]-pa[0])*u
   const py=pa[1]+(pb[1]-pa[1])*u-Math.sin(u*PI)*.55
   const pz=pa[2]+(pb[2]-pa[2])*u
   const bkt=i%3===0?gRedPaint:i%3===1?gBluePaint:gTrim
   pushCone(bkt,.16,.34,3,px,py-.18,pz,PI,0,0)
  }
 }

 const addMesh=(parts,mat,shadow=true)=>{
  const m=finishParts(parts,mat,disposables,shadow)
  if(m)host.add(m)
 }
 addMesh(gDeck,matDeck)
 addMesh(gDark,matDarkWood)
 addMesh(gTrim,matTrim)
 addMesh(gRed,matRedHut)
 addMesh(gOchre,matOchreHut)
 addMesh(gBlue,matBlueHut)
 addMesh(gGreen,matGreenHut)
 addMesh(gTinGalv,matTinGalv)
 addMesh(gTinGreen,matTinGreen)
 addMesh(gYBarrel,matYBarrel)
 addMesh(gCBarrel,matCBarrel)
 addMesh(gIron,matIron)
 addMesh(gBrass,matBrass)
 addMesh(gRedPaint,matRedPaint)
 addMesh(gBluePaint,matBluePaint)
 addMesh(gRope,matRope,false)
 addMesh(gWeed,matWeed,false)
 addMesh(gBirch,matBirch)
 addMesh(gWin,matWin,false)
 addMesh(gGlow,matStoveGlow,false)

 // ── 8. SOFT FEATHERED BIRCH WOODSMOKE SPRITES ──
 const smokePuffs=[]
 const cTop=host.userData.chimneyTop||[-.41,5.2,-9.63]
 for(let i=0;i<9;i++){
  const smat=track(new T.SpriteMaterial({map:smokeTex,color:0xf0ede6,transparent:true,opacity:.45,depthWrite:false}))
  const sp=new T.Sprite(smat)
  host.add(sp)
  smokePuffs.push({m:sp,mat:smat,phase:i/9})
 }

 // ── 9. WHEELING LAKE GULLS OVER THE HAMLET ──
 const gulls=[]
 const gullGeo=track(new T.BoxGeometry(.82,.04,.16))
 const gullMat=track(new T.MeshStandardMaterial({color:0xf2f0ea,roughness:.75,metalness:0}))
 for(let i=0;i<3;i++){
  const g=new T.Group()
  const wL=new T.Mesh(gullGeo,gullMat);wL.scale.x=.5;wL.position.x=-.20
  const wR=new T.Mesh(gullGeo,gullMat);wR.scale.x=.5;wR.position.x=.20
  g.add(wL,wR)
  host.add(g)
  gulls.push({g,wL,wR,r:10.5+i*3.2,h:11.5+i*1.8,spd:.24+i*.06,ph:i*2.1})
 }

 // ── 10. SHARED CROWD (g.towns.throng): 2 JIGGING AT THE ICE-HOLE, 2 PLAYING CARDS BY THE STOVE, 1 RAIL WATCHER ──
 let crowdList=null
 const crowdSpot=new T.Vector3(),crowdDir=new T.Vector3()
 function initHamletCrowd(throng){
  const list=[]
  const addGuest=(spec,seed)=>{
   const r=seeded(seed%99991+1);r()
   const who=throng.add({
    as:spec.as,look:outfit(spec.as,r),
    size:women.has(spec.as)?.95+r()*.04:.99+r()*.05,
    thing:spec.prop||null
   })
   who.offset=0
   who.shotId=false
   list.push({...spec,who,seed})
  }
  // Two anglers actively jigging right over the open central floor-hole using the built-in angling clip!
  addGuest({kind:'jigger',as:'sailor',x:.84,z:.92,tx:.45,tz:-.15,clip:'angle'},24101)
  addGuest({kind:'jigger',as:'rover',x:-.64,z:-.58,tx:.35,tz:-.20,clip:'angle'},24137)
  // Two cronies playing cards across the waist-high bait-crate table right by Nora's glowing stove!
  addGuest({kind:'cards',as:'merchant',x:1.65,z:-6.56,tx:1.65,tz:-7.35,clip:'tally',alt:'chat'},24179)
  addGuest({kind:'cards',as:'clerk',x:1.65,z:-8.14,tx:1.65,tz:-7.35,clip:'chat',alt:'clap'},24211)
  // One bundled winter-stubborn angler leaning over the west catwalk rail watching the yellow barrels
  addGuest({kind:'watcher',as:'deckhand',x:-4.95,z:1.38,tx:-5.2,tz:4.2,clip:'lean'},24253)
  return list
 }

 // Warm dusk/night point lights illuminating stove veranda, card table, central ice-hole & mast!
 if(kit.lights){
  kit.lights.push(
   {x:0,y:2.1,z:-8.2,r:18,color:0xff9c44,on:g=>.35+(1-(g.day??1))*.65},
   {x:0,y:2.4,z:7.6,r:16,color:0xffb252,on:g=>1-(g.day??1)*.85},
   {x:2.9,y:10.9,z:-2.8,r:28,color:0xffc666,on:g=>1-(g.day??1)*.88}
  )
 }

 // ── 11. LIVE PER-FRAME ANIMATION TICK (receives single env object from src/sites.js!) ──
 const EAST_LOCAL=.18
 const prevTurn=kit.turn
 kit.turn=env=>{
  prevTurn?.(env)
  const {t=0,g,state,night=0}=env||{}
  const wTime=g?.w?.time??t
  const dusk=max(0,min(1,night*1.25))

  const reelSt=state?.state?.['ice-hut-hamlet.reel']??g?.w?.province?.sites?.state?.['ice-hut-hamlet.reel']
  const reelActive=!!(reelSt&&reelSt.until>wTime)
  const reelFrac=reelActive?min(1,max(0,(wTime-(reelSt.at||wTime))/max(1,(reelSt.until-(reelSt.at||wTime))))):0

  // Crazy-Compass Needle twitches east toward Iron Island; locks dead steady during paired haul!
  if(reelActive&&reelSt.paired){
   needleGroup.rotation.y=EAST_LOCAL+sin(t*14)*.025
  }else{
   needleGroup.rotation.y=EAST_LOCAL+sin(t*1.9)*.52+sin(t*4.7)*.22+cos(t*.85)*.28
  }

  // Dip-reel drum & rising weed-wrapped magnetite lodestone curio
  if(reelActive){
   reelGroup.rotation.x=t*(reelSt.paired?4.2:2.1)
   const lift=reelSt.paired?sin(reelFrac*PI)*1.95:sin(reelFrac*PI)*.72
   haulGroup.position.y=-.95+lift
   haulGroup.rotation.y=t*1.6
  }else{
   reelGroup.rotation.x=sin(t*.4)*.08
   haulGroup.position.y=-.95+sin(t*1.2)*.04
  }

  // Bobbing winter tip-up flag & live anglers' birch jigging rods
  tipFlag.rotation.z=sin(t*2.4)*.14+sin(t*5.1)*.04
  for(const jr of jigRods){
   jr.g.rotation.x=sin(t*3.1+jr.ph)*.12+sin(t*6.4+jr.ph)*.04
  }

  // Windsock ripples in the west lake breeze
  const sp=sockGeo.attributes.position
  for(let i=0;i<sp.count;i++){
   const bx=sockBasePos[i*3],by=sockBasePos[i*3+1],bz=sockBasePos[i*3+2]
   const u=max(0,bx/2.45)
   sp.setXYZ(i,bx,by+sin(t*5.2-u*4.5)*.14*u,bz+cos(t*3.9-u*3.8)*.18*u)
  }
  sp.needsUpdate=true
  sockGroup.rotation.y=-.25+sin(t*.7)*.16

  // Laundry mittens & red long-johns sway gently
  for(const l of laundryItems){
   l.g.rotation.x=sin(t*2.3+l.phase)*.22+.12
  }

  // Soft wispy white woodsmoke rising and dissipating east from Nora's stove
  for(const p of smokePuffs){
   const u=(t*.14+p.phase)%1
   p.m.position.set(cTop[0]+u*3.6+sin(t*1.1+p.phase*6.28)*.35,cTop[1]+.25+u*4.9,cTop[2]+u*.85)
   const sc=.65+u*2.85
   p.m.scale.set(sc,sc*.86,1)
   p.mat.opacity=sin(u*PI)*.48*(1-u*.35)
  }

  // Broken-up two-layer lacy sea-foam drifts, swells & breaks apart with the waves!
  if(foamMeshA){
   foamMeshA.position.set(sin(t*1.35)*.18,sin(t*1.9)*.04,cos(t*1.15)*.16)
   const sa=1+sin(t*1.65)*.06
   foamMeshA.scale.set(sa,1,1+cos(t*1.45)*.05)
   matFoamA.opacity=.34+.20*(.5+.5*sin(t*1.7))
  }
  if(foamMeshB){
   foamMeshB.position.set(cos(t*1.10+1.4)*.22,cos(t*1.65+.8)*.04,sin(t*1.30+2.1)*.19)
   const sb=1+cos(t*1.40+1.1)*.07
   foamMeshB.scale.set(sb,1,1+sin(t*1.25+.7)*.06)
   matFoamB.opacity=.28+.20*(.5+.5*cos(t*1.45+1.9))
  }

  // Windows & delicate lantern halos: 1/4 size & faint by day, soft warm glow at night!
  matWin.emissiveIntensity=.18+dusk*1.35
  mastBulbMat.emissiveIntensity=.35+dusk*1.55
  for(const bm of postBulbMats)bm.emissiveIntensity=.28+dusk*1.35
  for(const h of haloSprites){
   const hs=h.nightScale*(.24+.76*dusk)
   h.sp.scale.set(hs,hs,1)
   h.mat.opacity=.08+dusk*.34+sin(t*3.1)*.02*dusk
  }

  // Shared GPU crowd placed in exact absolute floating-deck coordinates!
  const throng=g?.towns?.throng
  if(throng){
   if(!crowdList)crowdList=initHamletCrowd(throng)
   const deckMat=(kit.root.parent&&kit.root.parent!==kit.scene?kit.root.parent:kit.root).matrix
   const placeGuest=(who,lx,ly,lz,localYaw,clip,runT,prop)=>{
    crowdSpot.set(lx,ly,lz).applyMatrix4(deckMat)
    crowdDir.set(-sin(localYaw),0,-cos(localYaw)).transformDirection(deckMat)
    who.put(crowdSpot.x,crowdSpot.y,crowdSpot.z,atan2(-crowdDir.x,-crowdDir.z),clip,runT,prop)
   }
   for(const e of crowdList){
    const yaw=atan2(-(e.tx-e.x),-(e.tz-e.z))
    let clip=e.clip
    if(e.kind==='cards'){
     // Alternate playing/tallying a card and reacting across the crate table!
     const turn=((Math.floor(wTime*.22)+e.seed)%3)
     clip=turn===0?e.alt:e.clip
    }
    placeGuest(e.who,e.x,0,e.z,yaw,clip,wTime+e.seed*.07,e.prop||null)
   }
  }

  // Wheeling gulls overhead
  for(const gu of gulls){
   const a=t*gu.spd+gu.ph
   gu.g.position.set(cos(a)*gu.r,gu.h+sin(t*1.1+gu.ph)*.6,sin(a)*gu.r)
   gu.g.rotation.y=-a
   const fl=sin(t*6.2+gu.ph*3)*.38
   gu.wL.rotation.z=fl;gu.wR.rotation.z=-fl
  }
 }

 onKitClose(kit,()=>{
  if(crowdList){for(const e of crowdList)e.who.leave();crowdList=null}
  host.removeFromParent()
  for(const d of disposables)d.dispose()
 })
}

// Ultra-cheap distant horizon silhouette (visible 220 m to 1,550 m across the empty lower lake!).
export function distantIceHutHamlet(b,s){
 if(s.settle?.id!=='ice-hut-hamlet')return
 b.box('oak',0x7a5e40,0,-.22,0,18.5,.38,14.5)
 b.box('plain',0xd0a032,-8.4,-.40,0,4.8,.50,5.2)
 b.box('plain',0xd0a032,8.4,-.40,0,4.8,.50,5.2)
 b.box('plain',0xd0a032,0,-.40,-8.6,6.0,.50,4.6)
 b.box('plain',0x9a3326,-9.0,1.4,.2,2.6,2.6,3.1)
 b.box('plain',0xc89434,0,1.5,-9.4,4.3,2.8,2.5)
 b.box('plain',0x3d668c,9.0,1.4,.2,2.6,2.6,3.1)
 b.box('plain',0x415b43,-8.2,1.2,-6.8,2.5,2.2,2.7)
 b.round('oak',0x6c5137,2.9,0,-2.8,.20,13.5,.09,6)
 b.box('plain',0xb82e24,3.4,9.2,-2.8,2.9,.34,.36)
 b.box('plain',0xb82e24,4.0,12.6,-2.8,2.4,.55,.18)
 b.round('lit',0xffca64,3.3,10.9,-2.8,.36,.52,.32,7)
}

registerProp('ice-hut-hamlet',buildIceHutHamlet)
