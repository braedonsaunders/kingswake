// Bespoke PBR props for Plain Batch 5 of the One-Metre Test upgrades (yearArt.js / stopArt.js standard).
// All materials & base textures are cached singletons in stopArt.js so each upgraded stop stays
// strictly within <= +3 draw calls and <= +0.1 ms, WebGL + WebGPU compatible.
import * as T from 'three'
import {
 addPart,mergeParts,beamGeo,onKitClose,
 sharedMetalMaterial,sharedTimberMaterial,addSculptedSmeltPart,
 makeGraniteInstanced
} from './stopArt.js'

const {PI,sin,cos,max,min}=Math

// -- 1. Scarecrow Conference Ballot Tin (the-scarecrow-conference) -----------
// Square-hewn weathered cedar ballot pedestal stump crowned with a slotted
// galvanized-copper & brass-padlocked parliamentary ballot box, wooden tray
// brimming with smooth river voting pebbles, clerk's tally sheet & straw hat.
// (3 draws total.)
export function scarecrowBallotTin(m,far,kit,pr){
 if(far||!kit){
  m.box('oak',0x6c5640,0,0.38,0,0.48,0.76,0.44)
  m.box('plain',0xa6afb6,0,0.92,0,0.32,0.30,0.24)
  return
 }
 const host=new T.Group()
 host.name='Scarecrow ballot copper'
 host.position.set(m.x,m.y,m.z)
 host.rotation.y=0
 kit.root.add(host)

 const disposables=[]

 // 1. Grounding river stones at the pedestal foot + 14 smooth voting pebbles in the wooden tray (1 draw).
 const stones=[
  {x:-0.36,y:0.08,z: 0.22,sx:0.22,sy:0.15,sz:0.20,ry:0.42,rx:0.03,rz:-0.02},
  {x: 0.38,y:0.07,z: 0.18,sx:0.20,sy:0.14,sz:0.18,ry:1.85,rx:-0.02,rz:0.03},
  {x: 0.04,y:0.06,z:-0.32,sx:0.24,sy:0.13,sz:0.20,ry:2.70,rx:0.02,rz:0.02}
 ]
 // Smooth river voting pebbles heaped inside the left-side pebble tray on the pedestal top (y = 0.78 m)!
 for(let i=0;i<14;i++){
  const a=i*2.39996,r=0.015+Math.sqrt(i/14)*0.075
  stones.push({
   x:-0.26+cos(a)*r,y:0.785+(i%3)*0.008,z:0.06+sin(a)*r,
   sx:0.022+(i%3)*0.004,sy:0.013,sz:0.019+(i%2)*0.004,
   ry:a,rx:0.1*(i%3-1),rz:0.08*(i%2?-1:1)
  })
 }
 const granite=makeGraniteInstanced(stones,{seed:751,detail:2,castShadow:false,name:'Ballot voting pebbles'})
 const tc=new T.Color()
 for(let i=0;i<stones.length;i++){
  tc.setHex(i<3?0xc8c0b6:(i%3===0?0xe2dbd0:(i%3===1?0xbeb7ad:0xd4ccc1)))
  granite.setColorAt(i,tc)
 }
 if(granite.instanceColor)granite.instanceColor.needsUpdate=true
 host.add(granite)

 // 2. Weathered cedar ballot pedestal, diagonal knee-braces, wooden pebble tray, tally sheet & straw hat (1 draw).
 const wParts=[]
 const damp=(_,py)=>0.74+0.26*min(1,max(0,py/0.50))
 // Heavy squared weathered-cedar pedestal post & base sill.
 const post=new T.CylinderGeometry(0.16,0.19,0.74,10)
 post.translate(0,0.37,0)
 addPart(wParts,post,0x67523d,damp)
 // Thick planked pedestal tabletop (0.78 x 0.48 m at y = 0.74 m) with twin diagonal support struts.
 const cap=new T.BoxGeometry(0.80,0.062,0.50)
 cap.translate(0,0.74,0)
 addPart(wParts,cap,0x82684b)
 for(const s of [-1,1]){
  addPart(wParts,beamGeo([s*0.12,0.42,0],[s*0.32,0.72,0],0.032,0.028,6),0x5f4b37)
 }
 // Shallow wooden pebble-voting tray resting on the left side of the pedestal cap (x = -0.26, z = 0.06).
 const trBot=new T.BoxGeometry(0.22,0.016,0.20)
 trBot.translate(-0.26,0.778,0.06)
 addPart(wParts,trBot,0x73593e)
 for(const s of [-1,1]){
  const wZ=new T.BoxGeometry(0.22,0.036,0.016); wZ.translate(-0.26,0.795,0.06+s*0.095); addPart(wParts,wZ,0x8c6f4f)
  const wX=new T.BoxGeometry(0.016,0.036,0.20); wX.translate(-0.26+s*0.105,0.795,0.06); addPart(wParts,wX,0x8c6f4f)
 }
 // Clerk's cream parliamentary tally sheet & cedar pencil on the right side of the pedestal (x = 0.27, z = 0.08)!
 const sheet=new T.BoxGeometry(0.18,0.008,0.23)
 sheet.rotateY(-0.18); sheet.translate(0.27,0.776,0.08)
 addPart(wParts,sheet,0xeee4ca)
 const pencil=new T.CylinderGeometry(0.006,0.006,0.16,6)
 pencil.rotateZ(PI/2); pencil.rotateY(0.32); pencil.translate(0.28,0.785,0.15)
 addPart(wParts,pencil,0xc89a56)
 // Woven straw delegate's hat perched jauntily on the back-left corner of the pedestal!
 const brim=new T.CylinderGeometry(0.16,0.175,0.014,18)
 brim.rotateX(0.12); brim.rotateZ(0.16); brim.translate(-0.24,0.82,-0.16)
 addPart(wParts,brim,0xdac07b)
 const crown=new T.CylinderGeometry(0.088,0.102,0.11,16)
 crown.rotateX(0.12); crown.rotateZ(0.16); crown.translate(-0.25,0.875,-0.16)
 addPart(wParts,crown,0xd1b36b)
 const band=new T.CylinderGeometry(0.103,0.105,0.024,16)
 band.rotateX(0.12); band.rotateZ(0.16); band.translate(-0.245,0.835,-0.16)
 addPart(wParts,band,0x2e4a38)

 // 3. Slotted galvanized-copper & brass-padlocked parliamentary ballot box + brass paper weight (1 draw).
 const mParts=[]
 const copper=0xb2bac0,tinHi=0xc7cfd4,brass=0xc29e4a,iron=0x2a2c30
 const bx=0.02,by=0.772,bz=0.00
 // Main riveted galvanized-copper ballot box body (0.30 x 0.28 x 0.24 m).
 const body=new T.BoxGeometry(0.30,0.27,0.24)
 body.translate(bx,by+0.135,bz)
 addPart(mParts,body,copper)
 // Corner vertical folded seam beads on all 4 vertical edges.
 for(const sx of [-1,1])for(const sz of [-1,1]){
  const seam=new T.BoxGeometry(0.016,0.274,0.016)
  seam.translate(bx+sx*0.15,by+0.135,bz+sz*0.12)
  addPart(mParts,seam,tinHi)
 }
 // Overhanging hinged galvanized-copper lid with rolled drip-lip!
 const lid=new T.BoxGeometry(0.325,0.036,0.265)
 lid.translate(bx,by+0.285,bz)
 addPart(mParts,lid,tinHi)
 // Raised dull-brass slot escutcheon frame & dark recessed horizontal voting slot centered on top of the lid!
 const esc=new T.BoxGeometry(0.165,0.016,0.068)
 esc.translate(bx,by+0.308,bz)
 addPart(mParts,esc,brass)
 const slot=new T.BoxGeometry(0.125,0.018,0.024)
 slot.translate(bx,by+0.310,bz)
 addPart(mParts,slot,0x17181b)
 // Twin side wire-loop carrying handles.
 for(const s of [-1,1]){
  const h=new T.TorusGeometry(0.042,0.007,6,12,PI)
  h.rotateY(PI/2); h.rotateZ(s*0.6); h.translate(bx+s*0.16,by+0.17,bz)
  addPart(mParts,h,0x55595e)
 }
 // Forged dull-brass front locking hasp & hanging brass parliamentary padlock facing the voter (+Z)!
 const hasp=new T.BoxGeometry(0.036,0.095,0.014)
 hasp.translate(bx,by+0.235,bz+0.132)
 addPart(mParts,hasp,brass)
 const lockBody=new T.BoxGeometry(0.056,0.064,0.024)
 lockBody.translate(bx,by+0.155,bz+0.144)
 addPart(mParts,lockBody,brass)
 const shackle=new T.TorusGeometry(0.020,0.006,6,12,PI)
 shackle.translate(bx,by+0.192,bz+0.144)
 addPart(mParts,shackle,iron)
 // Turned brass paperweight holding down the clerk's tally sheet on the right!
 const weight=new T.CylinderGeometry(0.024,0.028,0.036,12)
 weight.translate(0.29,0.798,0.02)
 addPart(mParts,weight,brass)

 const woodGeo=mergeParts(wParts)
 const metalGeo=mergeParts(mParts)
 disposables.push(woodGeo,metalGeo)

 const woodMesh=new T.Mesh(woodGeo,sharedTimberMaterial())
 woodMesh.castShadow=false; woodMesh.receiveShadow=true
 host.add(woodMesh)

 const metalMesh=new T.Mesh(metalGeo,sharedMetalMaterial())
 metalMesh.castShadow=false; metalMesh.receiveShadow=true
 host.add(metalMesh)

 onKitClose(kit,()=>{
  host.removeFromParent()
  granite.dispose()
  for(const d of disposables)d.dispose()
 })
}

