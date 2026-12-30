import test from 'node:test'
import assert from 'node:assert/strict'
import {loadAtlas} from '../server/atlas.js'
import {World} from '../server/world.js'
import {siteById,markAt,reachMark} from '../shared/sites.js'
import {planPlace} from '../shared/settle/kit.js'
import {
 PROP_EXTENT,CUSTOM_EXTENT,FOOT_ARM,SADDLE_REACH,SKIFF_REACH,TIE_ANGLE,
 propExtent,applySiteReach,markReach,canOfferInMode,lookTurn,pickSiteMark
} from '../shared/stopReach.js'
import {validatePlaces} from '../tools/settle.mjs'

const atlas=loadAtlas()

test('computeMarkReach scales with real prop/custom model size and preserves explicit/talk/force reach',()=>{
 const s=planPlace({
  id:'test-reach-stop',size:'stop',kind:'Test',on:'bush',name:'Test Reach',
  x:-22000,z:-9000,yaw:0,r:24,text:'A test stop.',
  props:[
   {type:'sign',custom:'net-drying-reels',x:0,z:0},
   {type:'bench',x:12,z:0}
  ],
  finds:[
   {id:'wide',x:12,z:0,y:.6,reach:6.5,label:'Read the wide board',text:'Wide.'}
  ]
 })
 // Add doing, door and person marks as wonders/kit do, then recompute reach.
 s.marks.push(
  {id:'crank-reels',x:-2.4,z:1.6,y:1,doing:{id:'crank-reels',do:'turn',label:'Crank the reels',line:'Creak.'}},
  {id:'sit-bench',x:12,z:0,y:.6,doing:{id:'sit-bench',do:'sit',label:'Sit down',line:'Rest.'}},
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
 assert.ok(CUSTOM_EXTENT['net-drying-reels']>3)
 assert.equal(propExtent({type:'jetty',x:0,z:0,to:[0,8],w:2}),5)
 // Live stop wired through shared/wonders.js also receives model-size reach.
 const live=siteById.get('net-drying-reels')
 assert.ok(live.marks.find(m=>m.doing).reach>5,'live net-drying-reels doing reach scales with model')
})

test('markReach and canOfferInMode handle foot, saddle and skiff reach and filtering',()=>{
 const m={x:0,z:0,y:1,reach:4.2,doing:{id:'x',do:'turn',label:'Turn'}}
 assert.deepEqual(markReach({},null,m),{r:4.2,dy:2.6})
 assert.deepEqual(markReach({ride:1},null,m),{r:4.2+SADDLE_REACH,dy:3.6})
 assert.deepEqual(markReach({row:'s1'},null,m),{r:4.2+SKIFF_REACH,dy:4.2})

 const site={x:0,z:0,y:0,c:1,n:0,r:10,marks:[m]}
 // Saddle reaches across road verge and horse height; foot at same distance does not.
 assert.equal(reachMark({x:0,z:5.4,y:2.8},site,m),false)
 assert.equal(reachMark({x:0,z:5.4,y:2.8,ride:1},site,m),true)
 // Skiff oarsman at y=-0.5 reaches waterfront mark 8 m away and 2.5 m above water.
 assert.equal(reachMark({x:0,z:8,y:-.5},site,m),false)
 assert.equal(reachMark({x:0,z:8,y:-.5,row:'s1'},site,m),true)

 // Body-moving doings filtered out on horseback and skiff; courses stay allowed in skiff.
 assert.equal(canOfferInMode({ride:1},{doing:{do:'turn'}}),true)
 assert.equal(canOfferInMode({ride:1},{doing:{do:'sit'}}),false)
 assert.equal(canOfferInMode({ride:1},{doing:{do:'climb'}}),false)
 assert.equal(canOfferInMode({ride:1},{doing:{do:'board'}}),false)
 assert.equal(canOfferInMode({ride:1},{doing:{do:'walk',to:{x:0,z:5}}}),false)
 assert.equal(canOfferInMode({row:'s1'},{doing:{do:'ring'}}),true)
 assert.equal(canOfferInMode({row:'s1'},{doing:{do:'sit'}}),false)
 assert.equal(canOfferInMode({row:'s1'},{doing:{do:'climb'}}),false)
 assert.equal(canOfferInMode({row:'s1'},{doing:{do:'board'}}),true)
 assert.equal(canOfferInMode({row:'s1'},{doing:{do:'tow',to:{x:10,z:10}}}),true)
 assert.equal(canOfferInMode({row:'s1'},{doing:{do:'row',to:{x:10,z:10}}}),true)
 assert.equal(canOfferInMode({row:'s1'},{doing:{do:'walk',to:{x:10,z:10}}}),false)
})

test('pickSiteMark enforces look-at, tie -> doing, once done -> find, and door/person priority',()=>{
 const doingMark={id:'do1',doing:{id:'do1',do:'turn',label:'Turn'}}
 const findMark={id:'find.note',label:'Read note'}
 const personMark={id:'who',talk:'alex',label:'Talk'}
 const doorMark={id:'door',force:true,label:'Open door'}
 const pick=(q,arr)=>pickSiteMark(q,arr)

 // 1. Tie (diff <= TIE_ANGLE): undone doing wins over find even if find is slightly closer.
 assert.equal(pick({},[
  {mark:findMark,d:1.8,turn:.1,found:false,done:false},
  {mark:doingMark,d:2.5,turn:.15,found:false,done:false}
 ]).mark,doingMark)

 // 2. Look-at wins when angle difference exceeds TIE_ANGLE.
 assert.equal(pick({},[
  {mark:findMark,d:2.2,turn:.05,found:false,done:false},
  {mark:doingMark,d:2.0,turn:.05+TIE_ANGLE+.12,found:false,done:false}
 ]).mark,findMark)
 assert.equal(pick({},[
  {mark:findMark,d:2.0,turn:.05+TIE_ANGLE+.12,found:false,done:false},
  {mark:doingMark,d:2.2,turn:.05,found:false,done:false}
 ]).mark,doingMark)

 // 3. Once doing is done, unfound find wins on a tie.
 assert.equal(pick({},[
  {mark:findMark,d:2.4,turn:.15,found:false,done:false},
  {mark:doingMark,d:1.8,turn:.1,found:false,done:true}
 ]).mark,findMark)

 // 4. Once both doing is done and find is found, repeatable doing wins on a tie.
 assert.equal(pick({},[
  {mark:findMark,d:2.0,turn:.1,found:true,done:false},
  {mark:doingMark,d:2.0,turn:.1,found:false,done:true}
 ]).mark,doingMark)

 // 5. People and doors keep priority over doing and find.
 assert.equal(pick({},[
  {mark:doingMark,d:1.8,turn:.05,found:false,done:false},
  {mark:personMark,d:2.2,turn:.2,found:false,done:false}
 ]).mark,personMark)
 assert.equal(pick({},[
  {mark:personMark,d:1.8,turn:.05,found:false,done:false},
  {mark:doorMark,d:2.0,turn:.25,found:false,done:false}
 ]).mark,doorMark)

 // 6. Look-turn geometry check.
 assert.ok(lookTurn({x:0,z:0},{x:0,z:-5},0)<.001)
 assert.ok(Math.abs(lookTurn({x:0,z:0},{x:5,z:0},0)-Math.PI/2)<.001)
})

test('server allows non-dismounting doings from horseback and blocks sit/climb with Dismount first',()=>{
 const world=new World()
 const p=world.add('rider','Rider')
 const msgs=[]
 world.emit=m=>msgs.push(m)
 // Pick a real road stop with a non-dismounting doing (post-rider-box)
 const roadStop=siteById.get('post-rider-box')
 assert.ok(roadStop,'post-rider-box exists')
 const dm=roadStop.marks.find(m=>m.doing)
 const at=markAt(roadStop,dm,world.w.time,world.w)
 p.travel={x:at.x,z:at.z+3.8,y:at.y,yaw:0,ride:42}
 world.action(p,{type:'site',site:roadStop.id,mark:dm.id})
 assert.ok(msgs.some(m=>m.type==='site'&&m.site===roadStop.id&&m.mark===dm.id),'mounted doing emitted site event')

 // Pick a stop with a sit doing and verify riding is rejected with Dismount first.
 const sitSite=siteById.get('haircut-stump')
 const sitMark=sitSite?.marks.find(m=>m.doing?.do==='sit')
 assert.ok(sitMark,'haircut-stump has sit doing')
 const sat=markAt(sitSite,sitMark,world.w.time,world.w)
 p.travel={x:sat.x,z:sat.z+1.5,y:sat.y,yaw:0,ride:42}
 world.w.time+=2
 msgs.length=0
 world.action(p,{type:'site',site:sitSite.id,mark:sitMark.id})
 assert.ok(msgs.some(m=>m.text==='Dismount first.'),'sit doing asks rider to dismount: '+JSON.stringify(msgs))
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
