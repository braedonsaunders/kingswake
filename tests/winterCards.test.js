import {giveCanoe} from '../server/shanty.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {starts,buildStart} from '../server/starts.js'
import {checkIce} from '../server/ice.js'
import {tickConditions} from '../server/conditions.js'
import {chilled} from '../shared/armour.js'
import {bearingIce} from '../shared/ice.js'
import {ownId,floats} from '../shared/skiffs.js'
import {district} from '../shared/streets.js'
import {laneBoats,whereAt} from '../shared/traffic.js'
import {barge,boatPrices} from '../shared/afloat.js'

const crew=['Rowan','Teal'].map(name=>({name,key:name.toLowerCase()}))

for(const id of ['freeze','thaw'])test(id+' puts both friends on the pier facing the moving ice edge',()=>{
 const game=buildStart(starts.get(id),crew),{atlas,w}=game
 const town=district(atlas,atlas.ports.find(o=>o.id==='west'))
 const views=Object.values(game.people).map(p=>{
  const q=p.travel
  assert.equal(p.jobs.outing.id,id)
  assert.equal(q.y,town.ground(q.x,q.z))
  assert.ok(!town.blocked(q.x,q.z))
  const samples=[]
  for(let a=q.yaw-.5;a<=q.yaw+.5;a+=.025)for(let d=5;d<=45;d++){
   const x=q.x+d*Math.sin(a),z=q.z-d*Math.cos(a)
   if(atlas.water(x,z))samples.push([x,z])
  }
  return samples
 })
 const frozen=view=>view.filter(([x,z])=>bearingIce(atlas,x,z)).length
 const before=views.map(frozen)
 w.time+=60
 checkIce(game)
 for(const [i,view] of views.entries()){
  assert.ok(before[i]>0&&before[i]<view.length)
  assert.ok(id==='freeze'?frozen(view)>before[i]:frozen(view)<before[i])
 }
})

test('ten minutes in January starting clothes, one on the pier and one in a canoe',()=>{
 const game=buildStart(starts.get('january'),crew),{atlas,w,people}=game
 for(const p of Object.values(people)){
  giveCanoe(game,p)
  const boat=w.province.skiffs[ownId(p)]
  assert.ok(floats(atlas,w.province,boat)&&!bearingIce(atlas,boat.x,boat.z))
 }
 const id=ownId(people.rowan)
 game.action(people.rowan,{type:'skiff',op:'take',id})
 assert.equal(people.rowan.travel.row,id)
 const clocks=[{},{}]
 for(let n=0;n<1200;n++){
  w.time+=.5
  for(const [i,p] of [people.rowan,people.teal].entries()){
   tickConditions(game,p,.5,clocks[i])
   assert.ok(!chilled(p)&&!p.exposure&&p.hp===100)
  }
 }
})

test('a barge laid up without crew cannot answer or take money',()=>{
 const heard=[]
 const game=buildStart(starts.get('freeze'),crew,m=>heard.push(m))
 const {atlas,w,people:{rowan:p}}=game
 const boat=laneBoats(atlas).find(o=>{
  if(o.k!=='barge')return false
  const s=whereAt(o,w.time)
  return s.laid&&!s.gone&&!s.speed
 })
 const {id}=boat,{x,z}=whereAt(boat,w.time)
 Object.assign(p.travel,{x:x+6,z})
 const gold=p.gold,what=Object.keys(boatPrices(boat,barge(boat)))[0]
 game.action(p,{type:'hail',id})
 assert.ok(!heard.some(m=>m.type==='hailed'))
 game.action(p,{type:'swap',at:'boat',id,what,n:1})
 assert.equal(p.gold,gold)
})
