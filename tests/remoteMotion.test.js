import test from 'node:test'
import assert from 'node:assert/strict'
import {makeMotion,actorAction,actorStep,actorTime} from '../src/remoteMotion.js'
import {tidings,heed} from '../shared/tidings.js'

const pose=(id,x)=>({id,x,y:1,z:2,angle:0})
function lake(t,x){
 const guard=pose(-1,x),bandit=pose(2,x),marine={...pose(3,130+x),deck:pose('boat',x)}
 return {stamp:t,time:t,province:{builds:[],justice:{guards:[guard]},enemies:[bandit,marine],tracks:{bear:pose('bear',x)}}}
}
test('a watchman, bandit, marine and bear within sixty metres all arrive on every tick',()=>{
 const news=tidings(),view=news.view(1),players=[{id:1,travel:pose(1,0)}]
 let state
 for(let i=0;i<100;i++){
  const w=lake(i*.1,i*.5)
  w.province.enemies[1].x=i*.5
  news.look({w,players})
  const packet=state?JSON.parse(news.since(state.rev,view)):JSON.parse(JSON.stringify({rev:news.rev,...news.welcome(view)}))
  state=heed(state,packet)
  const v=state.w.province
  for(const q of [v.justice.guards[0],...v.enemies,v.tracks.bear])assert.equal(q.x,i*.5)
 }
})
for(const ms of [40,120,200])test('render time follows '+ms+' ms transit with 30 ms jitter, even across a skipped frame',()=>{
 const hear=makeMotion(),bodies=[{},{},{},{}],transit=Math.min(.125,ms/1000)
 let n=0,w,last
 for(let i=0;i<600;i++){
  const now=i/60
  while(n*.1+ms/1000+[0,.03,-.03,.02][n%4]<=now){
   const at=n*.1
   w=lake(at,5*at);hear(w,transit,at+ms/1000+[0,.03,-.03,.02][n%4])
   n++
  }
  if(!w||i===332)continue
  w.time=now-ms/1000+transit
  const v=w.province,rows=[v.justice.guards[0],...v.enemies,v.tracks.bear]
  const feet=rows.map((q,j)=>actorStep(bodies[j],q.deck||q,w,q.id))
  if(now>1){
   for(const at of feet){
    assert.ok(Math.abs(at.x-feet[0].x)<1e-6)
    assert.ok(Math.abs(at.x-actorTime(w)*5)<.01)
    assert.ok(Math.abs(at.speed-5)<.01)
   }
   if(last!=null)assert.ok(feet[0].x>=last&&feet[0].x-last<.19)
   last=feet[0].x
  }
 }
})
test('a correction under eight metres blends without overshoot, then a late packet comes to rest',()=>{
 const p={},q=pose(1,0)
 actorStep(p,q,{time:0,stamp:0})
 const w={time:.24,stamp:.1}
 q.x=7.8
 assert.equal(actorStep(p,q,w).x,0)
 w.time=.32
 const half=actorStep(p,q,w).x
 assert.ok(half>3&&half<5)
 w.time=.42
 assert.ok(Math.abs(actorStep(p,q,w).x-7.8)<.01)
})
test('a delayed strike still shows contact before recovering on the original clock',()=>{
 const body={},e=Object.freeze({move:'pair',swung:5})
 assert.equal(actorAction(body,e,5.2).swung,5.2)
 assert.ok(Math.abs(actorAction(body,e,5.28).swung-5.1)<1e-6)
 assert.equal(actorAction(body,e,5.37),e)
 assert.equal(actorAction({},e,6),e)
 for(const q of [{...e,wind:5.6},{...e,move:'shot'}])assert.equal(actorAction({},q,5.2),q)
})
test('a foe who changes his mind comes round over several frames, the short way, and gets there',()=>{
 const body={},q={id:9,x:0,y:0,z:0,angle:3}
 let was=actorStep(body,q,{time:1,stamp:1}).angle,worst=0,w
 for(let i=1;i<=60;i++){
  const time=1+i/60
  // Told ten times a second: now he faces the other way.
  w={time,stamp:Math.floor(time*10)/10}
  const a=actorStep(body,{...q,angle:-1.6},w).angle
  worst=Math.max(worst,Math.abs(Math.atan2(Math.sin(a-was),Math.cos(a-was))));was=a
 }
 assert.ok(worst<=10/60+.001,'turned '+worst.toFixed(2)+' in one frame')
 assert.ok(Math.abs(Math.atan2(Math.sin(was+1.6),Math.cos(was+1.6)))<.01)
})
