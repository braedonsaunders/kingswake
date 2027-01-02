import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from './sailors.js'
import {keepsake} from '../shared/cabins.js'
import {shipDeckPeople} from '../shared/deckPeople.js'
import {crewDeck} from '../shared/crewDeck.js'
import {hullPlan} from '../shared/hullDeck.js'
import {hulls,range,drive,vessel,specs,sailing,windAt,design,ratedHull} from '../shared/navy.js'

test('Both benches keep rowing through the watch’s card game and chatter',()=>{
 for(const hull of ['canoe','skiff']){
  const s={...vessel(1,{x:0,z:0},hull),active:true,anchor:false,sail:3,speed:7}
  for(let time=670;time<754;time++){
   const seats=shipDeckPeople({time},s)
   assert.equal(seats.length,2)
   for(const {at} of seats){
    assert.equal(at.clip,'row')
    assert.equal(at.lyaw,Math.PI)
   }
  }
 }
})
test('the Lake Brig carries freight between a cog and a galleon without trading away a broadside',()=>{
 const brig=vessel(1,{x:0,z:0},'brig')
 brig.powder=true
 const h=specs(brig)
 assert.equal(h.tier,5)
 assert.equal(h.role,'cargo')
 assert.ok(h.cargo>hulls.trader.cargo&&h.cargo<hulls.longbarge.cargo)
 assert.equal(h.broadside,5)
 assert.equal(h.mph,54)
 brig.fit.hold='racks'
 assert.equal(specs(brig).cargo,h.cargo+3)
})
test('Bow to stern on the boards of every hull',()=>{
 for(const [key,h] of Object.entries(hulls)){
  const plan=hullPlan(key),d=crewDeck(key)
  const points=[...plan.spots].sort((a,b)=>a.z-b.z)
  const q={...points[0]},end=points.filter(o=>o.z>points.at(-1).z-.3).sort((a,b)=>Math.abs(a.x)-Math.abs(b.x))[0]
  assert.ok(q.z<-.25*h.L&&end.z>.29*h.L,key+' ends')
  const path=d.way(q,end)
  assert.ok(path,key)
  for(const to of path)plan.pacing(q,to.x-q.x,to.z-q.z)
  assert.ok(range(q,end)<.7,key+' short by '+range(q,end))
 }
})
test('The yard quotes an owned early Wind-Runner at her old speed, and a new one at 70',()=>{
 const s=vessel(1,{x:0,z:0},'heron')
 s.hullVersion=1
 assert.equal(specs(design(s)).mph,75)
 s.plans={heron:design(s)}
 s.hull='brig';s.owned=['heron']
 assert.equal(ratedHull(s,'heron').mph,75)
 s.owned=[]
 assert.equal(ratedHull(s,'heron').mph,70)
})
test('Under cambric on a reach the fastest new keels make 60, 70 and 75 mph over ground without a burst',()=>{
 for(const [key,tier,target] of [['schooner',5,60],['heron',6,70],['sovereign',7,75],['heron',6,75]]){
  const s=vessel(1,{x:-17000,z:1500},key)
  if(tier===6&&target===75)s.hullVersion=1 // a captain who already owns one
  else assert.equal(Math.max(...Object.values(hulls).filter(h=>h.tier===tier).map(h=>h.mph)),target)
  s.fit.cloth='silk'
  Object.assign(s,{sail:3,anchor:false,canvas:1,trim:31,yaw:windAt(650).yaw-1})
  const h=specs(s)
  let peak=0
  for(let i=0;i<3600;i++){
   const q=drive(s,h,sailing(s,650+i/30,h),0,1/30)
   peak=Math.max(peak,range(s,q)*30/.44704)
   Object.assign(s,q)
  }
  assert.ok(Math.abs(peak-target)<.001,key+' '+peak)
 }
})
test('A full reach and a burst stay within the engraved speed including leeway',()=>{
 for(const [key,h] of Object.entries(hulls)){
  const s=vessel(1,{x:0,z:0},key),v=specs(s)
  Object.assign(s,{anchor:false,sail:3,burst:true,oars:1})
  let peak=0
  for(let i=0;i<1100;i++){
   const q=drive(s,v,sailing(s,i*.1,v),i>980?.5:0,.1)
   peak=Math.max(peak,range(q,s)*10/.44704)
   Object.assign(s,q)
  }
  assert.ok(Math.abs(peak-h.mph)<.001,key+' '+peak)
 }
})
for(const [key,rating] of [['launch',124],['schooner',205]])test('A saved '+key+' keeps her hold and refit across two loads and 1200 ticks',()=>{
 const lake=new World(),p=lake.add('oak','Oak')
 p.gold=933
 const saved=JSON.parse(JSON.stringify(lake.save())),o=saved.people.oak,s=o.ship
 delete s.hullVersion
 Object.assign(s,{hull:key,name:'Salt Wind',rating,hp:rating-4,owned:[key,'iron']})
 s.crew=key==='launch'?3:14
 s.fit.paint='orc';s.goods.wood=9
 const spare=structuredClone(s)
 Object.assign(spare,{id:999,uid:999,hull:'alligator',name:'Low Water',hp:240,rating:240})
 o.ships=[spare]
 const notices=[]
 function load(save){
  const w=new World(save,m=>{if(m.text?.includes('new hulls'))notices.push(m)})
  const q=w.add('oak','Oak')
  assert.equal(q.gold,933)
  assert.equal(q.ship.crew,specs(q.ship).hands-(key==='launch'?1:0))
  for(const [i,ship] of [q.ship,q.ships[0]].entries()){
   if(i||key==='launch')assert.equal(keepsake(ship).text,i?'Crank the winch':'Pour the tea')
   if(i)assert.equal(specs(ship).guard,1.1)
   if(!i&&key==='launch')assert.equal(specs(ship).awning,true)
   assert.equal(ship.name,i?'Low Water':'Salt Wind')
   assert.equal(ship.fit.paint,'orc')
   assert.equal(ship.goods.wood,9)
   assert.ok(specs(ship).hp>=(i?240:rating))
   assert.equal(ship.hp,ship.rating-(i?0:4))
  }
  return w
 }
 const w=load(saved)
 for(let i=0;i<1200;i++)w.tick()
 load(JSON.parse(JSON.stringify(w.save()))).tick()
 assert.equal(notices.length,1)
})

