import * as T from 'three'
import {makePerson} from './people.js'
import {dressed,present} from './figures.js'
import {likeness} from './visages.js'

const {sin,cos,atan2,abs,max,min,sqrt,floor,PI}=Math
const clamp=(v,a=0,b=1)=>max(a,min(b,v))
const ease=x=>{const k=clamp(x);return k*k*(3-2*k)}

function hash2(a,b){
 let n=Math.imul(a|0,374761393)+Math.imul(b|0,668265263)
 n=(n^(n>>>13))*1274126177
 return ((n^(n>>>16))>>>0)/4294967296
}

// ---------------------------------------------------------------------------
// Shared procedural PBR textures & materials for Pair 2 (zero custom shaders)
// ---------------------------------------------------------------------------
let pair2Mats=null
function getPair2Mats(){
 if(pair2Mats)return pair2Mats

 // 1. Weathered water-darkened cedar log bark + rough deck planks.
 const lc=document.createElement('canvas');lc.width=256;lc.height=256
 const lctx=lc.getContext('2d')
 lctx.fillStyle='#5c4a38'
 lctx.fillRect(0,0,256,256)
 for(let y=0;y<256;y+=3){
  const v=hash2(y,7)
  lctx.fillStyle=`rgba(${floor(58+v*46)},${floor(46+v*36)},${floor(34+v*28)},0.55)`
  lctx.fillRect(0,y,256,2+floor(v*3))
 }
 // Dark damp waterline stain along the lower half + subtle grey weathered streaks.
 const lg=lctx.createLinearGradient(0,0,0,256)
 lg.addColorStop(0,'rgba(145,136,122,0.22)')
 lg.addColorStop(.55,'rgba(68,54,40,0.08)')
 lg.addColorStop(1,'rgba(24,20,16,0.55)')
 lctx.fillStyle=lg;lctx.fillRect(0,0,256,256)
 const logTex=new T.CanvasTexture(lc)
 logTex.colorSpace=T.SRGBColorSpace;logTex.wrapS=logTex.wrapT=T.RepeatWrapping;logTex.needsUpdate=true

 // Cedar log end-grain concentric rings.
 const ec=document.createElement('canvas');ec.width=128;ec.height=128
 const ectx=ec.getContext('2d')
 ectx.fillStyle='#8c6e4e';ectx.fillRect(0,0,128,128)
 for(let r=58;r>4;r-=5){
  ectx.strokeStyle=r%10===0?'rgba(58,40,26,0.55)':'rgba(116,88,60,0.42)'
  ectx.lineWidth=2
  ectx.beginPath();ectx.arc(64,64,r,0,PI*2);ectx.stroke()
 }
 const endTex=new T.CanvasTexture(ec)
 endTex.colorSpace=T.SRGBColorSpace;endTex.needsUpdate=true

 // Hemp lashing rope with twisted diagonal fibre texture.
 const rc=document.createElement('canvas');rc.width=64;rc.height=64
 const rctx=rc.getContext('2d')
 rctx.fillStyle='#9b8662';rctx.fillRect(0,0,64,64)
 rctx.strokeStyle='#6d5a3d';rctx.lineWidth=3
 for(let i=-64;i<128;i+=8){rctx.beginPath();rctx.moveTo(i,0);rctx.lineTo(i+40,64);rctx.stroke()}
 const ropeTex=new T.CanvasTexture(rc)
 ropeTex.colorSpace=T.SRGBColorSpace;ropeTex.wrapS=ropeTex.wrapT=T.RepeatWrapping;ropeTex.repeat.set(3,1);ropeTex.needsUpdate=true

 // 2. Tufted deep forest-green Victorian parlour velvet (albedo + woven bump normal).
 const vc=document.createElement('canvas');vc.width=256;vc.height=256
 const vctx=vc.getContext('2d')
 vctx.fillStyle='#1f4735';vctx.fillRect(0,0,256,256)
 // Subtle woven fabric grain + soft diamond button tufting dimples.
 for(let y=0;y<256;y+=2)for(let x=0;x<256;x+=2){
  const n=hash2(x,y)
  vctx.fillStyle=n>.5?'rgba(255,255,255,0.045)':'rgba(0,0,0,0.065)'
  vctx.fillRect(x,y,2,2)
 }
 vctx.strokeStyle='rgba(10,24,18,0.28)';vctx.lineWidth=2
 for(let i=-256;i<512;i+=64){
  vctx.beginPath();vctx.moveTo(i,0);vctx.lineTo(i+256,256);vctx.stroke()
  vctx.beginPath();vctx.moveTo(i+256,0);vctx.lineTo(i,256);vctx.stroke()
 }
 for(let row=0;row<4;row++)for(let col=0;col<4;col++){
  const bx=col*64+((row&1)?32:0),by=row*64+32
  const g=vctx.createRadialGradient(bx,by,1,bx,by,16)
  g.addColorStop(0,'rgba(8,18,12,0.58)')
  g.addColorStop(.5,'rgba(16,38,28,0.18)')
  g.addColorStop(1,'rgba(44,90,66,0.06)')
  vctx.fillStyle=g;vctx.beginPath();vctx.arc(bx,by,16,0,PI*2);vctx.fill()
 }
 const velvetTex=new T.CanvasTexture(vc)
 velvetTex.colorSpace=T.SRGBColorSpace;velvetTex.wrapS=velvetTex.wrapT=T.RepeatWrapping;velvetTex.repeat.set(2,1.5);velvetTex.needsUpdate=true

 // Crimson damask throw cushion fabric (the cushion he grabs & paddles with!).
 const cc=document.createElement('canvas');cc.width=128;cc.height=128
 const cctx=cc.getContext('2d')
 cctx.fillStyle='#8c2226';cctx.fillRect(0,0,128,128)
 cctx.strokeStyle='rgba(220,170,110,0.26)';cctx.lineWidth=2
 for(let y=16;y<128;y+=32)for(let x=16;x<128;x+=32){
  cctx.beginPath();cctx.moveTo(x,y-10);cctx.lineTo(x+10,y);cctx.lineTo(x,y+10);cctx.lineTo(x-10,y);cctx.closePath();cctx.stroke()
 }
 cctx.strokeStyle='rgba(230,192,120,0.55)';cctx.lineWidth=6;cctx.strokeRect(4,4,120,120)
 const cushionTex=new T.CanvasTexture(cc)
 cushionTex.colorSpace=T.SRGBColorSpace;cushionTex.needsUpdate=true

 // 3. Brushed galvanized zinc steel for the rural mailbox (with crisp "R.R. 4" stencil).
 const mc=document.createElement('canvas');mc.width=256;mc.height=256
 const mctx=mc.getContext('2d')
 mctx.fillStyle='#9fa6ad';mctx.fillRect(0,0,256,256)
 // Zinc crystalline spangle patches.
 for(let i=0;i<420;i++){
  const x=hash2(i,3)*256,y=hash2(i,9)*256,sz=5+hash2(i,17)*14
  const shade=floor(136+hash2(i,29)*52)
  mctx.fillStyle=`rgba(${shade},${shade+3},${shade+7},0.34)`
  mctx.fillRect(x,y,sz,sz*.7)
 }
 // Subtle rust & rain streaks near the bottom flange.
 const rg=mctx.createLinearGradient(0,190,0,256)
 rg.addColorStop(0,'rgba(122,74,44,0)')
 rg.addColorStop(1,'rgba(104,58,32,0.42)')
 mctx.fillStyle=rg;mctx.fillRect(0,190,256,66)
 // Rivet seam line.
 mctx.fillStyle='rgba(48,52,58,0.42)'
 for(let x=12;x<250;x+=24){mctx.beginPath();mctx.arc(x,244,2.2,0,PI*2);mctx.fill()}
 // Painted black rural route stencil ("R.R. 4").
 mctx.fillStyle='rgba(26,28,32,0.78)'
 mctx.font='700 42px Georgia, serif'
 mctx.textAlign='center'
 mctx.fillText('R.R. 4',128,156)
 const mailSideTex=new T.CanvasTexture(mc)
 mailSideTex.colorSpace=T.SRGBColorSpace;mailSideTex.needsUpdate=true

 // Plain galvanized zinc (roof & door, without stencil text).
 const mrc=document.createElement('canvas');mrc.width=256;mrc.height=256
 const mrctx=mrc.getContext('2d')
 mrctx.fillStyle='#a8afb6';mrctx.fillRect(0,0,256,256)
 for(let i=0;i<520;i++){
  const x=hash2(i,41)*256,y=hash2(i,53)*256,sz=5+hash2(i,61)*14
  const shade=floor(144+hash2(i,73)*56)
  mrctx.fillStyle=`rgba(${shade},${shade+3},${shade+7},0.35)`
  mrctx.fillRect(x,y,sz,sz*.75)
 }
 mrctx.strokeStyle='rgba(255,255,255,0.16)';mrctx.lineWidth=2
 for(let y=12;y<256;y+=32){mrctx.beginPath();mrctx.moveTo(0,y);mrctx.lineTo(256,y);mrctx.stroke()}
 const mailZincTex=new T.CanvasTexture(mrc)
 mailZincTex.colorSpace=T.SRGBColorSpace;mailZincTex.wrapS=mailZincTex.wrapT=T.RepeatWrapping;mailZincTex.needsUpdate=true

 // Weathered silvered cedar post.
 const pc=document.createElement('canvas');pc.width=128;pc.height=256
 const pctx=pc.getContext('2d')
 pctx.fillStyle='#6f6254';pctx.fillRect(0,0,128,256)
 for(let x=0;x<128;x+=3){
  const n=hash2(x,19)
  pctx.fillStyle=`rgba(${floor(88+n*42)},${floor(78+n*36)},${floor(66+n*30)},0.5)`
  pctx.fillRect(x,0,2,256)
 }
 const pg=pctx.createLinearGradient(0,180,0,256)
 pg.addColorStop(0,'rgba(26,22,18,0)');pg.addColorStop(1,'rgba(22,20,16,0.62)')
 pctx.fillStyle=pg;pctx.fillRect(0,180,128,76)
 const postTex=new T.CanvasTexture(pc)
 postTex.colorSpace=T.SRGBColorSpace;postTex.needsUpdate=true

 // Cream parchment letter envelope with crimson wax seal.
 const ltc=document.createElement('canvas');ltc.width=128;ltc.height=96
 const ltctx=ltc.getContext('2d')
 ltctx.fillStyle='#efe6d0';ltctx.fillRect(0,0,128,96)
 ltctx.strokeStyle='#b9aa8c';ltctx.lineWidth=2
 ltctx.strokeRect(3,3,122,90)
 ltctx.beginPath();ltctx.moveTo(3,3);ltctx.lineTo(64,52);ltctx.lineTo(125,3);ltctx.stroke()
 // Handwritten ink address lines.
 ltctx.strokeStyle='rgba(46,38,30,0.45)';ltctx.lineWidth=1.5
 ltctx.beginPath();ltctx.moveTo(26,64);ltctx.lineTo(96,64);ltctx.moveTo(34,74);ltctx.lineTo(88,74);ltctx.stroke()
 // Crimson wax seal in the middle.
 ltctx.fillStyle='#9e1e1e';ltctx.beginPath();ltctx.arc(64,50,10,0,PI*2);ltctx.fill()
 ltctx.fillStyle='#be2e2a';ltctx.beginPath();ltctx.arc(62,48,6,0,PI*2);ltctx.fill()
 const letterTex=new T.CanvasTexture(ltc)
 letterTex.colorSpace=T.SRGBColorSpace;letterTex.needsUpdate=true

 pair2Mats={
  log:new T.MeshStandardMaterial({name:'Meeting · cedar log',map:logTex,roughness:.82,metalness:.02}),
  logEnd:new T.MeshStandardMaterial({name:'Meeting · log end',map:endTex,roughness:.86,metalness:.02}),
  plank:new T.MeshStandardMaterial({name:'Meeting · raft plank',map:logTex,color:0xc9bcab,roughness:.80,metalness:.02}),
  rope:new T.MeshStandardMaterial({name:'Meeting · hemp rope',map:ropeTex,roughness:.92,metalness:0}),
  velvet:new T.MeshPhysicalMaterial({
   name:'Meeting · parlour velvet',map:velvetTex,roughness:.88,metalness:0,
   sheen:.74,sheenRoughness:.62,sheenColor:new T.Color(0x478260)
  }),
  cushion:new T.MeshPhysicalMaterial({
   name:'Meeting · damask cushion',map:cushionTex,roughness:.84,metalness:0,
   sheen:.65,sheenRoughness:.58,sheenColor:new T.Color(0xd86e60)
  }),
  walnut:new T.MeshStandardMaterial({name:'Meeting · carved walnut',color:0x3d2416,roughness:.36,metalness:.05}),
  brass:new T.MeshStandardMaterial({name:'Meeting · aged brass',color:0xc99c46,roughness:.28,metalness:.86}),
  tinMug:new T.MeshStandardMaterial({name:'Meeting · enamel mug',color:0xd8ded8,roughness:.24,metalness:.35}),
  post:new T.MeshStandardMaterial({name:'Meeting · cedar post',map:postTex,roughness:.86,metalness:.02}),
  mailSide:new T.MeshStandardMaterial({name:'Meeting · mailbox side',map:mailSideTex,roughness:.38,metalness:.66}),
  mailZinc:new T.MeshStandardMaterial({name:'Meeting · mailbox zinc',map:mailZincTex,roughness:.34,metalness:.70}),
  mailDark:new T.MeshStandardMaterial({name:'Meeting · mailbox inside',color:0x1b1e22,roughness:.82,metalness:.35,side:T.DoubleSide}),
  mailFlag:new T.MeshPhysicalMaterial({
   name:'Meeting · mailbox red flag',color:0xd62018,roughness:.24,metalness:.20,
   clearcoat:.42,clearcoatRoughness:.24
  }),
  letter:new T.MeshStandardMaterial({name:'Meeting · wax letter',map:letterTex,roughness:.76,metalness:0})
 }
 return pair2Mats
}

