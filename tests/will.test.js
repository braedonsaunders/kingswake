import test from 'node:test'
import assert from 'node:assert/strict'
import {will,spend} from '../shared/will.js'

test('Will cannot be spent asleep, twice or with a bad amount',()=>{
 const p={}
 assert.deepEqual(will(p),{now:100,max:100,awake:false})
 assert.equal(spend(p,1),false)
 p.awakened=true
 for(const n of [0,-5,NaN,Infinity,'2',101])assert.equal(spend(p,n),false)
 assert.ok(spend(p,100))
 assert.equal(spend(p,1),false)
 assert.equal(will(p).now,0)
})

import {World} from '../server/world.js'
import {launch} from '../shared/skiffs.js'
import {cutPoint} from '../shared/spells.js'
const ticks=(lake,n)=>{while(n--)lake.tick()}
function canoe(lake,p,i=0){
 const {x,z}=cutPoint(6,2),id='own.1'
 const v=lake.w.province
 ;(v.skiffs??={})[id]=launch(x,z,1.995)
 p.travel={x,z,y:-.5,row:id,seat:i,yaw:1.995,pitch:0,steps:0}
}
test('both seats wake on the real water, once, without losing the oars',()=>{
 const lake=new World(),a=lake.add('a','A'),b=lake.add('b','B')
 canoe(lake,a);canoe(lake,b,1)
 const {x,z}=a.travel,h=lake.atlas.height(x,z)
 assert.ok(h<0)
 ticks(lake,190)
 assert.ok(a.wisp&&b.wisp&&!a.awakened)
 ticks(lake,60)
 assert.ok(a.awakened&&b.awakened)
 assert.equal(a.travel.row,b.travel.row)
 assert.equal(lake.atlas.height(x,z),h)
 a.will=2;ticks(lake,15)
 assert.ok(a.will<10&&!a.waking)
})
for(const place of ['boat','fire'])test('old save past the Cut at a quiet '+place+' keeps its possessions through 1200 ticks',()=>{
 const orig=new World(),o=orig.add('a','A')
 delete o.awakened;o.breath=57;o.gifts={packscent:{at:123}};o.blood='packscent'
 o.jobs.done['shanty.cut']=1;o.gear.coat=1;o.gear.bow=1;o.goods.gold=37
 if(place==='boat'){
  canoe(orig,o)
  Object.assign(orig.w.province.skiffs['own.1'],{x:8500,z:120})
  Object.assign(o.travel,{x:8500,z:120})
 }else orig.w.province.builds.push({kind:'camp',owner:o.id,done:true,id:902,x:o.travel.x,z:o.travel.z,y:o.travel.y})
 const save=w=>JSON.parse(JSON.stringify(w.save()))
 const lake=new World(save(orig)),p=lake.add('a','A')
 assert.equal(will(p).now,57);assert.ok(!('breath'in p))
 ticks(lake,1200)
 assert.ok(p.awakened)
 const again=new World(save(lake)),a=again.add('a','A')
 assert.ok(a.awakened&&a.gear.coat&&a.gear.bow&&a.gifts.packscent)
 assert.equal(a.goods.gold,37)
 assert.equal(a.ship.hull,o.ship.hull)
})

