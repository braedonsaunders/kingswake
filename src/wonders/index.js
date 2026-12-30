import * as T from 'three'
import {stakeRate} from './voices.js'
import {addPart,mergeParts,beamGeo,onKitClose,sharedTimberMaterial,sharedPaintedWoodMaterial,sharedMetalMaterial,addCastBellParts} from './stopArt.js'
import {liftDeck} from './motion.js'
import {instruments} from './instruments.js'
import {postMarks} from './postMarks.js'
import {survey,cliff} from './survey.js'
import {raft,sleeper} from './flotilla.js'
import {lamps} from './lamps.js'
import {evaporator,skein,smeltRun,ciderPress,iceHarvest,berryPicnic,boxSocial,icePromenade} from './year.js'
import {reels,churn,candles} from './shorework.js'
import {barberStump,choirShell,pikeNotchPost,oxCollarPost,snowGaugeMast,shoalBeaconLens,railAnvilForge,shingleHorse,sleighRunners,whirlpoolKeg} from './weakStops.js'
import {boiler,cedarPipe} from './steam.js'
import {quittingWatchRock,gooseWatchGlass,portageStiltRack,leaningTableRock,ironRungOutcrop,copperWashBoiler} from './plainProps.js'
import {rootCellar,mapleArchKettle,bushCiderPress,eelWeirCreel,blueberryBarrenLedge} from './plainPropsB.js'
import {wagerBiscuitTin,echoMegaphoneSeat,heronShelfBench,tinCanMilepost,tincanPointBench} from './plainPropsC.js'
import {scarecrowBallotTin,surveyChainStakes,pikeCurioTable,warmGraniteShelf,cedarPointBench} from './plainPropsD.js'
import {ferryFarePost,afterYouPost,hermitsSlateWell,porchTeaBench,watchmanSpyglassTripod,oxCiderBarrel} from './plainPropsE.js'
import {heliotropeTower,heliotropeVane,waystationSign} from './swPropsA.js'
import {fairgroundCapstan,fairgroundBellStriker,fairgroundGate} from './swPropsB.js'
import {creameryWindmill,creameryCheesePress,creameryMilkStand} from './swPropsC.js'
import {handcar,pikeVane,reefBell,mudhen} from './ironwork.js'
import {shirts,apple,woodland} from './woodland.js'
import {goose} from './goose.js'
import {steeple} from './steeple.js'
import {hill} from './ice.js'
import {ballroom} from './ballroom.js'
import {carousel} from './carousel.js'
import {bright} from './bright.js'
import {light} from './light.js'
import {grand} from './grand.js'
import {pickerel} from './pickerel.js'
import {highTrestle} from './trestle.js'
import {fallenPineSaw} from './pineSaw.js'
import {wasiMillGorge,wasiWeighWagon} from './wasiGorge.js'
import {laVaseDivideStone,laVaseStreetWear} from './divideCairn.js'
import {yellekWaterTower,yellekTurntable,yellekSidingTrack} from './yellekRail.js'
import {vernerCheeseGallows,vernerFailedPlans,vernerYardQueue,vernerVatHall} from './vernerCheese.js'
import {escarpmentTower,escarpmentYard,escarpmentSignalShack} from './escarpmentTower.js'
import {snowPloughBarn,snowPloughYard,depotWarmingOffice} from './snowPloughDepot.js'
import {mileZeroQuarryDerrick,mileZeroQuarryShed,mileZeroQuarryYard,distantMileZeroQuarry} from './mileZeroQuarry.js'
import {veuveTrestleAbutment,veuveFlagmanBox,veuveTrestleYard,distantVeuveTrestle} from './veuveTrestle.js'
import {tollArchMonument,tollArchAlcove,tollArchYard,distantTollArch} from './tollArch.js'
import {mooseVanityMirror,greatPotholeMonument,honestyPieSafe,overlyHonestFingerpost,wirelessOttawaPhone,bearProofMailbox,fenceGateNoFence} from './northFinds.js'
import {registerBuilding,registerProp} from '../settle/registry.js'
import {doors,oddThings,wonderHeight,inDays} from '../../shared/wonders.js'
import {gatePosition} from '../../shared/swing.js'
import {from} from '../../shared/plan.js'
import {markAt,toWorld} from '../../shared/sites.js'
import {cecilTubPos} from '../../shared/pair.js'
import {weatherAt} from '../../shared/skies.js'
import {fogPower} from '../../shared/fog.js'

