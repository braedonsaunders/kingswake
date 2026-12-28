import {test} from 'node:test'
import assert from 'node:assert/strict'
import {uniform,passBy} from '../src/watchPath.js'

test('watch colours match, but guards on the same beat have distinct faces and builds',()=>{
 const people=new Set()
 for(let i=1;i<=7;i++){
  const p=uniform(-i,123)
  assert.equal(p.look.top,123);assert.deepEqual(p,uniform(-i,123))
  people.add([p.kind,...p.look.shape].join())
  assert.notEqual(p.kind,uniform(-i-1,123).kind)
 }
 assert.equal(people.size,7)
})

test('a patrol clears both speakers, takes the open side, and rejoins its beat smoothly',()=>{
 for(const sign of [1,-1])for(const angle of [0,Math.PI/2,.45,2.1]){
  const actor={},town={blocked:(x,z)=>x*sign>1.55,ground:()=>1},shot={face:{x:0,z:0},eye:{x:1.9*Math.cos(angle),z:1.9*Math.sin(angle)}}
  const e={angle:0},dt=1/30
  let was
  for(let i=0;i<374;i++){
   const q={x:0,y:1,z:7-i*dt*1.24},next=passBy(actor,e,q,shot,town,dt)
   if(was)assert.ok(Math.hypot(was.x-next.x,was.z-next.z)<.128)
   assert.ok(!town.blocked(next.x,next.z))
   assert.ok(Math.hypot(next.x,next.z)>1.3)
   assert.ok(Math.hypot(next.x-shot.eye.x,next.z-shot.eye.z)>.82)
   was=next
  }
  assert.ok(Math.abs(was.x)<.1)
 }
})
test('an officer in combat stays on the server position',()=>{
 const q={x:0,y:1,z:1}
 assert.equal(passBy({pass:{}},{target:1},q,{},null,.03),q)
})
