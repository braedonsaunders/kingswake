import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from './sailors.js'
import {barOf} from '../server/keepers.js'
import {district} from '../shared/streets.js'
import {ports} from '../shared/harbors.js'
import {starts,buildStart} from '../server/starts.js'
import {drive,sailing,specs,supply,volley,watchRate} from '../shared/navy.js'
import {loseHands,mess,shareLoot,strikingPower} from '../server/shipHands.js'
import {pullUp,tickNavy} from '../server/navy.js'

function setup(){
 const world=new World(),p=world.add('a','Ann'),s=p.ship
 p.travel=null
 return {world,p,s}
}
test('a legacy flagship gets a full, content complement once, even through docking and reloading',()=>{
 const {world}=setup(),saved=structuredClone(world.save()),old=saved.people.a.ship
 old.crew=2;delete old.morale;delete old.watchHull
 const lake=new World(saved),p=lake.add('a','Ann'),s=p.ship
 assert.equal(s.crew,specs(s).hands);assert.equal(s.morale,75)
 loseHands(lake,s,2)
 pullUp(lake,s,lake.atlas.ports[0])
 const again=new World(structuredClone(lake.save())).add('a','Ann').ship
 assert.equal(again.crew,specs(s).hands-2);assert.equal(again.morale,67)
})
test('inn hands join at the counter only and cannot overfill or charge a wage',()=>{
 const {world,p,s}=setup(),port=ports.find(o=>o.id==='west'),bar=barOf(district(world.atlas,port)),hire=()=>world.action(p,{type:'inn',op:'hands'})
 s.crew=2;p.gold=0;p.travel={x:bar.x+30,z:bar.z,y:bar.y}
 hire();assert.equal(s.crew,2)
 p.travel.x=bar.x;hire();assert.equal(s.crew,6)
 hire();hire();assert.equal(s.crew,specs(s).hands);assert.equal(p.gold,0)
})
test('only the owner beside the fire can sign a settler, freeing their bed and updating the roster once',()=>{
 const world=buildStart(starts.get('raid'),[{key:'a',name:'Ann'},{key:'b',name:'Bob'}])
 const p=world.add('a','Ann'),b=world.add('b','Bob'),v=world.w.province,h=v.holds[0],d=v.hearths[h.id]
 const count=d.folk.length,q=d.folk.find(q=>!q.wed&&!q.kid),sign=who=>world.action(who,{type:'hold',hold:h.id,op:'sail',id:q.id})
 const full=specs(p.ship).hands
 b.travel={x:h.x,z:h.z};b.ship.crew=1;sign(b)
 p.travel={x:h.x+40,z:h.z};p.ship.crew=full-1;sign(p)
 p.travel.x=h.x;p.ship.crew=full;sign(p);assert.equal(d.folk.length,count)
 p.ship.crew=full-1;sign(p);sign(p)
 assert.equal(p.ship.crew,full);assert.deepEqual(p.ship.signed,[q.n]);assert.equal(d.folk.length,count-1)
 world.tick()
})
test('fewer hands answer the guns, lower sail and repair more slowly without losing the last gun',()=>{
 const {world,s}=setup()
 s.hull='brig';supply(s);s.crew=specs(s).hands;s.anchor=true;s.canvas=1;s.active=true
 const h=specs(s),short={...s,crew:1}
 assert.ok(volley(short,'left').guns.length>0)
 assert.ok(volley(short,'left').guns.length<volley(s,'left').guns.length)
 for(const ship of [s,short])drive(ship,h,sailing(ship,0,h),0,.1)
 assert.ok(short.canvas>s.canvas)
 s.crew=1;s.repair=4;s.hp-=30;tickNavy(world)
 const work=4-s.repair
 s.crew=h.hands;s.repair=4;tickNavy(world)
 assert.ok(work>0&&4-s.repair>1.75*work)
})
test('morale, loot shares and the three legendary crew parts work only while the owner is here',()=>{
 const {world,p,s}=setup()
 s.relics={armour:'bellows',weapons:'raid',lantern:'night'}
 assert.equal(strikingPower(s),1.2)
 for(let i=0;i<5;i++)loseHands(world,s,1,true)
 assert.equal(s.crew,specs(s).hands-4);assert.equal(s.morale,67)
 assert.equal(shareLoot(world,s,35),3);assert.equal(s.morale,74)
 p.goods.food=p.goods.wood=0;s.goods.food=s.goods.wood=0
 mess(world,p,s,181)
 const low=s.morale;assert.ok(low<74)
 p.goods.food=p.goods.wood=1;mess(world,p,s,181);assert.ok(s.morale>low)
 const rate=watchRate(s);s.morale=30;assert.ok(watchRate(s)<rate)
 world.active.delete(p.id)
 const before=structuredClone(s)
 assert.equal(loseHands(world,s,2,true),0);mess(world,undefined,s,600);shareLoot(world,s,40)
 assert.deepEqual(s,before)
})
test('a lone skipper can always move and mend without gaining extra guns',()=>{
 const {s}=setup()
 s.hull='crown';supply(s)
 for(const crew of [0,1]){
  Object.assign(s,{crew,morale:0})
  assert.equal(watchRate(s),.55)
  assert.equal(sailing(s,0).crew,.8)
  assert.ok(volley(s,'left').guns.length<specs(s).broadside*.4)
  const escort={...s,escort:9}
  assert.equal(watchRate(escort),1);assert.ok(sailing(escort,0).crew<.8)
 }
})
test('a rebuild retains signed hands, and only a live owner can sign another',()=>{
 const {s,p,world}=setup()
 s.fit.hold='hammocks';s.crew=10;s.signed=Array.from({length:10},(_,i)=>'Hand '+i)
 s.fit.hold='locker';supply(s);assert.equal(s.signed.length,8);assert.equal(s.ashore.length,2)
 s.hull='brig';supply(s);assert.equal(s.crew,10);assert.equal(s.signed.length,10);assert.ok(!s.ashore)
 world.active.delete(p.id)
 const bar=barOf(district(world.atlas,ports.find(o=>o.id==='west')))
 p.travel={x:bar.x,z:bar.z,y:bar.y};world.action(p,{type:'inn',op:'hands'})
 assert.equal(s.crew,10)
})
test('a spare hull uses its owner for friendly warnings and offline protection',async()=>{
 const {peopleNear,harm}=await import('../server/citizens.js')
 const {build}=await import('../server/flotilla.js')
 const {world,p}=setup(),guest=world.add('b','Bea')
 const s=build(p,{hull:'brig',name:'Far Post'},world.atlas.ports[0])
 p.ships.push(s)
 const t=peopleNear(world,s,60).find(t=>t.ship===s&&t.friend)
 assert.equal(t.shipOwner,p.id)
 guest.travel={x:t.x,y:t.y,z:t.z+2,yaw:0}
 const strike=()=>harm(world,guest,t,1,null,[],()=>true)
 assert.equal(strike(),undefined)
 assert.equal(strike().hp,56)
 world.active.delete(p.id)
 assert.equal(strike(),undefined)
 assert.equal(world.w.province.casualties[t.key].hp,56)
})

