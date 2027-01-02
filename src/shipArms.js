import {naval,watchColours} from './shipCarving.js'
import {carriage,throwingGear} from './catapult.js'
import * as T from 'three'
import {Mason,sides,tau,iron,brass} from './portsMason.js'
import {single} from './props.js'
import {lathe,band,ringed} from './timbers.js'
import {legendary} from '../shared/legendParts.js'
import {gunMount,gunSeat} from '../shared/hullDeck.js'
import {muzzle,pi,damp,wrap,special} from '../shared/navy.js'

const {sin,cos,abs,max}=Math
const bronze=0x936036,edge=0xe4b061,tar=0x35251a
let cast
// A pair of brackets over the after rail. Keep the deck itself clear
// for the watch, even on the short space beside a canoe's steering pole.
export function railShelf(k,side,t=k.oared?-.49:.785){
 const boat=k.oared,z=k.half*t
 const edge=k.hull==='raft'?1.58:k.width(t),slope=(k.width(t+.02)-k.width(t-.02))/(.04*k.half)
 const a=(k.hull==='raft'?0:Math.atan(side*slope))-side*pi/2
 const lashed=['crown','sovereign','frigate'].includes(k.hull)
 const y=boat?k.H+(k.hull==='raft'?.05:.29):Math.max(k.floorY+.68,k.sheer(t)+k.wall(t))+(lashed?.46:0)
 return {x:side*(edge+(boat?.08:0)),y,z,a}
}
function brackets(b,k,side,length,t){
 const {x,y,z,a}=railShelf(k,side,t),m=b.at(x,y,z,a)
 const d=k.oared?.36:.52
 m.box('oak',0x82512b,0,0,0,length,.064,d)
 for(const e of sides){
  const u=e*length*.37
  m.beam('plain',iron,[u,-.23,-.08],[u,-.012,d*.46],.044,.048)
  if(t==null)m.box('brass',brass,u,-.22,-.07,.059,.235,.124)
  else{
   // The height above the hammock net varies along each quarter.
   // Seat both legs on the actual wale, even on the low frigate.
   const top=m.point(u,-.017,-.07),v=top[2]/k.half
   const foot=k.outer(side,v,k.wall(v)-.14)
   b.beam('oak',tar,foot,top,.105,.115)
   b.beam('brass',brass,foot,m.point(u,-.02,.202),.054,.055)
   b.tube('brass',brass,[foot,[foot[0]+side*.102,foot[1],foot[2]]],.042,8)
  }
  m.box('oak',tar,0,.032,e*(d*.5-.018),length,.054,.04)
  m.box('brass',brass,u,.029,0,.057,.009,d)
  m.box('oak',tar,e*(length*.5-.014),.028,0,.032,.065,d)
 }
 return m.at(0,.037,0)
}
export function deckStores(b,k,hold){
 const m=brackets(b,k,-1,k.oared?.94:1.41),q=k.oared?.62:1
 if(hold==='shop'){
  m.put('anvil',-.2*q,0,0,0,.73*q)
  m.put('hammer',-.16*q,.57*q,0,.3,1.19*q,null,pi/2)
  m.put('brazier',.36*q,0,0,.3,.59*q)
 }else if(hold==='locker'){
  m.put('chest',-.218*q,0,0,pi,.79*q)
  m.put('keg',.411*q,0,0,.3,.55*q)
  for(const e of sides)m.box('brass',brass,(.41+.13*e)*q,0,.189*q,.03,.21*q,.03)
 }else if(hold==='hammocks'){
  for(const e of [-1,0,1])m.put('bedroll',e*.384*q,0,0,.05*e,.63*q)
  m.put('bedroll',0,.226*q,0,0,.63*q)
 }else{
  for(const e of sides){
   m.put('crate',e*.305*q,0,0,pi/2,.506*q)
   m.box('oak',0x935630,e*.62*q,0,0,.047,.42*q,.41*q)
  }
  m.put('coil',.21*q,.238*q,0,.12,.56*q)
  m.cord([[-.62*q,.36*q,.18*q],[0,.2*q,.2*q],[.62*q,.36*q,.18*q]],.022,0xd2bf96,6)
 }
}
// One sample of each special load until its locker runs dry. The
// blacksmith fills the same three trays when the captain buys all.
export function readyShot(root,b,k,palette){
 const rack=brackets(b,k,1,1.48)
 const trays=special.map((kind,i)=>{
  const x=(i-1)*.47,m=new Mason()
  const ball=(x,y,z,r,c=iron)=>lathe(m,'plain',c,x,y,z,Array.from({length:9},(_,j)=>[r*sin(j*pi/8),-r*cos(j*pi/8)]),12)
  if(kind==='chain'){
   for(const e of sides)ball(e*.124,.1,-.012,.105)
   for(let j=-2;j<=2;j++)m.tube('plain',0x909495,ringed([.061*j,.074,.128-.017*abs(j)],[0,j%2,1-abs(j%2)],.043,0,1),.012,6)
  }else if(kind==='grape'){
   for(let r=0;r<3;r++)for(let u=r;u<3;u++)for(let v=r;v<3;v++)ball((u-1-r/2)*.132,.068+r*.094,(v-1-r/2)*.132,.066,0x545155)
  }else{
   m.round('plain',0x38211b,0,0,0,.19,.098,.214,12)
   ball(0,.162,0,.141,0xe64513)
   for(const e of sides)m.box('brass',brass,e*.176,.045,0,.04,.07,.32)
  }
  if(i)rack.box('oak',tar,x-.235,0,0,.037,.071,.444)
  const tray=m.finish(palette)
  tray.position.set(...rack.point(x,0,0));tray.rotation.y=rack.a
  tray.name='Shot · '+kind
  root.add(tray)
  return tray
 })
 return (ship,far)=>{
  for(let i=0;i<trays.length;i++)trays[i].visible=far<60&&(ship.mag?.[special[i]]??1)>0
 }
}
// The mouth stays at the old firing point. A fat powder chamber sits
// well forward in a bed of squared oak, bound with iron and breeching.
export function bombard(){
 if(cast)return cast
 const b=new Mason(),m='plain'
 lathe(b,m,bronze,0,0,0,[[0,-.41],[.08,-.41],[.1,-.36],[.09,-.27],[.18,-.24],[.241,-.14],[.233,.1],[.207,.32],[.186,.94],[.203,1.11],[.234,1.14],[.234,1.197],[.22,1.226],[.143,1.226]],16)
 lathe(b,m,0x211911,0,0,0,[[.144,1.226],[.129,1.16],[.104,.68],[0,.65]],16)
 for(const [z,r] of [[-.12,.245],[.05,.241],[.32,.216],[.39,.214],[.94,.194],[1.14,.239]]){
  lathe(b,m,edge,0,0,0,[[r-.013,z],[r,z+.009],[r,z+.037],[r-.013,z+.045]],16)
 }
 // Turn the barrel onto the trunnions before adding the bed.
 const batch=b.batches.plain,p=batch.vertices
 for(let i=0;i<batch.count*11;i+=11){
  const y=p[i+1],ny=p[i+4]
  p[i+1]=.66+p[i+2];p[i+2]=-y;p[i+4]=p[i+5];p[i+5]=-ny
 }
 // A vent, the raised lip of the breech and a worn lifting ring.
 b.round(m,tar,0,.888,.068,.038,.018,.026,8)
 b.round(m,edge,0,.894,.068,.021,.016,.015,8)
 b.tube(m,bronze,Array.from({length:13},(_,i)=>[.088*cos(i*tau/12),.66+.088*sin(i*tau/12),.457]),.021,6)
 for(let i=0;i<10;i++){
  const a=i*tau/10
  b.tube(m,edge,[[.145*cos(a),.66+.145*sin(a),.274],[.205*cos(a),.66+.205*sin(a),.183]],.009,5)
 }
 b.tube(m,bronze,[[-.34,.61,-.28],[.34,.61,-.28]],.072,10)
 for(const e of sides){
  const x=e*.224
  b.box(m,tar,x,.012,.09,.19,.09,1.08)
  for(let i=0;i<2;i++)b.box(m,i?0x804728:0x65371e,x,.1+i*.119,.084,.166,.115,1.057)
  b.box(m,iron,x,.1,.614,.17,.234,.021)
  for(const y of [.15,.28])b.box(m,edge,x,y,.626,.03,.027,.014)
  b.box(m,0x99562f,x,.34,-.08,.163,.21,.74)
  b.beam(m,0x744022,[x,.45,.226],[x,.25,.55],.15,.132)
  for(const z of [-.397,.045,.507]){
   const h=z>.4?.34:.56
   b.box(m,iron,x,.065,z,.182,h-.065,.077)
   for(const y of [.177,h-.07])b.box(m,edge,x+e*.093,y,z,.019,.027,.027)
  }
  b.tube(m,iron,Array.from({length:9},(_,i)=>[x,.54+.16*sin(i*pi/8),-.28+.108*cos(i*pi/8)]),.024,6)
  for(let i=0;i<4;i++)b.tube(m,i%2?0xba8952:0xd3a978,[[x-.092,.082,.246+i*.041],[x-.092,.343,.246+i*.041],[x+.092,.343,.246+i*.041],[x+.092,.082,.246+i*.041]],.021,6)
 }
 for(const z of [-.362,.45])b.box(m,0x744125,0,.115,z,.659,.13,.156)
 b.box(m,0x563420,0,.256,.08,.28,.146,.8)
 b.beam(m,0x9a6237,[0,.338,.49],[0,.411,.057],.18,.14)
 cast=batch.geometry();cast.computeBoundingBox();cast.computeBoundingSphere();cast.userData.shared=true
 return cast
}

