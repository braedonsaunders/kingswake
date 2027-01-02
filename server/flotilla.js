import {hearHand,supper} from './shipHands.js'
import {shipmate} from '../shared/anchorages.js'
import {seaPrizes} from '../shared/seaPrizes.js'
import {answerParole,parole} from '../shared/officerTalk.js'
import {fitLegends} from '../shared/legendParts.js'
import {crowns} from '../shared/purse.js'
import {recoverBoat} from './skiffs.js'
import {huntById} from '../shared/patrols.js'
import {isPeople,founders} from '../shared/peoples.js'
import {roles,signals,muster,officer,wage,recruit,companyLimit,berths as berthsOf} from '../shared/officers.js'
import {fleetPayFrom} from './banking.js'
import {pay} from './goods.js'
import {district} from '../shared/streets.js'
import {onStocks,atPost,stocks} from '../shared/longSlip.js'
import {rankOf} from '../shared/orders.js'
import {balance} from '../shared/slipPatterns.js'
import {buildLock,hullRunes} from '../shared/shipTrades.js'
import {vessel,design,hulls,supply,range,specs,nearest,offset,tiedToPort} from '../shared/navy.js'
import {mooring,harbours,harbour} from '../shared/harbours.js'
import {canBoard,gangway} from '../shared/gangway.js'
import {boatless,noShip} from '../shared/start.js'
import {emptyGoods} from './goods.js'
import {passage,floatable,fitsPier,controlsPier,rendezvous,delivery,pilotLeg,recallBlock,soundings} from '../shared/flotilla.js'