// -- 2. Lost Mile Survey Chain & Stakes (the-lost-mile) ----------------------
// Authentic 1898 Dominion Land Survey Gunter's brass measuring chain stretched
// taut with 10-link brass tally tags between twin red-and-white painted range
// stakes braced in granite collars, flanked by iron chaining pins, cedar field
// chest, open township notebook, spare coiled chain & brass plumb bob. (3 draws.)
export function surveyChainStakes(m,far,kit,pr){
 if(far||!kit){
  m.beam('plain',0xa62c22,[-1.15,0,0],[-1.15,1.35,0],0.038,0.034)
  m.beam('plain',0xa62c22,[ 1.15,0,0],[ 1.15,1.35,0],0.038,0.034)
  return
 }
 const host=new T.Group()
 host.name='Survey chain stakes'
 host.position.set(m.x,m.y,m.z)
 host.rotation.y=m.a||0
 kit.root.add(host)

 const disposables=[]

 // 1. Twin 3-stone Dominion Survey granite cairn collars bracing both stakes (1 draw).
 const stones=[]
 for(const sx of [-1.15,1.15]){
  for(let i=0;i<3;i++){
   const a=i*PI*2/3+sx*0.5
   stones.push({
    x:sx+cos(a)*0.22,y:0.09,z:sin(a)*0.20,
    sx:0.22+(i%2)*0.04,sy:0.16,sz:0.20,
    ry:a+0.4,rx:0.04,rz:-0.03
   })
  }
 }
 const granite=makeGraniteInstanced(stones,{seed:757,detail:3,castShadow:false,name:'Survey stake cairns'})
 host.add(granite)

 // 2. Red-and-white painted survey range stakes, fluttering red rag, cedar field chest & open notebook (1 draw).
 const wParts=[]
 const red=0xa82d22,white=0xe8e0cc
 // Twin 1.38 m Dominion Survey range stakes painted in crisp alternating 1-foot red & white bands!
 for(const sx of [-1.15,1.15]){
  for(let b=0;b<5;b++){
   const seg=new T.CylinderGeometry(0.030,0.032,0.265,12)
   seg.translate(sx,0.14+b*0.265,0)
   addPart(wParts,seg,b%2?white:red)
  }
 }
 // Fluttering faded red calico sighting rag tied near the top of the left range stake!
 const ragGeo=new T.BoxGeometry(0.28,0.095,0.010,10,3,1)
 const rp=ragGeo.attributes.position
 for(let k=0;k<rp.count;k++){
  const u=(rp.getX(k)+0.14)/0.28
  const droop=-0.135*u*u-0.025*u
  const flutter=sin(u*PI*2.2)*0.032*u
  rp.setXYZ(k,-1.13+u*0.26,1.25+rp.getY(k)*(1-0.42*u)+droop,rp.getZ(k)+flutter)
 }
 ragGeo.computeVertexNormals()
 addPart(wParts,ragGeo,0xb23226)

 // Weathered cedar surveyor's field-book chest resting beside the left cairn (x = -0.58, z = 0.34).
 const cx=-0.58,cz=0.34
 const chest=new T.BoxGeometry(0.46,0.24,0.32)
 chest.rotateY(0.24); chest.translate(cx,0.12,cz)
 addPart(wParts,chest,0x73563a)
 // Open cream township survey notebook ("MILE 14 / MILE 16") resting flat atop the field chest!
 const bookL=new T.BoxGeometry(0.14,0.018,0.20)
 bookL.rotateY(0.24); bookL.translate(cx-0.075,0.252,cz+0.02)
 addPart(wParts,bookL,0xf0e6cc)
 const bookR=new T.BoxGeometry(0.14,0.018,0.20)
 bookR.rotateY(0.24); bookR.translate(cx+0.072,0.252,cz-0.016)
 addPart(wParts,bookR,0xeae0c4)
 // Wooden folding carpenter/surveyor rule lying beside the notebook.
 const rule=new T.BoxGeometry(0.24,0.012,0.032)
 rule.rotateY(-0.35); rule.translate(cx+0.04,0.248,cz+0.12)
 addPart(wParts,rule,0xcda55f)

 // 3. Taut 1898 Gunter's brass survey chain with brass 10-link tally tags, iron chaining pins & plumb bob (1 draw).
 const mParts=[]
 const brass=0xc8a34c,brassHi=0xdeb95e,iron=0x393c40,redTip=0xa83226
 // Iron stake tips & forged collar rings at y = 0.78 m on both stakes.
 for(const sx of [-1.15,1.15]){
  const col=new T.TorusGeometry(0.036,0.008,6,14)
  col.rotateX(PI/2); col.translate(sx,0.78,0)
  addPart(mParts,col,iron)
  // Heavy brass surveyor's D-ring pulling handle hooked over each stake!
  const dRing=new T.TorusGeometry(0.056,0.010,7,14)
  dRing.translate(sx+(sx<0?0.06:-0.06),0.78,0)
  addPart(mParts,dRing,brassHi)
 }
 // 26 linked oval dull-brass Gunter's chain links stretching across the 2.18 m gap with subtle catenary sag!
 const nLinks=26
 for(let i=0;i<nLinks;i++){
  const u=(i+0.5)/nLinks
  const lx=-1.04+u*2.08
  const sag=-0.095*sin(u*PI)
  const ly=0.78+sag
  const link=new T.TorusGeometry(0.042,0.0085,6,12)
  link.scale(1.22,0.62,1.0)
  if(i%2===1)link.rotateX(PI/2)
  link.translate(lx,ly,0)
  addPart(mParts,link,i%5===0?brassHi:brass)
 }
 // Two distinctive notched brass 10-link tally tags hanging from the chain at 1/3 and 2/3 span!
 for(const u of [0.32,0.68]){
  const tx=-1.04+u*2.08
  const ty=0.78-0.095*sin(u*PI)-0.055
  const tag=new T.BoxGeometry(0.042,0.068,0.008)
  tag.translate(tx,ty,0)
  addPart(mParts,tag,brassHi)
 }
 // Bundle of 5 forged-iron surveyor's chaining pins jabbed cleanly into the turf beside the right stake!
 for(let p=0;p<5;p++){
  const px=0.82+p*0.065,pz=0.22+(p%2)*0.07
  addPart(mParts,beamGeo([px,0.00,pz],[px+0.02,0.44,pz-0.02],0.006,0.006,6),iron)
  const eye=new T.TorusGeometry(0.024,0.006,5,10)
  eye.translate(px+0.02,0.46,pz-0.02)
  addPart(mParts,eye,redTip)
 }
 // Coiled spare brass chain & turned conical brass plumb bob resting on the cedar field chest!
 for(let r=0;r<3;r++){
  const cRing=new T.TorusGeometry(0.068-r*0.014,0.009,6,14)
  cRing.rotateX(PI/2); cRing.translate(cx-0.15,0.252+r*0.012,cz-0.08)
  addPart(mParts,cRing,brass)
 }
 const plumb=new T.ConeGeometry(0.022,0.078,12)
 plumb.rotateX(PI); plumb.rotateZ(0.85); plumb.translate(cx+0.14,0.268,cz+0.05)
 addPart(mParts,plumb,brassHi)

 const woodGeo=mergeParts(wParts)
 const metalGeo=mergeParts(mParts)
 disposables.push(woodGeo,metalGeo)

 const woodMesh=new T.Mesh(woodGeo,sharedTimberMaterial())
 woodMesh.castShadow=false; woodMesh.receiveShadow=true
 host.add(woodMesh)

 const metalMesh=new T.Mesh(metalGeo,sharedMetalMaterial())
 metalMesh.castShadow=false; metalMesh.receiveShadow=true
 host.add(metalMesh)

 onKitClose(kit,()=>{
  host.removeFromParent()
  granite.dispose()
  for(const d of disposables)d.dispose()
 })
}

