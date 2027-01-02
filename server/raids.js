import {crowns} from '../shared/purse.js'
import {fighterKit} from '../shared/kitOut.js'
import {useRound,returnKit,visitingWatch} from './kitOut.js'
import {townPlaces} from '../shared/townRoom.js'
import {factions,companies,factionAt,allegiance,between} from '../shared/factions.js'
import {manages} from '../shared/stores.js'
import {factionEvent,support} from './factions.js'
import {armCaptain} from '../shared/heavy.js'
import {inFight,unseen} from './relief.js'
import {reaction} from './reactions.js'
import {store,give,pay,deliver} from './goods.js'
// Grubb & Company, by appointment. A boat in daylight, a word on the shore, and
// if nobody can agree on anything, a run at the store. The town does what it can
// for itself; whoever founded it is most of the difference.
import {whereIs,lengthOf,DAY,span} from '../shared/holds.js'
import {bearing,assaults,captain,worth,within,earshotOf,from,until,rowing,patience,filling,enough,share,armful,handsOf,crewOf,names,priceOf,settledOf,strength,needed,beaten,flagsMost} from '../shared/raids.js'
import {fighters} from '../shared/combat.js'
import {distance} from '../shared/rules.js'
import {lodging} from '../shared/holds.js'
import {stepOf} from '../shared/rooms.js'
import {doorway} from '../shared/foundation.js'
import {fight,approach,place,visible,cover,outlawOps} from './combat.js'
import {listed,tell} from './callers.js'
import {boatAt,hull} from '../shared/getaway.js'
import {getaways,leaveBoat,manBoat,landCrew,embark,crewAfloat,pushOff,hurtBoat,giveBack,sum} from './getaway.js'
import {log,lift,tellState} from './townLife.js'
const {min,max,hypot,sin,cos,floor,round,atan2,random}=Math
const r1=n=>round(n*10)/10,any=l=>l[floor(random()*l.length)]
const facing=(a,b)=>atan2(-(b.x-a.x),-(b.z-a.z))
const goods={wood:'timber',stone:'stone',food:'rations',ore:'iron',gold:'coin'}
// Everybody who could still get here, and where they are now.
const where=p=>p.travel||p.ship
const reachable=(world,h,r=earshotOf)=>[...world.active.values()].filter(p=>manages(h,p)&&!p.flight&&p.hp>0&&!p.travel?.deck&&!p.resting&&distance(where(p),h)<r)
const home=(world,h)=>reachable(world,h,within).filter(p=>p.travel&&!p.travel.swim&&!p.down&&!world.still.has(p.id))
const manned=c=>c.near().filter(b=>b.done&&b.kind==='watchtower'&&c.d.folk.some(q=>q.j===b.id))
const event=(world,c,ev,o={})=>world.emit({type:'hold',op:'raid',id:c.h.id,name:c.h.name,ev,faction:c.call?.faction,...o})
export const later=(d,now,k=1)=>{d.raidAt=round(now+DAY*(1.7+random())*k)}
export {boatAt}

// ---- Whether it is that sort of day ----------------------------------------
const owner=h=>({id:h.owner})
const council=(w,h,id)=>w.factions[id].ties[allegiance(w,owner(h))]
function choose(world,c){
 const {w}=world,{h,d}=c
 // Grubb introduces himself first. After that the local company notices
 // rich stores and weak walls. An unpaid score outranks easy pickings.
 const local=factionAt(h.x,h.z),rich=d.stock.gold>=60||d.stock.food>=50
 let best=0,plan
 for(const f of companies){
  const id=f.id,s=w.factions[id],r=council(w,h,id),grudge=r?.grudge||0
  if(s.gone||s.beaten||r?.ally||r?.truce>w.time||s.men<2||s.stores<3||d.raid?.over&&(id==='grubb'||!grudge))continue
  // A crew looking for its missing wages gets the next boat before
  // a company returning for another try, even after a long siege.
  const debt=grudge?100+grudge*20:0
  const score=id==='grubb'&&d.raid?.won>=beaten?400:debt+(id==='grubb'&&!d.raid?.n?12:0)+(r?.step||0)*16+
   (id===local&&(rich||!manned(c).length)?6:0)+(id==='grubb'?1:0)
  if(score<=best)continue
  best=score
  const stage=!d.raid||id==='grubb'&&d.raid?.won>=beaten?0:min(6,max(r?.step||0,floor(grudge/2)))
  plan={id,stage,grudge,price:priceOf(d.folk.length,(r?.paid||0)+stage)}
 }
 return plan
}
const clearSign=h=>{delete h.warning}
// Choose before posting the sign. A defender can move a wall afterwards
// and leave the carrier looking foolish at an empty stretch of ground.
function scout(c,plan){
 const {h,d}=c,prev=d.raid?.last
 const way=c.row(true,null,prev?.side)
 if(!way){plan.tactic=prev?.tactic==='line'?'flank':'line';return}
 const side=bearing(h,way.shore)
 const seen=c.near().filter(b=>b.done)
 const closest=kind=>seen.filter(b=>b.kind===kind).sort((a,b)=>distance(a,way.shore)-distance(b,way.shore))[0]
 const wall=closest('wall'),gate=closest('arch'),watch=closest('watchtower')
 const repeat=prev?.tactic
 const choices=[]
 if(wall){
  if(plan.stage===5)choices.push('ram')
  if(plan.stage===3)choices.push('powder')
  if(plan.stage===2)choices.push('climb')
  if(watch||plan.id==='cinder')choices.push('torch')
 }
 if(gate)choices.push('gate')
 if(wall)choices.push('climb','torch')
 if(watch||prev&&side!==prev.side)choices.push('flank')
 choices.push('line','flank')
 const tactic=choices.find(k=>k!==repeat)
 const target=tactic==='gate'?gate:wall
 // Keep the original sounding. Rounding the boat path for display can
 // put its endpoint on the shallow side of the departure check.
 Object.assign(plan,{side,tactic,landing:way.landing,target:target?.id})
}
function warn(world,c,plan){
 const {h,d}=c,now=world.w.time
 // The first letter is an appointment for tomorrow, even on a reprisal.
 // A party left waiting for a defender does not shorten this notice.
 if(!d.raid){
  plan.first=true
  d.raidAt=Math.ceil(now+DAY)
 }else if(!(plan.id==='grubb'&&d.raid.won>=beaten))scout(c,plan)
 if(plan.stage===5){
  // The tents go on dry ground, on the walkable side of the town.
  for(let i=0;i<24;i++){
   const a=i*2.4,x=h.x+sin(a)*49,z=h.z+cos(a)*49
   if(!c.feet.free(x,z)||world.atlas.height(x,z)<.3||!c.feet.free(x+1,z+1)||!c.feet.free(x-1,z-1))continue
   plan.camp={x:r1(x),z:r1(z)}
   d.raidAt=round(now+DAY-span(now)+from+65)
   break
  }
 }
 const w=world.w
 const friends=companies.filter(f=>{
  const s=w.factions[f.id]
  return !s.gone&&s.men>=4&&council(w,h,f.id)?.ally
 })
 const trust=f=>council(w,h,f.id).mood
 const ally=friends.sort((a,b)=>trust(b)-trust(a))[0]
 if(ally){
  const r=council(w,h,ally.id)
  plan.friend=ally.id
  plan.doubt=!r.failed&&(r.mood<40||w.factions[ally.id].stores<8||between(w,ally.id,plan.id).truce>now)
 }
 const cause=plan.grudge&&council(w,h,plan.id)?.cause
 h.warning={...plan,at:d.raidAt,...cause?{cause}:{}}
 d.soon=1;event(world,c,'soon',{faction:plan.id,stage:plan.stage,first:plan.first,side:plan.side,tactic:plan.tactic})
}
export function parley(world,p,c,a){
 const {h,d,call}=c,{w}=world,plan=h.warning
 if(!plan||a.company!==plan.id||call||!manages(h,p))return
 const id=plan.id,f=factions[id],s=w.factions[id],key=allegiance(w,owner(h)),r=s.ties[key]??={mood:0,step:0}
 if(s.gone)return
 const say=t=>world.msg(t,'page',p.id)
 if(a.say==='burn'){
  if(!plan.camp||!p.travel||distance(p.travel,plan.camp)>4||span(w.time)<1390||span(w.time)>2290)return say('Go to the tents after dark.')
  s.stores=max(0,s.stores-20);r.step=6
  event(world,c,'burn',{camp:plan.camp})
 }else if(a.say==='pay'){
  if(!pay(store(w,h),{gold:plan.price}))return say('Not enough coin in the store.')
  rewarded(world,h,id,r)
 }else if(a.say==='talk'){
  // Always free. A truce leaves the same company in the field.
  r.truce=max(r.truce||0,w.time+DAY);r.grudge=0
 }else if(a.say==='help'){
  const ally=companies.find(o=>o.id===plan.friend&&!w.factions[o.id].gone&&council(w,h,o.id)?.ally&&w.factions[o.id].men>=4)
  if(plan.doubt)return say('No answer to the signal. Try talking.')
  if(!ally)return say('You need an ally with four hands.')
  w.factions[ally.id].men-=3;s.men=max(0,s.men-4)
 }else if(a.say==='bluff'){
  if(plan.tried)return
  plan.tried=true
  if(strength({souls:d.folk.length,towers:manned(c).length,players:reachable(world,h,60).length})<needed(2+plan.stage))return say('They counted your watch. Try talking.')
  r.step=min(6,plan.stage+1)
 }else return
 log(world,c,f.name+' turned back. '+({burn:'Their supplies went up in smoke.',pay:'We paid '+crowns(plan.price)+'.',help:'Our friends intercepted them.',talk:'We agreed to a day’s peace.',bluff:'They believed us.'})[a.say],'flag')
 r.grudge=0;clearSign(h);delete d.soon;later(d,w.time,a.say==='pay'&&greedy(id)?.5:1)
 say(f.name+' have turned back.')
}
const greedy=id=>id==='gull'||id==='cinder'
function rewarded(world,h,id,r){
 factionEvent(world,owner(h),id,'pay')
 r.paid=(r.paid||0)+1;r.grudge=0
 if(greedy(id))r.step=min(6,r.step+1)
 else r.truce=max(r.truce||0,world.w.time+DAY)
}

