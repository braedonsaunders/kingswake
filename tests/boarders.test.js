import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from './sailors.js'
import {hulls,vessel,range} from '../shared/navy.js'
import {cabinOf,below,inRoom} from '../shared/cabins.js'
import {makeBoarders} from '../src/boarders.js'
import {hullPlan,lowerDeck,deckId} from '../shared/hullDeck.js'
import {alongside} from '../server/boarders.js'
import {cover,tickCombat} from '../server/combat.js'
import {defeat} from '../server/navy.js'
import {toShip} from '../shared/galleyDeck.js'
const {hypot,abs}=Math
const step=(w,n)=>{for(let i=0;i<n;i++)w.tick()}
const alive=(w,e)=>w.w.province.enemies.filter(o=>o.group==='ship:'+e.id&&o.hp>0)
// A struck ship of one hull alongside, with the lines made fast, in deep water.
function hooked(hull='brig',mate=false){
 const heard=[],w=new World(undefined,m=>heard.push(m)),p=w.add('a','Ann'),q=mate&&w.add('b','Bob')
 w.w.time=600;const s=p.ship;p.travel=null;p.atYard=false;p.shipless=false
 Object.assign(s,{active:true,anchor:true,x:-17000,z:1500,yaw:.7,speed:0,sail:0,grace:1e9,ambush:1e9})
 if(q)Object.assign(q,{ship:s,own:q.ship,mate:p.id,travel:null,atYard:false,first:null})
 w.helms.set(p.id,{helm:0,until:0,calm:0});if(q)w.helms.set(q.id,{helm:0,until:0,calm:0})
 const f=w.w.fleet,e=vessel(-++f.seq,{x:s.x+40,z:s.z+8,yaw:2},hull);Object.assign(e,{name:'The Test',rig:0,x:s.x+40,z:s.z+8,company:1});f.enemies.push(e)
 const act=(o,op,m={})=>w.action(o,{type:'boarders',op,...m})
 w.action(p,{type:'navy',op:'board'});assert.equal(s.board?.enemy,e.id)
 return {w,p,q,s,e,heard,act,land:w.w.province}
}
const ready=t=>{for(let i=0;i<200&&!alongside(t.s,t.e);i++)t.w.tick();assert.ok(alongside(t.s,t.e))}
const kill=t=>{for(const o of alive(t.w,t.e))o.hp=0;step(t.w,2)}
const go=(t,p,o)=>Object.assign(p.travel.deck,{x:o.x,z:o.z,y:o.y})
test('a dropped boarder comes back over the same rail only while the ships are held together',()=>{
 const t=hooked('brig',true),{w,q,s,e,act}=t
 ready(t);act(q,'storm')
 const spot={...q.travel.deck}
 w.remove(q,true);step(w,3)
 w.add('b',q.name)
 assert.equal(q.ship,s);assert.deepEqual(q.travel.deck,spot)
 assert.equal(q.travel.deck.id,deckId(e))
 w.remove(q,true);s.board=null
 w.add('b',q.name)
 assert.equal(q.ship,s);assert.ok(!q.travel)
})
test('on every hull a boarder can reach the wheel, the chest and the colours',()=>{
 for(const hull of [...Object.keys(hulls),'twodeck']){
  const plan=hullPlan(hull),seen=new Set(),open=[{x:plan.start.x,z:plan.start.z,y:plan.start.y}],all=[]
  const key=q=>Math.round((q.x-plan.start.x)/.25)+','+Math.round((q.z-plan.start.z)/.25)+','+Math.round(q.y/.6)
  while(open.length){
   const q=open.pop(),k=key(q);if(seen.has(k))continue;seen.add(k);all.push(q)
   assert.ok(plan.free(q.x,q.z,q.y),hull+' stands in something at '+q.x.toFixed(2)+','+q.z.toFixed(2))
   for(const [a,b] of [[.25,0],[-.25,0],[0,.25],[0,-.25]]){const n={...q};plan.pacing(n,a,b);if(hypot(n.x-q.x-a,n.z-q.z-b)<.02)open.push(n)}
  }
  const near=(o,r)=>all.some(q=>hypot(q.x-o.x,q.z-o.z)<r&&abs(q.y-o.y)<.8)
  assert.ok(near(plan.chest,1.2),hull+' chest');assert.ok(near(plan.colours,1.2),hull+' colours')
  for(const side of [1,-1]){const at=plan.way(side);assert.ok(near(at,.5),hull+' rail '+side)}
  const cut=plan.spots.filter(o=>!near(o,.6));assert.ok(cut.length<plan.spots.length*.03,hull+' has '+cut.length+' boards nobody can reach')
 }
})

