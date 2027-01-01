import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from './sailors.js'
import {district} from '../shared/streets.js'
import {distance} from '../shared/rules.js'
import {entries,hidden,muster} from '../server/relief.js'
import {clear,straight,detour,finishJustice,prepareJustice} from '../server/justice.js'

test('all eighteen piers have an unseen way in by a real street',()=>{
 const w=new World()
 for(const port of w.atlas.ports){
  const d=district(w.atlas,port),q=d.spawn
  const list=entries({d,guards:[]},[q],q,46,null,false,()=>0)
  const start=list.find(t=>straight(d,t,q)||detour(d,t,q).length)
  assert.ok(start,port.id)
  assert.ok(distance(start,q)>45&&!d.blocked(start.x,start.z))
  assert.ok(!clear(d,q,start),port.id)
  assert.ok(!hidden(d,start,start))
  assert.ok(!entries({d,guards:[]},[q,start],q,46).includes(start))
 }
})
test('a low crate and an open door do not hide a relief party, a house does',()=>{
 const local=(x,z)=>({x,z}),q={x:0,z:0,y:1,yaw:0}
 const t={x:0,z:-60,y:1,u:0,v:-60}
 for(const [type,inside,safe] of [['cargo',false,false],['house',true,false],['house',false,true]]){
  const d={local,world:local,level:()=>1,blocked:()=>false,reserved:()=>true,lots:[{x:0,z:-20,w:5,d:5,a:.7,y:1,type,inside}],paths:[]}
  assert.equal(hidden(d,q,t),safe)
  assert.ok(!hidden(d,{...q,y:25},t))
  assert.ok(!hidden(d,q,{...t,z:-45,v:-45}))
 }
})
test('the watch waits, enters behind a building and runs to the pier. Leaving never resets the watch',()=>{
 const w=new World(),p=w.add('one','Marin')
 p.travel={...district(w.atlas,w.atlas.ports.find(p=>p.id==='drift')).spawn};p.district='drift';w.tick()
 const post=w.watch.posts.get(p.district),g=post.guards[0]
 const at=w.w.time
 for(const o of post.guards){o.down=at;o.hp=0}
 const q=p.travel
 p.travel=null;prepareJustice(w);finishJustice(w)
 p.travel=q;p.tool='sword';p.justice={level:3,port:post.d.port.id,grace:0,pursuit:true}
 let start,r=Infinity
 for(let i=0;i<380;i++){
  w.w.time+=.1
  prepareJustice(w);finishJustice(w)
  const first=post.guards[0]
  if(!first.hp)continue
  if(!start){
   assert.notEqual(first.id,g.id);assert.ok(w.w.time-at>=5)
   start=distance(q,first)
   assert.ok(start>45&&!clear(post.d,first,q))
  }
  r=Math.min(r,distance(first,q))
  assert.ok(!post.d.blocked(first.x,first.z))
  if(r<17)break
 }
 assert.ok(start&&r<17,'approach stopped at '+r)
})
test('reserves run out even if the first group is killed immediately',()=>{
 const w=new World(),d=district(w.atlas,w.atlas.ports[0]),q=d.spawn
 const p={travel:q},post={d,guards:[{hp:0,maxHp:90,port:d.port.id,path:[q]}],people:[p],reserve:1,wave:0}
 w.active.set(1,p)
 const call=t=>muster(w,post,t,()=>[])
 call(1);call(11);assert.equal(post.guards[0].hp,90)
 post.guards[0].hp=0
 for(let t=12;t<160;t++)call(t)
 assert.equal(post.guards[0].hp,0)
 call(165);call(176);assert.equal(post.guards[0].hp,90)
})
