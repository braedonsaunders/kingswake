import {holdLimit,shipLoad} from '../shared/goods.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {harm,neighbours} from '../server/citizens.js'
import {cast} from '../shared/population.js'
import {workerKey} from '../shared/citizens.js'
import {World} from './sailors.js'
import {suits,uniformOf} from '../shared/armourRack.js'
import {fighterKit,slots} from '../shared/kitOut.js'
import {useRound,returnKit,recoverCrew,protectionAt,visitingWatch} from '../server/kitOut.js'
import {orders,shipLife} from '../shared/shipLife.js'

function home(){
 const events=[],world=new World(null,m=>events.push(m)),p=world.add('a','Rowan'),{w}=world,v=w.province,x=-18350,z=2231
 p.shipless=false;p.goods.wood=2
 p.travel={x,z:z+6,y:world.atlas.height(x,z+6),yaw:0,pitch:0,steps:0}
 world.action(p,{type:'expedition',op:'plan',kind:'camp',x,z,r:0})
 const h=v.holds[0],d=v.hearths[h.id],q={id:1,n:'Mary',k:'settler',a:'gaze',x,z:z+5,at:w.time}
 d.folk.push(q)
 function send(op,a={},player=p){
  events.length=0
  world.action(player,{type:'kitOut',op,serial:7,hold:h.id,index:q.id,source:'pack',rev:q.kitRev||0,...a})
  const reply=events.find(m=>m.type==='kitOut'&&m.only===player.id)
  assert.ok(reply,JSON.stringify(events))
  return reply
 }
 function give(key,slot,source='pack',extra={}){
  const view=send('open',extra),list=view.sources.find(o=>o.key===source).pieces,item=list.findIndex(o=>o.key===key)
  assert.notEqual(item,-1)
  return send('give',{slot,item,piece:list[item],source,rev:view.rev,...extra})
 }
 return {world,p,h,d,q,v,send,give,c:{h,d,dirty:new Set()}}
}
test('Only a neighbour with a key may change a kit. Two open books cannot take it twice',()=>{
 const {world,p,q,h,send,give}=home(),b=world.add('b','Iris')
 b.shipless=false;b.travel={...p.travel}
 assert.ok(send('open',{},b).error)
 h.with=[b.name]
 p.gear.helm=2;p.worn.head='helm'
 give('helm','head')
 assert.equal(p.worn.head,null)
 const a=send('open',{},b)
 assert.equal(a.kit.head.tier,2)
 send('take',{slot:'head'})
 assert.match(send('take',{rev:a.rev,slot:'head'},b).message,/changed/)
 assert.equal(p.gear.helm,2);assert.ok(!b.gear.helm&&!q.kit.head)
 p.travel.x+=20
 assert.ok(send('best').error)
})
test('A loaded musket keeps its condition on the lake. Powder runs out, then the knife comes out',()=>{
 const {p,q,d,h,world,c,give,send}=home()
 Object.assign(p.gear,{musket:2,knife:1,coat:1})
 p.condition={musket:53};p.loaded={musket:1}
 Object.assign(d.stock,{ammo:1})
 assert.equal(give('musket','hand').reply,'musket')
 give('knife','second');give('coat','body')
 assert.ok(!p.gear.musket&&!p.loaded.musket)
 const saved=new World(JSON.parse(JSON.stringify(world.save())))
 assert.deepEqual(saved.w.province.hearths[h.id].folk[0].kit,q.kit)
 const hit=fighterKit(q,d.stock)
 assert.ok(hit.guard>0&&hit.shot>0)
 assert.equal(hit.range,55);assert.equal(hit.ammo,2)
 assert.ok(useRound(world,c,q,hit));assert.equal(d.stock.ammo,1)
 assert.ok(useRound(world,c,q,hit));assert.equal(d.stock.ammo,0)
 assert.ok(!useRound(world,c,q,hit));assert.equal(d.stock.ammo,0)
 assert.equal(fighterKit(q,d.stock).weapon,'knife')
 send('take',{slot:'hand'})
 assert.equal(p.condition.musket,53);assert.equal(p.gear.musket,2)
 assert.ok(!p.loaded.musket)
})
test('At the store the whole watch shares a rack. Departures put even matching pieces back',()=>{
 const {v,p,h,q,d,send,c,world}=home()
 v.builds.push({kind:'store',done:true,id:h.id+1,x:p.travel.x+2,y:p.travel.y,z:p.travel.z})
 const b={...q,id:2,n:'Iris',x:q.x+10}
 d.folk.push(b)
 p.gear.helm=2;d.rack={helm:[1],coat:[2],bow:[1]}
 d.stock.broadhead=1
 const view=send('all')
 assert.ok(view.armoury)
 assert.equal(q.kit.head.tier,2);assert.equal(b.kit.head.tier,1)
 assert.ok(!p.gear.helm&&!d.rack.helm)
 const bow=Object.values(q.kit).find(o=>o.key==='bow')
 assert.ok(bow)
 const shot=fighterKit({kit:{hand:bow}},d.stock)
 assert.ok(useRound(world,c,{kit:{hand:bow}},shot))
 assert.equal(d.stock.broadhead,0)
 returnKit(world,c,q);returnKit(world,c,b);returnKit(world,c,b)
 assert.equal(d.rack.helm[0],2);assert.equal(d.spares.length,1)
 assert.equal(d.spares[0].tier,1)
})
test('A failed exchange leaves both packs alone. An accessible chest takes the old piece',()=>{
 const {p,v,q,send,give}=home()
 v.builds.push({kind:'smallChest',done:true,id:81,owner:p.id,x:p.travel.x,y:p.travel.y,z:p.travel.z,goods:{},rack:{furHat:[2]}})
 p.gear.helm=1
 give('helm','head')
 p.gear.helm=3;p.gear.hideCap=2
 assert.match(give('hideCap','head').message,/already/)
 assert.equal(p.gear.hideCap,2);assert.equal(q.kit.head.tier,1)
 give('furHat','head','chest81')
 assert.equal(q.kit.head.tier,2);assert.equal(v.builds.at(-1).rack.helm[0],1)
 p.goods.wood=201
 assert.match(send('take',{slot:'head'}).message,/full/)
 assert.ok(!p.gear.furHat&&q.kit.head)
})
test('A hand carries their own gun. A lost hand leaves it in the hold, separate from the repair kits',()=>{
 const {p,world,send,give}=home(),s=p.ship,t=world.w.time
 p.travel=null;s.active=true
 const target={ship:s.id,index:0,hold:undefined},kits=s.kits
 assert.ok(send('open',target).error)
 const post=shipLife(s,t,0,orders(s,t))
 world.helms.set(p.id,{deck:{x:post.x,y:post.y,z:post.z}})
 p.gear.pistol=1;p.loaded={pistol:4}
 give('pistol','hand','pack',target)
 assert.equal(s.outfits[0].kit.hand.loaded,4)
 p.gear.coat=1
 send('best',{...target,rev:s.outfits[0].kitRev})
 assert.equal(s.outfits[0].kit.body.key,'coat')
 s.crew=0;recoverCrew(s)
 assert.equal(s.rack.pistol[3],4);assert.equal(s.kits,kits)
 assert.ok(!s.outfits[0])
})
test('A second helmet appears on the rack when the first goes out, including after a normal withdrawal',()=>{
 const {p,world,q,c,d,h,send,give}=home()
 p.gear.helm=3;give('helm','head')
 d.rack={helm:[1]}
 returnKit(world,c,q)
 give('helm','head','store')
 assert.equal(q.kit.head.tier,1)
 assert.equal(d.rack.helm[0],3)
 returnKit(world,c,q)
 world.action(p,{type:'goods',op:'move',key:'helm',from:'store',to:'pack',n:1,hold:h.id})
 assert.equal(p.gear.helm,3)
 assert.equal(d.rack.helm[0],1)
 assert.equal(send('open').sources.find(s=>s.key==='store').pieces.length,1)
})
test('A forged tier, changed source or wrong slot never moves an item',()=>{
 const {q,p,send}=home()
 p.gear.musket=1
 const list=send('open').sources[0].pieces,item=list.findIndex(o=>o.key==='musket'),piece=list[item]
 for(const more of [{piece:{...piece,tier:3}},{source:'hold'},{slot:'head'},{item:-1}]){
  assert.match(send('give',{item,piece,slot:'hand',...more}).message,/changed/)
  assert.ok(!q.kit);assert.equal(p.gear.musket,1)
 }
})

