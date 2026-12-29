import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene,PerspectiveCamera} from 'three'
import {swing,moving,reverse,angle,gatePosition} from '../shared/swing.js'
import {houseCollision} from '../shared/joinery.js'
import {homeCollision} from '../shared/homes.js'
import {tidings,heed} from '../shared/tidings.js'
import {structure} from '../src/foundation.js'
import {panelField} from '../src/panelField.js'
import {guardDoors} from '../server/doorways.js'
import {World} from '../server/world.js'
import {Director} from '../src/audioDirector.js'

const bay=()=>({id:3,kind:'deck',x:0,y:4,z:0,r:0,done:true,owner:1,paid:{wood:3},joinRev:1,joinery:{e00:{kind:'door',mat:'timber',open:true}}})
test('late walkers reverse a closer without a jump, and the latch waits',t=>{
 t.mock.timers.enable({apis:['Date'],now:1000})
 const w=new World(),p=w.add('aa','A'),b=bay()
 w.w.province.builds.push(b);p.travel={x:0,y:4,z:2.5}
 w.action(p,{type:'joinery',id:3,rev:1,kind:'toggle',slot:'e00'})
 const part=b.joinery.e00
 assert.equal(part.open,false)
 t.mock.timers.tick(160)
 const here=swing(false,part.motion)
 assert.ok(here>.75&&here<1)
 p.travel.z=1.5;guardDoors(w)
 assert.equal(part.open,true)
 assert.equal(swing(true,part.motion),here)
 const heard=[],d=new Director({emit:k=>heard.push(k)}),motion=reverse(true,null)
 d.latch('a',true,null,b);d.latch('a',false,motion,b)
 assert.deepEqual(heard,[])
 t.mock.timers.tick(motion.ms)
 d.latch('a',false,motion,b);d.latch('a',false,motion,b)
 assert.deepEqual(heard,['door-shut'])
})
test('both clients see two fixed hinges, even after the wall is batched',t=>{
 t.mock.timers.enable({apis:['Date'],now:1000})
 const b=bay(),wire=tidings(),snap={players:[],w:{time:1,province:{builds:[b]}}}
 b.joinery.e00.open=false;wire.look(snap)
 const initial=JSON.stringify({...snap,rev:wire.rev})
 b.joinery.e00={...b.joinery.e00,open:true,motion:reverse(false,null)};b.joinRev++;wire.look(snap)
 const msg=wire.since(1)
 for(let i=0;i<2;i++){
  const [copy]=heed(JSON.parse(initial),JSON.parse(msg)).w.province.builds
  const scene=new Scene(),field=panelField(scene),camera=new PerspectiveCamera()
  field.add(copy.id,structure(copy),0)
  t.mock.timers.setTime(1000)
  for(const k of [0,.5,1]){
   t.mock.timers.setTime(1000+640*k)
   field.update(camera,2000+k*1000)
   const pins=[];scene.traverse(o=>{if(o.userData.hinge)pins.push(o)})
   assert.equal(pins.length,2)
   for(const pin of pins){
    const side=pin.userData.hinge.side
    assert.equal(pin.position.x,.735*side)
    assert.ok(Math.abs(pin.rotation.y+side*k*angle)<1e-6)
   }
   assert.equal(houseCollision(copy,0,4,1.5),k===0)
   assert.equal(houseCollision(copy,.42,4,1.5),k<1)
  }
  field.remove(copy.id,4000)
 }
})
test('cottage, cabin and story gates accept settled saves and moving doors',t=>{
 t.mock.timers.enable({apis:['Date'],now:1000})
 for(const kind of ['cottage','cabin']){
  const b={kind,x:0,y:4,z:0,r:0,entry:{open:true,motion:reverse(false,null)}},z=kind==='cottage'?2.45:1.95
  assert.ok(homeCollision(b,0,4,z))
  t.mock.timers.tick(640)
  assert.ok(!homeCollision(b,0,4,z))
 }
 for(const key of ['haven.gate','mine.heart']){
  const book={open:{[key]:true}}
  assert.equal(gatePosition(book,key),1)
  book.motion={[key]:reverse(false,null)}
  t.mock.timers.tick(320);assert.equal(gatePosition(book,key),.5)
 }
})

test('door prompt waits while leaf is moving and resumes once settled',t=>{
 t.mock.timers.enable({apis:['Date'],now:5000})
 assert.equal(moving(false,null),false)
 assert.equal(moving(true,null),false)
 const motion=reverse(false,null)
 assert.equal(moving(true,motion),true,'moving right as toggle starts')
 t.mock.timers.tick(320)
 assert.equal(moving(true,motion),true,'still moving midway through swing')
 t.mock.timers.tick(320)
 assert.equal(moving(true,motion),false,'settled once swing duration ends')
})
