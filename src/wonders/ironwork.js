import * as T from 'three'
import {windAt} from '../../shared/navy.js'
import {iron,brass,sides,tau} from '../portsMason.js'
import {
 addPart,mergeParts,beamGeo,onKitClose,
 sharedMetalMaterial,sharedTimberMaterial,makeGraniteInstanced,addCastBellParts
} from './stopArt.js'

const {sin,cos,PI,min,max,exp}=Math
const red=0x9c3721,black=0x262423,edge=0x70635a,paint=0xd49b35
export const age=(kit,id)=>kit.g.w.time-(kit.g.w.province.sites.state[kit.site.id+'.'+id+'.at']??-100)
function wheel(b,x,z,f,oval){
 const rim=(i,r,offset=0)=>[x+offset,r*cos(i*PI/10)*(oval?1.22:1),z+r*sin(i*PI/10)*(oval?.85:1)]
 for(let i=0;i<20;i++){
  const a=rim(i,.36),c=rim(i+1,.36)
  b.beam('plain',black,a,c,.074,.081)
  b.beam('plain',edge,rim(i,.4,-f*.033),rim(i+1,.4,-f*.033),.035)
  if(!(i%2))b.beam('plain',iron,[x,0,z],a,.038)
 }
 b.beam('plain',iron,[x-.12,0,z],[x+.12,0,z],.172)
 b.beam('plain',brass,[x,0,z],[x+.14*f,0,z],.076)
}
function rocker(b){
 b.box('plain',black,0,-.066,0,.14,.14,2.66)
 for(const f of sides){
  b.box('plain',red,0,-.05,1.12*f,.154,.1,.34)
  b.beam('plain',edge,[-.61,0,f*1.3],[.61,0,f*1.3],.071)
  for(const side of sides)b.beam('plain',0x6b3922,[.28*side,0,f*1.3],[.62*side,0,f*1.3],.087)
 }
 b.beam('plain',paint,[-.156,0,0],[.156,0,0],.167)
}
export function handcar(m,far,kit){
 function frame(b){
  for(const f of sides){
   b.box('plain',red,f*.59,.11,0,.14,.18,2.79)
   b.beam('plain',iron,[-.87,0,f*.92],[.87,0,f*.92],.091)
   for(const side of sides)if(far||side>0||f<0)wheel(b,.79*side,.92*f,side,f>0&&side<0)
   b.beam('plain',black,[0,.36,f*.46],[0,1.48,0],.102)
   b.beam('plain',red,[f*.54,.36,0],[f*.056,1.78,0],.119)
   for(let i=0;i<4;i++)b.box('plain',i%2?paint:0xc18434,f*(i+.5)*.164,.29,0,.153,.079,2.69)
   b.box('plain',iron,0,.23,f*1.36,1.43,.16,.075)
  }
  b.box('plain',black,0,.36,0,.32,.38,.46)
  b.box('plain',red,0,.74,0,.16,1.02,.19)
 }
 if(far){
  frame(m.at(0,.48,0))
  return rocker(m.at(0,2.24,0))
 }
 const part=kit.moving||kit.part
 // The raised wheel faces the ditch. The handle comes down over the path.
 const car=part(frame,...m.point(0,.81,0),m.a-.54),pump=part(rocker,0,1.76,0)
 const bent=part(b=>wheel(b,0,0,-1,true),-.79,0,.92)
 car.rotation.order='YXZ'
 car.rotation.z=-.67
 const rod=part(b=>b.box('plain',edge,0,0,0,.057,1,.057),.122,.51,.62)
 car.add(pump,bent,rod)
 kit.turn=()=>{
  const t=min(6,max(0,age(kit,'pump'))),a=5*t
  pump.rotation.x=-.86*cos(min(4*PI,a))
  const h=1.25-.67*sin(pump.rotation.x),z=.67*cos(pump.rotation.x)-.62
  rod.rotation.x=Math.atan2(z,h)
  rod.scale.y=Math.hypot(z,h)
  bent.rotation.x=7*t*(1-t/12)
  bent.rotation.z=.145*sin(bent.rotation.x)
 }
}

