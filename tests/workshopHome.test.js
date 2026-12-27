import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../server/world.js'
import {at} from '../shared/foundation.js'
import {comfort,firstSpace,furniture,furnitureCollision,learned,placementError,recipes,tech} from '../shared/workshop.js'

function start(province=false){
 const g=new World(),p=g.add('one','Pine'),peer=g.add('two','Alder')
 const b={x:2,z:32,y:2,kind:province?'deck':'cottage',id:++g.w.serial,owner:p.id,done:true,r:1}
 const pos={x:b.x,y:b.y,z:b.z}
 if(province){p.travel={...pos};peer.travel={...pos}}
 else{Object.assign(p,pos);Object.assign(peer,pos)}
 const w=g.w,ws=w.workshop
 ;(province?w.province:w).builds.push(b)
 const act=(op,kind,props={},user=p)=>g.action(user,{type:'workshop',op,base:b.id,kind,...props})
 const place=(kind,source='make')=>act('place',kind,{source,...firstSpace(b,kind,[p.travel||p,peer.travel||peer])})
 return {g,w,ws,p,b,act,place,peer}
}
for(const province of [false,true])test('Crew placement, crafting, moving and storage persist on '+(province?'province deck':'hearth hall'),()=>{
 const {g,w,p,b,act,place,peer,ws}=start(province)
 Object.assign(w.stock,{wood:5,stone:1})
 place('table')
 assert.equal(w.stock.wood,3)
 const f=b.furniture[0],id=f.id
 assert.equal(furnitureCollision(b,f.x,b.y,f.z),true)
 assert.equal(furnitureCollision(b,f.x,b.y+2.75,f.z),false)
 assert.equal(furnitureCollision(b,f.x,b.y-2,f.z),false)
 act('craft','pins',{id},peer)
 assert.equal(ws.parts.peg,3)
 act('study','join')
 act('study','join',{},peer)
 assert.equal(ws.parts.peg,1)
 act('craft','haft',{id},peer)
 assert.ok(peer.gear.axe&&!p.gear.axe)
 act('move',null,{...f,r:(f.r+2)%4})
 assert.equal(f.rev,1)
 act('store',null,{id,rev:0},peer)
 assert.equal(b.furniture.length,1)
 act('store',null,{id,rev:1},peer)
 assert.equal(ws.stores.table,1)
 assert.equal(b.furniture.length,0)
 place('table','stores')
 assert.equal(ws.stores.table,0)
 place('lamp','stores')
 assert.equal(b.furniture.length,1)
 const loaded=new World(JSON.parse(JSON.stringify(g.save())))
 assert.deepEqual(loaded.w.workshop,ws)
 assert.equal(loaded.add('two','Alder').gear.axe,true)
 assert.deepEqual((province?loaded.w.province:loaded.w).builds[0].furniture,b.furniture)
})
test('Authoritative bounds, region, reach, purchase totals and recipe access',()=>{
 const {w,p,act,b,ws,place}=start()
 Object.assign(w.stock,{gold:4,wood:2,stone:2})
 const safe={...firstSpace(b,'table',[p]),source:'buy'}
 for(const invalid of [{x:b.x,z:b.z},{x:NaN},{x:'1'},{z:Infinity},{r:-1},{r:0.4},{r:4},{source:'free'},{kind:'bench'},{kind:'__proto__'},{kind:['table']},{base:null},{x:b.x+3}])act('place','table',{...safe,...invalid})
 assert.ok(!b.furniture)
 for(const change of [{travel:{...p}},{y:6},{boat:true},{z:88},{hp:0}]){
  const old={...p}
  act('place','table',safe,{...p,...change})
  Object.assign(p,change)
  act('place','table',safe)
  Object.assign(p,old,{travel:null})
 }
 assert.ok(!b.furniture)
 act('place','table',{...safe,price:0,cost:{}})
 assert.equal(w.stock.gold,0)
 const id=b.furniture[0].id
 act('place','table',{...safe,source:'make',id})
 place('lamp','buy')
 act('craft','cast',{id})
 act('craft','haft',{id})
 act('study','arms')
 assert.equal(w.stock.wood,2)
 assert.equal(b.furniture.length,1)
 assert.deepEqual(ws.parts,{})
 assert.deepEqual(ws.known,{})
 assert.ok(!p.gear.axe)
 p.x+=3
 act('craft','pins',{id})
 assert.equal(w.stock.wood,2)
})
test('Every trade reachable from raw goods on one small deck, including master temper',()=>{
 const {g,w,p,act,b,ws,place,peer}=start(true)
 for(const k in w.stock)w.stock[k]=100
 Object.assign(p.travel,at(b,0,.83));Object.assign(peer.travel,p.travel)
 let station
 const put=k=>{
  if(station)act('store',null,{id:station.id,rev:0})
  place(k,ws.stores[k]?'stores':'make')
  station=b.furniture[0]
  assert.equal(station?.kind,k)
 }
 const make=(k,n=1)=>{
  const name=recipes[k][0]
  if(name!==station?.kind)put(name)
  for(let i=0;i<n;i++)act('craft',k,{id:station.id})
  assert.ok(ws.made[k]>=n,k)
 }
 make('pins',12)
 for(const k of ['fire','salt','join','fibre','herb'])act('study',k)
 make('cast',8);make('spin',6);make('extract',6)
 for(const k of ['forge','arms','letters','tonic'])act('study',k)
 make('ink',3);make('maps')
 act('study','master')
 assert.ok(Object.keys(tech).every(k=>learned(ws,k)))
 make('arsenal')
 assert.equal(p.workshop.edge,735)
 assert.equal(p.workshop.tools,735)
 assert.equal(peer.workshop,undefined)
 for(const id of ['bow','sword','mail','borer','wraps','preserve','fuel','treaty'])make(id)
 assert.ok(p.gear.bow&&p.gear.steel&&p.gear.coat&&p.gear.drill)
 assert.equal(p.pack.dressing,4)
 assert.equal(w.stock.gold,110)
 const loaded=new World(JSON.parse(JSON.stringify(g.save())))
 assert.equal(loaded.add('one','Pine').workshop.edge,735)
})
test('All designs fit on rotated floors, hearth, stairs and entrance stay clear, carpets layer',()=>{
 for(const venue of [false,true]){
  const {b}=start(venue)
  for(b.r=0;b.r<4;b.r++){
   for(const k of Object.keys(furniture))assert.equal(placementError(b,firstSpace(b,k,[])),'',k)
   if(!venue){
    for(const [x,z] of [[0,1.7],[1.6,-1]])assert.ok(placementError(b,{kind:'stool',r:0,...at(b,x,z)}))
   }else{
    b.joinery={loft:{kind:'stairs',r:0}}
    assert.match(placementError(b,{kind:'lamp',r:0,...at(b,-.6,0)}),/stairs/)
    delete b.joinery
   }
  }
 }
 const {b}=start()
 b.furniture=[{kind:'runner',x:b.x,z:b.z,r:0,id:2}]
 assert.ok(!furnitureCollision(b,b.x,b.y,b.z))
 assert.equal(placementError(b,{kind:'lamp',x:b.x,z:b.z,r:0}),'')
 assert.ok(placementError(b,{kind:'runner',x:b.x,z:b.z,r:0}))
})
test('Rest and comfort bonuses apply per person and per distinct design',()=>{
 const {w,p,act,place,b,peer}=start()
 Object.assign(w.stock,{wood:10,food:4,stone:3})
 place('cot');place('lamp');place('lamp')
 assert.equal(b.furniture.length,3)
 assert.equal(comfort(b),2)
 p.hp=peer.hp=10
 const {id}=b.furniture[0]
 act('craft','rest',{id})
 act('craft','rest',{id})
 act('craft','rest',{id},peer)
 assert.equal(p.hp,50)
 assert.equal(peer.hp,50)
 assert.equal(p.fed,120)
 w.time=61
 act('craft','rest',{id})
 assert.equal(p.hp,90)
})
test('Stored furniture crosses shores once and protected foundations survive salvage',()=>{
 const {g,w,b,p,peer,act,place,ws}=start()
 Object.assign(w.stock,{gold:4,wood:1})
 place('table','buy')
 const f=b.furniture[0]
 const deck={id:++w.serial,kind:'deck',r:0,x:-20992,z:373,y:4.13,owner:peer.id,done:true}
 w.province.builds.push(deck)
 peer.travel={x:deck.x,z:deck.z+.8,y:deck.y}
 act('craft','pins',{id:f.id},peer)
 assert.equal(ws.parts.peg,undefined)
 p.x+=4
 g.action(p,{type:'salvage',id:b.id})
 assert.equal(w.builds[0],b)
 act('store',null,{id:f.id,rev:0})
 const props={base:deck.id,source:'stores',...firstSpace(deck,'table',[peer.travel])}
 act('place','table',props,peer)
 act('place','table',{...props,z:props.z+1},peer)
 assert.equal(deck.furniture.length,1)
 assert.equal(ws.stores.table,0)
 act('craft','pins',{base:deck.id,id:deck.furniture[0].id},peer)
 assert.equal(ws.parts.peg,3)
 act('study','join')
 assert.equal(ws.known.join,true)
 assert.equal(ws.parts.peg,1)
})
test('Materials and pack limits stay atomic for repeated requests',()=>{
 const {p,w,b,place,act,ws}=start()
 Object.assign(w.stock,{wood:4,stone:2,food:8})
 place('table')
 const {id}=b.furniture[0]
 p.pack.dressing=23
 const before={...w.stock}
 act('craft','bandage',{id})
 assert.deepEqual(w.stock,before)
 assert.equal(ws.made.bandage,undefined)
 p.pack.dressing=22
 act('craft','bandage',{id})
 act('craft','bandage',{id})
 assert.equal(p.pack.dressing,24)
 assert.equal(ws.made.bandage,1)
 assert.equal(w.stock.wood,before.wood-1)
 assert.equal(w.stock.food,before.food-1)
})
test('A shut modular door blocks station use from the other side',()=>{
 const {p,peer,w,b,place,act,ws}=start(true)
 Object.assign(w.stock,{wood:3,stone:2})
 Object.assign(p.travel,at(b,0,1.68))
 Object.assign(peer.travel,p.travel)
 place('table')
 const f=b.furniture[0]
 Object.assign(f,at(b,0,.45))
 b.joinery={e00:{kind:'door',open:false}}
 act('craft','pins',{id:f.id})
 assert.equal(ws.parts.peg,undefined)
 b.joinery.e00.open=true
 act('craft','pins',{id:f.id})
 assert.equal(ws.parts.peg,3)
})
