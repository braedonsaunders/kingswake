import {alongsidePost,rovers,served,guards,roverById} from '../shared/rovers.js'
import {day} from '../shared/traffic.js'
import {range,nearest,missing,specs} from '../shared/navy.js'
import {pay,reward,hold,pack,prize} from './goods.js'
import {hands,aboard,tell} from './mates.js'

// The keeper sends a basket over on a line. One round feeds the whole crew.
export function callAt(world,p,id){
 const s=p.ship,post=alongsidePost(s),now=world.w.time
 if(!post||post.id!==id||!s.anchor||Math.abs(s.speed)>1||s.passage||s.pilotage||s.aground)return
 if(world.w.fleet.enemies.some(e=>e.hp>0&&!e.quiet&&!e.struck&&range(e,s)<270))return tell(world,s,'Lose your pursuers first.')
 const f=world.w.fleet
 if(served(post,s,f,now))return
 if(id==='float'){
  if(missing(s,'chain')<4)return tell(world,s,'Make room for four chain shot.')
  if(!pay([pack(p),hold(s)],{cloth:1}))return tell(world,s,'Bring a bolt of cloth.')
  s.mag.chain+=4;s.boughtAt=now+90
  world.factionEvent?.(p,'gull','trade')
  return tell(world,s,'Four chain shot. Come back in a minute and a half.','haul')
 }
 if(id!=='tap'){
  const guard=roverById.get(guards[id])
  if(guard&&!world.w.factions?.[guard.faction]?.gone&&!f.hunts?.[guard.id]?.lost[0]){
   ;(p.hunts??={})[guard.id]=true
   return tell(world,s,'Defeat '+guard.name+' first. Course marked.','toll')
  }
  ;(f.posts??={})[id]=now+day*3
  if(id==='gaol'){
   const n=Math.min(8,specs(s).hands-s.crew)
   s.crew+=n;prize(world,s,75)
   world.factionEvent?.(p,'chain','rescue')
   return tell(world,s,'Prisoners freed. '+n+' joined you. 75 crowns.','haul')
  }
  if(id==='keep'){
   for(const k of ['hot','grape','chain'])s.mag[k]+=missing(s,k)
   if(!s.owned.includes('basilisk'))s.owned.push('basilisk')
   return tell(world,s,'Powder room full. Long basilisks unlocked.','haul')
  }
  if(id==='boom'){
   prize(world,s,95)
   return tell(world,s,'The gate is open. 95 crowns from the traders.','haul')
  }
  prize(world,s,45);reward(world,p,{ore:4,tools:3})
  return tell(world,s,'Strongbox raised. 45 crowns, four ore and three tools.','haul')
 }
 if(!pay(p,{gold:3}))return tell(world,s,'Three crowns for the whole crew.')
 s.roundAt=now+day
 for(const o of hands(world,s))if(aboard(o)){
  o.hp=Math.min(100,o.hp+35)
  reward(world,o,{food:2})
 }
 const list=rovers.filter(r=>!world.w.factions?.[r.faction]?.gone&&!world.w.fleet.hunts?.[r.id]?.lost[0]),tip=nearest(s,list.filter(r=>!p.hunts?.[r.id]))||nearest(s,list)
 if(tip)for(const o of hands(world,s))(o.hunts??={})[tip.id]=true
 tell(world,s,'Hot stew and two rations each.'+(tip?' '+tip.name+' marked on the chart.':''),'haul')
}
