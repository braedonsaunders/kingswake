// Bespoke WebGPU architecture, 11 distinct boat silhouettes, fog-responsive warm lanterns,
// wet plank sheen, shared throng crew, spatial fog-audio cues, and clear-air floating relic for:
//   The Mist-Hook Fog Rendezvous (uncharted, fog-only, once every ~3 hours).
// Pure Three.js PBR built on stopArt.js materials (zero GLSL, zero WebGL).
import * as T from 'three'
import {registerProp} from './registry.js'
import {
 addPart,mergeParts,beamGeo,onKitClose,
 sharedTimberMaterial,sharedPaintedWoodMaterial,sharedMetalMaterial,addCastBellParts
} from '../wonders/stopArt.js'
import {floatPose} from '../../shared/sites.js'
import {MIST_BOATS,MIST_DISPERSE_SECS,mistHookCycle,mistHookBoatPose} from '../../shared/mistHook.js'
import {seeded} from '../../shared/rules.js'
import {outfit} from '../wardrobe.js'
import {women} from '../throng.js'

const {PI,sin,cos,min,max,abs,hypot,atan2}=Math

function makeRng(seed){
 let s=(seed|0)||1
 return ()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296}
}

function addBox(parts,w,h,d,cx,yBot,cz,col,shadeFn,rotY=0){
 const g=new T.BoxGeometry(w,h,d)
 if(rotY)g.rotateY(rotY)
 g.translate(cx,yBot+h*.5,cz)
 addPart(parts,g,col,shadeFn)
}

function addCyl(parts,rTop,rBot,h,segs,cx,yBot,cz,col,shadeFn){
 const g=new T.CylinderGeometry(rTop,rBot,h,segs)
 g.translate(cx,yBot+h*.5,cz)
 addPart(parts,g,col,shadeFn)
}

function addHorizCyl(parts,rTop,rBot,len,segs,cx,cy,cz,col,shadeFn,rx=0,ry=0,rz=0){
 const g=new T.CylinderGeometry(rTop,rBot,len,segs)
 if(rx)g.rotateX(rx)
 if(ry)g.rotateY(ry)
 if(rz)g.rotateZ(rz)
 g.translate(cx,cy,cz)
 addPart(parts,g,col,shadeFn)
}

const wetShade=(yWater=-.44)=>(_x,y)=>{
 const h=y-yWater
 if(h<=0)return .46
 if(h<.40)return .46+.54*(h/.40)
 return 1
}

function makeBarrelGeo(len=1.18,rEnd=.33,rMid=.43){
 const prof=[
  new T.Vector2(.01,-len*.5),new T.Vector2(rEnd,-len*.5),new T.Vector2(rEnd+.05,-len*.32),
  new T.Vector2(rMid,0),new T.Vector2(rEnd+.05,len*.32),new T.Vector2(rEnd,len*.5),new T.Vector2(.01,len*.5)
 ]
 const bg=new T.LatheGeometry(prof,16)
 bg.rotateZ(PI/2)
 return bg
}

function makeWetBarrelTex(){
 const c=document.createElement('canvas');c.width=256;c.height=256
 const g=c.getContext('2d'),rng=makeRng(7714)
 const rc=document.createElement('canvas');rc.width=256;rc.height=256
 const rg=rc.getContext('2d')
 const staves=18,sw=256/staves
 for(let i=0;i<staves;i++){
  const x=i*sw,v=Math.floor((rng()-.5)*20)
  g.fillStyle=`rgb(${108+v},${76+Math.floor(v*.7)},${48+Math.floor(v*.5)})`
  g.fillRect(x,0,sw+1,256)
  g.fillStyle='rgba(20,12,6,.76)'
  g.fillRect(x,0,2,256)
 }
 const wetG=g.createLinearGradient(0,0,256,0)
 wetG.addColorStop(0,'rgba(22,18,12,.45)')
 wetG.addColorStop(.25,'rgba(32,26,18,.06)')
 wetG.addColorStop(.52,'rgba(20,22,14,.52)')
 wetG.addColorStop(.75,'rgba(12,16,10,.78)')
 wetG.addColorStop(1,'rgba(22,18,12,.45)')
 g.fillStyle=wetG;g.fillRect(0,0,256,256)
 for(let i=0;i<36;i++){
  g.fillStyle=rng()>.4?'rgba(38,68,28,.52)':'rgba(24,48,20,.44)'
  g.fillRect(126+rng()*124,rng()*256,5+rng()*10,14+rng()*42)
 }
 const rGrad=rg.createLinearGradient(0,0,256,0)
 rGrad.addColorStop(0,'#565656')
 rGrad.addColorStop(.25,'#d4d4d4')
 rGrad.addColorStop(.50,'#5a5a5a')
 rGrad.addColorStop(.75,'#202020')
 rGrad.addColorStop(1,'#565656')
 rg.fillStyle=rGrad;rg.fillRect(0,0,256,256)
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 const roughnessMap=new T.CanvasTexture(rc);roughnessMap.anisotropy=4
 return {map,roughnessMap}
}

// Damp weathered cedar deck texture + low-roughness wet puddle streaks so warm lanterns gleam off the planks!
function makeWetPlankTextures(){
 const c=document.createElement('canvas');c.width=256;c.height=256
 const g=c.getContext('2d'),rng=makeRng(9124)
 const rc=document.createElement('canvas');rc.width=256;rc.height=256
 const rg=rc.getContext('2d')
 g.fillStyle='#5c4d3e';g.fillRect(0,0,256,256)
 rg.fillStyle='#969696';rg.fillRect(0,0,256,256)
 // Damp plank grain & dark soaked pitch seams
 for(let i=0;i<16;i++){
  const y=i*16,v=Math.floor((rng()-.5)*18)
  g.fillStyle=`rgb(${98+v},${84+Math.floor(v*.8)},${68+Math.floor(v*.6)})`
  g.fillRect(0,y,256,15)
  g.fillStyle='rgba(20,16,12,.68)'
  g.fillRect(0,y,256,1.5)
  for(let k=0;k<6;k++){
   g.fillStyle=rng()>.5?'rgba(24,18,12,.16)':'rgba(190,175,152,.08)'
   g.fillRect(rng()*256,y+2+rng()*11,22+rng()*55,1.5)
  }
 }
 // Glossy rainwater / fog-condensation sheen patches across the planks (roughness ~0.18 in wet pools!)
 for(let i=0;i<26;i++){
  const px=rng()*256,py=rng()*256,rad=18+rng()*44
  const dg=g.createRadialGradient(px,py,2,px,py,rad)
  dg.addColorStop(0,'rgba(22,20,18,.34)')
  dg.addColorStop(1,'rgba(22,20,18,0)')
  g.fillStyle=dg;g.beginPath();g.arc(px,py,rad,0,PI*2);g.fill()
  const rgr=rg.createRadialGradient(px,py,2,px,py,rad)
  rgr.addColorStop(0,'rgba(28,28,28,.92)')
  rgr.addColorStop(1,'rgba(150,150,150,0)')
  rg.fillStyle=rgr;rg.beginPath();rg.arc(px,py,rad,0,PI*2);rg.fill()
 }
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(3,3);map.anisotropy=4
 const roughnessMap=new T.CanvasTexture(rc);roughnessMap.wrapS=roughnessMap.wrapT=T.RepeatWrapping;roughnessMap.repeat.set(3,3);roughnessMap.anisotropy=4
 return {map,roughnessMap}
}

// Readable damp slate chalkboard for Mireille Vasseur's blind-lot station (zero em dashes).
function makeMistSlateTex(){
 const c=document.createElement('canvas');c.width=512;c.height=384
 const g=c.getContext('2d'),rng=makeRng(1409)
 g.fillStyle='#242a2e';g.fillRect(0,0,512,384)
 for(let i=0;i<90;i++){
  g.fillStyle=rng()>.5?'rgba(195,204,210,.05)':'rgba(12,16,18,.14)'
  g.beginPath();g.arc(rng()*512,rng()*384,12+rng()*38,0,PI*2);g.fill()
 }
 g.strokeStyle='rgba(235,232,220,.42)';g.lineWidth=3
 g.strokeRect(18,18,476,348)
 g.textAlign='center'
 g.fillStyle='#e8e4d4'
 g.font='bold 34px Georgia, serif'
 g.fillText('MIST-HOOK BLIND LOTS',256,74)
 g.strokeStyle='rgba(232,228,212,.55)';g.lineWidth=2
 g.beginPath();g.moveTo(56,92);g.lineTo(456,92);g.stroke()
 g.font='bold 27px Georgia, serif'
 g.fillStyle='#f0ead6'
 g.fillText('LOT 14 · NO NAMES · BY WEIGHT',256,142)
 g.font='23px Georgia, serif'
 g.fillStyle='#d9d4c2'
 g.fillText('UNBRANDED OAK KEG ...... 18 CR',256,198)
 g.fillText('WOOL ROWLOCKS + SOUNDING 14 CR',256,240)
 g.fillText('UNSIGNED MAIL ENVELOPE .. 8 CR',256,282)
 g.font='italic 22px Georgia, serif'
 g.fillStyle='#c4d0c8'
 g.fillText('10 BOATS ON THE LINE · TWO HORNS FOR NORTH',256,336)
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
 return tex
}