function bell(b){
 b.box('plain',0x5d3826,0,-.12,0,1.33,.21,.26)
 b.round('plain',black,0,-.37,0,.35,.21,.18)
 b.round('plain',black,0,-.94,0,.46,.57,.35)
 b.round('plain',iron,0,-1.17,0,.61,.23,.46)
 b.round('plain',black,0,-1.26,0,.65,.092,.61)
 b.round('plain',edge,0,-1.292,0,.63,.032,.65)
 b.round('plain',black,0,-1.31,0,.57,.022)
 b.round('plain',iron,0,-1.52,0,.052,.31)
 b.round('plain',edge,0,-1.62,0,.094,.16)
 for(const y of [-.44,-.51,-.97])b.round('plain',edge,0,y,0,y<-.8?.498:.4,.027)
}
function belfry(m){
 for(const f of sides){
  const x=.94*f
  m.facets('plain',0x706764,x,-.38,0,.57,.6,.41,7)
  for(const side of sides)m.beam('plain',0x79472f,[x,0,.74*side],[x,3.41,0],.19)
  m.box('plain',0x583221,x,.45,0,.21,.16,1.54)
  m.box('plain',iron,x,2.95,0,.23,.28,.44)
  m.beam('plain',brass,[x,3.06,0],[x+.16*f,3.06,0],.095)
 }
 m.box('plain',0x8e5b39,0,3.28,0,2.48,.23,.36)
 m.box('plain',black,0,3.51,0,2.56,.055,.5)
 m.beam('plain',iron,[-.95,3.06,0],[.95,3.06,0],.117)
}
export function reefBell(m,far,kit){
 belfry(m)
 const l=m.at(.94,1.63,.75)
 l.beam('plain',black,[0,.35,-.47],[0,.35,.1],.062)
 l.round('brass',brass,0,.1,0,.24,.15,.087)
 l.round('brass',brass,0,.25,0,.061,.108)
 l.round('brass',brass,0,-.33,0,.189,.1,.156)
 for(const side of sides)l.box('plain',black,side*.153,-.25,0,.026,.37,.026)
 if(far)return bell(m.at(0,3.06,0))
 const part=kit.moving||kit.part
 const yoke=part(bell,...m.point(0,3.06,0),m.a)
 yoke.rotation.order='YXZ'
 const wick=part(b=>b.round('wonderglass',0xffcb6d,0,-.173,0,.151,.346,.154,10),...l.point(0,-.068,0))
 wick.children[0].castShadow=false
 const lamp={wonder:true,x:l.x,y:l.y,z:l.z,power:11,colour:0xffb460,on:()=>+wick.visible}
 kit.lights.push(lamp)
 kit.turn=({night})=>{
  const t=max(0,age(kit,'ring-reef')),u=age(kit,'trim-wick')
  yoke.rotation.x=.83*sin(t*4.5)*exp(-t*.32)
  wick.visible=night>.1||u<45
  wick.scale.y=1+.22*exp(-max(0,u)*.1)
  lamp.power=u<45?22:11
 }
}

