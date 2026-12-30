import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../server/world.js'
import {keeping} from '../server/homecoming.js'
import {fillBalances,newPockets} from '../server/goods.js'
import {refined,localTrade} from '../shared/refining.js'
import {resourcesAt,batches,batch} from '../shared/industry.js'
import {seams,richPocket,seamOf,yieldOf,finds} from '../shared/materials.js'
import {nearbyGrove} from '../shared/grove.js'
import {usesOf,sourcesOf} from '../shared/craftGuide.js'
import {recipes,tech,costOf,furniture} from '../shared/workshop.js'
import {role,remember,best,wareKeys,pays,costs,news,day} from '../shared/market.js'
import {loadOf,packed,parcel} from '../shared/routes.js'
import {cargoKeys} from '../shared/goods.js'
import {runs} from '../shared/barges.js'
import {industryTown,run} from './industryTown.mjs'

const fresh=(ridge=false)=>{
 const events=[],world=new World(null,m=>events.push(m)),p=world.add('a','Ada'),other=world.add('b','Bert')
 return {world,p,other,events,...industryTown(world,p,ridge)}
}
function restart(world){
 const lake=new World(JSON.parse(JSON.stringify(world.save())),()=>{})
 lake.add('a','Ada')
 return lake
}

test('the guide covers every workshop cost including upgrades and follows ore to finished equipment',()=>{
 for(const [kind,choices] of Object.entries(batches))for(const [k,id] of Object.entries(choices)){
  const r=batch(kind,k)
  assert.ok(r&&tech[r[2]]&&furniture[r[0]])
  assert.equal(r,recipes[id])
  for(const input in r[3])assert.ok(usesOf(input).some(o=>o.id===id&&o.yard))
 }
 for(const [id,r] of Object.entries(recipes))for(const k in r[3])assert.ok(usesOf(k).some(o=>o.id===id&&!o.grade),id+' '+k)
 for(const key of [...Object.keys(finds),...Object.keys(refined),'gum'])assert.ok(usesOf(key).length,key)
 for(const k of cargoKeys)assert.ok(usesOf(k).length||sourcesOf(k).length,k+' lacks a source or use')
 assert.equal(sourcesOf('tools')[0].at,'Town forge')
 assert.ok(usesOf('fish').some(o=>o.key==='spitfish'))
 assert.ok(sourcesOf('nsteel').some(o=>o.cost.nickel))
 const r=usesOf('nsteel').find(o=>o.key==='steel'&&o.grade===2)
 assert.equal(r.need,'master')
 assert.deepEqual(r.cost,costOf({gear:{steel:2}},r.id))
 assert.ok(usesOf('garnet').some(o=>o.key==='bow'&&o.grade===2))
})

test('old workshop balances enter cargo once, including a full pack',()=>{
 const p={...newPockets(),parts:{peg:7,nsteel:12,bar:2}},v={builds:[],piles:[]}
 delete p.goods.peg;delete p.held.nsteel
 p.goods.wood=98;p.goods.food=0
 fillBalances([p],v);fillBalances([p],v)
 assert.equal(p.parts,undefined)
 for(const [k,n] of Object.entries({peg:7,nsteel:12,bar:2}))assert.equal(p.goods[k]+p.held[k],n)
 assert.ok(p.held.nsteel>0&&p.goods.peg>0)
 const full={...newPockets(),parts:{bar:5}}
 full.goods.wood=199
 fillBalances([full],v)
 assert.equal(full.goods.bar,0);assert.equal(full.held.bar,5)
})

test('harbour quotes, remembered prices and barge orders all use the same regional market',()=>{
 const w={time:550}
 for(const [k,[exporters,users]] of Object.entries(localTrade)){
  for(const id of exporters)assert.equal(role(id,k),'makes',id+' '+k)
  for(const id of users)assert.equal(role(id,k),'wants',id+' '+k)
  assert.ok(pays(w,users[0],k,100)>costs(w,exporters[0],k,100))
  const d={stock:{[k]:parcel(k)+4},keep:{[k]:4}}
  assert.equal(loadOf(w,d,{to:users[0],send:'best'}),k)
  assert.equal(packed(k,parcel(k)+4),k==='peg'?20:5)
 }
 const p={}
 remember(p,w,'oak')
 for(const k of wareKeys)assert.equal(best(p,k)?.pays,pays(w,'oak',k,100),k)
 assert.equal(best({prices:{oak:'2.z.3'}},'wood').pays,35)
 assert.equal(best({prices:{oak:'2.z.3'}},'peg'),null)
 assert.equal(packed('wood',19),0)
 const days=Array.from({length:360},(_,i)=>news(i*day))
 assert.ok(days.some(o=>o.short.k==='nsteel'))
 assert.ok(days.some(o=>o.glut.k==='nickel'))
})