const {PI,hypot}=Math
const lacquer=[0x9d3426,0x22595b,0xb97a32,0x415879,0x51653b,0x714356,0xe4d4b4]
function door(m,i,far){
 const c=lacquer[i%7],frame=i%3?0xe5d5b6:0x59382b,h=2.17+(i%4)*.08
 m.box('plain',frame,0,-.18,0,1.44,h+.28,.17)
 m.box('plain',c,0,0,0,1.17,h,.19)
 m.box('plain',frame,0,h+.1,0,1.6,.095,.32)
 if(far)return
 for(const f of [-1,1]){
  const b=m.at(0,0,0,f<0?PI:0)
  for(const x of [-.27,.27])for(const [y,H] of [[.16,.68],[1.06,h-1.2]]){
   b.box('plain',0x392524,x,y,.1,.445,H,.025)
   b.box('plain',c,x,y+.023,.12,.4,H-.046,.03)
   b.box('plain',c,x,y+.073,.14,.31,H-.146,.025)
  }
  b.box('plain',frame,0,.02,.12,1.39,.06,.19)
  b.box('plain',0x372821,f*.452,.855,.113,.104,.18,.028)
  b.round('brass',0xe5ab55,f*.452,.91,.17,.05,.07,.044)
  for(const x of [-.66,.66])b.box('plain',frame,x,.1,.1,.08,h,.06)
 }
 m.box('brass',0xe5ab55,0,1.32,.104,.11,.26,.04)
 m.tube('brass',0xfac36a,Array.from({length:13},(_,j)=>[.086*Math.sin(j*PI/6),1.37+.102*Math.cos(j*PI/6),.18]),.017,6)
}
function field(b,s,pr,far){
 for(const [i,o] of doors.entries()){
  const p=from(pr,o.x,o.z)
  door(b.at(p.x,wonderHeight(s,p),p.z,(pr.a||0)+o.a),i,far)
 }
}
function buildDoors(kit,pr){
 const {site:s}=kit
 const host=new T.Group()
 host.name='Field of doors'
 kit.root.add(host)

 const disposables=[]
 const timberMat=sharedTimberMaterial()
 const metalMat=sharedMetalMaterial()
 const wParts=[],mParts=[]

 // Rich weathered heritage paint palette (de-saturated slightly from cartoon lacquer so grain reads!)
 const doorPaints=[0x8e3124,0x255658,0xb07430,0x3c5270,0x485c37,0x693d4f,0xd8cbb0]
 const knobProfile=[
  new T.Vector2(0.036,0.000),new T.Vector2(0.036,0.010),new T.Vector2(0.014,0.014),
  new T.Vector2(0.013,0.042),new T.Vector2(0.026,0.052),new T.Vector2(0.032,0.068),
  new T.Vector2(0.026,0.084),new T.Vector2(0.004,0.090)
 ]
 const brassCol=0xb89649,brassHi=0xc9a858,ironEsc=0x2c2a2c

 const mRot=new T.Matrix4()
 for(const [i,o] of doors.entries()){
  const p=from(pr,o.x,o.z)
  const wy=wonderHeight(s,p),ang=(pr.a||0)+o.a
  const c=doorPaints[i%doorPaints.length]
  const frame=i%3?0xddd1b6:0x543629
  const sillCol=i%3?0x7d6d58:0x432b20
  const grooveCol=0x2a1e1b
  const h=2.17+(i%4)*0.08

  mRot.makeRotationY(ang).setPosition(p.x,wy,p.z)
  const pushW=(g,col,fn)=>{g.applyMatrix4(mRot);addPart(wParts,g,col,fn)}
  const pushM=(g,col,fn)=>{g.applyMatrix4(mRot);addPart(mParts,g,col,fn)}
  const boxW=(w,H,d,cx,yBot,cz,col,fn)=>{
   const g=new T.BoxGeometry(w,H,d)
   g.translate(cx,yBot+H*0.5,cz)
   pushW(g,col,fn)
  }
  const damp=(_,py)=>0.80+0.20*Math.min(1,Math.max(0,(py-(wy+0.02))/0.55))

  // Weathered timber threshold sill & outer frame jambs
  boxW(1.50,0.085,0.25,0,-0.04,0,sillCol,damp)
  for(const sx of [-0.65,0.65])boxW(0.145,h+0.26,0.185,sx,-0.16,0,frame,damp)
  // Upper transom head jamb + stepped architectural cornice crown header
  boxW(1.46,0.125,0.195,0,h-0.01,0,frame)
  boxW(1.56,0.055,0.255,0,h+0.105,0,frame)
  boxW(1.66,0.070,0.325,0,h+0.155,0,frame)

  // Solid painted timber door leaf core (with subtle damp weathering near bottom rail)
  boxW(1.17,h,0.125,0,0,0,c,damp)

  // Front & back 4-panel recessed carpentry: stiles, rails, bevelled raised panels & moulded trim!
  for(const f of [-1,1]){
   const zFace=f*0.064
   // Outer casing pilasters framing each jamb face
   for(const sx of [-0.655,0.655])boxW(0.095,h+0.04,0.048,sx,0.04,f*0.095,frame,damp)
   // Vertical stiles & center mullion standing proud of panel recess
   for(const sx of [-0.525,0,0.525])boxW(0.115,h-0.02,0.036,sx,0.01,zFace+f*0.014,c,damp)
   // Bottom kick rail, lock rail & top rail
   boxW(1.15,0.18,0.038,0,0.01,zFace+f*0.014,c,damp)
   boxW(1.15,0.21,0.038,0,0.85,zFace+f*0.014,c)
   boxW(1.15,0.15,0.038,0,h-0.16,zFace+f*0.014,c)

   // 4 bevelled raised inner wood panels with subtle crisp ogee shadow recess
   for(const px of [-0.268,0.268]){
    for(const [py,pH] of [[0.20,0.63],[1.08,h-1.26]]){
     // Subtle recessed shadow moulding groove
     boxW(0.40,pH,0.012,px,py,zFace+f*0.005,grooveCol)
     // Raised bevelled panel field
     boxW(0.34,pH-0.06,0.022,px,py+0.03,zFace+f*0.015,c,
      (_,vy)=>0.90+0.12*Math.min(1,Math.max(0,(vy-(wy+py))/pH)))
     boxW(0.28,pH-0.12,0.014,px,py+0.06,zFace+f*0.024,c)
    }
   }

   // Forged dark-iron escutcheon lockplate + keyhole boss on the lock stile
   const esc=new T.BoxGeometry(0.088,0.21,0.016)
   esc.translate(0.455,0.955,f*0.095)
   pushM(esc,ironEsc)

   // Turned dull-brass doorknob (LatheGeometry rose + shank + smooth rounded knob!)
   const knob=new T.LatheGeometry(knobProfile,14)
   knob.rotateX(f>0?PI/2:-PI/2)
   knob.translate(0.455,0.955,f*0.098)
   pushM(knob,brassCol)
  }

  // Two brass strap-hinge knuckles along the left jamb edge
  for(const hy of [0.38,h-0.36]){
   const kn=new T.CylinderGeometry(0.016,0.016,0.12,8)
   kn.translate(-0.585,hy,0.082)
   pushM(kn,ironEsc)
  }

  // Cast-brass front door knocker (shield backplate + strike stud + circular ring!)
  const plate=new T.BoxGeometry(0.095,0.24,0.022)
  plate.translate(0,1.44,0.104)
  pushM(plate,brassCol)
  const stud=new T.CylinderGeometry(0.022,0.026,0.024,10)
  stud.rotateX(PI/2)
  stud.translate(0,1.34,0.118)
  pushM(stud,brassHi)
  const ring=new T.TorusGeometry(0.084,0.015,8,18)
  ring.translate(0,1.41,0.138)
  pushM(ring,brassHi)
 }

 const woodGeo=mergeParts(wParts)
 const metalGeo=mergeParts(mParts)
 disposables.push(woodGeo,metalGeo)
 const woodMesh=new T.Mesh(woodGeo,timberMat)
 woodMesh.castShadow=true
 woodMesh.receiveShadow=true
 const metalMesh=new T.Mesh(metalGeo,metalMat)
 metalMesh.castShadow=false
 metalMesh.receiveShadow=true
 host.add(woodMesh,metalMesh)

 onKitClose(kit,()=>{
  host.removeFromParent()
  for(const d of disposables)d.dispose()
 })
}
registerProp('bee-shirts',shirts)
registerProp('doors',(kit,pr)=>buildDoors(kit,pr))
// Leave room to walk between the four voices. The first, third, fifth
// and last boxes stand at the four taps marked out by the beekeeper.
registerProp('tuned-hives',(kit,pr)=>{
 const {site:s,ground}=kit
 const rows=s.settle.props.filter(p=>p.custom==='tuned-hives'),i=rows.indexOf(pr)
 // Build all 11 Langstroth hives across all 4 rows in a single merged 2-draw pass!
 if(i>0)return
 const host=new T.Group()
 host.name='Tuned apiary hives'
 kit.root.add(host)

 const disposables=[]
 const paintMat=sharedPaintedWoodMaterial()
 const metalMat=sharedMetalMaterial()
 const wParts=[],mParts=[]
 const rowPaints=[0x8c4e2e,0x556f5b,0x365672,0x8d3728]
 const counts=[2,2,6,1]
 const standCol=0x5f4430,creamCol=0xeae2cb,gripCol=0x735030,slotCol=0x231a15,tinCap=0xaab2b8,brassCol=0xb89a4e

 for(let r=0;r<rows.length;r++){
  const row=rows[r],next=rows[r+1]||row,n=counts[r]||1,paint=rowPaints[r%rowPaints.length]
  const ang=row.a||0
  const mRot=new T.Matrix4()
  for(let j=0;j<n;j++){
   const hx=row.x+(next.x-row.x)*j/n,hz=row.z+(next.z-row.z)*j/n,hy=ground(hx,hz)
   mRot.makeRotationY(ang).setPosition(hx,hy,hz)
   const pushW=(g,col,fn)=>{g.applyMatrix4(mRot);addPart(wParts,g,col,fn)}
   const pushM=(g,col,fn)=>{g.applyMatrix4(mRot);addPart(mParts,g,col,fn)}

   // Weathered cedar hive-stand runners & bottom cross-cleats.
   for(const u of [-0.25,0.25]){
    const leg=new T.BoxGeometry(0.095,0.44,0.56)
    leg.translate(u,0.06,0)
    pushW(leg,standCol)
   }
   // Painted bottom board with protruding sloped wooden landing alighting-board (+Z).
   const bot=new T.BoxGeometry(0.76,0.072,0.84)
   bot.translate(0,0.28,0.05)
   pushW(bot,paint)
   const alight=new T.BoxGeometry(0.68,0.032,0.16)
   alight.rotateX(0.18)
   alight.translate(0,0.265,0.46)
   pushW(alight,0x8a6443)
   // Recessed dark bee-entrance slot with little wooden entrance reducer cleats.
   const slot=new T.BoxGeometry(0.42,0.044,0.03)
   slot.translate(0,0.33,0.34)
   pushW(slot,slotCol)

   // Three stacked weathered white-painted wooden Langstroth brood & honey supers with
   // crisp horizontal joint bevels & carved wooden side/front hand-grips.
   for(let k=0;k<3;k++){
    const sy=0.435+k*0.248
    const box=new T.BoxGeometry(0.68,0.236,0.68)
    const uv=box.attributes.uv
    for(let q=0;q<uv.count;q++)uv.setXY(q,uv.getX(q)*0.85,uv.getY(q)*0.32)
    box.translate(0,sy,0)
    pushW(box,creamCol,(_,py)=>0.88+0.12*Math.min(1,Math.max(0,(py-(hy+0.31))/0.76)))
    // Thin dark shadow seam between stacked wooden hive bodies.
    const seam=new T.BoxGeometry(0.668,0.012,0.668)
    seam.translate(0,sy-0.122,0)
    pushW(seam,0x3c3024)
    // Carved hardwood hand-cleat grips on front & back of each super.
    for(const f of [-1,1]){
     const grip=new T.BoxGeometry(0.19,0.034,0.032)
     grip.translate(0,sy+0.035,f*0.345)
     pushW(grip,gripCol)
    }
   }

   // Painted wooden telescopic outer-cover skirt rim framing the lid.
   const rim=new T.BoxGeometry(0.79,0.078,0.79)
   rim.translate(0,1.08,0)
   pushW(rim,paint)

   // Folded galvanized-tin sheet-metal weather cap covering the telescopic hive lid!
   const capTop=new T.BoxGeometry(0.81,0.026,0.81)
   capTop.translate(0,1.132,0)
   pushM(capTop,tinCap)
   // Folded tin drip-lip rim edges around the outer lid perimeter.
   for(const f of [-1,1]){
    const lipZ=new T.BoxGeometry(0.815,0.038,0.016)
    lipZ.translate(0,1.116,f*0.402)
    pushM(lipZ,0x949ca3)
    const lipX=new T.BoxGeometry(0.016,0.038,0.815)
    lipX.translate(f*0.402,1.116,0)
    pushM(lipX,0x949ca3)
   }

   // On each of the 4 tuned lead hives (j === 0), mount a turned cast-brass tuning bell finial!
   if(!j){
    const plinth=new T.CylinderGeometry(0.072,0.088,0.030,16)
    plinth.translate(0,1.160,0)
    pushM(plinth,0x6e5a30)
    const bTmp=[]
    addCastBellParts(bTmp,{scale:0.125,yTop:0.168,bodyHex:0xa28642,rimHex:brassCol,innerHex:0x362d1a,crack:false})
    const bOne=mergeParts(bTmp)
    bOne.translate(0,1.175,0)
    bOne.applyMatrix4(mRot)
    mParts.push(bOne)
   }
  }
 }

 const woodGeo=mergeParts(wParts)
 const metalGeo=mergeParts(mParts)
 disposables.push(woodGeo,metalGeo)
 const woodMesh=new T.Mesh(woodGeo,paintMat)
 woodMesh.castShadow=true
 woodMesh.receiveShadow=true
 const metalMesh=new T.Mesh(metalGeo,metalMat)
 metalMesh.castShadow=false
 metalMesh.receiveShadow=true
 host.add(woodMesh,metalMesh)

 onKitClose(kit,()=>{
  host.removeFromParent()
  for(const d of disposables)d.dispose()
 })
})
registerProp('lifting-bar',(kit,pr)=>{
 const {site:s,ground}=kit,[end,z]=pr.to,w=end-pr.x,y=ground(pr.x,z)+1.1
 const host=new T.Group()
 host.name='Toll lifting gate'
 kit.root.add(host)

 const disposables=[]
 const timberMat=sharedTimberMaterial()
 const metalMat=sharedMetalMaterial()
 const pwParts=[]
 const barnRed=0x8c3523,creamPaint=0xe4d5b0,stoneFooting=0x6b665d,ironDark=0x26282c,ironBolt=0x666b72

 // 1. Static weathered timber toll posts with moulded cream pyramidal caps, stone base collars,
 // forged-iron wrap bands, U-clevis pivot bracket & latch rest cradle.
 for(const [pi,x] of [pr.x,end].entries()){
  const gY=ground(x,z),base=gY-0.35,postH=y-base+0.20
  // Hewn stone footing collar grounding the post into the gravel road
  const foot=new T.BoxGeometry(0.42,0.22,0.42)
  foot.translate(x,gY-0.02,z)
  addPart(pwParts,foot,stoneFooting)
  // Heavy weathered barn-red square timber post (slight earth-splash darkening near ground)
  const post=new T.BoxGeometry(0.30,postH,0.30)
  post.translate(x,base+postH*0.5,z)
  addPart(pwParts,post,barnRed,(_,py)=>0.74+0.26*Math.min(1,Math.max(0,(py-gY)/0.95)))
  // Stepped wooden drip collar + bevelled pyramidal weathered cream post cap!
  const skirt=new T.BoxGeometry(0.35,0.048,0.35)
  skirt.translate(x,y+0.215,z)
  addPart(pwParts,skirt,creamPaint)
  const capBody=new T.BoxGeometry(0.37,0.068,0.37)
  capBody.translate(x,y+0.272,z)
  addPart(pwParts,capBody,creamPaint)
  const capPyr=new T.CylinderGeometry(0.06,0.26,0.075,4)
  capPyr.rotateY(PI/4)
  capPyr.translate(x,y+0.342,z)
  addPart(pwParts,capPyr,creamPaint)

  // Two forged-iron wrap-around reinforcement straps with corner hex bolt heads!
  for(const by of [y-0.22,gY+0.22]){
   const band=new T.BoxGeometry(0.326,0.068,0.326)
   band.translate(x,by,z)
   addPart(pwParts,band,ironDark)
   for(const sx of [-0.11,0.11])for(const sz of [-0.172,0.172]){
    const bolt=new T.CylinderGeometry(0.015,0.015,0.018,6)
    bolt.rotateX(PI/2)
    bolt.translate(x+sx,by,z+sz)
    addPart(pwParts,bolt,ironBolt)
   }
  }

  if(pi===0){
   // Hinge post (pr.x): heavy forged-iron U-clevis pivot bracket & horizontal steel axle bolt!
   const backPlate=new T.BoxGeometry(0.24,0.28,0.045)
   backPlate.translate(x,y,z+0.155)
   addPart(pwParts,backPlate,ironDark)
   for(const sx of [-0.11,0.11]){
    const cheek=new T.BoxGeometry(0.036,0.22,0.18)
    cheek.translate(x+sx,y,z+0.21)
    addPart(pwParts,cheek,ironDark)
   }
   const axle=new T.CylinderGeometry(0.034,0.034,0.30,12)
   axle.rotateX(PI/2)
   axle.translate(x,y,z+0.235)
   addPart(pwParts,axle,ironBolt)
  }else{
   // Latch post (end): carved iron-lined U-cradle rest receiving the lowered boom + padlock staple!
   const shelf=new T.BoxGeometry(0.24,0.055,0.24)
   shelf.translate(x,y-0.115,z+0.21)
   addPart(pwParts,shelf,ironDark)
   const lip=new T.BoxGeometry(0.24,0.14,0.038)
   lip.translate(x,y-0.055,z+0.31)
   addPart(pwParts,lip,ironDark)
  }
 }

 const postWoodGeo=mergeParts(pwParts)
 disposables.push(postWoodGeo)
 const postWoodMesh=new T.Mesh(postWoodGeo,timberMat)
 postWoodMesh.castShadow=true
 postWoodMesh.receiveShadow=true
 host.add(postWoodMesh)

 // 2. Pivoting weathered striped timber toll boom + riveted iron pivot yoke & cast-iron ballast box!
 const arm=new T.Group()
 arm.position.set(pr.x,y,z+0.21)
 const awParts=[],amParts=[]
 const totalLen=w+1.18,xStart=-1.08
 // Build alternating weathered barn-red and warm cream timber segments along the boom!
 const segCount=10
 const segLen=totalLen/segCount
 for(let i=0;i<segCount;i++){
  const sx=xStart+(i+0.5)*segLen
  const taper=1-0.22*(i/segCount)
  const seg=new T.BoxGeometry(segLen+0.004,0.175*taper,0.145*taper)
  seg.translate(sx,0,0)
  addPart(awParts,seg,i%2?creamPaint:barnRed,(_,py)=>0.88+0.14*Math.min(1,Math.max(0,(py+0.09)/0.18)))
 }
 // Forged-iron end ferrule capping the far tip of the boom
 const tipCap=new T.BoxGeometry(0.06,0.145,0.125)
 tipCap.translate(xStart+totalLen+0.02,0,0)
 addPart(amParts,tipCap,ironDark)

 // Heavy riveted forged-iron pivot yoke strapped around the boom at x = 0!
 for(const ux of [-0.12,0.12]){
  const strap=new T.BoxGeometry(0.048,0.225,0.195)
  strap.translate(ux,0,0)
  addPart(amParts,strap,ironDark)
 }
 const yokePlate=new T.BoxGeometry(0.30,0.21,0.036)
 yokePlate.translate(0,0,0.095)
 addPart(amParts,yokePlate,ironDark)
 const hubCap=new T.CylinderGeometry(0.052,0.058,0.055,12)
 hubCap.rotateX(PI/2)
 hubCap.translate(0,0,0.115)
 addPart(amParts,hubCap,ironBolt)

 // Authentic cast-iron counterweight ballast chest at x = -0.86 (stacked iron plates + straps + lifting bail!)
 const cwX=-0.86
 for(let pIdx=0;pIdx<4;pIdx++){
  const plate=new T.BoxGeometry(0.39,0.088,0.29)
  plate.translate(cwX,-0.15+pIdx*0.10,0)
  addPart(amParts,plate,pIdx%2?0x2b2d31:0x34373c)
 }
 // Riveted iron strap cage & corner angles binding the ballast plates to the boom tail
 for(const sx of [-0.18,0.18]){
  const cage=new T.BoxGeometry(0.045,0.44,0.325)
  cage.translate(cwX+sx,0,0)
  addPart(amParts,cage,ironDark)
  for(const by of [-0.16,0.16]){
   const nut=new T.CylinderGeometry(0.016,0.016,0.024,6)
   nut.rotateX(PI/2)
   nut.translate(cwX+sx,by,0.168)
   addPart(amParts,nut,ironBolt)
  }
 }
 // Forged iron lifting bail ring atop the counterweight chest
 const bail=new T.TorusGeometry(0.068,0.015,7,14,PI)
 bail.translate(cwX,0.22,0)
 addPart(amParts,bail,ironBolt)

 const boomWoodGeo=mergeParts(awParts)
 const boomMetalGeo=mergeParts(amParts)
 disposables.push(boomWoodGeo,boomMetalGeo)
 const boomWoodMesh=new T.Mesh(boomWoodGeo,timberMat)
 boomWoodMesh.castShadow=false
 boomWoodMesh.receiveShadow=true
 const boomMetalMesh=new T.Mesh(boomMetalGeo,metalMat)
 boomMetalMesh.castShadow=false
 boomMetalMesh.receiveShadow=true
 arm.add(boomWoodMesh,boomMetalMesh)
 host.add(arm)

 onKitClose(kit,()=>{
  host.removeFromParent()
  for(const d of disposables)d.dispose()
 })

 const k=s.id+'.'+s.bar.doing.id
 kit.turn=({g,state})=>{
  const left=16-(g.w.time-state.state[s.id+'.bar'])
  arm.rotation.z=1.4*gatePosition(state,k)*Math.max(0,Math.min(1,left||0))
 }
})
// Near props only: dated seasonal props never enter the year-round distant batch.
registerProp('maple-evaporator',evaporator)
registerProp('goose-skein',skein)
registerProp('goose-watch-glass',gooseWatchGlass)
registerProp('smelt-run',smeltRun)
registerProp('cider-press',ciderPress)
registerProp('ice-harvest',iceHarvest)
registerProp('berry-picnic',berryPicnic)
registerProp('box-social',boxSocial)
registerProp('ice-promenade',icePromenade)
registerProp('wasi-mill-gorge',wasiMillGorge)
registerProp('wasi-weigh-wagon',wasiWeighWagon)
registerProp('la-vase-divide-stone',laVaseDivideStone)
registerProp('la-vase-street-wear',laVaseStreetWear)
registerProp('yellek-water-tower',yellekWaterTower)
registerProp('yellek-turntable',yellekTurntable)
registerProp('yellek-siding-track',yellekSidingTrack)
registerProp('verner-cheese-gallows',vernerCheeseGallows)
registerProp('verner-failed-plans',vernerFailedPlans)
registerProp('verner-yard-queue',vernerYardQueue)
registerProp('verner-vat-hall',vernerVatHall)
registerBuilding('escarpment-tower',escarpmentTower)
registerBuilding('escarpment-signal-shack',escarpmentSignalShack)
registerProp('escarpment-yard',escarpmentYard)
registerBuilding('snow-plough-barn',snowPloughBarn)
registerBuilding('depot-warming-office',depotWarmingOffice)
registerProp('snow-plough-yard',snowPloughYard)
registerBuilding('mile-zero-quarry-derrick',mileZeroQuarryDerrick)
registerBuilding('quarry-tool-shed',mileZeroQuarryShed)
registerProp('mile-zero-quarry-yard',mileZeroQuarryYard)
registerBuilding('veuve-trestle-abutment',veuveTrestleAbutment)
registerBuilding('veuve-flagman-box',veuveFlagmanBox)
registerProp('veuve-trestle-yard',veuveTrestleYard)
registerBuilding('toll-arch-monument',tollArchMonument)
registerBuilding('toll-arch-alcove',tollArchAlcove)
registerProp('toll-arch-yard',tollArchYard)
const models={
 'net-drying-reels':reels,'butter-churn-stump':churn,'tallow-dipping-rack':candles,
 'barber-stump':barberStump,'choir-shell':choirShell,'pike-notch-post':pikeNotchPost,
 'ox-collar-post':oxCollarPost,'snow-gauge-mast':snowGaugeMast,'shoal-beacon-lens':shoalBeaconLens,
 'moose-vanity-mirror':mooseVanityMirror,'great-pothole-monument':greatPotholeMonument,'honesty-pie-safe':honestyPieSafe,
 'overly-honest-fingerpost':overlyHonestFingerpost,'wireless-ottawa-phone':wirelessOttawaPhone,'bear-proof-mailbox':bearProofMailbox,'fence-gate-no-fence':fenceGateNoFence,
 'rail-anvil-forge':railAnvilForge,'south-shingle-horse':shingleHorse,'sleigh-runners':sleighRunners,
 'whirlpool-keg':whirlpoolKeg,'quitting-watch-rock':quittingWatchRock,'portage-stilt-rack':portageStiltRack,'leaning-table-rock':leaningTableRock,'iron-rung-outcrop':ironRungOutcrop,'copper-wash-boiler':copperWashBoiler,
 'root-cellar':rootCellar,'maple-arch-kettle':mapleArchKettle,'bush-cider-press':bushCiderPress,'eel-weir-creel':eelWeirCreel,'blueberry-barren-ledge':blueberryBarrenLedge,
 'wager-biscuit-tin':wagerBiscuitTin,'echo-megaphone-seat':echoMegaphoneSeat,'heron-shelf-bench':heronShelfBench,'tin-can-milepost':tinCanMilepost,'tincan-point-bench':tincanPointBench,
 'scarecrow-ballot-tin':scarecrowBallotTin,'survey-chain-stakes':surveyChainStakes,'pike-curio-table':pikeCurioTable,'warm-granite-shelf':warmGraniteShelf,'cedar-point-bench':cedarPointBench,
 'ferry-fare-post':ferryFarePost,'after-you-post':afterYouPost,'hermits-slate-well':hermitsSlateWell,'porch-tea-bench':porchTeaBench,'watchman-spyglass-tripod':watchmanSpyglassTripod,'ox-cider-barrel':oxCiderBarrel,
 'heliotrope-tower':heliotropeTower,'heliotrope-vane':heliotropeVane,'waystation-sign':waystationSign,
 'fairground-capstan':fairgroundCapstan,'fairground-bell-striker':fairgroundBellStriker,'fairground-gate':fairgroundGate,
 'creamery-windmill':creameryWindmill,'creamery-cheese-press':creameryCheesePress,'creamery-milk-stand':creameryMilkStand,
 'tug-boiler':boiler,'cedar-pipe':cedarPipe,'mudhen-bell':mudhen,
 handcar,'reef-bell':reefBell,'pike-vane':pikeVane,'apple-tree':apple,
 'cord-map':survey,'echo-rock':cliff,'lending-raft':raft,sleeper,goose,
 'drowned-roof':steeple,'ice-hill':hill,ballroom,carousel,'mary-bright':bright,
 'inland-light':light,'grand-stair':grand,pickerel,'high-trestle':highTrestle,'fallen-pine-saw':fallenPineSaw
}
function model(b,s,pr,far,kit){
 const m=b.at(pr.x,s.drift||pr.custom==='drowned-roof'?-s.y:wonderHeight(s,pr),pr.z,pr.a||0)
 models[pr.custom](m,far,kit,pr)
}
for(const name of Object.keys(models))registerProp(name,(kit,pr)=>model(kit.b,kit.site,pr,false,kit))
export function distantWonders(b,s){
 distantMileZeroQuarry(b,s)
 distantVeuveTrestle(b,s)
 distantTollArch(b,s)
 for(const pr of s.settle.props||[]){
  if(pr.days)continue
  if(pr.custom==='doors')field(b,s,pr,true)
  else if(Object.hasOwn(models,pr.custom))model(b,s,pr,true)
 }
}

