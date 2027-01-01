import {siteById,toWorld,siteFloor} from '../shared/sites.js'
import {farmBlocked} from '../shared/farms.js'
import {loadBuilder} from '../src/siteBuilders.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from './sailors.js'
import {settleSites} from '../shared/settle/index.js'
import {buildingSpec,buildTalk,folkOf,passingLine} from '../shared/settle/kit.js'
import {villageCasts} from '../shared/villageCasts.js'
import {reserveAt} from '../shared/reserves.js'
import {dug} from '../shared/fairways.js'
import {customBuildings,customProps} from '../src/settle/registry.js'

await loadBuilder('roadside')
const roads=settleSites.filter(s=>s.settle.roadside)
test('the restored plans keep their shops, specialist art and working days',()=>{
 const casts=new Map()
 villageCasts(roads,c=>casts.set(c.id,c))
 const buildings=roads.flatMap(s=>s.settle.buildings||[])
 assert.equal(roads.length,458)
 assert.equal(buildings.length,499)
 assert.equal(buildings.filter(b=>buildingSpec(b).open).length,286)
 assert.equal(new Set(roads.map(s=>s.settle.race)).size,7)
 for(const s of roads){
  const p=s.settle
  assert.ok(!reserveAt(s.x,s.z),s.id)
  assert.ok(!dug.some(q=>Math.hypot(s.x-q.x,s.z-q.z)<q.r+p.r),s.id)
  assert.doesNotMatch(p.name,/\b(?:highway|hwy)\s*[0-9]+|mile[ -]zero/i)
  for(const b of p.buildings||[]){
   if(b.custom)assert.ok(customBuildings.has(b.custom),b.custom)
   if(b.type==='store'&&buildingSpec(b).open){
    assert.equal(s.solids.filter(o=>o._b===b&&o.lock===b.id).length,1,p.id+'.'+b.id)
   }
  }
  for(const b of p.props||[])if(b.custom)assert.ok(customProps.has(b.custom),b.custom)
  for(const o of folkOf(p)){
   const id=s.id+'.'+o.id
   assert.ok(casts.get(s.id)?.people.some(q=>q.person===o),id)
   assert.ok(o.day?.length,id)
   if(p.people?.includes(o)){
    const a=[o.lines.hello[0],passingLine(o),o.lines.again[0]]
    assert.ok(a.every(Boolean)&&new Set(a).size===3,id+' needs three distinct greetings')
   }
   assert.ok(buildTalk(p,o).nodes.first.line,id)
   if(p.people?.includes(o))assert.ok(o.lines?.hello?.length,id)
  }
 }
})

for(const n of [1,2])test('a pre-road lake keeps its people, belongings and discovery book for 1200 ticks, lake '+n,()=>{
 const old=new World()
 for(let i=0;i<n;i++){
  const p=old.add('keeper'+i,'Keeper '+i)
  p.keeps=['glass','pan']
  p.gold=311+i
  p.goods.wood=7+i
 }
 const saved=JSON.parse(JSON.stringify(old.save()))
 const v=saved.w.province
 v.sites={found:{'west-arm-ferry.fare':true},open:{}}
 if(n===2)v.sites.state={'casimir-saw-camp.saw':{c:.25}}
 const restored=new World(saved)
 for(let i=0;i<n;i++)restored.add('keeper'+i,'Keeper '+i)
 for(let i=0;i<1200;i++)restored.tick()
 const again=restored.save()
 for(let i=0;i<n;i++){
  const p=again.people['keeper'+i]
  assert.ok(p.ship)
  assert.deepEqual(p.keeps,['glass','pan'])
  assert.equal(p.gold,1000*(311+i),"the save counts copper")
  assert.equal(p.goods.wood,7+i)
 }
 assert.ok(again.w.province.sites.found['west-arm-ferry.fare'])
 if(n===2)assert.equal(again.w.province.sites.state['casimir-saw-camp.saw'].c,.25)
})

test('packet lanes and galley courses leave room for a hull beside every restored plot',async()=>{
 const {lanes}=await import('../shared/lanes.js')
 const {ways}=await import('../shared/galleyWays.js')
 // Packets use metres. Galleys store x, z and heading in decimetres and milliradians.
 const surveyed=roads.concat('nightglass mine brigade gullrock duchesnay wasi sisters lavase sturgeon gold fraser wisps grand voices crater lots'.split(' ').map(id=>siteById.get(id)))
 function check(name,path,stride,scale){
  for(let i=stride;i<path.length;i+=stride){
   const x=path[i-stride]/scale,z=path[i-stride+1]/scale
   const dx=path[i]/scale-x,dz=path[i+1]/scale-z
   for(const s of surveyed){
    const u=s.x-x,v=s.z-z,r=(s.settle?.r??s.r)+10
    if(Math.abs(u)>Math.abs(dx)+r||Math.abs(v)>Math.abs(dz)+r)continue
    const t=Math.max(0,Math.min(1,(u*dx+v*dz)/(dx*dx+dz*dz||1)))
    assert.ok(Math.hypot(u-t*dx,v-t*dz)>=r,name+' at '+s.id)
   }
  }
 }
 for(const [a,b,path] of lanes)check(a+' to '+b,path,2,1)
 for(const [route,legs] of Object.entries(ways))for(const [,path] of legs)check(route,path,3,10)
})

