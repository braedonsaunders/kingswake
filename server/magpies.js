import {give as credit,prize as splitPrize} from './goods.js'
import {recover} from './callers.js'
import {flightAt,cargo,stolen,sight,away,period} from '../shared/magpies.js'
import {vessel,offset,range,specs,bearing,wrap,clamp} from '../shared/navy.js'
import {townAt} from '../shared/lakeside.js'
import {tell} from './places.js'

export const wing={distance:86,shot:'round'}
const names=['Left Wing','Right Wing']
const isPie=e=>e.pie!==undefined
const lane=(world,e,t=world.w.time)=>flightAt(world.atlas,Math.min(t,e.pie*period+away-1))
// Three ships on the lane, for as long as there is anybody to see them.
export function tickMagpies(world,players){
 const f=world.w.fleet,now=world.w.time
 if(now<(world.pieAt||0)&&world.pieAt-now<2)return
 world.pieAt=now+.5
 bringHome(world)
 const q=flightAt(world.atlas,now)
 // Last flight's ships go home when no one is looking.
 f.enemies=f.enemies.filter(e=>!isPie(e)||e.struck||e.pie===q.k&&q.on||players.some(p=>range(p,e)<560))
 // Even a ship which was spared can have been seen by the lookout.
 for(const e of f.enemies)if(isPie(e)&&e.roused&&!players.some(s=>range(s,e)<=760))e.roused=false
 if(!q.on||f.pies===q.k||f.enemies.some(isPie))return
 const near=players.filter(s=>s.active&&!s.passage&&range(s,q)<sight&&!(world.active.get(s.id)?.first?.s<2))
 if(near.length)launch(world,q,Math.max(...near.map(s=>s.victories)))
}
function launch(world,q,skill){
 const f=world.w.fleet,many=skill<3?1:2,small=skill<3?'swift':skill<7?'heron':'brig'
 const put=(hull,x,z,name,k)=>{
  const at=offset(q,x,z);if(world.atlas.height(at.x,at.z)>-1.6)Object.assign(at,{x:q.x,z:q.z})
  const e=vessel(-++f.seq,at,hull)
  Object.assign(e.fit,{paint:'pie',crest:'pie',rig:'square',battery:'saker',deck:'falcon'})
  Object.assign(e,{name,pie:q.k,x:at.x,z:at.z,yaw:q.yaw,anchor:false,sail:1,canvas:.34,speed:5,order:'gun'})
  e.hp=Math.round(e.hp*k);e.ready.left=e.ready.right=e.ready.deck=world.w.time+5
  f.enemies.push(e);return e
 }
 Object.assign(put(skill>8?'crown':'trader',0,0,'The Magpie',skill<3?.7:.95),{fat:true})
 for(let i=0;i<many;i++)put(small,i?46:-46,-34,many>1?names[i]:'Bright Eye',.85).side=i?1:-1
}
// They let a fast passage go by. Nobody is worth stopping for until they come close, or start it.
export function minded(world,e,s){
 // A lookout out of range cannot be woken again by the next lookout
 // dropping out of the same chase.
 if(!s||range(s,e)>760)return e.roused=false
 if(e.roused)return true
 const flight=world.w.fleet.enemies.filter(o=>o.pie===e.pie&&o.hp>0&&!o.struck)
 if(flight.some(o=>o.roused))return e.roused=true
 if(!s.passage&&range(s,e)<330||flight.some(o=>o.hitAt>world.w.time-4)){
  for(const o of flight)if(range(s,o)<=760)o.roused=true
  world.msg('The Magpies have seen you','toll',s.id)
 }
 return !!e.roused
}
// Each keeps her own place in the flight. Returns what the helm should do.
export function keepStation(world,e){
 const q=lane(world,e),at=offset(q,e.fat?0:46*e.side,e.fat?-40:-74),d=range(e,at)
 const behind=(at.x-e.x)*Math.sin(q.yaw)-(at.z-e.z)*Math.cos(q.yaw)
 e.sail=behind>95?3:behind>52?2:behind>-10?1:0;e.oars=0;e.tactic=e.fat?'Riding low':'Keeping watch';e.aimAt=0
 return clamp(wrap((d>30?bearing(e,at):q.yaw)-e.yaw)*1.7,-1,1)
}
// She does not fight if she can help it. She runs down the lane and shoots at what follows.
export const run=(world,e)=>wrap(lane(world,e,world.w.time+18).yaw-e.yaw)
// What was in the hold: aboard, if she was taken whole, and all over the water if not.
export function spill(world,e,killer,prize){
 const f=world.w.fleet,crew=[...world.active.values()].filter(p=>!p.travel&&p.ship?.active&&(p.ship.id===killer?.id||range(p.ship,e)<900))
 f.pies=e.pie
 if(!prize){
  for(let i=0;i<5;i++){const a=i*1.257+e.yaw,r=17+i%2*13;f.wrecks.push({x:e.x+Math.cos(a)*r,z:e.z+Math.sin(a)*r,id:e.id*10-i,until:world.w.time+240,pay:13})}
  for(const p of crew)world.emit({type:'magpie',op:'sank',only:p.id})
  return
 }
 if(killer?.id>0)splitPrize(world,killer,60)
 const back=recover(world);if(back)for(const p of crew)world.msg('And under it all, what they took from your own store: '+back,'success',p.id)
 const lead=crew.find(p=>p.ship.id===killer?.id)||crew[0]
 const item=lead&&(cargo(lead)||null)
 for(const p of crew){
  const q=p===lead?item:item&&!p.hauled.includes(item.id)?item:cargo(p)
  if(!p.ship.owned.includes('pie'))p.ship.owned.push('pie')
  if(q)p.hauled.push(q.id)
  tell(world,p);world.emit({type:'magpie',op:'took',only:p.id,id:q?.id,n:p.hauled.length,gold:60})
 }
}
// And then somebody walks into town with it under one arm.
function bringHome(world){
 for(const p of world.active.values()){
  if(!p.travel||p.flight||p.travel.swim||p.hauled?.length===p.returned?.length)continue
  const id=townAt(world.atlas,p.travel.x,p.travel.z)?.port.id,q=id&&stolen.find(q=>q.port===id&&p.hauled.includes(q.id)&&!p.returned.includes(q.id))
  if(!q)continue
  p.returned.push(q.id)
  const n=p.returned.length,all=n===stolen.length,gold=25+(all?200:0)
  credit(p,{gold});if(all)p.honor='Friend of Every Doorstep'
  tell(world,p);world.emit({type:'magpie',op:'back',only:p.id,id:q.id,n,gold,rank:all?p.honor:undefined})
 }
}
