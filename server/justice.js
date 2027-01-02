import {learn} from '../shared/growth.js'
import {practice} from '../shared/life.js'
import {patrolTip} from './patrols.js'
import {district} from '../shared/streets.js'
import {crowns} from '../shared/purse.js'
import {siteById,reachMark} from '../shared/sites.js'
import {house} from '../shared/driftingHouse.js'
import {meeting} from '../shared/rook.js'
import {rookReach} from '../shared/firstFire.js'
import {bowLike} from '../shared/weapons.js'
import {founders} from '../shared/peoples.js'
import {band} from '../shared/regard.js'
import {announce,bladeNear} from './blade.js'
import {ballImpact} from '../shared/ballImpact.js'
import {roadTargets} from './wayfarers.js'
import {walkDog} from '../shared/dogWalk.js'
import {dogs} from '../shared/dogs.js'
import {inShop,openShop,shopPoint} from '../shared/shops.js'
import {books} from './shops.js'
import {meet,timber,inArc} from './sword.js'
import {streetTime} from '../shared/rounds.js'
import {absent,child,women} from '../shared/citizens.js'
import {muster,reinforce,ride} from './relief.js'
import {passingWatch,track,waves,rankOf,ring,searchSpot,shotNear,pointTo} from './pursuit.js'
import {reaction,recoil,interrupt} from './reactions.js'
import {interruptEating} from './kit.js'
import {paidOff,recordOffence,tickReputation,pauseWarrant,escalate} from './reputation.js'
import {leaveLoot} from './loot.js'
import {soak,damageShare} from '../shared/armour.js'
import {isGun} from '../shared/arms.js'
import {isNight} from '../shared/talk.js'
import {rankOf as orderRank} from '../shared/orders.js'
import {pay as debit} from './goods.js'
import {noticeWeapon,frighten,peopleNear,witnesses,harm,warnSpell,streetPeople,neighbours,tickCitizens,survey} from './citizens.js'
import {DAY} from '../shared/holds.js'
import {bearingIce} from '../shared/ice.js'
import {refuge} from '../shared/encounters.js'
import {atOffice,watchDesk,bribePrice,pastChain,territory,armed,watchHp,watches,watchCalls,sentence,charges,decisionTime,arrestMoveTime} from '../shared/justice.js'
import {holdTool} from '../shared/kit.js'
import {townAt,walkable,inDig} from '../shared/lakeside.js'
import {placeAt,precinct,lawAt,wardWatch} from '../shared/lawPlaces.js'
import {byRoad} from '../shared/marches.js'
import {distance} from '../shared/rules.js'
import {duelRules} from '../shared/duel.js'
import {windUp,blows} from '../shared/combat.js'
import {resetCombat,visible,readGuard,stung,riposte} from './combat.js'
import {leaveAngling} from './angling.js'

const {abs,min,max,hypot,sin,cos,atan2}=Math
const facing=(a,b)=>atan2(a.x-b.x,a.z-b.z)
const point=(a,up=0)=>({x:a.x,y:a.y+up,z:a.z})
const active=(w,p)=>p?.travel&&!p.flight&&!p.soar&&w.active.get(p.id)===p&&p.hp>0
const held=(w,p)=>p.justice?.until>w.w.time

export function justiceBlocked(w,p,a){
 if(!p.travel)return false
 const j=p.justice
 if(held(w,p)){
  if(a.type==='belt')return false
  if(a.type==='fleet')w.msg('Cannot send for a ship while in custody.','',p.id)
  if(a.type==='expedition'&&a.op==='move'&&a.tool==='hands')holdTool(p,'hands')
  return true
 }
 if(a.type!=='market'&&a.type!=='angling')return false
 const drawn=armed(p)&&!!jurisdiction(w,p.travel)
 if(a.type==='market'&&a.hold===undefined&&a.op!=='look'&&(j?.level||drawn)){
  w.msg(j.level?'Clear your warrant with the watch first.':'Stow your weapon before speaking.','',p.id)
  return true
 }
 if(a.type==='angling'&&(drawn||j?.level&&jurisdiction(w,p.travel))&&a.op!=='stop')return true
 return false
}

// A second pair of hands can lift the bar or settle the exact fine quoted.
// Never debit a stale offer after the charge or the sentence has changed.
function help(w,p,a){
 const other=w.active.get(a.id),no=text=>w.msg(text,'',p.id)
 if(!active(w,p)||held(w,p)||other===p||!active(w,other))return
 const d=jurisdiction(w,other.travel),j=other.justice
 if(!d||jurisdiction(w,p.travel)!==d||distance(p.travel,other.travel)>4||abs(p.travel.y-other.travel.y)>2)return no('Stand beside '+other.name+' in town.')
 if(a.op==='free'){
  if(!held(w,other)||!j.boards||a.until!==j.until)return no('That sentence has ended.')
  j.until=w.w.time;j.duration=0;other.walkAt=w.w.time
  release(w,other)
  w.msg(p.name+' freed you from the stocks.','success',other.id)
  return w.msg('You freed '+other.name+'.','success',p.id)
 }
 if(j?.level===6)return no('Six copies. A purse cannot call them back.')
 if(!j?.fine||held(w,other)||a.fine!==j.fine)return no('The fine has changed. Check it again.')
 if(!(p.gold>=j.fine))return no('You need '+crowns(j.fine)+' to pay this fine.')
 debit(p,{gold:j.fine});settle(w,other,d,'pay')
 w.msg('You paid '+crowns(j.fine)+' for '+other.name+'.','coin',p.id)
 w.msg(p.name+' paid your fine.','',other.id)
}
function greet(w,p,key){
 if(!active(w,p)||held(w,p)||typeof key!=='string')return
 if(key==='road.rook'){
  const m=meeting(w.atlas,p,p.travel,rookReach)
  if(m&&abs(p.travel.y-m.at.y)<1.6)(p.rook??=[]).push(m.visit.place)
  return
 }
 const d=jurisdiction(w,p.travel),law=w.w.province.justice,now=w.w.time
 if(law.flights?.[key])return
 const prev=law.stops?.[key]
 if(prev?.until>now&&(prev.by!==p.id||prev.until>now+2))return
 // The client keeps a speaker in place while reading, even as an alarm ends.
 if(prev?.until>now&&distance(prev,p.travel)<=4.2&&abs(prev.y-p.travel.y)<=1.6&&!absent(w.w,key)){
  prev.until=now+5
  return
 }
 const t=peopleNear(w,p.travel,4.2).find(t=>t.key===key)
 if(!t||!(d&&!d.precinct?t.walk||t.index<d.npc.length+d.paths.length:t.walk&&!key.startsWith('worker.'))||distance(t,p.travel)>4.2||abs(t.y-p.travel.y)>1.6)return
 if(d&&['docker','sailor','deckhand'].includes(t.as))patrolTip(w,p,t.name||'Quayside')
 const a=atan2(t.x-p.travel.x,t.z-p.travel.z)+(d?.yaw||0)
 if(prev?.until>now){prev.until=now+5;return}
 learn(w,p,'speech',practice.talk,key)
 const resume=streetTime(law,key,now)
 // A frightened speaker can be several metres from their usual round.
 // Remember the position checked here for the duration of this conversation.
 ;(law.stops??={})[key]={at:now,until:now+5,resume,by:p.id,a,x:t.x,y:t.y,z:t.z}
}
export function justiceAction(w,p,a){
 if(a?.op==='clock'&&Number.isFinite(a.sent))return w.emit({type:'clock',only:p.id,sent:a.sent})
 if(a?.op==='greet')return greet(w,p,a.key)
 if(a?.op==='free'||a?.op==='cover')return help(w,p,a)
 const j=p.justice,q=p.travel
 if(!active(w,p)||!j||held(w,p)||p.down)return
 if(a.op==='shroud')return buryName(w,p,a)
 if(!j.level&&!j.fine)return
 const op=a?.op,t=j.towns?.[j.port],six=j.level===6
 if(!['pay','surrender','bribe','alias','burn','deed','copy'].includes(op))return
 const say=text=>w.msg(text,'',p.id)
 const town=jurisdiction(w,q,op==='pay'&&!q.swim&&!q.row?watchMargin:0)||!q.swim&&[...w.watch.posts.values()].find(post=>post.hunts.has(p.id)&&post.guards.some(g=>g.hp&&g.target===p.id&&distance(g,q)<16))?.d
 if(!town||q.row||q.swim||q.deck)return say('Go ashore at the watch.')
 if(a.receipt&&(a.port!==j.port||!matches(t,a)))return say('The entry changed. Read it again.')
 if(!six&&t?.region&&territory(q).id!==t.region)return say('That watch has no claim here.')
 if(op==='surrender'){
  if(j.level)settle(w,p,town,op)
  return
 }
 if(op==='pay'){
  if(six)return say('Six copies. Get a captain’s word or a false name first.')
  if(!(p.gold>=j.fine))return say('Short of coin? Surrender to serve your sentence.')
  debit(p,{gold:j.fine})
  return settle(w,p,town,op)
 }
 if(!t?.fine||!j.level||a.port!==j.port||a.fine!==t.fine||a.level!==t.level)return say('The entry changed. Read it again.')
 if(armed(p))return say('Put the weapon away first.')
 if(op==='bribe'){
  if(six)return say('No one hand can take back six copies.')
  if(!postOf(w,town)?.guards.some(g=>g.hp&&distance(q,g)<5&&clear(town,q,g))&&!atOffice(q,town))return say('Find a watchman or the harbour office.')
  const price=bribePrice(j)
  if(p.gold<price)return say('You need '+crowns(price)+'.')
  debit(p,{gold:price})
 }else if(op==='deed'){
  if(!t.word||six)return say('Bring a captain’s word to the watch.')
 }else if(op==='alias'){
  if(!orderRank(p,'shoalwalkers')&&!orderRank(p,'redwake'))return say('Join the Shoalwalkers or Redwake first.')
  if(!isNight(w.w.time))return say('The false clerk works at night.')
  if(six){
   t.alias=true
   return say('False name entered. Burn the original where it was written.')
  }
 }else{
  if(!isNight(w.w.time))return say('Wait for the night watch.')
  const at=watchDesk(town)
  if(!at||distance(q,at)>5||abs(q.y-at.y)>3)return say('Stand by the watch post.')
  if(op==='copy'){
   if(!six||territory(q).id===t.region)return say('Find a copy at another landing.')
   t.copy=true
   return say('You have the seal. Burn the original where it was written.')
  }
  if(six&&(!t.word&&!t.alias&&!t.copy||territory(q).id!==t.region))return say('Bring a seal, a false name or a captain’s word to the issuing watch.')
 }
 const text={burn:'The page curls up. The watch calls off the hunt.',alias:'A new name in the book. The watch stands down.',deed:'A life for a debt. The watch grants a pardon.',bribe:'The watchman pockets the fine and strikes your name.'}
 settle(w,p,town,op,text[op])
}