export function wonderLife(kit,life){
 const {site:s,g}=kit,echo=[]
 // A log may be sat on from either side. The shore benches were set
 // facing the view, even when the path reaches the back of the seat.
 if(oddThings.has(s.id)){
  for(const seat of kit.b.goods.seats||[]){
   const [x,,z]=seat
   if(seat[5]==='log'&&s.settle.props?.some(p=>p.type==='bench'&&hypot(p.x-x,p.z-z)<.1))seat[5]='bench'
  }
 }
 const spar=channelMark(kit),glass=lamps(kit),cove=lilies(kit),tools=instruments(kit),bees=hiveSwarm(kit),beam=signalBeam(kit)
 const animal=woodland(kit),mail=postMarks(kit)
 if(!animal&&!glass&&!mail&&!bees&&!beam&&!kit.turn&&!kit.seasonal?.length&&!s.marks.some(m=>m.doing))return life
 return {
  // The stage owns the glass. Its palette lasts across visits.
  dispose(){animal?.dispose();mail?.dispose?.();bees?.dispose?.();beam?.dispose?.();kit.close?.();life.dispose?.()},
  update(env){
   if(s.drift&&g.seaWave)liftDeck(kit,env.dt)
   if(kit.seasonal)for(const o of kit.seasonal){
    const on=inDays(o.days,env.g.w)&&env.d<=400
    if(o.group.visible&&!on)o.hide?.(env)
    o.group.visible=on
    if(on)for(const fn of o.ticks)fn(env)
   }
   life.update(env);animal?.update(env);mail?.update(env);kit.turn?.(env);glass?.update(env);spar?.(env);cove?.(env);bees?.update(env);beam?.update(env);tools?.update()
   for(let i=echo.length-1;i>=0;i--)if(echo[i].t<=g.clock){
    const {at}=echo.splice(i,1)[0]
    if(g.walker)g.sound?.near('wood',at,g.walker)
   }
  },
  event(e){
   if(kit.seasonalEvents)for(const fn of kit.seasonalEvents)fn(e)
   const m=s.marks.find(m=>m.id===e.mark),d=m?.doing,q=g.walker
   if(!d||!q)return
   const at=markAt(s,m,g.w.time,g.w),me=e.id===g.p.id
   if(d.id==='clang-firebox'||d.id==='pull-mudhen'){
    const bronze=d.id==='pull-mudhen'
    // The split skirt has two close pitches. The iron shell answers
    // its own blow after the sound has crossed the bay.
    for(const [rate,v,delay] of bronze?[[.72,.48,0],[.683,.27,.02]]:[[.46,.55,0],[.46,.2,.69]]){
     g.sound?.emit('bell-ship',{at,rate,v,delay,r:180,tune:true})
    }
    g.sound?.emit('metal',{at,v:.25,rate:bronze?.68:.44})
   }
   if(d.id==='whistle-reel'){
    g.sound?.emit('bell-ship',{at,rate:1.35,v:.4,delay:.05,r:90,tune:true})
    g.sound?.emit('bell-ship',{at,rate:1.52,v:.32,delay:.18,r:90,tune:true})
    g.sound?.emit('dog-bark',{at,v:.58,delay:.45,r:90})
   }
   if(d.id==='sing-louder'||d.id==='call-sauna'){
    const triad=d.id==='sing-louder'?[.75,.94,1.12]:[.84,1.05,1.26]
    for(const [i,rate] of triad.entries()){
     g.sound?.emit('note0',{at,rate,v:.22,delay:i*.08,tune:true})
     g.sound?.emit('note0',{at,rate,v:.13,delay:.72+i*.08,tune:true})
    }
   }
   if(d.id==='check-notch')g.sound?.emit('raven',{at,v:.45,delay:.38,r:120})
   if(d.id==='read-snow-mark')g.sound?.emit('metal',{at,rate:1.24,v:.4,delay:.35,r:80,tune:true})
   if(d.id==='trim-beacon')g.sound?.emit('gull',{at,v:.42,delay:.52,r:140})
   if(e.op==='pump'){g.sound?.emit('wood',{at,v:.34,rate:.86+(e.sync||0)*.05,r:48});g.sound?.emit('metal',{at,v:.22,rate:.92+(e.sync||0)*.06,r:44});return}
    if(e.op==='brake'){g.sound?.emit('metal',{at,v:.36,rate:1.65,r:48});return}
    if(e.op==='sawpull'){g.sound?.emit('chop',{at,v:.34,rate:1.12+(e.sync||0)*.05,r:42});g.sound?.emit('wood',{at,v:.28,rate:.92+(e.role?.08:0),r:38});return}
    if(e.op==='split'){g.sound?.emit('treefall',{at,v:.58,rate:1.05,r:65});return}
    if(d.id==='ring-rail'){
    g.sound?.emit('parry',{at,rate:1.32,v:.5,delay:0,r:140,tune:true})
    g.sound?.emit('metal',{at,rate:1.48,v:.36,delay:.08,r:140,tune:true})
   }
   if(d.id==='pace-runners')g.sound?.emit('bell-ship',{at,rate:1.65,v:.38,delay:.22,r:90,tune:true})
   if(d.id==='pull-chain')g.sound?.emit('splash',{at,v:.52,delay:.38,r:90})
   if(d.id==='hive-duet'){
    const chord=e.paired?[0,4,7,10,12,14]:[0,4,7,10]
    for(const [i,n] of chord.entries()){
     g.sound?.emit('note0',{at,tune:true,rate:2**(n/12),v:.2/chord.length+.04,delay:i*(e.paired?.11:.16),r:90})
     if(e.paired)g.sound?.emit('note0',{at,tune:true,rate:2**(n/12),v:.14/chord.length+.02,delay:1.35+i*.06,r:95})
    }
   }
   if(d.id==='signal-watch'){
    for(let i=0;i<3;i++)g.sound?.emit('metal',{at,rate:1.35+.06*i,v:.28,delay:i*.42,r:90})
    g.sound?.emit('bell-ship',{at,rate:.92,v:.55,delay:e.paired?1.25:.9,r:180,tune:true})
    if(e.paired)g.sound?.emit('horn',{at,rate:.84,v:.52,delay:1.95,r:240,tune:true})
   }
   if(!me&&hypot(at.x-q.x,at.z-q.z)>16)return
   tools?.strike(m)
   if(d.do==='play'&&d.note!=null){
    const notes=e.chord?s.marks.filter(o=>o.doing?.order).map(o=>o.doing.note):[d.note]
    for(const n of notes)g.sound?.emit('note0',{at,tune:true,rate:s.id==='singing-bar'?stakeRate(n):2**(n/12),v:.24/notes.length})
   }
   // The mounting step is at our feet. Look up between the ears
   // once aboard, then leave the rider free to look round again.
   if(me&&d.id==='light-lily'){
    q.yaw=PI-s.yaw
    q.pitch=-.24
   }
   if(me&&d.do==='board'&&s.drift)q.yaw=(d.z<0?PI:0)-s.drift(g.w.time,g.w).yaw
   if(me&&(d.do==='ride'||d.do==='dance'))q.pitch=0
   if(me&&d.do==='slide')q.pitch=-.43
   if(me&&(d.do==='board'||d.do==='climb'))q.pitch=-.1
   if(me&&d.do==='sit')g.odd.sit({...at,top:at.y,yaw:PI-(d.a||0)-s.yaw})
   if(e.call&&!me)g.places.say(s.name,e.call,{time:3,now:true})
   if(e.line&&(d.do!=='shout'||me))g.places.say(s.name,e.line,{time:4,now:true})
   for(let i=0;i<e.answer;i++)echo.push({at,t:g.clock+.58+i*.26})
  }
 }
}

