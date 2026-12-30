import {inFight,unseen} from './relief.js'
import {reaction} from './reactions.js'
import {store,give,pay,deliver} from './goods.js'
// Grubb & Company, by appointment. A boat in daylight, a word on the shore, and
// if nobody can agree on anything, a run at the store. The town does what it can
// for itself; whoever founded it is most of the difference.
import {whereIs,lengthOf,DAY,span} from '../shared/holds.js'
import {captain,company,worth,within,earshotOf,from,until,rowing,patience,filling,enough,share,armful,handsOf,crewOf,names,priceOf,settledOf,strength,needed,beaten,flagsMost} from '../shared/raids.js'
import {fighters} from '../shared/combat.js'
import {distance} from '../shared/rules.js'
import {lodging} from '../shared/holds.js'
import {stepOf} from '../shared/rooms.js'
import {doorway} from '../shared/foundation.js'
import {fight,approach,place,visible,cover} from './combat.js'
import {listed,tell} from './callers.js'
import {boatAt,hull} from '../shared/getaway.js'
import {getaways,leaveBoat,manBoat,crewAfloat,pushOff,hurtBoat,giveBack,sum} from './getaway.js'
import {log,lift,tellState} from './townLife.js'
const {min,max,hypot,sin,cos,floor,round,atan2,random}=Math
const r1=n=>round(n*10)/10,any=l=>l[floor(random()*l.length)]
const facing=(a,b)=>atan2(-(b.x-a.x),-(b.z-a.z))
const goods={wood:'timber',stone:'stone',food:'rations',ore:'iron',gold:'crowns'}
// Everybody who could still get here, and where they are now.
const where=p=>p.travel||p.ship
const reachable=(world,h,r=earshotOf)=>[...world.active.values()].filter(p=>!p.flight&&p.hp>0&&!p.travel?.deck&&!p.resting&&distance(where(p),h)<r)
const manned=c=>c.near().filter(b=>b.done&&b.kind==='watchtower'&&c.d.folk.some(q=>q.j===b.id))
const event=(world,c,ev,o={})=>world.emit({type:'hold',op:'raid',id:c.h.id,name:c.h.name,ev,...o})
export const later=(d,now,k=1)=>{d.raidAt=round(now+DAY*(1.7+random())*k)}
export {boatAt}

