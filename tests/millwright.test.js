import test from 'node:test'
import assert from 'node:assert/strict'
import {buildStart,starts} from '../server/starts.js'
import {mill,plug,braces,witness,millTask,boards,raftTop} from '../shared/millwright.js'
import {nearbyGround,walkable} from '../shared/lakeside.js'
import {surveyDens} from '../server/greatBeasts.js'
import {yearStartFor} from '../shared/season.js'
import {casts,worldPose} from '../shared/population.js'

function notch(){
 const world=buildStart(starts.get('millwright'),[{key:'a',name:'Rowan'},{key:'b',name:'Iris'}],()=>{})
 const [a,b]=world.active.values(),{w,atlas}=world,v=w.province
 const tick=n=>{for(let j=0;j<n;j++)world.tick()}
 const act=(p,mill)=>{tick(3);world.action(p,{type:'blood',mill})}
 const at=(p,o)=>Object.assign(p.travel,{x:o.x,z:o.z,y:atlas.height(o.x,o.z)})
 world.tick()
 const s=v.encounters.millwright
 return {a,b,w,world,v,atlas,act,at,tick,s}
}
for(const duo of [false,true])test('open the boom '+(duo?'with a hand on the plug':'with a branch wedged in the gap'),()=>{
 const {a,b,w,v,act,at,tick,s}=notch()
 const start=w.time
 assert.ok(s.here&&!v.tracks['den:millwright/0'])
 act(a,'pry');assert.equal(s.open,undefined)
 for(const p of duo?[a,b]:[a]){
  at(p,witness);act(p,'join')
 }
 for(const i of [0,1,2]){
  const p=duo?b:a
  at(p,plug);act(p,'pry')
  assert.equal(s.open,w.time)
  tick(19)
  if(!duo){act(p,'wedge');assert.equal(s.wedged,true);tick(54)}
  else tick(16)
  at(a,braces[i]);act(a,'cut')
  assert.equal(s.sawn,true)
  if(duo){tick(10);act(b,'pry');assert.equal(s.open,w.time)}
  tick(21);act(a,'cut')
  assert.ok(s.swing>w.time)
  if(i===1){
   tick(55)
   assert.equal(s.turn,1)
   assert.equal(a.hp,100)
   at(p,plug);act(p,'pry');tick(21);act(p,'wedge');tick(43)
   at(a,braces[i]);act(a,'cut');assert.ok(s.swing>w.time)
  }
  at(a,{x:braces[i].x,z:braces[i].z-4})
  tick(34)
  assert.equal(s.turn,i+1)
 }
 assert.equal(millTask(s,a.travel,w.time).op,'lower')
 at(a,braces[2]);act(a,'lower')
 assert.equal(s.home,w.time)
 assert.ok(a.gifts.raftwood)
 assert.equal(a.stores['hunt-raftwood'],1)
 assert.equal(b.stores['hunt-raftwood']||0,duo?1:0)
 assert.equal(!!b.gifts?.raftwood,duo)
 assert.ok(w.time-start<150)
 tick(390)
 assert.equal(v.encounters.millwright.turn,duo?3:0)
})
test('Venn waits for June, nobody works while away, the lodge gives way to a claim',()=>{
 const {a,b,atlas,w,world,v,s,act,at,tick}=notch()
 const c=casts.find(o=>o.id==='millwright')
 const pose=()=>worldPose(c,c.people[0],w,atlas)
 const scan=()=>surveyDens(world.marches,[a.travel,b.travel])
 assert.equal(pose().x,witness.x)
 for(const p of [witness,plug,...braces]){
  const q=at(a,p);assert.ok(walkable(atlas,q,q.x,q.z,v))
 }
 const x=mill.x+7
 assert.ok(!walkable(atlas,at(a,{x,z:mill.z-5}),x,mill.z-4.35,v))
 at(a,witness);act(a,'join');at(a,plug);act(a,'pry');tick(40)
 at(a,braces[0]);act(a,'cut')
 for(const p of [a,b])at(p,{x:mill.x+250,z:mill.z})
 scan();assert.ok(!pose())
 at(a,witness);scan()
 assert.ok(s.sawn&&!s.open)
 v.holds=[{x:mill.x+410,z:mill.z}];scan()
 assert.ok(!pose())
 v.holds.pop()
 w.yearStart=yearStartFor(w.time,7,2);scan()
 assert.ok(!pose())
})
test('Raftwood carries a second person over shallow water and spends nothing on land',()=>{
 const {a,b,w,world,v,at,atlas,tick}=notch()
 a.blood='raftwood';a.gifts={raftwood:{at:w.time}};a.will=100
 const tap=()=>world.action(a,{type:'blood',tap:true})
 const x=mill.x+11,z=mill.z-17
 Object.assign(at(a,{x,z}),{yaw:Math.PI});tap()
 assert.equal(a.will,100)
 a.travel.yaw=0
 v.holds=[{x:x+410,z}];tap();assert.equal(a.will,100)
 v.holds.pop()
 tap();assert.equal(a.will,76)
 const q=at(b,{x,z})
 for(let i=1;i<boards*2;i++){
  const step={...q}
  assert.ok(walkable(atlas,step,x,z-i*.5,v))
  Object.assign(q,step)
  assert.equal(q.y,raftTop)
 }
 assert.ok(atlas.height(x,q.z)<-1.2)
 tick(325)
 assert.ok(nearbyGround(atlas,q,q.x,q.z,v)<-1.2)
})
test('the wet bank has room to get around her to all three cuts on foot',()=>{
 const {a,w,v,s,act,at,tick,atlas}=notch(),q=a.travel
 at(a,witness)
 act(a,'join')
 function walk(x,z){
  const n=Math.ceil(Math.hypot(q.x-x,q.z-z)/.31)
  for(let i=n;i>0;i--){
   const u=q.x+(x-q.x)/i,b=q.z+(z-q.z)/i
   assert.ok(walkable(atlas,q,u,b,v),[s.turn,u-mill.x,b-mill.z,w.time].join(' '))
   tick(1)
  }
 }
 for(const brace of braces){
  walk(plug.x+1.43,mill.z-7.14)
  walk(plug.x+1.43,plug.z+1.15)
  act(a,'pry');tick(20);act(a,'wedge')
  walk(plug.x+1.43,mill.z-8.1)
  walk(brace.x,brace.z-1.31)
  act(a,'cut');tick(21);act(a,'cut')
  assert.ok(s.swing)
  walk(brace.x,brace.z-3.72)
  tick(31)
  assert.equal(s.turn,braces.indexOf(brace)+1)
 }
 walk(braces[2].x,braces[2].z-1.31)
 act(a,'lower')
 assert.ok(s.home)
})
