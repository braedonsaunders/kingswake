import {trades} from '../shared/trades.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from './sailors.js'
import {district} from '../shared/streets.js'
import {rounds,way} from '../shared/rounds.js'
import {walkable} from '../shared/lakeside.js'
import {shopPoint,openShop,cost,buyingPrice,remaining} from '../shared/shops.js'
import {guns,gunGoods} from '../shared/arms.js'
import {arms,expendables} from '../shared/weapons.js'
import {books} from '../server/shops.js'
import {give} from '../server/goods.js'
import {vendorsOf} from '../shared/citizens.js'

const world=new World(undefined,()=>{}),a=world.atlas,towns=a.ports.map(p=>district(a,p))
const point=(d,l,x,z)=>{
 const q=shopPoint(l,x,z)
 return {...d.world(q.x,q.z),y:l.y,yaw:d.yaw-l.a,pitch:0,steps:0}
}
test('from the landing to every shop counter, with room for a customer',()=>{
 assert.equal(towns.length,19)
 world.w.time=700
 const keepers=new Set(),stock=new Set()
 for(const d of towns){
  const types=['cloth','general','gun']
  if(['oak','crown','powder'].includes(d.port.id))types.push('hardware')
  types.push(...(trades[d.port.id]||[]).map(t=>t[1]))
  types.sort()
  assert.deepEqual(d.shops.map(l=>l.shop.kind).sort(),types)
  const r=rounds(d)
  for(const l of d.shops){
   const s=l.shop,target=r.ok.find(q=>q.shop===s.id)
   assert.ok(target&&way(r.map,{x:0,z:2},target),s.id)
   for(const c of s.counters){
    keepers.add(c.keeper.name)
    assert.ok(c.keeper.lines.length>=12)
   }
   for(const o of s.list)stock.add(o.k)
   let q=point(d,l,0,l.d/2+.82)
   for(let z=l.d/2+.72;z>s.counters[0].z+.84;z-=.1){
    const to=point(d,l,0,z)
    assert.ok(walkable(a,q,to.x,to.z,world.w.province),s.id+' '+z)
    Object.assign(q,to)
   }
  }
 }
 assert.equal(keepers.size,79+Object.values(trades).flat().length)
 for(const k of [...Object.keys({...guns,...gunGoods,...arms,...expendables}),'bow','steel','sword','axe','bayonet'])assert.equal(stock.has(k),!['repeater','rifle','scalebuckler','hawkfeather'].includes(k),k)
})
test('catch can go straight from the landing to the slab without changing witness keys',()=>{
 for(const [id,index,name] of [['salt',12,'Gilles Bisson'],['tarn',11,'Sses Pike']]){
  const town=towns.find(d=>d.port.id===id),lot=town.shops.find(l=>l.shop.kind==='market')
  const vendor=vendorsOf(town)[index]
  assert.equal(vendor.keeper.name,name)
  assert.equal(vendor.shop,lot.shop.id)
  assert.equal(lot.a,0)
  assert.equal(lot.y,town.quay)
  const pier=town.piers.find(p=>p.x<0&&p.back===8),start=town.world(pier.x,pier.back)
  const q={...start,y:town.quay},c=lot.shop.counters[0],end=point(town,lot,c.x,c.z+1.25)
  for(let i=1;i<=100;i++){
   const x=start.x+(end.x-start.x)*i/100,z=start.z+(end.z-start.z)*i/100
   assert.ok(walkable(a,q,x,z,world.w.province)&&!q.swim,id)
   q.x=x;q.z=z
  }
 }
})
test('old fish market saves keep the till and put customers clear of the new walls',()=>{
 const game=new World(null,()=>{})
 game.w.time=700
 for(const id of ['salt','tarn']){
  const town=towns.find(d=>d.port.id===id),old=town.lots.find(l=>l.row==='L1')
  const p=game.add(id,'Marin')
  p.travel=point(town,old,0,1.4)
  p.district=id
  const market=town.shops.find(l=>l.shop.kind==='market').shop
  p.waypoint={...town.world(old.x,old.z),name:market.name}
  books(game.w,market).gold=76
 }
 const lake=JSON.parse(JSON.stringify(game.save()))
 for(const id of ['salt','tarn'])lake.towns[id][2]=3
 const saved=new World(lake)
 for(const id of ['salt','tarn']){
  const town=towns.find(d=>d.port.id===id),q=saved.people[id].travel
  assert.ok(!town.blocked(q.x,q.z))
  const market=town.shops.find(l=>l.shop.kind==='market')
  assert.deepEqual(saved.people[id].waypoint,{...town.world(market.x,market.z),name:market.shop.name})
  assert.equal(saved.w.shops[id+'.market'].gold,76)
 }
})
const d=towns[0],l=d.shops.find(l=>l.shop.kind==='gun'),s=l.shop,c=s.counters[0]
function visit(p){
 p.travel=point(d,l,c.x,c.z+1.3)
 world.w.time=700
 return (op,k,extra={})=>world.action(p,{type:'shop',id:s.id,op,k,gold:-999,...extra})
}
test('purse and till balance through purchases, returns, repairs, refusals and saves',()=>{
 const p=world.add('iris','Iris'),act=visit(p),book=books(world.w,s),o=s.list.find(o=>o.k==='ammo')
 give(p,{gold:400})
 const total=p.gold+book.gold
 act('buy','musket')
 assert.ok(!p.gear.musket)
 for(const id of ['lamp','cairn']){
  const forge=towns.find(t=>t.port.id===id),lot=forge.shops.find(l=>l.shop.kind==='gun'),smith=lot.shop.counters[0]
  p.travel=point(forge,lot,smith.x,smith.z+1.3)
  world.action(p,{type:'shop',id:lot.shop.id,op:'hello'})
  assert.ok(!world.w.workshop.blackPowder)
 }
 visit(p)
 act('buy','musket')
 assert.ok(!p.gear.musket)
 world.w.workshop.blackPowder=true
 act('buy','musket')
 assert.equal(p.gear.musket,8)
 const paid=p.gold
 act('buy','musket')
 assert.equal(p.gold,paid)
 p.condition={musket:22}
 act('repair','musket')
 assert.equal(p.condition.musket,100)
 act('buy','ammo')
 assert.equal(p.goods.ammo,6)
 assert.equal(p.gold,paid-3-cost(s,o))
 act('sell','ammo')
 assert.equal(p.goods.ammo,0)
 const money=p.gold
 act('sell','ammo')
 assert.equal(p.gold,money)
 const stock=remaining(world.w,s,o)
 for(let i=0;i<stock+2;i++)act('buy','ammo')
 assert.equal(p.goods.ammo,stock*6)
 assert.equal(remaining(world.w,s,o),0)
 assert.equal(total,p.gold+book.gold)
 const saved=new World(JSON.parse(JSON.stringify(world.save())))
 assert.equal(saved.people.iris.gold+saved.w.shops[s.id].gold,total)
 assert.equal(remaining(saved.w,s,o),0)
})
test('multi-lot buy, multi-lot sell and sell-all keep purse, till and stock exact',()=>{
 const game=new World(null,()=>{}),p=game.add('lots','Bram')
 game.w.time=700
 const town=district(game.atlas,game.atlas.ports[0]),lot=town.shops.find(l=>l.shop.kind==='gun'),shop=lot.shop,book=books(game.w,shop)
 const c0=shop.counters[0],o=shop.list.find(o=>o.k==='ammo')
 p.travel=point(town,lot,c0.x,c0.z+1.3)
 give(p,{gold:300})
 const total=p.gold+book.gold,beforeStock=remaining(game.w,shop,o),price=cost(shop,o),bid=buyingPrice(shop,o)
 game.action(p,{type:'shop',id:shop.id,op:'buy',k:'ammo',lots:4})
 assert.equal(p.goods.ammo,24)
 assert.equal(remaining(game.w,shop,o),beforeStock-4)
 assert.equal(p.gold,300-price*4)
 game.action(p,{type:'shop',id:shop.id,op:'sell',k:'ammo',lots:2})
 assert.equal(p.goods.ammo,12)
 assert.equal(remaining(game.w,shop,o),beforeStock-2)
 assert.equal(p.gold,300-price*4+bid*2)
 game.action(p,{type:'shop',id:shop.id,op:'sell',k:'ammo',all:true})
 assert.equal(p.goods.ammo,0)
 assert.equal(remaining(game.w,shop,o),beforeStock)
 assert.equal(p.gold+book.gold,total)
 // Sell-all stops at what the till can pay.
 give(p,{ammo:30})
 book.gold=bid*2
 const purseBefore=p.gold
 game.action(p,{type:'shop',id:shop.id,op:'sell',k:'ammo',all:true})
 assert.equal(p.goods.ammo,18)
 assert.equal(book.gold,0)
 assert.equal(p.gold,purseBefore+bid*2)
})
test('closed doors stop entry and trading, never an exit',()=>{
 const p=world.add('reed','Reed'),act=visit(p)
 give(p,{gold:100})
 for(const t of [0,79,1480,2399]){
  world.w.time=t
  assert.ok(!openShop(world.w,s))
  act('buy','pistol')
  assert.equal(p.gold,100)
  const step=l.d/2,out=point(d,l,0,step+.32),door=point(d,l,0,step+.18)
  assert.ok(!walkable(a,out,door.x,door.z,world.w.province))
  assert.ok(!walkable(a,out,door.x,door.z,Object.create(world.w.province)))
  assert.ok(walkable(a,door,out.x,out.z,world.w.province))
 }
 world.w.time=80
 p.travel=point(d,l,0,l.d/2+1)
 act('buy','pistol')
 assert.equal(p.gold,100)
})
test('supplies, tackle and the druggist share one till',async()=>{
 const {treat}=await import('../server/medicine.js'),{walkingFactor}=await import('../shared/medicine.js')
 const lot=d.shops.find(l=>l.shop.kind==='general'),store=lot.shop,b=books(world.w,store)
 const p=world.add('store','Annie'),buy=(k,op='buy')=>world.action(p,{type:'shop',op,id:store.id,k})
 p.travel=point(d,lot,0,store.counters[0].z+1.2)
 buy('bannock')
 assert.equal(p.goods.bannock,0)
 give(p,{gold:100,fish:3,furs:1})
 const coins=b.gold+p.gold
 for(const k of ['bannock','tonic','laudanum','yarrow','spoon','rope'])buy(k)
 assert.equal(p.goods.bannock,1)
 assert.equal(p.goods.yarrow,3)
 assert.ok(p.angling.spoon&&p.angling.rope)
 const cash=p.gold
 buy('rope')
 assert.equal(p.gold,cash)
 for(const k of ['fish','furs','yarrow'])buy(k,'sell')
 assert.equal(p.gold,cash+3)
 assert.equal(p.goods.yarrow,0)
 assert.equal(p.goods.fish,0)
 p.stamina=7
 p.hp=10
 treat(world,p,'tonic')
 treat(world,p,'laudanum')
 assert.equal(p.stamina,67)
 assert.equal(p.heal.left,80)
 assert.ok(walkingFactor(p)<1)
 assert.equal(b.gold+p.gold,coins)
 const saved=new World(JSON.parse(JSON.stringify(world.save())))
 assert.ok(saved.people.store.angling.rope)
 assert.equal(saved.people.store.guards.drowsy,45)
})
test('every garment fits somebody, and the mirror keeps their original belongings',async()=>{
 const {wardrobe,hats,lookOf}=await import('../shared/looks.js'),{armour,wearing}=await import('../shared/armour.js')
 const {tryOn}=await import('../shared/shops.js'),stock=new Set()
 const p=world.add('cloth','Kit'),other={look:{...lookOf(p),sex:'w',face:'w04'}}
 const stores=towns.map(t=>t.shops.find(l=>l.shop.kind==='cloth').shop)
 for(const s of stores){
  for(const o of s.list){
   if(o.k==='cloth'){
    assert.equal(s.id,'powder.cloth')
    assert.equal(o.section,'Cloth by the yard')
    continue
   }
   if(o.k.startsWith('lined.'))assert.ok(o.tint,o.k)
   assert.ok(tryOn(p,o)||tryOn(other,o),o.k)
   stock.add(o.k)
  }
 }
 for(const [k,w] of Object.entries(wardrobe))if(!w.arms)assert.ok(stock.has('wear.'+k),k)
 for(const hat of hats)assert.ok(stock.has('hat.'+hat),hat)
 for(const [k,tint] of Object.entries({deux:0xaba08e,vieux:0x286759,glasshouse:0x682e49,bellows:0x516038})){
  const lined=stores.flatMap(s=>s.list).filter(o=>o.k==='lined.'+k)
  assert.equal(lined.length,1)
  assert.equal(lined[0].tint,tint)
 }
 for(const [k,a] of Object.entries(armour))if(!a.free)assert.equal(stock.has(k),!['repeater','rifle','scalebuckler'].includes(k),k)
 const lot=d.shops.find(l=>l.shop.kind==='cloth'),store=lot.shop,b=books(world.w,store)
 const buy=k=>world.action(p,{type:'shop',op:'buy',id:store.id,k})
 p.travel=point(d,lot,0,store.counters[0].z+1.4)
 give(p,{gold:90})
 const total=p.gold+b.gold,old=JSON.stringify(p)
 assert.ok(tryOn(p,store.list[0]).look.wear.includes('cloak'))
 assert.equal(JSON.stringify(p),old)
 buy(store.list[0].k)
 assert.equal(wearing(p).warm,24)
 buy('furCoat')
 assert.equal(p.worn.body,'furCoat')
 assert.equal(wearing(p).warm,45)
 buy('wear.tunic')
 assert.ok(p.look.wear.includes('tunic'))
 const balance=p.gold
 buy('wear.shirt')
 assert.equal(p.gold,balance)
 assert.ok(p.look.wear.includes('shirt')&&p.gear.furCoat)
 assert.equal(total,p.gold+b.gold)
 const saved=new World(JSON.parse(JSON.stringify(world.save())))
 assert.ok(saved.people.cloth.closet['wear.tunic'])
})
test('a loaded gun trained on a keeper raises the watch and shuts the shop for a day',()=>{
 for(const kind of ['general','gun']){
  const game=new World(null,()=>{}),w=game.w,p=game.add('outlaw','Joe')
  const town=district(game.atlas,game.atlas.ports[0]),lot=town.shops.find(l=>l.shop.kind===kind),shop=lot.shop,keeper=shop.counters[0]
  w.time=500
  const b=books(w,shop),total=b.gold+p.gold
  p.travel=point(town,lot,keeper.x,keeper.z+1.55)
  p.gear.pistol=1
  p.tool='pistol'
  p.loaded={pistol:0}
  const rob=()=>game.action(p,{type:'shop',op:'rob',id:shop.id,role:2})
  p.aim=true
  rob()
  assert.ok(openShop(w,shop))
  p.loaded.pistol=2
  p.travel.yaw+=Math.PI
  rob()
  assert.ok(openShop(w,shop))
  p.travel.yaw-=Math.PI
  p.aim=false
  rob()
  assert.ok(openShop(w,shop))
  p.aim=true
  rob()
  assert.equal(p.justice?.charge,'robbery',kind)
  assert.ok(p.justice.level>=2&&p.justice.pursuit)
  assert.ok(!openShop(w,shop))
  assert.equal(b.until,2900)
  rob()
  for(let i=0;i<24;i++)game.tick()
  assert.equal(p.gold+b.gold,total)
  if(keeper.armed){
   assert.ok(p.hp<100)
   assert.equal(p.gold,0)
  }else{
   assert.equal(p.gold,total)
   assert.equal(b.gold,0)
  }
  const saved=new World(JSON.parse(JSON.stringify(game.save())))
  saved.w.time=2899
  assert.ok(!openShop(saved.w,shop))
  saved.w.time++
  assert.ok(openShop(saved.w,shop))
  assert.equal(books(saved.w,shop).gold,b.gold)
 }
})
test('a traveller can pay for every weapon and ammunition bundle, and for building supplies',()=>{
 const game=new World(null,()=>{}),p=game.add('gear','Eli')
 game.w.time=700
 game.w.workshop.blackPowder=true
 give(p,{gold:1800})
 // Their starter tools are already in a chest.
 p.issued={}
 const port=game.atlas.ports.find(t=>t.id==='crown'),town=district(game.atlas,port)
 for(const kind of ['gun','hardware']){
  const lot=town.shops.find(l=>l.shop.kind===kind),shop=lot.shop,b=books(game.w,shop)
  const c=shop.counters[0]
  p.travel=point(town,lot,c.x,c.z+1.7)
  const total=p.gold+b.gold
  for(const o of shop.list){
   const cash=p.gold
   game.action(p,{type:'shop',op:'buy',id:shop.id,k:o.k})
   assert.equal(p.gold,cash-cost(shop,o),o.k)
   assert.ok(p.gear[o.k]||p.goods[o.k]>=(o.qty||1),o.k)
  }
  assert.equal(p.gold+b.gold,total)
 }
})
test('a pre-shop save retains gear, pack, purse and held stock',()=>{
 const game=new World(null,()=>{}),p=game.add('old','Fran')
 give(p,{gold:31,food:4,cloth:7})
 p.gear.rifle=2
 p.condition={rifle:54}
 p.held.surgeon=3
 const file=JSON.parse(JSON.stringify(game.save()))
 for(const k of ['tonic','laudanum']){
  delete file.people.old.goods[k]
  delete file.people.old.held[k]
 }
 delete file.w.shops
 const loaded=new World(file),old=loaded.people.old
 assert.equal(old.gold,p.gold)
 assert.deepEqual(old.goods,p.goods)
 assert.deepEqual(old.held,p.held)
 assert.deepEqual(old.gear,p.gear)
 assert.equal(old.condition.rifle,54)
})

