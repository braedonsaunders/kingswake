import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../server/world.js'
import {restoreAmmo,validGoods} from '../server/goods.js'
import {burden,cargoKeys} from '../shared/goods.js'
import {remaining,shopDay} from '../shared/shops.js'
import {rounds,spare} from '../shared/arms.js'
import {best,wareKeys,remember,pays,lot} from '../shared/market.js'

test('a hundred rounds weigh three pounds and a loaded cylinder stays loaded',()=>{
 const world=new World(),p=world.add('player','Elm')
 const start=burden(p).weight
 p.goods.ammo=100
 assert.equal(burden(p).weight-start,3)
 assert.ok(!cargoKeys.includes('powder')&&!cargoKeys.includes('shot'))
 p.loaded={pistol:3}
 const saved=JSON.parse(JSON.stringify(world.save())),old=saved.people.player
 delete old.goods.ammo
 Object.assign(old.goods,{powder:99,shot:100})
 old.held.powder=4;old.ship.goods.shot=11
 const next=new World(saved).add('player','Elm')
 assert.equal(spare(next),100)
 assert.equal(rounds(next,'pistol'),3)
 assert.equal(next.ship.goods.ammo,11)
 assert.equal(next.held.ammo,4)
 assert.ok(!validGoods({powder:-1})&&!validGoods({shot:1.4}))
})

test('each container keeps the larger count across two loads, without changing unrelated shots',()=>{
 const goods=()=>({powder:14,shot:5,bodkin:9}),bag=()=>({goods:goods()})
 const p={...bag(),shot:72,shoot:{shot:6},held:goods(),ships:[bag()],own:bag(),ship:{...bag(),ammo:'chain',mag:{chain:7}}}
 const route={send:'powder',bring:'shot',load:{k:'shot',n:3}}
 const d={stock:goods(),kept:goods(),sacks:goods(),lines:{a:route},board:{shot:{sell:110}}}
 const v={hearths:{a:d},builds:[bag()],piles:[bag()],trunks:{b:bag()},loot:[bag()]}
 const w={time:800,province:v,shops:{'west.gun':{day:shopDay(800),sold:{powder:12,shot:3}}},market:{oak:{powder:[.4,35]}}}
 p.own.goods={ammo:19,shot:3}
 for(let i=0;i<2;i++){
  restoreAmmo({w,people:{p}})
  for(const o of [p.goods,p.held,p.ship.goods,p.ships[0].goods,d.stock,d.kept,d.sacks,v.builds[0].goods,v.piles[0].goods,v.trunks.b.goods,v.loot[0].goods])assert.deepEqual(o,{ammo:14,bodkin:9})
  assert.deepEqual(p.own.goods,{ammo:19})
  assert.equal(remaining(w,{id:'west.gun',n:0},{k:'ammo',qty:6}),12)
  assert.equal(p.shot,72);assert.equal(p.shoot.shot,6);assert.equal(p.ship.ammo,'chain');assert.equal(p.ship.mag.chain,7)
  assert.equal(route.send,'ammo');assert.equal(route.bring,'ammo');assert.equal(route.load.k,'ammo')
  assert.equal(d.board.ammo.sell,110);assert.deepEqual(w.market.oak.ammo,[.4,35])
 }
})

test('the two old price columns never displace later harbour quotes',()=>{
 const p={prices:{oak:[1,...Array(wareKeys.indexOf('ammo')).fill(2),88,66,245]}}
 assert.equal(best(p,'gunparts').pays,245)
 const w={time:2500}
 remember(p,w,'oak')
 assert.equal(best(p,'gunparts').pays,pays(w,'oak','gunparts',lot))
})