const portOf=(world,id)=>harbour(world.w.province,id)||world.atlas.ports.find(o=>o.id===id)
export function* shipsOf(world){
 for(const p of world.people?Object.values(world.people):world.active.values()){
  const s=p.own||p.ship
  if(s)yield [p,s]
  for(const q of p.ships||[])yield [p,q]
 }
}
const serial=p=>10000000+1000*p.id+(p.nextHull=(p.nextHull||0)+1)
const settled=(s,at,port)=>Object.assign(s,{x:at.x,z:at.z,yaw:at.yaw,port,active:false,anchor:true,canvas:0,sail:0,speed:0,turn:0,sway:0,heel:0,route:[],pilot:false,passage:false})
const dock=(world,s,port)=>{
 settled(s,mooring(port,s,world.atlas),port.id)
 delete s.waiting;delete s.rented
}
// Keep the same side on reconnect, including when the two captains
// come back in the opposite order. Unsold, offline boats need no berth.
export function westSlip(world,s,port){
 if(port.id!=='west'||!world.atlas.source)return
 const used=new Map()
 for(const [p,o] of shipsOf(world)){
  if(s===o||o.waiting||boatless(p)&&!world.active.has(p.id))continue
  const side=!!o.second
  if(o.eta){if(o.destination===port.id)used.set(side,null);continue}
  if(o.pilotage?.port===port.id){used.set(side,null);continue}
  if(o.active||o.port!==port.id)continue
  // Two skiffs and two newly bought sloops can fill both slips. Only a
  // spare of our own crew, alone in its slip, can give way to an arrival.
  const spare=!used.has(side)&&p.ship===s&&p.ships?.includes(o)&&!o.pilotage&&!o.winterCamp&&!o.limp&&o.hp>0
  used.set(side,spare?o:null)
 }
 if(s.active&&used.size===2){
  for(const side of [!!s.second,!s.second]){
   const spare=used.get(side)
   if(spare&&outside(world,spare,port)){used.delete(side);break}
  }
 }
 if(used.has(!!s.second)&&!used.has(!s.second)){
  if(s.second)delete s.second
  else s.second=true
 }
}
export function vacant(world,s,port){
 for(const [p,o] of shipsOf(world)){
  if(o===s||o===p.ship&&boatless(p)&&!world.active.has(p.id)||port.id==='west'&&!!o.second!==!!s.second)continue
  if(o.destination===port.id||o.pilotage?.kind==='in'&&o.pilotage.port===port.id||!o.active&&!o.waiting&&!o.eta&&o.port===port.id)return false
 }
 return true
}
// The hulls that are not going anywhere, for whoever has to get past them.
// Asked for by every ship under way in the same tick, so it is kept for that long.
const lying=new WeakMap()
export function moored(world,except,anchored=false){
 let list=lying.get(world)
 if(list?.at!==world.w.time){
  list={at:world.w.time,all:[]};lying.set(world,list)
  for(const [p,s] of shipsOf(world)){
   if(world.w.province?.damageAtSea?.['m'+s.id]?.sunk!=null||s.eta||s.pilotage||s.active&&!s.anchor||s.hp<=0||s===(p.own||p.ship)&&boatless(p)&&!world.active.has(p.id))continue
   list.all.push({s,x:s.x,z:s.z,yaw:s.yaw,h:specs(s),active:s.active})
  }
 }
 return list.all.filter(o=>o.s!==except&&(anchored||!o.active)).map(o=>({...o.h,id:o.s.id,x:o.x,z:o.z,yaw:o.yaw}))
}
// Two hulls never share a slip. Whoever comes second gets the next free one.
export function slipFor(world,s,port){
 if(!port?.own||vacant(world,s,port))return port
 const at=mooring(port,s,world.atlas)
 return nearest(at,harbours(world.w.province).filter(o=>o.hold===port.hold&&vacant(world,s,o)&&fitsPier(world.atlas,o,s)))||null
}
// A save in which two of them do. The one nobody is standing on moves over.
export function untangle(world,p){
 const s=p.ship,here=portOf(world,s.port),v=world.w.province
 const lies=o=>o&&!o.active&&!o.waiting&&!o.eta&&!o.pilotage
 if(!s.active&&here?.own&&lies(s)&&!vacant(world,s,here)&&!p.travel?.aboard&&!p.travel?.gang){
  const free=slipFor(world,s,here);if(free)dock(world,s,free)
 }
 for(const o of p.ships||[]){
  // Old outside moorings were measured from the chart dot. That
  // could leave a spare Tern right across the mouth of the pier.
  if(o.rented&&o.waiting&&!o.active&&!o.eta&&!o.pilotage){
   const at=portOf(world,o.port)
   if(at&&!at.own&&inFairway(world,at,o,o))outside(world,o,at)
  }
  const port=lies(o)&&harbour(v,o.port)
  if(port&&!vacant(world,o,port))park(world,p,o,port)
 }
}
function homes(world,p,s){
 return harbours(world.w.province).filter(o=>controlsPier(world.w.province,p,o.own)&&vacant(world,s,o)&&fitsPier(world.atlas,o,s))
}
// One actual ship per pier. The rent for an outside mooring is included
// in the price of the hull. Unattended ships never run up a bill.
export function park(world,p,s,base){
 const near=nearest(base,homes(world,p,s))
 if(near){dock(world,s,near);return}
 const port=nearest(base,world.atlas.ports)
 if(!outside(world,s,port))dock(world,s,port)
}
function inFairway(world,port,s,q){
 if(port.own||!world.atlas.source||range(port,q)>260)return false
 const D=district(world.atlas,port),{x,z}=D.local(q.x,q.z),end=specs(s).L*.5
 return Math.abs(x)<28+end&&z<D.tip+72+end&&z>0
}
export function outside(world,s,port){
 const clear=soundings(world.atlas,s,{land:world.w.province})
 const others=Array.from(shipsOf(world),e=>e[1]).filter(o=>o!==s&&range(o,port)<2400)
 const q=rendezvous(world.atlas,s,port,o=>range(o,port)>44&&!inFairway(world,port,s,o)&&clear(o)&&others.every(a=>range(o,a)>(specs(a).L+specs(s).L)/2+5))
 if(!q)return false
 settled(s,q,port.id);s.rented=s.waiting=true
 lying.delete(world)
 return true
}
export function build(p,d,port){
 const id=serial(p),s=vessel(id,port,d.hull)
 Object.assign(s,{uid:id,fit:{...s.fit,...d.fit},name:d.name,goods:emptyGoods()})
 s.crew=specs(s).hands
 delete s.mag;supply(s);return s
}
// Called on loading the lake, before anyone has to sign in. The selected
// hull keeps its original hold. Former design presets get empty holds once.
export function register(world,p,legacy){
 const s=p.own||p.ship
 fitLegends(p)
 if(!s||p.ships)return
 p.ships=[];s.uid=serial(p)
 const port=portOf(world,s.port)||world.atlas.ports[0]
 for(const original of new Set(['swift',...(s.owned||[])])){
  const hull=legacy?legacy.key(original):original
  if(original===(legacy?.was||s.hull)||!Object.hasOwn(hulls,hull)||hulls[hull].enemy)continue
  const d=s.plans?.[original],name=d?.name&&d.name!==s.name?d.name:hull==='swift'?'Daybreak':hulls[hull].name
  const other=build(p,{hull,fit:d?.fit,name},port)
  if(legacy)legacy.keep(other,original)
  park(world,p,other,port);p.ships.push(other)
 }
}
export function berths(world){
 const list=[]
 for(const [p,s] of shipsOf(world)){
  if(s===p.ship&&(world.active.has(p.id)||boatless(p)||world.returning?.has(p.id)&&busy(world,p)))continue
  const {id,uid,x,z,yaw,port,fit,hull,hp,rig,crew,fire,speed,sail,canvas,heel,rudder,oars,trim,sway,turn,waiting,eta,name,mascot,rented,destination,active,second,harbourPlan,furniture,lowerFurniture,deckFurniture,quarterFurniture}=s
  list.push({stalls:s.stalls,iceLoad:s.iceLoad,winterCamp:s.winterCamp,id,uid,x,z,yaw,port,fit,hull,hp,rig,crew,fire,speed,sail,canvas,heel,rudder,oars,trim,sway,turn,waiting,eta,name,mascot,rented,destination,active,second,harbourPlan,furniture,lowerFurniture,deckFurniture,quarterFurniture,owner:p.id,warp:s.warp,anchor:s.anchor,ready:s.ready,hitAt:s.hitAt,board:s.board,mastAt:s.mastAt,officers:s.officers,signal:s.signal,escort:s.escort,tactic:s.tactic,limp:s.limp,flagAt:s.flagAt,takenFrom:s.takenFrom})
 }
 return list
}
const busy=(world,p)=>[...world.active.values()].some(o=>o!==p&&o.ship===p.ship)
const damage=(world,s)=>world.w.province?.damageAtSea?.['m'+s.id]
// Before the auction, the unbought sloop is a complete ship in the save.
// Keep her out of the fleet until the button changes hands.
export function freeSkiff(world,p,shore){
 const west=portOf(world,'west'),s=build(p,{hull:'skiff',name:'Thumb Knot'},west)
 const clear=soundings(world.atlas,s,{land:world.w.province,ships:moored(world,null,true)})
 for(let i=0;i<48;i++){
  const q={...shore(i),yaw:Math.PI/16}
  if(!floatable(world.atlas,q,specs(s))||!clear(q))continue
  settled(s,q,west.id);s.waiting=true;break
 }
 if(!s.waiting)park(world,p,s,west)
 const owner=p.own||p.ship
 if(p.shipless&&owner.hull==='swift'){
  p.auction=changeShip(world,p,s,owner)
  p.ships.pop()
 }else p.ships.push(s)
 if(!owner.owned.includes('skiff'))owner.owned.push('skiff')
 delete p.shipless
 lying.delete(world)
}
export function buySloop(world,p){
 delete p.shipless
 const s=p.auction
 if(!s)return
 delete p.auction
 const west=portOf(world,'west')
 westSlip(world,s,west)
 dock(world,s,west)
 // Leave a travelling party, its helm and its cargo on their own boat.
 if(p.mate||p.ship.active||p.ship.eta||busy(world,p)||p.ship.hull!=='skiff')p.ships.push(s)
 else changeShip(world,p,s)
 lying.delete(world)
}
function changeShip(world,p,other,s=p.ship){
 const stored={...s,id:s.uid},all=world.w.province?.damageAtSea
 // Captain/crew references and the selected ship id remain stable, while
 // damage, bill, cargo, fittings and ammunition follow the individual hull.
 const hits=damage(world,s),next=damage(world,other)
 if(all){
  delete all['m'+s.id];delete all['m'+other.id]
  if(hits){hits.id=stored.id;all['m'+stored.id]=hits}
  if(next){next.id=s.id;all['m'+s.id]=next}
 }
 const {id,owned,known,plans,rev}=s
 for(const k of Object.keys(s))delete s[k]
 Object.assign(s,other,{id,owned,known,plans,rev:rev+1})
 fitLegends(p,stored)
 if(!known.includes(s.port))known.push(s.port)
 for(const k of ['owned','known','plans'])delete stored[k]
 p.ships=p.ships.filter(o=>o!==other);p.ships.push(stored)
 return stored
}
export function commissionError(world,p,d){
 const s=p.ship,other=p.ships?.find(o=>o.hull===d.hull)
 if(s.eta||s.waiting)return 'Bring your ship to a pier before refitting.'
 if(s.hull===d.hull)return ''
 const lock=buildLock(world.w.workshop,s,d,p.jobs)
 if(lock&&!other)return lock
 if(busy(world,p))return 'Ask the other crew members to go ashore first.'
 if(other&&(other.escort||other.limp||other.eta||other.port!==s.port||other.waiting&&!other.rented||damage(world,other)?.sunk!=null))return 'Use Ships to find '+other.name+' or send for her.'
 if(s.bill||tiedToPort(world.w,p))return 'Finish your voyage before changing ships.'
 const port=portOf(world,s.port)
 if(port?.own&&!fitsPier(world.atlas,port,d))return 'This hull needs a larger or deeper berth.'
 return ''
}
export function commission(world,p,d){
 const s=p.ship,port=portOf(world,s.port)
 const other=p.ships.find(o=>o.hull===d.hull)||build(p,d,port)
 if(d.name===s.name)d.name=other.name===s.name?hulls[d.hull].name:other.name
 const second=s.second,stored=changeShip(world,p,other)
 if(second)s.second=true
 else delete s.second
 delete stored.second
 dock(world,s,port);park(world,p,stored,port)
}
export function keepable(p,e){
 return !!p?.ships&&p.ship.hull!==e.hull&&!p.ships.some(s=>s.hull===e.hull)&&Object.hasOwn(hulls,e.hull)&&!hulls[e.hull].enemy
}
// Record only the prize and her spokesman. Never take a hull, a name or
// a hold inventory from the client. Chest and bounty have already paid out.
export function offerPrize(world,p,e){
 const s=p.ship,boss=!e.post&&seaPrizes[e.hunt]
 const people=boss?boss.people||'human':e.skipper?shipmate(e.company,0):e.fit.paint
 const name=boss?.captain||e.skipper||recruit(s,'captain',Math.abs(e.id)%7,[s,...p.ships]).name
 const {x,z,yaw,rig}=e
 s.prizeChoice={...design(e),x,z,yaw,rig,hp:Math.round(specs(e).hp*.38),raid:!!e.raidFit,
  serial:++world.w.serial,canKeep:keepable(p,e),captain:name,people:isPeople(people)?people:'human'}
}
export function paroleOfficer(p,e){
 if(e.answer)return
 const ships=[p.ship,...p.ships]
 const post=roles.find(r=>!p.ship.officers?.[r])
 const known=ships.some(s=>roles.some(r=>s.officers?.[r]?.name===e.captain))
 e.answer=known?'taken':!post?'full':answerParole(e.captain)
 if(e.answer==='share'||e.answer==='spared'){
  e.post=post
  muster(p.ship)[post]={...officer(e.captain,e.people,'Prize'),from:e.name}
 }
 return e.captain+' · “'+parole[e.answer]+'”'
}
export function prizeHull(world,p,e){
 if(!keepable(p,e))return ''
 const s=build(p,design(e),portOf(world,p.ship.port)||world.atlas.ports[0])
 s.hp=Math.max(1,Math.round(specs(e).hp*.38));s.rig=Math.max(15,e.rig)
 s.mag=Object.fromEntries(Object.keys(s.mag).map(k=>[k,0]))
 prizeCrew(s,e)
 park(world,p,s,e);p.ships.push(s)
 if(!p.ship.owned.includes(e.hull))p.ship.owned.push(e.hull)
 ;(p.ship.plans??={})[s.hull]=design(s)
 return ' · '+s.name+' added to your ships'
}
function destination(world,p,s,q){
 const chart=world.atlas
 if(!q.swim&&!q.row){
  const home=nearest(q,homes(world,p,s))
  const near=home&&range(home,q)<215?home:nearest(q,chart.ports)
  if(near?.id==='west'&&range(near,q)<220&&s.port!==near.id)westSlip(world,s,near)
  if(near&&range(near,q)<220){
   if(vacant(world,s,near)&&fitsPier(chart,near,s)){
    const {x,z,yaw}=mooring(near,s,chart)
    return {x,z,yaw,port:near.id}
   }
   // A full pier means lying off its head, never seeking a slot in the shallows.
   q=offset(near,0,-60)
  }
 }
 const clear=soundings(chart,s,{land:world.w.province,ships:moored(world,s,true)})
 const others=Array.from(shipsOf(world),e=>e[1]).filter(o=>o!==s&&range(o,q)<300)
 return rendezvous(chart,s,q,o=>clear(o)&&others.every(a=>range(o,a)>(specs(a).L+specs(s).L)/2+2))
}
export function takeShip(world,p,s){
 const old=p.ship,{w}=world
 if(old===s)return true
 if(old.winterCamp||s.winterCamp)return false
 if(s.limp||s.eta||!p.ships.includes(s)||p.mate||boatless(p)||busy(world,p)||old.eta||old.board||old.tow||old.pilotage||old.hp<=0||tiedToPort(w,p))return false
 if(old.active){
  if(!old.anchor||old.hitAt>w.time-12&&old.hitAt>0||w.fleet.enemies.some(e=>e.hp>0&&range(e,old)<240))return false
  settled(old,old,old.port);old.waiting=true
 }
 const join=s.escort&&old.officers?.captain
 if(s.escort)layEscort(s)
 const back=changeShip(world,p,s)
 if(join)Object.assign(back,{escort:p.id,signal:'Follow'})
 return true
}
export function cutRune(world,p,a){
 const s=p.ship
 if(s.active||s.rev!==a.rev||s.uid!==a.uid||!Object.hasOwn(hullRunes,a.key)||rankOf(p,'wakewrights')<4)return
 s.rune=a.key;s.rev++
 world.msg(s.rune==='even'?balance(s):hullRunes[a.key].join(' · '),'build',p.id)
}
export function fleetAction(world,p,a,board){
 if(a.op==='hear')return hearHand(world,p,a)
 if(a.op==='supper')return supper(world,p,a)
 if(a.op==='rune'){
  if(!p.mate&&p.hp>0&&!p.down&&!p.flight&&atPost(p.travel)&&onStocks(p.ship))cutRune(world,p,a)
  return
 }
 if(!['send','take'].includes(a.op))return orders(world,p,a)
 const q=p.travel,{w}=world,now=w.time
 const fail=text=>world.msg(text,'',p.id)
 if(p.mate||p.hp<=0||p.down||p.flight||!q||q.deck||q.gang||q.aboard)return fail('Go ashore or into the water first.')
 if(boatless(p))return fail(noShip)
 const s=[p.ship,...p.ships].find(o=>o.uid===a.uid)
 if(!s)return
 if(s.winterCamp)return fail('Held in ice. Hire an ice-breaker in Fleet at any harbour.')
 if(s.limp)return fail('Mend her in Fleet first.')
 if(s.eta)return fail(s.name+' is already on the way ('+Math.ceil(Math.max(0,s.eta-now))+' s).')
 if(s.hp<=0||damage(world,s)?.sunk!=null)return fail(s.hp<=0?'Your crew will raise her at '+portOf(world,s.port).name+' for up to '+crowns(8)+'.':'Your crew will raise her here for free within two minutes.')
 if(busy(world,p)||s.pilotage||s.tow||s.board||s.active&&!s.anchor)return fail('Wait until '+s.name+' is anchored and everyone has gone ashore.')
 if(a.op==='take'){
  if(!canBoard(gangway(world.atlas,w.province,s.escort&&s.active?{...s,active:false,waiting:true}:s),q,s))return fail('Move closer to the ship.')
  if(!takeShip(world,p,s))return fail('Dock or anchor your current ship and finish any delivery first.')
  return board()
 }
 const why=recallBlock(w,p,s,now)
 if(why)return fail(why)
 if(tiedToPort(w,p))return fail('Finish your voyage before sending for '+s.name+'.')
 if(p.requestAfter>now)return fail('Wait a moment before sending for another ship.')
 p.requestAfter=now+2
 if(a.blocks){
  if(!atPost(q)||p.ship!==s||rankOf(p,'wakewrights')<3)return fail('Framers can use the east capstan on foot.')
  // Include moving ships and a second request on this same tick. The
  // ordinary cached list of moored neighbours cannot see either.
  const ships=[]
  for(const [,o] of shipsOf(world))if(o!==s&&!o.eta&&range(o,stocks)<90)ships.push({...specs(o),x:o.x,z:o.z,yaw:o.yaw,id:o.id})
  if(!floatable(world.atlas,stocks,specs(s))||!soundings(world.atlas,s,{land:w.province,ships})(stocks))
   return fail('Wait for the east cradle to clear.')
 }
 const to=a.blocks?stocks:destination(world,p,s,q)
 if(!to)return fail('There is no deep water nearby. Move closer to the lake.')
 if(range(s,to)<2||to.port===s.port&&!s.active&&!s.waiting)return fail(s.name+' is already here.')
 // She is there at once. Nobody waits on a beach for a boat, and no bay is
 // too narrow for her to have found the way into.
 if(!recoverBoat(world,s))return fail('Wait for the jolly boat to be empty and afloat first.')
 if(s.escort)layEscort(s)
 settled(s,to,to.port||s.port)
 delete s.rented;delete s.waiting;delete s.destination
 if(to.port){if(s.known&&!s.known.includes(to.port))s.known.push(to.port)}else s.waiting=true
 s.anchor=false;s.rev++
 if(a.blocks)return fail(s.name+' is on the blocks. Walk up the plank and take the wheel to release her.')
 fail(s.name+(to.port?' is at the pier.':' is here, with a ladder down.'))
}
// Use the call-out pilot in reverse. A blocked channel means a harbour
// tow to an outside mooring, with the same need for repairs.
export function limpHome(world,p,s){
 const ports=world.atlas.ports
 const port=nearest(s,homes(world,p,s).concat(ports.filter(o=>(p.standing?.[founders(o)]||0)>=-20)))||nearest(s,ports)
 const time=world.w.time
 const r=vacant(world,s,port)&&fitsPier(world.atlas,port,s)&&passage(world.atlas,s,{...mooring(port,s,world.atlas),port:port.id},time,{land:world.w.province,ships:moored(world,s,true)})
 if(r){
  world.deliveries[s.uid]=r;s.destination=port.id;s.eta=time+r.secs
  delete s.waiting
 }else if(!outside(world,s,port))dock(world,s,port)
 world.msg(s.name+(r?' is limping to ':' was towed to ')+port.name+'. Mend her in Fleet.','anchor',p.id)
}
export function underway(world){
 const {deliveries,w}=world
 if(!deliveries||!Object.keys(deliveries).length)return
 for(const [p,s] of shipsOf(world)){
  const r=deliveries[s.uid];if(!r)continue
  if(damage(world,s)?.sunk!=null){delete deliveries[s.uid];delete s.harbourPlan;delete s.destination;delete s.eta;settled(s,s,s.port);s.waiting=true;continue}
  const q=delivery(r,w.time),plan=pilotLeg(r,w.time)
  const port=r.port&&portOf(world,r.port)
  // A berth can change hands during the voyage. Stop in clear water
  // before entering the channel, or before touching a new obstruction.
  const taken=r.port&&(!port||!vacant(world,s,port))&&(plan===r.into||w.time>=s.eta)
  const clear=soundings(world.atlas,s,{land:w.province,ships:moored(world,s,true)})
  let blocked=!clear(q)
  // With the open-water clock a hull can travel many metres in one tick.
  // Check along the course too if somebody has dropped anchor since we left.
  const last=r.checked??r.at,steps=Math.ceil(range(s,q)/2)
  if(w.time-last<1)for(let i=1;i<steps&&!blocked;i++)blocked=!clear(delivery(r,last+(w.time-last)*i/steps))
  r.checked=w.time
  if(taken||blocked){
   delete deliveries[s.uid];delete s.harbourPlan;delete s.eta;delete s.destination
   if(s.limp&&port){if(!outside(world,s,port))dock(world,s,port)}
   else{settled(s,s,s.port);s.waiting=true}
   s.rev++
   if(world.active.has(p.id))world.msg(s.name+' is waiting clear of the pier.','canvas',p.id)
   continue
  }
  s.harbourPlan=plan
  s.speed=range(s,q)*10;s.sail=2;s.canvas=Math.min(1,s.speed/8)
  Object.assign(s,q)
  if(w.time<s.eta)continue
  delete deliveries[s.uid];delete s.harbourPlan;delete s.eta;delete s.destination
  settled(s,q,r.port||s.port)
  if(r.port&&portOf(world,r.port)){
   if(s.known&&!s.known.includes(r.port))s.known.push(r.port)
  }else s.waiting=true
  s.rev++
  if(world.active.has(p.id))world.msg(s.name+(r.port?' is at the pier.':' is waiting with a ladder down.'),'canvas',p.id)
 }
}