function matches(t,a){
 return t?.fine>0&&t.fine===a.fine&&t.level===a.level&&t.last===a.last
}

// Hem can bury the name on a distant landing's papers even in daylight.
// Check the moving deck itself. An invitation or a waypoint is not proof.
function buryName(w,p,a){
 const j=p.justice,q=p.travel,t=j.towns?.[a.port],say=text=>w.msg(text,'',p.id)
 if(!matches(t,a)||!t.level||t.alias)return say('That page has changed.')
 if(!orderRank(p,'redwake')||armed(p)||q.swim||q.deck||q.row||q.ride)return say('Come to Hem empty-handed as a member of Redwake.')
 const site=siteById.get(house),hem=site.marks.find(m=>m.personId==='hem')
 if(!hem||absent(w.w,house+'.hem')||!reachMark(q,site,hem,4.2,w.w.time,w.w))return say('Speak to Hem on the Drifting House.')
 if(t.level===6){
  t.alias=true
  return say('Hem seals the empty box. Burn the original at the issuing watch by night.')
 }
 const text='Hem ties the last knot. Your name goes over the side.'
 if(j.port!==a.port){
  paidOff({towns:j.towns,port:a.port})
  return say(text)
 }
 settle(w,p,district(w.atlas,w.atlas.ports.find(o=>o.id===t.region)),'alias',text)
}

// The edge of the surveyed streets, not the much larger map discovery
// radius. Several outlaw camps are inside that discovery circle.
const watchMargin=33
export function jurisdiction(w,q,margin=0){
 if(!margin&&q.swim||q.deck||inDig(w.atlas,q,2.6))return null
 const d=townAt(w.atlas,q.x,q.z)
 if(d&&distance(q,byRoad.get('road-'+d.port.id))>=48){
  const {x,z}=d.local(q.x,q.z)
  if((margin||d.reserved(q.x,q.z))&&z<=d.tip+5+margin&&z>=d.watchBack-margin&&abs(x)<=max(d.q,d.r)+8+margin)return d
 }
 if(d?.reserved(q.x,q.z))return null
 const place=placeAt(q.x,q.z,margin)
 if(place)return precinct(w.atlas,place)
 return wardWatch(w.atlas,q.x,q.z,margin)
}
const postOf=(w,d)=>w.watch.posts.get(d.key||d.port.id)

function beginGrab(w,post,g,p,now,until=now+arrestMoveTime){
 const j=p.justice
 j.grab={by:g.id,at:now,until}
 g.move='arrest';g.wind=until;g.duration=max(.1,until-now);g.block=false;g.target=p.id
 callWatch(w,p,'arrest',null,post.d.port.id)
 w.msg('Watch closing in to arrest. Dodge (V) or pull away to break free.','toll',p.id)
}
export function breakFree(w,target){
 const p=w?.active?.get(target?.id)||target,j=p?.justice,now=w?.w?.time||0
 if(!j?.grab)return false
 const by=j.grab.by
 j.grab=null;j.arrest=0;j.grabCool=now+3.2
 for(const post of w.watch.posts.values())for(const g of post.guards)if(g.id===by){
  g.wind=0;g.move=null;g.stun=max(g.stun||0,now+1.4);g.next=max(g.next||0,now+1.7)
 }
 w.msg('Broke free of the watch!','page',p.id)
 return true
}
export function watchArrest(w,p,port){
 const d=district(w.atlas,port)
 delete p.yardFrom
 p.travel={...d.spawn,pitch:0,steps:0};p.atYard=false;p.district=port.id
 settle(w,p,d,'caught')
 const t=Object.values(p.justice.towns||{}).find(t=>t.level===6)
 if(t)t.nextSail=w.w.time+180
}
function settle(w,p,d,how,message){
 const now=w.w.time,j=p.justice,paid=how==='pay'
 const duration=paid||message?0:sentence(j.level)+(how==='caught'?3:0)
 resetCombat(w.marches,p)
 leaveAngling(w,p)
 holdTool(p,'hands')
 const copies=duration&&j.level===6
 p.justice={...(copies?{towns:j.towns}:paidOff(j)),level:0,fine:0,port:d.port.id,until:now+duration,duration,
  record:j.record,last:j.charge,settled:now,how,town:d.port.name,assessed:j.fine}
 if(duration)callWatch(w,p,'arrest')
 if(duration&&d.boards){
  // Out into the square with them, and their neck through the plank.
  const b=d.boards,q=p.travel;Object.assign(q,{x:b.x+.5*sin(b.yaw),z:b.z-.5*cos(b.yaw),y:b.y,yaw:b.yaw+Math.PI,pitch:-.04,swim:false,depth:0,deck:undefined})
  p.justice.boards=true
 }
 for(const post of w.watch.posts.values())for(const g of post.guards){
  if(g.target===p.id)standDown(g)
 }
 if(duration){
  p.walkAt=now+duration;p.walkCredit=0
  // Cancel client prediction, including any dodge still in progress.
  w.emit({type:'expedition',only:p.id,travel:p.travel,district:p.district,atYard:false})
 }
 w.msg(message||copies&&'Six copies remain. Your sentence buys time.'||(paid?'Warrant cleared  ·  '+crowns(j.fine)+' paid':
  how==='caught'?'Taken to the stocks  ·  Your gear is safe':'Surrender accepted  ·  Nothing to pay'),paid?'coin':'toll',p.id)
}
// Let out at the back, where there is room to stretch.
function release(w,p){
 delete p.justice.boards
 p.hp=max(p.hp,60);if(p.ills?.bleeding)delete p.ills.bleeding
 const d=lawAt(w.atlas,p.travel.x,p.travel.z),b=d?.boards;if(!b)return
 for(const r of [1.3,1.8,2.4])for(let i=0;i<12;i++){
  const a=b.yaw+(i%2?-1:1)*Math.ceil(i/2)*Math.PI/6,x=b.x+r*sin(a),z=b.z-r*cos(a)
  if(d.blocked(x,z)||abs(d.ground(x,z)-b.y)>.4)continue
  Object.assign(p.travel,{x,z,y:d.ground(x,z),pitch:-.05})
  w.emit({type:'expedition',only:p.id,travel:p.travel,district:p.district,atYard:false});return
 }
}
// A single speaking turn for the watch. Even a fresh relief party
// remembers what was said by the last one.
export function callWatch(w,p,event,preferred,port=p.justice.port){
 const now=w.w.time,j=p.justice,radio=w.watch
 if(radio.nextVoice>now&&(radio.owner!==p.id||radio.port===port||radio.speaker===j))return false
 const recent=radio.recent??=new Map(),list=watchCalls[event]
 let text=preferred
 if(!text||recent.get(text)>now){
  if(!list)return false
  const first=Math.floor(Math.random()*list.length)
  text=null
  for(let i=0;i<list.length;i++){
   const line=list[(i+first)%list.length]
   if(!(recent.get(line)>now)){text=line;break}
  }
 }
 if(!text)return false
 recent.set(text,now+210)
 j.line=text;j.voicePort=port;j.sayAt=now;j.silence=now+3.4
 radio.speaker=j;radio.owner=p.id;radio.port=port;radio.nextVoice=now+4.8+Math.random()*1.6
 return true
}
function charge(w,p,d,crime){
 const now=w.w.time,id=d.port.id,j=p.justice??={level:0,fine:0}
 const violent=crime==='robbery'||crime==='assault'||crime==='resist'
 // A single heavy swing can touch two bodies. Bound escalation to one
 // count for that swing and never replace a violent offence with a lesser one.
 if(j.offenseAt===now&&j.level>=2)return
 if(!violent){
  if(j.level)return
  const post=postOf(w,d)
  if(!post?.guards.some(g=>g.hp&&distance(g,p.travel)<45&&sight(post,g,p.travel))&&
    !post?.targets.some(t=>t.hp!==0&&!t.friend&&distance(t,p.travel)<26&&clear(d,t,p.travel)))return
 }
 const first=!j.level
 // Scuffling with the watch is still two stars, however long it lasts. Put one
 // of them down and it is something else: see escalate.
 const stars=!violent?max(j.level||0,1):max(j.level||0,crime==='resist'?2:min(3,max(2,(j.level||0)+1)))
 const debt=recordOffence(w,p,id,crime,violent?crime==='resist'?10:8:3,violent?min(3,stars):1)
 if(!debt)return
 j.record=(j.record||0)+1
 j.warning=false;j.pursuit=true;j.heat=0
 j.seen=now
 j.grace=first?now+(violent?2.6:6):min(j.grace,now+.55)
 j.shock=now+(violent?6:2.5)
 if(first||!j.silence||now>=j.silence){
  callWatch(w,p,'start',violent?watches[id].alarm:'That was your last warning. Stand down and answer the charge!')
  if(first)w.msg(charges[crime]+'  ·  Warrant issued in '+d.port.name,'toll',p.id)
 }
 if(p.fishing)leaveAngling(w,p)
}
// Only the person who saw it (a purser, a customs hand or a witness at
// the door) calls this. A second hail is still the same search.
export function wanted(w,p,n,crime){
 if(!p)return
 if(w.active.get(p.id)!==p){
  // A search can finish with a relief helmsman. The warrant still
  // belongs to the captain whose pack and cargo were inspected.
  if(crime!=='smuggling'||p.ship?.id!==p.id||![...w.active.values()].some(q=>q.ship===p.ship))return
 }
 const now=w.w.time,j=p.justice??={level:0,fine:0}
 const at=p.travel||p.ship,port=(p.travel&&lawAt(w.atlas,at.x,at.z)?.port||territory(at)).id
 if(j.port===port&&j.level>=n&&j.offenseAt>now-90)return
 if(!recordOffence(w,p,port,crime,n>1?15:5,n))return
 j.record=(j.record||0)+1;j.warning=false;j.heat=0
 w.msg(charges[crime]+'  ·  '+watches[j.port].name,'toll',p.id)
}
// The keeper can report a robbery even on a quiet morning.
export function raiseAlarm(w,p,d,key){
 const post=station(w,d),crowd=streetPeople(d,w.w,[p]),t=crowd.find(o=>o.key===key)
 if(!t||t.counter?.shop==null||!clear(d,p.travel,t))return
 const seen=witnesses(w,p,t,d,[...crowd,...post.guards],clear)
 post.alarm={at:point(p.travel),kind:'cry'}
 charge(w,p,d,'robbery')
 if(seen)w.msg('Someone saw the hold-up.','toll',p.id)
 return t
}
export function fireBack(w,p,d,t){
 const q=p.travel,now=w.w.time,at=point(q,1.3)
 const n=min(p.hp-1,Math.ceil(39*soak(p,'shot')))
 if(d)station(w,d).alarm={at:point(t),kind:'shot'}
 w.emit({type:'combat',shore:true,kind:'report',at:point(t,1.33),gun:'scatter',yaw:atan2(q.x-t.x,t.z-q.z),pitch:0})
 const wound=reaction(q,t,at,n,'shot',now,true)
 interrupt(w.marches,p,wound)
 p.hp-=n
 w.emit({type:'combat',shore:true,kind:'hurt',n,id:p.id,at,from:point(t),move:'shot',wound})
 if(d&&p.hp<=9)settle(w,p,d,'caught')
}
// Where no watch stands, whoever has a gun by the door uses it.
function neighboursFight(w,p,now){
 const j=p.justice,q=p.travel
 if(!(now-j.offenseAt<90)||j.nextShot>now||!armed(p)||p.hp<=9||q.swim)return
 for(const t of neighbours(w,q,false,30)){
  if(!t.armed||w.w.province.casualties?.[t.key]?.hp===0||!visible(w.marches,t,q))continue
  j.nextShot=now+2.5+Math.random()*3
  return fireBack(w,p,null,t)
 }
}
function startWarning(w,p,d,now){
 const j=p.justice??={level:0,fine:0}
 j.port=d.port.id
 if(!j.warning){
  j.warning=true;j.since=now
  if(!(j.silence>now)||j.relief>now)callWatch(w,p,'weapon',watches[j.port].warning)
 }
 return j
}
function relax(w,p,now){
 const j=p.justice
 if(!j)return
 if(j.warning){
  j.warning=false;j.relief=now+2.7
  if(!armed(p)&&now-j.since>.55&&!(j.thanked>now)){
   callWatch(w,p,null,'That’s better. Go in peace.')
   j.thanked=now+14
  }else j.silence=0
 }
 j.heat=max(0,(j.heat||0)-.16)
 j.aimed=false
}
export function recognize(w,p,now,port){
 const j=p.justice
 if(!j.pursuit){
  j.pursuit=true
  // Running over the town boundary must not buy a new grace period.
  if(!(j.seen>now-14)){
   j.grace=now+4
   callWatch(w,p,'start','I know that face. There’s a warrant out for you.',port)
  }
 }
 j.seen=now
 if(armed(p)){
  j.yieldAt=0
  if(j.grace<=now&&!(j.silence>now)&&!(j.call>now)){
   callWatch(w,p,'chase',null,port)
   j.call=now+10
  }
 }else if(!j.yieldAt){
  j.yieldAt=now
  callWatch(w,p,'warn','Keep your hands clear. Pay the fine or come quietly.',port)
 }
}

