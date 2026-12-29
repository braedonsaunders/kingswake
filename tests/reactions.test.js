import test from 'node:test'
import assert from 'node:assert/strict'
import {reaction,interrupt,recoil} from '../server/reactions.js'
import {World} from '../server/world.js'

test('the point of a blow, the side and the wound survive the hit',()=>{
 const e={x:0,y:0,z:0,hp:96,id:-1,angle:0,port:'elm',wind:2,follow:5,block:true}
 for(const [part,x,y] of [['head',0,1.6],['leg',0,.6],['arm',.31,1.2],['chest',0,1.14]]){
  const hit=reaction(e,{x:0,z:-2},{x,y,z:-.2},84,'pierce',1,true)
  assert.equal(hit.part,part)
  assert.equal(hit.voice,'her')
  assert.ok(hit.z>0&&hit.grave)
  recoil(e,hit,1)
  assert.ok(!e.wind&&!e.follow&&!e.block&&e.stun>2.6&&e.limp>12)
 }
})
test('a heavy hit interrupts a reload and a cut, even if the cut would land later',()=>{
 const p={id:4,aim:true,reload:{k:'musket'},guard:true}
 const pending={p},shot={p,gun:'pistol'}
 interrupt({w:{time:2},combat:{stances:new Map(),cuts:[pending,shot]}},p,{hard:true})
 assert.ok(!p.aim&&!p.reload&&!p.guard&&p.stagger>2&&pending.cancelled&&!shot.cancelled)
})
test('a pistol to the face kills a guard, even as the guard takes aim',()=>{
 const heard=[],w=new World(null,m=>heard.push(m)),p=w.add('one','Marin')
 w.action(p,{type:'expedition',op:'land'});w.tick()
 const g=w.watch.posts.values().next().value.guards[0]
 Object.assign(g,{wind:w.w.time+.1,move:'shot',gun:'pistol',target:p.id})
 Object.assign(p.travel,{x:g.x,y:g.y,z:g.z+1.35,yaw:0,pitch:.04})
 p.tool='pistol';p.gear.pistol=true;p.loaded={pistol:true}
 w.action(p,{type:'combat',move:'attack',seed:1});w.tick()
 const hit=heard.find(e=>e.enemy===g.id&&e.gun)
 assert.ok(hit?.head&&hit.fatal&&hit.wound.part==='head')
 assert.ok(!g.hp&&!g.wind)
 assert.ok(!heard.some(e=>e.id===g.id&&e.kind==='report'))
})