test('only the two dwarf forges take wagon orders, paid at the counter and delivered outside the gate',()=>{
 const p=world.add('smith','Smith')
 world.w.time=700
 const orders=[]
 for(const town of towns){
  const l=town.shops.find(l=>l.shop.kind==='general'),s=l.shop,c=s.counters[0]
  p.travel=point(town,l,c.x,c.z+1.3)
  const order=()=>world.action(p,{type:'shop',id:s.id,op:'buy',k:'wagon',role:1})
  p.ship.hull='swift';p.gold=1000;order();assert.equal(p.gold,1000)
  p.ship.hull='liner';p.gold=1;order();assert.equal(p.gold,1)
  p.gold=1000;order()
  if(p.gold===1000)continue
  orders.push(town.port.id)
  const v=world.w.province.vehicles[world.w.serial]
  assert.equal(v.owner,p.id)
  assert.equal(v.kind,'wagon')
  assert.equal(v.cost,1000-p.gold)
  assert.ok(v.cost>600&&v.y>0)
 }
 assert.deepEqual(orders.sort(),['cairn','lamp'])
})

test('Lothalen sells an upgrade for a plain bow and supplies for the woods and the ship',()=>{
 const game=new World(),p=game.add('oak','Leaf')
 game.w.time=700;p.gold=220;p.gear.bow=1
 const town=district(game.atlas,game.atlas.ports.find(o=>o.id==='bell'))
 for(const k of ['bow','ribs','thornward']){
  const l=town.shops.find(l=>l.shop.list.some(o=>o.k===k)),s=l.shop,c=s.counters[0]
  p.travel=point(town,l,c.x,c.z+1.7)
  game.action(p,{type:'shop',op:'buy',k,id:s.id})
  if(k==='bow')assert.ok(p.gear.bow===7&&p.elfbow)
  else assert.equal(p.goods[k],1)
 }
})

