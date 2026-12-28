import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../server/world.js'
import {tidy,meets,longest,kept,pointed} from '../shared/company.js'
import {homecoming} from '../server/homecoming.js'
import {whileAway} from '../src/homecoming.js'

const site={x:-17290,z:-2500}
function lake(){
 const heard=[],w=new World(undefined,m=>heard.push(m)),a=w.add('a','Ann'),b=w.add('b','Bo')
 for(const [p,x] of [[a,0],[b,3]]){p.travel={x:site.x+x,z:site.z,y:w.atlas.height(site.x+x,site.z),yaw:0,pitch:0,steps:0};p.district='';p.ship.active=false}
 const run=s=>{for(let i=0;i<s*10;i++)w.tick()};run(.2);return {w,a,b,heard,run}
}
test('a message is one plain line, and not too many of them',()=>{
 assert.equal(tidy('  hi\n\tthere\u202e  you '),'hi there you');assert.equal(tidy('x'.repeat(900)).length,longest);assert.equal(tidy({}),'')
 const {w,a,heard,run}=lake();for(let i=0;i<9;i++)w.action(a,{type:'say',text:'no. '+i})
 assert.equal(heard.filter(m=>m.type==='say').length,5);run(7);w.action(a,{type:'say',text:'later'});assert.equal(heard.filter(m=>m.type==='say').at(-1).text,'later')
 w.action(a,{type:'say',text:' \n '});assert.equal(w.said.length,6)
 for(let i=0;i<90;i++){run(1.5);w.action(a,{type:'say',text:'n'+i})}assert.equal(w.said.length,kept)
})
test('somebody who is down can still call out',()=>{
 const {w,b,heard}=lake();b.hp=0;w.marches.fallen(b.travel);assert.ok(b.down);w.action(b,{type:'say',text:'over here'});w.action(b,{type:'point',x:b.travel.x,z:b.travel.z})
 assert.ok(heard.some(m=>m.type==='say'));assert.ok(b.ping);w.action(b,{type:'sign',k:'wave'});assert.ok(!b.sign)
})
test('what was said is there for a friend who comes later',()=>{
 const {w,a,b}=lake();w.remove(b);b.left.at-=36e5;w.action(a,{type:'say',text:'Iron is in the <b>chest</b>'})
 const w2=new World(JSON.parse(JSON.stringify(w.save())),()=>{}),n=homecoming(w2,w2.add('b','Bo'))
 assert.deepEqual(n.said,[{name:'Ann',text:'Iron is in the <b>chest</b>'}]);assert.match(whileAway(n),/<b>Ann:<\/b> Iron is in the &#60;b&#62;/)
})
test('a place pointed at is seen by everybody for a while and is not saved for good',()=>{
 const {w,a,run}=lake();w.action(a,{type:'point',x:a.travel.x+300,z:a.travel.z});assert.ok(a.ping.y>=0);w.action(a,{type:'point',x:NaN,z:0});w.action(a,{type:'point',x:1e9,z:0});assert.equal(a.ping.n,1)
 assert.ok(w.snap().players.find(p=>p.id===a.id).ping);run(pointed+.5);assert.ok(!a.ping)
 w.action(a,{type:'point',x:a.travel.x,z:a.travel.z});w.action(a,{type:'sign',k:'wave'});const w2=new World(JSON.parse(JSON.stringify(w.save())),()=>{}),q=w2.add('a','Ann');assert.ok(!q.ping&&!q.sign)
})
test('a wave ends by itself, or with a step',()=>{
 const {w,a,run}=lake();w.action(a,{type:'sign',k:'wave'});assert.equal(a.sign.k,'wave');run(2);assert.ok(a.sign);run(3);assert.ok(!a.sign)
 w.action(a,{type:'sign',k:'dance'});a.travel.x+=1;run(.2);assert.ok(!a.sign);w.action(a,{type:'sign',k:'constructor'});assert.ok(!a.sign)
})
test('the eye meets the ground, the water, or nothing',()=>{
 const flat=()=>2,o={x:0,y:4,z:0},r=Math.SQRT1_2;const q=meets(flat,o,{x:r,y:-r,z:0});assert.ok(Math.abs(q.x-2)<.02);assert.equal(q.y,2)
 assert.equal(meets(()=>-5,o,{x:r,y:-r,z:0}).y,0);assert.equal(meets(flat,o,{x:0,y:.2,z:-1}),null)
})
