import * as T from 'three'
import {Mason,sides,tau,iron,brass} from './portsMason.js'
import {single} from './props.js'
import {lathe,band} from './timbers.js'
import {gunMount} from '../shared/hullDeck.js'
import {muzzle,pi,damp,wrap} from '../shared/navy.js'

const {sin,cos,abs,max}=Math
const bronze=0x936036,edge=0xe4b061,tar=0x35251a
let cast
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
const frames=new Map()
function engine(catapult){
 if(frames.has(catapult))return frames.get(catapult)
 const b=new Mason(),m='plain'
 for(const e of sides){
  const x=e*.26
  b.beam(m,0x875027,[x,.14,.47],[x,.14,-.54],.14)
  b.beam(m,0x784422,[x,.16,.41],[x,.65,-.29],.1)
  b.beam(m,0xa06032,[x,.18,-.32],[x,.77,-.32],.13)
  for(const z of [-.42,.33])b.tube(m,iron,[[x,.13,z],[x*1.33,.13,z]],.128,10)
  if(!catapult){
   const tip=[e*.87,.68,-.14]
   b.tube(m,0xce9c53,[[0,.68,-.72],[e*.34,.68,-.67],[e*.69,.68,-.46],tip],t=>.083-.053*t,8)
   b.tube(m,0xffebbf,[tip,[0,.68,.47]],.014,5)
  }
 }
 b.tube(m,edge,[[-.4,.59,-.29],[.4,.59,-.29]],.081)
 if(catapult){
  b.beam(m,0xae7037,[0,.28,-.52],[0,1.21,.37],.16)
  b.round(m,bronze,0,1.18,.37,.17,.17,.32,12)
  b.round(m,tar,0,1.34,.37,.24,.21,.14,10)
 }else{
  b.beam(m,0x83502e,[0,.59,.61],[0,.59,-1.04],.16,.12)
  b.tube(m,iron,[[0,.7,.41],[0,.7,-1.26]],.035)
  b.tube(m,edge,[[0,.7,-1.03],[0,.7,-1.31]],t=>.097*(1-t))
 }
 const g=b.batches.plain.geometry()
 g.userData.shared=true;frames.set(catapult,g);return g
}

const gunMat=new T.Matrix4(),gunPos=new T.Vector3(),gunQuat=new T.Quaternion(),gunScale=new T.Vector3(),gunAxis=new T.Vector3(0,1,0)
export function armament(root,b,s,k,material){
 const parts=[]
 // Batch broadside guns into one instanced mesh so idle batteries cost one draw.
 const broad=k.guns>0?new T.InstancedMesh(k.shot.bow?engine(false):k.plant==='tug'?engine(true):bombard(),material,k.guns*2):null
 if(broad){broad.matrixAutoUpdate=false;broad.castShadow=broad.receiveShadow=true;root.add(broad)}
 parts.broad=broad
 const put=(name,base,scale,i)=>{
  const obj=new T.Group(),m=name?single(name):new T.Mesh(kind==='pot'?engine(true):bombard(),material)
  m.scale.setScalar(scale)
  if(!name){m.position.y=-.66*scale;m.castShadow=m.receiveShadow=true}
  obj.add(m)
  obj.position.set(...base);root.add(obj)
  parts.push({obj,bank:'deck',i,kick:0,base:new T.Vector3(...base)})
 }
 let idx=0
 for(const bank of ['left','right'])for(let i=0;i<k.guns;i++){
  const side=bank==='left'?-1:1,{x:bx,y,z,sx,sz,wall,rope}=gunMount(s.hull,side,i,s.fit.battery)
  const deck=k.sheer(z/k.half)+.03,sy=(y-deck)/.66,rotY=-side*pi/2
  gunMat.compose(gunPos.set(bx,deck,z),gunQuat.setFromAxisAngle(gunAxis,rotY),gunScale.set(sx,sy,sz))
  broad.setMatrixAt(idx,gunMat)
  parts.push({bank,i,idx:idx++,kick:0,rotY,bx,by:deck,bz:z,sx,sy,sz,moving:false})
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
 const kind=k.deck
 for(let i=0;i<(k.twins?2:1);i++){
 const [x,y,z]=muzzle(k.h,'deck',i)
 if(k.twins){
  put(null,[x,y-.68*2.34,z],2.34,i)
  continue
 }
 const at=[x,y,z+.85],foot=k.sheer(at[2]/k.half)+.03
 const name=kind==='bolt'?'ballista':null
 if(kind==='pot')lathe(b,'oak',0x664632,x,foot,at[2],[[.62,0],[.62,.08],[.5,.12],[.5,y-.5-foot]],16)
 else lathe(b,'oak',0xa07853,0,foot,at[2],[[.24,0],[.24,.06],[.17,.1],[.13,.3],[.115,.6],[.14,.68],[.14,.74],[.115,.78],[.12,y-.42-foot],[.0,y-.42-foot]],16),
  b.tube('plain',iron,[[0,y-.5,at[2]],[0,y-.44,at[2]]],.13,16)
 put(name,at,1,i)
 }
 parts.kick=(bank,i,yaw)=>{
  const g=parts.find(o=>o.bank===bank&&o.i===i)
  if(!g)return
  g.kick=1;g.aim=yaw+root.rotation.y
  if(g.idx==null)return
  g.moving=true
  // Bow trucks can be shorter than the nominal gun. Light the mouth
  // of the barrel actually on screen, before the carriage recoils.
  broad.getMatrixAt(g.idx,gunMat)
  return root.localToWorld(new T.Vector3(0,.66,-1.226).applyMatrix4(gunMat))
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
   const off=max(g.kick*.44,g.runIn||0)
   gunMat.compose(gunPos.set(g.bx+sin(g.rotY)*off,g.by,g.bz+cos(g.rotY)*off),gunQuat.setFromAxisAngle(gunAxis,g.rotY),gunScale.set(g.sx,g.sy,g.sz))
   guns.broad.setMatrixAt(g.idx,gunMat);broadDirty=true
   g.kick=max(0,g.kick-dt*1.7)
   g.moving=off>0||g.kick>0||abs(diff)>1e-4
   continue
  }
  const a=g.kick>0?g.aim:(aim??0)
  g.obj.rotation.y+=wrap(-a-g.obj.rotation.y)*(g.kick>.8?1:1-Math.exp(-dt*13))
  g.obj.rotation.x=damp(g.obj.rotation.x,s.fit.deck==='pot'?0:aim==null&&!g.kick?-.23:0,10,dt)
  g.obj.position.copy(g.base);g.obj.translateZ(g.kick*.44)
  g.kick=max(0,g.kick-dt*1.7)
 }
 if(broadDirty)guns.broad.instanceMatrix.needsUpdate=true
}
