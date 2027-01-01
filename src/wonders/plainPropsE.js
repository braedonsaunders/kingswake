// Bespoke PBR props for Plain Batch 6 (final 6 stops, 26-31 of 31) of the One-Metre Test.
// All materials & base textures are cached singletons in stopArt.js so each upgraded stop stays
// strictly within <= +3 draw calls and <= +0.1 ms, WebGL + WebGPU compatible.
import * as T from 'three'
import {
 addPart,mergeParts,beamGeo,onKitClose,
 sharedMetalMaterial,sharedTimberMaterial,sharedSignboardMaterial,
 makeGraniteInstanced,addCastBellParts,addApplePart
} from './stopArt.js'

const {PI,sin,cos,max,min}=Math

// -- 1. Dog's Ferry Sign & Fare Gallows (the-dogs-ferry) ---------------------
// Mortised weathered-cedar gallows post with painted "DOG'S FERRY / PAY TOBY"
// signboard, hanging cast-brass ferry channel bell, bracketed bannock-fare
// shelf with oatcake, crossing ledger, coiled hemp painter & biscuit copper.
// (3 draws total.)
export function ferryFarePost(m,far,kit,pr){
 if(far||!kit){
  m.beam('oak',0x5c4734,[0,0,0],[0,2.0,0],0.075,0.065)
  m.box('oak',0x4c3a2a,0.45,1.55,0,0.92,0.36,0.05)
  return
 }
 const host=new T.Group()
 host.name='Ferry fare post'
 host.position.set(m.x,m.y,m.z)
 // Face the painted signboard & fare shelf cleanly toward Toby and the arriving path.
 host.rotation.y=-0.68
 kit.root.add(host)

 const disposables=[]

 // 1. Crisp painted weathered-cedar signboard (1 draw).
 const boardGeo=new T.BoxGeometry(0.96,0.38,0.036)
 boardGeo.translate(0.54,1.50,0)
 disposables.push(boardGeo)
 const signMat=sharedSignboardMaterial('ferry-fare',"DOG'S FERRY",'PAY TOBY · BANNOCK',781)
 const signMesh=new T.Mesh(boardGeo,signMat)
 signMesh.castShadow=false; signMesh.receiveShadow=true
 host.add(signMesh)

 // 2. Mortised cedar gallows post, diagonal brace, fare shelf, oat bannock, ledger, rope & dog dish (1 draw).
 const wParts=[]
 const damp=(_,py)=>0.74+0.26*min(1,max(0,py/0.55))
 const cedar=0x6f5840,cedarDark=0x54402d,plank=0x876b4c
 // Main squared cedar gallows post (2.02 m) with chamfered pyramid cap.
 const post=new T.BoxGeometry(0.145,2.00,0.145)
 post.translate(0,1.00,0); addPart(wParts,post,cedar,damp)
 const cap=new T.ConeGeometry(0.115,0.09,4)
 cap.rotateY(PI/4); cap.translate(0,2.045,0); addPart(wParts,cap,cedarDark)
 // Horizontal gallows cross-arm extending +1.18 m to hold signboard and ferry bell.
 const arm=new T.BoxGeometry(1.36,0.105,0.105)
 arm.translate(0.54,1.86,0); addPart(wParts,arm,cedar)
 // Short upper knee brace tucked cleanly above the signboard so every letter reads unobstructed!
 addPart(wParts,beamGeo([0.05,1.68,0],[0.26,1.85,0],0.036,0.034,6,{square:true}),cedarDark)
 // Small planked timber fare shelf bracketed at y = 0.86 m right beside the post!
 const shelf=new T.BoxGeometry(0.58,0.042,0.34)
 shelf.translate(0.32,0.86,0.04); addPart(wParts,shelf,plank)
 addPart(wParts,beamGeo([0.05,0.56,0.04],[0.52,0.84,0.04],0.028,0.026,6,{square:true}),cedarDark)
 // Folded cream linen cloth & round golden oat bannock cake on the fare shelf!
 const cloth=new T.BoxGeometry(0.22,0.012,0.20)
 cloth.rotateY(0.14); cloth.translate(0.22,0.888,0.06); addPart(wParts,cloth,0xe6dcc4)
 const bannock=new T.CylinderGeometry(0.068,0.072,0.026,14)
 bannock.translate(0.22,0.908,0.06); addPart(wParts,bannock,0xc89a52)
 // Calum's open crossing ledger & blue pencil resting on the shelf corner!
 const ledg=new T.BoxGeometry(0.16,0.018,0.20)
 ledg.rotateY(-0.18); ledg.translate(0.46,0.890,-0.02); addPart(wParts,ledg,0xefe6ce)
 // Coiled hemp painter rope hung neatly on a wooden peg on the left side of the post!
 addPart(wParts,beamGeo([-0.06,1.18,0],[-0.20,1.22,0],0.018,0.015,8),cedarDark)
 for(let r=0;r<4;r++){
  const loop=new T.TorusGeometry(0.115-r*0.008,0.014,6,14)
  loop.rotateY(PI/2); loop.translate(-0.14-r*0.016,1.08,0)
  addPart(wParts,loop,0xc8b288)
 }
 // Carved wooden water dish for Toby sitting beside the post foot!
 const dish=new T.CylinderGeometry(0.135,0.115,0.075,14)
 dish.translate(0.28,0.038,0.26); addPart(wParts,dish,0x7d6143)
 const dishW=new T.CircleGeometry(0.118,14)
 dishW.rotateX(-PI/2); dishW.translate(0.28,0.077,0.26); addPart(wParts,dishW,0x58717a)

 // 3. Hanging cast-brass channel bell, iron sign straps & red-painted copper biscuit box (1 draw).
 const mParts=[]
 const iron=0x2e3136,brass=0xc29e4c,redTin=0x9c2e24,tinRim=0xbcc4ca
 // Twin iron strap bands clamping the signboard to the crossbeam + ring hangers!
 for(const sx of [0.22,0.86]){
  const strap=new T.BoxGeometry(0.036,0.125,0.122)
  strap.translate(sx,1.86,0); addPart(mParts,strap,iron)
  for(let lk=0;lk<3;lk++){
   const ring=new T.TorusGeometry(0.018,0.005,6,10)
   if(lk%2)ring.rotateY(PI/2)
   ring.translate(sx,1.78-lk*0.032,0); addPart(mParts,ring,iron)
  }
 }
 // Forged iron post-base anchor collar & bolts.
 const collar=new T.BoxGeometry(0.165,0.055,0.165)
 collar.translate(0,0.14,0); addPart(mParts,collar,iron)
 // Cast dull-brass ferry channel bell hanging cleanly at the outer tip of the gallows arm (x = 1.14)!
 const fBellTmp=[]
 addCastBellParts(fBellTmp,{scale:0.135,yTop:0,bodyHex:brass,rimHex:0xdcb860,innerHex:0x3c2e16})
 for(const bg of fBellTmp){bg.translate(1.14,1.76,0); mParts.push(bg)}
 const fBellRing=new T.TorusGeometry(0.022,0.006,6,12)
 fBellRing.translate(1.14,1.80,0); addPart(mParts,fBellRing,iron)
 const fClap=new T.SphereGeometry(0.020,8,6)
 fClap.translate(1.14,1.59,0); addPart(mParts,fClap,iron)
 // Red-painted copper "BISCUITS" box sitting beside the bannock on the fare shelf!
 const box=new T.BoxGeometry(0.15,0.105,0.12)
 box.rotateY(0.12); box.translate(0.46,0.935,0.08); addPart(mParts,box,redTin)
 const bLid=new T.BoxGeometry(0.158,0.020,0.128)
 bLid.rotateY(0.12); bLid.translate(0.46,0.992,0.08); addPart(mParts,bLid,tinRim)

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
  for(const d of disposables)d.dispose()
 })
}

