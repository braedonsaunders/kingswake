import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from './sailors.js'
import {casts,worldPose} from '../shared/population.js'
import {lotWorld} from '../shared/lotPlan.js'
import {lotBlocked,lotScreened} from '../shared/lotRules.js'
import {lotShop,lotShopAt} from '../shared/lotShops.js'
import {otherMarkets} from '../shared/otherWards.js'
import {remaining} from '../shared/shops.js'

test('each outlying booth trades with the person behind it and keeps a separate till',()=>{
 const g=new World(),{atlas,w}=g,a=g.add('iris','Iris'),b=g.add('reed','Reed'),keys=new Set()
 assert.equal(otherMarkets.length,11)
 for(const {id,stalls} of otherMarkets){
  const c=casts.find(c=>c.id===id)
  w.time=550
  for(const o of stalls){
   const s=lotShop(o),counter=s.counters[0],p=c.people.find(p=>p.key===counter.key)
   assert.equal(p.name,counter.keeper.name)
   assert.equal(p.people,o.people)
   assert.equal(p.shop.id,s.id)
   assert.ok(!keys.has(s.id)&&s.list.length)
   keys.add(s.id)
   const q={...lotWorld(o,0,1.86),y:atlas.height(o.x,o.z),yaw:-o.yaw,pitch:0,steps:0}
   assert.equal(lotShopAt(atlas,q)?.s.id,s.id)
   const at=worldPose(c,p,w,atlas)
   assert.ok(at)
   assert.ok(!lotScreened(atlas,q,at),p.key)
   if(s.kind==='baker'){
    const food=s.list.find(o=>o.k==='bannock'),n=remaining(w,s,food)
    for(const player of [a,b]){
     player.travel={...q}
     player.gold=100
     player.goods.bannock=0
     g.action(player,{type:'shop',op:'buy',id:s.id,k:'bannock'})
     assert.equal(player.goods.bannock,1,s.id)
    }
    assert.equal(remaining(w,s,food),n-2)
   }
  }
  for(let i=0;i<80;i++){
   w.time=550+i*.51
   for(const p of c.people){
    const o=worldPose(c,p,w,atlas)
    assert.ok(o&&!lotBlocked(atlas,o.x,o.y,o.z,.25),p.key)
   }
  }
  w.time=2090
  assert.ok(c.people.every(p=>!worldPose(c,p,w,atlas)))
 }
 assert.equal(keys.size,56)
})