import {followHull} from '../src/followHull.js'
import {tickNavy,navyAction,shallows} from '../server/navy.js'
import {offset,volley,estimate} from '../shared/navy.js'
import {timbers,rebuild} from '../shared/shipTrades.js'

test('North Muskrat has a shallow run for pulling boats only',()=>{
 const {atlas}=new World()
 for(const h of Object.values(hulls)){
  for(let x=-28293;x<=-28236;x++){
   const q={x,z:200}
   assert.equal(shallows(atlas,q,h)>100,h.tier<=2,h.name)
  }
 }
})
test('A second helm follows 75 mph through a bend on 10 Hz news 90 ms late',()=>{
 const mark={x:0,z:0,yaw:0},speed=33.528,turn=.37
 const at=t=>({yaw:t*turn,x:(1-Math.cos(t*turn))*speed/turn,z:-Math.sin(t*turn)*speed/turn,speed,sway:0,turn})
 for(let i=1;i<=1200;i++){
  const t=i/60,sent=Math.floor((t-.09)*10)/10,q=at(sent),lag=t-sent
  const aim=offset({...q,yaw:q.yaw+turn*lag/2},0,-speed*lag),was={...mark}
  followHull(mark,q,aim,1,lag,1/60,false)
  assert.ok(range(mark,at(t))<.06)
  assert.ok(Math.abs(range(mark,was)-speed/60)<.01)
 }
})
test('The yard cuts a new keel under the same ship and charges exactly once',()=>{
 const w=new World(),p=w.add('oak','Oak'),s=p.ship
 p.travel=null;p.atYard=true;p.gold=500
 s.port='powder';delete w.w.workshop.needsKeel
 s.fit.paint='orc';s.goods.fish=7
 const design={hull:'trader',fit:{...s.fit,paint:'elf'},name:'Renamed'}
 const old={...s},a={op:'refit',design,rev:s.rev,rebuild:true}
 const cost=rebuild(s,estimate(s,design),p.goods)
 assert.equal(timbers(hulls.trader)[0].tier,7)
 navyAction(w,p,a);navyAction(w,p,a)
 assert.equal(s.hull,'trader')
 assert.equal(s.uid,old.uid);assert.equal(s.name,old.name)
 assert.equal(s.goods.fish,7);assert.equal(s.fit.paint,'orc')
 assert.equal(p.gold,500-cost.gold);assert.equal(p.ships.length,0)
})
test('The bow, both catapults and the powder lock use the same mounts',()=>{
 const g=new World(),p=g.add('oak','Oak'),s=p.ship
 p.travel=null;p.atYard=false
 Object.assign(s,{hull:'brig',active:true,anchor:true,x:-17000,z:1500,yaw:0,grace:1e8,ambush:1e8})
 s.fit.deck='falcon'
 assert.equal(specs(s).deck,'bolt')
 assert.ok(specs(s).shot.bow)
 g.w.workshop.known.locks=true
 navyAction(g,p,{op:'fire',bank:'deck',target:offset(s,0,-150)})
 assert.equal(g.w.fleet.shots.pop().kind,'bolt')
 g.w.workshop.blackPowder=true;s.ready.deck=0
 navyAction(g,p,{op:'fire',bank:'deck',target:offset(s,0,-150)})
 assert.equal(g.w.fleet.shots[0]?.kind,'falcon')
 assert.equal(specs(vessel(-2,{x:-29000,z:200},'brig')).shot.bow,true)
 s.hull='gunscow';s.crew=specs(s).hands
 const target=offset(s,0,-120)
 assert.equal(volley(s,'deck',target).guns.length,2)
 tickNavy(g);s.ready.deck=0
 navyAction(g,p,{op:'fire',bank:'deck',target})
 assert.equal(g.w.fleet.shots.filter(q=>q.kind==='pot').length,2)
 s.hull='crown';s.crew=specs(s).hands
 navyAction(g,p,{op:'fire',bank:'right',target:offset(s,120,0)})
 const bank=g.w.fleet.shots.filter(q=>q.bank==='right')
 assert.equal(bank.length,22)
 assert.equal(new Set(bank.map(q=>q.i)).size,22)
 assert.equal(bank.filter(q=>q.y<hulls.crown.H).length,11)
})