export function expect(world,c){
 const {w}=world,{h,d}=c,now=w.time
 if(c.call||h.grade<1||d.folk.length<worth)return false
 d.raidAt??=round(now+DAY*(.2+random()*.16))
 const s=span(now);if(s<from||s>until||d.feast>now||d.boat)return false
 const near=d.raid?reachable(world,h):home(world,h);if(!near.length)return false
 const far=min(...near.map(p=>distance(where(p),h)))
 // He left a card. Once somebody is back to read it, he does not take long.
 if(d.card===1){if(far>within*2)return false;d.card=2;d.raidAt=round(now+60+random()*80)}
 if(now<d.raidAt-150)return false
 if(!h.warning){
  const plan=choose(world,c)
  if(!plan){d.raidAt=now+120;return false}
  if(far>within*1.6)return false
  // A raid coming due overnight or during a trade still needs time
  // for somebody to walk to the board and send an answer.
  d.raidAt=max(now+150,d.raidAt)
  // Do not promise a boat at supper if it cannot sail until morning.
  if(span(d.raidAt)>until)d.raidAt=now+DAY-s+from
  warn(world,c,plan)
 }
 // Honour a pending first letter from a lake saved before the longer notice.
 if(!d.raid&&!h.warning.first){
  const {id,grudge}=h.warning
  warn(world,c,{id,grudge,stage:0,price:priceOf(d.folk.length,council(w,h,id)?.paid||0)})
 }
 const id=h.warning.id,state=w.factions[id],r=council(w,h,id)
 if(state.gone||state.beaten||state.men<2||r?.ally||r?.truce>now){clearSign(h);delete d.soon;later(d,now);return false}
 if(now<d.raidAt||!home(world,h).length)return false
 return raid(world,c,far)
}
// Nobody at home and nobody to hear the horn: then he does not call at all. He
// is a professional, and it would not be fair.
export function cardLeft(world,c){
 const {d}=c,now=world.w.time;if(world.w.factions.grubb.gone||d.raid?.over||d.card||now<(d.raidAt??Infinity)||reachable(world,c.h).length)return ''
 d.card=1;d.raidAt=round(now);return 'A person called Grubb came by about raiding us, and was told that you were out. He has left his card, and will try again.'
}
export function raid(world,c,far=0){
 const {w}=world,{h,d}=c,now=w.time;c.now=()=>w.time
 const landing=h.warning?.landing
 const way=c.row(true,landing)||(landing&&c.row(true,null,h.warning.side))
 if(!way||lengthOf(way.p)<40){d.raidAt=now+DAY;clearSign(h);delete d.soon;return false}
 const L=lengthOf(way.p),plan=h.warning||choose(world,c);if(!plan)return false
 const {id:faction,stage}=plan,s=w.factions[faction],key=allegiance(w,owner(h))
 const ties=s.ties[key]??={mood:0,step:0}
 delete d.card;delete d.soon;clearSign(h)
 const r=d.raid??={n:0,won:0},souls=d.folk.length,retire=faction==='grubb'&&r.won>=beaten
 // A new landing gets a captain and one hand. A second defender may
 // draw a third. The envoy yields after three clean starter sword cuts.
 const first=plan.first&&souls<=6,defenders=home(world,h).length
 const limit=first?(defenders>1?3:2):7
 const size=retire?1:min(limit,s.men,max(stage?min(7,stage+3):2,handsOf(souls,faction==='grubb'?r.n:stage,defenders)))
 const crew=stage?assaults[stage].crew.slice(0,size):crewOf(size)
 // Keep the carrier, surgeon and bugler at their posts. The first
 // visit still belongs to the captain and a pair of willing hands.
 const shield=crew.indexOf('vanguard',2)
 const escort=!stage||size<4?0:shield>0?shield:stage===5?3:2
 if(escort)crew[escort]='vanguard'
 if(!retire){s.stores=max(0,s.stores-3);ties.grudge=0}
 // Whoever is a long way off is given the time to come home.
 const wait=far>within?max(0,far/8.5-L/rowing):0,warned=manned(c).length||c.near().some(b=>b.done&&b.kind==='arch')
 d.boat={k:'raid',faction,stage,p:way.p,at:r1(now+wait),v:rowing,in:r1(now+wait+L/rowing),stay:900,n:size};world.emit({type:'hold',op:'boat',id:h.id,boat:d.boat})
 const {tactic='line',target}=plan
 r.last={side:bearing(h,way.shore),tactic}
 const call=c.call={k:'raid',st:'sail',size,retire,faction,stage,crew,escort,ties,tactic,target,shore:way.shore,men:[],at:now,price:plan.price,settle:settledOf(souls),got:{},down:0,home:0,early:!!warned||far>within,
  ring:warned||far>within?now+2:max(now+2,d.boat.in-34),militia:[],view:()=>view(c),step:step}
 if(plan.friend&&!retire&&council(w,h,plan.friend)?.ally&&!w.factions[plan.friend].gone){
  if(plan.doubt){
   council(w,h,plan.friend).failed=true
   log(world,c,factions[plan.friend].name+' never answered the signal.','flag')
  }else{
   const post=c.feet.stand(h.x+3,h.z+3,6)
   if(post)call.aid={faction:plan.friend,x:post.x,z:post.z,y:world.atlas.height(post.x,post.z),angle:facing(post,way.shore)}
  }
 }
 manBoat(world,c,crew.map((k,i)=>({i,kind:k,name:i?fighters[k].name:factions[faction].leader,hp:first&&!i?82:fighters[k].hp})),why=>turnedBack(world,c,why));world.emit({type:'hold',op:'boat',id:h.id,boat:d.boat});tell(world,c);return true
}
// Stopped on the water, before a word was said.
function turnedBack(world,c,why){
 const {call}=c;if(c.call!==call||call.st!=='sail')return
 if(!call.rung){call.rung=true;call.ring=0}
 if(call.retire){c.d.raid.over=1;call.st='over';return tell(world,c)}
 call.down=why==='down'?call.size:0;call.why=why==='sunk'?'sunk':'full';call.st='go';finish(world,c)
}
const ashore=m=>m.e.hp>0&&!m.aboard
const view=({h,d,call})=>({k:'raid',st:call.st,faction:call.faction,stage:call.stage,militia:call.militia.map(q=>q.id),fire:call.fire,aid:call.aid,size:call.size,retire:call.retire,men:call.men.filter(ashore).map(m=>m.e.id),boss:call.men[0]&&ashore(call.men[0])?call.men[0].e.id:0,
 withdrawing:call.st==='go'&&!!call.began&&call.men.some(ashore),escort:call.men[0]?.e.escort,rally:call.rally,price:call.price,settle:call.settle,n:d.raid.n,won:d.raid.won,until:round(call.until||0),seen:!!call.rung,early:call.early,who:[]})

