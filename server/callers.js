import {leaveLoot} from './loot.js'
import {manages} from '../shared/stores.js'
import {store,give,pay,deliver} from './goods.js'
// The nights a town remembers. A bear that knows where the food is, and two of
// the Magpies in a boat without a lamp. Neither comes when nobody is at home to
// do something about it; then there is only something to read about at breakfast.
import {whereIs,lengthOf,DAY,span} from '../shared/holds.js'
import {earshot,arm,catchAt,upright,nerve,most,dusk,dawn,bearOf,thieves,stealth} from '../shared/callers.js'
import {distance} from '../shared/rules.js'
import {doorway} from '../shared/foundation.js'
import {log,lift} from './townLife.js'
import {standDown,expect,cardLeft,landed as raiders} from './raids.js'
import {giveBack,manBoat,landCrew,embark,leaveBoat,crewAfloat,pushOff,sum} from './getaway.js'
import {listed} from '../shared/getaway.js'
const {min,max,hypot,sin,cos,floor,round,atan2,PI,random}=Math,tough=45
const r1=n=>round(n*10)/10,any=l=>l[floor(random()*l.length)]
const facing=(a,b)=>atan2(-(b.x-a.x),-(b.z-a.z))
export {listed}
const later=(c,now,k=1)=>{c.d.callAt=round(now+DAY*(1.5+random()*1.3)*k)}
// Everybody at home who could do something about it.
const about=(world,h,r=95)=>[...world.active.values()].filter(p=>p.travel&&!p.travel.swim&&!p.flight&&p.hp>0&&distance(p.travel,h)<r)
const guards=c=>c.d.folk.filter(q=>q.j&&c.near().some(b=>b.id===q.j&&b.done&&b.kind==='watchtower'))
export const tell=(world,c)=>world.emit({type:'hold',op:'call',id:c.h.id,call:c.call?out(c.call):null})
const out=o=>o.view?o.view():seen(o)
const seen=({k,n,tame,bell,said,who})=>({k,n,tame,bell,said,who:who.map(({x,z,p,at,v,a,f,id,k,s,n,s_,up,load})=>({x:r1(x),z:r1(z),p,at,v,a,f,id,k,s,n,st:s_,up,load}))})
export const callOf=c=>c?.call?out(c.call):null

