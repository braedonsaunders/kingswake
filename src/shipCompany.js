import * as T from 'three/webgpu'
import {pi,clamp,damp,wrap} from '../shared/navy.js'
import {blocksSight} from '../shared/crewDeck.js'
import {shipLife} from '../shared/shipLife.js'
import {given} from './throng.js'
import {single} from './props.js'
import {errand} from './errands.js'
import {Mason,pigments,sides} from './portsMason.js'
import {hash} from './timbers.js'
import {present,wear} from './figures.js'
import {angleRod} from './rodGrip.js'
import {airborne,overRail} from './peerPose.js'
import {makePerson} from './people.js'
import {dressed,same,eldest} from './dress.js'

const {sin,cos,abs,min,floor}=Math
const {smoothstep,lerp}=T.MathUtils
const palm=new T.Vector3(),along=new T.Vector3()
export function company(root,s,k,deck,detail,wheel){
 const {B,hands,half,width,floorY}=k,foe=s.id<0,folk=[]
 const own=['sailor','deckhand','docker','sailor','smith','deckhand','docker','cook','sailor'],their=['raider','cutthroat','raider','brute','cutthroat','raider','raider','cutthroat','raider']
 const count=min(detail?9:foe?6:5,floor(hands/2)+(s.fit.hold==='hammocks'?2:0))
 let helmsman
 let crewCast=true,crewStep=(abs(s.id)%7)*.014,wasHide=false
 const setCast=(g,v)=>g.traverse(o=>{if(o.isMesh){if(o.userData.casts===undefined)o.userData.casts=o.castShadow;if(o.userData.casts)o.castShadow=v}})
 function muster(){
  if(!helmsman){
   helmsman=makePerson(foe?'settler':'player',foe?'raider':undefined,true)
   helmsman.group.position.set(wheel[0],floorY+.02,wheel[2]+.49);if(!crewCast)setCast(helmsman.group,false);root.add(helmsman.group)
   return
  }
  const i=folk.length,as=(foe?their:own)[i],woman=as==='deckhand'
  const p=makePerson('settler',present(as,woman),true)
  p.group.scale.setScalar((woman?.93:.96)+.08*hash(i,s.id))
  wear(p,s.id+':'+i)
  if(!crewCast)setCast(p.group,false)
  root.add(p.group)
  p.act=errand(p.group);p.path={};p.actor={id:i+1,tool:'hands'}
  folk.push(p)
 }
 const hold=(p,side,x,y,z,dx,dy,dz,w=1)=>p.hold(side,palm.set(x,y,z),along.set(dx,dy,dz),w)
 // Real people: whoever has the wheel, and friends standing by it.
 const friends=new Map()
 function person(p,all,was){
  const first=eldest(all,p);if(was&&same(was,p,first))return was
  if(was){was.group.removeFromParent();was.group.children[0]?.skeleton?.dispose()}
  const o=dressed(p,first);root.add(o.group);return o
 }
 // Only show a climb when we saw the same sailor alongside a moment
 // ago. A new arrival on the lake starts already on deck.
 let alongside
 function party(s,list,t,roll,first,far,dt){
  const keep=new Set()
  if(list&&!far)list.others.forEach((p,i)=>{
   keep.add(p.id);const o=person(p,list.all,friends.get(p.id));friends.set(p.id,o)
   const q=p.deckhand
   if(q){
    const g=o.group,v=g.position,far=!o.onDeck||Math.hypot(q.x-v.x,q.z-v.z)>2.5
    if(!o.onDeck&&p.id!==list.me){
     const from=alongside?.find(a=>a.id===p.id)?.travel
     if(from?.swim||from?.row){
      const x=(from.x-s.x)*cos(s.yaw)+(from.z-s.z)*sin(s.yaw)
      const z=(from.z-s.z)*cos(s.yaw)-(from.x-s.x)*sin(s.yaw)
      if(abs(x)<B/2+4&&abs(z)<half+3)o.climb={at:t,side:x<0?-1:1,y:from.y}
     }
    }
    const gap=far?0:Math.hypot(q.x-v.x,q.z-v.z),f=far?1:Math.min(1,dt*6/(gap||.001)),ease=far?1:1-Math.exp(-dt*16)
    v.set(v.x+(q.x-v.x)*f,v.y+(q.y+(q.lift||0)-v.y)*ease,v.z+(q.z-v.z)*f)
    g.rotation.set(0,g.rotation.y+wrap(-q.yaw-g.rotation.y)*ease,-roll*.35)
    o.speed=damp(o.speed||0,Math.min(1,gap*2.8),12,dt);o.onDeck=true
    g.visible=g.matrixWorldAutoUpdate=!(first&&p.id===list.me)
    const climb=o.climb,age=climb?t-climb.at:2
    if(climb&&age<1.35){
     const inboard=smoothstep(age,.77,1.35),rim=width(clamp(q.z/half,-1,1))+.26
     v.x=lerp(climb.side*rim,q.x,inboard)
     v.y=lerp(climb.y,q.y+.99,smoothstep(age,0,1))-smoothstep(age,1,1.35)*.99
     g.rotation.y=climb.side*pi/2+wrap(-q.yaw-climb.side*pi/2)*inboard
     o.speed=0
    }else o.climb=null
    const path=o.path??={}
    path.x=v.x;path.z=v.z;path.yaw=-g.rotation.y
    o.update(t,o.speed,0,false,{id:p.id,tool:'hands',gear:p.gear,skills:p.skills},t,null,path)
    if(o.climb)overRail(o,v.y,1-smoothstep(age,.92,1.35))
    else if(q.lift)airborne(o,q.lift)
    if(p.fishing)angleRod(o,p.fishing,t)
    return
   }
   o.onDeck=false
   const [x,z]=berth(i,half,width);o.group.position.set(x,floorY+.02,wheel[2]+z);o.group.rotation.set(0,0,-roll*.35);o.group.visible=o.group.matrixWorldAutoUpdate=!(first&&p.id===list.me)
   o.update(t,0,0,false,{id:p.id,tool:'hands',gear:p.gear,skills:p.skills},t);const h=smoothstep(sin(t*.31+p.id),.3,.7);if(h)o.hold(1,palm.set(.05,1.66,-.2),along.set(-.5,.3,-.6),h)
  })
  alongside=list?.all
  for(const [id,o] of friends)if(!keep.has(id)){o.group.removeFromParent();o.group.children[0]?.skeleton?.dispose();friends.delete(id)}
 }
 const spot=id=>id===helmsman?.who?helmsman.group:friends.get(id)?.group||null
 return {spot,stand:id=>friends.get(id)?.group.position||null,resetCast(){crewCast=null},update(s,t,dt,roll,first,far,list,shipCast){
  const hide=far>170,partyHide=far>240
  const wantCast=shipCast&&far<65
  if(wantCast!==crewCast){crewCast=wantCast;if(helmsman)setCast(helmsman.group,crewCast);for(const p of folk)setCast(p.group,crewCast)}
  const added=!hide&&s.crew>0&&folk.length<count
  if(added)muster()
  if(!helmsman)return
  const who=list?.steer;party(s,list,t,roll,first,partyHide,dt)
  if(who&&!partyHide&&!same(helmsman,who,eldest(list.all,who))){helmsman=person(who,list.all,helmsman);helmsman.group.position.set(wheel[0],floorY+.02,wheel[2]+.49);if(!crewCast)setCast(helmsman.group,false)}
  helmsman.who=who?.id
  const hHide=who?partyHide:hide
  helmsman.group.visible=helmsman.group.matrixWorldAutoUpdate=s.wheel!==-1&&!hHide&&!s.steady&&!(first&&(!who||who.id===list.me));first&&=!helmsman.group.visible
  if(hide){
   if(!wasHide){for(const p of folk)p.group.visible=p.group.matrixWorldAutoUpdate=false;wasHide=true}
   if(!helmsman.group.visible)return
  }else wasHide=false
  // Distant ships throttle skinned crew animation and IK to 15Hz / 10Hz.
  const rate=first||list?.others?.length||far<=40?0:far>95?.1:.066
  crewStep+=dt
  if(rate>0&&!added&&crewStep<rate)return
  const stepDt=rate?crewStep:dt;crewStep=0
  if(!hHide&&!first){
   helmsman.group.rotation.z=0
   helmsman.update(t,0,0,false,{tool:'hands'},t)
   for(const e of sides){
    // Hands stay on the rim as it turns, and shift their grip when it goes far.
    const a=clamp(-s.rudder*1.07,-.72,.72)+(e>0?.58:pi-.58),size=helmsman.size||1
    const x=cos(a)*.365,y=wheel[1]-floorY-.02+sin(a)*.365
    hold(helmsman,e,x/size,y/size,-.48/size,-sin(a),cos(a),0)
    helmsman.grasp(e,1)
   }
  }
  if(hide)return
  const players=[]
  for(const o of list?.others||[])players.push(o.deckhand||friends.get(o.id).group.position)
  folk.forEach((p,i)=>{
   const g=p.group,q=s.hp>0&&i<s.crew&&shipLife(s,t,i,players)
   g.visible=g.matrixWorldAutoUpdate=!!q&&!q.hidden&&!blocksSight(list?.sight,q.x,q.z)
   if(!g.visible)return
   g.position.set(q.x,q.y,q.z)
   const yaw=p.path.px==null?q.yaw:g.rotation.y+wrap(q.yaw-g.rotation.y)*(1-Math.exp(-stepDt*9))
   g.rotation.set(roll*.4*sin(yaw),yaw,-roll*.4*cos(yaw),'YXZ')
   p.path.x=q.x;p.path.z=q.z;p.path.yaw=-yaw
   p.update(t,q.walk,0,false,p.actor,t,null,p.path)
   work(p,q,t+i*2.3,far)
   if(q.look!=null)p.bones.head.rotation.y=clamp(wrap(q.look-yaw),-.95,.95)
  })
 }}
}
// Where a friend stands who is not steering: to one side of the wheel, and then the other.
export const berth=(i,half,width)=>[(i%2?-1:1)*min(1.45,width(.72)-.55),.95-(i>>1)*1.1]

