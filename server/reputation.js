import {crowns} from '../shared/purse.js'
import {caughtOnContract} from './orders.js'
import {earn} from '../shared/regard.js'
import {isPeople,founders,peoples} from '../shared/peoples.js'
import {shores} from '../shared/harbors.js'
import {DAY} from '../shared/holds.js'
import {lawAt} from '../shared/lawPlaces.js'
import {charges} from '../shared/justice.js'

// A watch can serve another town's warrant. The fine, who is owed it,
// and the grudge of the injured people are separate.
export function recordOffence(world,p,port,crime,n,level=2,victim){
 const now=world.w.time,j=p.justice??={level:0,fine:0}
 const ledger=j.towns??={},t=ledger[port]??={fine:0}
 if(t.last===now&&t.charge===crime)return
 // Save a pre-existing warning fine when escalating to violence.
 if(j.fine&&j.port&&!ledger[j.port]?.fine)(ledger[j.port]??={}).fine=j.fine
 t.fine=Math.min(180,t.fine+n);t.last=now;t.charge=crime;t.level=t.until>now?Math.max(t.level||0,level):level
 t.until=now+DAY*(t.level>=3?3:1);t.cool=480;clock.set(p,now)
 const people=isPeople(victim)?victim:founders(shores[port]||{})
 caughtOnContract(world,p)
 earn(p,{[people]:-Math.max(2,Math.ceil(n*.65))})
 return t
}
// Until now a spade swung beside a friend was an assault, and an admirer buried
// in the woods a murder. Everybody on an older lake starts again with a clean
// record, once.
export function pardon(world){
 if(world.w.pardoned)return
 world.w.pardoned=1
 for(const p of Object.values(world.people))if(p.justice&&!p.justice.duration)p.justice={level:0,fine:0}
}
export function reportCrime(world,p,at,crime,n,level=2){
 if(!p||world.alone)return
 const now=world.w.time,here=lawAt(world.atlas,at.x,at.z),port=here?.port||world.atlas.nearest(at.x,at.z)
 const home=shores[at.from]||shores[at.home]||shores[at.port]||port
 const people=typeof at.people==='string'&&isPeople(at.people)?at.people:founders(home)
 const t=recordOffence(world,p,port.id,crime,n,level,people)
 if(!t)return
 const j=p.justice
 Object.assign(j,{port:port.id,fine:t.fine,charge:crime,level:Math.max(level,t.level),record:(j.record||0)+1,
  warning:false,offenseAt:now,heat:0,grace:now+2.4,seen:now,shock:now+7})
 if(crime==='killing')j.kills=(j.kills||0)+1
 escalate(world,p)
 // Out of reach of any watch, somebody rides to town for one.
 if(!here&&level>1&&p.travel&&!p.travel.deck&&!j.patrol){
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
 const n=fallen>=4||kills>=6?5:fallen>=2||kills>=3?4:fallen?3:0
 if(n<=j.level)return
 j.level=n
 const t=j.towns?.[j.port]
 if(t){t.level=n;t.until=Math.max(t.until,world.w.time+DAY*3)}
}
export function paidOff(j){
 const t=j.towns?.[j.port]
 if(t)t.fine=0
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
  if(!j.towns&&j.port)j.towns={[j.port]:{fine:j.fine,level:j.level,charge:j.charge,cool:480,until:now+DAY}}
  if(!j.towns)continue
  let due=null
  for(const [port,t] of Object.entries(j.towns)){
   if(t.fine&&!j.pursuit){
    t.cool=(t.cool??480)-elapsed
    while(t.fine&&t.cool<.00001){
     t.cool+=480;t.level=Math.max(0,(t.level||1)-1);t.fine=t.level?Math.ceil(t.fine/2):0
    }
    if(!t.fine)t.until=now
   }
   if(t.fine&&(!due||port===p.district||due!==p.district&&t.last>j.towns[due].last))due=port
  }
  if(j.level&&!j.towns[j.port])continue
  if(due){
   const t=j.towns[due]
   if(j.port!==due||j.level!==t.level||j.fine!==t.fine)Object.assign(j,{port:due,level:t.level,fine:t.fine,charge:t.charge,grace:now+3,seen:now})
  }else if(j.level&&j.towns[j.port]?.until<=now){
   Object.assign(j,{level:0,fine:0,charge:null,warning:false,pursuit:false,arrest:0})
   world.msg('Your warrant has expired.','',p.id)
  }
 }
}