// -- 3. Gordon's Pike Curio & Fish-Cleaning Table (pike-museum) --------------
// Heavy weathered pine fish-cleaning bench with raised splash-rail, wooden
// gutting board, large freshly caught sculpted Northern Pike, filleting knife,
// open 1891 brass pocketwatch & chain, silver spoons, surveyor's plumb bob,
// copper-penny specimen jar, open catalogue ledger & soaking bucket. (3 draws.)
export function pikeCurioTable(m,far,kit,pr){
 if(far||!kit){
  m.box('oak',0x765a40,0,0.42,0,1.65,0.82,0.78)
  return
 }
 const host=new T.Group()
 host.name='Pike curio table'
 host.position.set(m.x,m.y,m.z)
 // Aim the front work-edge of Gordon's fish table straight toward the camera at (-3.45, -2.10).
 host.rotation.y=1.38
 kit.root.add(host)

 const disposables=[]

 // 1. Three flat West Arm shoreline footing stones levelling the heavy table legs (1 draw).
 const stones=[
  {x:-0.68,y:0.04,z: 0.00,sx:0.32,sy:0.12,sz:0.52,ry:0.25,rx:0,rz:0},
  {x: 0.68,y:0.04,z: 0.00,sx:0.32,sy:0.12,sz:0.52,ry:1.65,rx:0,rz:0},
  {x: 0.66,y:0.03,z: 0.56,sx:0.28,sy:0.10,sz:0.28,ry:0.80,rx:0,rz:0}
 ]
 const granite=makeGraniteInstanced(stones,{seed:761,detail:3,castShadow:false,name:'Fish table footing stones'})
 host.add(granite)

 // 2. Heavy weathered pine fish-cleaning bench, gutting board, knife handle, ledger & curio tray (1 draw).
 const wParts=[]
 const damp=(_,py)=>0.76+0.24*min(1,max(0,py/0.45))
 const pine=0x8c6e4c,pineDark=0x644c34,pinePale=0xb5986e
 // Four stout squared-cedar table legs & lower storage stretchers.
 for(const sx of [-0.72,0.72]){
  for(const sz of [-0.30,0.30]){
   const leg=new T.BoxGeometry(0.10,0.78,0.10)
   leg.translate(sx,0.42,sz)
   addPart(wParts,leg,pineDark,damp)
  }
  const endBar=new T.BoxGeometry(0.08,0.08,0.62)
  endBar.translate(sx,0.24,0)
  addPart(wParts,endBar,pineDark)
 }
 const longBar=new T.BoxGeometry(1.48,0.08,0.09)
 longBar.translate(0,0.24,-0.02)
 addPart(wParts,longBar,pineDark)
 // Five thick weathered pine tabletop planks (top surface at y = 0.84 m)!
 for(let i=0;i<5;i++){
  const pz=-0.32+i*0.16
  const plank=new T.BoxGeometry(1.76,0.056,0.152)
  plank.translate(0,0.812,pz)
  addPart(wParts,plank,i%2?pine:0x826545)
 }
 // Raised pine splash-rail along the rear edge & ends so curios and fish never slide off!
 const backRail=new T.BoxGeometry(1.76,0.14,0.042)
 backRail.translate(0,0.89,-0.38)
 addPart(wParts,backRail,pineDark)
 for(const s of [-1,1]){
  const sideRail=new T.BoxGeometry(0.042,0.10,0.76)
  sideRail.translate(s*0.86,0.87,0)
  addPart(wParts,sideRail,pineDark)
 }
 // Knife-scarred pale pine gutting board centered on the left-middle of the table!
 const board=new T.BoxGeometry(0.76,0.030,0.44)
 board.translate(-0.24,0.855,0.04)
 addPart(wParts,board,pinePale)
 // Turned wooden handle of Gordon's filleting knife resting beside the pike!
 const kHdl=new T.CylinderGeometry(0.016,0.014,0.12,8)
 kHdl.rotateZ(PI/2); kHdl.rotateY(-0.35); kHdl.translate(-0.08,0.885,0.28)
 addPart(wParts,kHdl,0x5a3b24)
 // Gordon's open blue-ink specimen catalogue ledger & pencil on the right end of the table!
 const ledgL=new T.BoxGeometry(0.16,0.020,0.24)
 ledgL.rotateY(-0.14); ledgL.translate(0.46,0.852,0.08)
 addPart(wParts,ledgL,0xefe5cb)
 const ledgR=new T.BoxGeometry(0.16,0.020,0.24)
 ledgR.rotateY(-0.14); ledgR.translate(0.62,0.852,0.10)
 addPart(wParts,ledgR,0xeae0c4)
 // Divided wooden pike-curio display tray along the rear-right rail holding Gordon's treasures!
 const trayBot=new T.BoxGeometry(0.58,0.018,0.24)
 trayBot.translate(0.32,0.852,-0.22)
 addPart(wParts,trayBot,0x563f2b)
 for(const s of [-1,1]){
  const tw=new T.BoxGeometry(0.58,0.042,0.016); tw.translate(0.32,0.870,-0.22+s*0.115); addPart(wParts,tw,0x73563a)
 }
 // Two clay pipe stems & a leather bootlace laid beside the tray!
 addPart(wParts,beamGeo([0.14,0.870,-0.16],[0.26,0.870,-0.24],0.006,0.005,6),0xdfd7c4)

 // 3. Sculpted Northern Pike, steel filleting blade, open 1891 brass pocketwatch, silver spoons,
 //    copper-penny jar & galvanized soaking bucket beside the leg (1 draw).
 const mParts=[]
 const steel=0xc0c8ce,brass=0xc8a34c,silver=0xd2d8de,copper=0xc67240
 // Large freshly landed 60 cm Northern Pike resting on the pale gutting board, tinted mottled olive-green!
 const pikeTmp=[]
 addSculptedSmeltPart(pikeTmp,{x:-0.24,y:0.890,z:0.02,yaw:1.68,pitch:0.0,roll:1.52,scale:2.85,bend:0.004})
 for(const pg of pikeTmp){
  const c=pg.attributes.color
  for(let k=0;k<c.count;k++){
   c.setXYZ(k,c.getX(k)*0.56,min(1,c.getY(k)*0.74),c.getZ(k)*0.40)
  }
  mParts.push(pg)
 }
 // Gleaming forged-steel filleting knife blade extending from the wood handle!
 const blade=new T.BoxGeometry(0.18,0.006,0.032)
 blade.rotateY(-0.35); blade.translate(-0.22,0.883,0.23)
 addPart(mParts,blade,steel)
 // Open 1891 dull-brass pocketwatch (taken from a 24-pounder!) + watch chain in the curio tray!
 const wx=0.14,wy=0.872,wz=-0.22
 const wCase=new T.CylinderGeometry(0.038,0.038,0.016,16)
 wCase.translate(wx,wy,wz); addPart(mParts,wCase,brass)
 const wDial=new T.CylinderGeometry(0.032,0.032,0.005,14)
 wDial.translate(wx,wy+0.010,wz); addPart(mParts,wDial,0xf2ead6)
 const wLid=new T.CylinderGeometry(0.037,0.037,0.007,14)
 wLid.rotateX(-1.15); wLid.translate(wx,wy+0.034,wz-0.035); addPart(mParts,wLid,brass)
 // Three silver spoons, silver thimble, brass surveyor's plumb bob & bent brass cufflinks!
 for(let sp=0;sp<3;sp++){
  const sx=0.28+sp*0.045
  addPart(mParts,beamGeo([sx,wy,-0.16],[sx+0.01,wy,-0.28],0.005,0.004,5),silver)
  const bowl=new T.SphereGeometry(0.018,8,6); bowl.scale(0.8,0.3,1.4); bowl.translate(sx+0.01,wy,-0.29)
  addPart(mParts,bowl,silver)
 }
 const plumb=new T.ConeGeometry(0.018,0.068,10)
 plumb.rotateZ(PI/2); plumb.translate(0.49,wy+0.010,-0.22)
 addPart(mParts,plumb,brass)
 // Clear glass copper-penny specimen jar with zinc lid standing on the back-left corner!
 const jx=-0.68,jz=-0.20
 const jar=new T.CylinderGeometry(0.056,0.058,0.16,14)
 jar.translate(jx,0.92,jz); addPart(mParts,jar,0xc2d1d6)
 const jLid=new T.CylinderGeometry(0.052,0.054,0.024,14)
 jLid.translate(jx,1.01,jz); addPart(mParts,jLid,copper)
 for(let p=0;p<6;p++){
  const pen=new T.CylinderGeometry(0.014,0.014,0.004,10)
  pen.translate(jx+(p%3-1)*0.018,0.86+Math.floor(p/3)*0.006,jz+(p%2-0.5)*0.02)
  addPart(mParts,pen,copper)
 }
 // Galvanized-copper soaking bucket beside the right table leg ("soaking a harness buckle")!
 const bx=0.66,bz=0.56,by0=0.08
 const pail=new T.CylinderGeometry(0.155,0.125,0.29,18,1,true)
 pail.translate(bx,by0+0.145,bz); addPart(mParts,pail,copper)
 const pailIn=new T.CylinderGeometry(0.150,0.120,0.285,16,1,true)
 pailIn.scale(-1,1,1); pailIn.translate(bx,by0+0.145,bz); addPart(mParts,pailIn,0x7d868d)
 const pailRim=new T.TorusGeometry(0.156,0.008,6,18)
 pailRim.rotateX(PI/2); pailRim.translate(bx,by0+0.29,bz); addPart(mParts,pailRim,0xc0c8ce)
 const water=new T.CircleGeometry(0.146,16)
 water.rotateX(-PI/2); water.translate(bx,by0+0.23,bz); addPart(mParts,water,0x92a8b0)
 const buckle=new T.TorusGeometry(0.042,0.010,6,10)
 buckle.rotateX(PI/2); buckle.translate(bx,by0+0.235,bz); addPart(mParts,buckle,brass)

 const woodGeo=mergeParts(wParts)
 const metalGeo=mergeParts(mParts)
 disposables.push(woodGeo,metalGeo)

 const woodMesh=new T.Mesh(woodGeo,sharedTimberMaterial())
 woodMesh.castShadow=false; woodMesh.receiveShadow=true
 host.add(woodMesh)

 const metalMesh=new T.Mesh(metalGeo,sharedMetalMaterial())
 metalMesh.castShadow=false; metalMesh.receiveShadow=true
 host.add(metalMesh)

 onKitClose(kit,()=>{
  host.removeFromParent()
  granite.dispose()
  for(const d of disposables)d.dispose()
 })
}

