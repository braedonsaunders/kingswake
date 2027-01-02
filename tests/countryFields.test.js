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
 for(const k of ['snake','stook','cock','trunk','oats','oatsFar','keeper','pump','belfry','settle','posies','hearth','stage','shelter','landing','race','froth','windshaft','sails','sacks','grainCart','wheel','axle','shaft','inn','gate','stones','skep','plough','stone5']){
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
 // The long open strips behind and alongside the yard can take several
 // times the area of a kitchen croft, without encroaching on the road.
 const area=Object.fromEntries(plots.map(q=>[q.crop,q.w*q.d]))
 assert.ok(area.oats>=270&&area.orchard>=189)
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
  const autumn=draw(9)
  assert.ok(autumn('stook')&&autumn('fruit')&&!autumn('oats'))
  const winter=draw(1)
  assert.ok(winter('trunk')&&!winter('leaves')&&!winter('fruit')&&!winter('stook'))
  setLotExclusions([{x:X,z:Z,r:60}])
  assert.ok(!draw(7)('trunk'))
 }finally{setLotExclusions([]);c.dispose()}
 assert.equal(scene.children.length,0)
})

test('a working yard shares the terrain wear map, leaves doors open and fits the real barn',async()=>{
 const {arrange}=await import('../src/lots/countryYards.js')
 const {isBare,wearCroft}=await import('../src/trodden.js')
 const {inCroft}=await import('../shared/countryFields.js')
 const {nearbyGrove}=await import('../shared/grove.js')
 const chart=loadAtlas(),farm=lotsNear(X,Z,20).find(l=>l.kind==='farm')
 const plan=arrange(chart,farm)
 let step=plan.next()
 while(!step.done)step=plan.next()
 const yard=step.value
 for(const name of ['well','cart','woodpile','garden','midden','shade','hen'])assert.ok(yard.places.some(p=>p.kind===name),name)
 for(const p of yard.places){
  assert.ok(!lotCleared(p.x,p.z,p.r)&&!inCroft(chart,p.x,p.z,p.r))
  assert.ok(!track(p.x,p.z,p.r))
 }
 assert.ok(yard.lines.length>=6)
 try{
  wearCroft(yard)
  for(const p of yard.spots)assert.ok(isBare(p.x,p.z))
 }finally{wearCroft(null)}
 for(const p of yard.spots)assert.ok(!isBare(p.x,p.z))
 for(const q of fields(chart,farm,lotExcluded))if(q){
  const p=q.at(q.w/2,q.d/2)
  assert.ok(inCroft(chart,p.x,p.z))
  assert.ok(!nearbyGrove(chart,p.x,p.z,23).some(n=>n.type==='rock'&&inCroft(chart,n.x,n.z)))
 }
})

test('the inn stays on the verge, the ferry bell on the bank and the wheel in the brook',async()=>{
 const {isBare}=await import('../src/trodden.js')
 const scene=new T.Scene(),chart=loadAtlas(),c=country({scene,chart,quality:'high'})
 const eye={position:{x:-3059,z:-12451}}
 try{
  for(let i=0;i<80;i++)c.update(eye,{w:{time:600}})
  for(const name of ['inn','stage','wheel']){
   const mesh=scene.children[0].children.find(o=>o.name==='Country · '+name&&o.count>0)
   assert.ok(mesh,name)
   const m=new T.Matrix4()
   mesh.getMatrixAt(0,m)
   const {x,y,z}=new T.Vector3().setFromMatrixPosition(m)
   assert.ok(!track(x,z,1.4)&&isBare(x,z),name)
   if(name==='wheel'){
    assert.ok(chart.still(x,z)>chart.height(x,z))
    assert.ok(Math.abs(chart.still(x,z)+2.04-y)<.01)
   }else assert.ok(!chart.water(x,z))
  }
 }finally{c.dispose()}
})

