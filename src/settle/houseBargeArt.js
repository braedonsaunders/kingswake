// The Floating Farmhouse ("Crown Post, In Transit") & Forge Launch "La Petite Puissance":
// Complete two-storey weathered clapboard Ontario farmhouse cribbed on a 19.2 m timber scow with
// white picket fence, copper courier chest, flapping clothesline, smoking red brick kitchen chimney,
// enterable stove-lit kitchen & parlour (twine-tied teacups, chained grandfather clock, cellar
// trapdoor), granite cellar-stone ballast, taut 3-strand hemp towline, and straining 8.8 m dwarven forge
// launch ahead puffing heroic coal smoke and churning white stern wake across open Lake Nipissing.
// All 5 residents come strictly through shared/population.js (villageCasts), never drawn in scenery.
import * as T from 'three/webgpu'
import {registerProp} from './registry.js'
import {onKitClose} from '../wonders/stopArt.js'
import {seeded} from '../../shared/rules.js'
import {graniteMasonry} from '../webgpu/stonework.js'
import {skin,pair} from '../surfaces.js'
import {hemp,ropeGeometry,hang,turns} from '../cordage.js'
import {single,has} from '../props.js'
import {HOUSE_BARGE_ID,HOUSE_SCOW_W,HOUSE_SCOW_L,HOUSE_SKIRT_Y,HOUSE_DECK_Y,HOUSE_FLOOR_Y,HOUSE_TUG_Z,HOUSE_TUG_W,HOUSE_TUG_Y,houseBargePose} from '../../shared/houseBarge.js'

const {sin,cos,abs,max,min,PI,hypot}=Math

function makeTex(w,h,draw){
 if(typeof document==='undefined')return null
 const cv=document.createElement('canvas')
 cv.width=w;cv.height=h
 draw(cv.getContext('2d'),w,h)
 const tex=new T.CanvasTexture(cv)
 tex.colorSpace=T.SRGBColorSpace
 tex.needsUpdate=true
 return tex
}

// Weathered painted Ontario cream-white horizontal clapboards with shadow laps, peeling primer
// knots, subtle rainwater drips below window sills, and salt-spray darkening near the sill!
function makeClapboardTex(){
 return makeTex(512,512,(c,w,h)=>{
  const rng=seeded(7401)
  c.fillStyle='#e2dbc9'
  c.fillRect(0,0,w,h)
  const boards=24,bh=h/boards
  for(let i=0;i<boards;i++){
   const y0=i*bh
   const tone=216+Math.floor((rng()-.5)*14)
   const g=c.createLinearGradient(0,y0,0,y0+bh)
   g.addColorStop(0,`rgb(${tone+6},${tone+1},${tone-12})`)
   g.addColorStop(.82,`rgb(${tone-4},${tone-9},${tone-20})`)
   g.addColorStop(1,`rgb(${tone-42},${tone-46},${tone-52})`)
   c.fillStyle=g
   c.fillRect(0,y0,w,bh)
   // Butt-joint seams & iron nail heads
   const joints=2+Math.floor(rng()*2)
   for(let j=0;j<joints;j++){
    const jx=36+rng()*(w-72)
    c.fillStyle='rgba(62,54,44,0.48)'
    c.fillRect(jx,y0,2,bh-2)
    c.fillStyle='rgba(44,36,28,0.55)'
    c.fillRect(jx-6,y0+bh*.35,2.5,2.5)
    c.fillRect(jx+5,y0+bh*.65,2.5,2.5)
   }
  }
  // Peeling bare-pine patches & weathered knots
  for(let p=0;p<26;p++){
   const px=rng()*w,py=rng()*h,pw=12+rng()*28,ph=4+rng()*11
   c.fillStyle=rng()>.45?'rgba(148,136,116,0.42)':'rgba(104,90,74,0.34)'
   c.fillRect(px,py,pw,ph)
  }
  // Delicate vertical rainwater/eaves streaks from top
  for(let s=0;s<14;s++){
   const sx=rng()*w,sl=60+rng()*180,sw=2+rng()*5
   const sg=c.createLinearGradient(0,0,0,sl)
   sg.addColorStop(0,'rgba(86,78,66,0.34)')
   sg.addColorStop(1,'rgba(86,78,66,0)')
   c.fillStyle=sg
   c.fillRect(sx,0,sw,sl)
  }
  // Bottom spray-damp darkening near house sill
  const bot=c.createLinearGradient(0,h*.82,0,h)
  bot.addColorStop(0,'rgba(52,46,38,0)')
  bot.addColorStop(1,'rgba(44,38,30,0.46)')
  c.fillStyle=bot
  c.fillRect(0,h*.82,w,h*.18)
 })
}

function makePorchSignTex(){
 return makeTex(512,160,(c,w,h)=>{
  c.fillStyle='#f0e8d4'
  c.fillRect(0,0,w,h)
  c.strokeStyle='#224634';c.lineWidth=11;c.strokeRect(8,8,w-16,h-16)
  c.strokeStyle='#8e2c22';c.lineWidth=3;c.strokeRect(18,18,w-36,h-36)
  c.fillStyle='#1f3829';c.textAlign='center';c.textBaseline='middle'
  c.font='bold 33px Georgia,serif'
  c.fillText('THE TRAVELLING FARM',w/2,58)
  c.fillStyle='#8a251d';c.font='bold 22px Georgia,serif'
  c.fillText('IN TRANSIT  ·  CACHE BAY',w/2,108)
 })
}

function makeTugNameTex(){
 return makeTex(512,96,(c,w,h)=>{
  c.fillStyle='#1e3d2f'
  c.fillRect(0,0,w,h)
  c.strokeStyle='#d4ad52';c.lineWidth=6;c.strokeRect(5,5,w-10,h-10)
  c.fillStyle='#f4e4b8';c.textAlign='center';c.textBaseline='middle'
  c.font='bold 42px Georgia,serif'
  c.fillText('LA PETITE PUISSANCE',w/2,h/2+2)
 })
}

function makePostSeal(){
 return makeTex(256,128,(c,w,h)=>{
  c.fillStyle='#cfaa61'
  c.fillRect(0,0,w,h)
  c.fillStyle='rgba(70,76,80,0.22)'
  for(let y=0;y<h;y+=8)c.fillRect(0,y,w,2)
  c.fillStyle='#1e1c1a';c.textAlign='center';c.textBaseline='middle'
  c.font='bold 28px Georgia,serif'
  c.fillText('CROWN POST',w/2,44)
  c.font='bold 20px Georgia,serif'
  c.fillText('IN TRANSIT',w/2,84)
 })
}

function makeSamplerTex(){
 return makeTex(256,256,(c,w,h)=>{
  c.fillStyle='#5c3a22';c.fillRect(0,0,w,h)
  c.fillStyle='#e8dfc8';c.fillRect(18,18,w-36,h-36)
  c.strokeStyle='#8e2c22';c.lineWidth=4;c.strokeRect(28,28,w-56,h-56)
  // Little cross-stitched farmhouse & blue waves underneath!
  c.fillStyle='#9b2e26'
  c.beginPath();c.moveTo(76,120);c.lineTo(128,84);c.lineTo(180,120);c.closePath();c.fill()
  c.fillStyle='#f2ead6';c.fillRect(86,120,84,48)
  c.fillStyle='#2a523e';c.fillRect(118,140,20,28)
  c.fillStyle='#3b6b84';c.fillRect(46,168,164,14)
  c.fillStyle='#3b281c';c.textAlign='center';c.textBaseline='middle'
  c.font='bold 22px Georgia,serif'
  c.fillText('HOME SWEET',w/2,54)
  c.fillText('AFLOAT',w/2,206)
 })
}

function makeTrapdoorTex(){
 return makeTex(256,256,(c,w,h)=>{
  c.fillStyle='#5c4530';c.fillRect(0,0,w,h)
  for(let i=0;i<6;i++){
   c.fillStyle=i%2?'#523d2a':'#624a34'
   c.fillRect(0,i*(h/6),w,h/6-2)
  }
  c.strokeStyle='#2c2218';c.lineWidth=8;c.strokeRect(4,4,w-8,h-8)
  c.fillStyle='#ede6d4';c.textAlign='center';c.textBaseline='middle'
  c.font='bold 24px Georgia,serif'
  c.fillText('CELLAR BOLTED',w/2,86)
  c.font='bold 20px Georgia,serif'
  c.fillText('DO NOT OPEN',w/2,130)
  c.fillText('TILL CACHE BAY',w/2,166)
 })
}

function makeQuiltTex(){
 return makeTex(256,256,(c,w,h)=>{
  const cols=['#9e2e24','#e4dac4','#294d66','#c88b2e','#32583d']
  const n=4,s=w/n
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
   c.fillStyle=cols[(x*3+y*2)%cols.length]
   c.fillRect(x*s,y*s,s,s)
   c.fillStyle=cols[(x+y*3+1)%cols.length]
   c.beginPath();c.moveTo(x*s+s/2,y*s+6);c.lineTo(x*s+s-6,y*s+s/2);c.lineTo(x*s+s/2,y*s+s-6);c.lineTo(x*s+6,y*s+s/2);c.closePath();c.fill()
   c.strokeStyle='rgba(40,28,20,0.35)';c.lineWidth=2;c.strokeRect(x*s,y*s,s,s)
  }
 })
}

function makeOilclothTex(){
 return makeTex(256,256,(c,w,h)=>{
  c.fillStyle='#ede6d8';c.fillRect(0,0,w,h)
  const s=32
  for(let y=0;y<8;y++)for(let x=0;x<8;x++){
   if((x+y)%2===0){c.fillStyle='rgba(158,42,36,0.78)';c.fillRect(x*s,y*s,s,s)}
   else if(x%2===0){c.fillStyle='rgba(158,42,36,0.28)';c.fillRect(x*s,y*s,s,s)}
  }
 })
}

