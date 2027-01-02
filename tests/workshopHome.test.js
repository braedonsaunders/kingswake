import {choose,setRank} from '../shared/growth.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {recipes as armoury,armour,makes,bodyPlaces} from '../shared/armour.js'
import {World} from './sailors.js'
import {at} from '../shared/foundation.js'
import {comfort,firstSpace,furniture,furnitureCollision,learned,placementError,recipes,tech} from '../shared/workshop.js'

function start(kind='cottage'){
 const g=new World(),p=g.add('one','Pine'),peer=g.add('two','Alder')
 const b={x:-21000,z:383,y:4,kind,id:++g.w.serial,owner:p.id,done:true,r:1}
 const pos={x:b.x,y:b.y,z:b.z}
 p.travel={...pos};peer.travel={...pos}
 const w=g.w,ws=w.workshop
 w.province.builds.push(b)
 const act=(op,kind,props={},user=p)=>g.action(user,{type:'workshop',op,base:b.id,kind,...props})
 const place=(kind,source='make')=>act('place',kind,{source,...firstSpace(b,kind,[p.travel,peer.travel])})
 return {g,w,ws,p,b,act,place,peer}
}
for(const kind of ['cottage','deck'])test('Crew placement, crafting, moving and storage persist on a '+kind,()=>{
 const {g,w,p,b,act,place,peer,ws}=start(kind)
 Object.assign(p.goods,{wood:5,stone:1})
 place('table')
 assert.equal(p.goods.wood,3)
 const f=b.furniture[0],id=f.id
 assert.equal(furnitureCollision(b,f.x,b.y,f.z),true)
 assert.equal(furnitureCollision(b,f.x,b.y+2.75,f.z),false)
 assert.equal(furnitureCollision(b,f.x,b.y-2,f.z),false)
 act('craft','pins',{id},peer)
 assert.equal(peer.goods.peg,0)
 Object.assign(peer.goods,{wood:3})
 act('craft','pins',{id},peer)
 assert.equal(peer.goods.peg,3)
 act('craft','pins',{id})
 assert.equal(p.goods.peg,3)
 act('study','join')
 act('study','join',{},peer)
 assert.equal(p.goods.peg,1)
 act('craft','haft',{id},peer)
 assert.ok(peer.gear.axe&&!p.gear.axe)
 act('move',null,{...f,r:(f.r+2)%4})
 assert.equal(f.rev,1)
 act('store',null,{id,rev:0},peer)
 assert.equal(b.furniture.length,1)
 act('store',null,{id,rev:1},peer)
 assert.equal(b.furniture.length,1)
 act('store',null,{id,rev:1})
 assert.equal(p.stores.table,1)
 assert.equal(b.furniture.length,0)
 place('table','stores')
 assert.equal(p.stores.table,0)
 place('lamp','stores')
 assert.equal(b.furniture.length,1)
 const loaded=new World(JSON.parse(JSON.stringify(g.save())))
 assert.deepEqual(loaded.w.workshop,ws)
 assert.equal(loaded.add('two','Alder').gear.axe,true)
 assert.deepEqual(loaded.w.province.builds[0].furniture,b.furniture)
})
test('Authoritative bounds, region, reach, purchase totals and recipe access',()=>{
 const {w,p,act,b,ws,place}=start()
 p.gold=4;Object.assign(p.goods,{wood:2,stone:2})
 const safe={...firstSpace(b,'table',[p.travel]),source:'buy'}
 for(const invalid of [{x:b.x,z:b.z},{x:NaN},{x:'1'},{z:Infinity},{r:-1},{r:0.4},{r:4},{source:'free'},{kind:'bench'},{kind:'__proto__'},{kind:['table']},{base:null},{x:b.x+3}])act('place','table',{...safe,...invalid})
 assert.ok(!b.furniture)
 for(const change of [{y:9},{z:440},{x:-20950}]){
  const old={...p.travel}
  Object.assign(p.travel,change)
  act('place','table',safe)
  Object.assign(p.travel,old)
 }
 p.hp=0;act('place','table',safe);p.hp=100
 const q=p.travel;p.travel=null;act('place','table',safe);p.travel=q
 assert.ok(!b.furniture)
 act('place','table',{...safe,price:0,cost:{}})
 assert.equal(p.gold,0)
 const id=b.furniture[0].id
 act('place','table',{...safe,source:'make',id})
 place('lamp','buy')
 act('craft','cast',{id})
 act('craft','haft',{id})
 act('study','arms')
 assert.equal(p.goods.wood,2)
 assert.equal(b.furniture.length,1)
 assert.equal(p.goods.peg,0)
 assert.deepEqual(ws.known,{})
 assert.ok(!p.gear.axe)
 p.travel.x+=3
 act('craft','pins',{id})
 assert.equal(p.goods.wood,2)
})
test('Every trade reachable from raw goods on one small deck, including master temper',()=>{
 const {g,w,p,act,b,ws,place,peer}=start('deck')
 // Start with the bulk ingredients in the same town store that production uses.
 p.gold=100
 const stock={...p.goods,metal1:80,wood1:80,cloth1:80,wood:160,food:80,stone:30,ore:90,furs:55,sugar:4,grain:4,gold:0}
 ;(w.province.holds??=[]).push({id:b.id,x:b.x,z:b.z,owner:p.id,grade:1})
 ;(w.province.hearths??={})[b.id]={stock,folk:[]}
 Object.assign(p.travel,at(b,0,.83));Object.assign(peer.travel,p.travel)
 let station
 const put=k=>{
  if(station)act('store',null,{id:station.id,rev:0})
  place(k,p.stores[k]?'stores':'make')
  station=b.furniture[0]
  assert.equal(station?.kind,k)
 }
 const make=(k,n=1)=>{
  const name=recipes[k][0]
  if(name!==station?.kind)put(name)
  for(let i=0;i<n;i++)act('craft',k,{id:station.id})
  assert.ok(ws.made[k]>=n,k)
 }
 make('pins',24)
 for(const k of ['fire','salt','join','fibre','herb','hides'])act('study',k)
 make('cast',40);make('spin',15);make('extract',6);make('tan',21)
 for(const k of ['traps','feasts'])act('study',k)
 for(const k of ['forge','arms','letters','tonic','flight'])act('study',k)
 make('ink',3);make('maps')
 act('study','master');act('study','locks')
 assert.ok(Object.keys(tech).every(k=>learned(ws,k)))
 make('arsenal')
 assert.equal(p.workshop.edge,735)
 assert.equal(p.workshop.tools,735)
 assert.equal(peer.workshop,undefined)
 for(const id of ['bow','sword','borer','wraps','preserve','fuel','treaty'])make(id)
 for(const id in armoury){
  if(makes[armour[id].make]?.issued){
   act('craft',id,{id:station.id});assert.ok(!p.gear[id],'the uniform must first be found or bought')
   continue
  }
  make(id);assert.equal(p.gear[id],1,id)
 }
 make('coat');assert.equal(p.gear.coat,1,'tier two needs bone and pelt')
 p.goods.metal2=2;p.goods.cloth2=1;make('coat');assert.equal(p.gear.coat,2);assert.equal(p.goods.metal2,0)
 // The first thing made for a place is put on, and nothing after it is.
 assert.deepEqual(p.worn,Object.fromEntries(bodyPlaces.concat('shield','cloak').map(at=>[at,Object.keys(armoury).find(k=>armour[k].at===at)])))
 assert.ok(p.gear.bow&&p.gear.steel&&p.gear.drill)
 assert.equal(p.goods.dressing,4)
 assert.equal(p.gold,110)
 make('parts',5);make('ammo')
 ws.blackPowder=true;Object.assign(stock,{metal8:6,wood8:3})
 for(const k of ['pistol','musket','scatter','bayonet']){make(k);assert.ok(p.gear[k])}
 assert.equal(p.goods.ammo,10);assert.equal(p.goods.gunparts+p.held.gunparts+p.ship.goods.gunparts,6)
 const loaded=new World(JSON.parse(JSON.stringify(g.save())))
 assert.equal(loaded.add('one','Pine').workshop.edge,735)
})
test('All designs fit on rotated floors, hearth, stairs and entrance stay clear, carpets layer',()=>{
 for(const kind of ['cottage','deck']){
  const {b}=start(kind)
  for(b.r=0;b.r<4;b.r++){
   for(const k of Object.keys(furniture))assert.equal(placementError(b,firstSpace(b,k,[])),'',k)
   if(kind==='cottage'){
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
 Object.assign(p.goods,{wood:10,food:4,stone:3})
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
 p.gold=4;Object.assign(p.goods,{wood:1})
 place('table','buy')
 const f=b.furniture[0]
 const deck={id:++w.serial,kind:'deck',r:0,x:-20992,z:373,y:4.13,owner:p.id,done:true}
 w.province.builds.push(deck)
 peer.travel={x:deck.x,z:deck.z+.8,y:deck.y}
 act('craft','pins',{id:f.id},peer)
 assert.equal(p.goods.peg,0)
 const q={...p.travel};p.travel.x+=4
 g.action(p,{type:'expedition',op:'salvage',id:b.id})
 assert.equal(w.province.builds[0],b)
 Object.assign(p.travel,q)
 act('store',null,{id:f.id,rev:0})
 const props={base:deck.id,source:'stores',...firstSpace(deck,'table',[peer.travel])}
 act('place','table',props,peer)
 assert.equal(deck.furniture,undefined)
 Object.assign(p.travel,peer.travel)
 act('place','table',props)
 act('place','table',{...props,z:props.z+1})
 assert.equal(deck.furniture.length,1)
 assert.equal(p.stores.table,0)
 act('craft','pins',{base:deck.id,id:deck.furniture[0].id})
 assert.equal(p.goods.peg,3)
 act('study','join',{base:deck.id})
 assert.equal(ws.known.join,true)
 assert.equal(p.goods.peg,1)
})
test('Supplies stack beyond the first square and spend the recipe only once per craft',()=>{
 const {p,b,place,act,ws}=start()
 Object.assign(p.goods,{wood:4,stone:2,food:8,dressing:23})
 place('table')
 const {id}=b.furniture[0],before={...p.goods}
 for(let i=0;i<3;i++)act('craft','bandage',{id})
 assert.equal(p.goods.dressing,27)
 assert.equal(ws.made.bandage,2)
 assert.equal(p.goods.wood,before.wood-2)
 assert.equal(p.goods.food,before.food-2)
})
test('A shut modular door blocks station use from the other side',()=>{
 const {p,peer,w,b,place,act,ws}=start('deck')
 Object.assign(p.goods,{wood:3,stone:2})
 Object.assign(p.travel,at(b,0,1.68))
 Object.assign(peer.travel,p.travel)
 place('table')
 const f=b.furniture[0]
 Object.assign(f,at(b,0,.45))
 b.joinery={e00:{kind:'door',open:false}}
 act('craft','pins',{id:f.id})
 assert.equal(p.goods.peg,0)
 b.joinery.e00.open=true
 act('craft','pins',{id:f.id})
 assert.equal(p.goods.peg,3)
})

test('the table, still and bench work the three gifts of an entling',()=>{
 for(const id of ['ribs','mixthornward','elfbow']){
  const {p,ws,act,place,b}=start()
  const [station,,,cost,key,n]=recipes[id]
  for(const k of Object.keys(tech))ws.known[k]=true
  Object.assign(p.goods,{wood:10,stone:10,ore:10,peg:10,bar:10,heartwood:5,resin:5,bark:5,gum:2})
  place(station)
  if(key==='bow')p.gear.bow=1
  const before={...p.goods}
  act('craft',id,{id:b.furniture[0].id})
  for(const k in cost)assert.equal(p.goods[k],before[k]-cost[k],id)
  if(key==='bow')assert.ok(p.elfbow&&p.gear.bow===7)
  else assert.equal(p.goods[key],before[key]+n)
 }
})

test('a Weaver stave takes the place of heartwood and resin at the bench',()=>{
 const {p,ws,act,place,b}=start()
 for(const k of Object.keys(tech))ws.known[k]=true
 Object.assign(p.goods,{wood:10,stone:10,ore:10,peg:10,bar:10,heartwood:0,resin:0,stave:2})
 place('bench')
 const pins=p.goods.peg
 p.gear.bow=1
 act('craft','elfbow',{id:b.furniture[0].id})
 assert.equal(p.goods.peg,pins-2)
 assert.equal(p.goods.stave,1)
 assert.ok(p.elfbow&&p.gear.bow===7)
})

test('the server spends only the two selected parts and rejects a repeated order',()=>{
 const {p,ws,place,b,act}=start()
 Object.assign(ws.known,{arms:true,forge:true})
 Object.assign(p.goods,{wood:20,peg:20,bar:20,stone:10,metal5:2,wood4:2,wood5:1})
 place('bench')
 const order={id:b.furniture[0].id,tier:5,binding:4}
 act('craft','greatsword',{...order,binding:3})
 assert.ok(!p.gear.greatsword)
 act('craft','greatsword',order)
 act('craft','greatsword',order)
 assert.equal(p.gear.greatsword,5)
 assert.deepEqual([p.goods.metal5,p.goods.wood4,p.goods.wood5],[1,1,1])
})
test('a bellows furnace pours a bar once and never strikes money',()=>{
 const {p,peer,ws,b,place,act}=start('deck')
 for(const k of Object.keys(tech))ws.known[k]=true
 p.travel.z+=.83;peer.travel.z=p.travel.z
 Object.assign(p.goods,{goldOre:3,silverOre:2,stone:8,wood:10})
 place('kiln')
 const id=b.furniture[0].id,coins=p.gold
 for(const key of ['pourGold','pourSilver','pourGold'])act('craft',key,{id})
 assert.equal(p.gold,coins)
 assert.equal(p.goods.goldOre+p.goods.silverOre,0)
 assert.ok(!p.gear.goldBar&&!p.gear.silverBar)
 assert.equal(p.goods.goldBar,1)
 assert.equal(p.goods.silverBar,1)
})

test('crafting choices return only the byproducts of paid work and hone the right equipment',()=>{
 for(const [id,bonus,count] of [['pins','cloth1',1],['cast','forgeCoal',1],['spin','dressing',1],['recast','peg',2],['parts','ammo',3],['mat','cloth',1],['sharpen'],['coat','dressing',1],['sword']]){
  const {p,ws,place,b,act,w}=start()
  for(const k of Object.keys(tech))ws.known[k]=true
  ws.blackPowder=true
  setRank(p,'crafting',95)
  choose(p,id==='spin'?'loomRag':'castCoal');choose(p,id==='mat'?'loomThread':'powderCase')
  Object.assign(p.goods,{wood:10,stone:10,peg:10,bar:10,cloth:4,ore:6,food:6,metal1:4,wood1:4,cloth1:4})
  if(id==='sword')delete p.gear.sword
  place(recipes[id][0])
  assert.ok(b.furniture?.length,id+" station")
  const before=p.goods[bonus]||0
  act('craft',id,{id:b.furniture[0].id})
  assert.equal(ws.made[id],1,id)
  if(bonus)assert.equal(p.goods[bonus],before+count,id)
  else assert.ok(p.workshop.edge>w.time,id)
 }
})
