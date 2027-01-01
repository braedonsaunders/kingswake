import {fewAfloat} from './few.mjs'
import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from './sailors.js'
import {settleSites} from '../shared/settle/index.js'
import {castsNear,worldPose} from '../shared/population.js'
import {carryOnMovingSite,movingToWorld} from '../shared/movingSites.js'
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
 const all=settleSites.filter(s=>s.settle.floating&&s.settle.decks?.length&&!s.gone&&s.id!=='mist-hook') // one is only there in fog
 assert.ok(all.length>=3,all.length+' floating places')
 const {world,p,drop}=flyer(),wet=[]
 for(const s of all){
  const k=s.settle.decks[0]
  let dry=0
  for(const [a,b] of [[0,0],[.25,.3],[-.25,.3],[.2,-.3]]){
   // The centre of a towing circuit is open water. Aim at the
   // moving boards the player sees and check we attach on touchdown.
   const x=(k.x||0)+a*(k.w||k.r),z=(k.z||0)+b*(k.d||k.r)
   const to=s.crawler?movingToWorld(x,z,s.crawler(world.w.time,world.w)):toLake(s,x,z),q=drop(to.x,to.z)
   if(s.crawler)assert.equal(q.rideSite?.id,s.id)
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

test('a visitor and the crew stay on the same moving boards away from the centre of the route',()=>{
 const {world,drop}=flyer(),{w,atlas}=world
 for(const s of settleSites.filter(s=>s.crawler)){
  const deck=s.settle.decks[0]
  for(const time of [0,600,1200]){
   w.time=time
   const here=s.crawler(time,w),to=movingToWorld(deck.x,deck.z,here)
   const q=drop(to.x,to.z)
   assert.equal(q.rideSite?.id,s.id)
   const cast=castsNear(atlas,q,40,w).find(c=>c.id===s.id)
   assert.equal(cast?.people.length,s.settle.people.length)
   for(const person of cast.people){
    // Someone a chapter brings home comes aboard only when it is told.
    if(person.person?.returns)continue
    const at={}
    assert.ok(worldPose(cast,person,w,atlas,at))
    assert.ok(Math.hypot(at.x-here.x,at.z-here.z)<s.r,person.key)
   }
   for(let i=1;i<=60;i++)assert.ok(carryOnMovingSite(q,time+i,w.province.sites.state))
   const then=s.crawler(time+60,w)
   assert.ok(!q.swim&&Math.hypot(q.x-then.x,q.z-then.z)<s.r,s.id)
  }
 }
})