// ---- Whether it is that sort of night --------------------------------------
const present=(world,h)=>{for(const p of world.active.values())if(manages(h,p))return true;return false}
// A visitor or a player on the other side of the lake cannot keep a raid
// alive. Check before the boat moves or any hand can take the last sack.
export function guardTown(world,c){
 const {h,d,call}=c
 if(call?.k==='raid'&&world.w.factions[call.faction]?.gone)return standDown(world,c)
 const here=present(world,h)
 // A letter already delivered keeps its terms and its time left, even
 // when the lake runs for somebody else between logins.
 if(h.warning){
  if(!here)d.noticeLeft??=max(0,h.warning.at-world.w.time)
  else if(d.noticeLeft!=null){
   h.warning.at=d.raidAt=world.w.time+d.noticeLeft
   delete d.noticeLeft
  }
 }
 if(here)return
 if(!call)return
 if(call.k==='raid')return standDown(world,c)
 if(call.away)giveBack(world,c)
 else if(d.sacks)deliver(world.w,h,d.sacks)
 delete d.sacks
 if(d.boat?.k==='thief'){d.boat=null;world.emit({type:'hold',op:'boat',id:h.id,boat:null})}
 close(world,c)
}
export function consider(world,c,t){
 if(!present(world,c.h))return
 const {w}=world,{h,d}=c,now=w.time
 if(expect(world,c))return
 if(c.call||h.warning||h.grade<1||d.folk.length<3)return
 d.callAt??=round(now+DAY*(.3+random()*.5))
 const s=span(now);if(now<d.callAt||s<dusk||s>dawn||d.feast>now||d.boat)return
 if(!about(world,h).length)return
 // A plate has been put out, and somebody is expected.
 if(d.bear?.pact==='fish'&&(d.bear.fed||0)<now-DAY*.6&&c.d.stock.food>3){if(!share(d))return later(c,now);if(bear(world,c,true)){delete d.due;d.bear.fed=round(now);if(random()<.5)later(c,now,.5)}return}
 const first=!d.bear?.n,due=d.due;delete d.due
 // Whoever has had the plate does not come back for the larder the same night.
 const plate=d.bear?.pact==='fish'&&(d.bear.fed||0)>=now-DAY*.6
 const wantBear=!plate&&(due?due==='bear':first||d.bear?.pact!=='fish'&&(d.robbed||0)>(d.bear.n||0)*.7||random()<.4)
 if(wantBear&&(!share(d)||d.stock.food<5))return later(c,now)
 if(!(wantBear?bear(world,c)||rob(world,c):rob(world,c)||!plate&&bear(world,c)))d.callAt=now+200
}
// A small camp cannot spare a village's share. Leave a meal for each
// person, and never take more than a third of what was there on arrival.
const share=d=>max(0,min(floor(d.stock.food/3),d.stock.food-d.folk.length-(d.kids?.length||0)))
// Nobody was there. It happened all the same.
export function overnight(world,c){
 const {w}=world,{h,d}=c,now=w.time,card=!h.warning&&!c.call&&h.grade&&cardLeft(world,c);if(card)return card
 if(!present(world,h)||c.call||h.warning||h.grade<1||d.folk.length<3||now<(d.callAt??Infinity)||about(world,h).length)return ''
 later(c,now);const g=guards(c)[0],name=bearOf(h)
 if(g)return any([g.n.split(' ')[0]+' rang the bell at two in the morning, and whoever it was went away again.','A boat came in without a lamp. '+g.n.split(' ')[0]+' said good evening to it from the tower, and it went out again.'])
 if(!share(d))return ''
 if(d.bear?.pact==='fish'){pay(store(w,c.h),{food:min(2,share(d))});return name+' came for the plate. The plate has been washed. It was not washed by us.'}
 const n=min(share(d),d.bear?.pact==='high'?3:4+floor(random()*4));pay(store(w,c.h),{food:n})
 return 'Something has been at the food. '+n+(n===1?' ration is':' rations are')+' gone, and there is a footprint by the store the size of a plate. A guard tower would hear it coming.'
}

