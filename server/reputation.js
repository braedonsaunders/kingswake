import {crowns} from '../shared/purse.js'
import {caughtOnContract} from './orders.js'
import {earn} from '../shared/regard.js'
import {isPeople,founders,peoples} from '../shared/peoples.js'
import {shores} from '../shared/harbors.js'
import {DAY} from '../shared/holds.js'
import {siteById} from '../shared/sites.js'
import {lawAt} from '../shared/lawPlaces.js'
import {charges,territory,pastChain} from '../shared/justice.js'

// The street watch, patrol and customs all write on the same page. A village
// keeps its own seal, but the nearest public landing serves its warrants.
function openPage(j,port,now){
 const t=j.towns[port]
 if(j.port!==port||j.level&&!t?.level){
  for(const key of ['grab','patrol','battery','told','warning','arrest','yieldAt','eyes','edge','pursuit','searching','shock','line','seaSeen'])delete j[key]
  Object.assign(j,{heat:0,grace:now+4,port,seen:now})
 }
 Object.assign(j,{level:t?.level||0,fine:t?.fine||0,charge:t?.charge||null,
  offenseAt:t?.last,kills:t?.kills||0,fallen:t?.fallen||0})
}
export function recordOffence(world,p,port,crime,n,level=2,victim){
 const now=world.w.time,j=p.justice??={level:0,fine:0}
 const ledger=j.towns??={}
 if(j.fine&&j.port&&!ledger[j.port]?.fine)(ledger[j.port]??={}).fine=j.fine
 // A fresh report at six goes on the original warrant, even across the lake.
 if(j.level===6&&ledger[j.port]?.fine)port=j.port
 const t=ledger[port]??={fine:0}
 if(t.last===now&&t.charge===crime)return
 if(!t.fine)Object.assign(t,{level:0,kills:0,fallen:0})
 const old=t.level||0
 // A volley, a scuffle and a sinking in one encounter are not three fleets.
 if(level>=2&&crime!=='resist'&&!(t.incident>now-30)){
  if(old>=2)level=Math.max(level,old+1)
  t.incident=now
 }
 t.region=shores[port]?port:territory(siteById.get(port)||p.travel||p.ship).id
 t.fine=Math.max(t.fine,Math.min(180,t.fine+n))
 t.level=Math.min(6,Math.max(old,level));t.last=now;t.charge=crime
 t.until=now+DAY*(t.level>=3?3:1);t.cool=480;clock.set(p,now)
 openPage(j,port,now)
 const people=isPeople(victim)?victim:founders(shores[port]||{})
 caughtOnContract(world,p)
 earn(p,{[people]:-Math.max(2,Math.ceil(n*.65))})
 if(old<6&&t.level===6)world.msg('Six copies sent · Every watch has your name.','toll',p.id)
 return t
}

