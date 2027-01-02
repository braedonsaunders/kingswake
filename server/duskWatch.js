import {lampJob,ridgeLamp} from '../shared/corkLine.js'
import {firstFire,grove} from '../shared/firstFire.js'
import {roadThreat} from '../shared/marches.js'
import {untilEvening} from '../shared/season.js'

// A watch is local to the people sitting together. Never move a ferry,
// age a cargo or run somebody else's battle while the sun goes down.
const watches=new WeakMap()
const near=(p,at,r)=>{
 const q=p.travel
 return q&&p.hp>0&&!p.down&&!p.flight&&!p.soar&&!p.resting&&!q.ride&&!q.row&&!q.deck&&!q.aboard&&!q.swim&&!q.cave&&
  Math.hypot(q.x-at.x,q.z-at.z)<=r
}
const active=(world,p)=>world.active.get(p.id)===p
const send=(world,p,id,phase,extra)=>world.emit({type:'job',op:'evening',only:p.id,id,phase,...extra})
const ridge={
 id:lampJob,key:lampJob,early:40,place:'the ridge lamp',
 page:p=>p.jobs?.open?.[lampJob]?.s===1,
 nearby:p=>near(p,ridgeLamp,32),
 seat:p=>near(p,ridgeLamp,3.8)
}
function camp(fire){
 const here=p=>firstFire(p)?.id===fire.id
 return {
  id:grove,key:fire.id,early:0,place:'the tent',
  page:p=>here(p)&&!firstFire(p).guest,
  nearby:p=>near(p,fire,7)&&here(p)&&!firstFire(p).guest,
  seat:p=>near(p,fire,6)&&Math.abs(p.travel.y-fire.y)<3
 }
}
export function ridgeDusk(world,p){
 const watch=watches.get(world)?.get(lampJob)
 return watch?.ready&&watch.party.has(p)&&ridge.nearby(p)
}
export function fireDusk(world,p,id){
 const watch=watches.get(world)?.get(id)
 return watch?.ready&&watch.party.has(p)
}
export function waitAtDusk(world,p,id,cancel){
 const {w}=world
 const fire=id===grove&&firstFire(p)
 if(id!==lampJob&&!fire?.id)return
 const site=fire?camp(fire):ridge
 let group=watches.get(world),watch=group?.get(site.key)
 if(cancel){
  if(watch&&!watch.ready&&watch.yes.has(p))end(world,watch)
  return
 }
 if(!site.seat(p)||roadThreat(w,p.travel)||!untilEvening(w,site.early))return
 if(fire&&(!site.page(p)||!w.province.builds.some(b=>b.id===fire.id&&b.kind==='camp'&&b.done&&!(b.doused>w.time))))return
 if(!watch){
  if(!site.page(p))return
  if(!group)watches.set(world,group=new Map())
  watch={site,party:new Set(),yes:new Set(),until:w.time+45}
  group.set(site.key,watch)
 }
 // A late arrival can join a watch already in progress without making
 // everyone on the bank sit down for a second time.
 if(watch.ready&&!watch.party.has(p)&&site.page(p)){
  watch.party.add(p)
  send(world,p,id,'ready',{at:w.time})
  return
 }
 if(watch.start!=null||watch.yes.has(p))return
 watch.yes.add(p)
 advance(world,watch)
}
function end(world,watch){
 for(const o of watch.party)if(active(world,o))send(world,o,watch.site.id,'end')
 const group=watches.get(world)
 group.delete(watch.site.key)
 if(!group.size)watches.delete(world)
}
export function tickEvening(world){
 const group=watches.get(world)
 if(group)for(const watch of group.values())advance(world,watch)
}
function advance(world,watch){
 const {site,party,yes}=watch,{time}=world.w,{id}=site
 if(!untilEvening(world.w,site.early))return end(world,watch)
 if(watch.ready){
  for(const o of party)if(!active(world,o)||!(id===grove?site.seat(o):site.nearby(o))){
   if(active(world,o))send(world,o,id,'end')
   party.delete(o)
  }
  if(!party.size)end(world,watch)
  return
 }
 if(time>=watch.until||![...yes].some(site.page))return end(world,watch)
 for(const o of yes)if(!active(world,o)||!site.seat(o)||roadThreat(world.w,o.travel))return end(world,watch)
 if(watch.start!=null){
  if(time>=watch.start+6){
   watch.ready=true
   for(const o of party)send(world,o,id,'ready')
  }
  return
 }
 for(const o of party)if(!site.nearby(o)||!active(world,o)){
  party.delete(o)
  if(active(world,o))send(world,o,id,'end')
 }
 for(const o of world.active.values())if(site.nearby(o)&&!party.has(o)){
  party.add(o)
  if(!yes.has(o)){
   send(world,o,id,'invite')
   world.msg('Come to '+site.place+' to wait for dusk together.','',o.id)
  }
 }
 if(party.size!==yes.size){
  if(watch.count!==yes.size){
   watch.count=yes.size
   for(const o of yes)send(world,o,id,'voted')
  }
  return
 }
 watch.start=time;watch.until=time+10
 let i=0
 for(const o of party)send(world,o,id,'sit',{at:time,seat:i++,count:party.size})
}
