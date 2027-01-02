import test from 'node:test'
import assert from 'node:assert/strict'
import {buildStart,starts,placePlayer} from '../server/starts.js'
import {tickTransport} from '../server/transport.js'
import {rigs} from '../shared/iceFleet.js'
import {padStart} from '../src/startGroups.js'
import {safeStart} from '../server/iceRig.js'

test('Over the rail · crew can take the yacht while the captain works the yard',()=>{
 const world=buildStart(starts.get('iron-yard'),[{name:'Rowan',key:'rowan'},{name:'Iris',key:'iris'}])
 const {w}=world,[p,q]=world.active.values(),list=w.province.vehicles
 const all=Object.values(list),s=p.ship,v=all.find(o=>o.kind==='steam'),yacht=all.find(o=>o.kind==='yacht')
 assert.match(padStart(p.jobs.outing.text),/Hold Y.*Workshop/)
 assert.match(padStart(q.jobs.outing.text),/Tap X.*Ice-Yacht/)
 assert.equal(s.hull,'liner')
 assert.ok(p.travel.aboard&&s.uid&&p.kin.includes(q.id))
 for(const kind in rigs){
  const o=all.find(o=>o.kind===kind)
  assert.ok(o.onIce&&safeStart(world,o),kind)
  if(o!==v)assert.equal(p.workshop[rigs[kind].hut],1)
 }
 const hut=v.hut.id
 const move=op=>{
  world.action(p,{type:'transport',op,id:v.id})
  assert.equal(s.iceLoad.motion.down,op==='lower')
  w.time+=4.1;tickTransport(world)
 }
 world.action(q,{type:'transport',op:'take',id:yacht.id})
 assert.equal(q.travel.ride,yacht.id)
 move('hoist')
 assert.equal(v.carrier,s.uid)
 move('lower')
 assert.ok(v.onIce&&!v.carrier)
 assert.equal(list[v.id].hut.id,hut)
})

test('a later arrival still has dry footing once the captain has left the ice',()=>{
 const point=starts.get('iron-yard'),world=buildStart(point,[{name:'Rowan',key:'rowan'}])
 const [p]=world.active.values(),list=world.w.province.vehicles
 p.ship.hull='brig'
 const yacht=Object.values(list).find(o=>o.kind==='yacht')
 yacht.onIce=false
 const q=world.add('iris','Iris')
 placePlayer(world,q,1,point)
 assert.ok(q.travel&&q.district&&!q.travel.swim)
 assert.equal(Object.values(list).filter(o=>o.kind==='yacht').length,1)
})