test('A friend gets the same protection outside a raid and leaves the kit behind when carried off',()=>{
 const {world,p,h,d,q,give,send}=home()
 p.gear.coat=1;give('coat','body')
 const key=workerKey(h.id,q.id),t=neighbours(world,p.travel).find(t=>t.key===key)
 const hit=(n,kind)=>harm(world,p,t,n,null,[t],()=>true,{n,kind})
 hit(20,'cut')
 assert.equal(hit(20,'cut').hp,57-14)
 assert.equal(hit(20,'pierce').hp,57-14-16)
 assert.equal(hit(140,'pierce').hp,0)
 assert.equal(d.rack.coat[0],1);assert.ok(!q.kit)
 assert.ok(send('best').error)
})
test('The barge watch keeps its own kit by key, can defend the landing and cannot be stripped from afar',()=>{
 const {world,p,d,h,v,send,c}=home(),{x,z}=p.travel
 d.lines[81]={go:[x,z,x+40,z],back:[x+40,z,x,z],at:0,yaw:0}
 const t=neighbours(world,p.travel).find(t=>t.boat&&t.friend)
 assert.ok(t)
 const key=t.key
 p.travel={...p.travel,x:t.x,y:t.y,z:t.z}
 p.gear.musket=3;d.stock.ammo=1
 const view=send('open',{key}),list=view.sources[0].pieces,item=list.findIndex(o=>o.key==='musket')
 send('give',{item,slot:'hand',piece:list[item],key})
 assert.equal(v.outfits[key].kit.hand.tier,3)
 assert.equal(v.outfits[key].home,h.id)
 c.call={}
 const now=world.w.time,[friend]=visitingWatch(world,c,now)
 assert.equal(friend.t.key,key)
 assert.equal(friend.hit.weapon,'musket')
 assert.ok(useRound(world,c,friend.q,friend.hit))
 assert.equal(visitingWatch(world,c,now+1).length,0)
 p.travel.z+=20
 assert.ok(send('take',{key,slot:'hand',rev:1}).error)
 assert.equal(p.gear.musket,undefined)
 protectionAt(world,key,'cut').fallen()
 assert.equal(d.rack.musket[0],3)
})