// Disturbances originate only in actions the combat system actually
// accepted. Delayed cuts, missed shots and dodges cannot mint free hits.
export function brandish(w,p,bow){
 const d=jurisdiction(w,p.travel)
 if(!d)return
 station(w,d).alarm={at:point(p.travel),kind:isGun(p.tool)?'shot':'blow'}
 if(p.justice?.level)return
 const now=w.w.time,j=startWarning(w,p,d,now)
 if(!bow&&j.lastSwing>now-4.5)charge(w,p,d,'threat')
 else{
  if(!bow)j.lastSwing=now
  j.shock=now+2.7
  if(!bow)j.heat=max(j.heat||0,watches[j.port].patience*.57)
  callWatch(w,p,'warn',isGun(p.tool)?'I said stow it. I won’t ask again.':bow?'Loose another arrow and I’ll have you in irons!':'One more swing and you’ll answer to the watch!')
 }
}

// The navigation mesh treats low counters as solid. A vendor's own
// counter can be reached over, unlike the walls of the building around it.
function overCounter(d,counter,x,z){
 if(!counter)return false
 const q=d.local(x,z),dx=q.x-counter.x,dz=q.z-counter.z
 const c=cos(counter.a),s=sin(counter.a)
 return abs(dx*c-dz*s)<counter.w/2+.35&&abs(dz*c+dx*s)<counter.d/2+.35
}
export function clear(d,a,b){
 if(d.screened?.(a,b))return false
 const n=Math.ceil(distance(a,b)/.22)
 for(let i=1;i<n;i++){
  const t=i/n,x=a.x+(b.x-a.x)*t,z=a.z+(b.z-a.z)*t
  if(!d.screened&&d.blocked(x,z)&&!overCounter(d,b.counter,x,z))return false
  if(d.ground(x,z)>a.y+1.48+(b.y-a.y)*t)return false
 }
 return true
}
function aiming(d,p,list){
 const q=p.travel
 for(const t of list){
  const dx=t.x-q.x,dz=t.z-q.z
  const along=dx*sin(q.yaw)-dz*cos(q.yaw)
  if(along<.15||along>24||abs(dx*cos(q.yaw)+dz*sin(q.yaw))>.58+.04*along)continue
  if(abs(q.y+1.61+Math.tan(q.pitch)*along-t.y-1.05)<1.15&&clear(d,q,t))return true
 }
 return false
}
function checkWeapon(w,p,post,now){
 const {d}=post,j=startWarning(w,p,d,now)
 const limit=watches[d.port.id].patience
 const aim=(bowLike(p.tool)||isGun(p.tool))&&p.aim
 const direct=aim&&aiming(d,p,post.targets)
 if(direct&&!j.aimed&&!(j.aimCall>now)){
  callWatch(w,p,'warn',isGun(p.tool)?'I said stow it. I won’t ask again.':'Get that arrow off them! Lower the bow!')
  j.aimCall=now+5
 }else if(aim&&!j.aimed&&!(j.aimCall>now)){
  callWatch(w,p,'warn',isGun(p.tool)?'I said stow it. I won’t ask again.':'Ease the string. There’s no hunting here.')
  j.aimCall=now+5
 }
 j.aimed=aim
 const old=j.heat||0
 j.heat=old+.1*(direct?limit/2.5:aim?limit/4.8:p.guard?1.35:1)
 if(old<limit*.67&&j.heat>=limit*.67&&!aim)callWatch(w,p,'warn','I said stow it. I won’t ask again.')
 if(j.heat>=limit-.001)charge(w,p,d,aim?'threat':'brandish')
 if(p.fishing)leaveAngling(w,p)
}

function station(w,d){
 const {id,kind}=d.port,key=d.key||id
 let post=w.watch.posts.get(key)
 if(post)return post
 const s=d.side
 const beats=d.beats?.()||[
  [[s*.93,d.tip-10], [s*.93,9]],
  d.square?d.paths[1].points:[[-1.9,3.6],[1.85,3.6],[1.85,d.street-5]],
  [[-1.7,d.back+3.5],[-1.7,d.high-2.8]]
 ]
 if(!d.precinct&&(kind==='fort'||kind==='capital'))beats.push(d.square?d.square.walk(s):[[s*3.3,d.street-6],[s*3.3,d.back+5]])
 if(kind==='capital')for(let i=0;i<3;i++)beats.push([[2.9,-12-i*53],[2.9,-58-i*53]])
 const guards=beats.map((route,i)=>{
  const path=route.map(([x,z])=>({...d.world(x,z),y:d.level(x,z)}))
  const maxHp=watchHp(kind==='fort'||kind==='capital')
  return {...path[0],entry:!d.precinct&&(i===0||i===2),port:id,id:-((d.number??w.atlas.ports.indexOf(d.port))*100+1+i),
   angle:Math.PI-d.yaw,gun:i%4===2?'pistol':undefined,hp:maxHp,maxHp,path,leg:1,wait:w.w.time+1+i}
 })
 const gate=d.lots.find(l=>l.type==='gate')
 post={d,w,step:{},gate:d.world(gate?.x||0,gate?.z||0),hunts:new Map(),guards,people:[],targets:[],strength:guards.length}
 w.watch.posts.set(key,post)
 return post
}

