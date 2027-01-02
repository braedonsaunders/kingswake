import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from './sailors.js'
import {found} from '../server/holds.js'
import {tally} from '../shared/slots.js'
import {syncStorage,emptyGoods,gather,give,pay,move,hold,store,exchange,materials,reward,prize} from '../server/goods.js'
import {valuables,chestSize,burden,fits,holdLimit,loadOf,nearby,cargoKeys,manages} from '../shared/goods.js'

function lake(){
 const heard=[],world=new World(null,m=>heard.push(m)),{w}=world
 const a=world.add('ash','Ash'),b=world.add('elm','Elm')
 const pier={...a.travel},stand=(p,h)=>{p.district=h?'':'west';p.travel=h?{x:h.x,y:4,z:h.z+2,steps:0,yaw:0,pitch:0}:{...pier}}
 const camp=(p,x)=>{
  const fire={kind:'camp',id:++w.serial,owner:p.id,done:true,paid:{wood:2},r:0,x,y:4,z:383}
  w.province.builds.push(fire);return found(world,p,fire)
 }
 const left=camp(a,-21000),right=camp(b,-20000)
 const act=(p,op,data={})=>world.action(p,{type:'goods',op,...data})
 return {world,w,a,b,left,right,stand,act,heard}
}

test('walking, gathering, exchanging and moving mixed cargo use one weight budget',()=>{
 const {a,world,heard}=lake()
 assert.equal(fits(a,'food'),776)
 a.issued={};delete a.gear.sword // Check the raw carrying limits with no equipment.
 assert.equal(fits(a,'food'),796)
 assert.ok(pay(a,{food:4}))
 assert.deepEqual(burden(a),{weight:0,free:200,most:400,slow:0})
 assert.equal(fits(a,'stone'),133)
 give(a,{wood:100})
 assert.equal(burden(a).slow,0)
 give(a,{grain:100})
 assert.equal(burden(a).slow,.5)
 assert.ok(!give(a,{stone:30,ore:4}))
 assert.equal(a.goods.stone,0)
 assert.ok(exchange(a,{wood:50},{stone:66,food:4}))
 assert.equal(burden(a).slow,1)
 assert.equal(fits(a,'food'),0)
 for(let i=0;i<12;i++)assert.ok(!gather(world,a,{ore:2,stone:5}))
 assert.equal(heard.filter(m=>m.text==='You cannot carry any more. Store some, or put some down.').length,1)
 assert.equal(loadOf(a.held),0)
 assert.ok(give(a,{gold:300}))
 assert.ok(!move(a,hold(a.ship),{gold:5}))
 assert.equal(a.gold,300)
})

test('rewards fit the pack, then the ship at this pier, then wait at any market',()=>{
 const {a,world,w,heard,act}=lake()
 assert.equal(holdLimit(a.ship),200)
 assert.equal(holdLimit({...a.ship,hull:'trader'}),800)
 a.ship.bill={cargo:1}
 assert.equal(holdLimit(a.ship),100)
 a.issued={};delete a.gear.sword
 give(a,{wood:198});reward(world,a,{gold:6,wood:107})
 assert.deepEqual([a.gold,a.goods.wood,a.ship.goods.wood,a.held.wood],[6,199,100,6])
 assert.ok(heard.some(m=>m.text==='Your pack is full. 6 timber are waiting for you at any harbour market.'))
 pay(a,{wood:20})
 const collect=()=>act(a,'move',{from:'held',to:'pack',key:'wood',n:6})
 const pier={...a.travel}
 assert.deepEqual(nearby(w,a).map(c=>c.at),['held','hold'])
 assert.equal(nearby(w,a).find(c=>c.at==='hold').room('wood'),0)
 a.travel.x+=30;collect();assert.equal(a.held.wood,6)
 assert.deepEqual(nearby(w,a),[])
 a.travel=pier;collect();assert.equal(a.held.wood,0)
 assert.equal(a.goods.wood,185)
 a.ship.port='oak';reward(world,a,{fish:60})
 assert.equal(a.held.fish,4)
 const back=new World(JSON.parse(JSON.stringify(world.save()))).add('ash','Ash')
 assert.deepEqual(back.held,a.held)
 assert.deepEqual(back.ship.goods,a.ship.goods)
 assert.ok(!Object.hasOwn(w,'stock'))
})

