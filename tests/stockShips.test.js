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
  s.stalls={places,heads:[{kind:'sheep'}]}
  assert.match(clearDeck(s,0,{...places[0],kind:'table'},.42,.72),/animals/)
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

for(const kind of ['cow','pig','hen'])test('board, save and bring the same '+kind+' pair ashore',()=>{
 const {world,p,s,order,run}=start()
 p.flock.heads=p.flock.heads.slice(0,2)
 const ids=p.flock.heads.map(h=>{h.kind=kind;return h.id})
 order('load');run(230)
 assert.ok(s.stalls&&!s.stalls.moving)
 const back=new World(JSON.parse(JSON.stringify(world.save()))),owner=back.add('rowan','Rowan')
 const stalls=owner.ship.stalls
 assert.deepEqual(stalls.places,s.stalls.places)
 back.action(owner,{type:'livestock',op:'unload',uid:s.uid,rev:s.rev})
 for(let i=0;i<230;i++){back.w.time+=.1;tickFlocks(back)}
 assert.ok(!owner.ship.stalls)
 assert.deepEqual(owner.flock.heads.map(h=>[h.kind,h.id]),ids.map(id=>[kind,id]))
})

test('each breed has a travelling body and stalls scaled to the deck clearance',async()=>{
 const {Group}=await import('three')
 const {deckStalls,makeFlocks}=await import('../src/flocks.js')
 for(const kind of ['sheep','pig','cow','hen']){
  const root=new Group(),show=deckStalls(root),s={hull:'longbarge'}
  const places=stallPlaces(s,2,kind)
  assert.equal(places.length,2)
  const heads=places.map((q,id)=>({...q,id,kind,coat:.4,v:1,yaw:0}))
  const g={players:[{id:1,flock:{heads}}],walker:heads[0],w:{time:320},scenery:new Group(),shore:{height:()=>0}}
  const walk=makeFlocks(g)
  walk(.1,false)
  for(const h of heads)assert.ok(g.scenery.getObjectByName(kind+' · '+h.id))
  g.players=[];walk(.1,false)
  s.stalls={heads,places}
  show(s,10,300,.1)
  const scale=root.getObjectByName('Deck stalls').children[0].scale.x
  assert.equal(scale,kind==='cow'?1.55:kind==='hen'?.68:1)
  for(const h of heads){
   assert.ok(root.getObjectByName(kind+' · '+h.id))
   assert.match(clearDeck(s,0,{kind:'table',x:h.x+.5*scale,z:h.z},.01,.01),/animals/)
  }
  show({},0,301,.1)
  assert.equal(root.children.length,0)
 }
})
