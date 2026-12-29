import test from 'node:test'
import {trafficNear} from '../server/marine.js'
import assert from 'node:assert/strict'
import {World} from '../server/world.js'
import {loadAtlas} from '../server/atlas.js'
import {races,crossed,gateAt,gatesOf,cupOf,clock} from '../shared/races.js'
import {bearing,wrap,specs} from '../shared/navy.js'

const atlas=loadAtlas(),copy=v=>JSON.parse(JSON.stringify(v))
function afloat(c,hull='swift',saved){
 const events=[],w=new World(saved,e=>events.push(copy(e))),p=w.add('one','Iris'),s=p.ship,[x,z,yaw]=c.gates[0]
 p.travel=null;p.atYard=false
 Object.assign(s,{hull,active:true,anchor:false,sail:3,canvas:1,x:x-Math.sin(yaw)*120,z:z+Math.cos(yaw)*120,yaw,speed:6,hp:specs({...s,hull}).hp,crew:specs({...s,hull}).hands,grace:1e9,total:0,ambush:1e9})
 return {w,p,s,events}
}
// Lines up on each pair of buoys, goes through, and turns back for one that was missed.
function steer(p,s,c){
 const n=p.race?.g||0,[x,z,yaw]=gateAt(c,n),fx=Math.sin(yaw),fz=-Math.cos(yaw),ahead=(s.x-x)*fx+(s.z-z)*fz,off=(s.x-x)*Math.cos(yaw)+(s.z-z)*Math.sin(yaw)
 const lead=ahead>0?-90:Math.min(45,ahead+Math.max(38,Math.abs(off)*1.1+22)),to={x:x+fx*lead,z:z+fz*lead}
 return Math.max(-1,Math.min(1,wrap(bearing(s,to)-s.yaw)*2.4-s.turn*.8))
}
function sail({w,p,s,events},c,limit=900){
 for(let i=0;i<limit*10;i++){
  if(i%2===0)w.action(p,{type:'navy',op:'helm',rev:s.rev,helm:steer(p,s,c),oars:0})
  w.tick()
  const end=events.find(e=>e.type==='race'&&(e.op==='finish'||e.op==='off'));if(end)return end
 }
 return null
}

test('every course is sailable, buoyed in water, and never doubles back on itself',()=>{
 for(const c of races){
  assert.ok(c.gates.length>=8&&c.length>1500&&c.length<5000,c.id)
  for(const [x,z,yaw,w] of c.gates)for(const f of [-1,0,1])assert.ok(atlas.height(x+f*w*Math.cos(yaw),z+f*w*Math.sin(yaw))<-1.5,c.id+' '+x+','+z)
  for(let i=0;i<c.way.length-1;i++)assert.ok(atlas.height(...c.way[i])<-3,c.id+' line '+i)
  assert.ok(c.cups[0]<c.cups[1]&&c.cups[1]<c.cups[2])
  assert.equal(cupOf(c,c.cups[0]-1),3);assert.equal(cupOf(c,c.cups[2]+9),0)
 }
})

test('a gate counts one way only, and only between its buoys',()=>{
 const g=[0,0,0,25]
 assert.equal(crossed(g,{x:5,z:2},{x:5,z:-2}).off,.2)
 assert.equal(crossed(g,{x:5,z:-2},{x:5,z:2}),null)
 assert.equal(crossed(g,{x:40,z:2},{x:40,z:-2}),null)
 assert.equal(clock(125.34),'2:05.3')
})

test('each course can be finished, is timed by the lake, and leaves a boat to chase',()=>{
 for(const c of races){
  const v=afloat(c),end=sail(v,c)
  assert.equal(end?.op,'finish',c.id+' '+JSON.stringify(end))
  console.log(c.id,'Tern',clock(end.t),'cup',end.cup,c.cups.map(clock).join(' '),'clean',v.events.filter(e=>e.clean).length)
  const list=v.w.w.province.races[c.id];assert.equal(list[0].name,'Iris');assert.equal(list[0].t,end.t)
  const ghost=v.w.ghosts[c.id];assert.ok(Math.abs(ghost.path.length-end.t)<3);assert.equal(ghost.splits.length,gatesOf(c)-1)
  // It is in the save, and is only handed over at the line.
  const saved=copy(v.w.save()),again=afloat(c,'heron',saved);assert.ok(!JSON.stringify(again.w.snap()).includes('"path"'))
  const second=sail(again,c);assert.ok(again.events.some(e=>e.type==='raceGhost'&&e.only===again.p.id));assert.ok(second.op==='finish')
  console.log(c.id,'Heron',clock(second.t),'cup',second.cup)
  assert.equal(again.w.w.province.races[c.id].length,1,'one line for each person')
 }
})

test('fast passage, going ashore and wandering off all end a race without a word against anybody',()=>{
 const c=races[0]
 for(const [why,f] of [['fast',({s,w})=>{for(let i=0;i<20&&trafficNear(w,s).some(q=>Math.hypot(q.x-s.x,q.z-s.z)<170);i++)s.x+=60;s.passage=true}],['ashore',({s})=>{s.active=false}],['far',({s})=>{s.x+=4000}]]){
  const v=afloat(c);for(let i=0;i<600&&!v.p.race;i++)v.w.tick()
  assert.ok(v.p.race);f(v);v.w.tick();v.w.tick();assert.equal(v.p.race,null);assert.equal(v.events.filter(e=>e.type==='race').at(-1).why,why)
 }
})
