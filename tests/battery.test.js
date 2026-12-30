import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../server/world.js'
import {industryTown,run} from './industryTown.mjs'
import {vessel} from '../shared/navy.js'
import {outpostError} from '../shared/lakeside.js'
import {fireBattery} from '../server/shoreGun.js'
import {tickNavy} from '../server/navy.js'
test('a paid militia member walks to the gun, fires at an enemy and respects the reload',()=>{
 const world=new World(),p=world.add('militia','Hart'),{w,atlas}=world
 const {h,d,order}=industryTown(world,p),v=w.province
 // Keep the gun on the same bank as the crew.
 let gun
 for(let i=-70;i<=70;i+=4)for(let j=-70;j<=70;j+=4){
  const b={kind:'shoreGun',r:0,x:h.x+i,z:h.z+j}
  if(gun&&Math.hypot(i,j)>=Math.hypot(gun.x-h.x,gun.z-h.z))continue
  if(!outpostError(v,atlas,b)&&atlas.height(b.x,b.z)<2)gun=b
 }
 assert(gun);p.travel={x:gun.x+5,z:gun.z+6,y:atlas.height(gun.x+5,gun.z+6),yaw:0,steps:0}
 world.action(p,{type:'expedition',op:'plan',...gun})
 const b=v.builds.at(-1)
 assert.equal(b.kind,'shoreGun');b.done=true
 run(world,2);d.stock.gold=5
 order('staff',{to:b.id,n:1});assert(!d.folk.some(q=>q.j===b.id))
 d.stock.gold=8;order('staff',{to:b.id,n:1});assert.equal(d.stock.gold,2)
 const q=d.folk.find(q=>q.j===b.id)
 assert(q.militia)
 assert(run(world,150,()=>q.a==='gaze'&&Math.hypot(q.x-b.x,q.z-b.z)<2.9))
 const e=vessel(-91,b);e.x+=90
 w.fleet.enemies.push(e)
 const c={d,h,near:()=>[b]}
 fireBattery(world,c);fireBattery(world,c)
 assert.equal(w.fleet.shots.length,1)
 assert.equal(w.fleet.shots[0].battery,b.id)
 order('staff',{to:b.id,n:-1});w.time+=20
 fireBattery(world,c);assert.equal(w.fleet.shots.length,1)
 for(let i=0;i<12;i++)tickNavy(world)
 assert.equal(w.fleet.shots.length,0)
})

test('the town book gets both sides of a job change while the clock is paused',()=>{
 const world=new World(),p=world.add('book','Hart')
 const {h,d,order,yard}=industryTown(world,p),gun=yard('shoreGun')
 run(world,2)
 world.still.add(p.id)
 const jobs=new Map()
 world.emit=m=>{
  if(m.type==='hold'&&m.op==='folk'&&m.id===h.id)
   for(const q of m.list)jobs.set(q.id,q.j)
 }
 order('staff',{to:gun.id,n:1})
 const gunner=d.folk.find(q=>q.j===gun.id)
 assert.equal(jobs.get(gunner.id),gun.id)
 order('staff',{to:gun.id,n:-1})
 assert.equal(jobs.get(gunner.id),0)
 const shed=yard('smokeShed'),a=d.folk[0],b=d.folk[1]
 order('assign',{id:a.id,to:shed.id})
 assert.equal(jobs.get(a.id),shed.id)
 const prior=b.j
 jobs.clear()
 order('assign',{id:b.id,to:shed.id})
 assert.equal(jobs.get(b.id),shed.id)
 assert.equal(jobs.get(a.id),prior)
})
