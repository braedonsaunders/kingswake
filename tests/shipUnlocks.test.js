import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../server/world.js'
import {starts,buildStart} from '../server/starts.js'
import {pullUp} from '../server/navy.js'
import {build} from '../server/flotilla.js'
import {design,estimate,hulls,specs} from '../shared/navy.js'
import {buildLock,powderLearned} from '../shared/shipTrades.js'
import {useError} from '../shared/workshop.js'

const crew=[{key:'a',name:'Ada'},{key:'b',name:'Bea'}]
const saved=world=>JSON.parse(JSON.stringify(world.save()))
function yard(world,p,port){
 pullUp(world,p.ship,world.atlas.ports.find(q=>q.id===port))
 Object.assign(p,{travel:null,atYard:true,gold:2000})
 return (hull,rebuild=false)=>world.action(p,{type:'navy',op:'refit',rev:p.ship.rev,
  port:'elm',design:{...design(p.ship),hull,powder:true},rebuild})
}

test('The two readers keep separate skiff and sloop rights. The auction boat is not yet paid for',()=>{
 const world=buildStart(starts.get('auction'),crew),{a,b}=world.people
 const lock=(p,hull)=>buildLock(world.w.workshop,p.ship,{hull},p.jobs)
 assert.equal(a.ship.hull,'skiff')
 assert.equal(a.auction.hull,'swift')
 assert.equal(lock(a,'canoe'),'')
 delete b.jobs.done['corkwater.line']
 assert.match(lock(b,'canoe'),/Corkwater/)
 for(const id of ['raft','dugout'])assert.equal(lock(b,id),'')
 const order=yard(world,a,'west')
 for(const rebuild of [false,true]){
  assert.match(lock(a,'swift'),/Still Water/)
  order('swift',rebuild)
  assert.equal(a.ship.hull,'skiff')
  assert.equal(a.ships.length,0)
 }
 assert.equal(a.gold,2000)
 assert.equal(a.auction.hull,'swift')
})

test('Every design names its yard. The last chapter opens after the tow',()=>{
 const world=buildStart(starts.get('blockade'),crew),p=world.people.a,s=p.ship,ws=world.w.workshop
 const ports={4:'powder',5:'elm',6:'saint',7:'crown'}
 const lock=hull=>buildLock(ws,s,{hull},p.jobs)
 s.port='powder'
 assert.match(lock('trader'),/Rusk.*Cross Wake/)
 delete ws.needsKeel
 Object.assign(ws.known,{forge:true,master:true})
 s.port='crown'
 assert.match(lock('packet'),/High-Anchor.*chapter VI/)
 p.jobs.done['stair.tow']=1
 for(const [key,h] of Object.entries(hulls)){
  if(h.tier<4)continue
  s.port='west'
  const port=world.atlas.ports.find(o=>o.id===ports[h.tier])
  assert.ok(lock(key).includes(port.name),key)
  s.port=port.id
  assert.equal(lock(key),'',key)
 }
 const late=buildStart(starts.get('chapter6'),crew).people.a
 assert.equal(buildLock(ws,{...late.ship,port:'crown'},{hull:'crown'},late.jobs),'')
 const fleet=buildStart(starts.get('fleet'),crew).people.a
 for(const o of fleet.ships)assert.equal(estimate(fleet.ship,design(o)).cost,0,o.name)
})

test('A forged port and powder flag cannot buy a cannon. A cut-up design is still known and costs a fresh hull',()=>{
 const world=buildStart(starts.get('blockade'),crew.slice(0,1)),p=world.people.a,s=p.ship,ws=world.w.workshop
 const home=yard(world,p,'west')
 for(const rebuild of [false,true])home('brig',rebuild)
 assert.equal(s.hull,'swift')
 assert.equal(p.gold,2000)
 ws.known.locks=true
 yard(world,p,'elm')('brig',true)
 assert.equal(s.hull,'brig')
 assert.ok(specs(s).shot.bow)
 assert.ok(!powderLearned(new World(saved(world)).w.workshop))
 assert.match(useError(world.w,p,null,'musket'),/Tern Brasscap.*Narrow Port/)
 ws.blackPowder=true
 yard(world,p,'saint')('frigate',true)
 assert.equal(s.hull,'frigate')
 assert.ok(!specs(s).shot.bow)
 assert.ok(!s.owned.includes('brig'))
 const back=yard(world,p,'west')
 assert.equal(buildLock(ws,s,{hull:'brig'},p.jobs),'')
 assert.match(buildLock(ws,s,{hull:'schooner'},p.jobs),/Narrow Port/)
 back('brig')
 assert.equal(s.hull,'brig')
 assert.equal(p.gold,2000-hulls.brig.cost)
})

test('A firearm packed in an old locker counts, but a new outing cannot teach the lake by reloading',()=>{
 const game=buildStart(starts.get('fleet'),crew.slice(0,1))
 const first=saved(game)
 assert.ok(!powderLearned(new World(first).w.workshop))
 const old=saved(game)
 delete old.shipyards
 delete old.people.a.ship.powder
 old.people.a.packedFittings=[{kind:'rack',rack:{musket:[8,72]}}]
 const restored=new World(old)
 assert.ok(powderLearned(restored.w.workshop))
 assert.deepEqual(restored.people.a.packedFittings[0].rack.musket,[8,72])
})

for(const kind of ['escort','plans'])test('A pre-yard save keeps '+kind+', powder and cargo once through 1200 ticks',()=>{
 const first=buildStart(starts.get('blockade'),crew),a=first.people.a
 const d={...design(a.ship),hull:'tug',name:'Moth'}
 if(kind==='escort'){
  a.ships.push(build(a,d,first.atlas.ports[0]))
  a.gear.musket=8
 }else{
  a.ship.plans={tug:d}
  first.w.workshop.blackPowder=true
 }
 a.ship.goods.fish=5
 const old=saved(first)
 delete old.shipyards
 const game=new World(old),p=game.add('a','Ada'),ws=game.w.workshop
 assert.match(p.fleetNotice,/Tier 6 at Sturgeon’s Gate/)
 assert.ok(powderLearned(ws))
 assert.equal(buildLock(ws,p.ship,d,p.jobs),'')
 assert.equal(estimate(p.ship,d).cost,kind==='escort'?0:hulls.tug.cost)
 assert.match(buildLock(ws,p.ship,{hull:'liner'},p.jobs),/Sturgeon’s Gate/)
 for(let i=0;i<1200;i++)game.tick()
 const again=new World(saved(game)),q=again.add('a','Ada')
 assert.ok(!q.fleetNotice.includes('Tier 6'))
 assert.equal(q.ship.goods.fish,5)
 assert.equal(q.ships.filter(o=>o.hull==='tug').length,kind==='escort'?1:0)
 const choose=yard(again,q,'west')
 choose('tug')
 assert.equal(q.ship.hull,'tug')
 assert.ok(q.ship.powder)
 assert.equal(q.gold,2000-(kind==='escort'?0:hulls.tug.cost))
})
