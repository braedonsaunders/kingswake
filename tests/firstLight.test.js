import test from 'node:test'
import assert from 'node:assert/strict'
import {loadAtlas} from '../server/atlas.js'
import {shore,whyNot,dryClearing,landable,emptyShore,nearClearing,recommendedShore,wetland} from '../shared/firstLight.js'
import {makeFirst} from '../src/firstLight.js'
import {outpostError,realmLand} from '../shared/lakeside.js'

const atlas=realmLand(loadAtlas())
const emptyLand=()=>({builds:[],holds:[],felled:{},logs:{},encounters:{}})

test('emptyShore never recommends fen/marsh and verifies fire eligibility, dry ground, and walkable landing',()=>{
 const land=emptyLand(),west=atlas.ports.find(p=>p.id==='west')
 const spot=emptyShore(atlas,land,west)
 assert.ok(spot,'should find a valid empty shore from West Reach')
 assert.equal(outpostError(land,atlas,{kind:'camp',x:spot.x,z:spot.z,r:0}),'')
 assert.equal(wetland(atlas,spot.x,spot.z),false,'recommended shore must not be wetland')
 assert.equal(dryClearing(atlas,land,spot.x,spot.z),true,'recommended shore must be dry clearing')
 assert.equal(landable(atlas,land,spot.x,spot.z),true,'recommended shore must have walkable landing route')
})

test('recommendedShore picks Keith’s Bay when free and falls back to another verified dry shore when occupied',()=>{
 const land=emptyLand(),west=atlas.ports.find(p=>p.id==='west')
 const a=recommendedShore(atlas,land,west)
 assert.equal(a.x,shore.x)
 assert.equal(a.z,shore.z)
 assert.equal(dryClearing(atlas,land,a.x,a.z),true)
 // When a hold already claims Keith's Bay, fall back to a different verified dry clearing.
 const taken={...emptyLand(),holds:[{id:1,x:shore.x,z:shore.z,name:'Bear Landing',r:120}]}
 const b=recommendedShore(atlas,taken,west)
 assert.ok(b,'should find alternate dry shore when Keith’s Bay is taken')
 assert.ok(Math.hypot(b.x-shore.x,b.z-shore.z)>100)
 assert.equal(dryClearing(atlas,taken,b.x,b.z),true)
})

test('Unsuitable marsh spot explains why and points to the nearest good clearing',()=>{
 const land=emptyLand(),fen={x:-21717,z:-423}
 const reason=whyNot(atlas,land,fen.x,fen.z)
 assert.ok(reason.length>0,'fen should report why it is unsuitable')
 const good=nearClearing(atlas,land,fen)
 assert.ok(good,'should find a dry clearing near the fen')
 assert.equal(whyNot(atlas,land,good.x,good.z),'')
 assert.equal(dryClearing(atlas,land,good.x,good.z),true)
})

test('Skiff and ship recommend the exact same verified landing and distance',()=>{
 const land=emptyLand(),west=atlas.ports.find(p=>p.id==='west')
 const g={
  clock:10,w:{province:land},
  p:{first:{s:1},district:'west',ship:{name:'Daybreak',port:'west',active:false}},
  walker:{x:west.x,z:west.z,y:0,row:true,swim:false},
  lakePin:null,townAt:()=>null,moored:()=>false,dock:()=>null,shipSide:()=>null
 }
 const fl=makeFirst(g,{converse(){},send(){},note(){},chart:()=>atlas})
 const skiffTip=fl.guide()
 const skiffTo=fl.destination()
 const shipTip=fl.sea({x:west.x,z:west.z,sail:0,speed:0})
 assert.equal(skiffTo.x,shipTip.x)
 assert.equal(skiffTo.z,shipTip.z)
 assert.ok(skiffTip.text.includes('2.4 km'),`skiff should show 2.4 km: ${skiffTip.text}`)
 // Ashore on the fen explains why and points to nearest dry clearing with distance.
 g.walker={x:-21717,z:-423,y:1.04,row:false,swim:false};g.p.district=''
 g.clock=12
 const fenTip=fl.guide()
 assert.ok(/marsh|wet/i.test(fenTip.text),`expected marsh/wet reason: ${fenTip.text}`)
 assert.ok(/nearest good clearing/i.test(fenTip.text),`expected nearest clearing hint: ${fenTip.text}`)
 assert.ok(fenTip.target,'should set compass target to nearest good clearing')
})
