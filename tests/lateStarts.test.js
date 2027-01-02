import assert from 'node:assert/strict'
import test from 'node:test'
import {starts,buildStart,placePlayer} from '../server/starts.js'
import {gangway} from '../shared/gangway.js'
import {wayUp,friendly} from '../shared/crewmates.js'
import {ahead} from '../shared/transport.js'
import {range} from '../shared/navy.js'

function start(id){
 const point=starts.get(id),world=buildStart(point,[{key:'rowan',name:'Rowan'}])
 const join=()=>{
  const guest=world.add('iris','Iris')
  placePlayer(world,guest,1,point)
  return guest
 }
 return {world,p:world.people.rowan,join}
}

for(const id of ['brig','stalls']){
 test(id+' admits an invited player up the plank',()=>{
  const {world,p,join}=start(id),guest=join()
  assert.ok(friendly(p,guest))
  assert.equal(wayUp(world.atlas,world.w.province,p.ship,guest.travel),'plank')
  world.action(guest,{type:'mate',op:'aboard',id:p.id})
  assert.ok(guest.travel.aboard)
  assert.equal(guest.ship,p.ship)
 })
 test(id+' admits an invited player after cast off',()=>{
  const {world,p,join}=start(id),s=p.ship
  const g=gangway(world.atlas,world.w.province,s)
  world.action(p,{type:'expedition',op:'board',rev:s.rev})
  Object.assign(p.travel,g.helm,{y:g.wheel.at.y})
  world.action(p,{type:'expedition',op:'cast',rev:s.rev})
  assert.ok(s.active)
  const guest=join()
  assert.equal(guest.mate,p.id)
  assert.equal(guest.ship,s)
  assert.ok(guest.own&&guest.own!==s)
  assert.equal(guest.travel,null)
  assert.match(guest.jobs.outing.text,/aboard/)
 })
}

test('the fishing invitation works after the hut is hitched again',()=>{
 const {world,p,join}=start('ice')
 const rig=Object.values(world.w.province.vehicles).find(o=>o.hut?.bolted)
 Object.assign(p.travel,ahead(rig,0,2))
 world.action(p,{type:'transport',op:'hitch',id:rig.id})
 assert.ok(!rig.hut.bolted)
 const guest=join()
 assert.ok(range(guest.travel,p.travel)<3)
 assert.equal(guest.worn.body,'furCoat')
 assert.match(guest.jobs.outing.text,/hut has moved/)
})