function makeFoamTex(){
 return makeTex(192,192,(c,w,h)=>{
  const rng=seeded(8117)
  // Broken lacy chop streaks elongated along the wake direction (never round solid ovals!)
  for(let i=0;i<110;i++){
   const x=w*.18+rng()*w*.64,y=h*.08+rng()*h*.84
   const rx=3+rng()*11,ry=10+rng()*28
   const dist=hypot((x-w/2)/(w*.44),(y-h/2)/(h*.46))
   if(dist>1)continue
   const a=(1-dist*dist)*(.14+rng()*.28)
   c.fillStyle=`rgba(224,236,242,${a.toFixed(3)})`
   c.beginPath();c.ellipse(x,y,rx,ry,(rng()-.5)*.28,0,PI*2);c.fill()
  }
  for(let i=0;i<70;i++){
   const x=w*.22+rng()*w*.56,y=h*.12+rng()*h*.76
   const dist=hypot((x-w/2)/(w*.40),(y-h/2)/(h*.42))
   if(dist>1)continue
   const a=(1-dist)*(.24+rng()*.34)
   c.fillStyle=`rgba(244,249,252,${a.toFixed(3)})`
   c.beginPath();c.arc(x,y,1.4+rng()*3.2,0,PI*2);c.fill()
  }
 })
}

function scaleBoxUVs(geo,w,h,d,unit=1.4){
 const uv=geo.attributes.uv,pos=geo.attributes.position,nrm=geo.attributes.normal
 for(let i=0;i<uv.count;i++){
  const nx=abs(nrm.getX(i)),ny=abs(nrm.getY(i))
  const px=pos.getX(i),py=pos.getY(i),pz=pos.getZ(i)
  if(ny>.5)uv.setXY(i,(px+w/2)/unit,(pz+d/2)/unit)
  else if(nx>.5)uv.setXY(i,(pz+d/2)/unit,(py+h/2)/unit)
  else uv.setXY(i,(px+w/2)/unit,(py+h/2)/unit)
 }
 uv.needsUpdate=true
 return geo
}

function addBox(parent,w,h,d,mat,x,y,z,rx=0,ry=0,rz=0,uvUnit=0){
 const geo=new T.BoxGeometry(w,h,d)
 if(uvUnit>0)scaleBoxUVs(geo,w,h,d,uvUnit)
 const m=new T.Mesh(geo,mat)
 m.position.set(x,y,z)
 if(rx||ry||rz)m.rotation.set(rx,ry,rz)
 m.castShadow=true;m.receiveShadow=true
 parent.add(m)
 return m
}

function addCyl(parent,rt,rb,h,seg,mat,x,y,z,rx=0,ry=0,rz=0){
 const m=new T.Mesh(new T.CylinderGeometry(rt,rb,h,seg),mat)
 m.position.set(x,y,z)
 if(rx||ry||rz)m.rotation.set(rx,ry,rz)
 m.castShadow=true;m.receiveShadow=true
 parent.add(m)
 return m
}

// Build a triangular gable pediment wall cleanly using ExtrudeGeometry
function addGableTriangle(parent,spanW,peakH,thick,mat,x,y,z){
 const sh=new T.Shape()
 sh.moveTo(-spanW/2,0);sh.lineTo(spanW/2,0);sh.lineTo(0,peakH);sh.closePath()
 const geo=new T.ExtrudeGeometry(sh,{depth:thick,bevelEnabled:false})
 geo.translate(0,0,-thick/2)
 // Normalize UVs to world-scale metres so clapboards align horizontally with lower walls!
 const pos=geo.attributes.position,uv=geo.attributes.uv
 for(let i=0;i<pos.count;i++){
  uv.setXY(i,(pos.getX(i)+spanW/2)/3.8,pos.getY(i)/3.2)
 }
 uv.needsUpdate=true
 const m=new T.Mesh(geo,mat)
 m.position.set(x,y,z)
 m.castShadow=true;m.receiveShadow=true
 parent.add(m)
 return m
}

// Build a framed 6-pane mullioned window with optional harbour-green louvered shutters
function addHouseWindow(parent,mats,x,y,z,ry,w=1.05,h=1.28,shutters=true,litPane=true){
 const wg=new T.Group()
 wg.position.set(x,y,z);wg.rotation.y=ry
 // Outer trim frame
 addBox(wg,w+.16,.08,.12,mats.trimGreen,0,h/2+.02,0,0,0,0,1)
 addBox(wg,w+.22,.10,.16,mats.trimGreen,0,-h/2-.03,.02,0,0,0,1) // sill
 addBox(wg,.08,h+.08,.12,mats.trimGreen,-w/2-.03,0,0,0,0,0,1)
 addBox(wg,.08,h+.08,.12,mats.trimGreen,w/2+.03,0,0,0,0,0,1)
 // 6-pane wood mullions
 addBox(wg,.035,h,.05,mats.whitePaint,0,0,.01)
 addBox(wg,w,.035,.05,mats.whitePaint,0,h*.16,.01)
 addBox(wg,w,.035,.05,mats.whitePaint,0,-h*.18,.01)
 // Warm backlit glass pane
 if(litPane){
  const glass=new T.Mesh(new T.PlaneGeometry(w-.04,h-.04),mats.windowGlass)
  glass.position.z=-.01
  wg.add(glass)
 }
 // Harbour-green louvered shutters flanking window
 if(shutters){
  for(const s of [-1,1]){
   addBox(wg,w*.42,h+.04,.045,mats.trimGreen,s*(w/2+w*.24+.04),0,.04,0,0,0,.8)
   for(let lv=-3;lv<=3;lv++){
    addBox(wg,w*.32,.025,.06,mats.shutterDark,s*(w/2+w*.24+.04),lv*(h*.12),.045)
   }
  }
 }
 parent.add(wg)
 return wg
}

