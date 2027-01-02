import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from './sailors.js'
import {herdById,activeHerd,roam,creatures} from '../shared/wildlife.js'
import {yearStartFor} from '../shared/season.js'
import {makeBeast} from '../src/beasts.js'
import {flush,flight} from '../shared/flush.js'

test('the two trumpeters run on water then stretch the whole neck into flight',()=>{
 const a=new World().atlas,h=herdById(a,'-64.9.swan')
 assert.equal(h.n,2)
 for(let k=0;k<h.n;k++){
  const q=roam(a,h,k,530),f=flush(a,{...q,kind:h.kind},h,530,.24)
  assert.equal(f.dive,false);assert.ok(f.wet)
  const air=flight(a,f,547,{...q,y:0})
  assert.equal(air.phase,'fly');assert.ok(air.y>8)
  const s=makeBeast('swan',{index:k})
  s.update(1,.1,1,{},3)
  const y=s.bones.head.position.y
  s.update(1.5,.1,11,{beat:air.beat,air:true},34)
  assert.ok(s.bones.head.position.y<y-.2)
  const pos=s.mesh.geometry.morphAttributes.position[0]
  assert.ok(pos.array.every(Number.isFinite)&&pos.count===s.mesh.geometry.attributes.position.count)
  s.dispose()
 }
})
test('a painted turtle keeps its field book entry. Both reptiles miss the winter',()=>{
 assert.equal(creatures.turtle.name,'Painted turtle')
 for(const kind of ['turtle','rattlesnake']){
  assert.ok(activeHerd({kind},{time:620,yearStart:yearStartFor(620,7)}))
  assert.ok(!activeHerd({kind},{time:620,yearStart:yearStartFor(620,1)}))
 }
 const s=makeBeast('rattlesnake')
 s.update(0,.1,0,{alert:1},2)
 assert.ok(s.bones.head.position.y>.1)
 const z=s.bones.head.position.z
 s.update(.05,.05,0,{swing:1},2)
 assert.ok(s.bones.head.position.z<z-.3)
 assert.ok(s.mesh.geometry.attributes.position.array.every(Number.isFinite))
 s.dispose()
})
for(const retreat of [true,false])test('the massasauga gives warning. '+(retreat?'Stepping away is enough':'Crowding it risks venom'),()=>{
 const world=new World(),p=world.add('ranger','Ranger'),w=world.w,a=world.atlas
 w.time=630;w.yearStart=yearStartFor(630,7)
 const h=herdById(a,'-11.-23.rattlesnake'),q=roam(a,h,0,630)
 p.travel={...q,y:a.height(q.x,q.z),pitch:0,yaw:0,steps:0}
 const move=d=>{p.travel.z=q.z+d;p.travel.y=a.height(q.x,p.travel.z)}
 move(.86);world.tick()
 const e=world.marches.hunt.animals[h.id+'/0']
 assert.ok(e.warn>w.time)
 if(retreat)move(5.9)
 for(let i=0;i<41;i++)world.tick()
 assert.equal(!!(p.ills?.poison>0),!retreat)
 if(retreat)assert.ok(!e.target)
})
