import {ships,shipOf,steamAt,stopped,lagOf,fare,stay,callsAt} from '../shared/steamers.js'
import {headOf} from '../shared/ferries.js'
import {lay,alongside,plank,office,aboard as spots,standing,unwalled,pacing,overside,toWorld,toShip,free,Y0,Y1,Y2} from '../shared/steamDeck.js'
import {numbers,inBox,purser,purses,crew,places,supper,today,DAY,whistles} from '../shared/steamLife.js'
import {fighters} from '../shared/combat.js'
import {specs} from '../shared/navy.js'
import {walkable} from '../shared/lakeside.js'
import {wellFed} from '../shared/keepers.js'
import {leaveAngling} from './angling.js'
import {stopRace} from './races.js'
import {resetCombat,duel} from './combat.js'
import {holdTool} from '../shared/kit.js'
import {pullUp} from './navy.js'
import {hands,aboard} from './mates.js'
import {roadThreat} from '../shared/marches.js'
import {wanted} from './justice.js'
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
// Where somebody stands on the lake, worked out from where they stand on her.
function place(world,p,s=poseOf(world,p.travel.deck.id)){
 const q=p.travel,d=q.deck,at=toWorld(s,d.x,d.z);q.x=at.x;q.z=at.z;q.y=d.y;q.yaw=s.yaw+d.yaw;q.swim=false;q.depth=0;return s
}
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
   const side=toShip(s,q.x,q.z).x>0?1:-1;settle(world,p,a.id,side*GATE.x,GATE.z,side*-.45);send(world,p,{steam:{id:a.id,op:'aboard',wet:true}})
   if(L.barred>w.time||st?.angry>w.time)return alarm(world,p,a.id,'known')
   if(L.paid!==a.id)ticket(world,p,a.id);return
  }
  if(!s.port||s.at<4||s.left<4||q.swim||near(s,q)>4.6||abs(q.y-s.head.top)>1.4)return tell(world,p,'She has taken in her plank')
  if(roadThreat(w,q))return tell(world,p,'Not with somebody after you')
  if(p.justice?.level)return tell(world,p,'“Not with the watch looking for you,” says the hand at the plank')
  if(L.barred>w.time)return tell(world,p,'“Not you,” says the hand at the plank. “Not today.”')
  if(p.ship?.bill&&!p.mate)return tell(world,p,'Your freight has to go by ship')
  if(w.stock.gold<fare)return tell(world,p,'A ticket is '+fare+' crowns')
  w.stock.gold-=fare;L.paid=a.id;L.stow=false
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
 if(w.stock.gold>=fare){w.stock.gold-=fare;L.paid=id;L.stow=false;tell(world,p,'The purser meets you at the rail with a ticket  ·  −'+fare+' crowns','coin')}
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
function loose(o){if(!o)return;delete o.tow;o.rev=(o.rev||0)+1}
function ashore(world,p,s){
 const {w}=world,D=s.head.D,q=D.world(.6,s.head.front-2.2),inn=D.world(0,-30),o=p.ship
 if(o?.tow){loose(o);pullUp(o,world.atlas.ports.find(k=>k.id===s.port))}
 else if(o&&!o.active&&!p.mate&&!hands(world,o).some(k=>k!==p&&aboard(k)))pullUp(o,world.atlas.ports.find(k=>k.id===s.port))
 resetCombat(world.marches,p);if(p.line)p.line.paid=null
 p.travel={x:q.x,z:q.z,y:D.level(.6,s.head.front-2.2),yaw:atan2(inn.x-q.x,q.z-inn.z),pitch:0,steps:0,swim:false,depth:0};p.district=s.port;p.walkAt=w.time;p.walkCredit=1
}
export function leave(world,p,how){
 const d=deckOf(p);if(!d)return
 const {w}=world,s=poseOf(world,d.id),o=p.ship
 if(how==='plank'){
  if(!s.port||s.at<4||s.left<2)return tell(world,p,'She is under way')
  if(d.y>Y0+1||hypot(d.x-GATE.x,d.z-GATE.z)>3)return
  ashore(world,p,s);return send(world,p,{steam:{id:d.id,op:'ashore',port:s.port}})
 }
 if(how==='ship'){
  if(!o?.tow||o.tow!==d.id)return
  if(d.y>Y0+1||hypot(d.x+GATE.x,d.z-GATE.z)>3.4)return
  resetCombat(world.marches,p);const at=toWorld(s,side(o)-5,8);loose(o)
  Object.assign(o,{x:at.x,z:at.z,yaw:s.yaw,anchor:false,sail:2,canvas:.6,speed:max(0,s.speed||0)*.8,active:true,grace:w.time+6});p.travel=null;p.district=''
  if(p.line)p.line.paid=null
  return world.emit({type:'expedition',only:p.id,travel:null,district:'',atYard:false,steam:{id:d.id,op:'sail'}})
 }
 // Over the rail.
 const dir=[sin(d.yaw),-cos(d.yaw)];if(!overside(d,dir[0],dir[1]))return
 const out=abs(d.z)>19&&abs(dir[1])>.5?[d.x*.6,Math.sign(d.z)*25.5]:[Math.sign(d.x||1)*(abs(d.z)<13?9.2:6.8),d.z],at=toWorld(s,out[0],out[1]),q={x:at.x,z:at.z,y:0,yaw:p.travel.yaw,pitch:0,steps:0,swim:true,depth:0}
 walkable(world.atlas,q,at.x,at.z,w.province)
 if(o?.tow){const b=toWorld(s,-34,34);loose(o);Object.assign(o,{x:b.x,z:b.z,anchor:true,speed:0})}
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
 const q=p.travel,d=q.deck,k=a.deck;if(!k||k.id!==d.id)return
 if(![k.x,k.z,k.yaw,a.pitch].every(Number.isFinite))return send(world,p)
 const dx=k.x-d.x,dz=k.z-d.z,D=hypot(dx,dz),allow=min(6,max(0,(world.w.time-(p.walkAt??world.w.time))*(p.dodgeAt>world.w.time-.4?13:10))+(p.walkCredit??3))
 if(D>allow+.12)return send(world,p)
 const n={x:d.x,z:d.z,y:d.y};if(D>.001)pacing(n,dx,dz)
 if(hypot(n.x-k.x,n.z-k.z)>.6)return send(world,p)
 p.walkAt=world.w.time;p.walkCredit=max(0,allow-D)
 Object.assign(d,{x:n.x,z:n.z,y:n.y,yaw:k.yaw});Object.assign(q,{pitch:max(-1.45,min(1.45,a.pitch)),steps:q.steps+D});place(world,p)
}
// --- Stop her ---------------------------------------------------------------------
export function heave(world,id,secs,why,by){
 const {w}=world,s=poseOf(world,id),now=w.time;if(s.port)return false
 const b=page(w,id),held=b.until&&now<b.until
 if(held&&now>=b.at)b.until=max(b.until,now+secs)
 else Object.assign(b,{lag:round(lagOf(b.at?b:null,now)*10)/10,at:now,until:now+secs})
 say(world,id,'hove',{why,by});return true
}
// A ball that comes down in front of her is a request. One that hits her is rude.
export function shotAt(world,firer,x,z){
 if(!world.w.province||!world.atlas)return false
 const {w}=world;if(!firer||firer.id<0)return
 const p=[...world.active.values()].find(q=>q.ship===firer);if(!p)return
 for(const o of ships){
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
 for(const s of berths.list){if(abs(s.x-b.x)+abs(s.z-b.z)>40)continue;const l=toShip(s,b.x,b.z);if(abs(l.x)<(abs(l.z)<9?7.3:4.6)&&abs(l.z)<22.5){shotAt(world,firer,b.x,b.z);return true}}
 return false
}
// --- Trouble ----------------------------------------------------------------------
const posts=[[0,-9.4,Y1],[3.9,12.4,Y1],[-3.9,2.4,Y1],[2.2,13.4,Y1],[-2.1,-16.4,Y0]],watchmen=['outrider','vanguard','outrider','captain']
export function alarm(world,p,id,why){
 const {w}=world,b=page(w,id);if(b.alarm&&b.alarm.until>w.time){b.alarm.until=max(b.alarm.until,w.time+60);return}
 b.alarm={until:w.time+170,by:p.id,why};b.angry=w.time+420;heave(world,id,120,why,p.id)
 const s=poseOf(world,id),q=p.travel.deck,many=s.ship.round.id==='long'?4:3
 const free_=posts.map(([x,z,y])=>[x,z,y,hypot(x-q.x,z-q.z)+abs(y-q.y)*4]).sort((a,b)=>b[3]-a[3]).filter(o=>o[3]>5)
 for(let i=0;i<many;i++){
  const [x,z,y0]=free_[i%free_.length],f=standing(x,z,y0+.2),kind=watchmen[i],at=toWorld(s,x,z)
  w.province.enemies.push({id:++w.serial,wild:true,kind,name:kind==='captain'?'Sergeant of the Line':'Guard of the Line',group:'steam:'+id,index:i,hp:kind==='captain'?110:round(fighters[kind].hp*.8),x:at.x,z:at.z,y:f?.[0]??y0,angle:0,walk:0,wind:0,next:w.time+2.2+i*.5,beat:0,deck:{id,x,z,y:f?.[0]??y0}})
 }
 (p.line??={}).barred=w.time+DAY;say(world,id,'alarm',{by:p.id,why})
}
const inOffice=d=>d.y<Y0+1&&abs(d.x)<3.4&&d.z>office.z0-.3&&d.z<office.z1+.3
function box(world,p,a){
 const d=deckOf(p),{w}=world,now=w.time;if(!d||d.y>Y0+1||hypot(d.x-spots.box.x,d.z-spots.box.z)>2.3)return
 const id=d.id,b=page(w,id),loud=b.alarm&&b.alarm.until>now,day=today(now),reply=(op,o)=>world.emit({type:'steam',id,op,only:p.id,...o})
 if(b.box===day)return reply('empty')
 const he=purser(id,now);if(!loud&&(he.in||he.near))return reply('seen')
 if(a.force===true){if(!loud)return;if(w.province.enemies.some(e=>e.group==='steam:'+id&&e.hp>0))return tell(world,p,'Not while the guards are up')}
 else{
  const c=a.code;if(!Array.isArray(c)||c.length!==3||!c.every(Number.isInteger))return
  if(c.some((v,i)=>v!==numbers(id,now)[i])){
   b.wrong=(b.wrongAt>now-180?b.wrong||0:0)+1;b.wrongAt=now
   if(b.wrong>=3&&!loud){b.wrong=0;reply('shut',{right:0,last:true});return alarm(world,p,id,'box')}
   return reply('shut',{left:3-b.wrong,right:c.filter((v,i)=>v===numbers(id,now)[i]).length})
  }
 }
 const n=inBox(id,now);b.box=day;b.wrong=0;w.stock.gold+=n
 const L=p.line??={};L.jobs=(L.jobs||0)+1;L.took=(L.took||0)+n;L.last=n
 p.keeps??=[];const first=!p.keeps.includes('whistle');if(first)p.keeps.push('whistle')
 // He will not notice until he sits down again. After that there is not long.
 if(!loud)b.found={at:now+he.left+14,by:p.id}
 say(world,id,'open',{by:p.id,n,quiet:!loud,first});tell(world,p,'+'+n+' crowns'+(first?'  ·  and a brass whistle':''),'coin')
 if(loud)wanted(world,p,2,'steamer')
}
function purse(world,p,a){
 const d=deckOf(p),{w}=world,i=a.i;if(!d||!Number.isInteger(i)||i<0||i>=places.length||!['sword','bow'].includes(p.tool))return
 const s=places[i],b=page(w,d.id),day=today(w.time);if(hypot(s.x-d.x,s.z-d.z)>2.8||abs(d.y-[Y0,Y1,Y2][s.l])>1.2)return
 if(b.day!==day){b.day=day;b.purse=[]}
 if(!(b.alarm?.until>w.time))alarm(world,p,d.id,'purse')
 if(b.purse.includes(i))return world.emit({type:'steam',id:d.id,op:'dry',only:p.id,i})
 if(b.purse.length>=14)return world.emit({type:'steam',id:d.id,op:'dry',only:p.id,i})
 b.purse.push(i);const n=2+(i*7+day)%5;w.stock.gold+=n;const L=p.line??={};L.purses=(L.purses||0)+1
 world.emit({type:'steam',id:d.id,op:'purse',only:p.id,i,n,line:(i*5+day)%purses.length});wanted(world,p,2,'steamer')
}
// A sword out on a passenger deck. There is a moment to think better of it.
function drawn(world,p,now){
 const d=deckOf(p),L=p.line??={};if(!['sword','bow'].includes(p.tool)){L.drawn=0;return}
 const b=page(world.w,d.id);if(b.alarm?.until>now)return
 if(!L.drawn){L.drawn=now;say(world,d.id,'steel',{by:p.id});return}
 if(now-L.drawn>5.5){L.drawn=0;alarm(world,p,d.id,'steel');wanted(world,p,1,'steamer')}
}
// Beaten. They are a passenger line, so they do it politely.
export function putOff(world,p){
 const {w}=world,d=deckOf(p),s=poseOf(world,d.id),to=s.port||s.to,port=world.atlas.ports.find(k=>k.id===to),h=headOf(world.atlas,to),L=p.line??={},o=p.ship
 if(o&&!p.mate&&!hands(world,o).some(k=>k!==p&&aboard(k))){if(o.tow)loose(o);pullUp(o,port)}
 ashore(world,p,{port:to,head:h});p.hp=60;p.food=max(p.food,60);holdTool(p,'hands');L.barred=max(L.barred||0,w.time+DAY/2)
 const back=min(L.last||0,w.stock.gold);if(back){w.stock.gold-=back;L.last=0}
 send(world,p,{fell:port.name,steam:{id:d.id,op:'putoff',port:to,back}})
}
export function steamAction(world,p,a){
 const d=deckOf(p),{w}=world
 if(a.op==='board')return board(world,p,a)
 if(a.op==='hail')return hail(world,p,a)
 if(!d||p.hp<=0)return
 if(a.op==='leave')return leave(world,p,a.how)
 if(a.op==='cabin')return cabin(world,p,a)
 if(a.op==='box')return box(world,p,a)
 if(a.op==='purse')return purse(world,p,a)
 if(a.op==='climb'){
  // From one end of a stair to the other is a walk; this is for whoever got stuck.
  Object.assign(d,{x:GATE.x-1.2,z:GATE.z,y:Y0});place(world,p);return send(world,p)
 }
 if(a.op==='supper'){
  const c=crew.steward;if(hypot(c.x-d.x,c.z-d.z)>4||abs(d.y-Y1)>1)return
  if(p.hp>=100&&p.food>99&&(p.fed||0)>w.time+30)return tell(world,p,'You could not eat another thing')
  if(w.stock.gold<supper)return tell(world,p,'Supper is '+supper+' crowns')
  w.stock.gold-=supper;p.hp=100;p.food=100;p.fed=max(p.fed||0,w.time+wellFed);p.stamina=100;return world.emit({type:'steam',id:d.id,op:'supper',only:p.id})
 }
 if(a.op==='whistle'){
  const c=crew.captain,b=page(w,d.id);if(hypot(c.x-d.x,c.z-d.z)>3.4||abs(d.y-Y2)>1||b.blown>w.time)return
  b.blown=w.time+whistles;(p.line??={}).blown=(p.line.blown||0)+1;return say(world,d.id,'whistle',{by:p.id})
 }
}
// --- The guards, on their own decks --------------------------------------------------
let nav=null
const cell=(x,z,y)=>round(x/.45)+','+round(z/.45)+','+round(y/.7)
function charted(){
 if(nav)return nav
 const list=[],at=new Map(),open=[{x:GATE.x,z:GATE.z,y:Y0}];const put=q=>{const k=cell(q.x,q.z,q.y);if(at.has(k))return at.get(k);const i=list.length;list.push({x:q.x,z:q.z,y:q.y,to:[],by:[]});at.set(k,i);open.push(list[i]);return i}
 put(open.pop());while(open.length){const q=open.pop();for(let a=0;a<8;a++){const u=.45*cos(a*PI/4),v=.45*sin(a*PI/4),n={x:q.x,z:q.z,y:q.y};pacing(n,u,v);if(hypot(n.x-q.x-u,n.z-q.z-v)>.05)continue;const i=put(n),o=list[i],m={x:q.x,z:q.z,y:q.y};pacing(m,o.x-q.x,o.z-q.z);if(hypot(m.x-o.x,m.z-o.z)<.05&&abs(m.y-o.y)<.4)q.to.push(i)}}
 list.forEach((o,i)=>{for(const n of o.to)list[n].by.push(i)})
 return nav=list
}
function nearest(q){let b=0,m=1e9;charted().forEach((o,i)=>{const d=hypot(o.x-q.x,o.z-q.z)+abs(o.y-q.y)*3;if(d<m){m=d;b=i}});return b}
// The board to set out from: the closest one that can be walked to.
function footing(q){
 const list=charted(),near=[];list.forEach((o,i)=>{const d=hypot(o.x-q.x,o.z-q.z)+abs(o.y-q.y)*3;if(d<1.6)near.push([d,i])})
 for(const [,i] of near.sort((a,b)=>a[0]-b[0])){const n={x:q.x,z:q.z,y:q.y};pacing(n,list[i].x-q.x,list[i].z-q.z);if(hypot(n.x-list[i].x,n.z-list[i].z)<.05&&abs(n.y-list[i].y)<.5)return i}
 return nearest(q)
}
function field(world,p){
 const c=world.trails??=new Map(),d=p.travel.deck,i=nearest(d);let f=c.get(p.id);if(f?.i===i)return f.far
 const list=charted(),far=new Uint16Array(list.length).fill(65535),q=[i];far[i]=0;for(let h=0;h<q.length;h++)for(const n of list[q[h]].by)if(far[n]===65535){far[n]=far[q[h]]+1;q.push(n)}
 c.set(p.id,{i,far});return far
}
function onDeck(world,e,s){const at=toWorld(s,e.deck.x,e.deck.z);e.x=at.x;e.z=at.z;e.y=e.deck.y}
export function guardTick(world,e){
 const now=world.w.time,s=poseOf(world,e.deck.id);onDeck(world,e,s)
 const foes=[...world.active.values()].filter(p=>p.travel?.deck?.id===e.deck.id&&p.hp>0)
 e.walk=0;e.guard=false;if(!foes.length)return
 const far=q=>hypot(q.travel.deck.x-e.deck.x,q.travel.deck.z-e.deck.z)+abs(q.travel.deck.y-e.deck.y)*3,p=foes.reduce((a,b)=>far(a)<=far(b)?a:b),d=p.travel.deck
 const step=(dx,dz)=>{const n={...e.deck};if(!pacing(n,dx,dz))return false;if(world.w.province.enemies.some(o=>o!==e&&o.hp>0&&o.deck?.id===e.deck.id&&abs(o.deck.y-n.y)<1&&hypot(o.deck.x-n.x,o.deck.z-n.z)<.72&&hypot(o.deck.x-n.x,o.deck.z-n.z)<hypot(o.deck.x-e.deck.x,o.deck.z-e.deck.z)))return false
  if(abs(d.y-n.y)<1&&hypot(d.x-n.x,d.z-n.z)<.75)return false;e.walk=min(1,hypot(dx,dz)*3.6);Object.assign(e.deck,{x:n.x,z:n.z,y:n.y});onDeck(world,e,s);return true}
 const gap=hypot(d.x-e.deck.x,d.z-e.deck.z),same=abs(d.y-e.deck.y)<.9
 const chase=speed=>{
  // Close by, straight at them. Further off, from board to board of the chart.
  let x=d.x-e.deck.x,z=d.z-e.deck.z
  if(same&&gap<=2.6&&unwalled(e.deck,d)){const l=hypot(x,z)||1,k=min(l,speed*.1)/l;delete e.cell;if(step(x*k,z*k)||step(-z*k*(e.index%2?1:-1),x*k*(e.index%2?1:-1)))return}
  const f=field(world,p),list=charted();let left=speed*.1
  if(e.cell===undefined||hypot(list[e.cell].x-e.deck.x,list[e.cell].z-e.deck.z)>.9)e.cell=footing(e.deck)
  for(let i=0;i<4&&left>.01;i++){
   let to=list[e.cell];if(hypot(to.x-e.deck.x,to.z-e.deck.z)<.08){let b=e.cell;for(const n of to.to)if(f[n]<f[b])b=n;if(b===e.cell)break;e.cell=b;to=list[b]}
   x=to.x-e.deck.x;z=to.z-e.deck.z;const l=hypot(x,z),k=min(l,left);if(!step(x/l*k,z/l*k))break;left-=k
  }
  if(!same||gap>2.6)e.angle=atan2(-(x*cos(s.yaw)-z*sin(s.yaw)),-(x*sin(s.yaw)+z*cos(s.yaw)))
 }
 const shift=(x,z)=>step(x*cos(s.yaw)+z*sin(s.yaw),z*cos(s.yaw)-x*sin(s.yaw))
 if(hypot(e.pushX||0,e.pushZ||0)>.012){shift(e.pushX*.58,e.pushZ*.58);e.pushX*=.42;e.pushZ*=.42;e.walk=0}
 if(now<e.stun)return
 duel(world.marches,e,p.travel,{gap,same,chase,shift})
}
export function tickSteamers(world){
 const {w}=world,now=w.time,all=book(w),land=w.province
 for(const p of world.active.values()){
  const d=p.travel?.deck;if(!d){if(p.ship?.tow)loose(p.ship);continue}
  if(!shipOf.has(d.id)){delete p.travel.deck;continue}
  const s=place(world,p);p.district=''
  if(p.ship?.tow){if(p.ship.tow!==d.id)loose(p.ship);else{const at=toWorld(s,side(p.ship),6);Object.assign(p.ship,{x:at.x,z:at.z,yaw:s.yaw,speed:0,active:true,anchor:true})}}
  drawn(world,p,now)
  // Freight is put off at the first town.
  if(p.line?.stow&&s.port&&s.at>7&&s.left>4){p.line.stow=false;ashore(world,p,s);send(world,p,{steam:{id:d.id,op:'ashore',port:s.port}});tell(world,p,'The purser sees you down the plank himself')}
 }
 for(const id in all){
  const b=all[id],riders=[...world.active.values()].filter(p=>p.travel?.deck?.id===id)
  if(b.found&&now>=b.found.at){
   const p=world.active.get(b.found.by);delete b.found;const L=p&&(p.line??={});if(L){L.barred=now+DAY;wanted(world,p,2,'steamer')}
   if(p&&p.travel?.deck?.id===id)alarm(world,p,id,'box');else say(world,id,'missed',{by:p?.id})
  }
  if(b.alarm){
   const up=land.enemies.some(e=>e.group==='steam:'+id&&e.hp>0)
   if(up&&riders.length&&b.alarm.until-now<30)b.alarm.until=now+30
   if(riders.length&&b.until-now<12&&b.alarm.until>now)b.until=now+12
   if(!riders.length&&!b.alarm.gone)b.alarm.gone=now
   if(riders.length)delete b.alarm.gone
   if(now>b.alarm.until||b.alarm.gone&&now-b.alarm.gone>10){land.enemies=land.enemies.filter(e=>e.group!=='steam:'+id);delete b.alarm;b.until=min(b.until||0,now+1);say(world,id,'calm')}
  }
  if(b.at&&lagOf(b,now)===0&&now>b.until){delete b.at;delete b.until;delete b.lag}
  if(!b.at&&!b.alarm&&!b.found&&!(b.angry>now)&&!(b.hailed>now)&&!(b.fell>now)&&b.box!==today(now)&&b.day!==today(now))delete all[id]
 }
 // Nobody stands on a deck that has gone.
 if(land.enemies.some(e=>e.deck&&!all[e.deck.id]?.alarm))land.enemies=land.enemies.filter(e=>!e.deck||all[e.deck.id]?.alarm)
}
export {callsAt,stay,stopped,free}
