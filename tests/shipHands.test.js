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
 s.hull='brig';supply(s);s.anchor=true;s.canvas=1;s.active=true
 const h=specs(s),short={...s,crew:1}
 assert.ok(volley(short,'left').guns.length>0)
 assert.ok(volley(short,'left').guns.length<volley(s,'left').guns.length)
 for(const ship of [s,short])drive(ship,h,sailing(ship,0,h),0,.1)
 assert.ok(short.canvas>s.canvas)
 s.crew=1;s.repair=4;s.hp-=30;tickNavy(world)
 const work=4-s.repair
 s.crew=h.hands;s.repair=4;tickNavy(world)
 assert.ok(work>0&&4-s.repair>2*work)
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
