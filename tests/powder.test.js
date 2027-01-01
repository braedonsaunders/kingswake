import test from 'node:test'
import assert from 'node:assert/strict'
import {buildStart,starts} from '../server/starts.js'
import {survey} from '../server/citizens.js'
import {district} from '../shared/streets.js'
import {hulls} from '../shared/navy.js'
import {shores} from '../shared/harbors.js'
import {dogOf} from '../shared/dogs.js'
import {boardAt,notices} from '../shared/notices.js'
import {rounds,way} from '../shared/rounds.js'
import {Mason} from '../src/portsMason.js'
import {crew} from '../src/peoples/index.js'
import {powderMill,bootGate} from '../src/portsPowder.js'

const people=['Rowan','Iris'].map(name=>({key:name.toLowerCase(),name}))
const world=buildStart(starts.get('powder'),people),d=district(world.atlas,shores.powder)
const gate=d.lots.find(p=>p.type==='gate')

test('two captains land on separate planks here, both eligible to learn the brig',()=>{
 const [a,b]=people.map(p=>world.people[p.key])
 for(const p of [a,b]){
  assert.equal(p.district,'powder')
  assert.equal(p.ship.port,'powder')
  assert.ok(p.ship.known.includes('powder'))
  assert.ok(hulls[p.ship.hull].tier<5)
  assert.ok(!d.blocked(p.travel.x,p.travel.z))
  assert.equal(p.travel.y,d.ground(p.travel.x,p.travel.z))
 }
 assert.ok(Math.hypot(a.travel.x-b.travel.x,a.travel.z-b.travel.z)>.8)
 assert.ok(Math.hypot(a.ship.x-b.ship.x,a.ship.z-b.ship.z)>18)
 const {x,z}=boardAt(gate)
 assert.ok(notices(world.w,'powder',d.world(x,z),a).jobs.length)
 assert.equal(dogOf('powder').name,'Hobnail')
})

test('the oak market, homes and mills have clear paths from the pier',()=>{
 const r=rounds(d)
 const reach=(x,z)=>{
  const w=d.world(x,z)
  assert.ok(d.paved(x,z)&&!d.blocked(w.x,w.z),x+','+z)
  assert.ok(way(r.map,{x:0,z:d.tip-4},{x,z}),x+','+z)
 }
 const homes=d.lots.filter(p=>p.dwelling)
 assert.equal(homes.length,4)
 for(const p of homes){
  reach(p.x,p.z+p.d/2+.8)
  for(let i=0;i<=25;i++)assert.ok(!d.blocked(...Object.values(d.world(p.x,p.z+p.d/2+1-i*.12))))
 }
 for(const p of d.shops){
  const q=r.ok.find(q=>q.shop===p.shop.id)
  reach(q.x,q.z)
 }
 const goods=d.shops.find(l=>l.shop.kind==='general').shop.list
 for(const k of ['wood9','wood10'])assert.ok(goods.some(o=>o.k===k))
 for(const [x,z] of [[5,-25],[-57,8],[-84,8],[42,32],[42,58],[57,58]])reach(x,z)
})

test('the wet walk has no fire, and night watch covers both ends of the harbour',()=>{
 const who=crew(d),mills=d.lots.filter(p=>p.use==='mill')
 assert.equal(mills.length,2)
 for(const k of [0,1,2]){
  bootGate(new Mason(),gate,k)
  for(const p of mills){
   const b=new Mason(),[own,l]=who(p)
   b.style=l.style
   own.house(b,p,l,k)
   powderMill(b,p,k)
   assert.ok(!b.fx.smoke)
  }
 }
 const lamps=d.lots.filter(l=>l.type==='lamp')
 assert.ok(lamps.length>20&&lamps.every(l=>l.waterGlass))
 assert.ok(!d.lots.some(p=>p.type==='fire'))
 const late=survey(d,true).plan.list.filter(q=>q.scene==='relief'&&q.off>2100)
 assert.ok(late.some(q=>q.x< -40&&q.thing==='lantern'))
 assert.ok(late.some(q=>q.z>52&&q.thing==='pail'))
})
