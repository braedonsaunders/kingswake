import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../server/world.js'
import {streetPeople} from '../server/citizens.js'
import {district} from '../shared/streets.js'

test('every harbour leaves room at the stalls, under cover and on the walk home',()=>{
 const {atlas,w}=new World(),near=[]
 let count=0
 for(const port of atlas.ports){
  const d=district(atlas,port)
  for(w.time=18000;w.time<27600;w.time+=30){
   const seen=streetPeople(d,w,[],true).sort((a,b)=>a.x-b.x)
   count+=seen.length
   for(let i=0;i<seen.length;i++){
    const a=seen[i]
    for(let j=i+1;j<seen.length&&seen[j].x-a.x<.6;j++){
     const b=seen[j]
     if(Math.abs(a.y-b.y)<1&&Math.hypot(a.x-b.x,a.z-b.z)<(a.key.startsWith('stocks.')||b.key.startsWith('stocks.')?.45:.6)&&near.length<12)near.push([a.key,b.key,w.time])
    }
   }
  }
 }
 assert.ok(count>100000)
 assert.deepEqual(near,[])
})
