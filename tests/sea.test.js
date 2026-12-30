import {test} from 'node:test'
import assert from 'node:assert/strict'
import {seaAt} from '../shared/seaState.js'
import {weatherAt} from '../shared/skies.js'
import {seaField} from '../src/webgpu/waterSea.js'

// Environment Canada, National Marine Weather Guide, Ontario §3.2.
// Bearings here name the direction the wind comes FROM.
const S=0,SW=Math.PI/4,W=2*SW,NW=3*SW,N=4*SW,NE=5*SW,E=6*SW,SE=7*SW
const knot=1852/3600,gale=18,storm=80/3.6
const east=[30400,-2800],northBay=[34400,-5200],manitou=[26800,-6000]
const sea=(point,yaw,speed=gale,hours=4)=>seaAt(...point,0,{speed,yaw,hours})
const h=(...args)=>sea(...args).height
// The guide describes individual waves. A large one in a run of
// hundreds is roughly 1.7 times the significant height in open water.
const large=(...args)=>1.7*h(...args)

test('a sustained southwest wind raises two metre waves on the eastern lake',()=>{
 assert.ok(large(east,SW,16,4)>2)
 assert.ok(h(east,SW,16,.25)<h(east,SW,16,1))
 assert.ok(sea(east,SW).period>3.8&&sea(east,SW).period<4.3)
})

test('the exposed side of the Manitous can see metre waves within an hour',()=>{
 // At 15 knots even a rare double-height wave can reach a metre.
 assert.ok(2*h(manitou,W,15*knot,1)>=1)
 assert.ok(large(manitou,W,16*knot,1)>1)
 for(const yaw of [S,SW,W,NW,N,NE,E,SE]){
  const exposed=Math.max(...[manitou,[24400,-3600],[27200,-1200],[26000,-2000]].map(p=>large(p,yaw,22*knot,1)))
  assert.ok(exposed>1&&exposed<2)
 }
 assert.ok(h([24400,-3600],E)<h([24400,-3600],W)*.4)
})

test('westerlies reach the east shore and break over the North Bay sand shoal',()=>{
 for(const p of [northBay,[34400,-400],[33600,-2800]]){
  assert.ok(large(p,W,gale,13)>2)
  assert.ok(h(p,W)>h(p,E))
 }
 assert.ok(large(northBay,SW,13,4)>1&&large(northBay,SW,13,4)<2)
 // From the deeper approach to the 1.75 m sounding off the waterfront.
 assert.ok(h(northBay,W,storm)>1.6)
 assert.equal(h([34800,-5200],W,storm),1.75*.6)
})

test('a summer lake breeze raises half metre waves at North Bay in fifteen minutes',()=>{
 assert.equal(h(northBay,W,15*knot,0),0)
 assert.ok(large(northBay,W,15*knot,.25)>.5)
})

test('an east storm reaches two metres in the exposed reach of West Bay',()=>{
 const west=[-15200,-2400]
 assert.ok(Math.abs(large(west,E,storm)-2)<.1)
 assert.ok(h(west,E)>2*h(west,SW))
})

test('north winds drive waves onto the South Shore and into South Bay',()=>{
 for(const p of [[15600,3200],[25600,8800]]){
  assert.ok(h(p,N)>1.1)
  assert.ok(h(p,N)>2*h(p,S))
 }
})

test('the French River entrance admits southwest and northeast seas along the channel',()=>{
 const mouth=[6400,4000]
 const across=Math.max(h(mouth,NW),h(mouth,SE))
 for(const wind of [NE,SW])assert.ok(h(mouth,wind)>1.5*across)
})

test('Callander Bay, Cache Bay and the West Arm shelter boats from the open lake',()=>{
 for(const harbour of [[40400,3200],[-7600,-12000],[-39200,-1200]]){
  for(const wind of [S,SW,W,NW,N,NE,E,SE])assert.ok(h(harbour,wind)<.65)
 }
})

test('southerlies reach the north shore and funnel up the Sturgeon River entrance',()=>{
 for(const p of [[10400,-8000],[-4800,-8400]])assert.ok(h(p,S)>2*h(p,N))
})

test('the game front builds a southwest storm sea which lingers and turns north',()=>{
 const at=t=>seaAt(...east,t)
 assert.equal(at(100).height,0)
 assert.ok(weatherAt(265,...east).storm>.9&&at(265).height<1)
 const peak=at(375)
 assert.ok(peak.height>=1.5&&peak.height<=2)
 assert.ok(peak.direction>SW&&peak.direction<W)
 assert.equal(weatherAt(440,...east).storm,0)
 assert.ok(at(440).height>1)
 assert.ok(Math.abs(at(630).direction-N)<.2)
 assert.deepEqual(at(375),peak)
})

test('fetch interpolates across north, the clock and survey boundaries',()=>{
 assert.equal(h(east,W,0),0)
 assert.equal(h(east,S,storm),h(east,2*Math.PI,30))
 assert.ok(Math.abs(h(east,-.0001)-h(east,.0001))<.001)
 assert.ok(Math.abs(seaAt(30399.99,-2800,375).height-seaAt(30400,-2800,375.01).height)<.001)
 assert.equal(h([-80000,0],W),0)
})

test('hull probes read the rendered sea even when the texture moves across a cell',()=>{
 const {map,window,update,sample}=seaField()
 const x=30421.25,z=-2855.5,time=375.9
 update(x,z,time)
 const before=sample(x,z),raw=seaAt(x,z,time)
 assert.ok(Math.abs(before.height-raw.height)<.001)
 assert.ok(Math.abs(before.period-raw.period)<.004)
 assert.ok(Math.abs(before.direction-raw.direction)<.001)
 // The survey point west of the camera must land on a texel centre.
 const {width,height}=map.image
 assert.ok(Math.abs(((30400-x)*window.z+window.x)*width-width/2)<1e-10)
 assert.ok(Math.abs(((-2800-z)*window.w+window.y)*height-height/2)<1e-10)
 update(x-601,z+890,time)
 assert.deepEqual(sample(x,z),before)
 const breeze={speed:6,yaw:-.01}
 update(x,z,time,breeze)
 const still=map.version
 update(x+30,z,time+3,breeze)
 assert.equal(map.version,still)
 assert.equal(sample(x,z,true).speed,6)
 assert.ok(Math.abs(sample(x,z).direction-breeze.yaw)<.0001)
 breeze.speed=0
 update(x,z,time,breeze)
 assert.equal(sample(x,z).height,0)
 assert.equal(sample(x,z,true).speed,0)
 update(x,z,time)
 assert.deepEqual(sample(x,z),before)
 map.dispose()
})

test('the water sees a calm morning before the gale even while the sails can draw',()=>{
 const {map,update,sample}=seaField()
 const speed=time=>{
  update(...east,time)
  return sample(...east,true).speed
 }
 assert.ok(speed(210)<1)
 assert.ok(speed(270)>12*knot)
 assert.ok(speed(375)>gale)
 map.dispose()
})