// Rich warm Gaussian mist-bloom texture (intense core + wide scattering halo that breathes with fog density!).
function makeMistGlowTex(){
 const c=document.createElement('canvas');c.width=256;c.height=256
 const g=c.getContext('2d')
 const gr=g.createRadialGradient(128,128,2,128,128,126)
 gr.addColorStop(0,'rgba(255,250,226,.98)')
 gr.addColorStop(.14,'rgba(255,218,138,.72)')
 gr.addColorStop(.34,'rgba(255,176,82,.34)')
 gr.addColorStop(.58,'rgba(245,148,58,.11)')
 gr.addColorStop(.82,'rgba(238,132,48,.02)')
 gr.addColorStop(1,'rgba(235,128,44,0)')
 g.fillStyle=gr;g.fillRect(0,0,256,256)
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace
 return tex
}

// Weathered damp canvas rag texture with tattered edges, creases & salt-stain for the clear-air relic!
function makeTatteredRagTex(){
 const c=document.createElement('canvas');c.width=256;c.height=160
 const g=c.getContext('2d'),rng=makeRng(4207)
 g.clearRect(0,0,256,160)
 g.beginPath()
 g.moveTo(0,14)
 g.lineTo(222,20);g.lineTo(248,34);g.lineTo(212,50);g.lineTo(252,74)
 g.lineTo(226,96);g.lineTo(244,122);g.lineTo(205,134);g.lineTo(224,148)
 g.lineTo(0,146);g.closePath()
 const bg=g.createLinearGradient(0,0,256,160)
 bg.addColorStop(0,'#cec6b2');bg.addColorStop(.55,'#dfd8c4');bg.addColorStop(1,'#b8b09c')
 g.fillStyle=bg;g.fill()
 g.save();g.clip()
 for(let y=12;y<150;y+=5){
  g.fillStyle=y%10===0?'rgba(62,54,42,.12)':'rgba(255,250,238,.10)'
  g.fillRect(0,y,256,1.5)
 }
 for(let i=0;i<60;i++){
  g.fillStyle=rng()>.5?'rgba(74,64,48,.10)':'rgba(248,244,232,.08)'
  g.fillRect(rng()*250,14+rng()*130,8+rng()*22,2)
 }
 const wet=g.createLinearGradient(0,95,0,152)
 wet.addColorStop(0,'rgba(44,40,32,0)');wet.addColorStop(1,'rgba(44,40,32,.36)')
 g.fillStyle=wet;g.fillRect(0,95,256,65)
 g.restore()
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
 return tex
}

