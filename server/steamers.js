import {steamHelm,pilotTick,pilotOf} from './paddle.js'
import {damageBoat} from './marine.js'
import {armedTool} from '../shared/arms.js'
import {give as credit,pay as debit} from './goods.js'
import {ships,shipOf,steamAt,stopped,lagOf,hastened,fare,stay,callsAt,wheelGone,givesIn,mended} from '../shared/steamers.js'
import {headOf} from '../shared/ferries.js'
import {lay,alongside,plank,office,aboard as spots,standing,unwalled,pacing,overside,overOwn,toWorld,toShip,free,Y0,Y1,Y2} from '../shared/steamDeck.js'
import {numbers,inBox,purser,purses,crew,places,supper,today,DAY,whistles,roster} from '../shared/steamLife.js'
import {whereabouts,boards,spot} from '../shared/steamFear.js'
import {fighters} from '../shared/combat.js'
import {specs} from '../shared/navy.js'
import {walkable} from '../shared/lakeside.js'
import {wellFed} from '../shared/keepers.js'
import {leaveAngling} from './angling.js'
import {stopRace} from './races.js'
import {resetCombat} from './combat.js'
import {deckTick,deckStep,standOn} from './decks.js'
import {holdTool} from '../shared/kit.js'
import {pullUp,chase} from './navy.js'
import {hands,aboard} from './mates.js'
import {roadThreat} from '../shared/marches.js'
import {wanted} from './justice.js'
import {tell as lore} from './places.js'
// The Thripp Line, as far as anybody can lay a hand on it. Where the ships are
// is nobody's business here; the clock sees to that. What is kept is who is
// aboard, who has paid, which box has been opened and who has been told to stop.
const {hypot,abs,min,max,floor,round,sin,cos,PI,atan2}=Math
const side=o=>lay(specs(o).B)
const GATE={x:5.75,z:plank.z},book=w=>w.province.steam??={},page=(w,id)=>book(w)[id]??={}
export const deckOf=p=>p?.travel?.deck||null
export const poseOf=(world,id)=>steamAt(world.atlas,shipOf.get(id),world.w.time,book(world.w)[id],{})
const tell=(world,p,text,sound='')=>world.msg(text,sound,p.id)
const say=(world,id,op,o={})=>world.emit({type:'steam',id,op,...o})
const place=(world,p,s=poseOf(world,p.travel.deck.id))=>standOn(p,s)
const send=(world,p,o={})=>world.emit({type:'expedition',only:p.id,travel:p.travel,district:p.district,atYard:false,...o})
function settle(world,p,id,x,z,yaw){
 const y=standing(x,z,Y0+.2)?.[0]??Y0
 leaveAngling(world,p);if(p.race)stopRace(world,p,'left');resetCombat(world.marches,p)
 p.atYard=false;p.district='';p.guard=p.aim=false;p.travel={x:0,z:0,y,yaw:0,pitch:0,steps:0,swim:false,depth:0,deck:{id,x,z,y,yaw}};p.walkAt=world.w.time;p.walkCredit=1
 place(world,p)
}
// --- On and off -----------------------------------------------------------------
const near=(s,q)=>{const l=toShip(s,q.x,q.z);return hypot(l.x-plank.x-1.6,l.z-plank.z)}
function board(world,p,a){
 const {w}=world,s=shipOf.has(a.id)&&poseOf(world,a.id);if(!s||deckOf(p)||p.hp<=0||p.soar||p.flight)return
 const name=s.ship.name,L=p.line??={},st=book(w)[a.id]
 if(p.travel){
  const q=p.travel
  if(q.swim){
   if(alongside(s,q)>9||abs(s.speed)>1.2)return tell(world,p,'She is moving too fast to catch hold')
   const side=toShip(s,q.x,q.z).x>0?1:-1;settle(world,p,a.id,side*GATE.x,GATE.z,side*-.45);fetch(world,p,s);send(world,p,{steam:{id:a.id,op:'aboard',wet:true}})
   if(L.barred>w.time||st?.angry>w.time)return alarm(world,p,a.id,'known')
   if(L.paid!==a.id)ticket(world,p,a.id);return
  }
  if(!s.port||s.at<4||s.left<4||q.swim||near(s,q)>4.6||abs(q.y-s.head.top)>1.4)return tell(world,p,'She has taken in her plank')
  if(roadThreat(w,q))return tell(world,p,'Not with somebody after you')
  if(p.justice?.level)return tell(world,p,'“Not with the watch looking for you,” says the hand at the plank')
  if(L.barred>w.time)return tell(world,p,'“Not you,” says the hand at the plank. “Not today.”')
  if(p.ship?.bill&&!p.mate)return tell(world,p,'Your freight has to go by ship')
  if(p.gold<fare)return tell(world,p,'A ticket is '+fare+' crowns')
  debit(p,{gold:fare});L.paid=a.id;L.stow=false
  settle(world,p,a.id,GATE.x,GATE.z,-.45)
  send(world,p,{steam:{id:a.id,op:'aboard'}});say(world,a.id,'bell');return
 }
 const o=p.ship;if(!o?.active||p.mate||o.hp<=0)return
 if(o.board)return
 if(alongside(s,o)>34)return tell(world,p,'Bring her closer')
 if(abs((o.speed||0)-(s.speed||0))>7&&alongside(s,o)>14)return tell(world,p,'Match her speed')
 const crewmates=hands(world,o).filter(q=>q!==p&&aboard(q));if(crewmates.length)return tell(world,p,crewmates[0].name+' is still aboard with you')
 tow(world,p,s)
 settle(world,p,a.id,-GATE.x,GATE.z,.45)
 send(world,p,{steam:{id:a.id,op:'aboard',sea:true}})
 if(st?.angry>w.time||L.barred>w.time)return alarm(world,p,a.id,L.barred>w.time?'known':'shot')
 if(L.paid!==a.id)ticket(world,p,a.id)
}
function ticket(world,p,id){
 const {w}=world,L=p.line
 if(p.gold>=fare){debit(p,{gold:fare});L.paid=id;L.stow=false;tell(world,p,'The purser meets you at the rail with a ticket  ·  −'+fare+' crowns','coin')}
 else{L.stow=true;tell(world,p,'No crowns for a ticket. You are put down as freight, as far as the next town')}
}
// Wave, and a passenger boat stops for you. Blow her own whistle at her and she
// stops whether she likes it or not.
export const hailing=p=>p.keeps?.includes('whistle')?620:320
function hail(world,p,a){
 const {w}=world,s=shipOf.has(a.id)&&poseOf(world,a.id),o=p.travel||p.ship,L=p.line??={},own=p.keeps?.includes('whistle')
 if(!s||s.port||deckOf(p)||!p.travel&&!p.ship?.active||p.travel&&!p.travel.swim||p.hp<=0)return
 const b=page(w,a.id);if(alongside(s,o)>hailing(p)||b.until>w.time)return
 if(!own&&(L.barred>w.time||b.angry>w.time))return say(world,a.id,'refuse',{by:p.id})
 if(b.hailed>w.time)return say(world,a.id,'late',{by:p.id})
 b.hailed=w.time+240;heave(world,a.id,own?80:60,own?'whistle':'hail',p.id)
}
// Her own ship goes along on a line, off the port side.
function tow(world,p,s){
 const o=p.ship,at=toWorld(s,side(o),6);Object.assign(o,{x:at.x,z:at.z,yaw:s.yaw,speed:0,sway:0,turn:0,rudder:0,sail:0,canvas:0,anchor:true,pilot:false,passage:false,route:[],tow:s.ship.id,rev:(o.rev||0)+1})
}
// Whoever is aboard with a ship of their own lying off: her crew bring her in
// and make her fast, so that a steamer never goes away without her.
function fetch(world,p,s){
 const o=p.ship;if(!o?.active||o.tow||o.board||o.hp<=0||p.mate||hypot(o.x-s.x,o.z-s.z)>220||hands(world,o).some(k=>k!==p&&aboard(k)))return false
 tow(world,p,s);tell(world,p,'Your crew have brought '+o.name+' alongside and made her fast');return true
}
function loose(o){if(!o)return;delete o.tow;o.rev=(o.rev||0)+1}
function ashore(world,p,s){
 const {w}=world,D=s.head.D,q=D.world(.6,s.head.front-2.2),inn=D.world(0,-30),o=p.ship
 if(o?.tow){loose(o);pullUp(world,o,world.atlas.ports.find(k=>k.id===s.port))}
 else if(o&&!o.active&&!p.mate&&!hands(world,o).some(k=>k!==p&&aboard(k)))pullUp(world,o,world.atlas.ports.find(k=>k.id===s.port))
 resetCombat(world.marches,p);if(p.line)p.line.paid=null
 p.travel={x:q.x,z:q.z,y:D.level(.6,s.head.front-2.2),yaw:atan2(inn.x-q.x,q.z-inn.z),pitch:0,steps:0,swim:false,depth:0};p.district=s.port;p.walkAt=w.time;p.walkCredit=1
}
export function leave(world,p,how,jumped){
 const d=deckOf(p);if(!d)return
 const {w}=world,s=poseOf(world,d.id),o=p.ship
 if(how==='plank'){
  if(!s.port||s.at<4||s.left<2)return tell(world,p,'She is under way')
  // From upstairs it is a walk down through the ship, and nobody has to show us that.
  if(d.y>Y0+1?page(w,d.id).alarm||roadThreat(w,p.travel):hypot(d.x-GATE.x,d.z-GATE.z)>3)return
  ashore(world,p,s);return send(world,p,{steam:{id:d.id,op:'ashore',port:s.port}})
 }
 if(how==='ship'){
  if(!o?.tow||o.tow!==d.id)return
  if(!jumped&&(d.y>Y0+1||hypot(d.x+GATE.x,d.z-GATE.z)>3.4))return
  resetCombat(world.marches,p);const at=toWorld(s,side(o)-5,8);loose(o)
  Object.assign(o,{x:at.x,z:at.z,yaw:s.yaw,anchor:false,sail:2,canvas:.6,speed:max(0,s.speed||0)*.8,active:true,grace:w.time+6});p.travel=null;p.district=''
  if(p.line)p.line.paid=null
  return world.emit({type:'expedition',only:p.id,travel:null,district:'',atYard:false,steam:{id:d.id,op:'sail'}})
 }
 // Over the rail.
 const dir=[sin(d.yaw),-cos(d.yaw)];if(!overside(d,dir[0],dir[1]))return
 // Where one's own ship is lying alongside it is her deck that one lands on.
 if(o?.tow===d.id&&overOwn(d))return leave(world,p,'ship',true)
 const out=abs(d.z)>19&&abs(dir[1])>.5?[d.x*.6,Math.sign(d.z)*25.5]:[Math.sign(d.x||1)*(abs(d.z)<13?9.2:6.8),d.z],at=toWorld(s,out[0],out[1]),q={x:at.x,z:at.z,y:0,yaw:p.travel.yaw,pitch:0,steps:0,swim:true,depth:0}
 walkable(world.atlas,q,at.x,at.z,w.province)
 // Her own crew have seen it too, and come round to that side.
 if(o?.tow){
  const e=Math.sign(out[0]||1),b=[[e*27,d.z],[e*30,d.z+16],[e*34,d.z-14],[-e*30,20]].map(([u,v])=>toWorld(s,u,v)).find(b=>world.atlas.height(b.x,b.z)<-2.6)||toWorld(s,-34,34)
  loose(o);Object.assign(o,{x:b.x,z:b.z,yaw:s.yaw,anchor:true,speed:0,sail:0,canvas:0})
 }
 resetCombat(world.marches,p);if(p.line)p.line.paid=null
 p.travel={...q,swim:true};p.walkAt=w.time;p.walkCredit=2;send(world,p,{steam:{id:d.id,op:'over'}});say(world,d.id,'over',{by:p.id})
 // They stop for anybody who falls in, as long as it is somebody they would like back.
 const b=page(w,d.id);if(!s.port&&!b.alarm&&!(p.line?.barred>w.time)&&!(b.fell>w.time)){b.fell=w.time+300;heave(world,d.id,40,'over',p.id)}
}
// The whole trip with the curtains drawn, or as far as any town on her round.
function cabin(world,p,a){
 const d=deckOf(p);if(!d)return
 const s=poseOf(world,d.id),stops=s.ship.round.stops
 if(!stops.includes(a.to)||a.to===s.port)return
 if(roadThreat(world.w,p.travel)||page(world.w,d.id).alarm)return tell(world,p,'Nobody is sleeping through this')
 const h=headOf(world.atlas,a.to),from=s.port||s.from;ashore(world,p,{port:a.to,head:h})
 p.hp=min(100,p.hp+25);send(world,p,{ferried:{from,to:a.to,steam:d.id}})
}
// --- Walking about -----------------------------------------------------------------
export function deckMove(world,p,a){
 if(pilotOf(world,p)){
  const d=p.travel.deck
  if(Number.isFinite(a.deck?.yaw))d.yaw=atan2(sin(a.deck.yaw),cos(a.deck.yaw))
  if(Number.isFinite(a.pitch))p.travel.pitch=max(-1.5,min(1.5,a.pitch))
  return
 }
 if(!deckStep(world,p,a,poseOf(world,p.travel.deck.id),pacing))send(world,p)}
