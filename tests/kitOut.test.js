import test from 'node:test'
import assert from 'node:assert/strict'
import {harm,neighbours} from '../server/citizens.js'
import {workerKey} from '../shared/citizens.js'
import {World} from '../server/world.js'
import {fighterKit} from '../shared/kitOut.js'
import {useRound,returnKit,recoverCrew} from '../server/kitOut.js'
import {orders,shipLife} from '../shared/shipLife.js'

function home(){
 const events=[],world=new World(null,m=>events.push(m)),p=world.add('a','Rowan'),{w}=world,v=w.province,x=-18350,z=2231
 p.first={s:3};p.goods.wood=2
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
 b.first={s:3};b.travel={...p.travel}
 assert.ok(send('open',{},b).error)
 h.with=[b.name]
 p.gear.helm=2;p.worn.head='helm'
 give('helm','head')
 assert.equal(p.worn.head,null)
 const a=send('open',{},b)
 assert.equal(a.kit.head.grade,2)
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
 Object.assign(d.stock,{powder:1,shot:2})
 assert.equal(give('musket','hand').reply,'musket')
 give('knife','second');give('coat','body')
 assert.ok(!p.gear.musket&&!p.loaded.musket)
 const saved=new World(JSON.parse(JSON.stringify(world.save())))
 assert.deepEqual(saved.w.province.hearths[h.id].folk[0].kit,q.kit)
 const hit=fighterKit(q,d.stock)
 assert.ok(hit.guard>0&&hit.shot>0)
 assert.equal(hit.range,55);assert.equal(hit.ammo,2)
 assert.ok(useRound(world,c,q,hit));assert.equal(d.stock.shot,2)
 assert.ok(useRound(world,c,q,hit));assert.equal(d.stock.shot,1)
 assert.ok(!useRound(world,c,q,hit));assert.equal(d.stock.shot,1)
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
 assert.equal(q.kit.head.grade,2);assert.equal(b.kit.head.grade,1)
 assert.ok(!p.gear.helm&&!d.rack.helm)
 const bow=Object.values(q.kit).find(o=>o.key==='bow')
 assert.ok(bow)
 const shot=fighterKit({kit:{hand:bow}},d.stock)
 assert.ok(useRound(world,c,{kit:{hand:bow}},shot))
 assert.equal(d.stock.broadhead,0)
 returnKit(world,c,q);returnKit(world,c,b);returnKit(world,c,b)
 assert.equal(d.rack.helm[0],2);assert.equal(d.spares.length,1)
 assert.equal(d.spares[0].grade,1)
})
test('A failed exchange leaves both packs alone. An accessible chest takes the old piece',()=>{
 const {p,v,q,send,give}=home()
 v.builds.push({kind:'smallChest',done:true,id:81,owner:p.id,x:p.travel.x,y:p.travel.y,z:p.travel.z,goods:{},rack:{furHat:[2]}})
 p.gear.helm=1
 give('helm','head')
 p.gear.helm=3;p.gear.hideCap=2
 assert.match(give('hideCap','head').message,/already/)
 assert.equal(p.gear.hideCap,2);assert.equal(q.kit.head.grade,1)
 give('furHat','head','chest81')
 assert.equal(q.kit.head.grade,2);assert.equal(v.builds.at(-1).rack.helm[0],1)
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
 assert.equal(q.kit.head.grade,1)
 assert.equal(d.rack.helm[0],3)
 returnKit(world,c,q)
 world.action(p,{type:'goods',op:'move',key:'helm',from:'store',to:'pack',n:1,hold:h.id})
 assert.equal(p.gear.helm,3)
 assert.equal(d.rack.helm[0],1)
 assert.equal(send('open').sources.find(s=>s.key==='store').pieces.length,1)
})
test('A forged grade, changed source or wrong slot never moves an item',()=>{
 const {q,p,send}=home()
 p.gear.musket=1
 const list=send('open').sources[0].pieces,item=list.findIndex(o=>o.key==='musket'),piece=list[item]
 for(const more of [{piece:{...piece,grade:3}},{source:'hold'},{slot:'head'},{item:-1}]){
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
 assert.equal(hit(20,'cut').hp,96-14)
 assert.equal(hit(20,'pierce').hp,96-14-16)
 assert.equal(hit(140,'pierce').hp,0)
 assert.equal(d.rack.coat[0],1);assert.ok(!q.kit)
 assert.ok(send('best').error)
})