test('a rich pocket has the same double yield for a player and crew, even after reloading',()=>{
 const {world,h,mine,foundry,lumber,d,order,other}=fresh(true),{w}=world
 const here=resourcesAt(world.atlas,mine,h,w.province,w.time)
 assert.ok(here.ready.nickel>=40)
 const rocks=nearbyGrove(world.atlas.source,h.x,h.z,72).filter(n=>seamOf(n)==='nickel')
 const pocket=rocks.find(n=>richPocket(n,'nickel'))
 assert.ok(pocket&&rocks.some(n=>!richPocket(n,'nickel')))
 assert.equal(yieldOf(JSON.parse(JSON.stringify(pocket)),'nickel'),2*seams.nickel.gives)
 const makes=(b,k,who)=>order('makes',{b:b.id,k},who)
 makes(mine,'nickel',other);assert.equal(mine.makes,undefined)
 makes(mine,'soapstone');assert.equal(mine.makes,undefined)
 makes(foundry,'nsteel');assert.equal(foundry.makes,undefined)
 w.workshop.known.arms=true
 makes(lumber,'peg');makes(foundry,'nsteel');makes(mine,'nickel')
 d.stock.bar=8;d.stock.wood=80
 order('keep',{k:'bar',n:4})
 assert.ok(run(world,400,()=>d.folk.some(q=>q.haul?.nickel)))
 const bag=d.folk.find(q=>q.haul?.nickel).haul
 const lake=restart(world),D=lake.w.province.hearths[h.id]
 assert.ok(D.folk.some(q=>q.haul?.nickel===bag.nickel))
 assert.ok(run(lake,550,()=>D.stock.nsteel===4&&D.stock.peg>0))
 const load=lake.w.province.builds.find(b=>b.id===mine.id).lastLoad
 assert.ok(load?.goods.nickel>0&&load.at<=lake.w.time)
 assert.equal(D.stock.bar,4)
 run(lake,70)
 assert.equal(D.stock.bar,4)
 assert.ok(Object.keys(lake.w.province.picked).some(id=>id.startsWith('r')))
})

test('the foundry waits for room and respects the last player’s stock, then takes a single batch',()=>{
 const {world,d,order,foundry}=fresh()
 world.w.workshop.known.arms=true
 order('makes',{b:foundry.id,k:'nsteel'})
 Object.assign(d.stock,{nsteel:599,bar:2,nickel:1})
 run(world,140)
 assert.equal(d.stock.bar,2)
 d.stock.nsteel=0
 world.alone=true;keeping(world)
 run(world,100)
 assert.equal(d.stock.nsteel,0)
 assert.equal(d.stock.bar,2)
 world.alone=false;keeping(world)
 assert.ok(run(world,320,()=>d.stock.nsteel===2))
 assert.equal(d.stock.bar,0)
})

test('a five-piece shipment survives a restart, changes the price and pays the town once',()=>{
 const {world,order,wharf,h,d,other}=fresh(),b=wharf.id
 d.stock.nsteel=8
 order('keep',{k:'nsteel',n:3})
 const trip={b,to:'elm',send:'nsteel',bring:'gold'}
 order('route',trip,other);assert.ok(!d.lines[b]?.to)
 order('route',trip)
 const l=d.lines[b]
 assert.ok(run(world,600,()=>l.at))
 assert.deepEqual(l.load,{k:'nsteel',n:5})
 assert.equal(d.stock.nsteel,3)
 const lake=restart(world),D=lake.w.province.hearths[h.id],line=D.lines[b]
 assert.ok(run(lake,runs(line).all+12,()=>line.n===1))
 assert.equal(line.receipt.n,5)
 assert.equal(line.receipt.k,'nsteel')
 assert.ok(line.receipt.net>0)
 assert.equal(line.receipt.net,line.made)
 assert.ok(lake.w.market.elm.nsteel[0]<0)
 run(lake,60);assert.equal(line.n,1);assert.equal(D.stock.nsteel,3)
})
