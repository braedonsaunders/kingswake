// Moves the bed of every road and city street by as much as the ground under
// it moved in the inland laser survey. Lines, bridges, decks and each road's
// own cuts and fills stay as they were laid.
// Usage: git archive <before> package.json shared | tar -x -C old && node tools/reheight.mjs old
// Give it the tree from before the survey, or the change is counted twice.
import {readFileSync,writeFileSync} from 'node:fs'
import {resolve,join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {loadAtlas} from '../server/atlas.js'
import {from} from '../shared/plan.js'

const {hypot,abs,min,max,round,exp,ceil}=Math
const atlas=loadAtlas()
const file=new URL('../shared/roadLines.js',import.meta.url)
const before=resolve(process.argv[2])
const lines=readFileSync(join(before,'shared/roadLines.js'),'utf8').split('\n')
const city=await import(pathToFileURL(join(before,'shared/cities/forkRoads.js')))
const sums=(a,k,scale)=>{const out=[];const run=[0,0];for(let i=0;i<a.length;i++)out.push((run[i%k]+=a[i])/scale);return out}
const roads=[]
const first=lines.findIndex(l=>l.startsWith('export const rows='))
for(let n=first+1;!lines[n].startsWith(']');n++){
 const row=JSON.parse(lines[n].replace(/,$/,''))
 if(!row[4])continue
 const flat=sums(row[3],2,10),y=sums(row[4],1,100),p=y.map((_,i)=>[flat[2*i],flat[2*i+1]])
 const run=p.map((q,i)=>i?hypot(q[0]-p[i-1][0],q[1]-p[i-1][1]):0),S=[]
 run.reduce((s,d,i)=>S[i]=s+d,0)
 roads.push({n,row,p,y,run,S,width:row[2],bridges:row[5]||[]})
}
// City streets are written by hand, and follow the highways they meet.
for(const [k,r] of [...city.forkRoads,city.dockRoad].entries()){
 const [,,width,flat,y]=r,p=y.map((_,i)=>[flat[2*i],flat[2*i+1]])
 const run=p.map((q,i)=>i?hypot(q[0]-p[i-1][0],q[1]-p[i-1][1]):0),S=[]
 run.reduce((s,d,i)=>S[i]=s+d,0)
 roads.push({n:1e6+k,street:true,p,y:[...y],run,S,width,bridges:[]})
}
// Where the deck or the water decides the height, the bed does not move.
for(const r of roads){
 r.held=r.p.map(([x,z],i)=>{
  if(r.bridges.some(([s,e])=>i>=s-1&&i<=e+1))return true
  const s=atlas.still(x,z),h=atlas.raw(x,z)
  return h<.12||s!==null&&s>h+.03
 })
 const moved=r.p.map(([x,z],i)=>r.held[i]?0:atlas.raw(x,z)-atlas.rawBeforeLaser(x,z))
 // Smoothed over some twenty metres either way. A road does not follow
 // every ledge the laser found.
 // Where a brook runs under a stretch, both its ends stay above the water, or
 // as high as they were.
 r.floor=r.y.map(()=>-Infinity)
 for(let i=1;i<r.p.length;i++)for(let d=0;d<=r.run[i];d+=1){
  const t=d/(r.run[i]||1),s=atlas.still(r.p[i-1][0]+(r.p[i][0]-r.p[i-1][0])*t,r.p[i-1][1]+(r.p[i][1]-r.p[i-1][1])*t)
  if(s===null)continue
  for(const j of [i-1,i])r.floor[j]=max(r.floor[j],min(r.y[j],s+.6))
 }
 r.next=r.y.map((v,i)=>{
  let sum=0,all=0
  for(let j=i;j>=0&&r.S[i]-r.S[j]<=48;j--){const e=exp(-((r.S[i]-r.S[j])**2)/800);sum+=e*moved[j];all+=e}
  for(let j=i+1;j<r.y.length&&r.S[j]-r.S[i]<=48;j++){const e=exp(-((r.S[j]-r.S[i])**2)/800);sum+=e*moved[j];all+=e}
  return r.held[i]?v:max(min(v,.85),r.floor[i],v+sum/all)
 })
}
// The end of a road that runs into another keeps meeting it.
function onto(x,z,skip,reach){
 let best=null
 for(const r of roads){
  if(r===skip)continue
  for(let i=1;i<r.p.length;i++){
   const [u,v]=r.p[i-1],dx=r.p[i][0]-u,dz=r.p[i][1]-v,t=max(0,min(1,((x-u)*dx+(z-v)*dz)/(dx*dx+dz*dz||1))),d=hypot(u+t*dx-x,v+t*dz-z)
   if(d<reach){reach=d;best={r,i,t}}
  }
 }
 return best
}
const joins=[]
// An end meets whatever it runs into. Where two roads cross or run together,
// the later one keeps to the earlier.
for(const r of roads)for(let i=0;i<r.y.length;i++){
 const end=i===0||i===r.y.length-1,q=onto(...r.p[i],r,end?3:r.width/2+1)
 if(q&&!r.held[i]&&(end||q.r.n<r.n)){
  const old=q.r.y[q.i-1]+(q.r.y[q.i]-q.r.y[q.i-1])*q.t
  if(abs(old-r.y[i])<.6)joins.push({r,i,q,off:r.y[i]-old})
 }
}
// No steeper than the road was allowed to be, or already was.
function level(r){
 // A shade under the steepest the roads are tested for, for the rounding.
 const limit=r.width>3||r.n-first-1>=52?.095:.13,{next:y,y:old,run,held}=r
 const most=y.map((_,i)=>i?max(limit*run[i],abs(old[i]-old[i-1])):0)
 for(let pass=0;pass<4000;pass++){
  let bad=0
  for(let i=0;i<y.length;i++)if(y[i]<r.floor[i]-1e-4){y[i]=r.floor[i];bad++}
  for(let i=1;i<y.length;i++){
   const d=y[i]-y[i-1]
   if(abs(d)<=most[i]+1e-4)continue
   const a=r.pins.has(i-1)||held[i-1],b=r.pins.has(i)||held[i]
   if(a&&b)continue
   const m=(abs(d)-most[i])*(d>0?1:-1)/(a||b?1:2)
   if(!a)y[i-1]+=m
   if(!b)y[i]-=m
   bad++
  }
  if(!bad)return
 }
}
for(let round_=0;round_<4;round_++){
 for(const r of roads)r.pins=new Set()
 for(const {r,i,q,off} of joins){
  r.next[i]=q.r.next[q.i-1]+(q.r.next[q.i]-q.r.next[q.i-1])*q.t+off
  r.pins.add(i)
 }
 for(const r of roads)level(r)
}
let changed=0,worst=0,sum=0,count=0
for(const r of roads){
 let was=0
 const next=r.next.map(v=>{const c=round(v*100),d=c-was;was=c;return d})
 r.next.forEach((v,i)=>{const d=abs(v-r.y[i]);if(d>.05)changed++;worst=max(worst,d);sum+=d;count++})
 if(r.street)continue
 r.row[4]=next
 lines[r.n]=JSON.stringify(r.row)+(lines[r.n].endsWith(',')?',':'')
}
writeFileSync(file,lines.join('\n'))
const streets=new URL('../shared/cities/forkRoads.js',import.meta.url),origin=city.forkOrigin
const points=roads.filter(r=>r.street).flatMap(r=>r.p.map((q,i)=>[...q,r.next[i]]))
writeFileSync(streets,readFileSync(streets,'utf8').replace(/\[(-?[\d.]+),(-?[\d.]+),(-?[\d.]+)\]/g,(all,u,v,h)=>{
 const near=q=>points.find(p=>hypot(p[0]-q.x,p[1]-q.z)<.01),p=near({x:+u,z:+v})||near(from(origin,+u,+v))
 return p?`[${u},${v},${round(p[2]*100)/100}]`:all
}))
console.log(roads.length,'roads,',joins.length,'joins,',changed,'of',count,'points moved, mean',(sum/count).toFixed(2),'m, most',worst.toFixed(2),'m')