function bronzeFar(b){
 const patina=0x477769,rim=0xb48a48
 b.box('plain',iron,0,-.114,0,1.82,.22,.22)
 b.round('plain',rim,0,-.32,0,.34,.24,.16)
 b.round('plain',patina,0,-.52,0,.465,.23,.32,12)
 b.round('plain',patina,0,-1.18,0,.58,.66,.465,12)
 b.round('plain',0x386257,0,-1.39,0,.76,.21,.58,12)
 b.round('plain',rim,0,-1.49,0,.785,.1,.76,12)
}
export function mudhen(m,far,kit){
 if(far||!kit){
  belfry(m)
  bronzeFar(m.at(0,3.06,0))
  return
 }
 const host=new T.Group()
 host.name='Mudhen fog bell'
 host.position.set(m.x,m.y,m.z)
 host.rotation.y=m.a
 kit.root.add(host)

 const disposables=[]
 const timberMat=sharedTimberMaterial()
 const metalMat=sharedMetalMaterial()

 // 1. Heavy weathered squared-timber A-frame belfry (1 merged draw, real cedar/oak woodgrain).
 const tParts=[]
 const cedarBeam=0x7c583c,darkOak=0x5c3f2a,ridgeWood=0x8d6847,ironBlk=0x2d2c2c
 for(const f of sides){
  const x=0.94*f
  // Twin mortised A-frame legs rising from granite pier footings to the ridge beam.
  for(const side of sides){
   addPart(tParts,beamGeo([x,-0.10,0.74*side],[x,3.40,0],0.102,0.095,4,{square:true,uvScale:0.75}),cedarBeam,
    (_,py)=>0.74+0.28*min(1,max(0,py/3.4)))
  }
  // Notched lower tie-beam + upper collar brace with wooden pegs.
  const tie=new T.BoxGeometry(0.22,0.16,1.62)
  tie.translate(x,0.48,0)
  addPart(tParts,tie,darkOak)
  const collar=new T.BoxGeometry(0.20,0.14,0.68)
  collar.translate(x,2.42,0)
  addPart(tParts,collar,darkOak)
  // Forged pillow-block bearing housings & bolts cradling the iron bell axle.
  const pillow=new T.BoxGeometry(0.25,0.28,0.42)
  pillow.translate(x,3.02,0)
  addPart(tParts,pillow,ironBlk)
  // Base iron ankle straps tying legs to granite footings.
  for(const side of sides){
   const shoe=new T.BoxGeometry(0.23,0.14,0.23)
   shoe.translate(x,0.04,0.70*side)
   addPart(tParts,shoe,ironBlk)
  }
 }
 // Heavy weathered top lintel timber + pitched protective shed cap.
 const lintel=new T.BoxGeometry(2.52,0.23,0.36)
 lintel.translate(0,3.34,0)
 addPart(tParts,lintel,ridgeWood)
 for(const side of sides){
  const roof=new T.BoxGeometry(2.68,0.06,0.36)
  roof.rotateX(side*0.24)
  roof.translate(0,3.52,side*0.16)
  addPart(tParts,roof,darkOak)
 }
 const ridge=new T.BoxGeometry(2.70,0.07,0.10)
 ridge.translate(0,3.58,0)
 addPart(tParts,ridge,ironBlk)

 const belfryGeo=mergeParts(tParts)
 disposables.push(belfryGeo)
 const belfryMesh=new T.Mesh(belfryGeo,timberMat)
 belfryMesh.castShadow=true
 belfryMesh.receiveShadow=true
 host.add(belfryMesh)

 // 2. Genuine Lake Nipissing granite pier boulders under the A-frame footings (1 InstancedMesh).
 const boulders=makeGraniteInstanced([
  {x:-0.96,y:-0.16,z: 0.72,sx:0.44,sy:0.34,sz:0.46,ry:0.35},
  {x:-0.96,y:-0.16,z:-0.72,sx:0.46,sy:0.32,sz:0.44,ry:1.95},
  {x: 0.96,y:-0.16,z: 0.72,sx:0.45,sy:0.35,sz:0.45,ry:2.70},
  {x: 0.96,y:-0.16,z:-0.72,sx:0.43,sy:0.33,sz:0.47,ry:4.40}
 ],{seed:433,detail:3,castShadow:false,name:'Mudhen granite footings'})
 host.add(boulders)

 // 3. Sculpted 36-segment cast-bronze cracked fog bell + forged iron headstock yoke & axle (1 moving draw).
 const bellPivot=new T.Group()
 bellPivot.position.set(0,3.06,0)
 const bParts=[]
 // Forged horizontal iron axle & cast-iron bell headstock yoke with bolted iron straps.
 const axle=new T.CylinderGeometry(0.056,0.056,2.14,14)
 axle.rotateZ(PI/2)
 addPart(bParts,axle,0x343232)
 for(const f of sides){
  const cap=new T.CylinderGeometry(0.072,0.072,0.09,12)
  cap.rotateZ(PI/2)
  cap.translate(f*1.08,0,0)
  addPart(bParts,cap,0xb6954f)
 }
 const yoke=new T.BoxGeometry(1.48,0.22,0.24)
 yoke.translate(0,-0.04,0)
 addPart(bParts,yoke,0x2c2b2a)
 // Heavy crown mounting cannon loops & iron hanger straps.
 const cannon=new T.CylinderGeometry(0.16,0.22,0.22,16)
 cannon.translate(0,-0.22,0)
 addPart(bParts,cannon,0x9e8248)
 for(const f of sides){
  const strap=new T.BoxGeometry(0.07,0.34,0.28)
  strap.translate(f*0.18,-0.12,0)
  addPart(bParts,strap,0x3b3837)
 }
 // Authentic hollow cast-bronze ship/fog bell with verdigris patina, burnished gold sound-bow rim,
 // and crisp recessed jagged V-crack carved directly into the bronze skirt (zero Lego blocks!).
 addCastBellParts(bParts,{
  scale:1.0,
  yTop:-0.26,
  bodyHex:0x4e7a6b,
  rimHex:0xb8964e,
  innerHex:0x24302c,
  crack:true
 })

 const bellGeo=mergeParts(bParts)
 disposables.push(bellGeo)
 const bellMesh=new T.Mesh(bellGeo,metalMat)
 bellMesh.castShadow=true
 bellMesh.receiveShadow=true
 bellPivot.add(bellMesh)
 host.add(bellPivot)

 // 4. Swinging cast-iron clapper & braided hemp fog-bell pull rope + wood toggle (1 moving draw).
 const pullPivot=new T.Group()
 pullPivot.position.set(0,3.06,0)
 const pParts=[]
 // Internal iron clapper shaft & spherical striking ball hanging at the bell lip.
 const clapperRod=new T.CylinderGeometry(0.026,0.032,1.38,10)
 clapperRod.translate(0,-1.04,0)
 addPart(pParts,clapperRod,0x363433)
 const clapperBall=new T.SphereGeometry(0.118,14,10)
 clapperBall.scale(1,1.12,1)
 clapperBall.translate(0,-1.64,0)
 addPart(pParts,clapperBall,0x494542)
 const clapperEye=new T.TorusGeometry(0.048,0.016,6,12)
 clapperEye.translate(0,-1.79,0)
 addPart(pParts,clapperEye,0x32302f)

 // Braided natural hemp fog-bell rope curving gracefully down toward the standing player.
 const ropeCurve=new T.CatmullRomCurve3([
  new T.Vector3(0,-1.82,0.0),
  new T.Vector3(0,-2.06,0.12),
  new T.Vector3(0,-2.28,0.40),
  new T.Vector3(0,-2.54,0.58),
  new T.Vector3(0,-2.72,0.62)
 ])
 const ropeGeo=new T.TubeGeometry(ropeCurve,22,0.024,10,false)
 const ruv=ropeGeo.attributes.uv
 for(let i=0;i<ruv.count;i++)ruv.setXY(i,ruv.getX(i)*2.5,ruv.getY(i)*12)
 addPart(pParts,ropeGeo,0xb89662)

 // Braided hemp sally grip & turned cedar end-toggle at hand height.
 for(let k=0;k<4;k++){
  const knot=new T.TorusGeometry(0.032,0.014,6,12)
  knot.rotateX(PI/2)
  knot.translate(0,-2.48-k*0.034,0.56+k*0.012)
  addPart(pParts,knot,k%2?0x9e7d4b:0xc6a670)
 }
 const toggle=new T.CylinderGeometry(0.028,0.024,0.15,10)
 toggle.rotateZ(PI/2)
 toggle.translate(0,-2.72,0.62)
 addPart(pParts,toggle,0x7c5334)

 const pullGeo=mergeParts(pParts)
 disposables.push(pullGeo)
 const pullMesh=new T.Mesh(pullGeo,timberMat)
 pullMesh.castShadow=false
 pullMesh.receiveShadow=true
 pullPivot.add(pullMesh)
 host.add(pullPivot)

 onKitClose(kit,()=>{
  host.removeFromParent()
  boulders.dispose()
  for(const d of disposables)d.dispose()
 })

 kit.turn=()=>{
  const t=max(0,age(kit,'pull-mudhen'))
  bellPivot.rotation.x=0.57*sin(4*t)*exp(-t*0.31)
  pullPivot.rotation.x=bellPivot.rotation.x-0.25*sin(7.9*t)*exp(-t*0.39)
 }
}