import {weatherAt} from '../shared/skies.js'
import {spotOf,guest} from '../shared/flight.js'
test('Steam lifts slowly, settles at a mast or in deep water and stays down in a storm',()=>{
 const g=new World(),p=g.add('oak','Oak'),s=p.ship
 p.travel=null;p.atYard=false
 Object.assign(s,{hull:'packet',active:true,anchor:true,x:-17000,z:1500,yaw:0,grace:1e8,ambush:1e8})
 const tick=n=>{for(let i=0;i<n;i++){g.w.time+=.1;tickNavy(g)}}
 const lift=()=>navyAction(g,p,{op:'ballast'})
 g.w.time=600;lift();tick(100)
 assert.ok(s.lift>0&&s.lift<10)
 tick(760);assert.equal(s.lift,190)
 navyAction(g,p,{op:'passage'});assert.equal(s.passage,false)
 lift();tick(980);assert.equal(s.lift,0)
 const q=spotOf('westair',guest)
 Object.assign(s,{x:q.x,z:q.z,lift:190});g.w.time=600
 lift();tick(980);assert.equal(s.mast,'westair')
 g.w.time=600;lift();tick(860);assert.equal(s.lift,190)
 Object.assign(s,{x:-17000,z:1500})
 for(let t=0;t<50000;t+=10)if(weatherAt(t,s.x,s.z).storm>.5){g.w.time=t;break}
 tick(1);assert.equal(s.ballast?.b.y,0)
 tick(980);assert.equal(s.lift,0)
})