// ---- What the town does about it -------------------------------------------
const armed=q=>q.kit?.hand||q.kit?.second
const brave=q=>(armed(q)?12:q.militia?5:0)+(q.t==='strong'?3:q.t==='quick'||q.t==='cheery'?2:q.t==='gloomy'||q.t==='old'?-2:0)+(q.id*7%10)/10
function alarm(world,c){
 const {h,d,call}=c,free=d.folk.filter(q=>q.a!=='aboard'&&!(q.militia&&c.near().some(b=>b.id===q.j&&b.kind==='shoreGun'))),up=new Set(manned(c).map(b=>b.id)),n=min(6,Math.ceil(free.length*.45))
 // The tower has a bow of its own. A guard issued a sword instead
 // joins the front rank, where it will be of some use.
 const guards=free.filter(q=>up.has(q.j)&&(!armed(q)||isShot(fighterKit(q,d.stock))))
 const rest=free.filter(q=>!guards.includes(q)).sort((a,b)=>brave(b)-brave(a))
 for(const q of guards)c.rouse(q,watch(world,c,q))
 const out=rest.slice(0,n);call.militia=out
 // The front rank meets them on the way to the fire. Guns and bows
 // stand off to either side so the front rank leaves a lane to shoot.
 call.watch=new Map(guards.map(q=>[q,{}]))
 const ranks=[[],[]]
 for(const q of out)ranks[isShot(fighterKit(q,d.stock))?1:0].push(q)
 ranks.forEach((row,rear)=>row.forEach((q,i)=>{
  const a=facing(call.shore,h),r=min(rear?2.5:5.6,distance(h,call.shore)*.3)
  const side=rear?(i%2?-1:1)*(4+floor(i/2)*1.8):(i-(row.length-1)/2)*1.7
  const x=h.x+r*sin(a)+side*cos(a),z=h.z+r*cos(a)-side*sin(a)
  const post=c.feet.stand(x,z,3)||{x,z}
  call.watch.set(q,{post})
  c.rouse(q,stand(world,c,q,post))
 }))
 for(const q of rest.slice(n))c.rouse(q,hide(world,c,q))
 for(const q of d.kids||[])c.minds.set(q,{run:(function*(){yield* hide(world,c,q);for(;;){c.start(q);yield world.w.time+1}})(),e:world.w.time})
}
const over=(c,call)=>c.call!==call||call.st==='over'||call.st==='away'
function* hide(world,c,q){
 const call=c.call;delete q.in
 const homes=c.near().filter(lodging),b=homes.find(b=>b.id===q.h)||homes.sort((a,b)=>distance(a,q)-distance(b,q))[0]
 if(b&&(yield* c.go(q,stepOf(b)||doorway(b,.75),{as:'run',v:3.1,short:.7})))c.set(q,{a:'sleep',in:b.id})
 else{const a=facing(c.h,call.shore);yield* c.go(q,{x:c.h.x+17*sin(a),z:c.h.z+17*cos(a)},{as:'run',v:3.1,short:3});c.set(q,{a:'gaze',f:r1(facing(q,call.shore))})}
 while(!over(c,call))yield world.w.time+1.5
 delete q.in;yield* c.act(q,any(['gaze','chat','clap']),4,call.shore)
}
function* watch(world,c,q){
 const call=c.call,b=c.near().find(b=>b.id===q.j);delete q.in
 if(b&&(yield* c.go(q,doorway(b,.9),{as:'run',v:3.1,short:.8}))){
  call.aloft??=new Map()
  call.aloft.set(q,b);c.set(q,{a:'sleep',in:b.id})
 }
 while(!over(c,call))yield world.w.time+1.5
 delete q.in;yield* c.act(q,'wave',4,call.shore)
}
const isShot=kit=>kit.kind==='bow'||kit.kind==='firearm'
function* stand(world,c,q,post){
 const {h,call}=c;delete q.in
 if(q.a==='sleep')yield world.w.time+random()
 if(!(yield* c.go(q,post,{as:'run',v:3.1,short:.8})))yield* c.go(q,h,{as:'run',v:3.1,short:4})
 while(!over(c,call)&&call.st!=='war')yield* c.act(q,random()<.5?'pans':'gaze',1.4+random(),call.men[0]?.e||call.shore)
 yield* brawl(world,c,q,call)
}
const targets=call=>call.men.filter(m=>ashore(m)&&!m.e.yield&&!m.off)
// Use the same space around a defender that everybody sees in the yard.
function defenders(world,c){
 const {call}=c,now=world.w.time
 if(call.placed!==now){
  call.placed=now;call.places=townPlaces(c.h,c.d,world.w,world.atlas,world.active.values())
  call.people=[]
  for(const [q,at] of call.places)if(!q.dazed){at.hp=1;call.people.push(at)}
 }
 return call.places
}
function lower(c,q){
 if(q.fighting!==undefined){delete q.fighting;c.dirty.add(q)}
}
function* brawl(world,c,q,call){
 const ally={id:0,ally:true,skills:{fighting:0}}
 while(!over(c,call)){
  const now=world.w.time,g=defenders(world,c).get(q)||whereIs(q,now),kit=fighterKit(q,c.d.stock)
  const range=kit.range||1.9,ranged=isShot(kit),watch=call.watch.get(q)
  if(call.st==='war'&&q.fighting!==kit.weapon){q.fighting=kit.weapon;c.dirty.add(q)}
  const from={x:g.x,z:g.z,y:c.feet.at(g.x,g.z).y}
  let t,score=Infinity
  if(call.st==='war')for(const m of targets(call)){
   const d=distance(g,m.e)
   if(d>range&&distance(m.e,c.h)>46)continue
   const can=d<range&&visible(world.marches,from,m.e)
   const rank=d-(can?300:0)-(m.load?4:0)
   if(rank<score){score=rank;t={m,can}}
  }
  if(!t){yield* c.act(q,'pans',.6,call.men.find(ashore)?.e||call.shore);continue}
  const {m}=t,e=m.e
  if(t.can){
   c.set(q,{a:ranged?'gaze':'whack',f:round(facing(g,e)*100)/100});yield now+(ranged?.72:.55)
   if(call.st==='war'&&!over(c,call)&&ashore(m)&&!e.yield&&distance(from,e)<range+.65&&visible(world.marches,from,e)&&useRound(world,c,q,kit)){
    watch.fought=true
    if(ranged){
     from.y+=1.45
     cover(world.marches,ally,from,{x:e.x,y:e.y+1.12,z:e.z},kit.damage)
     if(kit.kind==='firearm')world.emit({type:'combat',shore:true,kind:'report',id:0,gun:kit.weapon,at:from,yaw:-facing(g,e),pitch:0})
    }else{
     const n=kit.damage||5,at={x:e.x,y:e.y+1.6,z:e.z}
     e.wound=reaction(e,g,at,n,kit.weapon?'cut':'pan',world.w.time)
     world.marches.strike(e,ally,n)
     world.emit({type:'combat',shore:true,kind:kit.weapon?'cut':'smash',pan:!kit.weapon,id:0,enemy:e.id,n,fatal:e.hp<=0,at,wound:e.wound,from})
     if(m.load&&random()<.45)drop(world,c,m)
    }
    yield world.w.time+(kit.reload||.75+random()*.5)
   }
   continue
  }
  // Walk to the edge of cover and look again before closing to sword range.
  const way=c.feet.way(g,e,1.2)||c.feet.way(g,e,2.3)
  if(!way){yield* c.act(q,'gaze',.55,e);continue}
  c.set(q,{a:'charge',p:way,v:3.5,x:way.at(-2),z:way.at(-1)});yield now+min(.5,max(.2,lengthOf(way)/3.5))
  const at=whereIs(q,world.w.time);q.x=r1(at.x);q.z=r1(at.z)
 }
 lower(c,q);delete q.dazed;yield* c.act(q,call.good===false?'gaze':any(['clap','wave','cheers']),6,call.shore)
}
// Get behind the line after a hit. A second blow before they catch
// their breath, or being pinned against a wall, puts them on the ground.
function fallBack(world,c,q,at,e){
 const {call}=c,watch=call.watch.get(q),now=world.w.time
 watch.hurt=true
 if(watch.until>now)return floored(world,c,q)
 const a=distance(watch.post,e)>distance(at,e)+3?facing(watch.post,at):facing(at,e)
 for(const turn of [0,1,-1,1.5,-1.5]){
  const x=at.x+sin(a+turn)*4.5,z=at.z+cos(a+turn)*4.5
  const back=c.feet.stand(x,z,2)
  if(!back||distance(back,e)<3||distance(back,c.h)>distance(at,c.h)+5)continue
  const way=c.feet.way(at,back)
  if(!way||lengthOf(way)>7)continue
  watch.until=now+9
  c.rouse(q,(function*(){
   c.set(q,{a:'run',p:way,v:3.5,x:way.at(-2),z:way.at(-1)})
   yield world.w.time+lengthOf(way)/q.v
   yield* brawl(world,c,q,call)
  })())
  return
 }
 floored(world,c,q)
}
function floored(world,c,q){
 const call=c.call;lower(c,q);returnKit(world,c,q);q.dazed=world.w.time+10;lift(c,q,-4,'A knock on the head',world.w.time)
 c.rouse(q,(function*(){const at=whereIs(q,world.w.time);q.x=r1(at.x);q.z=r1(at.z);yield* c.act(q,'dazed',9,at.a);delete q.dazed;yield* brawl(world,c,q,call)})())
}