// ---- The bear --------------------------------------------------------------
const walkTo=(c,e,to,v,a='walk',short=0)=>{
 const at=whereIs(e,c.now()),way=c.feet.way(at,to,short);if(!way)return false
 Object.assign(e,{p:way,at:r1(c.now()),v,a,x:way.at(-2),z:way.at(-1)});delete e.f;e.e=c.now()+lengthOf(way)/v;return true
}
const stay=(c,e,a,f,secs)=>{const at=whereIs(e,c.now());delete e.p;Object.assign(e,{x:r1(at.x),z:r1(at.z),a,f:round(f*100)/100,at:r1(c.now()),e:c.now()+secs})}
function larder(c){const n=c.near().filter(b=>b.done);for(const k of ['store','kitchen','fishery','garden']){const b=n.find(b=>b.kind===k);if(b)return b}return c.h}
function bear(world,c,tame=false){
 const {w}=world,{h,d}=c,now=w.time;c.now=()=>w.time
 const limit=min(share(d),tame?2:d.bear?.pact==='high'?4:most)
 if(!limit||!tame&&d.stock.food<5)return false
 const goal=tame?{x:h.x,z:h.z}:c.depot('food').b?{...c.depot('food'),r:.2}:larder(c),who=about(world,h),e={id:'bear',k:'bear',s:h.id,x:0,z:0,at:r1(now),e:0,nerve:nerve+min(2,(d.bear?.n||0)*.5)}
 for(let i=0;i<46;i++){
  const a=random()*2*PI,r=(tame?46:58)+random()*22,x=h.x+r*sin(a),z=h.z+r*cos(a)
  if(world.atlas.height(x,z)<.6||!c.feet.open(x,z)||who.some(p=>hypot(p.travel.x-x,p.travel.z-z)<34))continue
  e.x=x;e.z=z;if(!walkTo(c,e,goal,tame?1.15:1.7,'walk',tame?8.5:2.1))continue
  e.s_='come';e.home=[x,z];c.call={k:'bear',limit,n:d.bear?.n||0,tame,who:[e],took:0,at:now,bell:!!guards(c).length,step:stepBear};tell(world,c)
  // From the tower it can be seen coming.
  if(!tame&&c.call.bell){world.emit({type:'hold',op:'caller',id:h.id,name:h.name,ev:'bear',n:c.call.n});c.call.said=true}
  return true
 }
 return false
}
function stepBear(world,c,now){
 const {w}=world,{h,d}=c,call=c.call,e=call.who[0],at=whereIs(e,now),near=about(world,h,140).map(p=>({p,r:hypot(p.travel.x-at.x,p.travel.z-at.z)})).sort((a,b)=>a.r-b.r)[0]
 if(e.s_==='go'){if(now>=e.e)close(world,c);return}
 const leave=(scared)=>{
  e.s_='go';e.up=0;if(!walkTo(c,e,{x:e.home[0],z:e.home[1]},scared?7.2:1.5,'walk',1.5)){close(world,c);return}
  const b=d.bear??={n:0};if(!call.tame)b.n++
  const names=!call.tame&&b.n===1
  if(call.tame)log(world,c,bearOf(h)+' came for the plate, and left it cleaner than it was.','bear')
  else log(world,c,scared?(b.n===1?'A bear came for the food, and was shouted at until it left.':bearOf(h)+' came for the food, and was shouted at until it left.')+(call.took?' It cost '+call.took+' rations.':''):(b.n===1?'A bear':bearOf(h))+' ate '+call.took+' rations and went home.','bear')
  if(scared){for(const q of d.folk)lift(c,q,names?12:8,'The bear is gone',now)}
  if(!call.tame){later(c,now);world.emit({type:'hold',op:'caller',id:h.id,name:h.name,ev:scared?'fled':'fed',took:call.took,n:b.n,named:names});if(scared&&d.folk[0])world.emit({type:'hold',op:'shout',id:h.id,q:any(d.folk).id,k:'gone'})}
  c.pans=false;tell(world,c)
 }
 call.leave=leave
 if(e.s_==='come'){
  if(!call.said&&(call.tame?now>=e.e:near?.r<30||now>=e.e-12)){call.said=true;tell(world,c);world.emit({type:'hold',op:'caller',id:h.id,name:h.name,ev:call.tame?'tame':'bear',n:call.n});if(!call.tame)world.emit({type:'hold',op:'shout',id:h.id,q:any(d.folk).id,k:'bear'})}
  if(now>=e.e){e.s_='eat';e.since=now;stay(c,e,'eat',call.tame?facing(at,h):facing(at,larder(c)),1e4);e.e=now+3;tell(world,c)}
  return
 }
 if(e.s_==='up'){
  if(now<e.e)return
  // Nobody has said anything more. It takes that as an invitation.
  const q=near?.p
  if(q&&near.r<arm&&!(q.safe>now)&&!q.god){q.hp=max(1,q.hp-18);world.emit({type:'combat',shore:true,kind:'hurt',n:18,id:q.id,enemy:-990,at:{x:q.travel.x,y:q.travel.y+1.2,z:q.travel.z},from:{x:at.x,y:q.travel.y,z:at.z},move:'crush'})}
  // A bear stopped on the path must still walk the rest of it.
  if(e.resume){
   const {p,x,z,at,left}=e.resume
   Object.assign(e,{p,x,z,at:r1(now-at),e:now+left,s_:'come',a:'walk',up:0})
   delete e.resume;delete e.f;tell(world,c);return
  }
  e.s_='eat';e.up=0;stay(c,e,'eat',facing(at,larder(c)),1e4);e.e=now+3;tell(world,c);return
 }
 // Eating. Every pan that is being banged makes it enjoy the meal a little less.
 if(!call.tame&&!c.pans&&now-e.since>5){c.pans=true;rally(world,c,at)}
 if(now>=e.e){
  e.e=now+3
  const spare=d.stock.food>d.folk.length+(d.kids?.length||0)
  if(call.tame){if(now-e.since>26)leave(false);else if(call.took<call.limit&&spare){pay(store(w,c.h),{food:1});call.took++}return}
  if(!spare)return leave(false)
  pay(store(w,c.h),{food:1});call.took++;world.emit({type:'hold',op:'brought',id:h.id,q:0,goods:{food:-1},x:r1(at.x),z:r1(at.z)})
  if(call.took>=call.limit)return leave(false)
 }
 if(call.pans)e.nerve-=.01*call.pans*(d.bear?.pact==='pans'?2:1)
 if(e.nerve<=0)leave(true)
}
// Two or three of them come out in their shirts and make a noise.
function rally(world,c,at){
 const {d,h}=c,brave=d.folk.filter(q=>q.a==='sleep'||distance(whereIs(q,world.w.time),at)<60).sort((a,b)=>(a.t==='gloomy'?1:0)-(b.t==='gloomy'?1:0)).slice(0,3);c.call.pans=0
 brave.forEach((q,i)=>{const call=c.call;c.rouse(q,(function*(){
  if(q.in){const b=c.near().find(b=>b.id===q.in);if(b){const s=doorway(b,.75);q.x=r1(s.x);q.z=r1(s.z)}delete q.in}
  const a=atan2(h.x-at.x,h.z-at.z)+(i-1)*.62,spot={x:at.x+8.2*sin(a),z:at.z+8.2*cos(a)}
  if(!(yield* c.go(q,spot,{as:'run',v:3.3,short:1.2})))yield* c.go(q,h,{as:'run',v:3.3,short:3})
  if(c.call===call&&call.who[0].s_!=='go'){call.pans++;while(c.call===call&&call.who[0].s_!=='go')yield* c.act(q,'pans',2.4,whereIs(call.who[0],world.w.time))}
  yield* c.act(q,any(['clap','wave','gaze']),4,at)
 })())})
}
export function shoo(world,p,c,hit){
 const call=c.call,now=world.w.time,q=p.travel;if(!call||!q||call.k==='raid')return
 if(call.k==='bear'){
  const e=call.who[0],at=whereIs(e,now),r=hypot(q.x-at.x,q.z-at.z);if(e.s_==='go'||r>earshot+2||now<(p.shoutAt||0))return
  p.shoutAt=now+.8
  if(call.tame){world.emit({type:'hold',op:'huff',id:c.h.id});return}
  // Even an old visitor takes the hint if the second noise comes in time.
  const up=e.s_==='up';e.nerve-=hit&&r<3.6?3:1
  world.emit({type:'hold',op:'huff',id:c.h.id,up:!up})
  if(up||e.nerve<=0){call.leave?.(true);return}
  if(e.s_==='come')e.resume={p:e.p,x:e.x,z:e.z,at:now-e.at,left:e.e-now}
  e.s_='up';e.up=1;stay(c,e,'up',facing(at,q),upright);tell(world,c)
  return
 }
 // A swing at a thief is as good as a hand on the collar.
 const near=call.who.map(e=>({e,r:hypot(whereIs(e,now).x-q.x,whereIs(e,now).z-q.z)})).filter(o=>!['down','free','boat','fallen'].includes(o.e.s_)).sort((a,b)=>a.r-b.r)[0]
 if(near?.r<2.7)caught(world,c,near.e,p.id)
}

