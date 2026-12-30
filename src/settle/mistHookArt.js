// Bespoke WebGPU architecture, 11-boat choreography, shared throng crew,
// spatial fog-audio cues, and clear-air floating relic for:
//   The Mist-Hook Fog Rendezvous (uncharted, fog-only, once every ~3 hours).
// Pure Three.js PBR built on stopArt.js materials (zero GLSL, zero WebGL).
import * as T from 'three'
import {registerProp} from './registry.js'
import {
 addPart,mergeParts,beamGeo,onKitClose,
 sharedTimberMaterial,sharedPaintedWoodMaterial,sharedMetalMaterial,addCastBellParts
} from '../wonders/stopArt.js'
import {floatPose} from '../../shared/sites.js'
import {MIST_BOATS,mistHookCycle,mistHookBoatPose} from '../../shared/mistHook.js'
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

// Readable damp slate chalkboard for Mireille Vasseur's blind-lot station (zero em dashes).
function makeMistSlateTex(){
 const c=document.createElement('canvas');c.width=512;c.height=384
 const g=c.getContext('2d'),rng=makeRng(1409)
 g.fillStyle='#242a2e';g.fillRect(0,0,512,384)
 // Damp slate mottling & chalk smudges
 for(let i=0;i<90;i++){
  g.fillStyle=rng()>.5?'rgba(195,204,210,.05)':'rgba(12,16,18,.14)'
  g.beginPath()
  g.arc(rng()*512,rng()*384,12+rng()*38,0,PI*2)
  g.fill()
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

// Soft radial Gaussian glow sprite for misty lantern halos (zero hard sphere/disc edges!).
function makeMistGlowTex(){
 const c=document.createElement('canvas');c.width=128;c.height=128
 const g=c.getContext('2d')
 const gr=g.createRadialGradient(64,64,2,64,64,62)
 gr.addColorStop(0,'rgba(255,244,210,.78)')
 gr.addColorStop(.28,'rgba(255,205,120,.34)')
 gr.addColorStop(.62,'rgba(255,175,85,.10)')
 gr.addColorStop(1,'rgba(255,160,70,0)')
 g.fillStyle=gr;g.fillRect(0,0,128,128)
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace
 return tex
}

// Weathered damp canvas rag texture with tattered edges, creases & faint salt-stain for the clear-air relic!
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
 bg.addColorStop(0,'#cec6b2')
 bg.addColorStop(.55,'#dfd8c4')
 bg.addColorStop(1,'#b8b09c')
 g.fillStyle=bg;g.fill()
 g.save();g.clip()
 // Damp cloth folds & woven linen lines
 for(let y=12;y<150;y+=5){
  g.fillStyle=y%10===0?'rgba(62,54,42,.12)':'rgba(255,250,238,.10)'
  g.fillRect(0,y,256,1.5)
 }
 for(let i=0;i<60;i++){
  g.fillStyle=rng()>.5?'rgba(74,64,48,.10)':'rgba(248,244,232,.08)'
  g.fillRect(rng()*250,14+rng()*130,8+rng()*22,2)
 }
 // Damp darker lower hem
 const wet=g.createLinearGradient(0,95,0,152)
 wet.addColorStop(0,'rgba(44,40,32,0)')
 wet.addColorStop(1,'rgba(44,40,32,.36)')
 g.fillStyle=wet;g.fillRect(0,95,256,65)
 g.restore()
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
 return tex
}

// Handcrafted distinct boat model for each of the 11 Mist-Hook vessels!
// Local bow is -Z, stern is +Z.
function buildMistBoat(spec,disposables,timberMat,paintMat,metalMat,glowTex){
 const grp=new T.Group()
 const hParts=[],tParts=[],mParts=[]
 const {len,beam,hullCol,trimCol,kind,intruder}=spec

 const segs=14
 const flatBottom=kind==='bateau'||kind==='punt'||kind==='tender'
 const sharpCanoe=kind==='canoe'
 const highProw=kind==='pointer'||kind==='dory'||kind==='lugger'

 for(let i=0;i<segs;i++){
  const u0=-.5+i/segs,u1=-.5+(i+1)/segs
  const z0=u0*len,z1=u1*len
  const exp=kind==='punt'?.24:flatBottom?.44:sharpCanoe?.82:.64
  const w0=beam*.5*Math.pow(max(.04,cos(u0*PI)),exp)
  const w1=beam*.5*Math.pow(max(.04,cos(u1*PI)),exp)
  const flare=highProw?.24:sharpCanoe?.22:.11
  const sheer0=.25+flare*abs(u0*2)+(kind==='gig'?.02:0)
  const sheer1=.25+flare*abs(u1*2)+(kind==='gig'?.02:0)
  const chineW=flatBottom?.82:sharpCanoe?.52:.66
  for(const sx of [-1,1]){
   addPart(hParts,beamGeo([sx*w0*chineW,-.14,z0],[sx*w1*chineW,-.14,z1],.045,.045,5),hullCol)
   addPart(hParts,beamGeo([sx*w0,sheer0,z0],[sx*w1,sheer1,z1],.040,.042,6),trimCol)
   const mx=sx*(w0+w1)*.43,mz=(z0+z1)*.5,dz=abs(z1-z0)+.04,ang=atan2(sx*(w1-w0),z1-z0)
   addBox(hParts,.055,(sheer0+sheer1)*.5+.14,dz,mx,-.14,mz,hullCol,null,ang)
  }
  addBox(tParts,(w0+w1)*chineW,.05,abs(z1-z0)+.02,0,-.13,(z0+z1)*.5,intruder?0x202226:0x765a3c)
 }

 // Bow & stern posts (birchbark canoe gets curved stems, punt gets square transoms!)
 if(kind==='punt'){
  addBox(hParts,beam*.78,.42,.08,0,-.12,-len*.49,hullCol)
  addBox(hParts,beam*.78,.42,.08,0,-.12,len*.49,hullCol)
 }else if(sharpCanoe){
  addPart(tParts,beamGeo([0,-.10,-len*.46],[0,.62,-len*.52],.045,.038,6),0x4a3423)
  addPart(tParts,beamGeo([0,-.10,len*.46],[0,.62,len*.52],.045,.038,6),0x4a3423)
 }else{
  addBox(tParts,.09,.52,.12,0,-.12,-len*.49,intruder?0x1b1e22:0x60452b)
  addBox(tParts,.09,.50,.12,0,-.12,len*.49,intruder?0x1b1e22:0x60452b)
 }

 // Interior thwarts
 for(const tz of [-len*.26,0,len*.26]){
  const tw=beam*.78*Math.pow(max(.2,cos((tz/len)*PI)),.58)
  addBox(tParts,tw,.045,.26,0,.17,tz,intruder?0x23262b:0x886844)
 }
 // Bow iron mooring ring
 addCyl(mParts,.036,.036,.04,8,0,.40,-len*.46,0x2e3136)

 // Bespoke cargo / silhouette signature per boat!
 if(kind==='skiff'){
  // Tally-Skiff: brass steelyard beam & slate board
  addPart(mParts,beamGeo([-.45,.36,-.1],[.45,.36,-.1],.02,.02,6),0xc8a048)
  addBox(tParts,.46,.32,.04,0,.22,.35,0x2e3438)
 }else if(kind==='bateau'){
  // Brandy Bateau: 6 stacked unbranded oak brandy kegs!
  for(const [kx,ky,kz] of [[-.32,.14,-.55],[.32,.14,-.55],[-.32,.14,.10],[.32,.14,.10],[0,.46,-.22],[0,.14,.72]]){
   addHorizCyl(tParts,.20,.20,.54,10,kx,ky,kz,0x785334,null,0,0,PI/2)
   addHorizCyl(mParts,.21,.21,.04,10,kx-.16,ky,kz,0x282b30,null,0,0,PI/2)
   addHorizCyl(mParts,.21,.21,.04,10,kx+.16,ky,kz,0x282b30,null,0,0,PI/2)
  }
 }else if(kind==='dory'){
  // Net-Dory: mounded herring nets, cork floats & dredged brass coil
  addBox(tParts,.84,.34,.95,0,.02,.0,0x494439)
  for(let k=0;k<5;k++)addCyl(tParts,.06,.06,.09,8,-.34+k*.17,.36,-.18+(k%2)*.24,0xc8a472)
  const coil=new T.TorusGeometry(.16,.035,6,14);coil.rotateX(PI/2);coil.translate(.15,.22,.62)
  addPart(mParts,coil,0xb89042)
 }else if(kind==='canoe'){
  // Birch Mail-Canoe: waxed canvas mailbags & tin dispatch box!
  addBox(hParts,.54,.30,.62,0,.04,-.12,0x8b7556,null,.18)
  addBox(mParts,.38,.22,.32,0,.08,.56,0x4a585e,null,-.12)
 }else if(kind==='pointer'){
  // Shuttered Pointer: crate of copper lanterns & grey wool muffler rolls
  addBox(tParts,.68,.38,.64,0,.04,-.05,0x6e5034)
  for(const wx of [-.24,.0,.24])addHorizCyl(hParts,.10,.10,.46,8,wx,.48,-.05,0x8a8c90,null,PI/2,0,0)
 }else if(kind==='launch'){
  // Sounding Launch: brass binnacle pedestal & lead-line reel
  addCyl(mParts,.12,.16,.78,10,0,.05,-.32,0xc89f48)
  addCyl(mParts,.15,.15,.20,10,0,.82,-.32,0xd8b058)
  addHorizCyl(mParts,.18,.18,.28,10,.26,.34,.36,0x363a40,null,0,0,PI/2)
 }else if(kind==='punt'){
  // Cedar Punt: tied fur pelt bales & tarred pine-pitch tubs
  addBox(tParts,.92,.40,.72,0,.04,-.18,0x5a4230,null,.08)
  addCyl(hParts,.22,.19,.44,10,-.30,.04,.66,0x242120)
  addCyl(hParts,.22,.19,.44,10,.28,.04,.62,0x242120)
 }else if(kind==='tender'){
  // Coal-Scow Tender: short stub iron stovepipe, tool chests & beacon-oil cans
  addCyl(mParts,.11,.13,1.25,10,-.32,.18,.52,0x25272b)
  addBox(mParts,.64,.34,.48,.16,.04,-.15,0x3b3f46)
  addBox(mParts,.22,.32,.22,.28,.04,.55,0xb89642)
 }else if(kind==='yawl'){
  // Painted Yawl: stepped stub mast with furled canvas awning & locked merchant desk
  addCyl(tParts,.048,.062,2.15,8,0,-.06,-len*.18,0x7d5d3d)
  addPart(hParts,beamGeo([0,1.72,-len*.18],[0,.72,len*.36],.10,.08,8),0xe6decb)
  addBox(tParts,.62,.36,.44,0,.06,.28,0x543822)
 }else if(kind==='gig'){
  // THE INTRUDER (Unlit Black Customs Gig): sleek 6-oar black hull, folded dark oilskin tarp hiding a shuttered bull's-eye lamp!
  addBox(hParts,.68,.26,.92,0,.06,.32,0x22262c,null,.05)
  // Stowed spare grey wool-muffled oars along center bench
  addPart(tParts,beamGeo([-.12,.25,-1.55],[-.10,.25,1.55],.024,.024,6),0x36322e)
  addPart(hParts,beamGeo([-.11,.25,-.30],[-.11,.25,.25],.052,.052,7),0x8f949a)
 }else if(kind==='lugger'){
  // THE ELEVENTH BOAT (The Blind Heron): stepped raked lug-mast, furled tanbark sail & waxed-canvas contraband crates!
  addPart(tParts,beamGeo([0,-.06,-len*.12],[0,2.75,-len*.04],.065,.046,8),0x6e4e32)
  addPart(hParts,beamGeo([-.05,2.25,-len*.22],[.05,.95,len*.34],.12,.10,8),0x7d3a24)
  addBox(hParts,.74,.44,.76,0,.04,.16,0x4c5a46,null,.06)
  addBox(hParts,.54,.32,.52,-.04,.48,.18,0x6e6046,null,-.10)
 }

 const hGeo=mergeParts(hParts),tGeo=mergeParts(tParts),mGeo=mergeParts(mParts)
 disposables.push(hGeo,tGeo,mGeo)
 const hm=new T.Mesh(hGeo,paintMat);hm.castShadow=true;hm.receiveShadow=true
 const tm=new T.Mesh(tGeo,timberMat);tm.castShadow=true;tm.receiveShadow=true
 grp.add(hm,tm,new T.Mesh(mGeo,metalMat))

 // Animated pair of rowing oars (with thick grey wool mufflers on the Unlit Black Gig!)
 const oars=[]
 const oarLen=kind==='gig'?2.65:2.15
 for(const sx of [-1,1]){
  const piv=new T.Group()
  piv.position.set(sx*beam*.47,.30,0)
  const oParts=[],wParts=[]
  addPart(oParts,beamGeo([-sx*.45,0,0],[sx*oarLen,0,0],.024,.022,6),intruder?0x26282c:0xb28f5f)
  addBox(oParts,.52,.11,.025,sx*(oarLen-.16),-.055,0,intruder?0x202226:0xa68252)
  const oGeo=mergeParts(oParts);disposables.push(oGeo)
  piv.add(new T.Mesh(oGeo,timberMat))
  if(intruder){
   // Signature grey wool wrapping around rowlock shaft!
   addHorizCyl(wParts,.058,.058,.46,8,sx*.04,0,0,0x94989e,null,0,0,PI/2)
   const wGeo=mergeParts(wParts);disposables.push(wGeo)
   piv.add(new T.Mesh(wGeo,paintMat))
  }
  grp.add(piv)
  oars.push({piv,sx})
 }

 // Soft foam wake ribbon visible only while rowing in/out through the mist!
 const wakeGeo=new T.PlaneGeometry(beam*.92,len*.72)
 wakeGeo.rotateX(-PI/2)
 const wakeMat=new T.MeshBasicMaterial({color:0xd8e2e6,transparent:true,opacity:0,depthWrite:false})
 const wake=new T.Mesh(wakeGeo,wakeMat)
 wake.position.set(0,-.08,len*.68)
 grp.add(wake)
 disposables.push(wakeGeo,wakeMat)

 // Hooded bow storm lantern (ZERO bow lantern on the Unlit Black Gig; hidden dim crimson lamp under tarp instead!)
 let lampMat=null,sternLampMat=null
 if(spec.lantern){
  const post=new T.Mesh(new T.CylinderGeometry(.018,.020,.64,6),metalMat)
  post.position.set(0,.62,-len*.43)
  const hood=new T.Mesh(new T.ConeGeometry(.12,.14,8),metalMat)
  hood.position.set(0,1.02,-len*.43)
  lampMat=new T.MeshStandardMaterial({
   color:spec.lantern,emissive:spec.lantern,emissiveIntensity:1.7,roughness:.24
  })
  const bulb=new T.Mesh(new T.SphereGeometry(.088,9,8),lampMat)
  bulb.position.set(0,.92,-len*.43)
  const bHaloMat=new T.SpriteMaterial({map:glowTex,color:spec.lantern,transparent:true,opacity:.58,blending:T.AdditiveBlending,depthWrite:false})
  const bHalo=new T.Sprite(bHaloMat)
  bHalo.position.set(0,.92,-len*.43);bHalo.scale.setScalar(.82)
  grp.add(post,hood,bulb,bHalo)
  disposables.push(post.geometry,hood.geometry,bulb.geometry,lampMat,bHaloMat)
  if(kind==='lugger'){
   // The Blind Heron carries BOTH an emerald bow lantern AND an amber stern lantern!
   const post2=new T.Mesh(new T.CylinderGeometry(.018,.020,.68,6),metalMat)
   post2.position.set(0,.66,len*.43)
   sternLampMat=new T.MeshStandardMaterial({color:0xffb84a,emissive:0xffa030,emissiveIntensity:1.8,roughness:.24})
   const bulb2=new T.Mesh(new T.SphereGeometry(.088,9,8),sternLampMat)
   bulb2.position.set(0,.98,len*.43)
   grp.add(post2,bulb2)
   disposables.push(post2.geometry,bulb2.geometry,sternLampMat)
  }
 }else if(intruder){
  // Shuttered crimson/amber bull's-eye lamp peeking subtly from under the stern oilskin tarp!
  lampMat=new T.MeshStandardMaterial({color:0x9e3218,emissive:0xb83612,emissiveIntensity:.75,roughness:.3})
  const slit=new T.Mesh(new T.CylinderGeometry(.045,.045,.08,8).rotateX(PI/2),lampMat)
  slit.position.set(.26,.22,.72)
  grp.add(slit)
  disposables.push(slit.geometry,lampMat)
 }

 // Dynamic hemp painter rope tying bow mooring ring to bell-float cleat when lashed!
 const ropeGeo=new T.CylinderGeometry(.018,.018,1,5)
 const ropeMat=new T.MeshStandardMaterial({color:0x9c8660,roughness:.92})
 const rope=new T.Mesh(ropeGeo,ropeMat)
 rope.visible=false
 disposables.push(ropeGeo,ropeMat)

 return {grp,oars,wake,wakeMat,lampMat,sternLampMat,rope,spec}
}

// Clear-air floating relic left behind after the fog lifts and the boats vanish!
function buildMistRelic(disposables,timberMat,paintMat,metalMat){
 const grp=new T.Group()
 const wParts=[],mParts=[]
 // Hand-carved weathered cedar net-float (1.05 m x 0.44 m)
 addHorizCyl(wParts,.21,.16,1.04,12,0,.04,0,0x856d50,null,0,0,PI/2)
 // Hemp binding turns around the cedar float
 for(const rx of [-.28,0,.28]){
  const rg=new T.TorusGeometry(.21,.024,6,14);rg.rotateY(PI/2);rg.translate(rx,.04,0)
  addPart(wParts,rg,0xa8926a)
 }
 // Tilted weathered cedar stub-spar + tarnished forged iron mist-hook hanging from cross-pin!
 addPart(wParts,beamGeo([0,.14,0],[.14,1.28,.08],.036,.024,7),0x7c684f)
 addPart(mParts,beamGeo([.08,.78,.04],[.28,.78,.04],.014,.014,6),0x363a3e)
 const hookCurve=new T.TorusGeometry(.095,.018,6,12,PI*1.35)
 hookCurve.rotateZ(PI*.82);hookCurve.translate(.26,.64,.04)
 addPart(mParts,hookCurve,0x44484d)
 const wGeo=mergeParts(wParts),mGeo=mergeParts(mParts)
 disposables.push(wGeo,mGeo)
 grp.add(new T.Mesh(wGeo,timberMat),new T.Mesh(mGeo,metalMat))

 // Fluttering pale soaked canvas signal rag tied near the top of the stub-spar!
 const ragTex=makeTatteredRagTex()
 const ragGeo=new T.PlaneGeometry(.52,.32,6,2)
 ragGeo.translate(.26,0,0)
 const ragMat=new T.MeshStandardMaterial({map:ragTex,transparent:true,alphaTest:.32,roughness:.90,side:T.DoubleSide})
 const rag=new T.Mesh(ragGeo,ragMat)
 rag.position.set(.11,1.08,.06)
 grp.add(rag)
 disposables.push(ragTex,ragGeo,ragMat)

 // Corked gleaming copper tally canister bobbing beside the cedar float on a short hemp tether!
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
 const weedMat=new T.MeshStandardMaterial({color:0x364f2c,roughness:.64,side:T.DoubleSide})
 const glowTex=makeMistGlowTex()
 disposables.push(barrelTex.map,barrelTex.roughnessMap,barrelMat,weedMat,glowTex)

 const s=kit.site
 const wet=wetShade(-.42)
 const R=makeRng(21204)

 // ═══════════════════════════════════════════════════════════════════════
 // A. FOG-ONLY RENDEZVOUS RING (shown ONLY when cycle.active === true!)
 // ═══════════════════════════════════════════════════════════════════════
 const ringGroup=new T.Group()
 host.add(ringGroup)

 const wParts=[],mParts=[]

 // 1. Central Octagonal Weathered Cedar Bell-Float (r = 4.8 m) + 4 Planked Catwalks (N/S/E/W)!
 const octCyl=new T.CylinderGeometry(4.82,4.90,.34,8)
 octCyl.rotateY(PI/8);octCyl.translate(0,-.20,0)
 addPart(wParts,octCyl,0x6e5942,wet)
 // Individual weathered butt-jointed deck planks across the octagonal bell-float
 for(let i=-10;i<=10;i++){
  const pz=i*.42
  const span=2*Math.sqrt(max(.2,4.65*4.65-pz*pz))
  const shade=i%3===0?0x7d7466:i%2?0x8a7256:0x746656
  addBox(wParts,span,.06,.37,0,-.06,pz,shade)
 }
 // Heavy chamfered outer coaming timbers & 8 iron mooring cleats around the octagon rim!
 for(let i=0;i<8;i++){
  const a0=i*PI/4+PI/8,a1=(i+1)*PI/4+PI/8
  const p0=[sin(a0)*4.68,.06,cos(a0)*4.68],p1=[sin(a1)*4.68,.06,cos(a1)*4.68]
  addPart(wParts,beamGeo(p0,p1,.16,.16,6),0x5a4734)
  const am=(a0+a1)*.5
  addBox(mParts,.34,.08,.12,sin(am)*4.52,.10,cos(am)*4.52,0x2d3036,null,am)
 }
 // Four N/S/E/W Cedar Catwalks matching shared/settle/east.js decks exactly!
 const catwalks=[
  {x:0,z:-6.3,w:2.2,d:3.6},{x:0,z:6.3,w:2.2,d:3.6},
  {x:-6.3,z:0,w:3.6,d:2.2},{x:6.3,z:0,w:3.6,d:2.2}
 ]
 for(const cw of catwalks){
  addBox(wParts,cw.w,.32,cw.d,cw.x,-.34,cw.z,0x64503b,wet)
  const alongZ=cw.d>cw.w
  const nPlanks=alongZ?9:9
  for(let k=0;k<nPlanks;k++){
   const off=-.5+(k+.5)/nPlanks
   const col=k%2?0x846e54:0x766c60
   if(alongZ)addBox(wParts,cw.w-.06,.055,cw.d/nPlanks-.03,cw.x,-.055,cw.z+off*cw.d,col)
   else addBox(wParts,cw.w/nPlanks-.03,.055,cw.d-.06,cw.x+off*cw.w,-.055,cw.z,col)
  }
  // Low corner mooring bollards at the outer tip of each catwalk
  if(alongZ){
   const tz=cw.z+(cw.z>0?1.58:-1.58)
   for(const sx of [-.86,.86])addCyl(wParts,.11,.13,.56,8,sx,0,tz,0x584431)
  }else{
   const tx=cw.x+(cw.x>0?1.58:-1.58)
   for(const sz of [-.86,.86])addCyl(wParts,.11,.13,.56,8,tx,0,sz,0x584431)
  }
 }

 // 2. Twelve Wet Algae-Streaked Cedar Float-Barrels Under the Octagon & Catwalks (independent wave rock!)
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

 // 3. Iconic 6.6 m Weathered Cedar A-Frame Fog-Belfry (centered at x: 0, z: 1.5, unmistakable silhouette in fog!)
 const bz=1.5
 const legs=[[-1.28,bz-1.08],[1.28,bz-1.08],[-1.28,bz+1.08],[1.28,bz+1.08]]
 const tops=[[-.68,bz-.58],[.68,bz-.58],[-.68,bz+.58],[.68,bz+.58]]
 for(let i=0;i<4;i++){
  addPart(wParts,beamGeo([legs[i][0],0,legs[i][1]],[tops[i][0],5.45,tops[i][1]],.13,.095,8),0x624e3a)
 }
 // Horizontal tie beams & diagonal X-bracing
 for(const [yFrac,yH] of [[.36,1.95],[.74,4.05],[.98,5.38]]){
  const pts=legs.map((l,i)=>[l[0]+(tops[i][0]-l[0])*yFrac,yH,l[1]+(tops[i][1]-l[1])*yFrac])
  for(const [a,b] of [[0,1],[2,3],[0,2],[1,3]]){
   addPart(wParts,beamGeo(pts[a],pts[b],.085,.085,6),0x5a4734)
  }
  if(yFrac===.74){
   addPart(wParts,beamGeo(pts[0],[legs[2][0]+(tops[2][0]-legs[2][0])*.36,1.95,legs[2][1]+(tops[2][1]-legs[2][1])*.36],.06,.06,5),0x4f3e2e)
   addPart(wParts,beamGeo(pts[1],[legs[3][0]+(tops[3][0]-legs[3][0])*.36,1.95,legs[3][1]+(tops[3][1]-legs[3][1])*.36],.06,.06,5),0x4f3e2e)
  }
 }
 // Pitched cedar shingle belfry hood & wrought-iron mist-hook finial at 6.8 m!
 const hoodGeo=new T.ConeGeometry(1.48,1.25,4)
 hoodGeo.rotateY(PI/4);hoodGeo.translate(0,6.02,bz)
 addPart(wParts,hoodGeo,0x493d32)
 addCyl(mParts,.03,.04,.65,6,0,6.55,bz,0x2a2d32)
 const finHook=new T.TorusGeometry(.16,.024,6,14,PI*1.35)
 finHook.rotateZ(PI*.8);finHook.translate(.14,7.08,bz)
 addPart(mParts,finHook,0x34383e)

 // Swinging Cast-Bronze Fog-Bell & Coiled Lanyard (animated sub-group at y = 4.68 m)
 const bellPivot=new T.Group()
 bellPivot.position.set(0,4.68,bz)
 const bellParts=[]
 addCastBellParts(bellParts,{cx:0,yRim:-1.05,cz:0,radius:.56,height:.78,bronzeHex:0xb89042,ironHex:0x2b2e33})
 addHorizCyl(bellParts,.065,.065,1.42,8,0,0,0,0x303338,null,0,0,PI/2)
 // Hanging hemp pull-lanyard down toward Barnaby Rook's cleat
 addPart(bellParts,beamGeo([.48,-.12,0],[.52,-3.95,0],.018,.018,6),0x9c845e)
 const bellGeo=mergeParts(bellParts);disposables.push(bellGeo)
 bellPivot.add(new T.Mesh(bellGeo,metalMat))
 ringGroup.add(bellPivot)

 // 4. Mireille Vasseur's Slate Blind-Lot Chalkboard, Brass Steelyard & Unbranded Kegs (east side: x = 2.45, z = -1.25)
 const sbx=2.45,sbz=-1.25
 for(const dx of [-.66,.66])addPart(wParts,beamGeo([sbx+dx,0,sbz],[sbx+dx,2.05,sbz],.055,.050,6),0x5a4632)
 addBox(wParts,1.46,1.08,.09,sbx,.88,sbz,0x4c3a28)
 // Brass steelyard tripod & unbranded oak blind-lot kegs beside Mireille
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

 // 5. Twin Mounted Cast-Brass Fog-Horns & Pumping Copper Bellows (x: 0, z: -2.05, pointing NORTH -Z into the white!)
 const hz=-2.05
 const hornProf=[
  new T.Vector2(.035,0),new T.Vector2(.055,.35),new T.Vector2(.095,.78),
  new T.Vector2(.17,1.16),new T.Vector2(.30,1.42),new T.Vector2(.35,1.48),new T.Vector2(.32,1.48)
 ]
 const hornGeo=new T.LatheGeometry(hornProf,20)
 hornGeo.rotateX(-PI/2) // points straight NORTH (-Z)!
 const brassMat=new T.MeshStandardMaterial({color:0xd8ae4e,roughness:.30,metalness:.78})
 const copperMat=new T.MeshStandardMaterial({color:0xaa5a36,roughness:.42,metalness:.66})
 disposables.push(hornGeo,brassMat,copperMat)

 const bellows=[]
 for(const [i,hx] of [-.66,.66].entries()){
  // Heavy cedar mounting pedestal & iron swivel cradle
  addBox(wParts,.58,.86,.72,hx,0,hz,0x5a4633)
  addCyl(mParts,.06,.08,.36,8,hx,.86,hz,0x2e3136)
  // Twin flared cast-brass horn trumpet aimed north
  const hm=new T.Mesh(hornGeo,brassMat)
  hm.position.set(hx,1.26,hz+.22)
  hm.castShadow=true
  ringGroup.add(hm)
  // Pumping pleated copper-and-leather bellows + wooden pump handle behind each horn
  const blGroup=new T.Group()
  blGroup.position.set(hx,.94,hz+.54)
  const blBox=new T.Mesh(new T.BoxGeometry(.42,.26,.48),copperMat)
  const blHandle=new T.Mesh(beamGeo([0,.16,0],[0,.58,.38],.028,.024,6),timberMat)
  blGroup.add(blBox,blHandle)
  ringGroup.add(blGroup)
  disposables.push(blBox.geometry,blHandle.geometry)
  bellows.push({grp:blGroup,ph:i*PI})
 }
 // Expanding acoustic mist-rings pulsing northward out of the twin horns when sounded!
 const waveGeo=new T.RingGeometry(.34,.48,24)
 const hornWaves=Array.from({length:4},(_,i)=>{
  const wm=new T.MeshBasicMaterial({color:0xeef4f8,transparent:true,opacity:0,side:T.DoubleSide,depthWrite:false})
  const m=new T.Mesh(waveGeo,wm)
  m.position.set(0,1.26,hz-1.3)
  m.visible=false
  ringGroup.add(m)
  disposables.push(wm)
  return {m,mat:wm,ph:i*.25}
 })
 disposables.push(waveGeo)

 // 6. Hooded Copper-Shuttered Fog Lanterns glowing warm amber into the whiteout!
 const lanternSpots=[
  [0,4.92,bz-.68],[0,4.92,bz+.68],[0,2.35,-7.6],[0,2.35,7.6],[7.6,2.35,0]
  // Note: West catwalk intentionally has NO lantern at its outer end, emphasizing the unlit black Customs gig!
 ]
 const fogLanternMats=[]
 for(const [lx,ly,lz] of lanternSpots){
  if(ly<3){
   addPart(wParts,beamGeo([lx,0,lz],[lx,ly+.25,lz],.055,.042,6),0x5a4632)
   addPart(mParts,beamGeo([lx,ly+.20,lz],[lx,ly+.20,lz+(lz<0?.35:-.35)],.02,.02,5),0x2d3036)
  }
  const hood=new T.Mesh(new T.ConeGeometry(.16,.18,8),metalMat)
  hood.position.set(lx,ly+.12,lz)
  const lMat=new T.MeshStandardMaterial({color:0xffd888,emissive:0xffaa38,emissiveIntensity:2.2,roughness:.22})
  const lBulb=new T.Mesh(new T.SphereGeometry(.11,10,8),lMat)
  lBulb.position.set(lx,ly,lz)
  const haloMat=new T.SpriteMaterial({map:glowTex,color:0xffb84a,transparent:true,opacity:.68,blending:T.AdditiveBlending,depthWrite:false})
  const halo=new T.Sprite(haloMat)
  halo.position.set(lx,ly,lz);halo.scale.setScalar(1.15)
  ringGroup.add(hood,lBulb,halo)
  fogLanternMats.push(lMat)
  disposables.push(hood.geometry,lBulb.geometry,lMat,haloMat)
 }

 // Merge static float, catwalks, belfry & props
 const wGeo=mergeParts(wParts),mGeo=mergeParts(mParts)
 disposables.push(wGeo,mGeo)
 const wMesh=new T.Mesh(wGeo,timberMat);wMesh.castShadow=true;wMesh.receiveShadow=true
 const mMesh=new T.Mesh(mGeo,metalMat);mMesh.castShadow=true;mMesh.receiveShadow=true
 ringGroup.add(wMesh,mMesh)

 // 7. THE BLIND HERON'S BONUS CONTRABAND CRATE (north catwalk x: 0, z: -7.4, visible ONLY after twin horns bring Boat 10 in!)
 const heronCrate=new T.Group()
 heronCrate.position.set(0,0,-7.4)
 const hcParts=[]
 addBox(hcParts,.92,.54,.68,0,0,0,0x4d5d48,null,.14)
 addBox(hcParts,.56,.34,.46,.12,.54,-.06,0x6e5e44,null,-.18)
 const hcGeo=mergeParts(hcParts)
 const hcTagMat=new T.MeshStandardMaterial({color:0x7ef0b8,emissive:0x4ce09a,emissiveIntensity:1.5,roughness:.3})
 const hcTag=new T.Mesh(new T.SphereGeometry(.075,8,7),hcTagMat)
 hcTag.position.set(-.22,.62,.18)
 heronCrate.add(new T.Mesh(hcGeo,paintMat),hcTag)
 heronCrate.visible=false
 ringGroup.add(heronCrate)
 disposables.push(hcGeo,hcTag.geometry,hcTagMat)

 // 8. ALL 11 DISTINCT HANDCRAFTED BOATS (10 regular + Boat 10 The Blind Heron!)
 const boats=MIST_BOATS.map((spec,idx)=>{
  const b=buildMistBoat(spec,disposables,timberMat,paintMat,metalMat,glowTex)
  b.grp.visible=false
  ringGroup.add(b.grp)
  ringGroup.add(b.rope)
  return {...b,idx}
 })

 // ═══════════════════════════════════════════════════════════════════════
 // B. CLEAR-AIR FLOATING RELIC (shown ONLY when !cycle.active!)
 // ═══════════════════════════════════════════════════════════════════════
 const relic=buildMistRelic(disposables,timberMat,paintMat,metalMat)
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
    list.push({bi,ci,z:c.z,clip:c.clip,prop:c.prop||null,who,seed,intruder:!!spec.intruder})
   })
  })
  return list
 }

 // Warm amber belfry & ring point lights (automatically dim to 0 when clear air!)
 if(kit.lights){
  kit.lights.push(
   {x:0,y:4.8,z:bz,r:30,color:0xffb854,on:g=>mistHookCycle(g?.w?.time??0,g?.w?.province?.sites?.state).active?1.15:0},
   {x:0,y:2.4,z:-7.4,r:18,color:0x7ef0b8,on:g=>mistHookCycle(g?.w?.time??0,g?.w?.province?.sites?.state).hornCalled?1.1:0}
  )
 }

 // Spatial fog audio & directional open-water cues (heard LONG before the whiteout yields hulls!)
 let lastBellAt=-999,lastOarAt=-999,lastVoiceAt=-999,lastSmellAt=-999,voiceIdx=0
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

  // Toggle Fog Rendezvous vs Clear-Air Floating Relic!
  ringGroup.visible=cycle.active
  relic.grp.visible=!cycle.active

  const throng=g?.towns?.throng
  if(!cycle.active){
   // Clear open water: hide all 23 boat crew & animate the bobbing cedar cork-float + pale rag + copper canister!
   if(crewList)for(const e of crewList)e.who.hide()
   relic.grp.position.set(0,-.42+.065*sin(t*1.65)+.024*cos(t*2.4),0)
   relic.grp.rotation.set(.07*sin(t*1.35),.35+.10*sin(t*.42),.08*cos(t*1.55))
   relic.rag.rotation.y=.22*sin(t*3.1)
   relic.rag.rotation.z=.12*cos(t*2.3)
   relic.canGroup.position.y=.05+.042*sin(t*2.2+1.1)
   relic.canGroup.rotation.x=.14*cos(t*1.9)
   

   // Pre-warning smell cue 15 minutes before fog settles if a sailor is within 650 m!
   if(cycle.smell>.15&&g?.sound?.captions&&wTime-lastSmellAt>42){
    const d=env.d??9999
    if(d<650){
     lastSmellAt=wTime
     g.sound.captions.cue('A cold drift of pine-pitch, wet wool, and burnt lamp-oil hangs over the water.',{x:s.x,y:s.y+1.5,z:s.z},{secs:5.2})
    }
   }
   return
  }

  // ── ACTIVE FOG RENDEZVOUS ANIMATION ──
  // 1. Rocking wet cedar float barrels & swaying waterline pondweed
  for(const b of liveBarrels){
   const w1=sin(t*1.75+b.ph),w2=cos(t*1.25+b.ph*1.3)
   b.grp.position.y=b.by+.040*w1+.015*w2
   b.grp.rotation.set(.09*w1,b.rotY,.030*w2)
   for(let k=0;k<b.weeds.length;k++)b.weeds[k].rotation.z=.18*sin(t*2.0+b.ph+k*.9)
  }

  // 2. Swinging cast-bronze fog-bell (slow steady toll during gather/peak; rapid triple toll when dispersing!)
  const ringAt=sState?.[s.id+'.ring-bell.at']??-999
  const ringAge=wTime-ringAt
  const manualToll=ringAge>=0&&ringAge<10?Math.exp(-ringAge*.26):0
  const dispToll=cycle.phase==='dispersing'?.38:.14
  const bellFreq=cycle.phase==='dispersing'?3.8:1.55
  bellPivot.rotation.z=(dispToll+.42*manualToll)*sin(t*bellFreq)-fp.roll*.65

  // 3. Twin brass fog-horns: pumping copper bellows & expanding acoustic mist rings!
  const hornPulse=cycle.hornCalled&&cycle.hornElapsed<28?1-cycle.hornElapsed/28:0
  const hornAt=sState?.[s.id+'.horn-call.at']??-999
  const hornAge=wTime-hornAt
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
    hw.mat.opacity=(1-u)*.38*hornActive
   }else{
    hw.m.visible=false
   }
  }

  // 4. Warm flickering storm lanterns glowing through the whiteout
  for(let i=0;i<fogLanternMats.length;i++){
   fogLanternMats[i].emissiveIntensity=2.1+.32*sin(t*3.1+i*1.9)
  }

  // 5. Update all 11 boats boat-by-boat out of the whiteout (and back out on dispersal!)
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

   // Animated rowing oars + white foam wake when approaching or departing!
   const rowK=min(1,pose.rowing)
   for(const oar of b.oars){
    if(rowK>.05){
     const stroke=t*3.4+ph
     oar.piv.rotation.y=oar.sx*(.44*sin(stroke))
     oar.piv.rotation.z=oar.sx*(.18+.16*cos(stroke))
    }else{
     // Neatly stowed along gunwales when lashed to the ring!
     oar.piv.rotation.y=oar.sx*1.32
     oar.piv.rotation.z=oar.sx*-.04
    }
   }
   b.wake.visible=rowK>.08
   b.wakeMat.opacity=rowK*.32*(.85+.15*sin(t*4.2+ph))
   if(b.lampMat){
    b.lampMat.emissiveIntensity=b.spec.intruder?(.65+.20*sin(t*2.1)):(1.75+.30*sin(t*2.8+ph))
   }
   if(b.sternLampMat){
    b.sternLampMat.emissiveIntensity=1.85+.25*cos(t*2.6+ph)
   }

   // Live taut hemp painter rope connecting bow mooring ring to the nearest bell-float rim cleat when lashed!
   if(pose.lashed){
    const bowX=pose.x-sin(pose.yaw)*b.spec.len*.45
    const bowZ=pose.z-cos(pose.yaw)*b.spec.len*.45
    // Anchor on the north catwalk tip for Boat 10, west catwalk for Boat 9, or central octagon rim for Boats 0-8!
    let ax,az
    if(b.spec.hornOnly){ax=0;az=-8.0}
    else if(b.spec.intruder){ax=-7.5;az=1.05}
    else{const br=hypot(bowX,bowZ)||1;ax=(bowX/br)*4.65;az=(bowZ/br)*4.65}
    ropeA.set(ax,.12,az)
    ropeB.set(bowX,bobY+.38,bowZ)
    ropeDiff.subVectors(ropeB,ropeA)
    const rLen=ropeDiff.length()
    if(rLen>.15&&rLen<6.5){
     b.rope.visible=true
     b.rope.position.copy(ropeA).addScaledVector(ropeDiff,.5)
     b.rope.scale.set(1,rLen,1)
     b.rope.quaternion.setFromUnitVectors(ropeUp,ropeDiff.normalize())
    }else b.rope.visible=false
   }else{
    b.rope.visible=false
   }
  }

  // Show The Blind Heron's bonus waxed-canvas contraband crate on the north catwalk once Boat 10 arrives!
  heronCrate.visible=!!(cycle.hornCalled&&boatPoses[10]?.visible&&boatPoses[10].lashed)

  // 6. Place all 23 boat crew via g.towns.throng (non-rebased deckMat + transformDirection yaw, thr_xch9yg66sk rules!)
  if(throng){
   if(!crewList)crewList=initBoatCrew(throng)
   const deckMat=(kit.root.parent&&kit.root.parent!==kit.scene?kit.root.parent:kit.root).matrix
   for(const e of crewList){
    const pose=boatPoses[e.bi]
    if(!pose?.visible){e.who.hide();continue}
    const ph=e.bi*1.37+.4
    const bobY=-.46-fp.y*.55+.065*sin(t*1.65+ph)
    const sinY=sin(pose.yaw),cosY=cos(pose.yaw)
    // Local seat/standing point inside the boat hull: (0, bobY + 0.02, e.z) rotated by pose.yaw!
    const lx=pose.x+sinY*e.z
    const lz=pose.z+cosY*e.z
    const ly=bobY+.06
    // Face inward toward the bell-float when lashed, or face bow/aft when rowing!
    const localYaw=pose.lashed?atan2(lx,lz):pose.yaw+(e.ci%2?PI:0)
    crewSpot.set(lx,ly,lz).applyMatrix4(deckMat)
    crewDir.set(-sin(localYaw),0,-cos(localYaw)).transformDirection(deckMat)
    const clip=pose.rowing>.2?'lean':e.clip
    e.who.put(crewSpot.x,crewSpot.y,crewSpot.z,atan2(-crewDir.x,-crewDir.z),clip,wTime+e.seed*.07,e.prop)
   }
  }

  // 7. HEARD BEFORE IT IS SEEN: Bell, Oars, Number-Calling Voices & Pine-Pitch Smell out to 620 m!
  const dist=env.d??9999
  if(g?.sound&&dist<620){
   const at={x:s.x,y:s.y+3.8,z:s.z}
   const bellInt=cycle.phase==='dispersing'?5.5:8.5
   if(wTime-lastBellAt>bellInt){
    lastBellAt=wTime
    g.sound.emit('bell',{at,v:max(.18,1-dist/620)})
    g.sound.captions?.cue(
     cycle.phase==='dispersing'
      ? 'Three quick bronze bell strokes cut through the thinning mist.'
      : 'A slow bronze fog-bell tolls somewhere out in the whiteout.',
     at,{secs:4.4}
    )
   }
   const anyRowing=boatPoses.some(p=>p.visible&&p.rowing>.15)
   if(anyRowing&&wTime-lastOarAt>9.5){
    lastOarAt=wTime
    g.sound.emit('splash',{at:{x:s.x+6,y:s.y,z:s.z},v:max(.14,.7-dist/560)})
    g.sound.emit('creak',{at:{x:s.x-6,y:s.y+.5,z:s.z},v:max(.12,.55-dist/520)})
    g.sound.captions?.cue('Dipped oars and creaking thole-pins sound close out in the white.',at,{secs:4.2})
   }
   if(dist<320&&wTime-lastVoiceAt>12.5){
    lastVoiceAt=wTime
    g.sound.captions?.cue(VOICE_CALLS[voiceIdx%VOICE_CALLS.length],at,{secs:4.8})
    voiceIdx++
   }
   if(wTime-lastSmellAt>48){
    lastSmellAt=wTime
    g.sound.captions?.cue('The thick air smells of cold pine-pitch, wet wool, and burnt lamp-oil.',at,{secs:4.8})
   }
  }
 }

 onKitClose(kit,()=>{
  if(crewList){for(const e of crewList)e.who.leave();crewList=null}
  host.removeFromParent()
  for(const d of disposables)d.dispose()
 })
}

// Fog-only distant belfry silhouette (automatically hidden in clear air by src/sites.js!)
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
