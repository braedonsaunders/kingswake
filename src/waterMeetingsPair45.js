import * as T from 'three'
import {beast,makeBeast} from './beasts.js'

const {sin,cos,atan2,hypot,abs,max,min,sqrt,floor,PI}=Math
const clamp=(v,a=0,b=1)=>max(a,min(b,v))

function hash2(a,b){
 let n=Math.imul(a|0,374761393)+Math.imul(b|0,668265263)
 n=(n^(n>>>13))*1274126177
 return ((n^(n>>>16))>>>0)/4294967296
}

// ---------------------------------------------------------------------------
// Shared procedural PBR textures & materials for Pairs 4 & 5 (zero custom shaders)
// ---------------------------------------------------------------------------
let p45Mats=null
function getP45Mats(){
 if(p45Mats)return p45Mats

 // 1. Warm honey-gold oiled paper with fine cedar ribs for floating night lanterns.
 const lc=document.createElement('canvas');lc.width=128;lc.height=128
 const lctx=lc.getContext('2d')
 lctx.fillStyle='#f6d99a';lctx.fillRect(0,0,128,128)
 for(let y=0;y<128;y+=2){
  const v=floor(228+hash2(y,19)*24)
  lctx.fillStyle=`rgba(${v},${floor(v*.86)},${floor(v*.55)},0.35)`
  lctx.fillRect(0,y,128,2)
 }
 lctx.fillStyle='rgba(120,76,34,0.45)'
 for(let y=22;y<128;y+=28)lctx.fillRect(0,y,128,3)
 const paperTex=new T.CanvasTexture(lc)
 paperTex.colorSpace=T.SRGBColorSpace;paperTex.needsUpdate=true

 // 2. Soft golden radial reflection halo for night lanterns on dark water.
 const gc=document.createElement('canvas');gc.width=128;gc.height=128
 const gctx=gc.getContext('2d')
 const gg=gctx.createRadialGradient(64,64,4,64,64,60)
 gg.addColorStop(0,'rgba(255,222,138,0.88)')
 gg.addColorStop(.35,'rgba(255,176,74,0.46)')
 gg.addColorStop(.72,'rgba(235,126,38,0.14)')
 gg.addColorStop(1,'rgba(220,100,20,0)')
 gctx.fillStyle=gg;gctx.fillRect(0,0,128,128)
 const haloTex=new T.CanvasTexture(gc)
 haloTex.colorSpace=T.SRGBColorSpace;haloTex.needsUpdate=true

 // 3. Crisp red-and-white woven gingham tablecloth for the balanced tea raft.
 const tc=document.createElement('canvas');tc.width=128;tc.height=128
 const tctx=tc.getContext('2d')
 tctx.fillStyle='#f6f0e4';tctx.fillRect(0,0,128,128)
 const sq=16
 for(let y=0;y<128;y+=sq){
  for(let x=0;x<128;x+=sq){
   const a=((x/sq)&1),b=((y/sq)&1)
   tctx.fillStyle=a&&b?'#9e2524':(a||b?'#d67e72':'#f6f0e4')
   tctx.fillRect(x,y,sq,sq)
  }
 }
 const ginghamTex=new T.CanvasTexture(tc)
 ginghamTex.colorSpace=T.SRGBColorSpace;ginghamTex.wrapS=ginghamTex.wrapT=T.RepeatWrapping;ginghamTex.repeat.set(3,2);ginghamTex.needsUpdate=true

 // 4. Weathered cedar log grain for raft & lantern floats.
 const wc=document.createElement('canvas');wc.width=128;wc.height=128
 const wctx=wc.getContext('2d')
 wctx.fillStyle='#6c533c';wctx.fillRect(0,0,128,128)
 for(let y=0;y<128;y+=2){
  const v=floor(82+hash2(y,31)*46)
  wctx.fillStyle=`rgba(${v},${floor(v*.78)},${floor(v*.58)},0.55)`
  wctx.fillRect(0,y,128,2)
 }
 const cedarTex=new T.CanvasTexture(wc)
 cedarTex.colorSpace=T.SRGBColorSpace;cedarTex.wrapS=cedarTex.wrapT=T.RepeatWrapping;cedarTex.repeat.set(2,2);cedarTex.needsUpdate=true

 // 5. Papery Ontario white-birch bark with horizontal dark lenticels for the beaver's towed sapling!
 const bc=document.createElement('canvas');bc.width=128;bc.height=128
 const bctx=bc.getContext('2d')
 bctx.fillStyle='#e5dfd2';bctx.fillRect(0,0,128,128)
 for(let i=0;i<68;i++){
  const x=hash2(i,7)*112,y=hash2(i,13)*126
  const w=8+hash2(i,23)*24,h=1.5+hash2(i,29)*2.5
  bctx.fillStyle=hash2(i,37)>.4?'rgba(48,40,34,0.78)':'rgba(128,112,96,0.45)'
  bctx.fillRect(x,y,w,h)
 }
 const birchTex=new T.CanvasTexture(bc)
 birchTex.colorSpace=T.SRGBColorSpace;birchTex.wrapS=birchTex.wrapT=T.RepeatWrapping;birchTex.repeat.set(1,3);birchTex.needsUpdate=true

 // 5b. Botanical Ontario paper-birch leaf sprig (alpha-cutout serrated ovate leaves on a fine twig).
 const blc=document.createElement('canvas');blc.width=128;blc.height=128
 const blctx=blc.getContext('2d')
 blctx.clearRect(0,0,128,128)
 blctx.strokeStyle='#3d2e20';blctx.lineWidth=3;blctx.lineCap='round'
 blctx.beginPath();blctx.moveTo(64,122);blctx.quadraticCurveTo(62,74,64,22);blctx.stroke()
 const drawBirchLeaf=(cx,cy,ang,rx,ry,shade)=>{
  blctx.save();blctx.translate(cx,cy);blctx.rotate(ang)
  blctx.fillStyle=shade
  blctx.beginPath()
  blctx.moveTo(0,ry)
  blctx.bezierCurveTo(rx*.95,ry*.55,rx,0,rx*.55,-ry*.55)
  blctx.quadraticCurveTo(rx*.22,-ry*.88,0,-ry)
  blctx.quadraticCurveTo(-rx*.22,-ry*.88,-rx*.55,-ry*.55)
  blctx.bezierCurveTo(-rx,0,-rx*.95,ry*.55,0,ry)
  blctx.closePath();blctx.fill()
  blctx.strokeStyle='rgba(175,212,102,0.55)';blctx.lineWidth=1.4
  blctx.beginPath();blctx.moveTo(0,ry*.85);blctx.lineTo(0,-ry*.8);blctx.stroke()
  blctx.restore()
 }
 drawBirchLeaf(38,88,-.75,18,24,'#4d8034')
 drawBirchLeaf(90,84,.72,18,24,'#5a8f3b')
 drawBirchLeaf(34,52,-.58,19,25,'#649a40')
 drawBirchLeaf(92,48,.58,19,25,'#538736')
 drawBirchLeaf(64,26,.04,17,24,'#72a849')
 const birchLeafTex=new T.CanvasTexture(blc)
 birchLeafTex.colorSpace=T.SRGBColorSpace;birchLeafTex.needsUpdate=true

 // 6. Crisp Hargrave red-and-cream linen stripe for the floating box-kite!
 const kc=document.createElement('canvas');kc.width=128;kc.height=128
 const kctx=kc.getContext('2d')
 kctx.fillStyle='#f4ebd4';kctx.fillRect(0,0,128,128)
 kctx.fillStyle='#b82924'
 kctx.fillRect(0,0,128,26)
 kctx.fillRect(0,102,128,26)
 kctx.fillStyle='#c9973e'
 kctx.fillRect(0,26,128,5)
 kctx.fillRect(0,97,128,5)
 const kiteTex=new T.CanvasTexture(kc)
 kiteTex.colorSpace=T.SRGBColorSpace;kiteTex.needsUpdate=true

 // 7. Soft steam / water-spray puff sprite (zero hard edges).
 const sc=document.createElement('canvas');sc.width=64;sc.height=64
 const sctx=sc.getContext('2d')
 const sg=sctx.createRadialGradient(32,32,2,32,32,30)
 sg.addColorStop(0,'rgba(248,252,255,0.85)')
 sg.addColorStop(.5,'rgba(228,240,248,0.38)')
 sg.addColorStop(1,'rgba(218,234,246,0)')
 sctx.fillStyle=sg;sctx.fillRect(0,0,64,64)
 const puffTex=new T.CanvasTexture(sc)
 puffTex.colorSpace=T.SRGBColorSpace;puffTex.needsUpdate=true

 p45Mats={
  cedar:new T.MeshStandardMaterial({name:'Meeting · cedar float',map:cedarTex,roughness:.84,metalness:0}),
  darkWood:new T.MeshStandardMaterial({name:'Meeting · dark cedar',color:0x433122,roughness:.80,metalness:0}),
  varnishWood:new T.MeshStandardMaterial({name:'Meeting · spruce spar',color:0x8c5a2b,roughness:.42,metalness:.04}),
  rope:new T.MeshStandardMaterial({name:'Meeting · hemp rope',color:0xcbb892,roughness:.92,metalness:0}),
  iron:new T.MeshStandardMaterial({name:'Meeting · dark iron',color:0x2a2e33,roughness:.52,metalness:.72}),
  brass:new T.MeshStandardMaterial({name:'Meeting · polished brass',color:0xd8aa4c,roughness:.24,metalness:.88}),
  gingham:new T.MeshStandardMaterial({name:'Meeting · gingham cloth',map:ginghamTex,roughness:.86,metalness:0,side:T.DoubleSide}),
  china:new T.MeshPhysicalMaterial({name:'Meeting · glazed china',color:0xf8f4ea,roughness:.18,metalness:.02,clearcoat:.75,clearcoatRoughness:.14}),
  tea:new T.MeshPhysicalMaterial({name:'Meeting · warm tea',color:0x7d3a12,roughness:.12,metalness:0,clearcoat:.85}),
  biscuit:new T.MeshStandardMaterial({name:'Meeting · biscuit',color:0xc79450,roughness:.82,metalness:0}),
  portFloat:new T.MeshStandardMaterial({name:'Meeting · port float',color:0xb52b26,roughness:.55,metalness:0}),
  stbdFloat:new T.MeshStandardMaterial({name:'Meeting · stbd float',color:0x255a8a,roughness:.55,metalness:0}),
  birchBark:new T.MeshStandardMaterial({name:'Meeting · birch bark',map:birchTex,roughness:.76,metalness:0}),
  birchLeafA:new T.MeshStandardMaterial({name:'Meeting · birch leaf',map:birchLeafTex,color:0xeef6e4,alphaTest:.42,roughness:.68,metalness:0,side:T.DoubleSide}),
  birchLeafB:new T.MeshStandardMaterial({name:'Meeting · birch leaf bright',map:birchLeafTex,color:0xf8ffea,alphaTest:.42,roughness:.64,metalness:0,side:T.DoubleSide}),
  peeledCedar:new T.MeshStandardMaterial({name:'Meeting · peeled cedar stick',color:0xc9945a,roughness:.68,metalness:0}),
  kiteCell:new T.MeshStandardMaterial({name:'Meeting · kite linen',map:kiteTex,roughness:.74,metalness:0,side:T.DoubleSide}),
  kiteRed:new T.MeshStandardMaterial({name:'Meeting · kite ribbon red',color:0xb82924,roughness:.72,metalness:0,side:T.DoubleSide}),
  kiteCream:new T.MeshStandardMaterial({name:'Meeting · kite ribbon cream',color:0xf2e7ce,roughness:.76,metalness:0,side:T.DoubleSide}),
  cork:new T.MeshStandardMaterial({name:'Meeting · cork float',color:0xb48a5a,roughness:.88,metalness:0}),
  paperTex,haloTex,puffTex
 }
 return p45Mats
}