test('the mill shaft reaches the building, the paddles dip and make sound only while turning',async()=>{
 const {lotInside,lotWorld}=await import('../shared/lotPlan.js')
 const {wheelSite}=await import('../shared/countryPlaces.js')
 const {millBank}=await import('../shared/countryFields.js')
 const chart=loadAtlas(),x=-3059,z=-12451,l=lotsNear(x,z,12).find(l=>l.kind==='mill')
 const hub=millBank(chart,l,wheelSite(chart,l)),end=lotWorld(hub,-hub.length,0)
 assert.ok(lotInside(l,end.x,end.z))
 assert.equal(millBank(chart,l,null),null)
 const scene=new T.Scene(),c=country({scene,chart}),sounds=[]
 const update=month=>{
  for(let i=0;i<100;i++)c.update({position:{x,z}},{w:{time:600+i*.1,yearStart:yearStartFor(600,month,14)},sound:{emit:k=>sounds.push(k)}})
 }
 try{
  update(7)
  const meshes=scene.children[0].children
  for(const k of ['shaft','race','froth','wheel','sacks','grainCart'])assert.ok(meshes.some(m=>m.name==='Country · '+k&&m.count),k)
  assert.ok(sounds.includes('splash')&&sounds.includes('creak'))
  sounds.length=0
  update(1)
  assert.equal(sounds.length,0)
  assert.ok(!meshes.some(m=>m.name==='Country · froth'&&m.count))
 }finally{c.dispose()}
})

test('a parish green leaves the chapel and the smith’s walks clear, including after a player builds',async()=>{
 const {green}=await import('../src/lots/countryGreen.js')
 const chart=loadAtlas(),l=lotsNear(43561,-7421,10).find(o=>o.kind==='chapel')
 const plan=()=>{
  const parts={},worn={lines:[],spots:[]}
  for(const _ of green(chart,l,(k,p)=>parts[k]=p,worn)){}
  return {parts,worn}
 }
 const {parts,worn}=plan()
 for(const k of ['pump','hearth','settle','shade']){
  const p=parts[k]
  assert.ok(p&&!lotCleared(p.x,p.z,1)&&!track(p.x,p.z,1),k)
 }
 assert.ok(parts.belfry.y>l.sill+4)
 assert.ok(worn.lines.some(o=>o.b===l.road))
 assert.ok(worn.spots.some(o=>o.x===parts.pump.x))
 try{
  setLotExclusions([{x:l.x,z:l.z,r:75}])
  assert.ok(!plan().parts.pump)
 }finally{setLotExclusions([])}
})

test('a cross-gabled dry mill carries the sails out past the eave and above head height',()=>{
 const scene=new T.Scene(),chart=loadAtlas(),c=country({scene,chart})
 const x=-45364,z=17918,mill=lotsNear(x,z,10).find(l=>l.kind==='mill')
 try{
  for(let i=0;i<100;i++)c.update({position:{x,z}},{w:{time:620}})
  const hub=k=>{
   const m=scene.children[0].children.find(o=>o.name==='Country · '+k&&o.count)
   assert.ok(m,k)
   const matrix=new T.Matrix4()
   m.getMatrixAt(0,matrix)
   return matrix
  }
  const axis=new T.Vector3().setFromMatrixPosition(hub('windshaft'))
  const blade=hub('sails')
  assert.ok(axis.equals(new T.Vector3().setFromMatrixPosition(blade)))
  assert.ok(axis.y-7.6*blade.getMaxScaleOnAxis()>mill.sill+2.4)
  assert.ok(Math.hypot(axis.x-mill.x,axis.z-mill.z)>mill.d/2+1.7)
 }finally{c.dispose()}
})

test('a fruit tree left half cut when somebody walks on is finished the next time',()=>{
 for(let stop=1;stop<=3;stop++){
  const models=new Map(),first=model('trunk',models)
  for(let i=0;i<stop;i++)first.next()
  for(const _ of model('trunk',models));
  for(const _ of model('trunkFar',models));
  for(const k of ['trunk','trunkFar','leaves','leavesFar','flowers','flowersFar','fruit'])assert.ok(models.get(k)?.length,k+' after a stop at '+stop)
 }
})