test('only the owner can share a store, anyone can give, local work and personal craft spend in order',()=>{
 const {a,b,w,world,left,right,stand,act,heard}=lake()
 stand(b,left)
 const put=(from,to,key,n,hold=left.id)=>act(b,'move',{from,to,hold,key,n})
 give(b,{wood:20,gold:30})
 put('pack','store','wood',12);put('pack','store','gold',14)
 put('store','pack','gold',1)
 assert.equal(b.gold,16)
 assert.match(heard.at(-1).text,/not shared/)
 act(b,'share',{hold:left.id,name:'Elm'})
 assert.ok(!manages(left,b))
 act(a,'share',{hold:left.id,name:'ELM'})
 assert.ok(manages(left,b))
 put('store','pack','gold',1);assert.equal(b.gold,17)
 put('store','pack','wood',5,right.id);assert.equal(b.goods.wood,8)
 const bin=store(w,left).goods
 pay(materials(w,b,left),{wood:10});assert.equal(bin.wood,2)
 pay(materials(w,b),{wood:7});assert.equal(b.goods.wood,1)
 assert.ok(!pay(materials(w,b,left),{gold:5,wood:4}))
 assert.equal(bin.gold,13)
 act(a,'unshare',{hold:left.id,name:b.name})
 assert.ok(!manages(left,b))
 stand(b,right);put('store','pack','wood',2)
 assert.equal(bin.wood,2)
 assert.equal(world.snap().w.province.holds[0].stock.wood,2)
})

test('naval prizes pay only people aboard at the strike and the captain gets the remainder',()=>{
 const {a,b,world}=lake()
 a.ship.active=true;a.travel=null
 b.own=b.ship;b.ship=a.ship;b.mate=a.id;b.travel=null
 const other=world.add('other','Other')
 prize(world,a.ship,13)
 assert.deepEqual([a.gold,b.gold,other.gold],[7,6,0])
 b.travel={x:2,y:0,z:2}
 prize(world,a.ship,5)
 assert.deepEqual([a.gold,b.gold],[12,6])
})

test('piles merge within three metres, survive a restart, and reject remote and duplicate takes',()=>{
 const {a,b,w,act,world}=lake()
 act(a,'drop',{key:'food',n:3})
 act(b,'drop',{key:'food',n:2})
 const [o]=w.province.piles
 assert.equal(w.province.piles.length,1)
 assert.equal(o.goods.food,5)
 assert.deepEqual(world.save().w.province.piles,new World(structuredClone(world.save())).w.province.piles)
 b.travel.z+=5;act(b,'take',{id:o.id});assert.equal(b.goods.food,2)
 b.travel.z-=5;act(b,'take',{id:o.id});act(a,'take',{id:o.id})
 assert.equal(b.goods.food,7);assert.equal(a.goods.food,1)
 assert.equal(w.province.piles.length,0)
 for(let i=0;i<400;i++)w.province.piles.push({id:++w.serial,x:i*4,y:0,z:0,goods:emptyGoods(),by:'Ash'})
 act(a,'drop',{key:'food',n:1})
 assert.equal(a.goods.food,1);assert.equal(w.province.piles.length,400)
})

function chest(w,p,h,kind='smallChest'){
 const box={kind,id:++w.serial,x:h.x+1,z:h.z+2,y:4,r:0,owner:p.id,by:p.name,done:true,locked:false,goods:emptyGoods(),lay:[]}
 w.province.builds.push(box)
 return box
}