// ---------------------------------------------------------------------------
// 1. Sofa Raft with Sleeping Man (pushes with bow, paddles off with cushion)
// ---------------------------------------------------------------------------
export function buildSofaVisual(seed,buildWakeRibbon){
 const mats=getPair2Mats()
 const root=new T.Group();root.name='WaterMeeting · sofa'
 const hullGrp=new T.Group();root.add(hullGrp)

 // 7 lashed cedar logs forming the raft (3.55 m wide along X, 2.48 m deep along Z).
 const logLen=3.55,logR=.155,nLogs=7
 const logGeo=new T.CylinderGeometry(logR,logR*.96,logLen,12,1,false)
 logGeo.rotateZ(PI/2)
 const logMats=[mats.log,mats.logEnd,mats.logEnd]
 for(let i=0;i<nLogs;i++){
  const z=(i-(nLogs-1)/2)*.345
  const jitter=(hash2(seed+i,5)-.5)*.14
  const m=new T.Mesh(logGeo,logMats)
  m.position.set(jitter,.02+(hash2(seed+i,11)-.5)*.015,z)
  m.rotation.x=hash2(seed+i,19)*PI*2
  m.castShadow=m.receiveShadow=true
  hullGrp.add(m)
 }

 // 3 cross-bearers & rough weathered plank deck bolted across the logs.
 const crossGeo=new T.BoxGeometry(.16,.11,2.38)
 for(const x of [-1.28,0,1.28]){
  const cb=new T.Mesh(crossGeo,mats.log)
  cb.position.set(x,.19,0);cb.castShadow=cb.receiveShadow=true
  hullGrp.add(cb)
 }
 const plankGeo=new T.BoxGeometry(2.88,.055,.28)
 for(let i=0;i<7;i++){
  const p=new T.Mesh(plankGeo,mats.plank)
  p.position.set((hash2(seed+i,31)-.5)*.06,.26,(i-3)*.305)
  p.castShadow=p.receiveShadow=true
  hullGrp.add(p)
 }

 // Hemp lashing ropes at the four corners + coiled painter line at the front edge.
 const lashGeo=new T.TorusGeometry(.21,.032,8,16)
 for(const sx of [-1.28,1.28])for(const sz of [-1.02,1.02]){
  const l=new T.Mesh(lashGeo,mats.rope)
  l.position.set(sx,.13,sz);l.rotation.y=PI/2
  hullGrp.add(l)
 }
 const coilGeo=new T.TorusGeometry(.20,.028,8,20)
 coilGeo.rotateX(PI/2)
 const coil=new T.Mesh(coilGeo,mats.rope)
 coil.position.set(-1.18,.305,-.86);hullGrp.add(coil)

 // Victorian parlour sofa facing forward (-Z), seated solidly on the timber deck.
 const sofaGrp=new T.Group()
 sofaGrp.position.set(-.06,.285,.12)
 hullGrp.add(sofaGrp)

 // 4 carved walnut bun feet & lower mahogany/walnut base apron.
 const footGeo=new T.SphereGeometry(.065,10,8)
 for(const fx of [-.98,.98])for(const fz of [-.34,.34]){
  const f=new T.Mesh(footGeo,mats.walnut)
  f.position.set(fx,.06,fz);f.scale.set(1,.95,1);f.castShadow=true
  sofaGrp.add(f)
 }
 const baseWood=new T.Mesh(new T.BoxGeometry(2.14,.14,.84),mats.walnut)
 baseWood.position.set(0,.16,0);baseWood.castShadow=baseWood.receiveShadow=true
 sofaGrp.add(baseWood)

 // Brass upholstery tacks along the front apron rail.
 const tackGeo=new T.SphereGeometry(.014,6,5)
 for(let i=0;i<15;i++){
  const tk=new T.Mesh(tackGeo,mats.brass)
  tk.position.set(-.96+i*(1.92/14),.20,-.425)
  sofaGrp.add(tk)
 }

 // Plush tufted seat cushion (two plump velvet cushions side by side).
 const seatGeo=new T.BoxGeometry(.96,.22,.78)
 for(const sx of [-.49,.49]){
  const sc=new T.Mesh(seatGeo,mats.velvet)
  sc.position.set(sx,.33,-.02);sc.castShadow=sc.receiveShadow=true
  sofaGrp.add(sc)
 }

 // High tufted parlour backrest with sculpted carved walnut top crest rail.
 const backVelvet=new T.Mesh(new T.BoxGeometry(2.04,.74,.20),mats.velvet)
 backVelvet.position.set(0,.68,.33);backVelvet.rotation.x=-.12
 backVelvet.castShadow=backVelvet.receiveShadow=true
 sofaGrp.add(backVelvet)

 // Arched walnut crest rail framing the velvet backrest.
 const crestGeo=new T.CylinderGeometry(.055,.055,2.14,12)
 crestGeo.rotateZ(PI/2)
 const crest=new T.Mesh(crestGeo,mats.walnut)
 crest.position.set(0,1.06,.37);crest.castShadow=true
 sofaGrp.add(crest)
 const crestMid=new T.Mesh(new T.SphereGeometry(.12,12,8),mats.walnut)
 crestMid.scale.set(2.4,.95,.6);crestMid.position.set(0,1.11,.37)
 sofaGrp.add(crestMid)

 // Scrolled upholstered armrests at left & right with dark walnut front scroll caps.
 const armBodyGeo=new T.BoxGeometry(.22,.44,.84)
 const armRollGeo=new T.CylinderGeometry(.115,.115,.84,12)
 armRollGeo.rotateX(PI/2)
 const armCapGeo=new T.CylinderGeometry(.12,.12,.04,12)
 armCapGeo.rotateX(PI/2)
 for(const side of [-1,1]){
  const ax=side*1.04
  const ab=new T.Mesh(armBodyGeo,mats.velvet)
  ab.position.set(ax,.42,0);ab.castShadow=ab.receiveShadow=true;sofaGrp.add(ab)
  const ar=new T.Mesh(armRollGeo,mats.velvet)
  ar.position.set(ax,.64,0);ar.castShadow=true;sofaGrp.add(ar)
  const ac=new T.Mesh(armCapGeo,mats.walnut)
  ac.position.set(ax,.64,-.42);sofaGrp.add(ac)
 }

 // Bolster head pillow tucked against the left armrest (where his head rests).
 const bolsterGeo=new T.CylinderGeometry(.13,.13,.56,12)
 bolsterGeo.rotateX(PI/2)
 const bolster=new T.Mesh(bolsterGeo,mats.cushion)
 bolster.position.set(-.80,.55,.04);bolster.rotation.z=.22
 bolster.castShadow=true;sofaGrp.add(bolster)

 // Detachable crimson damask throw cushion (rests on right sofa corner, grabbed to paddle when woke!).
 const cushionGeo=new T.BoxGeometry(.44,.42,.15)
 const paddleCushion=new T.Mesh(cushionGeo,mats.cushion)
 paddleCushion.castShadow=true
 paddleCushion.position.set(.74,.62,.10)
 paddleCushion.rotation.set(-.18,-.38,-.22)
 sofaGrp.add(paddleCushion)

 // Tiny bolted wooden side crate with a white enamel tea mug beside the right armrest.
 const crate=new T.Mesh(new T.BoxGeometry(.34,.38,.36),mats.plank)
 crate.position.set(1.26,.48,.16);crate.castShadow=crate.receiveShadow=true
 hullGrp.add(crate)
 const mug=new T.Mesh(new T.CylinderGeometry(.045,.042,.10,10),mats.tinMug)
 mug.position.set(1.26,.72,.14);mug.castShadow=true
 hullGrp.add(mug)

 // Real Kingswake townsman sleeping on the sofa (wakes up, looks round, paddles with cushion!).
 const as=present('villager',false)
 const person=makePerson('settler',as,false)
 const who='WaterMeeting.sofa.'+(seed||0)
 const hat=dressed(person.group,as,{...likeness(who,as),hat:{name:'straw',tint:null,lean:.08}},who)
 const body=person.group.children[0]
 body.castShadow=true;body.receiveShadow=true;body.frustumCulled=false
 const bone=n=>person.group.getObjectByName(n)
 const b={
  hips:bone('hips'),chest:bone('chest'),head:bone('head'),blink:bone('blink'),
  armR:bone('arm-1'),elbR:bone('elbow-1'),handR:bone('hand-1'),
  armL:bone('arm1'),elbL:bone('elbow1'),handL:bone('hand1'),
  legs:[-1,1].map(f=>['thigh','calf','foot'].map(n=>bone(n+f)))
 }
 const personPivot=new T.Group()
 personPivot.position.set(0,.46,.02)
 personPivot.add(person.group)
 sofaGrp.add(personPivot)

 const wake=buildWakeRibbon({length:48,bowHalf:1.1,tailHalf:8.6,crestLift:.11,glints:0})

 return {
  root,hullGrp,sofaGrp,personPivot,person,body,hat,b,paddleCushion,wake,
  cushionOnHand:false,
  dispose(){
   wake.dispose()
   hat?.release?.()
   body?.skeleton?.dispose?.()
   if(body?.material?.userData?.own)body.material.dispose()
   root.traverse(o=>{if(o.isMesh&&o!==body)o.geometry?.dispose?.()})
   root.removeFromParent()
  }
 }
}

