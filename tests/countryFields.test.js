import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {loadAtlas} from '../server/atlas.js'
import {fields,milestones,enclosure} from '../shared/countryFields.js'
import {openGround} from '../shared/countryPlaces.js'
import {lotsNear,lotExcluded,setLotExclusions,lotCleared} from '../shared/lots.js'
import {track} from '../shared/roads.js'
import {country} from '../src/lots/country.js'
import {model} from '../src/lots/countryCraft.js'
import {yearStartFor} from '../shared/season.js'

const X=-13167,Z=-14543
test('an impassable strip splits a field and a narrow fringe stays wild',()=>{
 const rows=Array.from({length:5},()=>[1,1,1,0,1,1,1,1])
 assert.deepEqual(enclosure(rows),{i:4,j:0,w:4,d:5})
 assert.equal(enclosure(rows.slice(0,2)),null)
})

test('the split rails, crops and waterworks have finite, indexed geometry',()=>{
 const models=new Map()
 for(const k of ['snake','stook','cock','trunk','oats','oatsFar','keeper','landing','wheel','axle','skep','plough','stone5']){
  for(const _ of model(k,models)){}
 }
 for(const [k,parts] of models)for(const [,g] of parts){
  const a=g.getAttribute('position')
  assert.ok(g.index.count>0&&g.index.array.every(i=>i<a.count),k)
  assert.ok((a.data||a).array.every(Number.isFinite),k)
  g.dispose()
 }
})

test('a surveyed croft fits three different crops and the road stays clear',()=>{
 const chart=loadAtlas(),farm=lotsNear(X,Z,20).find(l=>l.kind==='farm')
 const plan=excluded=>[...fields(chart,farm,excluded)].filter(Boolean)
 const plots=plan(lotExcluded)
 assert.deepEqual(plots.map(q=>q.crop).sort(),['oats','orchard','pasture'])
 for(const {w,d,at} of plots)for(let i=0;i<w;i++)for(let j=0;j<d;j++){
  const p=at(i+.5,j+.5)
  assert.ok(openGround(chart.country,p.x,p.z))
  assert.ok(!track(p.x,p.z,2)&&!lotCleared(p.x,p.z,2))
 }
 assert.deepEqual(plan(()=>true),[])
 const stones=[...milestones(chart,37855,-11791,222,lotExcluded)]
 assert.ok(stones.length)
 for(const q of stones)assert.ok(!track(q.x,q.z,1)&&!lotCleared(q.x,q.z,.45))
})

test('leaves and harvest follow the season and a new claim clears the whole croft',()=>{
 const scene=new T.Scene(),chart=loadAtlas(),c=country({scene,chart,quality:'high'})
 const eye={position:{x:X,z:Z}},w={time:640}
 const draw=month=>{
  w.yearStart=yearStartFor(w.time,month,1)
  for(let i=0;i<60;i++)c.update(eye,{w})
  return name=>scene.children[0].children.some(m=>m.name==='Country · '+name&&m.visible&&m.count)
 }
 try{
  const spring=draw(5)
  assert.ok(spring('flowers')&&!spring('fruit'))
  const summer=draw(7)
  assert.ok(summer('leaves')&&summer('oats')&&!summer('flowers'))
  const autumn=draw(10)
  assert.ok(autumn('stook')&&autumn('fruit')&&!autumn('oats'))
  const winter=draw(1)
  assert.ok(winter('trunk')&&!winter('leaves')&&!winter('fruit')&&!winter('stook'))
  setLotExclusions([{x:X,z:Z,r:60}])
  assert.ok(!draw(7)('trunk'))
 }finally{setLotExclusions([]);c.dispose()}
 assert.equal(scene.children.length,0)
})
