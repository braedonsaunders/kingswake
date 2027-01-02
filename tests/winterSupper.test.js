import {setRank} from '../shared/growth.js'
import assert from 'node:assert/strict'
import test from 'node:test'
import {World} from './sailors.js'
import {checkIce} from '../server/ice.js'
import {anglingAction,tickAngling} from '../server/angling.js'
import {seeded} from '../shared/rules.js'
import {portions} from '../shared/consume.js'
import {greatFish,mountKey} from '../shared/greatFish.js'
import {furniture} from '../shared/workshop.js'
import {greetings} from '../shared/strangers.js'
import {haunt,smeltRun,spot,castLane,rod,seam,species,kept} from '../shared/angling.js'
import {iceHeight} from '../shared/ice.js'
import {yearStartFor,frozenFields} from '../shared/season.js'
import {activeHerd,herds} from '../shared/wildlife.js'

// Use the same strike, tension and landing controls as a player, reacting
// every two tenths. A perfect lift is optional for an ordinary supper.
function fishAt(world,p,lure,work=false){
 const {w,atlas}=world,q=p.travel,lane=castLane(atlas,q,rod(p))
 assert.ok(lane)
 const held=Math.acos(1-2*seam(q,lane,w.time))*1.32/Math.PI
 const act=(op,a={})=>anglingAction(world,p,{op,...a})
 const tick=()=>{w.time=Math.round((w.time+.1)*10)/10;tickAngling(world)}
 act('wind',{lure})
 for(let i=0;i<Math.round(held*10);i++)tick()
 act('cast',{held})
 let reeling=false
 for(let i=0;i<400;i++){
  const f=p.fishing
  assert.ok(f&&f.phase!=='lost',JSON.stringify(f))
  if(work&&f.phase==='wait'&&w.time>=f.tugAt&&f.tug==null)act('tug')
  if(f.phase==='bite'&&w.time-f.at>=.4)act('strike')
  if(f.phase==='fight'){
   if(f.tension<.38)reeling=true
   if(f.tension>.63)reeling=false
   act('play',{lean:-f.side,reeling})
  }
  if(f.phase==='net'){act('net');return p.angling.catch}
  tick();tick()
 }
 assert.fail('No fish landed')
}

test('three solo January routes yield a day of meals in under three minutes on a willow rod',t=>{
 for(const [x,z] of [[-34703,4509],[-34315,-3149],[-13670,905]]){
  const world=new World(),{w,atlas}=world,p=world.add('one','One')
  world.anglerRandom=seeded(-x)
  w.time=680;w.yearStart=yearStartFor(w.time,1,8)
  checkIce(world)
  p.food=5;p.district=''
  p.travel={x,z:z+1.45,y:iceHeight,yaw:0,pitch:0,steps:0}
  assert.ok(castLane(atlas,p.travel,0)?.ice)
  let meals=0
  const food=p.goods.food||0
  for(let i=0;i<2&&!meals;i++){
   const f=fishAt(world,p,0)
   assert.ok(f.ice)
   anglingAction(world,p,{op:'harvest',choice:kept(f.id)?'cook':'release'})
   meals=p.food-5+((p.goods.food||0)-food)*portions.food
   t.diagnostic([p.travel.x,z,species[f.id].name,Math.round(w.time-680)+' s',meals+' food'].join(' · '))
  }
  assert.ok(w.time-680<180&&meals>=72)
 }
})

test('wild game is scarcer through the frozen fields season',()=>{
 const world=new World(),{w,atlas}=world
 const groups=herds(atlas,-19638,-774,1750).filter(h=>['deer','hare','moose','bear','grouse','porcupine'].includes(h.kind))
 function count(month){
  w.time=680;w.yearStart=yearStartFor(w.time,month,8)
  assert.equal(frozenFields(w),month===1)
  return groups.filter(h=>activeHerd(h,w)).length
 }
 const january=count(1),july=count(7)
 assert.ok(january>0&&january<july*.7,[january,july].join('/'))
})