export function updateSofaVisual(e,at,t,dt,d,wave,sampleWave,updateWakeRibbon,g){
 const {vis,m}=e
 const {root,hullGrp,sofaGrp,personPivot,person,b,paddleCushion,wake}=vis
 const dx=sin(at.yaw),dz=-cos(at.yaw)
 const rx=cos(at.yaw),rz=sin(at.yaw)

 // Sample real client waves at all 4 raft corners for authentic timber heave, pitch & roll.
 const hFL=sampleWave(wave,at.x+dx*1.15-rx*1.55,at.z+dz*1.15-rz*1.55)
 const hFR=sampleWave(wave,at.x+dx*1.15+rx*1.55,at.z+dz*1.15+rz*1.55)
 const hBL=sampleWave(wave,at.x-dx*1.15-rx*1.55,at.z-dz*1.15-rz*1.55)
 const hBR=sampleWave(wave,at.x-dx*1.15+rx*1.55,at.z-dz*1.15+rz*1.55)
 const hAvg=(hFL+hFR+hBL+hBR)*.25
 const pitch=clamp(atan2((hFL+hFR)*.5-(hBL+hBR)*.5,2.3),-.28,.28)
 const roll=clamp(atan2((hFL+hBL)*.5-(hFR+hBR)*.5,3.1),-.26,.26)

 root.position.set(at.x,hAvg+.035,at.z)
 root.rotation.order='YXZ'
 root.rotation.set(pitch,-at.yaw,roll)

 // Drive base character update first (for eyes/blink), then apply sofa pose cleanly.
 const sleeping=at.pose==='sleep'
 person.update(t,0,0,false,{id:700+(m.seed||0),act:sleeping?'sleep':'idle'},t)
 if(b.blink)b.blink.scale.y=sleeping?.011:1

 // Reset bone offsets cleanly before posing.
 if(b.hips){b.hips.position.set(0,.58,0);b.hips.rotation.set(0,0,0)}
 if(b.chest)b.chest.rotation.set(0,0,0)
 if(b.head)b.head.rotation.set(0,0,0)
 if(b.armL)b.armL.rotation.set(0,0,0)
 if(b.armR)b.armR.rotation.set(0,0,0)
 if(b.elbL)b.elbL.rotation.set(0,0,0)
 if(b.elbR)b.elbR.rotation.set(0,0,0)

 const attachCushion=(toHands)=>{
  if(toHands&&!vis.cushionOnHand&&b.handR){
   vis.cushionOnHand=true
   b.handR.add(paddleCushion)
   paddleCushion.position.set(.10,-.22,-.14)
   paddleCushion.rotation.set(.42,.18,1.18)
  }else if(!toHands&&vis.cushionOnHand){
   vis.cushionOnHand=false
   sofaGrp.add(paddleCushion)
   paddleCushion.position.set(.74,.62,.10)
   paddleCushion.rotation.set(-.18,-.38,-.22)
  }
 }

 if(sleeping){
  attachCushion(false)
  // Reclining lengthwise along the velvet seat, straw-hatted head resting right on the crimson bolster pillow.
  const breath=sin(t*1.45+(m.seed||0))
  const nudgeStir=at.stage>=1&&at.since<5.5?sin(at.since*2.2)*ease(1-at.since/5.5):0
  personPivot.position.set(.54,.55,.04)
  personPivot.rotation.set(.08,-.05,1.44-.06*nudgeStir,'YXZ')
  if(b.hips)b.hips.position.set(0,.54,0)
  for(let i=0;i<b.legs.length;i++){
   const [thigh,calf,foot]=b.legs[i]
   if(thigh)thigh.rotation.set(.44+i*.14,0,i?-.06:.06)
   if(calf)calf.rotation.set(-.58-i*.14,0,0)
   if(foot)foot.rotation.set(.14,0,0)
  }
  if(b.chest)b.chest.rotation.set(.08+.05*breath,.06*nudgeStir,.03*breath)
  if(b.head)b.head.rotation.set(-.08+.05*breath,.18+.22*nudgeStir,-.14)
  // Arms tucked peacefully across belly & chest (no limbs poking through sofa or waving in air).
  if(b.armR)b.armR.rotation.set(.38+.03*breath,.10,.26)
  if(b.elbR)b.elbR.rotation.set(1.28,-.22,0)
  if(b.armL)b.armL.rotation.set(.52,-.12,-.10)
  if(b.elbL)b.elbL.rotation.set(1.18,.22,0)
 }else if(at.pose==='landed'){
  attachCushion(false)
  // Sits squarely ON the velvet seat cushion (feet on the raft deck), blinking awake & tipping his straw hat!
  const up=ease((at.since||0)/1.7)
  personPivot.position.set(.54*(1-up),.55*(1-up),.04-.10*up)
  personPivot.rotation.set(.08*(1-up),-.05*(1-up),1.44*(1-up),'YXZ')
  if(b.hips)b.hips.position.set(0,.54-.06*up,0)
  for(const [thigh,calf,foot] of b.legs){
   if(thigh)thigh.rotation.set(.44+.98*up,0,0)
   if(calf)calf.rotation.set(-.58-.84*up,0,0)
   if(foot)foot.rotation.set(.04,0,0)
  }
  if(b.chest)b.chest.rotation.set(-.06*up,.1*sin(t*.9)*up,0)
  if(b.head)b.head.rotation.set(.04*up,.26*sin(t*.75)*up,0)
  if(b.armL)b.armL.rotation.set(.42,0,.14)
  if(b.elbL)b.elbL.rotation.set(.85,0,0)
  const waveArm=sin(t*4.2)
  if(b.armR)b.armR.rotation.set(1.48+.14*waveArm,0,-.28-.12*waveArm)
  if(b.elbR)b.elbR.rotation.set(1.22+.28*waveArm,0,0)
 }else{
  // at.pose === 'woke': sits bolt upright on the velvet seat, looks round in shock, grabs cushion & paddles!
  const since=at.since||0
  const up=ease(since/.8)
  const paddling=at.paddle>0
  const grabBlend=ease((since-2.7)/.65)
  attachCushion(since>=3.1)

  const edgeShift=ease((since-3.2)/.8)
  personPivot.position.set(.54*(1-up)+.28*edgeShift,.55*(1-up),.04-.12*up-.22*edgeShift)
  personPivot.rotation.set(.08*(1-up),-.05*(1-up)-.38*edgeShift,1.44*(1-up),'YXZ')
  if(b.hips)b.hips.position.set(0,.54-.06*up,0)
  for(const [thigh,calf,foot] of b.legs){
   if(thigh)thigh.rotation.set(.44+.98*up,0,0)
   if(calf)calf.rotation.set(-.58-.84*up,0,0)
   if(foot)foot.rotation.set(.05,0,0)
  }

  if(!paddling){
   const look=at.lookAround||0
   if(b.chest)b.chest.rotation.set(-.08*up,look*.28-grabBlend*.36,0)
   if(b.head)b.head.rotation.set(.05,look*.96-grabBlend*.34,look*-.12)
   if(b.armL)b.armL.rotation.set(.55+.36*abs(look)+.34*grabBlend,0,.32-.22*grabBlend)
   if(b.elbL)b.elbL.rotation.set(.95+.25*abs(look),0,0)
   if(b.armR)b.armR.rotation.set(.55+.36*abs(look)+.52*grabBlend,0,-.32-.18*grabBlend)
   if(b.elbR)b.elbR.rotation.set(.95+.25*abs(look),0,0)
  }else{
   // Leaning forward over the sofa edge paddling vigorously with the crimson damask cushion!
   const stroke=sin(at.paddle*4.2)
   const dip=max(0,cos(at.paddle*4.2))
   if(b.chest)b.chest.rotation.set(-.38-.18*stroke,-.26+.24*stroke,-.10)
   if(b.head)b.head.rotation.set(.16+.06*stroke,.18-.12*stroke,0)
   if(b.armR)b.armR.rotation.set(.92+.44*stroke,-.18,-.16)
   if(b.elbR)b.elbR.rotation.set(.48+.30*dip,0,0)
   if(b.armL)b.armL.rotation.set(.88+.38*stroke,.22,.28)
   if(b.elbL)b.elbL.rotation.set(.56+.28*dip,0,0)
   if(t>e.rippleAt&&dip>.6&&d<180){
    e.rippleAt=t+.52
    g.ripple?.(at.x+dx*.9+rx*.95,at.z+dz*.9+rz*.95,.85)
   }
  }
 }

 // Wake ribbon & water ripples when pushed by a skiff or paddling off with the cushion.
 const moving=at.speed>.45
 if(moving){
  updateWakeRibbon(wake,m,t,d,wave,sampleWave,clamp(at.speed/2.4,.55,1.15),at.fade??1)
  if(t>e.rippleAt&&d<200){
   e.rippleAt=t+.62
   g.ripple?.(at.x+dx*1.15,at.z+dz*1.15,.85)
  }
 }else{
  wake.mesh.visible=false
  if(t>e.rippleAt&&d<120){
   e.rippleAt=t+1.45
   g.ripple?.(at.x,at.z,.55)
  }
 }
}

