import test from 'node:test'
import assert from 'node:assert/strict'
import {panels,wallMats,roofMats} from '../shared/joinery.js'
import {settled} from '../shared/peoples.js'
import {Kit} from '../src/panelKit.js'
import {sheets} from '../src/panelWork.js'

// On a common plane, project along the dominant normal. A separating edge
// of either triangle rules out overlap, including an ordinary shared seam.
function apart(a,b){
 return a.some(([x,y],i)=>{
  const [u,v]=a[(i+1)%3],side=([p,q])=>(u-x)*(q-y)-(v-y)*(p-x)
  const sign=Math.sign(side(a[(i+2)%3]))
  return b.every(p=>side(p)*sign<=1e-7*Math.hypot(u-x,v-y))
 })
}
function overlaps(kit){
 const planes=new Map(),bad=[]
 for(const [m,{p,n,i}] of Object.entries(kit.batches))for(let j=0;j<i.length;j+=3){
  const a=i[j]*3,N=n.slice(a,a+3),h=N.reduce((s,v,t)=>s+v*p[a+t],0)
  const key=[...N,h].map(v=>Math.round(v*1e6)).join()
  const axis=N.map(Math.abs).indexOf(Math.max(...N.map(Math.abs)))
  const t=i.slice(j,j+3).map(k=>[p[k*3+(axis+1)%3],p[k*3+(axis+2)%3]])
  if(!planes.has(key))planes.set(key,[])
  const list=planes.get(key)
  for(const [other,u] of list)if(!apart(t,u)&&!apart(u,t))bad.push([key,m,other,t,u])
  list.push([m,t])
 }
 return bad
}
for(const builders of settled)test(builders+' panel faces meet without overlapping on the same plane',()=>{
 const errors=[]
 for(const [kind,[,group]] of Object.entries(panels))for(const mat of group==='roof'?roofMats:group==='edge'?wallMats:['timber']){
  for(const cut of ['lights','window','bay','glazed'].includes(kind)?[-1,0,1]:[0]){
   const slot=group==='edge'?'e00':group,kit=new Kit()
   for(const s of sheets({builders,x:0,z:0,fit:{c:{e00:cut}},joinery:{[slot]:{kind,mat,n:4}}})){
    s.draw(kit)
    for(const leaf of s.leaves||[])leaf.draw(kit.at(leaf.side*.735,0,1.5))
   }
   const bad=overlaps(kit)
   if(bad.length)errors.push([kind,mat,cut,bad.length,bad[0]])
  }
 }
 assert.equal(errors.length,0,errors.map(e=>JSON.stringify(e)).join('\n'))
})

for(const builders of settled)test(builders+' walls meeting at a post have separate plates, casings and sills',()=>{
 for(const mat of [...wallMats,'jamb','post','shaft','porch']){
  const walls=['wall','door','arch','bay','lights','window','glazed']
  for(const kind of wallMats.includes(mat)?walls:['post']){
   const kit=new Kit(),fit={p:[[0,0,mat,1,1,1]]}
   const joinery=kind==='post'?{}:{e00:{kind,mat},e01:{kind,mat}}
   for(const s of sheets({builders,x:0,z:0,fit,joinery}))s.draw(kit.at(0,0,0,s.turn*Math.PI/2))
   assert.deepEqual(overlaps(kit),[],mat+' '+kind)
  }
 }
})
