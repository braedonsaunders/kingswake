// The Spring-Refuser Ice-Hut Hamlet (`ice-hut-hamlet`): four brightly painted winter
// ice-fishing shanties lashed onto yellow/cedar emergency flotation barrels and wooden
// catwalks five kilometres west of Iron Island, with sleigh runners still dripping weed,
// an open-front stove-and-bait shanty, a central summer ice-hole dip-reel, and a 13.5 m
// crazy-compass mast twitching east toward Iron Island's magnetic ore.
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {registerProp} from './registry.js'
import {onKitClose} from '../wonders/stopArt.js'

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

function pushSphere(list,r,ws,hs,x,y,z,sx=1,sy=1,sz=1){
 const g=new T.SphereGeometry(r,ws,hs)
 if(sx!==1||sy!==1||sz!==1)g.scale(sx,sy,sz)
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

// Triangular gable prism extruded along depth D (ridge runs along Z if alongZ else X).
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
 // Subtle winter spray & lake-salt weathering near bottom sill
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
 // Iron hoops along barrel length
 ctx.fillStyle=hoopHex
 for(const hy of [22,74,174,226])ctx.fillRect(0,hy,256,11)
 // Wet darkened water-soaked waterline belly + olive weed stain
 const wet=ctx.createLinearGradient(0,0,256,0)
 wet.addColorStop(0,'rgba(16,24,18,0.42)')
 wet.addColorStop(.26,'rgba(22,34,20,0.04)')
 wet.addColorStop(.74,'rgba(22,34,20,0.04)')
 wet.addColorStop(1,'rgba(16,24,18,0.42)')
 ctx.fillStyle=wet;ctx.fillRect(0,0,256,256)
 const tex=new T.CanvasTexture(c)
 tex.wrapS=tex.wrapT=T.RepeatWrapping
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
 // Original white lettering: ICE STILL SAFE
 ctx.fillStyle='#ece4d2';ctx.font='bold 56px Georgia, serif';ctx.textAlign='center'
 ctx.fillText('ICE STILL SAFE',256,88)
 // Bold red paint strike-through across ICE
 ctx.strokeStyle='#b42c22';ctx.lineWidth=14;ctx.lineCap='round'
 ctx.beginPath();ctx.moveTo(58,76);ctx.lineTo(188,62);ctx.stroke()
 ctx.beginPath();ctx.moveTo(62,56);ctx.lineTo(184,88);ctx.stroke()
 // Repainted yellow lettering underneath: BARRELS STILL SAFE
 ctx.fillStyle='#f2c64b';ctx.font='bold 46px Georgia, serif'
 ctx.fillText('BARRELS STILL SAFE',256,168)
 // Small pencilled signature note
 ctx.fillStyle='#dfd5be';ctx.font='italic 22px Georgia, serif'
 ctx.fillText('Runners stay greased till Dec. - C. Gauthier',256,218)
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
 // Frost filigree in corners
 ctx.fillStyle='rgba(255,252,245,0.22)'
 ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(34,0);ctx.lineTo(0,34);ctx.fill()
 ctx.beginPath();ctx.moveTo(128,0);ctx.lineTo(94,0);ctx.lineTo(128,34);ctx.fill()
 ctx.beginPath();ctx.moveTo(0,128);ctx.lineTo(34,128);ctx.lineTo(0,94);ctx.fill()
 ctx.beginPath();ctx.moveTo(128,128);ctx.lineTo(94,128);ctx.lineTo(128,94);ctx.fill()
 // Mullions
 ctx.fillStyle='#3c2a1b'
 ctx.fillRect(60,0,8,128);ctx.fillRect(0,60,128,8)
 ctx.strokeStyle='#3c2a1b';ctx.lineWidth=10;ctx.strokeRect(5,5,118,118)
 const tex=new T.CanvasTexture(c)
 tex.colorSpace=T.SRGBColorSpace
 return tex
}

function makeHaloTex(){
 const c=document.createElement('canvas');c.width=128;c.height=128
 const ctx=c.getContext('2d')
 const g=ctx.createRadialGradient(64,64,2,64,64,62)
 g.addColorStop(0,'rgba(255,232,168,0.95)')
 g.addColorStop(.32,'rgba(255,182,84,0.48)')
 g.addColorStop(.70,'rgba(235,126,42,0.14)')
 g.addColorStop(1,'rgba(220,100,28,0)')
 ctx.fillStyle=g;ctx.fillRect(0,0,128,128)
 const tex=new T.CanvasTexture(c)
 tex.colorSpace=T.SRGBColorSpace
 return tex
}


