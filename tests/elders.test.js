import {useError,costOf} from '../shared/workshop.js'
import {windDrift,summitWind,nearbyGrove} from '../shared/grove.js'
import {looseArrow,arc} from '../shared/combat.js'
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
import {specs,estimate,design,sailing,windAt} from '../shared/navy.js'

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
test('Sedge-Maw turns out of a firing line from shore without losing the wound',()=>{
 const {e,game,tick,w}=pair('sedgemaw')
 const {x,z,hp}=e
 const shooter={x,y:4,z:z+24,id:1,tool:'bow'}
 game.hit(e,shooter,80,'pierce',{x,y:1,z})
 assert.ok(e.hp<hp&&e.flash>w.time)
 const wounded=e.hp
 tick(9)
 assert.ok(Math.abs(e.x-x)>2)
 assert.equal(e.hp,wounded)
})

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

test('the front stirs the needles before it carries a jump and turns a shot, with still air behind real stone',()=>{
 const {p,e,w,v,tick,home,game}=pair('galebreaker'),a=game.t
 assert.ok(a.height(home.x,home.z)>9&&!reserveAt(home.x,home.z))
 tick(26)
 assert.equal(e.move,'crosswind')
 assert.ok(e.fromWind-w.time>.5)
 assert.equal(summitWind(v,a,p.travel,w.time,true).warning,true)
 assert.equal(summitWind(v,a,p.travel,w.time),undefined)
 tick(7)
 const wind=summitWind(v,a,p.travel,w.time)
 assert.ok(wind.z>.9)
 assert.ok(windDrift(true,false)>windDrift(false,false))
 assert.equal(windDrift(true,true),0)
 assert.ok(looseArrow({yaw:0,pitch:0},'plain',wind).v.z>0)
 assert.ok(looseArrow({yaw:Math.PI,pitch:0},'plain',wind).v.z>55)
 const rock=nearbyGrove(a.source,home.x,home.z,40).find(o=>o.type==='rock'&&o.height>1.2)
 assert.ok(rock)
 assert.equal(summitWind(v,a,{x:rock.x,z:rock.z+1.8},w.time),undefined)
 tick(25)
 assert.equal(summitWind(v,a,p.travel,w.time),undefined)
 v.holds=[{x:home.x+399,z:home.z}]
 surveyDens(game,[p.travel])
 assert.equal(v.tracks[e.id],undefined)
})
test('a stoop commits early enough to sidestep, and the second hunter can shoot the sail in the air',()=>{
 for(const wing of [false,true]){
  const {world,p,q,e,w,tick,home,game}=pair('galebreaker')
  for(const o of [p,q]){o.travel.z=home.z+10;o.travel.y=game.t.height(o.travel.x,o.travel.z)}
  q.tool='bow';q.gear.bow=1
  tick(70)
  assert.equal(e.phase,'fly')
  assert.equal(e.move,'stoop')
  assert.ok(e.launch-w.time>1.5)
  if(wing){
   const r=q.travel,dx=e.x-3.67*Math.cos(e.yaw)-r.x,dz=e.z-3.67*Math.sin(e.yaw)-r.z
   r.yaw=Math.atan2(dx,-dz)
   r.pitch=Math.atan2(game.t.height(e.x,e.z)+9.85-r.y-1.61,Math.hypot(dx,dz))-.014
   world.action(q,{type:'combat',move:'attack'})
  }else{
   tick(4)
   p.travel.x-=5
  }
  tick(20)
  assert.equal(p.hp,100)
  assert.equal(e.phase,'rest')
  assert.equal(!!e.pinned,wing)
  if(wing){
   assert.ok(e.open>w.time)
   hitAnimal(game,e,p.travel,2000)
   for(const o of [p,q]){
    assert.equal(o.goods.hawkfeather,18)
    assert.ok(o.gifts.windcall)
   }
  }
 }
})
test('Wind-Call spends Will once, turns a hostile shaft at six metres, and reaches the helm from the crew',()=>{
 const {world,p,q,e,game,w,tick}=pair('galebreaker')
 hitAnimal(game,e,q.travel,14)
 hitAnimal(game,e,p.travel,2000)
 p.will=29
 bloodAction(world,p,{tap:true})
 assert.equal(p.untilBlood,0)
 p.will=80
 bloodAction(world,p,{tap:true});bloodAction(world,p,{tap:true})
 assert.equal(p.will,50)
 assert.equal(p.travel.sideWind,w.time+12)
 const r=p.travel
 const shot={source:{id:-6,wild:true},pos:{x:r.x,y:r.y+1.53,z:r.z+7},v:{x:0,y:0,z:-26},damage:40,t:0,life:1}
 game.combat.shots.push(shot)
 tick()
 assert.ok(shot.turned)
 assert.ok(Math.abs(shot.pos.z-r.z-6)<.01)
 assert.ok(Math.abs(shot.v.x)>10)
 tick(8)
 assert.equal(p.hp,100)
 const s=p.ship
 s.active=true;s.yaw=windAt(w.time).yaw+Math.PI
 q.travel=null;q.ship=s;q.mate=p.id
 const hull=s.hull
 s.hull='raft'
 bloodAction(world,q,{tap:true})
 assert.equal(s.fairWind,undefined)
 s.hull=hull
 const speed=sailing(s,w.time).top
 bloodAction(world,q,{tap:true})
 assert.equal(q.will,70)
 assert.equal(sailing(s,w.time).wind.yaw,windAt(w.time).yaw)
 assert.equal(Math.abs(sailing(s,w.time).rel),Math.PI)
 assert.ok(sailing(s,w.time).top>speed)
 assert.equal(s.fairWind,w.time+12)
 assert.deepEqual(sailing(s,w.time+12).wind,windAt(w.time+12))
})
test('only a hunter who won the feathers can make more with seventh-tier materials',()=>{
 const {p,q,e,w,game}=pair('galebreaker')
 w.workshop.known.arms=true
 assert.deepEqual(costOf(p,'hawkfeather'),{wood7:1,cloth7:1})
 for(const o of [p,q])Object.assign(o.goods,{wood7:1,cloth7:1})
 const reason=o=>useError(w,o,{},'hawkfeather')
 assert.match(reason(p),/Gale-Breaker/)
 hitAnimal(game,e,p.travel,2000)
 assert.equal(reason(p),'')
 assert.match(reason(q),/Gale-Breaker/)
})

