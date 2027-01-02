import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,Scene,PerspectiveCamera} from 'three'
import {World} from '../server/world.js'
import {peopleNear} from '../server/citizens.js'
import {launchSpell,spellHit} from '../server/magic.js'
import {tickField} from '../server/field.js'
import {silver} from '../shared/purse.js'
import {cutPoint} from '../shared/spells.js'
import {readJob,stepTarget} from '../shared/jobs.js'
import {posedBody,crowdBody,friendlySight,roomForEyes} from '../src/bodySpace.js'

const id='shanty.cut',key='big-cut.dorn'
function atCut(){
 const events=[],lake=new World(undefined,e=>events.push(e)),{w}=lake
 const a=lake.add('a','One'),b=lake.add('b','Two')
 w.time=630
 for(const p of [a,b])p.jobs.open={[id]:{s:2,b:[],n:0}}
 const mark=stepTarget(readJob(id,a.jobs),w.time,w,a.id)
 const dorn=()=>peopleNear(lake,mark,20).find(o=>o.key===key)
 const place=(p,t)=>p.travel={x:t.x+1.35,y:t.y,z:t.z-1.47,yaw:0,pitch:0,steps:0}
 for(const p of [a,b])place(p,dorn())
 const shoot=(p,spread=false)=>{
  const t=dorn()
  place(p,t)
  lake.tick()
  launchSpell(lake.marches,p.travel,spread?'fire':'bolt',{x:t.x+1.35,y:t.y+1.3,z:t.z-1.47},{x:-23.625,z:25.725,y:0},1,41,spread)
  lake.tick()
  return w.province.casualties?.[key]?.hp
 }
 return {lake,a,b,w,dorn,shoot,events}
}

test('the fork misses Dorn, then each apprentice gets one flinch and warning before an assault',()=>{
 const {a,b,shoot,events}=atCut()
 assert.equal(shoot(a,true),undefined)
 assert.equal(shoot(a),55)
 assert.equal(shoot(b),53)
 for(const p of [a,b]){
  assert.ok(!p.justice?.level&&!p.justice?.fine)
  assert.equal(events.filter(e=>e.type==='notice'&&e.only===p.id&&/hurt a friend/.test(e.text)).length,1)
  assert.ok(events.some(e=>e.type==='struck'&&e.by===p.id&&e.key===key&&e.wound))
 }
 assert.equal(shoot(a),12)
 assert.equal(silver(a.justice.fine),80)
 assert.equal(a.justice.level,2)
 assert.ok(!b.justice?.level)
})

test('after the opening a bolt does full harm, but another player can still speak to fallen Dorn',()=>{
 const {a,b,lake,w,dorn,shoot}=atCut()
 a.shipless=false
 a.jobs.done['still.boat']=1
 a.jobs.open={}
 assert.equal(shoot(a),16)
 assert.equal(silver(a.justice.fine),80)
 assert.equal(shoot(a),0)
 assert.ok(!dorn())
 for(let i=0;i<105;i++)lake.tick()
 const t=dorn()
 assert.ok(t)
 assert.ok(!w.province.bodies.some(x=>x.actor===key))
 Object.assign(b.travel,{x:t.x,y:t.y,z:t.z})
 lake.action(b,{type:'job',op:'step',id,rev:b.jobs.rev})
 assert.equal(b.jobs.open[id].s,3)
})

test('chain lightning and its fire counterpart pass over friends and tame animals',()=>{
 const lake=new World(),p=lake.add('a','One'),game=lake.marches
 const q=p.travel={...cutPoint(6,2),y:0,id:p.id}
 const at={x:q.x,y:0,z:q.z},hits=[]
 const enemy={...at,x:q.x+2,hp:50,wild:true}
 const safe=[{contact:true},{roadParty:true},{ally:true},{calm:true},{beast:true,placeAnimal:true},{beast:true,team:'charger'},{beast:true,tame:true}].map(o=>({...enemy,x:q.x+1,...o}))
 game.hit=e=>hits.push(e)
 game.w.fields=[]
 spellHit(game,{spell:{spell:'bolt'},source:q,pos:{...at,y:1},damage:41},at,null,[...safe,enemy])
 assert.deepEqual(hits,[enemy])
 game.w.fields.push({...at,k:'firepot',by:p.id,conjured:true,land:0,until:game.w.time+3})
 game.w.enemies=[...safe,enemy]
 game.active.set(p.id,q)
 game.clearTo=()=>true
 game.frighten=e=>hits.push(e)
 tickField(game)
 assert.deepEqual(hits,[enemy,enemy])
})

test('the aim mark sees the frontmost person in the close rig and in the crowd',()=>{
 const scene=new Scene(),camera=new PerspectiveCamera()
 camera.position.y=1.6
 const add=(id,z)=>{
  const g=new Group()
  g.shotId=id;g.position.z=z;scene.add(g);g.updateMatrixWorld();posedBody(g)
  return g
 }
 const under=()=>friendlySight(scene,camera,{})
 const friend=add(key,-6)
 assert.ok(under())
 const enemy=add(33,-3)
 assert.ok(!under())
 enemy.visible=false
 friend.position.x=2;friend.updateMatrixWorld()
 assert.ok(!under())
 crowdBody({shotId:'west.1',x:0,y:0,z:-23})
 assert.ok(under())
 roomForEyes(scene,camera,null)
 assert.ok(!under())
})