test('both chest plans can be built away from a fire and shed their contents before removal',()=>{
 const world=new World(),p=world.add('ash','Ash'),{w}=world,q=p.travel
 p.district=''
 for(const [kind,x,cost,weight] of [['smallChest',-21010,{wood:8},400],['largeChest',-21005,{wood:20,ore:2},1200]]){
  const z=383
  Object.assign(q,{x:x+4,z,y:world.atlas.height(x+4,z)})
  assert.ok(give(p,cost))
  world.action(p,{type:'expedition',op:'plan',kind,x,z,r:0})
  const box=w.province.builds.at(-1)
  assert.equal(box.kind,kind)
  assert.equal(box.locked,false)
  for(let i=0;i<30&&!box.done;i++)assert.ok(world.work(box,p))
  assert.ok(box.done);assert.deepEqual(box.paid,cost)
  Object.assign(q,{x,z:z+2,y:box.y})
  assert.equal(nearby(w,p)[0].weight,weight)
  assert.ok(give(p,{oil:5}));p.belt[6]='oil'
  world.action(p,{type:'goods',op:'move',from:'pack',to:'chest',key:'oil',n:5,id:box.id})
  world.snap()
  assert.equal(p.belt[6],null)
  assert.deepEqual(box.lay,[['oil',5]])
  const wood=p.goods.wood
  world.action(p,{type:'expedition',op:'salvage',id:box.id})
  assert.equal(p.goods.wood,wood+Math.ceil(cost.wood*.7))
  assert.ok(!w.province.builds.includes(box))
  assert.equal(w.province.piles.at(-1).goods.oil,5)
  assert.equal(box.goods.oil,0)
 }
 assert.equal(w.province.piles.length,2)
})

test('a lock excludes other players, including a town manager, and shuts their open lid',()=>{
 const {world,w,a,b,left,act,stand,heard}=lake(),box=chest(w,a,left),{id}=box
 stand(a,left);stand(b,left)
 const see=p=>nearby(w,p).find(o=>o.at==='chest')
 assert.ok(see(a).mine);assert.ok(!see(b))
 assert.equal(nearby(w,b)[0].mayTake,false)
 act(a,'share',{hold:left.id,name:b.name})
 assert.equal(see(b).mine,false)
 act(b,'lock',{id,locked:true});assert.equal(box.locked,false)
 act(a,'open',{id});act(b,'open',{id})
 const open=()=>world.snap().players.filter(p=>p.chest===id).map(p=>p.id)
 assert.deepEqual(open(),[a.id,b.id])
 act(a,'lock',{id,locked:true})
 assert.ok(!see(b));assert.deepEqual(open(),[a.id])
 act(b,'move',{id,from:'pack',to:'chest',key:'food',n:1})
 assert.match(heard.at(-1).text,/no longer available/);assert.equal(box.goods.food,0)
 act(a,'close');assert.deepEqual(open(),[])
 act(a,'lock',{id,locked:false});act(b,'open',{id});act(a,'unshare',{hold:left.id,name:b.name})
 assert.deepEqual(open(),[])
 box.owner=b.id;box.by=b.name
 assert.ok(see(b).mine&&see(a))
 act(b,'lock',{id,locked:true});assert.ok(!see(a))
 act(b,'open',{id});b.travel.y+=4
 assert.deepEqual(open(),[])
 act(b,'lock',{id,locked:false});assert.ok(box.locked)
})