// Six candles turn with the eddy. The seventh starts at the water's
// edge when somebody strikes a match, even across a late arrival.
function lilies(kit){
 const s=kit.site
 if(!s.marks.some(m=>m.doing?.id==='light-lily'))return
 const part=kit.moving||kit.part
 const cup=(b,x,z)=>{
  b.round('plain',0xa84c1d,x,.02,z,.21,.12,.25,9)
  b.round('lit',0xffcc60,x,.14,z,.19,.29,.21,9)
  b.round('plain',0xb46426,x,.43,z,.22,.025,.22,9)
  b.round('lit',0xffee85,x,.45,z,.065,.14,.008,6)
 }
 const leaves=part(b=>{
  for(let i=0;i<54;i++){
   const a=2.4*i,r=1.6+3.8*Math.sqrt(i/54)
   const m=b.at(r*Math.sin(a),0,r*Math.cos(a),a)
   m.round('plain',i%2?0x498142:0x789342,0,0,0,.27+.09*Math.cos(i),.038,undefined,9)
   if(i%7===1)for(let j=0;j<6;j++)m.at(0,0,0,j*PI/3).round('plain',0xffe8c3,0,.04,.058,.056,.085,.017,5)
  }
 },0,-s.y,18.6)
 const six=part(b=>{
  for(let i=0;i<6;i++){
   const a=i*PI/3,r=i%2?3.8:2.7
   cup(b,r*Math.sin(a),r*Math.cos(a))
  }
 },0,-s.y,18.6)
 const last=part(b=>cup(b,0,0))
 return ({g,state,night})=>{
  const t=g.w.time,u=t-(state.state[s.id+'.lit']??-100),y=.09-s.y+.043*Math.sin(t*1.6)
  leaves.position.y=six.position.y=y
  six.visible=night>.15
  six.rotation.y=t*.044
  last.visible=u>=0&&u<95
  if(last.visible)last.position.set(-.55+1.65*Math.sin(u*.087),y-Math.max(0,u-93)*.35,12.5+4.8*(1-Math.exp(-u*.14)))
 }
}