// Same runners, pivot, recoil and instance buffer as a cannon. The tiller
// sits behind the string so the bolt clears both cheeks of the stock.
let bow
function crossbow(){
 if(bow)return bow
 const b=new Mason(),m='plain'
 for(const e of sides){
  const x=e*.26
  b.beam(m,0x875027,[x,.14,.47],[x,.14,-.54],.14)
  b.beam(m,0x784422,[x,.16,.41],[x,.65,-.29],.1)
  b.beam(m,0xa06032,[x,.18,-.32],[x,.77,-.32],.13)
  for(const z of [-.42,.33])b.tube(m,iron,[[x,.13,z],[x*1.33,.13,z]],.128,10)
  const tip=[e*.87,.68,-.14]
  b.tube(m,0xce9c53,[[0,.68,-.72],[e*.34,.68,-.67],[e*.69,.68,-.46],tip],t=>.083-.053*t,8)
  b.tube(m,0xffebbf,[tip,[0,.68,.47]],.014,5)
 }
 b.tube(m,edge,[[-.4,.59,-.29],[.4,.59,-.29]],.081)
 b.beam(m,0x83502e,[0,.59,.61],[0,.59,-1.04],.16,.12)
 b.tube(m,iron,[[0,.7,.41],[0,.7,-1.26]],.035)
 b.tube(m,edge,[[0,.7,-1.03],[0,.7,-1.31]],t=>.097*(1-t))
 const g=b.batches.plain.geometry()
 g.userData.shared=true;bow=g;return g
}