test('a contested stack is taken once. Split squares persist, open lids do not',()=>{
 const {world,w,a,b,stand,act,heard}=lake(),site={x:-22000,z:383}
 const box=chest(w,a,site),{id}=box
 stand(a,site);stand(b,site)
 give(a,{stone:8,stew:12})
 act(a,'move',{id,from:'pack',to:'chest',key:'stone',n:8,slot:9})
 const take={id,from:'chest',to:'pack',key:'stone',n:8,cell:9}
 act(b,'move',take)
 act(a,'move',{id,from:'pack',to:'chest',key:'stew',n:12,slot:9})
 act(a,'move',take)
 assert.match(heard.at(-1).text,/stack has changed/)
 act(b,'arrange',{id,at:'chest',from:9,to:4,key:'stone',n:2})
 assert.match(heard.at(-1).text,/stack has changed/)
 act(b,'arrange',{id,at:'chest',from:9,to:4,key:'stew',n:5})
 act(b,'open',{id})
 const saved=new World(JSON.parse(JSON.stringify(world.save()))),c=saved.w.province.builds.find(o=>o.id===id)
 assert.equal(saved.openChests.size,0)
 assert.deepEqual([a.goods.stone,b.goods.stone,c.goods.stone,c.goods.stew],[0,8,0,12])
 assert.deepEqual([c.lay[4],c.lay[9]],[['stew',5],['stew',7]])
 b.travel.x+=8
 for(const op of ['all','sort','arrange'])act(b,op,{id,at:'chest',from:op==='all'?'chest':9,to:op==='all'?'pack':0})
 assert.deepEqual(box.lay,c.lay);assert.equal(box.goods.stew,12)
})

test('bulk transfer follows the visible squares, honours filters and reports a partial stack',()=>{
 const {world,w,a,left,stand,act,heard}=lake(),box=chest(w,a,left),{id}=box
 stand(a,left)
 box.goods.stone=131
 give(a,{wood:10,dressing:3})
 act(a,'sort',{at:'pack'})
 act(a,'all',{from:'pack',to:'chest',id,keys:['wood','dressing']})
 assert.equal(box.goods.dressing,3)
 assert.equal(box.goods.wood,2);assert.equal(box.goods.food,0)
 assert.equal(burden(box).weight,400)
 assert.match(heard.at(-1).text,/Moved 5. 8 did not fit/)
 act(a,'move',{id,from:'pack',to:'chest',key:'food',n:1})
 assert.equal(box.goods.food,0)
 world.snap();assert.deepEqual(tally(box.lay),{stone:131,dressing:3,wood:2})
})

test('1,000 randomized actions conserve every stack and crown across two players, towns, chests and piles',()=>{
 const {world,a,b,w,left,right,stand,act}=lake()
 const towns=[left,right],players=[a,b],keys=[...cargoKeys,'gold'],v=w.province
 const boxes=[chest(w,a,left),chest(w,b,right,'largeChest')]
 const amount=Object.fromEntries(keys.map(k=>[k,k==='gold'?300:6]))
 for(const p of players)give(p,amount)
 for(const h of towns)give(store(w,h),amount)
 // Three of every cargo now exceeds the small chest before the first turn.
 for(const box of boxes)for(const k of cargoKeys)box.goods[k]=box===boxes[0]?2:3
 function total(){
  syncStorage(world)
  const totals=Object.fromEntries(keys.map(k=>[k,0]))
  function count(goods,layout){
   const amounts=tally(layout)
   for(const k of cargoKeys){
    assert.equal(amounts[k]||0,goods[k])
    totals[k]+=goods[k]
   }
   assert.ok(!amounts.gold)
   totals.gold+=goods.gold||0
  }
  for(const p of players){
   count(p.goods,p.lay);count(p.ship.goods,p.ship.lay);count(p.held,p.heldLay)
   totals.gold+=p.gold
   assert.ok(burden(p).weight<=400)
   assert.ok(loadOf(p.ship.goods)<=holdLimit(p.ship))
  }
  for(const d of Object.values(v.hearths))count(d.stock,d.lay)
  for(const box of boxes)assert.ok(burden(box).weight<=chestSize(box))
  for(const c of [...boxes,...v.piles])count(c.goods,c.lay)
  return totals
 }
 let seed=59598
 const next=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed/2**32*n)}
 const expected=total()
 let transfers=0,chests=0,piles=0
 for(let i=0;i<1000;i++){
  const p=players[next(2)],j=next(2),h=towns[j],box=boxes[j],other=p===a?b:a
  const which=next(16),order={hold:h.id,id:box.id},before=loadOf(p.goods),old=loadOf(box.goods)
  stand(p,which<2?null:h)
  const pile=nearby(w,p).find(c=>c.at==='pile')
  function send(from,to,lay,id=box.id){
   const cells=lay.flatMap((s,i)=>s?[i]:[]),cell=cells[next(cells.length)]
   if(cell===undefined)return
   const [key,n]=lay[cell]
   act(p,'move',{...order,id,from,to,key,n:1+next(n),cell,slot:next(24)})
  }
  if(which===0)send('pack','hold',p.lay)
  if(which===1)send('hold','pack',p.ship.lay)
  if(which===2)send('store','pack',v.hearths[h.id].lay)
  if(which===3)send('pack','store',p.lay)
  if(which===4)send('pack','chest',p.lay)
  if(which===5)send('chest','pack',box.lay)
  if(which===6){
   const cell=p.lay.findIndex(Boolean)
   if(cell>=0)act(p,'drop',{key:p.lay[cell][0],n:1,cell})
  }
  if(which===7&&pile)send('pile','pack',pile.lay,pile.id)
  if(which===8)act(p,'all',{...order,from:'chest',to:'pack',keys:[cargoKeys[next(cargoKeys.length)]]})
  if(which===9)act(p,'arrange',{...order,at:'chest',from:box.lay.findIndex(Boolean),to:next(24),n:1})
  if(which===10)act(p,'sort',{...order,at:next(2)?'store':'pack'})
  if(which===11)act(p,'lock',{...order,locked:!!next(2)})
  if(which===12)act(p,next(2)?'share':'unshare',{hold:h.id,name:other.name})
  if(which===13)act(p,'all',{...order,from:'pack',to:'chest',keys:[cargoKeys[next(cargoKeys.length)]]})
  const key=keys[next(keys.length)],n=1+next(8)
  if(which===14){reward(world,p,{[key]:n});expected[key]+=n}
  if(which===15&&pay(materials(w,p),{[key]:n}))expected[key]-=n
  if(which<14&&before!==loadOf(p.goods))transfers++
  if(old!==loadOf(box.goods))chests++
  if(which===7&&before!==loadOf(p.goods))piles++
  assert.deepEqual(total(),expected,'action '+i)
 }
 assert.ok(transfers>100&&chests>30&&piles>10,[transfers,chests,piles].join(', '))
})