function makeSmokeTex(){
 const c=document.createElement('canvas');c.width=128;c.height=128
 const ctx=c.getContext('2d')
 const g=ctx.createRadialGradient(64,64,6,64,64,60)
 g.addColorStop(0,'rgba(240,237,230,0.68)')
 g.addColorStop(.45,'rgba(226,224,218,0.36)')
 g.addColorStop(.82,'rgba(215,214,210,0.08)')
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
 const thawSignTex=track(makeThawSignTex())
 const menuTex=track(makeChalkMenuTex())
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
  map:winTex,emissive:0xffa63e,emissiveMap:winTex,emissiveIntensity:.35,roughness:.42,metalness:.08
 }))
 const matStoveGlow=track(new T.MeshStandardMaterial({
  color:0xff7626,emissive:0xff5814,emissiveIntensity:1.65,roughness:.4,metalness:.05
 }))
 const matHoleWater=track(new T.MeshStandardMaterial({
  color:0x13303e,roughness:.18,metalness:.25,transparent:true,opacity:.92
 }))
 const matSign=track(new T.MeshStandardMaterial({map:thawSignTex,roughness:.84,metalness:.02}))
 const matMenu=track(new T.MeshStandardMaterial({map:menuTex,roughness:.88,metalness:.02}))
 const matSock=track(new T.MeshStandardMaterial({map:sockTex,roughness:.82,metalness:.02,side:T.DoubleSide}))
 const matFoam=track(new T.MeshBasicMaterial({color:0xe8f3f7,transparent:true,opacity:.32,depthWrite:false,side:T.DoubleSide}))
 const matSmoke=track(new T.MeshStandardMaterial({color:0xe8e4dc,roughness:.96,metalness:0,transparent:true,opacity:.44,depthWrite:false}))

 // Static geometry buckets
 const gDeck=[],gDark=[],gTrim=[],gRed=[],gOchre=[],gBlue=[],gGreen=[]
 const gTinGalv=[],gTinGreen=[],gYBarrel=[],gCBarrel=[],gIron=[],gBrass=[]
 const gRedPaint=[],gBluePaint=[],gRope=[],gWeed=[],gBirch=[],gWin=[],gGlow=[]

 // ── 1. WALKABLE TIMBER DECKS & CENTRAL FRAMED ICE-HOLE ──
 // Build central 7.8x7.8 deck in 4 straight plank sections around the square floor-hole
 // at (0.4, -0.2), hole size 1.24 x 1.24 (x: -0.22..1.02, z: -0.82..0.42).
 pushDeckBox(gDeck,3.68,.16,7.8,-2.06,-.08,0,false)  // West side of central plaza (-3.9..-0.22)
 pushDeckBox(gDeck,2.88,.16,7.8,2.46,-.08,0,false)   // East side of central plaza (1.02..3.9)
 pushDeckBox(gDeck,1.24,.16,3.08,.4,-.08,-2.36,false) // North of hole (-3.9..-0.82)
 pushDeckBox(gDeck,1.24,.16,3.48,.4,-.08,2.16,false)  // South of hole (0.42..3.9)
 // Raised timber coaming & dark water plane inside the central summer ice-hole
 pushBox(gDark,1.44,.16,.12,.4,.04,-.88)
 pushBox(gDark,1.44,.16,.12,.4,.04,.48)
 pushBox(gDark,.12,.16,1.24,-.28,.04,-.2)
 pushBox(gDark,.12,.16,1.24,1.08,.04,-.2)
 // Inner submerged shadow frame
 pushBox(gDark,1.28,.45,.08,.4,-.32,-.84)
 pushBox(gDark,1.28,.45,.08,.4,-.32,.44)
 pushBox(gDark,.08,.45,1.28,-.24,-.32,-.2)
 pushBox(gDark,.08,.45,1.28,1.04,-.32,-.2)
 // Shimmering open-water surface inside the ice-hole
 const holeWater=new T.Mesh(track(new T.PlaneGeometry(1.22,1.22)),matHoleWater)
 holeWater.rotation.x=-PI*.5
 holeWater.position.set(.4,-.42,-.2)
 host.add(holeWater)

 // South skiff landing stage + catwalks + 4 hut float pads (matching shared/settle/middle.js decks!)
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
 // Catwalk rope handrails (low cedar stanchions + sagging hemp ropes)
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

 // ── 2. EMERGENCY FLOTATION BARRELS (YELLOW & CEDAR), LASHINGS, WEED & FOAM ──
 const foamRings=[]
 function addBarrel(x,z,yaw,yellow=true){
  const list=yellow?gYBarrel:gCBarrel
  // Barrel horizontal along local Z (length 1.06, radius 0.37) floating right at y = -0.34
  const c=cos(yaw),s=sin(yaw)
  const g=new T.CylinderGeometry(.42,.42,1.16,12)
  // Slight barrel belly bulge
  const pos=g.attributes.position
  for(let i=0;i<pos.count;i++){
   const py=pos.getY(i)
   const bulge=1+.11*(1-(py/.53)*(py/.53))
   pos.setX(i,pos.getX(i)*bulge)
   pos.setZ(i,pos.getZ(i)*bulge)
  }
  g.rotateX(PI*.5)
  g.rotateY(yaw)
  g.translate(x,-.44,z)
  list.push(normalizeGeo(g))
  // Tarred hemp lashing straps wrapping barrel up to deck cribbing
  for(const off of [-.32,.32]){
   const lx=x+s*off,lz=z+c*off
   pushBeam(gRope,[lx-c*.36,-.20,lz+s*.36],[lx-c*.22,-.08,lz+s*.22],.026,.026,5)
   pushBeam(gRope,[lx+c*.36,-.20,lz-s*.36],[lx+c*.22,-.08,lz-s*.22],.026,.026,5)
  }
  // Olive-green lake-weed strands clinging to wet barrel undersides
  for(let k=-1;k<=1;k++){
   const wx=x+s*(k*.32)+c*.34,wz=z+c*(k*.32)-s*.34
   pushBox(gWeed,.07,.38,.15,wx,-.62,wz,0,yaw+.3*k,.18*k)
  }
  foamRings.push({x,z,yaw})
 }

 // Central plaza perimeter barrels (8 barrels)
 for(const [bx,bz,by,yel] of [
  [-3.85,-2.6,0,true],[-3.85,2.6,0,false],[3.85,-2.6,0,false],[3.85,2.6,0,true],
  [-2.6,3.85,PI*.5,true],[2.6,3.85,PI*.5,false],[-2.6,-3.85,PI*.5,false],[2.6,-3.85,PI*.5,true]
 ])addBarrel(bx,bz,by,yel)
 // South skiff landing barrels (6 barrels)
 for(const [bx,bz,by,yel] of [
  [-2.25,4.9,0,true],[-2.25,7.3,0,false],[2.25,4.9,0,false],[2.25,7.3,0,true],
  [-1.1,8.65,PI*.5,true],[1.1,8.65,PI*.5,true]
 ])addBarrel(bx,bz,by,yel)
 // West Hut barrels (6 barrels: bold yellow & cedar pontoons visible along the sides!)
 for(const [bx,bz,by,yel] of [
  [-10.65,-1.2,0,true],[-10.65,1.5,0,true],[-6.25,-1.5,0,false],[-6.25,1.8,0,true],
  [-8.4,-2.35,PI*.5,true],[-8.4,2.75,PI*.5,false]
 ])addBarrel(bx,bz,by,yel)
 // North Stove Shanty barrels (6 barrels)
 for(const [bx,bz,by,yel] of [
  [-2.95,-7.6,0,true],[-2.95,-9.8,0,false],[2.95,-7.6,0,false],[2.95,-9.8,0,true],
  [-1.6,-10.85,PI*.5,true],[1.6,-10.85,PI*.5,true]
 ])addBarrel(bx,bz,by,yel)
 // East Hut barrels (6 barrels)
 for(const [bx,bz,by,yel] of [
  [10.65,-1.2,0,true],[10.65,1.5,0,false],[6.25,-1.5,0,true],[6.25,1.8,0,false],
  [8.4,-2.35,PI*.5,false],[8.4,2.75,PI*.5,true]
 ])addBarrel(bx,bz,by,yel)
 // NW Bunk-Box barrels (4 barrels)
 for(const [bx,bz,by,yel] of [
  [-9.75,-6.4,0,true],[-5.55,-7.2,0,false],[-7.6,-8.45,PI*.5,true],[-7.6,-4.45,PI*.5,true]
 ])addBarrel(bx,bz,by,yel)

 // Animated water-foam collar sheet hugging barrel waterlines
 const foamParts=[]
 for(const f of foamRings){
  const rg=new T.RingGeometry(.52,.78,12)
  rg.rotateX(-PI*.5)
  rg.scale(1.15,1,.78)
  rg.rotateY(f.yaw)
  rg.translate(f.x,-.54,f.z)
  foamParts.push(normalizeGeo(rg))
 }
 const foamMesh=finishParts(foamParts,matFoam,disposables,false)
 if(foamMesh)host.add(foamMesh)

 // ── 3. WOODEN SLEIGH RUNNERS BOLTED VISIBLY UNDERNEATH EVERY ICE HUT ──
 // The visual joke before a word is spoken: curved ash sleigh runners with upturned noses
 // sticking right out fore and aft from beneath the floating huts, dripping lake-weed!
 function addSleighRunners(cx,cz,spanW,len,yaw){
  const c=cos(yaw),s=sin(yaw)
  const pt=(lx,ly,lz)=>[cx+lx*c+lz*s,ly,cz-lx*s+lz*c]
  for(const side of [-1,1]){
   const rx=side*(spanW*.42)
   // Straight main runner beam sitting right on the deck skids
   pushBeam(gDark,pt(rx,.07,-len*.52),pt(rx,.07,len*.52),.075,.075,6)
   // Iron shoe strip underneath
   pushBeam(gIron,pt(rx,.01,-len*.50),pt(rx,.01,len*.50),.026,.026,5)
   // Upturned curved sleigh nose at front (+Z) and tail (-Z)
   pushBeam(gDark,pt(rx,.07,len*.52),pt(rx,.24,len*.64),.068,.055,6)
   pushBeam(gDark,pt(rx,.24,len*.64),pt(rx,.46,len*.69),.055,.042,6)
   pushBeam(gDark,pt(rx,.07,-len*.52),pt(rx,.22,-len*.63),.068,.052,6)
   // Cross-knees bolting runner up into hut sill
   for(const kz of [-len*.34,0,len*.34]){
    pushBeam(gDark,pt(rx,.08,kz),pt(rx,.28,kz),.055,.055,5)
   }
   // Lake-weed draped over the front runner nose
   const wp=pt(rx,.12,len*.58)
   pushBox(gWeed,.09,.28,.12,wp[0],wp[1]-.14,wp[2],0,yaw,.14*side)
  }
 }

 // ── 4. FOUR DISTINCT COLOURFUL ICE-FISHING SHANTIES ──
 function addStovepipe(x,yBase,z,h,leanX=0,leanZ=0){
  const top=[x+leanX,yBase+h,z+leanZ]
  pushBeam(gIron,[x,yBase,z],top,.09,.085,8)
  // Riveted flashing collar at roof
  pushCyl(gIron,.14,.16,.12,8,x,yBase+.08,z)
  // Conical rain-cap on 3 struts
  pushCone(gIron,.19,.11,8,top[0],top[1]+.14,top[2])
  pushBeam(gIron,top,[top[0]+.09,top[1]+.10,top[2]],.014,.014,4)
  pushBeam(gIron,top,[top[0]-.09,top[1]+.10,top[2]],.014,.014,4)
  return top
 }

 // Helper for closed 3-window/door pitched ice shanty (Huts 1 & 3)
 function addClosedShanty({x,z,w,d,wallH,roofH,yaw,wallBucket,roofBucket,doorBucket,pipeOff}){
  const c=cos(yaw),s=sin(yaw)
  const pt=(lx,ly,lz)=>[x+lx*c+lz*s,ly,z-lx*s+lz*c]
  const y0=.24 // lifted cleanly onto its wooden sleigh runners!
  addSleighRunners(x,z,w,d+.55,yaw)
  // Main planked shanty box
  pushBox(wallBucket,w,wallH,d,x,y0+wallH*.5,z,0,yaw,0)
  // Gable end triangles (ridge runs along local Z)
  const g1=new T.Shape()
  g1.moveTo(-w*.5,0);g1.lineTo(w*.5,0);g1.lineTo(0,roofH);g1.closePath()
  const ext=new T.ExtrudeGeometry(g1,{depth:d,bevelEnabled:false})
  ext.translate(0,0,-d*.5);ext.rotateY(yaw);ext.translate(x,y0+wallH,z)
  wallBucket.push(normalizeGeo(ext))
  // Cream corner boards & roof fascia trim
  for(const sx of [-1,1])for(const sz of [-1,1]){
   const cp=pt(sx*(w*.5-.02),y0+wallH*.5,sz*(d*.5-.02))
   pushBox(gTrim,.12,wallH+.06,.12,cp[0],cp[1],cp[2],0,yaw,0)
  }
  // Pitched corrugated tin roof slopes with generous overhang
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
  // Ridge cap
  pushBox(gIron,.18,.09,d+.50,x,y0+wallH+roofH+.05,z,0,yaw,0)
  // Front door (+Z face in local coords -> faces plaza!)
  const dp=pt(-.35,y0+.92,d*.5+.03)
  pushBox(doorBucket,.82,1.76,.08,dp[0],dp[1],dp[2],0,yaw,0)
  pushBox(gTrim,.94,1.88,.04,dp[0],dp[1],dp[2],0,yaw,0)
  const knob=pt(-.04,y0+.90,d*.5+.08)
  pushSphere(gBrass,.045,6,6,knob[0],knob[1],knob[2])
  // Glowing frosted window on front face beside door + side window
  const wp1=pt(.56,y0+1.28,d*.5+.04)
  pushBox(gWin,.72,.66,.06,wp1[0],wp1[1],wp1[2],0,yaw,0)
  pushBox(gTrim,.84,.78,.03,wp1[0],wp1[1],wp1[2],0,yaw,0)
  const wp2=pt(w*.5+.04,y0+1.28,0)
  pushBox(gWin,.06,.66,.78,wp2[0],wp2[1],wp2[2],0,yaw,0)
  pushBox(gTrim,.03,.78,.90,wp2[0],wp2[1],wp2[2],0,yaw,0)
  const wp3=pt(-w*.5-.04,y0+1.28,0)
  pushBox(gWin,.06,.66,.78,wp3[0],wp3[1],wp3[2],0,yaw,0)
  pushBox(gTrim,.03,.78,.90,wp3[0],wp3[1],wp3[2],0,yaw,0)
  // Crooked stovepipe
  const sp=pt(pipeOff[0],y0+wallH+roofH*.55,pipeOff[1])
  return addStovepipe(sp[0],sp[1],sp[2],1.45,pipeOff[2]||0,pipeOff[3]||0)
 }

 // HUT 1 (WEST): Barn-Red "THE JANUARY" facing East (+X -> yaw = +PI/2)
 addClosedShanty({
  x:-9.0,z:.2,w:3.0,d:2.45,wallH:2.25,roofH:.95,yaw:PI*.5,
  wallBucket:gRed,roofBucket:gTinGalv,doorBucket:gDark,pipeOff:[-.7,-.5,-.06,.05]
 })

 // HUT 3 (EAST): Faded Cobalt-Blue "PERCH PALACE" facing West (-X -> yaw = -PI/2)
 addClosedShanty({
  x:9.0,z:.2,w:3.0,d:2.45,wallH:2.25,roofH:.95,yaw:-PI*.5,
  wallBucket:gBlue,roofBucket:gTinGalv,doorBucket:gOchre,pipeOff:[.65,-.45,.07,-.05]
 })

 // HUT 2 (NORTH): Mustard-Ochre OPEN-FRONT "STOVE & BAIT" SHANTY at (0, -9.4) facing South (+Z)
 // Open front so players look straight in at Nora's glowing cast-iron potbelly stove, birch logs & coffee pot!
 {
  const x=0,z=-9.45,w=4.3,d=2.4,wallH=2.4,roofH=1.05,y0=.22
  addSleighRunners(x,z,w-.3,d+.6,0)
  // Back wall + left/right walls + raised floor planks (front +Z is WIDE OPEN!)
  pushDeckBox(gDeck,w,.12,d,x,y0-.04,z,false)
  pushBox(gOchre,w,wallH,.16,x,y0+wallH*.5,z-d*.5+.08)
  pushBox(gOchre,.16,wallH,d,x-w*.5+.08,y0+wallH*.5,z)
  pushBox(gOchre,.16,wallH,d,x+w*.5-.08,y0+wallH*.5,z)
  // Front corner veranda posts & timber header beam + porch valance
  pushBox(gTrim,.19,wallH+.04,.19,x-w*.5+.06,y0+wallH*.5,z+d*.5-.05)
  pushBox(gTrim,.19,wallH+.04,.19,x+w*.5-.06,y0+wallH*.5,z+d*.5-.05)
  pushBox(gOchre,w,.34,.16,x,y0+wallH-.17,z+d*.5-.08)
  // Gable triangles (ridge runs along X so veranda roof pitches forward toward plaza!)
  pushGable(gOchre,d,roofH,w,x,y0+wallH,z,false)
  // Forest-green corrugated tin gable roof extending forward as a rain veranda
  const slopeLen=Math.hypot(d*.5+.65,roofH+.1)
  const slopeAng=atan2(roofH,d*.5+.3)
  pushBox(gTinGreen,w+.55,.08,slopeLen,x,y0+wallH+roofH*.5+.02,z+d*.25+.22,slopeAng,0,0)
  pushBox(gTinGreen,w+.55,.08,slopeLen,x,y0+wallH+roofH*.5+.02,z-d*.25-.10,-slopeAng,0,0)
  pushBox(gIron,w+.58,.09,.18,x,y0+wallH+roofH+.06,z)
  // Side frosted windows on east & west walls
  pushBox(gWin,.06,.68,.84,x-w*.5-.03,y0+1.32,z-.1)
  pushBox(gTrim,.03,.80,.96,x-w*.5-.02,y0+1.32,z-.1)
  pushBox(gWin,.06,.68,.84,x+w*.5+.03,y0+1.32,z-.1)
  pushBox(gTrim,.03,.80,.96,x+w*.5+.02,y0+1.32,z-.1)

  // INTERIOR CENTERPIECE: Glowing Cast-Iron Potbelly Stove + Blue Coffee Pot + Stacked Birch Firewood!
  const sx=-.35,sz=-9.55
  pushBox(gIron,.92,.06,.92,sx,y0+.05,sz) // hearth sheet
  pushCyl(gIron,.28,.34,.36,10,sx,y0+.26,sz) // ash base
  pushSphere(gIron,.36,10,8,sx,y0+.66,sz,1,1.12,1) // potbelly fire-drum
  pushCyl(gIron,.32,.28,.24,10,sx,y0+1.06,sz) // stove top ring
  // Glowing firebox grate facing south (+Z)
  pushBox(gGlow,.30,.24,.08,sx,y0+.64,sz+.33)
  pushBox(gIron,.34,.04,.10,sx,y0+.74,sz+.34)
  pushBox(gIron,.34,.04,.10,sx,y0+.54,sz+.34)
  // Enameled cobalt-blue coffee pot steaming on the stove top!
  pushCyl(gBluePaint,.10,.14,.24,9,sx+.12,y0+1.30,sz+.06)
  pushCone(gBluePaint,.10,.06,9,sx+.12,y0+1.45,sz+.06)
  pushBeam(gBluePaint,[sx+.22,y0+1.24,sz+.06],[sx+.32,y0+1.36,sz+.06],.022,.015,5)
  // Tall crooked stove chimney rising out of the mustard roof (smoke emitter at top!)
  const chimneyTop=addStovepipe(sx-.06,y0+1.16,sz-.08,3.95,.14,-.08)
  host.userData.chimneyTop=chimneyTop

  // Stacked split white-birch firewood against left interior wall
  for(let r=0;r<3;r++)for(let k=0;k<4;k++){
   pushCyl(gBirch,.065,.07,.58,6,-1.68+k*.13,y0+.10+r*.12,-9.95,0,0,PI*.5)
  }
  // Bait & chowder counter on right interior side + chalk menu board on veranda post
  pushBox(gDark,1.35,.86,.56,1.22,y0+.43,-9.75)
  pushCyl(gRedPaint,.16,.14,.32,9,1.05,y0+1.02,-9.68) // tin minnow bucket
  pushCyl(gBrass,.14,.12,.22,9,1.46,y0+.98,-9.72) // chowder pot
  const menuBoard=new T.Mesh(track(new T.BoxGeometry(.86,.86,.05)),matMenu)
  menuBoard.position.set(1.55,y0+1.52,-8.36)
  host.add(menuBoard)
 }

 // HUT 4 (NW): Tar-Paper Moss-Green "THE BUNK-BOX" with lean-to shed roof at (-8.2, -6.8)
 {
  const x=-8.2,z=-6.8,w=2.45,d=2.65,hFront=2.25,hBack=1.72,y0=.22,yaw=.32
  const c=cos(yaw),s=sin(yaw)
  const pt=(lx,ly,lz)=>[x+lx*c+lz*s,ly,z-lx*s+lz*c]
  addSleighRunners(x,z,w,d+.5,yaw)
  pushBox(gGreen,w,hBack,d,x,y0+hBack*.5,z,0,yaw,0)
  // Wedge top for lean-to shed roof sloping down toward -Z
  const wg=new T.Shape()
  wg.moveTo(-d*.5,0);wg.lineTo(d*.5,0);wg.lineTo(d*.5,hFront-hBack);wg.closePath()
  const wext=new T.ExtrudeGeometry(wg,{depth:w,bevelEnabled:false})
  wext.translate(0,0,-w*.5);wext.rotateY(-PI*.5+yaw);wext.translate(x,y0+hBack,z)
  gGreen.push(normalizeGeo(wext))
  // Patched galvanized tin squares nailed onto tar-paper walls
  const patch1=pt(w*.5+.03,y0+1.05,.25)
  pushBox(gTinGalv,.04,.62,.74,patch1[0],patch1[1],patch1[2],0,yaw,0)
  // Lean-to corrugated tin roof
  const sl=Math.hypot(d+.45,hFront-hBack)
  const sa=atan2(hFront-hBack,d)
  const rp=pt(0,y0+(hFront+hBack)*.5+.05,0)
  const rgeo=new T.BoxGeometry(w+.46,.08,sl)
  rgeo.rotateX(-sa);rgeo.rotateY(yaw);rgeo.translate(rp[0],rp[1],rp[2])
  gTinGreen.push(normalizeGeo(rgeo))
  // Door & glowing little window facing SE toward central plaza
  const dp=pt(-.35,y0+.86,d*.5+.03)
  pushBox(gDark,.74,1.64,.07,dp[0],dp[1],dp[2],0,yaw,0)
  const wp=pt(.52,y0+1.24,d*.5+.04)
  pushBox(gWin,.62,.58,.06,wp[0],wp[1],wp[2],0,yaw,0)
  pushBox(gTrim,.72,.68,.03,wp[0],wp[1],wp[2],0,yaw,0)
  const sp=pt(-.45,y0+hBack+.25,-.5)
  addStovepipe(sp[0],sp[1],sp[2],1.35,-.06,-.04)
 }

 // ── 5. CENTRAL BRASS DIP-REEL GALLOWS & WINTER TIP-UP AT THE SUMMER ICE-HOLE ──
 // Straddles the square ice-hole at (0.4, -0.2)
 pushBeam(gDark,[-.34,0,-.2],[-.24,1.52,-.2],.075,.065,6)
 pushBeam(gDark,[1.14,0,-.2],[1.04,1.52,-.2],.075,.065,6)
 pushBox(gDark,1.52,.13,.15,.4,1.52,-.2)
 // Corner knee-braces
 pushBeam(gIron,[-.28,1.08,-.2],[.02,1.48,-.2],.028,.028,5)
 pushBeam(gIron,[1.08,1.08,-.2],[.78,1.48,-.2],.028,.028,5)
 // Brass pulley housing & axle brackets
 pushCyl(gBrass,.11,.11,.22,8,.4,1.38,-.2,0,0,PI*.5)
 // Animated dip-reel drum + spoked hand-crank + taut cable + rising magnetite lodestone curio!
 const reelGroup=new T.Group()
 reelGroup.position.set(.4,1.12,-.2)
 host.add(reelGroup)
 {
  const rp=[],rb=[]
  pushCyl(rb,.13,.13,.46,10,0,0,0,0,0,PI*.5) // brass drum
  pushCyl(rb,.22,.22,.03,12,-.23,0,0,0,0,PI*.5) // flanges
  pushCyl(rb,.22,.22,.03,12,.23,0,0,0,0,PI*.5)
  pushCyl(rp,.035,.035,.78,8,.20,0,0,0,0,PI*.5) // axle out to right crank
  pushBox(rp,.04,.34,.06,.56,.14,0) // crank arm
  pushCyl(rb,.03,.03,.16,7,.64,.29,0,0,0,PI*.5) // brass handle
  const m1=finishParts(rp,matIron,disposables)
  const m2=finishParts(rb,matBrass,disposables)
  if(m1)reelGroup.add(m1)
  if(m2)reelGroup.add(m2)
 }
 // Iron plumb-line cable dropping straight into the open summer ice-hole
 const cableMesh=new T.Mesh(track(new T.CylinderGeometry(.014,.014,2.4,6)),matIron)
 cableMesh.position.set(.4,.05,-.2)
 host.add(cableMesh)
 // Hauled magnetite lodestone curio (hidden under water until dip-reel active!)
 const haulGroup=new T.Group()
 haulGroup.position.set(.4,-.95,-.2)
 host.add(haulGroup)
 {
  const hp=[],hb=[],hw=[]
  pushSphere(hp,.20,8,7,0,0,0,1.15,.9,.95) // heavy dark Nipissing magnetite lump
  pushCyl(hb,.05,.05,.02,8,.16,.06,.10,0,0,.6) // stuck brass trouser button
  pushBeam(hb,[-.14,.05,.12],[-.24,-.04,.16],.014,.010,5) // stuck bent fishhook
  pushBox(hw,.08,.26,.12,.04,-.18,.08,0,.4,.2) // dripping green lake-weed
  const m1=finishParts(hp,matIron,disposables)
  const m2=finishParts(hb,matBrass,disposables)
  const m3=finishParts(hw,matWeed,disposables)
  if(m1)haulGroup.add(m1)
  if(m2)haulGroup.add(m2)
  if(m3)haulGroup.add(m3)
 }

 // Clovis's winter tip-up stick + bobbing red flag + upside-down red 5-gallon bait pail!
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
 // Upside-down 5-gallon fishing buckets & leaning spiral ice-auger
 pushCyl(gRedPaint,.18,.21,.44,10,-1.85,.22,1.15)
 pushCyl(gBluePaint,.18,.21,.44,10,4.55,.22,.95)
 pushCyl(gYBarrel,.16,.18,.38,9,2.15,.19,1.75)
 // Spiral iron ice-auger leaning proudly against the Cobalt-Blue "Perch Palace" porch
 pushBeam(gIron,[7.55,.05,-1.05],[7.82,1.52,-1.05],.024,.024,6)
 pushBeam(gRedPaint,[7.68,1.52,-1.05],[8.08,1.52,-1.05],.022,.022,6)
 for(let k=0;k<4;k++){
  pushCyl(gIron,.11,.11,.03,8,7.58+k*.04,.16+k*.14,-1.05,.25,0,-.15)
 }

 // ── 6. TALL 13.5 m CRAZY-COMPASS MAST (READABLE FROM 300 m & 1,550 m!) ──
 const mx=2.9,mz=-2.8
 // Heavy timber tabernacle box + slightly leaning peeled spruce spar (13.5 m tall!)
 pushBox(gDark,.72,.88,.72,mx,.44,mz)
 pushBeam(gDark,[mx,0,mz],[mx+.14,13.5,mz-.08],.19,.085,9)
 // Iron mast bands
 for(const by of [2.4,5.6,8.7,10.7,12.1]){
  const f=by/13.5
  pushCyl(gIron,.19-f*.095+.015,.19-f*.095+.015,.10,9,mx+.14*f,by,mz-.08*f)
 }
 // 4 taut tarred rope shrouds guyed to central plaza corners + lanyard to deck cleat
 const mastTop=[mx+.11,10.6,mz-.06]
 for(const [gx,gz] of [[mx+1.0,mz+2.6],[mx-2.4,mz-1.0],[mx+1.0,mz-1.0],[mx-1.6,mz+2.4]]){
  pushBeam(gRope,mastTop,[gx,.08,gz],.022,.022,5)
  pushCyl(gIron,.06,.06,.14,6,gx,.06,gz)
 }
 // Brass N-E-S-W cardinal cross-ring at y = 8.8 m
 const ringX=mx+.09,ringZ=mz-.05
 pushBeam(gBrass,[ringX-1.05,8.8,ringZ],[ringX+1.05,8.8,ringZ],.036,.036,6)
 pushBeam(gBrass,[ringX,8.8,ringZ-1.05],[ringX,8.8,ringZ+1.05],.036,.036,6)
 // Small gilded cardinal pointers at cross ends
 pushCone(gBrass,.11,.26,6,ringX+1.12,8.8,ringZ,0,0,-PI*.5)
 pushCone(gBrass,.11,.26,6,ringX-1.12,8.8,ringZ,0,0,PI*.5)
 pushCone(gBrass,.11,.26,6,ringX,8.8,ringZ+1.12,PI*.5,0,0)
 pushCone(gBrass,.11,.26,6,ringX,8.8,ringZ-1.12,-PI*.5,0,0)

 // Animated Giant 2.9 m Red-and-Brass Crazy-Compass Needle at y = 9.22 m!
 // Points stubbornly east toward Iron Island (world bearing +X, adjusted for site yaw 0.18).
 const needleGroup=new T.Group()
 needleGroup.position.set(ringX,9.22,ringZ)
 host.add(needleGroup)
 {
  const npRed=[],npBrass=[]
  // Red north/east pointer half (bold 1.48 m diamond spear!)
  pushBox(npRed,1.42,.16,.36,.72,0,0)
  pushCone(npRed,.26,.54,4,1.62,0,0,0,0,-PI*.5)
  // Brass counterweight tail half with ring finial
  pushBox(npBrass,1.25,.14,.22,-.62,0,0)
  pushSphere(npBrass,.20,8,8,-1.32,0,0,1,.5,1)
  pushCyl(npBrass,.20,.22,.28,10,0,0,0)
  const mr=finishParts(npRed,matRedPaint,disposables)
  const mb=finishParts(npBrass,matBrass,disposables)
  if(mr)needleGroup.add(mr)
  if(mb)needleGroup.add(mb)
 }

 // Warm Masthead Storm-Lantern at y = 10.9 m + radial glow halo
 const lX=mx+.11,lY=10.9,lZ=mz-.06
 pushBeam(gIron,[lX,lY+.32,lZ],[lX+.46,lY+.32,lZ],.032,.032,5)
 pushCyl(gBrass,.18,.18,.08,8,lX+.46,lY+.24,lZ)
 pushCyl(gBrass,.16,.18,.08,8,lX+.46,lY-.24,lZ)
 const mastBulbMat=track(new T.MeshStandardMaterial({
  color:0xffe49e,emissive:0xffb84a,emissiveIntensity:1.1,roughness:.3,metalness:0
 }))
 const mastBulb=new T.Mesh(track(new T.CylinderGeometry(.13,.13,.42,8)),mastBulbMat)
 mastBulb.position.set(lX+.46,lY,lZ)
 host.add(mastBulb)
 const haloSprites=[]
 function addLanternHalo(x,y,z,scale){
  const sm=track(new T.SpriteMaterial({
   map:haloTex,color:0xffc668,transparent:true,opacity:.2,
   blending:T.AdditiveBlending,depthWrite:false
  }))
  const sp=new T.Sprite(sm)
  sp.position.set(x,y,z)
  sp.scale.set(scale,scale,1)
  host.add(sp)
  haloSprites.push({sp,mat:sm,baseScale:scale})
 }
 addLanternHalo(lX+.46,lY,lZ,4.6)

 // Bold Striped Red-and-Cream Windsock / Pennant at top of mast (y = 12.6 m)
 const sockGroup=new T.Group()
 sockGroup.position.set(mx+.13,12.65,mz-.08)
 host.add(sockGroup)
 const sockGeo=track(new T.CylinderGeometry(.14,.32,2.45,10,6,true))
 sockGeo.rotateZ(-PI*.5)
 sockGeo.translate(1.25,0,0)
 const sockBasePos=new Float32Array(sockGeo.attributes.position.array)
 const sockMesh=new T.Mesh(sockGeo,matSock)
 sockGroup.add(sockMesh)

 // ── 7. HAND-PAINTED THAW SIGNBOARD, CLOTHESLINE, TOBOGGAN & LANDING LANTERNS ──
 // Crooked "ICE STILL SAFE -> BARRELS STILL SAFE" signboard at (-2.4, 3.0)
 pushCyl(gDark,.06,.07,1.98,6,-3.08,.98,2.91,0,0,.04)
 pushCyl(gDark,.06,.07,1.94,6,-1.72,.96,2.85,0,0,-.03)
 const signBoard=new T.Mesh(track(new T.BoxGeometry(1.88,.96,.07)),matSign)
 signBoard.position.set(-2.4,1.62,3.0)
 signBoard.rotation.set(0,.12,-.03)
 signBoard.castShadow=true
 host.add(signBoard)

 // Tipped-over Red Wooden Winter Toboggan on South Skiff Landing (-1.45, 5.5)
 pushBox(gRedPaint,.52,.05,1.65,-1.45,.12,5.55,.04,.22,.48)
 pushBox(gBirch,.50,.04,.38,-1.50,.26,6.46,-.62,.22,.48) // curled toboggan bow!
 // Cedar mooring bollards & coiled hemp ropes along south landing
 for(const [bx,bz] of [[-1.95,4.3],[1.95,4.3],[-1.95,8.2],[1.95,8.2]]){
  pushCyl(gDark,.11,.13,.56,8,bx,.14,bz)
  pushCyl(gRope,.17,.17,.10,9,bx,-.02,bz)
 }
 // Two warm birch-post oil lanterns at south landing (-1.8, 8.1) & (1.8, 8.1)
 const postBulbMats=[]
 for(const lx of [-1.8,1.8]){
  pushCyl(gBirch,.065,.08,2.35,7,lx,1.02,8.1)
  pushBeam(gDark,[lx,2.22,8.1],[lx-(lx>0?.32:-.32),2.22,8.1],.035,.035,5)
  const bx=lx-(lx>0?.28:-.28)
  pushCyl(gBrass,.11,.12,.06,7,bx,2.14,8.1)
  pushCyl(gBrass,.10,.11,.06,7,bx,1.84,8.1)
  const bm=track(new T.MeshStandardMaterial({
   color:0xffe296,emissive:0xffa942,emissiveIntensity:.85,roughness:.35,metalness:0
  }))
  postBulbMats.push(bm)
  const bmesh=new T.Mesh(track(new T.CylinderGeometry(.085,.085,.26,7)),bm)
  bmesh.position.set(bx,1.99,8.1)
  host.add(bmesh)
  addLanternHalo(bx,1.99,8.1,2.4)
 }

 // Clothesline strung between Hut 4 (NW) and Hut 2 (North) with swaying wool mittens & red long-johns!
 const clA=[-6.9,2.45,-6.4],clB=[-2.15,2.55,-8.65]
 pushBeam(gRope,clA,clB,.016,.016,5)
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
   // Shaped red wool union-suit long-johns (torso + two legs + two sleeves!)
   const lp=[]
   pushBox(lp,.36,.44,.06,0,-.24,0)
   pushBox(lp,.15,.44,.06,-.11,-.66,0,0,0,-.06)
   pushBox(lp,.15,.44,.06,.11,-.66,0,0,0,.06)
   pushBox(lp,.13,.36,.05,-.24,-.22,0,0,0,.22)
   pushBox(lp,.13,.36,.05,.24,-.22,0,0,0,-.22)
   const m=finishParts(lp,mat,disposables,false)
   if(m)item.add(m)
  }else{
   // Shaped knitted winter mitten (palm + cuff + thumb!)
   const mp=[]
   pushBox(mp,.18,.26,.05,0,-.18,0)
   pushBox(mp,.15,.08,.06,0,-.05,0)
   pushBox(mp,.09,.12,.045,i%2?.11:-.11,-.20,0,0,0,i%2?-.42:.42)
   const m=finishParts(mp,mat,disposables,false)
   if(m)item.add(m)
  }
  host.add(item)
  laundryItems.push({g:item,phase:i*1.1})
 }

 // Festive pennant bunting strung from Mast to Barn-Red Hut and Cobalt-Blue Hut!
 for(const [pa,pb] of [
  [[mx+.08,7.2,mz-.04],[-7.6,3.2,.2]],
  [[mx+.08,7.2,mz-.04],[7.6,3.2,.2]]
 ]){
  pushBeam(gRope,pa,pb,.014,.014,4)
  for(let i=1;i<=7;i++){
   const u=i/8
   const px=pa[0]+(pb[0]-pa[0])*u
   const py=pa[1]+(pb[1]-pa[1])*u-Math.sin(u*PI)*.55
   const pz=pa[2]+(pb[2]-pa[2])*u
   const bkt=i%3===0?gRedPaint:i%3===1?gBluePaint:gTrim
   pushCone(bkt,.16,.34,3,px,py-.18,pz,PI,0,0)
  }
 }

 // Merge & add all static painted buckets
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

 // ── 8. ANIMATED RISING WOODSMOKE FROM NORA'S STOVE CHIMNEY ──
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

 // ── 10. LIVE PER-FRAME ANIMATION TICK ──
 // Iron Island lies at world bearing ~85 deg East from (-3200,-2800).
 // Site yaw is +0.18, so in local coords East (+X) is roughly angle 0.18 rad.
 const EAST_LOCAL=.18
 const prevTurn=kit.turn
 kit.turn=(dt,g)=>{
  prevTurn?.(dt,g)
  const t=(g?.w?.time??performance.now()*.001)
  const tod=(g?.w?.clock?.day??(((t%1800)+1800)%1800)/1800) // 0..1 day cycle
  const dusk=tod<.23||tod>.72?1:tod<.28?(1-(tod-.23)/.05):tod>.66?(tod-.66)/.06:0

  // Check if the two-player magnetic dip-reel doing is currently active
  const reelSt=g?.w?.province?.sites?.state?.['ice-hut-hamlet.reel']
  const reelActive=!!(reelSt&&reelSt.until>t)
  const reelFrac=reelActive?min(1,max(0,(t-(reelSt.at||t))/max(1,(reelSt.until-(reelSt.at||t))))):0

  // Crazy-Compass Needle: nervously twitches around East (Iron Island); locks steady during paired haul!
  if(reelActive&&reelSt.paired){
   needleGroup.rotation.y=EAST_LOCAL+sin(t*14)*.025
  }else{
   needleGroup.rotation.y=EAST_LOCAL+sin(t*1.9)*.52+sin(t*4.7)*.22+cos(t*.85)*.28
  }

  // Dip-reel drum & hauled lodestone curio animation
  if(reelActive){
   reelGroup.rotation.x=t*(reelSt.paired?4.2:2.1)
   const lift=reelSt.paired?sin(reelFrac*PI)*1.95:sin(reelFrac*PI)*.72
   haulGroup.position.y=-.95+lift
   haulGroup.rotation.y=t*1.6
  }else{
   reelGroup.rotation.x=sin(t*.4)*.08
   haulGroup.position.y=-.95+sin(t*1.2)*.04
  }

  // Clovis's winter tip-up flag bobs on the waves
  tipFlag.rotation.z=sin(t*2.4)*.14+sin(t*5.1)*.04

  // Windsock ripples smoothly in the west lake breeze
  const sp=sockGeo.attributes.position
  for(let i=0;i<sp.count;i++){
   const bx=sockBasePos[i*3],by=sockBasePos[i*3+1],bz=sockBasePos[i*3+2]
   const u=max(0,bx/2.45)
   sp.setXYZ(i,bx,by+sin(t*5.2-u*4.5)*.14*u,bz+cos(t*3.9-u*3.8)*.18*u)
  }
  sp.needsUpdate=true
  sockGroup.rotation.y=-.25+sin(t*.7)*.16

  // Laundry mittens & red long-johns sway on the clothesline
  for(const l of laundryItems){
   l.g.rotation.x=sin(t*2.3+l.phase)*.22+.12
  }

  // Rising white birch woodsmoke puffs curling east from Nora's stovepipe
  for(const p of smokePuffs){
   const u=(t*.14+p.phase)%1
   p.m.position.set(cTop[0]+u*3.6+sin(t*1.1+p.phase*6.28)*.35,cTop[1]+.25+u*4.9,cTop[2]+u*.85)
   const sc=.65+u*2.85
   p.m.scale.set(sc,sc*.86,1)
   p.mat.opacity=sin(u*PI)*.52*(1-u*.35)
  }

  // Water-foam collar subtle breathe
  if(foamMesh){
   const fsc=1+sin(t*2.2)*.035
   foamMesh.scale.set(fsc,1,fsc)
   matFoam.opacity=.26+sin(t*1.9)*.06
  }

  // Dusk/night warm window & lantern halo bloom
  matWin.emissiveIntensity=.28+dusk*1.35
  mastBulbMat.emissiveIntensity=.65+dusk*1.9
  for(const bm of postBulbMats)bm.emissiveIntensity=.5+dusk*1.6
  for(const h of haloSprites){
   h.mat.opacity=.14+dusk*.72+sin(t*3.1)*.04
   const hs=h.baseScale*(.82+dusk*.48)
   h.sp.scale.set(hs,hs,1)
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
  host.removeFromParent()
  for(const d of disposables)d.dispose()
 })
}