const gunMat=new T.Matrix4(),gunPos=new T.Vector3(),gunQuat=new T.Quaternion(),gunScale=new T.Vector3(),gunAxis=new T.Vector3(0,1,0)
export function armament(root,b,s,k,material,palette){
 const parts=[]
 // Batch broadside guns into one instanced mesh so idle batteries cost one draw.
 const pots=k.plant==='tug'&&!k.shot.bow
 const broad=k.guns>0?new T.InstancedMesh(k.shot.bow?crossbow():pots?carriage():bombard(),pots?palette.oak:material,k.guns*2):null
 if(broad){broad.matrixAutoUpdate=false;broad.castShadow=broad.receiveShadow=true;root.add(broad)}
 parts.broad=broad
 const put=(name,base,scale,i)=>{
  const obj=new T.Group(),m=name?single(name):kind==='pot'?new T.Mesh(carriage(),palette.oak):new T.Mesh(bombard(),material)
  m.scale.setScalar(scale)
  if(!name){m.position.y=-.66*scale;m.castShadow=m.receiveShadow=true}
  obj.add(m)
  obj.position.set(...base);root.add(obj)
  if(kind==='pot')m.updateMatrix()
  parts.push({obj,thrower:kind==='pot'?m:null,bank:'deck',i,kick:0,base:new T.Vector3(...base)})
 }
 let idx=0
 for(const bank of ['left','right'])for(let i=0;i<k.guns;i++){
  const side=bank==='left'?-1:1,{x:bx,y,z,sx,sy,sz,deck,wall,rope}=gunMount(s.hull,side,i,s.fit.battery)
  const rotY=-side*pi/2
  gunMat.compose(gunPos.set(bx,deck,z),gunQuat.setFromAxisAngle(gunAxis,rotY),gunScale.set(sx,sy,sz))
  broad.setMatrixAt(idx,gunMat)
  parts.push({bank,i,idx:idx++,thrower:pots,kick:0,rotY,bx,by:deck,bz:z,sx,sy,sz,moving:false})
  b.tube('hemp',0xd9bb89,rope,.033,7)
  for(const e of sides)b.tube('plain',iron,Array.from({length:11},(_,j)=>[wall+side*.01,y-.12+.05*sin(j*tau/10),rope[e<0?0:6][2]+.05*cos(j*tau/10)]),.009,6)
 }
 // Lower ports are recessed into the black strake. Run the barrels,
 // rims and raised lids into the hull mesh, with no extra draw per gun.
 if(k.lower)for(const side of sides){
  for(let i=0;i<k.lower;i++){
   const [x,y,z]=muzzle(k.h,side<0?'left':'right',i+k.guns)
   const port=b.at(x-side*.65,y,z,side*pi/2)
   const open=s.hull==='dreadnought',span=open?1.71:1.38
   if(open){
    // A gunner leans out beside the carriage. The back of the bay hides
    // the far side of the ship even when the opposite port is open.
    port.box('plain',0x100d0b,0,-.69,-.78,span,1.38,.06)
    for(const j of sides){
     port.box('oak',0x664632,j*.777,-.69,-.29,.15,1.38,.94)
     port.box('oak',0xa07853,0,j*.62-.07,-.29,1.41,.14,.94)
    }
   }else{
    port.box('oak',0x201710,0,0,.035,1.35,1.32,.24)
    port.box('plain',0x090908,0,0,.16,1.14,1.11,.03)
   }
   for(const j of sides)port.box('gilt',brass,0,.62*j-.033,.18,span,.066,.055)
   port.box('oak',0x782f20,0,.68,.5,open?1.59:1.25,.1,.88)
   for(const j of sides)port.box('plain',iron,j*.39,.78,.51,.095,.034,.84)
   port.tube('gilt',bronze,[[0,0,open?-.76:.11],[0,0,1.02]],.205,12)
   port.tube('gilt',brass,[[0,0,.91],[0,0,1.02]],.239,12)
   for(const [c,r,R] of [[bronze,.139,.239],[0x0b0907,0,.139]])band(port,'plain',12,(j,e)=>{
    const a=j*tau/12,d=e?R:r,u=d*cos(a),v=d*sin(a)
    return [[u,v,1.02],[0,0,1],.5+u,.5+v,c]
   })
  }
 }
 const kind=parts.kind=k.deck
 for(let i=0;i<(k.twins?2:1);i++){
 const {x,y,z,scale}=gunSeat(s,k.h,'deck',i)
 if(s.yard&&!i&&!k.twins)root.userData.deckPin=[x,y,z]
 if(k.twins){
  put(null,[x,y,z],scale,i)
  continue
 }
 const at=[x,y,z],foot=k.sheer(z/k.half)+.03
 const name=kind==='bolt'?'ballista':null
 // Iron-bound drum and knees under the elevated pivot. The whole foot
 // stays inside the post already reserved in the walking plan.
 const rim=y-(name?.49:.68)
 for(const side of sides){
  b.beam('oak',tar,[side*.31,foot,z],[side*.15,rim,z],.099,.17)
  b.beam('oak',tar,[0,foot,z+side*.31],[0,rim,z+side*.15],.17,.099)
 }
 b.round('oak',0x754424,x,rim-.09,z,.29,.09,.41,16)
 b.round('brass',brass,x,rim,z,.42,.048,.42,16)
 for(let v=foot+.17;v<rim-.12;v+=.58)b.round('plain',iron,x,v,z,.21,.071,.21,16)
 if(kind==='pot')lathe(b,'oak',0x664632,x,foot,z,[[.41,0],[.41,.08],[.27,.12],[.19,rim-foot]],16)
 else lathe(b,'oak',0xa07853,0,foot,at[2],[[.24,0],[.24,.06],[.17,.1],[.13,.3],[.115,.6],[.14,.68],[.14,.74],[.115,.78],[.12,y-.42-foot],[.0,y-.42-foot]],16),
  b.tube('plain',iron,[[0,y-.5,at[2]],[0,y-.44,at[2]]],.13,16)
 put(name,at,1,i)
 }
 if(legendary(s,'swivel'))for(const side of sides){
  const i=side<0?2:3,{x,y,z}=gunSeat(s,k.h,'deck',i)
  lathe(b,'brass',iron,x,y-.64,z,[[.13,0],[.11,.14],[.07,.64],[.12,.69]],8)
  const m=new Mason()
  m.tube('brass',brass,[[0,0,.32],[0,.04,.11],[0,.09,-.63],[0,.1,-.71]],t=>.14-.05*t+.026*cos(6*pi*t),12)
  m.tube('plain',tar,[[0,.1,-.708],[0,.1,-.72]],.072,10)
  m.beam('oak',tar,[0,0,.2],[0,-.22,.93],.065)
  const obj=m.finish(palette)
  obj.position.set(x,y,z);obj.rotation.y=-side*.32
  root.add(obj)
  parts.push({obj,bank:'deck',i,kick:0,base:obj.position.clone(),swivel:side})
 }
 parts.pitch=legendary(s,'siege')
 parts.wind=throwingGear(root,parts,palette)
 parts.kick=(bank,i,yaw)=>{
  const g=parts.find(o=>o.bank===bank&&o.i===i),aim=yaw+root.rotation.y
  if(g){
   g.kick=1;g.aim=aim
   if(g.thrower)g.released=0
   if(g.idx!=null)g.moving=true
   else g.obj.rotation.set(0,-aim,0)
  }
  // Use the trained muzzle before recoil, including fixed lower ports.
  const {x,y,z,rise,reach}=gunSeat(s,k.h,bank,i)
  return root.localToWorld(new T.Vector3(x+sin(aim)*reach,y+rise,z-cos(aim)*reach))
 }
 return parts
}
export function train(guns,s,aim,dt){
 let broadDirty=false
 for(const g of guns){
  if(g.idx!=null){
   if(!g.moving&&g.kick<=0)continue
   const a=g.kick>0?g.aim:g.bank==='left'?-pi/2:pi/2
   const diff=wrap(-a-g.rotY)
   g.rotY+=diff*(g.kick>.8?1:1-Math.exp(-dt*13))
   const off=max(g.kick*(g.thrower?.053:.44),g.runIn||0)
   gunMat.compose(gunPos.set(g.bx+sin(g.rotY)*off,g.by,g.bz+cos(g.rotY)*off),gunQuat.setFromAxisAngle(gunAxis,g.rotY),gunScale.set(g.sx,g.sy,g.sz))
   guns.broad.setMatrixAt(g.idx,gunMat);broadDirty=true
   g.kick=max(0,g.kick-dt*1.7)
   g.moving=off>0||g.kick>0||abs(diff)>1e-4
   continue
  }
  const selected=s.ammo==='grape'&&s.mag?.grape>0&&legendary(s,'swivel')
  const a=g.kick>0?g.aim:g.swivel?selected&&aim!=null&&(aim<0?-1:1)===g.swivel?aim:g.swivel*.32:selected?0:aim??0
  g.obj.rotation.y+=wrap(-a-g.obj.rotation.y)*(g.kick>.8?1:1-Math.exp(-dt*13))
  g.obj.rotation.x=damp(g.obj.rotation.x,g.swivel||guns.kind==='pot'?0:aim==null&&!g.kick?-.23:0,10,dt)
  g.obj.position.copy(g.base);g.obj.translateZ(g.kick*(g.thrower?.053:g.swivel?.09:.44))
  g.kick=max(0,g.kick-dt*1.7)
 }
 if(broadDirty)guns.broad.instanceMatrix.needsUpdate=true
 guns.wind?.(dt)
}

