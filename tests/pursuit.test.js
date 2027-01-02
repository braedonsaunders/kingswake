import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from './sailors.js'
import {district} from '../shared/streets.js'
import {walkable} from '../shared/lakeside.js'
import {distance} from '../shared/rules.js'
import {prepareJustice,finishJustice,jurisdiction} from '../server/justice.js'
import {rankOf} from '../server/pursuit.js'

function step(w){
 w.w.time+=.1
 prepareJustice(w);finishJustice(w)
}
test('the inland patrol follows beyond the surveyed streets of all towns',()=>{
 const w=new World(),p=w.add('one','Marin')
 // At Salt the straight path now enters a watched quay court.
 // Follow the open diagonal to leave both patrol areas.
 const roads={
  thorn:[14,0,0],cairn:[18,2,0],lamp:[24,2,0],salt:[24,-4,.3],
  rook:[24,0,0],crown:[18,0,-.6],tarn:[-4,0,0],powder:[18,-5.3,0]
 }
 for(const port of w.atlas.ports){
  const d=district(w.atlas.source,port),[x,h,slope]=roads[port.id]||[4,0,0],z=d.high+h-.4
  p.justice={level:3,port:port.id,grace:Infinity,offenseAt:w.w.time,pursuit:true}
  p.tool='sword'
  const q=p.travel={...d.world(x,z),y:d.level(x,z),yaw:0}
  const start={...q}
  assert.ok(jurisdiction(w,q))
  step(w)
  const post=w.watch.posts.get(port.id),g=post.guards[2]
  Object.assign(g,q,{target:p.id,trail:[]})
  for(let i=1;i<=60;i++){
   const to=d.world(x+Math.sign(x)*i*.44,z+slope*i*.44)
   assert.ok(walkable(w.atlas,q,to.x,to.z,w.w.province)&&!q.swim,port.id)
   step(w)
  }
  // Beyond its own streets, even where the road runs on into the next place.
  assert.ok(jurisdiction(w,q)?.precinct!==false&&jurisdiction(w,q)?.port.name!==port.name,port.id)
  assert.ok(p.justice.pursuit,port.id+' dropped '+JSON.stringify(p.justice))
  for(let i=0;i<35&&distance(g,p.travel)>3;i++)step(w)
  assert.equal(g.target,p.id,port.id)
  assert.ok(distance(g,start)>18,port.id+' '+distance(g,start))
  const hp=p.hp
  w.still.add(p.id)
  step(w)
  assert.ok(!g.wind&&!g.target&&p.hp===hp)
  if(port.id==='veil'){
   for(let i=0;i<420&&g.trail?.length;i++)step(w)
   assert.ok(!g.trail?.length&&distance(g,start)<1)
  }
  w.still.clear()
  w.watch.posts.clear()
 }
})

test('a submerged fugitive leaves a stationary last sighting and the search winds down',()=>{
 const w=new World(),p=w.add('one','Marin')
 w.action(p,{type:'expedition',op:'land'})
 p.justice={level:2,port:'west',offenseAt:w.w.time}
 step(w)
 const post=w.watch.posts.get('west'),h=post.hunts.get(p.id),last=h.x
 Object.assign(p.travel,{swim:true,depth:1,x:last+8})
 // Nobody gives up early: the search for this warrant runs its full length.
 for(let i=0;i<470;i++)step(w)
 assert.ok(!h.cold&&p.justice.searching)
 for(let i=0;i<rankOf(p.justice).search*10;i++)step(w)
 assert.equal(h.x,last)
 assert.ok(h.cold&&!p.justice.pursuit&&post.guards.every(g=>!g.target))
})

test('a new coat after breaking sight fools the watch at a distance, never nose to nose',()=>{
 const w=new World(),p=w.add('one','Marin')
 w.action(p,{type:'expedition',op:'land'})
 p.justice={level:2,port:'west',offenseAt:w.w.time}
 step(w)
 const post=w.watch.posts.get('west'),h=post.hunts.get(p.id),g=post.guards[0],d=post.d
 Object.assign(p.travel,{swim:true,depth:1})
 for(let i=0;i<15;i++)step(w)
 p.look={...p.look,top:123456}
 Object.assign(p.travel,d.spawn,{swim:false,depth:0})
 Object.assign(g,d.world(0,d.tip-11))
 step(w)
 assert.ok(h.lost)
 Object.assign(g,d.world(0,d.tip-4))
 step(w)
 assert.ok(!h.lost)
})
test('a higher warrant carries farther and no chase lasts beyond its limit',()=>{
 for(const level of [1,2,3]){
  const w=new World(),p=w.add('one','Marin')
  w.action(p,{type:'expedition',op:'land'})
  p.justice={level,port:'west',offenseAt:w.w.time}
  step(w)
  const post=w.watch.posts.get('west'),q=p.travel
  q.x=post.gate.x+319+level*120;q.z=post.gate.z
  step(w)
  assert.ok(p.justice.pursuit)
  q.x+=2;step(w)
  assert.ok(!p.justice.pursuit&&post.guards.every(g=>!g.target))
 }
})
test('a badly hurt pursuer takes one companion back to the post',()=>{
 const w=new World(),p=w.add('one','Marin')
 w.action(p,{type:'expedition',op:'land'})
 p.justice={level:3,port:'west',offenseAt:w.w.time}
 step(w)
 const post=w.watch.posts.get('west'),[a,b]=post.guards
 a.hp=12;a.trail=Array.from({length:12},()=>({...a.path[1]}))
 Object.assign(b,{x:a.x+1,y:a.y,z:a.z,target:p.id})
 step(w)
 assert.equal(a.escort,a);assert.equal(b.escort,a)
 assert.ok(!a.wind&&!b.wind&&!a.target&&!b.target)
})

