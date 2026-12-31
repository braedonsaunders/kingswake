// The gift was laid out before the woods were surveyed.
import './bare.mjs'
import test from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync,writeFileSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {World} from '../server/world.js'
import {found} from '../server/holds.js'
import {readSave} from '../server/readSave.js'
import {feet} from '../shared/holds.js'
import {grading} from '../shared/foundation.js'
import {drawings,place} from '../lab/gifts/lodge.mjs'
import {furnishLodge,grounds,hall} from '../lab/gifts/grounds.mjs'
import {cottage} from '../lab/gifts/cottage.mjs'

function lake(){
 const world=new World(),p=world.add('a','Rowan'),w=world.w
 world.action(p,{type:'expedition',op:'land',port:'west'})
 const camp={kind:'camp',id:++w.serial,owner:p.id,x:-19638.5,z:-774.5,y:2,r:0,done:true,paid:{wood:2}}
 w.province.builds.push(camp)
 const h=found(world,p,camp)
 h.name='Bear Landing'
 h.grade=1
 world.remove(p)
 // The gift predates the survey. Use the retained ground of that lot.
 const saved=JSON.parse(JSON.stringify(world.save()))
 const a=place(-4,-4),b=place(16,19)
 saved.oldGround=[[a.x,a.z,b.x,b.z]]
 return saved
}

test('only the new work and its serial numbers leave the building copy',t=>{
 const saved=lake(),before=JSON.stringify(saved),out=cottage(saved),v=out.w.province,plan=drawings()
 assert.equal(JSON.stringify(saved),before)
 const dir=mkdtempSync(tmpdir()+'/gift-'),file=dir+'/lake.json'
 t.after(()=>rmSync(dir,{recursive:true,force:true}))
 writeFileSync(file,JSON.stringify(out))
 assert.equal(readSave(file).w.serial,out.w.serial)
 assert.throws(()=>cottage(out),/already there/)
 const added=v.builds.splice(saved.w.province.builds.length)
 assert.equal(added.length,plan.bays.length)
 assert.ok(added.every(b=>b.done&&b.owner===v.holds[0].owner&&b.id>saved.w.serial))
 const parts=added.flatMap(b=>Object.values(b.joinery))
 assert.equal(parts.length,plan.parts.length)
 assert.ok(parts.every(p=>p.owner===v.holds[0].owner))
 assert.equal(added.flatMap(b=>[...b.furniture||[],...Object.values(b.upper||{}).flat()]).length,plan.things.length)
 assert.ok(out.w.serial>saved.w.serial)
 out.w.serial=saved.w.serial
 assert.ok(out.earth.splice(saved.earth.length).every(e=>e.r<=2.16))
 for(const id in v.felled)if(!Object.hasOwn(saved.w.province.felled,id))delete v.felled[id]
 assert.equal(JSON.stringify(out),before)
})

test('a blueprint, vehicle, path or dig reserves the site',()=>{
 const s=lake(),v=s.w.province,h=v.holds[0],p=place(3,3)
 for(const list of [v.builds,v.vehicles,s.earth]){
  const at=list.length??1
  list[at]={...p,r:1}
  assert.throws(()=>cottage(s),/no longer free/)
  if(Array.isArray(list))list.pop()
  else delete list[at]
 }
 v.hearths[h.id].wear[(Math.round(p.z-h.z)+feet.R)*feet.W+Math.round(p.x-h.x)+feet.R]=2
 assert.throws(()=>cottage(s),/path/)
})

test('a foundation cuts four small beds within the server save limit',t=>{
 const dir=mkdtempSync(tmpdir()+'/lodge-'),file=dir+'/lake.json',s=lake()
 t.after(()=>rmSync(dir,{recursive:true,force:true}))
 s.earth=grading(place(0,0),{y:1},{height:()=>2})
 assert.equal(s.earth.length,4)
 assert.ok(s.earth.every(e=>e.box&&e.r<=2.16&&e.r>=e.box*Math.SQRT2))
 const read=r=>{
  s.earth[0].r=r
  writeFileSync(file,JSON.stringify(s))
  return readSave(file)
 }
 assert.ok(read(2.16))
 assert.throws(()=>read(2.16001),/could not load/)
})


test('the second gift only appends furniture and outdoor plans and stops at an edited site',()=>{
 const saved=JSON.parse(JSON.stringify(cottage(lake()))),before=JSON.stringify(saved)
 const out=furnishLodge(saved),v=out.w.province,old=saved.w.province.builds
 assert.equal(JSON.stringify(saved),before)
 assert.throws(()=>furnishLodge(out),/already laid out/)
 const plans=v.builds.splice(old.length)
 assert.equal(plans.length,grounds.length)
 assert.ok(plans.every(b=>b.done&&b.owner===v.holds[0].owner))
 assert.equal(out.w.serial,saved.w.serial+grounds.length+hall.length)
 const restored=v.builds.map((b,i)=>{
  if(b===old[i])return b
  const {furniture,...rest}=b
  assert.deepEqual(furniture.slice(0,old[i].furniture?.length||0),old[i].furniture||[])
  return old[i].furniture?{...rest,furniture:old[i].furniture}:rest
 })
 assert.deepEqual({...out,w:{...out.w,serial:saved.w.serial,province:{...v,builds:restored}}},saved)
 const changed=(mutate,error)=>{
  const s=structuredClone(saved)
  mutate(s,s.w.province)
  const prior=JSON.stringify(s)
  assert.throws(()=>furnishLodge(s),error)
  assert.equal(JSON.stringify(s),prior)
 }
 const at=(v,i,j)=>v.builds.find(b=>b.x===place(i,j).x&&b.z===place(i,j).z)
 changed((s,v)=>at(v,2,4).furniture[0].rev++,/changed/)
 changed((s,v)=>{const b=at(v,3,0);b.joinRev=1},/changed/)
 changed((s,v)=>{const b=at(v,3,2);delete b.joinery[Object.keys(b.joinery)[0]];b.joinRev++},/changed/)
 changed((s,v)=>v.builds.push({...grounds[5],kind:'deck'}),/no longer free/)
 changed((s,v)=>v.vehicles[55]={...grounds[2],kind:'buggy'},/no longer free/)
 changed(s=>s.earth.push({...grounds[0],y:1,r:1}),/no longer free/)
})