export function watchStores(b,k,s){
 if(!k.oared&&watchColours(s))for(const e of sides)(naval(s)?signals:boarders)(b,k,e)
 if(s.hunt==='gold'&&s.post)payBoxes(b,k,s.post)
 if(s.hunt==='warden'&&s.post)towStores(b,k,s.post)
}

// The escort's pay boxes sit on the same bolted shelves as our
// lockers. On the short sloop there is just room for a single lid.
function payBoxes(b,k,post){
 for(const e of sides){
  const count=post===1?1:2,m=brackets(b,k,e,count*.85+.14,.692)
  for(let i=0;i<count;i++){
   const c=m.at((i-(count-1)*.5)*.85,0,0)
   for(let j=0;j<4;j++)c.box('oak',j%2?0x824425:0x56301e,0,.066+j*.115,0,.779,.111,.434)
   c.box('oak',tar,0,.483,0,.798,.047,.457)
   c.box('oak',0x61371f,0,.537,0,.768,.085,.293)
   for(let j=-3;j<=3;j++){
    const z=j*.063,y=.59-.078*(j/3)**2
    c.box('oak',j%2?0x865332:0x9c6134,0,y,z,.773,.047,.071)
   }
   for(const u of sides){
    const x=.256*u
    c.tube('brass',brass,[[x,.036,-.231],[x,.502,-.231],[x,.608,-.1],[x,.626,0],[x,.608,.1],[x,.502,.231],[x,.036,.231]],.032,7)
    c.box('brass',bronze,0,.446,.237*u,.15,.178,.023)
    c.round('brass',0xb21f1b,0,.421,.246*u,.048,.049,.022,9)
    c.box('oak',tar,0,.138,.226*u,.8,.066,.021)
    for(let j=-2;j<=2;j++)c.round('brass',edge,j*.17,.14,.244*u,.016,.016,.011,6)
   }
  }
 }
}