test('nobody jumps before the lines are tight, and then the crew is waiting',()=>{
 for(const hull of [...Object.keys(hulls),'twodeck']){
  const t=hooked(hull),{w,p,s,e,act}=t
  act(p,'storm');assert.equal(p.travel,null,hull)
  ready(t);act(p,'storm');assert.equal(p.travel.deck.id,deckId(e));assert.equal(p.tool,'sword')
  const plan=hullPlan(hull),men=alive(w,e);assert.ok(men.length>=2&&men.length<=6,hull+' '+men.length)
  assert.equal(men.some(o=>o.kind==='captain'),hulls[hull].L>=19,hull)
  for(const o of men){assert.ok(plan.free(o.deck.x,o.deck.z,o.deck.y),hull+' '+o.kind);assert.ok(hypot(o.deck.x-p.travel.deck.x,o.deck.z-p.travel.deck.z)>2,hull+' starts on top of you')}
  // They come and find you, stairs and all.
  p.god=true;const from=men.map(o=>hypot(o.deck.x-p.travel.deck.x,o.deck.z-p.travel.deck.z));let close=0
  for(let i=0;i<160;i++){w.tick();close=Math.max(close,alive(w,e).filter(o=>hypot(o.deck.x-p.travel.deck.x,o.deck.z-p.travel.deck.z)<3.6).length)}
  assert.ok(close>=Math.min(2,men.length),hull+' only '+close+' ever came, of '+from.length)
  for(const o of alive(w,e))assert.ok(plan.free(o.deck.x,o.deck.z,o.deck.y),hull+' stands in something')
 }
})
test('with the deck clear there is a chest to open and colours to haul down',()=>{
 const t=hooked('brig'),{w,p,s,e,act,heard}=t;ready(t);act(p,'storm');p.god=true;step(w,3)
 const plan=hullPlan('brig');go(t,p,plan.colours);act(p,'colours');assert.ok(p.travel,'not while they are at it')
 kill(t);assert.ok(s.board.clear);assert.ok(heard.some(m=>m.type==='boarders'&&m.op==='clear'))
 const had=p.gold;go(t,p,plan.chest);act(p,'chest');act(p,'chest');assert.equal(p.gold,had+4+hulls.brig.guns*3)
 go(t,p,plan.start);act(p,'colours');assert.ok(p.travel,'from the other end of the ship')
 go(t,p,plan.colours);act(p,'colours')
 assert.equal(p.travel,null);assert.equal(s.board,null);assert.equal(s.prizes,1);assert.ok(s.active);step(w,30);assert.equal(alive(w,e).length,0);assert.ok(!w.w.fleet.enemies.includes(e))
})
test('who is beaten is thrown back, and the ones they beat stay beaten',()=>{
 const t=hooked('brig'),{w,p,s,e,act}=t;ready(t);act(p,'storm');step(w,2)
 const men=alive(w,e),n=men.length;men.find(o=>o.kind!=='captain').hp=0;step(w,2);p.hp=0;p.travel.safe=p.safe=0
 w.marches.rescue(w.marches.active.get(p.id));step(w,2)
 assert.equal(p.travel,null);assert.ok(p.hp>0);assert.ok(s.active);assert.equal(s.board,null);assert.ok(s.hooks>w.w.time);assert.equal(alive(w,e).length,0);assert.equal(w.w.fleet.enemies.includes(e),true)
 step(w,100);w.action(p,{type:'navy',op:'board'});ready(t);act(p,'storm');assert.equal(alive(w,e).length,n-1)
})
test('two go over together, and the one who falls is picked up',()=>{
 const t=hooked('crown',true),{w,p,q,s,e,act}=t;ready(t);act(p,'storm');step(w,3);act(q,'storm')
 assert.equal(q.travel?.deck.id,p.travel.deck.id);assert.ok(hypot(q.travel.deck.x-p.travel.deck.x,q.travel.deck.z-p.travel.deck.z)>.7)
 q.god=p.god=true;step(w,20);assert.ok(s.board.foot);assert.ok(range(s,e)<14)
 go(t,q,hullPlan('crown').way(Math.sign(toShip(e,s.x,s.z).x)));act(q,'back');assert.equal(q.travel,null);step(w,2);assert.ok(s.board.foot)
 kill(t);go(t,p,hullPlan('crown').colours);act(p,'colours');assert.equal(p.travel,null);assert.equal(s.prizes,1)
})
test('a shipmate thrown back can climb over again to the one who is down',()=>{
 const t=hooked('crown',true),{w,p,q,s,act,heard}=t;ready(t);act(p,'storm');step(w,3);act(q,'storm');step(w,2)
 kill(t);q.hp=0;w.marches.fallen(w.marches.active.get(q.id));assert.ok(q.down);step(w,20);const wait=q.down.until-w.w.time;assert.ok(wait>20)
 go(t,p,hullPlan('crown').way(Math.sign(toShip(t.e,s.x,s.z).x)));act(p,'back');assert.equal(p.travel,null)
 step(w,40);assert.ok(q.down,'still waiting');assert.ok(q.down.until-w.w.time>wait-5,'as long as before');assert.ok(s.board,'the lines hold')
 act(p,'storm');assert.ok(p.travel?.deck);Object.assign(p.travel.deck,{x:q.travel.deck.x+.8,z:q.travel.deck.z,y:q.travel.deck.y});p.god=true
 for(let i=0;i<60&&q.down;i++){if(i%5===0)w.action(p,{type:'fallen',op:'lift',id:q.id});step(w,1)}
 assert.ok(!q.down);assert.ok(q.hp>=40);assert.ok(!heard.some(m=>/ferryman/.test(m.text||'')))
})
test('the last swing of a sword is not the first shot of a gun',()=>{
 const t=hooked('brig'),{w,p,s,e,act}=t;ready(t);act(p,'storm');step(w,2);p.hp=0;p.travel.safe=p.safe=0;w.marches.rescue(w.marches.active.get(p.id));step(w,1)
 assert.equal(p.travel,null);assert.equal(s.board,null)
 const had=e.hp;for(let i=0;i<20;i++){w.action(p,{type:'navy',op:'fire',bank:'deck',target:e.id,rev:s.rev});step(w,1)}
 assert.equal(e.hp,had);assert.ok(s.ready.deck>w.w.time)
})
test('a lake that stops in the middle of it starts again at the helm',()=>{
 const t=hooked('heron'),{w,p,act}=t;ready(t);act(p,'storm');step(w,4)
 const w2=new World(JSON.parse(JSON.stringify(w.save())));const r=w2.add('a','Ann');step(w2,3)
 assert.ok(r.travel?.deck&&w2.w.province.enemies.some(o=>o.deck),'the fight goes on where it was')
 w2.w.fleet.enemies.length=0;step(w2,3);assert.equal(r.travel,null);assert.ok(r.ship.active);assert.equal(w2.w.province.enemies.filter(o=>o.deck).length,0)
 const u=hooked('heron');ready(u);u.act(u.p,'storm');step(u.w,3);u.w.remove(u.p);assert.ok(!u.p.travel?.deck)
})
test('over the side there is water, or your own deck',()=>{
 const t=hooked('brig'),{w,p,s,e,act}=t;ready(t);act(p,'storm');p.god=true;const side=Math.sign(toShip(e,s.x,s.z).x),far=hullPlan('brig').way(-side)
 go(t,p,far);p.travel.deck.yaw=side>0?-Math.PI/2:Math.PI/2;w.action(p,{type:'expedition',op:'move',pitch:0,air:.32,deck:{...p.travel.deck,x:far.x-side*.11,velocity:[-4*side,0]}})
 assert.ok(p.travel.fall);step(w,12);assert.ok(p.travel.swim);assert.ok(!p.travel.deck);step(w,3);assert.ok(!s.board.foot);assert.ok(s.board)
 const men=alive(w,e).length;act(p,'storm');assert.ok(p.travel.deck,'up the hooks again');assert.equal(alive(w,e).length,men)
})
test('Rail bows hold for a friend and a late contact cannot take the arrow',()=>{
 const t=hooked('brig',true),{w,p,q,e,act}=t
 ready(t);act(p,'storm');act(q,'storm');step(w,2)
 const game=w.marches,enemy=alive(w,e)[0],hp=enemy.hp
 const target={x:enemy.x,y:enemy.y+1.12,z:enemy.z},from={...target,x:target.x-2.4}
 const crossing={...q.travel,x:target.x-1.2,z:target.z,y:enemy.y}
 const fire=friends=>cover(game,p,from,target,11,{group:enemy.group,friends})
 assert.equal(fire([crossing]),false)
 assert.ok(!game.combat.shots.some(o=>o.source.coverGroup))
 assert.equal(fire([]),true)
 // The same short-lived body used for a sailor in the civilian sweep.
 const contact={...crossing,id:-200000001,contact:true,hp:1}
 game.w.enemies.unshift(contact)
 tickCombat(game);tickCombat(game)
 assert.equal(contact.hp,1)
 assert.equal(enemy.hp,hp-11)
})
test('your own crew keep shooting from the rail while you are over there',()=>{
 const t=hooked('crown'),{w,p,s,e,act,heard}=t;ready(t);act(p,'storm');p.god=true;s.crew=12
 const sum=()=>alive(w,e).reduce((n,o)=>n+o.hp,0),had=sum();step(w,300)
 assert.ok(heard.filter(m=>m.kind==='arrow').length>=3);assert.ok(sum()<had-10,had+' to '+sum());assert.ok(sum()>had*.4,'but they do not do it for you')
})
test('a loaded musket stays equipped over the rail and hits a boarder on a moving ship',()=>{
 const t=hooked('brig'),{w,p,e,act,heard}=t
 ready(t);p.gear.musket=true;p.loaded={musket:1};p.tool='musket'
 act(p,'storm');step(w,2)
 assert.equal(p.tool,'musket')
 const q=p.travel,plan=hullPlan(e.hull)
 const o=alive(w,e).find(o=>plan.unwalled(q.deck,o.deck)&&abs(q.y-o.y)<1)
 assert.ok(o)
 q.yaw=Math.atan2(o.x-q.x,q.z-o.z);q.pitch=-.05
 const before=o.hp
 // Her hands stand about on deck like anybody else: whoever is in the way is hit.
 const hit=()=>o.hp<before||heard.some(m=>m.kind==='pierce'&&m.id===p.id&&m.enemy&&m.n>0)
 // Keep the shot close to the sights so random spread cannot miss the boarder.
 w.action(p,{type:'combat',move:'attack',seed:92});step(w,1)
 assert.ok(heard.some(m=>m.kind==='report'&&m.id===p.id))
 assert.ok(hit())
})