// The rower needs a mark to steer for while the start is behind them.
// The church already has its window. On open water give the other
// courses a spar, high enough to see from the seat of a skiff.
function channelMark(kit){
 const s=kit.site,d=s.marks.find(m=>m.doing?.to&&['tow','race','row'].includes(m.doing.do))?.doing
 if(!d||s.landing||s.settle.props?.some(p=>p.custom==='drowned-roof'))return
 const red=0xb73525,white=0xffefcb,blue=0x2b5e8a,tin=0x8d979f,cedar=0x8b5b34
 const part=kit.moving||kit.part
 const spar=part(b=>{
  b.round('plain',red,0,-.41,0,.46,.88,.34,10)
  b.round('plain',white,0,.15,0,.4,.18,.38,10)
  b.round('plain',0x563822,0,.45,0,.094,3.63,.065)
  b.round('plain',white,0,1.42,0,.098,1.36)
  b.round('plain',red,0,2.78,0,.091,1.34)
  b.round('lit',white,0,4.12,0,.16,.33,.13,8)
  for(const f of [1,-1]){
   const sail=[[0,4.06,0],[0,2.78,0],[2.26,3.26,.26]]
   b.face('plain',red,...(f>0?sail:sail.reverse()))
  }
 },d.to.x,-s.y,d.to.z)
 // At the Tin-Tub Regatta, float a start buoy off the jetty tip and Cecil
 // Armitage's galvanized tin washtub so solo heats have a live pace rival.
 let startBuoy=null,tub=null,paddles=null,bailer=null,splash=null,lastBail=-1
 if(s.id==='bathtub-regatta'){
  startBuoy=part(b=>{
   b.round('plain',blue,0,-.22,0,.32,.46,.24,10)
   b.round('plain',white,0,.14,0,.28,.12,.26,10)
   b.round('plain',0x563822,0,.26,0,.05,1.45,.04)
   for(const f of [1,-1]){
    const flag=[[0,1.68,0],[0,1.16,0],[.92,1.42,.08]]
    b.face('plain',blue,...(f>0?flag:flag.reverse()))
   }
  },8.8,-s.y,25.0)
  // Straight-sided oval galvanized tin washtub: rolled wire rim, two end bail
  // handles, vertical riveted seams, swaged stiffening ribs, dents, and waterline.
  tub=new T.Group()
  tub.position.set(5.6,-s.y,23.8)
  kit.root.add(tub)
  {
   const N=32,y0=-.06,y1=.44
   const rx0=.47,rz0=.76,rx1=.54,rz1=.86
   const metalParts=[],woodParts=[]
   const dent=(a,y)=>{
    // Three subtle hammered dents on the side walls.
    const d1=Math.exp(-((a-1.18)**2)/.055-((y-.26)**2)/.012)*-.022
    const d2=Math.exp(-((a-4.42)**2)/.048-((y-.21)**2)/.01)*-.02
    const d3=Math.exp(-((a-2.55)**2)/.045-((y-.33)**2)/.009)*-.016
    // Two crisp horizontal swaged stiffening ribs.
    const rib=Math.exp(-((y-.19)**2)/.00035)*.011+Math.exp(-((y-.31)**2)/.00035)*.011
    return d1+d2+d3+rib
   }
   const pt=(a,y,dr=0)=>{
    const u=(y-y0)/(y1-y0),d=dent(a,y)+dr
    const rx=rx0+(rx1-rx0)*u+d,rz=rz0+(rz1-rz0)*u+d
    return [rx*Math.sin(a),y,rz*Math.cos(a)]
   }
   // Build vertex-colored oval wall rings (waterline -> tide-line -> ribbed galvanized tin).
   const ys=[y0,.03,.11,.125,.175,.19,.205,.295,.31,.325,y1]
   const pos=[],col=[],idx=[]
   const cTmp=new T.Color()
   const addQuad=(p00,p10,p11,p01,hex)=>{
    const base=pos.length/3
    cTmp.setHex(hex)
    for(const p of [p00,p10,p11,p01]){pos.push(p[0],p[1],p[2]);col.push(cTmp.r,cTmp.g,cTmp.b)}
    idx.push(base,base+1,base+2,base,base+2,base+3)
   }
   for(let j=0;j<ys.length-1;j++){
    const ya=ys[j],yb=ys[j+1],ym=(ya+yb)/2
    for(let i=0;i<N;i++){
     const a0=i*2*PI/N,a1=(i+1)*2*PI/N,am=(a0+a1)/2
     const spangle=((i*7+j*13)%5)
     let outHex=spangle===0?0xa0acb6:spangle===1?0x8a97a1:spangle===2?0x94a1ab:spangle===3?0x7e8c96:0x98a4ae
     if(ym<.11)outHex=i%2?0x434f58:0x4b5761
     else if(ym<.126)outHex=0xb8c3ca
     else if(Math.abs(ym-.19)<.018||Math.abs(ym-.31)<.018)outHex=0xb0bcc6
     else if(dent(am,ym)<-.008)outHex=0x6f7b85
     const inHex=ym<.11?0x3a434b:i%2?0x58626b:0x505a62
     addQuad(pt(a0,ya),pt(a1,ya),pt(a1,yb),pt(a0,yb),outHex)
     addQuad(pt(a1,ya,-.012),pt(a0,ya,-.012),pt(a0,yb,-.012),pt(a1,yb,-.012),inHex)
    }
   }
   // Oval floor plate inside bottom.
   const cBot=pos.length/3;cTmp.setHex(0x465058);pos.push(0,y0+.01,0);col.push(cTmp.r,cTmp.g,cTmp.b)
   for(let i=0;i<N;i++){
    const a0=i*2*PI/N,a1=(i+1)*2*PI/N,p0=pt(a0,y0+.01,-.01),p1=pt(a1,y0+.01,-.01)
    const b0=pos.length/3
    pos.push(p0[0],p0[1],p0[2],p1[0],p1[1],p1[2]);col.push(cTmp.r,cTmp.g,cTmp.b,cTmp.r,cTmp.g,cTmp.b)
    idx.push(cBot,b0+1,b0)
   }
   const wallGeo=new T.BufferGeometry()
   wallGeo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
   wallGeo.setAttribute('color',new T.Float32BufferAttribute(col,3))
   wallGeo.setIndex(idx)
   wallGeo.computeVertexNormals()
   addPart(metalParts,wallGeo,0xffffff)
   wallGeo.dispose()
   // Thin metallic rolled wire rim along the top oval edge.
   for(let i=0;i<N;i++){
    const a0=i*2*PI/N,a1=(i+1)*2*PI/N
    const p0=pt(a0,y1,.006),p1=pt(a1,y1,.006)
    const seg=beamGeo(p0,p1,.015,.015,8)
    if(seg)addPart(metalParts,seg,0x737f89)
   }
   // Two proud vertical lapped & riveted side seams (port & starboard).
   for(const a of [PI/2,3*PI/2]){
    const pB=pt(a,y0+.02,.009),pT=pt(a,y1-.01,.009)
    const seam=beamGeo(pB,pT,.011,.011,6)
    if(seam)addPart(metalParts,seam,0x5a656e)
    for(let r=0;r<5;r++){
     const ry=y0+.07+r*.082,rp=pt(a,ry,.016)
     const rv=new T.CylinderGeometry(.009,.009,.008,6);rv.rotateZ(PI/2);rv.translate(rp[0],rp[1],rp[2])
     addPart(metalParts,rv,0x49535c)
    }
   }
   // Two galvanized drop-bail handles on bow and stern ends (ear brackets + drooping wire U-loops).
   for(const end of [-1,1]){
    const ez=end*(rz1+.008)
    const plate=new T.BoxGeometry(.18,.085,.014);plate.translate(0,.33,ez)
    addPart(metalParts,plate,0x555f68)
    for(const f of [-1,1]){
     const ear=new T.BoxGeometry(.024,.032,.038);ear.translate(f*.068,.345,ez+end*.018)
     addPart(metalParts,ear,0x485159)
    }
    const bail=[[-.068,.345,ez+end*.034],[-.082,.275,ez+end*.056],[.082,.275,ez+end*.056],[.068,.345,ez+end*.034]]
    for(let k=0;k<3;k++){
     const bSeg=beamGeo(bail[k],bail[k+1],.01,.01,6)
     if(bSeg)addPart(metalParts,bSeg,0x3c434a)
    }
   }
   const tinMat=sharedMetalMaterial({metalness:.58,roughness:.44,name:'cecil-tin-tub'})
   const tubMesh=new T.Mesh(mergeParts(metalParts),tinMat)
   tubMesh.castShadow=tubMesh.receiveShadow=true
   tub.add(tubMesh)
   // Weathered cedar plank thwart seated across the oval interior.
   const thwart=new T.BoxGeometry(.96,.042,.24);thwart.translate(0,.22,0)
   addPart(woodParts,thwart,cedar)
   for(const f of [-1,1]){
    const cleat=new T.BoxGeometry(.05,.045,.26);cleat.translate(f*.47,.185,0)
    addPart(woodParts,cleat,0x6a4324)
   }
   const woodMat=sharedTimberMaterial({roughness:.84,name:'cecil-tub-thwart'})
   const thwartMesh=new T.Mesh(mergeParts(woodParts),woodMat)
   thwartMesh.castShadow=thwartMesh.receiveShadow=true
   tub.add(thwartMesh)
   onKitClose(kit,()=>{tubMesh.geometry.dispose();thwartMesh.geometry.dispose()})
  }
  paddles=[-1,1].map(f=>{
   const p=part(b=>{
    b.box('plain',cedar,f*.46,0,0,1.26,.055,.055)
    b.box('plain',0xc48b52,f*1.0,-.03,0,.46,.035,.2)
   },f*.32,.48,0)
   tub.add(p)
   return p
  })
  // Shiny quart tin bailer scoop and flying splash droplets for Cecil’s bailing stroke.
  bailer=part(b=>{
   b.round('plain',0xc8d4dc,0,0,0,.1,.18,.08,10)
   b.box('plain',0x4a5258,.12,.06,0,.08,.12,.03)
  },.55,.45,-.12)
  tub.add(bailer)
  splash=part(b=>{
   for(let i=0;i<7;i++){
    const u=i/6
    b.round('plain',i%2?0xdcf2ff:0xf3fbff,.16+u*.85,.2+.32*Math.sin(u*PI)-u*.16,(i%3-1)*.08,.042+.014*(1-u),.036,.032,6)
   }
  },.68,.44,-.12)
  splash.visible=false
  tub.add(splash)
 }
 return ({g,state})=>{
  const t=g.w.time,here=s.drift?.(t,g.w)
  if(here){
   const course=g.p.course?.site===s.id?g.p.course:null
   const x=course?.x??s.x,z=course?.z??s.z
   const c=Math.cos(here.yaw),n=Math.sin(here.yaw)
   spar.position.x=c*(x-here.x)-n*(z-here.z)
   spar.position.z=n*(x-here.x)+c*(z-here.z)
   spar.visible=!!here.towed
  }
  const wy=-s.y-kit.root.position.y
  spar.position.y=wy+.09*Math.sin(t*1.3)
  spar.rotation.z=.052*Math.sin(t*1.7)
  if(startBuoy){
   startBuoy.position.y=wy+.06*Math.sin(t*1.8+1.1)
   startBuoy.rotation.z=.06*Math.sin(t*2.1)
  }
  if(tub){
   const heat=state?.state?.[s.id+'.heat']
   const pos=cecilTubPos(heat,t,d.to)
   tub.position.set(pos.x,wy+.05*Math.sin(t*(pos.racing?2.4:1.5)),pos.z)
   tub.rotation.set(0,pos.yaw,(pos.racing?.11:.04)*Math.sin(t*(pos.racing?3.8:1.6)))
   if(pos.racing){
    const stroke=pos.u<1&&!pos.bailing?.55*Math.sin(t*4.2):0
    paddles[0].rotation.set(0,stroke,.28+.2*Math.cos(t*4.2))
    paddles[1].rotation.set(0,-stroke,-.28-.2*Math.cos(t*4.2))
    if(pos.bailing>0){
     const k=pos.bailing,arc=Math.sin(k*PI)
     bailer.position.set(.32+.62*k,.36+.56*arc,-.14)
     bailer.rotation.set(0,0,-.4-1.4*k)
     splash.visible=k>.38&&k<.95
     const sc=.55+.85*Math.sin(((k-.38)/.57)*PI)
     splash.scale.set(sc,sc,sc)
     if(k>.48&&pos.beatIdx!==lastBail){
      lastBail=pos.beatIdx
      const wt=toWorld(s,pos.x,pos.z)
      g.sound?.emit('splash',{at:{x:wt.x,y:.4,z:wt.z},v:.48,rate:1.15,r:42})
      g.sound?.emit('metal',{at:{x:wt.x,y:.5,z:wt.z},v:.26,rate:1.48,r:32})
     }
    }else{
     bailer.position.set(.35,.26,-.24)
     bailer.rotation.set(0,0,0)
     splash.visible=false
    }
   }else{
    lastBail=-1
    paddles[0].rotation.set(0,.25,.12)
    paddles[1].rotation.set(0,-.25,-.12)
    bailer.position.set(.35,.26,-.24)
    bailer.rotation.set(0,0,0)
    splash.visible=false
   }
  }
 }
}