test('long fletching flies farther and drops less on the same bow',()=>{
 const {world,p,game,tick}=pair('galebreaker')
 p.tool='bow';p.gear.bow=1;p.goods.hawkfeather=1
 const fire=()=>{world.action(p,{type:'combat',move:'attack'});return game.combat.shots.at(-1)}
 const a=fire()
 tick(8)
 world.action(p,{type:'combat',move:'arrowKind',k:'hawkfeather'})
 const b=fire()
 assert.ok(b.life*b.v.z<a.life*a.v.z)
 assert.ok(arc(b.pos,b.v,-27/b.v.z).y>arc(a.pos,a.v,-27/a.v.z).y)
 assert.equal(p.goods.hawkfeather,0)
 assert.equal(p.arrowKind,'plain')
})

test('the wing stays torn through a retreat, and a new hunter later finds the whole animal',()=>{
 const {world,p,q,e,game,tick,beast}=pair('galebreaker')
 const left=p.travel,right=q.travel
 q.tool='bow';q.gear.bow=1
 right.yaw=Math.atan2(-.28,right.z-e.z-.45)
 right.pitch=Math.atan2(e.y-right.y-.08,right.z-e.z-.45)-.02
 world.action(q,{type:'combat',move:'attack'})
 tick(4)
 assert.ok(e.pinned)
 p.travel=q.travel=null
 tick(7)
 assert.ok(!beast())
 p.travel=left;q.travel=right
 tick(7)
 const hurt=beast()
 assert.ok(hurt.pinned)
 assert.equal(hurt.hp,e.hp)
 p.jobs.open['town-gale']={s:1,b:[],n:0}
 hitAnimal(game,hurt,p.travel,hurt.hp)
 tick(125)
 assert.ok(p.jobs.done['town-gale'])
 assert.ok(q.gifts.windcall)
 assert.ok(!beast())
 const fresh=world.add('newhand','Newhand')
 fresh.travel={x:left.x,z:left.z,y:left.y,yaw:0,pitch:0,steps:0}
 tick(5)
 assert.equal(beast().hp,beast().maxHp)
 assert.ok(!beast().pinned)
})