test('after any boarding, one plain line reports hands lost and what became of the ship',()=>{
 // 1. Repulsed boarding: explains hands lost, remaining foes, and that she is still afloat
 const r=hooked('mackinaw');ready(r);r.act(r.p,'storm');step(r.w,2)
 const foes=alive(r.w,r.e);foes[0].hp=0;step(r.w,2)
 r.heard.length=0;r.p.hp=0;r.p.travel.safe=r.p.safe=0
 r.w.marches.rescue(r.w.marches.active.get(r.p.id));step(r.w,2)
 const repulse=r.heard.filter(m=>m.type==='chat'||m.text).map(m=>m.text||'').find(t=>/thrown back|rail/i.test(t))
 assert.ok(repulse,'expected repulse summary line')
 assert.match(repulse,/2 hands lost/i)
 assert.match(repulse,/still afloat/i)
 assert.equal(r.e.crew,r.e.men+(r.e.headless?0:1),'ship HUD hand count matches remaining deck hands')
 // 2. The duplicate Swift offers cargo.
 const t=hooked('swift');ready(t);t.act(t.p,'storm');t.p.god=true;step(t.w,2)
 kill(t);t.heard.length=0
 go(t,t.p,hullPlan('swift').colours);t.act(t.p,'colours')
 const duplicate=t.heard.filter(m=>m.text).map(m=>m.text).find(x=>/Prize taken/i.test(x))
 assert.ok(duplicate,'expected capture summary line')
 assert.match(duplicate,/no hands lost/i)
 assert.match(duplicate,/Decide her fate/i)
 assert.equal(t.s.prizeChoice.canKeep,false)
 t.w.action(t.p,{type:'navy',op:'prize',choice:'cargo',serial:t.s.prizeChoice.serial})
 assert.ok(t.heard.some(m=>/Cargo taken/.test(m.text)))
 // 3. The captain can add the brig to the fleet.
 const k=hooked('brig');ready(k);k.act(k.p,'storm');k.p.god=true;step(k.w,2)
 kill(k);k.heard.length=0
 go(k,k.p,hullPlan('brig').colours);k.act(k.p,'colours')
 const kept=k.heard.filter(m=>m.text).map(m=>m.text).find(x=>/Prize taken/i.test(x))
 assert.ok(kept,'expected kept-hull capture summary line')
 assert.match(kept,/no hands lost/i)
 assert.match(kept,/Decide her fate/i)
 k.w.action(k.p,{type:'navy',op:'prize',choice:'fleet',serial:k.s.prizeChoice.serial})
 assert.ok(k.heard.some(m=>/added to your ships/i.test(m.text)))
})

