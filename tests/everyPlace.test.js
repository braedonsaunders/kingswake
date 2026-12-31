// The census of every place on the lake. One row for each, out of the same
// registries the game reads, so a new place is counted without anybody doing
// anything. Each kind of fault is one test, and each has to end at none.
// To add a fault: write a test that walks `rows` and collects the bad ones.
// `known` is how many are still wrong. It only ever goes down.
import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../server/world.js'
import {peopleNear} from '../server/citizens.js'
import {castPeople} from '../shared/population.js'
import {sites,toWorld,siteDrawn,siteBlocked} from '../shared/sites.js'
import {walkable,nearbyGround} from '../shared/lakeside.js'
import {buildingSpec} from '../shared/settle/kit.js'
import {from} from '../shared/plan.js'
import {STEP,HEAD} from '../shared/solid.js'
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

// Solid things. Every thing placed in a village is drawn by itself, and a probe
// walked into it has to be stopped.
const {raise,sieve,floorsOf,drawers,still}=await import('../tools/solidBake.mjs'),{unturned}=await import('../shared/solid.js')
const chart=world.atlas,land=world.w.province
const villages=sites.filter(s=>s.settle&&still(s)&&!s.settle.floating)
const books=await drawers()
const body=(x,z,y)=>({x,z,y,yaw:0,swim:false,depth:0,posture:0})
// Walk straight at a point, in small steps, as feet do.
function reaches(x0,z0,x,z){
 const p=body(x0,z0,0);p.y=nearbyGround(chart,{...p,y:200},x0,z0,land)
 // Only somebody who stands in the open to begin with proves anything.
 if(siteDrawn(x0,p.y,z0)===1||siteBlocked(x0,p.y,z0))return false
 const n=Math.ceil(Math.hypot(x-x0,z-z0)/.12)
 for(let i=1;i<=n;i++)if(!walkable(chart,p,x0+(x-x0)*i/n,z0+(z-z0)*i/n,land))return false
 return true
}

test('every thing placed in every village stops a walker where it is drawn',()=>{
 const through=[],kinds={}
 let things=0
 for(const s of villages){
  raise(s,chart,books.get(s.build),(name,b,parts,ground)=>{
   const floor=floorsOf(s,ground),part=sieve(floor,ground)
   part.mason(b)
   for(const [m,o] of parts){o.updateMatrix();part.mason(m,o.matrix)}
   // The three biggest solid pieces that stand on open ground.
   const middle=r=>unturned((r[0]+r[2])/2,(r[1]+r[3])/2,r[7])
   const solid=part.rects().filter(r=>{const f=floor(...middle(r),r[5]-STEP);return !r[6]&&f+STEP<r[5]-.1&&r[4]<f+HEAD-.1})
    .sort((a,b)=>(b[2]-b[0])*(b[3]-b[1])-(a[2]-a[0])*(a[3]-a[1])).slice(0,3)
   if(!solid.length){kinds.none=(kinds.none||0)+1;return}
   things++
   for(const r of solid){
    const c=toWorld(s,...middle(r))
    for(const [dx,dz] of [[2.2,0],[-2.2,0],[0,2.2],[0,-2.2]])if(reaches(c.x+dx,c.z+dz,c.x,c.z)){through.push(s.id+' '+name+' at '+c.x.toFixed(1)+','+c.z.toFixed(1));return}
   }
  })
 }
 assert.ok(things>2500,'things walked into: '+things+' '+JSON.stringify(kinds))
 assert.equal(through.length,0,through.length+' of '+things+' things let a walker through: '+through.slice(0,25).join('; '))
})

// Out of every room that can be entered there is a way on foot to the open.
test('nobody can be shut in: out of every open house there is a way out',()=>{
 const shut=[]
 let rooms=0
 for(const s of villages)for(const b of s.settle.buildings||[]){
  const sp=buildingSpec(b)
  if(!sp.open||sp.tower||sp.shore)continue
  rooms++
  const o={x:b.x,z:b.z,a:b.a||0},far=Math.hypot(sp.w/2,sp.d/2+(sp.porch||0))+1.6,y=s.y+(b._y||0)+(sp.pavilion?.45:.08)
  const at=(u,v)=>{const l=from(o,u,v);return toWorld(s,l.x,l.z)}
  const STEPS=.22,key=(i,j)=>i+','+j,seen=new Set(),open=[]
  // Start from whatever floor of the room is free to stand on.
  for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++){
   const u=i*sp.w/8,v=j*sp.d/8,q=at(u,v),p=body(q.x,q.z,y),I=Math.round(u/STEPS),J=Math.round(v/STEPS)
   const n=at(I*STEPS,J*STEPS)
   if(!seen.has(key(I,J))&&walkable(chart,p,n.x,n.z,land)){seen.add(key(I,J));open.push([I,J,p])}
  }
  let out=false
  while(open.length&&!out){
   const [i,j,p]=open.pop()
   for(const [di,dj] of [[1,0],[-1,0],[0,1],[0,-1]]){
    const I=i+di,J=j+dj
    if(seen.has(key(I,J)))continue
    const q=at(I*STEPS,J*STEPS),next={...p}
    if(!walkable(chart,next,q.x,q.z,land))continue
    seen.add(key(I,J));open.push([I,J,next])
    if(Math.hypot(I*STEPS,J*STEPS)>far){out=true;break}
   }
  }
  if(!out)shut.push(s.id+'.'+b.id+' '+b.type+(seen.size?'':' (no floor free at all)'))
 }
 assert.ok(rooms>250,'rooms tried: '+rooms)
 assert.equal(shut.length,0,shut.length+' of '+rooms+' rooms with no way out: '+shut.slice(0,40).join('; '))
})