// ---------------------------------------------------------------------------
// 1. Night Paper Lantern Drift (14 cedar-and-oiled-paper water lanterns + 1 unlit lead!)
// ---------------------------------------------------------------------------
export function buildLanternsVisual(seed){
 const mats=getP45Mats()
 const root=new T.Group();root.name='WaterMeeting · paper lanterns'

 const baseGeo=new T.BoxGeometry(.52,.07,.52)
 const postGeo=new T.BoxGeometry(.032,.44,.032)
 const rimGeo=new T.BoxGeometry(.44,.03,.44)
 const shadeGeo=new T.CylinderGeometry(.19,.16,.40,4,1,true)
 shadeGeo.rotateY(PI/4)
 const wickGeo=new T.CylinderGeometry(.012,.015,.06,6)
 const matchGeo=new T.BoxGeometry(.085,.026,.055)
 const haloGeo=new T.PlaneGeometry(1.42,1.42)
 haloGeo.rotateX(-PI/2)

 const litPaperMat=new T.MeshStandardMaterial({
  name:'Meeting · lit lantern paper',map:mats.paperTex,color:0xffe4a8,
  emissive:new T.Color(0xff9b2f),emissiveIntensity:1.75,
  roughness:.58,metalness:0,transparent:true,opacity:.94,side:T.DoubleSide
 })
 const leadPaperMat=new T.MeshStandardMaterial({
  name:'Meeting · lead lantern paper',map:mats.paperTex,color:0xd8ccb2,
  emissive:new T.Color(0xff9b2f),emissiveIntensity:0,
  roughness:.74,metalness:0,transparent:true,opacity:.92,side:T.DoubleSide
 })
 const haloMat=new T.MeshBasicMaterial({
  name:'Meeting · lantern water glow',map:mats.haloTex,
  transparent:true,opacity:.68,depthWrite:false,blending:T.AdditiveBlending
 })
 const leadHaloMat=new T.MeshBasicMaterial({
  name:'Meeting · lead lantern glow',map:mats.haloTex,
  transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending
 })

 // Graceful drifting river of 14 lanterns (~15 m long, ~9 m wide); #0 sits at the lead edge UNLIT!
 const lanterns=[]
 const count=14
 for(let i=0;i<count;i++){
  const isLead=i===0
  const grp=new T.Group()
  const base=new T.Mesh(baseGeo,mats.cedar)
  base.position.y=.02
  grp.add(base)
  for(const sx of [-.18,.18])for(const sz of [-.18,.18]){
   const post=new T.Mesh(postGeo,mats.darkWood)
   post.position.set(sx,.25,sz)
   grp.add(post)
  }
  const topRim=new T.Mesh(rimGeo,mats.darkWood)
  topRim.position.y=.47
  grp.add(topRim)

  const shade=new T.Mesh(shadeGeo,isLead?leadPaperMat:litPaperMat)
  shade.position.y=.26
  grp.add(shade)

  const flame=new T.Sprite(new T.SpriteMaterial({map:mats.haloTex,color:0xffd46a,transparent:true,opacity:.95,depthWrite:false,blending:T.AdditiveBlending}))
  flame.material.userData={own:true}
  flame.position.y=.26
  flame.visible=!isLead
  grp.add(flame)

  const halo=new T.Mesh(haloGeo,isLead?leadHaloMat:haloMat)
  halo.position.y=.06
  halo.renderOrder=3
  grp.add(halo)

  let matchbox=null
  if(isLead){
   const wick=new T.Mesh(wickGeo,mats.iron)
   wick.position.y=.09
   grp.add(wick)
   matchbox=new T.Mesh(matchGeo,mats.portFloat)
   matchbox.position.set(.16,.07,.15)
   matchbox.rotation.y=.35
   grp.add(matchbox)
  }

  root.add(grp)

  // Organic crescent-river layout behind lead lantern #0 (at local 0,0).
  const tU=i/(count-1)
  const ox=isLead?0:(sin(i*1.9+seed*.7)*(1.6+tU*4.4))
  const oz=isLead?0:(1.8+tU*12.6+(hash2(seed+i,11)-.5)*1.8)
  lanterns.push({
   grp,flame,halo,matchbox,isLead,
   ox,oz,
   phase:hash2(seed+i,23)*PI*2,
   spin:(hash2(seed+i,31)-.5)*.35,
   scale:isLead?1.18:(.90+hash2(seed+i,41)*.26)
  })
 }

 // Two warm PointLights (lead + flotilla heart) casting genuine amber light across dark waves!
 const leadLight=new T.PointLight(0xffaa44,0,26,1.6)
 leadLight.position.set(0,.65,0)
 root.add(leadLight)
 const heartLight=new T.PointLight(0xff9c38,2.6,34,1.5)
 heartLight.position.set(0,.85,5.5)
 root.add(heartLight)

 return {
  root,lanterns,litPaperMat,leadPaperMat,haloMat,leadHaloMat,leadLight,heartLight,
  geos:[baseGeo,postGeo,rimGeo,shadeGeo,wickGeo,matchGeo,haloGeo],
  dispose(){
   litPaperMat.dispose();leadPaperMat.dispose();haloMat.dispose();leadHaloMat.dispose()
   for(const l of lanterns)l.flame.material.dispose()
   for(const g of this.geos)g.dispose()
   root.removeFromParent()
  }
 }
}