test('surface swimmers are covered by a pistol while guards keep dry feet',()=>{
 const w=new World(),p=w.add('one','Marin')
 w.action(p,{type:'expedition',op:'land'})
 p.justice={level:3,port:'west',offenseAt:w.w.time,grace:0,pursuit:true}
 step(w)
 const post=w.watch.posts.get('west'),g=post.guards[0],d=post.d
 Object.assign(p.travel,d.world(0,d.tip+6),{y:-.59,swim:true,depth:0})
 step(w)
 assert.ok(g.gun&&g.move==='shot'&&g.wind&&g.y>0)
})

test('searching for a fugitive in water never speaks ground footfall or track lines',async()=>{
 const {watchCalls,waterSearchLines}=await import('../shared/justice.js')
 const w=new World(),p=w.add('swimmer','Marin')
 w.action(p,{type:'expedition',op:'land'})
 p.justice={level:2,port:'west',offenseAt:w.w.time}
 step(w)
 const post=w.watch.posts.get('west'),h=post.hunts.get(p.id)
 Object.assign(p.travel,{swim:true,depth:1,x:h.x+8})
 const spoken=new Set()
 for(let i=0;i<260;i++){
  step(w)
  if(p.justice?.line&&p.justice.sayAt===w.w.time)spoken.add(p.justice.line)
 }
 assert.ok(waterSearchLines?.length,'expected waterSearchLines export')
 for(const line of spoken){
  assert.ok(!watchCalls.lost.includes(line),'ground lost line in water: '+line)
  assert.ok(!watchCalls.search.includes(line),'ground search line in water: '+line)
  assert.ok(!watchCalls.abandon.includes(line),'ground abandon line in water: '+line)
 }
 assert.ok([...spoken].every(l=>waterSearchLines.includes(l)||/water|shore|pier|swam/i.test(l)),'unexpected line in water: '+[...spoken].join(' | '))
})

test('a ball past a watchman alerts the post but never earns a charge',()=>{
 const w=new World(),p=w.add('one','Marin')
 w.action(p,{type:'expedition',op:'land'})
 for(const port of w.atlas.ports){
  const d=district(w.atlas,port)
  p.travel={...d.spawn,pitch:0,steps:0};p.justice=null;p.tool='hands'
  step(w)
  const post=w.watch.posts.get(port.id),g=post.guards[0]
  // Far out, firing past his ear.
  const at={x:g.x-130,y:g.y+1.5,z:g.z+.8}
  w.marches.emit({type:'combat',shore:true,kind:'report',gun:'musket',id:p.id,at,yaw:Math.PI/2,pitch:0})
  assert.equal(post.alarm.kind,'shot')
  assert.ok(!p.justice?.level&&!post.hunts.has(p.id),port.id)
  w.watch.posts.clear()
 }
})
test('four stars and more send a hunting party after somebody in the open country',()=>{
 const w=new World(),p=w.add('one','Marin')
 w.action(p,{type:'expedition',op:'land'})
 const port=w.atlas.ports.find(o=>o.id==='elm'),d=district(w.atlas,port)
 const q={...d.world(0,d.high-260),yaw:0,pitch:0,steps:0}
 q.y=w.atlas.height(q.x,q.z)
 assert.ok(!jurisdiction(w,q))
 p.jobs.done['elm.chain']=1
 p.travel=q;p.justice={level:4,port:port.id,fine:80,charge:'killing'}
 for(let i=0;i<1100&&!w.watch.posts.get('patrol.'+p.id);i++)step(w)
 const post=w.watch.posts.get('patrol.'+p.id)
 assert.ok(post?.guards.length&&p.justice.pursuit)
})