test('weapons and armour go into a chest as good and as worn as they were, and come out for somebody else',()=>{
 const {world,w,a,b,left,act,stand,heard}=lake(),box=chest(w,a,left),{id}=box
 stand(a,left);stand(b,left)
 Object.assign(a.gear,{musket:2,coat:3,bow:1});a.condition={musket:61};a.worn={body:'coat'};a.belt[2]='musket';a.tool='musket'
 act(a,'stow',{id,key:'musket'});act(a,'stow',{id,key:'coat'})
 assert.deepEqual(box.rack,{musket:[2,61],coat:[3]})
 assert.ok(!a.gear.musket&&!a.gear.coat);assert.equal(a.worn.body,null);assert.ok(!a.belt.includes('musket'));assert.equal(a.tool,'hands')
 assert.deepEqual(nearby(w,a).find(o=>o.at==='chest').rack,box.rack)
 // One of a kind, only real things, and nothing that everybody has.
 a.gear.musket=1;act(a,'stow',{id,key:'musket'});assert.match(heard.at(-1).text,/one of those in there/);assert.equal(a.gear.musket,1);delete a.gear.musket
 for(const key of ['buckler','__proto__','wood',null,'heater']){act(a,'stow',{id,key});assert.deepEqual(Object.keys(box.rack),['musket','coat'])}
 // It is a chest like any other: who may open it may take from it.
 act(a,'share',{hold:left.id,name:b.name});act(a,'lock',{id,locked:true});act(b,'draw',{id,key:'musket'});assert.ok(!b.gear.musket)
 act(a,'lock',{id,locked:false});act(b,'draw',{id,key:'musket'});assert.equal(b.gear.musket,2);assert.equal(b.condition.musket,61)
 act(b,'draw',{id,key:'musket'});assert.match(heard.at(-1).text,/already took/)
 const back=new World(JSON.parse(JSON.stringify(world.save()))),kept=back.w.province.builds.find(q=>q.id===id);assert.deepEqual(kept.rack,{coat:[3]})
 // It cannot be taken down with somebody's armour in it.
 world.action(a,{type:'expedition',op:'salvage',id});assert.ok(w.province.builds.includes(box));assert.match(heard.at(-1).text,/weapons and armour/i)
 act(a,'draw',{id,key:'coat'});assert.equal(a.gear.coat,3);assert.equal(box.rack,undefined)
 world.action(a,{type:'expedition',op:'salvage',id});assert.ok(!w.province.builds.includes(box))
})

