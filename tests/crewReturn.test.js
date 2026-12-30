import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../server/world.js'
import {deckhand} from '../server/stations.js'
import {helmsman} from '../server/mates.js'
import {offset,vessel} from '../shared/navy.js'
import {lowerDeck} from '../shared/hullDeck.js'
import {shipLocal} from '../shared/cabins.js'
import {pullUp} from '../server/navy.js'

function crew(){
 const w=new World(),a=w.add('captain','Captain'),b=w.add('mate','Mate')
 for(const p of [a,b]){p.first={s:9};p.travel=null}
 const port=w.atlas.ports[0],s=a.ship,own=b.ship
 Object.assign(s,vessel(a.id,port,'frigate'),{active:true,x:-17000,z:1500,yaw:1,speed:5,sail:2,anchor:false,grace:1e9,ambush:1e9})
 w.action(b,{type:'mate',op:'join',id:a.id})
 assert.equal(b.ship,s)
 const drop=(p=b)=>w.remove(p,true)
 const back=(p=b)=>w.add(p===b?'mate':'captain',p.name)
 return {w,a,b,s,own,drop,back,port}
}
test('a line lost for five real minutes returns to the moving ship without launching another',t=>{
 t.mock.timers.enable({apis:['Date'],now:10000})
 const {w,a,b,s,own,drop,back}=crew(),start=s.x
 drop()
 assert.ok(!w.active.has(b.id)&&!own.active)
 for(let i=0;i<10;i++)w.tick()
 assert.notEqual(s.x,start)
 t.mock.timers.tick(300000)
 w.w.time+=1500
 const p=back()
 assert.equal(p.ship,s);assert.equal(p.mate,a.id);assert.equal(p.own,own)
 assert.equal(p.travel,null);assert.equal(helmsman(w,s),a.id)
 assert.equal(w.returning.size,0)
 w.action(b,{type:'mate',op:'leave'})
 assert.equal(b.ship,own)
})
test('a returning gunner does not reset a fight or another hand at the guns',()=>{
 const {w,b,s,drop,back}=crew()
 w.action(b,{type:'navy',op:'station',job:'right'})
 const board=s.board={enemy:-71,until:300}
 s.hitAt=w.w.time;s.ready.right=123;s.hp-=20
 const hp=s.hp
 drop()
 assert.ok(!s.stations)
 back()
 assert.equal(b.ship,s);assert.equal(s.board,board)
 assert.equal(s.hp,hp);assert.equal(s.ready.right,123);assert.equal(s.stations.right,b.id)
 drop();s.stations={right:501};back()
 assert.equal(s.stations.right,501)
})
test('a spot in the hold follows a turn, docking and casting off again',()=>{
 const {w,b,s,drop,back,port}=crew(),spot={x:0,y:lowerDeck(s.hull).y,z:-3,yaw:.7}
 Object.assign(deckhand(w,b),spot)
 const check=q=>{for(const k in spot)assert.ok(Math.abs(q[k]-spot[k])<.001,k)}
 drop();s.yaw-=2;s.x+=800;back()
 check(deckhand(w,b))
 drop();pullUp(w,s,port);back()
 assert.ok(b.travel.aboard);check(shipLocal(s,b.travel))
 drop();s.active=true;s.x+=250;back()
 assert.ok(!b.travel);check(deckhand(w,b))
})
test('losing the line in flight returns to the safe deck or the same place ashore',()=>{
 const {w,b,s,drop,back}=crew()
 for(const ground of [null,{x:-18390,y:1,z:2271,yaw:1,pitch:0,steps:0}]){
  b.travel=ground
  w.action(b,{type:'soar',op:'up',...(ground||s),y:13,pitch:0,speed:0})
  assert.ok(b.soar)
  drop();s.z+=100;back()
  assert.equal(b.ship,s);assert.equal(b.soar,false);assert.deepEqual(b.travel,ground)
 }
})
test('the captain can lose the line while the crew sails on, without seizing back the helm',()=>{
 const {w,a,b,s,drop,back}=crew()
 drop(a)
 assert.equal(b.ship,s);assert.equal(helmsman(w,s),b.id)
 assert.ok(!w.snap().w.province.berths.some(o=>o.id===s.id))
 const start=s.x
 for(let i=0;i<5;i++)w.tick()
 assert.notEqual(s.x,start)
 back(a)
 assert.equal(a.ship,s);assert.equal(b.ship,s);assert.equal(helmsman(w,s),b.id)
 assert.ok(deckhand(w,a))
})
test('a late return or a replacement hull leaves the sailor on their own ship',()=>{
 for(const how of ['expired','changed']){
  const {w,b,s,own,drop,back}=crew()
  drop()
  if(how==='changed')s.uid++
  else w.returning.get(b.id).until=0
  back()
  assert.equal(b.ship,own);assert.ok(!b.mate&&!b.own)
 }
})
