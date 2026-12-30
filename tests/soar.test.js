import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../server/world.js'
import {tidings,heed} from '../shared/tidings.js'
import {whereabouts} from '../shared/crewmates.js'

const pose={x:-18390,y:12,z:2271,yaw:1,pitch:-.15,speed:0}
function together(){
 const world=new World(),a=world.add('watch','Watch'),b=world.add('swift','Swift')
 for(const p of [a,b])p.travel={x:pose.x,z:pose.z,y:world.atlas.height(pose.x,pose.z),yaw:0,pitch:0,steps:0}
 const news=tidings(),send=(p,op,q)=>world.action(p,{type:'soar',op,...q})
 news.look(world.snap())
 function client(p){
  const view=news.view(p.id)
  let state=heed(null,JSON.parse(JSON.stringify({rev:news.rev,...news.welcome(view)})))
  return ()=>{
   const m=JSON.parse(news.since(state.rev,view));state=heed(state,m)
   return {other:state.players.find(o=>o.id!==p.id),delta:m.p.find(([id])=>id!==p.id)}
  }
 }
 const watch=client(a),fly=client(b)
 return {world,a,b,send,watch,fly,tell:()=>news.look(world.snap())}
}
test('two clients see the same flight above a walker and across the lake',()=>{
 const {world,a,b,send,watch,fly,tell}=together(),start={...b.travel}
 send(b,'up',pose);tell()
 assert.deepEqual(whereabouts(watch().other),pose)
 assert.ok(fly().other.gear)
 tell();assert.deepEqual(watch().delta,[b.id])
 b.soar.at-=150
 const high={...pose,y:3600,speed:10000}
 send(b,'view',high);tell()
 const above=watch()
 assert.deepEqual(above.delta,[b.id,{air:high}])
 assert.ok(above.other.gear);assert.ok(fly().other.gear)
 b.soar.at-=150
 send(b,'view',{...high,x:0});tell()
 assert.equal(watch().other.gear,undefined);assert.equal(fly().other.gear,undefined)
 b.soar.at-=100
 send(b,'view',{...high,x:1000});tell()
 assert.deepEqual(watch().delta,[b.id,{air:{...high,x:1000}}])
 send(a,'up',pose);a.soar.at-=200
 send(a,'view',{...high,x:980});tell()
 assert.ok(watch().other.gear);assert.ok(fly().other.gear)
 assert.deepEqual(b.travel,start)
 send(b,'down');tell()
 assert.equal(watch().other.air,undefined)
 assert.deepEqual(b.travel,start)
})
test('a report cannot move the ground position, enter a save or outrun the controls',()=>{
 const {world,b,send}=together(),start={...b.travel}
 send(b,'view',pose);assert.equal(b.soar,false)
 send(b,'up',pose)
 const first=b.soar.air
 for(const patch of [{x:Infinity},{z:NaN},{yaw:null},{pitch:'0'},{speed:NaN},{speed:-1},{speed:180000},{y:-1},{y:3601},{x:-48001},{x:48001,z:4000},{z:-21001},{x:47000}]){
  send(b,'view',{...pose,...patch});assert.equal(b.soar.air,first)
 }
 const saved=JSON.parse(JSON.stringify(world.save()))
 assert.equal(saved.people.swift.soar,undefined);assert.equal(saved.people.swift.air,undefined)
 world.remove(b);const back=world.add('swift','Swift')
 assert.equal(back.soar,false);assert.deepEqual(back.travel,start)
})