test('every tool, weapon, armour piece and stack uses one move, one slot and one capacity',async()=>{
 const {contents,gearOf,gearWeight,starter}=await import('../shared/equipment.js')
 const {armourKeys,armour}=await import('../shared/armour.js')
 const {arms}=await import('../shared/weapons.js'),{guns}=await import('../shared/arms.js')
 const {world,w,a,left,stand,act}=lake(),box=chest(w,a,left,'largeChest')
 const kit=[...Object.keys(starter),'sword','drill','steel','bayonet','glass','bow',...Object.keys(arms),...Object.keys(guns),...armourKeys.filter(k=>!armour[k].free).filter((k,i)=>i%3===0)]
 // One piece in three: all twelve suits together are more than any hull carries.
 for(const k of kit)if(!starter[k])a.gear[k]=2
 assert.deepEqual(gearOf(a).sort(),kit.sort())
 for(const k of kit)assert(gearWeight(k)>0,k)
 a.condition={pistol:63};a.worn={body:'coat'}
 const pile={id:++w.serial,x:left.x,y:4,z:left.z+2,goods:{...emptyGoods(),wood:1}}
 w.province.piles.push(pile)
 for(const [at,owner] of [['hold',a.ship],['chest',box],['pile',pile],['store',w.province.hearths[left.id]]]){
  stand(a,at==='hold'?null:left)
  const ref=nearby(w,a).find(c=>c.at===at)
  assert(ref,at)
  for(const key of [...kit,...cargoKeys]){
   const gear=kit.includes(key)
   if(!gear){assert(give(a,{[key]:1}),key)}
   world.snap()
   const qty=o=>contents(o,o.stock||o.goods)[key]||0,have=qty(a),old=qty(owner)
   const cell=a.lay.findIndex(s=>s?.[0]===key)
   assert(cell>=0,at+' '+key)
   const send=(from,to,i,slot)=>act(a,'move',{id:ref.id,hold:ref.hold,from,to,key,n:1,cell:i,slot})
   send('pack',at,cell,91);world.snap()
   assert.equal(qty(a),have-1,at+' '+key);assert.equal(qty(owner),old+1)
   assert.deepEqual(owner.lay[91],[key,1])
   if(key==='coat')assert(!a.worn.body)
   send(at,'pack',91,cell);world.snap()
   assert.equal(qty(a),have,at+' '+key);assert.equal(qty(owner),old)
   assert.equal(a.lay[cell][0],key)
   if(!gear)assert(pay(a,{[key]:1}))
  }
  assert.equal(a.gear.pistol,2);assert.equal(a.condition.pistol,63)
 }
 assert.equal(a.issued.pick,1);assert(!a.gear.pick)
})