// Fairleads and corks are separate targets in the two passes.
function towStores(b,k,post){
 for(const e of sides){
  const m=brackets(b,k,e,1.66,.692)
  for(const u of sides){
   const x=u*.518
   m.box('brass',iron,x,.077,0,.37,.154,.41)
   lathe(m,'brass',bronze,x,.15,0,[[.18,0],[.126,.04],[.126,.51],[.179,.52],[.179,.593],[0,.594]],14)
   for(let j=0;j<3;j++)m.cord(ringed([x,.221+j*.069,0],[0,1,0],.154,0,1),.034,0xd7ab67,6)
  }
  m.cord([[-.52,.38,-.15],[-.25,.295,-.205],[.2,.267,-.2],[.51,.316,-.15]],.034,0xd7ab67,6)
  if(post===1){
   m.box('oak',tar,0,.111,0,.39,.222,.34)
   for(const f of sides)m.tube('brass',brass,[[f*.114,.181,0],[f*.18,.428,0],[f*.127,.53,0],[f*.069,.546,0]],.071,9)
   m.cord([[0,.264,.112],[0,.337,0],[0,.26,-.331],[0,-.67,-.397],[.14,-1.239,-.339]],.049,0xcead77,6)
  }else{
   for(let j=0;j<2;j++){
    const y=.28+j*.563
    lathe(m,'oak',0xcf5627,0,y,0,[[0,-.26],[.172,-.21],[.226,-.06],[.226,.06],[.172,.21],[0,.26]],14)
    lathe(m,'oak',0xffdb9b,0,y,0,[[.213,-.115],[.232,-.052],[.232,.052],[.213,.115]],14)
    for(const f of sides)m.cord([[0,y-.26,0],[.201*f,y-.195,0],[.236*f,y,0],[.201*f,y+.195,0],[0,y+.26,0]],.019,tar,5)
   }
   m.cord(ringed([0,1.185,0],[0,0,1],.079,0,1),.019,tar,6)
  }
 }
}

