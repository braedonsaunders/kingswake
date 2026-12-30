import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../server/world.js'
import {flights,flightAt,flightOf,routeOf,falling,wreck,mended,light,day} from '../shared/flights.js'
import {airTargets,outline,hitPlane,tickAir,planeAt} from '../server/airmail.js'
import {bodyHit} from '../server/shotPose.js'
const world=new World(),chart=world.atlas,{hypot,abs,sin,cos}=Math

test('every plane keeps to its way without a jump, clear of the ground, and lands on water',()=>{
 for(const f of flights){
  const P=routeOf(f.line).P;let a=null,up=0,down=0
  for(let t=0;t<P+day*1.5;t+=.5){
   const o=flightAt(chart,f,t+f.id.length*91,{},{})
   if(a){
    assert.ok(abs(hypot(o.x-a.x,o.z-a.z)-(a.v+o.v)*.25)<.25,f.id+' jumps at '+t)
    assert.ok(abs(o.y-a.y)<2,f.id+' drops at '+t)
    if(!a.air&&o.air)up++;if(a.air&&!o.air)down++
   }
   const h=chart.height(o.x,o.z)
   if(o.air&&h>-.4)assert.ok(o.y>h+22,f.id+' is among the trees at '+[o.x,o.z].map(Math.round))
   if(!o.air)assert.ok(h<-.8,f.id+' is aground at '+[o.x,o.z].map(Math.round))
   a={...o}
  }
  assert.ok(up&&down,f.id+' never goes anywhere')
 }
})
test('no two of them are ever in the same place',()=>{
 const P=routeOf('mail').P
 for(let t=0;t<P/6*4;t+=1){
  const all=flights.map(f=>flightAt(chart,f,t,{},{}))
  for(let i=0;i<all.length;i++)for(let j=0;j<i;j++)assert.ok(hypot(all[i].x-all[j].x,all[i].z-all[j].z,all[i].y-all[j].y)>11,all[i].id+' meets '+all[j].id+' at '+t)
 }
})
test('those with a bed to go to do not set out in the dark',()=>{
 for(const f of flights)if(f.line!=='mail')for(let t=0;t<day;t+=5)if(!light(t))assert.ok(!flightAt(chart,f,t,{},{}).air,f.id+' is up at '+t)
})
test('a ball stops in the wings, and one in the seat ends the flight',()=>{
 const o=flightAt(chart,flightOf.get('air-mail1'),1300,{},{}),s=sin(o.yaw),c=cos(o.yaw)
 assert.ok(o.air)
 const from=(x,y,z)=>({x:o.x+c*x-s*z,y:o.y+y,z:o.z+s*x+c*z})
 assert.equal(bodyHit(from(30,2.55,1.58),from(-30,2.55,1.58),outline({...o,bank:0,pitch:0})).part,'head')
 assert.equal(bodyHit(from(3,-40,-.2),from(3,40,-.2),outline({...o,bank:0,pitch:0})).part,'wing')
 assert.equal(bodyHit(from(30,8,0),from(-30,8,0),outline({...o,bank:0,pitch:0})),undefined)
})
test('she comes down where the lake says, leaves her load there, and another goes up in the end',()=>{
 const w=new World(),p=w.join?.('Shot','k')||null,f=flightOf.get('air-mail1');w.w.time=1300;w.w.province.flights={}
 const a=planeAt(w,f.id,1300),who={id:1};w.active.set(1,{id:1,name:'A',travel:{x:a.x+60,y:0,z:a.z},justice:{}})
 assert.ok(airTargets(w,{x:a.x+60,z:a.z}).some(e=>e.id===f.id))
 hitPlane(w,{id:f.id},who,60,{part:'wing'},null)
 assert.ok(w.w.province.flights[f.id].hp<150&&!w.w.province.flights[f.id].down)
 hitPlane(w,{id:f.id},who,60,{part:'head'},{part:'head'})
 const d=w.w.province.flights[f.id].down;assert.ok(d)
 // Carried on from where she was, and down in one piece of time.
 let was=falling(d,d.at,{});assert.ok(hypot(was.x-a.x,was.z-a.z)<1&&abs(was.y-a.y)<.1)
 for(let t=.1;t<d.for+3;t+=.1){const q=falling(d,d.at+t,{});assert.ok(hypot(q.x-was.x,q.z-was.z)<4&&abs(q.y-was.y)<3.2,'jumps while falling at '+t);was=q}
 assert.ok(!airTargets(w,{x:a.x,z:a.z}).some(e=>e.id===f.id))
 w.w.time=1300+d.for+1;w.beats=5;tickAir(w)
 const bag=w.w.province.loot.at(-1);assert.equal(bag.by,f.pilot);assert.ok(bag.goods.gold>0);assert.ok(hypot(bag.x-was.x,bag.z-was.z)<8)
 tickAir(w);assert.equal(w.w.province.loot.length,1)
 assert.equal(flightAt(chart,f,d.at+d.for+wreck+1,w.w.province.flights,{}),null)
 w.w.time=d.at+d.for+mended+5;w.active.get(1).travel.x+=1e5;tickAir(w);assert.equal(w.w.province.flights[f.id],undefined)
 // Written down and read again, she is still going down.
 assert.deepEqual(JSON.parse(JSON.stringify(d)),d)
})