// ---- The company, on foot --------------------------------------------------
export function landed(world,c){
 const {w}=world,{h,call,d}=c;if(call?.k!=='raid'||call.st!=='sail')return
 const area=world.marches,v=w.province,s=call.shore,a=facing(s,h),D=distance(s,h),R=max(8.5,min(17,D*.55)),f=min(1,max(.12,(D-R)/D))
 const mark={x:s.x+(h.x-s.x)*f,z:s.z+(h.z-s.z)*f},mid=c.feet.stand(mark.x,mark.z,5)||s
 call.mark=mid
 const rowed=crewAfloat(world,c),hurt=rowed?.struck
 // The rowers are already visible on their boat. If they would join
 // an ongoing fight, bring the party up a side path out of sight.
 const joining=hurt||inFight(area,s),landing=[]
 if(joining){
  for(let j=0;j<128&&landing.length<call.size;j++){
   const theta=j*2.4,r=j<8?2+j*.73:46+(j%17)*1.4
   const x=s.x+sin(theta)*r,z=s.z+cos(theta)*r,t={x,z,y:area.t.height(x,z)}
   if(t.y<.12||!unseen(area,t)||!c.feet.free(x,z)||landing.some(o=>distance(o,t)<1))continue
   if(c.feet.way(t,mid,2))landing.push(t)
  }
  if(landing.length<call.size){call.tryLand=w.time+2;return}
  delete call.tryLand
 }
 call.crew.forEach((kind,i)=>{
  const hp=rowed?rowed.men[i].hp:fighters[kind].hp;if(!(hp>0))return void call.down++
  const q=landing[i]||place(area,s,i)||{x:s.x+(i%3)*.8,z:s.z+floor(i/3)*.8,y:max(.05,world.atlas.height(s.x,s.z))}
  const f=factions[call.faction],chief=!i&&call.stage===6
  const e={...q,faction:f.id,chief,id:rowed?.men[i].id??++w.serial,wild:true,calm:true,kind,group:'raid:'+h.id,index:i,name:i?names[kind]||fighters[kind].name:chief?f.leader:f.id==='grubb'?captain:f.name+' envoy',hp,angle:a,walk:0,wind:0,next:0,beat:0,...i?{}:{boss:true}}
  if(chief){armCaptain(e,f.role);e.hp=round(e.hp*hp/fighters[kind].hp)}
  if(i===1&&call.tactic==='climb'){e.special='climber';e.name='Ladder man'}
  if(i===1&&call.tactic==='powder'){e.special='sapper';e.name='Sapper'}
  if(call.testing)e.testing=call.testing
  if(i===1&&call.tactic==='torch'){e.special='torch';e.name='Torch bearer'}
  if(i===1&&call.tactic==='ram'){e.special='ram';e.name='Ram bearer'}
  if(i===2&&call.stage===5){e.special='medic';e.name='Field surgeon'}
  if(i===3&&call.stage===6){e.special='bugler';e.name='Bugler'}
  e.full??=e.hp
  const shield=i&&i===call.escort&&call.men[0]?.e.boss,ux=sin(a),uz=cos(a)
  const side=((i-1)%3-1)*1.7,back=2.6+floor((i-1)/3)*1.8
  const spot=i&&!shield?c.feet.stand(mid.x+ux*back+uz*side,mid.z+uz*back-ux*side,3)||mid:mid
  if(shield){
   e.name='Envoy’s guard'
   const captain=call.men[0].e
   captain.escort=e.id
   if(!joining)for(let j=0;j<8;j++){
    const x=captain.x+1.24*sin(a+j*Math.PI/4),z=captain.z+1.24*cos(a+j*Math.PI/4)
    if(!c.feet.free(x,z)||v.enemies.some(o=>hypot(o.x-x,o.z-z)<.95))continue
    Object.assign(e,{x,z,y:c.feet.at(x,z).y});break
   }
  }
  v.enemies.push(e);call.men.push({e,hp:e.hp,spot:{x:spot.x,z:spot.z},kind})
 })
 landCrew(world,c)
 call.st='line';call.since=w.time;if(!call.rung)ring(world,c)
 // Shot at on the way in: nobody is going to line up and say good afternoon.
 if(hurt&&!call.retire){if(call.men[0]?.e.boss)return war(world,c,'struck');return leave(world,c,'yield')}
 tell(world,c)
}
function ring(world,c){
 const {h,d,call}=c,now=world.w.time;call.rung=true
 for(const p of reachable(world,h)){const f=distance(where(p),h);event(world,c,f>within*2?'far':call.early?'sight':'late',{only:p.id,men:call.size,far:round(f),retire:call.retire,secs:max(0,round(d.boat?d.boat.in-now:0))})}
 tell(world,c);if(call.retire)return
 if(d.folk.length)world.emit({type:'hold',op:'shout',id:h.id,q:any(d.folk).id,k:'raid'})
 alarm(world,c)
}
// Two men in the same file often want the same corner. The second
// takes the nearest free place to the side, leaving the first room.
function stepAside(c,m,to){
 const {e}=m,others=c.call.men.filter(o=>o!==m&&ashore(o)&&distance(o.e,e)<4)
 if(!others.length)return null
 const a=facing(e,to),sign=e.index%2?1:-1
 let best=null,score=Infinity
 for(const r of [1.15,1.8,2.5])for(const turn of [.95,-.95,1.5,-1.5,2.2,-2.2,2.85,-2.85]){
  const b=a+turn*sign,x=e.x-sin(b)*r,z=e.z-cos(b)*r,p={x,z}
  const cost=distance(p,to)+r*.45
  if(cost>=score||!c.feet.free(x,z)||!c.feet.clear(e.x,e.z,x,z))continue
  if(others.some(o=>distance(o.e,p)<.92||o.aside&&distance(o.aside,p)<.9))continue
  if(c.call.people.some(q=>distance(q,p)<.86))continue
  // Check the first stride too. A free spot behind somebody is no use.
  const q={x:e.x-.25*sin(b),z:e.z-.25*cos(b)}
  if(others.some(o=>distance(o.e,q)<min(.79,distance(o.e,e))))continue
  best=p;score=cost
 }
 return best
}
// Walks a man along a path of his own. True when he is there, null when there is none.
function walk(world,c,m,to,v,near=.7){
 const e=m.e,now=world.w.time
 if(distance(e,to)<near){m.way=m.aside=null;e.walk=0;return true}
 if(m.aside){
  if(now<m.until&&distance(e,m.aside)>.22){
   m.lastStep=now;e.walk=0;approach(world.marches,e,m.aside,v)
   if(e.walk)return false
  }
  m.aside=null;m.way=null
 }
 // After stopping for a fight, start from where the fight ended.
 if(m.way&&now-m.lastStep>.25)m.way=null
 if(m.to!==to||m.revision!==c.feet.revision||m.way&&hypot(m.x-to.x,m.z-to.z)>1){m.to=to;m.revision=c.feet.revision;m.x=to.x;m.z=to.z;m.way=null;m.tries=0;m.think=0}
 if(!m.way){
  if(now<(m.think||0))return false
  // Not everything can be walked right up to. After that, near enough will do.
  const wide=m.tries?1.4+m.tries:0,way=c.feet.way(e,to,wide||(near>1.2?near*.8:0));if(!way||way.length<4){m.think=now+.7;return ++m.tries>4?null:false}
  Object.assign(m,{way,leg:2,far:1e9,was:now})
 }
 const q={x:m.way[m.leg],z:m.way[m.leg+1]},d=distance(e,q)
 if(d<.22){m.leg+=2;m.far=1e9;m.was=now;if(m.leg>=m.way.length)m.way=null;return distance(e,to)<max(near+.6,m.tries?1.9+m.tries:0)}
 m.lastStep=now;e.walk=0
 approach(world.marches,e,q,v)
 if(d<m.far-.19){m.far=d;m.was=now}
 else if(now-m.was>.5){
  // Let whoever owns the gap finish a stride before trying it again.
  m.way=null;m.think=now+.3+.08*(e.index%3)
  if(c.call.st==='line'&&distance(e,to)<5.5&&e.id!==c.call.men[0].e.escort){
   m.spot={x:e.x,z:e.z};e.walk=0
   return true
  }
  m.aside=stepAside(c,m,q);m.until=now+1.1
  if(++m.tries>4)return null
 }
 return false
}
function carry(world,c,m){
 const {w}=world,{call}=c,k=m.want,room=floor(c.d.stock[k]||0),left=max(0,floor((call.had[k]||0)*share)-(call.lifted[k]||0)),n=min(room,armful,max(k==='ore'?1:2,left));if(left<1||n<1)return false
 if(!pay(store(w,c.h),{[k]:n}))return false
 if(!call.cried){
  const q=call.militia.find(q=>!q.in&&!q.dazed)
  if(q){c.cry(q,'robbed');call.cried=true}
 }
 c.d.sacks=call.lifted;call.lifted[k]=(call.lifted[k]||0)+n;m.load={[k]:n};m.e.load=1;m.e.name=(names[m.kind]||fighters[m.kind].name)+' · '+(k==='gold'?crowns(n):n+' '+goods[k])
 world.emit({type:'hold',op:'brought',id:c.h.id,q:0,goods:{[k]:-n},x:r1(m.e.x),z:r1(m.e.z)});return true
}
function drop(world,c,m){
 if(!m.load)return
 for(const k in m.load){deliver(world.w,c.h,{[k]:m.load[k]});c.call.lifted[k]-=m.load[k]}
 world.emit({type:'hold',op:'brought',id:c.h.id,q:0,goods:m.load,x:r1(m.e.x),z:r1(m.e.z)});m.load=null;delete m.e.load;m.e.name=names[m.kind]||m.e.name
}
// A ladder or a powder charge opens a crossing for this party only. Choose
// two clear feet on opposite sides of a real rampart. The wall survives.
function wallRun(c){
 const {call,h}=c,carrier=call.men.find(m=>['climber','sapper','ram','torch'].includes(m.e.special))
 if(!carrier)return
 const walls=c.near().filter(b=>b.done&&b.kind==='wall'&&b.id===call.target)
 for(const b of walls){
  const x=b.r%2?1:0,z=1-x,side=(carrier.e.x-b.x)*x+(carrier.e.z-b.z)*z>0?1:-1
  const foot=n=>({x:b.x+x*n*side*1.25,z:b.z+z*n*side*1.25})
  const start=foot(1),end=foot(-1)
  if(distance(end,h)>distance(start,h)||!c.feet.free(start.x,start.z)||!c.feet.free(end.x,end.z))continue
  carrier.wall={start,end,b:b.id};return
 }
}
function crossWall(world,c,m,now){
 const {e,wall}=m,{start,end}=wall
 if(e.spent||!c.near().some(b=>b.id===wall.b)){delete m.wall;delete e.working;return false}
 if(!e.working){
  const at=walk(world,c,m,start,2.8,.6)
  if(at===null){delete m.wall;return false}
  if(!at)return true
  e.walk=0;e.working=now+(e.special==='ram'?6:4);e.angle=facing(start,end)
  event(world,c,'wall',{ladder:e.special==='climber',ram:e.special==='ram',torch:e.special==='torch'})
 }
 if(e.working>now)return true
 delete e.working;delete m.wall;e.spent=true
 if(e.special==='torch'){
  // A smoky bundle at the foot of the wall buys a few seconds. It
  // cannot damage buildings or keep burning after the raiders leave.
  c.call.fire={x:start.x,z:start.z,until:now+9}
  tell(world,c)
  return true
 }
 const blast=e.special!=='climber'
 if(blast)event(world,c,'blast',{ram:e.special==='ram'})
 for(const o of c.call.men){
  if(!ashore(o)||o.e.wind||o!==m&&(!blast||distance(o.e,e)>(e.special==='ram'?7:4)))continue
  o.cross={from:{x:o.e.x,z:o.e.z,y:o.e.y},end,at:now,blast}
 }
 return true
}
function climb(world,m,now){
 const {from,end,at,blast}=m.cross,t=min(1,(now-at)/(blast?1.1:2.6)),e=m.e
 e.x=from.x+(end.x-from.x)*t;e.z=from.z+(end.z-from.z)*t
 e.y=from.y+(world.atlas.height(end.x,end.z)-from.y)*t+sin(3.14159*t)*(blast?.3:3.1)
 e.walk=1
 if(t===1){delete m.cross;m.way=null}
}
// One hand goes the long way round. He stays on the same walkable ground
// as everyone else and can be stopped before he gets behind the watch.
function diversion(c){
 const {call,h}=c
 if(!['gate','flank'].includes(call.tactic))return
 const runner=call.men.find(m=>m.want)
 if(!runner)return
 const a=facing(call.shore,h),gate=c.near().find(b=>b.id===call.target)
 const side=gate&&call.tactic==='gate'?((gate.x-h.x)*cos(a)-(gate.z-h.z)*sin(a)>0?-1:1):1
 const x=cos(a)*side,z=-sin(a)*side
 runner.via=c.feet.stand(h.x+x*14,h.z+z*14,5)
 if(call.tactic==='gate'&&gate){
  const boss=call.men[0]
  boss.via=c.feet.stand(gate.x,gate.z,4)
 }
}
const attacked=call=>call.men.some(m=>m.e.hp<m.hp||m.e.yield||m.e.braced)
function war(world,c,why='fight'){
 const {w}=world,{h,call}=c,now=w.time;if(call.st==='war')return
 if(call.retire)return leave(world,c,'no')
 if(call.st==='talk'&&attacked(call)&&call.stage)call.broken=true
 call.st='war';call.began=now;call.lifted={};call.had={};const s=c.d.stock;for(const k in goods)call.had[k]=k==='gold'?s[k]*.8:s[k]
 const kinds=Object.keys(goods).filter(k=>call.had[k]*share>=1).sort((a,b)=>min(armful,call.had[b]*share)*(b==='gold'?2:1)-min(armful,call.had[a]*share)*(a==='gold'?2:1))
 let i=0;for(const m of call.men){const e=m.e;e.calm=false;e.next=now+.9+random();e.alert=0;if(m!==call.men[0]&&!['vanguard','archer','musketeer'].includes(m.kind)&&!['bugler','medic'].includes(e.special)&&kinds.length){m.want=kinds[i++%kinds.length];const t=c.depot(m.want==='gold'?'ore':m.want);m.goal={x:t.x+(i%3-1)*.6,z:t.z+.35*(i%2)}}}
 // Drop the muster route at the current step, not at its destination.
 for(const q of call.militia)if(!q.dazed){
  const at=whereIs(q,now);delete q.p;delete q.in;q.x=r1(at.x);q.z=r1(at.z)
  c.rouse(q,brawl(world,c,q,call))
 }
 wallRun(c);diversion(c)
 event(world,c,'war',{why,broken:call.broken});tell(world,c)
}
// Back to the boat, with whatever they are holding or without it.
function leave(world,c,why){
 const {call}=c,now=world.w.time;if(call.st==='go'||call.st==='over')return
 for(const q of call.militia)lower(c,q)
 call.st='go';call.why=why;call.gone=now;call.pause=['paid','settle','bluff'].includes(why)?now+4.5:0
 for(const m of call.men){const e=m.e;e.leaving=true;e.wind=0;e.target=0;e.guard=false;if(why!=='full'){drop(world,c,m)}if(!['full','yield'].includes(why))e.calm=true;m.off=why!=='full'}
 if(why==='yield')for(const m of call.men)m.e.calm=m.e.surrendered=true
 tell(world,c)
}
function aboard(world,c,m){
 const {e}=m,l=world.w.province
 m.aboard=true;c.call.home++;l.enemies=l.enemies.filter(o=>o!==e)
 embark(world,c,{id:e.id,i:e.index,hp:e.hp,kind:e.kind,name:e.name,load:m.load,surrendered:e.surrendered||e.yield,disgraced:e.disgraced})
 m.load=null
}
function step(world,c,now){
 const area=world.marches,call=c.call
 if(!call.men.length||call.st==='over'||call.st==='away')return muster(world,c,now)
 defenders(world,c)
 area.yard={feet:c.feet,people:call.people}
 try{return muster(world,c,now)}finally{area.yard=null}
}
function muster(world,c,now){
 const {w}=world,{h,d,call}=c,area=world.marches
 // News from the last camp can reach a boat already on its way.
 if(w.factions[call.faction].gone&&call.st!=='over')return standDown(world,c)
 if(call.ring&&now>=call.ring){call.ring=0;if(!call.rung)ring(world,c)}
 if(call.tryLand&&now>=call.tryLand&&call.st==='sail')return landed(world,c)
 if(['sail','over','away'].includes(call.st))return void(call.st==='over'&&(!d.boat||d.raid.over)&&end(world,c))
 const boss=call.men[0],near=[...area.active.values()].filter(p=>p.hp>0&&!p.down&&!p.swim&&!p.deck&&!area.below?.has(p.id)&&distance(p,h)<130)
 for(const m of call.men)if(!m.fell&&!m.aboard&&m.e.hp<=0){m.fell=true;call.down++;drop(world,c,m);w.province.enemies=w.province.enemies.filter(e=>e!==m.e);tell(world,c)}
 // Somebody would not wait to be spoken to.
 if(call.st==='line'||call.st==='talk'){
  if(attacked(call))return war(world,c,'struck')
  let there=0
  for(const m of call.men){
   const e=m.e;e.walk=0;e.guard=e.id===boss.e.escort
   // Let the pair go first. A guard aims for his captain's shoulder,
   // even when somebody else took the spot marked on the ground.
   if(e.guard){
    if(distance(e,boss.e)>1.85){
     walk(world,c,m,boss.e,2.6,1.25)
     if(distance(e,boss.e)>2.35)continue
    }
   }else{
    if(m!==boss&&boss.e.escort&&now-call.since<1.25)continue
    if(walk(world,c,m,m.spot,m===boss?1.75:1.9)===false)continue
   }
   there++;e.angle=facing(e,m===boss&&near.length?near.reduce((a,b)=>distance(a,e)<distance(b,e)?a:b):h)
  }
  if(call.st==='line'&&(there===call.men.length||now-call.since>30)){call.st='talk';call.until=now+patience*(call.retire?2.2:1);event(world,c,call.retire?'retire':'land',{men:call.size});tell(world,c)}
  if(call.st==='talk'&&now>call.until){if(call.retire)leave(world,c,'later');else war(world,c,'impatient')}
  return
 }
 if(call.st==='war'){
  const guard=boss.e.escort&&call.men.find(m=>m.e.id===boss.e.escort&&ashore(m))
  if(!guard&&boss.e.escort){delete boss.e.escort;tell(world,c)}
  if(boss.e.yield){
   // A fresh shield can hold the crew together. A stagger is enough
   // to break the line, even if the guard could still take another hit.
   if(!guard||guard.e.hp<=guard.e.full*.5||guard.e.stun>now){
    event(world,c,'yield')
    return leave(world,c,'yield')
   }
   if(!call.rally){
    call.rally=true
    Object.assign(boss.e,{calm:true,guard:false,wind:0,target:0,walk:0})
    event(world,c,'rally');tell(world,c)
   }
  }
  if(call.men.every(m=>m.fell||m.aboard))return leave(world,c,'full')
  if(now-call.began>enough||!call.men.some(m=>ashore(m)&&m.want&&!m.done))return leave(world,c,'full')
  const busy=new Map();for(const m of call.men)if(ashore(m)&&m.on)busy.set(m.on,(busy.get(m.on)||0)+1)
  if(area.combat&&near.length)for(const {q,t,hit} of visitingWatch(world,c,now)){
   const m=targets(call).find(o=>distance(t,o.e)<=hit.range&&visible(area,t,o.e))
   if(!m||!useRound(world,c,q,hit))continue
   const e=m.e,from={x:t.x,y:t.y+1.45,z:t.z},ally={id:0,ally:true,skills:{fighting:0}}
   q.ready=now+hit.reload+(hit.kind==='melee'?.55:.72)
   if(hit.kind==='melee')area.strike(e,ally,hit.damage)
   else{
    cover(area,ally,from,{x:e.x,y:e.y+1.12,z:e.z},hit.damage)
    if(hit.kind==='firearm')world.emit({type:'combat',shore:true,kind:'report',id:0,gun:hit.weapon,at:from,yaw:-facing(t,e),pitch:0})
   }
  }
  const aid=call.aid
  if(aid&&(w.factions[aid.faction].gone||!council(w,h,aid.faction)?.ally)){
   delete call.aid;tell(world,c)
  }else if(aid&&area.combat&&now>=(aid.shot||0)){
   // Like the tower bow, this is a real shot. A wall will stop it.
   const m=targets(call).find(o=>distance(aid,o.e)<30&&visible(area,aid,o.e))
   if(m){
    const e=m.e
    aid.angle=facing(aid,e);aid.shot=now+4
    cover(area,{id:0,ally:true},{x:aid.x,y:aid.y+1.45,z:aid.z},{x:e.x,y:e.y+1.1,z:e.z},12)
    tell(world,c)
   }else aid.shot=now+.7
  }
  if(area.combat&&call.aloft&&near.length&&now>(call.shot||0)){
   const m=targets(call).sort((a,b)=>distance(a.e,h)-distance(b.e,h))[0]
   const towers=c.near()
   // Several people may share a platform. Give the issued gun the
   // first shot and keep the tower's own bow with its other lookout.
   for(const [q,b] of [...call.aloft].sort(([l],[r])=>!!armed(r)-!!armed(l))){
    if(!m||!towers.includes(b))continue
    const kit=armed(q)&&fighterKit(q,d.stock)
    if(kit&&!isShot(kit)){
     call.aloft.delete(q);delete q.in
     call.watch.get(q).post=b
     call.militia.push(q);c.rouse(q,brawl(world,c,q,call));tell(world,c)
     continue
    }
    if(distance(b,m.e)>(kit?.range||44)||kit&&!useRound(world,c,q,kit))continue
    const a=atan2(m.e.x-b.x,m.e.z-b.z),from={x:b.x+3.4*sin(a),y:b.y+8.4,z:b.z+3.4*cos(a)}
    cover(area,{id:0,ally:true},from,{x:m.e.x+(random()-.5)*.5,y:m.e.y+1.1,z:m.e.z+(random()-.5)*.5},kit?.damage||15)
    if(kit?.kind==='firearm')world.emit({type:'combat',shore:true,kind:'report',id:0,gun:kit.weapon,at:from,yaw:-facing(b,m.e),pitch:0})
    call.watch.get(q).fought=true;call.shot=now+(kit?.reload||3.3)
    break
   }
  }
  for(const m of call.men){
   if(!ashore(m)||m.e.yield||m.e.stun>now)continue
   const e=m.e;e.walk=0;if(m.load&&e.hp<m.hp-14){drop(world,c,m);m.done=false}
   m.hp=e.hp
   if(m.cross){climb(world,m,now);continue}
   if(m.wall&&crossWall(world,c,m,now))continue
   // Let the shield take the first rush. A defender can draw the guard
   // away or stun him and get a clear cut before the envoy joins in.
   if(m===boss&&guard&&now-call.began<5&&!e.wind&&!near.some(p=>distance(e,p)<2.5)&&!call.people.some(p=>distance(e,p)<2.2)){
    e.target=0;e.walk=0;e.guard=false
    if(near.length)e.angle=facing(e,near[0])
    continue
   }
   // Finish a committed blow even if a player has just stepped in.
   if(m.victim){if(e.wind&&scuffle(world,c,m,now))continue;m.victim=null}
   if(m.via){
    if(!(e.sore>now)&&walk(world,c,m,m.via,3.1)===false)continue
    delete m.via;m.way=null
   }
   if((e.special==='medic'||e.special==='bugler')&&support(area,e,near[0],call.men.filter(ashore).map(o=>o.e),outlawOps))continue
   const foe=near.filter(p=>distance(p,e)<(m.load?2.5:e.sore>now?17:e.gun?21:m===boss||!m.want?14:7.5)&&(m.on===p.id||m===boss||e.sore>now||distance(p,e)<2.5||(busy.get(p.id)||0)<2)&&(e.target===p.id||visible(area,e,p))).sort((a,b)=>distance(a,e)-distance(b,e))[0]
   if(!e.wind&&(!foe||distance(e,foe)>2.5)&&scuffle(world,c,m,now))continue
   if(foe&&!e.wind&&distance(foe,e)>2.4&&!e.gun&&e.kind!=='archer'&&!c.feet.clear(e.x,e.z,foe.x,foe.z)){
    e.walk=0
    if(walk(world,c,m,foe,3.3,1.4)===false)continue
   }
   if(foe&&(foe.id===e.target||distance(foe,e)<(e.gun?18:9.2))){if(m.on!==foe.id){m.on=foe.id;busy.set(foe.id,(busy.get(foe.id)||0)+1)}m.way=null;m.victim=null;fight(area,e,{x:e.x,z:e.z,still:true},[foe]);continue}
   m.on=0;if(e.target){e.target=0;e.wind=0}
   e.walk=0;e.guard=false
   if(foe){if(walk(world,c,m,foe,3)===null)m.way=null;continue}
   if(m.load){if(walk(world,c,m,call.shore,2.75,2.6)!==false)aboard(world,c,m),m.done=true,tell(world,c);continue}
   if(m.want&&!m.done){
    if(m.fill){if(now<m.fill){e.angle=facing(e,m.goal);continue}m.fill=0;if(!carry(world,c,m)){m.done=true;m.want='';}else tell(world,c);continue}
    const at=walk(world,c,m,m.goal,2.9,1);if(at)m.fill=now+filling;else if(at===null){m.done=true;m.want='';if(!call.shut){call.shut=true;event(world,c,'shut')}}
    continue
   }
   // Nothing to carry: stand about near the store and look large.
   const post=m.post??=c.feet.stand(h.x+(m===boss?3:-3)+random()*2,h.z+4+random()*3,6)||h
   if(walk(world,c,m,post,2.3,1.4)!==false)e.angle=facing(e,m.gaze??=call.shore)
  }
  return
 }
 // On the way out. A receipt takes a moment to write.
 if(now<call.pause)return
 let left=0
 for(const m of call.men){
  if(!ashore(m))continue
  const e=m.e;left++;if(e.stun>now)continue
  if(m.load&&e.hp<m.hp-6)drop(world,c,m)
  m.hp=e.hp;e.walk=0
  const at=walk(world,c,m,call.shore,call.why==='yield'?3.6:m.load?2.75:call.why==='full'?3.3:2.2,2.6)
  if(at||at===null||now-call.gone>70)aboard(world,c,m)
 }
 if(!left)away(world,c)
}
// Everybody is in the boat. Whatever they have with them is theirs when they are
// out of sight, and not before.
function away(world,c){
 const {call}=c,men=crewAfloat(world,c)?.men.filter(m=>m.hp>0)||[],got=sum(men),rich=Object.keys(got).length>0
 if(!men.length&&c.d.boat)leaveBoat(world,c)
 if(!c.d.boat||!men.length)return finish(world,c)
 delete c.d.sacks
 pushOff(world,c,men,(why,left)=>{
  if(c.call!==call||call.st!=='away')return
  call.got=left;call.down+=men.filter(m=>m.fell).length;call.home=men.filter(m=>m.hp>0).length;call.why=why==='away'?'full':'spilt';finish(world,c)
 })
 if(!rich)return finish(world,c)
 log(world,c,'The boat left with '+listed(got)+'. There was still time to catch it.','thieves')
 call.st='away';event(world,c,'away',{took:listed(got)});tell(world,c)
}
// A settler with a pan is in the way, and gets out of it sitting down.
function scuffle(world,c,m,now){
 const e=m.e,{call}=c;let q=m.victim
 if(e.wind){
  if(now<e.wind)return true
  e.wind=0;e.swung=now;m.rest=now+2.6+random()*1.4;const at=call.places.get(q);if(at&&!q.dazed&&hypot(at.x-e.x,at.z-e.z)<2.6){
   if(random()>=fighterKit(q,c.d.stock).guard)fallBack(world,c,q,at,e)
   world.emit({type:'combat',shore:true,kind:'block',id:0,enemy:e.id,at:{x:at.x,y:e.y+1.3,z:at.z}})}
  m.victim=null;return true
 }
 if(now<(m.rest||0))return false
 q=call.militia.find(q=>{if(q.dazed||q.in)return false;const at=call.places.get(q);return at&&hypot(at.x-e.x,at.z-e.z)<2.2&&visible(world.marches,e,{...at,y:c.feet.at(at.x,at.z).y})});if(!q)return false
 m.victim=q;e.walk=0;e.move='cut';e.duration=.85;e.wind=now+.85;e.angle=facing(e,call.places.get(q));return true
}