// Hooks, their loose falls and a patched roll tucked under the thole.
function boarders(b,k,e){
 const m=brackets(b,k,e,1.13,.68)
 for(const u of sides){
  const x=u*.39
  m.beam('oak',tar,[x,0,0],[x,1.17,-.19],.077)
  m.tube('brass',bronze,[[x,.88,-.143],[x,1.08,-.176]],.064,8)
  for(const side of sides)m.tube('brass',iron,[[x,1.035,-.174],[x,1.23,-.19],[x+.127*side,1.31,-.199],[x+.21*side,1.242,-.199],[x+.211*side,1.136,-.179]],t=>.039*(1-t*t)+.004,7)
  for(let j=0;j<4;j++)m.cord(ringed([x,.491+j*.036,-.085],[0,1,-.16],.057,0,1),.019,0xc79056,5)
  m.cord([[x,.51,-.03],[x,.395,.173],[x*.61,.34,.227],[x*.53,.083,.156]],.018,0xc79056,5)
 }
 m.tube('oak',0x9e2924,[[-.322,.187,0],[.322,.187,0]],.173,12)
 for(const u of sides){
  m.round('oak',0x5e211b,.323*u,.187,0,.028,.172,.172,10)
  for(let i=0;i<2;i++)m.cord(ringed([u*(.197+i*.033),.187,0],[1,0,0],.181,0,1),.015,0xe4bf79,6)
 }
}

