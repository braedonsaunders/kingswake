import test from 'node:test'
import assert from 'node:assert/strict'
import {rooms} from '../shared/rooms.js'

function makeBox(cols,rows,x0,z0,things=[]){
 const out=[]
 let id=1
 for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
  const joinery={roof:{kind:'roof'}}
  if(j===0)joinery.e02={kind:i===0?'door':'wall'}
  if(j===rows-1)joinery.e00={kind:'wall'}
  if(i===0)joinery.e03={kind:'wall'}
  if(i===cols-1)joinery.e01={kind:'wall'}
  const b={id:id++,kind:'deck',done:true,x:x0+i*3,z:z0+j*3,y:2,r:0,joinery,furniture:[]}
  out.push(b)
 }
 things.forEach((f,i)=>out[i%out.length].furniture.push({x:out[i%out.length].x,z:out[i%out.length].z,r:0,...f}))
 return out
}

test('a large multi-bay house with beds is recognized as a Lodge even with a range, while a small cookhouse stays Cookhouse',()=>{
 const big=makeBox(4,3,-19708,-762,[{kind:'pot'},{kind:'bed'},{kind:'bed'},{kind:'cot'}])
 const [lodge]=rooms(big)
 assert.equal(lodge.name,'Lodge')
 assert.equal(lodge.lodge,true)
 assert.equal(lodge.beds,5)
 assert.equal(lodge.role.job,'cook')

 const small=makeBox(2,1,-19708,-762,[{kind:'pot'},{kind:'cot'}])
 const [cookhouse]=rooms(small)
 assert.equal(cookhouse.name,'Cookhouse')
 assert.equal(cookhouse.lodge,false)
})
