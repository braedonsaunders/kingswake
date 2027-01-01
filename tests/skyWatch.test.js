import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from './sailors.js'
import {launch} from '../shared/skiffs.js'
import {DAY} from '../shared/skies.js'
import {overhead} from '../shared/waterMeetings.js'
import {shadow,tickShadows} from '../server/skyWatch.js'
import {cabinOf} from '../shared/cabins.js'
import {deckhand} from '../server/stations.js'

const lake={x:39900,z:4450,yaw:0}
function row(){
 const w=new World(),p=w.add('one','Rower')
 w.waterMeetings.newUntil.clear()
 const v=w.w.province.skiffs.test={...launch(lake.x,lake.z,0),v:1}
 p.travel={...lake,y:-.5,steps:0,seat:0,row:'test',pitch:0}
 p.firstWatch=0;w.w.time=500
 const tick=n=>{for(let i=0;i<n;i++)w.tick()}
 tick(55)
 const e=overhead(w.w,p.id)
 assert.equal(e.shadow.phase,'circle')
 assert.equal(w.w.province.enemies.filter(e=>e.shadow).length,1)
 return {w,p,v,e,tick}
}

test('a single fish buys passage at all watches and cannot be charged twice',()=>{
 const {w,p,v,e,tick}=row()
 const gift={type:'meeting',id:'sky.'+e.id}
 p.goods.fish=0;w.action(p,gift)
 assert.equal(e.shadow.phase,'circle')
 p.goods.fish=2;w.action(p,gift);w.action(p,gift)
 assert.equal(p.goods.fish,1)
 assert.equal(p.standing.krell,5)
 assert.equal(p.skyPass,w.w.time+3*DAY)
 tick(60)
 assert.equal(e.taken,'fish')
 assert.equal(e.shadow.phase,'leave')
 tick(160)
 assert.ok(!w.w.province.enemies.includes(e))
 w.w.time+=400
 assert.equal(shadow(w,{...v,key:'R:test',members:[p],p}),false)
})

test('a warning stone misses before the one stoop, and stolen goods fall back to the lake',()=>{
 const {w,p,e,tick}=row()
 p.goods.grain=3
 tick(80)
 assert.ok(e.shadow.stone)
 tick(55)
 assert.equal(p.hp,100)
 assert.equal(e.shadow.phase,'warn')
 assert.ok(!e.shadow.stone)
 tick(22)
 assert.equal(e.shadow.phase,'leave')
 assert.equal(p.goods.grain,2)
 assert.equal(p.hp,92)
 w.marches.strike(e,p.travel,200)
 const bag=w.w.province.loot.at(-1)
 assert.ok(bag.wet&&bag.y===0)
 assert.equal(bag.goods.grain,1)
})

test('a waiting shield stops the rake and a last moment guard grounds the watch until it yields',()=>{
 for(const late of [false,true]){
  const {w,p,v,e,tick}=row()
  p.gear.steel=1
  tick(130)
  for(let i=0;i<32&&!['leave','ground'].includes(e.shadow.phase);i++){
   const look=Math.atan2(e.x-p.travel.x,p.travel.z-e.z)
   w.action(p,{type:'skiff',op:'move',...lake,look,pitch:0,v:v.v,tool:'sword',guard:!late||e.y<6})
   tick(1)
  }
  assert.equal(p.hp,100)
  assert.equal(e.shadow.phase,late?'ground':'leave')
  if(late){
   assert.ok(!e.flight)
   tick(78)
   assert.ok(e.surrendered&&e.calm)
  }
 }
})

test('watch breaks off for a sleeper, an absent sailor, a home or a boat beyond the cliffs',()=>{
 for(const reason of ['sleep','away','home','range']){
  const {w,p,v,e}=row()
  if(reason==='sleep')p.resting=true
  if(reason==='away')w.still.add(p.id)
  if(reason==='home')w.w.province.builds.push({...lake,kind:'cottage',done:true})
  if(reason==='range')e.x=v.x=4200
  tickShadows(w)
  assert.equal(e.shadow.phase,'leave',reason)
  assert.equal(p.hp,100)
 }
})

