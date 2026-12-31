// Lays the brooks of land.bin on the laser ground. Their levels were read off
// the radar map, and on the surveyed ground many of them stood up like
// ditches on a bank. Only the levels change: lakes, ponds and rivers keep theirs.
// Usage: node tools/rebrook.mjs   (after the inland sheets are packed, and
// before tools/reheight.mjs, which keeps roads clear of the water.)
import {readFileSync,writeFileSync} from 'node:fs'
import {gunzipSync,gzipSync} from 'node:zlib'
import {loadAtlas} from '../server/atlas.js'
import {bridges} from '../shared/roads.js'

const {hypot,min,max,round}=Math
const file=new URL('../public/lake/land.bin',import.meta.url)
const data=Buffer.from(gunzipSync(readFileSync(file)))
const size=data.readUInt32LE(4),head=JSON.parse(data.subarray(8,8+size))
let at=8+size,levelsAt=0
for(const [k,n] of Object.entries(head.layout)){if(k==='streamLevels')levelsAt=at;at+=n}
const atlas=loadAtlas(),land=atlas.country
// The ground as it would lie if no brook had been cut into it.
land.coarse=true
const heads=new Map(),key=(x,z)=>round(x)+','+round(z)
let k=0,changed=0,count=0
// Stored from the top of the watershed down.
for(const s of land.streams){
 const p=s.points,n=p.length/2
 const ground=Array.from({length:n},(_,i)=>{
  const x=p[2*i],z=p[2*i+1],a=max(0,i-1),b=min(n-1,i+1),dx=p[2*b]-p[2*a],dz=p[2*b+1]-p[2*a+1],l=hypot(dx,dz)||1
  // The mapped line may run a few metres beside the channel.
  return min(...[-6,-3,0,3,6].map(o=>atlas.raw(x-dz/l*o,z+dx/l*o)))
 })
 // The nearest fall that never runs uphill. One pit does not drag down
 // everything below it, as a running minimum would.
 const runs=[]
 for(const g of ground){
  let sum=g,all=1
  while(runs.length&&runs.at(-1).sum/runs.at(-1).all<sum/all){const r=runs.pop();sum+=r.sum;all+=r.all}
  runs.push({sum,all})
 }
 const start=heads.get(key(p[0],p[1]))??Infinity
 // Out in the lake or a river a brook lies at that water's level.
 const levels=runs.flatMap(r=>Array(r.all).fill(max(-.15,min(start,r.sum/r.all)))).map((h,i)=>atlas.water(p[2*i],p[2*i+1])?-.15:h)
 const end=key(p[2*n-2],p[2*n-1])
 heads.set(end,min(heads.get(end)??Infinity,levels[n-1]))
 // A reach already down at the lake's level is a mouth of the lake, and stays.
 // Bridge decks are fixed, so the water under one never rises.
 let top=Infinity
 for(const [i,h] of levels.entries()){
  const where=levelsAt+2*k++,was=data.readInt16LE(where),under=bridges.some(b=>hypot(b.x-p[2*i],b.z-p[2*i+1])<b.long/2+45)
  const v=top=min(top,was<=1?was:under?min(was,round(h*20)):round(h*20))
  if(Math.abs(v-was)>1)changed++
  data.writeInt16LE(v,where);count++
 }
}
if(count*2!==head.layout.streamLevels&&count*2+2!==head.layout.streamLevels)throw Error('brook count does not match the land file: '+count)
writeFileSync(file,gzipSync(data,{level:9}))
console.log(land.streams.length,'brooks,',changed,'of',count,'levels moved')