// Replay the steps that the client sends, in the prize's own coordinates.
function boarder(t,p,at){
 const {w,e}=t
 go(t,p,at)
 const deck={...p.travel.deck,yaw:at.yaw},walker={deck}
 const client=makeBoarders({walker,w:w.w,p,clock:20},{send:(type,a)=>w.action(p,{type,...a})})
 const walk=(x,z)=>{
  const n=Math.ceil(hypot(x,z)/.129)
  for(let i=0;i<n;i++){
   client.pace(walker,x/n,z/n)
   w.w.time+=.04
   w.action(p,{type:'expedition',op:'move',pitch:0,deck:{...deck}})
   const d=p.travel.deck
   assert.ok(hypot(deck.x-d.x,deck.z-d.z,deck.y-d.y)<.001,e.hull+' client and server stand together')
  }
 }
 return {deck,walk,offer:()=>client.offer(walker)}
}

test('Two boarders can explore the cleared prize and share one captain’s chest',()=>{
 for(const [hull,raidFit] of [['gunscow','pack'],['barge','mortar'],['crown','boarders'],['dreadnought','dread']]){
  const t=hooked(hull,true),{w,p,q,s,e,act,heard}=t
  Object.assign(e,{raidFit,crew:5})
  ready(t);act(p,'storm');act(q,'storm')
  const a=lowerDeck(hull),c=cabinOf(hull)
  const door={x:c.x,y:c.sill,z:c.z-.85,yaw:Math.PI}
  const cabin=boarder(t,p,door)
  const hold=boarder(t,q,a?{x:a.x,y:a.lip,z:a.top-.62*a.dir,yaw:a.dir>0?Math.PI:0}:door)
  e.struck=true
  assert.match(cabin.offer().text,/Cabin barred/)
  if(a)assert.match(hold.offer().text,/Hatch barred/)
  cabin.walk(0,1)
  assert.ok(cabin.deck.z<c.z)
  if(a){
   hold.walk(0,a.dir)
   assert.ok((hold.deck.z-a.top)*a.dir<0)
   // A delayed report from beyond the coaming cannot pull a sailor
   // through the hatch before it opens.
   w.action(q,{type:'expedition',op:'move',pitch:0,deck:{...hold.deck,z:a.top+.19*a.dir,y:a.y}})
   assert.ok((q.travel.deck.z-a.top)*a.dir<0)
  }
  kill(t)
  assert.ok(s.board.clear&&e.cabinOpen)
  if(a){
   hold.walk(0,(a.run+.95)*a.dir)
   assert.ok(below(e,hold.deck),hull)
   hold.walk(0,-(a.run+1.12)*a.dir)
   assert.ok(abs(hold.deck.y-a.lip)<.08)
   hold.walk(0,(a.run+1.12)*a.dir)
  }else hold.walk(0,c.run+1.25)
  assert.ok(inRoom(e,hold.deck),hull)
  cabin.walk(0,c.run+1.08)
  assert.ok(inRoom(e,cabin.deck),hull)
  // Pass outboard of the post supporting Gyrfalcon’s canopy.
  cabin.walk(c.box.x-.28-cabin.deck.x,0)
  cabin.walk(0,c.box.z-.77-cabin.deck.z)
  assert.match(cabin.offer().text,/captain’s chest/,hull)
  cabin.offer().go()
  assert.ok(e.chest,hull)
  act(p,'chest')
  assert.equal(heard.filter(m=>m.type==='boarders'&&m.op==='chest'&&m.only===p.id).length,1)
  assert.match(hold.offer().text,/Back aboard/)
  hold.offer().go()
  assert.equal(q.travel,null)
  step(w,2);assert.ok(s.board.foot)
  act(q,'storm');go(t,q,hullPlan(hull).colours);act(q,'colours')
  assert.equal(p.travel,null);assert.equal(q.travel,null);assert.equal(s.prizes,1)
  w.action(p,{type:'navy',op:'prize',choice:'fleet',serial:s.prizeChoice.serial})
  if(hulls[hull].enemy)assert.ok(!s.hawser)
  else assert.ok(p.ships.some(o=>o.uid===s.hawser&&o.waiting&&o.hull===hull))
 }
})