function sail(){
 const w=new World(),p=w.add('one','Sailor'),s=p.ship
 p.travel=null;w.w.time=500
 Object.assign(s,lake,{active:true,yard:false,sail:2,canvas:1,speed:3,anchor:false})
 const visit=members=>shadow(w,{...lake,key:'S:'+s.id,members,p,isShip:true})
 const tick=n=>{for(let i=0;i<n;i++){w.w.time+=.1;tickShadows(w)}}
 return {w,p,s,visit,tick}
}
test('one stoop on a crew, with a second bird aloft, and the crew can take cover',()=>{
 for(const cover of [false,true]){
  const {w,p,s,visit,tick}=sail()
  const q=w.add('two','Lookout');q.travel=null;q.ship=s
  assert.ok(visit([p,q]))
  assert.equal(w.w.province.enemies.filter(e=>e.shadow).length,2)
  tick(140)
  if(cover)s.brace=8
  tick(90)
  assert.equal(s.rig,cover?100:91)
  assert.equal(p.hp,100)
 }
})
test('the watch can knock a sailor over the rail when the helm is left free',()=>{
 const {w,p,s,visit,tick}=sail()
 visit([p])
 s.wheel=-1
 w.helms.set(p.id,{})
 const d=deckhand(w,p)
 Object.assign(d,{x:2,z:0,y:1.3})
 tick(210)
 assert.ok(p.travel?.fall)
})

test('a sailor under the companion hood is safe',()=>{
 const {w,p,s,visit,tick}=sail()
 visit([p])
 s.wheel=-1
 w.helms.set(p.id,{})
 const d=deckhand(w,p),c=cabinOf(s.hull)
 Object.assign(d,{x:c.x,z:c.z+.45,y:c.floor})
 tick(1)
 assert.ok(!overhead(w.w,p.id))
 tick(200)
 assert.equal(s.rig,100)
 assert.ok(!p.travel)
})

test('a rower with the oars in can drive a swooper off with an arrow',()=>{
 const {w,p,e,tick}=row()
 p.gear.bow=1
 w.action(p,{type:'skiff',op:'move',...lake,look:0,pitch:0,tool:'bow',aim:true})
 assert.equal(p.tool,'bow')
 // Put the circling fighter directly ahead as the arrow leaves the string.
 Object.assign(e,{x:p.travel.x,z:p.travel.z-3,y:.3})
 w.action(p,{type:'expedition',op:'attack'})
 tick(2)
 assert.ok(e.hp<e.full)
 assert.equal(e.shadow.phase,'leave')
})

test('A wyvern warns the whole deck, turns aside over a claim and cannot dislodge the crew',()=>{
 const said=[],w=new World(undefined,m=>said.push(m.text||'')),p=w.add('one','Rower'),s=p.ship
 p.travel=null;p.atYard=false
 w.w.time=500
 Object.assign(s,lake,{active:true,hull:'packet',anchor:false,lift:190})
 const group={...lake,p,isShip:true,key:'S:'+s.id,members:[p]}
 const tick=n=>{for(let i=0;i<n;i++){w.w.time+=.1;tickShadows(w)}}
 assert.ok(shadow(w,group))
 const e=w.w.province.enemies.find(o=>o.wyvern)
 assert.ok(e&&e.y>200)
 tick(96)
 assert.equal(e.shadow.phase,'warn')
 assert.ok(said.some(line=>line.includes('brace')))
 const before=s.rig
 s.brace=8;tick(130)
 assert.equal(e.shadow.phase,'leave')
 assert.equal(s.rig,before);assert.ok(s.active&&!p.travel)
 tick(150)
 w.w.province.holds=[{...lake}]
 assert.equal(shadow(w,group),false)
})
