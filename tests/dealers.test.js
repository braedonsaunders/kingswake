import {siteById,markAt} from '../shared/sites.js'
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../server/world.js'
import {dealers,offer,stock} from '../shared/dealers.js'
import {vehicle,worth,stockAt,machines} from '../shared/transport.js'
import {track} from '../shared/roads.js'
import {overlap} from '../shared/bodies.js'
import fs from 'node:fs'
import {waySites} from '../shared/waySites.js'
import {choices,followUp} from '../shared/talk.js'

test('only the local dealer can sell each vehicle, once, at the listed price',()=>{
 const kinds=new Set()
 assert.equal(new Set(stock.map(v=>v.id)).size,stock.length)
 for(const d of dealers)for(const bay of d.bays){
  const world=new World(),p=world.add('rowan','Rowan'),{w}=world,land=w.province
  p.first={s:3}
  const o=offer(land,bay),buy=()=>world.action(p,{type:'dealer',op:'buy',id:o.id,at:d.id,name:o.name})
  kinds.add(o.kind)
  assert(!track(o.x,o.z),o.id)
  p.travel={x:d.x+50,y:d.y,z:d.z,yaw:0,steps:0};p.gold=500
  buy();assert.equal(p.gold,500)
  const site=siteById.get(d.id)
  Object.assign(p.travel,markAt(site,site.marks[0]));p.gold=o.cost-1;buy()
  assert.equal(p.gold,o.cost-1);assert.equal(Object.keys(land.vehicles).length,0)
  p.gold=500;buy();buy()
  const v=land.vehicles[w.serial]
  assert.equal(v?.kind,o.kind,o.id);assert.equal(v.owner,p.id);assert.equal(v.name,o.name)
  assert.equal(p.gold,500-o.cost);assert.equal(Object.keys(land.vehicles).length,1)
  assert(!track(v.x,v.z));assert(!stockAt(w,v,20).some(b=>overlap(v,b)),o.id)
  const sell=()=>world.action(p,{type:'dealer',op:'sell',id:v.id,at:d.id})
  land.trunks={[v.id]:{goods:{ore:1},locked:true,lay:[]}}
  let message
  world.msg=text=>message=text
  sell();assert.match(message,/goods/);assert.equal(land.vehicles[v.id],v);assert.equal(land.trunks[v.id].goods.ore,1)
  land.trunks[v.id].goods.ore=0;land.trunks[v.id].rack={axe:{grade:1}}
  sell();assert.match(message,/equipment/);assert(land.trunks[v.id].rack.axe)
  delete land.trunks[v.id].rack;sell()
  assert.equal(land.vehicles[v.id],undefined);assert.equal(land.trunks[v.id],undefined)
  assert.equal(p.gold,500-o.cost+worth[o.kind])
 }
 assert.deepEqual(kinds,new Set(Object.keys(machines)))
})
test('an older lake keeps each parked vehicle and its loaded trunk',()=>{
 const world=new World(),p=world.add('rowan','Rowan'),land=world.w.province
 land.trunks={}
 for(const [i,kind] of Object.keys(machines).entries()){
  const id=++world.w.serial,x=-22445-i*8,z=-536
  land.vehicles[id]=vehicle(id,kind,p.id,kind==='plane'?stock.find(v=>v.kind==='plane'):{x,z,y:world.atlas.height(x,z),yaw:1.2})
  land.trunks[id]={goods:{wood:i+1},locked:true,lay:[]}
 }
 delete land.roadside
 const old=world.save(),restored=new World(structuredClone(old)).save().w.province
 assert.deepEqual(restored.vehicles,land.vehicles)
 assert.deepEqual(restored.trunks,land.trunks)
})

test('at every keeper, kin can bring an idle vehicle but only its owner can sell it',()=>{
 for(const d of dealers){
  const world=new World(),p=world.add('rowan','Rowan'),owner=world.add('oak','Oak')
  const {w}=world,land=w.province,site=siteById.get(d.id),m=site.marks[0],bay=d.bays[0]
  const id=++w.serial,v=vehicle(id,bay.kind,owner.id,{...bay,x:bay.x+300})
  land.vehicles[id]=v
  land.sold={[bay.id]:1000}
  p.first={s:9};p.gold=100;p.travel=markAt(site,m)
  const act=op=>world.action(p,{type:'dealer',op,id,at:d.id})
  const choice=k=>m.talk.nodes.first.choices.find(c=>c.act===k).when(p,w)
  act('fetch');assert.equal(p.gold,100)
  p.kin=[owner.id]
  assert.ok(choice('fetch'));assert.ok(!choice('sell'))
  owner.travel={ride:id,passenger:true}
  act('fetch');assert.equal(p.gold,100)
  owner.travel=null
  land.casualties={[d.id+'.keeper']:{back:w.time+50}}
  act('fetch');assert.equal(p.gold,100)
  delete land.casualties
  p.travel={...bay}
  act('fetch');assert.equal(p.gold,100)
  p.travel=markAt(site,m)
  act('fetch');assert.equal(p.gold,97,d.id)
  assert.equal(v.owner,owner.id);assert.ok(Math.abs(v.x-d.x)<50)
  act('sell');assert.equal(land.vehicles[id],v);assert.equal(p.gold,97)
  assert.ok(p.customers.includes(d.who))
 }
})

test('every display names its dealer, and using it only gives directions',async()=>{
 const {makeDealers}=await import('../src/dealers.js')
 const g={w:{province:{}},p:{}},notes=[]
 const ui=makeDealers(g,{note:text=>notes.push(text),send:()=>assert.fail('sent a trade from the display')})
 for(const d of dealers)for(const b of d.bays){
  const item=offer(g.w.province,b)
  g.walker={x:b.x,z:b.z+.8,yaw:0}
  const hint=ui.at()
  assert.ok(hint.text.includes(item.name)&&hint.text.includes(item.cost+' crowns')&&hint.text.includes('Talk to '+d.who),b.id)
  hint.go()
  assert.ok(notes.pop().includes(d.who))
 }
})

const yards=waySites.filter(s=>s.trade)

test('every livery, motor works and flying-boat dealer returns to stock after advice',()=>{
 assert(yards.length>=9,'expected all yards')
 const p={id:'p1',tales:[],keeps:[]},w={province:{vehicles:{}}}
 for(const site of yards){
  const mark=site.marks[0],first=choices(site,mark,'first',p,w,false)
  const asks=first.filter(c=>c.to&&!c.leave)
  assert(asks.length>=2,site.id+' has advice choices')
  const gone=new Set()
  for(const ask of asks){
   gone.add(ask.i)
   const more=followUp(site,mark,'first',ask.to,gone,p,w,false)
   assert(more.some(c=>c.act==='stock'),site.id+' keeps stock open after '+ask.to)
  }
 }
})

test('dealer dialogue uses direct speech without unseen stage-direction prose',()=>{
 for(const site of yards){
  const nodes=site.marks[0].talk.nodes
  for(const [id,node] of Object.entries(nodes)){
   assert(node.text.startsWith('“')&&node.text.endsWith('”'),site.id+'.'+id+' has outer narration: '+node.text)
   // No stage directions inserted between closing and opening quotes.
   assert(!/”[^“]+“/.test(node.text),site.id+'.'+id+' has stage direction: '+node.text)
  }
 }
 const src=fs.readFileSync(new URL('../src/dealers.js',import.meta.url),'utf8')
 for(const bad of ['walk down the row','walked round, twice','rope is put into your hand','shake hands on it','money goes into the tool box','you are told, kindly']){
  assert(!src.includes(bad),'stage direction still in src/dealers.js: '+bad)
 }
})