test('named fish have distinct surveyed haunts, fights and a replica after release only',t=>{
 const banks={brook:[31122.25,-9850.25,Math.PI],laker:[8119.75,17986.75,-Math.PI/2]}
 assert.deepEqual(Object.keys(greatFish).sort(),Object.keys(species).sort())
 for(const [id,g] of Object.entries(greatFish)){
  assert.ok(g.cm>=species[id].min&&g.cm<=species[id].max)
  const world=new World(),{w,atlas}=world,p=world.add('one','One')
  world.anglerRandom=seeded(g.cm)
  w.time=({Dusk:1360,Night:1750,Dawn:20})[g.light]??680
  w.yearStart=yearStartFor(w.time,1,8)
  checkIce(world)
  setRank(p,'fishing',45);p.district=''
  const [x,z,yaw]=banks[id]||[g.x,g.z+1.45,0]
  p.travel={x,z,y:g.water?atlas.height(x,z):iceHeight,yaw,pitch:0,steps:0}
  const lane=castLane(atlas,p.travel,3)
  assert.ok(lane&&!!lane.ice===!g.water,id)
  const a=spot(atlas,p.travel,lane,.5,w.time)
  if(id==='smelt')assert.ok(smeltRun(spot(atlas,p.travel,lane,.5,w.time,w)))
  assert.equal(haunt(a,g.lure),id,id+' at '+a.depth)
  if(g.water)assert.notEqual(haunt({...a,fish:''},g.lure),id)
  if(g.light)assert.notEqual(haunt({...a,light:''},g.lure),id)
  assert.notEqual(haunt({...a,x:a.x+120},g.lure),id)
  assert.notEqual(haunt(a,(g.lure+1)%4),id)
  if(g.ice)assert.notEqual(haunt({...a,ice:false},g.lure),id)
  const first=fishAt(world,p,g.lure,true),key=mountKey(id)
  assert.ok(first.great,id)
  assert.equal(first.cm,g.cm)
  assert.equal(first.id,id)
  assert.ok(furniture[key].trophy&&furniture[key].w>g.cm/100)
  assert.ok(greetings().some(o=>o.text===g.rumour))
  const harvest=choice=>anglingAction(world,p,{op:'harvest',choice})
  harvest('cook');harvest('sell')
  assert.equal(p.angling.catch,first)
  assert.ok(!p.stores[key])
  harvest('release');harvest('release')
  assert.equal(p.stores[key],1)
  t.diagnostic(g.name+' · '+first.cm+' cm · '+first.g+' g')
  w.time+=2400
  const again=fishAt(world,p,g.lure,true)
  assert.ok(again.great)
  assert.equal(again.g,first.g)
  world.remove(p)
  const saved=new World(JSON.parse(JSON.stringify(world.save())))
  const back=saved.add('one','One')
  assert.equal(back.stores[key],1)
  assert.ok(!back.angling.catch)
 }
})

test('a second angler must wait for a named fish to swim free',()=>{
 const world=new World(),{w}=world,first=world.add('a','A'),second=world.add('b','B')
 const {x,z,lure}=greatFish.perch
 world.anglerRandom=seeded(234)
 w.time=680;w.yearStart=yearStartFor(w.time,1,8)
 checkIce(world)
 for(const p of [first,second]){
  p.district=''
  p.travel={x,z:z+1.45,y:iceHeight,yaw:0,pitch:0,steps:0}
 }
 assert.ok(fishAt(world,first,lure,true).great)
 assert.ok(!fishAt(world,second,lure,true).great)
 for(const p of [first,second])anglingAction(world,p,{op:'harvest',choice:'release'})
 assert.ok(!fishAt(world,first,lure,true).great)
 assert.ok(!fishAt(world,second,lure,false).great)
 anglingAction(world,second,{op:'harvest',choice:'release'})
 assert.ok(fishAt(world,second,lure,true).great)
})
