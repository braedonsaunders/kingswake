import test from 'node:test'
import assert from 'node:assert/strict'
import {loadAtlas} from '../server/atlas.js'
import {reachMark} from '../shared/sites.js'
import {planPlace} from '../shared/settle/kit.js'
import {
 PROP_EXTENT,FOOT_ARM,SADDLE_REACH,SKIFF_REACH,
 propExtent,applySiteReach,markReach,canOfferInMode,lookTurn,pickSiteMark
} from '../shared/stopReach.js'
import {validatePlaces} from '../tools/settle.mjs'

const atlas=loadAtlas()

test('computeMarkReach scales with real prop/custom model size and preserves explicit/talk/force reach',()=>{
 const s=planPlace({
  id:'test-reach-stop',size:'stop',kind:'Test',on:'bush',name:'Test Reach',
  x:-22000,z:-9000,yaw:0,r:24,text:'A test stop.',
  props:[
   {type:'sign',custom:'net-drying-reels',extent:3.9,x:0,z:0},
   {type:'bench',x:12,z:0}
  ],
  finds:[
   {id:'wide',x:12,z:0,y:.6,reach:6.5,label:'Read the wide board',text:'Wide.'}
  ]
 })
 // Add thing, door and person marks as the kit does, then recompute reach.
 s.marks.push(
  {id:'crank-reels',x:-2.4,z:1.6,y:1,label:'Crank the reels'},
  {id:'sit-bench',x:12,z:0,y:.6,label:'Look under the bench'},
  {id:'door',x:0,z:-4,y:1,force:true,reach:2.2,label:'Open the door'},
  {id:'who',x:4,z:4,y:1,talk:'someone',reach:2.8,label:'Talk'}
 )
 applySiteReach(s)
 const crank=s.marks.find(m=>m.id==='crank-reels')
 const small=s.marks.find(m=>m.id==='sit-bench')
 const wide=s.marks.find(m=>m.id==='find.wide')
 const door=s.marks.find(m=>m.id==='door')
 const who=s.marks.find(m=>m.id==='who')
 assert.ok(crank.reach>5,'large custom model expands reach beyond fixed 2.4 m')
 assert.ok(crank.reach<=7,'stop reach respects 7 m cap')
 assert.equal(small.reach,Math.round((FOOT_ARM+PROP_EXTENT.bench)*100)/100)
 assert.equal(wide.reach,6.5,'explicit larger reach is never shrunk')
 assert.equal(door.reach,2.2,'door mark keeps authored reach')
 assert.equal(who.reach,2.8,'person mark keeps authored reach')
 assert.equal(propExtent({type:'jetty',x:0,z:0,to:[0,8],w:2}),5)
})

test('markReach and canOfferInMode handle foot, saddle and skiff reach and filtering',()=>{
 const m={x:0,z:0,y:1,reach:4.2,label:'Turn'}
 assert.deepEqual(markReach({},null,m),{r:4.2,dy:2.6})
 assert.deepEqual(markReach({ride:1},null,m),{r:4.2+SADDLE_REACH,dy:3.6})
 assert.deepEqual(markReach({row:'s1'},null,m),{r:4.2+SKIFF_REACH,dy:4.2})
 const speaker={personId:'sella',reach:3.2},boat={row:'s1'}
 assert.equal(markReach(boat,{settle:{}},speaker).r,3.2)
 assert.equal(markReach(boat,{settle:{floating:true}},speaker).r,3.2+SKIFF_REACH)

 const site={x:0,z:0,y:0,c:1,n:0,r:10,marks:[m]}
 // Saddle reaches across road verge and horse height; foot at same distance does not.
 assert.equal(reachMark({x:0,z:5.4,y:2.8},site,m),false)
 assert.equal(reachMark({x:0,z:5.4,y:2.8,ride:1},site,m),true)
 // Skiff oarsman at y=-0.5 reaches waterfront mark 8 m away and 2.5 m above water.
 assert.equal(reachMark({x:0,z:8,y:-.5},site,m),false)
 assert.equal(reachMark({x:0,z:8,y:-.5,row:'s1'},site,m),true)

 assert.equal(canOfferInMode({ride:1},{go:true}),false)
 assert.equal(canOfferInMode({row:'s1'},{force:true}),false)
 assert.equal(canOfferInMode({ride:1},{label:'Read'}),true)
})

test('pickSiteMark enforces look-at, what is unfound, and door/person priority',()=>{
 const otherMark={id:'find.board',label:'Read board'}
 const findMark={id:'find.note',label:'Read note'}
 const personMark={id:'who',talk:'alex',label:'Talk'}
 const doorMark={id:'door',force:true,label:'Open door'}
 const pick=(q,arr)=>pickSiteMark(q,arr)

 // The one that is looked at, and the unfound before the found.
 assert.equal(pick({},[{mark:findMark,d:2.2,turn:.05,found:false},{mark:otherMark,d:2,turn:.6,found:false}]).mark,findMark)
 assert.equal(pick({},[{mark:findMark,d:2,turn:.1,found:true},{mark:otherMark,d:2.1,turn:.15,found:false}]).mark,otherMark)

 // People and doors come before things.
 assert.equal(pick({},[
  {mark:findMark,d:1.8,turn:.05,found:false},
  {mark:personMark,d:2.2,turn:.2,found:false}
 ]).mark,personMark)
 assert.equal(pick({},[
  {mark:personMark,d:1.8,turn:.05,found:false},
  {mark:doorMark,d:2.0,turn:.25,found:false}
 ]).mark,doorMark)

 // Look-turn geometry check.
 assert.ok(lookTurn({x:0,z:0},{x:0,z:-5},0)<.001)
 assert.ok(Math.abs(lookTurn({x:0,z:0},{x:5,z:0},0)-Math.PI/2)<.001)
})

test('validatePlaces catches a stop whose approach ends out of reach of every mark',()=>{
 const mkStop=pathEndZ=>({
  id:'test-unreachable-stop',size:'stop',kind:'Roadside marker',on:'bush',name:'Far Marker',
  x:-22000,z:-9000,yaw:0,r:24,text:'A small timber marker set back in the brush.',
  props:[{type:'stump',x:0,z:0}],
  paths:[[0,14,0,pathEndZ,.8]],
  finds:[{id:'note',x:0,z:0,y:.8,label:'Read the carved note',text:'Cut in cedar.'}]
 })
 const bad=validatePlaces([{region:'west',place:mkStop(8)}],{atlas,baseHeight:()=>5})
 assert.ok(bad.some(f=>f.includes('approach end has no prompt in reach')),'catches unreachable path end: '+bad.join('; '))
 const good=validatePlaces([{region:'west',place:mkStop(2.2)}],{atlas,baseHeight:()=>5})
 assert.ok(!good.some(f=>f.includes('approach end')),'passes once path reaches mark: '+good.join('; '))
})