test('drop, take all, sorting, reload, capacity and stale requests also cover equipment',()=>{
 const {world,w,a,left,stand,act}=lake(),box=chest(w,a,left),id=box.id
 stand(a,left)
 a.gear.musket=3;a.condition={musket:53};a.gear.jerkin=2
 box.goods.wood=199
 act(a,'move',{from:'pack',to:'chest',key:'musket',id,n:1})
 assert.equal(box.rack,undefined)
 act(a,'move',{from:'chest',to:'pack',key:'wood',id,n:3})
 act(a,'all',{from:'pack',to:'chest',id,keys:['musket','jerkin']})
 assert.deepEqual(box.rack,{musket:[3,53]})
 assert.equal(a.gear.jerkin,2)
 act(a,'sort',{at:'chest',id})
 const saved=new World(JSON.parse(JSON.stringify(world.save())))
 const chestAfter=saved.w.province.builds.find(b=>b.id===id)
 assert.deepEqual(chestAfter.rack,box.rack);assert.equal(tally(chestAfter.lay).musket,1)
 act(a,'all',{from:'chest',to:'pack',id,keys:['musket']})
 act(a,'drop',{key:'musket',n:1})
 const pile=w.province.piles.at(-1)
 assert.deepEqual(pile.rack,{musket:[3,53]})
 act(a,'take',{id:pile.id});act(a,'take',{id:pile.id})
 assert.equal(a.gear.musket,3);assert.equal(a.condition.musket,53)
 assert.equal(w.province.piles.length,0)
})

test('store reports stable per-good capacity that does not jump on deposit',()=>{
 const {w,a,left,stand,act}=lake()
 stand(a,left)
 const store=nearby(w,a).find(c=>c.at==='store')
 assert.ok(store)
 assert.equal(store.each,100)
 give(a,{wood:10})
 act(a,'move',{from:'pack',to:'store',hold:left.id,key:'wood',n:5})
 const after=nearby(w,a).find(c=>c.at==='store')
 assert.equal(after.each,100)
})

test('a clan keeps crowns in its store, and a stranger can only add to them',()=>{
 const {w,a,b,left,stand,act,heard}=lake(),kept=()=>nearby(w,a).find(c=>c.at==='store').crowns
 stand(a,left);stand(b,left);a.gold=30;b.gold=8
 const was=kept(),move=(p,from,to,n)=>act(p,'move',{from,to,key:'gold',n,hold:left.id})
 move(a,'pack','store',20);assert.equal(a.gold,10);assert.equal(kept(),was+20)
 move(b,'pack','store',5);assert.equal(b.gold,3);assert.equal(kept(),was+25)
 move(b,'store','pack',5);assert.equal(b.gold,3,'not theirs to take')
 w.clans=[{id:900,name:'Two',lead:a.id,with:[a.id,b.id],asked:[]}];a.kin=[b.id];b.kin=[a.id];heard.length=0
 move(b,'store','pack',15);assert.equal(b.gold,18);assert.equal(kept(),was+10)
 assert.ok(heard.some(m=>m.text==='Elm took 150 silver from the store at '+left.name),'the other one is told')
 heard.length=0
 act(a,'move',{from:'pack',to:'store',all:true,key:'gold',n:500,hold:left.id})
 assert.ok(!heard.some(m=>m.text.includes('5000 silver')),'moving cargo cannot announce a fictitious deposit')
 for(const n of [0,-5,1.5,9999])move(b,'store','pack',n)
 move(a,'pack','store',11);assert.equal(a.gold,10);assert.equal(b.gold,18);assert.equal(kept(),was+10)
})

test('sealed pouches, old coins and bars take up pack weight and hold space without paying into the purse',()=>{
 const world=new World(),p=world.add('ash','Ash'),gold=p.gold
 const expected={coinPouch:5,pursePouch:25,captainPouch:120,silverPiece:1,goldPiece:10,silverBar:100,goldBar:1000}
 const aboard=hold(p.ship),load=loadOf(aboard.goods)
 for(const [k,silver] of Object.entries(expected)){
  assert.equal(valuables[k].silver,silver)
  const before=burden(p).weight
  assert.ok(give(p,{[k]:1}))
  assert.ok(burden(p).weight>before)
  assert.ok(move(p,aboard,{[k]:1}))
  assert.equal(burden(p).weight,before)
 }
 assert.equal(loadOf(aboard.goods),load+7)
 assert.equal(p.gold,gold)
 const again=new World(JSON.parse(JSON.stringify(world.save()))).add('ash','Ash')
 for(const k of Object.keys(expected))assert.equal(again.ship.goods[k],1)
 assert.equal(again.gold,gold)
})
