// A fold in the reconstructed head can leave an eye on a separate piece of
// skin. Test the mesh that actually ships, including seams split by the UVs.
import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {inflateRawSync} from 'node:zlib'
import cast from '../src/cast.js'
import faces from '../src/faces.js'

for(const name of 'merchant deckhand captain clerk maid rover goodwife crone cook docker'.split(' ')){
 test(name+' has a closed face with eyes and lips on the skin',()=>{
  const {low,high,lods}=cast[name],{mouth,chin,eyes}=faces[name]
  const raw=readFileSync(new URL('../public/people/'+name+'.bin',import.meta.url))
  const [start,count,first,n]=lods[0],base=8+raw.readUInt32LE(0)*24
  const cuts=inflateRawSync(readFileSync(new URL('../public/people/'+name+'.m',import.meta.url)))
  // Sample both cheeks and the chin. K-means can swap two colour groups
  // on a new bake, putting the colour of a collar across somebody's face.
  const cheeks=eyes.flatMap(({at:[x,y]})=>[1,1.4].flatMap(w=>
   [.25,.5,.75].map(t=>[mouth[0]+(x-mouth[0])*w,mouth[1]+(y-mouth[1])*t])))
  const features=[mouth,...eyes.map(e=>e.at),...cheeks,[mouth[0],mouth[1]-.025]]
  const points=[],weld=new Map(),edges=new Map(),front=features.map(()=>Infinity),dyes=[]
  for(let i=first;i<first+n;i++){
   const at=8+i*24,key=raw.readUIntLE(at,6)
   if(!weld.has(key))weld.set(key,i)
   const [x,y,z]=low.map((v,k)=>v+(high[k]-v)*(raw.readInt16LE(at+2*k)+32768)/65535)
   const face=Math.abs(x-mouth[0])<.07&&y>chin[1]&&y<eyes[0].at[1]+.025&&z<mouth[2]+.07
   points[i]={x,y,z,face,id:weld.get(key),u:raw.readUInt16LE(at+12)/65535,v:raw.readUInt16LE(at+14)/65535}
  }
  const point=i=>points[raw.readUInt32LE(base+4*i)]
  function edge(a,b){
   if(a.id===b.id||!(a.face&&b.face))return
   const id=Math.min(a.id,b.id)*points.length+Math.max(a.id,b.id)
   edges.set(id,(edges.get(id)||0)+(a.id<b.id?1:-1))
  }
  for(let i=start;i<start+count;i+=3){
   const a=point(i),b=point(i+1),c=point(i+2)
   if(!a.face&&!b.face&&!c.face)continue
   edge(a,b);edge(b,c);edge(c,a)
   const u=b.x-a.x,v=b.y-a.y,s=c.x-a.x,t=c.y-a.y,det=u*t-v*s
   if(!det)continue
   for(const [j,[x,y]] of features.entries()){
    const m=((x-a.x)*t-(y-a.y)*s)/det,l=((y-a.y)*u-(x-a.x)*v)/det
    if(m<0||l<0||m+l>1)continue
    const sample=k=>a[k]+m*(b[k]-a[k])+l*(c[k]-a[k])
    const z=sample('z')
    if(z>=front[j])continue
    front[j]=z
    dyes[j]=cuts[Math.floor(sample('v')*640)*512+Math.floor(sample('u')*512)]
   }
  }
  assert.ok(edges.size>0)
  assert.equal([...edges.values()].filter(Boolean).length,0,'open edges in the face')
  for(const [i,at] of features.entries()){
   if(at.length===3)assert.ok(Math.abs(front[i]-at[2])<.002,(i?'eye':'mouth')+' off the surface')
   else assert.ok(dyes[i]===5||dyes[i]===0,'garment dye '+dyes[i]+' on face at '+at)
  }
 })
}