// Rolled signal flags and the watch officer’s glass, bedded in two forks.
function signals(b,k,e){
 const flags=brackets(b,k,e,1.1,.68)
 const m=flags.at(0,0,-.141)
 for(let i=0;i<3;i++){
  const x=-.31+i*.171,h=.65+i*.145
  lathe(flags,'oak',tar,x,0,0,[[.027,0],[.026,h+.16]],8)
  lathe(flags,'oak',[0x17365b,0xb2341f,0xefd9a2][i],x,0,0,[[.076,.109],[.068,h],[.028,h+.039]],10)
  for(const y of [.13,h-.11])lathe(flags,'oak',0xf0d288,x,y,0,[[.073,0],[.079,.039]],9)
  flags.round('brass',edge,x,h+.158,0,.044,.044,.044,7)
 }
 flags.box('oak',tar,-.138,.089,0,.633,.178,.31)
 for(const u of sides){
  m.box('oak',0x8f532d,.289,.162,u*.118,.13,.326,.066)
  m.box('brass',brass,.289,.348,u*.145,.213,.051,.069)
 }
 for(const [z,r,c] of [[-.33,.102,brass],[-.189,.094,tar],[.072,.081,edge],[.271,.065,bronze]]){
  const l=z<-.3?.141:z<0?.261:z<.2?.199:.096
  m.tube('brass',c,[[.289,.449,z],[.289,.449,z+l]],r,12)
 }
 for(const u of sides)m.round('brass',0x173840,.289,.449,u<0?-.333:.368,u<0?.097:.061,u<0?.097:.061,.02,10)
}