// Living honeybee swarm over The Tuned Hives: tiny dark specks with sunlit
// fluttering wings moving in flowing ribbons (quiet idle, figure-eight solo,
// and three soaring interwoven ribbons across all eleven hives when paired).
function hiveSwarm(kit){
 const s=kit.site
 if(s.id!=='the-tuned-hives')return null
 const ground=kit.ground,COUNT=420
 const bodyGeo=new T.SphereGeometry(.0115,6,5)
 bodyGeo.scale(.82,.72,1.6)
 const bodyMat=new T.MeshStandardMaterial({color:0x1c1208,roughness:.55,metalness:.06})
 const bodies=new T.InstancedMesh(bodyGeo,bodyMat,COUNT)
 bodies.frustumCulled=false

 // Twin angled translucent wings that catch sunlight as they beat along the ribbons.
 const wPos=new Float32Array([
  0,0,0, .022,.005,.009, .027,.002,-.007,
  0,0,0, -.027,.002,-.007, -.022,.005,.009
 ])
 const wingGeo=new T.BufferGeometry()
 wingGeo.setAttribute('position',new T.BufferAttribute(wPos,3))
 wingGeo.computeVertexNormals()
 const wingMat=new T.MeshBasicMaterial({color:0xfffbe8,transparent:true,opacity:.84,side:T.DoubleSide,depthWrite:false})
 const wings=new T.InstancedMesh(wingGeo,wingMat,COUNT)
 wings.frustumCulled=false

 const group=new T.Group()
 group.add(bodies,wings)
 kit.root.add(group)

 const meta=[]
 for(let i=0;i<COUNT;i++){
  const r=i%3,frac=Math.floor(i/3)/(COUNT/3)
  const h1=Math.sin(i*12.9898)*43758.5453,u1=h1-Math.floor(h1)
  const h2=Math.sin(i*78.233+1.7)*43758.5453,u2=h2-Math.floor(h2)
  meta.push({r,s:frac*2*PI,j1:(u1-.5),j2:(u2-.5),wPh:i*2.31})
 }
 const dummy=new T.Object3D()
 const zero=new T.Matrix4().makeScale(0,0,0)

 return {
  update({g,state}){
   const t=g.w.time,duet=state?.state?.[s.id+'.duet']
   const live=!!duet&&duet.until>t,paired=live&&!!duet.paired
   const baseY=ground(0,1)
   const active=paired?COUNT:live?260:150
   const rx=paired?5.6:live?4.4:3.2
   const spd=paired?1.35:live?.95:.52
   for(let i=0;i<COUNT;i++){
    if(i>=active){
     bodies.setMatrixAt(i,zero)
     wings.setMatrixAt(i,zero)
     continue
    }
    const m=meta[i]
    const ribShift=m.r*(2*PI/3)
    const a=m.s+t*spd*(m.r===1?-1:1)+ribShift
    // Tight organic ribbon cross-section flowing right across the eleven hive boxes.
    const spread=paired?.11:live?.12:.16
    const x=rx*Math.sin(a)+m.j1*spread
    const z=.65+(paired?1.25:live?.95:.72)*Math.sin(2*a+m.r*.95)+m.j2*spread
    const wave=paired?(1.48+.62*Math.sin(a*1.5+m.r*2.1)+.28*Math.cos(3*a)):live?(1.18+.42*Math.sin(2*a+m.r)):(.86+.26*Math.sin(a*1.7+m.r))
    const y=baseY+wave+(m.j1+m.j2)*.09
    const vx=rx*Math.cos(a)*(m.r===1?-1:1)
    const vz=2*(paired?1.25:live?.95:.72)*Math.cos(2*a+m.r*.95)*(m.r===1?-1:1)
    const yaw=Math.atan2(vx,vz)
    dummy.position.set(x,y,z)
    dummy.rotation.set(0,yaw,0)
    const sc=paired?1.08:live?1.0:.92
    dummy.scale.set(sc,sc,sc)
    dummy.updateMatrix()
    bodies.setMatrixAt(i,dummy.matrix)

    // Rapid wing flutter catching sunlight along the ribbon.
    const beat=Math.sin(t*46+m.wPh)
    dummy.position.set(x,y+.009,z)
    dummy.rotation.set(.24*beat,yaw,.68*beat)
    const ws=sc*(.92+.38*Math.abs(beat))
    dummy.scale.set(ws,ws,ws)
    dummy.updateMatrix()
    wings.setMatrixAt(i,dummy.matrix)
   }
   bodies.instanceMatrix.needsUpdate=true
   wings.instanceMatrix.needsUpdate=true
  },
  dispose(){
   kit.root.remove(group)
   bodyGeo.dispose();bodyMat.dispose()
   wingGeo.dispose();wingMat.dispose()
  }
 }
}

