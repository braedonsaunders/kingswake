import {fewAfloat} from './few.mjs'
import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../server/world.js'
import {settleSites} from '../shared/settle/index.js'
import {toWorld as toLake} from '../shared/sites.js'

// Whoever stops flying comes down where they are: on boards, on a deck, on the
// ground, or in the lake. Nobody is sent off to look for a shore.
const sent=[]
function flyer(id='gull'){
 const world=new World(),p=world.add(id,'Gull'),emit=world.emit.bind(world)
 sent.length=0;world.emit=m=>{sent.push(m);return emit(m)}
 return {world,p,drop(x,z,y=60){world.action(p,{type:'soar',op:'up'});world.action(p,{type:'soar',op:'land',x,y,z,yaw:0});return p.travel}}
}
test('over open water a flyer drops into the lake right there and swims',()=>{
 const {world,p,drop}=flyer(),q=drop(19000,-3300)
 assert.ok(world.atlas.height(19000,-3300)<-1.5)
 assert.equal(p.soar,false);assert.equal(q.swim,true)
 assert.ok(Math.hypot(q.x-19000,q.z+3300)<.01);assert.ok(Math.abs(q.y+.59)<.01)
 assert.ok(sent.some(m=>m.type==='expedition'&&m.soared&&m.travel.swim))
 assert.ok(!sent.some(m=>m.type==='soar'&&m.refused))
})
test('every floating place can be landed on, on its own boards',{skip:fewAfloat(3)},()=>{
 const all=settleSites.filter(s=>s.settle.floating&&s.settle.decks?.length&&!s.gone&&!s.crawler&&s.id!=='mist-hook') // one walks about, one is only there in fog
 assert.ok(all.length>=3,all.length+' floating places')
 const {world,p,drop}=flyer(),wet=[]
 for(const s of all){
  const k=s.settle.decks[0]
  let dry=0
  for(const [a,b] of [[0,0],[.25,.3],[-.25,.3],[.2,-.3]]){
   const to=toLake(s,(k.x||0)+a*(k.w||k.r),(k.z||0)+b*(k.d||k.r)),q=drop(to.x,to.z)
   if(!q.swim&&q.y>.1&&Math.hypot(q.x-to.x,q.z-to.z)<6)dry++
  }
  if(dry<3)wet.push(s.id+' '+dry+'/4')
 }
 assert.deepEqual(wet,[])
})
test('a pier, the ground under a flyer and their own ship all hold them',()=>{
 const {world,p,drop}=flyer(),port=world.atlas.ports.find(q=>q.id==='west')
 const ground=drop(port.landX,port.landZ);assert.ok(!ground.swim&&ground.y>.1)
 const s=p.ship;Object.assign(s,{active:true,x:19000,z:-3300,yaw:.4,speed:0,sail:0,anchor:true,hp:s.hp||100});p.travel=null
 world.action(p,{type:'soar',op:'up'});assert.ok(p.soar)
 world.action(p,{type:'soar',op:'land',x:19000,y:40,z:-3300,yaw:0})
 assert.equal(p.soar,false);assert.ok(!p.travel,'on their own deck, not in the lake');assert.ok(s.active)
 assert.ok(sent.some(m=>m.type==='expedition'&&m.soared&&m.travel===null))
 // Beside her it is the water, and she waits where she is.
 world.action(p,{type:'soar',op:'up'});world.action(p,{type:'soar',op:'land',x:19060,y:40,z:-3300,yaw:0})
 assert.ok(p.travel.swim);assert.ok(s.active);assert.equal(s.x,19000)
})
