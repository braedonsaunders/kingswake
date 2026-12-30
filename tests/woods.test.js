import test from 'node:test'
import assert from 'node:assert/strict'
import {bulk,nearbyGrove,treeNames} from '../shared/grove.js'
import {stride} from '../shared/lakeside.js'
import {shape} from '../src/woodlandTrees.js'
import {World} from '../server/world.js'

const {atlas}=new World(),{hypot,max,min}=Math
test('nobody gets their face into the bark of any tree, and nobody is stopped by thin air',()=>{
 for(let form=0;form<16;form++){
  const [wood]=shape(form,2),p=wood.attributes.position
  // The bole itself comes first: thirteen rings of thirteen.
  for(const s of [.3,.6,1,1.5]){
   let out=0;for(let i=0;i<169;i++){const y=p.getY(i)*s;if(y>.9&&y<2.3)out=max(out,hypot(p.getX(i),p.getZ(i))*s)}
   if(!out)continue
   const stop=bulk({form,s,radius:0,type:'tree'})
   assert.ok(stop>=out+.17,treeNames[form]+' at '+s+': bark '+out.toFixed(2)+', stopped at '+stop.toFixed(2))
   // Past the bark there have to be boughs to be stopped by.
   const [,leaves]=shape(form,2),q=leaves.attributes.position;let boughs=0;for(let i=0;i<q.count;i++){const y=q.getY(i)*s;if(y>.5&&y<1.9)boughs=max(boughs,hypot(q.getX(i),q.getZ(i))*s)}
   assert.ok(stop<=max(out+.45,boughs*.75),treeNames[form]+' at '+s+': boughs '+boughs.toFixed(2)+', stopped at '+stop.toFixed(2))
  }
 }
})
test('a run through thick wood ends at the trees and goes round them',()=>{
 let far=0,runs=0
 for(const [x,z] of [[4080,-10752],[5160,-11304],[-28560,3264],[-480,912],[-18720,11568]])for(let k=0;k<4;k++){
  const w={builds:[],tracks:{},felled:{},sites:{}},a=k*Math.PI/2+.3,q={x,z,y:atlas.height(x,z),swim:false}
  for(let i=0;i<150;i++){stride(atlas,q,Math.sin(a)*8.1,-Math.cos(a)*8.1,.033,w)
   for(const n of nearbyGrove(atlas.source||atlas,q.x,q.z,3))if(n.type==='tree'&&i>20)assert.ok(hypot(n.x-q.x,n.z-q.z)>bulk(n)-.02||hypot(n.x-x,n.z-z)<bulk(n),'inside a tree')}
  runs++;far+=hypot(q.x-x,q.z-z)
 }
 // Forty metres in the open. A wood costs some of it.
 assert.ok(far/runs>24,'got '+(far/runs).toFixed(1)+' m on average')
})
function faces(g,folded,f){
 const p=g.attributes.position,t=folded&&g.attributes.tuck,ix=g.index.array,at=i=>[p.getX(i)+(t?t.getX(i):0),p.getY(i)+(t?t.getY(i):0),p.getZ(i)+(t?t.getZ(i):0)]
 for(let i=0;i<ix.length;i+=3){const [A,B,C]=[at(ix[i]),at(ix[i+1]),at(ix[i+2])],u=B.map((v,k)=>v-A[k]),w=C.map((v,k)=>v-A[k]);f(hypot(u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0])/2,A,B,C)}
}
test('each model of a tree folds exactly into the plainer one',()=>{
 for(let form=0;form<16;form++)for(const level of [2,1]){
  if(form===14&&level===1)continue
  const now=shape(form,level),next=shape(form,level-1)
  for(const part of [0,1]){
   // What has drawn in to a line is not there to be seen.
   const box=(g,folded)=>{const o=[1e9,-1e9,1e9,-1e9,1e9,-1e9];faces(g,folded,(a,...c)=>{if(a>1e-5)for(const q of c)for(let k=0;k<3;k++){o[k*2]=min(o[k*2],q[k]);o[k*2+1]=max(o[k*2+1],q[k])}});return o}
   const a=box(now[part],true),b=box(next[part],false)
   a.forEach((v,i)=>assert.ok(Math.abs(v-b[i])<.3,treeNames[form]+' level '+level+' part '+part+': '+a.map(v=>v.toFixed(2))+' against '+b.map(v=>v.toFixed(2))))
   // And as much of it: the leaves cover the same.
   const area=(g,folded)=>{let sum=0;faces(g,folded,a=>sum+=a);return sum}
   const f=area(now[part],true)/area(next[part],false);assert.ok(part?f>.98&&f<1.02:f>.8&&f<1.35,treeNames[form]+' level '+level+(part?' leaves ':' wood ')+f.toFixed(3))
  }
 }
})

test('the eye can part the twigs without losing the trunk, the stump or the roots',()=>{
 for(let form=0;form<18;form++){
  const [wood]=shape(form,2),{base,top}=wood.userData,mask=wood.attributes.bough
  assert.equal(mask.count,wood.attributes.position.count)
  const fades=i=>mask.getX(i)===1
  if(form>=16){assert.ok(wood.index.array.every(fades));continue}
  assert.ok(!base.index.array.some(fades))
  assert.ok(top.index.array.some(fades)&&!top.index.array.every(fades))
  // No triangle should pop in and out by halves.
  const a=wood.index.array
  for(let i=0;i<a.length;i+=3)assert.ok(fades(a[i])===fades(a[i+1])&&fades(a[i])===fades(a[i+2]))
 }
})

test('a measured pine fits its fifteen metre model up to the last needles',()=>{
 for(const form of [0,4,12]){
  const models=shape(form,2)
  for(const g of models)g.computeBoundingBox()
  const tip=max(...models.map(g=>g.boundingBox.max.y))
  assert.ok(Math.abs(tip-15)<.05,treeNames[form]+' reaches '+tip)
 }
})

test('a low spray has depth across its midrib and folds flat across the clearing',()=>{
 for(const form of [0,1,2,9]){
  const [,leaves]=shape(form,2),{position:p,tuck:t,uv}=leaves.attributes
  let ridges=0
  for(let i=1;i<p.count-1;i++){
   if(Math.abs(uv.getX(i)*4%1-.5)>.001||uv.getY(i-1)!==uv.getY(i+1))continue
   const depth=a=>a.getY(i)-(a.getY(i-1)+a.getY(i+1))*.5
   if(depth(p)<.025)continue
   // The pine changes vertical scale at the stump cut. A spray
   // crossing that cut can keep a small crease.
   assert.ok(Math.abs(depth(p)+depth(t))<.02,treeNames[form])
   ridges++
  }
  assert.ok(ridges>15,treeNames[form])
 }
})