import {yearStartFor} from '../shared/season.js'
import {checkIce} from '../server/ice.js'
import {beset,throughIce} from '../shared/iceHull.js'
test('The iron shoe can make headway in sound winter ice',()=>{
 const g=new World(),w=g.w
 w.time=680;w.yearStart=yearStartFor(w.time,1,7);checkIce(g)
 const q={x:-32834,z:2490,yaw:0}
 assert.ok(beset(g.atlas,hulls.frigate,q).fast)
 assert.equal(beset(g.atlas,hulls.liner,q).fast,0)
 assert.equal(throughIce(g.atlas,hulls.liner,q,{...q,z:q.z-1}).thin,true)
})

test('Two different steam plans in a pre-fleet book still have separate berths',()=>{
 const g=new World()
 g.add('oak','Oak')
 const save=JSON.parse(JSON.stringify(g.save())),p=save.people.oak
 delete p.ships;delete p.ship.hullVersion
 p.ship.owned=['launch','alligator']
 p.ship.plans={launch:{hull:'launch',name:'Lily',fit:p.ship.fit},alligator:{hull:'alligator',name:'Reed',fit:p.ship.fit}}
 const next=new World(save),q=next.add('oak','Oak')
 assert.deepEqual(q.ships.map(s=>s.name),['Lily','Reed'])
 assert.ok(specs(q.ships[0]).turn>=53)
 assert.notEqual(q.ships[0].uid,q.ships[1].uid)
})

test('The ladder at High-Pinion takes the captain down and back to the same deck',()=>{
 const g=new World(),p=g.add('ash','Ash'),s=p.ship
 p.travel=null;p.atYard=false;g.w.time=600
 Object.assign(s,{hull:'packet',active:true,anchor:true,lift:190,x:24855,z:16540,yaw:0,grace:1e8,ambush:1e8})
 navyAction(g,p,{op:'ballast'})
 assert.equal(s.ballast?.mast,'high-pinion')
 for(let i=0;i<1100&&s.ballast;i++){g.w.time+=.1;tickNavy(g)}
 assert.equal(s.mast,'high-pinion')
 g.action(p,{type:'expedition',op:'land'})
 assert.ok(p.travel&&range(s,p.travel)<1)
 assert.ok(Number.isFinite(p.travel.y))
 g.action(p,{type:'expedition',op:'yard'})
 assert.ok(!p.travel&&p.ship===s&&s.active&&s.mast==='high-pinion')
})

test('An old Sloop keeps the reach and force of her paid bow gun without firing powder',()=>{
 const g=new World()
 g.add('oak','Oak')
 const save=JSON.parse(JSON.stringify(g.save())),s=save.people.oak.ship
 delete s.hullVersion
 s.fit.deck='falcon';s.owned.push('falcon')
 const next=new World(save),h=specs(next.add('oak','Oak').ship)
 assert.equal(h.deck,'bolt')
 assert.ok(h.gun.dmg>=23&&h.gun.reach>=300)
})

import {shadow} from '../server/skyWatch.js'
test('A bolt leads a crossing wyvern at height while brace and repairs run on deck',()=>{
 const g=new World(),p=g.add('ash','Ash'),s=p.ship
 p.travel=null;p.atYard=false;g.w.time=500
 Object.assign(s,{hull:'packet',active:true,anchor:true,lift:190,x:39900,z:4450,yaw:0,grace:1e8,ambush:1e8})
 assert.ok(shadow(g,{...s,isShip:true,key:'S:'+s.id,members:[p],p}))
 const e=g.w.province.enemies.find(e=>e.wyvern),hp=e.hp
 Object.assign(e,offset(s,0,-75),{angle:-Math.PI/2})
 e.flight.speed=18
 const target={x:e.x,z:e.z}
 e.x+=1.62
 navyAction(g,p,{op:'fire',bank:'deck',target})
 assert.ok(g.w.fleet.shots[0]?.rise>200)
 s.rig=76;s.brace=8;s.repair=1
 for(let i=0;i<7;i++){
  g.w.time+=.1;e.x+=1.8;tickNavy(g)
 }
 assert.ok(e.hp<hp)
 assert.ok(s.rig>76&&s.brace<8)
})

