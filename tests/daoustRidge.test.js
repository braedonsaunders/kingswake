import test from 'node:test'
import assert from 'node:assert/strict'
import '../shared/wonders.js'
import {siteById,markAt} from '../shared/sites.js'
import {reserveAt} from '../shared/reserves.js'
import {script} from '../tools/audio/script.mjs'
import {pairAction,leavePair} from '../server/pair.js'
import {pairConfig} from '../shared/pair.js'

test('Daoust Ridge Waystation meets settlement, clearance, voices and zero-em-dash rules',()=>{
 const site=siteById.get('daoust-ridge-waystation')
 assert.ok(site,'daoust-ridge-waystation registered in siteById')
 assert.ok(!reserveAt(site.x,site.z),'outside all First Nations reserves')
 assert.ok(Math.hypot(site.x-(-30703),site.z-3919)>3000,'clear of SW Hwy 64 city')
 assert.ok(Math.hypot(site.x-(-1997),site.z-(-13280))>3000,'clear of Sturgeon city')
 const st=site.settle
 assert.ok((st.buildings||[]).length>=12,'at least 12 buildings')
 const openBuildings=(st.buildings||[]).filter(b=>b.open)
 assert.ok(openBuildings.length>=6,'at least 6 enterable buildings')
 assert.ok(st.people.length>=6,'at least 6 residents')
 for(const p of st.people){
  assert.ok(!p.voiceAfter,p.id+' has a voice')
 }
 assert.equal(script().filter(r=>r.id.includes('daoust-ridge-waystation')).length,st.people.length*3,'everybody says hello, passes a word and knows a face again')
 assert.ok((st.jobs||[]).length>=2,'at least 2 multi-step jobs')
 assert.ok((st.doings||[]).length>=5,'at least 5 interactive doings')
 assert.ok(!JSON.stringify(st).includes('\u2014'),'no em dashes anywhere in settlement text')
})

test('Two-player Heliotrope Ridge-Signal works solo with Duncan and paired with a second player',()=>{
 const site=siteById.get('daoust-ridge-waystation')
 const mark=site.marks.find(m=>m.id==='do.heliotrope-signal')
 assert.ok(mark,'do.heliotrope-signal mark present')
 const cfg=pairConfig(site,mark)
 assert.equal(cfg.kind,'heliotrope')

 const mkWorld=()=>{
  const msgs=[],emits=[],state={}
  const world={
   w:{time:500,province:{sites:{state}}},
   active:new Map(),
   cool:new Map(),
   msg(text,kind,to){msgs.push({text,kind,to})},
   emit(ev){emits.push(ev)}
  }
  return {world,msgs,emits,state}
 }
 const at=markAt(site,mark,500,{time:500})
 const mkPlayer=(id,name,dx=0,dz=0)=>({
  id,name,hp:100,down:false,tales:[],ways:[],goods:{},
  travel:{x:at.x+dx,y:at.y,z:at.z+dz,yaw:0,row:false,swim:false,seat:false,cart:false,deck:false,aboard:false,ride:false}
 })

 // Solo: starts immediately with Duncan McAllister fallback
 {
  const {world,msgs,state}=mkWorld()
  const p1=mkPlayer(1,'Alice')
  world.active.set(1,p1)
  const ok=pairAction(world,p1,site,mark,{fail:m=>assert.fail(m),tell:()=>{}})
  assert.equal(ok,true)
  assert.equal(p1.doing?.k,'signal')
  assert.equal(state['daoust-ridge-waystation.signal']?.paired,false)
  assert.ok(msgs.some(m=>m.text.includes('Duncan McAllister')),'mentions Duncan fallback')
  leavePair(world,p1,'step')
  assert.equal(p1.doing,undefined)
 }

 // Two players: first offers, second joins, both get beacon oil and paired signal state
 {
  const {world,msgs,state}=mkWorld()
  const p1=mkPlayer(1,'Alice',0,0)
  const p2=mkPlayer(2,'Bob',-8,0)
  world.active.set(1,p1)
  world.active.set(2,p2)
  assert.equal(pairAction(world,p1,site,mark,{fail:m=>assert.fail(m),tell:()=>{}}),true)
  assert.ok(p1.pair,'p1 enters waiting offer when p2 is nearby')
  assert.equal(pairAction(world,p2,site,mark,{fail:m=>assert.fail(m),tell:()=>{}}),true)
  assert.equal(p1.doing?.k,'signal')
  assert.equal(p2.doing?.k,'signal')
  assert.equal(state['daoust-ridge-waystation.signal']?.paired,true)
  assert.equal(p1.goods.oil,1,'host receives beacon oil')
  assert.equal(p2.goods.oil,1,'guest receives beacon oil')
  assert.ok(msgs.some(m=>m.to===1&&m.text.includes('Bob')),'host message names partner')
  assert.ok(msgs.some(m=>m.to===2&&m.text.includes('Alice')),'guest message names host')
  leavePair(world,p1,'step')
  assert.equal(p1.doing,undefined)
  assert.equal(p2.doing,undefined,'leaving frees partner on same tick')
 }
})