test('each occupied verge is set back from the survey and has another settlement in wagon reach',async()=>{
 const {nearestRoad}=await import('../shared/roadside.js')
 const {wagonDistance}=await import('../shared/roads.js')
 const plots=roads.map(s=>s.settle).filter(p=>p.on==='road'||p.on==='bush'&&!p.wild)
 assert.equal(plots.length,253)
 for(const p of plots){
  const q=nearestRoad(p.x,p.z)
  assert.ok(q,p.id)
  const gap=Math.hypot(p.x-q.x,p.z-q.z)-q.r-p.r
  assert.ok(gap>=2.5&&gap<=6.5,p.id+' setback '+gap)
  const near=settleSites.filter(s=>s.id!==p.id&&Math.hypot(s.x-p.x,s.z-p.z)<5000)
  assert.ok(near.some(s=>wagonDistance(p,s)<5000),p.id+' has no wagon neighbour within 5 km')
 }
})

test('the original residents, jobs, actions, loot and flags still resolve under their saved identifiers',async()=>{
 const {roadsideKeys}=await import('./roadsideKeys.js')
 const plans=new Map(roads.map(s=>[s.id,s.settle]))
 assert.equal(roadsideKeys.length,458)
 for(const [id,people,jobs,actions,finds,flags] of roadsideKeys){
  const p=plans.get(id)
  assert.ok(p,id)
  for(const [field,keys] of Object.entries({people,jobs,doings:actions,finds})){
   const present=new Set(p[field]?.map(q=>q.id))
   for(const key of keys)assert.ok(present.has(key),id+' '+field+' '+key)
  }
  const tokens=new Set(p.doings?.flatMap(o=>[o.flag,o.keep]))
  for(const key of flags)assert.ok(tokens.has(key),id+' '+key)
 }
})

test('dated memories and older undated visits share the landmarks page',async()=>{
 const {oddPage}=await import('../src/wonders/book.js')
 const {oddThings}=await import('../shared/wonders.js')
 const s=roads.find(q=>oddThings.has(q.id)&&!q.drift&&!q.gone)
 const p={sights:[s.id],ways:[s.id]},w={time:1200,yearStart:0}
 const earlier=oddPage(p,w)
 assert.ok(earlier.includes(oddThings.get(s.id).line))
 assert.ok(earlier.includes('Earlier'))
 const now=oddPage({...p,oddDays:[[s.id,600]]},w)
 assert.ok(now.includes('see/s.'+s.id))
 assert.ok(!now.includes('Earlier'))
})

test('all eight seasonal books open at the marks that own them',async t=>{
 const {openLedger}=await import('../src/wonders/ledger.js')
 const {SEASONAL_BOOKS}=await import('../shared/wonders.js')
 const before=globalThis.document
 t.after(()=>{if(before)globalThis.document=before;else delete globalThis.document})
 const panel={}
 globalThis.document={getElementById:()=>({querySelector:()=>panel})}
 const opened=[]
 for(const s of roads)for(const m of s.marks)if(m.doing?.do==='ledger'){
  const key=m.doing.book
  openLedger({p:{id:'reader'},w:{time:1200,yearStart:0}},s,m,{
   dialog:name=>assert.equal(name,'ledger'),
   modal:(title,html)=>{
    assert.equal(title,SEASONAL_BOOKS[key].title)
    assert.match(html,/class="replies"/)
    opened.push(key)
   }
  })
  assert.equal(typeof panel.onclick,'function')
 }
 assert.deepEqual(opened.sort(),Object.keys(SEASONAL_BOOKS).sort())
})

test('lunch belongs at a bench and the smith stands by the working face of the anvil',()=>{
 const dairy=siteById.get('verner-siding').settle
 assert.equal(dairy.props.find(q=>q.id==='vat-hall').type,'vats')
 for(const p of folkOf(dairy))for(const [,where] of p.day)assert.notEqual(where,'vat-hall',p.id)
 const smith=siteById.get('scollard-toll-smithy'),b=smith.settle.buildings.find(q=>q.id==='mail-smithy')
 assert.equal(Math.cos(b.a),-1)
 assert.equal(buildingSpec(b).door,5.6)
 const mill=siteById.get('wasi-shingle-mill').settle
 assert.ok(buildingSpec(mill.buildings.find(q=>q.id==='bunkhouse')).open)
})

test('the stone apron at Red Nail carries a walker all the way in without crossing a stook',()=>{
 const world=new World(),s=siteById.get('scollard-toll-smithy')
 const b=s.settle.buildings.find(q=>q.id==='mail-smithy')
 const y=s.y+(b._y||0)+.08
 for(const u of [-.3,0,.3])for(let v=5.1;v>=2.8;v-=.08){
  const {x,z}=toWorld(s,b.x+u,b.z-v)
  assert.ok(Math.abs(siteFloor(x,z,y)-y)<.03,'apron at '+v)
  assert.equal(farmBlocked(world.atlas.source||world.atlas,x,z,y,world.w.province),false,'bundle at '+v)
 }
})