test('A saved boarder rides a moving prize below the waterline and gets home when she sinks',()=>{
 const t=hooked('barge'),{w,p,e,act}=t
 ready(t);act(p,'storm');kill(t)
 const a=lowerDeck(e.hull)
 const hand=boarder(t,p,{x:a.x,y:a.lip,z:a.top-.62,yaw:Math.PI})
 hand.walk(0,a.run+1.43)
 const saved=new World(JSON.parse(JSON.stringify(w.save()))),r=saved.add('a','Ann')
 const foe=saved.w.fleet.enemies.find(o=>o.id===e.id)
 step(saved,2)
 assert.ok(r.ship.board.clear&&foe.cabinOpen&&below(foe,r.travel.deck))
 r.ship.x+=2.4;r.ship.yaw+=.22
 const start=r.travel.x
 step(saved,30)
 const local=toShip(foe,r.travel.x,r.travel.z)
 assert.ok(abs(start-r.travel.x)>.1)
 assert.ok(hypot(hand.deck.x-local.x,hand.deck.z-local.z)<.01)
 assert.equal(r.travel.y,a.y);assert.ok(!r.travel.swim)
 defeat(saved,foe,null)
 step(saved,2)
 assert.equal(r.travel,null);assert.ok(r.ship.active);assert.equal(r.ship.board,null)
})

