import test from 'node:test'
import assert from 'node:assert/strict'
import library from '../src/library.js'
import {hulls,gunAt} from '../shared/navy.js'
import {form,hullPlan,wayOut,gunMount,shrouds} from '../shared/hullDeck.js'
import {cabinOf,paceCabin} from '../shared/cabins.js'

const {abs,min,max,hypot,round}=Math
// Sweep a person's shoulders through the model. Check the actual stocks,
// lashings and stays independently of the smaller radius used for steering.
function obstacles(hull){
 const h=hulls[hull],f=form(hull),list=[]
 const block=(name,x,z,w,d=w)=>list.push({name,x,z,w,d})
 const line=(name,a,b,r)=>{
  const n=Math.ceil(hypot(b[0]-a[0],b[2]-a[2])/.05)
  for(let i=0;i<=n;i++){
   const [x,y,z]=a.map((u,j)=>u+(b[j]-u)*i/n)
   if(y<f.sheer(z/f.half)+2.05+r)block(name,x,z,r+.025)
  }
 }
 for(const m of h.masts){
  const [,height]=m
  block('mast',0,m[0]*h.L,(.05+height*.0074)*(h.plant?1.21:2.5))
  for(const [a,b] of shrouds(hull,m))line('stay',a,b,.025)
 }
 for(const side of [-1,1])for(let i=0;i<h.guns;i++){
  const z=gunAt(h,i),{low,high}=library.props.navalgun
  for(const key of ['saker','basilisk','drake']){
   const {x,sx,sz,rope}=gunMount(hull,side,i,key)
   const inner=abs(x)-high[2]*sz,outer=abs(x)-low[2]*sz
   block(key,side*(inner+outer)/2,z,(outer-inner)/2,high[0]*sx)
   for(let j=1;j<rope.length;j++)line('breeching',rope[j-1],rope[j],.02)
  }
 }
 for(const s of f.stairs)block('stair',s.x,f.half*f.quarter-f.run*.5,s.w+.055,f.run*.5)
 return list
}
test('Every gangway leads to a clear flight and a full-height cabin door',()=>{
 const faults=[]
 for(const hull of Object.keys(hulls)){
  const c=cabinOf(hull),{f}=c,d=hullPlan(hull),z=wayOut(hull),gear=obstacles(hull)
  const hit=(x,z)=>gear.find(a=>hypot(max(0,abs(a.x-x)-a.w),max(0,abs(a.z-z)-a.d))<.45)
  // Include the coamings and the house as well as everything above.
  const free=(x,z)=>abs(x)<f.width(z/f.half)-.61&&z<c.z-.44&&z>-f.half*.8&&!hit(x,z)&&d.free(x,z,f.sheer(z/f.half)+.05)
  const destinations=[[c.x,c.z-.55,'door'],...f.stairs.map(s=>[s.x,c.z-f.run-.57,'stair'])]
  for(const side of [-1,1]){
   const start=side*(f.width(z/f.half)-.65),seen=new Set(),queue=[[start,z]]
   for(let i=0;i<queue.length;i++){
    const [x,v]=queue[i],key=round((x-start)*10)+','+round((v-z)*10)
    if(seen.has(key)||!free(x,v))continue
    seen.add(key)
    queue.push([x+.1,v],[x-.1,v],[x,v-.1],[x,v+.1])
   }
   for(const [x,v,name] of destinations)if(!queue.some(([u,w])=>hypot(u-x,w-v)<.12&&free(u,w)))faults.push([hull,side,name,hit(x,v)?.name,hit(start,z)?.name])
  }
  assert.ok(c.w*2>=1&&c.top-c.sill>=2,hull)
  const q={x:c.x,z:c.z-1.1,y:c.sill}
  paceCabin(hull,q,0,1.1+c.run+.02,true,{hull})
  assert.ok(abs(q.y-c.floor)<.02&&q.z>=c.z+c.run,hull+' cabin')
  for(const s of f.stairs){
   const q={x:s.x,z:c.z-f.run-.57,y:f.sheer((c.z-f.run-.57)/f.half)}
   d.pacing(q,0,f.run+.91)
   assert.ok(s.w>=.52&&abs(q.y-f.floorY)<.07,hull+' wheel')
  }
 }
 assert.deepEqual(faults,[])
})