// ---------------------------------------------------------------------------
// 2. Floating Mailbox on a Lashed Cedar Float Collar (with somebody's letter)
// ---------------------------------------------------------------------------
export function buildMailboxVisual(seed){
 const mats=getPair2Mats()
 const root=new T.Group();root.name='WaterMeeting · mailbox'
 const floatGrp=new T.Group();root.add(floatGrp)

 // Buoyant square lashed cedar log collar (1.46 m x 1.46 m) with notched overlaps.
 const cLen=1.52,cR=.125
 const collarGeo=new T.CylinderGeometry(cR,cR*.95,cLen,10,1,false)
 collarGeo.rotateZ(PI/2)
 const logMats=[mats.log,mats.logEnd,mats.logEnd]
 for(const sz of [-.52,.52]){
  const m=new T.Mesh(collarGeo,logMats)
  m.position.set(0,.02,sz);m.castShadow=m.receiveShadow=true
  floatGrp.add(m)
 }
 const collarZGeo=new T.CylinderGeometry(cR*.94,cR*.92,cLen,10,1,false)
 collarZGeo.rotateX(PI/2)
 for(const sx of [-.52,.52]){
  const m=new T.Mesh(collarZGeo,logMats)
  m.position.set(sx,.10,0);m.castShadow=m.receiveShadow=true
  floatGrp.add(m)
 }
 // Hemp corner lashings & central timber plank platform for the post.
 const knotGeo=new T.TorusGeometry(.16,.028,7,14)
 for(const sx of [-.52,.52])for(const sz of [-.52,.52]){
  const k=new T.Mesh(knotGeo,mats.rope)
  k.position.set(sx,.07,sz);k.rotation.set(PI/4,PI/4,0)
  floatGrp.add(k)
 }
 const crib=new T.Mesh(new T.BoxGeometry(.88,.14,.88),mats.plank)
 crib.position.set(0,.12,0);crib.castShadow=crib.receiveShadow=true
 floatGrp.add(crib)

 // Slightly leaning weathered cedar post (~1.32 m tall) with diagonal knee-brace.
 const postGrp=new T.Group()
 postGrp.position.set(0,.14,0)
 postGrp.rotation.set(.05,0,(hash2(seed,13)-.5)*.12)
 floatGrp.add(postGrp)

 const post=new T.Mesh(new T.BoxGeometry(.13,.13,1.32),mats.post)
 post.rotation.x=PI/2;post.position.set(0,.66,0)
 post.castShadow=post.receiveShadow=true
 postGrp.add(post)

 const brace=new T.Mesh(new T.BoxGeometry(.08,.56,.09),mats.post)
 brace.position.set(0,1.06,-.16);brace.rotation.x=-.62
 brace.castShadow=true;postGrp.add(brace)

 // Horizontal plank cleat supporting the rural mailbox.
 const cleat=new T.Mesh(new T.BoxGeometry(.30,.055,.68),mats.plank)
 cleat.position.set(0,1.32,-.04);cleat.castShadow=cleat.receiveShadow=true
 postGrp.add(cleat)

 // Galvanized rural vaulted-top mailbox (0.28 m W x 0.32 m H x 0.64 m L), facing -Z.
 const boxGrp=new T.Group()
 boxGrp.position.set(0,1.35,-.04)
 postGrp.add(boxGrp)

 const bw=.28,bh=.19,bl=.64,archR=bw*.5
 // Lower side walls + floor + dark interior lining.
 const floorMesh=new T.Mesh(new T.BoxGeometry(bw,.02,bl),mats.mailZinc)
 floorMesh.position.set(0,.01,0);boxGrp.add(floorMesh)
 const sideGeo=new T.BoxGeometry(.016,bh,bl)
 for(const sx of [-bw/2+.008,bw/2-.008]){
  const sideMats=sx>0
   ?[mats.mailSide,mats.mailDark,mats.mailZinc,mats.mailZinc,mats.mailZinc,mats.mailZinc]
   :[mats.mailDark,mats.mailSide,mats.mailZinc,mats.mailZinc,mats.mailZinc,mats.mailZinc]
  const sm=new T.Mesh(sideGeo,sideMats)
  sm.position.set(sx,bh/2+.01,0);sm.castShadow=sm.receiveShadow=true
  boxGrp.add(sm)
 }
 // Vaulted galvanized half-cylinder barrel roof (open ends, double-sided with dark interior).
 const roofGeo=new T.CylinderGeometry(archR,archR,bl,16,1,true,0,PI)
 roofGeo.rotateZ(PI/2);roofGeo.rotateY(PI/2)
 const roofOuter=new T.Mesh(roofGeo,mats.mailZinc)
 roofOuter.position.set(0,bh+.01,0);roofOuter.castShadow=roofOuter.receiveShadow=true
 boxGrp.add(roofOuter)
 const roofInner=new T.Mesh(roofGeo.clone(),mats.mailDark)
 roofInner.scale.set(.95,.95,.99)
 roofInner.position.set(0,bh+.01,0)
 boxGrp.add(roofInner)

 // Rear solid galvanized end cap (square lower + semicircular upper).
 const backLo=new T.Mesh(new T.BoxGeometry(bw,bh,.018),mats.mailZinc)
 backLo.position.set(0,bh/2+.01,bl/2);backLo.castShadow=true;boxGrp.add(backLo)
 const backHiGeo=new T.CircleGeometry(archR,16,0,PI)
 const backHi=new T.Mesh(backHiGeo,mats.mailZinc)
 backHi.position.set(0,bh+.01,bl/2+.009);boxGrp.add(backHi)

 // Hinged front galvanized door pivoting at bottom front edge (-Z) with brass latch tab!
 const doorPivot=new T.Group()
 doorPivot.position.set(0,.02,-bl/2)
 boxGrp.add(doorPivot)
 const doorLo=new T.Mesh(new T.BoxGeometry(bw+.016,bh,.018),mats.mailZinc)
 doorLo.position.set(0,bh/2,0);doorLo.castShadow=true;doorPivot.add(doorLo)
 const doorHiGeo=new T.CircleGeometry(archR+.008,16,0,PI)
 const doorHiF=new T.Mesh(doorHiGeo,mats.mailZinc)
 doorHiF.rotation.y=PI;doorHiF.position.set(0,bh,-.009);doorPivot.add(doorHiF)
 const doorHiB=new T.Mesh(doorHiGeo,mats.mailZinc)
 doorHiB.position.set(0,bh,.009);doorPivot.add(doorHiB)
 const doorRim=new T.Mesh(new T.CylinderGeometry(archR+.008,archR+.008,.018,16,1,true,0,PI),mats.mailZinc)
 doorRim.rotation.set(0,PI/2,PI/2);doorRim.position.set(0,bh,0);doorPivot.add(doorRim)
 const latch=new T.Mesh(new T.BoxGeometry(.055,.042,.032),mats.brass)
 latch.position.set(0,bh+archR-.018,-.018);doorPivot.add(latch)

 // Cream wax-sealed envelope resting inside the mailbox (slides forward as door opens!).
 const letter=new T.Mesh(new T.BoxGeometry(.18,.012,.25),mats.letter)
 letter.position.set(0,.032,-.04)
 letter.rotation.y=.12
 boxGrp.add(letter)

 // Tall bright vermilion-red pivoting tin flag on starboard side (readable from 100 m!).
 const flagPivot=new T.Group()
 flagPivot.position.set(bw/2+.018,.14,-.14)
 boxGrp.add(flagPivot)
 const rivet=new T.Mesh(new T.CylinderGeometry(.024,.024,.03,10),mats.brass)
 rivet.rotation.z=PI/2;flagPivot.add(rivet)
 const flagStem=new T.Mesh(new T.BoxGeometry(.016,.44,.042),mats.mailFlag)
 flagStem.position.set(.014,.22,0);flagStem.castShadow=true;flagPivot.add(flagStem)
 const flagBlade=new T.Mesh(new T.BoxGeometry(.018,.14,.17),mats.mailFlag)
 flagBlade.position.set(.014,.42,.065);flagBlade.castShadow=true;flagPivot.add(flagBlade)

 return {
  root,floatGrp,doorPivot,flagPivot,letter,
  dispose(){
   root.traverse(o=>{if(o.isMesh)o.geometry?.dispose?.()})
   root.removeFromParent()
  }
 }
}

