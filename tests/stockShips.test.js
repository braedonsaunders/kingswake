import {test} from 'node:test'
import assert from 'node:assert/strict'
import {buildStart,starts} from '../server/starts.js'
import {World} from '../server/world.js'
import {tickFlocks} from '../server/flocks.js'
import {pullUp} from '../server/navy.js'
import {gangway} from '../shared/gangway.js'
import {stallPlaces} from '../shared/stalls.js'
import {clearDeck} from '../shared/shipRooms.js'
import {weatherAt} from '../shared/skies.js'
const crew=[{key:'rowan',name:'Rowan'},{key:'iris',name:'Iris'}]
function start(){
 const world=buildStart(starts.get('stalls'),crew),{w,atlas}=world,[p,r]=world.active.values(),s=p.ship
 const order=(op,who=p)=>world.action(who,{type:'livestock',op,uid:s.uid,rev:s.rev})
 const run=n=>{for(let i=0;i<n;i++){w.time+=.1;tickFlocks(world)}}
 return {world,w,atlas,p,r,s,order,run}
}
test('work around the main passage, guns, ice load, stairs and existing furniture',()=>{
 for(const hull of ['longbarge','liner','barge','tug','crown','packet','frigate']){
  const s={hull},places=stallPlaces(s,6)
  assert.equal(places.length,6,hull)
  for(const o of places){
   assert.ok(Math.abs(o.x)>.82)
   assert.equal(clearDeck(s,0,{kind:'table',...o},.42,.72),'')
  }
  s.stalls={places}
  assert.match(clearDeck(s,0,{...places[0],kind:'table'},.42,.72),/sheep/)
 }
 assert.deepEqual(stallPlaces({hull:'swift'},2),[])
})
test('only the captain boards a nearby flock, one at a time, with one grain. Unload at a second quay',()=>{
 const {world,w,atlas,p,r,s,order,run}=start()
 const ids=p.flock.heads.map(h=>h.id)
 order('load',r)
 assert.ok(!s.stalls)
 p.goods.grain=0;order('load');assert.ok(!s.stalls)
 p.goods.grain=4
 const h=p.flock.heads[1]
 h.x+=26;order('load');assert.ok(!s.stalls);h.x-=26
 order('load');order('load');order('unload')
 assert.equal(s.stalls.moving,'on')
 assert.equal(p.goods.grain,3);assert.ok(!p.flock)
 run(5);assert.ok(s.stalls.heads[0].v>0);assert.equal(s.stalls.heads[3].v,0)
 run(180);assert.ok(!s.stalls.moving)
 assert.deepEqual(s.stalls.heads.map(h=>h.id),ids)
 s.active=true;order('unload');assert.ok(!p.flock)
 pullUp(world,s,atlas.ports.find(o=>o.id==='elm'))
 order('unload');assert.ok(!s.stalls.moving)
 const g=gangway(atlas,w.province,s)
 p.travel={...g.foot,yaw:0}
 order('unload');assert.equal(s.stalls.moving,'off');run(180)
 assert.ok(!s.stalls)
 assert.deepEqual(p.flock.heads.map(h=>h.id),ids)
 assert.ok(p.flock.heads.every(o=>Math.hypot(o.x-g.foot.x,o.z-g.foot.z)<6))
})
test('a dog brings them aboard for free. Reloading in mid-crossing keeps them all with the hull',()=>{
 const {world,p,order,run}=start()
 p.companion.wait=false;order('load');run(9)
 assert.equal(p.goods.grain,4)
 const saved=new World(JSON.parse(JSON.stringify(world.save()))),back=saved.add('rowan','Rowan')
 tickFlocks(saved)
 assert.equal(back.ship.stalls.heads.length,4)
 assert.ok(!back.ship.stalls.moving&&!back.flock)
})
test('wet boards take longer, and a ship that moves during unloading takes its flock along',()=>{
 const duration=storm=>{
  const {w,s,p,order,run}=start()
  for(let i=0;i<300;i++){
   const rain=weatherAt(w.time,s.x,s.z).storm
   if(storm?rain>.8:rain<.1)break
   w.time+=24
  }
  order('load')
  let ticks=0
  while(s.stalls.moving&&ticks++<300)run(1)
  order('unload');run(4)
  s.rev++;run(1)
  assert.equal(s.stalls.heads.length,4);assert.ok(!p.flock&&!s.stalls.moving)
  return ticks
 }
 assert.ok(duration(true)>duration(false))
})
