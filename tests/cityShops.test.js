import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../server/world.js'
import {district} from '../shared/streets.js'
import {walkable} from '../shared/lakeside.js'
import {cities,cityShopsAt} from '../shared/cities/blocks.js'
import {castPeople} from '../shared/population.js'
import {cost,shopAt,shopPoint} from '../shared/shops.js'
import {give} from '../server/goods.js'

const world=new World(null,()=>{}),{w,atlas}=world
const stores=cities.flatMap(s=>s.stores?.shops.map(l=>[s.stores,l])||[])
function point(t,l,x,z){
 const q=shopPoint(l,x,z)
 return {...t.world(q.x,q.z),y:l.y,yaw:-l.a,pitch:0,steps:0}
}
test('each shopping street has the whole capital range, with separate books',()=>{
 const crown=district(atlas,atlas.ports.find(p=>p.id==='crown'))
 const stock=[...crown.shops,...stores.map(([,l])=>l)].map(l=>l.shop)
 const ids=new Set(stock.map(s=>s.id))
 assert.equal(ids.size,stock.length)
 const places=cities.length?['crown','deux','vieux','glasshouse','bellows']:['crown']
 for(const id of places)for(const kind of ['gun','general','cloth','hardware']){
  const s=stock.find(s=>s.id===id+'.'+kind)
  assert.ok(s?.large&&s.displays.length&&s.list.length,id+' '+kind)
 }
})
for(const [t,l] of stores)test(l.shop.id+' has an open path, working keepers and lockable doors',()=>{
 const s=l.shop,p=world.add(s.id,s.name),entry=l.d/2
 give(p,{gold:300})
 w.time=700
 let q=point(t,l,0,entry+1.28)
 for(let z=entry+1.18;z>s.counters[0].z+1.24;z-=.1){
  const to=point(t,l,0,z)
  assert.ok(walkable(atlas,q,to.x,to.z,w.province),s.id+' at '+z)
  q=to
 }
 for(const c of s.counters){
  p.travel=point(t,l,c.x,c.z+1.31)
  assert.ok(walkable(atlas,q,p.travel.x,p.travel.z,w.province))
  assert.equal(shopAt(cityShopsAt(p.travel.x,p.travel.z),p.travel)?.s.id,s.id)
  const keeper=castPeople(world,p.travel,3).find(o=>o.key===c.key)
  assert.equal(keeper?.name,c.keeper.name)
  assert.equal(keeper.y,l.y)
  const trade=k=>{
   const o=s.list.find(o=>o.k===k),gold=p.gold
   world.action(p,{type:'shop',id:s.id,op:'buy',k})
   assert.equal(p.gold,gold-cost(s,o),s.id+' '+k)
  }
  if(!c.role){
   const ammo=s.list.find(o=>o.k==='ammo'||o.k==='shot')
   trade('rifle');trade(ammo.k)
   assert.equal(p.gear.rifle,1)
   assert.equal(p.goods[ammo.k],ammo.qty||1)
  }else trade([null,'food','tonic','hat.topper','wood'][c.role])
 }
 w.time=1510
 const outside=point(t,l,0,entry+.32),door=point(t,l,0,entry+.18)
 assert.ok(!walkable(atlas,outside,door.x,door.z,w.province))
 assert.ok(walkable(atlas,q,door.x,door.z,w.province))
 assert.ok(!castPeople(world,q,6).some(o=>o.key===s.counters[0].key))
})

test('only a working counter gets a shop sign on the railway streets',async()=>{
 const {stationBlocks}=await import('../src/portsCitiesStreet.js')
 const {Mason}=await import('../src/portsMason.js')
 for(const s of cities)if(s.rails||s.fork)for(const b of s.street)if(b.bay){
  const signs=[]
  Array.from(stationBlocks(new Mason(),s,{stock:true,lots:[b]},(f,i)=>signs.push(i)))
  if(b.store)assert.ok(signs.includes(b.store.shop.sign),b.id)
  else if(!b.trade)assert.deepEqual(signs,[],b.id)
 }
})