// Trade places alongside an undefended prize. The old ship stays where she lay.
export function sailPrize(world,p,e){
 if(hulls[e.hull]?.enemy||!p||p.mate||!e.canKeep&&busy(world,p)||boatless(p)||tiedToPort(p))return false
 const s=p.ship,other=build(p,design(e),portOf(world,s.port)||world.atlas.ports[0])
 settled(s,s,s.port);s.waiting=true
 Object.assign(other,{x:e.x,z:e.z,yaw:e.yaw,hp:e.hp,rig:e.rig,active:true,anchor:true,crew:Math.min(s.crew,specs(e).hands),
  victories:s.victories,prizes:s.prizes,total:s.total,ambush:s.total+11000,grace:world.w.time+10})
 prizeCrew(other,e)
 if(e.canKeep){
  // The whole party crosses together. Deck positions are remade for the
  // new hull on the next tick. Leave the old ship and its cargo at anchor.
  other.powder=!!s.powder
  other.morale=s.morale
  other.mag=Object.fromEntries(Object.keys(other.mag).map(k=>[k,0]))
  if(e.post&&s.officers[e.post]?.name===e.captain){
   other.officers[e.post]=s.officers[e.post];s.officers[e.post]=null
  }
  other.wheel=s.wheel;s.wheel=s.asked=0
  delete s.stations
 }
 p.ships.push(other)
 changeShip(world,p,other)
 if(!s.owned.includes(e.hull))s.owned.push(e.hull)
 return true
}

