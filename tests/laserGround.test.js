// A made-up save from before the laser heights, never a real one.
import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../server/world.js'
import {loadAtlas} from '../server/atlas.js'
import {realmLand} from '../shared/lakeside.js'
import {vehicle} from '../shared/transport.js'
import {sitesNear} from '../shared/sites.js'
import {roadAt} from '../shared/roads.js'

const chart=loadAtlas()
const roundTrip=o=>JSON.parse(JSON.stringify(o))
const before=chart.heightBeforeLaser,moved=(x,z)=>chart.height(x,z)-before(x,z)

// Open country behind the shore where the ground moved by metres.
function spots(n){
 const found=[]
 for(let x=-30000;x<30000&&found.length<n;x+=53)for(let z=-9000;z<9000;z+=71){
  if(Math.abs(moved(x,z))<3||before(x,z)<6||chart.surveyAt(x,z)||chart.still(x,z)!==null||sitesNear(x,z).length||roadAt(x,z,80))continue
  if(found.some(q=>Math.hypot(q.x-x,q.z-z)<400))continue
  found.push({x,z});break
 }
 return found
}

test('planted things keep their ground, loose things rest on the new, and only once',()=>{
 const [house,pit,grave,chest,cart,pile,walker,later]=spots(8)
 assert.ok(later)
 const game=new World(),p=game.add('a','Rowan')
 const save=roundTrip(game.save())
 assert.equal(save.ground,3)
 delete save.ground
 const v=save.w.province,y=o=>before(o.x,o.z)
 v.builds.push({kind:'cottage',id:900,...house,y:y(house),r:0,owner:p.id,done:true,paid:{}})
 save.earth=[{...pit,y:y(pit),r:1.5}]
 v.graves={1:{...grave,y:y(grave)}}
 v.chests={1:{...chest,y:y(chest)}}
 v.vehicles={901:vehicle(901,'buggy',p.id,{...cart,y:y(cart),yaw:0})}
 v.piles=[{id:902,...pile,y:y(pile),by:'Rowan',goods:{wood:2},lay:[]}]
 save.people.a.travel={...walker,y:y(walker),yaw:0,pitch:0,steps:0}
 const first=new World(roundTrip(save))
 // What the lake looked like before, with the dig in it.
 const then=realmLand({...chart,height:before,fast:before,heightBeforeLaser:undefined,heightBeforeCrags:undefined},save.earth)
 for(const [name,q,reach] of [['house',house,4],['pit',pit,3],['grave',grave,3],['chest',chest,3]]){
  for(let u=-reach;u<=reach;u++)for(let w=-reach;w<=reach;w++)
   assert.ok(Math.abs(first.atlas.height(q.x+u,q.z+w)-then.height(q.x+u,q.z+w))<1e-9,name+' keeps its ground')
  assert.ok(Math.abs(moved(q.x,q.z))>=3)
 }
 const rests=(o,name)=>{
  assert.ok(Math.abs(o.y-first.atlas.height(o.x,o.z))<.02,name+' rests on the ground')
  assert.ok(Math.abs(o.y-before(o.x,o.z))>=3,name+' moved with it')
 }
 rests(first.w.province.vehicles[901],'the cart')
 rests(first.w.province.piles.find(o=>o.id===902),'the pile')
 rests(first.people.a.travel,'the walker')
 // The way from a kept lot to the new land is a slope, never a wall.
 for(const q of [house,pit,grave,chest])for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){
  for(let d=0;d<80;d+=.5){
   const a=[q.x+dx*d,q.z+dz*d],b=[q.x+dx*(d+.5),q.z+dz*(d+.5)]
   // The dig itself has sheer sides.
   if(q===pit&&d<3)continue
   const own=Math.max(Math.abs(chart.height(...b)-chart.height(...a)),Math.abs(before(...b)-before(...a)))
   assert.ok(Math.abs(first.atlas.height(...b)-first.atlas.height(...a))<own+.2,'wall at '+a)
  }
 }
 // A page that gets the two lists stands on the same ground.
 const sent=roundTrip(first.snap().w.province)
 const client=realmLand(chart,save.earth,sent.oldGround,sent.laserGround)
 for(const q of [house,pit,grave,chest])for(let u=-30;u<=30;u+=2.5)
  assert.equal(client.height(q.x+u,q.z+u*.4),first.atlas.height(q.x+u,q.z+u*.4))
 // A second start changes nothing, and what is made now is made on the new ground.
 const saved=roundTrip(first.save())
 assert.equal(saved.ground,3)
 saved.w.province.graves[2]={...later,y:chart.height(later.x,later.z)}
 const second=new World(roundTrip(saved))
 assert.deepEqual(second.retained,first.retained)
 assert.deepEqual(second.laser,first.laser)
 assert.equal(second.atlas.height(later.x,later.z),chart.height(later.x,later.z))
 assert.equal(second.w.province.vehicles[901].y,saved.w.province.vehicles[901].y)
 assert.equal(second.people.a.travel.y,saved.people.a.travel.y)
 assert.equal(second.w.province.piles.find(o=>o.id===902).y,saved.w.province.piles.find(o=>o.id===902).y)
})