function pike(b){
 // Two faces of cut sheet iron. A brass rivet for the eye.
 function sheet(c,...pts){
  const p=pts.map(([x,y])=>[x,y,0])
  b.face('plain',c,...p);b.face('plain',c,...p.reverse())
 }
 sheet(iron,[-1.18,.33],[-.77,.084],[-.68,-.08],[-1.18,-.29])
 sheet(black,[-.8,.08],[-.41,.23],[-.19,-.2],[-.82,-.08])
 sheet(black,[-.41,.23],[.48,.2],[.52,-.145],[-.19,-.2])
 sheet(iron,[.48,.2],[1.04,.014],[1,-.09],[.52,-.145])
 sheet(black,[-.67,.14],[-.55,.39],[-.23,.219])
 sheet(black,[-.58,-.1],[-.51,-.33],[-.29,-.146])
 sheet(black,[.31,-.1],[.09,-.32],[.05,-.146])
 b.beam('plain',brass,[.62,.04,-.036],[.62,.04,.036],.082)
 b.box('plain',brass,0,-.03,0,2.62,.046,.04)
 sheet(brass,[1.08,.124],[1.47,0],[1.08,-.124])
}
export function pikeVane(m,far,kit){
 for(let i=0;i<5;i++){
  const n=9-i,r=.68-i*.124
  for(let j=0;j<n;j++){
   const a=(j+.46*i)*tau/n
   m.facets('plain',[0x86837b,0xa89884,0x625d5a][j%3],r*cos(a),i*.23-.15,r*sin(a),.33,.27+.053*sin(12*a),.23,6)
  }
 }
 m.round('plain',iron,0,.97,0,.098,2.84,.045)
 for(const y of [1.14,2.51,3.06,3.78])m.round('brass',brass,0,y,0,.13,.093,.095)
 for(let i=0;i<4;i++){
  const b=m.at(0,2.63,0,(1-i)*PI/2-(kit?.site.yaw||0)-m.a)
  b.beam('plain',iron,[0,0,0],[.85,0,0],.054)
  b.tube('plain',iron,[[0,-.41,0],[.25,-.16,0],[.57,0,0]],.03,6)
  const letter=[[[0,0],[0,1],[1,0],[1,1]],[[1,1],[0,1],[0,.5],[.8,.5],[0,.5],[0,0],[1,0]],[[1,1],[0,1],[0,.5],[1,.5],[1,0],[0,0]],[[0,1],[.21,0],[.5,.58],[.79,0],[1,1]]][i]
  const path=letter.map(([x,y])=>[.72+.16*x,.023+.24*y,0])
  for(let j=1;j<path.length;j++)b.beam('plain',brass,path[j-1],path[j],.036)
 }
 m.beam('plain',iron,[0,1.4,0],[.33,1.4,0],.068)
 m.beam('plain',red,[.33,1.39,0],[.33,1.68,0],.088)
 if(far)return pike(m.at(0,3.43,0))
 const fish=(kit.moving||kit.part)(pike,...m.point(0,3.43,0))
 kit.turn=({g})=>{
  const u=min(1,max(0,age(kit,'spin-vane')/5))
  fish.rotation.y=-kit.site.yaw-windAt(g.w.time).yaw-PI/2+tau*4*(1-(1-u)**3)
 }
}
