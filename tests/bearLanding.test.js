import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {rooms,nearbyLodge} from '../shared/rooms.js'
import {landSites} from '../shared/landSites.js'
import {loadAtlas} from '../server/atlas.js'
import {realmLand} from '../shared/lakeside.js'

const bearpan=landSites.find(s=>s.id==='land.bearpan')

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

test('Della Pan directs visitors to a nearby player-built lodge in one line, and says nothing on a fresh save',()=>{
 assert.ok(bearpan,'land.bearpan exists')
 assert.equal(nearbyLodge([],bearpan),null)
 const big=makeBox(4,3,-19708,-762,[{kind:'pot'},{kind:'bed'},{kind:'bed'}])
 const dir=nearbyLodge(big,bearpan)
 assert.ok(dir&&dir.room.lodge)
 assert.match(dir.line,/south-southwest/i)
 assert.match(dir.line,/griddle/i)
})

test('Bear Landing panel lodge in the live save snapshot is recognized as Lodge with live direction from Bear Landing Griddle',t=>{
 if(!fs.existsSync('/tmp/ex/run/now.json'))return t.skip('no live save snapshot')
 const copy=JSON.parse(fs.readFileSync('/tmp/ex/run/now.json','utf8'))
 const chart=realmLand(loadAtlas())
 const opts={ground:(x,z)=>chart.height(x,z),wet:(x,z)=>chart.height(x,z)<-.45}
 const rs=rooms(copy.w.province.builds,opts)
 const lodge=rs.find(r=>r.bays.length>=40)
 assert.ok(lodge,'found Bear Landing 50-bay lodge')
 assert.equal(lodge.name,'Lodge')
 assert.equal(lodge.lodge,true)
 assert.equal(lodge.beds,12)
 const dir=nearbyLodge(copy.w.province.builds,bearpan,opts)
 assert.ok(dir&&dir.room.id===lodge.id)
 assert.equal(dir.dir,'south-southwest')
 assert.match(dir.line,/170 m south-southwest/)
})
