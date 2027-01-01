import {crowns} from '../shared/purse.js'
import {build,park} from './flotilla.js'
import {design} from '../shared/navy.js'
import {muster,officer,companyLimit,learn,roles} from '../shared/officers.js'
import {jobById,ready} from '../shared/jobs.js'
import {shelveJobs,resumeJobs} from './jobs.js'
import {orders,rankOf,reinstatement} from '../shared/orders.js'
import {pay} from './goods.js'
import {tell} from './places.js'

// These cards travel with the saved journal and its revision. A people's
// opinion of the player is a separate account.
export function join(world,p,id,atone=false){
 const order=orders[id]
 if(!order?.quests.length||rankOf(p,id))return false
 const book=p.jobs,card=book.orders?.[id]
 if(atone!==(card?.state==='expelled'))return false
 if(atone&&!pay(p,{gold:reinstatement})){
  world.msg('You need '+crowns(reinstatement)+' to return.','',p.id)
  return false
 }
 const entry=(book.orders??={})[id]??={standing:0}
 entry.state='joined'
 if(entry.held)resumeJobs(world,p,id)
 if(id==='tidecallers'&&!book.track)nextLesson(book)
 book.rev++
 world.msg(order.name+' · '+order.ranks[rankOf(p,id)-1].name,'success',p.id)
 return true
}

// The compass can point to a speaker before the player accepts the work.
export function nextLesson(book){
 const id=orders.tidecallers.quests.find(k=>!book.done[k])
 if(id&&(book.open[id]||ready(jobById(id),book)))book.track=id
}

export function leave(world,p,id,expelled=false){
 if(!orders[id]||!rankOf(p,id))return false
 shelveJobs(world,p,id)
 p.jobs.orders[id].state=expelled?'expelled':'left'
 p.jobs.rev++
 world.msg(expelled?'Expelled from the '+orders[id].name+'. Returning costs '+crowns(reinstatement)+'.':'You left the '+orders[id].name+'. Your work is kept.','',p.id)
 return true
}

// A commissioned boat has its own id and hold, just like Bell Cord.
// Prefer a new design. Never change an existing ship or its crew.
function reliefBoat(world,p){
 const lead=p.own||p.ship
 if(!lead||!p.ships)return
 const hull=['mackinaw','scow','swift','trader'].find(k=>lead.hull!==k&&!p.ships.some(o=>o.hull===k))||'mackinaw'
 const port=world.atlas.ports.find(o=>o.id==='veil')
 const s=build(p,{hull,name:'Second Bell'},port)
 park(world,p,s,port)
 p.ships.push(s)
 if(!lead.owned.includes(hull))lead.owned.push(hull)
 const plans=lead.plans??={}
 plans[hull]??=design(s)
 muster(s).captain=officer('Brass','human','Second Bell')
 if(p.ships.filter(o=>o.escort).length<companyLimit){
  s.escort=p.id
  s.signal='Defend'
 }
 world.msg('Brass has command of '+s.name+'. Call her from Fleet.','anchor',p.id)
}

function volunteer(world,p){
 const healer=p.jobs.done['bell.bowl']?.b?.[1]
 const [name,role]=healer?['Alba Pike','mage']:['Ned Tallow','bosun']
 enlist(world,p,name,role,'Second Bell')
}

export function apprentice(world,p){
 if(p.jobs.done['tide.plait']?.e==='school')enlist(world,p,'Kit Broom','mage','Still Pool')
 else enlist(world,p,'Linn Clay','bosun','Still Pool')
}

function enlist(world,p,name,role,origin){
 const lead=p.own||p.ship
 if(!lead)return
 const ships=[lead,...p.ships||[]]
 const serving=ships.find(s=>roles.some(k=>s.officers?.[k]?.name===name))
 const ship=ships.find(s=>!s.officers?.[role])
 if(serving||!ship){
  // An old friend can be on the muster already. No officer loses a berth.
  const s=serving||lead,k=serving?roles.find(k=>s.officers[k]?.name===name):role
  learn(s,k,50)
  world.msg(name+' drills the watch on '+s.name+'. '+s.officers[k].name+' gains experience.','canvas',p.id)
  return
 }
 muster(ship)[role]=officer(name,'human',origin)
 world.msg(name+' joins '+ship.name+'.','canvas',p.id)
}

export function credit(world,p,id){
 const old=rankOf(p,id)
 if(!old)return
 p.jobs.orders[id].standing++
 const rank=rankOf(p,id)
 if(rank>old){
  if(id==='cutwardens'&&rank===4)reliefBoat(world,p)
  if(id==='cutwardens'&&rank===5)volunteer(world,p)
  if(id==='wakewrights'&&rank===5)enlist(world,p,'The yard shipwright','bosun','Long Slip')
  if(id==='redwake'&&rank===5){
   const lead=p.own||p.ship,ship=[lead,...p.ships||[]].find(s=>s&&!s.officers?.boarding)
   if(ship)muster(ship).boarding=officer('The deaf gunner','human','Redwake')
   else if(lead)learn(lead,'boarding',70)
   world.msg(ship?'The gunner takes the boarding watch on '+ship.name+'.':'The gunner drills your boarding master.','canvas',p.id)
  }
  const r=orders[id].ranks[rank-1]
  if(r.keep&&!p.keeps.includes(r.keep)){p.keeps.push(r.keep);tell(world,p)}
  world.msg(orders[id].name+' · '+r.name+' · '+r.gives,'success',p.id)
 }
}

// Only a charge entered in the watch ledger counts. A warning is free.
export function caughtOnContract(world,p){
 if(!rankOf(p,'cutwardens')||!rankOf(p,'redwake'))return
 if(Object.keys(p.jobs.open).some(id=>jobById(id)?.order==='redwake'))leave(world,p,'cutwardens',true)
}
