import {keeperOf,greeting} from '../shared/yardTalk.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../server/world.js'
import {found,tickHolds} from '../server/holds.js'
import {feed,collect} from '../server/livestock.js'
import {loadAtlas} from '../server/atlas.js'
import {district,survey} from '../shared/streets.js'
import {breeds,gate,pairPrice} from '../shared/pens.js'
import {sellers,offer,counter} from '../shared/livestock.js'
import {siteCleared} from '../shared/sites.js'
import {homeAt,farmBlocked,yardAt} from '../shared/farms.js'
import {works,workCollision,spotsOf} from '../shared/works.js'
import {DAY,slotsOf} from '../shared/holds.js'
import {outpostError} from '../shared/lakeside.js'
import {tidings} from '../shared/tidings.js'

const c=loadAtlas(),copy=x=>JSON.parse(JSON.stringify(x))
test('there are fenced yards with reachable gates in all 18 towns, clear of roads, lots and quest sites',()=>{
 const prices={}
 assert.equal(c.ports.length,18)
 for(const p of c.ports){
  const d=district(c,p),before=survey(c,p,true)
  assert.ok(d.pens.length>=2,p.id)
  for(const b of d.pens){
   const {x,z}=d.local(b.x,b.z),q=gate(b)
   assert.ok(!d.blocked(q.x,q.z)&&d.ground(q.x,q.z)>.1,b.id+' gate')
   assert.ok(d.blocked(b.x,b.z)&&!siteCleared(b.x,b.z,8),b.id)
   for(let i=-6;i<=6;i++)for(let j=-5;j<=5;j++){
    const at=d.world(x+i,z+j)
    assert.ok(!before.blocked(at.x,at.z)&&!before.paved(x+i,z+j)&&!before.yard(at.x,at.z),b.id)
    if(b.platform===undefined)assert.ok(!before.reserved(at.x,at.z)&&c.height(at.x,at.z)>.55,b.id)
    else assert.equal(d.ground(at.x,at.z),b.platform)
   }
   if(breeds[b.kind]){
    assert.equal(offer(c,q,b.id),b)
    ;(prices[b.kind]??=new Set()).add(pairPrice(b.kind,b.id))
   }
  }
 }
 for(const k in breeds)assert.ok(prices[k].size>=2,k)
})
test('fields follow the lots and every fence blocks a walker while leaving the gate accessible',()=>{
 let farms=0
 for(let i=-245;i<=245;i++)for(let j=-50;j<=50;j++){
  const h=homeAt(c,i,j)
  if(!h)continue
  farms++
  assert.equal(h.pens.length,3,h.id)
  const hen=sellers(c,h).find(p=>p.id===h.id+'.henHouse')
  assert.equal(offer(c,gate(hen),hen.id)?.kind,'henHouse')
  for(const b of h.pens){
   const q=gate(b),f=gate(b,4.8)
   assert.equal(offer(c,q,b.id),b)
   assert.equal(yardAt(c,b.x,b.z),h)
   assert.ok(farmBlocked(c,f.x,f.z,f.y)&&!farmBlocked(c,q.x,q.z,q.y),b.id)
  }
 }
 assert.ok(farms>50)
})
function farm(kind='byre'){
 const events=[],world=new World(null,e=>events.push(e)),{w}=world,v=w.province
 const p=world.add('freya','Freya'),other=world.add('thomas','Thomas')
 const build=(kind,x,z)=>{const b={x,z,y:world.atlas.height(x,z),r:1,kind,owner:p.id,id:++w.serial,done:true,paid:{},cost:{},count:1,total:1};v.builds.push(b);return b}
 w.time=500
 const h=found(world,p,build('camp',-19100,2354)),d=v.hearths[h.id],b=build(kind,-19076,2354)
 const source=c.ports.flatMap(p=>district(c,p).pens).find(o=>o.kind===kind)
 const act=(op,more={},actor=p)=>world.action(actor,{type:'livestock',op,id:b.id,from:source.id,keeper:keeperOf(source).name,count:b.herd?.n||0,...more})
 d.next=1e12;p.gold=200;p.travel=gate(source)
 return {world,p,b,h,d,source,act,other,events}
}
test('a purchase is checked at the seller and delivered only to an owned finished pen',()=>{
 for(const k in breeds){
  const {world,p,b,h,source,act,other}=farm(k),price=pairPrice(k,source.id)
  assert.ok(sellers(world.atlas,p.travel).some(o=>o.id===source.id))
  other.travel=gate(source);other.gold=200
  act('buy',{},other);act('buy',{from:'ship'})
  p.travel=gate(b);act('buy')
  p.travel=gate(source);b.done=false;act('buy');b.done=true
  assert.equal(b.herd,undefined);assert.equal(p.gold,200);assert.equal(other.gold,200)
  p.gold=0;act('buy');assert.equal(b.herd,undefined)
  p.gold=200;act('buy');act('buy')
  assert.equal(p.gold,200-price);assert.equal(b.herd.n,2)
  const spot=spotsOf(b)[0]
  assert.equal(works[k].job,'herder')
  assert.equal(slotsOf([b],[])[0].most,1)
  assert.ok(workCollision(b,b.x,b.y,b.z)&&!workCollision(b,spot.x,b.y,spot.z,.3))
  h.with.push(other.name);other.travel=gate(b)
  act('meat',{count:2},other);assert.equal(b.herd.n,1)
  act('buy');assert.equal(b.herd.n,2);assert.equal(p.gold,200-price-Math.ceil(price/2))
 }
})
test('ten days and a restart, by the clock or all at once, give the same births and produce',()=>{
 for(const k in breeds){
  const {world,p,b,h,d,act}=farm(k),{w}=world
  act('buy')
  w.time+=DAY*1.5;collect(w,h,b)
  const loaded=new World(copy(world.save())),v=loaded.w.province,again=v.builds.find(o=>o.id===b.id)
  world.alone=true
  for(let i=0;i<17;i++){w.time+=DAY/2;tickHolds(world)}
  loaded.w.time=w.time;collect(loaded.w,v.holds[0],again)
  assert.deepEqual(again.herd,b.herd)
  assert.equal(d.stock.food,v.hearths[h.id].stock.food);assert.equal(d.stock.cloth,v.hearths[h.id].stock.cloth)
  assert.ok(b.herd.n>2&&b.herd.n<=breeds[k].max)
  w.time+=DAY*10000;collect(w,h,b)
  assert.equal(b.herd.n,breeds[k].max)
  assert.ok(d.stock.food<=100&&d.stock.cloth<=100)
  if(k==='sheepfold')assert.equal(d.stock.cloth,100)
  if(k!=='pigsty')assert.equal(d.stock.food,100)
  assert.ok(p.hp>0)
 }
})
test('feeding increases production without requiring attendance, no stale or distant meat order is accepted',()=>{
 const {act,p,b,world,h,d}=farm(),{w}=world
 act('buy');w.time+=DAY;collect(w,h,b)
 const fed=d.stock.food
 w.time+=DAY;collect(w,h,b)
 assert.ok(d.stock.food>fed&&d.stock.food<2*fed)
 feed(w,h,b);assert.equal(b.herd.fed,w.time+DAY)
 act('meat',{count:2});assert.equal(b.herd.n,2)
 p.travel=gate(b);d.stock.food=100;act('meat',{count:2});assert.equal(b.herd.n,2)
 d.stock.food=0;act('meat',{count:2});act('meat',{count:2})
 assert.equal(b.herd.n,1);assert.equal(d.stock.food,breeds.byre.meat)
 act('meat',{count:1});assert.equal(b.herd,undefined)
})
test('the wire sends a changed pen once and never sends one message per head',()=>{
 const {world,act,b}=farm('sheepfold'),t=tidings()
 t.look(world.snap());const first=t.rev
 act('buy');t.look(world.snap())
 assert.equal(JSON.parse(t.since(first)).b[0][0].herd.n,2)
 const second=t.rev
 world.w.time+=100;tickHolds(world);t.look(world.snap())
 assert.equal(JSON.parse(t.since(second)).b,undefined)
 assert.ok(JSON.stringify(b.herd).length<90)
})