// Ultra-cheap distant horizon silhouette (visible 220 m to 1,550 m across the empty lower lake!).
export function distantIceHutHamlet(b,s){
 if(s.settle?.id!=='ice-hut-hamlet')return
 // Timber plaza & yellow barrel float-skirt
 b.box('oak',0x7a5e40,0,-.22,0,18.5,.38,14.5)
 b.box('plain',0xd0a032,-8.4,-.34,0,4.8,.48,5.2)
 b.box('plain',0xd0a032,8.4,-.34,0,4.8,.48,5.2)
 b.box('plain',0xd0a032,0,-.34,-8.6,6.0,.48,4.6)
 // Four unmistakable painted shanties (Barn Red, Mustard Ochre, Cobalt Blue, Moss Green)
 b.box('plain',0x9a3326,-9.0,1.4,.2,2.6,2.6,3.1)
 b.box('plain',0xc89434,0,1.5,-9.4,4.3,2.8,2.5)
 b.box('plain',0x3d668c,9.0,1.4,.2,2.6,2.6,3.1)
 b.box('plain',0x415b43,-8.2,1.2,-6.8,2.5,2.2,2.7)
 // Tall 13.5 m Crazy-Compass Mast + Red Compass Needle + Glowing Masthead Beacon!
 b.round('oak',0x6c5137,2.9,0,-2.8,.20,13.5,.09,6)
 b.box('plain',0xb82e24,3.4,9.2,-2.8,2.9,.34,.36)
 b.box('plain',0xb82e24,4.0,12.6,-2.8,2.4,.55,.18)
 b.round('lit',0xffca64,3.3,10.9,-2.8,.36,.52,.32,7)
}

registerProp('ice-hut-hamlet',buildIceHutHamlet)