export function passable(d,a,x,z){
 if(d.blocked(x,z))return false
 const y=d.ground(x,z)
 return y>.02&&abs(y-a.y)<.58&&d.reserved(x,z)
}
export function straight(d,a,b){
 const n=Math.ceil(distance(a,b)/.35)
 let q=a
 for(let i=1;i<=n;i++){
  const x=a.x+(b.x-a.x)*i/n,z=a.z+(b.z-a.z)*i/n
  if(!passable(d,q,x,z))return false
  q={y:d.ground(x,z)}
 }
 return true
}
// Search only when the beeline crosses a wall, a gap between piers or
// deep water. Work in street coordinates so even narrow doorways line up.
export function detour(d,a,b){
 const origin=d.local(a.x,a.z),goal=d.local(b.x,b.z)
 const open=[{...a,u:0,v:0,cost:0,score:0}],seen=new Map([[0,0]])
 for(let count=0;open.length&&count<1250;count++){
  let k=0
  for(let i=1;i<open.length;i++)if(open[i].score<open[k].score)k=i
  const cur=open[k]
  open[k]=open.at(-1);open.pop()
  if(distance(cur,b)<1.25&&clear(d,cur,b)){
   const steps=[]
   for(let n=cur;n.prev;n=n.prev)steps.push(point(n))
   return steps
  }
  for(const [du,dv] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,-1],[1,-1],[-1,1]]){
   const u=cur.u+du,v=cur.v+dv,key=u+v*2048,cost=cur.cost+(du&&dv?1.415:1)
   if(seen.get(key)<=cost)continue
   const x=origin.x+u,z=origin.z+v,t=d.world(x,z)
   if(!passable(d,cur,t.x,t.z)||!straight(d,cur,t))continue
   seen.set(key,cost)
   open.push({...t,y:d.level(x,z),u,v,prev:cur,cost,score:cost+1.22*hypot(goal.x-x,goal.z-z)})
  }
 }
 return []
}
function sight(post,g,q){
 const {d,w}=post
 return clear(d,g,q)&&(d.reserved(g.x,g.z)&&d.reserved(q.x,q.z)||visible(w.marches,g,q))
}
function stepOut(post,g,x,z){
 const q=post.step
 q.x=g.x;q.z=g.z;q.y=g.y;q.swim=false
 return walkable(post.w.atlas,q,x,z,post.w.w.province)&&!q.swim
}
const offsets=[0,.56,-.56,1.1,-1.1,1.53,-1.53,1.91,-1.91]
function approach(post,g,b,speed,now){
 const {d}=post
 const wild=!d.reserved(g.x,g.z)||!d.reserved(b.x,b.z)||abs(g.y-b.y)>.58&&distance(g,b)<5||abs(g.y-d.ground(g.x,g.z))>.45
 if(wild){g.route=null;g.dest=null}
 // The further off somebody is, the less a few metres of theirs changes the way there.
 else if(!g.dest||distance(g.dest,b)>max(2.4,distance(g,b)*.2)||now>=g.routeAt){
  const open=straight(d,g,b)
  g.dest=point(b)
  g.route=open?[]:detour(d,g,b)
  // No way there: nothing is gained by asking again at once.
  g.routeAt=now+(open||g.route.length?1.35:5)
 }
 while(g.route?.length&&distance(g,g.route.at(-1))<.16)g.route.pop()
 const target=g.route?.at(-1)||b
 const angle=facing(g,target),step=min(speed*.1,distance(g,target))
 for(const off of offsets){
  const x=g.x-sin(angle+off)*step,z=g.z-cos(angle+off)*step
  const field=wild||g.target&&d.ground(x,z)<g.y-.58
  if(field?!stepOut(post,g,x,z):!passable(d,g,x,z))continue
  if(post.guards.some(o=>o!==g&&o.hp>0&&hypot(x-o.x,z-o.z)<min(.91,distance(g,o))))continue
  if(g.target){
   const trail=g.trail??=[]
   if(!trail.length||distance(g,trail.at(-1))>.85){
    if(trail.length>2&&distance(g,trail.at(-2))<.85)trail.pop()
    else if(trail.length<1600)trail.push(point(g))
   }
  }
  g.x=x;g.z=z;g.y=field?post.step.y:d.ground(x,z)
  g.angle=angle+off;g.walk=min(1,speed*.31)
  return
 }
}
// A drop off a raised street can be one-way. Walk round the retaining
// wall to a lower step instead of pressing against it forever.
function* climbBack(post,g){
 const {d}=post,goal=g.trail[max(0,g.trail.length-14)]
 const open=[{...point(g),u:0,v:0,cost:0,score:0}],seen=new Set([0])
 const start=d.local(g.x,g.z)
 for(let count=0;count<1100&&open.length;count++){
  if(count%30===29)yield
  let k=0
  for(let i=1;i<open.length;i++)if(open[i].score<open[k].score)k=i
  const cur=open[k]
  open[k]=open.at(-1);open.pop()
  if(distance(cur,goal)<1&&abs(cur.y-goal.y)<.55){
   g.trail.length=max(1,g.trail.length-13)
   for(let n=cur;n.prev;n=n.prev)g.trail.push(point(n))
   return
  }
  for(let du=-1;du<=1;du++)for(let dv=-1;dv<=1;dv++){
   const u=cur.u+du,v=cur.v+dv,key=u+v*4096
   if(seen.has(key))continue
   const t=d.world(start.x+u*.84,start.z+v*.84)
   if(!stepOut(post,cur,(cur.x+t.x)/2,(cur.z+t.z)/2)||!stepOut(post,post.step,t.x,t.z))continue
   seen.add(key)
   const cost=cur.cost+(du&&dv?1.19:.84)
   open.push({...t,y:post.step.y,u,v,cost,score:cost+1.22*distance(t,goal),prev:cur})
  }
 }
}
function standDown(g){
 g.search=null;g.target=0;g.wind=0;g.block=false;g.walk=0;g.dest=null
}
function duel(w,post,g,p,now){
 const q=p.travel,s=w.marches.combat.stances.get(p.id)
 const event=(kind,n,wound)=>w.emit({wound,master:kind==='parry'&&s.master,wood:timber(p,kind),type:'combat',shore:true,kind,n,id:p.id,enemy:g.id,at:point(q,1.3),from:point(g),move:g.move})
 g.wind=0;g.swung=now;g.next=now+blows[g.move][1]
 if(g.move==='pair'){g.next=now+.46;g.follow=now+1;p.justice.nextBlow=now+.46}
 const shot=g.move==='shot'
 if(shot){
  callWatch(w,p,'shoot',null,g.port)
  post.alarm={at:point(g),kind:'shot'}
  if(g.limp>now)g.aimX+=sin(g.id*17+g.beat)*.68
  g.gunReady=now+6
  w.emit({type:'combat',shore:true,kind:'report',id:g.id,at:point(g,1.45),gun:g.gun,yaw:-g.angle,pitch:0})
 }
 if((shot?distance(g,q)>(g.range??17)+3||hypot(q.x-g.aimX,q.z-g.aimZ)>(g.limp>now?.26:.72):distance(g,q)>2.54||!bladeNear(g,q,now))||abs(q.y-g.y)>(shot?5:1.65)||!sight(post,g,q)||
  (shot?cos(g.angle-facing(g,q))<.46:!inArc(g,q))){
  g.follow=0;g.open=now+.72
  return event('miss')
 }
 if(s?.evadeUntil>now){g.open=now+.7;return event('evade')}
 const rank=rankOf(p.justice?.level?p.justice:{level:2})
 // Black powder in a hurry: plenty of balls go wide.
 if(shot&&Math.random()>rank.aim){g.open=now+.5;return event('miss')}
 const result=meet(p,s,now,g.move,cos(q.yaw+facing(q,g)),g),block=result==='crack'
 if(result==='parry'){
  g.follow=0;g.open=g.stun=now+1.25
  if(s.master){
   const n=min(g.hp-1,duelRules.answer)
   g.hp-=n;g.flash=now+.17
   w.emit({type:'combat',shore:true,kind:'riposte',id:p.id,enemy:g.id,at:point(g,1.18),n})
  }
  return event('parry')
 }
 if(result==='block')return event('block')
 const hard=g.move==='crush'||g.move==='shove'
 // A cut into an exposed flank or an overextended attack bites deeper.
 const exposed=!shot&&(cos(q.yaw+facing(q,g))<0||now-s?.last<.48)
 const damage=Math.ceil((shot?14:hard?33:25)*rank.force*(exposed?1.25:1)*damageShare((block?.4:1)*soak(p,shot?'shot':hard?'blunt':'cut')))
 // A watchman's last hit subdues the offender. It never fires the death
 // or raid rescue path, moves their ship, or awards loot to anyone.
 const n=min(max(0,p.hp-1),damage)
 const wound=reaction(q,g,point(q,1.3),n,g.move,now,shot)
 if(exposed&&n>=32)wound.hard=true
 interrupt(w.marches,q,wound)
 p.hp-=n
 interruptEating(w,p,'hit')
 event(block?'crack':'hurt',n,wound)
 if(p.justice?.level&&p.hp<=9&&!p.justice?.grab&&!(p.justice?.grabCool>now))beginGrab(w,post,g,p,now)
}
function swordHeld(w,p,now){
 const s=w.marches.combat.stances.get(p.id)
 return s?.guard&&now-s.guardAt>.65
}
function patrol(w,post,g,now,engaged){
 // Whoever sent him, a watchman fights as one.
 g.kind??='watch'
 // A guard just got up stays up while he gives ground.
 g.walk=g.stride=0;g.block=g.covering>now&&!(g.open>now||g.stun>now)
 if(!g.hp)return
 if(g.stun>now)return
 if(g.retreat>now&&g.wound){
  const {x,z}=g.wound
  approach(post,g,{x:g.x+2*x,z:g.z+2*z,y:g.y},2.1,now)
  return
 }
 // Beaten, and with nobody to lean on, they run for it.
 const beater=g.hp<g.maxHp*.22&&!g.escort&&g.target&&post.people.find(p=>p.id===g.target)
 if(beater?.travel&&!post.guards.some(o=>o!==g&&o.hp>o.maxHp*.3&&distance(o,g)<15)){
  const q=beater.travel
  if(distance(g,q)<38){standDown(g);g.target=beater.id;approach(post,g,{x:g.x*2-q.x,z:g.z*2-q.z,y:g.y},3.6,now);return}
 }
 if(g.hp<g.maxHp*.28&&g.target&&g.trail?.length>10&&!g.escort){
  const friend=post.guards.find(o=>o!==g&&o.hp>o.maxHp*.5&&o.target===g.target&&distance(o,g)<10)
  if(friend){friend.escort=g;g.escort=g;standDown(friend);standDown(g)}
 }
 let offender,score=-Infinity,grudge=false
 for(const p of post.people){
  if(g.escort||!active(w,p)||p.down||w.still.has(p.id))continue
  const j=p.justice,r=distance(g,p.travel)
  const h=post.hunts.get(p.id)
  const near=j?.level>3?200:j?.level>1||g.arrival||g.rally>now?145:g.target===p.id?110:75
  // The watch can shadow or fight somebody without issuing a warrant.
  const feeling=band(p.standing?.[founders(post.d.port)])
  if(g.entry&&!j?.level&&!j?.warning&&r<32&&(feeling==='Hunted'||feeling==='Distrusted')&&sight(post,g,p.travel)){
   const s=-r-(engaged.get(p.id)||0)*20
   if(s>score){score=s;offender=p;grudge=feeling==='Hunted'}
   continue
  }
  if(j?.level?!h||h.cold||distance(g,h)>near:!j?.warning||r>18&&!(g.rally>now))continue
  const count=engaged.get(p.id)||0
  // A first offence is two officers' work.
  if(j.level===1&&count>=rankOf(j).want||!j.level&&count)continue
  const s=j.level*15-r+(p.id===g.target?5:0)-count*20
  if(s>score){score=s;offender=p;grudge=false}
 }
 if(g.target&&g.target!==offender?.id)standDown(g)
 if(!offender){
  if(g.escort&&(!g.escort.hp||!g.escort.trail?.length))g.escort=null
  if(g.escort&&g.escort!==g&&distance(g,g.escort)>3){approach(post,g,g.escort,2.7,now);return}
  while(g.trail?.length&&distance(g,g.trail.at(-1))<.42&&abs(g.y-g.trail.at(-1).y)<.6)g.trail.pop()
  if(g.trail?.length){
   const to=g.trail.at(-1)
   if(g.back!==to){g.back=to;g.check=now+3;g.climb=null}
   if(now>=g.check){
    g.climb??=climbBack(post,g)
    if(!g.climb.next().done)return
    g.climb=null;g.check=now+15
   }
   approach(post,g,g.trail.at(-1),g.escort?1.65:2.25,now);return
  }
  if(g.trail){
   g.trail=null
   const listener=post.people.find(o=>o.justice&&distance(o.travel,g)<25)
   if(listener)callWatch(w,listener,'post',null,g.port)
  }
  if(g.hp<g.maxHp&&now>g.flash+6)g.hp=min(g.maxHp,g.hp+1)
  if(g.rally>now&&post.rally){
   if(distance(g,post.rally)>3.5)approach(post,g,post.rally,answering,now)
   else g.angle=facing(g,post.rally)+sin(now*.9+g.id)*1.7
   return
  }
  if(g.wait>now)return
  const b=g.path[g.leg]
  if(distance(b,g)>.21)approach(post,g,b,1.24,now)
  else{
   g.leg=(g.leg+1)%g.path.length;g.wait=now+2.8
   g.angle=facing(g,g.path[g.leg])
  }
  return
 }
 const p=offender,j=p.justice??={level:0,fine:0},q=p.travel,r=distance(q,g)
 const slot=engaged.get(p.id)||0,blade=!j.level||slot<rankOf(j).blades
 engaged.set(p.id,slot+1)
 g.target=p.id
 const h=post.hunts.get(p.id)
 if(j.grab){
  if(g.id!==j.grab.by){g.wind=0;return}
  if(h?.lost||q.swim||r>3.2||abs(q.y-g.y)>1.8||g.stun>now||!g.hp){
   j.grab=null;j.arrest=0;j.grabCool=now+2;g.wind=0;g.move=null
   w.msg('Broke free of the watch!','page',p.id)
   return
  }
  g.angle=facing(g,q);g.move='arrest';g.wind=j.grab.until;g.block=false
  if(now>=j.grab.until){
   j.grab=null;g.wind=0;g.move=null
   settle(w,p,post.d,'caught')
  }
  return
 }
 if(h?.lost){
  g.wind=0
  if(!h.search)approach(post,g,h,4.6,now)
  else{
   const spot=searchSpot(post.d,g,h,now)
   if(distance(g,spot)>1.2)approach(post,g,spot,now-h.search<12?3.8:2.3,now)
   else g.angle+=sin(now*1.7+g.id)*.22
  }
  return
 }
 if(!g.wind)g.angle=facing(g,q)
 if(!p.guard)g.guarded=null
 else g.guarded??=now
 const hostile=grudge||j.pursuit&&j.grace<=now&&(armed(p)||q.swim&&j.level>=2)
 if(!hostile)g.wind=0
 if(g.wind){
  if(g.wind-now>blows[g.move][2]){
   g.angle=facing(g,q)
   g.block=g.move!=='shot'&&!(g.open>now)
  }
  if(g.wind<=now)duel(w,post,g,p,now)
  return
 }
 if(now<g.swung+.37)return
 const close=r<2.23&&abs(q.y-g.y)<1.55&&sight(post,g,q)
 if(!blade&&!q.swim&&r>2.6&&j.pursuit){
  if(hostile&&g.gun&&j.level>=2&&r<(g.range??17)&&!(g.gunReady>now)&&!(j.nextShot>now)&&sight(post,g,q)){
   windUp(g,'shot',now);g.aimX=q.x;g.aimZ=q.z;j.nextShot=now+rankOf(j).volley
   return
  }
  const goal=ring(post.d,g,q,slot)
  if(distance(g,goal)>.8)approach(post,g,goal,g.hurry?6.2:3.6,now)
  else g.angle=facing(g,q)
  return
 }
 if(j.pursuit&&!q.swim&&close&&p.hp<=9&&!(j.grace>now)&&!(j.grabCool>now)){
  beginGrab(w,post,g,p,now)
  return
 }
 if(j.pursuit&&!q.swim&&!armed(p)&&close){
  // A scheduled hearing lasts only while the petitioner stays at the desk.
  if(j.hearing>now&&atOffice(q,post.d)){g.angle=facing(g,q);return}
  if(j.grabCool>now)return
  if(!j.arrest)j.arrest=now+decisionTime
  j.withWatch=now
  if(j.arrest-now<=arrestMoveTime)beginGrab(w,post,g,p,now,j.arrest)
  return
 }
 if(q.swim&&j.level>=2)g.gun='pistol'
 const shot=g.gun&&j.level>=2&&r>5&&r<(g.range??17)&&!(g.gunReady>now)&&sight(post,g,q)
 if(hostile&&(close||shot)&&!(g.next>now)&&!(j.nextBlow>now)){
  const again=close&&g.follow>now
  const read=(g.officer||g.maxHp>watchHp())&&p.guard&&swordHeld(w,p,now)
  const move=read?'feint':readGuard(g,p,r,now)
  windUp(g,again?'return':shot?'shot':move,now)
  if(!shot)announce(g,q,now)
  if(again)g.beat--
  g.follow=0
  g.block=!shot&&!(g.open>now)
  g.aimX=q.x;g.aimZ=q.z;j.nextBlow=g.wind+.04+rankOf(j).pause
  return
 }
 if((j.level||grudge)&&!close||!j.level&&r>3.7){
  let goal=q
  const wing=slot
  if(wing&&r>11&&h&&!post.d.reserved(q.x,q.z)){
   const side=wing===1?1:-1
   goal={x:q.x+side*3*cos(g.angle),z:q.z-side*3*sin(g.angle),y:q.y}
  }
  if(g.flank&&hostile&&r<11&&r>3){
   const side=g.flank,c=cos(g.angle),s=sin(g.angle)
   const t={x:q.x+side*1.45*c,z:q.z-side*1.45*s,y:q.y}
   if(passable(post.d,q,t.x,t.z)&&straight(post.d,g,t))goal=t
  }
  // A pistol steps sideways behind the nearest corner between shots.
  if(g.gun&&hostile&&r>6&&r<17&&g.gunReady>now+1){
   if(!g.cover||g.cover.until!==g.gunReady){
    g.cover={until:g.gunReady}
    for(let i=0;i<12;i++){
     const a=g.angle+1.55*(i%2?-1:1),step=1+(i>>1)*.65
     const t={x:g.x+step*sin(a),z:g.z+step*cos(a),y:g.y}
     if(straight(post.d,g,t)&&!clear(post.d,t,q)){g.cover.at=t;break}
    }
   }
   goal=g.cover.at||g
  }
  // A patrol comes on at a run until it is near enough to take care.
  if(g.hurry&&(r<16||g.limp>now))g.hurry=false
  approach(post,g,goal,g.hurry?6.2:g.limp>now?2.3:j.level?4.95-min(1.4,max(0,now-h.started-35)*.025):2.2,now)
 }
 if(hostile&&close&&!(now<g.stun)&&!g.wind){
  const side=g.flank||(g.id%2?1:-1),a=g.angle
  const back=r<(g.limp>now||g.covering>now?2.4:1.43)?.14:0,step=slot?.138:.076
  const x=g.x+cos(a)*step*side+sin(a)*back,z=g.z-sin(a)*step*side+cos(a)*back
  if(passable(post.d,g,x,z)&&!post.guards.some(o=>o!==g&&o.hp&&hypot(o.x-x,o.z-z)<.97)){
   g.x=x;g.z=z;g.y=post.d.ground(x,z);g.walk=.5;g.stride=-side*Math.PI/2
  }else g.flank=-side
 }
 g.block=!!(j.level&&armed(p)&&r<7&&!(g.open>now)&&(!(g.swung>now-.7)||g.covering>now))
}

