import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from './sailors.js'
import {lotsNear,wardAt} from '../shared/lots.js'
import {lotKeeper} from '../shared/lotKeeper.js'
import {lotBase,lotWorld} from '../shared/lotPlan.js'
import {lotShop,lotShopAt} from '../shared/lotShops.js'
import {books} from '../server/shops.js'
import {remaining,cost,buyingPrice,openShop} from '../shared/shops.js'

const streets=lotsNear(33800,-9150,4500).filter(l=>wardAt(l.x,l.z)?.city==='crown')
test('the ten High-Anchor wards sell necessities and the shop belongs to the local keeper',()=>{
 const wards=new Map(),seen=new Set()
 for(const l of streets){
  const s=lotShop(l)
  if(!s)continue
  const w=wardAt(l.x,l.z).name
  if(!wards.has(w))wards.set(w,new Set())
  wards.get(w).add(s.kind)
  assert.ok(!seen.has(s.id))
  seen.add(s.id)
  const [c]=s.counters
  assert.equal(c.key,l.id+'.keeper')
  assert.equal(c.keeper.name,lotKeeper(l).name)
  assert.ok(c.keeper.lines[0]&&s.list.length)
  for(const item of s.list){
   const price=item.onlySell?buyingPrice(s,item):cost(s,item)
   assert.ok(Number.isSafeInteger(price)&&price>0,s.kind+' '+item.k)
  }
 }
 assert.equal(wards.size,10)
 for(const [ward,kinds] of wards)for(const k of ['general','healer','baker','cloth','hardware','gun'])assert.ok(kinds.has(k),ward+' lacks '+k)
})
function visit(game,p,l){
 const s=lotShop(l),[c]=s.counters
 p.travel={...lotWorld(l,c.x,c.z+1.5),y:lotBase(game.atlas,l),yaw:-l.yaw,pitch:0,steps:0}
 assert.equal(lotShopAt(game.atlas,p.travel).s.id,s.id)
 return (op,k,id=s.id)=>game.action(p,{type:'shop',id,k,op})
}
test('two customers, a finite till, one journal of sales across reload and no buying across floors',()=>{
 const g=new World(),a=g.add('iris','Iris'),b=g.add('reed','Reed')
 const [l,other]=streets.filter(l=>lotShop(l)?.kind==='general'&&l.floors>=2)
 const s=lotShop(l),item=s.list.find(o=>o.k==='food')
 const buy=visit(g,a,l),next=visit(g,b,l)
 a.gold=b.gold=100
 g.w.time=500
 const till=books(g.w,s),total=till.gold+200,n=remaining(g.w,s,item)
 buy('buy','food',lotShop(other).id)
 assert.equal(a.gold,100)
 a.travel.y+=3.3;buy('buy','food');a.travel.y-=3.3
 assert.equal(a.gold,100)
 for(let i=0;i<n;i++)(i%2?buy:next)('buy','food')
 assert.equal(remaining(g.w,s,item),0)
 const before=b.gold
 next('buy','food')
 assert.equal(b.gold,before)
 next('sell','food')
 assert.equal(remaining(g.w,s,item),1)
 assert.equal(till.gold+a.gold+b.gold,total)
 const again=new World(JSON.parse(JSON.stringify(g.save())))
 assert.equal(remaining(again.w,s,item),1)
 g.w.time=1500
 buy('buy','food')
 assert.equal(remaining(g.w,s,item),1)
 g.w.time=2500
 assert.equal(remaining(g.w,s,item),n)
})
test('a hold-up closes the one counter and the keeper reports the right warrant',()=>{
 const g=new World(),a=g.add('iris','Iris'),l=streets.find(l=>lotShop(l)?.kind==='general')
 const act=visit(g,a,l),s=lotShop(l)
 g.w.time=500
 a.gear.musket=8;a.loaded={musket:1};a.aim=true;a.tool='musket'
 act('rob')
 assert.equal(openShop(g.w,s),false)
 assert.equal(a.justice.charge,'robbery')
 assert.equal(a.justice.port,'crown')
})

test('each booth trades across its own counter with the keeper from the street cast',async()=>{
 const {anchorCivic}=await import('../shared/anchorWards.js')
 const {stallKeeper}=await import('../shared/lotKeeper.js')
 const g=new World(),a=g.add('iris','Iris'),ids=new Set()
 g.w.time=500
 for(const o of anchorCivic.filter(o=>o.kind==='stall')){
  const s=lotShop(o),key=stallKeeper(o).key
  assert.equal(s.id,'crown.'+key)
  assert.equal(s.counters[0].key,key)
  assert.ok(!ids.has(s.id))
  ids.add(s.id)
  a.travel={...lotWorld(o,0,1.8),y:g.atlas.height(o.x,o.z),yaw:-o.yaw,pitch:0,steps:0}
  assert.equal(lotShopAt(g.atlas,a.travel)?.s.id,s.id)
  if(s.kind==='baker'){
   a.gold=100
   a.goods.bannock=0
   g.action(a,{type:'shop',op:'buy',id:s.id,k:'bannock'})
   assert.equal(a.goods.bannock,1)
  }
 }
 assert.ok(ids.size)
})
