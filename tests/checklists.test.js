import test from 'node:test'
import assert from 'node:assert/strict'
import {buildingNeeds,firstLightAction,townGoalAction} from '../shared/checklists.js'
import {townSteps} from '../src/townSteps.js'
import {goalsOf} from '../shared/holds.js'

test('First light checklist resolves map or founding fire action in one press',()=>{
 const a0=firstLightAction({step:0,west:true,osric:{x:10,z:20}})
 assert.equal(a0.op,'map')
 assert.equal(a0.key,'h.west')

 const a1Sea=firstLightAction({step:1,destination:{x:300,z:-400,name:'Empty shore'}})
 assert.equal(a1Sea.op,'map')
 assert.equal(a1Sea.x,300)
 assert.equal(a1Sea.z,-400)

 const a1Ready=firstLightAction({step:1,onDryGround:true})
 assert.equal(a1Ready.op,'build')
 assert.equal(a1Ready.kind,'camp')
})

test('Building materials checklist tracks paid, remaining, short, and resource action',()=>{
 const site={id:42,kind:'store',x:120,z:-80,cost:{wood:8,stone:4},paid:{wood:5,stone:1},done:false}
 const shortWood=buildingNeeds(site,{wood:1,stone:5})
 assert.equal(shortWood.shortKey,'wood')
 assert.equal(shortWood.ready,false)
 assert.equal(shortWood.summary,'Timber 5/8 · Stone 1/4')
 assert.equal(shortWood.missingText,'Short 2 timber')
 assert.equal(shortWood.action.op,'material')
 assert.equal(shortWood.action.key,'wood')

 const shortStone=buildingNeeds(site,{wood:5,stone:1})
 assert.equal(shortStone.shortKey,'stone')
 assert.equal(shortStone.action.op,'material')
 assert.equal(shortStone.action.key,'stone')

 const ready=buildingNeeds(site,{wood:5,stone:4})
 assert.equal(ready.shortKey,'')
 assert.equal(ready.ready,true)
 assert.equal(ready.action.op,'map')
 assert.equal(ready.action.buildId,42)
})

test('Town needs checklist attaches direct build, material, map, and book actions',()=>{
 const h={id:7,name:'Birch Landing',grade:0,x:50,z:60,stock:{wood:2,stone:0,food:0}}
 const folk=[{id:101,n:'Wren Hawthorn',j:0,g:0}]
 const mkCensus=(builds,working=0)=>({
  builds,done:builds.filter(b=>b.done),
  count:k=>builds.filter(b=>b.done&&b.kind===k).length,
  beds:builds.filter(b=>b.done&&b.kind==='cabin').length*2,
  folk:folk.length,stock:h.stock,granted:0,working
 })

 // Step 1: no storeyard yet -> one press opens builder to store
 const s1=townSteps(h,{folk},mkCensus([]),{wood:10,stone:10})
 assert.equal(s1.action.op,'build')
 assert.equal(s1.action.kind,'store')

 // Step 1b: storeyard placed but short on wood -> one press finds timber on map
 const site={id:9,kind:'store',x:54,z:62,cost:{wood:8,stone:2},paid:{wood:2,stone:2},count:4,total:10,done:false,short:'wood'}
 const s1b=townSteps(h,{folk},mkCensus([site]),{wood:1,stone:4})
 assert.equal(s1b.action.op,'material')
 assert.equal(s1b.action.key,'wood')
 assert.match(s1b.hint,/Timber 2\/8/)

 // Step 5: store, cabin, yard done, idle settler -> one press opens People focused on Wren
 const done=[
  {id:1,kind:'store',done:true,x:51,z:61},
  {id:2,kind:'cabin',done:true,x:52,z:61},
  {id:3,kind:'woodyard',done:true,x:53,z:61}
 ]
 const sWork=townSteps(h,{folk},mkCensus(done,0),{wood:20,stone:20})
 assert.equal(sWork.action.op,'book')
 assert.equal(sWork.action.tab,'folk')
 assert.equal(sWork.action.focus,101)

 // Grade 1 goals: wishes -> People, food12 without fisher -> Build fishery, folk5 with beds but no food -> Open Stores
 const h1={...h,grade:1,stock:{food:0,wood:10}}
 const t1=mkCensus(done,1)
 const goals=goalsOf(t1,1)
 const gWish=goals.find(g=>g.id==='wishes1')
 const aWish=townGoalAction(gWish,h1,{folk},t1)
 assert.equal(aWish.op,'book')
 assert.equal(aWish.tab,'folk')
 assert.equal(aWish.focus,101)

 const gFood=goals.find(g=>g.id==='food12')
 const aFood=townGoalAction(gFood,h1,{folk},t1)
 assert.equal(aFood.op,'build')
 assert.equal(aFood.kind,'fishery')

 const gFolk=goals.find(g=>g.id==='folk5')
 const aFolk=townGoalAction(gFolk,h1,{folk},t1)
 assert.equal(aFolk.op,'book')
 assert.equal(aFolk.tab,'stores')
})
test('See wishes opens an affordable wish before a move or an expensive build',()=>{
 const d={folk:[{id:1,w:'quiet'},{id:2,w:'garden'},{id:3,w:'fence'}]}
 const act=townGoalAction({id:'wishes5'},{id:7,grade:3},d,{}, {stone:3})
 assert.equal(act.focus,3)
})