// ---- The Magpies, on foot --------------------------------------------------
function rob(world,c){
 const {w}=world,{h,d}=c,now=w.time;c.now=()=>w.time
 if(Object.values(rich(c.d.stock)).every(n=>n<4))return false
 const way=c.row(true),L=way&&lengthOf(way.p);if(!way||L<40)return false
 // They wait until there is nobody standing on the landing.
 if(about(world,h).some(p=>distance(p.travel,way.shore)<14))return false
 c.call={k:'thieves',n:d.robbed||0,who:[],at:now,bell:!!guards(c).length,shore:way.shore,got:{},back:{},caught:0,step:stepRob};d.robbed=(d.robbed||0)+1
 d.boat={k:'thief',p:way.p,at:r1(now),v:stealth,in:r1(now+L/stealth),stay:400,n:2}
 manBoat(world,c,thieves.map((t,i)=>({i,hp:tough,name:t.n})),()=>{if(c.call?.k==='thieves'&&!c.call.who.length)settled(world,c)})
 world.emit({type:'hold',op:'boat',id:h.id,boat:d.boat});tell(world,c)
 if(c.call.bell)c.call.ring=now+L/stealth*.55
 return true
}
const rich=s=>({food:floor(s.food),wood:floor(s.wood),stone:floor(s.stone),ore:floor(s.ore*2),gold:floor(s.gold*.6)})
export function landed(world,c){
 const {w}=world,call=c.call,now=w.time;if(call?.k==='raid')return raiders(world,c)
 if(call?.k!=='thieves')return
 const s=call.shore
 const men=crewAfloat(world,c)?.men
 call.who=thieves.map((t,i)=>({...t,i,actor:men?.[i].id??++w.serial,hp:men?.[i].hp??tough,x:s.x+(i?.7:-.7),z:s.z+(i?.3:-.3),at:r1(now),e:0,s_:'sneak',want:null})).filter(e=>e.hp>0)
 landCrew(world,c,call.who,(m,q,e)=>{
  if(!['down','free'].includes(m.s_))caught(world,c,m,q.id)
  m.s_='fallen';leaveLoot(world,e,null);tell(world,c)
 })
 const room=rich(c.d.stock),kinds=Object.keys(room).sort((a,b)=>room[b]-room[a])
 call.who.forEach((e,i)=>{e.want=kinds[i]||'food';const to=c.depot(e.want==='gold'?'ore':e.want),side={x:to.x+(i?.5:-.5),z:to.z+.3};if(!walkTo(c,e,side,1.9-.15*i,'creep'))walkTo(c,e,c.h,1.9,'creep',3)})
 for(const q of guards(c).slice(0,1))c.rouse(q,chase(world,c,q))
 tell(world,c)
}
function* chase(world,c,q){
 const call=c.call;delete q.in
 while(c.call===call){
  const now=world.w.time,g=whereIs(q,now),t=call.who.filter(e=>!['down','free','boat','fallen'].includes(e.s_)).map(e=>({e,at:whereIs(e,now)})).sort((a,b)=>hypot(a.at.x-g.x,a.at.z-g.z)-hypot(b.at.x-g.x,b.at.z-g.z)).at(0);if(!t)break
  if(hypot(t.at.x-g.x,t.at.z-g.z)<1.7){caught(world,c,t.e,0);yield* c.act(q,'gaze',3,t.at);continue}
  const way=c.feet.way(g,t.at,1);if(!way){yield now+.8;continue}
  c.set(q,{a:'run',p:way,v:4.3,x:way.at(-2),z:way.at(-1)});yield now+min(.9,max(.3,lengthOf(way)/4.3))
  const at=whereIs(q,world.w.time);q.x=r1(at.x);q.z=r1(at.z)
 }
 yield* c.act(q,'gaze',6,call.shore)
}
function caught(world,c,e,by){
 const {w}=world,{h}=c,call=c.call,now=w.time,at=whereIs(e,now);call.caught++
 if(e.load){for(const k in e.load){deliver(w,c.h,{[k]:e.load[k]});call.back[k]=(call.back[k]||0)+e.load[k]}world.emit({type:'hold',op:'brought',id:h.id,q:0,goods:e.load,x:r1(at.x),z:r1(at.z)});e.load=null;c.d.sacks=sum(call.who)}
 e.s_='down';stay(c,e,'sorry',facing(at,world.active.get(by)?.travel||h),3.2)
 world.emit({type:'hold',op:'nabbed',id:h.id,q:e.id,by,x:r1(at.x),z:r1(at.z)});tell(world,c)
}
function stepRob(world,c,now){
 const {w}=world,{h,d}=c,call=c.call
 if(call.away)return
 if(call.ring&&now>call.ring){call.ring=0;call.told=true;world.emit({type:'hold',op:'caller',id:h.id,name:h.name,ev:'bell'})}
 if(!call.who.length)return void(!d.boat&&close(world,c))
 const people=about(world,h,150),alarm=()=>{if(call.told2)return;call.told2=true;world.emit({type:'hold',op:'caller',id:h.id,name:h.name,ev:'landed'});if(d.folk.length)world.emit({type:'hold',op:'shout',id:h.id,q:any(d.folk).id,k:'robbed'})}
 let left=0,moved=false
 for(const e of call.who){
  if(e.s_==='boat'||e.s_==='fallen')continue
  left++
  const board=()=>{
   embark(world,c,{i:e.i,id:e.actor,name:e.n,hp:e.hp,load:e.load,surrendered:e.s_==='free',disgraced:e.disgraced})
   e.s_='boat';moved=true
  }
  const at=whereIs(e,now),bolt=()=>{e.s_=e.s_==='down'?'free':'run';if(!walkTo(c,e,call.shore,e.s_==='free'?5.6:e.load?4.7:5.5,e.load?'loot':'run'))board();moved=true}
  if(now-call.at>330){board();continue}
  if(e.s_==='down'){if(now>=e.e)bolt();continue}
  if(e.s_==='run'||e.s_==='free'||e.s_==='carry'){if(now>=e.e){board();continue}}
  else if(e.s_==='sneak'&&now>=e.e){e.s_='take';stay(c,e,'lift',e.f??facing(at,c.depot(e.want)),6.5);if(!call.bell)alarm();moved=true}
  else if(e.s_==='take'&&now>=e.e){
   const n=min(floor(c.d.stock[e.want]),e.want==='gold'?max(3,floor(c.d.stock.gold*.2)):e.want==='ore'?5:10,14);if(n>0&&pay(store(w,c.h),{[e.want]:n})){e.load={[e.want]:n};d.sacks=sum(call.who);world.emit({type:'hold',op:'brought',id:h.id,q:0,goods:{[e.want]:-n},x:r1(at.x),z:r1(at.z)})}
   e.s_='carry';if(!walkTo(c,e,call.shore,2.5,'loot'))board();moved=true;alarm()
  }
  if(e.s_==='free')continue
  for(const p of people){
   const q=p.travel,r=hypot(q.x-at.x,q.z-at.z)
   if(r<catchAt&&e.s_!=='sneak'||r<catchAt*.9){caught(world,c,e,p.id);break}
   if(e.s_!=='run'&&r<(p.guard||q.slow?4:6.5)){bolt();alarm();world.emit({type:'hold',op:'spotted',id:h.id,q:e.id});break}
  }
 }
 if(moved)tell(world,c)
 if(!left)finish(world,c)
}
// Into the boat, and away with it. It is not theirs until they are out of sight.
function finish(world,c){
 const {h,d}=c,call=c.call,men=crewAfloat(world,c)?.men.filter(m=>m.hp>0)||[],got=sum(men),rich=Object.keys(got).length>0
 if(!men.length&&d.boat)leaveBoat(world,c)
 if(d.boat?.k!=='thief'||!men.length)return settled(world,c)
 delete d.sacks;call.away=true
 pushOff(world,c,men,(why,left)=>{if(c.call!==call)return;call.got=left;call.caught+=men.filter(m=>m.fell).length;settled(world,c)})
 if(!rich)return settled(world,c)
 world.emit({type:'hold',op:'caller',id:h.id,name:h.name,ev:'away',took:listed(got)});tell(world,c)
}
function settled(world,c){
 const {w}=world,{h,d}=c,call=c.call,now=w.time,lost=Object.keys(call.got).length>0
 const text=lost?'Two of the Magpies came in the night and rowed off with '+listed(call.got)+'.'+(call.caught?' One of them was caught.':''):'Two of the Magpies came in the night, and rowed home with nothing.'
 log(world,c,text,'thieves');for(const q of d.folk)lift(c,q,lost?(call.caught?2:-6):12,lost?'Robbed in the night':'The thieves went home with nothing',now)
 if(lost){d.loot??={};for(const k in call.got)d.loot[k]=(d.loot[k]||0)+call.got[k]}
 const gold=lost?0:12;give(store(w,c.h),{gold})
 world.emit({type:'hold',op:'caller',id:h.id,name:h.name,ev:lost?call.caught?'one':'none':'both',took:listed(call.got),gold});later(c,now);close(world,c)
}
// What they rowed away with ends up in the fat one, sooner or later.
export function recover(world){
 const {w}=world,back={};for(const h of w.province.holds||[]){const d=w.province.hearths?.[h.id];for(const k in d?.loot||{}){deliver(w,h,{[k]:d.loot[k]});back[k]=(back[k]||0)+d.loot[k]}if(d)delete d.loot}
 return Object.keys(back).length?listed(back):''
}
function close(world,c){c.call=null;c.pans=false;tell(world,c)}
export function tickCallers(world,c,now){if(c.call)c.call.step(world,c,now)}
