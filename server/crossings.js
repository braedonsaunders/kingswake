import {crowns} from '../shared/purse.js'
import {meetingAt} from '../shared/waterMeetings.js'
import {offset} from '../shared/navy.js'
import {distance} from '../shared/rules.js'
import {earn} from '../shared/regard.js'
import {refuge} from '../shared/encounters.js'
import {bearingIce} from '../shared/ice.js'
import {demands,wreckers,puntAt} from '../shared/crossings.js'
import {pay,reward,pack,hold} from './goods.js'
import {wake} from './greatBeasts.js'

const place=p=>p.travel||p.ship
const near=(world,m,r)=>[...world.active.values()].filter(p=>place(p)&&!world.still.has(p.id)&&distance(m,place(p))<r)
const wet=(world,q)=>world.atlas.water(q.x,q.z)&&!refuge(world,q,true)&&world.atlas.height(q.x,q.z)<-.74&&!bearingIce(world.atlas,q.x,q.z)
export function setting(world,v,kind){
 const reeds=kind==='reeds',span=v.isShip?21:9
 const d=reeds?Math.min(28,v.speed*5):kind==='fishing'?42:Math.max(90,v.speed*11)
 const m={kind,span,x0:v.x+d*Math.sin(v.yaw),z0:v.z-d*Math.cos(v.yaw),yaw:v.yaw,t0:0}
 if(!wet(world,{x:m.x0,z:m.z0}))return
 if(kind==='diving'&&world.atlas.height(m.x0,m.z0)>-10)return
 if(kind==='hulk'){
  m.yaw+=1.18
  if(world.atlas.height(m.x0,m.z0)<-5&&[5,10,15].every(d=>wet(world,{x:m.x0+d,z:m.z0})))m.vx=.065
  for(const u of [-10,-5,5,10])if(!wet(world,{x:m.x0+u*Math.sin(m.yaw),z:m.z0-u*Math.cos(m.yaw)}))return
 }else if(reeds){
  for(let i=0;i<2;i++)for(const t of [0,6,9])if(!wet(world,puntAt(m,t,i)))return
 }else{
  for(const u of [-3,3])if(!wet(world,{x:m.x0+u*Math.cos(m.yaw),z:m.z0+u*Math.sin(m.yaw)}))return
 }
 return m
}
function leave(world,st,m,text){
 const t=world.w.time
 st.live.set(m.id,{...m,state:'left',actAt:t,ttl:t-m.t0+8});st.dirty=true
 if(m.kind!=='reeds')return
 const {hunt,w}=world.marches,id=m.id+'/0'
 delete hunt.animals[id];delete w.tracks[id];hunt.herds.delete(id)
 if(text)for(const p of near(world,m,65))world.msg(text,'',p.id)
}
export function stepCrossing(world,st,m){
 if(m.state==='left')return
 const t=world.w.time,age=t-m.t0
 const at=meetingAt(m,t)
 if(age>=m.ttl||!wet(world,at))return leave(world,st,m)
 if(m.kind==='hulk'&&m.state==='idle'&&m.seed%4===2){
  if(m.warned&&t>=m.warned+36){
   for(const p of near(world,at,90))world.msg('The last chest goes over the rail.','haul',p.id)
   return leave(world,st,m)
  }
  if(!m.warned&&near(world,at,70).length){
   st.live.set(m.id,{...m,warned:t});st.dirty=true
   for(const p of near(world,at,90))world.msg('“Last chest. Bring food before we lift it.”','',p.id)
  }
 }
 if(m.kind!=='reeds')return
 const crew=near(world,m,64).filter(p=>p.hp>0&&!p.down&&!p.race&&
  (p.travel?.row||!p.travel&&p.ship?.active)&&!refuge(world,place(p),true)&&world.atlas.height(place(p).x,place(p).z)>-4)
 if(!crew.length)return leave(world,st,m)
 if(age<6)return
 const game=world.marches
 let e=game.hunt.animals[m.id+'/0']
 if(!e){
  if(crew.some(p=>p.standing?.vesk>=20))return leave(world,st,m,'“We know that wake. Go on.”')
  e=wake(game,m.seed%4===3?'marshdrake':'vesksnapper',0,m)
  for(const p of crew)world.msg(demands[m.seed%3][0]+' Stop to answer. Deep water is clear.','',p.id)
 }
 e.crew=crew.map(p=>p.id)
 if(!e.hp){
  for(const p of near(world,m,56))reward(world,p,{fish:2,gold:6})
  return leave(world,st,m,'The punts back off. Two fish and '+crowns(6)+' apiece.')
 }
 // A high rail keeps teeth off the crew. The keeper gives one run at
 // the rudder. A sailor can turn clear of the line, or brace at impact.
 if(m.ship){
  const p=crew.find(o=>!o.travel&&o.ship.id===m.ship)
  if(!p)return leave(world,st,m)
  const s=p.ship,run=t-m.actAt-3
  if(run<0)return
  const f=Math.min(1,run/m.duration)
  const x=m.fromX+(m.toX-m.fromX)*f,z=m.fromZ+(m.toZ-m.fromZ)*f
  if(!wet(world,{x,z}))return leave(world,st,m)
  Object.assign(e,{x,z,speed:5})
  if(f<1)return
  if(distance(e,s)>5)return leave(world,st,m,'The jaws close on empty water.')
  if(s.brace>7){
   for(const q of near(world,m,56))reward(world,q,{fish:2,gold:6})
   return leave(world,st,m,'The shell glances off. The punts give way.')
  }
  s.speed*=.18
  return leave(world,st,m,'A blow under the stern takes the way off her.')
 }
 // The keeper brings the animal up on the inshore side of the bow.
 if(e.calm){
  const punt=puntAt(m,t,0),side=offset(punt,-2.57,-1.38)
  if(!wet(world,side))return leave(world,st,m)
  Object.assign(e,side,{yaw:punt.yaw})
 }
 if(e.calm&&(age>=21||e.hp<e.maxHp)){
  if(crew.every(p=>!p.travel)){
   const s=crew[0].ship
   e.yaw=Math.atan2(s.x-e.x,e.z-s.z)
   const duration=Math.max(1,Math.ceil(distance(e,s)/5))
   st.live.set(m.id,{...m,state:'fight',actAt:t,ship:s.id,fromX:e.x,fromZ:e.z,toX:s.x,toZ:s.z,duration})
   st.dirty=true
   for(const p of crew)world.msg('A run at the rudder. Turn or brace in '+(duration+3)+' seconds.','slap',p.id)
   return
  }
  e.calm=false;e.target=0;e.next=t+1.5
  for(const p of crew)world.msg('The keeper cuts the leash. Guard or turn out.','slap',p.id)
  st.live.set(m.id,{...m,state:'fight',actAt:t});st.dirty=true
 }
}
export function answer(world,st,m,p,pos){
 const now=world.w.time
 if(p.race||m.state!=='idle'||refuge(world,pos,true)||world.still.has(p.id))return
 const who=near(world,meetingAt(m,now),60),from=pos.isShip?[pack(p),hold(p.ship)]:p
 if(m.kind==='reeds'){
  const e=world.marches.hunt.animals[m.id+'/0']
  if(!e?.calm||e.hp<e.maxHp||!e.crew.includes(p.id))return
  const trade=Math.abs(pos.v)>.6
  if(trade&&!pay(from,{fish:2}))return world.msg('No fish to spare. Stop and answer.','',p.id)
  for(const q of who)earn(q,{vesk:trade?4:2})
  return leave(world,st,m,trade?'“Both heads. Good.”':'“Go softly, then.”')
 }
 if(m.kind==='diving'){
  for(const q of who){
   earn(q,{gral:2});reward(world,q,{fish:2})
   world.msg('“Two for the dry end of the rope.”','haul',q.id)
  }
 }else if(m.kind==='hulk'){
  const k=m.seed%4
  if(k===2&&!pay(from,{food:1}))return world.msg('The pirates want a ration.','',p.id)
  for(const q of who){
   reward(world,q,[{cloth:2,gold:9},{ore:4,gold:5},{tools:2,gold:8},{gold:18}][k])
   if(!k)earn(q,{gral:3})
   world.msg(wreckers[k][2],'haul',q.id)
  }
 }else for(const q of who)world.msg('“We put the small ones back. That includes you.”','',q.id)
 st.live.set(m.id,{...m,state:'acted',actAt:now,ttl:now-m.t0+32});st.dirty=true
}
