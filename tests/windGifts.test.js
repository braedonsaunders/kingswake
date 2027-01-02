import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from './sailors.js'
import {bloodAction} from '../server/greatBeasts.js'
import {windAt,sailWind,sailing} from '../shared/navy.js'
import {knowsGift,remembered} from '../shared/greatBeasts.js'
import {trophyKey} from '../shared/huntTrophies.js'
import {oldBlood} from '../src/greatBeasts.js'

function deck(){
 const lake=new World(),p=lake.add('one','Rowan'),s=p.ship
 lake.w.time=660
 p.travel=null;p.will=100;p.gifts={windcall:{at:500},hatchwing:{at:600}}
 s.active=true;s.yaw=windAt(lake.w.time).yaw+Math.PI
 return {lake,p,s,t:lake.w.time}
}
function cast(world,p,choose){
 bloodAction(world,p,{choose})
 bloodAction(world,p,{tap:true})
}
for(const first of ['windcall','hatchwing'])test(first+' works alone, then both winds can fill one sail',()=>{
 const {lake,p,s,t}=deck(),air=windAt(t),turn=first==='hatchwing'
 const before=sailing(s,t)
 cast(lake,p,first)
 assert.deepEqual(sailWind(s,t),turn?{...air,yaw:s.yaw}:{...air,speed:17})
 assert.ok(sailing(s,t).top>before.top)
 lake.w.time+=2
 cast(lake,p,turn?'windcall':'hatchwing')
 assert.deepEqual(sailWind(s,t+2),{yaw:s.yaw,speed:17})
 assert.equal(p.will,52)
 cast(lake,p,first)
 assert.equal(p.will,52)
 s.yaw-=.7
 assert.deepEqual(sailWind(s,t+12),turn?{...windAt(t+12),speed:17}:{...windAt(t+12),yaw:s.yaw})
 assert.deepEqual(sailWind(s,t+14),windAt(t+14))
 assert.deepEqual(sailWind({...s,racing:true},t+3),windAt(t+3))
 assert.deepEqual(windAt(t),air)
})
test('one hand turns and another calls, without changing wind for the next ship',()=>{
 const {lake,p,s,t}=deck(),q=lake.add('two','Iris'),other=q.ship
 q.travel={aboard:true};q.ship=s;q.gifts={hatchwing:true};q.will=100
 delete p.gifts.hatchwing
 cast(lake,p,'windcall');cast(lake,q,'hatchwing')
 assert.equal(p.will,70);assert.equal(q.will,82)
 assert.deepEqual(sailWind(s,t),{yaw:s.yaw,speed:17})
 assert.deepEqual(sailWind(other,t),windAt(t))
})
test('no Will spent under oars, steam or race rules, and the gifts work on ice sails',()=>{
 for(const key of ['windcall','hatchwing']){
  const {lake,p,s,t}=deck()
  s.racing=true;cast(lake,p,key)
  s.racing=false;s.hull='raft';cast(lake,p,key)
  p.travel={ride:4}
  const v=lake.w.province.vehicles[4]={id:4,x:3,z:5,yaw:1.2,kind:'steam'}
  cast(lake,p,key);assert.equal(p.will,100)
  v.kind='runner'
  cast(lake,p,key)
  assert.deepEqual(sailWind(v,t),key==='windcall'?{...windAt(t),speed:17}:{...windAt(t),yaw:v.yaw})
  assert.deepEqual(sailWind(s,t),windAt(t))
 }
})
for(const wing of [false,true])test('an old Wind-Call save keeps both winds and its own mill progress, glide '+wing,()=>{
 const {lake,p,s,t}=deck()
 if(!wing)delete p.gifts.hatchwing
 p.blood='windcall';s.fairWind=t+6
 const save=JSON.parse(JSON.stringify(lake.save()))
 delete save.splitWind
 delete save.shipyards
 const w=new World(save),q=w.add('one','Rowan')
 assert.deepEqual(sailWind(q.ship,t),{yaw:q.ship.yaw,speed:17})
 assert.ok(knowsGift(q,'hatchwing'))
 assert.equal(!!remembered(q,'lasthatch'),wing)
 assert.equal(!!q.stores?.[trophyKey('hatchwing')],wing)
 const cycle=oldBlood({p:q},(_,a)=>bloodAction(w,q,a))
 assert.match(cycle.cycle(),/Hatch-Wing/)
 assert.equal(q.blood,'hatchwing')
 assert.ok(q.windNotice)
 for(let i=0;i<1200;i++)w.tick()
 assert.ok(!q.windNotice)
 const current=JSON.parse(JSON.stringify(w.save()))
 assert.ok(current.shipyards&&current.splitWind)
 const again=new World(current).people.one
 assert.ok(knowsGift(again,'hatchwing')&&!again.windNotice)
 assert.equal(!!remembered(again,'lasthatch'),wing)
})
test('a new Wind-Call save cannot turn wind by reloading or guessing the action',()=>{
 const {lake,p}=deck()
 delete p.gifts.hatchwing
 const w=new World(JSON.parse(JSON.stringify(lake.save()))),q=w.add('one','Rowan')
 cast(w,q,'hatchwing')
 assert.ok(!q.ship.turnWind&&!knowsGift(q,'hatchwing'))
 assert.notEqual(q.blood,'hatchwing')
})

test('magic practice lengthens each wind independently on both kinds of sail',()=>{
 for(const [casts,duration] of [[0,12],[24,12],[25,15],[75,18],[150,21]])for(const ice of [false,true]){
  const {lake,p,s,t}=deck()
  const sail=ice?(lake.w.province.vehicles[4]={id:4,x:3,z:5,yaw:1.2,kind:'runner'}):s
  if(ice)p.travel={ride:4}
  p.skills.magic=casts
  cast(lake,p,'hatchwing')
  assert.equal(sail.turnWind,t+duration)
  lake.w.time++
  bloodAction(lake,p,{choose:'windcall'})
  bloodAction(lake,p,{tap:true,calm:true})
  assert.equal(p.will,52)
  assert.equal(sail.fairWind,t+1+duration)
  assert.equal(sailWind(sail,t+1).speed,0)
  if(!ice)assert.equal(sailing(s,t+1).top,0)
  assert.deepEqual(sailWind({...sail,racing:true},t+1),windAt(t+1))
  cast(lake,p,'windcall')
  assert.equal(p.will,52)
  assert.deepEqual(sailWind(sail,t+duration),{...windAt(t+duration),speed:0})
  assert.deepEqual(sailWind(sail,t+1+duration),windAt(t+1+duration))
  lake.w.time=t+1+duration
  cast(lake,p,'windcall')
  assert.equal(sailWind(sail,lake.w.time).speed,17)
 }
})