test('every new counter trades real cargo, a regional pack and its own services',()=>{
 const game=new World(),p=game.add('new','Nell'),w=game.w
 w.time=600
 for(const t of towns)for(const l of t.shops){
  const s=l.shop
  if(!s.people)continue
  const c=s.counters[0]
  assert.ok(c.keeper.voice,s.id)
  p.travel=point(t,l,c.x,c.z+1.25)
  p.gold=5000
  const act=(o,op='buy')=>game.action(p,{type:'shop',id:s.id,op,k:o.k,lots:1})
  for(const o of s.list){
   assert.ok(o.desc||o.goods,s.id+' '+o.k)
   if(o.heal){
    p.hp=60
    act(o)
    assert.equal(p.hp,60)
    w.province.jobs.changes['deux-boot']={place:'crown',keep:'tub'}
   }
   const was=p.gold,left=remaining(w,s,o),old={...p.goods}
   act(o)
   assert.equal(p.gold,was-cost(s,o),s.id+' '+o.k)
   assert.equal(remaining(w,s,o),left-1)
   if(o.heal)assert.equal(p.hp,85)
   else if(o.horse){
    const horse=w.province.vehicles[w.serial]
    assert.equal(horse.kind,'horse')
    assert.equal(horse.owner,p.id)
    assert.equal(p.waypoint.x,horse.x)
   }else if(o.chart)assert.equal(p.waypoint.x,o.chart.x)
   else for(const [k,n] of Object.entries(o.goods||{[o.k]:o.qty||1})){
    assert.equal(p.goods[k],(old[k]||0)+n,s.id+' '+k)
    p.goods[k]=0
   }
  }
 }
})

test('the six back street floors clear the land from end to end',()=>{
 let n=0
 for(const t of towns)for(const l of t.shops)if(l.sill!=null){
  n++
  for(let x=-l.w/2;x<=l.w/2;x+=.25)for(let z=-l.d/2;z<=l.d/2;z+=.25){
   const q=shopPoint(l,x,z)
   assert.ok(t.height(q.x,q.z)<l.y,l.shop.id)
  }
 }
 assert.equal(n,6)
})