export function updateLanternsVisual(e,at,t,dt,d,wave,sampleWave,g){
 const {vis,m}=e
 const {root,lanterns,litPaperMat,leadPaperMat,haloMat,leadHaloMat,leadLight,heartLight}=vis
 const fade=at.fade??1
 const lit=at.lit||0
 const flare=at.flare||0
 const dx=sin(at.yaw),dz=-cos(at.yaw)
 const rx=cos(at.yaw),rz=sin(at.yaw)

 root.position.set(at.x,0,at.z)
 root.visible=fade>.02

 // Gentle candle breathing & celebratory warm brightening once the lead lantern is lit!
 const warmBoost=1+lit*.48
 litPaperMat.emissiveIntensity=(1.75+lit*.65+.14*sin(t*3.6))*fade
 leadPaperMat.emissiveIntensity=(lit*2.35+flare*1.65)*fade
 leadPaperMat.color.setHex(lit>.2?0xffe8b0:0xd8ccb2)
 haloMat.opacity=.66*fade*warmBoost
 leadHaloMat.opacity=clamp(lit*.78+flare*.65,0,1)*fade

 leadLight.intensity=(lit*4.2+flare*6.0)*fade
 heartLight.intensity=(2.8+lit*1.6+.28*sin(t*2.9))*fade

 const hLead=sampleWave(wave,at.x,at.z)
 leadLight.position.set(0,hLead+.65,0)
 heartLight.position.set(rx*.5-dx*5.2,sampleWave(wave,at.x-dx*5.2,at.z-dz*5.2)+.9,rz*.5-dz*5.2)

 for(let i=0;i<lanterns.length;i++){
  const l=lanterns[i]
  // Slight gentle alignment into a neat glowing stream after lighting!
  const xOff=l.ox*(1-lit*.18)+sin(t*.35+l.phase)*.35
  const zOff=l.oz+cos(t*.28+l.phase)*.25
  const lx=rx*xOff-dx*zOff
  const lz=rz*xOff-dz*zOff
  const wx=at.x+lx,wz=at.z+lz
  const hw=sampleWave(wave,wx,wz)
  const hF=sampleWave(wave,wx,wz-.35)
  const hB=sampleWave(wave,wx,wz+.35)
  const hR=sampleWave(wave,wx+.35,wz)
  const hL=sampleWave(wave,wx-.35,wz)
  const pitch=clamp(atan2(hF-hB,.7)*1.05,-.32,.32)
  const roll=clamp(atan2(hL-hR,.7)*1.05,-.32,.32)

  l.grp.position.set(lx,hw-.01,lz)
  l.grp.rotation.set(pitch,l.phase+t*l.spin,roll,'YXZ')
  l.grp.scale.setScalar(l.scale)

  const flk=.90+.16*sin(t*7.2+l.phase)+.08*cos(t*13.1+l.phase)
  const distBoost=1+clamp((d-16)/55,0,1)*1.45
  if(l.isLead){
   l.flame.visible=lit>.08||flare>.05
   l.flame.scale.setScalar((.45+lit*.55+flare*.85)*flk*distBoost)
  }else{
   l.flame.scale.setScalar(.72*flk*warmBoost*distBoost)
  }
  l.halo.position.y=.05
 }

 if(t>e.rippleAt&&d<160){
  e.rippleAt=t+1.3
  g.ripple?.(at.x,at.z,.52)
 }
}