let _beamTex=null,_flareTex=null
function getBeamTexture(){
 if(_beamTex)return _beamTex
 const c=document.createElement('canvas');c.width=128;c.height=64
 const ctx=c.getContext('2d'),img=ctx.createImageData(128,64),d=img.data
 for(let y=0;y<64;y++){
  const v=(y+.5)/64,edge=Math.pow(Math.sin(PI*v),2.8)
  for(let x=0;x<128;x++){
   const u=(x+.5)/128
   const rampIn=Math.min(1,u/.08)
   const along=rampIn*rampIn*(3-2*rampIn)*Math.pow(1-u,2.0)
   const a=Math.max(0,Math.min(1,along*edge))
   const p=(y*128+x)*4
   d[p]=255;d[p+1]=238;d[p+2]=182;d[p+3]=Math.round(a*255)
  }
 }
 ctx.putImageData(img,0,0)
 _beamTex=new T.CanvasTexture(c)
 _beamTex.wrapS=_beamTex.wrapT=T.ClampToEdgeWrapping
 return _beamTex
}
function getFlareTexture(){
 if(_flareTex)return _flareTex
 const c=document.createElement('canvas');c.width=64;c.height=64
 const ctx=c.getContext('2d'),g=ctx.createRadialGradient(32,32,0,32,32,32)
 g.addColorStop(0,'rgba(255,254,238,1)')
 g.addColorStop(.24,'rgba(255,240,180,.88)')
 g.addColorStop(.55,'rgba(255,222,135,.26)')
 g.addColorStop(1,'rgba(255,215,120,0)')
 ctx.fillStyle=g;ctx.fillRect(0,0,64,64)
 _flareTex=new T.CanvasTexture(c)
 return _flareTex
}

