// The census of every place on the lake. One row for each, out of the same
// registries the game reads, so a new place is counted without anybody doing
// anything. Each kind of fault is one test, and each has to end at none.
// To add a fault: write a test that walks `rows` and collects the bad ones.
// `known` is how many are still wrong. It only ever goes down.
import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../server/world.js'
import {peopleNear,frighten} from '../server/citizens.js'
import {reactionAt} from '../shared/citizens.js'
import {lawAt} from '../shared/lawPlaces.js'
import {castPeople} from '../shared/population.js'
import {sites} from '../shared/sites.js'
import {sitePeople} from '../shared/sitePeople.js'
import {ports} from '../shared/harbors.js'
import {camps} from '../shared/marches.js'
import {placeSize,sizes} from '../shared/residents.js'
import {weatherAt} from '../shared/skies.js'

export const world=new World(undefined,()=>{})
// id, the kind of size it is, where its middle is and how far its ground goes.
export const rows=[
 ...sites.map(s=>({id:s.id,size:placeSize(s),x:s.x,z:s.z,r:s.r+12,site:s})),
 ...ports.map(p=>({id:p.id,size:'town',x:p.x,z:p.z,r:220,port:p})),
 ...camps.map(c=>({id:c.id,size:'gang',x:c.x,z:c.z,r:60,camp:c}))
]
// Puts the lake's clock at an hour of a dry day at this place.
export function at(row,hour){
 let day=1
 while(day<20&&weatherAt(hour*100-620+2400*day,row.x,row.z).rain>.3)day++
 world.w.time=hour*100-620+2400*day
}
// Those of this place who can be met now.
export function about(row){
 if(row.port)return peopleNear(world,row,row.r).filter(t=>!t.boat&&!t.ship)
 return castPeople(world,row,row.r).filter(t=>t.key.startsWith(row.id+'.'))
}
function ends(faults,known,what){
 assert.ok(faults.length<=known,what+': '+faults.length+' places\n '+faults.slice(0,30).join('\n '))
 assert.ok(faults.length>=known,what+': only '+faults.length+' left, lower known to match')
}
const lived=rows.filter(r=>sizes[r.size][0])
// Everybody the place has, asleep or not, is somebody seen at some hour.
const roster=new Map(lived.map(row=>[row,new Set()]))
const seen=new Map(lived.map(row=>[row,new Map()]))
for(const hour of [9,13,18,22,3])for(const row of lived){
 at(row,hour)
 const list=about(row)
 seen.get(row).set(hour,list.length)
 for(const t of list)roster.get(row).add(t.key)
}
const line=row=>row.id+' ('+row.size+') '+[...seen.get(row)].map(([h,n])=>h+'h:'+n).join(' ')

test('every place has the people its size asks for',()=>{
 ends(lived.filter(r=>roster.get(r).size<sizes[r.size][0]).map(r=>line(r)+' roster '+roster.get(r).size),243,'too few people')
})
test('people are about by day',()=>{
 ends(lived.filter(r=>[9,13,18].some(h=>seen.get(r).get(h)<Math.ceil(sizes[r.size][0]*.6))).map(line),177,'empty by day')
})
test('somebody is up at night where many live',()=>{
 ends(lived.filter(r=>sizes[r.size][0]>=5&&(seen.get(r).get(22)<2||seen.get(r).get(3)<1)).map(line),135,'nobody up')
})
test('everybody who lives somewhere comes from the one population',()=>{
 const own=[]
 for(const row of rows){
  if(!row.site||row.site.settle)continue
  const n=sitePeople(row.id,()=>0,{time:world.w.time}).filter(t=>!t.ghost).length
  if(n)own.push(row.id+' draws '+n+' of its own')
 }
 ends(own,89,'outside shared/population.js')
})

// The law, everywhere.
const governed=rows.filter(r=>(r.size==='village'||r.size==='city'||r.size==='town')&&!r.site?.crawler&&!r.site?.drift&&!r.site?.settle?.floating)
const ground=r=>lawAt(world.atlas,r.port?.landX??r.x,r.port?.landZ??r.z,40)
test('every village, city and town has a watch',()=>{
 ends(governed.filter(r=>!ground(r)).map(r=>r.id),0,'no watch')
})
test('every watch has ground to stand on and boards to sit in',()=>{
 ends(governed.filter(r=>{
  const d=ground(r)
  if(!d?.precinct)return false
  const beats=d.beats()
  return beats.length<2||!d.boards||beats.some(([[u,v]])=>d.blocked(d.port.x+u,d.port.z+v))
 }).map(r=>r.id),0,'no posts or boards')
})
test('a shot beside anybody anywhere sends them for cover',()=>{
 const faults=[]
 for(const row of lived){
  at(row,13)
  const list=about(row).filter(t=>t.key)
  for(const t of list){
   frighten(world,{x:t.x+4,y:t.y,z:t.z,yaw:0},[t],null,null,true)
   if(!reactionAt(world.w,t.key)){faults.push(row.id+' '+t.key);break}
  }
  world.w.province.casualties={}
 }
 ends(faults,0,'carried on as before')
})