// ---- Whether it is that sort of day ----------------------------------------
export function expect(world,c){
 const {w}=world,{h,d}=c,now=w.time
 if(c.call||h.grade<1||d.folk.length<worth||d.raid?.over)return false
 d.raidAt??=round(now+DAY*(.2+random()*.16))
 const s=span(now);if(s<from||s>until||d.feast>now||d.boat)return false
 const near=reachable(world,h);if(!near.length)return false
 const far=min(...near.map(p=>distance(where(p),h)))
 // He left a card. Once somebody is back to read it, he does not take long.
 if(d.card===1){if(far>within*2)return false;d.card=2;d.raidAt=round(now+60+random()*80)}
 if(now<d.raidAt){if(!d.soon&&d.raidAt-now<150&&far<within*1.6){d.soon=1;event(world,c,'soon')}return false}
 return raid(world,c,far)
}
// Nobody at home and nobody to hear the horn: then he does not call at all. He
// is a professional, and it would not be fair.
export function cardLeft(world,c){
 const {d}=c,now=world.w.time;if(d.raid?.over||d.card||now<(d.raidAt??Infinity)||reachable(world,c.h).length)return ''
 d.card=1;d.raidAt=round(now);return 'A person called Grubb came by about raiding us, and was told that you were out. He has left his card, and will try again.'
}
export function raid(world,c,far=0){
 const {w}=world,{h,d}=c,now=w.time;c.now=()=>w.time
 const way=c.row(true),L=way&&lengthOf(way.p);if(!way||L<40){d.raidAt=now+DAY;return false}
 delete d.card;delete d.soon
 const r=d.raid??={n:0,won:0},souls=d.folk.length,retire=r.won>=beaten,size=retire?1:handsOf(souls,r.n,reachable(world,h).length)
 // Whoever is a long way off is given the time to come home.
 const wait=far>within?max(0,far/8.5-L/rowing):0,warned=manned(c).length||c.near().some(b=>b.done&&b.kind==='arch')
 d.boat={k:'raid',p:way.p,at:r1(now+wait),v:rowing,in:r1(now+wait+L/rowing),stay:900,n:size};world.emit({type:'hold',op:'boat',id:h.id,boat:d.boat})
 const call=c.call={k:'raid',st:'sail',size,retire,shore:way.shore,men:[],at:now,price:priceOf(souls,r.n),settle:settledOf(souls),got:{},down:0,home:0,early:!!warned||far>within,
  ring:warned||far>within?now+2:max(now+2,d.boat.in-34),militia:[],view:()=>view(c),step:step}
 manBoat(world,c,crewOf(size).map((k,i)=>({i,hp:fighters[k].hp})),why=>turnedBack(world,c,why));world.emit({type:'hold',op:'boat',id:h.id,boat:d.boat});tell(world,c);return true
}
// Stopped on the water, before a word was said.
function turnedBack(world,c,why){
 const {call}=c;if(c.call!==call||call.st!=='sail')return
 if(!call.rung){call.rung=true;call.ring=0}
 if(call.retire){c.d.raid.over=1;call.st='over';return tell(world,c)}
 call.down=why==='down'?call.size:0;call.why=why==='sunk'?'sunk':'full';call.st='go';finish(world,c)
}
const ashore=m=>m.e.hp>0&&!m.aboard
const view=({h,d,call})=>({k:'raid',st:call.st,size:call.size,retire:call.retire,men:call.men.filter(ashore).map(m=>m.e.id),boss:call.men[0]&&ashore(call.men[0])?call.men[0].e.id:0,
 price:call.price,settle:call.settle,n:d.raid.n,won:d.raid.won,until:round(call.until||0),seen:!!call.rung,early:call.early,who:[]})

