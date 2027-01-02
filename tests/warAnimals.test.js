import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from './sailors.js'
import {campPoint} from '../shared/combat.js'
import {hideouts} from '../shared/marches.js'
import {teams} from '../shared/warAnimals.js'
import {hitAnimal,tickHunt} from '../server/hunt.js'
import {attacks} from '../shared/hunt.js'
import {distance} from '../shared/rules.js'

const watch=(world,team)=>Object.values(world.w.province.tracks).find(e=>e.team===team)
function post(id){
 const world=new World(),p=world.add('one','First'),friend=world.add('two','Second')
 const c=hideouts.find(c=>c.id==='den-'+id),{w}=world,v=w.province,game=world.marches
 w.time=630
 for(const [i,o] of [p,friend].entries()){
  const q=o.travel={...campPoint(c,2*i,36),yaw:0,pitch:0}
  q.y=world.atlas.height(q.x,q.z)
 }
 const tick=(n=1)=>{for(let i=0;i<n;i++)world.tick()}
 tick(3)
 const state=v.encounters[c.id],lead=v.enemies.find(e=>e.id===state.driver)
 return {world,w,v,game,p,friend,lead,c,state,tick}
}
for(const [camp,team] of [['mine','charger'],['flint','bull'],['boulder','hound'],['keep','hart'],['quarry','claw'],['crag','scout'],['depot','saddle']]){
 test(team+' follows the watch, commits to a line and stands down with the handler',()=>{
  const {world,w,game,p,friend,lead}=post(camp),e=watch(world,team)
  assert.equal(lead.people,teams[team].people)
  assert.ok(distance(e,lead)<6)
  const q=p.travel,other=friend.travel,hits=[],rhythm={}
  const step=()=>{
   w.time+=.1
   tickHunt(game,[q,other],{visible:()=>true,stance:()=>rhythm,defend:(g,p,e,n)=>hits.push([p.id,n])})
  }
  Object.assign(q,{x:e.x,z:e.z-1,y:e.y})
  lead.target=q.id;lead.act='';e.next=0
  step()
  assert.ok(e.wind)
  assert.ok(attacks[e.move].wind>=.8&&attacks[e.move].lock>=.35)
  while(w.time<e.launch-.15)step()
  assert.equal(hits.length,0)
  q.x+=4
  for(let i=0;i<9;i++)step()
  assert.equal(hits.length,0)
  Object.assign(other,{x:e.x,z:e.z-1,y:e.y})
  lead.target=other.id
  for(let i=0;i<65&&!hits.length;i++)step()
  assert.deepEqual(hits,[[friend.id,attacks[e.move].damage]])
  lead.surrendered=true
  step()
  assert.ok(!e.wind&&!e.target)
 })
}
test('the company keeps wounds, respects a new claim and never reissues a dead mount',()=>{
 const {world,game,tick,p,v}=post('mine')
 const e=watch(world,'charger')
 hitAnimal(game,e,p.travel,18)
 const save=new World(JSON.parse(JSON.stringify(world.save())))
 save.add('one','First')
 for(let i=0;i<4;i++)save.tick()
 assert.equal(watch(save,'charger')?.hp,e.hp)
 hitAnimal(game,e,p.travel,1000)
 tick(30)
 assert.ok(!watch(world,'charger'))
 const a=post('flint'),b=watch(a.world,'bull')
 a.v.builds.push({kind:'claim',x:b.x+395,z:b.z})
 a.tick()
 assert.ok(!watch(a.world,'bull'))
 assert.equal(Object.values(v.vehicles).some(o=>o.look?.team),false)
})
test('one spared mount passes through the ordinary reins to either hunter, once',()=>{
 const {world,v,state,c,tick,friend,p}=post('mine')
 for(const e of v.enemies)if(e.group===c.id)e.surrendered=true
 tick(2)
 const mount=v.vehicles[state.remount]
 assert.ok(mount?.roadside&&!watch(world,'charger'))
 for(const o of [friend,p]){
  Object.assign(o.travel,{x:mount.x+1,z:mount.z,y:mount.y})
  world.action(o,{type:'transport',op:'take',id:mount.id})
 }
 assert.equal(mount.owner,friend.id)
 assert.equal(friend.travel.ride,mount.id)
 assert.equal(p.travel.ride,undefined)
 tick(2)
 assert.equal(Object.values(v.vehicles).filter(v=>v.look?.team==='charger').length,1)
})

test('the wolves go round opposite sides and only one commits to a leap',()=>{
 const {world,w,game,p,lead}=post('wolfden'),wolves=Object.values(game.w.tracks).filter(e=>e.team==='pack')
 assert.equal(wolves.length,3)
 const q=p.travel,rhythm={},bites=new Set()
 const refs={visible:()=>true,stance:()=>rhythm,defend:(g,p,e)=>bites.add(e.id)}
 Object.assign(q,{x:lead.x,z:lead.z,y:lead.y})
 lead.target=p.id;lead.act=''
 for(let i=0;i<140;i++){
  w.time+=.1
  tickHunt(game,[q],refs)
  assert.ok(wolves.filter(e=>e.wind).length<=1)
 }
 assert.ok(bites.size>=2)
 hitAnimal(game,wolves[1],q,70)
 const save=new World(JSON.parse(JSON.stringify(world.save())))
 save.add('one','First')
 for(let i=0;i<4;i++)save.tick()
 assert.equal(Object.values(save.w.province.tracks).filter(e=>e.team==='pack').length,2)
})
test('a hawk gives away its line, misses the sidestep and comes back up',()=>{
 const {world,w,game,p,lead}=post('stakes'),e=watch(world,'hawk')
 assert.equal(e.phase,'fly')
 const q=p.travel,rhythm={},hits=[]
 Object.assign(q,{x:e.x,z:e.z,y:e.y-7})
 lead.target=p.id;lead.act='';e.next=0
 const step=()=>{
  w.time+=.1
  tickHunt(game,[q],{visible:()=>true,stance:()=>rhythm,defend:(g,p,e,n)=>hits.push(n)})
 }
 step()
 assert.ok(e.launch>w.time+1.5)
 for(let i=0;i<11;i++)step()
 q.x+=4
 for(let i=0;i<19;i++)step()
 assert.equal(hits.length,0)
 assert.ok(e.y>q.y+3)
 for(let i=0;i<88&&!hits.length;i++)step()
 assert.deepEqual(hits,[attacks.talons.damage])
})
