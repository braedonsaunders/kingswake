import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from './sailors.js'
import {lotsNear} from '../shared/lots.js'
import {lotPlan,lotBase,lotWorld,lotCounter} from '../shared/lotPlan.js'
import {deedAt} from '../shared/lotDeeds.js'
import {prices} from '../shared/keepers.js'
import {lotShop} from '../shared/lotShops.js'
import {books} from '../server/shops.js'

const lots=lotsNear(33800,-9150,2400)
const home=lots.find(l=>l.kind==='row'&&lotPlan(l).stairs)
const inn=lots.find(l=>l.kind==='inn')
function visit(g,p,l){
 const c=lotCounter(l)
 p.travel={...lotWorld(l,c?c.x:0,c?c.z+1.45:l.d/2-1),y:lotBase(g.atlas,l),yaw:-l.yaw,pitch:0,steps:0}
}
test('one deed for one room, paid once at the door, with a map position even after rejoining',()=>{
 const g=new World(),a=g.add('iris','Iris'),b=g.add('reed','Reed')
 g.w.time=500
 a.gold=b.gold=200
 visit(g,a,home)
 const {id,price,x,z}=deedAt(g.atlas,a.travel)
 const sign={type:'inn',op:'deed',id,price}
 g.action(b,sign)
 g.action(a,{...sign,price:1})
 a.travel.y+=3.3;g.action(a,sign);a.travel.y-=3.3
 assert.equal(g.w.deeds?.[id],undefined)
 visit(g,b,home)
 g.action(a,sign);g.action(b,sign);g.action(a,sign)
 assert.equal(a.gold,200-price)
 assert.equal(b.gold,200)
 const w=new World(JSON.parse(JSON.stringify(g.save())))
 const one=w.add('iris','Iris'),two=w.add('reed','Reed')
 const deed=w.snap().w.deeds[id]
 assert.equal(deed.owner,one.id)
 assert.deepEqual([deed.x,deed.z],[x,z])
 visit(w,one,home);visit(w,two,home)
 const rest={type:'inn',op:'lodging',id}
 w.action(two,rest)
 assert.ok(!two.resting)
 w.action(one,rest)
 assert.equal(one.resting,'inn:'+id)
 assert.equal(one.gold,200-price)
 assert.ok(!w.rest)
 visit(w,two,inn)
 w.action(two,{...rest,id:inn.id})
 assert.equal(w.rest.till,2434)
 assert.equal(two.gold,200-prices.bed)
})
test('the night book takes one bed fee at the bar only, and no money during repairs',()=>{
 const g=new World(),a=g.add('iris','Iris')
 g.w.time=1600
 a.gold=100
 visit(g,a,inn)
 const sleep={type:'inn',op:'lodging',id:inn.id}
 const till=books(g.w,lotShop(inn))
 till.until=1800
 g.action(a,sleep)
 assert.ok(!a.resting)
 g.w.time=1850
 Object.assign(a.travel,lotWorld(inn,0,inn.d/2-1))
 g.action(a,sleep)
 assert.ok(!a.resting)
 visit(g,a,inn)
 g.action(a,sleep);g.action(a,sleep)
 assert.equal(a.gold,100-prices.bed)
 assert.equal(a.resting,'inn:'+inn.id)
})
