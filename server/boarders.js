import {maxHealth} from '../shared/growth.js'
import {loseHands,strikingPower} from './shipHands.js'
import {prizeMate,prizePeople,seaPrizes} from '../shared/seaPrizes.js'
import {crowns} from '../shared/purse.js'
import {winterWild} from '../shared/winter.js'
import {bearingIce} from '../shared/ice.js'
import {reward} from './goods.js'
import {freeHand} from './flotilla.js'
import {earn} from '../shared/regard.js'
import {awake} from './watch.js'
import {openLake} from './deep.js'
import {shipmate} from '../shared/anchorages.js'
import {armedTool} from '../shared/arms.js'
import {prize as splitPrize} from './goods.js'
import {shipDeckPeople} from '../shared/deckPeople.js'
import {hullPlan,deckId,deckLoads} from '../shared/hullDeck.js'
import {inRoom,pacePrize,prizeChest,prizeOpen} from '../shared/cabins.js'
import {hulls,specs,flagship,beamOf,offset,range} from '../shared/navy.js'
import {armCaptain} from '../shared/heavy.js'
import {fighters} from '../shared/combat.js'
import {toShip,toWorld} from '../shared/galleyDeck.js'
import {holdTool} from '../shared/kit.js'
import {falling,chartDeck,deckTick,deckStep,standOn,onDeck} from './decks.js'
import {resetCombat,cover} from './combat.js'
import {leaveAngling} from './angling.js'
import {hands} from './mates.js'
import {defeat} from './navy.js'
import {sureOf,inChest} from '../shared/prize.js'
// Over the rail. The lines are across, the two hulls grind together, and whoever
// wants her has to go and get her. The fighting is the fighting there is on land;
// the floor is hers, and what is left of her crew are standing on it.
const {hypot,abs,min,max,round}=Math
const navs=new Map(),navOf=(h,s)=>{
 const plan=hullPlan(h,s)
 if(!navs.has(plan))navs.set(plan,chartDeck(plan))
 return navs.get(plan)
}
// Plot the deck in the pause between ticks at the first knock. Even a
// long hull has twelve seconds before the first hook can catch.
export function prepareDeck(hull){
 if(!stations.has(hull))setImmediate(()=>{navOf(hull).list();rally(hull)})
}
const group=e=>'ship:'+e.id
const over=p=>p?.travel?.deck?.hull?p.travel.deck:null
const preyOf=(world,s)=>s?.board&&world.w.fleet.enemies.find(e=>e.id===s.board.enemy&&e.hp>0)
const crewOf=(world,e)=>world.w.province.enemies.filter(o=>o.group===group(e)&&o.hp>0)
const across=(world,s)=>hands(world,s).filter(q=>over(q))
const say=(world,s,op,o={})=>{for(const q of hands(world,s))world.emit({type:'boarders',op,only:q.id,...o})}
const tell=(world,p,text,sound='')=>world.msg(text,sound,p.id)
const abreast=(s,e)=>offset(s,s.board.side*((beamOf(specs(s))+beamOf(specs(e)))*.5+1.6),0)
export const alongside=(s,e)=>range(e,abreast(s,e))<1.4
const send=(world,p,o={})=>world.emit({type:'expedition',only:p.id,travel:p.travel,district:p.district,atYard:false,...o})
// Which of her rails is ours.
const ours=(s,e)=>toShip(e,s.x,s.z).x>0?1:-1
// What is left of her people, and where they were when they heard the hooks.
function muster(world,s,e,keel=false){
 const {w}=world,plan=hullPlan(e.hull,e),L=hulls[e.hull].L,marines=e.raidFit==='boarders',n=e.men??(marines?min(7,Math.ceil(e.crew/4)):flagship(e)?e.ruse?.broken?3:5:max(2,min(L>30?5:L>20?4:3,round(e.crew*.2)+1,s.prizes>1?9:s.prizes+2))-(s.order==='steel'?1:0)),lead=(L>=19||e.ruse?.broken)&&!e.headless
 const at=plan.way(ours(s,e)),apart=(a,b)=>hypot(a.x-b.x,a.z-b.z)+abs(a.y-b.y)*2,taken=[{...at,far:1}]
 const pick=list=>{
  let q,far=-1
  for(const o of list){
   let d=Infinity
   for(const t of taken)d=min(d,apart(o,t))
   if(d>far){far=d;q=o}
  }
  if(q)taken.push(q)
  return q
 }
 // They stand together, further along the deck, and never on both sides of you.
 const room=[1,-1].map(f=>plan.spots.filter(o=>o.l===0&&(o.z-at.z)*f>3.1&&apart(o,at)<(hulls[e.hull].lower===hulls[e.hull].guns?12:max(7,L*.4)))),waist=flagship(e)||marines&&room[0].length||room[0].length>=room[1].length*.6?room[0]:room[1],stern=plan.spots.filter(o=>o.l===1&&abs(o.x)<1.6)
 const the=/^The /.test(e.name)?'the '+e.name.slice(4):e.name
 const put=(kind,q,i,name)=>{const W=toWorld(e,q.x,q.z);w.province.enemies.push({id:++w.serial,wild:true,kind,name,people:e.skipper||e.haven&&!flagship(e)?shipmate(e.company,i):undefined,group:group(e),index:i,seat:i,gun:fighters[kind].gun,sailor:true,...e.merchant&&{merchant:true},captain:e.company,hp:round(fighters[kind].hp*(kind==='captain'?.75:.7)),x:W.x,z:W.z,y:q.y,angle:0,walk:0,wind:0,stun:w.time+(kind==='captain'?2:1.5+i*.75),next:w.time+3+i*.7,...(kind==='captain'?{waits:w.time+16,as:w.serial%2?'lord':'captain'}:{}),beat:i,deck:{id:deckId(e),hull:e.hull,hunt:deckLoads(e)&&e.hunt,x:q.x,z:q.z,y:q.y,a:0}})}
 for(let i=0;i<(flagship(e)?n:max(1,n));i++){
  const reserve=(flagship(e)||marines)&&i>=3&&room[1].length
  const q=pick(reserve?room[1]:waist.length?waist:plan.spots)
  const kind=keel?(i?'bandit':'outrider'):flagship(e)?['duelist','vanguard','outrider','mauler','vanguard'][i%5]:['corsair','outrider','duelist','vanguard','mauler'][i%5]
  put(kind,q,i,keel?'Gral hook bearer':prizeMate(e,i)||'Hand of '+the)
  if(!keel&&e.hunt){
   const folk=prizePeople(e,i)
   if(folk)w.province.enemies.at(-1).people=folk
  }
  if(keel){
   const o=w.province.enemies.at(-1)
   Object.assign(o,{people:'gral',keel:s.id,full:o.hp})
   o.deck.id='p:'+s.id
  }
  if(marines&&reserve)Object.assign(w.province.enemies.at(-1),{wave:2,waits:w.time+32})
  if(flagship(e)){
   const man=w.province.enemies.at(-1)
   if(kind==='vanguard'||kind==='mauler'){
    armCaptain(man,kind==='mauler'?'hammer':'axe')
    man.plate=kind==='mauler'?10:6
    man.name='Urvek’s guard'
   }
   man.hp=man.full=fighters[kind].hp
   if(reserve){man.wave=2;man.waits=w.time+38}
  }
 }
 if(lead){
  const q=pick(stern.length?stern:plan.spots)
  put('captain',q,n,e.skipper||seaPrizes[e.hunt]?.captain||'Master of '+the)
  if(flagship(e)||e.ruse?.broken){
   const master=w.province.enemies.at(-1)
   armCaptain(master,'blade')
   // Keep the same captain even when a different number of hands muster.
   const as={night:'captain',bellows:'deckhand',needle:'captain',queen:'captain',warden:'sailor'}[e.hunt]||'lord'
   Object.assign(master,{name:seaPrizes[e.hunt]?.captain||master.name,people:seaPrizes[e.hunt]?.people||'human',as,plate:e.hunt==='night'?4:8})
   if(flagship(e))Object.assign(master,{flagCaptain:true,plate:22,waits:w.time+48})
  }
 }
 e.men=max(1,n)
}
// When the hooks come the other way, fight on the visitor deck of our own
// ship. The muster is temporary. No opposing ship or prize enters the fleet.
const stations=new Map()
function rally(hull){
 if(stations.has(hull))return stations.get(hull)
 const plan=hullPlan(hull),at=plan.way(-1)
 const near=plan.spots.filter(q=>!q.l).sort((a,b)=>range(a,at)-range(b,at))
 const places=[at]
 for(const q of near){
  if(places.every(o=>range(o,q)>.9))places.push(q)
  if(places.length>=hulls[hull].hands)break
 }
 stations.set(hull,places)
 return places
}
export function overTheSide(world,s,crew,men=min(4,crew.length+1)){
 const places=rally(s.hull),at=places[0]
 muster(world,s,{hull:s.hull,x:s.x,z:s.z,yaw:s.yaw,id:'keel:'+s.id,men,headless:true},true)
 const foes=world.w.province.enemies.filter(o=>o.keel===s.id)
 s.anchor=true;s.sail=s.oars=0
 for(const [i,p] of crew.entries()){
  leaveAngling(world,p);resetCombat(world.marches,p)
  p.guard=p.aim=p.atYard=false;p.district=''
  const q=places[i]||at,foe=foes[0].deck,yaw=Math.atan2(foe.x-q.x,q.z-foe.z)
  p.walkAt=world.w.time;p.walkCredit=1;p.safe=world.w.time+1.6
  p.travel={pitch:0,steps:0,safe:p.safe,deck:{id:'p:'+s.id,hull:s.hull,visitor:s.id,keel:world.w.time+90,x:q.x,y:q.y,z:q.z,yaw}}
  if(!armedTool(p.tool))holdTool(p,'sword')
  standOn(p,s);send(world,p,{tool:p.tool})
  tell(world,p,'Hooks on the rail! Drive them off.','knock')
 }
}
export function storm(world,p){
 const s=p.ship,b=s?.board,e=preyOf(world,s),{w}=world
 // Whoever is in the water between them may use the hooks for a ladder.
 const wet=!!e&&!!p.travel?.swim&&(l=>hypot(max(0,abs(l.x)-hulls[e.hull].B/2),max(0,abs(l.z)-hulls[e.hull].L/2))<4)(toShip(e,p.travel.x,p.travel.z))
 if(!e||p.travel&&!wet||p.down||p.hp<=0||p.soar||p.flight||!s.active)return
 if(!alongside(s,e))return tell(world,p,'Wait until the lines are tight')
 const plan=hullPlan(e.hull,e),at=plan.way(ours(s,e)),mates_=across(world,s),fresh=!mates_.length&&!b.clear&&!crewOf(world,e).length
 // Two do not land on one spot.
 const free=plan.spots.filter(o=>o.l===0&&hypot(o.x-at.x,o.z-at.z)<2.2&&!mates_.some(q=>hypot(q.travel.deck.x-o.x,q.travel.deck.z-o.z)<.9)&&!crewOf(world,e).some(q=>hypot(q.deck.x-o.x,q.deck.z-o.z)<1)),q=free.sort((a,c)=>hypot(a.x-at.x,a.z-at.z)-hypot(c.x-at.x,c.z-at.z))[0]||at
 leaveAngling(world,p);resetCombat(world.marches,p)
 p.guard=p.aim=p.atYard=false;p.district='';e.fire=s.fire=0
 let yaw=q.x>0?-Math.PI/2:Math.PI/2
 if(fresh)muster(world,s,e)
 else if(!b.clear&&mates_.length)e.men=crewOf(world,e).filter(o=>o.kind!=='captain').length
 // You land looking at whoever is nearest.
 const foe=crewOf(world,e).filter(o=>abs(o.deck.y-q.y)<1).sort((a,c)=>hypot(a.deck.x-q.x,a.deck.z-q.z)-hypot(c.deck.x-q.x,c.deck.z-q.z))[0]
 if(foe)yaw=Math.atan2(foe.deck.x-q.x,-(foe.deck.z-q.z))
 p.travel={x:0,z:0,y:q.y,yaw:0,pitch:0,steps:0,swim:false,depth:0,safe:w.time+1.6,deck:{id:deckId(e),hull:e.hull,hunt:deckLoads(e)&&e.hunt,x:q.x,z:q.z,y:q.y,yaw}};p.safe=w.time+1.6;p.walkAt=w.time;p.walkCredit=1
 if(!armedTool(p.tool))holdTool(p,'sword')
 standOn(p,e);b.foot=true;b.how=''
 send(world,p,{tool:p.tool,haul:wet,boarders:{op:'over',id:e.id,name:e.name,side:ours(s,e)}});say(world,s,'storm',{by:p.id,name:e.name})
}
// Back where they came from: their own ship is lying right there.
function home(world,p,op,o={}){
 resetCombat(world.marches,p);p.travel=null;p.district='';p.guard=p.aim=false;delete p.down;if(p.hp<=0)p.hp=55;holdTool(p,'hands')
 // The last swing of a sword must not be the first shot of a gun.
 const s=p.ship,yard=!s?.active;if(yard)p.atYard=true
 if(s?.ready)for(const k of ['left','right','deck'])s.ready[k]=max(s.ready[k]||0,world.w.time+4)
 world.emit({type:'expedition',only:p.id,travel:null,district:'',atYard:yard,boarders:{op,...o}})
}
function letGo(world,s,e,wait=0){
 if(s?.board)s.board=null
 if(wait)s.hooks=world.w.time+wait
 if(e){e.lock=0;e.anchor=false}
 dismiss(world,e)
}
function dismiss(world,e){const land=world.w.province;if(e&&land.enemies.some(o=>o.group===group(e)))land.enemies=land.enemies.filter(o=>o.group!==group(e))}
// Beaten. They do not kill anybody: they pick you up and throw you back.
export function thrownBack(world,p){
 const s=p.ship,e=preyOf(world,s),had=s?s.crew:0;p.hp=55;p.safe=world.w.time+3
 if(over(p)?.keel){
  home(world,p,'back')
  return tell(world,p,'They cut the lashings and slip away.','splash')
 }
 if(s)loseHands(world,s,2,true)
 const lost=had-(s?s.crew:0)
 let rem=0
 if(e){const left=crewOf(world,e);e.men=max(1,left.filter(o=>o.kind!=='captain').length);e.headless=!left.some(o=>o.kind==='captain');rem=e.men+(e.headless?0:1);e.crew=max(1,min(e.crew,rem))}
 home(world,p,'thrown',{name:e?.name,left:rem})
 const left=across(world,s).find(q=>q.down)
 if(left)tell(world,p,left.name+' is still down over there. Climb back over to help.','toll')
 if(e&&!across(world,s).length){
  letGo(world,s,e,9)
  const handsNote=lost?lost+(lost===1?' hand lost':' hands lost')+' ('+s.crew+' left)':'no hands lost'
  tell(world,p,'Thrown back from '+e.name+'  ·  '+handsNote+'  ·  '+rem+' left aboard her, still afloat (9 s to re-grapple)','toll')
 }
}
// What was in the captain's chest, for whoever has her.
export function open(world,s,e,p,brought=false){
 if(!e.chest)freeHand(world,s,e)
 e.chest=true
 if(e.merchant){
  const d=world.w.province.damageAtSea?.[e.merchant]
  if(d)d.plundered=true
 }
 const n=inChest(e);splitPrize(world,s,n);say(world,s,'chest',{by:p?.id||0,n,log:sureOf(e),brought})
}
export function boardersAction(world,p,a){
 if(a.op==='storm')return storm(world,p)
 const d=over(p),s=p.ship,e=preyOf(world,s),{w}=world;if(!d||!e||p.hp<=0||deckId(e)!==d.id)return
 const plan=hullPlan(e.hull,e),near=(q,r)=>hypot(q.x-d.x,q.z-d.z)<r&&abs(q.y-d.y)<.8
 if(a.op==='back'){
  if(!near(plan.way(ours(s,e)),3.4)&&!(prizeOpen(s,e)&&inRoom(e,d)))return
  return home(world,p,'back')
 }
 if(a.op==='chest'){
  if(!s.board.clear)return tell(world,p,'Not while they are still at it')
  const box=prizeChest(e,d)
  if(e.chest||!box||hypot(box.x-d.x,box.z-d.z)>2.4)return
  return open(world,s,e,p)
 }
 if(a.op==='colours'){
  if(!s.board.clear)return tell(world,p,'Not while they are still at it')
  if(!near(plan.colours,2.4))return
  const crew=across(world,s)
  // Nobody forgets a chest. If you did, the hands did not.
  if(!e.chest)open(world,s,e,p,true)
  dismiss(world,e);s.board=null
  // Somebody has a look at the worst of it.
  for(const q of crew){q.hp=max(q.hp,min(maxHealth(q),q.hp+35));home(world,q,'prize',{name:e.name})}
  return defeat(world,e,s,true)
 }
}
const visitorShip=(world,d)=>world.active.get(d.visitor)?.ship||world.w.fleet?.enemies?.find(e=>e.id===d.visitor||deckId(e)===d.id)
export function boardersMove(world,p,a){
 const guest=p.travel.deck.visitor
 if(guest!=null){
  const ship=visitorShip(world,p.travel.deck)
  if(ship)deckStep(world,p,a,ship,hullPlan(ship.hull).pacing)
  return
 }
 const e=preyOf(world,p.ship),d=over(p);if(!e||deckId(e)!==d.id)return home(world,p,'lost')
 // deckStep normally lets a walker catch up round a corner. On a prize
 // the same x and z can lead to three floors. Keep the swept position
 // when somebody pushes at a closed hatch or misses the stair.
 const move={...a,deck:{...a.deck}}
 let blocked=false
 deckStep(world,p,move,e,(q,dx,dz)=>{
  pacePrize(p.ship,e,q,dx,dz)
  blocked=hypot(move.deck.x-q.x,move.deck.z-q.z)>.05
  if(blocked)Object.assign(move.deck,q)
 })
 if(blocked)send(world,p)
}
// A captain watches from the quarterdeck until it starts to look expensive.
const keelGround=(world,s)=>s.winterCamp?winterWild(world.atlas,world.w.province,s.x,s.z,28):openLake(world,s,24)
export function boarderTick(world,o){
 if(o.keel!=null){
  const s=world.active.get(o.keel)?.ship
  if(s?.active&&keelGround(world,s))deckTick(world,o,s,navOf(o.deck.hull))
  return
 }
 const e=world.w.fleet.enemies.find(e=>deckId(e)===o.deck.id);if(!e)return
 if(o.waits){
  const near=[...world.active.values()].some(p=>p.travel?.deck?.id===o.deck.id&&hypot(p.travel.deck.x-o.deck.x,p.travel.deck.z-o.deck.z)<4&&abs(p.travel.deck.y-o.deck.y)<1)
  const waiting=o.wave?crewOf(world,e).some(q=>!q.wave&&!q.flagCaptain):crewOf(world,e).length>(o.flagCaptain?1:2)
  if(world.w.time<o.waits&&!near&&!o.flash&&waiting){standOff(world,o,e);return}
  delete o.waits
 }
 deckTick(world,o,e,navOf(o.deck.hull,e))
}
function standOff(world,o,e){
 onDeck(o,e);o.walk=0;const p=across(world,world.active.get(e.lock)?.ship||{})[0]||[...world.active.values()].find(p=>p.travel?.deck?.id===o.deck.id)
 if(p){o.angle=Math.atan2(-(p.travel.x-o.x),-(p.travel.z-o.z));o.deck.a=o.angle+e.yaw}
}
// The rest of the crew stay by the lines, and they have a bow or two between them.
function covering(world,s,e,b){
 const {w}=world;b.volley??=w.time+5;if(w.time<b.volley||s.crew<3)return
 const men=across(world,s),far=o=>min(...men.map(p=>hypot(p.travel.deck.x-o.deck.x,p.travel.deck.z-o.deck.z))),list=crewOf(world,e).filter(o=>!o.waits&&!(o.stun>w.time)&&far(o)>1.9).sort((a,c)=>far(a)-far(c))
 if(!list.length)return
 const h=specs(s),l=toShip(s,e.x,e.z),z=((round(w.time*10)%7)/7-.5)*h.L*.36,at=toWorld(s,Math.sign(l.x)*(h.B/2-.5),z)
 const players=[...world.active.values()],friends=[]
 for(const p of players){
  if(p.travel){friends.push(p.travel);continue}
  const d=world.helms.get(p.id)?.deck
  if(d?.ship===s.id&&p.ship===s)friends.push({...toWorld(s,d.x,d.z),y:d.y})
 }
 for(const q of shipDeckPeople(w,s,players,w.fleet.enemies,{helms:world.helms}))friends.push(q.at)
 const sent=list.some(o=>!o.surrendered&&cover(world.marches,men[0],{...at,y:h.H+1.7},{x:o.x,y:o.y+1.12,z:o.z},round(11*strikingPower(s)),{group:group(e),friends}))
 b.volley=w.time+(sent?max(3.6,8-s.crew*.18-(s.order==='steel'?1.5:0)):.3)
}
// A saved captain can still be on the prize when a friend opens
// the lake first. Keep just this grapple, including the defenders.
// A loose lock left by a ship that has cut away is not enough.
export function waitingAtRail(world,e){
 if(!e.lock||world.active.has(e.lock)||e.hp<=0)return false
 const owner=Object.values(world.people).find(p=>p.id===e.lock),s=owner?.ship
 // Losing the line before shutdown clears the captain's foot position.
 // The reciprocal hook still identifies the ship until they return.
 return s?.active&&s.hp>0&&s.board?.enemy===e.id&&!hands(world,s).length
}
export function tickBoarders(world){
 const {w}=world,land=w.province;if(!land?.enemies||!w.fleet)return
 const held=new Set()
 for(const e of w.fleet.enemies)if(waitingAtRail(world,e))held.add(group(e))
 for(const p of world.active.values()){
  const s=p.ship,e=preyOf(world,s);if(s?.board&&e)held.add(group(e))
  if(p.travel?.fall){falling(world,p);continue}
  const d=over(p);if(!d)continue
  if(d.keel){
   const aboard=s?.active&&world.active.has(s.id)&&awake(world,p)&&d.keel>w.time&&keelGround(world,s)
   if(aboard&&land.enemies.some(o=>o.keel===s.id&&o.hp>0)){
    held.add('ship:keel:'+s.id);standOn(p,s)
   }else{
    home(world,p,'back')
    if(aboard&&s.winterCamp){
     const c=s.winterCamp
     if(c.wave&&c.wave<3){
      c.next=w.time+22
      tell(world,p,'Another hook on the ice. Catch your breath.','knock')
     }else{
      const last=c.wave===3
      reward(world,p,{gold:last?32:8,fish:last?6:2})
      tell(world,p,last?'The last hook falls. A purse of '+crowns(32)+' and six fish.':'Clear deck. '+crowns(8)+' and two fish in the net.','coin')
     }
    }
    if(aboard){earn(p,{gral:3});tell(world,p,'Clear deck. A salute from the water.','splash')}
   }
   continue
  }
  if(d.visitor!=null){
   const o=visitorShip(world,d)
   if(o&&(o.id<0||o.active)&&o.hp>0)standOn(p,o)
   else{delete p.travel.deck;Object.assign(p.travel,{swim:true,y:-.59});send(world,p)}
   continue
  }
  if(!e||deckId(e)!==d.id||!s.active)home(world,p,'lost');else standOn(p,e)
 }
 for(const s of new Set([...world.active.values()].map(p=>p.ship))){
  const b=s?.board;if(!b)continue
  const e=preyOf(world,s);if(!e)continue
  const foot=across(world,s).length>0
  if(b.foot&&!foot)b.until=w.time+4
  if(!!b.foot!==foot)b.foot=foot
  if(foot&&!b.clear)covering(world,s,e,b)
  if(foot&&!b.clear&&!crewOf(world,e).length){b.clear=true;e.men=0;say(world,s,'clear',{name:e.name})}
  e.cabinOpen=!!b.clear
 }
 // Nobody stands on a deck that has gone.
 const lost=o=>o.deck?.hull&&!held.has(o.group);if(land.enemies.some(lost))land.enemies=land.enemies.filter(o=>!lost(o))
}