import {casting,spells} from '../shared/spells.js'
import {bearingIce} from '../shared/ice.js'
import {yearStartFor} from '../shared/season.js'
function mage(){
 const lake=new World(),p=lake.add('a','A')
 lake.w.time=533;lake.w.yearStart=yearStartFor(533,7,8)
 p.awakened=true
 canoe(lake,p)
 Object.assign(lake.w.province.skiffs['own.1'],{x:8500,z:120})
 Object.assign(p.travel,{x:8500,z:120,pitch:-.45})
 const cast=(choose,focus='hand')=>{
  lake.action(p,{type:'magic',choose,focus})
  lake.action(p,{type:'magic'})
 }
 ticks(lake,2)
 return {lake,p,cast}
}
test('at the paddle, only owned foci change cost, and a cloak increases Will',()=>{
 const {p,cast,lake}=mage()
 p.worn={cloak:'cloak'};p.gear.cloak=7
 assert.equal(will(p).max,122)
 cast('bolt','staff');assert.ok(!p.cast)
 p.gear.staff=6;p.gear.wand=6
 const prices=['hand','wand','staff'].map(k=>casting(p,'bolt',k))
 assert.ok(prices[0].cost>prices[1].cost&&prices[1].cost>prices[2].cost)
 assert.ok(prices[0].force<prices[1].force&&prices[1].force<prices[2].force)
 cast('bolt','staff')
 assert.equal(p.will,122-prices[2].cost)
 p.hp-=2;ticks(lake,12)
 assert.ok(!p.cast&&!lake.marches.combat.shots.length)
})
for(const key in spells)test(key+' winds up then leaves the canoe hand',()=>{
 const {lake,p,cast}=mage()
 p.hp=45;cast(key)
 assert.ok(p.cast)
 ticks(lake,Math.round(spells[key].wind*10)-1)
 assert.ok(p.cast)
 ticks(lake,6)
 const f=lake.w.province.fields?.find(f=>f.spell===key)
 assert.ok(f)
 assert.equal(p.cast,undefined)
 if(key==='mend'){ticks(lake,18);assert.ok(p.hp>50)}
 if(key==='light'){ticks(lake,6);assert.ok(p.wisp?.at)}
 if(key==='fire')assert.ok(f.steam)
 if(key==='frost'){
  assert.ok(f.plate)
  assert.ok(bearingIce(lake.atlas,f.x,f.z))
  ticks(lake,100)
  assert.ok(!bearingIce(lake.atlas,f.x,f.z))
 }
})

import {enemyCast,spellHit} from '../server/magic.js'
import {tickCombat} from '../server/combat.js'
for(const response of ['stand','guard','step','interrupt','home'])test('a hedge mage gives a fixed warning · '+response,()=>{
 const {lake,p}=mage(),game=lake.marches,q=p.travel
 const e={group:'den-ashpit',index:2,id:999,hp:70,x:q.x,y:0,z:q.z-9,wild:true}
 p.tool='sword';p.gear.sword=1;p.safe=0;q.yaw=0
 if(response==='home')game.w.builds.push({kind:'claim',x:q.x+370,z:q.z})
 const warn=()=>enemyCast(game,e,q,9,true)
 if(response==='home')return assert.equal(warn(),false)
 assert.ok(warn())
 lake.w.time+=1.39
 assert.ok(warn())
 assert.equal(game.combat.shots.length,0)
 if(response==='interrupt')e.hp--
 if(response==='step')q.x+=2
 if(response==='guard')p.guard=true
 lake.w.time+=.11
 warn()
 assert.equal(game.combat.shots.length,response==='interrupt'?0:1)
 assert.ok(!e.casting)
 const hp=p.hp
 for(let i=0;i<9;i++){lake.w.time+=.1;tickCombat(game)}
 assert.equal(p.hp<hp,response==='stand')
})
test('frost heals the wight, lightning skips friends and a wall stops the jump',()=>{
 const {lake,p}=mage(),game=lake.marches,q=p.travel
 game.w.fields=[]
 const at={x:q.x,y:0,z:q.z},wight={...at,hp:40,maxHp:70,den:'icewight',beast:true}
 const shot=spell=>({spell:{spell},source:q,pos:{...at,y:1},damage:12})
 spellHit(game,shot('frost'),at,wight,[])
 assert.equal(wight.hp,60)
 assert.ok(wight.hardened>game.w.time)
 const enemy={...at,x:q.x+2,hp:50,wild:true},hits=[]
 game.hit=o=>hits.push(o)
 spellHit(game,shot('bolt'),at,null,[q,enemy,{...enemy,contact:true}])
 assert.deepEqual(hits,[enemy])
 game.t={...game.t,water:()=>true,ray:()=>at}
 spellHit(game,shot('bolt'),at,null,[enemy])
 assert.deepEqual(hits,[enemy])
})
