import assert from 'node:assert/strict'
import test from 'node:test'
import {World} from './sailors.js'
import {checkIce} from '../server/ice.js'
import {anglingAction,tickAngling} from '../server/angling.js'
import {seeded} from '../shared/rules.js'
import {portions} from '../shared/consume.js'
import {castLane,rank,seam,species,kept} from '../shared/angling.js'
import {iceHeight} from '../shared/ice.js'
import {yearStartFor,frozenFields} from '../shared/season.js'
import {activeHerd,herds} from '../shared/wildlife.js'

// Use the same strike, tension and landing controls as a player, reacting
// every two tenths. A perfect lift is optional for an ordinary supper.
export function fishAt(world,p,lure,work=false){
 const {w,atlas}=world,q=p.travel,lane=castLane(atlas,q,rank(p.angling.xp))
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
 for(const [x,z] of [[-34568,4643],[-34160,-2994],[-32786,2610]]){
  const world=new World(),{w,atlas}=world,p=world.add('one','One')
  world.anglerRandom=seeded(-x)
  w.time=680;w.yearStart=yearStartFor(w.time,1,8)
  checkIce(world)
  p.food=5;p.district=''
  for(let d=0;d<=360;d+=10){
   p.travel={x:x+d,z,y:iceHeight,yaw:0,pitch:0,steps:0}
   if(castLane(atlas,p.travel,0)?.ice)break
  }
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
