import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../server/world.js'
import {district} from '../shared/streets.js'
import {vendorsOf} from '../shared/citizens.js'
import {barOf} from '../server/keepers.js'
import {seatOf} from '../shared/rivals.js'
import {atTable} from '../server/cards.js'
import {roomPlan} from '../shared/taproom.js'

const world=new World(),{sin,cos,hypot}=Math
// Walk in from the street. Test the actual counter and chair from the
// customer side, including the end of the bar and the opening in the snug.
function visit(d,l){
 const steps=[[0,3.5]],seen=new Set(),floor=[]
 for(let i=0;i<steps.length;i++){
  const [x,z]=steps[i],k=x*128+z
  if(seen.has(k)||Math.abs(x)>l.w/2||z< -3||z>3.51)continue
  seen.add(k)
  const p=d.world(l.x+x,l.z+z)
  if(!d.blocked(p.x,p.z)){
   floor.push({x,z})
   for(const s of [-.25,.25])steps.push([x+s,z],[x,z+s])
  }
 }
 return (x,z,r)=>floor.find(p=>hypot(x-p.x,z-p.z)<r)
}
test('different taprooms for the long quays, the snugs and the old inns',()=>{
 assert.equal(new Set(world.atlas.ports.map(p=>roomPlan(p.id))).size,3)
 assert.equal(roomPlan('west'),'tap')
})
for(const port of world.atlas.ports)test(port.name+' serves supper, a bed and a game of cards',()=>{
 const d=district(world.atlas,port),l=d.lots.find(p=>p.room),{bar,host,fireSeats,plan}=l.room
 const floor=visit(d,l),v=vendorsOf(d),person=v.find(a=>a.host),k=barOf(d)
 const at=floor(bar.x+1.36*sin(bar.a),bar.z+1.36*cos(bar.a),.6)
 assert.ok(at,'counter')
 assert.ok(hypot(host.x-at.x,host.z-at.z)<3.7)
 assert.equal(person.a,bar.a)
 assert.equal(d.world(person.x,person.z).x,k.x)
 const p=world.add(port.id,port.name)
 const place=q=>{p.travel={...d.world(l.x+q.x,l.z+q.z),y:l.y,steps:0,yaw:0,pitch:0}}
 place(at);p.ship.active=false;p.gold=100;p.food=20;world.w.time=900
 const act=op=>world.action(p,{type:'inn',op})
 act('meal');assert.equal(p.food,100)
 act('bed');assert.equal(p.resting,'inn:'+port.id);act('up')
 const s=seatOf(d),card=floor(s.x-l.x,s.z-l.z,2.75)
 assert.ok(card,'card table');place(card)
 world.action(p,{type:'cards',op:'sit',rival:port.id})
 assert.ok(atTable(world,p))
 for(const [x,z] of fireSeats)assert.ok(floor(x,z,plan==='snug'?.45:1.2),'hearth')
})
