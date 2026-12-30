import * as T from 'three/webgpu'
import {pi,clamp,damp,gunAt,wrap} from '../shared/navy.js'
import {blocksSight} from '../shared/crewDeck.js'
import {sides} from './portsMason.js'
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
 const {B,H,L,hands,half,width,floorY,guns}=k,foe=s.id<0,folk=[]
 const own=['sailor','deckhand','docker','sailor','smith','deckhand','docker','cook','sailor'],their=['raider','cutthroat','raider','brute','cutthroat','raider','raider','cutthroat','raider']
 const count=min(detail?9:foe?6:5,floor(hands/2)+(s.fit.hold==='hammocks'?2:0))
 const y=(x,z)=>deck.deck(x,z/half)
 // Somebody stands at the wheel, then the stations are filled in order of
 // need. They come up on deck one at a time, once anybody can see them.
 let helmsman
 const gunZ=i=>gunAt(k.h,i),spots=[]
 const main=k.masts.reduce((a,b)=>a[1]>b[1]?a:b)[0]*L
 const at=(task,x,z,yaw)=>spots.push({task,x,z,yaw})
 const gunner=(side,i,e)=>at('gun',side*(B*.48+.65-1.23-.86),gunZ(i)+e*.42,-side*pi/2)
 const hauler=(side,z)=>{const q=z/half;at('haul',side*(width(q)-.72),z,-side*pi/2)}
 hauler(1,main+.3);gunner(-1,0,1);at('watch',-.42,-L*.33,.2);at('walk',k.h.open||k.h.house?width(0)-.75:B*.17,-L*.1,0);gunner(1,guns-1,-1);hauler(-1,main+.35)
 if(guns>2)gunner(-1,guns-1,1);else hauler(1,main-.7)
 gunner(1,0,1);at('guard',-width(.75)+.9,half*.7,pi*.7)
 let crewCast=true,crewStep=(abs(s.id)%7)*.014,wasHide=false
 const setCast=(g,v)=>g.traverse(o=>{if(o.isMesh){if(o.userData.casts===undefined)o.userData.casts=o.castShadow;if(o.userData.casts)o.castShadow=v}})
 function muster(){
  if(!helmsman){
   helmsman=makePerson(foe?'settler':'player',foe?'raider':undefined,true)
   helmsman.group.position.set(wheel[0],floorY+.02,wheel[2]+.49);if(!crewCast)setCast(helmsman.group,false);root.add(helmsman.group)
   return
  }
  const i=folk.length,a=spots[i%spots.length],as=(foe?their:own)[i],woman=as==='deckhand'
  const armed=a.task==='guard'
  const p=makePerson(foe&&armed?'raider':armed?'guard':'settler',present(armed&&!foe?'guard':as,woman),true)
  p.group.position.set(a.x,a.task==='guard'?floorY+.02:y(a.x,a.z),a.z);p.group.rotation.y=a.yaw;p.group.scale.setScalar(woman?.95:.97+.05*hash(i,3))
  if(!armed)wear(p,`${count}:${i}`)
  if(!crewCast)setCast(p.group,false)
  root.add(p.group);folk.push({...a,...p,i})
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
  const st=s.stations,sight=list?.sight
  const yielded=p=>!!st&&((p.task==='gun'||p.task==='haul')&&(p.x<0?!!st.left:!!st.right)||p.task==='watch'&&!!st.deck)
  folk.forEach((p,i)=>{
   const g=p.group
   let walking=0,back=false
   if(p.task==='walk'){
    // Up and down the lee side, with a pause at either end to look about.
    const run=L*.3,time=run/1.05,rest=3.4,q=(t+i*7)%(2*(time+rest)),u=min(1,(q>time+rest?q-time-rest:q)/time),z=-L*.12+(q>time+rest?1-u:u)*run*.8
    back=q>time+rest;walking=u<1?smoothstep(u,0,.04)*(1-smoothstep(u,.96,1)):0
    g.position.z=z;g.position.y=y(g.position.x,z)
   }
   const shown=s.hp>0&&i<s.crew&&!yielded(p)&&!blocksSight(sight,g.position.x,g.position.z)&&!list?.others.some(o=>o.deckhand&&Math.hypot(o.deckhand.x-g.position.x,o.deckhand.z-g.position.z)<.96)
   g.visible=g.matrixWorldAutoUpdate=shown
   if(!shown)return
   const id=i*2.3+1,busy=s.repair>0&&p.task!=='gun'||s.board||s.lock
   g.rotation.z=-roll*.4*cos(g.rotation.y);g.rotation.x=roll*.4*sin(g.rotation.y)
   if(p.task==='walk'){
    const want=walking>.05?(back?0:pi):(back?0:pi)+1.3*sin(t*.4)
    g.rotation.y+=wrap(want-g.rotation.y)*(1-Math.exp(-stepDt*5))
    p.update(t,.55*walking,busy?.5+.5*sin(t*5):0,false,{id:i+1},t)
    return
   }
   p.update(t,0,busy&&p.task!=='watch'?(t*1.1+i*.37)%1:0,p.task==='guard'&&!!s.board,{id:i+1},t)
   if(p.task==='haul'){
    // Hand over hand on a fall, harder while the yards are being worked.
    const work=.35+.65*clamp(abs(s.turn||0)*4,0,1),c=t*1.9*(.4+work*.6)+id
    for(const e of sides){const q=.5+.5*sin(c+(e>0?0:pi));hold(p,e,e*.03,1.12+.42*q*(.3+.7*work)+(e>0?.12:0),-.42+.05*q,0,-1,-.25)}
   }else if(p.task==='gun'){
    const work=s.order==='gun'?1:.25,c=t*2.1+id,q=sin(c)*work
    hold(p,-1,-.14,.98+.03*q,-.44-.1*q,.25,-.3,-1);hold(p,1,.2,.94,-.42-.1*q,-.3,-.35,-1)
   }else if(p.task==='watch'){
    const lift=smoothstep(sin(t*.23+id),.35,.6)
    if(lift>0)hold(p,-1,-.06,1.62,-.2,.9,.25,-.35,lift)
   }
  })
 }}
}
// Where a friend stands who is not steering: to one side of the wheel, and then the other.
export const berth=(i,half,width)=>[(i%2?-1:1)*min(1.45,width(.72)-.55),.95-(i>>1)*1.1]
