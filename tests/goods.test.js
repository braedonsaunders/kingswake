import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../server/world.js'
import {found} from '../server/holds.js'
import {emptyGoods,gather,give,pay,move,hold,store,exchange,materials,reward,prize} from '../server/goods.js'
import {burden,fits,holdLimit,loadOf,nearby,cargoKeys,manages} from '../shared/goods.js'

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
 give(a,{wood:198});reward(world,a,{gold:6,wood:107})
 assert.deepEqual([a.gold,a.goods.wood,a.ship.goods.wood,a.held.wood],[6,199,100,6])
 assert.ok(heard.some(m=>m.text==='Your pack is full. 6 timber are waiting for you at any harbour market.'))
 pay(a,{wood:20})
 const collect=()=>act(a,'move',{from:'held',to:'pack',key:'wood',n:6})
 const pier={...a.travel}
 a.travel.x+=30;collect();assert.equal(a.held.wood,6)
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

test('1,000 randomized transactions conserve every good and crown across two players and two towns',()=>{
 const {world,a,b,w,left,right,stand,act}=lake()
 const towns=[left,right],players=[a,b],keys=[...cargoKeys,'gold'],v=w.province
 const amount=Object.fromEntries(keys.map(k=>[k,k==='gold'?300:6]))
 for(const p of players)give(p,amount)
 for(const h of towns)give(store(w,h),amount)
 const total=()=>{
  const places=[...players.flatMap(p=>[p.goods,p.held,p.ship.goods,{gold:p.gold}]),...towns.map(h=>store(w,h).goods),...v.piles.map(o=>o.goods)]
  return Object.fromEntries(keys.map(k=>[k,places.reduce((n,o)=>n+(o[k]||0),0)]))
 }
 let seed=59598
 const next=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed/2**32*n)}
 const expected=total()
 let transfers=0
 for(let i=0;i<1000;i++){
  const p=players[next(2)],h=towns[next(2)],key=keys[next(keys.length)],n=1+next(8)
  const which=next(10),order={key,n,hold:h.id},before=JSON.stringify(p.goods)
  stand(p,which<3?null:h)
  const moveAt=(from,to)=>act(p,'move',{from,to,...order})
  if(which<2)moveAt('pack','hold')
  else if(which===2)moveAt('hold','pack')
  else if(which===3)moveAt('store','pack')
  else if(which===4)moveAt('pack','store')
  else if(which===5)act(p,'drop',order)
  else if(which===6)act(p,'take',{id:nearby(w,p).find(c=>c.at==='pile')?.id})
  else if(which===7)act(p,next(2)?'share':'unshare',{hold:h.id,name:p===a?b.name:a.name})
  else if(which===8){reward(world,p,{[key]:n});expected[key]+=n}
  else if(pay(materials(w,p),{[key]:n}))expected[key]-=n
  if(which<7&&before!==JSON.stringify(p.goods))transfers++
  assert.deepEqual(total(),expected,'action '+i)
  for(const q of players){
   assert.ok(burden(q).weight<=400)
   assert.ok(loadOf(q.ship.goods)<=holdLimit(q.ship))
  }
 }
 assert.ok(transfers>100,'exercise successful transfers as well as refusals')
})