// -- 4. The Warm Rock Sun-Baked Granite Shelf (the-warm-rock) ----------------
// Broad sun-warmed golden-pink Lake Nipissing granite whaleback shelf extending
// beneath the west-facing sit mark, dressed with a folded woven wool blanket,
// bleached driftwood pillow log, warming copper tea-billy, camp mug & brass sundial.
// (3 draws total.)
export function warmGraniteShelf(m,far,kit,pr){
 if(far||!kit){
  m.round('stone',0xa39589,-0.4,0.16,0,1.8,0.34,1.3,8)
  return
 }
 const host=new T.Group()
 host.name='Warm granite shelf'
 host.position.set(m.x,m.y,m.z)
 host.rotation.y=0
 kit.root.add(host)

 const disposables=[]

 // 1. Broad sun-baked flat golden-pink Lake Nipissing granite whaleback terrace (1 draw).
 // Extends seamlessly over (-1.0, -0.3) where the 'warm-stone' sit mark lives!
 const slabs=[
  {x:-0.95,y: 0.14,z:-0.28,sx:1.45,sy:0.28,sz:1.18,ry:0.18,rx:0.00,rz:0.00},
  {x: 0.18,y: 0.24,z: 0.12,sx:1.25,sy:0.36,sz:1.05,ry:1.35,rx:-0.02,rz:0.03},
  {x:-0.25,y: 0.16,z: 0.78,sx:1.32,sy:0.26,sz:0.92,ry:2.45,rx:0.02,rz:-0.02},
  {x:-1.55,y: 0.08,z: 0.34,sx:0.98,sy:0.22,sz:0.86,ry:0.82,rx:0.02,rz:0.02},
  {x: 0.92,y: 0.14,z:-0.36,sx:0.92,sy:0.24,sz:0.82,ry:3.10,rx:-0.02,rz:-0.02},
  {x:-0.42,y: 0.10,z:-1.05,sx:1.12,sy:0.20,sz:0.78,ry:1.92,rx:0.01,rz:0.00}
 ]
 const granite=makeGraniteInstanced(slabs,{seed:769,detail:3,castShadow:false,name:'Warm sunset granite'})
 // Sun-warmed golden-rose Shield granite tints catching afternoon light!
 const warmTints=[0xf0ded2,0xe8d5c9,0xf2e1d5,0xe4d1c4,0xecdad0,0xe6d3c7]
 const tc=new T.Color()
 for(let i=0;i<slabs.length;i++){tc.setHex(warmTints[i%warmTints.length]);granite.setColorAt(i,tc)}
 if(granite.instanceColor)granite.instanceColor.needsUpdate=true
 host.add(granite)

 // 2. Folded rust-and-ochre woven wool lake blanket & sun-bleached driftwood bolster log (1 draw).
 const wParts=[]
 // Soft folded Hudson's Bay wool blanket draped high on the flat granite terrace (-0.82, y=0.455, z=-0.28)!
 const bx=-0.82,by=0.455,bz=-0.28
 const bMat=new T.Matrix4().compose(
  new T.Vector3(bx,by,bz),
  new T.Quaternion().setFromEuler(new T.Euler(0,0.42,0)),
  new T.Vector3(1,1,1)
 )
 const pushB=(g,col)=>{g.applyMatrix4(bMat);addPart(wParts,g,col)}
 const drapeY=(px,pz,layer)=>{
  const r2=px*px*1.3+pz*pz*1.7
  const sag=-0.042*r2
  const fold=sin(px*11.5+layer*1.6)*0.011+cos(pz*9.0-px*3.5)*0.008
  const lift=(layer===1&&px>0.14&&pz>0.06)?(px-0.14)*(pz-0.06)*0.95:0
  return sag+fold+lift+layer*0.026
 }
 // Two softly rippling folded wool layers hugging the warm granite curve with one lifted corner!
 for(let layer=0;layer<2;layer++){
  const g=new T.BoxGeometry(0.78-layer*0.05,0.026,0.60-layer*0.05,14,2,12)
  const p=g.attributes.position
  for(let k=0;k<p.count;k++){
   const px=p.getX(k),py=p.getY(k),pz=p.getZ(k)
   p.setXYZ(k,px,py+drapeY(px,pz,layer),pz)
  }
  g.computeVertexNormals()
  pushB(g,layer===0?0x8a3728:0xa14733)
 }
 // Woven ochre & cream wool stripe bands following the exact blanket drape!
 for(const [sz,col] of [[-0.17,0xd6b064],[-0.125,0xe6d8ba],[0.14,0xd6b064]]){
  const st=new T.BoxGeometry(0.71,0.007,0.034,14,1,2)
  const p=st.attributes.position
  for(let k=0;k<p.count;k++){
   const px=p.getX(k),py=p.getY(k),pz=p.getZ(k)+sz
   p.setXYZ(k,px,py+drapeY(px,pz,1)+0.015,pz)
  }
  st.computeVertexNormals()
  pushB(st,col)
 }
 // Smooth sun-bleached cedar driftwood pillow log resting along the rear lip of the flat shelf!
 addPart(wParts,beamGeo([-1.18,0.46,0.18],[-0.34,0.48,0.34],0.088,0.072,10),0x9c9284)
 // Carved cedar camp spoon resting beside the tea billy on the warm granite shoulder!
 addPart(wParts,beamGeo([-0.14,0.46,-0.52],[0.04,0.46,-0.44],0.008,0.007,6),0xc29e6c)

 // 3. Smoky galvanized-copper tea billy pot, camp enamel mug & dull-brass pocket sundial warming on the rock (1 draw).
 const mParts=[]
 const copper=0x9ea6ac,brass=0xc8a34c,enamel=0xdce2e6,rimCol=0x2c4a66
 const tx=-0.16,ty=0.455,tz=-0.34
 // Camp tinplate tea-billy pot (soot-kissed base, snug lid, arched wire bail).
 const billy=new T.CylinderGeometry(0.086,0.092,0.175,18)
 billy.translate(tx,ty+0.088,tz)
 addPart(mParts,billy,copper,(_,py)=>0.64+0.38*min(1,max(0,(py-ty)/0.175)))
 const bLid=new T.CylinderGeometry(0.088,0.090,0.022,18)
 bLid.translate(tx,ty+0.182,tz); addPart(mParts,bLid,0xb8c0c6)
 const bKnob=new T.SphereGeometry(0.016,8,6)
 bKnob.translate(tx,ty+0.204,tz); addPart(mParts,bKnob,0x383a3e)
 const bBail=new T.TorusGeometry(0.096,0.005,6,16,PI)
 bBail.rotateY(0.45); bBail.translate(tx,ty+0.175,tz); addPart(mParts,bBail,0x52565c)
 // Enamelware camp tea mug with blue rolled lip sitting beside the billy!
 const mx=-0.36,mz=-0.48
 const mug=new T.CylinderGeometry(0.048,0.044,0.096,14)
 mug.translate(mx,ty+0.048,mz); addPart(mParts,mug,enamel)
 const mRim=new T.TorusGeometry(0.048,0.006,6,14)
 mRim.rotateX(PI/2); mRim.translate(mx,ty+0.096,mz); addPart(mParts,mRim,rimCol)
 const mHdl=new T.TorusGeometry(0.026,0.006,6,10,PI*1.3)
 mHdl.rotateZ(-PI*0.65); mHdl.translate(mx-0.048,ty+0.048,mz); addPart(mParts,mHdl,rimCol)
 // Turned dull-brass pocket sundial catching the late-afternoon sun on the warm stone!
 const sx=-0.04,sz=-0.56
 const dial=new T.CylinderGeometry(0.056,0.060,0.016,18)
 dial.translate(sx,ty+0.008,sz); addPart(mParts,dial,brass)
 const gnomon=new T.CylinderGeometry(0.003,0.036,0.052,3)
 gnomon.scale(0.18,1,1); gnomon.translate(sx,ty+0.036,sz); addPart(mParts,gnomon,0xdfb95e)

 const woodGeo=mergeParts(wParts)
 const metalGeo=mergeParts(mParts)
 disposables.push(woodGeo,metalGeo)

 const woodMesh=new T.Mesh(woodGeo,sharedTimberMaterial())
 woodMesh.castShadow=false; woodMesh.receiveShadow=true
 host.add(woodMesh)

 const metalMesh=new T.Mesh(metalGeo,sharedMetalMaterial())
 metalMesh.castShadow=false; metalMesh.receiveShadow=true
 host.add(metalMesh)

 onKitClose(kit,()=>{
  host.removeFromParent()
  granite.dispose()
  for(const d of disposables)d.dispose()
 })
}