const tools=new Map(),up=new T.Vector3(0,1,0),end=new T.Vector3()
function tool(name){
 if(!tools.has(name)){
  const b=new Mason()
  if(name==='mop'){
   b.tube('plain',0xbc8548,[[0,0,0],[0,1.56,0]],.019,8)
   b.round('plain',0x72563b,0,.085,0,.056,.085,.056,10)
   for(let j=0;j<20;j++){
    const a=j*pi*.1,x=sin(a),z=cos(a),r=.12+.09*hash(j)
    b.tube('plain',j%2?0xe9d9ae:0xb4ad96,[[.04*x,.1,.04*z],[.065*x,.03,.065*z],[r*x,.01,r*z]],.02,5)
   }
  }
  const model=b.finish(pigments().palette)
  for(const m of model.children)m.geometry.userData.shared=true
  tools.set(name,model)
 }
 return tools.get(name).clone()
}
function work(p,q,t,far){
 const {bones:b,group:g}=p,job=q.job,near=far<40
 const show=near?job:''
 if(p.show!==show){
  p.show=show
  p.gear?.removeFromParent();p.other?.removeFromParent()
  p.gear=p.other=null
  if(show==='swab'){
   g.add(p.gear=tool('mop'),p.other=single('bucket'))
   p.other.scale.setScalar(.74);p.other.position.set(.38,0,-.06)
  }else if(show==='cask'){
   g.add(p.gear=single('barrel'));p.gear.scale.setScalar(.56)
  }else if(show==='coil'){
   g.add(p.gear=single('coil'));p.gear.scale.setScalar(.89);p.gear.rotation.x=pi/2
  }else if(show==='pipe'||show==='tune')p.gear=given(g,job==='pipe'?'pipe':'lute')
 }
 const grip=(s,x,y,z,dx,dy,dz)=>{
  p.hold(s,palm.set(x,y,z),along.set(dx,dy,dz));p.grasp(s,1)
 }
 if(!near){if(!q.walk)p.act.do('watch',1,t);return}
 if(job==='swab'){
  const u=sin(t*2.65),v=cos(t*2.65),x=.36*u,z=-.72-.19*v
  b.chest.rotation.x-=.21-.09*v;b.chest.rotation.y+=.24*u;b.head.rotation.x-=.24
  const m=p.gear
  m.position.set(x,.005,z)
  end.set(.08-x,1.31,-.24-z).normalize()
  m.quaternion.setFromUnitVectors(up,end)
  for(const e of sides){
   palm.copy(m.position).addScaledVector(end,e===1?1.39:1.04)
   grip(e,palm.x,palm.y,palm.z,end.x,end.y,end.z)
  }
 }else if(job==='cask'){
  const y=b.hips.position.y+.09
  b.chest.rotation.x+=.09
  p.gear.position.set(0,y-.24,-.366)
  for(const e of sides)grip(e,e*.19,y-.04,-.4,-e,.36,0)
 }else if(job==='coil'){
  const a=t*3.1,u=sin(a),v=cos(a)
  b.head.rotation.x-=.28;b.chest.rotation.x-=.12;b.chest.rotation.y+=.15*u
  p.gear.position.set(.05,1+.04*v,-.48)
  grip(1,.16,1.23+.04*v,-.4,-1,.2,0)
  grip(-1,-.11+.19*u,1.12+.19*v,-.39-.075*u,.5,.8,-.4)
 }else p.act.do(job==='tune'?'lute':'smoke',1,t)
}