test('A refit takes the quoted wood, metal and crowns once from the same pack',()=>{
 const g=new World(),p=g.add('ash','Ash'),s=p.ship
 p.travel=null;p.atYard=true;p.gold=500
 s.port='powder';delete g.w.workshop.needsKeel
 const design={hull:'trader',fit:s.fit,name:s.name},rev=s.rev
 const d=estimate(s,design),yard=rebuild(s,d,p.goods)
 for(const row of timbers(hulls.trader))p.goods[row.key]=row.n+1
 const own=rebuild(s,d,p.goods)
 assert.ok(own.gold<yard.gold)
 for(let i=0;i<2;i++)navyAction(g,p,{op:'refit',design,rev,rebuild:true})
 assert.equal(s.hull,'trader');assert.equal(p.gold,500-own.gold)
 for(const row of timbers(hulls.trader))assert.equal(p.goods[row.key],1)
})

import {fittings} from '../shared/navy.js'
import {tiers} from '../shared/ladder.js'
test('All fifteen bolts can be fitted, paid for once and fitted again after saving',()=>{
 const g=new World(),p=g.add('ash','Ash'),s=p.ship
 p.travel=null;p.atYard=true;p.gold=5000
 let last=0,damage=1
 for(const {cloth} of tiers.slice(1)){
  const bolt=fittings.cloth[cloth.key],design={hull:s.hull,name:s.name,fit:{...s.fit,cloth:cloth.key}}
  assert.equal(timbers(hulls.trader,bolt).at(-1).key,cloth.key)
  const before=p.gold
  navyAction(g,p,{op:'refit',design,rev:s.rev})
  assert.equal(s.fit.cloth,cloth.key)
  assert.equal(before-p.gold,bolt.cost)
  assert.equal(estimate(s,design).cost,0)
  assert.ok(bolt.cost>last&&bolt.damage<damage)
  last=bolt.cost;damage=bolt.damage
 }
 const again=new World(JSON.parse(JSON.stringify(g.save()))).people.ash.ship
 assert.equal(again.fit.cloth,'cloth15')
 assert.equal(estimate(again,{...again,fit:{...again.fit,cloth:'cloth2'}}).cost,0)
 assert.equal(fittings.cloth.hemp.damage,.5)
 assert.equal(fittings.cloth.silk.drive,1.11)
})
for(const replacing of [false,true])test('The first lift rune takes Relic alloy once, rebuilding '+replacing,()=>{
 const g=new World(),p=g.add('ash','Ash'),s=p.ship
 p.travel=null;p.atYard=true;p.gold=5000
 s.port='crown';g.w.workshop.known.master=true;p.jobs.done['stair.tow']=1
 const design={hull:'packet',fit:s.fit,name:'Heron'}
 const order=()=>navyAction(g,p,{op:'refit',design,rev:s.rev,rebuild:replacing})
 ;(s.plans??={}).packet=design // A drawing supplies no metal.
 p.goods.metal14=30
 order()
 assert.notEqual(s.hull,'packet')
 assert.equal(p.gold,5000)
 p.goods.metal15=1
 order()
 assert.equal(s.hull,'packet')
 assert.equal(p.goods.metal15||0,0)
 assert.equal(p.goods.metal14,30)
 const paid=p.gold
 navyAction(g,p,{op:'refit',design,rev:s.rev})
 assert.equal(p.gold,paid)
 assert.equal(timbers(hulls.packet)[1].key,'metal15')
})
