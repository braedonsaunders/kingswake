import {test} from 'node:test'
import assert from 'node:assert/strict'
import {buildStart,starts} from '../server/starts.js'
import {World} from '../server/world.js'
import {tickCompanions} from '../server/companions.js'
import {puppy,byFold,dogPlace,looseEarth} from '../shared/keptAnimals.js'
import {yearStartFor} from '../shared/season.js'
import {checkIce} from '../server/ice.js'
import {iceHeight} from '../shared/ice.js'
import {ANIMAL_KINDS} from '../shared/animals.js'

const people=[{key:'rowan',name:'Rowan'},{key:'iris',name:'Iris'}]
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
function family(month=7){
 const world=buildStart(starts.get('litter'),people),{w,atlas}=world,[p,r]=world.active.values()
 w.yearStart=yearStartFor(w.time,month,9);checkIce(world)
 const act=(op,coat,who=p)=>world.action(who,{type:'companion',op,coat})
 const tick=n=>{for(let i=0;i<n;i++){w.time+=.1;tickCompanions(world)}}
 return {world,w,v:w.province,atlas,p,r,act,tick}
}
test('one pup apiece, even on the same tick, with lasting coats and orders',()=>{
 const {world,atlas,p,r,act}=family()
 act('choose',-1);act('choose','0');act('choose',2)
 assert.ok(!p.companion)
 act('choose',0);act('choose',1)
 assert.equal(p.companion.coat,0)
 const start=r.travel
 r.travel={...p.travel};act('choose',0,r)
 assert.ok(!r.companion)
 r.travel=start;act('choose',2,r)
 assert.equal(r.companion.coat,2)
 assert.ok(distance(p.companion,puppy(atlas,0))<.01)
 assert.notEqual(p.companion.id,r.companion.id)
 act('whistle')
 const restored=new World(JSON.parse(JSON.stringify(world.save())))
 assert.deepEqual(restored.add('rowan','Rowan').companion,p.companion)
 assert.equal(restored.add('iris','Iris').companion.coat,2)
 assert.ok(restored.w.province.pups[2]>world.w.time)
})
for(const month of [1,7])test('at heel, on watch and back at heel in month '+month,()=>{
 const {atlas,p,act,tick}=family(month)
 act('choose',0);const d=p.companion
 for(let i=0;i<30;i++){
  Object.assign(p.travel,byFold(atlas,-1.25,9.34+i*.16));tick(1)
 }
 tick(24)
 assert.ok(distance(d,p.travel)<1.65,JSON.stringify(d))
 act('whistle')
 const left={...d}
 Object.assign(p.travel,byFold(atlas,-1.25,8));tick(30)
 assert.equal(distance(d,left),0)
 act('whistle');tick(42)
 assert.ok(distance(d,p.travel)<1.65)
})
test('digging takes time, respects claims and gives one find only',()=>{
 const {atlas,p,v,act,tick}=family()
 act('choose',0);act('whistle')
 const d=p.companion,was=p.gold
 v.holds=[{x:d.x,z:d.z}]
 assert.equal(looseEarth(atlas,v,d),false)
 act('dig');assert.ok(!d.dig);v.holds.pop()
 act('dig');assert.ok(d.dig);tick(12);act('dig');assert.equal(p.gold,was)
 tick(22);assert.equal(p.gold,was+1)
 act('dig');tick(38);assert.equal(p.gold,was+1)
})
test('points before contact, ignores friends, can be hurt and helped or left to recover',()=>{
 const {p,v,act,tick,w}=family()
 act('choose',0);const d=p.companion
 const e={x:d.x+20,y:d.y,z:d.z,hp:50,ally:true}
 v.enemies=[e];tick(1);assert.ok(!d.bark)
 delete e.ally;tick(1)
 assert.ok(d.alert>w.time);assert.equal(d.yaw,Math.PI/2)
 e.x=d.x+1;tick(1)
 assert.equal(d.hp,1);assert.ok(d.hurt>w.time)
 v.enemies=[];tick(35);act('pet');tick(22)
 assert.equal(d.hp,ANIMAL_KINDS.dog.hp)
 tick(360);v.enemies=[{...e,x:d.x,z:d.z}];tick(1)
 assert.equal(d.hp,1);v.enemies=[];tick(225)
 assert.equal(d.hp,ANIMAL_KINDS.dog.hp)
})
test('both paddlers and both runners have room for a dog, and a return to the ice',()=>{
 const {v,p,r,act,tick}=family(1)
 act('choose',0);act('choose',2,r)
 for(const [i,who] of [p,r].entries())Object.assign(who.travel,{row:'canoe',seat:i})
 tick(1)
 assert.notEqual(dogPlace(p,v).z,dogPlace(r,v).z)
 assert.ok(p.companion.riding&&r.companion.riding)
 v.vehicles={77:{id:77,kind:'runner'}}
 for(const [i,who] of [p,r].entries())who.travel={x:-21760,z:400,y:iceHeight,ride:77,passenger:i,yaw:0}
 tick(1)
 assert.equal(dogPlace(p,v).ride,77)
 assert.notEqual(dogPlace(p,v).x,dogPlace(r,v).x)
 delete p.travel.ride;p.travel.x+=2.2;tick(1)
 assert.ok(!p.companion.riding);assert.equal(p.companion.y,iceHeight)
 p.travel=null;p.ship.active=true;tick(1)
 assert.equal(dogPlace(p,v).ship,p.ship.id)
})