// A crack belongs to the people who heard it. On a long watch the hands
// below knock at dusk and climb the following night, three times in all.
export function iceBoarders(world,s,crew){
 const {w,atlas:t}=world,c=s.winterCamp,now=w.time,dusk=now%2400
 const depth=-t.height(s.x,s.z)
 if(c.fighting){
  if(hands(world,s).some(o=>over(o)?.keel))return
  delete c.fighting
  if(!c.next)delete c.wave
 }
 if(hulls[s.hull].sealed||!crew.length||!world.active.has(s.id)||depth<9||c.tow||!keelGround(world,s)){
  delete c.crack;delete c.next;delete c.wave
  return
 }
 const say=(text,sound='knock')=>{for(const p of crew)tell(world,p,text,sound)}
 if(!c.knock&&depth>=13&&crew.length>=2&&dusk>=1090&&dusk<1330&&(Math.floor(now/2400)+s.id)%4===0){
  c.knock=now-dusk+2400+1480
  say('Three knocks below. Tomorrow night they will come in three watches. Sleep ashore to miss them.')
 }
 if(!c.crack){
  const night=c.knock&&now>=c.knock&&now<c.knock+600&&crew.length>1&&!c.long
  c.quiet??=now+180
  if(c.next?now<c.next:!night&&c.quiet>now)return
  if(crew.some(p=>p.fishing)||c.visitor)return
  const side=hulls[s.hull].B*.5+1.9
  const hole=[side,-side].map(x=>({...offset(s,x,0),side:Math.sign(x)})).find(q=>bearingIce(t,q.x,q.z))
  if(!hole)return
  if(night){c.wave=0;c.long=true}
  delete c.next
  prepareDeck(s.hull)
  c.crack={...hole,at:now,ids:crew.map(p=>p.id)}
  say('Ice splitting to '+(hole.side>0?'starboard':'port')+'! Hooks below. Eight seconds.','collapse')
  return
 }
 const {ids,at}=c.crack
 crew=crew.filter(p=>ids.includes(p.id)&&!p.fishing)
 if(!crew.length||now>at+10){delete c.crack;return}
 if(now<at+8)return
 delete c.crack
 c.quiet=now+2400
 c.fighting=true
 if(c.wave!=null)c.wave++
 overTheSide(world,s,crew,min(3,crew.length))
}
