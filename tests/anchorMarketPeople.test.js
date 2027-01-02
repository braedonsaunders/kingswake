import assert from 'node:assert/strict'
import test from 'node:test'
import {casts,worldPose} from '../shared/population.js'
import {lotWorld} from '../shared/lotPlan.js'
import {lotBlocked,lotScreened} from '../shared/lotRules.js'
import {stallKeeper} from '../shared/lotKeeper.js'

const market=casts.find(c=>c.id==='anchor-market')
const chart={height:()=>10}
test('every Anchor Market stall has its own trader and a clear conversation over the counter',()=>{
 const w={time:550,shops:{},province:{}},shown=p=>worldPose(market,p,w,chart)
 const traders=market.people.filter(p=>p.shop)
 assert.equal(traders.length,24)
 assert.equal(new Set(traders.map(p=>p.name)).size,traders.length)
 for(const p of traders){
  const {booth}=p,o=shown(p),customer={...lotWorld(booth,0,1.86),y:10}
  assert.equal(p.key,stallKeeper(booth).key)
  assert.equal(p.voice,stallKeeper(booth).voice)
  assert.equal(lotScreened(chart,customer,o),false,p.name)
  w.shops[p.shop.id]={until:641}
  assert.equal(shown(p),false)
 }
 w.time=2090
 assert.ok(market.people.every(p=>!shown(p)))
})
test('the busiest hour leaves the well, stalls, wagons and customers in separate places',()=>{
 const w={time:550,province:{}}
 assert.ok(market.people.length>=50)
 for(let i=0;i<150;i++){
  w.time=550+i*.63
  for(const p of market.people){
   const o=worldPose(market,p,w,chart)
   assert.ok(o)
   assert.equal(lotBlocked(chart,o.x,o.y,o.z,.2,1.7),false,p.key)
  }
 }
})