// ---- What the town does about it -------------------------------------------
const brave=q=>(q.t==='strong'?3:q.t==='quick'||q.t==='cheery'?2:q.t==='gloomy'||q.t==='old'?-2:0)+(q.id*7%10)/10
function alarm(world,c){
 const {h,d,call}=c,free=d.folk.filter(q=>q.a!=='aboard'&&!(q.militia&&c.near().some(b=>b.id===q.j&&b.kind==='shoreGun'))),up=new Set(manned(c).map(b=>b.id)),n=min(6,Math.ceil(free.length*.45))
 // Whoever has the tower goes up it. The ones with the stomach for it fetch a
 // pan. Everybody else has suddenly remembered something indoors.
 const guards=free.filter(q=>up.has(q.j)),rest=free.filter(q=>!up.has(q.j)).sort((a,b)=>brave(b)-brave(a))
 for(const q of guards)c.rouse(q,watch(world,c,q))
 const out=rest.slice(0,n);call.militia=out;out.forEach((q,i)=>c.rouse(q,stand(world,c,q,i,out.length)))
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
 if(b&&(yield* c.go(q,doorway(b,.9),{as:'run',v:3.1,short:.8}))){call.aloft=(call.aloft||new Set()).add(b.id);c.set(q,{a:'sleep',in:b.id})}
 while(!over(c,call))yield world.w.time+1.5
 delete q.in;yield* c.act(q,'wave',4,call.shore)
}
// In a row between the boat and the fire, looking bigger than they feel.
function* stand(world,c,q,i,n){
 const {h}=c,call=c.call,a=facing(call.shore,h),k=(i-(n-1)/2)*1.7,D=distance(h,call.shore),R=min(5.6,D*.3),post={x:h.x+R*sin(a)+k*cos(a),z:h.z+R*cos(a)-k*sin(a)};delete q.in
 if(q.a==='sleep')yield world.w.time+random()
 if(!(yield* c.go(q,post,{as:'run',v:3.1,short:.8})))yield* c.go(q,h,{as:'run',v:3.1,short:4})
 while(!over(c,call)&&call.st!=='war')yield* c.act(q,random()<.5?'pans':'gaze',1.4+random(),call.men[0]?.e||call.shore)
 yield* brawl(world,c,q,call)
}
const targets=call=>call.men.filter(m=>ashore(m)&&!m.e.yield&&!m.off)
function* brawl(world,c,q,call){
 while(!over(c,call)){
  const now=world.w.time,g=whereIs(q,now),t=call.st==='war'&&targets(call).map(m=>({m,d:hypot(m.e.x-g.x,m.e.z-g.z)+(m.e.load?-4:0)})).filter(o=>distance(o.m.e,c.h)<46&&!(call.men.length>2&&o.m.e.target)).sort((a,b)=>a.d-b.d)[0]
  if(!t){yield* c.act(q,'pans',1.6,call.men.find(ashore)?.e||call.shore);continue}
  const e=t.m.e;if(hypot(e.x-g.x,e.z-g.z)<1.9){
   c.set(q,{a:'whack',f:round(facing(g,e)*100)/100});yield now+.55
   if(!over(c,call)&&ashore(t.m)&&distance(whereIs(q,world.w.time),e)<2.7)whack(world,c,t.m,q)
   yield world.w.time+.75+random()*.5;continue
  }
  const way=c.feet.way(g,e,1.3);if(!way){yield* c.act(q,'pans',1.5,e);continue}
  c.set(q,{a:'charge',p:way,v:3.5,x:way.at(-2),z:way.at(-1)});yield now+min(.8,max(.25,lengthOf(way)/3.5))
  const at=whereIs(q,world.w.time);q.x=r1(at.x);q.z=r1(at.z)
 }
 delete q.dazed;yield* c.act(q,call.good===false?'gaze':any(['clap','wave','cheers']),6,call.shore)
}
// A frying pan, on a hat.
function whack(world,c,m,q){
 const e=m.e,{call}=c,area=world.marches;if(e.hp<=0||e.yield)return
 const at={x:e.x,y:e.y+1.6,z:e.z};e.wound=reaction(e,q,at,5,'pan',world.w.time)
 area.strike(e,{ally:true,skills:{fighting:0}},5);world.emit({type:'combat',shore:true,kind:'smash',pan:true,id:0,enemy:e.id,n:5,fatal:e.hp<=0,at,wound:e.wound,from:{x:q.x,y:e.y+1.4,z:q.z}})
 if(m.load&&random()<.45)drop(world,c,m)
}
// Down they sit, in the grass, and think about it.
function floored(world,c,q){
 const call=c.call;q.dazed=world.w.time+10;lift(c,q,-4,'A knock on the head',world.w.time)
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
 crewOf(call.size).forEach((kind,i)=>{
  const hp=rowed?rowed.men[i].hp:fighters[kind].hp;if(!(hp>0))return void call.down++
  const q=landing[i]||place(area,s,i)||{x:s.x+(i%3)*.8,z:s.z+floor(i/3)*.8,y:max(.05,world.atlas.height(s.x,s.z))}
  const e={...q,id:++w.serial,wild:true,calm:true,kind,group:'raid:'+h.id,index:i,name:i?names[kind]:captain,hp,angle:a,walk:0,wind:0,next:0,beat:0,...i?{}:{boss:true}}
  const row=floor((i-1)/3),side=((i-1)%3-1)*1.7,ux=sin(a),uz=cos(a),spot=i?c.feet.stand(mid.x+ux*(2.6+row*1.8)+uz*side,mid.z+uz*(2.6+row*1.8)-ux*side,3)||mid:mid
  v.enemies.push(e);call.men.push({e,hp,spot:{x:spot.x,z:spot.z},kind})
 })
 call.st='line';call.since=w.time;if(!call.rung)ring(world,c)
 // Shot at on the way in: nobody is going to line up and say good afternoon.
 if(hurt&&!call.retire){if(rowed.men[0].hp>0)return war(world,c,'struck');return leave(world,c,'yield')}
 tell(world,c)
}
function ring(world,c){
 const {h,d,call}=c,now=world.w.time;call.rung=true
 for(const p of reachable(world,h)){const f=distance(where(p),h);event(world,c,f>within*2?'far':call.early?'sight':'late',{only:p.id,men:call.size,far:round(f),retire:call.retire,secs:max(0,round(d.boat?d.boat.in-now:0))})}
 tell(world,c);if(call.retire)return
 if(d.folk.length)world.emit({type:'hold',op:'shout',id:h.id,q:any(d.folk).id,k:'raid'})
 alarm(world,c)
}
// Walks a man along a path of his own. True when he is there, null when there is none.
function walk(world,c,m,to,v,near=.7){
 const e=m.e,now=world.w.time
 if(distance(e,to)<near)return true
 if(m.to!==to){m.to=to;m.way=null;m.tries=0;m.think=0}
 if(!m.way){
  if(now<(m.think||0))return false
  // Not everything can be walked right up to. After that, near enough will do.
  const wide=m.tries?1.4+m.tries:0,way=c.feet.way(e,to,wide||(near>1.2?near*.8:0));if(!way||way.length<4){m.think=now+.7;return ++m.tries>4?null:false}
  Object.assign(m,{way,leg:2,far:1e9,was:now})
 }
 const q={x:m.way[m.leg],z:m.way[m.leg+1]},d=distance(e,q)
 if(d<.5){m.leg+=2;m.far=1e9;m.was=now;if(m.leg>=m.way.length)m.way=null;return distance(e,to)<max(near+.6,m.tries?1.9+m.tries:0)}
 approach(world.marches,e,q,v)
 if(d<m.far-.25){m.far=d;m.was=now}else if(now-m.was>1.8){m.way=null;m.think=now+.3;if(++m.tries>5)return null}
 return false
}
function carry(world,c,m){
 const {w}=world,{call}=c,k=m.want,room=floor(c.d.stock[k]||0),left=max(0,floor((call.had[k]||0)*share)-(call.lifted[k]||0)),n=min(room,armful,max(k==='ore'?1:2,left));if(left<1||n<1)return false
 pay(store(w,c.h),{[k]:n});call.lifted[k]=(call.lifted[k]||0)+n;m.load={[k]:n};m.e.load=1;m.e.name=names[m.kind]+' · '+n+' '+goods[k]
 world.emit({type:'hold',op:'brought',id:c.h.id,q:0,goods:{[k]:-n},x:r1(m.e.x),z:r1(m.e.z)});return true
}
function drop(world,c,m){
 if(!m.load)return
 for(const k in m.load){deliver(world.w,c.h,{[k]:m.load[k]});c.call.lifted[k]-=m.load[k]}
 world.emit({type:'hold',op:'brought',id:c.h.id,q:0,goods:m.load,x:r1(m.e.x),z:r1(m.e.z)});m.load=null;delete m.e.load;m.e.name=names[m.kind]||m.e.name
}
function war(world,c,why='fight'){
 const {w}=world,{h,call}=c,now=w.time;if(call.st==='war')return
 if(call.retire)return leave(world,c,'no')
 call.st='war';call.began=now;call.lifted={};call.had={};const s=c.d.stock;for(const k in goods)call.had[k]=k==='gold'?s[k]*.8:s[k]
 const kinds=Object.keys(goods).filter(k=>call.had[k]*share>=1).sort((a,b)=>min(armful,call.had[b]*share)*(b==='gold'?2:1)-min(armful,call.had[a]*share)*(a==='gold'?2:1))
 let i=0;for(const m of call.men){const e=m.e;e.calm=false;e.next=now+.9+random();e.alert=0;if(m!==call.men[0]&&!['vanguard','archer'].includes(m.kind)&&kinds.length){m.want=kinds[i++%kinds.length];const t=c.depot(m.want==='gold'?'ore':m.want);m.goal={x:t.x+(i%3-1)*.6,z:t.z+.35*(i%2)}}}
 event(world,c,'war',{why});tell(world,c)
}
// Back to the boat, with whatever they are holding or without it.
function leave(world,c,why){
 const {call}=c,now=world.w.time;if(call.st==='go'||call.st==='over')return
 call.st='go';call.why=why;call.gone=now;call.pause=['paid','settle','bluff'].includes(why)?now+4.5:0
 for(const m of call.men){const e=m.e;e.wind=0;e.target=0;e.guard=false;if(why!=='full'){drop(world,c,m)}if(!['full','yield'].includes(why))e.calm=true;m.off=why!=='full'}
 if(why==='yield')for(const m of call.men)m.e.calm=true
 tell(world,c)
}
function aboard(world,c,m){m.aboard=true;c.call.home++;const l=world.w.province;l.enemies=l.enemies.filter(e=>e!==m.e)}
function step(world,c,now){
 const {w}=world,{h,d,call}=c,area=world.marches
 if(call.ring&&now>=call.ring){call.ring=0;if(!call.rung)ring(world,c)}
 if(call.tryLand&&now>=call.tryLand&&call.st==='sail')return landed(world,c)
 if(['sail','over','away'].includes(call.st))return void(call.st==='over'&&(!d.boat||d.raid.over)&&end(world,c))
 const boss=call.men[0],near=[...area.active.values()].filter(p=>p.hp>0&&!p.down&&!p.swim&&!p.deck&&distance(p,h)<130)
 for(const m of call.men)if(!m.fell&&!m.aboard&&m.e.hp<=0){m.fell=true;call.down++;drop(world,c,m);w.province.enemies=w.province.enemies.filter(e=>e!==m.e);tell(world,c)}
 // Somebody would not wait to be spoken to.
 if(call.st==='line'||call.st==='talk'){
  if(call.men.some(m=>m.e.hp<m.hp||m.e.yield)){for(const m of call.men)if(!m.e.yield)m.e.calm=false;return boss.e.yield?leave(world,c,call.retire?'no':'yield'):war(world,c,'struck')}
  let there=0;for(const m of call.men){const e=m.e;e.walk=0;if(walk(world,c,m,m.spot,m===boss?1.75:1.9)!==false){there++;e.angle=facing(e,m===boss&&near.length?near.reduce((a,b)=>distance(a,e)<distance(b,e)?a:b):h)}}
  if(call.st==='line'&&(there===call.men.length||now-call.since>30)){call.st='talk';call.until=now+patience*(call.retire?2.2:1);event(world,c,call.retire?'retire':'land',{men:call.size});tell(world,c)}
  if(call.st==='talk'&&now>call.until){if(call.retire)leave(world,c,'later');else war(world,c,'impatient')}
  return
 }
 if(call.st==='war'){
  if(boss.e.yield){event(world,c,'yield');return leave(world,c,'yield')}
  if(call.men.every(m=>m.fell||m.aboard))return leave(world,c,'full')
  if(now-call.began>enough||!call.men.some(m=>ashore(m)&&m.want&&!m.done))return leave(world,c,'full')
  const busy=new Map();for(const m of call.men)if(ashore(m)&&m.on)busy.set(m.on,(busy.get(m.on)||0)+1)
  if(area.combat&&call.aloft&&near.length&&now>(call.shot||0)){
   const m=targets(call).sort((a,b)=>distance(a.e,h)-distance(b.e,h))[0],b=c.near().find(b=>call.aloft.has(b.id)&&m&&distance(b,m.e)<44)
   if(b){call.shot=now+3.3;const a=atan2(m.e.x-b.x,m.e.z-b.z);cover(area,{id:0,ally:true},{x:b.x+3.4*sin(a),y:b.y+8.4,z:b.z+3.4*cos(a)},{x:m.e.x+(random()-.5)*.5,y:m.e.y+1.1,z:m.e.z+(random()-.5)*.5},15)}
  }
  for(const m of call.men){
   if(!ashore(m)||m.e.stun>now)continue
   const e=m.e;if(m.load&&e.hp<m.hp-14){drop(world,c,m);m.done=false}
   m.hp=e.hp
   const foe=near.filter(p=>distance(p,e)<(m.load?2.5:e.sore>now?17:m===boss||!m.want?14:7.5)&&(m.on===p.id||m===boss||e.sore>now||(busy.get(p.id)||0)<2)&&(e.target===p.id||visible(area,e,p))).sort((a,b)=>distance(a,e)-distance(b,e))[0]
   if(foe&&(foe.id===e.target||distance(foe,e)<9.2)){if(m.on!==foe.id){m.on=foe.id;busy.set(foe.id,(busy.get(foe.id)||0)+1)}m.way=null;m.victim=null;fight(area,e,{x:e.x,z:e.z,still:true},[foe]);continue}
   m.on=0;if(e.target){e.target=0;e.wind=0}
   e.walk=0;e.guard=false
   if(foe){if(walk(world,c,m,foe,3)===null)m.way=null;continue}
   if(scuffle(world,c,m,now))continue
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
 const {call}=c,men=call.men.filter(m=>m.aboard).map(m=>({i:m.e.index,hp:max(1,m.e.hp),load:m.load||null})),got=sum(men),rich=Object.keys(got).length>0
 if(!c.d.boat||!men.length)return finish(world,c)
 pushOff(world,c,men,(why,left)=>{
  if(c.call!==call||call.st!=='away')return
  call.got=left;call.down+=men.filter(m=>m.fell).length;call.home=men.filter(m=>m.hp>0).length;call.why=why==='away'?'full':'spilt';finish(world,c)
 })
 if(!rich)return finish(world,c)
 call.st='away';event(world,c,'away',{took:listed(got)});tell(world,c)
}
// A settler with a pan is in the way, and gets out of it sitting down.
function scuffle(world,c,m,now){
 const e=m.e,{call}=c;let q=m.victim
 if(e.wind){
  if(now<e.wind)return true
  e.wind=0;e.swung=now;m.rest=now+2.6+random()*1.4;const at=q&&whereIs(q,now);if(q&&!q.dazed&&hypot(at.x-e.x,at.z-e.z)<2.6){floored(world,c,q);world.emit({type:'combat',shore:true,kind:'block',id:0,enemy:e.id,at:{x:at.x,y:e.y+1.3,z:at.z}})}
  m.victim=null;return true
 }
 if(now<(m.rest||0))return false
 q=call.militia.find(q=>{if(q.dazed||q.in)return false;const at=whereIs(q,now);return hypot(at.x-e.x,at.z-e.z)<2.2});if(!q)return false
 m.victim=q;e.move='cut';e.duration=.85;e.wind=now+.85;e.angle=facing(e,whereIs(q,now));return true
}

// ---- How it came out -------------------------------------------------------
function flag(d){d.flags=min(flagsMost,(d.flags||0)+1)}
function finish(world,c){
 const {w}=world,{h,d,call}=c,now=w.time,r=d.raid,lost=Object.values(call.got).reduce((a,b)=>a+b,0)
 if(call.st==='over')return
 const why=call.why,ev=why==='full'?lost?call.down?'some':'lost':'won':why==='yield'?'won':why;let gold=0
 const all=(n,text)=>{for(const q of d.folk)lift(c,q,n,text,now)},won=['won','bluff','sunk','spilt'].includes(ev)
 if(won){r.won++;flag(d);gold=ev==='bluff'?6:8+4*call.size;give(store(w,c.h),{gold});all(ev==='bluff'?10:15,'We saw off the raiders')}
 if(won&&lost){d.loot??={};for(const k in call.got)d.loot[k]=(d.loot[k]||0)+call.got[k]}
 if(ev==='won')log(world,c,company+' came for the store and went home without it.'+(call.down?' '+(call.down===1?'One of them':call.down+' of them')+' went home lying down.':'')+' They left the flag.','flag')
 if(ev==='bluff')log(world,c,company+' came for the store, counted us, and went home. They left the flag.','flag')
 if(ev==='sunk')log(world,c,company+' got as far as the bar. Their boat is still down there. Somebody swam out for the flag.','flag')
 if(ev==='spilt')log(world,c,company+' got as far as open water with our things, and no further.','flag')
 if(ev==='paid'){all(-4,'We paid them to go away');log(world,c,'We paid Grubb '+call.price+' crowns to go away. He wrote a receipt.','thieves')}
 if(ev==='settle'){r.over=1;all(2,'No more raiders');log(world,c,h.name+' is in the back of Grubb’s book now, with the lighthouses and the nuns.','flag')}
 if(ev==='some'||ev==='lost'){all(ev==='some'?1:-7,ev==='some'?'We gave them a fight':'They emptied the store');d.loot??={};for(const k in call.got)d.loot[k]=(d.loot[k]||0)+call.got[k];log(world,c,company+' went off with '+listed(call.got)+'.'+(call.down?' '+(call.down===1?'One of them':call.down+' of them')+' will be feeling it for a week.':''),'thieves')}
 if(ev==='no'){r.over=1;log(world,c,'Grubb asked for a bed, and was told no. He rowed off standing up.','thieves')}
 if(ev!=='no'&&ev!=='later'&&ev!=='took')r.n++
 call.good=ev!=='lost';call.st='over'
 // He stays, and the borrowed boat is somebody else’s trouble.
 if(ev==='took')leaveBoat(world,c)
 if(!r.over)later(d,now,ev==='paid'?.7:ev==='later'?.3:1)
 event(world,c,ev,{took:lost?listed(call.got):'',down:call.down,men:call.size,gold,won:r.won,flags:d.flags||0});tellState(world,c);tell(world,c)
}
function end(world,c){c.call=null;tell(world,c)}
// Everybody who could have done anything about it has gone home. So does he, and
// he puts back whatever they were carrying.
export function standDown(world,c){
 const {w}=world,{h,d,call}=c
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
 if(a.say==='hear'){call.until=max(call.until,now+50);return}
 if(call.retire){
  if(a.say==='no'){leave(world,c,'no')}
  if(a.say==='take'){
   const m=call.men[0];m.aboard=true;w.province.enemies=w.province.enemies.filter(e=>e!==m.e)
   c.arrive(1,m.e);const s=d.folk.at(-1);Object.assign(s,{n:'Septimus Grubb',k:'brute',t:'old',grubb:1});c.dirty.add(s);d.raid.over=1
   log(world,c,'Septimus Grubb, formerly of '+company+', has moved in. He asked where we keep the ledger.','came');for(const o of d.folk)lift(c,o,8,'Grubb is one of us now',now)
   call.why='took';call.st='go';finish(world,c)
  }
  return
 }
 if(a.say==='fight')return war(world,c,'fight')
 if(a.say==='pay'||a.say==='settle'){
  const n=a.say==='pay'?call.price:call.settle;if(c.d.stock.gold<n)return
  pay(store(w,c.h),{gold:n});say('said',{k:a.say==='pay'?'paid':'settle'});return leave(world,c,a.say==='pay'?'paid':'settle')
 }
 if(a.say==='count'){
  const o={souls:d.folk.length,towers:manned(c).length,players:reachable(world,h,60).length,dog:d.gifts?.includes('dog')?1:0},ok=strength(o)>=needed(call.size)
  say('counted',{ok,men:call.size,souls:o.souls,towers:o.towers});if(ok)leave(world,c,'bluff');else call.until=now+20
 }
}