test('a keeper at every port signs the same four hands for shares, with no money changing hands',()=>{
 const {world,p,s}=setup()
 world.w.time=660
 for(const port of ports){
  const d=district(world.atlas,port),bar=barOf(d)
  assert.ok(bar,port.id)
  p.travel={x:bar.x,z:bar.z+1.9,y:bar.y,yaw:0,pitch:0,steps:0};p.district=port.id
  s.crew=2;p.gold=0
  world.action(p,{type:'inn',op:'hands'})
  assert.equal(s.crew,6,port.id);assert.equal(p.gold,0)
 }
})
test('the two skippers at Still Water can each see the keeper and sign their own hands',()=>{
 const pair=['Ann','Bea'].map(name=>({name,key:name.toLowerCase()}))
 const world=buildStart(starts.get('sign-on'),pair)
 const players=pair.map(({key,name})=>world.add(key,name))
 const d=district(world.atlas,ports.find(o=>o.id==='west')),bar=barOf(d)
 for(const p of players){
  const q=p.travel
  assert.ok(!d.blocked(q.x,q.z))
  assert.ok(Math.abs(q.yaw-Math.atan2(bar.x-q.x,q.z-bar.z))<.01)
  assert.ok(Math.hypot(q.x-bar.x,q.z-bar.z)<2.6)
  assert.equal(p.ship.crew,4)
  world.action(p,{type:'inn',op:'hands'})
  assert.equal(p.ship.crew,8)
  assert.match(p.jobs.outing.text,/speak to a hand/)
 }
})
test('the first quiet word on deck changes with morale, without masking a fire',async()=>{
 const {reply}=await import('../shared/peopleTalk.js'),{watchWords}=await import('../shared/crewCalls.js')
 const {s}=setup()
 const hear=()=>reply({index:0,deck:s.id,role:'crew'},{ship:s,times:0,time:600,luck:0},new Set())
 for(const [n,line] of [[30,'low'],[75,'fair'],[90,'high']]){
  s.morale=n;assert.equal(hear().text,watchWords[line])
 }
 s.fire=1;assert.equal(hear().heap,'fire')
})
test('the People page asks before sending a named settler to the ship',async()=>{
 const {makeTownBook}=await import('../src/townBook.js')
 const world=buildStart(starts.get('raid'),[{key:'a',name:'Ann'}]),p=world.add('a','Ann')
 const {w}=world,v=w.province,h=v.holds[0],d=v.hearths[h.id],q=d.folk.find(q=>!q.wed&&!q.kid)
 p.ship.crew=2;p.travel={x:h.x,z:h.z}
 const book=makeTownBook({g:{p,w},slots:()=>[],jobName:()=>({name:'Helping hand'}),send:(type,msg)=>world.action(p,{type,...msg}),trade:{click(){}}})
 const page=()=>book.pages.folk(h,d,{done:[]})
 assert.match(page(),/Stand by the fire/)
 book.click('open/'+q.id,h,d);assert.match(page(),/Sign on at the fire/)
 book.click('sail/'+q.id,h,d);assert.match(page(),/leaves town for good/)
 book.click('no',h,d);assert.ok(!p.ship.signed)
 book.click('sail/'+q.id,h,d);book.click('sign/'+q.id,h,d)
 assert.deepEqual(p.ship.signed,[q.n])
})