function buildHouseBarge(kit){
 const {site:s,root,b,lights}=kit
 const hasDom=typeof document!=='undefined'

 // --- 1. SHARED PHOTO-SCANNED & WEATHERED MATERIALS ---
 const skinned=(name,surf,opts,extra={})=>{
  const m=new T.MeshStandardMaterial({name,...extra})
  skin(m,surf,opts)
  return m
 }
 const clapTex=makeClapboardTex()
 if(clapTex){clapTex.wrapS=T.RepeatWrapping;clapTex.wrapT=T.RepeatWrapping}
 const clapboardMat=new T.MeshStandardMaterial({
  name:'HB Farmhouse Clapboards',
  map:clapTex,roughness:.84,metalness:.02
 })
 if(hasDom){
  const [,plasterNorm]=pair('plaster',2.4)
  clapboardMat.normalMap=plasterNorm
  clapboardMat.normalScale=new T.Vector2(.24,.24)
 }
 const mats={
  clapboard:clapboardMat,
  deckBoardA:skinned('HB Deck A','planks',{unit:1.6,tone:[.46,.37,.27],own:.34,bump:1.25}),
  deckBoardB:skinned('HB Deck B','boards',{unit:1.8,tone:[.52,.46,.39],own:.30,bump:1.20}),
  deckBoardC:skinned('HB Deck C','planks',{unit:1.5,tone:[.33,.25,.18],own:.36,bump:1.30}),
  hullWet:skinned('HB Scow Wet Hull','timber',{unit:1.4,tone:[.16,.14,.12],own:.42,bump:1.25,rough:.56}),
  tarTimber:skinned('HB Tarred Timber','boards',{unit:1.4,tone:[.18,.13,.10],own:.28,bump:1.35}),
  cedarCrib:skinned('HB Cedar Cribbing','timber',{unit:1.1,tone:[.54,.39,.24],own:.32,bump:1.15}),
  porchFloor:skinned('HB Porch Planks','planks',{unit:1.3,tone:[.38,.36,.33],own:.28,bump:1.10}),
  roofSlate:skinned('HB Shingle Roof','slate',{unit:1.3,tone:[.24,.23,.22],own:.34,bump:1.35,rough:.86}),
  chimneyBrick:skinned('HB Chimney Brick','brick',{unit:1.1,tone:[.56,.24,.18],own:.40,bump:1.35,rough:.88}),
  graniteBallast:graniteMasonry({coursed:false}),
  whitePaint:skinned('HB Painted Trim','plaster',{unit:1.5,tone:[.88,.85,.78],own:.08,bump:.80}),
  trimGreen:skinned('HB Harbour Green','timber',{unit:1.1,tone:[.13,.29,.20],own:.12,bump:.95}),
  shutterDark:skinned('HB Shutter Dark','timber',{unit:1.0,tone:[.09,.20,.14],own:.12,bump:.95}),
  tugGreen:skinned('HB Tug Hull Green','boards',{unit:1.4,tone:[.14,.28,.22],own:.18,bump:1.10,rough:.66}),
  tugOxide:skinned('HB Tug Oxide Bottom','iron',{unit:1.2,tone:[.44,.15,.12],own:.22,bump:1.15,rough:.74}),
  mahogany:skinned('HB Mahogany','timber',{unit:1.0,tone:[.30,.15,.09],own:.20,bump:.90,rough:.62}),
  interiorWainscot:skinned('HB Kitchen Wainscot','boards',{unit:1.2,tone:[.46,.36,.25],own:.28,bump:1.15}),
  interiorPlaster:skinned('HB Parlour Plaster','plaster',{unit:1.6,tone:[.82,.77,.66],own:.14,bump:1.05}),
  iron:skinned('HB Cast Iron','iron',{unit:.9,tone:[.15,.16,.18],own:.16,bump:1.15,rough:.56},{metalness:.62}),
  ironRust:skinned('HB Rusted Iron','iron',{unit:.8,tone:[.35,.19,.11],own:.18,bump:1.28,rough:.80},{metalness:.34}),
  brass:skinned('HB Brass','iron',{unit:.6,tone:[.82,.62,.24],own:.06,bump:.45,rough:.30},{metalness:.86}),
  copper:skinned('HB Copper','iron',{unit:.7,tone:[.66,.36,.22],own:.10,bump:.52,rough:.36},{metalness:.74}),
  milkCopper:skinned('HB Hammered Copper','iron',{unit:.8,tone:[.66,.69,.71],own:.10,bump:.70,rough:.46},{metalness:.55}),
  redPaint:skinned('HB Red Paint','plaster',{unit:1.0,tone:[.64,.16,.13],own:.08,bump:.85}),
  blueLinen:skinned('HB Blue Gingham','linen',{unit:.6,tone:[.22,.39,.56],own:.08,bump:.90,rough:.90}),
  whiteLinen:skinned('HB White Linen','linen',{unit:.6,tone:[.88,.85,.78],own:.06,bump:.85,rough:.92}),
  ropeMat:hemp({vertexColors:false,color:0xc8b286}),
  enamelBlue:new T.MeshStandardMaterial({color:0x275472,roughness:.28,metalness:.22}),
  soupGold:new T.MeshStandardMaterial({color:0xd4a438,emissive:0x4a2e08,emissiveIntensity:.35,roughness:.24}),
  ember:new T.MeshStandardMaterial({color:0xff7c24,emissive:0xff5608,emissiveIntensity:2.0,roughness:.5}),
  windowGlass:new T.MeshStandardMaterial({color:0xffe4ad,emissive:0xffb858,emissiveIntensity:.24,roughness:.18,metalness:.1,transparent:true,opacity:.68,side:T.DoubleSide}),
  foam:new T.MeshStandardMaterial({map:makeFoamTex(),transparent:true,opacity:.48,roughness:.88,metalness:0,depthWrite:false,side:T.DoubleSide}),
  whistleSteam:new T.MeshBasicMaterial({color:0xf4f6f8,transparent:true,opacity:.0,depthWrite:false}),
  geranium:new T.MeshStandardMaterial({color:0xc92c24,roughness:.75}),
  leafGreen:new T.MeshStandardMaterial({color:0x2e5c2c,roughness:.82}),
  redNav:new T.MeshStandardMaterial({color:0xd42a1e,emissive:0xff2612,emissiveIntensity:1.15,roughness:.22}),
  greenNav:new T.MeshStandardMaterial({color:0x1ea852,emissive:0x16c858,emissiveIntensity:1.15,roughness:.22}),
  rugRed:new T.MeshStandardMaterial({color:0x78322a,roughness:.92}),
  crockCream:new T.MeshStandardMaterial({color:0xe8dec6,roughness:.45}),
  bannockCrust:new T.MeshStandardMaterial({color:0xb87e3c,roughness:.82})
 }

 const vessel=new T.Group()
 vessel.name='The Travelling Farm'
 root.add(vessel)

 // ==========================================================================
 // 2. HEAVY BOLTED TIMBER SCOW (11.2 m x 19.2 m, deck at y = 1.08 m)
 // ==========================================================================
 const scow=new T.Group();scow.name='Timber Scow';vessel.add(scow)
 // Deep timber hull box (-0.85..+1.04 m) with wet lower waterline band + chamfered raked ends
 addBox(scow,HOUSE_SCOW_W,1.15,HOUSE_SCOW_L-.8,mats.hullWet,0,-.22,0,0,0,0,1.6)
 addBox(scow,HOUSE_SCOW_W+.12,.68,HOUSE_SCOW_L-.2,mats.tarTimber,0,.68,0,0,0,0,1.5)
 // Raked swim bow (+Z) and stern (-Z) ramps
 addBox(scow,HOUSE_SCOW_W+.08,.95,1.5,mats.hullWet,0,.22,HOUSE_SCOW_L/2+.15,.48,0,0,1.4)
 addBox(scow,HOUSE_SCOW_W+.08,.95,1.5,mats.hullWet,0,.22,-HOUSE_SCOW_L/2-.15,-.48,0,0,1.4)
 // Heavy rubbing strakes & vertical timber side ribs
 for(const sx of [-1,1]){
  addBox(scow,.22,.22,HOUSE_SCOW_L+.2,mats.tarTimber,sx*(HOUSE_SCOW_W/2+.08),.92,0,0,0,0,1.4)
  addBox(scow,.18,.18,HOUSE_SCOW_L-.2,mats.hullWet,sx*(HOUSE_SCOW_W/2+.08),.28,0,0,0,0,1.4)
  for(let rz=-8.4;rz<=8.4;rz+=2.1){
   addBox(scow,.16,1.12,.22,mats.tarTimber,sx*(HOUSE_SCOW_W/2+.05),.48,rz,0,0,0,1.1)
  }
  // Low timber boarding stage along port & starboard flanks (y = 0.56 m, easy dry step-on!)
  addBox(scow,1.02,.14,11.0,mats.deckBoardC,sx*(HOUSE_SCOW_W/2+.52),HOUSE_SKIRT_Y-.07,0,0,0,0,1.4)
  for(let bz=-4.8;bz<=4.8;bz+=2.4){
   addBox(scow,.98,.20,.16,mats.hullWet,sx*(HOUSE_SCOW_W/2+.48),HOUSE_SKIRT_Y-.22,bz,0,0,0,1)
   // Coiled hemp rope fenders hanging outside the boarding stage!
   addCyl(scow,.15,.15,.62,10,mats.ropeMat,sx*(HOUSE_SCOW_W/2+1.06),.34,bz,0,0,0)
  }
  // Cast-iron mooring cleats on both sides for tying skiffs
  for(const cz of [-4.2,4.2]){
   addBox(scow,.18,.12,.68,mats.iron,sx*(HOUSE_SCOW_W/2-.18),HOUSE_DECK_Y+.10,cz)
   addCyl(scow,.06,.07,.18,8,mats.iron,sx*(HOUSE_SCOW_W/2-.18),HOUSE_DECK_Y+.20,cz-.16)
   addCyl(scow,.06,.07,.18,8,mats.iron,sx*(HOUSE_SCOW_W/2-.18),HOUSE_DECK_Y+.20,cz+.16)
  }
 }
 // Worn individual-plank scow deck with gaps & colour variation (top y = HOUSE_DECK_Y = 1.08)
 const deckMats=[mats.deckBoardA,mats.deckBoardB,mats.deckBoardC]
 const boardCount=26,boardW=(HOUSE_SCOW_W-.24)/boardCount
 for(let i=0;i<boardCount;i++){
  const bx=-(HOUSE_SCOW_W-.24)/2+(i+.5)*boardW
  const m=i===0||i===boardCount-1?mats.hullWet:deckMats[(i*5+3)%3]
  addBox(scow,boardW-.028,.075,HOUSE_SCOW_L-.12,m,bx,HOUSE_DECK_Y-.038,0,0,0,0,1.6)
 }
 // Heavy crosswise bow & stern coaming timbers + massive iron bow tow-bitts (lz = +9.1)
 addBox(scow,HOUSE_SCOW_W+.16,.24,.32,mats.tarTimber,0,HOUSE_DECK_Y+.12,HOUSE_SCOW_L/2-.12,0,0,0,1.4)
 addBox(scow,HOUSE_SCOW_W+.16,.24,.32,mats.tarTimber,0,HOUSE_DECK_Y+.12,-HOUSE_SCOW_L/2+.12,0,0,0,1.4)
 // Twin heavy oak & iron towing bitts at the bow of the scow
 for(const bx of [-.55,.55]){
  addCyl(scow,.18,.20,.96,10,mats.tarTimber,bx,HOUSE_DECK_Y+.48,9.05)
  addCyl(scow,.21,.21,.10,10,mats.iron,bx,HOUSE_DECK_Y+.88,9.05)
 }
 addBox(scow,1.65,.18,.20,mats.iron,0,HOUSE_DECK_Y+.58,9.05)
 // Bow coil of spare hemp hawser beside Barnaby's pacing rail
 addCyl(scow,.52,.56,.22,14,mats.ropeMat,3.45,HOUSE_DECK_Y+.11,8.15)
 addCyl(scow,.32,.32,.26,12,mats.deckBoardC,3.45,HOUSE_DECK_Y+.12,8.15)

 // Granite cellar-stone ballast blocks stacked neatly on port & starboard scow flanks!
 const ballastRng=seeded(7419)
 const ballastSpots=[
  [-4.65,3.2],[-4.65,1.8],[-4.65,-0.6],[-4.65,-2.2],[-4.65,-4.4],
  [4.65,-5.8],[4.65,-7.2],[-4.55,6.1]
 ]
 for(const [bx,bz] of ballastSpots){
  const bh=.34+ballastRng()*.16
  addBox(scow,.76+ballastRng()*.18,bh,.72+ballastRng()*.18,mats.graniteBallast,bx,HOUSE_DECK_Y+bh/2,bz,0,(ballastRng()-.5)*.22,0,1.1)
  if(ballastRng()>.35){
   const bh2=.26+ballastRng()*.12
   addBox(scow,.58,bh2,.56,mats.graniteBallast,bx+(ballastRng()-.5)*.08,HOUSE_DECK_Y+bh+bh2/2,bz+(ballastRng()-.5)*.08,0,(ballastRng()-.5)*.35,0,1.0)
  }
 }

 // ==========================================================================
 // 3. HOUSE-MOVING CEDAR CRIBBING & IRON JACK-SCREWS (y = 1.08..1.56 m)
 // ==========================================================================
 const crib=new T.Group();crib.name='House Cribbing & Jacks';vessel.add(crib)
 // Twin longitudinal steel-strapped mover skids + criss-cross stacked cedar cribbing piers
 for(const sx of [-3.35,-1.15,1.15,3.35]){
  addBox(crib,.30,.22,11.0,mats.tarTimber,sx,HOUSE_DECK_Y+.36,-.2,0,0,0,1.4)
 }
 for(const [cx,cz] of [[-3.3,4.6],[3.3,4.6],[-3.3,1.8],[3.3,1.8],[-3.3,-1.8],[3.3,-1.8],[-3.3,-5.2],[3.3,-5.2]]){
  addBox(crib,.95,.14,.28,mats.cedarCrib,cx,HOUSE_DECK_Y+.07,cz-.22,0,0,0,1)
  addBox(crib,.95,.14,.28,mats.cedarCrib,cx,HOUSE_DECK_Y+.07,cz+.22,0,0,0,1)
  addBox(crib,.28,.14,.92,mats.cedarCrib,cx-.24,HOUSE_DECK_Y+.21,cz,0,0,0,1)
  addBox(crib,.28,.14,.92,mats.cedarCrib,cx+.24,HOUSE_DECK_Y+.21,cz,0,0,0,1)
 }
 // Four heavy cast-iron house-mover jack-screws at the house corners + Hector's turn-bar!
 const jackBars=[]
 for(const [jx,jz,bar] of [[3.88,1.55,true],[-3.88,1.55,false],[3.88,-3.65,true],[-3.88,-3.65,false]]){
  addCyl(crib,.14,.22,.26,10,mats.iron,jx,HOUSE_DECK_Y+.13,jz)
  addCyl(crib,.055,.055,.32,10,mats.brass,jx,HOUSE_DECK_Y+.38,jz)
  addBox(crib,.26,.08,.26,mats.ironRust,jx,HOUSE_DECK_Y+.52,jz)
  if(bar){
   const jb=new T.Group();jb.position.set(jx,HOUSE_DECK_Y+.34,jz)
   addCyl(jb,.028,.032,1.18,8,mats.cedarCrib,.48,0,0,0,0,PI/2)
   crib.add(jb);jackBars.push(jb)
  }
 }

 // ==========================================================================
 // 4. COMPLETE TWO-STOREY ONTARIO CLAPBOARD FARMHOUSE (Enterable Ground Floor!)
 // ==========================================================================
 const house=new T.Group();house.name='Widow Gagnon Farmhouse';vessel.add(house)
 const H_Y0=HOUSE_FLOOR_Y // 1.56 m
 const HW=7.4,HD=8.4,H_Z0=-5.6,H_Z1=2.8 // z in [-5.6..+2.8], center z = -1.4
 const HZ_MID=(H_Z0+H_Z1)/2 // -1.4
 const WALL_H=4.45 // 2 storeys to eaves (y = 1.56..6.01 m)
 const RIDGE_H=2.45 // steep gable peak (y = 6.01..8.46 m!)

 // Floor deck under veranda (+2.8..+5.2) and interior (-5.6..+2.8)
 for(let pi=0;pi<18;pi++){
  const px=-3.58+(pi+.5)*(7.16/18)
  addBox(house,.37,.08,10.8,pi%2?mats.porchFloor:mats.deckBoardA,px,H_Y0-.04,-.2,0,0,0,1.4)
 }
 // Front porch steps (lz = +5.2..+6.45) & Back porch steps (lz = -6.85..-5.6)
 for(let st=0;st<3;st++){
  const sy=HOUSE_DECK_Y+(st+1)*((H_Y0-HOUSE_DECK_Y)/3)-.04
  addBox(house,2.6,.08,.44,mats.deckBoardB,0,sy,6.28-st*.42,0,0,0,1.2)
  addBox(house,2.2,.08,.44,mats.deckBoardB,0,sy,-6.68+st*.42,0,0,0,1.2)
 }

 // --- 4A. GROUND-FLOOR ENTERABLE WALLS (y = 1.56..4.22 m) + INTERIOR WAINSCOTING & PLASTER ---
 const G_H=2.66,WT=.20
 const addHouseWall=(w,h,x,y,z,ry=0)=>{
  addBox(house,w,h,WT,mats.clapboard,x,y,z,0,ry,0,2.4)
  // Interior wainscoting (lower 1.05 m) + cream plaster (upper) + harbour-green chair rail
  const nx=-sin(ry),nz=cos(ry) // unused; line BOTH inner side via local group
 }
 // Helper for outer clapboard + inset interior wainscoting & cream plaster facing inward!
 const addLinedWall=(w,h,x,y,z,ry,inSign)=>{
  const g=new T.Group();g.position.set(x,y,z);g.rotation.y=ry
  addBox(g,w,h,WT,mats.clapboard,0,0,0,0,0,0,2.6)
  const iz=inSign*(WT/2+.02)
  const wainH=min(h,1.08)
  addBox(g,w-.06,wainH,.035,mats.interiorWainscot,0,-h/2+wainH/2,iz,0,0,0,1.2)
  if(h>1.12){
   const ph=h-1.08
   addBox(g,w-.06,ph,.035,mats.interiorPlaster,0,-h/2+1.08+ph/2,iz,0,0,0,1.5)
   addBox(g,w-.04,.055,.055,mats.trimGreen,0,-h/2+1.09,iz+inSign*.01,0,0,0,1)
  }
  house.add(g)
 }
 // Front ground wall (z = +2.8) with open 1.36 m central doorway + flanking parlour windows
 addLinedWall(2.98,G_H,-2.21,H_Y0+G_H/2,H_Z1,0,-1)
 addLinedWall(2.98,G_H,2.21,H_Y0+G_H/2,H_Z1,0,-1)
 addLinedWall(1.48,.52,0,H_Y0+G_H-.26,H_Z1,0,-1)
 // Green doorway trim & open wooden screen door propped open inside
 addBox(house,.10,2.18,.26,mats.trimGreen,-.74,H_Y0+1.09,H_Z1)
 addBox(house,.10,2.18,.26,mats.trimGreen,.74,H_Y0+1.09,H_Z1)
 addBox(house,1.62,.10,.26,mats.trimGreen,0,H_Y0+2.18,H_Z1)
 addBox(house,1.15,2.06,.05,mats.trimGreen,-1.28,H_Y0+1.04,H_Z1-.58,0,1.18,0,1)

 // Back ground wall (z = -5.6) with open 1.30 m kitchen back door + flanking windows
 addLinedWall(3.02,G_H,-2.19,H_Y0+G_H/2,H_Z0,0,+1)
 addLinedWall(3.02,G_H,2.19,H_Y0+G_H/2,H_Z0,0,+1)
 addLinedWall(1.40,.52,0,H_Y0+G_H-.26,H_Z0,0,+1)
 addBox(house,.10,2.18,.26,mats.trimGreen,-.70,H_Y0+1.09,H_Z0)
 addBox(house,.10,2.18,.26,mats.trimGreen,.70,H_Y0+1.09,H_Z0)
 addBox(house,1.54,.10,.26,mats.trimGreen,0,H_Y0+2.18,H_Z0)

 // Port (-X = -3.7) & Starboard (+X = +3.7) ground walls with 2 windows each
 addLinedWall(HD,G_H,-HW/2,H_Y0+G_H/2,HZ_MID,PI/2,+1)
 addLinedWall(HD,G_H,HW/2,H_Y0+G_H/2,HZ_MID,PI/2,-1)

 // Ground-floor ceiling joists & tongue-and-groove ceiling (y = 4.22 m)
 addBox(house,HW-.12,.12,HD-.12,mats.deckBoardB,0,H_Y0+G_H+.04,HZ_MID,0,0,0,1.6)
 for(let jz=H_Z0+1.0;jz<=H_Z1-1.0;jz+=1.4){
  addBox(house,HW-.22,.14,.14,mats.tarTimber,0,H_Y0+G_H-.06,jz,0,0,0,1.2)
 }

 // --- 4B. UPPER STOREY WALLS (y = 4.22..6.01 m), GABLES, DORMER & SHINGLED ROOF ---
 const U_H=WALL_H-G_H // 1.79 m
 const U_Y=H_Y0+G_H+U_H/2
 addBox(house,HW,U_H,WT,mats.clapboard,0,U_Y,H_Z1,0,0,0,2.6)
 addBox(house,HW,U_H,WT,mats.clapboard,0,U_Y,H_Z0,0,0,0,2.6)
 addBox(house,WT,U_H,HD,mats.clapboard,-HW/2,U_Y,HZ_MID,0,0,0,2.6)
 addBox(house,WT,U_H,HD,mats.clapboard,HW/2,U_Y,HZ_MID,0,0,0,2.6)
 // Harbour-green corner trim boards running full 2-storey height
 for(const cx of [-HW/2-.02,HW/2+.02])for(const cz of [H_Z0-.02,H_Z1+.02]){
  addBox(house,.16,WALL_H+.08,.16,mats.trimGreen,cx,H_Y0+WALL_H/2,cz,0,0,0,1.2)
 }
 // Front & Back triangular clapboard gable pediments (y = 6.01..8.46 m)
 addGableTriangle(house,HW,RIDGE_H,WT,mats.clapboard,0,H_Y0+WALL_H,H_Z1)
 addGableTriangle(house,HW,RIDGE_H,WT,mats.clapboard,0,H_Y0+WALL_H,H_Z0)
 // Steep shingled gable roof planes overhanging both eaves & gables!
 const slopeLen=hypot(HW/2+.55,RIDGE_H+.32)
 const slopeAng=Math.atan2(RIDGE_H,HW/2)
 for(const sx of [-1,1]){
  addBox(house,slopeLen,.14,HD+.95,mats.roofSlate,sx*(HW/4+.16),H_Y0+WALL_H+RIDGE_H/2-.06,HZ_MID,0,0,-sx*slopeAng,1.6)
 }
 // Crisp white fascia trim & iron ridge-cap
 addBox(house,.24,.18,HD+1.02,mats.trimGreen,0,H_Y0+WALL_H+RIDGE_H+.06,HZ_MID,0,0,0,1.2)
 // Side roof gable dormer on port (-X) slope (where the clothesline ties off!)
 const dormer=new T.Group();dormer.position.set(-2.55,H_Y0+WALL_H+.55,-0.5);house.add(dormer)
 addBox(dormer,1.55,1.25,1.75,mats.clapboard,0,0,0,0,0,0,2.2)
 addBox(dormer,1.75,.10,1.15,mats.roofSlate,0,.85,-.46,-.46,0,0,1.3)
 addBox(dormer,1.75,.10,1.15,mats.roofSlate,0,.85,.46,.46,0,0,1.3)
 addHouseWindow(dormer,mats,-.79,.02,0,-PI/2,.78,.86,true,true)

 // Shuttered 6-pane windows on all 4 facades (ground + upper storey + gables!)
 addHouseWindow(house,mats,-2.18,H_Y0+1.42,H_Z1+.11,0,1.02,1.22,true,true)
 addHouseWindow(house,mats,2.18,H_Y0+1.42,H_Z1+.11,0,1.02,1.22,true,true)
 addHouseWindow(house,mats,-2.12,H_Y0+3.62,H_Z1+.11,0,.96,1.12,true,true)
 addHouseWindow(house,mats,2.12,H_Y0+3.62,H_Z1+.11,0,.96,1.12,true,true)
 addHouseWindow(house,mats,0,H_Y0+5.32,H_Z1+.11,0,.82,.95,true,true) // front attic gable window!
 addHouseWindow(house,mats,-2.18,H_Y0+1.42,H_Z0-.11,PI,1.02,1.22,true,true)
 addHouseWindow(house,mats,2.18,H_Y0+1.42,H_Z0-.11,PI,1.02,1.22,true,true)
 addHouseWindow(house,mats,0,H_Y0+5.32,H_Z0-.11,PI,.82,.95,true,true)
 // Port & Starboard side windows (visible broadside from passing galleys!)
 for(const wz of [-3.4,.6]){
  addHouseWindow(house,mats,-HW/2-.11,H_Y0+1.42,wz,-PI/2,1.04,1.22,true,true)
  addHouseWindow(house,mats,HW/2+.11,H_Y0+1.42,wz,PI/2,1.04,1.22,true,true)
  addHouseWindow(house,mats,HW/2+.11,H_Y0+3.62,wz,PI/2,.96,1.10,true,true)
 }
 addHouseWindow(house,mats,-HW/2-.11,H_Y0+3.62,-3.4,-PI/2,.96,1.10,true,true)

 // Tall Red Brick Kitchen Chimney piercing the roof (y = 6.2..9.55 m) + shared smoke!
 const CH_X=-1.75,CH_Z=-3.45,CH_TOP=9.55
 addBox(house,.86,3.45,.86,mats.chimneyBrick,CH_X,7.78,CH_Z,0,0,0,1.2)
 addBox(house,1.02,.18,1.02,mats.chimneyBrick,CH_X,CH_TOP-.12,CH_Z,0,0,0,1.0)
 addCyl(house,.22,.24,.32,10,mats.iron,CH_X,CH_TOP+.08,CH_Z)
 // 4 taut tarred stays steadying Hector's brick chimney against the chop!
 const addWire=(p0,p1,rad=.014)=>{
  const curve=new T.LineCurve3(new T.Vector3(...p0),new T.Vector3(...p1))
  const m=new T.Mesh(new T.TubeGeometry(curve,4,rad,5,false),mats.iron)
  house.add(m)
 }
 addWire([CH_X-.4,CH_TOP-.35,CH_Z-.4],[-3.6,H_Y0+WALL_H+.2,-5.4])
 addWire([CH_X+.4,CH_TOP-.35,CH_Z-.4],[3.4,H_Y0+WALL_H+.2,-5.4])
 addWire([CH_X-.4,CH_TOP-.35,CH_Z+.4],[-3.6,H_Y0+WALL_H+.2,2.4])
 addWire([CH_X+.4,CH_TOP-.35,CH_Z+.4],[3.4,H_Y0+WALL_H+.2,2.4])

 // --- 4C. FRONT VERANDA / PORCH (lz = +2.8..+5.2), BELL, SIGN, ROCKING CHAIR & GERANIUMS ---
 const porch=new T.Group();porch.name='Front Veranda';house.add(porch)
 // Sloped shingled veranda awning roof (y = 4.25 -> 3.85)
 addBox(porch,HW+.45,.12,2.75,mats.roofSlate,0,H_Y0+2.56,4.08,.18,0,0,1.5)
 addBox(porch,HW+.50,.14,.14,mats.whitePaint,0,H_Y0+2.30,5.34)
 // 4 turned white veranda posts + decorative corner brackets
 for(const px of [-3.48,-1.35,1.35,3.48]){
  addBox(porch,.14,2.35,.14,mats.whitePaint,px,H_Y0+1.17,5.10,0,0,0,1)
  addBox(porch,.22,.12,.22,mats.trimGreen,px,H_Y0+.06,5.10)
  addBox(porch,.22,.10,.22,mats.trimGreen,px,H_Y0+2.28,5.10)
 }
 // Porch railings (leaving central entry stairs open between x = -1.35..+1.35)
 for(const side of [-1,1]){
  const rx=side*2.42
  addBox(porch,2.14,.08,.09,mats.whitePaint,rx,H_Y0+.86,5.10)
  addBox(porch,2.14,.06,.07,mats.whitePaint,rx,H_Y0+.16,5.10)
  for(let bxi=-.88;bxi<=.88;bxi+=.22){
   addBox(porch,.04,.68,.04,mats.whitePaint,rx+bxi,H_Y0+.51,5.10)
  }
  // Side porch railings
  addBox(porch,.09,.08,2.24,mats.whitePaint,side*3.48,H_Y0+.86,3.96)
  for(let bzi=3.0;bzi<=4.9;bzi+=.24){
   addBox(porch,.04,.68,.04,mats.whitePaint,side*3.48,H_Y0+.51,bzi)
  }
 }
 // Painted wooden veranda signboard: THE TRAVELLING FARM · IN TRANSIT - CACHE BAY
 const porchSign=new T.Mesh(
  new T.BoxGeometry(2.55,.78,.07),
  [mats.trimGreen,mats.trimGreen,mats.trimGreen,mats.trimGreen,
   new T.MeshStandardMaterial({map:makePorchSignTex(),roughness:.76}),mats.trimGreen]
 )
 porchSign.position.set(0,H_Y0+2.18,5.42)
 porch.add(porchSign)
 // Hanging Brass Porch Dinner-Bell on starboard post (interactive bell!)
 const porchBell=new T.Group();porchBell.position.set(2.52,H_Y0+1.92,5.08)
 addBox(porchBell,.08,.08,.36,mats.iron,0,.08,-.10)
 addCyl(porchBell,.07,.16,.24,14,mats.brass,0,-.12,0)
 addCyl(porchBell,.012,.012,.58,6,mats.ropeMat,0,-.46,0)
 porch.add(porchBell)
 // Slatted porch rocking chair (lashed to veranda floorboards!) + copper milk-can + red geranium pots!
 const rocker=new T.Group();rocker.position.set(-2.35,H_Y0,3.92);rocker.rotation.y=.35
 addBox(rocker,.56,.06,.52,mats.mahogany,0,.44,0)
 addBox(rocker,.56,.68,.06,mats.mahogany,0,.80,-.24,-.14,0,0)
 for(const rx of [-.24,.24]){
  addBox(rocker,.05,.44,.05,mats.mahogany,rx,.22,.20)
  addBox(rocker,.05,.44,.05,mats.mahogany,rx,.22,-.20)
  addBox(rocker,.05,.05,.82,mats.mahogany,rx,.04,0)
 }
 porch.add(rocker)
 addCyl(porch,.14,.17,.48,12,mats.milkCopper,-3.12,H_Y0+.24,4.45) // findable milk-can!
 addCyl(porch,.09,.12,.14,10,mats.milkCopper,-3.12,H_Y0+.54,4.45)
 for(const gx of [-2.45,2.45]){
  addCyl(porch,.14,.11,.22,10,mats.chimneyBrick,gx,H_Y0+.98,5.10)
  addCyl(porch,.18,.12,.16,8,mats.leafGreen,gx,H_Y0+1.14,5.10)
  for(let fi=0;fi<4;fi++){
   const fa=fi*1.57
   const fl=new T.Mesh(new T.SphereGeometry(.055,6,5),mats.geranium)
   fl.position.set(gx+cos(fa)*.09,H_Y0+1.24,5.10+sin(fa)*.09)
   porch.add(fl)
  }
 }
 // Warm veranda lantern hanging over the front steps
 b.lamp(0,H_Y0+2.10,4.78,.72,{glow:1.15})
 lights.push({x:0,y:H_Y0+2.05,z:4.78,power:11,colour:0xffcf84})

 // --- 4D. WHITE PICKET FENCE, HINGED FRONT GATE & COURIER CHEST (THE TRAVELLING FARM!) ---
 const fence=new T.Group();fence.name='Picket Fence & Post Chest';vessel.add(fence)
 const addPicketRun=(x0,z0,x1,z1)=>{
  const len=hypot(x1-x0,z1-z0),ang=Math.atan2(x1-x0,z1-z0)
  const g=new T.Group();g.position.set((x0+x1)/2,HOUSE_DECK_Y,(z0+z1)/2);g.rotation.y=ang
  addBox(g,.06,.06,len,mats.whitePaint,0,.26,0)
  addBox(g,.06,.06,len,mats.whitePaint,0,.76,0)
  const n=max(2,Math.round(len/.22))
  for(let i=0;i<=n;i++){
   const pz=-len/2+(i/n)*len
   addBox(g,.035,.94,.11,mats.whitePaint,0,.49,pz)
  }
  addBox(g,.12,1.06,.12,mats.whitePaint,0,.53,-len/2)
  addBox(g,.12,1.06,.12,mats.whitePaint,0,.53,len/2)
  fence.add(g)
 }
 // Front yard picket fence (lz = +6.95, leaving 1.6 m central walkway gate open!)
 addPicketRun(-4.85,6.95,-0.95,6.95)
 addPicketRun(0.95,6.95,4.85,6.95)
 // Half-open hinged white picket front gate
 const gate=new T.Group();gate.position.set(-.95,HOUSE_DECK_Y,6.95);gate.rotation.y=-.92
 addBox(gate,1.45,.05,.05,mats.whitePaint,.72,.28,0)
 addBox(gate,1.45,.05,.05,mats.whitePaint,.72,.74,0)
 for(let gi=1;gi<=6;gi++)addBox(gate,.09,.88,.035,mats.whitePaint,gi*.22,.48,0)
 fence.add(gate)
 // Stern backyard picket fence (where Clement fishes for pickerel!)
 addPicketRun(-4.85,-9.10,4.85,-9.10)
 // The courier’s coffer is strapped to the fence beside the front gate.
 const mbox=new T.Group();mbox.position.set(-2.65,HOUSE_DECK_Y,7.18)
 addBox(mbox,.12,1.18,.12,mats.cedarCrib,0,.59,0)
 addBox(mbox,.32,.29,.69,mats.mahogany,0,1.28,0)
 addBox(mbox,.36,.065,.71,mats.copper,0,1.45,0)
 for(const s of [-1,1]){
  addBox(mbox,.34,.36,.044,mats.brass,0,1.31,s*.293)
  for(const y of [1.2,1.36])addBox(mbox,.36,.024,.024,mats.iron,0,y,s*.293)
 }
 addBox(mbox,.087,.17,.039,mats.brass,0,1.38,.354)
 const stamp=new T.MeshStandardMaterial({map:makePostSeal(),roughness:.62})
 for(const s of [-1,1]){
  const side=new T.Mesh(new T.PlaneGeometry(.49,.23),stamp)
  side.position.set(s*.166,1.29,0);side.rotation.y=s*PI/2;mbox.add(side)
 }
 // Hinged bright red copper mail-flag!
 const mailFlag=new T.Group();mailFlag.position.set(.201,1.28,.12)
 addBox(mailFlag,.02,.28,.035,mats.redPaint,0,.14,0)
 addBox(mailFlag,.02,.10,.13,mats.redPaint,0,.24,-.06)
 mbox.add(mailFlag)
 fence.add(mbox)

 // --- 4E. ENTERABLE FARMHOUSE KITCHEN & PARLOUR INTERIOR (y = 1.56..4.22 m) ---
 const interior=new T.Group();interior.name='Farmhouse Kitchen Interior';house.add(interior)
 // Cast-iron wood cookstove directly under the brick chimney flue (lx = -1.75, lz = -3.45)
 const stove=new T.Group();stove.position.set(-1.75,H_Y0,-4.65);interior.add(stove)
 addBox(stove,1.25,.82,.78,mats.iron,0,.44,0,0,0,0,.9)
 addBox(stove,1.34,.08,.86,mats.ironRust,0,.86,0,0,0,0,.8)
 addBox(stove,.34,.22,.05,mats.ember,-.22,.46,.40) // glowing firebox grate!
 addCyl(stove,.11,.12,2.15,10,mats.iron,0,1.92,-.22) // stovepipe up into brick chimney!
 // Simmering copper pea-soup kettle + wooden ladle + rising steam wisps
 addCyl(stove,.22,.20,.26,14,mats.copper,.24,1.00,.06)
 addCyl(stove,.19,.19,.04,12,mats.soupGold,.24,1.12,.06)
 addCyl(stove,.016,.016,.44,6,mats.cedarCrib,.32,1.22,.06,.32,0,-.24)
 // Stacked birch firewood beside the stove
 for(let wi=0;wi<5;wi++)addCyl(interior,.055,.06,.56,7,mats.cedarCrib,-2.72,H_Y0+.08+wi*.09,-4.95,0,PI/2,.1*wi)

 // Oilcloth-draped kitchen table (lx = 1.25, lz = -1.45) with TWINE-TIED teacups & lashed chairs!
 const kTable=new T.Group();kTable.position.set(1.25,H_Y0,-1.45);interior.add(kTable)
 const clothMat=new T.MeshStandardMaterial({map:makeOilclothTex(),roughness:.62})
 addBox(kTable,1.48,.07,1.04,clothMat,0,.76,0)
 addBox(kTable,1.52,.18,.04,clothMat,0,.66,.51)
 addBox(kTable,1.52,.18,.04,clothMat,0,.66,-.51)
 for(const lx of [-.62,.62])for(const lz of [-.40,.40]){
  addBox(kTable,.08,.74,.08,mats.mahogany,lx,.37,lz)
  addBox(kTable,.16,.05,.16,mats.cedarCrib,lx,.025,lz) // nailed floor cleat!
 }
 // Blue enamel teapot & 3 copper cups tied with visible butcher twine to an iron eye-ring in table center!
 addCyl(kTable,.10,.13,.18,12,mats.enamelBlue,-.24,.88,-.12)
 addCyl(kTable,.04,.09,.04,10,mats.enamelBlue,-.24,.99,-.12)
 addCyl(kTable,.018,.025,.14,8,mats.enamelBlue,-.13,.92,-.12,0,0,-.66)
 addCyl(kTable,.05,.05,.04,8,mats.iron,0,.80,0) // central tie cleat
 for(const [cx,cz] of [[.36,.24],[.38,-.26],[-.42,.26]]){
  addCyl(kTable,.052,.052,.10,10,mats.enamelBlue,cx,.84,cz)
  addBox(kTable,.035,.065,.018,mats.enamelBlue,cx+.05,0.84,cz)
  const twLen=hypot(cx,cz)
  const tw=addCyl(kTable,.007,.007,twLen,5,mats.ropeMat,cx/2,.82,cz/2,PI/2,0,-Math.atan2(cx,cz))
 }
 // Two wooden kitchen chairs tucked & lashed to cleats
 for(const cz of [-.82,.82]){
  const ch=new T.Group();ch.position.set(1.25,H_Y0,-1.45+cz);ch.rotation.y=cz>0?PI:0
  addBox(ch,.44,.05,.44,mats.mahogany,0,.44,0)
  addBox(ch,.44,.52,.05,mats.mahogany,0,.72,-.20)
  for(const lx of [-.18,.18])for(const lz of [-.18,.18])addBox(ch,.045,.44,.045,mats.mahogany,lx,.22,lz)
  interior.add(ch)
 }

 // Bannock loaf & stoneware butter crock on the oilcloth kitchen table
 addCyl(kTable,.14,.16,.09,12,mats.bannockCrust,.02,.83,.22)
 addCyl(kTable,.07,.075,.11,10,mats.crockCream,-.34,.84,.08)
 // Braided oval rag rug warming the pine floorboards under the kitchen table
 const rug=new T.Mesh(new T.CylinderGeometry(1.02,1.02,.018,20),mats.rugRed)
 rug.scale.set(1.16,1,.84);rug.position.set(1.38,H_Y0+.009,-1.45);interior.add(rug)

 // Grandfather Clock lashed upright against the back-starboard parlour wall with crossed iron cargo chains!
 const clock=new T.Group();clock.position.set(2.75,H_Y0,-5.18);interior.add(clock)
 addBox(clock,.56,2.18,.38,mats.mahogany,0,1.09,0,0,0,0,.9)
 addBox(clock,.66,.12,.44,mats.mahogany,0,2.20,0,0,0,0,.8)
 addCyl(clock,.16,.16,.04,16,mats.whiteLinen,0,1.76,.20,PI/2,0,0)
 addCyl(clock,.19,.19,.025,16,mats.brass,0,1.76,.19,PI/2,0,0)
 addBox(clock,.68,.06,.44,mats.iron,0,1.34,.02,0,0,.22) // cargo lash band 1
 addBox(clock,.68,.06,.44,mats.iron,0,.72,.02,0,0,-.22) // cargo lash band 2

 // Kitchen crockery dresser / hutch along the port kitchen wall (stacked stoneware plates, jars & hanging copper pans!)
 const hutch=new T.Group();hutch.position.set(-3.26,H_Y0,-1.65);hutch.rotation.y=PI/2;interior.add(hutch)
 addBox(hutch,1.55,.86,.44,mats.mahogany,0,.43,0,0,0,0,.9)
 addBox(hutch,1.52,1.12,.26,mats.deckBoardB,0,1.42,-.09,0,0,0,1.0)
 addBox(hutch,1.58,.06,.30,mats.mahogany,0,1.32,-.07)
 addBox(hutch,1.58,.06,.30,mats.mahogany,0,1.76,-.07)
 for(const px of [-.48,-.16,.18,.48]){
  addCyl(hutch,.11,.11,.025,10,mats.crockCream,px,1.48,-.12,PI/2,0,0) // propped plates!
  addCyl(hutch,.065,.065,.18,8,mats.enamelBlue,px,1.87,-.06)         // spice & tea tins!
 }
 addBox(hutch,1.35,.04,.04,mats.iron,0,1.98,.08) // copper pot bar
 for(const px of [-.42,0,.42])addCyl(hutch,.11,.11,.03,10,mats.copper,px,1.86,.08,PI/2,0,0)

 // Framed "HOME SWEET AFLOAT" sampler on the back wall beside the kitchen door (visible on entry!)
 addBox(interior,.84,.84,.04,mats.mahogany,-1.85,H_Y0+1.78,-5.43)
 const sampler=new T.Mesh(new T.PlaneGeometry(.76,.76),new T.MeshStandardMaterial({map:makeSamplerTex(),roughness:.76}))
 sampler.position.set(-1.85,H_Y0+1.78,-5.40)
 interior.add(sampler)

 // Bolted Cellar Trapdoor in the kitchen floor ("CELLAR BOLTED - DO NOT OPEN TILL CACHE BAY")
 const trap=new T.Mesh(new T.PlaneGeometry(1.12,1.12),new T.MeshStandardMaterial({map:makeTrapdoorTex(),roughness:.84}))
 trap.rotation.x=-PI/2;trap.position.set(-.82,H_Y0+.012,-1.10)
 interior.add(trap)
 addBox(interior,1.06,.05,.09,mats.iron,-.82,H_Y0+.03,-1.10) // heavy iron locking bar!
 // Warm kitchen interior lamp glow
 b.lamp(.15,H_Y0+2.36,-1.45,.75,{glow:1.15})
 lights.push({x:.15,y:H_Y0+2.32,z:-1.45,power:13,colour:0xffcf80})

 // --- 4F. BACKYARD DECK PROPS (CHICKEN COOP, RAIN BARREL, FISHING POLE & FLAPPING CLOTHESLINE!) ---
 // Slatted chicken coop with 2 sitting hens on starboard stern yard
 const coop=new T.Group();coop.position.set(3.25,HOUSE_DECK_Y,-7.25);coop.rotation.y=-.25;vessel.add(coop)
 addBox(coop,1.35,.92,.95,mats.deckBoardB,0,.46,0,0,0,0,1.1)
 addBox(coop,1.52,.08,1.12,mats.roofSlate,0,.98,0,.18,0,0,1.1)
 for(let ci=-.52;ci<=.52;ci+=.16)addBox(coop,.035,.64,.035,mats.cedarCrib,ci,.46,.49)
 if(has('hen'))for(const [hx,hyaw] of [[-.24,.45],[.26,-.35]]){
  const h=single('hen',{close:true})
  h.position.set(hx,.08,.12);h.rotation.y=hyaw;h.scale.setScalar(.86);coop.add(h)
 }
 // Wooden rainwater barrel + bucket beside the back steps
 addCyl(vessel,.34,.31,.88,12,mats.deckBoardC,-2.45,HOUSE_DECK_Y+.44,-6.15)
 addCyl(vessel,.35,.35,.05,12,mats.iron,-2.45,HOUSE_DECK_Y+.72,-6.15)
 addCyl(vessel,.35,.35,.05,12,mats.iron,-2.45,HOUSE_DECK_Y+.22,-6.15)
 // Clement's bamboo cane fishing pole propped over the stern picket fence with taut line!
 addCyl(vessel,.015,.032,3.45,7,mats.cedarCrib,-2.55,HOUSE_DECK_Y+1.45,-9.85,-1.05,0,0)
 addWire([-2.55,HOUSE_DECK_Y+2.30,-11.35],[-2.55,-.05,-12.15],.008)

 // FLAPPING CLOTHESLINE (from upstairs dormer out to tall cedar stern pole — catches the wind like a sail!)
 const poleX=-4.85,poleZ=-8.45,poleTopY=HOUSE_DECK_Y+4.35
 addCyl(vessel,.07,.10,4.45,8,mats.cedarCrib,poleX,HOUSE_DECK_Y+2.22,poleZ)
 addBox(vessel,.42,.09,.09,mats.cedarCrib,poleX,poleTopY-.15,poleZ)
 const clA=[-3.35,H_Y0+4.55,-0.55],clB=[poleX,poleTopY-.12,poleZ],clDip=.48
 const clPts=hang(clA,clB,clDip,18)
 const clMesh=new T.Mesh(ropeGeometry(clPts,.022,7),mats.ropeMat)
 clMesh.castShadow=true;vessel.add(clMesh)
 const clCurve={getPoint:u=>new T.Vector3(clA[0]+(clB[0]-clA[0])*u,clA[1]+(clB[1]-clA[1])*u-4*clDip*u*(1-u),clA[2]+(clB[2]-clA[2])*u)}

 // 7 colourful billowing laundry garments hanging along the clothesline!
 const quiltMat=new T.MeshStandardMaterial({map:makeQuiltTex(),roughness:.88,side:T.DoubleSide})
 const laundrySpecs=[
  {u:.16,w:.72,h:.98,mat:mats.redPaint,unionSuit:true}, // long red wool union suit!
  {u:.33,w:1.18,h:1.26,mat:quiltMat},                   // big patchwork quilt!
  {u:.49,w:.68,h:.86,mat:mats.blueLinen},               // blue gingham apron
  {u:.62,w:.84,h:1.05,mat:mats.whiteLinen},             // white bedsheet
  {u:.75,w:.52,h:.66,mat:mats.whiteLinen},              // pillowcase
  {u:.86,w:.58,h:.72,mat:mats.blueLinen},               // work shirt
  {u:.94,w:.24,h:.46,mat:mats.redPaint}                 // red wool sock
 ]
 const laundryItems=[]
 for(let i=0;i<laundrySpecs.length;i++){
  const sp=laundrySpecs[i]
  const p=clCurve.getPoint(sp.u)
  const g=new T.Group();g.position.copy(p)
  const baseYaw=Math.atan2(clB[0]-clA[0],clB[2]-clA[2])+PI/2
  g.rotation.y=baseYaw
  if(sp.unionSuit){
   // Distinct red union-suit torso + two sleeves + two legs!
   const torso=new T.Mesh(new T.PlaneGeometry(.46,.56),sp.mat);torso.position.set(0,-.28,0);g.add(torso)
   const armL=new T.Mesh(new T.PlaneGeometry(.34,.15),sp.mat);armL.position.set(-.34,-.18,0);armL.rotation.z=.38;g.add(armL)
   const armR=new T.Mesh(new T.PlaneGeometry(.34,.15),sp.mat);armR.position.set(.34,-.18,0);armR.rotation.z=-.38;g.add(armR)
   const legL=new T.Mesh(new T.PlaneGeometry(.17,.44),sp.mat);legL.position.set(-.13,-.74,0);g.add(legL)
   const legR=new T.Mesh(new T.PlaneGeometry(.17,.44),sp.mat);legR.position.set(.13,-.74,0);g.add(legR)
  }else{
   const cloth=new T.Mesh(new T.PlaneGeometry(sp.w,sp.h),sp.mat)
   cloth.position.set(0,-sp.h/2,0)
   cloth.castShadow=true
   g.add(cloth)
  }
  vessel.add(g)
  laundryItems.push({g,ph:i*1.15,baseYaw})
 }

 // ==========================================================================
 // 5. TAUT 3-STRAND HEMP TOWLINE + Y-BRIDLE + BITT COILS (src/cordage.js!)
 // ==========================================================================
 const bridleApex=[0,HOUSE_DECK_Y+.60,10.55]
 const tugBittPt=[0,HOUSE_TUG_Y+.46,HOUSE_TUG_Z-3.65]
 const towLine=new T.Mesh(ropeGeometry(hang(bridleApex,tugBittPt,.46,20),.072,8),mats.ropeMat)
 towLine.castShadow=true;vessel.add(towLine)
 // Y-bridle hawsers running from bridle apex straight to both bow timberheads (bx=±0.55, z=9.05) + tight coiled turns!
 for(const bx of [-.55,.55]){
  const br=new T.Mesh(ropeGeometry(hang([bx,HOUSE_DECK_Y+.68,9.05],bridleApex,.08,10),.058,7),mats.ropeMat)
  br.castShadow=true;vessel.add(br)
  vessel.add(new T.Mesh(ropeGeometry(turns(bx,HOUSE_DECK_Y+.34,9.05,.20,.036,3.5),.036,6),mats.ropeMat))
 }
 vessel.add(new T.Mesh(ropeGeometry(turns(0,HOUSE_TUG_Y+.18,HOUSE_TUG_Z-3.65,.18,.040,4.0),.040,6),mats.ropeMat))

 // ==========================================================================
 // 6. DWARVEN FORGE LAUNCH "LA PETITE PUISSANCE" (lz = +16.6..+25.4)
 // ==========================================================================
 const tug=new T.Group();tug.name='Forge Launch La Petite Puissance'
 tug.position.set(0,0,HOUSE_TUG_Z)
 tug.rotation.x=-.045 // straining slightly bow-up under the 16-ton tow!
 vessel.add(tug)

 // Tapered dark-green hull + red-oxide bottom + white sheer rub-rail
 addBox(tug,HOUSE_TUG_W,.86,5.6,mats.tugGreen,0,.38,-.4,0,0,0,1.4)
 addBox(tug,HOUSE_TUG_W+.08,.48,5.5,mats.tugOxide,0,-.22,-.4,0,0,0,1.4)
 // Tapered pointed bow (+Z) & rounded counter stern (-Z)
 addCyl(tug,.20,HOUSE_TUG_W*.52,2.6,6,mats.tugGreen,0,.40,3.35,PI/2,PI/6,0)
 addCyl(tug,.16,HOUSE_TUG_W*.50,2.5,6,mats.tugOxide,0,-.18,3.25,PI/2,PI/6,0)
 addCyl(tug,HOUSE_TUG_W*.48,HOUSE_TUG_W*.44,1.25,10,mats.tugGreen,0,.32,-3.35)
 addBox(tug,HOUSE_TUG_W+.18,.12,5.8,mats.brass,0,.78,-.4) // gleaming brass rub-rail!
 // Wooden launch deck fitted neatly inside hull sheer (top y = HOUSE_TUG_Y = 0.88)
 addBox(tug,HOUSE_TUG_W-.26,.08,5.55,mats.deckBoardA,0,HOUSE_TUG_Y-.04,-.40,0,0,0,1.3)
 addCyl(tug,.22,HOUSE_TUG_W*.46,.08,6,mats.deckBoardA,0,HOUSE_TUG_Y-.04,3.18,0,PI/6,0)
 // Coiled bow rope fender & sturdy stern towing-bitt (lz = -3.65 -> world +17.35)
 addCyl(tug,.36,.36,.24,12,mats.ropeMat,0,.62,4.45,PI/2,0,0)
 addCyl(tug,.16,.18,.82,10,mats.tarTimber,0,HOUSE_TUG_Y+.36,-3.65)
 addBox(tug,.62,.14,.16,mats.iron,0,HOUSE_TUG_Y+.58,-3.65)

 // Varnished mahogany forward wheelhouse canopy + spoked brass helm wheel + nav sidelights!
 const cabin=new T.Group();cabin.position.set(0,HOUSE_TUG_Y,1.25);tug.add(cabin)
 addBox(cabin,2.15,.92,2.25,mats.mahogany,0,.46,0,0,0,0,1.0)
 addBox(cabin,2.35,.10,2.55,mats.whitePaint,0,2.08,0,0,0,0,1.2)
 for(const px of [-.98,.98])for(const pz of [-1.02,1.02]){
  addBox(cabin,.09,1.18,.09,mats.mahogany,px,1.48,pz)
 }
 // Spoked brass helm wheel & compass
 addCyl(cabin,.08,.10,.88,10,mats.mahogany,0,.46,.55)
 addCyl(cabin,.36,.36,.04,14,mats.brass,0,.92,.44,PI/2,0,0)
 addCyl(cabin,.05,.05,.86,8,mats.brass,.65,.46,.35)
 addCyl(cabin,.14,.14,.08,12,mats.brass,.65,.94,.35)
 // Port (red) & Starboard (green) mahogany navigation light-boards with recessed glass lenses
 for(const [sx,mat] of [[1,mats.redNav],[-1,mats.greenNav]]){
  addBox(cabin,.08,.24,.36,mats.mahogany,sx*1.12,1.94,.58)
  addBox(cabin,.14,.05,.36,mats.mahogany,sx*1.16,2.05,.58)
  addBox(cabin,.14,.05,.36,mats.mahogany,sx*1.16,1.83,.58)
  addCyl(cabin,.055,.055,.12,10,mat,sx*1.17,1.94,.66)
 }

 // Archie's dwarven forge launch. A squat, stone-lined hearth feeds a
 // faceted copper pot. Four gold split peaks bind the flue to the crown.
 const forge=new T.Group();forge.position.set(0,HOUSE_TUG_Y,-1.45);tug.add(forge)
 addCyl(forge,.82,.91,.56,8,mats.graniteBallast,0,.28,0)
 addCyl(forge,.64,.79,1.17,8,mats.copper,0,1.1,0)
 addCyl(forge,.31,.66,.34,8,mats.iron,0,1.82,0)
 for(const [h,r] of [[.52,.83],[1.62,.7],[1.99,.36],[3.4,.48]])
  addCyl(forge,r,r,.092,8,mats.brass,0,h,0)
 for(let i=0;i<4;i++){
  const facet=new T.Group();facet.rotation.y=PI*(.25+.5*i);forge.add(facet)
  addBox(facet,.34,.21,.066,mats.ember,0,.27,.816)
  for(const s of [-1,1])for(const d of [-1,1])
   addBox(facet,.046,.42,.092,mats.brass,s*.108,1.09+d*.162,.687,-.12,0,s*d*.58)
  addBox(facet,.052,.62,.084,mats.brass,0,1.09,.69,-.12)
  addBox(facet,.12,1.38,.12,mats.iron,.45,1.07,.58,-.11)
 }
 addCyl(forge,.38,.31,1.46,8,mats.copper,0,2.7,0)
 addCyl(forge,.21,.46,.25,8,mats.iron,0,3.57,0)
 addCyl(forge,.066,.085,.77,8,mats.brass,.41,2.42,.15)
 const whistlePuff=new T.Mesh(new T.SphereGeometry(.48,10,8),mats.whistleSteam)
 whistlePuff.position.set(.41,3.12,.15)
 forge.add(whistlePuff)

 // Nameboards ("LA PETITE PUISSANCE") on both flanks of the steam launch
 const tugNameMat=new T.MeshStandardMaterial({map:makeTugNameTex(),roughness:.66})
 for(const sx of [-1,1]){
  const nb=new T.Mesh(new T.PlaneGeometry(2.85,.44),tugNameMat)
  nb.position.set(sx*(HOUSE_TUG_W/2+.02),.64,-.25);nb.rotation.y=sx*PI/2
  tug.add(nb)
 }
 // Rotating brass stern propeller / paddle-wash wheel behind the tug
 const sternWheel=new T.Group();sternWheel.position.set(0,.28,-4.05);tug.add(sternWheel)
 addCyl(sternWheel,.08,.08,1.95,8,mats.iron,0,0,0,0,0,PI/2)
 for(let bi=0;bi<8;bi++){
  const a=bi*(PI/4)
  addBox(sternWheel,1.82,.05,.32,mats.tarTimber,0,sin(a)*.52,cos(a)*.52,-a,0,0)
 }
 // Tug masthead warm steaming lantern
 b.lamp(0,HOUSE_TUG_Y+2.45,HOUSE_TUG_Z+2.15,.68,{glow:1.15})
 lights.push({x:0,y:HOUSE_TUG_Y+2.45,z:HOUSE_TUG_Z+2.15,power:9,colour:0xffe2a4})

 // ==========================================================================
 // 7. SHARED CHIMNEY SMOKE (TUG COAL STACK + FARMHOUSE RED BRICK CHIMNEY!)
 // ==========================================================================
 if(kit.chimneys){
  // 1. Cozy kitchen woodsmoke curling steadily from the farmhouse's red brick chimney!
  kit.chimneys.push({x:CH_X,y:CH_TOP+.22,z:CH_Z,r:.34,stoked:true})
  // 2. Heroic stoked coal smoke pouring out of La Petite Puissance's tall stack ahead!
  kit.chimneys.push({x:0,y:HOUSE_TUG_Y+3.71,z:HOUSE_TUG_Z-1.45,r:.42,stoked:true})
 }

 // ==========================================================================
 // 8. LIVE MOVING WAKE FOAM & BOW WAVE (TUG + SCOW!)
 // ==========================================================================
 const wakeGroup=new T.Group();wakeGroup.name='Moving Wake & Bow Spray';vessel.add(wakeGroup)
 const wakePuffs=[]
 const wakeGeo=new T.PlaneGeometry(1,1)
 // Tug bow V-spray + churning stern wash + scow bow wave + twin trailing wake plumes!
 const wakeSpecs=[
  // Tug bow & stern wash
  {x:-1.3,z:24.8,sx:1.8,sz:2.6,ph:.0},{x:1.3,z:24.8,sx:1.8,sz:2.6,ph:.4},
  {x:0,z:16.2,sx:2.6,sz:3.4,ph:.2},{x:-.9,z:13.8,sx:2.2,sz:3.6,ph:.6},{x:.9,z:13.8,sx:2.2,sz:3.6,ph:.9},
  // Scow bow froth
  {x:-3.4,z:10.1,sx:2.4,sz:2.2,ph:.1},{x:0,z:10.3,sx:3.2,sz:2.0,ph:.5},{x:3.4,z:10.1,sx:2.4,sz:2.2,ph:.8},
  // Scow side hull water-line lace
  {x:-5.9,z:4.2,sx:1.2,sz:4.6,ph:.3},{x:5.9,z:4.2,sx:1.2,sz:4.6,ph:.7},
  {x:-5.9,z:-4.2,sx:1.3,sz:5.0,ph:.2},{x:5.9,z:-4.2,sx:1.3,sz:5.0,ph:.6},
  // Trailing wake froth streaks aft of the farmhouse scow
  {x:-3.0,z:-11.6,sx:2.4,sz:4.6,ph:.0},{x:0,z:-12.2,sx:3.0,sz:5.2,ph:.35},{x:3.0,z:-11.6,sx:2.4,sz:4.6,ph:.7},
  {x:-3.9,z:-16.2,sx:2.8,sz:5.6,ph:.15},{x:0,z:-17.2,sx:3.2,sz:6.0,ph:.55},{x:3.9,z:-16.2,sx:2.8,sz:5.6,ph:.85}
 ]
 for(const ws of wakeSpecs){
  const m=new T.Mesh(wakeGeo,mats.foam)
  m.rotation.x=-PI/2
  m.position.set(ws.x,.04,ws.z)
  m.scale.set(ws.sx,ws.sz,1)
  wakeGroup.add(m)
  wakePuffs.push({m,ws})
 }

 // ==========================================================================
 // 9. LIVE ANIMATION TICK (CLOTHESLINE BILLOW, STERN-WHEEL, BELL, WHISTLE, WAKE)
 // ==========================================================================
 const disposeList=[clapTex,wakeGeo,stamp.map,stamp]
 onKitClose(kit,()=>{
  for(const d of disposeList)d?.dispose?.()
  for(const m of Object.values(mats))if(m?.dispose)m.dispose()
 })

 return {
  update({t,g}){
   const wTime=g?.w?.time??t
   const pose=houseBargePose(wTime,g?.w?.province?.sites?.state)
   const steamBoost=pose.steaming?1.85:1.0

   // 1. Tug stern paddle-wheel churning steadily
   sternWheel.rotation.x=t*5.4*steamBoost

   // 2. Billowing clothesline garments snapping in the lake breeze (extra taut during fullSteam!)
   for(const it of laundryItems){
    const sway=.28*steamBoost+.18*sin(t*3.1+it.ph)+.08*sin(t*6.4+it.ph*1.7)
    it.g.rotation.x=sway
    it.g.rotation.z=.09*sin(t*2.4+it.ph)
   }

   // 3. Porch brass dinner-bell & post chest flag gentle heave + active ring during fullSteam
   porchBell.rotation.z=pose.steaming?.32*sin(t*14.0):.04*sin(t*1.8)
   mailFlag.rotation.x=pose.steaming?0:(.12+.06*sin(t*1.3))

   // 4. Live white whistle-steam burst from La Petite Puissance when saluting!
   if(pose.steaming){
    const p=(t*1.8)%1
    mats.whistleSteam.opacity=.72*(1-p)
    whistlePuff.scale.setScalar(.55+p*2.6)
    whistlePuff.position.y=2.95+p*2.8
   }else{
    mats.whistleSteam.opacity=0
   }

   // 5. Animated sliding wake foam puffs
   for(const {m,ws} of wakePuffs){
    const cyc=((t*.55*steamBoost+ws.ph)%1)
    m.position.z=ws.z-cyc*2.2
    const sc=.86+.26*sin(cyc*PI)
    m.scale.set(ws.sx*sc,ws.sz*(.92+.18*steamBoost),1)
   }
  }
 }
}