// ---------------------------------------------------------------------------
// 2. Balanced Tea Raft for Two Boats (port & starboard painter lines, checkered table, pouring teapot!)
// ---------------------------------------------------------------------------
export function buildTeaRaftVisual(seed){
 const mats=getP45Mats()
 const root=new T.Group();root.name='WaterMeeting · balanced tea raft'
 const hull=new T.Group()
 root.add(hull)

 // Cedar-log raft platform (3.4 m wide x 2.5 m long) with chamfered plank deck.
 const logGeo=new T.CylinderGeometry(.17,.17,2.65,10)
 logGeo.rotateX(PI/2)
 for(let i=-4;i<=4;i++){
  const lg=new T.Mesh(logGeo,mats.cedar)
  lg.position.set(i*.36,-.02,0)
  lg.castShadow=true;lg.receiveShadow=true
  hull.add(lg)
 }
 const deckGeo=new T.BoxGeometry(3.22,.07,2.34)
 const deck=new T.Mesh(deckGeo,mats.cedar)
 deck.position.set(0,.16,0)
 deck.castShadow=true;deck.receiveShadow=true
 hull.add(deck)

 // Low cedar deck cleats + port/starboard iron mooring rings.
 const ringGeo=new T.TorusGeometry(.11,.022,8,16)
 for(const s of [-1,1]){
  const rg=new T.Mesh(ringGeo,mats.iron)
  rg.position.set(s*1.58,.24,0)
  rg.rotation.y=PI/2
  hull.add(rg)
 }

 // Parlour tea table draped in red-and-white checkered gingham cloth!
 const tableGrp=new T.Group()
 tableGrp.position.set(0,.20,0)
 hull.add(tableGrp)

 const legGeo=new T.CylinderGeometry(.032,.028,.74,8)
 for(const sx of [-.62,.62])for(const sz of [-.42,.42]){
  const leg=new T.Mesh(legGeo,mats.darkWood)
  leg.position.set(sx,.37,sz)
  leg.castShadow=true
  tableGrp.add(leg)
 }
 const topGeo=new T.BoxGeometry(1.44,.05,1.04)
 const top=new T.Mesh(topGeo,mats.darkWood)
 top.position.y=.75
 top.castShadow=true;top.receiveShadow=true
 tableGrp.add(top)

 // Draped gingham tablecloth overhanging all 4 sides cleanly.
 const clothTop=new T.Mesh(new T.BoxGeometry(1.48,.025,1.08),mats.gingham)
 clothTop.position.y=.785
 clothTop.castShadow=true;clothTop.receiveShadow=true
 tableGrp.add(clothTop)
 const skirtFB=new T.PlaneGeometry(1.48,.34)
 const skirtLR=new T.PlaneGeometry(1.08,.34)
 for(const s of [-1,1]){
  const fb=new T.Mesh(skirtFB,mats.gingham)
  fb.position.set(0,.615,s*.54)
  tableGrp.add(fb)
  const lr=new T.Mesh(skirtLR,mats.gingham)
  lr.position.set(s*.74,.615,0)
  lr.rotation.y=PI/2
  tableGrp.add(lr)
 }

 // Glazed china teapot (slides gently when tilted, lifts & pours cleanly when balanced!).
 const potGrp=new T.Group()
 potGrp.position.set(0,.80,0)
 tableGrp.add(potGrp)

 const potBody=new T.Mesh(new T.SphereGeometry(.145,18,14),mats.china)
 potBody.scale.set(1.0,.86,1.0)
 potBody.position.y=.125
 potBody.castShadow=true
 potGrp.add(potBody)
 const potBand=new T.Mesh(new T.TorusGeometry(.142,.009,8,22),mats.brass)
 potBand.rotation.x=PI/2;potBand.position.y=.145
 potGrp.add(potBand)
 const potLid=new T.Mesh(new T.SphereGeometry(.088,14,10,0,PI*2,0,PI*.55),mats.china)
 potLid.position.y=.225
 potGrp.add(potLid)
 const potKnob=new T.Mesh(new T.SphereGeometry(.024,10,8),mats.brass)
 potKnob.position.y=.295
 potGrp.add(potKnob)
 const spout=new T.Mesh(new T.CylinderGeometry(.016,.032,.17,10),mats.china)
 spout.position.set(.15,.16,0);spout.rotation.z=-.72
 potGrp.add(spout)
 const handle=new T.Mesh(new T.TorusGeometry(.08,.015,8,16,PI*1.3),mats.china)
 handle.position.set(-.135,.14,0);handle.rotation.z=PI*.65
 potGrp.add(handle)

 // Glistening amber tea stream visible during the pour!
 const stream=new T.Mesh(new T.CylinderGeometry(.009,.014,.28,8),mats.tea)
 stream.position.set(.23,.06,0)
 stream.visible=false
 potGrp.add(stream)

 // Two porcelain teacups on saucers (port & starboard), biscuit plate, and brass table bell!
 const cups=[],steams=[]
 const saucerGeo=new T.CylinderGeometry(.10,.072,.018,16)
 const cupGeo=new T.CylinderGeometry(.064,.048,.075,14)
 const teaDiscGeo=new T.CylinderGeometry(.056,.056,.008,14)
 for(const s of [-1,1]){
  const cg=new T.Group()
  cg.position.set(s*.44,.80,.06*s)
  const sc=new T.Mesh(saucerGeo,mats.china);sc.position.y=.009;cg.add(sc)
  const cp=new T.Mesh(cupGeo,mats.china);cp.position.y=.052;cp.castShadow=true;cg.add(cp)
  const td=new T.Mesh(teaDiscGeo,mats.tea);td.position.y=.078;td.visible=false;cg.add(td)
  tableGrp.add(cg)
  cups.push({grp:cg,tea:td,side:s})
  for(let k=0;k<3;k++){
   const sp=new T.Sprite(new T.SpriteMaterial({map:mats.puffTex,transparent:true,opacity:0,depthWrite:false}))
   sp.material.userData={own:true}
   sp.position.set(s*.44,.95,.06*s)
   sp.scale.setScalar(.16)
   tableGrp.add(sp)
   steams.push({sp,side:s,phase:k/3+hash2(seed+k,s>0?5:9)})
  }
 }

 // Plate of golden biscuits + polished brass service bell.
 const plate=new T.Mesh(new T.CylinderGeometry(.13,.10,.016,16),mats.china)
 plate.position.set(0,.808,-.28)
 tableGrp.add(plate)
 const biscGeo=new T.CylinderGeometry(.038,.040,.022,12)
 for(const [bx,bz,by] of [[-.04,-.28,.828],[.04,-.26,.828],[0,-.31,.828],[0,-.28,.850]]){
  const bs=new T.Mesh(biscGeo,mats.biscuit);bs.position.set(bx,by,bz);tableGrp.add(bs)
 }
 const bell=new T.Mesh(new T.ConeGeometry(.055,.075,14),mats.brass)
 bell.position.set(-.34,.84,-.26);bell.castShadow=true
 tableGrp.add(bell)

 // Port (red) & Starboard (blue) trailing painter lines + marker floats bobbing 3.2 m off each side!
 const floats=[]
 const floatGeo=new T.CylinderGeometry(.13,.13,.32,12)
 const lineGeo=new T.CylinderGeometry(.016,.016,1,6)
 lineGeo.rotateX(PI/2)
 for(const s of [-1,1]){
  const fg=new T.Group()
  const bob=new T.Mesh(floatGeo,s<0?mats.portFloat:mats.stbdFloat)
  bob.rotation.z=PI/2;bob.castShadow=true
  fg.add(bob)
  const cap=new T.Mesh(new T.TorusGeometry(.13,.022,8,14),mats.rope)
  cap.rotation.y=PI/2;fg.add(cap)
  root.add(fg)
  const ln=new T.Mesh(lineGeo,mats.rope)
  root.add(ln)
  floats.push({side:s,grp:fg,line:ln})
 }

 return {
  root,hull,potGrp,stream,cups,steams,bell,floats,
  dispose(){
   for(const st of steams)st.sp.material.dispose()
   root.traverse(o=>{if(o.isMesh)o.geometry?.dispose?.()})
   root.removeFromParent()
  }
 }
}