function captured(skipper='Nettle',hull='brig'){
 const t=hooked(hull,true),{w,s,e,p,q,act}=t
 e.skipper=skipper;p.god=q.god=true
 ready(t);act(q,'storm');step(w,2);kill(t)
 go(t,q,hullPlan(hull).colours);act(q,'colours')
 assert.ok(!p.travel&&!q.travel&&!s.board)
 const offer=s.prizeChoice
 assert.equal(offer.captain,skipper)
 const choose=(choice,who=p,serial=offer.serial)=>w.action(who,{type:'navy',op:'prize',choice,serial})
 return {...t,offer,choose}
}
test('a shipmate wins the deck, the owner invites the captain and both cross to the new flagship',()=>{
 const {w,p,q,s,offer,choose}=captured()
 const old=s.uid,original=q.own
 s.goods.wood=3
 choose('flag',q);choose('cargo',p,offer.serial-1)
 assert.equal(s.prizeChoice,offer)
 choose('ask');assert.ok(offer.post);choose('ask')
 choose('flag');assert.equal(s.hull,'brig');assert.equal(s.prizeChoice,undefined)
 assert.equal(q.ship,p.ship);assert.equal(q.own,original)
 assert.equal(s.officers[offer.post].name,'Nettle')
 const back=p.ships.find(o=>o.uid===old)
 assert.equal(back.goods.wood,3);assert.ok(back.waiting&&!back.active)
 step(w,3);assert.equal(q.ship,p.ship);assert.ok(s.active)
 assert.equal(w.helms.get(q.id).deck.hull,'brig')
})
test('a proud captain can refuse and the fleet gets a different captain',()=>{
 const {p,s,offer,choose}=captured('Half Hitch')
 choose('ask');assert.equal(offer.answer,'pride');choose('ask')
 assert.equal(offer.answer,'pride');assert.ok(!offer.post)
 choose('fleet');choose('fleet')
 assert.equal(s.hull,'swift');assert.equal(p.ships.length,1);assert.equal(p.ships[0].hull,'brig')
 assert.notEqual(p.ships[0].officers.captain.name,'Half Hitch')
})
test('cargo is paid once, even for a hull already in the book',()=>{
 for(const hull of ['swift','brig']){
  const {p,s,choose,offer}=captured('Flax',hull)
  const food=()=>p.goods.food+s.goods.food+(p.held.food||0),before=food()
  assert.equal(offer.canKeep,hull==='brig')
  choose('cargo');choose('cargo');choose('fleet')
  assert.equal(food()-before,4);assert.equal(p.ships.length,0);assert.ok(!s.prizeChoice)
 }
})
test('marines bring back the same decision and an unanswered prize sails for the fleet',()=>{
 const t=hooked('brig'),{w,p,s,e}=t
 e.crew=1;p.god=true
 ready(t);w.action(p,{type:'navy',op:'marines'})
 for(let i=0;i<120&&s.board;i++){
  w.action(p,{type:'navy',op:'fight',choice:s.board.stance});step(w,1)
 }
 assert.equal(s.prizeChoice?.hull,'brig')
 s.anchor=false;step(w,2)
 assert.equal(p.ships.length,1);assert.equal(s.prizeChoice,undefined)
})
test('saved articles remember the answer, with no second chest or officer on reconnect',()=>{
 const {w,p,choose,offer}=captured()
 choose('ask')
 const lake=new World(JSON.parse(JSON.stringify(w.save()))),owner=lake.add('a',p.name),s=owner.ship
 assert.equal(s.prizeChoice.answer,offer.answer)
 const claim=choice=>lake.action(owner,{type:'navy',op:'prize',serial:offer.serial,choice})
 const gold=owner.gold
 claim('ask');claim('fleet');claim('fleet')
 assert.equal(owner.gold,gold)
 assert.equal(owner.ships.length,1)
 assert.equal(Object.values(s.officers).filter(o=>o?.name==='Nettle').length,1)
})