// -- 2. After You Bridgehead Crossing Post (after-you) -----------------------
// Heavy chamfered cedar bridgehead toll-bollard post with painted "AFTER YOU"
// fingerboard, diagonal brace, folded oilcloth lap robe, courtesy shelf with
// dull-brass handbell, stoneware pickled-bean crock & iron wheel-guard bands.
// (3 draws total.)
export function afterYouPost(m,far,kit,pr){
 if(far||!kit){
  m.beam('oak',0x5c4734,[0,0,0],[0,2.0,0],0.08,0.07)
  m.box('oak',0x4c3a2a,0,1.52,0,0.96,0.38,0.05)
  return
 }
 const host=new T.Group()
 host.name='After you bridge post'
 host.position.set(m.x,m.y,m.z)
 // Face the crossing signboard cleanly toward the arriving road & Mr. Finch's wagon.
 host.rotation.y=-2.45
 kit.root.add(host)

 const disposables=[]

 // 1. Painted pine bridge crossing signboard raised cleanly above prompt eye-level (1 draw).
 const boardGeo=new T.BoxGeometry(0.98,0.38,0.036)
 boardGeo.translate(0.06,1.76,0.095)
 disposables.push(boardGeo)
 const signMat=sharedSignboardMaterial('after-you','AFTER YOU','ONE WAGON AT A TIME',787)
 const signMesh=new T.Mesh(boardGeo,signMat)
 signMesh.castShadow=false; signMesh.receiveShadow=true
 host.add(signMesh)

 // 2. Heavy chamfered bridgehead cedar bollard, frame, courtesy shelf, wheel chock & folded oilcloth (1 draw).
 const wParts=[]
 const damp=(_,py)=>0.74+0.26*min(1,max(0,py/0.55))
 const cedar=0x6d563f,cedarDark=0x503d2b,pine=0x8c7050
 // Stout octagonal-chamfered cedar bridgehead bollard post (2.22 m) with moulded finial cap.
 const post=new T.CylinderGeometry(0.095,0.115,2.20,8)
 post.translate(0,1.10,0); addPart(wParts,post,cedar,damp)
 const capBase=new T.BoxGeometry(0.24,0.055,0.24)
 capBase.translate(0,2.21,0); addPart(wParts,capBase,cedarDark)
 const capTop=new T.ConeGeometry(0.145,0.11,4)
 capTop.rotateY(PI/4); capTop.translate(0,2.29,0); addPart(wParts,capTop,cedar)
 // Bevelled timber backing frame behind the signboard so it reads thick & joinery-built from every angle!
 const frame=new T.BoxGeometry(1.06,0.45,0.045)
 frame.translate(0.06,1.76,0.062); addPart(wParts,frame,cedarDark)
 // Angled timber wheel-guard buttresses bracing the lower bollard against wagon hubs!
 for(const s of [-1,1]){
  addPart(wParts,beamGeo([s*0.34,0.0,0.06],[s*0.09,0.52,0.02],0.048,0.042,6,{square:true}),cedarDark,damp)
 }
 // Horizontal lower courtesy shelf (y = 0.88 m) holding a note, crock & brass handbell!
 const shelf=new T.BoxGeometry(0.68,0.046,0.34)
 shelf.translate(0.04,0.88,0.16); addPart(wParts,shelf,pine)
 for(const sx of [-0.20,0.28]){
  addPart(wParts,beamGeo([sx,0.62,0.04],[sx,0.86,0.26],0.026,0.024,6,{square:true}),cedarDark)
 }
 // Cream courteous note tucked on the timber shelf ("For Mr. Finch, with regards").
 const note=new T.BoxGeometry(0.15,0.008,0.19)
 note.rotateY(0.18); note.translate(-0.14,0.908,0.20); addPart(wParts,note,0xf0e6cc)
 // Folded dark-olive oilcloth driver's lap robe draped softly over a side timber rail (x = -0.34)!
 addPart(wParts,beamGeo([-0.08,1.06,0],[-0.56,1.06,0],0.024,0.022,8),cedarDark)
 const robe=new T.BoxGeometry(0.32,0.34,0.10,6,8,3)
 const rp=robe.attributes.position
 for(let k=0;k<rp.count;k++){
  const rx=rp.getX(k),ry=rp.getY(k),rz=rp.getZ(k)
  const fold=sin(rx*24)*0.012
  const widen=1+max(0,-ry)*0.65
  rp.setXYZ(k,rx-0.34,ry+0.91,rz*widen+fold)
 }
 robe.computeVertexNormals()
 addPart(wParts,robe,0x3c4d3a)
 // Hand-cut oak wagon wheel chock resting cleanly at the foot of the bollard!
 const chock=new T.CylinderGeometry(0.08,0.08,0.22,3)
 chock.rotateZ(PI/2); chock.rotateY(0.32); chock.translate(0.34,0.055,0.24)
 addPart(wParts,chock,0x947652)

 // 3. Forged iron wheel-guard hoops, signboard strap brackets, brass courtesy handbell & bean crock (1 draw).
 const mParts=[]
 const iron=0x2e3136,brass=0xc8a34c,glaze=0xc8bba4,glazeTop=0x6e4f38
 // Twin heavy forged-iron hub-guard hoops bolted around the lower bollard!
 for(const hy of [0.22,0.58]){
  const band=new T.TorusGeometry(0.112,0.012,6,14)
  band.rotateX(PI/2); band.translate(0,hy,0); addPart(mParts,band,iron)
 }
 // Forged iron signboard mounting brackets & bolt heads.
 for(const sx of [-0.36,0.48]){
  const br=new T.BoxGeometry(0.036,0.48,0.065)
  br.translate(sx,1.76,0.065); addPart(mParts,br,iron)
 }
 // Wrought-iron scroll lantern bracket projecting from the upper right side of the post!
 addPart(mParts,beamGeo([0.08,2.08,0],[0.42,2.12,0],0.012,0.010,6),iron)
 addPart(mParts,beamGeo([0.08,1.92,0],[0.34,2.10,0],0.010,0.008,6),iron)
 // Dull-brass courtesy handbell standing on the right side of the shelf!
 const ayBellTmp=[]
 addCastBellParts(ayBellTmp,{scale:0.070,yTop:0,bodyHex:brass,rimHex:0xe2be64,innerHex:0x3c2e16})
 for(const bg of ayBellTmp){bg.translate(0.24,0.998,0.18); mParts.push(bg)}
 const bellHdl=new T.CylinderGeometry(0.012,0.016,0.095,10)
 bellHdl.translate(0.24,1.045,0.18); addPart(mParts,bellHdl,0x4c3624)
 // Glazed stoneware pickled-bean crock with copper lid sitting beside the note!
 const cx=0.04,cy=0.905,cz=0.16
 const crock=new T.CylinderGeometry(0.062,0.068,0.145,14)
 crock.translate(cx,cy+0.072,cz); addPart(mParts,crock,glaze)
 const cRim=new T.CylinderGeometry(0.064,0.064,0.042,14)
 cRim.translate(cx,cy+0.132,cz); addPart(mParts,cRim,glazeTop)
 const cLid=new T.CylinderGeometry(0.066,0.066,0.016,14)
 cLid.translate(cx,cy+0.160,cz); addPart(mParts,cLid,0xa6aeb4)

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
  for(const d of disposables)d.dispose()
 })
}