export function updateTeaRaftVisual(e,at,t,dt,d,wave,sampleWave,g){
 const {vis,m}=e
 const {root,hull,potGrp,stream,cups,steams,bell,floats}=vis

 const dx=sin(at.yaw),dz=-cos(at.yaw)
 const rx=cos(at.yaw),rz=sin(at.yaw)
 const hF=sampleWave(wave,at.x+dx*1.1,at.z+dz*1.1)
 const hB=sampleWave(wave,at.x-dx*1.1,at.z-dz*1.1)
 const hR=sampleWave(wave,at.x+rx*1.5,at.z+rz*1.5)
 const hL=sampleWave(wave,at.x-rx*1.5,at.z-rz*1.5)
 const hAvg=(hF+hB+hR+hL)*.25

 const wavePitch=clamp(atan2(hF-hB,2.2)*.82,-.24,.24)
 const waveRoll=clamp(atan2(hL-hR,3.0)*.82,-.24,.24)

 // Dramatic physical raft lean toward the holding boat, snapping dead level when both sides hold!
 const tiltAmt=at.tilt||0
 const levelAmt=at.level||0
 const roll=(waveRoll*(1-levelAmt*.65))-tiltAmt*.24
 const pitch=wavePitch*(1-levelAmt*.65)

 root.position.set(at.x,hAvg,at.z)
 hull.rotation.set(pitch,-at.yaw,roll,'YXZ')

 // Teapot slides visibly down the checkered cloth when tilted, then lifts & pours cleanly when level!
 const pour=at.pour||0
 const slideX=tiltAmt*.36*(1-pour)
 const pourArc=sin(pour*PI)
 const pourSide=m.state==='poured'?(sin((at.since||0)*2.4)>=0?1:-1):(m.holdSide||1)
 potGrp.position.set(slideX+pourArc*.12*pourSide,.80+pourArc*.20,0)
 potGrp.rotation.set(0,pourSide<0?PI:0,-pourArc*.76-tiltAmt*.14)
 stream.visible=pourArc>.45
 if(stream.visible){
  stream.scale.set(1,.7+.5*pourArc,1)
 }

 // Fill teacups & curl warm steam wisps upward after pouring!
 const filled=m.state==='poured'||(m.state==='solo'&&pour>.1)
 for(const c of cups){
  c.tea.visible=filled&&(m.state==='poured'||c.side===(m.holdSide||1))
  c.grp.position.x=c.side*.44+tiltAmt*.07
 }
 for(const st of steams){
  const show=filled&&(m.state==='poured'||st.side===(m.holdSide||1))
  if(!show){st.sp.material.opacity=0;continue}
  const u=(t*.42+st.phase)%1
  st.sp.position.set(st.side*.44+sin(t*2.1+st.phase*6)*.04,.92+u*.46,.06*st.side)
  st.sp.scale.setScalar(.12+u*.18)
  st.sp.material.opacity=sin(u*PI)*.42
 }

 // Brass bell shivers briefly when the two-boat pour succeeds!
 bell.rotation.z=(m.state==='poured'&&(at.since||0)<2.2)?sin((at.since||0)*26)*.18*(1-(at.since||0)/2.2):0

 // Trailing port & starboard marker floats ride live waves 3.3 m off each flank.
 for(const fl of floats){
  const dist=3.35
  const sway=.28*sin(t*.9+fl.side*1.4)
  const lx=rx*(fl.side*dist)+dx*sway
  const lz=rz*(fl.side*dist)+dz*sway
  const hf=sampleWave(wave,at.x+lx,at.z+lz)-hAvg
  fl.grp.position.set(lx,hf+.02,lz)
  fl.grp.rotation.set(0,-at.yaw,sin(t*2.1+fl.side)*.18)
  // Stretch hemp painter line cleanly from raft ring to floating bob!
  const ax=rx*(fl.side*1.58),az=rz*(fl.side*1.58),ay=.24-fl.side*sin(roll)*1.58
  const mx=(ax+lx)*.5,my=(ay+hf+.02)*.5,mz=(az+lz)*.5
  const len=hypot(lx-ax,hf+.02-ay,lz-az)
  fl.line.position.set(mx,my,mz)
  fl.line.scale.set(1,1,max(.1,len))
  fl.line.lookAt(at.x+lx,hAvg+hf+.02,at.z+lz)
 }

 if(t>e.rippleAt&&d<170){
  e.rippleAt=t+1.15
  g.ripple?.(at.x,at.z,.72)
 }
}