// Handcrafted vessel builder with 7+ unmistakably distinct silhouettes readable even as shadows in fog!
// Local bow is -Z, stern is +Z.
function buildMistBoat(spec,disposables,timberMat,paintMat,metalMat,glowTex){
 const grp=new T.Group()
 const hParts=[],tParts=[],mParts=[]
 const {len,beam,hullCol,trimCol,kind,intruder}=spec

 const segs=14
 const boxy=kind==='punt'||kind==='tender'||kind==='bateau'
 const sharpCanoe=kind==='canoe'
 const sleekGig=kind==='gig'
 const highBow=kind==='pointer'||kind==='dory'||kind==='lugger'
 const realLen=sleekGig?6.25:kind==='lugger'?5.95:len
 const realBeam=sleekGig?1.08:kind==='bateau'?1.88:beam

 for(let i=0;i<segs;i++){
  const u0=-.5+i/segs,u1=-.5+(i+1)/segs
  const z0=u0*realLen,z1=u1*realLen
  const exp=kind==='punt'?.20:kind==='tender'?.28:kind==='bateau'?.34:sharpCanoe?.86:sleekGig?.76:.62
  const w0=realBeam*.5*Math.pow(max(.04,cos(u0*PI)),exp)
  const w1=realBeam*.5*Math.pow(max(.04,cos(u1*PI)),exp)
  const baseH=kind==='tender'?.36:kind==='bateau'?.34:sleekGig?.18:kind==='lugger'?.34:.25
  const flare=highBow?.28:sharpCanoe?.26:sleekGig?.06:.10
  const sheer0=baseH+flare*abs(u0*2)
  const sheer1=baseH+flare*abs(u1*2)
  const chineW=boxy?.86:sharpCanoe?.48:sleekGig?.54:.66
  for(const sx of [-1,1]){
   addPart(hParts,beamGeo([sx*w0*chineW,-.14,z0],[sx*w1*chineW,-.14,z1],.045,.045,5),hullCol)
   addPart(hParts,beamGeo([sx*w0,sheer0,z0],[sx*w1,sheer1,z1],.042,.044,6),trimCol)
   const mx=sx*(w0+w1)*.43,mz=(z0+z1)*.5,dz=abs(z1-z0)+.04,ang=atan2(sx*(w1-w0),z1-z0)
   addBox(hParts,.058,(sheer0+sheer1)*.5+.14,dz,mx,-.14,mz,hullCol,null,ang)
  }
  addBox(tParts,(w0+w1)*chineW,.05,abs(z1-z0)+.02,0,-.13,(z0+z1)*.5,intruder?0x1c1e22:0x765a3c)
 }

 // Distinct bow/stern profiles!
 if(kind==='punt'||kind==='tender'){
  // Square-ended scow/punt transoms
  addBox(hParts,realBeam*.82,.48,.09,0,-.12,-realLen*.49,hullCol)
  addBox(hParts,realBeam*.82,.48,.09,0,-.12,realLen*.49,hullCol)
 }else if(sharpCanoe){
  // DRAMATIC HIGH RECURVED OJIBWE FREIGHT CANOE PROWS (1.28 m high curved stems!)
  for(const sz of [-1,1]){
   addPart(tParts,beamGeo([0,-.08,sz*realLen*.44],[0,.78,sz*realLen*.52],.055,.048,7),0xc2ad84)
   addPart(tParts,beamGeo([0,.78,sz*realLen*.52],[0,1.22,sz*realLen*.45],.048,.038,7),0x4a3423)
   addPart(tParts,beamGeo([0,1.22,sz*realLen*.45],[0,1.14,sz*realLen*.36],.036,.028,6),0x4a3423)
  }
 }else if(sleekGig){
  // Sharp low clipper stem on the Unlit Black Customs Gig
  addPart(hParts,beamGeo([0,-.12,-realLen*.46],[0,.36,-realLen*.54],.048,.032,6),0x121519)
  addBox(hParts,.07,.40,.10,0,-.12,realLen*.49,0x14171b)
 }else{
  addBox(tParts,.09,.56,.12,0,-.12,-realLen*.49,0x60452b)
  addBox(tParts,.09,.52,.12,0,-.12,realLen*.49,0x60452b)
 }

 // Interior thwarts
 for(const tz of [-realLen*.26,0,realLen*.26]){
  const tw=realBeam*.78*Math.pow(max(.2,cos((tz/realLen)*PI)),.58)
  addBox(tParts,tw,.045,.26,0,.17,tz,intruder?0x22252a:0x886844)
 }
 // Bow iron mooring ring
 addCyl(mParts,.036,.036,.04,8,0,.40,-realLen*.46,0x2e3136)

 // ── BESPOKE DRAMATIC SILHOUETTES FOR EACH VESSEL! ──
 const extraLanterns=[]
 if(kind==='skiff'){
  // 0. Tally-Skiff: tall brass steelyard gallows & slate tally board
  addPart(tParts,beamGeo([-.45,.15,-.1],[.45,.15,-.1],.04,.04,6),0x6c5238)
  addPart(mParts,beamGeo([-.46,.82,-.1],[.46,.82,-.1],.022,.022,6),0xc8a048)
  addCyl(mParts,.028,.032,.95,6,0,.02,-.1,0x363a40)
  addBox(tParts,.48,.36,.04,0,.22,.42,0x2e3438)
 }else if(kind==='bateau'){
  // 1. COVERED MACKINAW BRANDY BATEAU: arched hooped canvas tilt-awning over stern half + twin-tier oak kegs!
  const hoopZs=[-.95,-.25,.45]
  for(const hz2 of hoopZs){
   const hoop=new T.TorusGeometry(.86,.028,6,14,PI)
   hoop.translate(0,.52,hz2)
   addPart(tParts,hoop,0x6c4c2f)
  }
  // Arched weathered canvas tilt canopy cylinder (open half-barrel over midship keg hold, clear of bow & stern crew!)
  const tiltGeo=new T.CylinderGeometry(.88,.88,1.44,14,1,true,0,PI)
  tiltGeo.rotateZ(PI/2);tiltGeo.rotateY(PI/2);tiltGeo.translate(0,.54,-.25)
  const tiltMat=new T.MeshStandardMaterial({color:0xc9bfa4,roughness:.90,side:T.DoubleSide})
  grp.add(new T.Mesh(tiltGeo,tiltMat))
  disposables.push(tiltGeo,tiltMat)
  // Stacked unbranded oak brandy kegs visible under the tilt & aft cargo edge!
  for(const [kx,ky,kz] of [[-.36,.20,-.65],[.36,.20,-.65],[0,.54,-.65],[-.36,.20,.05],[.36,.20,.05]]){
   addHorizCyl(tParts,.21,.21,.56,10,kx,ky,kz,0x785334,null,0,0,PI/2)
   addHorizCyl(mParts,.22,.22,.04,10,kx-.16,ky,kz,0x282b30,null,0,0,PI/2)
   addHorizCyl(mParts,.22,.22,.04,10,kx+.16,ky,kz,0x282b30,null,0,0,PI/2)
  }
 }else if(kind==='dory'){
  // 2. NET-DORY: high A-frame net-drying rack with draped dark herring net & strung cork floats!
  addPart(tParts,beamGeo([-.48,.22,.25],[0,1.65,.25],.038,.032,6),0x6b5239)
  addPart(tParts,beamGeo([.48,.22,.25],[0,1.65,.25],.038,.032,6),0x6b5239)
  addPart(tParts,beamGeo([0,1.65,.25],[0,1.52,1.65],.034,.032,6),0x6b5239)
  addPart(tParts,beamGeo([0,.18,1.65],[0,1.52,1.65],.038,.032,6),0x6b5239)
  const netGeo=new T.PlaneGeometry(1.38,.96)
  netGeo.rotateY(PI/2);netGeo.translate(.02,1.02,.94)
  const netMat=new T.MeshStandardMaterial({color:0x36332c,roughness:.95,side:T.DoubleSide})
  grp.add(new T.Mesh(netGeo,netMat));disposables.push(netGeo,netMat)
  for(let k=0;k<5;k++)addCyl(tParts,.065,.065,.09,8,-.34+k*.17,.36,-.45+(k%2)*.24,0xc8a472)
 }else if(kind==='canoe'){
  // 3. OJIBWE BIRCH MAIL-CANOE: dark birchbark stitching bands, waxed mailbags & tin dispatch chest!
  for(const bz2 of [-1.4,-.5,.4,1.3])addBox(hParts,realBeam*.86,.04,.06,0,.32,bz2,0x4a3423)
  addBox(hParts,.54,.34,.68,0,.04,-.12,0x8b7556,null,.14)
  addBox(mParts,.40,.24,.34,0,.08,.62,0x4a585e,null,-.12)
 }else if(kind==='pointer'){
  // 4. SHUTTERED POINTER: high sweeping Nipissing prow + lantern display pole with 2 hanging warm lamps & grey wool rolls!
  addPart(tParts,beamGeo([0,.25,-realLen*.46],[0,1.02,-realLen*.54],.055,.038,7),0x7c3426)
  addBox(tParts,.70,.40,.66,0,.04,-.05,0x6e5034)
  for(const wx of [-.24,0,.24])addHorizCyl(hParts,.11,.11,.48,8,wx,.50,-.05,0x8a8c90,null,PI/2,0,0)
  // Hanging display crossbar with extra glowing shuttered lantern
  addCyl(tParts,.035,.045,1.85,7,0,.05,.72,0x5a4430)
  addPart(tParts,beamGeo([-.45,1.76,.72],[.45,1.76,.72],.025,.025,6),0x5a4430)
  extraLanterns.push({x:-.42,y:1.58,z:.72,col:0xffa438})
  extraLanterns.push({x:.42,y:1.58,z:.72,col:0xffb84a})
 }else if(kind==='launch'){
  // 5. CANOPY SOUNDING LAUNCH: 4-post open wooden sun-canopy roof (h = 1.98 m) + scalloped valance + copper stack + brass binnacle!
  const posts=[[-.64,-1.05],[.64,-1.05],[-.64,1.35],[.64,1.35]]
  for(const [px,pz] of posts)addCyl(tParts,.034,.040,1.72,7,px,.24,pz,0xc89f48)
  addBox(hParts,1.46,.09,2.64,0,1.94,.15,0xdcd4be)
  addBox(hParts,1.52,.16,.05,0,1.82,-1.16,0x7d2d24)
  addBox(hParts,1.52,.16,.05,0,1.82,1.46,0x7d2d24)
  addBox(hParts,.05,.16,2.64,-.74,1.82,.15,0x7d2d24)
  addBox(hParts,.05,.16,2.64,.74,1.82,.15,0x7d2d24)
  addCyl(mParts,.11,.13,2.35,10,.34,.05,.95,0x9e5834) // tall copper exhaust stack piercing canopy!
  addCyl(mParts,.12,.16,.84,10,0,.05,-.58,0xc89f48) // polished brass binnacle
  extraLanterns.push({x:0,y:1.78,z:.15,col:0xffbe52}) // glowing under-canopy cabin lamp!
 }else if(kind==='punt'){
  // 6. CEDAR MARSH PUNT: wide square barge loaded high with stacked fur-pelt bales & black pitch barrels!
  addBox(tParts,1.08,.48,.82,0,.04,-.24,0x5a4230,null,.06)
  addBox(tParts,.86,.34,.64,.04,.52,-.22,0x6d523c,null,-.08)
  addCyl(hParts,.24,.21,.48,10,-.36,.04,.82,0x242120)
  addCyl(hParts,.24,.21,.48,10,.32,.04,.76,0x242120)
 }else if(kind==='tender'){
  // 7. PILOTHOUSE COAL-SCOW TENDER: enclosed wooden half-cab pilothouse (h = 1.92 m) + glowing cab window + 2.75 m iron smokestack!
  addBox(hParts,1.24,1.46,1.38,0,.28,.45,0x35322f)
  addBox(hParts,1.38,.12,1.52,0,1.74,.45,0x22201e)
  // Glowing amber pilothouse cabin window pane!
  const winMat=new T.MeshStandardMaterial({color:0xffd47a,emissive:0xff9a28,emissiveIntensity:1.6,roughness:.3})
  const winMesh=new T.Mesh(new T.BoxGeometry(1.28,.40,.72),winMat)
  winMesh.position.set(0,1.32,.36)
  grp.add(winMesh);disposables.push(winMesh.geometry,winMat)
  // Tall black iron smokestack + gleaming brass steam whistle!
  addCyl(mParts,.16,.19,2.55,10,0,.35,1.48,0x1f2124)
  addCyl(mParts,.19,.19,.12,10,0,2.55,1.48,0x9e3226)
  addCyl(mParts,.035,.040,.58,8,.20,1.95,1.48,0xd4a848)
  addBox(mParts,.72,.38,.52,0,.04,-.92,0x3b3f46)
 }else if(kind==='yawl'){
  // 8. TWO-MASTED GAFF SAILING YAWL: tall 4.55 m mainmast, angled gaff boom with furled white sail, bowsprit & 2.25 m mizzen mast!
  addCyl(tParts,.055,.075,4.45,8,0,-.06,-.72,0x7d5d3d)
  addPart(tParts,beamGeo([0,.35,-realLen*.42],[0,.58,-realLen*.70],.042,.028,7),0x7d5d3d) // bowsprit
  addPart(hParts,beamGeo([0,2.45,-.72],[0,1.08,1.32],.13,.11,8),0xeee7d4) // furled gaff mainsail
  addPart(tParts,beamGeo([0,3.85,-.72],[0,2.75,.95],.038,.032,6),0x7d5d3d) // gaff spar
  addCyl(tParts,.040,.052,2.25,7,0,-.06,1.88,0x7d5d3d) // stern mizzen mast!
  addPart(hParts,beamGeo([0,1.48,1.88],[0,.78,2.62],.09,.07,7),0xeee7d4)
  extraLanterns.push({x:0,y:2.85,z:-.72,col:0xffc662}) // spreader lantern glowing high in the fog!
 }else if(kind==='gig'){
  // 9. THE INTRUDER (Unlit Black 6-Oar Customs Gig): sleek low pitch-black whaleboat, folded oilskin tarp hiding red bull's-eye lamp!
  addBox(hParts,.64,.24,.98,0,.06,.38,0x1d2025,null,.04)
  addPart(tParts,beamGeo([-.12,.24,-1.75],[-.10,.24,1.75],.024,.024,6),0x2d2a27)
  addPart(hParts,beamGeo([-.11,.24,-.32],[-.11,.24,.28],.054,.054,7),0x989ca2)
 }else if(kind==='lugger'){
  // 10. THE ELEVENTH BOAT (The Blind Heron): 4.65 m raked lug-mast, billowing dark tanbark reefed lugsail, bowsprit & contraband crates!
  addPart(tParts,beamGeo([0,-.06,-.65],[0,4.55,-.25],.075,.048,8),0x6b4b2e)
  addPart(tParts,beamGeo([0,.38,-realLen*.44],[0,.68,-realLen*.74],.048,.032,7),0x6b4b2e) // clipper bowsprit
  addPart(tParts,beamGeo([0,3.82,-1.25],[0,3.12,1.65],.042,.038,7),0x6b4b2e) // lug yard
  // Reefed tanbark lugsail silhouette catching the emerald & amber lantern light in the whiteout!
  const sailGeo=new T.PlaneGeometry(2.75,1.68,6,2)
  const sp=sailGeo.attributes.position
  for(let i=0;i<sp.count;i++){const x=sp.getX(i);sp.setZ(i,.24*cos((x/1.4)*PI*.5))}
  sailGeo.computeVertexNormals();sailGeo.rotateY(PI/2);sailGeo.translate(0,2.55,.20)
  const sailMat=new T.MeshStandardMaterial({color:0x7c3824,roughness:.88,side:T.DoubleSide})
  grp.add(new T.Mesh(sailGeo,sailMat));disposables.push(sailGeo,sailMat)
  addBox(hParts,.78,.46,.82,0,.04,.20,0x4c5a46,null,.06)
  addBox(hParts,.56,.34,.54,-.04,.50,.22,0x6e6046,null,-.10)
 }

 const hGeo=mergeParts(hParts),tGeo=mergeParts(tParts),mGeo=mergeParts(mParts)
 disposables.push(hGeo,tGeo,mGeo)
 const hm=new T.Mesh(hGeo,paintMat);hm.castShadow=true;hm.receiveShadow=true
 const tm=new T.Mesh(tGeo,timberMat);tm.castShadow=true;tm.receiveShadow=true
 grp.add(hm,tm,new T.Mesh(mGeo,metalMat))

 // Animated rowing oars (3 full pairs of grey wool-muffled oars on the 6-oar Black Customs Gig!)
 const oars=[]
 const oarLen=sleekGig?2.75:2.15
 const oarZs=sleekGig?[-1.25,0,1.25]:[0]
 for(const oz of oarZs){
  for(const sx of [-1,1]){
   const piv=new T.Group()
   piv.position.set(sx*realBeam*.47,.29,oz)
   const oParts=[],wParts=[]
   addPart(oParts,beamGeo([-sx*.45,0,0],[sx*oarLen,0,0],.024,.022,6),intruder?0x22252a:0xb28f5f)
   addBox(oParts,.52,.11,.025,sx*(oarLen-.16),-.055,0,intruder?0x1c1e22:0xa68252)
   const oGeo=mergeParts(oParts);disposables.push(oGeo)
   piv.add(new T.Mesh(oGeo,timberMat))
   if(intruder){
    // Thick pale grey wool wrapping around every rowlock shaft!
    addHorizCyl(wParts,.062,.062,.48,8,sx*.04,0,0,0x9ca0a6,null,0,0,PI/2)
    const wGeo=mergeParts(wParts);disposables.push(wGeo)
    piv.add(new T.Mesh(wGeo,paintMat))
   }
   grp.add(piv)
   oars.push({piv,sx})
  }
 }

 // Soft foam wake ribbon visible while rowing in/out through the mist!
 const wakeGeo=new T.PlaneGeometry(realBeam*.92,realLen*.72)
 wakeGeo.rotateX(-PI/2)
 const wakeMat=new T.MeshBasicMaterial({color:0xd8e2e6,transparent:true,opacity:0,depthWrite:false})
 const wake=new T.Mesh(wakeGeo,wakeMat)
 wake.position.set(0,-.08,realLen*.68)
 grp.add(wake)
 disposables.push(wakeGeo,wakeMat)

 // Fog-responsive hooded bow storm lantern + optional secondary mast/canopy lanterns!
 const halos=[]
 let lampMat=null,sternLampMat=null
 const addLanternHalo=(lx,ly,lz,colHex,baseScale=1.35)=>{
  const spMat=new T.SpriteMaterial({map:glowTex,color:colHex,transparent:true,opacity:.65,blending:T.AdditiveBlending,depthWrite:false})
  const sp=new T.Sprite(spMat)
  sp.position.set(lx,ly,lz);sp.scale.setScalar(baseScale)
  grp.add(sp)
  disposables.push(spMat)
  halos.push({sp,mat:spMat,base:baseScale})
 }

 if(spec.lantern){
  const post=new T.Mesh(new T.CylinderGeometry(.018,.020,.64,6),metalMat)
  post.position.set(0,.62,-realLen*.43)
  const hood=new T.Mesh(new T.ConeGeometry(.12,.14,8),metalMat)
  hood.position.set(0,1.02,-realLen*.43)
  lampMat=new T.MeshStandardMaterial({color:spec.lantern,emissive:spec.lantern,emissiveIntensity:2.2,roughness:.20})
  const bulb=new T.Mesh(new T.SphereGeometry(.092,9,8),lampMat)
  bulb.position.set(0,.92,-realLen*.43)
  grp.add(post,hood,bulb)
  disposables.push(post.geometry,hood.geometry,bulb.geometry,lampMat)
  addLanternHalo(0,.92,-realLen*.43,spec.lantern,kind==='lugger'?2.1:1.45)

  for(const ex of extraLanterns){
   const eMat=new T.MeshStandardMaterial({color:ex.col,emissive:ex.col,emissiveIntensity:2.0,roughness:.22})
   const eb=new T.Mesh(new T.SphereGeometry(.082,8,7),eMat)
   eb.position.set(ex.x,ex.y,ex.z)
   grp.add(eb);disposables.push(eb.geometry,eMat)
   addLanternHalo(ex.x,ex.y,ex.z,ex.col,1.55)
  }

  if(kind==='lugger'){
   const post2=new T.Mesh(new T.CylinderGeometry(.018,.020,.68,6),metalMat)
   post2.position.set(0,.66,realLen*.43)
   sternLampMat=new T.MeshStandardMaterial({color:0xffb84a,emissive:0xffa030,emissiveIntensity:2.3,roughness:.20})
   const bulb2=new T.Mesh(new T.SphereGeometry(.092,9,8),sternLampMat)
   bulb2.position.set(0,.98,realLen*.43)
   grp.add(post2,bulb2)
   disposables.push(post2.geometry,bulb2.geometry,sternLampMat)
   addLanternHalo(0,.98,realLen*.43,0xffb84a,1.85)
  }
 }else if(intruder){
  // Shuttered crimson/amber bull's-eye slit peeking subtly from under the stern oilskin tarp (ZERO bow lamp!)
  lampMat=new T.MeshStandardMaterial({color:0x9e3218,emissive:0xb83612,emissiveIntensity:.85,roughness:.3})
  const slit=new T.Mesh(new T.CylinderGeometry(.045,.045,.08,8).rotateX(PI/2),lampMat)
  slit.position.set(.26,.22,.76)
  grp.add(slit)
  disposables.push(slit.geometry,lampMat)
 }

 // Dynamic hemp painter rope tying bow mooring ring to bell-float cleat when lashed!
 const ropeGeo=new T.CylinderGeometry(.018,.018,1,5)
 const ropeMat=new T.MeshStandardMaterial({color:0x9c8660,roughness:.92})
 const rope=new T.Mesh(ropeGeo,ropeMat)
 rope.visible=false
 disposables.push(ropeGeo,ropeMat)

 return {grp,oars,wake,wakeMat,lampMat,sternLampMat,halos,rope,spec,realLen}
}