test('A friendly cast uses the saved population key and gets no second copy on a visit or reload',()=>{
 const {world,p,c,v,send}=home(),{x,z}=p.travel,key='workparty.guard'
 const people=['guard','child','stranger'].map((id,i)=>({id,x:1.6,z:i,seed:70+i,as:'settler',friend:i<2,kid:i===1}))
 cast({id:'workparty',x,z,people})
 for(const bad of ['workparty.child','workparty.stranger','workparty.unseen'])assert.ok(send('open',{key:bad}).error)
 p.gear.musket=1;p.loaded={musket:1}
 const list=send('open',{key}).sources[0].pieces,item=list.findIndex(o=>o.key==='musket')
 send('give',{item,slot:'hand',piece:list[item],key})
 const kit=v.outfits[key]
 assert.equal(kit.kit.hand.loaded,1)
 const saved=new World(JSON.parse(JSON.stringify(world.save())))
 assert.deepEqual(saved.w.province.outfits[key],kit)
 c.call={}
 const [guard]=visitingWatch(world,c,world.w.time)
 assert.equal(guard.t.key,key)
 assert.ok(useRound(world,c,guard.q,guard.hit))
 assert.equal(c.dirty.size,0)
 send('take',{slot:'hand',key,rev:kit.kitRev})
 assert.ok(p.gear.musket&&!p.loaded.musket)
 assert.deepEqual(kit.kit,{})
})

test('Each full suit goes on one piece at a time, with separate trousers and boots, and comes back intact',()=>{
 for(const make of Object.keys(suits)){
  const {p,q,d,give,send,world,h}=home(),{gear,worn}=uniformOf(make,2)
  assert.deepEqual(Object.keys(worn),['head','body','hands','legs','feet'])
  Object.assign(p.gear,gear)
  for(const [at,key] of Object.entries(worn)){
   assert.ok(slots[at])
   give(key,at)
   assert.equal(q.kit[at].key,key)
   assert.ok(!p.gear[key])
  }
  const copy=new World(JSON.parse(JSON.stringify(world.save())))
  assert.deepEqual(copy.w.province.hearths[h.id].folk[0].kit,q.kit)
  assert.ok(fighterKit(q,d.stock).guard>0)
  for(const [at,key] of Object.entries(worn)){
   send('take',{slot:at})
   assert.equal(p.gear[key],2)
   assert.ok(!q.kit[at])
  }
 }
})

test('Sealed freight leaves no extra room when a crew member returns a coat',()=>{
 const {p,world,send,give}=home(),s=p.ship,t=world.w.time
 p.travel=null;s.active=true
 const target={ship:s.id,index:0,hold:undefined}
 const post=shipLife(s,t,0,orders(s,t))
 world.helms.set(p.id,{deck:{x:post.x,y:post.y,z:post.z}})
 p.gear.coat=1
 give('coat','body','pack',target)
 s.pocket={key:'fish',n:50}
 s.goods.wood=(s.goods.wood||0)+holdLimit(s)-shipLoad(s)
 const take=()=>send('take',{...target,slot:'body',source:'hold',rev:s.outfits[0].kitRev})
 assert.match(take().message,/full/)
 assert.ok(s.outfits[0].kit.body)
 s.goods.wood--
 assert.match(take().message,/returned/)
 assert.equal(shipLoad(s),holdLimit(s))
})