test('all four plans need dry ground, including water above lake level',()=>{
 const {world,h}=farm()
 const x=-18722,z=2769,v={holds:[{...h,x,z}],builds:[],logs:{}}
 assert.ok(world.atlas.country.still(x,z)>world.atlas.height(x,z))
 for(const kind of Object.keys(breeds))assert.match(outpostError(v,world.atlas,{x,z,r:0,kind}),/dry ground/)
})

test('a keeper signs for each sale during working hours and checks the quoted herd',()=>{
 for(const kind in breeds){
  const {world,p,source,b,act}=farm(kind),{w}=world
  w.time=1590;act('buy');assert.equal(p.gold,200)
  w.time=2390;act('buy',{keeper:undefined});assert.equal(p.gold,200)
  act('buy');assert.equal(b.herd.n,2)
  const left=p.gold
  act('sell',{count:1});assert.equal(p.gold,left)
  act('sell');assert.equal(b.herd.n,1)
  assert.equal(p.gold,left+Math.floor(pairPrice(kind,source.id)/3))
  act('sell',{count:2});assert.equal(b.herd.n,1)
  act('sell');assert.equal(b.herd,undefined)
  assert.ok(p.gold<200)
  assert.deepEqual(p.customers,[keeperOf(source).name])
 }
})

test('all selling pens have distinct keepers on open ground and a full set of lines',()=>{
 const names=new Set()
 for(const p of c.ports){
  const d=district(c,p)
  for(const b of d.pens)if(breeds[b.kind]){
   const k=keeperOf(b),q=counter(b)
   assert.ok(!d.blocked(q.x,q.z),b.id)
   assert.ok(!names.has(k.name));names.add(k.name)
   assert.equal(new Set(Object.values(k.lines)).size,8)
   assert.equal(greeting(k,{},500),k.lines.day)
   assert.equal(greeting(k,{},1240),k.lines.evening)
   const customer={customers:[k.name]}
   assert.equal(greeting(k,customer,1240),k.lines.known)
   assert.equal(greeting(k,{...customer,justice:{level:1}},500),k.lines.wanted)
  }
 }
 assert.equal(names.size,25)
})
