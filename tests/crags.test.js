// The rock and the waterline as the raw laser returns have them, and the real
// trees. A made-up save from before them, never a real one.
import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../server/world.js'
import {loadAtlas} from '../server/atlas.js'
import {sheets} from '../shared/cragIndex.js'
import {sheets as woods} from '../shared/woodIndex.js'
import {groveCell,nearbyGrove,spacing} from '../shared/grove.js'
import {sitesNear} from '../shared/sites.js'
import {roadAt} from '../shared/roads.js'

const chart=loadAtlas(),side=2304,roundTrip=o=>JSON.parse(JSON.stringify(o))
const before=chart.heightBeforeCrags
const [i,j]=sheets.find(([i,j])=>i===-5&&j===-4),x0=i*side,z0=j*side
// Every nth place on one sheet that answers.
function places(ok,n,step=37){
 const found=[]
 for(let x=x0+60;x<x0+side-60&&found.length<n;x+=step)for(let z=z0+60;z<z0+side-60&&found.length<n;z+=step+4){
  if(sitesNear(x,z).length||roadAt(x,z,40)||found.some(q=>Math.hypot(q.x-x,q.z-z)<70))continue
  if(ok(x,z))found.push({x,z})
 }
 return found
}

test('the rock has edges, and stays whole from one square to the next',()=>{
 let steep=0,was=0,jump=0
 for(let x=x0+900;x<x0+1400;x+=.5)for(let z=z0+900;z<z0+1000;z+=4){
  if(chart.water(x,z))continue
  const a=chart.height(x,z),b=chart.height(x+.5,z)
  if(Math.abs(b-a)>.5)steep++
  if(Math.abs(before(x+.5,z)-before(x,z))>.5)was++
  jump=Math.max(jump,Math.abs(chart.height(x+1e-6,z)-a))
 }
 assert.ok(steep>=was,'no edge was lost')
 assert.ok(jump<.02,'no tear '+jump)
 // Along every seam between squares, blocks and sheets.
 for(const x of [x0+8*40,x0+16*50,x0+side])for(let z=z0+10;z<z0+side-10;z+=7.3)
  assert.ok(chart.height(x,z)<-3||Math.abs(chart.height(x-1e-5,z)-chart.height(x,z))<.02,'seam at '+x+','+z)
})

test('water and land change sides at the waterline the laser saw',()=>{
 let line=0,wrong=0
 for(let x=x0+3;x<x0+side;x+=11)for(let z=z0+3;z<z0+side;z+=11){
  const rim=chart.country.rimAt(x,z)
  if(rim===null||Math.abs(rim)<2.5||sitesNear(x,z).length)continue
  line++
  if(chart.water(x,z)!==(rim<0))wrong++
  if(chart.water(x,z))assert.ok(chart.height(x,z)<0);else assert.ok(chart.height(x,z)>=0)
 }
 assert.ok(line>300);assert.ok(wrong<line*.01,wrong+' of '+line)
})

test('every tree stands where a real one does, on ground that can hold it',()=>{
 let trees=0
 for(const [a,b] of woods.slice(0,6))for(let u=0;u<40;u++)for(let v=0;v<40;v++){
  const p=Math.floor((a*side+400+u*31)/spacing),q=Math.floor((b*side+400+v*31)/spacing)
  for(let n=groveCell(chart,p,q);n;n=n.next){
   if(n.type!=='tree')continue
   trees++
   assert.ok(n.height>=2&&n.height<45&&n.y>-.4,JSON.stringify(n))
   assert.ok(Math.abs(n.y-chart.height(n.x,n.z))<1e-6)
  }
 }
 assert.ok(trees>200,trees+' trees')
})

test('a house from before keeps its ground, nothing grows through it, and only once',()=>{
 const [house]=places((x,z)=>before(x,z)>3&&[0,2,-2].some(d=>Math.abs(chart.height(x+d,z)-before(x+d,z))>.5),1)
 const [wood]=places((x,z)=>nearbyGrove(chart,x,z,3).some(t=>t.type==='tree')&&Math.hypot(x-house.x,z-house.z)>120&&!chart.water(x,z),1)
 assert.ok(house&&wood)
 const game=new World(),p=game.add('a','Rowan'),save=roundTrip(game.save())
 save.ground=2
 const v=save.w.province,cell=o=>(Math.floor(o.x/spacing)+16384+(Math.floor(o.z/spacing)+16384)*32768).toString(36)
 for(const [id,o] of [[900,house],[901,wood]])v.builds.push({kind:'cottage',id,...o,y:before(o.x,o.z),r:0,owner:p.id,done:true,paid:{}})
 v.felled[cell(house)]=1e9
 const first=new World(roundTrip(save))
 for(let u=-4;u<=4;u++)for(let w=-4;w<=4;w++)assert.ok(Math.abs(first.atlas.height(house.x+u,house.z+w)-before(house.x+u,house.z+w))<1e-9)
 for(const t of nearbyGrove(chart,wood.x,wood.z,3))assert.equal(first.w.province.felled[t.id],-1)
 const saved=roundTrip(first.save())
 assert.equal(saved.ground,3)
 assert.ok(saved.cragGround.length)
 const second=new World(roundTrip(saved))
 assert.deepEqual(second.crags,first.crags)
 assert.deepEqual(second.w.province.felled,first.w.province.felled)
})