// These contact bodies participate in the same sorted sweep and ballistic
// collision pass as road opponents. They are removed before serialization.
// Civilian contacts have neither hit points nor combat rewards in the save.
export function initJustice(w){
 w.watch={posts:new Map(),contacts:new Map()}
 w.w.province.justice={guards:[],alerts:[]}
}
export function leaveJustice(w,p){
 pauseWarrant(p)
 if(p.justice){
  p.justice.pursuit=false;p.justice.searching=false;p.justice.warning=false;p.justice.arrest=0;p.justice.grab=null
 }
 for(const post of w.watch.posts.values())for(const g of post.guards)if(g.target===p.id)standDown(g)
}
// Whoever lives here can be hit for as long as it takes to settle a blow.
function putInTheWay(w,added,d,list){
 const {contacts}=w.watch
 for(const t of list){
  if(t.roadParty||child(t)||t.key&&added.has(t.key))continue
  if(t.key)added.add(t.key)
  const id=t.id??-200000000-contacts.size
  contacts.set(id,{d,t,list})
  w.w.province.enemies.push({...point(t),deck:t.deck,boat:t.boat?.id,id,hp:1,contact:true,open:t.open})
 }
}
// A shot does not wait for the next beat. The same people are put in its way as
// would have been then, and taken out again.
export function bystanders(w,p,settle){
 const {posts,contacts}=w.watch,v=w.w.province,added=new Set(),here=jurisdiction(w,p.travel,33)
 const known=new Set(contacts.keys())
 if(here)station(w,here)
 putInTheWay(w,added,null,neighbours(w,p.travel))
 for(const {d,people,guards} of posts.values())if(d===here||people.includes(p))
  putInTheWay(w,added,d,[...guards.filter(g=>g.hp>0),...d.precinct?[]:streetPeople(d,w.w,people.length?people:[p])])
 try{settle()}finally{
  v.enemies=v.enemies.filter(e=>!e.contact||known.has(e.id))
  for(const id of contacts.keys())if(!known.has(id))contacts.delete(id)
 }
}
export function prepareJustice(w){
 tickReputation(w)
 tickCitizens(w,clear,jurisdiction)
 const now=w.w.time,{posts,contacts}=w.watch,v=w.w.province
 contacts.clear()
 // Keep contact history locally while a gun is out. A person can move
 // several metres before the first attack creates a combat contact.
 const poses=w.watch.poses??=new Map()
 poses.clear()
 const record=list=>{for(const t of list)poses.set(t.roadParty?t.id:t.key??t.id,point(t))}
 for(const post of posts.values()){
  post.people.length=0
  for(const g of post.guards)g.eye=0
  for(const id of post.hunts.keys()){
   const p=w.active.get(id)
   if(!active(w,p)||!p.justice?.level)post.hunts.delete(id)
  }
 }
 for(const p of w.active.values()){
  if(!p.travel||p.soar)continue
  const d=jurisdiction(w,p.travel,watchMargin)
  if(p.justice?.fine||p.justice?.level){
   if(p.justice.hearing&&(!(p.justice.hearing>now)||armed(p)||!atOffice(p.travel,d)))delete p.justice.hearing
   if(d)p.justice.desk=watchDesk(d)
   else delete p.justice.desk
   p.justice.eyes=0;p.justice.edge=d&&!p.travel.swim&&!p.travel.row?d.port.name:null
  }
  if(d){station(w,d).people.push(p);if(!d.precinct)survey(d)}
  else if(p.justice?.level){
   // Somebody with blood on their hands is still wanted tomorrow, wherever they are.
   const j=p.justice
   const open=pastChain(p)&&!p.travel.deck&&!p.travel.swim&&!refuge(w,p.travel)
   const ice=open&&bearingIce(w.atlas,p.travel.x,p.travel.z)
   if(open&&(j.level>3||ice)&&!j.patrol){
    j.patrol={due:now+(ice?35:90),x:p.travel.x,z:p.travel.z}
    w.msg('A hunting party is out after you.','toll',p.id)
   }
   if(open&&j.patrol)ride(w,p,now)
  }
  if(p.justice?.duration&&p.justice.until<=now){
   p.justice.duration=0;if(p.justice.boards)release(w,p);else{p.hp=max(p.hp,60);if(p.ills?.bleeding)delete p.ills.bleeding}
   w.msg(Object.values(p.justice.towns||{}).some(t=>t.level===6)?'Time served · Six copies remain':'Time served  ·  Warrant cleared','success',p.id)
  }
  let followed=false
  for(const post of posts.values())if(post.d!==d){
   if(post.hunts.has(p.id)||post.guards.some(g=>distance(g,p.travel)<215)){
    post.people.push(p);followed||=post.hunts.has(p.id)
   }
  }
  if(!d&&!followed&&p.justice){
   relax(w,p,now);p.justice.pursuit=false;p.justice.searching=false;p.justice.arrest=0;p.justice.grab=null
  }
 }
 const {shots,cuts}=w.marches.combat
 const fighting=p=>shots.some(s=>s.source.id===p.id&&s.spell?.spell!=='light')||cuts.some(c=>c.at<=now&&c.p.id===p.id)
 const added=new Set(),register=(d,list)=>putInTheWay(w,added,d,list)
 for(const p of w.active.values())if(p.travel&&!p.soar&&(isGun(p.tool)||p.aim||fighting(p))){
  // A spell travels at most 46 m. Leave room for both people to move,
  // without posing everyone on the far shore on every beat of its flight.
  const casting=!isGun(p.tool)&&!p.aim&&shots.some(s=>s.spell&&s.source.id===p.id)&&
   !shots.some(s=>!s.spell&&s.source.id===p.id)
  const list=neighbours(w,p.travel,true,casting?72:210)
  if(w.traffic?.size)list.push(...roadTargets(w,p.travel))
  noticeWeapon(w,p,list,null,(a,b)=>visible(w.marches,a,b))
  record(list)
  if(fighting(p))register(null,list)
 }
 for(const [id,post] of posts){
  const {d,people,guards}=post
  if(!people.length)continue
  if(!d.precinct&&dogs[id])walkDog(d,v.justice,now,people)
  const contact=shots.some(s=>!s.source.wild&&s.spell?.spell!=='light'&&people.some(p=>p.id===s.source.id))||
   cuts.some(c=>c.at<=now&&people.some(p=>p.id===c.p.id))
  const list=post.targets=guards.filter(g=>g.hp>0)
  if(contact||people.some(p=>p.aim||isGun(p.tool))){
   if(!d.precinct)list.push(...streetPeople(d,w.w,people,true))
   else for(const p of people)if(p.travel)list.push(...neighbours(w,p.travel,true,45))
  }
  record(list)
  for(const p of people){
   const j=p.justice
   if(held(w,p))continue
   const inside=jurisdiction(w,p.travel)
   // Officers already after somebody follow them into the next place.
   if(inside&&inside!==d&&!(inside.precinct&&post.hunts.get(p.id)?.cold===false)){post.hunts.delete(p.id);continue}
   if(!j?.level&&(p.practice||p.practiceEnd>now)&&!bowLike(p.tool)&&!isGun(p.tool))continue
   noticeWeapon(w,p,list,d,(a,b)=>clear(d,a,b))
   if(j?.level)track(w,post,p,inside,now)
   else if(inside&&p.travel.posture&&!passingWatch(w,post,p,now))relax(w,p,now)
   else if(!inside){
    if(j){j.pursuit=false;j.searching=false;j.arrest=0;j.grab=null;relax(w,p,now)}
   }else if(armed(p))checkWeapon(w,p,post,now)
   else relax(w,p,now)
  }
  if(contact)register(d,list)
 }
}
export function justiceEvent(w,msg){
 if(msg.type!=='combat')return msg
 // An arrow can outlive a second draw. The stick event immediately
 // precedes its impact, so use the matching shot, never a later pose.
 if(msg.kind==='stick'){
  w.watch.shot=w.marches.combat.shots.find(s=>s.id===msg.shot)
  return msg
 }
 if(msg.kind==='alarm'||msg.kind==='report'){
  const town=msg.at&&jurisdiction(w,msg.at,33)
  if(msg.kind==='report'&&msg.at)frighten(w,msg.at,peopleNear(w,msg.at,45),town,null,true)
  if(town)station(w,town).alarm={at:msg.at,kind:msg.kind==='alarm'?'bell':'shot'}
  const p=msg.kind==='report'&&msg.at&&w.active.get(msg.id)
  if(p&&active(w,p)&&!held(w,p))for(const post of w.watch.posts.values()){
   const how=shotNear(post,msg.at,msg.yaw,msg.far)
   if(!how)continue
   post.alarm={at:msg.at,kind:'shot'}
   if(p.justice?.level)pointTo(post,p,msg.at,w.w.time)
  }
 }
 if(!(msg.enemy<0))return msg
 const contact=w.watch.contacts.get(msg.enemy)
 if(!contact)return msg
 const {d,t}=contact,p=w.active.get(msg.id),now=w.w.time
 if(!active(w,p)||held(w,p)||t.hp===0)return
 const ranged=msg.kind==='pierce'||msg.kind==='head'
 const origin=ranged&&!msg.gun?w.watch.shot?.pos:p.travel
 if(!origin||d&&!clear(d,ranged&&!msg.gun?point(origin,-1.61):origin,t))return
 const post=d&&postOf(w,d)
 if(msg.at?.spell&&msg.n>0&&warnSpell(w,p,t)){
  msg.spellWarning=true
  msg.n=t.id?min(2,t.hp-1):2
 }else if(post)post.alarm??={at:point(p.travel),kind:msg.gun?'shot':'cry'}
 if(!t.id){
  const c=harm(w,p,t,msg.n,d,contact.list,clear,msg)
  if(c)return {...msg,enemy:t.key,wound:c.wound,n:c.hp==null?0:msg.n,fatal:c.hp===0}
  // A friend knocked over once is not hurt, but the wheels felt it.
  if(msg.kind==='ram')return {...msg,wound:t.wound,n:0,fatal:false}
  return
 }
 const answer=!msg.spellWarning&&msg.kind!=='ram'&&!(t.target===p.id&&!p.justice?.level)
 const breaks=msg.gun||['counter','heavy','smash','head','ram'].includes(msg.kind)
 if(t.block&&!msg.spellWarning&&!breaks&&cos(t.angle-facing(t,origin))>0){
  t.braced=now+.18
  // Somebody who has just got a guard up takes more than one cut to open.
  t.balance=(t.lastBlock>now-2?t.balance:t.covering>now?3:2)-1;t.lastBlock=now
  if(t.balance>0){
   if(answer)charge(w,p,d,'resist')
   // A blade caught on a shield cannot carry into the next cut.
   const s=w.marches.combat.stances.get(p.id)
   if(s&&p.tool==='sword'){
    p.chain=s.step=0;s.last=now
    p.stamina=max(0,p.stamina-12);s.rest=now+.62
   }
   riposte(t,now,.45)
   return {...msg,kind:'deflect',wood:true,n:0,wound:undefined}
  }
  t.block=false;t.balance=2;msg.kind='break';msg.n=Math.ceil(msg.n*.56)
 }
 // A glancing light cut against a raised sword arm. Slip past
 // the point, parry or break the guard to land the full weight.
 if(msg.kind==='cut'&&t.target===p.id)msg.n=Math.ceil(msg.n*(t.wind?.52:.76))
 msg.wound=reaction(t,p.travel,msg.at,msg.n,msg.kind,now,!!msg.gun)
 if(msg.gun)Object.assign(msg.wound,ballImpact(t,p.travel,msg.at,msg.n,msg.wound.part,msg.gun))
 recoil(t,msg.wound,now)
 // No padding turns a ball in the head: hard comes from numbers, cover and aim.
 t.hp=msg.gun&&msg.wound.part==='head'?0:max(msg.at?.brawl?1:0,t.hp-msg.n)
 if(msg.at?.brawl&&t.hp===1){
  msg.wound.hard=msg.wound.grave=true;t.knockedUntil=t.stun=now+4;t.wind=0;t.block=false
 }
 if(!msg.gun&&(msg.kind==='cut'||msg.kind==='counter'))stung(t,now)
 msg.fatal=!t.hp
 t.flash=now+.17;t.open=0
 if(msg.kind==='smash'||msg.kind==='break'||msg.kind==='ram'){
  t.open=now+.91;t.dest=null
  const {fling}=msg.at,a=fling?atan2(fling.x,fling.z):facing(t,origin),step=fling?.34:msg.kind==='smash'?.23:.09
  for(let i=0;i<5;i++){
   const x=t.x+step*sin(a),z=t.z+step*cos(a)
   if(!passable(d,t,x,z)||contact.list.some(o=>o!==t&&hypot(o.x-x,o.z-z)<.74))break
   t.x=x;t.z=z;t.y=d.ground(x,z)
  }
 }
 if(breaks||msg.kind==='break'){t.stun=max(t.stun||0,now+.82);t.wind=0}
 const reported=answer&&(t.hp>0||witnesses(w,p,t,d,contact.list,clear))
 if(reported)charge(w,p,d,'resist')
 if(reported&&t.hp)callWatch(w,p,'hit')
 if(!t.hp){
  leaveLoot(w,t);t.down=now;standDown(t)
  if(!reported)return msg
  callWatch(w,p,'fallen','Watchman down! Bring a litter!')
  p.justice.fallen=(p.justice.fallen||0)+1;escalate(w,p)
 }
 return msg
}
// A work stroke belongs to the ground or the building, even if somebody
// steps across it. Only a combat contact can hurt a bystander.
export function finishJustice(w){
 const now=w.w.time,{guards,alerts}=w.w.province.justice
 guards.length=alerts.length=0
 const law=w.w.province.justice,{flights}=law
 for(const id in law.dogs)if(law.dogs[id].next+160<now)delete law.dogs[id]
 for(const key in law.stops){
  const o=law.stops[key]
  if(flights?.[key]||now>=o.until+(o.until-o.resume)/.32)delete law.stops[key]
 }
 for(const key in law.late)if(law.late[key]<now)delete law.late[key]
 for(const key in flights){
  const f=flights[key],back=f.until+f.len/1.12
  if(back>=now)continue
  if(f.resume!=null)(law.late??={})[key]=back+(back-f.resume)/.32
  delete flights[key]
 }
 w.watch.contacts.clear();w.watch.shot=null
 // Patrol runs after combat takes its snapshot. Give the shot history
 // the very same feet we send to the player this tick.
 const frame=w.marches?.combat?.frames?.at(-1)
 for(const p of w.active.values())if(p.justice?.level&&p.travel&&!p.soar&&!held(w,p)&&!jurisdiction(w,p.travel,watchMargin))neighboursFight(w,p,now)
 for(const [key,post] of w.watch.posts){
  if(post.d.ward&&!post.people.length&&!post.hunts.size&&!post.guards.some(g=>!g.hp)){w.watch.posts.delete(key);continue}
  // A patrol that has lost its quarry rides home once nobody is looking.
  if(post.patrol&&!post.hunts.size&&![...w.active.values()].some(p=>p.travel&&post.guards.some(g=>distance(g,p.travel)<120))){
   // It takes them a while to set out again.
   const call=w.active.get(+key.slice(7))?.justice?.patrol
   if(call)call.due=max(call.due,now+45+Math.random()*40)
   w.watch.posts.delete(key);continue
  }
  for(const g of post.guards)if(!g.hp&&now-g.down>DAY&&!post.people.some(p=>distance(g.path[0],p.travel)<45)){
   Object.assign(g,g.path[0],{hp:g.maxHp,down:undefined,leg:1,wait:now,stun:0});standDown(g)
  }
  if(!post.people.length&&!post.guards.some(g=>g.hp&&(g.target||g.trail?.length)))continue
  if(post.people.some(p=>jurisdiction(w,p.travel,33)===post.d))muster(w,post,now,way)
  for(const b of w.w.province.bodies||[]){
   if(b.beast||b.deck||b.boat||now-b.at>180||distance(post.gate,b)>145||post.bodies?.has(b))continue
   if(!post.people.length)continue
   post.bodies??=new WeakSet();post.bodies.add(b)
   post.alarm??={at:b,kind:'body'}
   post.body=b
  }
  if(post.help){
   callWatch(w,post.help,'help',null,post.d.port.id)
   post.help=null
  }
  if(post.alarm){
   const {at,kind}=post.alarm
   if(kind!=='bell')post.rally={x:at.x,y:at.y,z:at.z,until:now+30}
   if(!(post.quietCrowd>now)){
    if(!post.d.precinct){
     if(dogs[post.d.port.id])walkDog(post.d,law,now,post.people,null,at)
     scatter(post,at,kind,now)
    }
    shut(w,post.d,at,now)
    post.quietCrowd=now+1.5
   }
  }
  if(post.rally?.until>now)answer(w,post,now)
  waves(w,post,now,way)
  post.alarm=null
  const engaged=new Map()
  for(const p of post.people)if(p.justice&&armed(p))p.justice.arrest=0
  // The nearest get the first turns, so those further off close the ring.
  const after=[...post.hunts.values()].find(h=>!h.cold)
  const order=after?[...post.guards].sort((a,b)=>distance(a,after)-distance(b,after)):post.guards
  for(const g of order)if(g.arrival!==now)patrol(w,post,g,now,engaged)
  for(const g of post.guards){
   const {id,x,y,z,angle,gun,walk,target,port,hp,maxHp,wind,duration,move,zone,knockedUntil,swung,stun,flash,block,braced,down}=g
   if(!post.people.some(p=>distance(g,p.travel)<215)&&![...w.active.values()].some(p=>p.ship&&distance(g,p.ship)<215))continue
   if(frame?.time===now)frame.points.set(id,{x,y,z})
   guards.push({id,x,y,z,as:g.as,eye:g.eye||undefined,open:g.open,stride:g.stride,arrival:g.arrival,officer:g.officer,wound:g.wound,angle,gun,walk,target:target||null,port,hp,maxHp,wind,duration,move,zone,knockedUntil,swung,stun,flash,block,braced,down})
  }
  for(const p of post.people){
   const j=p.justice
   if(!j)continue
   if(j.arrest&&j.withWatch!==now)j.arrest=0
   if(j.grab&&!post.guards.some(g=>g.id===j.grab.by&&g.hp>0&&g.target===p.id))j.grab=null
   const state=j.shock>now&&j.charge!=='brandish'?'panic':
    j.pursuit||j.warning&&(p.aim||p.guard||j.heat>4)?'afraid':
    j.warning?'wary':j.relief>now||j.settled>now-2?'relief':null
   if(!state){j.state=null;continue}
   if(state!==j.state){j.state=state;j.at=now}
   alerts.push({state,port:post.d.port.id,id:p.id,x:p.travel.x,z:p.travel.z,tool:p.tool,aim:p.aim,at:j.at,end:now+.4})
  }
 }
}

