import {lampJob,ridgeLamp} from '../shared/corkLine.js'
import {roadThreat} from '../shared/marches.js'
import {untilEvening} from '../shared/season.js'

// A watch is local to the people sitting together. Never move a ferry,
// age a cargo or run somebody else's battle while the sun goes down.
const watches=new WeakMap()
const near=(p,at,r)=>{
 const q=p.travel
 return q&&p.hp>0&&!p.down&&!p.flight&&!p.soar&&!q.ride&&!q.row&&!q.deck&&!q.aboard&&!q.swim&&!q.cave&&
  Math.hypot(q.x-at.x,q.z-at.z)<=r
}
const send=(world,p,phase,extra)=>world.emit({type:'job',op:'evening',only:p.id,phase,...extra})
const page=p=>p.jobs?.open?.[lampJob]?.s===1
const onRidge=p=>near(p,ridgeLamp,32)
const atLamp=p=>near(p,ridgeLamp,3.8)

export function ridgeDusk(world,p){
 const watch=watches.get(world)
 return watch?.ready&&watch.party.has(p)&&onRidge(p)
}
export function waitAtLamp(world,p,cancel){
 const {w}=world
 let watch=watches.get(world)
 if(cancel){
  if(watch&&!watch.ready&&watch.yes.has(p))end(world,watch)
  return
 }
 if(!atLamp(p)||roadThreat(w,p.travel)||!untilEvening(w,40))return
 if(!watch){
  if(!page(p))return
  watch={party:new Set(),yes:new Set(),until:w.time+45}
  watches.set(world,watch)
 }
 if(watch.start!=null||watch.yes.has(p))return
 watch.yes.add(p)
 tickEvening(world)
}
function end(world,watch){
 for(const o of watch.party)if(world.active.get(o.id)===o)send(world,o,'end')
 watches.delete(world)
}

export function tickEvening(world){
 const watch=watches.get(world)
 if(!watch)return
 const {party,yes}=watch,{time}=world.w
 if(watch.ready){
  for(const o of party)if(world.active.get(o.id)!==o||!onRidge(o)){
   if(world.active.get(o.id)===o)send(world,o,'end')
   party.delete(o)
  }
  if(!party.size||!untilEvening(world.w,40))end(world,watch)
  return
 }
 if(time>=watch.until||!untilEvening(world.w,40)||![...yes].some(page))return end(world,watch)
 for(const o of yes)if(world.active.get(o.id)!==o||!atLamp(o)||roadThreat(world.w,o.travel))return end(world,watch)
 if(watch.start!=null){
  if(time>=watch.start+6){
   watch.ready=true
   for(const o of party)send(world,o,'ready')
  }
  return
 }
 for(const o of party)if(!onRidge(o)||world.active.get(o.id)!==o){
  party.delete(o)
  if(world.active.get(o.id)===o)send(world,o,'end')
 }
 for(const o of world.active.values())if(onRidge(o)&&!party.has(o)){
  party.add(o)
  if(!yes.has(o)){
   send(world,o,'invite')
   world.msg('Come to the ridge lamp to wait for dusk together.','',o.id)
  }
 }
 if(party.size!==yes.size){
  if(watch.count!==yes.size){
   watch.count=yes.size
   for(const o of yes)send(world,o,'voted')
  }
  return
 }
 watch.start=time
 let i=0
 for(const o of party)send(world,o,'sit',{at:time,seat:i++,count:party.size})
}
