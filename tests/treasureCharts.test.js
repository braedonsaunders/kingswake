import test from 'node:test'
import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
import {World} from './sailors.js'
import {townAt} from '../shared/lakeside.js'
import {quayGuard} from '../shared/citizens.js'
import {heirloom} from '../src/foundGear.js'
import {divideChest,digHoard,grantMap,pirateMap,tickDrift} from '../server/drift.js'
import {places} from '../shared/gazetteer.js'
import {markAt,siteById} from '../shared/sites.js'
import {charts,hoardIds,readable,reachChest,finds,slipsFound,guardTalk} from '../shared/treasure.js'

const first=['gullWake','rushes','redThwart','thimble','littleOak','table','gullWing','redWater','fiddle','plum']
const stand=(w,h,d=0)=>({x:h.x,z:h.z+d,y:w.atlas.height(h.x,h.z+d),yaw:0,pitch:-.72,steps:0})
function match(w,p,id){
 const h=charts[id],[site,mark]=h.half.split('.'),s=siteById.get(site),m=s.marks.find(m=>m.id===mark)
 const ask=()=>w.action(p,{type:'site',op:'match',site,mark})
 ask();assert.equal(readable(h,p,w.w),false)
 p.travel={...markAt(s,m,w.w.time,w.w),yaw:0,pitch:0,steps:0}
 ask();assert.ok(readable(h,p,w.w),id)
}
test('pirate charts and clan copies persist without giving away a finished hole',()=>{
 const w=new World(),p=w.add('a','Al'),q=w.add('b','Bea'),r=w.add('c','Cal')
 p.kin=[q.id];q.kin=[p.id]
 for(let i=0;i<=hoardIds.length;i++)pirateMap(w,p,1)
 assert.deepEqual(p.maps.slice().sort(),hoardIds.filter(k=>k!=='fare').sort())
 for(let i=0;i<2;i++)w.action(p,{type:'treasure',op:'unfold',id:'rushes'})
 assert.deepEqual(q.maps,['rushes']);assert.deepEqual(r.maps,[])
 const next=new World(JSON.parse(JSON.stringify(w.save())))
 assert.deepEqual(next.add('b','Bea').maps,['rushes'])
})
for(const id of first)test('follow the leaf to '+id+' and take it once',()=>{
 const events=[],w=new World(null,m=>events.push(m)),p=w.add('a','Ada'),h=charts[id],book=w.w.province.sites
 w.w.time=670
 assert.equal(grantMap(w,p,id),id)
 if(h.view)assert.ok(existsSync(new URL('../public/treasure/'+h.view+'.webp',import.meta.url)))
 for(const k of h.bearings||[])assert.ok(places.some(v=>v.name===k),k)
 if(h.half)match(w,p,id)
 if(h.night){assert.equal(readable(h,p,w.w),false);w.w.time=1700}
 assert.ok(readable(h,p,w.w))
 const open=()=>w.action(p,{type:'treasure',op:'open',id})
 const claim=()=>book.found['hoard.'+id]
 open();assert.ok(!claim())
 if(h.cache||h.bed!=null){
  p.travel=stand(w,h)
  if(h.bed!=null){
   p.travel.y=2;open();assert.ok(!claim())
   const depth=Math.max(0,-h.bed-1.4)
   Object.assign(p.travel,{y:-.59-depth,swim:true,depth})
  }
  assert.equal(reachChest(w.w,p,p.travel,w.atlas)?.id,id)
  open()
 }else{
  p.travel=stand(w,h,1.6)
  p.gear.shovel=true;p.tool='shovel'
  for(let i=0;i<6&&!claim();i++){
   w.action(p,{type:'expedition',op:'attack',tool:'shovel',stroke:0})
   for(let t=0;t<6;t++)w.tick()
  }
 }
 assert.equal(claim(),p.name)
 const gold=p.gold;open();assert.equal(p.gold,gold)
 assert.equal(events.filter(e=>e.type==='hoard').length,1)
 assert.ok(p.goods.captainPouch>0)
})
function dive(w,p,h){
 const depth=Math.max(0,-h.bed-1.4)
 p.travel={...stand(w,h),swim:true,y:-.59-depth,depth}
}
test('all sixty leaves, including four receipts, a thaw, three pins and the watch at High-Anchor',()=>{
 const w=new World(),p=w.add('a','Al'),v=w.w.province
 assert.equal(hoardIds.length,60)
 assert.equal(new Set(Object.values(charts).map(h=>h.find).filter(Boolean)).size,12)
 const open=id=>w.action(p,{type:'treasure',op:'open',id})
 const show=()=>w.action(p,{type:'treasure',op:'receipt',id:'fare'})
 const watch=townAt(w.atlas,charts.fare.x,charts.fare.z)
 w.w.time=580
 const quay={...watch.world(-2,29),y:1.29,steps:0,yaw:0,pitch:0}
 p.travel=quay;show();assert.ok(!p.maps.includes('fare'))
 for(const [id,h] of Object.entries(charts).sort(([,a],[,b])=>Number(!!a.pins)-Number(!!b.pins))){
  if(first.includes(id)||id==='fare')continue
  if(h.view)assert.ok(existsSync(new URL('../public/treasure/'+h.view+'.webp',import.meta.url)))
  w.w.time+=2400-(w.w.time%2400)+580
  if(!p.maps.includes(id))grantMap(w,p,id)
  if(h.half)match(w,p,id)
  if(h.night)w.w.time+=1120
  assert.ok(readable(h,p,w.w),id)
  for(const k of h.bearings||[])assert.ok(places.some(v=>v.name===k),k)
  if(h.bed!=null||h.cache){
   if(h.bed!=null)dive(w,p,h)
   else p.travel=stand(w,h)
   open(id)
   if(h.frost){
    assert.ok(p.tales.includes('frozen.'+id),id)
    p.travel=stand(w,charts.boots)
    open(id);assert.ok(!v.sites.found['hoard.'+id])
    v.builds.push({...p.travel,done:true,kind:'camp'})
    open(id);v.builds.pop()
   }
  }else{
   p.travel=stand(w,h)
   if(h.grave){
    assert.ok(!digHoard(w,p,h))
    w.action(p,{type:'treasure',op:id==='boots'?'leave':'dig',id})
   }
   if(id!=='boots')assert.ok(digHoard(w,p,h),id)
  }
  assert.equal(v.sites.found['hoard.'+id],p.name,id)
  if(h.find)assert.equal(p.gear[h.find],finds[h.find][1],id)
 }
 assert.deepEqual(slipsFound(w.w),[0,1,2,3])
 assert.equal(v.sites.state['rest.boots'],true)
 assert.ok(!digHoard(w,p,charts.boots))
 w.w.time=580;show();assert.ok(!readable(charts.fare,p,w.w))
 assert.ok(quayGuard(watch,w.w,quay))
 assert.equal(guardTalk(w.w,p).nodes.first.choices[0].to,'see')
 p.travel=quay;show()
 assert.ok(readable(charts.fare,p,w.w))
 open('fare');assert.ok(!v.sites.found['hoard.fare'])
 dive(w,p,charts.fare);open('fare')
 assert.equal(p.gear.longsword,11)
 const restored=new World(JSON.parse(JSON.stringify(w.save()))),sailor=restored.add('a','Al')
 assert.ok(sailor.tales.includes('relic.longsword'))
 assert.equal(restored.w.province.sites.found['hoard.fare'],p.name)
})
test('an unfinished voyage cannot skip the pins and the other crew keeps rowing after a save',()=>{
 const w=new World(),p=w.add('a','Al'),book=w.w.province.sites
 w.w.time=600
 grantMap(w,p,'bell');dive(w,p,charts.bell)
 w.action(p,{type:'treasure',op:'open',id:'bell'})
 assert.ok(!book.found['hoard.bell'])
 assert.ok(p.maps.includes('toll'))
 dive(w,p,charts.toll)
 tickDrift(w)
 assert.equal(book.state['race.toll'],642)
 const restored=new World(JSON.parse(JSON.stringify(w.save())))
 assert.equal(restored.w.province.sites.state['race.toll'],642)
})
test('whole bars in the big boxes only, a single purse divided between those present',()=>{
 for(const gold of [25,36,78,110,116,145])for(const n of [1,2,6]){
  const shares=divideChest(gold,n)
  assert.equal(shares.length,n)
  assert.ok(shares.every(q=>Object.keys(q).length&&Object.values(q).every(Number.isInteger)))
  assert.equal(shares.reduce((s,q)=>s+(q.goldBar||0),0),Number(gold>=100))
  assert.equal(shares.reduce((s,q)=>s+1000*(q.goldBar||0)+120*(q.captainPouch||0)+25*(q.pursePouch||0)+5*(q.coinPouch||0),0),gold*10)
 }
})
test('each find has its own casting on the hand model',()=>{
 const patterns=new Set()
 for(const k of Object.keys(finds)){
  const part=heirloom(k),g=part.geometry
  g.computeBoundingSphere()
  assert.ok(g.boundingSphere.radius>0&&g.boundingSphere.radius<1,k)
  assert.equal(g.attributes.color.count,g.attributes.position.count)
  assert.equal(heirloom(k).geometry,g)
  patterns.add(g)
 }
 assert.equal(patterns.size,12)
})
test('crew on the bank share the thaw, the diver at the old hole does not, and a finer pair of mitts survives',()=>{
 const w=new World(),p=w.add('one','Pine'),ally=w.add('two','Ash'),away=w.add('three','Oak')
 const id='twiceLeft',h=charts[id],open=()=>w.action(p,{type:'treasure',op:'open',id})
 w.w.time=1700
 grantMap(w,p,id)
 dive(w,p,h);dive(w,away,h)
 open()
 assert.ok(p.tales.includes('frozen.'+id))
 p.travel=stand(w,charts.boots);ally.travel=stand(w,charts.boots,6)
 ally.gear.furMitts=7
 w.w.province.builds.push({...p.travel,kind:'camp',done:true})
 open()
 assert.ok(!p.tales.includes('frozen.'+id))
 assert.equal(p.gear.furMitts,4)
 assert.equal(ally.gear.furMitts,7)
 assert.ok(ally.tales.includes('relic.furMitts'))
 assert.ok(!away.gear.furMitts)
 assert.equal(p.goods.captainPouch,1)
 assert.equal(ally.goods.captainPouch,1)
 assert.equal(away.goods.captainPouch,0)
 const take=JSON.stringify([ally.goods,p.goods,ally.gold,p.gold])
 open()
 assert.equal(JSON.stringify([ally.goods,p.goods,ally.gold,p.gold]),take)
})

test('the two whole-degree bearings meet at the submerged bell off Gull Island',()=>{
 const w=new World(),h=charts.gullWake
 for(const [i,name] of h.bearings.entries()){
  const at=places.find(p=>p.name===name),a=[44,345][i]*Math.PI/180
  const dx=h.x-at.x,dz=h.z-at.z
  assert.ok(Math.abs(dx*Math.cos(a)+dz*Math.sin(a))<.25)
  assert.ok(dx*Math.sin(a)-dz*Math.cos(a)>0)
 }
 assert.ok(w.atlas.water(h.x,h.z))
 assert.ok(Math.abs(w.atlas.height(h.x,h.z)-h.bed)<.05)
})