registerProp(HOUSE_BARGE_ID,buildHouseBarge)

// Batched <= 3 draw distant stand-in so passing galleys spot the two-storey farmhouse,
// steep gable roof, tall brick chimney, picket fence, colourful laundry & steam launch at 1.2 km!
export function distantHouseBarge(m,s){
 if(s.id!==HOUSE_BARGE_ID)return
 // Timber scow hull
 m.box('oak',0x4c3b2a,0,0,0,HOUSE_SCOW_W,1.15,HOUSE_SCOW_L)
 // Two-storey cream clapboard farmhouse body + veranda roof
 m.box('plain',0xe2dbc8,0,1.56,-1.4,7.4,4.45,8.4)
 m.box('plain',0x3d3b38,0,5.95,-1.4,8.2,2.15,9.0)
 m.box('plain',0x3d3b38,0,3.90,4.0,7.8,.45,2.7)
 // Tall red brick kitchen chimney
 m.box('plain',0x8d3a2c,-1.75,6.4,-3.45,.95,3.2,.95)
 // White picket fence & red laundry quilt accent
 m.box('plain',0xeeeae0,0,1.08,6.95,9.6,.9,.22)
 m.box('plain',0xa62e26,-4.0,3.4,-4.2,.35,1.4,3.6)
 // Straining dark-green steam launch & copper forge ahead on towline
 m.box('oak',0x224636,0,.10,HOUSE_TUG_Z,3.4,1.1,8.6)
 m.box('plain',0x58301c,0,1.1,HOUSE_TUG_Z+1.2,2.2,1.6,2.2)
 m.round('plain',0xa25332,0,.88,HOUSE_TUG_Z-1.45,.88,1.9,.59,8)
 m.round('plain',0xc6924a,0,2.78,HOUSE_TUG_Z-1.45,.31,1.7,.43,8)
}