// The earlier amnesty discarded old debts. Keep every outstanding crown,
// but never turn an earlier version's charge into a hunt.
export function pardon(world){
 if(world.w.pardoned===2)return
 world.w.pardoned=2
 for(const p of Object.values(world.people)){
  const j=p.justice
  if(!j)continue
  const towns=j.towns??={}
  if(j.fine&&!j.port)j.port=territory(p.travel||p.ship).id
  if(j.fine&&j.port&&!towns[j.port]?.fine)towns[j.port]={fine:j.fine,charge:j.charge}
  for(const [port,t] of Object.entries(towns)){
   t.level=t.kills=t.fallen=0
   if(t.fine){
    t.region=shores[port]?port:territory(siteById.get(port)||p.travel||p.ship).id
    j.oldFine=true
   }
  }
  if(!j.duration)p.justice={towns,level:0,fine:towns[j.port]?.fine||0,port:j.port,record:j.record,oldFine:j.oldFine}
 }
}
export function reportCrime(world,p,at,crime,n,level=2){
 if(!p||world.alone||world.active.get(p.id)!==p)return
 const now=world.w.time,here=lawAt(world.atlas,at.x,at.z),port=here?.port||territory(at)
 const home=shores[at.from]||shores[at.home]||shores[at.port]||port
 const people=typeof at.people==='string'&&isPeople(at.people)?at.people:founders(home)
 const t=recordOffence(world,p,port.id,crime,n,level,people)
 if(!t)return
 const j=p.justice
 Object.assign(j,{record:(j.record||0)+1,
  warning:false,offenseAt:now,heat:0,grace:now+2.4,seen:now,shock:now+7})
 if(crime==='killing')j.kills=(j.kills||0)+1
 escalate(world,p)
 // Out of reach of any watch, somebody rides to town for one.
 if(!here&&pastChain(p)&&level>1&&p.travel&&!p.travel.deck&&!j.patrol){
  j.patrol={due:now+45+Math.random()*40,x:at.x,z:at.z}
  world.msg('Word has gone to '+port.name+' for the watch. A patrol in about a minute.','toll',p.id)
 }
 if(!(j.notice>now)||level>=3){
  j.notice=now+3
  world.msg(charges[crime]+' · '+port.name+' · '+crowns(t.fine)+' · '+peoples[people].many+' '+p.standing[people],'toll',p.id)
 }
}
// Dead watchmen and dead townsfolk bring out the garrison.
export function escalate(world,p){
 const j=p.justice
 if(!j?.level)return
 const kills=j.kills||0,fallen=j.fallen||0
 const t=j.towns?.[j.port]
 if(t)Object.assign(t,{kills,fallen})
 const n=fallen>=6||kills>=9?6:fallen>=4||kills>=6?5:fallen>=2||kills>=3?4:fallen?3:0
 if(n<=j.level)return
 j.level=n
 if(t){t.level=n;t.until=Math.max(t.until,world.w.time+DAY*3)}
}
export function paidOff(j){
 const t=j.towns?.[j.port]
 if(t){
  t.fine=t.level=t.kills=t.fallen=0
  for(const key of ['incident','word','witness','alias','copy','cool','nextSail'])delete t[key]
 }
 return j.towns?{towns:j.towns}:{}
}
// Count time in play. A server running with no crew, or a disconnected
// player, must not run the pursuit timer. First sample after joining is zero.
const clock=new WeakMap()
export const pauseWarrant=p=>clock.delete(p)
export function tickReputation(world){
 const now=world.w.time
 for(const p of world.active.values()){
  const j=p.justice
  if(!j?.level&&!j?.towns)continue
  const elapsed=Math.max(0,now-(clock.get(p)??now))
  clock.set(p,now)
  if(j.duration)continue
  if(!j.towns&&j.fine&&j.port)j.towns={[j.port]:{fine:j.fine,level:j.level,charge:j.charge,cool:480,until:now+DAY}}
  if(!j.towns)continue
  const at=p.travel||p.ship
  if(!at)continue
  const here=territory(at).id
  let due=null
  for(const [port,t] of Object.entries(j.towns)){
   if(!t.fine)continue
   if(t.level&&t.level<6&&!(port===j.port&&(j.pursuit||j.seaSeen>now-5))){
    t.cool=(t.cool??480)-elapsed
    while(t.fine&&t.cool<.00001){
     t.cool+=480;t.level--;t.fine=t.level?Math.ceil(t.fine/2):0
     if(!t.fine){t.until=now;paidOff({towns:j.towns,port})}
    }
   }
   if(!t.fine||t.level!==6&&(t.region||port)!==here)continue
   if(!due||t.level>j.towns[due].level||t.level===j.towns[due].level&&t.last>j.towns[due].last)due=port
  }
  if(j.level&&!j.towns[j.port])continue
  if(due){
   const t=j.towns[due]
   if(j.port!==due||j.level!==t.level||j.fine!==t.fine)openPage(j,due,now)
  }else if(j.fine||j.level){
   const expired=!j.towns[j.port]?.fine
   openPage(j,null,now)
   if(expired)world.msg('Your warrant has expired.','',p.id)
  }
 }
}
