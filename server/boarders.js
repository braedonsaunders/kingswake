import {armedTool} from '../shared/arms.js'
import {prize as splitPrize} from './goods.js'
import {hullPlan,deckId} from '../shared/hullDeck.js'
import {hulls,specs,beamOf,offset,range} from '../shared/navy.js'
import {fighters} from '../shared/combat.js'
import {toShip,toWorld} from '../shared/steamDeck.js'
import {walkable} from '../shared/lakeside.js'
import {holdTool} from '../shared/kit.js'
import {chartDeck,deckTick,deckStep,standOn,onDeck} from './decks.js'
import {resetCombat,cover} from './combat.js'
import {leaveAngling} from './angling.js'
import {hands} from './mates.js'
import {defeat} from './navy.js'
import {sureOf,inChest} from '../shared/prize.js'
// Over the rail. The lines are across, the two hulls grind together, and whoever
// wants her has to go and get her. The fighting is the fighting there is on land;
// the floor is hers, and what is left of her crew are standing on it.
const {hypot,abs,min,max,round}=Math
const navs=new Map(),navOf=h=>{if(!navs.has(h))navs.set(h,chartDeck(hullPlan(h)));return navs.get(h)}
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
function muster(world,s,e){
 const {w}=world,plan=hullPlan(e.hull),L=hulls[e.hull].L,n=e.men??max(2,min(L>30?5:L>20?4:3,round(e.crew*.2)+1,s.prizes>1?9:s.prizes+2))-(s.order==='steel'?1:0),lead=L>=19&&!e.headless
 const at=plan.way(ours(s,e)),apart=(a,b)=>hypot(a.x-b.x,a.z-b.z)+abs(a.y-b.y)*2,taken=[{...at,far:1}]
 const pick=list=>{const q=list.reduce((a,o)=>{const d=min(...taken.map(t=>apart(o,t)));return !a||d>a.d?{...o,d}:a},null);if(q)taken.push(q);return q}
 // They stand together, further along the deck, and never on both sides of you.
 const room=[1,-1].map(f=>plan.spots.filter(o=>o.l===0&&(o.z-at.z)*f>3.1&&apart(o,at)<max(7,L*.4))),waist=room[0].length>=room[1].length*.6?room[0]:room[1],stern=plan.spots.filter(o=>o.l===1&&abs(o.x)<1.6)
 const the=/^The /.test(e.name)?'the '+e.name.slice(4):e.name
 const put=(kind,q,i,name)=>{const W=toWorld(e,q.x,q.z);w.province.enemies.push({id:++w.serial,wild:true,kind,name,group:group(e),index:i,gun:fighters[kind].gun,sailor:true,...e.merchant&&{merchant:true},captain:e.company,hp:round(fighters[kind].hp*(kind==='captain'?.75:.7)),x:W.x,z:W.z,y:q.y,angle:0,walk:0,wind:0,stun:w.time+(kind==='captain'?2:1.5+i*.75),next:w.time+3+i*.7,...(kind==='captain'?{waits:w.time+16,as:w.serial%2?'lord':'captain'}:{}),beat:i,deck:{id:deckId(e),hull:e.hull,x:q.x,z:q.z,y:q.y}})}
 for(let i=0;i<max(1,n);i++){const q=pick(waist.length?waist:plan.spots);put(['corsair','outrider','duelist','vanguard','mauler'][i%5],q,i,'Hand of '+the)}
 if(lead){const q=pick(stern.length?stern:plan.spots);put('captain',q,n,'Master of '+the)}
 e.men=max(1,n)
}
export function storm(world,p){
 const s=p.ship,b=s?.board,e=preyOf(world,s),{w}=world
 // Whoever is in the water between them may use the hooks for a ladder.
 const wet=!!e&&!!p.travel?.swim&&(l=>hypot(max(0,abs(l.x)-hulls[e.hull].B/2),max(0,abs(l.z)-hulls[e.hull].L/2))<4)(toShip(e,p.travel.x,p.travel.z))
 if(!e||p.travel&&!wet||p.down||p.hp<=0||p.soar||p.flight||!s.active)return
 if(!alongside(s,e))return tell(world,p,'Wait until the lines are tight')
 const plan=hullPlan(e.hull),at=plan.way(ours(s,e)),mates_=across(world,s),fresh=!mates_.length&&!b.clear&&!crewOf(world,e).length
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
 p.travel={x:0,z:0,y:q.y,yaw:0,pitch:0,steps:0,swim:false,depth:0,safe:w.time+1.6,deck:{id:deckId(e),hull:e.hull,x:q.x,z:q.z,y:q.y,yaw}};p.safe=w.time+1.6;p.walkAt=w.time;p.walkCredit=1
 if(!armedTool(p.tool))holdTool(p,'sword')
 standOn(p,e);b.foot=true;b.how=''
 send(world,p,{tool:p.tool,haul:wet,boarders:{op:'over',id:e.id,name:e.name,side:ours(s,e)}});say(world,s,'storm',{by:p.id,name:e.name})
}
// Back where they came from: their own ship is lying right there.
function home(world,p,op,o={}){
 resetCombat(world.marches,p);p.travel=null;p.district='';p.guard=p.aim=false;delete p.down;holdTool(p,'hands')
 // The last swing of a sword must not be the first shot of a gun.
 const s=p.ship;if(s?.ready)for(const k of ['left','right','deck'])s.ready[k]=max(s.ready[k]||0,world.w.time+4)
 world.emit({type:'expedition',only:p.id,travel:null,district:'',atYard:false,boarders:{op,...o}})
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
 const s=p.ship,e=preyOf(world,s);p.hp=55;p.safe=world.w.time+3
 if(s)s.crew=max(1,s.crew-2)
 if(e){const left=crewOf(world,e);e.men=max(1,left.filter(o=>o.kind!=='captain').length);e.headless=!left.some(o=>o.kind==='captain')}
 home(world,p,'thrown',{name:e?.name,left:e?e.men+(e.headless?0:1):0})
 const left=across(world,s).find(q=>q.down)
 if(left)tell(world,p,left.name+' is still down over there. Climb back over to help.','toll')
 if(e&&!across(world,s).length){letGo(world,s,e,9);tell(world,p,'They throw you back over the rail  ·  '+(e.men+(e.headless?0:1))+' of them left','toll')}
}
// What was in the captain's chest, for whoever has her.
export function open(world,s,e,p,brought=false){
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
 const plan=hullPlan(e.hull),near=(q,r)=>hypot(q.x-d.x,q.z-d.z)<r&&abs(q.y-d.y)<.8
 if(a.op==='back'){
  if(!near(plan.way(ours(s,e)),3.4))return
  return home(world,p,'back')
 }
 if(a.op==='over'){
  const dir=[Math.sin(d.yaw),-Math.cos(d.yaw)];if(!plan.overside(d,...dir))return
  // On the side where the other ship lies there is no water to fall into.
  const side=Math.sign(d.x||1);if(side===ours(s,e)&&abs(d.z)<plan.half*.72)return home(world,p,'back')
  const at=toWorld(e,abs(d.z)>plan.half*.8&&abs(dir[1])>.5?0:side*(plan.B/2+1.5),abs(d.z)>plan.half*.8&&abs(dir[1])>.5?Math.sign(d.z)*(plan.half+1.6):d.z),q={x:at.x,z:at.z,y:0,yaw:p.travel.yaw,pitch:0,steps:0,swim:true,depth:0}
  walkable(world.atlas,q,at.x,at.z,w.province);resetCombat(world.marches,p);p.travel={...q,swim:true};p.walkAt=w.time;p.walkCredit=2
  return send(world,p,{boarders:{op:'wet'}})
 }
 if(a.op==='chest'){
  if(!s.board.clear)return tell(world,p,'Not while they are still at it')
  if(e.chest||!near(plan.chest,2.4))return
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
  for(const q of crew){q.hp=max(q.hp,min(100,q.hp+35));home(world,q,'prize',{name:e.name})}
  return defeat(world,e,s,true)
 }
}
export function boardersMove(world,p,a){
 const e=preyOf(world,p.ship),d=over(p);if(!e||deckId(e)!==d.id)return home(world,p,'lost')
 if(!deckStep(world,p,a,e,hullPlan(d.hull).pacing))send(world,p)
}
// A captain watches from the quarterdeck until it starts to look expensive.
export function boarderTick(world,o){
 const e=world.w.fleet.enemies.find(e=>deckId(e)===o.deck.id);if(!e)return
 if(o.waits){
  const near=[...world.active.values()].some(p=>p.travel?.deck?.id===o.deck.id&&hypot(p.travel.deck.x-o.deck.x,p.travel.deck.z-o.deck.z)<4&&abs(p.travel.deck.y-o.deck.y)<1)
  if(world.w.time<o.waits&&!near&&!o.flash&&crewOf(world,e).length>2){standOff(world,o,e);return}
  delete o.waits
 }
 deckTick(world,o,e,navOf(o.deck.hull))
}
function standOff(world,o,e){
 onDeck(o,e);o.walk=0;const p=across(world,world.active.get(e.lock)?.ship||{})[0]||[...world.active.values()].find(p=>p.travel?.deck?.id===o.deck.id)
 if(p)o.angle=Math.atan2(-(p.travel.x-o.x),-(p.travel.z-o.z))
}
// The rest of the crew stay by the lines, and they have a bow or two between them.
function covering(world,s,e,b){
 const {w}=world;b.volley??=w.time+5;if(w.time<b.volley||s.crew<3)return
 const men=across(world,s),far=o=>min(...men.map(p=>hypot(p.travel.deck.x-o.deck.x,p.travel.deck.z-o.deck.z))),list=crewOf(world,e).filter(o=>!o.waits&&!(o.stun>w.time)&&far(o)>1.9).sort((a,c)=>far(a)-far(c))
 if(!list.length)return
 b.volley=w.time+max(3.6,8-s.crew*.18-(s.order==='steel'?1.5:0))
 const o=list[0],h=specs(s),l=toShip(s,e.x,e.z),z=((round(w.time*10)%7)/7-.5)*h.L*.36,at=toWorld(s,Math.sign(l.x)*(h.B/2-.5),z)
 cover(world.marches,men[0],{x:at.x,y:h.H+1.7,z:at.z},{x:o.x,y:o.y+1.12,z:o.z},11)
}
export function tickBoarders(world){
 const {w}=world,land=w.province;if(!land?.enemies||!w.fleet)return
 const held=new Set()
 for(const p of world.active.values()){
  const s=p.ship,e=preyOf(world,s);if(s?.board&&e)held.add(group(e))
  const d=over(p);if(!d)continue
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
 }
 // Nobody stands on a deck that has gone.
 const lost=o=>o.deck?.hull&&!held.has(o.group);if(land.enemies.some(lost))land.enemies=land.enemies.filter(o=>!lost(o))
}
