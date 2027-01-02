import {crowns} from '../shared/purse.js'
import {absent} from '../shared/citizens.js'
import {give as credit,pay as debit} from './goods.js'
import {rogues,rogueOf,locked,seen,grab,pace} from '../shared/cutpurse.js'
import {watches} from '../shared/justice.js'
import {distance} from '../shared/rules.js'
import {shopAt} from '../shared/shops.js'
import {jurisdiction,passable,straight,detour,clear} from './justice.js'
import {grantMap} from './drift.js'
import {tell} from './places.js'
import {held} from '../shared/cutpurse.js'
import {inBoards} from '../shared/pillory.js'

// Somebody in every town has an eye on your belt. They come up from behind,
// they lose their nerve if they are looked at, and they run like anybody
// would: along real streets, away from you, until they are out of breath.
const {hypot,atan2,sin,cos,abs,min,max,random,round}=Math
const wrap=a=>atan2(sin(a),cos(a)),any=a=>a[Math.floor(random()*a.length)]
// What the street knows about somebody, until they go home.
const stroll=(world,p)=>{let s=world.strolls.get(p.id);if(!s)world.strolls.set(p.id,s={street:0,next:0});return s}
const say=(world,j,op,o={})=>world.emit({type:'thief',op,who:j.who,id:j.id,x:j.x,y:j.y,z:j.z,...o})
const spots=new WeakMap()
// Everywhere in town that somebody walks to, and so could run to.
function corners(d){
 let list=spots.get(d);if(list)return list
 list=[]
 for(const {points} of d.paths)for(let i=0;i<points.length;i++){
  const [x,z]=points[i],[X,Z]=points[i+1]||points[i],n=max(1,Math.floor(hypot(X-x,Z-z)/9))
  for(let k=0;k<n;k++){const u=x+(X-x)*k/n,v=z+(Z-z)*k/n,p=d.world(u,v),y=d.ground(p.x,p.z);if(y>.4&&!d.blocked(p.x,p.z)&&!list.some(q=>distance(q,p)<3.5))list.push({...p,y})}
 }
 spots.set(d,list);return list
}
export function initThieves(world){world.w.province.thieves??={};world.jobs=[];world.strolls=new Map();world.w.province.rogues=[]}
const facing=(a,b)=>atan2(a.x-b.x,a.z-b.z)

// A tick's worth of road. The way round is only looked for when the straight
// line has something in it, and is pulled tight as it is walked.
function go(j,b,speed,now){
 const {d}=j
 if(!j.dest||distance(j.dest,b)>1.6||now>=j.routeAt){j.dest={x:b.x,y:b.y,z:b.z};j.routeAt=now+1.6;j.route=straight(d,j,b)?[]:detour(d,j,b)}
 let left=speed*.1;const from={x:j.x,z:j.z}
 for(let n=0;n<9&&left>.004;n++){
  while(j.route.length>1&&straight(d,j,j.route.at(-2)))j.route.pop()
  while(j.route.length&&distance(j,j.route.at(-1))<.05)j.route.pop()
  const to=j.route.at(-1)||b,r=distance(j,to);if(r<.02)break
  const s=min(left,r),a=facing(j,to);let done=false
  for(const off of [0,.5,-.5,1.1,-1.1,1.7,-1.7]){
   const x=j.x-sin(a+off)*s,z=j.z-cos(a+off)*s;if(!passable(d,j,x,z))continue
   j.x=x;j.z=z;j.y=d.ground(x,z);done=true;break
  }
  left-=s;if(!done){j.routeAt=0;break}
 }
 const moved=hypot(j.x-from.x,j.z-from.z)
 if(moved>.01){const a=atan2(from.x-j.x,from.z-j.z);j.angle+=wrap(a-j.angle)*.6}
 j.walk=min(1,moved*2.2);return moved
}
// Which way, with that one behind. Never past them, seldom the same corner
// twice, and hardly ever out along a pier, because then there is only the lake.
function flee(j,q,guards=[]){
 const watched=p=>guards.some(g=>{const l=distance(j,p)||1,t=min(1,max(0,((g.x-j.x)*(p.x-j.x)+(g.z-j.z)*(p.z-j.z))/l/l));return hypot(j.x+(p.x-j.x)*t-g.x,j.z+(p.z-j.z)*t-g.z)<2.6})
 const list=corners(j.d),toward=p=>cos(facing(j,p)-facing(j,q)),r0=distance(q,j)
 const rated=list.map(p=>{const r=distance(p,j);if(r<6||r>38)return null
  return {p,n:distance(p,q)-.35*r-(r0>1.5?8*max(0,toward(p)+.3):0)+random()*7-(j.been.includes(p)?14:0)-(j.d.local(p.x,p.z).z>8?26:0)-(watched(p)?15:0)}}).filter(Boolean).sort((a,b)=>b.n-a.n)
 let spare
 for(const {p} of rated.slice(0,4)){
  if(straight(j.d,j,p)){if(toward(p)<.5||r0<1.5)return p;continue}
  const way=detour(j.d,j,p);if(!way.length)continue
  // It is no use if the way there starts by going back.
  const first=way[max(0,way.length-5)];if(toward(first)<.35||r0<1.5||r0>20)return p
  spare??=p
 }
 return spare||any(list)
}
const looked=(q,j)=>{const r=distance(q,j);return r<seen&&r>1.5&&abs(wrap(atan2(j.x-q.x,q.z-j.z)-q.yaw))<.4&&clear(j.d,q,j)}
const near=(world,j)=>[...world.active.values()].filter(p=>p.travel&&!p.flight&&p.hp>0).map(p=>({p,r:distance(p.travel,j)})).sort((a,b)=>a.r-b.r)