// ---- How it came out -------------------------------------------------------
function flag(d){d.flags=min(flagsMost,(d.flags||0)+1)}
function finish(world,c){
 const {w}=world,{h,d,call}=c,now=w.time,r=d.raid,lost=Object.values(call.got).reduce((a,b)=>a+b,0)
 if(call.st==='over')return
 if(call.testing)return standDown(world,c)
 const company=factions[call.faction].name,grubb=call.faction==='grubb',ties=call.ties,s=w.factions[call.faction]
 delete d.sacks
 const why=call.why,ev=why==='full'?lost?call.down?'some':'lost':'won':why==='yield'?'won':why;let gold=0
 const all=(n,text)=>{for(const q of d.folk)lift(c,q,n,text,now)},won=['won','bluff','sunk','spilt'].includes(ev)
 if(won){
  if(grubb)r.won++
  ties.step=min(6,call.stage+1)
  s.men=max(0,s.men-max(1,call.down))
  if(call.stage===6&&call.men[0]?.e.yield){
   ties.truce=max(ties.truce||0,now+DAY*6);ties.step=0;s.beaten=true
   world.msg(factions[call.faction].leader+(call.men[0].e.hp>0?' surrendered at ':' fell at ')+h.name+'. The camps have lost their reinforcements.','victory')
  }
  flag(d);gold=call.broken?0:ev==='bluff'?6:8+4*call.size;if(gold)give(store(w,c.h),{gold});all(ev==='bluff'?10:15,'We saw off the raiders')}
 if(won&&lost){d.loot??={};for(const k in call.got)d.loot[k]=(d.loot[k]||0)+call.got[k]}
 if(ev==='won')log(world,c,company+' came for the store and went home without it.'+(call.down?' '+(call.down===1?'One of them':call.down+' of them')+' went home lying down.':'')+(call.broken?' We broke parley. They kept the purse.':' They left the flag.'),'flag')
 if(ev==='bluff')log(world,c,company+' came for the store, counted us, and went home. They left the flag.','flag')
 if(ev==='sunk')log(world,c,company+' got as far as the bar. Their boat is still down there. Somebody swam out for the flag.','flag')
 if(ev==='spilt')log(world,c,company+' got as far as open water with our things, and no further.','flag')
 if(ev==='paid'){rewarded(world,h,call.faction,ties);all(-4,'We paid them to go away');log(world,c,'We paid '+company+' '+crowns(call.price)+' to go away.'+(grubb?' He wrote a receipt.':''),'thieves')}
 if(ev==='peace'){ties.truce=max(ties.truce||0,now+DAY);log(world,c,company+' agreed to a day of peace.','flag')}
 if(lost){s.stores=min(100,s.stores+lost);ties.step=max(0,call.stage-1)}
 if(ev==='settle'){r.over=1;all(2,'No more raiders');log(world,c,h.name+' is in the back of Grubb’s book now, with the lighthouses and the nuns.','flag')}
 if(ev==='some'||ev==='lost'){all(ev==='some'?1:-7,ev==='some'?'We gave them a fight':'They emptied the store');d.loot??={};for(const k in call.got)d.loot[k]=(d.loot[k]||0)+call.got[k];log(world,c,company+' went off with '+listed(call.got)+'.'+(call.down?' '+(call.down===1?'One of them':call.down+' of them')+' will be feeling it for a week.':''),'thieves')}
 if(ev==='no'){r.over=1;log(world,c,'Grubb asked for a bed, and was told no. He rowed off standing up.','thieves')}
 if(grubb&&ev!=='no'&&ev!=='later'&&ev!=='took')r.n++
 call.good=ev!=='lost';call.st='over'
 const thanks=[]
 for(const [q,watch] of call.watch||[]){
  lower(c,q)
  if(!watch.hurt&&!watch.fought)continue
  thanks.push(q)
  lift(c,q,3,'The town thanked me',now)
 }
 if(thanks.length){
  const names=thanks.map(q=>q.n)
  log(world,c,'The town thanked '+names.join(', ')+' for standing watch.','flag')
  const voice=thanks.find(q=>!q.dazed&&!q.in)
  if(won&&voice)c.cry(voice,'gone')
 }
 // He stays, and the borrowed boat is somebody else’s trouble.
 if(ev==='took')leaveBoat(world,c)
 if(!r.over||!grubb)later(d,now,ev==='paid'&&greedy(call.faction)?.55:ev==='later'?.3:won&&call.stage<6?.65:1)
 event(world,c,ev,{took:lost?listed(call.got):'',down:call.down,men:call.size,gold,thanks:thanks[0]?.n,broken:call.broken,won:r.won,flags:d.flags||0});tellState(world,c);tell(world,c)
}
function end(world,c){c.call=null;tell(world,c)}
// Everybody who could have done anything about it has gone home. So does he, and
// he puts back whatever they were carrying.
export function standDown(world,c){
 const {w}=world,{h,d,call}=c
 delete d.sacks
 for(const q of call.militia)lower(c,q)
 giveBack(world,c)
 if(call.st!=='away'&&call.st!=='over')for(const m of call.men||[])if(m.load)deliver(w,h,m.load)
 sweep(world,h);if(d.boat?.k==='raid'){d.boat=null;world.emit({type:'hold',op:'boat',id:h.id,boat:null})}
 later(d,w.time);end(world,c)
}
// Whatever was still standing about when the server went down.
export function sweep(world,h){const l=world.w.province;l.enemies=(l.enemies||[]).filter(e=>e.group!=='raid:'+h.id)}

