import {captainWeapon} from './heavy.js'
import {camps} from './marches.js'
import {leader,takings,strongholdRumours} from './outlaws.js'
import {campStrength} from './campLife.js'
import {coves,captainAt} from './anchorages.js'
import {captains,courseOf,nextCaptain,challengeFrom} from './patrols.js'
import {wareKeys,costs,pays,wares,lot} from './market.js'
import {shores,ids} from './realm.js'
import {callsAt} from './steamers.js'
import {billsFor} from './wildNotices.js'
import {mailFor} from './wildLetters.js'

export const boardAt=p=>({x:p.x+(p.opening+p.w)/4,z:p.z+2.17})
export function notices(w,id,eye,p){
 const {province:v,fleet:f,time}=w
 const miles=p=>Math.hypot(p.x-eye.x,p.z-eye.z)
 const nearest=(rows,n=1)=>rows.sort((a,b)=>miles(a)-miles(b)).slice(0,n)
 const fortJobs=nearest(camps.flatMap(c=>{
  const s=v.encounters?.[c.id],r=s?.round||0
  if(c.size!==2||s?.looted||s?.retired||s?.cleared)return []
  return [{x:c.x,z:c.z,id:c.id,name:c.name,who:leader(c,r)+' · '+(strongholdRumours[c.kind]||c.story),weapon:captainWeapon(c),reward:takings(c,r).marks,kind:campStrength(c)}]
 }),1)
 const jobs=[...fortJobs,...nearest(camps.flatMap(c=>{
  const s=v.encounters?.[c.id],r=s?.round||0
  if(c.size===2||s?.looted||s?.retired||s?.cleared||!c.radius)return []
  return [{x:c.x,z:c.z,id:c.id,name:c.name,who:leader(c,r),weapon:captainWeapon(c),reward:takings(c,r).marks,kind:campStrength(c)}]
 }),2)]
 const rival=nextCaptain(w,p)
 jobs.push(...nearest(coves.flatMap(c=>{
  const s=f.havens?.[c.id]
  return s?.lost?.[0]?[]:[{x:c.x,z:c.z,id:c.id,name:c.name,who:captainAt(c,s?.round||0),reward:c.bounty,kind:campStrength(c,s)}]
 })),...nearest((rival?[rival]:captains).flatMap(h=>{
  if(f.hunts?.[h.id]?.lost?.[0]||w.factions?.[h.faction]?.gone)return []
  const {x,z}=courseOf(f,h,time)
  return [{x,z,name:h.name,who:rival?challengeFrom(h):h.story,reward:h.bounty,kind:'Patrol',track:'hunt',id:h.id}]
 })))
 let best=0,trade=''
 for(const k of wareKeys){
  const price=costs(w,id,k,lot);if(!price)continue
  for(const to of ids){
   const value=pays(w,to,k,lot)
   if(to!==id&&value-price>best){
    best=value-price;trade=wares[k].name+' · Buy '+lot+' here for '+price+' crowns. '+shores[to].name+' pays '+value+' today.'
   }
  }
 }
 const call=callsAt(id,time,v.steam||{},1)[0]
 const steamer=call?call.ship.name+' for '+shores[call.to].name+(call.at<=time?' · At the pier now':call.at-time<60?' · Due in less than a minute':' · Due in '+Math.ceil((call.at-time)/60)+' minutes'):'No calls scheduled'
 const bills=billsFor(id),mail=mailFor(id,p,w)
 return {jobs,trade,steamer,bills,mail}
}