// ---------------------------------------------------------------------------
// 3. Determined Beaver Towing a Whole Leafy White-Birch Sapling!
// ---------------------------------------------------------------------------
let wetBeaverMat=null
function getWetBeaverMaterial(){
 if(wetBeaverMat)return wetBeaverMat
 const p=beast('beaver')
 const m=new T.MeshPhysicalMaterial({
  name:'WaterMeeting · wet beaver',
  map:p.material.map,normalMap:p.material.normalMap,
  normalScale:new T.Vector2(.8,-.8),
  color:new T.Color(.42,.34,.28),
  roughness:.58,metalness:0,envMapIntensity:.52,
  sheen:.40,sheenRoughness:.30,sheenColor:new T.Color(0x8a9aa4),
  clearcoat:.22,clearcoatRoughness:.34
 })
 m.defines={...p.material.defines}
 wetBeaverMat=m
 return m
}

export function buildBeaverVisual(seed,buildWakeRibbon){
 const mats=getP45Mats()
 const root=new T.Group();root.name='WaterMeeting · beaver & birch'

 // Real packed 3D Kingswake beaver scaled to a stout lake bull (~1.2 m long).
 const scale=1.65
 const b=makeBeast('beaver',{scale,seed})
 b.mesh.material=getWetBeaverMaterial()
 root.add(b.group)

 // Towed 4.6 m white-birch sapling angled up out of the water beside the beaver's jaws
 // so from 95 m it looks like a leafy birch tree sailing briskly across the lake!
 const birchGrp=new T.Group()
 birchGrp.position.set(.26,.10,-.38)
 birchGrp.rotation.set(-.34,.22,-.18,'YXZ')
 root.add(birchGrp)

 const trunkGeo=new T.CylinderGeometry(.030,.058,4.6,10)
 trunkGeo.rotateX(PI/2)
 trunkGeo.translate(0,0,2.2)
 const trunk=new T.Mesh(trunkGeo,mats.birchBark)
 trunk.castShadow=true
 birchGrp.add(trunk)

 // Forked birch branches & dense leafy clusters rising 1.4..2.3 m above the water!
 const branchDefs=[
  [0,0,1.6,.42,.55,1.25],[0,0,2.3,-.36,.72,1.55],[0,0,2.9,.55,.68,1.65],
  [0,0,3.5,-.48,.58,1.45],[0,0,4.1,.15,.46,1.25],[0,0,2.6,.05,.95,1.40]
 ]
 const twigGeo=new T.CylinderGeometry(.012,.022,1,7)
 const leafGeo=new T.PlaneGeometry(.62,.62)
 for(let bi=0;bi<branchDefs.length;bi++){
  const [bx,by,bz,yaw,pitch,len]=branchDefs[bi]
  const br=new T.Group()
  br.position.set(bx,by,bz)
  br.rotation.set(-pitch,yaw,0,'YXZ')
  const tw=new T.Mesh(twigGeo,mats.birchBark)
  tw.scale.set(1,len,1);tw.position.y=len*.5
  tw.castShadow=true
  br.add(tw)
  for(let k=0;k<7;k++){
   const u=.35+(k/6)*.70
   const lf=new T.Mesh(leafGeo,(bi+k)&1?mats.birchLeafA:mats.birchLeafB)
   lf.position.set((hash2(seed+bi*11+k,3)-.5)*.38,len*u,(hash2(seed+bi*11+k,7)-.5)*.38)
   lf.rotation.set((hash2(bi+k,13)-.5)*1.4,hash2(bi+k,19)*PI*2,(hash2(bi+k,29)-.5)*1.2)
   lf.castShadow=true
   br.add(lf)
  }
  birchGrp.add(br)
 }

 // Extra tossed peeled honey-cedar stick (hidden until player tosses it!).
 const giftStick=new T.Mesh(new T.CylinderGeometry(.044,.052,1.18,8),mats.peeledCedar)
 giftStick.rotation.z=PI/2
 giftStick.position.set(-.18,.12,-.42)
 giftStick.castShadow=true
 giftStick.visible=false
 root.add(giftStick)

 // Tail-slap spray fan (6 soft water-plume sprites bursting behind the tail!).
 const sprays=[]
 for(let i=0;i<6;i++){
  const sp=new T.Sprite(new T.SpriteMaterial({map:mats.puffTex,transparent:true,opacity:0,depthWrite:false}))
  sp.material.userData={own:true}
  root.add(sp)
  sprays.push({sp,ang:(i/5-.5)*1.1,spd:.8+hash2(seed+i,47)*.5})
 }

 const wake=buildWakeRibbon({length:62,bowHalf:.52,tailHalf:11.2,crestLift:.12,glints:0})

 return {
  root,beast:b,scale,birchGrp,giftStick,sprays,wake,slapSounded:false,
  dispose(){
   wake.dispose()
   for(const s of sprays)s.sp.material.dispose()
   root.traverse(o=>{if(o.isMesh&&o!==b.mesh)o.geometry?.dispose?.()})
   b.dispose()
   root.removeFromParent()
  }
 }
}

