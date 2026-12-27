import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../server/world.js'
import {admirer,cries,board} from '../shared/admirer.js'
import {district} from '../shared/streets.js'

const copy=v=>JSON.parse(JSON.stringify(v))
function town(saved,more={}){
 const events=[],w=new World(saved,e=>events.push(copy(e))),p=w.add('one','Iris'),port=w.atlas.ports.find(k=>k.id==='west'),at=district(w.atlas.source,port).spawn
 p.travel={x:at.x,z:at.z,y:at.y,yaw:0,pitch:0,steps:0};p.district='west';Object.assign(p,more)
 return {w,p,at,events,run:s=>{for(let i=0;i<s*10;i++)w.tick()}}
}
test('nobody follows a stranger, and somebody follows a winner',()=>{
 const a=town();a.run(25);assert.equal(a.p.fan,undefined)
 a.p.beat=['west'];a.run(25);assert.equal(a.p.fan?.state,'follow');assert.equal(a.events.filter(e=>e.type==='fan'&&e.op==='arrive').length,1)
 // Not twice, and not lost when everybody goes home.
 a.run(20);assert.equal(a.events.filter(e=>e.op==='arrive').length,1)
 const b=town(copy(a.w.save()));assert.equal(b.p.fan?.state,'follow')
})
test('Tibbs waits where told, goes home when told, and cannot be told rubbish',()=>{
 const a=town(null,{beat:['west']});a.run(20)
 a.w.action(a.p,{type:'fan',op:'wait',x:1e9,z:NaN});assert.equal(a.p.fan.state,'wait');assert.ok(Math.hypot(a.p.fan.x-a.at.x,a.p.fan.z-a.at.z)<6)
 a.w.action(a.p,{type:'fan',op:'come'});assert.equal(a.p.fan.state,'follow')
 for(const op of ['explode',null,{},7])a.w.action(a.p,{type:'fan',op})
 a.w.action(a.p,{type:'fan',op:'view',x:a.at.x+60,z:a.at.z,fx:a.at.x+58,fz:a.at.z});a.w.action(a.p,{type:'fan',op:'view',x:'a',z:null})
 assert.equal(a.p.fan.state,'follow','that edge is a long way off')
 a.w.action(a.p,{type:'fan',op:'home'});assert.ok(a.p.fan.home)
})
test('off the end of the pier, and back again, still pleased',()=>{
 const a=town(null,{beat:['west']});a.run(20)
 // The first water off the pier, walking out from the gate.
 let spot=null;for(let r=2;r<120&&!spot;r+=1)for(let k=0;k<16;k++){const x=a.at.x+Math.sin(k*Math.PI/8)*r,z=a.at.z+Math.cos(k*Math.PI/8)*r;if(a.w.atlas.height(x,z)<-.6){spot={x,z};break}}
 assert.ok(spot);Object.assign(a.p.travel,{x:spot.x+3,z:spot.z});a.p.fan={state:'follow'}
 a.w.action(a.p,{type:'fan',op:'view',x:spot.x,z:spot.z,fx:spot.x+2,fz:spot.z});assert.equal(a.p.fan.state,'dunk')
 a.p.fan.at=a.w.w.time-admirer.wet-1;a.w.tick();a.run(2);assert.equal(a.p.fan.state,'follow');assert.ok(a.events.some(e=>e.type==='fan'&&e.op==='wet'))
 for(const [line,how] of Object.values(cries))assert.ok(line.length>4&&/\[/.test(how))
 assert.ok(String(board('Iris')).length>0)
})
