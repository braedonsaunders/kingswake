import {test} from 'node:test'
import assert from 'node:assert/strict'
import {panelAim,extension,groundAim} from '../src/buildAim.js'
import {tieFloor} from '../shared/foundation.js'
const deck={id:1,x:0,z:0,y:0,kind:'deck',r:0,done:true}
const ray=([x,y,z],[a,b,c])=>{
 const d=Math.hypot(a,b,c)
 return {origin:{x,y,z},direction:{x:a/d,y:b/d,z:c/d}}
}
test('turns on the deck are local while the camera stays in world metres',()=>{
 for(let i=0;i<4;i++){
  const b={...deck,r:i}
  const shot=ray([0,1.66,0],[0,0,-1])
  assert.equal(panelAim([b],shot,'edge',0).slot,'e0'+((6-i)&3))
  assert.equal(panelAim([b],ray([0,1.66,0],[1,-2,0]),'edge',0).slot,'e0'+((5-i)&3))
  assert.equal(panelAim([b],ray([0,1.66,0],[0,1,-1]),'edge',1).slot,'e1'+((6-i)&3))
 }
})
test('shared edge targets the installed part on its owning bay from both sides',()=>{
 const b={...deck,id:2,z:-3,r:1,joinery:{e03:{kind:'window'}}}
 for(const z of [0,-3]){
  const a=panelAim([deck,b],ray([0,1.5,z],[0,0,z?1:-1]),'edge',0)
  assert.equal(a.b,b)
  assert.equal(a.slot,'e03')
 }
})
test('no snapping to unfinished or distant frames, or through a solid wall',()=>{
 const front=ray([0,1.7,3],[0,0,-1])
 assert.equal(panelAim([{...deck,done:false}],front,'edge',0),null)
 assert.equal(panelAim([{...deck,z:-14}],front,'edge',0),null)
 const bay={...deck,joinery:{e00:{kind:'wall'}}}
 const high=ray([0,1.5,3],[0,.44,-1])
 assert.equal(panelAim([bay],high,'edge',1),null)
})
test('a small turn at a corner keeps the chosen edge, a deliberate turn changes it',()=>{
 const prev={id:1,slot:'e01'}
 const shot=x=>panelAim([deck],ray([0,1.6,0],[x,-1.6,1]),'edge',0,prev)
 assert.equal(shot(.97).slot,'e01')
 assert.equal(shot(.7).slot,'e00')
})
test('look up at the ceiling or down at the floor, including on a raised bay',()=>{
 const b={...deck,joinery:{loft:{kind:'loft'}}}
 assert.equal(panelAim([b],ray([0,1.6,0],[0,1,0]),'loft',0).slot,'loft')
 assert.equal(panelAim([b],ray([0,4.4,0],[0,1,0]),'roof',0).slot,'roof')
 assert.equal(panelAim([b],ray([0,1.6,0],[0,-1,0]),'floor',0).slot,'floor')
})
test('an exposed floor edge extends by one bay, never back over another deck',()=>{
 const shot=ray([0,1.6,0],[0,-1.6,1.38])
 assert.deepEqual(extension([deck],shot),{x:0,z:3,id:1})
 // With floor there already it is the next gap that way, beyond it, and never on it.
 assert.deepEqual(extension([deck,{...deck,id:2,z:3}],shot),{x:0,z:6,id:2})
 assert(!extension([deck],ray([0,1.6,0],[0,0,1])))
 const plan={kind:'deck',r:0,trestle:true,x:0,z:3}
 assert(!tieFloor(plan,[{...deck,kind:'lamp'}],1))
 assert(tieFloor(plan,[deck],1))
})
test('ground plans follow slopes, clamp to water and stay in reach on the horizon',()=>{
 const o=[0,2,0]
 assert(Math.abs(groundAim({height:x=>x},ray(o,[1,-1,0]),12).x-1)<.01)
 assert(Math.abs(groundAim({height:()=>-5},ray(o,[1,-1,0]),12).x-2)<.01)
 assert.equal(groundAim({height:()=>0},ray(o,[0,0,1]),12).z,12)
})

import {loadAtlas} from '../server/atlas.js'
import {outpostError,realmLand} from '../shared/lakeside.js'
import {nearbyGrove} from '../shared/grove.js'
import {startingSite} from '../src/buildStart.js'

test('the survey starts ahead of the player and searches round occupied ground and crew',()=>{
 const chart=realmLand(loadAtlas()),town={builds:[],logs:{},felled:{}},s={kind:'deck',r:0}
 for(const yaw of [0,1.57,3.14,-1.57]){
  const p={x:-21010,z:383,yaw},occupied=startingSite(s,p,town,chart,[])
  const q=startingSite(s,p,town,chart,[{travel:occupied}])
  assert.notDeepEqual(q,occupied)
  town.builds=[q]
  const next=startingSite(s,p,town,chart,[{travel:occupied}])
  assert.equal(outpostError(town,chart,next),'')
  assert.ok((next.x-p.x)*Math.sin(yaw)-(next.z-p.z)*Math.cos(yaw)>0)
  town.builds=[]
 }
})
test('a cottage cannot be laid across visible granite until it is mined',()=>{
 const chart=realmLand(loadAtlas()),town={builds:[],logs:{},felled:{}},p={x:-21009.5,z:372.5,kind:'cottage',r:1}
 assert.match(outpostError(town,chart,p),/boulder/)
 for(const n of nearbyGrove(chart.source,p.x,p.z,12))if(n.type==='rock')town.felled[n.id]=600
 assert.equal(outpostError(town,chart,p),'')
})

import {gridBay,footing} from '../shared/foundation.js'
import {pieceCollision,pieces} from '../shared/carpentry.js'
test('deck, solid foundation and trestle share one level from either view across a slope',()=>{
 const chart={height:(x,z)=>3-x*.14+z*.02}
 const builds=[]
 for(let i=0;i<5;i++){
  const b=gridBay({...deck,id:i+1,done:false,x:3*i-.8,z:1.25,block:i===1,trestle:i===2,rise:i===2?4:0},builds)
  assert.deepEqual([b.x,b.z],[3*i,0])
  Object.assign(b,footing(b,chart,pieces.deck))
  assert.equal(b.y,builds[0]?.y??b.y)
  assert.equal(b.tied,i>0)
  assert(!b.error)
  builds.push(b)
 }
 assert(builds[1].cost.stone&&builds[1].baseDepth>=1)
 assert(pieceCollision(builds[1],3,builds[1].y-.7,0))
 const uphill=gridBay({...deck,x:-3,trestle:true},builds),site=footing(uphill,chart,pieces.deck)
 assert.equal(site.y,builds[0].y)
 // A bank a little too high is dug away for the floor, and a hill is not.
 assert.ok(!site.error&&site.cut>.3&&site.cut<=1.55,JSON.stringify(site))
 assert.match(footing(uphill,{height:(x,z)=>chart.height(x,z)+1.2},pieces.deck).error,/ground is too high/)
 const old={...deck,x:-2.5,z:1,y:2}
 const gap=gridBay({...deck,x:-8,z:2},[old])
 assert.deepEqual([gap.x,gap.z,gap.datum],[-8.5,1,2])
 for(const height of [1.7,30])assert.deepEqual(extension([deck],ray([0,height,0],[0,-height,3.94]),60),{x:0,z:3,id:1})
})

test('aiming at the wall above sees through the floor hidden by the preview',()=>{
 const b={...deck,joinery:{loft:{kind:'loft'}}}
 const sight=ray([0,1.6,.63],[0,.9,-1])
 assert.equal(panelAim([b],sight,'edge',1).slot,'e12')
})
