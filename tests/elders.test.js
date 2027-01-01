import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from './sailors.js'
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