// -- 5. Cedar Point Granite Ledge & Bench (cedar-point-ledge) ----------------
// Broad flat water's-edge Lake Nipissing granite shelf supporting a hand-hewn
// split white-cedar shore bench, gnarled bleached cedar root, carved canoe
// paddle & coiled painter line, brass-and-copper shore storm lantern, and a leaded
// wrought-iron canoe mooring ring facing the narrow bay. (3 draws total.)
export function cedarPointBench(m,far,kit,pr){
 if(far||!kit){
  m.round('stone',0x8a8279,0,0.12,0,1.65,0.24,1.2,8)
  m.box('oak',0x826d54,0,0.48,0,1.65,0.12,0.44)
  return
 }
 const host=new T.Group()
 host.name='Cedar point granite ledge'
 host.position.set(m.x,m.y,m.z)
 host.rotation.y=m.a||0
 kit.root.add(host)

 const disposables=[]

 // 1. Broad flat water's-edge Lake Nipissing granite shelf slabs (1 draw).
 const slabs=[
  {x: 0.00,y: 0.06,z: 0.00,sx:1.72,sy:0.22,sz:1.18,ry:0.10,rx:0.00,rz:0.00},
  {x:-1.34,y: 0.08,z: 0.24,sx:1.12,sy:0.24,sz:0.94,ry:1.42,rx:-0.02,rz:0.02},
  {x: 1.32,y: 0.04,z: 0.28,sx:1.08,sy:0.20,sz:0.92,ry:2.65,rx:0.02,rz:-0.02},
  {x: 0.16,y: 0.02,z: 1.02,sx:1.46,sy:0.18,sz:0.86,ry:0.78,rx:0.02,rz:0.00},
  {x:-0.28,y: 0.04,z:-0.86,sx:1.22,sy:0.18,sz:0.78,ry:3.25,rx:-0.01,rz:0.01}
 ]
 const granite=makeGraniteInstanced(slabs,{seed:773,detail:3,castShadow:false,name:'Cedar point granite'})
 const tc=new T.Color()
 for(let i=0;i<slabs.length;i++){
  tc.setHex(i%2?0xe2dad0:0xd8d0c6)
  granite.setColorAt(i,tc)
 }
 if(granite.instanceColor)granite.instanceColor.needsUpdate=true
 host.add(granite)

 // 2. Hand-hewn split white-cedar shore bench, bleached cedar root, carved canoe paddle & coiled painter (1 draw).
 const wParts=[]
 const damp=(_,py)=>0.78+0.22*min(1,max(0,(py-0.16)/0.38))
 // Twin notched rough-barked white-cedar bolster stumps anchored into the flat granite shelf.
 for(const sx of [-0.62,0.62]){
  const stump=new T.CylinderGeometry(0.145,0.165,0.36,10)
  stump.translate(sx,0.34,0)
  addPart(wParts,stump,0x675442,damp)
 }
 // Hand-adzed thick split white-cedar seat slab (y = 0.56 m) with warm heartwood top & barked live lower lip!
 const slab=new T.BoxGeometry(1.74,0.082,0.44)
 slab.translate(0,0.555,0)
 addPart(wParts,slab,0xa68966)
 for(const s of [-1,1]){
  addPart(wParts,beamGeo([-0.86,0.525,s*0.225],[0.86,0.525,s*0.225],0.030,0.026,7),0x6b5643)
 }
 // Four proud wooden oak dowel pins pegging the cedar slab to the bolster stumps.
 for(const sx of [-0.62,0.62])for(const sz of [-0.11,0.11]){
  const peg=new T.CylinderGeometry(0.016,0.016,0.026,8)
  peg.translate(sx,0.602,sz)
  addPart(wParts,peg,0x6a4f34)
 }
 // Sculpted sun-bleached white-cedar driftwood limb resting smoothly along the far granite shoulder!
 const limbPts=[new T.Vector3(-1.38,0.24,0.30),new T.Vector3(-1.14,0.32,0.10),new T.Vector3(-0.96,0.28,-0.20),new T.Vector3(-0.84,0.22,-0.52)]
 const limbGeo=new T.TubeGeometry(new T.CatmullRomCurve3(limbPts),12,0.048,7,false)
 addPart(wParts,limbGeo,0x9a9082)
 // Hand-carved ash canoe paddle resting diagonally across the left end of the cedar bench!
 addPart(wParts,beamGeo([0.46,0.62,0.18],[1.18,0.22,-0.52],0.019,0.015,8),0xc8aa7d)
 const pGrip=new T.BoxGeometry(0.11,0.028,0.034)
 pGrip.rotateY(0.75); pGrip.translate(0.44,0.635,0.20)
 addPart(wParts,pGrip,0xb89668)
 const pBlade=new T.BoxGeometry(0.145,0.018,0.48)
 pBlade.rotateX(0.40); pBlade.rotateY(0.78); pBlade.translate(1.06,0.30,-0.40)
 addPart(wParts,pBlade,0xd4b88b)
 // Neatly coiled hemp canoe painter rope resting cleanly atop the cedar bench slab!
 for(let r=0;r<4;r++){
  const rope=new T.TorusGeometry(0.115-r*0.018,0.013,6,14)
  rope.rotateX(PI/2); rope.translate(0.08,0.608+r*0.018,0.02)
  addPart(wParts,rope,0xcbb68d)
 }

 // 3. Brass-and-copper shore storm lantern on the cedar bench & leaded iron mooring ring facing the bay (1 draw).
 const mParts=[]
 const brass=0xc29e4c,copper=0x9ba3aa,glass=0xdce6ea,iron=0x393c40
 // Classic hooded brass-fount shore storm lantern sitting proudly on the cedar bench (-0.64, y=0.596, z=-0.02)!
 const lx=-0.64,ly=0.596,lz=-0.02
 const fount=new T.CylinderGeometry(0.088,0.098,0.078,16)
 fount.translate(lx,ly+0.039,lz); addPart(mParts,fount,brass)
 const globe=new T.CylinderGeometry(0.062,0.058,0.145,16)
 globe.translate(lx,ly+0.148,lz); addPart(mParts,globe,glass)
 const hood=new T.ConeGeometry(0.086,0.068,16)
 hood.translate(lx,ly+0.255,lz); addPart(mParts,hood,copper)
 const cap=new T.CylinderGeometry(0.028,0.034,0.038,12)
 cap.translate(lx,ly+0.295,lz); addPart(mParts,cap,brass)
 // Twin protective wire frame struts & top carrying bail!
 for(const s of [-1,1]){
  addPart(mParts,beamGeo([lx+s*0.088,ly+0.06,lz],[lx+s*0.078,ly+0.24,lz],0.006,0.006,5),copper)
 }
 const lBail=new T.TorusGeometry(0.084,0.006,6,14,PI)
 lBail.translate(lx,ly+0.26,lz); addPart(mParts,lBail,0x52565c)
 // Leaded wrought-iron canoe mooring eye-bolt & heavy tie ring anchored into the front water-edge granite!
 const eye=new T.CylinderGeometry(0.020,0.024,0.08,8)
 eye.translate(-0.12,0.22,0.92); addPart(mParts,eye,iron)
 const ring=new T.TorusGeometry(0.072,0.014,7,16)
 ring.rotateX(1.22); ring.translate(-0.12,0.25,0.97); addPart(mParts,ring,0x52565b)

 const woodGeo=mergeParts(wParts)
 const metalGeo=mergeParts(mParts)
 disposables.push(woodGeo,metalGeo)

 const woodMesh=new T.Mesh(woodGeo,sharedTimberMaterial())
 woodMesh.castShadow=false; woodMesh.receiveShadow=true
 host.add(woodMesh)

 const metalMesh=new T.Mesh(metalGeo,sharedMetalMaterial())
 metalMesh.castShadow=false; metalMesh.receiveShadow=true
 host.add(metalMesh)

 onKitClose(kit,()=>{
  host.removeFromParent()
  granite.dispose()
  for(const d of disposables)d.dispose()
 })
}
