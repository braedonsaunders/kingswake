import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from './sailors.js'
import {casts,worldPose} from '../shared/population.js'
import {reply} from '../shared/peopleTalk.js'
import {dens} from '../shared/greatBeasts.js'
import {reserveAt} from '../shared/reserves.js'
import {obscured} from '../server/field.js'
import {bloodAction,hideDamage,surveyDens} from '../server/greatBeasts.js'
import {hitAnimal} from '../server/hunt.js'
import {launch} from '../shared/skiffs.js'
import {specs,estimate,design} from '../shared/navy.js'

function pair(kind){
 const world=new World(),{w,marches:game}=world,v=w.province,home=dens[kind]
 w.time=660
 const [p,q]=[0,1].map(i=>{
  const k='hand'+i,o=world.add(k,k),x=home.x+i*2,z=home.z+6
  o.travel={x,y:world.atlas.height(x,z),z,yaw:0,pitch:0,steps:0}
  if(home.water){
   v.skiffs[k]={...launch(x,z,0),at:w.time}
   Object.assign(o.travel,{row:k,seat:0,y:-.5})
  }
  return o
 })
 const tick=(n=1)=>{while(n-->0)world.tick()}
 const beast=()=>game.hunt.animals['den:'+kind+'/0']
 tick()
 return {p,q,v,w,world,game,home,tick,beast,e:beast()}
}
test('a pair can drift up to the island, draw her with one wake and strike from the blind side',()=>{
 const {p,q,e,w,v,tick,game,home,world,beast}=pair('sedgemaw')
 assert.ok(e&&world.atlas.water(home.x,home.z)&&!reserveAt(home.x,home.z))
 tick(10);assert.ok(!e.target)
 for(let i=0;i<25;i++){v.skiffs.hand0.v=3;tick()}
 assert.equal(e.target,p.id)
 assert.ok(e.wind>w.time)
 assert.ok(hideDamage(e,{x:e.x-Math.cos(e.yaw),z:e.z-Math.sin(e.yaw)},20,w.time,game)>20)
 assert.ok(hideDamage(e,{x:e.x+Math.cos(e.yaw),z:e.z+Math.sin(e.yaw),tool:'hammer'},20,w.time,game,true)>50)
 v.holds=[{x:e.x+398,z:e.z}]
 surveyDens(game,[p.travel,q.travel])
 assert.ok(!beast())
})
test('both hands learn the mist, onlookers lose sight both ways and reed bark fits at the yard',()=>{
 const {p,q,e,w,v,game,world}=pair('sedgemaw')
 const d=design(p.ship);d.fit.frame='reedbark'
 assert.ok(!estimate(p.ship,d))
 hitAnimal(game,e,q.travel,15)
 hitAnimal(game,e,p.travel,2000)
 for(const o of [p,q]){
  assert.ok(o.gifts.mistmire)
  assert.ok(estimate(o.ship,d))
  assert.ok(specs(d).hp>specs(o.ship).hp)
 }
 bloodAction(world,p,{tap:true})
 assert.equal(p.will,68)
 const a=p.travel,b={...a,x:a.x+26}
 assert.ok(obscured(game,a,b)&&obscured(game,b,a))
 assert.equal(v.fields.filter(f=>f.mist).length,1)
 w.time+=20
 assert.ok(!obscured(game,a,b))
})
test('Sedge-Maw lifts a guarded skiff only after the full warning and exposes her throat between stages',()=>{
 const {p,e,w,v,tick,game}=pair('sedgemaw'),boat=v.skiffs.hand0
 e.beat=0
 hitAnimal(game,e,p.travel,Math.round(e.maxHp*.39))
 for(let i=0;i<75&&!e.wind;i++){boat.v=3;tick()}
 assert.equal(e.stage,1)
 assert.equal(e.move,'upwell')
 assert.ok(e.launch-w.time>2)
 tick()
 p.guard=true
 while(w.time+.11<e.launch)tick()
 assert.equal(boat.heaveAt,undefined)
 tick(3)
 assert.ok(boat.heaveAt&&p.hp>0)
 assert.equal(v.skiffs.hand0,boat)
})
test('a siege charge breaks old stakes but a planted spear stops it and can be retrieved',()=>{
 const {p,e,w,v,home,tick}=pair('cinderback')
 assert.ok(e)
 Object.assign(e,{target:p.id,wind:w.time+2,launch:w.time,move:'breach',yaw:Math.PI})
 const spear={k:'spear',x:home.x,z:home.z+2.4,y:e.y,land:w.time-1,landed:true,by:p.id,id:99,grade:1}
 ;(v.fields??=[]).push(spear)
 tick()
 assert.ok(spear.bent&&e.open>w.time+3)
 assert.ok(v.fields.includes(spear))
})
test('the iron cools in the mist and comes off a piece at a time',()=>{
 const {p,e,q,w,v,world,tick,game}=pair('cinderback')
 p.standing={orc:25}
 p.gifts={mistmire:true};p.blood='mistmire'
 bloodAction(world,p,{tap:true})
 tick(12)
 assert.ok(e.cooled>w.time)
 assert.equal(Object.keys(e.hunters).length,2)
 const camp=casts.find(c=>c.id==='siege'),hunter=camp.people[0]
 const pose=()=>worldPose(camp,hunter,w,world.atlas)
 const answer=()=>reply({population:pose()},{}).text
 assert.equal(answer(),hunter.before)
 const strike=()=>hideDamage(e,q.travel,25,w.time,game,true)
 strike();strike()
 assert.equal(e.plates,1)
 tick(9);strike()
 assert.equal(e.plates,2)
 hitAnimal(game,e,q.travel,12)
 hitAnimal(game,e,p.travel,9999)
 assert.equal(answer(),hunter.after)
 const start=pose()
 w.time+=16
 assert.equal(pose().clip,'walk')
 assert.ok(Math.abs(pose().z-start.z)>5)
 assert.equal(pose().key,start.key)
 for(const o of [p,q])assert.ok(o.gifts.emberroar&&o.gear.maul>=10&&o.gear.furCoat>=10)
})
test('ember roar lights a wet log without burning the crew and staggers only ahead',()=>{
 const {p,e,w,v,world,game}=pair('cinderback')
 p.gifts={emberroar:true};p.blood='emberroar'
 const back={...e,id:'behind',z:p.travel.z+3}
 game.hunt.animals.behind=back
 v.logs.brand={x:e.x,y:e.y,z:e.z,hits:0}
 bloodAction(world,p,{tap:true})
 assert.equal(e.stun,w.time+2)
 assert.ok(!back.stun)
 assert.equal(p.travel.kindled,w.time+20)
 assert.ok(v.fields.some(f=>f.hearth))
})
