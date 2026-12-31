import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../server/world.js'
import {loadAtlas} from '../server/atlas.js'
import {oldGround,retainedGround,realmLand,stampGround} from '../shared/lakeside.js'
import {nearbyGrove} from '../shared/grove.js'
import {jettyBox} from '../shared/works.js'

const old=(x,z)=>x*.1-z*.04
const height=(x,z)=>old(x,z)+4
const chart={surveyVersion:1,surveyAt:()=>1,heightBeforeSurvey:old,height,fast:height,water:(x,z)=>old(x,z)<0}
const keep=(builds,people={},earth=[])=>retainedGround(chart,oldGround(chart,{builds},people,earth))
const roundTrip=o=>JSON.parse(JSON.stringify(o))

test('a sloping base across a tile edge keeps the doors and the path between two houses',()=>{
 const ground=keep([{owner:1,kind:'cottage',x:14,z:16},{owner:2,kind:'cottage',x:19,z:16}])
 for(let x=6.5;x<=26.5;x+=.25)for(let z=8.5;z<=23.5;z+=.5){
  assert.equal(ground.height(x,z),old(x,z))
  assert.equal(ground.fast(x,z),old(x,z))
 }
 for(let x=26.5;x<=38.5;x+=.1)assert.ok(Math.abs(ground.height(x+.1,16)-ground.height(x,16))<.061)
 assert.equal(ground.height(38.5,16),height(38.5,16))
})

test('the wet end of a landing and the whole garden keep their old heights',()=>{
 const b={kind:'wharf',x:1,z:0,jetty:28,r:1}
 const ground=keep([b,{kind:'garden',x:-4,z:0,r:1},{kind:'wall',x:-6,z:-5,r:0}])
 const {x0,z0,x1,z1}=jettyBox(b)
 for(let x=x0-4;x<x1+4;x++)for(let z=z0-4;z<z1+4;z++)assert.equal(ground.height(x,z),old(x,z))
 assert.equal(ground.height(-7,4),old(-7,4))
 assert.equal(ground.water(-7,4),true)
})

test('saved moorings, player camps, fields, containers, graves and sleeping spots stay put',()=>{
 const land={builds:['camp','slipway','smallChest','deck','rail'].map((kind,i)=>({kind,x:i*50,z:0})),
  graves:[{x:250,z:0}],buoys:[{x:300,z:0}],crops:[{x:350,z:0}]}
 const people={a:{travel:{x:400,z:0},ship:{x:450,z:0,anchor:true,active:true,hull:'schooner',yaw:Math.PI/2}}}
 const ground=retainedGround(chart,oldGround(chart,land,people,[]))
 for(let x=0;x<=450;x+=50)assert.equal(ground.height(x,0),old(x,0))
 assert.equal(ground.height(462.5,0),old(462.5,0))
})

test('a new survey cannot bury an old shaft below a house or change the hole after a second save',()=>{
 const game=new World(),p=game.add('a','Miner')
 const save=roundTrip(game.save())
 // A save from before the surveys.
 delete save.ground
 const x=16,z=16,y=old(x,z)
 save.people.a.travel={x:116,z,y:old(116,z)}
 save.w.province.builds.push({kind:'cottage',id:400,x,z,y,r:0,owner:p.id,done:true})
 save.earth=[{x,z,y,r:1.5,lo:-6,hi:y+1}]
 const base={...loadAtlas(),...chart}
 const first=new World(save,undefined,base)
 const client=realmLand(base,save.earth,roundTrip(first.snap().w.province.oldGround))
 assert.equal(first.atlas.height(x,z),-6)
 assert.equal(client.height(x,z),-6)
 assert.equal(first.atlas.height(116,z),old(116,z))
 const saved=roundTrip(first.save())
 assert.equal(saved.people.a.travel.survey,1)
 const second=new World(saved,undefined,base)
 assert.deepEqual(second.retained,first.retained)
 assert.deepEqual(second.earth,save.earth)
 assert.equal(second.atlas.height(x,z),-6)
 assert.equal(second.atlas.height(116,z),old(116,z))
})

test('work made on the survey keeps that survey after a restart',()=>{
 const building={kind:'deck',x:16,z:16},cut={x:42,z:0,r:1,y:3}
 for(const o of [building,cut])stampGround(chart,o)
 assert.equal(building.survey,1)
 assert.equal(cut.survey,1)
 assert.equal(keep([roundTrip(building)],{},[roundTrip(cut)]),chart)
 const base={...chart,surveyAt:()=>0}
 assert.equal(oldGround(base,{builds:[{x:0,z:0,kind:'deck'}]}, {},[]).length,0)
})

test('survey crowns leave a clear approach to a saved building on both sides of the wire',()=>{
 const base=loadAtlas(),builds=[{kind:'cottage',x:-16260,z:-1991,r:0}]
 const boxes=oldGround(base,{builds},{},[])
 const site=nearbyGrove(base,builds[0].x,builds[0].z,60).find(t=>t.type==='tree'&&base.surveyAt(t.x,t.z))
 assert.ok(site&&boxes.length)
 builds[0].x=site.x;builds[0].z=site.z
 const saved=oldGround(base,{builds},{},[])
 for(const chart of [retainedGround(base,saved),realmLand(base,[],roundTrip(saved)).source]){
  assert.ok(chart.treeFree(site.x,site.z))
  assert.equal(nearbyGrove(chart,site.x,site.z,1.5).filter(t=>t.type==='tree').length,0)
 }
})