// Clear-air floating relic left behind after the fog lifts and the boats vanish!
function buildMistRelic(disposables,timberMat,metalMat){
 const grp=new T.Group()
 const wParts=[],mParts=[]
 addHorizCyl(wParts,.21,.16,1.04,12,0,.04,0,0x856d50,null,0,0,PI/2)
 for(const rx of [-.28,0,.28]){
  const rg=new T.TorusGeometry(.21,.024,6,14);rg.rotateY(PI/2);rg.translate(rx,.04,0)
  addPart(wParts,rg,0xa8926a)
 }
 addPart(wParts,beamGeo([0,.14,0],[.14,1.28,.08],.036,.024,7),0x7c684f)
 addPart(mParts,beamGeo([.08,.78,.04],[.28,.78,.04],.014,.014,6),0x363a3e)
 const hookCurve=new T.TorusGeometry(.095,.018,6,12,PI*1.35)
 hookCurve.rotateZ(PI*.82);hookCurve.translate(.26,.64,.04)
 addPart(mParts,hookCurve,0x44484d)
 const wGeo=mergeParts(wParts),mGeo=mergeParts(mParts)
 disposables.push(wGeo,mGeo)
 grp.add(new T.Mesh(wGeo,timberMat),new T.Mesh(mGeo,metalMat))

 const ragTex=makeTatteredRagTex()
 const ragGeo=new T.PlaneGeometry(.52,.32,6,2)
 ragGeo.translate(.26,0,0)
 const ragMat=new T.MeshStandardMaterial({map:ragTex,transparent:true,alphaTest:.32,roughness:.90,side:T.DoubleSide})
 const rag=new T.Mesh(ragGeo,ragMat)
 rag.position.set(.11,1.08,.06)
 grp.add(rag)
 disposables.push(ragTex,ragGeo,ragMat)

 const canGroup=new T.Group()
 canGroup.position.set(.68,.06,.34)
 const canMat=new T.MeshStandardMaterial({color:0x96542b,emissive:0x2a1406,emissiveIntensity:.10,roughness:.36,metalness:.76})
 const bandMat=new T.MeshStandardMaterial({color:0x3f6454,roughness:.62,metalness:.34})
 const corkMat=new T.MeshStandardMaterial({color:0x8c643c,roughness:.92})
 const canBody=new T.Mesh(new T.CylinderGeometry(.082,.082,.34,14),canMat)
 canBody.rotation.z=.42
 const canBand=new T.Mesh(new T.CylinderGeometry(.088,.088,.06,14),bandMat)
 canBand.position.set(-.03,.06,0);canBand.rotation.z=.42
 const canCork=new T.Mesh(new T.CylinderGeometry(.062,.056,.09,10),corkMat)
 canCork.position.set(-.09,.17,0);canCork.rotation.z=.42
 canGroup.add(canBody,canBand,canCork)
 grp.add(canGroup)
 const tether=new T.Mesh(beamGeo([.34,.04,.02],[.64,.06,.30],.012,.012,5),timberMat)
 grp.add(tether)
 disposables.push(canMat,bandMat,corkMat,canBody.geometry,canBand.geometry,canCork.geometry,tether.geometry)

 return {grp,rag,canGroup}
}