// ---- A ball through the bottom ---------------------------------------------
// From a ship or the gun on the shore. She is a small boat, and it is a large ball.
export function struckRaid(world,firer,ball){
 for(const s of getaways(world)){
  if(ball.battery&&!s.crew||hypot(s.x-ball.x,s.z-ball.z)>5.2)continue
  return hurtBoat(world,firer,{s,x:ball.x,y:.5,z:ball.z},hull.L*9,{ball:true})
 }
 return false
}

// ---- What is said to him ---------------------------------------------------
export function raidAction(world,p,c,a){
 const {w}=world,{h,d,call}=c,now=w.time,q=p.travel,boss=call?.men?.[0]?.e;if(call?.k!=='raid'||call.st!=='talk'||!q||!boss||distance(q,boss)>7)return
 const say=(ev,o={})=>event(world,c,ev,{by:p.id,only:p.id,...o})
 if(attacked(call))return war(world,c,'struck')
 if(a.say==='hear'){call.until=max(call.until,now+50);return}
 if(call.retire){
  if(a.say==='no'){leave(world,c,'no')}
  if(a.say==='take'){
   const m=call.men[0];m.aboard=true;w.province.enemies=w.province.enemies.filter(e=>e!==m.e)
   c.arrive(1,m.e);const s=d.folk.at(-1);Object.assign(s,{n:'Septimus Grubb',k:'brute',t:'old',grubb:1});c.dirty.add(s);d.raid.over=1
   log(world,c,'Septimus Grubb, formerly of '+factions.grubb.name+', has moved in. He asked where we keep the ledger.','came');for(const o of d.folk)lift(c,o,8,'Grubb is one of us now',now)
   call.why='took';call.st='go';finish(world,c)
  }
  return
 }
 if(a.say==='peace')return leave(world,c,'peace')
 if(a.say==='fight')return war(world,c,'fight')
 if(a.say==='pay'||a.say==='settle'){
  if(a.say==='settle'&&call.faction!=='grubb')return
  const n=a.say==='pay'?call.price:call.settle;if(c.d.stock.gold<n)return
  if(!pay(store(w,c.h),{gold:n}))return
  say('said',{k:a.say==='pay'?'paid':'settle'});return leave(world,c,a.say==='pay'?'paid':'settle')
 }
 if(a.say==='count'){
  const o={souls:d.folk.length,towers:manned(c).length,players:reachable(world,h,60).length,dog:d.gifts?.includes('dog')?1:0},ok=strength(o)>=needed(call.size)
  say('counted',{ok,men:call.size,souls:o.souls,towers:o.towers});if(ok)leave(world,c,'bluff');else call.until=now+20
 }
}