export function updateMailboxVisual(e,at,t,dt,d,wave,sampleWave,g){
 const {vis,m}=e
 const {root,doorPivot,flagPivot,letter}=vis
 const dx=sin(at.yaw),dz=-cos(at.yaw)
 const rx=cos(at.yaw),rz=sin(at.yaw)

 // Ride live client waves at center + 4 float collar points with buoy tilt.
 const hC=sampleWave(wave,at.x,at.z)
 const hF=sampleWave(wave,at.x+dx*.72,at.z+dz*.72)
 const hB=sampleWave(wave,at.x-dx*.72,at.z-dz*.72)
 const hR=sampleWave(wave,at.x+rx*.72,at.z+rz*.72)
 const hL=sampleWave(wave,at.x-rx*.72,at.z-rz*.72)

 const bob=.025*sin(t*2.1+(m.seed||0))
 const pitch=clamp(atan2(hF-hB,1.44)*1.08,-.36,.36)+.03*sin(t*1.6+(m.seed||0))
 const roll=clamp(atan2(hL-hR,1.44)*1.08,-.36,.36)+.03*cos(t*1.3+(m.seed||0))

 root.position.set(at.x,(hC*.5+(hF+hB+hL+hR)*.125)-.045+bob,at.z)
 root.rotation.order='YXZ'
 root.rotation.set(pitch,-at.yaw,roll)

 // Hinged door opens downward (0 -> 1.95 rad), red flag drops flat (0 -> -PI/2), letter slides out!
 const open=at.open||0
 doorPivot.rotation.x=-open*1.96
 flagPivot.rotation.x=open*(PI*.52)
 letter.position.z=-.04-open*.34
 letter.position.y=.034+open*.02
 letter.rotation.x=open*.12

 if(t>e.rippleAt&&d<160){
  e.rippleAt=t+1.15
  g.ripple?.(at.x,at.z,.58)
 }
}