// Old ships keep their hold and their exact condition. The log entry belongs
// to the player, so neither reconnecting nor changing flagships repeats it.
export function fleetLog(world,p,fresh){
 const lead=p.own||p.ship
 const old=!lead.officers
 for(const s of [lead,...p.ships])muster(s)
 // A returning player is not connected until after the save is written.
 const joining=!world.active.has(p.id)
 if(joining)Object.defineProperty(p,'fleetNotice',{writable:true,configurable:true,value:!fresh&&old&&!boatless(p)?'Your ships and stores are safe. The fleet book is open.':''})
 if(!p.jobs?.done?.['elm.chain']||p.chainSail)return
 const port=portOf(world,'elm')
 if(!port)return
 const s=build(p,{hull:'mackinaw',name:'Bell Cord'},port)
 muster(s).captain=officer('Fen Rook','human','Chain')
 p.chainSail=true;p.ships.push(s)
 if(!lead.owned.includes(s.hull))lead.owned.push(s.hull)
 park(world,p,s,port)
 if(p.ships.filter(o=>o.escort).length<companyLimit){s.escort=p.id;s.signal='Follow'}
 const news='Fen Rook brings Bell Cord to your fleet. You freed her at the chain.'
 if(joining)p.fleetNotice=(p.fleetNotice+' '+news).trim()
 else world.msg(news,'canvas',p.id)
}
export function anchorEscort(s){
 if(!s.escort)return
 Object.assign(s,{anchor:true,speed:0,sway:0,turn:0,sail:0,oars:0,canvas:0,aimAt:0,warp:1})
}
export function layEscort(s){
 anchorEscort(s)
 if(s.active){s.active=false;s.waiting=true}
 for(const k of ['escort','signal','flagAt','mark','quarry','tactic','aimBank'])delete s[k]
}
function prizeCrew(s,e){
 const c=muster(s)
 // A prize crew can bring her in even if the former captain declined.
 s.takenFrom=e.name
 if(e.canKeep){
  const relief=recruit(s,'captain',0)
  c.captain=relief.name===e.captain?recruit(s,'captain',1):relief
  return
 }
 const name=e.skipper||huntById.get(e.hunt)?.name||recruit(s,'captain',0).name
 c.captain={...officer(name,hulls[e.hull].people||e.fit.paint,'Prize'),from:e.name}
 if(!isPeople(c.captain.people))c.captain.people='orc'
}
export function freeHand(w,s,e){
 const p=w.active.get(s.id)
 if(!p||e.merchant)return
 const role=roles.find(k=>!s.officers?.[k])
 if(!role)return
 const o=recruit(s,role,Math.abs(e.id)%7)
 muster(s)[role]={...o,origin:'Freed',from:e.name}
 w.msg(o.name+' came out of the hold of '+e.name+'. Joined as '+berthsOf[role].toLowerCase()+'.','haul',p.id)
}
// Use the existing call-to-water pilot to bring a newly enlisted ship
// outside the fleet, then hand the helm to her own captain.
export function castEscort(world,p,s,astern){
 const lead=p.ship
 if(s.active)return true
 if(!lead.active||lead.pilotage||lead.hp<=0||p.travel||s.eta||s.hp<=0||damage(world,s)?.sunk!=null)return false
 if(world.w.fleet.enemies.some(e=>e.hp>0&&(range(lead,e)<340||range(s,e)<240)))return false
 const to=destination(world,p,s,{...offset(lead,0,astern),swim:true})
 if(!to)return false
 settled(s,to,s.port)
 delete s.rented;delete s.waiting
 const aligned={...to,yaw:lead.yaw}
 if(floatable(world.atlas,aligned,specs(s))&&soundings(world.atlas,s,{land:world.w.province,ships:moored(world,s,true)})(aligned))s.yaw=lead.yaw
 Object.assign(s,{active:true,anchor:false,flagAt:world.w.time})
 return true
}
function orders(world,p,a){
 const lead=p.ship,ships=[lead,...p.ships],s=ships.find(o=>o.uid===a.uid),{time,fleet}=world.w
 const say=text=>world.msg(text,'canvas',p.id)
 if(p.mate||p.flight||p.hp<=0||p.down||boatless(p))return
 if(a.op==='signal'){
  if(!signals.includes(a.signal)||!lead.active||p.travel||lead.hp<=0||p.hoistAfter>time)return
  const list=p.ships.filter(o=>o.escort===p.id&&(!a.uid||s===o)&&!o.limp)
  if(!list.length)return say('Choose a captain in Fleet first.')
  const foe=fleet.enemies.find(e=>e.id===a.target&&!e.merchant&&e.hp>0&&range(e,lead)<560)
  const mark=Number.isFinite(a.x)&&Number.isFinite(a.z)&&range(a,lead)<=450&&world.atlas.water(a.x,a.z)?{x:a.x,z:a.z}:null
  p.hoistAfter=time+.35;lead.flagAt=time;lead.hoist=a.signal
  for(const [i,o] of list.entries()){
   o.signal=a.signal;o.flagAt=time+.45+i*.16;o.aimAt=0
   o.quarry=foe?.id
   o.mark=mark&&list.length>1?offset({...mark,yaw:lead.yaw},(i-(list.length-1)/2)*42,0):mark
  }
  return say(a.signal+' · '+(s?s.name:list.length+' flags')+(foe?' · '+foe.name:''))
 }
 if(!s||s.hp<=0||s.eta||s.board||damage(world,s)?.sunk!=null)return
 const near=nearest(p.travel||lead,world.atlas.ports),port=near&&range(near,p.travel||lead)<330
 const role=a.role
 if(a.op==='hire'&&roles.includes(role)&&!s.officers?.[role]&&Number.isInteger(a.i)&&a.i>=0&&a.i<7){
  if(!port)return say('Hire at a harbour.')
  const o=recruit(s,role,a.i,ships)
  if(!pay(fleetPayFrom(p),{gold:wage(role)}))return say(p.fleetFund?'Top up the fleet fund at a bank.':'Not enough coin.')
  muster(s)[role]=o
  return say(o.name+' joins '+s.name+'.')
 }
 if(a.op==='skill'&&roles.includes(role)&&[5,10].includes(a.level)&&[0,1].includes(a.i)){
  const o=s.officers?.[role]
  if(o?.level>=a.level)o['at'+a.level]??=a.i
  return
 }
 if(a.op==='provision'){
  const officer=s.officers?.captain
  if(!officer||!p.fleetFund||s.active||s.waiting||s.limp||s.winterCamp||!portOf(world,s.port))return
  const h=specs(s)
  if(s.kits>=h.kits&&s.crew>=h.hands&&s.rig>=100&&s.hp>=h.hp)return say('Already seaworthy and fully supplied.')
  if(!pay(fleetPayFrom(p),{gold:5}))return say('The captain needs '+crowns(5)+' in the fleet fund.')
  s.crew=h.hands;supply(s)
  return say(officer.name+' has hired hands, loaded repair kits and made '+s.name+' ready.')
 }
 if(a.op==='mend'&&s.limp&&!s.active){
  if(!port)return say('Mend her at a harbour.')
  if(!pay(fleetPayFrom(p),{gold:5}))return say('Mending costs '+crowns(5)+(p.fleetFund?' from the fleet fund.':'.'))
  supply(s);delete s.limp
  return say(s.name+' is fit to sail.')
 }
 if(s===lead||s.limp||s.bill||s.tow||s.pilotage||s.uid===lead.hawser)return
 if(a.op==='join'&&!s.escort){
  if(!s.officers?.captain)return say('Hire a captain first.')
  if(p.ships.filter(o=>o.escort).length>=companyLimit)return say('Four already sailing with you.')
  s.escort=p.id;s.signal='Follow'
  return say(s.name+' will follow.')
 }
 if(a.op==='leave'&&s.escort){
  if(fleet.enemies.some(e=>e.hp>0&&range(s,e)<340))return say('Get clear of the fight first.')
  layEscort(s)
  return say(s.name+' lies at anchor.')
 }
}
