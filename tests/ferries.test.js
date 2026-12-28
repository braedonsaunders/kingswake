import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../server/world.js'
import {ports} from '../shared/harbors.js'
import {laneBoats,whereAt} from '../shared/traffic.js'
import {headOf,nextIn,visit,fare,wayDown} from '../shared/ferries.js'
import {again,sayAgain} from '../shared/smallTalk.js'
import {towns} from '../shared/realm.js'
import {culprits,inBoards} from '../shared/pillory.js'
import {district} from '../shared/streets.js'
import {survey} from '../src/bustle.js'
const PI=Math.PI,atlas=new World().atlas,lanes=laneBoats(atlas)
function pier(id='west',late=visit.in+10){
 const world=new World(),p=world.add('a'.repeat(64),'Rowan'),n=nextIn(world.atlas,laneBoats(world.atlas),id,500),h=headOf(world.atlas,id),q=h.D.world(0,h.front-3),said=[]
 world.w.time=n.began+late;p.travel={x:q.x,z:q.z,y:h.top,yaw:0,pitch:0,steps:0};p.district=id;p.hp=100;world.w.stock.gold=20
 const msg=world.msg.bind(world);world.msg=(t,...r)=>{said.push(t);return msg(t,...r)}
 return {world,p,h,said,ride:()=>world.action(p,{type:'ferry',id:n.o.id})}
}
test('the packet comes alongside every pier and leaves it like a boat',()=>{
 for(const port of ports){
  const h=headOf(atlas,port.id),n=nextIn(atlas,lanes,port.id,700);assert.ok(h,port.id);assert.ok(n,port.id)
  let a=null
  for(let s=-2;s<visit.all+2;s+=.5){
   const b=whereAt(n.o,n.began+s,{})
   if(a){
    assert.ok(Math.hypot(b.x-a.x,b.z-a.z)<3.2,port.id+' jumps at '+s)
    assert.ok(Math.abs(((b.yaw-a.yaw)%(2*PI)+3*PI)%(2*PI)-PI)<.4,port.id+' spins at '+s)
   }
   assert.ok(atlas.height(b.x,b.z)<-.6,port.id+' aground at '+s)
   if(s>visit.in&&s<visit.out)assert.ok(b.pier&&Math.hypot(b.x-h.x,b.z-h.z)<.01,port.id+' lies at the pier')
   a={x:b.x,z:b.z,yaw:b.yaw}
  }
 }
})
test('a seat on the packet costs three crowns and brings the ship along',()=>{
 const t=pier();t.ride()
 assert.notEqual(t.p.district,'west');assert.equal(t.world.w.stock.gold,20-fare)
 const h=headOf(t.world.atlas,t.p.district);assert.ok(Math.hypot(t.p.travel.x-h.x,t.p.travel.z-h.z)<8)
 if(t.p.ship)assert.equal(t.p.ship.port,t.p.district)
})
test('she does not wait, and she does not take everybody',()=>{
 const late=pier('west',visit.out+1);late.ride();assert.equal(late.p.district,'west')
 const poor=pier();poor.world.w.stock.gold=2;poor.ride();assert.equal(poor.p.district,'west');assert.equal(poor.world.w.stock.gold,2)
 const junk=pier();for(const id of [null,'x',{},-1,1e9])junk.world.action(junk.p,{type:'ferry',id});assert.equal(junk.p.district,'west')
})
test('everybody with a name has more than one thing to say',()=>{
 for(const [id,t] of Object.entries(towns))for(const role of ['market','court','local']){
  if(!t[role])continue
  assert.ok(again[id][role].length>=5,id+' '+role)
  assert.ok(sayAgain(id,role,1,{rain:false,night:false}))
  assert.equal(again[id].about.length,2,id)
 }
})
test('there is somebody in every pillory by day, and one crown in one boot',()=>{
 for(const port of ports)assert.ok(culprits[port.id]?.nose,port.id)
 assert.ok(inBoards(420)&&!inBoards(1300)&&!inBoards(2300))
 const world=new World(),p=world.add('b'.repeat(64),'Rowan'),b=district(world.atlas,ports.find(q=>q.id==='bell')).boards,nose={type:'thief',op:'nose',who:'local'}
 world.w.time=420;p.hp=100;p.travel={x:b.x+1.5,z:b.z,y:b.y,yaw:0,pitch:0,steps:0};world.w.stock.gold=0
 world.action(p,nose);world.action(p,nose);assert.deepEqual(p.noses,['bell']);assert.equal(world.w.stock.gold,1)
 world.w.time=1500;p.noses=[];world.action(p,nose);assert.deepEqual(p.noses,[])
})
test('every town tells you where the inn is',()=>{for(const port of ports)assert.ok(district(atlas,port).finger,port.id)})

test('nobody walks over the water to catch the packet',()=>{
 for(const {id} of ports){
  const h=headOf(atlas,id),way=wayDown(h),wet=[],hit=[]
  assert.ok(Math.hypot(way.at(-1).lx+1,way.at(-1).lz-h.front+2.2)<.6,id+' ends at the head of the pier')
  // Out of the inn door they come through the wall of the lot. After that it is the street.
  for(let i=h.inn?2:0;i<way.length-1;i++){
   const a=way[i],b=way[i+1],n=Math.ceil(Math.hypot(b.lx-a.lx,b.lz-a.lz)/.2)
   for(let k=0;k<=n;k++){const x=a.lx+(b.lx-a.lx)*k/n,z=a.lz+(b.lz-a.lz)*k/n;if(h.D.level(x,z)<.5)wet.push([x.toFixed(1),z.toFixed(1)].join());if(h.D.blocked(x,z))hit.push([x.toFixed(1),z.toFixed(1)].join())}
  }
  const s=survey(h.D);let r;do r=s.next();while(!r.done)
  const clear=(x,z,r)=>{for(let i=h.inn?2:0;i<way.length-1;i++){const a=way[i],b=way[i+1],n=Math.ceil(Math.hypot(b.lx-a.lx,b.lz-a.lz)/.2);for(let k=0;k<=n;k++)if(Math.hypot(a.lx+(b.lx-a.lx)*k/n-x,a.lz+(b.lz-a.lz)*k/n-z)<r)return false}return true}
  assert.deepEqual(r.value.bodies.filter(b=>!clear(b.x,b.z,b.r+.15)).length,0,id+' has goods in the way');assert.deepEqual(r.value.list.filter(q=>q.kind==='scene'&&!clear(q.x,q.z,.45)).map(q=>q.scene),[],id+' has people in the way')
  assert.deepEqual(wet,[],id+' walks on water');assert.ok(hit.length<3,id+' walks through '+hit.join(' '))
 }
})