// Shutters go up on any counter within earshot of trouble.
function shut(w,d,at,now){
 if(!d.shops)return
 const q=d.local(at.x,at.z)
 for(const l of d.shops)if(hypot(l.x-q.x,l.z-q.z)<35){
  const book=books(w.w,l.shop)
  book.until=max(book.until||0,now+90)
 }
}
// The watch answers a shot or a cry whether or not anybody has been charged
// yet. Two or three of them make for the spot, and one more for every
// killing. If none are close enough, relief comes round a corner.
const answering=4.8
function answer(w,post,now){
 const {guards,rally}=post
 const want=min(6,2+max(0,...post.people.map(p=>p.justice?.kills||0)))
 const near=guards.filter(g=>g.hp&&(g.rally>now||g.target||distance(g,rally)<12))
 const free=guards.filter(g=>g.hp&&!g.target&&!(g.rally>now)&&distance(g,rally)<110).sort((a,b)=>distance(a,rally)-distance(b,rally))
 for(const g of free.slice(0,max(0,want-near.length))){g.rally=rally.until;near.push(g)}
 for(const g of near)if(g.rally>now)g.rally=rally.until
 if(post.nextRelief>now||near.filter(g=>distance(g,rally)<answering*9).length>=want)return
 post.nextRelief=now+2.5
 reinforce(w,post,rally,now,way)
}
// How somebody called out gets from a doorway to where they are wanted.
function way(d,a,b){
 if(straight(d,a,b))return []
 const path=detour(d,a,b)
 return path.length?path:null
}
// A shout goes round corners. A silent blow must be seen. The next
// person to scream always carries news of the original danger.
function scatter(post,source,kind,now){
 const {w,d}=post,law=w.w.province.justice,flights=law.flights??={}
 const alarm=d.local(source.x,source.z),people=streetPeople(d,w.w,[],true)
 const bell=kind==='bell',shot=kind==='shot',ear=bell?94:shot?61:kind==='cry'?24:5
 const crowd=[]
 for(const t of people){
  if(t.index==null&&!t.walk)continue
  const r=distance(t,source)
  if(r>ear+52)continue
  const at=d.local(t.x,t.z),seed=abs(Math.imul((parseInt(t.key.split('.').at(-1))||0)+1,t.walk?7919:65537)^d.seed)
  const delay=.18+seed%69*.01
  const hears=kind!=='body'&&r<ear||r<28&&clear(d,t,source)
  crowd.push({...at,t,seed,delay,at:hears?now+delay+r*.012:Infinity})
 }
 for(let wave=0;wave<3;wave++){
  for(const o of crowd)if(o.at<Infinity&&!o.called){
   o.called=true
   for(const b of crowd){
    const gap=distance(o,b)
    if(gap<16&&o.at+b.delay+gap*.025<b.at)b.at=o.at+b.delay+gap*.025
   }
  }
 }
 // Reserve a strip for each runner, including the return journey.
 // Only test the people and strips touching the current two-metre cell.
 const cells=new Map(),cover=[],body=post.body&&now-post.body.at<40&&d.local(post.body.x,post.body.z)
 function reserve(b){
  const x=b.x+(b.s||0)*(b.len||0),z=b.z+(b.c||0)*(b.len||0)
  for(let i=Math.floor((min(x,b.x)-.7)/2);i<=Math.floor((max(x,b.x)+.7)/2);i++){
   for(let j=Math.floor((min(z,b.z)-.7)/2);j<=Math.floor((max(z,b.z)+.7)/2);j++){
    const k=i+j*1024
    let list=cells.get(k)
    if(!list)cells.set(k,list=[])
    list.push(b)
   }
  }
 }
 for(const b of crowd)reserve(b)
 // An open shop is as good a place to hide as a house.
 for(const lot of d.lots)if(lot.shop?openShop(w.w,lot.shop):lot.inside||lot.type==='stall')cover.push({...lot.inside?shopPoint(lot,0,lot.d/2-1.25):{x:lot.x,z:lot.z},house:!!lot.inside})
 for(const prop of survey(d,true).plan.goods)if(prop[0]==='wheelbarrow')cover.push({x:prop[1],z:prop[3]})
 for(const g of post.guards)if(g.hp)cover.push({...d.local(g.x,g.z),watch:true})
 let brave=false
 crowd.sort((a,b)=>Number(child(a.t))-Number(child(b.t))||a.at-b.at)
 for(const o of crowd){
  if(!isFinite(o.at))continue
  const {x,z,t,seed}=o,old=flights[t.key]
  if(old&&old.until>now){
   if(old.pose==='shout')brave=true
   if(old.len)reserve({x:old.path[0],z:old.path[1],s:(old.path[3]-old.path[0])/old.len,c:(old.path[4]-old.path[1])/old.len,len:old.len})
   if(body){old.face=atan2(old.path[3]-body.x,old.path[4]-body.z);old.after=seed%4?'gaze':'huddle'}
   old.until=max(old.until,now+102+seed%46)
   continue
  }
  const face=atan2(x-alarm.x,z-alarm.z),kid=child(t),n=seed%13
  let pose=n===0?'surrender':n===1?'huddle':'crouch'
  if(!kid&&t.drink)pose='clap'
  else if(!kid&&t.walk&&n===1)pose='faint'
  else if(!kid&&!brave&&t.walk&&['smith','docker','rover','sailor'].includes(t.as)){pose='shout';brave=true}
  const path=[x,z,0],f=flights[t.key]={at:o.at,until:now+102+seed%46,pose,face,path,len:0,after:n%4?'gaze':'huddle',her:women.has(t.as)}
  if(t.walk||t.index>=d.npc.length&&t.index<d.npc.length+d.paths.length)f.resume=streetTime(law,t.key,now)
  // Keep paired travellers on the same side of the road.
  let a=face,adult
  if(kid){
   let best=1.54
   for(const b of crowd){
    const gap=distance(o,b)
    if(!b.t.walk||child(b.t)||gap>best||b.heading==null||b.paired)continue
    const side=(x-b.x)*cos(b.heading)-(z-b.z)*sin(b.heading)
    if(abs(side)<.66||cos(b.heading-face)<.1)continue
    best=gap;adult=b
   }
   if(adult)a=adult.heading
  }
  let best=0,seek,score=0
  if(!d.blocked(t.x,t.z)&&(kid||n>1&&pose==='crouch')){
   for(const c of cover){
    const gap=distance(c,o)
    if(gap<2||gap>16||(c.x-x)*sin(face)+(c.z-z)*cos(face)<gap*.2)continue
    const value=(c.watch?n===2?22:0:c.house?19:13)-gap
    if(value>score){score=value;seek=c}
   }
   if(adult)seek=null
   const bearing=seek?atan2(seek.x-x,seek.z-z):a
   const span=adult?flights[adult.t.key].len+.001:seek?distance(seek,o):9+seed%8
   for(const offset of [0,.42,-.42,.89,-.89,1.3,-1.3,1.53,-1.53]){
    const angle=bearing+offset,s=sin(angle),c=cos(angle)
    if(cos(angle-face)<.01)continue
    let y=d.level(x,z),len=0
    for(let r=.28;r<=span;r+=.28){
     const X=x+s*r,Z=z+c*r,q=d.world(X,Z),Y=d.level(X,Z)
     if(Y<.05||abs(Y-y)>.32||d.runner(q.x,q.z)||!d.reserved(q.x,q.z))break
     let blocked=false
     const near=cells.get(Math.floor(X/2)+Math.floor(Z/2)*1024)
     if(near)for(const b of near){
      if(b===o)continue
      if(!b.len){
       const gap=(X-b.x)**2+(Z-b.z)**2
       if(gap<.41&&gap<(x-b.x)**2+(z-b.z)**2){blocked=true;break}
      }else{
       const u=max(0,min(b.len,(X-b.x)*b.s+(Z-b.z)*b.c))
       if((X-b.x-u*b.s)**2+(Z-b.z-u*b.c)**2<.41){blocked=true;break}
      }
     }
     if(blocked)break
     y=Y;len=r
    }
    if(len>best){best=len;o.heading=angle}
    if(len>=span-.3||len>=8||adult&&offset===0&&len>2)break
   }
  }
  if(best<1.12)path.push(x,z,0)
  else{
   const s=sin(o.heading),c=cos(o.heading)
   if(adult&&o.heading===adult.heading){
    const other=flights[adult.t.key],side=(x-adult.x)*c-(z-adult.z)*s
    adult.paired=true;f.at=other.at
    // Keep the two hands together all the way to cover.
    if(best<other.len-.4)delete other.door
    other.len=other.path[5]=best
    other.path[3]=adult.x+s*best;other.path[4]=adult.z+c*best
    other.link=side>0?'leadLeft':'leadRight'
    f.link=side>0?'leadRight':'leadLeft'
   }
   f.len=best;path.push(x+s*best,z+c*best,best)
   reserve({x,z,s,c,len:best})
   // A runner avoiding another family can take a different door, or
   // carry on past the first metre of shelter. Use the room they entered.
   for(const lot of d.lots){
    if(!lot.inside?.door||lot.shop&&!openShop(w.w,lot.shop))continue
    const end=inShop(lot,{x:path[3],z:path[4]})
    if(abs(end.x)>=lot.w/2||abs(end.z)>=lot.d/2)continue
    if(inShop(lot,o).z>lot.d/2){f.door=lot.x;f.port=d.port.id}
    break
   }
   if(body)f.face=atan2(path[3]-body.x,path[4]-body.z)
  }
 }
 // After the noise dies down somebody goes to the hall for the priest.
 // Pick a clear lane from cover, and come back by the same lane.
 if(body&&post.sent!==post.body.id){
  const hall=d.lots.find(l=>l.great)||d.lots.find(l=>l.hall)
  if(!hall)return
  const x=hall.x,z=hall.z+hall.d/2+1
  let best=Infinity,runner
  for(const o of crowd){
   const f=flights[o.t.key]
   if(!f||f.link||f.her||!o.t.walk||child(o.t)||f.pose==='shout'||f.until<now+30)continue
   const X=f.path[3],Z=f.path[4],gap=hypot(X-x,Z-z)
   if(gap<2||gap>36||gap>=best)continue
   let open=true,y=d.level(X,Z)
   for(let i=1,n=Math.ceil(gap/.23);i<=n;i++){
    const u=X+(x-X)*i/n,v=Z+(z-Z)*i/n,h=d.level(u,v),q=d.world(u,v)
    if(d.blocked(q.x,q.z)||h<.05||abs(h-y)>.32){open=false;break}
    for(const b of crowd){
     const other=flights[b.t.key]
     if(other&&other!==f&&(u-other.path[3])**2+(v-other.path[4])**2<.4){open=false;break}
    }
    if(!open)break
    y=h
   }
   if(open){best=gap;runner=f}
  }
  if(runner){
   runner.errand={x,z,at:now+24,len:best}
   post.sent=post.body.id
  }
 }
}