export function updateBeaverVisual(e,at,t,dt,d,wave,sampleWave,updateWakeRibbon,g){
 const {vis,m}=e
 const {root,beast:b,scale,birchGrp,giftStick,sprays,wake}=vis
 const dx=sin(at.yaw),dz=-cos(at.yaw)
 const rx=cos(at.yaw),rz=sin(at.yaw)
 const hF=sampleWave(wave,at.x+dx*.65,at.z+dz*.65)
 const hB=sampleWave(wave,at.x-dx*.65,at.z-dz*.65)
 const hR=sampleWave(wave,at.x+rx*.45,at.z+rz*.45)
 const hL=sampleWave(wave,at.x-rx*.45,at.z-rz*.45)
 const hMid=(hF+hB)*.5
 const pitch=clamp(atan2(hF-hB,1.3)*.9,-.30,.30)
 const roll=clamp(atan2(hL-hR,.9)*.8,-.26,.26)

 // Sit beaver low in the water so wet crown, nose, back & broad flat tail clear the waves.
 root.position.set(at.x,hMid-.18*scale+.015*sin(t*3.2+(m.seed||0)),at.z)
 root.rotation.set(pitch,-at.yaw,roll,'YXZ')

 const p=beast('beaver')
 b.update(t,dt,at.speed,{swim:1,look:at.pausing?.55:0},min(d,10))
 if(p.ready)b.mesh.geometry=p.levels[d<65?0:d<200?1:2]

 // Dramatic tail-slap animation!
 const slap=at.slap||0
 if(b.bones.tail0){
  b.bones.tail0.rotation.x=.12+slap*1.45
 }
 if(b.bones.head&&at.pausing){
  b.bones.head.rotation.y+=sin((at.since||0)*2.8)*.55
 }

 // Gentle birch-sapling bob and drag behind the beaver's shoulder.
 birchGrp.rotation.x=-.34+sin(t*2.4)*.05+pitch*.3
 birchGrp.rotation.z=-.18+cos(t*1.9)*.04

 // Gift stick arcs cleanly onto the water beside the beaver, then tucks under its chin!
 const stick=at.stick||0
 giftStick.visible=stick>.02
 if(giftStick.visible){
  const drop=1-stick
  giftStick.position.set(-.26-drop*.85,.18+sin(drop*PI)*1.05,-.52)
  giftStick.rotation.set(drop*.5,drop*1.2,PI/2)
 }

 // Tail-slap spray curtain bursting upward right on slap impact!
 const spl=at.splash||0
 if(spl>.35&&!vis.slapSounded){
  vis.slapSounded=true
  g.sound?.emit('splash',{at:{x:at.x,y:.4,z:at.z},v:.95,rate:.82,r:240})
  g.ripple?.(at.x-dx*.6,at.z-dz*.6,1.6)
 }
 for(let i=0;i<sprays.length;i++){
  const s=sprays[i]
  s.sp.material.opacity=spl*.88
  s.sp.position.set(sin(s.ang)*spl*1.1,.28+spl*1.55*s.spd,.62+cos(s.ang)*spl*.5)
  s.sp.scale.setScalar(.42+spl*.85)
 }

 updateWakeRibbon(wake,m,t,d,wave,sampleWave,clamp(at.speed/1.55,.45,1.15),at.fade??1)
 if(t>e.rippleAt&&d<180){
  e.rippleAt=t+.62
  g.ripple?.(at.x+dx*.4,at.z+dz*.4,.72)
 }
}

