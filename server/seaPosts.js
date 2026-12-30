import {alongsidePost,rovers} from '../shared/rovers.js'
import {day} from '../shared/traffic.js'
import {range,nearest} from '../shared/navy.js'
import {pay,reward} from './goods.js'
import {hands,aboard,tell} from './mates.js'

// The keeper sends a basket over on a line. One round feeds the whole crew.
export function callAt(world,p,id){
 const s=p.ship,post=alongsidePost(s),now=world.w.time
 if(!post||post.id!==id||!s.anchor||Math.abs(s.speed)>1||s.passage||s.pilotage||s.aground)return
 if(world.w.fleet.enemies.some(e=>e.hp>0&&!e.quiet&&!e.struck&&range(e,s)<270))return tell(world,s,'Lose your pursuers first.')
 if(s.roundAt>now)return tell(world,s,'The cook is still washing up.')
 if(!pay(p,{gold:3}))return tell(world,s,'Three crowns for the whole crew.')
 s.roundAt=now+day
 for(const o of hands(world,s))if(aboard(o)){
  o.hp=Math.min(100,o.hp+35)
  reward(world,o,{food:2})
 }
 const list=rovers.filter(r=>!world.w.fleet.hunts?.[r.id]?.lost[0]),tip=nearest(s,list.filter(r=>!p.hunts?.[r.id]))||nearest(s,list)
 if(tip)for(const o of hands(world,s))(o.hunts??={})[tip.id]=true
 tell(world,s,'Hot stew and two rations each.'+(tip?' '+tip.name+' marked on the chart.':''),'haul')
}
