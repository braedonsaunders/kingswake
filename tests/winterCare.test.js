import test from 'node:test'
import assert from 'node:assert/strict'
import {buildStart,starts} from '../server/starts.js'
import {World} from '../server/world.js'
import {dogMood,keptAnimal} from '../shared/keptAnimals.js'
import {tickCompanions} from '../server/companions.js'
import {yearStartFor,lakeDay as day} from '../shared/season.js'
import {bond,horsePace,horseMood} from '../shared/saddle.js'
import {gate} from '../shared/pens.js'
import {vehicle} from '../shared/transport.js'
import {driveStep,park} from '../shared/driving.js'
import {checkIce} from '../server/ice.js'

const two=[{key:'rowan',name:'Rowan'},{key:'iris',name:'Iris'}]
function yard(){
 const world=buildStart(starts.get('flock'),two),{w}=world,[p,r]=world.active.values()
 const fold=w.province.builds.find(b=>b.kind==='sheepfold')
 const h=vehicle(++w.serial,'horse',p.id,{...gate(fold,7.8),yaw:0})
 w.province.vehicles[h.id]=h
 p.travel=gate(fold,6.2)
 const act=(op,o={},who=p)=>world.action(who,{type:'transport',op,id:h.id,...o})
 act('nameHorse',{name:'Thistle'})
 return {world,w,p,r,h,fold,act}
}
test('only the owner can draw a horse ration from a sheltered rack within reach',()=>{
 const {w,p,r,h,fold,act}=yard()
 const rack=fold.id,grain=p.goods.grain
 assert.equal(horseMood(w,h),'Hungry')
 assert.ok(Math.abs(horsePace(w,h)-.82)<1e-9)
 fold.rack=8
 act('feedHorse',{rack})
 assert.equal(fold.rack,8)
 fold.lee=true;r.travel={...p.travel}
 act('feedHorse',{rack},r);act('feedHorse',{rack:rack+1})
 assert.equal(fold.rack,8)
 act('feedHorse',{rack});act('feedHorse',{rack})
 assert.equal(fold.rack,6);assert.equal(p.goods.grain,grain)
 assert.equal(horseMood(w,h),'Content');assert.equal(horsePace(w,h),1)
 const trust=bond(h)
 w.time+=day+1
 assert.equal(horseMood(w,h),'Hungry');assert.equal(bond(h),trust)
 h.x+=24;p.travel.x+=24
 act('feedHorse',{rack})
 assert.equal(fold.rack,6)
 act('feedHorse')
 assert.equal(p.goods.grain,grain-1);assert.equal(horseMood(w,h),'Cold')
 assert.ok(horsePace(w,h)>.82&&horsePace(w,h)<1)
 w.yearStart=yearStartFor(w.time,7)
 assert.equal(horsePace(w,h),1)
})
test('a cold horse still rides and walks. Feed and shelter restore the full gallop',()=>{
 const {w,h}=yard()
 const land={vehicles:{[h.id]:h}},road={land,sky:{},road:()=>true,near:()=>[],free:()=>true,iced:()=>false,height:()=>2}
 const run=(slow=false)=>{
  const s=park(road,{...h,x:0,y:2,z:0})
  s.pace=horsePace(w,h)
  for(let i=0;i<80;i++)driveStep(road,s,{go:1,fast:true,slow},.1)
  return s.u
 }
 const tired=run(),walk=run(true)
 h.meal=h.warm=w.time+day
 assert.ok(tired>10&&tired<run());assert.equal(walk,run(true))
})
test('one meal, one dog. Waiting near a lit stove, a fire or inside a fishing hut brings warmth',()=>{
 const {world,w,p,r}=yard(),v=w.province,d=p.companion,b=v.builds.find(b=>b.kind==='camp')
 p.goods.food=3
 const op=(op,who=p)=>world.action(who,{type:'companion',op})
 const tick=()=>{w.time+=3;tickCompanions(world)}
 op('supper');assert.equal(p.goods.food,3)
 Object.assign(d,{x:b.x+3,z:b.z,y:b.y,wait:true})
 p.travel={...d,x:d.x+1}
 op('supper',r);op('supper');op('supper')
 assert.equal(p.goods.food,2);assert.equal(dogMood(w,d),'Cold paws')
 b.doused=w.time+100;tick();assert.ok(!d.byFire)
 delete b.doused;tick();assert.ok(d.byFire);assert.equal(dogMood(w,d),'Content')
 b.kind='kitchen';tick();assert.ok(d.byFire)
 b.kind='room';tick();assert.ok(!d.byFire)
 v.vehicles[123]={kind:'sled',hut:{x:d.x,z:d.z,y:d.y,bolted:true}}
 tick();assert.ok(d.byFire)
 op('whistle');tick();assert.ok(!d.byFire)
 const saved=new World(JSON.parse(JSON.stringify(world.save())))
 const dog=saved.add('rowan','Rowan').companion
 assert.equal(dog.warm,d.warm);assert.equal(dog.supper,d.supper)
})
for(const key of ['bridle','flock'])test('1200 winter ticks after loading an old '+key+' household, then another reload',()=>{
 const start=buildStart(starts.get(key),two),{w}=start,[p]=start.active.values()
 w.yearStart=yearStartFor(w.time,1,9);checkIce(start)
 if(key==='bridle'){
  const h=Object.values(w.province.vehicles).find(v=>v.owner===p.id)
  start.action(p,{type:'transport',id:h.id,op:'nameHorse',name:'Sorrel'})
  p.companion={...keptAnimal(++w.serial,p,'dog',0,p.travel),wait:true}
 }else{
  const b=w.province.builds.find(o=>o.kind==='sheepfold')
  b.herd={n:2,at:w.time-1220,fed:w.time-3000,birth:w.time+day}
 }
 const reload=o=>new World(JSON.parse(JSON.stringify(o.save())))
 const world=reload(start),owner=world.add('rowan','Rowan')
 for(let i=0;i<1200;i++)world.tick()
 const back=reload(world),o=back.add('rowan','Rowan')
 assert.equal(o.companion.id,p.companion.id);assert.ok(o.companion.hp>0)
 if(key==='bridle'){
  assert.ok(o.mount&&owner.mount===o.mount)
  assert.equal(back.w.province.vehicles[o.mount].name,'Sorrel')
 }else{
  assert.deepEqual(o.flock.heads.map(e=>e.id),p.flock.heads.map(e=>e.id))
  assert.equal(back.w.province.builds.find(b=>b.kind==='sheepfold').herd.n,2)
 }
})