// Rotating soft feathered lighthouse beam, pulsing Fresnel lens flash inside the
// lantern bars, distant answering glints, and swinging fog-bell striker at The Inland Light.
// By clear day only the lamp flashes in the lantern with a whisper-faint soft shaft;
// at dusk, in mist/fog, and at night the feathered shaft strengthens cleanly.
function signalBeam(kit){
 const s=kit.site
 if(s.id!=='inland-light')return null
 const part=kit.moving||kit.part,ground=kit.ground
 const lanternY=ground(0,-4)+22.25
 const beamTex=getBeamTexture(),flareTex=getFlareTexture()

 // 1. Soft feathered twin volumetric shafts starting right outside the lantern glass
 //    (4 crossed radial ribbons per side, fading smoothly along length and edges).
 const beam=new T.Group()
 beam.position.set(0,lanternY,-4)
 kit.root.add(beam)
 const shaftMat=new T.MeshBasicMaterial({
  map:beamTex,color:0xffeaa8,transparent:true,opacity:0,
  depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending
 })
 const shaftGeos=[]
 for(const dir of [1,-1]){
  const z0=1.42*dir,z1=42*dir,r0=.76,r1=5.6,drop=-4.8
  for(let k=0;k<4;k++){
   const ang=k*PI/4,ca=Math.cos(ang),sa=Math.sin(ang)
   const pos=new Float32Array([
    -r0*ca,-r0*sa,z0,   r0*ca,r0*sa,z0,
     r1*ca,r1*sa+drop,z1, -r1*ca,-r1*sa+drop,z1
   ])
   const uv=new Float32Array([0,0, 0,1, 1,1, 1,0])
   const geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.BufferAttribute(pos,3))
   geo.setAttribute('uv',new T.BufferAttribute(uv,2))
   geo.setIndex([0,1,2,0,2,3])
   shaftGeos.push(geo)
   const m=new T.Mesh(geo,shaftMat)
   m.frustumCulled=false
   beam.add(m)
  }
 }

 // 2. Bright pulsing Fresnel lens flash right inside the 1.62 m outer iron mullions
 //    (r=1.39 m sleeve outside the 1.34 m brass rings, plus soft radial star-halo).
 const lamp=new T.Group()
 lamp.position.set(0,lanternY,-4)
 kit.root.add(lamp)
 const lampSleeveGeo=new T.CylinderGeometry(1.39,1.39,1.56,24,1,true)
 const lampSleeveMat=new T.MeshBasicMaterial({color:0xfff9db,transparent:true,opacity:.92,side:T.DoubleSide,depthWrite:false})
 lamp.add(new T.Mesh(lampSleeveGeo,lampSleeveMat))
 const lampHaloGeo=new T.PlaneGeometry(6.2,6.2)
 const lampHaloMat=new T.MeshBasicMaterial({map:flareTex,color:0xffe99a,transparent:true,opacity:.88,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending})
 for(let k=0;k<3;k++){
  const p=new T.Mesh(lampHaloGeo,lampHaloMat)
  p.rotation.y=k*PI/3
  lamp.add(p)
 }

 // 3. Distant answering mirror/steamer lantern glints (soft radial flares, no hard boxes).
 const makeGlint=(x,y,z,hex,sz)=>{
  const grp=new T.Group();grp.position.set(x,y,z);kit.root.add(grp)
  const geo=new T.PlaneGeometry(sz,sz)
  const mat=new T.MeshBasicMaterial({map:flareTex,color:hex,transparent:true,opacity:.92,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending})
  for(let k=0;k<2;k++){const m=new T.Mesh(geo,mat);m.rotation.y=k*PI/2;grp.add(m)}
  return {grp,geo,mat}
 }
 const glintA=makeGlint(-10.5,ground(0,-4)+18.2,-34,0xffefad,4.6)
 const glintB=makeGlint(11.6,ground(0,-4)+21.8,-36,0xe8fff6,5.2)

 const puff=part(b=>{
  for(const [x,y,z,r] of [[0,0,0,1.35],[1.0,.7,.2,1.05],[-.95,.6,-.1,1.0],[.2,1.5,0,1.1]]){
   b.round('plain',0xf6f5ef,x,y,z,r,r*.88,r,8)
  }
 },9.5,ground(0,-4)+18.0,-34)

 // Swinging fog-bell clapper at the bell post (3.8, 9.8).
 const bellArm=part(b=>{
  b.round('brass',0xe0ab4d,0,-.34,0,.2,.26,.11,10)
 },3.8,ground(3.8,9.8)+2.45,9.8)
 glintA.grp.visible=glintB.grp.visible=puff.visible=false

 return {
  update({g,state,night}){
   const t=g.w.time,sig=state?.state?.[s.id+'.signal']
   const live=!!sig&&sig.until>t,paired=live&&!!sig.paired
   const age=live?t-sig.at:0
   const wx=weatherAt(t,s.x,s.z)
   const mist=Math.max(fogPower(t),wx.rain*.85,wx.storm*.55)
   // Smooth twilight/dusk rise as the sun nears the horizon, plus night and mist/fog.
   const sDay=((t%2400)+2400)%2400
   const duskEve=Math.max(0,Math.min(1,(sDay-1230)/160))
   const duskDawn=Math.max(0,Math.min(1,(210-sDay)/150))
   const dusk=Math.max(duskEve,duskDawn)
   const air=Math.min(1,Math.max(night*1.25,dusk*.95,mist*1.15))
   const flash=live?(.36+.64*Math.pow(.5+.5*Math.sin(age*3.8+.8),1.6)):air>.12?.72:0

   // Lantern Fresnel lens flashes crisply inside the mullions even in bright daylight.
   lamp.visible=flash>.02
   if(lamp.visible){
    const pulse=live?(.92+.24*flash):.9
    lamp.scale.set(1,1,1)
    lampSleeveMat.opacity=Math.min(.96,(live?.95:.75)*flash)
    lampHaloMat.opacity=Math.min(1,(paired?.95:live?.78:.55)*flash*(.72+.28*air))
    for(let k=1;k<lamp.children.length;k++)lamp.children[k].scale.set(pulse,pulse,pulse)
   }

   // Beam shaft: whisper-faint soft ray in clear midday, strong feathered shaft at dusk/mist/night.
   const shaftOp=live
    ?((paired?.13+.48*air:.08+.36*air)*flash)
    :(air>.14?.34*air*flash:0)
   beam.visible=shaftOp>.015
   if(beam.visible){
    beam.rotation.y=live?PI/2-.16+.32*Math.sin(age*1.15):t*.42
    shaftMat.opacity=shaftOp
   }

   glintA.grp.visible=live&&age>.6
   if(glintA.grp.visible){
    const s1=.78+.48*Math.abs(Math.sin(age*3.6))
    glintA.grp.scale.set(s1,s1,s1)
    glintA.mat.opacity=.72+.28*air
   }
   glintB.grp.visible=paired&&age>1.1
   if(glintB.grp.visible){
    const s2=.84+.48*Math.abs(Math.sin(age*3.6+1.2))
    glintB.grp.scale.set(s2,s2,s2)
    glintB.mat.opacity=.78+.22*air
   }
   puff.visible=paired&&age>1.4
   if(puff.visible){
    const up=Math.min(5.0,(age-1.4)*1.0)
    puff.position.y=ground(0,-4)+17.2+up
    const sp=.75+.15*up
    puff.scale.set(sp,sp,sp)
   }
   bellArm.rotation.z=paired?.45*Math.sin(age*7.2)*Math.exp(-Math.max(0,age-1.2)*.35):0
  },
  dispose(){
   kit.root.remove(beam,lamp,glintA.grp,glintB.grp)
   for(const g of shaftGeos)g.dispose()
   shaftMat.dispose()
   lampSleeveGeo.dispose();lampSleeveMat.dispose()
   lampHaloGeo.dispose();lampHaloMat.dispose()
   glintA.geo.dispose();glintA.mat.dispose()
   glintB.geo.dispose();glintB.mat.dispose()
  }
 }
}