// -- 3. The Hermits' Shared Granite & Chalk-Slate Well (the-hermits) ---------
// Two-course dry-laid Lake Nipissing granite fieldstone well curb, chamfered
// cedar well-house with split-shake gable roof, turned cedar windlass & coiled
// hemp rope, iron-hooped oak bucket left deliberately 2 inches east on the
// coping stone, plus the two-handwriting chalk slate, tea pouch & maple sugar.
// (3 draws total.)
export function hermitsSlateWell(m,far,kit,pr){
 if(far||!kit){
  m.round('stone',0x8a847c,0,0.36,0,0.82,0.72,0.82,10)
  m.box('oak',0x5c4632,0,1.95,0,1.9,0.52,1.25)
  return
 }
 const host=new T.Group()
 host.name='Hermits slate well'
 host.position.set(m.x,m.y,m.z)
 host.rotation.y=m.a||0
 kit.root.add(host)

 const disposables=[]

 // 1. Sculpted Lake Nipissing granite fieldstone well curb (3 staggered courses + apron boulders, 1 draw).
 const stones=[]
 const courses=[
  {y:0.14,r:0.70,n:10,sx:0.27,sy:0.18,sz:0.24,off:0.0},
  {y:0.38,r:0.69,n:10,sx:0.26,sy:0.17,sz:0.23,off:0.31},
  {y:0.61,r:0.69,n:10,sx:0.28,sy:0.13,sz:0.26,off:0.15}
 ]
 for(const c of courses){
  for(let i=0;i<c.n;i++){
   const a=c.off+i*PI*2/c.n
   stones.push({
    x:cos(a)*c.r,y:c.y,z:sin(a)*c.r,
    sx:c.sx+(i%2)*0.025,sy:c.sy,sz:c.sz+(i%3)*0.015,
    ry:-a+PI/2,rx:0.02*(i%2?1:-1),rz:0.02
   })
  }
 }
 // Four flat apron footing stones grounding the well curb into the forest clearing.
 for(let i=0;i<4;i++){
  const a=0.4+i*PI/2
  stones.push({x:cos(a)*0.92,y:0.05,z:sin(a)*0.92,sx:0.32,sy:0.10,sz:0.26,ry:a,rx:0,rz:0})
 }
 const granite=makeGraniteInstanced(stones,{seed:793,detail:2,castShadow:false,name:'Well granite curb'})
 host.add(granite)

 // 2. Chamfered cedar well-house, split-shake roof, windlass, hemp rope, oak bucket (2 in east!), chalk slate & tea pouch (1 draw).
 const wParts=[]
 const damp=(_,py)=>0.74+0.26*min(1,max(0,py/0.60))
 const cedar=0x6b533c,cedarDark=0x4e3c2b,shakeA=0x644f3b,shakeB=0x775e46,ropeCol=0xc9b38a
 // Dark recessed interior well water disc at y = 0.20 m so the stone shaft looks deep!
 const shaft=new T.CylinderGeometry(0.50,0.50,0.56,16,1,true)
 shaft.scale(-1,1,1); shaft.translate(0,0.34,0); addPart(wParts,shaft,0x25282c)
 const water=new T.CircleGeometry(0.50,16)
 water.rotateX(-PI/2); water.translate(0,0.22,0); addPart(wParts,water,0x1d2d34)
 // Twin stout cedar upright posts (y = 0..1.88 m) flanking the granite curb on east & west.
 for(const s of [-1,1]){
  const p=new T.BoxGeometry(0.13,1.88,0.13)
  p.translate(s*0.84,0.94,0); addPart(wParts,p,cedar,damp)
  // Diagonal roof eaves knee-braces!
  addPart(wParts,beamGeo([s*0.82,1.52,0],[s*0.48,1.88,0],0.036,0.034,6,{square:true}),cedarDark)
 }
 // Top tie-beam & ridge beam spanning between the posts.
 const tie=new T.BoxGeometry(1.92,0.10,0.11)
 tie.translate(0,1.84,0); addPart(wParts,tie,cedarDark)
 const ridge=new T.BoxGeometry(2.14,0.10,0.10)
 ridge.translate(0,2.46,0); addPart(wParts,ridge,cedarDark)
 // Gable rafters + overlapping split-cedar shake shingle roof courses on both slopes!
 for(const sz of [-1,1]){
  for(const sx of [-0.84,0,0.84]){
   addPart(wParts,beamGeo([sx,2.46,0],[sx,1.76,sz*0.88],0.042,0.038,6,{square:true}),cedarDark)
  }
  for(let row=0;row<4;row++){
   const t=(row+0.5)/4
   const ry=1.80+t*0.64,rz=sz*(0.84-t*0.76)
   const course=new T.BoxGeometry(2.16,0.034,0.27)
   course.rotateX(sz*0.66)
   course.translate(0,ry,rz)
   addPart(wParts,course,row%2?shakeA:shakeB)
  }
 }
 // Turned cedar windlass roller (y = 1.44 m) wrapped in coiled hemp rope + vertical drop line!
 const roller=new T.CylinderGeometry(0.088,0.088,1.54,14)
 roller.rotateZ(PI/2); roller.translate(0,1.44,0); addPart(wParts,roller,0x7d6247)
 for(let r=0;r<7;r++){
  const coil=new T.TorusGeometry(0.098,0.015,6,14)
  coil.rotateY(PI/2); coil.translate(-0.18+r*0.048,1.44,0)
  addPart(wParts,coil,ropeCol)
 }
 // Rope dropping from the windlass cleanly down to the oak bucket left 2 inches east!
 addPart(wParts,beamGeo([0.10,1.38,0.04],[0.16,0.98,0.56],0.014,0.013,7),ropeCol)
 // Stave-built oak well bucket sitting deliberately TWO INCHES EAST (x = +0.16, z = 0.56) on the front granite curb!
 const bx=0.16,by=0.73,bz=0.56
 const bBody=new T.CylinderGeometry(0.145,0.118,0.26,14,1,true)
 bBody.translate(bx,by+0.13,bz); addPart(wParts,bBody,0x7c5d3e)
 const bIn=new T.CylinderGeometry(0.140,0.113,0.255,14,1,true)
 bIn.scale(-1,1,1); bIn.translate(bx,by+0.13,bz); addPart(wParts,bIn,0x523c28)
 const bWtr=new T.CircleGeometry(0.135,14)
 bWtr.rotateX(-PI/2); bWtr.translate(bx,by+0.21,bz); addPart(wParts,bWtr,0x3a545e)
 // Wood-framed dark charcoal CHALK SLATE resting on the front-left stone curb (-0.34, y = 0.74, z = 0.56)!
 const sx=-0.34,sy=0.74,sz=0.56
 const slMat=new T.Matrix4().compose(
  new T.Vector3(sx,sy+0.10,sz),
  new T.Quaternion().setFromEuler(new T.Euler(-0.46,0.34,0)),
  new T.Vector3(1,1,1)
 )
 const pushS=(g,col)=>{g.applyMatrix4(slMat);addPart(wParts,g,col)}
 pushS(new T.BoxGeometry(0.28,0.20,0.018),0x785a3c)
 const face=new T.BoxGeometry(0.23,0.155,0.022); pushS(face,0x32363b)
 // Two chalk lines scratched on opposite edges of the slate ("BUCKET LEFT TWO INCHES EAST" / "WIND.")!
 for(const [lx,ly,lw] of [[-0.048,0.036,0.092],[-0.048,0.010,0.084],[0.058,-0.028,0.052]]){
  const ch=new T.BoxGeometry(lw,0.010,0.025); ch.translate(lx,ly,0); pushS(ch,0xebe7dc)
 }
 // Dry linen pouch of tea & pale golden lump of maple sugar sitting right beside the chalk slate!
 const pouch=new T.SphereGeometry(0.052,10,8)
 pouch.scale(1.1,0.75,0.85); pouch.translate(-0.56,0.76,0.38); addPart(wParts,pouch,0xdccca8)
 const sugar=new T.BoxGeometry(0.058,0.034,0.048)
 sugar.rotateY(0.4); sugar.translate(-0.48,0.75,0.48); addPart(wParts,sugar,0xd9a85e)

 // 3. Forged-iron windlass axle & S-crank, riveted iron bucket hoops & arched bail, ridge flashing (1 draw).
 const mParts=[]
 const iron=0x2c3035,steel=0x8c949c
 // Windlass iron axle journals on both posts + S-curved iron hand crank on the right post!
 for(const s of [-1,1]){
  const brg=new T.BoxGeometry(0.045,0.11,0.09)
  brg.translate(s*0.77,1.44,0); addPart(mParts,brg,iron)
 }
 addPart(mParts,beamGeo([0.84,1.44,0],[1.04,1.44,0],0.018,0.018,8),iron)
 addPart(mParts,beamGeo([1.04,1.44,0],[1.04,1.18,0.12],0.016,0.014,7),iron)
 addPart(mParts,beamGeo([1.04,1.18,0.12],[1.22,1.18,0.12],0.016,0.015,8),steel)
 // Two riveted iron hoops & arched bail handle on the oak well bucket!
 for(const [hy,hr] of [[0.06,0.126],[0.20,0.142]]){
  const hoop=new T.TorusGeometry(hr,0.008,6,16)
  hoop.rotateX(PI/2); hoop.translate(bx,by+hy,bz); addPart(mParts,hoop,iron)
 }
 const bail=new T.TorusGeometry(0.148,0.007,6,16,PI)
 bail.translate(bx,by+0.25,bz); addPart(mParts,bail,iron)
 // Galvanized ridge flashing cap strip running along the gable peak!
 const flash=new T.BoxGeometry(2.18,0.045,0.085)
 flash.translate(0,2.505,0); addPart(mParts,flash,0x767f86)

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

// -- 4. Aline Simard's Veranda Settle-Bench & Tea Service (the-porch) --------
// Hand-joined wide white-pine spindle-back veranda bench on flat granite
// flagstones, draped with Aline's soft knitted plum-and-cream wool shawl,
// carpenter's pencil, blue-rimmed enamel tea mugs, red oatcake biscuit copper &
// black cast-iron tea kettle waiting on a stone trivet. (3 draws total.)
export function porchTeaBench(m,far,kit,pr){
 if(far||!kit){
  m.box('oak',0x7a5e44,0,0.48,0,1.95,0.12,0.52)
  m.box('oak',0x6c523b,0,0.88,-0.22,1.95,0.42,0.08)
  return
 }
 const host=new T.Group()
 host.name='Porch tea bench'
 host.position.set(m.x,m.y,m.z)
 host.rotation.y=m.a||0
 kit.root.add(host)

 const disposables=[]

 // 1. Four broad flat Shield granite veranda flagstones grounding the settle-bench (1 draw).
 const slabs=[
  {x:-0.66,y:0.03,z: 0.08,sx:0.68,sy:0.10,sz:0.56,ry:0.12,rx:0,rz:0},
  {x: 0.66,y:0.03,z: 0.08,sx:0.70,sy:0.10,sz:0.58,ry:1.68,rx:0,rz:0},
  {x: 0.00,y:0.02,z: 0.48,sx:0.76,sy:0.09,sz:0.44,ry:0.05,rx:0,rz:0},
  {x: 1.18,y:0.04,z: 0.24,sx:0.44,sy:0.11,sz:0.42,ry:0.85,rx:0,rz:0}
 ]
 const granite=makeGraniteInstanced(slabs,{seed:809,detail:3,castShadow:false,name:'Porch hearth flagstones'})
 host.add(granite)

 // 2. Hand-joined white-pine spindle-back veranda bench, draped wool shawl & carpenter's pencil (1 draw).
 const wParts=[]
 const damp=(_,py)=>0.76+0.24*min(1,max(0,(py-0.06)/0.42))
 const pine=0x967552,pineDark=0x6b5139,pineHi=0xae8d66
 // Four sturdy mortised corner posts (front posts to armrests at 0.72 m; rear posts to crest rail at 0.98 m).
 for(const sx of [-0.92,0.92]){
  const fPost=new T.BoxGeometry(0.085,0.68,0.085)
  fPost.translate(sx,0.40,0.22); addPart(wParts,fPost,pineDark,damp)
  const rPost=new T.BoxGeometry(0.085,0.94,0.085)
  rPost.translate(sx,0.53,-0.22); addPart(wParts,rPost,pineDark,damp)
  // Shaped wide white-pine armrest plank & side stretcher rail.
  const arm=new T.BoxGeometry(0.11,0.042,0.56)
  arm.translate(sx,0.74,0.01); addPart(wParts,arm,pineHi)
  const sRail=new T.BoxGeometry(0.055,0.065,0.42)
  sRail.translate(sx,0.24,0); addPart(wParts,sRail,pineDark)
 }
 // Lower front & rear stretchers + three thick chamfered seat planks (top at y = 0.50 m)!
 const fStretch=new T.BoxGeometry(1.80,0.065,0.055)
 fStretch.translate(0,0.43,0.20); addPart(wParts,fStretch,pineDark)
 for(let i=0;i<3;i++){
  const plank=new T.BoxGeometry(1.88,0.046,0.145)
  plank.translate(0,0.482,-0.15+i*0.155)
  addPart(wParts,plank,i%2?pine:0x8c6c4a)
 }
 // Sculpted arched crest rail, lower back rail & 11 turned vertical spindles!
 const crest=new T.BoxGeometry(1.94,0.088,0.048)
 crest.translate(0,0.95,-0.22); addPart(wParts,crest,pineHi)
 const lowBack=new T.BoxGeometry(1.82,0.052,0.042)
 lowBack.translate(0,0.58,-0.22); addPart(wParts,lowBack,pineDark)
 for(let sp=0;sp<11;sp++){
  const x=-0.75+sp*0.15
  const spin=new T.CylinderGeometry(0.016,0.018,0.34,8)
  spin.translate(x,0.765,-0.22); addPart(wParts,spin,pine)
 }
 // Aline's soft folded knitted wool shawl draped organically over the left armrest & seat corner!
 const shGeo=new T.BoxGeometry(0.38,0.032,0.48,10,2,10)
 const sp=shGeo.attributes.position
 for(let k=0;k<sp.count;k++){
  const px=sp.getX(k),py=sp.getY(k),pz=sp.getZ(k)
  // Wrap over left armrest (x = -0.92, y = 0.76) and drape down both inner seat & outer flank!
  const dx=px
  const drop=dx<-0.06?-(dx+0.06)*(dx+0.06)*2.6:(dx>0.06?-(dx-0.06)*(dx-0.06)*1.8:0)
  const ripple=sin(pz*16)*0.010+cos(px*14)*0.006
  sp.setXYZ(k,-0.88+px*0.85,0.775+py+drop+ripple,0.02+pz*0.82)
 }
 shGeo.computeVertexNormals()
 addPart(wParts,shGeo,0x7e3b46)
 // Cream woven wool fringe trim strip along the shawl edge!
 const fringe=new T.BoxGeometry(0.045,0.026,0.38,2,1,10)
 fringe.translate(-0.72,0.735,0.02); addPart(wParts,fringe,0xe2d5ba)
 // Aline's flat red-cedar carpenter's pencil & folding rule resting on the right armrest!
 const pencil=new T.BoxGeometry(0.022,0.012,0.18)
 pencil.rotateY(0.28); pencil.translate(0.92,0.768,0.04); addPart(wParts,pencil,0xb8382c)

 // 3. Black cast-iron tea kettle on hearth stone, twin blue-rim enamel tea mugs & red oatcake copper (1 draw).
 const mParts=[]
 const castIron=0x282b30,enamel=0xe2e8ec,rimBlue=0x2b4d6e,redTin=0xa22c24,tinLid=0xc0c8ce
 // Heavy black cast-iron tea kettle resting on the right granite flagstone (x = 1.16, y = 0.10, z = 0.24)!
 const kx=1.16,ky=0.10,kz=0.24
 const kBase=new T.SphereGeometry(0.115,16,12)
 kBase.scale(1.0,0.72,1.0); kBase.translate(kx,ky+0.082,kz); addPart(mParts,kBase,castIron)
 const kLid=new T.CylinderGeometry(0.056,0.062,0.020,14)
 kLid.translate(kx,ky+0.165,kz); addPart(mParts,kLid,0x34383e)
 const kKnob=new T.SphereGeometry(0.016,8,6)
 kKnob.translate(kx,ky+0.188,kz); addPart(mParts,kKnob,0xc8a34c)
 // Curved kettle spout & arched cast-iron carrying bail!
 addPart(mParts,beamGeo([kx-0.09,ky+0.08,kz],[kx-0.175,ky+0.155,kz+0.02],0.022,0.012,8),castIron)
 const kBail=new T.TorusGeometry(0.115,0.008,6,16,PI)
 kBail.translate(kx,ky+0.135,kz); addPart(mParts,kBail,0x3a3e45)
 // Twin enamelware tea mugs with cobalt-blue rolled rims sitting on the right end of the seat planks!
 for(const [mx,mz] of [[0.34,0.04],[0.50,-0.04]]){
  const mug=new T.CylinderGeometry(0.046,0.042,0.094,14)
  mug.translate(mx,0.552,mz); addPart(mParts,mug,enamel)
  const mRim=new T.TorusGeometry(0.046,0.006,6,14)
  mRim.rotateX(PI/2); mRim.translate(mx,0.599,mz); addPart(mParts,mRim,rimBlue)
  const mHdl=new T.TorusGeometry(0.024,0.006,6,10,PI*1.3)
  mHdl.rotateZ(-PI*0.65); mHdl.translate(mx+0.046,0.552,mz); addPart(mParts,mHdl,rimBlue)
 }
 // Aline's famous red rectangular oatcake biscuit copper resting cleanly on the bench seat (x = 0.68)!
 const copper=new T.BoxGeometry(0.22,0.115,0.16)
 copper.rotateY(-0.16); copper.translate(0.68,0.562,0.04); addPart(mParts,copper,redTin)
 const tLid=new T.BoxGeometry(0.23,0.022,0.17)
 tLid.rotateY(-0.16); tLid.translate(0.68,0.626,0.04); addPart(mParts,tLid,tinLid)
 // Forged-iron angle brackets bracing both armrests.
 for(const sx of [-0.92,0.92]){
  const br=new T.BoxGeometry(0.032,0.09,0.09)
  br.translate(sx,0.68,0.17); addPart(mParts,br,castIron)
 }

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

// -- 5. Watchman's Wire-Lashed Brass Spyglass Tripod (spyglass-tripod) -------
// Three naturally crooked bush-cedar sapling legs anchored into a West Arm
// granite outcrop, lashed at the apex with twisted baling wire, holding a
// multi-draw weathered dull-brass nautical spyglass aimed over the water,
// with the watchman's open tally box, pencilled log & ink bottle at its foot.
// (3 draws total.)
export function watchmanSpyglassTripod(m,far,kit,pr){
 if(far||!kit){
  for(let i=0;i<3;i++){
   const a=i*PI*2/3
   m.beam('oak',0x6c5640,[cos(a)*0.55,0,sin(a)*0.55],[0,1.25,0],0.032,0.024)
  }
  m.beam('brass',0xc29e4c,[0,1.34,-0.32],[0,1.38,0.44],0.042,0.032)
  return
 }
 const host=new T.Group()
 host.name='Watchman spyglass tripod'
 host.position.set(m.x,m.y,m.z)
 host.rotation.y=m.a||0
 kit.root.add(host)

 const disposables=[]

 // 1. Layered West Arm granite outcrop pedestal anchoring the crooked tripod legs (1 draw).
 const stones=[
  {x: 0.00,y:0.08,z: 0.00,sx:0.86,sy:0.20,sz:0.82,ry:0.35,rx:0,rz:0},
  {x: 0.56,y:0.12,z: 0.34,sx:0.54,sy:0.24,sz:0.46,ry:1.42,rx:-0.02,rz:0.02},
  {x:-0.52,y:0.06,z: 0.42,sx:0.48,sy:0.16,sz:0.44,ry:2.45,rx:0.02,rz:-0.02},
  {x:-0.12,y:0.07,z:-0.58,sx:0.58,sy:0.18,sz:0.46,ry:0.92,rx:0,rz:0}
 ]
 const granite=makeGraniteInstanced(stones,{seed:811,detail:3,castShadow:false,name:'Watchman outcrop granite'})
 host.add(granite)

 // 2. Three genuinely crooked bush-cedar sapling legs, saddle cradle, open tally box & cordial flask (1 draw).
 const wParts=[]
 const damp=(_,py)=>0.74+0.26*min(1,max(0,py/0.55))
 const legSpecs=[
  [[-0.56,0.12, 0.44],[-0.34,0.68, 0.28],[-0.06,1.22, 0.04],[ 0.08,1.38,-0.06]],
  [[ 0.54,0.14, 0.38],[ 0.34,0.66, 0.16],[ 0.06,1.22, 0.03],[-0.07,1.37,-0.05]],
  [[-0.08,0.12,-0.62],[ 0.02,0.70,-0.32],[ 0.00,1.23,-0.05],[ 0.02,1.39, 0.06]]
 ]
 for(let i=0;i<legSpecs.length;i++){
  const pts=legSpecs[i].map(p=>new T.Vector3(p[0],p[1],p[2]))
  const tube=new T.TubeGeometry(new T.CatmullRomCurve3(pts),14,0.030,8,false)
  addPart(wParts,tube,i===1?0x765e46:0x66503a,damp)
 }
 // Carved cedar Y-cradle block lashed onto the tripod apex (y = 1.32 m).
 const cradle=new T.BoxGeometry(0.11,0.065,0.14)
 cradle.translate(0,1.31,0); addPart(wParts,cradle,0x5a442f)
 // Leather-wrapped grip sleeve around the middle draw of the brass spyglass (warm saddle brown)!
 const grip=new T.CylinderGeometry(0.042,0.040,0.28,16)
 grip.rotateX(PI/2-0.06); grip.rotateY(-0.55)
 grip.translate(0.0,1.43,0.0); addPart(wParts,grip,0x613c24)
 // Watchman's open dovetailed cedar tally box resting squarely on the front-right granite rock (0.56, y = 0.36, 0.34)!
 const bx=0.56,by=0.355,bz=0.34
 const bMat=new T.Matrix4().compose(
  new T.Vector3(bx,by,bz),
  new T.Quaternion().setFromEuler(new T.Euler(0,0.48,0)),
  new T.Vector3(1,1,1)
 )
 const pushB=(g,col)=>{g.applyMatrix4(bMat);addPart(wParts,g,col)}
 pushB(new T.BoxGeometry(0.32,0.095,0.22),0x74583c)
 // Open propped box lid revealing the pencilled boom-raft tally sheets inside!
 const lid=new T.BoxGeometry(0.32,0.022,0.22)
 lid.rotateX(-1.28); lid.translate(0,0.14,-0.13); pushB(lid,0x654c33)
 const logSheet=new T.BoxGeometry(0.26,0.014,0.17)
 logSheet.translate(0,0.052,0); pushB(logSheet,0xf0e6cc)
 const pencil=new T.CylinderGeometry(0.006,0.006,0.15,6)
 pencil.rotateZ(PI/2); pencil.rotateY(0.24); pencil.translate(0.02,0.064,0.04); pushB(pencil,0xc89a52)
 // Wicker-cased warm cordial flask standing beside the tally box!
 const flask=new T.CylinderGeometry(0.036,0.042,0.135,12)
 flask.translate(0.32,0.365,0.48); addPart(wParts,flask,0xb89660)
 const cork=new T.CylinderGeometry(0.014,0.016,0.026,8)
 cork.translate(0.32,0.445,0.48); addPart(wParts,cork,0x8a6a42)

 // 3. Twisted iron wire lashing, hinged brass elevation yoke & multi-draw weathered brass spyglass + ink bottle (1 draw).
 const mParts=[]
 const brass=0xc29e4c,brassHi=0xd8b45e,wire=0x464a50,lensCol=0x263c48,inkCol=0x242c36
 // Dense coils of twisted galvanized baling wire lashing the three cedar poles together at the apex!
 for(let w=0;w<6;w++){
  const loop=new T.TorusGeometry(0.072+(w%2)*0.008,0.007,6,16)
  loop.rotateX(PI/2+0.28*(w%3-1)); loop.rotateY(w*0.52)
  loop.translate(0,1.20+w*0.018,0); addPart(mParts,loop,wire)
 }
 // Forged-iron spike ferrules on the lower feet of the three tripod legs.
 for(const [fx,fy,fz] of [[-0.56,0.13,0.44],[0.54,0.15,0.38],[-0.08,0.13,-0.62]]){
  const fer=new T.CylinderGeometry(0.033,0.022,0.09,8)
  fer.translate(fx,fy,fz); addPart(mParts,fer,wire)
 }
 // Hinged dull-brass elevation yoke & thumbscrew clamping the spyglass onto the cradle!
 const yoke=new T.TorusGeometry(0.052,0.009,6,14,PI)
 yoke.rotateX(PI); yoke.rotateY(-0.55); yoke.translate(0,1.40,0); addPart(mParts,yoke,brass)
 const pin=new T.CylinderGeometry(0.012,0.012,0.09,8)
 pin.translate(0,1.35,0); addPart(mParts,pin,brassHi)
 // Multi-draw weathered dull-brass nautical spyglass (0.86 m long) aimed out across West Arm!
 const sgMat=new T.Matrix4().compose(
  new T.Vector3(0,1.43,0),
  new T.Quaternion().setFromEuler(new T.Euler(-0.06,-0.55,0,'YXZ')),
  new T.Vector3(1,1,1)
 )
 const pushSG=(g,col)=>{g.applyMatrix4(sgMat);addPart(mParts,g,col)}
 // Main brass barrel, stepped rear eyepiece draw-tube, focusing ring, front brass barrel & flared sun-shade hood!
 const segs=[
  [0.038,0.038,0.38, 0.00,brass],
  [0.031,0.031,0.22, 0.28,brassHi],
  [0.024,0.024,0.14, 0.43,brass],
  [0.044,0.041,0.20,-0.24,brassHi],
  [0.048,0.044,0.10,-0.38,brass]
 ]
 for(const [rTop,rBot,len,dz,col] of segs){
  const g=new T.CylinderGeometry(rTop,rBot,len,18)
  g.rotateX(PI/2); g.translate(0,0,dz); pushSG(g,col)
 }
 // Knurled brass trim rings between telescoping draws & dark blue-green glass objective lens!
 for(const [dz,r] of [[-0.33,0.047],[-0.14,0.043],[0.17,0.040],[0.36,0.033],[0.50,0.026]]){
  const ring=new T.TorusGeometry(r,0.006,6,18)
  ring.translate(0,0,dz); pushSG(ring,brassHi)
 }
 const lens=new T.CircleGeometry(0.043,16)
 lens.rotateY(PI); lens.translate(0,0,-0.425); pushSG(lens,lensCol)
 // Pocket glass ink bottle & brass compass sitting beside the open tally box!
 const ink=new T.CylinderGeometry(0.024,0.028,0.068,10)
 ink.translate(0.42,0.345,0.20); addPart(mParts,ink,inkCol)
 const comp=new T.CylinderGeometry(0.034,0.036,0.014,14)
 comp.translate(0.72,0.33,0.44); addPart(mParts,comp,brassHi)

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

// -- 6. Runaway Ox's Cider Barrel, Shed Brass Bell & Pie Tin (runaway-ox-hollow)
// Canted stave-built weathered-oak cider hogshead chocked on mossy hardwood
// granite boulders with loose sprung iron hoops, spilled red windfall apples,
// Hector's shed dull-brass ox-collar bell & harness leather strap, two crimped
// copper tourtiere pie-dishes & stitched leather coin purse in the moss.
// (3 draws total.)
export function oxCiderBarrel(m,far,kit,pr){
 if(far||!kit){
  m.round('oak',0x765438,0,0.46,0,0.44,0.52,0.44,10)
  return
 }
 const host=new T.Group()
 host.name='Ox cider barrel'
 host.position.set(m.x,m.y,m.z)
 // Turn the canted cider hogshead, spilled apples, brass bell & pie tins cleanly toward the prompt camera.
 host.rotation.y=0.65
 kit.root.add(host)

 const disposables=[]

 // 1. Four mossy hardwood-hollow granite chock stones & moss plinth in front of the hogshead (1 draw).
 const stones=[
  {x:-0.42,y:0.08,z: 0.14,sx:0.34,sy:0.18,sz:0.30,ry:0.35,rx:0.02,rz:-0.02},
  {x: 0.44,y:0.07,z:-0.12,sx:0.32,sy:0.16,sz:0.28,ry:1.65,rx:-0.02,rz:0.02},
  {x: 0.24,y:0.06,z: 0.54,sx:0.42,sy:0.14,sz:0.34,ry:0.88,rx:0.00,rz:0.00},
  {x:-0.26,y:0.05,z: 0.62,sx:0.36,sy:0.12,sz:0.32,ry:2.40,rx:0.00,rz:0.00}
 ]
 const granite=makeGraniteInstanced(stones,{seed:823,detail:3,castShadow:false,name:'Hollow chock boulders'})
 host.add(granite)

 // 2. Bulging stave-built oak cider hogshead, companion upright cask, windfall apples, leather strap & coin purse (1 draw).
 const wParts=[]
 const damp=(_,py)=>0.74+0.26*min(1,max(0,py/0.45))
 const oakA=0x7c5a3b,oakB=0x6e4e32,headCol=0x8d6c49,leather=0x59341d
 // Build a bulging 14-stave weathered-oak cider hogshead tipped at a 16-deg angle from Hector's horn!
 const bMat=new T.Matrix4().compose(
  new T.Vector3(-0.08,0.46,-0.02),
  new T.Quaternion().setFromEuler(new T.Euler(0.14,0.22,-0.28)),
  new T.Vector3(1,1,1)
 )
 const addBarrel=(parts,mPartsOut,mat,rMid,rEnd,h,sprung)=>{
  const nStaves=16
  for(let i=0;i<nStaves;i++){
   const a=i*PI*2/nStaves
   const st=new T.BoxGeometry(0.148,h,0.034,1,6,1)
   const p=st.attributes.position
   for(let k=0;k<p.count;k++){
    const px=p.getX(k),py=p.getY(k),pz=p.getZ(k)
    const u=py/(h*0.5)
    const bulge=rEnd+(rMid-rEnd)*(1-u*u)
    p.setXYZ(k,px,py,pz+bulge)
   }
   st.computeVertexNormals()
   st.rotateY(a)
   st.applyMatrix4(mat)
   addPart(parts,st,i%2?oakA:oakB)
  }
  // Recessed planked oak barrel heads at top & bottom chime!
  for(const s of [-1,1]){
   const hd=new T.CylinderGeometry(rEnd-0.012,rEnd-0.012,0.032,14)
   hd.translate(0,s*(h*0.5-0.045),0)
   hd.applyMatrix4(mat)
   addPart(parts,hd,headCol)
  }
  // Four forged dark-iron barrel hoops (top chime hoop slightly sprung/cocked on the main hogshead!).
  const hoopH=[-h*0.43,-h*0.18,h*0.18,h*0.43]
  for(let hi=0;hi<hoopH.length;hi++){
   const hy=hoopH[hi]
   const u=hy/(h*0.5)
   const hr=rEnd+(rMid-rEnd)*(1-u*u)+0.018
   const hp=new T.CylinderGeometry(hr,hr,0.036,18,1,true)
   if(sprung&&hi===3){hp.rotateZ(0.08);hp.translate(0.015,hy+0.02,0)}
   else hp.translate(0,hy,0)
   hp.applyMatrix4(mat)
   addPart(mPartsOut,hp,hi===3&&sprung?0x4c362a:0x303338)
  }
 }

 const mParts=[]
 addBarrel(wParts,mParts,bMat,0.34,0.28,0.88,true)
 // Second smaller weathered cider keg standing upright slightly behind-left for rich silhouette!
 const bMat2=new T.Matrix4().compose(
  new T.Vector3(-0.62,0.36,-0.36),
  new T.Quaternion().setFromEuler(new T.Euler(0.04,0.6,0.05)),
  new T.Vector3(1,1,1)
 )
 addBarrel(wParts,mParts,bMat2,0.27,0.22,0.72,false)
 // Popped wooden cider bung & carved applewood spigot lying near the front rock!
 const bung=new T.CylinderGeometry(0.024,0.018,0.055,8)
 bung.rotateZ(PI/2); bung.rotateY(0.5); bung.translate(-0.18,0.18,0.52); addPart(wParts,bung,0xa88254)
 // Broad chestnut-brown ox harness leather strap draped across the front shoulder of the cider barrel!
 const strapPts=[
  new T.Vector3(-0.34,0.84,0.14),new T.Vector3(-0.12,0.92,0.18),
  new T.Vector3(0.16,0.82,0.28),new T.Vector3(0.28,0.44,0.36),
  new T.Vector3(0.26,0.19,0.50)
 ]
 const strapGeo=new T.TubeGeometry(new T.CatmullRomCurve3(strapPts),14,0.024,6,false)
 strapGeo.scale(1.0,0.45,1.0)
 strapGeo.translate(0,0.48,0)
 // Rebuild clean flat strap directly along the real-world path without vertical scale shift!
 const strapPts2=[
  new T.Vector3(-0.28,0.82,0.10),new T.Vector3(-0.04,0.90,0.16),
  new T.Vector3(0.18,0.78,0.26),new T.Vector3(0.26,0.44,0.36),
  new T.Vector3(0.24,0.20,0.52)
 ]
 const strapTube=new T.TubeGeometry(new T.CatmullRomCurve3(strapPts2),16,0.022,6,false)
 addPart(wParts,strapTube,leather)
 // Plump stitched leather 16-coin reward purse sitting in the moss beside the pie tins!
 const purse=new T.SphereGeometry(0.068,10,8)
 purse.scale(1.1,0.72,0.92); purse.translate(-0.24,0.19,0.64); addPart(wParts,purse,0x6e4224)
 // Ten glossy red-and-gold windfall cider apples spilled across the barrel top and mossy foreground!
 const appleSpots=[
  [-0.08,0.89,-0.04,0.042,0xb22820],
  [ 0.04,0.88, 0.06,0.039,0xc83a24],
  [-0.22,0.19, 0.44,0.041,0xb82e22],
  [-0.06,0.16, 0.56,0.038,0xd48e32],
  [ 0.08,0.15, 0.68,0.040,0xaa241e],
  [ 0.46,0.16, 0.36,0.039,0xc43624],
  [ 0.52,0.14, 0.52,0.037,0xd89a38],
  [-0.44,0.20, 0.28,0.040,0xb42a20],
  [-0.38,0.15, 0.48,0.038,0xc23822],
  [ 0.34,0.22,-0.02,0.040,0xba2c20]
 ]
 for(let i=0;i<appleSpots.length;i++){
  const [ax,ay,az,ar,acol]=appleSpots[i]
  addApplePart(wParts,ax,ay,az,ar,acol,0.22*(i%3-1),i*0.9)
 }

 // 3. Iron barrel hoops (above) + Hector's large cast dull-brass ox-collar bell & twin tourtiere pie-tins (1 draw).
 const brass=0xc8a34c,brassHi=0xdeb95e,copper=0xb4bcc2,iron=0x2e3136
 // Hector's shed cast dull-brass ox-collar bell lying cleanly on the front-right mossy granite rock (0.24, 0.21, 0.52)!
 const bellParts=[]
 addCastBellParts(bellParts,{scale:0.125,yTop:0,bodyHex:brass,rimHex:brassHi,innerHex:0x3a2d15})
 const bellRot=new T.Matrix4().compose(
  new T.Vector3(0.26,0.235,0.52),
  new T.Quaternion().setFromEuler(new T.Euler(1.38,0.45,-0.25)),
  new T.Vector3(1,1,1)
 )
 for(const bg of bellParts){bg.applyMatrix4(bellRot); mParts.push(bg)}
 // Iron ox-bell clapper & top harness loop ring!
 const clp=new T.SphereGeometry(0.018,8,6)
 clp.translate(0.32,0.20,0.63); addPart(mParts,clp,iron)
 const bLoop=new T.TorusGeometry(0.024,0.007,6,12)
 bLoop.translate(0.25,0.24,0.50); addPart(mParts,bLoop,brassHi)
 // Brass harness buckle gleaming on the leather strap over the barrel shoulder!
 const buckle=new T.TorusGeometry(0.034,0.008,6,10)
 buckle.rotateX(0.4); buckle.translate(0.16,0.78,0.28); addPart(mParts,buckle,brassHi)
 // Two crimped galvanized-copper tourtiere pie-dishes stacked beside Hector's bell (-0.02, 0.19, 0.62)!
 for(let p=0;p<2;p++){
  const px=-0.02+p*0.04,py=0.175+p*0.042,pz=0.62-p*0.03
  const pan=new T.CylinderGeometry(0.118,0.095,0.036,18)
  pan.translate(px,py,pz); addPart(mParts,pan,copper)
  const rim=new T.TorusGeometry(0.118,0.007,6,18)
  rim.rotateX(PI/2); rim.translate(px,py+0.018,pz); addPart(mParts,rim,0xcbd2d8)
  // Crimped copper seal lid on top pie!
  if(p===1){
   const lid=new T.CylinderGeometry(0.114,0.116,0.010,18)
   lid.translate(px,py+0.022,pz); addPart(mParts,lid,0xd6dce0)
  }
 }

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
