// Run on disposable save copies. Never print names, player ids or locations.
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {World} from '../server/world.js'
import {loadAtlas} from '../server/atlas.js'
import {plans,size} from '../shared/rules.js'
import {track,roadLines,roadFloor} from '../shared/roads.js'

const atlas=loadAtlas()
let lake=0
for(const file of process.argv.slice(2)){
 const saved=JSON.parse(readFileSync(file)),old=saved.w.province
 const builds=old.builds.map(b=>[b.id,b.kind,b.x,b.z,b.y,b.hp]),felled=Object.keys(old.felled)
 const world=new World(saved),land=world.w.province
 const contacts=[]
 for(const [i,b] of land.builds.entries()){
  const [w,d]=plans[b.kind]?size(b):[2,2]
  if(track(b.x,b.z,Math.hypot(w,d)/2+4))contacts.push(i)
 }
 world.add('pilot','Pilot')
 const start=world.w.time,ms=[]
 for(let i=0;i<1200;i++){
  const t=performance.now()
  world.tick()
  ms.push(performance.now()-t)
 }
 assert.ok(world.w.time-start>119)
 const after=new Map(land.builds.map(b=>[b.id,b]))
 for(const [id,kind,x,z,y,hp] of builds){
  const b=after.get(id)
  assert.ok(b&&b.kind===kind&&b.x===x&&b.z===z&&b.y===y&&(hp==null||b.hp>=hp),'Building changed')
 }
 assert.ok(felled.every(k=>Object.hasOwn(land.felled,k)),'Felled tree restored')
 global.gc?.()
 ms.sort((a,b)=>a-b)
 const {heapUsed,rss}=process.memoryUsage()
 console.log({lake:++lake,builds:builds.length,contacts,felled:felled.length,median:ms[600],p95:ms[1140],
  mean:ms.reduce((a,b)=>a+b)/ms.length,heapMB:heapUsed/1e6,rssMB:rss/1e6})
}

// Rolling grade over a wagon and team. Include the approach to each
// abutment. The water below a deck is not its running surface.
if(!lake){
 const summary={}
 for(const r of roadLines)if(r[4]){
  const l=r[3],a=summary[r.class]??={samples:0,over:0,worst:0}
  let i=1,back=[]
  for(let d=0;d<=r.length_;d+=2){
   while(r.S[i]<d)i++
   const t=(d-r.S[i-1])/(r.S[i]-r.S[i-1])
   const x=l[i*2-2]*(1-t)+l[i*2]*t,z=l[i*2-1]*(1-t)+l[i*2+1]*t
   const h=Math.max(atlas.height(x,z),roadFloor(x,z,Infinity))
   if(back.length===5){
    const slope=Math.abs(h-back.shift())/10
    a.samples++
    a.worst=Math.max(a.worst,slope)
    if(slope>.2)a.over++
   }
   back.push(h)
  }
 }
 console.log(summary)
}