// ---------------------------------------------------------------------------
// 4. Hargrave Red-and-Cream Box-Kite & Floating Carpenter's Spool (stormSafe!)
// ---------------------------------------------------------------------------
export function buildKiteVisual(seed){
 const mats=getP45Mats()
 const root=new T.Group();root.name='WaterMeeting · box kite'

 // 1. Floating cork-ring & turned-ash carpenter's string spool on the waves!
 const spoolGrp=new T.Group()
 root.add(spoolGrp)

 const cork=new T.Mesh(new T.TorusGeometry(.36,.10,10,20),mats.cork)
 cork.rotation.x=PI/2;cork.position.y=.04;cork.castShadow=true
 spoolGrp.add(cork)
 const tray=new T.Mesh(new T.CylinderGeometry(.32,.34,.06,18),mats.cedar)
 tray.position.y=.06;spoolGrp.add(tray)
 const axle=new T.Mesh(new T.CylinderGeometry(.032,.032,.46,10),mats.iron)
 axle.position.y=.24;spoolGrp.add(axle)

 const reel=new T.Group()
 reel.position.y=.25
 spoolGrp.add(reel)
 const flangeGeo=new T.CylinderGeometry(.24,.24,.035,18)
 const fBot=new T.Mesh(flangeGeo,mats.varnishWood);fBot.position.y=-.12;fBot.castShadow=true;reel.add(fBot)
 const fTop=new T.Mesh(flangeGeo,mats.varnishWood);fTop.position.y=.12;fTop.castShadow=true;reel.add(fTop)
 const cord=new T.Mesh(new T.CylinderGeometry(.16,.16,.21,16),mats.rope);cord.castShadow=true;reel.add(cord)
 const eyelet=new T.Mesh(new T.TorusGeometry(.045,.012,8,14),mats.brass)
 eyelet.position.set(0,.48,0);spoolGrp.add(eyelet)

 // 2. Dynamic catenary hemp kite-string (18 segments stretched from spool eyelet to kite bridle!).
 const segs=18
 const stringVerts=new Float32Array((segs+1)*3)
 const stringGeo=new T.BufferGeometry()
 stringGeo.setAttribute('position',new T.BufferAttribute(stringVerts,3))
 const stringMat=new T.LineBasicMaterial({color:0xefe4cc,transparent:true,opacity:.88})
 const stringLine=new T.Line(stringGeo,stringMat)
 stringLine.frustumCulled=false
 root.add(stringLine)

 // 3. Authentic 1890s Hargrave Two-Cell Red-and-Cream Linen Box-Kite (2.1 m tall x 1.35 m wide)!
 const kiteGrp=new T.Group()
 root.add(kiteGrp)

 const W=1.35,D=.68,L=2.25
 const cellLen=.76
 // Four long spruce corner longerons + cross-braces.
 const sparGeo=new T.CylinderGeometry(.018,.018,L,8)
 for(const sx of [-W/2,W/2])for(const sz of [-D/2,D/2]){
  const sp=new T.Mesh(sparGeo,mats.varnishWood)
  sp.position.set(sx,0,sz);sp.castShadow=true
  kiteGrp.add(sp)
 }
 const crossGeo=new T.CylinderGeometry(.014,.014,hypot(W,D),6)
 crossGeo.rotateZ(PI/2)
 for(const cy of [-L*.30,L*.30]){
  for(const s of [-1,1]){
   const br=new T.Mesh(crossGeo,mats.varnishWood)
   br.position.y=cy;br.rotation.y=s*atan2(D,W)
   kiteGrp.add(br)
  }
 }
 // Fore & aft open rectangular red-and-cream linen box cells!
 const cellSideW=new T.PlaneGeometry(W,cellLen)
 const cellSideD=new T.PlaneGeometry(D,cellLen)
 for(const cy of [-L*.31,L*.31]){
  for(const s of [-1,1]){
   const f=new T.Mesh(cellSideW,mats.kiteCell);f.position.set(0,cy,s*D/2);f.castShadow=true;kiteGrp.add(f)
   const sd=new T.Mesh(cellSideD,mats.kiteCell);sd.position.set(s*W/2,cy,0);sd.rotation.y=PI/2;sd.castShadow=true;kiteGrp.add(sd)
  }
 }

 // Pencilled parchment note tag fluttering from the bridle!
 const tag=new T.Mesh(new T.BoxGeometry(.22,.15,.008),mats.kiteCream)
 tag.position.set(0,-.15,D*.65)
 tag.rotation.set(.3,.2,.12)
 kiteGrp.add(tag)

 // 3.4 m fluttering ribbon tail with alternating red & cream bows!
 const tailNodes=[]
 const bowGeo=new T.BoxGeometry(.26,.09,.012)
 for(let i=0;i<8;i++){
  const bw=new T.Mesh(bowGeo,i&1?mats.kiteCream:mats.kiteRed)
  bw.castShadow=true
  kiteGrp.add(bw)
  tailNodes.push(bw)
 }

 return {
  root,spoolGrp,reel,stringLine,stringVerts,segs,kiteGrp,tag,tailNodes,
  dispose(){
   stringGeo.dispose();stringMat.dispose()
   root.traverse(o=>{if(o.isMesh)o.geometry?.dispose?.()})
   root.removeFromParent()
  }
 }
}

export function updateKiteVisual(e,at,t,dt,d,wave,sampleWave,g){
 const {vis,m}=e
 const {root,spoolGrp,reel,stringLine,stringVerts,segs,kiteGrp,tag,tailNodes}=vis
 const hC=sampleWave(wave,at.x,at.z)
 const hF=sampleWave(wave,at.x,at.z-.45)
 const hB=sampleWave(wave,at.x,at.z+.45)
 const hR=sampleWave(wave,at.x+.45,at.z)
 const hL=sampleWave(wave,at.x-.45,at.z)
 const pitch=clamp(atan2(hF-hB,.9)*1.0,-.34,.34)
 const roll=clamp(atan2(hL-hR,.9)*1.0,-.34,.34)

 root.position.set(at.x,0,at.z)
 spoolGrp.position.set(0,hC-.01,0)
 spoolGrp.rotation.set(pitch,t*.25+(m.seed||0),roll,'YXZ')

 // Spin reel rapidly while reeling the kite down or letting it soar back up!
 reel.rotation.y+=dt*((at.reel||0)*6.5+.45)

 // Box-kite dances high at 16.5 m in the lake wind, reeling smoothly down to 3.4 m on action!
 const dip=at.dip||0
 const kAlt=hC+16.5*(1-dip)+3.4*dip+1.15*sin(t*.92+(m.seed||0))*(1-dip*.7)
 const swayX=sin(t*.68+(m.seed||0)*1.3)*(3.6*(1-dip*.72))
 const swayZ=-5.2*(1-dip*.62)+cos(t*.54+(m.seed||0))*(1.4*(1-dip*.7))
 kiteGrp.position.set(swayX,kAlt,swayZ)
 // Nose pitched into the breeze, lively banking & yawing in the gusts!
 kiteGrp.rotation.set(.46+.12*sin(t*1.4),at.yaw+sin(t*.68)*.26,sin(t*.85)*.22,'YXZ')

 tag.rotation.z=.15+.32*sin(t*5.4)

 // Fluttering 8-bow ribbon tail streaming down and leeward behind the box-kite.
 for(let i=0;i<tailNodes.length;i++){
  const u=(i+1)/tailNodes.length
  const bw=tailNodes[i]
  bw.position.set(sin(t*4.6-i*.75)*(.18+u*.52),-1.18-u*3.2,-u*1.1+cos(t*3.8-i*.6)*.22)
  bw.rotation.set(.35,sin(t*5.2-i*.9)*.65,cos(t*4.1-i*.7)*.45)
 }

 // Update curved catenary hemp kite-string from spool eyelet to kite bridle.
 const sx0=0,sy0=hC+.46,sz0=0
 const sx1=swayX,sy1=kAlt-.15,sz1=swayZ+.35
 for(let i=0;i<=segs;i++){
  const u=i/segs
  const sag=sin(u*PI)*(1.65*(1-dip*.65)+.22*sin(t*1.9))
  stringVerts[i*3]=sx0+(sx1-sx0)*u
  stringVerts[i*3+1]=sy0+(sy1-sy0)*u-sag
  stringVerts[i*3+2]=sz0+(sz1-sz0)*u+sag*.35
 }
 stringLine.geometry.attributes.position.needsUpdate=true

 if(t>e.rippleAt&&d<160){
  e.rippleAt=t+1.0
  g.ripple?.(at.x,at.z,.58)
 }
}