function start(world,p,d,kind,now){
 const q=p.travel,who=rogueOf(d.port.id),list=corners(d).filter(c=>{const r=distance(c,q);return r>11&&r<30&&cos(atan2(c.x-q.x,q.z-c.z)-q.yaw)<.1&&abs(c.y-q.y)<4})
 for(let n=0;n<4&&list.length;n++){
  const at=any(list);if(!straight(d,at,q)&&!detour(d,at,q).length)continue
  world.jobs.push({who,kind,d,port:d.port.id,id:p.id,x:at.x,y:at.y,z:at.z,angle:facing(at,q),walk:0,state:'stalk',at:now,since:now,been:[],watched:0,route:[],routeAt:0,turn:0});return true
 }
 return false
}
// Waiting for a good moment, which is when you have money and are on your way somewhere.
function pick(world,now){
 const {w}=world,book=w.province.thieves
 for(const p of world.active.values()){
  const q=p.travel;if(!q||q.swim||p.flight||p.hp<=0||p.justice?.level||p.justice?.until>now)continue
  const s=stroll(world,p),last=s.at;s.at={x:q.x,z:q.z}
  // The named thieves work the old towns.
  const d=jurisdiction(world,q);if(!d||d.precinct){s.street=0;continue}
  if(!last||hypot(q.x-last.x,q.z-last.z)<1)continue
  s.street++
  const who=rogueOf(d.port.id),b=book[who]
  if(!who||absent(w,'rogue.'+who)||world.jobs.some(j=>j.who===who||j.id===p.id)||b?.until>now||s.next>now)continue
  // Not on the way up from the boat. The street has to have had time to look at you.
  if(s.street<18||d.local(q.x,q.z).z>7||shopAt(d,q))continue
  if(b?.friend){if(!(b.gift>now)&&start(world,p,d,'gift',now)){b.gift=now+locked*1.5;s.next=now+200}}
  else if(p.gold>=8&&random()<.12&&start(world,p,d,'purse',now))s.next=now+780+random()*420
 }
}
function snatch(world,j,p,now){
 const {w}=world
 if(j.kind==='gift'){
  const map=random()<.6&&grantMap(world,p,'');let gold=0
  if(!map){gold=12+Math.floor(random()*12);credit(p,{gold})}
  Object.assign(j,{state:'leave',at:now,been:[]});return say(world,j,'gift',{gold,map:map||undefined})
 }
 j.gold=min(p.gold,24,max(4,round(p.gold*.2)));debit(p,{gold:j.gold})
 Object.assign(j,{state:'run',at:now,to:null,calls:now+3});say(world,j,'snatch',{gold:j.gold})
}
function caught(world,j,p,now){
 const {w}=world,twice=j.again>0,gold=j.gold*(twice?2:1)
 credit(p,{gold})
 Object.assign(j,{state:'down',at:now,by:p.id,walk:0,angle:facing(j,p.travel)})
 const b=w.province.thieves[j.who]??={},grudge=b.cross;b.caught=(b.caught||0)+1
 const keep=rogues[j.who].keep,first=!p.keeps.includes(keep);if(first){p.keeps.push(keep);tell(world,p)}
 say(world,j,'caught',{by:p.id,gold,page:twice?'twice':grudge?'grudge':'down',twice,keep:first?keep:undefined})
}
function lock(world,j,now,p,guard){
 const {w}=world,b=w.province.thieves[j.who]??={}
 Object.assign(b,{port:j.port,until:now+locked,cross:true,friend:false})
 if(guard){const owner=Object.values(world.people).find(o=>o.id===j.id);if(owner)credit(owner,{gold:j.gold});say(world,j,'nabbed',{gold:j.gold})}
 const paid=10;if(p?.ship)credit(p,{gold:paid})
 world.jobs=world.jobs.filter(o=>o!==j);say(world,j,'locked',{by:p?.id,port:j.port,paid,name:watches[j.port].name})
}
export function thiefAction(world,p,a){
 const {w}=world,now=w.time,q=p.travel;if(!q||p.hp<=0)return
 if(absent(w,'rogue.'+a.who))return
 const j=world.jobs.find(j=>j.who===a.who)
 if(a.op==='grab')return j?.state==='run'&&now>max(j.at+2.4,j.lead||0)&&distance(q,j)<grab+.9&&abs(q.y-j.y)<2?caught(world,j,p,now):undefined
 if(j?.state==='down'&&j.by===p.id){
  if(a.op==='watch')return lock(world,j,now,p)
  if(a.op==='free'){
   Object.assign(w.province.thieves[j.who],{friend:true,cross:false,gift:now+420})
   Object.assign(j,{state:'leave',at:now});return say(world,j,'free',{by:p.id})
  }
  if(a.op==='again'&&!j.again){
   if(!debit(p,{gold:j.gold}))return world.msg('The stake is '+crowns(j.gold)+'. You have '+crowns(p.gold),'',p.id)
   Object.assign(j,{state:'run',again:1,at:now,to:null,calls:now+3,lead:now+(j.who==='dunnock'?9:4.5)});return say(world,j,'again',{by:p.id})
  }
 }
 // At the boards, in the square.
 const d=jurisdiction(world,q),at=d?.boards,b=w.province.thieves[a.who]
 if(a.who==='local'){
  // Whoever the town has put in there itself.
  const id=d?.port.id;if(!at||absent(w,'stocks.'+id)||distance(q,at)>3.6||!inBoards(now)||held(w.province.thieves,id,now))return
  if(a.op==='pear'){const s=stroll(world,p);if(s.pear>now)return;s.pear=now+.8;return world.emit({type:'thief',op:'pear',who:'local',id:p.id,...at})}
  if(a.op==='nose'&&!p.noses.includes(id)){p.noses.push(id);credit(p,{gold:1});world.emit({type:'thief',op:'nose',who:'local',only:p.id,id:p.id,n:p.noses.length,...at})}
  return
 }
 if(!at||distance(q,at)>3.6||b?.port!==d.port.id||!(b.until>now))return
 if(a.op==='pear'){const s=stroll(world,p);if(s.pear>now)return;s.pear=now+.8;return world.emit({type:'thief',op:'pear',who:a.who,id:p.id,...at})}
 if(a.op==='out'){
  if(!(p.gold>=10))return world.msg('The key is '+crowns(10),'',p.id)
  debit(p,{gold:10});Object.assign(b,{until:0,cross:false,friend:true,gift:now+420})
  world.emit({type:'thief',op:'out',who:a.who,id:p.id,...at})
 }
}
function step(world,j,now){
 const victim=world.active.get(j.id),q=victim?.travel,t=now-j.at,{w}=world
 const key='rogue.'+j.who
 if(absent(w,key))return false
 if(w.province.casualties?.[key]?.alarm>now){j.walk=0;return true}
 if(j.state==='down'){
  if(t>40||!world.active.get(j.by)?.travel){Object.assign(j,{state:'leave',at:now});say(world,j,'slipped')}
  return true
 }
 const crowd=near(world,j),close=crowd[0]
 if(!close||close.r>95){if(j.state==='run')say(world,j,'away',{gold:j.gold});return false}
 if(j.state==='leave'){
  j.to??=flee(j,close.p.travel);if(distance(j,j.to)<1){j.been.push(j.to);j.to=null}else go(j,j.to,2.3,now)
  return t<60&&!(t>9&&close.r>24)
 }
 if(j.state==='stalk'){
  if(!q||q.swim||victim.flight||!jurisdiction(world,q)||now-j.since>75||victim.justice?.level)return false
  const r=distance(q,j)
  j.walk=0
  // Nobody can do it while they are being looked at.
  if(looked(q,j)){
   if(!j.watched)j.turn=random()<.5?-1:1
   j.watched+=.1;j.angle+=wrap(facing(j,q)+j.turn*1.9-j.angle)*.2
   if(j.watched>1.7){Object.assign(j,{state:'leave',at:now});stroll(world,victim).next=now+300;say(world,j,'look');return true}
   return true
  }
  j.watched=max(0,j.watched-.05)
  // A cutpurse waits in the street. Following a shopper right up to the
  // counter puts the grab prompt over the shopkeeper's trade prompt.
  if(shopAt(j.d,q))return true
  const moving=hypot(q.x-(j.qx??q.x),q.z-(j.qz??q.z))>.03;j.qx=q.x;j.qz=q.z;if(moving)j.stir=now
  if(r<1.15&&abs(q.y-j.y)<1.3){snatch(world,j,victim,now);return true}
  // They want you walking, and thinking about something else.
  if(r<4.2&&!(j.stir>now-1.4)&&j.kind==='purse'){j.angle+=wrap(facing(j,q)+1.4-j.angle)*.06;return true}
  go(j,q,r>9?4.4:moving?5.4:2.6,now);return true
 }
 // --- running
 const chaser=crowd.find(c=>jurisdiction(world,c.p.travel,33))||close,r=chaser.r
 const guards=(world.watch.posts.get(j.port)?.guards||[]).filter(g=>g.hp>0)
 // The watch has eyes, and arms, but it does take them a moment.
 for(const g of guards)if(!g.target&&hypot(g.x-j.x,g.z-j.z)<1.3&&t>7){g.angle=facing(g,j);lock(world,j,now,victim,true);return false}
 if(r<.95&&t>2.4&&!(j.lead>now)&&abs(chaser.p.travel.y-j.y)<1.4){caught(world,j,chaser.p,now);return true}
 if(j.trip>now){j.walk=0;return true}
 if(rogues[j.who].trips&&!j.fell&&t>7&&random()<.018){j.fell=true;j.trip=now+1.5;say(world,j,'trip');return true}
 if(j.to&&(distance(j,j.to)<1.2||r<6&&now>j.turnAt&&cos(facing(j,j.to)-facing(j,chaser.p.travel))>.2)){j.been.push(j.to);if(j.been.length>7)j.been.shift();j.to=null}
 if(!j.to){j.to=flee(j,chaser.p.travel,guards);j.turnAt=now+1.3;j.routeAt=0}
 if(go(j,j.to,pace(j.who,t,j.again),now)<.03){j.stuck=(j.stuck||0)+1;if(j.stuck>6){j.to=null;j.stuck=0}}else j.stuck=0
 if(now>j.calls){j.calls=now+6+random()*5;say(world,j,'run')}
 if(t>14&&r>44||t>95){say(world,j,'away',{gold:j.gold});return false}
 return true
}
export function tickThieves(world){
 const {w}=world,now=w.time
 if(Math.floor(now)!==Math.floor(now-.1))pick(world,now)
 if(world.jobs.length)world.jobs=world.jobs.filter(j=>step(world,j,now)&&world.jobs.includes(j))
 const r=round
 w.province.rogues=world.jobs.map(({who,x,y,z,angle,walk,state,id,by,at,trip,watched,gold,again})=>({who,gold:state==='down'&&!again?gold:undefined,x:r(x*100)/100,y:r(y*100)/100,z:r(z*100)/100,angle:r(angle*100)/100,walk:r(walk*100)/100,state,id,by,at,trip:trip>now||undefined,shy:watched>.3||undefined}))
 // Heads turn as somebody goes past with a purse.
 for(const j of world.jobs)if(j.state==='run')w.province.justice.alerts.push({state:'wary',port:j.port,id:-900,x:j.x,z:j.z,at:j.at,end:now+.4})
}