// --- Stop her ---------------------------------------------------------------------
export function heave(world,id,secs,why,by){
 const {w}=world,s=poseOf(world,id),now=w.time;if(s.port)return false
 const b=page(w,id),held=b.until&&now<b.until
 if(held&&now>=b.at)b.until=max(b.until,now+secs)
 else Object.assign(b,{lag:round(lagOf(b,now)*10)/10,at:now,until:now+secs})
 delete b.ahead;delete b.from;delete b.rush
 say(world,id,'hove',{why,by});return true
}
// Lying across the end of a pier that somebody else wants to get out of. She has
// a timetable, but she was brought up properly: a blast, and she is away early.
export function makeWay(world,id){
 const now=world.w.time,s=poseOf(world,id);if(!s?.port)return false
 const b=page(world.w,id);if(b.alarm||b.wheel>now||stopped(b,now))return false
 if(s.left>4){const w=hastened(b,now,s.left-4,4);for(const k of ['lag','at','until','ahead','from','rush'])delete b[k];Object.assign(b,w);say(world,id,'early',{port:s.port})}
 return true
}
// A ball that comes down in front of her is a request. One that hits her is rude.
export function shotAt(world,firer,x,z){
 if(!world.w.province||!world.atlas)return false
 const {w}=world;if(!firer||firer.id<0)return
 const p=[...world.active.values()].find(q=>q.ship===firer);if(!p)return
 for(const o of ships){
  if(w.province.damageAtSea?.['s'+o.id]?.sunk!=null)continue
  const s=poseOf(world,o.id);if(abs(s.x-x)>130||abs(s.z-z)>130)continue
  const l=toShip(s,x,z),d=hypot(max(0,abs(l.x)-7),max(0,abs(l.z)-23));if(d>85)continue
  const b=page(w,o.id);if(b.shy>w.time)return
  b.shy=w.time+6;b.angry=w.time+420
  if(heave(world,o.id,d<3?130:100,d<3?'hit':'shot',p.id)){
   tell(world,p,d<3?'The '+o.name+' is hit. She stops her engines, and the guards turn out':'A shot across her bow. The '+o.name+' stops her engines','toll')
   if(d<3)wanted(world,p,1,'steamer')
  }
  return
 }
}
// A ball in flight against her side. Her place is only worked out again when
// the clock has moved, and only for ships near enough to matter.
const berths={at:-1,list:[]}
export function struckSteamer(world,firer,b){
 if(!world.w.province||!world.atlas)return false
 const now=world.w.time;if(berths.at!==now||berths.world!==world){berths.at=now;berths.world=world;berths.list=ships.map(o=>poseOf(world,o.id)).filter(s=>[...world.active.values()].some(p=>p.ship?.active&&hypot(s.x-p.ship.x,s.z-p.ship.z)<900))}
 if(b.alt>9.5)return false
 for(const s of berths.list){if(world.w.province.damageAtSea?.['s'+s.ship.id]?.sunk!=null)continue;if(abs(s.x-b.x)+abs(s.z-b.z)>40)continue;const l=toShip(s,b.x,b.z);if(abs(l.x)<(abs(l.z)<9?7.3:4.6)&&abs(l.z)<22.5){shotAt(world,firer,b.x,b.z);wound(world,firer,s,b);return true}}
 return false
}
// She weighs four hundred tons and she has a timetable. Anything smaller that is
// in the way goes to one side of her, and comes to no great harm.
const waist=z=>abs(z)<9.4?7.5:4.9*Math.sqrt(max(0,1-(abs(z)/23.4)**4))
let nearby={at:-9,world:null,list:[]}
export function brush(world,s,h){
 if(!world.w.province||!world.atlas||s.tow||s.passage)return false
 const {w}=world,now=w.time
 if(nearby.world!==world||now-nearby.at>2||now<nearby.at)nearby={at:now,world,list:ships.map(o=>poseOf(world,o.id)).filter(a=>[...world.active.values()].some(p=>p.ship?.active&&hypot(a.x-p.ship.x,a.z-p.ship.z)<400)).map(a=>a.ship.id)}
 for(const id of nearby.list){
  if(w.province.damageAtSea?.['s'+id]?.sunk!=null)continue
  const a=poseOf(world,id);if(hypot(a.x-s.x,a.z-s.z)>24+h.L)continue
  // Three places along the keel; whichever is furthest into her decides.
  let deep=0,best=null
  for(const k of [-.4,-.2,0,.2,.4]){
   const fx=s.x+sin(s.yaw)*h.L*k,fz=s.z-cos(s.yaw)*h.L*k,l=toShip(a,fx,fz),r=h.B*(abs(k)>.3?.3:.5)+.25
   if(abs(l.z)>23.4+r)continue
   const side=waist(l.z)+r-abs(l.x),end=23.4+r-abs(l.z);if(side<=0)continue
   const out=min(side,end);if(out>deep){deep=out;best={k,x:end<side?0:l.x<0?-1:1,z:end<side?(l.z<0?-1:1):0}}
  }
  if(!best)continue
  const step=min(1.1,deep),nx=best.x*cos(a.yaw)-best.z*sin(a.yaw),nz=best.x*sin(a.yaw)+best.z*cos(a.yaw)
  const q={x:s.x+nx*step,z:s.z+nz*step};if(world.atlas.height(q.x,q.z)<-1.2){s.x=q.x;s.z=q.z}
  // How fast the two of them were coming together, and which end was pushed.
  const v=(sin(s.yaw)*s.speed-sin(a.yaw)*a.speed)*nx+(-cos(s.yaw)*s.speed+cos(a.yaw)*a.speed)*nz,across=nx*cos(s.yaw)+nz*sin(s.yaw)
  s.yaw+=max(-.03,min(.03,across*best.k*step*.09));if(v<0){s.speed*=.9;s.sway*=.5}
  if(v<-1.5&&!(s.bump>now)){s.bump=now+5;return {id,hard:-v,name:a.ship.name}}
  return true
 }
 return false
}
// Every ball that goes home is written down. She gives in long before she sinks.
function wound(world,firer,s,ball){
 const {w}=world,p=[...world.active.values()].find(q=>q.ship===firer);if(!p)return
 const target={...s,type:'steamer',key:'s'+s.ship.id,id:s.ship.id,L:46,B:12,name:s.ship.name,crew:12}
 damageBoat(world,world.active.get(ball.gunner)||p,{s:target,x:ball.x,z:ball.z},ball.dmg,ball.kind==='hot'||ball.kind==='pot')
 const id=s.ship.id,b=page(w,id);if(!(b.mend>w.time))Object.assign(b,{hurt:0,wheel:0,white:0})
 b.side=toShip(s,ball.x,ball.z).x>0?1:-1;b.hurt=min(400,(b.hurt||0)+ball.dmg);b.mend=w.time+mended;if(s.port)return
 if(!b.wheel&&b.hurt>=wheelGone){b.wheel=b.mend;b.until=max(b.until||0,b.wheel);say(world,id,'wheel',{by:p.id});tell(world,p,'Her paddle wheel is matchwood  ·  The '+s.ship.name+' is not going anywhere','success')}
 if(!b.white&&b.hurt>=givesIn){b.white=b.mend;say(world,id,'white',{by:p.id});tell(world,p,'A tablecloth goes up the pole  ·  The '+s.ship.name+' gives in','success');lower(world,id);wanted(world,p,2,'steamer')}
 // The Line keeps a cutter for this. It has a long way to come.
 b.sent??={by:p.id,at:w.time+80}
}
// Clubs on the deck, hands where everybody can see them.
const lower=(world,id)=>{world.w.province.enemies=world.w.province.enemies.filter(e=>e.group!=='steam:'+id)}
// --- Trouble ----------------------------------------------------------------------
const posts=[[0,-9.4,Y1],[3.9,12.4,Y1],[-3.9,2.4,Y1],[2.2,13.4,Y1],[-2.1,-16.4,Y0]],watchmen=['outrider','vanguard','outrider','captain']
export function alarm(world,p,id,why){
 const {w}=world,b=page(w,id);if(b.alarm&&b.alarm.until>w.time){b.alarm.until=max(b.alarm.until,w.time+60);return}
 const q=p.travel.deck;b.alarm={until:w.time+170,by:p.id,why};b.fear={at:w.time,x:round(q.x*10)/10,z:round(q.z*10)/10,y:q.y};delete b.held;b.angry=w.time+420;heave(world,id,120,why,p.id)
 const s=poseOf(world,id),many=b.white>w.time?0:(s.ship.round.id==='long'?4:3)-(b.wheel>w.time?1:0)
 const free_=posts.map(([x,z,y])=>[x,z,y,hypot(x-q.x,z-q.z)+abs(y-q.y)*4]).sort((a,b)=>b[3]-a[3]).filter(o=>o[3]>5)
 for(let i=0;i<many;i++){
  const [x,z,y0]=free_[i%free_.length],f=standing(x,z,y0+.2),kind=watchmen[i],at=toWorld(s,x,z)
  w.province.enemies.push({id:++w.serial,wild:true,kind,gun:i===2?'musket':undefined,name:kind==='captain'?'Sergeant of the Line':'Guard of the Line',group:'steam:'+id,index:i,hp:kind==='captain'?110:round(fighters[kind].hp*.8),x:at.x,z:at.z,y:f?.[0]??y0,angle:0,walk:0,wind:0,next:w.time+2.2+i*.5,beat:0,deck:{id,x,z,y:f?.[0]??y0}})
 }
 (p.line??={}).barred=w.time+DAY;say(world,id,'alarm',{by:p.id,why:many?why:'white'})
}
function box(world,p,a){
 const d=deckOf(p),{w}=world,now=w.time;if(!d||d.y>Y0+1||hypot(d.x-spots.box.x,d.z-spots.box.z)>2.3||!unwalled(d,{...spots.box,y:d.y}))return
 const id=d.id,b=page(w,id),given=b.white>now,loud=given||b.alarm&&b.alarm.until>now,day=today(now),reply=(op,o)=>world.emit({type:'steam',id,op,only:p.id,...o})
 if(b.box===day)return reply('empty')
 // Once is a mistake. Twice, with him looking, is a robbery.
 const he=purser(id,now);if(!b.lost?.includes('purser')&&!loud&&(he.in||he.near)){const again=b.seen>now-300;b.seen=now;reply('seen',{again});if(again){b.seen=0;alarm(world,p,id,'caught');wanted(world,p,1,'steamer')}return}
 if(a.force===true){if(!loud)return;if(w.province.enemies.some(e=>e.group==='steam:'+id&&e.hp>0))return tell(world,p,'Not while the guards are up')}
 else{
  const c=a.code;if(!Array.isArray(c)||c.length!==3||!c.every(Number.isInteger))return
  if(c.some((v,i)=>v!==numbers(id,now)[i])){
   b.wrong=(b.wrongAt>now-180?b.wrong||0:0)+1;b.wrongAt=now
   if(b.wrong>=3&&!loud){b.wrong=0;reply('shut',{right:0,last:true});return alarm(world,p,id,'box')}
   return reply('shut',{left:3-b.wrong,right:c.filter((v,i)=>v===numbers(id,now)[i]).length})
  }
 }
 const n=inBox(id,now);b.box=day;b.wrong=0;credit(p,{gold:n})
 const L=p.line??={};L.jobs=(L.jobs||0)+1;L.took=(L.took||0)+n;L.last=n
 p.keeps??=[];const first=!p.keeps.includes('whistle');if(first){p.keeps.push('whistle');lore(world,p)}
 // He will not notice until he sits down again. After that there is not long.
 if(!loud)b.found={at:now+he.left+14,by:p.id}
 say(world,id,'open',{by:p.id,n,quiet:!loud,first,given});tell(world,p,'+'+n+' crowns'+(first?'  ·  and a brass whistle':''),'coin')
 if(loud)wanted(world,p,2,'steamer')
}
function purse(world,p,a){
 const d=deckOf(p),{w}=world,i=a.i;if(!d||!Number.isInteger(i)||i<0||i>=places.length||!armedTool(p.tool))return
 const b=page(w,d.id),day=today(w.time),who=roster(d.id,poseOf(world,d.id),w.time).find(e=>e.i===i);if(!who||b.lost?.includes(i+'/'+who.key))return
 // Wherever they have run to by now.
 const s=whereabouts(d.id,who,b.fear,w.time)||spot(places[i]);if(hypot(s.x-d.x,s.z-d.z)>3||abs(d.y-s.y)>1.2)return
 if(b.day!==day){b.day=day;b.purse=[]}
 if(!(b.alarm?.until>w.time))alarm(world,p,d.id,'purse')
 if(b.purse.includes(i))return world.emit({type:'steam',id:d.id,op:'dry',only:p.id,i})
 if(b.purse.length>=14)return world.emit({type:'steam',id:d.id,op:'dry',only:p.id,i})
 b.purse.push(i);const n=2+(i*7+day)%5;credit(p,{gold:n});const L=p.line??={};L.purses=(L.purses||0)+1
 world.emit({type:'steam',id:d.id,op:'purse',only:p.id,i,n,line:(i*5+day)%purses.length});wanted(world,p,2,'steamer')
}
// A sword out on a passenger deck. There is a moment to think better of it.
function drawn(world,p,now){
 const d=deckOf(p),L=p.line??={};if(!armedTool(p.tool)){L.drawn=0;return}
 const b=page(world.w,d.id);if(b.alarm?.until>now)return
 if(!L.drawn){L.drawn=now;say(world,d.id,'steel',{by:p.id});return}
 if(now-L.drawn>5.5){L.drawn=0;alarm(world,p,d.id,'steel');wanted(world,p,1,'steamer')}
}
// Beaten. They are a passenger line, so they do it politely.
export function putOff(world,p){
 const {w}=world,d=deckOf(p),s=poseOf(world,d.id),to=s.port||s.to,port=world.atlas.ports.find(k=>k.id===to),h=headOf(world.atlas,to),L=p.line??={},o=p.ship
 if(o&&!p.mate&&!hands(world,o).some(k=>k!==p&&aboard(k))){if(o.tow)loose(o);pullUp(world,o,port)}
 ashore(world,p,{port:to,head:h});p.hp=60;p.food=max(p.food,60);holdTool(p,'hands');L.barred=max(L.barred||0,w.time+DAY/2)
 const back=min(L.last||0,p.gold);if(back){debit(p,{gold:back});L.last=0}
 send(world,p,{fell:port.name,steam:{id:d.id,op:'putoff',port:to,back}})
}
export function steamAction(world,p,a){
 const d=deckOf(p),{w}=world
 if(w.province.damageAtSea?.['s'+a.id]?.sunk!=null)return tell(world,p,'That steamer has sunk.')
 if(a.op==='board')return board(world,p,a)
 if(a.op==='hail')return hail(world,p,a)
 if(!d||p.hp<=0)return
 if(a.op==='leave')return leave(world,p,a.how)
 if(['pilot','steer','release'].includes(a.op))return steamHelm(world,p,a)
 if(a.op==='cabin')return cabin(world,p,a)
 if(a.op==='box')return box(world,p,a)
 if(a.op==='purse')return purse(world,p,a)
 // Whoever has the ship has the captain, and the captain does as they are told.
 if(a.op==='order'){
  if(page(w,d.id).lost?.includes('captain'))return
  const c=crew.captain,b=page(w,d.id),now=w.time;if(!b.alarm||!armedTool(p.tool)&&b.alarm.by!==p.id||hypot(c.x-d.x,c.z-d.z)>3.6||abs(d.y-Y2)>1)return
  if(w.province.enemies.some(e=>e.group==='steam:'+d.id&&e.hp>0))return tell(world,p,'Not while the guards are up')
  if(a.go===true){b.alarm.until=now-1;return say(world,d.id,'order',{by:p.id,go:true})}
  if((b.held||0)>=3)return say(world,d.id,'order',{by:p.id,no:true})
  b.held=(b.held||0)+1;b.alarm.until=max(b.alarm.until,now+180);b.until=max(b.until||0,b.alarm.until);return say(world,d.id,'order',{by:p.id})
 }
 if(a.op==='climb'){
  // From one end of a stair to the other is a walk; this is for whoever got stuck.
  Object.assign(d,{x:GATE.x-1.2,z:GATE.z,y:Y0});place(world,p);return send(world,p)
 }
 if(a.op==='supper'){
  if(page(w,d.id).lost?.includes('steward'))return
  const c=crew.steward;if(hypot(c.x-d.x,c.z-d.z)>4||abs(d.y-Y1)>1)return
  if(p.hp>=100&&p.food>99&&(p.fed||0)>w.time+30)return tell(world,p,'You could not eat another thing')
  if(p.gold<supper)return tell(world,p,'Supper is '+supper+' crowns')
  debit(p,{gold:supper});p.hp=100;p.food=100;p.fed=max(p.fed||0,w.time+wellFed);p.stamina=100;return world.emit({type:'steam',id:d.id,op:'supper',only:p.id})
 }
 if(a.op==='whistle'){
  const c=crew.captain,b=page(w,d.id);if(hypot(c.x-d.x,c.z-d.z)>3.4||abs(d.y-Y2)>1||b.blown>w.time)return
  b.blown=w.time+whistles;(p.line??={}).blown=(p.line.blown||0)+1;return say(world,d.id,'whistle',{by:p.id})
 }
}
// --- The guards, on their own decks --------------------------------------------------
export const guardTick=(world,e)=>deckTick(world,e,poseOf(world,e.deck.id),boards)
export function tickSteamers(world){
 pilotTick(world)
 const {w}=world,now=w.time,all=book(w),land=w.province
 for(const p of world.active.values()){
  const d=p.travel?.deck;if(!d){if(p.ship?.tow)loose(p.ship);continue}
  if(d.hull)continue
  const lost=land.damageAtSea?.['s'+d.id]
  if(lost?.sunk!=null){
   delete p.travel.deck
   Object.assign(p.travel,{x:lost.x+9*cos(lost.yaw),z:lost.z+9*sin(lost.yaw),swim:true,y:-.59,depth:0})
   send(world,p);continue
  }
  if(!shipOf.has(d.id)){delete p.travel.deck;continue}
  const s=place(world,p);p.district=''
  if(p.ship?.tow){if(p.ship.tow!==d.id)loose(p.ship);else{const at=toWorld(s,side(p.ship),6);Object.assign(p.ship,{x:at.x,z:at.z,yaw:s.yaw,speed:0,active:true,anchor:true})}}
  if(!s.port&&p.ship?.active&&!p.ship.tow)fetch(world,p,s)
  drawn(world,p,now)
  // Freight is put off at the first town.
  if(p.line?.stow&&s.port&&s.at>7&&s.left>4){p.line.stow=false;ashore(world,p,s);send(world,p,{steam:{id:d.id,op:'ashore',port:s.port}});tell(world,p,'The purser sees you down the plank himself')}
 }
 // Somebody is aboard their own ship and she is lying across the only way out.
 for(const p of world.active.values()){
  const o=p.ship;if(!p.travel?.aboard||!o||o.active||o.port===p.asked)continue
  const there=ships.find(k=>land.damageAtSea?.['s'+k.id]?.sunk==null&&poseOf(world,k.id)?.port===o.port);if(there){makeWay(world,there.id);p.asked=o.port}
 }
 for(const p of world.active.values())if(p.asked&&!p.travel?.aboard)delete p.asked
 for(const id in all){
  if(land.damageAtSea?.['s'+id]?.sunk!=null){lower(world,id);delete all[id];continue}
  const b=all[id],riders=[...world.active.values()].filter(p=>p.travel?.deck?.id===id)
  if(b.lost){
   const s=poseOf(world,id)
   if(!s.port)b.leftPort=null
   if(now>=b.relieveBy||s.port&&s.port!==b.leftPort){
    for(const token of b.lost)if(land.casualties)delete land.casualties['steam.'+id+'.'+token]
    delete b.lost;delete b.relief;delete b.relieveBy;delete b.leftPort
   }
  }
  if(b.found&&now>=b.found.at){
   const p=world.active.get(b.found.by);delete b.found;const L=p&&(p.line??={});if(L){L.barred=now+DAY;wanted(world,p,2,'steamer')}
   if(p&&p.travel?.deck?.id===id)alarm(world,p,id,'box');else say(world,id,'missed',{by:p?.id})
  }
  if(b.alarm){
   const up=land.enemies.some(e=>e.group==='steam:'+id&&e.hp>0)
   if(up&&riders.length&&b.alarm.until-now<30)b.alarm.until=now+30
   if(!b.relief&&riders.length&&b.until-now<12&&b.alarm.until>now)b.until=now+12
   if(!riders.length&&!b.alarm.gone)b.alarm.gone=now
   if(riders.length)delete b.alarm.gone
   if(now>b.alarm.until||b.alarm.gone&&now-b.alarm.gone>10){land.enemies=land.enemies.filter(e=>e.group!=='steam:'+id);delete b.alarm;delete b.held;if(b.fear)b.fear.end=now;b.until=max(b.relief||0,b.wheel>now?b.wheel:min(b.until||0,now+1));say(world,id,'calm',{to:poseOf(world,id).to})}
  }
  if(b.fear&&(!b.alarm&&now-(b.fear.end??b.fear.at)>75))delete b.fear
  if(b.sent&&now>=b.sent.at){
   const p=world.active.get(b.sent.by),o=p?.ship
   // Not while they are still aboard: it waits for them to cast off.
   if(!p||p.hp<=0||now>b.sent.at+400)delete b.sent
   else if(o?.active&&!p.travel&&!o.board&&!p.mate&&chase(world,o))delete b.sent
  }
  if(b.at&&lagOf(b,now)===0&&now>b.until){delete b.at;delete b.until;delete b.lag}
  if(b.ahead&&lagOf(b,now)===0){delete b.ahead;delete b.from;delete b.rush}
  if(!b.drive&&!b.lost&&!b.at&&!b.ahead&&!b.alarm&&!b.fear&&!b.found&&!b.sent&&!(b.mend>now)&&!(b.angry>now)&&!(b.hailed>now)&&!(b.seen>now-300)&&!(b.fell>now)&&b.box!==today(now)&&b.day!==today(now))delete all[id]
 }
 // Nobody stands on a deck that has gone.
 const lost=e=>e.deck&&!e.deck.hull&&!all[e.deck.id]?.alarm;if(land.enemies.some(lost))land.enemies=land.enemies.filter(e=>!lost(e))
}
export {callsAt,stay,stopped,free}