function buildMistHook(kit){
 const host=new T.Group()
 kit.root.add(host)
 const disposables=[]
 const timberMat=sharedTimberMaterial(),paintMat=sharedPaintedWoodMaterial(),metalMat=sharedMetalMaterial()
 const barrelTex=makeWetBarrelTex()
 const barrelMat=new T.MeshStandardMaterial({
  map:barrelTex.map,roughnessMap:barrelTex.roughnessMap,roughness:.90,metalness:.06,vertexColors:true
 })
 // Wet damp-plank deck material so warm amber lanterns gleam off the soaked cedar boards!
 const wetPlankTex=makeWetPlankTextures()
 const wetDeckMat=new T.MeshStandardMaterial({
  map:wetPlankTex.map,roughnessMap:wetPlankTex.roughnessMap,roughness:.52,metalness:.08,vertexColors:true
 })
 const weedMat=new T.MeshStandardMaterial({color:0x364f2c,roughness:.64,side:T.DoubleSide})
 const glowTex=makeMistGlowTex()
 disposables.push(
  barrelTex.map,barrelTex.roughnessMap,barrelMat,
  wetPlankTex.map,wetPlankTex.roughnessMap,wetDeckMat,
  weedMat,glowTex
 )

 const s=kit.site
 const wet=wetShade(-.42)

 // ═══════════════════════════════════════════════════════════════════════
 // A. FOG-ONLY RENDEZVOUS RING (shown when cycle.active === true!)
 // ═══════════════════════════════════════════════════════════════════════
 const ringGroup=new T.Group()
 host.add(ringGroup)

 const deckParts=[],wParts=[],mParts=[]

 // 1. Central Octagonal Wet Cedar Bell-Float (r = 4.8 m) + 4 Planked Catwalks (N/S/E/W)!
 const octCyl=new T.CylinderGeometry(4.82,4.90,.34,8)
 octCyl.rotateY(PI/8);octCyl.translate(0,-.20,0)
 addPart(wParts,octCyl,0x6e5942,wet)
 for(let i=-10;i<=10;i++){
  const pz=i*.42
  const span=2*Math.sqrt(max(.2,4.65*4.65-pz*pz))
  const shade=i%3===0?0x948c7e:i%2?0xa0886c:0x8c7d6e
  addBox(deckParts,span,.06,.37,0,-.06,pz,shade)
 }
 for(let i=0;i<8;i++){
  const a0=i*PI/4+PI/8,a1=(i+1)*PI/4+PI/8
  const p0=[sin(a0)*4.68,.06,cos(a0)*4.68],p1=[sin(a1)*4.68,.06,cos(a1)*4.68]
  addPart(wParts,beamGeo(p0,p1,.16,.16,6),0x5a4734)
  const am=(a0+a1)*.5
  addBox(mParts,.34,.08,.12,sin(am)*4.52,.10,cos(am)*4.52,0x2d3036,null,am)
 }
 const catwalks=[
  {x:0,z:-6.3,w:2.2,d:3.6},{x:0,z:6.3,w:2.2,d:3.6},
  {x:-6.3,z:0,w:3.6,d:2.2},{x:6.3,z:0,w:3.6,d:2.2}
 ]
 for(const cw of catwalks){
  addBox(wParts,cw.w,.32,cw.d,cw.x,-.34,cw.z,0x64503b,wet)
  const alongZ=cw.d>cw.w
  for(let k=0;k<9;k++){
   const off=-.5+(k+.5)/9
   const col=k%2?0x9a846a:0x8a8072
   if(alongZ)addBox(deckParts,cw.w-.06,.055,cw.d/9-.03,cw.x,-.055,cw.z+off*cw.d,col)
   else addBox(deckParts,cw.w/9-.03,.055,cw.d-.06,cw.x+off*cw.w,-.055,cw.z,col)
  }
  if(alongZ){
   const tz=cw.z+(cw.z>0?1.58:-1.58)
   for(const sx of [-.86,.86])addCyl(wParts,.11,.13,.56,8,sx,0,tz,0x584431)
  }else{
   const tx=cw.x+(cw.x>0?1.58:-1.58)
   for(const sz of [-.86,.86])addCyl(wParts,.11,.13,.56,8,tx,0,sz,0x584431)
  }
 }

 // 2. Twelve Wet Algae-Streaked Cedar Float-Barrels Under the Octagon & Catwalks
 const liveBarrels=[]
 const barrelGeo=makeBarrelGeo(1.18,.33,.43).toNonIndexed()
 barrelGeo.computeVertexNormals()
 const bPos=barrelGeo.attributes.position,bCol=new Float32Array(bPos.count*3)
 for(let i=0;i<bPos.count;i++){bCol[i*3]=1;bCol[i*3+1]=1;bCol[i*3+2]=1}
 barrelGeo.setAttribute('color',new T.BufferAttribute(bCol,3))
 const hoopParts=[]
 for(const [off,hr] of [[-.48,.35],[-.21,.42],[.21,.42],[.48,.35]]){
  const hg=new T.CylinderGeometry(hr+.012,hr+.012,.045,12,1,true)
  hg.rotateZ(PI/2);hg.translate(off,0,0)
  addPart(hoopParts,hg,0x272a2f)
 }
 const hoopGeo=mergeParts(hoopParts)
 const weedGeo=new T.PlaneGeometry(.15,.44,1,3);weedGeo.translate(0,-.22,0)
 disposables.push(barrelGeo,hoopGeo,weedGeo)
 const barrelSpecs=[]
 for(let i=0;i<8;i++){
  const a=i*PI/4+PI/8
  barrelSpecs.push({x:sin(a)*4.65,z:cos(a)*4.65,rotY:a,ph:i*.85})
 }
 for(const [bx,bz,ry,ph] of [[0,-7.55,0,1.2],[0,7.55,0,2.5],[-7.55,0,PI/2,3.8],[7.55,0,PI/2,5.1]]){
  barrelSpecs.push({x:bx,z:bz,rotY:ry,ph})
 }
 for(const bs of barrelSpecs){
  const bg=new T.Group()
  bg.position.set(bs.x,-.48,bs.z);bg.rotation.y=bs.rotY
  bg.add(new T.Mesh(barrelGeo,barrelMat),new T.Mesh(hoopGeo,metalMat))
  const weeds=[]
  for(const wx of [-.30,.30]){
   const wm=new T.Mesh(weedGeo,weedMat)
   wm.position.set(wx,-.08,.40)
   bg.add(wm);weeds.push(wm)
  }
  ringGroup.add(bg)
  liveBarrels.push({grp:bg,by:-.48,rotY:bs.rotY,ph:bs.ph,weeds})
 }

 // 3. Iconic 6.6 m Weathered Cedar A-Frame Fog-Belfry (centered at x: 0, z: 1.5)
 const bz=1.5
 const legs=[[-1.28,bz-1.08],[1.28,bz-1.08],[-1.28,bz+1.08],[1.28,bz+1.08]]
 const tops=[[-.68,bz-.58],[.68,bz-.58],[-.68,bz+.58],[.68,bz+.58]]
 for(let i=0;i<4;i++){
  addPart(wParts,beamGeo([legs[i][0],0,legs[i][1]],[tops[i][0],5.45,tops[i][1]],.13,.095,8),0x624e3a)
 }
 for(const [yFrac,yH] of [[.36,1.95],[.74,4.05],[.98,5.38]]){
  const pts=legs.map((l,i)=>[l[0]+(tops[i][0]-l[0])*yFrac,yH,l[1]+(tops[i][1]-l[1])*yFrac])
  for(const [a,b] of [[0,1],[2,3],[0,2],[1,3]])addPart(wParts,beamGeo(pts[a],pts[b],.085,.085,6),0x5a4734)
  if(yFrac===.74){
   addPart(wParts,beamGeo(pts[0],[legs[2][0]+(tops[2][0]-legs[2][0])*.36,1.95,legs[2][1]+(tops[2][1]-legs[2][1])*.36],.06,.06,5),0x4f3e2e)
   addPart(wParts,beamGeo(pts[1],[legs[3][0]+(tops[3][0]-legs[3][0])*.36,1.95,legs[3][1]+(tops[3][1]-legs[3][1])*.36],.06,.06,5),0x4f3e2e)
  }
 }
 const hoodGeo=new T.ConeGeometry(1.48,1.25,4)
 hoodGeo.rotateY(PI/4);hoodGeo.translate(0,6.02,bz)
 addPart(wParts,hoodGeo,0x493d32)
 addCyl(mParts,.03,.04,.65,6,0,6.55,bz,0x2a2d32)
 const finHook=new T.TorusGeometry(.16,.024,6,14,PI*1.35)
 finHook.rotateZ(PI*.8);finHook.translate(.14,7.08,bz)
 addPart(mParts,finHook,0x34383e)

 // Swinging Cast-Bronze Fog-Bell & Coiled Lanyard
 const bellPivot=new T.Group()
 bellPivot.position.set(0,4.68,bz)
 const bellParts=[]
 addCastBellParts(bellParts,{cx:0,yRim:-1.05,cz:0,radius:.56,height:.78,bronzeHex:0xb89042,ironHex:0x2b2e33})
 addHorizCyl(bellParts,.065,.065,1.42,8,0,0,0,0x303338,null,0,0,PI/2)
 addPart(bellParts,beamGeo([.48,-.12,0],[.52,-3.95,0],.018,.018,6),0x9c845e)
 const bellGeo=mergeParts(bellParts);disposables.push(bellGeo)
 bellPivot.add(new T.Mesh(bellGeo,metalMat))
 ringGroup.add(bellPivot)

 // 4. Mireille Vasseur's Slate Blind-Lot Chalkboard, Counter & Unbranded Oak Kegs
 const sbx=2.45,sbz=-1.25
 for(const dx of [-.66,.66])addPart(wParts,beamGeo([sbx+dx,0,sbz],[sbx+dx,2.05,sbz],.055,.050,6),0x5a4632)
 addBox(wParts,1.46,1.08,.09,sbx,.88,sbz,0x4c3a28)
 addBox(wParts,1.15,.82,.64,3.15,0,.85,0x664d36,null,-.24)
 for(const [kx,kz] of [[2.85,1.58],[3.48,1.35],[3.15,1.95]]){
  addCyl(wParts,.24,.26,.68,12,kx,0,kz,0x765335)
  addCyl(mParts,.262,.262,.04,12,kx,.14,kz,0x2a2d32)
  addCyl(mParts,.262,.262,.04,12,kx,.52,kz,0x2a2d32)
 }
 const slateTex=makeMistSlateTex()
 const slateMat=new T.MeshStandardMaterial({map:slateTex,roughness:.76,metalness:.04})
 const slateFront=new T.Mesh(new T.PlaneGeometry(1.30,.96),slateMat)
 slateFront.position.set(sbx,1.42,sbz+.052)
 const slateBack=new T.Mesh(new T.PlaneGeometry(1.30,.96),slateMat)
 slateBack.position.set(sbx,1.42,sbz-.052);slateBack.rotation.y=PI
 ringGroup.add(slateFront,slateBack)
 disposables.push(slateTex,slateMat,slateFront.geometry,slateBack.geometry)

 // 5. Twin Mounted Cast-Brass Fog-Horns & Pumping Copper Bellows (pointing NORTH -Z!)
 const hz=-2.05
 const hornProf=[
  new T.Vector2(.035,0),new T.Vector2(.055,.35),new T.Vector2(.095,.78),
  new T.Vector2(.17,1.16),new T.Vector2(.30,1.42),new T.Vector2(.35,1.48),new T.Vector2(.32,1.48)
 ]
 const hornGeo=new T.LatheGeometry(hornProf,20)
 hornGeo.rotateX(-PI/2)
 const brassMat=new T.MeshStandardMaterial({color:0xd8ae4e,roughness:.28,metalness:.80})
 const copperMat=new T.MeshStandardMaterial({color:0xaa5a36,roughness:.42,metalness:.66})
 disposables.push(hornGeo,brassMat,copperMat)

 const bellows=[]
 for(const [i,hx] of [-.66,.66].entries()){
  addBox(wParts,.58,.86,.72,hx,0,hz,0x5a4633)
  addCyl(mParts,.06,.08,.36,8,hx,.86,hz,0x2e3136)
  const hm=new T.Mesh(hornGeo,brassMat)
  hm.position.set(hx,1.26,hz+.22);hm.castShadow=true
  ringGroup.add(hm)
  const blGroup=new T.Group()
  blGroup.position.set(hx,.94,hz+.54)
  const blBox=new T.Mesh(new T.BoxGeometry(.42,.26,.48),copperMat)
  const blHandle=new T.Mesh(beamGeo([0,.16,0],[0,.58,.38],.028,.024,6),timberMat)
  blGroup.add(blBox,blHandle)
  ringGroup.add(blGroup)
  disposables.push(blBox.geometry,blHandle.geometry)
  bellows.push({grp:blGroup,ph:i*PI})
 }
 const waveGeo=new T.RingGeometry(.34,.48,24)
 const hornWaves=Array.from({length:4},(_,i)=>{
  const wm=new T.MeshBasicMaterial({color:0xeef4f8,transparent:true,opacity:0,side:T.DoubleSide,depthWrite:false})
  const m=new T.Mesh(waveGeo,wm)
  m.position.set(0,1.26,hz-1.3);m.visible=false
  ringGroup.add(m);disposables.push(wm)
  return {m,mat:wm,ph:i*.25}
 })
 disposables.push(waveGeo)

 // Solo-horn distant emerald blink out in the north fog (shows solo players why a second hand pulls the Heron in!)
 const soloBlinkMat=new T.SpriteMaterial({map:glowTex,color:0x6ef0b4,transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false})
 const soloBlink=new T.Sprite(soloBlinkMat)
 soloBlink.position.set(0,1.6,-32);soloBlink.scale.setScalar(3.2);soloBlink.visible=false
 ringGroup.add(soloBlink)
 disposables.push(soloBlinkMat)

 // 6. FOG-RESPONSIVE WARM AMBER STORM LANTERNS + REAL-TIME FACE & WET-PLANK POINT LIGHTS!
 const lanternSpots=[
  {x:0,y:4.92,z:bz-.68,base:2.5},{x:0,y:4.92,z:bz+.68,base:2.5},
  {x:0,y:2.35,z:-7.6,base:2.1},{x:0,y:2.35,z:7.6,base:2.1},{x:7.6,y:2.35,z:0,base:2.1},
  {x:2.45,y:2.18,z:-1.10,base:1.9} // Dedicated warm lantern illuminating Mireille's chalkboard & face!
  // West catwalk intentionally kept dark to spotlight Inspector Verner's unlit black Customs gig!
 ]
 const ringLanterns=[]
 for(const ls of lanternSpots){
  if(ls.y<3&&abs(ls.x)+abs(ls.z)>4){
   addPart(wParts,beamGeo([ls.x,0,ls.z],[ls.x,ls.y+.25,ls.z],.055,.042,6),0x5a4632)
   addPart(mParts,beamGeo([ls.x,ls.y+.20,ls.z],[ls.x,ls.y+.20,ls.z+(ls.z<0?.35:-.35)],.02,.02,5),0x2d3036)
  }
  const hood=new T.Mesh(new T.ConeGeometry(.16,.18,8),metalMat)
  hood.position.set(ls.x,ls.y+.12,ls.z)
  const lMat=new T.MeshStandardMaterial({color:0xffe29a,emissive:0xffaa34,emissiveIntensity:2.6,roughness:.18})
  const lBulb=new T.Mesh(new T.SphereGeometry(.115,10,8),lMat)
  lBulb.position.set(ls.x,ls.y,ls.z)
  // Layered inner bright core + wide scattering mist halo (both grow & shrink dynamically with cycle.fog!)
  const coreMat=new T.SpriteMaterial({map:glowTex,color:0xffe098,transparent:true,opacity:.85,blending:T.AdditiveBlending,depthWrite:false})
  const core=new T.Sprite(coreMat);core.position.set(ls.x,ls.y,ls.z)
  const haloMat=new T.SpriteMaterial({map:glowTex,color:0xff9c2c,transparent:true,opacity:.68,blending:T.AdditiveBlending,depthWrite:false})
  const halo=new T.Sprite(haloMat);halo.position.set(ls.x,ls.y,ls.z)
  ringGroup.add(hood,lBulb,core,halo)
  ringLanterns.push({lMat,core,coreMat,halo,haloMat,base:ls.base})
  disposables.push(hood.geometry,lBulb.geometry,lMat,coreMat,haloMat)
 }

 // Real warm local PointLights illuminating faces, oilskins, boat crews & glossy wet cedar planks (WEST kept dark!)
 const warmLights=[
  {x:0,y:3.6,z:bz,col:0xffaa3c,baseI:16,dist:16},       // Belfry warm down-wash on Barnaby & center wet deck
  {x:2.5,y:2.1,z:-.2,col:0xffb244,baseI:14,dist:14},    // East station light on Mireille's face, chalkboard & kegs
  {x:.8,y:2.0,z:6.8,col:0xffa638,baseI:12,dist:14},     // South landing & SE boat crews
  {x:0,y:2.2,z:-6.8,col:0xffb248,baseI:12,dist:15,heron:true} // North horn/catwalk light (tints emerald when Heron docks!)
 ].map(cfg=>{
  const pl=new T.PointLight(cfg.col,0,cfg.dist,1.5)
  pl.position.set(cfg.x,cfg.y,cfg.z)
  ringGroup.add(pl)
  return {...cfg,pl}
 })

 // Merge static wet deck, float timbers, belfry & metal fittings
 const deckGeo=mergeParts(deckParts),wGeo=mergeParts(wParts),mGeo=mergeParts(mParts)
 disposables.push(deckGeo,wGeo,mGeo)
 const deckMesh=new T.Mesh(deckGeo,wetDeckMat);deckMesh.receiveShadow=true
 const wMesh=new T.Mesh(wGeo,timberMat);wMesh.castShadow=true;wMesh.receiveShadow=true
 const mMesh=new T.Mesh(mGeo,metalMat);mMesh.castShadow=true;mMesh.receiveShadow=true
 ringGroup.add(deckMesh,wMesh,mMesh)

 // 7. THE BLIND HERON'S BONUS CONTRABAND CRATE (north catwalk x: 0, z: -7.4)
 const heronCrate=new T.Group()
 heronCrate.position.set(0,0,-7.4)
 const hcParts=[]
 addBox(hcParts,.92,.54,.68,0,0,0,0x4d5d48,null,.14)
 addBox(hcParts,.56,.34,.46,.12,.54,-.06,0x6e5e44,null,-.18)
 const hcGeo=mergeParts(hcParts)
 const hcTagMat=new T.MeshStandardMaterial({color:0x7ef0b8,emissive:0x4ce09a,emissiveIntensity:1.8,roughness:.28})
 const hcTag=new T.Mesh(new T.SphereGeometry(.075,8,7),hcTagMat)
 hcTag.position.set(-.22,.62,.18)
 heronCrate.add(new T.Mesh(hcGeo,paintMat),hcTag)
 heronCrate.visible=false
 ringGroup.add(heronCrate)
 disposables.push(hcGeo,hcTag.geometry,hcTagMat)

 // 8. ALL 11 DISTINCT HANDCRAFTED BOATS
 const boats=MIST_BOATS.map((spec,idx)=>{
  const b=buildMistBoat(spec,disposables,timberMat,paintMat,metalMat,glowTex)
  b.grp.visible=false
  ringGroup.add(b.grp)
  ringGroup.add(b.rope)
  return {...b,idx}
 })

 // ═══════════════════════════════════════════════════════════════════════
 // B. CLEAR-AIR FLOATING RELIC (stays behind floating as bell-float drifts away!)
 // ═══════════════════════════════════════════════════════════════════════
 const relic=buildMistRelic(disposables,timberMat,metalMat)
 relic.grp.visible=false
 host.add(relic.grp)

 // ═══════════════════════════════════════════════════════════════════════
 // C. 23 SHARED-CROWD BOAT CREW via g.towns.throng (thr_xch9yg66sk rules!)
 // ═══════════════════════════════════════════════════════════════════════
 let crewList=null
 const crewSpot=new T.Vector3(),crewDir=new T.Vector3()
 function initBoatCrew(throng){
  const list=[]
  MIST_BOATS.forEach((spec,bi)=>{
   spec.crew.forEach((c,ci)=>{
    const seed=212041+bi*53+ci*19
    const r=seeded(seed%99991+1);r()
    const who=throng.add({
     as:c.as,look:outfit(c.as,r),
     size:women.has(c.as)?.94+r()*.05:.98+r()*.06,
     thing:c.prop||null
    })
    who.offset=0
    who.shotId=false
    const cz=spec.kind==='bateau'?([-1.78,1.15,1.82][ci]??c.z):spec.kind==='tender'?([-1.32,1.65][ci]??c.z):c.z
    list.push({bi,ci,z:cz,clip:c.clip,prop:c.prop||null,who,seed,intruder:!!spec.intruder})
   })
  })
  return list
 }

 if(kit.lights){
  kit.lights.push(
   {x:0,y:4.8,z:bz,r:32,color:0xffb044,on:g=>mistHookCycle(g?.w?.time??0,g?.w?.province?.sites?.state).active?1.25:0},
   {x:0,y:2.4,z:-7.4,r:20,color:0x7ef0b8,on:g=>mistHookCycle(g?.w?.time??0,g?.w?.province?.sites?.state).hornCalled?1.15:0}
  )
 }

 // Spatial fog audio & directional captions via g.sound.spelled.cue (heard BEFORE seen!)
 let lastBellAt=-999,lastOarAt=-999,lastVoiceAt=-999,lastSmellAt=-999,lastWarnStage=0,voiceIdx=0
 const VOICE_CALLS=[
  'A low voice out in the white calls: "Lot fourteen, blind weight, no names."',
  'From somewhere in the fog: "Nine lamps on the line, keep your shutters half-down."',
  'A hushed voice carries over flat water: "Pass the birch mail-canoe ahead, unmarked cedar."',
  'Out of the mist a voice mutters: "Who brought the black gig without a bow lantern?"'
 ]
 const ropeUp=new T.Vector3(0,1,0),ropeA=new T.Vector3(),ropeB=new T.Vector3(),ropeDiff=new T.Vector3()

 const prevTurn=kit.turn
 kit.turn=env=>{
  prevTurn?.(env)
  const {t,g,state}=env
  const wTime=g?.w?.time??t
  const sState=state?.state??g?.w?.province?.sites?.state
  const cycle=mistHookCycle(wTime,sState)
  const fp=floatPose(s,wTime)
  const fogK=cycle.fog||0

  // Keep bell-float anchored under its residents & walkable deck until final clear-air handoff to the lone cork-float!
  const driftK=cycle.phase==='dispersing'?max(0,(cycle.disperseK-.92)/.08):0
  const driftSmooth=driftK*driftK*(3-2*driftK)

  ringGroup.visible=cycle.active
  ringGroup.position.set(0,0,0)
  relic.grp.visible=!cycle.active

  if(relic.grp.visible){
   relic.grp.position.set(0,-.42+.065*sin(t*1.65)+.024*cos(t*2.4),0)
   relic.grp.rotation.set(.07*sin(t*1.35),.35+.10*sin(t*.42),.08*cos(t*1.55))
   relic.rag.rotation.y=.22*sin(t*3.1)
   relic.rag.rotation.z=.12*cos(t*2.3)
   relic.canGroup.position.y=.05+.042*sin(t*2.2+1.1)
   relic.canGroup.rotation.x=.14*cos(t*1.9)
  }

  const throng=g?.towns?.throng
  if(!cycle.active){
   lastWarnStage=0
   if(crewList)for(const e of crewList)e.who.hide()
   for(const wl of warmLights)wl.pl.intensity=0
   if(cycle.smell>.15&&g?.sound?.spelled&&wTime-lastSmellAt>42){
    const d=env.d??9999
    if(d<650){
     lastSmellAt=wTime
     g.sound.spelled.cue('A cold drift of pine-pitch, wet wool, and burnt lamp-oil hangs over the water',{x:s.x,y:s.y+1.5,z:s.z},{secs:5.2})
    }
   }
   return
  }

  // ── ACTIVE FOG RENDEZVOUS ANIMATION ──
  for(const b of liveBarrels){
   const w1=sin(t*1.75+b.ph),w2=cos(t*1.25+b.ph*1.3)
   b.grp.position.y=b.by+.040*w1+.015*w2
   b.grp.rotation.set(.09*w1,b.rotY,.030*w2)
   for(let k=0;k<b.weeds.length;k++)b.weeds[k].rotation.z=.18*sin(t*2.0+b.ph+k*.9)
  }

  // Swinging cast-bronze fog-bell
  const ringAt=sState?.[s.id+'.ring-bell.at']??-999
  const ringAge=wTime-ringAt
  const manualToll=ringAge>=0&&ringAge<10?Math.exp(-ringAge*.26):0
  const dispToll=cycle.phase==='dispersing'?.40:.15
  const bellFreq=cycle.phase==='dispersing'?3.8:1.55
  bellPivot.rotation.z=(dispToll+.42*manualToll)*sin(t*bellFreq)-fp.roll*.65

  // Twin brass fog-horns + solo-horn distant emerald blink tease in the north fog!
  const hornPulse=cycle.hornCalled&&cycle.hornElapsed<28?1-cycle.hornElapsed/28:0
  const hornAt=sState?.[s.id+'.horn-call.at']??-999
  const hornAge=wTime-hornAt
  const soloTease=!cycle.hornCalled&&hornAge>=0&&hornAge<16
  const hornActive=max(hornPulse,hornAge>=0&&hornAge<16?1-hornAge/16:0)
  for(const bl of bellows){
   bl.grp.rotation.x=hornActive>.02?.28*sin(t*5.4+bl.ph):.03*sin(t*.9+bl.ph)
  }
  for(const hw of hornWaves){
   if(hornActive>.04){
    const u=((t*.72+hw.ph)%1)
    hw.m.visible=true
    hw.m.position.z=hz-1.35-u*9.5
    hw.m.scale.setScalar(1+u*4.6)
    hw.mat.opacity=(1-u)*.18*hornActive
   }else{
    hw.m.visible=false
   }
  }
  if(soloTease){
   const pulse=max(0,sin((hornAge-2.5)*2.6))
   soloBlink.visible=pulse>.15
   soloBlinkMat.opacity=pulse*.85*fogK
   soloBlink.scale.setScalar(2.0+2.4*fogK)
  }else{
   soloBlink.visible=false
  }

  // FOG-RESPONSIVE WARM LANTERN HALOS (grow & brighten as fog thickens, shrink & soften as air clears!)
  const haloFogScale=.42+1.48*fogK
  const haloFogAlpha=.18+.82*fogK
  for(let i=0;i<ringLanterns.length;i++){
   const rl=ringLanterns[i]
   const flick=.90+.10*sin(t*3.3+i*1.9)+.05*cos(t*7.1+i)
   rl.lMat.emissiveIntensity=(2.4+.55*fogK)*flick
   rl.core.scale.setScalar(rl.base*.48*(.85+.35*fogK)*flick)
   rl.coreMat.opacity=(.58+.36*fogK)*flick
   rl.halo.scale.setScalar(rl.base*haloFogScale*flick)
   rl.haloMat.opacity=.72*haloFogAlpha*flick
  }
  // Real-time warm local PointLights casting rich amber light across faces & wet cedar planks!
  for(let i=0;i<warmLights.length;i++){
   const wl=warmLights[i]
   const flick=.92+.08*sin(t*3.1+i*2.3)
   wl.pl.intensity=wl.baseI*(.45+.75*fogK)*flick*(1-driftSmooth)
   if(wl.heron)wl.pl.color.setHex(cycle.hornCalled?0x84f0be:0xffb248)
  }

  // Update all 11 distinct boats boat-by-boat out of the whiteout!
  const boatPoses=[]
  for(const b of boats){
   const pose=mistHookBoatPose(b.idx,wTime,sState)
   boatPoses.push(pose)
   b.grp.visible=pose.visible
   if(!pose.visible){b.rope.visible=false;continue}
   const ph=b.idx*1.37+.4
   const bobY=-.46-fp.y*.55+.065*sin(t*1.65+ph)
   const pitch=.042*cos(t*1.25+ph)-fp.pitch*.72
   const roll=.060*sin(t*1.55+ph)-fp.roll*.72
   b.grp.position.set(pose.x,bobY,pose.z)
   b.grp.rotation.set(pitch,pose.yaw,roll)

   const rowK=min(1,pose.rowing)
   for(const oar of b.oars){
    if(rowK>.05){
     const stroke=t*3.4+ph
     oar.piv.rotation.y=oar.sx*(.44*sin(stroke))
     oar.piv.rotation.z=oar.sx*(.18+.16*cos(stroke))
    }else{
     oar.piv.rotation.y=oar.sx*1.32
     oar.piv.rotation.z=oar.sx*-.04
    }
   }
   b.wake.visible=rowK>.08
   b.wakeMat.opacity=rowK*.32*(.85+.15*sin(t*4.2+ph))
   const bFlick=.92+.08*sin(t*2.9+ph)
   if(b.lampMat){
    b.lampMat.emissiveIntensity=b.spec.intruder?(.72+.22*sin(t*2.1)):((2.1+.55*fogK)*bFlick)
   }
   if(b.sternLampMat){
    b.sternLampMat.emissiveIntensity=(2.2+.55*fogK)*bFlick
   }
   for(const h of b.halos){
    h.sp.scale.setScalar(h.base*haloFogScale*bFlick)
    h.mat.opacity=.70*haloFogAlpha*bFlick
   }

   if(pose.lashed){
    const bowX=pose.x-sin(pose.yaw)*b.realLen*.45
    const bowZ=pose.z-cos(pose.yaw)*b.realLen*.45
    let ax,az
    if(b.spec.hornOnly){ax=0;az=-8.0}
    else if(b.spec.intruder){ax=-7.5;az=1.05}
    else{const br=hypot(bowX,bowZ)||1;ax=(bowX/br)*4.65;az=(bowZ/br)*4.65}
    ropeA.set(ax,.12,az)
    ropeB.set(bowX,bobY+.38,bowZ)
    ropeDiff.subVectors(ropeB,ropeA)
    const rLen=ropeDiff.length()
    if(rLen>.15&&rLen<6.8){
     b.rope.visible=true
     b.rope.position.copy(ropeA).addScaledVector(ropeDiff,.5)
     b.rope.scale.set(1,rLen,1)
     b.rope.quaternion.setFromUnitVectors(ropeUp,ropeDiff.normalize())
    }else b.rope.visible=false
   }else{
    b.rope.visible=false
   }
  }

  heronCrate.visible=!!(cycle.hornCalled&&boatPoses[10]?.visible&&boatPoses[10].lashed)

  // Place all 23 boat crew via g.towns.throng (non-rebased deckMat + transformDirection yaw, thr_xch9yg66sk rules!)
  if(throng){
   if(!crewList)crewList=initBoatCrew(throng)
   const deckMat=(kit.root.parent&&kit.root.parent!==kit.scene?kit.root.parent:kit.root).matrix
   for(const e of crewList){
    const pose=boatPoses[e.bi]
    if(!pose?.visible){e.who.hide();continue}
    const ph=e.bi*1.37+.4
    const bobY=-.46-fp.y*.55+.065*sin(t*1.65+ph)
    const sinY=sin(pose.yaw),cosY=cos(pose.yaw)
    const lx=pose.x+sinY*e.z+ringGroup.position.x
    const lz=pose.z+cosY*e.z+ringGroup.position.z
    const ly=bobY+.06
    const localYaw=pose.lashed?atan2(pose.x+sinY*e.z,pose.z+cosY*e.z):pose.yaw+(e.ci%2?PI:0)
    crewSpot.set(lx,ly,lz).applyMatrix4(deckMat)
    crewDir.set(-sin(localYaw),0,-cos(localYaw)).transformDirection(deckMat)
    const clip=pose.rowing>.2?'lean':e.clip
    e.who.put(crewSpot.x,crewSpot.y,crewSpot.z,atan2(-crewDir.x,-crewDir.z),clip,wTime+e.seed*.07,e.prop)
   }
  }

  // HEARD BEFORE IT IS SEEN: Bell, Oars, Number-Calling Voices, Smell & Dispersal Boarding Warnings via spelled.cue!
  const dist=env.d??9999
  if(g?.sound&&dist<640){
   const at={x:s.x,y:s.y+3.8,z:s.z}
   const dispLeft=cycle.phase==='dispersing'?max(0,(1-cycle.disperseK)*MIST_DISPERSE_SECS):999
   if(cycle.phase==='dispersing'){
    if(lastWarnStage<1){
     lastWarnStage=1
     g.sound.emit('bell',{at,v:max(.25,1-dist/640)})
     g.sound.spelled?.cue('Three quick bronze bell strokes cut through the mist: "Air is lifting, cast off!"',at,{suppress:['bell'],secs:5.2})
    }else if(dispLeft<60&&lastWarnStage<2){
     lastWarnStage=2
     g.sound.emit('bell',{at,v:max(.25,1-dist/640)})
     g.sound.spelled?.cue('Barnaby Rook calls from the belfry: "One minute! Back to your skiffs before we slip the anchor!"',at,{suppress:['bell'],secs:5.4})
    }else if(dispLeft<24&&lastWarnStage<3){
     lastWarnStage=3
     g.sound.emit('bell',{at,v:max(.25,1-dist/640)})
     g.sound.spelled?.cue('The bell-float slips its mooring into the thinning mist, leaving a single cedar cork-float adrift',at,{suppress:['bell'],secs:5.6})
    }
   }
   const bellInt=cycle.phase==='dispersing'?7.0:8.5
   if(wTime-lastBellAt>bellInt){
    lastBellAt=wTime
    g.sound.emit('bell',{at,v:max(.18,1-dist/640)})
    g.sound.spelled?.cue(
     cycle.phase==='dispersing'
      ? 'Three quick bronze bell strokes ring through the thinning mist'
      : 'A slow bronze fog-bell tolls out in the whiteout',
     at,{suppress:['bell'],secs:4.6}
    )
   }
   const anyRowing=boatPoses.some(p=>p.visible&&p.rowing>.15)
   if(anyRowing&&wTime-lastOarAt>9.5){
    lastOarAt=wTime
    g.sound.emit('splash',{at:{x:s.x+6,y:s.y,z:s.z},v:max(.14,.7-dist/560)})
    g.sound.emit('creak',{at:{x:s.x-6,y:s.y+.5,z:s.z},v:max(.12,.55-dist/520)})
    g.sound.spelled?.cue('Dipped oars and creaking thole-pins sound close out in the white',at,{suppress:['splash','creak'],secs:4.4})
   }
   if(dist<320&&wTime-lastVoiceAt>12.5){
    lastVoiceAt=wTime
    g.sound.spelled?.cue(VOICE_CALLS[voiceIdx%VOICE_CALLS.length],at,{secs:4.8})
    voiceIdx++
   }
   if(wTime-lastSmellAt>48){
    lastSmellAt=wTime
    g.sound.spelled?.cue('The thick air smells of cold pine-pitch, wet wool, and burnt lamp-oil',at,{secs:4.8})
   }
  }
 }

 onKitClose(kit,()=>{
  if(crewList){for(const e of crewList)e.who.leave();crewList=null}
  host.removeFromParent()
  for(const d of disposables)d.dispose()
 })
}

export function distantMistHook(b,s){
 if(s.settle?.id!=='mist-hook')return
 b.round('oak',0x6c5740,0,-.34,0,4.8,.36,4.8,8)
 b.beam('oak',0x5c4936,[-1.2,0,.4],[-.6,5.4,.9],.14,.10)
 b.beam('oak',0x5c4936,[1.2,0,.4],[.6,5.4,.9],.14,.10)
 b.beam('oak',0x5c4936,[-1.2,0,2.6],[-.6,5.4,2.1],.14,.10)
 b.beam('oak',0x5c4936,[1.2,0,2.6],[.6,5.4,2.1],.14,.10)
 b.round('oak',0x4a3d31,0,5.45,1.5,1.4,1.2,.2,4)
 b.round('brass',0xb89042,0,3.65,1.5,.52,.72,.28,8)
 b.round('lit',0xffb84a,0,4.9,1.5,.22,.26,.22,6)
}

registerProp('mist-hook',buildMistHook)
