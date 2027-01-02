import test from 'node:test'
import assert from 'node:assert/strict'
import {buildStart,starts} from '../server/starts.js'
import {World} from '../server/world.js'
import {collect,feed} from '../server/livestock.js'
import {gate} from '../shared/pens.js'
import {yearStartFor,frozenFields,frozenPeriods,lakeDay as day} from '../shared/season.js'
import {penMood,penYield} from '../shared/winterStock.js'
import {createYardHerd,stepYardHerd} from '../shared/yardHerd.js'
import {tidings} from '../shared/tidings.js'

const people=[{key:'rowan',name:'Rowan'},{key:'iris',name:'Iris'}]
function yard(kind='sheepfold',month=7){
 const world=buildStart(starts.get('flock'),people),{w}=world,[p,r]=world.active.values()
 const b=w.province.builds.find(o=>o.kind==='sheepfold'),h=w.province.holds[0]
 b.kind=kind
 for(const o of [p,r]){
  o.travel=gate(b);o.goods.wood=8;o.goods.grain=6;o.goods.food=6
 }
 w.yearStart=yearStartFor(w.time,month,8)
 const act=(op,o=p,stock=b.rack||0)=>world.action(o,{type:'livestock',op,id:b.id,stock})
 return {world,w,b,h,p,r,act}
}
test('the frozen harvest agrees with each half day through freeze, thaw and New Year',()=>{
 for(const month of [1,4,5,8,11,12]){
  const yearStart=yearStartFor(0,month,1)
  for(const at of [-12120,0,580,1780,2370]){
   let total=0
   for(let i=1;i<900;i++){
    if(frozenFields({yearStart,time:at+i*day/2}))total++
    assert.equal(frozenPeriods({yearStart},at,i),total)
   }
   assert.equal(frozenPeriods({yearStart},at,28800000),11800000)
  }
 }
})
test('two keepers share one cut a day, a wall and a measured rack, including before purchase',()=>{
 const {world,w,p,r,b,h,act}=yard(),wire=tidings()
 const here=p.travel
 p.travel={...here,x:here.x+10}
 act('cut');act('lee');assert.ok(!b.rack&&!b.lee)
 p.travel=here;h.with=[];r.kin=[]
 act('cut',r);act('lee',r);assert.ok(!b.rack&&!b.lee)
 h.with.push(r.name)
 wire.look(world.snap());const rev=wire.rev
 act('cut');act('cut',r);act('lee',r);act('lee')
 assert.equal(b.rack,40);assert.ok(b.lee)
 assert.equal(r.goods.wood,5);assert.equal(p.goods.wood,8)
 wire.look(world.snap())
 const remote=JSON.parse(wire.since(rev)).b[0].find(o=>o.id===b.id)
 assert.ok(remote.lee&&remote.rack===40)
 w.time+=day;act('cut',r);w.time+=day;act('cut')
 assert.equal(b.rack,120)
 act('rack');assert.equal(p.goods.grain,6)
 w.yearStart=yearStartFor(w.time,11,9)
 b.herd={n:6,fed:w.time,at:w.time,birth:w.time+day}
 w.time+=day*144
 collect(w,h,b);assert.equal(b.rack,2)
 act('rack');act('rack',r,2)
 assert.equal(b.rack,10);assert.equal(p.goods.grain,5);assert.equal(r.goods.grain,6)
})
test('frozen pasture cannot supply free food. Restock from the right pack, with no deaths or debt',()=>{
 for(const k of ['pigsty','henHouse','byre','sheepfold']){
  const {w,h,p,b,act}=yard(k,1)
  b.herd={n:2,at:w.time,birth:w.time+3*day,fed:w.time}
  act('cut');act('feed');feed(w,h,b)
  assert.equal(penMood(w,b),'Hungry')
  const lean=penYield(w,b,2)
  act('rack')
  assert.equal(p.goods.food,k==='pigsty'?5:6);assert.equal(p.goods.grain,k==='pigsty'?6:5)
  assert.equal(b.rack,8)
  if(k==='pigsty'||k==='sheepfold'){
   assert.equal(penMood(w,b),'Shivering')
   const partial=penYield(w,b,2)
   act('lee')
   if(k==='sheepfold')assert.ok(partial.cloth<penYield(w,b,2).cloth)
  }
  assert.equal(penMood(w,b),'Content')
  if(k!=='pigsty')assert.ok(penYield(w,b,2).food>lean.food)
  w.time+=day*4;collect(w,h,b)
  assert.equal(b.rack,0);assert.equal(penMood(w,b),'Hungry')
  w.time+=day*200000;collect(w,h,b);assert.ok(b.herd.n>=2&&b.rack===0)
 }
})
test('same winter births, rack and milk with half-day visits or one reload across the year',()=>{
 const {world,w,b,h,act}=yard('byre',12)
 b.herd={n:2,at:w.time,fed:w.time+day,birth:w.time+3*day}
 act('rack')
 const back=new World(JSON.parse(JSON.stringify(world.save()))).w
 const copy=back.province.builds.find(o=>o.id===b.id)
 for(let i=0;i<16;i++){w.time+=day/2;collect(w,h,b)}
 back.time=w.time;collect(back,back.province.holds[0],copy)
 assert.deepEqual(copy.herd,b.herd)
 assert.equal(copy.rack,b.rack)
 assert.equal(back.province.hearths[h.id].stock.food,w.province.hearths[h.id].stock.food)
})
test('winter draws the flock to the back of the pen and grain calls them out again',()=>{
 const herd=createYardHerd('sheepfold',6,42)
 function move(o){for(let i=0;i<460;i++)stepYardHerd(herd,.05,i*.05+600,o)}
 move({shelter:true,chilly:true})
 assert.ok(herd.animals.every(a=>a.z<0&&a.sit>.8&&a.sleep<.1))
 move({feeder:{x:0,z:6}})
 assert.ok(herd.animals.every(a=>a.z>1&&a.sit<.1))
})
